// The island of the survival mode. One seed decides coast, regions, hills, rivers, roads and places. All of it is plain
// data (tile units), so any piece of the island can be drawn from it whenever the hero comes near.
import { rng, fbm, noise2, clamp, lerp, smooth, TAU, wrapA } from '../core/math.js';
import { signed, CELL, spline } from '../world/map.js';

export const CT = 24, GS = 4; // tiles per chunk, tiles per sample of the coarse maps
export const BIOMES = ['meadow', 'grove', 'grave', 'peak', 'gate', 'castle'];
const HILL = [0, 0.02, -0.01, 0.105, 0.05, 0.03]; // how hilly each region is
const ZONE = [1, 4, 7, 10, 13, 16]; // enemy level where each region begins

// What stands on the island: r = radius in tiles, n = how many, b = regions it likes (missing = all), d = [nearest, farthest] distance from the start as a share of the island.
export const PLACES = {
  village: { r: 15, n: 4 }, mark: { r: 5, n: 12 }, altar: { r: 13, n: 5 }, throne: { r: 19, n: 1 }, cage: { r: 8, n: 3 }, dock: { r: 7, n: 1 },
  ruin: { r: 5, n: 38 }, chest1: { r: 4, n: 30 }, chest2: { r: 5, n: 24, d: [0.16, 9] }, chest3: { r: 6, n: 15, d: [0.3, 9] }, totem: { r: 9, n: 24, d: [0.07, 9] }, camp: { r: 9, n: 20, d: [0.1, 9] },
  quarry: { r: 8, n: 16 }, farm: { r: 9, n: 9, b: [0, 1, 4] }, spring: { r: 5, n: 8 }, statue: { r: 6, n: 10 }, shrine: { r: 8, n: 12 }, ring: { r: 5, n: 12 }, perch: { r: 6, n: 12 }, giant: { r: 6, n: 7, b: [0, 1, 2, 4] },
  sleeper: { r: 9, n: 0 }, meteor: { r: 7, n: 7, d: [0.25, 9] }, library: { r: 8, n: 8 }, nest: { r: 7, n: 9 }, trader: { r: 5, n: 9 }, graves: { r: 8, n: 7, b: [2, 4] }, tree: { r: 5, n: 6, b: [0, 1] },
};

export class World {
  constructor(seed, { vol = 1, nc = 48, gen = 3 } = {}) { this.gen = gen; this.seed = seed % 999983; this.vol = vol; this.nc = nc; this.size = nc * CT; this.n = this.size / GS; this.key = `${seed}:${vol}`; }
  // Bilinear lookup in a coarse map, in tiles.
  at(F, x, z, o = 0, st = 1) { const n = this.n, fx = clamp(x / GS - 0.5, 0, n - 1.001), fz = clamp(z / GS - 0.5, 0, n - 1.001), i = fx | 0, j = fz | 0, u = fx - i, v = fz - j, k = (j * n + i) * st + o, w = n * st; return (F[k] * (1 - u) + F[k + st] * u) * (1 - v) + (F[k + w] * (1 - u) + F[k + w + st] * u) * v; }
  // Runs to the end at once, or step by step so that a loading bar can move.
  build() { for (const p of this.make()) void p; return this; }

  *make() {
    this.coast(); yield 0.2; this.regions(); yield 0.35; this.waters(); yield 0.5; this.settle(); yield 0.65; yield* this.roads(); this.calmMap(); this.extras(); yield 0.93; this.sleepers(); yield 0.95; this.index(); return this;
  }

  /* --- the shape of the land --- */
  coast() {
    const { n, seed: s } = this, land = new Uint8Array(n * n);
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const x = ((i + 0.5) / n) * 2 - 1, z = ((j + 0.5) / n) * 2 - 1, wx = x + (fbm(x * 2.1 + 5, z * 2.1 + 9, s + 1, 3) - 0.5) * 0.46, wz = z + (fbm(x * 2.1 + 31, z * 2.1 + 3, s + 2, 3) - 0.5) * 0.46, q = Math.pow(Math.pow(Math.abs(wx), 2.4) + Math.pow(Math.abs(wz), 2.4), 1 / 2.4); land[j * n + i] = 0.86 - q + (fbm(x * 3.6 + 40, z * 3.6 + 40, s + 3, 4) - 0.5) * 0.44 - smooth(0.7, 0.95, Math.max(Math.abs(x), Math.abs(z))) * 0.4 > 0 ? 1 : 0; }
    // keep the main land and small islets, fill in ponds
    const id = new Int32Array(n * n), st = [], fill = (k0, v, c) => { let a = 0; st.push(k0); id[k0] = c; while (st.length) { const k = st.pop(), i = k % n; a++; for (const q of [i > 0 ? k - 1 : -1, i < n - 1 ? k + 1 : -1, k - n, k + n]) if (q >= 0 && q < n * n && !id[q] && land[q] === v) { id[q] = c; st.push(q); } } return a; };
    let c = 1, best = 0, main = 0; const area = [0]; for (let k = 0; k < n * n; k++) if (!id[k]) { area[c] = fill(k, land[k], c) * (land[k] ? 1 : -1); if (area[c] > best) { best = area[c]; main = c; } c++; } const sea = id[0];
    for (let k = 0; k < n * n; k++) { const q = id[k]; if (q !== main && q !== sea) land[k] = area[q] < 0 && area[q] > -40 ? 1 : 0; }
    const mask = land.map((v) => (v ? 0 : 1)); const D = (this.D = signed(mask, n, n)); for (let k = 0; k < n * n; k++) D[k] *= GS / CELL; this.main = new Uint8Array(n * n); for (let k = 0; k < n * n; k++) this.main[k] = id[k] === main && land[k] ? 1 : 0; this.area = best * GS * GS;
    let sx = 0, sz = 0, q = 0; for (let k = 0; k < n * n; k++) if (this.main[k]) { sx += k % n; sz += (k / n) | 0; q++; } this.cx = (sx / q + 0.5) * GS; this.cz = (sz / q + 0.5) * GS;
  }
  // Farthest dry point from the middle in a direction.
  reach(a) { let R = 0; for (let d = 40; d < this.size * 0.7; d += 6) if (this.at(this.D, this.cx + Math.cos(a) * d, this.cz + Math.sin(a) * d) > 4) R = d; return R; }

  /* --- regions: a ring of lands around a snowy mountain --- */
  regions() {
    const { n, seed: s, r } = this; this.r = rng(s + 11); const R = this.r, a0 = (this.dir = R() * TAU), q = R() < 0.5 ? 1 : -1, site = (b, a, f, w = 1) => { const d = this.reach(a) * f; return { b, x: this.cx + Math.cos(a) * d, z: this.cz + Math.sin(a) * d, w }; }; void r;
    this.sites = [site(0, a0, 0.72, 1.2), site(1, a0 + q * R.range(1.05, 1.2), 0.66, 1.05), site(2, a0 - q * R.range(1.05, 1.2), 0.66, 1.05), { b: 3, x: this.cx + R.range(-20, 20), z: this.cz + R.range(-20, 20), w: 0.95 }, site(4, a0 + q * R.range(2.15, 2.3), 0.68), site(R.pick([3, 1]), a0 - q * R.range(2.1, 2.25), 0.68, 0.95), site(5, a0 + Math.PI + R.range(-0.12, 0.12), 0.74, 0.92)];
    const W = (this.W = new Uint8Array(n * n * 8)), d = new Float32Array(6), H = (this.H = new Float32Array(n * n)); // 6 region weights, then the sea distance
    for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) {
      const x = (i + 0.5) * GS, z = (j + 0.5) * GS, wx = x + (fbm(x * 0.011, z * 0.011, s + 21, 4) - 0.5) * 190, wz = z + (fbm(x * 0.011 + 7, z * 0.011 + 3, s + 22, 4) - 0.5) * 190; d.fill(1e9); let m = 1e9; for (const p of this.sites) { const v = Math.hypot(wx - p.x, wz - p.z) / p.w; if (v < d[p.b]) d[p.b] = v; if (v < m) m = v; } const k = j * n + i; let sum = 0, h = 0;
      for (let b = 0; b < 6; b++) { const v = Math.exp((m - d[b]) / 26); W[k * 8 + b] = Math.round(v * 255); sum += v; h += v * HILL[b]; } H[k] = h / sum; W[k * 8 + 6] = Math.round(clamp(-this.D[k] / 64) * 255); }
  }
  biome(x, z) { let b = 0, m = -1; for (let i = 0; i < 6; i++) { const v = this.at(this.W, x, z, i, 8); if (v > m) { m = v; b = i; } } return b; }
  // Share of each region at a point, for colours that blend.
  mix(x, z, out = new Float32Array(6)) { let t = 0; for (let i = 0; i < 6; i++) { const v = this.at(this.W, x, z, i, 8) / 255; out[i] = v * v * v; t += out[i]; } for (let i = 0; i < 6; i++) out[i] /= t; return out; }
  zone(x, z) { const b = this.biome(x, z), d = this.start ? Math.hypot(x - this.start.x, z - this.start.z) / this.size : 0; return ZONE[b] + Math.min(3, Math.floor(d * 4)); }

  /* --- rivers and lakes --- */
  waters() {
    const { n, seed: s } = this, R = rng(s + 31), cnt = R.int(6, 8), a0 = R() * TAU; this.rivers = []; this.lakes = [{ x: this.cx, z: this.cz, r: 15, main: 1 }]; this.startDir();
    for (let q = 0; q < cnt; q++) {
      let a = a0 + (q / cnt) * TAU + R.range(-0.25, 0.25), x = this.cx + Math.cos(a) * 12, z = this.cz + Math.sin(a) * 12; const P = [[x, z]]; let out = 0; for (let k = 0; k < 160 && out < 3; k++) { const o = Math.atan2(z - this.cz, x - this.cx); a += wrapA(o - a) * 0.2 + (noise2(k * 0.33, q * 9.7, s + 33) - 0.5) * 1.25; x += Math.cos(a) * 9; z += Math.sin(a) * 9; P.push([x, z]); if (this.at(this.D, x, z) < -4) out++; } if (P.length < 8) continue;
      const S = spline(P).filter((_, i) => i % 2 === 0), w0 = R.range(1.0, 1.5), w1 = R.range(2.1, 3.0); this.rivers.push(S.map((p, i) => [p[0], p[1], lerp(w0, w1, Math.min(1, i / S.length) ** 0.8)])); }
    const RD = (this.RD = new Float32Array(n * n).fill(99)); for (const v of this.rivers) for (const p of v) this.splat(RD, p[0], p[1], p[2], 40);
    for (let t = 0; t < 900 && this.lakes.length < 17; t++) { const x = R() * this.size, z = R() * this.size, r = R.range(5, 11); if (this.at(this.D, x, z) < r + 12 || this.at(RD, x, z) < r + 8 || Math.hypot(x - this.start.x, z - this.start.z) < 60 || this.lakes.some((l) => Math.hypot(l.x - x, l.z - z) < l.r + r + 90)) continue; this.lakes.push({ x, z, r }); }
    for (const l of this.lakes) this.splat(RD, l.x, l.z, l.r, 40);
  }
  // Distance (tiles) to the nearest painted point, kept in a coarse map.
  splat(F, x, z, r, reach) { const n = this.n, i0 = Math.max(0, Math.floor((x - r - reach) / GS)), i1 = Math.min(n - 1, Math.ceil((x + r + reach) / GS)), j0 = Math.max(0, Math.floor((z - r - reach) / GS)), j1 = Math.min(n - 1, Math.ceil((z + r + reach) / GS)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const d = Math.hypot((i + 0.5) * GS - x, (j + 0.5) * GS - z) - r; if (d < F[j * n + i]) F[j * n + i] = d; } }
  startDir() { const s = this.sites[0]; let bx = s.x, bz = s.z, bd = -1; for (let q = 0; q < 24; q++) { const a = this.dir + (q - 12) * 0.03, R = this.reach(a) - 26, x = this.cx + Math.cos(a) * R, z = this.cz + Math.sin(a) * R, d = this.at(this.D, x, z), v = (d > 16 && d < 40 ? 40 : 0) + R * 0.05 - Math.abs(q - 12) * 0.3 + (this.biome(x, z) === 0 ? 30 : 0); if (v > bd) { bd = v; bx = x; bz = z; } } this.start = { x: bx, z: bz }; }

  /* --- places --- */
  settle() {
    const { n, seed: s, size } = this, R = rng(s + 51), P = (this.pois = []); let id = 0; const st = this.start, far = (x, z) => Math.hypot(x - st.x, z - st.z) / size;
    // a dry, roomy start
    { let b = null, bv = -1; for (let t = 0; t < 400; t++) { const x = st.x + R.range(-60, 60), z = st.z + R.range(-60, 60), d = this.at(this.D, x, z), v = Math.min(d, 26) + Math.min(this.at(this.RD, x, z), 24) - Math.hypot(x - st.x, z - st.z) * 0.12 + (this.biome(x, z) === 0 ? 20 : 0); if (v > bv) { bv = v; b = [x, z]; } } st.x = Math.round(b[0]); st.z = Math.round(b[1]); }
    const put = (t, x, z, o = {}) => { const p = { id: t + id++, t, x: Math.round(x), z: Math.round(z), r: PLACES[t]?.r ?? 6, b: this.biome(x, z), seed: Math.floor(R() * 1e6), ...o }; p.lv = this.zone(x, z); P.push(p); return p; };
    const room = (x, z, r, gap = 9) => { if (x < 40 || z < 40 || x > size - 40 || z > size - 40 || !this.main[Math.floor(z / GS) * n + Math.floor(x / GS)] || this.at(this.D, x, z) < r + 5 || this.at(this.RD, x, z) < r + 4) return -1; let m = 1e9; for (const p of P) { const d = Math.hypot(p.x - x, p.z - z) - p.r - r; if (d < gap) return -1; if (d < m) m = d; } return m; };
    const land = []; for (let k = 0; k < n * n; k++) if (this.main[k] && this.D[k] > 8) land.push(k); const spot = () => { const k = land[(R() * land.length) | 0]; return [((k % n) + R()) * GS, (((k / n) | 0) + R()) * GS]; };
    // the best of many tries; score(x, z, room) < 0 rejects
    const find = (t, tries, score, gap) => { let b = null, bv = 0; for (let q = 0; q < tries; q++) { const [x, z] = spot(), m = room(x, z, PLACES[t].r, gap); if (m < 0) continue; const v = score(x, z, m); if (v > bv) { bv = v; b = [x, z]; } } return b; };
    put('start', st.x, st.z, { r: 12, gen: this.gen }); const W = (x, z, b) => this.at(this.W, x, z, b, 8) / 255;
    { const p = find('throne', 700, (x, z) => (this.biome(x, z) === 5 ? 1 + W(x, z, 5) * 2 + far(x, z) + Math.min(this.at(this.D, x, z), 60) / 60 : -1)) || find('throne', 700, (x, z) => far(x, z)); put('throne', ...p); }
    const homes = [1, 2, 3, 4, 0]; homes.forEach((b, i) => { const p = find('altar', 900, (x, z, m) => (this.biome(x, z) === b ? 0.5 + (1 - Math.abs(W(x, z, b) - 1)) + Math.min(m, 160) / 160 + far(x, z) * (b ? 0.4 : 1.6) : -1), 20) || find('altar', 500, (x, z, m) => Math.min(m, 200) * far(x, z), 20); if (p) put('altar', ...p, { n: i }); });
    { const p = find('village', 900, (x, z) => (this.biome(x, z) === 0 ? 2 - Math.abs(Math.hypot(x - st.x, z - st.z) - 105) / 60 : -1), 14); if (p) put('village', ...p, { n: 0 }); } for (let i = 1; i < 4; i++) { const p = find('village', 500, (x, z) => { let m = 1e9; for (const q of P) if (q.t === 'village' || q.t === 'start') m = Math.min(m, Math.hypot(q.x - x, q.z - z)); return this.biome(x, z) === 5 ? -1 : m; }, 16); if (p) put('village', ...p, { n: i }); }
    for (let i = 0; i < PLACES.mark.n; i++) { const p = find('mark', 260, (x, z) => { let m = 1e9; for (const q of P) if (/village|start|mark/.test(q.t)) m = Math.min(m, Math.hypot(q.x - x, q.z - z)); return m; }, 10); if (p) put('mark', ...p, { n: i }); }
    [this.gen > 2 ? [0.045, 0.08] : this.gen > 1 ? [0.075, 0.125] : [0.16, 0.26], [0.32, 0.48], [0.5, 0.8]].forEach(([a, b], i) => { const p = find('cage', 700, (x, z, m) => (far(x, z) > a && far(x, z) < b ? Math.min(m, 60) : -1), 14); if (p) put('cage', ...p, { n: i }); });
    const bag = []; for (const t in PLACES) if (!/village|mark|altar|throne|cage|dock/.test(t)) for (let i = 0; i < PLACES[t].n; i++) bag.push([t, i]); for (let i = bag.length - 1; i > 0; i--) { const j = (R() * (i + 1)) | 0; [bag[i], bag[j]] = [bag[j], bag[i]]; }
    for (const t of ['ruin', 'chest1', 'quarry', 'totem', 'trader']) { const i = bag.findIndex((q) => q[0] === t), p = find(t, 300, (x, z, m) => { const d = Math.hypot(x - st.x, z - st.z); return d < 80 ? 1 + Math.min(m, 20) : -1; }, 6); if (p && i >= 0) { bag.splice(i, 1); put(t, ...p, { near: 1 }); } } // something to find right away
    for (const [t] of bag) { const K = PLACES[t], p = find(t, 26, (x, z, m) => (K.b && !K.b.includes(this.biome(x, z))) || (K.d && far(x, z) < K.d[0]) ? -1 : m, 7); if (p) put(t, ...p); }
    for (let t = 0, i = 0; t < 1500 && i < 12; t++) { const x = R.range(60, size - 60), z = R.range(60, size - 60), d = -this.at(this.D, x, z); if (d < 15 || d > 24 || P.some((p) => p.t === 'islet' && Math.hypot(p.x - x, p.z - z) < size * 0.12)) continue; put('islet', x, z, { r: R.range(4.5, 7), n: i++ }); } // off the coast: a long swim, or a trip in the paper boat
    for (const l of this.lakes) if (l.r > 7) put('pond', l.x, l.z, { r: Math.max(2.2, l.r * 0.3), main: l.main });
    this.byT = {}; for (const p of P) (this.byT[p.t] ||= []).push(p);
  }

  /* --- roads: every main place is joined up; they cross rivers on straight bridges --- */
  *roads() {
    const Q = 8, m = this.size / Q, s = this.seed, cost = new Float32Array(m * m), R = rng(s + 71), hubs = this.pois.filter((p) => /start|village|mark|altar|throne/.test(p.t)); this.decks = []; this.paths = [];
    for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) { const x = (i + 0.5) * Q, z = (j + 0.5) * Q, d = this.at(this.D, x, z), rd = this.at(this.RD, x, z); cost[j * m + i] = d < 3 ? 400 : (d < 12 ? 2.2 : 1) + (rd < 3 ? 13 : 0) + noise2(x * 0.03, z * 0.03, s + 72) * 2.4; }
    for (const l of this.lakes) for (let j = Math.floor((l.z - l.r - 4) / Q); j <= (l.z + l.r + 4) / Q; j++) for (let i = Math.floor((l.x - l.r - 4) / Q); i <= (l.x + l.r + 4) / Q; i++) if (i >= 0 && j >= 0 && i < m && j < m && Math.hypot((i + 0.5) * Q - l.x, (j + 0.5) * Q - l.z) < l.r + 4) cost[j * m + i] = 300;
    for (const p of this.pois) { if (hubs.includes(p) || p.t === 'islet') continue; const q = p.r + 3; for (let j = Math.floor((p.z - q) / Q); j <= (p.z + q) / Q; j++) for (let i = Math.floor((p.x - q) / Q); i <= (p.x + q) / Q; i++) if (i >= 0 && j >= 0 && i < m && j < m && Math.hypot((i + 0.5) * Q - p.x, (j + 0.5) * Q - p.z) < q + 2) cost[j * m + i] += p.t === 'pond' ? 200 : 5; }
    const E = [], par = hubs.map((_, i) => i), root = (i) => (par[i] === i ? i : (par[i] = root(par[i]))), all = []; for (let a = 0; a < hubs.length; a++) for (let b = a + 1; b < hubs.length; b++) all.push([Math.hypot(hubs[a].x - hubs[b].x, hubs[a].z - hubs[b].z), a, b]); all.sort((a, b) => a[0] - b[0]);
    for (const e of all) if (root(e[1]) !== root(e[2])) { par[root(e[1])] = root(e[2]); E.push(e); } let extra = 9; for (const e of all) { if (!extra) break; if (e[0] < this.size * 0.27 && !E.includes(e) && R() < 0.4) { E.push(e); extra--; } }
    const G = new Float32Array(m * m), from = new Int32Array(m * m), road = new Uint8Array(m * m); let c = 0;
    for (const [, a, b] of E) {
      const A = hubs[a], B = hubs[b], s0 = Math.floor(A.z / Q) * m + Math.floor(A.x / Q), t0 = Math.floor(B.z / Q) * m + Math.floor(B.x / Q), tx = t0 % m, tz = (t0 / m) | 0; G.fill(1e9); G[s0] = 0; from[s0] = -1; const hp = new Heap(); hp.push(0, s0); let ok = false;
      while (hp.n) { const k = hp.pop(); if (k === t0) { ok = true; break; } const i = k % m, j = (k / m) | 0; for (let q = 0; q < 8; q++) { const di = [1, -1, 0, 0, 1, 1, -1, -1][q], dj = [0, 0, 1, -1, 1, -1, 1, -1][q], ii = i + di, jj = j + dj; if (ii < 0 || jj < 0 || ii >= m || jj >= m) continue; const p = jj * m + ii, w = G[k] + (road[p] ? 0.4 : cost[p]) * (q > 3 ? 1.414 : 1); if (w < G[p] - 1e-4) { G[p] = w; from[p] = k; hp.push(w + Math.hypot(ii - tx, jj - tz) * 0.4, p); } } }
      if (!ok) continue; let L = []; for (let k = t0; k !== -1; k = from[k]) L.push(k); L.reverse(); // stop where it meets an older road
      let runs = [], cur = []; for (let i = 0; i < L.length; i++) { const k = L[i], old = road[k]; if (!old || i === 0 || i === L.length - 1) cur.push(k); else { cur.push(k); if (cur.length > 1 && cur.some((q) => !road[q])) runs.push(cur); cur = [k]; } } if (cur.length > 1 && cur.some((q) => !road[q])) runs.push(cur); for (const k of L) road[k] = 1; const J = (k) => { const x = ((k % m) + 0.5) * Q, z = (((k / m) | 0) + 0.5) * Q; return [x + (noise2(k * 0.37, 3.1, s + 75) - 0.5) * 4.4, z + (noise2(k * 0.37, 9.4, s + 76) - 0.5) * 4.4]; };
      for (const run of runs) { const pts = run.map(J); if (run[0] === s0) pts[0] = [A.x, A.z]; if (run[run.length - 1] === t0) pts[pts.length - 1] = [B.x, B.z]; this.paths.push(this.bridge(spline(pts).filter((_, i, v) => i % 2 === 0 || i === v.length - 1))); } if (++c % 6 === 0) yield 0.65 + 0.25 * (c / E.length); }
  }
  wetAt(x, z) { let d = 99; for (const v of this.rivers) for (let i = 0; i < v.length; i++) { const p = v[i]; if (Math.abs(p[0] - x) > 16 || Math.abs(p[1] - z) > 16) continue; const q = v[Math.min(v.length - 1, i + 1)], bx = q[0] - p[0], bz = q[1] - p[1], t = clamp(((x - p[0]) * bx + (z - p[1]) * bz) / (bx * bx + bz * bz || 1)); d = Math.min(d, Math.hypot(x - p[0] - bx * t, z - p[1] - bz * t) - lerp(p[2], q[2], t)); } for (const l of this.lakes) d = Math.min(d, Math.hypot(l.x - x, l.z - z) - l.r); return d; }
  midStream(x, z) { let b = null, bd = 1e9; for (const v of this.rivers) for (let i = 1; i < v.length; i++) { const p = v[i - 1], q = v[i]; if (Math.abs(p[0] - x) > 20 || Math.abs(p[1] - z) > 20) continue; const bx = q[0] - p[0], bz = q[1] - p[1], t = clamp(((x - p[0]) * bx + (z - p[1]) * bz) / (bx * bx + bz * bz || 1)), cx = p[0] + bx * t, cz = p[1] + bz * t, d = Math.hypot(cx - x, cz - z); if (d < bd) { bd = d; b = [cx, cz]; } } return b; }
  // Replace the wet part of a road by a straight run over a plank deck.
  bridge(P) {
    const wet = P.map((p) => this.wetAt(p[0], p[1]) < 0.6), out = []; let i = 0; while (i < P.length) { if (!wet[i]) { out.push(P[i++]); continue; } let j = i; while (j + 1 < P.length && (wet[j + 1] || wet[Math.min(P.length - 1, j + 2)])) j++; const mid = this.midStream(...P[(i + j) >> 1]) || P[(i + j) >> 1], old = this.decks.find((d) => Math.hypot(d.cx - mid[0], d.cz - mid[1]) < 12); let D = old;
      if (!D) { const A = P[Math.max(0, i - 2)], B = P[Math.min(P.length - 1, j + 2)], gl = Math.hypot(B[0] - A[0], B[1] - A[1]) || 1, go = [(B[0] - A[0]) / gl, (B[1] - A[1]) / gl]; let b = null; for (const ax of [0, 1]) for (const sh of [0, 3, -3, 6, -6]) { const [cx, cz] = this.midStream(mid[0] + (ax ? sh : 0), mid[1] + (ax ? 0 : sh)) || mid; if (this.wetAt(cx, cz) > -0.5) continue; const side = (g) => { for (let h = 1; h < 13; h += 0.5) { let dry = true; for (const w of [-1.6, 0, 1.6]) if (this.wetAt(cx + (ax ? w : g * h), cz + (ax ? g * h : w)) < 0.7) dry = false; if (dry) return h; } return 99; }; const h0 = side(-1), h1 = side(1), l = h0 + h1, v = l + Math.abs(sh) * 0.4 + (ax ? Math.abs(go[0]) : Math.abs(go[1])) * 6; if (l < 24 && (!b || v < b.v)) b = { ax, cx, cz, h0, h1, v }; }
        if (b) { const w = 2.6, x0 = b.ax ? b.cx - w / 2 : b.cx - b.h0, z0 = b.ax ? b.cz - b.h0 : b.cz - w / 2; D = { x: x0, z: z0, w: b.ax ? w : b.h0 + b.h1, h: b.ax ? b.h0 + b.h1 : w, lv: 0, ax: b.ax, cx: b.cx, cz: b.cz }; this.decks.push(D); } }
      if (D) { const e0 = D.ax ? [D.x + D.w / 2, D.z - 2.4] : [D.x - 2.4, D.z + D.h / 2], e1 = D.ax ? [D.x + D.w / 2, D.z + D.h + 2.4] : [D.x + D.w + 2.4, D.z + D.h / 2], s = P[Math.max(0, i - 1)], near = Math.hypot(e0[0] - s[0], e0[1] - s[1]) <= Math.hypot(e1[0] - s[0], e1[1] - s[1]), a = near ? e0 : e1, b = near ? e1 : e0; while (out.length > 1 && Math.hypot(out[out.length - 1][0] - a[0], out[out.length - 1][1] - a[1]) < 5) out.pop(); out.push(a, b); let k = j + 1; while (k < P.length - 1 && Math.hypot(P[k][0] - b[0], P[k][1] - b[1]) < 5) k++; j = k - 1; }
      if (D) { out[out.length - 1][2] = 1; out[out.length - 2][2] = 1; } i = j + 1; }
    for (let t = 0; t < 2; t++) { const q = [out[0]]; for (let k = 0; k < out.length - 1; k++) { const a = out[k], b = out[k + 1]; if (a[2] && b[2]) { q.push(a, b); continue; } if (k && !a[2]) q.push([lerp(a[0], b[0], 0.25), lerp(a[1], b[1], 0.25)]); else if (a[2]) q.push([lerp(a[0], b[0], 0.3), lerp(a[1], b[1], 0.3)]); if (k < out.length - 2) q.push([lerp(a[0], b[0], 0.75), lerp(a[1], b[1], 0.75)]); } q.push(out[out.length - 1]); out.length = 0; for (const p of q) { const l = out[out.length - 1]; if (!l || p[2] || Math.hypot(l[0] - p[0], l[1] - p[1]) > 1.1) out.push(p); } } return out; // cut the corners
  }
  // How far the nearest road or place is: hills keep away from them.
  calmMap() { const C = (this.C = new Float32Array(this.n * this.n).fill(40)); for (const p of this.paths) for (let i = 1; i < p.length; i++) { const l = Math.hypot(p[i][0] - p[i - 1][0], p[i][1] - p[i - 1][1]), k = Math.max(1, Math.ceil(l / 3)); for (let q = 0; q < k; q++) this.splat(C, lerp(p[i - 1][0], p[i][0], q / k), lerp(p[i - 1][1], p[i][1], q / k), 1.2, 22); } for (const p of this.pois) if (p.t !== 'islet' && p.t !== 'pond') this.splat(C, p.x, p.z, p.r + (p.t === 'perch' ? 4 : 1), 22); }

  /* --- small things hidden all over: where the paper sprites wait, and cannons that shoot you across to the islets --- */
  extras() {
    const R = rng(this.seed + 131), P = this.pois, S = this.size, n = this.n, C = this.C, K = ['rock', 'leaf', 'hop', 'pot', 'pin', 'stump', 'ring'], cell = 68, m = Math.floor(S / cell), nook = [], gun = [], on = (x, z) => x > 40 && z > 40 && x < S - 40 && z < S - 40 && this.main[Math.floor(z / GS) * n + Math.floor(x / GS)]; let q = R.int(0, 6);
    for (let j = 0; j < m; j++) for (let i = 0; i < m; i++) { let b = null, bv = 0; for (let t = 0; t < 16; t++) { const x = (i + R()) * cell, z = (j + R()) * cell; if (!on(x, z) || this.at(this.D, x, z) < 7 || this.at(this.RD, x, z) < 5) continue; const c = this.at(C, x, z); if (c < 4) continue; const v = 1 / (1 + Math.abs(c - 7)); if (v > bv) { bv = v; b = [x, z]; } } if (!b) continue; const p = { id: 'nk' + nook.length, t: 'nook', k: K[q++ % 7], x: Math.round(b[0]), z: Math.round(b[1]), r: 3, b: this.biome(...b), seed: R.int(1, 1e6) }; p.lv = this.zone(p.x, p.z); nook.push(p); }
    // one that anybody finds on the first walk
    { const s = this.start; let b = null, bv = 1e9; for (let t = 0; t < 300; t++) { const a = R() * TAU, d = R.range(17, 30), x = s.x + Math.cos(a) * d, z = s.z + Math.sin(a) * d; if (!on(x, z) || this.at(this.D, x, z) < 7 || this.at(this.RD, x, z) < 5 || this.at(C, x, z) < 3.5) continue; const v = Math.abs(this.at(C, x, z) - 5) + Math.abs(d - 21) * 0.3; if (v < bv) { bv = v; b = [x, z]; } } if (b) { const p = { id: 'nk' + nook.length, t: 'nook', k: 'leaf', x: Math.round(b[0]), z: Math.round(b[1]), r: 3, b: this.biome(...b), seed: R.int(1, 1e6) }; p.lv = this.zone(p.x, p.z); nook.push(p); } }
    for (const I of this.byT.islet || []) { let b = null, bd = 1e9; for (let t = 0; t < 72; t++) { const a = (t / 72) * TAU; for (let d = I.r + 9; d < 62; d += 1.5) { const x = I.x + Math.cos(a) * d, z = I.z + Math.sin(a) * d, D = this.at(this.D, x, z); if (!on(x, z) || D < 4.5) continue; if (D > 10 || d >= bd) break; if (this.at(this.RD, x, z) < 6 || this.at(C, x, z) < 4 || nook.some((p) => Math.hypot(p.x - x, p.z - z) < 8)) continue; bd = d; b = [x, z]; break; } } if (!b) continue; const x = Math.round(b[0]), z = Math.round(b[1]), p = { id: 'cn' + gun.length, t: 'cannon', x, z, r: 4, b: this.biome(x, z), seed: R.int(1, 1e6), to: [(I.x - I.r * 0.25) * 2, (I.z + I.r * 0.15) * 2] }; p.lv = this.zone(x, z); I.can = [x * 2, z * 2 + 5]; gun.push(p); }
    P.push(...nook, ...gun); this.byT.nook = nook; this.byT.cannon = gun;
  }

  /* --- the great ones asleep in stone: every one of them stands twice, in the land it belongs to --- */
  // Off the road but in sight of it, on open ground. The first boar is a short walk from the start.
  sleepers() {
    const R = rng(this.seed + 57), P = this.pois, S = this.size, n = this.n, C = this.C, st = this.start, r = PLACES.sleeper.r, out = [], far = (x, z) => Math.hypot(x - st.x, z - st.z);
    const land = [[], [], [], [], [], [], []]; for (let k = 0; k < n * n; k++) if (this.main[k]) { const x = ((k % n) + 0.5) * GS, z = (((k / n) | 0) + 0.5) * GS, D = this.D[k]; if (x < 44 || z < 44 || x > S - 44 || z > S - 44 || D < r + 5 || this.RD[k] < r + 4) continue; land[this.biome(x, z)].push([x, z]); if (D < 24) land[6].push([x, z]); }
    const room = (x, z) => { for (const p of P) if (p.t !== 'islet' && Math.hypot(p.x - x, p.z - z) - p.r - r < (p.t === 'nook' ? 1 : 7)) return false; return true; };
    // who, in which lands (6: by the sea), how many tiles from the start
    const L = [['irontusk', [0], 55, 120], ['inkstag', [0, 1], 150, 330], ['warden', [1]], ['widow', [2]], ['titan', [6], 90, 420], ['whitewolf', [3]], ['serpentFire', [4]], ['general', [5]], ['storm', [3, 5]], ['irontusk', [0], 200], ['inkstag', [1]], ['warden', [1]], ['widow', [2]], ['titan', [6], 300], ['whitewolf', [3]], ['serpentFire', [4]], ['general', [5]], ['storm', [0, 5, 4], 260]];
    L.forEach(([k, bs, lo = 0, hi = 1e9], i) => {
      for (const loose of [0, 1]) { let b = null, bv = 0; const pool = bs.filter((q) => land[q].length); if (!pool.length) return; for (let t = 0; t < 420; t++) { const q = pool[t % pool.length], [x0, z0] = land[q][(R() * land[q].length) | 0], x = Math.round(x0 + R.range(-1.5, 1.5)), z = Math.round(z0 + R.range(-1.5, 1.5)), f = far(x, z); if (!loose && (f < lo || f > hi)) continue; const c = this.at(C, x, z); if (c < 11 || !room(x, z)) continue; let m = 1e9, own = 1e9; for (const p of out) { const d = Math.hypot(p.x - x, p.z - z); if (d < m) m = d; if (p.k === k && d < own) own = d; } if (m < 45 || own < 90) continue; const v = 0.4 + Math.min(m, 170) / 170 + Math.min(own, 400) / 500 + (1 - Math.min(1, Math.abs(c - 15) / 26)) * 0.7 + (q < 6 ? this.at(this.W, x, z, q, 8) / 510 : 0); if (v > bv) { bv = v; b = [x, z, q]; } }
        if (!b) continue; const p = { id: 'sl' + i, t: 'sleeper', k, x: b[0], z: b[1], r, b: this.biome(b[0], b[1]), sea: b[2] === 6 ? 1 : 0, seed: R.int(1, 1e6) }; p.lv = this.zone(p.x, p.z); out.push(p); P.push(p); break; }
    });
    for (const p of out) this.splat(C, p.x, p.z, r + 3, 22); this.byT.sleeper = out;
  }

  /* --- which lines and places touch which chunk --- */
  index() {
    const nc = this.nc, B = (this.near = Array.from({ length: nc * nc }, () => ({ road: [], river: [], poi: [], deck: [], lake: [] }))), add = (k, x0, z0, x1, z1, v, m) => { const i0 = Math.max(0, Math.floor((x0 - m) / CT)), i1 = Math.min(nc - 1, Math.floor((x1 + m) / CT)), j0 = Math.max(0, Math.floor((z0 - m) / CT)), j1 = Math.min(nc - 1, Math.floor((z1 + m) / CT)); for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) B[j * nc + i][k].push(v); };
    for (const p of this.paths) for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i]; add('road', Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1]), [a[0], a[1], b[0], b[1]], 7); }
    for (const p of this.rivers) for (let i = 1; i < p.length; i++) { const a = p[i - 1], b = p[i]; add('river', Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[0], b[0]), Math.max(a[1], b[1]), [a[0], a[1], b[0], b[1], a[2], b[2]], 11); }
    for (const p of this.pois) add('poi', p.x - p.r, p.z - p.r, p.x + p.r, p.z + p.r, p, 6); for (const d of this.decks) add('deck', d.x, d.z, d.x + d.w, d.z + d.h, d, 6); for (const l of this.lakes) add('lake', l.x - l.r, l.z - l.r, l.x + l.r, l.z + l.r, l, 9);
  }
}

class Heap { constructor() { this.k = []; this.v = []; this.n = 0; } push(k, v) { let i = this.n++; const K = this.k, V = this.v; while (i) { const p = (i - 1) >> 1; if (K[p] <= k) break; K[i] = K[p]; V[i] = V[p]; i = p; } K[i] = k; V[i] = v; } pop() { const K = this.k, V = this.v, r = V[0], n = --this.n; if (n) { const k = K[n], v = V[n]; let i = 0; for (;;) { let c = 2 * i + 1; if (c >= n) break; if (c + 1 < n && K[c + 1] < K[c]) c++; if (K[c] >= k) break; K[i] = K[c]; V[i] = V[c]; i = c; } K[i] = k; V[i] = v; } return r; } }
