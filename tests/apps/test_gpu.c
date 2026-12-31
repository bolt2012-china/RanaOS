#include "ulib.h"

/*
 * EL0 User-Space Verification for RanaOS Paravirtualized GPU Scheduler (PV-GPU):
 *   1. Security & quota enforcement: invalid args (E_INVAL), bad ptr (E_FAULT), quota cap (E_AGAIN)
 *   2. Multi-process (fork) A/B Scheduling Benchmark (works 100% with or without host GPU!):
 *      - Low-prio child (prio=6) floods heavy PVGPU_OP_STRESS_DRAW jobs
 *      - High-prio parent (prio=1) submits interactive PVGPU_OP_RENDER_CAT frames
 *      - Proves PVGPU_POLICY_PRIO dramatically slashes high-prio wait latency vs PVGPU_POLICY_FIFO
 *        with verified queue preemptions >= 1
 *   3. Fence synchronization & clean automatic context reclamation on process exit (zero leak)
 */

static void run_ab_round(uint32_t policy, uint64_t *out_hi_avg_us, uint64_t *out_hi_max_us, uint64_t *out_preempts) {
    sys_gpu_ctl(GPU_CTL_SET_POLICY, policy, 0);
    sys_gpu_ctl(GPU_CTL_RESET_STATS, 0, 0);

    int64_t pid = sys_fork();
    if (pid == 0) {
        /* Child: low-priority background GPU hog (prio=6, quota=16) */
        int lo_ctx = (int)sys_gpu_ctx_create(6, 16);
        if (lo_ctx <= 0) sys_exit(11);

        gpu_job_desc_t hog;
        for (size_t i = 0; i < sizeof(hog); i++) ((uint8_t *)&hog)[i] = 0;
        hog.opcode = PVGPU_OP_STRESS_DRAW;
        hog.cost_units = 40; /* ~10 ms each in SW fallback */
        hog.stress_iters = 48;

        uint64_t last_fid = 0;
        for (int i = 0; i < 8; i++) {
            uint64_t fid = 0;
            if (sys_gpu_submit(lo_ctx, &hog, &fid) > 0) {
                last_fid = fid;
            }
        }
        if (last_fid > 0) {
            sys_gpu_wait_fence(last_fid, 3000);
        }
        /* Exit deliberately WITHOUT destroying ctx to also test kernel auto-cleanup on exit! */
        sys_exit(0);
    }

    /* Parent: wait 15 ms so child's 8 heavy low-prio jobs are queued in PV-GPU */
    sys_sleep_ms(15);

    int hi_ctx = (int)sys_gpu_ctx_create(1, 8);
    if (hi_ctx <= 0) {
        u_puts("[test_gpu] FAIL: hi_ctx create failed\n");
        sys_exit(12);
    }

    gpu_job_desc_t frame;
    for (size_t i = 0; i < sizeof(frame); i++) ((uint8_t *)&frame)[i] = 0;
    frame.opcode = PVGPU_OP_RENDER_CAT;
    frame.cost_units = 4;
    frame.servo_deg[0] = 90; frame.servo_deg[1] = 90;
    frame.servo_deg[2] = 90; frame.servo_deg[3] = 90;
    frame.tail_deg = 90;
    frame.face_id = 0;
    frame.app_mode = 2;

    uint64_t fids[3] = {0, 0, 0};
    for (int i = 0; i < 3; i++) {
        if (sys_gpu_submit(hi_ctx, &frame, &fids[i]) <= 0) {
            u_puts("[test_gpu] FAIL: hi submit failed\n");
            sys_exit(13);
        }
        sys_sleep_ms(4);
    }
    for (int i = 0; i < 3; i++) {
        if (sys_gpu_wait_fence(fids[i], 3000) != 0) {
            u_puts("[test_gpu] FAIL: hi fence wait timeout\n");
            sys_exit(14);
        }
    }

    int st = -1;
    sys_waitpid((int)pid, &st, 5000);
    sys_gpu_ctl(GPU_CTL_CTX_DESTROY, (uint64_t)hi_ctx, 0);

    gpu_sched_stats_t gs;
    sys_gpu_ctl(GPU_CTL_GET_STATS, (uint64_t)(uintptr_t)&gs, sizeof(gs));
    *out_hi_avg_us = gs.hi_completed ? (gs.hi_wait_sum_us / gs.hi_completed) : 0;
    *out_hi_max_us = gs.hi_wait_max_us;
    *out_preempts  = gs.preemptions;
}

int main(void) {
    u_puts("[test_gpu] Starting EL0 PV-GPU Scheduler verification...\n");

    gpu_sched_stats_t base;
    if (sys_gpu_ctl(GPU_CTL_GET_STATS, (uint64_t)(uintptr_t)&base, sizeof(base)) < 0) {
        u_puts("[test_gpu] FAIL: GET_STATS failed\n");
        sys_exit(1);
    }
    uint32_t base_ctxs = base.active_ctxs;

    /* 1. Validation & Quota enforcement */
    int64_t bad_ctx = sys_gpu_ctx_create(99, 4);
    if (bad_ctx != E_INVAL) {
        u_puts("[test_gpu] FAIL: expected E_INVAL for bad prio\n");
        sys_exit(2);
    }
    int qctx = (int)sys_gpu_ctx_create(5, 2);
    if (qctx <= 0) {
        u_puts("[test_gpu] FAIL: quota ctx create failed\n");
        sys_exit(3);
    }
    if (sys_gpu_submit(qctx, (const gpu_job_desc_t *)0, (uint64_t *)0) != E_FAULT) {
        u_puts("[test_gpu] FAIL: expected E_FAULT for NULL desc\n");
        sys_exit(4);
    }

    gpu_job_desc_t bad_op;
    for (size_t i = 0; i < sizeof(bad_op); i++) ((uint8_t *)&bad_op)[i] = 0;
    bad_op.opcode = 99;
    bad_op.cost_units = 10;
    if (sys_gpu_submit(qctx, &bad_op, (uint64_t *)0) != E_INVAL) {
        u_puts("[test_gpu] FAIL: expected E_INVAL for bad opcode\n");
        sys_exit(5);
    }

    /* Quota=2 test: submit 3 heavy jobs rapidly -> 3rd must hit E_AGAIN */
    gpu_job_desc_t qjob;
    for (size_t i = 0; i < sizeof(qjob); i++) ((uint8_t *)&qjob)[i] = 0;
    qjob.opcode = PVGPU_OP_STRESS_DRAW;
    qjob.cost_units = 80;
    uint64_t qf1 = 0, qf2 = 0;
    int64_t r1 = sys_gpu_submit(qctx, &qjob, &qf1);
    int64_t r2 = sys_gpu_submit(qctx, &qjob, &qf2);
    int64_t r3 = sys_gpu_submit(qctx, &qjob, (uint64_t *)0);
    if (r1 <= 0 || r2 <= 0 || r3 != E_AGAIN) {
        u_puts("[test_gpu] FAIL: quota enforcement mismatch r1=");
        u_put_int(r1); u_puts(" r2="); u_put_int(r2); u_puts(" r3="); u_put_int(r3); u_puts("\n");
        sys_exit(6);
    }
    sys_gpu_wait_fence(qf2, 3000);
    sys_gpu_ctl(GPU_CTL_CTX_DESTROY, (uint64_t)qctx, 0);
    u_puts("[test_gpu] Security & quota checks OK (E_INVAL, E_FAULT, E_AGAIN)\n");

    /* 2. Controlled A/B Benchmark: FIFO vs PRIO+AGING */
    uint64_t fifo_avg = 0, fifo_max = 0, fifo_pre = 0;
    uint64_t prio_avg = 0, prio_max = 0, prio_pre = 0;
    run_ab_round(PVGPU_POLICY_FIFO, &fifo_avg, &fifo_max, &fifo_pre);
    run_ab_round(PVGPU_POLICY_PRIO, &prio_avg, &prio_max, &prio_pre);

    /* Restore default policy */
    sys_gpu_ctl(GPU_CTL_SET_POLICY, PVGPU_POLICY_PRIO, 0);

    gpu_sched_stats_t end;
    sys_gpu_ctl(GPU_CTL_GET_STATS, (uint64_t)(uintptr_t)&end, sizeof(end));

    u_puts("[test_gpu] A/B FIFO : hi_wait_avg="); u_put_int((int64_t)fifo_avg);
    u_puts("us hi_wait_max="); u_put_int((int64_t)fifo_max); u_puts("us\n");
    u_puts("[test_gpu] A/B PRIO : hi_wait_avg="); u_put_int((int64_t)prio_avg);
    u_puts("us hi_wait_max="); u_put_int((int64_t)prio_max);
    u_puts("us preempts="); u_put_int((int64_t)prio_pre); u_puts("\n");
    u_puts("[test_gpu] Cleanup  : base_ctxs="); u_put_int((int64_t)base_ctxs);
    u_puts(" end_ctxs="); u_put_int((int64_t)end.active_ctxs);
    u_puts(" backend="); u_puts(end.renderer); u_puts("\n");

    if (prio_pre < 1 || prio_avg >= fifo_avg || end.active_ctxs != base_ctxs) {
        u_puts("[test_gpu] FAIL: scheduling metrics or cleanup assertion failed!\n");
        sys_exit(20);
    }

    u_puts("[test_gpu] ALL PV-GPU SCHEDULER CHECKS PASSED!\n");
    sys_exit(0);
    return 0;
}
