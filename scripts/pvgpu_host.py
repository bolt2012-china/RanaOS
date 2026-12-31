#!/usr/bin/env python3
"""RanaOS PV-GPU headless host backend: Live2D for the native QEMU GTK/SDL window (Python 3 stdlib only).

QEMU runs with its guest RAM in a shared file (memory-backend-file,share=on). This process:
  1. mmaps that file and locates the kernel's PV-GPU DMA ring by scanning for PVGPU_MAGIC;
  2. serves a minimal page (scripts/rana_live2d.js + local Cubism runtime/model) and launches a
     headless Chrome/Chromium that renders Live2D with WebGL2 (SwiftShader if no host GPU);
  3. forwards kernel GPU jobs to the page, writes completions back into the ring, and copies every
     rendered 480x320 BGRX frame into the kernel's render target (rt_* fields, seq/ack handshake).
The kernel compositor scans those frames out into the RanaPet stage of the native window.

  --renderer chrome   headless Chrome/Chromium (default)
  --renderer fake     synthetic frames from Python (pipeline test without a browser)
"""

import argparse
import glob
import json
import mmap
import os
import shutil
import signal
import socket
import struct
import subprocess
import sys
import tempfile
import threading
import time
import base64
import hashlib

from ranaos_web_gui import (
    LIVE2D_MODEL_DIR, LIVE2D_RT_DIR, RAM_BASE, SCRIPT_DIR, WS_MAGIC,
    PVGPU_CMD_FMT, PVGPU_CMD_STRIDE, PVGPU_CPL_FMT, PVGPU_CPL_STRIDE, PVGPU_MAGIC,
    PVGPU_OFF_CMD_HEAD, PVGPU_OFF_CMD_TAIL, PVGPU_OFF_CMDS, PVGPU_OFF_CPL_HEAD, PVGPU_OFF_CPLS,
    PVGPU_OFF_HB_SEQ, PVGPU_OFF_HW_ONLINE, PVGPU_OFF_RENDERER, PVGPU_RING_SIZE,
    ws_encode_frame,
)

PAGE_SIZE = 4096
PVGPU_VERSION = 1
PVGPU_OP_RENDER_CAT = 1
APP_RANAPET = 2

# Render-target block appended to pvgpu_dma_ring_t (src/kernel/include/gpu_sched.h)
PVGPU_OFF_RT = 8368
PVGPU_RT_MAGIC = 0x54475452
PVGPU_RT_FMT = "<IIIIQ"          # magic, width, height, stride, pa
PVGPU_OFF_RT_SEQ = PVGPU_OFF_RT + 24
PVGPU_OFF_RT_ACK = PVGPU_OFF_RT + 28
PVGPU_OFF_RT_FENCE = PVGPU_OFF_RT + 32
PVGPU_OFF_RT_HOST_US = PVGPU_OFF_RT + 40

FRAME_HDR = struct.Struct("<QII")  # fence, host_us, width | height << 16

# Jobs forwarded to the renderer at once; further RENDER_CAT jobs are completed immediately.
# Coalescing is lossless: each job carries the current motion seq, so a skipped trigger fires next frame.
MAX_IN_FLIGHT = 2

PAGE_HTML = r"""<!DOCTYPE html>
<html><head><meta charset="utf-8"><title>RanaOS PV-GPU headless</title>
<style>html,body{margin:0;background:#000;overflow:hidden}#glview{display:block;width:480px;height:320px}</style>
</head><body>
<canvas id="glview" width="480" height="320"></canvas>
<script type="module" src="/rana_live2d.js"></script>
<script type="module">
const APP_RANAPET = 2;
const glView = document.getElementById('glview');
let W = 480, H = 320, ready = false;
const out = document.createElement('canvas');
const ctx = out.getContext('2d', { willReadFrequently: true });
const bg = document.createElement('canvas');

function paintBackdrop() {
  out.width = bg.width = W; out.height = bg.height = H;
  const b = bg.getContext('2d');
  /* Same backdrop as the web GUI's #gl-stage: radial-gradient(circle at 50% 35%, #1e293b, #0b1120) */
  const cx = W * 0.5, cy = H * 0.35;
  const g = b.createRadialGradient(cx, cy, 0, cx, cy, Math.hypot(Math.max(cx, W - cx), Math.max(cy, H - cy)));
  g.addColorStop(0, '#1e293b'); g.addColorStop(1, '#0b1120');
  b.fillStyle = g; b.fillRect(0, 0, W, H);
}

const ws = new WebSocket('ws://' + location.host + '/ws');
ws.binaryType = 'arraybuffer';
const send = (o) => { if (ws.readyState === WebSocket.OPEN) ws.send(JSON.stringify(o)); };
const log = (level, msg) => send({ type: 'gpu_log', level, msg: String(msg) });
window.addEventListener('error', (e) => log('error', e.message));

function sendFrame(fence, hostUs) {
  ctx.drawImage(bg, 0, 0);
  ctx.drawImage(glView, 0, 0, W, H);
  const rgba = new Uint32Array(ctx.getImageData(0, 0, W, H).data.buffer);
  const buf = new ArrayBuffer(16 + W * H * 4);
  const hdr = new DataView(buf);
  hdr.setBigUint64(0, BigInt(fence), true);
  hdr.setUint32(8, hostUs >>> 0, true);
  hdr.setUint32(12, (W | (H << 16)) >>> 0, true);
  const bgrx = new Uint32Array(buf, 16);
  for (let i = 0; i < rgba.length; i++) {
    const v = rgba[i];                       /* bytes R,G,B,A -> B,G,R,X */
    bgrx[i] = (v & 0x0000ff00) | ((v & 0xff) << 16) | ((v >>> 16) & 0xff) | 0xff000000;
  }
  ws.send(buf);
}

ws.onmessage = (ev) => {
  if (typeof ev.data !== 'string') return;
  const m = JSON.parse(ev.data);
  if (m.type === 'config') {
    W = m.width; H = m.height;
    glView.width = W; glView.height = H;
    glView.style.width = W + 'px'; glView.style.height = H + 'px';
    paintBackdrop();
  } else if (m.type === 'gpu_job') {
    const t0 = performance.now();
    const execUs = ready ? window.RanaLive2D.executeKernelGpuJob(m) : 250;
    if (ready && m.op === 1 && m.app_mode === APP_RANAPET) {
      sendFrame(m.fence, Math.round((performance.now() - t0) * 1000));
    }
    send({ type: 'gpu_cpl', fence: m.fence, ctx: m.ctx, exec_us: execUs });
  }
};

ws.onopen = async () => {
  for (let i = 0; i < 200 && !window.RanaLive2D; i++) await new Promise(r => setTimeout(r, 50));
  if (!window.RanaLive2D) { send({ type: 'gpu_fail', error: 'rana_live2d.js failed to load' }); return; }
  const info = await window.RanaLive2D.init(glView, (msg) => log('info', msg));
  if (!info.ok) { send({ type: 'gpu_fail', error: info.error || 'WebGL2 unavailable' }); return; }
  ready = true;
  send({ type: 'gpu_hello', renderer: info.renderer || 'WebGL2' });
};
</script></body></html>
"""

CHROME_CANDIDATES = [
    "google-chrome", "google-chrome-stable", "chromium", "chromium-browser", "microsoft-edge",
]


def recv_into_exact(sock: socket.socket, n: int):
    buf = bytearray(n)
    view = memoryview(buf)
    got = 0
    while got < n:
        k = sock.recv_into(view[got:], n - got)
        if k == 0:
            return None
        got += k
    return buf


def ws_recv_message(sock: socket.socket):
    """Reassembles fragmented messages (Chrome splits large binary messages into continuation frames)."""
    first_op, parts = None, []
    while True:
        fin, op, data = ws_recv_frame(sock)
        if op is None:
            return None, None
        if op >= 0x08:              # Control frames may be interleaved with fragments
            if first_op is None:
                return op, data
            continue
        if op != 0x00:
            first_op, parts = op, [data]
        elif first_op is not None:
            parts.append(data)
        if fin and first_op is not None:
            return first_op, b"".join(parts)


def ws_recv_frame(sock: socket.socket):
    """Like ranaos_web_gui.ws_recv_frame, but unmasks with one big-int XOR (a 600 KB frame in ~1 ms)."""
    hdr = recv_into_exact(sock, 2)
    if hdr is None:
        return None, None, None
    fin = (hdr[0] & 0x80) != 0
    opcode, masked, length = hdr[0] & 0x0F, (hdr[1] & 0x80) != 0, hdr[1] & 0x7F
    if length == 126:
        ext = recv_into_exact(sock, 2)
        if ext is None:
            return None, None, None
        length = struct.unpack("!H", ext)[0]
    elif length == 127:
        ext = recv_into_exact(sock, 8)
        if ext is None:
            return None, None, None
        length = struct.unpack("!Q", ext)[0]
    mask = recv_into_exact(sock, 4) if masked else None
    if masked and mask is None:
        return None, None, None
    data = recv_into_exact(sock, length) if length else bytearray()
    if data is None:
        return None, None, None
    if masked and length:
        key = (bytes(mask) * (length // 4 + 1))[:length]
        data = (int.from_bytes(data, "little") ^ int.from_bytes(key, "little")).to_bytes(length, "little")
    return fin, opcode, bytes(data)


def find_chrome(explicit: str) -> str:
    if explicit:
        return explicit if (os.path.isfile(explicit) or shutil.which(explicit)) else ""
    env = os.environ.get("RANAOS_CHROME", "")
    if env and (os.path.isfile(env) or shutil.which(env)):
        return env
    for c in CHROME_CANDIDATES:
        p = shutil.which(c)
        if p:
            return p
    roots = [os.environ.get("PLAYWRIGHT_BROWSERS_PATH", ""), os.path.expanduser("~/.cache/ms-playwright"),
             "/opt/ms-playwright"]
    for root in filter(None, roots):
        for pattern in ("chromium-*/chrome-linux*/chrome", "chromium_headless_shell-*/chrome-linux*/headless_shell"):
            hits = sorted(glob.glob(os.path.join(root, pattern)))
            if hits:
                return hits[-1]
    return ""


class PvGpuHost:
    def __init__(self, args):
        self.args = args
        self.stop_ev = threading.Event()
        self.mm = None
        self.fd = None
        self.base = None          # Ring offset inside the RAM file
        self.rt = None            # (offset, width, height, stride) of the render target
        self.lock = threading.Lock()
        self.client = None        # Renderer WebSocket (chrome mode)
        self.client_lock = threading.Lock()
        self.renderer = ""
        self.online = False
        self.in_flight = 0
        self.pending_frame = None  # Latest frame waiting for the kernel to ack the previous one
        self.hb_seq = 0
        self.frames_in = 0
        self.frames_out = 0
        self.frames_dropped = 0
        self.chrome = None
        self.chrome_dir = None
        self.fake_t0 = time.monotonic()
        self.fake_bg = None

    def log(self, msg: str):
        print(f"[PVGPU-HOST] {msg}", flush=True)

    # ---------------------------------------------------------------- guest RAM / ring discovery
    def open_ram(self) -> bool:
        if self.mm is not None:
            return True
        try:
            if os.path.getsize(self.args.ram) == 0:
                return False
            self.fd = os.open(self.args.ram, os.O_RDWR)
            self.mm = mmap.mmap(self.fd, 0, access=mmap.ACCESS_WRITE)
            return True
        except OSError:
            return False

    def ring_valid(self, off: int) -> bool:
        magic, ver = struct.unpack_from("<II", self.mm, off)
        if magic != PVGPU_MAGIC or ver != PVGPU_VERSION:
            return False
        rt_magic, w, h, stride, pa = struct.unpack_from(PVGPU_RT_FMT, self.mm, off + PVGPU_OFF_RT)
        if rt_magic != PVGPU_RT_MAGIC or not (0 < w <= 4096 and 0 < h <= 4096 and stride >= w * 4):
            return False
        rt_off = pa - RAM_BASE
        return 0 <= rt_off and rt_off + stride * h <= len(self.mm)

    def find_ring(self) -> bool:
        if self.base is not None and self.ring_valid(self.base):
            return True
        if self.base is not None:
            self.log("PV-GPU ring vanished (guest reset?), rescanning")
            self.base = None
            self.rt = None
            self.online = False
        magic = struct.pack("<I", PVGPU_MAGIC)
        mm = self.mm
        for off in range(0, len(mm) - PAGE_SIZE, PAGE_SIZE):
            if mm[off:off + 4] == magic and self.ring_valid(off):
                _, w, h, stride, pa = struct.unpack_from(PVGPU_RT_FMT, mm, off + PVGPU_OFF_RT)
                self.base = off
                self.rt = (pa - RAM_BASE, w, h, stride)
                self.log(f"ring at pa=0x{RAM_BASE + off:x}, render target {w}x{h} at pa=0x{pa:x}")
                if self.client is not None:
                    self.send_config(self.client)
                return True
        return False

    # ---------------------------------------------------------------- ring I/O
    def set_online(self, online: bool, renderer: str = ""):
        if self.base is None:
            return
        base = self.base
        name = (renderer if online else "Kernel-SW-Fallback").encode("utf-8", errors="ignore")[:63]
        self.mm[base + PVGPU_OFF_RENDERER: base + PVGPU_OFF_RENDERER + 64] = name + b"\x00" * (64 - len(name))
        self.hb_seq += 1
        struct.pack_into("<I", self.mm, base + PVGPU_OFF_HB_SEQ, self.hb_seq & 0xFFFFFFFF)
        struct.pack_into("<I", self.mm, base + PVGPU_OFF_HW_ONLINE, 1 if online else 0)

    def complete(self, fence: int, ctx: int, exec_us: int):
        if self.base is None:
            return
        base = self.base
        head = struct.unpack_from("<I", self.mm, base + PVGPU_OFF_CPL_HEAD)[0]
        off = base + PVGPU_OFF_CPLS + (head & (PVGPU_RING_SIZE - 1)) * PVGPU_CPL_STRIDE
        struct.pack_into(PVGPU_CPL_FMT, self.mm, off, int(fence), int(ctx), 0, int(exec_us), 0)
        struct.pack_into("<I", self.mm, base + PVGPU_OFF_CPL_HEAD, (head + 1) & 0xFFFFFFFF)

    def publish_frame(self):
        """Copy the pending frame into the render target once the kernel acked the previous one."""
        if self.pending_frame is None or self.base is None:
            return
        base = self.base
        seq, ack = struct.unpack_from("<II", self.mm, base + PVGPU_OFF_RT_SEQ)
        if seq != ack:
            return
        fence, host_us, w, h, pixels = self.pending_frame
        self.pending_frame = None
        rt_off, rw, rh, stride = self.rt
        if (w, h) != (rw, rh):
            self.frames_dropped += 1
            return
        row = w * 4
        if stride == row:
            self.mm[rt_off: rt_off + row * h] = pixels
        else:
            for y in range(h):
                self.mm[rt_off + y * stride: rt_off + y * stride + row] = pixels[y * row:(y + 1) * row]
        struct.pack_into("<QQ", self.mm, base + PVGPU_OFF_RT_FENCE, fence, host_us)
        # x86-64/arm64 hosts: the seq store is ordered after the pixel stores (mmap writes are plain stores;
        # x86 TSO keeps them in order, and the kernel reads seq before pixels with a dmb).
        struct.pack_into("<I", self.mm, base + PVGPU_OFF_RT_SEQ, (seq + 1) & 0xFFFFFFFF)
        self.frames_out += 1

    def accept_frame(self, fence: int, host_us: int, w: int, h: int, pixels: bytes):
        if len(pixels) != w * h * 4:
            self.frames_dropped += 1
            return
        with self.lock:
            if self.pending_frame is not None:
                self.frames_dropped += 1
            self.pending_frame = (fence, host_us, w, h, pixels)
            self.frames_in += 1
            self.publish_frame()

    # ---------------------------------------------------------------- job dispatch
    def dispatch(self) -> int:
        base = self.base
        head, tail = struct.unpack_from("<II", self.mm, base + PVGPU_OFF_CMD_HEAD)
        n = 0
        while tail != head and n < 16:
            off = base + PVGPU_OFF_CMDS + (tail & (PVGPU_RING_SIZE - 1)) * PVGPU_CMD_STRIDE
            (fence, ctx, _owner, prio, op, cost, _flags, s0, s1, s2, s3,
             tail_deg, face, action, app_mode, stress_iters) = struct.unpack_from(PVGPU_CMD_FMT, self.mm, off)
            tail = (tail + 1) & 0xFFFFFFFF
            struct.pack_into("<I", self.mm, base + PVGPU_OFF_CMD_TAIL, tail)
            n += 1
            job = {
                "type": "gpu_job", "fence": fence, "ctx": ctx, "prio": prio, "op": op, "cost": cost,
                "servos": [s0, s1, s2, s3], "tail": tail_deg, "face": face, "action": action,
                "app_mode": app_mode, "stress_iters": stress_iters,
            }
            if not self.online:
                self.complete(fence, ctx, 200)
            elif op == PVGPU_OP_RENDER_CAT and self.in_flight >= MAX_IN_FLIGHT:
                self.complete(fence, ctx, 200)
            elif self.args.renderer == "fake":
                self.fake_render(job)
            else:
                self.in_flight += 1
                c = self.client
                if c is None or not self.ws_send(c, ws_encode_frame(json.dumps(job).encode("utf-8"), 0x01)):
                    self.in_flight -= 1
                    self.complete(fence, ctx, 200)
        return n

    def fake_render(self, job):
        """Synthetic renderer: moving bar over a gradient, so the scanout path is testable without a browser."""
        t0 = time.monotonic()
        if job["op"] == PVGPU_OP_RENDER_CAT and job["app_mode"] == APP_RANAPET and self.rt is not None:
            _, w, h, _ = self.rt
            row = w * 4
            if self.fake_bg is None or len(self.fake_bg) != row * h:
                rows = []
                for y in range(h):
                    c = 0x20 + (y * 0x50) // h
                    rows.append(bytes((c, c // 2, 0x10, 0xFF)) * w)
                self.fake_bg = b"".join(rows)
            bar_h = 24
            y0 = int((time.monotonic() - self.fake_t0) * 120) % (h - bar_h)
            bar = bytes((0xF8, 0xBD, 0x38, 0xFF)) * w * bar_h  # BGRX of #38bdf8
            frame = self.fake_bg[:y0 * row] + bar + self.fake_bg[(y0 + bar_h) * row:]
            host_us = int((time.monotonic() - t0) * 1e6)
            if self.pending_frame is not None:
                self.frames_dropped += 1
            self.pending_frame = (job["fence"], host_us, w, h, frame)  # Caller (dispatch) holds self.lock
            self.frames_in += 1
            self.publish_frame()
        self.complete(job["fence"], job["ctx"], max(80, int((time.monotonic() - t0) * 1e6)))

    def ring_loop(self):
        last_hb = 0.0
        last_stat = time.monotonic()
        waiting_logged = False
        while not self.stop_ev.is_set():
            if not self.open_ram():
                time.sleep(0.05)
                continue
            with self.lock:
                found = self.find_ring()
            if not found:
                if not waiting_logged:
                    self.log("waiting for the kernel PV-GPU ring...")
                    waiting_logged = True
                time.sleep(0.2)
                continue
            now = time.monotonic()
            with self.lock:
                if self.online and now - last_hb >= 0.25:
                    self.set_online(True, self.renderer)
                    last_hb = now
                n = self.dispatch()
                self.publish_frame()
            if self.args.stats and now - last_stat >= 5.0:
                dt = now - last_stat
                self.log(f"frames in={self.frames_in / dt:.1f}/s out={self.frames_out / dt:.1f}/s "
                         f"dropped={self.frames_dropped}")
                self.frames_in = self.frames_out = self.frames_dropped = 0
                last_stat = now
            if n == 0:
                time.sleep(0.002)

    # ---------------------------------------------------------------- renderer WebSocket / HTTP
    def ws_send(self, client, data: bytes) -> bool:
        sock, lock = client
        try:
            with lock:
                sock.sendall(data)
            return True
        except OSError:
            return False

    def send_config(self, client):
        if self.rt is None:
            return
        _, w, h, _ = self.rt
        self.ws_send(client, ws_encode_frame(json.dumps({"type": "config", "width": w, "height": h}).encode(), 0x01))

    def handle_ws(self, conn: socket.socket):
        client = (conn, threading.Lock())
        with self.client_lock:
            self.client = client
        with self.lock:
            self.send_config(client)
        try:
            while not self.stop_ev.is_set():
                op, data = ws_recv_message(conn)
                if op is None or op == 0x08:
                    break
                if op == 0x02 and len(data) >= FRAME_HDR.size:
                    fence, host_us, wh = FRAME_HDR.unpack_from(data)
                    self.accept_frame(fence, host_us, wh & 0xFFFF, wh >> 16, data[FRAME_HDR.size:])
                    continue
                if op != 0x01:
                    continue
                ev = json.loads(data.decode("utf-8"))
                t = ev.get("type")
                if t == "gpu_cpl":
                    with self.lock:
                        self.in_flight = max(0, self.in_flight - 1)
                        self.complete(ev.get("fence", 0), ev.get("ctx", 0), ev.get("exec_us", 200))
                elif t == "gpu_hello":
                    with self.lock:
                        self.renderer = "Headless " + str(ev.get("renderer", "WebGL2"))
                        self.online = True
                        self.in_flight = 0
                        self.set_online(True, self.renderer)
                    self.log(f"Live2D renderer online: {self.renderer}")
                elif t == "gpu_fail":
                    self.log(f"Live2D renderer failed: {ev.get('error')} -> stage keeps waiting for Live2D")
                elif t == "gpu_log" and self.args.verbose:
                    self.log(f"page[{ev.get('level')}] {ev.get('msg')}")
        except OSError:
            pass
        except Exception as e:
            self.log(f"renderer connection error: {e!r}")
        finally:
            with self.client_lock:
                if self.client is client:
                    self.client = None
            with self.lock:
                self.online = False
                self.in_flight = 0
                self.set_online(False)
            self.log("renderer disconnected -> stage keeps waiting for Live2D")
            conn.close()

    def handle_http(self, conn: socket.socket):
        try:
            conn.settimeout(10.0)
            req = b""
            while b"\r\n\r\n" not in req and len(req) < 8192:
                c = conn.recv(2048)
                if not c:
                    conn.close()
                    return
                req += c
            lines = req.decode("utf-8", errors="ignore").split("\r\n")
            parts = lines[0].split(" ")
            path = (parts[1] if len(parts) > 1 else "/").split("?", 1)[0]
            headers = {}
            for ln in lines[1:]:
                if ":" in ln:
                    k, v = ln.split(":", 1)
                    headers[k.strip().lower()] = v.strip()

            if path == "/ws" and headers.get("upgrade", "").lower() == "websocket":
                accept = base64.b64encode(hashlib.sha1(
                    (headers.get("sec-websocket-key", "") + WS_MAGIC).encode()).digest()).decode()
                conn.sendall(("HTTP/1.1 101 Switching Protocols\r\nUpgrade: websocket\r\n"
                              f"Connection: Upgrade\r\nSec-WebSocket-Accept: {accept}\r\n\r\n").encode())
                conn.settimeout(None)
                self.handle_ws(conn)
                return

            fpath, body = None, None
            if path == "/":
                body, ctype = PAGE_HTML.encode("utf-8"), "text/html; charset=utf-8"
            elif path == "/rana_live2d.js":
                fpath = os.path.join(SCRIPT_DIR, "rana_live2d.js")
            else:
                for prefix, root in (("/live2d_rt/", LIVE2D_RT_DIR), ("/live2d_model/", LIVE2D_MODEL_DIR)):
                    if path.startswith(prefix):
                        rel = os.path.normpath(path[len(prefix):]).lstrip("/")
                        if ".." not in rel.split(os.sep):
                            fpath = os.path.join(root, rel)
            if body is None:
                if not fpath or not os.path.isfile(fpath):
                    conn.sendall(b"HTTP/1.1 404 Not Found\r\nContent-Length: 0\r\nConnection: close\r\n\r\n")
                    conn.close()
                    return
                ctype = {
                    ".js": "application/javascript; charset=utf-8",
                    ".mjs": "application/javascript; charset=utf-8",
                    ".wasm": "application/wasm",
                    ".json": "application/json; charset=utf-8",
                    ".png": "image/png",
                }.get(os.path.splitext(fpath)[1].lower(), "application/octet-stream")
                with open(fpath, "rb") as f:
                    body = f.read()
            conn.sendall((f"HTTP/1.1 200 OK\r\nContent-Type: {ctype}\r\nContent-Length: {len(body)}\r\n"
                          "Cache-Control: no-store\r\nConnection: close\r\n\r\n").encode() + body)
            conn.close()
        except Exception:
            try:
                conn.close()
            except OSError:
                pass

    def http_loop(self, srv: socket.socket):
        srv.settimeout(0.5)
        while not self.stop_ev.is_set():
            try:
                conn, _ = srv.accept()
            except socket.timeout:
                continue
            except OSError:
                break
            threading.Thread(target=self.handle_http, args=(conn,), daemon=True).start()

    def launch_chrome(self, port: int) -> bool:
        exe = find_chrome(self.args.chrome)
        if not exe:
            self.log("no Chrome/Chromium found (set --chrome or RANAOS_CHROME, or install chromium) "
                     "-> stage keeps waiting for Live2D")
            return False
        self.chrome_dir = tempfile.mkdtemp(prefix="ranaos-chrome-")
        cmd = [
            exe, "--headless=new", f"--user-data-dir={self.chrome_dir}",
            "--no-first-run", "--no-default-browser-check", "--disable-extensions", "--mute-audio",
            "--ignore-gpu-blocklist", "--enable-unsafe-swiftshader", "--use-angle=swiftshader",
            "--disable-background-timer-throttling", "--disable-renderer-backgrounding",
            "--disable-backgrounding-occluded-windows", "--window-size=480,320",
            f"http://127.0.0.1:{port}/",
        ]
        if self.args.chrome_gpu:
            cmd.remove("--use-angle=swiftshader")
        if hasattr(os, "geteuid") and os.geteuid() == 0:
            cmd.insert(1, "--no-sandbox")
        log_path = os.path.join(self.chrome_dir, "chrome.log")
        self.log(f"launching {exe} (log: {log_path})")
        with open(log_path, "wb") as logf:
            self.chrome = subprocess.Popen(cmd, stdin=subprocess.DEVNULL, stdout=logf, stderr=logf,
                                           start_new_session=True)
        return True

    def run(self) -> int:
        def on_sig(signum, frame):
            self.stop_ev.set()
        signal.signal(signal.SIGINT, on_sig)
        signal.signal(signal.SIGTERM, on_sig)

        threads = [threading.Thread(target=self.ring_loop, daemon=True)]
        srv = None
        if self.args.renderer == "fake":
            self.renderer = "Host-Fake-Renderer"
            self.online = True
        else:
            srv = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
            srv.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
            srv.bind(("127.0.0.1", self.args.port))
            srv.listen(8)
            port = srv.getsockname()[1]
            self.log(f"renderer page on http://127.0.0.1:{port}/")
            threads.append(threading.Thread(target=self.http_loop, args=(srv,), daemon=True))
            if not self.args.no_launch:
                self.launch_chrome(port)
        for t in threads:
            t.start()
        try:
            while not self.stop_ev.is_set():
                if self.chrome is not None and self.chrome.poll() is not None:
                    self.log(f"Chrome exited (rc={self.chrome.returncode}) -> stage keeps waiting for Live2D")
                    self.chrome = None
                time.sleep(0.2)
        finally:
            self.stop_ev.set()
            if srv is not None:
                srv.close()
            if self.chrome is not None and self.chrome.poll() is None:
                try:
                    os.killpg(self.chrome.pid, signal.SIGTERM)
                    self.chrome.wait(timeout=3)
                except (OSError, subprocess.TimeoutExpired):
                    self.chrome.kill()
            if self.chrome_dir:
                shutil.rmtree(self.chrome_dir, ignore_errors=True)
            if self.mm is not None and self.lock.acquire(timeout=1.0):
                try:
                    self.online = False
                    self.set_online(False)
                finally:
                    self.lock.release()
        return 0


def main():
    ap = argparse.ArgumentParser(description="RanaOS PV-GPU headless Live2D host backend")
    ap.add_argument("--ram", required=True, help="QEMU memory-backend-file path (share=on)")
    ap.add_argument("--renderer", choices=("chrome", "fake"), default="chrome")
    ap.add_argument("--chrome", default="", help="Chrome/Chromium executable (default: auto-detect)")
    ap.add_argument("--chrome-gpu", action="store_true", help="Let Chrome use the host GPU instead of SwiftShader")
    ap.add_argument("--port", type=int, default=0, help="Renderer page port (default: any free port)")
    ap.add_argument("--no-launch", action="store_true", help="Serve the page but do not start Chrome")
    ap.add_argument("--stats", action="store_true", help="Print frame throughput every 5 s")
    ap.add_argument("--verbose", action="store_true", help="Echo renderer page logs")
    sys.exit(PvGpuHost(ap.parse_args()).run())


if __name__ == "__main__":
    main()
