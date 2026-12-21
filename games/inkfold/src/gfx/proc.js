// Procedural models: folded-paper trees, posts and other bits that no asset pack has.
import * as THREE from 'three';
import { models } from './models.js';
import { rng } from '../core/math.js';

const col = new THREE.Color();
// Collects flat-shaded triangles with a colour per face. Alpha carries the shader flag (0.3 = foliage, 1 = glows).
export class Facets {
  constructor() { this.p = []; this.c = []; this.bone = []; this.b = 0; this.m = null; this.flag = 0; }
  color(hex, flag = 0) { col.set(hex).convertLinearToSRGB(); this.rgb = [Math.round(col.r * 255), Math.round(col.g * 255), Math.round(col.b * 255)]; this.flag = flag; return this; }
  tri(a, b, c, f = 1) { for (const q of [a, b, c]) { const v = this.m ? new THREE.Vector3(...q).applyMatrix4(this.m) : { x: q[0], y: q[1], z: q[2] }; this.p.push(v.x, v.y, v.z); this.c.push(Math.min(255, this.rgb[0] * f), Math.min(255, this.rgb[1] * f), Math.min(255, this.rgb[2] * f), this.flag); this.bone.push(this.b); } return this; }
  quad(a, b, c, d, f = 1) { return this.tri(a, b, c, f).tri(a, c, d, f); }
  box(x, y, z, w, h, d, f = 1) { const X = [x - w / 2, x + w / 2], Y = [y, y + h], Z = [z - d / 2, z + d / 2]; const P = (i, j, k) => [X[i], Y[j], Z[k]]; this.quad(P(0, 0, 1), P(1, 0, 1), P(1, 1, 1), P(0, 1, 1), f); this.quad(P(1, 0, 0), P(0, 0, 0), P(0, 1, 0), P(1, 1, 0), f); this.quad(P(1, 0, 1), P(1, 0, 0), P(1, 1, 0), P(1, 1, 1), f * 0.95); this.quad(P(0, 0, 0), P(0, 0, 1), P(0, 1, 1), P(0, 1, 0), f * 0.95); this.quad(P(0, 1, 1), P(1, 1, 1), P(1, 1, 0), P(0, 1, 0), f * 1.05); this.quad(P(0, 0, 0), P(1, 0, 0), P(1, 0, 1), P(0, 0, 1), f * 0.8); return this; }
  // Double-sided sheet: thin things such as paper wings.
  sheet(a, b, c, f = 1, f2 = f) { return this.tri(a, b, c, f).tri(a, c, b, f2); }
  geo(skin) {
    const n = this.p.length / 3, g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); const N = new Int8Array(n * 3), a = new THREE.Vector3(), b = new THREE.Vector3(), c = new THREE.Vector3();
    for (let i = 0; i < n; i += 3) { a.fromArray(this.p, i * 3); b.fromArray(this.p, i * 3 + 3); c.fromArray(this.p, i * 3 + 6); b.sub(a); c.sub(a); b.cross(c).normalize(); for (let k = 0; k < 3; k++) { N[(i + k) * 3] = b.x * 127; N[(i + k) * 3 + 1] = b.y * 127; N[(i + k) * 3 + 2] = b.z * 127; } }
    g.setAttribute('normal', new THREE.BufferAttribute(N, 3, true)); g.setAttribute('acol', new THREE.BufferAttribute(new Uint8Array(this.c), 4, true));
    if (skin) { const J = new Uint8Array(n * 4), W = new Uint8Array(n * 4); for (let i = 0; i < n; i++) { J[i * 4] = this.bone[i]; W[i * 4] = 255; } g.setAttribute('sidx', new THREE.BufferAttribute(J, 4, false)); g.setAttribute('swgt', new THREE.BufferAttribute(W, 4, true)); }
    const idx = n > 65535 ? new Uint32Array(n) : new Uint16Array(n); for (let i = 0; i < n; i++) idx[i] = i; g.setIndex(new THREE.BufferAttribute(idx, 1)); g.computeBoundingBox(); g.computeBoundingSphere(); return g;
  }
}
const FOL = 80, FOL2 = 118; // two foliage flags: pick different ends of the region's leaf colours

function paperTree(seed, tiers, r0, h, flag) { // pleated cones, like a folded paper decoration
  const f = new Facets(), r = rng(seed); f.color(0x8a6242); const tr = 0.17; for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283, b = ((i + 1) / 6) * 6.283; f.quad([Math.cos(b) * tr, 0, Math.sin(b) * tr], [Math.cos(a) * tr, 0, Math.sin(a) * tr], [Math.cos(a) * tr * 0.7, h * 0.4, Math.sin(a) * tr * 0.7], [Math.cos(b) * tr * 0.7, h * 0.4, Math.sin(b) * tr * 0.7], 0.8 + 0.2 * (i & 1)); }
  f.color(0xb8c878, flag); const pl = 11; let y = h * 0.2; const th = (h - y) / (tiers * 0.72 + 0.28);
  for (let t = 0; t < tiers; t++) { const R = r0 * (1 - (t / tiers) * 0.62), y0 = y + t * th * 0.72, y1 = y0 + th, rot = r() * 6, tx = (r() - 0.5) * 0.08, tz = (r() - 0.5) * 0.08; for (let i = 0; i < pl; i++) { const a0 = rot + (i / pl) * 6.283, a1 = rot + ((i + 0.5) / pl) * 6.283, a2 = rot + ((i + 1) / pl) * 6.283, ri = R * 0.76; const o = [Math.cos(a0) * R, y0, Math.sin(a0) * R], m = [Math.cos(a1) * ri, y0 + 0.16, Math.sin(a1) * ri], e = [Math.cos(a2) * R, y0, Math.sin(a2) * R], top = [tx, y1, tz]; const g = 0.86 + (t / tiers) * 0.3; f.tri(m, o, top, 1.0 * g); f.tri(e, m, top, 0.72 * g); f.tri(o, m, [0, y0 + 0.3, 0], 0.42); f.tri(m, e, [0, y0 + 0.3, 0], 0.42); } } return f.geo();
}
function puffTree(seed, n, R, h, flag) { // faceted balls on a stick
  const f = new Facets(), r = rng(seed); f.color(0x8a6242); const tr = 0.2; for (let i = 0; i < 6; i++) { const a = (i / 6) * 6.283, b = ((i + 1) / 6) * 6.283; f.quad([Math.cos(b) * tr, 0, Math.sin(b) * tr], [Math.cos(a) * tr, 0, Math.sin(a) * tr], [Math.cos(a) * tr * 0.65, h, Math.sin(a) * tr * 0.65], [Math.cos(b) * tr * 0.65, h, Math.sin(b) * tr * 0.65], 0.8 + 0.2 * (i & 1)); }
  f.color(0xb8c878, flag); for (let k = 0; k < n; k++) { const a = (k / Math.max(1, n - 1)) * 6.283 + r(), d = k === 0 ? 0 : R * 0.62, s = k === 0 ? R : R * r.range(0.58, 0.74), cx = Math.cos(a) * d, cz = Math.sin(a) * d, cy = h + (k === 0 ? R * 0.72 : r.range(0, R * 0.5)); const ico = new THREE.IcosahedronGeometry(s, 1), p = ico.attributes.position; const J = new Map(); const jit = (i) => { const q = [p.getX(i), p.getY(i), p.getZ(i)], key = q.map((v) => v.toFixed(2)).join(); if (!J.has(key)) { const e = 1 + (r() - 0.5) * 0.2; J.set(key, [cx + q[0] * e, cy + q[1] * e * 0.88, cz + q[2] * e]); } return J.get(key); }; for (let i = 0; i < p.count; i += 3) { const A = jit(i), B = jit(i + 1), C = jit(i + 2), my = (A[1] + B[1] + C[1]) / 3; f.tri(A, B, C, 0.62 + 0.42 * Math.min(1, Math.max(0, (my - cy + s) / (2 * s))) + (r() - 0.5) * 0.1); } } return f.geo();
}
const list = {
  _post: () => new Facets().color(0x7d5534).box(0, 0, 0, 0.24, 1.25, 0.24).color(0xa97a4c).box(0, 1.25, 0, 0.34, 0.12, 0.34).geo(),
  ptree_a: () => paperTree(1, 3, 1.35, 4.6, FOL), ptree_b: () => paperTree(2, 4, 1.5, 5.8, FOL2), ptree_c: () => paperTree(3, 2, 1.05, 3.0, FOL),
  puff_a: () => puffTree(4, 4, 1.35, 2.1, FOL), puff_b: () => puffTree(5, 5, 1.6, 2.5, FOL2), puff_c: () => puffTree(6, 3, 1.0, 1.5, FOL), puff_bush: () => puffTree(7, 4, 0.72, 0.1, FOL2),
};
export function registerProc() { for (const k in list) { const g = list[k](); models.geo.set(k, g); models.head.meshes[k] = { min: g.boundingBox.min.toArray(), max: g.boundingBox.max.toArray(), proc: 1 }; } }
