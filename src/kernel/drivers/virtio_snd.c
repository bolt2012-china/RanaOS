#include "audio.h"
#include "virtio.h"
#include "kernel.h"

/* VirtIO-Sound 1.2 specification constants */
#define VIRTIO_SND_R_PCM_INFO       0x0100U
#define VIRTIO_SND_R_PCM_SET_PARAMS 0x0101U
#define VIRTIO_SND_R_PCM_PREPARE    0x0102U
#define VIRTIO_SND_R_PCM_RELEASE    0x0103U
#define VIRTIO_SND_R_PCM_START      0x0104U
#define VIRTIO_SND_R_PCM_STOP       0x0105U

#define VIRTIO_SND_S_OK             0x8000U

#define VIRTIO_SND_PCM_FMT_S16      5U
#define VIRTIO_SND_PCM_RATE_48000   7U

#define SND_TX_SLOTS                8U

typedef struct PACKED {
    uint32_t code;
} vsnd_hdr_t;

typedef struct PACKED {
    uint32_t code;
    uint32_t stream_id;
} vsnd_pcm_hdr_t;

typedef struct PACKED {
    uint32_t code;
    uint32_t stream_id;
    uint32_t buffer_bytes;
    uint32_t period_bytes;
    uint32_t features;
    uint8_t  channels;
    uint8_t  format;
    uint8_t  rate;
    uint8_t  padding;
} vsnd_pcm_set_params_t;

typedef struct PACKED {
    uint32_t stream_id;
} vsnd_pcm_xfer_t;

typedef struct PACKED {
    uint32_t status;
    uint32_t latency_bytes;
} vsnd_pcm_status_t;

typedef struct {
    vsnd_pcm_xfer_t   hdr;
    vsnd_pcm_status_t status;
    uint8_t          *pcm_va;
    uintptr_t         pcm_pa;
    bool              in_flight;
    uint16_t          head_desc;
} snd_tx_slot_t;

static virtio_dev_t  g_snd_dev;
static virtq_t       g_snd_ctrlq;
static virtq_t       g_snd_eventq;
static virtq_t       g_snd_txq;
static bool          g_snd_ready = false;
static uint8_t      *g_ctrl_page = NULL;
static snd_tx_slot_t *g_tx_meta = NULL;
static volatile uint64_t g_frames_sent = 0;
#define SND_STALL_LOG_US 200000ULL

static uint64_t g_tx_underruns = 0;
static uint64_t g_underrun_log_ms = 0;
static uint64_t g_tx_stalls = 0;
static uint64_t g_stall_log_ms = 0;
static uint64_t g_last_submit_us = 0;

static void snd_irq_cb(uint32_t intid UNUSED, void *ctx UNUSED) {
    virtio_ack_irq(&g_snd_dev);
}

static int snd_ctrl_cmd(const void *req, uint32_t req_len) {
    uint8_t *tx = g_ctrl_page;
    uint8_t *rx = g_ctrl_page + 2048;
    memcpy(tx, req, req_len);
    memset(rx, 0, sizeof(vsnd_hdr_t));

    virtq_buf_t bufs[2];
    bufs[0].pa = VA_TO_PA(tx);
    bufs[0].len = req_len;
    bufs[0].device_write = false;
    bufs[1].pa = VA_TO_PA(rx);
    bufs[1].len = sizeof(vsnd_hdr_t);
    bufs[1].device_write = true;

    int rc = virtq_exec_sync(&g_snd_ctrlq, bufs, 2, NULL);
    if (rc != 0) return -1;
    vsnd_hdr_t *resp = (vsnd_hdr_t *)rx;
    return (resp->code == VIRTIO_SND_S_OK) ? 0 : -2;
}

static void snd_reclaim_tx(void) {
    uint16_t head = 0;
    uint32_t len = 0;
    while (virtq_pop_used(&g_snd_txq, &head, &len)) {
        virtq_free_chain(&g_snd_txq, head);
        for (uint32_t i = 0; i < SND_TX_SLOTS; i++) {
            if (g_tx_meta[i].in_flight && g_tx_meta[i].head_desc == head) {
                g_tx_meta[i].in_flight = false;
                break;
            }
        }
    }
}

int virtio_snd_init(void) {
    if (virtio_find_device(VIRTIO_ID_SOUND, 0, &g_snd_dev) != 0) {
        kprintf("[SND]  No virtio-sound device found\n");
        return -1;
    }

    uint64_t feats = 0;
    if (virtio_init_device(&g_snd_dev, 0, &feats) != 0) return -1;

    /* VirtIO-Sound queues: 0=controlq, 1=eventq, 2=txq */
    if (virtq_init(&g_snd_dev, 0, 16, &g_snd_ctrlq) != 0) return -1;
    if (virtq_init(&g_snd_dev, 1, 16, &g_snd_eventq) != 0) return -1;
    if (virtq_init(&g_snd_dev, 2, 64, &g_snd_txq) != 0) return -1;

    uintptr_t ctrl_pa = pmm_alloc_page();
    uintptr_t meta_pa = pmm_alloc_page();
    if (!ctrl_pa || !meta_pa) return -1;
    g_ctrl_page = (uint8_t *)PA_TO_VA(ctrl_pa);
    g_tx_meta   = (snd_tx_slot_t *)PA_TO_VA(meta_pa);

    for (uint32_t i = 0; i < SND_TX_SLOTS; i++) {
        uintptr_t p = pmm_alloc_page(); /* 4096 B == AUDIO_PERIOD_BYTES */
        if (!p) return -1;
        g_tx_meta[i].pcm_pa = p;
        g_tx_meta[i].pcm_va = (uint8_t *)PA_TO_VA(p);
        g_tx_meta[i].in_flight = false;
        g_tx_meta[i].hdr.stream_id = 0;
    }

    virtio_register_irq(&g_snd_dev, snd_irq_cb, NULL);
    virtio_driver_ok(&g_snd_dev);

    /* Configure stream 0: 48000 Hz, Stereo, S16LE, 32 KB buffer, 4 KB period */
    vsnd_pcm_set_params_t sp;
    memset(&sp, 0, sizeof(sp));
    sp.code = VIRTIO_SND_R_PCM_SET_PARAMS;
    sp.stream_id = 0;
    sp.buffer_bytes = AUDIO_PERIOD_BYTES * SND_TX_SLOTS;
    sp.period_bytes = AUDIO_PERIOD_BYTES;
    sp.features = 0;
    sp.channels = AUDIO_CHANNELS;
    sp.format = VIRTIO_SND_PCM_FMT_S16;
    sp.rate = VIRTIO_SND_PCM_RATE_48000;
    if (snd_ctrl_cmd(&sp, sizeof(sp)) != 0) {
        kprintf("[SND]  PCM_SET_PARAMS failed\n");
        return -1;
    }

    vsnd_pcm_hdr_t cmd = { VIRTIO_SND_R_PCM_PREPARE, 0 };
    if (snd_ctrl_cmd(&cmd, sizeof(cmd)) != 0) {
        kprintf("[SND]  PCM_PREPARE failed\n");
        return -1;
    }

    cmd.code = VIRTIO_SND_R_PCM_START;
    if (snd_ctrl_cmd(&cmd, sizeof(cmd)) != 0) {
        kprintf("[SND]  PCM_START failed\n");
        return -1;
    }

    g_snd_ready = true;
    kprintf("[SND]  VirtIO-Sound ready: 48000 Hz Stereo S16LE (%u-slot TX ring)\n", SND_TX_SLOTS);
    return 0;
}

bool virtio_snd_ready(void) {
    return g_snd_ready;
}

int virtio_snd_write_period(const int16_t *pcm_frames, uint32_t frame_count) {
    if (!g_snd_ready || !pcm_frames || frame_count == 0) return -1;
    uint32_t bytes = MIN(frame_count * AUDIO_CHANNELS * (uint32_t)sizeof(int16_t), AUDIO_PERIOD_BYTES);

    /* Block until the device releases a TX slot. Never drop a mixed period on timeout:
     * host audio servers (e.g. WSLg over RDP) drain in bursts, and a discarded period is an audible skip. */
    int slot = -1;
    uint32_t in_flight = 0;
    uint64_t wait_t0 = time_us();
    while (slot < 0) {
        snd_reclaim_tx();
        in_flight = 0;
        for (uint32_t i = 0; i < SND_TX_SLOTS; i++) {
            if (g_tx_meta[i].in_flight) {
                in_flight++;
            } else if (slot < 0) {
                slot = (int)i;
            }
        }
        if (slot < 0) sched_sleep_ms(2);
    }

    uint64_t now_us = time_us();
    uint64_t now_ms = now_us / 1000ULL;
    /* Slots still queued after a long wait: the device, not the guest, held the periods */
    if (in_flight > 0 && now_us - wait_t0 > SND_STALL_LOG_US) {
        g_tx_stalls++;
        if (now_ms - g_stall_log_ms >= 1000ULL) {
            g_stall_log_ms = now_ms;
            kprintf("[SND]  TX device stall #%llu: no period released for %llu us (host side)\n",
                    (unsigned long long)g_tx_stalls, (unsigned long long)(now_us - wait_t0));
        }
    }
    /* Nothing left queued at submit time means the device ran dry before the guest delivered */
    if (in_flight == 0 && g_frames_sent > 0) {
        g_tx_underruns++;
        if (now_ms - g_underrun_log_ms >= 1000ULL) {
            g_underrun_log_ms = now_ms;
            kprintf("[SND]  TX underrun #%llu (gap since last period %llu us)\n",
                    (unsigned long long)g_tx_underruns,
                    (unsigned long long)(g_last_submit_us ? now_us - g_last_submit_us : 0));
        }
    }

    snd_tx_slot_t *s = &g_tx_meta[slot];
    memcpy(s->pcm_va, pcm_frames, bytes);
    if (bytes < AUDIO_PERIOD_BYTES) {
        memset(s->pcm_va + bytes, 0, AUDIO_PERIOD_BYTES - bytes);
    }
    s->hdr.stream_id = 0;
    s->status.status = 0;
    s->status.latency_bytes = 0;

    virtq_buf_t bufs[3];
    bufs[0].pa = VA_TO_PA(&s->hdr);
    bufs[0].len = sizeof(vsnd_pcm_xfer_t);
    bufs[0].device_write = false;

    bufs[1].pa = s->pcm_pa;
    bufs[1].len = AUDIO_PERIOD_BYTES;
    bufs[1].device_write = false;

    bufs[2].pa = VA_TO_PA(&s->status);
    bufs[2].len = sizeof(vsnd_pcm_status_t);
    bufs[2].device_write = true;

    int head = virtq_submit(&g_snd_txq, bufs, 3);
    if (head < 0) return -3;

    s->head_desc = (uint16_t)head;
    s->in_flight = true;
    g_frames_sent += frame_count;
    g_last_submit_us = time_us();
    return 0;
}

uint64_t virtio_snd_frames_sent(void) {
    return g_frames_sent;
}

uint64_t virtio_snd_underruns(void) {
    return g_tx_underruns;
}
