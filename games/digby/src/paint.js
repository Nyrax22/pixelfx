// A tiny pixel painter: shaded, dithered, outlined shapes on a pixel buffer, so the hand-coded sprites sit
// next to the AI-drawn mole and tiles with the same chunky cartoon shading.

import { hex } from "./util.js";

const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5].map((v) => (v + 0.5) / 16);
export const pack = (c, a = 255) => {
  if (typeof c === "number") return c;
  const [r, g, b] = hex(c);
  return ((a << 24) | (b << 16) | (g << 8) | r) >>> 0;
};
const LX = -0.5, LY = -0.68, LZ = 0.54; // light from the top left, a bit in front

export class Spr {
  constructor(w, h = w) {
    this.w = w; this.h = h;
    this.d = new Uint32Array(w * h);
  }
  px(x, y, c) {
    x |= 0; y |= 0;
    if (x < 0 || y < 0 || x >= this.w || y >= this.h) return;
    this.d[y * this.w + x] = typeof c === "number" ? c : pack(c);
  }
  get(x, y) { return x < 0 || y < 0 || x >= this.w || y >= this.h ? 0 : this.d[y * this.w + x]; }
  // pick a ramp step from a 0..1 brightness with ordered dither
  ramp(r, v, x, y) {
    const n = r.length, f = v * (n - 1) + (BAYER[(y & 3) * 4 + (x & 3)] - 0.5) * 0.9;
    return r[Math.max(0, Math.min(n - 1, Math.round(f)))];
  }
  // a shaded ellipse (reads as a ball or a bean), optionally rotated
  ell(cx, cy, rx, ry, ramp, o = {}) {
    const R = ramp.map((c) => pack(c)), rot = o.rot || 0, cs = Math.cos(rot), sn = Math.sin(rot);
    const k = o.k ?? 1, bias = o.bias ?? 0, flat = o.flat ?? 0;
    const ext = Math.max(rx, ry) + 1;
    for (let y = Math.floor(cy - ext); y <= cy + ext; y++)
      for (let x = Math.floor(cx - ext); x <= cx + ext; x++) {
        const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
        const u = (dx * cs + dy * sn) / rx, v = (-dx * sn + dy * cs) / ry;
        const q = u * u + v * v;
        if (q > 1) continue;
        const nz = Math.sqrt(1 - q);
        // normal back in screen space
        const nx = u * cs - v * sn, ny = u * sn + v * cs;
        let d = (nx * LX + ny * LY + nz * LZ) * k + bias;
        d = d * (1 - flat) + flat * 0.5;
        this.px(x, y, this.ramp(R, Math.max(0, Math.min(1, d * 0.62 + 0.42)), x, y));
      }
    if (o.spec) this.px(cx - rx * 0.4, cy - ry * 0.45, o.spec), this.px(cx - rx * 0.4 + 1, cy - ry * 0.45, o.spec);
    return this;
  }
  // filled polygon, shaded along the light direction across its bounding box (or one flat colour)
  poly(pts, col, o = {}) {
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const [x, y] of pts) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    const R = Array.isArray(col) ? col.map((c) => pack(c)) : null, C = R ? 0 : pack(col);
    const cx = (x0 + x1) / 2, cy = (y0 + y1) / 2, rad = Math.max(1, Math.hypot(x1 - x0, y1 - y0) / 2);
    for (let y = Math.floor(y0); y <= y1; y++) {
      const xs = [];
      for (let i = 0; i < pts.length; i++) {
        const [ax, ay] = pts[i], [bx, by] = pts[(i + 1) % pts.length];
        const yy = y + 0.5;
        if ((ay <= yy && by > yy) || (by <= yy && ay > yy)) xs.push(ax + ((yy - ay) / (by - ay)) * (bx - ax));
      }
      xs.sort((a, b) => a - b);
      for (let i = 0; i + 1 < xs.length; i += 2)
        for (let x = Math.round(xs[i]); x < Math.round(xs[i + 1]); x++) {
          if (!R) { this.px(x, y, C); continue; }
          const t = -((x - cx) * LX + (y - cy) * LY) / rad; // -1..1, bright toward the light
          this.px(x, y, this.ramp(R, Math.max(0, Math.min(1, 0.5 + t * 0.5 * (o.k ?? 1) + (o.bias ?? 0))), x, y));
        }
    }
    return this;
  }
  rect(x, y, w, h, col) {
    const c = pack(col);
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, c);
    return this;
  }
  // rect shaded top-light to bottom-dark
  vgrad(x, y, w, h, ramp) {
    const R = ramp.map((c) => pack(c));
    for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, this.ramp(R, 1 - j / Math.max(1, h - 1), x + i, y + j));
    return this;
  }
  line(x0, y0, x1, y1, col, wdt = 1) {
    const c = pack(col), n = Math.max(1, Math.ceil(Math.hypot(x1 - x0, y1 - y0)));
    for (let i = 0; i <= n; i++) {
      const x = x0 + ((x1 - x0) * i) / n, y = y0 + ((y1 - y0) * i) / n;
      if (wdt <= 1) this.px(Math.round(x), Math.round(y), c);
      else for (let a = 0; a < wdt; a++) for (let b = 0; b < wdt; b++) this.px(Math.round(x - wdt / 2 + a), Math.round(y - wdt / 2 + b), c);
    }
    return this;
  }
  disc(cx, cy, r, col) {
    const c = pack(col);
    for (let y = Math.floor(cy - r); y <= cy + r; y++)
      for (let x = Math.floor(cx - r); x <= cx + r; x++)
        if ((x + 0.5 - cx) ** 2 + (y + 0.5 - cy) ** 2 <= r * r) this.px(x, y, c);
    return this;
  }
  // an eye: white, pupil looking a bit forward, one glint
  eye(x, y, r = 3, look = 1, pupil = "#16101e") {
    this.disc(x, y, r, "#ffffff");
    this.disc(x + look * r * 0.35, y + r * 0.1, r * 0.62, pupil);
    this.px(x + look * r * 0.35 - r * 0.25, y - r * 0.25, "#ffffff");
    return this;
  }
  // a dark rim around everything opaque. Pass a colour, or "auto" to use a darkened neighbour.
  outline(col = "#1a1020") {
    const c = pack(col), src = this.d.slice(), w = this.w, h = this.h;
    for (let y = 0; y < h; y++)
      for (let x = 0; x < w; x++) {
        if (src[y * w + x] >>> 24) continue;
        const n = (x > 0 && src[y * w + x - 1] >>> 24) || (x < w - 1 && src[y * w + x + 1] >>> 24) ||
          (y > 0 && src[(y - 1) * w + x] >>> 24) || (y < h - 1 && src[(y + 1) * w + x] >>> 24);
        if (n) this.d[y * w + x] = c;
      }
    return this;
  }
  // shift every pixel darker by a factor (0..1) where mask() says so
  shade(f, mask = () => true) {
    for (let y = 0; y < this.h; y++)
      for (let x = 0; x < this.w; x++) {
        const v = this.d[y * this.w + x];
        if (!(v >>> 24) || !mask(x, y)) continue;
        const r = (v & 255) * f, g = ((v >>> 8) & 255) * f, b = ((v >>> 16) & 255) * f;
        this.d[y * this.w + x] = ((v >>> 24) << 24 | (b << 16) | (g << 8) | r) >>> 0;
      }
    return this;
  }
  flipX() {
    const w = this.w;
    for (let y = 0; y < this.h; y++) {
      const row = this.d.subarray(y * w, y * w + w);
      row.reverse();
    }
    return this;
  }
  draw(other, ox = 0, oy = 0) {
    for (let y = 0; y < other.h; y++)
      for (let x = 0; x < other.w; x++) {
        const v = other.d[y * other.w + x];
        if (v >>> 24) this.px(x + ox, y + oy, v);
      }
    return this;
  }
  canvas() {
    const c = document.createElement("canvas");
    c.width = this.w; c.height = this.h;
    const g = c.getContext("2d");
    const img = g.createImageData(this.w, this.h);
    new Uint32Array(img.data.buffer).set(this.d);
    g.putImageData(img, 0, 0);
    return c;
  }
}

// Read any canvas/image back into a Spr (to post-process the AI art)
export function sprFrom(img) {
  const c = document.createElement("canvas");
  c.width = img.width; c.height = img.height;
  const g = c.getContext("2d");
  g.drawImage(img, 0, 0);
  const s = new Spr(img.width, img.height);
  s.d.set(new Uint32Array(g.getImageData(0, 0, img.width, img.height).data.buffer));
  return s;
}
