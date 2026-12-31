#include "kernel.h"
#include "fs.h"
#define __KERNEL__
#include "syscall.h"

extern task_t *sched_alloc_user_task(const char *name, uintptr_t ttbr0_pa,
                                     void (*entry)(void *), void *arg,
                                     uint32_t priority, uint32_t cpu_mask);
extern void    sched_make_ready(task_t *t);

/* Minimal ELF64 definitions */
#define EI_NIDENT  16
#define ET_EXEC    2
#define EM_AARCH64 183
#define PT_LOAD    1
#define PF_X       1
#define PF_W       2
#define PF_R       4

typedef struct PACKED {
    uint8_t  e_ident[EI_NIDENT];
    uint16_t e_type;
    uint16_t e_machine;
    uint32_t e_version;
    uint64_t e_entry;
    uint64_t e_phoff;
    uint64_t e_shoff;
    uint32_t e_flags;
    uint16_t e_ehsize;
    uint16_t e_phentsize;
    uint16_t e_phnum;
    uint16_t e_shentsize;
    uint16_t e_shnum;
    uint16_t e_shstrndx;
} elf64_ehdr_t;

typedef struct PACKED {
    uint32_t p_type;
    uint32_t p_flags;
    uint64_t p_offset;
    uint64_t p_vaddr;
    uint64_t p_paddr;
    uint64_t p_filesz;
    uint64_t p_memsz;
    uint64_t p_align;
} elf64_phdr_t;

typedef struct {
    uintptr_t entry_va;
    uintptr_t user_sp;
} user_launch_t;

static void user_task_bootstrap(void *arg) {
    user_launch_t *ul = (user_launch_t *)arg;
    uintptr_t entry_va = ul->entry_va;
    uintptr_t user_sp  = ul->user_sp;
    kfree(ul);

    trapframe_t tf;
    memset(&tf, 0, sizeof(tf));
    tf.elr_el1  = entry_va;
    tf.sp_el0   = user_sp;
    tf.spsr_el1 = 0x0ULL; /* EL0t, DAIF all unmasked */

    /* Ensure TTBR0 points to this task's user address space before eret */
    task_t *cur = task_current();
    if (cur && cur->ttbr0_pa) {
        write_ttbr0(cur->ttbr0_pa);
    }

    irq_disable();
    ret_to_user(&tf);
}

static void fork_child_bootstrap(void *arg) {
    trapframe_t *src = (trapframe_t *)arg;
    trapframe_t tf;
    memcpy(&tf, src, sizeof(tf));
    kfree(src);

    /* Ensure TTBR0 points to the child's cloned COW address space */
    task_t *cur = task_current();
    if (cur && cur->ttbr0_pa) {
        write_ttbr0(cur->ttbr0_pa);
    }

    irq_disable();
    ret_to_user(&tf);
}

/* Builds the task but leaves it unpublished (TASK_BLOCKED); caller must sched_make_ready() */
static int proc_load_elf(const char *name, const uint8_t *elf, size_t len, uint32_t cpu_mask,
                         task_t **out_task) {
    if (!elf || len < sizeof(elf64_ehdr_t)) return -1;
    const elf64_ehdr_t *eh = (const elf64_ehdr_t *)elf;

    if (eh->e_ident[0] != 0x7F || eh->e_ident[1] != 'E' ||
        eh->e_ident[2] != 'L'  || eh->e_ident[3] != 'F' ||
        eh->e_ident[4] != 2) {
        return -2;
    }
    if (eh->e_type != ET_EXEC || eh->e_machine != EM_AARCH64) {
        return -3;
    }
    if (eh->e_phoff + (size_t)eh->e_phnum * sizeof(elf64_phdr_t) > len) {
        return -4;
    }

    uintptr_t as_pa = vmm_create_user_as();
    if (!as_pa) return -5;

    const elf64_phdr_t *ph = (const elf64_phdr_t *)(elf + eh->e_phoff);
    for (uint16_t i = 0; i < eh->e_phnum; i++) {
        if (ph[i].p_type != PT_LOAD || ph[i].p_memsz == 0) continue;
        if (ph[i].p_vaddr < USER_VA_BASE ||
            ph[i].p_vaddr + ph[i].p_memsz > USER_VA_LIMIT ||
            ph[i].p_offset + ph[i].p_filesz > len) {
            vmm_destroy_user_as(as_pa);
            return -6;
        }

        uint32_t flags = VMM_USER | VMM_READ;
        if (ph[i].p_flags & PF_W) flags |= VMM_WRITE;
        if (ph[i].p_flags & PF_X) flags |= VMM_EXEC;

        uintptr_t va_start = ALIGN_DOWN(ph[i].p_vaddr, PAGE_SIZE);
        uintptr_t va_end   = ALIGN_UP(ph[i].p_vaddr + ph[i].p_memsz, PAGE_SIZE);

        for (uintptr_t va = va_start; va < va_end; va += PAGE_SIZE) {
            uintptr_t pa = vmm_translate(as_pa, va, NULL);
            if (!pa) {
                pa = pmm_alloc_page();
                if (!pa || vmm_map_page(as_pa, va, pa, flags) != 0) {
                    vmm_destroy_user_as(as_pa);
                    return -7;
                }
            } else {
                /* Page already mapped by earlier overlapping segment: merge permissions */
                uint32_t old_f = 0;
                vmm_translate(as_pa, va, &old_f);
                vmm_map_page(as_pa, va, ALIGN_DOWN(pa, PAGE_SIZE), old_f | flags);
                pa = ALIGN_DOWN(pa, PAGE_SIZE);
            }

            /* Copy intersecting portion of file data */
            uintptr_t seg_file_end = ph[i].p_vaddr + ph[i].p_filesz;
            uintptr_t copy_lo = MAX(va, ph[i].p_vaddr);
            uintptr_t copy_hi = MIN(va + PAGE_SIZE, seg_file_end);
            if (copy_lo < copy_hi) {
                size_t dst_off = copy_lo - va;
                size_t src_off = ph[i].p_offset + (copy_lo - ph[i].p_vaddr);
                memcpy((uint8_t *)PA_TO_VA(pa) + dst_off, elf + src_off, copy_hi - copy_lo);
            }
        }
    }

    /* Map 64 KB non-executable user stack */
    uintptr_t stack_base = USER_STACK_TOP - USER_STACK_PAGES * PAGE_SIZE;
    for (uint32_t p = 0; p < USER_STACK_PAGES; p++) {
        uintptr_t pa = pmm_alloc_page();
        if (!pa || vmm_map_page(as_pa, stack_base + p * PAGE_SIZE, pa,
                                VMM_USER | VMM_READ | VMM_WRITE) != 0) {
            vmm_destroy_user_as(as_pa);
            return -8;
        }
    }

    user_launch_t *ul = (user_launch_t *)kmalloc(sizeof(user_launch_t));
    if (!ul) {
        vmm_destroy_user_as(as_pa);
        return -9;
    }
    ul->entry_va = eh->e_entry;
    ul->user_sp  = USER_STACK_TOP - 16;

    task_t *t = sched_alloc_user_task(name, as_pa, user_task_bootstrap, ul, 3, cpu_mask);
    if (!t) {
        kfree(ul);
        vmm_destroy_user_as(as_pa);
        return -10;
    }

    /* Register VMAs for every PT_LOAD segment (needed for COW fork() and fault checks) */
    for (uint16_t i = 0; i < eh->e_phnum; i++) {
        if (ph[i].p_type != PT_LOAD || ph[i].p_memsz == 0) continue;
        uint32_t vflags = VMA_READ;
        if (ph[i].p_flags & PF_W) vflags |= VMA_WRITE;
        if (ph[i].p_flags & PF_X) vflags |= VMA_EXEC;
        uintptr_t va_start = ALIGN_DOWN(ph[i].p_vaddr, PAGE_SIZE);
        uintptr_t va_end   = ALIGN_UP(ph[i].p_vaddr + ph[i].p_memsz, PAGE_SIZE);
        /* Handle segments sharing a boundary page by expanding or merging existing VMA */
        if (vmm_add_vma(t, va_start, va_end, vflags) != 0) {
            for (int v = 0; v < MAX_VMAS; v++) {
                if (t->vmas[v].used && va_start < t->vmas[v].end && va_end > t->vmas[v].start) {
                    if (va_start < t->vmas[v].start) t->vmas[v].start = va_start;
                    if (va_end   > t->vmas[v].end)   t->vmas[v].end   = va_end;
                    t->vmas[v].flags |= vflags;
                    break;
                }
            }
        }
    }

    /* Register VMA for user stack */
    vmm_add_vma(t, stack_base, USER_STACK_TOP, VMA_READ | VMA_WRITE | VMA_STACK);
    t->mmap_next_va = USER_MMAP_BASE;

    *out_task = t;
    return t->tid;
}

int proc_spawn_elf_mem(const char *name, const uint8_t *elf, size_t len, uint32_t cpu_mask) {
    task_t *t = NULL;
    int tid = proc_load_elf(name, elf, len, cpu_mask, &t);
    if (tid > 0) sched_make_ready(t);
    return tid;
}

int proc_fork(task_t *parent) {
    if (!parent || !parent->is_user || !parent->ttbr0_pa || !parent->user_tf) {
        return E_INVAL;
    }

    uint32_t shared_pages = 0;
    uintptr_t child_as = vmm_clone_user_as_cow(parent->ttbr0_pa, &shared_pages);
    if (!child_as) return E_AGAIN;

    trapframe_t *child_tf = (trapframe_t *)kmalloc(sizeof(trapframe_t));
    if (!child_tf) {
        vmm_destroy_user_as(child_as);
        return E_AGAIN;
    }
    memcpy(child_tf, parent->user_tf, sizeof(trapframe_t));
    child_tf->x[0] = 0; /* POSIX fork(): return 0 in child */

    char cname[32];
    snprintf(cname, sizeof(cname), "%.24s_f", parent->name);

    task_t *child = sched_alloc_user_task(cname, child_as, fork_child_bootstrap,
                                          child_tf, parent->base_priority, parent->cpu_mask);
    if (!child) {
        kfree(child_tf);
        vmm_destroy_user_as(child_as);
        return E_AGAIN;
    }

    child->parent_tid   = parent->tid;
    child->mmap_next_va = parent->mmap_next_va;
    memcpy(child->vmas, parent->vmas, sizeof(child->vmas));

    sched_make_ready(child);
    return child->tid;
}

int proc_spawn_elf(const char *path, uint32_t cpu_mask) {
    uint8_t *buf = NULL;
    uint32_t sz = 0;
    int rc = fs_read_all(path, &buf, &sz);
    if (rc != FS_OK) {
        kprintf("[PROC] Failed to read ELF %s (rc=%d)\n", path, rc);
        return -1;
    }
    const char *base = strrchr(path, '/');
    task_t *t = NULL;
    int tid = proc_load_elf(base ? base + 1 : path, buf, sz, cpu_mask, &t);
    /* Free the file buffer before the task can run, so it never observes this release */
    kfree(buf);
    if (tid > 0) sched_make_ready(t);
    return tid;
}
