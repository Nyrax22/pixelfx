// close-ups for the panels: a hero's head and shoulders with a real face. The fighters are drawn small for battle, where a
// face is a few pixels; a portrait wants eyes that look somewhere, brows, a nose, a mouth, an ear and hair. Each is painted
// from plain shapes, lit from the upper left like the bodies, in the hero's own colours (or the clothes bought for them).
//
// paintBust(kind, P) -> { w, h, color, light }: colours as the game's frames keep them (r in the low byte), and a light
// layer for what glows. P holds four-tone ramps (lit to deep) and single colours:
//   skin, hair, cloth, cloth2, trim, metal, band; ink, eye, white, glow (0 for none)

export const BUST_W = 40, BUST_H = 40;
const LX = -0.531, LY = -0.696, LZ = 0.483;

export function paintBust(kind, P) {
  const W = BUST_W, H = BUST_H, C = new Uint32Array(W * H), L = new Uint32Array(W * H);
  const cx = 20, cy = 16;
  const ok = (x, y) => x >= 0 && y >= 0 && x < W && y < H;
  const put = (x, y, c) => { if (ok(x, y) && c) C[y * W + x] = c; };
  const get = (x, y) => (ok(x, y) ? C[y * W + x] : 0);
  const glow = (x, y, c, k) => {
    if (!ok(x, y) || !c) return;
    const i = y * W + x, l = L[i];
    const r = Math.min(255, (l & 255) + (c & 255) * k), g = Math.min(255, ((l >>> 8) & 255) + ((c >>> 8) & 255) * k), b = Math.min(255, ((l >>> 16) & 255) + ((c >>> 16) & 255) * k);
    L[i] = (255 << 24) | (b << 16) | (g << 8) | r;
  };
  // an ellipse: is the pixel inside, and how is it lit (0 lit to 3 deep)
  const inE = (x, y, e) => { const u = (x + 0.5 - e[0]) / e[2], v = (y + 0.5 - e[1]) / e[3]; return u * u + v * v <= 1; };
  const lit = (x, y, e, bias = 0) => {
    const u = (x + 0.5 - e[0]) / e[2], v = (y + 0.5 - e[1]) / e[3], z = Math.sqrt(Math.max(0, 1 - u * u - v * v));
    const l = LX * u + LY * v + LZ * z + bias;
    return l > 0.62 ? 0 : l > 0.22 ? 1 : l > -0.18 ? 2 : 3;
  };
  const tone = (ramp, t) => ramp[Math.max(0, Math.min(3, t))];
  // a spike of hair: a wedge tapering from a base on the head (half-width w) out to a point, lit on the side facing the light
  const spike = (bx, by, tx, ty, w, ramp) => {
    const dx = tx - bx, dy = ty - by, L2 = dx * dx + dy * dy, n = Math.sqrt(L2), nx = -dy / n, ny = dx / n, toLight = nx * LX + ny * LY;
    for (let y = Math.floor(Math.min(by, ty) - w - 1); y <= Math.max(by, ty) + w + 1; y++) for (let x = Math.floor(Math.min(bx, tx) - w - 1); x <= Math.max(bx, tx) + w + 1; x++) {
      const px = x + 0.5 - bx, py = y + 0.5 - by, a = (px * dx + py * dy) / L2, b = px * nx + py * ny;
      if (a < 0 || a > 1 || Math.abs(b) > w * (1 - a) + 0.25) continue;
      put(x, y, tone(ramp, b * toLight > 0.3 ? 0 : b * toLight > -0.3 ? 1 : 2));
    }
  };
  const fillE = (e, ramp, bias = 0, keep = null) => {
    for (let y = Math.floor(e[1] - e[3]); y <= e[1] + e[3]; y++) for (let x = Math.floor(e[0] - e[2]); x <= e[0] + e[2]; x++) {
      if (!inE(x, y, e) || (keep && !keep(x, y))) continue;
      put(x, y, tone(ramp, lit(x, y, e, bias)));
    }
  };

  // ---- the shoulders and the neck
  const sh = [cx - 1, H + 7, 20, 15];
  const isTop = (x, y) => y >= cy + 13;
  if (kind === "mage") {
    // the robe, a gold edge down its front
    fillE(sh, P.cloth, 0.05, isTop);
    for (let y = cy + 15; y < H; y++) { const x = cx + 5 + ((y - cy - 15) >> 2); put(x, y, tone(P.trim, y < cy + 19 ? 0 : 1)); put(x + 1, y, tone(P.trim, 2)); put(x - 1, y, tone(P.cloth, 3)); }
  } else if (kind === "monk") {
    fillE(sh, P.cloth, 0.05, isTop);
    // the gi open at the collar: skin in a V, the lapels crossing
    for (let y = cy + 13; y < H; y++) {
      const half = Math.max(0, 6 - ((y - cy - 13) >> 1));
      for (let x = cx + 1 - half; x <= cx + 1 + half; x++) put(x, y, tone(P.skin, x < cx - 1 ? 2 : 1));
      put(cx - half, y, tone(P.cloth, 3)); put(cx + 2 + half, y, tone(P.cloth, 2));
    }
  } else if (kind === "blade") {
    // the cape falling behind the near shoulder, then a blue tabard over a steel breastplate
    fillE([cx - 12, H + 4, 10, 17], P.band, -0.25, (x, y) => y >= cy + 9);
    fillE(sh, P.cloth, 0.05, isTop);
    fillE([cx + 1, H + 2, 9, 9], P.metal, 0.2, (x, y) => y >= cy + 16);
    for (let y = cy + 17; y < H; y++) { put(cx - 4, y, tone(P.trim, 1)); put(cx + 7, y, tone(P.trim, 2)); }
    // pauldrons: the near one big and round, a gold rim at its edge; the far one peeking over the other shoulder
    const pd = [cx - 11, cy + 20, 8.5, 6.5];
    fillE(pd, P.metal, 0.2, (x, y) => y >= cy + 14);
    for (let y = cy + 14; y < H; y++) for (let x = 0; x < W; x++) if (inE(x, y, pd) && !inE(x, y, [pd[0], pd[1], pd[2] - 1.3, pd[3] - 1.3])) put(x, y, tone(P.trim, y < cy + 19 ? 0 : 1));
    fillE([cx + 13, cy + 22, 5.5, 5], P.metal, 0.05, (x, y) => y >= cy + 17);
    // the gorget: plates round the base of the neck
    for (let x = cx - 4; x <= cx + 6; x++) { put(x, cy + 13, tone(P.metal, x < cx - 1 ? 2 : 1)); put(x, cy + 14, tone(P.metal, x < cx ? 3 : 2)); }
  } else {
    fillE(sh, P.cloth, 0.05, isTop);
    // the collar
    for (let x = cx - 3; x <= cx + 5; x++) put(x, cy + 13, tone(P.cloth, 2));
  }
  // the neck, darker under the jaw
  if (kind !== "mage") for (let y = cy + 7; y <= cy + 13; y++) for (let x = cx - 2; x <= cx + 3; x++) put(x, y, tone(P.skin, y <= cy + 9 ? 3 : x <= cx ? 2 : 1));

  // ---- behind the head: long hair, the hood, the headband's tails
  const crown = [cx - 0.5, cy - 1.5, 8.2, 8.0], jaw = [cx + 1.8, cy + 2.6, 6.3, 6.4];
  const inHead = (x, y) => inE(x, y, crown) || inE(x, y, jaw);
  // the mage's hood: a cowl over the head with a long tail falling back, a mantle over the shoulders, open at the face
  const hoodE = [cx - 1, cy - 1.4, 9.8, 9.9], mantle = [cx - 1.5, cy + 13.5, 12, 7], openE = [cx + 6.6, cy + 3.2, 7.2, 7.6];
  const tail = (x, y) => {
    for (let k = 0; k <= 12; k++) {
      const t = k / 12, px = cx - 5 - 11 * t, py = cy - 5 - 2 * t + 9 * t * t, r = 4.6 * (1 - t) + 0.7;
      if ((x + 0.5 - px) ** 2 + (y + 0.5 - py) ** 2 <= r * r) return t;
    }
    return -1;
  };
  const inHood = (x, y) => inE(x, y, hoodE) || (y >= cy + 5 && inE(x, y, mantle)) || tail(x, y) >= 0;
  const grow = (e, d) => [e[0], e[1], e[2] + d, e[3] + d];
  if (kind === "mage") {
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (!inHood(x, y)) continue;
      let t;
      if (inE(x, y, hoodE)) t = lit(x, y, hoodE, 0.12);
      else if (y >= cy + 5 && inE(x, y, mantle)) t = lit(x, y, mantle, 0.02);
      else { const q = tail(x, y); t = q < 0.35 ? 1 : 2; if (!inHood(x, y - 1)) t = q < 0.6 ? 0 : 1; if (!inHood(x, y + 1)) t = 3; }
      // folds: one following the face, one down the back to the tail
      if (inE(x, y, grow(openE, 3.2)) && !inE(x, y, grow(openE, 2.4)) && y > cy - 6 && x < cx + 4) t = Math.min(3, t + 1);
      if (Math.abs((x - (cx - 4)) + (y - (cy - 6)) * 0.55) < 0.6 && y < cy + 4 && y > cy - 9) t = Math.min(3, t + 1);
      put(x, y, tone(P.cloth2, t));
    }
  }
  if (kind === "blade") {
    // the plume, springing from the crest and falling back behind the helm: red locks, lit on top, a darker strand in each
    const pts = [];
    for (let k = 0; k <= 24; k++) {
      const t = k / 24, u = 1 - t;
      // a curve from the crest, up and over to the back, down past the nape
      const x = u * u * (cx - 1.5) + 2 * u * t * (cx - 9) + t * t * (cx - 16), y = u * u * (cy - 11.5) + 2 * u * t * (cy - 16.5) + t * t * (cy + 2);
      pts.push([x, y, 3.9 * (1 - t) + 1.5]);
    }
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      let best = -1, bt = 0;
      pts.forEach(([px, py, r], k) => { const d = Math.hypot(x + 0.5 - px, y + 0.5 - py); if (d <= r && (best < 0 || d / r < best)) { best = d / r; bt = k / 24; } });
      if (best < 0) continue;
      const [px, py] = pts[Math.round(bt * 24)], above = y + 0.5 < py - 0.4 && x + 0.5 > px - 1;
      let t = above ? 0 : best < 0.45 ? 1 : 2;
      if (bt > 0.6) t = Math.min(3, t + 1);
      if (Math.abs(best - 0.55) < 0.12 && bt > 0.15) t = Math.min(3, t + 1);
      put(x, y, tone(P.band, t));
    }
  }
  if (kind === "monk") {
    // the headband's knot and two tails flying back
    for (const [x0, y0, n] of [[cx - 9, cy - 3, 6], [cx - 9, cy - 1, 5]]) for (let i = 0; i < n; i++) {
      const x = x0 - i, y = y0 + ((i * i) >> 3) + (i > 3 && n === 5 ? 1 : 0);
      put(x, y, tone(P.band, i < 2 ? 1 : 2)); put(x, y + 1, tone(P.band, 3));
    }
  }

  // ---- the head: skin, lit from the upper left
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (kind === "mage") {
      if (!inE(x, y, openE) || !(inHead(x, y) || inHood(x, y))) continue;
      // inside the cowl: the dark round the face, the brow in the brim's shadow
      if (!inHead(x, y)) { put(x, y, P.ink); continue; }
      const e = inE(x, y, jaw) && y > cy ? jaw : crown;
      const t = lit(x, y, e, 0.14);
      put(x, y, tone(P.skin, y <= cy - 3 ? 3 : y === cy - 2 ? Math.max(2, t) : t));
      continue;
    }
    if (!inHead(x, y)) continue;
    const e = inE(x, y, jaw) && y > cy ? jaw : crown;
    put(x, y, tone(P.skin, lit(x, y, e)));
  }

  // ---- in front: hair, hood rim, headband
  if (kind === "blade") {
    // the helm: a steel dome down to a gold brim over the brow, a guard down the side of the face and over the ear, a
    // flared neck guard behind; a ridge along the top, rivets, and the light catching the dome
    const helm = [cx - 0.6, cy - 2.6, 9.7, 9.4], brim = (x) => cy - 4 + (x > cx + 7 ? 1 : 0);
    const inHelm = (x, y) => {
      if (inE(x, y, helm) && y < brim(x)) return true;
      if (x <= cx - 1 && y <= cy + 6 && (inE(x, y, helm) || inE(x, y, [cx - 3, cy + 1, 8.6, 6.4]))) return true;
      return x <= cx - 5 && y <= cy + 8 && y >= cy && inE(x, y, [cx - 6, cy + 5, 7.2, 4.2]);
    };
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (!inHelm(x, y)) continue;
      let t = lit(x, y, helm, 0.08);
      if (y >= brim(x) - 1 && y < brim(x) + 1 && x > cx - 1) { put(x, y, tone(P.trim, y < brim(x) ? 0 : 2)); continue; }
      if (y > cy + 2 && x <= cx - 1) t = Math.max(t, x > cx - 4 ? 1 : 2);
      // the face guard's edge, and the neck guard's lip
      if (x === cx - 1 && y >= brim(x) && y <= cy + 6) t = 3;
      if (y === cy + 8 || (y === cy + 7 && x > cx - 4)) t = 3;
      put(x, y, tone(P.metal, t));
    }
    // the ridge: a raised band from the brim over the crown, lit on its near side
    for (let k = 0; k <= 30; k++) {
      const a = Math.PI * (0.06 + 0.62 * (k / 30)), x = Math.round(helm[0] + Math.cos(a) * (helm[2] - 1.2)), y = Math.round(helm[1] - Math.sin(a) * (helm[3] - 1.0));
      if (inHelm(x, y)) { put(x, y, tone(P.metal, 0)); if (inHelm(x, y + 1)) put(x, y + 1, tone(P.metal, 2)); }
    }
    // a white glint on the dome, rivets of gold on the face guard and the brim
    for (const [x, y] of [[cx - 4, cy - 8], [cx - 3, cy - 9], [cx - 5, cy - 7]]) if (inHelm(x, y)) put(x, y, 0xffffffff);
    for (const [x, y] of [[cx - 3, cy + 1], [cx - 3, cy + 4], [cx - 7, cy - 2], [cx + 3, brim(cx + 3) - 1]]) { put(x, y, tone(P.trim, 0)); if (get(x + 1, y + 1)) put(x + 1, y + 1, tone(P.trim, 3)); }
    // the plume's socket on the crest
    for (const [x, y, t] of [[cx - 2, cy - 12, 0], [cx - 1, cy - 12, 1], [cx - 2, cy - 11, 1], [cx - 1, cy - 11, 2]]) put(x, y, tone(P.trim, t));
    // a lock of hair escaping under the brim at the temple
    for (const [x, y, t] of [[cx, cy - 2, 1], [cx + 1, cy - 2, 2], [cx, cy - 1, 2]]) put(x, y, tone(P.hair, t));
  } else if (kind === "monk") {
    // short black hair, spiked, cut above the band
    const top = [cx - 0.6, cy - 3.6, 8.6, 6.6];
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (!inE(x, y, top) || y > cy - 3) continue;
      put(x, y, tone(P.hair, lit(x, y, top, 0.15)));
    }
    for (const [bx, by, tx, ty, w] of [[cx - 7, cy - 5, cx - 12.5, cy - 9.5, 2.4], [cx - 4, cy - 8, cx - 7.5, cy - 14, 2.4], [cx, cy - 9, cx - 0.5, cy - 15, 2.4], [cx + 4, cy - 8, cx + 6.5, cy - 13.5, 2.2]]) spike(bx, by, tx, ty, w, P.hair);
    // the band across the brow, curving round the head
    for (let x = cx - 9; x <= cx + 9; x++) {
      const y0 = cy - 3 + Math.round(((x - cx) / 9) ** 2 * -1 + (x > cx + 4 ? 1 : 0));
      if (!inHead(x, y0) && !inHead(x, y0 + 1)) continue;
      put(x, y0, tone(P.band, x < cx - 3 ? 2 : 0)); put(x, y0 + 1, tone(P.band, x < cx - 3 ? 3 : 1)); put(x, y0 + 2, tone(P.band, 3));
    }
  } else if (kind === "mage") {
    // the edge of the opening: gold piping, then the cloth turned back and catching the light
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      if (!inHood(x, y) || inE(x, y, openE)) continue;
      if (inE(x, y, grow(openE, 1.0))) put(x, y, tone(P.trim, y < cy - 1 ? 0 : y < cy + 6 ? 1 : 2));
      else if (inE(x, y, grow(openE, 2.0))) put(x, y, tone(P.cloth2, y < cy + 2 ? 0 : 1));
    }
  }
  // the ear, in front of the hair behind it (the knight's is under his helm)
  if (kind !== "mage" && kind !== "blade") {
    const ear = [cx - 3.4, cy + 3.0, 1.9, 2.5];
    fillE(ear, P.skin, 0.3);
    put(cx - 4, cy + 2, tone(P.skin, 2)); put(cx - 4, cy + 3, tone(P.skin, 3)); put(cx - 3, cy + 4, tone(P.skin, 2));
  }

  // ---- the face, looking right (the way he fights)
  const ink = P.ink, eye = P.eye, white = P.white;
  const nearX = cx + 2, farX = cx + 7, ey = cy + 1;
  if (kind === "mage") {
    // eyes that glow in the shadow of the hood: a lid over each, the light in them spilling onto the cheek
    const nx = cx + 2, fx = cx + 7, y0 = cy;
    for (let x = nx; x <= nx + 4; x++) put(x, y0, ink);
    put(nx, y0 + 1, tone(P.skin, 3)); put(nx + 1, y0 + 1, eye); put(nx + 2, y0 + 1, P.white2 || 0xffffffff); put(nx + 3, y0 + 1, eye); put(nx + 4, y0 + 1, ink);
    put(nx + 1, y0 + 2, tone(P.skin, 2)); put(nx + 2, y0 + 2, eye); put(nx + 3, y0 + 2, tone(P.skin, 2));
    put(fx, y0, ink); put(fx + 1, y0, ink); put(fx, y0 + 1, eye); put(fx + 1, y0 + 1, ink);
    for (const [x, y, k] of [[nx + 2, y0 + 1, 1], [nx + 1, y0 + 1, 0.7], [nx + 3, y0 + 1, 0.7], [nx + 2, y0 + 2, 0.5], [fx, y0 + 1, 0.7]])
      for (const [dx, dy, q] of [[0, 0, 0.55], [-1, 0, 0.22], [1, 0, 0.22], [0, -1, 0.18], [0, 1, 0.25], [0, 2, 0.1]]) glow(x + dx, y + dy, P.glow || eye, q * k);
    // a thin brow under the brim, a long nose, a closed mouth set firm
    for (const [x, y] of [[nx, y0 - 2], [nx + 1, y0 - 2], [nx + 2, y0 - 2], [nx + 3, y0 - 1], [fx, y0 - 2]]) put(x, y, ink);
    put(fx - 1, y0 + 2, tone(P.skin, 2)); put(fx - 1, y0 + 3, tone(P.skin, 2));
    put(cx + 8, cy + 4, tone(P.skin, 1)); put(cx + 9, cy + 4, tone(P.skin, 1)); put(cx + 7, cy + 5, tone(P.skin, 3)); put(cx + 8, cy + 5, tone(P.skin, 3));
    put(cx + 5, cy + 7, tone(P.skin, 3)); put(cx + 6, cy + 7, tone(P.skin, 3)); put(cx + 7, cy + 7, tone(P.skin, 2)); put(cx + 6, cy + 8, tone(P.skin, 1));
    // the clasp that holds the mantle: a gold ring round a stone of the eye's colour
    const kx = cx + 3, ky = cy + 12;
    for (const [dx, dy] of [[-1, -1], [0, -1], [1, -1], [-1, 0], [1, 0], [-1, 1], [0, 1], [1, 1]]) put(kx + dx, ky + dy, tone(P.trim, dy < 0 ? 0 : dy > 0 ? 2 : 1));
    put(kx, ky, eye); glow(kx, ky, P.glow || eye, 0.35);
  } else {
    // the near eye: a lash line over it, the white, the iris looking ahead with a glint, a lower lid in shade
    const nx = cx + 2, fx = cx + 7, y0 = cy;
    for (let x = nx; x <= nx + 4; x++) put(x, y0, ink);
    put(nx, y0 + 1, white); put(nx + 1, y0 + 1, white); put(nx + 2, y0 + 1, eye); put(nx + 3, y0 + 1, ink); put(nx + 4, y0 + 1, ink);
    put(nx + 1, y0 + 2, tone(P.skin, 2)); put(nx + 2, y0 + 2, eye); put(nx + 3, y0 + 2, eye); put(nx + 4, y0 + 2, tone(P.skin, 2));
    put(nx + 3, y0 + 1, P.white2 || 0xffffffff);
    // the far eye, turned away behind the bridge of the nose
    put(fx, y0, ink); put(fx + 1, y0, ink);
    put(fx, y0 + 1, eye); put(fx + 1, y0 + 1, ink);
    put(fx, y0 + 2, eye);
    // brows: set low over the eyes, a fighter's frown
    const brow = kind === "monk" ? ink : tone(P.hair, 3);
    for (const [x, y] of [[nx - 1, y0 - 3], [nx, y0 - 3], [nx + 1, y0 - 2], [nx + 2, y0 - 2], [nx + 3, y0 - 2], [nx + 4, y0 - 1], [fx - 1, y0 - 1], [fx, y0 - 2], [fx + 1, y0 - 2]]) put(x, y, brow);
    if (kind === "monk") for (const [x, y] of [[nx, y0 - 4], [nx + 1, y0 - 3], [nx + 2, y0 - 3], [fx + 1, y0 - 3]]) put(x, y, brow);
    // the nose: the bridge in shade, the tip catching the light, sitting proud of the cheek
    put(fx - 1, y0 + 2, tone(P.skin, 2)); put(fx - 1, y0 + 3, tone(P.skin, 2));
    put(cx + 8, cy + 4, tone(P.skin, 1)); put(cx + 9, cy + 4, tone(P.skin, 1));
    put(cx + 7, cy + 5, tone(P.skin, 3)); put(cx + 8, cy + 5, tone(P.skin, 3));
    // the mouth, and the lip under it
    put(cx + 4, cy + 7, tone(P.skin, 3)); put(cx + 5, cy + 7, tone(P.skin, 3)); put(cx + 6, cy + 7, tone(P.skin, 3)); put(cx + 7, cy + 7, tone(P.skin, 2));
    put(cx + 5, cy + 8, tone(P.skin, 1));
    // a little colour in the cheek
    if (P.blush) { put(nx, y0 + 4, P.blush); put(nx + 1, y0 + 4, P.blush); }
  }

  // ---- one clean ink line round it all (the shoulders run off the bottom)
  const edge = [];
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (C[y * W + x]) continue;
    if (get(x - 1, y) || get(x + 1, y) || get(x, y - 1) || get(x, y + 1)) edge.push(y * W + x);
  }
  for (const i of edge) C[i] = ink;
  return { w: W, h: H, color: C, light: L };
}
