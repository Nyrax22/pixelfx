// The statues the great ones sleep in: the very same bodies, held still in one pose and turned into the stone of the land they stand in.
import * as THREE from 'three';
import { geometry, meta, lazy } from './models.js';
import { Rig } from './poses2.js';
import { LOOKS } from './looks.js';
import { LAY } from './surface.js';
import { clamp, smooth } from '../core/math.js';

// How each of them stands. The boss wakes up in the same pose, so stone and flesh lie on top of each other.
export const STAND = {
  irontusk: ['howl', 0.5], warden: ['roar', 0.5], inkstag: ['windup', 0.8, 'slam'], widow: ['roar', 0.5], whitewolf: ['howl', 0.5], serpentFire: ['coil', 0.5], general: ['roar', 0.5], storm: ['roar', 0.5], titan: ['roar', 0.5],
};
// The stone of the six lands and of the shore: light and dark, moss (or snow, ash, seaweed) and how much of it, colour of the cracks.
const STONE = [
  { a: 0xbdb7a4, b: 0x66645a, m: [0x48632e, 0x74913f], k: 0.62 }, { a: 0xa5a897, b: 0x50564a, m: [0x3f5a2a, 0x6d8540], k: 0.82 }, { a: 0x9d9a98, b: 0x4b4950, m: [0x4c5442, 0x6d7258], k: 0.42 },
  { a: 0x828a95, b: 0x3a424d, m: [0xd3dde5, 0xeef3f7], k: 0.44 }, { a: 0x82726a, b: 0x352e2c, m: [0x8f8378, 0xada092], k: 0.4 }, { a: 0xcdc3ae, b: 0x767064, m: [0x55663a, 0x7c8850], k: 0.44 }, { a: 0xa9aa9b, b: 0x565c54, m: [0x47592f, 0x76834a], k: 0.62, sea: 1 },
];
// The clean, worked stone of the small figures.
const FINE = { a: 0xcfc8b8, b: 0x6e675d, m: [0x8d867a, 0xb8b0a2], k: -0.6 };
// The same stone as light: what a waking boss still wears for a moment.
export const rockOf = (land) => mix(hex(STONE[land].a), hex(STONE[land].b), 0.3).map((v) => (v / 255) ** 2.2 * 1.5);
export const EYE = { irontusk: 0xf0a83a, warden: 0xa8e06a, inkstag: 0xb79af4, widow: 0xf0584a, whitewolf: 0x8fdcf6, serpentFire: 0xff8a34, general: 0xf08a3a, storm: 0xf4dc7a, titan: 0x6fe0d0 };
const hex = (h) => [(h >> 16) & 255, (h >> 8) & 255, h & 255], mix = (a, b, k) => a.map((v, i) => v + (b[i] - v) * k);
// A soft, uneven field from -1 to 1.
const field = (x, y, z) => Math.sin(x * 2.1 + Math.sin(y * 1.7 + 1.3) * 1.4 + z * 0.6) * 0.5 + Math.sin(y * 3.3 + Math.sin(z * 2.9) * 1.2 + x * 1.1 + 2) * 0.3 + Math.sin(z * 6.1 + Math.sin(x * 5.3) * 1.1 + y * 2.3) * 0.2;

function paint(col, loc, i, S, x, y, z, ny, l, hid) { // one corner: stone, darker where it is hidden, stained where rain ran down, moss in patches where dust lies
  const f = field(x, y, z), up = Math.max(0, ny), th = 1.04 - S.k * (0.2 + 0.46 * up) - hid * 0.2 - (S.sea ? clamp(0.5 - y * 0.5) * 0.4 : 0), on = smooth(th - 0.12, th + 0.07, field(x * 1.35 + 4, y * 1.1, z * 1.35) * 0.62 + 0.5), run = (1 - Math.abs(ny)) * smooth(0.1, 0.7, field(x * 3.3, 0.3, z * 3.3)) * 0.2, dot = field(x * 9.1, y * 8.3, z * 9.7) > 0.72 ? 0.14 : 0;
  let c = mix(hex(S.b), hex(S.a), clamp(0.72 + l * 0.7 + f * 0.1 + ny * 0.1 - hid * 0.6 - run + dot, 0, 1.12)); if (on > 0) c = mix(c, mix(hex(S.m[0]), hex(S.m[1]), clamp(0.5 + field(x * 2.3, y * 2.3, z * 2.3) * 0.7 + up * 0.15 - hid * 0.4)), on * 0.92);
  for (let k = 0; k < 3; k++) col[i * 4 + k] = clamp(c[k], 0, 255); col[i * 4 + 3] = 0; loc[i * 4 + 1] = (loc[i * 4 + 1] & 224) | LAY.stone;
}
function finish(pos, nor, col, loc, index) { const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.BufferAttribute(pos, 3)); g.setAttribute('normal', new THREE.BufferAttribute(nor, 3, true)); g.setAttribute('acol', new THREE.BufferAttribute(col, 4, true)); g.setAttribute('aloc', new THREE.BufferAttribute(loc, 4, false)); g.setIndex(index); g.computeBoundingBox(); g.boundingSphere = g.boundingBox.getBoundingSphere(new THREE.Sphere()); return g; }

function carve(id, land) {
  const look = LOOKS[id], src = geometry(look.m), rig = meta(look.m), S = STONE[land] || FINE, [st, u, act] = STAND[id], R = new Rig(rig.rig, look, 1.3), M = R.M; R.act = act || ''; R.hot = 0; R.t = 1.1; R.again(st, 1); R.st = u; R.tick(0, true);
  const P = src.attributes.position.array, N = src.attributes.normal.array, C = src.attributes.acol.array, J = src.attributes.sidx.array, W = src.attributes.swgt.array, n = P.length / 3, pos = new Float32Array(n * 3), nor = new Int8Array(n * 3), col = new Uint8Array(n * 4), loc = new Uint8Array(src.attributes.aloc.array), eyes = new Uint8Array(n), ec = hex(EYE[id] || 0xf0b04a); let mean = 0; for (let i = 0; i < n; i++) mean += C[i * 4] + C[i * 4 + 1] + C[i * 4 + 2]; mean /= n * 765; for (const [a, b] of rig.eye || []) eyes.fill(1, a, b);
  for (let i = 0; i < n; i++) {
    const x = P[i * 3], y = P[i * 3 + 1], z = P[i * 3 + 2], a = N[i * 3] / 127, b = N[i * 3 + 1] / 127, c = N[i * 3 + 2] / 127, p = [0, 0, 0], q = [0, 0, 0]; for (let k = 0; k < 4; k++) { const w = W[i * 4 + k] / 255; if (!w) continue; const o = J[i * 4 + k] * 16; for (let r = 0; r < 3; r++) { p[r] += w * (M[o + r] * x + M[o + 4 + r] * y + M[o + 8 + r] * z + M[o + 12 + r]); q[r] += w * (M[o + r] * a + M[o + 4 + r] * b + M[o + 8 + r] * c); } } const l = Math.hypot(...q) || 1; for (let r = 0; r < 3; r++) { pos[i * 3 + r] = p[r]; nor[i * 3 + r] = (q[r] / l) * 127; }
    if (eyes[i]) { for (let k = 0; k < 3; k++) col[i * 4 + k] = ec[k]; col[i * 4 + 3] = 250; loc[i * 4 + 1] = LAY.plain; continue; }
    const lum = (C[i * 4] + C[i * 4 + 1] + C[i * 4 + 2]) / 765 - mean; paint(col, loc, i, S, ...p, q[1] / l, clamp(lum * 0.9, -0.3, 0.4), loc[i * 4 + 2] / 255);
  }
  return finish(pos, nor, col, loc, src.index);
}
// Plinths and broken columns come from tools/made/ruins.mjs in one grey; here they take the stone of the land.
function weather(name, land) {
  const src = geometry(name), S = STONE[land], P = src.attributes.position.array, N = src.attributes.normal.array, C = src.attributes.acol.array, n = P.length / 3, col = new Uint8Array(n * 4), loc = new Uint8Array(src.attributes.aloc.array); for (let i = 0; i < n; i++) { const g = C[i * 4 + 3]; if (g > 140) { for (let k = 0; k < 4; k++) col[i * 4 + k] = C[i * 4 + k]; continue; } if (g > 0 || (loc[i * 4 + 1] & 31) !== LAY.stone) { const m = g > 0 ? mix(hex(S.m[0]), hex(S.m[1]), clamp(0.5 + field(P[i * 3] * 2, P[i * 3 + 1] * 2, P[i * 3 + 2] * 2))) : [C[i * 4], C[i * 4 + 1], C[i * 4 + 2]]; for (let k = 0; k < 3; k++) col[i * 4 + k] = m[k]; col[i * 4 + 3] = 0; continue; } paint(col, loc, i, S, P[i * 3], P[i * 3 + 1], P[i * 3 + 2], N[i * 3 + 1] / 127, (C[i * 4] + C[i * 4 + 1] + C[i * 4 + 2]) / 765 - 0.58, loc[i * 4 + 2] / 255); }
  return finish(P, N, col, loc, src.index);
}
// A small figure of one of them on a turned wooden foot, for a shelf or a corner at home.
function figure(id) {
  const A = carve(id, -1), p = A.attributes.position.array, q = A.boundingBox, H = q.max.y - q.min.y, lo = q.min.y + H * 0.1, n = p.length / 3; let x0 = 1e9, x1 = -1e9, z0 = 1e9, z1 = -1e9; for (let i = 0; i < n; i++) if (p[i * 3 + 1] < lo) { x0 = Math.min(x0, p[i * 3]); x1 = Math.max(x1, p[i * 3]); z0 = Math.min(z0, p[i * 3 + 2]); z1 = Math.max(z1, p[i * 3 + 2]); }
  const cx = (x0 + x1) / 2, cz = (z0 + z1) / 2, s = Math.min(1.4 / H, 1.9 / Math.max(q.max.x - q.min.x, q.max.z - q.min.z)), r = Math.max(0.36, Math.hypot(x1 - x0, z1 - z0) * 0.5 * s * 0.86 + 0.1), h = 0.17, N = 28, L = [[0, h, 0, 1], [r * 0.9, h, 0, 1], [r * 0.9, h, 0.7, 0.7], [r * 0.95, h * 0.8, 1, 0.2], [r * 0.95, h * 0.42, 1, 0.2], [r * 0.9, h * 0.36, 1, -0.3], [r * 0.9, h * 0.3, 1, 0.3], [r, h * 0.22, 0.7, 0.7], [r, 0, 1, 0]];
  const m = L.length * N, pos = new Float32Array((n + m) * 3), nor = new Int8Array((n + m) * 3), col = new Uint8Array((n + m) * 4), loc = new Uint8Array((n + m) * 4), idx = []; for (let i = 0; i < n; i++) { pos[i * 3] = (p[i * 3] - cx) * s; pos[i * 3 + 1] = (p[i * 3 + 1] - q.min.y) * s + h; pos[i * 3 + 2] = (p[i * 3 + 2] - cz) * s; } nor.set(A.attributes.normal.array); col.set(A.attributes.acol.array); loc.set(A.attributes.aloc.array);
  L.forEach(([a, y, u, v], j) => { for (let i = 0; i < N; i++) { const t = (i / N) * Math.PI * 2, k = n + j * N + i, c = j === 5 || j === 6 ? [74, 48, 32] : [122, 82, 54], w = 1 / Math.hypot(u, v); pos.set([Math.cos(t) * a, y, Math.sin(t) * a], k * 3); nor.set([Math.cos(t) * u * w * 127, v * w * 127, Math.sin(t) * u * w * 127], k * 3); col.set([...c, 0], k * 4); loc.set([0, LAY.wood, j > 7 ? 150 : j === 1 || !j ? 215 : 240, 255], k * 4); if (j) { const b = n + (j - 1) * N, o = (i + 1) % N; idx.push(b + i, b + o, k, b + o, k - i + o, k); } } });
  const I = new Uint32Array(A.index.count + idx.length); I.set(A.index.array); I.set(idx, A.index.count); const g = finish(pos, nor, col, loc, new THREE.BufferAttribute(I, 1)); A.dispose(); return g;
}
for (const id in STAND) lazy.set('fig_' + id, () => figure(id)); for (const id in STAND) for (let b = 0; b < STONE.length; b++) lazy.set(`statue_${id}_${b}`, () => carve(id, b)); for (const n of ['plinth', 'ruin_a', 'ruin_b', 'ruin_c']) for (let b = 0; b < STONE.length; b++) lazy.set(`${n}_${b}`, () => weather(n, b));

