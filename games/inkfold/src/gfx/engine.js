// Renderer, camera rig and the fold between the two ways of drawing the same world.
import * as THREE from 'three';
import { U } from './uniforms.js';
import { Post, pass } from './post.js';
import { clamp, damp, lerp, noise2, smooth } from '../core/math.js';

export const FOLD_TIME = 0.42;
const D2R = Math.PI / 180;

function noiseTexture() { // tileable value noise, three independent octave mixes
  const n = 256, d = new Uint8Array(n * n * 4); let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const layer = (per) => { const g = new Float32Array(per * per).map(rnd); return (x, y) => { const fx = (x / n) * per, fy = (y / n) * per, i = fx | 0, j = fy | 0, u = fx - i, v = fy - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), q = (p, r) => g[(r % per) * per + (p % per)]; return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b; }; };
  const sets = [[6, 12, 24, 48], [7, 14, 28, 56], [9, 27, 64, 128]].map((s) => s.map(layer)), W = [[0.5, 0.27, 0.15, 0.08], [0.5, 0.27, 0.15, 0.08], [0.36, 0.28, 0.2, 0.16]];
  for (let c = 0; c < 3; c++) { const v = new Float32Array(n * n); let lo = 9, hi = -9; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let s = 0; sets[c].forEach((f, i) => { s += f(x, y) * W[c][i]; }); v[y * n + x] = s; lo = Math.min(lo, s); hi = Math.max(hi, s); } for (let i = 0; i < n * n; i++) d[i * 4 + c] = Math.round(clamp(((v[i] - lo) / (hi - lo) - 0.5) * 1.25 + 0.5) * 255); } for (let i = 0; i < n * n; i++) d[i * 4 + 3] = 255;
  const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t;
}

export class Engine {
  constructor(canvas) {
    const r = (this.r = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: false })); this.canvas = canvas;
    r.outputColorSpace = THREE.LinearSRGBColorSpace; r.autoClear = false; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.shadowMap.autoUpdate = false; r.setPixelRatio(1); r.info.autoReset = false;
    this.scene = new THREE.Scene(); this.over = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(30, 1, 1, 400); this.cam.matrixAutoUpdate = true;
    this.sun = new THREE.DirectionalLight(0xffffff, 1); this.sun.castShadow = true; this.scene.add(this.sun, this.sun.target); this.post = new Post(); this.noise = noiseTexture(); U.uNoise.value = this.noise; this.post.m3.uniforms.noise.value = this.noise;
    this.rt3 = null; this.rt2 = null; this.flat = false; this.foldT = 1; this.k = 0; this.target = new THREE.Vector3(); this.focus = new THREE.Vector3(); this.shake = 0; this.shakeT = 0; this.kick = new THREE.Vector2(); this.zoom = 1; this.zoomTo = 1; this.pitchAdd = 0; this.pitchTo = 0; this.time = 0; this.bounds = null; this.hurt = 0; this.fade = new THREE.Vector4(0.06, 0.04, 0.08, 0); this.punch = 0; this.V3 = 15.5; this.V2 = 16.5; this.onSettle = null; this.heroPos = new THREE.Vector3();
    this.setTier(1); this.resize();
  }
  // Quality: 0 low (no shadow map, 1x), 1 medium, 2 high
  setTier(t) {
    this.tier = t; const s = [512, 1024, 2048][t]; this.maxDpr = [1, 1.6, 2.2][t]; this.msaa = [0, 4, 4][t]; this.sun.castShadow = t > 0; U.uShadowAmt.value = t > 0 ? 1 : 0; const c = this.sun.shadow; c.mapSize.set(s, s); if (c.map) { c.map.dispose(); c.map = null; } U.uShadowTexel.value = 1 / s; const cc = c.camera; const e = (this.shE = [18, 19, 21][t]); cc.left = -e; cc.right = e; cc.top = e; cc.bottom = -e; cc.near = 1; cc.far = 110; cc.updateProjectionMatrix(); this.post.setQuality(t > 0); this.w = 0; this.resize();
  }
  resize() {
    const cw = window.innerWidth, ch = window.innerHeight, dpr = Math.min(window.devicePixelRatio || 1, this.maxDpr) * (this.resScale || 1); const w = Math.max(64, Math.round(cw * dpr)), h = Math.max(64, Math.round(ch * dpr)); if (w === this.w && h === this.h) return; this.w = w; this.h = h; this.r.setSize(w, h, false); this.canvas.style.width = cw + 'px'; this.canvas.style.height = ch + 'px';
    this.rt3?.dispose(); this.rt2?.dispose(); this.rt3 = new THREE.WebGLRenderTarget(w, h, { samples: this.msaa, type: THREE.UnsignedByteType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, stencilBuffer: false });
    const asp = w / h; this.V3 = Math.max(14, 12.5 / asp); this.V2 = Math.max(15, 13 / asp); this.px = Math.max(2, Math.round(h / (this.V2 * 17.2))); this.w2 = Math.ceil(w / this.px) + 2; this.h2 = Math.ceil(h / this.px) + 2; this.texel = this.V2 / (h / this.px); U.uTexel.value = this.texel;
    this.rt2 = new THREE.WebGLRenderTarget(this.w2, this.h2, { samples: 0, type: THREE.UnsignedByteType, minFilter: THREE.NearestFilter, magFilter: THREE.NearestFilter, stencilBuffer: false }); this.rt2.depthTexture = new THREE.DepthTexture(this.w2, this.h2, THREE.UnsignedIntType); this.post.resize(w, h); this.onResize?.(cw, ch);
  }
  setFlat(on) { this.flat = on; this.foldT = 1; this.k = on ? 1 : 0; U.uFold.value = this.k; U.uFoldDir.value = 0; U.uWave.value.w = 0; }
  // Start folding (true = to 2D). The game flips its rules at once; the picture follows in FOLD_TIME.
  fold(on, x, z) { this.flat = on; this.foldT = 0; U.uFoldDir.value = on ? 1 : -1; U.uWave.value.set(x, z, -4, 1); this.waveC = [x, z]; this.shake = Math.max(this.shake, 0.25); }
  get folding() { return this.foldT < 1; }
  follow(x, y, z, dt, snap) { if (snap) this.focus.set(x, y, z); else { this.focus.x = damp(this.focus.x, x, 7, dt); this.focus.z = damp(this.focus.z, z, 7, dt); this.focus.y = damp(this.focus.y, y, 5, dt); } }
  addShake(a) { this.shake = Math.min(1.2, Math.max(this.shake, a)); }
  addKick(x, z, a) { this.kick.x += x * a; this.kick.y += z * a; }

  update(dt, rdt = dt) {
    this.time += dt; U.uTime.value = this.time;
    if (this.foldT < 1) { this.foldT = Math.min(1, this.foldT + rdt / FOLD_TIME); const t = this.foldT; U.uWave.value.z = lerp(-4, 34, t * (0.55 + 0.45 * t)); U.uWave.value.w = 1 - smooth(0.6, 1, t); const e = smooth(0, 1, t); this.k = this.flat ? e : 1 - e; U.uFold.value = this.flat ? 1 : 0; if (t >= 1) { this.k = this.flat ? 1 : 0; U.uFoldDir.value = 0; U.uWave.value.w = 0; this.onSettle?.(this.flat); } }
    this.zoom = damp(this.zoom, this.zoomTo, 3.5, rdt); this.pitchAdd = damp(this.pitchAdd, this.pitchTo, 3, rdt); this.punch = damp(this.punch, 0, 9, rdt); this.shake = Math.max(0, this.shake - rdt * (0.9 + this.shake * 1.6)); this.shakeT += rdt * 26; this.kick.multiplyScalar(Math.exp(-14 * rdt)); this.hurt = Math.max(0, this.hurt - rdt * 1.4);
    this.placeCamera();
  }
  placeCamera() {
    const c = this.cam, k = this.k, fov = Math.exp(lerp(Math.log(30), Math.log(4), k)), pitch = lerp(45 + this.pitchAdd, 56, k) * D2R; let V = lerp(this.V3, this.V2, k) * this.zoom * (1 - this.punch * 0.06); const f = this.focus; let tx = f.x, tz = f.z; const ty = f.y * (1 - k) + 0.9 * (1 - k * 0.6), asp = this.w / this.h;
    if (this.bounds) { const b = this.bounds, hx = (V * asp) / 2 - 2.5, hz = V / 2 / Math.sin(pitch) - 2.5; tx = b[2] - b[0] > hx * 2 ? clamp(tx, b[0] + hx, b[2] - hx) : (b[0] + b[2]) / 2; tz = b[3] - b[1] > hz * 2 ? clamp(tz, b[1] + hz, b[3] - hz) : (b[1] + b[3]) / 2; }
    const s = this.shake * this.shake * 0.55; tx += (noise2(this.shakeT, 1.5, 1) - 0.5) * s * 2 + this.kick.x; tz += (noise2(this.shakeT, 7.5, 2) - 0.5) * s * 2 + this.kick.y;
    const settled2 = this.flat && this.foldT >= 1; let vw = this.w, vh = this.h, shx = 0, shy = 0; const st = lerp(1, 1 / Math.sin(pitch), k);
    if (settled2) { V = this.V2 * this.zoom; const p = this.px; const tz2 = this.texel * this.zoom, X = tx / tz2, Z = (tz * Math.sin(pitch) * st - ty * Math.cos(pitch) * st) / tz2; const fx = X - Math.floor(X), fz = Z - Math.floor(Z); tx = Math.floor(X) * tz2; tz = (Math.floor(Z) * tz2 + ty * Math.cos(pitch) * st) / (Math.sin(pitch) * st); shx = Math.round(fx * p); shy = Math.round((1 - fz) * p); vw = this.w2 * p; vh = this.h2 * p; V = this.texel * this.zoom * this.h2; }
    const d = V / 2 / Math.tan((fov * D2R) / 2); c.fov = fov; c.aspect = vw / vh; c.near = Math.max(1, d - 48); c.far = d + 95; c.updateProjectionMatrix(); if (st !== 1) { c.projectionMatrix.elements[5] *= st; c.projectionMatrixInverse.copy(c.projectionMatrix).invert(); }
    c.position.set(tx, ty + Math.sin(pitch) * d, tz + Math.cos(pitch) * d); c.rotation.set(-pitch, 0, 0); c.updateMatrixWorld(); this.target.set(tx, ty, tz); U.uCam.value.copy(c.position); this.shift = [shx, shy]; this.pitch = pitch; this.dist = d; this.V = V;
  }
  placeSun() {
    const L = this.sun, s = L.shadow, dir = U.uSunDir.value, e = this.shE, tx = (e * 2) / s.mapSize.x; // snap to shadow texels so edges do not crawl
    const f = this.target, up = Math.abs(dir.y) > 0.99 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(0, 1, 0), r = new THREE.Vector3().crossVectors(up, dir).normalize(), u = new THREE.Vector3().crossVectors(dir, r), c = new THREE.Vector3(f.x, 0, f.z - 1.5); const a = Math.round(c.dot(r) / tx) * tx, b = Math.round(c.dot(u) / tx) * tx, w = c.dot(dir);
    c.copy(r).multiplyScalar(a).addScaledVector(u, b).addScaledVector(dir, w); L.target.position.copy(c); L.position.copy(c).addScaledVector(dir, 55); L.target.updateMatrixWorld(); L.updateMatrixWorld();
  }
  // World point to CSS pixels.
  project(v, out) { const p = this._v || (this._v = new THREE.Vector3()); p.copy(v).project(this.cam); const s = this.flat && this.foldT >= 1, W = s ? this.w2 * this.px : this.w, H = s ? this.h2 * this.px : this.h; let x = (p.x * 0.5 + 0.5) * W, y = (p.y * 0.5 + 0.5) * H; if (s) { x -= this.shift[0]; y -= this.shift[1]; } const k = window.innerWidth / this.w; out.x = x * k; out.y = (this.h - y) * k; out.behind = p.z > 1; return out; }
  render() {
    const r = this.r, P = this.post, two = this.flat && this.foldT >= 1; r.info.reset();
    { const q = this._q || (this._q = {}); this.project(this.heroPos, q); const k = this.w / window.innerWidth; if (two) U.uHeroPx.value.set((q.x * k + this.shift[0]) / this.px, (this.h - q.y * k + this.shift[1]) / this.px, (this.h / this.px) * 0.17); else U.uHeroPx.value.set(q.x * k, this.h - q.y * k, this.h * 0.19); }
    if (!two && this.sun.castShadow) { this.placeSun(); r.shadowMap.needsUpdate = true; }
    const rt = two ? this.rt2 : this.rt3; r.setRenderTarget(rt); r.setClearColor(0x20160f, 0); r.clear(); r.render(this.scene, this.cam);
    if (this.sun.shadow.map) { U.uShadowMap.value = this.sun.shadow.map.depthTexture; U.uShadowMat.value = this.sun.shadow.matrix; }
    if (two) { const u = P.m2.uniforms; u.tex.value = rt.texture; u.dep.value = rt.depthTexture; u.rsz.value.set(this.w2, this.h2); u.shift.value.set(...this.shift); u.p.value = this.px; u.near.value = this.cam.near; u.far.value = this.cam.far; u.hurt.value = this.hurt; u.fade.value.copy(this.fade); pass(r, P.m2, null); } else {
      if (this.tier > 0) P.glow(r, rt); const u = P.m3.uniforms; u.tex.value = rt.texture; u.t.value = this.time; u.hurt.value = this.hurt; u.fade.value.copy(this.fade);
      if (this.foldT < 1) { const q = {}; this.project(new THREE.Vector3(this.waveC[0], 0, this.waveC[1]), q); const k = this.w / window.innerWidth, pp = (this.h / this.V) * U.uWave.value.z; u.mos.value.set(q.x * k, this.h - q.y * k, Math.max(0, pp), this.flat ? 1 : -1); u.mos2.value.set(this.px, this.h * 0.03, 0.42 * (1 - smooth(0.7, 1, this.foldT))); } else u.mos.value.w = 0, (u.mos2.value.z = 0); pass(r, P.m3, null); }
    if (this.over.children.length) { r.setRenderTarget(null); r.render(this.over, this.cam); }
  }
}
