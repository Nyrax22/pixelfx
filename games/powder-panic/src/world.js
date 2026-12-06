// The endless mountain: terrain chunks, scenery, obstacles, pickups and moving hazards.
import * as THREE from "three";
import { HALF_W, EDGE, centerX, centerDX, groundRel, baseY, pathX, heightAt, GRADE } from "./track.js";
import { rand, range, irange, pick, chance } from "./rng.js";
import { blendColor, biomeIndex, PAL } from "./env.js";
import * as M from "./models.js";
import { POWER_COLORS } from "./data.js";

export const CHUNK = 50;
const AHEAD = 300, BEHIND = 40;

const XS = [-EDGE, -38, -31, -25.5, -21, -17.5, -15, -13, -11, -9, -7, -5, -3, -1, 1, 3, 5, 7, 9, 11, 13, 15, 17.5, 21, 25.5, 31, 38, EDGE];
const ROW = 2.5;

// Expected speed at s, used to lay coins along ramp arcs.
export function targetSpeed(s) { return Math.min(23 + s * 0.0042, 44); }

const geoCache = {};
function cached(key, f) { return geoCache[key] || (geoCache[key] = f()); }

export class World {
  constructor(scene) {
    this.scene = scene;
    this.chunks = new Map();
    this.objects = [];   // all live objects across chunks
    this.coins = [];
    this.dynamic = [];
    this.lastPattern = "";
    this.clearUntil = 0;
    this.nextPower = 300;
    this.tutorial = false;
    this.time = 0;
    this._v = new THREE.Vector3();
    this._m = new THREE.Matrix4();
    this._q = new THREE.Quaternion();
    this._e = new THREE.Euler();
    this._s = new THREE.Vector3(1, 1, 1);
    this.powerMeshes = {};
  }

  reset(tutorial) {
    for (const c of this.chunks.values()) this.disposeChunk(c);
    this.chunks.clear();
    this.objects = []; this.coins = []; this.dynamic = [];
    this.minChunk = undefined;
    this.lastPattern = ""; this.clearUntil = 0; this.nextPower = 260 + rand() * 120;
    this.tutorial = tutorial;
    this.forced = this.forceNext ? this.forceNext.slice() : tutorial ? ["open", "open", "logs1", "open", "ramp", "open", "snowmen", "scatter", "ramp", "open"] : ["open", "open"];
  }

  update(dt, s) {
    this.time += dt;
    const first = Math.floor((s - BEHIND) / CHUNK), last = Math.floor((s + AHEAD) / CHUNK);
    if (this.minChunk === undefined || !this.chunks.size) this.minChunk = Math.max(0, first);
    for (let i = Math.max(this.minChunk, first); i <= last; i++) if (!this.chunks.has(i)) this.genChunk(i);
    for (const [i, c] of this.chunks) if (i < first) { this.disposeChunk(c); this.chunks.delete(i); }
    if (this.objects.length && this.objects[0].s < s - BEHIND - 20) this.objects = this.objects.filter((o) => o.s > s - BEHIND - 20);
    if (this.coins.length && this.coins[0].s < s - BEHIND - 20) this.coins = this.coins.filter((o) => o.s > s - BEHIND - 20);
    this.animate(dt, s);
  }

  // ---------------- chunk generation ----------------
  genChunk(i) {
    const s0 = i * CHUNK, s1 = s0 + CHUNK;
    const chunk = { i, s0, meshes: [], coinMeshes: [], coins: [], statics: [], glows: [], objects: [] };
    this.chunks.set(i, chunk);
    this.cur = chunk;
    this.terrain(chunk);
    this.decor(chunk);
    let pattern;
    if (this.forced.length) pattern = this.forced.shift();
    else pattern = this.choosePattern(s0);
    this.lastPattern = pattern;
    this[`p_${pattern}`](s0, s1);
    if (!this.tutorial || i > 9) this.maybePower(s0, s1);
    this.buildCoins(chunk);
    // merge static geometry
    if (chunk.statics.length) {
      const m = new THREE.Mesh(M.merge(chunk.statics), M.mats.lambert);
      m.castShadow = true; m.receiveShadow = false;
      this.scene.add(m); chunk.meshes.push(m);
    }
    if (chunk.glows.length) {
      const m = new THREE.Mesh(M.merge(chunk.glows), M.mats.glow);
      this.scene.add(m); chunk.meshes.push(m);
    }
    chunk.statics = chunk.glows = null;
    this.objects.sort((a, b) => a.s - b.s);
    this.coins.sort((a, b) => a.s - b.s);
  }

  disposeChunk(c) {
    for (const m of c.meshes) {
      this.scene.remove(m);
      if (m.userData.ownGeo !== false && m.geometry && !m.userData.sharedGeo) m.geometry.dispose();
    }
    for (const m of c.meshes) if (m.isInstancedMesh) m.dispose();
    for (const o of c.objects) if (o.mesh) {
      this.scene.remove(o.mesh);
      if (o.kind === "yeti") o.mesh.traverse((x) => x.geometry && x.geometry.dispose());
    }
    this.dynamic = this.dynamic.filter((o) => o.chunk !== c);
  }

  terrain(chunk) {
    const s0 = chunk.s0;
    const rows = CHUNK / ROW;
    const P = [], Cc = [];
    const snow = new THREE.Color(), shade = new THREE.Color(), cc = new THREE.Color();
    const vert = (s, x) => [centerX(s) + x, baseY(s) + groundRel(s, x), -s];
    for (let r = 0; r < rows; r++) {
      const sa = s0 + r * ROW, sb = sa + ROW;
      blendColor(sa + ROW / 2, "snow", snow);
      blendColor(sa + ROW / 2, "snowShade", shade);
      for (let c = 0; c < XS.length - 1; c++) {
        const xa = XS[c], xb = XS[c + 1];
        const A = vert(sa, xa), B = vert(sa, xb), Cv = vert(sb, xa), D = vert(sb, xb);
        const flip = (r + c) % 2 === 0;
        const tris = flip ? [[A, D, B], [A, Cv, D]] : [[A, Cv, B], [B, Cv, D]];
        for (const t of tris) {
          P.push(...t[0], ...t[1], ...t[2]);
          // shade by steepness of the bank + random facet sparkle
          const ax = Math.abs((xa + xb) / 2);
          const bankK = Math.min(1, Math.max(0, (ax - 12) / 26));
          const ny = this.normalY(t);
          let k = Math.min(1, (1 - ny) * 2.2) * 0.75 + bankK * 0.25;
          k = Math.min(1, Math.max(0, k + (rand() - 0.5) * 0.12));
          cc.copy(snow).lerp(shade, k);
          const j = 1 + (rand() - 0.5) * 0.035;
          for (let q = 0; q < 3; q++) Cc.push(cc.r * j, cc.g * j, cc.b * j);
        }
      }
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(Cc, 3));
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, M.mats.lambert);
    m.receiveShadow = true;
    this.scene.add(m);
    chunk.meshes.push(m);
  }
  normalY(t) {
    const ax = t[1][0] - t[0][0], ay = t[1][1] - t[0][1], az = t[1][2] - t[0][2];
    const bx = t[2][0] - t[0][0], by = t[2][1] - t[0][1], bz = t[2][2] - t[0][2];
    const nx = ay * bz - az * by, ny = az * bx - ax * bz, nz = ax * by - ay * bx;
    return Math.abs(ny) / Math.hypot(nx, ny, nz);
  }

  // world position of track point
  wp(s, x, up = 0) { return [centerX(s) + x, baseY(s) + groundRel(s, x) + up, -s]; }
  yaw(s) { return -Math.atan(centerDX(s)); }

  addStatic(geom, s, x, sc = 1, ry = null, sink = 0.1) {
    const [wx, wy, wz] = this.wp(s, x, -sink);
    this.cur.statics.push(M.placed(geom, wx, wy, wz, ry === null ? rand() * 6.28 : ry, sc));
  }
  addGlow(geom, s, x, sc = 1, ry = 0, sink = 0.1) {
    const [wx, wy, wz] = this.wp(s, x, -sink);
    this.cur.glows.push(M.placed(geom, wx, wy, wz, ry, sc));
  }

  treeGeom(bi) { return cached(`tree${bi}`, () => M.buildTree(PAL[bi].tree)); }

  decor(chunk) {
    const s0 = chunk.s0;
    const bi = biomeIndex(s0 + CHUNK / 2);
    const tree = this.treeGeom(bi);
    const n = bi === 1 ? 16 : 34;
    for (let k = 0; k < n; k++) {
      const side = k % 2 ? 1 : -1;
      const x = side * range(15.5, 44);
      const s = s0 + rand() * CHUNK;
      const sc = range(0.9, 1.6) * (Math.abs(x) > 30 ? 1.3 : 1);
      if (bi === 1 && chance(0.45)) this.addStatic(cached("crystal", M.buildCrystal), s, x, sc * 1.2);
      else if (chance(0.06)) this.addStatic(cached("dead", M.buildDeadTree), s, x, sc);
      else {
        this.addStatic(tree, s, x, sc);
        if (PAL[bi].lights > 0.6 && chance(0.35)) this.addGlow(cached(`lights${k % 5}`, () => M.buildTreeLights(k % 5)), s, x, sc, 0, 0.1);
      }
    }
    if (chance(0.5)) this.addStatic(cached("rockB", () => M.buildRock(true)), s0 + rand() * CHUNK, (chance(0.5) ? 1 : -1) * range(14, 20), range(1.2, 2.2));
    // lanterns line the run at dusk and at night
    if (PAL[bi].lights > 0.3) {
      for (let s = s0 + 12; s < s0 + CHUNK; s += 25) {
        for (const side of [-1, 1]) {
          const x = side * 13.6;
          this.addStatic(cached("lantern", M.buildLantern), s, x, 1, 0, 0.05);
          this.addGlow(cached("lanternG", M.buildLanternGlow), s, x, 1, 0, 0.05);
        }
      }
    }
  }

  // ---------------- patterns ----------------
  choosePattern(s0) {
    const d = Math.min(1, s0 / 6000);
    const bi = biomeIndex(s0 + CHUNK / 2);
    const afterRamp = this.lastPattern === "ramp" || this.lastPattern === "bigramp";
    if (afterRamp) return chance(0.5) ? "open" : "snowmen";
    const w = {
      scatter: 3.0 + d,
      ramp: 1.2,
      bigramp: d > 0.08 ? 0.6 : 0,
      slalom: 0.8,
      logs: 0.8,
      snowmen: 0.7,
      cabins: bi === 1 ? 0.15 : 0.6,
      boost: 0.55,
      crystals: bi === 1 ? 2.2 : 0,
      snowballs: d > 0.12 ? 0.55 + d * 0.5 : 0,
      yeti: d > 0.25 ? 0.4 + d * 0.4 : 0,
      forest: 0.8 + d * 0.8,
    };
    if (this.lastPattern && this.lastPattern !== "scatter") w[this.lastPattern] = 0;
    let total = 0;
    for (const k in w) total += w[k];
    let r = rand() * total;
    for (const k in w) { r -= w[k]; if (r <= 0) return k; }
    return "scatter";
  }

  free(s, x, rad, clearPath = 2.3) {
    if (s < this.clearUntil) return false;
    if (Math.abs(x - pathX(s)) < clearPath + rad) return false;
    if (Math.abs(x) > HALF_W + 0.5) return false;
    for (let i = this.objects.length - 1, n = 0; i >= 0 && n < 160; i--, n++) {
      const o = this.objects[i];
      if (Math.abs(o.s - s) < (o.rs || o.r) + rad + 0.6 && Math.abs(o.x - x) < o.r + rad + 0.6) return false;
    }
    return true;
  }

  obj(o) {
    o.alive = true;
    o.chunk = this.cur;
    this.cur.objects.push(o);
    this.objects.push(o);
    return o;
  }

  addTree(s, x) {
    const bi = biomeIndex(s);
    const sc = range(0.95, 1.3);
    this.addStatic(this.treeGeom(bi), s, x, sc);
    if (PAL[bi].lights > 0.6 && chance(0.5)) this.addGlow(cached(`lights${irange(0, 4)}`, () => M.buildTreeLights(irange(0, 4))), s, x, sc);
    this.obj({ kind: "tree", s, x, r: 0.75, h: 5.5 * sc, hard: true });
  }
  addRock(s, x, big) {
    this.addStatic(cached(big ? "rockB" : "rockS", () => M.buildRock(big)), s, x, 1);
    this.obj({ kind: big ? "rock" : "pebble", s, x, r: big ? 1.3 : 0.75, h: big ? 1.7 : 0.75, hard: true });
  }
  addSnowman(s, x) {
    const mesh = new THREE.Mesh(cached("snowman", M.buildSnowman), M.mats.lambert);
    mesh.castShadow = true;
    mesh.position.set(...this.wp(s, x, -0.05));
    mesh.rotation.y = this.yaw(s) + range(-0.5, 0.5);
    mesh.userData.sharedGeo = true;
    this.scene.add(mesh);
    this.obj({ kind: "snowman", s, x, r: 0.65, h: 2.4, hard: false, mesh });
  }

  p_open(s0, s1) {
    // a few soft scenery pieces off the line (none at the start, where the intro camera looks around)
    for (let k = 0; k < (s0 < 100 ? 0 : 2); k++) {
      const s = range(s0 + 5, s1 - 5), x = range(-HALF_W + 1, HALF_W - 1);
      if (this.free(s, x, 0.8, 4)) this.addTree(s, x);
    }
    this.coinRun(s0 + 4, s1 - 4);
  }

  p_scatter(s0, s1) {
    const d = Math.min(1, s0 / 6000);
    const count = Math.round(5 + d * 8);
    for (let k = 0; k < count * 3 && count > 0; k++) {
      const s = range(s0 + 2, s1 - 2), x = range(-HALF_W + 0.8, HALF_W - 0.8);
      const t = rand();
      const rad = t < 0.62 ? 0.75 : t < 0.85 ? 1.3 : 0.75;
      if (!this.free(s, x, rad)) continue;
      if (t < 0.62) this.addTree(s, x);
      else if (t < 0.85) this.addRock(s, x, true);
      else this.addRock(s, x, false);
      if (this.cur.objects.length >= count) break;
    }
    this.coinRun(s0 + 2, s1 - 2);
  }

  p_forest(s0, s1) {
    // dense trees with a narrow clear line (the coin trail)
    const d = Math.min(1, s0 / 6000);
    for (let s = s0 + 3; s < s1 - 2; s += range(3.2, 5.5) - d) {
      for (let k = 0; k < 3; k++) {
        const x = range(-HALF_W + 0.5, HALF_W - 0.5);
        if (this.free(s, x, 0.75, 2.6)) this.addTree(s, x);
      }
    }
    this.coinRun(s0 + 2, s1 - 2, 1.8);
  }

  p_crystals(s0, s1) {
    const d = Math.min(1, s0 / 6000);
    const count = 6 + Math.round(d * 6);
    let placed = 0;
    for (let k = 0; k < 40 && placed < count; k++) {
      const s = range(s0 + 2, s1 - 2), x = range(-HALF_W + 0.8, HALF_W - 0.8);
      if (!this.free(s, x, 1.0)) continue;
      this.addStatic(cached("crystal", M.buildCrystal), s, x, 1);
      this.obj({ kind: "crystal", s, x, r: 0.95, h: 3.5, hard: true });
      placed++;
    }
    // slippery ice patches, sometimes on the line itself
    for (let k = 0; k < 2; k++) {
      const s = range(s0 + 8, s1 - 8), x = k === 0 ? pathX(s) + range(-2, 2) : range(-9, 9);
      this.icePatch(s, x, range(2.5, 4), range(4, 7));
    }
    this.coinRun(s0 + 2, s1 - 2);
  }

  icePatch(s, x, rx, rs) {
    const P = [], Cc = [];
    const segs = 12;
    const c0 = new THREE.Color("#bff4ff"), c1 = new THREE.Color("#8fe3f7");
    const pt = (a, k) => {
      const wob = 1 + 0.18 * Math.sin(a * 3 + s);
      const xx = x + Math.cos(a) * rx * k * wob, ss = s + Math.sin(a) * rs * k * wob;
      return [centerX(ss) + xx, baseY(ss) + groundRel(ss, xx) + 0.06, -ss];
    };
    for (let i = 0; i < segs; i++) {
      const a0 = (i / segs) * Math.PI * 2, a1 = ((i + 1) / segs) * Math.PI * 2;
      const tris = [[pt(a0, 0), pt(a0, 0.6), pt(a1, 0.6)], [pt(a0, 0), pt(a1, 0.6), pt(a1, 0)], [pt(a0, 0.6), pt(a0, 1), pt(a1, 1)], [pt(a0, 0.6), pt(a1, 1), pt(a1, 0.6)]];
      tris.slice(0, 1).concat(tris.slice(2)).forEach((t, ti) => {
        P.push(...t[0], ...t[1], ...t[2]);
        const cc = ti === 0 ? c0 : c1;
        for (let q = 0; q < 3; q++) Cc.push(cc.r, cc.g, cc.b);
      });
    }
    const g = new THREE.BufferGeometry();
    g.setAttribute("position", new THREE.Float32BufferAttribute(P, 3));
    g.setAttribute("color", new THREE.Float32BufferAttribute(Cc, 3));
    g.computeVertexNormals();
    const m = new THREE.Mesh(g, cached("iceMat", () => new THREE.MeshLambertMaterial({ vertexColors: true, transparent: true, opacity: 0.8, emissive: 0x1a4a5a, side: THREE.DoubleSide })));
    m.receiveShadow = true;
    this.scene.add(m);
    this.cur.meshes.push(m);
    this.obj({ kind: "ice", s, x, r: rx, rs, h: 0, trigger: true });
  }

  p_logs(s0, s1) { this.logRow(s0 + 16); if (s0 > 400) this.logRow(s0 + 38); this.coinRun(s0 + 2, s1 - 2); }
  p_logs1(s0, s1) { this.logRow(s0 + 30, true); this.coinRun(s0 + 2, s1 - 2); }
  logRow(s, full) {
    // a fallen log across most of the run: jump it or find the small gap
    const gapX = full ? 99 : range(-9, 9);
    const segs = full ? [[-HALF_W - 1, HALF_W + 1]] : [[-HALF_W - 1, gapX - 1.8], [gapX + 1.8, HALF_W + 1]];
    for (const [a, b] of segs) {
      const len = b - a;
      if (len < 1.5) continue;
      const x = (a + b) / 2;
      const [wx, wy, wz] = this.wp(s, x, -0.05);
      const g = M.buildLog(len);
      // follow the bumps by tilting slightly
      const yl = groundRel(s, a), yr = groundRel(s, b);
      const mesh = new THREE.Mesh(g, M.mats.lambert);
      mesh.position.set(wx, baseY(s) + (yl + yr) / 2 - 0.08, wz);
      mesh.rotation.z = Math.atan2(yr - yl, len);
      mesh.castShadow = true;
      this.scene.add(mesh);
      this.cur.meshes.push(mesh);
      this.obj({ kind: "log", s, x, r: len / 2, rs: 0.4, h: 0.6, hard: true });
    }
    this.clearUntil = Math.max(this.clearUntil, 0);
  }

  p_snowmen(s0, s1) {
    for (let k = 0; k < 9; k++) {
      const s = range(s0 + 3, s1 - 3), x = range(-HALF_W + 1, HALF_W - 1);
      if (s >= this.clearUntil - 25 && this.free(Math.max(s, this.clearUntil), x, 0.65, 0.4)) this.addSnowman(Math.max(s, this.clearUntil), x);
    }
    this.coinRun(s0 + 2, s1 - 2);
  }

  p_slalom(s0, s1) {
    let red = chance(0.5);
    for (let s = s0 + 6; s < s1 - 3; s += 11) {
      const cx = pathX(s);
      const half = 2.3;
      for (const side of [-1, 1]) {
        const x = cx + side * half;
        const mesh = new THREE.Mesh(cached(red ? "gateR" : "gateB", () => M.buildGatePole(red ? "#ff3b47" : "#2f7dff")), M.mats.lambert);
        mesh.position.set(...this.wp(s, x, -0.05));
        mesh.rotation.y = this.yaw(s) + (side < 0 ? 0 : Math.PI);
        mesh.castShadow = true;
        mesh.userData.sharedGeo = true;
        this.scene.add(mesh);
        this.obj({ kind: "pole", s, x, r: 0.25, h: 2.3, hard: false, mesh });
      }
      this.obj({ kind: "gate", s, x: cx, r: half - 0.2, rs: 0.6, h: 0, trigger: true });
      red = !red;
    }
    // trees just outside the gates
    for (let k = 0; k < 4; k++) {
      const s = range(s0 + 3, s1 - 3), x = range(-HALF_W + 0.8, HALF_W - 0.8);
      if (this.free(s, x, 0.75, 4.5)) this.addTree(s, x);
    }
    this.coinRun(s0 + 2, s1 - 2, 2.2);
  }

  p_cabins(s0, s1) {
    for (let s = s0 + 8; s < s1 - 4; s += 18) {
      const px = pathX(s);
      for (const side of [-1, 1]) {
        const x = px + side * range(5.2, 7.5);
        if (Math.abs(x) > HALF_W + 2) continue;
        if (!this.free(s, x, 2.6, 2.5)) continue;
        const ry = this.yaw(s) + (side < 0 ? Math.PI / 2 : -Math.PI / 2);
        this.addStatic(cached("cabin", M.buildCabin), s, x, 1, ry, 0.2);
        this.addGlow(cached("cabinG", M.buildCabinGlow), s, x, 1, ry, 0.2);
        this.obj({ kind: "cabin", s, x, r: 2.2, rs: 2.7, h: 4.6, hard: true });
      }
    }
    this.coinRun(s0 + 2, s1 - 2);
  }

  p_boost(s0, s1) {
    for (let s = s0 + 10; s < s1 - 6; s += 18) {
      const x = pathX(s);
      const mesh = new THREE.Mesh(cached("boost", M.buildBoostPad), cached("boostMat", () => new THREE.MeshBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.95 })));
      mesh.position.set(...this.wp(s, x, 0.02));
      mesh.rotation.order = "YXZ";
      mesh.rotation.y = this.yaw(s);
      mesh.rotation.x = -Math.atan(GRADE) * 0.9;
      mesh.userData.sharedGeo = true;
      this.scene.add(mesh);
      this.obj({ kind: "boost", s: s - 1.2, x, r: 1.4, rs: 2.2, h: 0, trigger: true, mesh });
    }
    for (let k = 0; k < 5; k++) {
      const s = range(s0 + 3, s1 - 3), x = range(-HALF_W + 0.8, HALF_W - 0.8);
      if (this.free(s, x, 0.75, 3.5)) this.addTree(s, x);
    }
    this.coinRun(s0 + 2, s1 - 2);
  }

  p_ramp(s0, s1, big = false) {
    const s = s0 + 6;
    const x = Math.max(-8, Math.min(8, pathX(s + 4)));
    const w = big ? 5 : 4, len = big ? 9 : 7, h = big ? 3.2 : 2.1;
    this.makeRamp(s, x, w, len, h, big);
    // a few snowmen on the approach to the sides
    for (let k = 0; k < 2; k++) {
      const ss = range(s0 + 1, s0 + 5), xx = x + (k ? 1 : -1) * range(4, 7);
      if (Math.abs(xx) < HALF_W - 1) this.addSnowman(ss, xx);
    }
  }
  p_bigramp(s0, s1) { this.p_ramp(s0, s1, true); }

  makeRamp(s, x, w, len, h, big) {
    const g = M.buildRamp(w, len, h, GRADE);
    // shear the ramp along the winding centre line
    const pos = g.attributes.position;
    const c0 = centerX(s);
    for (let i = 0; i < pos.count; i++) {
      const z = pos.getZ(i);
      pos.setX(i, pos.getX(i) + centerX(s - z) - c0);
    }
    pos.needsUpdate = true;
    const g0 = groundRel(s, x);
    const mesh = new THREE.Mesh(g, M.mats.lambert);
    mesh.position.set(centerX(s) + x, baseY(s) + g0 - 0.05, -s);
    mesh.castShadow = true; mesh.receiveShadow = true;
    this.scene.add(mesh);
    this.cur.meshes.push(mesh);
    const o = this.obj({ kind: "ramp", s: s + len / 2, rampS: s, len, x, r: w / 2, rs: len / 2, w, h, g0, big, trigger: true });
    // coins along the predicted arc
    const v = targetSpeed(s);
    const vrel = v * (big ? 0.6 : 0.47) + 3;
    const G = 22;
    const T = (2 * vrel) / G * 1.25;
    const n = big ? 11 : 9;
    for (let k = 1; k <= n; k++) {
      const t = (k / (n + 1)) * T;
      const hh = h + vrel * t - 0.5 * G * t * t + GRADE * 0;
      const ss = s + len + v * t;
      // height above the baseline at ss: (ramp top relative baseline at launch) + arc - baseline drop is already in baseY
      const rel = g0 + hh;
      if (rel - groundRel(ss, x) < 0.5) continue;
      this.addCoin(ss, x, rel - groundRel(ss, x), k === Math.ceil(n / 2) ? "gem" : "coin");
    }
    const flight = v * 1.4 * T * 1.15;
    this.clearUntil = Math.max(this.clearUntil, s + len + flight + 22);
    return o;
  }

  p_snowballs(s0, s1) {
    for (let k = 0; k < 2; k++) {
      const s = s0 + 15 + k * 22;
      const side = chance(0.5) ? 1 : -1;
      const mesh = new THREE.Mesh(cached("snowball", M.buildSnowball), M.mats.lambert);
      mesh.castShadow = true;
      mesh.userData.sharedGeo = true;
      mesh.visible = true;
      this.scene.add(mesh);
      const o = this.obj({ kind: "snowball", s, x: side * 17, r: 1.35, h: 2.8, hard: true, mesh, dyn: true, dir: -side, speed: range(8, 11), state: 0, trigger: false });
      this.dynamic.push(o);
      this.placeDyn(o);
    }
    this.p_scatterLight(s0, s1);
  }

  p_yeti(s0, s1) {
    const s = s0 + 25;
    const side = chance(0.5) ? 1 : -1;
    const mesh = M.buildYeti();
    this.scene.add(mesh);
    const o = this.obj({ kind: "yeti", s, x: side * 16, r: 1.3, h: 4, hard: true, mesh, dyn: true, dir: -side, speed: range(7, 9), state: 0 });
    this.dynamic.push(o);
    this.placeDyn(o);
    this.p_scatterLight(s0, s1);
  }

  p_scatterLight(s0, s1) {
    for (let k = 0; k < 12; k++) {
      const s = range(s0 + 2, s1 - 2), x = range(-HALF_W + 0.8, HALF_W - 0.8);
      if (this.free(s, x, 0.75, 3)) this.addTree(s, x);
      if (this.cur.objects.filter((o) => o.kind === "tree").length > 4) break;
    }
    this.coinRun(s0 + 2, s1 - 2);
  }

  placeDyn(o) {
    const up = o.kind === "snowball" ? 1.3 : 0;
    o.mesh.position.set(...this.wp(o.s, o.x, up - (o.kind === "yeti" ? 0.1 : 0)));
    if (o.kind === "yeti") o.mesh.rotation.y = this.yaw(o.s) + (o.dir > 0 ? Math.PI / 2 : -Math.PI / 2);
  }

  maybePower(s0, s1) {
    if (s0 + CHUNK < this.nextPower) return;
    const s = Math.max(s0 + 5, Math.min(s1 - 5, this.nextPower));
    if (s < this.clearUntil - 60) return;
    const t = rand();
    const type = t < 0.32 ? "magnet" : t < 0.6 ? "shield" : t < 0.8 ? "x2" : "rocket";
    const x = pathX(s);
    const g = new THREE.Group();
    const icon = new THREE.Mesh(cached(`pw_${type}`, () => M.buildPowerIcon(type)), cached(`pwm_${type}`, () => new THREE.MeshBasicMaterial({ vertexColors: true })));
    icon.scale.setScalar(1.25);
    const bubble = new THREE.Mesh(cached("bubble", () => new THREE.IcosahedronGeometry(0.95, 2)), cached(`bub_${type}`, () => new THREE.MeshBasicMaterial({ color: POWER_COLORS[type], transparent: true, opacity: 0.28, depthWrite: false })));
    const ring = new THREE.Mesh(cached("ring", () => new THREE.TorusGeometry(1.05, 0.06, 6, 24)), cached(`ringm_${type}`, () => new THREE.MeshBasicMaterial({ color: POWER_COLORS[type] })));
    g.add(icon, bubble, ring);
    g.userData.icon = icon; g.userData.ring = ring;
    this.scene.add(g);
    const o = this.obj({ kind: "power", type, s, x, r: 1.3, rs: 1.3, h: 3, pickup: true, mesh: g, base: 1.4 });
    o.mesh.position.set(...this.wp(s, x, 1.4));
    this.nextPower = s + range(320, 480);
  }

  // ---------------- coins ----------------
  coinRun(sa, sb, spacing = 2.4) {
    // coins trace the safe line, in runs with gaps
    let s = sa;
    let on = this.coins.length % 2 === 0 || chance(0.6);
    while (s < sb) {
      const runLen = on ? range(10, 22) : range(4, 10);
      if (on) {
        for (let q = s; q < Math.min(sb, s + runLen); q += spacing) {
          if (q < this.clearUntil - 0.01 && this.inRampZone(q)) continue;
          this.addCoin(q, pathX(q), 0.9, chance(0.012) ? "gem" : "coin");
        }
      }
      s += runLen;
      on = !on;
    }
  }
  inRampZone(s) {
    for (let i = this.objects.length - 1; i >= 0; i--) {
      const o = this.objects[i];
      if (o.kind === "ramp" && s > o.rampS - 2 && s < this.clearUntil) return true;
      if (o.s < s - 120) break;
    }
    return false;
  }
  addCoin(s, x, h, kind = "coin") {
    const c = { s, x, h, kind, alive: true, chunk: this.cur, idx: -1, pull: 0, wx: 0, wy: 0, wz: 0 };
    const [wx, wy, wz] = this.wp(s, x, h);
    c.wx = wx; c.wy = wy; c.wz = wz;
    this.cur.coins.push(c);
    this.coins.push(c);
  }
  buildCoins(chunk) {
    const coins = chunk.coins.filter((c) => c.kind === "coin");
    const gems = chunk.coins.filter((c) => c.kind === "gem");
    if (coins.length) {
      const im = new THREE.InstancedMesh(M.coinGeom, M.mats.coin, coins.length);
      im.castShadow = true;
      im.userData.sharedGeo = true;
      coins.forEach((c, i) => { c.idx = i; c.im = im; });
      this.scene.add(im); chunk.meshes.push(im); chunk.coinMeshes.push({ im, list: coins });
    }
    if (gems.length) {
      const im = new THREE.InstancedMesh(M.gemGeom, M.mats.gem, gems.length);
      im.userData.sharedGeo = true;
      gems.forEach((c, i) => { c.idx = i; c.im = im; });
      this.scene.add(im); chunk.meshes.push(im); chunk.coinMeshes.push({ im, list: gems });
    }
  }

  // ---------------- animation ----------------
  animate(dt, s) {
    const t = this.time;
    const q = this._q, e = this._e, m = this._m, v = this._v, sc = this._s;
    for (const c of this.chunks.values()) {
      if (c.s0 > s + 140 || c.s0 + CHUNK < s - 30) {
        // still need an initial matrix for far chunks
        if (c.coinsInit) continue;
      }
      c.coinsInit = true;
      for (const { im, list } of c.coinMeshes) {
        for (let i = 0; i < list.length; i++) {
          const cn = list[i];
          if (!cn.alive) { sc.set(0, 0, 0); } else sc.set(1, 1, 1);
          e.set(0, t * 3 + cn.s * 0.15, 0);
          q.setFromEuler(e);
          v.set(cn.wx, cn.wy + Math.sin(t * 4 + cn.s) * 0.12, cn.wz);
          m.compose(v, q, sc);
          im.setMatrixAt(i, m);
        }
        im.instanceMatrix.needsUpdate = true;
      }
    }
    // powerups bob and spin
    for (let i = this.objects.length - 1; i >= 0; i--) {
      const o = this.objects[i];
      if (o.s < s - 20) break;
      if (o.kind === "power" && o.alive) {
        o.mesh.userData.icon.rotation.y = t * 2.5;
        o.mesh.userData.ring.rotation.set(t * 1.3, t * 0.9, 0);
        o.mesh.position.y = baseY(o.s) + groundRel(o.s, o.x) + o.base + Math.sin(t * 3) * 0.25;
      }
      if (o.kind === "boost" && o.mesh) o.mesh.material.opacity = 0.65 + 0.35 * Math.sin(t * 10);
    }
  }

  // moving hazards wake up as the rider approaches
  updateDynamic(dt, ps, onWake) {
    for (const o of this.dynamic) {
      if (!o.alive) continue;
      if (o.state === 0 && o.s - ps < (o.kind === "yeti" ? 62 : 75)) { o.state = 1; onWake && onWake(o); }
      if (o.state !== 1) continue;
      o.x += o.dir * o.speed * dt;
      if (Math.abs(o.x) > 19 && Math.sign(o.x) === o.dir) { o.state = 2; }
      if (o.kind === "snowball") {
        o.mesh.position.set(...this.wp(o.s, o.x, 1.3));
        o.mesh.rotation.z -= o.dir * o.speed * dt / 1.4;
      } else {
        o.mesh.position.set(...this.wp(o.s, o.x, -0.1 + Math.abs(Math.sin(this.time * 9)) * 0.35));
        const ud = o.mesh.userData, sw = Math.sin(this.time * 9);
        ud.armL.rotation.x = sw * 1.0; ud.armR.rotation.x = -sw * 1.0;
        ud.legL.rotation.x = -sw * 0.8; ud.legR.rotation.x = sw * 0.8;
        ud.armL.rotation.z = -0.4; ud.armR.rotation.z = 0.4;
      }
    }
  }

  // extra ground height from a ramp under (s,x), and the ramp itself
  rampAt(s, x) {
    for (let i = this.objects.length - 1; i >= 0; i--) {
      const o = this.objects[i];
      if (o.s < s - 30) break;
      if (o.kind !== "ramp") continue;
      const f = (s - o.rampS) / o.len;
      if (f < 0 || f > 1 || Math.abs(x - o.x) > o.w / 2) continue;
      // ramp surface is relative to its start height, laid on the slope
      const top = o.g0 + o.h * Math.pow(f, 1.5);
      return { ramp: o, f, top };
    }
    return null;
  }
}
