#include "ulib.h"

size_t u_strlen(const char *s) {
    size_t n = 0;
    while (s[n]) n++;
    return n;
}

int u_strcmp(const char *a, const char *b) {
    while (*a && *a == *b) { a++; b++; }
    return (int)(unsigned char)*a - (int)(unsigned char)*b;
}

int u_strncmp(const char *a, const char *b, size_t n) {
    while (n && *a && *a == *b) { a++; b++; n--; }
    return n ? ((int)(unsigned char)*a - (int)(unsigned char)*b) : 0;
}

int u_atoi(const char *s) {
    int sign = 1, v = 0;
    while (*s == ' ') s++;
    if (*s == '-') { sign = -1; s++; }
    while (*s >= '0' && *s <= '9') { v = v * 10 + (*s - '0'); s++; }
    return sign * v;
}

void u_puts(const char *s) {
    sys_write(1, s, u_strlen(s));
}

void u_put_int(int64_t v) {
    char tmp[24];
    int i = 0;
    if (v < 0) {
        u_puts("-");
        v = -v;
    }
    if (v == 0) {
        u_puts("0");
        return;
    }
    while (v > 0 && i < 22) {
        tmp[i++] = (char)('0' + (v % 10));
        v /= 10;
    }
    char out[24];
    for (int j = 0; j < i; j++) out[j] = tmp[i - 1 - j];
    out[i] = '\0';
    u_puts(out);
}

int u_readline(char *buf, size_t cap) {
    size_t len = 0;
    for (;;) {
        char c = 0;
        if (sys_read(0, &c, 1) <= 0) continue;
        if (c == '\r' || c == '\n') {
            u_puts("\n");
            buf[len] = '\0';
            return (int)len;
        } else if ((c == '\b' || c == 127) && len > 0) {
            len--;
            u_puts("\b \b");
        } else if (c >= 32 && c < 127 && len + 1 < cap) {
            buf[len++] = c;
            sys_write(1, &c, 1);
        }
    }
}
