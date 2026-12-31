#include "virtio.h"

#define VIRTIO_BLK_T_IN     0U
#define VIRTIO_BLK_T_OUT    1U
#define VIRTIO_BLK_T_FLUSH  4U

#define VIRTIO_BLK_S_OK     0U

typedef struct PACKED {
    uint32_t type;
    uint32_t reserved;
    uint64_t sector;
} virtio_blk_req_t;

static virtio_dev_t g_blk_dev;
static virtq_t      g_blk_vq;
static uint64_t     g_blk_capacity = 0;
static bool         g_blk_ready = false;
static mutex_t      g_blk_mutex;

/* Dedicated DMA staging page for header, status, and bounce I/O */
static virtio_blk_req_t *g_req_hdr = NULL;
static volatile uint8_t *g_req_status = NULL;

static void blk_irq_cb(uint32_t intid UNUSED, void *ctx UNUSED) {
    virtio_ack_irq(&g_blk_dev);
}

int virtio_blk_init(void) {
    if (virtio_find_device(VIRTIO_ID_BLOCK, 0, &g_blk_dev) != 0) {
        kprintf("[BLK]  No virtio-blk device found\n");
        return -1;
    }

    uint64_t feats = 0;
    if (virtio_init_device(&g_blk_dev, 0, &feats) != 0) {
        kprintf("[BLK]  Device init failed\n");
        return -1;
    }

    if (virtq_init(&g_blk_dev, 0, 32, &g_blk_vq) != 0) {
        kprintf("[BLK]  Virtqueue init failed\n");
        return -1;
    }

    uint32_t cap_lo = mmio_read32(g_blk_dev.base + VIRTIO_MMIO_CONFIG + 0);
    uint32_t cap_hi = mmio_read32(g_blk_dev.base + VIRTIO_MMIO_CONFIG + 4);
    g_blk_capacity = ((uint64_t)cap_hi << 32) | cap_lo;

    uintptr_t req_pa = pmm_alloc_page();
    if (!req_pa) return -1;
    g_req_hdr = (virtio_blk_req_t *)PA_TO_VA(req_pa);
    g_req_status = (volatile uint8_t *)PA_TO_VA(req_pa + 64);

    mutex_init(&g_blk_mutex);
    virtio_register_irq(&g_blk_dev, blk_irq_cb, NULL);
    virtio_driver_ok(&g_blk_dev);
    g_blk_ready = true;

    kprintf("[BLK]  VirtIO-Blk ready: %llu sectors (%llu MB)\n",
            g_blk_capacity, (g_blk_capacity * 512ULL) >> 20);
    return 0;
}

bool virtio_blk_ready(void) {
    return g_blk_ready;
}

uint64_t virtio_blk_capacity_sectors(void) {
    return g_blk_capacity;
}

static int blk_rw(uint32_t type, uint64_t sector, uint32_t count, void *buf) {
    if (!g_blk_ready || count == 0) return -1;
    if (sector + count > g_blk_capacity) return -1;

    mutex_lock(&g_blk_mutex);
    g_req_hdr->type = type;
    g_req_hdr->reserved = 0;
    g_req_hdr->sector = sector;
    *g_req_status = 0xFF;

    virtq_buf_t bufs[3];
    bufs[0].pa = VA_TO_PA(g_req_hdr);
    bufs[0].len = sizeof(virtio_blk_req_t);
    bufs[0].device_write = false;

    bufs[1].pa = VA_TO_PA(buf);
    bufs[1].len = count * 512U;
    bufs[1].device_write = (type == VIRTIO_BLK_T_IN);

    bufs[2].pa = VA_TO_PA(g_req_status);
    bufs[2].len = 1;
    bufs[2].device_write = true;

    dsb_sy();
    int rc = virtq_exec_sync(&g_blk_vq, bufs, 3, NULL);
    uint8_t st = *g_req_status;
    mutex_unlock(&g_blk_mutex);

    return (rc == 0 && st == VIRTIO_BLK_S_OK) ? 0 : -1;
}

int virtio_blk_read(uint64_t sector, uint32_t count, void *buf) {
    return blk_rw(VIRTIO_BLK_T_IN, sector, count, buf);
}

int virtio_blk_write(uint64_t sector, uint32_t count, const void *buf) {
    return blk_rw(VIRTIO_BLK_T_OUT, sector, count, (void *)buf);
}

int virtio_blk_flush(void) {
    if (!g_blk_ready) return -1;
    mutex_lock(&g_blk_mutex);
    g_req_hdr->type = VIRTIO_BLK_T_FLUSH;
    g_req_hdr->reserved = 0;
    g_req_hdr->sector = 0;
    *g_req_status = 0xFF;

    virtq_buf_t bufs[2];
    bufs[0].pa = VA_TO_PA(g_req_hdr);
    bufs[0].len = sizeof(virtio_blk_req_t);
    bufs[0].device_write = false;
    bufs[1].pa = VA_TO_PA(g_req_status);
    bufs[1].len = 1;
    bufs[1].device_write = true;

    int rc = virtq_exec_sync(&g_blk_vq, bufs, 2, NULL);
    uint8_t st = *g_req_status;
    mutex_unlock(&g_blk_mutex);
    return (rc == 0 && st == VIRTIO_BLK_S_OK) ? 0 : -1;
}
