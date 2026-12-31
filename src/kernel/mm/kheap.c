#include "kernel.h"

/*
 * Dual-path Kernel Heap Allocator:
 * - Allocations <= 32 KB use a coalescing free-list heap backed by PMM chunks.
 * - Allocations > 32 KB are served directly from PMM contiguous pages with a
 *   1-page header for O(1) free and zero heap fragmentation (ideal for GBA ROMs,
 *   decoded music buffers, and VirtIO DMA rings).
 */

#define HEAP_MAGIC_SMALL  0x52414E41U /* "RANA" */
#define HEAP_MAGIC_LARGE  0x4C415247U /* "LARG" */
#define HEAP_LARGE_THRESH (32U * 1024U)
#define HEAP_GROW_PAGES   256U        /* 1 MB per heap chunk */

typedef struct block_hdr {
    uint32_t          magic;
    uint32_t          is_free;
    size_t            size; /* usable payload size */
    struct block_hdr *next;
    struct block_hdr *prev;
} block_hdr_t;

typedef struct large_hdr {
    uint32_t magic;
    uint32_t reserved;
    size_t   total_pages;
    size_t   req_size;
    uintptr_t base_pa;
} large_hdr_t;

static block_hdr_t *g_head = NULL;
static size_t       g_used_bytes = 0;
static spinlock_t   g_heap_lock = SPINLOCK_INIT;

static bool heap_grow_locked(size_t min_bytes) {
    size_t pages = (min_bytes + sizeof(block_hdr_t) + PAGE_SIZE - 1) / PAGE_SIZE;
    if (pages < HEAP_GROW_PAGES) pages = HEAP_GROW_PAGES;
    uintptr_t pa = pmm_alloc_pages(pages);
    if (!pa) return false;

    block_hdr_t *blk = (block_hdr_t *)PA_TO_VA(pa);
    blk->magic = HEAP_MAGIC_SMALL;
    blk->is_free = 1;
    blk->size = pages * PAGE_SIZE - sizeof(block_hdr_t);
    blk->next = g_head;
    blk->prev = NULL;
    if (g_head) g_head->prev = blk;
    g_head = blk;
    return true;
}

void kheap_init(void) {
    uint64_t flags = spin_lock_irqsave(&g_heap_lock);
    if (!heap_grow_locked(HEAP_GROW_PAGES * PAGE_SIZE)) {
        spin_unlock_irqrestore(&g_heap_lock, flags);
        kpanic("kheap_init: failed to allocate initial heap chunk");
    }
    spin_unlock_irqrestore(&g_heap_lock, flags);
}

void *kmalloc(size_t size) {
    if (size == 0) size = 16;
    size = ALIGN_UP(size, 16);

    if (size > HEAP_LARGE_THRESH) {
        /* Large allocation directly from PMM */
        size_t total_pages = (size + PAGE_SIZE + PAGE_SIZE - 1) / PAGE_SIZE;
        uintptr_t pa = pmm_alloc_pages(total_pages);
        if (!pa) return NULL;

        uint8_t *base = (uint8_t *)PA_TO_VA(pa);
        large_hdr_t *lh = (large_hdr_t *)(base + PAGE_SIZE - sizeof(large_hdr_t));
        lh->magic = HEAP_MAGIC_LARGE;
        lh->total_pages = total_pages;
        lh->req_size = size;
        lh->base_pa = pa;

        uint64_t flags = spin_lock_irqsave(&g_heap_lock);
        g_used_bytes += total_pages * PAGE_SIZE;
        spin_unlock_irqrestore(&g_heap_lock, flags);
        return (void *)(base + PAGE_SIZE);
    }

    uint64_t flags = spin_lock_irqsave(&g_heap_lock);
    for (int attempt = 0; attempt < 2; attempt++) {
        for (block_hdr_t *b = g_head; b; b = b->next) {
            if (b->is_free && b->size >= size) {
                /* Split block if remainder is meaningful */
                if (b->size >= size + sizeof(block_hdr_t) + 32) {
                    block_hdr_t *rem = (block_hdr_t *)((uint8_t *)(b + 1) + size);
                    rem->magic = HEAP_MAGIC_SMALL;
                    rem->is_free = 1;
                    rem->size = b->size - size - sizeof(block_hdr_t);
                    rem->next = b->next;
                    rem->prev = b;
                    if (b->next) b->next->prev = rem;
                    b->next = rem;
                    b->size = size;
                }
                b->is_free = 0;
                g_used_bytes += b->size;
                spin_unlock_irqrestore(&g_heap_lock, flags);
                return (void *)(b + 1);
            }
        }
        if (attempt == 0 && !heap_grow_locked(size)) {
            break;
        }
    }
    spin_unlock_irqrestore(&g_heap_lock, flags);
    return NULL;
}

void *kzalloc(size_t size) {
    void *p = kmalloc(size);
    if (p) memset(p, 0, size);
    return p;
}

void *kmalloc_aligned(size_t size, size_t align) {
    if (align <= 16) return kmalloc(size);
    if (align <= PAGE_SIZE) {
        /* Force large page-aligned allocation */
        size_t total_pages = (ALIGN_UP(size, PAGE_SIZE) / PAGE_SIZE) + 1;
        uintptr_t pa = pmm_alloc_pages(total_pages);
        if (!pa) return NULL;
        uint8_t *base = (uint8_t *)PA_TO_VA(pa);
        large_hdr_t *lh = (large_hdr_t *)(base + PAGE_SIZE - sizeof(large_hdr_t));
        lh->magic = HEAP_MAGIC_LARGE;
        lh->total_pages = total_pages;
        lh->req_size = size;
        lh->base_pa = pa;
        uint64_t flags = spin_lock_irqsave(&g_heap_lock);
        g_used_bytes += total_pages * PAGE_SIZE;
        spin_unlock_irqrestore(&g_heap_lock, flags);
        return (void *)(base + PAGE_SIZE);
    }
    return NULL;
}

void kfree(void *ptr) {
    if (!ptr) return;

    /* Check if large allocation header sits right before ptr */
    large_hdr_t *lh = (large_hdr_t *)((uint8_t *)ptr - sizeof(large_hdr_t));
    if (((uintptr_t)ptr & (PAGE_SIZE - 1)) == 0 && lh->magic == HEAP_MAGIC_LARGE) {
        uintptr_t pa = lh->base_pa;
        size_t pages = lh->total_pages;
        lh->magic = 0;
        uint64_t flags = spin_lock_irqsave(&g_heap_lock);
        if (g_used_bytes >= pages * PAGE_SIZE) g_used_bytes -= pages * PAGE_SIZE;
        spin_unlock_irqrestore(&g_heap_lock, flags);
        pmm_free_pages(pa, pages);
        return;
    }

    uint64_t flags = spin_lock_irqsave(&g_heap_lock);
    block_hdr_t *b = ((block_hdr_t *)ptr) - 1;
    if (b->magic != HEAP_MAGIC_SMALL || b->is_free) {
        spin_unlock_irqrestore(&g_heap_lock, flags);
        return;
    }
    b->is_free = 1;
    if (g_used_bytes >= b->size) g_used_bytes -= b->size;

    /* Coalesce with physically adjacent next block */
    if (b->next && b->next->is_free &&
        (uint8_t *)(b + 1) + b->size == (uint8_t *)b->next) {
        block_hdr_t *nxt = b->next;
        b->size += sizeof(block_hdr_t) + nxt->size;
        b->next = nxt->next;
        if (nxt->next) nxt->next->prev = b;
    }
    /* Coalesce with physically adjacent prev block */
    if (b->prev && b->prev->is_free &&
        (uint8_t *)(b->prev + 1) + b->prev->size == (uint8_t *)b) {
        block_hdr_t *prv = b->prev;
        prv->size += sizeof(block_hdr_t) + b->size;
        prv->next = b->next;
        if (b->next) b->next->prev = prv;
    }
    spin_unlock_irqrestore(&g_heap_lock, flags);
}

void *krealloc(void *ptr, size_t new_size) {
    if (!ptr) return kmalloc(new_size);
    if (new_size == 0) {
        kfree(ptr);
        return NULL;
    }

    size_t old_size = 0;
    large_hdr_t *lh = (large_hdr_t *)((uint8_t *)ptr - sizeof(large_hdr_t));
    if (((uintptr_t)ptr & (PAGE_SIZE - 1)) == 0 && lh->magic == HEAP_MAGIC_LARGE) {
        old_size = lh->req_size;
    } else {
        block_hdr_t *b = ((block_hdr_t *)ptr) - 1;
        if (b->magic != HEAP_MAGIC_SMALL) return NULL;
        old_size = b->size;
    }

    if (new_size <= old_size) return ptr;

    void *np = kmalloc(new_size);
    if (!np) return NULL;
    memcpy(np, ptr, old_size);
    kfree(ptr);
    return np;
}

size_t kheap_used_bytes(void) {
    return g_used_bytes;
}
