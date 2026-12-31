#ifndef RANAOS_INPUT_H
#define RANAOS_INPUT_H

#include "types.h"

/* Linux evdev keycodes emitted by virtio-keyboard-device */
#define KEY_ESC        1
#define KEY_1          2
#define KEY_2          3
#define KEY_3          4
#define KEY_4          5
#define KEY_BACKSPACE  14
#define KEY_TAB        15
#define KEY_Q          16
#define KEY_W          17
#define KEY_E          18
#define KEY_R          19
#define KEY_P          25
#define KEY_LEFTBRACE  26
#define KEY_RIGHTBRACE 27
#define KEY_ENTER      28
#define KEY_A          30
#define KEY_S          31
#define KEY_D          32
#define KEY_F          33
#define KEY_G          34
#define KEY_H          35
#define KEY_J          36
#define KEY_K          37
#define KEY_LSHIFT     42
#define KEY_Z          44
#define KEY_X          45
#define KEY_V          47
#define KEY_B          48
#define KEY_N          49
#define KEY_M          50
#define KEY_RSHIFT     54
#define KEY_SPACE      57
#define KEY_F1         59
#define KEY_F2         60
#define KEY_F3         61
#define KEY_F4         62
#define KEY_F5         63
#define KEY_F6         64
#define KEY_F8         66
#define KEY_UP         103
#define KEY_LEFT       105
#define KEY_RIGHT      106
#define KEY_DOWN       108

int  virtio_input_init(void);
bool virtio_input_ready(void);
bool input_key_is_down(uint16_t code);
bool input_pop_event(uint16_t *out_code, bool *out_pressed);
void input_inject_key(uint16_t code, bool pressed);
/* Pointer (virtio-tablet): left-button presses in framebuffer coordinates */
bool input_pointer_ready(void);
bool input_pop_click(uint32_t *out_x, uint32_t *out_y);
void input_inject_click(uint32_t x, uint32_t y);
uint64_t input_event_count(void);

#endif /* RANAOS_INPUT_H */
