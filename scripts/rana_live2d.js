/* RanaOS PV-GPU WebGL2 Hardware Backend — Live2D Cubism 5 (Raana Kaname 003_casual_winter_01_outer)
 * Zero external CDN: loads local Cubism 5 Core + WebGL2 runtime from /live2d_rt/
 * and local model assets from /live2d_model/.
 * Driven exclusively by RanaOS kernel PV-GPU DMA Ring jobs (frameControl: "manual")
 * with real-time Core 2 audio LipSync (ParamMouthOpenY).
 * Default / Stand pose: mtn_kime01_C + exp_kime01
 * Actions: GREET -> mtn_bye01_C, LIE_DOWN -> mtn_angry01_C, MATCHA -> mtn_smile02_C
 */
import {
  createCubismWebRuntimeAdapter,
  CubismModelViewer,
} from "/live2d_rt/vega-cubism-web-runtime.mjs";

const state = {
  viewer: null,
  canvas: null,
  gl: null,
  ready: false,
  rendererName: "WebGL2-Unknown",
  lastError: "",
  lastTimeMs: 0,
  lastMotionSeq: -1,
  smoothMouth: 0,
  scale: 1.55,
  offsetX: 0,
  offsetY: 0.36,
  motionMap: {
    0: "mtn_kime01_C",
    1: "mtn_bye01_C",
    2: "mtn_angry01_C",
    3: "mtn_smile02_C",
  },
  exprMap: {
    0: "exp_kime01",
    1: "exp_smile01",
    2: "exp_angry01",
    3: "exp_smile02",
  },
  actionLabels: {
    0: "DEFAULT (kime_01)",
    1: "GREET (bye_01)",
    2: "LIE DOWN (angry_01)",
    3: "MATCHA (smile_02)",
  },
};

function applyTransform() {
  if (!state.viewer) return;
  state.viewer.setTransform({
    scale: state.scale,
    offsetX: state.offsetX,
    offsetY: state.offsetY,
  });
}

function syncCanvasSize() {
  if (!state.viewer || !state.canvas) return;
  const dpr = Math.min(window.devicePixelRatio || 1, 2);
  const w = Math.max(2, Math.round((state.canvas.clientWidth || 480) * dpr));
  const h = Math.max(2, Math.round((state.canvas.clientHeight || 320) * dpr));
  state.viewer.setSize(w, h);
}

async function prepareCubismCore(report) {
  // Prefer local WASM Core; if anything fails in the host browser, fall back to official JS Cubism 5 Core.
  try {
    report("Preparing Cubism 5 WASM Core...");
    const wasmAdapter = createCubismWebRuntimeAdapter({
      runtime: {
        cubismWasmUrl: "/live2d_rt/live2dcubismcore.wasm",
        cubismCoreUrl: "/live2d_rt/live2dcubismcore.js",
      },
    });
    await wasmAdapter.prepare(3);
    return "wasm";
  } catch (wasmErr) {
    console.warn("[RanaLive2D] WASM core failed, falling back to JS core:", wasmErr);
    report("WASM fallback -> loading JS Cubism 5 Core...");
    const jsAdapter = createCubismWebRuntimeAdapter({
      runtime: {
        cubismWasmUrl: "",
        cubismCoreUrl: "/live2d_rt/live2dcubismcore.js",
      },
    });
    await jsAdapter.prepare(3);
    return "js";
  }
}

async function init(canvasEl, onStatus) {
  state.canvas = canvasEl;
  state.lastError = "";
  const report = (msg) => {
    if (onStatus) onStatus(msg);
  };

  try {
    const coreMode = await prepareCubismCore(report);

    report("Initializing WebGL2 context (" + coreMode + ")...");
    const viewer = new CubismModelViewer({
      canvas: canvasEl,
      frameControl: "manual",
      targetFrameRate: 60,
      onError: (err) => {
        state.lastError = String(err && err.message ? err.message : err);
        console.error("[RanaLive2D] render error:", err);
      },
    });
    state.viewer = viewer;
    state.gl = viewer.gl;

    try {
      const dbg = viewer.gl.getExtension("WEBGL_debug_renderer_info");
      const r = dbg
        ? viewer.gl.getParameter(dbg.UNMASKED_RENDERER_WEBGL)
        : viewer.gl.getParameter(viewer.gl.RENDERER);
      state.rendererName = String(r || "WebGL2-GPU").slice(0, 60);
    } catch (_) {
      state.rendererName = "WebGL2-GPU";
    }

    report("Loading Raana Live2D (003_casual_winter_01_outer / kime01)...");
    syncCanvasSize();
    await viewer.load({
      modelUrl: "/live2d_model/model3.json",
      defaultMotionName: state.motionMap[0],
      defaultExpressionName: state.exprMap[0],
      physics: true,
      autoIdleMotion: true,
    });

    // Preload all 4 action motions so triggerAction() is instant with zero network stall
    await Promise.all(
      Object.values(state.motionMap).map((m) => viewer.prepareMotion(m).catch(() => false))
    );

    viewer.playExpression(state.exprMap[0]);
    viewer.setLoopMotion(state.motionMap[0]);
    viewer.playMotion(state.motionMap[0]);
    viewer.setBreathEnabled(true);
    viewer.setEyeBlinkEnabled(true);
    applyTransform();

    // Mouse eye/head tracking + wheel zoom + drag pan + dblclick reset
    let dragging = false, lx = 0, ly = 0;
    canvasEl.addEventListener("pointermove", (e) => {
      if (dragging) {
        const rect = canvasEl.getBoundingClientRect();
        if (rect.width > 0 && rect.height > 0) {
          state.offsetX = Math.max(-1.2, Math.min(1.2, state.offsetX + ((e.clientX - lx) / rect.width) * 2.0));
          state.offsetY = Math.max(-1.2, Math.min(1.2, state.offsetY + ((e.clientY - ly) / rect.height) * 2.0));
          applyTransform();
        }
        lx = e.clientX; ly = e.clientY;
        return;
      }
      viewer.setLookAtClientPosition(e.clientX, e.clientY);
    });
    canvasEl.addEventListener("pointerdown", (e) => {
      dragging = true; lx = e.clientX; ly = e.clientY;
      canvasEl.setPointerCapture(e.pointerId);
    });
    canvasEl.addEventListener("pointerup", () => { dragging = false; });
    canvasEl.addEventListener("pointercancel", () => { dragging = false; });
    canvasEl.addEventListener("pointerleave", () => { if (!dragging) viewer.setLookPosition(null); });
    canvasEl.addEventListener("dblclick", () => {
      state.scale = 1.55; state.offsetX = 0; state.offsetY = 0.36;
      applyTransform();
    });
    canvasEl.addEventListener("wheel", (e) => {
      e.preventDefault();
      state.scale = Math.max(0.85, Math.min(2.8, state.scale * (e.deltaY > 0 ? 0.93 : 1.08)));
      applyTransform();
    }, { passive: false });
    window.addEventListener("resize", () => { syncCanvasSize(); });

    state.lastTimeMs = performance.now();
    state.ready = true;
    viewer.advanceFrame(1 / 60);
    viewer.captureFrame();
    report("Live2D Ready (" + coreMode + ") | " + state.rendererName.slice(0, 26));
    return { ok: true, renderer: state.rendererName, coreMode };
  } catch (err) {
    const msg = String(err && err.message ? err.message : err);
    console.error("[RanaLive2D] init failed:", err);
    state.ready = false;
    state.lastError = msg;
    state.rendererName = "No-WebGL2";
    report("Live2D failed: " + msg);
    return { ok: false, renderer: state.rendererName, error: msg };
  }
}

function triggerAction(actionId) {
  const v = state.viewer;
  if (!v || !state.ready) return;
  const aid = (actionId >= 0 && actionId <= 3) ? actionId : 0;
  const mname = state.motionMap[aid];
  const ename = state.exprMap[aid];
  if (ename) v.playExpression(ename);
  if (mname) {
    v.playMotion(mname);
    // Automatically return smoothly to default kime01 loop once one-shot action finishes
    v.setLoopMotion(state.motionMap[0]);
  }
}

function executeKernelGpuJob(job) {
  const t0 = performance.now();
  const v = state.viewer;
  if (!v || !state.ready) {
    return 250;
  }

  if (job.op === 1) {
    // PVGPU_OP_RENDER_CAT -> Live2D frame step + motion trigger + Core 2 audio LipSync
    syncCanvasSize();
    const seq = typeof job.face === "number" ? job.face : -1;
    if (seq !== state.lastMotionSeq && seq >= 0) {
      state.lastMotionSeq = seq;
      triggerAction(job.action | 0);
    }

    // Real-time LipSync driven by RanaOS Core 2 audio mixer envelope (0..1000)
    const rawLip = Math.max(0, Math.min(1, (job.tail || 0) / 1000.0));
    state.smoothMouth = state.smoothMouth * 0.45 + rawLip * 0.55;
    if (state.smoothMouth > 0.02) {
      v.setParameterOverrides({ ParamMouthOpenY: Math.min(1.0, state.smoothMouth * 1.15) });
    } else {
      v.setParameterOverrides({});
    }

    const now = performance.now();
    const dt = Math.max(0.008, Math.min(0.08, (now - state.lastTimeMs) / 1000.0));
    state.lastTimeMs = now;
    v.advanceFrame(dt);
    v.captureFrame();
    if (state.gl) state.gl.flush();
  } else if (job.op === 2) {
    // PVGPU_OP_STRESS_DRAW -> real heavy WebGL2 multi-pass GPU load
    const passes = Math.max(4, Math.min(40, Math.round((job.stress_iters || 48) / 2)));
    for (let i = 0; i < passes; i++) {
      v.captureFrame(false);
    }
    if (state.gl) state.gl.finish();
  }

  return Math.max(80, Math.round((performance.now() - t0) * 1000));
}

function renderNow() {
  if (state.viewer && state.ready) {
    syncCanvasSize();
    state.viewer.advanceFrame(1 / 60);
    state.viewer.captureFrame();
  }
}

window.RanaLive2D = {
  init,
  executeKernelGpuJob,
  renderNow,
  getRenderer: () => state.rendererName,
  getLastError: () => state.lastError,
  isReady: () => state.ready,
  getActionLabel: (id) => state.actionLabels[id] || "DEFAULT (kime_01)",
};
