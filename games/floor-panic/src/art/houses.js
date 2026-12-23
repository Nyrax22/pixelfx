'use strict';
// The five buildings on the title: little night scenes, modelled in 3D and lit with lamps of their own, then packed as small PNGs with a palette.
//   node art/houses.js                 all five in the three dot sizes -> art/houses/<building>_<ten times the dots per unit>.png
//   node art/houses.js out.png 0,3 2 5     some of them side by side, 2 dots per unit, enlarged five times, to look at
// One unit is one unit of the menus. A picture is 50 x 56 units, the street lies 8 units above its lower edge; narrow cards show only the middle 29.
const fs = require('fs'), path = require('path'), SD = require('./sdf.js'), { RX, RY, RZ, Fr, Model, mul, render, noise3, hash, clamp } = SD, KIT = require('./kit.js'), { tx } = require('./tex.js');
const { sin, cos, PI, max, min, abs, hypot, sqrt, floor, exp, round } = Math;
const W0 = 50, H0 = 56, GY = 8, hex = c => [1, 3, 5].map(i => (parseInt(c.slice(i, i + 2), 16) / 255) ** 2.2), mix = (a, b, t) => a.map((v, i) => v + (b[i] - v) * t), sm = (a, b, x) => { x = clamp((x - a) / (b - a), 0, 1); return x * x * (3 - 2 * x) }, N = (x, y, s = 0) => noise3(x, y, s + .37), H = (a, b = 0, c = 0) => hash(a | 0, b | 0, c | 0);
const fbm = (x, y, s) => .55 * N(x, y, s) + .28 * N(x * 2.1, y * 2.1, s + 5) + .17 * N(x * 4.3, y * 4.3, s + 9);

// ================= the picture of one building =================
// B: {sky:[top, middle, horizon], far:[near, far colours], glow, amb:[from above, from below], sun:[[dir, colour]...], pt:[{p, c, r}], model(g, api), front(put...)}
function scene(B, D, SS = 3) {
  const W = round(W0 * D), HH = round(H0 * D), L = new Float32Array(W * HH * 3), E = new Float32Array(W * HH * 3), X = i => (i + .5) / D - W0 / 2, Y = j => H0 - GY - (j + .5) / D;
  const set = (i, j, c, a = 1) => { if (i < 0 || j < 0 || i >= W || j >= HH) return; const k = (j * W + i) * 3; for (let t = 0; t < 3; t++) L[k + t] += (c[t] - L[k + t]) * a }, add = (i, j, c, a = 1) => { if (i < 0 || j < 0 || i >= W || j >= HH) return; const k = (j * W + i) * 3; for (let t = 0; t < 3; t++) L[k + t] += c[t] * a };
  const each = f => { for (let j = 0; j < HH; j++) for (let i = 0; i < W; i++) f(i, j, X(i), Y(j)) };
  // ---- the sky: smoke lit from below, and two rows of dead houses in front of it ----
  const [s0, s1, s2] = B.sky.map(hex), fa = B.far.map(hex), wn = hex(B.win || '#ffb060');
  each((i, j, x, y) => { const t = clamp(1 - y / 48, 0, 1), n = fbm(x * .075 + B.seed, y * .16, 2), n2 = fbm(x * .075 + B.seed, (y + 1.1) * .16, 2); let c = mix(mix(s0, s1, sm(0, .62, t)), s2, t ** 3.2); const th = sm(.46, .72, n); c = mix(c, mix(s1, s2, .28 + t * .4).map(v => v * .55), th * .75); c = c.map((v, q) => v + s2[q] * clamp((n - n2) * 5, 0, 1) * (.1 + .5 * t)); if (B.skyf) c = B.skyf(x, y, c, t) || c; set(i, j, c) });
  for (const [q, w, h0, h1, col, u] of [[0, 5.2, 13, 27, fa[1], .35], [1, 6.4, 7, 19, fa[0], .16]]) each((i, j, x, y) => { const b = floor((x + 40 + q * 3.1) / w), e = (x + 40 + q * 3.1) - b * w, r = H(b, q, B.seed * 7), h = h0 + (h1 - h0) * r; if (e < .3 * w * H(b, q + 4) || y > h) return; const top = h - y; if (top < 1.3 && H(floor(x / .9), b, q) < .45) return; let c = mix(col, s2, u * sm(14, 0, y)); const wx = floor(x / 1.05), wy = floor(y / 1.6), lx = x / 1.05 - wx, ly = y / 1.6 - wy; if (top > 1.6 && lx > .35 && ly > .4 && H(wx, wy, q + 11 + B.seed) < (q ? .1 : .07)) c = mix(c, wn, .85); set(i, j, c) });
  if (B.back) B.back({ each, set, add, X, Y, W, HH, D, L, E });
  // ---- the building ----
  const m = new Model(), F = new Fr([0, 0, 0], mul(RX(B.pitch == null ? 7 : B.pitch), RY(B.yaw == null ? -24 : B.yaw))), ids = new Map(), pal = [null], em = [0], met = [0];
  const col = c => { let k = ids.get(c); if (k == null) { k = pal.length; if (k > 250) throw new Error('too many colours'); ids.set(c, k); const q = /^(\*[\d.]*)?(\^)?(#.{6})$/.exec(c); if (!q) throw new Error(c); pal.push(hex(q[3])); em.push(q[1] ? +(q[1].slice(1) || 1) : 0); met.push(q[2] ? 1 : 0) } return k };
  const g = KIT(m, F, col, 1), P = (x, y, z) => F.at(x, y, z); B.model(g, { m, F, P, D, fine: D > 2.4, th: max(.2, .5 / D), at: (x, y, z, a = 0, k = 1) => KIT(m, new Fr([x, y, z], mul(RX(B.pitch == null ? 7 : B.pitch), RY(a))), col, k) });
  const f = render(m, { w: W, h: HH, ox: W / 2, oy: HH - GY * D, S: SS, sc: D, prio: {}, cov: .4 });
  const pts = (B.pt || []).map(l => ({ p: P(...l.p), c: l.c.map ? l.c : hex(l.c), r: l.r, k: l.k || 1 })), dirs = B.sun.map(([d, c, k]) => { const l = hypot(...d); return [d.map(v => v / l), hex(c).map(v => v * k)] }), a0 = hex(B.amb[0]), a1 = hex(B.amb[1]);
  each((i, j, x, y) => { const k = j * W + i, q = f.mat[k]; if (!q) return; const c = pal[q], nx = f.nx[k], ny = f.ny[k], nz = sqrt(max(0, 1 - nx * nx - ny * ny)), z = f.zz[k], ao = f.ao[k]; if (em[q]) { set(i, j, c.map(v => v * em[q])); for (let t = 0; t < 3; t++) E[k * 3 + t] = c[t] * em[q]; return }
    const u = .5 + .5 * ny, s = a0.map((v, t) => (v * u + a1[t] * (1 - u)) * (B.ak || 1)); for (const [d, l] of dirs) { const v = max(0, nx * d[0] + ny * d[1] + nz * d[2]); for (let t = 0; t < 3; t++) s[t] += l[t] * v }
    for (const l of pts) { const dx = l.p[0] - x, dy = l.p[1] - y, dz = l.p[2] - z, r = hypot(dx, dy, dz) || .01, v = max(0, (nx * dx + ny * dy + nz * dz) / r * .85 + .15) / (1 + (r / l.r) ** 2 * 2.2) * sm(l.r * 3.4, l.r * .6, r) * l.k; for (let t = 0; t < 3; t++) s[t] += l.c[t] * v * 3 }
    // the ground glows up the walls, smoke hides their feet
    const o = .28 + .72 * ao; set(i, j, c.map((v, t) => v * s[t] * o)) });
  // ---- the street in front: wet, it mirrors what stands on it ----
  const gc = hex(B.street || '#14161c'); each((i, j, x, y) => { if (y > -.6 - .5 * f_edge(x)) return; const d = -y, w = N(x * .7, y * 2.6, 40), my = round(HH - GY * D + (d * 1.15 - 1.1) * -D * 1.9 - 1), mi = clamp(round(i + (w - .5) * 3.2 * D * (.4 + d * .2)), 0, W - 1), k = (clamp(my, 0, HH - 1) * W + mi) * 3, wet = sm(.38, .62, fbm(x * .16, y * .5, 50 + B.seed)); let c = gc.map(v => v * (.62 + .6 * N(x * 1.4, y * 3, 44))); c = c.map((v, t) => v + L[k + t] * (.1 + .3 * wet) * exp(-d * .12)); if (d < 1.4) c = c.map((v, t) => v * .5 + s2[t] * .03); set(i, j, c) });
  function f_edge(x) { return N(x * .5, 3, 7) }
  // ---- everything in front of it, painted dot by dot ----
  if (B.front) B.front({ each, set, add, X, Y, W, HH, D, L, E, f, P });
  // ---- the light of lamps and windows spreads in the smoke ----
  const G = blur(E, W, HH, D * .75), G2 = blur(E, W, HH, D * 2.6), bl = B.bloom || 1; for (let i = 0; i < L.length; i++) L[i] += (G[i] * .5 + G2[i] * .75) * bl;
  const fg = hex(B.fog || B.sky[2]); each((i, j, x, y) => { const n = fbm(x * .11 + 3, y * .24, 60 + B.seed), a = (B.fk == null ? .55 : B.fk) * sm(11, -2, y) * sm(-6.5, -.5, y) * sm(.3, .62, n + .12); set(i, j, fg.map(v => v * .42), a) });
  // embers and rain
  if (B.over) B.over({ each, set, add, X, Y, W, HH, D });
  // darker towards the edges
  each((i, j, x, y) => { const v = 1 - .5 * sm(.55, 1.12, hypot(x / 29, (y - 21) / 34)) - .35 * sm(-3, -8, y), k = (j * W + i) * 3; for (let t = 0; t < 3; t++) L[k + t] *= v });
  const ex = B.exp || 1, px = Buffer.alloc(W * HH * 3); for (let i = 0; i < L.length; i++) { const v = L[i] * ex; px[i] = round(clamp(v < .55 ? v : .55 + (1 - exp(-(v - .55) / .45)) * .45, 0, 1) ** (1 / 2.2) * 255) } return { W, H: HH, px } }
function blur(S, W, H, s) { const r = Math.ceil(s * 2.6), k = []; let t = 0; for (let i = -r; i <= r; i++) { const v = exp(-i * i / 2 / s / s); k.push(v); t += v } const A = new Float32Array(S.length), O = new Float32Array(S.length);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const p = (y * W + x) * 3; for (let i = -r; i <= r; i++) { const q = x + i; if (q < 0 || q >= W) continue; const w = k[i + r] / t, a = (y * W + q) * 3; for (let c = 0; c < 3; c++) A[p + c] += S[a + c] * w } }
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) { const p = (y * W + x) * 3; for (let i = -r; i <= r; i++) { const q = y + i; if (q < 0 || q >= H) continue; const w = k[i + r] / t, a = (q * W + x) * 3; for (let c = 0; c < 3; c++) O[p + c] += A[a + c] * w } } return O }

// ================= parts =================
// a wall of bricks in three tones, with soot running down
const bricks = (a, b, c, s = 0, rh = 1.05, bw = 2.3) => tx([a, b, c], (x, y, z) => { const r = floor((y + 60) / rh), u = abs(x) > abs(z) * 9 ? z : x + z * .001, q = floor((u + 60 + (r % 2) * bw / 2) / bw), h = H(q, r, s); return h < .16 ? c : h < .42 ? b : a });
const flat = (a, b, t = .62, f = .5, s = 0) => tx([a, b], (x, y, z) => noise3(x * f + s, y * f * .7, z * f) > t ? b : a);
// a window cut into a wall. k: what is behind it. half size w x h, d deep. The glass is what you see at the end of the hole
const LIT = { warm: ['*1.35#ffb347', '*1.0#e8842a'], gold: ['*1.5#ffd070', '*1.1#f0a040'], cold: ['*1.5#d8ecff', '*1.0#8ab4e0'], tv: ['*1.1#7ab8ff', '*.8#4a78d8'], green: ['*1.15#b4e84a', '*.8#6aa82a'], pink: ['*1.25#ff9ad0', '*.95#d8609a'], amber: ['*1.4#ffa83a', '*1.0#e06a1a'], teal: ['*1.2#6affe0', '*.85#2ab8a8'] };
function win(g, x, y, z, w, h, d, k, o = {}) { const fr = o.fr || '#6a5a48', wall = o.wall || '#2a1a16', dk = o.dk || ['#141a28', '#222c42'], lt = LIT[k], s = o.s || 0, cols = [fr, wall, ...dk, ...(lt || []), '#7a5a3a', '#59402a', '#0c0a0c', '*.9#ff5a3a', '#a8a08c'];
  const f = tx(cols, (X, Y, Z) => { const side = o.side ? X : Z; const a = o.side ? Z : X, back = side < -d + .22; if (!back) return wall; const ax = abs(a), t = w < 1 ? .14 : .2; if (ax > w - t || abs(Y) > h - t) return fr;
    if (k === 'board') { const q = Y + a * (floor((Y + 9) / .95) % 2 ? .12 : -.1), r = ((q + 9) % .95 + .95) % .95; if (r > .2) return floor((q + 9) / .95) % 2 ? '#7a5a3a' : '#59402a'; return '#0c0a0c' }
    if (o.x !== 0 && ax < .13 || (o.y !== 0 && abs(Y - h * .12) < .13)) return fr;
    if (lt) { if (k !== 'tv' && o.man && hypot(a * 1.5 - o.man * .2, (Y - h * .05) * 1.5) < .62 || o.man && Y < -h * .02 && abs(a - o.man * .14) < w * .52) return '#0c0a0c'; const cu = o.cur ? ax > w * (.42 + .3 * (h - Y) / h / 2) && Y > -h * .8 : 0; return cu || Y < -h * .55 || noise3(a * 1.2 + s, Y, 2) > .72 ? lt[1] : lt[0] }
    if (o.eyes && abs(Y + h * .1) < .22 && (abs(a - .38) < .22 || abs(a + .38) < .22)) return '*.9#ff5a3a';
    return a * .7 + Y > .25 && a * .7 + Y < 1.05 ? dk[1] : dk[0] });
  o.side ? g.cut(x, y, z, d, h, w, f) : g.cut(x, y, z, w, h, d, f) }
// the dead in the street, from the models of the game: [x, y of the feet, height in units, looks to 1 right -1 left, who, what it does, picture of the movement]
const ZC = new Map(), ZT = () => require('./types.js');
const mob = (o, list, body, rim, lx = -.6) => { const b = hex(body), r = hex(rim); for (const [x, y, k, a, id = 'walk', an = 'walk', fr = 0] of list) { const sc = k * o.D / 17.5, key = [id, an, fr, sc].join(); let f = ZC.get(key); if (!f) { const w = Math.ceil(sc * 34), h = Math.ceil(sc * 30); ZC.set(key, f = render(ZT().build(id, an, fr), { w, h, ox: w / 2, oy: round(h - 2 * sc), S: 4, sc, cov: .34 })) }
  const X0 = round((x + W0 / 2) * o.D), Y0 = round((H0 - GY - y) * o.D); for (let v = 0; v < f.H; v++) for (let u = 0; u < f.W; u++) { const p = v * f.W + (a > 0 ? u : f.W - 1 - u); if (!f.mat[p]) continue; const nx = f.nx[p] * a, ny = f.ny[p], e = clamp((nx * lx + ny * .6 - .2) * 1.7, 0, 1); o.set(X0 + u - (f.W >> 1), Y0 + v - f.oy, mix(b, r, e * e * .8)) } } };
const embers = (o, n, s, c, no) => { const q = hex(c); for (let i = 0; i < n; i++) { const x = H(i, s) * W0 - W0 / 2, y = H(i, s, 3) ** 1.3 * 44; if (no && x > no[0] && x < no[1] && y > no[2] && y < no[3]) continue; const k = .35 + .65 * H(i, s, 5); o.set(floor((x + W0 / 2) * o.D), floor((H0 - GY - y) * o.D), q.map(v => v * 1.2), k) } };

// a fire: tongues that get thinner and redder towards the top
const flame = (o, x, y, w, h, s = 0, cs = ['#5a1408', '#c8400e', '#ff8a24', '#ffe08a']) => { const c = cs.map(hex); o.each((i, j, X, Y) => { const v = (Y - y) / h, u = (X - x) / w; if (v < 0 || v > 1.1 || abs(u) > .75) return; const n = N(X * 1.5 / max(1, w * .3) + s, (Y - y) * .7 - s, 70) - .5, t = 1 - v - (abs(u + n * .5 * v) * 2) ** 1.6 * (1 + v * .9) + n * .55; if (t < .06) return; const q = t > .62 ? 3 : t > .38 ? 2 : t > .2 ? 1 : 0; o.set(i, j, c[q].map(v => v * (q > 1 ? 1.5 : 1)), q ? 1 : .6); const k = (j * o.W + i) * 3; for (let e = 0; e < 3; e++) o.E[k + e] = c[q][e] * [.3, .8, 1.3, 1.5][q] }) };
// a soft cloud, k = how thick
const puff = (o, x, y, rx, ry, c, k = .6, s = 0) => { const q = hex(c); o.each((i, j, X, Y) => { const d = hypot((X - x) / rx, (Y - y) / ry); if (d < 1) { const n = fbm(X * .35 + s, Y * .5 + s, 80), a = sm(1, .2, d) * sm(.28, .7, n) * k; if (a > .02) o.set(i, j, q.map(v => v * (.7 + n * .8)), a) } }) };
// a beam of light from (x,y) in direction a (degrees, 0 = right, 90 = up), w = half its spread in degrees
const beam = (o, x, y, a, w, len, c, k = .4) => { const q = hex(c), ca = cos(a * PI / 180), sa = sin(a * PI / 180), t = Math.tan(w * PI / 180); o.each((i, j, X, Y) => { const u = (X - x) * ca + (Y - y) * sa, v = abs(-(X - x) * sa + (Y - y) * ca); if (u < 0 || u > len) return; const e = v / (.35 + u * t); if (e < 1) o.add(i, j, q, k * (1 - e * e) * (1 - u / len) * (.75 + .5 * N(X * .4, Y * .4, 90))) }) };
// words in 3 x 5 letters, every cell n dots, (x,y) = left upper corner in units
const FNT = { A: '010101111101101', B: '110101110101111', C: '011100100100011', E: '111100110100111', H: '101101111101101', L: '100100100100111', O: '111101101101111', P: '111101111100100', R: '110101110101101', T: '111010010010010', Y: '101101010010010', K: '101101110101101', S: '011100010001110', I: '111010010010111', 1: '010110010010111', 3: '111001011001111' };
const word = (o, w, x, y, c, { n = 1, down = 0, em = 0, dead = '' } = {}) => { const x0 = round((x + W0 / 2) * o.D), y0 = round((H0 - GY - y) * o.D), q = hex(c); [...w].forEach((ch, l) => { const f = FNT[ch]; if (!f) return; const off = dead.includes(String(l)); for (let r = 0; r < 5; r++) for (let k = 0; k < 3; k++) if (f[r * 3 + k] === '1') for (let a = 0; a < n; a++) for (let b = 0; b < n; b++) { const i = x0 + (down ? 0 : l * 4 * n) + k * n + a, j = y0 + (down ? l * 6 * n : 0) + r * n + b; if (off) { o.set(i, j, q.map(v => v * .12 + .01)); continue } o.set(i, j, q.map(v => v * (1 + em))); if (em) { const p = (j * o.W + i) * 3; for (let e = 0; e < 3; e++) o.E[p + e] = q[e] * em } } }) };
const ink = (w, u, v) => { if (u < 0 || v < 0 || v >= 5) return false; const i = floor(u / 4), k = floor(u - i * 4); return k < 3 && FNT[w[i]] ? FNT[w[i]][floor(v) * 3 + k] === '1' : false };
const line = (o, x0, y0, x1, y1, c, a = 1) => { const n = Math.ceil(max(abs(x1 - x0), abs(y1 - y0)) * o.D) + 1, q = hex(c); for (let i = 0; i <= n; i++) o.set(floor((x0 + (x1 - x0) * i / n + W0 / 2) * o.D), floor((H0 - GY - (y0 + (y1 - y0) * i / n)) * o.D), q, a) };

module.exports = { flame, puff, beam, word, ink, line, scene, W0, H0, win, bricks, flat, mob, embers, LIT, hex, mix, sm, N, H, fbm, tx, hypot };
if (require.main === module) {
  const { HOUSES } = require('./houses_list.js'), { quant, png8 } = require('./cards.js'), a = process.argv;
  if (a[2]) { const ids = (a[3] || '0,1,2,3,4').split(',').map(Number), D = +a[4] || 2, K = +a[5] || 5, t = Date.now(), S = ids.map(i => scene(HOUSES[i], D, +a[6] || 2)), w = S[0].W * K + 8, h = S[0].H * K, o = new Uint8Array(w * S.length * h * 4).fill(255); S.forEach((s, n) => { for (let y = 0; y < h; y++) for (let x = 0; x < s.W * K; x++) { const p = ((y / K | 0) * s.W + (x / K | 0)) * 3, q = (y * w * S.length + n * w + x) * 4; for (let c = 0; c < 3; c++) o[q + c] = s.px[p + c] } }); SD.png(w * S.length, h, o, a[2]); console.log(Date.now() - t, 'ms') }
  else { const WT = require('child_process'), d = path.join(__dirname, 'houses'); fs.mkdirSync(d, { recursive: true });
    if (process.env.HJ) { const [i, D] = process.env.HJ.split(',').map(Number), s = scene(HOUSES[i], D, 4), p = quant(s.px, s.W * s.H, 88), q = png8(p.idx, s.W, s.H, p.pal); fs.writeFileSync(path.join(d, i + '_' + D * 10 + '.png'), q); console.log(i, D, q.length) }
    else { const jobs = []; for (const D of [3, 2.5, 2]) for (let i = 0; i < 5; i++) jobs.push(i + ',' + D); const go = () => { const j = jobs.shift(); if (j) WT.spawn(process.execPath, [__filename], { env: { ...process.env, HJ: j }, stdio: 'inherit' }).on('exit', go) }; for (let k = 0; k < 4; k++) go() } } }
