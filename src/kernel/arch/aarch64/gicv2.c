#include "kernel.h"

/* GICv2 Distributor registers */
#define GICD_CTLR        0x000U
#define GICD_TYPER       0x004U
#define GICD_ISENABLER(n) (0x100U + 4U * (n))
#define GICD_ICENABLER(n) (0x180U + 4U * (n))
#define GICD_IPRIORITYR(n) (0x400U + 4U * (n))
#define GICD_ITARGETSR(n) (0x800U + 4U * (n))
#define GICD_ICFGR(n)    (0xC00U + 4U * (n))
#define GICD_SGIR        0xF00U

/* GICv2 CPU Interface registers */
#define GICC_CTLR        0x000U
#define GICC_PMR         0x004U
#define GICC_IAR         0x00CU
#define GICC_EOIR        0x010U

#define MAX_IRQS         256U

typedef struct {
    irq_handler_t fn;
    void         *ctx;
} irq_slot_t;

static irq_slot_t g_irq_table[MAX_IRQS];
static spinlock_t g_gic_lock = SPINLOCK_INIT;

void gic_init_dist(void) {
    mmio_write32(GICD_VA + GICD_CTLR, 0);

    uint32_t typer = mmio_read32(GICD_VA + GICD_TYPER);
    uint32_t max_lines = 32U * ((typer & 0x1FU) + 1U);
    if (max_lines > MAX_IRQS) max_lines = MAX_IRQS;

    for (uint32_t i = 32; i < max_lines; i += 32) {
        mmio_write32(GICD_VA + GICD_ICENABLER(i / 32), 0xFFFFFFFFU);
    }
    for (uint32_t i = 32; i < max_lines; i += 4) {
        mmio_write32(GICD_VA + GICD_IPRIORITYR(i / 4), 0xA0A0A0A0U);
        mmio_write32(GICD_VA + GICD_ITARGETSR(i / 4), 0x01010101U);
    }
    for (uint32_t i = 32; i < max_lines; i += 16) {
        mmio_write32(GICD_VA + GICD_ICFGR(i / 16), 0); /* level-sensitive */
    }

    mmio_write32(GICD_VA + GICD_CTLR, 1U);
    dsb_sy();
}

void gic_init_cpu(void) {
    /* Enable SGIs (0..15) and PPI 30 (timer) on this CPU */
    mmio_write32(GICD_VA + GICD_ISENABLER(0), 0x0000FFFFU | (1U << IRQ_TIMER_PHYS));
    for (uint32_t i = 0; i < 32; i += 4) {
        mmio_write32(GICD_VA + GICD_IPRIORITYR(i / 4), 0x80808080U);
    }
    mmio_write32(GICC_VA + GICC_PMR, 0xFFU);
    mmio_write32(GICC_VA + GICC_CTLR, 1U);
    dsb_sy();
}

void gic_register_handler(uint32_t intid, irq_handler_t fn, void *ctx) {
    if (intid >= MAX_IRQS) return;
    uint64_t flags = spin_lock_irqsave(&g_gic_lock);
    g_irq_table[intid].fn = fn;
    g_irq_table[intid].ctx = ctx;
    spin_unlock_irqrestore(&g_gic_lock, flags);
}

void gic_enable_irq(uint32_t intid, uint32_t target_cpu_mask) {
    if (intid >= MAX_IRQS) return;
    uint64_t flags = spin_lock_irqsave(&g_gic_lock);
    if (intid >= 32) {
        uint32_t reg = intid / 4;
        uint32_t shift = (intid % 4) * 8;
        uint32_t val = mmio_read32(GICD_VA + GICD_ITARGETSR(reg));
        val &= ~(0xFFU << shift);
        val |= ((target_cpu_mask & 0xFFU) << shift);
        mmio_write32(GICD_VA + GICD_ITARGETSR(reg), val);
    }
    mmio_write32(GICD_VA + GICD_ISENABLER(intid / 32), 1U << (intid % 32));
    dsb_sy();
    spin_unlock_irqrestore(&g_gic_lock, flags);
}

void gic_send_sgi(uint32_t sgi_id, uint32_t target_cpu_mask) {
    uint32_t val = ((target_cpu_mask & 0xFFU) << 16) | (sgi_id & 0xFU);
    dsb_ish();
    mmio_write32(GICD_VA + GICD_SGIR, val);
}

void gic_handle_irq(void) {
    uint32_t iar = mmio_read32(GICC_VA + GICC_IAR);
    uint32_t intid = iar & 0x3FFU;
    if (intid >= 1020U) {
        return; /* Spurious */
    }

    if (intid == IRQ_TIMER_PHYS) {
        /* Re-arm timer before scheduling so tick can switch contexts cleanly */
        extern void timer_irq_ack(void);
        timer_irq_ack();
        mmio_write32(GICC_VA + GICC_EOIR, iar);
        sched_tick();
        return;
    }

    if (intid == IRQ_IPI_RESCHED) {
        mmio_write32(GICC_VA + GICC_EOIR, iar);
        sched_resched_ipi();
        return;
    }

    irq_handler_t fn = NULL;
    void *ctx = NULL;
    if (intid < MAX_IRQS) {
        fn = g_irq_table[intid].fn;
        ctx = g_irq_table[intid].ctx;
    }
    if (fn) {
        fn(intid, ctx);
    }
    mmio_write32(GICC_VA + GICC_EOIR, iar);
}
