#ifndef RANAOS_RANAPET_H
#define RANAOS_RANAPET_H

#include "types.h"

/* VirtIO-Serial (VirtIO Console device ID 3) */
int      virtio_serial_init(void);
bool     virtio_serial_ready(void);
int      virtio_serial_write(const uint8_t *data, uint32_t len);
uint32_t virtio_serial_read(uint8_t *out, uint32_t max_len);
uint32_t virtio_serial_available(void);

/* Guest ports: the cat's byte stream and the host link agent's line protocol */
#define VSER_PORT_PET  0
#define VSER_PORT_LINK 1
bool     virtio_serial_port_present(int role);
bool     virtio_serial_port_host_open(int role);
void     virtio_serial_poll_ctrl(void);
int      virtio_serial_port_write(int role, const uint8_t *data, uint32_t len);
uint32_t virtio_serial_port_read(int role, uint8_t *out, uint32_t max_len);

/* RanaPet AI-Bridge binary protocol (matches RanaPet firmware/src/ai_protocol.c) */
#define RP_REQ_SOF0         0xAAU
#define RP_REQ_SOF1         0x55U
#define RP_RESP_SOF0        0x55U
#define RP_RESP_SOF1        0xAAU

#define RP_CMD_PING         0x01U
#define RP_CMD_GET_STATE    0x02U
#define RP_CMD_EXEC_ACTION  0x03U
#define RP_CMD_ESTOP        0x09U
#define RP_CMD_RESUME       0x0AU

#define RP_RESP_ACK         0x80U
#define RP_RESP_STATE       0x81U

/* Legacy & AI-Bridge action codes (RanaPet JDY-23 BLE USART3) */
#define RP_ACT_STAND        0x31U /* '1' Stand / Idle Reset */
#define RP_ACT_LIEDOWN      0x32U /* '2' Lie Down (趴下 -> angry_01) */
#define RP_ACT_MATCHA       0x40U /* '@' Eat Matcha Candy / Happy Tail (吃抹茶糖 -> smile_02) */
#define RP_ACT_GREET        0x43U /* 'C' Greet / Say Hello (打招呼 -> bye_01) */

/* JDY-23 BLE disconnect banner burst filter pacing (>= 50 ms > U3_BURST_QUIET_MS 25 ms) */
#define RP_BURST_PACE_MS    50ULL

typedef struct {
    bool     transport_ready;
    bool     ai_bridge_online;
    bool     estopped;
    uint8_t  last_action;
    uint8_t  remote_state;
    uint32_t tx_frames;
    uint32_t rx_frames;
    uint32_t ack_count;
    uint32_t crc_errors;
    uint32_t legacy_fallbacks;
    uint32_t invalid_cmds;
    char     mode_str[16];
    char     last_action_str[24];
} ranapet_stats_t;

void     ranapet_init(void);
uint8_t  ranapet_crc8(const uint8_t *data, uint32_t len);
int      ranapet_ping(void);
int      ranapet_get_remote_state(uint8_t *out_state, uint8_t *out_action);
int      ranapet_exec_action(uint8_t cmd_byte, const char *label);
int      ranapet_estop(void);
int      ranapet_resume(void);
void     ranapet_get_stats(ranapet_stats_t *out);
void     ranapet_transport_changed(bool connected);
void     ranapet_get_hud_info(char *mode_buf, size_t mlen,
                              char *act_buf, size_t alen,
                              uint32_t *tx_cnt, uint32_t *ack_cnt);
int64_t  ranapet_syscall_cmd(uint64_t cmd, uint64_t a1, uint64_t a2);

#endif /* RANAOS_RANAPET_H */
