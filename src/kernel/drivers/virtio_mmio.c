#include "virtio.h"

static virtio_dev_t g_vdevs[VIRTIO_MMIO_SLOTS];
static uint32_t     g_vdev_count = 0;

void virtio_scan_devices(void) {
    g_vdev_count = 0;
    for (uint32_t i = 0; i < VIRTIO_MMIO_SLOTS; i++) {
        uintptr_t base = KERNEL_VIRT_BASE + VIRTIO_MMIO_PA + i * VIRTIO_MMIO_STRIDE;
        uint32_t magic = mmio_read32(base + VIRTIO_MMIO_MAGIC_VALUE);
        if (magic != VIRTIO_MAGIC) continue;
        uint32_t ver = mmio_read32(base + VIRTIO_MMIO_VERSION);
        uint32_t did = mmio_read32(base + VIRTIO_MMIO_DEVICE_ID);
        if (did == 0) continue;

        if (ver != 2U) {
            kprintf("[VIRTIO] slot %u dev_id=%u unsupported version=%u (need Modern v2)\n",
                    i, did, ver);
            continue;
        }

        g_vdevs[g_vdev_count].base = base;
        g_vdevs[g_vdev_count].irq = IRQ_VIRTIO_BASE + i;
        g_vdevs[g_vdev_count].device_id = did;
        g_vdevs[g_vdev_count].slot = i;
        kprintf("[VIRTIO] found slot=%u id=%u irq=%u base=0x%lx\n",
                i, did, IRQ_VIRTIO_BASE + i, (unsigned long)(VIRTIO_MMIO_PA + i * VIRTIO_MMIO_STRIDE));
        g_vdev_count++;
    }
}

int virtio_find_device(uint32_t device_id, int index, virtio_dev_t *out) {
    int match = 0;
    for (uint32_t i = 0; i < g_vdev_count; i++) {
        if (g_vdevs[i].device_id == device_id) {
            if (match == index) {
                *out = g_vdevs[i];
                return 0;
            }
            match++;
        }
    }
    return -1;
}

int virtio_init_device(virtio_dev_t *dev, uint64_t wanted_features, uint64_t *out_features) {
    uintptr_t b = dev->base;
    /* 1. Reset */
    mmio_write32(b + VIRTIO_MMIO_STATUS, 0);
    dsb_sy();
    /* 2. Acknowledge & Driver */
    uint32_t status = VIRTIO_STATUS_ACKNOWLEDGE | VIRTIO_STATUS_DRIVER;
    mmio_write32(b + VIRTIO_MMIO_STATUS, status);
    dsb_sy();

    /* 3. Read device features (low + high 32-bit words) */
    mmio_write32(b + VIRTIO_MMIO_DEVICE_FEATURES_SEL, 0);
    uint64_t f_lo = mmio_read32(b + VIRTIO_MMIO_DEVICE_FEATURES);
    mmio_write32(b + VIRTIO_MMIO_DEVICE_FEATURES_SEL, 1);
    uint64_t f_hi = mmio_read32(b + VIRTIO_MMIO_DEVICE_FEATURES);
    uint64_t dev_features = f_lo | (f_hi << 32);

    uint64_t negotiated = (dev_features & wanted_features) | (dev_features & VIRTIO_F_VERSION_1);
    if (out_features) *out_features = negotiated;

    mmio_write32(b + VIRTIO_MMIO_DRIVER_FEATURES_SEL, 0);
    mmio_write32(b + VIRTIO_MMIO_DRIVER_FEATURES, (uint32_t)(negotiated & 0xFFFFFFFFULL));
    mmio_write32(b + VIRTIO_MMIO_DRIVER_FEATURES_SEL, 1);
    mmio_write32(b + VIRTIO_MMIO_DRIVER_FEATURES, (uint32_t)(negotiated >> 32));
    dsb_sy();

    /* 4. FEATURES_OK */
    status |= VIRTIO_STATUS_FEATURES_OK;
    mmio_write32(b + VIRTIO_MMIO_STATUS, status);
    dsb_sy();
    if (!(mmio_read32(b + VIRTIO_MMIO_STATUS) & VIRTIO_STATUS_FEATURES_OK)) {
        mmio_write32(b + VIRTIO_MMIO_STATUS, VIRTIO_STATUS_FAILED);
        return -1;
    }
    return 0;
}

void virtio_driver_ok(virtio_dev_t *dev) {
    uint32_t s = mmio_read32(dev->base + VIRTIO_MMIO_STATUS);
    mmio_write32(dev->base + VIRTIO_MMIO_STATUS, s | VIRTIO_STATUS_DRIVER_OK);
    dsb_sy();
}

void virtio_ack_irq(virtio_dev_t *dev) {
    uint32_t st = mmio_read32(dev->base + VIRTIO_MMIO_INTERRUPT_STATUS);
    if (st) {
        mmio_write32(dev->base + VIRTIO_MMIO_INTERRUPT_ACK, st);
        dsb_sy();
    }
}

void virtio_register_irq(virtio_dev_t *dev, irq_handler_t fn, void *ctx) {
    gic_register_handler(dev->irq, fn, ctx);
    gic_enable_irq(dev->irq, 0x1U); /* Route VirtIO SPIs to Core 0 */
}

int virtq_init(virtio_dev_t *dev, uint32_t queue_idx, uint16_t req_size, virtq_t *vq) {
    uintptr_t b = dev->base;
    mmio_write32(b + VIRTIO_MMIO_QUEUE_SEL, queue_idx);
    dsb_sy();

    uint32_t max_num = mmio_read32(b + VIRTIO_MMIO_QUEUE_NUM_MAX);
    if (max_num == 0) return -1;

    uint16_t num = req_size;
    if (num > max_num) num = (uint16_t)max_num;
    if (num > VIRTQ_MAX_SIZE) num = VIRTQ_MAX_SIZE;

    /* Allocate 3 separate 4KB pages for desc, avail, used (clean alignment & zeroing) */
    uintptr_t desc_pa  = pmm_alloc_page();
    uintptr_t avail_pa = pmm_alloc_page();
    uintptr_t used_pa  = pmm_alloc_page();
    if (!desc_pa || !avail_pa || !used_pa) return -1;

    memset(vq, 0, sizeof(*vq));
    vq->base = b;
    vq->queue_idx = queue_idx;
    vq->num = num;
    vq->desc = (virtq_desc_t *)PA_TO_VA(desc_pa);
    vq->avail = (virtq_avail_t *)PA_TO_VA(avail_pa);
    vq->used = (virtq_used_t *)PA_TO_VA(used_pa);
    vq->desc_pa = desc_pa;
    vq->avail_pa = avail_pa;
    vq->used_pa = used_pa;
    vq->last_used_idx = 0;
    vq->free_head = 0;
    vq->num_free = num;
    spinlock_init(&vq->lock);

    for (uint16_t i = 0; i < num; i++) {
        vq->desc[i].next = (uint16_t)(i + 1U);
    }
    vq->desc[num - 1].next = 0xFFFFU;

    mmio_write32(b + VIRTIO_MMIO_QUEUE_NUM, num);
    mmio_write32(b + VIRTIO_MMIO_QUEUE_DESC_LOW,  (uint32_t)(desc_pa & 0xFFFFFFFFULL));
    mmio_write32(b + VIRTIO_MMIO_QUEUE_DESC_HIGH, (uint32_t)(desc_pa >> 32));
    mmio_write32(b + VIRTIO_MMIO_QUEUE_AVAIL_LOW,  (uint32_t)(avail_pa & 0xFFFFFFFFULL));
    mmio_write32(b + VIRTIO_MMIO_QUEUE_AVAIL_HIGH, (uint32_t)(avail_pa >> 32));
    mmio_write32(b + VIRTIO_MMIO_QUEUE_USED_LOW,   (uint32_t)(used_pa & 0xFFFFFFFFULL));
    mmio_write32(b + VIRTIO_MMIO_QUEUE_USED_HIGH,  (uint32_t)(used_pa >> 32));
    dsb_sy();
    mmio_write32(b + VIRTIO_MMIO_QUEUE_READY, 1U);
    dsb_sy();
    return 0;
}

int virtq_submit(virtq_t *vq, const virtq_buf_t *bufs, int nbufs) {
    if (nbufs <= 0) return -1;
    uint64_t flags = spin_lock_irqsave(&vq->lock);
    if (vq->num_free < (uint16_t)nbufs) {
        spin_unlock_irqrestore(&vq->lock, flags);
        return -1;
    }

    uint16_t head = vq->free_head;
    uint16_t idx = head;
    for (int i = 0; i < nbufs; i++) {
        uint16_t next = vq->desc[idx].next;
        vq->desc[idx].addr = bufs[i].pa;
        vq->desc[idx].len  = bufs[i].len;
        uint16_t dflags = bufs[i].device_write ? VIRTQ_DESC_F_WRITE : 0;
        if (i + 1 < nbufs) dflags |= VIRTQ_DESC_F_NEXT;
        vq->desc[idx].flags = dflags;
        if (i + 1 == nbufs) {
            vq->free_head = next;
            vq->desc[idx].next = 0xFFFFU;
        }
        idx = next;
    }
    vq->num_free = (uint16_t)(vq->num_free - nbufs);

    uint16_t avail_slot = vq->avail->idx % vq->num;
    vq->avail->ring[avail_slot] = head;
    dsb_sy();
    vq->avail->idx = (uint16_t)(vq->avail->idx + 1U);
    dsb_sy();
    mmio_write32(vq->base + VIRTIO_MMIO_QUEUE_NOTIFY, vq->queue_idx);
    dsb_sy();

    spin_unlock_irqrestore(&vq->lock, flags);
    return (int)head;
}

bool virtq_pop_used(virtq_t *vq, uint16_t *out_head, uint32_t *out_len) {
    uint64_t flags = spin_lock_irqsave(&vq->lock);
    dsb_sy();
    if (vq->last_used_idx == vq->used->idx) {
        spin_unlock_irqrestore(&vq->lock, flags);
        return false;
    }
    uint16_t slot = vq->last_used_idx % vq->num;
    virtq_used_elem_t e = vq->used->ring[slot];
    vq->last_used_idx++;
    spin_unlock_irqrestore(&vq->lock, flags);

    if (out_head) *out_head = (uint16_t)e.id;
    if (out_len) *out_len = e.len;
    return true;
}

void virtq_free_chain(virtq_t *vq, uint16_t head) {
    uint64_t flags = spin_lock_irqsave(&vq->lock);
    uint16_t cur = head;
    uint16_t cnt = 0;
    for (;;) {
        cnt++;
        if (vq->desc[cur].flags & VIRTQ_DESC_F_NEXT) {
            cur = vq->desc[cur].next;
        } else {
            break;
        }
    }
    vq->desc[cur].next = vq->free_head;
    vq->free_head = head;
    vq->num_free = (uint16_t)(vq->num_free + cnt);
    spin_unlock_irqrestore(&vq->lock, flags);
}

int virtq_exec_sync(virtq_t *vq, const virtq_buf_t *bufs, int nbufs, uint32_t *out_len) {
    int head = virtq_submit(vq, bufs, nbufs);
    if (head < 0) return -1;

    uint64_t deadline = time_ms() + 3000ULL;
    for (;;) {
        uint16_t done_head = 0;
        uint32_t done_len = 0;
        if (virtq_pop_used(vq, &done_head, &done_len)) {
            virtq_free_chain(vq, done_head);
            if (done_head == (uint16_t)head) {
                if (out_len) *out_len = done_len;
                return 0;
            }
        }
        if (time_ms() > deadline) {
            return -2;
        }
        cpu_relax();
    }
}
