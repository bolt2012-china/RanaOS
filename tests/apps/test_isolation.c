#include "ulib.h"

/*
 * EL0 Memory Isolation Test:
 * Deliberately attempts to read & write higher-half kernel memory (0xFFFF000040100000).
 * Hardware MMU MUST trigger an EL0 Data Abort, killing ONLY this process while the kernel survives.
 */
int main(void) {
    u_puts("[test_isolation.elf] Attempting illegal kernel memory write from EL0...\n");
    volatile uint64_t *kernel_ptr = (volatile uint64_t *)0xFFFF000040100000ULL;
    *kernel_ptr = 0xDEADBEEFCAFEBABEULL;
    /* Must NEVER reach here! */
    u_puts("[test_isolation.elf] ERROR: illegal write succeeded!\n");
    return 99;
}
