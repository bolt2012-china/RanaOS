#!/usr/bin/env bash
# Mirror the project from another WSL distro into this one, without mounting
# anything and without touching a Windows drive: the source distro streams a
# tar archive through wsl.exe and it is unpacked here.
#
#   ./scripts/sync_from_wsl.sh                       # defaults below
#   ./scripts/sync_from_wsl.sh --distro Ubuntu-20.04 \
#       --src /home/bolt/OS-Course-Lab/OS-Labs/Project --dst ~/RanaOS
#
# The destination becomes an exact copy of the source (files removed at the
# source are removed here too); build/ and resources/disk.img are kept so the
# next make is incremental.
set -euo pipefail

DISTRO="${RANAOS_SYNC_DISTRO:-Ubuntu-20.04}"
SRC="${RANAOS_SYNC_SRC:-/home/bolt/OS-Course-Lab/OS-Labs/Project}"
DST="${RANAOS_SYNC_DST:-${HOME}/RanaOS}"

while [[ $# -gt 0 ]]; do
    case "$1" in
        --distro) DISTRO="$2"; shift 2 ;;
        --src) SRC="$2"; shift 2 ;;
        --dst) DST="$2"; shift 2 ;;
        -h|--help) sed -n '2,12p' "$0"; exit 0 ;;
        *) echo "Unknown option: $1" >&2; exit 1 ;;
    esac
done

WSL_EXE="$(command -v wsl.exe || true)"
[[ -z "${WSL_EXE}" && -x /mnt/c/Windows/System32/wsl.exe ]] && WSL_EXE=/mnt/c/Windows/System32/wsl.exe
if [[ -z "${WSL_EXE}" ]]; then
    echo "[sync] wsl.exe not found: run this inside WSL with Windows interop enabled" >&2
    exit 1
fi

DST="$(realpath -m "${DST}")"
mkdir -p "$(dirname "${DST}")"
STAGE="$(mktemp -d "${DST}.sync.XXXXXX")"
trap 'rm -rf "${STAGE}"' EXIT

echo "[sync] ${DISTRO}:${SRC} -> ${DST}"
"${WSL_EXE}" -d "${DISTRO}" --cd / -- tar -C "${SRC}" \
    --exclude=./build --exclude=./resources/disk.img --exclude='__pycache__' -cf - . \
    | tar -C "${STAGE}" -xf -

[[ -f "${STAGE}/Makefile" ]] || { echo "[sync] ${SRC} in ${DISTRO} does not look like the project" >&2; exit 1; }

if [[ -d "${DST}" ]]; then
    [[ -d "${DST}/build" ]] && mv "${DST}/build" "${STAGE}/build"
    [[ -f "${DST}/resources/disk.img" ]] && mv "${DST}/resources/disk.img" "${STAGE}/resources/disk.img"
    OLD="${DST}.old.$$"
    mv "${DST}" "${OLD}"
    mv "${STAGE}" "${DST}"
    rm -rf "${OLD}"
else
    mv "${STAGE}" "${DST}"
fi
trap - EXIT
echo "[sync] done: $(find "${DST}" -type f -not -path "${DST}/build/*" | wc -l) files"
