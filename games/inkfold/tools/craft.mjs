// Parts that many made things share: ropes, hoops, staves, wheels, planks with nails, woven baskets, worn cloth, dry leaves.
import { Kit, TAU, lerp, clamp, mixc, noise, rgb } from './kit.mjs';
const { sin, cos, PI, abs, max, min, hypot } = Math;

export const make = (seed, fn, o) => () => { const k = new Kit(seed); fn(k); return k.build({ grad: [0.9, 1.04], hide: 0.88, reach: 1, ...o }); };
export const mix = (a, b, t) => a.map((v, i) => lerp(v, b[i], t));
export const line = (a, b, n = 6, sag = 0) => Array.from({ length: n + 1 }, (_, i) => { const t = i / n, p = mix(a, b, t); p[1] -= sin(t * PI) * sag; return p; });
export const loop = (r, y = 0, n = 16, rz = r, x = 0, z = 0) => Array.from({ length: n + 1 }, (_, i) => { const a = (i / n) * TAU; return [x + sin(a) * r, y, z + cos(a) * rz]; });
export const rope = (k, P, r = 0.02, n = 5, hex) => k.mat(hex ?? 'rope', hex === undefined ? {} : { lay: 'straw' }).tube(P, r, { n, crease: 120 });
// A band of metal round something turned.
export const hoop = (k, r, y, h = 0.09, t = 0.03, n = 20, r2 = r) => k.lathe([[r - 0.03, y - h / 2], [r + t, y - h / 2], [r2 + t, y + h / 2], [r2 - 0.03, y + h / 2]], { n, crease: 40 });
export const nail = (k, x, y, z, r = 0.022, m = 'irond') => k.mat(m).ball(r, r, r * 0.7, { x, y, z, d: 1 });
// Colours that vary softly from place to place.
export const speckle = (c0, c1, f = 3, s = 0, w = 1) => (p) => mixc(c0, c1, 0.5 + noise(p[0] * f + 5, p[1] * f + 9, p[2] * f, s) * w);
export const age = (hex, dark = 0.3, foot = 0.25, seed = 1) => (p) => { const n = noise(p[0] * 2.3, p[1] * 2.3, p[2] * 2.3, seed) * 0.5 + noise(p[0] * 7, p[1] * 7, p[2] * 7, seed + 1) * 0.25; return rgb(hex).map((v) => v * (1 + n * 0.2 - clamp(1 - p[1] / foot) * dark)); };

// A vessel of staves. pts: [radius, height]; every joint between two staves is a dark groove.
export function staves(k, pts, n, hex, { groove = 0.965, dark = 0.6, lay = 'wood', tone = 0.1, open } = {}) {
  const P = [], C = [], F = [], N = n * 3, w = Array.from({ length: n }, () => 1 + k.q.s(tone)); for (const [r, y] of pts) for (let i = 0; i < n; i++) for (const [e, m, c] of [[0, groove, dark], [0.12, 1, 1], [0.88, 1, 1]]) { const a = ((i + e) / n) * TAU; P.push([sin(a) * r * m, y, cos(a) * r * m]); C.push(c * w[i]); }
  for (let j = 0; j < pts.length - 1; j++) for (let i = 0; i < N; i++) { const a = j * N + i, b = j * N + ((i + 1) % N); F.push([a, b, b + N, a + N]); } const at = new Map(P.map((p, i) => [p, C[i]])), base = rgb(hex);
  k.mat(hex, { lay }).grain(0, () => k.dye((p) => base.map((v) => v * (at.get(p) ?? 1)), () => k.emit(P, F, 34))); if (!open) { const [r, y] = pts[pts.length - 1]; k.mat(hex, { lay: 'plank', k: 0.86 }).grain(1, () => k.lathe([[r * 0.9, y - 0.05], [0, y - 0.05]], { n: 18 })); }
}
// A wheel that stands in the plane of y and z round 0, 0, 0; its hub lies along x.
export function wheel(k, r, { spokes = 8, w = 0.13, rim = 0.1, m = 'dark', tyre = 'irond', n = 24 } = {}) {
  k.at([0, 0, 0], [0, 0, PI / 2], () => { k.mat(m).lathe([[r - rim, -w / 2], [r, -w / 2], [r, w / 2], [r - rim, w / 2], [r - rim, -w / 2]], { n, crease: 40 }); k.mat(tyre).lathe([[r - 0.005, -w * 0.42], [r + 0.028, -w * 0.42], [r + 0.028, w * 0.42], [r - 0.005, w * 0.42]], { n, crease: 40 }); k.mat(m).lathe([[0, -w * 0.9], [r * 0.16, -w * 0.9], [r * 0.24, -w * 0.4], [r * 0.24, w * 0.4], [r * 0.16, w * 0.9], [0, w * 0.9]], { n: 12 }); k.mat(tyre); hoop(k, r * 0.22, 0, w * 0.4, 0.025, 12); });
  k.mat(m); for (let i = 0; i < spokes; i++) { const a = (i / spokes) * TAU; k.at([0, 0, 0], [a, 0, 0], () => k.box(w * 0.42, r - rim * 0.6, r * 0.12, { r: 0.012, top: 0.8 })); }
}
// Rows of withies wound round upright sticks. at(a) gives the outline; the rows go up from y0 to y1.
export function wicker(k, at, y0, y1, rows, { n = 28, r, hex = 0xb48a55, hex2 = 0x93693c, flare = () => 1 } = {}) {
  r ||= ((y1 - y0) / rows) * 0.62; for (let j = 0; j <= rows; j++) { const t = j / rows, y = lerp(y0, y1, t), f = flare(t), P = []; for (let i = 0; i <= n; i++) { const a = (i / n) * TAU, [x, z] = at(a), w = 1 + ((i + j) % 2 ? 0.022 : -0.022); P.push([x * f * w, y, z * f * w]); } k.mat(j % 2 ? hex : hex2, { lay: 'straw' }).tube(P, r, { n: 5, crease: 120, cap: 0 }); }
}
export const square = (h, p = 5) => (a) => { const s = sin(a), c = cos(a), e = (abs(s) ** p + abs(c) ** p) ** (-1 / p); return [s * e * h, c * e * h]; };
// Dry or green leaves lying on something: cards of leaves, turned as the ground under them.
export function litter(k, list, hex, size = 0.3) { list.forEach(([p, n], i) => { const l = hypot(...n) || 1, N = n.map((v) => v / l), a = k.q() * TAU, w = abs(N[1]) < 0.95 ? [N[2], 0, -N[0]] : [1, 0, 0], wl = hypot(...w), U0 = w.map((v) => v / wl), V0 = [N[1] * U0[2] - N[2] * U0[1], N[2] * U0[0] - N[0] * U0[2], N[0] * U0[1] - N[1] * U0[0]], z = size * (0.8 + k.q() * 0.45), U = U0.map((v, j) => (v * cos(a) + V0[j] * sin(a)) * z), V = U0.map((v, j) => (-v * sin(a) + V0[j] * cos(a)) * z); k.mat(hex[i % hex.length], { lay: 'leaves' }); k.card(['bunch_a', 'bunch_b', 'bunch_c'][(k.q() * 3) | 0], p, U, V, [N[0], N[1] + 0.4, N[2]], 0.86 + k.q() * 0.24); }); }
// A sheet of cloth from f(u, v), dyed by c(u, v, p), seen from both sides.
export function cloth(k, f, nu, nv, c, { t = 0.02, lay = 'cloth', crease = 120 } = {}) { const at = []; k.mat('cream', { lay }); const g = (u, v) => { const p = f(u, v); return p; }; void at; const P = [], F = [], K = []; for (const s of [1, -1]) { const b = P.length; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const u = i / nu, v = j / nv, e = 1e-3, p = g(u, v), du = g(min(1, u + e), v).map((q, m) => q - g(max(0, u - e), v)[m]), dv = g(u, min(1, v + e)).map((q, m) => q - g(u, max(0, v - e))[m]), n = [du[1] * dv[2] - du[2] * dv[1], du[2] * dv[0] - du[0] * dv[2], du[0] * dv[1] - du[1] * dv[0]], l = hypot(...n) || 1; P.push(p.map((q, m) => q + (n[m] / l) * s * t * 0.5)); K.push([u, v]); } for (let j = 0; j < nv; j++) for (let i = 0; i < nu; i++) { const a = b + j * (nu + 1) + i, q = [a, a + 1, a + nu + 2, a + nu + 1]; F.push(s > 0 ? q : q.reverse()); } } const map = new Map(P.map((p, i) => [p, K[i]])); k.dye((p) => { const [u, v] = map.get(p) || [0, 0]; return c(u, v, p); }, () => k.emit(P, F, crease)); }
export const dirt = (k, r, h, o = {}) => k.mat(o.hex ?? 0x7d5c40, { lay: 'dirt' }).ball(r, h, r * (o.sq ?? 0.92), { y: 0, floor: -0.02, d: 3, rough: 0.14, freq: 1.5, seed: o.seed ?? 1, x: o.x ?? 0, z: o.z ?? 0 });
export const pebble = (k, x, z, r, hex = 0x96918a, y = 0) => k.mat(hex, { lay: 'rock' }).at([x, y, z], [0.1, x * 3 + z, 0.12], () => k.stone(r, r * 0.72, r * 0.86, { y: r * 0.4, seed: Math.round(abs(x * 17 + z * 29)), cuts: 8, d: 2 }));
export { TAU, lerp, clamp, mixc, noise, rgb, Kit };
