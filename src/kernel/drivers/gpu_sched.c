#include "gpu_sched.h"
#include "kernel.h"
#define __KERNEL__
#include "syscall.h"

/* Anti-starvation aging step: every 60 ms waiting raises effective priority by 1 */
#define PVGPU_AGING_STEP_US   60000ULL
#define PVGPU_HW_HB_TIMEOUT_MS 2500ULL
#define PVGPU_HW_JOB_TIMEOUT_MS 800ULL

typedef struct {
    bool     used;
    int      id;
    int      owner_tid; /* -1 for kernel contexts */
    uint32_t priority;  /* 0..7 (lower = higher priority) */
    uint32_t quota;     /* Max concurrent in-flight jobs */
    uint32_t in_flight;
} gpu_ctx_t;

typedef struct {
    bool           used;
    uint64_t       fence_id;
    int            ctx_id;
    int            owner_tid;
    uint32_t       priority;
    uint64_t       submit_us;
    gpu_job_desc_t desc;
} gpu_pending_job_t;

static spinlock_t         g_gpu_lock = SPINLOCK_INIT;
static pvgpu_dma_ring_t  *g_dma = NULL;
static uintptr_t          g_dma_pa = 0;
static bool               g_inited = false;

static gpu_ctx_t          g_ctxs[PVGPU_MAX_CTXS];
static gpu_pending_job_t  g_pending[PVGPU_MAX_PENDING];
static uint64_t           g_next_fence = 1;
static uint64_t           g_completed_fence = 0;

/* Track exact completion of arbitrary fence IDs (out-of-order completion safe!) */
#define FENCE_TRACK_SIZE 256U
static uint64_t           g_done_fences[FENCE_TRACK_SIZE];
static uint32_t           g_done_head = 0;

static gpu_sched_stats_t  g_stats;
static uint32_t           g_last_hb_seq = 0;
static uint64_t           g_last_hb_ms = 0;
static uint32_t           g_last_host_ctrl_seq = 0;
static volatile bool      g_stress_enabled = false;
static int                g_stress_ctx = -1;

static bool is_fence_done_locked(uint64_t fid) {
    if (fid == 0 || fid <= g_completed_fence) return true;
    for (uint32_t i = 0; i < FENCE_TRACK_SIZE; i++) {
        if (g_done_fences[i] == fid) return true;
    }
    return false;
}

static void mark_fence_done_locked(uint64_t fid) {
    g_done_fences[g_done_head % FENCE_TRACK_SIZE] = fid;
    g_done_head++;
    /* Advance contiguous completed_fence watermark if possible */
    for (;;) {
        uint64_t next = g_completed_fence + 1;
        bool found = false;
        for (uint32_t i = 0; i < FENCE_TRACK_SIZE; i++) {
            if (g_done_fences[i] == next) {
                found = true;
                break;
            }
        }
        if (!found) break;
        g_completed_fence = next;
    }
    if (g_dma) g_dma->completed_fence = g_completed_fence;
}

static bool check_hw_online_locked(uint64_t now_ms) {
    if (!g_dma) return false;
    uint32_t hb = g_dma->hw_hb_seq;
    if (hb != g_last_hb_seq) {
        g_last_hb_seq = hb;
        g_last_hb_ms = now_ms;
    }
    if (g_dma->hw_online && g_last_hb_ms > 0 && (now_ms - g_last_hb_ms) < PVGPU_HW_HB_TIMEOUT_MS) {
        return true;
    }
    if (g_dma->hw_online && g_last_hb_ms > 0 && (now_ms - g_last_hb_ms) >= PVGPU_HW_HB_TIMEOUT_MS) {
        /* Host browser closed or timed out -> clean fallback to SW */
        g_dma->hw_online = 0;
        strncpy(g_dma->renderer, "Kernel-SW-Fallback", sizeof(g_dma->renderer) - 1);
    }
    return false;
}

static uint64_t g_rt_frames = 0;

const uint32_t *gpu_sched_rt_acquire(uint32_t *out_w, uint32_t *out_h, uint32_t *out_stride) {
    if (!g_inited || !g_dma || g_dma->rt_magic != PVGPU_RT_MAGIC) return NULL;
    if (g_dma->rt_seq == g_dma->rt_ack_seq) return NULL;
    dmb_ish(); /* Order the seq read before reading host-written pixels */
    if (out_w) *out_w = g_dma->rt_width;
    if (out_h) *out_h = g_dma->rt_height;
    if (out_stride) *out_stride = g_dma->rt_stride;
    return (const uint32_t *)PA_TO_VA(g_dma->rt_pa);
}

void gpu_sched_rt_release(void) {
    if (!g_inited || !g_dma) return;
    dmb_ish();
    g_dma->rt_ack_seq = g_dma->rt_seq;
    g_rt_frames++;
}

uint64_t gpu_sched_rt_frames(void) {
    return g_rt_frames;
}

int gpu_sched_init(void) {
    memset(g_ctxs, 0, sizeof(g_ctxs));
    memset(g_pending, 0, sizeof(g_pending));
    memset(g_done_fences, 0, sizeof(g_done_fences));
    memset(&g_stats, 0, sizeof(g_stats));
    g_next_fence = 1;
    g_completed_fence = 0;
    g_done_head = 0;

    size_t pages = ALIGN_UP(sizeof(pvgpu_dma_ring_t), PAGE_SIZE) / PAGE_SIZE;
    g_dma_pa = pmm_alloc_pages(pages);
    if (!g_dma_pa) {
        kprintf("[GPU-SCHED] Failed to allocate DMA ring (%lu pages)\n", (unsigned long)pages);
        return -1;
    }
    g_dma = (pvgpu_dma_ring_t *)PA_TO_VA(g_dma_pa);
    memset(g_dma, 0, pages * PAGE_SIZE);
    g_dma->magic = PVGPU_MAGIC;
    g_dma->version = PVGPU_VERSION;
    g_dma->policy = PVGPU_POLICY_PRIO;
    g_dma->hw_online = 0;
    strncpy(g_dma->renderer, "Kernel-SW-Fallback", sizeof(g_dma->renderer) - 1);
    strncpy(g_stats.renderer, "Kernel-SW-Fallback", sizeof(g_stats.renderer) - 1);
    g_stats.policy = PVGPU_POLICY_PRIO;

    size_t rt_bytes = (size_t)PVGPU_RT_WIDTH * PVGPU_RT_HEIGHT * 4U;
    uintptr_t rt_pa = pmm_alloc_pages(ALIGN_UP(rt_bytes, PAGE_SIZE) / PAGE_SIZE);
    if (rt_pa) {
        g_dma->rt_width  = PVGPU_RT_WIDTH;
        g_dma->rt_height = PVGPU_RT_HEIGHT;
        g_dma->rt_stride = PVGPU_RT_WIDTH * 4U;
        g_dma->rt_pa     = rt_pa;
        dsb_ish();
        g_dma->rt_magic  = PVGPU_RT_MAGIC; /* Published last: host checks it before using rt_pa */
    } else {
        kprintf("[GPU-SCHED] No render target (Live2D readback disabled)\n");
    }

    g_inited = true;
    dsb_ish();
    kprintf("[GPU-SCHED] PV-GPU scheduler ready (ring_pa=0x%lx, size=%luB, policy=PRIO)\n",
            (unsigned long)g_dma_pa, (unsigned long)sizeof(pvgpu_dma_ring_t));
    return 0;
}

uintptr_t gpu_sched_ring_pa(void) {
    return g_dma_pa;
}

int gpu_sched_ctx_create(int owner_tid, uint32_t priority, uint32_t quota) {
    if (!g_inited) return E_AGAIN;
    if (priority > 7U || quota == 0U || quota > 32U) return E_INVAL;

    uint64_t flags = spin_lock_irqsave(&g_gpu_lock);
    for (uint32_t i = 0; i < PVGPU_MAX_CTXS; i++) {
        if (!g_ctxs[i].used) {
            g_ctxs[i].used = true;
            g_ctxs[i].id = (int)(i + 1U);
            g_ctxs[i].owner_tid = owner_tid;
            g_ctxs[i].priority = priority;
            g_ctxs[i].quota = quota;
            g_ctxs[i].in_flight = 0;
            g_stats.active_ctxs++;
            int cid = g_ctxs[i].id;
            spin_unlock_irqrestore(&g_gpu_lock, flags);
            return cid;
        }
    }
    spin_unlock_irqrestore(&g_gpu_lock, flags);
    return E_AGAIN;
}

int gpu_sched_ctx_destroy(int owner_tid, int ctx_id) {
    if (!g_inited || ctx_id < 1 || ctx_id > (int)PVGPU_MAX_CTXS) return E_INVAL;

    uint64_t flags = spin_lock_irqsave(&g_gpu_lock);
    gpu_ctx_t *c = &g_ctxs[ctx_id - 1];
    if (!c->used || (owner_tid >= 0 && c->owner_tid != owner_tid)) {
        spin_unlock_irqrestore(&g_gpu_lock, flags);
        return E_INVAL;
    }
    /* Cancel any pending unscheduled jobs belonging to this context */
    for (uint32_t i = 0; i < PVGPU_MAX_PENDING; i++) {
        if (g_pending[i].used && g_pending[i].ctx_id == ctx_id) {
            mark_fence_done_locked(g_pending[i].fence_id);
            g_pending[i].used = false;
            if (g_stats.pending_jobs > 0) g_stats.pending_jobs--;
        }
    }
    c->used = false;
    c->in_flight = 0;
    if (g_stats.active_ctxs > 0) g_stats.active_ctxs--;
    spin_unlock_irqrestore(&g_gpu_lock, flags);
    return 0;
}

void gpu_sched_cleanup_task(int owner_tid) {
    if (!g_inited || owner_tid < 0) return;
    for (uint32_t i = 0; i < PVGPU_MAX_CTXS; i++) {
        if (g_ctxs[i].used && g_ctxs[i].owner_tid == owner_tid) {
            gpu_sched_ctx_destroy(owner_tid, g_ctxs[i].id);
        }
    }
}

int64_t gpu_sched_submit(int owner_tid, int ctx_id, const gpu_job_desc_t *desc, uint64_t *out_fence) {
    if (!g_inited || !desc) return E_INVAL;
    if (ctx_id < 1 || ctx_id > (int)PVGPU_MAX_CTXS) {
        g_stats.rejected_jobs++;
        return E_INVAL;
    }
    if (desc->opcode > PVGPU_OP_COMPUTE_VEC || desc->cost_units == 0U || desc->cost_units > 200U) {
        g_stats.rejected_jobs++;
        return E_INVAL;
    }

    uint64_t flags = spin_lock_irqsave(&g_gpu_lock);
    gpu_ctx_t *c = &g_ctxs[ctx_id - 1];
    if (!c->used || (owner_tid >= 0 && c->owner_tid != owner_tid)) {
        g_stats.rejected_jobs++;
        spin_unlock_irqrestore(&g_gpu_lock, flags);
        return E_INVAL;
    }
    if (c->in_flight >= c->quota) {
        g_stats.rejected_jobs++;
        spin_unlock_irqrestore(&g_gpu_lock, flags);
        return E_AGAIN;
    }

    int slot = -1;
    for (uint32_t i = 0; i < PVGPU_MAX_PENDING; i++) {
        if (!g_pending[i].used) {
            slot = (int)i;
            break;
        }
    }
    if (slot < 0) {
        g_stats.rejected_jobs++;
        spin_unlock_irqrestore(&g_gpu_lock, flags);
        return E_AGAIN;
    }

    uint64_t fid = g_next_fence++;
    gpu_pending_job_t *j = &g_pending[slot];
    j->used = true;
    j->fence_id = fid;
    j->ctx_id = ctx_id;
    j->owner_tid = owner_tid;
    j->priority = c->priority;
    j->submit_us = time_us();
    j->desc = *desc;

    c->in_flight++;
    g_stats.pending_jobs++;
    g_stats.total_submitted++;
    if (g_dma) g_dma->submitted_fence = fid;

    spin_unlock_irqrestore(&g_gpu_lock, flags);

    if (out_fence) *out_fence = fid;
    return (int64_t)fid;
}

int gpu_sched_wait_fence(uint64_t fence_id, uint64_t timeout_ms) {
    if (!g_inited) return E_AGAIN;
    if (fence_id == 0) return 0;

    uint64_t deadline = time_ms() + (timeout_ms ? timeout_ms : 5000ULL);
    for (;;) {
        uint64_t flags = spin_lock_irqsave(&g_gpu_lock);
        bool done = is_fence_done_locked(fence_id);
        spin_unlock_irqrestore(&g_gpu_lock, flags);
        if (done) return 0;
        if (time_ms() >= deadline) return E_AGAIN;
        sched_sleep_ms(1);
    }
}

int gpu_sched_set_policy(uint32_t policy) {
    if (!g_inited) return E_AGAIN;
    if (policy != PVGPU_POLICY_PRIO && policy != PVGPU_POLICY_FIFO) return E_INVAL;

    uint64_t flags = spin_lock_irqsave(&g_gpu_lock);
    g_stats.policy = policy;
    if (g_dma) g_dma->policy = policy;
    spin_unlock_irqrestore(&g_gpu_lock, flags);
    return 0;
}

void gpu_sched_set_stress(bool enable) {
    g_stress_enabled = enable;
    if (g_dma) g_dma->stress_active = enable ? 1U : 0U;
    g_stats.stress_active = enable ? 1U : 0U;
}

void gpu_sched_reset_metrics(void) {
    uint64_t flags = spin_lock_irqsave(&g_gpu_lock);
    g_stats.preemptions = 0;
    g_stats.aging_boosts = 0;
    g_stats.hi_completed = 0;
    g_stats.hi_wait_sum_us = 0;
    g_stats.hi_wait_max_us = 0;
    g_stats.hi_exec_sum_us = 0;
    g_stats.lo_completed = 0;
    g_stats.lo_wait_sum_us = 0;
    g_stats.lo_wait_max_us = 0;
    g_stats.lo_exec_sum_us = 0;
    spin_unlock_irqrestore(&g_gpu_lock, flags);
}

void gpu_sched_get_stats(gpu_sched_stats_t *out) {
    if (!out) return;
    uint64_t flags = spin_lock_irqsave(&g_gpu_lock);
    bool hw = check_hw_online_locked(time_ms());
    g_stats.hw_online = hw ? 1U : 0U;
    g_stats.stress_active = g_stress_enabled ? 1U : 0U;
    if (g_dma && g_dma->renderer[0]) {
        strncpy(g_stats.renderer, g_dma->renderer, sizeof(g_stats.renderer) - 1);
        g_stats.renderer[sizeof(g_stats.renderer) - 1] = '\0';
    }
    *out = g_stats;
    spin_unlock_irqrestore(&g_gpu_lock, flags);
}

/* Dispatch a single selected job to either the live WebGL HW backend or deterministic SW fallback */
static uint64_t execute_gpu_job(const gpu_pending_job_t *job, bool hw_online) {
    if (hw_online && g_dma) {
        uint32_t head = g_dma->cmd_head;
        uint32_t idx = head & (PVGPU_RING_SIZE - 1U);
        pvgpu_cmd_t *c = &g_dma->cmds[idx];
        memset(c, 0, sizeof(*c));
        c->fence_id     = job->fence_id;
        c->ctx_id       = (uint32_t)job->ctx_id;
        c->owner_tid    = (uint32_t)(job->owner_tid >= 0 ? job->owner_tid : 0);
        c->priority     = job->priority;
        c->opcode       = job->desc.opcode;
        c->cost_units   = job->desc.cost_units;
        c->flags        = job->desc.flags;
        for (int k = 0; k < 4; k++) c->servo_deg[k] = job->desc.servo_deg[k];
        c->tail_deg     = job->desc.tail_deg;
        c->face_id      = job->desc.face_id;
        c->action_id    = job->desc.action_id;
        c->app_mode     = job->desc.app_mode;
        c->stress_iters = job->desc.stress_iters;

        dsb_ish();
        g_dma->cmd_head = head + 1U;
        dsb_ish();

        /* Wait for WebGL backend to write completion into DMA Completion Ring */
        uint64_t t0 = time_us();
        uint64_t deadline = time_ms() + PVGPU_HW_JOB_TIMEOUT_MS;
        while (time_ms() < deadline) {
            uint32_t ct = g_dma->cpl_tail;
            uint32_t ch = g_dma->cpl_head;
            if (ct != ch) {
                dsb_ish();
                pvgpu_cpl_t cpl = g_dma->cpls[ct & (PVGPU_RING_SIZE - 1U)];
                g_dma->cpl_tail = ct + 1U;
                dsb_ish();
                if (cpl.fence_id == job->fence_id) {
                    return cpl.gpu_exec_us ? cpl.gpu_exec_us : (time_us() - t0);
                }
            }
            sched_sleep_ms(1);
        }
        /* Hardware backend stalled on this frame -> fall through cleanly without hanging */
        return time_us() - t0;
    }

    /* Deterministic Kernel Software GPU Fallback (works on any CPU-only / headless machine) */
    uint64_t t0 = time_us();
    uint64_t target_us = (uint64_t)job->desc.cost_units * 250ULL; /* cost=4 -> 1ms, cost=40 -> 10ms */
    if (target_us >= 1000ULL) {
        sched_sleep_ms(target_us / 1000ULL);
    } else {
        while (time_us() - t0 < target_us) {
            asm volatile("nop");
        }
    }
    return time_us() - t0;
}

static void sync_dma_mirror_locked(void) {
    if (!g_dma) return;
    /* Apply live host UI control requests (Policy / Stress toggle) */
    uint32_t seq = g_dma->host_ctrl_seq;
    if (seq != g_last_host_ctrl_seq) {
        g_last_host_ctrl_seq = seq;
        uint32_t np = g_dma->host_ctrl_policy;
        if (np == PVGPU_POLICY_PRIO || np == PVGPU_POLICY_FIFO) {
            if (g_stats.policy != np) {
                g_stats.policy = np;
                g_dma->policy = np;
                /* Reset sliding A/B averages on policy switch so live chart shows new policy cleanly */
                g_stats.hi_completed = 0;
                g_stats.hi_wait_sum_us = 0;
                g_stats.hi_wait_max_us = 0;
                g_stats.hi_exec_sum_us = 0;
                g_stats.lo_completed = 0;
                g_stats.lo_wait_sum_us = 0;
                g_stats.lo_wait_max_us = 0;
                g_stats.lo_exec_sum_us = 0;
            }
        }
        bool ns = (g_dma->host_ctrl_stress != 0);
        g_stress_enabled = ns;
        g_dma->stress_active = ns ? 1U : 0U;
        g_stats.stress_active = ns ? 1U : 0U;
    }
    /* Publish live telemetry for browser HUD */
    g_dma->stat_pending = g_stats.pending_jobs;
    g_dma->stat_hi_wait_avg_us = g_stats.hi_completed ? (g_stats.hi_wait_sum_us / g_stats.hi_completed) : 0;
    g_dma->stat_lo_wait_avg_us = g_stats.lo_completed ? (g_stats.lo_wait_sum_us / g_stats.lo_completed) : 0;
    g_dma->stat_preemptions = g_stats.preemptions;
    g_dma->stat_total_completed = g_stats.total_completed;
    g_dma->stat_hi_exec_avg_us = g_stats.hi_completed ? (g_stats.hi_exec_sum_us / g_stats.hi_completed) : 0;
}

static void gpu_sched_worker(void *arg UNUSED) {
    for (;;) {
        uint64_t flags = spin_lock_irqsave(&g_gpu_lock);
        sync_dma_mirror_locked();
        uint64_t now_us = time_us();
        uint64_t now_ms = now_us / 1000ULL;
        bool hw_on = check_hw_online_locked(now_ms);
        uint32_t policy = g_stats.policy;

        int best = -1;
        uint32_t best_eff_prio = 99;
        uint64_t best_submit = UINT64_MAX;
        int oldest_idx = -1;
        uint64_t oldest_submit = UINT64_MAX;
        bool best_aged = false;

        for (uint32_t i = 0; i < PVGPU_MAX_PENDING; i++) {
            if (!g_pending[i].used) continue;
            uint64_t sub = g_pending[i].submit_us;
            if (sub < oldest_submit) {
                oldest_submit = sub;
                oldest_idx = (int)i;
            }
            if (policy == PVGPU_POLICY_FIFO) {
                if (sub < best_submit) {
                    best_submit = sub;
                    best = (int)i;
                }
            } else {
                /* Priority scheduling with anti-starvation aging */
                uint64_t waited = (now_us > sub) ? (now_us - sub) : 0;
                uint32_t boost = (uint32_t)(waited / PVGPU_AGING_STEP_US);
                uint32_t eff = (g_pending[i].priority > boost) ? (g_pending[i].priority - boost) : 0U;
                if (eff < best_eff_prio || (eff == best_eff_prio && sub < best_submit)) {
                    best_eff_prio = eff;
                    best_submit = sub;
                    best = (int)i;
                    best_aged = (boost > 0 && eff < g_pending[i].priority);
                }
            }
        }

        if (best < 0) {
            spin_unlock_irqrestore(&g_gpu_lock, flags);
            sched_sleep_ms(2);
            continue;
        }

        /* Record preemption if chosen job jumped ahead of an older lower-priority job */
        if (policy == PVGPU_POLICY_PRIO && oldest_idx >= 0 && best != oldest_idx &&
            g_pending[best].priority < g_pending[oldest_idx].priority) {
            g_stats.preemptions++;
        }
        if (best_aged) {
            g_stats.aging_boosts++;
        }

        gpu_pending_job_t job = g_pending[best];
        g_pending[best].used = false;
        if (g_stats.pending_jobs > 0) g_stats.pending_jobs--;
        uint64_t wait_us = (now_us > job.submit_us) ? (now_us - job.submit_us) : 0;

        spin_unlock_irqrestore(&g_gpu_lock, flags);

        /* Execute on WebGL hardware GPU backend or software fallback */
        uint64_t exec_us = execute_gpu_job(&job, hw_on);

        flags = spin_lock_irqsave(&g_gpu_lock);
        if (job.ctx_id >= 1 && job.ctx_id <= (int)PVGPU_MAX_CTXS) {
            gpu_ctx_t *c = &g_ctxs[job.ctx_id - 1];
            if (c->used && c->in_flight > 0) c->in_flight--;
        }
        mark_fence_done_locked(job.fence_id);
        g_stats.total_completed++;

        if (job.priority <= 2U) {
            g_stats.hi_completed++;
            g_stats.hi_wait_sum_us += wait_us;
            if (wait_us > g_stats.hi_wait_max_us) g_stats.hi_wait_max_us = wait_us;
            g_stats.hi_exec_sum_us += exec_us;
        } else {
            g_stats.lo_completed++;
            g_stats.lo_wait_sum_us += wait_us;
            if (wait_us > g_stats.lo_wait_max_us) g_stats.lo_wait_max_us = wait_us;
            g_stats.lo_exec_sum_us += exec_us;
        }
        sync_dma_mirror_locked();
        spin_unlock_irqrestore(&g_gpu_lock, flags);
    }
}

/* Optional background low-priority GPU stress generator (toggled via shell/UI) */
static void gpu_stress_worker(void *arg UNUSED) {
    for (;;) {
        if (!g_stress_enabled) {
            sched_sleep_ms(40);
            continue;
        }
        if (g_stress_ctx < 0) {
            g_stress_ctx = gpu_sched_ctx_create(-1, 6, 8);
        }
        if (g_stress_ctx > 0) {
            gpu_job_desc_t job;
            memset(&job, 0, sizeof(job));
            job.opcode = PVGPU_OP_STRESS_DRAW;
            job.cost_units = 45;
            job.stress_iters = 64;
            uint64_t fid = 0;
            if (gpu_sched_submit(-1, g_stress_ctx, &job, &fid) > 0) {
                /* Submit bursts of 3 jobs to create genuine GPU queue contention */
                sched_sleep_ms(12);
            } else {
                sched_sleep_ms(15);
            }
        } else {
            sched_sleep_ms(50);
        }
    }
}

void gpu_sched_start_task(void) {
    if (!g_inited) return;
    task_create_kernel("gpu_sched",  gpu_sched_worker,  NULL, 1, (1U << CORE_SYSTEM));
    task_create_kernel("gpu_stress", gpu_stress_worker, NULL, 6, (1U << CORE_USER));
}
