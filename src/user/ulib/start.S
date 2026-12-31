.section .text.start, "ax"
.global _start
.global _syscall

_start:
    /* Clear BSS */
    ldr x0, =__bss_start
    ldr x1, =__bss_end
1:
    cmp x0, x1
    b.hs 2f
    str xzr, [x0], #8
    b 1b
2:
    bl main
    /* Exit with main's return value in x0 */
    mov x8, #0 /* SYS_EXIT */
    svc #0
3:
    b 3b

/* int64_t _syscall(uint64_t num, uint64_t a0, uint64_t a1, uint64_t a2, uint64_t a3) */
_syscall:
    mov x8, x0
    mov x0, x1
    mov x1, x2
    mov x2, x3
    mov x3, x4
    svc #0
    ret
