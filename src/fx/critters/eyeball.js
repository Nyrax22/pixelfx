import { fit, hex, mix, clamp, wrap, lerp, ease, rng, TAU } from "../../core/index.js";
import { Grid, shift, shadow, curve } from "./_lib.js";

export const meta = {
  name: "Eyeball",
  desc: "A bloodshot eyeball floats in fleshy lids, its iris snapping between looks, blinking, nerve swaying. grow scales it at full detail; brood adds lesser eyes; slit, a cat's pupil.",
  tags: ["critter", "eyeball", "eye", "monster", "spooky", "float", "loop"],
  size: [96, 108],
  origin: [48, 100],
  duration: 3.2,
  loop: true,
  fps: 30,
  bg: "ground",
  options: {
    palette: ["#2a1420", "#6a3040", "#b07078", "#dcbcb4", "#f4e9de", "#ffffff"],
    flesh: ["#1e0c16", "#4a1a2c", "#7c2c40", "#b04a58", "#e07a80"],
    iris: ["#0c2a14", "#1f6a2a", "#3fae3a", "#9be05a", "#e8ffb0"],
    hover: 48,
    grow: 1,
    brood: 0,
    slit: false,
    seed: 1,
  },
};

const D = meta.duration, R = 13, VEIN = hex("#c42a3a");
// the eye's canvases, grown with it: the ball, the nerve hanging off it, the brood round it
const GRIDS = new Map();
function grids(k, hover) {
  const key = `${k}:${hover}`;
  if (!GRIDS.has(key)) {
    if (k === 1) GRIDS.set(key, [new Grid(-18, -18, 36, 38), new Grid(-20, -70, 40, 64), new Grid(-28, -28, 56, 56)]);
    else {
      const r = Math.ceil(18 * k + 2), r2 = Math.ceil(R * k + 14 * Math.sqrt(k) + 6);
      GRIDS.set(key, [new Grid(-r, -r, r * 2, r * 2 + 2), new Grid(-r - 6, -hover - r - 6, r * 2 + 12, hover + r + 8), new Grid(-r2, -r2, r2 * 2, r2 * 2)]);
    }
  }
  return GRIDS.get(key);
}
// where it looks: snaps between targets with a little overshoot, holds, snaps on
const LOOKS = [[0, 0, 0], [0.55, 4.2, -1.2], [1.15, -4.4, 0.8], [1.95, 1.2, 3.4], [2.5, -2, -3.4], [3.0, 0, 0]];
function look(t, k = 1) {
  let i = LOOKS.length - 1;
  while (i > 0 && t < LOOKS[i][0]) i--;
  const [t0, x1, y1] = LOOKS[i], [, x0, y0] = LOOKS[(i + LOOKS.length - 1) % LOOKS.length], u = ease.outBack(clamp((t - t0) / 0.08), 2.2);
  return [lerp(x0, x1, u) * k, lerp(y0, y1, u) * k];
}
// the lids: open at rest, a quick blink before it looks down
const lid = (t) => (t > 1.74 && t < 1.92 ? Math.sin(Math.PI * ((t - 1.74) / 0.18)) : 0);
function at(t, hover, e = 1) {
  const a = (t / D) * TAU;
  return { x: 1.5 * e * Math.sin(a), y: -hover - 3 * e * Math.sin(2 * a + 0.4) };
}

// veins: branching red threads creeping in from the rim, fixed to the eyeball's surface
function veins(seed, k = 1) {
  const out = [], r = rng(seed, 77);
  for (let i = 0; i < 7; i++) {
    let a = (i / 7) * TAU + r.range(-0.3, 0.3), d = R * k - 0.5;
    const pts = [[Math.cos(a) * d, Math.sin(a) * d]];
    for (let j = 0; j < 4; j++) {
      a += r.range(-0.35, 0.35);
      d -= r.range(1.2, 2.1) * k;
      pts.push([Math.cos(a) * d, Math.sin(a) * d]);
    }
    out.push(pts);
  }
  return out;
}

// k grows the eye; the rims, glints and lid seams grow only with its square root, so a big eye keeps crisp edges
function eye(g, C, Fl, I, t, seed, k = 1, slit = false) {
  g.clear();
  const [lx, ly] = look(t, k), L = lid(t), V = veins(seed, k), Rk = R * k, e = Math.sqrt(k);
  const lit = (x, y, q) => Math.hypot(-4 * k + (x + 4 * k) / q, -4.5 * k + (y + 4.5 * k) / q) <= Rk;
  // the sclera: a wet sphere lit from the top-left, pinker in its shadow
  g.shade(-Rk, -Rk, Rk, Rk, (x, y) => {
    const d = Math.hypot(x, y);
    if (d > Rk) return 0;
    if (!(Math.hypot(x + 2 * e, y + 2.2 * e) <= Rk)) return C[2];
    return lit(x, y, 0.5) ? C[5] : lit(x, y, 0.8) ? C[4] : C[3];
  });
  // veins ride the eyeball as it turns
  for (const pts of V) {
    const sh = pts.map(([x, y]) => [x + lx * 0.35 * (1 - Math.hypot(x, y) / Rk), y + ly * 0.35 * (1 - Math.hypot(x, y) / Rk)]);
    for (let j = 1; j < sh.length; j++) g.line(sh[j - 1][0], sh[j - 1][1], sh[j][0], sh[j][1], j < 2 ? VEIN : mix(VEIN, C[3], 0.45));
  }
  // the iris, foreshortened as it turns away, a dark ring, a color that brightens toward the pupil
  const fx = 1 - 0.32 * (Math.abs(lx) / Rk) ** 1.4 * 3, fy = 1 - 0.32 * (Math.abs(ly) / Rk) ** 1.4 * 3;
  const ir = 6.4 * k, pr = (2 + 0.4 * Math.sin((t / D) * TAU * 2)) * k, spokes = k > 1 ? 13 : 9;
  g.shade(lx - ir - 1, ly - ir - 1, lx + ir + 1, ly + ir + 1, (x, y) => {
    const dx = (x - lx) / (ir * fx), dy = (y - ly) / (ir * fy), d = Math.hypot(dx, dy);
    if (d > 1 || Math.hypot(x, y) > Rk - 0.5) return 0;
    if (slit) {
      // a cat's pupil: a tall lens that narrows as it glares
      const sy = dy / 0.86, hw = (pr / ir) * 0.55 * (1 - sy * sy);
      if (Math.abs(sy) < 1 && Math.abs(dx) < hw + 0.35 / ir) return C[0];
    } else if (Math.hypot((x - lx) / fx, (y - ly) / fy) < pr) return C[0];
    if (d > 0.86) return I[0];
    const ang = Math.atan2(dy, dx), streak = Math.sin(ang * spokes + d * 4) > 0.5;
    if (d < 0.5) return streak ? I[4] : I[3];
    if (d < 0.7) return streak ? I[3] : I[2];
    return streak ? I[2] : I[1];
  });
  // a fixed glint from the light, whichever way it looks
  if (L < 0.5) {
    if (k === 1) g.set(-4, -5, C[5]), g.set(-3, -5, C[5]), g.set(-4, -4, C[5]), g.set(1, -2, C[5]);
    else g.ellipse(-3.6 * k, -4.6 * k, 1.3 * e, 1.1 * e, C[5]), g.ellipse(1.1 * k, -2 * k, 0.7 * e, 0.7 * e, C[5]);
  }
  // the lids: fleshy shells over the top and bottom, lit like the ball they wrap, the upper one sweeping down to blink
  const up = lerp(-Rk + 3 * k, Rk * 0.42, L), dn = lerp(Rk - 2.2 * k, Rk * 0.42, L), rim = 0.6 * e;
  const flit = (x, y, q) => Math.hypot(-4 * k + (x + 4 * k) / q, -5 * k + (y + 5 * k) / q) <= Rk + rim;
  g.shade(-Rk - 1, -Rk - 1, Rk + 1, Rk + 1, (x, y) => {
    const d = Math.hypot(x, y);
    if (d > Rk + rim) return 0;
    const ue = up + 1.8 * k * (x / Rk) ** 2, de = dn - 1.4 * k * (x / Rk) ** 2;
    const tone = !(Math.hypot(x + 2 * e, y + 2.2 * e) <= Rk + rim) ? Fl[1] : flit(x, y, 0.55) ? Fl[4] : flit(x, y, 0.85) ? Fl[3] : Fl[2];
    if (y < ue) return y > ue - 1.2 * e ? Fl[0] : tone;
    if (y > de) return y < de + 1.1 * e ? Fl[0] : tone === Fl[4] ? Fl[3] : tone;
    return 0;
  });
  g.outline(C[0]);
}

// lesser eyes crowding round the rim, each in a cup of flesh: they bob and blink out of step and stare where it stares
function brood(g, C, Fl, I, t, o, k) {
  const n = o.brood, Rk = R * k, e = Math.sqrt(k), [lx, ly] = look(t, 1), lm = Math.hypot(lx, ly) || 1;
  g.clear();
  for (let i = 0; i < n; i++) {
    const r = rng(o.seed, i, 41), rs = r.range(3.2, 5) * e, a = -Math.PI / 2 + ((i + r.range(0.3, 0.7)) / n) * TAU;
    const bob = 0.9 * e * Math.sin((t / D) * TAU * 2 + i * 1.9), dist = Rk + rs * 0.7 + bob;
    const x = Math.cos(a) * dist, y = Math.sin(a) * dist * 0.92;
    // its own blink, at its own moment
    const bt = wrap(t - r.range(0, D), D), shut = bt < 0.16 ? Math.sin(Math.PI * (bt / 0.16)) : 0;
    // the cup of flesh it sits in, lit from the top left
    g.ellipse(x, y, rs + 1.2 * e, rs + 1.2 * e, (nx, ny) => (nx + ny < -0.7 ? Fl[4] : nx + ny > 0.5 ? Fl[1] : Fl[2]));
    g.ellipse(x, y, rs, rs, (nx, ny) => (Math.hypot(nx + 0.3, ny + 0.35) < 0.45 ? C[5] : ny > 0.45 || nx > 0.6 ? C[3] : C[4]));
    // its iris looks where the big one looks
    const ix = x + (lx / lm) * rs * 0.32 * Math.min(1, lm / 3), iy = y + (ly / lm) * rs * 0.32 * Math.min(1, lm / 3), irr = rs * 0.56;
    g.ellipse(ix, iy, irr, irr, (nx, ny) => (Math.hypot(nx, ny) > 0.78 ? I[1] : nx + ny < -0.4 ? I[4] : I[3]));
    if (o.slit) g.ellipse(ix, iy, Math.max(0.5, irr * 0.22), irr * 0.75, C[0]);
    else g.ellipse(ix, iy, irr * 0.4, irr * 0.4, C[0]);
    g.set(x - rs * 0.35, y - rs * 0.4, C[5]);
    // the lid comes down over it
    if (shut > 0) {
      const edge = y - rs + 2 * rs * shut;
      g.shade(x - rs - 1, y - rs - 1, x + rs + 1, edge, (px, py) => (Math.hypot(px - x, py - y) <= rs + 0.3 ? (py > edge - 1 ? Fl[0] : Fl[3]) : 0));
    }
  }
  g.outline(Fl[0]);
}

export function draw(p, time, o) {
  const k = o.grow || 1, e = Math.sqrt(k), t = shift(time, D, o.seed), C = fit(o.palette, 6), Fl = fit(o.flesh, 5), I = fit(o.iris, 5), S = at(t, o.hover, e);
  const [GRID, NERVE, BROOD] = grids(k, o.hover), Rk = R * k;
  // the optic nerve hangs from the back, trailing the bob a beat behind: one tube, lit down its left side.
  // a grown eye floats lower for its size, so its nerve stops short of the floor
  const ng = NERVE.clear(), N = k === 1 ? 20 : Math.max(8, Math.min(20 * k, o.hover - Rk - 6));
  for (let s = 0; s <= N; s += 0.5) {
    const u = s / N, B = at(t - u * 0.7, o.hover, e), sw = 2.6 * k * u ** 1.3 * Math.sin((t / D) * TAU * 2 - u * 3.2), r = lerp(2, 0.6, u) * e;
    const cx = B.x + 1 + sw, cy = B.y + Rk - 2 * e + s;
    ng.shade(cx - r - 1, cy - 1, cx + r + 1, cy + 1, (x, y) => {
      const v = (x - cx) / Math.max(0.6, r);
      if (Math.abs(v) > 1 || Math.abs(y - cy) > 0.5) return 0;
      return v < -0.35 ? Fl[4] : v < 0.4 ? Fl[3] : Fl[2];
    });
  }
  ng.outline(Fl[0]);
  ng.draw(p);
  if (o.brood > 0) {
    brood(BROOD, C, Fl, I, t, o, k);
    BROOD.draw(p, 1, S.x, S.y);
  }
  const g = GRID;
  eye(g, C, Fl, I, t, o.seed, k, !!o.slit);
  g.draw(p, 1, S.x, S.y);
  // the iris glows, an eerie halo round the whole eye, motes circling it
  const [lx, ly] = look(t, k), snap = Math.max(...LOOKS.map(([t0]) => Math.max(0, 1 - Math.abs(wrap(t - t0 + D / 2, D) - D / 2) / 0.2)));
  const open = 1 - lid(t);
  p.glow(S.x + lx, S.y + ly, 15 * k, I[3], (0.5 + 0.3 * snap) * open);
  p.glow(S.x + lx, S.y + ly, 5 * k, I[4], 0.4 * open);
  p.glow(S.x, S.y, 50 * k, I[1], 0.3);
  // motes of light wheel round it on a tilted orbit, trailing short streaks
  for (let i = 0; i < 8; i++) {
    const sp = (i % 2 ? 1 : -1) * (i % 3 ? 1 : 2), a0 = (i * TAU) / 8, rr = (19 + (i % 3) * 2) * k + (o.brood > 0 ? 7 * e : 0);
    let prev = null;
    for (let j = 5; j >= 0; j--) {
      const a = (t / D) * TAU * sp + a0 - sp * j * 0.035, z = Math.sin(a), x = S.x + Math.cos(a) * rr, y = S.y + z * 5 * k - Math.cos(a) * 3 * k;
      if (z < 0 && Math.hypot(x - S.x, y - S.y) < Rk + 1) {
        prev = null;
        continue;
      }
      if (prev && j > 0) p.line(prev[0], prev[1], x, y, I[2], 0.4 + (5 - j) * 0.12);
      if (j === 0) p.px(x, y, z > 0 ? I[4] : I[3]), p.glow(x, y, 5, I[3], 0.45);
      prev = [x, y];
    }
  }
}

export function drawBack(p, time, o) {
  const k = o.grow || 1, e = Math.sqrt(k), t = shift(time, D, o.seed), I = fit(o.iris, 5), S = at(t, o.hover, e);
  shadow(p, S.x, 0, 10 * k, 1.5 * e, hex("#0d0a12"), 0.5);
  for (let x = -26; x <= 26; x += 6) p.glow(S.x + x * k, -1, 18 * k, I[2], 0.15 * (1 - Math.abs(x) / 34));
}
