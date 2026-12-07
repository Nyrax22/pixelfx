'use strict';
// ---------- procedural pixel art: a tiny painter + every sprite in the game ----------
class PixelCanvas {
  constructor(w, h) { this.w = w; this.h = h; this.buf = new Uint32Array(w * h); this.oy = 0; }
  px(x, y, c) { x |= 0; y = (y | 0) + this.oy; if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; this.buf[y * this.w + x] = typeof c === 'string' ? packHex(c) : c; }
  get(x, y) { if (x < 0 || y < 0 || x >= this.w || y >= this.h) return 0; return this.buf[y * this.w + x]; }
  rect(x, y, w, h, c) { for (let j = 0; j < h; j++) for (let i = 0; i < w; i++) this.px(x + i, y + j, c); }
  ellipse(cx, cy, rx, ry, c, fn) {
    for (let y = Math.floor(cy - ry); y <= Math.ceil(cy + ry); y++) for (let x = Math.floor(cx - rx); x <= Math.ceil(cx + rx); x++) {
      const dx = (x + 0.5 - cx) / rx, dy = (y + 0.5 - cy) / ry;
      if (dx * dx + dy * dy <= 1) this.px(x, y, fn ? fn(x, y, dx, dy) : c);
    }
  }
  disc(cx, cy, r, c, fn) { this.ellipse(cx, cy, r, r, c, fn); }
  line(x0, y0, x1, y1, c) {
    x0 = Math.round(x0); y0 = Math.round(y0); x1 = Math.round(x1); y1 = Math.round(y1);
    const dx = Math.abs(x1 - x0), dy = -Math.abs(y1 - y0), sx = x0 < x1 ? 1 : -1, sy = y0 < y1 ? 1 : -1;
    let err = dx + dy;
    for (;;) { this.px(x0, y0, c); if (x0 === x1 && y0 === y1) break; const e2 = 2 * err; if (e2 >= dy) { err += dy; x0 += sx; } if (e2 <= dx) { err += dx; y0 += sy; } }
  }
  outline(c) {
    const col = typeof c === 'string' ? packHex(c) : c, src = this.buf.slice();
    for (let y = 0; y < this.h; y++) for (let x = 0; x < this.w; x++) {
      if (src[y * this.w + x]) continue;
      const n = (x > 0 && src[y * this.w + x - 1]) || (x < this.w - 1 && src[y * this.w + x + 1]) || (y > 0 && src[(y - 1) * this.w + x]) || (y < this.h - 1 && src[(y + 1) * this.w + x]);
      if (n) this.buf[y * this.w + x] = col;
    }
    return this;
  }
  canvas() {
    const cv = document.createElement('canvas'); cv.width = this.w; cv.height = this.h;
    const cx = cv.getContext('2d'), img = cx.createImageData(this.w, this.h);
    new Uint32Array(img.data.buffer).set(this.buf); cx.putImageData(img, 0, 0);
    return cv;
  }
}

const OUTLINE = '#22142a';
const Art = {
  cache: new Map(),
  get(key, make) { let v = this.cache.get(key); if (!v) { v = make(); this.cache.set(key, v); } return v; },

  // ---- hats, drawn with their bottom on row `by`, centered on cx ----
  hat(p, id, cx, by) {
    switch (id) {
      case 'party':
        for (let i = 0; i < 6; i++) { const w = Math.max(1, Math.round((6 - i) * 0.7)); p.rect(cx - w, by - i, w * 2 + 1, 1, i % 2 ? '#ffd23f' : '#ff4fa3'); }
        p.px(cx, by - 6, '#7bf1ff'); p.px(cx - 1, by - 6, '#7bf1ff'); p.px(cx, by - 7, '#7bf1ff'); break;
      case 'straw':
        p.rect(cx - 5, by, 11, 1, '#e8b85a'); p.rect(cx - 3, by - 3, 7, 3, '#f5d27a'); p.rect(cx - 3, by - 1, 7, 1, '#d1453b'); p.px(cx - 2, by - 3, '#fff0b8'); break;
      case 'snorkel':
        p.rect(cx - 4, by - 1, 9, 3, '#3ad1ff'); p.rect(cx - 3, by, 3, 1, '#d8fbff'); p.rect(cx + 1, by, 3, 1, '#d8fbff');
        p.rect(cx + 4, by - 6, 1, 6, '#ff9a2a'); p.px(cx + 3, by - 6, '#ff9a2a'); break;
      case 'sailor':
        p.rect(cx - 4, by - 1, 9, 2, '#ffffff'); p.rect(cx - 3, by - 3, 7, 2, '#ffffff'); p.rect(cx - 4, by, 9, 1, '#2a5bd7'); p.px(cx, by - 2, '#2a5bd7'); break;
      case 'pirate':
        p.rect(cx - 5, by - 1, 11, 2, '#1d1d2a'); p.rect(cx - 3, by - 4, 7, 3, '#1d1d2a'); p.rect(cx - 5, by, 11, 1, '#e0b44a');
        p.px(cx, by - 3, '#ffffff'); p.px(cx - 1, by - 2, '#ffffff'); p.px(cx + 1, by - 2, '#ffffff'); break;
      case 'chef':
        p.rect(cx - 3, by - 1, 7, 2, '#ffffff'); p.disc(cx - 2, by - 4, 2.2, '#ffffff'); p.disc(cx + 2, by - 4, 2.2, '#ffffff'); p.disc(cx, by - 5, 2.4, '#ffffff');
        p.rect(cx - 3, by, 7, 1, '#d9dde8'); break;
      case 'viking':
        p.ellipse(cx + 0.5, by - 1, 4, 3, '#9aa4b8', (x, y) => (y >= by ? '#6a7288' : (x < cx - 1 ? '#c8d0e0' : '#9aa4b8')));
        p.rect(cx - 4, by, 9, 1, '#c98a3a'); p.line(cx - 4, by - 2, cx - 6, by - 5, '#f3ead2'); p.line(cx + 5, by - 2, cx + 7, by - 5, '#f3ead2'); break;
      case 'tophat':
        p.rect(cx - 5, by, 11, 1, '#24202e'); p.rect(cx - 3, by - 6, 7, 6, '#24202e'); p.rect(cx - 3, by - 2, 7, 1, '#d1453b'); p.px(cx - 2, by - 5, '#4a4458'); break;
      case 'crown':
        p.rect(cx - 4, by - 2, 9, 3, '#ffd23f'); p.px(cx - 4, by - 3, '#ffd23f'); p.px(cx, by - 4, '#ffd23f'); p.px(cx, by - 3, '#ffd23f'); p.px(cx + 4, by - 3, '#ffd23f');
        p.px(cx - 2, by - 1, '#ff3d6a'); p.px(cx + 2, by - 1, '#3dd6ff'); p.px(cx, by - 1, '#3dff8a'); p.rect(cx - 4, by, 9, 1, '#c98a00'); break;
      default: break;
    }
  },

  // ---- crab / lobster body (no front claw: that one aims and is drawn live) ----
  // 24 x 27, feet at (12, 24)
  unitSprite(species, style, hat, frame, blink, hurt) {
    const key = ['u', species, style.body, hat, frame, blink ? 1 : 0, hurt ? 1 : 0].join('|');
    return this.get(key, () => {
      const p = new PixelCanvas(24, 27); p.oy = 3;
      const B = hurt ? '#ffffff' : style.body, D = hurt ? '#ffd0d0' : style.dark, L = hurt ? '#ffffff' : style.light;
      const leg = D;
      const lf = frame === 1 ? 1 : 0, rf = frame === 2 ? 1 : 0;
      if (species === 'crab') {
        // legs
        p.line(7, 16, 5, 18, leg); p.line(5, 18, 5, 21 - lf, leg);
        p.line(8, 17, 7, 19, leg); p.line(7, 19, 8, 21 - rf, leg);
        p.line(17, 16, 19, 18, leg); p.line(19, 18, 19, 21 - rf, leg);
        p.line(16, 17, 17, 19, leg); p.line(17, 19, 16, 21 - lf, leg);
        // back claw
        p.disc(5, 13, 1.8, D); p.px(4, 11, D); p.px(6, 11, D);
        // shell
        p.ellipse(12, 15, 6.6, 3.8, B, (x, y, dx, dy) => (dy > 0.35 ? D : (dx < -0.2 && dy < -0.2 ? L : B)));
        p.px(10, 13, L); p.px(14, 14, D); p.px(12, 13, B);
        // eye stalks + eyes
        p.line(10, 12, 10, 9, D); p.line(14, 12, 14, 9, D);
        if (blink) { p.rect(9, 8, 3, 1, OUTLINE); p.rect(13, 8, 3, 1, OUTLINE); }
        else { p.rect(9, 7, 2, 2, '#ffffff'); p.rect(13, 7, 2, 2, '#ffffff'); p.px(10, 8, '#141018'); p.px(14, 8, '#141018'); }
        this.hat(p, hat, 12, 6);
      } else {
        // lobster: tail to the left, long antennae
        p.line(9, 17, 8, 21 - lf, leg); p.line(11, 17, 11, 21 - rf, leg); p.line(14, 17, 15, 21 - lf, leg); p.line(16, 17, 17, 21 - rf, leg);
        p.ellipse(7, 15.5, 2.6, 2.4, D); p.ellipse(4, 16, 2, 2, B); p.ellipse(1.8, 16.5, 1.4, 2.4, L); // tail
        p.ellipse(13, 14.5, 5.4, 3.6, B, (x, y, dx, dy) => (dy > 0.4 ? D : (dx < -0.2 && dy < -0.3 ? L : B)));
        p.px(9, 13, L); p.px(12, 15, D); p.px(14, 15, D);
        p.line(15, 11, 12, 6, D); p.line(12, 6, 5, 4, D); p.line(17, 11, 18, 5, D); p.line(18, 5, 21, 2, D); // antennae
        p.line(14, 12, 14, 10, D); p.line(16, 12, 16, 10, D);
        if (blink) { p.rect(13, 9, 2, 1, OUTLINE); p.rect(16, 9, 2, 1, OUTLINE); }
        else { p.rect(13, 8, 2, 2, '#ffe14d'); p.rect(16, 8, 2, 2, '#ffe14d'); p.px(14, 9, '#141018'); p.px(17, 9, '#141018'); }
        this.hat(p, hat, 15, 7);
      }
      return p.outline(OUTLINE).canvas();
    });
  },

  claw(style) {
    return this.get('claw|' + style.body, () => {
      const p = new PixelCanvas(12, 9); // pivot at (1, 4), points right
      p.rect(0, 3, 5, 3, style.dark); p.rect(1, 4, 4, 1, style.body);
      p.ellipse(7.5, 4.5, 3.2, 3, style.body, (x, y, dx, dy) => (dy > 0.3 ? style.dark : style.body));
      p.px(10, 2, style.body); p.px(11, 2, style.body); p.px(10, 6, style.body); p.px(11, 6, style.dark); p.px(10, 4, 0); p.px(11, 4, 0);
      p.buf[4 * 12 + 10] = 0; p.buf[4 * 12 + 11] = 0;
      return p.outline(OUTLINE).canvas();
    });
  },

  grave(style) {
    return this.get('grave|' + style.body, () => {
      const p = new PixelCanvas(14, 14);
      p.ellipse(7, 9, 5.5, 4.5, '#f4eadc', (x, y, dx, dy) => (dy > 0.3 ? '#cfc2b0' : '#f4eadc'));
      for (let i = -2; i <= 2; i++) p.line(7, 12, 7 + i * 2, 5 + Math.abs(i), '#d8c8b2');
      p.rect(2, 12, 11, 2, style.dark);
      return p.outline(OUTLINE).canvas();
    });
  },

  crate(kind) {
    return this.get('crate|' + kind, () => {
      const p = new PixelCanvas(14, 14);
      if (kind === 'health') {
        p.rect(1, 2, 12, 11, '#ffffff'); p.rect(1, 11, 12, 2, '#d4dbe8'); p.rect(6, 4, 2, 7, '#ff3d5a'); p.rect(3, 6, 8, 2, '#ff3d5a');
      } else {
        p.rect(1, 2, 12, 11, '#c98a4a'); p.rect(1, 2, 12, 1, '#e8b070'); p.rect(1, 12, 12, 1, '#8a5a2a');
        p.line(2, 3, 11, 11, '#8a5a2a'); p.line(11, 3, 2, 11, '#8a5a2a'); p.rect(5, 6, 4, 3, '#ffd23f');
      }
      return p.outline(OUTLINE).canvas();
    });
  },

  // ---- weapon icons (16 x 16) ----
  icon(id) {
    return this.get('icon|' + id, () => {
      const p = new PixelCanvas(16, 16);
      switch (id) {
        case 'cannon': p.disc(7.5, 9, 5, '#3a3a4a', (x, y, dx, dy) => (dx < -0.2 && dy < -0.2 ? '#7a7a92' : '#3a3a4a')); p.px(5, 6, '#c8c8dc');
          p.line(11, 5, 13, 2, '#c98a3a'); p.px(14, 1, '#ffd23f'); p.px(13, 1, '#ff7a1a'); p.px(14, 2, '#ff7a1a'); break;
        case 'coconut': p.disc(8, 8.5, 5.5, '#7a4a2a', (x, y, dx, dy) => (dx < -0.3 && dy < -0.3 ? '#a8703e' : (dy > 0.5 ? '#5a3418' : '#7a4a2a')));
          p.px(6, 6, '#2a1a10'); p.px(9, 6, '#2a1a10'); p.px(7, 9, '#2a1a10'); p.line(9, 2, 12, 1, '#5bc24a'); break;
        case 'shrimp': for (let i = 0; i < 6; i++) { const a = 2.6 - i * 0.45; p.disc(8 + Math.cos(a) * 4.2, 8 + Math.sin(a) * 4.2, 2.2 - i * 0.18, i % 2 ? '#ff9a8a' : '#ff7a6a'); }
          p.px(3, 5, '#ffffff'); p.line(2, 4, 1, 1, '#ff7a6a'); p.line(13, 12, 14, 14, '#ff7a6a'); break;
        case 'clam': p.ellipse(8, 9, 6, 4.5, '#f2c9e8', (x, y, dx, dy) => (Math.abs(Math.round(dx * 3)) % 2 ? '#d89ad0' : '#f2c9e8'));
          p.rect(2, 9, 13, 1, '#a0609a'); p.disc(8, 9, 1.6, '#ffffff'); break;
        case 'mine': for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; p.line(8 + Math.cos(a) * 4, 8.5 + Math.sin(a) * 4, 8 + Math.cos(a) * 6.5, 8.5 + Math.sin(a) * 6.5, '#5a5a6a'); }
          p.disc(8, 8.5, 4.5, '#2e2e3e', (x, y, dx, dy) => (dx < -0.2 && dy < -0.2 ? '#5a5a72' : '#2e2e3e')); p.px(8, 8, '#ff3d3d'); p.px(9, 8, '#ff9a9a'); break;
        case 'bubble': p.disc(8, 8, 6, '#7fd6ff', (x, y, dx, dy) => (dx * dx + dy * dy > 0.6 ? '#3aa6ea' : '#bdeeff'));
          p.rect(5, 4, 2, 2, '#ffffff'); p.px(10, 11, '#ffffff'); break;
        case 'urchin': for (let i = 0; i < 12; i++) { const a = i / 12 * TAU; p.line(8, 8, 8 + Math.cos(a) * 7, 8 + Math.sin(a) * 7, '#5a2a8a'); }
          p.disc(8, 8, 4, '#8a4ac8', (x, y, dx, dy) => (dx < -0.2 && dy < -0.2 ? '#b88aea' : '#8a4ac8')); break;
        case 'jelly': p.ellipse(8, 6, 6, 4.5, '#ff8ad8', (x, y, dx, dy) => (dy > 0.2 ? '#d85ab8' : (dx < -0.3 ? '#ffd0f2' : '#ff8ad8')));
          for (let i = 0; i < 4; i++) { const x = 4 + i * 2.6; p.line(x, 9, x + (i % 2 ? 1 : -1), 14, '#ff8ad8'); }
          p.line(12, 9, 14, 12, '#ffe14d'); p.line(14, 12, 12, 13, '#ffe14d'); break;
        case 'gull': p.ellipse(8, 9, 4.5, 2.5, '#ffffff', (x, y, dx, dy) => (dy > 0.3 ? '#d4dbe8' : '#ffffff'));
          p.line(5, 8, 1, 4, '#ffffff'); p.line(4, 8, 2, 5, '#d4dbe8'); p.line(10, 8, 14, 3, '#ffffff'); p.line(11, 8, 13, 5, '#d4dbe8');
          p.px(12, 8, '#141018'); p.rect(13, 9, 2, 1, '#ffb02a'); break;
        case 'puffer': for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; p.line(8, 8.5, 8 + Math.cos(a) * 7, 8.5 + Math.sin(a) * 7, '#c8a020'); }
          p.disc(8, 8.5, 5, '#ffd23f', (x, y, dx, dy) => (dy > 0.3 ? '#fff0b0' : '#ffd23f')); p.rect(9, 6, 2, 2, '#ffffff'); p.px(10, 7, '#141018'); p.px(12, 10, '#ff6a6a'); break;
        default: break;
      }
      return p.outline(OUTLINE).canvas();
    });
  },
  iconURL(id) { return this.get('iconurl|' + id, () => this.icon(id).toDataURL()); },

  hatURL(id) {
    return this.get('haturl|' + id, () => {
      const c = this.unitSprite('crab', TEAM_STYLE[0], id, 0, false, false);
      return c.toDataURL();
    });
  },

  // ---- in-world projectile sprites ----
  shot(id) {
    return this.get('shot|' + id, () => {
      const p = new PixelCanvas(13, 13); const c = 6;
      switch (id) {
        case 'cannon': p.disc(c + 0.5, c + 0.5, 2.6, '#33334a'); p.px(c - 1, c - 1, '#9a9ab8'); break;
        case 'coconut': p.disc(c + 0.5, c + 0.5, 3, '#7a4a2a'); p.px(c - 1, c - 1, '#b07a48'); p.px(c + 1, c, '#2a1a10'); break;
        case 'pearl': p.disc(c + 0.5, c + 0.5, 1.6, '#fff4fb'); break;
        case 'clam': p.ellipse(c + 0.5, c + 0.5, 3.4, 2.4, '#f2c9e8'); p.rect(c - 2, c, 6, 1, '#a0609a'); break;
        case 'mine': p.disc(c + 0.5, c + 0.5, 3, '#2e2e3e'); p.px(c, c - 4, '#5a5a6a'); p.px(c, c + 4, '#5a5a6a'); p.px(c - 4, c, '#5a5a6a'); p.px(c + 4, c, '#5a5a6a'); break;
        case 'urchin': for (let i = 0; i < 8; i++) { const a = i / 8 * TAU; p.px(c + Math.round(Math.cos(a) * 4), c + Math.round(Math.sin(a) * 4), '#5a2a8a'); } p.disc(c + 0.5, c + 0.5, 2.5, '#8a4ac8'); break;
        case 'jelly': p.ellipse(c + 0.5, c, 3.5, 2.6, '#ff8ad8'); p.px(c - 2, c + 3, '#ff8ad8'); p.px(c, c + 3, '#ff8ad8'); p.px(c + 2, c + 3, '#ff8ad8'); p.px(c - 1, c - 1, '#ffe0f6'); break;
        case 'puffer': for (let i = 0; i < 10; i++) { const a = i / 10 * TAU; p.px(c + Math.round(Math.cos(a) * 5), c + Math.round(Math.sin(a) * 5), '#c8a020'); } p.disc(c + 0.5, c + 0.5, 4, '#ffd23f'); p.px(c + 2, c - 1, '#141018'); break;
        case 'egg': p.ellipse(c + 0.5, c + 0.5, 1.6, 2.2, '#ffffff'); break;
        default: p.disc(c + 0.5, c + 0.5, 2, '#ffffff');
      }
      return p.outline(OUTLINE).canvas();
    });
  },

  gull(frame) {
    return this.get('gullf|' + frame, () => {
      const p = new PixelCanvas(20, 12);
      p.ellipse(10, 7, 4.5, 2.2, '#ffffff', (x, y, dx, dy) => (dy > 0.3 ? '#d4dbe8' : '#ffffff'));
      if (frame === 0) { p.line(8, 6, 3, 1, '#ffffff'); p.line(12, 6, 17, 1, '#ffffff'); p.line(4, 2, 2, 1, '#6a7288'); p.line(16, 2, 18, 1, '#6a7288'); }
      else { p.line(8, 7, 3, 9, '#ffffff'); p.line(12, 7, 17, 9, '#ffffff'); }
      p.px(14, 6, '#141018'); p.rect(15, 7, 2, 1, '#ffb02a');
      return p.outline(OUTLINE).canvas();
    });
  },
};
