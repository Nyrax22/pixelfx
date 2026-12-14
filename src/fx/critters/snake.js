import { fit, hex, mix, clamp, wrap, lerp, smooth, cycle, P, TAU } from "../../core/index.js";
import { Grid, Swarm, shift, shadow } from "./_lib.js";

export const meta = {
  name: "Snake",
  desc: "A snake slithers along the floor, humps rolling back down its patterned body, dust puffing, tongue flicking. rear: it rears up like a cobra, hood spread, swaying.",
  tags: ["critter", "snake", "reptile", "ground", "loop"],
  size: [136, 56],
  origin: [68, 48],
  duration: 2.4,
  loop: true,
  fps: 30,
  bg: "ground",
  options: {
    palette: ["#081410", "#123a1e", "#1d5e2a", "#2f8a36", "#5cb848", "#a8e070", "#e8ffc0"],
    belly: ["#4a3a14", "#b08a34", "#f0d878"],
    rear: false,
    seed: 1,
  },
};

const D = meta.duration, HEAD = 30, LEN = 70, GRID = new Grid(-44, -24, 88, 26), SWARM = new Swarm();
const TONGUE = hex("#e8304a"), DUST = hex("#8a7f92");
const K = TAU / 30, W = (TAU * 2) / D;

// the body's centre height u px behind the head: humps rolling back toward the tail, the neck raised to the head
function lift(u, t) {
  const wave = Math.max(0, Math.sin(K * u - W * t)) ** 0.85, env = smooth(8, 18, u) * (1 - smooth(LEN - 14, LEN - 2, u));
  const neck = u < 12 ? 6 * (1 - u / 12) ** 2 : 0;
  return 7 * wave * env + neck;
}
const radius = (u) => (u < 6 ? 3.3 : lerp(3.4, 0.6, ((u - 6) / (LEN - 6)) ** 1.3));
// the head's bob with the rhythm, and the tongue's flicks: two bursts of three a loop
const bob = (t) => 0.8 * Math.sin(W * t);
function tongue(t) {
  for (const t0 of [0.3, 1.5]) {
    const k = (t - t0) / 0.5;
    if (k >= 0 && k < 1) return Math.max(0, Math.sin(k * Math.PI * 3)) ** 0.6;
  }
  return 0;
}

function snake(g, C, B, t) {
  g.clear();
  const hb = bob(t);
  // the body, column by column from the tail to the neck: lit along its back, a gold belly, dark diamonds, glints on the humps
  for (let u = LEN; u >= 2; u -= 0.5) {
    const x = HEAD - u, r0 = radius(u), cy = -r0 - lift(u, t) + (u < 12 ? hb * (1 - u / 12) : 0), hump = lift(u, t);
    // keep the body as thick across its slope as along the floor
    const slope = (lift(u + 0.5, t) - lift(u - 0.5, t)), r = r0 * Math.sqrt(1 + slope * slope);
    for (let y = Math.floor(cy - r); y <= Math.ceil(cy + r); y++) {
      const v = (y + 0.5 - cy) / r;
      if (Math.abs(v) > 1) continue;
      let c = v < -0.5 ? C[4] : v < 0.1 ? C[3] : v < 0.45 ? C[2] : v < 0.8 ? B[1] : B[0];
      const dm = Math.abs(((u + 2) % 7) - 3.5) / 3.5 + Math.abs(v + 0.25) / 0.55;
      if (dm < 0.85 && v < 0.35 && u > 4) c = dm < 0.5 ? C[1] : C[2];
      if (v < -0.62 && hump > 4.5 && dm >= 0.85) c = hump > 6 ? C[6] : C[5];
      if (v > 0.45 && v < 0.8 && Math.floor(u) % 3 === 0) c = B[2];
      g.set(x, y, c);
    }
  }
  // the head: a blunt wedge raised off the floor, lit on top, an eye with a slit pupil, a nostril, a mouth line
  const hx = HEAD + 2, hy = -9.5 + hb;
  g.shade(hx - 5, hy - 4, hx + 6, hy + 4, (x, y) => {
    const dx = (x - hx) / (x > hx ? 5.6 : 4.6), dy = (y - hy) / (3.6 - Math.max(0, x - hx) * 0.18);
    if (dx * dx + dy * dy > 1) return 0;
    if (dy > 0.55) return B[1];
    return dy < -0.3 ? (dx < 0.3 ? C[5] : C[4]) : C[3];
  });
  g.line(hx - 1, hy + 1.5, hx + 5, hy + 1.2, C[1]);
  g.set(hx + 1, hy - 2, C[0]); g.set(hx + 2, hy - 2, B[2]); g.set(hx + 1, hy - 1, B[2]); g.set(hx + 2, hy - 1, C[0]);
  g.set(hx + 1, hy - 3, C[6]);
  g.set(hx + 5, hy - 1, C[1]);
  g.outline(C[0]);
}

// ---------- rearing: the head held high on an S of neck, hood spread, the rest of it coiled along the floor ----------
const RLEN = 86, RGRID = new Grid(-48, -42, 96, 44);
let BEST = null;
const bez = (a, b, c, d, s) => { const m = 1 - s; return m * m * m * a + 3 * m * m * s * b + 3 * m * s * s * c + s * s * s * d; };
// thick through the neck, tapering down the coils to a fine tail
const rRad = (u) => (u < 4 ? 3.2 : u < 34 ? lerp(3.2, 4, smooth(4, 20, u)) : lerp(4, 0.6, ((u - 34) / (RLEN - 34)) ** 1.1));
// the neck as two curves (head down to a forward bulge, then back to the floor), swaying slowly; points every ~0.4 px
function rearPath(t) {
  const sw = Math.sin((t / D) * TAU), hb = 0.8 * Math.sin(W * t);
  const H = [17 + 1.8 * sw, -27 + hb], M = [13.5 + 0.7 * sw, -13 + 0.4 * hb], G = [10, -4];
  const segs = [[H, [H[0] - 5, H[1] + 2], [M[0] - 3, M[1] - 5], M], [M, [M[0] + 3, M[1] + 5], [G[0] + 7, G[1]], G]];
  const pts = [[H[0], H[1], 0]];
  let u = 0, px = H[0], py = H[1];
  for (const [a, b, c, d] of segs)
    for (let i = 1; i <= 44; i++) {
      const k = i / 44, x = bez(a[0], b[0], c[0], d[0], k), y = bez(a[1], b[1], c[1], d[1], k);
      u += Math.hypot(x - px, y - py);
      pts.push([x, y, u]);
      (px = x), (py = y);
    }
  return { pts, UN: u, H, G, sw, hb };
}
// humps rolling back along the coils on the floor, v px past where the neck comes down
function rLift(v, t, len) {
  const wave = Math.max(0, Math.sin(K * v - W * t)) ** 0.85, env = smooth(4, 12, v) * (1 - smooth(len - 12, len - 2, v));
  return 5 * wave * env;
}
// one scale of the body at v (-1 back .. 1 belly) and u px behind the head: the same pattern as the slithering body
function scaleAt(C, B, v, u, hump) {
  let c = v < -0.5 ? C[4] : v < 0.1 ? C[3] : v < 0.45 ? C[2] : v < 0.8 ? B[1] : B[0];
  const dm = Math.abs(((u + 2) % 7) - 3.5) / 3.5 + Math.abs(v + 0.25) / 0.55;
  if (dm < 0.85 && v < 0.35 && u > 4) c = dm < 0.5 ? C[1] : C[2];
  if (v < -0.62 && hump > 4.5 && dm >= 0.85) c = hump > 6 ? C[6] : C[5];
  if (v > 0.45 && v < 0.8 && Math.floor(u) % 3 === 0) c = B[2];
  return c;
}
function rearing(g, C, B, t) {
  g.clear();
  const R = rearPath(t), { pts, UN, H, G } = R, len = RLEN - UN, list = [];
  // the neck: its belly faces forward, the scales on its back catch the light
  for (let i = 0; i < pts.length; i++) {
    const a = pts[Math.max(0, i - 1)], b = pts[Math.min(pts.length - 1, i + 1)], L = Math.hypot(b[0] - a[0], b[1] - a[1]) || 1;
    const tx = (b[0] - a[0]) / L, ty = (b[1] - a[1]) / L;
    list.push({ x: pts[i][0], y: pts[i][1], r: rRad(pts[i][2]), nx: ty, ny: -tx, u: pts[i][2], hump: pts[i][2] > 3 ? 5 : 0 });
  }
  // the coils along the floor, out to the tail
  for (let v = 0.5; v <= len; v += 0.5) {
    const u = UN + v, r0 = rRad(u), h = rLift(v, t, len), sl = rLift(v + 0.5, t, len) - rLift(v - 0.5, t, len);
    list.push({ x: G[0] - v, y: -r0 - h, r: r0 * Math.sqrt(1 + sl * sl), nx: 0, ny: 1, u, hump: h + 2 });
  }
  // the hood first, flared behind the top of the neck: dark rim, lit upper left, a pair of pale-ringed eye spots
  const q = pts.find((e) => e[2] >= 11) || pts[0], breath = 0.5 + 0.5 * Math.sin((t / D) * TAU * 2);
  const cx = q[0] - 1.5, cy = q[1] - 1, rx = 8.8 + 0.6 * breath, ry = 10.5;
  const hw = (ny) => (Math.abs(ny) > 1 ? -1 : rx * Math.sqrt(1 - ny * ny) * (ny > 0 ? 1 - 0.5 * ny : 1));
  g.shade(cx - rx - 1, cy - ry - 1, cx + rx + 1, cy + ry + 1, (x, y) => {
    const ny = (y - cy) / ry, w = hw(ny), dx = x - cx;
    if (w < 0 || Math.abs(dx) > w) return 0;
    const edge = w - Math.abs(dx);
    if (edge < 1.1) return C[1];
    for (const s of [-1, 1]) {
      const ex = cx + s * rx * 0.62, ey = cy - ry * 0.22, d = Math.hypot((x - ex) / 1.6, (y - ey) / 1.5);
      if (d < 0.75) return C[0];
      if (d < 1.35) return B[2];
    }
    if (edge < 2.3) return C[2];
    // ribs fanning out from the neck under the skin
    if (ny > -0.6 && Math.abs(Math.abs(dx) - (2.2 + (ny + 0.6) * 2.4)) < 0.5) return C[2];
    return dx + (y - cy) * 0.6 < -2.5 ? C[4] : C[3];
  });
  // the body over it: each cell shaded from the nearest point of the spine, so the neck flows into the coils
  const n = g.w * g.h;
  if (!BEST || BEST.length !== n) BEST = new Float32Array(n);
  BEST.fill(9);
  for (const S of list) {
    for (let py = Math.floor(S.y - S.r); py <= Math.floor(S.y + S.r); py++)
      for (let px = Math.floor(S.x - S.r); px <= Math.floor(S.x + S.r); px++) {
        const dx = px + 0.5 - S.x, dy = py + 0.5 - S.y, d = Math.hypot(dx, dy) / S.r, i = g.idx(px, py);
        if (d > 1 || i < 0 || d >= BEST[i]) continue;
        BEST[i] = d;
        g.set(px, py, scaleAt(C, B, (dx * S.nx + dy * S.ny) / S.r, S.u, S.hump));
      }
  }
  // the head on top: a broad wedge, a hard brow over a gold slit eye, a nostril, the mouth line
  const hx = Math.round(H[0] + 3), hy = Math.round(H[1] - 1);
  g.shade(hx - 7, hy - 6, hx + 9, hy + 6, (x, y) => {
    const dx = (x - hx) / (x > hx ? 7.4 : 5.6), dy = (y - hy) / (4.6 - Math.max(0, x - hx) * 0.22);
    if (dx * dx + dy * dy > 1) return 0;
    if (dy > 0.5) return B[1];
    return dy < -0.35 ? (dx < 0.2 ? C[5] : C[4]) : C[3];
  });
  g.line(hx - 2, hy + 2, hx + 7, hy + 1.5, C[1]);
  // a heavy brow over a gold eye split by a black slit
  for (let k = -1; k <= 3; k++) g.set(hx + k, hy - 3, k < 3 ? C[1] : C[2]);
  g.set(hx + 1, hy - 2, B[2]); g.set(hx + 2, hy - 2, C[0]); g.set(hx + 3, hy - 2, B[2]);
  g.set(hx + 1, hy - 1, B[1]); g.set(hx + 2, hy - 1, C[0]); g.set(hx + 3, hy - 1, B[1]);
  g.set(hx - 1, hy - 4, C[6]); g.set(hx, hy - 4, C[6]);
  g.set(hx + 7, hy - 1, C[1]);
  g.outline(C[0]);
  return R;
}
function drawRearing(p, t, o, C, B) {
  const g = RGRID, R = rearing(g, C, B, t), hx = Math.round(R.H[0] + 3), hy = Math.round(R.H[1] - 1);
  // the tongue darts out of the raised head
  const e = tongue(t), tx = hx + 8, ty = hy + 2;
  if (e > 0.05) {
    const L = 7.5 * e, wig = Math.sin(t * 60) * 0.6 * e;
    p.line(tx, ty, tx + L, ty + wig, TONGUE);
    if (L > 3) p.px(tx + L + 1, ty + wig - 1, TONGUE), p.px(tx + L + 1, ty + wig + 1, TONGUE);
  }
  g.draw(p);
  // dust where the coils press back down
  const sw = SWARM.begin(t), len = RLEN - R.UN;
  cycle(t, D, 22, o.seed * 7 + 1, (r) => r.range(0.6, 1.1), (age, L, r) => {
    const born = wrap(t - age, D), m = r.int(0, 2), v = (Math.PI + W * born + m * TAU) / K;
    if (v < 12 || v > len - 8) return;
    const x = R.G[0] - v + r.range(-2, 2) - r.range(6, 16) * age;
    sw.add(P.SMOKE, x, -0.5 - age * r.range(3, 8), 0, 0, age, L, DUST, r.range(1.8, 3.4));
  });
  sw.draw(p);
  p.glow(hx + 2.5, hy - 1.5, 5, B[2], 0.4);
}

export function draw(p, time, o) {
  const t = shift(time, D, o.seed), C = fit(o.palette, 7), B = fit(o.belly, 3), hb = bob(t);
  if (o.rear) return drawRearing(p, t, o, C, B);
  // the tongue darts out, forked, and flicks back
  const e = tongue(t), tx = HEAD + 7.5, ty = -8.2 + hb;
  if (e > 0.05) {
    const L = 7 * e, wig = Math.sin(t * 60) * 0.6 * e;
    p.line(tx, ty, tx + L, ty + wig, TONGUE);
    if (L > 3) p.px(tx + L + 1, ty + wig - 1, TONGUE), p.px(tx + L + 1, ty + wig + 1, TONGUE);
  }
  const g = GRID;
  snake(g, C, B, t);
  g.draw(p);
  // dust scuffed along the floor where each hump presses back down, drifting off low and thin
  const sw = SWARM.begin(t);
  cycle(t, D, 26, o.seed * 7 + 1, (r) => r.range(0.6, 1.1), (age, L, r) => {
    const born = wrap(t - age, D), m = r.int(0, 2), u = (Math.PI + W * born + m * TAU) / K;
    if (u < 18 || u > LEN - 10) return;
    const x = HEAD - u + r.range(-2, 2) - r.range(6, 16) * age;
    sw.add(P.SMOKE, x, -0.5 - age * r.range(3, 8), 0, 0, age, L, DUST, r.range(1.8, 3.4));
  });
  sw.draw(p);
  // a glint in its eye
  p.glow(HEAD + 3.5, -11 + hb, 4, B[2], 0.35);
}

export function drawBack(p, time, o) {
  const t = shift(time, D, o.seed), C = fit(o.palette, 7);
  if (o.rear) {
    const R = rearPath(t), len = RLEN - R.UN;
    for (let v = 0; v <= len; v += 2) shadow(p, R.G[0] - v, -0.2, 2.2 + rRad(R.UN + v) * 0.4, 1.2, C[0], 0.5 * (1 - clamp(rLift(v, t, len) / 8)) + 0.1);
    shadow(p, R.H[0] + 2, -0.2, 7, 1.4, C[0], 0.22);
    shadow(p, R.G[0] + 3, -0.2, 6, 1.3, C[0], 0.4);
    return;
  }

  // a shadow along its length, softer under the humps
  for (let u = 2; u <= LEN; u += 2) {
    const h = lift(u, t), r = radius(u);
    shadow(p, HEAD - u, -0.2, 2.2 + r * 0.4, 1.2, C[0], 0.5 * (1 - clamp(h / 10)) + 0.1);
  }
  shadow(p, HEAD + 2, -0.2, 5, 1.2, C[0], 0.35);
}
