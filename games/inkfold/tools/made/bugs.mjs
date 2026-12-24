// Insects after the real ones: slim bodies, dark polished eyes, wings that wear the pictures of tools/plates/wings.mjs.
// Back upwards, head towards -z, then tilted towards the camera (the same tilt stands in src/survival/catch.js).
import { Kit, lerp, clamp, rgb, noise } from '../kit.mjs';
import { line as smoothed } from '../plates/pen.mjs';
const { sin, cos, sqrt, PI, max, abs } = Math, INK = 0x17131a, WET = 55, mixc = (a, b, t) => { const p = Array.isArray(a) ? a : rgb(a), q = Array.isArray(b) ? b : rgb(b); return [0, 1, 2].map((i) => p[i] + (q[i] - p[i]) * t); };
const K = (seed, tilt, fn) => () => { const k = new Kit(seed); k.vary = 0.01; k.at([0, 0, 0], [tilt, 0, 0], () => fn(k)); return k.build({ grad: [0.97, 1.02], ground: false, hide: 0.6, rays: 20 }); };
const shiny = (k, hex, flag = WET, lay = 'plain') => k.mat(hex, { lay, flag }), fur = (k, hex) => k.mat(hex, { lay: 'fur' });
const bend3 = (P, n = 5) => { const a = smoothed(P.map((p) => [p[0], p[1]]), n), b = smoothed(P.map((p) => [p[2], 0]), n); return a.map((p, i) => [p[0], p[1], b[i][0]]); };
// A thin smooth thread, thicker or thinner along its way.
const wire = (k, P, r, hex, { n = 6, flag = 30, m = 5 } = {}) => { const Q = bend3(P, m), R = Array.isArray(r) ? (t) => { const x = t * (r.length - 1), i = Math.min(r.length - 2, Math.floor(x)); return lerp(r[i], r[i + 1], x - i); } : () => r; k.mat(hex, { lay: 'plain', flag }).tube(Q, (t) => R(t), { n, crease: 120 }); };
// Three pairs of jointed legs: thigh, shin and the thin foot. zs: [root, how far the foot reaches back or forth, how far out].
const legs = (k, hex, zs, { x = 0.12, y = 0.05, w = 0.4, r = 0.022, lift = 0.09, low = -0.06 } = {}) => { for (const s of [1, -1]) for (const [z, d, q = 1] of zs) { wire(k, [[s * x, y, z], [s * (x + w * q * 0.5), y + lift, z + d * 0.45]], [r, r * 0.8], hex, { m: 2 }); wire(k, [[s * (x + w * q * 0.5), y + lift, z + d * 0.45], [s * (x + w * q * 0.86), low + 0.02, z + d * 0.86], [s * (x + w * q * 1.02), low, z + d * 1.12]], [r * 0.7, r * 0.45, r * 0.2], hex, { m: 3 }); } };
const eyes = (k, x, y, z, r, hex = INK, sq = 1) => { for (const s of [1, -1]) shiny(k, hex).ball(r * sq, r, r, { x: s * x, y, z, d: 2 }); };

/* ---------- butterflies ---------- */
// The picture shows the right half; the shoulder lies at (4, y0).
const W1 = 1.0 / 216; const half = (k, name, { y0 = 125, z0 = -0.12, lift = 0.3, y = 0.07, part = [0, 0, 1, 1], size = 1 } = {}) => { for (const s of [1, -1]) k.mat(0xffffff, { lay: 'plain' }).plate(name, (u, v) => { const a = max(0, u * 256 - 3) * W1 * size, b = (v * 256 - y0) * W1 * size; return [s * a, y + a * lift - a * a * 0.12 + 0.02 * sin(b * 4), z0 + b]; }, { nu: 6, nv: 5, part }); };
function butterfly(seed, plate, { body = 0x3d3540, belly = body, rings, fat = 1, hairy = 1, club = 0x2b2430, feather, ...o } = {}) {
  return K(seed, 0.85, (k) => {
    half(k, plate, o); const ab = [[0, 0.055, 0.02], [0, 0.06, 0.14], [0, 0.058, 0.28], [0, 0.05, 0.42], [0, 0.04, 0.54], [0, 0.034, 0.6]], stripes = (p) => { const z = p[2]; return mixc(belly, rings ?? body, clamp(0.5 + 1.4 * sin(z * 62)) * (rings === undefined ? 0.25 : 0.8)); };
    fur(k, belly).dye(stripes, () => k.tube(ab, [0.05, 0.062, 0.058, 0.048, 0.03, 0.006].map((r) => r * fat), { n: 12, crease: 180 }));
    fur(k, body).dye((p) => mixc(body, belly, clamp(noise(p[0] * 14, p[1] * 14, p[2] * 14, 3) * 0.8 + 0.2)), () => k.ball(0.082 * fat, 0.085 * fat, 0.15, { y: 0.075, z: -0.1, d: 4, rough: 0.05 * hairy, freq: 9 }));
    fur(k, body).ball(0.056 * fat, 0.052 * fat, 0.052, { y: 0.075, z: -0.265, d: 2 }); eyes(k, 0.046 * fat, 0.082, -0.285, 0.031, 0x1b1418);
    for (const s of [1, -1]) if (feather) { const A = [[s * 0.03, 0.11, -0.29], [s * 0.13, 0.17, -0.42], [s * 0.29, 0.2, -0.5]]; wire(k, A, [0.012, 0.009, 0.004], feather); const Q = bend3(A, 8); for (let i = 2; i < Q.length - 1; i++) { const u = i / Q.length, l = 0.085 * sin(PI * clamp(u * 1.02)) + 0.01, d = [Q[i + 1][0] - Q[i][0], Q[i + 1][2] - Q[i][2]], m = Math.hypot(...d) || 1; for (const q of [1, -1]) k.mat(feather, { lay: 'plain' }).tube([Q[i], [Q[i][0] - (d[1] / m) * l * q + (d[0] / m) * l * 0.4, Q[i][1] + 0.006, Q[i][2] + (d[0] / m) * l * q + (d[1] / m) * l * 0.4]], [0.005, 0.002], { n: 4, crease: 120 }); } } else { wire(k, [[s * 0.024, 0.105, -0.3], [s * 0.08, 0.17, -0.44], [s * 0.19, 0.2, -0.62]], [0.008, 0.006, 0.006], club, { n: 5 }); k.mat(club, { lay: 'plain', flag: 40 }).tube([[s * 0.183, 0.2, -0.605], [s * 0.205, 0.202, -0.645], [s * 0.224, 0.203, -0.682]], [0.007, 0.016, 0.006], { n: 7, crease: 120 }); }
    if (!feather) wire(k, [[0, 0.06, -0.31], [0, 0.03, -0.36], [0, 0.0, -0.34], [0, 0.01, -0.31]], [0.009, 0.007, 0.004], 0x2a2024, { n: 5 });
    legs(k, club, [[-0.18, -0.1], [-0.08, 0.05], [0.0, 0.14]], { x: 0.05, y: 0.02, w: 0.16, r: 0.012, lift: 0.0, low: -0.08 });
  });
}

/* ---------- dragonflies ---------- */
const W2 = 1.14 / 250; const dragonfly = (seed, plate, o) => K(seed, 0.9, (k) => {
  for (const s of [1, -1]) k.mat(0xffffff, { lay: 'plain', flag: 40 }).plate(plate, (u, v) => { const a = max(0, u * 256 - 3) * W2, b = (v * 256 - 122) * W2; return [s * (a + 0.02), 0.15 + a * 0.13 - a * a * 0.05, -0.2 + b + (b > 0 ? 0 : -a * 0.05)]; }, { nu: 6, nv: 2, part: [0, 0.16, 1, 0.82] });
  const t = (p) => { const a = abs(p[0]) / 0.12, m = noise(p[0] * 9, p[1] * 9, p[2] * 9, seed); return mixc(mixc(o.chest, o.chest2, clamp(0.5 + sin(p[2] * 24 + a * 3) * 1.6)), 0x241c18, clamp(m * 1.4 - 0.2)); };
  shiny(k, o.chest, 38).dye(t, () => { k.ball(0.125, 0.14, 0.2, { y: 0.09, z: -0.2, d: 3 }); k.ball(0.075, 0.075, 0.08, { y: 0.09, z: -0.4, d: 2 }); });
  const N = 34, P = [], R = []; for (let i = 0; i <= N; i++) { const u = i / N; P.push([0, 0.1 - 0.05 * u + 0.02 * sin(u * 3), -0.05 + u * 1.12]); R.push((0.062 - 0.02 * sin(PI * clamp((u - 0.05) * 1.7)) * (u < 0.62 ? 1 : 0) + (o.club ?? 0) * sin(PI * clamp((u - 0.55) / 0.45))) * (u > 0.97 ? 0.5 : 1)); }
  shiny(k, o.tail, 46).dye((p) => { const u = (p[2] + 0.05) / 1.12, j = (u * 10) % 1, top = clamp((p[1] - (0.1 - 0.05 * u) + 0.01) * 26); return mixc(mixc(o.tail2, o.tail, top), o.band, max(j > 0.9 || j < 0.06 ? 0.85 : 0, o.stripe ? clamp(1 - abs(p[0]) / 0.016) * top * 0.9 : 0)); }, () => k.tube(P, R, { n: 12, crease: 180 }));
  for (const s of [1, -1]) k.mat(o.band, { lay: 'plain' }).tube([[s * 0.014, 0.05, 1.06], [s * 0.03, 0.05, 1.12]], [0.012, 0.004], { n: 5 });
  for (const s of [1, -1]) shiny(k, o.eye).dye((p) => mixc(o.eye, o.eye2, clamp(0.5 - (p[1] - 0.11) * 9)), () => k.ball(0.092, 0.096, 0.09, { x: s * 0.068, y: 0.11, z: -0.5, d: 3 })); shiny(k, o.face ?? o.chest2, 40).ball(0.052, 0.05, 0.045, { y: 0.055, z: -0.565, d: 2 });
  legs(k, 0x1e1a1c, [[-0.34, -0.2], [-0.26, -0.02], [-0.18, 0.16]], { x: 0.07, y: 0.02, w: 0.24, r: 0.014, lift: -0.02, low: -0.12 });
});

/* ---------- beetles ---------- */
// A body of three domes: wing cases that wear a picture from above, the shield and the head.
const top = (cx, cz, rx, rz, U = 0.5, V = 0.5) => (p) => [0.5 + ((p[0] - cx) / rx) * U * 0.98, 0.5 + ((p[2] - cz) / rz) * V * 0.98];
const beetle = (seed, o) => K(seed, 1.32, (k) => {
  const w = o.w ?? 0.36; shiny(k, o.tint, o.flag ?? 50).dress('w_beetle', top(0, 0.18, w, 0.52), () => { k.ball(w, 0.235, 0.52, { y: 0.09, z: 0.18, d: 4 }); });
  shiny(k, o.shield, o.flag ?? 50).dye((p) => mixc(o.shield, o.shield2 ?? o.shield, clamp((p[1] - 0.12) * 5)), () => { k.ball(w * 0.95, 0.2, 0.2, { y: 0.09, z: -0.35, d: 3 }); k.ball(w * 0.55, 0.12, 0.13, { y: 0.09, z: -0.58, d: 3 }); });
  k.mat(o.shield2 ?? o.shield, { lay: 'plain', flag: 40 }).cut([[-0.05, 0], [0.05, 0], [0, 0.09]], 0.02, { x: 0, y: 0, z: 0 }); eyes(k, w * 0.5, 0.11, -0.6, 0.034, 0x0e0b0f);
  legs(k, o.leg, [[-0.36, -0.22, 1], [-0.02, 0.06, 1.05], [0.2, 0.26, 1.05]], { x: w * 0.62, y: 0.02, w: 0.42, r: 0.034, lift: 0.08, low: -0.07 }); for (const s of [1, -1]) for (const [z, d, q] of [[-0.36, -0.22, 1], [-0.02, 0.06, 1.05], [0.2, 0.26, 1.05]]) for (const u of [0.35, 0.7]) { const x = w * 0.62 + 0.42 * q * lerp(0.5, 0.86, u), y = lerp(0.1, -0.05, u), zz = z + d * lerp(0.45, 0.86, u); k.mat(o.leg, { lay: 'plain' }).tube([[s * x, y, zz], [s * (x + 0.03), y - 0.01, zz + (d < 0 ? -0.045 : 0.045)]], [0.012, 0.002], { n: 4 }); }
  for (const s of [1, -1]) wire(k, [[s * w * 0.42, 0.09, -0.66], [s * (w * 0.42 + 0.1), 0.1, -0.74], [s * (w * 0.42 + 0.19), 0.1, -0.71]], [0.012, 0.01, 0.018], o.leg, { n: 5 });
  o.more(k);
});

/* ---------- grasshopper, cricket ---------- */
const hopper = (seed, plate, c, c2, o = {}) => K(seed, 0, (k) => {
  const G = (p) => { const n = noise(p[0] * 7, p[1] * 7, p[2] * 7, seed) * 0.5, ring = p[0] < 0.02 ? clamp(sin(p[0] * 58) * 2 - 0.8) * 0.28 : 0; return mixc(mixc(o.belly ?? c2, c, clamp((p[1] - 0.24) * 7 + n)), o.dark, ring); };
  shiny(k, c, 32).dye(G, () => { k.tube(bend3([[-0.78, 0.29, 0], [-0.5, 0.3, 0], [-0.18, 0.32, 0], [0.12, 0.35, 0], [0.24, 0.37, 0]], 4), (t) => [0.012, 0.085, 0.125, 0.15, 0.155][Math.min(4, Math.round(t * 4))] * 1, { n: 14, crease: 180 }); k.ball(0.17, 0.175, 0.15, { x: 0.26, y: 0.39, d: 3 }); k.ball(0.115, 0.16, 0.125, { x: 0.45, y: 0.37, d: 3 }); });
  for (const s of [1, -1]) k.mat(0xffffff, { lay: 'plain', flag: 28 }).plate(plate, (u, v) => { const a = lerp(-0.98 + (o.short ?? 0), 0.34, u), b = (120 - v * 256) * 0.0042; return [a, 0.44 + b + 0.02 * u, s * (0.155 - max(0, b) * 0.95 - (1 - u) * 0.05)]; }, { nu: 6, nv: 3, part: [0, 0.33, 1, 0.65] });
  for (const s of [1, -1]) {
    const thigh = bend3([[0.02, 0.32, s * 0.17], [-0.18, 0.5, s * 0.23], [-0.42, 0.75, s * 0.27]], 5); shiny(k, c, 34).dye((p) => mixc(mixc(c, c2, clamp((p[1] - 0.4) * 1.6)), o.dark, clamp(sin((p[0] - p[1]) * 52) * 1.5 - 0.7) * 0.5), () => k.tube(thigh, (t) => 0.034 + 0.052 * sin(PI * clamp(t * 0.9 + 0.12)) * (1 - t * 0.45), { n: 10, crease: 180 })); k.ball(0.036, 0.036, 0.034, { x: -0.43, y: 0.76, z: s * 0.272, d: 2 });
    wire(k, [[-0.43, 0.76, s * 0.27], [-0.52, 0.4, s * 0.29], [-0.6, 0.03, s * 0.3]], [0.022, 0.017, 0.013], o.shin ?? c, { n: 6 }); wire(k, [[-0.6, 0.03, s * 0.3], [-0.53, 0.0, s * 0.31], [-0.45, 0.0, s * 0.32]], [0.015, 0.012, 0.005], o.shin ?? c, { n: 5 }); for (let i = 0; i < 6; i++) { const u = 0.2 + i * 0.12; k.mat(o.dark, { lay: 'plain' }).tube([[lerp(-0.43, -0.6, u), lerp(0.76, 0.03, u), s * 0.29], [lerp(-0.43, -0.6, u) - 0.045, lerp(0.76, 0.03, u) - 0.02, s * 0.3]], [0.008, 0.002], { n: 4 }); }
    for (const [x, d] of [[0.16, -0.06], [0.33, 0.08]]) { wire(k, [[x, 0.27, s * 0.13], [x + d * 0.6, 0.31, s * 0.27]], [0.026, 0.02], c, { n: 6, m: 2 }); wire(k, [[x + d * 0.6, 0.31, s * 0.27], [x + d, 0.06, s * 0.32], [x + d + 0.07, 0, s * 0.34]], [0.017, 0.012, 0.005], c, { n: 5 }); }
    shiny(k, o.eye ?? 0x3a2417).ball(0.043, 0.06, 0.03, { x: 0.49, y: 0.435, z: s * 0.1, d: 2 }); wire(k, o.long ? [[0.53, 0.5, s * 0.04], [0.66, 0.86, s * 0.12], [0.36, 1.2, s * 0.22], [-0.14, 1.28, s * 0.3]] : [[0.53, 0.5, s * 0.04], [0.68, 0.68, s * 0.1], [0.86, 0.76, s * 0.15]], [0.011, 0.007, 0.003], o.long ? o.dark : o.shin ?? c, { n: 5 });
    wire(k, [[0.53, 0.28, s * 0.05], [0.58, 0.2, s * 0.06], [0.54, 0.15, s * 0.05]], [0.012, 0.009, 0.004], c2, { n: 4 }); if (o.long) wire(k, [[-0.74, 0.31, s * 0.04], [-0.92, 0.36, s * 0.1], [-1.08, 0.34, s * 0.15]], [0.014, 0.008, 0.002], o.dark, { n: 5 });
  }
});

const HARD = { tint: 0x7a5a48, shield: 0x231712, shield2: 0x4a3226, leg: 0x1c1310 }, RED = { tint: 0xc07a54, shield: 0x4b2114, shield2: 0x7c3d27, leg: 0x33170f };
const BUGS = {
  white: butterfly(31, 'w_white', { body: 0x5b5a60, belly: 0xcfcbbb, club: 0x4a4650 }), yellow: butterfly(32, 'w_yellow', { body: 0x7c6534, belly: 0xdcc268, club: 0x9a5a4a }), tiger: butterfly(33, 'w_tiger', { body: 0x241e22, belly: 0xe0d296, rings: 0x2a2226 }), swallow: butterfly(34, 'w_swallow', { body: 0x15161c, belly: 0x1f2a30 }), rainbow: butterfly(35, 'w_morpho', { body: 0x1d1a22, belly: 0x3a3038 }), moth: butterfly(45, 'w_moth', { body: 0xf3efe2, belly: 0xe9e4d2, y0: 107, fat: 1.7, hairy: 2, feather: 0xb08a4a, club: 0x8a4a56 }),
  darter: dragonfly(36, 'w_darter', { chest: 0x8a3a22, chest2: 0xb4552e, tail: 0x9c2f1e, tail2: 0x7c2418, band: 0x481410, eye: 0x7a2418, eye2: 0xa8683f, club: 0.012, face: 0xa5422a }), emperor: dragonfly(37, 'w_emperor', { chest: 0x6f9a4a, chest2: 0x8db45c, tail: 0x3a7196, tail2: 0x74a0b0, band: 0x1c2024, stripe: 1, eye: 0x2c5f74, eye2: 0x86a866, club: 0.006, face: 0xb7bf62 }),
  hopper: hopper(38, 'w_hopper', 0x6b9038, 0x9cb760, { belly: 0xc9cf8c, dark: 0x3d5423, shin: 0xa86a4a, eye: 0x4a2c1c }), cricket: hopper(39, 'w_cricket', 0x4a3527, 0x745842, { belly: 0xa58a66, dark: 0x1f1512, long: 1, short: 0.2, eye: 0x120d10 }),
  ladybird: K(40, 0.9, (k) => {
    shiny(k, 0xffffff).dress('w_ladybird', (p) => [0.5 + (p[0] / 0.5) * (105 / 256), (143 + ((p[2] - 0.07) / 0.47) * 97) / 256], () => k.ball(0.5, 0.34, 0.47, { y: 0.08, z: 0.07, d: 4, floor: 0.0 })); shiny(k, 0xffffff).dress('w_ladybird', (p) => [0.5 + (p[0] / 0.31) * (63 / 256), (32 + ((p[2] + 0.4) / 0.15) * 25) / 256], () => k.ball(0.31, 0.19, 0.15, { y: 0.08, z: -0.4, d: 3 }));
    shiny(k, INK).ball(0.15, 0.1, 0.09, { y: 0.07, z: -0.54, d: 3 }); for (const s of [1, -1]) { k.mat(0xefe6d2, { lay: 'plain' }).ball(0.022, 0.014, 0.022, { x: s * 0.075, y: 0.15, z: -0.56, d: 1 }); wire(k, [[s * 0.08, 0.08, -0.6], [s * 0.14, 0.09, -0.68], [s * 0.18, 0.09, -0.72]], [0.009, 0.007, 0.016], 0x5a3a24, { n: 5 }); } eyes(k, 0.12, 0.09, -0.56, 0.026, 0x0b090d); legs(k, INK, [[-0.28, -0.14], [0.02, 0.03], [0.24, 0.18]], { x: 0.36, y: 0.02, w: 0.26, r: 0.024, lift: 0.0, low: -0.05 });
  }),
  stag: beetle(41, { ...HARD, more: (k) => { for (const s of [1, -1]) { wire(k, [[s * 0.11, 0.1, -0.66], [s * 0.27, 0.12, -0.8], [s * 0.34, 0.12, -1.0], [s * 0.28, 0.12, -1.2], [s * 0.1, 0.12, -1.32]], [0.058, 0.056, 0.046, 0.034, 0.008], 0x2b1a14, { n: 9, flag: 52 }); wire(k, [[s * 0.33, 0.12, -0.98], [s * 0.24, 0.12, -1.03], [s * 0.16, 0.12, -1.05]], [0.036, 0.022, 0.005], 0x2b1a14, { n: 7, flag: 52 }); for (const z of [-1.1, -1.18]) wire(k, [[s * 0.3, 0.12, z], [s * 0.24, 0.12, z - 0.01]], [0.018, 0.003], 0x2b1a14, { n: 5, m: 2 }); } } }),
  rhino: beetle(42, { ...RED, w: 0.4, more: (k) => { wire(k, [[0, 0.12, -0.6], [0, 0.18, -0.8], [0, 0.3, -1.0], [0, 0.42, -1.14]], [0.075, 0.058, 0.047, 0.042], 0x3a1b12, { n: 10, flag: 52 }); for (const s of [1, -1]) { wire(k, [[0, 0.41, -1.12], [s * 0.1, 0.47, -1.22], [s * 0.21, 0.49, -1.28]], [0.043, 0.032, 0.007], 0x3a1b12, { n: 8, flag: 52 }); wire(k, [[s * 0.05, 0.45, -1.17], [s * 0.07, 0.5, -1.26]], [0.026, 0.005], 0x3a1b12, { n: 6, flag: 52, m: 2 }); } wire(k, [[0, 0.25, -0.38], [0, 0.36, -0.48], [0, 0.42, -0.58]], [0.052, 0.034, 0.018], 0x3a1b12, { n: 9, flag: 52 }); for (const s of [1, -1]) wire(k, [[0, 0.415, -0.57], [s * 0.05, 0.43, -0.63]], [0.018, 0.004], 0x3a1b12, { n: 6, m: 2 }); } }),
  cicada: K(43, 1.32, (k) => {
    const M = (p) => { const x = abs(p[0]), n = noise(p[0] * 9, p[1] * 9, p[2] * 9, 5), on = clamp((sin(x * 34 + p[2] * 11) + sin(p[2] * 27 + 1.4) + n * 1.6 - 0.5) * 2.2); return mixc(0x181a17, 0x6f8a4a, on); };
    shiny(k, 0x1b1d1a, 46).dye(M, () => { k.ball(0.27, 0.19, 0.27, { y: 0.09, z: -0.22, d: 4 }); k.ball(0.285, 0.15, 0.12, { y: 0.08, z: -0.5, d: 4 }); }); shiny(k, 0x1c1a19, 42).dye((p) => mixc(0x1c1a19, 0xc3c9bd, clamp(sin(p[2] * 40) * 2.4 - 1.2) * 0.75), () => k.tube(bend3([[0, 0.08, 0.0], [0, 0.085, 0.2], [0, 0.075, 0.42], [0, 0.06, 0.6]], 5), (t) => 0.2 * sqrt(1 - t * t * 0.985), { n: 16, crease: 180 }));
    const w = 1.12 / 250; for (const s of [1, -1]) k.mat(0xffffff, { lay: 'plain', flag: 44 }).plate('w_cicada', (u, v) => { const a = (u * 256 - 8) * w, b = (66 - v * 256) * w, g = 0.2; return [s * (0.17 + a * sin(g) + b * cos(g) * 0.86), 0.25 - max(0, b + 0.12) * 0.72 - a * 0.1, -0.32 + a * cos(g) - b * sin(g)]; }, { nu: 6, nv: 4, part: [0, 0, 1, 0.49] });
    for (const s of [1, -1]) shiny(k, 0x5a2a1e).ball(0.066, 0.064, 0.062, { x: s * 0.27, y: 0.12, z: -0.53, d: 3 }); for (const [x, z] of [[0, -0.56], [0.045, -0.53], [-0.045, -0.53]]) shiny(k, 0xb23a28).ball(0.016, 0.014, 0.016, { x, y: 0.225, z, d: 1 }); legs(k, 0x33382a, [[-0.42, -0.16], [-0.26, 0.02], [-0.1, 0.14]], { x: 0.18, y: 0.0, w: 0.24, r: 0.026, lift: 0.0, low: -0.06 }); for (const s of [1, -1]) wire(k, [[s * 0.1, 0.08, -0.6], [s * 0.13, 0.08, -0.7]], [0.008, 0.003], 0x1c1a19, { n: 4, m: 2 });
  }),
  firefly: K(44, 0.95, (k) => {
    shiny(k, 0xffffff, 40).dress('w_firefly', top(0, 0.1, 0.185, 0.43), () => k.ball(0.185, 0.13, 0.43, { y: 0.09, z: 0.1, d: 4 })); shiny(k, 0xb8604c, 40).dye((p) => mixc(0xb8604c, 0x2a1c1e, clamp(1.6 - abs(p[0]) / 0.045)), () => k.ball(0.175, 0.1, 0.12, { y: 0.09, z: -0.31, d: 3 })); shiny(k, INK).ball(0.09, 0.07, 0.07, { y: 0.07, z: -0.42, d: 2 }); eyes(k, 0.066, 0.075, -0.44, 0.036, 0x0d0a0e);
    k.mat(0xf0f2a0, { lay: 'plain', flag: 255 }).ball(0.115, 0.085, 0.1, { y: 0.045, z: 0.52, d: 3 }); k.mat(0xdfe88a, { lay: 'plain', flag: 225 }).ball(0.13, 0.08, 0.06, { y: 0.04, z: 0.43, d: 2 }); for (const s of [1, -1]) wire(k, [[s * 0.04, 0.09, -0.47], [s * 0.13, 0.12, -0.6], [s * 0.26, 0.13, -0.66]], [0.012, 0.011, 0.005], INK, { n: 5 }); legs(k, INK, [[-0.28, -0.12], [-0.12, 0.04], [0.02, 0.14]], { x: 0.1, y: 0.02, w: 0.2, r: 0.017, lift: 0.0, low: -0.05 });
  }),
  // The cotton fly of the snow land: a tuft of white wool with four milky wings.
  snowfly: K(46, 0.85, (k) => {
    fur(k, 0xf3f5f5).dye((q) => mixc(0xccd6de, 0xfbfcfb, clamp(0.35 + q[1] * 2.6 + noise(q[0] * 11, q[1] * 11, q[2] * 11, 4) * 0.3)), () => { k.ball(0.17, 0.14, 0.23, { y: 0.1, z: 0.16, d: 3 }); for (let i = 0; i < 34; i++) { const a = i * 2.39996, h = 1 - (i + 0.5) / 20, r = sqrt(max(0, 1 - h * h)), q = 0.05 + 0.026 * k.q(); k.ball(q, q, q, { x: r * cos(a) * 0.17, y: 0.1 + h * 0.12, z: 0.17 + r * sin(a) * 0.23, d: 2 }); } });
    shiny(k, 0x5d7186, 36).ball(0.085, 0.085, 0.12, { y: 0.1, z: -0.12, d: 3 }); k.ball(0.06, 0.055, 0.055, { y: 0.1, z: -0.26, d: 2 }); eyes(k, 0.045, 0.11, -0.28, 0.024); const w = 0.86 / 246; for (const s of [1, -1]) for (const [part, y0, z0, g] of [[[0, 0, 1, 0.46], 64, -0.14, 0.28], [[0, 0.52, 1, 0.92], 164, -0.04, -0.12]]) k.mat(0xffffff, { lay: 'plain' }).plate('w_snowfly', (u, v) => { const a = (u * 256 - 6) * w, b = (v * 256 - y0) * w; return [s * a, 0.16 + a * 0.26, z0 + b - a * g]; }, { nu: 5, nv: 2, part });
    for (const s of [1, -1]) wire(k, [[s * 0.025, 0.13, -0.29], [s * 0.09, 0.17, -0.4], [s * 0.19, 0.18, -0.47]], [0.009, 0.007, 0.004], 0x44566a, { n: 5 }); legs(k, 0x44566a, [[-0.2, -0.08], [-0.1, 0.05]], { x: 0.05, y: 0.04, w: 0.16, r: 0.011, lift: 0, low: -0.06 });
  }),
};
export default Object.fromEntries(Object.entries(BUGS).map(([k, v]) => ['bug_' + k, v]));
