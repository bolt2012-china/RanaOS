#include "ranapet.h"
#include "kernel.h"
#include "fs.h"
#define __KERNEL__
#include "syscall.h"

#define RP_MAX_PAYLOAD     32U
#define RP_LOG_PATH        "/logs/pet.log"
#define RP_RESP_TIMEOUT_MS 250ULL

static mutex_t         g_pet_mutex;
static ranapet_stats_t g_stats;
static uint8_t         g_seq = 1;
static uint64_t        g_last_tx_ms = 0;
static bool            g_pet_inited = false;

/* CRC-8/SMBUS (poly 0x07, init 0x00) matching RanaPet firmware/src/ai_protocol.c */
uint8_t ranapet_crc8(const uint8_t *data, uint32_t len) {
    uint8_t crc = 0x00U;
    for (uint32_t i = 0; i < len; i++) {
        crc ^= data[i];
        for (int b = 0; b < 8; b++) {
            if (crc & 0x80U) {
                crc = (uint8_t)((crc << 1) ^ 0x07U);
            } else {
                crc = (uint8_t)(crc << 1);
            }
        }
    }
    return crc;
}

static bool is_valid_action_code(uint8_t code) {
    return (code == RP_ACT_STAND || code == RP_ACT_LIEDOWN ||
            code == RP_ACT_MATCHA || code == RP_ACT_GREET);
}

static const char *action_name(uint8_t code) {
    switch (code) {
    case RP_ACT_GREET:   return "GREET";
    case RP_ACT_LIEDOWN: return "LIE_DOWN";
    case RP_ACT_MATCHA:  return "MATCHA";
    case RP_ACT_STAND:   return "STAND";
    default:             return "UNKNOWN";
    }
}

static void pet_pace_tx(void) {
    uint64_t now = time_ms();
    if (g_last_tx_ms > 0 && now - g_last_tx_ms < RP_BURST_PACE_MS) {
        sched_sleep_ms(RP_BURST_PACE_MS - (now - g_last_tx_ms));
    }
    g_last_tx_ms = time_ms();
}

static void pet_append_log(const char *event, uint8_t code, int rc) {
    if (!fs_is_mounted()) return;
    static char log_buf[4096];
    uint32_t cur = 0;
    uint8_t *existing = NULL;
    uint32_t ex_len = 0;
    if (fs_read_all(RP_LOG_PATH, &existing, &ex_len) == FS_OK && existing) {
        if (ex_len < sizeof(log_buf) - 128U) {
            memcpy(log_buf, existing, ex_len);
            cur = ex_len;
        } else {
            /* Keep tail of log */
            uint32_t keep = sizeof(log_buf) - 256U;
            memcpy(log_buf, existing + (ex_len - keep), keep);
            cur = keep;
        }
        kfree(existing);
    }
    int n = snprintf(log_buf + cur, sizeof(log_buf) - cur,
                     "[%llu ms] %s code=0x%02x mode=%s rc=%d\n",
                     time_ms(), event, code, g_stats.mode_str, rc);
    if (n > 0) {
        cur += (uint32_t)n;
        fs_write_file(RP_LOG_PATH, (const uint8_t *)log_buf, cur);
    }
}

/* Flush any stale bytes before sending a new request */
static void flush_rx_stale(void) {
    uint8_t dump[64];
    while (virtio_serial_read(dump, sizeof(dump)) > 0) {}
}

/*
 * Wait for and validate one AI-Bridge response frame:
 *   [0x55, 0xAA, SEQ, CMD, LEN, PAYLOAD[LEN], CRC8]
 * Any corrupted/bad-CRC frame is discarded and increments g_stats.crc_errors;
 * parser continues scanning until a valid matching frame arrives or timeout expires.
 */
static int wait_ai_response(uint8_t expect_seq, uint8_t *out_cmd,
                            uint8_t *out_payload, uint8_t *out_len,
                            uint64_t timeout_ms) {
    uint8_t frame[6 + RP_MAX_PAYLOAD];
    uint32_t pos = 0;
    uint8_t expected_total = 0;
    uint64_t deadline = time_ms() + timeout_ms;

    while (time_ms() < deadline) {
        uint8_t byte = 0;
        if (virtio_serial_read(&byte, 1) == 0) {
            sched_sleep_ms(2);
            continue;
        }

        if (pos == 0) {
            if (byte == RP_RESP_SOF0) frame[pos++] = byte;
        } else if (pos == 1) {
            if (byte == RP_RESP_SOF1) {
                frame[pos++] = byte;
            } else {
                pos = (byte == RP_RESP_SOF0) ? 1 : 0;
                if (pos == 1) frame[0] = byte;
            }
        } else {
            frame[pos++] = byte;
            if (pos == 5) {
                uint8_t plen = frame[4];
                if (plen > RP_MAX_PAYLOAD) {
                    g_stats.crc_errors++;
                    pos = 0;
                    continue;
                }
                expected_total = (uint8_t)(6U + plen);
            }
            if (pos >= 6 && pos == expected_total) {
                uint8_t plen = frame[4];
                uint8_t calc = ranapet_crc8(&frame[2], (uint32_t)(3U + plen));
                uint8_t recv_crc = frame[5 + plen];
                if (calc != recv_crc) {
                    g_stats.crc_errors++;
                    kprintf("[PET]  Dropped corrupted frame (crc=0x%02x expected=0x%02x)\n",
                            recv_crc, calc);
                    pos = 0;
                    continue;
                }

                g_stats.rx_frames++;
                uint8_t rseq = frame[2];
                if (expect_seq != 0 && rseq != expect_seq) {
                    pos = 0;
                    continue;
                }
                if (out_cmd) *out_cmd = frame[3];
                if (out_len) *out_len = plen;
                if (out_payload && plen > 0) memcpy(out_payload, &frame[5], plen);
                return 0;
            }
        }
    }
    return -1; /* timeout */
}

static int send_ai_frame(uint8_t cmd, const uint8_t *payload, uint8_t plen,
                         uint8_t *resp_cmd, uint8_t *resp_payload, uint8_t *resp_len) {
    if (!virtio_serial_ready()) return -1;
    if (plen > RP_MAX_PAYLOAD) return -2;

    pet_pace_tx();
    flush_rx_stale();

    uint8_t buf[6 + RP_MAX_PAYLOAD];
    uint8_t seq = g_seq++;
    if (g_seq == 0) g_seq = 1;

    buf[0] = RP_REQ_SOF0;
    buf[1] = RP_REQ_SOF1;
    buf[2] = seq;
    buf[3] = cmd;
    buf[4] = plen;
    if (plen > 0 && payload) memcpy(&buf[5], payload, plen);
    buf[5 + plen] = ranapet_crc8(&buf[2], (uint32_t)(3U + plen));

    if (virtio_serial_write(buf, (uint32_t)(6U + plen)) < 0) {
        return -3;
    }
    g_stats.tx_frames++;

    int r = wait_ai_response(seq, resp_cmd, resp_payload, resp_len, RP_RESP_TIMEOUT_MS);
    if (r == 0) {
        g_stats.ai_bridge_online = true;
        g_stats.legacy_fallbacks = 0;
        g_stats.ack_count++;
        strncpy(g_stats.mode_str, "AI-CRC8", sizeof(g_stats.mode_str) - 1);
        return 0;
    }
    return -4; /* no AI-Bridge response */
}

void ranapet_init(void) {
    mutex_init(&g_pet_mutex);
    memset(&g_stats, 0, sizeof(g_stats));
    g_stats.transport_ready = virtio_serial_ready();
    strncpy(g_stats.mode_str, g_stats.transport_ready ? "READY" : "OFFLINE",
            sizeof(g_stats.mode_str) - 1);
    strncpy(g_stats.last_action_str, "IDLE", sizeof(g_stats.last_action_str) - 1);
    g_pet_inited = true;

    if (g_stats.transport_ready) {
        kprintf("[PET]  RanaPet protocol stack ready (AI-Bridge CRC8 + JDY-23 BLE 1B fallback)\n");
    }
}

/* A fresh transport may speak AI-Bridge even if the previous one only took 1-byte codes */
void ranapet_transport_changed(bool connected) {
    if (!g_pet_inited) return;
    mutex_lock(&g_pet_mutex);
    flush_rx_stale();
    g_stats.ai_bridge_online = false;
    g_stats.legacy_fallbacks = 0;
    strncpy(g_stats.mode_str, connected ? "READY" : "NO LINK", sizeof(g_stats.mode_str) - 1);
    mutex_unlock(&g_pet_mutex);
}

int ranapet_ping(void) {
    if (!g_pet_inited || !virtio_serial_ready()) return -1;
    mutex_lock(&g_pet_mutex);
    uint8_t rcmd = 0, rlen = 0, rpay[RP_MAX_PAYLOAD];
    int rc = send_ai_frame(RP_CMD_PING, NULL, 0, &rcmd, rpay, &rlen);
    mutex_unlock(&g_pet_mutex);
    return (rc == 0 && rcmd == RP_RESP_ACK) ? 0 : -1;
}

int ranapet_get_remote_state(uint8_t *out_state, uint8_t *out_action) {
    if (!g_pet_inited || !virtio_serial_ready()) return -1;
    mutex_lock(&g_pet_mutex);
    uint8_t rcmd = 0, rlen = 0, rpay[RP_MAX_PAYLOAD];
    int rc = send_ai_frame(RP_CMD_GET_STATE, NULL, 0, &rcmd, rpay, &rlen);
    if (rc == 0 && rcmd == RP_RESP_STATE && rlen >= 2) {
        g_stats.remote_state = rpay[0];
        if (out_state) *out_state = rpay[0];
        if (out_action) *out_action = rpay[1];
        mutex_unlock(&g_pet_mutex);
        return 0;
    }
    mutex_unlock(&g_pet_mutex);
    return -1;
}

int ranapet_exec_action(uint8_t cmd_byte, const char *label) {
    if (!is_valid_action_code(cmd_byte)) {
        g_stats.invalid_cmds++;
        kprintf("[PET]  Rejected invalid action byte: 0x%02x\n", cmd_byte);
        return E_INVAL;
    }
    if (!g_pet_inited || !virtio_serial_ready()) {
        strncpy(g_stats.mode_str, "OFFLINE", sizeof(g_stats.mode_str) - 1);
        return -1;
    }

    const char *act_lbl = label ? label : action_name(cmd_byte);
    mutex_lock(&g_pet_mutex);

    /*
     * Probe AI-Bridge CRC8 when AI-Bridge is online or on the first command.
     * Once fallen back to stock JDY-23 BLE-1B mode, send clean 1-byte commands
     * directly without incurring a 250 ms probe timeout on every keypress.
     */
    if (g_stats.ai_bridge_online || g_stats.legacy_fallbacks == 0) {
        uint8_t pay[2] = { cmd_byte, 1U };
        uint8_t rcmd = 0, rlen = 0, rpay[RP_MAX_PAYLOAD];
        int rc = send_ai_frame(RP_CMD_EXEC_ACTION, pay, 2, &rcmd, rpay, &rlen);

        if (rc == 0 && rcmd == RP_RESP_ACK && (rlen == 0 || rpay[0] == 0)) {
            g_stats.last_action = cmd_byte;
            strncpy(g_stats.last_action_str, act_lbl, sizeof(g_stats.last_action_str) - 1);
            pet_append_log(act_lbl, cmd_byte, 0);
            kprintf("[PET]  AI-CRC8 EXEC %s (0x%02x) -> ACK OK\n", act_lbl, cmd_byte);
            mutex_unlock(&g_pet_mutex);
            return 0;
        }
    }

    /*
     * Automatic JDY-23 BLE single-byte fallback:
     * When talking directly to stock JDY-23 Bluetooth UART (without AI-Bridge framing),
     * send the raw single command byte with >=50ms pacing to clear U3_BURST_QUIET_MS (25ms).
     */
    pet_pace_tx();
    int wr = virtio_serial_write(&cmd_byte, 1);
    if (wr == 1) {
        g_stats.ai_bridge_online = false;
        g_stats.legacy_fallbacks++;
        g_stats.tx_frames++;
        g_stats.last_action = cmd_byte;
        strncpy(g_stats.mode_str, "BLE-1B", sizeof(g_stats.mode_str) - 1);
        strncpy(g_stats.last_action_str, act_lbl, sizeof(g_stats.last_action_str) - 1);
        pet_append_log(act_lbl, cmd_byte, 0);
        kprintf("[PET]  BLE-1B fallback sent %s (0x%02x '%c')\n", act_lbl, cmd_byte, (char)cmd_byte);
        mutex_unlock(&g_pet_mutex);
        return 0;
    }

    pet_append_log(act_lbl, cmd_byte, -1);
    mutex_unlock(&g_pet_mutex);
    return -1;
}

int ranapet_estop(void) {
    if (!g_pet_inited || !virtio_serial_ready()) return -1;
    mutex_lock(&g_pet_mutex);
    uint8_t rcmd = 0, rlen = 0, rpay[RP_MAX_PAYLOAD];
    int rc = send_ai_frame(RP_CMD_ESTOP, NULL, 0, &rcmd, rpay, &rlen);
    if (rc == 0) {
        g_stats.estopped = true;
        strncpy(g_stats.last_action_str, "ESTOP", sizeof(g_stats.last_action_str) - 1);
        pet_append_log("ESTOP", RP_CMD_ESTOP, 0);
    }
    mutex_unlock(&g_pet_mutex);
    return rc == 0 ? 0 : -1;
}

int ranapet_resume(void) {
    if (!g_pet_inited || !virtio_serial_ready()) return -1;
    mutex_lock(&g_pet_mutex);
    uint8_t rcmd = 0, rlen = 0, rpay[RP_MAX_PAYLOAD];
    int rc = send_ai_frame(RP_CMD_RESUME, NULL, 0, &rcmd, rpay, &rlen);
    if (rc == 0) {
        g_stats.estopped = false;
        strncpy(g_stats.last_action_str, "RESUME", sizeof(g_stats.last_action_str) - 1);
        pet_append_log("RESUME", RP_CMD_RESUME, 0);
    }
    mutex_unlock(&g_pet_mutex);
    return rc == 0 ? 0 : -1;
}

void ranapet_get_stats(ranapet_stats_t *out) {
    if (!out) return;
    *out = g_stats;
}

void ranapet_get_hud_info(char *mode_buf, size_t mlen,
                          char *act_buf, size_t alen,
                          uint32_t *tx_cnt, uint32_t *ack_cnt) {
    if (mode_buf && mlen) {
        strncpy(mode_buf, g_stats.mode_str, mlen - 1);
        mode_buf[mlen - 1] = '\0';
    }
    if (act_buf && alen) {
        strncpy(act_buf, g_stats.last_action_str, alen - 1);
        act_buf[alen - 1] = '\0';
    }
    if (tx_cnt)  *tx_cnt  = g_stats.tx_frames;
    if (ack_cnt) *ack_cnt = g_stats.ack_count;
}

int64_t ranapet_syscall_cmd(uint64_t cmd, uint64_t a1, uint64_t a2) {
    switch (cmd) {
    case PET_CMD_GREET:    return ranapet_exec_action(RP_ACT_GREET,   "GREET");
    case PET_CMD_LIEDOWN:  return ranapet_exec_action(RP_ACT_LIEDOWN, "LIE_DOWN");
    case PET_CMD_MATCHA:   return ranapet_exec_action(RP_ACT_MATCHA,  "MATCHA");
    case PET_CMD_STAND:    return ranapet_exec_action(RP_ACT_STAND,   "STAND");
    case PET_CMD_PING:     return ranapet_ping();
    case PET_CMD_ESTOP:    return ranapet_estop();
    case PET_CMD_RESUME:   return ranapet_resume();
    case PET_CMD_GET_STATE: {
        char *buf = (char *)(uintptr_t)a1;
        size_t len = (size_t)a2;
        if (!buf || len == 0) return E_INVAL;
        uint8_t rs = 0, ra = 0;
        ranapet_get_remote_state(&rs, &ra);
        int n = snprintf(buf, len,
                         "mode=%s act=%s tx=%u ack=%u crc_err=%u fb=%u state=%u",
                         g_stats.mode_str, g_stats.last_action_str,
                         g_stats.tx_frames, g_stats.ack_count,
                         g_stats.crc_errors, g_stats.legacy_fallbacks, rs);
        return n > 0 ? n : 0;
    }
    default:
        g_stats.invalid_cmds++;
        return E_INVAL;
    }
}
