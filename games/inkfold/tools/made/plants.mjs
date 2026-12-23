// Trees and bushes: a trunk with bark, round masses of leaves, and bunches of leaves standing out at their edges.
import { Kit, TAU, rng, lerp, clamp, mixc } from '../kit.mjs';
import { rose, shroom, leaf } from './food.mjs';
const { sin, cos, sqrt, PI, max, min, abs } = Math;

// Bunches of leaves over a ball. low: how far down they go (-1 = all round). mid: middle of the whole crown, for the light.
function tufts(k, c, r, n, size, { low = -0.35, lay = ['bunch_a', 'bunch_b', 'bunch_c'], mid = c, y0 = 0, y1 = 1, sq = 1, tilt = 0.5 } = {}) {
  const q = k.q, a0 = q() * 6; for (let i = 0; i < n; i++) { const h = 1 - ((i + 0.5) / n) * (1 - low), a = a0 + i * 2.39996 + q.s(0.25), s = sqrt(max(0, 1 - h * h)), d = [cos(a) * s, h, sin(a) * s], e = 0.9 + q() * 0.16, p = [c[0] + d[0] * r * e, c[1] + d[1] * r * sq * e, c[2] + d[2] * r * e], t = [d[0] + q.s(tilt), d[1] + q.s(tilt), d[2] + q.s(tilt)];
    const l = Math.hypot(...t) || 1, N = t.map((v) => v / l), w = Math.abs(N[1]) < 0.9 ? [N[2], 0, -N[0]] : [1, 0, 0], wl = Math.hypot(...w), U0 = w.map((v) => v / wl), V0 = [N[1] * U0[2] - N[2] * U0[1], N[2] * U0[0] - N[0] * U0[2], N[0] * U0[1] - N[1] * U0[0]], b = q() * TAU, z = size * (0.8 + q() * 0.4), U = U0.map((v, j) => (v * cos(b) + V0[j] * sin(b)) * z), V = U0.map((v, j) => (-v * sin(b) + V0[j] * cos(b)) * z), g = [p[0] - mid[0], (p[1] - mid[1]) * 1.1 + 0.35, p[2] - mid[2]], gl = Math.hypot(...g) || 1;
    k.card(lay[(q() * lay.length) | 0], p, U, V, [d[0] * 0.5 + g[0] / gl, d[1] * 0.5 + g[1] / gl, d[2] * 0.5 + g[2] / gl], shade((p[1] - y0) / (y1 - y0)) * (0.94 + q() * 0.14)); } }
const shade = (t) => 0.6 + 0.46 * clamp(t); // darker below, lighter where the sun falls
function trunk(k, h, r, lean, limbs, m = 'bark') { const q = k.q; k.mat(m); const P = [], n = 5; for (let i = 0; i <= n; i++) { const t = i / n; P.push([lean[0] * t * t, h * t, lean[1] * t * t]); } k.tube(P, (t) => r * (1.0 - t * 0.42) * (1 + 0.55 * max(0, 1 - t * 6)), { n: 8 }); for (let i = 0; i < 4; i++) { const a = i * 1.57 + q() * 0.8; k.tube([[cos(a) * r * 0.5, r * 1.1, sin(a) * r * 0.5], [cos(a) * r * 1.5, r * 0.32, sin(a) * r * 1.5], [cos(a) * r * 2.2, -0.05, sin(a) * r * 2.2]], [r * 0.5, r * 0.36, r * 0.12], { n: 5 }); } for (const [x, y, z, w] of limbs) k.tube([[lean[0] * w * w, h * w, lean[1] * w * w], [lerp(lean[0], x, 0.5), lerp(h * w, y, 0.62), lerp(lean[1], z, 0.5)], [x, y, z]], [r * 0.56, r * 0.42, r * 0.2], { n: 6, cap: 0 }); }
// puffs: [x, y, z, radius]
function leafy(seed, { h, r, lean = [0, 0], puffs, flag = 'leaf', bark = 'bark', size = 0.62, per = 13, sq = 0.88, lay, color }) {
  const k = new Kit(seed), top = max(...puffs.map((p) => p[1] + p[3] * sq)), bot = min(...puffs.map((p) => p[1] - p[3] * sq)), mx = puffs.reduce((a, p) => a + p[0], 0) / puffs.length, mz = puffs.reduce((a, p) => a + p[2], 0) / puffs.length, mid = [mx, bot + (top - bot) * 0.38, mz]; trunk(k, h, r, lean, puffs.slice(1, 5).map((p, i) => [p[0] * 0.8, p[1] - p[3] * 0.2, p[2] * 0.8, 0.55 + i * 0.1]), bark);
  k.mat(flag, color || {}); k.vary = 0.03; puffs.forEach(([x, y, z, R], i) => { k.ball(R * 0.93, R * 0.93 * sq, R * 0.93, { x, y, z, d: 2, rough: 0.12, freq: 1.4, seed: i + 1, shade: (p) => shade((p[1] - bot) / (top - bot)) * 0.88 }); });
  puffs.forEach(([x, y, z, R]) => tufts(k, [x, y, z], R, Math.round(per * R * R * 0.9 + 5), size, { mid, y0: bot, y1: top, sq, lay })); return k.build({ grad: [1, 1], hide: 0.8, rays: 24 });
}
// A fir: tiers of twigs hanging over each other round a straight trunk.
function fir(seed, { h, r, tiers, twigs = 9, flag = 'needle', size = 0.72, y0 = 0.16 }) {
  const k = new Kit(seed), q = k.q; k.mat('bark'); k.tube([[0, -0.05, 0], [0, h * 0.12, 0], [0, h * 0.5, 0], [0, h * 0.94, 0]], [0.24, 0.17, 0.12, 0.04].map((v) => v * (h / 5)), { n: 7 }); k.mat(flag); k.vary = 0.03; const b = h * y0, H = h - b, th = H / (tiers * 0.66 + 0.34);
  for (let t = 0; t < tiers; t++) { const R = r * (1 - (t / tiers) * 0.74), y = b + t * th * 0.66, g = 0.74 + (t / tiers) * 0.3, rot = q() * 6, n = 9, dx = q.s(0.05), dz = q.s(0.05), P = [[dx, y + th, dz]], F = []; for (let ring = 0; ring < 2; ring++) for (let i = 0; i < n; i++) { const a = rot + (i / n) * TAU, w = ring ? 0.86 + q.s(0.08) : 0.5, l = R * w; P.push([dx + sin(a) * l, y + (ring ? 0.1 + q.s(0.05) : th * 0.46), dz + cos(a) * l]); } for (let i = 0; i < n; i++) { const j = (i + 1) % n; F.push([0, 1 + i, 1 + j], [1 + i, 1 + n + i, 1 + n + j, 1 + j]); } P.push([0, y + th * 0.3, 0]); for (let i = 0; i < n; i++) F.push([1 + n + ((i + 1) % n), 1 + n + i, 1 + 2 * n]); k.emit(P, F, 100, { shade: (p) => g * (0.66 + 0.4 * clamp((p[1] - y) / th)) });
    const m = Math.round(twigs * (1 - (t / tiers) * 0.5)); for (let i = 0; i < m; i++) { const a = rot + ((i + q.s(0.2)) / m) * TAU, s = size * (0.86 + q() * 0.3) * (1 - (t / tiers) * 0.45), d = [sin(a), 0, cos(a)], sl = 0.95 + q.s(0.1), out = [d[0] * cos(sl), -sin(sl), d[2] * cos(sl)], side = [cos(a), q.s(0.2), -sin(a)], l = R * 0.72, c = [dx + d[0] * l, y + 0.2 * th, dz + d[2] * l]; k.card('twig', [c[0] + out[0] * s * 0.36, c[1] + out[1] * s * 0.36 + 0.12, c[2] + out[2] * s * 0.36], side.map((v) => v * s), out.map((v) => -v * s), [d[0] * 0.9, 0.62, d[2] * 0.9], g * (0.94 + q() * 0.16)); } }
  return k.build({ grad: [1, 1], hide: 0.7, rays: 24 });
}
// A bush. dots: fruit on it, as [colour, size, number].
function bush(seed, puffs, { flag = 'leaf', size = 0.4, per = 26, dots, lay, more } = {}) {
  const k = new Kit(seed), q = k.q, top = max(...puffs.map((p) => p[1] + p[3] * 0.86)); k.mat(flag); k.vary = 0.03; puffs.forEach(([x, y, z, R], i) => k.ball(R * 0.9, R * 0.8, R * 0.9, { x, y, z, d: 2, rough: 0.14, seed: i, floor: 0, shade: (p) => shade(p[1] / top) * 0.86 })); puffs.forEach(([x, y, z, R]) => tufts(k, [x, y, z], R, Math.round(per * R + 3), size, { low: -0.1, mid: [0, top * 0.3, 0], y0: 0, y1: top, sq: 0.88, lay }));
  const spots = (n, out, fn) => { for (let i = 0; i < n; i++) { const p = puffs[i % puffs.length], h = 0.86 - ((i + 0.5) / n) * 0.72, a = i * 2.4 + q.s(0.3), w = sqrt(1 - h * h), R = p[3] * out; fn([p[0] + cos(a) * w * R, p[1] + h * R * 0.92, p[2] + sin(a) * w * R], [cos(a) * w, h, sin(a) * w], i); } };
  // Fruit hangs in small bunches of three.
  if (dots) { const [hex, s, n] = dots; k.mat(hex, { lay: 'skin' }); k.vary = 0.1; spots(n, 1.08, (c, d, i) => { for (let j = 0; j < 3; j++) { const b = i + j * 2.09, e = s * 0.92; k.ball(s, s * 0.98, s, { x: c[0] + cos(b) * e * (1 - abs(d[0]) * 0.6), y: c[1] + sin(b) * e * 0.8, z: c[2] + cos(b + 1.4) * e * (1 - abs(d[2]) * 0.6), d: 2 }); } }); }
  more?.(k, spots); return k.build({ grad: [1, 1], hide: 0.8, rays: 24 });
}

export default {
  puff_a: () => leafy(4, { h: 2.0, r: 0.2, lean: [0.12, -0.05], puffs: [[0, 3.2, 0, 1.12], [0.82, 2.6, 0.25, 0.78], [-0.75, 2.7, 0.35, 0.8], [0.05, 2.65, -0.8, 0.8]] }),
  puff_b: () => leafy(5, { h: 2.6, r: 0.25, lean: [-0.14, 0.1], flag: 'leafl', puffs: [[0, 4.05, 0, 1.3], [1.05, 3.2, 0.2, 0.9], [-0.95, 3.3, 0.55, 0.92], [0.2, 3.15, -1.0, 0.9], [-0.1, 2.95, 0.95, 0.8]] }),
  puff_c: () => leafy(6, { h: 1.4, r: 0.15, lean: [0.08, 0.06], size: 0.5, per: 17, puffs: [[0, 2.25, 0, 0.84], [0.55, 1.75, 0.2, 0.58], [-0.5, 1.8, -0.15, 0.6]] }),
  oak: () => leafy(8, { h: 2.6, r: 0.34, lean: [0.18, 0.05], flag: 'leafd', size: 0.72, puffs: [[0.1, 4.9, 0, 1.35], [1.35, 3.85, 0.3, 1.05], [-1.25, 4.0, 0.25, 1.08], [0.15, 3.8, -1.25, 1.05], [0.2, 3.5, 1.15, 0.98]] }),
  tree_fat: () => leafy(9, { h: 2.1, r: 0.36, lean: [-0.1, 0.12], flag: 'leaf', size: 0.7, puffs: [[0, 4.1, 0, 1.45], [1.1, 3.15, 0.35, 1.0], [-1.1, 3.2, -0.1, 1.02], [0.1, 3.0, 1.1, 0.95], [0, 3.1, -1.1, 0.95]] }),
  tree_round: () => leafy(10, { h: 3.0, r: 0.2, lean: [0.1, 0], bark: 'barkb', flag: 'leafl', size: 0.56, sq: 1.15, puffs: [[0.05, 5.3, 0, 1.0], [0.35, 4.3, 0.3, 0.95], [-0.45, 4.4, -0.2, 0.9], [0.05, 3.6, 0, 0.85]] }),
  maple_l: () => leafy(11, { h: 2.6, r: 0.32, lean: [0.2, 0.1], flag: 'leaf', color: { flag: 60 }, size: 0.7, puffs: [[0, 4.7, 0, 1.3], [1.25, 3.7, 0.1, 1.0], [-1.2, 3.85, 0.4, 1.02], [0.1, 3.7, -1.15, 1.0], [0.1, 3.4, 1.05, 0.85]] }),
  maple_m: () => leafy(12, { h: 2.2, r: 0.25, lean: [-0.15, 0.05], flag: 'leafl', color: { flag: 66 }, puffs: [[0, 4.0, 0, 1.12], [0.9, 3.2, 0.3, 0.85], [-0.85, 3.3, -0.1, 0.85], [0.05, 3.1, -0.85, 0.8]] }),
  maple_s: () => leafy(13, { h: 1.6, r: 0.17, lean: [0.1, 0.05], flag: 'leaf', color: { flag: 56 }, size: 0.5, per: 17, puffs: [[0, 2.75, 0, 0.82], [0.55, 2.2, 0.2, 0.62], [-0.55, 2.25, 0, 0.6]] }),
  ptree_a: () => fir(21, { h: 4.7, r: 1.45, tiers: 4, twigs: 11 }), ptree_b: () => fir(22, { h: 6.0, r: 1.62, tiers: 5, twigs: 12, size: 0.8 }), ptree_c: () => fir(23, { h: 3.1, r: 1.12, tiers: 3, twigs: 9, size: 0.62 }),
  pine: () => fir(24, { h: 5.5, r: 1.35, tiers: 5, twigs: 10 }), fir: () => fir(25, { h: 5.8, r: 1.85, tiers: 5, twigs: 13, size: 0.86, y0: 0.1 }),
  puff_bush: () => bush(31, [[0, 0.5, 0, 0.62], [0.5, 0.36, 0.2, 0.44], [-0.48, 0.38, 0.12, 0.44], [0.05, 0.34, -0.45, 0.42]], { flag: 'leafl' }),
  bush: () => bush(32, [[0, 0.42, 0, 0.52], [0.42, 0.3, 0.1, 0.36], [-0.36, 0.28, 0.24, 0.36]], { flag: 'leaf', size: 0.36 }), bush_b: () => bush(33, [[0, 0.32, 0, 0.42], [0.3, 0.22, 0.16, 0.28]], { flag: 'leafd', size: 0.32 }),
  berry: () => bush(34, [[0, 0.5, 0, 0.58], [0.42, 0.36, 0.2, 0.42], [-0.42, 0.36, 0.16, 0.42], [0.04, 0.34, -0.42, 0.4]], { flag: 'leafd', dots: [0xb23a46, 0.098, 11] }),
  berry_ice: () => bush(35, [[0, 0.5, 0, 0.58], [0.42, 0.36, 0.2, 0.42], [-0.42, 0.36, 0.16, 0.42], [0.04, 0.34, -0.42, 0.4]], { flag: 'leafd', dots: [0x5f7bb0, 0.098, 11] }),
  // Peppers hang from the leaves, points down.
  pepper: () => bush(36, [[0, 0.5, 0, 0.5], [0.34, 0.34, 0.2, 0.36], [-0.34, 0.36, 0.14, 0.36], [0.04, 0.32, -0.34, 0.34]], { flag: 'leafl', size: 0.36, more: (k, spots) => { k.vary = 0.06; spots(9, 1.1, (c, d, i) => k.at([c[0], c[1] + 0.06, c[2]], [0, i * 1.9, 0], 1.2, () => { k.mat(0xb93a24, { lay: 'skin' }).dye((p) => mixc(0xd4642c, 0xa82a20, (p[1] + 0.34) * 3), () => k.tube([[0, 0.02, 0], [0.01, -0.07, 0], [0.04, -0.19, 0], [0.1, -0.33, 0]], [0.04, 0.062, 0.045, 0.006], { n: 8, crease: 120 })); k.mat(0x5f7f3b, { lay: 'skin' }).tube([[0, 0.02, 0], [-0.02, 0.09, 0]], [0.036, 0.018], { n: 5, crease: 120 }); })); } }),
  rose: () => bush(37, [[0, 0.46, 0, 0.48], [0.34, 0.32, 0.16, 0.36], [-0.32, 0.34, 0.18, 0.35], [0.02, 0.3, -0.32, 0.34]], { flag: 'leafd', size: 0.34, more: (k, spots) => spots(7, 1.06, (c, d, i) => k.at(c, [Math.acos(min(1, d[1] * 0.75 + 0.25)) * 0.9, Math.atan2(d[0], d[2]), 0], () => rose(k, 0.15 + 0.03 * (i % 2), i % 3 === 1 ? 0xb9606a : 0xa8434e, 2))) }),
  mushroom_r: () => patch(38, 0x8f4434, 0xb0604a, 7), mushroom_t: () => patch(39, 0x9b7048, 0xbd9364, 0),
};
// Three toadstools of different size in a tuft of leaves.
function patch(seed, hex, top, dots) { const k = new Kit(seed); k.vary = 0.03; k.at([-0.04, -0.04, -0.08], [0.06, 0, 0.08], 1, () => shroom(k, 0.68, 0.33, { hex, top, dots, tall: 0.62 })); k.at([0.27, -0.02, 0.16], [0.12, 1, -0.16], 0.62, () => shroom(k, 0.6, 0.34, { hex, top, dots: dots && 5, tall: 0.62 })); k.at([-0.28, -0.02, 0.22], [0.14, 2, 0.14], 0.46, () => shroom(k, 0.56, 0.36, { hex, top, dots: dots && 4, tall: 0.66 })); for (let i = 0; i < 6; i++) leaf(k, [0.05 * cos(i * 2), -0.02, 0.1 + 0.05 * sin(i * 2)], i * 1.05 + 0.4, 0.3, 0.045, { rise: 0.9, hang: 0.9, hex: 0x7f9a4e, nu: 2, nv: 4 }); return k.build({ grad: [0.94, 1.04], hide: 0.8, rays: 24 }); }
void PI; void rng;
