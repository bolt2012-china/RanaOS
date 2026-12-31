#include "kernel.h"

/* PL011 Register offsets */
#define UARTDR    0x00U
#define UARTFR    0x18U
#define UARTIBRD  0x24U
#define UARTFBRD  0x28U
#define UARTLCR_H 0x2CU
#define UARTCR    0x30U
#define UARTIMSC  0x38U
#define UARTMIS   0x40U
#define UARTICR   0x44U

#define FR_RXFE   (1U << 4)
#define FR_TXFF   (1U << 5)

#define RX_RING_SIZE 256U

static volatile uint8_t  g_rx_buf[RX_RING_SIZE];
static volatile uint32_t g_rx_head = 0;
static volatile uint32_t g_rx_tail = 0;
static spinlock_t        g_rx_lock = SPINLOCK_INIT;

void pl011_init(void) {
    /* Disable UART before configuring */
    mmio_write32(PL011_VA + UARTCR, 0);
    mmio_write32(PL011_VA + UARTICR, 0x7FFU);
    /* 8N1, FIFO enabled */
    mmio_write32(PL011_VA + UARTLCR_H, (3U << 5) | (1U << 4));
    /* Enable UART, TX, RX */
    mmio_write32(PL011_VA + UARTCR, (1U << 0) | (1U << 8) | (1U << 9));
}

void pl011_irq_handler(void) {
    uint64_t flags = spin_lock_irqsave(&g_rx_lock);
    while ((mmio_read32(PL011_VA + UARTFR) & FR_RXFE) == 0) {
        uint8_t ch = (uint8_t)(mmio_read32(PL011_VA + UARTDR) & 0xFFU);
        uint32_t next = (g_rx_head + 1U) % RX_RING_SIZE;
        if (next != g_rx_tail) {
            g_rx_buf[g_rx_head] = ch;
            g_rx_head = next;
        }
    }
    mmio_write32(PL011_VA + UARTICR, 0x7FFU);
    spin_unlock_irqrestore(&g_rx_lock, flags);
}

static void pl011_gic_cb(uint32_t intid UNUSED, void *ctx UNUSED) {
    pl011_irq_handler();
}

void pl011_enable_irq(void) {
    gic_register_handler(IRQ_PL011_UART0, pl011_gic_cb, NULL);
    /* Unmask RXIM (bit 4) and RTIM (bit 6) */
    mmio_write32(PL011_VA + UARTIMSC, (1U << 4) | (1U << 6));
    gic_enable_irq(IRQ_PL011_UART0, 0x1U); /* Route to Core 0 */
}

void pl011_putc(char c) {
    if (c == '\n') {
        while (mmio_read32(PL011_VA + UARTFR) & FR_TXFF) {}
        mmio_write32(PL011_VA + UARTDR, '\r');
    }
    while (mmio_read32(PL011_VA + UARTFR) & FR_TXFF) {}
    mmio_write32(PL011_VA + UARTDR, (uint32_t)(unsigned char)c);
}

void pl011_puts(const char *s) {
    while (*s) pl011_putc(*s++);
}

int pl011_getc_nonblock(void) {
    /* Also drain hardware FIFO in case polling before IRQ fires */
    if ((mmio_read32(PL011_VA + UARTFR) & FR_RXFE) == 0) {
        pl011_irq_handler();
    }
    uint64_t flags = spin_lock_irqsave(&g_rx_lock);
    int res = -1;
    if (g_rx_tail != g_rx_head) {
        res = (int)g_rx_buf[g_rx_tail];
        g_rx_tail = (g_rx_tail + 1U) % RX_RING_SIZE;
    }
    spin_unlock_irqrestore(&g_rx_lock, flags);
    return res;
}

char pl011_getc_blocking(void) {
    int ch;
    while ((ch = pl011_getc_nonblock()) < 0) {
        sched_sleep_ms(5);
    }
    return (char)ch;
}
