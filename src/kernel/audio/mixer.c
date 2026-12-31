#include "audio.h"
#include "fs.h"
#include "kernel.h"
#define __KERNEL__
#include "syscall.h"

/* Configure dr_mp3 for freestanding kernel environment */
#define DR_MP3_IMPLEMENTATION
#define DR_MP3_NO_STDIO
#define DR_MP3_NO_SIMD
#define DRMP3_MALLOC(sz)         kmalloc(sz)
#define DRMP3_REALLOC(p, sz)     krealloc((p), (sz))
#define DRMP3_FREE(p)            kfree(p)
#define DRMP3_COPY_MEMORY(d,s,n) memcpy((d), (s), (n))
#define DRMP3_ZERO_MEMORY(p, n)  memset((p), 0, (n))
#define DRMP3_ASSERT(x)          do { (void)(x); } while (0)
#include "../../../third_party/dr_mp3/dr_mp3.h"

#define MAX_TRACKS        16
#define GBA_RING_FRAMES   16384U /* Power of 2, ~340 ms stereo ring buffer */

typedef struct {
    char path[SFS_MAX_PATH];
} track_entry_t;

/* Channel 0: Decoded 48kHz Stereo S16LE Independent BGM buffer */
static int16_t      *g_bgm_pcm = NULL;
static uint32_t      g_bgm_total_frames = 0;
static uint32_t      g_bgm_pos_frames = 0;
static char          g_bgm_name[64] = "(none)";
static track_entry_t g_all_tracks[MAX_TRACKS];
static int           g_all_track_count = 0;
static int           g_pl_indices[MAX_TRACKS];
static int           g_pl_count = 0;
static int           g_pl_pos = -1;
static bgm_playlist_t g_playlist = BGM_PLAYLIST_ALL;

static volatile bool g_playing = false;
static volatile bool g_muted = false;
static volatile int  g_bgm_vol = 75; /* 0..100 */
static volatile int  g_gba_vol = 55; /* 0..100 */
static volatile uint64_t g_mixed_periods = 0;
static volatile uint64_t g_non_silent_periods = 0;
/* Spinlock, not a sleeping mutex: the RT mixer must never wait for a lower-priority holder to be rescheduled */
static spinlock_t    g_bgm_lock = SPINLOCK_INIT;

/* Channel 1: Lock-free SPSC ring buffer for GBA emulator stereo 48kHz audio */
static int16_t           g_gba_ring[GBA_RING_FRAMES * 2U];
static volatile uint32_t g_gba_w = 0;
static volatile uint32_t g_gba_r = 0;
static volatile uint32_t g_gba_reset_pending = 0;
static volatile uint32_t g_gba_reset_target = 0;
static uint32_t          g_gba_phase_fp = 0; /* 16.16 fixed-point resampler phase */

/* Channel 2: One-shot Voice SFX cache + live playback state (Core 2 multi-track mix + LipSync) */
#define MAX_SFX_CACHE  4
typedef struct {
    char     path[SFS_MAX_PATH];
    int16_t *pcm;
    uint32_t frames;
} sfx_cache_entry_t;

static sfx_cache_entry_t g_sfx_cache[MAX_SFX_CACHE];
static int               g_sfx_cache_count = 0;
static const int16_t    *g_sfx_cur_pcm = NULL;
static uint32_t          g_sfx_cur_frames = 0;
static uint32_t          g_sfx_cur_pos = 0;
static volatile bool     g_sfx_playing = false;
static volatile uint32_t g_sfx_level = 0; /* Smoothed 0..1000 voice amplitude for Live2D LipSync */

static inline int16_t clamp_s16(int32_t x) {
    if (x > 32767) return 32767;
    if (x < -32768) return -32768;
    return (int16_t)x;
}

static uint16_t rd_le16(const uint8_t *p) {
    return (uint16_t)p[0] | ((uint16_t)p[1] << 8);
}

static uint32_t rd_le32(const uint8_t *p) {
    return (uint32_t)p[0] | ((uint32_t)p[1] << 8) |
           ((uint32_t)p[2] << 16) | ((uint32_t)p[3] << 24);
}

/* Linearly resample arbitrary mono/stereo S16LE buffer to 48000 Hz stereo S16LE */
static int16_t *resample_to_48k_stereo(const int16_t *src, uint32_t src_frames,
                                       uint32_t src_rate, uint32_t src_ch,
                                       uint32_t *out_frames) {
    if (!src || src_frames == 0 || src_rate == 0 || (src_ch != 1 && src_ch != 2)) return NULL;

    uint64_t dst_frames64 = ((uint64_t)src_frames * AUDIO_SAMPLE_RATE) / src_rate;
    if (dst_frames64 == 0) return NULL;
    if (dst_frames64 > AUDIO_SAMPLE_RATE * 300ULL) dst_frames64 = AUDIO_SAMPLE_RATE * 300ULL;
    uint32_t dst_frames = (uint32_t)dst_frames64;

    int16_t *dst = (int16_t *)kmalloc((size_t)dst_frames * 2U * sizeof(int16_t));
    if (!dst) return NULL;

    if (src_rate == AUDIO_SAMPLE_RATE && src_ch == 2) {
        memcpy(dst, src, (size_t)dst_frames * 2U * sizeof(int16_t));
        *out_frames = dst_frames;
        return dst;
    }

    for (uint32_t i = 0; i < dst_frames; i++) {
        uint64_t pos_fp = ((uint64_t)i * src_rate << 16) / AUDIO_SAMPLE_RATE;
        uint32_t idx0 = (uint32_t)(pos_fp >> 16);
        uint32_t frac = (uint32_t)(pos_fp & 0xFFFFU);
        if (idx0 >= src_frames) idx0 = src_frames - 1;
        uint32_t idx1 = (idx0 + 1 < src_frames) ? (idx0 + 1) : idx0;

        int32_t l0 = src[idx0 * src_ch];
        int32_t r0 = (src_ch == 2) ? src[idx0 * 2 + 1] : l0;
        int32_t l1 = src[idx1 * src_ch];
        int32_t r1 = (src_ch == 2) ? src[idx1 * 2 + 1] : l1;

        dst[i * 2 + 0] = (int16_t)(l0 + (((l1 - l0) * (int32_t)frac) >> 16));
        dst[i * 2 + 1] = (int16_t)(r0 + (((r1 - r0) * (int32_t)frac) >> 16));
    }

    *out_frames = dst_frames;
    return dst;
}

static int decode_wav(const uint8_t *raw, uint32_t len, int16_t **out_pcm, uint32_t *out_frames) {
    if (len < 44 || memcmp(raw, "RIFF", 4) != 0 || memcmp(raw + 8, "WAVE", 4) != 0) {
        return -1;
    }
    uint16_t fmt_tag = 0, channels = 0, bits = 0;
    uint32_t sample_rate = 0;
    const uint8_t *pcm_ptr = NULL;
    uint32_t pcm_bytes = 0;

    uint32_t off = 12;
    while (off + 8 <= len) {
        uint32_t csize = rd_le32(raw + off + 4);
        if (off + 8 + csize > len) csize = len - (off + 8);
        if (memcmp(raw + off, "fmt ", 4) == 0 && csize >= 16) {
            fmt_tag     = rd_le16(raw + off + 8);
            channels    = rd_le16(raw + off + 10);
            sample_rate = rd_le32(raw + off + 12);
            bits        = rd_le16(raw + off + 22);
        } else if (memcmp(raw + off, "data", 4) == 0) {
            pcm_ptr = raw + off + 8;
            pcm_bytes = csize;
            break;
        }
        off += 8 + ALIGN_UP(csize, 2);
    }

    if (!pcm_ptr || fmt_tag != 1 || bits != 16 || (channels != 1 && channels != 2) || sample_rate == 0) {
        return -2;
    }

    uint32_t src_frames = pcm_bytes / (channels * 2U);
    int16_t *pcm = resample_to_48k_stereo((const int16_t *)pcm_ptr, src_frames,
                                          sample_rate, channels, out_frames);
    if (!pcm) return -3;
    *out_pcm = pcm;
    return 0;
}

static int decode_mp3(const uint8_t *raw, uint32_t len, int16_t **out_pcm, uint32_t *out_frames) {
    /* Allocate drmp3 state (~15 KB) and read chunk on heap to keep kernel stack usage tiny */
    drmp3 *mp3 = (drmp3 *)kmalloc(sizeof(drmp3));
    int16_t *chunk = (int16_t *)kmalloc(1024U * 2U * sizeof(int16_t));
    if (!mp3 || !chunk) {
        if (chunk) kfree(chunk);
        if (mp3) kfree(mp3);
        return -1;
    }

    if (!drmp3_init_memory(mp3, raw, len, NULL)) {
        kfree(chunk);
        kfree(mp3);
        return -1;
    }

    uint32_t ch = mp3->channels;
    uint32_t sr = mp3->sampleRate;
    if ((ch != 1 && ch != 2) || sr == 0) {
        drmp3_uninit(mp3);
        kfree(chunk);
        kfree(mp3);
        return -1;
    }

    uint32_t cap = 4096U;
    uint32_t total = 0;
    int16_t *decoded = (int16_t *)kmalloc((size_t)cap * ch * sizeof(int16_t));
    if (!decoded) {
        drmp3_uninit(mp3);
        kfree(chunk);
        kfree(mp3);
        return -2;
    }

    for (;;) {
        drmp3_uint64 got = drmp3_read_pcm_frames_s16(mp3, 1024U, chunk);
        if (got == 0) break;
        if (total + (uint32_t)got > cap) {
            uint32_t ncap = cap * 2U;
            while (ncap < total + (uint32_t)got) ncap *= 2U;
            int16_t *nb = (int16_t *)krealloc(decoded, (size_t)ncap * ch * sizeof(int16_t));
            if (!nb) {
                kfree(decoded);
                drmp3_uninit(mp3);
                kfree(chunk);
                kfree(mp3);
                return -2;
            }
            decoded = nb;
            cap = ncap;
        }
        memcpy(decoded + (size_t)total * ch, chunk, (size_t)got * ch * sizeof(int16_t));
        total += (uint32_t)got;
        if (got < 1024U) break;
    }

    drmp3_uninit(mp3);
    kfree(chunk);
    kfree(mp3);

    if (total == 0) {
        kfree(decoded);
        return -1;
    }

    int16_t *pcm = resample_to_48k_stereo(decoded, total, sr, ch, out_frames);
    kfree(decoded);
    if (!pcm) return -2;
    *out_pcm = pcm;
    return 0;
}

int audio_load_track(const char *fs_path) {
    if (!fs_path || !fs_is_mounted()) return -1;
    uint8_t *raw = NULL;
    uint32_t len = 0;
    if (fs_read_all(fs_path, &raw, &len) != FS_OK || len < 16) {
        if (raw) kfree(raw);
        return -2;
    }

    int16_t *pcm = NULL;
    uint32_t frames = 0;
    int rc = -1;
    if (len >= 12 && memcmp(raw, "RIFF", 4) == 0) {
        rc = decode_wav(raw, len, &pcm, &frames);
    } else {
        rc = decode_mp3(raw, len, &pcm, &frames);
    }
    kfree(raw);

    if (rc != 0 || !pcm || frames == 0) {
        kprintf("[AUD]  Failed to decode track %s (rc=%d)\n", fs_path, rc);
        return -3;
    }

    uint64_t flags = spin_lock_irqsave(&g_bgm_lock);
    int16_t *old_pcm = g_bgm_pcm;
    g_bgm_pcm = pcm;
    g_bgm_total_frames = frames;
    g_bgm_pos_frames = 0;
    const char *base = strrchr(fs_path, '/');
    strncpy(g_bgm_name, base ? base + 1 : fs_path, sizeof(g_bgm_name) - 1);
    g_bgm_name[sizeof(g_bgm_name) - 1] = '\0';
    spin_unlock_irqrestore(&g_bgm_lock, flags);
    if (old_pcm) kfree(old_pcm);

    kprintf("[AUD]  Loaded BGM '%s': %u frames (%.1u s @ 48kHz)\n",
            g_bgm_name, frames, frames / AUDIO_SAMPLE_RATE);
    return 0;
}

static bool is_pet_track(const char *path) {
    if (!path) return false;
    return (strstr(path, "haruhikage") != NULL) || (strstr(path, "pet_") != NULL);
}

static void scan_music_cb(const char *path, uint32_t size UNUSED, void *ctx UNUSED) {
    if (g_all_track_count >= MAX_TRACKS) return;
    if (strncmp(path, "/music/", 7) != 0) return;
    strncpy(g_all_tracks[g_all_track_count].path, path, SFS_MAX_PATH - 1);
    g_all_tracks[g_all_track_count].path[SFS_MAX_PATH - 1] = '\0';
    g_all_track_count++;
}

static void sort_all_tracks(void) {
    for (int i = 0; i < g_all_track_count; i++) {
        for (int j = i + 1; j < g_all_track_count; j++) {
            if (strcmp(g_all_tracks[j].path, g_all_tracks[i].path) < 0) {
                track_entry_t tmp = g_all_tracks[i];
                g_all_tracks[i] = g_all_tracks[j];
                g_all_tracks[j] = tmp;
            }
        }
    }
}

static void rebuild_playlist(bgm_playlist_t pl) {
    g_playlist = pl;
    g_pl_count = 0;
    g_pl_pos = -1;
    for (int i = 0; i < g_all_track_count; i++) {
        bool pet = is_pet_track(g_all_tracks[i].path);
        if (pl == BGM_PLAYLIST_ALL ||
            (pl == BGM_PLAYLIST_PET && pet) ||
            (pl == BGM_PLAYLIST_BREAKOUT && !pet)) {
            g_pl_indices[g_pl_count++] = i;
        }
    }
    /* Fallback to all tracks if filtered playlist is empty */
    if (g_pl_count == 0) {
        for (int i = 0; i < g_all_track_count; i++) {
            g_pl_indices[g_pl_count++] = i;
        }
    }
}

int audio_scan_tracks(void) {
    g_all_track_count = 0;
    g_pl_count = 0;
    g_pl_pos = -1;
    if (!fs_is_mounted()) return 0;
    fs_list(scan_music_cb, NULL);
    sort_all_tracks();
    rebuild_playlist(BGM_PLAYLIST_ALL);
    if (g_pl_count > 0) {
        g_pl_pos = 0;
        if (audio_load_track(g_all_tracks[g_pl_indices[0]].path) == 0) {
            g_playing = true;
        }
    }
    return g_all_track_count;
}

int audio_set_playlist(bgm_playlist_t playlist) {
    if (g_all_track_count <= 0) return -1;
    rebuild_playlist(playlist);
    if (g_pl_count <= 0) return -1;
    g_pl_pos = 0;
    int rc = audio_load_track(g_all_tracks[g_pl_indices[0]].path);
    if (rc == 0) g_playing = true;
    return rc;
}

bgm_playlist_t audio_get_playlist(void) {
    return g_playlist;
}

int audio_get_playlist_track_name(int idx, char *buf, size_t len) {
    if (!buf || len == 0 || idx < 0 || idx >= g_pl_count) return -1;
    const char *path = g_all_tracks[g_pl_indices[idx]].path;
    const char *base = strrchr(path, '/');
    strncpy(buf, base ? base + 1 : path, len - 1);
    buf[len - 1] = '\0';
    return 0;
}

void audio_clear_gba_ring(void) {
    /* Producer-side (Core 1) request: never write consumer pointer g_gba_r directly;
     * Core 2 applies the target atomically before reading to preserve strict SPSC ownership. */
    uint32_t w = __atomic_load_n(&g_gba_w, __ATOMIC_RELAXED);
    g_gba_phase_fp = 0;
    __atomic_store_n(&g_gba_reset_target, w, __ATOMIC_RELAXED);
    __atomic_store_n(&g_gba_reset_pending, 1U, __ATOMIC_RELEASE);
}

void audio_push_gba_samples(const int16_t *stereo_samples, uint32_t frame_count, uint32_t src_rate) {
    if (!stereo_samples || frame_count == 0 || src_rate == 0) return;
    uint32_t step_fp = (uint32_t)(((uint64_t)src_rate << 16) / AUDIO_SAMPLE_RATE);
    uint32_t w = __atomic_load_n(&g_gba_w, __ATOMIC_RELAXED);
    uint32_t r = __atomic_load_n(&g_gba_r, __ATOMIC_ACQUIRE);

    uint32_t pos_fp = g_gba_phase_fp;
    uint32_t limit_fp = frame_count << 16;

    while (pos_fp < limit_fp) {
        if ((w - r) >= GBA_RING_FRAMES - 1U) {
            break; /* Ring full; drop excess smoothly */
        }
        uint32_t idx = pos_fp >> 16;
        uint32_t slot = (w & (GBA_RING_FRAMES - 1U)) * 2U;
        g_gba_ring[slot + 0] = stereo_samples[idx * 2 + 0];
        g_gba_ring[slot + 1] = stereo_samples[idx * 2 + 1];
        w++;
        pos_fp += step_fp;
    }

    g_gba_phase_fp = (pos_fp >= limit_fp) ? (pos_fp - limit_fp) : 0;
    __atomic_store_n(&g_gba_w, w, __ATOMIC_RELEASE);
}

static void audio_mixer_loop(void *arg UNUSED) {
    int16_t mix_buf[AUDIO_PERIOD_FRAMES * 2U];
    kprintf("[AUD]  Real-time mixer running on Core %u (48kHz stereo S16LE)\n", cpu_id());

    for (;;) {
        memset(mix_buf, 0, sizeof(mix_buf));

        bool muted = g_muted;
        int bvol = muted ? 0 : g_bgm_vol;
        int gvol = muted ? 0 : g_gba_vol;
        bool has_energy = false;

        /* Channel 0: Independent Background Music. Paused (position held) while a Voice SFX
         * is speaking, so the track resumes exactly where it stopped. */
        uint64_t lk = spin_lock_irqsave(&g_bgm_lock);
        bool sfx_active = g_sfx_playing && g_sfx_cur_pcm && (g_sfx_cur_pos < g_sfx_cur_frames);
        if (!sfx_active && g_playing && g_bgm_pcm && g_bgm_total_frames > 0 && bvol > 0) {
            for (uint32_t i = 0; i < AUDIO_PERIOD_FRAMES; i++) {
                uint32_t p = g_bgm_pos_frames;
                int32_t l = ((int32_t)g_bgm_pcm[p * 2 + 0] * bvol) / 100;
                int32_t r = ((int32_t)g_bgm_pcm[p * 2 + 1] * bvol) / 100;
                mix_buf[i * 2 + 0] = (int16_t)l;
                mix_buf[i * 2 + 1] = (int16_t)r;
                if (l > 64 || l < -64) has_energy = true;
                g_bgm_pos_frames++;
                if (g_bgm_pos_frames >= g_bgm_total_frames) {
                    g_bgm_pos_frames = 0; /* Seamless loop */
                }
            }
        }

        /* Channel 2: One-shot Voice SFX + Real-Time LipSync Amplitude Envelope (0..1000) */
        if (sfx_active && !muted) {
            uint64_t env_sum = 0;
            uint32_t env_cnt = 0;
            for (uint32_t i = 0; i < AUDIO_PERIOD_FRAMES && g_sfx_cur_pos < g_sfx_cur_frames; i++) {
                uint32_t p = g_sfx_cur_pos++;
                int32_t sl = ((int32_t)g_sfx_cur_pcm[p * 2 + 0] * 115) / 100;
                int32_t sr = ((int32_t)g_sfx_cur_pcm[p * 2 + 1] * 115) / 100;
                mix_buf[i * 2 + 0] = clamp_s16((int32_t)mix_buf[i * 2 + 0] + sl);
                mix_buf[i * 2 + 1] = clamp_s16((int32_t)mix_buf[i * 2 + 1] + sr);
                int32_t mag = sl < 0 ? -sl : sl;
                env_sum += (uint64_t)mag;
                env_cnt++;
                if (mag > 64) has_energy = true;
            }
            if (env_cnt > 0) {
                uint32_t avg = (uint32_t)(env_sum / env_cnt);
                /* Map speech avg amplitude (~0..7500) to 0..1000 LipSync level */
                uint32_t lvl = (avg * 1000U) / 7000U;
                if (lvl > 1000U) lvl = 1000U;
                g_sfx_level = lvl;
            }
            if (g_sfx_cur_pos >= g_sfx_cur_frames) {
                g_sfx_playing = false;
                g_sfx_level = 0;
            }
        } else {
            g_sfx_level = 0;
        }
        spin_unlock_irqrestore(&g_bgm_lock, lk);

        /* Channel 1: GBA Emulator Audio Stream (Core 2 is sole writer of g_gba_r) */
        uint32_t r = __atomic_load_n(&g_gba_r, __ATOMIC_RELAXED);
        if (__atomic_exchange_n(&g_gba_reset_pending, 0U, __ATOMIC_ACQ_REL) != 0U) {
            r = __atomic_load_n(&g_gba_reset_target, __ATOMIC_ACQUIRE);
            __atomic_store_n(&g_gba_r, r, __ATOMIC_RELEASE);
        }
        uint32_t w = __atomic_load_n(&g_gba_w, __ATOMIC_ACQUIRE);
        uint32_t avail = w - r;
        uint32_t take = MIN(avail, AUDIO_PERIOD_FRAMES);
        for (uint32_t i = 0; i < take; i++) {
            uint32_t slot = (r & (GBA_RING_FRAMES - 1U)) * 2U;
            int32_t gl = ((int32_t)g_gba_ring[slot + 0] * gvol) / 100;
            int32_t gr = ((int32_t)g_gba_ring[slot + 1] * gvol) / 100;
            mix_buf[i * 2 + 0] = clamp_s16((int32_t)mix_buf[i * 2 + 0] + gl);
            mix_buf[i * 2 + 1] = clamp_s16((int32_t)mix_buf[i * 2 + 1] + gr);
            if (gl > 64 || gl < -64) has_energy = true;
            r++;
        }
        __atomic_store_n(&g_gba_r, r, __ATOMIC_RELEASE);

        uint64_t mix_t0 = time_us();
        if (virtio_snd_ready()) {
            virtio_snd_write_period(mix_buf, AUDIO_PERIOD_FRAMES);
        } else {
            /* Pace at ~21 ms per 1024-frame period if no sound hardware */
            sched_sleep_ms(21);
        }
        uint64_t mix_dt = time_us() - mix_t0;
        /* 1024 frames @ 48kHz = 21333 us budget; >35ms indicates deadline miss */
        sched_record_audio_period(mix_dt, mix_dt > 35000ULL);

        g_mixed_periods++;
        if (has_energy) g_non_silent_periods++;
    }
}

void audio_init(void) {
    g_bgm_pcm = NULL;
    g_bgm_total_frames = 0;
    g_bgm_pos_frames = 0;
    g_playing = false;
    g_muted = false;
    g_bgm_vol = 75;
    g_gba_vol = 55;
    g_mixed_periods = 0;
    g_non_silent_periods = 0;
    g_gba_w = 0;
    g_gba_r = 0;
    g_gba_reset_pending = 0;
    g_gba_reset_target = 0;
    g_gba_phase_fp = 0;
    g_sfx_cache_count = 0;
    g_sfx_cur_pcm = NULL;
    g_sfx_cur_frames = 0;
    g_sfx_cur_pos = 0;
    g_sfx_playing = false;
    g_sfx_level = 0;
}

int audio_play_sfx(const char *fs_path) {
    if (!fs_path || !fs_is_mounted()) return -1;

    /* Fast path: already decoded & cached in RAM (0 ms latency!) */
    uint64_t flags = spin_lock_irqsave(&g_bgm_lock);
    for (int i = 0; i < g_sfx_cache_count; i++) {
        if (strcmp(g_sfx_cache[i].path, fs_path) == 0) {
            g_sfx_cur_pcm = g_sfx_cache[i].pcm;
            g_sfx_cur_frames = g_sfx_cache[i].frames;
            g_sfx_cur_pos = 0;
            g_sfx_playing = true;
            spin_unlock_irqrestore(&g_bgm_lock, flags);
            return 0;
        }
    }
    spin_unlock_irqrestore(&g_bgm_lock, flags);

    uint8_t *raw = NULL;
    uint32_t len = 0;
    if (fs_read_all(fs_path, &raw, &len) != FS_OK || len < 16) {
        if (raw) kfree(raw);
        return -2;
    }

    int16_t *pcm = NULL;
    uint32_t frames = 0;
    int rc = (len >= 12 && memcmp(raw, "RIFF", 4) == 0)
           ? decode_wav(raw, len, &pcm, &frames)
           : decode_mp3(raw, len, &pcm, &frames);
    kfree(raw);
    if (rc != 0 || !pcm || frames == 0) return -3;

    bool cached = false;
    flags = spin_lock_irqsave(&g_bgm_lock);
    if (g_sfx_cache_count < MAX_SFX_CACHE) {
        int idx = g_sfx_cache_count++;
        strncpy(g_sfx_cache[idx].path, fs_path, SFS_MAX_PATH - 1);
        g_sfx_cache[idx].path[SFS_MAX_PATH - 1] = '\0';
        g_sfx_cache[idx].pcm = pcm;
        g_sfx_cache[idx].frames = frames;
        g_sfx_cur_pcm = pcm;
        g_sfx_cur_frames = frames;
        g_sfx_cur_pos = 0;
        g_sfx_playing = true;
        cached = true;
    }
    spin_unlock_irqrestore(&g_bgm_lock, flags);
    if (!cached) kfree(pcm);

    kprintf("[AUD]  Cached Voice SFX '%s': %u frames @ 48kHz\n", fs_path, frames);
    return 0;
}

void audio_stop_sfx(void) {
    uint64_t flags = spin_lock_irqsave(&g_bgm_lock);
    g_sfx_playing = false;
    g_sfx_cur_pos = 0;
    g_sfx_level = 0;
    spin_unlock_irqrestore(&g_bgm_lock, flags);
}

uint32_t audio_get_sfx_level(void) {
    return g_sfx_level;
}

void audio_start_task(void) {
    task_create_kernel("audio_mixer", audio_mixer_loop, NULL, 1, (1U << CORE_AUDIO));
}

void audio_bgm_play(void)  { g_playing = true; }
void audio_bgm_pause(void) { g_playing = false; }
void audio_bgm_toggle(void){ g_playing = !g_playing; }

int audio_bgm_next_track(void) {
    if (g_pl_count <= 0) return -1;
    g_pl_pos = (g_pl_pos + 1) % g_pl_count;
    int rc = audio_load_track(g_all_tracks[g_pl_indices[g_pl_pos]].path);
    if (rc == 0) g_playing = true;
    return rc;
}

void audio_set_bgm_vol(int vol) {
    if (vol < 0) vol = 0;
    if (vol > 100) vol = 100;
    g_bgm_vol = vol;
}

void audio_set_gba_vol(int vol) {
    if (vol < 0) vol = 0;
    if (vol > 100) vol = 100;
    g_gba_vol = vol;
}

void audio_set_mute(bool muted) {
    g_muted = muted;
}

void audio_get_status(audio_status_t *out) {
    if (!out) return;
    uint64_t flags = spin_lock_irqsave(&g_bgm_lock);
    strncpy(out->track_name, g_bgm_name, sizeof(out->track_name) - 1);
    out->track_name[sizeof(out->track_name) - 1] = '\0';
    out->track_idx = g_pl_pos;
    out->track_count = g_pl_count;
    out->playing = g_playing;
    out->muted = g_muted;
    out->bgm_vol = g_bgm_vol;
    out->gba_vol = g_gba_vol;
    out->pos_frames = g_bgm_pos_frames;
    out->total_frames = g_bgm_total_frames;
    out->mixed_periods = g_mixed_periods;
    out->non_silent_periods = g_non_silent_periods;
    spin_unlock_irqrestore(&g_bgm_lock, flags);
}

int64_t audio_syscall_ctl(uint64_t cmd, uint64_t a1, uint64_t a2) {
    switch (cmd) {
    case AUDIO_CMD_PLAY:   audio_bgm_play(); return 0;
    case AUDIO_CMD_PAUSE:  audio_bgm_pause(); return 0;
    case AUDIO_CMD_TOGGLE: audio_bgm_toggle(); return 0;
    case AUDIO_CMD_NEXT:   return audio_bgm_next_track();
    case AUDIO_CMD_SET_VOL:
        if ((int64_t)a1 < 0 || a1 > 100) return E_INVAL;
        audio_set_bgm_vol((int)a1);
        return 0;
    case AUDIO_CMD_MUTE:
        audio_set_mute(a1 != 0);
        return 0;
    case AUDIO_CMD_STATUS: {
        audio_status_t st;
        audio_get_status(&st);
        if (a1 && a2) {
            snprintf((char *)(uintptr_t)a1, (size_t)a2,
                     "BGM='%s' state=%s vol=%d%% mute=%d pos=%us/%us periods=%llu",
                     st.track_name, st.playing ? "PLAY" : "PAUSE",
                     st.bgm_vol, st.muted ? 1 : 0,
                     st.pos_frames / AUDIO_SAMPLE_RATE,
                     st.total_frames / AUDIO_SAMPLE_RATE,
                     st.mixed_periods);
        }
        return 0;
    }
    default:
        return E_INVAL;
    }
}
