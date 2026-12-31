#include "kernel.h"

/* AArch64 4-level 4KB page table descriptor bits */
#define PTE_VALID      (1ULL << 0)
#define PTE_TABLE      (1ULL << 1) /* L0/L1/L2 table */
#define PTE_PAGE       (1ULL << 1) /* L3 page */
#define PTE_ATTR(n)    ((uint64_t)(n) << 2)
#define PTE_AP_MASK    (3ULL << 6)
#define PTE_AP_RW_EL1  (0ULL << 6)
#define PTE_AP_RW_ALL  (1ULL << 6)
#define PTE_AP_RO_EL1  (2ULL << 6)
#define PTE_AP_RO_ALL  (3ULL << 6)
#define PTE_SH_ISH     (3ULL << 8)
#define PTE_AF         (1ULL << 10)
#define PTE_PXN        (1ULL << 53)
#define PTE_UXN        (1ULL << 54)
#define PTE_COW        (1ULL << 55) /* AArch64 OS-defined software bit for Copy-on-Write */
#define PTE_ADDR_MASK  0x0000FFFFFFFFF000ULL

static uintptr_t  g_empty_ttbr0_pa = 0;
static spinlock_t g_vm_stat_lock = SPINLOCK_INIT;
static vm_stats_t g_vm_stats;

static uint64_t *pt_next_level(uint64_t *table, size_t idx, bool create) {
    uint64_t entry = table[idx];
    if ((entry & PTE_VALID) && (entry & PTE_TABLE)) {
        return (uint64_t *)PA_TO_VA(entry & PTE_ADDR_MASK);
    }
    if (!create) return NULL;
    uintptr_t pa = pmm_alloc_page();
    if (!pa) return NULL;
    table[idx] = (pa & PTE_ADDR_MASK) | PTE_TABLE | PTE_VALID;
    return (uint64_t *)PA_TO_VA(pa);
}

static uint64_t *vmm_lookup_pte(uintptr_t l0_pa, uintptr_t va, bool create) {
    if (!l0_pa) return NULL;
    uint64_t *l0 = (uint64_t *)PA_TO_VA(l0_pa);
    uint64_t *l1 = pt_next_level(l0, (va >> 39) & 0x1FFU, create);
    if (!l1) return NULL;
    uint64_t *l2 = pt_next_level(l1, (va >> 30) & 0x1FFU, create);
    if (!l2) return NULL;
    uint64_t *l3 = pt_next_level(l2, (va >> 21) & 0x1FFU, create);
    if (!l3) return NULL;
    return &l3[(va >> 12) & 0x1FFU];
}

void vmm_init(void) {
    memset(&g_vm_stats, 0, sizeof(g_vm_stats));
    g_empty_ttbr0_pa = pmm_alloc_page();
    if (!g_empty_ttbr0_pa) {
        kpanic("vmm_init: failed to allocate empty TTBR0");
    }
    write_ttbr0(g_empty_ttbr0_pa);
}

uintptr_t vmm_empty_ttbr0(void) {
    return g_empty_ttbr0_pa;
}

uintptr_t vmm_create_user_as(void) {
    return pmm_alloc_page();
}

static void free_pt_recursive(uint64_t *table, int level) {
    for (size_t i = 0; i < 512; i++) {
        uint64_t e = table[i];
        if (!(e & PTE_VALID)) continue;
        uintptr_t pa = e & PTE_ADDR_MASK;
        if (level < 3) {
            if (e & PTE_TABLE) {
                free_pt_recursive((uint64_t *)PA_TO_VA(pa), level + 1);
                pmm_free_page(pa);
            }
        } else {
            /* Decrement refcount; frees physical frame only when last sharer exits */
            pmm_page_ref_dec(pa);
        }
    }
}

void vmm_destroy_user_as(uintptr_t l0_pa) {
    if (!l0_pa || l0_pa == g_empty_ttbr0_pa) return;
    free_pt_recursive((uint64_t *)PA_TO_VA(l0_pa), 0);
    pmm_free_page(l0_pa);
    tlb_invalidate_all();
}

int vmm_map_page(uintptr_t l0_pa, uintptr_t va, uintptr_t pa, uint32_t flags) {
    uint64_t *ptep = vmm_lookup_pte(l0_pa, va, true);
    if (!ptep) return -1;

    uint64_t pte = (pa & PTE_ADDR_MASK) | PTE_PAGE | PTE_VALID | PTE_AF;
    if (flags & VMM_DEVICE) {
        pte |= PTE_ATTR(0);
    } else {
        pte |= PTE_ATTR(1) | PTE_SH_ISH;
    }

    if (flags & VMM_USER) {
        pte |= (flags & VMM_WRITE) ? PTE_AP_RW_ALL : PTE_AP_RO_ALL;
        pte |= PTE_PXN; /* Never execute user pages in EL1 */
        if (!(flags & VMM_EXEC)) pte |= PTE_UXN;
    } else {
        pte |= (flags & VMM_WRITE) ? PTE_AP_RW_EL1 : PTE_AP_RO_EL1;
        pte |= PTE_UXN; /* Never execute kernel pages in EL0 */
        if (!(flags & VMM_EXEC)) pte |= PTE_PXN;
    }

    *ptep = pte;
    dsb_ish();
    return 0;
}

void vmm_unmap_range(uintptr_t l0_pa, uintptr_t start, uintptr_t end) {
    if (!l0_pa) return;
    start = ALIGN_DOWN(start, PAGE_SIZE);
    end   = ALIGN_UP(end, PAGE_SIZE);
    bool unmapped = false;
    for (uintptr_t va = start; va < end; va += PAGE_SIZE) {
        uint64_t *ptep = vmm_lookup_pte(l0_pa, va, false);
        if (ptep && (*ptep & PTE_VALID)) {
            uintptr_t pa = *ptep & PTE_ADDR_MASK;
            *ptep = 0;
            pmm_page_ref_dec(pa);
            unmapped = true;
        }
    }
    if (unmapped) {
        dsb_ish();
        tlb_invalidate_all();
    }
}

uintptr_t vmm_translate(uintptr_t l0_pa, uintptr_t va, uint32_t *out_flags) {
    uint64_t *ptep = vmm_lookup_pte(l0_pa, va, false);
    if (!ptep || !(*ptep & PTE_VALID)) return 0;

    uint64_t pte = *ptep;
    if (out_flags) {
        uint32_t f = VMM_READ;
        uint64_t ap = (pte >> 6) & 3ULL;
        if (ap == 1ULL || ap == 3ULL) f |= VMM_USER;
        if (ap == 0ULL || ap == 1ULL) f |= VMM_WRITE;
        if (!(pte & PTE_UXN)) f |= VMM_EXEC;
        *out_flags = f;
    }
    return (pte & PTE_ADDR_MASK) | (va & (PAGE_SIZE - 1));
}

bool vmm_validate_user_buf(uintptr_t l0_pa, uintptr_t va, size_t len, bool write) {
    if (len == 0) return true;
    if (va < USER_VA_BASE || va >= USER_VA_LIMIT) return false;
    if (va + len < va || va + len > USER_VA_LIMIT) return false;

    uintptr_t cur = ALIGN_DOWN(va, PAGE_SIZE);
    uintptr_t end = ALIGN_UP(va + len, PAGE_SIZE);
    while (cur < end) {
        uint32_t f = 0;
        uintptr_t pa = vmm_translate(l0_pa, cur, &f);
        if (!pa) return false;
        if (!(f & VMM_USER)) return false;
        if (write && !(f & VMM_WRITE)) return false;
        cur += PAGE_SIZE;
    }
    return true;
}

/* =========================================================================
 * VMA Management, Demand Paging & Copy-on-Write (COW) Clone / Fault Handler
 * ========================================================================= */
int vmm_add_vma(task_t *t, uintptr_t start, uintptr_t end, uint32_t flags) {
    if (!t || start >= end) return -1;
    start = ALIGN_DOWN(start, PAGE_SIZE);
    end   = ALIGN_UP(end, PAGE_SIZE);
    if (start < USER_VA_BASE || end > USER_VA_LIMIT) return -1;

    /* Check overlap with existing VMAs */
    for (int i = 0; i < MAX_VMAS; i++) {
        if (!t->vmas[i].used) continue;
        if (start < t->vmas[i].end && end > t->vmas[i].start) {
            /* Merge flags if identical range (overlapping ELF PT_LOAD pages) */
            if (start >= t->vmas[i].start && end <= t->vmas[i].end) {
                t->vmas[i].flags |= flags;
                return 0;
            }
            return -2;
        }
    }

    for (int i = 0; i < MAX_VMAS; i++) {
        if (!t->vmas[i].used) {
            t->vmas[i].start = start;
            t->vmas[i].end   = end;
            t->vmas[i].flags = flags;
            t->vmas[i].used  = true;
            return 0;
        }
    }
    return -3;
}

vma_t *vmm_find_vma(task_t *t, uintptr_t va) {
    if (!t) return NULL;
    for (int i = 0; i < MAX_VMAS; i++) {
        if (t->vmas[i].used && va >= t->vmas[i].start && va < t->vmas[i].end) {
            return &t->vmas[i];
        }
    }
    return NULL;
}

int vmm_remove_vma(task_t *t, uintptr_t start, uintptr_t len) {
    if (!t || len == 0) return -1;
    start = ALIGN_DOWN(start, PAGE_SIZE);
    uintptr_t end = ALIGN_UP(start + len, PAGE_SIZE);
    for (int i = 0; i < MAX_VMAS; i++) {
        if (t->vmas[i].used && t->vmas[i].start == start && t->vmas[i].end == end) {
            vmm_unmap_range(t->ttbr0_pa, start, end);
            t->vmas[i].used = false;
            return 0;
        }
    }
    return -1;
}

static int clone_pt_cow_recursive(uint64_t *src_tbl, uint64_t *dst_tbl, int level, uint32_t *shared_cnt) {
    for (size_t i = 0; i < 512; i++) {
        uint64_t e = src_tbl[i];
        if (!(e & PTE_VALID)) continue;
        uintptr_t pa = e & PTE_ADDR_MASK;

        if (level < 3) {
            if (!(e & PTE_TABLE)) continue;
            uintptr_t child_pt_pa = pmm_alloc_page();
            if (!child_pt_pa) return -1;
            dst_tbl[i] = (child_pt_pa & PTE_ADDR_MASK) | PTE_TABLE | PTE_VALID;
            if (clone_pt_cow_recursive((uint64_t *)PA_TO_VA(pa),
                                       (uint64_t *)PA_TO_VA(child_pt_pa),
                                       level + 1, shared_cnt) != 0) {
                return -1;
            }
        } else {
            /* Leaf L3 user page: increment refcount and mark writable pages RO + PTE_COW */
            pmm_page_ref_inc(pa);
            if ((e & PTE_AP_MASK) == PTE_AP_RW_ALL) {
                uint64_t cow_pte = (e & ~PTE_AP_MASK) | PTE_AP_RO_ALL | PTE_COW;
                src_tbl[i] = cow_pte;
                dst_tbl[i] = cow_pte;
            } else {
                /* Already RO (code/rodata) or already RO+COW: share directly */
                dst_tbl[i] = e;
            }
            if (shared_cnt) (*shared_cnt)++;
        }
    }
    return 0;
}

uintptr_t vmm_clone_user_as_cow(uintptr_t src_l0_pa, uint32_t *out_shared_pages) {
    if (!src_l0_pa) return 0;
    uintptr_t dst_l0_pa = vmm_create_user_as();
    if (!dst_l0_pa) return 0;

    uint32_t shared = 0;
    if (clone_pt_cow_recursive((uint64_t *)PA_TO_VA(src_l0_pa),
                               (uint64_t *)PA_TO_VA(dst_l0_pa), 0, &shared) != 0) {
        vmm_destroy_user_as(dst_l0_pa);
        return 0;
    }

    /* Flush TLBs across all CPUs so parent sees newly read-only COW PTEs */
    dsb_ish();
    tlb_invalidate_all();

    uint64_t flags = spin_lock_irqsave(&g_vm_stat_lock);
    g_vm_stats.cow_pages_shared += shared;
    spin_unlock_irqrestore(&g_vm_stat_lock, flags);

    if (out_shared_pages) *out_shared_pages = shared;
    return dst_l0_pa;
}

static int resolve_page_fault(task_t *t, uintptr_t page_va, bool is_write) {
    if (!t || !t->ttbr0_pa) return -1;
    if (page_va < USER_VA_BASE || page_va >= USER_VA_LIMIT) return -1;

    vma_t *vma = vmm_find_vma(t, page_va);
    if (!vma) return -1;
    if (is_write && !(vma->flags & VMA_WRITE)) return -1;

    uint64_t *ptep = vmm_lookup_pte(t->ttbr0_pa, page_va, false);

    /* Case 1: Demand Paging — page not yet mapped inside an anonymous/stack VMA */
    if (!ptep || !(*ptep & PTE_VALID)) {
        if (!(vma->flags & (VMA_ANON | VMA_STACK))) return -1;
        uintptr_t pa = pmm_alloc_page();
        if (!pa) return -1;
        uint32_t mflags = VMM_USER | (vma->flags & (VMM_READ | VMM_WRITE | VMM_EXEC));
        if (vmm_map_page(t->ttbr0_pa, page_va, pa, mflags) != 0) {
            pmm_page_ref_dec(pa);
            return -1;
        }
        tlb_invalidate_all();

        uint64_t flags = spin_lock_irqsave(&g_vm_stat_lock);
        g_vm_stats.demand_faults++;
        spin_unlock_irqrestore(&g_vm_stat_lock, flags);
        t->demand_faults++;
        return 0;
    }

    /* Case 2: Copy-on-Write — write fault on a valid PTE_COW shared page */
    if (is_write && (*ptep & PTE_COW)) {
        uintptr_t old_pa = *ptep & PTE_ADDR_MASK;
        uint64_t pte_attrs = (*ptep & ~(PTE_ADDR_MASK | PTE_AP_MASK | PTE_COW)) | PTE_AP_RW_ALL;

        if (pmm_page_ref_get(old_pa) <= 1) {
            /* Fast path: sole remaining owner, upgrade PTE to RW in place without copy! */
            *ptep = pte_attrs | (old_pa & PTE_ADDR_MASK);
            uint64_t flags = spin_lock_irqsave(&g_vm_stat_lock);
            g_vm_stats.cow_faults++;
            g_vm_stats.cow_in_place++;
            spin_unlock_irqrestore(&g_vm_stat_lock, flags);
        } else {
            /* Shared page: allocate private copy, migrate PTE, release old ref */
            uintptr_t new_pa = pmm_alloc_page();
            if (!new_pa) return -1;
            memcpy(PA_TO_VA(new_pa), PA_TO_VA(old_pa), PAGE_SIZE);
            *ptep = pte_attrs | (new_pa & PTE_ADDR_MASK);
            pmm_page_ref_dec(old_pa);
            uint64_t flags = spin_lock_irqsave(&g_vm_stat_lock);
            g_vm_stats.cow_faults++;
            spin_unlock_irqrestore(&g_vm_stat_lock, flags);
        }
        dsb_ish();
        tlb_invalidate_all();
        t->cow_faults++;
        return 0;
    }

    return -1;
}

int vmm_handle_user_fault(task_t *t, uintptr_t far, uint64_t esr) {
    bool is_write = ((esr >> 6) & 1ULL) != 0;
    return resolve_page_fault(t, ALIGN_DOWN(far, PAGE_SIZE), is_write);
}

/* Kernel-side user buffer validation with transparent demand-page & COW resolution */
bool vmm_ensure_user_buf(task_t *t, uintptr_t va, size_t len, bool write) {
    if (len == 0) return true;
    if (!t || !t->ttbr0_pa) return false;
    if (va < USER_VA_BASE || va >= USER_VA_LIMIT) return false;
    if (va + len < va || va + len > USER_VA_LIMIT) return false;

    uintptr_t cur = ALIGN_DOWN(va, PAGE_SIZE);
    uintptr_t end = ALIGN_UP(va + len, PAGE_SIZE);
    while (cur < end) {
        uint32_t f = 0;
        uintptr_t pa = vmm_translate(t->ttbr0_pa, cur, &f);
        if (!pa || !(f & VMM_USER) || (write && !(f & VMM_WRITE))) {
            if (resolve_page_fault(t, cur, write) != 0) {
                return false;
            }
        }
        cur += PAGE_SIZE;
    }
    return true;
}

void vmm_get_stats(vm_stats_t *out) {
    if (!out) return;
    uint64_t flags = spin_lock_irqsave(&g_vm_stat_lock);
    *out = g_vm_stats;
    spin_unlock_irqrestore(&g_vm_stat_lock, flags);
    out->free_pages = pmm_free_page_count();
}
