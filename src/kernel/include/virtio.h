#ifndef RANAOS_VIRTIO_H
#define RANAOS_VIRTIO_H

#include "types.h"
#include "kernel.h"

/* VirtIO MMIO register offsets (VirtIO 1.0 Modern, Version == 2) */
#define VIRTIO_MMIO_MAGIC_VALUE         0x000U
#define VIRTIO_MMIO_VERSION             0x004U
#define VIRTIO_MMIO_DEVICE_ID           0x008U
#define VIRTIO_MMIO_VENDOR_ID           0x00CU
#define VIRTIO_MMIO_DEVICE_FEATURES     0x010U
#define VIRTIO_MMIO_DEVICE_FEATURES_SEL 0x014U
#define VIRTIO_MMIO_DRIVER_FEATURES     0x020U
#define VIRTIO_MMIO_DRIVER_FEATURES_SEL 0x024U
#define VIRTIO_MMIO_QUEUE_SEL           0x030U
#define VIRTIO_MMIO_QUEUE_NUM_MAX       0x034U
#define VIRTIO_MMIO_QUEUE_NUM           0x038U
#define VIRTIO_MMIO_QUEUE_READY         0x044U
#define VIRTIO_MMIO_QUEUE_NOTIFY        0x050U
#define VIRTIO_MMIO_INTERRUPT_STATUS    0x060U
#define VIRTIO_MMIO_INTERRUPT_ACK       0x064U
#define VIRTIO_MMIO_STATUS              0x070U
#define VIRTIO_MMIO_QUEUE_DESC_LOW      0x080U
#define VIRTIO_MMIO_QUEUE_DESC_HIGH     0x084U
#define VIRTIO_MMIO_QUEUE_AVAIL_LOW     0x090U
#define VIRTIO_MMIO_QUEUE_AVAIL_HIGH    0x094U
#define VIRTIO_MMIO_QUEUE_USED_LOW      0x0A0U
#define VIRTIO_MMIO_QUEUE_USED_HIGH     0x0A4U
#define VIRTIO_MMIO_CONFIG_GENERATION   0x0FCU
#define VIRTIO_MMIO_CONFIG              0x100U

#define VIRTIO_MAGIC                    0x74726976U

/* VirtIO Device IDs */
#define VIRTIO_ID_NET                   1U
#define VIRTIO_ID_BLOCK                 2U
#define VIRTIO_ID_CONSOLE               3U
#define VIRTIO_ID_GPU                   16U
#define VIRTIO_ID_INPUT                 18U
#define VIRTIO_ID_SOUND                 25U

/* Device Status bits */
#define VIRTIO_STATUS_ACKNOWLEDGE       1U
#define VIRTIO_STATUS_DRIVER            2U
#define VIRTIO_STATUS_DRIVER_OK         4U
#define VIRTIO_STATUS_FEATURES_OK       8U
#define VIRTIO_STATUS_FAILED            128U

/* Virtqueue descriptor flags */
#define VIRTQ_DESC_F_NEXT               1U
#define VIRTQ_DESC_F_WRITE              2U

/* Common feature bit: VirtIO 1.0 */
#define VIRTIO_F_VERSION_1              (1ULL << 32)

typedef struct PACKED {
    uint64_t addr;
    uint32_t len;
    uint16_t flags;
    uint16_t next;
} virtq_desc_t;

typedef struct PACKED {
    uint16_t flags;
    uint16_t idx;
    uint16_t ring[];
} virtq_avail_t;

typedef struct PACKED {
    uint32_t id;
    uint32_t len;
} virtq_used_elem_t;

typedef struct PACKED {
    uint16_t flags;
    uint16_t idx;
    virtq_used_elem_t ring[];
} virtq_used_t;

#define VIRTQ_MAX_SIZE 128U

typedef struct {
    uintptr_t      base;
    uint32_t       queue_idx;
    uint16_t       num;
    virtq_desc_t  *desc;
    virtq_avail_t *avail;
    virtq_used_t  *used;
    uintptr_t      desc_pa;
    uintptr_t      avail_pa;
    uintptr_t      used_pa;
    uint16_t       last_used_idx;
    uint16_t       free_head;
    uint16_t       num_free;
    spinlock_t     lock;
} virtq_t;

typedef struct {
    uintptr_t base;
    uint32_t  irq;
    uint32_t  device_id;
    uint32_t  slot;
} virtio_dev_t;

typedef struct {
    uintptr_t pa;
    uint32_t  len;
    bool      device_write; /* true = device writes to buffer */
} virtq_buf_t;

void virtio_scan_devices(void);
int  virtio_find_device(uint32_t device_id, int index, virtio_dev_t *out);
int  virtio_init_device(virtio_dev_t *dev, uint64_t wanted_features, uint64_t *out_features);
void virtio_driver_ok(virtio_dev_t *dev);
void virtio_ack_irq(virtio_dev_t *dev);
void virtio_register_irq(virtio_dev_t *dev, irq_handler_t fn, void *ctx);

int  virtq_init(virtio_dev_t *dev, uint32_t queue_idx, uint16_t req_size, virtq_t *vq);
int  virtq_submit(virtq_t *vq, const virtq_buf_t *bufs, int nbufs);
bool virtq_pop_used(virtq_t *vq, uint16_t *out_head, uint32_t *out_len);
void virtq_free_chain(virtq_t *vq, uint16_t head);
int  virtq_exec_sync(virtq_t *vq, const virtq_buf_t *bufs, int nbufs, uint32_t *out_len);

/* VirtIO-Blk driver */
int      virtio_blk_init(void);
bool     virtio_blk_ready(void);
uint64_t virtio_blk_capacity_sectors(void);
int      virtio_blk_read(uint64_t sector, uint32_t count, void *buf);
int      virtio_blk_write(uint64_t sector, uint32_t count, const void *buf);
int      virtio_blk_flush(void);

#endif /* RANAOS_VIRTIO_H */
