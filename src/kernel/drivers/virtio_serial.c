#include "virtio.h"
#include "ranapet.h"
#include "kernel.h"

#define VIRTIO_CONSOLE_F_MULTIPORT    (1ULL << 1)

/* VirtIO Console control event types (VirtIO 1.2 spec section 5.3.6.2) */
#define VIRTIO_CONSOLE_DEVICE_READY   0U
#define VIRTIO_CONSOLE_DEVICE_ADD     1U
#define VIRTIO_CONSOLE_DEVICE_REMOVE  2U
#define VIRTIO_CONSOLE_PORT_READY     3U
#define VIRTIO_CONSOLE_CONSOLE_PORT   4U
#define VIRTIO_CONSOLE_RESIZE         5U
#define VIRTIO_CONSOLE_PORT_OPEN      6U
#define VIRTIO_CONSOLE_PORT_NAME      7U

typedef struct PACKED {
    uint32_t id;
    uint16_t event;
    uint16_t value;
} vser_ctrl_msg_t;

/* PORT_NAME carries the name right after the header, so control RX buffers leave room for it */
typedef struct PACKED {
    vser_ctrl_msg_t hdr;
    char            name[56];
} vser_ctrl_buf_t;

#define VSER_RX_BUFS     16U
#define VSER_CTRL_BUFS   8U
#define VSER_BUF_SIZE    256U
#define VSER_RING_SIZE   4096U

/* Two guest ports: QEMU numbers virtserialports from 1 in command-line order; names override that */
#define VSER_NUM_PORTS   2U
static const char *const g_role_names[VSER_NUM_PORTS] = { "ranapet.0", "ranalink.0" };

typedef struct {
    uint32_t          id;           /* virtio-console port number */
    bool              present;      /* Device announced it (DEVICE_ADD) */
    volatile bool     host_open;    /* Host side of the chardev is connected */
    volatile uint32_t need_open_ack;/* Deferred PORT_READY/PORT_OPEN ack from IRQ bottom-half */
    virtq_t           rxq;
    virtq_t           txq;
    uint8_t           rx_bufs[VSER_RX_BUFS][VSER_BUF_SIZE] ALIGNED(64);
    uint8_t           tx_buf[VSER_BUF_SIZE] ALIGNED(64);
    uint8_t           ring[VSER_RING_SIZE];
    volatile uint32_t ring_head;
    volatile uint32_t ring_tail;
    spinlock_t        rx_lock;
    spinlock_t        tx_lock;
} vser_port_t;

static virtio_dev_t g_vser_dev;
static virtq_t      g_vser_ctrl_rxq;
static virtq_t      g_vser_ctrl_txq;
static bool         g_vser_ready = false;
static bool         g_multiport = false;
static vser_port_t  g_ports[VSER_NUM_PORTS];
static uint32_t     g_port_count = 0;
static uint32_t     g_role_port[VSER_NUM_PORTS] = { 0, 1 };
static spinlock_t   g_ctrl_rx_lock = SPINLOCK_INIT;
static spinlock_t   g_ctrl_tx_lock = SPINLOCK_INIT;

static vser_ctrl_buf_t g_ctrl_rx_bufs[VSER_CTRL_BUFS] ALIGNED(64);
static vser_ctrl_msg_t g_ctrl_tx_buf ALIGNED(64);

static vser_port_t *port_by_id(uint32_t id) {
    for (uint32_t i = 0; i < g_port_count; i++) {
        if (g_ports[i].id == id) return &g_ports[i];
    }
    return NULL;
}

static vser_port_t *port_by_role(int role) {
    if (role < 0 || (uint32_t)role >= VSER_NUM_PORTS) return NULL;
    uint32_t idx = g_role_port[role];
    return idx < g_port_count ? &g_ports[idx] : NULL;
}

static void vser_post_rx_buf(vser_port_t *p, uint32_t slot) {
    virtq_buf_t b = {
        .pa = VA_TO_PA((uintptr_t)p->rx_bufs[slot]),
        .len = VSER_BUF_SIZE,
        .device_write = true,
    };
    virtq_submit(&p->rxq, &b, 1);
}

static void vser_post_ctrl_rx(uint32_t slot) {
    virtq_buf_t b = {
        .pa = VA_TO_PA((uintptr_t)&g_ctrl_rx_bufs[slot]),
        .len = sizeof(vser_ctrl_buf_t),
        .device_write = true,
    };
    virtq_submit(&g_vser_ctrl_rxq, &b, 1);
}

static void vser_send_ctrl(uint32_t id, uint16_t event, uint16_t value) {
    uint64_t flags = spin_lock_irqsave(&g_ctrl_tx_lock);
    g_ctrl_tx_buf.id = id;
    g_ctrl_tx_buf.event = event;
    g_ctrl_tx_buf.value = value;
    virtq_buf_t b = {
        .pa = VA_TO_PA((uintptr_t)&g_ctrl_tx_buf),
        .len = sizeof(vser_ctrl_msg_t),
        .device_write = false,
    };
    virtq_exec_sync(&g_vser_ctrl_txq, &b, 1, NULL);
    spin_unlock_irqrestore(&g_ctrl_tx_lock, flags);
}

static void vser_drain_rxq(vser_port_t *p) {
    uint16_t head;
    uint32_t len;
    while (virtq_pop_used(&p->rxq, &head, &len)) {
        uint64_t paddr = p->rxq.desc[head].addr;
        virtq_free_chain(&p->rxq, head);

        uint32_t slot = (uint32_t)((paddr - VA_TO_PA((uintptr_t)p->rx_bufs[0])) / VSER_BUF_SIZE);
        if (slot < VSER_RX_BUFS) {
            if (len > VSER_BUF_SIZE) len = VSER_BUF_SIZE;
            uint64_t flags = spin_lock_irqsave(&p->rx_lock);
            for (uint32_t i = 0; i < len; i++) {
                uint32_t next = (p->ring_head + 1U) % VSER_RING_SIZE;
                if (next != p->ring_tail) {
                    p->ring[p->ring_head] = p->rx_bufs[slot][i];
                    p->ring_head = next;
                }
            }
            spin_unlock_irqrestore(&p->rx_lock, flags);
            vser_post_rx_buf(p, slot);
        }
    }
}

/* A PORT_NAME that matches a role points that role at the announced port number */
static void bind_port_name(uint32_t id, const char *name, uint32_t name_len) {
    for (uint32_t i = 0; i < g_port_count; i++) {
        if (g_ports[i].id != id) continue;
        for (uint32_t r = 0; r < VSER_NUM_PORTS; r++) {
            uint32_t wl = (uint32_t)strlen(g_role_names[r]);
            if (name_len >= wl && memcmp(name, g_role_names[r], wl) == 0) {
                g_role_port[r] = i;
            }
        }
    }
}

static void vser_drain_ctrl_rxq(void) {
    if (!g_multiport) return;
    uint64_t flags = spin_lock_irqsave(&g_ctrl_rx_lock);
    uint16_t head;
    uint32_t len;
    while (virtq_pop_used(&g_vser_ctrl_rxq, &head, &len)) {
        uint64_t paddr = g_vser_ctrl_rxq.desc[head].addr;
        virtq_free_chain(&g_vser_ctrl_rxq, head);
        uint32_t slot = (uint32_t)((paddr - VA_TO_PA((uintptr_t)&g_ctrl_rx_bufs[0])) / sizeof(vser_ctrl_buf_t));
        if (slot >= VSER_CTRL_BUFS) continue;
        vser_ctrl_buf_t msg = g_ctrl_rx_bufs[slot];
        vser_post_ctrl_rx(slot);

        vser_port_t *p = port_by_id(msg.hdr.id);
        switch (msg.hdr.event) {
        case VIRTIO_CONSOLE_DEVICE_ADD:
            if (p) {
                p->present = true;
                /* Defer PORT_READY/PORT_OPEN TX out of IRQ context to thread-context bottom-half */
                __atomic_store_n(&p->need_open_ack, 1U, __ATOMIC_RELEASE);
            }
            break;
        case VIRTIO_CONSOLE_DEVICE_REMOVE:
            if (p) {
                p->present = false;
                p->host_open = false;
                __atomic_store_n(&p->need_open_ack, 0U, __ATOMIC_RELEASE);
            }
            break;
        case VIRTIO_CONSOLE_PORT_NAME:
            if (len > sizeof(vser_ctrl_msg_t)) {
                bind_port_name(msg.hdr.id, msg.name, len - (uint32_t)sizeof(vser_ctrl_msg_t));
            }
            break;
        case VIRTIO_CONSOLE_PORT_OPEN:
            if (p) p->host_open = msg.hdr.value != 0;
            break;
        default:
            break;
        }
    }
    spin_unlock_irqrestore(&g_ctrl_rx_lock, flags);
}

void virtio_serial_poll_ctrl(void) {
    if (!g_multiport) return;
    for (uint32_t i = 0; i < g_port_count; i++) {
        vser_port_t *p = &g_ports[i];
        if (__atomic_exchange_n(&p->need_open_ack, 0U, __ATOMIC_ACQ_REL) != 0U) {
            vser_send_ctrl(p->id, VIRTIO_CONSOLE_PORT_READY, 1);
            vser_send_ctrl(p->id, VIRTIO_CONSOLE_PORT_OPEN, 1);
        }
    }
}

static void vser_irq_handler(uint32_t irq UNUSED, void *arg UNUSED) {
    virtio_ack_irq(&g_vser_dev);
    vser_drain_ctrl_rxq();
    for (uint32_t i = 0; i < g_port_count; i++) {
        vser_drain_rxq(&g_ports[i]);
    }
}

static int init_port(vser_port_t *p, uint32_t id, uint32_t rxq_idx, uint32_t txq_idx) {
    memset(p, 0, sizeof(*p));
    p->id = id;
    spinlock_init(&p->rx_lock);
    spinlock_init(&p->tx_lock);
    if (virtq_init(&g_vser_dev, rxq_idx, 32, &p->rxq) != 0 ||
        virtq_init(&g_vser_dev, txq_idx, 32, &p->txq) != 0) {
        return -1;
    }
    return 0;
}

int virtio_serial_init(void) {
    if (virtio_find_device(VIRTIO_ID_CONSOLE, 0, &g_vser_dev) != 0) {
        kprintf("[SER]  No VirtIO-Serial device found (RanaPet link offline)\n");
        return -1;
    }

    uint64_t feats = 0;
    if (virtio_init_device(&g_vser_dev, VIRTIO_F_VERSION_1 | VIRTIO_CONSOLE_F_MULTIPORT, &feats) != 0) {
        kprintf("[SER]  VirtIO-Serial init failed\n");
        return -2;
    }
    g_multiport = (feats & VIRTIO_CONSOLE_F_MULTIPORT) != 0;

    /*
     * VirtIO Console queue layout:
     *   Port 0: rx=0, tx=1;  control (MULTIPORT): ctrl_rx=2, ctrl_tx=3;  port N>=1: rx=2N+2, tx=2N+3.
     * QEMU numbers virtserialports without nr= from 1, so pet = port 1 and link = port 2 by default.
     */
    if (g_multiport) {
        if (virtq_init(&g_vser_dev, 2, 16, &g_vser_ctrl_rxq) != 0 ||
            virtq_init(&g_vser_dev, 3, 16, &g_vser_ctrl_txq) != 0) {
            g_multiport = false;
        } else {
            for (uint32_t r = 0; r < VSER_NUM_PORTS; r++) {
                uint32_t id = r + 1U;
                if (init_port(&g_ports[g_port_count], id, 2U * id + 2U, 2U * id + 3U) != 0) break;
                g_port_count++;
            }
        }
    }
    if (g_port_count == 0) {
        if (init_port(&g_ports[0], 0, 0, 1) != 0) {
            kprintf("[SER]  VirtIO-Serial queue init failed\n");
            return -3;
        }
        g_ports[0].present = true;
        g_ports[0].host_open = true;
        g_port_count = 1;
    }

    virtio_register_irq(&g_vser_dev, vser_irq_handler, NULL);
    virtio_driver_ok(&g_vser_dev);

    for (uint32_t i = 0; i < g_port_count; i++) {
        for (uint32_t s = 0; s < VSER_RX_BUFS; s++) {
            vser_post_rx_buf(&g_ports[i], s);
        }
    }

    if (g_multiport) {
        for (uint32_t i = 0; i < VSER_CTRL_BUFS; i++) {
            vser_post_ctrl_rx(i);
        }
        vser_send_ctrl(0, VIRTIO_CONSOLE_DEVICE_READY, 1);
        /* Drain initial DEVICE_ADD / PORT_NAME messages and flush deferred port acks in thread context */
        sched_sleep_ms(10);
        vser_drain_ctrl_rxq();
        virtio_serial_poll_ctrl();
        vser_send_ctrl(port_by_role(VSER_PORT_PET)->id, VIRTIO_CONSOLE_PORT_READY, 1);
        vser_send_ctrl(port_by_role(VSER_PORT_PET)->id, VIRTIO_CONSOLE_PORT_OPEN, 1);
    }

    g_vser_ready = true;
    kprintf("[SER]  VirtIO-Serial ready (irq=%u, multiport=%d, pet=port%u, link=%s)\n",
            g_vser_dev.irq, g_multiport ? 1 : 0, port_by_role(VSER_PORT_PET)->id,
            virtio_serial_port_present(VSER_PORT_LINK) ? "port2" : "absent");
    return 0;
}

bool virtio_serial_ready(void) {
    return g_vser_ready;
}

bool virtio_serial_port_present(int role) {
    vser_port_t *p = port_by_role(role);
    return g_vser_ready && p && p->present;
}

bool virtio_serial_port_host_open(int role) {
    vser_port_t *p = port_by_role(role);
    return virtio_serial_port_present(role) && p->host_open;
}

int virtio_serial_port_write(int role, const uint8_t *data, uint32_t len) {
    vser_port_t *p = port_by_role(role);
    if (!g_vser_ready || !p || !data || len == 0) return -1;

    uint32_t sent = 0;
    while (sent < len) {
        uint32_t chunk = MIN(len - sent, (uint32_t)VSER_BUF_SIZE);
        uint64_t flags = spin_lock_irqsave(&p->tx_lock);
        memcpy(p->tx_buf, data + sent, chunk);
        virtq_buf_t b = {
            .pa = VA_TO_PA((uintptr_t)p->tx_buf),
            .len = chunk,
            .device_write = false,
        };
        int rc = virtq_exec_sync(&p->txq, &b, 1, NULL);
        spin_unlock_irqrestore(&p->tx_lock, flags);
        if (rc != 0) return -2;
        sent += chunk;
    }
    return (int)sent;
}

uint32_t virtio_serial_port_read(int role, uint8_t *out, uint32_t max_len) {
    vser_port_t *p = port_by_role(role);
    if (!p || !out || max_len == 0) return 0;
    uint64_t flags = spin_lock_irqsave(&p->rx_lock);
    uint32_t n = 0;
    while (n < max_len && p->ring_tail != p->ring_head) {
        out[n++] = p->ring[p->ring_tail];
        p->ring_tail = (p->ring_tail + 1U) % VSER_RING_SIZE;
    }
    spin_unlock_irqrestore(&p->rx_lock, flags);
    return n;
}

int virtio_serial_write(const uint8_t *data, uint32_t len) {
    return virtio_serial_port_write(VSER_PORT_PET, data, len);
}

uint32_t virtio_serial_available(void) {
    vser_port_t *p = port_by_role(VSER_PORT_PET);
    if (!p) return 0;
    uint64_t flags = spin_lock_irqsave(&p->rx_lock);
    uint32_t avail = (p->ring_head + VSER_RING_SIZE - p->ring_tail) % VSER_RING_SIZE;
    spin_unlock_irqrestore(&p->rx_lock, flags);
    return avail;
}

uint32_t virtio_serial_read(uint8_t *out, uint32_t max_len) {
    return virtio_serial_port_read(VSER_PORT_PET, out, max_len);
}
