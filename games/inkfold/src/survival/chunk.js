// One piece of the island: 24 x 24 tiles and a margin, painted from the world's data and turned into the same fields a
// story map has. One instance is used for every chunk in turn, so walking around allocates next to nothing.
import { GameMap, TILE, SUB, CELL, WATER, N_, E_, W_, blur } from '../world/map.js';
import { CT, GS } from './world.js';
import { PLACE } from './places.js';
import { clamp, fbm, noise2, rng, TAU } from '../core/math.js';
import { noiseAt } from '../core/noise.js';
import { COL } from '../world/shapes.js';

export const CP = 3, CW = (CT + CP * 2) * SUB, CN = CW * CW, MAXL = 3, I0 = CP * SUB, I1 = I0 + CT * SUB;
const LV = [0.575, 0.655, 0.735]; // where the hill noise steps up a level

// What grows where. tree/rock/small: models; t, r, s: how much of it; ore: [node, share of the rocks].
export const FLORA = [
  { tree: ['ptree_a', 'ptree_b', 'ptree_c', 'puff_a', 'puff_b', 'puff_c', 'oak'], t: 0.5, small: ['puff_bush', 'bush', 'bush_b', 'flower_p', 'flower_r', 'flower_y', 'flower_y', 'fern', 'berry', 'berry'], s: 0.15, rock: ['rock_a', 'rock_b', 'rock_c'], r: 0.05, ore: [['ore_copper', 0.22], ['ore_coal', 0.1]], shore: ['reed_a', 'reed_b'] },
  { tree: ['ptree_a', 'ptree_b', 'ptree_b', 'puff_a', 'puff_b', 'fir', 'pine', 'tree_fat'], t: 0.95, small: ['fern', 'fern', 'mushroom_r', 'mushroom_t', 'mushroom_t', 'bush', 'bush_b', 'stump', 'log', 'berry'], s: 0.19, rock: ['rock_a', 'rock_d', 'rock_e'], r: 0.045, ore: [['ore_copper', 0.14], ['ore_iron', 0.2], ['ore_coal', 0.08]], shore: ['reed_a', 'reed_b'] },
  { tree: ['dead_tree_l', 'dead_tree_m', 'dead_tree_s', 'maple_l', 'maple_m', 'maple_s'], t: 0.5, small: ['pumpkin', 'pumpkin_small', 'pumpkin_small', 'skull_candle', 'bone_a', 'bone_b', 'grave_wood_b', 'mushroom_t', 'grave_broken', 'fern'], s: 0.13, rock: ['rock_d', 'rock_e'], r: 0.05, ore: [['ore_iron', 0.24], ['ore_coal', 0.2], ['ore_ink', 0.06]], shore: ['reed_a'] },
  { tree: ['ptree_b', 'ptree_a', 'fir', 'pine', 'pine', 'dead_tree_s'], t: 0.42, small: ['stump', 'log', 'bush', 'berry_ice', 'rock_c'], s: 0.06, rock: ['rock_a', 'rock_b', 'rock_c', 'rock_d', 'rock_e'], r: 0.09, ore: [['ore_iron', 0.16], ['ore_silver', 0.18], ['ore_coal', 0.1], ['ore_crystal', 0.05]], shore: [] },
  { tree: ['dead_tree_l', 'dead_tree_m', 'maple_m', 'maple_s', 'maple_s', 'dead_tree_s'], t: 0.36, small: ['stump', 'bone_a', 'skull', 'fern', 'bush', 'pepper', 'pepper'], s: 0.09, rock: ['rock_b', 'rock_d', 'rock_e'], r: 0.08, ore: [['ore_silver', 0.12], ['ore_ink', 0.2], ['ore_coal', 0.16], ['ore_crystal', 0.05]], shore: ['reed_a'] },
  { tree: ['type_g', 'type_n', 'type_m', 'type_d', 'maple_l', 'maple_m', 'column'], t: 0.3, small: ['rubble', 'candles', 'barrier_half', 'flower_r', 'stool', 'rose'], s: 0.07, rock: ['rock_a', 'rock_d', 'rubble_l'], r: 0.07, ore: [['ore_ink', 0.16], ['ore_star', 0.14], ['ore_crystal', 0.07]], shore: [] },
];

/* ---------- distance transform on the fixed grid (Meijster), squared, in cells ---------- */
const GI = new Int32Array(CN), SI = new Int32Array(CW), TI = new Int32Array(CW), DA = new Int32Array(CN), DB = new Int32Array(CN), TMP = new Float32Array(CN), HARD = new Float32Array(CN), CALM = new Float32Array(CN), NZ = new Float32Array(CN), RV = new Float32Array(CN), MASK = new Uint8Array(CN);
function dt(mask, v, out) {
  const n = CW, G = GI; for (let i = 0; i < n; i++) { let g = 9999; for (let j = 0, k = i; j < n; j++, k += n) { g = mask[k] === v ? 0 : g + 1; G[k] = g; } for (let j = n - 2, k = i + (n - 2) * n; j >= 0; j--, k -= n) { const q = G[k + n] + 1; if (q < G[k]) G[k] = q; } }
  for (let j = 0; j < n; j++) { const o = j * n; let q = 0; SI[0] = 0; TI[0] = 0; for (let u = 1; u < n; u++) { const gu = G[o + u], g2 = gu * gu; while (q >= 0) { const t = TI[q], s = SI[q], a = t - s, b = t - u, gs = G[o + s]; if (a * a + gs * gs > b * b + g2) q--; else break; } if (q < 0) { q = 0; SI[0] = u; TI[0] = 0; } else { const i = SI[q], gi = G[o + i], w = 1 + Math.floor((u * u - i * i + g2 - gi * gi) / (2 * (u - i))); if (w < n) { q++; SI[q] = u; TI[q] = w; } } } for (let u = n - 1; u >= 0; u--) { const s = SI[q], a = u - s, g = G[o + s]; out[o + u] = a * a + g * g; if (u === TI[q]) q--; } }
}
// Signed distance in world units, positive where the mask is 0. sm: smooth it a little.
function sdf(mask, out, sm) { let c = 0; for (let k = 0; k < CN; k++) c += mask[k]; if (c === 0 || c === CN) return out.fill(c ? -30 : 30); dt(mask, 1, DA); dt(mask, 0, DB); for (let k = 0; k < CN; k++) { const v = mask[k] ? 0.5 - Math.sqrt(DB[k]) : Math.sqrt(DA[k]) - 0.5; out[k] = (v < -60 ? -60 : v > 60 ? 60 : v) * CELL; } if (sm) blur(out, TMP, CW, CW, 1); return out; }

// Wobble for the edges of cut paper: a repeating patch, made once.
let WOB = null; const WN = 256;
function wobble() { if (WOB) return WOB; WOB = new Float32Array(WN * WN); const lat = (per, s) => { const r = rng(s), g = new Float32Array(per * per).map(() => r()); return (x, y) => { const fx = (x / WN) * per, fy = (y / WN) * per, i = fx | 0, j = fy | 0, u = fx - i, v = fy - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), q = (p, w) => g[(w % per) * per + (p % per)]; return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b; }; }, A = lat(28, 5), B = lat(57, 6), C = lat(115, 7), D = lat(107, 8); for (let j = 0; j < WN; j++) for (let i = 0; i < WN; i++) WOB[j * WN + i] = ((A(i, j) * 0.5 + B(i, j) * 0.25 + C(i, j) * 0.125) / 0.875 - 0.5) * 1.5 + (D(i, j) - 0.5) * 0.35; return WOB; }
const h32 = (x, y, s) => { let h = Math.imul(x | 0, 374761393) + Math.imul(y | 0, 668265263) + Math.imul(s | 0, 974711); h = Math.imul(h ^ (h >>> 13), 1274126177); h ^= h >>> 16; return h >>> 0; };
// A few independent random numbers for a lattice point.
const RR = new Float32Array(6); const rnds = (x, y, s) => { let h = h32(x, y, s); for (let i = 0; i < 6; i++) { h = Math.imul(h ^ (h >>> 15), 2246822519) + 1; h ^= h >>> 13; RR[i] = (h >>> 0) / 4294967296; h = Math.imul(h, 3266489917); } return RR; };

const LN = CW / 2 + 1, LD = new Float32Array(LN * LN), LH_ = new Float32Array(LN * LN);
const J1 = 0.0105, J2 = 0.071;

export class ChunkMap extends GameMap {
  constructor(world) {
    super('chunk', CT, CT, { seed: world.seed % 9973, pad: CP }); this.world = world; this.maxLv = 0; const f = () => new Float32Array(CN); this.clv = new Int8Array(CN); this.F = [f(), f(), f(), f()]; this.sdf3 = [f(), f(), f(), f()]; this.sdf2 = f(); this.dry = f(); this.shore = f(); this.ao = f(); this.edgeSdf = f(); this.rail = new Uint8Array(CN); this.sea = f(); wobble();
  }
  reset(cx, cz) {
    this.cx = cx; this.cz = cz; const ox = (this.ox = cx * CT), oz = (this.oz = cz * CT); this.tx = ox - CP; this.tz = oz - CP; this.ix = ox * SUB; this.iz = oz * SUB; this.org = this.tx * TILE; this.orgz = this.tz * TILE;
    this.lv.fill(0); this.rampId.fill(0); this.deck.fill(0); this.pathF.fill(-4); this.stoneF.fill(-4); this.inkF.fill(-4); this.rail.fill(0); for (const k of ['ramps', 'decks', 'props', 'ghosts', 'ents', 'lights', 'keep', 'boxes', 'holds']) this[k] = []; this.r = rng(h32(cx, cz, this.world.seed + 5)); this.nc = this.world.near[cz * this.world.nc + cx] || EMPTY; this.poi = null; return this;
  }
  // Only what stands inside this chunk is kept: every chunk a place touches runs the same drawing.
  mine(x, z) { return x >= this.ox && z >= this.oz && x < this.ox + CT && z < this.oz + CT; }
  prop(name, x, z, o = {}) { const q = this.poi ? this.poi.q++ : -1; if (this.mine(x, z)) super.prop(name, x, z, { pid: q < 0 ? undefined : `${this.poi.id}:${q}`, ...o }); else this.ghost(name, x, z, o.s ?? 1); return this; }
  // Just outside: only its contact shade is drawn here.
  ghost(name, x, z, s) { const r = (COL[name]?.shade || 0) * s; if (r && x > this.ox - 2 && z > this.oz - 2 && x < this.ox + CT + 2 && z < this.oz + CT + 2) this.ghosts.push({ x: x * TILE, z: z * TILE, shade: r }); }
  ent(type, x, z, o = {}) { const q = this.poi ? this.poi.e++ : -1; if (this.mine(x, z)) super.ent(type, x, z, { id: o.id ?? (q < 0 ? undefined : 'e' + q), poi: this.poi?.p, ...o }); return this; }
  light(x, z, c, r, y) { if (this.mine(x, z)) super.light(x, z, c, r, y); return this; }
  lvAt(x, z) { const i = Math.floor((x - this.tx) * SUB), j = Math.floor((z - this.tz) * SUB); return i < 0 || j < 0 || i >= CW || j >= CW ? -9 : this.lv[j * CW + i]; }
  ki(x, z) { const i = Math.floor((x - this.tx) * SUB), j = Math.floor((z - this.tz) * SUB); return i < 0 || j < 0 || i >= CW || j >= CW ? -1 : j * CW + i; }
  // The region under a point, with the same torn border the ground shader draws.
  region(x, z) { const W = this.world, u = x * TILE, v = z * TILE, a = (c) => (noiseAt(u * J1, v * J1, c) - 0.5) * 0.5, q = a(0) + (noiseAt(u * J2, v * J2, 1) - 0.5) * 0.2, w = a(1) + (noiseAt(u * J2, v * J2, 0) - 0.5) * 0.2, e = a(2) + (noiseAt(u * J2, v * J2, 2) - 0.5) * 0.2, o = [q, -q, w, -w, e, -e]; let b = 0, m = -9; for (let i = 0; i < 6; i++) { const s = W.at(W.W, x, z, i, 8) / 255 + o[i]; if (s > m) { m = s; b = i; } } return b; }

  // Everything, step by step; the caller decides how much to do per frame.
  *make(cx, cz) { this.reset(cx, cz); yield* this.ground(); yield* this.places(); this.stairs(); yield; yield* this.fields(); yield* this.scatter(); }

  *ground() {
    const W = this.world, s = W.seed, { tx, tz, lv, pathF, sea } = this, near = this.nc;
    for (let b = 0; b < LN; b++) { for (let a = 0; a < LN; a++) { const x = tx + a / 2, z = tz + b / 2, k = b * LN + a, d = W.at(W.D, x, z) - Math.hypot(Math.max(0, -x, x - W.size), Math.max(0, -z, z - W.size)) + (fbm(x * 0.085, z * 0.085, s + 101, 3) - 0.5) * 9 + (noise2(x * 0.31, z * 0.31, s + 104) - 0.5) * 1.5; LD[k] = d; if (d < -1) { LH_[k] = 0; continue; } const c = clamp((W.at(W.C, x, z) - 2) / 6) * clamp((d - 3.5) / 6); LH_[k] = c <= 0 ? 0 : fbm(x * 0.036, z * 0.036, s + 111, 3) + (noise2(x * 0.14, z * 0.14, s + 115) - 0.5) * 0.06 + W.at(W.H, x, z) - (1 - c) * 0.5; } if (b % 16 === 15) yield; }
    RV.fill(99); for (const q of near.river) this.seg(q, Math.max(q[4], q[5]) * 1.25 + 2.5, (k, d, t) => { const w = q[4] + (q[5] - q[4]) * t; d -= w; if (d < RV[k]) RV[k] = d; }); yield;
    for (const l of near.lake) this.each(l.x - l.r * 1.4 - 3, l.z - l.r * 1.4 - 3, l.x + l.r * 1.4 + 3, l.z + l.r * 1.4 + 3, (k, x, z) => { const d = Math.hypot(x - l.x, z - l.z) - l.r; if (d < RV[k]) RV[k] = d; });
    for (let j = 0; j < CW; j++) { const fj = (j + 0.5) / 2, b = fj | 0, v = fj - b, z = tz + (j + 0.5) / SUB; for (let i = 0; i < CW; i++) { const fi = (i + 0.5) / 2, a = fi | 0, u = fi - a, q = b * LN + a, k = j * CW + i, L = (F) => (F[q] * (1 - u) + F[q + 1] * u) * (1 - v) + (F[q + LN] * (1 - u) + F[q + LN + 1] * u) * v, d = L(LD); sea[k] = d; if (d < 0) { lv[k] = WATER; continue; } const h = L(LH_), rv = RV[k]; let l = h > LV[0] ? (h > LV[1] ? (h > LV[2] ? 3 : 2) : 1) : 0; if (rv < 12) { const x = tx + (i + 0.5) / SUB, r = rv + (noise2(x * 0.34, z * 0.34, s + 121) - 0.5) * 1.2; if (r < 0) { lv[k] = WATER; continue; } if (r < 1.6 && l > 1) l = 1; } lv[k] = l; if (d < 5) { const x = tx + (i + 0.5) / SUB, p = (2.4 + (noise2(x * 0.2, z * 0.2, s + 131) - 0.5) * 3 - d) * 1.4; if (p > pathF[k]) pathF[k] = Math.min(p, 2); } } if (j % 24 === 23) yield; }
    for (const q of near.road) this.seg(q, 2.2, (k, d) => { const p = 1.55 - d * TILE; if (p > pathF[k]) pathF[k] = p; }); yield;
  }
  // fn(cell, distance in tiles, position along the segment) around one straight piece of a line
  seg([ax, az, bx, bz], reach, fn) { const dx = bx - ax, dz = bz - az, l = dx * dx + dz * dz || 1; return this.each(Math.min(ax, bx) - reach, Math.min(az, bz) - reach, Math.max(ax, bx) + reach, Math.max(az, bz) + reach, (k, x, z) => { const t = clamp(((x - ax) * dx + (z - az) * dz) / l), d = Math.hypot(x - ax - dx * t, z - az - dz * t); if (d < reach) fn(k, d, t); }); }
  *places() { for (const p of this.nc.poi) { const f = PLACE[p.t]; if (!f) continue; this.poi = { id: p.id, p, q: 0, e: 0 }; f(this, p, rng(p.seed)); this.poi = null; yield; } for (const d of this.nc.deck) { this.bridge(d.x, d.z, d.w, d.h, 0); this.decks[this.decks.length - 1].own = this.mine(d.cx, d.cz); } }

  // One or two flights of stairs per chunk where a hill faces the reader. Never near the chunk's border, so neighbours need not know.
  stairs() {
    const r = this.r, want = r() < 0.75 ? (r() < 0.4 ? 2 : 1) : 0; let got = 0; for (let t = 0; t < 46 && got < want; t++) {
      const dir = r.pick([N_, N_, E_, W_]), ns = dir === N_, w = ns ? 2.6 : 3, h = ns ? 3 : 2.6, x = this.ox + 5.2 + r() * (CT - 10.4 - w), z = this.oz + 5.2 + r() * (CT - 10.4 - h); // hi: the strip above the stairs, lo: the one below
      const hi = ns ? [x - 0.4, z - 1.7, w + 0.8, 1.7] : dir === E_ ? [x + w, z - 0.4, 1.7, h + 0.8] : [x - 1.7, z - 0.4, 1.7, h + 0.8], lo = ns ? [x - 0.4, z + h, w + 0.8, 1.7] : dir === E_ ? [x - 1.7, z - 0.4, 1.7, h + 0.8] : [x + w, z - 0.4, 1.7, h + 0.8];
      const all = (q) => { let v = null; for (const a of [0.1, 0.5, 0.9]) for (const b of [0.1, 0.5, 0.9]) { const l = this.lvAt(q[0] + q[2] * a, q[1] + q[3] * b); if (v === null) v = l; else if (v !== l) return -9; } return v; }, H = all(hi), L = all(lo); if (H < 1 || L !== H - 1 || L < 0) continue; const k = this.ki(x + w / 2, z + h / 2); if (this.pathF[k] > -0.5 || this.stoneF[k] > -1 || this.ramps.some((q) => Math.hypot(q.x - x, q.z - z) < 8) || this.holds.some((q) => Math.hypot(q[0] - x, q[1] - z) < q[2] + 3)) continue;
      this.land(...hi, H); this.land(...lo, L); this.ramp(x, z, w, h, dir, L); this.ramps[this.ramps.length - 1].own = true; this.path([ns ? [x + w / 2, z + h + 0.2] : [dir === E_ ? x - 0.2 : x + w + 0.2, z + h / 2], ns ? [x + w / 2, z + h + 1.6] : [dir === E_ ? x - 1.6 : x + w + 1.6, z + h / 2]], 0.9); got++; }
  }

  // Masks, collision distances and shading, as GameMap.build does for a story map.
  *fields() {
    const { lv, F, clv, rampId, deck, sdf3, sdf2, dry, shore, ao, inkF, edgeSdf, rail, sea } = this, n = CN; let max = 0; for (let k = 0; k < n; k++) if (lv[k] > max) max = lv[k]; this.maxLv = max;
    CALM.fill(1); for (const r of [...this.ramps, ...this.decks]) this.each(r.x - 2, r.z - 2, r.x + r.w + 2, r.z + r.h + 2, (k, x, z) => { const d = Math.max(r.x - x, x - r.x - r.w, r.z - z, z - r.z - r.h, 0); CALM[k] = Math.min(CALM[k], clamp((d - 0.8) / 1.1)); });
    const wi = this.ix, wj = this.iz; for (let j = 0; j < CW; j++) { const o = ((j + wj) & 255) * WN; for (let i = 0; i < CW; i++) { const k = j * CW + i; NZ[k] = WOB[o + ((i + wi) & 255)] * 0.34 * CALM[k] * 4; } }
    for (let L = 0; L <= max; L++) { const f = F[L]; for (let k = 0; k < n; k++) HARD[k] = f[k] = lv[k] >= L ? 1 : 0; blur(f, TMP, CW, CW, 2); blur(f, TMP, CW, CW, 2); if (this.ramps.length || this.decks.length) blur(HARD, TMP, CW, CW, 1); for (let k = 0; k < n; k++) { const m = f[k]; if (m === 1 || m === 0) { if (CALM[k] < 1) f[k] = HARD[k] + (m - HARD[k]) * CALM[k]; continue; } const v = clamp(m + NZ[k] * m * (1 - m)); f[k] = CALM[k] < 1 ? HARD[k] + (v - HARD[k]) * CALM[k] : v; } if (L) { const g = F[L - 1]; for (let k = 0; k < n; k++) if (f[k] > g[k]) f[k] = g[k]; } } yield;
    for (let k = 0; k < n; k++) { let l = -1; while (l < max && F[l + 1][k] > 0.5) l++; if (deck[k] && l < 0) l = deck[k] - 1; if (rampId[k]) l = this.ramps[rampId[k] - 1].from; clv[k] = l; } if (this.ramps.length) this.rails(rail);
    for (let L = 0; L <= max; L++) { for (let k = 0; k < n; k++) { const r = rampId[k], ok = r ? this.ramps[r - 1].from === L || this.ramps[r - 1].from + 1 === L : clv[k] >= 0 && clv[k] <= L; MASK[k] = !ok || rail[k] ? 1 : 0; } sdf(MASK, sdf3[L], true); yield; } for (let L = max + 1; L <= MAXL; L++) sdf3[L].set(sdf3[max]);
    for (let k = 0; k < n; k++) { const e = (sea[k] + 50) * TILE; edgeSdf[k] = e; sdf2[k] = Math.min(e, -inkF[k]); MASK[k] = clv[k] < 0 || rail[k] ? 1 : 0; } sdf(MASK, dry); for (let k = 0; k < n; k++) MASK[k] = clv[k] === WATER ? 0 : 1; sdf(MASK, shore, true); yield;
    ao.fill(4); for (let L = 0; L < max; L++) { const f = F[L + 1]; for (let k = 0; k < n; k++) MASK[k] = f[k] > 0.5 ? 1 : 0; const s = sdf(MASK, HARD); for (let k = 0; k < n; k++) if (clv[k] === L && !rampId[k]) ao[k] = Math.max(0, s[k]); yield; }
  }
  rails(m) { for (const r of this.ramps) { const ns = r.dir === N_; for (const side of [0, 1]) { const x = ns ? r.x + (side ? r.w : -0.25) : r.x, z = ns ? r.z : r.z + (side ? r.h : -0.25), w = ns ? 0.25 : r.w, h = ns ? r.h : 0.25, cut = 0.45, x2 = !ns && r.dir === E_ ? x + cut : x, w2 = ns ? w : w - cut, h2 = ns ? h - cut : h; this.each(x2 + 0.01, z + 0.01, x2 + w2 - 0.01, z + h2 - 0.01, (k) => { m[k] = 1; }); } } }

  // Room for something of radius r (tiles) at (x, z): one level all round, off the road, off the stairs.
  room(x, z, r, road = -1.2) { const k = this.ki(x, z), l = this.clv[k]; if (k < 0 || l < 0 || this.pathF[k] > road || this.stoneF[k] > -0.7 || this.inkF[k] > -1 || this.rampId[k] || this.deck[k]) return false; for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, q = this.ki(x + Math.cos(a) * r, z + Math.sin(a) * r); if (q < 0 || this.clv[q] !== l || this.rampId[q] || this.deck[q]) return false; } return true; }
  held(x, z) { for (const h of this.holds) if ((h[0] - x) ** 2 + (h[1] - z) ** 2 < h[2] * h[2]) return h[3] || 1; for (const c of this.keep) if (Math.hypot(c[0] - x * TILE, c[1] - z * TILE) < c[2]) return 1; return 0; }
  // Woods, rocks and small plants on a jittered lattice that all chunks share. id: lattice point, so a felled tree can be remembered.
  *scatter() {
    const s = this.world.seed, { ox, oz } = this, near = []; const G = 1.85, g0 = Math.floor(ox / G) - 1, g1 = Math.ceil((ox + CT) / G), q0 = Math.floor(oz / G) - 1, q1 = Math.ceil((oz + CT) / G); for (const p of this.props) near.push([p.x / TILE, p.z / TILE, p.gap ?? 1.3]); const base = near.length;
    const free = (x, z, r) => { for (let i = 0; i < base; i++) { const p = near[i]; if ((p[0] - x) ** 2 + (p[1] - z) ** 2 < (p[2] + r) ** 2) return false; } for (const e of this.ents) if (e.type !== 'deco' && e.type !== 'trig' && (e.x / TILE - x) ** 2 + (e.z / TILE - z) ** 2 < (r + 1.2) ** 2) return false; return true; };
    for (let gj = q0 - 1; gj <= q1 + 1; gj++) { for (let gi = g0 - 1; gi <= g1 + 1; gi++) {
        const h = rnds(gi, gj, s + 301), x = (gi + 0.5 + (h[0] - 0.5) * 0.6) * G, z = (gj + 0.5 + (h[1] - 0.5) * 0.6) * G, own = this.mine(x, z); if (!own && (x < ox - 1.6 || z < oz - 1.6 || x > ox + CT + 1.6 || z > oz + CT + 1.6)) continue; const a = h[2], b = h[3], c = h[4], e = h[5], hold = this.held(x, z); if (hold === 1) continue; const B = this.region(x, z), F = FLORA[B], wood = noise2(x * 0.052, z * 0.052, s + 201) * 0.62 + noise2(x * 0.16, z * 0.16, s + 202) * 0.38;
        const t = F.t * clamp((wood - 0.4) * 4.4, 0.05, 1) * (hold ? 0.4 : 1), rk = F.r * (0.5 + noise2(x * 0.09, z * 0.09, s + 203) * 1.4); let n = null, sz = 1, o = null, sp = 0.62;
        if (a < t) { n = F.tree[(b * F.tree.length) | 0]; sz = 0.86 + c * 0.42; } else if (a < t + rk) { let u = b; for (const q of F.ore) { if (u < q[1]) { n = q[0]; break; } u -= q[1]; } if (n) { sz = 0.9 + c * 0.25; sp = 0.75; } else { n = F.rock[((b * 97.3) % 1 * F.rock.length) | 0]; sz = 0.7 + c * 0.5; } } if (!n) continue; if (n.startsWith('type_')) { sz *= 1.25; o = { col: 0.95 }; }
        if (!this.room(x, z, sp, -1.4) || !free(x, z, 0.7)) continue; if (!own) { this.ghost(n, x, z, sz); continue; } near.push([x, z, 0.85]); super.prop(n, x, z, { r: e * TAU, s: sz, id: `${gi},${gj}`, ...o }); } if ((gj - q0) % 4 === 3) yield; }
    // small things
    const H = 0.98, a0 = Math.floor(ox / H), a1 = Math.ceil((ox + CT) / H), b0 = Math.floor(oz / H), b1 = Math.ceil((oz + CT) / H);
    for (let gj = b0; gj <= b1; gj++) { for (let gi = a0; gi <= a1; gi++) {
        const h = rnds(gi, gj, s + 401), x = (gi + 0.5 + (h[0] - 0.5) * 0.7) * H, z = (gj + 0.5 + (h[1] - 0.5) * 0.7) * H; if (!this.mine(x, z)) continue; const a = h[2], b = h[3], c = h[4], e = h[5], k = this.ki(x, z); if (this.clv[k] < 0) continue; let F = null;
        if (this.shore[k] < 0 && this.shore[k] > -1.3 && a < 0.3 && this.sea[k] > 6) { F = FLORA[this.region(x, z)]; if (F.shore.length && this.room(x, z, 0.3, -0.6)) super.prop(F.shore[(b * F.shore.length) | 0], x, z, { r: e * TAU, s: 0.8 + c * 0.4, col: 0, id: `s${gi},${gj}` }); continue; }
        if (a > 0.2 || this.held(x, z) === 1) continue; F ||= FLORA[this.region(x, z)]; if (a > F.s * (0.35 + noise2(x * 0.24, z * 0.24, s + 204) * 1.5)) continue; if (!this.room(x, z, 0.4, -0.4) || near.some((q) => (q[0] - x) ** 2 + (q[1] - z) ** 2 < 0.85)) continue; near.push([x, z, 0.3]); super.prop(F.small[(b * F.small.length) | 0], x, z, { r: e * TAU, s: 0.82 + c * 0.38, id: `s${gi},${gj}` }); } if ((gj - b0) % 6 === 5) yield; }
  }
}
const EMPTY = { road: [], river: [], poi: [], deck: [], lake: [] };
void GS;
