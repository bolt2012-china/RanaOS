#ifndef RANAOS_GPU_SCHED_H
#define RANAOS_GPU_SCHED_H

#include "types.h"

/* Paravirtualized GPU (PV-GPU) Shared-Memory DMA Ring & Priority Scheduler */
#define PVGPU_MAGIC           0x55504752U /* "RGPU" */
#define PVGPU_VERSION         1U
#define PVGPU_RING_SIZE       64U         /* Power of 2 */
#define PVGPU_MAX_CTXS        16U
#define PVGPU_MAX_PENDING     128U

/* GPU Job Opcodes */
#define PVGPU_OP_NOP          0U
#define PVGPU_OP_RENDER_CAT   1U /* 3D RanaPet scene (servo angles, tail, OLED face, app mode) */
#define PVGPU_OP_STRESS_DRAW  2U /* Heavy GPU shader/geometry stress draw */
#define PVGPU_OP_COMPUTE_VEC  3U /* General GPU compute job */

/* Scheduling Policies */
#define PVGPU_POLICY_PRIO     0U /* Priority scheduling + anti-starvation aging */
#define PVGPU_POLICY_FIFO     1U /* Naive FIFO (for A/B comparison) */

/* User/Kernel Job Submission Descriptor (64 bytes) */
typedef struct {
    uint32_t opcode;          /* PVGPU_OP_* */
    uint32_t cost_units;      /* Estimated GPU work units (1..200) */
    uint32_t flags;
    uint32_t stress_iters;    /* For PVGPU_OP_STRESS_DRAW */
    int32_t  servo_deg[4];    /* Channels 1..4 (LF, RF, LR, RR) in degrees (0..180) */
    int32_t  tail_deg;        /* Tail servo angle (30..150, 90=upright) */
    uint32_t face_id;         /* 0=miao, 1=tail, 2=haruhikage, 3=boring, 4=byebye */
    uint32_t action_id;       /* 0=stand, 1=fwd, 2=back, 3=greet */
    uint32_t app_mode;        /* 0=launcher, 1=breakout, 2=ranapet */
    uint32_t reserved[4];
} gpu_job_desc_t;

/* Shared-Memory DMA Command Entry (96 bytes) */
typedef struct {
    uint64_t fence_id;
    uint32_t ctx_id;
    uint32_t owner_tid;
    uint32_t priority;
    uint32_t opcode;
    uint32_t cost_units;
    uint32_t flags;
    int32_t  servo_deg[4];
    int32_t  tail_deg;
    uint32_t face_id;
    uint32_t action_id;
    uint32_t app_mode;
    uint32_t stress_iters;
    uint32_t reserved[7];
} pvgpu_cmd_t;

/* Shared-Memory DMA Completion Entry (32 bytes) */
typedef struct {
    uint64_t fence_id;
    uint32_t ctx_id;
    uint32_t status;          /* 0 = OK */
    uint64_t gpu_exec_us;     /* Measured hardware/WebGL or SW-fallback exec time */
    uint64_t reserved;
} pvgpu_cpl_t;

/* Shared-Memory DMA Ring located in contiguous RAM (mmap'd by host WebGL backend) */
typedef struct {
    uint32_t magic;
    uint32_t version;
    volatile uint32_t hw_online;       /* Host sets 1 when WebGL GPU backend is active */
    volatile uint32_t policy;          /* PVGPU_POLICY_PRIO or PVGPU_POLICY_FIFO */
    volatile uint32_t cmd_head;        /* Kernel writes at cmd_head % PVGPU_RING_SIZE */
    volatile uint32_t cmd_tail;        /* Host advances cmd_tail after reading */
    volatile uint32_t cpl_head;        /* Host writes at cpl_head % PVGPU_RING_SIZE */
    volatile uint32_t cpl_tail;        /* Kernel advances cpl_tail after consuming */
    volatile uint32_t hw_hb_seq;       /* Host increments periodically as heartbeat */
    volatile uint32_t stress_active;   /* 1 if background GPU stress worker is active */
    volatile uint64_t completed_fence; /* Latest completed global fence */
    volatile uint64_t submitted_fence; /* Latest submitted global fence */
    char     renderer[64];             /* Host fills WebGL renderer name or "Kernel-SW-Fallback" */
    pvgpu_cmd_t cmds[PVGPU_RING_SIZE];
    pvgpu_cpl_t cpls[PVGPU_RING_SIZE];
    /* Live host-UI control & telemetry mirror (offset 8312) */
    volatile uint32_t host_ctrl_seq;        /* Host increments on UI toggle */
    volatile uint32_t host_ctrl_policy;     /* 0=PRIO, 1=FIFO */
    volatile uint32_t host_ctrl_stress;     /* 0=OFF, 1=ON */
    volatile uint32_t stat_pending;
    volatile uint64_t stat_hi_wait_avg_us;
    volatile uint64_t stat_lo_wait_avg_us;
    volatile uint64_t stat_preemptions;
    volatile uint64_t stat_total_completed;
    volatile uint64_t stat_hi_exec_avg_us;
    /* Render target (offset 8368): host backend writes finished Live2D frames back into guest RAM.
     * Single buffer + seq/ack handshake: host writes only when rt_ack_seq == rt_seq, then bumps
     * rt_seq; the compositor scans the buffer out and sets rt_ack_seq = rt_seq. */
    uint32_t rt_magic;                 /* PVGPU_RT_MAGIC */
    uint32_t rt_width;
    uint32_t rt_height;
    uint32_t rt_stride;                /* Bytes per row, XRGB8888 (B,G,R,X in memory) */
    uint64_t rt_pa;
    volatile uint32_t rt_seq;          /* Host: frames published */
    volatile uint32_t rt_ack_seq;      /* Kernel: frames consumed */
    volatile uint64_t rt_fence;        /* Fence of the job that produced the latest frame */
    volatile uint64_t rt_host_us;      /* Host render + readback time of the latest frame */
} pvgpu_dma_ring_t;

#define PVGPU_RT_MAGIC        0x54475452U /* "RTGT" */
#define PVGPU_RT_WIDTH        480U
#define PVGPU_RT_HEIGHT       320U

/* Exported Kernel GPU Scheduler Statistics (ABI-shared with EL0) */
typedef struct {
    uint32_t policy;               /* 0=PRIO, 1=FIFO */
    uint32_t hw_online;            /* 1=WebGL HW GPU backend, 0=Kernel SW fallback */
    uint32_t active_ctxs;
    uint32_t pending_jobs;
    uint32_t stress_active;
    uint32_t pad0;
    uint64_t total_submitted;
    uint64_t total_completed;
    uint64_t preemptions;          /* Times a higher-prio job jumped ahead of older lower-prio job */
    uint64_t aging_boosts;         /* Times anti-starvation aging promoted a waiting job */
    uint64_t rejected_jobs;        /* Invalid or over-quota rejections */
    uint64_t hi_completed;         /* Priority 0..2 completed count */
    uint64_t hi_wait_sum_us;
    uint64_t hi_wait_max_us;
    uint64_t hi_exec_sum_us;
    uint64_t lo_completed;         /* Priority 3..7 completed count */
    uint64_t lo_wait_sum_us;
    uint64_t lo_wait_max_us;
    uint64_t lo_exec_sum_us;
    char     renderer[64];
} gpu_sched_stats_t;

int       gpu_sched_init(void);
void      gpu_sched_start_task(void);
uintptr_t gpu_sched_ring_pa(void);
/* Returns the latest unconsumed host-rendered frame (or NULL); call gpu_sched_rt_release() after scanout */
const uint32_t *gpu_sched_rt_acquire(uint32_t *out_w, uint32_t *out_h, uint32_t *out_stride);
void      gpu_sched_rt_release(void);
uint64_t  gpu_sched_rt_frames(void);

int       gpu_sched_ctx_create(int owner_tid, uint32_t priority, uint32_t quota);
int       gpu_sched_ctx_destroy(int owner_tid, int ctx_id);
void      gpu_sched_cleanup_task(int owner_tid);

int64_t   gpu_sched_submit(int owner_tid, int ctx_id, const gpu_job_desc_t *desc, uint64_t *out_fence);
int       gpu_sched_wait_fence(uint64_t fence_id, uint64_t timeout_ms);
int       gpu_sched_set_policy(uint32_t policy);
void      gpu_sched_set_stress(bool enable);
void      gpu_sched_get_stats(gpu_sched_stats_t *out);
void      gpu_sched_reset_metrics(void);

#endif /* RANAOS_GPU_SCHED_H */
