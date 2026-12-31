#ifndef RANAOS_SYSCALL_H
#define RANAOS_SYSCALL_H

#define SYS_EXIT        0
#define SYS_WRITE       1
#define SYS_READ        2
#define SYS_YIELD       3
#define SYS_SLEEP_MS    4
#define SYS_GETPID      5
#define SYS_GETTIME_MS  6
#define SYS_PS          7
#define SYS_FS_LIST     8
#define SYS_FS_READ     9
#define SYS_FS_WRITE    10
#define SYS_FS_DELETE   11
#define SYS_AUDIO_CTL   12
#define SYS_PET_CMD     13
#define SYS_GBA_CTL     14
#define SYS_SYSINFO     15
#define SYS_IPC_SEND    16
#define SYS_IPC_RECV    17
#define SYS_POWEROFF    18
#define SYS_FORK        19
#define SYS_WAITPID     20
#define SYS_MMAP        21
#define SYS_MUNMAP      22
#define SYS_PERF_INFO      23
#define SYS_VM_STATS       24
#define SYS_GPU_CTX_CREATE 25
#define SYS_GPU_SUBMIT     26
#define SYS_GPU_WAIT_FENCE 27
#define SYS_GPU_CTL        28

/* mmap protection flags */
#define PROT_READ       (1U << 0)
#define PROT_WRITE      (1U << 1)
#define PROT_EXEC       (1U << 2)

/* SYS_GPU_CTL subcommands */
#define GPU_CTL_GET_STATS    1
#define GPU_CTL_SET_POLICY   2
#define GPU_CTL_CTX_DESTROY  3
#define GPU_CTL_SET_STRESS   4
#define GPU_CTL_RESET_STATS  5

/* SYS_AUDIO_CTL subcommands */
#define AUDIO_CMD_PLAY      1
#define AUDIO_CMD_PAUSE     2
#define AUDIO_CMD_TOGGLE    3
#define AUDIO_CMD_NEXT      4
#define AUDIO_CMD_SET_VOL   5 /* arg1 = 0..100 */
#define AUDIO_CMD_MUTE      6 /* arg1 = 0/1 */
#define AUDIO_CMD_STATUS    7 /* arg1 = user buf, arg2 = len */

/* SYS_PET_CMD subcommands */
#define PET_CMD_GREET       1 /* 0x43 'C' (bye_01 + greet.mp3) */
#define PET_CMD_LIEDOWN     2 /* 0x32 '2' (angry_01 + liedown.mp3) */
#define PET_CMD_MATCHA      3 /* 0x40 '@' (smile_02 + matcha.mp3) */
#define PET_CMD_STAND       4 /* 0x31 '1' (kime01) */
#define PET_CMD_PING        5
#define PET_CMD_GET_STATE   6 /* arg1 = user buf, arg2 = len */
#define PET_CMD_ESTOP       7
#define PET_CMD_RESUME      8
#define PET_CMD_LINK_CONNECT    9  /* arg1 = LINK_T_BLE 1 | LINK_T_PHONE 2 */
#define PET_CMD_LINK_DISCONNECT 10
#define PET_CMD_LINK_STATUS     11 /* arg1 = user buf, arg2 = len */

/* SYS_GBA_CTL subcommands */
#define GBA_CMD_SAVE_STATE  1
#define GBA_CMD_LOAD_STATE  2
#define GBA_CMD_RESET       3
#define GBA_CMD_STATUS      4 /* arg1 = user buf, arg2 = len */

/* Error codes */
#define E_OK       0
#define E_INVAL    (-22)
#define E_FAULT    (-14)
#define E_NOSYS    (-38)
#define E_NOENT    (-2)
#define E_AGAIN    (-11)

#ifdef __KERNEL__
#include "types.h"
int proc_spawn_elf(const char *path, uint32_t cpu_mask);
int proc_spawn_elf_mem(const char *name, const uint8_t *elf, size_t len, uint32_t cpu_mask);
#endif

#endif /* RANAOS_SYSCALL_H */
