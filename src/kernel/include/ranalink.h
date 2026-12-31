#ifndef RANAOS_RANALINK_H
#define RANAOS_RANALINK_H

#include "types.h"

/*
 * RanaLink: control channel to the host link agent (virtserialport "ranalink.0").
 * The agent owns the actual transport (real cat over BLE, or a phone over BLE) and
 * bridges it onto the "ranapet.0" byte port; this side only asks for connections and
 * mirrors the agent's state. Text lines, '\n' terminated:
 *   guest -> host: HELLO RanaOS 1 | CONNECT <transport> | DISCONNECT
 *   host -> guest: AGENT <name> transports=<t1,t2,...> | STATE <transport> <state> [detail]
 */

#define LINK_T_NONE  0
#define LINK_T_BLE   1
#define LINK_T_PHONE 2
#define LINK_T_COUNT 3

typedef enum {
    LINK_IDLE = 0,
    LINK_SCANNING,
    LINK_CONNECTING,
    LINK_CONNECTED,
    LINK_ERROR,
} link_state_t;

typedef struct {
    bool         port_present;   /* QEMU was started with the ranalink.0 port */
    bool         agent_online;   /* Agent connected and answered HELLO */
    uint32_t     transports;     /* Bit (1 << LINK_T_*) per transport the agent offers */
    int          transport;      /* Transport the state refers to */
    link_state_t state;
    uint32_t     connects;       /* Number of times a transport reached CONNECTED */
    char         agent[24];
    char         detail[48];
} ranalink_status_t;

void        ranalink_init(void);
void        ranalink_poll(uint64_t now_ms);
int         ranalink_connect(int transport);
int         ranalink_disconnect(void);
void        ranalink_get_status(ranalink_status_t *out);
const char *ranalink_transport_name(int transport);
const char *ranalink_state_name(link_state_t st);
int64_t     ranalink_syscall_cmd(uint64_t cmd, uint64_t a1, uint64_t a2);

#endif /* RANAOS_RANALINK_H */
