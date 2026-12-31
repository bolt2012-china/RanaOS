#include "kernel.h"
#include "fs.h"
#include "gpu_sched.h"
#include "ranalink.h"
#define __KERNEL__
#include "syscall.h"

/* Weak hooks implemented in Phases 3-5 */
__attribute__((weak))
int64_t audio_syscall_ctl(uint64_t cmd, uint64_t a1, uint64_t a2) {
    (void)cmd; (void)a1; (void)a2;
    return E_NOSYS;
}

__attribute__((weak))
int64_t ranapet_syscall_cmd(uint64_t cmd, uint64_t a1, uint64_t a2) {
    (void)cmd; (void)a1; (void)a2;
    return E_NOSYS;
}

__attribute__((weak))
int64_t gba_syscall_ctl(uint64_t cmd, uint64_t a1, uint64_t a2) {
    (void)cmd; (void)a1; (void)a2;
    return E_NOSYS;
}

/* Simple kernel IPC mailbox queue for EL0 inter-process communication */
#define IPC_QUEUE_LEN 16
#define IPC_MAX_MSG   128

typedef struct {
    int      src_pid;
    uint32_t len;
    uint8_t  data[IPC_MAX_MSG];
} ipc_msg_t;

static ipc_msg_t  g_ipc_q[IPC_QUEUE_LEN];
static uint32_t   g_ipc_head = 0;
static uint32_t   g_ipc_tail = 0;
static spinlock_t g_ipc_lock = SPINLOCK_INIT;

static int copy_from_user(task_t *cur, void *kdst, uintptr_t uva, size_t len) {
    if (!cur || !cur->ttbr0_pa) return E_FAULT;
    if (!vmm_ensure_user_buf(cur, uva, len, false)) return E_FAULT;
    size_t done = 0;
    while (done < len) {
        uintptr_t pa = vmm_translate(cur->ttbr0_pa, uva + done, NULL);
        if (!pa) return E_FAULT;
        size_t page_rem = PAGE_SIZE - ((uva + done) & (PAGE_SIZE - 1));
        size_t chunk = MIN(len - done, page_rem);
        memcpy((uint8_t *)kdst + done, PA_TO_VA(pa), chunk);
        done += chunk;
    }
    return 0;
}

static int copy_to_user(task_t *cur, uintptr_t uva, const void *ksrc, size_t len) {
    if (!cur || !cur->ttbr0_pa) return E_FAULT;
    if (!vmm_ensure_user_buf(cur, uva, len, true)) return E_FAULT;
    size_t done = 0;
    while (done < len) {
        uintptr_t pa = vmm_translate(cur->ttbr0_pa, uva + done, NULL);
        if (!pa) return E_FAULT;
        size_t page_rem = PAGE_SIZE - ((uva + done) & (PAGE_SIZE - 1));
        size_t chunk = MIN(len - done, page_rem);
        memcpy(PA_TO_VA(pa), (const uint8_t *)ksrc + done, chunk);
        done += chunk;
    }
    return 0;
}

static int copy_str_from_user(task_t *cur, char *kdst, size_t max_len, uintptr_t uva) {
    if (!cur || !cur->ttbr0_pa || max_len == 0) return E_FAULT;
    for (size_t i = 0; i < max_len - 1; i++) {
        if (!vmm_ensure_user_buf(cur, uva + i, 1, false)) return E_FAULT;
        uintptr_t pa = vmm_translate(cur->ttbr0_pa, uva + i, NULL);
        if (!pa) return E_FAULT;
        char c = *(const char *)PA_TO_VA(pa);
        kdst[i] = c;
        if (c == '\0') return 0;
    }
    kdst[max_len - 1] = '\0';
    return 0;
}

typedef struct {
    char  *buf;
    size_t cap;
    size_t pos;
} fs_list_buf_t;

static void fs_list_append(const char *path, uint32_t size, void *ctx) {
    fs_list_buf_t *lb = (fs_list_buf_t *)ctx;
    if (lb->pos + 1 >= lb->cap) return;
    int n = snprintf(lb->buf + lb->pos, lb->cap - lb->pos, "%-28s %u bytes\n", path, size);
    if (n > 0) {
        lb->pos += MIN((size_t)n, lb->cap - lb->pos - 1);
    }
}

int64_t syscall_dispatch(uint64_t num, uint64_t a0, uint64_t a1,
                         uint64_t a2, uint64_t a3, uint64_t a4 UNUSED, uint64_t a5 UNUSED) {
    task_t *cur = task_current();

    switch (num) {
    case SYS_EXIT:
        task_exit((int)a0);
        return 0;

    case SYS_WRITE: {
        /* a0=fd (1=stdout), a1=buf, a2=len */
        size_t len = (size_t)a2;
        if (len > 4096) len = 4096;
        if (len == 0) return 0;
        char tmp[256];
        size_t written = 0;
        while (written < len) {
            size_t chunk = MIN(sizeof(tmp) - 1, len - written);
            if (copy_from_user(cur, tmp, (uintptr_t)a1 + written, chunk) != 0) {
                return E_FAULT;
            }
            tmp[chunk] = '\0';
            kprintf("%s", tmp);
            written += chunk;
        }
        return (int64_t)written;
    }

    case SYS_READ: {
        /* a0=fd (0=stdin), a1=buf, a2=len */
        size_t len = (size_t)a2;
        if (len == 0) return 0;
        if (!vmm_ensure_user_buf(cur, (uintptr_t)a1, len, true)) return E_FAULT;
        char c = pl011_getc_blocking();
        if (copy_to_user(cur, (uintptr_t)a1, &c, 1) != 0) return E_FAULT;
        return 1;
    }

    case SYS_YIELD:
        sched_yield();
        return 0;

    case SYS_SLEEP_MS:
        sched_sleep_ms(a0);
        return 0;

    case SYS_GETPID:
        return cur ? cur->tid : -1;

    case SYS_GETTIME_MS:
        return (int64_t)time_ms();

    case SYS_PS:
        sched_dump_tasks();
        return 0;

    case SYS_FS_LIST: {
        size_t cap = MIN((size_t)a1, 4096U);
        if (cap == 0) return E_INVAL;
        char *kbuf = (char *)kzalloc(cap);
        if (!kbuf) return E_AGAIN;
        fs_list_buf_t lb = { kbuf, cap, 0 };
        int rc = fs_list(fs_list_append, &lb);
        if (rc == FS_OK) {
            if (copy_to_user(cur, (uintptr_t)a0, kbuf, lb.pos + 1) != 0) rc = E_FAULT;
            else rc = (int)lb.pos;
        }
        kfree(kbuf);
        return rc;
    }

    case SYS_FS_READ: {
        /* a0=path, a1=user_buf, a2=max_len */
        char path[SFS_MAX_PATH];
        if (copy_str_from_user(cur, path, sizeof(path), (uintptr_t)a0) != 0) return E_FAULT;
        size_t max_len = MIN((size_t)a2, 65536U);
        if (!vmm_ensure_user_buf(cur, (uintptr_t)a1, max_len, true)) return E_FAULT;
        uint8_t *kbuf = (uint8_t *)kmalloc(max_len > 0 ? max_len : 16);
        if (!kbuf) return E_AGAIN;
        uint32_t got = 0;
        int rc = fs_read_file(path, kbuf, (uint32_t)max_len, &got);
        if (rc == FS_OK && got > 0) {
            if (copy_to_user(cur, (uintptr_t)a1, kbuf, got) != 0) rc = E_FAULT;
        }
        kfree(kbuf);
        return (rc == FS_OK) ? (int64_t)got : (int64_t)rc;
    }

    case SYS_FS_WRITE: {
        /* a0=path, a1=user_buf, a2=len */
        char path[SFS_MAX_PATH];
        if (copy_str_from_user(cur, path, sizeof(path), (uintptr_t)a0) != 0) return E_FAULT;
        size_t len = (size_t)a2;
        if (len > 65536U) return E_INVAL;
        uint8_t *kbuf = (uint8_t *)kmalloc(len > 0 ? len : 16);
        if (!kbuf) return E_AGAIN;
        if (len > 0 && copy_from_user(cur, kbuf, (uintptr_t)a1, len) != 0) {
            kfree(kbuf);
            return E_FAULT;
        }
        int rc = fs_write_file(path, kbuf, (uint32_t)len);
        kfree(kbuf);
        return (rc == FS_OK) ? (int64_t)len : (int64_t)rc;
    }

    case SYS_FS_DELETE: {
        char path[SFS_MAX_PATH];
        if (copy_str_from_user(cur, path, sizeof(path), (uintptr_t)a0) != 0) return E_FAULT;
        return fs_delete(path);
    }

    case SYS_AUDIO_CTL:
        if (a0 == AUDIO_CMD_STATUS && a1 && a2) {
            char tmp[256];
            int64_t rc = audio_syscall_ctl(a0, (uint64_t)(uintptr_t)tmp, sizeof(tmp));
            if (rc >= 0) {
                size_t clen = MIN((size_t)a2, strlen(tmp) + 1);
                if (copy_to_user(cur, (uintptr_t)a1, tmp, clen) != 0) return E_FAULT;
            }
            return rc;
        }
        return audio_syscall_ctl(a0, a1, a2);

    case SYS_PET_CMD:
        if ((a0 == PET_CMD_GET_STATE || a0 == PET_CMD_LINK_STATUS) && a1 && a2) {
            char tmp[256];
            int64_t rc = a0 == PET_CMD_LINK_STATUS
                ? ranalink_syscall_cmd(a0, (uint64_t)(uintptr_t)tmp, sizeof(tmp))
                : ranapet_syscall_cmd(a0, (uint64_t)(uintptr_t)tmp, sizeof(tmp));
            if (rc >= 0) {
                size_t clen = MIN((size_t)a2, strlen(tmp) + 1);
                if (copy_to_user(cur, (uintptr_t)a1, tmp, clen) != 0) return E_FAULT;
            }
            return rc;
        }
        if (a0 == PET_CMD_LINK_CONNECT || a0 == PET_CMD_LINK_DISCONNECT) {
            return ranalink_syscall_cmd(a0, a1, a2);
        }
        return ranapet_syscall_cmd(a0, a1, a2);

    case SYS_GBA_CTL:
        if (a0 == GBA_CMD_STATUS && a1 && a2) {
            char tmp[256];
            int64_t rc = gba_syscall_ctl(a0, (uint64_t)(uintptr_t)tmp, sizeof(tmp));
            if (rc >= 0) {
                size_t clen = MIN((size_t)a2, strlen(tmp) + 1);
                if (copy_to_user(cur, (uintptr_t)a1, tmp, clen) != 0) return E_FAULT;
            }
            return rc;
        }
        return gba_syscall_ctl(a0, a1, a2);

    case SYS_SYSINFO: {
        char info[256];
        uint32_t loads[MAX_CPUS];
        sched_get_cpu_loads(loads);
        snprintf(info, sizeof(info),
                 "RanaOS AArch64 | CPUs=%u | Load=[%u%%,%u%%,%u%%,%u%%] | FreeRAM=%zuMB | FreeFS=%u blks | Up=%llums\n",
                 smp_online_cpus(), loads[0], loads[1], loads[2], loads[3],
                 (pmm_free_page_count() * PAGE_SIZE) >> 20,
                 fs_free_blocks(), time_ms());
        size_t clen = MIN((size_t)a1, strlen(info) + 1);
        if (copy_to_user(cur, (uintptr_t)a0, info, clen) != 0) return E_FAULT;
        return (int64_t)clen;
    }

    case SYS_IPC_SEND: {
        /* a0=buf, a1=len */
        size_t len = (size_t)a1;
        if (len == 0 || len > IPC_MAX_MSG) return E_INVAL;
        uint8_t tmp[IPC_MAX_MSG];
        if (copy_from_user(cur, tmp, (uintptr_t)a0, len) != 0) return E_FAULT;
        uint64_t flags = spin_lock_irqsave(&g_ipc_lock);
        uint32_t next = (g_ipc_head + 1U) % IPC_QUEUE_LEN;
        if (next == g_ipc_tail) {
            spin_unlock_irqrestore(&g_ipc_lock, flags);
            return E_AGAIN;
        }
        g_ipc_q[g_ipc_head].src_pid = cur ? cur->tid : 0;
        g_ipc_q[g_ipc_head].len = (uint32_t)len;
        memcpy(g_ipc_q[g_ipc_head].data, tmp, len);
        g_ipc_head = next;
        spin_unlock_irqrestore(&g_ipc_lock, flags);
        return (int64_t)len;
    }

    case SYS_IPC_RECV: {
        /* a0=buf, a1=max_len, a2=out_src_pid(optional) */
        size_t max_len = (size_t)a1;
        if (max_len == 0) return E_INVAL;
        uint64_t flags = spin_lock_irqsave(&g_ipc_lock);
        if (g_ipc_tail == g_ipc_head) {
            spin_unlock_irqrestore(&g_ipc_lock, flags);
            return E_AGAIN;
        }
        ipc_msg_t msg = g_ipc_q[g_ipc_tail];
        g_ipc_tail = (g_ipc_tail + 1U) % IPC_QUEUE_LEN;
        spin_unlock_irqrestore(&g_ipc_lock, flags);

        size_t clen = MIN(max_len, (size_t)msg.len);
        if (copy_to_user(cur, (uintptr_t)a0, msg.data, clen) != 0) return E_FAULT;
        if (a2) {
            int pid = msg.src_pid;
            if (copy_to_user(cur, (uintptr_t)a2, &pid, sizeof(pid)) != 0) return E_FAULT;
        }
        return (int64_t)clen;
    }

    case SYS_FORK:
        return proc_fork(cur);

    case SYS_WAITPID: {
        /* a0=pid, a1=out_status_ptr (optional), a2=timeout_ms (reserved) */
        (void)a2;
        int pid = (int)a0;
        if (pid <= 0) return E_INVAL;
        int exit_code = 0;
        if (task_wait(pid, &exit_code) != 0) return E_AGAIN;
        if (a1) {
            if (copy_to_user(cur, (uintptr_t)a1, &exit_code, sizeof(exit_code)) != 0) {
                return E_FAULT;
            }
        }
        return pid;
    }

    case SYS_MMAP: {
        /* a0=addr_hint, a1=len, a2=prot (PROT_READ|PROT_WRITE|PROT_EXEC), a3=flags(unused) */
        (void)a3;
        if (!cur || !cur->is_user) return E_INVAL;
        size_t len = (size_t)a1;
        uint32_t prot = (uint32_t)a2;
        if (len == 0 || len > (64ULL * 1024 * 1024)) return E_INVAL;
        if ((prot & ~(PROT_READ | PROT_WRITE | PROT_EXEC)) != 0 || !(prot & PROT_READ)) {
            return E_INVAL;
        }
        len = ALIGN_UP(len, PAGE_SIZE);

        uintptr_t mmap_limit = USER_STACK_TOP - 256ULL * PAGE_SIZE;
        uintptr_t va = (uintptr_t)a0;
        if (va != 0) {
            if ((va & (PAGE_SIZE - 1)) != 0 || va < USER_MMAP_BASE || va + len < va || va + len > mmap_limit) {
                return E_INVAL;
            }
        } else {
            va = cur->mmap_next_va ? cur->mmap_next_va : USER_MMAP_BASE;
            va = ALIGN_UP(va, PAGE_SIZE);
            if (va + len < va || va + len > mmap_limit) return E_AGAIN;
        }

        uint32_t vflags = VMA_ANON | VMA_READ;
        if (prot & PROT_WRITE) vflags |= VMA_WRITE;
        if (prot & PROT_EXEC)  vflags |= VMA_EXEC;

        if (vmm_add_vma(cur, va, va + len, vflags) != 0) return E_INVAL;
        if (a0 == 0) {
            cur->mmap_next_va = va + len;
        }
        /* Demand Paging: ZERO physical pages are allocated now! */
        return (int64_t)va;
    }

    case SYS_MUNMAP: {
        /* a0=addr, a1=len */
        if (!cur || !cur->is_user) return E_INVAL;
        uintptr_t va = (uintptr_t)a0;
        size_t len = (size_t)a1;
        if (len == 0 || (va & (PAGE_SIZE - 1)) != 0) return E_INVAL;
        if (vmm_remove_vma(cur, va, len) != 0) return E_INVAL;
        return 0;
    }

    case SYS_PERF_INFO: {
        /* a0=user_buf, a1=buf_len -> copies sched_perf_t */
        if (!a0 || a1 < sizeof(sched_perf_t)) return E_INVAL;
        sched_perf_t p;
        sched_get_perf(&p);
        if (copy_to_user(cur, (uintptr_t)a0, &p, sizeof(p)) != 0) return E_FAULT;
        return (int64_t)sizeof(p);
    }

    case SYS_VM_STATS: {
        /* a0=user_buf, a1=buf_len -> copies vm_stats_t */
        if (!a0 || a1 < sizeof(vm_stats_t)) return E_INVAL;
        vm_stats_t vs;
        vmm_get_stats(&vs);
        if (copy_to_user(cur, (uintptr_t)a0, &vs, sizeof(vs)) != 0) return E_FAULT;
        return (int64_t)sizeof(vs);
    }

    case SYS_GPU_CTX_CREATE: {
        /* a0=priority(0..7), a1=quota(1..32) */
        int tid = cur ? cur->tid : 0;
        return gpu_sched_ctx_create(tid, (uint32_t)a0, (uint32_t)a1);
    }

    case SYS_GPU_SUBMIT: {
        /* a0=ctx_id, a1=user gpu_job_desc_t*, a2=optional user uint64_t* out_fence */
        if (!a1) return E_FAULT;
        gpu_job_desc_t desc;
        if (copy_from_user(cur, &desc, (uintptr_t)a1, sizeof(desc)) != 0) return E_FAULT;
        uint64_t fid = 0;
        int tid = cur ? cur->tid : 0;
        int64_t rc = gpu_sched_submit(tid, (int)a0, &desc, &fid);
        if (rc < 0) return rc;
        if (a2) {
            if (copy_to_user(cur, (uintptr_t)a2, &fid, sizeof(fid)) != 0) return E_FAULT;
        }
        return rc;
    }

    case SYS_GPU_WAIT_FENCE:
        /* a0=fence_id, a1=timeout_ms */
        return gpu_sched_wait_fence(a0, a1);

    case SYS_GPU_CTL: {
        /* a0=cmd, a1=arg1, a2=arg2 */
        int tid = cur ? cur->tid : 0;
        switch (a0) {
        case GPU_CTL_GET_STATS: {
            if (!a1 || a2 < sizeof(gpu_sched_stats_t)) return E_INVAL;
            gpu_sched_stats_t st;
            gpu_sched_get_stats(&st);
            if (copy_to_user(cur, (uintptr_t)a1, &st, sizeof(st)) != 0) return E_FAULT;
            return (int64_t)sizeof(st);
        }
        case GPU_CTL_SET_POLICY:
            return gpu_sched_set_policy((uint32_t)a1);
        case GPU_CTL_CTX_DESTROY:
            return gpu_sched_ctx_destroy(tid, (int)a1);
        case GPU_CTL_SET_STRESS:
            gpu_sched_set_stress(a1 != 0);
            return 0;
        case GPU_CTL_RESET_STATS:
            gpu_sched_reset_metrics();
            return 0;
        default:
            return E_INVAL;
        }
    }

    case SYS_POWEROFF:
        psci_system_off();
        return 0;

    default:
        return E_NOSYS;
    }
}
