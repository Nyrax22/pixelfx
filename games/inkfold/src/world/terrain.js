// Turns a built GameMap into meshes: layered paper tops, torn rims, stacked-sheet cliffs, water, stairs and decks.
import * as THREE from 'three';
import { clamp, noise2, rng, lerp } from '../core/math.js';
import { TILE, LH, SUB, CELL, WATER, VOID, PAGE_Y, WATER_Y, N_, E_, S_, W_, signed } from './map.js';
import { terrainMat, worldMat, depthMat } from '../gfx/materials.js';
import { U } from '../gfx/uniforms.js';
import * as S from '../gfx/shaders.js';

const CH = 32; // chunk size in world units

export class Buf { // growing vertex buffer for one material and chunk
  constructor(uv) { this.p = []; this.n = []; this.c = []; this.l = []; this.uv = uv ? [] : null; this.i = []; }
  v(x, y, z, nx, ny, nz, r, g, b, a, l, u, w) { this.p.push(x, y, z); this.n.push(nx, ny, nz); this.c.push(r, g, b, a); this.l.push(l); if (this.uv) this.uv.push(u, w); return this.p.length / 3 - 1; }
  geo() {
    const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(this.p, 3)); const n8 = new Int8Array(this.n.length); for (let i = 0; i < n8.length; i++) n8[i] = Math.round(this.n[i] * 127); g.setAttribute('normal', new THREE.BufferAttribute(n8, 3, true));
    const c8 = new Uint8Array(this.c.length); for (let i = 0; i < c8.length; i++) c8[i] = Math.round(clamp(this.c[i]) * 255); g.setAttribute('acol', new THREE.BufferAttribute(c8, 4, true)); g.setAttribute('alvl', new THREE.Float32BufferAttribute(this.l, 1)); if (this.uv) g.setAttribute('uv', new THREE.Float32BufferAttribute(this.uv, 2));
    g.setIndex(this.p.length / 3 > 65535 ? new THREE.Uint32BufferAttribute(this.i, 1) : new THREE.Uint16BufferAttribute(this.i, 1)); g.computeBoundingBox(); g.boundingBox.min.y = -2.2; g.boundingBox.max.y += 2.5; g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere()); return g;
  }
}
class Chunks { constructor(uv) { this.uv = uv; this.m = new Map(); } at(x, z) { const k = Math.floor(x / CH) + ',' + Math.floor(z / CH); let b = this.m.get(k); if (!b) this.m.set(k, (b = new Buf(this.uv))); return b; } build(mat, group, o = {}) { const out = []; for (const b of this.m.values()) { if (!b.i.length) continue; const m = new THREE.Mesh(b.geo(), mat); m.castShadow = !!o.cast; if (o.depth) m.customDepthMaterial = o.depth; m.renderOrder = o.order ?? 0; m.matrixAutoUpdate = false; group.add(m); out.push(m); } return out; } }

export class Terrain {
  constructor(map, theme) {
    this.map = map; this.theme = theme; this.group = new THREE.Group(); this.textures = []; this.mats = []; this.loops = [];
    this.makeMaps(); this.makeMaterials(); this.makeTops(); this.makeSides(); this.makeWater(); this.makeStairs(); this.makePage();
  }
  tex(data, w, h, linear = true) { const t = new THREE.DataTexture(data, w, h, THREE.RGBAFormat, THREE.UnsignedByteType); t.magFilter = t.minFilter = linear ? THREE.LinearFilter : THREE.NearestFilter; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.needsUpdate = true; this.textures.push(t); return t; }
  makeMaps() {
    const m = this.map, n = m.cw * m.ch, a = new Uint8Array(n * 4), b = new Uint8Array(n * 4), e = (v) => Math.round(clamp(v / 8 + 0.5) * 255);
    const ao = m.ao; for (const p of m.props) if (p.shade) { const r = p.shade; m.each(p.x / TILE - r, p.z / TILE - r, p.x / TILE + r, p.z / TILE + r, (k, x, z) => { const d = Math.hypot(x * TILE - p.x, z * TILE - p.z) / (r * TILE) * 1.4; ao[k] = Math.min(ao[k], d + 0.12); }); }
    for (let k = 0; k < n; k++) { a[k * 4] = e(m.pathF[k]); a[k * 4 + 1] = e(m.inkF[k]); a[k * 4 + 2] = Math.round(clamp(ao[k] / 1.5) * 255); a[k * 4 + 3] = e(m.stoneF[k]); b[k * 4] = Math.round(clamp(m.shore[k] / 4) * 255); b[k * 4 + 3] = 255; }
    if (m.pit) { const q = signed(m.pit, m.cw, m.ch); for (let k = 0; k < n; k++) b[k * 4 + 1] = Math.round(clamp(0.5 - q[k] / 8) * 255); }
    this.gmap = this.tex(a, m.cw, m.ch); this.gmap2 = this.tex(b, m.cw, m.ch); U.uMapSize.value.set(m.cw * CELL, m.ch * CELL, m.org, m.org);
    this.makeLightMap();
  }
  makeLightMap() {
    const m = this.map, w = m.cw >> 1, h = m.ch >> 1, acc = new Float32Array(w * h * 3), c = new THREE.Color(), step = CELL * 2;
    for (const L of m.lights) { c.set(L.color); const R = L.r, i0 = Math.max(0, Math.floor((L.x - R - m.org) / step)), i1 = Math.min(w - 1, Math.ceil((L.x + R - m.org) / step)), j0 = Math.max(0, Math.floor((L.z - R - m.org) / step)), j1 = Math.min(h - 1, Math.ceil((L.z + R - m.org) / step));
      for (let j = j0; j <= j1; j++) for (let i = i0; i <= i1; i++) { const x = m.org + (i + 0.5) * step, z = m.org + (j + 0.5) * step, d = Math.hypot(x - L.x, z - L.z); if (d >= R) continue; let vis = 1; if (m.dungeon) { const st = Math.ceil(d / 0.9); let hit = 0; for (let s = 1; s < st; s++) { const k = m.cellAt(L.x + ((x - L.x) * s) / st, L.z + ((z - L.z) * s) / st); if (k < 0 || m.solidC[k]) hit++; } vis = hit > 2 ? 0 : 1 - hit * 0.33; } const f = (1 - d / R) ** 1.6 * vis, o = (j * w + i) * 3; acc[o] += c.r * f; acc[o + 1] += c.g * f; acc[o + 2] += c.b * f; } }
    const d = new Uint8Array(w * h * 4); for (let k = 0; k < w * h; k++) { for (let q = 0; q < 3; q++) d[k * 4 + q] = Math.round(Math.sqrt(clamp(acc[k * 3 + q] / 3.4)) * 255); d[k * 4 + 3] = 255; } this.lmap = this.tex(d, w, h); U.uLightMap.value = this.lmap; U.uLightAmt.value = m.lights.length ? 1 : 0;
  }
  makeMaterials() {
    const t = this.theme, C = (h) => ({ value: new THREE.Color(h) }); const g = { uG1: C(t.g[0]), uG2: C(t.g[1]), uG3: C(t.g[2]) };
    this.gcol = g; this.mGround = terrainMat(S.GROUND_FRAG, { ...g, uP1: C(t.path[0]), uP2: C(t.path[1]), uP3: C(t.stone), uInk: C(t.ink ?? 0x1a1430), uPlank: { value: t.plank ? 1 : 0 }, uGroundMap: { value: this.gmap }, uGroundMap2: { value: this.gmap2 }, uPixPat: { value: pixelPattern() } });
    this.mRim = terrainMat(S.RIM_FRAG, { uRimA: C(t.rim[0]), uRimB: C(t.rim[1]) }, { defines: { FXVARY: 1 }, params: { side: THREE.DoubleSide, polygonOffset: true, polygonOffsetFactor: 0, polygonOffsetUnits: -2 } });
    this.mCliff = terrainMat(S.CLIFF_FRAG, { uC1: C(t.cliff[0]), uC2: C(t.cliff[1]), uC3: C(t.cliff[2]) });
    this.mWater = terrainMat(S.WATER_FRAG, { uGroundMap: { value: this.gmap }, uInk: C(t.ink ?? 0x1a1430), uGroundMap2: { value: this.gmap2 }, uW1: C(t.water[0]), uW2: C(t.water[1]), uW3: C(t.water[2]) });
    this.mStep = worldMat({ terrain: true }); this.dTerr = depthMat({ terrain: true, side: THREE.DoubleSide }); this.mats.push(this.mGround, this.mRim, this.mCliff, this.mWater, this.mStep, this.dTerr);
  }
  // Marching squares over each level's field. Whole tiles inside become one quad.
  makeTops() {
    const m = this.map, cw = m.cw, ch = m.ch, tops = new Chunks(), W = cw + 1; const vf = new Float32Array(W * (ch + 1));
    const ph = (i, j) => { const k = m.cellAt(m.org + i * CELL, m.org + j * CELL); return k; };
    for (let L = 0; L <= m.maxLv; L++) {
      const F = m.F[L], up = m.F[L + 1]; vf.fill(0); for (let j = 1; j < ch; j++) for (let i = 1; i < cw; i++) { const k = j * cw + i; vf[j * W + i] = (F[k] + F[k - 1] + F[k - cw] + F[k - cw - 1]) / 4; }
      const y = L * LH, next = new Map(), pos = new Map(); void ph;
      for (let tj = 0; tj < ch / SUB; tj++) for (let ti = 0; ti < cw / SUB; ti++) {
        const i0 = ti * SUB, j0 = tj * SUB; let mn = 1, mx = 0, umn = up ? 1 : 0; for (let j = 0; j <= SUB; j++) for (let i = 0; i <= SUB; i++) { const v = vf[(j0 + j) * W + i0 + i]; if (v < mn) mn = v; if (v > mx) mx = v; } if (mx <= 0.5) continue;
        if (up) for (let j = -1; j <= SUB; j++) for (let i = -1; i <= SUB; i++) { const jj = clamp(j0 + j, 0, ch - 1), ii = clamp(i0 + i, 0, cw - 1); umn = Math.min(umn, up[jj * cw + ii]); }
        const hidden = umn > 0.6; const cx = m.org + (i0 + SUB / 2) * CELL, cz = m.org + (j0 + SUB / 2) * CELL, b = tops.at(cx, cz);
        if (mn > 0.5) { if (hidden) continue; const x0 = m.org + i0 * CELL, z0 = m.org + j0 * CELL, a = b.v(x0, y, z0, 0, 1, 0, 0, 0, 0, 0, L); b.v(x0 + TILE, y, z0, 0, 1, 0, 0, 0, 0, 0, L); b.v(x0 + TILE, y, z0 + TILE, 0, 1, 0, 0, 0, 0, 0, L); b.v(x0, y, z0 + TILE, 0, 1, 0, 0, 0, 0, 0, L); b.i.push(a, a + 2, a + 1, a, a + 3, a + 2); continue; }
        const cache = new Map(); const vert = (key, x, z) => { let id = cache.get(key); if (id === undefined) { id = b.v(m.org + x * CELL, y, m.org + z * CELL, 0, 1, 0, 0, 0, 0, 0, L); cache.set(key, id); } return id; };
        for (let j = j0; j < j0 + SUB; j++) for (let i = i0; i < i0 + SUB; i++) {
          const c = [[i, j], [i + 1, j], [i + 1, j + 1], [i, j + 1]], v = c.map(([a, e]) => vf[e * W + a]); if (v[0] <= 0.5 && v[1] <= 0.5 && v[2] <= 0.5 && v[3] <= 0.5) continue; const pts = [];
          for (let q = 0; q < 4; q++) { const p = c[q], r = c[(q + 1) & 3], va = v[q], vb = v[(q + 1) & 3]; if (va > 0.5) pts.push(['v' + p[0] + ',' + p[1], p[0], p[1], 0]); if (va > 0.5 !== vb > 0.5) { const t = clamp((0.5 - va) / (vb - va), 0.02, 0.98); const lo = p[0] < r[0] || p[1] < r[1] ? p : r, hz = p[1] === r[1]; pts.push([(hz ? 'h' : 'w') + lo[0] + ',' + lo[1], p[0] + (r[0] - p[0]) * t, p[1] + (r[1] - p[1]) * t, va > 0.5 ? 1 : 2]); } }
          const ids = pts.map((p) => vert(p[0], p[1], p[2])); for (let q = 1; q < ids.length - 1; q++) b.i.push(ids[0], ids[q + 1], ids[q]);
          for (let q = 0; q < pts.length; q++) { const p = pts[q], r = pts[(q + 1) % pts.length]; if (p[3] === 1 && r[3] === 2) { next.set(p[0], r[0]); pos.set(p[0], [m.org + p[1] * CELL, m.org + p[2] * CELL]); pos.set(r[0], [m.org + r[1] * CELL, m.org + r[2] * CELL]); } }
        }
      }
      while (next.size) { const s = next.keys().next().value; let k = s; const loop = []; do { loop.push(pos.get(k)); const q = next.get(k); next.delete(k); k = q; } while (k !== undefined && k !== s && next.has(k)); if (loop.length > 3) this.loops.push({ L, pts: simplify(loop, 0.035) }); }
    }
    this.tops = tops.build(this.mGround, this.group, { cast: true, depth: this.dTerr });
  }
  makeSides() {
    const m = this.map, rim = new Chunks(true), cl = new Chunks();
    for (const { L, pts } of this.loops) {
      const n = pts.length, N = [], len = [0]; for (let i = 0; i < n; i++) { const a = pts[(i + n - 1) % n], b = pts[(i + 1) % n]; const dx = b[0] - a[0], dz = b[1] - a[1], l = Math.hypot(dx, dz) || 1; N.push([dz / l, -dx / l]); const c = pts[(i + 1) % n]; len.push(len[i] + Math.hypot(c[0] - pts[i][0], c[1] - pts[i][1])); }
      const flip = this.outSign(pts, N, L); if (flip < 0) for (const q of N) { q[0] = -q[0]; q[1] = -q[1]; }
      const y1 = L * LH, y0 = L === 0 ? PAGE_Y : (L - 1) * LH, sh = L === 0 ? 2 : 4, wob = m.soft > 1 ? 0.13 : 0.05, out = m.soft > 1 ? 0.085 : 0.05;
      const off = (i, k) => (k >= sh ? 0 : (sh - 1 - k) * out + (k === sh - 1 ? 0 : noise2(pts[i][0] * 0.7 + k * 9.1, pts[i][1] * 0.7, 40 + k) * wob));
      for (let i = 0; i < n; i++) {
        const j = (i + 1) % n, A = pts[i], B = pts[j], na = N[i], nb = N[j], mx = (A[0] + B[0]) / 2, mz = (A[1] + B[1]) / 2, order = flip > 0;
        { const b = rim.at(mx, mz), ro = 0.05, ri = -0.3, y = y1 + 0.012, l = L + 0.4; const p = (P, q, o, u, v) => b.v(P[0] + q[0] * o, y, P[1] + q[1] * o, 0, 1, 0, 0, 0, 0, 0, l, u, v); const a0 = p(A, na, ro, len[i], 0), a1 = p(A, na, ri, len[i], 1), b0 = p(B, nb, ro, len[i + 1], 0), b1 = p(B, nb, ri, len[i + 1], 1); if (order) b.i.push(a0, b0, a1, b0, b1, a1); else b.i.push(a0, a1, b0, b0, a1, b1); }
        if (na[1] < -0.72 && nb[1] < -0.72) continue; const b = cl.at(mx, mz);
        for (let k = 0; k < sh; k++) {
          const ya = lerp(y0, y1, k / sh), yb = lerp(y0, y1, (k + 1) / sh), oa = off(i, k), ob = off(j, k), t0 = k / sh, t1 = (k + 1) / sh, g = k / 127.5 + (L & 1) / 127.5;
          const v = (P, q, o, y, t, lip, up) => b.v(P[0] + q[0] * o, y, P[1] + q[1] * o, up ? 0 : q[0], up ? 1 : 0.05, up ? 0 : q[1], t, g, lip, 0, L);
          const a0 = v(A, na, oa, ya, t0, 0), a1 = v(A, na, oa, yb, t1, 0), b0 = v(B, nb, ob, ya, t0, 0), b1 = v(B, nb, ob, yb, t1, 0); if (order) b.i.push(a0, a1, b0, b0, a1, b1); else b.i.push(a0, b0, a1, b0, b1, a1);
          if (k < sh - 1) { const oa2 = off(i, k + 1) - 0.02, ob2 = off(j, k + 1) - 0.02, c0 = v(A, na, oa, yb, t1, 1, 1), c1 = v(A, na, Math.min(oa, oa2), yb, t1, 0, 1), d0 = v(B, nb, ob, yb, t1, 1, 1), d1 = v(B, nb, Math.min(ob, ob2), yb, t1, 0, 1); if (order) b.i.push(c0, c1, d0, d0, c1, d1); else b.i.push(c0, d0, c1, d0, d1, c1); }
        }
      }
    }
    this.rims = rim.build(this.mRim, this.group, { order: 1 }); this.cliffs = cl.build(this.mCliff, this.group, { cast: true, depth: this.dTerr });
  }
  outSign(pts, N, L) { const F = this.map.F[L]; let s = 0; for (let i = 0; i < pts.length; i += Math.max(1, pts.length >> 4)) { const a = this.map.sample(F, pts[i][0] + N[i][0] * 0.5, pts[i][1] + N[i][1] * 0.5), b = this.map.sample(F, pts[i][0] - N[i][0] * 0.5, pts[i][1] - N[i][1] * 0.5); s += a < b ? 1 : -1; } return s >= 0 ? 1 : -1; }
  makeWater() {
    const m = this.map, cw = m.cw, wet = new Uint8Array(cw * m.ch); let any = false; for (let k = 0; k < wet.length; k++) if (m.lv[k] === WATER) { any = true; const x = k % cw, z = (k / cw) | 0; for (let j = -3; j <= 3; j++) for (let i = -3; i <= 3; i++) { const q = (z + j) * cw + x + i; if (m.lv[q] !== VOID) wet[q] = 1; } }
    if (!any) return; const ck = new Chunks(), y = WATER_Y, U2 = (x, z) => ck.at(x, z);
    for (let j = 0; j < m.ch; j++) { let s = -1; for (let i = 0; i <= cw; i++) { const on = i < cw && wet[j * cw + i], brk = i % 16 === 0; if (s >= 0 && (!on || brk)) { const x0 = m.org + s * CELL, x1 = m.org + i * CELL, z0 = m.org + j * CELL, b = U2(x0 + 0.1, z0 + 0.1), a = b.v(x0, y, z0, 0, 1, 0, 0, 0, 0, 0, -1); b.v(x1, y, z0, 0, 1, 0, 0, 0, 0, 0, -1); b.v(x1, y, z0 + CELL, 0, 1, 0, 0, 0, 0, 0, -1); b.v(x0, y, z0 + CELL, 0, 1, 0, 0, 0, 0, 0, -1); b.i.push(a, a + 2, a + 1, a, a + 3, a + 2); s = -1; } if (on && s < 0) s = i; } }
    for (let j = 0; j < m.ch - 1; j++) for (let i = 1; i < cw - 1; i++) { const k = j * cw + i; if (!wet[k]) continue; const x0 = m.org + i * CELL, z0 = m.org + j * CELL; const side = (ax, az, bx, bz, nx, nz) => { const b = U2(x0 + 0.1, z0 + 0.1), a = b.v(ax, y, az, nx, 0, nz, 0, 0, 0, 0, -1); b.v(bx, y, bz, nx, 0, nz, 0, 0, 0, 0, -1); b.v(bx, PAGE_Y, bz, nx, 0, nz, 0, 0, 0, 0, -1); b.v(ax, PAGE_Y, az, nx, 0, nz, 0, 0, 0, 0, -1); b.i.push(a, a + 2, a + 1, a, a + 3, a + 2); }; if (m.lv[k + cw] === VOID) side(x0, z0 + CELL, x0 + CELL, z0 + CELL, 0, 1); if (m.lv[k + 1] === VOID) side(x0 + CELL, z0 + CELL, x0 + CELL, z0, 1, 0); if (m.lv[k - 1] === VOID) side(x0, z0, x0, z0 + CELL, -1, 0); }
    this.water = ck.build(this.mWater, this.group);
  }
  makeStairs() { const ck = new Chunks(); buildStairs(this.map, this.theme, ck); this.steps = ck.build(this.mStep, this.group, { cast: true, depth: this.dTerr }); }
  makePage() {
    const m = this.map, t = this.theme, mg = 16, x0 = -mg, z0 = -mg * 0.8, w = m.ww + mg * 2, h = m.wh + mg * 1.6; const b = new Buf(), y = PAGE_Y - 0.01, big = 90, n = 12; const X0 = x0 - big, Z0 = z0 - big, WW = w + big * 2, HH = h + big * 2;
    for (let j = 0; j <= n; j++) for (let i = 0; i <= n; i++) b.v(X0 + (WW * i) / n, y, Z0 + (HH * j) / n, 0, 1, 0, 0, 0, 0, 0, -2); for (let j = 0; j < n; j++) for (let i = 0; i < n; i++) { const a = j * (n + 1) + i; b.i.push(a, a + n + 1, a + 1, a + 1, a + n + 1, a + n + 2); }
    this.pageTex = pageTexture(m, x0, z0, w, h); this.textures.push(this.pageTex); const C = (c) => ({ value: new THREE.Color(c) });
    this.mPage = terrainMat(S.PAGE_FRAG, { uPage: { value: this.pageTex }, uPageRect: { value: new THREE.Vector4(x0, z0, w, h) }, uPageCol: C(t.page ?? 0xe9dcc0), uDesk: C(t.desk ?? 0x5a3b2a), uGroundMap: { value: this.gmap }, uGroundMap2: { value: this.gmap2 }, uInk: C(t.ink ?? 0x1a1430), uPit: C(t.water[1]) }); this.mats.push(this.mPage); this.page = new THREE.Mesh(b.geo(), this.mPage); this.page.matrixAutoUpdate = false; this.group.add(this.page);
  }
  setFlat(on) { for (const c of this.cliffs) c.visible = !on; }
  dispose() { this.group.traverse((o) => o.geometry?.dispose()); for (const t of this.textures) t.dispose(); for (const m of this.mats) m.dispose(); }
}

// Stairs are stacked slabs, decks are planks. They flatten with the ground.
export function buildStairs(m, t, ck) {
  const col = new THREE.Color(), r = rng(m.seed + 77);
  const box = (x0, x1, y0, y1, z0, z1, hex, L, dark = 1, sides = 'swe') => {
    col.set(hex).convertLinearToSRGB(); const b = ck.at((x0 + x1) / 2, (z0 + z1) / 2), q = (P, n, f) => { const c = [col.r * f, col.g * f, col.b * f], a = b.v(...P[0], ...n, ...c, 0, L); b.v(...P[1], ...n, ...c, 0, L); b.v(...P[2], ...n, ...c, 0, L); b.v(...P[3], ...n, ...c, 0, L); b.i.push(a, a + 2, a + 1, a, a + 3, a + 2); };
    q([[x0, y1, z0], [x1, y1, z0], [x1, y1, z1], [x0, y1, z1]], [0, 1, 0], dark); if (sides.includes('s')) q([[x0, y1, z1], [x1, y1, z1], [x1, y0, z1], [x0, y0, z1]], [0, 0, 1], dark * 0.9); if (sides.includes('e')) q([[x1, y1, z1], [x1, y1, z0], [x1, y0, z0], [x1, y0, z1]], [1, 0, 0], dark * 0.86); if (sides.includes('w')) q([[x0, y1, z0], [x0, y1, z1], [x0, y0, z1], [x0, y0, z0]], [-1, 0, 0], dark * 0.86);
  };
  const stepCol = m.dungeon ? t.stone : t.step ?? t.path[1], edge = t.rim[0];
  for (const p of m.ramps) {
    const x0 = p.x * TILE, x1 = (p.x + p.w) * TILE, z0 = p.z * TILE, z1 = (p.z + p.h) * TILE, ns = p.dir === N_ || p.dir === S_, len = ns ? z1 - z0 : x1 - x0, steps = Math.max(5, Math.round(len / 0.62)), yb = p.from * LH;
    for (let s = 0; s < steps; s++) { const a = s / steps, b = (s + 1) / steps, y = yb + ((s + 1) / steps) * LH, f = 0.9 + 0.2 * (s & 1) + r() * 0.05, L = p.from + a + 0.05, over = s === steps - 1 ? 0.8 : 0; const A = [x0 + 0.06, x1 - 0.06, z0, z1]; if (p.dir === N_) { A[3] = z1 - a * len; A[2] = z1 - b * len - over; } else if (p.dir === S_) { A[2] = z0 + a * len; A[3] = z0 + b * len + over; } else if (p.dir === E_) { A[0] = x0 + a * len; A[1] = x0 + b * len + over; A[2] = z0 + 0.06; A[3] = z1 - 0.06; } else { A[1] = x1 - a * len; A[0] = x1 - b * len - over; A[2] = z0 + 0.06; A[3] = z1 - 0.06; }
      box(A[0], A[1], yb, y, A[2], A[3], stepCol, L, f); const lip = 0.09; if (p.dir === N_) box(A[0], A[1], y - 0.1, y + 0.012, A[3] - lip, A[3] + 0.02, edge, L + 0.01, 1); else if (p.dir === S_) box(A[0], A[1], y - 0.1, y + 0.012, A[2] - 0.02, A[2] + lip, edge, L + 0.01, 1); else if (p.dir === E_) box(A[0] - 0.02, A[0] + lip, y - 0.1, y + 0.012, A[2], A[3], edge, L + 0.01, 1); else box(A[1] - lip, A[1] + 0.02, y - 0.1, y + 0.012, A[2], A[3], edge, L + 0.01, 0.92); }
    const slab = (x, z) => { // a sloped rail on each side
      const wd = 0.4, y0 = yb + 0.34, y1 = yb + LH + 0.3, up = p.dir === N_ || p.dir === W_; const pt = (u, v, y) => (ns ? [x + v * wd, y, z0 + u * len] : [x0 + u * len, y, z + v * wd]); const h0 = up ? y1 : y0, h1 = up ? y0 : y1, lA = p.from + (up ? 1 : 0.1), lB = p.from + (up ? 0.1 : 1);
      const face = (P, n, hex, f, ls) => { col.set(hex).convertLinearToSRGB(); const b = ck.at(x, z), i0 = P.map((q, i) => b.v(...q, ...n, col.r * f, col.g * f, col.b * f, 0, ls[i]))[0]; const e = new THREE.Vector3(...P[1]).sub(new THREE.Vector3(...P[0])).cross(new THREE.Vector3(...P[2]).sub(new THREE.Vector3(...P[0]))); if (e.dot(new THREE.Vector3(...n)) > 0) b.i.push(i0, i0 + 1, i0 + 2, i0, i0 + 2, i0 + 3); else b.i.push(i0, i0 + 2, i0 + 1, i0, i0 + 3, i0 + 2); };
      const c1 = m.dungeon ? t.stone : t.cliff[1], c2 = t.rim[1]; face([pt(0, 0, h0), pt(0, 1, h0), pt(1, 1, h1), pt(1, 0, h1)], [0, 1, 0], c2, 0.95, [lA + 0.03, lA + 0.03, lB + 0.03, lB + 0.03]); for (const v of [0, 1]) face([pt(0, v, h0), pt(1, v, h1), pt(1, v, yb), pt(0, v, yb)], ns ? [v ? 1 : -1, 0, 0] : [0, 0, v ? 1 : -1], c1, 0.92, [lA, lB, lB, lA]); const e = up ? 1 : 0, hh = up ? h1 : h0; face([pt(e, 0, hh), pt(e, 1, hh), pt(e, 1, yb), pt(e, 0, yb)], ns ? [0, 0, up ? 1 : -1] : [up ? 1 : -1, 0, 0], c1, 0.85, [lB, lB, lB, lB]); };
    if (ns) { slab(x0 - 0.4, z0); slab(x1, z0); } else { slab(x0, z0 - 0.4); slab(x0, z1); }
  }
  const wood = [0xb98a5a, 0xa97a4c, 0xc4976a, 0x9c6f45]; for (const d of m.decks) { const x0 = d.x * TILE - 0.35, x1 = (d.x + d.w) * TILE + 0.35, z0 = d.z * TILE - 0.35, z1 = (d.z + d.h) * TILE + 0.35, alongX = d.w >= d.h, y = d.lv * LH + 0.1, L = d.lv + 0.6; const nP = Math.round((alongX ? x1 - x0 : z1 - z0) / 0.56);
    for (let i = 0; i < nP; i++) { const u = i / nP, v = (i + 0.92) / nP, j = r.range(-0.12, 0.12), k = r.range(-0.12, 0.12), dy = r.range(-0.03, 0.03), c = wood[i % 4]; if (alongX) box(lerp(x0, x1, u), lerp(x0, x1, v), y - 0.18, y + dy, z0 + 0.4 + j, z1 - 0.4 + k, c, L + (i & 1) * 0.02, 1); else box(x0 + 0.4 + j, x1 - 0.4 + k, y - 0.18, y + dy, lerp(z0, z1, u), lerp(z0, z1, v), c, L + (i & 1) * 0.02, 1); }
    for (const s of [0, 1]) { if (alongX) { const z = s ? z1 - 0.52 : z0 + 0.38; box(x0, x1, y - 0.3, y + 0.1, z, z + 0.16, 0x7d5534, L + 0.1, 1); for (let q = 0; q <= 1; q++) { const x = q ? x1 - 0.3 : x0 + 0.1; m.props.push({ name: '_post', x: x + 0.1, z: z + 0.08, r: 0, s: 1, y: y - 0.1 }); } } else { const x = s ? x1 - 0.52 : x0 + 0.38; box(x, x + 0.16, y - 0.3, y + 0.1, z0, z1, 0x7d5534, L + 0.1, 1); for (let q = 0; q <= 1; q++) { const z = q ? z1 - 0.3 : z0 + 0.1; m.props.push({ name: '_post', x: x + 0.08, z: z + 0.1, r: 0, s: 1, y: y - 0.1 }); } } } }
}

// Ramer-Douglas-Peucker for closed loops, keeping segments short enough to bend with the fold ripple.
export function simplify(p, tol) {
  const n = p.length; if (n < 8) return p; let far = 0, fd = 0; for (let i = 1; i < n; i++) { const d = (p[i][0] - p[0][0]) ** 2 + (p[i][1] - p[0][1]) ** 2; if (d > fd) { fd = d; far = i; } } const q = [...p, p[0]], keep = new Uint8Array(n + 1); keep[0] = keep[far] = keep[n] = 1; const st = [[0, far], [far, n]];
  while (st.length) { const [a, b] = st.pop(); let m = 0, mi = -1; const ax = q[a][0], az = q[a][1], dx = q[b][0] - ax, dz = q[b][1] - az, l = Math.hypot(dx, dz) || 1; for (let i = a + 1; i < b; i++) { const d = Math.abs((q[i][0] - ax) * dz - (q[i][1] - az) * dx) / l; if (d > m) { m = d; mi = i; } } if (m > tol || (l > 2.4 && b - a > 3)) { if (mi < 0) mi = (a + b) >> 1; keep[mi] = 1; st.push([a, mi], [mi, b]); } }
  const o = []; for (let i = 0; i < n; i++) if (keep[i]) o.push(p[i]); return o;
}

let pixTex = null;
export function pixelPattern() {
  if (pixTex) return pixTex; const n = 128, d = new Uint8Array(n * n * 4), r = rng(911); const set = (x, y, c, v) => { d[(((y + n) % n) * n + ((x + n) % n)) * 4 + c] = v; };
  for (let k = 0; k < 170; k++) { const x = r.int(0, n), y = r.int(0, n), light = r() < 0.5 ? 255 : 0; const kind = r.int(0, 3); const put = (dx, dy, l = light) => { set(x + dx, y + dy, 3, 255); set(x + dx, y + dy, 0, l); }; if (kind === 0) { put(0, 0); put(-1, -1); put(1, -1); } else if (kind === 1) { put(0, 0); put(1, 0); } else if (kind === 2) { put(0, 0, 0); put(-1, -1, 255); put(0, -1, 255); put(1, -1, 255); put(-1, 0, 0); put(1, 0, 0); } else put(0, 0); }
  for (let k = 0; k < 240; k++) { const x = r.int(0, n), y = r.int(0, n); set(x, y, 2, 255); if (r() < 0.5) set(x + 1, y, 2, 255); }
  pixTex = new THREE.DataTexture(d, n, n, THREE.RGBAFormat); pixTex.magFilter = pixTex.minFilter = THREE.NearestFilter; pixTex.needsUpdate = true; return pixTex;
}

const LOREM = ['Once, before the ink was dry, the world had hills. A child asked how high the sky was and the book answered by growing.', 'Paper remembers every fold. Press it flat and it sleeps; lift one corner and the mountains stand up again.', 'They say the Flat King was drawn too low on the first page, so that everyone who read him looked down.', 'A bookmark keeps a place, a promise, and once in a while a life.', 'Between two pages there is a seam. In the seam there is a village. In the village somebody is always awake.'];
function pageTexture(m, x0, z0, w, h) {
  const c = document.createElement('canvas'); const k = Math.min(10, 1536 / Math.max(w, h)); c.width = Math.round(w * k); c.height = Math.round(h * k); const g = c.getContext('2d'); g.fillStyle = '#000'; g.fillRect(0, 0, c.width, c.height); g.scale(k, k); g.translate(-x0, -z0);
  g.fillStyle = '#fff'; g.strokeStyle = '#fff'; const r = rng(m.seed + 5); g.textBaseline = 'alphabetic';
  const text = (tx, tz, tw, lines, sz) => { g.font = `${sz}px Georgia, 'Times New Roman', serif`; const words = LOREM.join(' ').split(' '); let i = r.int(0, words.length - 1), ln = 0, s = ''; while (ln < lines) { const q = words[i++ % words.length]; const t = s ? s + ' ' + q : q; if (g.measureText(t).width > tw) { g.fillText(s, tx, tz + ln * sz * 1.5); s = q; ln++; } else s = t; } };
  const sz = 1.25; for (let z = z0 + 5; z < z0 + 10; z += 0) { text(x0 + 6, z, w / 2 - 10, 5, sz); text(x0 + w / 2 + 5, z, w / 2 - 11, 5, sz); break; } text(x0 + 6, z0 + h - 9, w / 2 - 10, 4, sz); text(x0 + w / 2 + 5, z0 + h - 9, w / 2 - 11, 4, sz);
  const rows = Math.floor((h - 26) / (sz * 1.5)); text(x0 + 3, z0 + 14, 10, rows, sz * 0.9); text(x0 + w - 13, z0 + 14, 10, rows, sz * 0.9);
  g.lineWidth = 0.14; g.globalAlpha = 0.8; g.strokeRect(-1.6, -1.6, m.ww + 3.2, m.wh + 3.2); g.setLineDash([0.9, 0.7]); g.strokeRect(-2.3, -2.3, m.ww + 4.6, m.wh + 4.6); g.setLineDash([]);
  g.globalAlpha = 0.5; for (let i = 0; i < 26; i++) { const a = r(), x = lerp(x0, x0 + w, r()), z = r.chance(0.5) ? z0 + r() * 14 : z0 + h - r() * 14, s = 0.2 + a * a * 1.1; g.beginPath(); g.arc(x, z, s, 0, 7); g.fill(); for (let q = 0; q < 5; q++) { const t = r() * 6.28, d = s * (1.2 + r() * 1.4); g.beginPath(); g.arc(x + Math.cos(t) * d, z + Math.sin(t) * d, s * 0.18 * r(), 0, 7); g.fill(); } }
  const t = new THREE.CanvasTexture(c); t.flipY = false; t.generateMipmaps = true; t.minFilter = THREE.LinearMipmapLinearFilter; t.anisotropy = 4; return t;
}
void signed;
