#include "kernel.h"

#define MAX_TASKS 64

typedef struct {
    task_t  *current;
    task_t   idle_task;
    uint64_t total_ticks;
    uint64_t busy_ticks;
    uint32_t load_pct;
} per_cpu_t;

static task_t       g_tasks[MAX_TASKS];
static per_cpu_t    g_cpus[MAX_CPUS];
static spinlock_t   g_sched_lock = SPINLOCK_INIT;
static int          g_next_tid = 1;
static volatile bool g_sched_ready = false;
static sched_perf_t g_perf;

static void task_trampoline(void) {
    /* Lock was held across cpu_switch_to; release it and enable IRQs */
    spin_unlock(&g_sched_lock);
    irq_enable();

    task_t *cur = task_current();
    if (cur && cur->entry) {
        cur->entry(cur->arg);
    }
    task_exit(0);
}

void sched_init(void) {
    memset(g_tasks, 0, sizeof(g_tasks));
    memset(g_cpus, 0, sizeof(g_cpus));
    memset(&g_perf, 0, sizeof(g_perf));
    spinlock_init(&g_sched_lock);

    for (uint32_t c = 0; c < MAX_CPUS; c++) {
        task_t *idle = &g_cpus[c].idle_task;
        idle->tid = -(int)(c + 1);
        snprintf(idle->name, sizeof(idle->name), "idle/%u", c);
        idle->state = TASK_RUNNING;
        idle->base_priority = 7;
        idle->priority = 7;
        idle->cpu_mask = (1U << c);
        idle->last_cpu = (int)c;
        idle->ttbr0_pa = 0;
        g_cpus[c].current = idle;
    }
    g_sched_ready = true;
}

void sched_start_cpu(uint32_t cpu) {
    if (cpu >= MAX_CPUS) return;
    g_cpus[cpu].current = &g_cpus[cpu].idle_task;
    write_ttbr0(vmm_empty_ttbr0());
}

task_t *task_current(void) {
    if (!g_sched_ready) return NULL;
    return g_cpus[cpu_id()].current;
}

static task_t *alloc_task_slot_locked(void) {
    for (int i = 0; i < MAX_TASKS; i++) {
        if (g_tasks[i].state == TASK_UNUSED) {
            memset(&g_tasks[i], 0, sizeof(task_t));
            g_tasks[i].tid = g_next_tid++;
            return &g_tasks[i];
        }
    }
    return NULL;
}

task_t *task_create_kernel(const char *name, void (*entry)(void *), void *arg,
                           uint32_t priority, uint32_t cpu_mask) {
    void *kstack = kmalloc_aligned(KERNEL_STACK_SIZE, PAGE_SIZE);
    if (!kstack) return NULL;

    uint64_t flags = spin_lock_irqsave(&g_sched_lock);
    task_t *t = alloc_task_slot_locked();
    if (!t) {
        spin_unlock_irqrestore(&g_sched_lock, flags);
        kfree(kstack);
        return NULL;
    }

    strncpy(t->name, name ? name : "ktask", sizeof(t->name) - 1);
    t->is_user = false;
    t->base_priority = priority > 7 ? 7 : priority;
    t->priority = t->base_priority;
    t->cpu_mask = cpu_mask ? cpu_mask : ((1U << MAX_CPUS) - 1U);
    t->last_cpu = -1;
    t->ttbr0_pa = 0;
    t->kstack_base = kstack;
    t->kstack_size = KERNEL_STACK_SIZE;
    t->entry = entry;
    t->arg = arg;

    uintptr_t sp_top = ALIGN_DOWN((uintptr_t)kstack + KERNEL_STACK_SIZE, 16);
    memset(&t->ctx, 0, sizeof(t->ctx));
    t->ctx.sp = sp_top;
    t->ctx.x30 = (uint64_t)(uintptr_t)task_trampoline;

    t->ready_since_us = time_us();
    t->state = TASK_READY;
    uint32_t mask = t->cpu_mask;
    spin_unlock_irqrestore(&g_sched_lock, flags);

    uint32_t my_bit = (1U << cpu_id());
    if (mask & ~my_bit) {
        gic_send_sgi(IRQ_IPI_RESCHED, mask & ~my_bit);
    }
    return t;
}

/* Exposed for EL0 user process loader & fork() (proc.c) */
task_t *sched_alloc_user_task(const char *name, uintptr_t ttbr0_pa,
                              void (*entry)(void *), void *arg,
                              uint32_t priority, uint32_t cpu_mask) {
    void *kstack = kmalloc_aligned(KERNEL_STACK_SIZE, PAGE_SIZE);
    if (!kstack) return NULL;

    uint64_t flags = spin_lock_irqsave(&g_sched_lock);
    task_t *t = alloc_task_slot_locked();
    if (!t) {
        spin_unlock_irqrestore(&g_sched_lock, flags);
        kfree(kstack);
        return NULL;
    }

    strncpy(t->name, name ? name : "utask", sizeof(t->name) - 1);
    t->is_user = true;
    t->base_priority = priority > 7 ? 7 : priority;
    t->priority = t->base_priority;
    t->cpu_mask = cpu_mask ? cpu_mask : (1U << CORE_USER);
    t->last_cpu = -1;
    t->ttbr0_pa = ttbr0_pa;
    t->mmap_next_va = USER_MMAP_BASE;
    t->kstack_base = kstack;
    t->kstack_size = KERNEL_STACK_SIZE;
    t->entry = entry;
    t->arg = arg;

    uintptr_t sp_top = ALIGN_DOWN((uintptr_t)kstack + KERNEL_STACK_SIZE, 16);
    memset(&t->ctx, 0, sizeof(t->ctx));
    t->ctx.sp = sp_top;
    t->ctx.x30 = (uint64_t)(uintptr_t)task_trampoline;

    /* Leave in TASK_BLOCKED until caller finishes populating VMAs, then call sched_make_ready */
    t->state = TASK_BLOCKED;
    spin_unlock_irqrestore(&g_sched_lock, flags);
    return t;
}

void sched_make_ready(task_t *t) {
    if (!t) return;
    uint64_t flags = spin_lock_irqsave(&g_sched_lock);
    t->ready_since_us = time_us();
    t->state = TASK_READY;
    uint32_t mask = t->cpu_mask;
    spin_unlock_irqrestore(&g_sched_lock, flags);

    uint32_t my_bit = (1U << cpu_id());
    if (mask & ~my_bit) {
        gic_send_sgi(IRQ_IPI_RESCHED, mask & ~my_bit);
    }
}

static task_t *pick_next_locked(uint32_t cpu, task_t *prev) {
    static uint32_t rr_cursor[MAX_CPUS] = {0};
    uint64_t now = time_us();
    uint32_t cpu_bit = (1U << cpu);

    /* Wake up expired sleeping tasks */
    for (int i = 0; i < MAX_TASKS; i++) {
        if (g_tasks[i].state == TASK_SLEEPING && now >= g_tasks[i].wake_us) {
            g_tasks[i].state = TASK_READY;
            g_tasks[i].ready_since_us = now;
        }
    }

    /* Strict priority + round-robin scan starting after rr_cursor[cpu] */
    task_t *best = NULL;
    uint32_t start = rr_cursor[cpu] % MAX_TASKS;
    for (uint32_t step = 0; step < MAX_TASKS; step++) {
        uint32_t idx = (start + step) % MAX_TASKS;
        task_t *cand = &g_tasks[idx];
        if (cand->state != TASK_READY) continue;
        if ((cand->cpu_mask & cpu_bit) == 0) continue;
        if (!best || cand->priority < best->priority) {
            best = cand;
            rr_cursor[cpu] = (idx + 1U) % MAX_TASKS;
        }
    }

    if (best) return best;

    if (prev && prev != &g_cpus[cpu].idle_task &&
        prev->state == TASK_READY && (prev->cpu_mask & cpu_bit)) {
        return prev;
    }

    return &g_cpus[cpu].idle_task;
}

/* Called with g_sched_lock HELD and IRQs saved in `flags`; returns with lock RELEASED */
static void schedule_locked(uint64_t flags) {
    uint32_t cpu = cpu_id();
    task_t *prev = g_cpus[cpu].current;

    if (prev && prev != &g_cpus[cpu].idle_task && prev->state == TASK_RUNNING) {
        prev->state = TASK_READY;
    }

    task_t *next = pick_next_locked(cpu, prev);
    if (next == prev) {
        if (prev && prev != &g_cpus[cpu].idle_task && prev->state == TASK_READY) {
            prev->state = TASK_RUNNING;
        }
        spin_unlock_irqrestore(&g_sched_lock, flags);
        return;
    }

    /* Record real-time wakeup latency & context switch telemetry */
    g_perf.ctx_switches[cpu]++;
    if (next != &g_cpus[cpu].idle_task && next->ready_since_us != 0) {
        uint64_t now = time_us();
        if (now >= next->ready_since_us) {
            uint64_t lat = now - next->ready_since_us;
            g_perf.wake_samples[cpu]++;
            g_perf.wake_lat_sum_us[cpu] += lat;
            if (lat > g_perf.max_wake_lat_us[cpu]) {
                g_perf.max_wake_lat_us[cpu] = lat;
            }
        }
        next->ready_since_us = 0;
    }

    next->state = TASK_RUNNING;
    next->last_cpu = (int)cpu;
    g_cpus[cpu].current = next;

    uintptr_t new_ttbr0 = next->ttbr0_pa ? next->ttbr0_pa : vmm_empty_ttbr0();
    write_ttbr0(new_ttbr0);

    /* Keep g_sched_lock held across cpu_switch_to to prevent SMP stack race! */
    cpu_switch_to(&prev->ctx, &next->ctx);

    spin_unlock_irqrestore(&g_sched_lock, flags);
}

static void schedule_internal(void) {
    if (!g_sched_ready) return;
    uint64_t flags = spin_lock_irqsave(&g_sched_lock);
    schedule_locked(flags);
}

void sched_yield(void) {
    schedule_internal();
}

void sched_sleep_ms(uint64_t ms) {
    if (!g_sched_ready) {
        udelay(ms * 1000ULL);
        return;
    }
    task_t *cur = task_current();
    if (!cur || cur->tid < 0) {
        udelay(ms * 1000ULL);
        return;
    }
    uint64_t flags = spin_lock_irqsave(&g_sched_lock);
    cur->wake_us = time_us() + ms * 1000ULL;
    cur->state = TASK_SLEEPING;
    schedule_locked(flags);
}

/* =========================================================================
 * Priority Inheritance Protocol (PIP) Blocking Mutex Support
 * ========================================================================= */
static void recompute_effective_prio_locked(task_t *t) {
    if (!t) return;
    uint32_t eff = t->base_priority;
    for (mutex_t *hm = t->held_head; hm != NULL; hm = hm->owner_next) {
        if (!hm->pip_enabled) continue;
        for (task_t *w = hm->waiters_head; w != NULL; w = w->wait_next) {
            if (w->priority < eff) eff = w->priority;
        }
    }
    t->priority = eff;
}

void sched_mutex_lock(mutex_t *m) {
    if (!m) return;
    if (!g_sched_ready) {
        while (__atomic_exchange_n(&m->locked, 1, __ATOMIC_ACQUIRE)) cpu_relax();
        return;
    }
    task_t *cur = task_current();
    if (!cur || cur->tid < 0) {
        while (__atomic_exchange_n(&m->locked, 1, __ATOMIC_ACQUIRE)) cpu_relax();
        return;
    }

    for (;;) {
        uint64_t flags = spin_lock_irqsave(&g_sched_lock);
        if (!m->locked) {
            m->locked = 1;
            m->owner = cur;
            m->owner_next = cur->held_head;
            cur->held_head = m;
            spin_unlock_irqrestore(&g_sched_lock, flags);
            return;
        }

        /* Enqueue cur at tail of mutex wait queue */
        cur->wait_next = NULL;
        if (!m->waiters_head) {
            m->waiters_head = cur;
        } else {
            task_t *tail = m->waiters_head;
            while (tail->wait_next) tail = tail->wait_next;
            tail->wait_next = cur;
        }
        cur->waiting_on = m;
        cur->state = TASK_BLOCKED;

        /* Priority Inheritance: transitively donate priority up the lock-holder chain */
        if (m->pip_enabled) {
            task_t *owner = m->owner;
            uint32_t donated = cur->priority;
            int depth = 0;
            while (owner && depth++ < 8) {
                if (donated < owner->priority) {
                    owner->priority = donated;
                    m->pi_boosts++;
                    g_perf.pi_boosts_total++;
                    uint32_t obit = owner->cpu_mask & ~(1U << cpu_id());
                    if (obit) gic_send_sgi(IRQ_IPI_RESCHED, obit);
                }
                if (!owner->waiting_on || !owner->waiting_on->pip_enabled) break;
                owner = owner->waiting_on->owner;
            }
        }

        /* Block atomically under g_sched_lock (zero lost-wakeup race!) */
        schedule_locked(flags);

        /* Either ownership was handed to us, or we were woken to compete again */
        if (m->owner == cur) return;
    }
}

void sched_mutex_unlock(mutex_t *m) {
    if (!m) return;
    if (!g_sched_ready) {
        __atomic_store_n(&m->locked, 0, __ATOMIC_RELEASE);
        return;
    }
    task_t *cur = task_current();
    if (!cur || cur->tid < 0) {
        __atomic_store_n(&m->locked, 0, __ATOMIC_RELEASE);
        return;
    }

    uint64_t flags = spin_lock_irqsave(&g_sched_lock);

    /* Unlink m from cur->held_head */
    mutex_t **pp = &cur->held_head;
    while (*pp) {
        if (*pp == m) {
            *pp = m->owner_next;
            break;
        }
        pp = &(*pp)->owner_next;
    }
    m->owner_next = NULL;

    /* Restore cur's effective priority based on remaining held PIP locks */
    recompute_effective_prio_locked(cur);

    bool need_resched = false;
    uint32_t wake_ipi_mask = 0;

    if (m->waiters_head) {
        /* Select highest-priority waiter (lowest priority number, FIFO tie-break) */
        task_t **best_pp = &m->waiters_head;
        task_t **it = &m->waiters_head;
        while (*it) {
            if ((*it)->priority < (*best_pp)->priority) {
                best_pp = it;
            }
            it = &(*it)->wait_next;
        }
        task_t *best = *best_pp;
        *best_pp = best->wait_next;
        best->wait_next = NULL;
        best->waiting_on = NULL;

        /* Hand off directly only to a strictly higher-priority waiter (bounded PIP latency).
         * Equal/lower-priority waiters are woken to re-compete: strict FIFO handoff between
         * peers turns every acquisition into a cross-core wakeup (lock convoy). */
        bool handoff = best->priority < cur->priority;
        if (handoff) {
            m->owner = best;
            m->owner_next = best->held_head;
            best->held_head = m;
            recompute_effective_prio_locked(best);
        } else {
            m->locked = 0;
            m->owner = NULL;
        }

        best->ready_since_us = time_us();
        best->state = TASK_READY;

        uint32_t my_bit = (1U << cpu_id());
        wake_ipi_mask = best->cpu_mask & ~my_bit;
        if (handoff && (best->cpu_mask & my_bit)) {
            need_resched = true;
        }
    } else {
        m->locked = 0;
        m->owner = NULL;
    }

    spin_unlock_irqrestore(&g_sched_lock, flags);

    if (wake_ipi_mask) {
        gic_send_sgi(IRQ_IPI_RESCHED, wake_ipi_mask);
    }
    if (need_resched) {
        schedule_internal();
    }
}

void sched_tick(void) {
    if (!g_sched_ready) return;
    uint32_t cpu = cpu_id();
    task_t *cur = g_cpus[cpu].current;

    g_cpus[cpu].total_ticks++;
    if (cur && cur != &g_cpus[cpu].idle_task) {
        g_cpus[cpu].busy_ticks++;
        cur->ticks_run++;
    }

    if ((g_cpus[cpu].total_ticks % TICK_HZ) == 0) {
        uint64_t busy = g_cpus[cpu].busy_ticks;
        g_cpus[cpu].load_pct = (uint32_t)MIN(100ULL, (busy * 100ULL) / TICK_HZ);
        g_cpus[cpu].busy_ticks = 0;
    }

    schedule_internal();
}

void sched_resched_ipi(void) {
    schedule_internal();
}

extern void gpu_sched_cleanup_task(int owner_tid);

void task_exit(int code) {
    task_t *cur = task_current();
    if (!cur || cur->tid < 0) {
        for (;;) wfi();
    }
    gpu_sched_cleanup_task(cur->tid);
    uint64_t flags = spin_lock_irqsave(&g_sched_lock);
    cur->exit_code = code;
    cur->state = TASK_ZOMBIE;
    schedule_locked(flags);
    for (;;) wfi();
}

int task_wait_fault_info(int tid, int *out_exit_code, bool *out_faulted, uint64_t *out_far) {
    for (;;) {
        uint64_t flags = spin_lock_irqsave(&g_sched_lock);
        task_t *found = NULL;
        for (int i = 0; i < MAX_TASKS; i++) {
            if (g_tasks[i].state != TASK_UNUSED && g_tasks[i].tid == tid) {
                found = &g_tasks[i];
                break;
            }
        }
        if (!found) {
            spin_unlock_irqrestore(&g_sched_lock, flags);
            return -1;
        }
        if (found->state == TASK_ZOMBIE) {
            if (out_exit_code) *out_exit_code = found->exit_code;
            if (out_faulted) *out_faulted = found->faulted;
            if (out_far) *out_far = found->fault_far;
            void *kstack = found->kstack_base;
            uintptr_t ttbr0 = found->ttbr0_pa;
            found->state = TASK_UNUSED;
            found->kstack_base = NULL;
            found->ttbr0_pa = 0;
            spin_unlock_irqrestore(&g_sched_lock, flags);

            if (ttbr0) vmm_destroy_user_as(ttbr0);
            if (kstack) kfree(kstack);
            return 0;
        }
        spin_unlock_irqrestore(&g_sched_lock, flags);
        sched_sleep_ms(10);
    }
}

int task_wait(int tid, int *out_exit_code) {
    return task_wait_fault_info(tid, out_exit_code, NULL, NULL);
}

void sched_get_cpu_loads(uint32_t out_pct[MAX_CPUS]) {
    for (uint32_t c = 0; c < MAX_CPUS; c++) {
        out_pct[c] = g_cpus[c].load_pct;
    }
}

void sched_record_audio_period(uint64_t period_us, bool missed) {
    g_perf.audio_periods++;
    if (period_us > g_perf.audio_max_period_us) {
        g_perf.audio_max_period_us = period_us;
    }
    if (missed) {
        g_perf.audio_deadline_misses++;
    }
}

void sched_get_perf(sched_perf_t *out) {
    if (!out) return;
    uint64_t flags = spin_lock_irqsave(&g_sched_lock);
    *out = g_perf;
    spin_unlock_irqrestore(&g_sched_lock, flags);
}

void sched_dump_tasks(void) {
    static const char *st_names[] = {
        "UNUSED", "READY", "RUN", "SLEEP", "BLOCK", "ZOMBIE"
    };
    kprintf("TID  NAME             MODE  PRIO(BASE) CPU  MASK  TICKS   STATE\n");
    for (int i = 0; i < MAX_TASKS; i++) {
        task_t *t = &g_tasks[i];
        if (t->state == TASK_UNUSED) continue;
        kprintf("%-4d %-16s %-5s %u(%u)       %-4d 0x%-3x %-7llu %s\n",
                t->tid, t->name, t->is_user ? "EL0" : "EL1",
                t->priority, t->base_priority, t->last_cpu, t->cpu_mask,
                t->ticks_run, st_names[t->state]);
    }
}
