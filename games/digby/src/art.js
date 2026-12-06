// Every sprite the AI didn't draw, painted in code at the same 64 px-per-tile density.

import { Spr, pack, sprFrom } from "./paint.js";
import { mulberry, mix, hash2 } from "./util.js";
import { T, ORES, TILE, BIOMES } from "./data.js";

const INK = "#1a1020";

// ---------- periodic noise (tiles must wrap) ----------
function pnoise(x, y, p, s) {
  const xi = Math.floor(x), yi = Math.floor(y), xf = x - xi, yf = y - yi;
  const h = (a, b) => hash2(((a % p) + p) % p, ((b % p) + p) % p, s);
  const u = xf * xf * (3 - 2 * xf), v = yf * yf * (3 - 2 * yf);
  const a = h(xi, yi), b = h(xi + 1, yi), c = h(xi, yi + 1), d = h(xi + 1, yi + 1);
  return a + (b - a) * u + (c - a) * v + (a - b - c + d) * u * v;
}
function pfbm(x, y, s, oct = 3, base = 4) {
  let v = 0, amp = 0.5, tot = 0, p = base;
  for (let i = 0; i < oct; i++) { v += pnoise((x / TILE) * p, (y / TILE) * p, p, s + i * 31) * amp; tot += amp; amp *= 0.5; p *= 2; }
  return v / tot;
}
// periodic voronoi: [d1, d2, cellIndex, cellX, cellY]
function voronoi(pts, x, y) {
  let d1 = 1e9, d2 = 1e9, ci = 0;
  for (let i = 0; i < pts.length; i++) {
    let dx = Math.abs(x - pts[i][0]), dy = Math.abs(y - pts[i][1]);
    if (dx > TILE / 2) dx = TILE - dx;
    if (dy > TILE / 2) dy = TILE - dy;
    const d = Math.hypot(dx, dy);
    if (d < d1) { d2 = d1; d1 = d; ci = i; } else if (d < d2) d2 = d;
  }
  return [d1, d2, ci];
}

function rockTile({ seed, n, ramp, mortar, glow, scaleY = 1 }) {
  const r = mulberry(seed), s = new Spr(TILE);
  const pts = Array.from({ length: n }, () => [r() * TILE, r() * TILE]);
  const tone = pts.map(() => r() * 0.35 - 0.15);
  for (let y = 0; y < TILE; y++)
    for (let x = 0; x < TILE; x++) {
      const [d1, d2, ci] = voronoi(pts, x, y * scaleY);
      const edge = d2 - d1;
      if (edge < 1.6) { s.px(x, y, mortar[Math.min(mortar.length - 1, (pfbm(x, y, seed + 9, 2, 8) * mortar.length) | 0)]); continue; }
      // bevel: lit near the edge that faces the light
      let dx = x - pts[ci][0], dy = y * scaleY - pts[ci][1];
      if (dx > TILE / 2) dx -= TILE; if (dx < -TILE / 2) dx += TILE;
      if (dy > TILE / 2) dy -= TILE; if (dy < -TILE / 2) dy += TILE;
      const len = Math.hypot(dx, dy) || 1, facing = -(dx / len) * 0.6 - (dy / len) * 0.8;
      let v = 0.55 + tone[ci] + (pfbm(x, y, seed, 3, 4) - 0.5) * 0.45;
      if (edge < 5) v += facing * 0.35 * (1 - edge / 5);
      s.px(x, y, s.ramp(ramp.map((c) => pack(c)), Math.max(0, Math.min(1, v)), x, y));
    }
  if (glow) for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
    const [d1, d2] = voronoi(pts, x, y * scaleY);
    if (d2 - d1 < 1.1 && pfbm(x, y, seed + 3, 2, 4) > 0.42) s.px(x, y, glow[(pfbm(x, y, seed + 5, 2, 8) * glow.length) | 0]);
  }
  return s;
}

function brickTile(seed) {
  const r = mulberry(seed), s = new Spr(TILE);
  const ramp = ["#5a4024", "#7c5c34", "#a28048", "#c8a866", "#e6c88a"].map((c) => pack(c));
  const mortar = pack("#3a2818");
  for (let row = 0; row < 4; row++) {
    const off = row % 2 ? 16 : 0;
    for (let b = -1; b < 2; b++) {
      const bx = b * 32 + off, tone = r() * 0.3 - 0.15, glyph = r() < 0.3, moss = r() < 0.45;
      for (let y = row * 16; y < row * 16 + 16; y++)
        for (let xx = bx; xx < bx + 32; xx++) {
          const x = ((xx % TILE) + TILE) % TILE, ly = y - row * 16, lx = xx - bx;
          if (ly >= 14 || lx >= 30) { s.px(x, y, mortar); continue; }
          let v = 0.55 + tone + (pfbm(x, y, seed, 3, 8) - 0.5) * 0.35;
          if (ly < 2 || lx < 2) v += 0.28; else if (ly > 11 || lx > 27) v -= 0.25;
          s.px(x, y, s.ramp(ramp, Math.max(0, Math.min(1, v)), x, y));
          if (moss && ly < 3 && pfbm(x, y, seed + 7, 2, 16) > 0.55) s.px(x, y, ly < 1 ? "#a8c860" : "#5a8a3a");
        }
      if (glyph) {
        const gx = bx + 10, gy = row * 16 + 3, g = pack("#ffd860"), gd = pack("#8a5a10"), kind = (r() * 3) | 0;
        const pts = kind === 0 ? [[0, 4], [4, 0], [8, 4], [4, 8]] : kind === 1 ? [[0, 0], [8, 0], [4, 8]] : [[0, 2], [8, 2], [8, 6], [0, 6]];
        for (let i = 0; i < pts.length; i++) {
          const [ax, ay] = pts[i], [bx2, by2] = pts[(i + 1) % pts.length];
          for (let t = 0; t <= 8; t++) {
            const x = gx + ax + ((bx2 - ax) * t) / 8, y = gy + ay + ((by2 - ay) * t) / 8;
            s.px(((Math.round(x) % TILE) + TILE) % TILE, Math.round(y) + 1, gd);
            s.px(((Math.round(x) % TILE) + TILE) % TILE, Math.round(y), g);
          }
        }
      }
    }
  }
  return s;
}

function fossilTile(seed) {
  const r = mulberry(seed), s = new Spr(TILE);
  const ramp = ["#8a6a40", "#a8865a", "#c8a670", "#dcc08a", "#f0dcae"].map((c) => pack(c));
  for (let y = 0; y < TILE; y++)
    for (let x = 0; x < TILE; x++) {
      const band = Math.sin((y + pfbm(x, y, seed, 2, 4) * 14) * 0.38) * 0.12;
      s.px(x, y, s.ramp(ramp, 0.5 + band + (pfbm(x, y, seed + 1, 3, 8) - 0.5) * 0.4, x, y));
    }
  // little bones and shells
  for (let i = 0; i < 4; i++) {
    const x = 8 + r() * 48, y = 8 + r() * 48, a = r() * Math.PI;
    const dx = Math.cos(a) * 7, dy = Math.sin(a) * 7;
    s.line(x - dx, y - dy + 1, x + dx, y + dy + 1, "#7a5a34", 3);
    s.line(x - dx, y - dy, x + dx, y + dy, "#fff6dc", 2);
    s.disc(x - dx, y - dy, 2.2, "#fff6dc"); s.disc(x + dx, y + dy, 2.2, "#fff6dc");
  }
  for (let i = 0; i < 3; i++) {
    const x = 6 + r() * 52, y = 6 + r() * 52;
    for (let k = 0; k < 14; k++) { const a = k * 0.55, rr = 1 + k * 0.32; s.px(x + Math.cos(a) * rr, y + Math.sin(a) * rr, k % 2 ? "#7a5a34" : "#fff0c8"); }
  }
  return s;
}

function stoneTile(seed) {
  return rockTile({ seed, n: 9, ramp: ["#3a3e48", "#545a66", "#6f7682", "#8d95a1", "#b4bcc6"], mortar: ["#22252c", "#2c3038"] });
}
function basaltTile(seed) {
  return rockTile({ seed, n: 7, ramp: ["#120e16", "#1e1824", "#2c2434", "#3e3448", "#564a62"], mortar: ["#3a0e08", "#6a1a0a"],
    glow: ["#c83a10", "#ff6a2a", "#ffb040", "#ffe08a"], scaleY: 0.8 });
}
function bedrockTile(seed) {
  return rockTile({ seed, n: 6, ramp: ["#08080e", "#101420", "#1a2030", "#262e42"], mortar: ["#04040a"] });
}
function dirtTile(seed) {
  const r = mulberry(seed), s = new Spr(TILE), ramp = ["#3e2212", "#5a3219", "#74431f", "#8c5428", "#a66a34"].map((c) => pack(c));
  for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
    const v = pfbm(x, y, seed, 4, 2) * 0.9 + (pfbm(x, y, seed + 4, 2, 16) - 0.5) * 0.5;
    s.px(x, y, s.ramp(ramp, v, x, y));
  }
  // clumps: soft lit lumps of soil
  for (let i = 0; i < 7; i++) {
    const x = r() * 64, y = r() * 64, rx = 4 + r() * 5, ry = 3 + r() * 3;
    for (let dy = -ry; dy <= ry; dy++) for (let dx = -rx; dx <= rx; dx++) {
      if ((dx / rx) ** 2 + (dy / ry) ** 2 > 1) continue;
      const px = ((Math.round(x + dx) % 64) + 64) % 64, py = ((Math.round(y + dy) % 64) + 64) % 64;
      const lit = -dx / rx * 0.4 - dy / ry * 0.8;
      s.px(px, py, ramp[Math.max(0, Math.min(4, Math.round(2.2 + lit * 1.6)))]);
    }
  }
  // pebbles and roots
  for (let i = 0; i < 5; i++) {
    const x = 4 + r() * 56, y = 4 + r() * 56, rr = 1.6 + r() * 2;
    s.ell(x, y, rr * 1.3, rr, ["#4a4440", "#7a726a", "#a8a096", "#d8d0c4"]);
  }
  for (let i = 0; i < 2; i++) {
    let x = r() * 64, y = r() * 64, a = r() * 6;
    for (let k = 0; k < 18; k++) { s.px(((x | 0) % 64 + 64) % 64, ((y | 0) % 64 + 64) % 64, "#c89a6a"); x += Math.cos(a); y += Math.sin(a); a += (r() - 0.5) * 0.8; }
  }
  return s;
}
const dirtTileFallback = dirtTile;

// darken + tint toward a colour (for the dug-out wall behind tunnels)
function wallFrom(spr, tint, k = 0.5) {
  const o = new Spr(TILE), [tr, tg, tb] = [parseInt(tint.slice(1, 3), 16), parseInt(tint.slice(3, 5), 16), parseInt(tint.slice(5, 7), 16)];
  for (let i = 0; i < spr.d.length; i++) {
    const v = spr.d[i];
    const r = (v & 255), g = (v >>> 8) & 255, b = (v >>> 16) & 255, l = (r + g + b) / 3;
    const R = (r * 0.6 + l * 0.4) * k * 0.7 + tr * 0.3, G = (g * 0.6 + l * 0.4) * k * 0.7 + tg * 0.3, B = (b * 0.6 + l * 0.4) * k * 0.7 + tb * 0.3;
    o.d[i] = (255 << 24 | (Math.min(255, B) << 16) | (Math.min(255, G) << 8) | Math.min(255, R)) >>> 0;
  }
  return o;
}

// ---------- ores ----------
function nugget(s, x, y, r, col, rr) {
  s.ell(x, y, r * (0.9 + rr() * 0.3), r * (0.75 + rr() * 0.2), col, { rot: rr() * 3, spec: col[3] });
}
function gem(s, x, y, r, col) {
  // hexagon with a lit top facet
  const p = (a, k = 1) => [x + Math.cos(a) * r * k, y + Math.sin(a) * r * k * 0.9];
  const hexp = [0, 1, 2, 3, 4, 5].map((i) => p(Math.PI / 6 + (i * Math.PI) / 3));
  s.poly(hexp, col[1]);
  const inner = [0, 1, 2, 3, 4, 5].map((i) => p(Math.PI / 6 + (i * Math.PI) / 3, 0.5));
  s.poly([hexp[3], hexp[4], inner[4], inner[3]], col[2]);
  s.poly([hexp[4], hexp[5], inner[5], inner[4]], col[3]);
  s.poly([hexp[0], hexp[1], inner[1], inner[0]], col[0]);
  s.poly([hexp[1], hexp[2], inner[2], inner[1]], col[0]);
  s.poly(inner, col[2]);
  s.px(inner[4][0] + 1, inner[4][1] + 1, "#ffffff");
}
function crystal(s, x, y, len, wid, a, col) {
  const dx = Math.cos(a), dy = Math.sin(a), nx = -dy, ny = dx;
  const b1 = [x + nx * wid, y + ny * wid], b2 = [x - nx * wid, y - ny * wid];
  const m1 = [b1[0] + dx * len * 0.75, b1[1] + dy * len * 0.75], m2 = [b2[0] + dx * len * 0.75, b2[1] + dy * len * 0.75];
  const tip = [x + dx * len, y + dy * len];
  s.poly([b1, m1, tip, [x + dx * len * 0.7, y + dy * len * 0.7], [x, y]], col[2]);
  s.poly([b2, m2, tip, [x + dx * len * 0.7, y + dy * len * 0.7], [x, y]], col[1]);
  s.line(x + dx * 2, y + dy * 2, tip[0] - dx, tip[1] - dy, col[3]);
}
function coin(s, x, y, r, col) {
  s.ell(x, y + 2, r, r * 0.55, [col[0], col[0], col[1]], { flat: 0.6 });
  s.ell(x, y, r, r * 0.55, col, { k: 0.6 });
  s.ell(x, y, r * 0.55, r * 0.3, [col[1], col[2]], { flat: 0.5 });
  s.px(x - r * 0.5, y - 1, col[3]);
}
export function oreCluster(o, seed) {
  const s = new Spr(TILE), rr = mulberry(seed);
  const n = o.shape === "coin" ? 4 : o.shape === "crystal" ? 5 : 5;
  const cx = 32 + (rr() - 0.5) * 8, cy = 32 + (rr() - 0.5) * 8;
  const pts = [];
  for (let i = 0; i < n; i++) {
    const a = (i / n) * Math.PI * 2 + rr() * 0.8, d = i === 0 ? 0 : 9 + rr() * 9;
    pts.push([cx + Math.cos(a) * d, cy + Math.sin(a) * d * 0.85, 5 + rr() * 4]);
  }
  pts.sort((a, b) => a[1] - b[1]);
  for (const [x, y, r] of pts) {
    if (o.shape === "lump") s.poly([[x - r, y], [x - r * 0.4, y - r], [x + r * 0.8, y - r * 0.6], [x + r, y + r * 0.4], [x, y + r]], o.col, { k: 1.2 });
    else if (o.shape === "nugget") nugget(s, x, y, r, o.col, rr);
    else if (o.shape === "gem") gem(s, x, y, r + 1, o.col);
    else if (o.shape === "coin") coin(s, x, y, r + 1, o.col);
    else crystal(s, x, y + 4, r * 2.2, r * 0.55, -Math.PI / 2 + (rr() - 0.5) * 1.4, o.col);
  }
  return s.outline(INK);
}
export function oreIcon(o) {
  const s = new Spr(32), rr = mulberry(7);
  if (o.shape === "lump") s.poly([[5, 17], [11, 6], [24, 8], [27, 20], [15, 27]], o.col, { k: 1.2 });
  else if (o.shape === "nugget") { nugget(s, 16, 17, 10, o.col, rr); }
  else if (o.shape === "gem") gem(s, 16, 16, 11, o.col);
  else if (o.shape === "coin") coin(s, 16, 17, 11, o.col);
  else { crystal(s, 14, 27, 22, 5, -Math.PI / 2 - 0.25, o.col); crystal(s, 18, 28, 16, 4, -Math.PI / 2 + 0.5, o.col); }
  return s.outline(INK);
}

// ---------- special tiles ----------
function chestSpr(open = false) {
  const s = new Spr(TILE);
  const wood = ["#4a2410", "#7a4420", "#a8642a", "#d08a40"], band = ["#7a5410", "#c8961a", "#ffd34a", "#fff2a8"];
  s.poly([[12, 30], [52, 30], [52, 54], [12, 54]], wood);
  for (let y = 34; y < 54; y += 6) s.line(13, y, 51, y, "#5a3014");
  if (!open) s.ell(32, 30, 20, 9, wood, { k: 0.9 }), s.rect(12, 28, 41, 3, "#7a4420");
  s.rect(17, 22, 4, 32, band[1]); s.rect(43, 22, 4, 32, band[1]);
  s.rect(17, 22, 1, 32, band[3]); s.rect(43, 22, 1, 32, band[3]);
  s.rect(28, 32, 8, 9, band[2]); s.rect(31, 35, 2, 3, "#3a2008");
  return s.outline(INK);
}
function relicSpr() {
  const s = new Spr(TILE);
  const stone = ["#3a3040", "#5a4e64", "#7e7090", "#a898b8"];
  s.poly([[10, 26], [54, 26], [50, 56], [14, 56]], stone);
  s.poly([[8, 20], [56, 20], [56, 28], [8, 28]], stone, { k: 0.6 });
  for (const [x, y] of [[20, 40], [32, 36], [44, 40]]) s.disc(x, y, 3.2, "#ffd860"), s.px(x - 1, y - 1, "#ffffff");
  s.line(20, 40, 32, 36, "#e6a020"); s.line(32, 36, 44, 40, "#e6a020");
  s.ell(32, 49, 5, 4, ["#8a5a10", "#e6b030", "#fff2a0"]);
  return s.outline(INK);
}
function gasOverlay(seed) {
  const s = new Spr(TILE), r = mulberry(seed);
  for (let i = 0; i < 6; i++) {
    const x = 10 + r() * 44, y = 10 + r() * 44, rad = 2.5 + r() * 4;
    s.ell(x, y, rad, rad, ["#2a5a1a", "#5aa03a", "#9ae060", "#e0ffb0"], { spec: "#ffffff" });
  }
  return s.outline("#1a3010");
}
function boulderSpr(seed) {
  const s = new Spr(TILE), r = mulberry(seed);
  s.ell(32, 36, 27, 24, ["#2c3038", "#4a4f58", "#6f7682", "#9aa3ad", "#c4ccd4"], { rot: 0.3 });
  for (let i = 0; i < 3; i++) {
    let x = 20 + r() * 24, y = 24 + r() * 20;
    for (let k = 0; k < 8; k++) { s.px(x, y, "#2c3038"); x += r() * 2 - 0.6; y += r() * 2 - 1; }
  }
  return s.outline(INK);
}
function icicleSpr() {
  const s = new Spr(TILE);
  s.poly([[14, 0], [50, 0], [40, 18], [34, 56], [28, 20]], ["#3a7ac8", "#6cb4f0", "#bfe8ff", "#ffffff"]);
  s.poly([[6, 0], [20, 0], [14, 24]], ["#3a7ac8", "#6cb4f0", "#bfe8ff"]);
  s.poly([[44, 0], [58, 0], [52, 30]], ["#3a7ac8", "#6cb4f0", "#bfe8ff"]);
  return s.outline("#14305a");
}
function stationSpr() {
  const s = new Spr(TILE);
  const brass = ["#5a3a10", "#a8741e", "#e0aa40", "#fff0a0"], glass = ["#1a4a5a", "#3a8aa0", "#8ae0f0", "#e0ffff"];
  s.rect(26, 0, 12, 10, "#a8741e"); s.rect(26, 0, 3, 10, "#fff0a0"); s.rect(35, 0, 3, 10, "#5a3a10");
  s.ell(32, 32, 18, 22, glass, { k: 0.8 });
  s.rect(12, 8, 40, 5, brass[1]); s.rect(12, 8, 40, 1, brass[3]);
  s.rect(12, 56, 40, 6, brass[1]); s.rect(12, 56, 40, 1, brass[3]); s.rect(12, 61, 40, 1, brass[0]);
  s.rect(13, 12, 3, 44, brass[2]); s.rect(48, 12, 3, 44, brass[0]);
  s.line(24, 22, 28, 18, "#ffffff"); s.line(23, 26, 25, 24, "#ffffff");
  return s.outline(INK);
}
function lavaFrames() {
  const out = [];
  for (let f = 0; f < 6; f++) {
    const s = new Spr(TILE), ramp = ["#7a1406", "#c8300c", "#ff6a1a", "#ffa830", "#ffe070"].map((c) => pack(c));
    for (let y = 0; y < TILE; y++) for (let x = 0; x < TILE; x++) {
      const v = pfbm(x, (y + f * (TILE / 6)) % TILE, 77, 3, 4) * 0.9 + pfbm((x + f * (TILE / 6)) % TILE, y, 55, 2, 4) * 0.4 - 0.15;
      s.px(x, y, s.ramp(ramp, v, x, y));
    }
    out.push(s);
  }
  return out;
}
// crack overlays, 4 stages
function crackFrames() {
  const out = [], r = mulberry(99);
  const seeds = Array.from({ length: 4 }, () => [32 + (r() - 0.5) * 10, 32 + (r() - 0.5) * 10]);
  const strokes = [];
  for (let i = 0; i < 16; i++) {
    const a = r() * Math.PI * 2, p = [[32, 32]];
    let x = 32, y = 32;
    for (let k = 0; k < 6; k++) { x += Math.cos(a + (r() - 0.5)) * (4 + r() * 4); y += Math.sin(a + (r() - 0.5)) * (4 + r() * 4); p.push([x, y]); }
    strokes.push(p);
  }
  for (let st = 0; st < 4; st++) {
    const s = new Spr(TILE), n = 4 + st * 4;
    for (let i = 0; i < n; i++) {
      const p = strokes[i], len = Math.min(p.length - 1, 2 + st);
      for (let k = 0; k < len; k++) {
        s.line(p[k][0] + 1, p[k][1] + 1, p[k + 1][0] + 1, p[k + 1][1] + 1, pack("#ffffff", 70));
        s.line(p[k][0], p[k][1], p[k + 1][0], p[k + 1][1], pack("#0c0810", 230), st > 1 ? 2 : 1);
      }
    }
    out.push(s);
  }
  void seeds;
  return out;
}

// ---------- enemies (2 frames each, facing right) ----------
const EN = {
  grub(f) {
    const s = new Spr(TILE), pink = ["#5a1a2a", "#a83a5a", "#e8708a", "#ffb0c0"];
    for (let i = 0; i < 5; i++) {
      const x = 12 + i * 8.5, y = 46 + Math.sin(f * Math.PI + i * 1.3) * 2.5;
      s.ell(x, y, i === 4 ? 10 : 7.5, i === 4 ? 9 : 7, pink);
      if (i < 4) s.line(x + 2, y - 5, x + 2, y + 5, "#a83a5a");
    }
    const hy = 46 + Math.sin(f * Math.PI + 5.2) * 2.5;
    s.outline(INK);
    s.eye(50, hy - 3, 3.2, 1); s.line(52, hy + 3, 56, hy + 2, INK); s.px(46, hy + 2, "#ff6a8a"); s.px(47, hy + 2, "#ff6a8a");
    return s;
  },
  beetle(f, pal = ["#1e140c", "#4a3018", "#7a5228", "#b07a40", "#e0b070"], spikes = false) {
    const s = new Spr(TILE);
    for (let i = 0; i < 3; i++) {
      const lx = 22 + i * 10, sw = (i + f) % 2 ? 3 : -3;
      s.line(lx, 46, lx - 4 + sw, 56, INK, 2);
    }
    s.ell(30, 40, 19, 13, pal, { spec: "#ffffff" });
    s.line(30, 28, 30, 52, pal[0]);
    s.ell(49, 43, 8, 7, [pal[0], pal[1], pal[2]]);
    s.line(53, 37, 58, 29 + f * 2, INK); s.line(51, 37, 54, 28 + f * 2, INK);
    if (spikes) for (let i = 0; i < 4; i++) s.poly([[18 + i * 7, 31 - (i % 2) * 2], [22 + i * 7, 18 - (i % 2) * 4], [25 + i * 7, 31]], ["#3a7ac8", "#8ad0ff", "#e0f8ff"]);
    s.outline(INK);
    s.eye(52, 41, 2.4, 1);
    return s;
  },
  bat(f) {
    const s = new Spr(TILE), body = ["#1e1030", "#40265e", "#6a4490", "#9a74c0"], wing = ["#1a0c2a", "#34204e", "#56387a"];
    const up = f === 0;
    const wl = up ? [[26, 30], [4, 10], [10, 22], [2, 28], [14, 34]] : [[26, 32], [4, 44], [12, 40], [6, 52], [18, 40]];
    const wr = wl.map(([x, y]) => [64 - x, y]);
    s.poly(wl, wing); s.poly(wr, wing);
    s.ell(32, 32, 10, 12, body, { spec: "#c8a8e8" });
    s.poly([[25, 24], [27, 12], [31, 22]], body); s.poly([[39, 24], [37, 12], [33, 22]], body);
    s.outline(INK);
    s.eye(28, 30, 2.6, 0.5, "#c81830"); s.eye(36, 30, 2.6, 0.5, "#c81830");
    s.px(29, 38, "#ffffff"); s.px(35, 38, "#ffffff"); s.px(29, 39, "#ffffff"); s.px(35, 39, "#ffffff");
    return s;
  },
  slime(f) {
    const s = new Spr(TILE), g = ["#0a3a3a", "#127a6a", "#2ac0a0", "#8affd8", "#e0fff4"];
    const rx = f ? 22 : 18, ry = f ? 12 : 16, cy = 56 - ry;
    s.ell(32, cy, rx, ry, g, { spec: "#ffffff" });
    s.ell(22, cy - 2, 3, 3, ["#5affff", "#c8ffff"]); s.ell(40, cy + 4, 2.5, 2.5, ["#5affff", "#c8ffff"]);
    s.outline("#06201e");
    s.eye(28, cy - 3, 3, 1); s.eye(38, cy - 3, 3, 1);
    s.line(30, cy + 4, 35, cy + 4, "#06201e");
    return s;
  },
  frostbug(f) { return EN.beetle(f, ["#0c1a3a", "#1a3a7a", "#3a72c0", "#7ab8f0", "#d0f0ff"], true); },
  bones(f) {
    const s = new Spr(TILE), bone = ["#6a5a40", "#b0a080", "#e0d4b8", "#fffaf0"];
    for (let i = 0; i < 4; i++) { const lx = 16 + i * 8; s.line(lx, 46, lx - 3 + ((i + f) % 2) * 6, 57, bone[1], 2); }
    for (let i = 0; i < 6; i++) s.ell(8 + i * 6.5, 42 + Math.sin(i + f) * 1.5, 4, 4, bone);
    for (let i = 0; i < 4; i++) s.line(14 + i * 7, 38, 16 + i * 7, 48, bone[2]);
    s.ell(48, 38, 12, 10, bone, { spec: "#ffffff" });
    s.poly([[44, 44], [60, 42], [58, 50], [46, 50]], bone);
    s.outline(INK);
    s.disc(46, 36, 3.4, "#120a10"); s.disc(54, 36, 3, "#120a10"); s.px(46, 36, "#ff3a2a"); s.px(54, 36, "#ff3a2a");
    for (let i = 0; i < 4; i++) s.px(48 + i * 3, 47, INK);
    return s;
  },
  mite(f) {
    const s = new Spr(TILE), c1 = ["#3a0a4a", "#8a1a9a", "#e04ad8", "#ffb0f4"], c2 = ["#0a2a3a", "#1a6a8a", "#3ae0ff", "#d0ffff"];
    for (let i = 0; i < 3; i++) { s.line(26 + i * 6, 40, 18 + i * 8 + f * 2, 54, "#2a1030"); s.line(26 + i * 6, 40, 34 + i * 8 - f * 2, 54, "#2a1030"); }
    if (f) { s.poly([[28, 26], [8, 14], [22, 30]], ["#a0e0ff", "#e0ffff"]); s.poly([[36, 26], [56, 14], [42, 30]], ["#a0e0ff", "#e0ffff"]); }
    else { s.poly([[28, 28], [6, 30], [22, 34]], ["#a0e0ff", "#e0ffff"]); s.poly([[36, 28], [58, 30], [42, 34]], ["#a0e0ff", "#e0ffff"]); }
    s.poly([[32, 18], [44, 32], [32, 46], [20, 32]], c1[1]);
    s.poly([[32, 18], [44, 32], [32, 32]], c1[3]); s.poly([[20, 32], [32, 32], [32, 46]], c1[0]);
    s.poly([[32, 18], [32, 32], [20, 32]], c1[2]);
    s.ell(32, 36, 5, 4, c2);
    s.outline(INK);
    s.disc(32, 30, 2.4, "#ffffff"); s.px(33, 30, "#16101e");
    return s;
  },
  guardian(f) {
    const s = new Spr(TILE), st = ["#3a2a1a", "#6a5030", "#9a7a4a", "#c8a866", "#ecd090"];
    s.poly([[18, 26], [46, 26], [48, 54], [16, 54]], st);
    s.poly([[22, 8], [42, 8], [44, 26], [20, 26]], st);
    const ay = f ? -4 : 0;
    s.poly([[8, 28 + ay], [18, 28], [18, 46], [8, 46 + ay]], st, { k: 0.7 });
    s.poly([[46, 28], [56, 28 + ay], [56, 46 + ay], [46, 46]], st, { k: 0.7 });
    s.rect(18, 54, 10, 6, st[1]); s.rect(36, 54, 10, 6, st[1]);
    s.line(18, 40, 46, 40, st[0]);
    s.outline(INK);
    s.rect(25, 15, 5, 3, "#ffe040"); s.rect(35, 15, 5, 3, "#ffe040"); s.px(26, 15, "#ffffff"); s.px(36, 15, "#ffffff");
    s.poly([[28, 30], [36, 30], [32, 37]], "#ffd040");
    return s;
  },
  slug(f) {
    const s = new Spr(TILE), crust = ["#0e0a10", "#241a24", "#3a2c34", "#54424a"];
    const st = f ? 2 : 0;
    s.ell(30, 48 - st / 2, 24 + st, 11 - st / 2, crust);
    s.ell(48, 40, 10, 10, crust);
    for (const [x, y, r] of [[18, 46, 3], [28, 42, 3.5], [38, 47, 2.5], [24, 52, 2]]) s.ell(x, y - st / 2, r, r * 0.8, ["#c83a10", "#ff7a2a", "#ffd060"]);
    s.line(48, 32, 46, 20 - f, "#3a2c34", 2); s.line(54, 33, 56, 21 - f, "#3a2c34", 2);
    s.outline(INK);
    s.disc(46, 19 - f, 3, "#ffb040"); s.disc(56, 20 - f, 3, "#ffb040"); s.px(46, 19 - f, INK); s.px(57, 20 - f, INK);
    return s;
  },
};

function bossHead(open) {
  const s = new Spr(128), rock = ["#140c10", "#2a1a1e", "#44282a", "#66403a", "#8a5a48"];
  s.ell(56, 64, 50, 46, rock, { spec: "#b07a5a" });
  // plates
  for (let i = 0; i < 4; i++) s.ell(34 + i * 14, 30 + (i % 2) * 4, 12, 9, rock, { k: 0.8 });
  const jaw = open ? 22 : 4;
  s.poly([[70, 54 - jaw / 2], [124, 50 - jaw], [110, 64], [70, 66]], rock);
  s.poly([[70, 70], [110, 66], [124, 78 + jaw], [70, 82 + jaw / 2]], rock);
  if (open) {
    s.poly([[74, 58 - jaw / 2 + 2], [116, 54 - jaw + 4], [116, 74 + jaw - 4], [74, 78 + jaw / 2 - 2]], ["#5a0a04", "#c8300c", "#ff8a2a", "#ffe070"]);
    for (let i = 0; i < 5; i++) {
      s.poly([[80 + i * 8, 56 - jaw / 2 + 2 - i * 1.5], [84 + i * 8, 66 - jaw / 2], [88 + i * 8, 56 - jaw / 2 + 1 - i * 1.5]], "#fff0d0");
      s.poly([[80 + i * 8, 80 + jaw / 2 - 2 + i * 0.8], [84 + i * 8, 70 + jaw / 2], [88 + i * 8, 80 + jaw / 2 - 2 + i * 0.8]], "#fff0d0");
    }
  }
  // lava seams
  for (let i = 0; i < 6; i++) s.line(20 + i * 9, 74 + (i % 2) * 6, 26 + i * 9, 86 - (i % 3) * 4, "#ff6a1a", 2);
  s.outline(INK);
  s.ell(66, 40, 9, 7, ["#7a1000", "#ff3a10", "#ffb040", "#fff6a0"]); s.disc(69, 40, 2.6, "#1a0400");
  s.ell(46, 36, 6, 5, ["#7a1000", "#ff3a10", "#ffb040", "#fff6a0"]); s.disc(48, 36, 1.8, "#1a0400");
  return s;
}
function bossSeg(r = 40, tail = false) {
  const s = new Spr(96), rock = ["#140c10", "#2a1a1e", "#44282a", "#66403a", "#8a5a48"];
  s.ell(48, 48, r, r * 0.92, rock, { spec: "#a0705a" });
  s.ell(48, 40, r * 0.8, r * 0.5, rock, { k: 0.7 });
  if (!tail) for (let i = -1; i <= 1; i++) s.ell(48 + i * r * 0.45, 48 + r * 0.45, r * 0.18, r * 0.14, ["#7a1a04", "#ff6a1a", "#ffd060"]);
  s.ell(48, 28 + (40 - r) * 0.5, r * 0.22, r * 0.18, ["#3a0a08", "#c8300c", "#ff8a2a", "#fff070"]);
  return s.outline(INK);
}

// ---------- UI icons (32 px) ----------
const ICONS = {
  coin(s) { coin(s, 16, 16, 12, ["#6a3a00", "#c88a10", "#ffd040", "#fff6b0"]); },
  heart(s) { s.ell(11, 12, 7, 7, ["#5a0a14", "#c8203a", "#ff5a6a", "#ffc0c8"]); s.ell(21, 12, 7, 7, ["#5a0a14", "#c8203a", "#ff5a6a", "#ffc0c8"]); s.poly([[4, 14], [28, 14], [16, 28]], ["#5a0a14", "#c8203a", "#ff5a6a"]); },
  bolt(s) { s.poly([[18, 2], [6, 18], [15, 18], [12, 30], [26, 12], [17, 12], [21, 2]], ["#8a5a00", "#e0a010", "#ffe040", "#fff8b0"]); },
  bag(s) { s.ell(16, 20, 12, 10, ["#4a2a10", "#7a4a20", "#a86a30", "#d09050"]); s.poly([[10, 10], [22, 10], [19, 4], [13, 4]], ["#4a2a10", "#7a4a20", "#a86a30"]); s.rect(9, 10, 14, 3, "#e0b040"); },
  drill(s) { s.poly([[4, 16], [14, 8], [28, 16], [14, 24]], ["#3a4450", "#7a8a9a", "#c8d4e0", "#ffffff"]); for (let i = 0; i < 4; i++) s.line(10 + i * 4, 10 + i, 10 + i * 4, 22 - i, "#3a4450"); s.rect(2, 13, 5, 7, "#c88a10"); },
  stam(s) { s.poly([[4, 12], [28, 12], [26, 28], [6, 28]], ["#8a1a1a", "#d03a2a", "#ff6a4a", "#ffb090"]); s.rect(4, 10, 24, 4, "#e0e0e0"); s.line(12, 10, 12, 5, "#7a7a7a", 2); s.line(20, 10, 20, 5, "#7a7a7a", 2); s.line(12, 5, 20, 5, "#7a7a7a", 2); },
  armor(s) { s.ell(16, 18, 13, 11, ["#6a4a00", "#c89010", "#ffd040", "#fff6b0"]); s.rect(3, 18, 26, 4, "#c89010"); s.ell(16, 12, 4, 3, ["#a0a0a0", "#ffffff"]); },
  lamp(s) { s.ell(16, 16, 10, 10, ["#8a6a00", "#ffd040", "#fff6a0", "#ffffff"]); for (let i = 0; i < 8; i++) { const a = i * Math.PI / 4; s.line(16 + Math.cos(a) * 12, 16 + Math.sin(a) * 12, 16 + Math.cos(a) * 15, 16 + Math.sin(a) * 15, "#ffe060"); } },
  speed(s) { s.ell(18, 18, 9, 8, ["#4a2a1a", "#8a5a3a", "#c08a6a", "#f0c0a0"]); for (const [x, y] of [[13, 9], [18, 7], [23, 9]]) s.ell(x, y, 2.6, 3, ["#8a5a3a", "#f0c0a0"]); s.line(2, 14, 8, 14, "#ffffff", 2); s.line(1, 20, 7, 20, "#ffffff", 2); s.line(3, 26, 9, 26, "#ffffff", 2); },
  radar(s) { s.ell(16, 18, 8, 7, ["#4a2a1a", "#8a5a3a", "#c08a6a"]); s.disc(16, 17, 2, "#ff8aa8"); for (const d of [-1, 1]) for (const k of [0, 1, 2]) s.line(16 + d * 4, 19 + k, 16 + d * 15, 14 + k * 5, "#ffffff"); },
  luck(s) { for (const [x, y] of [[11, 11], [21, 11], [11, 21], [21, 21]]) s.ell(x, y, 6, 6, ["#0a4a1a", "#1a9a3a", "#5ad86a", "#c8ffc0"]); s.line(16, 16, 22, 30, "#1a6a2a", 2); },
  bomb(s) { s.poly([[8, 10], [24, 10], [24, 30], [8, 30]], ["#6a0a0a", "#c8201a", "#ff5a3a", "#ffa090"]); s.rect(8, 16, 16, 3, "#3a2010"); s.rect(8, 24, 16, 3, "#3a2010"); s.line(16, 10, 20, 3, "#d0c0a0"); s.disc(21, 3, 2, "#ffd040"); },
  shroom(s) { s.ell(16, 13, 13, 9, ["#5a0a1a", "#c82a3a", "#ff5a6a", "#ffc0c8"]); for (const [x, y] of [[10, 10], [19, 8], [22, 14]]) s.disc(x, y, 2, "#ffffff"); s.poly([[12, 18], [20, 18], [21, 30], [11, 30]], ["#c8b090", "#f0e0c8", "#ffffff"]); },
  snack(s) { s.ell(16, 12, 13, 6, ["#8a5a1a", "#d09040", "#f0c070"]); s.rect(4, 15, 24, 3, "#5ac83a"); s.rect(4, 18, 24, 3, "#e05a3a"); s.ell(16, 23, 13, 5, ["#8a5a1a", "#d09040", "#f0c070"]); },
  patch(s) { s.poly([[4, 20], [20, 4], [28, 12], [12, 28]], ["#c8a888", "#f0d8c0", "#fff4e8"]); s.poly([[12, 14], [16, 10], [22, 16], [18, 20]], ["#e0c0a0", "#fff8f0"]); s.disc(16, 16, 1.4, "#c8203a"); },
  flare(s) { s.rect(13, 12, 7, 18, "#c8301a"); s.rect(13, 12, 2, 18, "#ff7a5a"); s.ell(16, 8, 7, 7, ["#ff8a1a", "#ffd040", "#fff8c0", "#ffffff"]); },
  pick(s) { s.line(6, 28, 22, 8, "#8a5a2a", 3); s.poly([[12, 6], [28, 4], [30, 10], [24, 8], [16, 10]], ["#3a4450", "#7a8a9a", "#c8d4e0"]); },
  depth(s) { s.poly([[16, 30], [4, 16], [11, 16], [11, 2], [21, 2], [21, 16], [28, 16]], ["#3a6a9a", "#5aa0e0", "#a0d8ff"]); },
  star(s) { const p = []; for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + (i * Math.PI) / 5, r = i % 2 ? 6 : 14; p.push([16 + Math.cos(a) * r, 17 + Math.sin(a) * r]); } s.poly(p, ["#8a5a00", "#e0a010", "#ffe040", "#fff8b0"]); },
  lock(s) { s.rect(8, 14, 16, 14, "#7a7a8a"); s.rect(8, 14, 16, 2, "#b0b0c0"); s.line(11, 14, 11, 8, "#5a5a6a", 2); s.line(21, 14, 21, 8, "#5a5a6a", 2); s.line(11, 7, 21, 7, "#5a5a6a", 2); s.rect(15, 19, 3, 5, "#2a2a3a"); },
};
export function icon(name, size = 32) {
  const s = new Spr(size);
  ICONS[name](s);
  return s.outline(INK);
}

// ---------- relic icons (48 px) ----------
const RPAL = {
  copper: ["#5a2410", "#a8481e", "#e07a3a", "#ffc08a"], gold: ["#6a3a00", "#c88a10", "#ffd040", "#fff6b0"],
  bone: ["#6a5a40", "#b0a080", "#e0d4b8", "#fffaf0"], clay: ["#5a2010", "#9a4020", "#d06a3a", "#f0a070"],
  paper: ["#6a5030", "#b09060", "#e8d4a0", "#fff8e0"], silver: ["#3a4450", "#7a8a9a", "#c8d4e0", "#ffffff"],
  fungus: ["#2a0a4a", "#6a2aa8", "#b46aff", "#e8c8ff"], ice: ["#0c2a5a", "#2a6ac0", "#7ac0ff", "#e0f6ff"],
  amber: ["#5a2a00", "#b06a00", "#ffb030", "#fff0a0"], prism: ["#3a0a4a", "#a01aa0", "#ff5ad8", "#ffd0f8"],
  obsid: ["#05040a", "#1c1428", "#3e2e5a", "#a890e0"], magma: ["#4a0a04", "#b02a0a", "#ff6a1a", "#ffe070"],
};
const RICON = {
  trowel(s, p) { s.line(10, 40, 22, 26, "#7a4a20", 4); s.poly([[20, 28], [36, 8], [42, 14], [26, 32]], p); },
  locket(s, p) { s.line(24, 4, 24, 12, p[1]); s.ell(24, 26, 14, 15, p, { spec: "#ffffff" }); s.ell(24, 26, 8, 9, [p[0], p[1]]); },
  spiral(s, p) { s.ell(24, 26, 17, 15, ["#8a7050", "#c8b088", "#ecdcb8"]); for (let k = 0; k < 40; k++) { const a = k * 0.42, r = 1 + k * 0.36; s.px(24 + Math.cos(a) * r, 26 + Math.sin(a) * r * 0.85, p[0]); } },
  vase(s, p) { s.poly([[18, 6], [30, 6], [28, 14], [38, 26], [32, 42], [16, 42], [10, 26], [20, 14]], p); s.line(12, 26, 36, 26, p[0]); },
  idol(s, p) { s.ell(24, 14, 9, 9, p, { spec: "#ffffff" }); s.poly([[14, 22], [34, 22], [38, 44], [10, 44]], p); s.rect(20, 12, 2, 3, p[0]); s.rect(27, 12, 2, 3, p[0]); },
  scroll(s, p) { s.poly([[8, 12], [40, 12], [40, 38], [8, 38]], p); s.ell(8, 25, 4, 14, [p[0], p[1], p[2]]); s.ell(40, 25, 4, 14, [p[0], p[1], p[2]]); for (let i = 0; i < 4; i++) s.line(14, 18 + i * 5, 34 - (i % 2) * 6, 18 + i * 5, p[0]); s.disc(28, 30, 2, "#c8203a"); },
  shell(s, p) { s.poly([[24, 44], [6, 18], [16, 6], [32, 6], [42, 18]], p); for (let i = 0; i < 5; i++) s.line(24, 42, 10 + i * 7, 10, p[0]); },
  crown(s, p) { s.poly([[6, 40], [8, 14], [16, 26], [24, 8], [32, 26], [40, 14], [42, 40]], p); for (const x of [14, 24, 34]) s.disc(x, 34, 3, "#4a8aff"); },
  lantern(s, p) { s.rect(14, 12, 20, 28, "#3a2a1a"); s.rect(17, 15, 14, 22, "#ffd860"); s.disc(24, 26, 4, "#ffffff"); s.line(24, 4, 24, 12, p[1], 2); s.rect(12, 38, 24, 4, p[1]); s.rect(12, 10, 24, 3, p[1]); },
  jar(s, p) { s.ell(24, 28, 15, 15, ["#2a3a4a", "#5a7a9a", "#a0c0e0", "#ffffff"]); s.ell(24, 30, 10, 9, p, { spec: "#ffffff" }); s.rect(14, 8, 20, 6, "#8a5a2a"); },
  ring(s, p) { s.ell(24, 28, 16, 14, p); s.ell(24, 28, 10, 8, [p[0], p[0]]); s.disc(24, 28, 7.5, 0); for (let y = 0; y < 48; y++) for (let x = 0; x < 48; x++) if ((x - 24) ** 2 + (y - 28) ** 2 < 56) s.px(x, y, 0); s.ell(24, 12, 6, 5, ["#0a8a4a", "#3ae08a", "#d0ffe6"]); },
  feather(s, p) { s.poly([[10, 42], [30, 6], [40, 10], [18, 40]], p); s.line(10, 42, 36, 8, p[0]); },
  orb(s, p) { s.ell(24, 22, 16, 16, p, { spec: "#ffffff" }); s.poly([[12, 36], [36, 36], [38, 44], [10, 44]], ["#3a2a1a", "#7a5a3a", "#a87a50"]); },
  dagger(s, p) { s.poly([[24, 2], [30, 28], [18, 28]], p); s.rect(12, 28, 24, 4, "#8a6a40"); s.rect(21, 32, 6, 12, "#5a3a20"); },
  tooth(s, p) { s.poly([[14, 6], [34, 6], [38, 14], [28, 44], [20, 44], [10, 14]], p); },
  skull(s, p) { s.ell(24, 20, 16, 15, p, { spec: "#ffffff" }); s.rect(16, 30, 16, 10, p[1]); s.disc(18, 22, 4, "#120a10"); s.disc(30, 22, 4, "#120a10"); for (let i = 0; i < 4; i++) s.line(18 + i * 4, 34, 18 + i * 4, 40, p[0]); },
  gem(s, p) { gem(s, 24, 24, 18, p); },
  paw(s, p) { s.ell(24, 30, 12, 11, p, { spec: "#ffffff" }); for (const [x, y] of [[12, 14], [20, 10], [28, 10], [36, 14]]) s.ell(x, y, 4, 5, p); },
  shield(s, p) { s.poly([[8, 6], [40, 6], [38, 26], [24, 44], [10, 26]], p); s.line(24, 8, 24, 40, p[0], 2); s.line(10, 18, 38, 18, p[0], 2); },
  mirror(s, p) { s.ell(24, 20, 15, 17, ["#5a3a10", "#a8741e", "#e0aa40"]); s.ell(24, 20, 11, 13, p, { spec: "#ffffff" }); s.rect(21, 36, 6, 10, "#a8741e"); },
  egg(s, p) { s.ell(24, 26, 14, 18, p, { spec: "#ffffff" }); s.line(14, 24, 20, 30, p[0]); s.line(20, 30, 26, 22, p[0]); s.line(26, 22, 32, 28, p[0]); },
};
export function relicIcon(r, locked = false) {
  const s = new Spr(48);
  RICON[r.icon](s, RPAL[r.pal]);
  s.outline(INK);
  if (locked) for (let i = 0; i < s.d.length; i++) if (s.d[i] >>> 24) s.d[i] = pack("#2a2236");
  return s;
}

// ---------- town ----------
function plankWall(s, x, y, w, h, ramp, plank = 8) {
  s.vgrad(x, y, w, h, ramp);
  for (let j = y + plank; j < y + h; j += plank) s.line(x, j, x + w - 1, j, ramp[0]);
  for (let j = y, row = 0; j < y + h; j += plank, row++)
    for (let i = x + ((row % 2) * 13 + 7); i < x + w; i += 26) s.line(i, j + 1, i, Math.min(y + h - 1, j + plank - 1), ramp[0]);
}
function roof(s, x, y, w, h, ramp) {
  s.poly([[x - 10, y + h], [x + w / 2, y], [x + w + 10, y + h]], ramp);
  for (let j = y + 8; j < y + h; j += 7) {
    const half = ((j - y) / h) * (w / 2 + 10);
    for (let i = x + w / 2 - half; i < x + w / 2 + half; i += 8) s.line(i, j, i + 4, j + 2, ramp[0]);
  }
  s.line(x - 10, y + h, x + w + 10, y + h, ramp[0], 2);
}
function door(s, x, y, w, h) {
  s.rect(x - 2, y - 2, w + 4, h + 2, "#3a2010");
  s.vgrad(x, y, w, h, ["#1a0c06", "#2a160a", "#3a1e0e"]);
  s.disc(x + w / 2, y, w / 2, "#2a160a");
  s.disc(x + w - 5, y + h / 2, 1.5, "#ffd040");
}
function windowLit(s, x, y, w, h) {
  s.rect(x - 2, y - 2, w + 4, h + 4, "#3a2010");
  s.vgrad(x, y, w, h, ["#ffb040", "#ffd870", "#fff2b0"]);
  s.line(x + w / 2, y, x + w / 2, y + h - 1, "#3a2010", 2); s.line(x, y + h / 2, x + w - 1, y + h / 2, "#3a2010", 2);
}
function sign(s, x, y, iconName) {
  s.line(x + 6, y - 8, x + 6, y, "#3a2a1a"); s.line(x + 34, y - 8, x + 34, y, "#3a2a1a");
  s.poly([[x, y], [x + 40, y], [x + 40, y + 30], [x, y + 30]], ["#4a2a10", "#7a4a20", "#a86a30", "#d09050"]);
  const ic = icon(iconName);
  s.draw(ic, x + 4, y - 1);
}
export function building(kind) {
  const s = new Spr(256, 224);
  const base = 224; // bottom of the canvas sits on the grass
  if (kind === "market") {
    plankWall(s, 30, 96, 196, base - 96, ["#4a2810", "#6a3c1c", "#8a5228", "#a86a36"]);
    roof(s, 30, 40, 196, 58, ["#5a1010", "#9a2020", "#d03a2a", "#f06a4a"]);
    // striped awning
    for (let i = 0; i < 12; i++) s.poly([[36 + i * 16, 112], [52 + i * 16, 112], [52 + i * 16, 128], [36 + i * 16, 128]], i % 2 ? "#fff0d8" : "#d03a2a");
    for (let i = 0; i < 12; i++) s.disc(44 + i * 16, 128, 8, i % 2 ? "#fff0d8" : "#d03a2a");
    door(s, 112, 164, 32, base - 164);
    windowLit(s, 50, 150, 34, 30); windowLit(s, 172, 150, 34, 30);
    s.ell(212, 208, 20, 14, ["#3a2010", "#6a3c1c", "#8a5228"]);
    s.draw(oreIcon(ORES[4]), 196, 186); s.draw(oreIcon(ORES[5]), 210, 182);
    sign(s, 108, 62, "coin");
  } else if (kind === "workshop") {
    s.vgrad(28, 90, 200, base - 90, ["#3a3e48", "#545a66", "#6f7682", "#8d95a1"]);
    for (let j = 98; j < base; j += 14) for (let i = 28 + ((j / 14) % 2) * 14; i < 228; i += 28) s.rect(i, j, 27, 1, "#2a2e36"), s.rect(i, j - 13, 1, 13, "#2a2e36");
    roof(s, 28, 38, 200, 54, ["#1a2030", "#2a3448", "#3e4c66", "#5a6c8a"]);
    s.rect(188, 18, 18, 44, "#545a66"); s.rect(188, 18, 18, 4, "#8d95a1");
    door(s, 96, 150, 64, base - 150);
    s.rect(96, 150, 64, 2, "#ffd040");
    windowLit(s, 42, 130, 34, 30); windowLit(s, 182, 130, 30, 30);
    s.poly([[190, 204], [236, 204], [230, 214], [196, 214]], ["#1a1a22", "#3a3a48", "#5a5a6a"]); s.rect(204, 214, 18, 10, "#2a2a34");
    sign(s, 108, 56, "drill");
  } else if (kind === "gadget") {
    plankWall(s, 44, 104, 168, base - 104, ["#1a4020", "#2a5a30", "#3a7a40", "#5a9a5a"]);
    roof(s, 44, 54, 168, 52, ["#7a3a00", "#b05a10", "#e08a2a", "#ffb050"]);
    door(s, 112, 160, 32, base - 160);
    windowLit(s, 60, 140, 30, 28); windowLit(s, 168, 140, 30, 28);
    for (let i = 0; i < 3; i++) s.draw(icon("bomb"), 172 + i * 12, 192 - (i % 2) * 6);
    sign(s, 108, 70, "bomb");
  } else if (kind === "tube") {
    const brass = ["#5a3a10", "#a8741e", "#e0aa40", "#fff0a0"];
    s.vgrad(60, 100, 136, base - 100, ["#2a3a48", "#3a5266", "#4a6a84", "#6a8aa4"]);
    s.ell(128, 100, 70, 40, ["#2a3a48", "#3a5266", "#4a6a84", "#6a8aa4"]);
    s.rect(118, 8, 20, 60, brass[1]); s.rect(118, 8, 4, 60, brass[3]); s.rect(134, 8, 4, 60, brass[0]);
    for (let j = 10; j < 64; j += 14) s.rect(114, j, 28, 5, brass[2]);
    s.ell(128, 168, 30, 44, ["#1a4a5a", "#3a8aa0", "#8ae0f0", "#e0ffff"], { k: 0.8 });
    s.rect(90, 120, 76, 6, brass[1]); s.rect(90, 210, 76, 8, brass[1]);
    s.line(114, 140, 122, 132, "#ffffff", 2);
    sign(s, 168, 112, "depth");
  } else if (kind === "museum") {
    const st = ["#8a8090", "#b0a8b8", "#d8d0e0", "#f4f0fa"];
    s.vgrad(24, 104, 208, base - 104, st);
    s.poly([[14, 104], [128, 44], [242, 104]], st);
    s.poly([[44, 98], [128, 58], [212, 98]], ["#c89010", "#ffd040"]);
    s.rect(14, 100, 228, 8, st[1]);
    for (let i = 0; i < 5; i++) { s.vgrad(38 + i * 42, 112, 16, 100, ["#a098a8", "#e0d8e8", "#ffffff"]); s.rect(34 + i * 42, 110, 24, 4, st[1]); s.rect(34 + i * 42, 208, 24, 4, st[1]); }
    door(s, 112, 160, 32, base - 160);
    s.rect(14, base - 10, 228, 10, st[1]);
    s.draw(relicIcon({ icon: "skull", pal: "bone" }), 104, 50);
  } else if (kind === "board") {
    s.line(96, 120, 96, base, "#4a2a10", 5); s.line(160, 120, 160, base, "#4a2a10", 5);
    s.poly([[80, 112], [176, 112], [176, 182], [80, 182]], ["#4a2a10", "#7a4a20", "#a86a30", "#c89050"]);
    s.poly([[74, 104], [182, 104], [182, 114], [74, 114]], ["#3a1e0a", "#5a3010"]);
    for (const [x, y, c] of [[88, 122, "#fff4d8"], [128, 126, "#ffe0e0"], [100, 150, "#e0f0ff"], [140, 154, "#fff4d8"]]) {
      s.rect(x, y, 30, 24, c); s.rect(x + 13, y - 2, 4, 4, "#c8203a");
      for (let k = 0; k < 3; k++) s.line(x + 4, y + 7 + k * 5, x + 25, y + 7 + k * 5, "#8a7a6a");
    }
  }
  return s.outline(INK);
}
export function tree(seed) {
  const s = new Spr(128, 160), r = mulberry(seed);
  s.poly([[56, 160], [58, 90], [70, 90], [74, 160]], ["#3a2010", "#5a3418", "#7a4a24"]);
  const leaf = ["#123a1a", "#1e5a26", "#2e7e34", "#4aa84a", "#8ad06a"];
  for (let i = 0; i < 7; i++) s.ell(64 + (r() - 0.5) * 56, 60 + (r() - 0.5) * 50, 20 + r() * 12, 18 + r() * 10, leaf);
  s.ell(64, 50, 30, 26, leaf, { spec: "#c8f0a0" });
  return s.outline(INK);
}
export function bush(seed) {
  const s = new Spr(96, 48), r = mulberry(seed), leaf = ["#123a1a", "#1e5a26", "#2e7e34", "#4aa84a", "#8ad06a"];
  for (let i = 0; i < 4; i++) s.ell(20 + i * 18 + r() * 6, 30 - r() * 6, 14, 12, leaf);
  if (r() < 0.6) for (let i = 0; i < 4; i++) s.disc(16 + r() * 64, 20 + r() * 16, 2, r() < 0.5 ? "#ff6a8a" : "#ffe060");
  return s.outline(INK);
}
export function grassTop() {
  const s = new Spr(TILE, 20), g = ["#1e5a26", "#2e7e34", "#4aa84a", "#7ad05a", "#b0f080"].map((c) => pack(c));
  for (let x = 0; x < TILE; x++) {
    const h = 9 + Math.round(Math.sin(x * 0.7) * 2 + Math.sin(x * 2.3) * 1.5);
    for (let y = 0; y < h; y++) s.px(x, y, s.ramp(g, 1 - y / h + 0.1, x, y));
    if (hash2(x, 3) > 0.7) for (let y = -4; y < 0; y++) s.px(x, h + y - 9 < 0 ? 0 : 0, g[3]);
    s.px(x, h, "#1a3a14");
  }
  return s;
}

// ---------- assemble everything ----------
export function buildArt(img) {
  const A = { tiles: {}, walls: {}, ores: [], oreIcons: [], enemies: {}, icons: {}, relics: [], relicsLocked: [], build: {} };
  const ai = (name, fallback) => (img[name] ? sprFrom(img[name]) : fallback());
  A.tileSpr = {
    [T.DIRT]: dirtTile(11),
    [T.CLAY]: ai("t_clay", () => dirtTileFallback(12)),
    [T.STONE]: stoneTile(31),
    [T.FUNGUS]: ai("t_mush", () => stoneTile(41)),
    [T.ICE]: ai("t_ice", () => stoneTile(51)),
    [T.FOSSIL]: img.t_fossil ? sprFrom(img.t_fossil) : fossilTile(61),
    [T.CRYSTAL]: ai("t_crystal", () => stoneTile(71)),
    [T.RUIN]: brickTile(81),
    [T.BASALT]: basaltTile(91),
    [T.BEDROCK]: bedrockTile(101),
  };
  for (const [k, s] of Object.entries(A.tileSpr)) A.tiles[k] = s.canvas();
  BIOMES.forEach((b, i) => {
    A.walls[i] = wallFrom(A.tileSpr[b.mat], ["#1a0e08", "#1e0a06", "#10141c", "#140a24", "#081428", "#1a140a", "#08141a", "#140e06", "#140606", "#1a0404"][i]).canvas();
  });
  
  A.ores = ORES.map((o, i) => [0, 1, 2].map((v) => oreCluster(o, 1000 + i * 10 + v).canvas()));
  A.oreIcons = ORES.map((o) => oreIcon(o).canvas());
  A.chest = chestSpr().canvas();
  A.relic = relicSpr().canvas();
  A.gas = [0, 1].map((i) => gasOverlay(500 + i).canvas());
  A.boulder = boulderSpr(5).canvas();
  A.icicle = icicleSpr().canvas();
  A.station = stationSpr().canvas();
  A.lava = lavaFrames().map((s) => s.canvas());
  A.cracks = crackFrames().map((s) => s.canvas());
  for (const k of Object.keys(EN)) {
    A.enemies[k] = [0, 1].map((f) => EN[k](f));
    A.enemies[k] = A.enemies[k].map((s) => ({ r: s.canvas(), l: s.flipX().canvas() }));
  }
  A.bossHead = [bossHead(false), bossHead(true)].map((s) => ({ r: s.canvas(), l: s.flipX().canvas() }));
  A.bossSeg = bossSeg(40).canvas();
  A.bossTail = bossSeg(28, true).canvas();
  for (const k of Object.keys(ICONS)) A.icons[k] = icon(k).canvas();
  A.build = Object.fromEntries(["market", "workshop", "gadget", "tube", "museum", "board"].map((k) => [k, building(k).canvas()]));
  A.trees = [1, 2, 3].map((i) => tree(i * 13).canvas());
  A.bushes = [1, 2, 3].map((i) => bush(i * 7).canvas());
  A.grass = grassTop().canvas();
  return A;
}
export function relicArt(RELICS) {
  return {
    on: RELICS.map((r) => relicIcon(r).canvas()),
    off: RELICS.map((r) => relicIcon(r, true).canvas()),
  };
}
