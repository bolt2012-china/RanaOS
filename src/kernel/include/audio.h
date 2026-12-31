#ifndef RANAOS_AUDIO_H
#define RANAOS_AUDIO_H

#include "types.h"

#define AUDIO_SAMPLE_RATE   48000U
#define AUDIO_CHANNELS      2U
#define AUDIO_PERIOD_FRAMES 1024U
#define AUDIO_PERIOD_BYTES  (AUDIO_PERIOD_FRAMES * AUDIO_CHANNELS * sizeof(int16_t)) /* 4096 B */

/* VirtIO-Sound PCM stream driver */
int      virtio_snd_init(void);
bool     virtio_snd_ready(void);
int      virtio_snd_write_period(const int16_t *pcm_frames, uint32_t frame_count);
uint64_t virtio_snd_frames_sent(void);
uint64_t virtio_snd_underruns(void);

/* Real-time Software Audio Mixer & Independent BGM Player (Core 2) */
typedef struct {
    char     track_name[64];
    int      track_idx;
    int      track_count;
    bool     playing;
    bool     muted;
    int      bgm_vol;       /* 0..100 */
    int      gba_vol;       /* 0..100 */
    uint32_t pos_frames;
    uint32_t total_frames;
    uint64_t mixed_periods;
    uint64_t non_silent_periods;
} audio_status_t;

/* Dedicated per-game BGM playlists */
typedef enum {
    BGM_PLAYLIST_ALL      = 0,
    BGM_PLAYLIST_BREAKOUT = 1, /* 02_starlight_run.wav, 03_matcha_breeze.wav, 04_neon_arcade.wav */
    BGM_PLAYLIST_PET      = 2, /* 01_haruhikage.wav */
} bgm_playlist_t;

void audio_init(void);
void audio_start_task(void);
int  audio_load_track(const char *fs_path);
int  audio_scan_tracks(void);
int  audio_set_playlist(bgm_playlist_t playlist);
bgm_playlist_t audio_get_playlist(void);
int  audio_get_playlist_track_name(int idx, char *buf, size_t len);
void audio_bgm_play(void);
void audio_bgm_pause(void);
void audio_bgm_toggle(void);
int  audio_bgm_next_track(void);
void audio_set_bgm_vol(int vol);
void audio_set_gba_vol(int vol);
void audio_set_mute(bool muted);
void audio_get_status(audio_status_t *out);
void audio_clear_gba_ring(void);

/* Channel 2: One-shot voice SFX (dr_mp3) with BGM auto-ducking & LipSync envelope (0..1000) */
int      audio_play_sfx(const char *fs_path);
void     audio_stop_sfx(void);
uint32_t audio_get_sfx_level(void);

/* Called by GBA emulator (Core 1) to push stereo S16LE samples at src_rate */
void audio_push_gba_samples(const int16_t *stereo_samples, uint32_t frame_count, uint32_t src_rate);

#endif /* RANAOS_AUDIO_H */
