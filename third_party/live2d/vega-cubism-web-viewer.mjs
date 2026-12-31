import { UnityTargetFrameClock as y, AdvHarmonicMotionController as E, Matrix4 as S, CubismViewerPlaybackState as T, AdvCubismModel as L, DEFAULT_UNITY_CUBISM_LIGHTING as A, cubismPlaybackSteps as k, acquireCubismShaderContext as B, releaseCubismShaderContext as I } from "./vega-cubism-web-runtime.mjs";
const c = (l, e = 0) => {
  const t = Number(l);
  return Number.isFinite(t) ? t : e;
}, F = (l) => Math.max(1, Math.round(c(l, 1)));
function O(l, e, t) {
  const i = F(l), s = F(e), o = c(t.halfHeight), h = c(t.nearClip), n = c(t.farClip), a = c(t.modelScale);
  if (!(o > 0) || !(h > 0) || !(n > h) || !(a > 0))
    throw new RangeError("Cubism orthographic capture dimensions must be positive and finite");
  const r = i / s, d = c(t.cameraPosition[0]), v = c(t.cameraPosition[1]), m = c(t.cameraPosition[2]), M = c(t.modelPosition[0]), b = c(t.modelPosition[1]), p = c(t.modelPosition[2]), f = n - h;
  return {
    scaleX: a / (o * r),
    scaleY: a / o,
    // The capture view flips Z after worldToLocal. Cubism is explicitly
    // sorted and rendered without a depth buffer, but retain the authored
    // orthographic depth row for hosts that inspect the complete MVP.
    scaleZ: 2 * a / f,
    offsetX: (M - d) / (o * r),
    offsetY: (b - v) / o,
    offsetZ: (-2 * (m - p) - (n + h)) / f
  };
}
function N(l) {
  const e = new AbortController();
  let t = !1;
  const i = () => {
    t && (t = !1, l?.removeEventListener("abort", s));
  }, s = () => {
    i(), e.abort();
  };
  return l?.aborted ? e.abort() : l && (t = !0, l.addEventListener("abort", s, { once: !0 })), {
    signal: e.signal,
    abort: () => {
      i(), e.abort();
    },
    detach: i
  };
}
function R(l) {
  return Array.isArray(l) ? l.flatMap((e) => {
    if (!e || typeof e != "object") return [];
    const { textureIndex: t, source: i, format: s, container: o, texture: h } = e;
    if (!Number.isSafeInteger(t) || t < 0 || typeof i != "string" || !i.trim() || o !== "ktx2" || !["astc6x6", "bc7", "etc2", "basis"].includes(s))
      return [];
    for (const r of ["lossyReencoded", "requiresTranscoding"])
      if (e[r] !== void 0 && typeof e[r] != "boolean") return [];
    if (s === "basis" && e.requiresTranscoding === !1) return [];
    for (const r of ["width", "height", "mipCount"])
      if (e[r] !== void 0 && (!Number.isSafeInteger(e[r]) || e[r] <= 0)) return [];
    if (e.orientation !== void 0 && !["ru", "rd"].includes(e.orientation)) return [];
    if (e.transferFunction !== void 0 && e.transferFunction !== "linear") return [];
    if (e.alphaMode !== void 0 && !["straight", "opaque"].includes(e.alphaMode)) return [];
    const n = {}, a = n;
    for (const r of ["sha256", "sourcePayloadSha256", "sourceTextureSha256"])
      if (e[r] !== void 0) {
        if (typeof e[r] != "string" || !/^[a-f0-9]{64}$/iu.test(e[r])) return [];
        a[r] = e[r].toLowerCase();
      }
    for (const r of ["cacheKey", "server", "sourceId"])
      if (e[r] !== void 0) {
        if (typeof e[r] != "string" || !e[r].trim()) return [];
        a[r] = e[r];
      }
    if (e.byteLength !== void 0) {
      if (!Number.isSafeInteger(e.byteLength) || e.byteLength <= 0) return [];
      a.byteLength = e.byteLength;
    }
    if (e.producerTextureIndex !== void 0) {
      if (!Number.isSafeInteger(e.producerTextureIndex) || e.producerTextureIndex < 0) return [];
      a.producerTextureIndex = e.producerTextureIndex;
    }
    if (e.sourceIdentity !== void 0) {
      const r = e.sourceIdentity;
      if (!r || typeof r != "object" || Array.isArray(r)) return [];
      for (const d of ["sourcePath", "serializedFile", "objectId", "type", "path"])
        if (typeof r[d] != "string" || !r[d].trim()) return [];
      for (const d of ["bundleSha256", "sha256"])
        if (typeof r[d] != "string" || !/^[a-f0-9]{64}$/iu.test(r[d])) return [];
      if (!Number.isSafeInteger(r.bytes) || r.bytes <= 0) return [];
      a.sourceIdentity = {
        sourcePath: r.sourcePath,
        serializedFile: r.serializedFile,
        objectId: r.objectId,
        type: r.type,
        path: r.path,
        bundleSha256: r.bundleSha256.toLowerCase(),
        sha256: r.sha256.toLowerCase(),
        bytes: r.bytes
      };
    }
    return [
      {
        textureIndex: t,
        source: i.trim(),
        format: s,
        container: o,
        ...n,
        ...typeof h == "string" && h.trim() ? { texture: h.trim() } : {},
        ...e.lossyReencoded !== void 0 ? { lossyReencoded: e.lossyReencoded } : {},
        ...s === "basis" ? { requiresTranscoding: !0 } : e.requiresTranscoding !== void 0 ? { requiresTranscoding: e.requiresTranscoding } : {},
        ...e.width !== void 0 ? { width: e.width } : {},
        ...e.height !== void 0 ? { height: e.height } : {},
        ...e.mipCount !== void 0 ? { mipCount: e.mipCount } : {},
        ...e.orientation !== void 0 ? { orientation: e.orientation } : {},
        ...e.transferFunction !== void 0 ? { transferFunction: e.transferFunction } : {},
        ...e.alphaMode !== void 0 ? { alphaMode: e.alphaMode } : {}
      }
    ];
  }) : [];
}
const w = 60, X = 0.93, g = 40 / 7.5, C = 0.15, z = 1e-5, Y = 0.75;
function u(l, e = 0) {
  const t = Number(l);
  return Number.isFinite(t) ? t : e;
}
function P(l) {
  return Math.max(1, Math.round(u(l, 1)));
}
function _(l) {
  const e = new Error(`Cubism model loading was aborted: ${l}`);
  return e.name = "AbortError", e;
}
class V {
  canvas;
  gl;
  targetFrameRate;
  orthographicCapture;
  automaticFrameControl;
  frameClock = new y();
  harmonicMotion = new E();
  mvp = new S();
  onFrame;
  onContextLostCallback;
  onContextRestoredCallback;
  onError;
  model = null;
  loadOptions = null;
  currentModelBounds = null;
  partOpacityOverrides = /* @__PURE__ */ new Map();
  parameterOverrides = {};
  effectiveParameterOverrides = {};
  viewerParameterDefaults = /* @__PURE__ */ new Map();
  eyeBlinkParameterIds = [];
  standardBreathParameterId = null;
  focusTargetX = 0;
  focusTargetY = 0;
  focusX = 0;
  focusY = 0;
  loopMotionName = "";
  width = 1;
  height = 1;
  offsetX = 0;
  offsetY = 0;
  modelScale = 1;
  breathEnabled = !0;
  eyeBlinkEnabled = !0;
  poseFrozen = !1;
  clearColor = [0, 0, 0, 0];
  playback = new T();
  paused = !1;
  contextLost = !1;
  shaderContext = null;
  renderFaulted = !1;
  destroyed = !1;
  animationFrame = 0;
  previousFrameTime = 0;
  loadGeneration = 0;
  loadAbort = null;
  oneShotMotionPreview = null;
  autoIdleMotion = !0;
  recoveryState = null;
  constructor(e) {
    this.canvas = e.canvas, this.targetFrameRate = Math.max(1, u(e.targetFrameRate, w)), this.orthographicCapture = e.orthographicCapture, this.automaticFrameControl = e.frameControl !== "manual", this.onFrame = e.onFrame, this.onContextLostCallback = e.onContextLost, this.onContextRestoredCallback = e.onContextRestored, this.onError = e.onError;
    const t = this.canvas.getContext("webgl2", {
      alpha: !0,
      antialias: !0,
      depth: !1,
      premultipliedAlpha: !0,
      powerPreference: "high-performance",
      preserveDrawingBuffer: !1,
      stencil: !1
    });
    if (!t) throw new Error("The Live2D model viewer requires WebGL2");
    this.gl = t, this.gl.clearColor(0, 0, 0, 0), this.acquireShaderContext(), this.canvas.addEventListener("webglcontextlost", this.handleContextLost, !1), this.canvas.addEventListener("webglcontextrestored", this.handleContextRestored, !1), this.previousFrameTime = performance.now(), this.automaticFrameControl && (this.animationFrame = requestAnimationFrame(this.animate));
  }
  get ready() {
    return !!this.model && !this.contextLost && !this.renderFaulted && !this.destroyed;
  }
  get isMotionPlaying() {
    return this.model?.isMotionPlaying ?? !1;
  }
  /** True while the requested motion is still loading or playing. */
  get isMotionBusy() {
    return this.model?.isMotionBusy ?? !1;
  }
  get motionNames() {
    return this.model ? [...this.model.motions.keys()] : [];
  }
  get expressionNames() {
    return this.model ? [...this.model.expressions.keys()] : [];
  }
  /** Stable load-time bounds used by hosts to compose a multi-model stage. */
  get modelBounds() {
    return this.currentModelBounds;
  }
  async load(e) {
    if (this.destroyed) throw new Error("A destroyed Cubism model viewer cannot load a model");
    if (e.signal?.aborted) throw _(e.modelUrl);
    const t = ++this.loadGeneration;
    this.loadAbort?.abort();
    const i = N(e.signal);
    this.loadAbort = i, this.recoveryState = null, this.loadOptions = {
      ...e,
      ...e.textureVariants ? { textureVariants: R(e.textureVariants) } : {}
    }, this.autoIdleMotion = e.autoIdleMotion ?? !0, this.renderFaulted = !1, this.releaseModel(), this.harmonicMotion.configure(e.harmonicMotion), this.frameClock.reset(), this.loopMotionName = "";
    const s = await L.create({
      gl: this.gl,
      modelUrl: e.modelUrl,
      textureVariants: this.loadOptions.textureVariants,
      allowLossyTextureVariants: e.allowLossyTextureVariants === !0,
      defaultMotionName: e.defaultMotionName,
      maskBufferSize: e.maskBufferSize,
      anisotropy: e.anisotropy,
      physics: e.physics ?? !0,
      breath: !1,
      lighting: e.lighting ?? A,
      signal: i.signal
    });
    if (this.destroyed || t !== this.loadGeneration || this.contextLost || e.signal?.aborted) {
      s.release();
      return;
    }
    this.model = s, this.cacheViewerChannelDefaults(s), s.setDefaultMotionRestartSuppressed(!this.autoIdleMotion), this.playback.apply(s), s.setEyeBlinkEnabled(this.eyeBlinkEnabled), s.setMotionClockFrozen(this.poseFrozen), s.setAnimationTimeFrozen(this.poseFrozen || this.paused), s.setPaused(this.paused), this.harmonicMotion.setPaused(this.paused || this.poseFrozen), this.autoIdleMotion && e.defaultMotionName && s.playMotion(e.defaultMotionName), e.defaultExpressionName && s.playExpression(e.defaultExpressionName), s.primeInitialFrame({
      overrides: this.effectiveParameterOverrides,
      blends: this.breathEnabled ? this.harmonicMotion.current(s) : []
    }), this.currentModelBounds = s.drawableBounds(!0) ?? s.drawableBounds(!1) ?? s.canvasBounds(), this.updateProjection(), this.render();
  }
  unload() {
    this.loadGeneration += 1, this.loadAbort?.abort(), this.loadAbort = null, this.loadOptions = null, this.recoveryState = null, this.releaseModel(), this.clear();
  }
  setSize(e, t) {
    const i = P(e), s = P(t);
    this.width === i && this.height === s || (this.width = i, this.height = s, this.canvas.width !== i && (this.canvas.width = i), this.canvas.height !== s && (this.canvas.height = s), this.gl.viewport(0, 0, i, s), this.updateProjection(), this.render());
  }
  setTransform(e) {
    this.offsetX = u(e.offsetX, this.offsetX), this.offsetY = u(e.offsetY, this.offsetY), this.modelScale = Math.max(1e-3, u(e.scale, this.modelScale)), this.updateProjection(), this.render();
  }
  setPaused(e) {
    const t = !!e;
    this.paused !== t && (this.paused = t, t ? (this.model?.setAnimationTimeFrozen(!0), this.model?.setPaused(!0), this.harmonicMotion.setPaused(!0)) : (this.poseFrozen || this.harmonicMotion.setPaused(!1), this.model?.setPaused(!1), this.model?.setAnimationTimeFrozen(this.poseFrozen)), this.frameClock.reset(), this.previousFrameTime = performance.now());
  }
  /** Change the Unity-equivalent model update cadence without rebuilding it. */
  setTargetFrameRate(e) {
    const t = Math.max(1, u(e, w));
    this.targetFrameRate !== t && (this.targetFrameRate = t, this.frameClock.reset(), this.previousFrameTime = performance.now());
  }
  /** Set authored motion and auto-blink speed without changing render cadence. */
  setPlaybackSpeed(e) {
    this.playback.set(e, this.model) && (this.frameClock.reset(), this.previousFrameTime = performance.now());
  }
  setBreathEnabled(e) {
    this.breathEnabled = !!e, this.refreshEffectiveParameterOverrides(), this.evaluateWithoutAdvancing();
  }
  setEyeBlinkEnabled(e) {
    this.eyeBlinkEnabled = !!e, this.model?.setEyeBlinkEnabled(this.eyeBlinkEnabled), this.refreshEffectiveParameterOverrides(), this.evaluateWithoutAdvancing();
  }
  /**
   * Pose mode: hold every authored and procedural animation channel still,
   * including physics, Cubism pose fades, blink, harmonic sway, and focus
   * integration. The stage continues drawing the same frozen frame.
   */
  setPoseFrozen(e) {
    const t = !!e;
    this.poseFrozen !== t && (this.poseFrozen = t, this.harmonicMotion.setPaused(t || this.paused), this.model?.setMotionClockFrozen(t), this.model?.setAnimationTimeFrozen(t || this.paused), t || (this.frameClock.reset(), this.previousFrameTime = performance.now()), this.evaluateWithoutAdvancing());
  }
  /** Opaque flat backdrop; null restores the transparent stage. */
  setBackgroundColor(e) {
    e ? this.clearColor = [e.r, e.g, e.b, 1] : this.clearColor = [0, 0, 0, 0], this.render();
  }
  setParameterOverrides(e) {
    this.parameterOverrides = { ...e }, this.refreshEffectiveParameterOverrides(), this.evaluateWithoutAdvancing();
  }
  setLookPosition(e, t = e) {
    this.focusTargetX = e == null ? 0 : Math.max(-1, Math.min(1, u(e))), this.focusTargetY = t == null ? 0 : Math.max(-1, Math.min(1, u(t)));
  }
  /**
   * Points the model from its projected head anchor towards a viewport client
   * position. The cached load-time drawable bounds keep the normalization
   * stable while motions deform individual drawables.
   */
  setLookAtClientPosition(e, t, i = null) {
    const s = this.modelBounds, o = this.canvas.getBoundingClientRect();
    if (!s || !Number.isFinite(e) || !Number.isFinite(t) || o.width <= 0 || o.height <= 0) {
      this.setLookPosition(null);
      return;
    }
    const h = u(i?.x, s.x + s.width * 0.5), n = u(i?.y, s.y + s.height * Y), a = this.mvp.elements, r = a[0] * h + a[4] * n + a[12], d = a[1] * h + a[5] * n + a[13], v = o.left + (r + 1) * o.width / 2, m = o.top + (1 - d) * o.height / 2, M = Math.max(1, Math.abs(a[0]) * s.width * o.width / 4), b = Math.max(1, Math.abs(a[5]) * s.height * o.height / 4);
    let p = (e - v) / M, f = (m - t) / b;
    const x = Math.hypot(p, f);
    x > 1 && (p /= x, f /= x), this.setLookPosition(p, f);
  }
  parameters() {
    return this.model?.parameterValues() ?? [];
  }
  parts() {
    return this.model?.partValues() ?? [];
  }
  setPartOpacity(e, t) {
    if (!(!this.model || this.contextLost || this.renderFaulted))
      try {
        if (!Number.isFinite(t) || !this.parts().some((i) => i.id === e)) return;
        this.partOpacityOverrides.set(e, Math.max(0, Math.min(1, t))), this.model.setPartOpacity(e, t), this.evaluateWithoutAdvancing();
      } catch (i) {
        this.renderFaulted = !0, this.onError?.(i);
      }
  }
  /**
   * Re-render the stage at an integer supersampling factor, let the caller copy
   * the enlarged drawing buffer synchronously, then restore the live size. The
   * WebGL buffer is only readable inside the callback.
   */
  captureSupersampled(e, t) {
    if (!this.model || this.contextLost || this.renderFaulted || this.destroyed) return !1;
    const i = this.width, s = this.height, o = Math.max(1, u(e, 1)), h = Math.max(1, Number(this.gl.getParameter(this.gl.MAX_TEXTURE_SIZE)) || 4096), n = Math.min(o, h / Math.max(i, s));
    try {
      this.setSize(Math.round(i * n), Math.round(s * n));
      try {
        t(this.canvas);
      } catch {
        return !1;
      }
      return !0;
    } catch (a) {
      return this.renderFaulted = !0, this.onError?.(a), !1;
    } finally {
      try {
        this.setSize(i, s);
      } catch (a) {
        this.renderFaulted = !0, this.onError?.(a);
      }
    }
  }
  playMotion(e, t, i = {}) {
    const s = typeof t == "number" ? t : void 0;
    return (typeof t == "object" && t ? t : i).oneShot && (this.oneShotMotionPreview || (this.oneShotMotionPreview = {
      loopMotionName: this.loopMotionName
    }), this.parameterOverrides = {}, this.refreshEffectiveParameterOverrides(), this.loopMotionName = "", this.model?.setDefaultMotionRestartSuppressed(!0)), this.model?.playMotion(e, s) ?? !1;
  }
  /** Complete a scoped one-shot after its final frame has been observed. */
  finishMotionPreview() {
    const e = this.oneShotMotionPreview;
    e && (this.oneShotMotionPreview = null, this.model?.setDefaultMotionRestartSuppressed(!this.autoIdleMotion), this.loopMotionName = e.loopMotionName);
  }
  /** Restore an authored motion after host transport seek/retry. */
  playMotionAt(e, t, i, s) {
    return this.model?.playMotionAt(e, t, i, {
      loop: s?.loop ?? this.loopMotionName === e
    }) ?? !1;
  }
  prepareMotion(e) {
    return this.model?.prepareMotion(e) ?? Promise.resolve(!1);
  }
  stopMotions() {
    this.oneShotMotionPreview && this.finishMotionPreview(), this.loopMotionName = "", this.model?.stopMotions();
  }
  setLoopMotion(e) {
    this.loopMotionName = e && this.model?.hasMotion(e) ? e : "";
  }
  playExpression(e) {
    return this.model?.playExpression(e) ?? !1;
  }
  /** Advance model state without drawing, allowing a host to batch several viewers. */
  advanceFrame(e) {
    if (this.destroyed) return !1;
    const t = Math.max(0, u(e)), i = this.poseFrozen ? !1 : this.advanceFocus(t), s = this.frameClock.advance(t, this.targetFrameRate);
    if (this.contextLost || this.renderFaulted) return !1;
    try {
      if (this.model && s != null)
        return this.updateModel(s), !this.paused && !this.poseFrozen && !this.oneShotMotionPreview && this.loopMotionName && !this.model.isMotionPlaying && this.model.playMotion(this.loopMotionName), !0;
      if (this.model && i)
        return this.updateModel(0), !0;
    } catch (o) {
      this.renderFaulted = !0, this.onError?.(o);
    }
    return !1;
  }
  /** Draw the current model state after a host-controlled batch update. */
  captureFrame(e = !0) {
    if (!this.model || this.contextLost || this.renderFaulted || this.destroyed) return !1;
    try {
      return this.render(), e && this.onFrame?.(), !0;
    } catch (t) {
      return this.renderFaulted = !0, this.onError?.(t), !1;
    }
  }
  renderNow() {
    this.evaluateWithoutAdvancing();
  }
  destroy() {
    this.destroyed || (this.destroyed = !0, this.loadGeneration += 1, this.loadAbort?.abort(), this.loadAbort = null, this.recoveryState = null, this.animationFrame && cancelAnimationFrame(this.animationFrame), this.animationFrame = 0, this.canvas.removeEventListener("webglcontextlost", this.handleContextLost, !1), this.canvas.removeEventListener("webglcontextrestored", this.handleContextRestored, !1), this.releaseModel(), this.releaseShaderContext(), this.gl.getExtension("WEBGL_lose_context")?.loseContext());
  }
  animate = (e) => {
    if (this.destroyed) return;
    const t = Math.max(0, (e - this.previousFrameTime) / 1e3);
    this.previousFrameTime = e, this.advanceFrame(t) && this.captureFrame(), this.animationFrame = requestAnimationFrame(this.animate);
  };
  updateModel(e) {
    const t = this.model;
    if (!t) return;
    const i = this.effectiveParameterOverrides;
    for (const s of k(e, this.playback.rate)) {
      const o = this.poseFrozen ? 0 : s, h = this.breathEnabled && !this.poseFrozen ? this.harmonicMotion.advance(o, t) : [];
      t.update(o, {
        focusX: this.focusX,
        focusY: this.focusY,
        overrides: i,
        blends: h
      });
    }
  }
  evaluateWithoutAdvancing() {
    const e = this.model;
    if (!e || this.contextLost || this.renderFaulted) return;
    const t = this.breathEnabled && !this.poseFrozen ? this.harmonicMotion.current(e) : [];
    e.update(0, {
      focusX: this.focusX,
      focusY: this.focusY,
      overrides: this.effectiveParameterOverrides,
      blends: t
    }), this.render(), this.onFrame?.();
  }
  /** Analytic monotone smoothing with the existing focus speed and elapsed cap. */
  advanceFocus(e) {
    const t = this.focusX, i = this.focusY, s = Math.max(0, Math.min(0.1, u(e)));
    if (s === 0) return !1;
    const o = this.focusTargetX - this.focusX, h = this.focusTargetY - this.focusY, n = Math.hypot(o, h);
    if (n === 0) return !1;
    const a = g * C, r = (n - a) / g;
    let d = n <= a ? n * Math.exp(-s / C) : s <= r ? n - g * s : a * Math.exp(-(s - r) / C);
    if (d <= z && (d = Math.max(0, n - g * s)), d === 0)
      return this.focusX = this.focusTargetX, this.focusY = this.focusTargetY, t !== this.focusX || i !== this.focusY;
    const m = Math.max(0, Math.min(n, n - d)) / n;
    return this.focusX = t + o * m, this.focusY = i + h * m, t !== this.focusX || i !== this.focusY;
  }
  updateProjection() {
    if (this.orthographicCapture) {
      const a = O(this.width, this.height, this.orthographicCapture);
      this.mvp.set(
        a.scaleX,
        0,
        0,
        a.offsetX,
        0,
        a.scaleY,
        0,
        a.offsetY,
        0,
        0,
        a.scaleZ,
        a.offsetZ,
        0,
        0,
        0,
        1
      );
      return;
    }
    const e = this.currentModelBounds;
    if (!e) return;
    const i = Math.min(this.width / e.width, this.height / e.height) * X * this.modelScale, s = 2 * i / this.width, o = 2 * i / this.height, h = e.x + e.width * 0.5, n = e.y + e.height * 0.5;
    this.mvp.set(
      s,
      0,
      0,
      -h * s + this.offsetX,
      0,
      o,
      0,
      -n * o - this.offsetY,
      0,
      0,
      1,
      0,
      0,
      0,
      0,
      1
    );
  }
  render() {
    const e = this.model;
    !e || this.contextLost || this.gl.isContextLost() || (this.clear(), this.gl.bindVertexArray(null), e.draw(this.mvp, null, [0, 0, this.width, this.height], [1, 1, 1, 1]));
  }
  clear() {
    if (this.contextLost || this.gl.isContextLost()) return;
    this.gl.bindFramebuffer(this.gl.FRAMEBUFFER, null), this.gl.disable(this.gl.SCISSOR_TEST), this.gl.colorMask(!0, !0, !0, !0);
    const [e, t, i, s] = this.clearColor;
    this.gl.clearColor(e, t, i, s), this.gl.clear(this.gl.COLOR_BUFFER_BIT);
  }
  releaseModel() {
    this.model?.release(), this.model = null, this.currentModelBounds = null, this.parameterOverrides = {}, this.partOpacityOverrides.clear(), this.effectiveParameterOverrides = {}, this.viewerParameterDefaults.clear(), this.eyeBlinkParameterIds = [], this.standardBreathParameterId = null, this.oneShotMotionPreview = null;
  }
  cacheViewerChannelDefaults(e) {
    const t = e.viewerChannelMetadata();
    this.eyeBlinkParameterIds = t.eyeBlinkParameterIds, this.standardBreathParameterId = t.standardBreathParameterId, this.viewerParameterDefaults.clear();
    const i = new Set(this.eyeBlinkParameterIds);
    this.standardBreathParameterId && i.add(this.standardBreathParameterId);
    for (const s of e.parameterValues()) {
      if (!i.has(s.id)) continue;
      const o = Math.min(s.minimum, s.maximum), h = Math.max(s.minimum, s.maximum), n = Math.max(o, Math.min(h, u(s.defaultValue, o)));
      this.viewerParameterDefaults.set(s.id, { defaultValue: n, minimum: o, maximum: h });
    }
    this.refreshEffectiveParameterOverrides();
  }
  refreshEffectiveParameterOverrides() {
    const e = {};
    if (!this.eyeBlinkEnabled)
      for (const t of this.eyeBlinkParameterIds) {
        const i = this.viewerParameterDefaults.get(t);
        i && (e[t] = i.defaultValue);
      }
    if (!this.breathEnabled && this.standardBreathParameterId) {
      const t = this.viewerParameterDefaults.get(this.standardBreathParameterId);
      t && (e[this.standardBreathParameterId] = t.defaultValue);
    }
    this.effectiveParameterOverrides = Object.keys(e).length ? { ...e, ...this.parameterOverrides } : this.parameterOverrides;
  }
  acquireShaderContext() {
    this.shaderContext && !this.shaderContext.isContextInvalidated || (this.shaderContext = B(this.gl));
  }
  releaseShaderContext() {
    this.shaderContext && (I(this.gl, this.shaderContext), this.shaderContext = null);
  }
  handleContextLost = (e) => {
    e.preventDefault(), this.recoveryState = {
      parameters: { ...this.parameterOverrides },
      parts: this.parts().filter((t) => this.partOpacityOverrides.has(t.id)),
      loopMotionName: this.loopMotionName,
      pose: this.poseFrozen || this.paused ? { parameters: this.parameters(), parts: this.parts() } : null
    }, this.contextLost = !0, this.renderFaulted = !1, this.loadGeneration += 1, this.loadAbort?.abort(), this.loadAbort = null, this.releaseModel(), this.releaseShaderContext(), this.frameClock.reset(), this.onContextLostCallback?.();
  };
  handleContextRestored = () => {
    if (this.destroyed) return;
    this.acquireShaderContext(), this.contextLost = !1, this.renderFaulted = !1, this.previousFrameTime = performance.now(), this.frameClock.reset();
    const e = this.loadOptions;
    if (!e) return;
    const t = this.recoveryState;
    this.recoveryState = null;
    const i = this.load(e), s = this.loadGeneration;
    i.then(() => {
      if (!(this.destroyed || this.contextLost || s !== this.loadGeneration)) {
        if (t && this.model) {
          (this.poseFrozen || this.paused) && t.pose && this.model.setAnimationTimeFrozen(!0, t.pose), this.setParameterOverrides(t.parameters);
          for (const o of t.parts)
            this.partOpacityOverrides.set(o.id, o.opacity), this.model.setPartOpacity(o.id, o.opacity);
          this.setLoopMotion(t.loopMotionName), this.evaluateWithoutAdvancing();
        }
        this.onContextRestoredCallback?.();
      }
    }).catch((o) => {
      !this.destroyed && s === this.loadGeneration && this.onError?.(o);
    });
  };
}
export {
  V as CubismModelViewer,
  O as resolveCubismOrthographicCaptureMatrix
};
