// Canvas renderer: cached table layers, then everything that moves.
"use strict";

const R = {
  cv: null, ctx: null, dpr: 1, W: 0, H: 0, view: { s: 1, ox: 0, oy: 0 },
  back: null, front: null, bg: null, cacheKey: "", bgKey: "", t: 0, M: 34,
};

function initRender(cv) { R.cv = cv; R.ctx = cv.getContext("2d"); }

function resizeRender(w, h, view) {
  R.dpr = Math.min(window.devicePixelRatio || 1, 2);
  R.W = w; R.H = h;
  R.cv.width = Math.round(w * R.dpr); R.cv.height = Math.round(h * R.dpr);
  R.view = view;
  R.cacheKey = ""; R.bgKey = "";
}

function mkCanvas(w, h) { const c = document.createElement("canvas"); c.width = Math.max(1, Math.ceil(w)); c.height = Math.max(1, Math.ceil(h)); return c; }

function playfieldPath(c, keep) {
  if (!keep) c.beginPath();
  c.moveTo(28, 1040); c.lineTo(28, 300);
  c.arc(304, 300, 276, Math.PI, Math.PI * 2);
  c.lineTo(580, 1040); c.closePath();
}

function shade(hex, amt) {
  let c = hex.replace("#", ""); if (c.length === 3) c = c.split("").map((x) => x + x).join("");
  let r = parseInt(c.slice(0, 2), 16), g = parseInt(c.slice(2, 4), 16), b = parseInt(c.slice(4, 6), 16);
  if (amt >= 0) { r += (255 - r) * amt; g += (255 - g) * amt; b += (255 - b) * amt; } else { r *= 1 + amt; g *= 1 + amt; b *= 1 + amt; }
  return "rgb(" + (r | 0) + "," + (g | 0) + "," + (b | 0) + ")";
}
function rgba(hex, a) {
  let c = hex.replace("#", ""); if (c.length === 3) c = c.split("").map((x) => x + x).join("");
  return "rgba(" + parseInt(c.slice(0, 2), 16) + "," + parseInt(c.slice(2, 4), 16) + "," + parseInt(c.slice(4, 6), 16) + "," + a + ")";
}

// ---------- background behind the cabinet ----------
function buildBg(theme) {
  const c = mkCanvas(R.W * R.dpr, R.H * R.dpr), x = c.getContext("2d");
  x.scale(R.dpr, R.dpr);
  const g = x.createLinearGradient(0, 0, 0, R.H);
  g.addColorStop(0, theme.sky1); g.addColorStop(1, theme.sky2);
  x.fillStyle = g; x.fillRect(0, 0, R.W, R.H);
  const rng = mulberry(hashStr(theme.name));
  // distant light rays
  x.globalAlpha = 0.07; x.fillStyle = "#fff";
  for (let i = 0; i < 5; i++) { const cx = rng() * R.W; x.beginPath(); x.moveTo(cx - 40, 0); x.lineTo(cx + 40, 0); x.lineTo(cx + 260, R.H); x.lineTo(cx + 60, R.H); x.fill(); }
  x.globalAlpha = 1;
  // layered leaves
  const leaf = (lx, ly, len, ang, col) => {
    x.save(); x.translate(lx, ly); x.rotate(ang); x.fillStyle = col;
    x.beginPath(); x.moveTo(0, 0); x.quadraticCurveTo(len * 0.5, -len * 0.28, len, 0); x.quadraticCurveTo(len * 0.5, len * 0.28, 0, 0); x.fill();
    x.strokeStyle = "rgba(0,0,0,.18)"; x.lineWidth = 2; x.beginPath(); x.moveTo(0, 0); x.lineTo(len * 0.95, 0); x.stroke();
    x.restore();
  };
  const sz = Math.max(R.W, R.H);
  for (let layer = 0; layer < 3; layer++) {
    const col = layer === 0 ? theme.leaf : layer === 1 ? shade(theme.leaf2, -0.2) : theme.leaf2;
    for (let i = 0; i < 14; i++) {
      const side = rng() < 0.5 ? 0 : R.W, ly = rng() * R.H;
      const len = sz * (0.12 + rng() * 0.14) * (1 + layer * 0.2);
      const ang = side ? Math.PI + rng() * 1.2 - 0.6 : rng() * 1.2 - 0.6;
      x.globalAlpha = 0.5 + layer * 0.22; leaf(side, ly, len, ang, col);
    }
  }
  x.globalAlpha = 1;
  const v = x.createRadialGradient(R.W / 2, R.H / 2, Math.min(R.W, R.H) * 0.3, R.W / 2, R.H / 2, sz * 0.75);
  v.addColorStop(0, "rgba(0,0,0,0)"); v.addColorStop(1, "rgba(0,0,0,.55)");
  x.fillStyle = v; x.fillRect(0, 0, R.W, R.H);
  return c;
}

// ---------- static table layers ----------
function buildLayers(T) {
  const s = R.view.s * R.dpr, M = R.M;
  const w = (TABLE_W + M * 2) * s, h = (TABLE_H + M * 2) * s;
  R.back = mkCanvas(w, h); R.front = mkCanvas(w, h);
  let c = R.back.getContext("2d"); c.setTransform(s, 0, 0, s, M * s, M * s);
  drawFloor(c, T); drawStaticInserts(c, T); drawWalls(c, T);
  c = R.front.getContext("2d"); c.setTransform(s, 0, 0, s, M * s, M * s);
  drawCabinet(c, T);
}

function drawFloor(c, T) {
  const th = T.theme, rng = mulberry(hashStr(T.layout + T.themeKey));
  c.save(); playfieldPath(c); c.clip();
  c.fillStyle = th.floor; c.fillRect(0, 0, TABLE_W, TABLE_H + 60);
  // stone tiles
  const tw = 64, thh = 44;
  for (let row = 0; row * thh < TABLE_H + 60; row++) {
    const off = row % 2 ? tw / 2 : 0;
    for (let col = -1; col * tw < TABLE_W; col++) {
      const x = col * tw + off, y = row * thh;
      const v = rng();
      c.fillStyle = v < 0.33 ? th.floor2 : v < 0.66 ? th.floor : th.tile;
      c.beginPath(); c.roundRect(x + 2, y + 2, tw - 4, thh - 4, 6); c.fill();
      c.fillStyle = "rgba(255,255,255,.05)"; c.fillRect(x + 4, y + 3, tw - 8, 3);
      c.fillStyle = "rgba(0,0,0,.12)"; c.fillRect(x + 4, y + thh - 6, tw - 8, 3);
    }
  }
  c.strokeStyle = th.line; c.globalAlpha = 0.5; c.lineWidth = 1.5;
  for (let row = 0; row * thh < TABLE_H + 60; row++) { c.beginPath(); c.moveTo(0, row * thh); c.lineTo(TABLE_W, row * thh); c.stroke(); }
  c.globalAlpha = 1;
  // theme motif
  if (T.themeKey === "volcano") {
    c.strokeStyle = th.glow; c.lineWidth = 2.5; c.shadowColor = th.glow; c.shadowBlur = 10;
    for (let i = 0; i < 9; i++) {
      let x = rng() * 520 + 40, y = rng() * 800 + 150; c.beginPath(); c.moveTo(x, y);
      for (let k = 0; k < 6; k++) { x += rand(-30, 30); y += rand(10, 40); c.lineTo(x, y); }
      c.globalAlpha = 0.55; c.stroke();
    }
    c.shadowBlur = 0; c.globalAlpha = 1;
  } else if (T.themeKey === "lagoon") {
    c.strokeStyle = "rgba(160,255,240,.13)"; c.lineWidth = 3;
    for (let i = 0; i < 26; i++) { const x = rng() * 600, y = rng() * 1000, r = 20 + rng() * 40; c.beginPath(); c.ellipse(x, y, r, r * 0.45, rng(), 0, TAU); c.stroke(); }
  } else {
    c.fillStyle = "rgba(120,200,90,.18)";
    for (let i = 0; i < 40; i++) { const x = rng() * 600, y = rng() * 1000; c.beginPath(); c.ellipse(x, y, 6 + rng() * 22, 4 + rng() * 10, rng() * 3, 0, TAU); c.fill(); }
  }
  // big carved sun glyph at the center of the table
  c.save(); c.translate(284, 560); c.globalAlpha = 0.16; c.strokeStyle = th.insert; c.lineWidth = 6;
  c.beginPath(); c.arc(0, 0, 120, 0, TAU); c.stroke();
  c.beginPath(); c.arc(0, 0, 84, 0, TAU); c.stroke();
  for (let i = 0; i < 16; i++) { const a = i / 16 * TAU; c.beginPath(); c.moveTo(Math.cos(a) * 130, Math.sin(a) * 130); c.lineTo(Math.cos(a) * 160, Math.sin(a) * 160); c.stroke(); }
  c.lineWidth = 5; c.beginPath(); c.arc(-28, -14, 12, 0, TAU); c.arc(28, -14, 12, 0, TAU); c.stroke();
  c.beginPath(); c.moveTo(-34, 30); c.quadraticCurveTo(0, 56, 34, 30); c.stroke();
  c.restore();
  // lamp light from above and edge vignette
  const lg = c.createRadialGradient(284, 380, 40, 284, 420, 560);
  lg.addColorStop(0, "rgba(255,240,200,.16)"); lg.addColorStop(1, "rgba(0,0,0,.38)");
  c.fillStyle = lg; c.fillRect(0, 0, TABLE_W, TABLE_H + 60);
  // plunger lane floor
  c.fillStyle = "rgba(0,0,0,.28)"; c.fillRect(540, 300, 40, 760);
  // drain darkness
  const dg = c.createLinearGradient(0, 900, 0, 1000); dg.addColorStop(0, "rgba(0,0,0,0)"); dg.addColorStop(1, "rgba(0,0,0,.6)");
  c.fillStyle = dg; c.fillRect(0, 900, 600, 140);
  c.restore();
}

function insertArrow(c, x, y, ang, col, a) {
  c.save(); c.translate(x, y); c.rotate(ang); c.globalAlpha = a; c.fillStyle = col;
  c.beginPath(); c.moveTo(18, 0); c.lineTo(-10, -13); c.lineTo(-4, 0); c.lineTo(-10, 13); c.closePath(); c.fill();
  c.restore();
}
function drawStaticInserts(c, T) {
  const th = T.theme;
  c.lineWidth = 2;
  for (const ins of T.inserts) {
    if (ins.type === "mult") { c.fillStyle = "rgba(0,0,0,.35)"; c.beginPath(); c.arc(ins.x, ins.y, 13, 0, TAU); c.fill(); c.strokeStyle = rgba(th.insert, 0.4); c.stroke(); c.fillStyle = rgba(th.insert, 0.45); c.font = "15px 'Lilita One', sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("x" + ins.n, ins.x, ins.y + 1); }
    else if (ins.type === "save") { c.fillStyle = "rgba(0,0,0,.35)"; c.beginPath(); c.roundRect(ins.x - 34, ins.y - 11, 68, 22, 11); c.fill(); c.fillStyle = rgba("#7fffd2", 0.35); c.font = "14px 'Lilita One', sans-serif"; c.textAlign = "center"; c.textBaseline = "middle"; c.fillText("SAVE", ins.x, ins.y + 1); }
    else if (ins.type === "arrow") insertArrow(c, ins.x, ins.y, ins.ang, th.insert, 0.25);
    else if (ins.type === "ring") { c.strokeStyle = rgba(th.insert, 0.3); c.lineWidth = 3; c.beginPath(); c.arc(ins.x, ins.y, 28, 0, TAU); c.stroke(); }
  }
  // arrows pointing at the lanes
  for (const L of T.lanes) insertArrow(c, L.x, L.y + 36, -Math.PI / 2, th.insert, 0.2);
  // lane letters
  c.font = "18px 'Lilita One', sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
  for (const L of T.lanes) { c.fillStyle = "rgba(0,0,0,.35)"; c.beginPath(); c.arc(L.x, L.y + 2, 12, 0, TAU); c.fill(); c.fillStyle = rgba(th.insert, 0.45); c.fillText(L.letter, L.x, L.y + 3); }
}

function strokePoly(c, pts, closed) { c.beginPath(); c.moveTo(pts[0][0], pts[0][1]); for (let i = 1; i < pts.length; i++) c.lineTo(pts[i][0], pts[i][1]); if (closed) c.closePath(); }

function drawWalls(c, T) {
  const th = T.theme;
  c.lineCap = "round"; c.lineJoin = "round";
  // shadows first
  for (const w of T.drawWalls) {
    c.save(); c.translate(4, 6); c.strokeStyle = "rgba(0,0,0,.35)"; c.lineWidth = w.w + 4;
    strokePoly(c, w.pts, w.closed); if (w.closed) { c.fillStyle = "rgba(0,0,0,.35)"; c.fill(); } c.stroke(); c.restore();
  }
  for (const w of T.drawWalls) {
    if (w.kind === "sling") {
      strokePoly(c, w.pts, true);
      const g = c.createLinearGradient(w.pts[0][0], 700, w.pts[2][0], 880);
      g.addColorStop(0, th.wall); g.addColorStop(1, th.wallLo);
      c.fillStyle = g; c.fill();
      c.strokeStyle = th.wallLo; c.lineWidth = 5; c.stroke();
      c.strokeStyle = th.wallHi; c.lineWidth = 2; c.stroke();
      // carved tiki eye on the sling block
      const cx = (w.pts[0][0] + w.pts[2][0] + w.pts[4][0]) / 3, cy = (w.pts[1][1] + w.pts[2][1] + w.pts[4][1]) / 3;
      c.fillStyle = "rgba(0,0,0,.3)"; c.beginPath(); c.ellipse(cx, cy, 9, 6, 0, 0, TAU); c.fill();
      c.fillStyle = th.accent; c.beginPath(); c.arc(cx, cy, 2.5, 0, TAU); c.fill();
      continue;
    }
    if (w.kind === "floor") { c.strokeStyle = th.wallLo; c.lineWidth = w.w; strokePoly(c, w.pts); c.stroke(); continue; }
    c.strokeStyle = th.wallLo; c.lineWidth = w.w + 4; strokePoly(c, w.pts, w.closed); c.stroke();
    c.strokeStyle = th.wall; c.lineWidth = w.w; strokePoly(c, w.pts, w.closed); c.stroke();
    c.save(); c.translate(-1.2, -1.6); c.strokeStyle = th.wallHi; c.globalAlpha = 0.75; c.lineWidth = Math.max(2, w.w * 0.28); strokePoly(c, w.pts, w.closed); c.stroke(); c.restore();
  }
  // lane posts
  for (const p of T.posts) {
    c.strokeStyle = "rgba(0,0,0,.35)"; c.lineWidth = 14; c.beginPath(); c.moveTo(p.x + 3, p.y1 + 5); c.lineTo(p.x + 3, p.y2 + 5); c.stroke();
    c.strokeStyle = th.wallLo; c.lineWidth = 13; c.beginPath(); c.moveTo(p.x, p.y1); c.lineTo(p.x, p.y2); c.stroke();
    c.strokeStyle = th.wall; c.lineWidth = 9; c.stroke();
    c.strokeStyle = th.wallHi; c.lineWidth = 3; c.beginPath(); c.moveTo(p.x - 1.5, p.y1); c.lineTo(p.x - 1.5, p.y2 - 4); c.stroke();
  }
  // gate
  for (const d of T.decor) if (d.type === "gate") { c.strokeStyle = th.wallHi; c.lineWidth = 3; c.setLineDash([5, 5]); c.beginPath(); c.moveTo(d.ax, d.ay); c.lineTo(d.bx, d.by); c.stroke(); c.setLineDash([]); }
}

function drawCabinet(c, T) {
  const th = T.theme, M = R.M;
  c.save();
  c.beginPath(); c.roundRect(-M, -M, TABLE_W + M * 2, TABLE_H + M * 2, 40);
  playfieldPath(c, true);
  c.clip("evenodd");
  const g = c.createLinearGradient(-M, 0, TABLE_W + M, 0);
  g.addColorStop(0, shade(th.wall, -0.35)); g.addColorStop(0.5, th.wall); g.addColorStop(1, shade(th.wall, -0.35));
  c.fillStyle = g; c.fillRect(-M, -M, TABLE_W + M * 2, TABLE_H + M * 2);
  // carved zigzag band
  c.strokeStyle = rgba("#000000", 0.25); c.lineWidth = 3;
  c.beginPath();
  for (let y = 320; y < 1000; y += 22) { c.moveTo(-M + 10, y); c.lineTo(-M + 22, y + 11); c.lineTo(-M + 10, y + 22); }
  for (let y = 320; y < 1000; y += 22) { c.moveTo(TABLE_W + M - 10, y); c.lineTo(TABLE_W + M - 22, y + 11); c.lineTo(TABLE_W + M - 10, y + 22); }
  c.stroke();
  // inner bevel
  c.restore();
  c.save(); playfieldPath(c); c.lineWidth = 8; c.strokeStyle = "rgba(0,0,0,.45)"; c.stroke(); c.lineWidth = 3; c.strokeStyle = rgba(th.wallHi === "#ffffff" ? "#ffffff" : th.wallHi, 0.5); c.translate(-1, -1); c.stroke(); c.restore();
  // apron
  c.save();
  const ag = c.createLinearGradient(0, 968, 0, 1000 + M);
  ag.addColorStop(0, th.wallHi); ag.addColorStop(0.15, th.wall); ag.addColorStop(1, th.wallLo);
  c.fillStyle = ag;
  c.beginPath(); c.moveTo(28, 1000 + M); c.lineTo(28, 984); c.quadraticCurveTo(28, 972, 60, 972); c.lineTo(222, 972); c.quadraticCurveTo(250, 972, 254, 992); c.lineTo(314, 992); c.quadraticCurveTo(318, 972, 346, 972); c.lineTo(540, 972); c.lineTo(540, 1000 + M); c.closePath(); c.fill();
  c.strokeStyle = "rgba(0,0,0,.4)"; c.lineWidth = 2; c.stroke();
  c.fillStyle = rgba("#000000", 0.35); c.font = "20px 'Lilita One', sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
  c.fillText("TIKI", 130, 1004); c.fillText("QUEST", 440, 1004);
  c.restore();
  // corner leaves hanging over the frame
  const rng = mulberry(7);
  for (const [lx, ly, a] of [[-M + 6, 260, 0.3], [-M + 2, 330, 0.9], [TABLE_W + M - 6, 250, Math.PI - 0.3], [TABLE_W + M - 2, 320, Math.PI - 0.9], [-M + 10, 940, -0.5], [TABLE_W + M - 10, 930, Math.PI + 0.5]]) {
    c.save(); c.translate(lx, ly); c.rotate(a);
    const len = 70 + rng() * 30;
    c.fillStyle = th.leaf2; c.beginPath(); c.moveTo(0, 0); c.quadraticCurveTo(len * 0.5, -len * 0.3, len, 0); c.quadraticCurveTo(len * 0.5, len * 0.3, 0, 0); c.fill();
    c.strokeStyle = "rgba(0,0,0,.25)"; c.lineWidth = 2; c.beginPath(); c.moveTo(0, 0); c.lineTo(len * 0.9, 0); c.stroke();
    c.restore();
  }
}

// ---------- dynamic drawing ----------
function drawFrame(dt) {
  const c = R.ctx, T = G.T;
  R.t += dt;
  if (!T) return;
  const key = T.layout + T.themeKey + R.view.s + "," + R.W + "," + R.H + (T.echoKey || "") + T.bumpers.length;
  if (key !== R.cacheKey) { buildLayers(T); R.cacheKey = key; }
  const bgKey = T.themeKey + R.W + "x" + R.H;
  if (bgKey !== R.bgKey) { R.bg = buildBg(T.theme); R.bgKey = bgKey; }
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.drawImage(R.bg, 0, 0);
  const v = R.view, s = v.s * R.dpr, M = R.M;
  let sx = 0, sy = 0;
  if (G.shake > 0) { sx = rand(-G.shake, G.shake); sy = rand(-G.shake, G.shake); }
  // table shadow
  c.setTransform(s, 0, 0, s, (v.ox + sx * v.s) * R.dpr, (v.oy + sy * v.s) * R.dpr);
  c.fillStyle = "rgba(0,0,0,.45)"; c.beginPath(); c.roundRect(-M + 10, -M + 16, TABLE_W + M * 2, TABLE_H + M * 2, 40); c.fill();
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.drawImage(R.back, (v.ox + (sx - M) * v.s) * R.dpr, (v.oy + (sy - M) * v.s) * R.dpr);
  c.setTransform(s, 0, 0, s, (v.ox + sx * v.s) * R.dpr, (v.oy + sy * v.s) * R.dpr);
  drawInsertsLit(c, T);
  drawTargets(c, T);
  drawSaucers(c, T);
  drawSpinners(c, T);
  drawRubbers(c, T);
  if (T.boss) drawBoss(c, T);
  drawBumpers(c, T);
  drawHazards(c);
  drawPlunger(c, T);
  drawFlippers(c, T);
  drawBalls(c);
  drawParticles(c);
  c.setTransform(1, 0, 0, 1, 0, 0);
  c.drawImage(R.front, (v.ox + (sx - M) * v.s) * R.dpr, (v.oy + (sy - M) * v.s) * R.dpr);
  c.setTransform(s, 0, 0, s, (v.ox + sx * v.s) * R.dpr, (v.oy + sy * v.s) * R.dpr);
  drawTorches(c, T);
  drawTexts(c);
  if (G.boss) drawBossBar(c);
  if (G.windX) drawWind(c);
  c.setTransform(1, 0, 0, 1, 0, 0);
  if (G.flash > 0) { c.globalAlpha = Math.min(0.45, G.flash * 0.6); c.fillStyle = G.flashCol; c.fillRect(0, 0, R.cv.width, R.cv.height); c.globalAlpha = 1; }
}

function glowDot(c, x, y, r, col, a = 1) {
  const g = c.createRadialGradient(x, y, 0, x, y, r);
  g.addColorStop(0, rgba(col, 0.9 * a)); g.addColorStop(0.4, rgba(col, 0.35 * a)); g.addColorStop(1, rgba(col, 0));
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
}

function drawInsertsLit(c, T) {
  const th = T.theme, blink = (Math.sin(R.t * 10) + 1) / 2;
  c.textAlign = "center"; c.textBaseline = "middle";
  for (const ins of T.inserts) {
    if (ins.type === "mult" && G.mult >= ins.n) {
      glowDot(c, ins.x, ins.y, 26, th.insert, 0.8);
      c.fillStyle = th.insert; c.beginPath(); c.arc(ins.x, ins.y, 12, 0, TAU); c.fill();
      c.fillStyle = "#3a1a00"; c.font = "15px 'Lilita One', sans-serif"; c.fillText("x" + ins.n, ins.x, ins.y + 1);
    } else if (ins.type === "save" && G.saveT > 0) {
      const a = G.saveT < 2 ? blink : 1;
      glowDot(c, ins.x, ins.y, 40, "#7fffd2", a * 0.7);
      c.globalAlpha = a; c.fillStyle = "#7fffd2"; c.beginPath(); c.roundRect(ins.x - 33, ins.y - 10, 66, 20, 10); c.fill();
      c.fillStyle = "#063a2a"; c.font = "14px 'Lilita One', sans-serif"; c.fillText("SAVE", ins.x, ins.y + 1); c.globalAlpha = 1;
    } else if (ins.type === "arrow" && ins.ref === "spinner") {
      const sp = T.spinners[0]; if (sp && sp.flash > 0) insertArrow(c, ins.x, ins.y, ins.ang, th.insert, sp.flash);
    } else if (ins.type === "ring" && ins.ref.lit) {
      c.strokeStyle = th.insert; c.lineWidth = 4; c.globalAlpha = 0.5 + blink * 0.5; c.beginPath(); c.arc(ins.x, ins.y, 28, 0, TAU); c.stroke(); c.globalAlpha = 1;
    }
  }
  for (let i = 0; i < T.lanes.length; i++) {
    const L = T.lanes[i];
    const skill = G.skillT > 0 && G.skillLane === i;
    if (L.lit || L.flash > 0 || skill) {
      const a = L.lit ? 1 : skill ? blink : L.flash;
      glowDot(c, L.x, L.y + 2, 30, skill ? "#7fffd2" : th.insert, a);
      c.globalAlpha = a; c.fillStyle = skill ? "#7fffd2" : th.insert; c.beginPath(); c.arc(L.x, L.y + 2, 12, 0, TAU); c.fill();
      c.fillStyle = "#3a1a00"; c.font = "18px 'Lilita One', sans-serif"; c.fillText(L.letter, L.x, L.y + 3); c.globalAlpha = 1;
      if (L.lit) insertArrow(c, L.x, L.y + 36, -Math.PI / 2, th.insert, 0.8);
    }
  }
}

function drawTargets(c, T) {
  const th = T.theme;
  for (const bank of T.banks) for (const t of bank.targets) {
    const ang = Math.atan2(t.by - t.ay, t.bx - t.ax), len = Math.hypot(t.bx - t.ax, t.by - t.ay), mx = (t.ax + t.bx) / 2, my = (t.ay + t.by) / 2;
    c.save(); c.translate(mx, my); c.rotate(ang);
    if (!t.up) {
      c.fillStyle = "rgba(0,0,0,.5)"; c.beginPath(); c.roundRect(-len / 2, -3, len, 6, 3); c.fill();
      if (bank.flash > 0) { c.globalAlpha = bank.flash; c.fillStyle = th.insert; c.fillRect(-len / 2, -2, len, 4); c.globalAlpha = 1; }
    } else {
      c.fillStyle = "rgba(0,0,0,.35)"; c.beginPath(); c.roundRect(-len / 2 + 3, -5, len, 12, 3); c.fill();
      const g = c.createLinearGradient(0, -6, 0, 6); g.addColorStop(0, t.flash > 0 ? "#fff" : th.wallHi); g.addColorStop(1, th.wall);
      c.fillStyle = g; c.beginPath(); c.roundRect(-len / 2, -6, len, 12, 3); c.fill();
      c.strokeStyle = th.wallLo; c.lineWidth = 1.5; c.stroke();
      c.fillStyle = th.accent; c.beginPath(); c.moveTo(0, -3.5); c.lineTo(3.5, 0); c.lineTo(0, 3.5); c.lineTo(-3.5, 0); c.fill();
    }
    c.restore();
  }
  for (const s of T.standups) {
    c.save(); c.translate(s.x, s.y); c.rotate(s.ang);
    c.fillStyle = "rgba(0,0,0,.35)"; c.beginPath(); c.roundRect(-16, -3, 34, 12, 6); c.fill();
    c.fillStyle = s.flash > 0 ? "#fff" : s.lit ? "#7fffd2" : th.rubber; c.beginPath(); c.roundRect(-18, -6, 36, 12, 6); c.fill();
    c.strokeStyle = "rgba(0,0,0,.4)"; c.lineWidth = 1.5; c.stroke();
    c.restore();
    if (s.lit) glowDot(c, s.x, s.y, 24, "#7fffd2", 0.6);
  }
}

function drawSaucers(c, T) {
  const th = T.theme;
  for (const s of T.saucers) {
    c.fillStyle = th.wallLo; c.beginPath(); c.arc(s.x, s.y, 20, 0, TAU); c.fill();
    const g = c.createRadialGradient(s.x - 3, s.y - 3, 2, s.x, s.y, 17); g.addColorStop(0, "#000"); g.addColorStop(1, "#2a1a10");
    c.fillStyle = g; c.beginPath(); c.arc(s.x, s.y, 16, 0, TAU); c.fill();
    c.strokeStyle = th.wallHi; c.lineWidth = 2; c.beginPath(); c.arc(s.x, s.y, 19, Math.PI * 1.1, Math.PI * 1.9); c.stroke();
    if (s.glow > 0 || s.lit) glowDot(c, s.x, s.y, 44, th.glow, Math.max(s.glow, s.lit ? 0.5 + Math.sin(R.t * 8) * 0.3 : 0));
  }
}

function drawSpinners(c, T) {
  const th = T.theme;
  for (const sp of T.spinners) {
    const cx = (sp.x1 + sp.x2) / 2, w = (sp.x2 - sp.x1) / 2, h = Math.abs(Math.cos(sp.angle)) * 9 + 1.5;
    c.strokeStyle = th.wallLo; c.lineWidth = 3; c.beginPath(); c.moveTo(sp.x1 - 2, sp.y); c.lineTo(sp.x2 + 2, sp.y); c.stroke();
    c.fillStyle = sp.flash > 0.5 ? "#fff" : th.accent; c.beginPath(); c.roundRect(cx - w, sp.y - h / 2, w * 2, h, 2); c.fill();
    c.strokeStyle = "rgba(0,0,0,.4)"; c.lineWidth = 1; c.stroke();
    c.fillStyle = th.wallHi; c.beginPath(); c.arc(sp.x1 - 2, sp.y, 3, 0, TAU); c.arc(sp.x2 + 2, sp.y, 3, 0, TAU); c.fill();
  }
}

function drawRubbers(c, T) {
  const th = T.theme;
  c.lineCap = "round";
  for (const s of T.slings) {
    c.strokeStyle = s.flash > 0 ? "#fff" : th.rubber; c.lineWidth = 6 + s.flash * 3;
    const bow = s.flash * 7 * s.side;
    c.beginPath(); c.moveTo(s.ax, s.ay); c.quadraticCurveTo((s.ax + s.bx) / 2 + bow, (s.ay + s.by) / 2 - bow * 0.4, s.bx, s.by); c.stroke();
    if (s.flash > 0) glowDot(c, (s.ax + s.bx) / 2, (s.ay + s.by) / 2, 50, th.rubber, s.flash);
  }
  for (const k of T.kickers) {
    c.strokeStyle = "rgba(0,0,0,.35)"; c.lineWidth = 10; c.beginPath(); c.moveTo(k.ax + 3, k.ay + 5); c.lineTo(k.bx + 3, k.by + 5); c.stroke();
    c.strokeStyle = k.flash > 0 ? "#fff" : th.rubber; c.lineWidth = 9; c.beginPath(); c.moveTo(k.ax, k.ay); c.lineTo(k.bx, k.by); c.stroke();
    c.strokeStyle = "rgba(255,255,255,.4)"; c.lineWidth = 2; c.beginPath(); c.moveTo(k.ax - 1, k.ay - 2); c.lineTo(k.bx - 1, k.by - 2); c.stroke();
  }
  for (const d of T.decor) if (d.type === "post") {
    const p = d.p;
    c.fillStyle = "rgba(0,0,0,.35)"; c.beginPath(); c.arc(p.x + 3, p.y + 5, p.r + 1, 0, TAU); c.fill();
    c.fillStyle = p.flash > 0 ? "#fff" : th.rubber; c.beginPath(); c.arc(p.x, p.y, p.r, 0, TAU); c.fill();
    c.fillStyle = th.wallHi; c.beginPath(); c.arc(p.x, p.y, p.r * 0.45, 0, TAU); c.fill();
  }
}

function drawTikiFace(c, r, faceCol, mood) {
  c.fillStyle = faceCol; c.strokeStyle = faceCol; c.lineWidth = r * 0.09; c.lineCap = "round";
  // brow
  c.beginPath(); c.moveTo(-r * 0.62, -r * 0.34); c.lineTo(-r * 0.12, -r * 0.2); c.moveTo(r * 0.62, -r * 0.34); c.lineTo(r * 0.12, -r * 0.2); c.stroke();
  // eyes
  c.beginPath(); c.ellipse(-r * 0.34, -r * 0.02, r * 0.16, r * 0.12 + mood * r * 0.05, 0, 0, TAU); c.ellipse(r * 0.34, -r * 0.02, r * 0.16, r * 0.12 + mood * r * 0.05, 0, 0, TAU); c.fill();
  // nose
  c.beginPath(); c.moveTo(0, -r * 0.12); c.lineTo(-r * 0.12, r * 0.22); c.lineTo(r * 0.12, r * 0.22); c.closePath(); c.globalAlpha = 0.55; c.fill(); c.globalAlpha = 1;
  // mouth with teeth
  c.beginPath(); c.roundRect(-r * 0.42, r * 0.34, r * 0.84, r * 0.2 + mood * r * 0.14, r * 0.08); c.fill();
  c.fillStyle = "rgba(255,255,255,.75)"; for (let i = -1; i <= 1; i++) c.fillRect(i * r * 0.22 - r * 0.06, r * 0.36, r * 0.12, r * 0.08);
}

function drawBumpers(c, T) {
  const th = T.theme;
  for (const b of T.bumpers) {
    const sq = b.squash, sc = 1 + sq * 0.14;
    c.fillStyle = "rgba(0,0,0,.4)"; c.beginPath(); c.ellipse(b.x + 5, b.y + 9, b.r + 3, b.r * 0.92, 0, 0, TAU); c.fill();
    // rubber skirt
    c.fillStyle = b.flash > 0.5 ? "#fff" : th.rubber; c.beginPath(); c.arc(b.x, b.y + 3, b.r + 1, 0, TAU); c.fill();
    c.save(); c.translate(b.x, b.y); c.scale(sc, sc);
    const g = c.createRadialGradient(-b.r * 0.35, -b.r * 0.45, b.r * 0.1, 0, 0, b.r);
    g.addColorStop(0, b.echo ? "#f2e0ff" : th.bumperHi); g.addColorStop(1, b.echo ? "#8a5ac8" : th.bumper);
    c.fillStyle = g; c.beginPath(); c.arc(0, 0, b.r - 3, 0, TAU); c.fill();
    c.strokeStyle = "rgba(0,0,0,.35)"; c.lineWidth = 2; c.stroke();
    // carved rings
    c.strokeStyle = "rgba(0,0,0,.18)"; c.lineWidth = 2; c.beginPath(); c.arc(0, 0, b.r - 8, 0, TAU); c.stroke();
    drawTikiFace(c, b.r - 4, th.face, sq);
    if (b.flash > 0) { c.globalAlpha = b.flash * 0.65; c.fillStyle = "#fff"; c.beginPath(); c.arc(0, 0, b.r - 3, 0, TAU); c.fill(); c.globalAlpha = 1; }
    c.restore();
    if (b.flash > 0) glowDot(c, b.x, b.y, b.r * 2.4, th.glow, b.flash * 0.8);
  }
}

function drawBoss(c, T) {
  const B = T.boss, st = G.boss; if (!st) return;
  const def = st.def;
  let x = B.x, y = B.y;
  if (B.shake > 0) { x += rand(-4, 4) * B.shake; y += rand(-3, 3) * B.shake; }
  if (B.dead) {
    const a = Math.max(0, 1 - B.dead * 0.8); if (a <= 0) return;
    c.globalAlpha = a; c.save(); c.translate(x, y + B.dead * 40); c.scale(1 + B.dead * 0.3, 1 - B.dead * 0.3);
  } else { c.save(); c.translate(x, y); }
  const r = B.r, bob = Math.sin(R.t * 2) * 2;
  c.translate(0, bob);
  // shadow
  c.fillStyle = "rgba(0,0,0,.45)"; c.beginPath(); c.ellipse(8, 14, r + 8, r * 0.95, 0, 0, TAU); c.fill();
  // headdress
  if (st.key === "golem") {
    c.fillStyle = def.lo; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(i * 22 - 14, -r + 10); c.lineTo(i * 22, -r - 22 + Math.abs(i) * 6); c.lineTo(i * 22 + 14, -r + 10); c.fill(); }
  } else if (st.key === "magma") {
    for (let i = -3; i <= 3; i++) { const fl = Math.sin(R.t * 9 + i) * 6; c.fillStyle = i % 2 ? "#ff5a1f" : "#ffb02e"; c.beginPath(); c.moveTo(i * 17 - 12, -r + 14); c.quadraticCurveTo(i * 17, -r - 34 - fl + Math.abs(i) * 5, i * 17 + 12, -r + 14); c.fill(); }
  } else {
    c.fillStyle = "#62f2df"; for (let i = -2; i <= 2; i++) { c.beginPath(); c.ellipse(i * 24, -r + 2, 9, 26 - Math.abs(i) * 4, i * 0.25, 0, TAU); c.fill(); }
  }
  // head block
  const g = c.createLinearGradient(-r, -r, r, r);
  g.addColorStop(0, def.hi); g.addColorStop(0.5, def.color); g.addColorStop(1, def.lo);
  c.fillStyle = g; c.beginPath(); c.roundRect(-r, -r, r * 2, r * 2, r * 0.45); c.fill();
  c.strokeStyle = def.lo; c.lineWidth = 4; c.stroke();
  // cracks as hp drops
  const dmg = 1 - st.hp / st.max;
  c.strokeStyle = "rgba(0,0,0,.45)"; c.lineWidth = 2.5;
  const rng = mulberry(11);
  for (let i = 0; i < Math.floor(dmg * 8); i++) { let cx = (rng() - 0.5) * r * 1.6, cy = (rng() - 0.5) * r * 1.6; c.beginPath(); c.moveTo(cx, cy); for (let k = 0; k < 3; k++) { cx += (rng() - 0.5) * 22; cy += (rng() - 0.5) * 22; c.lineTo(cx, cy); } c.stroke(); }
  // brow + eyes
  const ang = st.phase === 2 ? 0.3 : 0.12;
  c.fillStyle = def.lo;
  c.save(); c.translate(-r * 0.42, -r * 0.3); c.rotate(ang); c.fillRect(-22, -6, 44, 12); c.restore();
  c.save(); c.translate(r * 0.42, -r * 0.3); c.rotate(-ang); c.fillRect(-22, -6, 44, 12); c.restore();
  const eyeA = st.stun > 0 ? 0.3 : 1;
  for (const ex of [-r * 0.4, r * 0.4]) {
    c.fillStyle = "#120806"; c.beginPath(); c.ellipse(ex, -r * 0.05, 16, 12, 0, 0, TAU); c.fill();
    glowDot(c, ex, -r * 0.05, 30, def.eye, eyeA * (0.7 + Math.sin(R.t * 5) * 0.2));
    c.fillStyle = def.eye; c.globalAlpha = eyeA; c.beginPath(); c.arc(ex, -r * 0.05, 6, 0, TAU); c.fill(); c.globalAlpha = 1;
  }
  // nose + mouth
  c.fillStyle = def.lo; c.beginPath(); c.moveTo(0, -r * 0.1); c.lineTo(-12, r * 0.25); c.lineTo(12, r * 0.25); c.fill();
  const mo = B.mouth * 14 + (st.phase === 2 ? 4 : 0);
  c.fillStyle = "#120806"; c.beginPath(); c.roundRect(-r * 0.55, r * 0.38, r * 1.1, 16 + mo, 8); c.fill();
  c.fillStyle = st.key === "magma" ? "#ff8a2a" : "#efe6cf";
  for (let i = -3; i <= 3; i++) { c.beginPath(); c.moveTo(i * 9 - 4, r * 0.38); c.lineTo(i * 9, r * 0.38 + 7); c.lineTo(i * 9 + 4, r * 0.38); c.fill(); }
  if (B.flash > 0) { c.globalAlpha = B.flash * 0.6; c.fillStyle = "#fff"; c.beginPath(); c.roundRect(-r, -r, r * 2, r * 2, r * 0.45); c.fill(); c.globalAlpha = 1; }
  c.restore(); c.globalAlpha = 1;
  // shield bubble
  if (st.shield > 0) {
    const a = Math.min(1, st.shield) * (0.6 + Math.sin(R.t * 6) * 0.15);
    c.strokeStyle = rgba("#8ffff0", a); c.lineWidth = 5; c.beginPath(); c.arc(x, y, r + 20, 0, TAU); c.stroke();
    c.fillStyle = rgba("#8ffff0", a * 0.18); c.fill();
  }
  if (st.stun > 0) { c.fillStyle = "#ffe14a"; for (let i = 0; i < 3; i++) { const a = R.t * 4 + i * TAU / 3; c.beginPath(); c.arc(x + Math.cos(a) * 50, y - r - 6 + Math.sin(a) * 10, 5, 0, TAU); c.fill(); } }
  for (const o of G.orbiters) drawRock(c, o.x, o.y, o.r, o.ang * 2, "#9a9484", "#5a5548");
}

function drawRock(c, x, y, r, rot, col, lo) {
  c.fillStyle = "rgba(0,0,0,.35)"; c.beginPath(); c.arc(x + 4, y + 6, r, 0, TAU); c.fill();
  c.save(); c.translate(x, y); c.rotate(rot);
  c.fillStyle = col; c.beginPath();
  for (let i = 0; i < 7; i++) { const a = i / 7 * TAU, rr = r * (0.85 + ((i * 37) % 10) / 40); i ? c.lineTo(Math.cos(a) * rr, Math.sin(a) * rr) : c.moveTo(Math.cos(a) * rr, Math.sin(a) * rr); }
  c.closePath(); c.fill(); c.strokeStyle = lo; c.lineWidth = 2.5; c.stroke();
  c.restore();
}

function drawHazards(c) {
  for (const h of G.hazards) {
    if (h.type === "boulder") drawRock(c, h.x, h.y, h.r, h.rot, "#a59e8c", "#5a5548");
    else {
      glowDot(c, h.x, h.y, h.r * 2.6, "#ff5a1f", 0.8);
      const g = c.createRadialGradient(h.x - 4, h.y - 4, 2, h.x, h.y, h.r);
      g.addColorStop(0, "#fff3a0"); g.addColorStop(0.5, "#ff9a2a"); g.addColorStop(1, "#c22a0a");
      c.fillStyle = g; c.beginPath(); c.arc(h.x, h.y, h.r * (1 + Math.sin(R.t * 12 + h.x) * 0.06), 0, TAU); c.fill();
    }
    // warning line to where it lands
    c.strokeStyle = "rgba(255,120,60,.25)"; c.setLineDash([4, 8]); c.lineWidth = 2; c.beginPath(); c.moveTo(h.x, h.y + h.r); c.lineTo(h.x + h.vx * 0.6, 850); c.stroke(); c.setLineDash([]);
  }
}

function drawPlunger(c, T) {
  const ch = G.input.launch && plungerBall() ? clamp(G.input.charge || 0, 0, 1) : 0;
  const top = 978 + ch * 26;
  c.fillStyle = "#3a2a1a"; c.fillRect(553, top, 14, 40);
  c.strokeStyle = "#c9c3b5"; c.lineWidth = 2; c.beginPath();
  for (let i = 0; i < 6; i++) { const yy = top + 4 + i * (30 - ch * 12) / 6; c.moveTo(552, yy); c.lineTo(568, yy + 3); }
  c.stroke();
  c.fillStyle = T.theme.rubber; c.beginPath(); c.roundRect(549, top - 4, 22, 8, 4); c.fill();
  if (plungerBall() && G.mode === "play") {
    const a = (Math.sin(R.t * 6) + 1) / 2;
    insertArrow(c, 560, 900 - a * 10, -Math.PI / 2, T.theme.insert, 0.5 + a * 0.4);
  }
}

function drawFlippers(c, T) {
  const th = T.theme;
  for (const f of T.flippers) {
    const cos = Math.cos(f.a), sin = Math.sin(f.a), nx = -sin, ny = cos;
    const tx = f.px + cos * f.len, ty = f.py + sin * f.len;
    const shape = (ox, oy, grow) => {
      c.beginPath();
      c.arc(f.px + ox, f.py + oy, f.r0 + grow, f.a + Math.PI / 2, f.a - Math.PI / 2);
      c.arc(tx + ox, ty + oy, f.r1 + grow, f.a - Math.PI / 2, f.a + Math.PI / 2);
      c.closePath();
    };
    c.fillStyle = "rgba(0,0,0,.4)"; shape(4, 7, 0); c.fill();
    c.fillStyle = f.stun > 0 ? "#8a8a8a" : th.rubber; shape(0, 0, 1.5); c.fill();
    const g = c.createLinearGradient(f.px + nx * 12, f.py + ny * 12, f.px - nx * 12, f.py - ny * 12);
    g.addColorStop(0, th.wallLo); g.addColorStop(0.6, th.wall); g.addColorStop(1, th.wallHi);
    c.fillStyle = g; shape(0, 0, -2.5); c.fill();
    c.strokeStyle = "rgba(255,255,255,.3)"; c.lineWidth = 2; c.beginPath(); c.moveTo(f.px - nx * 6 + cos * 10, f.py - ny * 6 + sin * 10); c.lineTo(tx - nx * 2 - cos * 6, ty - ny * 2 - sin * 6); c.stroke();
    c.fillStyle = th.accent; c.beginPath(); c.arc(f.px, f.py, 5, 0, TAU); c.fill();
    c.fillStyle = "rgba(0,0,0,.35)"; c.beginPath(); c.arc(f.px, f.py, 2, 0, TAU); c.fill();
  }
}

function ballLook() { const id = G.run ? G.run.ball : "stone"; return BALL_BY_ID[id] || BALLS[0]; }

function paintBall(c, x, y, r, look, fire) {
  const g = c.createRadialGradient(x - r * 0.4, y - r * 0.45, r * 0.1, x, y, r * 1.05);
  g.addColorStop(0, look.hi); g.addColorStop(0.45, look.col); g.addColorStop(1, look.lo);
  c.fillStyle = g; c.beginPath(); c.arc(x, y, r, 0, TAU); c.fill();
  if (look.id === "coconut") { c.strokeStyle = "rgba(40,20,5,.5)"; c.lineWidth = 1.2; for (let i = 0; i < 4; i++) { c.beginPath(); c.arc(x, y, r * 0.8, i * 1.6, i * 1.6 + 0.8); c.stroke(); } }
  if (look.id === "obsidian") { c.strokeStyle = "rgba(160,140,255,.6)"; c.lineWidth = 1.2; c.beginPath(); c.moveTo(x - r * 0.5, y + r * 0.2); c.lineTo(x, y - r * 0.4); c.lineTo(x + r * 0.5, y + r * 0.3); c.stroke(); }
  c.fillStyle = "rgba(255,255,255,.85)"; c.beginPath(); c.ellipse(x - r * 0.35, y - r * 0.42, r * 0.28, r * 0.18, -0.6, 0, TAU); c.fill();
  if (fire) glowDot(c, x, y, r * 2.6, "#ff7a1a", 0.7);
}

function drawBalls(c) {
  const look = ballLook();
  for (const b of G.balls) {
    // trail
    const tr = b.trail, fire = b.fire > 0;
    for (let i = 0; i < tr.length - 2; i += 2) {
      const a = i / tr.length;
      c.fillStyle = fire ? rgba(i % 4 ? "#ffb02e" : "#ff5a1f", a * 0.6) : rgba("#ffffff", a * 0.16);
      c.beginPath(); c.arc(tr[i], tr[i + 1], b.r * (fire ? 0.9 : 0.75) * (0.4 + a * 0.6), 0, TAU); c.fill();
    }
    c.fillStyle = "rgba(0,0,0,.4)"; c.beginPath(); c.ellipse(b.x + 4, b.y + 7, b.r, b.r * 0.85, 0, 0, TAU); c.fill();
    paintBall(c, b.x, b.y, b.r, look, fire);
  }
}

function drawParticles(c) {
  for (const p of G.parts) {
    const a = clamp(p.life / p.max, 0, 1);
    if (p.type === "spark") { c.globalAlpha = a; c.fillStyle = p.col; c.beginPath(); c.arc(p.x, p.y, p.size * (0.5 + a * 0.5), 0, TAU); c.fill(); }
    else if (p.type === "chip") { c.globalAlpha = a; c.fillStyle = p.col; c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.fillRect(-p.size, -p.size * 0.6, p.size * 2, p.size * 1.2); c.restore(); }
    else if (p.type === "coin") { c.globalAlpha = Math.min(1, a * 2); c.fillStyle = "#ffd23a"; c.beginPath(); c.ellipse(p.x, p.y, p.size * Math.abs(Math.cos(p.life * 12)) + 1, p.size, 0, 0, TAU); c.fill(); c.strokeStyle = "#a86a00"; c.lineWidth = 1.5; c.stroke(); }
    else if (p.type === "confetti") { c.globalAlpha = Math.min(1, a * 2); c.fillStyle = p.col; c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.fillRect(-p.size / 2, -p.size / 4, p.size, p.size / 2); c.restore(); }
  }
  c.globalAlpha = 1;
  for (const r of G.rings) {
    const t = 1 - r.life / r.max;
    c.strokeStyle = rgba(r.col.startsWith("#") ? r.col : "#ffffff", 1 - t); c.lineWidth = r.w * (1 - t) + 1;
    c.beginPath(); c.arc(r.x, r.y, r.r * (0.4 + t * 0.6), 0, TAU); c.stroke();
  }
}

function drawTexts(c) {
  c.textAlign = "center"; c.textBaseline = "middle"; c.lineJoin = "round";
  for (const t of G.texts) {
    const k = 1 - t.life / t.max, pop = k < 0.15 ? easeOutBack(k / 0.15) : 1, a = t.life < 0.3 ? t.life / 0.3 : 1;
    c.globalAlpha = a;
    c.font = Math.round(t.size * pop) + "px 'Lilita One', sans-serif";
    c.strokeStyle = "rgba(20,10,0,.85)"; c.lineWidth = 5; c.strokeText(t.text, clamp(t.x, 60, 510), t.y);
    c.fillStyle = t.col; c.fillText(t.text, clamp(t.x, 60, 510), t.y);
  }
  c.globalAlpha = 1;
}

function drawTorches(c, T) {
  for (const [x, y] of [[-14, 230], [TABLE_W + 14, 230]]) {
    c.fillStyle = "#4a2a12"; c.fillRect(x - 5, y, 10, 40);
    c.fillStyle = "#7a4a24"; c.fillRect(x - 8, y - 4, 16, 8);
    const f = Math.sin(R.t * 11 + x) * 3;
    glowDot(c, x, y - 14, 46, "#ff9a3c", 0.55);
    c.fillStyle = "#ff7a1a"; c.beginPath(); c.moveTo(x - 8, y - 4); c.quadraticCurveTo(x - 6 + f, y - 30, x + f * 0.5, y - 38 - f); c.quadraticCurveTo(x + 8 - f, y - 22, x + 8, y - 4); c.fill();
    c.fillStyle = "#ffe07a"; c.beginPath(); c.moveTo(x - 4, y - 4); c.quadraticCurveTo(x - 2, y - 18, x + f * 0.3, y - 24); c.quadraticCurveTo(x + 4, y - 14, x + 4, y - 4); c.fill();
  }
}

function drawBossBar(c) {
  const B = G.boss, w = 300, x = 284 - w / 2, y = 196;
  if (!B || G.T.boss.dead) return;
  c.fillStyle = "rgba(0,0,0,.6)"; c.beginPath(); c.roundRect(x - 4, y - 4, w + 8, 22, 11); c.fill();
  const f = B.hp / B.max;
  const g = c.createLinearGradient(x, 0, x + w, 0); g.addColorStop(0, "#ff4a3a"); g.addColorStop(1, "#ffb02e");
  c.fillStyle = g; c.beginPath(); c.roundRect(x, y, Math.max(8, w * f), 14, 7); c.fill();
  c.fillStyle = "#fff"; c.font = "13px 'Lilita One', sans-serif"; c.textAlign = "center"; c.textBaseline = "middle";
  c.fillText(B.def.name.toUpperCase() + "  " + B.hp + " / " + B.max, 284, y + 7);
}

function drawWind(c) {
  c.strokeStyle = "rgba(255,255,255,.18)"; c.lineWidth = 2;
  const dir = Math.sign(G.windX), n = Math.min(14, Math.abs(G.windX) / 30);
  for (let i = 0; i < n; i++) {
    const y = (i * 71 + R.t * 40) % 900 + 60, x = ((R.t * 600 * dir + i * 137) % 640 + 640) % 640 - 20;
    c.beginPath(); c.moveTo(x, y); c.lineTo(x - dir * 50, y); c.stroke();
  }
}

// ---------- small canvases for the UI ----------
const ICON_CACHE = {};
function iconURL(sym, col, size = 64) {
  const key = sym + col + size; if (ICON_CACHE[key]) return ICON_CACHE[key];
  const cv = mkCanvas(size, size), c = cv.getContext("2d");
  c.scale(size / 64, size / 64);
  c.fillStyle = "#2a160a"; c.beginPath(); c.arc(32, 33, 29, 0, TAU); c.fill();
  const g = c.createRadialGradient(24, 22, 4, 32, 32, 30); g.addColorStop(0, shade(col, 0.35)); g.addColorStop(1, shade(col, -0.35));
  c.fillStyle = g; c.beginPath(); c.arc(32, 31, 27, 0, TAU); c.fill();
  c.translate(32, 31); c.fillStyle = "#2a160a"; c.strokeStyle = "#2a160a"; c.lineWidth = 4; c.lineCap = "round"; c.lineJoin = "round";
  ICONS[sym] ? ICONS[sym](c) : ICONS.star(c);
  return (ICON_CACHE[key] = cv.toDataURL());
}
const ICONS = {
  shell: (c) => { c.beginPath(); c.moveTo(-14, 10); c.quadraticCurveTo(0, -24, 14, 10); c.closePath(); c.fill(); c.strokeStyle = "#fff6"; c.lineWidth = 2; for (let i = -2; i <= 2; i++) { c.beginPath(); c.moveTo(0, -10); c.lineTo(i * 6, 9); c.stroke(); } },
  shell2: (c) => { c.beginPath(); c.ellipse(0, 0, 11, 16, 0, 0, TAU); c.fill(); c.strokeStyle = "#fff8"; c.lineWidth = 2; c.beginPath(); c.moveTo(0, -12); c.lineTo(0, 12); c.stroke(); for (let i = -8; i <= 8; i += 4) { c.beginPath(); c.moveTo(-3, i); c.lineTo(3, i); c.stroke(); } },
  wave: (c) => { c.beginPath(); c.moveTo(-16, 4); c.bezierCurveTo(-8, -12, -2, 14, 6, -2); c.bezierCurveTo(10, -10, 14, -6, 16, -10); c.stroke(); c.beginPath(); c.arc(16, -10, 4, 0, TAU); c.fill(); },
  tablet: (c) => { c.beginPath(); c.roundRect(-12, -16, 24, 32, 4); c.fill(); c.strokeStyle = "#fff8"; c.lineWidth = 2; c.beginPath(); c.moveTo(-6, -8); c.lineTo(6, -8); c.moveTo(-6, 0); c.lineTo(6, 0); c.moveTo(-6, 8); c.lineTo(2, 8); c.stroke(); },
  leaf: (c) => { c.beginPath(); c.moveTo(-14, 14); c.quadraticCurveTo(-14, -14, 14, -14); c.quadraticCurveTo(14, 14, -14, 14); c.fill(); c.strokeStyle = "#fff8"; c.lineWidth = 2; c.beginPath(); c.moveTo(-12, 12); c.lineTo(10, -10); c.stroke(); },
  bird: (c) => { c.beginPath(); c.ellipse(0, 4, 12, 10, 0, 0, TAU); c.fill(); c.beginPath(); c.arc(6, -8, 7, 0, TAU); c.fill(); c.beginPath(); c.moveTo(12, -9); c.lineTo(19, -5); c.lineTo(12, -3); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(7, -9, 2, 0, TAU); c.fill(); },
  coin: (c) => { c.beginPath(); c.arc(0, 0, 15, 0, TAU); c.stroke(); c.beginPath(); c.arc(0, 0, 8, 0, TAU); c.fill(); },
  ghost: (c) => { c.beginPath(); c.moveTo(-12, 14); c.lineTo(-12, -2); c.arc(0, -2, 12, Math.PI, 0); c.lineTo(12, 14); c.lineTo(6, 9); c.lineTo(0, 14); c.lineTo(-6, 9); c.closePath(); c.fill(); c.fillStyle = "#fff"; c.beginPath(); c.arc(-5, -3, 2.5, 0, TAU); c.arc(5, -3, 2.5, 0, TAU); c.fill(); },
  flipper: (c) => { c.beginPath(); c.arc(-10, -6, 8, 0, TAU); c.fill(); c.beginPath(); c.moveTo(-10, -14); c.lineTo(16, 8); c.lineTo(10, 12); c.lineTo(-14, 1); c.fill(); },
  feather: (c) => { c.beginPath(); c.moveTo(-14, 16); c.quadraticCurveTo(-10, -16, 16, -16); c.quadraticCurveTo(10, 8, -14, 16); c.fill(); c.strokeStyle = "#fff8"; c.lineWidth = 2; c.beginPath(); c.moveTo(-14, 16); c.lineTo(12, -12); c.stroke(); },
  eye: (c) => { c.beginPath(); c.ellipse(0, 0, 17, 10, 0, 0, TAU); c.fill(); c.fillStyle = "#ffe14a"; c.beginPath(); c.arc(0, 0, 6, 0, TAU); c.fill(); c.fillStyle = "#2a160a"; c.fillRect(-1.5, -5, 3, 10); },
  map: (c) => { c.beginPath(); c.moveTo(-16, -12); c.lineTo(-5, -16); c.lineTo(5, -12); c.lineTo(16, -16); c.lineTo(16, 12); c.lineTo(5, 16); c.lineTo(-5, 12); c.lineTo(-16, 16); c.closePath(); c.fill(); c.strokeStyle = "#ff5a4a"; c.lineWidth = 3; c.beginPath(); c.moveTo(2, -4); c.lineTo(10, 4); c.moveTo(10, -4); c.lineTo(2, 4); c.stroke(); },
  bolt: (c) => { c.beginPath(); c.moveTo(4, -18); c.lineTo(-10, 2); c.lineTo(0, 2); c.lineTo(-4, 18); c.lineTo(10, -4); c.lineTo(0, -4); c.closePath(); c.fill(); },
  drop: (c) => { c.beginPath(); c.moveTo(0, -17); c.quadraticCurveTo(14, 2, 0, 15); c.quadraticCurveTo(-14, 2, 0, -17); c.fill(); },
  sun: (c) => { c.beginPath(); c.arc(0, 0, 8, 0, TAU); c.fill(); for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; c.beginPath(); c.moveTo(Math.cos(a) * 12, Math.sin(a) * 12); c.lineTo(Math.cos(a) * 17, Math.sin(a) * 17); c.stroke(); } },
  moon: (c) => { c.beginPath(); c.arc(0, 0, 15, 0.6, TAU - 0.6); c.arc(8, 0, 11, TAU - 0.9, 0.9, true); c.fill(); },
  arrowL: (c) => { c.beginPath(); c.moveTo(-16, 0); c.lineTo(0, -14); c.lineTo(0, -6); c.lineTo(14, -6); c.lineTo(14, 6); c.lineTo(0, 6); c.lineTo(0, 14); c.closePath(); c.fill(); c.rotate(0); },
  arrowR: (c) => { c.scale(-1, 1); ICONS.arrowL(c); },
  paw: (c) => { c.beginPath(); c.ellipse(0, 6, 10, 8, 0, 0, TAU); c.fill(); for (const [x, y] of [[-11, -6], [-4, -12], [4, -12], [11, -6]]) { c.beginPath(); c.arc(x, y, 4, 0, TAU); c.fill(); } },
  mask: (c) => { c.beginPath(); c.roundRect(-14, -16, 28, 32, 10); c.fill(); c.fillStyle = "#3fe0a0"; c.beginPath(); c.ellipse(-6, -4, 4, 3, 0, 0, TAU); c.ellipse(6, -4, 4, 3, 0, 0, TAU); c.fill(); c.fillRect(-7, 7, 14, 3); },
  stripes: (c) => { c.lineWidth = 5; for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(-14, i * 10 + 4); c.lineTo(14, i * 10 - 4); c.stroke(); } },
  flame: (c) => { c.beginPath(); c.moveTo(0, -18); c.quadraticCurveTo(16, 0, 8, 14); c.quadraticCurveTo(0, 18, -8, 14); c.quadraticCurveTo(-16, 0, 0, -18); c.fill(); c.fillStyle = "#ffe07a"; c.beginPath(); c.moveTo(0, -4); c.quadraticCurveTo(7, 6, 0, 12); c.quadraticCurveTo(-7, 6, 0, -4); c.fill(); },
  flame2: (c) => { ICONS.flame(c); c.fillStyle = "#2a160a"; c.beginPath(); c.arc(0, 10, 4, 0, TAU); c.fill(); },
  twin: (c) => { c.beginPath(); c.arc(-7, 3, 9, 0, TAU); c.fill(); c.beginPath(); c.arc(8, -3, 9, 0, TAU); c.fill(); },
  magnet: (c) => { c.lineWidth = 8; c.beginPath(); c.arc(0, -2, 10, Math.PI, 0); c.lineTo(10, 12); c.moveTo(-10, -2); c.lineTo(-10, 12); c.stroke(); c.strokeStyle = "#fff"; c.lineWidth = 8; c.beginPath(); c.moveTo(-10, 10); c.lineTo(-10, 14); c.moveTo(10, 10); c.lineTo(10, 14); c.stroke(); },
  gem: (c) => { c.beginPath(); c.moveTo(-14, -6); c.lineTo(-7, -14); c.lineTo(7, -14); c.lineTo(14, -6); c.lineTo(0, 16); c.closePath(); c.fill(); c.strokeStyle = "#fff8"; c.lineWidth = 2; c.beginPath(); c.moveTo(-14, -6); c.lineTo(14, -6); c.stroke(); },
  totem: (c) => { c.fillRect(-10, -16, 20, 32); c.fillStyle = "#fff"; c.fillRect(-6, -10, 4, 4); c.fillRect(2, -10, 4, 4); c.fillRect(-6, 4, 4, 4); c.fillRect(2, 4, 4, 4); },
  volcano: (c) => { c.beginPath(); c.moveTo(-18, 16); c.lineTo(-6, -8); c.lineTo(6, -8); c.lineTo(18, 16); c.closePath(); c.fill(); c.fillStyle = "#ffe07a"; c.beginPath(); c.moveTo(-4, -8); c.lineTo(0, -18); c.lineTo(4, -8); c.fill(); },
  crown: (c) => { c.beginPath(); c.moveTo(-16, 12); c.lineTo(-16, -10); c.lineTo(-8, 0); c.lineTo(0, -14); c.lineTo(8, 0); c.lineTo(16, -10); c.lineTo(16, 12); c.closePath(); c.fill(); },
  eclipse: (c) => { c.beginPath(); c.arc(0, 0, 15, 0, TAU); c.fill(); c.fillStyle = "#fff4c0"; c.beginPath(); c.arc(4, -3, 12, 0, TAU); c.fill(); c.fillStyle = "#2a160a"; c.beginPath(); c.arc(7, -5, 11, 0, TAU); c.fill(); },
  star: (c) => { c.beginPath(); for (let i = 0; i < 10; i++) { const a = i / 10 * TAU - Math.PI / 2, r = i % 2 ? 7 : 17; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); } c.closePath(); c.fill(); },
  rainbow: (c) => { const cols = ["#ff4a4a", "#ffb02e", "#5fd36a", "#4ab0ff"]; c.lineWidth = 4; cols.forEach((col, i) => { c.strokeStyle = col; c.beginPath(); c.arc(0, 10, 18 - i * 4.5, Math.PI, 0); c.stroke(); }); },
  bone: (c) => { c.lineWidth = 7; c.beginPath(); c.moveTo(-10, 10); c.lineTo(10, -10); c.stroke(); for (const [x, y] of [[-13, 8], [-8, 13], [13, -8], [8, -13]]) { c.beginPath(); c.arc(x, y, 5, 0, TAU); c.fill(); } },
  ball: (c) => { c.beginPath(); c.arc(0, 0, 14, 0, TAU); c.fill(); },
  coinBag: (c) => { c.beginPath(); c.arc(0, 4, 14, 0, TAU); c.fill(); c.fillRect(-6, -14, 12, 8); },
  heart: (c) => { c.beginPath(); c.moveTo(0, 14); c.bezierCurveTo(-22, -2, -10, -20, 0, -8); c.bezierCurveTo(10, -20, 22, -2, 0, 14); c.fill(); },
  reroll: (c) => { c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 12, -0.5, 4.2); c.stroke(); c.beginPath(); c.moveTo(12, -12); c.lineTo(13, 0); c.lineTo(2, -4); c.fill(); },
};

function ballURL(id, size = 72) {
  const key = "ball" + id + size; if (ICON_CACHE[key]) return ICON_CACHE[key];
  const look = BALL_BY_ID[id];
  const cv = mkCanvas(size, size), c = cv.getContext("2d");
  c.scale(size / 72, size / 72);
  c.fillStyle = "rgba(0,0,0,.35)"; c.beginPath(); c.ellipse(40, 46, 24, 20, 0, 0, TAU); c.fill();
  paintBall(c, 36, 36, 26, look, false);
  return (ICON_CACHE[key] = cv.toDataURL());
}

// Miniature of a table for the temple choice cards.
function layoutPreviewURL(themeKey, layout) {
  const key = "lay" + themeKey + layout; if (ICON_CACHE[key]) return ICON_CACHE[key];
  const T = buildTable(themeKey, layout), s = 0.2, M = 14;
  const cv = mkCanvas((TABLE_W + M * 2) * s * 2, (TABLE_H + M * 2) * s * 2), c = cv.getContext("2d");
  c.setTransform(s * 2, 0, 0, s * 2, M * s * 2, M * s * 2);
  c.fillStyle = T.theme.wall; c.beginPath(); c.roundRect(-M, -M, TABLE_W + M * 2, TABLE_H + M * 2, 40); c.fill();
  drawFloor(c, T); drawWalls(c, T);
  for (const b of T.bumpers) { c.fillStyle = T.theme.rubber; c.beginPath(); c.arc(b.x, b.y, b.r + 2, 0, TAU); c.fill(); c.fillStyle = T.theme.bumper; c.beginPath(); c.arc(b.x, b.y, b.r - 3, 0, TAU); c.fill(); }
  for (const s2 of T.saucers) { c.fillStyle = "#000"; c.beginPath(); c.arc(s2.x, s2.y, 18, 0, TAU); c.fill(); }
  for (const bank of T.banks) for (const t of bank.targets) { c.strokeStyle = T.theme.wallHi; c.lineWidth = 10; c.beginPath(); c.moveTo(t.ax, t.ay); c.lineTo(t.bx, t.by); c.stroke(); }
  for (const sp of T.spinners) { c.fillStyle = T.theme.accent; c.fillRect(sp.x1, sp.y - 5, sp.x2 - sp.x1, 10); }
  for (const k of T.kickers) { c.strokeStyle = T.theme.rubber; c.lineWidth = 9; c.beginPath(); c.moveTo(k.ax, k.ay); c.lineTo(k.bx, k.by); c.stroke(); }
  if (T.boss) { const d = BOSSES[ACTS[["jungle", "volcano", "lagoon"].indexOf(themeKey)].boss]; c.fillStyle = d.color; c.beginPath(); c.roundRect(T.boss.x - 64, T.boss.y - 64, 128, 128, 30); c.fill(); c.fillStyle = d.eye; c.beginPath(); c.arc(T.boss.x - 26, T.boss.y - 4, 9, 0, TAU); c.arc(T.boss.x + 26, T.boss.y - 4, 9, 0, TAU); c.fill(); }
  for (const f of T.flippers) { c.strokeStyle = T.theme.wallHi; c.lineWidth = 16; c.lineCap = "round"; c.beginPath(); c.moveTo(f.px, f.py); c.lineTo(f.tx, f.ty); c.stroke(); }
  return (ICON_CACHE[key] = cv.toDataURL());
}
