// The tileable value noise every shader reads (three independent octave mixes), as plain data, so that code on the
// CPU can look up the very same values.
import { clamp } from './math.js';
export const NOISE = 256;
let D = null;
export function noiseData() {
  if (D) return D; const n = NOISE, d = new Uint8Array(n * n * 4); let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647);
  const layer = (per) => { const g = new Float32Array(per * per).map(rnd); return (x, y) => { const fx = (x / n) * per, fy = (y / n) * per, i = fx | 0, j = fy | 0, u = fx - i, v = fy - j, a = u * u * (3 - 2 * u), b = v * v * (3 - 2 * v), q = (p, r) => g[(r % per) * per + (p % per)]; return (q(i, j) * (1 - a) + q(i + 1, j) * a) * (1 - b) + (q(i, j + 1) * (1 - a) + q(i + 1, j + 1) * a) * b; }; };
  const sets = [[6, 12, 24, 48], [7, 14, 28, 56], [9, 27, 64, 128]].map((s) => s.map(layer)), W = [[0.5, 0.27, 0.15, 0.08], [0.5, 0.27, 0.15, 0.08], [0.36, 0.28, 0.2, 0.16]];
  for (let c = 0; c < 3; c++) { const v = new Float32Array(n * n); let lo = 9, hi = -9; for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) { let s = 0; sets[c].forEach((f, i) => { s += f(x, y) * W[c][i]; }); v[y * n + x] = s; lo = Math.min(lo, s); hi = Math.max(hi, s); } for (let i = 0; i < n * n; i++) d[i * 4 + c] = Math.round(clamp(((v[i] - lo) / (hi - lo) - 0.5) * 1.25 + 0.5) * 255); } for (let i = 0; i < n * n; i++) d[i * 4 + 3] = 255;
  return (D = d);
}
// texture(uNoise, vec2(u, v))[c]
export function noiseAt(u, v, c) { const d = D || noiseData(), n = NOISE, x = u * n - 0.5, y = v * n - 0.5, i = Math.floor(x), j = Math.floor(y), a = x - i, b = y - j, i0 = i & 255, i1 = (i + 1) & 255, j0 = (j & 255) * n, j1 = ((j + 1) & 255) * n; return ((d[(j0 + i0) * 4 + c] * (1 - a) + d[(j0 + i1) * 4 + c] * a) * (1 - b) + (d[(j1 + i0) * 4 + c] * (1 - a) + d[(j1 + i1) * 4 + c] * a) * b) / 255; }
