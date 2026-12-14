// Pixel art for the spoils, painted once on small canvases: a gold coin turning in six frames, a four-frame twinkle,
// and the back of a reward card (an indigo lattice in a gold frame around the tower's seal). Shown at 2x, pixelated.

const INK = "#1a0e06";

function canvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  const px = (x, y, col, ww = 1, hh = 1) => { if (col) { g.fillStyle = col; g.fillRect(x, y, ww, hh); } };
  return { c, g, px, url: () => c.toDataURL() };
}

// a coin seen turning: full face, three quarters, half, edge, and back round; lit from the top left
const GOLD = { o: "#5a3410", d: "#b8741c", m: "#f0b030", l: "#ffd860", h: "#fff6c0" };
function coinSpin() {
  const S = 12, widths = [10, 8, 5, 2, 5, 8], { px, url } = canvas(S * widths.length, S);
  widths.forEach((w, f) => {
    const ox = f * S, cx = ox + 6, rx = w / 2, ry = 5;
    for (let y = 0; y < S; y++) for (let x = ox; x < ox + S; x++) {
      const dx = (x + 0.5 - cx) / Math.max(rx, 0.5), dy = (y + 0.5 - 6) / ry, d = dx * dx + dy * dy;
      if (d > 1) continue;
      const edge = d > (w > 4 ? 0.62 : 0.3);
      let col = edge ? GOLD.d : GOLD.m;
      if (dx + dy < -0.7) col = edge ? GOLD.l : GOLD.l;
      if (dx + dy > 0.9) col = GOLD.d;
      px(x, y, col);
    }
    // outline
    for (let y = 0; y < S; y++) for (let x = ox; x < ox + S; x++) {
      const inside = (xx, yy) => { const dx = (xx + 0.5 - cx) / Math.max(rx, 0.5), dy = (yy + 0.5 - 6) / ry; return dx * dx + dy * dy <= 1; };
      if (!inside(x, y) && (inside(x - 1, y) || inside(x + 1, y) || inside(x, y - 1) || inside(x, y + 1))) px(x, y, GOLD.o);
    }
    // the face's mark: a small tower, and a glint
    if (w >= 8) {
      const mx = cx - 1;
      px(mx, 3, GOLD.d, 2, 5); px(mx - 1, 3, GOLD.d); px(mx + 2, 3, GOLD.d); px(mx, 4, GOLD.l);
      px(cx - 3, 2, GOLD.h); px(cx - 4, 3, GOLD.h);
    } else if (w >= 5) px(cx - 1, 3, GOLD.d, 1, 5);
    else px(cx - 1, 2, GOLD.h, 1, 3);
  });
  return url();
}

// a twinkle: a point, a cross, a star with rays, a cross
function sparkle() {
  const S = 9, { px, url } = canvas(S * 4, S), W = "#ffffff", Y = "#fff0a0";
  const f0 = (o) => { px(o + 4, 4, W); };
  const f1 = (o) => { px(o + 4, 3, Y, 1, 3); px(o + 3, 4, Y, 3, 1); px(o + 4, 4, W); };
  const f2 = (o) => { px(o + 4, 0, Y, 1, 9); px(o + 0, 4, Y, 9, 1); px(o + 4, 2, W, 1, 5); px(o + 2, 4, W, 5, 1); px(o + 3, 3, Y); px(o + 5, 3, Y); px(o + 3, 5, Y); px(o + 5, 5, Y); };
  [f0, f1, f2, f1].forEach((fn, i) => fn(i * S));
  return url();
}

// the back of a reward card
function cardBack() {
  const W = 72, H = 100, { px, url } = canvas(W, H);
  const F = { h: "#fff2c0", l: "#f6d48a", m: "#c8913a", d: "#8a5524", k: "#2a1606" };
  // the field: deep indigo, a lattice of diamonds with studs where the lines cross
  px(0, 0, "#150e30", W, H);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const a = (x + y) % 10, b = (x - y + 1000) % 10;
    if (a === 0 || b === 0) px(x, y, "#261a52");
    if (a === 0 && b === 0) px(x, y, "#4a3a8e");
  }
  // a soft glow behind the seal
  const cx = W / 2, cy = H / 2;
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const d = Math.hypot(x + 0.5 - cx, (y + 0.5 - cy) * 0.9);
    if (d < 26 && (x + y) % 2 === 0 && d > 15) px(x, y, d < 20 ? "#3a2a78" : "#2c2060");
  }
  // gold frame: ink edge, lit top and left, shadowed bottom and right
  px(0, 0, F.k, W, 1); px(0, H - 1, F.k, W, 1); px(0, 0, F.k, 1, H); px(W - 1, 0, F.k, 1, H);
  px(1, 1, F.h, W - 2, 1); px(1, 1, F.h, 1, H - 2);
  px(2, 2, F.l, W - 4, 1); px(2, 2, F.l, 1, H - 4);
  px(1, H - 2, F.d, W - 2, 1); px(W - 2, 1, F.d, 1, H - 2);
  px(2, H - 3, F.m, W - 4, 1); px(W - 3, 2, F.m, 1, H - 4);
  px(3, 3, F.k, W - 6, 1); px(3, H - 4, F.k, W - 6, 1); px(3, 3, F.k, 1, H - 6); px(W - 4, 3, F.k, 1, H - 6);
  // the inner line and its corners, each with a red gem
  const ix = 7, iy = 7;
  px(ix, iy, F.m, W - 2 * ix, 1); px(ix, H - iy - 1, F.d, W - 2 * ix, 1); px(ix, iy, F.m, 1, H - 2 * iy); px(W - ix - 1, iy, F.d, 1, H - 2 * iy);
  for (const [x, y] of [[ix, iy], [W - ix - 1, iy], [ix, H - iy - 1], [W - ix - 1, H - iy - 1]]) {
    px(x - 2, y - 2, F.k, 5, 5); px(x - 1, y - 1, F.l, 3, 3); px(x, y, "#e0304a"); px(x - 1, y - 1, F.h);
  }
  // filigree at the top and bottom of the inner frame
  for (const y of [iy + 4, H - iy - 5]) {
    px(cx - 8, y, F.m, 16, 1); px(cx - 2, y - 1, F.l, 4, 3); px(cx - 1, y - 2, F.l, 2, 5); px(cx - 1, y, "#8ad8ff", 2, 1);
    px(cx - 11, y, F.d, 2, 1); px(cx + 9, y, F.d, 2, 1);
  }
  // the seal: a gold ring around the tower, a blue light burning at its top
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    const d = Math.hypot(x + 0.5 - cx, y + 0.5 - cy);
    if (d <= 14.5 && d > 12.5) px(x, y, x + y < cx + cy ? F.l : F.m);
    else if (d <= 12.5 && d > 11.5) px(x, y, F.k);
    else if (d <= 11.5) px(x, y, y < cy - 2 ? "#221650" : "#1a1040");
    if (d <= 15.5 && d > 14.5) px(x, y, F.k);
  }
  const tx = cx - 4, ty = cy - 6;
  px(tx, ty + 3, F.m, 8, 11); px(tx, ty + 3, F.l, 2, 11); px(tx + 6, ty + 3, F.d, 2, 11);
  for (const k of [0, 3, 6]) px(tx + k, ty + 1, F.l, 2, 2);
  px(tx, ty + 2, F.m, 8, 1);
  px(tx + 3, ty + 6, F.k, 2, 3); px(tx + 3, ty + 11, F.k, 2, 3);
  px(tx - 2, ty + 14, F.d, 12, 1); px(tx - 1, ty + 13, F.m, 10, 1);
  px(cx - 1, ty - 3, "#8ad8ff", 2, 3); px(cx - 1, ty - 4, "#e0f6ff", 2, 1); px(cx - 2, ty - 2, "#3a8ad8"); px(cx + 1, ty - 2, "#3a8ad8");
  return url();
}

let made = null;
export function lootArt() {
  if (made) return made;
  made = { coin: coinSpin(), spark: sparkle(), back: cardBack() };
  return made;
}
