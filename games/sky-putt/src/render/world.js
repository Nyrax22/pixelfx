// Turns a generated course into three.js meshes, plus the moving parts.
import * as THREE from 'three';
import { H, BALL_R, CUP_R, RAIL_H, DX, DZ, key, heightIn, edgePoints } from '../core/course.js';
import { spinnerArms, sliderPos, windmillAngle } from '../core/physics.js';
import { GeoBuilder, mat, shade, mix } from './builder.js';
import { THEME_INFO } from './themes.js';
import { makeRng } from '../core/rng.js';
import { buildProps } from './props.js';

const BED = 0.28;
const RAIL_T = 0.09;

function renderTop(c, x, z) {
  return c.hazard ? c.h0 * H - BED : heightIn(c, x, z);
}

// quad whose winding is fixed so that its normal points along (nx,ny,nz)
function oquad(b, p0, p1, p2, p3, n, c0, c1, c2, c3) {
  const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
  const vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
  const fx = uy * vz - uz * vy, fy = uz * vx - ux * vz, fz = ux * vy - uy * vx;
  if (fx * n[0] + fy * n[1] + fz * n[2] >= 0) b.quad(p0, p1, p2, p3, c0, c1, c2, c3);
  else b.quad(p0, p3, p2, p1, c0, c3, c2, c1);
}
function otri(b, p0, p1, p2, color) {
  const ux = p1[0] - p0[0], uy = p1[1] - p0[1], uz = p1[2] - p0[2];
  const vx = p2[0] - p0[0], vy = p2[1] - p0[1], vz = p2[2] - p0[2];
  const fy = uz * vx - ux * vz;
  if (fy >= 0) b.tri(p0, p1, p2, color); else b.tri(p0, p2, p1, color);
}

// Box between two points along the floor, with heights at each end.
function skewBox(b, ax, az, bx, bz, nx, nz, t0, t1, botA, botB, topA, topB, col, colTop) {
  // inner line at offset t0, outer at t1 (along n)
  const P = (x, z, off, y) => [x + nx * off, y, z + nz * off];
  const iA0 = P(ax, az, t0, botA), iB0 = P(bx, bz, t0, botB), iA1 = P(ax, az, t0, topA), iB1 = P(bx, bz, t0, topB);
  const oA0 = P(ax, az, t1, botA), oB0 = P(bx, bz, t1, botB), oA1 = P(ax, az, t1, topA), oB1 = P(bx, bz, t1, topB);
  const ex = bx - ax, ez = bz - az, el = Math.hypot(ex, ez) || 1;
  oquad(b, iA0, iB0, iB1, iA1, [-nx, 0, -nz], col);
  oquad(b, oA0, oB0, oB1, oA1, [nx, 0, nz], col);
  oquad(b, iA1, iB1, oB1, oA1, [0, 1, 0], colTop ?? col);
  oquad(b, iA0, iA1, oA1, oA0, [-ex / el, 0, -ez / el], col);
  oquad(b, iB0, iB1, oB1, oB0, [ex / el, 0, ez / el], col);
}

function canvasTex(w, h, draw) {
  const cv = document.createElement('canvas');
  cv.width = w; cv.height = h;
  draw(cv.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(cv);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  return t;
}

let boostTex = null;
function getBoostTex() {
  if (boostTex) return boostTex;
  boostTex = canvasTex(64, 64, (g, w, h) => {
    g.clearRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,0.95)';
    for (let k = 0; k < 2; k++) {
      const y = k * 32;
      g.beginPath();
      g.moveTo(10, y + 26); g.lineTo(32, y + 8); g.lineTo(54, y + 26); g.lineTo(54, y + 34 - 4); g.lineTo(32, y + 16); g.lineTo(10, y + 30);
      g.closePath(); g.fill();
    }
  });
  boostTex.wrapS = boostTex.wrapT = THREE.RepeatWrapping;
  return boostTex;
}

export function flagTexture(text, color) {
  return canvasTex(128, 96, (g, w, h) => {
    g.fillStyle = color; g.fillRect(0, 0, w, h);
    g.fillStyle = 'rgba(255,255,255,0.18)'; g.fillRect(0, h * 0.72, w, h * 0.28);
    g.fillStyle = '#fff';
    g.font = '700 58px Fredoka, Arial Rounded MT Bold, Arial, sans-serif';
    g.textAlign = 'center'; g.textBaseline = 'middle';
    g.fillText(text, w / 2, h / 2 + 2);
  });
}

export function buildCourse(course, holeLabel = '1') {
  const T = THEME_INFO[course.theme];
  const rng = makeRng(course.seed * 31 + 7);
  const group = new THREE.Group();
  const top = new GeoBuilder();     // turf / sand / boost floors
  const ice = new GeoBuilder();
  const side = new GeoBuilder();    // skirts, steps, rock
  const rails = new GeoBuilder();
  const decor = new GeoBuilder();
  const cells = course.cells;
  const turfA = new THREE.Color(T.turfA), turfB = new THREE.Color(T.turfB);
  const dirt = new THREE.Color(T.dirt), rock = new THREE.Color(T.rock), rockDark = new THREE.Color(T.rockDark);
  const lip = new THREE.Color(T.lip);

  // ---- floor tops
  for (const c of course.list) {
    if (c.hazard) {
      const y = c.h0 * H - BED;
      oquad(side, [c.i, y, c.j], [c.i, y, c.j + 1], [c.i + 1, y, c.j + 1], [c.i + 1, y, c.j], [0, 1, 0], T.hazardDeep);
      continue;
    }
    const v = 0.97 + rng.next() * 0.06;
    let col;
    if (c.surf === 'sand') col = shade(T.sand, v);
    else if (c.surf === 'ice') col = shade(T.ice, v);
    else col = ((c.i + c.j) & 1 ? turfA : turfB).clone().multiplyScalar(v);
    if (c.surf === 'boost') col = mix(col, T.boost, 0.35);
    const b = c.surf === 'ice' ? ice : top;
    const isCup = c === course.main[course.main.length - 1];
    if (isCup) {
      const shape = new THREE.Shape();
      shape.moveTo(0, 0); shape.lineTo(1, 0); shape.lineTo(1, 1); shape.lineTo(0, 1); shape.lineTo(0, 0);
      const hole = new THREE.Path();
      hole.absarc(course.cup.x - c.i, course.cup.z - c.j, CUP_R, 0, Math.PI * 2, false);
      shape.holes.push(hole);
      const sg = new THREE.ShapeGeometry(shape, 24).toNonIndexed();
      const p = sg.attributes.position;
      const y = c.h0 * H;
      for (let k = 0; k < p.count; k += 3) {
        const P = (q) => [c.i + p.getX(q), y, c.j + p.getY(q)];
        otri(b, P(k), P(k + 1), P(k + 2), col);
      }
      sg.dispose();
    } else {
      const P = (x, z) => [x, heightIn(c, x, z), z];
      // subdivide sand slightly for a grainy look
      b.quad(P(c.i, c.j), P(c.i, c.j + 1), P(c.i + 1, c.j + 1), P(c.i + 1, c.j), col);
    }
  }

  // ---- side faces of path cells
  const SKIRT = 0.9;
  for (const c of course.list) {
    for (let s = 0; s < 4; s++) {
      const p = edgePoints(c, s);
      const t0 = renderTop(c, p[0], p[1]), t1 = renderTop(c, p[2], p[3]);
      const nb = cells.get(key(c.i + DX[s], c.j + DZ[s]));
      const n = [DX[s], 0, DZ[s]];
      let b0, b1;
      if (nb) {
        const n0 = renderTop(nb, p[0], p[1]), n1 = renderTop(nb, p[2], p[3]);
        if (n0 >= t0 - 1e-4 && n1 >= t1 - 1e-4) continue;
        b0 = Math.min(t0, n0); b1 = Math.min(t1, n1);
      } else { b0 = Math.min(t0, t1) - SKIRT; b1 = b0; }
      const lipH = c.hazard ? 0 : Math.min(0.06, (t0 - b0) * 0.5);
      if (lipH > 0) {
        oquad(side, [p[0], t0, p[1]], [p[2], t1, p[3]], [p[2], t1 - lipH, p[3]], [p[0], t0 - lipH, p[1]], n, lip);
      }
      const dTop = c.hazard ? shade(T.hazardDeep, 0.8) : dirt;
      const dBot = nb ? dirt : rock;
      oquad(side, [p[0], t0 - lipH, p[1]], [p[2], t1 - lipH, p[3]], [p[2], b1, p[3]], [p[0], b0, p[1]], n, dTop, dTop, dBot, dBot);
    }
  }

  // ---- decor ground
  for (const dc of course.decor.values()) {
    const col = shade(dc.ring === 1 ? T.decor : T.decor2, 0.95 + dc.r * 0.08);
    const y = dc.y;
    oquad(decor, [dc.i, y, dc.j], [dc.i, y, dc.j + 1], [dc.i + 1, y, dc.j + 1], [dc.i + 1, y, dc.j], [0, 1, 0], col);
    for (let s = 0; s < 4; s++) {
      const ni = dc.i + DX[s], nj = dc.j + DZ[s];
      if (cells.has(key(ni, nj))) continue;
      const nd = course.decor.get(key(ni, nj));
      if (nd && nd.y >= y - 1e-4) continue;
      const bot = nd ? nd.y : y - 0.7;
      const p = edgePoints({ i: dc.i, j: dc.j }, s);
      const n = [DX[s], 0, DZ[s]];
      const lh = Math.min(0.06, (y - bot) * 0.5);
      oquad(side, [p[0], y, p[1]], [p[2], y, p[3]], [p[2], y - lh, p[3]], [p[0], y - lh, p[1]], n, shade(T.decor, 0.85));
      oquad(side, [p[0], y - lh, p[1]], [p[2], y - lh, p[3]], [p[2], bot, p[3]], [p[0], bot, p[1]], n, dirt, dirt, nd ? dirt : rock, nd ? dirt : rock);
    }
  }

  // ---- floating island underside: overlapping rocky cones
  const bnd = course.bounds;
  const radius = Math.max(bnd.maxX - bnd.minX, bnd.maxZ - bnd.minZ) / 2 + 1;
  const coneTop = (x, z, y) => {
    const dc = Math.hypot(x - bnd.cx, z - bnd.cz) / radius;
    const h = 1.0 + (1 - Math.min(1, dc)) * 2.6 + rng.next() * 1.4;
    const g = new THREE.CylinderGeometry(0.8, 0.06, h, 6, 2);
    const m = mat(x, y - h / 2, z, 0, rng.next() * 6.28, 0);
    side.geo(g, m, (a, b2, c2) => {
      const yy = (a[1] + b2[1] + c2[1]) / 3;
      const t = Math.min(1, Math.max(0, (y - yy) / h));
      return t < 0.15 ? dirt : t < 0.6 ? mix(T.rock, T.dirt, 0.25 * (1 - t)) : rockDark;
    }, 0.14, rng.next);
    g.dispose();
  };
  for (const c of course.list) {
    const y = Math.min(heightIn(c, c.i, c.j), heightIn(c, c.i + 1, c.j + 1)) - (c.hazard ? BED : 0) - SKIRT + 0.15;
    coneTop(c.i + 0.5, c.j + 0.5, y);
  }
  for (const dc of course.decor.values()) coneTop(dc.i + 0.5, dc.j + 0.5, dc.y - 0.55);

  // ---- rails and posts
  const posts = new Map();
  const railCol = new THREE.Color(T.rail), capCol = new THREE.Color(T.railCap);
  for (const w of course.walls) {
    if (w.kind === 'step') continue;
    const t0 = w.kind === 'divider' ? -RAIL_T / 2 : 0, t1 = w.kind === 'divider' ? RAIL_T / 2 : RAIL_T;
    const hA = w.h0, hB = w.h1;
    skewBox(rails, w.ax, w.az, w.bx, w.bz, w.nx, w.nz, t0, t1, hA - 0.03, hB - 0.03, hA + RAIL_H - 0.04, hB + RAIL_H - 0.04, railCol);
    skewBox(rails, w.ax, w.az, w.bx, w.bz, w.nx, w.nz, t0 - 0.012, t1 + 0.012, hA + RAIL_H - 0.04, hB + RAIL_H - 0.04, hA + RAIL_H, hB + RAIL_H, capCol);
    const len = Math.hypot(w.bx - w.ax, w.bz - w.az);
    const steps = Math.max(1, Math.round(len / 2));
    for (let k = 0; k <= steps; k++) {
      const f = k / steps;
      const x = w.ax + (w.bx - w.ax) * f + w.nx * (t0 + t1) / 2, z = w.az + (w.bz - w.az) * f + w.nz * (t0 + t1) / 2;
      const kk = `${Math.round(x * 20)},${Math.round(z * 20)}`;
      const y = hA + (hB - hA) * f;
      if (!posts.has(kk) || posts.get(kk).y < y) posts.set(kk, { x, z, y });
    }
  }
  const postGeo = new THREE.CylinderGeometry(0.068, 0.075, 1, 8);
  const capGeo = new THREE.SphereGeometry(0.07, 8, 5, 0, Math.PI * 2, 0, Math.PI / 2);
  for (const p of posts.values()) {
    const h = RAIL_H + 0.05;
    rails.geo(postGeo, mat(p.x, p.y + h / 2 - 0.03, p.z, 0, 0, 0, 1, h, 1), T.post);
    rails.geo(capGeo, mat(p.x, p.y + h - 0.03, p.z), shade(T.post, 1.15));
  }
  // danger stripes on open edges
  for (const c of course.list) for (let s = 0; s < 4; s++) {
    if (!c.open[s] || cells.has(key(c.i + DX[s], c.j + DZ[s]))) continue;
    const p = edgePoints(c, s);
    const segs = 4;
    for (let k = 0; k < segs; k++) {
      const f0 = k / segs, f1 = (k + 1) / segs;
      const ax = p[0] + (p[2] - p[0]) * f0, az = p[1] + (p[3] - p[1]) * f0;
      const bx = p[0] + (p[2] - p[0]) * f1, bz = p[1] + (p[3] - p[1]) * f1;
      const ya = heightIn(c, ax, az), yb = heightIn(c, bx, bz);
      skewBox(rails, ax, az, bx, bz, -DX[s], -DZ[s], 0, 0.06, ya - 0.005, yb - 0.005, ya + 0.012, yb + 0.012, k % 2 ? 0x2a2a2a : T.accent);
    }
  }

  // ---- tee mat
  {
    const tx = course.tee.x, tz = course.tee.z, ty = course.tee.y;
    const a = course.teeDir;
    const g = new THREE.BoxGeometry(0.62, 0.025, 0.42);
    rails.geo(g, mat(tx, ty + 0.012, tz, 0, -Math.atan2(DZ[a], DX[a]), 0), shade(T.turfA, 0.7));
    const ball = new THREE.SphereGeometry(0.035, 8, 6);
    const ox = -DZ[a] * 0.24, oz = DX[a] * 0.24;
    rails.geo(ball, mat(tx + ox, ty + 0.04, tz + oz), T.railCap);
    rails.geo(ball, mat(tx - ox, ty + 0.04, tz - oz), T.railCap);
  }

  // ---- props on decor cells
  const glow = buildProps(course, T, decor, rng);

  const mStd = (o) => new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.9, metalness: 0, ...o });
  const add = (b, m, cast = true) => {
    if (b.empty) return null;
    const mesh = new THREE.Mesh(b.build(), m);
    mesh.castShadow = cast; mesh.receiveShadow = true;
    group.add(mesh);
    return mesh;
  };
  add(top, mStd({ roughness: 0.85 }), false);
  add(ice, mStd({ roughness: 0.12, metalness: 0.15 }), false);
  add(side, mStd({ roughness: 1, flatShading: true }));
  add(rails, mStd({ roughness: 0.6 }));
  add(decor, mStd({ roughness: 0.95, flatShading: true }));
  if (glow && !glow.empty) { const gm = new THREE.Mesh(glow.build(), new THREE.MeshBasicMaterial({ vertexColors: true })); group.add(gm); }

  const dyn = { spinners: [], sliders: [], windmills: [], bumpers: [], coins: [], water: null, boosts: [], flag: null, flagCloth: null, theme: T };

  // ---- cup
  {
    const { x, y, z } = course.cup;
    const inner = new THREE.Mesh(new THREE.CylinderGeometry(CUP_R, CUP_R, 0.24, 24, 1, true), new THREE.MeshStandardMaterial({ color: 0x3a3a3a, side: THREE.BackSide, roughness: 1 }));
    inner.position.set(x, y - 0.12, z);
    group.add(inner);
    const bottom = new THREE.Mesh(new THREE.CircleGeometry(CUP_R, 24), new THREE.MeshStandardMaterial({ color: 0x1e1e1e, roughness: 1 }));
    bottom.rotation.x = -Math.PI / 2; bottom.position.set(x, y - 0.235, z);
    group.add(bottom);
    const rim = new THREE.Mesh(new THREE.RingGeometry(CUP_R - 0.004, CUP_R + 0.022, 32), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.5 }));
    rim.rotation.x = -Math.PI / 2; rim.position.set(x, y + 0.003, z);
    group.add(rim);
    const flag = new THREE.Group();
    flag.position.set(x, y, z);
    const pole = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 1.15, 6), new THREE.MeshStandardMaterial({ color: 0xf5f5f5, roughness: 0.4 }));
    pole.position.y = 0.575; pole.castShadow = true;
    flag.add(pole);
    const knob = new THREE.Mesh(new THREE.SphereGeometry(0.03, 8, 6), new THREE.MeshStandardMaterial({ color: T.accent, roughness: 0.4 }));
    knob.position.y = 1.16; flag.add(knob);
    const clothGeo = new THREE.PlaneGeometry(0.42, 0.28, 10, 1);
    clothGeo.translate(0.21, 0, 0);
    const cloth = new THREE.Mesh(clothGeo, new THREE.MeshStandardMaterial({ map: flagTexture(holeLabel, '#' + new THREE.Color(T.flag).getHexString()), side: THREE.DoubleSide, roughness: 0.8 }));
    cloth.position.set(0.012, 1.0, 0);
    cloth.castShadow = true;
    flag.add(cloth);
    cloth.userData.base = clothGeo.attributes.position.array.slice();
    group.add(flag);
    dyn.flag = flag; dyn.flagCloth = cloth;
  }

  // ---- hazards (water / lava)
  const hz = course.list.filter((c) => c.hazard);
  if (hz.length) {
    const lava = course.theme === 'ember';
    const geos = [];
    for (const c of hz) {
      const g = new THREE.PlaneGeometry(1, 1, 4, 4);
      g.rotateX(-Math.PI / 2);
      g.translate(c.i + 0.5, c.h0 * H - 0.07, c.j + 0.5);
      geos.push(g);
    }
    const g = mergeGeos(geos);
    const m = lava
      ? new THREE.MeshStandardMaterial({ color: T.hazard, emissive: T.hazardEmissive, emissiveIntensity: 1.1, roughness: 0.6, flatShading: true })
      : new THREE.MeshStandardMaterial({ color: T.hazard, transparent: true, opacity: 0.82, roughness: 0.08, metalness: 0.1, flatShading: true });
    const mesh = new THREE.Mesh(g, m);
    mesh.receiveShadow = !lava;
    mesh.userData.base = g.attributes.position.array.slice();
    group.add(mesh);
    dyn.water = mesh;
    if (lava) {
      const light = new THREE.PointLight(0xff6a2a, 2.5, 4, 1.5);
      light.position.set(hz[0].i + 0.5, hz[0].h0 * H + 0.5, hz[0].j + 0.5);
      group.add(light);
    }
  }

  // ---- boost pads
  for (const c of course.list) {
    if (c.surf !== 'boost') continue;
    const tex = getBoostTex();
    const m = new THREE.MeshBasicMaterial({ map: tex, transparent: true, color: T.boost, depthWrite: false });
    const g = new THREE.PlaneGeometry(0.78, 0.78);
    const mesh = new THREE.Mesh(g, m);
    const cx = c.i + 0.5, cz = c.j + 0.5;
    mesh.position.set(cx, heightIn(c, cx, cz) + 0.01, cz);
    // align: texture "up" (+v) along boost direction, tilted with slope
    const dir = new THREE.Vector3(DX[c.boostDir], 0, DZ[c.boostDir]);
    const slopeT = c.slope >= 0 ? Math.atan(H) * (c.slope === c.boostDir ? 1 : c.slope === (c.boostDir + 2) % 4 ? -1 : 0) : 0;
    mesh.rotation.order = 'YXZ';
    mesh.rotation.y = Math.atan2(-dir.x, -dir.z);
    mesh.rotation.x = -Math.PI / 2 + slopeT;
    mesh.renderOrder = 2;
    group.add(mesh);
    dyn.boosts.push(mesh);
  }

  // ---- obstacles
  const accent = new THREE.Color(T.accent);
  for (const o of course.obstacles) {
    if (o.type === 'bumper') {
      const g = new THREE.Group();
      g.position.set(o.x, o.y, o.z);
      const base = new THREE.Mesh(new THREE.CylinderGeometry(o.r + 0.02, o.r + 0.03, 0.05, 20), new THREE.MeshStandardMaterial({ color: 0x333344, roughness: 0.6 }));
      base.position.y = 0.025;
      const body = new THREE.Mesh(new THREE.CylinderGeometry(o.r, o.r, 0.16, 20), new THREE.MeshStandardMaterial({ color: T.railCap, roughness: 0.35 }));
      body.position.y = 0.13;
      const ring = new THREE.Mesh(new THREE.TorusGeometry(o.r, 0.025, 8, 24), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.3 }));
      ring.rotation.x = Math.PI / 2; ring.position.y = 0.13;
      const dome = new THREE.Mesh(new THREE.SphereGeometry(o.r * 0.9, 16, 8, 0, Math.PI * 2, 0, Math.PI / 2), new THREE.MeshStandardMaterial({ color: 0xffffff, emissive: T.accent, emissiveIntensity: 0.25, roughness: 0.3 }));
      dome.position.y = 0.21;
      [base, body, ring, dome].forEach((m) => { m.castShadow = true; m.receiveShadow = true; g.add(m); });
      g.userData = { o, pulse: 0, dome };
      group.add(g);
      dyn.bumpers.push(g);
    } else if (o.type === 'spinner') {
      const g = new THREE.Group();
      g.position.set(o.x, o.y, o.z);
      const post = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.08, 0.34, 10), new THREE.MeshStandardMaterial({ color: 0x3d3d4d, roughness: 0.5 }));
      post.position.y = 0.17; post.castShadow = true;
      g.add(post);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.075, 10, 6), new THREE.MeshStandardMaterial({ color: T.accent, roughness: 0.4 }));
      cap.position.y = 0.35; g.add(cap);
      const arms = new THREE.Group();
      const n = o.arms === 4 ? 2 : 1;
      for (let k = 0; k < n; k++) {
        const bar = new THREE.Mesh(new THREE.BoxGeometry(o.len * 2, 0.12, o.thick * 2), new THREE.MeshStandardMaterial({ color: T.railCap, roughness: 0.45 }));
        bar.position.y = 0.12; bar.rotation.y = -k * Math.PI / 2;
        bar.castShadow = true;
        arms.add(bar);
        const stripe = new THREE.Mesh(new THREE.BoxGeometry(o.len * 2 + 0.01, 0.035, o.thick * 2 + 0.01), new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.4 }));
        stripe.position.y = 0.12; stripe.rotation.y = -k * Math.PI / 2;
        arms.add(stripe);
      }
      g.add(arms);
      g.userData = { o, arms };
      group.add(g);
      dyn.spinners.push(g);
    } else if (o.type === 'slider') {
      const hx = o.axis === 0 ? o.hw : o.hd, hz2 = o.axis === 0 ? o.hd : o.hw;
      const g = new THREE.Group();
      const box = new THREE.Mesh(new THREE.BoxGeometry(hx * 2, 0.24, hz2 * 2), new THREE.MeshStandardMaterial({ color: T.rail, roughness: 0.6 }));
      box.position.y = 0.12; box.castShadow = true; box.receiveShadow = true;
      const band = new THREE.Mesh(new THREE.BoxGeometry(hx * 2 + 0.012, 0.06, hz2 * 2 + 0.012), new THREE.MeshStandardMaterial({ color: T.railCap, emissive: T.railCap, emissiveIntensity: 0.15, roughness: 0.5 }));
      band.position.y = 0.17;
      g.add(box, band);
      g.position.y = o.y;
      // track groove
      const along = o.axis === 0;
      const groove = new THREE.Mesh(new THREE.BoxGeometry(along ? 0.95 : 0.06, 0.006, along ? 0.06 : 0.95), new THREE.MeshStandardMaterial({ color: 0x000000, transparent: true, opacity: 0.25 }));
      groove.position.set(o.x, o.y + 0.004, o.z);
      group.add(groove);
      g.userData = { o };
      group.add(g);
      dyn.sliders.push(g);
    } else if (o.type === 'windmill') {
      dyn.windmills.push(buildWindmill(group, o, T));
    }
  }

  // ---- coins
  const coinGeo = new THREE.CylinderGeometry(0.11, 0.11, 0.03, 20);
  coinGeo.rotateX(Math.PI / 2);
  const coinMat = new THREE.MeshStandardMaterial({ color: 0xffc83a, emissive: 0xb36b00, emissiveIntensity: 0.35, metalness: 0.6, roughness: 0.3 });
  const starGeo = starShape(0.06, 0.028);
  const starMat = new THREE.MeshStandardMaterial({ color: 0xfff1a8, emissive: 0xffc83a, emissiveIntensity: 0.4, roughness: 0.3 });
  for (const cn of course.coins) {
    const g = new THREE.Group();
    const m = new THREE.Mesh(coinGeo, coinMat);
    m.castShadow = true;
    g.add(m);
    const s1 = new THREE.Mesh(starGeo, starMat); s1.position.z = 0.017; g.add(s1);
    const s2 = new THREE.Mesh(starGeo, starMat); s2.position.z = -0.017; s2.rotation.y = Math.PI; g.add(s2);
    g.position.set(cn.x, cn.y + 0.24, cn.z);
    g.userData = { coin: cn, taken: false, t: 0, base: cn.y + 0.24 };
    group.add(g);
    dyn.coins.push(g);
  }

  group.userData.dyn = dyn;
  group.userData.cupY = course.cup.y;
  return group;
}

function starShape(r1, depth) {
  const s = new THREE.Shape();
  for (let k = 0; k < 10; k++) {
    const r = k % 2 ? r1 * 0.45 : r1;
    const a = (k / 10) * Math.PI * 2 + Math.PI / 2;
    const x = Math.cos(a) * r, y = Math.sin(a) * r;
    if (k === 0) s.moveTo(x, y); else s.lineTo(x, y);
  }
  const g = new THREE.ExtrudeGeometry(s, { depth: 0.004, bevelEnabled: false });
  return g;
}

function mergeGeos(geos) {
  let count = 0;
  for (const g of geos) count += (g.index ? g.index.count : g.attributes.position.count);
  const pos = new Float32Array(count * 3);
  const nor = new Float32Array(count * 3);
  let o = 0;
  for (const g0 of geos) {
    const g = g0.index ? g0.toNonIndexed() : g0;
    pos.set(g.attributes.position.array, o);
    nor.set(g.attributes.normal.array, o);
    o += g.attributes.position.array.length;
    g.dispose(); if (g !== g0) g0.dispose();
  }
  const out = new THREE.BufferGeometry();
  out.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  out.setAttribute('normal', new THREE.BufferAttribute(nor, 3));
  return out;
}

function buildWindmill(group, o, T) {
  const b = new GeoBuilder();
  const along = o.axis; // 0: corridor runs along x
  const fx = DX[o.dir], fz = DZ[o.dir]; // travel direction
  const sx = -fz, sz = fx; // sideways
  const base = o.y;
  const wall = 0xf2e6d0, roof = 0xc8473d, trim = 0x8a5a3a;
  // two pillars beside the corridor
  for (const sgn of [-1, 1]) {
    const cx = o.x + sx * sgn * 0.68, cz = o.z + sz * sgn * 0.68;
    const g = new THREE.BoxGeometry(along === 0 ? 0.7 : 0.36, 0.95, along === 0 ? 0.36 : 0.7);
    b.geo(g, mat(cx, base + 0.475 - 0.05, cz), wall);
  }
  // beam above the tunnel
  {
    const g = new THREE.BoxGeometry(along === 0 ? 0.7 : 1.72, 0.55, along === 0 ? 1.72 : 0.7);
    b.geo(g, mat(o.x, base + 0.62, o.z), wall);
    const t = new THREE.BoxGeometry(along === 0 ? 0.74 : 1.76, 0.06, along === 0 ? 1.76 : 0.74);
    b.geo(t, mat(o.x, base + 0.36, o.z), trim);
    b.geo(t, mat(o.x, base + 0.9, o.z), trim);
  }
  // roof
  {
    const g = new THREE.ConeGeometry(0.82, 0.5, 4, 1);
    b.geo(g, mat(o.x, base + 1.13, o.z, 0, Math.PI / 4, 0, along === 0 ? 0.62 : 1.28, 1, along === 0 ? 1.28 : 0.62), roof);
  }
  // door frame dark inside the tunnel
  const mesh = new THREE.Mesh(b.build(), new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.8, flatShading: true }));
  mesh.castShadow = true; mesh.receiveShadow = true;
  group.add(mesh);
  // blades on the side that faces the incoming ball
  const hub = new THREE.Group();
  hub.position.set(o.x - fx * 0.4, base + 0.72, o.z - fz * 0.4);
  const yaw = Math.atan2(-fx, -fz);
  hub.rotation.y = yaw; // local +z faces back toward the tee
  const spin = new THREE.Group();
  hub.add(spin);
  const bladeMat = new THREE.MeshStandardMaterial({ color: 0xfaf3e6, roughness: 0.7 });
  const armMat = new THREE.MeshStandardMaterial({ color: 0x8a5a3a, roughness: 0.7 });
  for (let k = 0; k < 4; k++) {
    const arm = new THREE.Group();
    arm.rotation.z = (k * Math.PI) / 2;
    const stick = new THREE.Mesh(new THREE.BoxGeometry(0.035, 0.66, 0.03), armMat);
    stick.position.y = -0.33;
    const sail = new THREE.Mesh(new THREE.BoxGeometry(0.17, 0.48, 0.012), bladeMat);
    sail.position.set(0.09, -0.4, 0.01);
    stick.castShadow = sail.castShadow = true;
    arm.add(stick, sail);
    spin.add(arm);
  }
  const cap = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 0.08, 10), armMat);
  cap.rotation.x = Math.PI / 2;
  hub.add(cap);
  group.add(hub);
  return { o, spin };
}

// Animate the moving parts. t = hole clock.
export function updateCourse(group, t, dt, ballPos) {
  const dyn = group.userData.dyn;
  for (const g of dyn.spinners) {
    const o = g.userData.o;
    g.userData.arms.rotation.y = -(o.phase + o.w * t);
  }
  for (const g of dyn.sliders) {
    const [x, z] = sliderPos(g.userData.o, t);
    g.position.x = x; g.position.z = z;
  }
  for (const w of dyn.windmills) w.spin.rotation.z = windmillAngle(w.o, t);
  for (const g of dyn.bumpers) {
    const u = g.userData;
    u.pulse = Math.max(0, u.pulse - dt * 4);
    const s = 1 + Math.sin(u.pulse * 9) * u.pulse * 0.18;
    g.scale.set(s, 1 + u.pulse * 0.15, s);
    u.dome.material.emissiveIntensity = 0.25 + u.pulse * 1.8;
  }
  for (const c of dyn.coins) {
    const u = c.userData;
    if (u.taken) {
      u.t += dt;
      c.position.y = u.base + u.t * 2.2;
      c.rotation.y += dt * 20;
      const s = Math.max(0, 1 - u.t * 2.2);
      c.scale.setScalar(s);
      c.visible = s > 0;
    } else {
      c.rotation.y = t * 2.4 + u.coin.x;
      c.position.y = u.base + Math.sin(t * 2.5 + u.coin.z * 3) * 0.035;
    }
  }
  for (const b of dyn.boosts) b.material.map.offset.y = -t * 1.6;
  if (dyn.water) {
    const g = dyn.water.geometry, p = g.attributes.position, base = dyn.water.userData.base;
    for (let k = 0; k < p.count; k++) {
      const x = base[k * 3], z = base[k * 3 + 2];
      p.array[k * 3 + 1] = base[k * 3 + 1] + Math.sin(x * 5 + t * 2.2) * 0.012 + Math.cos(z * 6 - t * 1.7) * 0.012;
    }
    p.needsUpdate = true;
    g.computeVertexNormals();
    if (dyn.theme.hazardEmissive) dyn.water.material.emissiveIntensity = 1.0 + Math.sin(t * 2) * 0.25;
  }
  if (dyn.flagCloth) {
    const cl = dyn.flagCloth, p = cl.geometry.attributes.position, base = cl.userData.base;
    for (let k = 0; k < p.count; k++) {
      const x = base[k * 3];
      p.array[k * 3 + 2] = Math.sin(x * 14 - t * 6) * 0.035 * (x / 0.42);
      p.array[k * 3 + 1] = base[k * 3 + 1] - (x / 0.42) * 0.02 * Math.sin(t * 3);
    }
    p.needsUpdate = true;
    // lift the flag when the ball comes near
    if (ballPos) {
      const d = Math.hypot(ballPos.x - dyn.flag.position.x, ballPos.z - dyn.flag.position.z);
      const target = d < 1.1 ? 0.6 : 0;
      dyn.flag.userData.lift = (dyn.flag.userData.lift || 0) + (target - (dyn.flag.userData.lift || 0)) * Math.min(1, dt * 5);
      dyn.flag.position.y = group.userData.cupY + dyn.flag.userData.lift;
    }
  }
}

export function disposeGroup(g) {
  g.traverse((o) => {
    if (o.geometry) o.geometry.dispose();
    if (o.material) {
      const ms = Array.isArray(o.material) ? o.material : [o.material];
      for (const m of ms) { if (m.map && m.map !== boostTex) m.map.dispose(); m.dispose(); }
    }
  });
}
