// Low-poly decorations placed on the island ground around a hole.
import * as THREE from 'three';
import { GeoBuilder, mat, shade, mix } from './builder.js';

const G = {
  ico: new THREE.IcosahedronGeometry(1, 0),
  ico1: new THREE.IcosahedronGeometry(1, 1),
  dodec: new THREE.DodecahedronGeometry(1, 0),
  cyl6: new THREE.CylinderGeometry(1, 1, 1, 6),
  cyl8: new THREE.CylinderGeometry(1, 1, 1, 8),
  cone6: new THREE.ConeGeometry(1, 1, 6),
  cone7: new THREE.ConeGeometry(1, 1, 7),
  sph: new THREE.SphereGeometry(1, 8, 6),
  half: new THREE.SphereGeometry(1, 10, 5, 0, Math.PI * 2, 0, Math.PI / 2),
  octa: new THREE.OctahedronGeometry(1, 0),
  box: new THREE.BoxGeometry(1, 1, 1),
};

function tree(b, x, y, z, s, T, r) {
  const trunk = 0x8a5a3a;
  b.geo(G.cyl6, mat(x, y + 0.18 * s, z, 0, 0, 0, 0.05 * s, 0.36 * s, 0.05 * s), trunk);
  const greens = [0x4bb54a, 0x3fa53f, 0x5cc653, 0x47ad5b];
  const col = greens[Math.floor(r() * greens.length)];
  b.geo(G.ico1, mat(x, y + 0.5 * s, z, r(), r(), 0, 0.3 * s), col, 0.12, r);
  b.geo(G.ico1, mat(x + 0.12 * s, y + 0.66 * s, z - 0.06 * s, r(), r(), 0, 0.2 * s), shade(col, 1.12), 0.1, r);
}
function pine(b, x, y, z, s, T, r, snow) {
  b.geo(G.cyl6, mat(x, y + 0.08 * s, z, 0, 0, 0, 0.05 * s, 0.16 * s, 0.05 * s), 0x7a4e30);
  const col = snow ? 0x2f7d5a : 0x2f9a52;
  for (let k = 0; k < 3; k++) {
    const yy = y + (0.25 + k * 0.2) * s, rr = (0.3 - k * 0.075) * s;
    b.geo(G.cone7, mat(x, yy, z, 0, r() * 3, 0, rr, 0.32 * s, rr), shade(col, 1 + k * 0.06));
    if (snow) b.geo(G.cone7, mat(x, yy + 0.07 * s, z, 0, r() * 3, 0, rr * 0.62, 0.18 * s, rr * 0.62), 0xffffff);
  }
}
function bush(b, x, y, z, s, col, r) {
  for (let k = 0; k < 3; k++) b.geo(G.ico, mat(x + (r() - 0.5) * 0.2 * s, y + 0.08 * s, z + (r() - 0.5) * 0.2 * s, r(), r(), 0, (0.1 + r() * 0.06) * s), shade(col, 0.9 + r() * 0.2));
}
function flowers(b, x, y, z, r) {
  const cols = [0xff6b8a, 0xffd23f, 0xffffff, 0xb57cff, 0xff8f3f];
  for (let k = 0; k < 6; k++) {
    const fx = x + (r() - 0.5) * 0.5, fz = z + (r() - 0.5) * 0.5;
    b.geo(G.cyl6, mat(fx, y + 0.04, fz, 0, 0, 0, 0.008, 0.08, 0.008), 0x3d8f3a);
    b.geo(G.ico, mat(fx, y + 0.085, fz, 0, 0, 0, 0.03), cols[Math.floor(r() * cols.length)]);
  }
}
function rock(b, x, y, z, s, col, r, capCol) {
  b.geo(G.dodec, mat(x, y + 0.06 * s, z, r() * 3, r() * 3, 0, 0.16 * s, 0.12 * s, 0.14 * s), col, 0.05, r);
  if (capCol) b.geo(G.half, mat(x, y + 0.13 * s, z, 0, 0, 0, 0.12 * s, 0.05 * s, 0.11 * s), capCol);
}
function mushroom(b, x, y, z, s, r) {
  b.geo(G.cyl8, mat(x, y + 0.06 * s, z, 0, 0, 0, 0.03 * s, 0.12 * s, 0.03 * s), 0xfff3e0);
  b.geo(G.half, mat(x, y + 0.11 * s, z, 0, 0, 0, 0.1 * s, 0.08 * s, 0.1 * s), 0xe94a3f);
  for (let k = 0; k < 3; k++) {
    const a = r() * 6.28;
    b.geo(G.sph, mat(x + Math.cos(a) * 0.06 * s, y + 0.17 * s, z + Math.sin(a) * 0.06 * s, 0, 0, 0, 0.016 * s), 0xffffff);
  }
}
function cactus(b, x, y, z, s, r) {
  const c = 0x3fa45a;
  b.geo(G.cyl8, mat(x, y + 0.3 * s, z, 0, 0, 0, 0.07 * s, 0.6 * s, 0.07 * s), c);
  b.geo(G.half, mat(x, y + 0.6 * s, z, 0, 0, 0, 0.07 * s, 0.05 * s, 0.07 * s), c);
  const a = r() * 6.28;
  for (const sgn of [-1, 1]) {
    if (r() < 0.3) continue;
    const ox = Math.cos(a) * 0.12 * s * sgn, oz = Math.sin(a) * 0.12 * s * sgn;
    const hy = y + (0.25 + r() * 0.15) * s;
    b.geo(G.cyl8, mat(x + ox * 0.6, hy, z + oz * 0.6, 0, -a, sgn * Math.PI / 2, 0.045 * s, 0.12 * s, 0.045 * s), c);
    b.geo(G.cyl8, mat(x + ox, hy + 0.1 * s, z + oz, 0, 0, 0, 0.045 * s, 0.22 * s, 0.045 * s), shade(c, 1.08));
    b.geo(G.half, mat(x + ox, hy + 0.21 * s, z + oz, 0, 0, 0, 0.045 * s, 0.03 * s, 0.045 * s), shade(c, 1.08));
  }
  if (r() < 0.5) b.geo(G.ico, mat(x, y + 0.66 * s, z, 0, 0, 0, 0.035 * s), 0xff6b8a);
}
function mesa(b, x, y, z, s, r) {
  const cols = [0xc9653e, 0xdc7a48, 0xb4593a];
  let yy = y;
  for (let k = 0; k < 3; k++) {
    const h = (0.12 + r() * 0.12) * s, w = (0.32 - k * 0.07) * s;
    b.geo(G.cyl6, mat(x, yy + h / 2, z, 0, r() * 3, 0, w, h, w), cols[k % 3], 0.03, r);
    yy += h;
  }
}
function palm(b, x, y, z, s, r) {
  let px = x, pz = z, py = y;
  const lean = r() * 6.28;
  for (let k = 0; k < 5; k++) {
    b.geo(G.cyl6, mat(px, py + 0.08 * s, pz, 0, 0, 0, 0.045 * s, 0.16 * s, 0.045 * s), k % 2 ? 0x9a6a3a : 0x8a5a30);
    py += 0.15 * s; px += Math.cos(lean) * 0.03 * s; pz += Math.sin(lean) * 0.03 * s;
  }
  for (let k = 0; k < 6; k++) {
    const a = (k / 6) * 6.28 + r() * 0.3;
    b.geo(G.cone6, mat(px + Math.cos(a) * 0.17 * s, py + 0.02 * s, pz + Math.sin(a) * 0.17 * s, 0, -a, Math.PI / 2 + 0.35, 0.06 * s, 0.38 * s, 0.025 * s), k % 2 ? 0x3fae4f : 0x4fc45a);
  }
}
function snowman(b, x, y, z, s, r) {
  b.geo(G.ico1, mat(x, y + 0.12 * s, z, 0, 0, 0, 0.14 * s), 0xffffff);
  b.geo(G.ico1, mat(x, y + 0.31 * s, z, 0, 0, 0, 0.1 * s), 0xffffff);
  b.geo(G.ico1, mat(x, y + 0.45 * s, z, 0, 0, 0, 0.07 * s), 0xffffff);
  const a = r() * 6.28;
  b.geo(G.cone6, mat(x + Math.cos(a) * 0.08 * s, y + 0.45 * s, z + Math.sin(a) * 0.08 * s, 0, -a, -Math.PI / 2, 0.018 * s, 0.09 * s, 0.018 * s), 0xff8a2a);
  b.geo(G.cyl8, mat(x, y + 0.53 * s, z, 0, 0, 0, 0.06 * s, 0.07 * s, 0.06 * s), 0x2b2b3a);
  b.geo(G.cyl8, mat(x, y + 0.5 * s, z, 0, 0, 0, 0.09 * s, 0.012 * s, 0.09 * s), 0x2b2b3a);
}
function crystal(b, x, y, z, s, col, r) {
  for (let k = 0; k < 3; k++) {
    const h = (0.2 + r() * 0.25) * s;
    b.geo(G.octa, mat(x + (r() - 0.5) * 0.15 * s, y + h * 0.4, z + (r() - 0.5) * 0.15 * s, (r() - 0.5) * 0.5, r() * 3, (r() - 0.5) * 0.5, 0.06 * s, h, 0.06 * s), shade(col, 0.9 + r() * 0.25));
  }
}
function basalt(b, x, y, z, s, r) {
  for (let k = 0; k < 4; k++) {
    const h = (0.15 + r() * 0.5) * s;
    const ox = (r() - 0.5) * 0.3 * s, oz = (r() - 0.5) * 0.3 * s;
    b.geo(G.cyl6, mat(x + ox, y + h / 2, z + oz, 0, 0, 0, 0.08 * s, h, 0.08 * s), shade(0x3a3040, 0.9 + r() * 0.3));
  }
}
function deadTree(b, x, y, z, s, r) {
  const c = 0x2b2228;
  b.geo(G.cyl6, mat(x, y + 0.25 * s, z, 0, 0, 0, 0.04 * s, 0.5 * s, 0.04 * s), c);
  for (let k = 0; k < 3; k++) {
    const a = r() * 6.28, h = y + (0.3 + k * 0.08) * s;
    b.geo(G.cyl6, mat(x + Math.cos(a) * 0.08 * s, h + 0.06 * s, z + Math.sin(a) * 0.08 * s, Math.sin(a) * 0.8, 0, -Math.cos(a) * 0.8, 0.018 * s, 0.22 * s, 0.018 * s), c);
  }
}

export function buildProps(course, T, b, rng) {
  const r = rng.next;
  const glow = new GeoBuilder();
  const theme = course.theme;
  for (const dc of course.decor.values()) {
    if (dc.r > (dc.ring === 1 ? 0.55 : 0.85)) continue;
    const x = dc.i + 0.25 + r() * 0.5, z = dc.j + 0.25 + r() * 0.5, y = dc.y;
    const k = dc.r2;
    const s = 0.8 + r() * 0.5;
    if (theme === 'meadow') {
      if (k < 0.28) tree(b, x, y, z, s * (dc.ring === 1 ? 0.85 : 1.1), T, r);
      else if (k < 0.42) pine(b, x, y, z, s, T, r, false);
      else if (k < 0.6) bush(b, x, y, z, s, 0x46a948, r);
      else if (k < 0.8) flowers(b, x, y, z, r);
      else if (k < 0.9) mushroom(b, x, y, z, s, r);
      else rock(b, x, y, z, s, 0x9a9096, r);
    } else if (theme === 'dunes') {
      if (k < 0.3) cactus(b, x, y, z, s, r);
      else if (k < 0.45) mesa(b, x, y, z, s, r);
      else if (k < 0.58) palm(b, x, y, z, s * 1.1, r);
      else if (k < 0.78) rock(b, x, y, z, s, 0xc96a43, r);
      else bush(b, x, y, z, s * 0.8, 0x9aa04a, r);
    } else if (theme === 'frost') {
      if (k < 0.4) pine(b, x, y, z, s * 1.05, T, r, true);
      else if (k < 0.52) snowman(b, x, y, z, s, r);
      else if (k < 0.72) crystal(b, x, y, z, s, 0x9fe8ff, r);
      else rock(b, x, y, z, s, 0x7a8aa3, r, 0xffffff);
    } else {
      if (k < 0.3) basalt(b, x, y, z, s, r);
      else if (k < 0.5) crystal(glow, x, y, z, s, k < 0.4 ? 0xff7a2f : 0xff3d6e, r);
      else if (k < 0.68) deadTree(b, x, y, z, s * 1.1, r);
      else {
        rock(b, x, y, z, s, 0x3f3446, r);
        glow.geo(G.ico, mat(x, y + 0.02, z, 0, 0, 0, 0.05 * s), 0xff6a1a);
      }
    }
  }
  return glow;
}
