#ifndef RANAOS_FS_H
#define RANAOS_FS_H

#include "types.h"

#define SFS_MAGIC          0x53464E52U /* "RNFS" */
#define SFS_VERSION        1U
#define SFS_BLOCK_SIZE     4096U
#define SFS_SECTORS_PER_BLK 8U
#define SFS_MAX_INODES     128U
#define SFS_MAX_EXTENTS    16U
#define SFS_MAX_PATH       112U

#define SFS_BITMAP_BLOCK   1U
#define SFS_INODE_BLOCK    2U
#define SFS_INODE_BLOCKS   8U /* 128 * 256 = 32768 bytes */
#define SFS_DATA_START     10U

typedef struct PACKED {
    uint32_t magic;
    uint32_t version;
    uint32_t total_blocks;
    uint32_t inode_count;
    uint32_t data_start_block;
    uint32_t crc32;
    uint8_t  reserved[4072];
} sfs_superblock_t;

typedef struct PACKED {
    uint32_t start_block;
    uint32_t block_count;
} sfs_extent_t;

typedef struct PACKED {
    uint32_t     in_use;
    uint32_t     size;
    uint32_t     extent_count;
    uint32_t     flags;
    char         path[SFS_MAX_PATH];
    sfs_extent_t extents[SFS_MAX_EXTENTS];
} sfs_inode_t; /* exact size: 16 + 112 + 128 = 256 bytes */

typedef void (*fs_list_cb_t)(const char *path, uint32_t size, void *ctx);

/* Error codes */
#define FS_OK        0
#define FS_ERR_IO    (-5)
#define FS_ERR_NOENT (-2)
#define FS_ERR_INVAL (-22)
#define FS_ERR_NOSPC (-28)
#define FS_ERR_CORRUPT (-74)

int      fs_init(void);
bool     fs_is_mounted(void);
int      fs_validate_superblock(const sfs_superblock_t *sb);
int      fs_stat(const char *path, uint32_t *out_size);
int      fs_read_file(const char *path, void *buf, uint32_t max_len, uint32_t *out_len);
int      fs_read_all(const char *path, uint8_t **out_buf, uint32_t *out_len);
int      fs_write_file(const char *path, const void *data, uint32_t len);
int      fs_append_file(const char *path, const void *data, uint32_t len);
int      fs_delete(const char *path);
int      fs_list(fs_list_cb_t cb, void *ctx);
uint32_t fs_free_blocks(void);
uint32_t fs_total_blocks(void);

#endif /* RANAOS_FS_H */
