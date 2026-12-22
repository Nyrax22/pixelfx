// Static props: merged per chunk into one mesh, plus colliders and grass.
import * as THREE from 'three';
import { geometry, meta } from '../gfx/models.js';
import { worldMat, depthMat } from '../gfx/materials.js';
import * as S from '../gfx/shaders.js';
import { U } from '../gfx/uniforms.js';
import { TILE, LH, CELL } from './map.js';
import { rng, noise2, clamp } from '../core/math.js';
import { COL, AUTO, WALL } from './shapes.js';
export { COL };

const CH = 32;
const v3 = new THREE.Vector3();

export function colliderFor(p, y) {
  const m = meta(p.name), s = p.s, c = COL[p.name] || {}; if (p.col === 0) return null; const w = (m.max[0] - m.min[0]) * s, d = (m.max[2] - m.min[2]) * s, cx = ((m.max[0] + m.min[0]) / 2) * s, cz = ((m.max[2] + m.min[2]) / 2) * s, sn = Math.sin(p.r), cs = Math.cos(p.r); const x = p.x + cx * cs + cz * sn, z = p.z - cx * sn + cz * cs, h = m.max[1] * s;
  const r = p.col ?? (c.r ? c.r * s : c.a ? (Math.min(w, d) / 2) * c.a : 0); if (r) return { x, z, r, y, h };
  if (c.box) return { x, z, hx: (w / 2) * c.box, hz: (d / 2) * c.box, sn, cs, y, h };
  if (WALL.test(p.name)) return { x, z, hx: w / 2, hz: Math.max(0.28, d / 2), sn, cs, y, h };
  if (AUTO.test(p.name) && h > 0.35) return Math.max(w, d) / Math.min(w, d) > 1.35 ? { x, z, hx: w / 2, hz: d / 2, sn, cs, y, h } : { x, z, r: ((w + d) / 4) * 0.92, y, h }; return null;
}

export class Props {
  constructor(map, theme) {
    this.group = new THREE.Group(); this.map = map; const chunks = new Map(); const mat = (this.mat = worldMat({ chunk: true, side: THREE.DoubleSide })), dep = (this.dep = depthMat({ chunk: true, side: THREE.DoubleSide })); this.colliders = []; let tris = 0;
    for (const p of map.props) { const k = Math.floor(p.x / CH) + ',' + Math.floor(p.z / CH); let c = chunks.get(k); if (!c) chunks.set(k, (c = { items: [], v: 0, i: 0 })); const g = geometry(p.name); c.items.push([p, g]); c.v += g.attributes.position.count; c.i += g.index.count; }
    for (const c of chunks.values()) {
      const P = new Float32Array(c.v * 3), N = new Int8Array(c.v * 3), C = new Uint8Array(c.v * 4), B = new Float32Array(c.v * 3), I = c.v > 65535 ? new Uint32Array(c.i) : new Uint16Array(c.i); let vo = 0, io = 0;
      for (const [p, g] of c.items) {
        const y = p.y ?? map.heightAt(p.x, p.z), a = g.attributes, n = a.position.count, sn = Math.sin(p.r), cs = Math.cos(p.r), sx = p.s * (p.sx ?? 1), sy = p.s * (p.sy ?? 1), tint = p.tint; const gp = a.position.array, gn = a.normal.array, gc = a.acol.array;
        for (let i = 0; i < n; i++) { const x = gp[i * 3] * sx, yy = gp[i * 3 + 1] * sy, z = gp[i * 3 + 2] * sx, o = (vo + i) * 3; P[o] = p.x + x * cs + z * sn; P[o + 1] = y + yy; P[o + 2] = p.z - x * sn + z * cs; const nx = gn[i * 3], nz = gn[i * 3 + 2]; N[o] = nx * cs + nz * sn; N[o + 1] = gn[i * 3 + 1]; N[o + 2] = -nx * sn + nz * cs; const q = (vo + i) * 4; for (let e = 0; e < 4; e++) C[q + e] = gc[i * 4 + e]; if (tint) { C[q] = Math.min(255, C[q] * tint[0]); C[q + 1] = Math.min(255, C[q + 1] * tint[1]); C[q + 2] = Math.min(255, C[q + 2] * tint[2]); } B[o] = p.x; B[o + 1] = y; B[o + 2] = p.z; }
        const gi = g.index.array; for (let i = 0; i < gi.length; i++) I[io + i] = gi[i] + vo; vo += n; io += gi.length; const col = colliderFor(p, y); if (col) this.colliders.push(col);
      }
      const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(P, 3)); g.setAttribute('normal', new THREE.BufferAttribute(N, 3, true)); g.setAttribute('acol', new THREE.BufferAttribute(C, 4, true)); g.setAttribute('abase', new THREE.BufferAttribute(B, 3)); g.setIndex(new THREE.BufferAttribute(I, 1)); g.computeBoundingBox(); g.boundingBox.min.y = -2; g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere()); tris += c.i / 3;
      const m = new THREE.Mesh(g, mat); m.customDepthMaterial = dep; m.castShadow = true; m.matrixAutoUpdate = false; this.group.add(m);
    }
    this.tris = tris; if (theme.grass) this.makeGrass(map, theme); void v3;
  }
  makeGrass(map, theme) {
    const r = rng(map.seed + 31), bl = 6, pos = [], nor = [], idx = []; for (let b = 0; b < bl; b++) { const a = (b / bl) * 6.283 + 0.4, ro = 0.07 + 0.08 * (b % 3), w = 0.075, h = 0.75 + 0.25 * ((b * 7) % 5) / 4, lean = 0.16 + 0.12 * ((b * 5) % 4) / 3, cx = Math.cos(a) * ro, cz = Math.sin(a) * ro, tx = Math.cos(a + 1.57) * w, tz = Math.sin(a + 1.57) * w * 0.4; const o = pos.length / 3; pos.push(cx - tx, 0, cz - tz, cx + tx, 0, cz + tz, cx + Math.cos(a) * lean, h, cz + Math.sin(a) * lean); for (let q = 0; q < 3; q++) nor.push(Math.cos(a), 1, 0); idx.push(o, o + 1, o + 2); }
    const chunks = new Map(), sp = theme.grass.space ?? 0.66, dens = theme.grass.d ?? 0.75, circles = this.colliders;
    for (let z = 0.3; z < map.wh; z += sp) for (let x = 0.3; x < map.ww; x += sp) {
      const px = x + r.range(-0.4, 0.4) * sp, pz = z + r.range(-0.4, 0.4) * sp, k = map.cellAt(px, pz); const patch = noise2(px * 0.13, pz * 0.13, map.seed) * 0.62 + noise2(px * 0.5, pz * 0.5, map.seed + 9) * 0.38; if (r() > dens * clamp((patch - 0.24) * 2.4, 0.06, 1)) continue; if (k < 0 || map.clv[k] < 0 || map.rampId[k] || map.deck[k] || map.pathF[k] > -0.35 || map.stoneF[k] > -0.3 || map.inkF[k] > -0.25 || map.dry[k] < 0.35 || map.ao[k] < 0.3) continue;
      let hit = false; for (const c of circles) if (Math.abs(c.x - px) < 3 && Math.abs(c.z - pz) < 3) { if (c.r ? (c.x - px) ** 2 + (c.z - pz) ** 2 < c.r * c.r : obbDist(c, px, pz) < 0.12) { hit = true; break; } } if (hit) continue;
      const l = map.clv[k], key = Math.floor(px / CH) + ',' + Math.floor(pz / CH); let c = chunks.get(key); if (!c) chunks.set(key, (c = { a: [], b: [], x0: 1e9, x1: -1e9, z0: 1e9, z1: -1e9 })); c.a.push(px, l * LH, pz, r() * 6.283); c.b.push((0.34 + patch * 0.42) * r.range(0.8, 1.25) * (theme.grass.h ?? 1), l + r() * 0.98); c.x0 = Math.min(c.x0, px); c.x1 = Math.max(c.x1, px); c.z0 = Math.min(c.z0, pz); c.z1 = Math.max(c.z1, pz);
    }
    const C = (h) => ({ value: new THREE.Color(h) }); this.push = Array.from({ length: 6 }, () => new THREE.Vector4(0, 0, 0, 0)); this.gmat = new THREE.ShaderMaterial({ vertexShader: S.GRASS_VERT, fragmentShader: S.GRASS_FRAG, uniforms: { ...U, uG1: C(theme.g[0]), uG2: C(theme.g[1]), uG3: C(theme.g[2]), uPush: { value: this.push } }, side: THREE.DoubleSide }); this.tufts = 0;
    for (const c of chunks.values()) { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.Float32BufferAttribute(nor, 3)); g.setIndex(idx); g.setAttribute('ia', new THREE.InstancedBufferAttribute(new Float32Array(c.a), 4)); g.setAttribute('ib', new THREE.InstancedBufferAttribute(new Float32Array(c.b), 2)); g.instanceCount = c.b.length / 2; this.tufts += g.instanceCount; g.boundingBox = new THREE.Box3(new THREE.Vector3(c.x0 - 1, -1, c.z0 - 1), new THREE.Vector3(c.x1 + 1, 10, c.z1 + 1)); g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere()); const m = new THREE.Mesh(g, this.gmat); m.matrixAutoUpdate = false; this.group.add(m); }
  }
  dispose() { this.group.traverse((o) => o.geometry?.dispose()); this.mat.dispose(); this.dep.dispose(); this.gmat?.dispose(); }
}
export function obbDist(c, x, z) { const dx = x - c.x, dz = z - c.z, u = dx * c.cs - dz * c.sn, v = dx * c.sn + dz * c.cs, a = Math.abs(u) - c.hx, b = Math.abs(v) - c.hz; return a > 0 && b > 0 ? Math.hypot(a, b) : Math.max(a, b); }
void TILE; void CELL;
