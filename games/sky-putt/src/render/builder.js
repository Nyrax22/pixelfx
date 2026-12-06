// Accumulates flat-shaded, vertex-coloured triangles into one geometry.
import * as THREE from 'three';

const _c = new THREE.Color();
const _v = new THREE.Vector3();
const _n = new THREE.Vector3();
const _m3 = new THREE.Matrix3();

export class GeoBuilder {
  constructor() { this.pos = []; this.nor = []; this.col = []; }
  _color(c) { if (c instanceof THREE.Color) return c; return _c.set(c); }
  tri(a, b, c, color, cb, cc) {
    const ux = b[0] - a[0], uy = b[1] - a[1], uz = b[2] - a[2];
    const vx = c[0] - a[0], vy = c[1] - a[1], vz = c[2] - a[2];
    let nx = uy * vz - uz * vy, ny = uz * vx - ux * vz, nz = ux * vy - uy * vx;
    const l = Math.hypot(nx, ny, nz) || 1; nx /= l; ny /= l; nz /= l;
    const cols = [color, cb ?? color, cc ?? color];
    for (let k = 0; k < 3; k++) {
      const p = k === 0 ? a : k === 1 ? b : c;
      this.pos.push(p[0], p[1], p[2]);
      this.nor.push(nx, ny, nz);
      const col = this._color(cols[k]);
      this.col.push(col.r, col.g, col.b);
    }
  }
  // a,b,c,d counter-clockwise when seen from the front
  quad(a, b, c, d, color, cb, cc, cd) {
    this.tri(a, b, c, color, cb, cc);
    this.tri(a, c, d, color, cc, cd);
  }
  // Append a three.js geometry transformed by matrix, one colour (or fn).
  geo(geometry, matrix, color, jitter = 0, rng = Math.random) {
    const g = geometry.index ? geometry.toNonIndexed() : geometry;
    const p = g.attributes.position;
    _m3.getNormalMatrix(matrix);
    const pts = [];
    for (let i = 0; i < p.count; i++) {
      _v.fromBufferAttribute(p, i);
      if (jitter) { _v.x += (rng() - 0.5) * jitter; _v.y += (rng() - 0.5) * jitter; _v.z += (rng() - 0.5) * jitter; }
      _v.applyMatrix4(matrix);
      pts.push([_v.x, _v.y, _v.z]);
    }
    for (let i = 0; i < pts.length; i += 3) {
      const col = typeof color === 'function' ? color(pts[i], pts[i + 1], pts[i + 2]) : color;
      this.tri(pts[i], pts[i + 1], pts[i + 2], col);
    }
    if (g !== geometry) g.dispose();
  }
  build() {
    const g = new THREE.BufferGeometry();
    g.setAttribute('position', new THREE.Float32BufferAttribute(this.pos, 3));
    g.setAttribute('normal', new THREE.Float32BufferAttribute(this.nor, 3));
    g.setAttribute('color', new THREE.Float32BufferAttribute(this.col, 3));
    g.computeBoundingSphere();
    return g;
  }
  get empty() { return this.pos.length === 0; }
}

export const M = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _s = new THREE.Vector3();
const _p = new THREE.Vector3();
export function mat(x, y, z, rx = 0, ry = 0, rz = 0, sx = 1, sy = sx, sz = sx) {
  _e.set(rx, ry, rz);
  _q.setFromEuler(_e);
  _p.set(x, y, z);
  _s.set(sx, sy, sz);
  return new THREE.Matrix4().compose(_p, _q, _s);
}

export function shade(hex, f) {
  const c = new THREE.Color(hex);
  c.multiplyScalar(f);
  return c;
}
export function mix(a, b, t) {
  return new THREE.Color(a).lerp(new THREE.Color(b), t);
}
