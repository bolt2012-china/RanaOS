#include "kernel.h"

/* Weak hook overridden once Phase 2 syscall.c is linked */
__attribute__((weak))
int64_t syscall_dispatch(uint64_t num, uint64_t a0, uint64_t a1,
                         uint64_t a2, uint64_t a3, uint64_t a4, uint64_t a5) {
    (void)num; (void)a0; (void)a1; (void)a2; (void)a3; (void)a4; (void)a5;
    return -1;
}

void handle_sync_exception(trapframe_t *tf, uint64_t esr, uint64_t far, uint64_t from_user) {
    uint32_t ec = (uint32_t)((esr >> 26) & 0x3FU);
    task_t *cur = task_current();

    if (from_user && ec == 0x15U) {
        /* SVC instruction from AArch64 EL0: save trapframe pointer for SYS_FORK */
        if (cur) cur->user_tf = tf;
        irq_enable();
        int64_t ret = syscall_dispatch(
            tf->x[8],
            tf->x[0], tf->x[1], tf->x[2], tf->x[3], tf->x[4], tf->x[5]
        );
        irq_disable();
        tf->x[0] = (uint64_t)ret;
        return;
    }

    if (from_user && ec == 0x24U) {
        /* Data Abort from EL0: attempt VMA Demand Paging or Copy-on-Write resolution */
        if (cur && vmm_handle_user_fault(cur, (uintptr_t)far, esr) == 0) {
            return;
        }
    }

    if (from_user) {
        /* Unhandled fault in EL0 user process: isolate and terminate only this task! */
        kprintf("[EL0 FAULT] pid=%d name=%s ec=0x%x esr=0x%llx far=0x%llx elr=0x%llx -> killed\n",
                cur ? cur->tid : -1,
                cur ? cur->name : "?",
                ec, esr, far, tf->elr_el1);
        if (cur) {
            cur->faulted = true;
            cur->fault_esr = esr;
            cur->fault_far = far;
        }
        irq_enable();
        task_exit(-11); /* SIGSEGV-style exit code */
    }

    kpanic("EL1 Sync Exception on CPU %u: ec=0x%x esr=0x%llx far=0x%llx elr=0x%llx lr=0x%llx fp=0x%llx sp=0x%llx",
           cpu_id(), ec, esr, far, tf->elr_el1, tf->x[30], tf->x[29], (uint64_t)(uintptr_t)tf + sizeof(*tf));
}

void handle_irq_exception(trapframe_t *tf UNUSED) {
    gic_handle_irq();
}

void handle_bad_exception(trapframe_t *tf, uint64_t esr, uint64_t far) {
    kpanic("Unexpected Exception on CPU %u: esr=0x%llx far=0x%llx elr=0x%llx",
           cpu_id(), esr, far, tf->elr_el1);
}
