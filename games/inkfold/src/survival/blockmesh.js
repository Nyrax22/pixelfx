// Blocks turned into meshes, one for every 8 x 8 squares, doors that swing, and houses that open up when the hero is inside.
import * as THREE from 'three';
import { SH, MATS, SHAPES } from '../data/blocks.js';
import { blockMat, blockDepth, boxPic, FACE, BU, CUT } from '../gfx/blocks.js';
import { TOPY, SN, FLOOR_H, ROOF_K, DX, DZ, keyOf, codeOf, matOf, shapeOf, turnOf } from './voxel.js';
import { clamp, damp } from '../core/math.js';

const { cube: CUBE, slab: SLAB, stair: STAIR, wall: WALL, window: WINDOW, door: DOOR, roof: ROOF, floor: FLOOR, fence: FENCE, pillar: PILLAR } = SH;
// Sides of a box: 0 east, 1 west, 2 up, 3 down, 4 south, 5 north; a bit for each that needs no drawing.
const E = 1, Wt = 2, T = 4, B = 8, S = 16, N = 32, DIR = [[1, 0, 0], [-1, 0, 0], [0, 1, 0], [0, -1, 0], [0, 0, 1], [0, 0, -1]];
const DOOR_H = 2.7, LIFT = 0.7; // a door is higher than its square, what stands on it begins later
const PALE = /^(pl_white|pl_cream|pl_clay|pl_ochre|pl_earth|brick_w|marble|marble_b|snow|ice|w_white|w_lgrey|w_beige|log_birch|bare_birch|plank_birch|bare_oak|plank_oak|diorite|diorite_p|lime|lime_b|lime_p|sandst|sandst_b|sandst_p|tile_w|timber|timber_m|timber_e|screen|hay|sand)$/;
export const trimOf = (M) => (PALE.test(M.side) ? 'bare_pine' : 'bare_birch');

/* ---------- shapes as boxes: [x0, y0, z0, x1, y1, z1, sides not to draw, side face, top face, kind] ---------- */
// m: arms (1 north, 2 east, 4 south, 8 west), j: arms that meet a neighbour, y0: where it begins.
const swap = (b) => [b[2], b[1], b[0], b[5], b[4], b[3], (b[6] & (T | B)) | (b[6] & E ? S : 0) | (b[6] & Wt ? N : 0) | (b[6] & S ? E : 0) | (b[6] & N ? Wt : 0), ...b.slice(7)]; // west-east becomes north-south
export function boxesOf(s, m, j, M, y0 = 0) {
  const f = M.side, t = M.top, o = [], see = M.see ? 3 : M.lit ? 1 : 0; let ew = null; // ew: boxes laid out from west to east
  if (s === SLAB) return [[0, 0, 0, 2, 1, 2, 0, f, t, see]];
  if (s === FLOOR) return [[0, 0, 0, 2, FLOOR_H, 2, 0, f, t, see || 4]];
  if (s === PILLAR) return [[0.68, 0, 0.68, 1.32, 2, 1.32, 0, f, t, see]];
  if (s === WALL) { const a = 0.8, b = 1.2; if (m === 10) return [[0, y0, a, 2, 2, b, (j & 2 ? E : 0) | (j & 8 ? Wt : 0), f, t, see]]; if (m === 5) return [[a, y0, 0, b, 2, 2, (j & 4 ? S : 0) | (j & 1 ? N : 0), f, t, see]]; o.push([a, y0, a, b, 2, b, (m & 2 ? E : 0) | (m & 8 ? Wt : 0) | (m & 4 ? S : 0) | (m & 1 ? N : 0), f, t, see]); if (m & 1) o.push([a, y0, 0, b, 2, a, S | (j & 1 ? N : 0), f, t, see]); if (m & 2) o.push([b, y0, a, 2, 2, b, Wt | (j & 2 ? E : 0), f, t, see]); if (m & 4) o.push([a, y0, b, b, 2, 2, N | (j & 4 ? S : 0), f, t, see]); if (m & 8) o.push([0, y0, a, a, 2, b, E | (j & 8 ? Wt : 0), f, t, see]); return o; }
  if (s === FENCE) { o.push([0.86, 0, 0.86, 1.14, 1.2, 1.14, 0, f, t, see]); const arm = (x0, x1) => [[x0, 0.3, 0.95, x1, 0.44, 1.05, E | Wt, f, t, see], [x0, 0.76, 0.95, x1, 0.9, 1.05, E | Wt, f, t, see]], pk = (x) => [x - 0.11, 0.08, 0.9, x + 0.11, 1.04, 1.1, 0, f, t, see]; const w = [...arm(0, 0.86), pk(0.2), pk(0.55)], e = [...arm(1.14, 2), pk(1.45), pk(1.8)]; if (m & 8) o.push(...w); if (m & 2) o.push(...e); if (m & 1) o.push(...w.map(swap)); if (m & 4) o.push(...e.map(swap)); return o; }
  const tr = trimOf(M), wx = m === 5, je = j & (wx ? 4 : 2) ? E : 0, jw = j & (wx ? 1 : 8) ? Wt : 0;
  if (s === WINDOW) { const lo = y0 ? 0.95 : 0.55, a = 0.8, b = 1.2, p = 0.72, q = 1.28; ew = [[0, y0, a, 2, lo, b, je | jw, f, t, see], [0, 1.62, a, 2, 2, b, je | jw, f, t, see], [0, lo, a, 0.36, 1.62, b, jw | T | B, f, t, see], [1.64, lo, a, 2, 1.62, b, je | T | B, f, t, see], [0.24, lo - 0.1, p, 1.76, lo + 0.04, q, 0, tr, tr, 4], [0.24, 1.54, p, 1.76, 1.68, q, 0, tr, tr, 4], [0.24, lo + 0.04, p, 0.38, 1.54, q, 0, tr, tr, 4], [1.62, lo + 0.04, p, 1.76, 1.54, q, 0, tr, tr, 4], [0.95, lo + 0.04, 0.93, 1.05, 1.54, 1.07, T | B, tr, tr, 4], [0.38, 1.05 + (lo - 0.55) / 2, 0.93, 1.62, 1.14 + (lo - 0.55) / 2, 1.07, E | Wt, tr, tr, 4], [0.38, lo + 0.04, 0.99, 1.62, 1.54, 1.01, E | Wt | T | B, 'glass', 'glass', 2]]; }
  if (s === DOOR) { const a = 0.74, b = 1.26; ew = [[0, 0, a, 0.22, DOOR_H, b, jw, f, t, see], [1.78, 0, a, 2, DOOR_H, b, je, f, t, see], [0.22, DOOR_H - 0.2, a, 1.78, DOOR_H, b, E | Wt, f, t, see], [0.22, 0, 0.86, 1.78, 0.05, 1.14, B, 'bare_pine', 'bare_pine', 4]]; }
  if (ew) return wx ? ew.map(swap) : ew; return [[0, y0, 0, 2, 2, 2, 0, f, t, see]];
}
const STEP_HI = [[0, 0, 2, 1], [1, 0, 2, 2], [0, 1, 2, 2], [0, 0, 1, 2]], STEP_LO = [[0, 1, 2, 2], [0, 0, 1, 2], [0, 0, 2, 1], [1, 0, 2, 2]], STEP_S = [S, Wt, N, E];
const stairBoxes = (t, M) => { const h = STEP_HI[t], k = M.lit ? 1 : M.see ? 3 : 0; return [[0, 0, 0, 2, 1, 2, T, M.side, M.top, k], [h[0], 1, h[1], h[2], 2, h[3], B, M.side, M.top, k]]; };
// A door leaf, hung on its left side, facing south.
const leafBoxes = (M) => { const own = M.g !== 'wood' && !M.see, f = own ? M.side : 'door', w = 1.56, h = DOOR_H - 0.24; const o = [[0, 0.04, -0.05, w, h, 0.05, 0, f, own ? M.top : 'bare_pine', 4]]; if (own) for (const [x0, y0, x1, y1] of [[0, 0.04, 0.16, h], [w - 0.16, 0.04, w, h], [0.16, 0.04, w - 0.16, 0.26], [0.16, h - 0.16, w - 0.16, h], [0.16, 1.2, w - 0.16, 1.32]]) o.push([x0, y0, -0.08, x1, y1, 0.08, 0, 'bare_pine', 'bare_pine', 4]); o.push([w - 0.3, 1.08, -0.13, w - 0.18, 1.2, 0.13, 0, 'brass', 'brass', 4]); return o; };

/* ---------- pictures for the menus ---------- */
export function blockPic(id, shape = 0, size = 96) {
  const M = MATS.find((m) => m.id === id), f = M.side, t = M.top, key = id + ':' + shape; const flat = (l) => l.map((b) => [...b.slice(0, 6), b[7], b[8]]).sort((a, b) => a[0] + a[1] + a[2] - b[0] - b[1] - b[2]);
  if (shape === CUBE) return boxPic(key, [[0, 0, 0, 2, 2, 2, f, t]], size, 2); if (shape === STAIR) return boxPic(key, [[0, 0, 0, 2, 1, 2, f, t], [0, 1, 0, 1, 2, 2, f, t]], size, 2); if (shape === ROOF) { const o = []; for (let i = 0; i < 5; i++) { const q = i * 0.2; o.push([q, i * 0.26, q, 2 - q, i * 0.26 + 0.26, 2 - q, f, t]); } return boxPic(key, o, size, 2); }
  if (shape === DOOR) { const l = leafBoxes(M).filter((b) => b[2] !== -0.13).map((b) => [b[0] + 0.22, b[1], b[2] + 1, b[3] + 0.22, b[4], b[5] + 1, 0, b[7], b[8]]); return boxPic(key, [...flat(l), ...flat(boxesOf(DOOR, 10, 0, M))].map((b) => b.map((v, i) => (i === 1 || i === 4 ? v * 0.8 : v))), size, 2); } if (shape === WINDOW) { const l = boxesOf(WINDOW, 10, 0, M).filter((b) => b[9] !== 2); return boxPic(key, [[0.3, 0.5, 0.95, 1.7, 1.6, 1, 'w_sky', 'w_sky'], ...flat(l)], size, 2); }
  return boxPic(key, flat(boxesOf(shape, shape === FENCE || shape === WALL ? 10 : 0, 0, M)), size, 2);
}

/* ---------- growing arrays ---------- */
class Grow {
  constructor() { this.cap = 4096; this.alloc(); this.reset(); }
  alloc() { const c = this.cap, old = this.p && [this.p, this.n, this.u, this.d, this.e]; this.p = new Float32Array(c * 3); this.n = new Int8Array(c * 4); this.u = new Float32Array(c * 2); this.d = new Uint8Array(c * 4); this.e = new Uint8Array(c * 4); if (old) { this.p.set(old[0]); this.n.set(old[1]); this.u.set(old[2]); this.d.set(old[3]); this.e.set(old[4]); } }
  reset() { this.v = 0; this.ix = []; }
  vert(x, y, z, n, u, v, lay, ao, kind, tone, e) { if (this.v >= this.cap) { this.cap *= 2; this.alloc(); } const i = this.v++, a = i * 3, b = i * 4; this.p[a] = x; this.p[a + 1] = y; this.p[a + 2] = z; this.n[b] = Math.round(n[0] * 127); this.n[b + 1] = Math.round(n[1] * 127); this.n[b + 2] = Math.round(n[2] * 127); this.u[i * 2] = u; this.u[i * 2 + 1] = v; this.d[b] = lay; this.d[b + 1] = ao; this.d[b + 2] = kind; this.d[b + 3] = tone; this.e[b] = e[0]; this.e[b + 1] = e[1]; this.e[b + 2] = e[2]; this.e[b + 3] = e[3]; return i; }
  // Four corners against the clock: left below, right below, right above, left above. ex: bits of the edges that show (left, right, below, above).
  quad(P, n, uv, lay, ao, kind, tone, ex) {
    const w = Math.hypot(P[1][0] - P[0][0], P[1][1] - P[0][1], P[1][2] - P[0][2]), h = Math.hypot(P[3][0] - P[0][0], P[3][1] - P[0][1], P[3][2] - P[0][2]), W_ = Math.min(255, w * 127.5), H_ = Math.min(255, h * 127.5), L = [0, W_, W_, 0], R = [W_, 0, 0, W_], D = [0, 0, H_, H_], U = [H_, H_, 0, 0]; const i0 = this.v; for (let i = 0; i < 4; i++) this.vert(P[i][0], P[i][1], P[i][2], n, uv[i][0], uv[i][1], lay, ao[i], kind, tone, [ex & 1 ? L[i] : 255, ex & 2 ? R[i] : 255, ex & 4 ? D[i] : 255, ex & 8 ? U[i] : 255]);
    if (ao[0] + ao[2] > ao[1] + ao[3]) this.ix.push(i0, i0 + 1, i0 + 2, i0, i0 + 2, i0 + 3); else this.ix.push(i0 + 1, i0 + 2, i0 + 3, i0 + 1, i0 + 3, i0);
  }
  geo() { const g = new THREE.BufferGeometry(), v = this.v, A = (a, n, norm) => new THREE.BufferAttribute(a.slice(0, v * n), n, norm); g.setAttribute('position', A(this.p, 3)); g.setAttribute('normal', A(this.n, 4, true)); g.setAttribute('uv', A(this.u, 2)); g.setAttribute('dat', A(this.d, 4)); g.setAttribute('edg', A(this.e, 4, true)); g.setIndex(v > 65535 ? new THREE.Uint32BufferAttribute(this.ix, 1) : new THREE.Uint16BufferAttribute(this.ix, 1)); return g; }
}
const BUF = new Grow(), FULLAO = [255, 255, 255, 255], AOV = [255, 190, 135, 95, 80];
// One box, with its corner at (X, Y, Z). skip: sides left out. shade: tells how much light gets to a corner. ex(side): edges that show.
function box(b, X, Y, Z, skip, tone, hurt, shade, ex) {
  const [x0, y0, z0, x1, y1, z1, , sd, tp, kind] = b, a = X + x0, c = X + x1, d = Y + y0, e = Y + y1, f = Z + z0, g = Z + z1, lay = FACE[sd], top = FACE[tp], k = kind + hurt * 8, V0 = y0 / 2, V1 = Math.min(1, y1 / 2); let P, n;
  const put = (i, uv, l, x) => { n = DIR[i]; BUF.quad(P, n, uv, l, shade ? P.map((p) => shade(p, i)) : FULLAO, k, tone, x); };
  if (!(skip & E)) { P = [[c, d, g], [c, d, f], [c, e, f], [c, e, g]]; const u0 = 1 - z1 / 2, u1 = 1 - z0 / 2; put(0, [[u0, V0], [u1, V0], [u1, V1], [u0, V1]], lay, ex ? ex(0) : 11); }
  if (!(skip & Wt)) { P = [[a, d, f], [a, d, g], [a, e, g], [a, e, f]]; const u0 = z0 / 2, u1 = z1 / 2; put(1, [[u0, V0], [u1, V0], [u1, V1], [u0, V1]], lay, ex ? ex(1) : 11); }
  if (!(skip & T)) { P = [[a, e, g], [c, e, g], [c, e, f], [a, e, f]]; const u0 = x0 / 2, u1 = x1 / 2, v0 = 1 - z1 / 2, v1 = 1 - z0 / 2; put(2, [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], top, ex ? ex(2) : 15); }
  if (!(skip & B)) { P = [[a, d, f], [c, d, f], [c, d, g], [a, d, g]]; const u0 = x0 / 2, u1 = x1 / 2, v0 = z0 / 2, v1 = z1 / 2; put(3, [[u0, v0], [u1, v0], [u1, v1], [u0, v1]], lay, 0); }
  if (!(skip & S)) { P = [[a, d, g], [c, d, g], [c, e, g], [a, e, g]]; const u0 = x0 / 2, u1 = x1 / 2; put(4, [[u0, V0], [u1, V0], [u1, V1], [u0, V1]], lay, ex ? ex(4) : 11); }
  if (!(skip & N)) { P = [[c, d, f], [a, d, f], [a, e, f], [c, e, f]]; const u0 = 1 - x1 / 2, u1 = 1 - x0 / 2; put(5, [[u0, V0], [u1, V0], [u1, V1], [u0, V1]], lay, ex ? ex(5) : 11); }
}
// Edges of a box that catch the light: not those that go on into the next piece. j: arms that meet a neighbour, up: the same goes on above.
const edgesOf = (b, j, up, sill) => { const k = b[6], x0 = !(k & Wt) && !(b[0] <= 0 && j & 8), x1 = !(k & E) && !(b[3] >= 2 && j & 2), z0 = !(k & N) && !(b[2] <= 0 && j & 1), z1 = !(k & S) && !(b[5] >= 2 && j & 4), y1 = !(k & T) && !(b[4] >= 2 && up) && !(sill && b[4] < 1.5), f = (l, r) => (l ? 1 : 0) | (r ? 2 : 0) | (y1 ? 8 : 0); return (i) => (i === 0 ? f(z1, z0) : i === 1 ? f(z0, z1) : i === 4 ? f(x0, x1) : i === 5 ? f(x1, x0) : (x0 ? 1 : 0) | (x1 ? 2 : 0) | (z1 ? 4 : 0) | (z0 ? 8 : 0)); };
const LEAF = new Map();
const leafGeo = (M) => { let g = LEAF.get(M.id); if (!g) { BUF.reset(); for (const b of leafBoxes(M)) box(b[7] === 'door' ? b : b, 0, 0, 0, 0, 228, 0, null, null); if (M.g === 'wood' || M.see) { const u = BUF.u; for (let i = 0; i < 24; i++) { const nz = Math.abs(BUF.n[i * 4 + 2]) > 100; if (nz) { u[i * 2] = BUF.p[i * 3] / 1.56; if (BUF.n[i * 4 + 2] < 0) u[i * 2] = 1 - u[i * 2]; u[i * 2 + 1] = BUF.p[i * 3 + 1] / (DOOR_H - 0.24); } } } LEAF.set(M.id, (g = BUF.geo())); } return g; };

export class BlockView {
  constructor(level, V) {
    this.L = level; this.V = V; this.sec = new Map(); this.dirty = new Set(); this.mat = blockMat(); this.dep = blockDepth(); this.group = new THREE.Group(); this.group.matrixAutoUpdate = false; level.e.scene.add(this.group); this.base = new Int8Array(100); this.popI = 0; this.pops = []; this.cutD = new Uint8Array(CUT * CUT).fill(255); const t = (this.cutT = new THREE.DataTexture(this.cutD, CUT, CUT, THREE.RedFormat)); t.magFilter = t.minFilter = THREE.NearestFilter; t.needsUpdate = true; BU.uCutMap.value = t; BU.uCut.value.set(0, 0, 0, 0); BU.uHid.value = 0; this.room = null; this.at_ = ''; this.stamp = 0; this.open = 0;
    V.changed = (x, y, z, o, c) => { this.touch(x, z, (o && shapeOf(o) === ROOF) || (c && shapeOf(c) === ROOF) ? 4 : 1); this.stamp++; this.onChange?.(x, y, z, o, c); };
  }
  touch(x, z, r = 1) { for (let j = (z - r) >> 3; j <= (z + r) >> 3; j++) for (let i = (x - r) >> 3; i <= (x + r) >> 3; i++) this.dirty.add(j * SN + i); }
  // A stretch of land has come (48 units) or gone.
  chunk(cx, cz, up) { for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const k = (cz * 3 + j) * SN + cx * 3 + i; if (up) { if (this.V.n[k]) this.dirty.add(k); } else { this.drop(k); this.dirty.delete(k); } } }
  drop(k) { const s = this.sec.get(k); if (!s) return; if (s.mesh) { this.group.remove(s.mesh); s.mesh.geometry.dispose(); } for (const d of s.doors) this.group.remove(d.m); this.sec.delete(k); }
  // A block that has just been laid jumps into place.
  pop(x, y, z) { const q = BU.uPop.value[this.popI++ % 8]; q.set(x, y, z, 0.5); this.pops = this.pops.filter((p) => p.q !== q); this.pops.push({ q, t: 0 }); }

  /* ---------- one section ---------- */
  full(x, y, z) { const c = this.V.at(x, y, z); if (!c || shapeOf(c) !== CUBE || matOf(c).see) return false; const d = this.V.at(x, y - 1, z); return !(d && shapeOf(d) === DOOR); }
  ground(x, z) { const i = x - this.ox + 1, j = z - this.oz + 1; return this.base[j * 10 + i]; }
  // Is a point inside something solid? For the shade in corners.
  occ(px, py, pz) { const x = px >> 1, z = pz >> 1, y = Math.floor(py / 2); if (x < this.ox - 1 || z < this.oz - 1 || x > this.ox + 8 || z > this.oz + 8) return false; if (y < this.ground(x, z)) return true; const c = this.V.at(x, y, z); if (!c) return false; const s = shapeOf(c); if (s === CUBE) return !matOf(c).see; if (s === SLAB) return py - y * 2 < 1; if (s === STAIR) { const h = STEP_HI[turnOf(c)], u = px - x * 2, v = pz - z * 2; return py - y * 2 < 1 || (u >= h[0] && u <= h[2] && v >= h[1] && v <= h[3]); } return false; }
  build(k) {
    const V = this.V, ox = (this.ox = (k % SN) * 8), oz = (this.oz = ((k / SN) | 0) * 8), doors = []; for (let j = 0; j < 10; j++) for (let i = 0; i < 10; i++) this.base[j * 10 + i] = V.base(ox + i - 1, oz + j - 1); BUF.reset();
    const D = 0.3, shade = (p, i) => { const n = DIR[i], a = i < 2 ? 1 : 0, b = i > 3 ? 1 : 2, q = [p[0] + n[0] * D, p[1] + n[1] * D, p[2] + n[2] * D]; let c = 0; for (let m = 0; m < 4; m++) { const r = [q[0], q[1], q[2]]; r[a] += m & 1 ? D : -D; r[b] += m & 2 ? D : -D; if (this.occ(r[0], r[1], r[2])) c++; } return AOV[c]; };
    for (let z = oz; z < oz + 8; z++) for (let x = ox; x < ox + 8; x++) for (let y = -1; y <= TOPY; y++) {
      const c = V.at(x, y, z); if (!c) continue; const M = matOf(c), s = shapeOf(c), X = x * 2, Y = y * 2, Z = z * 2, hp = V.hp.get(keyOf(x, y, z)), hurt = hp === undefined ? 0 : hp < M.hp * 0.34 ? 3 : hp < M.hp * 0.67 ? 2 : 1, h = ((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) >>> 0, tone = 222 + (h % 13) - (M.g === 'nature' || M.g === 'stone' ? (h >> 5) % 11 : 0), up = V.at(x, y + 1, z), dn = V.at(x, y - 1, z), lift = dn && shapeOf(dn) === DOOR ? LIFT : 0;
      if (s === ROOF) { this.roof(x, y, z, M, tone, hurt); continue; }
      if (s === CUBE) {
        const kind = M.see ? 3 : M.lit ? 1 : 0; let skip = 0; for (let i = 0; i < 6; i++) { const [a, b, d] = DIR[i], n = V.at(x + a, y + b, z + d); if (i !== 3 && this.full(x + a, y + b, z + d)) skip |= 1 << i; else if (n && M.see && shapeOf(n) === CUBE && (n & 255) === M.i) skip |= 1 << i; } if (this.full(x, y - 1, z)) skip |= B; if (up && /^(1|2|7)$/.test(shapeOf(up))) skip |= T; if (lift) skip = 0;
        const solid = (a, b, d) => { const n = V.at(x + a, y + b, z + d); return n && shapeOf(n) === CUBE; }, side = (l, r) => (solid(...l) ? 0 : 1) | (solid(...r) ? 0 : 2) | (solid(0, 1, 0) ? 0 : 8), ex = M.see ? () => 0 : (i) => (i === 0 ? side([0, 0, 1], [0, 0, -1]) : i === 1 ? side([0, 0, -1], [0, 0, 1]) : i === 4 ? side([-1, 0, 0], [1, 0, 0]) : i === 5 ? side([1, 0, 0], [-1, 0, 0]) : (solid(-1, 0, 0) ? 0 : 1) | (solid(1, 0, 0) ? 0 : 2) | (solid(0, 0, 1) ? 0 : 4) | (solid(0, 0, -1) ? 0 : 8));
        box([0, lift, 0, 2, 2, 2, 0, M.side, M.top, kind], X, Y, Z, skip, tone, hurt, shade, ex); if (M.bot !== M.side && !(skip & B)) { const l = FACE[M.bot]; for (let i = BUF.v - 24; i < BUF.v; i++) if (i >= 0 && BUF.n[i * 4 + 1] < -100) BUF.d[i * 4] = l; } continue;
      }
      if (s === STAIR) { const t = turnOf(c), l = STEP_LO[t], L = stairBoxes(t, M); let sk = this.beside(x, y, z); if (this.full(x, y - 1, z)) sk |= B; box(L[0], X, Y, Z, sk | T, tone, hurt, shade, null); box([l[0], 0, l[1], l[2], 1, l[3], 0, M.side, M.top, L[0][9]], X, Y, Z, 63 ^ T, tone, hurt, shade, null); box(L[1], X, Y, Z, (sk & ~STEP_S[t]) | B, tone, hurt, shade, null); continue; }
      let m = 0, j = 0; if (SHAPES[s].thin && s !== PILLAR) { m = V.arms(x, y, z, c); for (let i = 0; i < 4; i++) { const n = V.at(x + DX[i], y, z + DZ[i]); if (!n || !(m & (1 << i))) continue; const q = shapeOf(n); if (q === CUBE || q === WALL || q === WINDOW || q === DOOR) j |= 1 << i; } this.under(x, y, z, X, Y, Z, m, s === DOOR ? 0 : shade); }
      const same = up && s !== PILLAR && SHAPES[s].thin && SHAPES[shapeOf(up)].thin && V.arms(x, y + 1, z, up) === m; for (const b of boxesOf(s, m, j, M, lift)) { let sk = b[6]; if (s === SLAB) sk |= this.beside(x, y, z); if (b[1] === 0 && y * 2 <= this.ground(x, z) * 2 && s === FLOOR) sk |= B; if (up && b[4] === 2 && s !== PILLAR && shapeOf(up) === s && V.arms(x, y + 1, z, up) === m) sk |= T; if (s === FLOOR) for (const [i, e] of [[0, N], [1, E], [2, S], [3, Wt]]) { const n = V.at(x + DX[i], y, z + DZ[i]); if (n && /^(0|7)$/.test(shapeOf(n))) sk |= e; } box(b, X, Y, Z, sk, tone, hurt, s === DOOR ? null : shade, s === FLOOR ? () => 0 : SHAPES[s].thin && s !== PILLAR && s !== FENCE ? edgesOf(b, j, same, s === WINDOW) : null); }
      if (s === PILLAR) { if (!up || shapeOf(up) !== PILLAR) box([0.5, 1.74, 0.5, 1.5, 2, 1.5, 0, M.side, M.top, M.lit ? 1 : 0], X, Y, Z, 0, tone, hurt, shade, null); if (!dn || shapeOf(dn) !== PILLAR) box([0.5, 0, 0.5, 1.5, 0.26, 1.5, 0, M.side, M.top, M.lit ? 1 : 0], X, Y, Z, 0, tone, hurt, shade, null); }
      if (s === DOOR) doors.push({ x, y, z, M, ax: m === 5 ? 1 : 0, a: 0, k: keyOf(x, y, z) });
    }
    const old = this.sec.get(k), was = new Map((old?.doors || []).map((d) => [d.k, d])); if (old) this.drop(k); if (!BUF.v && !doors.length) return; const geo = BUF.geo(), mesh = new THREE.Mesh(geo, this.mat); mesh.customDepthMaterial = this.dep; mesh.castShadow = true; mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; this.group.add(mesh);
    for (const d of doors) { const o = was.get(d.k); if (o) d.a = o.a; d.m = new THREE.Mesh(leafGeo(d.M), this.mat); d.m.customDepthMaterial = this.dep; d.m.castShadow = true; d.m.frustumCulled = false; d.m.matrixAutoUpdate = false; this.group.add(d.m); this.swing(d); }
    this.sec.set(k, { mesh, doors, x: ox * 2, z: oz * 2 });
  }
  // Sides of a low piece that a full block hides.
  beside(x, y, z) { let s = 0; if (this.full(x + 1, y, z)) s |= E; if (this.full(x - 1, y, z)) s |= Wt; if (this.full(x, y, z + 1)) s |= S; if (this.full(x, y, z - 1)) s |= N; return s; }
  // The floor of the room goes on up to a thin wall that stands in the next square.
  under(x, y, z, X, Y, Z, m, shade) {
    const V = this.V, fl = (i, j) => { const c = V.at(x + i, y, z + j); return c && shapeOf(c) === FLOOR ? matOf(c) : null; }, put = (M, x0, z0, x1, z1) => M && box([x0, 0, z0, x1, FLOOR_H, z1, 0, M.side, M.top, 4], X, Y, Z, B, 226, 0, shade, () => 0);
    if (m === 10) { put(fl(0, -1), 0, 0, 2, 1); put(fl(0, 1), 0, 1, 2, 2); return; } if (m === 5) { put(fl(-1, 0), 0, 0, 1, 2); put(fl(1, 0), 1, 0, 2, 2); return; }
    for (const [i, j, x0, z0] of [[-1, -1, 0, 0], [1, -1, 1, 0], [-1, 1, 0, 1], [1, 1, 1, 1]]) { const a = m & (i < 0 ? 8 : 2), b = m & (j < 0 ? 1 : 4); let M = null; if (!a) M = fl(0, j); if (!M && !b) M = fl(i, 0); if (!M) M = fl(i, j); put(M, x0, z0, x0 + 1, z0 + 1); }
  }
  // Eight triangles over corners, middles of the sides and the centre follow the roof exactly; it hangs over at its edges.
  roof(x, y, z, M, tone, hurt) {
    const V = this.V, X = x * 2, Y = y * 2 + 0.05, Z = z * 2, lay = FACE[M.side], k = (M.lit ? 1 : M.see ? 3 : 0) + hurt * 8, H = (i, j) => Y + V.roofH(x + i / 2, y, z + j / 2), Q = []; for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) Q.push([X + i, H(i, j), Z + j]);
    const tri = (a, b, c) => { const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2], vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2]; let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx; const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l; const wx = Math.abs(nx) > Math.abs(nz) + 0.01, n = [nx, ny, nz], uv = (p) => { const u = (p[0] - X) / 2, v = (p[2] - Z) / 2; return wx ? (nx > 0 ? [1 - v, 1 - u] : [v, u]) : nz < -0.01 ? [1 - u, v] : [u, 1 - v]; }; const i0 = BUF.v; for (const p of [a, b, c]) { const [u, v] = uv(p), low = p[1] - Y; BUF.vert(p[0], p[1], p[2], n, clamp(u), clamp(v), lay, 205 + Math.min(50, low * 40), k, tone, [255, 255, 255, 255]); } BUF.ix.push(i0, i0 + 1, i0 + 2); };
    const o = Q[4]; for (const [a, b] of [[0, 3], [3, 6], [6, 7], [7, 8], [8, 5], [5, 2], [2, 1], [1, 0]]) tri(o, Q[a], Q[b]);
    // eaves
    const free = (i, j) => !V.roofy(x + i, y, z + j), F = [free(0, -1), free(1, 0), free(0, 1), free(-1, 0)], O = 0.27, dr = O * 0.5 * ROOF_K, th = 0.2; for (let i = 0; i < 4; i++) { if (!F[i]) continue; const n = [DX[i], 0, DZ[i]], [a, b] = [[2, 0], [8, 2], [6, 8], [0, 6]][i], L = F[(i + 1) & 3], R_ = F[(i + 3) & 3], A = Q[a], C = Q[b], e = (p, on, d) => [p[0] + DX[i] * O + (on ? DX[d] * O : 0), p[1] - dr, p[2] + DZ[i] * O + (on ? DZ[d] * O : 0)], A2 = e(A, L, (i + 1) & 3), C2 = e(C, R_, (i + 3) & 3), up = [n[0] * 0.545, 0.838, n[2] * 0.545], lo = (p) => [p[0], p[1] - th, p[2]]; // a: right end seen from outside, b: left end
      BUF.quad([C2, A2, A, C], up, [[0, 0], [1, 0], [1, 0.13], [0, 0.13]], lay, [205, 205, 215, 215], k, tone, 4); BUF.quad([lo(C2), lo(A2), A2, C2], n, [[0, 0.02], [1, 0.02], [1, 0.14], [0, 0.14]], lay, [150, 150, 235, 235], k, tone, 8); }
  }

  /* ---------- doors ---------- */
  swing(d) { const m = d.m, X = d.x * 2, Y = d.y * 2, Z = d.z * 2, a = d.a * 1.9 * (d.dir || 1); m.position.set(d.ax ? X + 1 : X + 0.22, Y, d.ax ? Z + 1.78 : Z + 1); m.rotation.y = (d.ax ? Math.PI / 2 : 0) + a; m.updateMatrix(); m.matrixWorld.copy(m.matrix); }
  *near(who, d) { for (const a of who) if (a && !a.dead && Math.abs(a.x - d.x * 2 - 1) < 2.4 && Math.abs(a.z - d.z * 2 - 1) < 2.4 && Math.abs(a.y - d.y * 2) < 1.6) yield a; }

  /* ---------- every frame ---------- */
  tick(dt) {
    const L = this.L, g = L.game, h = g?.hero, m = L.map; if (this.dirty.size && h) { const l = [...this.dirty].sort((a, b) => this.far(a, h) - this.far(b, h)); let n = 0; const t0 = performance.now(); for (const k of l) { const x = (k % SN) * 16 + 8, z = ((k / SN) | 0) * 16 + 8; if (!m.loaded(x, z)) { this.dirty.delete(k); this.drop(k); continue; } if (n++ && performance.now() - t0 > 5) break; this.dirty.delete(k); this.build(k); } }
    if (!h) return; const e = L.e, t = e.target, V = e.V || 15, asp = e.w / e.h, hw = V * asp * 0.76 + 9, up = V * 1.06 + 9, dn = V * 0.62 + 20; const who = [h, ...(g.mates || [])];
    for (const s of this.sec.values()) { const see = s.x + 16 > t.x - hw && s.x < t.x + hw && s.z + 16 > t.z - up && s.z < t.z + dn; s.mesh.visible = see; for (const d of s.doors) { d.m.visible = see; if (!see) continue; const [w] = this.near(who, d); if (w && d.a < 0.02 && !d.on) { d.on = true; d.dir = (d.ax ? w.x > d.x * 2 + 1 : w.z < d.z * 2 + 1) ? 1 : -1; g.sfx('crate', { x: d.x * 2 + 1, z: d.z * 2 + 1 }, 0.35); } if (!w && d.on && d.a > 0.9) d.on = false; const a = damp(d.a, w ? 1 : 0, 9, dt); if (Math.abs(a - d.a) > 1e-4) { d.a = a; this.swing(d); } } }
    for (const p of this.pops) { p.t += dt; const u = Math.min(1, p.t / 0.2); p.q.w = u >= 1 ? 1 : 0.5 + 0.5 * u + Math.sin(u * Math.PI) * 0.17; if (u >= 1) p.q.x = 1e6; } if (this.pops.length) this.pops = this.pops.filter((p) => p.t < 0.2);
    this.inside(h, dt);
  }
  far(k, h) { return Math.abs((k % SN) * 16 + 8 - h.x) + Math.abs(((k / SN) | 0) * 16 + 8 - h.z); }

  /* ---------- inside a house ---------- */
  // First layer over a square that closes it off above, or 0.
  lid(x, l, z) { for (let y = l + 1; y <= TOPY; y++) { const c = this.V.at(x, y, z); if (!c) continue; const s = shapeOf(c); if (s === CUBE || s === SLAB || s === STAIR || s === ROOF || s === FLOOR) return y; } return 0; }
  // Squares under one ceiling, starting from where the hero stands: 'x,z' as number -> layer of the ceiling.
  hall(x, l, z, max = 900) { const V = this.V, o = new Map(), q = [[x, z]], open = (a, b) => { const c = V.at(a, l, b); if (!c) return l >= V.base(a, b); const s = shapeOf(c); return s === FLOOR || s === FENCE || s === SLAB || s === STAIR; }; if (!open(x, z)) return null; const y = this.lid(x, l, z); if (!y) return null; o.set(z * 4096 + x, y); while (q.length && o.size < max) { const [a, b] = q.pop(); for (let i = 0; i < 4; i++) { const u = a + DX[i], v = b + DZ[i], k = v * 4096 + u; if (o.has(k) || !open(u, v)) continue; const r = this.lid(u, l, v); if (!r) continue; o.set(k, r); q.push([u, v]); } } return o; }
  inside(h, dt) {
    const V = this.V, C = BU.uCut.value; let x = h.x >> 1, z = h.z >> 1; const l = Math.floor((h.gy + 0.7) / 2), key = x + ',' + z + ',' + l + ',' + this.stamp;
    if (key !== this.at_) { this.at_ = key; let r = null; if (V.some(h.x, h.z)) { r = this.hall(x, l, z); if (!r && V.at(x, l, z)) { const u = h.x - x * 2, v = h.z - z * 2; if (Math.min(u, 2 - u) < Math.min(v, 2 - v)) x += u < 1 ? -1 : 1; else z += v < 1 ? -1 : 1; r = this.hall(x, l, z); } } if (r) { this.paint(r, l); this.room = r; this.roomL = l; } else this.room = null; }
    this.open = clamp(this.open + (this.room ? dt : -dt) * 6); C.w = this.open * 1.05;
    // is the hero hidden behind a house?
    let hid = 0; if (!this.room && V.total) for (let i = 1; i < 26; i++) { const d = i * 0.45; if (V.solid(h.x, h.y + 1.25 + d, h.z + d, 1)) { hid = 1; break; } } BU.uHid.value = clamp(BU.uHid.value + (hid ? dt : -dt) * 5);
  }
  // Decide how high everything around the room may stand.
  paint(r, l) {
    const V = this.V, D = this.cutD, C = BU.uCut.value; let mx = 0, mz = 0; for (const k of r.keys()) { mx += k % 4096; mz += (k / 4096) | 0; } const ox = Math.round(mx / r.size) - CUT / 2, oz = Math.round(mz / r.size) - CUT / 2; D.fill(255); const q = (y) => clamp(Math.round((y + 2) * 8), 0, 254), at = (x, z) => (z - oz) * CUT + x - ox, ok = (x, z) => x >= ox && z >= oz && x < ox + CUT && z < oz + CUT, low = (x, z, v) => { if (ok(x, z)) { const i = at(x, z); if (v < D[i]) D[i] = v; } }, F = Math.max(l, 0) * 2;
    for (const [k, y] of r) { const x = k % 4096, z = (k / 4096) | 0, v = q(y * 2); for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const a = x + i, b = z + j, n = b * 4096 + a; if (r.has(n)) continue; if (Math.max(Math.abs(i), Math.abs(j)) === 2) { let c = 0; for (let e = y; e <= Math.min(TOPY, y + 1); e++) c ||= V.at(a, e, b); if (c && shapeOf(c) !== ROOF) continue; } low(a, b, V.at(a, y - 1, b) ? v : q(y * 2 - 0.5)); } low(x, z, v); }
    // what stands south of a room would hide its floor
    for (const k of r.keys()) { const x = k % 4096, z = (k / 4096) | 0; for (let j = 1; j < 7; j++) { if (r.has((z + j) * 4096 + x)) break; if (j === 1 && !(V.at(x, l, z + 1) && V.at(x, l + 1, z + 1))) { continue; } low(x, z + j, q(F + 0.35 + (j - 1) * 2)); if (j === 1) for (const i of [-1, 1]) if (!r.has((z + 1) * 4096 + x + i) && !r.has(z * 4096 + x + i)) low(x + i, z + 1, q(F + 0.35)); } }
    C.x = ox; C.y = oz; this.cutT.needsUpdate = true;
  }
  // Would something at this height be hidden because the hero is on a lower floor of the same house?
  hides(x, y, z) { if (!this.room || this.open < 0.5) return false; const y0 = this.room.get((z >> 1) * 4096 + (x >> 1)); return !!y0 && y > y0 * 2 - 0.3; }
  dispose() { for (const k of [...this.sec.keys()]) this.drop(k); this.L.e.scene.remove(this.group); this.mat.dispose(); this.dep.dispose(); this.cutT.dispose(); BU.uCut.value.w = 0; BU.uHid.value = 0; for (const q of BU.uPop.value) q.x = 1e6; }
}
void codeOf;
