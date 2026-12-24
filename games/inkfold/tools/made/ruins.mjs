// Old stonework round the statues of the great ones: the plinth they stand on, its glowing signs, broken columns and carved slabs.
// All in one grey: src/gfx/statue.js gives them the stone of the land they stand in. Leaves turn into its moss.
import { Kit, TAU, noise } from '../kit.mjs';
const { sin, cos, PI, abs, max } = Math;

const worn = (k) => (p) => k * (0.92 + noise(p[0] * 1.7, p[1] * 2.3, p[2] * 1.7, 3) * 0.16);
// Grass and moss that grew at the foot of it.
const weeds = (k, R, n, s = 0.3, y = 0) => { k.mat('leaf'); const q = k.q; for (let i = 0; i < n; i++) { const a = q() * TAU, d = R * (0.97 + q() * 0.14), z = s * (0.7 + q() * 0.6), t = q() * PI, u = [cos(t) * z, 0, sin(t) * z]; k.card('tuft', [sin(a) * d, y + z * 0.72, cos(a) * d], u, [0, z, 0], [0, 1, 0.15], 0.8 + q() * 0.25); } };
const moss = (k, x, y, z, r, h = 0.05) => k.mat('moss', { flag: 100, lay: 'dirt' }).ball(r, h, r * 0.8, { x, y, z, d: 3, rough: 0.16, freq: 1.6, seed: Math.round(x * 31 + z * 17) });
// Fine dark line in the stone.
const crack = (k, pts, r = 0.018) => k.mat('stoned', { k: 0.62 }).tube(pts, (t) => r * (1.1 - abs(t - 0.4)), { n: 4 });
const stones = (k, list) => list.forEach(([x, z, r, h], i) => k.mat('stone', { k: 0.9 + (i % 3) * 0.06 }).at([x, 0, z], [0.1, i * 1.9, 0.08], 1, () => k.stone(r, h, r * 0.86, { y: h * 0.62, seed: i + 3, cuts: 8, floor: 0, d: 2 })));

// What the statue stands on: two worn steps with a band between them for the signs. 2.4 wide to each side, 0.8 high.
function plinth() {
  const k = new Kit(41); k.vary = 0; k.mat('stone'); const out = (a) => 1 - 0.03 * max(0, sin(a * 5 + 1)) - (a > 3.75 && a < 4.35 ? 0.09 : 0) - (a > 0.75 && a < 1.05 ? 0.06 : 0);
  const ring = (pts, n) => { const P = [], F = [], ids = pts.map(([r, h, w = 1]) => { if (!r) { P.push([0, h, 0]); return [P.length - 1]; } const o = []; for (let i = 0; i < n; i++) { const a = (i / n) * TAU, e = r * (1 + (out(a) - 1) * w); o.push(P.length); P.push([sin(a) * e, h - (w > 1.2 ? (1 - out(a)) * 0.9 : 0), cos(a) * e]); } return o; }); for (let j = 1; j < ids.length; j++) { const A = ids[j - 1], B = ids[j]; for (let i = 0; i < n; i++) { const i1 = (i + 1) % n; if (A.length === 1) F.push([A[0], B[i1], B[i]]); else if (B.length === 1) F.push([A[i], A[i1], B[0]]); else F.push([A[i], A[i1], B[i1], B[i]]); } } k.emit(P, F, 34, { shade: worn(1) }); };
  ring([[0, 0], [2.42, 0], [2.42, 0.2, 1.2], [2.32, 0.28, 1.3], [2.06, 0.29], [2.0, 0.34], [2.0, 0.6], [2.1, 0.66, 1.2], [2.1, 0.74, 1.3], [2.02, 0.8, 1.3], [1.6, 0.8, 0.6], [1.15, 0.8, 0], [0.62, 0.8, 0], [0, 0.8]], 30);
  // Joints between the blocks of the lower step and of the rim.
  for (let i = 0; i < 9; i++) { const a = 0.35 + (i / 9) * TAU, s = sin(a), c = cos(a), e = 2.42 * out(a) + 0.002; crack(k, [[s * e, 0.02, c * e], [s * e, 0.19, c * e], [s * (e - 0.1), 0.285, c * (e - 0.1)], [s * 2.04, 0.295, c * 2.04]], 0.02); }
  for (let i = 0; i < 7; i++) { const a = 0.7 + (i / 7) * TAU, s = sin(a), c = cos(a), e = 2.1 * out(a) + 0.002; crack(k, [[s * e, 0.665, c * e], [s * e, 0.74, c * e], [s * (e - 0.09), 0.803, c * (e - 0.09)], [s * 1.2, 0.803, c * 1.2]], 0.018); }
  // A long crack across the top and down the front.
  crack(k, [[-0.9, 0.802, -1.2], [-0.35, 0.804, -0.5], [-0.5, 0.804, 0.2], [0.15, 0.804, 0.9], [0.05, 0.804, 1.6], [0.32, 0.8, 1.97], [0.36, 0.66, 2.09], [0.3, 0.5, 2.0], [0.5, 0.32, 1.96]], 0.026);
  stones(k, [[-1.9, -1.75, 0.3, 0.2], [-2.35, -1.3, 0.2, 0.15], [2.3, 1.15, 0.26, 0.17], [2.62, 0.72, 0.15, 0.11], [-2.55, 0.9, 0.17, 0.12]]);
  for (const [a, d, y, r] of [[2.1, 2.2, 0.29, 0.34], [4.9, 2.2, 0.29, 0.4], [5.7, 1.75, 0.8, 0.42], [3.0, 1.7, 0.8, 0.36], [1.3, 1.8, 0.8, 0.3], [0.2, 2.24, 0.29, 0.26]]) moss(k, sin(a) * d, y, cos(a) * d, r);
  weeds(k, 2.44, 26); return k.build({ grad: [0.9, 1.04], hide: 1 });
}
// The signs on its band. They glow in the colour of the one who sleeps above.
function signs() {
  const k = new Kit(7), R = 2.0; k.vary = 0; k.mat('white', { lay: 'plain', flag: 255, hex: 0xffffff }); const S = [[[0, -1, 0, 1], [0, 1, 0.6, 0.45]], [[-0.5, -1, 0, 1], [0, 1, 0.5, -1], [-0.28, -0.1, 0.28, -0.1]], [[-0.5, 0.9, 0.5, 0.9], [0, 0.9, 0, -1]], [[-0.5, -1, -0.5, 1], [0.5, -1, 0.5, 1], [-0.5, 0.1, 0.5, 0.1]], [[-0.5, 0, 0, 1], [0, 1, 0.5, 0], [0.5, 0, 0, -1], [0, -1, -0.5, 0]], [[-0.45, 1, 0.45, 0.2], [0.45, 0.2, -0.45, -1]], [[0, -1, 0, 1], [0, 0.2, -0.55, 0.9], [0, 0.2, 0.55, 0.9]]];
  for (let i = 0; i < 18; i++) { const a = (i / 18) * TAU + 0.09, g = S[(i * 3) % S.length]; k.at([sin(a) * (R + 0.012), 0.47, cos(a) * (R + 0.012)], [0, a, 0], 1, () => { for (const [x0, y0, x1, y1] of g) k.tube([[x0 * 0.13, y0 * 0.095, 0], [x1 * 0.13, y1 * 0.095, 0]], 0.017, { n: 4 }); }); }
  return k.build({ grad: [1, 1], hide: 0, ground: false });
}
// A column broken off at twice the height of a man.
function columnA() {
  const k = new Kit(12); k.vary = 0.02; k.mat('stone'); k.box(1.35, 0.26, 1.35, { r: 0.06, shade: worn(0.96) }); k.lathe([[0, 0.24], [0.6, 0.24], [0.64, 0.32], [0.6, 0.4], [0.5, 0.44], [0, 0.44]], { n: 14 });
  const flute = (y0, y1, r0, r1, broken, turn = 0, lean = 0) => { const n = 30, P = [], F = [], m = 4; for (let j = 0; j <= m; j++) for (let i = 0; i < n; i++) { const a = turn + (i / n) * TAU, t = j / m, r = (r0 + (r1 - r0) * t) * (i % 3 === 2 ? 0.86 : 1), y = y0 + (y1 - y0) * t + (broken && j === m ? noise(sin(a) * 1.2 + 5, 2, cos(a) * 1.2, 9) * 0.5 + sin(a + 0.7) * 0.26 : 0); P.push([sin(a) * r + lean * y, y, cos(a) * r]); } for (let j = 0; j < m; j++) for (let i = 0; i < n; i++) { const i1 = (i + 1) % n; F.push([j * n + i, j * n + i1, (j + 1) * n + i1, (j + 1) * n + i]); } const top = P.length; P.push([lean * y1, y1 + (broken ? 0.16 : 0), 0]); for (let i = 0; i < n; i++) F.push([m * n + i, m * n + ((i + 1) % n), top]); k.emit(P, F, 30, { shade: worn(1) }); };
  flute(0.42, 1.34, 0.47, 0.45, 0); k.lathe([[0.4, 1.33], [0.42, 1.36], [0.4, 1.39]], { n: 14 }); flute(1.38, 2.15, 0.445, 0.425, 1, 0.16, 0.012); crack(k, [[0.1, 0.5, 0.47], [0.2, 0.8, 0.44], [0.06, 1.1, 0.46], [0.16, 1.32, 0.44]]);
  stones(k, [[0.95, 0.35, 0.22, 0.16], [-0.85, 0.72, 0.16, 0.12]]); moss(k, 0.3, 0.27, 0.5, 0.3); moss(k, -0.52, 0.27, -0.2, 0.24); weeds(k, 0.86, 9, 0.24); return k.build({ grad: [0.88, 1.05] });
}
// Drums of a fallen column.
function columnB() {
  const k = new Kit(13); k.vary = 0.03; const drum = (x, z, yaw, r, l, roll) => k.at([x, r * 0.92, z], [0, yaw, 0], 1, () => k.at([0, 0, 0], [PI / 2, 0, 0], 1, () => { const n = 30, P = [], F = [], ends = [-l / 2, -l / 2 + 0.05, l / 2 - 0.05, l / 2]; ends.forEach((y, j) => { for (let i = 0; i < n; i++) { const a = roll + (i / n) * TAU, e = r * (i % 3 === 2 ? 0.87 : 1) * (j === 0 || j === 3 ? 0.93 : 1); P.push([sin(a) * e, y + (j === 3 ? noise(sin(a) * 2, 1, cos(a) * 2, 4) * 0.16 : 0), cos(a) * e]); } }); for (let j = 0; j < 3; j++) for (let i = 0; i < n; i++) { const i1 = (i + 1) % n; F.push([j * n + i, j * n + i1, (j + 1) * n + i1, (j + 1) * n + i]); } for (const [j, y] of [[0, -l / 2], [3, l / 2]]) { const c = P.length; P.push([0, y, 0]); for (let i = 0; i < n; i++) { const i1 = (i + 1) % n; F.push(j ? [j * n + i, j * n + i1, c] : [j * n + i1, j * n + i, c]); } } k.mat('stone').emit(P, F, 30, { shade: worn(1) }); }));
  drum(-0.62, 0.05, 1.35, 0.46, 1.02, 0.1); drum(0.62, -0.18, 1.75, 0.45, 0.94, 0.5); k.at([1.42, 0, 0.42], [0.22, 0.5, -0.12], 1, () => k.mat('stone').lathe([[0, 0], [0.42, 0], [0.62, 0.2], [0.66, 0.3], [0.58, 0.36], [0, 0.36]], { n: 14, shade: worn(1) }));
  stones(k, [[-1.35, 0.5, 0.2, 0.14], [0.1, 0.72, 0.24, 0.16], [-0.25, -0.75, 0.16, 0.12]]); moss(k, -0.55, 0.86, 0.02, 0.32, 0.07); moss(k, 0.66, 0.83, -0.18, 0.26, 0.06); weeds(k, 1.1, 10, 0.24); return k.build({ grad: [0.88, 1.05] });
}
// A carved slab that leans a little: a frame, a sun above and rows of signs that nobody reads any more.
function slab() {
  const k = new Kit(14); k.vary = 0; k.at([0, -0.12, 0], [-0.07, 0, 0.05], 1, () => {
    k.mat('stone'); const o = [[-0.62, 0], [0.62, 0], [0.6, 1.35], [0.5, 1.72], [0.24, 1.94], [-0.12, 1.98], [-0.3, 1.86], [-0.42, 1.9], [-0.56, 1.66], [-0.6, 1.3]]; k.cut(o, 0.36, { b: 0.06, shade: worn(1) }); k.mat('stone', { k: 0.84 }); k.cut(o.map(([x, y]) => [x * 0.8, 0.16 + y * 0.86]), 0.02, { b: 0.008, z: 0.184 }); k.mat('stoned', { k: 0.78 });
    k.lathe([[0.2, 0], [0.23, 0.012], [0.26, 0]], { n: 16, crease: 30, y: 0 }); k.at([0, 1.42, 0.2], [PI / 2, 0, 0], 1, () => { k.lathe([[0.13, 0], [0.16, 0.014], [0.19, 0]], { n: 16 }); for (let i = 0; i < 8; i++) { const a = (i / 8) * TAU; k.tube([[sin(a) * 0.23, 0.004, cos(a) * 0.23], [sin(a) * 0.32, 0.004, cos(a) * 0.32]], 0.014, { n: 4 }); } });
    for (let j = 0; j < 4; j++) for (let i = 0; i < 4 - (j === 3 ? 2 : 0); i++) { const x = -0.33 + i * 0.22, y = 0.92 - j * 0.19, w = k.q(); k.tube([[x - 0.06, y - 0.05 * w, 0.198], [x + 0.05, y + 0.05, 0.198]], 0.013, { n: 4 }); if (w > 0.35) k.tube([[x, y + 0.055, 0.198], [x + 0.02, y - 0.055, 0.198]], 0.013, { n: 4 }); }
    crack(k, [[0.58, 1.1, 0.186], [0.34, 1.02, 0.2], [0.2, 1.14, 0.2], [-0.05, 1.05, 0.2]], 0.02); });
  k.mat('stone').box(1.6, 0.16, 0.8, { r: 0.05, y: 0, shade: worn(0.94) }); stones(k, [[0.92, 0.3, 0.18, 0.13], [-0.9, 0.24, 0.14, 0.1]]); moss(k, -0.42, 0.17, 0.24, 0.26); moss(k, 0.3, 0.17, 0.28, 0.2); moss(k, -0.1, 1.86, 0, 0.26, 0.08); weeds(k, 0.8, 8, 0.24); return k.build({ grad: [0.88, 1.05] });
}
export default { plinth, plinth_sign: signs, ruin_a: columnA, ruin_b: columnB, ruin_c: slab };
