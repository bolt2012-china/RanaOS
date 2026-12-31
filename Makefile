CROSS   ?= aarch64-linux-gnu-
CC      := $(CROSS)gcc
AS      := $(CROSS)gcc
LD      := $(CROSS)ld
OBJCOPY := $(CROSS)objcopy
QEMU    ?= qemu-system-aarch64
PYTHON  ?= python3

BUILD_DIR := build
KERN_DIR  := src/kernel
USER_DIR  := src/user
GBA_DIR   := src/apps/gba
TEST_DIR  := tests
MGBA_DIR  := third_party/mgba
RES_DIR   := resources

cc-option = $(shell $(CC) $(1) -E -x c /dev/null >/dev/null 2>&1 && echo $(1))

# Distro toolchains (e.g. Ubuntu 24.04 GCC 13) enable outline atomics and
# _FORTIFY_SOURCE by default; both call libgcc/glibc helpers absent on bare metal.
BAREMETAL_FLAGS := -U_FORTIFY_SOURCE -D_FORTIFY_SOURCE=0 -fno-stack-clash-protection \
                   $(call cc-option,-mno-outline-atomics) $(call cc-option,-mbranch-protection=none)

CFLAGS := -ffreestanding -nostdlib -nostartfiles -fno-pic -fno-pie -fno-stack-protector \
          -Wall -Wextra -Wno-unused-parameter -O2 -march=armv8-a -fno-omit-frame-pointer \
          $(BAREMETAL_FLAGS) -MMD -MP -I$(KERN_DIR)/include
ASFLAGS := -ffreestanding -nostdlib -march=armv8-a -I$(KERN_DIR)/include
LDFLAGS := -nostdlib -T $(KERN_DIR)/arch/aarch64/linker.ld

MGBA_CFLAGS := -ffreestanding -nostdlib -nostartfiles -fno-pic -fno-pie -fno-stack-protector \
               -O2 -fno-strict-aliasing -march=armv8-a -std=c11 -Wno-all -Wno-extra $(BAREMETAL_FLAGS) \
               -DMINIMAL_CORE=2 -DDISABLE_THREADING=1 -DM_CORE_GBA=1 -DHAVE_POPCOUNT32=1 -DHAVE_LOCALTIME_R=1 \
               -I$(MGBA_DIR)/shim_inc -I$(MGBA_DIR)/include -I$(MGBA_DIR)/src

UCFLAGS := -ffreestanding -nostdlib -nostartfiles -fno-pic -fno-pie -fno-stack-protector \
           -Wall -Wextra -O2 -march=armv8-a $(BAREMETAL_FLAGS) -I$(USER_DIR)/ulib
ULDFLAGS := -nostdlib -T $(USER_DIR)/user.ld

KERN_S_SRCS := \
	$(KERN_DIR)/arch/aarch64/boot.S \
	$(KERN_DIR)/arch/aarch64/vectors.S

KERN_C_SRCS := \
	$(KERN_DIR)/arch/aarch64/gicv2.c \
	$(KERN_DIR)/arch/aarch64/timer.c \
	$(KERN_DIR)/arch/aarch64/psci.c \
	$(KERN_DIR)/arch/aarch64/trap.c \
	$(KERN_DIR)/lib/string.c \
	$(KERN_DIR)/lib/kprintf.c \
	$(KERN_DIR)/lib/libc_shim.c \
	$(KERN_DIR)/drivers/pl011.c \
	$(KERN_DIR)/drivers/virtio_mmio.c \
	$(KERN_DIR)/drivers/virtio_blk.c \
	$(KERN_DIR)/drivers/virtio_gpu.c \
	$(KERN_DIR)/drivers/virtio_input.c \
	$(KERN_DIR)/drivers/virtio_snd.c \
	$(KERN_DIR)/drivers/virtio_serial.c \
	$(KERN_DIR)/drivers/ranapet.c \
	$(KERN_DIR)/drivers/ranalink.c \
	$(KERN_DIR)/drivers/gpu_sched.c \
	$(KERN_DIR)/mm/pmm.c \
	$(KERN_DIR)/mm/vmm.c \
	$(KERN_DIR)/mm/kheap.c \
	$(KERN_DIR)/sched/sync.c \
	$(KERN_DIR)/sched/sched.c \
	$(KERN_DIR)/fs/simplefs.c \
	$(KERN_DIR)/audio/mixer.c \
	$(KERN_DIR)/ui/font8x16.c \
	$(KERN_DIR)/ui/compositor.c \
	$(KERN_DIR)/proc/proc.c \
	$(KERN_DIR)/syscall/syscall.c \
	$(TEST_DIR)/kernel/kernel_tests.c \
	$(KERN_DIR)/main.c

MGBA_C_SRCS := \
	$(MGBA_DIR)/src/arm/arm.c \
	$(MGBA_DIR)/src/arm/decoder.c \
	$(MGBA_DIR)/src/arm/decoder-arm.c \
	$(MGBA_DIR)/src/arm/decoder-thumb.c \
	$(MGBA_DIR)/src/arm/isa-arm.c \
	$(MGBA_DIR)/src/arm/isa-thumb.c \
	$(MGBA_DIR)/src/core/bitmap-cache.c \
	$(MGBA_DIR)/src/core/cache-set.c \
	$(MGBA_DIR)/src/core/cheats.c \
	$(MGBA_DIR)/src/core/config.c \
	$(MGBA_DIR)/src/core/core.c \
	$(MGBA_DIR)/src/core/input.c \
	$(MGBA_DIR)/src/core/interface.c \
	$(MGBA_DIR)/src/core/log.c \
	$(MGBA_DIR)/src/core/map-cache.c \
	$(MGBA_DIR)/src/core/serialize.c \
	$(MGBA_DIR)/src/core/sync.c \
	$(MGBA_DIR)/src/core/tile-cache.c \
	$(MGBA_DIR)/src/core/timing.c \
	$(MGBA_DIR)/src/core/version.c \
	$(MGBA_DIR)/src/gb/audio.c \
	$(MGBA_DIR)/src/gba/audio.c \
	$(MGBA_DIR)/src/gba/bios.c \
	$(MGBA_DIR)/src/gba/cheats.c \
	$(MGBA_DIR)/src/gba/cheats/codebreaker.c \
	$(MGBA_DIR)/src/gba/cheats/gameshark.c \
	$(MGBA_DIR)/src/gba/cheats/parv3.c \
	$(MGBA_DIR)/src/gba/core.c \
	$(MGBA_DIR)/src/gba/dma.c \
	$(MGBA_DIR)/src/gba/gba.c \
	$(MGBA_DIR)/src/gba/hle-bios.c \
	$(MGBA_DIR)/src/gba/input.c \
	$(MGBA_DIR)/src/gba/io.c \
	$(MGBA_DIR)/src/gba/memory.c \
	$(MGBA_DIR)/src/gba/overrides.c \
	$(MGBA_DIR)/src/gba/savedata.c \
	$(MGBA_DIR)/src/gba/serialize.c \
	$(MGBA_DIR)/src/gba/sio.c \
	$(MGBA_DIR)/src/gba/sio/gbp.c \
	$(MGBA_DIR)/src/gba/timer.c \
	$(MGBA_DIR)/src/gba/video.c \
	$(MGBA_DIR)/src/gba/cart/gpio.c \
	$(MGBA_DIR)/src/gba/cart/matrix.c \
	$(MGBA_DIR)/src/gba/cart/vfame.c \
	$(MGBA_DIR)/src/gba/cart/ereader.c \
	$(MGBA_DIR)/src/gba/renderers/cache-set.c \
	$(MGBA_DIR)/src/gba/renderers/common.c \
	$(MGBA_DIR)/src/gba/renderers/software-bg.c \
	$(MGBA_DIR)/src/gba/renderers/software-mode0.c \
	$(MGBA_DIR)/src/gba/renderers/software-obj.c \
	$(MGBA_DIR)/src/gba/renderers/video-software.c \
	$(MGBA_DIR)/src/util/circle-buffer.c \
	$(MGBA_DIR)/src/util/configuration.c \
	$(MGBA_DIR)/src/util/crc32.c \
	$(MGBA_DIR)/src/util/formatting.c \
	$(MGBA_DIR)/src/util/gbk-table.c \
	$(MGBA_DIR)/src/util/hash.c \
	$(MGBA_DIR)/src/util/patch.c \
	$(MGBA_DIR)/src/util/patch-ips.c \
	$(MGBA_DIR)/src/util/patch-ups.c \
	$(MGBA_DIR)/src/util/patch-fast.c \
	$(MGBA_DIR)/src/util/ring-fifo.c \
	$(MGBA_DIR)/src/util/string.c \
	$(MGBA_DIR)/src/util/table.c \
	$(MGBA_DIR)/src/util/vfs.c \
	$(MGBA_DIR)/src/util/vfs/vfs-mem.c \
	$(MGBA_DIR)/src/util/vfs/vfs-fifo.c \
	$(MGBA_DIR)/src/third-party/inih/ini.c \
	$(MGBA_DIR)/src/third-party/blip_buf/blip_buf.c

GBA_C_SRCS := $(GBA_DIR)/gba_host.c

KERN_OBJS := $(patsubst %.S,$(BUILD_DIR)/%.o,$(KERN_S_SRCS)) \
             $(patsubst %.c,$(BUILD_DIR)/%.o,$(KERN_C_SRCS)) \
             $(patsubst %.c,$(BUILD_DIR)/%.o,$(MGBA_C_SRCS)) \
             $(patsubst %.c,$(BUILD_DIR)/%.o,$(GBA_C_SRCS))

KERNEL_ELF := $(BUILD_DIR)/ranaos.elf

ULIB_OBJS := $(BUILD_DIR)/user/start.o $(BUILD_DIR)/user/ulib.o
USER_ELFS := \
	$(BUILD_DIR)/user/shell.elf \
	$(BUILD_DIR)/user/petctl.elf \
	$(BUILD_DIR)/user/test_isolation.elf \
	$(BUILD_DIR)/user/test_syscall.elf \
	$(BUILD_DIR)/user/test_vm.elf \
	$(BUILD_DIR)/user/test_gpu.elf

MUSIC_FILES := $(RES_DIR)/music/01_haruhikage.wav $(RES_DIR)/music/02_starlight_run.wav
DISK_IMG := $(RES_DIR)/disk.img

.PHONY: all clean disk music smoke test run

all: $(KERNEL_ELF) $(USER_ELFS) $(DISK_IMG)

$(BUILD_DIR)/%.o: %.S
	@mkdir -p $(dir $@)
	$(AS) $(ASFLAGS) -c $< -o $@

$(BUILD_DIR)/$(KERN_DIR)/audio/mixer.o: $(KERN_DIR)/audio/mixer.c third_party/dr_mp3/dr_mp3.h
	@mkdir -p $(dir $@)
	$(CC) $(CFLAGS) -Wno-unused-function -Wno-sign-compare -c $< -o $@

$(BUILD_DIR)/$(MGBA_DIR)/%.o: $(MGBA_DIR)/%.c
	@mkdir -p $(dir $@)
	$(CC) $(MGBA_CFLAGS) -c $< -o $@

$(BUILD_DIR)/$(GBA_DIR)/%.o: $(GBA_DIR)/%.c
	@mkdir -p $(dir $@)
	$(CC) $(CFLAGS) -DMINIMAL_CORE=2 -DDISABLE_THREADING=1 -DM_CORE_GBA=1 -I$(MGBA_DIR)/shim_inc -I$(MGBA_DIR)/include -I$(MGBA_DIR)/src -I$(GBA_DIR) -c $< -o $@

$(BUILD_DIR)/$(KERN_DIR)/ui/compositor.o: $(KERN_DIR)/ui/rana_oled_faces.h

$(BUILD_DIR)/%.o: %.c
	@mkdir -p $(dir $@)
	$(CC) $(CFLAGS) -I$(GBA_DIR) -c $< -o $@

$(KERNEL_ELF): $(KERN_OBJS) $(KERN_DIR)/arch/aarch64/linker.ld
	@mkdir -p $(dir $@)
	$(LD) $(LDFLAGS) -o $@ $(KERN_OBJS)

$(BUILD_DIR)/user/start.o: $(USER_DIR)/ulib/start.S
	@mkdir -p $(dir $@)
	$(AS) $(ASFLAGS) -c $< -o $@

$(BUILD_DIR)/user/ulib.o: $(USER_DIR)/ulib/ulib.c $(USER_DIR)/ulib/ulib.h
	@mkdir -p $(dir $@)
	$(CC) $(UCFLAGS) -c $< -o $@

$(BUILD_DIR)/user/shell.elf: $(USER_DIR)/shell/shell.c $(ULIB_OBJS) $(USER_DIR)/user.ld
	@mkdir -p $(dir $@)
	$(CC) $(UCFLAGS) -c $< -o $(BUILD_DIR)/user/shell.o
	$(LD) $(ULDFLAGS) -o $@ $(ULIB_OBJS) $(BUILD_DIR)/user/shell.o

$(BUILD_DIR)/user/petctl.elf: $(USER_DIR)/petctl/petctl.c $(ULIB_OBJS) $(USER_DIR)/user.ld
	@mkdir -p $(dir $@)
	$(CC) $(UCFLAGS) -c $< -o $(BUILD_DIR)/user/petctl.o
	$(LD) $(ULDFLAGS) -o $@ $(ULIB_OBJS) $(BUILD_DIR)/user/petctl.o

$(BUILD_DIR)/user/test_%.elf: $(TEST_DIR)/apps/test_%.c $(ULIB_OBJS) $(USER_DIR)/user.ld
	@mkdir -p $(dir $@)
	$(CC) $(UCFLAGS) -c $< -o $(BUILD_DIR)/user/test_$*.o
	$(LD) $(ULDFLAGS) -o $@ $(ULIB_OBJS) $(BUILD_DIR)/user/test_$*.o

$(RES_DIR)/music/02_starlight_run.wav: scripts/gen_demo_music.py
	$(PYTHON) scripts/gen_demo_music.py

$(RES_DIR)/music/01_haruhikage.wav:
	@test -f $@ || (echo "Missing $@ — convert haruhikage to resources/music/01_haruhikage.wav" && exit 1)

music: $(MUSIC_FILES)

$(DISK_IMG): $(USER_ELFS) $(MUSIC_FILES) $(wildcard $(RES_DIR)/roms/*.gba) $(wildcard $(RES_DIR)/sfx/*.mp3) scripts/mkfs.py
	$(PYTHON) scripts/mkfs.py --create $(DISK_IMG) --size-mb 32 \
		--add /bin/shell.elf=$(BUILD_DIR)/user/shell.elf \
		--add /bin/petctl.elf=$(BUILD_DIR)/user/petctl.elf \
		--add /bin/test_isolation.elf=$(BUILD_DIR)/user/test_isolation.elf \
		--add /bin/test_syscall.elf=$(BUILD_DIR)/user/test_syscall.elf \
		--add /bin/test_vm.elf=$(BUILD_DIR)/user/test_vm.elf \
		--add /bin/test_gpu.elf=$(BUILD_DIR)/user/test_gpu.elf \
		$(foreach f,$(sort $(wildcard $(RES_DIR)/music/*.wav $(RES_DIR)/music/*.mp3)),--add /music/$(notdir $(f))=$(f)) \
		$(foreach f,$(sort $(wildcard $(RES_DIR)/sfx/*.mp3 $(RES_DIR)/sfx/*.wav)),--add /sfx/$(notdir $(f))=$(f)) \
		$(if $(wildcard $(RES_DIR)/roms/game.gba),--add /roms/game.gba=$(RES_DIR)/roms/game.gba,)

disk: $(DISK_IMG)

smoke: $(KERNEL_ELF) $(DISK_IMG)
	rm -f $(BUILD_DIR)/smoke_out.wav
	$(QEMU) -machine virt,gic-version=2 -cpu cortex-a72 -smp 4 -m 512M \
		-global virtio-mmio.force-legacy=false \
		-drive file=$(DISK_IMG),if=none,format=raw,id=hd0 \
		-device virtio-blk-device,drive=hd0 \
		-device virtio-gpu-device \
		-device virtio-keyboard-device \
		-audiodev wav,id=snd0,path=$(BUILD_DIR)/smoke_out.wav,out.frequency=48000,out.channels=2 \
		-device virtio-sound-device,audiodev=snd0 \
		-display none -serial stdio -monitor none \
		-kernel $(KERNEL_ELF) -append "phase4_smoke"

test: all
	$(PYTHON) scripts/run_tests.py --no-build

run: all
	bash scripts/run_qemu.sh $(ARGS)

clean:
	rm -rf $(BUILD_DIR) $(DISK_IMG)

-include $(KERN_OBJS:.o=.d)
