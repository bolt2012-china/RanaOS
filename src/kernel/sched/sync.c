#include "kernel.h"

extern void sched_mutex_lock(mutex_t *m);
extern void sched_mutex_unlock(mutex_t *m);

void spinlock_init(spinlock_t *lk) {
    lk->locked = 0;
}

void spin_lock(spinlock_t *lk) {
    for (;;) {
        if (__atomic_exchange_n(&lk->locked, 1U, __ATOMIC_ACQUIRE) == 0U) return;
        while (__atomic_load_n(&lk->locked, __ATOMIC_RELAXED) != 0U) {
            cpu_relax();
        }
    }
}

void spin_unlock(spinlock_t *lk) {
    __atomic_store_n(&lk->locked, 0U, __ATOMIC_RELEASE);
}

uint64_t spin_lock_irqsave(spinlock_t *lk) {
    uint64_t flags = irq_save();
    spin_lock(lk);
    return flags;
}

void spin_unlock_irqrestore(spinlock_t *lk, uint64_t flags) {
    spin_unlock(lk);
    irq_restore(flags);
}

void mutex_init_pip(mutex_t *m, bool pip_enabled) {
    spinlock_init(&m->guard);
    m->locked = 0;
    m->pip_enabled = pip_enabled;
    m->owner = NULL;
    m->waiters_head = NULL;
    m->owner_next = NULL;
    m->pi_boosts = 0;
}

void mutex_init(mutex_t *m) {
    /* Priority Inheritance Protocol (PIP) enabled by default */
    mutex_init_pip(m, true);
}

void mutex_lock(mutex_t *m) {
    sched_mutex_lock(m);
}

void mutex_unlock(mutex_t *m) {
    sched_mutex_unlock(m);
}
