// Living things: a skeleton, round shapes hung on its bones that melt into one skin, paint laid on by place, and hard parts
// (eyes, claws, horns, feathers) from the workshop of kit.mjs that ride on single bones. Goes into assets/made.bin with its bones.
import { MeshoptSimplifier as MS } from 'meshoptimizer';
import { Kit, noise, rgb, mixc, clamp, lerp, TAU } from './kit.mjs';
import { LAY, grain } from '../src/gfx/surface.js';
import { occlusion } from './ao.mjs';
await MS.ready;
export { noise, rgb, mixc, clamp, lerp, TAU };

const { abs, min, max, hypot, sqrt, round, ceil, floor, exp, sign } = Math; export const MAXB = 23; // as many as the heroes have, so that all of them share one shader
const sub = (a, b) => [a[0] - b[0], a[1] - b[1], a[2] - b[2]], add = (a, b, k = 1) => [a[0] + b[0] * k, a[1] + b[1] * k, a[2] + b[2] * k], norm = (a) => { const l = hypot(...a) || 1; return a.map((v) => v / l); };
const turn = ([a, b, c]) => { const ca = Math.cos(a), sa = Math.sin(a), cb = Math.cos(b), sb = Math.sin(b), cc = Math.cos(c), sc = Math.sin(c); return [cb * cc + sb * sa * sc, ca * sc, -sb * cc + cb * sa * sc, -cb * sc + sb * sa * cc, ca * cc, sb * sc + cb * sa * cc, sb * ca, -sa, cb * ca]; }; // columns of a turn round z, x and y
export const smooth = (a, b, x) => { const t = clamp((x - a) / (b - a)); return t * t * (3 - 2 * t); };

export class Beast extends Kit {
  constructor(seed = 1) { super(seed); this.B = []; this.id = {}; this.G = {}; this.grp = 'skin'; this.own = null; this.bw = []; this.tag = []; this.part = ''; this.dir = []; this.soft = 0.06; }
  bone(n, p, x, y, z) { this.id[n] = this.B.length; this.B.push([n, p ? this.id[p] : -1, x, y, z]); if (p && this.id[p] === undefined) throw new Error('no bone ' + p); if (this.B.length > MAXB) throw new Error('too many bones'); return this; }
  // A place that is no bone: the tip of a thin leg.
  spot(n, x, y, z) { (this.spots ||= []).push([n, -2, x, y, z]); return this; }
  at_(n) { const b = this.B[this.id[n]]; if (!b) throw new Error('no bone ' + n); return b.slice(2); }
  // Left and right: fn(side 1 or -1, letter for the bones).
  both(fn) { fn(1, 'l'); fn(-1, 'r'); return this; }

  /* ---------- soft shapes ---------- */
  group(n, fn) { const o = this.grp; this.grp = n; fn(this); this.grp = o; return this; }
  shape(s) { const g = (this.G[this.grp] ||= []); s.b = this.id[s.bone]; if (s.b === undefined) throw new Error('no bone ' + s.bone); g.push(s); return this; }
  // An egg. k: how far it melts into its neighbours. rot: turns it.
  egg(bone, c, r, { k = 0.12, rot, cut, d } = {}) { const R = Array.isArray(r) ? r : [r, r, r]; return this.shape({ bone, t: 0, c, r: R, m: rot ? turn(rot) : null, k, cut, o: c, R: max(...R), ax: d ?? (R[2] >= R[1] && R[2] >= R[0] ? 2 : R[1] >= R[0] ? 0 : 1) }); }
  // A limb from a to b, ra and rb thick at its ends. w: wider or flatter from side to side.
  limb(bone, a, b, ra, rb = ra, { k = 0.08, cut, w = 1, d } = {}) { const v = sub(b, a), l2 = v[0] ** 2 + v[1] ** 2 + v[2] ** 2, rr = ra - rb, a2 = l2 - rr * rr, A = v.map(abs); return this.shape({ bone, t: 1, a, v, ra, rb, l2, rr, a2, il: 1 / l2, k, cut, w, o: a.map((q, i) => q + v[i] / 2), R: sqrt(l2) / 2 + max(ra, rb) * max(1, w), ax: d ?? (A[2] >= A[1] && A[2] >= A[0] ? 2 : A[1] >= A[0] ? 0 : 1) }); }
  // Several limbs in a row: places with a thickness each. bones: one for each piece, or one for all.
  chain(bones, pts, o = {}) { for (let i = 0; i < pts.length - 1; i++) this.limb(Array.isArray(bones) ? bones[min(i, bones.length - 1)] : bones, pts[i].slice(0, 3), pts[i + 1].slice(0, 3), pts[i][3], pts[i + 1][3], o); return this; }
  // A tuft of hair or feathers: thick where it grows, thin where it ends.
  tuft(bone, a, v, r, o = {}) { return this.limb(bone, a, add(a, v), r, r * 0.14, { k: r * 0.9, ...o }); }
  one(s, x, y, z) {
    if (s.t === 0) { let a = x - s.c[0], b = y - s.c[1], c = z - s.c[2]; const m = s.m; if (m) { const p = a * m[0] + b * m[1] + c * m[2], q = a * m[3] + b * m[4] + c * m[5]; c = a * m[6] + b * m[7] + c * m[8]; a = p; b = q; } const [rx, ry, rz] = s.r, k0 = sqrt((a / rx) ** 2 + (b / ry) ** 2 + (c / rz) ** 2), k1 = sqrt((a / (rx * rx)) ** 2 + (b / (ry * ry)) ** 2 + (c / (rz * rz)) ** 2); return k1 < 1e-9 ? -min(rx, ry, rz) : (k0 * (k0 - 1)) / k1; }
    const { a, v, ra, rb, l2, rr, a2, il } = s, px = (x - a[0]) / s.w + (v[0] * (1 - 1 / s.w) * ((y - a[1]) * v[1] + (z - a[2]) * v[2])) / (v[1] * v[1] + v[2] * v[2] || 1), py = y - a[1], pz = z - a[2], Y = px * v[0] + py * v[1] + pz * v[2], Z = Y - l2, X = (px * l2 - v[0] * Y) ** 2 + (py * l2 - v[1] * Y) ** 2 + (pz * l2 - v[2] * Y) ** 2, y2 = Y * Y * l2, z2 = Z * Z * l2, kk = sign(rr) * rr * rr * X; if (a2 <= 0) return ra >= rb ? hypot(px, py, pz) - ra : hypot(px - v[0], py - v[1], pz - v[2]) - rb; if (sign(Z) * a2 * z2 > kk) return sqrt(X + z2) * il - rb; if (sign(Y) * a2 * y2 < kk) return sqrt(X + y2) * il - ra; return (sqrt(X * a2 * il) + Y * rr) * il - ra;
  }
  // How far a place is from the skin; below zero it lies inside.
  dist(x, y, z, g = 'skin') {
    let d = 9; for (const s of this.G[g]) { const far = hypot(x - s.o[0], y - s.o[1], z - s.o[2]) - s.R; if (s.cut) { if (far > s.k + 0.05 && -far < d) continue; const e = -this.one(s, x, y, z), h = max(s.k - abs(d - e), 0) / s.k; d = max(d, e) + h * h * s.k * 0.25; continue; } if (far > d + s.k) continue; const e = this.one(s, x, y, z), h = max(s.k - abs(d - e), 0) / s.k; d = min(d, e) - h * h * s.k * 0.25; } return d;
  }
  dir_(x, y, z, g) { const e = 0.004, a = this.dist(x + e, y - e, z - e, g), b = this.dist(x - e, y - e, z + e, g), c = this.dist(x - e, y + e, z - e, g), d = this.dist(x + e, y + e, z + e, g); return norm([a - b - c + d, -a - b + c + d, -a + b - c + d]); }
  // Walks from p along d until it meets the skin: gives the place and its direction. Good for eyes and spines.
  meet(p, d, g = 'skin') { const v = norm(d); let q = [...p]; for (let i = 0; i < 90; i++) { const s = this.dist(...q, g); if (s < 0.002) break; q = add(q, v, max(0.003, s * 0.7)); } return { p: q, n: this.dir_(...q, g) }; }

  // Everything made inside fn belongs to one bone. name: what a coat may colour anew.
  on(bone, name, fn) { if (typeof name === 'function') { fn = name; name = ''; } const o = this.own, q = this.part; this.own = typeof bone === 'function' ? bone : this.id[bone]; this.part = name; if (this.own === undefined) throw new Error('no bone ' + bone); fn(this); this.own = o; this.part = q; return this; }
  mark_(n) { for (let i = n; i < this.p.length; i++) { const o = this.own ?? 0; this.bw[i] = typeof o === 'function' ? o(this.p[i]) : [[o, 1]]; this.tag[i] = this.part; } }
  emit(...a) { const n = this.p.length; super.emit(...a); this.mark_(n); return this; }
  card(...a) { const n = this.p.length; super.card(...a); this.mark_(n); return this; }
  // Shares of the bones at a place: the nearest one and those it hangs together with.
  share(x, y, z, g) { const D = new Map(); for (const s of this.G[g]) { if (s.cut) continue; const d = this.one(s, x, y, z); if (!(D.get(s.b) <= d)) D.set(s.b, d); } let b = -1, bd = 1e9; for (const [i, d] of D) if (d < bd) { bd = d; b = i; } const near = (i) => i === b || this.B[i][1] === b || this.B[b][1] === i, l = []; for (const [i, d] of D) { if (!near(i)) continue; const w = exp(-(d - bd) / this.soft); if (w > 0.03) l.push([i, w]); } l.sort((p, q) => q[1] - p[1]); l.length = min(4, l.length); const t = l.reduce((s, q) => s + q[1], 0); return l.map(([i, w]) => [i, w / t]); }

  // Turns the shapes of a group into a skin. coat(p, n, bone) -> [r, g, b] or [r, g, b, 'surface']. tris: how many faces it may have.
  skin(coat, { g = 'skin', cell = 0.04, tris = 1800, lay = 'fur', keep = 0.35, name = g } = {}) {
    const S = this.G[g]; if (!S) throw new Error('no shapes in ' + g); const lo = [1e9, 1e9, 1e9], hi = [-1e9, -1e9, -1e9]; for (const s of S) { if (s.cut) continue; for (let c = 0; c < 3; c++) { lo[c] = min(lo[c], s.o[c] - s.R); hi[c] = max(hi[c], s.o[c] + s.R); } } const f = (x, y, z) => this.dist(x, y, z, g), M = nets(f, lo.map((v) => v - cell * 2), hi.map((v) => v + cell * 2), cell), n = M.P.length / 3; if (!n) throw new Error('empty skin ' + g);
    for (let i = 0; i < n; i++) { let p = [M.P[i * 3], M.P[i * 3 + 1], M.P[i * 3 + 2]]; for (let k = 0; k < 3; k++) { const d = f(...p); p = add(p, this.dir_(...p, g), -clamp(d, -cell * 0.5, cell * 0.5)); } M.P.set(p, i * 3); } const A = new Float32Array(n * 6), at = (i) => [M.P[i * 3], M.P[i * 3 + 1], M.P[i * 3 + 2]], L = LAY[lay];
    for (let i = 0; i < n; i++) { const p = at(i), d = this.dir_(...p, g), c = coat(p, d, this.B[this.share(...p, g)[0][0]][0]); A.set([c[0] / 255, c[1] / 255, c[2] / 255, d[0], d[1], d[2]], i * 6); }
    const [idx] = MS.simplifyWithAttributes(M.I, M.P, 3, A, 6, [keep, keep, keep, 0.06, 0.06, 0.06], null, min(M.I.length, tris * 3), 0.06, ['Regularize']), map = new Map(), base = this.p.length; let last = '';
    for (const i of idx) { if (map.has(i)) continue; map.set(i, this.p.length); const p = at(i), d = this.dir_(...p, g), w = this.share(...p, g); this.p.push(p); this.n.push(d); this.k.push(0); this.bw[this.p.length - 1] = w; this.tag[this.p.length - 1] = '*' + name; this.c.push([0, 0, 0, 0]); void last; }
    const nb = (i) => { const p = this.p[i]; let b = null, bd = 1e9; for (const s of S) { if (s.cut) continue; const d = this.one(s, ...p); if (d < bd) { bd = d; b = s; } } return b; };
    for (let t = 0; t < idx.length; t += 3) { const T = [map.get(idx[t]), map.get(idx[t + 1]), map.get(idx[t + 2])]; this.i.push(T); this.dir[this.l.length] = nb(T[0]).ax; this.l.push(L); } (this.coats ||= {})[name] = coat; void base; return this;
  }

  // looks: { '': {}, ice: { skin: coat, eye: 0x88ccff } }: the same body in other colours. Returns a model for each of them.
  done(looks = { '': {} }, { ground = true, hide = 0.9, reach = 0.7, rays = 40, grad = [1, 1] } = {}) {
    const pos = this.p.flat(), nor = this.n.flat(), idx = this.i.flat(), G = grain(pos, idx, this.l), o = { pos: [], nor: [], jnt: [], wgt: [], idx: [], lay: [] }, map = new Map(), from = [], lo = pos.reduce((a, v, i) => (i % 3 === 1 ? min(a, v) : a), 1e9), hi = pos.reduce((a, v, i) => (i % 3 === 1 ? max(a, v) : a), -1e9); for (let t = 0; t < G.length; t++) if (this.dir[t] !== undefined) G[t] = (G[t] & 31) | (this.dir[t] << 5);
    const lays = []; for (let t = 0; t < idx.length / 3; t++) for (let k = 0; k < 3; k++) { const i = idx[t * 3 + k], key = i * 256 + G[t]; let j = map.get(key); if (j === undefined) { j = from.length; map.set(key, j); from.push(i); o.pos.push(...this.p[i]); o.nor.push(...this.n[i]); const w = this.bw[i], J = [0, 0, 0, 0], W = [0, 0, 0, 0]; let sum = 0; w.forEach(([b, v], q) => { J[q] = b; W[q] = round(v * 255); sum += W[q]; }); W[0] += 255 - sum; o.jnt.push(...J); o.wgt.push(...W); lays.push(G[t]); } o.idx.push(j); }
    const A = occlusion(o.pos, o.nor, o.idx, { ground: ground ? min(0, lo) : null, reach, rays, keep: (t) => (lays[o.idx[t * 3]] & 31) < 20 }), rig = [...this.B, ...(this.spots || [])].map(([n, p, x, y, z]) => [n, p, +x.toFixed(3), +y.toFixed(3), +z.toFixed(3)]), out = {}, eyes = []; let run = null; // where its eyes are, for the stone ones
    this.p.forEach((p, i) => { const on = this.tag[i] === 'iris' || this.tag[i] === 'eye'; if (!on) { run = null; return; } if (!run) eyes.push((run = [])); run.push(p); }); const eye = eyes.slice(0, 8).map((L) => { const c = [0, 1, 2].map((k) => L.reduce((s, p) => s + p[k], 0) / L.length), r = L.reduce((m, p) => max(m, hypot(p[0] - c[0], p[1] - c[1], p[2] - c[2])), 0); return [...c, r].map((v) => +v.toFixed(3)); });
    for (const [name, q] of Object.entries(looks)) { const col = [], lay = []; from.forEach((i, j) => { const tag = this.tag[i], p = this.p[i]; let c, L = lays[j]; if (tag[0] === '*') { const r = (q[tag.slice(1)] || this.coats[tag.slice(1)])(p, this.n[i], this.B[this.bw[i][0][0]][0]); c = [r[0], r[1], r[2], r[4] || 0]; if (r[3]) L = (L & 224) | LAY[r[3]]; } else { c = this.c[i]; if (q[tag] !== undefined) { const w = q[tag]; c = typeof w === 'function' ? w(p, this.n[i], c) : [...rgb(w), c[3]]; } } const g = c[3] > 140 ? 1 : lerp(grad[0], grad[1], (p[1] - lo) / (hi - lo || 1)); col.push(...c.slice(0, 3).map((v) => round(clamp(v * g, 0, 255))), c[3] || 0); lay.push(L, (L & 31) >= 20 ? 0 : round(clamp(A[j] * hide) * 255), this.k[i]); }); out[name] = { ...o, col, lay, extra: eye.length ? { rig, eye } : { rig } }; } return out;
  }
}

// The surface where f is zero, as a net of even squares.
function nets(f, lo, hi, h) {
  const N = [0, 1, 2].map((i) => ceil((hi[i] - lo[i]) / h) + 1), [nx, ny, nz] = N, V = new Float32Array(nx * ny * nz).fill(1e3), Q = 4, id = (x, y, z) => (z * ny + y) * nx + x;
  for (let z = 0; z < nz; z += Q) for (let y = 0; y < ny; y += Q) for (let x = 0; x < nx; x += Q) { const c = f(lo[0] + (x + Q / 2) * h, lo[1] + (y + Q / 2) * h, lo[2] + (z + Q / 2) * h), full = abs(c) < h * Q * 1.35; for (let c2 = z; c2 < min(nz, z + Q); c2++) for (let b = y; b < min(ny, y + Q); b++) for (let a = x; a < min(nx, x + Q); a++) V[id(a, b, c2)] = full ? f(lo[0] + a * h, lo[1] + b * h, lo[2] + c2 * h) : c; }
  const P = [], I = [], at = new Int32Array(nx * ny * nz).fill(-1), E = [[0, 1], [2, 3], [4, 5], [6, 7], [0, 2], [1, 3], [4, 6], [5, 7], [0, 4], [1, 5], [2, 6], [3, 7]];
  for (let z = 0; z < nz - 1; z++) for (let y = 0; y < ny - 1; y++) for (let x = 0; x < nx - 1; x++) { const v = [0, 1, 2, 3, 4, 5, 6, 7].map((i) => V[id(x + (i & 1), y + ((i >> 1) & 1), z + (i >> 2))]); let m = 0; for (let i = 0; i < 8; i++) if (v[i] < 0) m |= 1 << i; if (!m || m === 255) continue; let a = 0, b = 0, c = 0, n = 0; for (const [i, j] of E) { if (v[i] < 0 === v[j] < 0) continue; const t = v[i] / (v[i] - v[j]); a += (i & 1) + ((j & 1) - (i & 1)) * t; b += ((i >> 1) & 1) + (((j >> 1) & 1) - ((i >> 1) & 1)) * t; c += (i >> 2) + ((j >> 2) - (i >> 2)) * t; n++; } at[id(x, y, z)] = P.length / 3; P.push(lo[0] + (x + a / n) * h, lo[1] + (y + b / n) * h, lo[2] + (z + c / n) * h); }
  const quad = (a, b, c, d, flip) => { if (a < 0 || b < 0 || c < 0 || d < 0) return; if (flip) I.push(a, c, b, a, d, c); else I.push(a, b, c, a, c, d); };
  for (let z = 1; z < nz - 1; z++) for (let y = 1; y < ny - 1; y++) for (let x = 1; x < nx - 1; x++) { const s = V[id(x, y, z)] < 0; if (s !== V[id(x + 1, y, z)] < 0) quad(at[id(x, y - 1, z - 1)], at[id(x, y, z - 1)], at[id(x, y, z)], at[id(x, y - 1, z)], !s); if (s !== V[id(x, y + 1, z)] < 0) quad(at[id(x - 1, y, z - 1)], at[id(x - 1, y, z)], at[id(x, y, z)], at[id(x, y, z - 1)], !s); if (s !== V[id(x, y, z + 1)] < 0) quad(at[id(x - 1, y - 1, z)], at[id(x, y - 1, z)], at[id(x, y, z)], at[id(x - 1, y, z)], !s); }
  void floor; return { P: new Float32Array(P), I: new Uint32Array(I) };
}
// Colours by place: takes [value, colour] pairs and runs from one to the next.
export const ramp = (x, ...s) => { if (x <= s[0][0]) return rgb(s[0][1]); for (let i = 1; i < s.length; i++) if (x < s[i][0]) return mixc(s[i - 1][1], s[i][1], smooth(s[i - 1][0], s[i][0], x)); return rgb(s[s.length - 1][1]); };
export const blend = (a, b, k) => { const t = clamp(k); return [0, 1, 2].map((i) => a[i] + (b[i] - a[i]) * t); };
export const mottle = (p, f, s = 0) => noise(p[0] * f, p[1] * f, p[2] * f, s);
