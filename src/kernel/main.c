#include "kernel.h"
#include "virtio.h"
#include "fs.h"
#include "display.h"
#include "input.h"
#include "audio.h"
#include "ranapet.h"
#include "ranalink.h"
#include "gba_host.h"
#include "gpu_sched.h"
#define __KERNEL__
#include "syscall.h"

extern char __kernel_virt_start[];
extern char __kernel_virt_end[];
extern void smp_mark_cpu_online(uint32_t cpu);
extern void kernel_run_test_cmdline(const char *cmdline);

char g_boot_cmdline[256] = {0};

const char *kernel_get_cmdline(void) {
    return g_boot_cmdline;
}

static uint32_t fdt_be32(const uint8_t *p) {
    return ((uint32_t)p[0] << 24) | ((uint32_t)p[1] << 16) |
           ((uint32_t)p[2] << 8)  | (uint32_t)p[3];
}

static void parse_dtb_cmdline(uintptr_t dtb_pa) {
    if (dtb_pa == 0) dtb_pa = RAM_BASE;
    if (dtb_pa < RAM_BASE || dtb_pa >= RAM_END - 64) return;
    const uint8_t *dtb = (const uint8_t *)PA_TO_VA(dtb_pa);
    if (fdt_be32(dtb) != 0xD00DFEEDU) return;

    uint32_t off_struct  = fdt_be32(dtb + 8);
    uint32_t off_strings = fdt_be32(dtb + 12);
    uint32_t size_struct = fdt_be32(dtb + 36);
    if (off_struct + size_struct > 0x200000U) return;

    const uint8_t *p = dtb + off_struct;
    const uint8_t *end = p + size_struct;
    const char *strings = (const char *)(dtb + off_strings);

    int depth = 0;
    bool in_chosen = false;

    while (p + 4 <= end) {
        uint32_t tok = fdt_be32(p);
        p += 4;
        if (tok == 1U) {
            const char *name = (const char *)p;
            depth++;
            if (depth == 2 && strcmp(name, "chosen") == 0) in_chosen = true;
            p += ALIGN_UP(strlen(name) + 1, 4);
        } else if (tok == 2U) {
            if (depth == 2) in_chosen = false;
            depth--;
        } else if (tok == 3U) {
            if (p + 8 > end) break;
            uint32_t len = fdt_be32(p);
            uint32_t nameoff = fdt_be32(p + 4);
            p += 8;
            if (in_chosen && strcmp(strings + nameoff, "bootargs") == 0 && len > 0) {
                size_t copy = MIN((size_t)len, sizeof(g_boot_cmdline) - 1);
                memcpy(g_boot_cmdline, p, copy);
                g_boot_cmdline[copy] = '\0';
                return;
            }
            p += ALIGN_UP(len, 4);
        } else if (tok == 4U) {
            continue;
        } else {
            break;
        }
    }
}

void secondary_main(uint64_t cpu) {
    gic_init_cpu();
    timer_init_cpu();
    sched_start_cpu((uint32_t)cpu);
    smp_mark_cpu_online((uint32_t)cpu);
    irq_enable();

    for (;;) {
        wfi();
    }
}

static void phase4_smoke_test(void) {
    /* Let GBA (Core 1) + BGM (Core 2) + HUD (Core 0) run concurrently */
    sched_sleep_ms(600);
    uint64_t f1 = gba_get_frame_count();
    uint32_t h1 = gba_get_last_frame_hash();

    /* Inject Start + A + Right key presses to advance Javreak-Out past intro/title into gameplay */
    for (int i = 0; i < 4; i++) {
        input_inject_key(KEY_ENTER, true);
        sched_sleep_ms(80);
        input_inject_key(KEY_ENTER, false);
        sched_sleep_ms(120);
        input_inject_key(KEY_Z, true);
        sched_sleep_ms(80);
        input_inject_key(KEY_Z, false);
        sched_sleep_ms(120);
    }
    input_inject_key(KEY_RIGHT, true);
    sched_sleep_ms(200);
    input_inject_key(KEY_RIGHT, false);

    uint64_t f2 = gba_get_frame_count();
    uint32_t h2 = gba_get_last_frame_hash();

    /* Test save & load state to SimpleFS */
    int rc_save = gba_save_state_slot();
    sched_sleep_ms(100);
    int rc_load = gba_load_state_slot();
    sched_sleep_ms(150);

    uint64_t f3 = gba_get_frame_count();
    uint32_t nb = gba_get_nonblack_pixels();
    uint32_t fps = gba_get_fps();
    audio_status_t as;
    audio_get_status(&as);

    kprintf("[SMOKE] GBA rom='%s' frames=%llu->%llu->%llu fps=%u nonblack=%u hash=0x%08x->0x%08x save=%d load=%d\n",
            gba_get_rom_name(), f1, f2, f3, fps, nb, h1, h2, rc_save, rc_load);
    kprintf("[SMOKE] GPU flushes=%llu | SND frames=%llu | BGM periods=%llu non_silent=%llu\n",
            virtio_gpu_flush_count(), virtio_snd_frames_sent(),
            as.mixed_periods, as.non_silent_periods);

    bool gba_ok = gba_is_running() && f3 >= 20 && nb > 500 &&
                  (h1 != h2) && rc_save == 0 && rc_load == 0;
    bool bgm_ok = virtio_snd_ready() && virtio_snd_frames_sent() >= 16384 &&
                  as.non_silent_periods >= 16;

    if (gba_ok && bgm_ok && virtio_gpu_flush_count() >= 5) {
        kprintf("[SMOKE] Phase 4 Concurrent GBA + Independent BGM PASS!\n");
    } else {
        kprintf("[SMOKE] Phase 4 FAILED! gba_ok=%d bgm_ok=%d\n", gba_ok ? 1 : 0, bgm_ok ? 1 : 0);
    }
    psci_system_off();
}

void kernel_main(uintptr_t dtb_pa) {
    pl011_init();
    kprintf("\n==============================================\n");
    kprintf("  RanaOS AArch64 SMP Kernel Booting...\n");
    kprintf("==============================================\n");

    parse_dtb_cmdline(dtb_pa);
    if (g_boot_cmdline[0]) {
        kprintf("[BOOT] cmdline: %s\n", g_boot_cmdline);
    }

    uintptr_t phys_free_start = ALIGN_UP(VA_TO_PA((uintptr_t)__kernel_virt_end) + 0x10000ULL, PAGE_SIZE);
    pmm_init(phys_free_start, RAM_END);
    vmm_init();
    kheap_init();

    gic_init_dist();
    gic_init_cpu();
    pl011_enable_irq();
    timer_init_cpu();
    sched_init();
    sched_start_cpu(0);

    irq_enable();
    smp_boot_secondaries();

    virtio_scan_devices();
    virtio_blk_init();
    fs_init();
    virtio_gpu_init();
    gpu_sched_init();
    gpu_sched_start_task();
    virtio_input_init();
    virtio_snd_init();
    virtio_serial_init();
    ranapet_init();
    ranalink_init();

    audio_init();
    audio_scan_tracks();
    audio_start_task();

    bool is_test = (strstr(g_boot_cmdline, "test=") != NULL);

    ui_init();

    /* Skip starting GBA loop when testing pure non-GBA subsystems (faster & cleaner T01-T05, T09-T10) */
    bool skip_gba = (strstr(g_boot_cmdline, "test=T01") != NULL ||
                     strstr(g_boot_cmdline, "test=T02") != NULL ||
                     strstr(g_boot_cmdline, "test=T03") != NULL ||
                     strstr(g_boot_cmdline, "test=T04") != NULL ||
                     strstr(g_boot_cmdline, "test=T05") != NULL ||
                     strstr(g_boot_cmdline, "test=T09") != NULL ||
                     strstr(g_boot_cmdline, "test=T10") != NULL ||
                     strstr(g_boot_cmdline, "test=T11") != NULL);

    if (fs_is_mounted() && !skip_gba) {
        if (gba_init("/roms/game.gba") == 0) {
            if (!is_test) {
                /* Interactive boot starts on Home Game Launcher (GBA paused until Game 1 chosen) */
                gba_set_paused(true);
            }
            gba_start_task();
        }
    }

    if (is_test) {
        ui_set_mode(APP_BREAKOUT);
    } else {
        /* Pause BGM on Home Launcher; Game 1 plays Breakout playlist, Game 2 plays 01_haruhikage.wav */
        audio_bgm_pause();
        ui_set_mode(APP_LAUNCHER);
    }
    ui_start_compositor_task();

    if (is_test) {
        kernel_run_test_cmdline(g_boot_cmdline);
    }

    if (strstr(g_boot_cmdline, "phase4_smoke")) {
        phase4_smoke_test();
    }

    if (fs_is_mounted()) {
        proc_spawn_elf("/bin/shell.elf", (1U << CORE_USER));
    }

    for (;;) {
        sched_sleep_ms(1000);
    }
}
