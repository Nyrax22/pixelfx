'use strict';
// ---------- everything you see is drawn here with canvas paths: no image files ----------
const THEMES = {
  house: {
    wallTop: '#4a3357', wallTop2: '#5b4069', wallFace: '#c59a72', wallFace2: '#a77d58', base: '#6b4a34',
    floorA: '#8c5d3c', floorB: '#7d5236', seam: '#5e3c26', rug: '#b23a48', rug2: '#8e2b39', rugTrim: '#f2c46b',
    table: 'wood',
  },
  museum: {
    wallTop: '#343a52', wallTop2: '#414863', wallFace: '#e4dccb', wallFace2: '#c4baa4', base: '#8a7f68',
    floorA: '#ece6d8', floorB: '#d3cbb9', seam: '#b9b09c', rug: '#9b1e33', rug2: '#7c1528', rugTrim: '#e8c770',
    table: 'case',
  },
  bank: {
    wallTop: '#1e3b3a', wallTop2: '#264a48', wallFace: '#5f8d7e', wallFace2: '#4a7365', base: '#2b4a40',
    floorA: '#d8c69c', floorB: '#cbb68a', seam: '#b29c6e', rug: '#26406b', rug2: '#1c3155', rugTrim: '#e6c35c',
    table: 'desk',
  },
};

const Art = {
  ellipse(c, x, y, rx, ry, rot) { c.beginPath(); c.ellipse(x, y, Math.max(0.1, rx), Math.max(0.1, ry), rot || 0, 0, TAU); },
  circle(c, x, y, r) { c.beginPath(); c.arc(x, y, Math.max(0.1, r), 0, TAU); },
  rr(c, x, y, w, h, r) {
    c.beginPath();
    c.moveTo(x + r, y); c.arcTo(x + w, y, x + w, y + h, r); c.arcTo(x + w, y + h, x, y + h, r);
    c.arcTo(x, y + h, x, y, r); c.arcTo(x, y, x + w, y, r); c.closePath();
  },

  // ===================== static background =====================
  buildBackground(world) {
    const S = Math.min(2, (window.devicePixelRatio || 1) > 1 ? 2 : 1.5);
    const cv = document.createElement('canvas');
    cv.width = Math.ceil(world.w * TILE * S); cv.height = Math.ceil(world.h * TILE * S);
    const c = cv.getContext('2d');
    c.scale(S, S);
    const th = THEMES[world.def.theme] || THEMES.house;
    const rnd = makeRng(world.w * 131 + world.h * 7 + (world.def.seed || 1));
    const W = world.w, H = world.h;
    c.fillStyle = '#0c0a18'; c.fillRect(0, 0, W * TILE, H * TILE);
    // pass 1: floors (everything walkable or with something standing on it)
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const ch = world.tile(x, y);
      if (ch === ' ' || ch === '#') continue;
      let f = ch;
      if (!FLOORS.includes(f)) f = this.floorUnder(world, x, y);
      this.floor(c, world, th, f, x, y, rnd);
    }
    // pass 2: hedges (outdoor walls) as soft clumps
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) if (world.tile(x, y) === '%') this.hedge(c, world, x, y, rnd);
    // pass 3: furniture, plants, safes' floor shadow, lamps
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const ch = world.tile(x, y), px = x * TILE, py = y * TILE;
      if (ch === 'T') this.furniture(c, th, world, x, y, rnd);
      else if (ch === 'B') this.plant(c, px + 16, py + 16, world.isOutdoor(x, y) || this.floorUnder(world, x, y) === '"', rnd);
    }
    for (const l of world.lamps) this.lampFixture(c, l.x, l.y, world.isOutdoor(Math.floor(l.x / TILE), Math.floor(l.y / TILE)));
    for (const k in world.vents) for (const v of world.vents[k]) this.vent(c, v.x, v.y);
    // pass 4: walls with a 3/4 face and a shadow onto the floor below
    for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
      const ch = world.tile(x, y);
      if (ch === '#') this.wall(c, world, th, x, y, rnd);
      else if (ch === '=') this.glass(c, world, x, y);
      else if (ch === ' ') { c.fillStyle = '#0c0a18'; c.fillRect(x * TILE, y * TILE, TILE, TILE); }
    }
    return cv;
  },
  floorUnder(world, x, y) {
    for (const [dx, dy] of [[0, 1], [0, -1], [1, 0], [-1, 0]]) { const c = world.tile(x + dx, y + dy); if (FLOORS.includes(c)) return c; }
    return '.';
  },
  floor(c, world, th, f, x, y, rnd) {
    const px = x * TILE, py = y * TILE, T = TILE;
    const theme = world.def.theme;
    if (f === '"') {
      c.fillStyle = (x + y) % 2 ? '#2c5e3c' : '#2f6440'; c.fillRect(px, py, T, T);
      for (let i = 0; i < 7; i++) {
        c.strokeStyle = rnd() < 0.5 ? '#3d7a4c' : '#244f33'; c.lineWidth = 1.5;
        const bx = px + rnd() * T, by = py + rnd() * T;
        c.beginPath(); c.moveTo(bx, by); c.lineTo(bx + (rnd() - 0.5) * 3, by - 4); c.stroke();
      }
      if (rnd() < 0.08) { c.fillStyle = rnd() < 0.5 ? '#f3d36b' : '#f0f0ff'; this.circle(c, px + 6 + rnd() * 20, py + 6 + rnd() * 20, 1.6); c.fill(); }
      return;
    }
    if (f === '_') {
      c.fillStyle = '#4c5161'; c.fillRect(px, py, T, T);
      c.strokeStyle = '#3b3f4d'; c.lineWidth = 1; c.strokeRect(px + 0.5, py + 0.5, T - 1, T - 1);
      c.fillStyle = 'rgba(255,255,255,.04)'; c.fillRect(px + 2, py + 2, T / 2 - 3, T / 2 - 3);
      return;
    }
    if (f === ',') {
      c.fillStyle = th.rug; c.fillRect(px, py, T, T);
      const isR = (dx, dy) => { const ch = world.tile(x + dx, y + dy); return ch === ',' || (!FLOORS.includes(ch) && ch !== '#' && ch !== ' ' && ch !== '%' && this.floorUnder(world, x + dx, y + dy) === ','); };
      c.fillStyle = th.rug2;
      if ((x + y) % 2 === 0) { c.save(); c.translate(px + 16, py + 16); c.rotate(Math.PI / 4); c.fillRect(-6, -6, 12, 12); c.restore(); }
      c.fillStyle = th.rugTrim;
      c.globalAlpha = 0.55;
      if ((x + y) % 2 === 0) { this.circle(c, px + 16, py + 16, 2); c.fill(); }
      c.globalAlpha = 1;
      c.fillStyle = th.rugTrim;
      if (!isR(0, -1)) c.fillRect(px, py + 2, T, 2.5);
      if (!isR(0, 1)) c.fillRect(px, py + T - 4.5, T, 2.5);
      if (!isR(-1, 0)) c.fillRect(px + 2, py, 2.5, T);
      if (!isR(1, 0)) c.fillRect(px + T - 4.5, py, 2.5, T);
      return;
    }
    // '.' indoor floor by theme
    if (theme === 'house') {
      for (let i = 0; i < 4; i++) {
        c.fillStyle = (i + y * 4) % 3 === 0 ? th.floorB : (i % 2 ? th.floorA : '#86583a');
        c.fillRect(px, py + i * 8, T, 8);
        c.fillStyle = th.seam; c.fillRect(px, py + i * 8 + 7, T, 1);
        const off = ((i + y * 4) * 13 + x * 32) % 48;
        if (off < 32) c.fillRect(px + off, py + i * 8, 1, 7);
      }
    } else if (theme === 'museum') {
      c.fillStyle = (x + y) % 2 ? th.floorA : th.floorB; c.fillRect(px, py, T, T);
      c.strokeStyle = 'rgba(120,110,90,.25)'; c.lineWidth = 1;
      c.beginPath(); let vx = px + rnd() * T, vy = py; c.moveTo(vx, vy);
      for (let k = 0; k < 4; k++) { vx += (rnd() - 0.5) * 14; vy += 8; c.lineTo(vx, vy); }
      c.stroke();
      c.fillStyle = 'rgba(0,0,0,.06)'; c.fillRect(px, py + T - 1, T, 1); c.fillRect(px + T - 1, py, 1, T);
    } else {
      c.fillStyle = th.floorA; c.fillRect(px, py, T, T);
      c.fillStyle = th.floorB; c.fillRect(px, py, T / 2, T / 2); c.fillRect(px + T / 2, py + T / 2, T / 2, T / 2);
      c.fillStyle = th.seam; c.fillRect(px, py, T, 1); c.fillRect(px, py, 1, T);
      c.fillStyle = 'rgba(255,255,255,.12)'; c.fillRect(px + 13, py + 13, 6, 6);
    }
  },
  wall(c, world, th, x, y, rnd) {
    const px = x * TILE, py = y * TILE, T = TILE;
    const below = world.tile(x, y + 1);
    const faceH = below !== '#' && below !== ' ' ? 12 : 0;
    c.fillStyle = th.wallTop; c.fillRect(px, py, T, T - faceH);
    c.fillStyle = th.wallTop2;
    if ((x * 3 + y * 5) % 4 === 0) c.fillRect(px + 4, py + 5, 10, 5);
    if ((x * 7 + y) % 5 === 0) c.fillRect(px + 16, py + 15, 12, 4);
    // rim light where the wall top meets open floor
    c.fillStyle = 'rgba(255,255,255,.14)';
    if (world.tile(x, y - 1) !== '#') c.fillRect(px, py, T, 2);
    if (world.tile(x - 1, y) !== '#' && world.tile(x - 1, y) !== ' ') c.fillRect(px, py, 2, T - faceH);
    if (world.tile(x + 1, y) !== '#' && world.tile(x + 1, y) !== ' ') { c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(px + T - 2, py, 2, T - faceH); }
    if (faceH) {
      const g = c.createLinearGradient(0, py + T - faceH, 0, py + T);
      g.addColorStop(0, th.wallFace); g.addColorStop(1, th.wallFace2);
      c.fillStyle = g; c.fillRect(px, py + T - faceH, T, faceH);
      c.fillStyle = th.base; c.fillRect(px, py + T - 3, T, 3);
      c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(px, py + T - faceH, T, 1.5);
      // shadow cast on the floor below
      if (below !== '=' && below !== '%') {
        const sg = c.createLinearGradient(0, py + T, 0, py + T + 9);
        sg.addColorStop(0, 'rgba(0,0,0,.35)'); sg.addColorStop(1, 'rgba(0,0,0,0)');
        c.fillStyle = sg; c.fillRect(px, py + T, T, 9);
      }
      if (world.def.theme === 'house' && (x + y) % 3 === 0) { // little picture frames
        c.fillStyle = '#3a2a1e'; c.fillRect(px + 10, py + T - faceH + 2, 12, 6);
        c.fillStyle = ['#e9b44c', '#5aa6c8', '#d2604f'][(x + y) % 3]; c.fillRect(px + 11, py + T - faceH + 3, 10, 4);
      }
    }
  },
  glass(c, world, x, y) {
    const px = x * TILE, py = y * TILE, T = TILE;
    const horiz = world.wallish(x - 1, y) || world.wallish(x + 1, y);
    c.save();
    c.fillStyle = 'rgba(150,220,255,.28)';
    if (horiz) c.fillRect(px, py + 10, T, 12); else c.fillRect(px + 10, py, 12, T);
    c.strokeStyle = 'rgba(210,245,255,.75)'; c.lineWidth = 1.5;
    if (horiz) { c.strokeRect(px + 0.5, py + 10.5, T - 1, 11); } else { c.strokeRect(px + 10.5, py + 0.5, 11, T - 1); }
    c.strokeStyle = 'rgba(255,255,255,.6)'; c.lineWidth = 2;
    c.beginPath();
    if (horiz) { c.moveTo(px + 6, py + 20); c.lineTo(px + 12, py + 12); } else { c.moveTo(px + 12, py + 10); c.lineTo(px + 20, py + 4); }
    c.stroke();
    c.restore();
  },
  hedge(c, world, x, y, rnd) {
    const px = x * TILE, py = y * TILE;
    c.fillStyle = '#163f28'; c.fillRect(px, py, TILE, TILE);
    const blobs = 4;
    for (let i = 0; i < blobs; i++) {
      const bx = px + 6 + rnd() * 20, by = py + 6 + rnd() * 20, r = 8 + rnd() * 5;
      c.fillStyle = '#1d5233'; this.circle(c, bx, by + 2, r); c.fill();
      c.fillStyle = '#2a6a41'; this.circle(c, bx - 1, by, r - 2); c.fill();
      c.fillStyle = '#3c8452'; this.circle(c, bx - 3, by - 3, r * 0.45); c.fill();
    }
  },
  plant(c, x, y, outdoor, rnd) {
    c.fillStyle = 'rgba(0,0,0,.3)'; this.ellipse(c, x + 1, y + 5, 14, 9); c.fill();
    if (!outdoor) { c.fillStyle = '#b5653d'; this.circle(c, x, y, 8); c.fill(); c.fillStyle = '#8a4a2c'; this.circle(c, x, y, 6); c.fill(); }
    const n = 7;
    for (let i = 0; i < n; i++) {
      const a = (i / n) * TAU + rnd() * 0.4, r = outdoor ? 10 : 9;
      c.fillStyle = i % 2 ? '#2f8a4e' : '#3fa35c';
      this.ellipse(c, x + Math.cos(a) * r * 0.8, y + Math.sin(a) * r * 0.8, r * 0.75, r * 0.45, a); c.fill();
    }
    c.fillStyle = '#56c071'; this.circle(c, x - 2, y - 3, 4); c.fill();
  },
  furniture(c, th, world, x, y, rnd) {
    const px = x * TILE, py = y * TILE, cx = px + 16, cy = py + 16;
    c.fillStyle = 'rgba(0,0,0,.3)'; this.rr(c, px + 3, py + 6, 28, 26, 4); c.fill();
    const kind = th.table, v = Math.floor(rnd() * 3);
    if (kind === 'case') {
      c.fillStyle = '#8f8778'; this.rr(c, px + 3, py + 3, 26, 26, 3); c.fill();
      c.fillStyle = '#b8af9d'; this.rr(c, px + 5, py + 4, 22, 21, 2); c.fill();
      const col = ['#e0b84a', '#6fb4c9', '#c4644e'][v];
      c.fillStyle = col;
      if (v === 0) { this.ellipse(c, cx, cy - 2, 5, 7); c.fill(); c.fillRect(cx - 3, cy - 10, 6, 3); }
      else if (v === 1) { this.circle(c, cx, cy - 2, 6); c.fill(); c.fillStyle = '#fff'; this.circle(c, cx - 2, cy - 4, 1.6); c.fill(); }
      else { c.beginPath(); c.moveTo(cx, cy - 9); c.lineTo(cx + 7, cy + 4); c.lineTo(cx - 7, cy + 4); c.closePath(); c.fill(); }
      c.fillStyle = 'rgba(190,235,255,.3)'; this.rr(c, px + 5, py + 4, 22, 21, 2); c.fill();
      c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 1.2; this.rr(c, px + 5, py + 4, 22, 21, 2); c.stroke();
      c.beginPath(); c.moveTo(px + 9, py + 20); c.lineTo(px + 15, py + 8); c.stroke();
    } else if (kind === 'desk') {
      c.fillStyle = '#6b4a30'; this.rr(c, px + 2, py + 5, 28, 22, 3); c.fill();
      c.fillStyle = '#7f5a3b'; this.rr(c, px + 3, py + 6, 26, 18, 2); c.fill();
      c.fillStyle = '#2a2f3a'; this.rr(c, px + 9, py + 7, 14, 9, 1.5); c.fill();
      c.fillStyle = '#4ad1a8'; c.fillRect(px + 10.5, py + 8.5, 11, 6);
      c.fillStyle = '#e8e4d8'; c.fillRect(px + 6, py + 18, 8, 5); c.fillRect(px + 18, py + 17, 7, 6);
    } else {
      if (v === 0) { // couch
        c.fillStyle = '#4f7a8c'; this.rr(c, px + 2, py + 6, 28, 22, 5); c.fill();
        c.fillStyle = '#5f91a6'; this.rr(c, px + 6, py + 10, 9, 14, 3); c.fill(); this.rr(c, px + 17, py + 10, 9, 14, 3); c.fill();
      } else if (v === 1) { // round table
        c.fillStyle = '#7a4b2a'; this.circle(c, cx, cy, 13); c.fill();
        c.fillStyle = '#93603a'; this.circle(c, cx - 1, cy - 1, 11); c.fill();
        c.fillStyle = '#f1e7d0'; this.circle(c, cx + 3, cy - 2, 3.5); c.fill();
      } else { // bookshelf
        c.fillStyle = '#5a3b26'; this.rr(c, px + 2, py + 4, 28, 24, 2); c.fill();
        const cols = ['#c6463e', '#e1b04b', '#4a86b5', '#6aa35a', '#9a5aa8'];
        for (let i = 0; i < 6; i++) { c.fillStyle = cols[(i + x + y) % 5]; c.fillRect(px + 4 + i * 4, py + 7, 3, 9); c.fillRect(px + 4 + i * 4, py + 18, 3, 8); }
      }
    }
  },
  lampFixture(c, x, y, outdoor) {
    if (outdoor) {
      c.fillStyle = 'rgba(0,0,0,.35)'; this.ellipse(c, x + 3, y + 4, 7, 4); c.fill();
      c.fillStyle = '#2c2f3a'; this.circle(c, x, y, 5); c.fill();
      c.fillStyle = '#ffe7a8'; this.circle(c, x, y, 3); c.fill();
    } else {
      c.fillStyle = 'rgba(255,230,160,.5)'; this.circle(c, x, y, 6); c.fill();
      c.fillStyle = '#fff3cf'; this.circle(c, x, y, 3.5); c.fill();
    }
  },
  vent(c, x, y) {
    c.fillStyle = '#1d2029'; this.rr(c, x - 12, y - 12, 24, 24, 3); c.fill();
    c.fillStyle = '#5e6475'; this.rr(c, x - 11, y - 11, 22, 22, 2); c.fill();
    c.fillStyle = '#20232c';
    for (let i = 0; i < 4; i++) c.fillRect(x - 8, y - 8 + i * 5, 16, 2.5);
    c.fillStyle = '#9aa1b3'; for (const [dx, dy] of [[-9, -9], [9, -9], [-9, 9], [9, 9]]) { this.circle(c, x + dx, y + dy, 1); c.fill(); }
  },

  // ===================== dynamic props =====================
  coin(c, x, y, t) {
    const b = Math.sin(t * 3 + x) * 1.5;
    c.fillStyle = 'rgba(0,0,0,.3)'; this.ellipse(c, x, y + 6, 8, 3); c.fill();
    for (let i = 0; i < 3; i++) {
      c.fillStyle = '#b8860b'; this.ellipse(c, x, y + 3 - i * 3 + b * 0.3, 7, 3.5); c.fill();
      c.fillStyle = '#ffd34d'; this.ellipse(c, x, y + 2 - i * 3 + b * 0.3, 7, 3.2); c.fill();
    }
    c.fillStyle = '#fff6c2'; this.ellipse(c, x - 2, y - 5 + b * 0.3, 2.5, 1); c.fill();
    if (Math.sin(t * 2.3 + y) > 0.92) this.sparkle(c, x + 5, y - 6, 3);
  },
  gem(c, x, y, t) {
    const b = Math.sin(t * 3 + x) * 2;
    c.fillStyle = 'rgba(0,0,0,.3)'; this.ellipse(c, x, y + 8, 7, 2.5); c.fill();
    c.save(); c.translate(x, y - 2 + b);
    c.fillStyle = '#2bb7d9';
    c.beginPath(); c.moveTo(-7, -2); c.lineTo(-4, -7); c.lineTo(4, -7); c.lineTo(7, -2); c.lineTo(0, 8); c.closePath(); c.fill();
    c.fillStyle = '#7ce9ff'; c.beginPath(); c.moveTo(-4, -7); c.lineTo(0, -2); c.lineTo(4, -7); c.closePath(); c.fill();
    c.fillStyle = '#1a8cb0'; c.beginPath(); c.moveTo(0, -2); c.lineTo(7, -2); c.lineTo(0, 8); c.closePath(); c.fill();
    c.restore();
    if (Math.sin(t * 2.7 + x) > 0.8) this.sparkle(c, x - 5, y - 8 + b, 3.5);
  },
  sparkle(c, x, y, r) {
    c.fillStyle = '#fff';
    c.beginPath(); c.moveTo(x, y - r); c.lineTo(x + r * 0.3, y); c.lineTo(x, y + r); c.lineTo(x - r * 0.3, y); c.closePath(); c.fill();
    c.beginPath(); c.moveTo(x - r, y); c.lineTo(x, y + r * 0.3); c.lineTo(x + r, y); c.lineTo(x, y - r * 0.3); c.closePath(); c.fill();
  },
  key(c, x, y, t) {
    const b = Math.sin(t * 3) * 1.5;
    c.fillStyle = 'rgba(0,0,0,.3)'; this.ellipse(c, x, y + 7, 8, 3); c.fill();
    c.save(); c.translate(x, y + b); c.rotate(-0.2);
    c.fillStyle = '#1f2433'; this.rr(c, -9, -6, 18, 12, 2); c.fill();
    c.fillStyle = '#ffcf3d'; this.rr(c, -8, -5, 16, 10, 2); c.fill();
    c.fillStyle = '#1f2433'; c.fillRect(-8, -2, 16, 2.5);
    c.fillStyle = '#fff'; c.fillRect(2, 1.5, 4, 2);
    c.restore();
  },
  target(c, kind, x, y, t, scale) {
    const s = scale || 1;
    const b = Math.sin(t * 2.5) * 2;
    c.save(); c.translate(x, y);
    // glow ring
    const g = c.createRadialGradient(0, 0, 2, 0, 0, 26 * s);
    g.addColorStop(0, 'rgba(255,220,120,.55)'); g.addColorStop(1, 'rgba(255,220,120,0)');
    c.fillStyle = g; this.circle(c, 0, 0, 26 * s); c.fill();
    c.fillStyle = 'rgba(0,0,0,.3)'; this.ellipse(c, 0, 10 * s, 10 * s, 3.5 * s); c.fill();
    c.translate(0, b - 2); c.scale(s, s);
    switch (kind) {
      case 'jar':
        c.fillStyle = '#cfe9f2'; this.rr(c, -8, -8, 16, 18, 5); c.fill();
        c.fillStyle = '#c8873f'; for (const [cx, cy] of [[-3, 3], [3, 0], [-1, -3], [3, 6]]) { this.circle(c, cx, cy, 3); c.fill(); }
        c.fillStyle = '#d64545'; this.rr(c, -9, -12, 18, 5, 2); c.fill();
        c.fillStyle = 'rgba(255,255,255,.6)'; c.fillRect(-6, -6, 2, 12); break;
      case 'pie':
        c.fillStyle = '#c98a3f'; this.circle(c, 0, 0, 11); c.fill();
        c.fillStyle = '#e8b25f'; this.circle(c, 0, 0, 9); c.fill();
        c.strokeStyle = '#c98a3f'; c.lineWidth = 1.6;
        for (let i = -1; i <= 1; i++) { c.beginPath(); c.moveTo(-8, i * 4); c.lineTo(8, i * 4); c.stroke(); c.beginPath(); c.moveTo(i * 4, -8); c.lineTo(i * 4, 8); c.stroke(); }
        c.fillStyle = '#b8323f'; this.circle(c, -2, -2, 1.6); c.fill(); this.circle(c, 3, 2, 1.6); c.fill(); break;
      case 'gnome':
        c.fillStyle = '#e8b33a'; this.ellipse(c, 0, 4, 8, 7); c.fill();
        c.fillStyle = '#fbe7c6'; this.circle(c, 0, -2, 4.5); c.fill();
        c.fillStyle = '#fff4dc'; c.beginPath(); c.moveTo(-5, 0); c.lineTo(5, 0); c.lineTo(0, 9); c.closePath(); c.fill();
        c.fillStyle = '#ffd000'; c.beginPath(); c.moveTo(-6, -4); c.lineTo(6, -4); c.lineTo(1, -16); c.closePath(); c.fill(); break;
      case 'trophy':
        c.fillStyle = '#e0a526'; c.fillRect(-6, 6, 12, 4); c.fillRect(-2, 0, 4, 7);
        c.fillStyle = '#ffd23f'; c.beginPath(); c.moveTo(-9, -10); c.lineTo(9, -10); c.lineTo(6, 1); c.lineTo(-6, 1); c.closePath(); c.fill();
        c.strokeStyle = '#ffd23f'; c.lineWidth = 2.5; c.beginPath(); c.arc(-9, -5, 4, Math.PI * 0.5, Math.PI * 1.5); c.stroke(); c.beginPath(); c.arc(9, -5, 4, -Math.PI * 0.5, Math.PI * 0.5); c.stroke();
        c.fillStyle = '#fff6c4'; c.fillRect(-5, -8, 2, 7); break;
      case 'egg':
        c.fillStyle = '#9fd6a2'; this.ellipse(c, 0, 0, 9, 11); c.fill();
        c.fillStyle = '#5aa86a'; for (const [cx, cy, r] of [[-3, -4, 2.5], [4, 1, 2], [-1, 5, 2.8], [3, -7, 1.5]]) { this.circle(c, cx, cy, r); c.fill(); }
        c.fillStyle = 'rgba(255,255,255,.5)'; this.ellipse(c, -4, -5, 2, 4); c.fill(); break;
      case 'crown':
        c.fillStyle = '#ffcd34'; c.beginPath(); c.moveTo(-11, 6); c.lineTo(-11, -6); c.lineTo(-5, 0); c.lineTo(0, -10); c.lineTo(5, 0); c.lineTo(11, -6); c.lineTo(11, 6); c.closePath(); c.fill();
        c.fillStyle = '#d4462f'; this.circle(c, 0, 2, 2.5); c.fill(); c.fillStyle = '#2bb7d9'; this.circle(c, -6, 3, 2); c.fill(); this.circle(c, 6, 3, 2); c.fill();
        c.fillStyle = '#c99417'; c.fillRect(-11, 5, 22, 3); break;
      case 'painting':
        c.fillStyle = '#c9952c'; c.fillRect(-12, -10, 24, 20);
        c.fillStyle = '#1f3d73'; c.fillRect(-9, -7, 18, 14);
        c.fillStyle = '#f2d14a'; this.circle(c, 4, -2, 3); c.fill();
        c.strokeStyle = '#7fb3e8'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-9, 3); c.quadraticCurveTo(-3, -4, 1, 2); c.quadraticCurveTo(5, 7, 9, 0); c.stroke();
        c.fillStyle = '#18262f'; c.beginPath(); c.moveTo(-6, 7); c.lineTo(-4, -4); c.lineTo(-2, 7); c.closePath(); c.fill(); break;
      case 'idol':
        c.fillStyle = '#3fae7a'; this.rr(c, -7, -11, 14, 20, 4); c.fill();
        c.fillStyle = '#2b7d57'; c.fillRect(-9, 7, 18, 4);
        c.fillStyle = '#ffde59'; this.circle(c, -3, -4, 2); c.fill(); this.circle(c, 3, -4, 2); c.fill();
        c.fillStyle = '#1f5c41'; c.fillRect(-3, 1, 6, 2); break;
      case 'bars':
        for (const [bx, by] of [[-7, 2], [3, 2], [-2, -5]]) {
          c.fillStyle = '#c99417'; c.beginPath(); c.moveTo(bx - 5, by + 4); c.lineTo(bx + 7, by + 4); c.lineTo(bx + 5, by - 2); c.lineTo(bx - 3, by - 2); c.closePath(); c.fill();
          c.fillStyle = '#ffd84d'; c.fillRect(bx - 3, by - 2, 8, 2);
        } break;
      case 'diamond':
        c.fillStyle = '#d7f6ff'; c.beginPath(); c.moveTo(-11, -3); c.lineTo(-6, -10); c.lineTo(6, -10); c.lineTo(11, -3); c.lineTo(0, 11); c.closePath(); c.fill();
        c.fillStyle = '#9fe3f7'; c.beginPath(); c.moveTo(-11, -3); c.lineTo(11, -3); c.lineTo(0, 11); c.closePath(); c.fill();
        c.fillStyle = '#ffffff'; c.beginPath(); c.moveTo(-6, -10); c.lineTo(0, -3); c.lineTo(6, -10); c.closePath(); c.fill();
        c.fillStyle = '#6cc7e3'; c.beginPath(); c.moveTo(0, -3); c.lineTo(11, -3); c.lineTo(0, 11); c.closePath(); c.fill(); break;
      case 'vase':
        c.fillStyle = '#2f62b8'; c.beginPath(); c.moveTo(-4, -11); c.lineTo(4, -11); c.quadraticCurveTo(2, -6, 8, 0); c.quadraticCurveTo(8, 9, 0, 10); c.quadraticCurveTo(-8, 9, -8, 0); c.quadraticCurveTo(-2, -6, -4, -11); c.fill();
        c.strokeStyle = '#fff'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-7, 1); c.quadraticCurveTo(0, -3, 7, 1); c.stroke();
        c.beginPath(); c.arc(0, 5, 2.5, 0, TAU); c.stroke(); break;
      default: // record / disc
        c.fillStyle = '#ffd23f'; this.circle(c, 0, 0, 10); c.fill(); c.fillStyle = '#c9942a'; this.circle(c, 0, 0, 4); c.fill();
    }
    c.restore();
    if (Math.sin(t * 3.1) > 0.7) this.sparkle(c, x + 9 * s, y - 10 * s + b, 4);
  },
  exit(c, x, y, t, active) {
    c.save(); c.translate(x, y);
    if (active) {
      const p = (t * 1.5) % 1;
      c.strokeStyle = `rgba(80,255,190,${1 - p})`; c.lineWidth = 3; this.circle(c, 0, 0, 12 + p * 14); c.stroke();
    }
    c.fillStyle = '#1b1d25'; this.circle(c, 0, 0, 13); c.fill();
    c.fillStyle = active ? '#3ee6b4' : '#6a6f80'; this.circle(c, 0, 0, 11); c.fill();
    c.fillStyle = active ? '#1d8f6d' : '#4a4e5c';
    for (let i = -1; i <= 1; i++) c.fillRect(-8, i * 5 - 1, 16, 2);
    c.restore();
    if (active) { // chevrons
      c.fillStyle = '#c9ffe9';
      const bob = Math.sin(t * 5) * 2;
      c.beginPath(); c.moveTo(x - 6, y - 24 + bob); c.lineTo(x, y - 18 + bob); c.lineTo(x + 6, y - 24 + bob); c.lineTo(x + 6, y - 21 + bob); c.lineTo(x, y - 15 + bob); c.lineTo(x - 6, y - 21 + bob); c.closePath(); c.fill();
    }
  },
  safe(c, s, t) {
    const x = s.x, y = s.y;
    c.fillStyle = 'rgba(0,0,0,.35)'; this.rr(c, x - 13, y - 9, 28, 24, 3); c.fill();
    c.fillStyle = '#4a505f'; this.rr(c, x - 14, y - 14, 28, 27, 3); c.fill();
    c.fillStyle = '#6f7789'; this.rr(c, x - 12, y - 13, 24, 22, 2); c.fill();
    if (s.open) {
      c.fillStyle = '#1c1e26'; this.rr(c, x - 10, y - 11, 20, 18, 2); c.fill();
      c.fillStyle = '#8e97ab'; c.fillRect(x - 15, y - 11, 4, 18);
    } else {
      c.fillStyle = '#9aa3b6'; this.circle(c, x, y - 2, 6); c.fill();
      c.fillStyle = '#3a3f4c'; this.circle(c, x, y - 2, 3.5); c.fill();
      c.strokeStyle = '#3a3f4c'; c.lineWidth = 1.5; c.beginPath();
      const a = s.prog * 20;
      c.moveTo(x, y - 2); c.lineTo(x + Math.cos(a) * 6, y - 2 + Math.sin(a) * 6); c.stroke();
      c.fillStyle = '#d6dbe6'; c.fillRect(x + 7, y - 6, 2.5, 8);
    }
  },
  door(c, d, th) {
    const x = d.tx * TILE, y = d.ty * TILE;
    if (d.open) {
      c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(x, y, TILE, 3); return;
    }
    c.fillStyle = '#232633'; c.fillRect(x, y, TILE, TILE);
    c.fillStyle = '#7b5536'; c.fillRect(x + 2, y + 2, TILE - 4, TILE - 4);
    c.fillStyle = '#946845'; c.fillRect(x + 4, y + 4, TILE - 8, 10); c.fillRect(x + 4, y + 17, TILE - 8, 10);
    c.fillStyle = '#20232e'; this.rr(c, x + 20, y + 11, 8, 10, 1.5); c.fill();
    c.fillStyle = '#ff4466'; this.circle(c, x + 24, y + 14, 1.8); c.fill();
  },
  switchBox(c, s) {
    const x = s.x, y = s.y;
    c.fillStyle = 'rgba(0,0,0,.35)'; this.rr(c, x - 9, y - 7, 20, 20, 3); c.fill();
    c.fillStyle = '#2b2f3c'; this.rr(c, x - 10, y - 10, 20, 20, 3); c.fill();
    c.fillStyle = s.on ? '#ff4d6d' : '#3ee6b4'; this.circle(c, x - 5, y - 5, 2.5); c.fill();
    c.strokeStyle = '#c8cdd8'; c.lineWidth = 3; c.lineCap = 'round';
    c.beginPath(); c.moveTo(x + 1, y + 4); c.lineTo(x + (s.on ? 5 : -3), y - 4); c.stroke(); c.lineCap = 'butt';
  },
  laser(c, world, i, t, on) {
    const x = (i % world.w), y = (i / world.w) | 0;
    const px = x * TILE, py = y * TILE;
    const isL = (dx, dy) => world.lasers.has((y + dy) * world.w + x + dx);
    const horiz = world.laserHoriz(x, y);
    c.save();
    if (on) {
      const fl = 0.75 + Math.sin(t * 40 + i) * 0.25;
      c.globalAlpha = fl;
      c.strokeStyle = 'rgba(255,60,90,.35)'; c.lineWidth = 7;
      c.beginPath(); if (horiz) { c.moveTo(px, py + 16); c.lineTo(px + TILE, py + 16); } else { c.moveTo(px + 16, py); c.lineTo(px + 16, py + TILE); } c.stroke();
      c.strokeStyle = '#ff6b8a'; c.lineWidth = 2;
      c.stroke();
      c.globalAlpha = 1;
    }
    // emitters where the beam meets a wall
    c.fillStyle = on ? '#ff3d6a' : '#555a68';
    if (horiz) {
      if (!isL(-1, 0)) { c.fillRect(px - 1, py + 11, 5, 10); }
      if (!isL(1, 0)) { c.fillRect(px + TILE - 4, py + 11, 5, 10); }
    } else {
      if (!isL(0, -1)) c.fillRect(px + 11, py - 1, 10, 5);
      if (!isL(0, 1)) c.fillRect(px + 11, py + TILE - 4, 10, 5);
    }
    c.restore();
  },
  camera(c, cam, t) {
    c.save(); c.translate(cam.x, cam.y);
    c.fillStyle = '#20232d'; this.circle(c, 0, 0, 5); c.fill();
    c.rotate(cam.ang);
    c.fillStyle = cam.off > 0 ? '#555b6b' : '#d9dde6'; this.rr(c, -3, -5, 15, 10, 2.5); c.fill();
    c.fillStyle = '#1b1e27'; this.circle(c, 12, 0, 3.5); c.fill();
    c.fillStyle = cam.off > 0 ? '#333' : (cam.alert > 0.05 ? '#ff3355' : '#66e0ff'); this.circle(c, 12, 0, 2); c.fill();
    const blink = cam.off > 0 ? 0 : (Math.sin(t * 6) > 0 ? 1 : 0.3);
    c.fillStyle = `rgba(255,50,80,${blink})`; this.circle(c, 1, -2.5, 1.4); c.fill();
    c.restore();
  },

  // ===================== characters =====================
  raccoon(c, x, y, ang, t, o) {
    o = o || {};
    c.save(); c.translate(x, y);
    c.globalAlpha = o.alpha == null ? 1 : o.alpha;
    c.fillStyle = 'rgba(0,0,0,.32)'; this.ellipse(c, 0, 5, 13, 8); c.fill();
    c.rotate(ang);
    const mv = o.moving ? 1 : 0;
    const cyc = t * (o.running ? 22 : 14);
    // tail
    const sw = Math.sin(t * (mv ? 9 : 2.5)) * (mv ? 0.45 : 0.25);
    c.save(); c.translate(-8, 0); c.rotate(sw);
    for (let i = 5; i >= 0; i--) {
      c.fillStyle = i % 2 ? '#2a2830' : '#a39fae';
      this.ellipse(c, -3 - i * 3.1, Math.sin(t * 6 + i) * mv * 0.8, 4.8 - i * 0.35, 4.4 - i * 0.35); c.fill();
    }
    c.restore();
    // paws
    c.fillStyle = '#2a2830';
    const ph = Math.sin(cyc) * 3 * mv;
    this.circle(c, 5 + ph, -7, 2.6); c.fill(); this.circle(c, 5 - ph, 7, 2.6); c.fill();
    this.circle(c, -5 - ph, -7, 2.6); c.fill(); this.circle(c, -5 + ph, 7, 2.6); c.fill();
    // body
    c.fillStyle = '#8f8b9c'; this.ellipse(c, -1, 0, 10.5, 8.5); c.fill();
    c.fillStyle = '#a7a3b4'; this.ellipse(c, -3, -2, 6, 4.5); c.fill();
    // loot sack
    if (o.carry) {
      c.fillStyle = '#9b6b3c'; this.circle(c, -6, 0, 6.5); c.fill();
      c.fillStyle = '#7a5130'; c.fillRect(-2, -1.5, 3, 3);
      c.fillStyle = '#ffd34d'; c.font = 'bold 8px Nunito, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
      c.save(); c.translate(-6, 0); c.rotate(-ang); c.fillText('$', 0, 0.5); c.restore();
    }
    // head
    c.fillStyle = '#b4b0c0'; this.circle(c, 8, 0, 7.5); c.fill();
    // ears
    c.fillStyle = '#2a2830';
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(4, s * 4); c.lineTo(3, s * 10); c.lineTo(8, s * 6); c.closePath(); c.fill(); }
    c.fillStyle = '#e9e5f0';
    for (const s of [-1, 1]) { c.beginPath(); c.moveTo(4.5, s * 5); c.lineTo(4, s * 8.5); c.lineTo(7, s * 6); c.closePath(); c.fill(); }
    // mask
    c.fillStyle = '#1f1d25'; this.ellipse(c, 9.5, 0, 3.4, 7); c.fill();
    c.fillStyle = '#fff'; this.circle(c, 10.2, -3, 1.6); c.fill(); this.circle(c, 10.2, 3, 1.6); c.fill();
    c.fillStyle = '#111'; this.circle(c, 10.8, -3, 0.8); c.fill(); this.circle(c, 10.8, 3, 0.8); c.fill();
    // muzzle and nose
    c.fillStyle = '#f2eff7'; this.ellipse(c, 13, 0, 3.4, 3.2); c.fill();
    c.fillStyle = '#16141b'; this.circle(c, 15.8, 0, 1.6); c.fill();
    if (o.hat && o.hat !== 'none') this.hat(c, o.hat, t);
    c.restore();
  },
  hat(c, h, t) {
    c.save(); c.translate(6.5, 0);
    switch (h) {
      case 'beanie':
        c.fillStyle = '#d8454a'; this.circle(c, 0, 0, 6); c.fill();
        c.fillStyle = '#f07a6a'; c.fillRect(-2, -6, 2, 12);
        c.fillStyle = '#fff'; this.circle(c, -1, 0, 2.6); c.fill(); break;
      case 'tophat':
        c.fillStyle = '#16161c'; this.circle(c, 0, 0, 8); c.fill();
        c.fillStyle = '#26262f'; this.circle(c, -1, 0, 5); c.fill();
        c.strokeStyle = '#b8344a'; c.lineWidth = 1.6; this.circle(c, -1, 0, 5.2); c.stroke(); break;
      case 'party':
        c.fillStyle = '#5ac2f0'; this.circle(c, 0, 0, 6); c.fill();
        c.strokeStyle = '#ffd23f'; c.lineWidth = 1.6; c.beginPath(); c.arc(0, 0, 3.5, 0, 4.5); c.stroke();
        c.fillStyle = '#ff6fa8'; this.circle(c, 0, 0, 2); c.fill(); break;
      case 'crown':
        c.fillStyle = '#ffcd34';
        c.beginPath();
        for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU, r = i % 2 ? 4 : 7.5; c.lineTo(Math.cos(a) * r, Math.sin(a) * r); }
        c.closePath(); c.fill();
        c.fillStyle = '#d4462f'; this.circle(c, 0, 0, 1.8); c.fill(); break;
      case 'beret':
        c.fillStyle = '#2d3a74'; this.ellipse(c, -1, 1.5, 7.5, 6.5, 0.3); c.fill();
        c.fillStyle = '#1d2652'; this.circle(c, -1, 1, 1.4); c.fill(); break;
      case 'cowboy':
        c.fillStyle = '#7c4f2a'; this.ellipse(c, 0, 0, 7, 11); c.fill();
        c.fillStyle = '#946038'; this.ellipse(c, -0.5, 0, 4, 5.5); c.fill();
        c.fillStyle = '#3d2614'; c.fillRect(-1, -5.5, 1.6, 11); break;
      case 'chef':
        c.fillStyle = '#f8f6f2';
        for (const [dx, dy] of [[0, -3], [0, 3], [-3, 0], [3, 0], [0, 0]]) { this.circle(c, dx, dy, 3.6); c.fill(); }
        c.strokeStyle = '#d9d4cc'; c.lineWidth = 0.8; this.circle(c, 0, 0, 2.5); c.stroke(); break;
      case 'ninja': {
        c.fillStyle = '#d42f3e'; c.fillRect(1, -8, 3, 16);
        const fl = Math.sin(t * 10) * 2;
        c.beginPath(); c.moveTo(1, 6); c.lineTo(-10, 9 + fl); c.lineTo(-9, 11 + fl); c.lineTo(1, 8); c.closePath(); c.fill();
        c.beginPath(); c.moveTo(1, 5); c.lineTo(-12, 5 - fl); c.lineTo(-12, 7 - fl); c.lineTo(1, 7); c.closePath(); c.fill();
        break;
      }
      case 'halo':
        c.strokeStyle = '#ffe680'; c.lineWidth = 2.2; this.ellipse(c, 0, 0, 6.5, 7.5); c.stroke(); break;
      default: break;
    }
    c.restore();
  },
  guard(c, g, t) {
    c.save(); c.translate(g.x, g.y);
    c.fillStyle = 'rgba(0,0,0,.32)'; this.ellipse(c, 0, 6, 14, 8); c.fill();
    c.rotate(g.dir);
    const mv = g.moving ? 1 : 0;
    const cyc = t * (g.state === 'chase' ? 20 : 11) + g.seed;
    const ph = Math.sin(cyc) * 4 * mv;
    // feet
    c.fillStyle = '#16181f';
    this.ellipse(c, 3 + ph, -6, 4, 2.6); c.fill(); this.ellipse(c, 3 - ph, 6, 4, 2.6); c.fill();
    // body
    const coat = g.stun > 0 ? '#5b6587' : '#2f4d8f';
    c.fillStyle = coat; this.ellipse(c, 0, 0, 9, 12.5); c.fill();
    c.fillStyle = '#25407a'; this.ellipse(c, -2, 0, 5, 10); c.fill();
    // arms + flashlight
    c.fillStyle = coat; this.circle(c, 4, -11, 3.6); c.fill(); this.circle(c, 5 + ph * 0.3, 11, 3.6); c.fill();
    c.fillStyle = '#f0c9a4'; this.circle(c, 8, -11, 2.4); c.fill();
    c.fillStyle = '#3a3e4b'; c.fillRect(8, -12.5, 8, 3);
    c.fillStyle = g.blind > 0 || g.stun > 0 ? '#555' : '#fff2b0'; c.fillRect(15, -13, 2.2, 4);
    c.fillStyle = '#ffd34d'; this.circle(c, 2, -6, 1.6); c.fill();
    // head + cap
    c.fillStyle = '#f0c9a4'; this.circle(c, 1, 0, 6.5); c.fill();
    c.fillStyle = '#1f3263'; this.circle(c, 0, 0, 6.2); c.fill();
    c.fillStyle = '#16244a'; c.beginPath(); c.ellipse(5, 0, 4, 6.2, 0, -Math.PI / 2, Math.PI / 2); c.fill();
    c.fillStyle = '#ffd34d'; this.circle(c, 2, 0, 1.6); c.fill();
    c.restore();
  },
  dog(c, g, t) {
    c.save(); c.translate(g.x, g.y);
    c.fillStyle = 'rgba(0,0,0,.3)'; this.ellipse(c, 0, 5, 15, 7); c.fill();
    c.rotate(g.dir);
    const mv = g.moving ? 1 : 0;
    const ph = Math.sin(t * (g.state === 'chase' ? 26 : 15) + g.seed) * 3.5 * mv;
    c.fillStyle = '#4a2e1c';
    for (const [lx, ly, s] of [[7, -5, 1], [7, 5, -1], [-7, -5, -1], [-7, 5, 1]]) { this.circle(c, lx + ph * s, ly, 2.4); c.fill(); }
    // tail wag
    c.strokeStyle = '#8a5a35'; c.lineWidth = 3; c.lineCap = 'round';
    const wag = Math.sin(t * 16) * 0.6;
    c.beginPath(); c.moveTo(-10, 0); c.lineTo(-10 - Math.cos(wag) * 7, Math.sin(wag) * 7); c.stroke(); c.lineCap = 'butt';
    c.fillStyle = g.stun > 0 ? '#9b8572' : '#a46a3d'; this.ellipse(c, -1, 0, 11, 6.5); c.fill();
    c.fillStyle = '#7a4a28'; this.ellipse(c, -3, -1, 5, 3.5); c.fill();
    c.fillStyle = '#d4402f'; c.fillRect(6, -4, 2, 8);
    c.fillStyle = '#b57745'; this.circle(c, 11, 0, 5.5); c.fill();
    c.fillStyle = '#e1b285'; this.ellipse(c, 15.5, 0, 3.5, 3); c.fill();
    c.fillStyle = '#1b120c'; this.circle(c, 18.3, 0, 1.6); c.fill();
    c.fillStyle = '#5a3520'; this.ellipse(c, 9, -5.5, 3.5, 2, 0.4); c.fill(); this.ellipse(c, 9, 5.5, 3.5, 2, -0.4); c.fill();
    c.restore();
  },
  bubble(c, x, y, kind, fill, t) {
    c.save(); c.translate(x, y);
    const pop = kind === '!' ? 1 + Math.max(0, Math.sin(t * 12)) * 0.08 : 1;
    c.scale(pop, pop);
    c.fillStyle = '#16131f'; this.rr(c, -9, -12, 18, 20, 6); c.fill();
    c.beginPath(); c.moveTo(-3, 7); c.lineTo(0, 12); c.lineTo(3, 7); c.fill();
    c.fillStyle = kind === '!' ? '#ff3f5e' : kind === 'z' ? '#9aa6ff' : '#ffd84a';
    if (kind === '?' && fill < 1) {
      c.save(); this.rr(c, -7, -10, 14, 16, 5); c.clip();
      c.fillStyle = '#4a3f1a'; c.fillRect(-7, -10, 14, 16);
      c.fillStyle = '#ffd84a'; c.fillRect(-7, 6 - 16 * fill, 14, 16 * fill);
      c.restore();
    } else { this.rr(c, -7, -10, 14, 16, 5); c.fill(); }
    c.fillStyle = '#16131f'; c.font = '13px Bungee, Impact, sans-serif'; c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(kind === 'z' ? '*' : kind, 0, -1);
    c.restore();
  },
  stars(c, x, y, t) {
    for (let i = 0; i < 3; i++) {
      const a = t * 4 + (i / 3) * TAU;
      c.fillStyle = '#ffe066';
      const sx = x + Math.cos(a) * 10, sy = y - 14 + Math.sin(a) * 4;
      this.sparkle(c, sx, sy, 3.5);
    }
  },
  pebble(c, x, y) { c.fillStyle = '#c9c4b8'; this.circle(c, x, y, 3.5); c.fill(); c.fillStyle = '#efece4'; this.circle(c, x - 1, y - 1, 1.4); c.fill(); },
  banana(c, x, y) {
    c.save(); c.translate(x, y);
    c.fillStyle = 'rgba(0,0,0,.25)'; this.ellipse(c, 1, 3, 9, 4); c.fill();
    c.fillStyle = '#ffd93b';
    for (let i = 0; i < 3; i++) { c.save(); c.rotate(i * 2.1 + 0.3); c.beginPath(); c.ellipse(5, 0, 6, 2.6, 0, 0, TAU); c.fill(); c.restore(); }
    c.fillStyle = '#7a5a1f'; this.circle(c, 0, 0, 2.4); c.fill();
    c.restore();
  },
};

// ---------- small inline SVG icons for the HTML interface ----------
const ICONS = {
  pebble: '<svg viewBox="0 0 32 32"><ellipse cx="16" cy="20" rx="9" ry="6" fill="#c9c4b8"/><ellipse cx="13" cy="18" rx="3" ry="2" fill="#f2efe8"/><path d="M8 10 q4-5 9-3" stroke="#fff" stroke-width="2.4" fill="none" stroke-linecap="round"/><path d="M5 14 q3-3 6-2" stroke="#fff" stroke-width="2" fill="none" stroke-linecap="round" opacity=".6"/></svg>',
  banana: '<svg viewBox="0 0 32 32"><path d="M6 20 q10 8 20-6 q1 6-5 10 q-9 4-15-4z" fill="#ffd93b"/><path d="M6 20 q10 6 20-6" stroke="#c99a12" stroke-width="2" fill="none"/><rect x="24" y="10" width="3" height="5" rx="1" fill="#7a5a1f"/></svg>',
  smoke: '<svg viewBox="0 0 32 32"><circle cx="12" cy="18" r="7" fill="#c7c9d6"/><circle cx="20" cy="15" r="8" fill="#e3e5ef"/><circle cx="17" cy="22" r="6" fill="#b3b6c6"/><circle cx="8" cy="11" r="3" fill="#2b2f3c"/><path d="M8 8 l2-4" stroke="#ff6b4a" stroke-width="2" stroke-linecap="round"/></svg>',
  emp: '<svg viewBox="0 0 32 32"><circle cx="16" cy="16" r="12" fill="none" stroke="#7fe8ff" stroke-width="2" stroke-dasharray="4 3"/><path d="M18 5 l-8 13 h6 l-2 9 l8-13 h-6z" fill="#ffe14a" stroke="#1b1d27" stroke-width="1.2" stroke-linejoin="round"/></svg>',
  paws: '<svg viewBox="0 0 32 32"><ellipse cx="16" cy="20" rx="7" ry="6" fill="#e9e5f0"/><circle cx="9" cy="12" r="3" fill="#e9e5f0"/><circle cx="14" cy="8" r="3" fill="#e9e5f0"/><circle cx="19" cy="8" r="3" fill="#e9e5f0"/><circle cx="24" cy="12" r="3" fill="#e9e5f0"/></svg>',
  eyes: '<svg viewBox="0 0 32 32"><path d="M3 16 q13-12 26 0 q-13 12-26 0z" fill="#e9e5f0"/><circle cx="16" cy="16" r="5" fill="#3ee6b4"/><circle cx="16" cy="16" r="2.4" fill="#141220"/></svg>',
  cash: '<svg viewBox="0 0 32 32"><ellipse cx="16" cy="22" rx="11" ry="5" fill="#b8860b"/><ellipse cx="16" cy="20" rx="11" ry="5" fill="#ffd34d"/><ellipse cx="16" cy="15" rx="11" ry="5" fill="#b8860b"/><ellipse cx="16" cy="13" rx="11" ry="5" fill="#ffd34d"/><text x="16" y="16.5" font-size="8" text-anchor="middle" fill="#8a5a00" font-family="Nunito" font-weight="900">$</text></svg>',
  key: '<svg viewBox="0 0 32 32"><rect x="5" y="9" width="22" height="15" rx="3" fill="#ffcf3d" stroke="#1f2433" stroke-width="2"/><rect x="5" y="13" width="22" height="3.5" fill="#1f2433"/></svg>',
  star: '<svg viewBox="0 0 32 32"><path d="M16 3 l3.9 8.2 9 1.1-6.6 6.2 1.7 8.9L16 23l-8 4.4 1.7-8.9L3.1 12.3l9-1.1z"/></svg>',
  lock: '<svg viewBox="0 0 32 32"><rect x="7" y="14" width="18" height="14" rx="3" fill="currentColor"/><path d="M11 14 v-4 a5 5 0 0 1 10 0 v4" stroke="currentColor" stroke-width="3" fill="none"/></svg>',
  pause: '<svg viewBox="0 0 32 32"><rect x="8" y="7" width="6" height="18" rx="2" fill="currentColor"/><rect x="18" y="7" width="6" height="18" rx="2" fill="currentColor"/></svg>',
  map: '<svg viewBox="0 0 32 32"><path d="M4 8 l8-3 8 3 8-3 v19 l-8 3-8-3-8 3z" fill="none" stroke="currentColor" stroke-width="2.5" stroke-linejoin="round"/><path d="M12 5 v19 M20 8 v19" stroke="currentColor" stroke-width="2.5"/></svg>',
  run: '<svg viewBox="0 0 32 32"><path d="M6 10 h8 M3 16 h8 M6 22 h8" stroke="currentColor" stroke-width="2.5" stroke-linecap="round"/><path d="M17 8 l9 8-9 8" stroke="currentColor" stroke-width="3.5" fill="none" stroke-linecap="round" stroke-linejoin="round"/></svg>',
  sound: '<svg viewBox="0 0 32 32"><path d="M5 12 h5 l7-6 v20 l-7-6 h-5z" fill="currentColor"/><path d="M21 11 q4 5 0 10 M24 7 q8 9 0 18" stroke="currentColor" stroke-width="2.4" fill="none" stroke-linecap="round"/></svg>',
  mute: '<svg viewBox="0 0 32 32"><path d="M5 12 h5 l7-6 v20 l-7-6 h-5z" fill="currentColor"/><path d="M21 12 l8 8 M29 12 l-8 8" stroke="currentColor" stroke-width="2.6" stroke-linecap="round"/></svg>',
};
