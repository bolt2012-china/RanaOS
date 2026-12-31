#include "kernel.h"

static uint64_t g_cntfrq = 62500000ULL;
static uint64_t g_tick_interval = 625000ULL;
static uint64_t g_boot_cnt = 0;
static volatile uint64_t g_ticks_cpu0 = 0;

void timer_init_cpu(void) {
    if (cpu_id() == 0) {
        g_cntfrq = read_cntfrq();
        if (g_cntfrq == 0) g_cntfrq = 62500000ULL;
        g_tick_interval = g_cntfrq / TICK_HZ;
        g_boot_cnt = read_cntpct();
    }

    __asm__ volatile("msr cntp_tval_el0, %0" :: "r"(g_tick_interval));
    /* ENABLE=1, IMASK=0 */
    uint64_t ctl = 1ULL;
    __asm__ volatile("msr cntp_ctl_el0, %0" :: "r"(ctl));
    isb();
}

void timer_irq_ack(void) {
    if (cpu_id() == 0) {
        g_ticks_cpu0++;
    }
    __asm__ volatile("msr cntp_tval_el0, %0" :: "r"(g_tick_interval));
}

uint64_t time_us(void) {
    uint64_t delta = read_cntpct() - g_boot_cnt;
    /* Avoid 64-bit overflow: split seconds + remainder */
    uint64_t sec = delta / g_cntfrq;
    uint64_t rem = delta % g_cntfrq;
    return sec * 1000000ULL + (rem * 1000000ULL) / g_cntfrq;
}

uint64_t time_ms(void) {
    return time_us() / 1000ULL;
}

uint64_t timer_ticks(void) {
    return g_ticks_cpu0;
}

void udelay(uint64_t us) {
    uint64_t target = time_us() + us;
    while (time_us() < target) {
        cpu_relax();
    }
}
