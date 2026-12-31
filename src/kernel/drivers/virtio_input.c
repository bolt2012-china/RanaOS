#include "input.h"
#include "virtio.h"
#include "kernel.h"
#include "display.h"

#define EV_SYN 0U
#define EV_KEY 1U
#define EV_ABS 3U
#define ABS_X  0U
#define ABS_Y  1U
#define BTN_LEFT 0x110U

/* virtio-input config space (VirtIO 1.2 section 5.8.2) */
#define VIRTIO_INPUT_CFG_EV_BITS 0x11U
#define VINPUT_CFG_SELECT 0x00U
#define VINPUT_CFG_SUBSEL 0x01U
#define VINPUT_CFG_SIZE   0x02U

/* QEMU virtio-tablet reports absolute axes in 0..0x7FFF */
#define TABLET_ABS_MAX 0x8000U

#define INPUT_BUF_COUNT 32U
#define KEY_Q_SIZE      128U
#define CLICK_Q_SIZE    16U
#define MAX_INPUT_DEVS  2U

typedef struct PACKED {
    uint16_t type;
    uint16_t code;
    uint32_t value;
} virtio_input_event_t;

typedef struct {
    uint16_t code;
    uint8_t  pressed;
} key_ev_t;

typedef struct {
    uint16_t x;
    uint16_t y;
} click_ev_t;

typedef struct {
    virtio_dev_t          dev;
    virtq_t               eventq;
    virtio_input_event_t *bufs;
    bool                  is_tablet;
} input_dev_t;

static input_dev_t g_devs[MAX_INPUT_DEVS];
static uint32_t    g_dev_count = 0;
static bool        g_in_ready = false;
static bool        g_pointer_ready = false;

static volatile uint8_t  g_key_down[512];
static key_ev_t          g_key_ring[KEY_Q_SIZE];
static volatile uint32_t g_ring_head = 0;
static volatile uint32_t g_ring_tail = 0;
static click_ev_t        g_click_ring[CLICK_Q_SIZE];
static volatile uint32_t g_click_head = 0;
static volatile uint32_t g_click_tail = 0;
static volatile uint32_t g_ptr_x = 0;
static volatile uint32_t g_ptr_y = 0;
static volatile uint64_t g_ev_count = 0;
static spinlock_t        g_in_lock = SPINLOCK_INIT;

static void push_key_event(uint16_t code, bool pressed) {
    uint64_t flags = spin_lock_irqsave(&g_in_lock);
    if (code < 512) {
        g_key_down[code] = pressed ? 1 : 0;
    }
    uint32_t next = (g_ring_head + 1U) % KEY_Q_SIZE;
    if (next != g_ring_tail) {
        g_key_ring[g_ring_head].code = code;
        g_key_ring[g_ring_head].pressed = pressed ? 1 : 0;
        g_ring_head = next;
    }
    g_ev_count++;
    spin_unlock_irqrestore(&g_in_lock, flags);
}

static void push_click(uint32_t x, uint32_t y) {
    uint64_t flags = spin_lock_irqsave(&g_in_lock);
    uint32_t next = (g_click_head + 1U) % CLICK_Q_SIZE;
    if (next != g_click_tail) {
        g_click_ring[g_click_head].x = (uint16_t)x;
        g_click_ring[g_click_head].y = (uint16_t)y;
        g_click_head = next;
    }
    g_ev_count++;
    spin_unlock_irqrestore(&g_in_lock, flags);
}

static void handle_tablet_event(const virtio_input_event_t *ev) {
    if (ev->type == EV_ABS && ev->code == ABS_X) {
        g_ptr_x = MIN(ev->value, TABLET_ABS_MAX - 1U) * FB_WIDTH / TABLET_ABS_MAX;
    } else if (ev->type == EV_ABS && ev->code == ABS_Y) {
        g_ptr_y = MIN(ev->value, TABLET_ABS_MAX - 1U) * FB_HEIGHT / TABLET_ABS_MAX;
    } else if (ev->type == EV_KEY && ev->code == BTN_LEFT && ev->value == 1U) {
        /* QEMU sends the axes before the button within one SYN group, so the position is current */
        push_click(g_ptr_x, g_ptr_y);
    }
}

static void submit_ev_slot(input_dev_t *d, uint32_t idx) {
    virtq_buf_t b;
    b.pa = VA_TO_PA(&d->bufs[idx]);
    b.len = sizeof(virtio_input_event_t);
    b.device_write = true;
    virtq_submit(&d->eventq, &b, 1);
}

static void input_irq_cb(uint32_t intid UNUSED, void *ctx) {
    input_dev_t *d = (input_dev_t *)ctx;
    virtio_ack_irq(&d->dev);
    uint16_t head = 0;
    uint32_t len = 0;
    while (virtq_pop_used(&d->eventq, &head, &len)) {
        uintptr_t pa = d->eventq.desc[head].addr;
        virtio_input_event_t *ev = (virtio_input_event_t *)PA_TO_VA(pa);
        if (d->is_tablet) {
            handle_tablet_event(ev);
        } else if (ev->type == EV_KEY && ev->value <= 1U) {
            push_key_event(ev->code, ev->value == 1U);
        }
        uint32_t slot = (uint32_t)(ev - d->bufs);
        virtq_free_chain(&d->eventq, head);
        if (slot < INPUT_BUF_COUNT) {
            submit_ev_slot(d, slot);
        }
    }
}

/* A device that reports absolute axes is the pointer (virtio-tablet); everything else is a keyboard */
static bool device_has_abs_axes(const virtio_dev_t *dev) {
    volatile uint8_t *cfg = (volatile uint8_t *)(dev->base + VIRTIO_MMIO_CONFIG);
    cfg[VINPUT_CFG_SELECT] = VIRTIO_INPUT_CFG_EV_BITS;
    cfg[VINPUT_CFG_SUBSEL] = EV_ABS;
    dsb_sy();
    return cfg[VINPUT_CFG_SIZE] != 0;
}

static int init_input_dev(input_dev_t *d) {
    uint64_t feats = 0;
    if (virtio_init_device(&d->dev, 0, &feats) != 0) return -1;
    if (virtq_init(&d->dev, 0, 64, &d->eventq) != 0) return -1;
    uintptr_t pa = pmm_alloc_page();
    if (!pa) return -1;
    d->bufs = (virtio_input_event_t *)PA_TO_VA(pa);
    d->is_tablet = device_has_abs_axes(&d->dev);
    virtio_register_irq(&d->dev, input_irq_cb, d);
    virtio_driver_ok(&d->dev);
    for (uint32_t i = 0; i < INPUT_BUF_COUNT; i++) {
        submit_ev_slot(d, i);
    }
    return 0;
}

int virtio_input_init(void) {
    memset((void *)g_key_down, 0, sizeof(g_key_down));
    for (uint32_t i = 0; i < MAX_INPUT_DEVS; i++) {
        input_dev_t *d = &g_devs[g_dev_count];
        if (virtio_find_device(VIRTIO_ID_INPUT, (int)i, &d->dev) != 0) break;
        if (init_input_dev(d) != 0) {
            kprintf("[IN]   virtio-input #%u init failed\n", i);
            continue;
        }
        if (d->is_tablet) {
            g_pointer_ready = true;
            kprintf("[IN]   VirtIO-Tablet ready (irq=%u, mouse clicks enabled)\n", d->dev.irq);
        } else {
            g_in_ready = true;
            kprintf("[IN]   VirtIO-Keyboard ready (irq=%u)\n", d->dev.irq);
        }
        g_dev_count++;
    }
    if (g_dev_count == 0) {
        kprintf("[IN]   No virtio-input keyboard found\n");
        return -1;
    }
    return 0;
}

bool virtio_input_ready(void) {
    return g_in_ready;
}

bool input_pointer_ready(void) {
    return g_pointer_ready;
}

bool input_key_is_down(uint16_t code) {
    if (code >= 512) return false;
    return g_key_down[code] != 0;
}

bool input_pop_event(uint16_t *out_code, bool *out_pressed) {
    uint64_t flags = spin_lock_irqsave(&g_in_lock);
    if (g_ring_tail == g_ring_head) {
        spin_unlock_irqrestore(&g_in_lock, flags);
        return false;
    }
    key_ev_t ev = g_key_ring[g_ring_tail];
    g_ring_tail = (g_ring_tail + 1U) % KEY_Q_SIZE;
    spin_unlock_irqrestore(&g_in_lock, flags);
    if (out_code) *out_code = ev.code;
    if (out_pressed) *out_pressed = ev.pressed != 0;
    return true;
}

bool input_pop_click(uint32_t *out_x, uint32_t *out_y) {
    uint64_t flags = spin_lock_irqsave(&g_in_lock);
    if (g_click_tail == g_click_head) {
        spin_unlock_irqrestore(&g_in_lock, flags);
        return false;
    }
    click_ev_t ev = g_click_ring[g_click_tail];
    g_click_tail = (g_click_tail + 1U) % CLICK_Q_SIZE;
    spin_unlock_irqrestore(&g_in_lock, flags);
    if (out_x) *out_x = ev.x;
    if (out_y) *out_y = ev.y;
    return true;
}

void input_inject_key(uint16_t code, bool pressed) {
    push_key_event(code, pressed);
}

void input_inject_click(uint32_t x, uint32_t y) {
    push_click(x, y);
}

uint64_t input_event_count(void) {
    return g_ev_count;
}
