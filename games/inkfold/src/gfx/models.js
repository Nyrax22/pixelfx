// Loads assets/models.pak and turns it into geometries, rigs and clips.
import * as THREE from 'three';
import { BONES, worldMat, depthMat } from './materials.js';

const lib = { head: null, buf: null, base: 0, geo: new Map(), clips: {} };
export const models = lib;

export async function loadModels(arrayBuffer) {
  const dv = new DataView(arrayBuffer); if (dv.getUint32(0, true) !== 0x464b4e49) throw new Error('bad model pack');
  const hl = dv.getUint32(4, true); lib.head = JSON.parse(new TextDecoder().decode(new Uint8Array(arrayBuffer, 8, hl))); lib.buf = arrayBuffer; lib.base = 8 + hl;
  for (const [n, c] of Object.entries(lib.head.clips)) lib.clips[n] = { name: n, dur: c.d, frames: c.f, loop: !!c.l, rb: c.rb, pb: c.pb, rot: new Int16Array(arrayBuffer, lib.base + c.r, c.f * c.rb.length * 4), pos: new Int16Array(arrayBuffer, lib.base + c.p, c.f * c.pb.length * 3), crot: new Int16Array(arrayBuffer, lib.base + c.c, BONES * 4) };
}
export const lazy = new Map(); // models made at run time, when somebody asks for them for the first time (statue.js)
export const has = (name) => !!lib.head.meshes[name] || lazy.has(name);
export const meta = (name) => { let m = lib.head.meshes[name]; if (!m && lazy.has(name)) { geometry(name); m = lib.head.meshes[name]; } if (!m) throw new Error('no model ' + name); return m; };

// The arrays come as differences, byte by byte (tools/pack.mjs): put them back together.
const un8 = (b, o, n, k) => { const s = new Uint8Array(b, o, n * k), a = new Uint8Array(n * k); for (let c = 0; c < k; c++) for (let i = 0, j = c, r = c * n, q = 0; i < n; i++, j += k) a[j] = q = (q + s[r + i]) & 255; return a; };
const un16 = (b, o, n) => { const s = new Uint8Array(b, o, n * 6), a = new Uint16Array(n * 3); for (let c = 0; c < 3; c++) for (let i = 0, j = c, lo = c * 2 * n, q = 0; i < n; i++, j += 3) { const d = s[lo + i] | (s[lo + n + i] << 8); a[j] = q += d & 1 ? -((d + 1) >> 1) : d >> 1; } return a; };
const unTri = (b, o, n) => { const s = new Uint8Array(b, o, n * 2), a = new Uint16Array(n); let hi = 0; for (let i = 0; i < n; i++) { const v = (hi - (s[i] | (s[n + i] << 8))) & 65535; if (v === hi) hi++; a[i] = v; } return a; };
export function geometry(name) {
  let g = lib.geo.get(name); if (g) return g; if (lazy.has(name)) { g = lazy.get(name)(); lib.geo.set(name, g); const q = g.boundingBox; lib.head.meshes[name] = { min: q.min.toArray(), max: q.max.toArray(), proc: 1 }; return g; }
  const m = meta(name), b = lib.buf, o = lib.base; g = new THREE.BufferGeometry();
  const z = lib.head.z, q = z ? un16(b, o + m.p, m.v) : new Uint16Array(b, o + m.p, m.v * 3), pos = new Float32Array(m.v * 3), k = m.s / (z ? 16383 : 65535);
  for (let i = 0; i < pos.length; i += 3) { pos[i] = q[i] * k + m.min[0]; pos[i + 1] = q[i + 1] * k + m.min[1]; pos[i + 2] = q[i + 2] * k + m.min[2]; }
  g.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  g.setAttribute('normal', new THREE.BufferAttribute(z ? new Int8Array(un8(b, o + m.n, m.v, 3).buffer) : new Int8Array(b, o + m.n, m.v * 3), 3, true));
  g.setAttribute('acol', new THREE.BufferAttribute(new Uint8Array(b, o + m.c, m.v * 4), 4, true));
  if (m.l !== undefined) { const L = z ? un8(b, o + m.l, m.v, 3) : new Uint8Array(b, o + m.l, m.v * 3), a = new Uint8Array(m.v * 4); for (let i = 0; i < m.v; i++) { a[i * 4] = L[i * 3 + 2]; a[i * 4 + 1] = L[i * 3]; a[i * 4 + 2] = L[i * 3 + 1]; a[i * 4 + 3] = m.d ?? 255; } g.setAttribute('aloc', new THREE.BufferAttribute(a, 4, false)); } // corner of a leaf card, surface, how hidden, strength
  if (m.j !== undefined) { g.setAttribute('sidx', new THREE.BufferAttribute(new Uint8Array(b, o + m.j, m.v * 4), 4, false)); g.setAttribute('swgt', new THREE.BufferAttribute(new Uint8Array(b, o + m.w, m.v * 4), 4, true)); }
  g.setIndex(new THREE.BufferAttribute(z ? unTri(b, o + m.x, m.i) : new Uint16Array(b, o + m.x, m.i), 1));
  g.boundingBox = new THREE.Box3(new THREE.Vector3(...m.min), new THREE.Vector3(...m.max)); g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere());
  lib.geo.set(name, g); return g;
}
export function boneIndex(n) { return lib.head.bones.findIndex((b) => b.n === n); }

/* ---------- animation ---------- */
const N = BONES;
const UPPER = new Set(['spine', 'chest', 'head', 'upperarm_l', 'lowerarm_l', 'wrist_l', 'hand_l', 'handslot_l', 'upperarm_r', 'lowerarm_r', 'wrist_r', 'hand_r', 'handslot_r']);
let upperMask = null;

function samplePose(clip, t, rest, Q, T) {
  const f = Math.min(clip.frames - 1, Math.max(0, (t / clip.dur) * (clip.frames - 1))), i0 = Math.floor(f), i1 = Math.min(clip.frames - 1, i0 + 1), k = f - i0, K = 1 / 32767;
  const c = clip.crot; for (let i = 0; i < N * 4; i++) Q[i] = c[i] * K;
  for (let i = 0; i < N; i++) { T[i * 3] = rest[i * 7]; T[i * 3 + 1] = rest[i * 7 + 1]; T[i * 3 + 2] = rest[i * 7 + 2]; }
  const rb = clip.rb, R = clip.rot, w = rb.length * 4;
  for (let j = 0; j < rb.length; j++) {
    const a = i0 * w + j * 4, b = i1 * w + j * 4, o = rb[j] * 4; let bx = R[b], by = R[b + 1], bz = R[b + 2], bw = R[b + 3]; const ax = R[a], ay = R[a + 1], az = R[a + 2], aw = R[a + 3];
    if (ax * bx + ay * by + az * bz + aw * bw < 0) { bx = -bx; by = -by; bz = -bz; bw = -bw; }
    const x = ax + (bx - ax) * k, y = ay + (by - ay) * k, z = az + (bz - az) * k, ww = aw + (bw - aw) * k, l = 1 / Math.sqrt(x * x + y * y + z * z + ww * ww || 1);
    Q[o] = x * l; Q[o + 1] = y * l; Q[o + 2] = z * l; Q[o + 3] = ww * l;
  }
  const pb = clip.pb, P = clip.pos, pw = pb.length * 3, PK = 1 / 16384;
  for (let j = 0; j < pb.length; j++) { const a = i0 * pw + j * 3, b = i1 * pw + j * 3, o = pb[j] * 3; for (let c2 = 0; c2 < 3; c2++) T[o + c2] += (P[a + c2] + (P[b + c2] - P[a + c2]) * k) * PK; }
}
function blendPose(Q, T, Q2, T2, w, mask) { // Q = mix(Q, Q2, w)
  for (let i = 0; i < N; i++) {
    if (mask && !mask[i]) continue;
    const o = i * 4; const d = Q[o] * Q2[o] + Q[o + 1] * Q2[o + 1] + Q[o + 2] * Q2[o + 2] + Q[o + 3] * Q2[o + 3], s = d < 0 ? -w : w, u = 1 - w;
    const x = Q[o] * u + Q2[o] * s, y = Q[o + 1] * u + Q2[o + 1] * s, z = Q[o + 2] * u + Q2[o + 2] * s, ww = Q[o + 3] * u + Q2[o + 3] * s, l = 1 / Math.sqrt(x * x + y * y + z * z + ww * ww || 1);
    Q[o] = x * l; Q[o + 1] = y * l; Q[o + 2] = z * l; Q[o + 3] = ww * l;
    const t = i * 3; T[t] = T[t] * u + T2[t] * w; T[t + 1] = T[t + 1] * u + T2[t + 1] * w; T[t + 2] = T[t + 2] * u + T2[t + 2] * w;
  }
}
const sQ = new Float32Array(N * 4), sT = new Float32Array(N * 3);

export class Animator {
  constructor(charName) {
    const c = lib.head.chars[charName]; if (!c) throw new Error('no character ' + charName);
    this.char = c; this.ibm = new Float32Array(lib.buf, lib.base + c.ibm, N * 16); this.rest = new Float32Array(lib.buf, lib.base + c.rest, N * 7);
    this.Q = new Float32Array(N * 4); this.T = new Float32Array(N * 3); this.fQ = new Float32Array(N * 4); this.fT = new Float32Array(N * 3);
    this.world = new Float32Array(N * 16); this.bones = new Float32Array(N * 16); this.parent = lib.head.bones.map((b) => b.p);
    this.clip = null; this.t = 0; this.speed = 1; this.loop = true; this.fade = 0; this.fadeDur = 0; this.done = false; this.up = null; this.acc = 0; this.scale = null;
    if (!upperMask) upperMask = lib.head.bones.map((b) => UPPER.has(b.n));
    this.play('Idle', { fade: 0 }); this.eval();
  }
  // Start a clip; the pose on screen is the starting point of the blend, whatever was playing.
  play(name, { fade = 0.12, speed = 1, loop, from = 0, restart = true } = {}) {
    const clip = lib.clips[name]; if (!clip) throw new Error('no clip ' + name);
    if (!restart && this.clip === clip) { this.speed = speed; return this; }
    if (fade > 0 && this.clip) { this.fQ.set(this.Q); this.fT.set(this.T); this.fade = this.fadeDur = fade; } else this.fade = 0;
    this.clip = clip; this.t = from; this.speed = speed; this.loop = loop ?? clip.loop; this.done = false; return this;
  }
  playUpper(name, { speed = 1, from = 0, fadeIn = 0.08, fadeOut = 0.16, to } = {}) { const clip = lib.clips[name]; this.up = { clip, t: from, speed, fadeIn, fadeOut, end: to ?? clip.dur, age: 0 }; }
  stopUpper() { this.up = null; }
  update(dt, step = 0) {
    if (step > 0) { this.acc += dt; if (this.acc < step) return false; dt = this.acc; this.acc = 0; } else this.acc = 0;
    this.t += dt * this.speed; const d = this.clip.dur;
    if (this.t >= d) { if (this.loop) this.t %= d; else { this.t = d; this.done = true; } } else if (this.t < 0) this.t = this.loop ? d + (this.t % d) : 0;
    if (this.fade > 0) this.fade = Math.max(0, this.fade - dt);
    if (this.up) { this.up.t += dt * this.up.speed; this.up.age += dt; if (this.up.t >= this.up.end) this.up = null; }
    this.eval(); return true;
  }
  eval() {
    samplePose(this.clip, this.t, this.rest, this.Q, this.T);
    if (this.fade > 0) { const k = this.fade / this.fadeDur; blendPose(this.Q, this.T, this.fQ, this.fT, k * k * (3 - 2 * k)); }
    if (this.up) { const u = this.up; samplePose(u.clip, u.t, this.rest, sQ, sT); const w = Math.min(1, u.age / u.fadeIn, (u.end - u.t) / u.speed / u.fadeOut); if (w > 0) blendPose(this.Q, this.T, sQ, sT, w, upperMask); }
    const W = this.world, B = this.bones, I = this.ibm, Q = this.Q, T = this.T, S = this.scale;
    for (let i = 0; i < N; i++) {
      const o = i * 16, q = i * 4, t = i * 3, x = Q[q], y = Q[q + 1], z = Q[q + 2], w = Q[q + 3]; const s = S ? S[i] : 1;
      const a0 = (1 - 2 * (y * y + z * z)) * s, a1 = 2 * (x * y + z * w) * s, a2 = 2 * (x * z - y * w) * s, a4 = 2 * (x * y - z * w) * s, a5 = (1 - 2 * (x * x + z * z)) * s, a6 = 2 * (y * z + x * w) * s, a8 = 2 * (x * z + y * w) * s, a9 = 2 * (y * z - x * w) * s, a10 = (1 - 2 * (x * x + y * y)) * s, tx = T[t], ty = T[t + 1], tz = T[t + 2];
      const p = this.parent[i];
      if (p < 0) { W[o] = a0; W[o + 1] = a1; W[o + 2] = a2; W[o + 3] = 0; W[o + 4] = a4; W[o + 5] = a5; W[o + 6] = a6; W[o + 7] = 0; W[o + 8] = a8; W[o + 9] = a9; W[o + 10] = a10; W[o + 11] = 0; W[o + 12] = tx; W[o + 13] = ty; W[o + 14] = tz; W[o + 15] = 1; } else {
        const m = p * 16;
        for (let r = 0; r < 3; r++) { const m0 = W[m + r], m1 = W[m + 4 + r], m2 = W[m + 8 + r]; W[o + r] = m0 * a0 + m1 * a1 + m2 * a2; W[o + 4 + r] = m0 * a4 + m1 * a5 + m2 * a6; W[o + 8 + r] = m0 * a8 + m1 * a9 + m2 * a10; W[o + 12 + r] = m0 * tx + m1 * ty + m2 * tz + W[m + 12 + r]; }
        W[o + 3] = W[o + 7] = W[o + 11] = 0; W[o + 15] = 1;
      }
      for (let r = 0; r < 3; r++) { const m0 = W[o + r], m1 = W[o + 4 + r], m2 = W[o + 8 + r], m3 = W[o + 12 + r]; for (let c = 0; c < 4; c++) { const k = o + c * 4; B[k + r] = m0 * I[k] + m1 * I[k + 1] + m2 * I[k + 2] + (c === 3 ? m3 : 0); } }
      B[o + 3] = B[o + 7] = B[o + 11] = 0; B[o + 15] = 1;
    }
  }
}

/* ---------- characters ---------- */
let grips = null; const gripFor = (n) => { if (!grips) { grips = {}; for (const c of Object.values(lib.head.chars)) Object.assign(grips, c.slots); } return grips[n]; };
export function clipDur(n) { return lib.clips[n].dur; }
const tmpM = new THREE.Matrix4(), tmpM2 = new THREE.Matrix4();
export class CharModel extends THREE.Group {
  constructor(char) {
    super(); this.char = char; this.anim = new Animator(char); this.mats = [];
    const g = geometry('c_' + char); this.mat = worldMat({ skin: this.anim.bones, actor: true }); this.mats.push(this.mat);
    this.body = new THREE.Mesh(g, this.mat); this.body.customDepthMaterial = depthMat({ skin: this.anim.bones }); this.body.castShadow = true; this.body.frustumCulled = false; this.add(this.body); this.gear = {};
  }
  // Puts a weapon or shield in a hand. The grip comes from the source file, or is centred on the slot.
  equip(slot, model, { grip, scale = 1, tint } = {}) {
    if (this.gear[slot]) { this.remove(this.gear[slot].mesh); delete this.gear[slot]; } if (!model) return null;
    const mat = worldMat({ actor: true }); if (tint) mat.uniforms.uTint.value.set(tint); mat.uniforms.uFlash = this.mat.uniforms.uFlash; mat.uniforms.uDissolve = this.mat.uniforms.uDissolve; mat.uniforms.uAlpha = this.mat.uniforms.uAlpha; mat.uniforms.uDisCol = this.mat.uniforms.uDisCol;
    const mesh = new THREE.Mesh(geometry(model), mat); mesh.matrixAutoUpdate = false; mesh.castShadow = true; mesh.customDepthMaterial = gearDepth; mesh.frustumCulled = false; this.add(mesh);
    const g = grip && gripFor(grip); this.gear[slot] = { mesh, bone: boneIndex(slot === 'r' ? 'handslot_r' : slot === 'l' ? 'handslot_l' : slot === 'back' ? 'chest' : slot), m: new THREE.Matrix4(), mat, model }; if (g) this.gear[slot].m.fromArray(g.m); if (scale !== 1) this.gear[slot].m.scale(new THREE.Vector3(scale, scale, scale)); this.attach(); return this.gear[slot];
  }
  attach() { for (const k in this.gear) { const g = this.gear[k]; tmpM.fromArray(this.anim.world, g.bone * 16); g.mesh.matrix.multiplyMatrices(tmpM, g.m); g.mesh.matrixWorldNeedsUpdate = true; } }
  tick(dt, step) { if (this.anim.update(dt, step)) this.attach(); }
  bonePos(name, out) { const o = boneIndex(name) * 16, W = this.anim.world; out.set(W[o + 12], W[o + 13], W[o + 14]); return out.applyMatrix4(this.matrixWorld); }
  gearPos(slot, y, out) { const g = this.gear[slot]; if (!g) return this.bonePos(slot === 'l' ? 'handslot_l' : 'handslot_r', out); tmpM2.multiplyMatrices(this.matrixWorld, g.mesh.matrix); return out.set(0, y, 0).applyMatrix4(tmpM2); }
  dispose() { this.mat.dispose(); this.body.customDepthMaterial.dispose(); for (const k in this.gear) this.gear[k].mat.dispose(); }
}
const gearDepth = depthMat({});
