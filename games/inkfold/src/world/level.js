// A loaded map in play: meshes, collision, line of sight and path finding.
import * as THREE from 'three';
import { Terrain } from './terrain.js';
import { Props, COL, colliderFor, obbDist } from './props.js';
import { LH, CELL, PAGE_Y } from './map.js';
import { U } from '../gfx/uniforms.js';
import { clamp } from '../core/math.js';
import { STEP, HOLD, TALL } from '../survival/voxel.js';

const GRID = 4, NAV = 1; // nav node spacing in world units
export const HOP = 2.3, HOPS = 4; // a step up that can be hopped, and how much of a detour it is worth
export const DEEP = -1.5; // where the feet of a swimmer are
const V = (o, c) => o.value.setRGB(...c, THREE.LinearSRGBColorSpace);

export class Level {
  constructor(map, theme, engine) {
    this.map = map; this.theme = theme; this.e = engine; this.blk = null; if (map.stream) return; for (const p of map.props) p.shade ??= (COL[p.name]?.shade || 0) * p.s;
    if (map.dungeon) this.solidMask(); this.terrain = new Terrain(map, theme); this.props = new Props(map, theme); this.group = new THREE.Group(); this.group.add(this.terrain.group, this.props.group); engine.scene.add(this.group);
    this.grid = new Map(); this.dyn = new Set(); for (const c of this.props.colliders) this.insert(c); for (const b of map.boxes) this.insert({ sn: 0, cs: 1, y: 0, h: 3, ...b });
    this.nw = Math.ceil(map.ww / NAV); this.nh = Math.ceil(map.wh / NAV); this.flow = new Float32Array(this.nw * this.nh).fill(1e9); this.navT = 0; this.navBlock = null; this.applyTheme();
  }
  applyTheme() {
    const t = this.theme, e = this.e; U.uSunDir.value.set(...t.sun).normalize(); V(U.uSunCol, t.sunCol); V(U.uSky, t.sky); V(U.uGround, t.ground); U.uFogCol.value.set(t.fog); U.uFog.value.set(...t.fogR); V(U.uRim, t.rimL); U.uCloud.value = t.cloud ?? 0; U.uFoliage.value.set(t.foliage[0]); U.uFoliage2.value.set(t.foliage[1]); U.uSnow.value = t.snow ?? 0; const m = this.map; U.uMapSize.value.set(m.cw * CELL, m.ch * CELL, m.org, m.org); U.uLightMap.value = this.terrain.lmap; U.uLightAmt.value = m.lights.length ? 1 : 0;
    const g = e.post.mix.uniforms; g.grade.value.set(t.grade[0], t.grade[1], t.grade[2], 0); g.tintA.value.set(...t.tintA); g.tintB.value.set(...t.tintB); g.fx.value.set(t.tilt ?? 0.75, t.bloom ?? 0.85, t.vig ?? 0.5, 0.03); e.bounds = [-3, -3, m.ww + 3, m.wh + 3];
  }
  // Cells that stop torch light in dungeons: anything that is not floor, plus wall boxes.
  solidMask() { const m = this.map; m.solidC = new Uint8Array(m.cw * m.ch); for (let k = 0; k < m.solidC.length; k++) m.solidC[k] = m.lv[k] === -2 && !m.pit?.[k] ? 1 : 0; for (const p of m.props) { if (!/^wall(?!_half|_shelf)|^pillar$/.test(p.name)) continue; const c = colliderFor(p, 0); if (c && c.hx) m.each((c.x - 3) / 2, (c.z - 3) / 2, (c.x + 3) / 2, (c.z + 3) / 2, (k, x, z) => { if (obbDist(c, x * 2, z * 2) < 0) m.solidC[k] = 1; }); } }
  insert(c) { const R = c.r ?? Math.hypot(c.hx, c.hz); for (let j = Math.floor((c.z - R - 1) / GRID); j <= Math.floor((c.z + R + 1) / GRID); j++) for (let i = Math.floor((c.x - R - 1) / GRID); i <= Math.floor((c.x + R + 1) / GRID); i++) { const k = i * 4096 + j; let a = this.grid.get(k); if (!a) this.grid.set(k, (a = [])); a.push(c); } return c; }
  // Doors, chests, blocks: can move or disappear.
  addDyn(c) { this.dyn.add(c); this.navBlock = null; return c; }
  removeDyn(c) { this.dyn.delete(c); this.navBlock = null; }
  *near(x, z) { const a = this.grid.get(Math.floor(x / GRID) * 4096 + Math.floor(z / GRID)); if (a) yield* a; yield* this.dyn; }
  // How far from the nearest wall for someone whose feet are at height y. Heroes swim; water stops everything else that walks.
  wall(a, F, x, z) { const m = this.map, d = m.sample(F, x, z); if (a.swims || a.wade > 0) return Math.min(d, m.sample(m.edgeSdf, x, z)); const s = -m.sample(m.shore, x, z), B = this.blk; return s < 1.2 && B && B.some(x, z) && B.deck(x, z, a.gy + a.air) ? d : Math.min(d, s); }
  // Push a circle out of everything solid. Returns true if it touched something.
  resolve(a, fly) {
    const m = this.map, y = a.gy + a.air; let hit = false; const F = fly ? m.edgeSdf : m.sdf3[clamp(Math.floor((y + (a.reach ?? 0.35)) / LH), 0, m.maxLv)], at = fly ? (x, z) => m.sample(F, x, z) : (x, z) => this.wall(a, F, x, z);
    for (let it = 0; it < 3; it++) { const d = at(a.x, a.z); if (d >= a.r) break; const e = 0.3; let gx = at(a.x + e, a.z) - at(a.x - e, a.z), gz = at(a.x, a.z + e) - at(a.x, a.z - e); const l = Math.hypot(gx, gz); if (l < 1e-4) break; gx /= l; gz /= l; const p = Math.min(a.r - d, 0.6); a.x += gx * p; a.z += gz * p; a.hitN = [gx, gz]; hit = true; }
    const over = a.air > 0.05 && a.swims ? 0.5 : 0.1; for (let it = 0; it < 2; it++) for (const c of this.near(a.x, a.z)) {
      if (c.off || c.own === a || (c.pass && a.team === 'hero')) continue; if (fly && (c.h ?? 9) < 3) continue; if (!fly && c.y !== undefined && (y + over > c.y + (c.h ?? 9) || y + 1.6 < c.y)) continue;
      if (c.r) { const dx = a.x - c.x, dz = a.z - c.z, R = c.r + a.r, q = dx * dx + dz * dz; if (q < R * R) { const l = Math.sqrt(q) || 0.001; a.x = c.x + (dx / l) * R; a.z = c.z + (dz / l) * R; a.hitN = [dx / l, dz / l]; a.hitC = c; hit = true; } }
      else { const dx = a.x - c.x, dz = a.z - c.z, u = dx * c.cs - dz * c.sn, v = dx * c.sn + dz * c.cs; if (Math.abs(u) > c.hx + a.r || Math.abs(v) > c.hz + a.r) continue; const cu = clamp(u, -c.hx, c.hx), cv = clamp(v, -c.hz, c.hz); let nu = u - cu, nv = v - cv, l = Math.hypot(nu, nv), p; if (l < 1e-5) { const pu = c.hx - Math.abs(u), pv = c.hz - Math.abs(v); if (pu < pv) { nu = Math.sign(u) || 1; nv = 0; p = pu + a.r; } else { nu = 0; nv = Math.sign(v) || 1; p = pv + a.r; } } else { if (l >= a.r) continue; p = a.r - l; nu /= l; nv /= l; } const nx = nu * c.cs + nv * c.sn, nz = -nu * c.sn + nv * c.cs; a.x += nx * p; a.z += nz * p; a.hitN = [nx, nz]; a.hitC = c; hit = true; } }
    const B = this.blk; if (B && B.some(a.x, a.z) && B.push(a, y, fly)) hit = true; return hit;
  }
  // Move by (dx, dz) in small steps, settling on the ground after each.
  move(a, dx, dz, fly = false) {
    const d = Math.hypot(dx, dz), n = Math.max(1, Math.ceil(d / 0.32)); let hit = false; a.hitC = null; a.hitB = 0; for (let i = 0; i < n; i++) { a.x += dx / n; a.z += dz / n; if (this.resolve(a, fly)) hit = true; this.ground(a, fly); } return hit;
  }
  // Take the height of whatever lies below. Someone in the air stays where they are, a small step is drawn as a slope (dip).
  ground(a, fly) {
    const m = this.map, k = m.cellAt(a.x, a.z); if (k < 0) return; const r = m.rampId[k], l = r ? 0 : m.clv[k], y = a.gy + (a.air || 0); let h = r ? m.rampH(m.ramps[r - 1], a.x, a.z) : l >= 0 ? l * LH : fly ? 0 : a.deep ?? DEEP; a.wet = l < 0;
    if (a.swims && !fly) { const t = this.topAt(a, y); if (t > h) { h = t; a.wet = false; } } const B = this.blk, on = !!B && !fly && B.some(a.x, a.z); if (on) { const up = a.air > 0.05 ? HOLD : STEP, t = B.under(a.x, a.z, y + up); if (t > h) { h = t; a.wet = false; } if (a.vair > 0) { const c = B.ceil(a.x, a.z, a.gy + 1.2); if (y + TALL > c) { a.vair = 0; if (c - TALL < y) return this.bump(a, h, c - TALL); } } } const d = y - h; a.lv = Math.max(0, Math.floor((h + 0.35) / LH));
    if (fly) { a.dip += a.gy - h; a.gy = h; return; } if (d < 0) { if (d < -0.2) a.dip = Math.max(-2, a.dip + d); a.air = 0; if (a.vair > 0) a.vair = 0; } else if (a.air > 0 || d > (on ? STEP : 0.35)) a.air = d; else if (d > 0.2) a.dip += d; a.gy = h;
  }
  // The head meets a ceiling.
  bump(a, h, y) { a.gy = h; a.air = Math.max(0, y - h); a.lv = Math.max(0, Math.floor((h + 0.35) / LH)); }
  // Put someone down where they are, at once.
  settle(a) { a.gy = this.blk?.some(a.x, a.z) ? Math.max(0, this.height(a.x, a.z)) : 0; a.air = a.vair = 0; a.up_ = false; this.ground(a, a.fly); a.air = a.dip = 0; }
  // Rocks, crates and walls can be stood on: the highest such top under someone whose feet are at y.
  topAt(a, y) { let t = -9; for (const c of this.near(a.x, a.z)) { if (c.off || c.y === undefined || c.soft || c.own === a) continue; const q = c.y + (c.h ?? 9); if (q > y + 0.5 || q < t || q < y - 3) continue; if (c.r ? (c.x - a.x) ** 2 + (c.z - a.z) ** 2 < (c.r + 0.12) ** 2 : obbDist(c, a.x, a.z) < 0.12) t = q; } return t; }
  height(x, z) { const m = this.map, h = Math.max(m.heightAt(x, z), PAGE_Y), B = this.blk; return B && B.some(x, z, 0.1) ? B.floor(x, z, h) : h; }
  dryAt(x, z, r = 0.45) { const m = this.map, k = m.cellAt(x, z); if (k < 0) return false; const B = this.blk, q = B && B.some(x, z) ? B.stand(x, z, r) : null; if (q === false || (!q && m.sample(m.dry, x, z) < r)) return false; for (const c of this.near(x, z)) { if (c.off) continue; if (c.r ? (c.x - x) ** 2 + (c.z - z) ** 2 < (c.r + r) ** 2 : obbDist(c, x, z) < r) return false; } return true; }
  // Free dry ground: here, close by, or nowhere.
  landSpot(x, z, reach = 5) { if (this.dryAt(x, z)) return { x, z, near: true }; let best = null, bd = reach * reach; for (let r = 0.4; r <= reach; r += 0.4) { for (let i = 0; i < 24; i++) { const a = (i / 24) * 6.283, px = x + Math.cos(a) * r, pz = z + Math.sin(a) * r; if (r * r < bd && this.dryAt(px, pz)) { best = { x: px, z: pz }; bd = r * r; } } if (best) return best; } return best; }
  // Straight line free of walls (and of cliffs higher than the shooter).
  los(x0, z0, x1, z1, y = 0, r = 0.1) { const d = Math.hypot(x1 - x0, z1 - z0), n = Math.max(1, Math.ceil(d / 0.6)), m = this.map; for (let i = 1; i < n; i++) { const x = x0 + ((x1 - x0) * i) / n, z = z0 + ((z1 - z0) * i) / n; if (m.heightAt(x, z) > y + 1.3) return false; const B = this.blk; if (B && B.some(x, z) && (B.solid(x, y + 1.1, z, 1) || B.solid(x - (x1 - x0) / n / 2, y + 1.1, z - (z1 - z0) / n / 2, 1))) return false; for (const c of this.near(x, z)) { if (c.off || (c.h ?? 9) < 1.4 || (c.y !== undefined && c.y + (c.h ?? 9) < y + 0.6)) continue; if (c.r ? (c.x - x) ** 2 + (c.z - z) ** 2 < (c.r + r) ** 2 : obbDist(c, x, z) < r) return false; } } return true; }
  // Someone faces the direction (dx, dz): the height of the next ground if it is a step up they can hop, otherwise null.
  ledge(a, dx, dz, up = HOP) { const m = this.map, y = a.gy + a.air; for (const q of [0.75, 1.15]) { const x = a.x + dx * q, z = a.z + dz * q, k = m.cellAt(x, z); if (k < 0) return null; const B = this.blk; if (B && B.some(x, z)) { const t = B.ledge(x, z, y, up); if (t === -1) return null; if (t !== null) return t; } if (m.clv[k] < 0 && !m.rampId[k]) continue; const h = m.heightAt(x, z); if (h > y + 0.35) return h <= y + up ? h : null; } return null; }

  /* --- path finding: distance to the hero over a 1-unit grid, refreshed a few times a second --- */
  navMask() { if (this.navBlock) return this.navBlock; const n = this.nw * this.nh, b = new Uint8Array(n), m = this.map; for (let j = 0; j < this.nh; j++) for (let i = 0; i < this.nw; i++) { const x = (i + 0.5) * NAV, z = (j + 0.5) * NAV; let bad = m.sample(m.dry, x, z) < 0.3; if (!bad) for (const c of this.near(x, z)) { if (c.off) continue; if (c.r ? (c.x - x) ** 2 + (c.z - z) ** 2 < (c.r + 0.35) ** 2 : obbDist(c, x, z) < 0.35) { bad = true; break; } } b[j * this.nw + i] = bad ? 1 : 0; } this.navH = new Float32Array(n); for (let k = 0; k < n; k++) this.navH[k] = m.heightAt(((k % this.nw) + 0.5) * NAV, (((k / this.nw) | 0) + 0.5) * NAV); return (this.navBlock = b); }
  updateFlow(x, z, reach = 30) {
    const w = this.nw, h = this.nh, f = this.flow, b = this.navMask(), H = this.navH; f.fill(1e9); let s = clamp(Math.floor(z / NAV), 0, h - 1) * w + clamp(Math.floor(x / NAV), 0, w - 1); if (b[s]) { let bs = -1, bd = 1e9; for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const q = s + j * w + i; if (q >= 0 && q < b.length && !b[q] && i * i + j * j < bd) { bd = i * i + j * j; bs = q; } } if (bs < 0) return; s = bs; }
    const q = this._q || (this._q = new Int32Array(w * h * 2)); let a = 0, e = 0; q[e++] = s; f[s] = 0; const D = [1, 0, 1, -1, 0, 1, 0, 1, 1, 0, -1, 1, 1, 1, 1.414, 1, -1, 1.414, -1, 1, 1.414, -1, -1, 1.414];
    while (a < e && e < q.length - 8) { const k = q[a++], d = f[k]; if (d > reach) continue; const i = k % w, j = (k / w) | 0; for (let n = 0; n < 24; n += 3) { const ii = i + D[n], jj = j + D[n + 1]; if (ii < 0 || jj < 0 || ii >= w || jj >= h) continue; const p = jj * w + ii; if (b[p]) continue; if (D[n + 2] > 1 && (b[j * w + ii] || b[jj * w + i])) continue; const up = H[k] - H[p]; if (up > HOP) continue; const nd = d + D[n + 2] + (up > 0.75 ? HOPS : 0); if (nd < f[p] - 0.01) { f[p] = nd; q[e++] = p; } } }
  }
  // Direction to walk from (x, z) to get closer to the hero. Null if there is no way.
  flowDir(x, z) { const w = this.nw, h = this.nh, f = this.flow, i = clamp(Math.floor(x / NAV), 0, w - 1), j = clamp(Math.floor(z / NAV), 0, h - 1); let best = f[j * w + i], bi = 0, bj = 0; const H = this.navH, h0 = H ? H[j * w + i] : 0; for (let dj = -1; dj <= 1; dj++) for (let di = -1; di <= 1; di++) { if (!di && !dj) continue; const ii = i + di, jj = j + dj; if (ii < 0 || jj < 0 || ii >= w || jj >= h) continue; const v = f[jj * w + ii]; if (v >= best || (di && dj && (f[j * w + ii] > 1e8 || f[jj * w + i] > 1e8))) continue; if (H && H[jj * w + ii] - h0 > HOP) continue; best = v; bi = di; bj = dj; } if (best > 1e8) return null; if (!bi && !bj) return [0, 0, best]; const tx = (i + bi + 0.5) * NAV - x, tz = (j + bj + 0.5) * NAV - z, l = Math.hypot(tx, tz) || 1; return [tx / l, tz / l, best]; }
  dispose() { this.e.scene.remove(this.group); this.terrain.dispose(); this.props.dispose(); }
}
