'use strict';
// ---------- destructible pixel terrain ----------
class Terrain {
  constructor(w, h, biomeId, seed) {
    this.w = w; this.h = h; this.biome = BIOMES[biomeId]; this.biomeId = biomeId; this.seed = seed;
    this.mask = new Uint8Array(w * h);
    this.canvas = document.createElement('canvas'); this.canvas.width = w; this.canvas.height = h;
    this.ctx = this.canvas.getContext('2d');
    this.img = this.ctx.createImageData(w, h);
    this.pix = new Uint32Array(this.img.data.buffer);
    this.dirty = null;
    this.waterY = h - 34;
    this.glow = []; // lava pixels that shimmer (volcano)
  }

  solid(x, y) {
    x |= 0; y |= 0;
    if (x < 0 || x >= this.w) return false;
    if (y < 0) return false;
    if (y >= this.h) return true;
    return this.mask[y * this.w + x] !== 0;
  }
  set(x, y, c) { x |= 0; y |= 0; if (x < 0 || y < 0 || x >= this.w || y >= this.h) return; const i = y * this.w + x; this.mask[i] = 1; this.pix[i] = typeof c === 'string' ? packHex(c) : c; }
  markDirty(x0, y0, x1, y1) {
    x0 = clamp(Math.floor(x0), 0, this.w); y0 = clamp(Math.floor(y0), 0, this.h); x1 = clamp(Math.ceil(x1), 0, this.w); y1 = clamp(Math.ceil(y1), 0, this.h);
    if (x1 <= x0 || y1 <= y0) return;
    const d = this.dirty;
    if (!d) this.dirty = [x0, y0, x1, y1];
    else { d[0] = Math.min(d[0], x0); d[1] = Math.min(d[1], y0); d[2] = Math.max(d[2], x1); d[3] = Math.max(d[3], y1); }
  }
  flush() {
    if (!this.dirty) return;
    const [x0, y0, x1, y1] = this.dirty;
    this.ctx.putImageData(this.img, 0, 0, x0, y0, x1 - x0, y1 - y0);
    this.dirty = null;
  }

  // ---------- generation ----------
  generate(opts) {
    opts = opts || {};
    const W = this.w, H = this.h, B = this.biome, R = makeRng(this.seed), N = makeNoise(this.seed * 7 + 3);
    const base = this.waterY;
    const id = this.biomeId;
    const amp = id === 'ice' ? 90 : id === 'volcano' ? 150 : 130;
    const surf = new Float32Array(W);
    // optional channel(s) of water splitting the land
    const gaps = [];
    const nGaps = opts.gaps != null ? opts.gaps : (R() < 0.45 ? 1 : 0);
    for (let g = 0; g < nGaps; g++) gaps.push({ x: W * R.range(0.4, 0.6), w: R.range(26, 46) });
    for (let x = 0; x < W; x++) {
      let h = 70 + N.fbm1(x / 120 + 3.3, 4) * amp + Math.sin(x / W * Math.PI) * 30;
      if (id === 'volcano') h += Math.exp(-Math.pow((x - W * 0.5) / (W * 0.13), 2)) * 70;
      let env = smoothstep(0, 70, x) * smoothstep(0, 70, W - x);
      for (const g of gaps) env *= smoothstep(g.w * 0.5, g.w * 0.5 + 40, Math.abs(x - g.x));
      surf[x] = base + 12 - h * env;
    }
    this.surf0 = surf;
    // fill: land below the surface, carved by caves; sea floor everywhere
    const caveK = id === 'coral' ? 0.635 : id === 'wreck' ? 0.65 : 0.67;
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        let s = y >= surf[x];
        if (s && y > surf[x] + 20 && y < base - 4) {
          const n = N.fbm2(x / 50, y / 30, 3);
          if (n > caveK) s = false;
        }
        if (y >= H - 6) s = true;
        if (s) this.mask[y * W + x] = 1;
      }
    }
    // floating ledges
    const nLedge = opts.ledges != null ? opts.ledges : R.int(1, 3);
    for (let i = 0; i < nLedge; i++) {
      const cx = R.range(W * 0.2, W * 0.8), cy = surf[cx | 0] - R.range(55, 90), rx = R.range(22, 40), ry = R.range(6, 10);
      if (cy < 30) continue;
      for (let y = Math.floor(cy - ry - 4); y < cy + ry + 6; y++) for (let x = Math.floor(cx - rx - 4); x < cx + rx + 4; x++) {
        const dx = (x - cx) / rx, dy = (y - cy) / (y < cy ? ry * 0.6 : ry * 1.4);
        const e = dx * dx + dy * dy + (N.n2(x / 6, y / 6) - 0.5) * 0.5;
        if (e < 1 && x >= 0 && x < W && y >= 0) this.mask[y * W + x] = 1;
      }
    }
    // remove tiny floating specks
    this.cleanSpecks();
    this.paint(N, R);
    this.spawnCache = null;
    return this;
  }

  cleanSpecks() {
    const W = this.w, H = this.h, seen = new Uint8Array(W * H), stack = [];
    for (let i = 0; i < W * H; i++) {
      if (!this.mask[i] || seen[i]) continue;
      const comp = []; stack.push(i); seen[i] = 1;
      while (stack.length) {
        const j = stack.pop(); comp.push(j);
        const x = j % W, y = (j / W) | 0;
        if (x > 0 && this.mask[j - 1] && !seen[j - 1]) { seen[j - 1] = 1; stack.push(j - 1); }
        if (x < W - 1 && this.mask[j + 1] && !seen[j + 1]) { seen[j + 1] = 1; stack.push(j + 1); }
        if (y > 0 && this.mask[j - W] && !seen[j - W]) { seen[j - W] = 1; stack.push(j - W); }
        if (y < H - 1 && this.mask[j + W] && !seen[j + W]) { seen[j + W] = 1; stack.push(j + W); }
      }
      if (comp.length < 60) for (const j of comp) this.mask[j] = 0;
    }
  }

  paint(N, R) {
    const W = this.w, H = this.h, B = this.biome;
    const top = B.top.map(packHex), edge = packHex(B.edge), layers = B.layers.map(packHex), deep = packHex(B.deep), speck = B.speck.map(packHex);
    for (let x = 0; x < W; x++) {
      let depth = 0;
      for (let y = 0; y < H; y++) {
        const i = y * W + x;
        if (!this.mask[i]) { depth = 0; this.pix[i] = 0; continue; }
        let c;
        const wob = N.n2(x / 9, y / 5) * 3;
        if (depth < 2 + wob * 0.6) c = top[(x * 7 + y * 3 + (N.n2(x / 3, y) * 3 | 0)) % 2 ? 0 : 1];
        else if (depth < 4 + wob * 0.6) c = top[2];
        else if (depth < 6 + wob) c = edge;
        else {
          const band = Math.floor((y + N.n2(x / 30, y / 30) * 14 + N.n1(x / 11) * 4) / 7);
          c = depth > 60 ? deep : layers[((band % layers.length) + layers.length) % layers.length];
          const r = R();
          if (r < 0.035) c = speck[0]; else if (r < 0.07) c = speck[1]; else if (r < 0.074) c = speck[2];
          if (B.lava && N.fbm2(x / 20, y / 8, 2) > 0.7 && depth > 10) { c = (x + y) % 3 ? packHex('#ff6a1a') : packHex('#ffb03a'); this.glow.push(i); }
        }
        // underside gets darker
        if (y < H - 1 && !this.mask[i + W]) c = shadePacked(c, 0.62);
        this.pix[i] = c;
        depth++;
      }
    }
    // grass/snow tufts poking up from the top
    for (let x = 1; x < W - 1; x++) {
      for (let y = 1; y < this.waterY; y++) {
        const i = y * W + x;
        if (this.mask[i] && !this.mask[i - W]) {
          if (R() < 0.33) { const hgt = R.int(1, 2); for (let k = 1; k <= hgt; k++) this.set(x, y - k, top[k === hgt ? 1 : 0]); }
          break;
        }
      }
    }
    this.markDirty(0, 0, W, H);
  }

  // topmost open standing spots (x -> y of feet) usable for spawning
  surfaceY(x) {
    x |= 0;
    for (let y = 0; y < this.h; y++) if (this.solid(x, y)) return y - 1;
    return this.h;
  }

  findSpawns(count, side, used) {
    const W = this.w, spots = [];
    const x0 = side === 0 ? 30 : side === 1 ? W * 0.55 : 30, x1 = side === 0 ? W * 0.45 : side === 1 ? W - 30 : W - 30;
    const cand = [];
    for (let x = x0; x < x1; x += 3) {
      const y = this.surfaceY(x);
      if (y > this.waterY - 18 || y < 20) continue;
      // fairly level ground
      const yl = this.surfaceY(x - 5), yr = this.surfaceY(x + 5);
      if (Math.abs(yl - y) > 5 || Math.abs(yr - y) > 5) continue;
      cand.push({ x, y });
    }
    const R = makeRng(this.seed + side * 31 + count);
    for (let i = 0; i < count; i++) {
      let best = null, bestD = -1;
      for (let k = 0; k < 40 && cand.length; k++) {
        const c = cand[Math.floor(R() * cand.length)];
        let d = 1e9;
        for (const s of spots.concat(used || [])) d = Math.min(d, Math.abs(s.x - c.x));
        if (d > bestD) { bestD = d; best = c; }
      }
      if (!best) best = { x: x0 + (x1 - x0) * (i + 0.5) / count, y: 20 };
      spots.push({ x: best.x, y: best.y });
    }
    return spots;
  }

  // ---------- decorations (become solid, destructible pixels) ----------
  decorate(avoid) {
    const R = makeRng(this.seed * 13 + 5), B = this.biome, W = this.w;
    const n = Math.round(W / 90);
    const placed = [];
    for (let k = 0; k < n * 3 && placed.length < n; k++) {
      const x = Math.round(R.range(40, W - 40));
      if (avoid.some((a) => Math.abs(a.x - x) < 22)) continue;
      if (placed.some((p) => Math.abs(p - x) < 46)) continue;
      const y = this.surfaceY(x) + 1;
      if (y > this.waterY - 8 || y < 70) continue;
      const kind = R.pick(B.decor);
      this.stamp(kind, x, y, R);
      placed.push(x);
    }
    this.markDirty(0, 0, W, this.h);
  }

  stamp(kind, x, y, R) {
    const S = (px, py, c) => this.set(px, py, c);
    const disc = (cx, cy, r, fn) => { for (let j = -Math.ceil(r); j <= r; j++) for (let i = -Math.ceil(r); i <= r; i++) if (i * i + j * j <= r * r) S(cx + i, cy + j, fn(i, j)); };
    const line = (x0, y0, x1, y1, w, c) => { const n = Math.ceil(Math.hypot(x1 - x0, y1 - y0)); for (let s = 0; s <= n; s++) { const t = s / Math.max(1, n); for (let k = 0; k < w; k++) S(Math.round(lerp(x0, x1, t)) + k - (w >> 1), Math.round(lerp(y0, y1, t)), typeof c === 'function' ? c(t, k) : c); } };
    switch (kind) {
      case 'palm': {
        const h = R.int(30, 44), lean = R.range(-10, 10);
        let tx = x, ty = y;
        for (let i = 0; i < h; i++) {
          const t = i / h; tx = x + lean * t * t; ty = y - i;
          const c = (i >> 1) % 2 ? '#a8703e' : '#8a5a2e';
          S(tx - 1, ty, c); S(tx, ty, c); S(tx + 1, ty, i % 4 === 0 ? '#c98a4a' : c);
        }
        const fronds = [[-1, -0.25], [-0.6, -0.9], [0.6, -0.9], [1, -0.25], [-0.85, 0.3], [0.85, 0.3]];
        for (const [dx, dy] of fronds) {
          for (let s = 0; s < 18; s++) {
            const fx = tx + dx * s, fy = ty + dy * s * 0.6 + (s * s) * 0.035;
            S(fx, fy, '#3f9a3a'); S(fx, fy - 1, '#5bc24a'); if (s % 3 === 1) S(fx, fy + 1, '#2f7a2e');
          }
        }
        disc(Math.round(tx) - 2, Math.round(ty) + 2, 1.6, () => '#6a3a1a'); disc(Math.round(tx) + 2, Math.round(ty) + 2, 1.6, () => '#7a4a2a');
        break;
      }
      case 'castle': {
        const c1 = '#f5dc9c', c2 = '#e3b86c', c3 = '#c99a55';
        for (let j = 0; j < 12; j++) for (let i = -12; i <= 12; i++) S(x + i, y - j, (i + j) % 5 === 0 ? c2 : c1);
        for (const tx of [-12, 8]) for (let j = 12; j < 24; j++) for (let i = 0; i < 6; i++) S(x + tx + i, y - j, i === 0 ? c2 : c1);
        for (let j = 12; j < 30; j++) for (let i = -3; i <= 3; i++) S(x + i, y - j, i === -3 ? c2 : c1);
        for (const tx of [-12, -8, 8, 12]) for (let i = 0; i < 2; i++) S(x + tx + i, y - 24, c1);
        for (let i = -3; i <= 3; i += 2) S(x + i, y - 30, c1);
        for (let j = 0; j < 6; j++) for (let i = -2; i <= 2; i++) { const k = (y - j) * this.w + x + i; this.mask[k] = 0; this.pix[k] = 0; }
        for (let i = 0; i < 5; i++) S(x, y - 31 - i, '#8a5a2e');
        for (let j = 0; j < 3; j++) for (let i = 1; i <= 4 - j; i++) S(x + i, y - 35 + j, '#ff4d5a');
        void c3; break;
      }
      case 'shell': {
        for (let j = 0; j < 6; j++) for (let i = -6 + j; i <= 6 - j; i++) S(x + i, y - j, (i + 20) % 3 === 0 ? '#e88aa0' : '#ffd0dc');
        break;
      }
      case 'starfish': {
        for (let a = 0; a < 5; a++) { const an = -Math.PI / 2 + a * TAU / 5; line(x, y - 5, x + Math.cos(an) * 6, y - 5 + Math.sin(an) * 6, 2, '#ff8a3d'); }
        S(x, y - 5, '#ffd23f'); break;
      }
      case 'rock': {
        const r = R.range(5, 9), col = this.biome.deep;
        disc(x, y - r * 0.5, r, (i, j) => (j < -r * 0.3 && i < 0 ? mixHex(col, '#ffffff', 0.25) : (j > r * 0.2 ? mixHex(col, '#000000', 0.25) : col)));
        break;
      }
      case 'coral': {
        const cols = ['#ff5a8a', '#ff9a3d', '#b86aff', '#ffd23f'], col = R.pick(cols);
        const branch = (bx, by, a, len, w, d) => {
          const ex = bx + Math.cos(a) * len, ey = by + Math.sin(a) * len;
          line(bx, by, ex, ey, w, (t, k) => (k === 0 ? mixHex(col, '#ffffff', 0.35) : col));
          if (d > 0) { branch(ex, ey, a - R.range(0.3, 0.7), len * 0.72, Math.max(1, w - 1), d - 1); branch(ex, ey, a + R.range(0.3, 0.7), len * 0.72, Math.max(1, w - 1), d - 1); }
          else disc(Math.round(ex), Math.round(ey), 1.2, () => mixHex(col, '#ffffff', 0.5));
        };
        branch(x, y, -Math.PI / 2 + R.range(-0.2, 0.2), R.range(9, 13), 3, 3);
        break;
      }
      case 'anemone': {
        for (let j = 0; j < 6; j++) for (let i = -4; i <= 4; i++) S(x + i, y - j, '#2ec4a0');
        for (let k = -4; k <= 4; k += 2) for (let j = 0; j < 7; j++) S(x + k + Math.round(Math.sin(j / 2 + k) * 1), y - 6 - j, j > 4 ? '#ffd0f2' : '#ff6ad0');
        break;
      }
      case 'wreck': {
        const w = 34, h = 16, dir = R() < 0.5 ? 1 : -1;
        for (let i = -w; i <= w; i++) {
          const t = i / w, depth = Math.round(h * Math.sqrt(Math.max(0, 1 - t * t)));
          for (let j = 0; j < depth; j++) {
            const yy = y - h + j + Math.round(t * dir * 6);
            const plank = Math.floor(j / 3) % 2;
            if (j < 3 || j > depth - 3 || i % 9 === 0) S(x + i, yy, plank ? '#7a4a2a' : '#5a3418');
          }
        }
        for (let j = 0; j < 30; j++) { S(x + dir * 4, y - h - j, '#5a3418'); S(x + dir * 5, y - h - j, '#7a4a2a'); }
        for (let j = 0; j < 12; j++) for (let i = 0; i < 12 - j; i++) if ((i + j) % 4) S(x + dir * (7 + i), y - h - 28 + j, '#d8cbb0');
        break;
      }
      case 'mast': {
        for (let j = 0; j < 36; j++) { S(x, y - j, '#5a3418'); S(x + 1, y - j, '#7a4a2a'); }
        for (let i = -9; i <= 10; i++) S(x + i, y - 28, '#5a3418');
        for (let j = 0; j < 14; j++) for (let i = -8 + (j >> 2); i <= 9 - (j >> 1); i++) if ((i * 3 + j * 5) % 7) S(x + i, y - 27 + j, '#e8dcc0');
        break;
      }
      case 'barrel': {
        for (let j = 0; j < 12; j++) for (let i = -5; i <= 5; i++) { const ww = j === 0 || j === 11 ? 4 : 5; if (Math.abs(i) <= ww) S(x + i, y - j, j === 2 || j === 9 ? '#4a4a5a' : (i < -2 ? '#9a6a3a' : '#7a4a2a')); }
        break;
      }
      case 'obsidian': {
        const h = R.int(14, 24);
        for (let j = 0; j < h; j++) { const w = Math.round((1 - j / h) * 5); for (let i = -w; i <= w; i++) S(x + i, y - j, i === -w ? '#6a4a8a' : (i === w ? '#1a1020' : '#2e1f3a')); }
        break;
      }
      case 'skull': {
        disc(x, y - 6, 5, (i, j) => (j > 2 ? '#c8bca8' : '#e8dcc8'));
        for (const ex of [-2, 2]) for (let j = -7; j <= -6; j++) { const k = (y + j) * this.w + x + ex; this.mask[k] = 0; this.pix[k] = 0; }
        break;
      }
      case 'spike': {
        const h = R.int(14, 26), lean = R.range(-0.25, 0.25);
        for (let j = 0; j < h; j++) { const w = Math.round((1 - j / h) * 4); const cx = x + Math.round(lean * j); for (let i = -w; i <= w; i++) S(cx + i, y - j, i < 0 ? '#e6f8ff' : (i === 0 ? '#ffffff' : '#8ec6ea')); }
        break;
      }
      case 'snowman': {
        disc(x, y - 6, 6, (i, j) => (i > 2 ? '#cfe4f5' : '#ffffff'));
        disc(x, y - 15, 4, (i, j) => (i > 1 ? '#cfe4f5' : '#ffffff'));
        S(x - 1, y - 16, '#141018'); S(x + 1, y - 16, '#141018'); S(x + 2, y - 15, '#ff8a2a'); S(x + 3, y - 15, '#ff8a2a');
        for (let i = -3; i <= 3; i++) S(x + i, y - 19, '#24202e'); for (let j = 20; j < 24; j++) for (let i = -2; i <= 2; i++) S(x + i, y - j, '#24202e');
        break;
      }
      case 'igloo': {
        for (let j = 0; j < 12; j++) for (let i = -13; i <= 13; i++) { if (i * i / 169 + j * j / 144 <= 1) S(x + i, y - j, (j % 4 === 0 || (i + (j >> 2) * 3) % 7 === 0) ? '#b4e0f7' : '#ffffff'); }
        for (let j = 0; j < 6; j++) for (let i = -3; i <= 3; i++) { const k = (y - j) * this.w + x + i; this.mask[k] = 0; this.pix[k] = 0; }
        break;
      }
      default: break;
    }
  }

  // ---------- destruction ----------
  carve(cx, cy, r, scorch) {
    const W = this.w, r2 = r * r, sr = r + 3, sr2 = sr * sr;
    const x0 = Math.max(0, Math.floor(cx - sr)), x1 = Math.min(W - 1, Math.ceil(cx + sr));
    const y0 = Math.max(0, Math.floor(cy - sr)), y1 = Math.min(this.h - 7, Math.ceil(cy + sr));
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) {
      const d2 = (x - cx) * (x - cx) + (y - cy) * (y - cy), i = y * W + x;
      if (d2 <= r2) { this.mask[i] = 0; this.pix[i] = 0; }
      else if (scorch !== false && d2 <= sr2 && this.mask[i]) {
        const k = 0.55 + 0.25 * (Math.sqrt(d2) - r) / 3 + ((x * 13 + y * 7) % 5) * 0.02;
        this.pix[i] = shadePacked(this.pix[i], Math.min(0.95, k));
      }
    }
    this.markDirty(x0, y0, x1 + 1, y1 + 1);
  }

  // samples the colors of solid pixels around a point (for debris)
  sample(cx, cy, r, n) {
    const out = [];
    for (let k = 0; k < n * 4 && out.length < n; k++) {
      const x = Math.round(cx + rnd(-r, r)), y = Math.round(cy + rnd(-r, r));
      if (x >= 0 && y >= 0 && x < this.w && y < this.h && this.mask[y * this.w + x]) out.push(packedToCss(this.pix[y * this.w + x]));
    }
    return out.length ? out : [this.biome.layers[0]];
  }

  // surface normal from open pixels around (x,y)
  normal(x, y) {
    let nx = 0, ny = 0;
    for (let j = -4; j <= 4; j++) for (let i = -4; i <= 4; i++) {
      if (i * i + j * j > 16) continue;
      if (!this.solid(x + i, y + j)) { nx += i; ny += j; }
    }
    const l = Math.hypot(nx, ny);
    return l < 0.001 ? { x: 0, y: -1 } : { x: nx / l, y: ny / l };
  }

  shimmer(t) { // lava veins flicker
    if (!this.glow.length) return;
    const W = this.w, a = packHex('#ff6a1a'), b = packHex('#ffb03a'), c = packHex('#ffe07a');
    const n = Math.min(160, this.glow.length);
    for (let k = 0; k < n; k++) {
      const i = this.glow[(Math.random() * this.glow.length) | 0];
      if (!this.mask[i]) continue;
      const r = Math.random(); this.pix[i] = r < 0.45 ? a : r < 0.9 ? b : c;
      const x = i % W, y = (i / W) | 0; this.markDirty(x, y, x + 1, y + 1);
    }
  }
}
