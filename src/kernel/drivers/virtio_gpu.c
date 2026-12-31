#include "display.h"
#include "virtio.h"
#include "kernel.h"

/* VirtIO-GPU 2D command constants (VirtIO 1.2 spec) */
#define VIRTIO_GPU_CMD_GET_DISPLAY_INFO         0x0100U
#define VIRTIO_GPU_CMD_RESOURCE_CREATE_2D       0x0101U
#define VIRTIO_GPU_CMD_RESOURCE_UNREF           0x0102U
#define VIRTIO_GPU_CMD_SET_SCANOUT              0x0103U
#define VIRTIO_GPU_CMD_RESOURCE_FLUSH           0x0104U
#define VIRTIO_GPU_CMD_TRANSFER_TO_HOST_2D      0x0105U
#define VIRTIO_GPU_CMD_RESOURCE_ATTACH_BACKING  0x0106U

#define VIRTIO_GPU_RESP_OK_NODATA               0x1100U
#define VIRTIO_GPU_FORMAT_B8G8R8X8_UNORM        2U

typedef struct PACKED {
    uint32_t type;
    uint32_t flags;
    uint64_t fence_id;
    uint32_t ctx_id;
    uint32_t padding;
} vgpu_ctrl_hdr_t;

typedef struct PACKED {
    uint32_t x, y, width, height;
} vgpu_rect_t;

typedef struct PACKED {
    vgpu_ctrl_hdr_t hdr;
    uint32_t resource_id;
    uint32_t format;
    uint32_t width;
    uint32_t height;
} vgpu_res_create_2d_t;

typedef struct PACKED {
    uint64_t addr;
    uint32_t length;
    uint32_t padding;
} vgpu_mem_entry_t;

typedef struct PACKED {
    vgpu_ctrl_hdr_t  hdr;
    uint32_t         resource_id;
    uint32_t         nr_entries;
    vgpu_mem_entry_t entry;
} vgpu_attach_backing_t;

typedef struct PACKED {
    vgpu_ctrl_hdr_t hdr;
    vgpu_rect_t     r;
    uint32_t        scanout_id;
    uint32_t        resource_id;
} vgpu_set_scanout_t;

typedef struct PACKED {
    vgpu_ctrl_hdr_t hdr;
    vgpu_rect_t     r;
    uint64_t        offset;
    uint32_t        resource_id;
    uint32_t        padding;
} vgpu_transfer_2d_t;

typedef struct PACKED {
    vgpu_ctrl_hdr_t hdr;
    vgpu_rect_t     r;
    uint32_t        resource_id;
    uint32_t        padding;
} vgpu_res_flush_t;

static virtio_dev_t g_gpu_dev;
static virtq_t      g_gpu_ctrlq;
static bool         g_gpu_ready = false;
static uint32_t    *g_fb = NULL;
static uintptr_t    g_fb_pa = 0;
static uint8_t     *g_cmd_page = NULL;
static mutex_t      g_gpu_mutex;
static volatile uint64_t g_flush_count = 0;

static void gpu_irq_cb(uint32_t intid UNUSED, void *ctx UNUSED) {
    virtio_ack_irq(&g_gpu_dev);
}

static int gpu_send_cmd(const void *req, uint32_t req_len, vgpu_ctrl_hdr_t *resp) {
    uint8_t *tx = g_cmd_page;
    uint8_t *rx = g_cmd_page + 2048;
    memcpy(tx, req, req_len);
    memset(rx, 0, sizeof(vgpu_ctrl_hdr_t));

    virtq_buf_t bufs[2];
    bufs[0].pa = VA_TO_PA(tx);
    bufs[0].len = req_len;
    bufs[0].device_write = false;
    bufs[1].pa = VA_TO_PA(rx);
    bufs[1].len = sizeof(vgpu_ctrl_hdr_t);
    bufs[1].device_write = true;

    int rc = virtq_exec_sync(&g_gpu_ctrlq, bufs, 2, NULL);
    if (rc != 0) return -1;
    if (resp) memcpy(resp, rx, sizeof(vgpu_ctrl_hdr_t));
    vgpu_ctrl_hdr_t *r = (vgpu_ctrl_hdr_t *)rx;
    return (r->type == VIRTIO_GPU_RESP_OK_NODATA) ? 0 : -2;
}

int virtio_gpu_init(void) {
    mutex_init(&g_gpu_mutex);

    size_t fb_bytes = (size_t)FB_WIDTH * FB_HEIGHT * 4U;
    size_t fb_pages = (fb_bytes + PAGE_SIZE - 1) / PAGE_SIZE;
    g_fb_pa = pmm_alloc_pages(fb_pages);
    if (!g_fb_pa) return -1;
    g_fb = (uint32_t *)PA_TO_VA(g_fb_pa);

    if (virtio_find_device(VIRTIO_ID_GPU, 0, &g_gpu_dev) != 0) {
        kprintf("[GPU]  No virtio-gpu device found (software framebuffer only)\n");
        return -1;
    }

    uint64_t feats = 0;
    if (virtio_init_device(&g_gpu_dev, 0, &feats) != 0) return -1;
    if (virtq_init(&g_gpu_dev, 0, 64, &g_gpu_ctrlq) != 0) return -1;

    uintptr_t cmd_pa = pmm_alloc_page();
    if (!cmd_pa) return -1;
    g_cmd_page = (uint8_t *)PA_TO_VA(cmd_pa);

    virtio_register_irq(&g_gpu_dev, gpu_irq_cb, NULL);
    virtio_driver_ok(&g_gpu_dev);

    /* 1. Create 2D resource id=1 (800x600 B8G8R8X8) */
    vgpu_res_create_2d_t c2d;
    memset(&c2d, 0, sizeof(c2d));
    c2d.hdr.type = VIRTIO_GPU_CMD_RESOURCE_CREATE_2D;
    c2d.resource_id = 1;
    c2d.format = VIRTIO_GPU_FORMAT_B8G8R8X8_UNORM;
    c2d.width = FB_WIDTH;
    c2d.height = FB_HEIGHT;
    if (gpu_send_cmd(&c2d, sizeof(c2d), NULL) != 0) {
        kprintf("[GPU]  RESOURCE_CREATE_2D failed\n");
        return -1;
    }

    /* 2. Attach contiguous RAM framebuffer backing */
    vgpu_attach_backing_t ab;
    memset(&ab, 0, sizeof(ab));
    ab.hdr.type = VIRTIO_GPU_CMD_RESOURCE_ATTACH_BACKING;
    ab.resource_id = 1;
    ab.nr_entries = 1;
    ab.entry.addr = g_fb_pa;
    ab.entry.length = (uint32_t)fb_bytes;
    if (gpu_send_cmd(&ab, sizeof(ab), NULL) != 0) {
        kprintf("[GPU]  RESOURCE_ATTACH_BACKING failed\n");
        return -1;
    }

    /* 3. Bind resource 1 to scanout 0 */
    vgpu_set_scanout_t ss;
    memset(&ss, 0, sizeof(ss));
    ss.hdr.type = VIRTIO_GPU_CMD_SET_SCANOUT;
    ss.r.width = FB_WIDTH;
    ss.r.height = FB_HEIGHT;
    ss.scanout_id = 0;
    ss.resource_id = 1;
    if (gpu_send_cmd(&ss, sizeof(ss), NULL) != 0) {
        kprintf("[GPU]  SET_SCANOUT failed\n");
        return -1;
    }

    g_gpu_ready = true;
    kprintf("[GPU]  VirtIO-GPU ready: %ux%u XRGB8888 (fb_pa=0x%lx)\n",
            FB_WIDTH, FB_HEIGHT, (unsigned long)g_fb_pa);
    return 0;
}

bool virtio_gpu_ready(void) {
    return g_gpu_ready;
}

uint32_t *virtio_gpu_framebuffer(void) {
    return g_fb;
}

void virtio_gpu_flush(uint32_t x, uint32_t y, uint32_t w, uint32_t h) {
    if (!g_gpu_ready || w == 0 || h == 0) return;
    if (x >= FB_WIDTH || y >= FB_HEIGHT) return;
    if (x + w > FB_WIDTH) w = FB_WIDTH - x;
    if (y + h > FB_HEIGHT) h = FB_HEIGHT - y;

    mutex_lock(&g_gpu_mutex);

    vgpu_transfer_2d_t t2d;
    memset(&t2d, 0, sizeof(t2d));
    t2d.hdr.type = VIRTIO_GPU_CMD_TRANSFER_TO_HOST_2D;
    t2d.r.x = x;
    t2d.r.y = y;
    t2d.r.width = w;
    t2d.r.height = h;
    t2d.offset = ((uint64_t)y * FB_WIDTH + x) * 4ULL;
    t2d.resource_id = 1;
    gpu_send_cmd(&t2d, sizeof(t2d), NULL);

    vgpu_res_flush_t fl;
    memset(&fl, 0, sizeof(fl));
    fl.hdr.type = VIRTIO_GPU_CMD_RESOURCE_FLUSH;
    fl.r.x = x;
    fl.r.y = y;
    fl.r.width = w;
    fl.r.height = h;
    fl.resource_id = 1;
    gpu_send_cmd(&fl, sizeof(fl), NULL);

    g_flush_count++;
    mutex_unlock(&g_gpu_mutex);
}

void virtio_gpu_flush_all(void) {
    virtio_gpu_flush(0, 0, FB_WIDTH, FB_HEIGHT);
}

uint64_t virtio_gpu_flush_count(void) {
    return g_flush_count;
}
