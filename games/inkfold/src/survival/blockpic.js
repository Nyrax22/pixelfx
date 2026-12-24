// Single blocks: pictures for the menus, small lumps that fly about, and the see-through preview of what would be built.
import * as THREE from 'three';
import { MATS, MAT, SH } from '../data/blocks.js';
import { DRAFTS, draw } from '../data/drafts.js';
import { Voxels, codeOf, keyOf, xOf, zOf } from './voxel.js';
import { meshBlocks, leafGeo } from './blockmesh.js';
import { BUF } from './blockgeo.js';
import { blockMat, ghostMat, TINT } from '../gfx/blocks.js';
import { makers } from '../gfx/portrait.js';
import { lazy } from '../gfx/models.js';
import { Facets } from '../gfx/proc.js';

// Nothing but air and the blocks one puts in.
class Alone extends Voxels { constructor() { super(null, {}); } base() { return -1; } shore() { return false; } apron() { return false; } }

/* ---------- pictures ---------- */
let mat = null;
// 'plank_oak' or 'plank_oak/stair'. Stands around the origin; r: half its size.
makers.blk = (q) => {
  mat ||= blockMat(); const [id, s = 'cube'] = q.split('/'), M = MAT[id], V = new Alone(), g = new THREE.Group(), T = s === 'stair' ? 2 : 0, H = { slab: 1, floor: 0.4, fence: 1.3, roof: 1.3, door: 2.7 }[s] || 2; V.put(3, 2, 3, codeOf(M.i, SH[s], T)); const ds = meshBlocks(V, 0, 0), put = (geo, x, y, z) => { const m = new THREE.Mesh(geo, mat); m.position.set(x, y, z); m.frustumCulled = false; g.add(m); };
  put(BUF.geo(), -7, -4 - H / 2, -7); for (const d of ds) put(leafGeo(d.M), d.ax ? 0 : -0.78, -H / 2, d.ax ? 0.78 : 0); return { g, r: s === 'cube' || s === 'stair' ? 1.62 : s === 'door' ? 1.75 : s === 'floor' ? 1.5 : 1.55, yaw: s === 'cube' || s === 'roof' || s === 'pillar' || s === 'slab' ? 0.785 : s === 'stair' ? 0.62 : 0.5 };
};

// 'hut/0': a whole building in one of its styles.
makers.draft = (q) => {
  mat ||= blockMat(); const [id, p] = q.split('/'), D = draw(id, +p || 0), V = new Alone(), g = new THREE.Group(), cx = 2 + D.w / 2, cz = 2 + D.l / 2, up = DRAFTS[id].water ? 3 : 2; for (const [x, y, z, m, s, t] of D.c) V.put(2 + x, up + y, 2 + z, codeOf(MAT[m].i, SH[s], t)); const H = D.h * 2; for (let j = 0; j < 2; j++) for (let i = 0; i < 2; i++) { const ds = meshBlocks(V, i * 8, j * 8), put = (geo, x, y, z, r = 0) => { const m = new THREE.Mesh(geo, mat); m.position.set(x - cx * 2, y - up * 2 - H * 0.46, z - cz * 2); m.rotation.y = r; m.frustumCulled = false; g.add(m); }; if (BUF.v) put(BUF.geo(), 0, 0, 0); for (const d of ds) put(leafGeo(d.M), d.ax ? d.x * 2 + 1 : d.x * 2 + 0.22, d.y * 2, d.ax ? d.z * 2 + 1.78 : d.z * 2 + 1, d.ax ? Math.PI / 2 : 0); }
  return { g, r: Math.max(Math.hypot(D.w, D.l) * 0.98, H * 0.78 + Math.min(D.w, D.l) * 0.42), yaw: -0.6 };
};

// The lump that hops out of the ground when a block is picked up: a small rounded cube in its colours.
const SURF = { nature: 'dirt', wood: 'wood', stone: 'stone', brick: 'masonry', roof: 'tiles', cloth: 'cloth', light: 'paper', metal: 'metal' };
for (const M of MATS) lazy.set('blk:' + M.id, () => { const f = new Facets(), a = 0.5, b = 0.38, y = 0.5, q = (x, h, z) => [x, y + h, z], c = TINT[M.side] ?? 0x9a8a70, t = TINT[M.top] ?? c, l = SURF[M.g];
  f.color(c, 0, l); for (const [s, w] of [[1, 0], [-1, 0], [1, 1], [-1, 1]]) { const v = (u, h, d) => (w ? q(s * d, h, -s * u) : q(s * u, h, s * d)); f.quad(v(-b, -b, a), v(b, -b, a), v(b, b, a), v(-b, b, a)); f.quad(v(-b, b, a), v(b, b, a), v(b, a, b), v(-b, a, b), 1.06); f.quad(v(b, -b, a), v(a, -b, b), v(a, b, b), v(b, b, a)); f.tri(v(b, b, a), v(a, b, b), v(b, a, b), 1.03); f.quad(v(-b, -a, b), v(b, -a, b), v(b, -b, a), v(-b, -b, a), 0.9); }
  f.color(t, 0, l); f.quad(q(-b, a, b), q(b, a, b), q(b, a, -b), q(-b, a, -b), 1.04); const g = f.geo(); g.computeBoundingBox(); return g; });

/* ---------- what would be built ---------- */
// Shows blocks that are not there yet, joined to those that are.
export class Ghost {
  constructor(level) { this.L = level; this.mat = ghostMat(level.mesher); this.pre = ghostMat(level.mesher); this.pre.colorWrite = false; this.pre.transparent = true; this.g = new THREE.Group(); this.g.matrixAutoUpdate = false; level.e.scene.add(this.g); this.key = ''; this.t = 0; }
  // cells: key -> code
  set(cells, key) {
    if (key === this.key) return; this.key = key; this.clear_(); if (!cells?.size) return; const V = this.L.blk, W = Object.assign(Object.create(V), { hp: new Map(), at: (x, y, z) => cells.get(keyOf(x, y, z)) || V.at(x, y, z) }), sec = new Set(); for (const k of cells.keys()) sec.add((zOf(k) >> 3) * 4096 + (xOf(k) >> 3));
    for (const s of sec) { const ds = meshBlocks(W, (s % 4096) * 8, ((s / 4096) | 0) * 8, cells); if (BUF.v) this.add_(BUF.geo(), true); for (const d of ds) { const ax = d.ax; this.add_(leafGeo(d.M), false, ax ? d.x * 2 + 1 : d.x * 2 + 0.22, d.y * 2, ax ? d.z * 2 + 1.78 : d.z * 2 + 1, ax ? Math.PI / 2 : 0); } }
  }
  add_(geo, own, x = 0, y = 0, z = 0, r = 0) { for (const m of [this.pre, this.mat]) { const q = new THREE.Mesh(geo, m); q.frustumCulled = false; q.castShadow = false; q.renderOrder = m === this.pre ? 20 : 21; q.position.set(x, y, z); q.rotation.y = r; q.updateMatrix(); q.matrixAutoUpdate = false; q.matrixWorld.copy(q.matrix); q.own = own && m === this.pre; this.g.add(q); } }
  clear_() { for (const q of [...this.g.children]) { if (q.own) q.geometry.dispose(); this.g.remove(q); } }
  // mode: 0 fine, 1 cannot be, 2 not enough of it, 3 to be taken away
  tick(dt, mode, show) { this.t += dt; this.g.visible = show && this.g.children.length > 0; if (!this.g.visible) return; const u = this.mat.uniforms, w = 0.5 + 0.5 * Math.sin(this.t * 5); u.uGhost.value.set(...[[0.62, 0.95, 0.55], [1, 0.32, 0.25], [1, 0.6, 0.2], [1, 0.3, 0.22]][mode], mode === 0 ? 0.16 + 0.08 * w : mode === 3 ? 0.42 + 0.16 * w : 0.52); u.uSee.value = mode === 0 ? 0.74 + 0.1 * w : mode === 3 ? 0.82 : 0.64; }
  dispose() { this.clear_(); this.L.e.scene.remove(this.g); this.mat.dispose(); this.pre.dispose(); }
}
