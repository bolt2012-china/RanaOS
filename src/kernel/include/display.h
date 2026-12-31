#ifndef RANAOS_DISPLAY_H
#define RANAOS_DISPLAY_H

#include "types.h"

#define FB_WIDTH   800U
#define FB_HEIGHT  600U

/* VirtIO-GPU 2D driver */
int       virtio_gpu_init(void);
bool      virtio_gpu_ready(void);
uint32_t *virtio_gpu_framebuffer(void);
void      virtio_gpu_flush(uint32_t x, uint32_t y, uint32_t w, uint32_t h);
void      virtio_gpu_flush_all(void);
uint64_t  virtio_gpu_flush_count(void);

/* Separate RanaOS Game / App Modes */
typedef enum {
    APP_LAUNCHER = 0, /* Home Game Selector */
    APP_BREAKOUT = 1, /* Game 1: GBA Breakout (Javreak-Out) + multi-track BGM */
    APP_RANAPET  = 2, /* Game 2: Virtual / Real Robot Cat + 01_haruhikage.wav */
} rana_app_mode_t;

/* 8x16 bitmap font & UI compositor */
void ui_init(void);
void ui_set_mode(rana_app_mode_t mode);
rana_app_mode_t ui_get_mode(void);
void ui_draw_rect(uint32_t *fb, uint32_t x, uint32_t y, uint32_t w, uint32_t h, uint32_t color);
void ui_draw_box(uint32_t *fb, uint32_t x, uint32_t y, uint32_t w, uint32_t h, uint32_t color);
void ui_draw_char(uint32_t *fb, uint32_t x, uint32_t y, char c, uint32_t fg, uint32_t bg);
void ui_draw_text(uint32_t *fb, uint32_t x, uint32_t y, const char *s, uint32_t fg, uint32_t bg);
void ui_present_gba_frame(const uint32_t *src240x160);
void ui_render_hud(void);
void ui_set_toast(const char *msg, uint64_t duration_ms);
void ui_start_compositor_task(void);

#endif /* RANAOS_DISPLAY_H */
