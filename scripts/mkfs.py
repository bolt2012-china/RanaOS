#!/usr/bin/env python3
"""SimpleFS (RNFS) disk image creator and inspector for RanaOS.

Exact binary mirror of src/kernel/include/fs.h:
  Block 0     : sfs_superblock_t (magic, version, total_blocks, inode_count, data_start, crc32)
  Block 1     : 4096-byte allocation bitmap
  Blocks 2..9 : 128 inodes * 256 bytes (in_use, size, extent_count, flags, path[112], extents[16])
  Blocks 10.. : Data blocks (4096 bytes each)
"""

import argparse
import os
import struct
import sys
import zlib

SFS_MAGIC = 0x53464E52
SFS_VERSION = 1
SFS_BLOCK_SIZE = 4096
SFS_MAX_INODES = 128
SFS_MAX_EXTENTS = 16
SFS_MAX_PATH = 112
SFS_BITMAP_BLOCK = 1
SFS_INODE_BLOCK = 2
SFS_INODE_BLOCKS = 8
SFS_DATA_START = 10


def create_image(output_path, size_mb, file_mappings):
    total_blocks = (size_mb * 1024 * 1024) // SFS_BLOCK_SIZE
    if total_blocks <= SFS_DATA_START or total_blocks > SFS_BLOCK_SIZE * 8:
        raise ValueError("Invalid image size: %d MB" % size_mb)

    img = bytearray(total_blocks * SFS_BLOCK_SIZE)
    bitmap = bytearray(SFS_BLOCK_SIZE)

    def set_blk(b):
        bitmap[b >> 3] |= (1 << (b & 7))

    for b in range(SFS_DATA_START):
        set_blk(b)

    next_blk = SFS_DATA_START
    inode_idx = 0

    for fs_path, host_path in file_mappings:
        if not fs_path.startswith("/") or len(fs_path) >= SFS_MAX_PATH:
            raise ValueError("Invalid SimpleFS path: %s" % fs_path)
        if inode_idx >= SFS_MAX_INODES:
            raise ValueError("Too many files (max %d)" % SFS_MAX_INODES)
        with open(host_path, "rb") as f:
            data = f.read()

        need_blocks = (len(data) + SFS_BLOCK_SIZE - 1) // SFS_BLOCK_SIZE
        if next_blk + need_blocks > total_blocks:
            raise ValueError("Disk image full while adding %s (%d bytes)" % (fs_path, len(data)))

        start_blk = next_blk
        for b in range(start_blk, start_blk + need_blocks):
            set_blk(b)
        if len(data) > 0:
            offset = start_blk * SFS_BLOCK_SIZE
            img[offset : offset + len(data)] = data
        next_blk += need_blocks

        # Pack sfs_inode_t (256 bytes)
        path_bytes = fs_path.encode("utf-8")[: SFS_MAX_PATH - 1]
        path_padded = path_bytes + b"\x00" * (SFS_MAX_PATH - len(path_bytes))
        ext_count = 1 if need_blocks > 0 else 0
        extents = struct.pack("<II", start_blk, need_blocks) if ext_count else b"\x00" * 8
        extents += b"\x00" * ((SFS_MAX_EXTENTS - 1) * 8)
        inode_raw = struct.pack("<IIII", 1, len(data), ext_count, 0) + path_padded + extents
        assert len(inode_raw) == 256

        ino_off = SFS_INODE_BLOCK * SFS_BLOCK_SIZE + inode_idx * 256
        img[ino_off : ino_off + 256] = inode_raw
        inode_idx += 1

    # Write bitmap
    img[SFS_BITMAP_BLOCK * SFS_BLOCK_SIZE : (SFS_BITMAP_BLOCK + 1) * SFS_BLOCK_SIZE] = bitmap

    # Write superblock with CRC32
    sb_prefix = struct.pack("<IIIII", SFS_MAGIC, SFS_VERSION, total_blocks, SFS_MAX_INODES, SFS_DATA_START)
    crc = zlib.crc32(sb_prefix) & 0xFFFFFFFF
    sb_raw = sb_prefix + struct.pack("<I", crc)
    img[0 : len(sb_raw)] = sb_raw

    os.makedirs(os.path.dirname(os.path.abspath(output_path)), exist_ok=True)
    with open(output_path, "wb") as f:
        f.write(img)

    print("[mkfs] Created %s (%d MB, %d files, %d/%d blocks used)" % (
        output_path, size_mb, inode_idx, next_blk, total_blocks
    ))


def inspect_image(img_path):
    with open(img_path, "rb") as f:
        data = f.read()
    magic, ver, total, inodes, dstart, crc = struct.unpack("<IIIIII", data[:24])
    calc = zlib.crc32(data[:20]) & 0xFFFFFFFF
    print("SimpleFS: magic=0x%08X ver=%u blocks=%u inodes=%u crc=%s" % (
        magic, ver, total, inodes, "OK" if crc == calc else "BAD"
    ))
    for i in range(inodes):
        off = SFS_INODE_BLOCK * SFS_BLOCK_SIZE + i * 256
        in_use, sz, ext_cnt, _flags = struct.unpack("<IIII", data[off : off + 16])
        if in_use:
            path = data[off + 16 : off + 16 + SFS_MAX_PATH].split(b"\x00", 1)[0].decode("utf-8", "replace")
            print("  %-32s %10u bytes (%u extents)" % (path, sz, ext_cnt))


def main():
    ap = argparse.ArgumentParser(description="RanaOS SimpleFS image builder")
    ap.add_argument("--create", metavar="IMG", help="Output disk image path")
    ap.add_argument("--size-mb", type=int, default=32, help="Disk size in MB (default 32)")
    ap.add_argument("--add", action="append", default=[], metavar="FS_PATH=HOST_PATH",
                    help="Add file to image (repeatable)")
    ap.add_argument("--inspect", metavar="IMG", help="Inspect an existing disk image")
    args = ap.parse_args()

    if args.inspect:
        inspect_image(args.inspect)
        return 0
    if not args.create:
        ap.print_help()
        return 1

    mappings = []
    for item in args.add:
        if "=" not in item:
            print("Invalid --add syntax (expected FS_PATH=HOST_PATH): %s" % item, file=sys.stderr)
            return 1
        fs_p, host_p = item.split("=", 1)
        if not os.path.isfile(host_p):
            print("Warning: skipping missing file %s" % host_p, file=sys.stderr)
            continue
        mappings.append((fs_p, host_p))

    create_image(args.create, args.size_mb, mappings)
    return 0


if __name__ == "__main__":
    sys.exit(main())
