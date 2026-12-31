#include "fs.h"
#include "virtio.h"
#include "kernel.h"

static sfs_superblock_t *g_sb = NULL;
static uint8_t          *g_bitmap = NULL;
static sfs_inode_t      *g_inodes = NULL;
static uint8_t          *g_io_blk = NULL;
static bool              g_mounted = false;
static mutex_t           g_fs_mutex;

static uint32_t sfs_crc32(const void *data, size_t len) {
    const uint8_t *p = (const uint8_t *)data;
    uint32_t crc = 0xFFFFFFFFU;
    for (size_t i = 0; i < len; i++) {
        crc ^= p[i];
        for (int b = 0; b < 8; b++) {
            crc = (crc >> 1) ^ (0xEDB88320U & -(crc & 1U));
        }
    }
    return ~crc;
}

static int blk_read_4k(uint32_t blk, void *dst) {
    return virtio_blk_read((uint64_t)blk * SFS_SECTORS_PER_BLK, SFS_SECTORS_PER_BLK, dst);
}

static int blk_write_4k(uint32_t blk, const void *src) {
    return virtio_blk_write((uint64_t)blk * SFS_SECTORS_PER_BLK, SFS_SECTORS_PER_BLK, src);
}

static bool valid_path(const char *path) {
    if (!path || path[0] != '/') return false;
    size_t len = strlen(path);
    if (len < 2 || len >= SFS_MAX_PATH) return false;
    if (strstr(path, "..") != NULL) return false;
    return true;
}

static inline bool bmap_get(uint32_t blk) {
    return (g_bitmap[blk >> 3] & (1U << (blk & 7U))) != 0;
}

static inline void bmap_set(uint32_t blk) {
    g_bitmap[blk >> 3] |= (uint8_t)(1U << (blk & 7U));
}

static inline void bmap_clr(uint32_t blk) {
    g_bitmap[blk >> 3] &= (uint8_t)~(1U << (blk & 7U));
}

int fs_validate_superblock(const sfs_superblock_t *sb) {
    if (!sb) return FS_ERR_INVAL;
    if (sb->magic != SFS_MAGIC || sb->version != SFS_VERSION) return FS_ERR_CORRUPT;
    if (sb->inode_count != SFS_MAX_INODES || sb->data_start_block != SFS_DATA_START) {
        return FS_ERR_CORRUPT;
    }
    if (sb->total_blocks <= SFS_DATA_START || sb->total_blocks > SFS_BLOCK_SIZE * 8U) {
        return FS_ERR_CORRUPT;
    }
    uint32_t calc = sfs_crc32(sb, offsetof(sfs_superblock_t, crc32));
    if (calc != sb->crc32) return FS_ERR_CORRUPT;
    return FS_OK;
}

int fs_init(void) {
    mutex_init(&g_fs_mutex);
    if (!virtio_blk_ready()) {
        kprintf("[FS]   No block device; SimpleFS unmounted\n");
        return FS_ERR_IO;
    }

    g_sb     = (sfs_superblock_t *)kmalloc_aligned(SFS_BLOCK_SIZE, PAGE_SIZE);
    g_bitmap = (uint8_t *)kmalloc_aligned(SFS_BLOCK_SIZE, PAGE_SIZE);
    g_inodes = (sfs_inode_t *)kmalloc_aligned(SFS_INODE_BLOCKS * SFS_BLOCK_SIZE, PAGE_SIZE);
    g_io_blk = (uint8_t *)kmalloc_aligned(SFS_BLOCK_SIZE, PAGE_SIZE);
    if (!g_sb || !g_bitmap || !g_inodes || !g_io_blk) {
        return FS_ERR_IO;
    }

    if (blk_read_4k(0, g_sb) != 0) return FS_ERR_IO;
    if (fs_validate_superblock(g_sb) != FS_OK) {
        kprintf("[FS]   Invalid or corrupt SimpleFS superblock (magic=0x%x)\n", g_sb->magic);
        return FS_ERR_CORRUPT;
    }
    if (blk_read_4k(SFS_BITMAP_BLOCK, g_bitmap) != 0) return FS_ERR_IO;
    for (uint32_t i = 0; i < SFS_INODE_BLOCKS; i++) {
        if (blk_read_4k(SFS_INODE_BLOCK + i, (uint8_t *)g_inodes + i * SFS_BLOCK_SIZE) != 0) {
            return FS_ERR_IO;
        }
    }

    g_mounted = true;
    uint32_t files = 0;
    for (uint32_t i = 0; i < SFS_MAX_INODES; i++) {
        if (g_inodes[i].in_use) files++;
    }
    kprintf("[FS]   SimpleFS mounted: %u files, %u/%u blocks free\n",
            files, fs_free_blocks(), g_sb->total_blocks);
    return FS_OK;
}

bool fs_is_mounted(void) {
    return g_mounted;
}

static int find_inode_locked(const char *path) {
    for (uint32_t i = 0; i < SFS_MAX_INODES; i++) {
        if (g_inodes[i].in_use && strcmp(g_inodes[i].path, path) == 0) {
            return (int)i;
        }
    }
    return -1;
}

static int flush_metadata_locked(void) {
    if (blk_write_4k(SFS_BITMAP_BLOCK, g_bitmap) != 0) return FS_ERR_IO;
    for (uint32_t i = 0; i < SFS_INODE_BLOCKS; i++) {
        if (blk_write_4k(SFS_INODE_BLOCK + i, (uint8_t *)g_inodes + i * SFS_BLOCK_SIZE) != 0) {
            return FS_ERR_IO;
        }
    }
    return virtio_blk_flush() == 0 ? FS_OK : FS_ERR_IO;
}

static void free_extents_locked(const sfs_extent_t *exts, uint32_t cnt) {
    for (uint32_t e = 0; e < cnt; e++) {
        for (uint32_t b = 0; b < exts[e].block_count; b++) {
            uint32_t blk = exts[e].start_block + b;
            if (blk >= SFS_DATA_START && blk < g_sb->total_blocks) {
                bmap_clr(blk);
            }
        }
    }
}

static int alloc_extents_locked(uint32_t need_blocks, sfs_extent_t *out_exts, uint32_t *out_cnt) {
    uint32_t allocated = 0;
    uint32_t ext_cnt = 0;
    uint32_t blk = SFS_DATA_START;

    while (allocated < need_blocks && blk < g_sb->total_blocks) {
        if (bmap_get(blk)) {
            blk++;
            continue;
        }
        if (ext_cnt >= SFS_MAX_EXTENTS) {
            free_extents_locked(out_exts, ext_cnt);
            return FS_ERR_NOSPC;
        }
        uint32_t start = blk;
        uint32_t run = 0;
        while (blk < g_sb->total_blocks && !bmap_get(blk) && allocated < need_blocks) {
            bmap_set(blk);
            blk++;
            run++;
            allocated++;
        }
        out_exts[ext_cnt].start_block = start;
        out_exts[ext_cnt].block_count = run;
        ext_cnt++;
    }

    if (allocated < need_blocks) {
        free_extents_locked(out_exts, ext_cnt);
        return FS_ERR_NOSPC;
    }
    *out_cnt = ext_cnt;
    return FS_OK;
}

int fs_stat(const char *path, uint32_t *out_size) {
    if (!g_mounted) return FS_ERR_IO;
    if (!valid_path(path)) return FS_ERR_INVAL;
    mutex_lock(&g_fs_mutex);
    int idx = find_inode_locked(path);
    if (idx < 0) {
        mutex_unlock(&g_fs_mutex);
        return FS_ERR_NOENT;
    }
    if (out_size) *out_size = g_inodes[idx].size;
    mutex_unlock(&g_fs_mutex);
    return FS_OK;
}

int fs_read_file(const char *path, void *buf, uint32_t max_len, uint32_t *out_len) {
    if (!g_mounted) return FS_ERR_IO;
    if (!valid_path(path) || (!buf && max_len > 0)) return FS_ERR_INVAL;

    mutex_lock(&g_fs_mutex);
    int idx = find_inode_locked(path);
    if (idx < 0) {
        mutex_unlock(&g_fs_mutex);
        return FS_ERR_NOENT;
    }

    sfs_inode_t *ino = &g_inodes[idx];
    uint32_t to_read = MIN(ino->size, max_len);
    uint32_t done = 0;
    uint8_t *dst = (uint8_t *)buf;

    for (uint32_t e = 0; e < ino->extent_count && done < to_read; e++) {
        uint32_t start = ino->extents[e].start_block;
        uint32_t cnt   = ino->extents[e].block_count;
        for (uint32_t b = 0; b < cnt && done < to_read; b++) {
            uint32_t chunk = MIN(SFS_BLOCK_SIZE, to_read - done);
            if (blk_read_4k(start + b, g_io_blk) != 0) {
                mutex_unlock(&g_fs_mutex);
                return FS_ERR_IO;
            }
            memcpy(dst + done, g_io_blk, chunk);
            done += chunk;
        }
    }

    if (out_len) *out_len = done;
    mutex_unlock(&g_fs_mutex);
    return FS_OK;
}

int fs_read_all(const char *path, uint8_t **out_buf, uint32_t *out_len) {
    uint32_t sz = 0;
    int rc = fs_stat(path, &sz);
    if (rc != FS_OK) return rc;

    uint8_t *buf = (uint8_t *)kmalloc(sz > 0 ? sz : 16);
    if (!buf) return FS_ERR_NOSPC;

    uint32_t got = 0;
    rc = fs_read_file(path, buf, sz, &got);
    if (rc != FS_OK) {
        kfree(buf);
        return rc;
    }
    *out_buf = buf;
    if (out_len) *out_len = got;
    return FS_OK;
}

int fs_write_file(const char *path, const void *data, uint32_t len) {
    if (!g_mounted) return FS_ERR_IO;
    if (!valid_path(path) || (!data && len > 0)) return FS_ERR_INVAL;

    mutex_lock(&g_fs_mutex);
    int idx = find_inode_locked(path);
    int slot = idx;
    if (slot < 0) {
        for (uint32_t i = 0; i < SFS_MAX_INODES; i++) {
            if (!g_inodes[i].in_use) {
                slot = (int)i;
                break;
            }
        }
    }
    if (slot < 0) {
        mutex_unlock(&g_fs_mutex);
        return FS_ERR_NOSPC;
    }

    uint32_t need_blocks = (len + SFS_BLOCK_SIZE - 1U) / SFS_BLOCK_SIZE;
    sfs_extent_t new_exts[SFS_MAX_EXTENTS];
    uint32_t new_ext_cnt = 0;

    if (need_blocks > 0) {
        int rc = alloc_extents_locked(need_blocks, new_exts, &new_ext_cnt);
        if (rc != FS_OK) {
            mutex_unlock(&g_fs_mutex);
            return rc;
        }
        /* Write payload blocks */
        const uint8_t *src = (const uint8_t *)data;
        uint32_t done = 0;
        for (uint32_t e = 0; e < new_ext_cnt && done < len; e++) {
            for (uint32_t b = 0; b < new_exts[e].block_count && done < len; b++) {
                uint32_t chunk = MIN(SFS_BLOCK_SIZE, len - done);
                memset(g_io_blk, 0, SFS_BLOCK_SIZE);
                memcpy(g_io_blk, src + done, chunk);
                if (blk_write_4k(new_exts[e].start_block + b, g_io_blk) != 0) {
                    free_extents_locked(new_exts, new_ext_cnt);
                    mutex_unlock(&g_fs_mutex);
                    return FS_ERR_IO;
                }
                done += chunk;
            }
        }
    }

    /* Release old extents if overwriting existing file */
    if (idx >= 0) {
        free_extents_locked(g_inodes[idx].extents, g_inodes[idx].extent_count);
    }

    sfs_inode_t *ino = &g_inodes[slot];
    memset(ino, 0, sizeof(*ino));
    ino->in_use = 1;
    ino->size = len;
    ino->extent_count = new_ext_cnt;
    strncpy(ino->path, path, SFS_MAX_PATH - 1);
    if (new_ext_cnt > 0) {
        memcpy(ino->extents, new_exts, new_ext_cnt * sizeof(sfs_extent_t));
    }

    int frc = flush_metadata_locked();
    mutex_unlock(&g_fs_mutex);
    return frc;
}

int fs_append_file(const char *path, const void *data, uint32_t len) {
    if (!g_mounted) return FS_ERR_IO;
    if (!valid_path(path) || (!data && len > 0)) return FS_ERR_INVAL;

    uint8_t *old_buf = NULL;
    uint32_t old_len = 0;
    int rc = fs_read_all(path, &old_buf, &old_len);
    if (rc != FS_OK && rc != FS_ERR_NOENT) return rc;

    uint32_t total = old_len + len;
    uint8_t *combined = (uint8_t *)kmalloc(total > 0 ? total : 16);
    if (!combined) {
        if (old_buf) kfree(old_buf);
        return FS_ERR_NOSPC;
    }
    if (old_len > 0 && old_buf) memcpy(combined, old_buf, old_len);
    if (len > 0) memcpy(combined + old_len, data, len);
    if (old_buf) kfree(old_buf);

    rc = fs_write_file(path, combined, total);
    kfree(combined);
    return rc;
}

int fs_delete(const char *path) {
    if (!g_mounted) return FS_ERR_IO;
    if (!valid_path(path)) return FS_ERR_INVAL;

    mutex_lock(&g_fs_mutex);
    int idx = find_inode_locked(path);
    if (idx < 0) {
        mutex_unlock(&g_fs_mutex);
        return FS_ERR_NOENT;
    }
    free_extents_locked(g_inodes[idx].extents, g_inodes[idx].extent_count);
    memset(&g_inodes[idx], 0, sizeof(sfs_inode_t));
    int frc = flush_metadata_locked();
    mutex_unlock(&g_fs_mutex);
    return frc;
}

int fs_list(fs_list_cb_t cb, void *ctx) {
    if (!g_mounted || !cb) return FS_ERR_INVAL;
    mutex_lock(&g_fs_mutex);
    for (uint32_t i = 0; i < SFS_MAX_INODES; i++) {
        if (g_inodes[i].in_use) {
            cb(g_inodes[i].path, g_inodes[i].size, ctx);
        }
    }
    mutex_unlock(&g_fs_mutex);
    return FS_OK;
}

uint32_t fs_free_blocks(void) {
    if (!g_sb || !g_bitmap) return 0;
    uint32_t cnt = 0;
    for (uint32_t b = SFS_DATA_START; b < g_sb->total_blocks; b++) {
        if (!bmap_get(b)) cnt++;
    }
    return cnt;
}

uint32_t fs_total_blocks(void) {
    return g_sb ? g_sb->total_blocks : 0;
}
