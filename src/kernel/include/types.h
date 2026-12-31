#ifndef RANAOS_TYPES_H
#define RANAOS_TYPES_H

#include <stdint.h>
#include <stddef.h>
#include <stdbool.h>

typedef long ssize_t;

#define ARRAY_SIZE(a)    (sizeof(a) / sizeof((a)[0]))
#define ALIGN_UP(x, a)   (((x) + ((a) - 1)) & ~((a) - 1))
#define ALIGN_DOWN(x, a) ((x) & ~((a) - 1))
#define MIN(a, b)        ((a) < (b) ? (a) : (b))
#define MAX(a, b)        ((a) > (b) ? (a) : (b))

#define PACKED     __attribute__((packed))
#define ALIGNED(n) __attribute__((aligned(n)))
#define UNUSED     __attribute__((unused))
#define NORETURN   __attribute__((noreturn))

#endif /* RANAOS_TYPES_H */
