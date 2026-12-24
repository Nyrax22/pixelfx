// Renderer, camera rig and the moment the island opens like a pop-up book.
import * as THREE from 'three';
import { U } from './uniforms.js';
import { Post, pass } from './post.js';
import { clamp, damp, lerp, noise2, smooth } from '../core/math.js';
import { noiseData, NOISE } from '../core/noise.js';
import { view } from '../core/view.js';

const D2R = Math.PI / 180, FOV = 30, TAN = Math.tan((FOV * D2R) / 2);

function noiseTexture() { const t = new THREE.DataTexture(noiseData(), NOISE, NOISE, THREE.RGBAFormat); t.wrapS = t.wrapT = THREE.RepeatWrapping; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.needsUpdate = true; return t; }

export class Engine {
  constructor(canvas) {
    const r = (this.r = new THREE.WebGLRenderer({ canvas, antialias: false, alpha: false, depth: false, stencil: false, powerPreference: 'high-performance', preserveDrawingBuffer: false })); this.canvas = canvas;
    r.outputColorSpace = THREE.LinearSRGBColorSpace; r.autoClear = false; r.shadowMap.enabled = true; r.shadowMap.type = THREE.PCFShadowMap; r.shadowMap.autoUpdate = false; r.setPixelRatio(1); r.info.autoReset = false;
    this.scene = new THREE.Scene(); this.over = new THREE.Scene(); this.cam = new THREE.PerspectiveCamera(FOV, 1, 1, 400); this.cam.matrixAutoUpdate = true;
    this.sun = new THREE.DirectionalLight(0xffffff, 1); this.sun.castShadow = true; this.scene.add(this.sun, this.sun.target); this.post = new Post(); this.noise = noiseTexture(); U.uNoise.value = this.noise; this.post.mix.uniforms.noise.value = this.noise;
    this.rt = null; this.openT = 1; this.openLen = 1; this.target = new THREE.Vector3(); this.foePos = [0, 1, 2].map(() => new THREE.Vector3()); this.focus = new THREE.Vector3(); this.shake = 0; this.shakeT = 0; this.kick = new THREE.Vector2(); this.zoom = 1; this.zoomTo = 1; this.pitchAdd = 0; this.pitchTo = 0; this.time = 0; this.bounds = null; this.hurt = 0; this.fade = new THREE.Vector4(0.06, 0.04, 0.08, 0); this.punch = 0; this.V0 = 15.5; this.heroPos = new THREE.Vector3();
    this.setTier(1); this.resize();
  }
  // Quality: 0 low (no shadow map, 1x), 1 medium, 2 high
  setTier(t) {
    this.tier = t; const s = [512, 1024, 2048][t]; this.maxDpr = [1, 1.6, 2.2][t]; this.msaa = [0, 4, 4][t]; this.sun.castShadow = t > 0; U.uShadowAmt.value = t > 0 ? 1 : 0; const c = this.sun.shadow; c.mapSize.set(s, s); if (c.map) { c.map.dispose(); c.map = null; } U.uShadowTexel.value = 1 / s; const cc = c.camera; const e = (this.shE = [18, 19, 21][t]); cc.left = -e; cc.right = e; cc.top = e; cc.bottom = -e; cc.near = 1; cc.far = 110; cc.updateProjectionMatrix(); this.post.setQuality(t > 0); this.w = 0; this.resize();
  }
  resize() {
    const cw = view.w, ch = view.h, dpr = Math.min(window.devicePixelRatio || 1, this.maxDpr) * (this.resScale || 1); const w = Math.max(64, Math.round(cw * dpr)), h = Math.max(64, Math.round(ch * dpr)); if (w === this.w && h === this.h) return; this.w = w; this.h = h; this.r.setSize(w, h, false); this.canvas.style.width = cw + 'px'; this.canvas.style.height = ch + 'px';
    this.rt?.dispose(); this.rt = new THREE.WebGLRenderTarget(w, h, { samples: this.msaa, type: THREE.UnsignedByteType, minFilter: THREE.LinearFilter, magFilter: THREE.LinearFilter, stencilBuffer: false });
    this.V0 = Math.max(14, 12.5 / (w / h)); this.post.resize(w, h); this.onResize?.(cw, ch);
  }
  // Before the island opens it lies flat on the page (seen by nobody: a cover hides it) ...
  flatten() { this.openT = 1; U.uFold.value = 1; U.uFoldDir.value = 0; U.uWave.value.w = 0; }
  // ... then a ring runs outward from (x, z) and everything swings up out of the paper behind it.
  unfold(x, z, T = 1.25) { this.openT = 0; this.openLen = T; U.uFold.value = 0; U.uFoldDir.value = -1; U.uWave.value.set(x, z, -4, 1); }
  get opening() { return this.openT < 1; }
  follow(x, y, z, dt, snap) { if (snap) this.focus.set(x, y, z); else { this.focus.x = damp(this.focus.x, x, 7, dt); this.focus.z = damp(this.focus.z, z, 7, dt); this.focus.y = damp(this.focus.y, y, 5, dt); } }
  addShake(a) { this.shake = Math.min(1.2, Math.max(this.shake, a)); }
  addKick(x, z, a) { this.kick.x += x * a; this.kick.y += z * a; }

  update(dt, rdt = dt) {
    this.time += dt; U.uTime.value = this.time;
    if (this.openT < 1) { const t = (this.openT = Math.min(1, this.openT + rdt / this.openLen)), w = U.uWave.value; w.z = lerp(-4, 38, t * (0.35 + 0.65 * t)); w.w = 1 - smooth(0.75, 1, t); if (t >= 1) { U.uFoldDir.value = 0; w.w = 0; } }
    this.zoom = damp(this.zoom, this.zoomTo, 3.5, rdt); this.pitchAdd = damp(this.pitchAdd, this.pitchTo, 3, rdt); this.punch = damp(this.punch, 0, 9, rdt); this.shake = Math.max(0, this.shake - rdt * (0.9 + this.shake * 1.6)); this.shakeT += rdt * 26; this.kick.multiplyScalar(Math.exp(-14 * rdt)); this.hurt = Math.max(0, this.hurt - rdt * 1.4);
    this.placeCamera();
  }
  placeCamera() {
    // While the book opens the camera looks down on the page and comes to rest as the hills stand up.
    const c = this.cam, o = this.openT < 1 ? 1 - smooth(0, 1, this.openT) : 0, pitch = (45 + this.pitchAdd + o * 20) * D2R, V = this.V0 * this.zoom * (1 - this.punch * 0.06) * (1 + o * 0.16), f = this.focus, ty = f.y + 0.9, asp = this.w / this.h; let tx = f.x, tz = f.z;
    if (this.bounds) { const b = this.bounds, hx = (V * asp) / 2 - 2.5, hz = V / 2 / Math.sin(pitch) - 2.5; tx = b[2] - b[0] > hx * 2 ? clamp(tx, b[0] + hx, b[2] - hx) : (b[0] + b[2]) / 2; tz = b[3] - b[1] > hz * 2 ? clamp(tz, b[1] + hz, b[3] - hz) : (b[1] + b[3]) / 2; }
    const s = this.shake * this.shake * 0.55; tx += (noise2(this.shakeT, 1.5, 1) - 0.5) * s * 2 + this.kick.x; tz += (noise2(this.shakeT, 7.5, 2) - 0.5) * s * 2 + this.kick.y;
    const d = V / 2 / TAN; c.aspect = asp; c.near = Math.max(1, d - 48); c.far = d + 95; c.updateProjectionMatrix(); c.position.set(tx, ty + Math.sin(pitch) * d, tz + Math.cos(pitch) * d); c.rotation.set(-pitch, 0, 0); c.updateMatrixWorld(); this.target.set(tx, ty, tz); U.uCam.value.copy(c.position); this.V = V;
  }
  placeSun() {
    const L = this.sun, s = L.shadow, dir = U.uSunDir.value, e = this.shE, tx = (e * 2) / s.mapSize.x; // snap to shadow texels so edges do not crawl
    const f = this.target, up = Math.abs(dir.y) > 0.99 ? new THREE.Vector3(0, 0, 1) : new THREE.Vector3(0, 1, 0), r = new THREE.Vector3().crossVectors(up, dir).normalize(), u = new THREE.Vector3().crossVectors(dir, r), c = new THREE.Vector3(f.x, 0, f.z - 1.5); const a = Math.round(c.dot(r) / tx) * tx, b = Math.round(c.dot(u) / tx) * tx, w = c.dot(dir);
    c.copy(r).multiplyScalar(a).addScaledVector(u, b).addScaledVector(dir, w); L.target.position.copy(c); L.position.copy(c).addScaledVector(dir, 55); L.target.updateMatrixWorld(); L.updateMatrixWorld();
  }
  // World point to CSS pixels.
  project(v, out) { const p = this._v || (this._v = new THREE.Vector3()); p.copy(v).project(this.cam); out.x = (p.x * 0.5 + 0.5) * view.w; out.y = (0.5 - p.y * 0.5) * view.h; out.behind = p.z > 1; return out; }
  render() {
    const r = this.r, P = this.post, rt = this.rt, q = this._q || (this._q = {}), k = this.w / view.w; r.info.reset(); this.project(this.heroPos, q); U.uHeroPx.value.set(q.x * k, this.h - q.y * k, this.h * 0.19); for (let i = 0; i < 3; i++) if (U.uFoe.value[i].w) { const f = this.foePos[i]; this.project(f, q); U.uFoePx.value[i].set(q.x * k, this.h - q.y * k, this.h * 0.12 * f.k); }
    if (this.sun.castShadow) { this.placeSun(); r.shadowMap.needsUpdate = true; }
    r.setRenderTarget(rt); r.setClearColor(0x20160f, 0); r.clear(); r.render(this.scene, this.cam); if (this.sun.shadow.map) { U.uShadowMap.value = this.sun.shadow.map.depthTexture; U.uShadowMat.value = this.sun.shadow.matrix; }
    if (this.tier > 0) P.glow(r, rt); const u = P.mix.uniforms; u.tex.value = rt.texture; u.t.value = this.time; u.hurt.value = this.hurt; u.fade.value.copy(this.fade); pass(r, P.mix, null);
    if (this.over.children.length) { r.setRenderTarget(null); r.render(this.over, this.cam); }
  }
}
