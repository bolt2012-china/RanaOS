#include "ulib.h"

#define PAGE_SZ 4096U

static void fail(const char *msg, int code) {
    u_puts("[test_vm.elf] FAIL: ");
    u_puts(msg);
    u_puts("\n");
    sys_exit(code);
}

int main(void) {
    int64_t parent_pid = sys_getpid();
    u_puts("[test_vm.elf] EL0 VMA Demand Paging & COW fork() verification starting (pid=");
    u_put_int(parent_pid);
    u_puts(")\n");

    /* =====================================================================
     * Part 1: Lazy Demand Paging (4 MB mmap = 1024 pages, touch only 4 pages)
     * ===================================================================== */
    u_vm_stats_t s0, s1, s2, s3;
    if (sys_vm_stats(&s0) < 0) fail("sys_vm_stats s0", 1);

    const size_t huge_len = 4U * 1024U * 1024U; /* 4 MB = 1024 pages */
    int64_t va = sys_mmap(0, huge_len, PROT_READ | PROT_WRITE, 0);
    if (va < 0) fail("sys_mmap 4MB failed", 2);

    if (sys_vm_stats(&s1) < 0) fail("sys_vm_stats s1", 3);
    if (s1.free_pages != s0.free_pages || s1.demand_faults != s0.demand_faults) {
        fail("mmap eagerly allocated pages instead of demand paging", 4);
    }

    volatile uint32_t *base = (volatile uint32_t *)(uintptr_t)va;
    /* Touch 4 sparse pages across the 4 MB region: #0, #17, #255, #1023 */
    const uint32_t pages[4] = { 0, 17, 255, 1023 };
    const uint32_t magic[4] = { 0xDEADBEEFU, 0x11223344U, 0x55667788U, 0xCAFEBABEU };

    /* First read on page #0 must return zero-initialized page */
    if (base[0] != 0) fail("demand-paged page not zero-filled", 5);

    for (int i = 0; i < 4; i++) {
        base[pages[i] * (PAGE_SZ / 4U)] = magic[i];
    }
    for (int i = 0; i < 4; i++) {
        if (base[pages[i] * (PAGE_SZ / 4U)] != magic[i]) {
            fail("demand-paged data mismatch", 6);
        }
    }

    if (sys_vm_stats(&s2) < 0) fail("sys_vm_stats s2", 7);
    uint64_t df_delta = s2.demand_faults - s1.demand_faults;
    uint64_t used_pages = s0.free_pages - s2.free_pages;
    if (df_delta != 4) fail("expected exactly 4 demand faults", 8);
    if (used_pages < 4 || used_pages > 20) {
        u_puts("[test_vm.elf] used_pages=");
        u_put_int((int64_t)used_pages);
        u_puts("\n");
        fail("unexpected physical page consumption for 4 sparse pages", 9);
    }

    if (sys_munmap((uintptr_t)va, huge_len) != 0) fail("sys_munmap 4MB failed", 10);
    if (sys_vm_stats(&s3) < 0) fail("sys_vm_stats s3", 11);
    if (s3.free_pages != s2.free_pages + 4) {
        fail("munmap did not reclaim all 4 demand-paged frames", 12);
    }

    /* Negative boundary checks on mmap */
    if (sys_mmap(0, 0, PROT_READ, 0) >= 0) fail("mmap len=0 should fail", 13);
    if (sys_mmap(0x1234, PAGE_SZ, PROT_READ, 0) >= 0) fail("mmap unaligned hint should fail", 14);
    if (sys_mmap(0, PAGE_SZ, 0, 0) >= 0) fail("mmap prot=0 should fail", 15);

    u_puts("[test_vm.elf] Part 1 (Demand Paging 4MB->4 pages, reclaim OK): demand_faults=");
    u_put_int((int64_t)df_delta);
    u_puts(" phys_used=");
    u_put_int((int64_t)used_pages);
    u_puts(" (saved 1020 pages)\n");

    /* =====================================================================
     * Part 2: Copy-on-Write SYS_FORK() + SYS_WAITPID() + Single-Owner Fast Path
     * ===================================================================== */
    const size_t cow_pages = 8U;
    const size_t cow_len   = cow_pages * PAGE_SZ;
    int64_t cow_va = sys_mmap(0, cow_len, PROT_READ | PROT_WRITE, 0);
    if (cow_va < 0) fail("sys_mmap cow region failed", 20);

    volatile uint32_t *buf = (volatile uint32_t *)(uintptr_t)cow_va;
    for (uint32_t p = 0; p < cow_pages; p++) {
        buf[p * (PAGE_SZ / 4U)] = 0xA0000000U + p;
    }

    volatile uint64_t stack_cookie = 0x7777111122223333ULL;

    u_vm_stats_t f0;
    if (sys_vm_stats(&f0) < 0) fail("sys_vm_stats f0", 21);

    int64_t pid = sys_fork();
    if (pid < 0) fail("sys_fork failed", 22);

    if (pid == 0) {
        /* Child process: verify inherited read-only COW view */
        int64_t my_pid = sys_getpid();
        if (my_pid == parent_pid) fail("child pid equals parent pid", 30);
        if (stack_cookie != 0x7777111122223333ULL) fail("child stack cookie mismatch", 31);

        for (uint32_t p = 0; p < cow_pages; p++) {
            if (buf[p * (PAGE_SZ / 4U)] != 0xA0000000U + p) {
                fail("child COW read mismatch", 32);
            }
        }

        u_vm_stats_t c0, c1;
        if (sys_vm_stats(&c0) < 0) fail("child vm_stats c0", 33);

        /* Write to ONLY 2 pages (#2 and #5) + stack cookie -> triggers COW copy */
        buf[2U * (PAGE_SZ / 4U)] = 0xC0000002U;
        buf[5U * (PAGE_SZ / 4U)] = 0xC0000005U;
        stack_cookie = 0x9999AAAA5555BBBBULL;

        if (buf[2U * (PAGE_SZ / 4U)] != 0xC0000002U ||
            buf[5U * (PAGE_SZ / 4U)] != 0xC0000005U ||
            buf[0U] != 0xA0000000U) {
            fail("child post-COW verify mismatch", 34);
        }

        if (sys_vm_stats(&c1) < 0) fail("child vm_stats c1", 35);
        if (c1.cow_faults < c0.cow_faults + 2) {
            fail("child did not trigger expected COW faults", 36);
        }
        sys_exit(42);
    }

    /* Parent process: wait for child and verify full memory isolation */
    int status = -1;
    int64_t wrc = sys_waitpid((int)pid, &status, 10000);
    if (wrc != pid || status != 42) {
        fail("sys_waitpid failed or wrong child exit status", 40);
    }

    if (stack_cookie != 0x7777111122223333ULL) {
        fail("parent stack corrupted by child write", 41);
    }
    for (uint32_t p = 0; p < cow_pages; p++) {
        if (buf[p * (PAGE_SZ / 4U)] != 0xA0000000U + p) {
            fail("parent COW page corrupted by child write", 42);
        }
    }

    /* Child has exited -> refcount on page #0 is back to 1 -> write upgrades IN-PLACE! */
    u_vm_stats_t p0, p1;
    if (sys_vm_stats(&p0) < 0) fail("parent vm_stats p0", 43);
    buf[0] = 0xB0000000U;
    if (buf[0] != 0xB0000000U) fail("parent in-place write failed", 44);
    if (sys_vm_stats(&p1) < 0) fail("parent vm_stats p1", 45);

    if (p1.cow_in_place <= p0.cow_in_place) {
        fail("expected in-place COW fast path after child exit", 46);
    }
    if (p1.free_pages != p0.free_pages) {
        fail("in-place COW should not allocate a new physical page", 47);
    }

    uint64_t cow_shared_delta = p1.cow_pages_shared - f0.cow_pages_shared;
    uint64_t cow_fault_delta  = p1.cow_faults - f0.cow_faults;

    if (sys_munmap((uintptr_t)cow_va, cow_len) != 0) fail("sys_munmap cow region failed", 48);

    u_puts("[test_vm.elf] Part 2 (COW fork+waitpid OK): child_pid=");
    u_put_int(pid);
    u_puts(" status=");
    u_put_int(status);
    u_puts(" shared_pages=");
    u_put_int((int64_t)cow_shared_delta);
    u_puts(" cow_faults=");
    u_put_int((int64_t)cow_fault_delta);
    u_puts(" in_place=");
    u_put_int((int64_t)(p1.cow_in_place - p0.cow_in_place));
    u_puts("\n");

    u_puts("[test_vm.elf] PASS\n");
    return 0;
}
