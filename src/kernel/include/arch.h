#ifndef RANAOS_ARCH_H
#define RANAOS_ARCH_H

#include "types.h"
#include "platform.h"

static inline uint32_t cpu_id(void) {
    uint64_t mpidr;
    __asm__ volatile("mrs %0, mpidr_el1" : "=r"(mpidr));
    return (uint32_t)(mpidr & 0xFFU);
}

static inline void dsb_sy(void) { __asm__ volatile("dsb sy" ::: "memory"); }
static inline void dsb_ish(void) { __asm__ volatile("dsb ish" ::: "memory"); }
static inline void dmb_ish(void) { __asm__ volatile("dmb ish" ::: "memory"); }
static inline void isb(void) { __asm__ volatile("isb" ::: "memory"); }
static inline void wfi(void) { __asm__ volatile("wfi" ::: "memory"); }
static inline void wfe(void) { __asm__ volatile("wfe" ::: "memory"); }
static inline void sev(void) { __asm__ volatile("sev" ::: "memory"); }
static inline void cpu_relax(void) { __asm__ volatile("yield" ::: "memory"); }

static inline void irq_enable(void) {
    __asm__ volatile("msr daifclr, #2" ::: "memory");
}

static inline void irq_disable(void) {
    __asm__ volatile("msr daifset, #2" ::: "memory");
}

static inline uint64_t irq_save(void) {
    uint64_t daif;
    __asm__ volatile("mrs %0, daif\n\tmsr daifset, #2" : "=r"(daif) :: "memory");
    return daif;
}

static inline void irq_restore(uint64_t daif) {
    __asm__ volatile("msr daif, %0" :: "r"(daif) : "memory");
}

static inline bool irq_is_enabled(void) {
    uint64_t daif;
    __asm__ volatile("mrs %0, daif" : "=r"(daif));
    return (daif & (1ULL << 7)) == 0;
}

static inline uint64_t read_cntpct(void) {
    uint64_t v;
    __asm__ volatile("isb\n\tmrs %0, cntpct_el0" : "=r"(v));
    return v;
}

static inline uint64_t read_cntfrq(void) {
    uint64_t v;
    __asm__ volatile("mrs %0, cntfrq_el0" : "=r"(v));
    return v;
}

static inline uint32_t mmio_read32(uintptr_t addr) {
    uint32_t v;
    __asm__ volatile("ldr %w0, [%1]" : "=r"(v) : "r"(addr) : "memory");
    return v;
}

static inline void mmio_write32(uintptr_t addr, uint32_t v) {
    __asm__ volatile("str %w0, [%1]" :: "r"(v), "r"(addr) : "memory");
}

static inline uint8_t mmio_read8(uintptr_t addr) {
    uint8_t v;
    __asm__ volatile("ldrb %w0, [%1]" : "=r"(v) : "r"(addr) : "memory");
    return v;
}

static inline void mmio_write8(uintptr_t addr, uint8_t v) {
    __asm__ volatile("strb %w0, [%1]" :: "r"(v), "r"(addr) : "memory");
}

static inline uint16_t mmio_read16(uintptr_t addr) {
    uint16_t v;
    __asm__ volatile("ldrh %w0, [%1]" : "=r"(v) : "r"(addr) : "memory");
    return v;
}

static inline void mmio_write16(uintptr_t addr, uint16_t v) {
    __asm__ volatile("strh %w0, [%1]" :: "r"(v), "r"(addr) : "memory");
}

static inline void tlb_invalidate_all(void) {
    __asm__ volatile(
        "dsb ishst\n\t"
        "tlbi vmalle1is\n\t"
        "dsb ish\n\t"
        "isb\n\t"
        ::: "memory"
    );
}

static inline void write_ttbr0(uint64_t pa) {
    __asm__ volatile(
        "dsb ishst\n\t"
        "msr ttbr0_el1, %0\n\t"
        "isb\n\t"
        "tlbi vmalle1\n\t"
        "dsb ish\n\t"
        "isb\n\t"
        :: "r"(pa) : "memory"
    );
}

int64_t psci_call(uint64_t fn, uint64_t arg0, uint64_t arg1, uint64_t arg2);
int64_t psci_cpu_on(uint32_t target_cpu, uintptr_t entry_pa, uint64_t ctx_id);
NORETURN void psci_system_off(void);
NORETURN void psci_system_reset(void);

#endif /* RANAOS_ARCH_H */
