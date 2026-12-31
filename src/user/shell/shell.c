#include "../ulib/ulib.h"

static void cmd_help(void) {
    u_puts("RanaOS EL0 Shell Commands:\n");
    u_puts("  help                - show this help\n");
    u_puts("  sysinfo             - CPU load, RAM, FS & uptime\n");
    u_puts("  perf                - PIP mutex, RT scheduler & VM/COW profiler\n");
    u_puts("  gpuinfo             - PV-GPU scheduler status & latency stats\n");
    u_puts("  gpupolicy prio|fifo - switch GPU scheduling policy live\n");
    u_puts("  gpustress on|off    - toggle background low-prio GPU stress\n");
    u_puts("  ps                  - list kernel/user tasks\n");
    u_puts("  ls                  - list SimpleFS files\n");
    u_puts("  cat <path>          - print text file\n");
    u_puts("  rm <path>           - delete file\n");
    u_puts("  bgm play|pause|next|vol <0-100>|status\n");
    u_puts("  pet greet|liedown|matcha|stand|ping|state\n");
    u_puts("  link ble|phone|off|status\n");
    u_puts("  gba save|load|reset|status\n");
    u_puts("  poweroff            - shutdown QEMU cleanly\n");
}

static void cmd_perf(void) {
    u_sched_perf_t sp;
    u_vm_stats_t vm;
    if (sys_perf_info(&sp) < 0 || sys_vm_stats(&vm) < 0) {
        u_puts("perf query failed\n");
        return;
    }
    u_puts("=== RanaOS Real-Time Scheduler & VM Profiler ===\n");
    for (int c = 0; c < 4; c++) {
        uint64_t avg = sp.wake_samples[c] ? (sp.wake_lat_sum_us[c] / sp.wake_samples[c]) : 0;
        u_puts("  CPU"); u_put_int(c);
        u_puts(": ctx="); u_put_int((int64_t)sp.ctx_switches[c]);
        u_puts(" wake_avg="); u_put_int((int64_t)avg);
        u_puts("us wake_max="); u_put_int((int64_t)sp.max_wake_lat_us[c]);
        u_puts("us\n");
    }
    u_puts("  PIP Mutex : boosts="); u_put_int((int64_t)sp.pi_boosts_total);
    u_puts("\n");
    u_puts("  Audio RT  : periods="); u_put_int((int64_t)sp.audio_periods);
    u_puts(" misses="); u_put_int((int64_t)sp.audio_deadline_misses);
    u_puts(" max_period="); u_put_int((int64_t)sp.audio_max_period_us);
    u_puts("us\n");
    u_puts("  VM / COW  : demand_faults="); u_put_int((int64_t)vm.demand_faults);
    u_puts(" cow_faults="); u_put_int((int64_t)vm.cow_faults);
    u_puts(" cow_in_place="); u_put_int((int64_t)vm.cow_in_place);
    u_puts(" cow_shared="); u_put_int((int64_t)vm.cow_pages_shared);
    u_puts(" free_pages="); u_put_int((int64_t)vm.free_pages);
    u_puts("\n");
}

static void cmd_gpuinfo(void) {
    gpu_sched_stats_t st;
    if (sys_gpu_ctl(GPU_CTL_GET_STATS, (uint64_t)(uintptr_t)&st, sizeof(st)) < 0) {
        u_puts("gpuinfo query failed\n");
        return;
    }
    uint64_t hi_avg = st.hi_completed ? (st.hi_wait_sum_us / st.hi_completed) : 0;
    uint64_t lo_avg = st.lo_completed ? (st.lo_wait_sum_us / st.lo_completed) : 0;
    u_puts("=== RanaOS PV-GPU Paravirtualized Scheduler ===\n");
    u_puts("  Backend     : "); u_puts(st.hw_online ? "WebGL-HW (" : "Kernel-SW (");
    u_puts(st.renderer); u_puts(")\n");
    u_puts("  Policy      : "); u_puts(st.policy == PVGPU_POLICY_PRIO ? "PRIORITY+AGING" : "FIFO");
    u_puts(" | Stress="); u_puts(st.stress_active ? "ON" : "OFF");
    u_puts(" | Ctxs="); u_put_int((int64_t)st.active_ctxs);
    u_puts(" Pending="); u_put_int((int64_t)st.pending_jobs); u_puts("\n");
    u_puts("  Jobs        : sub="); u_put_int((int64_t)st.total_submitted);
    u_puts(" done="); u_put_int((int64_t)st.total_completed);
    u_puts(" preempts="); u_put_int((int64_t)st.preemptions);
    u_puts(" aging="); u_put_int((int64_t)st.aging_boosts);
    u_puts(" rej="); u_put_int((int64_t)st.rejected_jobs); u_puts("\n");
    u_puts("  High-Prio   : n="); u_put_int((int64_t)st.hi_completed);
    u_puts(" wait_avg="); u_put_int((int64_t)hi_avg);
    u_puts("us wait_max="); u_put_int((int64_t)st.hi_wait_max_us); u_puts("us\n");
    u_puts("  Low-Prio    : n="); u_put_int((int64_t)st.lo_completed);
    u_puts(" wait_avg="); u_put_int((int64_t)lo_avg);
    u_puts("us wait_max="); u_put_int((int64_t)st.lo_wait_max_us); u_puts("us\n");
}

int main(void) {
    u_puts("\n[shell.elf] RanaOS User-Space Shell ready (EL0, pid=");
    u_put_int(sys_getpid());
    u_puts("). Type 'help'.\n");

    char line[128];
    char buf[1024];

    for (;;) {
        u_puts("rana> ");
        int n = u_readline(line, sizeof(line));
        if (n <= 0) continue;

        if (u_strcmp(line, "help") == 0) {
            cmd_help();
        } else if (u_strcmp(line, "sysinfo") == 0) {
            if (sys_sysinfo(buf, sizeof(buf)) > 0) u_puts(buf);
        } else if (u_strcmp(line, "perf") == 0) {
            cmd_perf();
        } else if (u_strcmp(line, "gpuinfo") == 0) {
            cmd_gpuinfo();
        } else if (u_strncmp(line, "gpupolicy ", 10) == 0) {
            const char *p = line + 10;
            if (u_strcmp(p, "prio") == 0) {
                sys_gpu_ctl(GPU_CTL_SET_POLICY, PVGPU_POLICY_PRIO, 0);
                u_puts("PV-GPU policy -> PRIORITY+AGING\n");
            } else if (u_strcmp(p, "fifo") == 0) {
                sys_gpu_ctl(GPU_CTL_SET_POLICY, PVGPU_POLICY_FIFO, 0);
                u_puts("PV-GPU policy -> FIFO\n");
            } else {
                u_puts("usage: gpupolicy prio|fifo\n");
            }
        } else if (u_strncmp(line, "gpustress ", 10) == 0) {
            const char *s = line + 10;
            if (u_strcmp(s, "on") == 0) {
                sys_gpu_ctl(GPU_CTL_SET_STRESS, 1, 0);
                u_puts("PV-GPU background stress -> ON\n");
            } else if (u_strcmp(s, "off") == 0) {
                sys_gpu_ctl(GPU_CTL_SET_STRESS, 0, 0);
                u_puts("PV-GPU background stress -> OFF\n");
            } else {
                u_puts("usage: gpustress on|off\n");
            }
        } else if (u_strcmp(line, "ps") == 0) {
            sys_ps();
        } else if (u_strcmp(line, "ls") == 0) {
            int64_t r = sys_fs_list(buf, sizeof(buf));
            if (r >= 0) u_puts(buf);
            else u_puts("ls failed\n");
        } else if (u_strncmp(line, "cat ", 4) == 0) {
            int64_t r = sys_fs_read(line + 4, buf, sizeof(buf) - 1);
            if (r >= 0) {
                buf[r] = '\0';
                u_puts(buf);
                if (r > 0 && buf[r - 1] != '\n') u_puts("\n");
            } else {
                u_puts("cat failed\n");
            }
        } else if (u_strncmp(line, "rm ", 3) == 0) {
            if (sys_fs_delete(line + 3) == 0) u_puts("deleted\n");
            else u_puts("rm failed\n");
        } else if (u_strncmp(line, "bgm ", 4) == 0) {
            const char *sub = line + 4;
            if (u_strcmp(sub, "play") == 0) sys_audio_ctl(AUDIO_CMD_PLAY, 0, 0);
            else if (u_strcmp(sub, "pause") == 0) sys_audio_ctl(AUDIO_CMD_PAUSE, 0, 0);
            else if (u_strcmp(sub, "next") == 0) sys_audio_ctl(AUDIO_CMD_NEXT, 0, 0);
            else if (u_strncmp(sub, "vol ", 4) == 0) sys_audio_ctl(AUDIO_CMD_SET_VOL, (uint64_t)u_atoi(sub + 4), 0);
            else if (u_strcmp(sub, "status") == 0) {
                if (sys_audio_ctl(AUDIO_CMD_STATUS, (uint64_t)(uintptr_t)buf, sizeof(buf)) >= 0) {
                    u_puts(buf);
                    u_puts("\n");
                }
            } else {
                u_puts("usage: bgm play|pause|next|vol <0-100>|status\n");
            }
        } else if (u_strncmp(line, "pet ", 4) == 0) {
            const char *sub = line + 4;
            int64_t rc = E_INVAL;
            if (u_strcmp(sub, "greet") == 0) rc = sys_pet_cmd(PET_CMD_GREET, 0, 0);
            else if (u_strcmp(sub, "liedown") == 0) rc = sys_pet_cmd(PET_CMD_LIEDOWN, 0, 0);
            else if (u_strcmp(sub, "matcha") == 0) rc = sys_pet_cmd(PET_CMD_MATCHA, 0, 0);
            else if (u_strcmp(sub, "stand") == 0) rc = sys_pet_cmd(PET_CMD_STAND, 0, 0);
            else if (u_strcmp(sub, "ping") == 0) rc = sys_pet_cmd(PET_CMD_PING, 0, 0);
            else if (u_strcmp(sub, "state") == 0) {
                rc = sys_pet_cmd(PET_CMD_GET_STATE, (uint64_t)(uintptr_t)buf, sizeof(buf));
                if (rc >= 0) { u_puts(buf); u_puts("\n"); }
            } else {
                u_puts("usage: pet greet|liedown|matcha|stand|ping|state\n");
                continue;
            }
            u_puts("pet rc=");
            u_put_int(rc);
            u_puts("\n");
        } else if (u_strncmp(line, "link ", 5) == 0) {
            const char *sub = line + 5;
            int64_t rc;
            if (u_strcmp(sub, "ble") == 0) rc = sys_pet_cmd(PET_CMD_LINK_CONNECT, 1, 0);
            else if (u_strcmp(sub, "phone") == 0) rc = sys_pet_cmd(PET_CMD_LINK_CONNECT, 2, 0);
            else if (u_strcmp(sub, "off") == 0) rc = sys_pet_cmd(PET_CMD_LINK_DISCONNECT, 0, 0);
            else if (u_strcmp(sub, "status") == 0) {
                rc = sys_pet_cmd(PET_CMD_LINK_STATUS, (uint64_t)(uintptr_t)buf, sizeof(buf));
                if (rc >= 0) { u_puts(buf); u_puts("\n"); }
            } else {
                u_puts("usage: link ble|phone|off|status\n");
                continue;
            }
            u_puts("link rc=");
            u_put_int(rc);
            u_puts("\n");
        } else if (u_strncmp(line, "gba ", 4) == 0) {
            const char *sub = line + 4;
            if (u_strcmp(sub, "save") == 0) {
                u_puts(sys_gba_ctl(GBA_CMD_SAVE_STATE, 0, 0) == 0 ? "saved\n" : "save failed\n");
            } else if (u_strcmp(sub, "load") == 0) {
                u_puts(sys_gba_ctl(GBA_CMD_LOAD_STATE, 0, 0) == 0 ? "loaded\n" : "load failed\n");
            } else if (u_strcmp(sub, "reset") == 0) {
                sys_gba_ctl(GBA_CMD_RESET, 0, 0);
            } else if (u_strcmp(sub, "status") == 0) {
                if (sys_gba_ctl(GBA_CMD_STATUS, (uint64_t)(uintptr_t)buf, sizeof(buf)) >= 0) {
                    u_puts(buf);
                    u_puts("\n");
                }
            }
        } else if (u_strcmp(line, "poweroff") == 0) {
            u_puts("Shutting down...\n");
            sys_poweroff();
        } else {
            u_puts("Unknown command. Type 'help'.\n");
        }
    }
    return 0;
}
