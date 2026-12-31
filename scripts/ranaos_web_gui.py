#!/usr/bin/env python3
"""RanaOS Browser GUI + Web Bluetooth Bridge (Pure Python 3 stdlib, zero external dependencies).

Features:
  1. Streams the live 800x600 VirtIO-GPU framebuffer directly from QEMU's shared RAM
     backing file (zero-copy mmap -> zlib -> WebSocket -> HTML5 <canvas>).
  2. Streams live 48 kHz stereo VirtIO-Sound PCM audio to the browser's Web Audio API.
  3. Forwards browser keyboard events into QEMU's virtio-keyboard-device via QMP.
  4. Bridges QEMU's virtio-serial (RanaPet TCP port 5555) to the browser's built-in
     Web Bluetooth API (Chrome/Edge on Windows/macOS/Linux):
       - Real cat powered ON  -> connect JDY-23 BLE (0xFFE0/0xFFE1) & move in sync!
       - Real cat powered OFF -> stays cleanly in Game-Only mode and auto-reconnects
         whenever the paired cat powers back on!
  5. Mirrors PL011 UART shell both to the local terminal and the web UI.
"""

import argparse
import base64
import hashlib
import json
import mmap
import os
import re
import select
import signal
import socket
import struct
import subprocess
import sys
import threading
import time
import zlib

WS_MAGIC = "258EAFA5-E914-47DA-95CA-C5AB0DC85B11"
FB_W = 800
FB_H = 600
FB_BYTES = FB_W * FB_H * 4
RAM_BASE = 0x40000000

SCRIPT_DIR = os.path.dirname(os.path.abspath(__file__))
PROJ_DIR = os.path.dirname(SCRIPT_DIR)
LIVE2D_RT_DIR = os.path.join(PROJ_DIR, "third_party", "live2d")
LIVE2D_MODEL_DIR = os.path.join(PROJ_DIR, "resources", "live2d", "003_casual_winter_01_outer")

# PV-GPU Shared-Memory DMA Ring ABI (matches src/kernel/include/gpu_sched.h)
PVGPU_MAGIC = 0x55504752
PVGPU_RING_SIZE = 64
PVGPU_OFF_HW_ONLINE = 8
PVGPU_OFF_POLICY = 12
PVGPU_OFF_CMD_HEAD = 16
PVGPU_OFF_CMD_TAIL = 20
PVGPU_OFF_CPL_HEAD = 24
PVGPU_OFF_CPL_TAIL = 28
PVGPU_OFF_HB_SEQ = 32
PVGPU_OFF_STRESS = 36
PVGPU_OFF_RENDERER = 56
PVGPU_OFF_CMDS = 120
PVGPU_CMD_STRIDE = 96
PVGPU_CMD_FMT = "<QIIIIIIiiiiIIIII"  # first 68 bytes of 96-byte pvgpu_cmd_t
PVGPU_OFF_CPLS = 6264
PVGPU_CPL_STRIDE = 32
PVGPU_CPL_FMT = "<QIIQQ"
PVGPU_OFF_HOST_CTRL = 8312
PVGPU_STAT_FMT = "<IIIIQQQQQ"

INDEX_HTML = r"""<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>RanaOS — Live Display, Audio &amp; Real Cat BLE</title>
<style>
  :root {
    --bg: #0d1117; --panel: #161b22; --border: #30363d;
    --accent: #38bdf8; --green: #22c55e; --amber: #f59e0b; --red: #ef4444;
    --text: #e6edf3; --muted: #8b949e;
  }
  * { box-sizing: border-box; }
  body {
    margin: 0; padding: 12px; background: var(--bg); color: var(--text);
    font-family: ui-sans-serif, system-ui, -apple-system, "Segoe UI", sans-serif;
    display: flex; flex-direction: column; align-items: center; gap: 9px;
  }
  .topbar {
    width: 824px; max-width: 98vw; display: flex; flex-wrap: wrap; align-items: center;
    justify-content: space-between; gap: 8px; background: var(--panel);
    border: 1px solid var(--border); border-radius: 10px; padding: 8px 14px;
  }
  .brand { font-weight: 700; font-size: 15px; color: var(--accent); letter-spacing: 0.3px; }
  .badges { display: flex; flex-wrap: wrap; align-items: center; gap: 7px; font-size: 12px; }
  .badge {
    padding: 3px 9px; border-radius: 999px; background: #21262d;
    border: 1px solid var(--border); color: var(--muted);
  }
  .badge.ok { color: var(--green); border-color: #1f6f3d; background: #0d2818; }
  .badge.warn { color: var(--amber); border-color: #7c5812; }
  button {
    background: #21262d; color: var(--text); border: 1px solid var(--border);
    border-radius: 6px; padding: 5px 10px; font-size: 12px; cursor: pointer;
    transition: background 0.12s, border-color 0.12s;
  }
  button:hover { background: #30363d; border-color: var(--accent); }
  button.primary { background: #0c4a6e; border-color: var(--accent); color: #e0f2fe; }
  button.active { background: #14532d; border-color: var(--green); color: #dcfce7; }
  button.ble-btn { background: #3b0764; border-color: #a855f7; color: #f3e8ff; }
  button.ble-btn.connected { background: #14532d; border-color: var(--green); color: #dcfce7; }
  .screen-wrap {
    background: #000; border: 2px solid var(--border); border-radius: 10px;
    padding: 10px; box-shadow: 0 12px 36px rgba(0,0,0,0.55); position: relative;
  }
  .screen-wrap:focus-within { border-color: var(--accent); }
  .stage-box {
    position: relative; width: 800px; height: 600px; max-width: 95vw; aspect-ratio: 4 / 3;
  }
  #fb {
    display: block; width: 100%; height: 100%;
    image-rendering: pixelated; outline: none; border-radius: 4px; cursor: crosshair;
  }
  #gl-stage {
    position: absolute; left: 2.5%; top: 10%; width: 60%; height: 53.3333%;
    visibility: hidden; opacity: 0; pointer-events: none; overflow: hidden; border-radius: 3px;
    box-shadow: inset 0 0 0 1px rgba(56, 189, 248, 0.35);
    background: radial-gradient(circle at 50% 35%, #1e293b 0%, #0b1120 100%);
    transition: opacity 0.12s ease;
  }
  #gl-stage.visible { visibility: visible; opacity: 1; pointer-events: auto; }
  #glview {
    display: block; width: 100%; height: 100%; cursor: grab; touch-action: none;
  }
  #glview:active { cursor: grabbing; }
  .gl-badge {
    position: absolute; left: 6px; top: 5px; pointer-events: none;
    padding: 2px 7px; border-radius: 5px; font-size: 10.5px; font-weight: 600;
    background: rgba(15, 23, 42, 0.78); color: #38bdf8;
    border: 1px solid rgba(56, 189, 248, 0.4);
  }
  .gl-hint {
    position: absolute; right: 6px; bottom: 5px; pointer-events: none;
    padding: 1px 6px; border-radius: 4px; font-size: 10px;
    background: rgba(15, 23, 42, 0.72); color: #94a3b8;
  }
  .gpu-bar {
    width: 824px; max-width: 98vw; display: flex; flex-wrap: wrap; align-items: center;
    justify-content: space-between; gap: 7px; background: #0f172a;
    border: 1px solid #1e3a5f; border-radius: 10px; padding: 7px 12px; font-size: 12px;
  }
  .gpu-stats {
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    color: #93c5fd; font-size: 11.5px;
  }
  .gpu-ctl { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
  button.stress-on { background: #7f1d1d; border-color: #ef4444; color: #fee2e2; }
  .controls {
    width: 824px; max-width: 98vw; display: flex; flex-wrap: wrap; gap: 6px;
    justify-content: center; background: var(--panel); border: 1px solid var(--border);
    border-radius: 10px; padding: 8px 10px;
  }
  .ble-bar {
    width: 824px; max-width: 98vw; display: flex; flex-wrap: wrap; align-items: center;
    justify-content: space-between; gap: 8px; background: #111827;
    border: 1px solid var(--border); border-radius: 10px; padding: 7px 12px; font-size: 12px;
  }
  .ble-mon {
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    color: #cbd5e1; overflow: hidden; text-overflow: ellipsis; white-space: nowrap; max-width: 470px;
  }
  .ble-opts { display: flex; align-items: center; gap: 8px; }
  .ble-opts label { display: flex; align-items: center; gap: 4px; color: var(--muted); cursor: pointer; }
  .sep { width: 1px; background: var(--border); margin: 0 3px; }
  .hint { font-size: 12px; color: var(--muted); text-align: center; }
  .term-box {
    width: 824px; max-width: 98vw; background: #090d12;
    border: 1px solid var(--border); border-radius: 10px; overflow: hidden;
  }
  .term-hdr {
    display: flex; justify-content: space-between; align-items: center;
    padding: 5px 12px; background: var(--panel); border-bottom: 1px solid var(--border);
    font-size: 12px; color: var(--muted);
  }
  #uart-log {
    margin: 0; padding: 8px 12px; height: 135px; overflow-y: auto;
    font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace;
    font-size: 12px; line-height: 1.35; color: #a5f3fc; white-space: pre-wrap;
  }
  .term-in {
    display: flex; border-top: 1px solid var(--border); background: #0d1117;
  }
  .term-in input {
    flex: 1; background: transparent; border: none; color: var(--text);
    padding: 7px 12px; font-family: ui-monospace, monospace; font-size: 12.5px; outline: none;
  }
</style>
</head>
<body>
  <div class="topbar">
    <div class="brand">RanaOS AArch64</div>
    <div class="badges">
      <span id="st-ws" class="badge warn">Connecting...</span>
      <span id="st-fps" class="badge">0 FPS</span>
      <span id="st-ble" class="badge">Real Cat: Offline (Game Only)</span>
      <button id="btn-ble" class="ble-btn">Connect Real Cat (BLE)</button>
      <button id="btn-audio" class="primary">Enable Audio</button>
    </div>
  </div>

  <div class="screen-wrap">
    <div class="stage-box">
      <canvas id="fb" width="800" height="600" tabindex="0"></canvas>
      <div id="gl-stage">
        <canvas id="glview" width="480" height="320"></canvas>
        <div class="gl-badge" id="gl-badge">PV-GPU Live2D (Raana Cubism 5)</div>
        <div class="gl-hint">Mouse Look &bull; Drag Pan &bull; Wheel Zoom &bull; DblClick Reset</div>
      </div>
    </div>
  </div>

  <div class="gpu-bar">
    <div class="gpu-stats" id="gpu-stats">PV-GPU: initializing Live2D Cubism 5 WebGL2 backend...</div>
    <div class="gpu-ctl">
      <button id="btn-pol-prio" class="active" title="Kernel PV-GPU Priority Scheduling + Anti-Starvation Aging">Policy: PRIO</button>
      <button id="btn-pol-fifo" title="Kernel PV-GPU Naive FIFO (for A/B latency comparison)">Policy: FIFO</button>
      <button id="btn-gpu-stress" title="Toggle kernel background low-priority GPU stress worker">GPU Stress: OFF</button>
    </div>
  </div>

  <div class="controls">
    <button data-q="esc">Esc Home</button>
    <button data-q="1">1 Breakout</button>
    <button data-q="2">2 Raana Live2D</button>
    <div class="sep"></div>
    <button data-q="p">P Play/Pause</button>
    <button data-q="n">N Next BGM</button>
    <button data-q="m">M Mute</button>
    <button data-q="bracket_left">[ Vol-</button>
    <button data-q="bracket_right">] Vol+</button>
    <div class="sep"></div>
    <button data-q="f1" title="bye_01 + funny_woman.mp3 + BLE 'C'">F1/G 打招呼</button>
    <button data-q="f2" title="angry_01 + boring_woman.mp3 + BLE '2'">F2/D 趴下</button>
    <button data-q="f3" title="smile_02 + matcha_candy.mp3 + BLE '@'">F3/E 吃抹茶糖</button>
    <button data-q="f4" title="kime_01 + BLE '1'">F4/X 站立</button>
    <div class="sep"></div>
    <button data-q="f5">F5 Save</button>
    <button data-q="f6">F6 Load</button>
  </div>

  <div class="ble-bar">
    <div class="ble-mon" id="ble-mon">BLE Monitor: waiting (power on real cat &amp; click "Connect Real Cat (BLE)", or play Game Only)</div>
    <div class="ble-opts">
      <label title="Filter out 8-byte AA 55 AI-Bridge probe frames and forward clean 1-byte JDY-23 commands ('1','3','4','C')">
        <input type="checkbox" id="chk-raw1b" checked> Clean JDY-23 1B
      </label>
      <button id="btn-ble-test" title="Send single byte 'C' (0x43 GREET) directly to connected real cat">Test Real Cat ('C')</button>
    </div>
  </div>

  <div class="hint">
    Click screen to focus &bull; Game 2 (Raana Live2D，默认 <b>kime_01</b>): <b>G/Space</b> 打招呼 (bye_01), <b>D/S</b> 趴下 (angry_01), <b>E/W</b> 吃抹茶糖 (smile_02), <b>X</b> 站立 &bull;
    Core 2 内核混音实时口型同步 + 真机蓝牙联动
  </div>

  <div class="term-box">
    <div class="term-hdr">
      <span>EL0 UART Shell (PL011)</span>
      <div>
        <button onclick="sendUart('gpuinfo\n')">gpuinfo</button>
        <button onclick="sendUart('perf\n')">perf</button>
        <button onclick="sendUart('sysinfo\n')">sysinfo</button>
        <button onclick="sendUart('ps\n')">ps</button>
        <button onclick="sendUart('cat /logs/pet.log\n')">pet.log</button>
      </div>
    </div>
    <pre id="uart-log"></pre>
    <form class="term-in" id="uart-form">
      <input id="uart-input" placeholder="Type shell command (e.g. help, perf, pet greet, cat /logs/pet.log)..." autocomplete="off">
      <button type="submit" style="border-radius:0;border:none;border-left:1px solid var(--border);">Send</button>
    </form>
  </div>

<script type="module" src="/rana_live2d.js" onerror="window.__live2dScriptErr='Failed to fetch /rana_live2d.js'"></script>
<script>
const canvas = document.getElementById('fb');
const ctx = canvas.getContext('2d', { alpha: false });
const imgData = ctx.createImageData(800, 600);
const dst = imgData.data;
const stWs = document.getElementById('st-ws');
const stFps = document.getElementById('st-fps');
const stBle = document.getElementById('st-ble');
const btnBle = document.getElementById('btn-ble');
const btnBleTest = document.getElementById('btn-ble-test');
const chkRaw1b = document.getElementById('chk-raw1b');
const bleMon = document.getElementById('ble-mon');
const btnAudio = document.getElementById('btn-audio');
const uartLog = document.getElementById('uart-log');
const uartInput = document.getElementById('uart-input');
const glStage = document.getElementById('gl-stage');
const glView = document.getElementById('glview');
const glBadge = document.getElementById('gl-badge');
const gpuStatsEl = document.getElementById('gpu-stats');
const btnPolPrio = document.getElementById('btn-pol-prio');
const btnPolFifo = document.getElementById('btn-pol-fifo');
const btnGpuStress = document.getElementById('btn-gpu-stress');

let gpuPolicy = 0;
let gpuStress = 0;
let currentAppMode = 0;
let webglReady = false;
let webglRenderer = 'Kernel-SW-Fallback';
let live2dError = '';

function reportBrowserGpuLog(level, msg) {
  try {
    if (ws && ws.readyState === WebSocket.OPEN) {
      ws.send(JSON.stringify({ type: 'gpu_log', level, msg: String(msg) }));
    }
  } catch (_) {}
}

function updateLive2dVisibility() {
  const show = webglReady && currentAppMode === 2;
  glStage.classList.toggle('visible', show);
  if (show && window.RanaLive2D) {
    requestAnimationFrame(() => window.RanaLive2D.renderNow());
  }
}

function sendGpuCtrl(policy, stress) {
  gpuPolicy = policy;
  gpuStress = stress;
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify({ type: 'gpu_ctrl', policy, stress }));
  }
}

btnPolPrio.addEventListener('click', () => sendGpuCtrl(0, gpuStress));
btnPolFifo.addEventListener('click', () => sendGpuCtrl(1, gpuStress));
btnGpuStress.addEventListener('click', () => sendGpuCtrl(gpuPolicy, gpuStress ? 0 : 1));

async function initPvGpuLive2D() {
  for (let i = 0; i < 120 && !window.RanaLive2D; i++) {
    await new Promise(r => setTimeout(r, 50));
  }
  if (!window.RanaLive2D) {
    live2dError = 'rana_live2d.js module failed to load (check DevTools Console)';
    gpuStatsEl.textContent = 'PV-GPU [SW-Fallback] | ' + live2dError;
    reportBrowserGpuLog('error', live2dError);
    return;
  }
  try {
    const info = await window.RanaLive2D.init(glView, (msg) => {
      glBadge.textContent = 'PV-GPU Live2D | ' + msg;
    });
    webglReady = !!info.ok;
    webglRenderer = info.renderer || 'WebGL2-GPU';
    if (webglReady) {
      live2dError = '';
      glBadge.textContent = 'PV-GPU Live2D (Raana kime01) | ' + webglRenderer.slice(0, 24);
      reportBrowserGpuLog('info', 'Live2D initialized OK (' + (info.coreMode || 'core') + '): ' + webglRenderer);
      if (ws && ws.readyState === WebSocket.OPEN) {
        ws.send(JSON.stringify({ type: 'gpu_hello', renderer: webglRenderer }));
      }
      updateLive2dVisibility();
    } else {
      live2dError = info.error || 'WebGL2 unavailable';
      gpuStatsEl.textContent = 'PV-GPU [SW-Fallback] | Live2D err: ' + live2dError;
      reportBrowserGpuLog('error', 'Live2D init returned ok=false: ' + live2dError);
    }
  } catch (e) {
    live2dError = e.message || String(e);
    gpuStatsEl.textContent = 'PV-GPU [SW-Fallback] | Live2D err: ' + live2dError;
    reportBrowserGpuLog('error', 'Live2D init threw: ' + live2dError);
  }
}
initPvGpuLive2D();

const CODE_TO_QCODE = {
  ArrowUp: 'up', ArrowDown: 'down', ArrowLeft: 'left', ArrowRight: 'right',
  Enter: 'ret', Space: 'spc', Escape: 'esc', Backspace: 'backspace',
  Tab: 'tab', ShiftLeft: 'shift', ShiftRight: 'shift_r',
  ControlLeft: 'ctrl', ControlRight: 'ctrl_r',
  BracketLeft: 'bracket_left', BracketRight: 'bracket_right',
  Minus: 'minus', Equal: 'equal',
  F1:'f1', F2:'f2', F3:'f3', F4:'f4', F5:'f5', F6:'f6',
  F7:'f7', F8:'f8', F9:'f9', F10:'f10', F11:'f11', F12:'f12',
};
for (let c = 65; c <= 90; c++) {
  const ch = String.fromCharCode(c);
  CODE_TO_QCODE['Key' + ch] = ch.toLowerCase();
}
for (let d = 0; d <= 9; d++) {
  CODE_TO_QCODE['Digit' + d] = String(d);
}

const ACTION_NAMES = { 0x31: 'STAND', 0x32: 'LIE_DOWN', 0x40: 'MATCHA', 0x43: 'GREET' };

let ws = null;
let audioCtx = null;
let audioEnabled = false;
let nextPlayTime = 0;
let frameCount = 0;
let rendering = false;
let pendingFrame = null;

setInterval(() => {
  stFps.textContent = frameCount + ' FPS';
  frameCount = 0;
}, 1000);

/* ==================== Web Bluetooth (JDY-23 BLE) ==================== */
let bleDevice = null;
let bleChar = null;
let bleConnecting = false;
let bleWriteChain = Promise.resolve();
let bleTxCount = 0;

function setBleUi(connected, detail) {
  if (connected) {
    stBle.textContent = 'Real Cat: Connected (' + (detail || 'JDY-23') + ')';
    stBle.className = 'badge ok';
    btnBle.textContent = 'Disconnect Cat';
    btnBle.className = 'ble-btn connected';
  } else {
    stBle.textContent = 'Real Cat: Offline (Game Only)';
    stBle.className = 'badge';
    btnBle.textContent = 'Connect Real Cat (BLE)';
    btnBle.className = 'ble-btn';
  }
}

function logBle(msg) {
  bleMon.textContent = 'BLE Monitor: ' + msg;
}

function fmtHex(u8) {
  return Array.from(u8).map(b => b.toString(16).padStart(2, '0').toUpperCase()).join(' ');
}

async function attachGatt(device) {
  if (bleConnecting) return false;
  bleConnecting = true;
  try {
    logBle('Connecting GATT to ' + (device.name || device.id) + '...');
    const server = await device.gatt.connect();
    // Try standard JDY-23 / HM-10 transparent UART (0xFFE0 -> 0xFFE1/0xFFE2), then Nordic UART
    const candidateServices = [
      0xffe0,
      '0000ffe0-0000-1000-8000-00805f9b34fb',
      0xfff0,
      '6e400001-b5a3-f393-e0a9-e50e24dcca9e',
    ];
    let service = null;
    for (const sUuid of candidateServices) {
      try { service = await server.getPrimaryService(sUuid); break; } catch (_) {}
    }
    if (!service) {
      const all = await server.getPrimaryServices();
      for (const s of all) {
        const chars = await s.getCharacteristics();
        if (chars.some(c => c.properties.write || c.properties.writeWithoutResponse)) {
          service = s; break;
        }
      }
    }
    if (!service) throw new Error('No writable UART GATT service found (expected 0xFFE0)');

    const chars = await service.getCharacteristics();
    let ch = chars.find(c => c.uuid.includes('ffe1')) ||
             chars.find(c => c.uuid.includes('ffe2')) ||
             chars.find(c => c.properties.writeWithoutResponse || c.properties.write);
    if (!ch) throw new Error('No writable GATT characteristic found (expected 0xFFE1)');

    bleDevice = device;
    bleChar = ch;

    // Subscribe to notifications if supported (for AI-Bridge ACKs / cat telemetry)
    if (ch.properties.notify || ch.properties.indicate) {
      try {
        await ch.startNotifications();
        ch.addEventListener('characteristicvaluechanged', (ev) => {
          const dv = ev.target.value;
          const bytes = new Uint8Array(dv.buffer, dv.byteOffset, dv.byteLength);
          if (ws && ws.readyState === WebSocket.OPEN && bytes.length > 0) {
            const b64 = btoa(String.fromCharCode(...bytes));
            ws.send(JSON.stringify({ type: 'pet_rx', b64 }));
          }
          logBle('RX from Cat <- [' + fmtHex(bytes) + ']');
        });
      } catch (_) {}
    }

    device.ongattserverdisconnected = () => {
      bleChar = null;
      setBleUi(false);
      logBle('Real cat disconnected -> Game Only mode (auto-reconnecting when powered on)');
    };

    setBleUi(true, device.name || 'JDY-23');
    logBle('Connected to ' + (device.name || 'BLE Cat') + ' char=' + ch.uuid.slice(0, 8) + ' (ready!)');
    return true;
  } catch (err) {
    bleChar = null;
    setBleUi(false);
    logBle('Not connected (' + err.message + ') -> Game Only mode');
    return false;
  } finally {
    bleConnecting = false;
  }
}

async function connectRealCatInteractive() {
  if (!navigator.bluetooth) {
    logBle('Web Bluetooth unavailable (use Chrome/Edge at http://127.0.0.1:6080)');
    alert('Web Bluetooth requires Chrome or Edge opened at http://127.0.0.1:6080 (localhost).');
    return;
  }
  if (bleDevice && bleDevice.gatt && bleDevice.gatt.connected) {
    bleDevice.gatt.disconnect();
    bleChar = null;
    setBleUi(false);
    logBle('Disconnected by user -> Game Only mode');
    return;
  }
  try {
    const dev = await navigator.bluetooth.requestDevice({
      acceptAllDevices: true,
      optionalServices: [
        0xffe0,
        '0000ffe0-0000-1000-8000-00805f9b34fb',
        0xfff0,
        '6e400001-b5a3-f393-e0a9-e50e24dcca9e',
      ],
    });
    await attachGatt(dev);
  } catch (err) {
    if (err.name !== 'NotFoundError') {
      logBle('Scan error: ' + err.message);
    } else {
      logBle('Scan cancelled -> Game Only mode');
    }
  }
}

// Auto-reconnect loop: if a previously authorized real cat turns ON, reconnect automatically!
async function tryAutoReconnect() {
  if (bleChar || bleConnecting || !navigator.bluetooth) return;
  if (bleDevice) {
    try { await attachGatt(bleDevice); } catch (_) {}
    return;
  }
  if (navigator.bluetooth.getDevices) {
    try {
      const devs = await navigator.bluetooth.getDevices();
      const cat = devs.find(d => /jdy|rana|bt05|hm-10|hc-08/i.test(d.name || '')) || devs[0];
      if (cat) await attachGatt(cat);
    } catch (_) {}
  }
}
setInterval(tryAutoReconnect, 4000);
tryAutoReconnect();

function writeBytesToBle(u8, sourceTag) {
  const hex = fmtHex(u8);
  const label = (u8.length === 1 && ACTION_NAMES[u8[0]])
    ? `0x${u8[0].toString(16).toUpperCase()} ('${String.fromCharCode(u8[0])}' ${ACTION_NAMES[u8[0]]})`
    : `[${hex}] (${u8.length}B)`;

  if (!bleChar || !bleDevice || !bleDevice.gatt.connected) {
    logBle(`${sourceTag} ${label} -> Real Cat Offline (Game Only)`);
    return;
  }

  bleWriteChain = bleWriteChain.then(async () => {
    try {
      for (let i = 0; i < u8.length; i += 20) {
        const chunk = u8.subarray(i, Math.min(i + 20, u8.length));
        if (bleChar.properties.writeWithoutResponse) {
          await bleChar.writeValueWithoutResponse(chunk);
        } else {
          await bleChar.writeValue(chunk);
        }
      }
      bleTxCount++;
      logBle(`${sourceTag} ${label} -> BLE SENT OK (#${bleTxCount})`);
    } catch (err) {
      logBle(`${sourceTag} ${label} -> BLE WRITE FAILED: ${err.message}`);
    }
  });
}

function handleKernelPetTx(u8) {
  if (chkRaw1b.checked) {
    // Strip 8-byte AI-Bridge probe frames (0xAA 0x55 ...) when talking directly to stock JDY-23 1B firmware
    if (u8.length >= 6 && u8[0] === 0xAA && u8[1] === 0x55) {
      logBle('Kernel AI-Probe [' + fmtHex(u8) + '] skipped in Clean JDY-23 1B mode');
      return;
    }
  }
  writeBytesToBle(u8, 'Kernel TX');
}

btnBle.addEventListener('click', connectRealCatInteractive);
btnBleTest.addEventListener('click', () => {
  if (!bleChar) {
    logBle('Connect Real Cat (BLE) first before running BLE test!');
    return;
  }
  writeBytesToBle(new Uint8Array([0x43]), 'Direct BLE Test');
});

/* ==================== Web Audio (48 kHz Stereo) ==================== */
function enableAudio() {
  if (!audioCtx) {
    const AC = window.AudioContext || window.webkitAudioContext;
    audioCtx = new AC({ sampleRate: 48000 });
  }
  if (audioCtx.state === 'suspended') audioCtx.resume();
  audioEnabled = true;
  nextPlayTime = audioCtx.currentTime + 0.06;
  btnAudio.textContent = 'Audio ON';
  btnAudio.className = 'active';
}

btnAudio.addEventListener('click', () => {
  if (!audioEnabled) {
    enableAudio();
  } else {
    audioEnabled = false;
    btnAudio.textContent = 'Audio Muted';
    btnAudio.className = '';
  }
});

function playPcm(u8) {
  if (!audioEnabled || !audioCtx || audioCtx.state !== 'running') return;
  const samples = (u8.byteLength / 4) | 0;
  if (samples <= 0) return;
  const view = new DataView(u8.buffer, u8.byteOffset, samples * 4);
  const ab = audioCtx.createBuffer(2, samples, 48000);
  const L = ab.getChannelData(0);
  const R = ab.getChannelData(1);
  for (let i = 0; i < samples; i++) {
    L[i] = view.getInt16(i * 4, true) / 32768.0;
    R[i] = view.getInt16(i * 4 + 2, true) / 32768.0;
  }
  const now = audioCtx.currentTime;
  if (nextPlayTime < now || nextPlayTime > now + 0.35) {
    nextPlayTime = now + 0.05;
  }
  const src = audioCtx.createBufferSource();
  src.buffer = ab;
  src.connect(audioCtx.destination);
  src.start(nextPlayTime);
  nextPlayTime += ab.duration;
}

/* ==================== Framebuffer & Input ==================== */
async function decodeAndDraw(compU8) {
  if (rendering) {
    pendingFrame = compU8;
    return;
  }
  rendering = true;
  try {
    const ds = new DecompressionStream('deflate');
    const writer = ds.writable.getWriter();
    writer.write(compU8);
    writer.close();
    const rawBuf = await new Response(ds.readable).arrayBuffer();
    const src = new Uint8Array(rawBuf);
    const n = Math.min(src.length, dst.length);
    for (let i = 0; i < n; i += 4) {
      dst[i]     = src[i + 2];
      dst[i + 1] = src[i + 1];
      dst[i + 2] = src[i];
      dst[i + 3] = 255;
    }
    ctx.putImageData(imgData, 0, 0);
    frameCount++;
  } catch (e) {
    console.error('Frame decode error:', e);
  }
  rendering = false;
  if (pendingFrame) {
    const nxt = pendingFrame;
    pendingFrame = null;
    decodeAndDraw(nxt);
  }
}

function sendKey(qcode, down) {
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify({ type: 'key', qcode, down }));
  }
}

function sendUart(text) {
  if (ws && ws.readyState === WebSocket.OPEN) {
    ws.send(JSON.stringify({ type: 'uart', text }));
  }
}

const heldKeys = new Set();
canvas.addEventListener('click', () => {
  canvas.focus();
  if (!audioEnabled) enableAudio();
});

window.addEventListener('keydown', (e) => {
  if (document.activeElement === uartInput) return;
  const q = CODE_TO_QCODE[e.code];
  if (!q) return;
  e.preventDefault();
  if (!audioEnabled) enableAudio();
  if (!heldKeys.has(q)) {
    heldKeys.add(q);
    sendKey(q, true);
  }
});

window.addEventListener('keyup', (e) => {
  if (document.activeElement === uartInput) return;
  const q = CODE_TO_QCODE[e.code];
  if (!q) return;
  e.preventDefault();
  heldKeys.delete(q);
  sendKey(q, false);
});

window.addEventListener('blur', () => {
  for (const q of heldKeys) sendKey(q, false);
  heldKeys.clear();
});

document.querySelectorAll('button[data-q]').forEach((btn) => {
  const q = btn.getAttribute('data-q');
  btn.addEventListener('mousedown', (e) => {
    e.preventDefault();
    if (!audioEnabled) enableAudio();
    sendKey(q, true);
  });
  btn.addEventListener('mouseup', () => sendKey(q, false));
  btn.addEventListener('mouseleave', () => sendKey(q, false));
});

document.getElementById('uart-form').addEventListener('submit', (e) => {
  e.preventDefault();
  const cmd = uartInput.value;
  uartInput.value = '';
  sendUart(cmd + '\n');
});

function connect() {
  const proto = location.protocol === 'https:' ? 'wss://' : 'ws://';
  ws = new WebSocket(proto + location.host + '/ws');
  ws.binaryType = 'arraybuffer';
  ws.onopen = () => {
    stWs.textContent = 'Connected';
    stWs.className = 'badge ok';
    canvas.focus();
    if (webglReady) {
      ws.send(JSON.stringify({ type: 'gpu_hello', renderer: webglRenderer }));
    } else if (live2dError) {
      reportBrowserGpuLog('error', live2dError);
    }
  };
  ws.onclose = () => {
    stWs.textContent = 'Reconnecting...';
    stWs.className = 'badge warn';
    setTimeout(connect, 1000);
  };
  ws.onmessage = (ev) => {
    if (typeof ev.data === 'string') {
      try {
        const m = JSON.parse(ev.data);
        if (m.type === 'uart') {
          uartLog.textContent += m.text;
          if (uartLog.textContent.length > 24000) {
            uartLog.textContent = uartLog.textContent.slice(-16000);
          }
          uartLog.scrollTop = uartLog.scrollHeight;
        } else if (m.type === 'gpu_job') {
          if (m.op === 1 && typeof m.app_mode === 'number') {
            currentAppMode = m.app_mode;
            updateLive2dVisibility();
          }
          const execUs = (window.RanaLive2D && webglReady)
            ? window.RanaLive2D.executeKernelGpuJob(m)
            : 250;
          if (ws && ws.readyState === WebSocket.OPEN) {
            ws.send(JSON.stringify({ type: 'gpu_cpl', fence: m.fence, ctx: m.ctx, exec_us: execUs }));
          }
        } else if (m.type === 'gpu_stats') {
          gpuPolicy = m.policy;
          gpuStress = m.stress;
          btnPolPrio.className = (m.policy === 0) ? 'active' : '';
          btnPolFifo.className = (m.policy === 1) ? 'active' : '';
          btnGpuStress.textContent = m.stress ? 'GPU Stress: ON' : 'GPU Stress: OFF';
          btnGpuStress.className = m.stress ? 'stress-on' : '';
          const hiMs = (m.hi_wait_us / 1000).toFixed(2);
          const loMs = (m.lo_wait_us / 1000).toFixed(2);
          const exMs = (m.hi_exec_us / 1000).toFixed(2);
          const tag = m.hw ? ('HW:' + (m.renderer || 'WebGL').slice(0, 26)) : 'SW-Fallback';
          const errSuffix = (!m.hw && live2dError) ? (' | Live2D: ' + live2dError.slice(0, 72)) : '';
          gpuStatsEl.textContent =
            `PV-GPU [${tag}] | HiWait=${hiMs}ms LoWait=${loMs}ms Exec=${exMs}ms | Preempt=${m.preempts} Done=${m.done}${errSuffix}`;
        }
      } catch (_) {}
      return;
    }
    const u8 = new Uint8Array(ev.data);
    if (u8.length < 2) return;
    if (u8[0] === 1) {
      decodeAndDraw(u8.subarray(1));
    } else if (u8[0] === 2) {
      playPcm(u8.subarray(1));
    } else if (u8[0] === 3) {
      handleKernelPetTx(u8.subarray(1));
    }
  };
}
connect();
</script>
</body>
</html>
"""


def ws_encode_frame(payload: bytes, opcode: int) -> bytes:
    n = len(payload)
    hdr = bytearray([0x80 | opcode])
    if n < 126:
        hdr.append(n)
    elif n < 65536:
        hdr.append(126)
        hdr.extend(struct.pack("!H", n))
    else:
        hdr.append(127)
        hdr.extend(struct.pack("!Q", n))
    return bytes(hdr) + payload


def recv_exact(sock: socket.socket, n: int):
    buf = bytearray()
    while len(buf) < n:
        chunk = sock.recv(n - len(buf))
        if not chunk:
            return None
        buf.extend(chunk)
    return bytes(buf)


def ws_recv_frame(sock: socket.socket):
    hdr = recv_exact(sock, 2)
    if not hdr:
        return None, None
    opcode = hdr[0] & 0x0F
    masked = (hdr[1] & 0x80) != 0
    length = hdr[1] & 0x7F
    if length == 126:
        ext = recv_exact(sock, 2)
        if not ext:
            return None, None
        length = struct.unpack("!H", ext)[0]
    elif length == 127:
        ext = recv_exact(sock, 8)
        if not ext:
            return None, None
        length = struct.unpack("!Q", ext)[0]
    mask_key = recv_exact(sock, 4) if masked else b""
    if masked and len(mask_key) < 4:
        return None, None
    data = recv_exact(sock, length) if length > 0 else b""
    if data is None:
        return None, None
    if masked and length > 0:
        data = bytes(b ^ mask_key[i & 3] for i, b in enumerate(data))
    return opcode, data


class WebClient:
    def __init__(self, sock: socket.socket):
        self.sock = sock
        self.lock = threading.Lock()
        self.alive = True

    def send_frame(self, frame_bytes: bytes):
        if not self.alive:
            return
        try:
            with self.lock:
                self.sock.sendall(frame_bytes)
        except OSError:
            self.alive = False


class RanaWebBridge:
    def __init__(self, args):
        self.args = args
        pid = os.getpid()
        self.ram_path = f"/tmp/ranaos_ram_{pid}.bin"
        self.wav_path = args.wav if args.wav else f"/tmp/ranaos_snd_{pid}.wav"
        self.keep_wav = bool(args.wav)
        self.qmp_path = f"/tmp/ranaos_qmp_{pid}.sock"
        self.fb_offset = None
        self.ring_offset = None
        self.ram_fd = None
        self.ram_mm = None
        self.ram_lock = threading.Lock()
        self.gpu_client = None
        self.gpu_renderer = "WebGL2-GPU"
        self.gpu_lock = threading.Lock()
        self.gpu_hb_seq = 0
        self.gpu_ctrl_seq = 0
        self.qmp_sock = None
        self.qmp_lock = threading.Lock()
        self.pet_sock = None
        self.pet_lock = threading.Lock()
        self.proc = None
        self.stop_ev = threading.Event()
        self.clients = []
        self.clients_lock = threading.Lock()
        self.uart_history = ""
        self.uart_lock = threading.Lock()

    def cleanup_files(self):
        try:
            if self.ram_mm:
                self.ram_mm.close()
        except Exception:
            pass
        try:
            if self.ram_fd:
                os.close(self.ram_fd)
        except Exception:
            pass
        for p in (self.ram_path, self.qmp_path):
            try:
                if os.path.exists(p):
                    os.remove(p)
            except OSError:
                pass
        if not self.keep_wav:
            try:
                if os.path.exists(self.wav_path):
                    os.remove(self.wav_path)
            except OSError:
                pass

    def broadcast_frame(self, frame_bytes: bytes):
        with self.clients_lock:
            dead = []
            for c in self.clients:
                c.send_frame(frame_bytes)
                if not c.alive:
                    dead.append(c)
            for c in dead:
                self.clients.remove(c)
                try:
                    c.sock.close()
                except OSError:
                    pass

    def qmp_connect_loop(self):
        for _ in range(100):
            if self.stop_ev.is_set():
                return
            if os.path.exists(self.qmp_path):
                try:
                    s = socket.socket(socket.AF_UNIX, socket.SOCK_STREAM)
                    s.connect(self.qmp_path)
                    s.settimeout(2.0)
                    s.recv(4096)
                    s.sendall(b'{"execute":"qmp_capabilities"}\n')
                    s.recv(4096)
                    s.settimeout(0.5)
                    self.qmp_sock = s
                    return
                except OSError:
                    pass
            time.sleep(0.05)

    def pet_serial_loop(self):
        """Connect to QEMU's virtio-serial TCP port and forward RanaPet bytes to Web Bluetooth."""
        if self.args.external_pet:
            return
        while not self.stop_ev.is_set():
            s = None
            try:
                s = socket.create_connection(("127.0.0.1", self.args.pet_port), timeout=2.0)
                s.settimeout(0.5)
                with self.pet_lock:
                    self.pet_sock = s
                while not self.stop_ev.is_set():
                    try:
                        data = s.recv(256)
                    except socket.timeout:
                        continue
                    if not data:
                        break
                    # Type 0x03 = raw RanaPet TX bytes from RanaOS kernel virtio-serial
                    self.broadcast_frame(ws_encode_frame(b"\x03" + data, 0x02))
            except OSError:
                time.sleep(0.3)
            finally:
                with self.pet_lock:
                    if self.pet_sock is s:
                        self.pet_sock = None
                if s:
                    try:
                        s.close()
                    except OSError:
                        pass

    def send_pet_rx(self, raw_bytes: bytes):
        with self.pet_lock:
            if self.pet_sock:
                try:
                    self.pet_sock.sendall(raw_bytes)
                except OSError:
                    pass

    def send_qmp_key(self, qcode: str, down: bool):
        if not self.qmp_sock:
            return
        cmd = json.dumps({
            "execute": "input-send-event",
            "arguments": {
                "events": [{
                    "type": "key",
                    "data": {"down": bool(down), "key": {"type": "qcode", "data": qcode}}
                }]
            }
        }).encode("utf-8") + b"\n"
        with self.qmp_lock:
            try:
                self.qmp_sock.sendall(cmd)
                self.qmp_sock.recv(4096)
            except OSError:
                pass

    def send_uart(self, text: str):
        if self.proc and self.proc.stdin:
            try:
                self.proc.stdin.write(text.encode("utf-8", errors="ignore"))
                self.proc.stdin.flush()
            except OSError:
                pass

    def qemu_stdout_loop(self):
        fb_re = re.compile(r"fb_pa=0x([0-9a-fA-F]+)(?=[^0-9a-fA-F])")
        ring_re = re.compile(r"ring_pa=0x([0-9a-fA-F]+)(?=[^0-9a-fA-F])")
        while not self.stop_ev.is_set():
            chunk = self.proc.stdout.read1(1024) if hasattr(self.proc.stdout, "read1") else self.proc.stdout.read(1)
            if not chunk:
                break
            sys.stdout.buffer.write(chunk)
            sys.stdout.buffer.flush()
            txt = chunk.decode("utf-8", errors="replace")
            with self.uart_lock:
                self.uart_history = (self.uart_history + txt)[-12000:]
                hist = self.uart_history
            if self.fb_offset is None:
                m = fb_re.search(hist)
                if m:
                    pa = int(m.group(1), 16)
                    if pa >= RAM_BASE:
                        self.fb_offset = pa - RAM_BASE
            if self.ring_offset is None:
                m = ring_re.search(hist)
                if m:
                    pa = int(m.group(1), 16)
                    if pa >= RAM_BASE:
                        self.ring_offset = pa - RAM_BASE
            msg = json.dumps({"type": "uart", "text": txt}).encode("utf-8")
            self.broadcast_frame(ws_encode_frame(msg, 0x01))
        self.stop_ev.set()

    def local_stdin_loop(self):
        if not sys.stdin.isatty():
            return
        fd = sys.stdin.fileno()
        while not self.stop_ev.is_set():
            try:
                r, _, _ = select.select([fd], [], [], 0.15)
                if r:
                    data = os.read(fd, 256)
                    if not data:
                        break
                    if self.proc and self.proc.stdin:
                        self.proc.stdin.write(data)
                        self.proc.stdin.flush()
            except OSError:
                break

    def ensure_ram_mmap(self):
        with self.ram_lock:
            if self.ram_mm is not None:
                return True
            if not os.path.exists(self.ram_path):
                return False
            try:
                self.ram_fd = os.open(self.ram_path, os.O_RDWR)
                self.ram_mm = mmap.mmap(self.ram_fd, 0, access=mmap.ACCESS_WRITE)
                return True
            except OSError:
                return False

    def pvgpu_register_hw(self, client: WebClient, renderer: str):
        with self.gpu_lock:
            self.gpu_client = client
            self.gpu_renderer = renderer or "WebGL2-GPU"
            if self.ram_mm is None or self.ring_offset is None:
                return
            base = self.ring_offset
            rbytes = self.gpu_renderer.encode("utf-8", errors="ignore")[:63]
            rbytes = rbytes + b"\x00" * (64 - len(rbytes))
            self.ram_mm[base + PVGPU_OFF_RENDERER : base + PVGPU_OFF_RENDERER + 64] = rbytes
            self.gpu_hb_seq += 1
            struct.pack_into("<I", self.ram_mm, base + PVGPU_OFF_HB_SEQ, self.gpu_hb_seq)
            struct.pack_into("<I", self.ram_mm, base + PVGPU_OFF_HW_ONLINE, 1)

    def pvgpu_unregister_hw(self, client: WebClient):
        with self.gpu_lock:
            if self.gpu_client is client:
                self.gpu_client = None
                if self.ram_mm is not None and self.ring_offset is not None:
                    base = self.ring_offset
                    struct.pack_into("<I", self.ram_mm, base + PVGPU_OFF_HW_ONLINE, 0)
                    fb = b"Kernel-SW-Fallback"
                    fb = fb + b"\x00" * (64 - len(fb))
                    self.ram_mm[base + PVGPU_OFF_RENDERER : base + PVGPU_OFF_RENDERER + 64] = fb

    def pvgpu_complete_job(self, fence_id: int, ctx_id: int, exec_us: int):
        with self.gpu_lock:
            if self.ram_mm is None or self.ring_offset is None:
                return
            base = self.ring_offset
            cpl_head = struct.unpack_from("<I", self.ram_mm, base + PVGPU_OFF_CPL_HEAD)[0]
            slot = cpl_head & (PVGPU_RING_SIZE - 1)
            off = base + PVGPU_OFF_CPLS + slot * PVGPU_CPL_STRIDE
            struct.pack_into(PVGPU_CPL_FMT, self.ram_mm, off, int(fence_id), int(ctx_id), 0, int(exec_us), 0)
            struct.pack_into("<I", self.ram_mm, base + PVGPU_OFF_CPL_HEAD, (cpl_head + 1) & 0xFFFFFFFF)

    def pvgpu_send_ctrl(self, policy: int, stress: int):
        with self.gpu_lock:
            if self.ram_mm is None or self.ring_offset is None:
                return
            base = self.ring_offset
            self.gpu_ctrl_seq += 1
            struct.pack_into(
                "<III",
                self.ram_mm,
                base + PVGPU_OFF_HOST_CTRL,
                self.gpu_ctrl_seq,
                1 if policy else 0,
                1 if stress else 0,
            )

    def pvgpu_loop(self):
        last_hb = 0.0
        last_stat = 0.0
        while not self.stop_ev.is_set():
            if self.ring_offset is None or not self.ensure_ram_mmap():
                time.sleep(0.05)
                continue
            base = self.ring_offset
            magic = struct.unpack_from("<I", self.ram_mm, base)[0]
            if magic != PVGPU_MAGIC:
                time.sleep(0.05)
                continue

            now = time.monotonic()
            with self.gpu_lock:
                gc = self.gpu_client if (self.gpu_client and self.gpu_client.alive) else None
                if gc is None and self.gpu_client is not None:
                    self.gpu_client = None
                    struct.pack_into("<I", self.ram_mm, base + PVGPU_OFF_HW_ONLINE, 0)
                if gc is not None and (now - last_hb) >= 0.25:
                    rbytes = self.gpu_renderer.encode("utf-8", errors="ignore")[:63]
                    rbytes = rbytes + b"\x00" * (64 - len(rbytes))
                    self.ram_mm[base + PVGPU_OFF_RENDERER : base + PVGPU_OFF_RENDERER + 64] = rbytes
                    self.gpu_hb_seq += 1
                    struct.pack_into("<I", self.ram_mm, base + PVGPU_OFF_HB_SEQ, self.gpu_hb_seq)
                    struct.pack_into("<I", self.ram_mm, base + PVGPU_OFF_HW_ONLINE, 1)
                    last_hb = now

                # Dispatch pending kernel-scheduled DMA commands to browser WebGL GPU backend
                cmd_head, cmd_tail = struct.unpack_from("<II", self.ram_mm, base + PVGPU_OFF_CMD_HEAD)
                dispatched = 0
                while cmd_tail != cmd_head and dispatched < 8:
                    slot = cmd_tail & (PVGPU_RING_SIZE - 1)
                    off = base + PVGPU_OFF_CMDS + slot * PVGPU_CMD_STRIDE
                    (
                        fence_id, ctx_id, owner_tid, prio, opcode, cost_units, flags,
                        s0, s1, s2, s3, tail_deg, face_id, action_id, app_mode, stress_iters
                    ) = struct.unpack_from(PVGPU_CMD_FMT, self.ram_mm, off)
                    cmd_tail = (cmd_tail + 1) & 0xFFFFFFFF
                    struct.pack_into("<I", self.ram_mm, base + PVGPU_OFF_CMD_TAIL, cmd_tail)
                    dispatched += 1

                    if gc is not None:
                        job_msg = json.dumps({
                            "type": "gpu_job",
                            "fence": fence_id,
                            "ctx": ctx_id,
                            "prio": prio,
                            "op": opcode,
                            "cost": cost_units,
                            "servos": [s0, s1, s2, s3],
                            "tail": tail_deg,
                            "face": face_id,
                            "action": action_id,
                            "app_mode": app_mode,
                            "stress_iters": stress_iters,
                        }).encode("utf-8")
                        gc.send_frame(ws_encode_frame(job_msg, 0x01))
                    else:
                        # No WebGL client attached -> complete cleanly so kernel doesn't wait
                        cpl_head = struct.unpack_from("<I", self.ram_mm, base + PVGPU_OFF_CPL_HEAD)[0]
                        cslot = cpl_head & (PVGPU_RING_SIZE - 1)
                        coff = base + PVGPU_OFF_CPLS + cslot * PVGPU_CPL_STRIDE
                        struct.pack_into(PVGPU_CPL_FMT, self.ram_mm, coff, fence_id, ctx_id, 0, 200, 0)
                        struct.pack_into("<I", self.ram_mm, base + PVGPU_OFF_CPL_HEAD, (cpl_head + 1) & 0xFFFFFFFF)

            # Broadcast live kernel PV-GPU scheduler metrics to Web UI at ~4 Hz
            if (now - last_stat) >= 0.25:
                last_stat = now
                with self.clients_lock:
                    has_c = len(self.clients) > 0
                if has_c:
                    hw_on, pol = struct.unpack_from("<II", self.ram_mm, base + PVGPU_OFF_HW_ONLINE)
                    stress = struct.unpack_from("<I", self.ram_mm, base + PVGPU_OFF_STRESS)[0]
                    raw_r = bytes(self.ram_mm[base + PVGPU_OFF_RENDERER : base + PVGPU_OFF_RENDERER + 64])
                    rname = raw_r.split(b"\x00", 1)[0].decode("utf-8", errors="ignore")
                    _, _, _, pending, hi_w, lo_w, pre, done, hi_ex = struct.unpack_from(
                        PVGPU_STAT_FMT, self.ram_mm, base + PVGPU_OFF_HOST_CTRL
                    )
                    st_msg = json.dumps({
                        "type": "gpu_stats",
                        "hw": hw_on,
                        "policy": pol,
                        "stress": stress,
                        "pending": pending,
                        "hi_wait_us": hi_w,
                        "lo_wait_us": lo_w,
                        "hi_exec_us": hi_ex,
                        "preempts": pre,
                        "done": done,
                        "renderer": rname,
                    }).encode("utf-8")
                    self.broadcast_frame(ws_encode_frame(st_msg, 0x01))

            if dispatched == 0:
                time.sleep(0.004)

    def framebuffer_loop(self):
        prev = None
        while not self.stop_ev.is_set():
            if self.fb_offset is None or not self.ensure_ram_mmap():
                time.sleep(0.05)
                continue

            with self.clients_lock:
                has_clients = len(self.clients) > 0
            if not has_clients:
                prev = None
                time.sleep(0.08)
                continue

            t0 = time.monotonic()
            raw = self.ram_mm[self.fb_offset : self.fb_offset + FB_BYTES]
            if raw != prev:
                prev = raw
                comp = zlib.compress(raw, 1)
                frame = ws_encode_frame(b"\x01" + comp, 0x02)
                self.broadcast_frame(frame)
            dt = time.monotonic() - t0
            sleep_s = (1.0 / self.args.fps) - dt
            if sleep_s > 0.002:
                time.sleep(sleep_s)

    def audio_loop(self):
        pos = 44
        while not self.stop_ev.is_set():
            if not os.path.exists(self.wav_path):
                time.sleep(0.05)
                continue
            try:
                sz = os.path.getsize(self.wav_path)
            except OSError:
                time.sleep(0.05)
                continue

            with self.clients_lock:
                has_clients = len(self.clients) > 0
            if not has_clients:
                if sz > 44:
                    pos = sz - ((sz - 44) % 4)
                time.sleep(0.04)
                continue

            avail = sz - pos
            if avail > 57600:
                pos = sz - 7680
                pos -= (pos - 44) % 4
                avail = sz - pos

            if avail >= 3840:
                read_len = min(avail, 15360)
                read_len -= read_len % 4
                try:
                    with open(self.wav_path, "rb") as f:
                        f.seek(pos)
                        pcm = f.read(read_len)
                    if pcm:
                        pos += len(pcm)
                        self.broadcast_frame(ws_encode_frame(b"\x02" + pcm, 0x02))
                except OSError:
                    pass
            else:
                time.sleep(0.015)

    def handle_http_client(self, conn: socket.socket):
        try:
            conn.settimeout(5.0)
            req = b""
            while b"\r\n\r\n" not in req and len(req) < 8192:
                c = conn.recv(2048)
                if not c:
                    conn.close()
                    return
                req += c
            lines = req.decode("utf-8", errors="ignore").split("\r\n")
            if not lines:
                conn.close()
                return
            parts = lines[0].split(" ")
            path = parts[1] if len(parts) > 1 else "/"
            headers = {}
            for ln in lines[1:]:
                if ":" in ln:
                    k, v = ln.split(":", 1)
                    headers[k.strip().lower()] = v.strip()

            if path == "/ws" and headers.get("upgrade", "").lower() == "websocket":
                key = headers.get("sec-websocket-key", "")
                accept = base64.b64encode(
                    hashlib.sha1((key + WS_MAGIC).encode("utf-8")).digest()
                ).decode("ascii")
                resp = (
                    "HTTP/1.1 101 Switching Protocols\r\n"
                    "Upgrade: websocket\r\n"
                    "Connection: Upgrade\r\n"
                    f"Sec-WebSocket-Accept: {accept}\r\n\r\n"
                )
                conn.sendall(resp.encode("ascii"))
                conn.settimeout(None)
                client = WebClient(conn)
                with self.clients_lock:
                    self.clients.append(client)

                with self.uart_lock:
                    if self.uart_history:
                        m = json.dumps({"type": "uart", "text": self.uart_history}).encode("utf-8")
                        client.send_frame(ws_encode_frame(m, 0x01))
                if self.ram_mm is not None and self.fb_offset is not None:
                    raw = self.ram_mm[self.fb_offset : self.fb_offset + FB_BYTES]
                    client.send_frame(ws_encode_frame(b"\x01" + zlib.compress(raw, 1), 0x02))

                while not self.stop_ev.is_set() and client.alive:
                    op, data = ws_recv_frame(conn)
                    if op is None or op == 0x08:
                        break
                    if op == 0x09:
                        client.send_frame(ws_encode_frame(data, 0x0A))
                    elif op == 0x01:
                        try:
                            ev = json.loads(data.decode("utf-8"))
                            if ev.get("type") == "key" and ev.get("qcode"):
                                self.send_qmp_key(ev["qcode"], ev.get("down", False))
                            elif ev.get("type") == "uart" and ev.get("text"):
                                self.send_uart(ev["text"])
                            elif ev.get("type") == "pet_rx" and ev.get("b64"):
                                self.send_pet_rx(base64.b64decode(ev["b64"]))
                            elif ev.get("type") == "gpu_hello":
                                self.pvgpu_register_hw(client, str(ev.get("renderer", "WebGL-GPU")))
                            elif ev.get("type") == "gpu_cpl":
                                self.pvgpu_complete_job(
                                    ev.get("fence", 0), ev.get("ctx", 0), ev.get("exec_us", 200)
                                )
                            elif ev.get("type") == "gpu_ctrl":
                                self.pvgpu_send_ctrl(ev.get("policy", 0), ev.get("stress", 0))
                            elif ev.get("type") == "gpu_log":
                                print(f"[LIVE2D-BROWSER][{ev.get('level', 'info')}] {ev.get('msg', '')}", flush=True)
                        except Exception:
                            pass

                client.alive = False
                self.pvgpu_unregister_hw(client)
                with self.clients_lock:
                    if client in self.clients:
                        self.clients.remove(client)
                conn.close()
                return

            def send_file(fpath: str):
                if not os.path.isfile(fpath):
                    body = b'{"error":"not found"}'
                    conn.sendall((
                        "HTTP/1.1 404 Not Found\r\n"
                        "Content-Type: application/json\r\n"
                        f"Content-Length: {len(body)}\r\n"
                        "Connection: close\r\n\r\n"
                    ).encode("ascii") + body)
                    conn.close()
                    return
                ext = os.path.splitext(fpath)[1].lower()
                ctype = {
                    ".js": "application/javascript; charset=utf-8",
                    ".mjs": "application/javascript; charset=utf-8",
                    ".wasm": "application/wasm",
                    ".json": "application/json; charset=utf-8",
                    ".png": "image/png",
                    ".moc3": "application/octet-stream",
                }.get(ext, "application/octet-stream")
                with open(fpath, "rb") as f:
                    body = f.read()
                cache_ctl = "no-cache" if ext in (".js", ".mjs", ".json") else "public, max-age=300"
                conn.settimeout(30.0)
                conn.sendall((
                    "HTTP/1.1 200 OK\r\n"
                    f"Content-Type: {ctype}\r\n"
                    f"Content-Length: {len(body)}\r\n"
                    "Access-Control-Allow-Origin: *\r\n"
                    f"Cache-Control: {cache_ctl}\r\n"
                    "Connection: close\r\n\r\n"
                ).encode("ascii") + body)
                conn.close()

            clean_path = path.split("?", 1)[0]
            if clean_path == "/rana_live2d.js":
                send_file(os.path.join(SCRIPT_DIR, "rana_live2d.js"))
                return
            if clean_path.startswith("/live2d_rt/"):
                rel = os.path.normpath(clean_path[len("/live2d_rt/"):]).lstrip("/")
                if ".." in rel.split(os.sep):
                    send_file("")
                    return
                send_file(os.path.join(LIVE2D_RT_DIR, rel))
                return
            if clean_path.startswith("/live2d_model/"):
                rel = os.path.normpath(clean_path[len("/live2d_model/"):]).lstrip("/")
                if ".." in rel.split(os.sep):
                    send_file("")
                    return
                send_file(os.path.join(LIVE2D_MODEL_DIR, rel))
                return

            body = INDEX_HTML.encode("utf-8")
            resp = (
                "HTTP/1.1 200 OK\r\n"
                "Content-Type: text/html; charset=utf-8\r\n"
                f"Content-Length: {len(body)}\r\n"
                "Cache-Control: no-store\r\n"
                "Connection: close\r\n\r\n"
            ).encode("ascii") + body
            conn.sendall(resp)
            conn.close()
        except Exception:
            try:
                conn.close()
            except OSError:
                pass

    def http_server_loop(self, srv: socket.socket):
        srv.settimeout(0.5)
        while not self.stop_ev.is_set():
            try:
                conn, _ = srv.accept()
                threading.Thread(target=self.handle_http_client, args=(conn,), daemon=True).start()
            except socket.timeout:
                continue
            except OSError:
                break

    def run(self):
        srv = socket.socket(socket.AF_INET, socket.SOCK_STREAM)
        srv.setsockopt(socket.SOL_SOCKET, socket.SO_REUSEADDR, 1)
        srv.bind(("0.0.0.0", self.args.web_port))
        srv.listen(16)

        cmd = [
            self.args.qemu,
            "-machine", "virt,gic-version=2,memory-backend=mem",
            "-object", f"memory-backend-file,id=mem,size=512M,mem-path={self.ram_path},share=on",
            "-cpu", "cortex-a72",
            "-smp", "4",
            "-m", "512M",
            "-global", "virtio-mmio.force-legacy=false",
            "-drive", f"file={self.args.disk},if=none,format=raw,id=hd0",
            "-device", "virtio-blk-device,drive=hd0",
            "-device", "virtio-gpu-device",
            "-device", "virtio-keyboard-device",
            "-audiodev", f"wav,id=snd0,path={self.wav_path},out.frequency=48000,out.channels=2",
            "-device", "virtio-sound-device,audiodev=snd0",
            "-device", "virtio-serial-device",
            "-chardev", f"socket,id=pet,host=0.0.0.0,port={self.args.pet_port},server=on,wait=off",
            "-device", "virtserialport,chardev=pet,name=ranapet.0",
            "-display", "none",
            "-chardev", f"socket,id=qmp0,path={self.qmp_path},server=on,wait=off",
            "-mon", "chardev=qmp0,mode=control",
            "-serial", "stdio",
            "-kernel", self.args.kernel,
        ]
        if self.args.append:
            cmd += ["-append", self.args.append]

        print("====================================================================", flush=True)
        print(f"  RanaOS Web GUI ready -> open http://127.0.0.1:{self.args.web_port} in Chrome/Edge", flush=True)
        print(f"  Live 800x600 Display + Keyboard + 48kHz Audio + Web Bluetooth (JDY-23)", flush=True)
        if self.args.external_pet:
            print(f"  RanaPet TCP bridge exposed for external client on 0.0.0.0:{self.args.pet_port}", flush=True)
        else:
            print(f"  RanaPet virtio-serial bridged directly to Web Bluetooth (click 'Connect Real Cat')", flush=True)
        print("====================================================================", flush=True)

        self.proc = subprocess.Popen(
            cmd, stdin=subprocess.PIPE, stdout=subprocess.PIPE, stderr=subprocess.STDOUT
        )

        threads = [
            threading.Thread(target=self.qemu_stdout_loop, daemon=True),
            threading.Thread(target=self.qmp_connect_loop, daemon=True),
            threading.Thread(target=self.pet_serial_loop, daemon=True),
            threading.Thread(target=self.pvgpu_loop, daemon=True),
            threading.Thread(target=self.framebuffer_loop, daemon=True),
            threading.Thread(target=self.audio_loop, daemon=True),
            threading.Thread(target=self.http_server_loop, args=(srv,), daemon=True),
            threading.Thread(target=self.local_stdin_loop, daemon=True),
        ]
        for t in threads:
            t.start()

        def handle_sig(signum, frame):
            self.stop_ev.set()

        signal.signal(signal.SIGINT, handle_sig)
        signal.signal(signal.SIGTERM, handle_sig)

        try:
            while not self.stop_ev.is_set():
                if self.proc.poll() is not None:
                    break
                time.sleep(0.1)
        finally:
            self.stop_ev.set()
            try:
                srv.close()
            except OSError:
                pass
            if self.proc and self.proc.poll() is None:
                self.proc.terminate()
                try:
                    self.proc.wait(timeout=3)
                except subprocess.TimeoutExpired:
                    self.proc.kill()
            if self.qmp_sock:
                try:
                    self.qmp_sock.close()
                except OSError:
                    pass
            with self.pet_lock:
                if self.pet_sock:
                    try:
                        self.pet_sock.close()
                    except OSError:
                        pass
            self.cleanup_files()

        return self.proc.returncode if self.proc else 0


def main():
    ap = argparse.ArgumentParser(description="RanaOS Browser GUI + Web Bluetooth Bridge")
    ap.add_argument("--qemu", default="qemu-system-aarch64")
    ap.add_argument("--kernel", default="build/ranaos.elf")
    ap.add_argument("--disk", default="resources/disk.img")
    ap.add_argument("--web-port", type=int, default=6080)
    ap.add_argument("--pet-port", type=int, default=5555)
    ap.add_argument("--wav", default="", help="Optional path to keep recorded 48kHz WAV")
    ap.add_argument("--append", default="", help="Kernel bootargs")
    ap.add_argument("--fps", type=int, default=30, help="Target Web GUI frame rate")
    ap.add_argument("--external-pet", action="store_true",
                    help="Leave TCP pet-port free for an external ranapet_ble_bridge.py")
    args = ap.parse_args()
    sys.exit(RanaWebBridge(args).run())


if __name__ == "__main__":
    main()
