#ifndef RANAOS_ULIB_H
#define RANAOS_ULIB_H

#include "../../kernel/include/types.h"
#include "../../kernel/include/syscall.h"
#include "../../kernel/include/gpu_sched.h"

typedef struct {
    uint64_t ctx_switches[4];
    uint64_t max_wake_lat_us[4];
    uint64_t wake_samples[4];
    uint64_t wake_lat_sum_us[4];
    uint64_t pi_boosts_total;
    uint64_t audio_periods;
    uint64_t audio_max_period_us;
    uint64_t audio_deadline_misses;
} u_sched_perf_t;

typedef struct {
    uint64_t demand_faults;
    uint64_t cow_faults;
    uint64_t cow_in_place;
    uint64_t cow_pages_shared;
    uint64_t free_pages;
} u_vm_stats_t;

int64_t _syscall(uint64_t num, uint64_t a0, uint64_t a1, uint64_t a2, uint64_t a3);

static inline void sys_exit(int code) { _syscall(SYS_EXIT, (uint64_t)code, 0, 0, 0); }
static inline int64_t sys_write(int fd, const void *buf, size_t len) {
    return _syscall(SYS_WRITE, (uint64_t)fd, (uint64_t)(uintptr_t)buf, (uint64_t)len, 0);
}
static inline int64_t sys_read(int fd, void *buf, size_t len) {
    return _syscall(SYS_READ, (uint64_t)fd, (uint64_t)(uintptr_t)buf, (uint64_t)len, 0);
}
static inline void sys_yield(void) { _syscall(SYS_YIELD, 0, 0, 0, 0); }
static inline void sys_sleep_ms(uint64_t ms) { _syscall(SYS_SLEEP_MS, ms, 0, 0, 0); }
static inline int64_t sys_getpid(void) { return _syscall(SYS_GETPID, 0, 0, 0, 0); }
static inline uint64_t sys_gettime_ms(void) { return (uint64_t)_syscall(SYS_GETTIME_MS, 0, 0, 0, 0); }
static inline int64_t sys_ps(void) { return _syscall(SYS_PS, 0, 0, 0, 0); }
static inline int64_t sys_fs_list(char *buf, size_t cap) {
    return _syscall(SYS_FS_LIST, (uint64_t)(uintptr_t)buf, (uint64_t)cap, 0, 0);
}
static inline int64_t sys_fs_read(const char *path, void *buf, size_t max_len) {
    return _syscall(SYS_FS_READ, (uint64_t)(uintptr_t)path, (uint64_t)(uintptr_t)buf, (uint64_t)max_len, 0);
}
static inline int64_t sys_fs_write(const char *path, const void *buf, size_t len) {
    return _syscall(SYS_FS_WRITE, (uint64_t)(uintptr_t)path, (uint64_t)(uintptr_t)buf, (uint64_t)len, 0);
}
static inline int64_t sys_fs_delete(const char *path) {
    return _syscall(SYS_FS_DELETE, (uint64_t)(uintptr_t)path, 0, 0, 0);
}
static inline int64_t sys_audio_ctl(uint64_t cmd, uint64_t a1, uint64_t a2) {
    return _syscall(SYS_AUDIO_CTL, cmd, a1, a2, 0);
}
static inline int64_t sys_pet_cmd(uint64_t cmd, uint64_t a1, uint64_t a2) {
    return _syscall(SYS_PET_CMD, cmd, a1, a2, 0);
}
static inline int64_t sys_gba_ctl(uint64_t cmd, uint64_t a1, uint64_t a2) {
    return _syscall(SYS_GBA_CTL, cmd, a1, a2, 0);
}
static inline int64_t sys_sysinfo(char *buf, size_t cap) {
    return _syscall(SYS_SYSINFO, (uint64_t)(uintptr_t)buf, (uint64_t)cap, 0, 0);
}
static inline int64_t sys_ipc_send(const void *buf, size_t len) {
    return _syscall(SYS_IPC_SEND, (uint64_t)(uintptr_t)buf, (uint64_t)len, 0, 0);
}
static inline int64_t sys_ipc_recv(void *buf, size_t max_len, int *src_pid) {
    return _syscall(SYS_IPC_RECV, (uint64_t)(uintptr_t)buf, (uint64_t)max_len, (uint64_t)(uintptr_t)src_pid, 0);
}
static inline int64_t sys_fork(void) {
    return _syscall(SYS_FORK, 0, 0, 0, 0);
}
static inline int64_t sys_waitpid(int pid, int *status, uint64_t timeout_ms) {
    return _syscall(SYS_WAITPID, (uint64_t)pid, (uint64_t)(uintptr_t)status, timeout_ms, 0);
}
static inline int64_t sys_mmap(uintptr_t addr, size_t len, uint32_t prot, uint32_t flags) {
    return _syscall(SYS_MMAP, (uint64_t)addr, (uint64_t)len, (uint64_t)prot, (uint64_t)flags);
}
static inline int64_t sys_munmap(uintptr_t addr, size_t len) {
    return _syscall(SYS_MUNMAP, (uint64_t)addr, (uint64_t)len, 0, 0);
}
static inline int64_t sys_perf_info(u_sched_perf_t *out) {
    return _syscall(SYS_PERF_INFO, (uint64_t)(uintptr_t)out, sizeof(*out), 0, 0);
}
static inline int64_t sys_vm_stats(u_vm_stats_t *out) {
    return _syscall(SYS_VM_STATS, (uint64_t)(uintptr_t)out, sizeof(*out), 0, 0);
}
static inline int64_t sys_gpu_ctx_create(uint32_t prio, uint32_t quota) {
    return _syscall(SYS_GPU_CTX_CREATE, prio, quota, 0, 0);
}
static inline int64_t sys_gpu_submit(int ctx_id, const gpu_job_desc_t *desc, uint64_t *out_fence) {
    return _syscall(SYS_GPU_SUBMIT, (uint64_t)ctx_id, (uint64_t)(uintptr_t)desc, (uint64_t)(uintptr_t)out_fence, 0);
}
static inline int64_t sys_gpu_wait_fence(uint64_t fence_id, uint64_t timeout_ms) {
    return _syscall(SYS_GPU_WAIT_FENCE, fence_id, timeout_ms, 0, 0);
}
static inline int64_t sys_gpu_ctl(uint64_t cmd, uint64_t a1, uint64_t a2) {
    return _syscall(SYS_GPU_CTL, cmd, a1, a2, 0);
}
static inline void sys_poweroff(void) { _syscall(SYS_POWEROFF, 0, 0, 0, 0); }

size_t u_strlen(const char *s);
int    u_strcmp(const char *a, const char *b);
int    u_strncmp(const char *a, const char *b, size_t n);
int    u_atoi(const char *s);
void   u_puts(const char *s);
void   u_put_int(int64_t v);
int    u_readline(char *buf, size_t cap);

#endif /* RANAOS_ULIB_H */
