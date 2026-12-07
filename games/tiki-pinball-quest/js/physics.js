// Pinball physics: balls against line segments (capsules), circles and rotating flippers.
"use strict";

const TABLE_W = 600, TABLE_H = 1000;
const BALL_R = 11;
const GRAVITY = 1150;
const MAX_SPEED = 2350;
const SUBSTEPS = 6; // per 1/120 s step -> 720 Hz collision

class Ball {
  constructor(x, y) {
    this.x = x; this.y = y; this.vx = 0; this.vy = 0; this.r = BALL_R;
    this.trail = []; this.alive = true; this.held = 0; this.heldBy = null;
    this.inLane = true; this.fire = 0; this.still = 0; this.lastX = x; this.lastY = y; this.age = 0;
    this.hitCount = 0; this.lastHit = 0; this.ghost = 0; this.spin = 0;
  }
}

// seg: {ax, ay, bx, by, r (thickness radius), e, tag, ref, oneway:[nx,ny] (direction that passes), off}
function makeSeg(ax, ay, bx, by, o = {}) {
  const s = Object.assign({ ax, ay, bx, by, r: 0, e: 0.45, tag: "wall", ref: null, off: false }, o);
  s.dx = bx - ax; s.dy = by - ay; s.len2 = s.dx * s.dx + s.dy * s.dy || 1;
  s.minx = Math.min(ax, bx) - s.r - BALL_R - 2; s.maxx = Math.max(ax, bx) + s.r + BALL_R + 2;
  s.miny = Math.min(ay, by) - s.r - BALL_R - 2; s.maxy = Math.max(ay, by) + s.r + BALL_R + 2;
  return s;
}
function makeCircle(x, y, r, o = {}) { return Object.assign({ x, y, r, e: 0.6, tag: "post", ref: null, off: false }, o); }

class Flipper {
  constructor(px, py, len, side) {
    this.px = px; this.py = py; this.len = len; this.side = side; // 1 = left, -1 = right
    this.baseLen = len;
    this.rest = side > 0 ? 0.5 : Math.PI - 0.5;
    this.up = side > 0 ? -0.52 : Math.PI + 0.52;
    this.a = this.rest; this.w = 0; this.pressed = false; this.r0 = 12.5; this.r1 = 6.5;
    this.upSpeed = 24; this.downSpeed = 15; this.e = 0.28; this.stun = 0;
  }
  update(dt) {
    if (this.stun > 0) this.stun -= dt;
    const pressed = this.pressed && this.stun <= 0;
    const target = pressed ? this.up : this.rest;
    const speed = pressed ? this.upSpeed : this.downSpeed;
    const diff = target - this.a, step = speed * dt;
    if (Math.abs(diff) <= step) { this.a = target; this.w = 0; }
    else { this.w = Math.sign(diff) * speed; this.a += this.w * dt; }
  }
  get tx() { return this.px + Math.cos(this.a) * this.len; }
  get ty() { return this.py + Math.sin(this.a) * this.len; }
}

function collideSeg(b, s) {
  if (b.x < s.minx || b.x > s.maxx || b.y < s.miny || b.y > s.maxy) return -1;
  const px = b.x - s.ax, py = b.y - s.ay;
  let t = (px * s.dx + py * s.dy) / s.len2; t = t < 0 ? 0 : t > 1 ? 1 : t;
  const cx = s.ax + s.dx * t, cy = s.ay + s.dy * t;
  let nx = b.x - cx, ny = b.y - cy;
  const rr = b.r + s.r, d2 = nx * nx + ny * ny;
  if (d2 >= rr * rr) return -1;
  if (s.oneway && b.vx * s.oneway[0] + b.vy * s.oneway[1] > 0) return -1;
  const d = Math.sqrt(d2) || 1e-4; nx /= d; ny /= d;
  b.x += nx * (rr - d); b.y += ny * (rr - d);
  const vn = b.vx * nx + b.vy * ny;
  if (vn < 0) {
    b.vx -= (1 + s.e) * vn * nx; b.vy -= (1 + s.e) * vn * ny;
    // slight tangential friction so balls roll instead of skating forever
    const tx = -ny, ty = nx, vt = b.vx * tx + b.vy * ty;
    b.vx -= vt * 0.015 * tx; b.vy -= vt * 0.015 * ty;
  }
  b._nx = nx; b._ny = ny;
  return -vn;
}

function collideCircle(b, c) {
  let nx = b.x - c.x, ny = b.y - c.y;
  const rr = b.r + c.r, d2 = nx * nx + ny * ny;
  if (d2 >= rr * rr) return -1;
  const d = Math.sqrt(d2) || 1e-4; nx /= d; ny /= d;
  b.x = c.x + nx * rr; b.y = c.y + ny * rr;
  const vn = b.vx * nx + b.vy * ny;
  if (vn < 0) { b.vx -= (1 + c.e) * vn * nx; b.vy -= (1 + c.e) * vn * ny; }
  b._nx = nx; b._ny = ny;
  return -vn;
}

function collideFlipper(b, f) {
  const cos = Math.cos(f.a), sin = Math.sin(f.a);
  const px = b.x - f.px, py = b.y - f.py;
  let t = (px * cos + py * sin) / f.len; t = t < 0 ? 0 : t > 1 ? 1 : t;
  const cx = f.px + cos * f.len * t, cy = f.py + sin * f.len * t;
  let nx = b.x - cx, ny = b.y - cy;
  const fr = f.r0 + (f.r1 - f.r0) * t, rr = b.r + fr, d2 = nx * nx + ny * ny;
  if (d2 >= rr * rr) return -1;
  const d = Math.sqrt(d2) || 1e-4; nx /= d; ny /= d;
  b.x += nx * (rr - d); b.y += ny * (rr - d);
  const svx = -f.w * (cy - f.py), svy = f.w * (cx - f.px);
  const rvx = b.vx - svx, rvy = b.vy - svy, vn = rvx * nx + rvy * ny;
  if (vn < 0) {
    const e = f.w !== 0 ? f.e : 0.2;
    b.vx -= (1 + e) * vn * nx; b.vy -= (1 + e) * vn * ny;
  }
  return -vn;
}

function clampSpeed(b, max = MAX_SPEED) {
  const s2 = b.vx * b.vx + b.vy * b.vy;
  if (s2 > max * max) { const k = max / Math.sqrt(s2); b.vx *= k; b.vy *= k; }
}

// Build helpers for table geometry.
function addWall(T, pts, o = {}) {
  for (let i = 0; i < pts.length - 1; i++) T.segs.push(makeSeg(pts[i][0], pts[i][1], pts[i + 1][0], pts[i + 1][1], o));
  if (o.closed) T.segs.push(makeSeg(pts[pts.length - 1][0], pts[pts.length - 1][1], pts[0][0], pts[0][1], o));
  if (!o.noDraw) T.drawWalls.push({ pts, closed: !!o.closed, w: o.drawW || 9, kind: o.kind || "wall" });
}
function arcPts(cx, cy, r, a0, a1, n) {
  const pts = [];
  for (let i = 0; i <= n; i++) { const a = a0 + (a1 - a0) * (i / n); pts.push([cx + Math.cos(a) * r, cy + Math.sin(a) * r]); }
  return pts;
}
