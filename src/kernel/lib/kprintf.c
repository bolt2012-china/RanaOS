#include "kernel.h"

static spinlock_t g_print_lock = SPINLOCK_INIT;

static void out_char(char *buf, size_t size, size_t *pos, char c) {
    if (*pos + 1 < size) {
        buf[*pos] = c;
    }
    (*pos)++;
}

static void fmt_uint(char *buf, size_t size, size_t *pos, uint64_t val,
                     int base, bool upper, int width, char pad, bool left, bool neg) {
    char tmp[32];
    const char *digits = upper ? "0123456789ABCDEF" : "0123456789abcdef";
    int len = 0;
    if (val == 0) {
        tmp[len++] = '0';
    } else {
        while (val > 0) {
            tmp[len++] = digits[val % (uint64_t)base];
            val /= (uint64_t)base;
        }
    }
    int total = len + (neg ? 1 : 0);
    if (!left && pad == ' ') {
        for (int i = total; i < width; i++) out_char(buf, size, pos, ' ');
    }
    if (neg) out_char(buf, size, pos, '-');
    if (!left && pad == '0') {
        for (int i = total; i < width; i++) out_char(buf, size, pos, '0');
    }
    for (int i = len - 1; i >= 0; i--) out_char(buf, size, pos, tmp[i]);
    if (left) {
        for (int i = total; i < width; i++) out_char(buf, size, pos, ' ');
    }
}

int vsnprintf(char *buf, size_t size, const char *fmt, __builtin_va_list ap) {
    size_t pos = 0;
    if (size == 0) return 0;

    while (*fmt) {
        if (*fmt != '%') {
            out_char(buf, size, &pos, *fmt++);
            continue;
        }
        fmt++;
        bool left = false;
        char pad = ' ';
        int width = 0;
        int prec = -1;

        while (*fmt == '-' || *fmt == '0' || *fmt == '+') {
            if (*fmt == '-') left = true;
            else if (*fmt == '0') pad = '0';
            fmt++;
        }
        if (*fmt == '*') {
            width = __builtin_va_arg(ap, int);
            fmt++;
        } else {
            while (*fmt >= '0' && *fmt <= '9') {
                width = width * 10 + (*fmt - '0');
                fmt++;
            }
        }
        if (*fmt == '.') {
            fmt++;
            prec = 0;
            if (*fmt == '*') {
                prec = __builtin_va_arg(ap, int);
                fmt++;
            } else {
                while (*fmt >= '0' && *fmt <= '9') {
                    prec = prec * 10 + (*fmt - '0');
                    fmt++;
                }
            }
        }

        int long_cnt = 0;
        bool is_size = false;
        while (*fmt == 'l' || *fmt == 'z' || *fmt == 'h') {
            if (*fmt == 'l') long_cnt++;
            else if (*fmt == 'z') is_size = true;
            fmt++;
        }

        char spec = *fmt ? *fmt++ : '\0';
        switch (spec) {
        case '%':
            out_char(buf, size, &pos, '%');
            break;
        case 'c': {
            char c = (char)__builtin_va_arg(ap, int);
            out_char(buf, size, &pos, c);
            break;
        }
        case 's': {
            const char *s = __builtin_va_arg(ap, const char *);
            if (!s) s = "(null)";
            size_t slen = strlen(s);
            if (prec >= 0 && (size_t)prec < slen) slen = (size_t)prec;
            if (!left) {
                for (size_t i = slen; (int)i < width; i++) out_char(buf, size, &pos, ' ');
            }
            for (size_t i = 0; i < slen; i++) out_char(buf, size, &pos, s[i]);
            if (left) {
                for (size_t i = slen; (int)i < width; i++) out_char(buf, size, &pos, ' ');
            }
            break;
        }
        case 'd':
        case 'i': {
            int64_t v = (long_cnt >= 1 || is_size)
                ? __builtin_va_arg(ap, int64_t)
                : (int64_t)__builtin_va_arg(ap, int);
            bool neg = v < 0;
            uint64_t uv = neg ? (uint64_t)(-(v + 1)) + 1ULL : (uint64_t)v;
            fmt_uint(buf, size, &pos, uv, 10, false, width, pad, left, neg);
            break;
        }
        case 'u': {
            uint64_t v = (long_cnt >= 1 || is_size)
                ? __builtin_va_arg(ap, uint64_t)
                : (uint64_t)__builtin_va_arg(ap, unsigned int);
            fmt_uint(buf, size, &pos, v, 10, false, width, pad, left, false);
            break;
        }
        case 'x':
        case 'X': {
            uint64_t v = (long_cnt >= 1 || is_size)
                ? __builtin_va_arg(ap, uint64_t)
                : (uint64_t)__builtin_va_arg(ap, unsigned int);
            fmt_uint(buf, size, &pos, v, 16, spec == 'X', width, pad, left, false);
            break;
        }
        case 'p': {
            uint64_t v = (uint64_t)(uintptr_t)__builtin_va_arg(ap, void *);
            out_char(buf, size, &pos, '0');
            out_char(buf, size, &pos, 'x');
            fmt_uint(buf, size, &pos, v, 16, false, 16, '0', false, false);
            break;
        }
        default:
            out_char(buf, size, &pos, '%');
            if (spec) out_char(buf, size, &pos, spec);
            break;
        }
    }

    size_t end = (pos < size) ? pos : (size - 1);
    buf[end] = '\0';
    return (int)pos;
}

int snprintf(char *buf, size_t size, const char *fmt, ...) {
    __builtin_va_list ap;
    __builtin_va_start(ap, fmt);
    int r = vsnprintf(buf, size, fmt, ap);
    __builtin_va_end(ap);
    return r;
}

void kprintf(const char *fmt, ...) {
    char buf[512];
    __builtin_va_list ap;
    __builtin_va_start(ap, fmt);
    vsnprintf(buf, sizeof(buf), fmt, ap);
    __builtin_va_end(ap);

    uint64_t flags = spin_lock_irqsave(&g_print_lock);
    pl011_puts(buf);
    spin_unlock_irqrestore(&g_print_lock, flags);
}

NORETURN void kpanic(const char *fmt, ...) {
    irq_disable();
    char buf[512];
    __builtin_va_list ap;
    __builtin_va_start(ap, fmt);
    vsnprintf(buf, sizeof(buf), fmt, ap);
    __builtin_va_end(ap);

    pl011_puts("\n[KERNEL PANIC] ");
    pl011_puts(buf);
    pl011_puts("\n");
    psci_system_off();
}
