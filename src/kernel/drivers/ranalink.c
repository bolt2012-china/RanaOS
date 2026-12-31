#include "ranalink.h"
#include "ranapet.h"
#include "kernel.h"
#define __KERNEL__
#include "syscall.h"

#define LINK_LINE_MAX     160U
#define LINK_HELLO_RETRY  1000ULL

static const char *const g_transport_names[LINK_T_COUNT] = { "none", "ble", "phone" };
static const char *const g_state_names[] = { "IDLE", "SCANNING", "CONNECTING", "CONNECTED", "ERROR" };

static spinlock_t        g_link_lock = SPINLOCK_INIT;
static ranalink_status_t g_link;
static bool              g_was_open = false;
static uint64_t          g_last_hello_ms = 0;
static char              g_line[LINK_LINE_MAX];
static uint32_t          g_line_len = 0;

const char *ranalink_transport_name(int transport) {
    if (transport < 0 || transport >= LINK_T_COUNT) return "?";
    return g_transport_names[transport];
}

const char *ranalink_state_name(link_state_t st) {
    if ((uint32_t)st >= sizeof(g_state_names) / sizeof(g_state_names[0])) return "?";
    return g_state_names[st];
}

static int transport_from_name(const char *s, size_t n) {
    for (int t = 1; t < LINK_T_COUNT; t++) {
        size_t l = strlen(g_transport_names[t]);
        if (l == n && strncmp(s, g_transport_names[t], n) == 0) return t;
    }
    return LINK_T_NONE;
}

static int state_from_name(const char *s, size_t n) {
    for (uint32_t i = 0; i < sizeof(g_state_names) / sizeof(g_state_names[0]); i++) {
        size_t l = strlen(g_state_names[i]);
        if (l == n && strncmp(s, g_state_names[i], n) == 0) return (int)i;
    }
    return -1;
}

static void send_line(const char *line) {
    virtio_serial_port_write(VSER_PORT_LINK, (const uint8_t *)line, (uint32_t)strlen(line));
}

/* Splits off the next space-separated token; returns its length and advances *p past it */
static size_t next_token(const char **p, const char **tok) {
    const char *s = *p;
    while (*s == ' ') s++;
    *tok = s;
    while (*s && *s != ' ') s++;
    *p = s;
    return (size_t)(s - *tok);
}

static void set_detail(const char *s) {
    while (*s == ' ') s++;
    strncpy(g_link.detail, s, sizeof(g_link.detail) - 1);
    g_link.detail[sizeof(g_link.detail) - 1] = '\0';
}

static void handle_agent_line(const char *rest) {
    const char *tok;
    size_t n = next_token(&rest, &tok);
    uint64_t flags = spin_lock_irqsave(&g_link_lock);
    size_t an = MIN(n, sizeof(g_link.agent) - 1);
    memcpy(g_link.agent, tok, an);
    g_link.agent[an] = '\0';
    g_link.transports = 0;
    while ((n = next_token(&rest, &tok)) > 0) {
        if (n > 11 && strncmp(tok, "transports=", 11) == 0) {
            const char *t = tok + 11;
            const char *end = tok + n;
            while (t < end) {
                const char *comma = t;
                while (comma < end && *comma != ',') comma++;
                int id = transport_from_name(t, (size_t)(comma - t));
                if (id != LINK_T_NONE) g_link.transports |= 1U << id;
                t = comma + 1;
            }
        }
    }
    bool was_online = g_link.agent_online;
    g_link.agent_online = true;
    spin_unlock_irqrestore(&g_link_lock, flags);
    if (!was_online) {
        kprintf("[LINK] Agent '%s' online (transports=0x%x)\n", g_link.agent, g_link.transports);
    }
}

static void handle_state_line(const char *rest) {
    const char *tok;
    size_t n = next_token(&rest, &tok);
    int transport = transport_from_name(tok, n);
    n = next_token(&rest, &tok);
    int st = state_from_name(tok, n);
    if (st < 0) return;

    uint64_t flags = spin_lock_irqsave(&g_link_lock);
    link_state_t prev = g_link.state;
    g_link.transport = transport;
    g_link.state = (link_state_t)st;
    set_detail(rest);
    bool now_connected = g_link.state == LINK_CONNECTED;
    if (now_connected && prev != LINK_CONNECTED) g_link.connects++;
    spin_unlock_irqrestore(&g_link_lock, flags);

    if (now_connected != (prev == LINK_CONNECTED)) {
        ranapet_transport_changed(now_connected);
        kprintf("[LINK] %s %s %s\n", ranalink_transport_name(transport),
                ranalink_state_name((link_state_t)st), g_link.detail);
    }
}

static void handle_line(const char *line) {
    if (strncmp(line, "AGENT ", 6) == 0) {
        handle_agent_line(line + 6);
    } else if (strncmp(line, "STATE ", 6) == 0) {
        handle_state_line(line + 6);
    }
}

static void mark_agent_offline(void) {
    uint64_t flags = spin_lock_irqsave(&g_link_lock);
    bool was_connected = g_link.state == LINK_CONNECTED;
    g_link.agent_online = false;
    g_link.transports = 0;
    g_link.state = LINK_IDLE;
    g_link.transport = LINK_T_NONE;
    set_detail("agent offline");
    spin_unlock_irqrestore(&g_link_lock, flags);
    g_line_len = 0;
    if (was_connected) ranapet_transport_changed(false);
}

void ranalink_init(void) {
    memset(&g_link, 0, sizeof(g_link));
    g_link.port_present = virtio_serial_port_present(VSER_PORT_LINK);
    set_detail(g_link.port_present ? "agent offline" : "no link port");
    if (g_link.port_present) {
        kprintf("[LINK] RanaLink control port ready (waiting for host agent)\n");
    }
}

/* Single consumer: called from the compositor loop only */
void ranalink_poll(uint64_t now_ms) {
    if (!g_link.port_present) return;

    bool open = virtio_serial_port_host_open(VSER_PORT_LINK);
    if (!open) {
        if (g_was_open) mark_agent_offline();
        g_was_open = false;
        return;
    }
    if (!g_was_open) {
        g_was_open = true;
        g_last_hello_ms = 0;
    }
    /* The agent may have connected before this port was opened, so keep greeting until it answers */
    if (!g_link.agent_online && now_ms - g_last_hello_ms >= LINK_HELLO_RETRY) {
        send_line("HELLO RanaOS 1\n");
        g_last_hello_ms = now_ms;
    }

    uint8_t buf[128];
    uint32_t n;
    while ((n = virtio_serial_port_read(VSER_PORT_LINK, buf, sizeof(buf))) > 0) {
        for (uint32_t i = 0; i < n; i++) {
            char c = (char)buf[i];
            if (c == '\r') continue;
            if (c == '\n') {
                g_line[g_line_len] = '\0';
                if (g_line_len > 0) handle_line(g_line);
                g_line_len = 0;
            } else if (g_line_len < LINK_LINE_MAX - 1U) {
                g_line[g_line_len++] = c;
            }
        }
    }
}

int ranalink_connect(int transport) {
    if (!g_link.port_present) return E_NOSYS;
    if (!g_link.agent_online) return -2;
    if (transport <= LINK_T_NONE || transport >= LINK_T_COUNT) return E_INVAL;
    if (!(g_link.transports & (1U << transport))) return -3;

    uint64_t flags = spin_lock_irqsave(&g_link_lock);
    bool was_connected = g_link.state == LINK_CONNECTED;
    int prev_transport = g_link.transport;
    g_link.transport = transport;
    g_link.state = LINK_CONNECTING;
    set_detail("requested");
    spin_unlock_irqrestore(&g_link_lock, flags);
    /* The agent drops the old transport first; its IDLE report would arrive after this local state */
    if (was_connected) {
        ranapet_transport_changed(false);
        kprintf("[LINK] %s IDLE switching to %s\n", ranalink_transport_name(prev_transport),
                ranalink_transport_name(transport));
    }

    char line[32];
    snprintf(line, sizeof(line), "CONNECT %s\n", ranalink_transport_name(transport));
    send_line(line);
    return 0;
}

int ranalink_disconnect(void) {
    if (!g_link.port_present) return E_NOSYS;
    if (!g_link.agent_online) return -2;
    send_line("DISCONNECT\n");
    return 0;
}

void ranalink_get_status(ranalink_status_t *out) {
    if (!out) return;
    uint64_t flags = spin_lock_irqsave(&g_link_lock);
    *out = g_link;
    spin_unlock_irqrestore(&g_link_lock, flags);
}

int64_t ranalink_syscall_cmd(uint64_t cmd, uint64_t a1, uint64_t a2) {
    switch (cmd) {
    case PET_CMD_LINK_CONNECT:    return ranalink_connect((int)a1);
    case PET_CMD_LINK_DISCONNECT: return ranalink_disconnect();
    case PET_CMD_LINK_STATUS: {
        char *buf = (char *)(uintptr_t)a1;
        if (!buf || a2 == 0) return E_INVAL;
        ranalink_status_t st;
        ranalink_get_status(&st);
        int n = snprintf(buf, (size_t)a2,
                         "port=%d agent=%s transports=%s%s state=%s/%s connects=%u detail=%s",
                         st.port_present ? 1 : 0,
                         st.agent_online ? st.agent : "offline",
                         (st.transports & (1U << LINK_T_BLE)) ? "ble," : "",
                         (st.transports & (1U << LINK_T_PHONE)) ? "phone," : "",
                         ranalink_transport_name(st.transport), ranalink_state_name(st.state),
                         st.connects, st.detail);
        return n > 0 ? n : 0;
    }
    default:
        return E_INVAL;
    }
}
