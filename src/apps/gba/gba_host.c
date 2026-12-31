#include "gba_host.h"
#include "kernel.h"
#include "fs.h"
#include "display.h"
#include "input.h"
#include "audio.h"
#define __KERNEL__
#include "syscall.h"

#include <mgba/core/core.h>
#include <mgba/core/blip_buf.h>
#include <mgba/core/config.h>
#include <mgba/core/log.h>
#include <mgba/gba/core.h>
#include <mgba/gba/interface.h>
#include <mgba/internal/gba/gba.h>
#include <mgba/internal/gba/input.h>
#include <mgba-util/vfs.h>

#define GBA_WIDTH        240U
#define GBA_HEIGHT       160U
#define GBA_AUDIO_RATE   32768U
#define GBA_STATE_PATH   "/saves/slot1.state"

static struct mCore *g_core = NULL;
static uint8_t      *g_rom_buf = NULL;
static uint32_t      g_rom_len = 0;
static color_t       g_mgba_fb[GBA_WIDTH * GBA_HEIGHT];
static uint32_t      g_xrgb_fb[GBA_WIDTH * GBA_HEIGHT];
static char          g_rom_name[64] = "(no ROM)";

static volatile bool     g_gba_ready = false;
static volatile bool     g_gba_running = false;
static volatile bool     g_gba_paused = false;
static volatile bool     g_gba_crashed = false;
static volatile bool     g_req_save = false;
static volatile bool     g_req_load = false;
static volatile bool     g_req_reset = false;
static volatile int      g_op_result = 0;
static volatile bool     g_op_done = false;

static volatile uint32_t g_fps = 0;
static volatile uint64_t g_frame_count = 0;
static volatile uint32_t g_last_hash = 0;
static volatile uint32_t g_nonblack_px = 0;

static mutex_t g_gba_op_mutex;
static struct mCoreCallbacks g_core_callbacks;

/* Rate-limited mGBA logger so invalid-PC traps can never flood UART or hang the kernel */
static uint64_t g_log_window_ms = 0;
static uint32_t g_log_count_in_win = 0;
static uint32_t g_log_suppressed = 0;

static void mgba_log_cb(struct mLogger *logger UNUSED, int category UNUSED,
                        enum mLogLevel level, const char *format, va_list args) {
    if (level == mLOG_FATAL || level == mLOG_ERROR) {
        uint64_t now = time_ms();
        if (now - g_log_window_ms >= 2000ULL) {
            if (g_log_suppressed > 0) {
                kprintf("[mGBA] (suppressed %u repeated error lines)\n", g_log_suppressed);
                g_log_suppressed = 0;
            }
            g_log_window_ms = now;
            g_log_count_in_win = 0;
        }
        if (g_log_count_in_win >= 3U) {
            g_log_suppressed++;
            return;
        }
        g_log_count_in_win++;
        char buf[256];
        vsnprintf(buf, sizeof(buf), format, args);
        kprintf("[mGBA] %s\n", buf);
    }
}

static struct mLogger g_mgba_logger = { .log = mgba_log_cb };

static void on_gba_crashed(void *ctx UNUSED) {
    if (g_core && g_core->board) {
        struct GBA *gba = (struct GBA *)g_core->board;
        gba->earlyExit = true;
        if (gba->cpu) {
            gba->cpu->cycles = gba->cpu->nextEvent;
        }
    }
    g_gba_crashed = true;
}

static uint16_t poll_gba_keys(void) {
    uint16_t keys = 0;
    if (input_key_is_down(KEY_Z) || input_key_is_down(KEY_J) || input_key_is_down(KEY_SPACE))
        keys |= (1U << GBA_KEY_A);
    if (input_key_is_down(KEY_X) || input_key_is_down(KEY_K))
        keys |= (1U << GBA_KEY_B);
    if (input_key_is_down(KEY_BACKSPACE) || input_key_is_down(KEY_RSHIFT) || input_key_is_down(KEY_LSHIFT))
        keys |= (1U << GBA_KEY_SELECT);
    if (input_key_is_down(KEY_ENTER))
        keys |= (1U << GBA_KEY_START);
    if (input_key_is_down(KEY_RIGHT) || input_key_is_down(KEY_D))
        keys |= (1U << GBA_KEY_RIGHT);
    if (input_key_is_down(KEY_LEFT) || input_key_is_down(KEY_A))
        keys |= (1U << GBA_KEY_LEFT);
    if (input_key_is_down(KEY_UP) || input_key_is_down(KEY_W))
        keys |= (1U << GBA_KEY_UP);
    if (input_key_is_down(KEY_DOWN) || input_key_is_down(KEY_S))
        keys |= (1U << GBA_KEY_DOWN);
    if (input_key_is_down(KEY_E))
        keys |= (1U << GBA_KEY_R);
    if (input_key_is_down(KEY_Q))
        keys |= (1U << GBA_KEY_L);
    return keys;
}

static int do_save_state_internal(void) {
    if (!g_core || !fs_is_mounted()) return -1;
    size_t sz = g_core->stateSize(g_core);
    if (sz == 0) return -2;
    void *buf = kmalloc(sz);
    if (!buf) return -3;
    bool ok = g_core->saveState(g_core, buf);
    int rc = -4;
    if (ok) {
        rc = (fs_write_file(GBA_STATE_PATH, buf, (uint32_t)sz) == FS_OK) ? 0 : -5;
    }
    kfree(buf);
    kprintf("[GBA]  Save state (%zu bytes) -> %s (rc=%d)\n", sz, GBA_STATE_PATH, rc);
    return rc;
}

static int do_load_state_internal(void) {
    if (!g_core || !fs_is_mounted()) return -1;
    uint8_t *buf = NULL;
    uint32_t len = 0;
    if (fs_read_all(GBA_STATE_PATH, &buf, &len) != FS_OK || !buf) return -2;
    size_t expect = g_core->stateSize(g_core);
    int rc = -3;
    if (len >= expect) {
        rc = g_core->loadState(g_core, buf) ? 0 : -4;
    }
    kfree(buf);
    kprintf("[GBA]  Load state (%u bytes) <- %s (rc=%d)\n", len, GBA_STATE_PATH, rc);
    return rc;
}

int gba_init(const char *rom_fs_path) {
    mutex_init(&g_gba_op_mutex);
    if (!fs_is_mounted()) {
        kprintf("[GBA]  SimpleFS not mounted; skipping GBA init\n");
        return -1;
    }

    const char *path = rom_fs_path ? rom_fs_path : "/roms/game.gba";
    if (fs_read_all(path, &g_rom_buf, &g_rom_len) != FS_OK || g_rom_len < 192) {
        kprintf("[GBA]  ROM not found or invalid at %s\n", path);
        return -2;
    }

    mLogSetDefaultLogger(&g_mgba_logger);

    g_core = GBACoreCreate();
    if (!g_core || !g_core->init(g_core)) {
        kprintf("[GBA]  GBACoreCreate/init failed\n");
        return -3;
    }

    mCoreInitConfig(g_core, NULL);
    mCoreConfigSetDefaultIntValue(&g_core->config, "useBios", 0);
    mCoreConfigSetDefaultIntValue(&g_core->config, "skipBios", 1);
    mCoreConfigSetDefaultValue(&g_core->config, "idleOptimization", "detect");
    g_core->reloadConfigOption(g_core, NULL, NULL);

    memset(&g_core_callbacks, 0, sizeof(g_core_callbacks));
    g_core_callbacks.coreCrashed = on_gba_crashed;
    g_core->addCoreCallbacks(g_core, &g_core_callbacks);

    g_core->setVideoBuffer(g_core, g_mgba_fb, GBA_WIDTH);
    g_core->setAudioBufferSize(g_core, 1024);

    struct VFile *vf = VFileFromMemory(g_rom_buf, g_rom_len);
    if (!vf || !g_core->loadROM(g_core, vf)) {
        kprintf("[GBA]  loadROM failed for %s\n", path);
        return -4;
    }

    /* Set blip_buf rates for 32768 Hz GBA audio */
    uint32_t clk = g_core->frequency(g_core);
    blip_t *bl = g_core->getAudioChannel(g_core, 0);
    blip_t *br = g_core->getAudioChannel(g_core, 1);
    if (bl) blip_set_rates(bl, clk, GBA_AUDIO_RATE);
    if (br) blip_set_rates(br, clk, GBA_AUDIO_RATE);

    g_core->reset(g_core);

    const char *base = strrchr(path, '/');
    strncpy(g_rom_name, base ? base + 1 : path, sizeof(g_rom_name) - 1);
    g_rom_name[sizeof(g_rom_name) - 1] = '\0';

    g_gba_ready = true;
    kprintf("[GBA]  mGBA 0.10.3 core ready: ROM '%s' (%u bytes, HLE BIOS)\n",
            g_rom_name, g_rom_len);
    return 0;
}

static void gba_emu_loop(void *arg UNUSED) {
    static int16_t audio_interleaved[2048 * 2];
    static int16_t tmp_l[2048], tmp_r[2048];

    kprintf("[GBA]  Emulator loop started on Core %u\n", cpu_id());
    g_gba_running = true;

    uint64_t fps_t0 = time_ms();
    uint32_t fps_frames = 0;

    for (;;) {
        uint64_t frame_t0 = time_us();

        if (g_gba_paused) {
            g_fps = 0;
            fps_frames = 0;
            fps_t0 = time_ms();
            if (g_req_reset) {
                g_core->reset(g_core);
                g_req_reset = false;
            }
            sched_sleep_ms(20);
            continue;
        }

        if (g_req_reset) {
            g_core->reset(g_core);
            g_gba_crashed = false;
            g_req_reset = false;
        }
        if (g_req_save) {
            g_op_result = do_save_state_internal();
            g_req_save = false;
            g_op_done = true;
        }
        if (g_req_load) {
            g_op_result = do_load_state_internal();
            g_req_load = false;
            g_op_done = true;
        }

        g_core->setKeys(g_core, poll_gba_keys());
        g_core->runFrame(g_core);

        if (g_gba_crashed) {
            g_gba_crashed = false;
            kprintf("[GBA]  Detected invalid GBA jump; auto-resetting ROM cleanly\n");
            g_core->reset(g_core);
            ui_set_toast("GBA ROM auto-reset after invalid jump", 2500);
            sched_sleep_ms(50);
            continue;
        }

        /* Convert mGBA 32-bit ABGR8888 -> VirtIO-GPU XRGB8888 + compute frame hash */
        uint32_t hash = 2166136261U;
        uint32_t nonblack = 0;
        for (uint32_t i = 0; i < GBA_WIDTH * GBA_HEIGHT; i++) {
            uint32_t c = g_mgba_fb[i];
            uint32_t xrgb = ((c & 0x000000FFU) << 16) | (c & 0x0000FF00U) | ((c & 0x00FF0000U) >> 16);
            g_xrgb_fb[i] = xrgb;
            if ((xrgb & 0x00FFFFFFU) != 0) nonblack++;
            if ((i & 15U) == 0) {
                hash ^= xrgb;
                hash *= 16777619U;
            }
        }
        g_last_hash = hash;
        g_nonblack_px = nonblack;
        g_frame_count++;
        ui_present_gba_frame(g_xrgb_fb);

        /* Drain GBA APU audio into real-time Core 2 mixer */
        blip_t *bl = g_core->getAudioChannel(g_core, 0);
        blip_t *br = g_core->getAudioChannel(g_core, 1);
        if (bl && br) {
            int avail = blip_samples_avail(bl);
            if (avail > 2048) avail = 2048;
            if (avail > 0) {
                int nl = blip_read_samples(bl, tmp_l, avail, 0);
                int nr = blip_read_samples(br, tmp_r, avail, 0);
                int n = MIN(nl, nr);
                for (int i = 0; i < n; i++) {
                    audio_interleaved[i * 2 + 0] = tmp_l[i];
                    audio_interleaved[i * 2 + 1] = tmp_r[i];
                }
                audio_push_gba_samples(audio_interleaved, (uint32_t)n, GBA_AUDIO_RATE);
            }
        }

        fps_frames++;
        uint64_t now_ms = time_ms();
        if (now_ms - fps_t0 >= 1000ULL) {
            g_fps = fps_frames;
            fps_frames = 0;
            fps_t0 = now_ms;
        }

        /* Cap at ~60 FPS if QEMU host runs faster than real time */
        uint64_t elapsed = time_us() - frame_t0;
        if (elapsed < 16000ULL) {
            sched_sleep_ms((16667ULL - elapsed) / 1000ULL);
        }
    }
}

void gba_start_task(void) {
    if (!g_gba_ready) return;
    task_create_kernel("gba_emu", gba_emu_loop, NULL, 1, (1U << CORE_GBA));
}

bool gba_is_running(void) { return g_gba_running; }
void gba_set_paused(bool paused) {
    g_gba_paused = paused;
    if (paused) {
        audio_clear_gba_ring();
    }
}
bool gba_is_paused(void) { return g_gba_paused; }
uint32_t gba_get_fps(void) { return g_fps; }
uint64_t gba_get_frame_count(void) { return g_frame_count; }
uint32_t gba_get_last_frame_hash(void) { return g_last_hash; }
uint32_t gba_get_nonblack_pixels(void) { return g_nonblack_px; }
const char *gba_get_rom_name(void) { return g_rom_name; }

static int wait_gba_op(volatile bool *flag) {
    if (!g_gba_running) return -1;
    mutex_lock(&g_gba_op_mutex);
    g_op_done = false;
    *flag = true;
    uint64_t deadline = time_ms() + 3000ULL;
    while (!g_op_done && time_ms() < deadline) {
        sched_sleep_ms(10);
    }
    int rc = g_op_done ? g_op_result : -9;
    mutex_unlock(&g_gba_op_mutex);
    return rc;
}

int gba_save_state_slot(void) { return wait_gba_op(&g_req_save); }
int gba_load_state_slot(void) { return wait_gba_op(&g_req_load); }
void gba_reset(void) { if (g_gba_running) g_req_reset = true; }

int64_t gba_syscall_ctl(uint64_t cmd, uint64_t a1, uint64_t a2) {
    switch (cmd) {
    case GBA_CMD_SAVE_STATE: return gba_save_state_slot();
    case GBA_CMD_LOAD_STATE: return gba_load_state_slot();
    case GBA_CMD_RESET:      gba_reset(); return 0;
    case GBA_CMD_STATUS:
        if (a1 && a2) {
            snprintf((char *)(uintptr_t)a1, (size_t)a2,
                     "ROM='%s' running=%d fps=%u frames=%llu nonblack=%u hash=0x%08x",
                     g_rom_name, g_gba_running ? 1 : 0, g_fps,
                     g_frame_count, g_nonblack_px, g_last_hash);
        }
        return 0;
    default:
        return E_INVAL;
    }
}
