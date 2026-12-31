#include "display.h"
#include "audio.h"
#include "input.h"
#include "kernel.h"
#include "gpu_sched.h"
#include "ranapet.h"
#include "ranalink.h"
#include "rana_oled_faces.h"
#define __KERNEL__
#include "syscall.h"

/* Weak hooks filled in by GBA & RanaPet subsystems */
__attribute__((weak)) uint32_t gba_get_fps(void) { return 0; }
__attribute__((weak)) const char *gba_get_rom_name(void) { return "(no ROM)"; }
__attribute__((weak)) int gba_save_state_slot(void) { return -1; }
__attribute__((weak)) int gba_load_state_slot(void) { return -1; }
__attribute__((weak)) void gba_reset(void) {}
__attribute__((weak)) void gba_set_paused(bool paused) { (void)paused; }
__attribute__((weak)) bool gba_is_paused(void) { return false; }

__attribute__((weak)) void ranapet_get_hud_info(char *mode_buf, size_t mlen,
                                                char *action_buf, size_t alen,
                                                uint32_t *tx_cnt, uint32_t *ack_cnt) {
    if (mode_buf && mlen) strncpy(mode_buf, "Local", mlen - 1);
    if (action_buf && alen) strncpy(action_buf, "STAND", alen - 1);
    if (tx_cnt) *tx_cnt = 0;
    if (ack_cnt) *ack_cnt = 0;
}
__attribute__((weak)) int ranapet_exec_action(uint8_t cmd_byte, const char *label) {
    (void)cmd_byte; (void)label;
    return -1;
}

/* Color palette (XRGB8888) */
#define COL_BG         0x0010141EU
#define COL_PANEL      0x001A2130U
#define COL_CARD       0x001D2638U
#define COL_CARD_HI    0x0024324AU
#define COL_BORDER     0x00334466U
#define COL_ACCENT     0x004CC9F0U
#define COL_GREEN      0x0052D681U
#define COL_YELLOW     0x00F9C74FU
#define COL_PINK       0x00F72585U
#define COL_ORANGE     0x00FF9F1CU
#define COL_TEXT       0x00EAEFF5U
#define COL_DIM        0x008A99B0U
#define COL_DARK       0x000B0F18U

/* Left primary viewport: 480x320 */
#define VIEW_X         20U
#define VIEW_Y         64U
#define VIEW_W         480U
#define VIEW_H         320U

static uint32_t      g_gba_shadow[240 * 160];
static volatile bool g_gba_dirty = false;
static spinlock_t    g_gba_fb_lock = SPINLOCK_INIT;

static char          g_toast[64] = "";
static uint64_t      g_toast_until_ms = 0;

static volatile rana_app_mode_t g_mode = APP_LAUNCHER;
static volatile bool g_mode_dirty = true;
static int           g_launcher_sel = 0; /* 0 = Breakout, 1 = RanaPet Live2D */

/* RanaPet Live2D action state (for Game 2 viewport) */
static int           g_cat_state = 0;      /* 0=STAND, 1=FWD, 2=BACK, 3=GREET */
static uint64_t      g_cat_action_until = 0;

void ui_set_toast(const char *msg, uint64_t duration_ms) {
    if (!msg) return;
    strncpy(g_toast, msg, sizeof(g_toast) - 1);
    g_toast[sizeof(g_toast) - 1] = '\0';
    g_toast_until_ms = time_ms() + duration_ms;
}

void ui_present_gba_frame(const uint32_t *src240x160) {
    if (!src240x160) return;
    uint64_t flags = spin_lock_irqsave(&g_gba_fb_lock);
    memcpy(g_gba_shadow, src240x160, sizeof(g_gba_shadow));
    g_gba_dirty = true;
    spin_unlock_irqrestore(&g_gba_fb_lock, flags);
}

static void enter_game_mode(rana_app_mode_t mode, bool switch_audio) {
    g_mode = mode;
    g_mode_dirty = true;

    if (mode == APP_BREAKOUT) {
        gba_set_paused(false);
        if (switch_audio) {
            audio_set_playlist(BGM_PLAYLIST_BREAKOUT);
            audio_status_t st;
            audio_get_status(&st);
            char msg[64];
            snprintf(msg, sizeof(msg), "Breakout BGM: %.38s", st.track_name);
            ui_set_toast(msg, 2200);
        }
    } else if (mode == APP_RANAPET) {
        gba_set_paused(true);
        if (switch_audio) {
            audio_set_playlist(BGM_PLAYLIST_PET);
            audio_status_t st;
            audio_get_status(&st);
            char msg[64];
            snprintf(msg, sizeof(msg), "RanaPet BGM: %.38s", st.track_name);
            ui_set_toast(msg, 2200);
        }
    } else {
        gba_set_paused(true);
        if (switch_audio) {
            audio_bgm_pause();
        }
    }
}

void ui_set_mode(rana_app_mode_t mode) {
    /* Used by main.c during boot; keep audio untouched for automated tests */
    g_mode = mode;
    g_mode_dirty = true;
}

rana_app_mode_t ui_get_mode(void) {
    return g_mode;
}

static void blit_gba_2x(uint32_t *fb) {
    if (!fb) return;
    uint64_t flags = spin_lock_irqsave(&g_gba_fb_lock);
    for (uint32_t y = 0; y < 160; y++) {
        const uint32_t *src = g_gba_shadow + y * 240U;
        uint32_t *dst0 = fb + (VIEW_Y + y * 2U) * FB_WIDTH + VIEW_X;
        uint32_t *dst1 = fb + (VIEW_Y + y * 2U + 1U) * FB_WIDTH + VIEW_X;
        for (uint32_t x = 0; x < 240; x++) {
            uint32_t px = src[x];
            dst0[x * 2 + 0] = px;
            dst0[x * 2 + 1] = px;
            dst1[x * 2 + 0] = px;
            dst1[x * 2 + 1] = px;
        }
    }
    g_gba_dirty = false;
    spin_unlock_irqrestore(&g_gba_fb_lock, flags);
}

static void draw_bar(uint32_t *fb, uint32_t x, uint32_t y, uint32_t w, uint32_t h,
                     uint32_t pct, uint32_t fill_col) {
    if (pct > 100) pct = 100;
    ui_draw_rect(fb, x, y, w, h, 0x000D1119U);
    uint32_t fw = (w * pct) / 100U;
    if (fw > 0) ui_draw_rect(fb, x, y, fw, h, fill_col);
    ui_draw_box(fb, x, y, w, h, COL_BORDER);
}

/* Draw SMP panel shared by both Game 1 and Game 2 right HUD */
static void render_smp_panel(uint32_t *fb, uint32_t rx, uint32_t rw, bool show_gba_fps) {
    char line[64];
    ui_draw_rect(fb, rx, 62, rw, 156, COL_PANEL);
    ui_draw_box(fb, rx, 62, rw, 156, COL_BORDER);
    ui_draw_text(fb, rx + 12, 72, "SYSTEM / SMP (4 CORES)", COL_ACCENT, COL_PANEL);

    uint32_t loads[MAX_CPUS];
    sched_get_cpu_loads(loads);
    static const char *roles[MAX_CPUS] = { "C0 SYS", "C1 GBA", "C2 AUD", "C3 USR" };
    for (uint32_t c = 0; c < MAX_CPUS; c++) {
        snprintf(line, sizeof(line), "%s %3u%%", roles[c], loads[c]);
        ui_draw_text(fb, rx + 12, 96 + c * 22, line, COL_TEXT, COL_PANEL);
        draw_bar(fb, rx + 112, 99 + c * 22, 134, 10, loads[c],
                 c == CORE_GBA ? COL_PINK : (c == CORE_AUDIO ? COL_GREEN : COL_ACCENT));
    }
    if (show_gba_fps) {
        snprintf(line, sizeof(line), "GBA:%2uFPS RAM:%zuMB",
                 gba_get_fps(), (pmm_free_page_count() * PAGE_SIZE) >> 20);
    } else {
        snprintf(line, sizeof(line), "GBA:PAUSED RAM:%zuMB",
                 (pmm_free_page_count() * PAGE_SIZE) >> 20);
    }
    ui_draw_text(fb, rx + 12, 188, line, COL_YELLOW, COL_PANEL);
}

/* Draw BGM Mixer panel on right HUD */
static void render_bgm_panel(uint32_t *fb, uint32_t rx, uint32_t rw, const char *title) {
    char line[64];
    audio_status_t ast;
    audio_get_status(&ast);

    ui_draw_rect(fb, rx, 230, rw, 162, COL_PANEL);
    ui_draw_box(fb, rx, 230, rw, 162, COL_BORDER);
    ui_draw_text(fb, rx + 12, 240, title, COL_GREEN, COL_PANEL);
    ui_draw_text(fb, rx + 194, 240,
                 ast.muted ? "[MUTE]" : (ast.playing ? "[PLAY]" : "[PAUS]"),
                 ast.muted ? COL_PINK : (ast.playing ? COL_GREEN : COL_YELLOW), COL_PANEL);

    snprintf(line, sizeof(line), "%.28s", ast.track_name);
    ui_draw_text(fb, rx + 12, 266, line, COL_TEXT, COL_PANEL);

    uint32_t pct = (ast.total_frames > 0)
                 ? (uint32_t)(((uint64_t)ast.pos_frames * 100ULL) / ast.total_frames)
                 : 0;
    draw_bar(fb, rx + 12, 292, rw - 24, 12, pct, COL_GREEN);

    snprintf(line, sizeof(line), "Time %02u:%02u/%02u:%02u (%d/%d)",
             (ast.pos_frames / AUDIO_SAMPLE_RATE) / 60U,
             (ast.pos_frames / AUDIO_SAMPLE_RATE) % 60U,
             (ast.total_frames / AUDIO_SAMPLE_RATE) / 60U,
             (ast.total_frames / AUDIO_SAMPLE_RATE) % 60U,
             ast.track_idx + 1, ast.track_count);
    ui_draw_text(fb, rx + 12, 314, line, COL_DIM, COL_PANEL);

    snprintf(line, sizeof(line), "BGM Vol: %3d%%  SFX: %3d%%", ast.bgm_vol, ast.gba_vol);
    ui_draw_text(fb, rx + 12, 340, line, COL_TEXT, COL_PANEL);
    draw_bar(fb, rx + 12, 364, rw - 24, 10, (uint32_t)ast.bgm_vol, COL_ACCENT);
}

/* =========================================================================
 * SCREEN 0: HOME GAME LAUNCHER (Select Game 1 Breakout or Game 2 RanaPet Live2D)
 * ========================================================================= */
static void draw_breakout_icon(uint32_t *fb, uint32_t x, uint32_t y) {
    ui_draw_rect(fb, x, y, 160, 88, COL_DARK);
    ui_draw_box(fb, x, y, 160, 88, COL_ACCENT);
    /* 3 rows of colorful bricks */
    static const uint32_t row_cols[3] = { COL_PINK, COL_YELLOW, COL_GREEN };
    for (uint32_t r = 0; r < 3; r++) {
        for (uint32_t c = 0; c < 5; c++) {
            ui_draw_rect(fb, x + 10 + c * 29, y + 10 + r * 13, 24, 9, row_cols[r]);
        }
    }
    /* Ball & Paddle */
    ui_draw_rect(fb, x + 84, y + 54, 7, 7, COL_TEXT);
    ui_draw_rect(fb, x + 56, y + 74, 48, 7, COL_ACCENT);
}

/* RanaPet hardware & SH1106 OLED colors (launcher icon) */
#define COL_SHELL_HI   0x00F4F7FBU  /* 3D-printed white shell top/front */
#define COL_SHELL_MID  0x00D8E0EBU  /* 3D-printed white shell bevel */
#define COL_SHELL_SHD  0x008A98ACU  /* 3D-printed white shell shadow */
#define COL_SG90_BLUE  0x001D54C8U  /* Classic blue SG90 servo body */
#define COL_SG90_HI    0x003B82F6U  /* SG90 highlight */
#define COL_OLED_PCB   0x00133466U  /* 1.3" SH1106 blue PCB border */
#define COL_OLED_BG    0x00050B16U  /* OLED dark glass */
#define COL_OLED_CYAN  0x0045E8FFU  /* Authentic ice-blue SH1106 OLED pixels */
#define COL_PIN_GOLD   0x00EAB308U  /* 4-pin gold header pads */

/* Render a 128x64 SH1106 vertical-page OLED bitmap at (ox, oy) */
static void draw_oled_face(uint32_t *fb, uint32_t ox, uint32_t oy,
                           const uint8_t *face, uint32_t fg, uint32_t bg) {
    ui_draw_rect(fb, ox, oy, RANA_OLED_W, RANA_OLED_H, bg);
    for (uint32_t y = 0; y < RANA_OLED_H; y++) {
        uint32_t page_off = (y >> 3) * RANA_OLED_W;
        uint8_t mask = (uint8_t)(1U << (y & 7U));
        uint32_t *row = fb + (oy + y) * FB_WIDTH + ox;
        for (uint32_t x = 0; x < RANA_OLED_W; x++) {
            if (face[page_off + x] & mask) {
                row[x] = fg;
            }
        }
    }
}

/* Draw white 3D-printed cat-ear SH1106 OLED faceplate at top-left (bx, by) (140x82 + 14px ears) */
static void draw_ranapet_head_bezel(uint32_t *fb, uint32_t bx, uint32_t by,
                                    const uint8_t *face) {
    /* Stepped triangular white cat ears on top corners of bezel */
    for (uint32_t r = 0; r < 14; r++) {
        uint32_t w = 6 + r;
        ui_draw_rect(fb, bx + 4, by - 14 + r, w, 1, COL_SHELL_HI);
        ui_draw_rect(fb, bx + 140 - 4 - w, by - 14 + r, w, 1, COL_SHELL_HI);
    }
    for (uint32_t r = 4; r < 12; r++) {
        uint32_t w = r - 2;
        ui_draw_rect(fb, bx + 7, by - 14 + r, w, 1, COL_SHELL_MID);
        ui_draw_rect(fb, bx + 140 - 7 - w, by - 14 + r, w, 1, COL_SHELL_MID);
    }

    /* White 3D-printed outer bezel */
    ui_draw_rect(fb, bx, by, 140, 82, COL_SHELL_HI);
    ui_draw_box(fb,  bx, by, 140, 82, COL_SHELL_SHD);
    /* 1.3" SH1106 blue PCB border + 4 gold pin pads (like sim_dashboard_3d.png) */
    ui_draw_rect(fb, bx + 4, by + 4, 132, 74, COL_OLED_PCB);
    for (uint32_t p = 0; p < 4; p++) {
        ui_draw_rect(fb, bx + 54 + p * 9, by + 6, 5, 4, COL_PIN_GOLD);
    }
    /* Real 128x64 glowing ice-blue OLED face */
    draw_oled_face(fb, bx + 6, by + 12, face, COL_OLED_CYAN, COL_OLED_BG);
}

static void draw_cat_icon(uint32_t *fb, uint32_t x, uint32_t y) {
    ui_draw_rect(fb, x - 4, y - 10, 168, 108, COL_DARK);
    ui_draw_box(fb,  x - 4, y - 10, 168, 108, COL_OLED_CYAN);
    draw_ranapet_head_bezel(fb, x + 10, y + 10, Face_rana_miao);
}

static void render_launcher(uint32_t *fb) {
    ui_draw_rect(fb, 0, 0, FB_WIDTH, FB_HEIGHT, COL_BG);

    /* Top Header */
    ui_draw_rect(fb, 0, 0, FB_WIDTH, 48, COL_PANEL);
    ui_draw_rect(fb, 0, 47, FB_WIDTH, 1, COL_BORDER);
    ui_draw_text(fb, 24, 16, "RanaOS AArch64 SMP", COL_ACCENT, COL_PANEL);
    ui_draw_text(fb, 200, 16, "| Game Launcher  (4-Core SMP + Real-Time Audio)", COL_TEXT, COL_PANEL);

    ui_draw_text(fb, 224, 72, "CHOOSE A GAME TO PLAY", COL_YELLOW, COL_BG);
    ui_draw_text(fb, 152, 94, "Press [1] or [2], or Left/Right + Enter to start", COL_DIM, COL_BG);

    /* Card 1: Breakout (GBA) */
    uint32_t c1_bg  = (g_launcher_sel == 0) ? COL_CARD_HI : COL_CARD;
    uint32_t c1_bdr = (g_launcher_sel == 0) ? COL_ACCENT  : COL_BORDER;
    ui_draw_rect(fb, 32, 130, 356, 368, c1_bg);
    ui_draw_box(fb,  32, 130, 356, 368, c1_bdr);
    if (g_launcher_sel == 0) ui_draw_box(fb, 33, 131, 354, 366, COL_ACCENT);

    ui_draw_text(fb, 54, 148, "[1] BREAKOUT (GBA)", COL_ACCENT, c1_bg);
    draw_breakout_icon(fb, 130, 180);
    ui_draw_text(fb, 54, 286, "ROM : Javreak-Out.gba (mGBA)", COL_TEXT, c1_bg);
    ui_draw_text(fb, 54, 310, "Core: CPU 1 Dedicated", COL_DIM, c1_bg);
    ui_draw_text(fb, 54, 340, "BGM Playlist (Press [N]):", COL_GREEN, c1_bg);
    ui_draw_text(fb, 54, 362, " 1. 02_starlight_run.wav", COL_TEXT, c1_bg);
    ui_draw_text(fb, 54, 382, " 2. 03_matcha_breeze.wav", COL_DIM, c1_bg);
    ui_draw_text(fb, 54, 402, " 3. 04_neon_arcade.wav", COL_DIM, c1_bg);
    ui_draw_rect(fb, 86, 442, 248, 34, (g_launcher_sel == 0) ? COL_ACCENT : COL_BORDER);
    ui_draw_text(fb, 118, 451, "PRESS [1] TO PLAY",
                 (g_launcher_sel == 0) ? COL_DARK : COL_TEXT,
                 (g_launcher_sel == 0) ? COL_ACCENT : COL_BORDER);

    /* Card 2: RanaPet Live2D + real cat */
    uint32_t c2_bg  = (g_launcher_sel == 1) ? COL_CARD_HI : COL_CARD;
    uint32_t c2_bdr = (g_launcher_sel == 1) ? COL_PINK    : COL_BORDER;
    ui_draw_rect(fb, 412, 130, 356, 368, c2_bg);
    ui_draw_box(fb,  412, 130, 356, 368, c2_bdr);
    if (g_launcher_sel == 1) ui_draw_box(fb, 413, 131, 354, 366, COL_PINK);

    ui_draw_text(fb, 434, 148, "[2] RANAPET LIVE2D + CAT", COL_PINK, c2_bg);
    draw_cat_icon(fb, 510, 180);
    ui_draw_text(fb, 434, 286, "App : Interactive Robot Cat", COL_TEXT, c2_bg);
    ui_draw_text(fb, 434, 310, "Link: Real cat / Phone (BLE)", COL_DIM, c2_bg);
    ui_draw_text(fb, 434, 340, "Dedicated BGM (Core 2):", COL_GREEN, c2_bg);
    ui_draw_text(fb, 434, 362, " * 01_haruhikage.wav + SFX", COL_TEXT, c2_bg);
    ui_draw_text(fb, 434, 386, "Live2D: Greet / Lie / Matcha", COL_DIM, c2_bg);
    ui_draw_text(fb, 434, 406, "        Stand (G/D/E/X + BLE)", COL_DIM, c2_bg);
    ui_draw_rect(fb, 466, 442, 248, 34, (g_launcher_sel == 1) ? COL_PINK : COL_BORDER);
    ui_draw_text(fb, 498, 451, "PRESS [2] TO PLAY",
                 COL_TEXT, (g_launcher_sel == 1) ? COL_PINK : COL_BORDER);

    /* Bottom Footer */
    char foot[96];
    snprintf(foot, sizeof(foot),
             "SMP: 4 Cores Online  |  Free RAM: %zu MB  |  UART0 EL0 Shell Active",
             (pmm_free_page_count() * PAGE_SIZE) >> 20);
    ui_draw_rect(fb, 32, 524, 736, 48, COL_PANEL);
    ui_draw_box(fb,  32, 524, 736, 48, COL_BORDER);
    ui_draw_text(fb, 112, 540, foot, COL_TEXT, COL_PANEL);
}

/* =========================================================================
 * SCREEN 1: BREAKOUT GBA GAME (Pure Breakout + 3-Track BGM Switcher)
 * ========================================================================= */
static void render_breakout_chrome(uint32_t *fb) {
    ui_draw_rect(fb, 0, 0, FB_WIDTH, FB_HEIGHT, COL_BG);

    /* Top header banner */
    ui_draw_rect(fb, 0, 0, FB_WIDTH, 40, COL_PANEL);
    ui_draw_rect(fb, 0, 39, FB_WIDTH, 1, COL_BORDER);
    ui_draw_text(fb, 20, 12, "GAME 1: BREAKOUT", COL_ACCENT, COL_PANEL);
    ui_draw_text(fb, 170, 12, "| Javreak-Out.gba   [N] Next BGM  [TAB] Cat  [ESC] Menu", COL_TEXT, COL_PANEL);

    /* GBA viewport border */
    ui_draw_box(fb, VIEW_X - 2, VIEW_Y - 2, VIEW_W + 4, VIEW_H + 4, COL_ACCENT);
    ui_draw_rect(fb, VIEW_X, VIEW_Y, VIEW_W, VIEW_H, COL_DARK);

    /* Bottom Breakout Controls panel (pure Breakout + BGM only) */
    ui_draw_rect(fb, 20, 404, 480, 176, COL_PANEL);
    ui_draw_box(fb,  20, 404, 480, 176, COL_BORDER);
    ui_draw_text(fb, 34, 416, "BREAKOUT CONTROLS", COL_ACCENT, COL_PANEL);
    ui_draw_text(fb, 34, 440, "PLAY  : Arrows/WASD=Move   Z/Space=Launch(A)  X=B", COL_TEXT, COL_PANEL);
    ui_draw_text(fb, 34, 462, "        Enter=Start/Pause  F5=Save  F6=Load  F8=Reset", COL_DIM, COL_PANEL);
    ui_draw_text(fb, 34, 490, "MUSIC : N=Next Song (3 tracks)  P=Pause  [/]=Vol  M=Mute", COL_GREEN, COL_PANEL);
    ui_draw_text(fb, 34, 516, "SWITCH: ESC=Game Launcher   TAB=Switch to RanaPet", COL_YELLOW, COL_PANEL);
}

static void render_breakout_hud(uint32_t *fb) {
    uint32_t rx = 520, rw = 260;
    render_smp_panel(fb, rx, rw, true);
    render_bgm_panel(fb, rx, rw, "BREAKOUT BGM [C2]");

    /* 3. Breakout Playlist Panel (highlights current song; press N to switch) */
    audio_status_t ast;
    audio_get_status(&ast);

    ui_draw_rect(fb, rx, 404, rw, 176, COL_PANEL);
    ui_draw_box(fb,  rx, 404, rw, 176, COL_BORDER);
    ui_draw_text(fb, rx + 12, 416, "PLAYLIST  [N]=NEXT", COL_ACCENT, COL_PANEL);

    char tname[48], line[48];
    int show = ast.track_count < 4 ? ast.track_count : 4;
    for (int i = 0; i < show; i++) {
        if (audio_get_playlist_track_name(i, tname, sizeof(tname)) == 0) {
            bool active = (i == ast.track_idx);
            uint32_t y = 446 + (uint32_t)i * 26U;
            uint32_t row_bg = active ? 0x0021384AU : COL_PANEL;
            ui_draw_rect(fb, rx + 8, y - 3, rw - 16, 22, row_bg);
            snprintf(line, sizeof(line), "%c %d. %.22s", active ? '>' : ' ', i + 1, tname);
            ui_draw_text(fb, rx + 12, y, line, active ? COL_GREEN : COL_DIM, row_bg);
        }
    }
    ui_draw_text(fb, rx + 12, 552, "Press [N] to switch track", COL_YELLOW, COL_PANEL);

    if (g_toast[0] && time_ms() < g_toast_until_ms) {
        ui_draw_rect(fb, 20, 554, 480, 22, 0x00243B55U);
        ui_draw_text(fb, 34, 557, g_toast, COL_YELLOW, 0x00243B55U);
    } else {
        ui_draw_rect(fb, 21, 554, 478, 22, COL_PANEL);
    }
}

/* =========================================================================
 * SCREEN 2: RANAPET LIVE2D + REAL CAT (01_haruhikage.wav)
 * ========================================================================= */
static void render_pet_chrome(uint32_t *fb) {
    ui_draw_rect(fb, 0, 0, FB_WIDTH, FB_HEIGHT, COL_BG);

    /* Top header banner */
    ui_draw_rect(fb, 0, 0, FB_WIDTH, 40, COL_PANEL);
    ui_draw_rect(fb, 0, 39, FB_WIDTH, 1, COL_BORDER);
    ui_draw_text(fb, 20, 12, "GAME 2: RANAPET", COL_PINK, COL_PANEL);
    ui_draw_text(fb, 190, 12, "| RanaPet + 01_haruhikage.wav  [TAB] Breakout  [ESC] Menu", COL_TEXT, COL_PANEL);

    /* Playground border */
    ui_draw_box(fb, VIEW_X - 2, VIEW_Y - 2, VIEW_W + 4, VIEW_H + 4, COL_PINK);

    /* Bottom RanaPet controls panel */
    ui_draw_rect(fb, 20, 404, 480, 176, COL_PANEL);
    ui_draw_box(fb,  20, 404, 480, 176, COL_BORDER);
    ui_draw_text(fb, 34, 416, "RAANA LIVE2D + RANAPET BLE CONTROLS", COL_PINK, COL_PANEL);
    ui_draw_text(fb, 34, 440, "G/Space/F1=Greet(bye_01)  D/S/F2=Lie(angry_01)", COL_TEXT, COL_PANEL);
    ui_draw_text(fb, 34, 464, "E/W/F3=Matcha(smile_02)   X/F4=Stand(kime_01)", COL_GREEN, COL_PANEL);
    ui_draw_text(fb, 34, 492, "BGM   : P=Play/Pause  [/]=Vol  M=Mute  N=Next", COL_TEXT, COL_PANEL);
    ui_draw_text(fb, 34, 518, "SWITCH: ESC=Game Launcher   TAB=Breakout", COL_YELLOW, COL_PANEL);
    if (virtio_serial_port_present(VSER_PORT_LINK)) {
        ui_draw_text(fb, 34, 536, "LINK  : click a button  B=Real cat  H=Phone (BLE)", COL_ACCENT, COL_PANEL);
    }
}

/* One-click link buttons in the RANAPET LINK panel (right column, rx = 520) */
#define LINK_BTN_Y   474U
#define LINK_BTN_H   30U
#define LINK_BTN_W   116U
typedef struct {
    int         transport;
    uint32_t    x;
    const char *label;
} link_button_t;
static const link_button_t g_link_buttons[] = {
    { LINK_T_BLE,   530U, "REAL CAT [B]" },
    { LINK_T_PHONE, 654U, " PHONE [H]"   },
};
#define LINK_BTN_COUNT (sizeof(g_link_buttons) / sizeof(g_link_buttons[0]))

static uint32_t link_state_color(link_state_t st) {
    switch (st) {
    case LINK_CONNECTED:  return COL_GREEN;
    case LINK_SCANNING:
    case LINK_CONNECTING: return COL_YELLOW;
    case LINK_ERROR:      return COL_PINK;
    default:              return COL_DIM;
    }
}

static bool link_transport_busy(const ranalink_status_t *ls, int transport) {
    return ls->transport == transport &&
           (ls->state == LINK_CONNECTED || ls->state == LINK_CONNECTING || ls->state == LINK_SCANNING);
}

static void draw_link_button(uint32_t *fb, const link_button_t *b, const ranalink_status_t *ls) {
    bool offered = ls->agent_online && (ls->transports & (1U << b->transport));
    bool active = link_transport_busy(ls, b->transport);
    uint32_t bg = active ? COL_CARD_HI : COL_CARD;
    uint32_t border = active ? link_state_color(ls->state) : (offered ? COL_ACCENT : COL_BORDER);
    uint32_t fg = offered ? (active ? link_state_color(ls->state) : COL_TEXT) : COL_DIM;
    ui_draw_rect(fb, b->x, LINK_BTN_Y, LINK_BTN_W, LINK_BTN_H, bg);
    ui_draw_box(fb, b->x, LINK_BTN_Y, LINK_BTN_W, LINK_BTN_H, border);
    if (active) ui_draw_box(fb, b->x + 1, LINK_BTN_Y + 1, LINK_BTN_W - 2, LINK_BTN_H - 2, border);
    ui_draw_text(fb, b->x + 6, LINK_BTN_Y + 7, b->label, fg, bg);
}

static void render_link_panel(uint32_t *fb, uint32_t rx, const char *pmode, const char *pact,
                              uint32_t ptx, uint32_t pack, uint32_t l2d_fps) {
    char line[64];
    ranalink_status_t ls;
    ranalink_get_status(&ls);

    ui_draw_text(fb, rx + 12, 412, "RANAPET LINK", COL_PINK, COL_PANEL);
    ui_draw_text(fb, rx + 156, 412, ls.agent_online ? "AGENT  ON" : "NO AGENT",
                 ls.agent_online ? COL_GREEN : COL_PINK, COL_PANEL);
    if (ls.agent_online && ls.transport != LINK_T_NONE) {
        snprintf(line, sizeof(line), "%-5s %-10s", ranalink_transport_name(ls.transport),
                 ranalink_state_name(ls.state));
    } else {
        snprintf(line, sizeof(line), "%-16s", ls.agent_online ? "pick a cat:" : "agent not running");
    }
    ui_draw_text(fb, rx + 12, 432, line, link_state_color(ls.state), COL_PANEL);
    snprintf(line, sizeof(line), "%-30.30s", ls.detail);
    ui_draw_text(fb, rx + 12, 452, line, COL_DIM, COL_PANEL);

    for (uint32_t i = 0; i < LINK_BTN_COUNT; i++) {
        draw_link_button(fb, &g_link_buttons[i], &ls);
    }

    snprintf(line, sizeof(line), "Proto:%-8.8s Act:%-9.9s", pmode, pact);
    ui_draw_text(fb, rx + 12, 514, line, COL_TEXT, COL_PANEL);
    snprintf(line, sizeof(line), "TX=%-4u ACK=%-4u L2D=%2ufps", ptx, pack, l2d_fps);
    ui_draw_text(fb, rx + 12, 536, line, COL_DIM, COL_PANEL);
}

/* The stage belongs to host-rendered Live2D frames; this only fills it until the first frame arrives */
static void render_pet_stage_waiting(uint32_t *fb) {
    ui_draw_rect(fb, VIEW_X, VIEW_Y, VIEW_W, VIEW_H, 0x000B1120U);
    ui_draw_text(fb, VIEW_X + 116, VIEW_Y + 152, "Live2D: waiting for renderer...", COL_DIM, 0x000B1120U);
}

static void update_pet_state(uint64_t now) {
    if (g_cat_state != 0 && now > g_cat_action_until) {
        g_cat_state = 0;
    }
}

static int      g_ui_gpu_ctx = -1;
static uint32_t g_motion_seq = 0;

/* Submit a high-priority (prio=1) PV-GPU Live2D render job carrying motion trigger & Core 2 LipSync */
static void submit_ui_gpu_job(uint32_t app_mode) {
    if (g_ui_gpu_ctx < 0) {
        g_ui_gpu_ctx = gpu_sched_ctx_create(-1, 1, 4);
    }
    if (g_ui_gpu_ctx < 0) return;

    gpu_job_desc_t job;
    memset(&job, 0, sizeof(job));
    job.opcode    = PVGPU_OP_RENDER_CAT;
    job.cost_units = 4;
    job.app_mode  = app_mode;
    job.action_id = (uint32_t)g_cat_state;          /* 0=IDLE, 1=GREET, 2=LIE_DOWN, 3=MATCHA */
    job.face_id   = g_motion_seq;                   /* Monotonic motion trigger counter */
    job.tail_deg  = (int32_t)audio_get_sfx_level(); /* Real-time Core 2 Voice LipSync (0..1000) */

    /* Non-blocking submit: if GPU queue is busy (e.g. FIFO stress test!), compositor stays responsive */
    gpu_sched_submit(-1, g_ui_gpu_ctx, &job, NULL);
}

/* Host-rendered Live2D frames (PV-GPU render target) scanned out into the stage */
static uint64_t g_l2d_last_ms = 0;
static uint64_t g_l2d_fps_t0 = 0;
static uint64_t g_l2d_fps_n0 = 0;
static uint32_t g_l2d_fps = 0;

static bool scanout_live2d_frame(uint32_t *fb) {
    uint32_t w = 0, h = 0, stride = 0;
    const uint32_t *src = gpu_sched_rt_acquire(&w, &h, &stride);
    if (!src) return false;
    w = MIN(w, VIEW_W);
    h = MIN(h, VIEW_H);
    for (uint32_t y = 0; y < h; y++) {
        memcpy(&fb[(VIEW_Y + y) * FB_WIDTH + VIEW_X],
               (const uint8_t *)src + (size_t)y * stride, (size_t)w * 4U);
    }
    gpu_sched_rt_release();
    g_l2d_last_ms = time_ms();
    return true;
}

static bool live2d_scanout_active(uint64_t now) {
    return g_l2d_last_ms != 0 && now - g_l2d_last_ms < 500ULL;
}

static void update_live2d_fps(uint64_t now) {
    if (now - g_l2d_fps_t0 >= 1000ULL) {
        uint64_t n = gpu_sched_rt_frames();
        g_l2d_fps = (uint32_t)(((n - g_l2d_fps_n0) * 1000ULL) / (now - g_l2d_fps_t0));
        g_l2d_fps_n0 = n;
        g_l2d_fps_t0 = now;
    }
}

static void render_pet_toast(uint32_t *fb) {
    if (g_toast[0] && time_ms() < g_toast_until_ms) {
        ui_draw_rect(fb, 20, 554, 480, 22, 0x00243B55U);
        ui_draw_text(fb, 34, 557, g_toast, COL_YELLOW, 0x00243B55U);
    } else {
        ui_draw_rect(fb, 21, 554, 478, 22, COL_PANEL);
    }
}

static void render_pet_hud(uint32_t *fb) {
    char line[64];
    uint32_t rx = 520, rw = 260;

    render_smp_panel(fb, rx, rw, false);
    render_bgm_panel(fb, rx, rw, "CAT BGM [CORE 2]");

    /* 3. RanaPet Link & Protocol Telemetry */
    char pmode[24], pact[24];
    uint32_t ptx = 0, pack = 0;
    memset(pmode, 0, sizeof(pmode));
    memset(pact, 0, sizeof(pact));
    ranapet_get_hud_info(pmode, sizeof(pmode), pact, sizeof(pact), &ptx, &pack);

    ui_draw_rect(fb, rx, 404, rw, 176, COL_PANEL);
    ui_draw_box(fb,  rx, 404, rw, 176, COL_BORDER);
    gpu_sched_stats_t gs;
    gpu_sched_get_stats(&gs);
    if (virtio_serial_port_present(VSER_PORT_LINK)) {
        render_link_panel(fb, rx, pmode, pact, ptx, pack,
                          live2d_scanout_active(time_ms()) ? g_l2d_fps : 0);
        snprintf(line, sizeof(line), "GPU:%s %s J=%llu",
                 gs.policy == PVGPU_POLICY_PRIO ? "PRIO" : "FIFO",
                 gs.hw_online ? "WebGL" : "SW", (unsigned long long)gs.total_completed);
        ui_draw_text(fb, rx + 12, 558, line, gs.hw_online ? COL_GREEN : COL_ACCENT, COL_PANEL);
        render_pet_toast(fb);
        return;
    }
    ui_draw_text(fb, rx + 12, 416, "RANAPET LINK [EXT]", COL_PINK, COL_PANEL);
    snprintf(line, sizeof(line), "Link  : %.18s", pmode);
    ui_draw_text(fb, rx + 12, 444, line, COL_TEXT, COL_PANEL);
    snprintf(line, sizeof(line), "Action: %.18s", pact);
    ui_draw_text(fb, rx + 12, 468, line, COL_GREEN, COL_PANEL);
    if (live2d_scanout_active(time_ms())) {
        snprintf(line, sizeof(line), "TX=%u ACK=%u L2D=%ufps  ", ptx, pack, g_l2d_fps);
    } else {
        snprintf(line, sizeof(line), "TX=%u  ACK=%u            ", ptx, pack);
    }
    ui_draw_text(fb, rx + 12, 492, line, COL_DIM, COL_PANEL);
    snprintf(line, sizeof(line), "GPU:%s %s J=%llu",
             gs.policy == PVGPU_POLICY_PRIO ? "PRIO" : "FIFO",
             gs.hw_online ? "WebGL" : "SW",
             (unsigned long long)gs.total_completed);
    ui_draw_text(fb, rx + 12, 520, line, gs.hw_online ? COL_GREEN : COL_ACCENT, COL_PANEL);
    ui_draw_text(fb, rx + 12, 546, "BGM: 01_haruhikage.wav", COL_YELLOW, COL_PANEL);
    render_pet_toast(fb);
}

/* Trigger a Raana Live2D + RanaPet BLE action + Core 2 Voice SFX */
static void trigger_pet_action(uint8_t cmd_byte, const char *label, int st, const char *sfx_path) {
    g_cat_state = st;
    g_motion_seq++;
    g_cat_action_until = time_ms() + 3200ULL;

    if (sfx_path) {
        audio_play_sfx(sfx_path);
    } else {
        audio_stop_sfx();
    }
    submit_ui_gpu_job((uint32_t)APP_RANAPET);
    ranapet_exec_action(cmd_byte, label);

    char toast[64];
    snprintf(toast, sizeof(toast), "Raana -> %s (BLE 0x%02x)", label, cmd_byte);
    ui_set_toast(toast, 2000);
}

void ui_init(void) {
    if (g_ui_gpu_ctx < 0) {
        g_ui_gpu_ctx = gpu_sched_ctx_create(-1, 1, 4);
    }
    uint32_t *fb = virtio_gpu_framebuffer();
    if (!fb) return;
    render_launcher(fb);
    virtio_gpu_flush_all();
}

void ui_render_hud(void) {
    uint32_t *fb = virtio_gpu_framebuffer();
    if (!fb) return;
    if (g_mode == APP_BREAKOUT) {
        render_breakout_hud(fb);
    } else if (g_mode == APP_RANAPET) {
        render_pet_hud(fb);
    }
}

static const char *link_transport_label(int transport) {
    switch (transport) {
    case LINK_T_BLE:   return "real cat (BLE)";
    case LINK_T_PHONE: return "phone";
    default:           return "?";
    }
}

/* Connect the chosen transport, or disconnect it if it is the one already in use */
static void link_button_pressed(int transport) {
    ranalink_status_t ls;
    ranalink_get_status(&ls);
    char msg[64];
    if (!ls.port_present) return;
    if (!ls.agent_online) {
        ui_set_toast("Link agent not running (start via run_qemu.sh)", 2500);
        return;
    }
    if (link_transport_busy(&ls, transport)) {
        ranalink_disconnect();
        snprintf(msg, sizeof(msg), "Disconnecting %s...", link_transport_label(transport));
        ui_set_toast(msg, 2000);
        return;
    }
    int rc = ranalink_connect(transport);
    if (rc == -3) {
        snprintf(msg, sizeof(msg), "Agent has no %s transport", link_transport_label(transport));
    } else if (rc != 0) {
        snprintf(msg, sizeof(msg), "Link request failed (rc=%d)", rc);
    } else {
        snprintf(msg, sizeof(msg), "Connecting %s...", link_transport_label(transport));
    }
    ui_set_toast(msg, 2500);
}

static void handle_clicks(void) {
    uint32_t x = 0, y = 0;
    while (input_pop_click(&x, &y)) {
        if (g_mode != APP_RANAPET || g_mode_dirty) continue;
        if (y < LINK_BTN_Y || y >= LINK_BTN_Y + LINK_BTN_H) continue;
        for (uint32_t i = 0; i < LINK_BTN_COUNT; i++) {
            if (x >= g_link_buttons[i].x && x < g_link_buttons[i].x + LINK_BTN_W) {
                link_button_pressed(g_link_buttons[i].transport);
            }
        }
    }
}

/* Toast the outcome of a link request once the agent reports it */
static void announce_link_changes(void) {
    static link_state_t last_state = LINK_IDLE;
    static int last_transport = LINK_T_NONE;
    ranalink_status_t ls;
    ranalink_get_status(&ls);
    if (ls.state == last_state && ls.transport == last_transport) return;
    char msg[64];
    if (ls.state == LINK_CONNECTED) {
        snprintf(msg, sizeof(msg), "Connected: %s", link_transport_label(ls.transport));
        ui_set_toast(msg, 3000);
    } else if (ls.state == LINK_ERROR) {
        snprintf(msg, sizeof(msg), "%s: %.40s", ranalink_transport_name(ls.transport), ls.detail);
        ui_set_toast(msg, 4000);
    } else if (ls.state == LINK_IDLE && last_state == LINK_CONNECTED) {
        ui_set_toast("Link disconnected", 2000);
    }
    last_state = ls.state;
    last_transport = ls.transport;
}

static void handle_hotkeys(void) {
    uint16_t code = 0;
    bool pressed = false;
    while (input_pop_event(&code, &pressed)) {
        if (!pressed) continue;

        /* 1. Home Launcher navigation */
        if (g_mode == APP_LAUNCHER) {
            if (code == KEY_1) {
                g_launcher_sel = 0;
                enter_game_mode(APP_BREAKOUT, true);
            } else if (code == KEY_2) {
                g_launcher_sel = 1;
                enter_game_mode(APP_RANAPET, true);
            } else if (code == KEY_LEFT || code == KEY_A) {
                g_launcher_sel = 0;
                g_mode_dirty = true;
            } else if (code == KEY_RIGHT || code == KEY_D) {
                g_launcher_sel = 1;
                g_mode_dirty = true;
            } else if (code == KEY_ENTER || code == KEY_SPACE) {
                enter_game_mode(g_launcher_sel == 0 ? APP_BREAKOUT : APP_RANAPET, true);
            }
            continue;
        }

        /* 2. Global App Switching while inside either game */
        if (code == KEY_ESC) {
            enter_game_mode(APP_LAUNCHER, true);
            continue;
        }
        if (code == KEY_TAB) {
            enter_game_mode(g_mode == APP_BREAKOUT ? APP_RANAPET : APP_BREAKOUT, true);
            continue;
        }

        /* 3. Shared Audio Controls (P / M / [ / ]) */
        if (code == KEY_P) {
            audio_bgm_toggle();
            ui_set_toast("BGM Play/Pause toggled", 1500);
            continue;
        }
        if (code == KEY_M) {
            audio_status_t st;
            audio_get_status(&st);
            audio_set_mute(!st.muted);
            ui_set_toast(st.muted ? "Audio unmuted" : "Audio muted", 1500);
            continue;
        }
        if (code == KEY_LEFTBRACE) {
            audio_status_t st;
            audio_get_status(&st);
            audio_set_bgm_vol(st.bgm_vol - 10);
            continue;
        }
        if (code == KEY_RIGHTBRACE) {
            audio_status_t st;
            audio_get_status(&st);
            audio_set_bgm_vol(st.bgm_vol + 10);
            continue;
        }

        /* 4. Game-Specific Hotkeys (strictly separated!) */
        if (g_mode == APP_BREAKOUT) {
            switch (code) {
            case KEY_N: {
                audio_bgm_next_track();
                audio_status_t st;
                audio_get_status(&st);
                char msg[64];
                snprintf(msg, sizeof(msg), "Track %d/%d: %.36s",
                         st.track_idx + 1, st.track_count, st.track_name);
                ui_set_toast(msg, 2000);
                break;
            }
            case KEY_F5: {
                int rc = gba_save_state_slot();
                ui_set_toast(rc == 0 ? "GBA State Saved -> /saves/slot1.state"
                                     : "GBA Save State failed", 2000);
                break;
            }
            case KEY_F6: {
                int rc = gba_load_state_slot();
                ui_set_toast(rc == 0 ? "GBA State Loaded <- /saves/slot1.state"
                                     : "No saved state yet (press F5 first)", 2000);
                break;
            }
            case KEY_F8:
                gba_reset();
                ui_set_toast("GBA ROM Reset", 1800);
                break;
            default:
                break;
            }
        } else if (g_mode == APP_RANAPET) {
            switch (code) {
            case KEY_G:
            case KEY_SPACE:
            case KEY_F1:
                trigger_pet_action(RP_ACT_GREET, "GREET", 1, "/sfx/greet.mp3");
                break;
            case KEY_D:
            case KEY_S:
            case KEY_DOWN:
            case KEY_F2:
                trigger_pet_action(RP_ACT_LIEDOWN, "LIE_DOWN", 2, "/sfx/liedown.mp3");
                break;
            case KEY_E:
            case KEY_W:
            case KEY_UP:
            case KEY_F3:
                trigger_pet_action(RP_ACT_MATCHA, "MATCHA", 3, "/sfx/matcha.mp3");
                break;
            case KEY_X:
            case KEY_F4:
                trigger_pet_action(RP_ACT_STAND, "STAND", 0, "/sfx/stand.mp3");
                break;
            case KEY_B:
                link_button_pressed(LINK_T_BLE);
                break;
            case KEY_H:
                link_button_pressed(LINK_T_PHONE);
                break;
            default:
                break;
            }
        }
    }
}

static void ui_compositor_loop(void *arg UNUSED) {
    uint64_t last_hud_ms = 0;
    uint64_t last_pet_ms = 0;

    for (;;) {
        handle_hotkeys();
        handle_clicks();
        uint64_t now = time_ms();
        virtio_serial_poll_ctrl();
        ranalink_poll(now);
        announce_link_changes();
        uint32_t *fb = virtio_gpu_framebuffer();
        if (!fb) {
            sched_sleep_ms(30);
            continue;
        }


        if (g_mode_dirty) {
            g_mode_dirty = false;
            if (g_mode == APP_LAUNCHER) {
                render_launcher(fb);
            } else if (g_mode == APP_BREAKOUT) {
                render_breakout_chrome(fb);
                blit_gba_2x(fb);
                render_breakout_hud(fb);
            } else {
                render_pet_chrome(fb);
                render_pet_stage_waiting(fb);
                render_pet_hud(fb);
            }
            submit_ui_gpu_job((uint32_t)g_mode);
            virtio_gpu_flush_all();
            last_hud_ms = now;
            last_pet_ms = now;
            sched_sleep_ms(16);
            continue;
        }

        if (g_mode == APP_BREAKOUT) {
            bool need_flush = false;
            if (g_gba_dirty) {
                blit_gba_2x(fb);
                need_flush = true;
            }
            if (now - last_hud_ms >= 250ULL) {
                render_breakout_hud(fb);
                last_hud_ms = now;
                need_flush = true;
            }
            if (need_flush) {
                virtio_gpu_flush_all();
            }
        } else if (g_mode == APP_RANAPET) {
            bool need_flush = false;
            bool view_flush = scanout_live2d_frame(fb);
            update_live2d_fps(now);
            update_pet_state(now);
            if (now - last_pet_ms >= 33ULL) {
                submit_ui_gpu_job((uint32_t)APP_RANAPET);
                last_pet_ms = now;
            }
            if (now - last_hud_ms >= 250ULL) {
                render_pet_hud(fb);
                last_hud_ms = now;
                need_flush = true;
            }
            if (need_flush) {
                virtio_gpu_flush_all();
            } else if (view_flush) {
                virtio_gpu_flush(VIEW_X, VIEW_Y, VIEW_W, VIEW_H);
            }
        } else {
            /* Launcher refreshes footer RAM/status every 1s */
            if (now - last_hud_ms >= 1000ULL) {
                render_launcher(fb);
                virtio_gpu_flush_all();
                last_hud_ms = now;
            }
        }

        sched_sleep_ms(16);
    }
}

void ui_start_compositor_task(void) {
    if (!virtio_gpu_ready()) return;
    task_create_kernel("ui_comp", ui_compositor_loop, NULL, 2, (1U << CORE_SYSTEM));
}
