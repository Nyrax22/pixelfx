// The shapes of building blocks: boxes with soft edges, turned posts and fences, panels with rounded corners and roofs
// with worn ridges. An edge is round only where it is free; where blocks touch, their faces run on without a seam.
import * as THREE from 'three';
import { SH } from '../data/blocks.js';
import { FACE } from '../gfx/blocks.js';
import { ROOF_K, ROOF_MAX, FLOOR_H } from './voxel.js';

const { slab: SLAB, wall: WALL, window: WINDOW, door: DOOR, floor: FLOOR, fence: FENCE, pillar: PILLAR } = SH;
// Sides of a box: 0 east, 1 west, 2 up, 3 down, 4 south, 5 north; a bit for each.
export const E = 1, Wt = 2, T = 4, B = 8, S = 16, N = 32, DIR = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
export const DOOR_H = 2.7, LIFT = 0.7; // a door is higher than its square, what stands on it begins later
const PALE = /^(pl_white|pl_cream|pl_clay|pl_ochre|pl_earth|brick_w|marble|marble_b|snow|ice|w_white|w_lgrey|w_beige|log_birch|bare_birch|plank_birch|bare_oak|plank_oak|diorite|diorite_p|lime|lime_b|lime_p|sandst|sandst_b|sandst_p|tile_w|timber|timber_m|timber_e|screen|hay|sand)$/;
export const trimOf = (M) => (PALE.test(M.side) ? 'bare_pine' : 'bare_birch');

/* ---------- how soft each material is ---------- */
const SOFT = { path: 0.36, clay: 0.36, ice: 0.26, hay: 0.4, cobble: 0.3, cobble_m: 0.32, stone: 0.3, flag: 0.24, granite: 0.28, diorite: 0.28, andesite: 0.28, slate: 0.24, basalt: 0.22, lime: 0.28, sandst: 0.28, sandst_r: 0.28, mudbrick: 0.26, wattle: 0.24, bamboo: 0.28, thatch: 0.36, screen: 0.12, crate: 0.13, books: 0.13, iron: 0.13, iron_d: 0.13, brass: 0.15, copper: 0.15, copper_g: 0.15 }, BY = { nature: 0.44, wood: 0.18, stone: 0.19, brick: 0.2, roof: 0.2, cloth: 0.36, light: 0.2, metal: 0.15 };
export const softOf = (M) => (M.see ? 0.12 : SOFT[M.id] ?? (/^(log|bare)_/.test(M.id) ? 0.3 : BY[M.g]));
// How uneven its edges are.
const EVEN = /_p$|_b$|_t$|_s$|^sbrick|^flag|^marble|^ice|^clay/; export const roughOf = (M) => (M.g === 'nature' ? (EVEN.test(M.id) ? 0.02 : 0.055) : M.g === 'stone' && !EVEN.test(M.id) ? 0.035 : M.id === 'thatch' || M.id === 'wattle' || M.id === 'mudbrick' ? 0.03 : 0);

/* ---------- shapes as boxes: [x0, y0, z0, x1, y1, z1, sides left out, side face, top face, kind, sides whose edges stay sharp] ---------- */
// m: arms (1 north, 2 east, 4 south, 8 west), j: arms that meet a neighbour, y0: where it begins.
const swap = (b) => { const f = (k) => (k & (T | B)) | (k & E ? S : 0) | (k & Wt ? N : 0) | (k & S ? E : 0) | (k & N ? Wt : 0); return [b[2], b[1], b[0], b[5], b[4], b[3], f(b[6]), b[7], b[8], b[9], f(b[10] || 0)]; }; // west-east becomes north-south
export function boxesOf(s, m, j, M, y0 = 0) {
  const f = M.side, t = M.top, o = [], see = M.see ? 3 : M.lit ? 1 : 0; let ew = null; // ew: boxes laid out from west to east
  if (s === SLAB) return [[0, 0, 0, 2, 1, 2, 0, f, t, see]];
  if (s === FLOOR) return [[0, 0, 0, 2, FLOOR_H, 2, 0, f, t, see || 4]];
  if (s === PILLAR) return [[0.64, 0, 0.64, 1.36, 2, 1.36, 0, f, t, see], [0.5, 0, 0.5, 1.5, 0.24, 1.5, 0, f, t, see], [0.5, 1.76, 0.5, 1.5, 2, 1.5, 0, f, t, see]];
  if (s === WALL) { const a = 0.8, b = 1.2; if (m === 10) return [[0, y0, a, 2, 2, b, (j & 2 ? E : 0) | (j & 8 ? Wt : 0), f, t, see]]; if (m === 5) return [[a, y0, 0, b, 2, 2, (j & 4 ? S : 0) | (j & 1 ? N : 0), f, t, see]]; o.push([a, y0, a, b, 2, b, (m & 2 ? E : 0) | (m & 8 ? Wt : 0) | (m & 4 ? S : 0) | (m & 1 ? N : 0), f, t, see]); if (m & 1) o.push([a, y0, 0, b, 2, a, S | (j & 1 ? N : 0), f, t, see]); if (m & 2) o.push([b, y0, a, 2, 2, b, Wt | (j & 2 ? E : 0), f, t, see]); if (m & 4) o.push([a, y0, b, b, 2, 2, N | (j & 4 ? S : 0), f, t, see]); if (m & 8) o.push([0, y0, a, a, 2, b, E | (j & 8 ? Wt : 0), f, t, see]); return o; }
  if (s === FENCE) { const arm = (x0, x1) => [[x0, 0.34, 0.93, x1, 0.48, 1.07, E | Wt, f, f, see], [x0, 0.8, 0.93, x1, 0.94, 1.07, E | Wt, f, f, see]], w = arm(0, 0.9), e = arm(1.1, 2); if (m & 8) o.push(...w); if (m & 2) o.push(...e); if (m & 1) o.push(...w.map(swap)); if (m & 4) o.push(...e.map(swap)); return o; }
  const tr = trimOf(M), wx = m === 5, je = j & (wx ? 4 : 2) ? E : 0, jw = j & (wx ? 1 : 8) ? Wt : 0;
  if (s === WINDOW) { const lo = y0 ? 0.95 : 0.55, a = 0.8, b = 1.2, p = 0.7, q = 1.3; ew = [[0, y0, a, 2, lo, b, je | jw, f, t, see, T], [0, 1.62, a, 2, 2, b, je | jw, f, t, see, B], [0, lo, a, 0.36, 1.62, b, jw | T | B, f, t, see, E], [1.64, lo, a, 2, 1.62, b, je | T | B, f, t, see, Wt], [0.22, lo - 0.12, p - 0.03, 1.78, lo + 0.04, q + 0.03, 0, tr, tr, 4], [0.24, 1.54, p, 1.76, 1.68, q, 0, tr, tr, 4], [0.24, lo + 0.04, p, 0.38, 1.54, q, T | B, tr, tr, 4], [1.62, lo + 0.04, p, 1.76, 1.54, q, T | B, tr, tr, 4], [0.95, lo + 0.04, 0.93, 1.05, 1.54, 1.07, T | B, tr, tr, 4], [0.38, 1.05 + (lo - 0.55) / 2, 0.93, 1.62, 1.14 + (lo - 0.55) / 2, 1.07, E | Wt, tr, tr, 4], [0.38, lo + 0.04, 0.99, 1.62, 1.54, 1.01, E | Wt | T | B, 'glass', 'glass', 2, 63]]; }
  if (s === DOOR) { const a = 0.74, b = 1.26; ew = [[0, 0, a, 0.22, DOOR_H, b, 0, f, t, see, jw], [1.78, 0, a, 2, DOOR_H, b, 0, f, t, see, je], [0.22, DOOR_H - 0.2, a, 1.78, DOOR_H, b, E | Wt, f, t, see], [0.22, 0, 0.86, 1.78, 0.05, 1.14, B, 'bare_pine', 'bare_pine', 4]]; }
  if (ew) return wx ? ew.map(swap) : ew; return [[0, y0, 0, 2, 2, 2, 0, f, t, see]];
}
// A door leaf, hung on its left side, facing south.
export const leafBoxes = (M) => { const own = M.g !== 'wood' && !M.see, f = own ? M.side : 'door', w = 1.56, h = DOOR_H - 0.24; const o = [[0, 0.04, -0.05, w, h, 0.05, 0, f, own ? M.top : 'bare_pine', 4]]; if (own) for (const [x0, y0, x1, y1] of [[0, 0.04, 0.16, h], [w - 0.16, 0.04, w, h], [0.16, 0.04, w - 0.16, 0.26], [0.16, h - 0.16, w - 0.16, h], [0.16, 1.2, w - 0.16, 1.32]]) o.push([x0, y0, -0.08, x1, y1, 0.08, 0, 'bare_pine', 'bare_pine', 4]); o.push([w - 0.3, 1.08, -0.13, w - 0.18, 1.2, 0.13, 0, 'brass', 'brass', 4]); return o; };

/* ---------- growing arrays ---------- */
class Grow {
  constructor() { this.cap = 4096; this.alloc(); this.reset(); }
  alloc() { const c = this.cap, old = this.p && [this.p, this.n, this.u, this.d, this.e]; this.p = new Float32Array(c * 3); this.n = new Int8Array(c * 4); this.u = new Float32Array(c * 2); this.d = new Uint8Array(c * 4); this.e = new Uint8Array(c * 4); if (old) { this.p.set(old[0]); this.n.set(old[1]); this.u.set(old[2]); this.d.set(old[3]); this.e.set(old[4]); } }
  reset() { this.v = 0; this.ix = []; this.X = this.Y = this.Z = 0; }
  // Everything that follows belongs to the block with its corner at (X, Y, Z).
  at(X, Y, Z) { this.X = X; this.Y = Y; this.Z = Z; }
  vert(x, y, z, nx, ny, nz, u, v, lay, ao, kind, tone, wear = 0) {
    if (this.v >= this.cap) { this.cap *= 2; this.alloc(); } const i = this.v++, a = i * 3, b = i * 4, q = (t) => (t < 0 ? 0 : t > 2 ? 255 : Math.round(t * 127.5)); this.p[a] = x; this.p[a + 1] = y; this.p[a + 2] = z; this.n[b] = Math.round(nx * 127); this.n[b + 1] = Math.round(ny * 127); this.n[b + 2] = Math.round(nz * 127); this.u[i * 2] = u; this.u[i * 2 + 1] = v; this.d[b] = lay; this.d[b + 1] = ao; this.d[b + 2] = kind; this.d[b + 3] = tone; this.e[b] = Math.round(wear * 255); this.e[b + 1] = q(x - this.X); this.e[b + 2] = q(y - this.Y); this.e[b + 3] = q(z - this.Z); return i; }
  quad(a, b, c, d) { this.ix.push(a, b, c, a, c, d); }
  geo() { const g = new THREE.BufferGeometry(), v = this.v, A = (a, n, norm) => new THREE.BufferAttribute(a.slice(0, v * n), n, norm); g.setAttribute('position', A(this.p, 3)); g.setAttribute('normal', A(this.n, 4, true)); g.setAttribute('uv', A(this.u, 2)); g.setAttribute('dat', A(this.d, 4)); g.setAttribute('edg', A(this.e, 4, true)); g.setIndex(v > 65535 ? new THREE.Uint32BufferAttribute(this.ix, 1) : new THREE.Uint16BufferAttribute(this.ix, 1)); return g; }
}
export const BUF = new Grow();

/* ---------- unevenness that is the same wherever two blocks share a corner ---------- */
const h3 = (x, y, z) => { let h = Math.imul(x, 374761393) ^ Math.imul(y, 668265263) ^ Math.imul(z, 1274126177); h = Math.imul(h ^ (h >>> 13), 1103515245); return ((h ^ (h >>> 16)) & 1023) / 1023; };
export function wob(x, y, z) { const i = Math.floor(x), j = Math.floor(y), k = Math.floor(z), f = x - i, g = y - j, h = z - k, a = f * f * (3 - 2 * f), b = g * g * (3 - 2 * g), c = h * h * (3 - 2 * h), L = (p, q, t) => p + (q - p) * t; return L(L(L(h3(i, j, k), h3(i + 1, j, k), a), L(h3(i, j + 1, k), h3(i + 1, j + 1, k), a), b), L(L(h3(i, j, k + 1), h3(i + 1, j, k + 1), a), L(h3(i, j + 1, k + 1), h3(i + 1, j + 1, k + 1), a), b), c) * 2 - 1; }

/* ---------- a box with soft edges ---------- */
const AX = [0, 0, 1, 1, 2, 2], UA = [2, 2, 0, 0, 0, 0], VA = [1, 1, 2, 2, 1, 1], US = [-1, 1, 1, 1, 1, -1], VS = [1, 1, -1, 1, 1, 1], K1 = 1 - Math.tan(Math.PI / 8);
const LINES = [[], [], []], P = [0, 0, 0], Q = [0, 0, 0], NN = [0, 0, 0], D = [0, 0, 0], NEAR = [0, 0, 0], TT = [0, 0, 0], SH4 = [255, 255, 255, 255], ID = new Int32Array(256), FULL = 255;
// R[i * 6 + j]: 1 if the edge between the sides i and j is round. draw: bits of the sides drawn. o: { face, top, bot, kind, tone, shade(x, y, z, side), rough, fine }
export const ROUND = new Uint8Array(36);
export function soft(b, X, Y, Z, draw, R, r, o) {
  const lo0 = b[0], lo1 = b[1], lo2 = b[2], hi0 = b[3], hi1 = b[4], hi2 = b[5], small = Math.min(hi0 - lo0, hi1 - lo1, hi2 - lo2), flat = small < 0.17 || r < 0.02; r = Math.min(r, small * 0.46); const lo = [lo0, lo1, lo2], hi = [hi0, hi1, hi2], act = [0, 0, 0, 0, 0, 0], side = FACE[o.face], top = FACE[o.top], bot = FACE[o.bot ?? o.face], fine = o.fine && r > 0.3, rough = o.rough || 0; for (let i = 0; i < 6; i++) for (let j = 0; j < 6; j++) if (R[i * 6 + j]) act[i] = 1;
  for (let k = 0; k < 3; k++) { const l = LINES[k]; l.length = 0; l.push(lo[k]); if (!flat) { if (act[2 * k + 1]) { if (fine) l.push(lo[k] + r * K1); l.push(lo[k] + r); } if (rough && hi[k] - lo[k] > 1.5) l.push((lo[k] + hi[k]) / 2); if (act[2 * k]) { l.push(hi[k] - r); if (fine) l.push(hi[k] - r * K1); } } l.push(hi[k]); }
  for (let i = 0; i < 6; i++) {
    if (!(draw & (1 << i))) continue; const a = AX[i], u = UA[i], v = VA[i], up = i === 2 || i === 3, lu = LINES[u], lv = LINES[v], nu = lu.length, nv = lv.length, du = US[i] > 0, dv = VS[i] > 0, lay = i === 2 ? top : i === 3 ? bot : side, d = DIR[i]; P[a] = i & 1 ? lo[a] : hi[a];
    if (o.shade) for (let c = 0; c < 4; c++) { P[u] = (c === 1 || c === 2) === du ? hi[u] : lo[u]; P[v] = c > 1 === dv ? hi[v] : lo[v]; SH4[c] = o.shade(X + P[0], Y + P[1], Z + P[2], i); } else SH4.fill(FULL);
    for (let jv = 0; jv < nv; jv++) for (let ju = 0; ju < nu; ju++) {
      P[u] = lu[du ? ju : nu - 1 - ju]; P[v] = lv[dv ? jv : nv - 1 - jv]; NN[0] = d[0]; NN[1] = d[1]; NN[2] = d[2]; Q[0] = P[0]; Q[1] = P[1]; Q[2] = P[2]; let wear = 0;
      if (flat) { // too thin to be cut round: only the light goes round its edges
        for (const [k, s] of [[u, P[u] === hi[u] ? 2 * u : 2 * u + 1], [v, P[v] === hi[v] ? 2 * v : 2 * v + 1]]) if (R[i * 6 + s]) { NN[k] = (s & 1 ? -1 : 1) * 0.62; wear = 0.4; } const l = Math.hypot(NN[0], NN[1], NN[2]); NN[0] /= l; NN[1] /= l; NN[2] /= l;
      } else {
        for (let k = 0; k < 3; k++) { if (act[2 * k] && P[k] > hi[k] - r - 1e-6) { NEAR[k] = 2 * k; TT[k] = (P[k] - hi[k] + r) / r; } else if (act[2 * k + 1] && P[k] < lo[k] + r + 1e-6) { NEAR[k] = 2 * k + 1; TT[k] = (lo[k] + r - P[k]) / r; } else { NEAR[k] = -1; TT[k] = 0; } }
        const rd = (p, q) => NEAR[p] >= 0 && NEAR[q] >= 0 && R[NEAR[p] * 6 + NEAR[q]] === 1, r01 = rd(0, 1), r12 = rd(1, 2), r02 = rd(0, 2);
        if (r01 || r12 || r02) {
          const t0 = TT[0], t1 = TT[1], t2 = TT[2]; let q0 = t0, q1 = t1, q2 = t2, dn = 0; D[0] = D[1] = D[2] = 0;
          if (r01 && r12 && r02) { const l = Math.hypot(t0, t1, t2); q0 = t0 / l; q1 = t1 / l; q2 = t2 / l; D[0] = q0; D[1] = q1; D[2] = q2; dn = 1; NN[0] = q0; NN[1] = q1; NN[2] = q2; for (let k = 0; k < 3; k++) if (NEAR[k] & 1) NN[k] = -NN[k]; }
          else {
            let best = 9; const pair = (p, q) => { const tp = TT[p], tq = TT[q], m = Math.max(tp, tq); if (m <= 0) return; const l = Math.hypot(tp, tq), f = m / l, ap = tp * f, aq = tq * f; if (p === 0) q0 = Math.min(q0, ap); else q1 = Math.min(q1, ap); if (q === 1) q1 = Math.min(q1, aq); else q2 = Math.min(q2, aq); if (m > 0.999) { D[p] += tp / l; D[q] += tq / l; dn = 1; } if (p === a || q === a) { const ta = (p === a ? tp : tq) / l; if (ta < best - 1e-4) { best = ta; NN[0] = NN[1] = NN[2] = 0; } if (ta < best + 1e-4) { best = ta; NN[p] += ((NEAR[p] & 1 ? -1 : 1) * tp) / l; NN[q] += ((NEAR[q] & 1 ? -1 : 1) * tq) / l; } } };
            if (r01) pair(0, 1); if (r12) pair(1, 2); if (r02) pair(0, 2); const l = Math.hypot(NN[0], NN[1], NN[2]) || 1; NN[0] /= l; NN[1] /= l; NN[2] /= l;
          }
          Q[0] = NEAR[0] < 0 ? P[0] : NEAR[0] & 1 ? lo0 + r - r * q0 : hi0 - r + r * q0; Q[1] = NEAR[1] < 0 ? P[1] : NEAR[1] & 1 ? lo1 + r - r * q1 : hi1 - r + r * q1; Q[2] = NEAR[2] < 0 ? P[2] : NEAR[2] & 1 ? lo2 + r - r * q2 : hi2 - r + r * q2;
          wear = 1 - NN[a] * (i & 1 ? -1 : 1); wear = Math.min(1, wear * 3.4);
          if (rough && dn) { const w = rough * wob((X + P[0]) * 0.93 + 0.37, (Y + P[1]) * 0.93 + 0.71, (Z + P[2]) * 0.93 + 0.19), l = Math.hypot(D[0], D[1], D[2]) || 1; for (let k = 0; k < 3; k++) if (NEAR[k] >= 0) Q[k] += ((NEAR[k] & 1 ? -1 : 1) * D[k] * w) / l; }
        }
      }
      const fu = (P[u] - lo[u]) / (hi[u] - lo[u]), fv = (P[v] - lo[v]) / (hi[v] - lo[v]), gu = du ? fu : 1 - fu, gv = dv ? fv : 1 - fv, ao = (SH4[0] * (1 - gu) + SH4[1] * gu) * (1 - gv) + (SH4[3] * (1 - gu) + SH4[2] * gu) * gv, U_ = du ? P[u] / 2 : 1 - P[u] / 2, V_ = up ? (dv ? P[v] / 2 : 1 - P[v] / 2) : P[v] / 2;
      ID[jv * nu + ju] = BUF.vert(X + Q[0], Y + Q[1], Z + Q[2], NN[0], NN[1], NN[2], U_, V_ > 1 ? 1 : V_, lay, ao, o.kind, o.tone, wear);
    }
    const flip = SH4[0] + SH4[2] <= SH4[1] + SH4[3];
    for (let jv = 0; jv < nv - 1; jv++) for (let ju = 0; ju < nu - 1; ju++) { const p = ID[jv * nu + ju], q = ID[jv * nu + ju + 1], s = ID[(jv + 1) * nu + ju + 1], t = ID[(jv + 1) * nu + ju], cu = ju * 2 < nu - 2 ? 0 : ju * 2 > nu - 2 ? 1 : 2, cv = jv * 2 < nv - 2 ? 0 : jv * 2 > nv - 2 ? 1 : 2; if (cu === 2 || cv === 2 ? flip : cu !== cv) BUF.ix.push(q, s, t, q, t, p); else BUF.ix.push(p, q, s, p, s, t); }
  }
}
// Marks an edge round or not, both ways.
const mark = (R, i, j, v = 1) => { R[i * 6 + j] = R[j * 6 + i] = v; };
export const PAIRS = [[0, 2], [0, 3], [0, 4], [0, 5], [1, 2], [1, 3], [1, 4], [1, 5], [2, 4], [2, 5], [3, 4], [3, 5]];
// Every edge between two sides that are free. free: bits.
export function rounds(R, free) { for (const [i, j] of PAIRS) mark(R, i, j, free & (1 << i) && free & (1 << j) ? 1 : 0); return R; }

/* ---------- something turned: posts and pillars ---------- */
// prof: [radius, height, direction out, direction up] from below to above; n: how many sides.
export function turned(prof, cx, cz, n, X, Y, Z, o) {
  const side = FACE[o.face], top = FACE[o.top], turn = Math.max(1, Math.round(prof.reduce((m, p) => Math.max(m, p[0]), 0) * 3.14)); let old = -1; for (const [r, y, no, nu] of prof) { const b = BUF.v; for (let i = 0; i <= n; i++) { const a = (i / n) * 6.28318530718, s = Math.sin(a), c = Math.cos(a), x = X + cx + s * r, z = Z + cz + c * r; BUF.vert(x, Y + y, z, s * no, nu, c * no, (i / n) * turn, Math.min(1, y / 2), side, o.shade ? o.shade(x + s * 0.02, Y + y, z + c * 0.02, -1) : FULL, o.kind, o.tone, nu > 0.35 ? 0.5 : 0); } if (old >= 0) for (let i = 0; i < n; i++) BUF.quad(old + i, old + i + 1, b + i + 1, b + i); old = b; }
  const [r, y] = prof[prof.length - 1]; if (r > 0.02 && !o.open) { const c = BUF.vert(X + cx, Y + y, Z + cz, 0, 1, 0, 0.5, 0.5, top, FULL, o.kind, o.tone), b = BUF.v; for (let i = 0; i <= n; i++) { const a = (i / n) * 6.28318530718; BUF.vert(X + cx + Math.sin(a) * r, Y + y, Z + cz + Math.cos(a) * r, 0, 1, 0, 0.5 + Math.sin(a) * Math.min(0.48, r), 0.5 - Math.cos(a) * Math.min(0.48, r), top, FULL, o.kind, o.tone, 0.4); } for (let i = 0; i < n; i++) BUF.ix.push(c, b + i, b + i + 1); }
}
export const POST = [[0.15, 0, 1, 0], [0.14, 1.1, 1, 0], [0.105, 1.19, 0.6, 0.8], [0.03, 1.225, 0.12, 0.99]], STICK = [[0.075, 0.1, 1, 0], [0.07, 1.0, 1, 0], [0.03, 1.07, 0.5, 0.87]];
const SHAFT = [[0.355, 0, 1, 0], [0.355, 2, 1, 0]];
export function pillar(up, dn, X, Y, Z, o) {
  if (up && dn) { turned(SHAFT, 1, 1, 12, X, Y, Z, { ...o, open: 1 }); return; } const p = dn ? [[0.355, 0, 1, 0]] : [[0.5, 0, 1, 0], [0.51, 0.16, 1, 0], [0.46, 0.25, 0.7, 0.7], [0.375, 0.3, 0.6, 0.8], [0.355, 0.36, 1, 0.1]]; if (up) p.push([0.355, 2, 1, 0]); else p.push([0.355, 1.64, 1, -0.1], [0.38, 1.7, 0.8, -0.6], [0.47, 1.77, 0.9, -0.4], [0.5, 1.86, 1, 0.1], [0.46, 1.97, 0.7, 0.7], [0.4, 2, 0.2, 0.98]); turned(p, 1, 1, 12, X, Y, Z, { ...o, open: up });
}

/* ---------- a floor panel: rounded where two of its sides are free ---------- */
export function panel(X, Y, Z, h, free, r, o) {
  const face = FACE[o.top], pts = []; // round the panel against the clock seen from above, beginning in the south-west
  for (const [x, z, a, b, d0] of [[0, 2, Wt, S, 0], [2, 2, S, E, 1], [2, 0, E, N, 2], [0, 0, N, Wt, 3]]) { const both = free & a && free & b, sx = x ? -1 : 1, sz = z ? -1 : 1; if (!both) { pts.push([x, z, free & a || free & b ? 1 : 0, x ? 1 : -1, z ? 1 : -1, free & a, free & b]); continue; } for (let i = 0; i <= 3; i++) { const w = ((d0 + 3 + i / 3) * Math.PI) / 2, nx = Math.sin(w), nz = Math.cos(w); pts.push([x + sx * r + nx * r, z + sz * r + nz * r, 1, nx, nz, 1, 1]); } }
  const n = pts.length, ao = (x, z) => (o.shade ? o.shade(X + x, Y + h, Z + z, 2) : FULL), c = BUF.vert(X + 1, Y + h, Z + 1, 0, 1, 0, 0.5, 0.5, face, Math.min(FULL, (ao(0, 0) + ao(2, 0) + ao(0, 2) + ao(2, 2)) / 4), o.kind, o.tone), b = BUF.v;
  const out = (p) => { let [, , , nx, nz] = p; if (!(p[5] && p[6])) { nx = p[5] && ((p[0] === 0 && p[1] === 2) || (p[0] === 2 && p[1] === 0)) ? nx : p[6] && !((p[0] === 0 && p[1] === 2) || (p[0] === 2 && p[1] === 0)) ? nx : 0; nz = nx ? 0 : nz; } const l = Math.hypot(nx, nz) || 1; return [nx / l, nz / l]; };
  for (const p of pts) { const [nx, nz] = p[2] ? out(p) : [0, 0], k = p[2] ? 0.05 : 0; BUF.vert(X + p[0] - nx * k, Y + h, Z + p[1] - nz * k, 0, 1, 0, p[0] / 2, 1 - p[1] / 2, face, ao(p[0], p[1]), o.kind, o.tone); } for (let i = 0; i < n; i++) BUF.ix.push(c, b + i, b + ((i + 1) % n));
  for (let i = 0; i < n; i++) { const p = pts[i], q = pts[(i + 1) % n]; if (!p[2] || !q[2]) continue; const mx = p[0] + q[0] - 2, mz = p[1] + q[1] - 2, edge = Math.abs(p[0] - q[0]) < 1e-6 ? (mx > 0 ? E : Wt) : Math.abs(p[1] - q[1]) < 1e-6 ? (mz > 0 ? S : N) : 0; if (edge && !(free & edge)) continue; const w = edge ? [edge === E ? 1 : edge === Wt ? -1 : 0, edge === S ? 1 : edge === N ? -1 : 0] : null, ring = (s, nn, y, k, ny) => BUF.vert(X + s[0] - nn[0] * k, Y + y, Z + s[1] - nn[1] * k, nn[0] * (1 - ny), ny, nn[1] * (1 - ny), s[0] / 2, 1 - s[1] / 2, face, 225, o.kind, o.tone, ny ? 0.8 : 0.2), np = w || [p[3], p[4]], nq = w || [q[3], q[4]], a0 = ring(p, np, h, 0.05, 0.75), b0 = ring(q, nq, h, 0.05, 0.75), a1 = ring(p, np, h * 0.55, 0, 0.3), b1 = ring(q, nq, h * 0.55, 0, 0.3), a2 = ring(p, np, 0, 0, 0), b2 = ring(q, nq, 0, 0, 0); BUF.quad(a1, b1, b0, a0); BUF.quad(a2, b2, b1, a1); }
}

/* ---------- roofs ---------- */
// Heights on a grid of quarter squares over 8 x 8 squares and one more all round; ridges and corners are worn smooth.
const G = 43, OFF = 5, DIST = new Float32Array(G * G), HIGH = new Float32Array(G * G); // the grid begins five quarters before the section
export function roofField(roofy, ox, oz) {
  const M = ROOF_MAX, W = 8 + 2 * (M + 2), out = new Uint8Array(W * W); for (let j = 0; j < W; j++) for (let i = 0; i < W; i++) out[j * W + i] = roofy(ox + i - M - 2, oz + j - M - 2) ? 0 : 1; // squares outside the roof
  for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const px = (i - OFF) / 4, pz = (j - OFF) / 4, cx = Math.floor(px) + M + 2, cz = Math.floor(pz) + M + 2; let d = M; for (let b = Math.max(0, cz - M - 1); b <= Math.min(W - 1, cz + M); b++) for (let a = Math.max(0, cx - M - 1); a <= Math.min(W - 1, cx + M); a++) { if (!out[b * W + a]) continue; const x = a - M - 2, z = b - M - 2, u = Math.max(x - px, px - x - 1, 0), v = Math.max(z - pz, pz - z - 1, 0), q = u > v ? u : v; if (q < d) d = q; } DIST[j * G + i] = d; }
  for (let j = 0; j < G; j++) for (let i = 0; i < G; i++) { const k = j * G + i, d = DIST[k]; if (d <= 0 || !i || !j || i === G - 1 || j === G - 1) { HIGH[k] = d * ROOF_K; continue; } HIGH[k] = ((d * 4 + (DIST[k - 1] + DIST[k + 1] + DIST[k - G] + DIST[k + G]) * 2 + DIST[k - G - 1] + DIST[k - G + 1] + DIST[k + G - 1] + DIST[k + G + 1]) / 16) * ROOF_K; }
}
const DX = [0, 1, 0, -1], DZ = [-1, 0, 1, 0]; // north, east, south, west
// One square of the roof, (sx, sz) counted within the section. free: sides where the roof ends. thick: thatch hangs lower.
export function roofTile(sx, sz, X, Y, Z, free, M, o) {
  const lay = FACE[M.side], i0 = sx * 4 + OFF, j0 = sz * 4 + OFF, H = (i, j) => HIGH[(j0 + j) * G + i0 + i], thick = M.id === 'thatch', kind = o.kind, tone = o.tone;
  const slope = (i, j) => { const u = i === 0 && free[3] ? 1 : i === 4 && free[1] ? 3 : i, v = j === 0 && free[0] ? 1 : j === 4 && free[2] ? 3 : j, k = (j0 + v) * G + i0 + u, gx = HIGH[k + 1] - HIGH[k - 1], gz = HIGH[k + G] - HIGH[k - G], q = Math.hypot(gx, 1, gz); return [-gx / q, 1 / q, -gz / q]; }; // at the eaves the slope just inside counts
  const uv = (w, x, z) => (w === 0 ? [1 - x / 2, z / 2] : w === 1 ? [1 - z / 2, 1 - x / 2] : w === 2 ? [x / 2, 1 - z / 2] : [z / 2, x / 2]).map((t) => (t < 0 ? 0 : t > 1 ? 1 : t)); // w: the way it slopes down
  const way = (n) => (Math.abs(n[0]) > Math.abs(n[2]) + 0.01 ? (n[0] > 0 ? 1 : 3) : n[2] < -0.01 ? 0 : 2), put = (i, j, w, n) => { const x = i / 2, z = j / 2, [u, v] = uv(w, x, z), low = H(i, j); return BUF.vert(X + x, Y + low, Z + z, n[0], n[1], n[2], u, v, lay, 215 + Math.min(40, low * 30), kind, tone, n[1] > 0.9 ? 0.5 : 0); };
  // is the whole square one plane?
  const h0 = H(0, 0), ex = (H(4, 0) - h0) / 4, ez = (H(0, 4) - h0) / 4; let plane = true; for (let j = 0; j <= 4 && plane; j++) for (let i = 0; i <= 4; i++) if (Math.abs(H(i, j) - h0 - ex * i - ez * j) > 0.004) { plane = false; break; }
  if (plane) { const n = slope(2, 2), w = way(n); BUF.quad(put(0, 4, w, slope(0, 4)), put(4, 4, w, slope(4, 4)), put(4, 0, w, slope(4, 0)), put(0, 0, w, slope(0, 0))); }
  else for (let j = 0; j < 4; j++) for (let i = 0; i < 4; i++) { const a = [i, j + 1], b = [i + 1, j + 1], c = [i + 1, j], d = [i, j], D_ = (p) => DIST[(j0 + p[1]) * G + i0 + p[0]], tri = (p, q, r) => { const x1 = (q[0] - p[0]) / 2, y1 = D_(q) - D_(p), z1 = (q[1] - p[1]) / 2, x2 = (r[0] - p[0]) / 2, y2 = D_(r) - D_(p), z2 = (r[1] - p[1]) / 2, w = way([y1 * z2 - z1 * y2, 1, x1 * y2 - y1 * x2]); BUF.ix.push(put(p[0], p[1], w, slope(p[0], p[1])), put(q[0], q[1], w, slope(q[0], q[1])), put(r[0], r[1], w, slope(r[0], r[1]))); }; if (Math.abs(D_(b) - D_(d)) > Math.abs(D_(a) - D_(c)) + 1e-6) { tri(a, b, d); tri(b, c, d); } else { tri(a, b, c); tri(a, c, d); } }
  // eaves: the roof runs on over the wall and ends in a round lip
  const O = thick ? 0.36 : 0.28, th = thick ? 0.34 : 0.19, K = ROOF_K / 2, prof = [[0, 0, 0.545, 0.838, 0], [O - 0.08, -(O - 0.08) * K, 0.545, 0.838, 0.13], [O - 0.01, -O * K - 0.035, 0.88, 0.47, 0.17], [O, -O * K - th * 0.6, 1, 0, 0.24], [O - 0.07, -O * K - th, 0.75, -0.66, 0.3]];
  for (let i = 0; i < 4; i++) { if (!free[i]) continue; const n = [DX[i], DZ[i]], R_ = free[(i + 1) & 3], L_ = free[(i + 3) & 3], dr = (i + 1) & 3, dl = (i + 3) & 3, r = [[2, 0], [2, 2], [0, 2], [0, 0]][i], l = [[0, 0], [2, 0], [2, 2], [0, 2]][i]; let old = null; // r: the end on the right hand seen from above and inside
    for (const [out, down, no, nu, v] of prof) { const pt = (c, on, d, u) => { const s = on ? 0.32 : 0, q = Math.hypot(1, s), nx = (n[0] + DX[d] * s) / q, nz = (n[1] + DZ[d] * s) / q; return BUF.vert(X + c[0] + n[0] * out + (on ? DX[d] * out : 0), Y + down, Z + c[1] + n[1] * out + (on ? DZ[d] * out : 0), nx * no, nu, nz * no, u, 0.3 - v, lay, down < -O * K - th * 0.5 ? 175 : 225, kind, tone, nu > 0.2 && nu < 0.6 ? 0.8 : 0); }, a = pt(r, R_, dr, 0), b = pt(l, L_, dl, 1); if (old) BUF.quad(a, b, old[1], old[0]); old = [a, b]; } }
}
