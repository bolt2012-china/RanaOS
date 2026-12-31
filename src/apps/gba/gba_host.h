#ifndef RANAOS_GBA_HOST_H
#define RANAOS_GBA_HOST_H

#include "types.h"

int      gba_init(const char *rom_fs_path);
void     gba_start_task(void);
bool     gba_is_running(void);
void     gba_set_paused(bool paused);
bool     gba_is_paused(void);
uint32_t gba_get_fps(void);
uint64_t gba_get_frame_count(void);
uint32_t gba_get_last_frame_hash(void);
uint32_t gba_get_nonblack_pixels(void);
const char *gba_get_rom_name(void);
int      gba_save_state_slot(void);
int      gba_load_state_slot(void);
void     gba_reset(void);

#endif /* RANAOS_GBA_HOST_H */
