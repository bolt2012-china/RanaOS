#include "kernel.h"
#include "virtio.h"
#include "fs.h"
#include "display.h"
#include "input.h"
#include "audio.h"
#include "ranapet.h"
#include "gba_host.h"
#include "gpu_sched.h"
#define __KERNEL__
#include "syscall.h"

extern int64_t audio_syscall_ctl(uint64_t cmd, uint64_t a1, uint64_t a2);
extern int64_t gba_syscall_ctl(uint64_t cmd, uint64_t a1, uint64_t a2);

/* ===================== T01: Boot, MMU & Memory ===================== */
static bool run_t01_boot_mm(void) {
    kprintf("[T01] Testing Boot, 4-level MMU, Timer & Memory Allocators...\n");
    uint64_t sctlr = 0;
    asm volatile("mrs %0, sctlr_el1" : "=r"(sctlr));
    bool mmu_on = (sctlr & 1ULL) && (sctlr & (1ULL << 2)) && (sctlr & (1ULL << 12));
    bool high_va = ((uintptr_t)&run_t01_boot_mm >= KERNEL_VIRT_BASE);

    uint64_t t0 = time_us();
    sched_sleep_ms(60);
    uint64_t dt = time_us() - t0;
    bool timer_ok = (dt >= 40000ULL && dt <= 500000ULL);

    /* PMM alloc/free + alignment + zero-leak check */
    size_t free_before = pmm_free_page_count();
    uintptr_t p1 = pmm_alloc_page();
    uintptr_t p2 = pmm_alloc_pages(16);
    bool pmm_ok = (p1 != 0) && ((p1 & (PAGE_SIZE - 1)) == 0) &&
                  (p2 != 0) && ((p2 & (PAGE_SIZE - 1)) == 0);
    if (p1) pmm_free_page(p1);
    if (p2) pmm_free_pages(p2, 16);
    size_t free_after = pmm_free_page_count();
    pmm_ok = pmm_ok && (free_before == free_after);

    /* Boundary: OOM requests must fail gracefully and return 0/NULL */
    uintptr_t oom_pa = pmm_alloc_pages(1000000ULL);
    void *oom_heap = kmalloc(1ULL << 38);
    bool oom_ok = (oom_pa == 0) && (oom_heap == NULL);

    /* Heap small, large (>32KB), aligned, and stress alloc/free */
    void *aligned = kmalloc_aligned(1234, PAGE_SIZE);
    void *large = kmalloc(256 * 1024);
    bool heap_ok = (aligned != NULL) && (((uintptr_t)aligned & (PAGE_SIZE - 1)) == 0) && (large != NULL);
    if (large) {
        memset(large, 0xA5, 256 * 1024);
        heap_ok = heap_ok && (((uint8_t *)large)[0] == 0xA5 && ((uint8_t *)large)[256 * 1024 - 1] == 0xA5);
    }
    kfree(aligned);
    kfree(large);

    void *ptrs[32];
    for (int i = 0; i < 32; i++) {
        ptrs[i] = kmalloc((size_t)(64 + i * 137));
        if (!ptrs[i]) heap_ok = false;
        else memset(ptrs[i], (int)(i + 1), (size_t)(64 + i * 137));
    }
    for (int i = 0; i < 32; i++) kfree(ptrs[i]);

    kprintf("[T01] mmu=%d high_va=%d timer_dt=%lluus pmm=%d oom=%d heap=%d free_pages=%lu\n",
            mmu_on, high_va, dt, pmm_ok, oom_ok, heap_ok, (unsigned long)free_after);
    return mmu_on && high_va && timer_ok && pmm_ok && oom_ok && heap_ok;
}

/* ===================== T02: 4-Core SMP & Sync ===================== */
static spinlock_t        g_t02_spin = SPINLOCK_INIT;
static volatile uint32_t g_t02_spin_cnt = 0;
static volatile uint32_t g_t02_cpu_mask = 0;
static volatile uint32_t g_t02_done = 0;
static mutex_t           g_t02_mtx;
static volatile uint32_t g_t02_mtx_cnt = 0;
static volatile uint32_t g_t02_mtx_done = 0;

static void t02_spin_worker(void *arg) {
    uint32_t expected_cpu = (uint32_t)(uintptr_t)arg;
    uint32_t my_cpu = cpu_id();
    for (int i = 0; i < 50000; i++) {
        uint64_t f = spin_lock_irqsave(&g_t02_spin);
        g_t02_spin_cnt++;
        spin_unlock_irqrestore(&g_t02_spin, f);
    }
    if (my_cpu == expected_cpu) {
        __atomic_fetch_or(&g_t02_cpu_mask, (1U << my_cpu), __ATOMIC_SEQ_CST);
    }
    __atomic_fetch_add(&g_t02_done, 1, __ATOMIC_SEQ_CST);
}

static void t02_mtx_worker(void *arg UNUSED) {
    for (int i = 0; i < 5000; i++) {
        mutex_lock(&g_t02_mtx);
        g_t02_mtx_cnt++;
        mutex_unlock(&g_t02_mtx);
    }
    __atomic_fetch_add(&g_t02_mtx_done, 1, __ATOMIC_SEQ_CST);
}

static bool run_t02_smp_sched(void) {
    kprintf("[T02] Testing 4-Core SMP Pinning, Spinlock & Mutex Concurrency Stress...\n");
    uint32_t online = smp_online_cpus();
    g_t02_spin_cnt = 0;
    g_t02_cpu_mask = 0;
    g_t02_done = 0;
    mutex_init(&g_t02_mtx);
    g_t02_mtx_cnt = 0;
    g_t02_mtx_done = 0;

    for (uint32_t c = 0; c < MAX_CPUS; c++) {
        task_create_kernel("t02_spin", t02_spin_worker, (void *)(uintptr_t)c, 2, (1U << c));
        task_create_kernel("t02_mtx",  t02_mtx_worker,  NULL,                  2, (1U << c));
    }

    uint64_t deadline = time_ms() + 8000ULL;
    while ((g_t02_done < MAX_CPUS || g_t02_mtx_done < MAX_CPUS) && time_ms() < deadline) {
        sched_sleep_ms(10);
    }

    kprintf("[T02] online=%u cpu_mask=0x%x spin_cnt=%u/200000 mtx_cnt=%u/20000\n",
            online, g_t02_cpu_mask, g_t02_spin_cnt, g_t02_mtx_cnt);
    return (online == 4) && (g_t02_cpu_mask == 0xFU) &&
           (g_t02_spin_cnt == 200000U) && (g_t02_mtx_cnt == 20000U);
}

/* ===================== T03: EL0 Isolation & Syscalls ===================== */
static bool run_t03_el0_isolation(void) {
    kprintf("[T03] Testing EL0 User-Mode Isolation, ELF64 Loader & Syscall Robustness...\n");

    int pid1 = proc_spawn_elf("/bin/test_syscall.elf", (1U << CORE_USER));
    int rc1 = -999;
    if (pid1 > 0) task_wait(pid1, &rc1);

    /* Fault isolation: EL0 tries to read/write kernel higher-half memory -> Data Abort */
    int pid2 = proc_spawn_elf("/bin/test_isolation.elf", (1U << CORE_USER));
    int rc2 = 0;
    bool faulted = false;
    uint64_t far = 0;
    if (pid2 > 0) task_wait_fault_info(pid2, &rc2, &faulted, &far);

    /* Verify kernel survived EL0 fault by spawning another healthy EL0 process */
    int pid3 = proc_spawn_elf("/bin/test_syscall.elf", (1U << CORE_USER));
    int rc3 = -999;
    if (pid3 > 0) task_wait(pid3, &rc3);

    /* Boundary: missing ELF must fail cleanly */
    int pid_bad = proc_spawn_elf("/bin/does_not_exist.elf", (1U << CORE_USER));

    kprintf("[T03] syscall_test=(pid=%d,rc=%d) fault_iso=(pid=%d,rc=%d,fault=%d,far=0x%llx) post_recovery=(pid=%d,rc=%d) bad_elf=%d\n",
            pid1, rc1, pid2, rc2, faulted ? 1 : 0, far, pid3, rc3, pid_bad);
    return (pid1 > 0 && rc1 == 0) &&
           (pid2 > 0 && faulted && rc2 == -11) &&
           (pid3 > 0 && rc3 == 0) &&
           (pid_bad < 0);
}

/* ===================== T04: VirtIO-Blk & SimpleFS ===================== */
static bool run_t04_fs(bool reboot_verify, bool expect_corrupt) {
    if (expect_corrupt) {
        kprintf("[T04-CORRUPT] Verifying SimpleFS rejects corrupted superblock cleanly...\n");
        bool rejected = !fs_is_mounted();
        kprintf("[T04-CORRUPT] fs_is_mounted=%d (expected 0)\n", fs_is_mounted() ? 1 : 0);
        return rejected;
    }

    if (reboot_verify) {
        kprintf("[T04-REBOOT] Verifying cross-reboot file persistence on SimpleFS...\n");
        uint8_t *buf = NULL;
        uint32_t len = 0;
        int rc = fs_read_all("/saves/t04_persist.bin", &buf, &len);
        bool ok = (rc == FS_OK && len == 8192 && buf != NULL);
        if (ok) {
            for (uint32_t i = 0; i < len; i++) {
                if (buf[i] != (uint8_t)((i * 37U + 13U) & 0xFFU)) {
                    ok = false;
                    break;
                }
            }
        }
        if (buf) kfree(buf);
        /* Clean up test file */
        fs_delete("/saves/t04_persist.bin");
        kprintf("[T04-REBOOT] read_rc=%d len=%u match=%d\n", rc, len, ok);
        return ok;
    }

    kprintf("[T04] Testing VirtIO-Blk + SimpleFS R/W, Delete & Boundary Errors...\n");
    if (!virtio_blk_ready() || !fs_is_mounted()) return false;

    static uint8_t pattern[8192];
    for (uint32_t i = 0; i < sizeof(pattern); i++) {
        pattern[i] = (uint8_t)((i * 37U + 13U) & 0xFFU);
    }

    int wrc = fs_write_file("/saves/t04_persist.bin", pattern, sizeof(pattern));
    uint8_t *rbuf = NULL;
    uint32_t rlen = 0;
    int rrc = fs_read_all("/saves/t04_persist.bin", &rbuf, &rlen);
    bool rw_ok = (wrc == FS_OK && rrc == FS_OK && rlen == sizeof(pattern) &&
                  rbuf != NULL && memcmp(rbuf, pattern, sizeof(pattern)) == 0);
    if (rbuf) kfree(rbuf);

    /* Temporary create + overwrite + delete */
    const char *msg1 = "hello_v1";
    const char *msg2 = "hello_v2_longer_payload";
    bool del_ok = (fs_write_file("/tmp/t04_tmp.txt", (const uint8_t *)msg1, strlen(msg1)) == FS_OK) &&
                  (fs_write_file("/tmp/t04_tmp.txt", (const uint8_t *)msg2, strlen(msg2)) == FS_OK) &&
                  (fs_delete("/tmp/t04_tmp.txt") == FS_OK) &&
                  (fs_delete("/tmp/t04_tmp.txt") == FS_ERR_NOENT);

    /* Boundary checks: invalid path, missing file, disk-full (>32MB) */
    int bad_path = fs_write_file("relative_no_slash.txt", (const uint8_t *)"x", 1);
    uint8_t *dummy = NULL;
    uint32_t dlen = 0;
    int no_ent = fs_read_all("/no/such/file.bin", &dummy, &dlen);
    int too_big = fs_write_file("/tmp/too_big.bin", pattern, 64U * 1024U * 1024U);

    kprintf("[T04] rw=%d del=%d bad_path=%d no_ent=%d too_big=%d\n",
            rw_ok, del_ok, bad_path, no_ent, too_big);
    return rw_ok && del_ok &&
           (bad_path == FS_ERR_INVAL) &&
           (no_ent == FS_ERR_NOENT) &&
           (too_big == FS_ERR_NOSPC);
}

/* ===================== T05: Independent BGM & Audio Mixer ===================== */
static bool run_t05_audio_bgm(void) {
    kprintf("[T05] Testing Independent BGM (Core 2) & Real-Time Audio Mixer...\n");
    if (!virtio_snd_ready()) return false;

    /* Play initial track for 450 ms */
    sched_sleep_ms(450);
    audio_status_t s1;
    audio_get_status(&s1);

    /* Test pause -> resume -> volume clamp -> mute toggle -> next track -> invalid cmd */
    int r_pause  = (int)audio_syscall_ctl(AUDIO_CMD_PAUSE, 0, 0);
    sched_sleep_ms(60);
    audio_status_t sp;
    audio_get_status(&sp);
    bool paused_ok = !sp.playing;

    int r_play   = (int)audio_syscall_ctl(AUDIO_CMD_PLAY, 0, 0);
    int r_vol1   = (int)audio_syscall_ctl(AUDIO_CMD_SET_VOL, 80, 0);
    int r_vol2   = (int)audio_syscall_ctl(AUDIO_CMD_SET_VOL, 250, 0); /* out-of-range -> E_INVAL */
    audio_status_t sv;
    audio_get_status(&sv);
    bool vol_ok  = (r_vol1 == 0 && r_vol2 == E_INVAL && sv.bgm_vol == 80);

    int r_mute1  = (int)audio_syscall_ctl(AUDIO_CMD_MUTE, 1, 0);
    sched_sleep_ms(40);
    int r_mute0  = (int)audio_syscall_ctl(AUDIO_CMD_MUTE, 0, 0);
    int r_next   = (int)audio_syscall_ctl(AUDIO_CMD_NEXT, 0, 0);
    int r_inval  = (int)audio_syscall_ctl(999, 0, 0);

    /* Let switched track play for another 500 ms */
    sched_sleep_ms(500);
    audio_status_t s2;
    audio_get_status(&s2);

    kprintf("[T05] tracks=%u t1='%s' t2='%s' frames=%llu periods=%llu non_silent=%llu paused=%d vol_clamp=%d inv=%d\n",
            s2.track_count, s1.track_name, s2.track_name,
            virtio_snd_frames_sent(), s2.mixed_periods, s2.non_silent_periods,
            paused_ok, vol_ok, r_inval);

    return (r_pause == 0 && paused_ok && r_play == 0 &&
            vol_ok && r_mute1 == 0 && r_mute0 == 0 && r_next == 0 && r_inval == E_INVAL) &&
           (s2.track_count >= 2) &&
           (strcmp(s1.track_name, s2.track_name) != 0) &&
           (virtio_snd_frames_sent() >= 24000ULL) &&
           (s2.non_silent_periods >= 24ULL);
}

/* ===================== T06: GBA Emulator, Input & Save/Load ===================== */
static bool run_t06_gba(void) {
    kprintf("[T06] Testing mGBA Core (Core 1), Rendering, Input & Instant Save/Load...\n");
    for (int w = 0; w < 50 && !gba_is_running(); w++) sched_sleep_ms(10);
    if (!gba_is_running()) return false;

    sched_sleep_ms(500);
    uint64_t f1 = gba_get_frame_count();
    uint32_t h1 = gba_get_last_frame_hash();

    /* Inject Start + A + Right to enter gameplay in Javreak-Out.gba */
    for (int i = 0; i < 4; i++) {
        input_inject_key(KEY_ENTER, true);  sched_sleep_ms(60);
        input_inject_key(KEY_ENTER, false); sched_sleep_ms(80);
        input_inject_key(KEY_Z, true);      sched_sleep_ms(60);
        input_inject_key(KEY_Z, false);     sched_sleep_ms(80);
    }
    input_inject_key(KEY_RIGHT, true);
    sched_sleep_ms(200);
    input_inject_key(KEY_RIGHT, false);

    uint64_t f2 = gba_get_frame_count();
    uint32_t h2 = gba_get_last_frame_hash();

    int rc_save = gba_save_state_slot();
    sched_sleep_ms(100);
    int rc_load = gba_load_state_slot();
    sched_sleep_ms(150);

    int rc_inval = (int)gba_syscall_ctl(999, 0, 0);
    uint64_t f3 = gba_get_frame_count();
    uint32_t nb = gba_get_nonblack_pixels();
    uint32_t fps = gba_get_fps();

    kprintf("[T06] rom='%s' frames=%llu->%llu->%llu fps=%u nonblack=%u hash=0x%08x->0x%08x save=%d load=%d inv=%d\n",
            gba_get_rom_name(), f1, f2, f3, fps, nb, h1, h2, rc_save, rc_load, rc_inval);

    return (f1 >= 10 && f2 > f1 && f3 > f2 && nb > 500 &&
            h1 != h2 && rc_save == 0 && rc_load == 0 && rc_inval == E_INVAL);
}

/* ===================== T07: Fixed Concurrent GBA + Independent BGM ===================== */
static bool run_t07_concurrent(void) {
    kprintf("[T07] Testing Concurrent GBA (Core 1) + Independent BGM (Core 2) + HUD (Core 0)...\n");
    for (int w = 0; w < 50 && !gba_is_running(); w++) sched_sleep_ms(10);
    if (!gba_is_running() || !virtio_snd_ready() || !virtio_gpu_ready()) return false;

    uint64_t gf0 = gba_get_frame_count();
    uint64_t gpu0 = virtio_gpu_flush_count();
    uint64_t snd0 = virtio_snd_frames_sent();
    uint32_t h0 = gba_get_last_frame_hash();

    /* Simulate active player input while BGM plays uninterrupted on Core 2 */
    for (int i = 0; i < 6; i++) {
        input_inject_key((i & 1) ? KEY_LEFT : KEY_RIGHT, true);
        input_inject_key(KEY_ENTER, (i < 2));
        sched_sleep_ms(120);
        input_inject_key((i & 1) ? KEY_LEFT : KEY_RIGHT, false);
        input_inject_key(KEY_ENTER, false);
        sched_sleep_ms(80);
    }
    sched_sleep_ms(300);

    uint64_t gf1 = gba_get_frame_count();
    uint64_t gpu1 = virtio_gpu_flush_count();
    uint64_t snd1 = virtio_snd_frames_sent();
    uint32_t h1 = gba_get_last_frame_hash();
    uint32_t nb = gba_get_nonblack_pixels();
    audio_status_t as;
    audio_get_status(&as);

    uint64_t d_gba = gf1 - gf0;
    uint64_t d_gpu = gpu1 - gpu0;
    uint64_t d_snd = snd1 - snd0;

    kprintf("[T07] d_gba=%llu fps=%u nonblack=%u hash_chg=%d | d_gpu=%llu | d_snd=%llu bgm_non_silent=%llu/%llu\n",
            d_gba, gba_get_fps(), nb, (h0 != h1) ? 1 : 0, d_gpu, d_snd,
            as.non_silent_periods, as.mixed_periods);

    return (d_gba >= 35 && nb > 500 && h0 != h1) &&
           (d_gpu >= 15) &&
           (d_snd >= 48000ULL) &&
           (as.non_silent_periods >= 40ULL);
}

/* ===================== T09: PIP Mutex & Real-Time Profiler ===================== */
static mutex_t           g_t09_mtx;
static volatile uint64_t g_t09_work_iters = 0;
static volatile uint32_t g_t09_l_locked = 0;
static volatile uint32_t g_t09_l_boosted_prio = 99;
static volatile uint32_t g_t09_l_restored_prio = 99;
static volatile uint32_t g_t09_m_running = 0;
static volatile uint32_t g_t09_h_started = 0;
static volatile uint64_t g_t09_h_wait_us = 0;
static volatile uint32_t g_t09_done_mask = 0;

static void t09_burn_unit(void) {
    volatile uint32_t acc = 0;
    for (uint32_t i = 0; i < 4096U; i++) {
        acc += i;
    }
    (void)acc;
}

static void t09_low_worker(void *arg UNUSED) {
    mutex_lock(&g_t09_mtx);
    __atomic_store_n(&g_t09_l_locked, 1, __ATOMIC_SEQ_CST);

    /* Hold the lock until H actually contends, so the scenario does not depend on how
     * quickly the IPIs that start M and H reach Core 3; then run ~20ms of CPU work. */
    uint32_t min_prio = task_current()->priority;
    while (!__atomic_load_n(&g_t09_h_started, __ATOMIC_SEQ_CST)) {
        t09_burn_unit();
    }
    for (uint64_t k = 0; k < g_t09_work_iters; k++) {
        t09_burn_unit();
        uint32_t p = task_current()->priority;
        if (p < min_prio) min_prio = p;
    }
    g_t09_l_boosted_prio = min_prio;

    mutex_unlock(&g_t09_mtx);
    g_t09_l_restored_prio = task_current()->priority;
    __atomic_fetch_or(&g_t09_done_mask, 1U, __ATOMIC_SEQ_CST);
}

static void t09_med_worker(void *arg UNUSED) {
    __atomic_store_n(&g_t09_m_running, 1, __ATOMIC_SEQ_CST);
    uint64_t t0 = time_us();
    while (time_us() - t0 < 220000ULL) {
        asm volatile("nop");
    }
    __atomic_fetch_or(&g_t09_done_mask, 2U, __ATOMIC_SEQ_CST);
}

static void t09_high_worker(void *arg UNUSED) {
    __atomic_store_n(&g_t09_h_started, 1, __ATOMIC_SEQ_CST);
    uint64_t t0 = time_us();
    mutex_lock(&g_t09_mtx);
    g_t09_h_wait_us = time_us() - t0;
    mutex_unlock(&g_t09_mtx);
    __atomic_fetch_or(&g_t09_done_mask, 4U, __ATOMIC_SEQ_CST);
}

static uint64_t run_t09_trial(bool pip_en, uint32_t *out_min_prio, uint32_t *out_restored_prio, uint32_t *out_boosts) {
    mutex_init_pip(&g_t09_mtx, pip_en);
    g_t09_l_locked = 0;
    g_t09_l_boosted_prio = 99;
    g_t09_l_restored_prio = 99;
    g_t09_m_running = 0;
    g_t09_h_started = 0;
    g_t09_h_wait_us = 0;
    g_t09_done_mask = 0;

    /* 1. Spawn Low-priority holder L (prio 5) on Core 3 */
    task_t *tl = task_create_kernel("t09_L", t09_low_worker, NULL, 5, (1U << CORE_USER));
    while (!__atomic_load_n(&g_t09_l_locked, __ATOMIC_SEQ_CST)) {
        sched_sleep_ms(1);
    }

    /* 2. Spawn Medium-priority CPU hog M (prio 3) on Core 3 -> preempts L */
    task_t *tm = task_create_kernel("t09_M", t09_med_worker, NULL, 3, (1U << CORE_USER));
    while (!__atomic_load_n(&g_t09_m_running, __ATOMIC_SEQ_CST)) {
        sched_sleep_ms(1);
    }
    sched_sleep_ms(4);

    /* 3. Spawn High-priority waiter H (prio 1) on Core 3 -> contends on g_t09_mtx */
    task_t *th = task_create_kernel("t09_H", t09_high_worker, NULL, 1, (1U << CORE_USER));

    uint64_t deadline = time_ms() + 5000ULL;
    while (__atomic_load_n(&g_t09_done_mask, __ATOMIC_SEQ_CST) != 7U && time_ms() < deadline) {
        sched_sleep_ms(5);
    }

    if (tl) task_wait(tl->tid, NULL);
    if (tm) task_wait(tm->tid, NULL);
    if (th) task_wait(th->tid, NULL);

    if (out_min_prio) *out_min_prio = g_t09_l_boosted_prio;
    if (out_restored_prio) *out_restored_prio = g_t09_l_restored_prio;
    if (out_boosts) *out_boosts = g_t09_mtx.pi_boosts;
    return g_t09_h_wait_us;
}

static bool run_t09_pip_rt(void) {
    kprintf("[T09] Testing Priority Inheritance Protocol (PIP) A/B Benchmark & RT Profiler...\n");

    /* Calibrate ~20ms of t09_burn_unit() calls for current host TCG speed */
    uint64_t ct0 = time_us();
    uint64_t units = 0;
    while (time_us() - ct0 < 20000ULL) {
        t09_burn_unit();
        units++;
    }
    g_t09_work_iters = (units > 8ULL) ? units : 8ULL;

    /* Run A: PIP disabled -> classic unbounded priority inversion */
    uint32_t no_pip_min = 99, no_pip_rest = 99, no_pip_boosts = 0;
    uint64_t wait_no_pip_us = run_t09_trial(false, &no_pip_min, &no_pip_rest, &no_pip_boosts);

    /* Run B: PIP enabled -> L inherits prio 1, preempts M, H unblocks fast */
    uint32_t pip_min = 99, pip_rest = 99, pip_boosts = 0;
    uint64_t wait_pip_us = run_t09_trial(true, &pip_min, &pip_rest, &pip_boosts);

    sched_perf_t perf;
    sched_get_perf(&perf);

    uint64_t no_pip_ms = wait_no_pip_us / 1000ULL;
    uint64_t pip_ms    = wait_pip_us / 1000ULL;
    bool inversion_fixed = (no_pip_ms >= 150ULL) && (pip_ms <= 65ULL) && (wait_pip_us * 3ULL < wait_no_pip_us);
    bool prio_ok = (no_pip_min == 5) && (pip_min == 1) && (pip_rest == 5) && (pip_boosts >= 1);
    bool perf_ok = (perf.pi_boosts_total >= 1) && (perf.ctx_switches[CORE_USER] > 0) &&
                   (perf.wake_samples[CORE_USER] > 0) && (perf.audio_periods > 0);

    kprintf("[T09] A/B wait_H: no_PIP=%llums vs PIP=%llums | L_prio(no_PIP=%u,PIP_boost=%u->rest=%u) | boosts=%u | audio_per=%llu misses=%llu\n",
            no_pip_ms, pip_ms, no_pip_min, pip_min, pip_rest, pip_boosts,
            perf.audio_periods, perf.audio_deadline_misses);
    return inversion_fixed && prio_ok && perf_ok;
}

/* ===================== T10: VMA Demand Paging & COW fork() ===================== */
static bool run_t10_vm_cow(void) {
    kprintf("[T10] Testing EL0 VMA Demand Paging (SYS_MMAP/MUNMAP) & Copy-on-Write SYS_FORK/WAITPID...\n");
    vm_stats_t v0, v1;
    vmm_get_stats(&v0);
    size_t free_before = pmm_free_page_count();

    int pid = proc_spawn_elf("/bin/test_vm.elf", (1U << CORE_USER));
    int rc = -999;
    if (pid > 0) task_wait(pid, &rc);

    vmm_get_stats(&v1);
    size_t free_after = pmm_free_page_count();

    uint64_t d_demand   = v1.demand_faults - v0.demand_faults;
    uint64_t d_cow      = v1.cow_faults - v0.cow_faults;
    uint64_t d_inplace  = v1.cow_in_place - v0.cow_in_place;
    uint64_t d_shared   = v1.cow_pages_shared - v0.cow_pages_shared;
    int64_t  page_delta = (int64_t)free_after - (int64_t)free_before;

    kprintf("[T10] pid=%d rc=%d | demand_faults=%llu cow_faults=%llu in_place=%llu shared=%llu | free_delta=%lld\n",
            pid, rc, d_demand, d_cow, d_inplace, d_shared, (long long)page_delta);

    return (pid > 0 && rc == 0) &&
           (d_demand >= 12) &&
           (d_cow >= 3) &&
           (d_inplace >= 1) &&
           (d_shared >= 8) &&
           (page_delta == 0);
}

/* ===================== T11: Paravirtualized GPU Scheduler (PV-GPU) ===================== */
static bool run_t11_pvgpu(void) {
    kprintf("[T11] Testing Paravirtualized GPU Scheduler (Multi-Context, Quota, FIFO vs PRIO+Aging)...\n");
    if (gpu_sched_ring_pa() == 0) return false;

    gpu_sched_stats_t s0, s1;
    gpu_sched_get_stats(&s0);

    int pid = proc_spawn_elf("/bin/test_gpu.elf", (1U << CORE_USER));
    int rc = -999;
    if (pid > 0) task_wait(pid, &rc);

    gpu_sched_get_stats(&s1);
    kprintf("[T11] pid=%d rc=%d | ring_pa=0x%lx total_done=%llu preempts=%llu rej=%llu active_ctxs=%u->%u backend=%s\n",
            pid, rc, (unsigned long)gpu_sched_ring_pa(),
            (unsigned long long)s1.total_completed,
            (unsigned long long)s1.preemptions,
            (unsigned long long)s1.rejected_jobs,
            s0.active_ctxs, s1.active_ctxs, s1.renderer);

    return (pid > 0 && rc == 0) &&
           (s1.total_completed >= 20) &&
           (s1.preemptions >= 1) &&
           (s1.rejected_jobs >= 2) &&
           (s1.active_ctxs == s0.active_ctxs);
}

void kernel_run_test_cmdline(const char *cmdline) {
    const char *t = strstr(cmdline, "test=");
    if (!t) return;
    t += 5;

    bool pass = false;
    const char *name = "UNKNOWN";

    if (strncmp(t, "T01", 3) == 0) {
        name = "T01"; pass = run_t01_boot_mm();
    } else if (strncmp(t, "T02", 3) == 0) {
        name = "T02"; pass = run_t02_smp_sched();
    } else if (strncmp(t, "T03", 3) == 0) {
        name = "T03"; pass = run_t03_el0_isolation();
    } else if (strncmp(t, "T04_REBOOT", 10) == 0) {
        name = "T04_REBOOT"; pass = run_t04_fs(true, false);
    } else if (strncmp(t, "T04_CORRUPT", 11) == 0) {
        name = "T04_CORRUPT"; pass = run_t04_fs(false, true);
    } else if (strncmp(t, "T04", 3) == 0) {
        name = "T04"; pass = run_t04_fs(false, false);
    } else if (strncmp(t, "T05", 3) == 0) {
        name = "T05"; pass = run_t05_audio_bgm();
    } else if (strncmp(t, "T06", 3) == 0) {
        name = "T06"; pass = run_t06_gba();
    } else if (strncmp(t, "T07", 3) == 0) {
        name = "T07"; pass = run_t07_concurrent();
    } else if (strncmp(t, "T09", 3) == 0) {
        name = "T09"; pass = run_t09_pip_rt();
    } else if (strncmp(t, "T10", 3) == 0) {
        name = "T10"; pass = run_t10_vm_cow();
    } else if (strncmp(t, "T11", 3) == 0) {
        name = "T11"; pass = run_t11_pvgpu();
    } else {
        kprintf("[TEST] Unknown test case: %s\n", t);
        psci_system_off();
    }

    kprintf("[TEST-RESULT] %s: %s\n", name, pass ? "PASS" : "FAIL");
    psci_system_off();
}
