/*
 * RanaOS AArch64 Exception Vector Table & Context Switching
 * Saves/restores GPRs (x0..x30), SP_EL0, ELR_EL1, SPSR_EL1, and NEON/FP state (q0..q31).
 */

.section .text
.align 11
.global exception_vectors
.global cpu_switch_to
.global ret_to_user

/* trapframe_t layout (total size = 800 bytes, 16-byte aligned):
 *   0..247   : x0..x30 (31 * 8 = 248)
 *   248..271 : sp_el0, elr_el1, spsr_el1 (24)
 *   272..287 : fpcr, fpsr (16)
 *   288..799 : q0..q31 (32 * 16 = 512)
 */
.equ TF_SIZE, 800

.macro SAVE_CONTEXT
    sub sp, sp, #TF_SIZE
    stp x0,  x1,  [sp, #0]
    stp x2,  x3,  [sp, #16]
    stp x4,  x5,  [sp, #32]
    stp x6,  x7,  [sp, #48]
    stp x8,  x9,  [sp, #64]
    stp x10, x11, [sp, #80]
    stp x12, x13, [sp, #96]
    stp x14, x15, [sp, #112]
    stp x16, x17, [sp, #128]
    stp x18, x19, [sp, #144]
    stp x20, x21, [sp, #160]
    stp x22, x23, [sp, #176]
    stp x24, x25, [sp, #192]
    stp x26, x27, [sp, #208]
    stp x28, x29, [sp, #224]
    str x30,      [sp, #240]

    mrs x0, sp_el0
    mrs x1, elr_el1
    mrs x2, spsr_el1
    str x0, [sp, #248]
    str x1, [sp, #256]
    str x2, [sp, #264]

    mrs x0, fpcr
    mrs x1, fpsr
    stp x0, x1, [sp, #272]

    stp q0,  q1,  [sp, #288]
    stp q2,  q3,  [sp, #320]
    stp q4,  q5,  [sp, #352]
    stp q6,  q7,  [sp, #384]
    stp q8,  q9,  [sp, #416]
    stp q10, q11, [sp, #448]
    stp q12, q13, [sp, #480]
    stp q14, q15, [sp, #512]
    stp q16, q17, [sp, #544]
    stp q18, q19, [sp, #576]
    stp q20, q21, [sp, #608]
    stp q22, q23, [sp, #640]
    stp q24, q25, [sp, #672]
    stp q26, q27, [sp, #704]
    stp q28, q29, [sp, #736]
    stp q30, q31, [sp, #768]
.endm

.macro RESTORE_CONTEXT
    msr daifset, #2
    ldp q0,  q1,  [sp, #288]
    ldp q2,  q3,  [sp, #320]
    ldp q4,  q5,  [sp, #352]
    ldp q6,  q7,  [sp, #384]
    ldp q8,  q9,  [sp, #416]
    ldp q10, q11, [sp, #448]
    ldp q12, q13, [sp, #480]
    ldp q14, q15, [sp, #512]
    ldp q16, q17, [sp, #544]
    ldp q18, q19, [sp, #576]
    ldp q20, q21, [sp, #608]
    ldp q22, q23, [sp, #640]
    ldp q24, q25, [sp, #672]
    ldp q26, q27, [sp, #704]
    ldp q28, q29, [sp, #736]
    ldp q30, q31, [sp, #768]

    ldp x0, x1, [sp, #272]
    msr fpcr, x0
    msr fpsr, x1

    ldr x0, [sp, #248]
    ldr x1, [sp, #256]
    ldr x2, [sp, #264]
    msr sp_el0,   x0
    msr elr_el1,  x1
    msr spsr_el1, x2

    ldp x0,  x1,  [sp, #0]
    ldp x2,  x3,  [sp, #16]
    ldp x4,  x5,  [sp, #32]
    ldp x6,  x7,  [sp, #48]
    ldp x8,  x9,  [sp, #64]
    ldp x10, x11, [sp, #80]
    ldp x12, x13, [sp, #96]
    ldp x14, x15, [sp, #112]
    ldp x16, x17, [sp, #128]
    ldp x18, x19, [sp, #144]
    ldp x20, x21, [sp, #160]
    ldp x22, x23, [sp, #176]
    ldp x24, x25, [sp, #192]
    ldp x26, x27, [sp, #208]
    ldp x28, x29, [sp, #224]
    ldr x30,      [sp, #240]
    add sp, sp, #TF_SIZE
    eret
.endm

.macro VEC_ENTRY label
    .align 7
    b \label
.endm

exception_vectors:
    /* Current EL with SP0 */
    VEC_ENTRY el1t_sync
    VEC_ENTRY el1t_irq
    VEC_ENTRY el1t_fiq
    VEC_ENTRY el1t_serr

    /* Current EL with SPx */
    VEC_ENTRY el1h_sync
    VEC_ENTRY el1h_irq
    VEC_ENTRY el1h_fiq
    VEC_ENTRY el1h_serr

    /* Lower EL using AArch64 */
    VEC_ENTRY el0_sync
    VEC_ENTRY el0_irq
    VEC_ENTRY el0_fiq
    VEC_ENTRY el0_serr

    /* Lower EL using AArch32 */
    VEC_ENTRY el0_32_bad
    VEC_ENTRY el0_32_bad
    VEC_ENTRY el0_32_bad
    VEC_ENTRY el0_32_bad

el1h_sync:
    SAVE_CONTEXT
    mov x0, sp
    mrs x1, esr_el1
    mrs x2, far_el1
    mov x3, #0 /* from_user = 0 */
    bl handle_sync_exception
    RESTORE_CONTEXT

el1h_irq:
    SAVE_CONTEXT
    mov x0, sp
    bl handle_irq_exception
    RESTORE_CONTEXT

el0_sync:
    SAVE_CONTEXT
    mov x0, sp
    mrs x1, esr_el1
    mrs x2, far_el1
    mov x3, #1 /* from_user = 1 */
    bl handle_sync_exception
    RESTORE_CONTEXT

el0_irq:
    SAVE_CONTEXT
    mov x0, sp
    bl handle_irq_exception
    RESTORE_CONTEXT

el1t_sync:
el1t_irq:
el1t_fiq:
el1t_serr:
el1h_fiq:
el1h_serr:
el0_fiq:
el0_serr:
el0_32_bad:
    SAVE_CONTEXT
    mov x0, sp
    mrs x1, esr_el1
    mrs x2, far_el1
    bl handle_bad_exception
1:  wfi
    b 1b

/*
 * void ret_to_user(trapframe_t *tf)
 * Switches SP to tf and erets directly into EL0.
 */
ret_to_user:
    mov sp, x0
    RESTORE_CONTEXT

/*
 * void cpu_switch_to(cpu_context_t *prev, cpu_context_t *next)
 * Saves/restores callee-saved GPRs and FP regs (d8..d15).
 */
cpu_switch_to:
    stp x19, x20, [x0, #0]
    stp x21, x22, [x0, #16]
    stp x23, x24, [x0, #32]
    stp x25, x26, [x0, #48]
    stp x27, x28, [x0, #64]
    stp x29, x30, [x0, #80]
    mov x9, sp
    str x9,       [x0, #96]
    stp d8,  d9,  [x0, #104]
    stp d10, d11, [x0, #120]
    stp d12, d13, [x0, #136]
    stp d14, d15, [x0, #152]

    ldp x19, x20, [x1, #0]
    ldp x21, x22, [x1, #16]
    ldp x23, x24, [x1, #32]
    ldp x25, x26, [x1, #48]
    ldp x27, x28, [x1, #64]
    ldp x29, x30, [x1, #80]
    ldr x9,       [x1, #96]
    mov sp, x9
    ldp d8,  d9,  [x1, #104]
    ldp d10, d11, [x1, #120]
    ldp d12, d13, [x1, #136]
    ldp d14, d15, [x1, #152]
    ret

/*
 * int64_t psci_call(uint64_t fn, uint64_t a0, uint64_t a1, uint64_t a2)
 */
.global psci_call
psci_call:
    hvc #0
    ret
