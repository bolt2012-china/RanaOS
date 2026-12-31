#!/usr/bin/env python3
"""Unified automated test suite (T01-T07, T09-T11) for the RanaOS AArch64 kernel.

Every case boots a fresh QEMU instance with `test=<ID>` and checks the kernel's
serial output (plus WAV capture where relevant). RanaPet BLE is verified by hand (M03/M04).

Usage:
  python3 scripts/run_tests.py                 # Run all tests T01..T11, write tests/test_results.md
  python3 scripts/run_tests.py --case T07      # Run a single test case
  python3 scripts/run_tests.py --case T04 T09  # Run selected test cases
  python3 scripts/run_tests.py --list          # List test IDs
  python3 scripts/run_tests.py --no-build      # Skip `make` before running
"""

import argparse
import os
import shutil
import struct
import subprocess
import sys
import tempfile
import time
import wave

PROJ_DIR = os.path.abspath(os.path.join(os.path.dirname(__file__), ".."))
KERNEL_ELF = os.path.join(PROJ_DIR, "build", "ranaos.elf")
DISK_IMG = os.path.join(PROJ_DIR, "resources", "disk.img")
RESULTS_MD = os.path.join(PROJ_DIR, "tests", "test_results.md")


def run_qemu(append_str, disk_path, wav_path=None, timeout=20):
    cmd = [
        "qemu-system-aarch64",
        "-machine", "virt,gic-version=2",
        "-cpu", "cortex-a72",
        "-smp", "4",
        "-m", "512M",
        "-global", "virtio-mmio.force-legacy=false",
        "-drive", f"file={disk_path},if=none,format=raw,id=hd0",
        "-device", "virtio-blk-device,drive=hd0",
        "-device", "virtio-gpu-device",
        "-device", "virtio-keyboard-device",
    ]
    if wav_path:
        cmd += [
            "-audiodev", f"wav,id=snd0,path={wav_path},out.frequency=48000,out.channels=2",
        ]
    else:
        cmd += ["-audiodev", "none,id=snd0"]
    cmd += ["-device", "virtio-sound-device,audiodev=snd0"]

    cmd += [
        "-display", "none",
        "-serial", "stdio",
        "-monitor", "none",
        "-kernel", KERNEL_ELF,
        "-append", append_str,
    ]
    t0 = time.time()
    proc = subprocess.run(cmd, timeout=timeout, stdout=subprocess.PIPE, stderr=subprocess.STDOUT, text=True)
    dt = time.time() - t0
    return proc.returncode, proc.stdout, dt


def analyze_wav(wav_path):
    if not os.path.isfile(wav_path):
        return {"exists": False}
    with wave.open(wav_path, "rb") as w:
        sr = w.getframerate()
        ch = w.getnchannels()
        nf = w.getnframes()
        raw = w.readframes(nf)
    if nf == 0:
        return {"exists": True, "sr": sr, "ch": ch, "frames": 0, "peak": 0, "nonzero_pct": 0.0}
    samples = struct.unpack(f"<{nf * ch}h", raw)
    peak = max(abs(x) for x in samples)
    nz = sum(1 for x in samples if abs(x) > 50)
    return {
        "exists": True,
        "sr": sr,
        "ch": ch,
        "frames": nf,
        "dur_s": round(nf / sr, 2),
        "peak": peak,
        "nonzero_pct": round(100.0 * nz / len(samples), 1),
    }


def extract_metric_line(out, prefix):
    lines = [ln.strip() for ln in out.splitlines() if ln.strip().startswith(prefix)]
    return " | ".join(lines)


def test_t01(tmpdir):
    disk = os.path.join(tmpdir, "t01.img")
    shutil.copy2(DISK_IMG, disk)
    _, out, dt = run_qemu("test=T01", disk, timeout=15)
    ok = "[TEST-RESULT] T01: PASS" in out
    return ok, dt, extract_metric_line(out, "[T01]"), out


def test_t02(tmpdir):
    disk = os.path.join(tmpdir, "t02.img")
    shutil.copy2(DISK_IMG, disk)
    _, out, dt = run_qemu("test=T02", disk, timeout=18)
    ok = "[TEST-RESULT] T02: PASS" in out
    return ok, dt, extract_metric_line(out, "[T02]"), out


def test_t03(tmpdir):
    disk = os.path.join(tmpdir, "t03.img")
    shutil.copy2(DISK_IMG, disk)
    _, out, dt = run_qemu("test=T03", disk, timeout=18)
    ok = "[TEST-RESULT] T03: PASS" in out and "[EL0 FAULT]" in out and "ec=0x24" in out
    return ok, dt, extract_metric_line(out, "[T03]"), out


def test_t04(tmpdir):
    disk = os.path.join(tmpdir, "t04.img")
    shutil.copy2(DISK_IMG, disk)
    _, out1, dt1 = run_qemu("test=T04", disk, timeout=15)
    ok1 = "[TEST-RESULT] T04: PASS" in out1

    # Second QEMU boot against the exact same disk image -> verifies persistence across reboot!
    _, out2, dt2 = run_qemu("test=T04_REBOOT", disk, timeout=15)
    ok2 = "[TEST-RESULT] T04_REBOOT: PASS" in out2

    # Third QEMU boot against a corrupted superblock -> verifies CRC32 rejection without panic!
    bad_disk = os.path.join(tmpdir, "t04_corrupt.img")
    shutil.copy2(DISK_IMG, bad_disk)
    with open(bad_disk, "r+b") as f:
        f.seek(0)
        f.write(b"\xDE\xAD\xBE\xEF")
    _, out3, dt3 = run_qemu("test=T04_CORRUPT", bad_disk, timeout=15)
    ok3 = "[TEST-RESULT] T04_CORRUPT: PASS" in out3

    detail = " ; ".join([
        extract_metric_line(out1, "[T04]"),
        extract_metric_line(out2, "[T04-REBOOT]"),
        extract_metric_line(out3, "[T04-CORRUPT]"),
    ])
    return (ok1 and ok2 and ok3), (dt1 + dt2 + dt3), detail, out1 + "\n---REBOOT---\n" + out2 + "\n---CORRUPT---\n" + out3


def test_t05(tmpdir):
    disk = os.path.join(tmpdir, "t05.img")
    wav = os.path.join(tmpdir, "t05_bgm.wav")
    shutil.copy2(DISK_IMG, disk)
    _, out, dt = run_qemu("test=T05", disk, wav_path=wav, timeout=18)
    w = analyze_wav(wav)
    wav_ok = w.get("exists") and w.get("sr") == 48000 and w.get("ch") == 2 and w.get("peak", 0) > 2000 and w.get("nonzero_pct", 0) > 50.0
    ok = ("[TEST-RESULT] T05: PASS" in out) and wav_ok
    detail = f"{extract_metric_line(out, '[T05]')} | WAV({w})"
    return ok, dt, detail, out


def test_t06(tmpdir):
    disk = os.path.join(tmpdir, "t06.img")
    shutil.copy2(DISK_IMG, disk)
    _, out, dt = run_qemu("test=T06", disk, timeout=22)
    ok = "[TEST-RESULT] T06: PASS" in out
    return ok, dt, extract_metric_line(out, "[T06]"), out


def test_t07(tmpdir):
    disk = os.path.join(tmpdir, "t07.img")
    wav = os.path.join(tmpdir, "t07_concurrent.wav")
    shutil.copy2(DISK_IMG, disk)
    _, out, dt = run_qemu("test=T07", disk, wav_path=wav, timeout=25)
    w = analyze_wav(wav)
    wav_ok = w.get("exists") and w.get("sr") == 48000 and w.get("ch") == 2 and w.get("peak", 0) > 2000 and w.get("nonzero_pct", 0) > 85.0
    ok = ("[TEST-RESULT] T07: PASS" in out) and wav_ok
    detail = f"{extract_metric_line(out, '[T07]')} | WAV({w})"
    return ok, dt, detail, out


def test_t09(tmpdir):
    disk = os.path.join(tmpdir, "t09.img")
    shutil.copy2(DISK_IMG, disk)
    _, out, dt = run_qemu("test=T09", disk, timeout=20)
    ok = "[TEST-RESULT] T09: PASS" in out
    return ok, dt, extract_metric_line(out, "[T09]"), out


def test_t10(tmpdir):
    disk = os.path.join(tmpdir, "t10.img")
    shutil.copy2(DISK_IMG, disk)
    _, out, dt = run_qemu("test=T10", disk, timeout=20)
    ok = "[TEST-RESULT] T10: PASS" in out and "[test_vm.elf] PASS" in out
    detail = f"{extract_metric_line(out, '[T10]')} | {extract_metric_line(out, '[test_vm.elf]')}"
    return ok, dt, detail, out


def test_t11(tmpdir):
    disk = os.path.join(tmpdir, "t11.img")
    shutil.copy2(DISK_IMG, disk)
    _, out, dt = run_qemu("test=T11", disk, timeout=20)
    ok = "[TEST-RESULT] T11: PASS" in out and "ALL PV-GPU SCHEDULER CHECKS PASSED" in out
    fifo_l = extract_metric_line(out, "[test_gpu] A/B FIFO")
    prio_l = extract_metric_line(out, "[test_gpu] A/B PRIO")
    detail = f"{extract_metric_line(out, '[T11]')} | {fifo_l} | {prio_l}"
    return ok, dt, detail, out


ALL_TESTS = [
    ("T01", "Boot, 4-Level MMU, Timer & Memory Allocator (incl. OOM)", test_t01),
    ("T02", "4-Core SMP Preemptive Scheduler, Spinlock/Mutex & SPSC Ring", test_t02),
    ("T03", "EL0 User-Mode Isolation, ELF64 Loader, Syscalls & IPC", test_t03),
    ("T04", "VirtIO-Blk SimpleFS Persistence, Reboot & Corrupt-SB Boundary", test_t04),
    ("T05", "Independent BGM & Real-Time Audio Mixer (WAV PCM Verified)", test_t05),
    ("T06", "mGBA Emulator Execution, Rendering, Input & Save/Load State", test_t06),
    ("T07", "Concurrent GBA (Core 1) + Independent BGM (Core 2) + HUD", test_t07),
    ("T09", "Priority Inheritance (PIP) Mutex A/B Benchmark & RT Profiler", test_t09),
    ("T10", "EL0 VMA Demand Paging (mmap/munmap) & Copy-on-Write fork/waitpid", test_t10),
    ("T11", "Paravirtualized GPU Scheduler (PV-GPU, Quota & FIFO vs PRIO A/B)", test_t11),
]


def write_results_md(results, total_dt):
    os.makedirs(os.path.dirname(RESULTS_MD), exist_ok=True)
    passed = sum(1 for r in results if r["ok"])
    try:
        qemu_ver = subprocess.run(["qemu-system-aarch64", "--version"], capture_output=True,
                                  text=True).stdout.splitlines()[0]
    except Exception:
        qemu_ver = "unknown"
    lines = [
        "# RanaOS Automated Test Results (T01–T07, T09–T11)",
        "",
        f"- **Summary**: **{passed}/{len(results)} PASSED** (total wall time: `{total_dt:.2f}s`)",
        f"- **Date**: `{time.strftime('%Y-%m-%d %H:%M:%S')}`",
        f"- **Host**: `{' '.join(os.uname()[i] for i in (0, 2, 4))}`, `{qemu_ver}`",
        f"- **Machine**: `qemu-system-aarch64 -machine virt,gic-version=2 -cpu cortex-a72 -smp 4 -m 512M`",
        "- **Command**: `python3 scripts/run_tests.py`",
        "",
        "| Case | Description | Status | Time (s) | Key Metrics |",
        "|------|-------------|--------|----------|-------------|",
    ]
    for r in results:
        st = "PASS" if r["ok"] else "FAIL"
        det = r["detail"].replace("|", "\\|")
        lines.append(f"| `{r['id']}` | {r['desc']} | **{st}** | {r['dt']:.2f} | {det} |")
    lines.append("")
    with open(RESULTS_MD, "w") as f:
        f.write("\n".join(lines))


def main():
    ap = argparse.ArgumentParser(description="RanaOS Unified Automated QEMU Test Runner")
    ap.add_argument("--case", nargs="+", help="Run specific test case ID(s), e.g. --case T01 T07")
    ap.add_argument("--no-build", action="store_true", help="Skip running `make` before tests")
    ap.add_argument("--verbose", action="store_true", help="Print full QEMU serial logs for each case")
    ap.add_argument("--list", action="store_true", help="List test case IDs and exit")
    args = ap.parse_args()

    if args.list:
        for tid, desc, _ in ALL_TESTS:
            print(f"{tid}  {desc}")
        return 0

    if not args.no_build:
        print("[TESTS] Building kernel, EL0 apps, and disk image...", flush=True)
        subprocess.run(["make", "-j4"], cwd=PROJ_DIR, check=True)

    selected = ALL_TESTS
    if args.case:
        wanted = set(c.upper() for c in args.case)
        selected = [t for t in ALL_TESTS if t[0] in wanted]
        if not selected:
            print(f"No matching test cases for: {args.case}", file=sys.stderr)
            return 2

    results = []
    t_all = time.time()
    with tempfile.TemporaryDirectory(prefix="ranaos_tests_") as tmpdir:
        for tid, desc, fn in selected:
            print(f"[RUN ] {tid}: {desc} ...", flush=True)
            try:
                ok, dt, detail, log = fn(tmpdir)
            except Exception as e:
                ok, dt, detail, log = False, 0.0, f"EXCEPTION: {e}", str(e)
            status = "PASS" if ok else "FAIL"
            print(f"[{status}] {tid} ({dt:.2f}s) -- {detail}", flush=True)
            if args.verbose or not ok:
                print("------ QEMU LOG ------")
                print(log)
                print("----------------------")
            results.append({"id": tid, "desc": desc, "ok": ok, "dt": dt, "detail": detail})

    total_dt = time.time() - t_all
    passed = sum(1 for r in results if r["ok"])
    print("\n============================================================")
    print(f"  RanaOS Test Summary: {passed}/{len(results)} PASSED ({total_dt:.2f}s)")
    print("============================================================")
    if len(selected) == len(ALL_TESTS):
        write_results_md(results, total_dt)
        print(f"  Saved report to: {RESULTS_MD}")

    return 0 if passed == len(results) else 1


if __name__ == "__main__":
    sys.exit(main())
