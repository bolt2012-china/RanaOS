#include "../ulib/ulib.h"

/* User-mode RanaPet controller demo app (EL0) */
int main(void) {
    u_puts("[petctl.elf] Starting EL0 RanaPet control sequence...\n");
    int64_t r1 = sys_pet_cmd(PET_CMD_GREET, 0, 0);
    sys_sleep_ms(100);
    int64_t r2 = sys_pet_cmd(PET_CMD_LIEDOWN, 0, 0);
    sys_sleep_ms(100);
    int64_t r3 = sys_pet_cmd(PET_CMD_MATCHA, 0, 0);
    sys_sleep_ms(100);
    int64_t r4 = sys_pet_cmd(PET_CMD_STAND, 0, 0);

    char st[256];
    st[0] = '\0';
    sys_pet_cmd(PET_CMD_GET_STATE, (uint64_t)(uintptr_t)st, sizeof(st));
    u_puts("[petctl.elf] status: ");
    u_puts(st);
    u_puts("\n");

    return (r1 == 0 && r2 == 0 && r3 == 0 && r4 == 0) ? 0 : 1;
}
