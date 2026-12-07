'use strict';
// ---------- the level grid: parsing, collision, sight lines, light, paths ----------
// Map legend
//  #  wall          %  hedge         =  glass wall (blocks feet, not eyes)   ' ' void
//  .  floor         ,  rug / carpet  "  grass        _  pavement
//  T  furniture / display case (blocks feet, not eyes)    B  plant / bush to hide in
//  X  safe          D  locked door   K  keycard     o  lamp   C  camera
//  L  laser beam    S  laser switch  1-4  vent pairs
//  a-f guard waypoints (one letter per guard)   h i  dog waypoints
//  $  cash   *  gem   G  the target   P  start   E  escape hatch
const FLOORS = '.,"_';
const ENTITY_CH = 'PEG$*Ko' + 'CLS1234abcdefhi';

class World {
  constructor(def) {
    this.def = def;
    const rows = def.map;
    this.h = rows.length;
    this.w = Math.max(...rows.map((r) => r.length));
    const w = this.w, h = this.h;
    this.t = new Array(w * h).fill(' ');
    this.start = { x: 1, y: 1 };
    this.exit = null; this.target = null;
    this.loot = []; this.keys = []; this.lamps = []; this.cameras = [];
    this.lasers = new Set(); this.switches = []; this.vents = {}; this.ventAt = {};
    this.routes = {}; this.safes = []; this.doors = [];
    const pending = [];
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const ch = rows[y][x] || ' ';
        const i = y * w + x;
        if (ENTITY_CH.includes(ch)) { pending.push(i); this.t[i] = '?'; }
        else this.t[i] = ch;
        const cx = x * TILE + TILE / 2, cy = y * TILE + TILE / 2;
        switch (ch) {
          case 'P': this.start = { x: cx, y: cy }; break;
          case 'E': this.exit = { x: cx, y: cy, tx: x, ty: y }; break;
          case 'G': this.target = { x: cx, y: cy, got: false }; break;
          case '$': this.loot.push({ x: cx, y: cy, kind: 'cash', value: 25, got: false }); break;
          case '*': this.loot.push({ x: cx, y: cy, kind: 'gem', value: 100, got: false }); break;
          case 'K': this.keys.push({ x: cx, y: cy, got: false }); break;
          case 'o': this.lamps.push({ x: cx, y: cy, off: 0 }); break;
          case 'C': this.cameras.push({ tx: x, ty: y }); break;
          case 'L': this.lasers.add(i); break;
          case 'S': this.switches.push({ x: cx, y: cy, tx: x, ty: y, on: true }); break;
          case 'X': this.safes.push({ x: cx, y: cy, tx: x, ty: y, prog: 0, open: false, value: 250 }); break;
          case 'D': this.doors.push({ tx: x, ty: y, open: false }); break;
          default:
            if ('1234'.includes(ch)) { // 1 pairs with 2, 3 with 4
              const k = '1234'.indexOf(ch) < 2 ? 'A' : 'B';
              (this.vents[k] = this.vents[k] || []).push({ x: cx, y: cy, tx: x, ty: y }); this.ventAt[i] = k;
            }
            if ('abcdefhi'.includes(ch)) (this.routes[ch] = this.routes[ch] || []).push({ x: cx, y: cy, tx: x, ty: y });
        }
      }
    }
    // the floor under an entity copies the floor most common around it
    for (const i of pending) {
      const x = i % w, y = (i / w) | 0;
      const count = {};
      for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1], [1, 1], [-1, -1], [1, -1], [-1, 1]]) {
        const c = this.tile(x + dx, y + dy);
        if (FLOORS.includes(c)) count[c] = (count[c] || 0) + (dx && dy ? 1 : 2);
      }
      let best = '.', bn = -1;
      for (const k in count) if (count[k] > bn) { bn = count[k]; best = k; }
      this.t[i] = best;
    }
    for (const k in this.vents) if (this.vents[k].length !== 2) console.warn('vent', k, 'needs exactly two ends');
    this.lasersOn = true;
    this.lightGrid = new Float32Array(w * h);
    this.cameras = this.cameras.map((c) => this.makeCamera(c.tx, c.ty));
  }

  idx(x, y) { return y * this.w + x; }
  inb(x, y) { return x >= 0 && y >= 0 && x < this.w && y < this.h; }
  tile(x, y) { return this.inb(x, y) ? this.t[y * this.w + x] : ' '; }
  isOutdoor(x, y) {
    const c = this.tile(x, y);
    if (c === '"' || c === '_' || c === '%') return true;
    if (c === '#' || c === ' ' || FLOORS.includes(c)) return false;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) { const n = this.tile(x + dx, y + dy); if (n === '"' || n === '_') return true; }
    return false;
  }
  solid(x, y, guard) {
    const c = this.tile(x, y);
    if (c === 'D') return !guard;
    return c === '#' || c === '%' || c === '=' || c === 'T' || c === 'X' || c === ' ';
  }
  opaque(x, y) { const c = this.tile(x, y); return c === '#' || c === '%' || c === ' ' || c === 'D'; }
  laserHoriz(x, y) {
    const isL = (dx, dy) => this.lasers.has((y + dy) * this.w + x + dx);
    if (isL(-1, 0) || isL(1, 0)) return true;
    if (isL(0, -1) || isL(0, 1)) return false;
    if (this.solid(x - 1, y) && this.solid(x + 1, y)) return true;
    if (this.solid(x, y - 1) && this.solid(x, y + 1)) return false;
    return true;
  }
  wallish(x, y) { const c = this.tile(x, y); return c === '#' || c === ' ' || c === 'D' || c === '='; }

  makeCamera(tx, ty) {
    let vx = 0, vy = 0;
    for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (this.opaque(tx + dx, ty + dy)) { vx -= dx; vy -= dy; }
    if (!vx && !vy) vy = 1;
    const base = Math.atan2(vy, vx);
    const len = Math.hypot(vx, vy);
    return {
      x: tx * TILE + TILE / 2 - (vx / len) * 11, y: ty * TILE + TILE / 2 - (vy / len) * 11,
      base, ang: base, sweep: 0.75, phase: (tx * 7 + ty * 3) % 6, alert: 0, off: 0, cool: 0, seeing: false,
    };
  }

  // distance from (x0,y0) along angle to the first opaque tile, capped at maxD
  ray(x0, y0, ang, maxD) {
    const dx = Math.cos(ang), dy = Math.sin(ang);
    let tx = Math.floor(x0 / TILE), ty = Math.floor(y0 / TILE);
    const sx = dx > 0 ? 1 : -1, sy = dy > 0 ? 1 : -1;
    const ddx = Math.abs(TILE / dx), ddy = Math.abs(TILE / dy);
    let mx = dx > 0 ? ((tx + 1) * TILE - x0) / dx : dx < 0 ? (tx * TILE - x0) / dx : Infinity;
    let my = dy > 0 ? ((ty + 1) * TILE - y0) / dy : dy < 0 ? (ty * TILE - y0) / dy : Infinity;
    let t = 0;
    for (let n = 0; n < 200; n++) {
      if (mx < my) { t = mx; mx += ddx; tx += sx; } else { t = my; my += ddy; ty += sy; }
      if (t >= maxD) return maxD;
      if (this.opaque(tx, ty)) return t;
    }
    return maxD;
  }
  los(x0, y0, x1, y1) {
    const d = dist(x0, y0, x1, y1);
    if (d < 1) return true;
    return this.ray(x0, y0, Math.atan2(y1 - y0, x1 - x0), d) >= d - 0.5;
  }

  // ---------- light ----------
  lampOn(l) { return l.off <= 0; }
  buildLight() {
    const w = this.w, h = this.h, LS = 8; // 8 px per tile, smoothed when drawn
    const R = TILE * 4.6;
    if (!this.lightmap) {
      this.lightmap = document.createElement('canvas');
      this.glowmap = document.createElement('canvas');
      this.lightmap.width = this.glowmap.width = w * LS;
      this.lightmap.height = this.glowmap.height = h * LS;
    }
    const lc = this.lightmap.getContext('2d'), gc = this.glowmap.getContext('2d');
    const k = LS / TILE;
    lc.setTransform(1, 0, 0, 1, 0, 0); gc.setTransform(1, 0, 0, 1, 0, 0);
    lc.globalCompositeOperation = 'source-over';
    lc.clearRect(0, 0, w * LS, h * LS); gc.clearRect(0, 0, w * LS, h * LS);
    const dark = this.def.dark || 0.8;
    lc.fillStyle = `rgba(8,6,26,${dark})`; lc.fillRect(0, 0, w * LS, h * LS);
    lc.globalCompositeOperation = 'destination-out';
    // moonlight outdoors and through glass
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const c = this.tile(x, y);
      if (this.isOutdoor(x, y)) { lc.fillStyle = 'rgba(0,0,0,.42)'; lc.fillRect(x * LS, y * LS, LS, LS); }
      else if (c === '=') { lc.fillStyle = 'rgba(0,0,0,.3)'; lc.fillRect(x * LS - LS / 2, y * LS - LS / 2, LS * 2, LS * 2); }
    }
    lc.setTransform(k, 0, 0, k, 0, 0); gc.setTransform(k, 0, 0, k, 0, 0);
    const N = 120;
    for (const l of this.lamps) {
      if (!this.lampOn(l)) continue;
      const poly = [];
      for (let i = 0; i < N; i++) {
        const a = (i / N) * TAU;
        const d = Math.min(R, this.ray(l.x, l.y, a, R) + 6);
        poly.push(l.x + Math.cos(a) * d, l.y + Math.sin(a) * d);
      }
      for (const [ctx, g] of [[lc, null], [gc, 1]]) {
        ctx.save();
        ctx.beginPath(); ctx.moveTo(poly[0], poly[1]);
        for (let i = 2; i < poly.length; i += 2) ctx.lineTo(poly[i], poly[i + 1]);
        ctx.closePath(); ctx.clip();
        const gr = ctx.createRadialGradient(l.x, l.y, 4, l.x, l.y, R);
        if (g) { gr.addColorStop(0, 'rgba(255,196,110,.55)'); gr.addColorStop(1, 'rgba(255,170,80,0)'); }
        else { gr.addColorStop(0, 'rgba(0,0,0,1)'); gr.addColorStop(0.55, 'rgba(0,0,0,.75)'); gr.addColorStop(1, 'rgba(0,0,0,0)'); }
        ctx.fillStyle = gr; ctx.fillRect(l.x - R, l.y - R, R * 2, R * 2);
        ctx.restore();
      }
    }
    // light value per tile, used by guards to decide how far they can see you
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const cx = x * TILE + TILE / 2, cy = y * TILE + TILE / 2;
      let v = this.isOutdoor(x, y) ? 0.38 : 0.05;
      for (const l of this.lamps) {
        if (!this.lampOn(l)) continue;
        const d = dist(cx, cy, l.x, l.y);
        if (d < R && this.los(l.x, l.y, cx, cy)) v = Math.max(v, 0.15 + 0.85 * (1 - d / R) ** 0.6);
      }
      this.lightGrid[y * w + x] = clamp(v, 0, 1);
    }
  }
  lightAt(x, y) {
    const tx = Math.floor(x / TILE), ty = Math.floor(y / TILE);
    return this.inb(tx, ty) ? this.lightGrid[ty * this.w + tx] : 0;
  }

  // ---------- paths ----------
  findPath(sx, sy, gx, gy, guard) {
    const w = this.w, h = this.h;
    if (!this.inb(gx, gy) || this.solid(gx, gy, guard)) return null;
    if (sx === gx && sy === gy) return [];
    const N = w * h;
    const g = new Float32Array(N).fill(Infinity), came = new Int32Array(N).fill(-1), closed = new Uint8Array(N);
    const heap = [];
    const push = (i, f) => {
      heap.push([f, i]);
      let c = heap.length - 1;
      while (c > 0) { const p = (c - 1) >> 1; if (heap[p][0] <= heap[c][0]) break; [heap[p], heap[c]] = [heap[c], heap[p]]; c = p; }
    };
    const pop = () => {
      const top = heap[0], last = heap.pop();
      if (heap.length) {
        heap[0] = last; let c = 0;
        for (;;) {
          const l = c * 2 + 1, r = l + 1; let m = c;
          if (l < heap.length && heap[l][0] < heap[m][0]) m = l;
          if (r < heap.length && heap[r][0] < heap[m][0]) m = r;
          if (m === c) break; [heap[m], heap[c]] = [heap[c], heap[m]]; c = m;
        }
      }
      return top;
    };
    const hfn = (x, y) => { const dx = Math.abs(x - gx), dy = Math.abs(y - gy); return Math.max(dx, dy) + 0.414 * Math.min(dx, dy); };
    const s = sy * w + sx, goal = gy * w + gx;
    g[s] = 0; push(s, hfn(sx, sy));
    const dirs = [[1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [1, 1, 1.414], [1, -1, 1.414], [-1, 1, 1.414], [-1, -1, 1.414]];
    let guardN = 0;
    while (heap.length && guardN++ < 6000) {
      const [, cur] = pop();
      if (cur === goal) break;
      if (closed[cur]) continue;
      closed[cur] = 1;
      const cx = cur % w, cy = (cur / w) | 0;
      for (const [dx, dy, cost] of dirs) {
        const nx = cx + dx, ny = cy + dy;
        if (!this.inb(nx, ny) || this.solid(nx, ny, guard)) continue;
        if (dx && dy && (this.solid(cx + dx, cy, guard) || this.solid(cx, cy + dy, guard))) continue;
        const ni = ny * w + nx, ng = g[cur] + cost;
        if (ng < g[ni]) { g[ni] = ng; came[ni] = cur; push(ni, ng + hfn(nx, ny)); }
      }
    }
    if (came[goal] < 0) return null;
    const path = [];
    for (let c = goal; c !== s; c = came[c]) path.push({ x: (c % w) * TILE + TILE / 2, y: ((c / w) | 0) * TILE + TILE / 2 });
    return path.reverse();
  }
}
