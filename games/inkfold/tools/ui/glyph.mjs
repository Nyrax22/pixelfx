// The signs of the game (src/ui/icons.js) as little carved ivory reliefs: node glyph.mjs <folder>  -> <folder>/gl/<name>.png
import { mkdirSync } from 'node:fs';
import sharp from 'sharp';
import { icon, ICONS } from '../../src/ui/icons.js';
import { fb, ss } from '../paint.mjs';
const out = process.argv[2] + '/gl', U = 14, W = 28 * U, PX = 96; mkdirSync(out, { recursive: true });
// Squared distance to the nearest zero, one row at a time (Felzenszwalb).
const edt1 = (f, n, d, v, z) => { let k = 0; v[0] = 0; z[0] = -1e20; z[1] = 1e20; for (let q = 1; q < n; q++) { let s; do { const r = v[k]; s = (f[q] + q * q - f[r] - r * r) / (2 * q - 2 * r); } while (s <= z[k] && --k > -1); k++; v[k] = q; z[k] = s; z[k + 1] = 1e20; } k = 0; for (let q = 0; q < n; q++) { while (z[k + 1] < q) k++; d[q] = (q - v[k]) ** 2 + f[v[k]]; } };
const edt = (a, w) => { const g = new Float64Array(w * w), f = new Float64Array(w), d = new Float64Array(w), v = new Int32Array(w), z = new Float64Array(w + 1); for (let x = 0; x < w; x++) { for (let y = 0; y < w; y++) f[y] = a[y * w + x] > 0.5 ? 1e9 : 0; edt1(f, w, d, v, z); for (let y = 0; y < w; y++) g[y * w + x] = d[y]; } for (let y = 0; y < w; y++) { f.set(g.subarray(y * w, y * w + w)); edt1(f, w, d, v, z); for (let x = 0; x < w; x++) g[y * w + x] = Math.sqrt(d[x]); } return g; };
const blur = (a, w, r) => { const k = []; let s = 0; for (let i = -r * 2; i <= r * 2; i++) { const q = Math.exp(-(i * i) / (r * r)); k.push(q); s += q; } const one = (src, dx, dy) => { const o = new Float64Array(w * w); for (let y = 0; y < w; y++) for (let x = 0; x < w; x++) { let q = 0; for (let i = 0; i < k.length; i++) { const X = Math.min(w - 1, Math.max(0, x + (i - r * 2) * dx)), Y = Math.min(w - 1, Math.max(0, y + (i - r * 2) * dy)); q += src[Y * w + X] * k[i]; } o[y * w + x] = q / s; } return o; }; return one(one(a, 1, 0), 0, 1); };
const L = [-0.46, -0.62, 0.635], H = (() => { const h = [L[0], L[1], L[2] + 1], n = Math.hypot(...h); return h.map((q) => q / n); })();
const todo = process.argv[3] ? process.argv[3].split(',') : ICONS;
const one = async (n) => {
  const s = icon(n).replace(/<svg[^>]*>/, `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-2 -2 28 28" width="${W}" height="${W}" fill="#000" color="#000">`), { data } = await sharp(Buffer.from(s)).ensureAlpha().extractChannel(3).raw().toBuffer({ resolveWithObject: true });
  const a = Float64Array.from(data, (q) => q / 255), d = edt(a, W), w = 2.1 * U, h = new Float64Array(W * W); for (let i = 0; i < h.length; i++) { const t = Math.min(1, d[i] / w); h[i] = 1.75 * U * Math.sqrt(1 - (1 - t) ** 2); } const z = blur(h, W, 2), sh = blur(a, W, 9), rim = blur(a, W, 4), o = Buffer.alloc(W * W * 4);
  for (let y = 0; y < W; y++) for (let x = 0; x < W; x++) {
    const i = y * W + x, g = (q, r) => z[Math.min(W - 1, Math.max(0, y + r)) * W + Math.min(W - 1, Math.max(0, x + q))]; let nx = (g(-1, 0) - g(1, 0)) / 2, ny = (g(0, -1) - g(0, 1)) / 2, nz = 1; const l = Math.hypot(nx, ny, 1); nx /= l; ny /= l; nz /= l;
    const dif = Math.max(0, nx * L[0] + ny * L[1] + nz * L[2]), sp = Math.max(0, nx * H[0] + ny * H[1] + nz * H[2]) ** 46, u = x / W, v = y / W, gr = fb(u, v, 7, 30, 3, 3) * 0.5 + fb(u, v, 22, 90, 5, 2) * 0.3, ao = 0.62 + 0.38 * ss(0, 0.95 * U, d[i]), k = (0.40 + dif * 0.92) * ao * (1 + gr * 0.10);
    const c = [250, 236, 206].map((q, j) => Math.max(0, q * k + sp * 78 + [0, -4, -12][j] * (1 - k))), A = a[i];
    // Under it a soft shadow to the lower right and a dark seat all round.
    const X = Math.max(0, x - 6), Y = Math.max(0, y - 10), q = Math.min(1, Math.max(sh[Y * W + X] * 0.62, ss(0.02, 0.5, rim[i]) * 0.72)), B = A + q * (1 - A), m = (p, r) => (B > 0 ? (p * A + r * q * (1 - A)) / B : 0);
    o[i * 4] = m(Math.min(255, c[0]), 44); o[i * 4 + 1] = m(Math.min(255, c[1]), 26); o[i * 4 + 2] = m(Math.min(255, c[2]), 18); o[i * 4 + 3] = Math.round(B * 255);
  }
  await sharp(o, { raw: { width: W, height: W, channels: 4 } }).resize(PX, PX, { kernel: 'lanczos3' }).png().toFile(`${out}/${n}.png`);
};
const q = [...todo]; await Promise.all([0, 1, 2, 3].map(async () => { while (q.length) await one(q.pop()); })); console.log(todo.length, 'signs');
