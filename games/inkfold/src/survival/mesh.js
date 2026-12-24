// Meshes for one chunk of the island. The working buffers are reused; every finished chunk keeps its own exact copy.
// Neighbouring chunks agree on their common border: edges are cut there and take their direction from both sides.
import * as THREE from 'three';
import { TILE, LH, SUB, CELL, WATER, PAGE_Y, WATER_Y } from '../world/map.js';
import { Buf, buildStairs, simplify } from '../world/terrain.js';
import { COL, colliderFor } from '../world/props.js';
import { terrainMat, worldMat, depthMat } from '../gfx/materials.js';
import { geometry } from '../gfx/models.js';
import { CARD } from '../gfx/surface.js';
import { U } from '../gfx/uniforms.js';
import * as S from '../gfx/shaders.js';
import { THEMES } from '../data/themes.js';
import { BIOMES, CT } from './world.js';
import { CW, CN, I0, I1 } from './chunk.js';
import { noiseAt } from '../core/noise.js';
import { clamp, noise2, lerp } from '../core/math.js';

export const CU = CT * TILE; // chunk size in world units
const C1 = CW + 1, NC = C1 * C1, VF = new Float32Array(NC), NXT = new Int32Array(NC * 2), PRV = new Int32Array(NC * 2), INS = new Uint8Array(NC * 2), EX = new Float32Array(NC * 2), EZ = new Float32Array(NC * 2), VID = new Int32Array(NC * 3), OCC = new Uint8Array(CN), PT = new Uint8Array(12), PK = new Int32Array(12), PI = new Int32Array(12);

/* ---------- growing buffers ---------- */
class Work {
  constructor(full) { this.full = full; this.cap = 0; this.ic = 0; this.grow(6000); this.growI(12000); this.n = this.m = 0; }
  grow(c) { const o = this, was = [o.p, o.nr, o.c, o.l, o.uv]; o.cap = c; o.p = new Float32Array(c * 3); if (o.full) { o.nr = new Int8Array(c * 4); o.c = new Uint8Array(c * 4); o.l = new Float32Array(c); o.uv = new Float32Array(c * 2); } [o.p, o.nr, o.c, o.l, o.uv].forEach((a, i) => was[i] && a.set(was[i])); }
  growI(c) { const w = this.i; this.ic = c; this.i = new Uint32Array(c); if (w) this.i.set(w); }
  reset() { this.n = this.m = 0; return this; }
  at(x, y, z) { if (this.n >= this.cap) this.grow(this.cap * 2); const n = this.n++, o = n * 3; this.p[o] = x; this.p[o + 1] = y; this.p[o + 2] = z; return n; }
  v(x, y, z, nx, ny, nz, r, g, b, a, l) { const n = this.at(x, y, z), q = n * 4; this.nr[q] = nx * 127; this.nr[q + 1] = ny * 127; this.nr[q + 2] = nz * 127; this.c[q] = r * 255 + 0.5; this.c[q + 1] = g * 255 + 0.5; this.c[q + 2] = b * 255 + 0.5; this.c[q + 3] = a; this.l[n] = l; return n; }
  t(a, b, c) { if (this.m + 3 > this.ic) this.growI(this.ic * 2); const i = this.i; let m = this.m; i[m++] = a; i[m++] = b; i[m++] = c; this.m = m; }
  geo(sphere, { up, uv } = {}) { const g = new THREE.BufferGeometry(), n = this.n, A = (k, a, s, z) => g.setAttribute(k, new THREE.BufferAttribute(a.slice(0, n * s), s, z)); A('position', this.p, 3); if (this.full) { if (!up) A('normal', this.nr, 4, true); A('acol', this.c, 4, true); A('alvl', this.l, 1); if (uv) A('uv', this.uv, 2); } g.setIndex(new THREE.BufferAttribute(n > 65535 ? this.i.slice(0, this.m) : new Uint16Array(this.i.subarray(0, this.m)), 1)); g.boundingSphere = sphere; return g; }
}

/* ---------- colours of the six regions ---------- */
const col = new THREE.Color(), lin = (h) => { col.set(h); return [col.r, col.g, col.b]; };
export const TH = BIOMES.map((b) => THEMES[b]);
const LIN = new Float32Array(256).map((_, i) => { const c = i / 255; return c * (c * (c * 0.305306011 + 0.682171111) + 0.012522878); }), SR = new Uint8Array(4097).map((_, i) => { const c = i / 4096; return Math.round(clamp(c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055) * 255); });
const sr = (v) => SR[v >= 1 ? 4096 : v <= 0 ? 0 : (v * 4096) | 0];
const FOL = TH.map((t) => [lin(t.foliage[0]), lin(t.foliage[1])]);
export function palettes() {
  const v3 = (k, n) => ({ value: TH.flatMap((t) => (k === 'path' ? [...t.path, t.stone] : t[k]).slice(0, n).map((h) => new THREE.Color(h))) });
  return { uBG: { value: TH.flatMap((t) => t.g.map((h) => { const c = lin(h); return new THREE.Vector4(c[0], c[1], c[2], t.snow ?? 0); })) }, uBP: v3('path', 3), uBR: v3('rim', 2), uBC: v3('cliff', 3), uBW: v3('water', 3), uBF: { value: TH.map((t) => new THREE.Color(t.foliage[1])) }, uSea: { value: [0x2779ab, 0x4db0d0, 0xa8ecf0].map((h) => new THREE.Color(h)) }, uPaper: { value: new THREE.Color(0xeadfc4) } };
}

/* ---------- models with what the painter needs to know about each vertex ---------- */
const MODELS = new Map(), min1 = (v) => (v > 1 ? 1 : v);
// Moss of each land (share and colour), and the tone of its loose stone.
const MOSS = [[1, 0x64813c], [1.15, 0x4d6f3d], [0.8, 0x6d7048], [0.35, 0x6f8478], [0.3, 0x7d6b3e], [0.35, 0x7a6a48]].map(([k, h]) => [k, (h >> 16) & 255, (h >> 8) & 255, h & 255]), STONE = [[1, 1, 1], [0.95, 0.98, 0.96], [0.93, 0.93, 0.97], [0.94, 1.0, 1.08], [0.97, 0.9, 0.86], [1.04, 0.99, 0.95]];
function model(name) { let m = MODELS.get(name); if (m) return m; const g = geometry(name), a = g.attributes, n = a.position.count, c = a.acol.array, gain = new Float32Array(n), k0 = new Float32Array(n); let mo = null; for (let i = 0; i < n; i++) { const f = c[i * 4 + 3] / 255; if (f > 0 && f < 0.099) (mo ||= new Float32Array(n))[i] = min1(c[i * 4 + 3] / 24); else if (f > 0.1 && f < 0.6) { gain[i] = 0.5 + 2.3 * (0.35 * LIN[c[i * 4]] + 0.5 * LIN[c[i * 4 + 1]] + 0.15 * LIN[c[i * 4 + 2]]); k0[i] = (f - 0.2) * 3; } } m = { n, p: a.position.array, nr: a.normal.array, c, i: g.index.array, gain, k0, mo, l: a.aloc?.array, rock: /^(rock_|ore_|stone_pile|rubble)/.test(name) }; MODELS.set(name, m); return m; }

export class Mesher {
  constructor(world) {
    this.world = world; const P = palettes(), n = world.n, a = new Uint8Array(n * n * 4), b = new Uint8Array(n * n * 4), W = world.W; for (let k = 0; k < n * n; k++) { for (let q = 0; q < 4; q++) a[k * 4 + q] = W[k * 8 + q]; b[k * 4] = W[k * 8 + 4]; b[k * 4 + 1] = W[k * 8 + 5]; b[k * 4 + 2] = W[k * 8 + 6]; b[k * 4 + 3] = 255; }
    const tex = (d) => { const t = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); t.magFilter = t.minFilter = THREE.LinearFilter; t.needsUpdate = true; return t; }; this.bioA = tex(a); this.bioB = tex(b); this.bio = { uBioA: { value: this.bioA }, uBioB: { value: this.bioB }, uWorld: { value: 1 / (world.size * TILE) } }; this.pal = P; const D = { BIOME: 1 };
    this.mRim = terrainMat(S.RIM_FRAG, { uBR: P.uBR }, { defines: { FXVARY: 1, UPN: 1, ...D }, params: { side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -2 } }); this.mCliff = terrainMat(S.CLIFF_FRAG, { uBC: P.uBC }, { defines: D }); this.mStep = worldMat({ terrain: true }); this.mProp = worldMat({ chunk: true, baked: true, side: THREE.DoubleSide });
    this.dTop = depthMat({ terrain: true, top: true, side: THREE.DoubleSide }); this.dSide = depthMat({ terrain: true, side: THREE.DoubleSide }); this.dProp = depthMat({ chunk: true, baked: true, side: THREE.DoubleSide });
    this.push = Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, 0, 0)); this.mGrass = new THREE.ShaderMaterial({ defines: D, vertexShader: S.GRASS_VERT, fragmentShader: S.GRASS_FRAG, uniforms: { ...U, uBG: P.uBG, uBF: P.uBF, uPush: { value: this.push } }, side: THREE.DoubleSide });
    this.pool = []; this.T = new Work(false); this.R = new Work(true); this.C = new Work(true); this.tuft = tuft(); this.thin = 1;
  }
  // Textures and the two materials that read them; reused by later chunks.
  slot() {
    const s = this.pool.pop(); if (s) return s; const mk = () => { const d = new Uint8Array(CN * 4), t = new THREE.DataTexture(d, CW, CW, THREE.RGBAFormat); t.magFilter = t.minFilter = THREE.LinearFilter; return { d, t }; }, a = mk(), b = mk(), rect = { value: new THREE.Vector4() }, P = this.pal, ink = { value: new THREE.Color(0x1d1633) }, base = { ...this.bio, uRect: rect, uGroundMap: { value: a.t }, uGroundMap2: { value: b.t }, uInk: ink };
    return { a, b, rect, ground: terrainMat(S.GROUND_FRAG, { ...base, uBG: P.uBG, uBP: P.uBP, uPlank: { value: 0 } }, { defines: { TOP: 1, BIOME: 1 } }), water: terrainMat(S.WATER_FRAG, { ...base, uBW: P.uBW, uSea: P.uSea, uPaper: P.uPaper }, { defines: { TOP: 1, BIOME: 1 } }) };
  }

  // m: the painted chunk. c: the record that receives meshes, colliders and nodes.
  *build(m, c) {
    const x0 = m.ox * TILE, z0 = m.oz * TILE; c.sphere = new THREE.Sphere(new THREE.Vector3(x0 + CU / 2, 2, z0 + CU / 2), CU * 0.72 + 6); const G = (c.group = new THREE.Group()); G.matrixAutoUpdate = false; c.slot = this.slot(); c.meshes = {};
    const add = (k, g, mat, o = {}) => { const q = new THREE.Mesh(g, mat); q.matrixAutoUpdate = false; q.frustumCulled = false; q.renderOrder = o.order ?? 0; q.castShadow = !!o.dep; if (o.dep) q.customDepthMaterial = o.dep; G.add(q); c.meshes[k] = q; return q; };
    this.uni = this.uniform(m); yield* this.tops(m); if (this.T.m) add('top', this.T.geo(c.sphere), c.slot.ground, { order: 2, dep: this.dTop }); yield;
    yield* this.sides(m); if (this.R.m) add('rim', this.R.geo(c.sphere, { up: 1, uv: 1 }), this.mRim, { order: 3 }); if (this.C.m) add('cliff', this.C.geo(c.sphere), this.mCliff, { order: 1, dep: this.dSide }); yield;
    let wet = false; for (let j = I0; j < I1 && !wet; j++) for (let i = I0; i < I1; i++) if (m.lv[j * CW + i] === WATER) { wet = true; break; } if (wet) add('water', sea(x0, z0, c.sphere), c.slot.water, { order: 4 });
    for (const r of m.ramps) if (r.own) this.stair(m, { ramps: [r], decks: [] }, (r.x + r.w / 2), (r.z + r.h / 2), add, c); for (const d of m.decks) if (d.own) this.stair(m, { ramps: [], decks: [d] }, d.x + d.w / 2, d.z + d.h / 2, add, c); yield;
    yield* this.props(m, c, add); this.maps(m, c); yield; yield* this.grass(m, c, add);
  }
  // The only region here, or -1 when a border may run through the chunk.
  uniform(m) { const W = this.world; let b = -1; for (let j = -1; j <= 7; j++) for (let i = -1; i <= 7; i++) { const x = m.ox + i * 4, z = m.oz + j * 4; let t = 0, tv = -1, s = -1; for (let q = 0; q < 6; q++) { const v = W.at(W.W, x, z, q, 8); if (v > tv) { s = tv; tv = v; t = q; } else if (v > s) s = v; } if (tv - s < 180 || (b >= 0 && b !== t)) return -1; b = t; } return b; }
  region(m, x, z) { return this.uni >= 0 ? this.uni : m.region(x, z); }

  /* --- the tops of all levels, and the lines where they end --- */
  *tops(m) {
    const T = this.T.reset(), ox = m.org, oz = m.orgz; this.lines = []; const seg = [];
    for (let L = 0; L <= m.maxLv; L++) {
      const F = m.F[L], up = L < m.maxLv ? m.F[L + 1] : null, y = L * LH; for (let j = I0 - 1; j <= I1 + 1; j++) for (let i = I0 - 1, o = j * CW + i, q = j * C1 + i; i <= I1 + 1; i++, o++, q++) VF[q] = (F[o] + F[o - 1] + F[o - CW] + F[o - CW - 1]) * 0.25;
      VID.fill(-1); NXT.fill(-1); PRV.fill(-1); INS.fill(0); seg.length = 0;
      const corner = (q) => { const k = q * 3; let v = VID[k]; if (v < 0) v = VID[k] = T.at(ox + (q % C1) * CELL, y, oz + ((q / C1) | 0) * CELL); return v; };
      const cut = (key, lo, hi) => { const q = key >> 1, w = key & 1, t = clamp((0.5 - lo) / (hi - lo), 0.02, 0.98); EX[key] = ox + ((q % C1) + (w ? 0 : t)) * CELL; EZ[key] = oz + (((q / C1) | 0) + (w ? t : 0)) * CELL; };
      const cell = (i, j, draw) => {
        const q = j * C1 + i, v0 = VF[q], v1 = VF[q + 1], v2 = VF[q + C1 + 1], v3 = VF[q + C1], b = (v0 > 0.5 ? 1 : 0) | (v1 > 0.5 ? 2 : 0) | (v2 > 0.5 ? 4 : 0) | (v3 > 0.5 ? 8 : 0); if (!b) return;
        if (b === 15) { if (draw) { const a = corner(q), e = corner(q + 1), f = corner(q + C1 + 1), g = corner(q + C1); T.t(a, f, e); T.t(a, g, f); } return; }
        let n = 0; if (b & 1) { PT[n] = 0; PK[n++] = q; } if ((b & 1) !== ((b >> 1) & 1)) { const k = q * 2; cut(k, v0, v1); PT[n] = b & 1 ? 1 : 2; PK[n++] = k; } if (b & 2) { PT[n] = 0; PK[n++] = q + 1; } if (((b >> 1) & 1) !== ((b >> 2) & 1)) { const k = (q + 1) * 2 + 1; cut(k, v1, v2); PT[n] = b & 2 ? 1 : 2; PK[n++] = k; }
        if (b & 4) { PT[n] = 0; PK[n++] = q + C1 + 1; } if (((b >> 2) & 1) !== ((b >> 3) & 1)) { const k = (q + C1) * 2; cut(k, v3, v2); PT[n] = b & 4 ? 1 : 2; PK[n++] = k; } if (b & 8) { PT[n] = 0; PK[n++] = q + C1; } if (((b >> 3) & 1) !== (b & 1)) { const k = q * 2 + 1; cut(k, v0, v3); PT[n] = b & 8 ? 1 : 2; PK[n++] = k; }
        if (draw) { for (let e = 0; e < n; e++) { const k = PK[e]; if (!PT[e]) PI[e] = corner(k); else { const h = (k >> 1) * 3 + 1 + (k & 1); let v = VID[h]; if (v < 0) v = VID[h] = T.at(EX[k], y, EZ[k]); PI[e] = v; } } for (let e = 1; e < n - 1; e++) T.t(PI[0], PI[e + 1], PI[e]); }
        for (let e = 0; e < n; e++) { const g = e + 1 === n ? 0 : e + 1; if (PT[e] === 1 && PT[g] === 2) { NXT[PK[e]] = PK[g]; PRV[PK[g]] = PK[e]; if (draw) { INS[PK[e]] = 1; seg.push(PK[e]); } } }
      };
      for (let j0 = I0; j0 < I1; j0 += SUB) for (let i0 = I0; i0 < I1; i0 += SUB) {
        let mn = 1, mx = 0; for (let j = 0; j <= SUB; j++) for (let i = 0; i <= SUB; i++) { const v = VF[(j0 + j) * C1 + i0 + i]; if (v < mn) mn = v; if (v > mx) mx = v; } if (mx <= 0.5) continue;
        if (mn > 0.5) { if (up) { let u = 1; for (let j = -1; j <= SUB && u > 0.6; j++) for (let i = -1; i <= SUB; i++) { const v = up[(j0 + j) * CW + i0 + i]; if (v < u) u = v; } if (u > 0.6) continue; } const q = j0 * C1 + i0, a = corner(q), e = corner(q + SUB), f = corner(q + SUB * C1 + SUB), g = corner(q + SUB * C1); T.t(a, f, e); T.t(a, g, f); continue; }
        for (let j = j0; j < j0 + SUB; j++) for (let i = i0; i < i0 + SUB; i++) cell(i, j, true); }
      for (let i = I0 - 1; i <= I1; i++) { cell(i, I0 - 1, false); cell(i, I1, false); } for (let j = I0; j < I1; j++) { cell(I0 - 1, j, false); cell(I1, j, false); } // one ring further, to see how the lines go on
      const pt = (k) => [EX[k], EZ[k], k]; for (const s of seg) { if (INS[s] !== 1) continue; let a = s; while (PRV[a] >= 0 && INS[PRV[a]] === 1 && PRV[a] !== s) a = PRV[a]; const closed = PRV[a] === s && INS[s] === 1 && a !== s, P = []; let k = a; while (k >= 0 && INS[k] === 1) { P.push(pt(k)); INS[k] = 2; k = NXT[k]; } if (!closed && k >= 0) P.push(pt(k)); if (P.length < (closed ? 4 : 2)) continue;
        const q = closed ? simplify(P, 0.035) : thin(P, 0.035), n = q.length, N = []; for (let i = 0; i < n; i++) { const e = q[i], end = !closed && (i === 0 || i === n - 1); let A = q[(i + n - 1) % n], B = q[(i + 1) % n]; if (end) { A = PRV[e[2]] >= 0 ? pt(PRV[e[2]]) : i ? A : e; B = NXT[e[2]] >= 0 ? pt(NXT[e[2]]) : i ? e : B; } const dx = B[0] - A[0], dz = B[1] - A[1], l = Math.hypot(dx, dz) || 1; N.push([dz / l, -dx / l]); } this.lines.push({ L, q, N, closed }); }
      yield; }
  }
  // Rims and cliffs along those lines.
  *sides(m) {
    const R = this.R.reset(), C = this.C.reset(); let cnt = 0; for (const { L, q, N, closed } of this.lines) {
      const n = q.length, y1 = L * LH, y0 = L === 0 ? PAGE_Y : (L - 1) * LH, sh = L === 0 ? 2 : 4, off = (P, k) => (k >= sh ? 0 : (sh - 1 - k) * 0.085 + (k === sh - 1 ? 0 : noise2(P[0] * 0.7 + k * 9.1, P[1] * 0.7, 40 + k) * 0.13)); let len = 0;
      for (let i = 0; i < (closed ? n : n - 1); i++) {
        const j = (i + 1) % n, A = q[i], B = q[j], na = N[i], nb = N[j], d = Math.hypot(B[0] - A[0], B[1] - A[1]), bio = this.region(m, (A[0] + B[0]) / 2 / TILE - na[0] * 0.15, (A[1] + B[1]) / 2 / TILE - na[1] * 0.15);
        { const y = y1 + 0.012, v = (P, w, o, u, t) => { const a = R.v(P[0] + w[0] * o, y, P[1] + w[1] * o, 0, 1, 0, 0, 0, 0, bio, L + 0.4); R.uv[a * 2] = u; R.uv[a * 2 + 1] = t; return a; }, a0 = v(A, na, 0.05, len, 0), a1 = v(A, na, -0.3, len, 1), b0 = v(B, nb, 0.05, len + d, 0), b1 = v(B, nb, -0.3, len + d, 1); R.t(a0, b0, a1); R.t(b0, b1, a1); } len += d;
        if (na[1] < -0.72 && nb[1] < -0.72) continue; const oA = [], oB = []; for (let k = 0; k <= sh; k++) { oA.push(off(A, k)); oB.push(off(B, k)); }
        for (let k = 0; k < sh; k++) {
          const ya = lerp(y0, y1, k / sh), yb = lerp(y0, y1, (k + 1) / sh), t0 = k / sh, t1 = (k + 1) / sh, g = (k + (L & 1)) / 127.5, v = (P, w, o, y, t, lip, up) => C.v(P[0] + w[0] * o, y, P[1] + w[1] * o, up ? 0 : w[0], up ? 1 : 0.05, up ? 0 : w[1], t, g, lip, bio, L);
          const a0 = v(A, na, oA[k], ya, t0, 0), a1 = v(A, na, oA[k], yb, t1, 0), b0 = v(B, nb, oB[k], ya, t0, 0), b1 = v(B, nb, oB[k], yb, t1, 0); C.t(a0, a1, b0); C.t(b0, a1, b1);
          if (k < sh - 1) { const c0 = v(A, na, oA[k], yb, t1, 1, 1), c1 = v(A, na, Math.min(oA[k], oA[k + 1] - 0.02), yb, t1, 0, 1), d0 = v(B, nb, oB[k], yb, t1, 1, 1), d1 = v(B, nb, Math.min(oB[k], oB[k + 1] - 0.02), yb, t1, 0, 1); C.t(c0, c1, d0); C.t(d0, c1, d1); } }
        if (++cnt % 90 === 0) yield; } }
  }
  stair(m, o, x, z, add, c) { const b = new Buf(), P = []; buildStairs({ ...o, props: P, seed: (x * 31 + z * 17) | 0 }, TH[m.region(x, z)], { at: () => b }); for (const p of P) m.props.push({ tint: undefined, ...p }); const g = b.geo(); g.boundingSphere = c.sphere; add('step' + c.group.children.length, g, this.mStep, { dep: this.dSide }); }

  /* --- everything that stands on the ground, in one mesh --- */
  *props(m, c, add) {
    let nv = 0, ni = 0; const L = m.props; for (const p of L) { p.shade ??= (COL[p.name]?.shade || 0) * p.s; const q = model(p.name); nv += q.n; ni += q.i.length; } c.cols = []; c.nodes = []; if (!nv) return;
    const P = new Float32Array(nv * 3), N = new Int8Array(nv * 4), C = new Uint8Array(nv * 4), B = new Float32Array(nv * 3), A = new Uint8Array(nv * 4), I = nv > 65535 ? new Uint32Array(ni) : new Uint16Array(ni); let vo = 0, io = 0, work = 0;
    for (const p of L) {
      const q = model(p.name), y = p.y ?? Math.max(PAGE_Y, m.heightAt(p.x, p.z)), sn = Math.sin(p.r), cs = Math.cos(p.r), sx = p.s * (p.sx ?? 1), sy = p.s * (p.sy ?? 1), t = p.tint, b = this.region(m, p.x / TILE, p.z / TILE), fa = FOL[b][0], fb = FOL[b][1], big = (noiseAt(p.x * 0.013, p.z * 0.013, 0) - 0.5) * 2.2, snow = b === 3 && !p.dry, { p: gp, nr: gn, c: gc, gain, k0, mo, l: gl } = q, sto = q.rock && !t ? STONE[b] : null, [ms, m0, m1, m2] = MOSS[b]; if (gl) { A.set(gl, vo * 4); const ang = Math.round((((p.r % 6.283185) + 6.283185) % 6.283185) * 40.7436654) & 255; for (let i = 0, o = vo * 4; i < q.n; i++, o += 4) if ((A[o + 1] & 31) < CARD) A[o] = ang; }
      for (let i = 0; i < q.n; i++) {
        const x = gp[i * 3] * sx, yy = gp[i * 3 + 1] * sy, z = gp[i * 3 + 2] * sx, o = (vo + i) * 3, u = (vo + i) * 4, nx = gn[i * 3], ny = gn[i * 3 + 1], nz = gn[i * 3 + 2]; P[o] = p.x + x * cs + z * sn; P[o + 1] = y + yy; P[o + 2] = p.z - x * sn + z * cs; N[u] = nx * cs + nz * sn; N[u + 1] = ny; N[u + 2] = -nx * sn + nz * cs; B[o] = p.x; B[o + 1] = y; B[o + 2] = p.z; const g = gain[i], f = gc[i * 4 + 3]; let r0 = gc[i * 4], r1 = gc[i * 4 + 1], r2 = gc[i * 4 + 2];
        if (g) { const k = clamp(k0[i] + big); r0 = sr((fa[0] + (fb[0] - fa[0]) * k) * g); r1 = sr((fa[1] + (fb[1] - fa[1]) * k) * g); r2 = sr((fa[2] + (fb[2] - fa[2]) * k) * g); } if (t) { r0 *= t[0]; r1 *= t[1]; r2 *= t[2]; } else if (sto && f < 100) { r0 *= sto[0]; r1 *= sto[1]; r2 *= sto[2]; }
        if (mo && mo[i]) { const w = min1(mo[i] * ms), l = 0.72 + 0.5 * min1((r0 + r1 + r2) / 480) + big * 0.05; r0 += (m0 * l - r0) * w; r1 += (m1 * l - r1) * w; r2 += (m2 * l - r2) * w; }
        if (snow && f < 230) { let s = (ny / 127 + (noiseAt(P[o] * 0.09, P[o + 2] * 0.09, 0) - 0.5) * 0.6 - 0.25) / 0.45; if (s > 0) { s = s > 1 ? 1 : s * s * (3 - 2 * s); r0 = sr(LIN[r0 > 255 ? 255 : r0 | 0] * (1 - s) + 0.86 * s); r1 = sr(LIN[r1 > 255 ? 255 : r1 | 0] * (1 - s) + 0.91 * s); r2 = sr(LIN[r2 > 255 ? 255 : r2 | 0] * (1 - s) + s); } }
        C[u] = r0 > 255 ? 255 : r0; C[u + 1] = r1 > 255 ? 255 : r1; C[u + 2] = r2 > 255 ? 255 : r2; C[u + 3] = f; }
      const gi = q.i; for (let i = 0; i < gi.length; i++) I[io + i] = gi[i] + vo; const k = colliderFor(p, y); if (k) c.cols.push(k); if (p.id !== undefined || p.pid !== undefined) { const nd = { id: p.id ?? p.pid, name: p.name, x: p.x, z: p.z, y, s: p.s, r: p.r, v0: vo, vn: q.n, col: k, b }; if (k) k.node = nd; c.nodes.push(nd); }
      vo += q.n; io += gi.length; work += q.n; if (work > 3500) { work = 0; yield; } }
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 4, true)); g.setAttribute('acol', new THREE.BufferAttribute(C, 4, true)); g.setAttribute('abase', new THREE.BufferAttribute(B, 3)); g.setAttribute('aloc', new THREE.BufferAttribute(A, 4, false)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.boundingSphere = c.sphere; add('props', g, this.mProp, { dep: this.dProp }); c.tris = ni / 3;
  }
  // Contact shade under props, then the two textures the ground reads.
  maps(m, c) {
    const s = c.slot, a = s.a.d, b = s.b.d, ao = m.ao, e = (v) => (v <= -4 ? 0 : v >= 4 ? 255 : (v / 8 + 0.5) * 255 + 0.5); for (const p of m.props) shade(m, ao, p); for (const p of m.ghosts) shade(m, ao, p);
    for (let k = 0, o = 0; k < CN; k++, o += 4) { a[o] = e(m.pathF[k]); a[o + 1] = e(m.inkF[k]); a[o + 2] = ao[k] >= 1.5 ? 255 : ao[k] * 170; a[o + 3] = e(m.stoneF[k]); const h = m.shore[k]; b[o] = h <= 0 ? 0 : h >= 4 ? 255 : h * 63.75; b[o + 1] = 0; b[o + 3] = 255; } s.a.t.needsUpdate = s.b.t.needsUpdate = true; s.rect.value.set(CW * CELL, CW * CELL, m.org, m.orgz);
    // a small picture for the map in the corner, one pixel per unit
    const M = (c.mini = new Uint8ClampedArray(CU * CU * 4)); for (let j = 0; j < CU; j++) for (let i = 0; i < CU; i++) { const k = (I0 + j * 2) * CW + I0 + i * 2, l = m.clv[k], o = (j * CU + i) * 4; let q; if (m.deck[k]) q = [150, 108, 70]; else if (l < 0) { const h = clamp(m.shore[k] / 3); q = [118 - 62 * h, 188 - 50 * h, 214 - 26 * h]; } else { q = MINI[this.region(m, m.tx + (I0 + i * 2 + 1) / SUB, m.tz + (I0 + j * 2 + 1) / SUB)]; const f = 0.86 + l * 0.12; q = [q[0] * f, q[1] * f, q[2] * f]; if (m.ao[k] < 0.55 && m.maxLv > l) q = [q[0] * 0.72, q[1] * 0.72, q[2] * 0.76]; if (m.stoneF[k] > 0) q = [178, 170, 164]; else if (m.pathF[k] > 0) q = [222, 192, 144]; if (m.rampId[k]) q = [236, 206, 150]; if (m.inkF[k] > 0) q = [44, 32, 74]; } M[o] = q[0]; M[o + 1] = q[1]; M[o + 2] = q[2]; M[o + 3] = 255; }
  }

  /* --- grass --- */
  *grass(m, c, add) {
    OCC.fill(0); for (const k of c.cols) { const R = (k.r ?? Math.hypot(k.hx, k.hz)) * 0.92; m.each((k.x - R) / TILE, (k.z - R) / TILE, (k.x + R) / TILE, (k.z + R) / TILE, (q, x, z) => { if (k.r ? (x * TILE - k.x) ** 2 + (z * TILE - k.z) ** 2 < R * R : Math.abs((x * TILE - k.x) * k.cs - (z * TILE - k.z) * k.sn) < k.hx + 0.1 && Math.abs((x * TILE - k.x) * k.sn + (z * TILE - k.z) * k.cs) < k.hz + 0.1) OCC[q] = 1; }); }
    const r = m.r, sp = 0.6, x0 = m.ox * TILE, z0 = m.oz * TILE, half = [[], []], hb = [[], []], s = this.world.seed; let row = 0;
    for (let z = 0.3; z < CU; z += sp) { let cl = 0; for (let x = 0.3; x < CU; x += sp, cl++) {
        const px = x0 + x + (r() - 0.5) * 0.48, pz = z0 + z + (r() - 0.5) * 0.48, k = Math.floor((pz - m.orgz) / CELL) * CW + Math.floor((px - m.org) / CELL), l = m.clv[k]; if (l < 0 || m.rampId[k] || m.deck[k] || m.pathF[k] > -0.35 || m.stoneF[k] > -0.3 || m.inkF[k] > -0.25 || m.dry[k] < 0.35 || m.ao[k] < 0.3 || OCC[k]) continue;
        const b = this.region(m, px / TILE, pz / TILE), g = TH[b].grass; if (!g) continue; const patch = noise2(px * 0.13, pz * 0.13, s) * 0.62 + noise2(px * 0.5, pz * 0.5, s + 9) * 0.38, sq = sp / (g.space ?? 0.66); if (r() > (g.d ?? 0.75) * sq * sq * clamp((patch - 0.24) * 2.4, 0.06, 1)) continue;
        const h = (row + cl) & 1; half[h].push(px, l * LH, pz, r() * 6.283); hb[h].push((0.34 + patch * 0.42) * (0.8 + r() * 0.45) * (g.h ?? 1), l + r() * 0.98 + b * 8); } if (++row % 14 === 0) yield; }
    const n = (hb[0].length + hb[1].length) / 2; c.tufts = n; if (!n) return; const A = new Float32Array(n * 4), B = new Float32Array(n * 2); A.set(half[0]); A.set(half[1], half[0].length); B.set(hb[0]); B.set(hb[1], hb[0].length);
    const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', this.tuft.p); g.setAttribute('normal', this.tuft.n); g.setIndex(this.tuft.i); g.setAttribute('ia', new THREE.InstancedBufferAttribute(A, 4)); g.setAttribute('ib', new THREE.InstancedBufferAttribute(B, 2)); c.half = hb[0].length / 2; g.instanceCount = this.thin < 1 ? c.half : n; g.boundingSphere = c.sphere; add('grass', g, this.mGrass, { order: 3 });
  }
  free(c) { for (const k in c.meshes) { const g = c.meshes[k].geometry; if (k === 'grass') { g.deleteAttribute('position'); g.deleteAttribute('normal'); g.setIndex(null); } g.dispose(); } if (c.slot) this.pool.push(c.slot); c.slot = null; }
  dispose() { for (const s of this.pool) { s.a.t.dispose(); s.b.t.dispose(); s.ground.dispose(); s.water.dispose(); } for (const m of [this.mRim, this.mCliff, this.mStep, this.mProp, this.dTop, this.dSide, this.dProp, this.mGrass]) m.dispose(); this.bioA.dispose(); this.bioB.dispose(); }
}
const MINI = [[120, 164, 88], [76, 124, 80], [126, 130, 108], [222, 230, 236], [154, 128, 92], [180, 170, 158]];
function shade(m, ao, p) { const r = p.shade; if (!r) return; m.each(p.x / TILE - r, p.z / TILE - r, p.x / TILE + r, p.z / TILE + r, (k, x, z) => { const d = (Math.hypot(x * TILE - p.x, z * TILE - p.z) / (r * TILE)) * 1.4 + 0.12; if (d < ao[k]) ao[k] = d; }); }
// Ramer-Douglas-Peucker for an open line with fixed ends.
function thin(p, tol) { const n = p.length; if (n < 4) return p; const keep = new Uint8Array(n); keep[0] = keep[n - 1] = 1; const st = [[0, n - 1]]; while (st.length) { const [a, b] = st.pop(); let m = 0, mi = -1; const ax = p[a][0], az = p[a][1], dx = p[b][0] - ax, dz = p[b][1] - az, l = Math.hypot(dx, dz) || 1; for (let i = a + 1; i < b; i++) { const d = Math.abs((p[i][0] - ax) * dz - (p[i][1] - az) * dx) / l; if (d > m) { m = d; mi = i; } } if (m > tol || (l > 2.4 && b - a > 3)) { if (mi < 0) mi = (a + b) >> 1; keep[mi] = 1; st.push([a, mi], [mi, b]); } } return p.filter((_, i) => keep[i]); }
function sea(x0, z0, sphere) { const n = 6, p = [], ix = []; for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) p.push(x0 + (CU * i) / n, WATER_Y, z0 + (CU * j) / n); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; ix.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.boundingSphere = sphere; return g; }
function tuft() { const bl = 6, pos = [], nor = [], idx = []; for (let b = 0; b < bl; b++) { const a = (b / bl) * 6.283 + 0.4, ro = 0.07 + 0.08 * (b % 3), w = 0.075, h = 0.75 + (0.25 * ((b * 7) % 5)) / 4, lean = 0.16 + (0.12 * ((b * 5) % 4)) / 3, cx = Math.cos(a) * ro, cz = Math.sin(a) * ro, tx = Math.cos(a + 1.57) * w, tz = Math.sin(a + 1.57) * w * 0.4, o = pos.length / 3; pos.push(cx - tx, 0, cz - tz, cx + tx, 0, cz + tz, cx + Math.cos(a) * lean, h, cz + Math.sin(a) * lean); for (let q = 0; q < 3; q++) nor.push(Math.cos(a), 1, 0); idx.push(o, o + 1, o + 2); } return { p: new THREE.Float32BufferAttribute(pos, 3), n: new THREE.Float32BufferAttribute(nor, 3), i: new THREE.Uint16BufferAttribute(idx, 1) }; }
