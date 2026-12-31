#!/usr/bin/env bash
set -euo pipefail

# Pack the project as <StudentID>_<Name>_Project.zip (top-level dir <StudentID>_<Name>_Project/),
# then unzip it into a clean temp directory, rebuild from source and run all automated tests.
# Usage:
#   ./scripts/package.sh <StudentID> <Name> [--no-verify]

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJ_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"
STU_ID="${1:?usage: package.sh <StudentID> <Name> [--no-verify]}"
STU_NAME="${2:?usage: package.sh <StudentID> <Name> [--no-verify]}"
VERIFY=1
[[ "${3:-}" == "--no-verify" ]] && VERIFY=0

TOP="${STU_ID}_${STU_NAME}_Project"
OUT_ZIP="${PROJ_DIR}/${TOP}.zip"

for f in README.md report.md Makefile; do
    [[ -f "${PROJ_DIR}/${f}" ]] || { echo "[package] missing ${f}" >&2; exit 1; }
done
if [[ ! -f "${PROJ_DIR}/demo.mp4" ]]; then
    echo "[package] WARNING: demo.mp4 not found in ${PROJ_DIR} (required for submission)" >&2
fi

echo "[package] ${PROJ_DIR} -> ${OUT_ZIP}"
rm -f "${OUT_ZIP}"

python3 - "${PROJ_DIR}" "${OUT_ZIP}" "${TOP}" <<'PY'
import os, sys, zipfile

proj_dir, out_zip, top = sys.argv[1], sys.argv[2], sys.argv[3]
SKIP_DIRS = {"build", "__pycache__", ".git"}
SKIP_SUFFIXES = (".zip", ".pyc", ".DS_Store")
SKIP_FILES = {os.path.join("resources", "disk.img")}  # rebuilt by `make`

count = 0
with zipfile.ZipFile(out_zip, "w", compression=zipfile.ZIP_DEFLATED) as zf:
    for root, dirs, files in os.walk(proj_dir):
        dirs[:] = sorted(d for d in dirs if d not in SKIP_DIRS)
        for fn in sorted(files):
            full = os.path.join(root, fn)
            rel = os.path.relpath(full, proj_dir)
            if fn.endswith(SKIP_SUFFIXES) or rel in SKIP_FILES:
                continue
            zi = zipfile.ZipInfo(os.path.join(top, rel))
            zi.external_attr = (os.stat(full).st_mode & 0xFFFF) << 16
            zi.compress_type = zipfile.ZIP_STORED if fn.endswith(".mp4") else zipfile.ZIP_DEFLATED
            with open(full, "rb") as f:
                zf.writestr(zi, f.read())
            count += 1
print(f"[package] {count} files")
PY

echo "[package] created ${OUT_ZIP} ($(du -h "${OUT_ZIP}" | cut -f1))"
[[ "${VERIFY}" -eq 1 ]] || exit 0

TMP_VERIFY="$(mktemp -d /tmp/ranaos_verify_XXXXXX)"
trap 'rm -rf "${TMP_VERIFY}"' EXIT

echo "[package] clean-room check: unzip -> make -> all automated tests in ${TMP_VERIFY}"
python3 - "${OUT_ZIP}" "${TMP_VERIFY}" <<'PY'
import os, sys, zipfile

zip_path, dst = sys.argv[1], sys.argv[2]
with zipfile.ZipFile(zip_path) as zf:
    for info in zf.infolist():
        out_path = zf.extract(info, dst)
        mode = (info.external_attr >> 16) & 0o777
        if mode:
            os.chmod(out_path, mode)
PY

cd "${TMP_VERIFY}/${TOP}"
make -j"$(nproc)"
python3 scripts/run_tests.py --no-build

echo "[package] clean-room check passed: ${OUT_ZIP}"
