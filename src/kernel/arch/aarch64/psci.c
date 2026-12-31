#include "kernel.h"

extern void _secondary_start(void);

static volatile uint32_t g_online_mask = 1U;

int64_t psci_cpu_on(uint32_t target_cpu, uintptr_t entry_pa, uint64_t ctx_id) {
    return psci_call(PSCI_CPU_ON_64, (uint64_t)target_cpu, (uint64_t)entry_pa, ctx_id);
}

NORETURN void psci_system_off(void) {
    psci_call(PSCI_SYSTEM_OFF, 0, 0, 0);
    for (;;) wfi();
}

NORETURN void psci_system_reset(void) {
    psci_call(PSCI_SYSTEM_RESET, 0, 0, 0);
    for (;;) wfi();
}

void smp_mark_cpu_online(uint32_t cpu) {
    __atomic_fetch_or(&g_online_mask, (1U << cpu), __ATOMIC_SEQ_CST);
}

uint32_t smp_online_cpus(void) {
    uint32_t m = __atomic_load_n(&g_online_mask, __ATOMIC_SEQ_CST);
    uint32_t cnt = 0;
    for (uint32_t i = 0; i < MAX_CPUS; i++) {
        if (m & (1U << i)) cnt++;
    }
    return cnt;
}

void smp_boot_secondaries(void) {
    uintptr_t entry_pa = VA_TO_PA((uintptr_t)_secondary_start);
    for (uint32_t cpu = 1; cpu < MAX_CPUS; cpu++) {
        int64_t ret = psci_cpu_on(cpu, entry_pa, (uint64_t)cpu);
        if (ret != 0) {
            kprintf("[SMP] Warning: PSCI_CPU_ON failed for CPU %u (ret=%lld)\n", cpu, ret);
        }
    }
    /* Wait briefly for secondary cores to come online */
    uint64_t deadline = time_ms() + 1000;
    while (smp_online_cpus() < MAX_CPUS && time_ms() < deadline) {
        cpu_relax();
    }
    kprintf("[SMP] %u/%u cores online (mask=0x%x)\n",
            smp_online_cpus(), MAX_CPUS,
            __atomic_load_n(&g_online_mask, __ATOMIC_SEQ_CST));
}
