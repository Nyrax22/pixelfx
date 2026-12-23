// Models for what is carried and what is put up at home: bags to wear, the spot one can always come back to.
import { Facets } from '../gfx/proc.js';
import { rng, TAU } from '../core/math.js';
import { lump, ring, disc } from './models.js';

const C = Math.cos, S = Math.sin;
// A box with its upper edges cut off, so that cloth and leather look soft.
export function soft(f, x, y, z, w, h, d, c = 0.12, k = 1) { f.box(x, y + c * 0.7, z, w, h - c * 1.7, d, k); const a = w / 2, b = d / 2, i = a - c, j = b - c, t = y + h, m = t - c; const P = (u, v, o) => [x + u, o, z + v]; for (const [p, q, r, s, g] of [[P(-a, b, m), P(a, b, m), P(i, j, t), P(-i, j, t), 1.08], [P(a, -b, m), P(-a, -b, m), P(-i, -j, t), P(i, -j, t), 0.96], [P(a, b, m), P(a, -b, m), P(i, -j, t), P(i, j, t), 1], [P(-a, -b, m), P(-a, b, m), P(-i, j, t), P(-i, -j, t), 1]]) f.quad(p, q, r, s, k * g); f.quad(P(-i, j, t), P(i, j, t), P(i, -j, t), P(-i, -j, t), k * 1.12); const e = y + c * 0.7; for (const [p, q, r, s] of [[P(-i, j, y), P(i, j, y), P(a, b, e), P(-a, b, e)], [P(i, -j, y), P(-i, -j, y), P(-a, -b, e), P(a, -b, e)], [P(i, j, y), P(i, -j, y), P(a, -b, e), P(a, b, e)], [P(-i, -j, y), P(-i, j, y), P(-a, b, e), P(-a, -b, e)]]) f.quad(p, q, r, s, k * 0.78); return f; }
// A thick five-pointed star, folded so that every point has a ridge.
export function star3(f, x, y, z, r, d = 0.16, inner = 0.46) { for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU, b = ((i + 1) / 10) * TAU, p = i & 1 ? r * inner : r, q = i & 1 ? r : r * inner, A = [x + S(a) * p, y + C(a) * p, z], B = [x + S(b) * q, y + C(b) * q, z], k = i & 1 ? 0.86 : 1.1; f.tri([x, y, z + d], B, A, k).tri([x, y, z - d], A, B, k); } return f; }
// A strap: a flat band along points.
export function band(f, pts, w, th = 0.03, k = 1) { for (let i = 0; i < pts.length - 1; i++) { const [a, b] = [pts[i], pts[i + 1]], h = w / 2; f.quad([a[0] - h, a[1], a[2] + th], [a[0] + h, a[1], a[2] + th], [b[0] + h, b[1], b[2] + th], [b[0] - h, b[1], b[2] + th], k).quad([a[0] + h, a[1], a[2] - th], [a[0] - h, a[1], a[2] - th], [b[0] - h, b[1], b[2] - th], [b[0] + h, b[1], b[2] - th], k * 0.85); for (const s of [-1, 1]) f.quad([a[0] + h * s, a[1], a[2] + th * s], [a[0] + h * s, a[1], a[2] - th * s], [b[0] + h * s, b[1], b[2] - th * s], [b[0] + h * s, b[1], b[2] + th * s], k * 0.9); } return f; }

/* ---------- bags, each larger and finer than the one before ---------- */
function bag1() { // a cloth bundle with a knot, on a string
  const f = new Facets(), q = rng(5); f.color(0xd9b27c); lump(f, q, 0, 0.42, 0, 0.56, 0.46, 0.42, 1, 0.12, 0); f.color(0xc79a5e); ring(f, 0.74, 0.9, 0.27, 0.19, 9, 1.05); f.color(0xf2dcb0); for (let i = 0; i < 9; i++) { const a = (i / 9) * TAU, b = ((i + 1) / 9) * TAU, r = 0.34; f.sheet([C(a) * 0.17, 0.88, S(a) * 0.17], [C(b) * 0.17, 0.88, S(b) * 0.17], [C((a + b) / 2) * r, 1.12, S((a + b) / 2) * r], 1.05, 0.9); }
  f.color(0x8a4a2e); ring(f, 0.86, 0.93, 0.21, 0.21, 9, 1.1); f.color(0xc8543a).quad([-0.2, 0.28, 0.44], [0.16, 0.24, 0.45], [0.18, 0.56, 0.42], [-0.17, 0.58, 0.41], 1.05); f.color(0xffe9b8).box(-0.02, 0.4, 0.44, 0.2, 0.035, 0.02).box(-0.02, 0.33, 0.445, 0.035, 0.18, 0.02); return f.geo();
}
function bag2() { // a leather satchel with a flap and a buckle
  const f = new Facets(); f.color(0x8f5230); soft(f, 0, 0, 0, 1.12, 0.82, 0.42, 0.09); f.color(0xab6a3c); soft(f, 0, 0.34, 0.06, 1.18, 0.52, 0.46, 0.1, 1.05); f.color(0x7a4326).box(0, 0.32, 0.27, 1.18, 0.06, 0.06); f.color(0x6a3a20); band(f, [[-0.3, 0.12, 0.23], [-0.3, 0.5, 0.3], [-0.3, 0.84, 0.24]], 0.12); band(f, [[0.3, 0.12, 0.23], [0.3, 0.5, 0.3], [0.3, 0.84, 0.24]], 0.12);
  f.color(0xf5c244).box(-0.3, 0.3, 0.33, 0.18, 0.13, 0.05).box(0.3, 0.3, 0.33, 0.18, 0.13, 0.05); f.color(0x6a3a20); band(f, [[-0.52, 0.7, -0.04], [-0.44, 1.08, -0.04], [-0.2, 1.28, -0.04], [0.2, 1.28, -0.04], [0.44, 1.08, -0.04], [0.52, 0.7, -0.04]].map((p) => p), 0.1, 0.05, 1.05); return f.geo();
}
function bag3() { // a climber's pack with a blanket rolled up on top
  const f = new Facets(); f.color(0x3f6f8f); soft(f, 0, 0, 0, 0.98, 1.06, 0.56, 0.12); f.color(0x5b93b4); soft(f, 0, 0.62, 0.05, 1.04, 0.5, 0.62, 0.12, 1.05); f.color(0x4d83a4); soft(f, 0, 0.1, 0.34, 0.62, 0.42, 0.24, 0.07, 1.04); for (const s of [-1, 1]) { f.color(0x35607d); soft(f, s * 0.56, 0.08, 0, 0.2, 0.44, 0.36, 0.05, 1); } f.color(0x7a4a2a); for (const s of [-1, 1]) band(f, [[s * 0.28, 0.06, 0.3], [s * 0.28, 0.6, 0.38], [s * 0.28, 1.0, 0.35], [s * 0.28, 1.14, 0.1]], 0.1, 0.03, 1.1); f.color(0xc3ccd6).box(-0.28, 0.6, 0.4, 0.16, 0.12, 0.05).box(0.28, 0.6, 0.4, 0.16, 0.12, 0.05);
  const n = 9, y = 1.3, r = 0.2; for (let i = 0; i < n; i++) { const a = (i / n) * TAU, b = ((i + 1) / n) * TAU; f.color(i & 1 ? 0xe9d3a0 : 0xdcc088); f.quad([-0.58, y + S(b) * r, C(b) * r], [0.58, y + S(b) * r, C(b) * r], [0.58, y + S(a) * r, C(a) * r], [-0.58, y + S(a) * r, C(a) * r], 0.86 + 0.2 * S(a)); f.color(0xc8543a); f.tri([0.585, y, 0], [0.585, y + S(a) * r, C(a) * r], [0.585, y + S(b) * r, C(b) * r]).tri([-0.585, y, 0], [-0.585, y + S(b) * r, C(b) * r], [-0.585, y + S(a) * r, C(a) * r]); } f.color(0x7a4a2a).box(-0.3, 1.08, 0, 0.09, 0.44, 0.44).box(0.3, 1.08, 0, 0.09, 0.44, 0.44); return f.geo();
}
function bag4() { // the star pack: night blue, gold edges, a star that shines
  const f = new Facets(); f.color(0x4a3a9a); soft(f, 0, 0, 0, 1.06, 1.12, 0.6, 0.13); f.color(0x6a56cc); soft(f, 0, 0.6, 0.06, 1.14, 0.62, 0.66, 0.14, 1.06); f.color(0xffcf4a); f.box(0, 0.58, 0.36, 1.16, 0.07, 0.07).box(0, 0.02, 0.02, 1.02, 0.08, 0.6); for (const s of [-1, 1]) f.box(s * 0.5, 0.06, 0.29, 0.07, 0.54, 0.05); f.color(0x3a2c80); for (const s of [-1, 1]) soft(f, s * 0.62, 0.1, 0, 0.22, 0.5, 0.4, 0.06, 1); f.color(0xffcf4a).box(0.62, 0.42, 0, 0.25, 0.06, 0.43).box(-0.62, 0.42, 0, 0.25, 0.06, 0.43); f.color(0xfff0a0, 235); star3(f, 0, 0.56, 0.42, 0.33, 0.12); f.color(0xffe27a, 200); for (const [x, y] of [[-0.36, 1.04], [0.3, 1.08], [0.4, 0.82]]) star3(f, x, y, 0.4, 0.07, 0.03); f.color(0x3a2c80); band(f, [[-0.16, 1.16, 0], [-0.13, 1.36, 0], [0.13, 1.36, 0], [0.16, 1.16, 0]], 0.1, 0.05, 1.2); return f.geo();
}

/* ---------- the spot to come back to: a round sheet with folded points, and a star that floats above it ---------- */
function warpBase() {
  const f = new Facets(), n = 16; f.color(0x35459a); ring(f, 0, 0.1, 1.12, 1.06, n, 0.95); f.color(0x4a62c8); disc(f, 0.1, 1.06, n, 1); f.color(0xffe9b0); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU, b = a + TAU / 16, c = a - TAU / 16; f.tri([C(b) * 0.98, 0.115, S(b) * 0.98], [C(c) * 0.98, 0.115, S(c) * 0.98], [C(a) * 0.72, 0.115, S(a) * 0.72], 1); }
  f.color(0x8fc4ff, 190); ring(f, 0.11, 0.15, 0.66, 0.62, n, 1.05); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU - TAU / 4, b = ((i + 1) / 10) * TAU - TAU / 4, p = i & 1 ? 0.24 : 0.52, q = i & 1 ? 0.52 : 0.24; f.color(i & 1 ? 0xd8efff : 0xffffff, 210).tri([C(b) * q, 0.12, S(b) * q], [C(a) * p, 0.12, S(a) * p], [0, 0.2, 0], i & 1 ? 0.9 : 1.05); }
  f.color(0xf6e8c8); for (let i = 0; i < 4; i++) { const a = (i / 4) * TAU + TAU / 8, x = C(a) * 1.02, z = S(a) * 1.02; f.box(x, 0.02, z, 0.16, 0.24, 0.16, 1); f.color(0xffcf4a).box(x, 0.26, z, 0.2, 0.06, 0.2); f.color(0xf6e8c8); } return f.geo();
}
function warpTop() { const f = new Facets(); f.color(0xbfe4ff, 235); star3(f, 0, 0, 0, 0.46, 0.17); f.color(0xffffff, 250); star3(f, 0, 0, 0.09, 0.2, 0.11); star3(f, 0, 0, -0.09, 0.2, 0.11); return f.geo(); }

export const HOMEWARE = { g_bag1: bag1, g_bag2: bag2, g_bag3: bag3, g_bag4: bag4, warp_base: warpBase, warp_top: warpTop };
