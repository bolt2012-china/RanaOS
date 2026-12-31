#ifndef RANAOS_PLATFORM_H
#define RANAOS_PLATFORM_H

#include "types.h"

/* Higher-half kernel virtual address base (TTBR1_EL1, 48-bit VA) */
#define KERNEL_VIRT_BASE   0xFFFF000000000000ULL

#define PA_TO_VA(pa)       ((void *)((uintptr_t)(pa) + KERNEL_VIRT_BASE))
#define VA_TO_PA(va)       ((uintptr_t)(va) - KERNEL_VIRT_BASE)

/* QEMU AArch64 virt machine memory map */
#define RAM_BASE           0x40000000ULL
#define RAM_SIZE           0x20000000ULL /* 512 MB */
#define RAM_END            (RAM_BASE + RAM_SIZE)

#define KERNEL_LOAD_PA     0x40100000ULL
#define KERNEL_LOAD_VA     (KERNEL_VIRT_BASE + KERNEL_LOAD_PA)

/* GICv2 MMIO bases */
#define GICD_PA            0x08000000ULL
#define GICC_PA            0x08010000ULL
#define GICD_VA            (KERNEL_VIRT_BASE + GICD_PA)
#define GICC_VA            (KERNEL_VIRT_BASE + GICC_PA)

/* PL011 UART0 */
#define PL011_PA           0x09000000ULL
#define PL011_VA           (KERNEL_VIRT_BASE + PL011_PA)
#define IRQ_PL011_UART0    33U /* SPI 1 -> 32 + 1 */

/* ARM Generic Physical Timer (Non-Secure EL1) */
#define IRQ_TIMER_PHYS     30U /* PPI 14 -> 16 + 14 */

/* Software Generated Interrupts (SGI 0..15) */
#define IRQ_IPI_RESCHED    1U

/* VirtIO MMIO region: 32 slots, stride 0x200, IRQs 48..79 */
#define VIRTIO_MMIO_PA     0x0A000000ULL
#define VIRTIO_MMIO_STRIDE 0x200ULL
#define VIRTIO_MMIO_SLOTS  32U
#define IRQ_VIRTIO_BASE    48U /* SPI 16 -> 32 + 16 */

/* SMP configuration */
#define MAX_CPUS           4U
#define PAGE_SIZE          4096ULL
#define PAGE_SHIFT         12U
#define KERNEL_STACK_SIZE  (32ULL * 1024ULL) /* 32 KB per-task kernel stack (room for mGBA/dr_mp3) */

/* Scheduler tick rate */
#define TICK_HZ            100U

/* User virtual address layout (TTBR0_EL1) */
#define USER_VA_BASE       0x0000000000400000ULL
#define USER_VA_LIMIT      0x0000000080000000ULL
#define USER_STACK_TOP     0x000000007FFF0000ULL
#define USER_STACK_PAGES   16U /* 64 KB user stack */

/* PSCI function IDs (SMC/HVC64) */
#define PSCI_CPU_ON_64     0xC4000003ULL
#define PSCI_SYSTEM_OFF    0x84000008ULL
#define PSCI_SYSTEM_RESET  0x84000009ULL

/* Core role assignments */
#define CORE_SYSTEM        0U /* Display, Input, RanaPet, Shell, IRQ */
#define CORE_GBA           1U /* Dedicated GBA Emulator core */
#define CORE_AUDIO         2U /* Dedicated BGM Decoder & Real-Time Mixer core */
#define CORE_USER          3U /* User-mode apps & background tasks */

#endif /* RANAOS_PLATFORM_H */
