#!/usr/bin/env bash
set -euo pipefail

# RanaOS One-Click QEMU Runner (Linux / WSL2 / Devcontainer)
# Usage:
#   ./scripts/run_qemu.sh                     # Auto-detect GUI (GTK/SDL, or Browser Web GUI :6080)
#   ./scripts/run_qemu.sh --web               # Force Browser Web GUI (Display + Keyboard + Audio)
#   ./scripts/run_qemu.sh --web-port 6080     # Custom Browser Web GUI port (default: 6080)
#   ./scripts/run_qemu.sh --headless          # Headless mode (UART shell only, no GUI)
#   ./scripts/run_qemu.sh --wav out.wav       # Capture VirtIO-Sound PCM to WAV file
#   ./scripts/run_qemu.sh --pet-port 5555     # Expose RanaPet virtio-serial TCP port
#   ./scripts/run_qemu.sh --append "test=T01" # Pass kernel bootargs
#   ./scripts/run_qemu.sh --web --external-pet  # Web GUI, leave the pet TCP port to an external bridge/mock
#   ./scripts/run_qemu.sh --audio sdl         # Force host audio backend (pa / pipewire / sdl / alsa / none)
#   ./scripts/run_qemu.sh --audio-latency 150000  # Host audio buffer in us (default 100000; raise if crackling)
#   ./scripts/run_qemu.sh --live2d off        # Native window Live2D backend: auto (default) / chrome / fake / off
#   ./scripts/run_qemu.sh --link-agent off    # One-click cat link agent: auto (default) / local / windows / off
#   ./scripts/run_qemu.sh --link-port 5556    # RanaLink control port (virtserialport ranalink.0)

SCRIPT_DIR="$(cd "$(dirname "${BASH_SOURCE[0]}")" && pwd)"
PROJ_DIR="$(cd "${SCRIPT_DIR}/.." && pwd)"
cd "${PROJ_DIR}"

QEMU="${QEMU:-qemu-system-aarch64}"
KERNEL="${PROJ_DIR}/build/ranaos.elf"
DISK="${PROJ_DIR}/resources/disk.img"

HEADLESS=0
FORCE_WEB=0
WEB_PORT="6080"
WAV_OUT=""
PET_PORT="5555"
APPEND=""
EXTERNAL_PET=0
AUDIO_BACKEND=""
AUDIO_LATENCY_US="${AUDIO_LATENCY_US:-100000}"
LIVE2D="${LIVE2D:-auto}"
LINK_PORT="${LINK_PORT:-5556}"
LINK_AGENT="${LINK_AGENT:-auto}"

while [[ $# -gt 0 ]]; do
    case "$1" in
        --headless) HEADLESS=1; shift ;;
        --web)      FORCE_WEB=1; shift ;;
        --web-port) WEB_PORT="$2"; FORCE_WEB=1; shift 2 ;;
        --wav)      WAV_OUT="$2"; shift 2 ;;
        --pet-port) PET_PORT="$2"; shift 2 ;;
        --append)   APPEND="$2"; shift 2 ;;
        --external-pet) EXTERNAL_PET=1; shift ;;
        --audio)    AUDIO_BACKEND="$2"; shift 2 ;;
        --audio-latency) AUDIO_LATENCY_US="$2"; shift 2 ;;
        --live2d)   LIVE2D="$2"; shift 2 ;;
        --link-agent) LINK_AGENT="$2"; shift 2 ;;
        --link-port)  LINK_PORT="$2"; shift 2 ;;
        -h|--help)
            sed -n '3,18p' "$0"
            exit 0
            ;;
        *)
            echo "Unknown option: $1" >&2
            exit 1
            ;;
    esac
done

# Auto-build if artifacts are missing
if [[ ! -f "${KERNEL}" || ! -f "${DISK}" ]]; then
    echo "[run_qemu] Building kernel and SimpleFS disk image..."
    make -j"$(nproc)"
fi

# Detect native GTK/SDL Display backend
HELP_DISP="$("${QEMU}" -display help 2>&1 || true)"
HAS_NATIVE_GUI=0
DISPLAY_ARGS=(-display none)

if [[ "${HEADLESS}" -eq 0 && "${FORCE_WEB}" -eq 0 ]]; then
    if [[ -n "${DISPLAY:-}" || -n "${WAYLAND_DISPLAY:-}" ]]; then
        if echo "${HELP_DISP}" | grep -qw "gtk"; then
            DISPLAY_ARGS=(-display gtk,grab-on-hover=off)
            HAS_NATIVE_GUI=1
        elif echo "${HELP_DISP}" | grep -qw "sdl"; then
            DISPLAY_ARGS=(-display sdl)
            HAS_NATIVE_GUI=1
        fi
    fi
fi

# If GUI is desired (not --headless) and QEMU lacks GTK/SDL or no X11/Wayland,
# automatically launch the built-in Linux Browser Web GUI (zero .ps1 required!).
if [[ "${HEADLESS}" -eq 0 && ( "${FORCE_WEB}" -eq 1 || "${HAS_NATIVE_GUI}" -eq 0 ) ]]; then
    WEB_ARGS=(
        python3 "${SCRIPT_DIR}/ranaos_web_gui.py"
        --qemu "${QEMU}"
        --kernel "${KERNEL}"
        --disk "${DISK}"
        --web-port "${WEB_PORT}"
        --pet-port "${PET_PORT}"
    )
    if [[ -n "${WAV_OUT}" ]]; then
        WEB_ARGS+=(--wav "${WAV_OUT}")
    fi
    if [[ -n "${APPEND}" ]]; then
        WEB_ARGS+=(--append "${APPEND}")
    fi
    if [[ "${EXTERNAL_PET}" -eq 1 ]]; then
        WEB_ARGS+=(--external-pet)
    fi
    exec "${WEB_ARGS[@]}"
fi

# Detect Audio backend for native GTK/SDL or headless mode
AUDIO_ARGS=()
if [[ -n "${WAV_OUT}" ]]; then
    AUDIO_ARGS=(-audiodev "wav,id=snd0,path=${WAV_OUT},out.frequency=48000,out.channels=2")
elif [[ "${HEADLESS}" -eq 1 ]]; then
    AUDIO_ARGS=(-audiodev none,id=snd0)
else
    HELP_AUD="$("${QEMU}" -audiodev help 2>&1 || true)"
    if [[ -z "${AUDIO_BACKEND}" ]]; then
        for b in pa pipewire sdl alsa; do
            if echo "${HELP_AUD}" | grep -qw "${b}"; then AUDIO_BACKEND="${b}"; break; fi
        done
    fi
    # Host audio servers (notably WSLg, which forwards sound over RDP) jitter by tens of ms;
    # a short host buffer underruns and crackles even when the guest mixer is on time.
    case "${AUDIO_BACKEND}" in
        pa|pipewire) AUDIO_ARGS=(-audiodev "${AUDIO_BACKEND},id=snd0,out.latency=${AUDIO_LATENCY_US}") ;;
        sdl)         AUDIO_ARGS=(-audiodev "sdl,id=snd0,out.buffer-length=${AUDIO_LATENCY_US}") ;;
        alsa)        AUDIO_ARGS=(-audiodev "alsa,id=snd0,out.buffer-length=${AUDIO_LATENCY_US}") ;;
        *)           AUDIO_ARGS=(-audiodev none,id=snd0) ;;
    esac
    echo "[run_qemu] Audio backend: ${AUDIO_BACKEND:-none} (latency ${AUDIO_LATENCY_US} us)"
fi

# PV-GPU Live2D for the native window: guest RAM lives in a shared file so the headless host
# backend (scripts/pvgpu_host.py) can serve kernel GPU jobs and write rendered frames back.
case "${LIVE2D}" in
    auto)   if [[ "${HAS_NATIVE_GUI}" -eq 1 ]]; then LIVE2D=chrome; else LIVE2D=off; fi ;;
    chrome|fake|off) ;;
    *) echo "Unknown --live2d mode: ${LIVE2D} (auto/chrome/fake/off)" >&2; exit 1 ;;
esac
MACHINE_ARGS=(-machine virt,gic-version=2)
HOST_PID=""
RAM_FILE=""
if [[ "${LIVE2D}" != "off" ]]; then
    # tmpfs only if it can hold all 512 MB of guest RAM (containers often cap /dev/shm at 64 MB)
    SHM_DIR="${TMPDIR:-/tmp}"
    SHM_AVAIL_KB="$(df -Pk /dev/shm 2>/dev/null | awk 'NR==2 {print $4}')"
    if [[ -w /dev/shm && "${SHM_AVAIL_KB:-0}" -ge 600000 ]]; then
        SHM_DIR="/dev/shm"
    fi
    RAM_FILE="${SHM_DIR}/ranaos-native-$$.ram"
    MACHINE_ARGS=(
        -machine virt,gic-version=2,memory-backend=mem
        -object "memory-backend-file,id=mem,size=512M,mem-path=${RAM_FILE},share=on"
    )
fi

# One-click link: the GUI's REAL CAT / PHONE buttons talk to scripts/ranapet_link_agent.py.
# WSL2 has no Bluetooth, so on WSL a Windows Python with bleak runs the agent when one exists;
# it reaches the WSL QEMU ports through localhost forwarding (WSL IP as fallback).
AGENT_PID=""
AGENT_CMD=()
AGENT_NOTE=""
AGENT_PY="${SCRIPT_DIR}/ranapet_link_agent.py"
# Windows executables are started directly through WSL interop (no cmd.exe), so the
# working directory stays inside WSL and no Windows drive is entered.
# RANAPET_WIN_PYTHON may list names on the Windows PATH or full paths, e.g.
#   RANAPET_WIN_PYTHON=/mnt/d/Python313/python.exe
win_python_candidates() {
    local c
    for c in ${RANAPET_WIN_PYTHON:-python.exe py.exe}; do
        if [[ -x "${c}" ]]; then echo "${c}"
        elif command -v "${c}" >/dev/null 2>&1; then command -v "${c}"
        fi
    done
}
win_agent_cmd() {
    local win_py wsl_ip py
    command -v wslpath >/dev/null 2>&1 || return 1
    win_py="$(wslpath -w "${AGENT_PY}")" || return 1
    wsl_ip="$(hostname -I 2>/dev/null | awk '{print $1}')"
    while IFS= read -r py; do
        [[ -n "${py}" ]] || continue
        # Bounded probe: a broken interop or the Store "python" alias must not stall the launch
        if timeout -k 2 15 "${py}" "${win_py}" --check </dev/null 2>/dev/null \
                | tr -d '\r' | grep -q '^ble-ok'; then
            AGENT_CMD=("${py}" "${win_py}"
                       --host "127.0.0.1${wsl_ip:+,${wsl_ip}}" --link-port "${LINK_PORT}" --pet-port "${PET_PORT}" --once)
            AGENT_NOTE="Windows $(basename "${py}") + bleak (Bluetooth via Windows)"
            return 0
        fi
    done < <(win_python_candidates)
    return 1
}
local_agent_cmd() {
    AGENT_CMD=(python3 "${AGENT_PY}" --host 127.0.0.1 --link-port "${LINK_PORT}" --pet-port "${PET_PORT}" --once)
    if python3 "${AGENT_PY}" --check >/dev/null 2>&1; then
        AGENT_NOTE="local python3 + bleak"
    else
        AGENT_NOTE="local python3, BLE unavailable ($(python3 "${AGENT_PY}" --check 2>&1 | head -n1))"
    fi
}
case "${LINK_AGENT}" in
    auto)
        if grep -qi microsoft /proc/version 2>/dev/null && win_agent_cmd; then :; else local_agent_cmd; fi ;;
    windows)
        win_agent_cmd || { echo "[run_qemu] No Windows Python with bleak found (set RANAPET_WIN_PYTHON)" >&2; local_agent_cmd; } ;;
    local) local_agent_cmd ;;
    off) ;;
    *) echo "Unknown --link-agent mode: ${LINK_AGENT} (auto/local/windows/off)" >&2; exit 1 ;;
esac

cleanup() {
    local pid
    for pid in "${HOST_PID}" "${AGENT_PID}"; do
        [[ -n "${pid}" ]] || continue
        kill "${pid}" 2>/dev/null || true
        wait "${pid}" 2>/dev/null || true
    done
    [[ -n "${RAM_FILE}" ]] && rm -f "${RAM_FILE}"
}

CMD=(
    "${QEMU}"
    "${MACHINE_ARGS[@]}"
    -cpu cortex-a72
    -smp 4
    -m 512M
    -global virtio-mmio.force-legacy=false
    -drive "file=${DISK},if=none,format=raw,id=hd0"
    -device virtio-blk-device,drive=hd0
    -device virtio-gpu-device
    -device virtio-keyboard-device
    -device virtio-tablet-device
    "${AUDIO_ARGS[@]}"
    -device virtio-sound-device,audiodev=snd0
    -device virtio-serial-device
    -chardev "socket,id=pet,host=0.0.0.0,port=${PET_PORT},server=on,wait=off"
    -device virtserialport,chardev=pet,name=ranapet.0
    -chardev "socket,id=link,host=0.0.0.0,port=${LINK_PORT},server=on,wait=off"
    -device virtserialport,chardev=link,name=ranalink.0
    "${DISPLAY_ARGS[@]}"
    -serial stdio
    -monitor none
    -kernel "${KERNEL}"
)

if [[ -n "${APPEND}" ]]; then
    CMD+=(-append "${APPEND}")
fi

echo "[run_qemu] Launching RanaOS (QEMU $(${QEMU} --version | head -n1))"
echo "[run_qemu] RanaPet virtio-serial TCP bridge listening on 0.0.0.0:${PET_PORT} (link control :${LINK_PORT})"
if [[ "${LIVE2D}" == "off" && ${#AGENT_CMD[@]} -eq 0 ]]; then
    exec "${CMD[@]}"
fi

trap cleanup EXIT
trap 'exit 130' INT TERM
if [[ "${LIVE2D}" != "off" ]]; then
    echo "[run_qemu] Live2D PV-GPU host backend: ${LIVE2D} (guest RAM shared via ${RAM_FILE})"
    python3 "${SCRIPT_DIR}/pvgpu_host.py" --ram "${RAM_FILE}" --renderer "${LIVE2D}" &
    HOST_PID=$!
fi
if [[ ${#AGENT_CMD[@]} -gt 0 ]]; then
    echo "[run_qemu] Cat link agent: ${AGENT_NOTE} (press 2, then click REAL CAT / PHONE)"
    "${AGENT_CMD[@]}" </dev/null &
    AGENT_PID=$!
fi
set +e
"${CMD[@]}"
RC=$?
set -e
exit "${RC}"
