/*
 * RanaOS AArch64 Boot & Secondary Core Entry
 * Handles EL2 -> EL1 drop, FP/SIMD enable, 4-level higher-half MMU bring-up,
 * BSS zeroing, and per-CPU boot stack initialization.
 */

.section .text.boot, "ax"
.global _start
.global _secondary_start
.global boot_dtb_pa

.equ KERNEL_VIRT_BASE, 0xFFFF000000000000

/*
 * MAIR_EL1:
 *   Attr0 = 0x00 (Device-nGnRnE)
 *   Attr1 = 0xFF (Normal, Inner/Outer WBWA)
 */
.equ MAIR_VAL, 0x000000000000FF00

/*
 * TCR_EL1:
 *   T0SZ=16, IRGN0=1, ORGN0=1, SH0=3, TG0=0 (4KB)
 *   T1SZ=16, IRGN1=1, ORGN1=1, SH1=3, TG1=2 (4KB)
 *   IPS=2 (40-bit PA)
 */
.equ TCR_VAL,  0x00000002B5103510

/*
 * SCTLR_EL1:
 *   M=1 (bit 0), C=1 (bit 2), SA=1 (bit 3), SA0=1 (bit 4), I=1 (bit 12)
 */
.equ SCTLR_VAL, 0x30D0181D

_start:
    /* x0 = DTB physical address from QEMU */
    msr daifset, #0xF

    /* Save DTB PA in x19 (preserved across EL drop) */
    mov x19, x0

    bl drop_to_el1

    /* Zero BSS and boot page tables using physical addresses */
    ldr x1, =__boot_pt_start
    ldr x2, =KERNEL_VIRT_BASE
    sub x1, x1, x2
    ldr x3, =__bss_end
    sub x3, x3, x2
1:
    cmp x1, x3
    b.hs 2f
    stp xzr, xzr, [x1], #16
    b 1b
2:
    /* Store DTB PA into boot_dtb_pa (PA) */
    ldr x1, =boot_dtb_pa
    sub x1, x1, x2
    str x19, [x1]

    /* Build early 4-level boot page tables at boot_l0 / boot_l1:
     *   L0[0] -> boot_l1 (table descriptor, bits[1:0] = 0b11)
     *   L1[0] -> 0x00000000..0x3FFFFFFF (1GB Device-nGnRnE, PXN=1, UXN=1, AF=1)
     *   L1[1] -> 0x40000000..0x7FFFFFFF (1GB Normal WBWA, ISH, AF=1, UXN=1)
     */
    ldr x4, =boot_l0
    sub x4, x4, x2
    ldr x5, =boot_l1
    sub x5, x5, x2

    orr x6, x5, #0x3
    str x6, [x4]

    /* L1[0]: 1GB Device block at PA 0x00000000 */
    ldr x6, =0x0060000000000401
    str x6, [x5, #0]

    /* L1[1]: 1GB Normal RAM block at PA 0x40000000 */
    ldr x6, =0x0040000040000705
    str x6, [x5, #8]

    dsb sy

    bl enable_mmu_common

    /* Jump into higher-half virtual address space */
    ldr x1, =primary_high
    br x1

primary_high:
    /* Set up Core 0 boot stack */
    ldr x1, =boot_stacks_top
    mov sp, x1

    /* Install exception vector table */
    ldr x1, =exception_vectors
    msr vbar_el1, x1
    isb

    ldr x0, =boot_dtb_pa
    ldr x0, [x0]
    bl kernel_main

halt_loop:
    wfi
    b halt_loop

/*
 * Secondary CPU entry point (invoked via PSCI_CPU_ON with PA).
 * x0 = context_id (cpu_id: 1..3)
 */
_secondary_start:
    msr daifset, #0xF
    mov x19, x0

    bl drop_to_el1
    bl enable_mmu_common

    ldr x1, =secondary_high
    br x1

secondary_high:
    /* Compute per-CPU boot stack top: boot_stacks_top - cpu_id * 16384 */
    ldr x1, =boot_stacks_top
    lsl x2, x19, #14
    sub sp, x1, x2

    /* Install exception vector table */
    ldr x1, =exception_vectors
    msr vbar_el1, x1
    isb

    mov x0, x19
    bl secondary_main
    b halt_loop

/* Drop from EL2 to EL1 if booted at EL2; enable FP/SIMD */
drop_to_el1:
    mrs x0, CurrentEL
    lsr x0, x0, #2
    cmp x0, #2
    b.ne 1f

    /* Enable AArch64 in EL1 (HCR_EL2.RW = 1) */
    mov x0, #(1 << 31)
    msr hcr_el2, x0

    /* Allow EL1 access to physical timer & counter */
    mov x0, #3
    msr cnthctl_el2, x0
    msr cntvoff_el2, xzr

    /* Do not trap FP/SIMD to EL2 */
    mov x0, #0x33FF
    msr cptr_el2, x0

    /* Return to EL1h with DAIF masked */
    mov x0, #0x3C5
    msr spsr_el2, x0
    adr x0, 1f
    msr elr_el2, x0
    eret
1:
    /* Enable FP/SIMD at EL1 and EL0 (CPACR_EL1.FPEN = 0b11) */
    mov x0, #(3 << 20)
    msr cpacr_el1, x0
    isb
    ret

/* Enable MMU using boot_l0 for both TTBR0_EL1 and TTBR1_EL1 */
enable_mmu_common:
    ldr x2, =KERNEL_VIRT_BASE
    ldr x4, =boot_l0
    sub x4, x4, x2

    tlbi vmalle1
    dsb nsh
    isb

    ldr x0, =MAIR_VAL
    msr mair_el1, x0

    ldr x0, =TCR_VAL
    msr tcr_el1, x0

    msr ttbr0_el1, x4
    msr ttbr1_el1, x4
    isb

    ldr x0, =SCTLR_VAL
    msr sctlr_el1, x0
    isb
    ret

.section .boot_pt, "aw", @nobits
.align 12
.global boot_l0
.global boot_l1
boot_l0:
    .space 4096
boot_l1:
    .space 4096

.section .bss
.align 12
boot_stacks:
    .space (4 * 16384)
boot_stacks_top:

.align 3
boot_dtb_pa:
    .quad 0
