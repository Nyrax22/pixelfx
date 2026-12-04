// The traps are the dungeon's own organs, grown out of its flesh: a maw in the floor, an eye on a
// stalk, an acid sac, a knot of nerves, a brood sac. All drawn by hand here in one palette, animated
// every frame, bigger and stranger with each level. World units; the canvas has 2 pixels per unit.

import mawUrl from "../assets/o_maw.png";
import eyeUrl from "../assets/o_eye.png";
import sacUrl from "../assets/o_sac.png";
import nerveUrl from "../assets/o_nerve.png";
import broodUrl from "../assets/o_brood.png";
const loadImg = (src) => { const i = new Image(); i.src = src; return i; };
// painted organs (one per kind) and the height each stands at, in world units
const ART = { spike: loadImg(mawUrl), arrow: loadImg(eyeUrl), flame: loadImg(sacUrl), tesla: loadImg(nerveUrl), nest: loadImg(broodUrl) };
const ART_H = { spike: 28, arrow: 52, flame: 40, tesla: 48, nest: 32 };
const ready = (i) => i && i.complete && i.naturalWidth > 0;
/** A painted organ image when loaded (the beast borrows the maw for its head). */
export const organArt = (id) => (ready(ART[id]) ? ART[id] : null);

/** Draw a painted organ, alive: breathing, swelling on its beat, flinching when it strikes. */
function drawPainted(g, o, x, y, t, front) {
  const im = ART[o.id], L = o.lvl, ph = o.uid * 1.7, hit = o.since < 0.25 ? 1 - o.since / 0.25 : 0;
  if (o.id === "spike" && !front) return [x, y];
  const H = ART_H[o.id] * (0.92 + (L - 1) * 0.07), W = (im.naturalWidth / im.naturalHeight) * H;
  const breath = Math.sin(t * 2.2 + ph) * 0.03, beat = Math.pow(Math.max(0, Math.sin(t * 5 + ph)), 6) * 0.05;
  let sx = 1 + beat - breath * 0.5, sy = 1 + breath + beat, rot = 0;
  if (o.id === "spike") { sy = 1 + hit * 0.35 - (hit > 0.6 ? 0 : hit * 0.1); sx = 1 + hit * 0.12; }
  if (o.id === "flame") { sx -= hit * 0.12; sy += hit * 0.15; }
  if (o.id === "arrow") rot = Math.sin(t * 1.3 + ph) * 0.05 - hit * 0.08;
  if (o.id === "tesla") rot = Math.sin(t * 1.7 + ph) * 0.03;
  g.save();
  g.translate(x, y + 2);
  if (o.face < 0) g.scale(-1, 1);
  g.rotate(rot);
  g.scale(sx, sy);
  g.imageSmoothingEnabled = false;
  g.drawImage(im, -W / 2, -H, W, H);
  // later stages: the flesh glows from inside
  if (L >= 3 || hit > 0.3) { g.globalCompositeOperation = "lighter"; g.globalAlpha = Math.min(0.5, (L >= 3 ? 0.08 + (L - 3) * 0.06 : 0) + hit * 0.35); g.drawImage(im, -W / 2, -H, W, H); }
  g.restore();
  if (o.id === "arrow") {
    // the iris follows its prey: a dark pupil drawn over the painted eye
    const ex = x + Math.sin(rot) * H * 0.82, ey = y + 2 - H * 0.84 * sy, [ax, ay] = o.aim ?? [ex + 10, ey + 6], dl = Math.hypot(ax - ex, ay - ey) || 1;
    const r = H * 0.055;
    g.fillStyle = hit > 0.4 ? "#ff3a4a" : "#081008"; g.beginPath(); g.ellipse(ex + ((ax - ex) / dl) * r, ey + ((ay - ey) / dl) * r * 0.6, r * 0.8, r * 1.1, 0, 0, Math.PI * 2); g.fill();
    return [ex + ((ax - ex) / dl) * r * 2, ey];
  }
  if (o.id === "tesla") return [x, y - H * 0.85];
  if (o.id === "flame") return [x, y - H * 0.8];
  return [x, y - H * 0.4];
}

export const FLESH = { ink: "#0a0306", dark: "#2a0610", mid: "#5a1424", lite: "#8a2a3a", hi: "#c8505e", bone: "#e8dcc8", boneD: "#a8987e", gum: "#9a2a3a" };
const F = FLESH;

function blob(g, x, y, rx, ry, col) { g.fillStyle = col; g.beginPath(); g.ellipse(x, y, Math.max(0.5, rx), Math.max(0.5, ry), 0, 0, Math.PI * 2); g.fill(); }
function tooth(g, x, y, w, h, flip = 1) {
  g.fillStyle = F.ink; g.beginPath(); g.moveTo(x - w / 2 - 0.5, y); g.lineTo(x + w / 2 + 0.5, y); g.lineTo(x, y - (h + 0.8) * flip); g.fill();
  g.fillStyle = F.bone; g.beginPath(); g.moveTo(x - w / 2, y); g.lineTo(x + w / 2, y); g.lineTo(x, y - h * flip); g.fill();
  g.fillStyle = F.boneD; g.fillRect(x + w / 4 - 0.5, y - h * 0.5 * flip, 0.6, h * 0.4 * flip);
}
function veins(g, x, y, r, n, t, seed) {
  g.strokeStyle = "rgba(200,40,60,0.55)"; g.lineWidth = 0.5;
  for (let i = 0; i < n; i++) {
    const a = seed + i * 2.4, l = r * (0.6 + ((i * 37) % 10) / 25);
    g.beginPath(); g.moveTo(x + Math.cos(a) * r * 0.3, y + Math.sin(a) * r * 0.3);
    g.quadraticCurveTo(x + Math.cos(a + 0.4) * l * 0.7, y + Math.sin(a + 0.4) * l * 0.7, x + Math.cos(a) * l, y + Math.sin(a) * l); g.stroke();
  }
}
/** A fleshy stalk from (x0,y0) up to (x1,y1), swaying, thick at the root. */
function stalk(g, x0, y0, x1, y1, w0, t, ph) {
  const N = 10, mx = (x0 + x1) / 2 + Math.sin(t * 1.8 + ph) * 4, my = (y0 + y1) / 2;
  let px = x0, py = y0;
  for (let i = 1; i <= N; i++) {
    const u = i / N, x = (1 - u) * (1 - u) * x0 + 2 * (1 - u) * u * mx + u * u * x1, y = (1 - u) * (1 - u) * y0 + 2 * (1 - u) * u * my + u * u * y1;
    const w = w0 * (1 - u * 0.55) * (1 + 0.08 * Math.sin(t * 6 - i));
    g.strokeStyle = F.ink; g.lineWidth = w + 1.4; g.beginPath(); g.moveTo(px, py); g.lineTo(x, y); g.stroke();
    g.strokeStyle = F.mid; g.lineWidth = w; g.beginPath(); g.moveTo(px, py); g.lineTo(x, y); g.stroke();
    g.strokeStyle = F.lite; g.lineWidth = w * 0.3; g.beginPath(); g.moveTo(px - w * 0.2, py); g.lineTo(x - w * 0.2, y); g.stroke();
    px = x; py = y;
  }
}
/** The fleshy root every organ grows from. */
function root(g, x, y, w, t) {
  blob(g, x, y + 1, w / 2 + 1, 4, F.ink);
  blob(g, x, y, w / 2, 3.2, F.mid);
  blob(g, x - w * 0.15, y - 1, w * 0.25, 1.4, F.lite);
  for (let i = -1; i <= 1; i += 2) { g.strokeStyle = F.dark; g.lineWidth = 1.4; g.beginPath(); g.moveTo(x + i * w * 0.3, y + 1); g.quadraticCurveTo(x + i * w * 0.7, y + 3, x + i * (w * 0.6 + 4), y + 1.5 + Math.sin(t * 2 + i) * 0.5); g.stroke(); }
}

/**
 * Draw one organ. o: { id, lvl, since (seconds since it last struck), aim: [x,y] | null, uid, grow (0..1 sprouting) }.
 * Returns the point the organ attacks from.
 */
export function drawOrgan(g, o, x, y, t, front = false) {
  if (ready(ART[o.id])) return drawPainted(g, o, x, y, t, front);
  const L = o.lvl, k = 1 + (L - 1) * 0.11, ph = o.uid * 1.7, hit = o.since < 0.25 ? 1 - o.since / 0.25 : 0;
  const beat = Math.pow(Math.max(0, Math.sin(t * 5 + ph)), 6);
  if (o.id === "spike") {
    // the maw: a slit in the road ringed with teeth that springs shut on whoever steps on it
    if (!front) { root(g, x, y + 1, 30 * k, t); return [x, y]; }
    const n = 4 + L, open = 2 + hit * (7 + L * 1.5), W = 26 * k;
    blob(g, x, y + 0.5, W / 2, 2.4, F.ink);
    blob(g, x, y + 0.3, W / 2 - 1, 1.6, "#3a0008");
    for (let i = 0; i < n; i++) {
      const tx = x - W / 2 + 2 + (i * (W - 4)) / (n - 1), h = (i % 2 ? 0.7 : 1) * open;
      tooth(g, tx - 1, y, 2.2, h);
      if (hit > 0.3) tooth(g, tx + 1, y - open * 1.9, 2.2, h * 0.8, -1);
    }
    g.fillStyle = F.gum; g.fillRect(x - W / 2 + 1, y - 0.5, W - 2, 1);
    if (L >= 3) { g.fillStyle = "#c8101e"; g.fillRect(x - 3 + Math.sin(t * 3 + ph) * 6, y + 1, 1, 1 + ((t * 3) % 2)); }
    return [x, y];
  }
  if (o.id === "arrow") {
    // the eye on a stalk: it follows its prey, blinks, and its pupil flares when it spits
    const H = (34 + L * 3) * k, ex = x + Math.sin(t * 1.3 + ph) * 3, ey = y - H, R = (5.2 + L * 0.5) * (1 + beat * 0.04);
    root(g, x, y, 16 * k, t);
    stalk(g, x, y, ex, ey + R * 0.6, 4.5 * k, t, ph);
    if (L >= 3) for (const s of [-1, 1]) { const sx = ex + s * (R + 4), sy = ey + 6; stalk(g, x + s * 3, y, sx, sy, 2, t, ph + s); blob(g, sx, sy, 2.4, 2.4, F.ink); blob(g, sx, sy, 1.8, 1.8, F.bone); blob(g, sx, sy, 0.9, 0.9, "#c8101e"); }
    blob(g, ex, ey, R + 1, R + 1, F.ink);
    blob(g, ex, ey, R, R, F.bone);
    veins(g, ex, ey, R, 5 + L, t, ph);
    const [ax, ay] = o.aim ?? [ex + 10, ey + 8], dl = Math.hypot(ax - ex, ay - ey) || 1, px = ex + ((ax - ex) / dl) * R * 0.42, py = ey + ((ay - ey) / dl) * R * 0.42;
    blob(g, px, py, R * 0.5, R * 0.5, L >= 5 ? "#ffb020" : "#b00a1a");
    blob(g, px, py, R * 0.22 + hit * 1.2, R * 0.38, "#050102");
    g.fillStyle = "#fff"; g.fillRect(px - R * 0.3, py - R * 0.35, 1, 1);
    // lids
    const blink = (Math.sin(t * 0.7 + ph * 3) > 0.985) ? 1 : 0;
    g.fillStyle = F.mid; g.beginPath(); g.ellipse(ex, ey - R * (1 - blink), R + 1, R * (0.35 + blink * 0.7), 0, Math.PI, 0); g.fill();
    if (hit > 0.5) { blob(g, px, py, R * 0.7, R * 0.7, "rgba(255,40,60,0.35)"); }
    return [ex + ((ax - ex) / dl) * R, ey + ((ay - ey) / dl) * R];
  }
  if (o.id === "flame") {
    // the acid sac: a swollen stomach full of something bright that clenches and spews
    const sq = hit * 0.25, W = (11 + L) * k * (1 - sq * 0.4 + beat * 0.05), Hh = (14 + L * 1.4) * k * (1 + sq * 0.2), cy = y - Hh;
    root(g, x, y, 20 * k, t);
    blob(g, x, cy, W + 1.2, Hh + 1.2, F.ink);
    blob(g, x, cy, W, Hh, "#3a1a10");
    // the acid inside, sloshing
    const lvl = cy + Hh * 0.2 + Math.sin(t * 3 + ph) * 1.5;
    g.save(); g.beginPath(); g.ellipse(x, cy, W - 1.4, Hh - 1.4, 0, 0, Math.PI * 2); g.clip();
    g.fillStyle = L >= 3 ? "#d8ff4a" : "#8ad82a"; g.fillRect(x - W, lvl, W * 2, Hh * 2);
    g.fillStyle = "rgba(255,255,200,0.6)"; for (let i = 0; i < 3; i++) g.fillRect(x - W * 0.5 + ((t * 8 + i * 7 + ph) % (W)), lvl + 2 + ((t * 5 + i * 3) % (Hh)), 1, 1);
    g.restore();
    g.strokeStyle = "rgba(120,20,40,0.8)"; g.lineWidth = 0.8;
    for (let i = 0; i < 4 + L; i++) { const a = -Math.PI / 2 + (i - (3 + L) / 2) * 0.35; g.beginPath(); g.moveTo(x + Math.cos(a) * W * 0.95, cy + Math.sin(a) * Hh * 0.95); g.quadraticCurveTo(x + Math.cos(a) * W * 0.3, cy + Math.sin(a) * Hh * 0.4, x, cy + Hh * 0.8); g.stroke(); }
    blob(g, x - W * 0.35, cy - Hh * 0.45, W * 0.22, Hh * 0.15, "rgba(255,230,210,0.35)");
    // a sphincter on top that drips
    blob(g, x, cy - Hh + 0.5, 2.4 + hit * 1.5, 1.4, F.ink); blob(g, x, cy - Hh + 0.5, 1.4 + hit, 0.8, "#c8ff4a");
    const dt = (t * 0.9 + ph) % 1; g.fillStyle = "#a6f06a"; g.fillRect(x + W * 0.6, cy + dt * Hh * 1.4, 1, 1.5);
    return [x, cy - Hh];
  }
  if (o.id === "tesla") {
    // a knot of nerves: fibres climbing the wall, their ganglia flickering with red current
    const H = (30 + L * 4) * k, n = 3 + Math.min(4, L);
    root(g, x, y, 18 * k, t);
    const tops = [];
    for (let i = 0; i < n; i++) {
      const sx = x + (i - (n - 1) / 2) * 5 * k, tx = x + (i - (n - 1) / 2) * 9 * k + Math.sin(t * 2 + i + ph) * 2, ty = y - H * (0.7 + ((i * 13) % 5) / 14);
      g.strokeStyle = F.ink; g.lineWidth = 2.4; g.beginPath(); g.moveTo(sx, y); g.bezierCurveTo(sx, y - H * 0.4, tx - 3, ty + H * 0.3, tx, ty); g.stroke();
      g.strokeStyle = "#7a2a4a"; g.lineWidth = 1.4; g.beginPath(); g.moveTo(sx, y); g.bezierCurveTo(sx, y - H * 0.4, tx - 3, ty + H * 0.3, tx, ty); g.stroke();
      tops.push([tx, ty]);
    }
    for (const [tx, ty] of tops) {
      const fl = hit > 0 || Math.random() < 0.15;
      blob(g, tx, ty, 2.6, 2.6, F.ink); blob(g, tx, ty, 2, 2, fl ? "#ff8ab8" : "#b02a5a"); blob(g, tx - 0.5, ty - 0.5, 0.7, 0.7, "#ffe0f0");
    }
    if (hit > 0 || Math.random() < 0.3) {
      g.strokeStyle = hit > 0 ? "#ffd0e8" : "#ff5a9a"; g.lineWidth = 0.6;
      const [a, b] = [tops[(Math.random() * tops.length) | 0], tops[(Math.random() * tops.length) | 0]];
      g.beginPath(); g.moveTo(a[0], a[1]); g.lineTo((a[0] + b[0]) / 2 + (Math.random() - 0.5) * 6, (a[1] + b[1]) / 2 - 3); g.lineTo(b[0], b[1]); g.stroke();
    }
    const top = tops.reduce((m, p) => (p[1] < m[1] ? p : m), tops[0]);
    return top;
  }
  // the brood sac: a cluster of eggs in a membrane, things moving inside
  const W = (14 + L * 1.5) * k, cy = y - 7 * k;
  root(g, x, y, W * 1.6, t);
  const eggs = Math.min(6, 2 + L);
  for (let i = 0; i < eggs; i++) {
    const ex = x + (i - (eggs - 1) / 2) * W * 0.5, ey = cy - (i % 2) * 5 * k + Math.sin(t * 2 + i + ph) * 0.6, r = (4.5 + (i % 3)) * k * (1 + beat * 0.06);
    blob(g, ex, ey, r + 1, r * 1.15 + 1, F.ink);
    blob(g, ex, ey, r, r * 1.15, "#c86a6a");
    blob(g, ex, ey + 0.5, r * 0.75, r * 0.85, "#e8a090");
    // a curled shape inside
    g.fillStyle = "rgba(90,10,24,0.75)"; g.beginPath(); g.ellipse(ex + Math.sin(t * 3 + i) * 0.8, ey + 0.5, r * 0.35, r * 0.5, Math.sin(t + i), 0, Math.PI * 2); g.fill();
    g.fillStyle = "rgba(255,240,230,0.7)"; g.fillRect(ex - r * 0.45, ey - r * 0.6, 1, 1);
  }
  g.strokeStyle = "rgba(160,40,60,0.7)"; g.lineWidth = 0.8;
  for (let i = 0; i < 4; i++) { g.beginPath(); g.moveTo(x - W + i * W * 0.6, y); g.quadraticCurveTo(x - W * 0.5 + i * W * 0.4, cy - 4, x - W * 0.6 + i * W * 0.5, cy - 8); g.stroke(); }
  return [x, cy];
}

/** A canvas picture of an organ for cards and panels. */
export function organIcon(id, lvl = 1) {
  const im = ART[id];
  if (ready(im)) { const c = document.createElement("canvas"); c.width = im.naturalWidth; c.height = im.naturalHeight; const g = c.getContext("2d"); g.drawImage(im, 0, 0); if (lvl >= 3) { g.globalCompositeOperation = "lighter"; g.globalAlpha = 0.12 * (lvl - 2); g.drawImage(im, 0, 0); } return c; }
  const c = document.createElement("canvas"); c.width = 120; c.height = 120;
  const g = c.getContext("2d"); g.imageSmoothingEnabled = false;
  const sc = id === "spike" ? 3.6 : id === "nest" ? 3 : 2.1; g.scale(sc, sc);
  const W = 120 / sc, H = 120 / sc, y = id === "spike" ? H * 0.7 : id === "nest" ? H * 0.8 : H - 4;
  const o = { id, lvl, since: 9, aim: [W * 0.8, H * 0.3], uid: 3 };
  drawOrgan(g, o, W / 2, y, 1.2, false);
  if (id === "spike") { o.since = 0.08; drawOrgan(g, o, W / 2, y, 1.2, true); }
  return c;
}

/** The fleshy bud of an empty node where an organ can grow. */
export function drawNode(g, x, y, t, i, hot) {
  const p = 0.5 + 0.5 * Math.sin(t * 3 + i * 1.3), r = 6 + p * (hot ? 2 : 0.8);
  blob(g, x, y + 1, r + 2, 3, F.ink);
  blob(g, x, y, r + 1, 2.4, F.mid);
  blob(g, x, y - 1, r * 0.6, 1.8 + p * 0.6, hot ? "#ff3a4a" : F.lite);
  blob(g, x, y - 1.5, r * 0.25, 0.8, hot ? "#ffd0d0" : F.hi);
}
