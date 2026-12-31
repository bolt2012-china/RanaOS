#ifndef RANAOS_KERNEL_H
#define RANAOS_KERNEL_H

#include "types.h"
#include "platform.h"
#include "arch.h"

/* ---------------- String & Print ---------------- */
void *memcpy(void *dst, const void *src, size_t n);
void *memmove(void *dst, const void *src, size_t n);
void *memset(void *dst, int c, size_t n);
int   memcmp(const void *a, const void *b, size_t n);
size_t strlen(const char *s);
size_t strnlen(const char *s, size_t maxlen);
int   strcmp(const char *a, const char *b);
int   strncmp(const char *a, const char *b, size_t n);
char *strcpy(char *dst, const char *src);
char *strncpy(char *dst, const char *src, size_t n);
char *strchr(const char *s, int c);
char *strrchr(const char *s, int c);
char *strstr(const char *haystack, const char *needle);

int  vsnprintf(char *buf, size_t size, const char *fmt, __builtin_va_list ap);
int  snprintf(char *buf, size_t size, const char *fmt, ...);
void kprintf(const char *fmt, ...);
NORETURN void kpanic(const char *fmt, ...);

/* ---------------- PL011 UART ---------------- */
void pl011_init(void);
void pl011_enable_irq(void);
void pl011_putc(char c);
void pl011_puts(const char *s);
int  pl011_getc_nonblock(void);
char pl011_getc_blocking(void);
void pl011_irq_handler(void);

/* ---------------- GICv2 & Timer ---------------- */
typedef void (*irq_handler_t)(uint32_t intid, void *ctx);

void gic_init_dist(void);
void gic_init_cpu(void);
void gic_register_handler(uint32_t intid, irq_handler_t fn, void *ctx);
void gic_enable_irq(uint32_t intid, uint32_t target_cpu_mask);
void gic_send_sgi(uint32_t sgi_id, uint32_t target_cpu_mask);
void gic_handle_irq(void);

void timer_init_cpu(void);
uint64_t time_us(void);
uint64_t time_ms(void);
uint64_t timer_ticks(void);
void udelay(uint64_t us);

/* ---------------- Synchronization ---------------- */
/* Test-and-test-and-set, deliberately not a ticket lock: under QEMU the host preempts vCPU threads
 * for 5-15 ms, and strict FIFO handoff to a preempted waiter stalls every other core behind it. */
typedef struct {
    volatile uint32_t locked;
} spinlock_t;

#define SPINLOCK_INIT { 0 }

void spinlock_init(spinlock_t *lk);
void spin_lock(spinlock_t *lk);
void spin_unlock(spinlock_t *lk);
uint64_t spin_lock_irqsave(spinlock_t *lk);
void spin_unlock_irqrestore(spinlock_t *lk, uint64_t flags);

struct task;
struct mutex;

typedef struct mutex {
    spinlock_t    guard;
    volatile int  locked;
    bool          pip_enabled;
    struct task  *owner;
    struct task  *waiters_head;
    struct mutex *owner_next;
    uint32_t      pi_boosts;
} mutex_t;

void mutex_init(mutex_t *m);
void mutex_init_pip(mutex_t *m, bool pip_enabled);
void mutex_lock(mutex_t *m);
void mutex_unlock(mutex_t *m);

/* ---------------- Physical & Virtual Memory ---------------- */
void pmm_init(uintptr_t phys_start, uintptr_t phys_end);
uintptr_t pmm_alloc_page(void);
uintptr_t pmm_alloc_pages(size_t count);
void pmm_free_page(uintptr_t pa);
void pmm_free_pages(uintptr_t pa, size_t count);
void pmm_page_ref_inc(uintptr_t pa);
uint16_t pmm_page_ref_dec(uintptr_t pa);
uint16_t pmm_page_ref_get(uintptr_t pa);
size_t pmm_free_page_count(void);
size_t pmm_total_page_count(void);

/* Page table permission flags for vmm_map_page */
#define VMM_READ   (1U << 0)
#define VMM_WRITE  (1U << 1)
#define VMM_EXEC   (1U << 2)
#define VMM_USER   (1U << 3)
#define VMM_DEVICE (1U << 4)

/* User Virtual Memory Area (VMA) for Demand Paging & COW fork() */
#define MAX_VMAS    16
#define VMA_READ    VMM_READ
#define VMA_WRITE   VMM_WRITE
#define VMA_EXEC    VMM_EXEC
#define VMA_ANON    (1U << 3)
#define VMA_STACK   (1U << 4)
#define USER_MMAP_BASE 0x10000000ULL

typedef struct {
    uintptr_t start;
    uintptr_t end;
    uint32_t  flags;
    bool      used;
} vma_t;

typedef struct {
    uint64_t demand_faults;
    uint64_t cow_faults;
    uint64_t cow_in_place;
    uint64_t cow_pages_shared;
    uint64_t free_pages;
} vm_stats_t;

void vmm_init(void);
uintptr_t vmm_create_user_as(void);
void vmm_destroy_user_as(uintptr_t l0_pa);
int  vmm_map_page(uintptr_t l0_pa, uintptr_t va, uintptr_t pa, uint32_t flags);
void vmm_unmap_range(uintptr_t l0_pa, uintptr_t start, uintptr_t end);
uintptr_t vmm_translate(uintptr_t l0_pa, uintptr_t va, uint32_t *out_flags);
bool vmm_validate_user_buf(uintptr_t l0_pa, uintptr_t va, size_t len, bool write);
bool vmm_ensure_user_buf(struct task *t, uintptr_t va, size_t len, bool write);
uintptr_t vmm_clone_user_as_cow(uintptr_t src_l0_pa, uint32_t *out_shared_pages);
int  vmm_handle_user_fault(struct task *t, uintptr_t far, uint64_t esr);
int  vmm_add_vma(struct task *t, uintptr_t start, uintptr_t end, uint32_t flags);
vma_t *vmm_find_vma(struct task *t, uintptr_t va);
int  vmm_remove_vma(struct task *t, uintptr_t start, uintptr_t len);
void vmm_get_stats(vm_stats_t *out);
uintptr_t vmm_empty_ttbr0(void);

void  kheap_init(void);
void *kmalloc(size_t size);
void *kzalloc(size_t size);
void *krealloc(void *ptr, size_t size);
void *kmalloc_aligned(size_t size, size_t align);
void  kfree(void *ptr);
size_t kheap_used_bytes(void);

/* ---------------- Trap Frame & Scheduler ---------------- */
typedef struct {
    uint64_t x[31];
    uint64_t sp_el0;
    uint64_t elr_el1;
    uint64_t spsr_el1;
    uint64_t fpcr;
    uint64_t fpsr;
    uint64_t q[64]; /* 32 x 128-bit NEON/FP registers */
} trapframe_t;

typedef struct {
    uint64_t x19, x20, x21, x22, x23, x24, x25, x26, x27, x28;
    uint64_t x29; /* fp */
    uint64_t x30; /* lr */
    uint64_t sp;
    uint64_t d[8]; /* callee-saved v8..v15 low 64 bits */
} cpu_context_t;

typedef enum {
    TASK_UNUSED = 0,
    TASK_READY,
    TASK_RUNNING,
    TASK_SLEEPING,
    TASK_BLOCKED,
    TASK_ZOMBIE
} task_state_t;

typedef struct task {
    int          tid;
    int          parent_tid;
    char         name[32];
    task_state_t state;
    bool         is_user;
    uint32_t     base_priority; /* original priority (0..7, lower = higher) */
    uint32_t     priority;      /* effective priority (may be boosted by PIP) */
    uint32_t     cpu_mask;      /* allowed CPU bitmask */
    int          last_cpu;
    uint64_t     wake_us;
    uint64_t     ready_since_us;
    uint64_t     ticks_run;
    int          exit_code;
    bool         faulted;
    uint64_t     fault_esr;
    uint64_t     fault_far;

    /* PIP mutex tracking */
    struct mutex *waiting_on;
    struct mutex *held_head;
    struct task  *wait_next;

    /* User address space & VMA table */
    uintptr_t    ttbr0_pa;     /* User L0 page table PA (0 for kernel task) */
    vma_t        vmas[MAX_VMAS];
    uintptr_t    mmap_next_va;
    uint32_t     demand_faults;
    uint32_t     cow_faults;

    void        *kstack_base;
    size_t       kstack_size;
    cpu_context_t ctx;
    trapframe_t *user_tf;

    void       (*entry)(void *arg);
    void        *arg;

    struct task *next;
} task_t;

typedef struct {
    uint64_t ctx_switches[MAX_CPUS];
    uint64_t max_wake_lat_us[MAX_CPUS];
    uint64_t wake_samples[MAX_CPUS];
    uint64_t wake_lat_sum_us[MAX_CPUS];
    uint64_t pi_boosts_total;
    uint64_t audio_periods;
    uint64_t audio_max_period_us;
    uint64_t audio_deadline_misses;
} sched_perf_t;

void sched_init(void);
void sched_start_cpu(uint32_t cpu);
task_t *task_create_kernel(const char *name, void (*entry)(void *), void *arg,
                           uint32_t priority, uint32_t cpu_mask);
task_t *task_current(void);
void sched_yield(void);
void sched_sleep_ms(uint64_t ms);
void sched_tick(void);
void sched_resched_ipi(void);
void task_exit(int code);
int  task_wait(int tid, int *out_exit_code);
int  task_wait_fault_info(int tid, int *out_exit_code, bool *out_faulted, uint64_t *out_far);
void sched_dump_tasks(void);
void sched_get_cpu_loads(uint32_t out_pct[MAX_CPUS]);
void sched_get_perf(sched_perf_t *out);
void sched_record_audio_period(uint64_t period_us, bool missed);
int  proc_fork(task_t *parent);
uint32_t smp_online_cpus(void);
void smp_boot_secondaries(void);

/* Assembly context switch */
void cpu_switch_to(cpu_context_t *prev, cpu_context_t *next);
NORETURN void ret_to_user(trapframe_t *tf);

/* Kernel test mode flag (parsed from boot cmdline/DTB if present) */
extern char g_boot_cmdline[256];
const char *kernel_get_cmdline(void);

#endif /* RANAOS_KERNEL_H */
