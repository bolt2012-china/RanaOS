#include "kernel.h"

/* Freestanding C runtime shim for ported third-party C libraries (mGBA) */

int errno = 0;

void *stdin = NULL;
void *stdout = NULL;
void *stderr = NULL;

void *malloc(size_t size) { return kmalloc(size); }
void *calloc(size_t nmemb, size_t size) {
    size_t total = nmemb * size;
    return kzalloc(total);
}
void *realloc(void *ptr, size_t size) { return krealloc(ptr, size); }
void  free(void *ptr) { kfree(ptr); }

/* mGBA platform memory mapping hooks -> direct page-aligned kernel RAM */
void *anonymousMemoryMap(size_t size) {
    if (size == 0) size = PAGE_SIZE;
    return kzalloc(ALIGN_UP(size, PAGE_SIZE));
}

void mappedMemoryFree(void *memory, size_t size UNUSED) {
    kfree(memory);
}

void abort(void) { kpanic("abort() called in kernel/mGBA"); }
void exit(int status) { kpanic("exit(%d) called in kernel/mGBA", status); }

int  abs(int j) { return j < 0 ? -j : j; }
long labs(long j) { return j < 0 ? -j : j; }

static int to_lower_c(int c) { return (c >= 'A' && c <= 'Z') ? (c + 32) : c; }

void *memchr(const void *s, int c, size_t n) {
    const uint8_t *p = (const uint8_t *)s;
    for (size_t i = 0; i < n; i++) {
        if (p[i] == (uint8_t)c) return (void *)(p + i);
    }
    return NULL;
}

int strcasecmp(const char *a, const char *b) {
    while (*a && to_lower_c((unsigned char)*a) == to_lower_c((unsigned char)*b)) {
        a++; b++;
    }
    return to_lower_c((unsigned char)*a) - to_lower_c((unsigned char)*b);
}

int strncasecmp(const char *a, const char *b, size_t n) {
    while (n && *a && to_lower_c((unsigned char)*a) == to_lower_c((unsigned char)*b)) {
        a++; b++; n--;
    }
    if (n == 0) return 0;
    return to_lower_c((unsigned char)*a) - to_lower_c((unsigned char)*b);
}

char *strcat(char *dst, const char *src) {
    char *p = dst + strlen(dst);
    while ((*p++ = *src++)) {}
    return dst;
}

char *strncat(char *dst, const char *src, size_t n) {
    char *p = dst + strlen(dst);
    while (n-- && *src) *p++ = *src++;
    *p = '\0';
    return dst;
}

size_t strspn(const char *s, const char *accept) {
    size_t n = 0;
    while (s[n] && strchr(accept, s[n])) n++;
    return n;
}

size_t strcspn(const char *s, const char *reject) {
    size_t n = 0;
    while (s[n] && !strchr(reject, s[n])) n++;
    return n;
}

__attribute__((weak)) char *strdup(const char *s) {
    if (!s) return NULL;
    size_t len = strlen(s) + 1;
    char *p = (char *)kmalloc(len);
    if (p) memcpy(p, s, len);
    return p;
}

__attribute__((weak)) char *strndup(const char *s, size_t n) {
    if (!s) return NULL;
    size_t len = strnlen(s, n);
    char *p = (char *)kmalloc(len + 1);
    if (p) {
        memcpy(p, s, len);
        p[len] = '\0';
    }
    return p;
}

char *strerror(int errnum UNUSED) {
    return "error";
}

static int digit_val(char c) {
    if (c >= '0' && c <= '9') return c - '0';
    if (c >= 'a' && c <= 'z') return c - 'a' + 10;
    if (c >= 'A' && c <= 'Z') return c - 'A' + 10;
    return -1;
}

unsigned long long strtoull(const char *nptr, char **endptr, int base) {
    const char *s = nptr;
    while (*s == ' ' || *s == '\t' || *s == '\n' || *s == '\r') s++;
    bool neg = false;
    if (*s == '-') { neg = true; s++; }
    else if (*s == '+') { s++; }
    if ((base == 0 || base == 16) && s[0] == '0' && (s[1] == 'x' || s[1] == 'X')) {
        base = 16; s += 2;
    } else if (base == 0 && s[0] == '0') {
        base = 8; s++;
    } else if (base == 0) {
        base = 10;
    }
    unsigned long long v = 0;
    while (*s) {
        int d = digit_val(*s);
        if (d < 0 || d >= base) break;
        v = v * (unsigned long long)base + (unsigned long long)d;
        s++;
    }
    if (endptr) *endptr = (char *)s;
    return neg ? (unsigned long long)(-(long long)v) : v;
}

long long strtoll(const char *nptr, char **endptr, int base) {
    return (long long)strtoull(nptr, endptr, base);
}

unsigned long strtoul(const char *nptr, char **endptr, int base) {
    return (unsigned long)strtoull(nptr, endptr, base);
}

long strtol(const char *nptr, char **endptr, int base) {
    return (long)strtoll(nptr, endptr, base);
}

int atoi(const char *nptr) {
    return (int)strtol(nptr, NULL, 10);
}

/* Simple in-place shell/insertion sort for qsort */
void qsort(void *base, size_t nmemb, size_t size, int (*compar)(const void *, const void *)) {
    uint8_t *arr = (uint8_t *)base;
    if (nmemb < 2 || size == 0) return;
    uint8_t *tmp = (uint8_t *)kmalloc(size);
    if (!tmp) return;
    for (size_t gap = nmemb / 2; gap > 0; gap /= 2) {
        for (size_t i = gap; i < nmemb; i++) {
            memcpy(tmp, arr + i * size, size);
            size_t j = i;
            while (j >= gap && compar(arr + (j - gap) * size, tmp) > 0) {
                memcpy(arr + j * size, arr + (j - gap) * size, size);
                j -= gap;
            }
            memcpy(arr + j * size, tmp, size);
        }
    }
    kfree(tmp);
}

static uint32_t g_rng = 0x12345678U;
void srand(unsigned int seed) { g_rng = seed ? seed : 1U; }
int rand(void) {
    g_rng = g_rng * 1664525U + 1013904223U;
    return (int)((g_rng >> 16) & 0x7FFFU);
}

int sprintf(char *buf, const char *fmt, ...) {
    __builtin_va_list ap;
    __builtin_va_start(ap, fmt);
    int r = vsnprintf(buf, 4096, fmt, ap);
    __builtin_va_end(ap);
    return r;
}

int printf(const char *fmt, ...) {
    char buf[512];
    __builtin_va_list ap;
    __builtin_va_start(ap, fmt);
    int r = vsnprintf(buf, sizeof(buf), fmt, ap);
    __builtin_va_end(ap);
    kprintf("%s", buf);
    return r;
}

int fprintf(void *f UNUSED, const char *fmt, ...) {
    char buf[512];
    __builtin_va_list ap;
    __builtin_va_start(ap, fmt);
    int r = vsnprintf(buf, sizeof(buf), fmt, ap);
    __builtin_va_end(ap);
    kprintf("%s", buf);
    return r;
}

int vprintf(const char *fmt, __builtin_va_list ap) {
    char buf[512];
    int r = vsnprintf(buf, sizeof(buf), fmt, ap);
    kprintf("%s", buf);
    return r;
}

int vfprintf(void *f UNUSED, const char *fmt, __builtin_va_list ap) {
    return vprintf(fmt, ap);
}

int sscanf(const char *str UNUSED, const char *fmt UNUSED, ...) {
    return 0;
}

void *fopen(const char *path UNUSED, const char *mode UNUSED) { return NULL; }
int   fclose(void *f UNUSED) { return 0; }
char *fgets(char *s UNUSED, int size UNUSED, void *f UNUSED) { return NULL; }

/* Time shims (backed by ARM Generic Timer) */
struct tm_shim {
    int tm_sec, tm_min, tm_hour, tm_mday, tm_mon, tm_year, tm_wday, tm_yday, tm_isdst;
};

struct timeval_shim {
    int64_t tv_sec;
    int64_t tv_usec;
};

int64_t time(int64_t *tloc) {
    int64_t sec = 1765500000LL + (int64_t)(time_ms() / 1000ULL);
    if (tloc) *tloc = sec;
    return sec;
}

__attribute__((weak)) struct tm_shim *localtime_r(const int64_t *timep, struct tm_shim *res) {
    int64_t t = timep ? *timep : time(NULL);
    memset(res, 0, sizeof(*res));
    res->tm_sec  = (int)(t % 60);
    res->tm_min  = (int)((t / 60) % 60);
    res->tm_hour = (int)((t / 3600) % 24);
    res->tm_mday = 12;
    res->tm_mon  = 11;
    res->tm_year = 126;
    res->tm_wday = 6;
    return res;
}

struct tm_shim *gmtime_r(const int64_t *timep, struct tm_shim *res) {
    return localtime_r(timep, res);
}

int64_t mktime(struct tm_shim *tm UNUSED) {
    return time(NULL);
}

int gettimeofday(struct timeval_shim *tv, void *tz UNUSED) {
    if (tv) {
        uint64_t us = time_us();
        tv->tv_sec = (int64_t)(us / 1000000ULL);
        tv->tv_usec = (int64_t)(us % 1000000ULL);
    }
    return 0;
}

/* Minimal freestanding math helpers */
double fabs(double x) { return x < 0.0 ? -x : x; }
float  fabsf(float x) { return x < 0.0f ? -x : x; }
double floor(double x) {
    int64_t i = (int64_t)x;
    return (x < (double)i) ? (double)(i - 1) : (double)i;
}
double ceil(double x) {
    int64_t i = (int64_t)x;
    return (x > (double)i) ? (double)(i + 1) : (double)i;
}
double sqrt(double x) {
    if (x <= 0.0) return 0.0;
    double r;
    __asm__("fsqrt %d0, %d1" : "=w"(r) : "w"(x));
    return r;
}
double sin(double x) {
    const double PI = 3.14159265358979323846;
    while (x > PI) x -= 2.0 * PI;
    while (x < -PI) x += 2.0 * PI;
    double x2 = x * x;
    return x * (1.0 - x2 / 6.0 * (1.0 - x2 / 20.0 * (1.0 - x2 / 42.0)));
}
double cos(double x) { return sin(x + 1.5707963267948966); }
double log2(double x) {
    if (x <= 0.0) return 0.0;
    double r = 0.0;
    while (x >= 2.0) { x *= 0.5; r += 1.0; }
    while (x < 1.0)  { x *= 2.0; r -= 1.0; }
    return r + (x - 1.0);
}
double pow(double x, double y) {
    if (y == 0.0) return 1.0;
    if (x <= 0.0) return 0.0;
    int yi = (int)y;
    double r = 1.0;
    bool neg = yi < 0;
    if (neg) yi = -yi;
    for (int i = 0; i < yi; i++) r *= x;
    return neg ? (1.0 / r) : r;
}

float sinf(float x) { return (float)sin((double)x); }
float cosf(float x) { return (float)cos((double)x); }
float exp2f(float x) {
    int xi = (int)floor((double)x);
    double frac = (double)x - (double)xi;
    double ln2 = 0.6931471805599453;
    double f = frac * ln2;
    double p = 1.0 + f * (1.0 + f * (0.5 + f * (1.0 / 6.0 + f / 24.0)));
    double scale = 1.0;
    if (xi >= 0) {
        for (int i = 0; i < xi && i < 60; i++) scale *= 2.0;
    } else {
        for (int i = 0; i < -xi && i < 60; i++) scale *= 0.5;
    }
    return (float)(scale * p);
}

float strtof(const char *nptr, char **endptr) {
    long v = strtol(nptr, endptr, 10);
    return (float)v;
}

unsigned int popcount32(uint32_t v) {
    return (unsigned int)__builtin_popcount(v);
}

void *VFileOpenFD(const char *path UNUSED, int flags UNUSED) {
    return NULL;
}
