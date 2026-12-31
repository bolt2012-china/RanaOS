ENTRY(_start)

KERNEL_VIRT_BASE = 0xFFFF000000000000;
KERNEL_PHYS_BASE = 0x40100000;

SECTIONS {
    . = KERNEL_VIRT_BASE + KERNEL_PHYS_BASE;

    __kernel_virt_start = .;
    __kernel_phys_start = . - KERNEL_VIRT_BASE;

    .text : AT(ADDR(.text) - KERNEL_VIRT_BASE) {
        KEEP(*(.text.boot))
        *(.text .text.*)
    }

    . = ALIGN(4096);
    .rodata : AT(ADDR(.rodata) - KERNEL_VIRT_BASE) {
        *(.rodata .rodata.*)
    }

    . = ALIGN(4096);
    .data : AT(ADDR(.data) - KERNEL_VIRT_BASE) {
        *(.data .data.*)
    }

    . = ALIGN(4096);
    .boot_pt (NOLOAD) : AT(ADDR(.boot_pt) - KERNEL_VIRT_BASE) {
        __boot_pt_start = .;
        *(.boot_pt)
        __boot_pt_end = .;
    }

    . = ALIGN(4096);
    .bss (NOLOAD) : AT(ADDR(.bss) - KERNEL_VIRT_BASE) {
        __bss_start = .;
        *(.bss .bss.*)
        *(COMMON)
        . = ALIGN(4096);
        __bss_end = .;
    }

    . = ALIGN(4096);
    __kernel_virt_end = .;
    __kernel_phys_end = . - KERNEL_VIRT_BASE;

    /DISCARD/ : {
        *(.comment)
        *(.note*)
        *(.eh_frame*)
    }
}
