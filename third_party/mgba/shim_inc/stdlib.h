#ifndef SHIM_STDLIB_H
#define SHIM_STDLIB_H
#include <stddef.h>
#include <stdint.h>

void *malloc(size_t size);
void *calloc(size_t nmemb, size_t size);
void *realloc(void *ptr, size_t size);
void  free(void *ptr);
void  abort(void);
void  exit(int status);
typedef struct { int quot; int rem; } div_t;
static inline div_t div(int numer, int denom) {
    div_t r = { numer / denom, numer % denom };
    return r;
}
int   abs(int j);
long  labs(long j);
int   atoi(const char *nptr);
long  strtol(const char *nptr, char **endptr, int base);
unsigned long strtoul(const char *nptr, char **endptr, int base);
long long strtoll(const char *nptr, char **endptr, int base);
unsigned long long strtoull(const char *nptr, char **endptr, int base);
void  qsort(void *base, size_t nmemb, size_t size, int (*compar)(const void *, const void *));
int   rand(void);
void  srand(unsigned int seed);
#endif
