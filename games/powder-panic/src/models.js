// Every model in the game is built here from primitives: low-poly, flat shaded,
// vertex coloured, so the whole game ships with no asset files at all.
import * as THREE from "three";
import { mergeGeometries } from "three/examples/jsm/utils/BufferGeometryUtils.js";

let hs = 7;
const hrand = () => { hs = (hs * 16807) % 2147483647; return hs / 2147483647; };

const _c = new THREE.Color();
const _m = new THREE.Matrix4();
const _q = new THREE.Quaternion();
const _e = new THREE.Euler();
const _v = new THREE.Vector3();
const _s = new THREE.Vector3();

// Turn a geometry into flat-shaded, coloured triangles placed by p/r/s.
export function part(geom, color, opt = {}) {
  let g = geom.index ? geom.toNonIndexed() : geom.clone();
  if (opt.jitterVerts) {
    const pos = g.attributes.position;
    const map = new Map();
    for (let i = 0; i < pos.count; i++) {
      const key = `${pos.getX(i).toFixed(3)},${pos.getY(i).toFixed(3)},${pos.getZ(i).toFixed(3)}`;
      let d = map.get(key);
      if (!d) { d = [(hrand() - 0.5) * opt.jitterVerts, (hrand() - 0.5) * opt.jitterVerts, (hrand() - 0.5) * opt.jitterVerts]; map.set(key, d); }
      pos.setXYZ(i, pos.getX(i) + d[0], pos.getY(i) + d[1], pos.getZ(i) + d[2]);
    }
  }
  _e.set(...(opt.r || [0, 0, 0]));
  _q.setFromEuler(_e);
  _v.set(...(opt.p || [0, 0, 0]));
  const sc = opt.s === undefined ? [1, 1, 1] : (typeof opt.s === "number" ? [opt.s, opt.s, opt.s] : opt.s);
  _s.set(...sc);
  _m.compose(_v, _q, _s);
  g.applyMatrix4(_m);
  if (g.attributes.uv) g.deleteAttribute("uv");
  if (g.attributes.uv1) g.deleteAttribute("uv1");
  g.computeVertexNormals();
  const n = g.attributes.position.count;
  const col = new Float32Array(n * 3);
  _c.set(color);
  const jit = opt.jitter === undefined ? 0.08 : opt.jitter;
  for (let i = 0; i < n; i += 3) {
    const j = 1 + (hrand() - 0.5) * jit;
    for (let k = 0; k < 3; k++) {
      col[(i + k) * 3] = Math.min(1, _c.r * j);
      col[(i + k) * 3 + 1] = Math.min(1, _c.g * j);
      col[(i + k) * 3 + 2] = Math.min(1, _c.b * j);
    }
  }
  g.setAttribute("color", new THREE.BufferAttribute(col, 3));
  return g;
}
export function merge(parts) { return mergeGeometries(parts, false); }

// Place a finished geometry (for merging many objects into one chunk mesh).
export function placed(geom, x, y, z, ry = 0, sc = 1) {
  const g = geom.clone();
  _e.set(0, ry, 0); _q.setFromEuler(_e);
  _v.set(x, y, z); _s.set(sc, sc, sc);
  _m.compose(_v, _q, _s);
  g.applyMatrix4(_m);
  return g;
}

// ---------- materials ----------
export const mats = {
  lambert: new THREE.MeshLambertMaterial({ vertexColors: true }),
  glow: new THREE.MeshBasicMaterial({ vertexColors: true, fog: false }),
  coin: new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x5a3200 }),
  coinEdge: new THREE.MeshLambertMaterial({ color: 0xe89a12, emissive: 0x5a3000 }),
  gem: new THREE.MeshLambertMaterial({ color: 0xff5fd2, emissive: 0x80104f }),
};

// ---------- scenery ----------
const C = {
  trunk: "#6b4428", snow: "#f6faff", snowShade: "#dce8f7", rock: "#6f7787", rockDark: "#545b69",
  wood: "#8a5a36", woodDark: "#6b4429", roof: "#a3402f", carrot: "#ff7a1a", coal: "#1d1f26",
};

export function buildTree(foliage = "#2f6b45", tiers = 3) {
  const p = [part(new THREE.CylinderGeometry(0.16, 0.24, 1.3, 6), C.trunk, { p: [0, 0.65, 0] })];
  const f = new THREE.Color(foliage);
  for (let i = 0; i < tiers; i++) {
    const r = 1.65 - i * 0.42, y = 1.25 + i * 0.95;
    const shade = f.clone().multiplyScalar(1 - i * 0.06);
    p.push(part(new THREE.ConeGeometry(r, 1.7, 7), shade, { p: [0, y + 0.85, 0], r: [0, i * 0.7, 0] }));
    p.push(part(new THREE.ConeGeometry(r * 0.66, 0.95, 7), i % 2 ? C.snowShade : C.snow, { p: [0, y + 1.32, 0], r: [0, i * 0.7 + 0.3, 0] }));
  }
  return merge(p);
}
export function buildDeadTree() {
  const p = [part(new THREE.CylinderGeometry(0.12, 0.22, 3.4, 5), "#5a3d2b", { p: [0, 1.7, 0] })];
  for (let i = 0; i < 4; i++) {
    const a = i * 1.7, y = 1.6 + i * 0.45;
    p.push(part(new THREE.CylinderGeometry(0.04, 0.08, 1.2, 4), "#5a3d2b", { p: [Math.cos(a) * 0.45, y, Math.sin(a) * 0.45], r: [Math.sin(a) * 0.9, 0, Math.cos(a) * 0.9] }));
  }
  p.push(part(new THREE.IcosahedronGeometry(0.35, 0), C.snow, { p: [0, 3.4, 0], s: [1, 0.5, 1] }));
  return merge(p);
}
export function buildRock(big = true) {
  const s = big ? 1 : 0.55;
  return merge([
    part(new THREE.IcosahedronGeometry(1.25 * s, 0), C.rock, { p: [0, 0.5 * s, 0], s: [1.1, 0.8, 1], jitterVerts: 0.5 * s, jitter: 0.25 }),
    part(new THREE.IcosahedronGeometry(0.75 * s, 0), C.rockDark, { p: [0.9 * s, 0.25 * s, 0.4 * s], jitterVerts: 0.3 * s, jitter: 0.2 }),
    part(new THREE.IcosahedronGeometry(0.95 * s, 0), C.snow, { p: [-0.1 * s, 1.05 * s, 0], s: [1.15, 0.38, 1.05], jitterVerts: 0.25 * s, jitter: 0.06 }),
  ]);
}
export function buildLog(len) {
  const p = [
    part(new THREE.CylinderGeometry(0.36, 0.36, len, 8), C.wood, { p: [0, 0.36, 0], r: [0, 0, Math.PI / 2], jitter: 0.14 }),
    part(new THREE.CylinderGeometry(0.3, 0.3, 0.02, 8), "#d6a46e", { p: [len / 2 + 0.005, 0.36, 0], r: [0, 0, Math.PI / 2] }),
    part(new THREE.CylinderGeometry(0.3, 0.3, 0.02, 8), "#d6a46e", { p: [-len / 2 - 0.005, 0.36, 0], r: [0, 0, Math.PI / 2] }),
    part(new THREE.BoxGeometry(len * 0.96, 0.12, 0.42), C.snow, { p: [0, 0.74, 0] }),
  ];
  for (let i = 0; i < 3; i++) p.push(part(new THREE.CylinderGeometry(0.06, 0.08, 0.6, 4), C.woodDark, { p: [(i - 1) * len * 0.3, 0.75, 0.2], r: [0.8, 0, 0.3] }));
  return merge(p);
}
export function buildSnowman() {
  return merge([
    part(new THREE.IcosahedronGeometry(0.62, 1), C.snow, { p: [0, 0.55, 0], jitter: 0.05 }),
    part(new THREE.IcosahedronGeometry(0.46, 1), C.snow, { p: [0, 1.38, 0], jitter: 0.05 }),
    part(new THREE.IcosahedronGeometry(0.33, 1), C.snow, { p: [0, 2.0, 0], jitter: 0.05 }),
    part(new THREE.ConeGeometry(0.07, 0.4, 5), C.carrot, { p: [0, 2.0, 0.48], r: [Math.PI / 2, 0, 0] }),
    part(new THREE.IcosahedronGeometry(0.05, 0), C.coal, { p: [-0.12, 2.1, 0.29] }),
    part(new THREE.IcosahedronGeometry(0.05, 0), C.coal, { p: [0.12, 2.1, 0.29] }),
    part(new THREE.IcosahedronGeometry(0.05, 0), C.coal, { p: [0, 1.5, 0.45] }),
    part(new THREE.IcosahedronGeometry(0.05, 0), C.coal, { p: [0, 1.32, 0.46] }),
    part(new THREE.CylinderGeometry(0.26, 0.26, 0.04, 8), C.coal, { p: [0, 2.28, 0] }),
    part(new THREE.CylinderGeometry(0.19, 0.2, 0.32, 8), C.coal, { p: [0, 2.44, 0] }),
    part(new THREE.CylinderGeometry(0.2, 0.2, 0.07, 8), "#d8343f", { p: [0, 2.33, 0] }),
    part(new THREE.CylinderGeometry(0.025, 0.035, 0.85, 4), C.woodDark, { p: [0.65, 1.55, 0], r: [0, 0, -1.0] }),
    part(new THREE.CylinderGeometry(0.025, 0.035, 0.85, 4), C.woodDark, { p: [-0.65, 1.6, 0], r: [0, 0, 1.2] }),
    part(new THREE.TorusGeometry(0.36, 0.08, 4, 10), "#2fa3e6", { p: [0, 1.72, 0], r: [Math.PI / 2, 0, 0] }),
  ]);
}
export function buildCabin() {
  const p = [];
  for (let i = 0; i < 6; i++) {
    p.push(part(new THREE.BoxGeometry(5.0, 0.5, 4.0), i % 2 ? C.wood : "#7b4e2f", { p: [0, 0.25 + i * 0.5, 0], jitter: 0.06 }));
  }
  // roof
  p.push(part(new THREE.BoxGeometry(5.8, 0.25, 3.0), C.roof, { p: [0, 3.65, 1.05], r: [0.72, 0, 0] }));
  p.push(part(new THREE.BoxGeometry(5.8, 0.25, 3.0), C.roof, { p: [0, 3.65, -1.05], r: [-0.72, 0, 0] }));
  p.push(part(new THREE.BoxGeometry(6.0, 0.3, 3.1), C.snow, { p: [0, 3.86, 1.1], r: [0.72, 0, 0] }));
  p.push(part(new THREE.BoxGeometry(6.0, 0.3, 3.1), C.snow, { p: [0, 3.86, -1.1], r: [-0.72, 0, 0] }));
  // gables
  const tri = new THREE.BufferGeometry();
  tri.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 2, 0, 0, -2, 0, 1.75, 0], 3));
  p.push(part(tri, "#6b4429", { p: [2.5, 3, 0], jitter: 0 }));
  const tri2 = tri.clone();
  p.push(part(tri2, "#6b4429", { p: [-2.5, 3, 0], r: [0, Math.PI, 0], jitter: 0 }));
  p.push(part(new THREE.BoxGeometry(0.6, 1.4, 0.6), "#7d7f88", { p: [1.4, 4.2, -0.6] }));
  p.push(part(new THREE.BoxGeometry(0.7, 0.2, 0.7), C.snow, { p: [1.4, 4.95, -0.6] }));
  p.push(part(new THREE.BoxGeometry(1.0, 1.8, 0.1), "#4a2d1a", { p: [0, 0.9, 2.02] }));
  return merge(p);
}
export function buildCabinGlow() {
  return merge([
    part(new THREE.BoxGeometry(0.9, 0.8, 0.06), "#ffd27a", { p: [-1.6, 1.6, 2.03], jitter: 0 }),
    part(new THREE.BoxGeometry(0.9, 0.8, 0.06), "#ffd27a", { p: [1.6, 1.6, 2.03], jitter: 0 }),
    part(new THREE.BoxGeometry(0.06, 0.8, 0.9), "#ffd27a", { p: [2.53, 1.6, 0], jitter: 0 }),
    part(new THREE.BoxGeometry(0.06, 0.8, 0.9), "#ffd27a", { p: [-2.53, 1.6, 0], jitter: 0 }),
  ]);
}
export function buildCrystal() {
  const p = [];
  const cols = ["#7fe8ff", "#a8f3ff", "#5fd0f5", "#c9f8ff"];
  for (let i = 0; i < 5; i++) {
    const a = i * 1.3 + 0.4, d = i === 0 ? 0 : 0.6;
    const h = i === 0 ? 3.4 : 1.6 + (i % 3) * 0.6;
    p.push(part(new THREE.OctahedronGeometry(0.5, 0), cols[i % 4], { p: [Math.cos(a) * d, h * 0.42, Math.sin(a) * d], s: [i === 0 ? 1.1 : 0.7, h, i === 0 ? 1.1 : 0.7], r: [Math.sin(a) * 0.35 * (i ? 1 : 0), a, Math.cos(a) * 0.35 * (i ? 1 : 0)], jitter: 0.25 }));
  }
  p.push(part(new THREE.IcosahedronGeometry(0.9, 0), C.snow, { p: [0, 0.05, 0], s: [1.4, 0.35, 1.4] }));
  return merge(p);
}
export function buildLantern() {
  return merge([
    part(new THREE.CylinderGeometry(0.07, 0.09, 3.2, 5), "#3a3340", { p: [0, 1.6, 0] }),
    part(new THREE.BoxGeometry(0.5, 0.08, 0.5), "#3a3340", { p: [0, 3.25, 0] }),
    part(new THREE.ConeGeometry(0.4, 0.35, 4), "#3a3340", { p: [0, 3.95, 0], r: [0, Math.PI / 4, 0] }),
    part(new THREE.BoxGeometry(0.5, 0.1, 0.5), C.snow, { p: [0, 4.1, 0] }),
  ]);
}
export function buildLanternGlow() {
  return part(new THREE.BoxGeometry(0.38, 0.5, 0.38), "#ffcf73", { p: [0, 3.55, 0], jitter: 0 });
}
export function buildTreeLights(seedN) {
  const p = [];
  const cols = ["#ff4d6d", "#ffd84d", "#4dff9a", "#4dc3ff", "#d27bff"];
  for (let i = 0; i < 14; i++) {
    const t = i / 14, a = t * Math.PI * 7 + seedN;
    const y = 1.4 + t * 2.9, r = 1.55 * (1 - t * 0.75);
    p.push(part(new THREE.IcosahedronGeometry(0.09, 0), cols[(i + seedN) % 5], { p: [Math.cos(a) * r, y, Math.sin(a) * r], jitter: 0 }));
  }
  p.push(part(new THREE.OctahedronGeometry(0.22, 0), "#fff2a0", { p: [0, 4.75, 0], jitter: 0 }));
  return merge(p);
}

// A kicker ramp, baked onto the slope. Local z goes uphill->downhill as -z.
export function buildRamp(w, len, h, grade) {
  const segs = 8;
  const top = [], cols = [];
  const prof = (f) => h * Math.pow(f, 1.5);
  const P = (f, side) => [side * w / 2, prof(f) - f * len * grade, -f * len];
  const B = (f, side) => [side * w / 2, -1.2 - f * len * grade, -f * len];
  const tris = [];
  const push = (a, b, c, col) => { tris.push(...a, ...b, ...c); cols.push(col, col, col); };
  const snowA = "#e9f3ff", snowB = "#d6e6f8", wood = "#9a6a40", woodD = "#7a4f2c", red = "#ff4f4f", white = "#ffffff";
  for (let i = 0; i < segs; i++) {
    const f0 = i / segs, f1 = (i + 1) / segs;
    const last = i === segs - 1;
    const c = last ? (i % 2 ? red : red) : (i % 2 ? snowA : snowB);
    push(P(f0, -1), P(f1, 1), P(f1, -1), c);
    push(P(f0, -1), P(f0, 1), P(f1, 1), c);
    // sides
    for (const sd of [-1, 1]) {
      const cc = i % 2 ? wood : woodD;
      if (sd < 0) { push(B(f0, sd), P(f0, sd), P(f1, sd), cc); push(B(f0, sd), P(f1, sd), B(f1, sd), cc); }
      else { push(B(f0, sd), P(f1, sd), P(f0, sd), cc); push(B(f0, sd), B(f1, sd), P(f1, sd), cc); }
    }
  }
  // back: a snow mound sloping down from the lip instead of a wall
  const back = h * 1.2 + 1.2;
  const Q = (side) => [side * w / 2 * 1.05, -1.2 - len * grade - back * grade, -len - back];
  const mound = "#dfeaf8", moundS = "#c9d9ee";
  push(P(1, -1), Q(1), P(1, 1), mound);
  push(P(1, -1), Q(-1), Q(1), mound);
  push(P(1, -1), B(1, -1), Q(-1), moundS);
  push(P(1, 1), Q(1), B(1, 1), moundS);
  // lip stripes
  const g = new THREE.BufferGeometry();
  g.setAttribute("position", new THREE.Float32BufferAttribute(tris, 3));
  const colArr = new Float32Array(cols.length * 3);
  cols.forEach((cc, i) => { _c.set(cc); colArr[i * 3] = _c.r; colArr[i * 3 + 1] = _c.g; colArr[i * 3 + 2] = _c.b; });
  g.setAttribute("color", new THREE.BufferAttribute(colArr, 3));
  g.computeVertexNormals();
  // little flags on the lip corners
  const fl = [];
  for (const sd of [-1, 1]) {
    const lp = P(1, sd);
    fl.push(part(new THREE.CylinderGeometry(0.03, 0.03, 1.4, 4), "#333", { p: [lp[0], lp[1] + 0.7, lp[2]] }));
    const t = new THREE.BufferGeometry();
    t.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0, 0, -0.4, 0, -sd * 0.6, -0.2, 0], 3));
    fl.push(part(t, sd < 0 ? "#ffb02e" : "#2ec4ff", { p: [lp[0], lp[1] + 1.4, lp[2]], jitter: 0 }));
    const t2 = t.clone();
    fl.push(part(t2, sd < 0 ? "#ffb02e" : "#2ec4ff", { p: [lp[0], lp[1] + 1.4, lp[2] - 0.001], r: [0, Math.PI, 0], s: [-1, 1, 1], jitter: 0 }));
  }
  return merge([g, ...fl]);
}

export function buildGatePole(color) {
  const t = new THREE.BufferGeometry();
  t.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0, 0, -0.7, 0, 0.9, -0.35, 0], 3));
  const t2 = new THREE.BufferGeometry();
  t2.setAttribute("position", new THREE.Float32BufferAttribute([0, 0, 0, 0.9, -0.35, 0, 0, -0.7, 0], 3));
  return merge([
    part(new THREE.CylinderGeometry(0.05, 0.05, 2.2, 5), "#f2f2f2", { p: [0, 1.1, 0] }),
    part(new THREE.CylinderGeometry(0.055, 0.055, 0.3, 5), color, { p: [0, 0.9, 0] }),
    part(t, color, { p: [0, 2.15, 0], jitter: 0 }),
    part(t2, color, { p: [0, 2.15, 0], jitter: 0 }),
  ]);
}

export function buildBoostPad() {
  const shape = new THREE.Shape();
  shape.moveTo(-1, 0); shape.lineTo(0, 0.8); shape.lineTo(1, 0); shape.lineTo(1, -0.45); shape.lineTo(0, 0.35); shape.lineTo(-1, -0.45);
  const p = [];
  for (let i = 0; i < 3; i++) {
    p.push(part(new THREE.ShapeGeometry(shape), i === 1 ? "#7ff9ff" : "#2fe3ff", { p: [0, 0.06, -i * 1.25], r: [-Math.PI / 2, 0, 0], s: 1.1, jitter: 0 }));
  }
  return merge(p);
}

export function buildSnowball() {
  return merge([
    part(new THREE.IcosahedronGeometry(1.4, 1), "#f4f8ff", { jitterVerts: 0.25, jitter: 0.1 }),
    part(new THREE.IcosahedronGeometry(0.3, 0), C.rock, { p: [0.9, 0.9, 0.5] }),
    part(new THREE.CylinderGeometry(0.05, 0.06, 1.0, 4), C.woodDark, { p: [-0.8, 1.0, -0.4], r: [0.6, 0, 0.8] }),
  ]);
}

// ---------- pickups ----------
export const coinGeom = (() => {
  const g = merge([
    part(new THREE.CylinderGeometry(0.5, 0.5, 0.12, 18), "#f29a12", { jitter: 0 }),
    part(new THREE.CylinderGeometry(0.37, 0.37, 0.15, 18), "#ffd23a", { jitter: 0 }),
    part(new THREE.BoxGeometry(0.1, 0.42, 0.17), "#fff3a6", { jitter: 0, r: [0, Math.PI / 2, 0] }),
  ]);
  g.rotateX(Math.PI / 2);
  return g;
})();
export const gemGeom = new THREE.OctahedronGeometry(0.55, 0);

export function buildPowerIcon(type) {
  if (type === "magnet") {
    const g = new THREE.TorusGeometry(0.34, 0.12, 6, 12, Math.PI);
    return merge([
      part(g, "#ff3b3b", { r: [0, 0, Math.PI], jitter: 0 }),
      part(new THREE.BoxGeometry(0.25, 0.22, 0.25), "#e8eef7", { p: [-0.34, 0.11, 0], jitter: 0 }),
      part(new THREE.BoxGeometry(0.25, 0.22, 0.25), "#e8eef7", { p: [0.34, 0.11, 0], jitter: 0 }),
    ]);
  }
  if (type === "shield") {
    const s = new THREE.Shape();
    s.moveTo(0, 0.45); s.quadraticCurveTo(0.25, 0.32, 0.4, 0.38); s.lineTo(0.36, 0.0); s.quadraticCurveTo(0.3, -0.3, 0, -0.48);
    s.quadraticCurveTo(-0.3, -0.3, -0.36, 0); s.lineTo(-0.4, 0.38); s.quadraticCurveTo(-0.25, 0.32, 0, 0.45);
    const g = new THREE.ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: false, curveSegments: 4 });
    g.translate(0, 0, -0.07);
    return merge([part(g, "#3fa9ff", { jitter: 0 }), part(new THREE.BoxGeometry(0.1, 0.5, 0.18), "#ffffff", { p: [0, 0, 0], jitter: 0 })]);
  }
  if (type === "rocket") {
    return merge([
      part(new THREE.CylinderGeometry(0.16, 0.16, 0.5, 8), "#e8eef7", { jitter: 0 }),
      part(new THREE.ConeGeometry(0.16, 0.3, 8), "#ff4f3a", { p: [0, 0.4, 0], jitter: 0 }),
      part(new THREE.BoxGeometry(0.5, 0.18, 0.04), "#ff4f3a", { p: [0, -0.2, 0], jitter: 0 }),
      part(new THREE.BoxGeometry(0.04, 0.18, 0.5), "#ff4f3a", { p: [0, -0.2, 0], jitter: 0 }),
      part(new THREE.ConeGeometry(0.12, 0.3, 6), "#ffc23a", { p: [0, -0.42, 0], r: [Math.PI, 0, 0], jitter: 0 }),
    ]);
  }
  // x2 star
  const s = new THREE.Shape();
  for (let i = 0; i < 10; i++) {
    const a = Math.PI / 2 + i * Math.PI / 5, r = i % 2 ? 0.2 : 0.46;
    if (i === 0) s.moveTo(Math.cos(a) * r, Math.sin(a) * r); else s.lineTo(Math.cos(a) * r, Math.sin(a) * r);
  }
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.14, bevelEnabled: false });
  g.translate(0, 0, -0.07);
  return part(g, "#ffd93b", { jitter: 0 });
}

// ---------- yeti ----------
export function buildYeti() {
  const root = new THREE.Group();
  const fur = "#eef3fb", furS = "#cfd9ea", face = "#7d8db0";
  const body = new THREE.Mesh(merge([
    part(new THREE.IcosahedronGeometry(1.0, 1), fur, { p: [0, 1.9, 0], s: [1.15, 1.35, 0.95], jitterVerts: 0.15, jitter: 0.12 }),
    part(new THREE.IcosahedronGeometry(0.62, 1), fur, { p: [0, 3.25, 0.1], jitterVerts: 0.1, jitter: 0.12 }),
    part(new THREE.IcosahedronGeometry(0.4, 1), face, { p: [0, 3.2, 0.42], s: [1, 0.85, 0.6] }),
    part(new THREE.IcosahedronGeometry(0.07, 0), "#111", { p: [-0.14, 3.32, 0.66] }),
    part(new THREE.IcosahedronGeometry(0.07, 0), "#111", { p: [0.14, 3.32, 0.66] }),
    part(new THREE.BoxGeometry(0.34, 0.1, 0.1), "#3a1f2a", { p: [0, 3.05, 0.66] }),
    part(new THREE.ConeGeometry(0.06, 0.12, 4), "#fff", { p: [-0.1, 3.0, 0.68], r: [Math.PI, 0, 0] }),
    part(new THREE.ConeGeometry(0.06, 0.12, 4), "#fff", { p: [0.1, 3.0, 0.68], r: [Math.PI, 0, 0] }),
    part(new THREE.ConeGeometry(0.1, 0.4, 5), "#c9b89a", { p: [-0.45, 3.75, 0], r: [0, 0, 0.5] }),
    part(new THREE.ConeGeometry(0.1, 0.4, 5), "#c9b89a", { p: [0.45, 3.75, 0], r: [0, 0, -0.5] }),
  ]), mats.lambert);
  body.castShadow = true;
  root.add(body);
  const limb = (len, r) => merge([
    part(new THREE.CylinderGeometry(r, r * 0.85, len, 6), furS, { p: [0, -len / 2, 0], jitter: 0.1 }),
    part(new THREE.IcosahedronGeometry(r * 1.2, 0), face, { p: [0, -len, 0] }),
  ]);
  const armG = limb(1.6, 0.26), legG = limb(1.1, 0.32);
  const mk = (g, x, y) => { const pv = new THREE.Group(); pv.position.set(x, y, 0); const m = new THREE.Mesh(g, mats.lambert); m.castShadow = true; pv.add(m); root.add(pv); return pv; };
  root.userData.armL = mk(armG, -1.1, 2.6);
  root.userData.armR = mk(armG, 1.1, 2.6);
  root.userData.legL = mk(legG, -0.45, 1.1);
  root.userData.legR = mk(legG, 0.45, 1.1);
  return root;
}

// ---------- rider ----------
export function buildRider(skin, board) {
  const root = new THREE.Group();     // follows ground, yaw
  const flip = new THREE.Group();     // flips around centre of mass
  flip.position.y = 0.95;
  root.add(flip);
  const body = new THREE.Group();     // compressible body
  body.position.y = -0.95;
  flip.add(body);

  // board along local z
  const bL = 1.65, bW = 0.34;
  const boardG = merge([
    part(new THREE.BoxGeometry(bW, 0.06, bL - 0.3), board.top, { p: [0, 0.05, 0], jitter: 0 }),
    part(new THREE.CylinderGeometry(bW / 2, bW / 2, 0.06, 10, 1, false, 0, Math.PI), board.top, { p: [0, 0.05, -(bL - 0.3) / 2], r: [0, Math.PI / 2, 0], jitter: 0 }),
    part(new THREE.CylinderGeometry(bW / 2, bW / 2, 0.06, 10, 1, false, 0, Math.PI), board.top, { p: [0, 0.05, (bL - 0.3) / 2], r: [0, -Math.PI / 2, 0], jitter: 0 }),
    part(new THREE.BoxGeometry(bW * 1.01, 0.02, bL - 0.3), board.base, { p: [0, 0.015, 0], jitter: 0 }),
    part(new THREE.BoxGeometry(bW * 0.5, 0.065, 0.12), board.stripe, { p: [0, 0.055, 0.0], jitter: 0 }),
    part(new THREE.BoxGeometry(bW * 1.02, 0.065, 0.08), board.stripe, { p: [0, 0.055, -0.45], jitter: 0 }),
    part(new THREE.BoxGeometry(bW * 1.02, 0.065, 0.08), board.stripe, { p: [0, 0.055, 0.45], jitter: 0 }),
    // bindings
    part(new THREE.BoxGeometry(0.28, 0.12, 0.16), "#222630", { p: [0, 0.13, -0.3], jitter: 0 }),
    part(new THREE.BoxGeometry(0.28, 0.12, 0.16), "#222630", { p: [0, 0.13, 0.3], jitter: 0 }),
  ]);
  const boardM = new THREE.Mesh(boardG, mats.lambert);
  boardM.castShadow = true;
  body.add(boardM);

  const legs = new THREE.Group();
  body.add(legs);
  const legG = merge([
    part(new THREE.BoxGeometry(0.17, 0.5, 0.2), skin.pants, { p: [0, 0.25, 0] }),
    part(new THREE.BoxGeometry(0.2, 0.14, 0.26), skin.boots, { p: [0, 0.0, 0.03] }),
  ]);
  const mkLeg = (z) => {
    const g = new THREE.Group(); g.position.set(0, 0.14, z);
    const m = new THREE.Mesh(legG, mats.lambert); m.castShadow = true; g.add(m);
    const thigh = new THREE.Group(); thigh.position.y = 0.48; g.add(thigh);
    const tm = new THREE.Mesh(part(new THREE.BoxGeometry(0.19, 0.46, 0.22), skin.pants, { p: [0, 0.22, 0] }), mats.lambert);
    tm.castShadow = true; thigh.add(tm);
    legs.add(g);
    return { g, thigh };
  };
  const legF = mkLeg(-0.3), legB = mkLeg(0.3);

  const torso = new THREE.Group();
  torso.position.y = 1.0;
  body.add(torso);
  const torsoM = new THREE.Mesh(merge([
    part(new THREE.BoxGeometry(0.46, 0.62, 0.34), skin.jacket, { p: [0, 0.3, 0] }),
    part(new THREE.BoxGeometry(0.48, 0.12, 0.36), skin.accent, { p: [0, 0.1, 0] }),
    part(new THREE.BoxGeometry(0.06, 0.5, 0.36), skin.accent, { p: [0.0, 0.36, 0], jitter: 0 }),
    part(new THREE.BoxGeometry(0.3, 0.12, 0.3), skin.scarf, { p: [0, 0.64, 0] }),
  ]), mats.lambert);
  torsoM.castShadow = true;
  torso.add(torsoM);
  if (skin.cape) {
    const cape = new THREE.Mesh(part(new THREE.BoxGeometry(0.42, 0.7, 0.04), skin.cape, { p: [0, -0.3, 0] }), mats.lambert);
    cape.position.set(-0.22, 0.62, 0); cape.rotation.y = Math.PI / 2;
    torso.add(cape); root.userData.cape = cape;
  }

  const head = new THREE.Group();
  head.position.y = 0.72;
  torso.add(head);
  const headParts = [
    part(new THREE.IcosahedronGeometry(0.21, 1), skin.skin, { p: [0, 0.2, 0] }),
    part(new THREE.BoxGeometry(0.36, 0.11, 0.2), skin.goggles, { p: [0.12, 0.24, 0], jitter: 0 }),
    part(new THREE.BoxGeometry(0.04, 0.08, 0.17), "#a8f0ff", { p: [0.3, 0.24, 0], jitter: 0 }),
  ];
  if (skin.hat === "beanie") {
    headParts.push(part(new THREE.SphereGeometry(0.235, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), skin.hatColor, { p: [0, 0.25, 0] }));
    headParts.push(part(new THREE.CylinderGeometry(0.24, 0.24, 0.08, 9), skin.accent, { p: [0, 0.27, 0] }));
    headParts.push(part(new THREE.IcosahedronGeometry(0.09, 0), skin.accent, { p: [0, 0.5, 0] }));
  } else if (skin.hat === "helmet") {
    headParts.push(part(new THREE.SphereGeometry(0.25, 9, 6, 0, Math.PI * 2, 0, Math.PI / 1.8), skin.hatColor, { p: [0, 0.22, 0] }));
    headParts.push(part(new THREE.BoxGeometry(0.05, 0.05, 0.46), skin.accent, { p: [0, 0.47, 0], jitter: 0 }));
  } else if (skin.hat === "ears") {
    headParts.push(part(new THREE.SphereGeometry(0.235, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), skin.hatColor, { p: [0, 0.25, 0] }));
    headParts.push(part(new THREE.IcosahedronGeometry(0.09, 0), skin.accent, { p: [0, 0.45, 0.15] }));
    headParts.push(part(new THREE.IcosahedronGeometry(0.09, 0), skin.accent, { p: [0, 0.45, -0.15] }));
  } else if (skin.hat === "horns") {
    headParts.push(part(new THREE.SphereGeometry(0.24, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), skin.hatColor, { p: [0, 0.25, 0] }));
    headParts.push(part(new THREE.ConeGeometry(0.06, 0.25, 5), "#d9c79f", { p: [0, 0.5, 0.15], r: [0.5, 0, 0] }));
    headParts.push(part(new THREE.ConeGeometry(0.06, 0.25, 5), "#d9c79f", { p: [0, 0.5, -0.15], r: [-0.5, 0, 0] }));
  } else if (skin.hat === "crown") {
    headParts.push(part(new THREE.SphereGeometry(0.235, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2), skin.jacket, { p: [0, 0.25, 0] }));
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * Math.PI * 2;
      headParts.push(part(new THREE.ConeGeometry(0.05, 0.18, 4), "#ffe14d", { p: [Math.cos(a) * 0.16, 0.52, Math.sin(a) * 0.16] }));
    }
    headParts.push(part(new THREE.CylinderGeometry(0.19, 0.19, 0.07, 10), "#ffe14d", { p: [0, 0.44, 0] }));
  }
  const headM = new THREE.Mesh(merge(headParts), mats.lambert);
  headM.castShadow = true;
  head.add(headM);

  const armG = merge([
    part(new THREE.BoxGeometry(0.14, 0.52, 0.14), skin.jacket, { p: [0, -0.26, 0] }),
    part(new THREE.BoxGeometry(0.16, 0.14, 0.16), skin.gloves, { p: [0, -0.56, 0] }),
  ]);
  const mkArm = (z) => {
    const g = new THREE.Group(); g.position.set(0, 0.56, z);
    const m = new THREE.Mesh(armG, mats.lambert); m.castShadow = true; g.add(m);
    torso.add(g); return g;
  };
  const armF = mkArm(-0.3), armB = mkArm(0.3);

  // stance: rider faces +x (sideways), torso slightly opened toward downhill
  torso.rotation.y = 0.35;
  head.rotation.y = 0.9;
  root.userData = Object.assign(root.userData, { flip, body, torso, head, armF, armB, legF, legB, boardM });
  return root;
}
