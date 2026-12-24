// Blocks turned into meshes, one for every 8 x 8 squares, doors that swing, and houses that open up when the hero is inside.
import * as THREE from 'three';
import { SH, MATS } from '../data/blocks.js';
import { blockMat, blockDepth, capMat, TINT, BU, CUT } from '../gfx/blocks.js';
import { TOPY, SN, FLOOR_H, DX, DZ, keyOf, matOf, shapeOf, turnOf } from './voxel.js';
import { BUF, E, Wt, T, B, S, N, DIR, LIFT, DOOR_H, ROUND, PAIRS, POST, STICK, boxesOf, leafBoxes, softOf, roughOf, soft, rounds, turned, pillar, panel, roofField, roofTile } from './blockgeo.js';
import { clamp, damp } from '../core/math.js';

const { cube: CUBE, slab: SLAB, stair: STAIR, wall: WALL, window: WINDOW, door: DOOR, roof: ROOF, floor: FLOOR, fence: FENCE, pillar: PILLAR } = SH;
const STEP_HI = [[0, 0, 2, 1], [1, 0, 2, 2], [0, 1, 2, 2], [0, 0, 1, 2]], STEP_LO = [[0, 1, 2, 2], [0, 0, 1, 2], [0, 0, 2, 1], [1, 0, 2, 2]];
const RAD = MATS.map((m) => Math.min(0.45, softOf(m))), ROUGH = MATS.map(roughOf), KIND = MATS.map((m) => (m.see ? 3 : m.lit ? 1 : m.id === 'turf' ? 5 : m.id === 'path' ? 6 : 0));

/* ---------- what fills the half squares around a stretch of 8 x 8 squares ---------- */
// OCC: material + 1, LAND or 0; HIDE: 1 if it covers whatever touches it (not glass, nor a block that begins higher because of a door).
const NX = 20, NY = 38, LAND = 255, OCC = new Uint8Array(NX * NX * NY), HIDE = new Uint8Array(NX * NX * NY), AOV = [255, 200, 150, 112, 96]; let U0 = 0, W0 = 0;
const cell = (x, y, z) => ((y + 4) * NX + z - W0) * NX + x - U0;
const base = new Int8Array(100);
function survey(V, ox, oz) {
  U0 = ox * 2 - 2; W0 = oz * 2 - 2; OCC.fill(0); HIDE.fill(0);
  for (let j = 0; j < 10; j++) for (let i = 0; i < 10; i++) {
    const x = ox + i - 1, z = oz + j - 1, l = (base[j * 10 + i] = V.base(x, z)), X = x * 2, Z = z * 2; for (let y = -4; y < l * 2; y++) { const c = cell(X, y, Z); OCC[c] = OCC[c + 1] = OCC[c + NX] = OCC[c + NX + 1] = LAND; HIDE[c] = HIDE[c + 1] = HIDE[c + NX] = HIDE[c + NX + 1] = 1; }
    let below = 0; for (let y = -1; y <= TOPY; y++) { const b = V.at(x, y, z), s = shapeOf(b); if (b && s <= STAIR) { const m = (b & 255) + 1, h = matOf(b).see || (below && shapeOf(below) === DOOR) ? 0 : 1, H = s === STAIR ? STEP_HI[turnOf(b)] : null; for (let v = 0; v < 2; v++) for (let w = 0; w < 2; w++) for (let u = 0; u < 2; u++) { if (v && s !== CUBE && !(H && u >= H[0] && u < H[2] && w >= H[1] && w < H[3])) continue; const c = cell(X + u, y * 2 + v, Z + w); OCC[c] = m; HIDE[c] = h; } } below = b; }
  }
}
// Light that gets to a corner of a side: fewer free half squares around it, less light.
function shade(px, py, pz, i) {
  if (i < 0) return 236; const n = DIR[i], x = px + n[0] * 0.3, y = py + n[1] * 0.3, z = pz + n[2] * 0.3, a = i < 2 ? 1 : 0, b = i > 3 ? 1 : 2; let c = 0;
  for (let m = 0; m < 4; m++) { const p = m & 1 ? 0.3 : -0.3, q = m & 2 ? 0.3 : -0.3, u = Math.floor(x + (a === 0 ? p : 0)) - U0, v = Math.floor(y + (a === 1 ? p : b === 1 ? q : 0)) + 4, w = Math.floor(z + (b === 2 ? q : 0)) - W0; if (u >= 0 && w >= 0 && v >= 0 && u < NX && w < NX && v < NY && HIDE[(v * NX + w) * NX + u]) c++; } return AOV[c]; }

/* ---------- full blocks, half blocks and stairs ---------- */
const PART = { face: '', top: '', bot: '', kind: 0, tone: 0, shade, rough: 0, fine: false }, AXIS = [0, 0, 1, 1, 2, 2], LO = [0, 0, 0], HI = [0, 0, 0], AT = [0, 0, 0], STEPC = [1, NX * NX, NX];
// The part from (x0, y0, z0) to (x1, y1, z1) of the block at (X, Y, Z), in half squares; from: where it really begins.
function part(X, Y, Z, x0, y0, z0, x1, y1, z1, M, from) {
  LO[0] = x0; LO[1] = y0; LO[2] = z0; HI[0] = x1; HI[1] = y1; HI[2] = z1; // cut it where one half of a side is covered and the other is not
  for (let k = 0; k < 3; k++) { if (HI[k] - LO[k] < 2) continue; for (let i = 0; i < 6; i++) { const a = AXIS[i]; if (a === k) continue; const o = 3 - a - k; AT[a] = i & 1 ? LO[a] - 1 : HI[a]; for (let w = LO[o]; w < HI[o]; w++) { AT[o] = w; AT[k] = LO[k]; const c = cell(X + AT[0], Y + AT[1], Z + AT[2]), d = c + STEPC[k]; if (!OCC[c] !== !OCC[d] || HIDE[c] !== HIDE[d]) { const m = LO[k] + 1; if (k === 0) { part(X, Y, Z, x0, y0, z0, m, y1, z1, M, from); part(X, Y, Z, m, y0, z0, x1, y1, z1, M, from); } else if (k === 1) { part(X, Y, Z, x0, y0, z0, x1, m, z1, M, from); part(X, Y, Z, x0, m, z0, x1, y1, z1, M, from); } else { part(X, Y, Z, x0, y0, z0, x1, y1, m, M, from); part(X, Y, Z, x0, y0, m, x1, y1, z1, M, from); } return; } } } }
  let free = 0, draw = 0, shut = 0; for (let i = 0; i < 6; i++) { const a = AXIS[i]; AT[0] = x0; AT[1] = y0; AT[2] = z0; AT[a] = i & 1 ? LO[a] - 1 : HI[a]; const c = cell(X + AT[0], Y + AT[1], Z + AT[2]), o = OCC[c]; if (!o) { free |= 1 << i; draw |= 1 << i; } else if (M.see ? !HIDE[c] && o !== M.i + 1 : !HIDE[c] || o === LAND) draw |= 1 << i; else shut |= 1 << i; }
  const r = RAD[M.i]; rounds(ROUND, free);
  // a neighbour that is cut rounder, or not at all, would leave a gap: then the covered side shows after all
  if (!M.see) for (let i = 0; i < 6; i++) { if (!(shut & (1 << i)) || i === 3) continue; const a = AXIS[i]; for (const [j, k] of PAIRS) { if (AXIS[j] === a || AXIS[k] === a) continue; AT[a] = i & 1 ? LO[a] - 1 : HI[a]; AT[AXIS[j]] = j & 1 ? LO[AXIS[j]] : HI[AXIS[j]] - 1; AT[AXIS[k]] = k & 1 ? LO[AXIS[k]] : HI[AXIS[k]] - 1; const c = cell(X + AT[0], Y + AT[1], Z + AT[2]), o = OCC[c]; if (o === LAND || !o) continue; const q = !OCC[c + (j & 1 ? -1 : 1) * STEPC[AXIS[j]]] && !OCC[c + (k & 1 ? -1 : 1) * STEPC[AXIS[k]]] ? RAD[o - 1] : 0; if (q > (ROUND[j * 6 + k] ? r : 0) + 0.012) { draw |= 1 << i; break; } } }
  draw &= ~B; if (draw) soft([x0, Math.max(y0, from), z0, x1, y1, z1], X, Y, Z, draw, ROUND, r, PART);
}

/* ---------- one stretch of 8 x 8 squares ---------- */
const COVER = new Set([CUBE, SLAB, STAIR, WALL, WINDOW, DOOR, FLOOR, ROOF]), LONG = new Set([WALL, WINDOW]), FLAT = new Uint8Array(36), ROOFS = [];
// Fills BUF and returns the doors, which are meshes of their own. only: just these of them (key -> code).
export function meshBlocks(V, ox, oz, only) {
  const doors = []; BUF.reset(); survey(V, ox, oz); ROOFS.length = 0;
  for (let z = oz; z < oz + 8; z++) for (let x = ox; x < ox + 8; x++) for (let y = -1; y <= TOPY; y++) {
    const c = only ? only.get(keyOf(x, y, z)) : V.at(x, y, z); if (!c) continue; const M = matOf(c), s = shapeOf(c), X = x * 2, Y = y * 2, Z = z * 2, hp = V.hp.get(keyOf(x, y, z)), hurt = hp === undefined ? 0 : hp < M.hp * 0.34 ? 3 : hp < M.hp * 0.67 ? 2 : 1, h = ((x * 73856093) ^ (y * 19349663) ^ (z * 83492791)) >>> 0, up = V.at(x, y + 1, z), dn = V.at(x, y - 1, z), lift = dn && shapeOf(dn) === DOOR ? LIFT : 0;
    PART.face = M.side; PART.top = M.top; PART.bot = M.bot; PART.kind = KIND[M.i] + hurt * 8; PART.tone = M.g === 'nature' ? 225 + (h % 5) : 221 + (h % 13) - (M.g === 'stone' ? (h >> 5) % 9 : 0); PART.rough = ROUGH[M.i]; PART.fine = RAD[M.i] > 0.3; BUF.at(X, Y, Z);
    if (s === ROOF) { ROOFS.push([y, x, z, M, PART.tone, hurt]); continue; }
    if (s === CUBE) { part(X, Y, Z, 0, 0, 0, 2, 2, 2, M, lift); continue; }
    if (s === SLAB) { part(X, Y, Z, 0, 0, 0, 2, 1, 2, M, 0); continue; }
    if (s === STAIR) { const t = turnOf(c), l = STEP_LO[t], q = STEP_HI[t]; part(X, Y, Z, l[0], 0, l[1], l[2], 1, l[3], M, 0); part(X, Y, Z, q[0], 0, q[1], q[2], 2, q[3], M, 0); continue; }
    if (s === FLOOR) { let free = 0; for (const [i, e] of [[0, N], [1, E], [2, S], [3, Wt]]) { const n = V.at(x + DX[i], y, z + DZ[i]); if (!n || !COVER.has(shapeOf(n)) || shapeOf(n) === ROOF) free |= e; } if (!(PART.kind & 7)) PART.kind += 4; panel(X, Y, Z, FLOOR_H, free, M.g === 'nature' || M.g === 'stone' ? 0.5 : M.g === 'wood' ? 0.2 : 0.34, PART); continue; }
    if (s === PILLAR) { pillar(up && shapeOf(up) === PILLAR, dn && shapeOf(dn) === PILLAR, X, Y, Z, PART); continue; }
    // thin pieces: joined to their neighbours
    const m = V.arms(x, y, z, c), over = up && COVER.has(shapeOf(up)); if (s === FENCE) { turned(POST, 1, 1, 8, X, Y, Z, PART); for (let i = 0; i < 4; i++) if (m & (1 << i)) turned(STICK, 1 + DX[i] * 0.67, 1 + DZ[i] * 0.67, 6, X, Y, Z, PART); for (const b of boxesOf(FENCE, m, 0, M)) soft(b, X, Y, Z, ~b[6] & 63 & ~B, rounds(ROUND, ~b[6] & 63), 0, PART); continue; }
    let j = 0, meet = 0; for (let i = 0; i < 4; i++) { const n = V.at(x + DX[i], y, z + DZ[i]); if (!n || !(m & (1 << i))) continue; const q = shapeOf(n); if (q === CUBE || q === DOOR || (LONG.has(q) && s === DOOR)) meet |= 1 << i; else if (LONG.has(q)) { const a = V.at(x + DX[i], y + 1, z + DZ[i]); if (over && !(a && COVER.has(shapeOf(a)))) meet |= 1 << i; else j |= 1 << i; } }
    under(V, x, y, z, X, Y, Z, m); PART.face = M.side; const same = over && LONG.has(shapeOf(up)) && s !== DOOR && V.arms(x, y + 1, z, up) === m, r = Math.min(0.17, RAD[M.i]);
    for (const b of boxesOf(s, m, j | (s === DOOR ? meet : 0), M, lift)) {
      let skip = b[6] | B, sharp = (b[10] || 0) | B; if (b[4] >= 2 && over) { sharp |= T; if (same) skip |= T; } if (b[0] <= 0 && meet & 8) sharp |= Wt; if (b[3] >= 2 && meet & 2) sharp |= E; if (b[2] <= 0 && meet & 1) sharp |= N; if (b[5] >= 2 && meet & 4) sharp |= S;
      PART.face = b[7]; PART.top = b[8]; PART.bot = b[7]; PART.kind = (b[9] || KIND[M.i]) + hurt * 8; const own = b[7] === M.side; PART.rough = 0; soft(b, X, Y, Z, ~skip & 63, rounds(ROUND, ~(b[6] | sharp) & 63), own ? r : 0.05, PART); }
    if (s === DOOR) doors.push({ x, y, z, M, ax: m === 5 ? 1 : 0, a: 0, k: keyOf(x, y, z) });
  }
  if (ROOFS.length) { ROOFS.sort((a, b) => a[0] - b[0]); let ly = -9; for (const [y, x, z, M, tone, hurt] of ROOFS) { if (y !== ly) { roofField((a, b) => V.roofy(a, y, b), ox, oz); ly = y; } BUF.at(x * 2, y * 2, z * 2); roofTile(x - ox, z - oz, x * 2, y * 2 + 0.05, z * 2, [0, 1, 2, 3].map((i) => !V.roofy(x + DX[i], y, z + DZ[i])), M, { kind: (M.lit ? 1 : M.see ? 3 : 0) + hurt * 8, tone }); } }
  return doors;
}
// The floor of the room goes on up to a thin wall that stands in the next square.
function under(V, x, y, z, X, Y, Z, m) {
  const fl = (i, j) => { const c = V.at(x + i, y, z + j); return c && shapeOf(c) === FLOOR ? matOf(c) : null; }, put = (M, x0, z0, x1, z1) => { if (M) soft([x0, 0, z0, x1, FLOOR_H, z1], X, Y, Z, T, FLAT, 0, { face: M.side, top: M.top, kind: 4, tone: 226, shade }); };
  if (m === 10) { put(fl(0, -1), 0, 0, 2, 1); put(fl(0, 1), 0, 1, 2, 2); return; } if (m === 5) { put(fl(-1, 0), 0, 0, 1, 2); put(fl(1, 0), 1, 0, 2, 2); return; }
  for (const [i, j, x0, z0] of [[-1, -1, 0, 0], [1, -1, 1, 0], [-1, 1, 0, 1], [1, 1, 1, 1]]) { const a = m & (i < 0 ? 8 : 2), b = m & (j < 0 ? 1 : 4); let M = null; if (!a) M = fl(0, j); if (!M && !b) M = fl(i, 0); if (!M) M = fl(i, j); put(M, x0, z0, x0 + 1, z0 + 1); }
}
const LEAF = new Map();
export const leafGeo = (M) => { let g = LEAF.get(M.id); if (!g) { BUF.reset(); const F63 = rounds(new Uint8Array(36), 63); let n = 0; for (const b of leafBoxes(M)) { const v0 = BUF.v; soft(b, 0, 0, 0, 63, F63, 0.05, { face: b[7], top: b[8], kind: b[9], tone: 228 }); if (!n++ && (M.g === 'wood' || M.see)) for (let i = v0; i < BUF.v; i++) if (Math.abs(BUF.n[i * 4 + 2]) > 60) { const u = BUF.p[i * 3] / 1.56; BUF.u[i * 2] = BUF.n[i * 4 + 2] < 0 ? 1 - u : u; BUF.u[i * 2 + 1] = BUF.p[i * 3 + 1] / (DOOR_H - 0.24); } } LEAF.set(M.id, (g = BUF.geo())); } return g; };

export class BlockView {
  constructor(level, V) {
    this.L = level; this.V = V; this.sec = new Map(); this.dirty = new Set(); this.mat = blockMat(level.mesher); this.dep = blockDepth(); this.group = new THREE.Group(); this.group.matrixAutoUpdate = false; level.e.scene.add(this.group); this.popI = 0; this.pops = []; this.cutD = new Uint8Array(CUT * CUT).fill(255); const t = (this.cutT = new THREE.DataTexture(this.cutD, CUT, CUT, THREE.RedFormat)); t.magFilter = t.minFilter = THREE.NearestFilter; t.needsUpdate = true; BU.uCutMap.value = t; BU.uCut.value.set(0, 0, 0, 0); BU.uHid.value = 0; this.room = null; this.at_ = ''; this.stamp = 0; this.open = 0;
    V.changed = (x, y, z, o, c) => { this.touch(x, z, (o && shapeOf(o) === ROOF) || (c && shapeOf(c) === ROOF) ? 4 : 1); this.stamp++; this.onChange?.(x, y, z, o, c); };
  }
  touch(x, z, r = 1) { for (let j = (z - r) >> 3; j <= (z + r) >> 3; j++) for (let i = (x - r) >> 3; i <= (x + r) >> 3; i++) this.dirty.add(j * SN + i); }
  // A stretch of land has come (48 units) or gone.
  chunk(cx, cz, up) { for (let j = 0; j < 3; j++) for (let i = 0; i < 3; i++) { const k = (cz * 3 + j) * SN + cx * 3 + i; if (up) { if (this.V.n[k]) this.dirty.add(k); } else { this.drop(k); this.dirty.delete(k); } } }
  drop(k) { const s = this.sec.get(k); if (!s) return; if (s.mesh) { this.group.remove(s.mesh); s.mesh.geometry.dispose(); } for (const d of s.doors) this.group.remove(d.m); this.sec.delete(k); }
  // A block that has just been laid jumps into place.
  pop(x, y, z) { const q = BU.uPop.value[this.popI++ % 8]; q.set(x, y, z, 0.5); this.pops = this.pops.filter((p) => p.q !== q); this.pops.push({ q, t: 0 }); }

  /* ---------- one section ---------- */
  build(k) {
    const ox = (k % SN) * 8, oz = ((k / SN) | 0) * 8, doors = meshBlocks(this.V, ox, oz), old = this.sec.get(k), was = new Map((old?.doors || []).map((d) => [d.k, d])); if (old) this.drop(k); if (!BUF.v && !doors.length) return; const geo = BUF.geo(), mesh = new THREE.Mesh(geo, this.mat); mesh.customDepthMaterial = this.dep; mesh.castShadow = true; mesh.frustumCulled = false; mesh.matrixAutoUpdate = false; this.group.add(mesh);
    for (const d of doors) { const o = was.get(d.k); if (o) d.a = o.a; d.m = new THREE.Mesh(leafGeo(d.M), this.mat); d.m.customDepthMaterial = this.dep; d.m.castShadow = true; d.m.frustumCulled = false; d.m.matrixAutoUpdate = false; this.group.add(d.m); this.swing(d); }
    this.sec.set(k, { mesh, doors, x: ox * 2, z: oz * 2 });
  }

  /* ---------- doors ---------- */
  swing(d) { const m = d.m, X = d.x * 2, Y = d.y * 2, Z = d.z * 2, a = d.a * 1.9 * (d.dir || 1); m.position.set(d.ax ? X + 1 : X + 0.22, Y, d.ax ? Z + 1.78 : Z + 1); m.rotation.y = (d.ax ? Math.PI / 2 : 0) + a; m.updateMatrix(); m.matrixWorld.copy(m.matrix); }
  *near(who, d) { for (const a of who) if (a && !a.dead && Math.abs(a.x - d.x * 2 - 1) < 2.4 && Math.abs(a.z - d.z * 2 - 1) < 2.4 && Math.abs(a.y - d.y * 2) < 1.6) yield a; }

  /* ---------- every frame ---------- */
  tick(dt) {
    const L = this.L, g = L.game, h = g?.hero, m = L.map; if (this.dirty.size && h) { const l = [...this.dirty].sort((a, b) => this.far(a, h) - this.far(b, h)); let n = 0; const t0 = performance.now(); for (const k of l) { const x = (k % SN) * 16 + 8, z = ((k / SN) | 0) * 16 + 8; if (!m.loaded(x, z)) { this.dirty.delete(k); this.drop(k); continue; } if (n++ && performance.now() - t0 > 5) break; this.dirty.delete(k); this.build(k); } }
    if (!h) return; const e = L.e, t = e.target, V = e.V || 15, asp = e.w / e.h, hw = V * asp * 0.76 + 9, up = V * 1.06 + 9, dn = V * 0.62 + 20; const who = [h, ...(g.mates || [])];
    for (const s of this.sec.values()) { const see = s.x + 16 > t.x - hw && s.x < t.x + hw && s.z + 16 > t.z - up && s.z < t.z + dn; s.mesh.visible = see; for (const d of s.doors) { d.m.visible = see; if (!see) continue; const [w] = this.near(who, d); if (w && d.a < 0.02 && !d.on) { d.on = true; d.dir = (d.ax ? w.x > d.x * 2 + 1 : w.z < d.z * 2 + 1) ? 1 : -1; g.sfx('door', { x: d.x * 2 + 1, z: d.z * 2 + 1 }, 0.8); } if (!w && d.on && d.a > 0.9) d.on = false; const a = damp(d.a, w ? 1 : 0, 9, dt); if (Math.abs(a - d.a) > 1e-4) { if (!w && d.a > 0.12 && a <= 0.12) g.sfx('doorx', { x: d.x * 2 + 1, z: d.z * 2 + 1 }, 0.7); d.a = a; this.swing(d); } } }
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
    this.open = clamp(this.open + (this.room ? dt : -dt) * 6); C.w = this.open * 1.05; if (this.capM) this.capM.visible = this.open > 0;
    // is the hero hidden behind a house?
    let hid = 0; if (!this.room && V.total) for (let i = 1; i < 26; i++) { const d = i * 0.45; if (V.solid(h.x, h.y + 1.25 + d, h.z + d, 1)) { hid = 1; break; } } BU.uHid.value = clamp(BU.uHid.value + (hid ? dt : -dt) * 5);
  }
  // Decide how high everything around the room may stand.
  paint(r, l) {
    const V = this.V, D = this.cutD, C = BU.uCut.value; let mx = 0, mz = 0; for (const k of r.keys()) { mx += k % 4096; mz += (k / 4096) | 0; } const ox = Math.round(mx / r.size) - CUT / 2, oz = Math.round(mz / r.size) - CUT / 2; D.fill(255); const q = (y) => clamp(Math.round((y + 2) * 8), 0, 254), at = (x, z) => (z - oz) * CUT + x - ox, ok = (x, z) => x >= ox && z >= oz && x < ox + CUT && z < oz + CUT, low = (x, z, v) => { if (ok(x, z)) { const i = at(x, z); if (v < D[i]) D[i] = v; } }, F = Math.max(l, 0) * 2;
    for (const [k, y] of r) { const x = k % 4096, z = (k / 4096) | 0, v = q(y * 2); for (let j = -2; j <= 2; j++) for (let i = -2; i <= 2; i++) { const a = x + i, b = z + j, n = b * 4096 + a; if (r.has(n)) continue; if (Math.max(Math.abs(i), Math.abs(j)) === 2) { let c = 0; for (let e = y; e <= Math.min(TOPY, y + 1); e++) c ||= V.at(a, e, b); if (c && shapeOf(c) !== ROOF) continue; } low(a, b, V.at(a, y - 1, b) ? v : q(y * 2 - 1)); } low(x, z, v); }
    // what stands south of a room would hide its floor
    for (const k of r.keys()) { const x = k % 4096, z = (k / 4096) | 0; for (let j = 1; j < 7; j++) { if (r.has((z + j) * 4096 + x)) break; if (j === 1 && !(V.at(x, l, z + 1) && V.at(x, l + 1, z + 1))) { continue; } low(x, z + j, q(F + 0.35 + (j - 1) * 2)); if (j === 1) for (const i of [-1, 1]) if (!r.has((z + 1) * 4096 + x + i) && !r.has(z * 4096 + x + i)) low(x + i, z + 1, q(F + 0.35)); } }
    C.x = ox; C.y = oz; this.cutT.needsUpdate = true; this.caps(ox, oz);
  }
  // Closes what is cut open, so one looks at a sawn-off wall and not into a hollow one.
  caps(ox, oz) {
    const V = this.V, D = this.cutD, P = [], T = [], c3 = new THREE.Color(); for (let j = 0; j < CUT; j++) for (let i = 0; i < CUT; i++) { const v = D[j * CUT + i]; if (v === 255) continue; const h = v / 8 - 2, y = Math.floor(h / 2), f = h - y * 2, x = ox + i, z = oz + j, c = f > 0.1 && y >= -1 && y <= TOPY ? V.at(x, y, z) : 0; if (!c) continue; const s = shapeOf(c); if (s === ROOF || s === FLOOR || s === DOOR) continue; const M = matOf(c); if (M.see) continue; c3.setHex(TINT[M.side] ?? 0x8a7a60).multiplyScalar(M.g === 'wood' ? 1.05 : 0.85); for (const b of V.boxes(x, y, z, c)) { if (b[4] >= f || b[5] <= f) continue; const e = 0.025, x0 = x * 2 + b[0] + e, z0 = z * 2 + b[1] + e, x1 = x * 2 + b[2] - e, z1 = z * 2 + b[3] - e, Y = h - 0.012; P.push(x0, Y, z0, x0, Y, z1, x1, Y, z1, x0, Y, z0, x1, Y, z1, x1, Y, z0); for (let q = 0; q < 6; q++) T.push(c3.r, c3.g, c3.b, 1); } }
    if (this.capM) { this.group.remove(this.capM); this.capM.geometry.dispose(); this.capM = null; } if (!P.length) return; const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); g.setAttribute('tint', new THREE.Float32BufferAttribute(T, 4)); const m = (this.capM = new THREE.Mesh(g, (this.capT ||= capMat()))); m.frustumCulled = false; m.matrixAutoUpdate = false; m.castShadow = false; this.group.add(m);
  }
  // Would something at this height be hidden because the hero is on a lower floor of the same house?
  hides(x, y, z) { if (!this.room || this.open < 0.5) return false; const y0 = this.room.get((z >> 1) * 4096 + (x >> 1)); return !!y0 && y > y0 * 2 - 0.3; }
  dispose() { for (const k of [...this.sec.keys()]) this.drop(k); this.L.e.scene.remove(this.group); this.mat.dispose(); this.dep.dispose(); this.cutT.dispose(); this.capM?.geometry.dispose(); this.capT?.dispose(); BU.uCut.value.w = 0; BU.uHid.value = 0; for (const q of BU.uPop.value) q.x = 1e6; }
}
