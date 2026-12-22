// A map is authored in tile units (1 tile = 2 world units) with painting helpers, then turned into
// fine-grained fields: level masks, distance fields for collision, and textures for the ground shader.
import { clamp, fbm, noise2, rng, hashStr } from '../core/math.js';

export const TILE = 2, LH = 2, SUB = 4, CELL = TILE / SUB, PAD = 2, WATER = -1, VOID = -2, PAGE_Y = -1.05, WATER_Y = -0.55;
const TINT = { wheat: [1, 0.8, 0.4], corn: [0.85, 0.82, 0.36] };
export const N_ = 1, E_ = 2, S_ = 3, W_ = 4; // which side of a ramp is high

export class GameMap {
  // ox, oz: tile of the map's corner in the world it is a part of. pad: extra tiles around it.
  constructor(id, w, h, { seed, soft = 2, wob = 0.34, fill = 0, theme = 'meadow', ox = 0, oz = 0, pad = PAD } = {}) {
    this.id = id; this.w = w; this.h = h; this.seed = seed ?? hashStr(id) % 9973; this.soft = soft; this.wob = wob; this.theme = theme; this.pad = pad; this.tx = ox - pad; this.tz = oz - pad; this.ix = ox * SUB; this.iz = oz * SUB;
    this.cw = (w + pad * 2) * SUB; this.ch = (h + pad * 2) * SUB; this.org = this.tx * TILE; this.orgz = this.tz * TILE; this.ww = w * TILE; this.wh = h * TILE;
    const n = this.cw * this.ch; this.lv = new Int8Array(n).fill(VOID); this.rampId = new Uint8Array(n); this.deck = new Uint8Array(n);
    this.pathF = new Float32Array(n).fill(-4); this.stoneF = new Float32Array(n).fill(-4); this.inkF = new Float32Array(n).fill(-4);
    this.ramps = []; this.decks = []; this.props = []; this.ents = []; this.lights = []; this.zones = []; this.colliders = []; this.boxes = []; this.keep = []; this.r = rng(this.seed); this.marks = {};
    if (fill > VOID) this.land(0, 0, w, h, fill);
  }
  // --- painting (tile units) ---
  each(x0, z0, x1, z1, fn) {
    const X = this.tx, Z = this.tz, i0 = clamp(Math.floor((x0 - X) * SUB), 0, this.cw - 1), i1 = clamp(Math.ceil((x1 - X) * SUB) - 1, 0, this.cw - 1), j0 = clamp(Math.floor((z0 - Z) * SUB), 0, this.ch - 1), j1 = clamp(Math.ceil((z1 - Z) * SUB) - 1, 0, this.ch - 1); if (x1 < X || z1 < Z || x0 > X + this.cw / SUB || z0 > Z + this.ch / SUB) return this;
    for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) fn(j * this.cw + i, (i + 0.5) / SUB + X, (j + 0.5) / SUB + Z); return this;
  }
  land(x, z, w, h, lv = 0) { return this.each(x, z, x + w, z + h, (k, tx, tz) => { if (tx >= x && tx < x + w && tz >= z && tz < z + h) this.lv[k] = lv; }); }
  blob(cx, cz, rx, rz, lv = 0, { wob = 0.16, p = 2.4, only } = {}) {
    const s = this.seed + cx * 7 + cz * 13; return this.each(cx - rx * 1.4, cz - rz * 1.4, cx + rx * 1.4, cz + rz * 1.4, (k, tx, tz) => {
      if (!this.world && (tx < 0 || tz < 0 || tx >= this.w || tz >= this.h)) return; const dx = (tx - cx) / rx, dz = (tz - cz) / rz, a = Math.atan2(dz, dx); const n = 1 + (noise2(Math.cos(a) * 1.7 + 9, Math.sin(a) * 1.7 + 9, s) - 0.5) * 2 * wob;
      if (Math.pow(Math.abs(dx), p) + Math.pow(Math.abs(dz), p) < Math.pow(n, p) && (only === undefined || this.lv[k] === only)) this.lv[k] = lv; });
  }
  poly(pts, lv = 0) {
    const xs = pts.map((p) => p[0]), zs = pts.map((p) => p[1]); return this.each(Math.min(...xs), Math.min(...zs), Math.max(...xs), Math.max(...zs), (k, x, z) => { let c = false; for (let i = 0, j = pts.length - 1; i < pts.length; j = i++) { const [xi, zi] = pts[i], [xj, zj] = pts[j]; if (zi > z !== zj > z && x < ((xj - xi) * (z - zi)) / (zj - zi) + xi) c = !c; } if (c) this.lv[k] = lv; });
  }
  // Distance (in world units) from a smoothed polyline; fn(cell, distance)
  line(pts, reach, fn, smooth = true) {
    const P = smooth && pts.length > 2 ? spline(pts) : pts;
    const x0 = Math.min(...P.map((p) => p[0])) - reach, x1 = Math.max(...P.map((p) => p[0])) + reach, z0 = Math.min(...P.map((p) => p[1])) - reach, z1 = Math.max(...P.map((p) => p[1])) + reach;
    return this.each(x0, z0, x1, z1, (k, x, z) => { let m = 1e9; for (let i = 1; i < P.length; i++) { const ax = P[i - 1][0], az = P[i - 1][1], bx = P[i][0] - ax, bz = P[i][1] - az, t = clamp(((x - ax) * bx + (z - az) * bz) / (bx * bx + bz * bz || 1)), dx = x - ax - bx * t, dz = z - az - bz * t, d = dx * dx + dz * dz; if (d < m) m = d; } if (P.length === 1) m = (x - P[0][0]) ** 2 + (z - P[0][1]) ** 2; m = Math.sqrt(m); if (m < reach) fn(k, m * TILE); });
  }
  river(pts, width = 3, lv = WATER) { const s = this.seed + 5; return this.line(pts, width, (k, d) => { const x = (k % this.cw) + this.ix, z = ((k / this.cw) | 0) + this.iz; if (d < width * (0.92 + (noise2(x * 0.09, z * 0.09, s) - 0.5) * 0.4) && this.inside(k)) this.lv[k] = lv; }); }
  inside(k) { if (this.world) return true; const x = (k % this.cw) / SUB - PAD, z = ((k / this.cw) | 0) / SUB - PAD; return x >= 0 && z >= 0 && x < this.w && z < this.h; }
  path(pts, width = 1.5) { return this.line(pts, width + 2, (k, d) => { this.pathF[k] = Math.max(this.pathF[k], width - d); }); }
  plaza(x, z, rx, rz = rx) { return this.each(x - rx - 2, z - rz - 2, x + rx + 2, z + rz + 2, (k, tx, tz) => { const d = Math.hypot((tx - x) / rx, (tz - z) / rz); this.pathF[k] = Math.max(this.pathF[k], (1 - d) * Math.min(rx, rz) * TILE); }); }
  stone(x, z, w, h) { return this.each(x - 2, z - 2, x + w + 2, z + h + 2, (k, tx, tz) => { const d = Math.min(tx - x, x + w - tx, tz - z, z + h - tz) * TILE; this.stoneF[k] = Math.max(this.stoneF[k], d); }); }
  stoneRound(x, z, rx, rz = rx) { return this.each(x - rx - 2, z - rz - 2, x + rx + 2, z + rz + 2, (k, tx, tz) => { const d = Math.hypot((tx - x) / rx, (tz - z) / rz); this.stoneF[k] = Math.max(this.stoneF[k], (1 - d) * Math.min(rx, rz) * TILE); }); }
  ink(pts, width = 0.62, smooth = true) { return this.line(pts, width + 2, (k, d) => { this.inkF[k] = Math.max(this.inkF[k], width - d); }, smooth); }
  inkRing(x, z, r, width = 0.62) { const p = []; for (let i = 0; i <= 32; i++) p.push([x + Math.cos((i / 32) * Math.PI * 2) * r, z + Math.sin((i / 32) * Math.PI * 2) * r]); return this.ink(p, width, false); }
  // A hole: cannot be walked in 3D, but the page is whole again in 2D.
  hole(x, z, w, h) { this.pit ||= new Uint8Array(this.cw * this.ch); return this.each(x, z, x + w, z + h, (k, tx, tz) => { if (tx >= x && tx < x + w && tz >= z && tz < z + h) { this.lv[k] = VOID; this.pit[k] = 1; } }); }
  chasm(cx, cz, rx, rz, o = {}) { this.pit ||= new Uint8Array(this.cw * this.ch); const was = this.lv.slice(); this.blob(cx, cz, rx, rz, VOID, o); for (let k = 0; k < was.length; k++) if (was[k] !== VOID && this.lv[k] === VOID) this.pit[k] = 1; return this; }
  rift(pts, width) { this.pit ||= new Uint8Array(this.cw * this.ch); const was = this.lv.slice(); this.river(pts, width, VOID); for (let k = 0; k < was.length; k++) if (was[k] !== VOID && this.lv[k] === VOID) this.pit[k] = 1; return this; }
  // Stairs: a rectangle of tiles that climbs one level towards `dir`.
  ramp(x, z, w, h, dir, from = 0) { const id = this.ramps.push({ x, z, w, h, dir, from }); this.each(x, z, x + w, z + h, (k, tx, tz) => { if (tx >= x && tx < x + w && tz >= z && tz < z + h) { this.lv[k] = from; this.rampId[k] = id; } }); return this; }
  // A plank deck over water or a pit: walkable at level `lv`.
  bridge(x, z, w, h, lv = 0) { this.decks.push({ x, z, w, h, lv }); return this.each(x, z, x + w, z + h, (k, tx, tz) => { if (tx >= x && tx < x + w && tz >= z && tz < z + h && this.lv[k] < 0) this.deck[k] = lv + 1; }); }
  // --- content ---
  prop(name, x, z, o = {}) { this.props.push({ name, x: x * TILE, z: z * TILE, r: 0, s: 1, tint: TINT[name], ...o }); return this; }
  ent(type, x, z, o = {}) { this.ents.push({ type, x: x * TILE, z: z * TILE, ...o }); return this; }
  light(x, z, color, r = 9, y = 2.4) { this.lights.push({ x: x * TILE, z: z * TILE, y, r, color }); return this; }
  mark(name, x, z) { this.marks[name] = { x: x * TILE, z: z * TILE }; return this; }
  clear(x, z, r) { this.keep.push([x * TILE, z * TILE, r * TILE]); return this; } // keep scattered props away

  // --- queries (world units) ---
  cellAt(x, z) { const i = Math.floor((x - this.org) / CELL), j = Math.floor((z - this.orgz) / CELL); return i < 0 || j < 0 || i >= this.cw || j >= this.ch ? -1 : j * this.cw + i; }
  sample(F, x, z) { // bilinear, cell-centred
    const fx = clamp((x - this.org) / CELL - 0.5, 0, this.cw - 1.001), fz = clamp((z - this.orgz) / CELL - 0.5, 0, this.ch - 1.001), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = j * this.cw + i;
    return (F[k] * (1 - u) + F[k + 1] * u) * (1 - v) + (F[k + this.cw] * (1 - u) + F[k + this.cw + 1] * u) * v;
  }
  rampAt(x, z) { const k = this.cellAt(x, z); return k < 0 ? null : this.rampId[k] ? this.ramps[this.rampId[k] - 1] : null; }
  rampH(r, x, z) { const u = (x / TILE - r.x) / r.w, v = (z / TILE - r.z) / r.h, t = r.dir === N_ ? 1 - v : r.dir === S_ ? v : r.dir === E_ ? u : 1 - u; return (r.from + clamp(t)) * LH; }
  // Level under a point: -2 void, -1 water, else ground level. Ramps count as their upper level.
  levelAt(x, z) { const k = this.cellAt(x, z); if (k < 0) return VOID; if (this.rampId[k]) return this.ramps[this.rampId[k] - 1].from + 1; return this.clv[k]; }
  heightAt(x, z) { const k = this.cellAt(x, z); if (k < 0) return PAGE_Y; const id = this.rampId[k]; if (id) return this.rampH(this.ramps[id - 1], x, z); const l = this.clv[k]; return l >= 0 ? l * LH : l === WATER ? WATER_Y : PAGE_Y; }

  build() {
    const { cw, ch } = this, n = cw * ch; let max = 0; for (let k = 0; k < n; k++) if (this.lv[k] > max) max = this.lv[k]; this.maxLv = max;
    const calm = new Float32Array(n).fill(1); // no wobble next to stairs and bridges, so edges meet cleanly
    for (const r of [...this.ramps, ...this.decks]) this.each(r.x - 2, r.z - 2, r.x + r.w + 2, r.z + r.h + 2, (k, x, z) => { const d = Math.max(r.x - x, x - r.x - r.w, r.z - z, z - r.z - r.h, 0); calm[k] = Math.min(calm[k], clamp((d - 0.8) / 1.1)); });
    const nz = new Float32Array(n); for (let j = 0; j < ch; j++) for (let i = 0; i < cw; i++) { const k = j * cw + i; nz[k] = ((fbm(i * 0.11, j * 0.11, this.seed, 3) - 0.5) * 1.5 + (noise2(i * 0.42, j * 0.42, this.seed + 3) - 0.5) * 0.35) * this.wob * calm[k]; }
    this.F = []; const mask = new Float32Array(n), tmp = new Float32Array(n), hard = new Float32Array(n);
    for (let L = 0; L <= max; L++) { for (let k = 0; k < n; k++) hard[k] = mask[k] = this.lv[k] >= L ? 1 : 0; blur(hard, tmp, cw, ch, 1); blur(mask, tmp, cw, ch, this.soft); if (this.soft > 1) blur(mask, tmp, cw, ch, this.soft); const f = new Float32Array(n); for (let k = 0; k < n; k++) f[k] = calm[k] < 1 ? hard[k] + (clamp(mask[k] + nz[k] * 4 * mask[k] * (1 - mask[k]), 0, 1) - hard[k]) * calm[k] : clamp(mask[k] + nz[k] * 4 * mask[k] * (1 - mask[k]), 0, 1); this.F.push(f); }
    for (let L = 1; L <= max; L++) for (let k = 0; k < n; k++) this.F[L][k] = Math.min(this.F[L][k], this.F[L - 1][k]);
    this.clv = new Int8Array(n); for (let k = 0; k < n; k++) { let l = -1; while (l < max && this.F[l + 1][k] > 0.5) l++; if (l < 0) l = this.nearWet(k) ? WATER : VOID; if (this.deck[k] && l < 0) l = this.deck[k] - 1; if (this.rampId[k]) l = this.ramps[this.rampId[k] - 1].from; this.clv[k] = l; }
    this.sdf3 = []; const m = new Uint8Array(n), rails = this.railMask();
    for (let L = 0; L <= max; L++) { for (let k = 0; k < n; k++) { const r = this.rampId[k], ok = r ? this.ramps[r - 1].from === L || this.ramps[r - 1].from + 1 === L : this.clv[k] >= 0 && this.clv[k] <= L; m[k] = !ok || rails[k] ? 1 : 0; } this.sdf3.push(smoothSdf(signed(m, cw, ch), cw, ch)); }
    // the page edge; in dungeons the rock around the rooms is solid in both dimensions
    for (let k = 0; k < n; k++) m[k] = this.inside(k) && (!this.dungeon || this.lv[k] > VOID || this.pit?.[k]) ? 0 : 1; const e = signed(m, cw, ch); this.edgeSdf = e; this.sdf2 = new Float32Array(n); for (let k = 0; k < n; k++) this.sdf2[k] = Math.min(e[k], -this.inkF[k]);
    // valid standing ground for popping back out of 2D
    for (let k = 0; k < n; k++) m[k] = this.clv[k] < 0 || rails[k] ? 1 : 0; this.dry = signed(m, cw, ch);
    for (let k = 0; k < n; k++) m[k] = this.clv[k] === WATER ? 0 : 1; this.shore = smoothSdf(signed(m, cw, ch), cw, ch);
    this.ao = new Float32Array(n).fill(4); for (let L = 0; L <= max; L++) { if (L === max) break; for (let k = 0; k < n; k++) m[k] = this.F[L + 1][k] > 0.5 ? 1 : 0; const s = signed(m, cw, ch); for (let k = 0; k < n; k++) if (this.clv[k] === L && !this.rampId[k]) this.ao[k] = Math.max(0, s[k]); }
    return this;
  }
  nearWet(k) { if (this.lv[k] === WATER) return true; if (this.lv[k] === VOID) return false; const x = k % this.cw, z = (k / this.cw) | 0; for (let r = 1; r < 6; r++) for (let a = 0; a < 8; a++) { const i = x + Math.round(Math.cos(a * 0.785) * r), j = z + Math.round(Math.sin(a * 0.785) * r); if (i < 0 || j < 0 || i >= this.cw || j >= this.ch) return false; const l = this.lv[j * this.cw + i]; if (l === WATER) return true; if (l === VOID) return false; } return false; }
  // Thin blockers along the sides of stairs, so they are entered from the ends only.
  railMask() {
    const m = new Uint8Array(this.cw * this.ch); for (const r of this.ramps) { const ns = r.dir === N_ || r.dir === S_; for (const side of [0, 1]) { const x = ns ? r.x + (side ? r.w : -0.25) : r.x, z = ns ? r.z : r.z + (side ? r.h : -0.25), w = ns ? 0.25 : r.w, h = ns ? r.h : 0.25; const cut = 0.45, x2 = !ns && r.dir === E_ ? x + cut : x, w2 = ns ? w : w - cut, z2 = ns && r.dir === S_ ? z + cut : z, h2 = ns ? h - cut : h; this.each(x2 + 0.01, z2 + 0.01, x2 + w2 - 0.01, z2 + h2 - 0.01, (k) => { m[k] = 1; }); } } return m;
  }
}

export function spline(pts) { const o = []; for (let i = 0; i < pts.length - 1; i++) { const a = pts[Math.max(0, i - 1)], b = pts[i], c = pts[i + 1], d = pts[Math.min(pts.length - 1, i + 2)]; for (let s = 0; s < 6; s++) { const t = s / 6, t2 = t * t, t3 = t2 * t; o.push([0, 1].map((q) => 0.5 * (2 * b[q] + (c[q] - a[q]) * t + (2 * a[q] - 5 * b[q] + 4 * c[q] - d[q]) * t2 + (3 * b[q] - a[q] - 3 * c[q] + d[q]) * t3))); } } o.push(pts[pts.length - 1].slice(0, 2)); return o; }
export function blur(a, t, w, h, r) {
  const n = 2 * r + 1; for (let j = 0; j < h; j++) { let s = 0; const o = j * w; for (let i = -r; i <= r; i++) s += a[o + clamp(i, 0, w - 1)]; for (let i = 0; i < w; i++) { t[o + i] = s / n; s += a[o + Math.min(w - 1, i + r + 1)] - a[o + Math.max(0, i - r)]; } }
  for (let i = 0; i < w; i++) { let s = 0; for (let j = -r; j <= r; j++) s += t[clamp(j, 0, h - 1) * w + i]; for (let j = 0; j < h; j++) { a[j * w + i] = s / n; s += t[Math.min(h - 1, j + r + 1) * w + i] - t[Math.max(0, j - r) * w + i]; } }
}
// Exact squared distance transform (Felzenszwalb), then a signed distance in world units: positive where the mask is 0.
function edt(f, w, h) {
  const m = Math.max(w, h), d = new Float64Array(m), v = new Int32Array(m), z = new Float64Array(m + 1), g = new Float64Array(m);
  const run = (n) => { let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20; for (let q = 1; q < n; q++) { let s; do { const r = v[k]; s = (g[q] + q * q - (g[r] + r * r)) / (2 * q - 2 * r); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = 1e20; } k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; const r = v[k]; d[q] = (q - r) * (q - r) + g[r]; } };
  for (let i = 0; i < w; i++) { for (let j = 0; j < h; j++) g[j] = f[j * w + i]; run(h); for (let j = 0; j < h; j++) f[j * w + i] = d[j]; }
  for (let j = 0; j < h; j++) { for (let i = 0; i < w; i++) g[i] = f[j * w + i]; run(w); for (let i = 0; i < w; i++) f[j * w + i] = d[i]; } return f;
}
export function signed(mask, w, h) {
  const n = w * h, a = new Float64Array(n), b = new Float64Array(n), o = new Float32Array(n); for (let k = 0; k < n; k++) { a[k] = mask[k] ? 0 : 1e9; b[k] = mask[k] ? 1e9 : 0; } edt(a, w, h); edt(b, w, h);
  for (let k = 0; k < n; k++) o[k] = clamp(mask[k] ? -(Math.sqrt(b[k]) - 0.5) : Math.sqrt(a[k]) - 0.5, -60, 60) * CELL; return o;
}
export function smoothSdf(s, w, h) { const t = new Float32Array(s.length); blur(s, t, w, h, 1); return s; }
