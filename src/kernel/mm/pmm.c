#include "kernel.h"

/* 512 MB / 4 KB = 131072 pages -> 16 KB bitmap + 256 KB refcount array */
#define MAX_PHYS_PAGES (RAM_SIZE / PAGE_SIZE)
#define BITMAP_WORDS   (MAX_PHYS_PAGES / 64U)

static uint64_t   g_bitmap[BITMAP_WORDS];
static uint16_t   g_page_ref[MAX_PHYS_PAGES];
static uintptr_t  g_phys_base = 0;
static size_t     g_total_pages = 0;
static size_t     g_free_pages = 0;
static size_t     g_search_hint = 0;
static spinlock_t g_pmm_lock = SPINLOCK_INIT;

static inline bool bit_test(size_t idx) {
    return (g_bitmap[idx >> 6] & (1ULL << (idx & 63U))) != 0;
}

static inline void bit_set(size_t idx) {
    g_bitmap[idx >> 6] |= (1ULL << (idx & 63U));
}

static inline void bit_clear(size_t idx) {
    g_bitmap[idx >> 6] &= ~(1ULL << (idx & 63U));
}

void pmm_init(uintptr_t phys_start, uintptr_t phys_end) {
    phys_start = ALIGN_UP(phys_start, PAGE_SIZE);
    phys_end = ALIGN_DOWN(phys_end, PAGE_SIZE);
    if (phys_end <= phys_start) {
        kpanic("pmm_init: invalid range 0x%lx..0x%lx", phys_start, phys_end);
    }

    g_phys_base = phys_start;
    g_total_pages = (phys_end - phys_start) / PAGE_SIZE;
    if (g_total_pages > MAX_PHYS_PAGES) {
        g_total_pages = MAX_PHYS_PAGES;
    }

    memset(g_bitmap, 0, sizeof(g_bitmap));
    memset(g_page_ref, 0, sizeof(g_page_ref));
    for (size_t i = g_total_pages; i < MAX_PHYS_PAGES; i++) {
        bit_set(i);
    }
    g_free_pages = g_total_pages;
    g_search_hint = 0;
}

uintptr_t pmm_alloc_pages(size_t count) {
    if (count == 0 || count > g_total_pages) return 0;

    uint64_t flags = spin_lock_irqsave(&g_pmm_lock);
    if (count > g_free_pages) {
        spin_unlock_irqrestore(&g_pmm_lock, flags);
        return 0;
    }

    size_t found = SIZE_MAX;
    for (int pass = 0; pass < 2 && found == SIZE_MAX; pass++) {
        size_t start = (pass == 0) ? g_search_hint : 0;
        size_t limit = (pass == 0) ? g_total_pages : MIN(g_search_hint + count, g_total_pages);
        size_t run = 0;
        size_t run_start = start;

        for (size_t i = start; i < limit; i++) {
            if (run == 0 && (i & 63U) == 0 && g_bitmap[i >> 6] == UINT64_MAX) {
                i += 63U;
                continue;
            }
            if (!bit_test(i)) {
                if (run == 0) run_start = i;
                run++;
                if (run == count) {
                    found = run_start;
                    break;
                }
            } else {
                run = 0;
            }
        }
    }

    if (found == SIZE_MAX) {
        spin_unlock_irqrestore(&g_pmm_lock, flags);
        return 0;
    }

    for (size_t i = 0; i < count; i++) {
        bit_set(found + i);
        g_page_ref[found + i] = 1;
    }
    g_free_pages -= count;
    g_search_hint = (found + count < g_total_pages) ? (found + count) : 0;
    spin_unlock_irqrestore(&g_pmm_lock, flags);

    uintptr_t pa = g_phys_base + found * PAGE_SIZE;
    memset(PA_TO_VA(pa), 0, count * PAGE_SIZE);
    return pa;
}

uintptr_t pmm_alloc_page(void) {
    return pmm_alloc_pages(1);
}

void pmm_page_ref_inc(uintptr_t pa) {
    if (pa < g_phys_base || (pa & (PAGE_SIZE - 1)) != 0) return;
    size_t idx = (pa - g_phys_base) / PAGE_SIZE;
    if (idx >= g_total_pages) return;

    uint64_t flags = spin_lock_irqsave(&g_pmm_lock);
    if (bit_test(idx) && g_page_ref[idx] < UINT16_MAX) {
        g_page_ref[idx]++;
    }
    spin_unlock_irqrestore(&g_pmm_lock, flags);
}

uint16_t pmm_page_ref_dec(uintptr_t pa) {
    if (pa < g_phys_base || (pa & (PAGE_SIZE - 1)) != 0) return 0;
    size_t idx = (pa - g_phys_base) / PAGE_SIZE;
    if (idx >= g_total_pages) return 0;

    uint16_t rem = 0;
    uint64_t flags = spin_lock_irqsave(&g_pmm_lock);
    if (bit_test(idx)) {
        if (g_page_ref[idx] > 1) {
            g_page_ref[idx]--;
            rem = g_page_ref[idx];
        } else {
            g_page_ref[idx] = 0;
            bit_clear(idx);
            g_free_pages++;
            if (idx < g_search_hint) g_search_hint = idx;
            rem = 0;
        }
    }
    spin_unlock_irqrestore(&g_pmm_lock, flags);
    return rem;
}

uint16_t pmm_page_ref_get(uintptr_t pa) {
    if (pa < g_phys_base || (pa & (PAGE_SIZE - 1)) != 0) return 0;
    size_t idx = (pa - g_phys_base) / PAGE_SIZE;
    if (idx >= g_total_pages) return 0;

    uint64_t flags = spin_lock_irqsave(&g_pmm_lock);
    uint16_t r = bit_test(idx) ? g_page_ref[idx] : 0;
    spin_unlock_irqrestore(&g_pmm_lock, flags);
    return r;
}

void pmm_free_pages(uintptr_t pa, size_t count) {
    if (pa == 0 || count == 0) return;
    if (pa < g_phys_base || (pa & (PAGE_SIZE - 1)) != 0) return;

    size_t idx = (pa - g_phys_base) / PAGE_SIZE;
    if (idx + count > g_total_pages) return;

    uint64_t flags = spin_lock_irqsave(&g_pmm_lock);
    for (size_t i = 0; i < count; i++) {
        if (bit_test(idx + i)) {
            if (g_page_ref[idx + i] > 1) {
                g_page_ref[idx + i]--;
            } else {
                g_page_ref[idx + i] = 0;
                bit_clear(idx + i);
                g_free_pages++;
            }
        }
    }
    if (idx < g_search_hint) g_search_hint = idx;
    spin_unlock_irqrestore(&g_pmm_lock, flags);
}

void pmm_free_page(uintptr_t pa) {
    pmm_page_ref_dec(pa);
}

size_t pmm_free_page_count(void) {
    return g_free_pages;
}

size_t pmm_total_page_count(void) {
    return g_total_pages;
}
