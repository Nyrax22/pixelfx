// The part of the island around the hero. Chunks are painted and built in small slices while the game runs; what the
// rules need (heights, walls, paths for enemies) lives in arrays that wrap round, so nothing is ever moved in memory.
import * as THREE from 'three';
import { Level, HOP, HOPS } from '../world/level.js';
import { GameMap, TILE, LH, SUB, VOID, WATER, WATER_Y } from '../world/map.js';
import { obbDist } from '../world/props.js';
import { ChunkMap, CW, I0, MAXL } from './chunk.js';
import { Mesher, CU, TH } from './mesh.js';
import { HIT } from '../gfx/materials.js';
import { U } from '../gfx/uniforms.js';
import { clamp, damp, lerp, smooth } from '../core/math.js';

const WS = 512, WB = 9, WM = WS - 1, WN = WS * WS, CC = CW - I0 * 2, NEAR = 56, FAR = 80; // window in cells, cells per chunk, load and unload distance
const NS = 256, NM = 255, LS = 256; // path-finding window and light map, one unit per cell
const cid = (cx, cz) => (cz + 8) * 4096 + cx + 8;

// Looks like a GameMap to the rest of the game.
export class WindowMap {
  constructor(world) {
    this.stream = true; this.world = world; this.id = 'isle'; this.reg = 'isle'; this.theme = 'meadow'; this.maxLv = MAXL; this.level = 1; this.ents = []; this.marks = {}; this.props = []; this.lights = [1]; this.ww = this.wh = world.size * TILE; const f = () => new Float32Array(WN).fill(-1);
    this.clv = new Int8Array(WN); this.rampId = new Uint16Array(WN); this.sdf3 = [f(), f(), f(), f()]; this.dry = f(); this.edgeSdf = f(); this.pathF = f(); this.stoneF = f(); this.shore = f(); this.ramps = []; this.free = []; this.on = new Int32Array(64).fill(-1);
  }
  loaded(x, z) { const cx = Math.floor(x / CU), cz = Math.floor(z / CU); return this.on[(cz & 7) * 8 + (cx & 7)] === cid(cx, cz); }
  cellAt(x, z) { return this.loaded(x, z) ? ((Math.floor(z * 2) & WM) << WB) + (Math.floor(x * 2) & WM) : -1; }
  sample(F, x, z) { const fx = x * 2 - 0.5, fz = z * 2 - 0.5, i = Math.floor(fx), j = Math.floor(fz), u = fx - i, v = fz - j, i0 = i & WM, i1 = (i + 1) & WM, j0 = (j & WM) << WB, j1 = ((j + 1) & WM) << WB; return (F[j0 + i0] * (1 - u) + F[j0 + i1] * u) * (1 - v) + (F[j1 + i0] * (1 - u) + F[j1 + i1] * u) * v; }
  rampAt(x, z) { const k = this.cellAt(x, z); return k < 0 || !this.rampId[k] ? null : this.ramps[this.rampId[k] - 1]; }
  levelAt(x, z) { const k = this.cellAt(x, z); if (k < 0) return VOID; const r = this.rampId[k]; return r ? this.ramps[r - 1].from + 1 : this.clv[k]; }
  heightAt(x, z) { const k = this.cellAt(x, z); if (k < 0) return 0; const r = this.rampId[k]; if (r) return this.rampH(this.ramps[r - 1], x, z); const l = this.clv[k]; return l >= 0 ? l * LH : WATER_Y; }
  inside() { return true; }
  // Copy a painted chunk in.
  put(m, c) {
    const X = m.ox * SUB, Z = m.oz * SUB, ids = m.ramps.map((r) => { const i = this.free.pop() ?? this.ramps.length; this.ramps[i] = r; return i + 1; }); c.ramps = ids; const S = [m.sdf3[0], m.sdf3[1], m.sdf3[2], m.sdf3[3], m.dry, m.edgeSdf, m.pathF, m.stoneF, m.shore, m.clv], D = [this.sdf3[0], this.sdf3[1], this.sdf3[2], this.sdf3[3], this.dry, this.edgeSdf, this.pathF, this.stoneF, this.shore, this.clv], x0 = X & WM, w0 = Math.min(CC, WS - x0);
    for (let j = 0; j < CC; j++) { const s = (I0 + j) * CW + I0, d = ((Z + j) & WM) << WB; for (let q = 0; q < S.length; q++) { D[q].set(S[q].subarray(s, s + w0), d + x0); if (w0 < CC) D[q].set(S[q].subarray(s + w0, s + CC), d); } for (let i = 0; i < CC; i++) { const r = m.rampId[s + i]; this.rampId[d + ((x0 + i) & WM)] = r ? ids[r - 1] : 0; } }
  }
  drop(c) { const X = c.cx * CC, Z = c.cz * CC; for (const F of [...this.sdf3, this.dry, this.edgeSdf]) for (let j = 0; j < CC; j++) { const d = ((Z + j) & WM) << WB, x0 = X & WM, w0 = Math.min(CC, WS - x0); F.fill(-1, d + x0, d + x0 + w0); if (w0 < CC) F.fill(-1, d, d + CC - w0); } for (const i of c.ramps) { this.ramps[i - 1] = null; this.free.push(i - 1); } const q = (c.cz & 7) * 8 + (c.cx & 7); if (this.on[q] === cid(c.cx, c.cz)) this.on[q] = -1; }
}
WindowMap.prototype.rampH = GameMap.prototype.rampH;

export class StreamLevel extends Level {
  constructor(map, theme, engine) {
    super(map, theme, engine); const W = (this.world = map.world); this.M = new ChunkMap(W); this.mesher = new Mesher(W); this.chunks = new Map(); this.job = null; this.grid = new Map(); this.dyn = new Set(); this.group = new THREE.Group(); this.group.matrixAutoUpdate = false; engine.scene.add(this.group); this.budget = 4; this.gone = null; this.onChunk = null; this.lastX = this.lastZ = null; this.hitI = 0;
    this.terrain = { group: this.group }; this.props = { group: this.group, push: this.mesher.push, colliders: [] };
    this.nb = new Uint8Array(NS * NS).fill(1); this.navH = new Float32Array(NS * NS); this.flow = new Float32Array(NS * NS).fill(1e9); this.queue = new Int32Array(NS * NS * 2); this.stale = false; this.nw = this.nh = NS;
    this.ld = new Uint8Array(LS * LS * 4); this.lt = new THREE.DataTexture(this.ld, LS, LS, THREE.RGBAFormat); this.lt.magFilter = this.lt.minFilter = THREE.LinearFilter; this.lt.wrapS = this.lt.wrapT = THREE.RepeatWrapping; this.lt.needsUpdate = true; this.lamps = new Set(); this.terrain.lmap = this.lt;
    this.mix = new Float32Array(6); this.mix[0] = 1; this.day = { t: 0.3, n: 0, d: 0 }; for (const h of HIT.value) h.set(1e9, 1e9, 9, 0); this.applyTheme();
  }
  applyTheme() { if (!this.lt) return; U.uMapSize.value.set(LS, LS, 0, 0); U.uLightMap.value = this.lt; U.uSnow.value = 0; this.e.bounds = null; this.sky(0, true); }
  get navBlock() { return this.nb; } set navBlock(v) { this.stale = true; }

  /* ---------- chunks come and go ---------- */
  // Distance from a point to a chunk's square.
  gap(cx, cz, x, z) { return Math.max(cx * CU - x, x - (cx + 1) * CU, cz * CU - z, z - (cz + 1) * CU, 0); }
  next(x, z, reach, dx = 0, dz = 0) { let b = null, bd = 1e9; const c0 = Math.floor((x - reach) / CU), c1 = Math.floor((x + reach) / CU), d0 = Math.floor((z - reach) / CU), d1 = Math.floor((z + reach) / CU); for (let cz = d0; cz <= d1; cz++) for (let cx = c0; cx <= c1; cx++) { if (this.chunks.has(cid(cx, cz))) continue; const g = this.gap(cx, cz, x, z); if (g > reach) continue; const px = (cx + 0.5) * CU - x - dx * 20, pz = (cz + 0.5) * CU - z - dz * 20, d = g * 2 + Math.hypot(px, pz) * 0.5; if (d < bd) { bd = d; b = [cx, cz]; } } return b; }
  *load(cx, cz) {
    const c = { cx, cz, key: cid(cx, cz), ready: false, cols: [], nodes: [], ents: [], lights: [] }, M = this.M, m = this.map; this.chunks.set(c.key, c); yield* M.make(cx, cz); yield; this.prep?.(M, c); yield* this.mesher.build(M, c); m.put(M, c); for (const k of c.cols) this.insert(k); yield;
    const x0 = cx * CU, z0 = cz * CU; for (let j = 0; j < CU; j += 8) { this.refresh(x0, z0 + j, x0 + CU, z0 + j + 8); yield; } m.on[(cz & 7) * 8 + (cx & 7)] = c.key; c.ents = M.ents; c.nodeAt = new Map(c.nodes.map((n) => [n.id, n])); for (const n of c.nodes) n.c = c;
    c.lights = M.lights.map((l) => this.lamp(l)); if (c.lights.length) this.relight(x0 - 14, z0 - 14, x0 + CU + 14, z0 + CU + 14); c.warm = Object.values(c.meshes); c.group.visible = false; this.group.add(c.group); c.ready = true; this.onChunk?.(c, true);
  }
  unload(c) { this.onChunk?.(c, false); this.chunks.delete(c.key); this.group.remove(c.group); this.mesher.free(c); for (const k of c.cols) this.cut(k); this.map.drop(c); for (const l of c.lights) this.lamps.delete(l); const x0 = c.cx * CU, z0 = c.cz * CU; for (let j = 0; j < CU; j++) for (let i = 0; i < CU; i++) { const k = (((z0 + j) & NM) << 8) + ((x0 + i) & NM); this.nb[k] = 1; } }
  // Everything within reach, for the loading screen. Yields the share that is done.
  *fill(x, z, reach = 40) { let n = 0; const all = []; for (let q; (q = this.next(x, z, reach)); ) { all.push(q); this.chunks.set(cid(...q), 0); } for (const q of all) this.chunks.delete(cid(...q)); if (this.job) { this.finish(); } for (const q of all) { if (this.chunks.has(cid(...q))) continue; const it = this.load(...q); let k = 0; while (!it.next().done) if (++k % 5 === 0) yield (n + Math.min(0.95, k / 75)) / all.length; n++; } yield 1; }
  finish() { if (this.job) while (!this.job.next().done); this.job = null; }

  tick(fdt) {
    const g = this.game, h = g?.hero; for (const q of HIT.value) q.z += fdt; if (!h) return; const x = h.x, z = h.z; let dx = 0, dz = 0; const v = Math.hypot(h.vx || 0, h.vz || 0); if (v > 1) { dx = h.vx / v; dz = h.vz / v; }
    for (const c of this.chunks.values()) if (c.ready && this.gap(c.cx, c.cz, x, z) > FAR) { this.unload(c); break; }
    const end = performance.now() + this.budget; do { if (!this.job) { const q = this.next(x, z, NEAR, dx, dz); if (!q) break; this.job = this.load(...q); } if (this.job.next().done) this.job = null; } while (performance.now() < end);
    // draw only what the camera (or the sun, for shadows) can see
    const e = this.e, t = e.target, V = e.V || 15, asp = e.w / e.h, hw = V * asp * 0.76 + 8, up = V * 1.06 + 8, dn = V * 0.62 + 12; for (const c of this.chunks.values()) { if (!c.ready) continue; const see = (c.cx + 1) * CU > t.x - hw && c.cx * CU < t.x + hw && (c.cz + 1) * CU > t.z - up && c.cz * CU < t.z + dn; if (see) { if (c.warm) { for (const k in c.meshes) c.meshes[k].visible = true; c.warm = null; } c.group.visible = true; } else if (c.warm) { const m = c.warm.pop(); for (const k in c.meshes) c.meshes[k].visible = c.meshes[k] === m; c.group.visible = !!m; if (!m) { for (const k in c.meshes) c.meshes[k].visible = true; c.warm = null; } } else c.group.visible = false; } // meshes far away go to the graphics chip one per frame
    this.bv?.tick(fdt); this.sky(fdt);
  }

  /* ---------- things in the way ---------- */
  span(c, fn) { const R = c.r ?? Math.hypot(c.hx, c.hz); for (let j = Math.floor((c.z - R - 1) / 4); j <= Math.floor((c.z + R + 1) / 4); j++) for (let i = Math.floor((c.x - R - 1) / 4); i <= Math.floor((c.x + R + 1) / 4); i++) fn(i * 4096 + j); }
  cut(c) { this.span(c, (k) => { const a = this.grid.get(k); if (!a) return; const i = a.indexOf(c); if (i >= 0) a.splice(i, 1); if (!a.length) this.grid.delete(k); }); }
  addDyn(c) { this.insert(c); this.around(c); return c; }
  removeDyn(c) { this.cut(c); this.around(c); }
  around(c) { const R = (c.r ?? Math.hypot(c.hx, c.hz)) + 1; this.refresh(c.x - R, c.z - R, c.x + R, c.z + R); }

  /* ---------- finding the way ---------- */
  refresh(x0, z0, x1, z1) { const m = this.map, B = this.blk; for (let j = Math.floor(z0); j < Math.ceil(z1); j++) for (let i = Math.floor(x0); i < Math.ceil(x1); i++) { const x = i + 0.5, z = j + 0.5, k = ((j & NM) << 8) + (i & NM); let bad = m.sample(m.dry, x, z) < 0.3, struck = false; const a = this.grid.get(Math.floor(x / 4) * 4096 + Math.floor(z / 4)); if (a && (!bad || B)) for (const c of a) if (!c.off && (c.r ? (c.x - x) ** 2 + (c.z - z) ** 2 < (c.r + 0.35) ** 2 : obbDist(c, x, z) < 0.35)) { bad = struck = true; break; } const q = ((Math.floor(z * 2) & WM) << WB) + (Math.floor(x * 2) & WM), r = m.rampId[q], l = m.clv[q]; let H = r && m.ramps[r - 1] ? m.rampH(m.ramps[r - 1], x, z) : l >= 0 ? l * LH : WATER_Y;
    if (B && B.some(x, z)) { const wet = l < 0 && !r, n = B.nav(x, z, H, wet); if (n !== null) { H = n; if (n > 900) bad = true; else if (wet || !struck) bad = struck; } else if (bad && !struck && !wet && B.apron(x >> 1, z >> 1)) bad = false; } this.nb[k] = bad ? 1 : 0; this.navH[k] = H; } }
  navMask() { return this.nb; }
  updateFlow(x, z, reach = 30) {
    if (this.stale) { this.stale = false; this.refresh(x - 24, z - 24, x + 24, z + 24); } const f = this.flow, b = this.nb, H = this.navH, q = this.queue; f.fill(1e9); let i0 = Math.floor(x), j0 = Math.floor(z); if (b[((j0 & NM) << 8) + (i0 & NM)]) { let bi = 0, bj = 0, bd = 1e9; for (let j = -5; j <= 5; j++) for (let i = -5; i <= 5; i++) if (!b[(((j0 + j) & NM) << 8) + ((i0 + i) & NM)] && i * i + j * j < bd) { bd = i * i + j * j; bi = i; bj = j; } if (bd > 100) return; i0 += bi; j0 += bj; }
    let a = 0, e = 0; const s = ((j0 & NM) << 8) + (i0 & NM); q[e++] = s; f[s] = 0; while (a < e && e < q.length - 8) { const k = q[a++], d = f[k]; if (d > reach) continue; const i = k & NM, j = k >> 8; for (let n = 0; n < 24; n += 3) { const ii = (i + DD[n]) & NM, jj = (j + DD[n + 1]) & NM, p = (jj << 8) + ii; if (b[p]) continue; if (DD[n + 2] > 1 && (b[(j << 8) + ii] || b[(jj << 8) + i])) continue; const up = H[k] - H[p]; if (up > HOP) continue; const nd = d + DD[n + 2] + (up > 0.75 ? HOPS : 0); if (nd < f[p] - 0.01) { f[p] = nd; q[e++] = p; } } }
  }
  flowDir(x, z) { const f = this.flow, H = this.navH, i = Math.floor(x), j = Math.floor(z), k = ((j & NM) << 8) + (i & NM), h0 = H[k]; let best = f[k], bi = 0, bj = 0; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { if (!di && !dj) continue; const p = (((j + dj) & NM) << 8) + ((i + di) & NM), v = f[p]; if (v >= best || (di && dj && (f[((j & NM) << 8) + ((i + di) & NM)] > 1e8 || f[(((j + dj) & NM) << 8) + (i & NM)] > 1e8))) continue; if (H[p] - h0 > HOP) continue; best = v; bi = di; bj = dj; } if (best > 1e8) return null; if (!bi && !bj) return [0, 0, best]; const tx = i + bi + 0.5 - x, tz = j + bj + 0.5 - z, l = Math.hypot(tx, tz) || 1; return [tx / l, tz / l, best]; }

  /* ---------- light of torches, windows and fires, one texel per unit ---------- */
  lamp(l) { const c = new THREE.Color(l.color), q = { x: l.x, z: l.z, r: l.r, c: [c.r, c.g, c.b] }; this.lamps.add(q); return q; }
  addLamp(x, z, color, r = 9) { const q = this.lamp({ x, z, color, r }); this.relight(x - r, z - r, x + r, z + r); return q; }
  dropLamp(q) { if (this.lamps.delete(q)) this.relight(q.x - q.r, q.z - q.r, q.x + q.r, q.z + q.r); }
  relight(x0, z0, x1, z1) { x0 = Math.floor(x0); z0 = Math.floor(z0); x1 = Math.ceil(x1); z1 = Math.ceil(z1); const L = [...this.lamps].filter((l) => l.x + l.r > x0 && l.x - l.r < x1 && l.z + l.r > z0 && l.z - l.r < z1), d = this.ld; for (let j = z0; j < z1; j++) for (let i = x0; i < x1; i++) { let r = 0, g = 0, b = 0; for (const l of L) { const q = Math.hypot(i + 0.5 - l.x, j + 0.5 - l.z); if (q >= l.r) continue; const f = (1 - q / l.r) ** 1.6; r += l.c[0] * f; g += l.c[1] * f; b += l.c[2] * f; } const o = (((j & (LS - 1)) * LS) + (i & (LS - 1))) * 4; d[o] = Math.sqrt(clamp(r / 3.4)) * 255; d[o + 1] = Math.sqrt(clamp(g / 3.4)) * 255; d[o + 2] = Math.sqrt(clamp(b / 3.4)) * 255; d[o + 3] = 255; } this.lt.needsUpdate = true; }

  /* ---------- props that can be struck and felled ---------- */
  shake(n, amp = 1) { const q = HIT.value[this.hitI++ % 4]; q.set(n.x, n.z, 0, amp); }
  hide(n) { const g = n.c.meshes.props?.geometry; if (!g || n.off) return; n.off = true; const a = g.attributes.position, p = a.array; for (let i = n.v0; i < n.v0 + n.vn; i++) { p[i * 3] = n.x; p[i * 3 + 1] = n.y - 3; p[i * 3 + 2] = n.z; } a.addUpdateRange(n.v0 * 3, n.vn * 3); a.needsUpdate = true; if (n.col) { this.cut(n.col); const i = n.c.cols.indexOf(n.col); if (i >= 0) n.c.cols.splice(i, 1); this.around(n.col); } }
  // Standing props within r of a point.
  *nodesNear(x, z, r) { const c0 = Math.floor((x - r) / CU), c1 = Math.floor((x + r) / CU), d0 = Math.floor((z - r) / CU), d1 = Math.floor((z + r) / CU); for (let cz = d0; cz <= d1; cz++) for (let cx = c0; cx <= c1; cx++) { const c = this.chunks.get(cid(cx, cz)); if (!c?.ready) continue; for (const n of c.nodes) if (!n.off && Math.abs(n.x - x) < r + 1 && Math.abs(n.z - z) < r + 1) yield n; } }
  chunkAt(x, z) { const c = this.chunks.get(cid(Math.floor(x / CU), Math.floor(z / CU))); return c?.ready ? c : null; }

  drawMini(ctx, X, Y, z) { for (const c of this.chunks.values()) { if (!c.ready) continue; if (c.mini && !c.pic) { const q = (c.pic = document.createElement('canvas')); q.width = q.height = CU; q.getContext('2d').putImageData(new ImageData(c.mini, CU, CU), 0, 0); } if (c.pic) ctx.drawImage(c.pic, Math.floor(X(c.cx * CU)), Math.floor(Y(c.cz * CU)), Math.ceil(CU * z), Math.ceil(CU * z)); } }

  /* ---------- the hour and the region give the light ---------- */
  // day: t = share of the whole day, n = how much night, d = how much dusk or dawn.
  sky(dt, now) {
    const h = this.game?.hero, M = this.mix; if (h) { const w = this.world.mix(h.x / TILE, h.z / TILE, TMP); for (let i = 0; i < 6; i++) M[i] = now ? w[i] : damp(M[i], w[i], 0.9, dt); } const B = this.blend || (this.blend = {}), D = this.day; let sum = 0; for (let i = 0; i < 6; i++) sum += M[i] || 0; const mixv = (k, n, f) => { const o = (B[k] ||= new Float32Array(n)); o.fill(0); for (let i = 0; i < 6; i++) { if (M[i] < 0.002) continue; const v = SKY[i][k]; for (let q = 0; q < n; q++) o[q] += (v[q] * M[i]) / sum; } return f ? f(o) : o; };
    const n = D.n, d = D.d, day = 1 - n, sc = mixv('sunCol', 3), sk = mixv('sky', 3), gr = mixv('ground', 3), fg = mixv('fog', 3), fr = mixv('fogR', 2), rl = mixv('rimL', 3), gd = mixv('grade', 3), ta = mixv('tintA', 3), tb = mixv('tintB', 3), ex = mixv('fx', 4), lp = mixv('lamp', 4);
    const q = (D.t - 0.35) * 3.2, day3 = [clamp(-q, -0.75, 0.75), 0.86 - Math.abs(q) * 0.32, 0.44]; U.uSunDir.value.set(lerp(day3[0], -0.4, n), lerp(Math.max(0.42, day3[1]), 0.82, n), lerp(day3[2], 0.42, n)).normalize();
    const S = U.uSunCol.value, N = D.moon || [0.33, 0.43, 0.84], T0 = D.moon ? 0.1 : 0; S.setRGB(lerp(sc[0] * (1 + 0.16 * d), N[0], n), lerp(sc[1] * (1 - 0.16 * d), N[1], n), lerp(sc[2] * (1 - 0.4 * d), N[2], n), THREE.LinearSRGBColorSpace); U.uSky.value.setRGB(sk[0] * lerp(1, 0.44, n) + 0.05 * d, sk[1] * lerp(1, 0.49, n), sk[2] * lerp(1, 0.84, n) + 0.03 * d, THREE.LinearSRGBColorSpace); U.uGround.value.setRGB(gr[0] * lerp(1, 0.55, n), gr[1] * lerp(1, 0.55, n), gr[2] * lerp(1, 0.9, n), THREE.LinearSRGBColorSpace);
    U.uFogCol.value.setRGB(lerp(fg[0] * (1 + 0.1 * d), 0.028 + N[0] * T0, n), lerp(fg[1] * (1 - 0.12 * d), 0.034 + (N[1] - 0.3) * T0 * 0.5, n), lerp(fg[2] * (1 - 0.25 * d), 0.085 + (N[2] - 0.6) * T0, n), THREE.LinearSRGBColorSpace); U.uFog.value.set(lerp(fr[0], 24, n), lerp(fr[1], 84, n)); U.uRim.value.setRGB(lerp(rl[0], 0.24, n), lerp(rl[1], 0.28, n), lerp(rl[2], 0.46, n), THREE.LinearSRGBColorSpace); U.uCloud.value = lerp(0.36, 0.2, n); this.dark = lerp(0.22, 1, clamp(n + d * 0.6)); U.uLightAmt.value = this.dark; let fo = 0; for (let i = 1; i < 6; i++) if (M[i] > M[fo]) fo = i; U.uFoliage.value.set(TH[fo].foliage[0]); U.uFoliage2.value.set(TH[fo].foliage[1]);
    const g = this.e.post.mix.uniforms; g.grade.value.set(gd[0], gd[1] * lerp(1, 0.94, n), gd[2], 0); g.tintA.value.set(ta[0] * (1 + 0.05 * d) * lerp(1, 0.97, n), ta[1], ta[2] * (1 - 0.07 * d) * lerp(1, 1.05, n)); g.tintB.value.set(tb[0] * lerp(1, 0.93, n), tb[1] * lerp(1, 0.97, n), tb[2] * lerp(1, 1.08, n)); g.fx.value.set(ex[0], ex[1] + n * 0.2, ex[2] + n * 0.12, 0.03); const A = this.air; if (A) this.sky2(A, n, g); else U.uWx.value.set(0, 0);
    const T = (this.theme = this.theme2 || (this.theme2 = { ...TH[0], lamp: [0, 0, 0, 9] })), k = smooth(0, 0.7, n + d * 0.4); T.lamp[0] = lp[0] + (1.05 - lp[0]) * k; T.lamp[1] = lp[1] + (0.74 - lp[1]) * k; T.lamp[2] = lp[2] + (0.4 - lp[2]) * k; T.lamp[3] = lerp(Math.max(6, lp[3]), 11.5, k); void day; return fo;
  }
  // The weather lies over it: less sun and paler colours, mist that comes near, snow and puddles on the ground.
  sky2(A, n, g) {
    const k = A.dull, S = U.uSunCol.value, K = U.uSky.value, C = U.uFogCol.value, o = lerp(1, 0.42, k * (1 - n * 0.5)) * (1 - A.cover * 0.16 * (1 - n)); S.multiplyScalar(o); S.lerp(TC.setRGB(S.g * 0.96, S.g, S.g * 1.1, THREE.LinearSRGBColorSpace), k * 0.5); K.lerp(TC.setRGB(0.5, 0.55, 0.64, THREE.LinearSRGBColorSpace).multiplyScalar(lerp(1.1, 0.4, n)), k * 0.6);
    const l = lerp(lerp(0.44, 0.62, A.fog), 0.07, n), w = Math.max(k * 0.8, A.fog * 0.95); C.lerp(TC.setRGB(l * 0.94, l, l * 1.13, THREE.LinearSRGBColorSpace), w); if (A.fog > 0.01) { const d = (this.e.V || 14) * 1.866, F = U.uFog.value; F.set(lerp(F.x, d * 0.82, A.fog), lerp(F.y, d * 1.75, A.fog)); }
    U.uCloud.value *= 1 - k * 0.85; U.uWx.value.set(A.cover, A.wet); const G = g.grade.value; G.x *= 1 - k * 0.2; G.y *= 1 - k * 0.06; const c = A.cover * (1 - n); g.tintA.value.x *= 1 - 0.02 * k - 0.03 * c; g.tintA.value.z *= 1 + 0.04 * k + 0.04 * c;
  }
  dispose() { U.uWx.value.set(0, 0); for (const c of [...this.chunks.values()]) { if (!c.ready) continue; this.mesher.free(c); } this.e.scene.remove(this.group); this.bv?.dispose(); this.mesher.dispose(); this.lt.dispose(); for (const h of HIT.value) h.set(1e9, 1e9, 9, 0); }
}
const DD = [1, 0, 1, -1, 0, 1, 0, 1, 1, 0, -1, 1, 1, 1, 1.414, 1, -1, 1.414, -1, 1, 1.414, -1, -1, 1.414], TMP = new Float32Array(6), TC = new THREE.Color();
const lin = (h) => { const c = new THREE.Color(h); return [c.r, c.g, c.b]; };
const SKY = TH.map((t) => ({ sunCol: t.sunCol, sky: t.sky, ground: t.ground, fog: lin(t.fog), fogR: t.fogR, rimL: t.rimL, grade: t.grade, tintA: t.tintA, tintB: t.tintB, fx: [t.tilt ?? 0.75, t.bloom ?? 0.85, t.vig ?? 0.5, 0.03], lamp: t.lamp ? [t.lamp[0] * 0.5, t.lamp[1] * 0.5, t.lamp[2] * 0.5, t.lamp[3] ?? 8] : [0, 0, 0, 8] }));
void WATER;
