#include "ulib.h"

/*
 * EL0 Syscall & IPC Validation Test:
 * Verifies valid syscalls (GETPID, GETTIME, WRITE, FS, IPC) and rejects invalid syscalls & bad pointers.
 */
int main(void) {
    int64_t pid = sys_getpid();
    if (pid <= 0) return 1;

    uint64_t t0 = sys_gettime_ms();
    sys_sleep_ms(30);
    uint64_t t1 = sys_gettime_ms();
    if (t1 < t0 + 15) return 2;

    /* Negative test 1: unknown syscall number -> E_NOSYS (-38) */
    int64_t bad_sys = _syscall(999, 0, 0, 0, 0);
    if (bad_sys != E_NOSYS) return 3;

    /* Negative test 2: kernel address passed to SYS_WRITE -> E_FAULT (-14) */
    int64_t bad_ptr = sys_write(1, (const void *)0xFFFF000040100000ULL, 16);
    if (bad_ptr != E_FAULT) return 4;

    /* Negative test 3: NULL pointer passed to SYS_WRITE -> E_FAULT (-14) */
    int64_t null_ptr = sys_write(1, (const void *)0x0ULL, 8);
    if (null_ptr != E_FAULT) return 5;

    /* IPC send/recv loopback check */
    const char *msg = "hello_ipc_el0";
    if (sys_ipc_send(msg, u_strlen(msg) + 1) <= 0) return 6;
    char rx[32];
    int src = 0;
    int64_t rlen = sys_ipc_recv(rx, sizeof(rx), &src);
    if (rlen <= 0 || src != (int)pid || u_strcmp(rx, msg) != 0) return 7;

    /* User-space FS read/write check */
    const char *payload = "el0_fs_ok";
    if (sys_fs_write("/tmp_el0.txt", payload, u_strlen(payload)) != (int64_t)u_strlen(payload)) return 8;
    char fbuf[32];
    int64_t flen = sys_fs_read("/tmp_el0.txt", fbuf, sizeof(fbuf) - 1);
    if (flen != (int64_t)u_strlen(payload)) return 9;
    fbuf[flen] = '\0';
    if (u_strcmp(fbuf, payload) != 0) return 10;
    if (sys_fs_delete("/tmp_el0.txt") != 0) return 11;

    u_puts("[test_syscall.elf] All EL0 syscall/IPC/FS boundary checks PASSED!\n");
    return 0;
}
