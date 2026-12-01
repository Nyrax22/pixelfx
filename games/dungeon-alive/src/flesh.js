// The heart is the dungeon's body, not an ornament: an artery runs from it up the whole road and
// every beat sends blood along it to the traps; veins spread over the walls of its hall; tendrils
// around it sway, track intruders and lash whoever comes close; an eye on it watches the front.
// All of it is drawn in world units on the renderer's canvas (2 pixels per unit).

import { WP, wpXY, HEART_WP } from "./map.js";
import { ROUTE } from "./td.js";
import { hollowAt } from "./phys.js";

const H = (a, b) => { let h = (a * 374761393 + b * 668265263) | 0; h = Math.imul(h ^ (h >>> 13), 1274126177); return ((h ^ (h >>> 16)) >>> 0) / 4294967296; };

// the artery: points along the road from the heart back toward the gate, every 3 units
const ART = (() => {
  const pts = [];
  let d = 0;
  for (let i = ROUTE.length - 1; i > 0; i--) {
    const A = WP[ROUTE[i]], B = WP[ROUTE[i - 1]], L = Math.hypot(B.x - A.x, B.y - A.y);
    for (let s = 0; s < L; s += 3) pts.push({ x: A.x + ((B.x - A.x) * s) / L, y: A.y + ((B.y - A.y) * s) / L, d: d + s, i });
    d += L;
  }
  return pts;
})();
const distOf = new Map();
for (const p of ART) if (!distOf.has(p.i)) distOf.set(p.i, p.d);
const routeIdx = new Map(ROUTE.map((w, i) => [w, i]));
const towerDist = (t) => distOf.get(routeIdx.get(t.w)) ?? 0;

export function createFlesh() {
  const [hx, hy] = wpXY(HEART_WP);
  // tendrils rooted around the heart's base
  const tendrils = [-44, -32, -20, 20, 32, 44].map((dx, k) => ({
    rx: hx + dx, ry: hy + 1, len: 34 + H(k, 1) * 18, ang: -Math.PI / 2 + (dx < 0 ? -1 : 1) * (0.35 + H(k, 2) * 0.35),
    ph: H(k, 3) * 6, strike: null, side: dx < 0 ? -1 : 1,
  }));
  // veins over the walls of the heart's hall, generated once
  let veins = null;
  const pulses = [];
  let lastBeat = 0;
  const glow = new Map();
  const eye = { blink: 0, next: 2, px: 0, py: 0 };

  function makeVeins(rooms, cy) {
    const out = [], R = (a, b) => H(a * 7 + 3, b * 13 + 5);
    const grow = (x, y, ang, len, w, depth, seed) => {
      let px = x, py = y;
      const seg = [];
      for (let s = 0; s < len; s += 4) {
        ang += (R(seed, s) - 0.5) * 0.6;
        const nx = px + Math.cos(ang) * 4, ny = py + Math.sin(ang) * 4;
        if (!hollowAt(rooms, nx, ny) || !hollowAt(rooms, nx, ny + 3)) break;
        seg.push([px, py, nx, ny, w * (1 - s / len) + 0.6, s]);
        px = nx; py = ny;
        if (depth < 2 && R(seed + 9, s) < 0.12) grow(px, py, ang + (R(seed, s + 1) < 0.5 ? -0.9 : 0.9), len * 0.5, w * 0.6, depth + 1, seed * 3 + s);
      }
      out.push(seg);
    };
    for (let k = 0; k < 11; k++) {
      const a = -Math.PI + (k / 10) * Math.PI + (R(k, 0) - 0.5) * 0.3;
      grow(hx + Math.cos(a) * 20, cy + Math.sin(a) * 16, a, 50 + R(k, 1) * 80, 2.4, 0, k + 1);
    }
    return out;
  }

  // the spreading flesh: veins and pustules grown up the walls from the artery, revealed from the
  // heart outward as the dungeon levels up
  let creep = null;
  function makeCreep(rooms) {
    const out = [], R = (a, b) => H(a * 11 + 7, b * 17 + 3), total = ART[ART.length - 1].d;
    for (let k = 0; k * 14 < ART.length; k++) {
      const p = ART[k * 14 + Math.floor(R(k, 0) * 6)];
      if (!p) continue;
      const segs = [];
      let x = p.x, y = p.y - 1, ang = -Math.PI / 2 + (R(k, 1) - 0.5) * 1.6;
      const len = 14 + R(k, 2) * 40;
      for (let s2 = 0; s2 < len; s2 += 3) {
        ang += (R(k, s2) - 0.5) * 0.7;
        const nx = x + Math.cos(ang) * 3, ny = y + Math.sin(ang) * 3;
        if (!hollowAt(rooms, nx, ny) || !hollowAt(rooms, nx, ny - 2)) break;
        segs.push([x, y, nx, ny, 1.6 * (1 - s2 / len) + 0.5]);
        x = nx; y = ny;
      }
      const lumps = [];
      for (let j = 0; j < 3; j++) { const q = segs[Math.floor(R(k, 50 + j) * segs.length)]; if (q) lumps.push([q[2] + (R(k, 60 + j) - 0.5) * 4, q[3], 1.2 + R(k, 70 + j) * 2]); }
      out.push({ f: p.d / total, segs, lumps, ph: R(k, 9) * 6 });
    }
    return out;
  }

  return {
    /** The flesh creeping up the cave walls: how far it has spread is how much the dungeon has grown. */
    drawCreep(g, run, t, pulse) {
      creep ??= makeCreep(run.rooms);
      const reach = Math.min(1.05, 0.08 + (run.lvl - 1) / 22);
      for (const c of creep) {
        if (c.f > reach) continue;
        const grow = Math.min(1, (reach - c.f) / 0.06);
        const n = Math.ceil(c.segs.length * grow);
        for (let i = 0; i < n; i++) {
          const [x0, y0, x1, y1, w] = c.segs[i];
          g.strokeStyle = "#1a0408"; g.lineWidth = w + 1; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
          g.strokeStyle = `rgb(${96 + pulse * 70 | 0},14,28)`; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
        }
        if (grow >= 1) for (const [lx, ly, r] of c.lumps) {
          const b = 1 + Math.sin(t * 3 + c.ph + lx) * 0.12;
          g.fillStyle = "#1a0408"; g.beginPath(); g.ellipse(lx, ly, r * b + 0.6, r * 0.8 * b + 0.6, 0, 0, Math.PI * 2); g.fill();
          g.fillStyle = "#6a1424"; g.beginPath(); g.ellipse(lx, ly, r * b, r * 0.8 * b, 0, 0, Math.PI * 2); g.fill();
          g.fillStyle = "#c8505e"; g.fillRect(lx - r * 0.4, ly - r * 0.4, 0.8, 0.8);
        }
      }
    },
    /** Behind the heart: veins on the walls, brightening outward with each beat. */
    drawWalls(g, run, t, pulse, cy) {
      veins ??= makeVeins(run.rooms, cy);
      for (const seg of veins) for (const [x0, y0, x1, y1, w, s] of seg) {
        const wave = Math.max(0, 1 - Math.abs(((t * 1.6) % 1.6) * 70 - s) / 18) * pulse;
        g.strokeStyle = "#1a0408"; g.lineWidth = w + 1.2; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
        g.strokeStyle = `rgb(${90 + wave * 165 | 0},${10 + wave * 40 | 0},${24 + wave * 30 | 0})`; g.lineWidth = w; g.beginPath(); g.moveTo(x0, y0); g.lineTo(x1, y1); g.stroke();
      }
    },
    /** The artery along the floor and the blood running up it on every beat. */
    drawArtery(g, run, t, beat, lights) {
      const far = Math.max(140, ...run.cards.map((c) => towerDist(c) + 20));
      // a new pulse leaves the heart on each beat
      if (Math.floor(beat) !== lastBeat) { lastBeat = Math.floor(beat); pulses.push({ d: 0, hit: new Set() }); }
      g.lineCap = "round";
      for (const [lw, col, oy] of [[3.2, "#1a0306", 0], [2, "#5a0a14", 0], [0.8, "#a8202c", -0.6]]) {
        g.strokeStyle = col; g.lineWidth = lw; g.beginPath();
        let first = true;
        for (const p of ART) {
          if (p.d > far) break;
          const wob = Math.sin(p.d * 0.09 + t * 2) * 0.7;
          if (first) { g.moveTo(p.x, p.y + 1.5 + wob + oy); first = false; } else g.lineTo(p.x, p.y + 1.5 + wob + oy);
        }
        g.stroke();
      }
      // a capillary up to each trap
      for (const c of run.cards) {
        const [x, y] = wpXY(c.w), gl = glow.get(c.uid) ?? 0;
        g.strokeStyle = gl > 0 ? "#ff4a5a" : "#5a0a14"; g.lineWidth = 1.2;
        g.beginPath(); g.moveTo(x - 4, y + 2); g.quadraticCurveTo(x - 6, y - 2, x - 3, y - 6); g.stroke();
      }
      for (const p of pulses) {
        p.d += 230 / 60;
        const q = ART[Math.min(ART.length - 1, Math.floor(p.d / 3))];
        if (!q || p.d > far) { p.dead = true; continue; }
        const wob = Math.sin(q.d * 0.09 + t * 2) * 0.7;
        g.fillStyle = "#ff3a4a"; g.fillRect(Math.round(q.x) - 2, Math.round(q.y + 0.5 + wob), 4, 2);
        g.fillStyle = "#ffb0b0"; g.fillRect(Math.round(q.x), Math.round(q.y + 0.5 + wob), 1, 1);
        lights.push({ x: q.x, y: q.y, r: 10, color: "255,40,60", life: 0.03, max: 0.03 });
        for (const c of run.cards) if (!p.hit.has(c.uid) && towerDist(c) <= p.d) { p.hit.add(c.uid); glow.set(c.uid, 0.3); }
      }
      for (let i = pulses.length - 1; i >= 0; i--) if (pulses[i].dead) pulses.splice(i, 1);
      for (const [k, v] of glow) glow.set(k, v - 1 / 60);
    },
    /** How brightly the blood just reached a trap (0..0.3). */
    glowOf(uid) { return Math.max(0, glow.get(uid) ?? 0); },
    /** Tendrils: sway, lean toward the nearest intruder, strike when told. */
    lash(x, y) {
      let best = tendrils[0], bd = Infinity;
      for (const td of tendrils) { const d = Math.hypot(td.rx - x, td.ry - y); if (d < bd && !td.strike) { bd = d; best = td; } }
      best.strike = { x, y: y - 14, t: 0 };
    },
    drawTendrils(g, run, t, pulse, near) {
      for (const td of tendrils) {
        let tx, ty, k = 0;
        const sway = Math.sin(t * 1.7 + td.ph) * 0.25 + Math.sin(t * 3.1 + td.ph * 2) * 0.08;
        let ang = td.ang + sway, len = td.len * (1 + pulse * 0.05);
        if (near && !td.strike) { const want = Math.atan2(near[1] - 18 - td.ry, near[0] - td.rx); ang += Math.max(-0.5, Math.min(0.5, want - ang)) * 0.4; }
        tx = td.rx + Math.cos(ang) * len; ty = td.ry + Math.sin(ang) * len;
        if (td.strike) {
          const s = td.strike; s.t += 1 / 60;
          k = s.t < 0.1 ? s.t / 0.1 : s.t < 0.2 ? 1 : Math.max(0, 1 - (s.t - 0.2) / 0.3);
          tx += (s.x - tx) * k; ty += (s.y - ty) * k;
          if (s.t > 0.5) td.strike = null;
        }
        // a curved limb: quadratic from root to tip, thick at the root
        const mx = (td.rx + tx) / 2, my = (td.ry + ty) / 2, nx = -(ty - td.ry), ny = tx - td.rx, nl = Math.hypot(nx, ny) || 1;
        const bend = (Math.sin(t * 2.3 + td.ph) * 6 + 5 * td.side) * (1 - k * 0.7);
        const cx = mx + (nx / nl) * bend, cy = my + (ny / nl) * bend;
        const N = 14;
        let px = td.rx, py = td.ry;
        for (let i = 1; i <= N; i++) {
          const u = i / N, x = (1 - u) * (1 - u) * td.rx + 2 * (1 - u) * u * cx + u * u * tx, y = (1 - u) * (1 - u) * td.ry + 2 * (1 - u) * u * cy + u * u * ty;
          const w = 5.5 * (1 - u) + 1;
          g.strokeStyle = "#0a0306"; g.lineWidth = w + 1.6; g.beginPath(); g.moveTo(px, py); g.lineTo(x, y); g.stroke();
          g.strokeStyle = k > 0.5 ? "#8a1424" : "#4e0e1c"; g.lineWidth = w; g.beginPath(); g.moveTo(px, py); g.lineTo(x, y); g.stroke();
          if (w > 2) { g.strokeStyle = "#7a1a2a"; g.lineWidth = Math.max(0.6, w * 0.3); g.beginPath(); g.moveTo(px - (nx / nl) * w * 0.25, py - (ny / nl) * w * 0.25); g.lineTo(x - (nx / nl) * w * 0.25, y - (ny / nl) * w * 0.25); g.stroke(); }
          if (i % 2 === 0 && w > 2) { g.fillStyle = "#c8505e"; g.fillRect(Math.round(x + (nx / nl) * w * 0.3), Math.round(y + (ny / nl) * w * 0.3), 1, 1); }
          px = x; py = y;
        }
        g.fillStyle = "#ff3a4a"; g.fillRect(Math.round(tx) - 1, Math.round(ty) - 1, 2, 2);
      }
    },
    /** An eye on the heart that tracks the intruder nearest the heart, and blinks. */
    drawEye(g, run, t, hx, cy, size, hurt, awake) {
      eye.next -= 1 / 60;
      if (eye.next <= 0) { eye.blink = 0.18; eye.next = 2.5 + H(Math.floor(t), 9) * 3; }
      if (eye.blink > 0) eye.blink -= 1 / 60;
      let tgx = hx, tgy = cy + 20;
      let bd = Infinity;
      for (const a of run.advs) { if (a.dead || a.out) continue; const [x, y] = a.fly ? [a.fly.x, a.fly.y] : [WP[a.cell].x, WP[a.cell].y]; const d = Math.hypot(x - hx, y - cy); if (d < bd) { bd = d; tgx = x; tgy = y - 16; } }
      const dx = tgx - hx, dy = tgy - cy, dl = Math.hypot(dx, dy) || 1;
      eye.px += ((dx / dl) * 2.2 - eye.px) * 0.15; eye.py += ((dy / dl) * 1.2 - eye.py) * 0.15;
      const W = size, Hh = size * 0.55, open = eye.blink > 0 ? Math.abs(eye.blink - 0.09) / 0.09 : hurt ? 1.25 : 1;
      const x0 = Math.round(hx - W / 2), y0 = Math.round(cy - Hh / 2);
      g.save();
      g.beginPath(); g.ellipse(hx, cy, W / 2, (Hh / 2) * open, 0, 0, Math.PI * 2); g.clip();
      g.fillStyle = awake ? "#ffd0a0" : "#e8d8c0"; g.fillRect(x0 - 1, y0 - 1, W + 2, Hh + 2);
      g.fillStyle = "#c8102a"; g.beginPath(); g.ellipse(hx + eye.px, cy + eye.py, Hh * 0.42, Hh * 0.42, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = awake ? "#ffe060" : "#ff8a3a"; g.beginPath(); g.ellipse(hx + eye.px, cy + eye.py, Hh * 0.3, Hh * 0.3, 0, 0, Math.PI * 2); g.fill();
      g.fillStyle = "#050204"; g.fillRect(Math.round(hx + eye.px) - 0.5, Math.round(cy + eye.py - Hh * 0.32), 1.2, Hh * 0.64);
      g.fillStyle = "rgba(255,255,255,0.8)"; g.fillRect(Math.round(hx + eye.px - Hh * 0.18), Math.round(cy + eye.py - Hh * 0.2), 1, 1);
      g.restore();
      // fleshy lids
      g.strokeStyle = "#2a0610"; g.lineWidth = 1.6;
      g.beginPath(); g.ellipse(hx, cy, W / 2 + 0.6, (Hh / 2) * open + 0.6, 0, 0, Math.PI * 2); g.stroke();
      g.strokeStyle = "#7a1a26"; g.lineWidth = 0.8;
      g.beginPath(); g.ellipse(hx, cy, W / 2 + 1.4, (Hh / 2) * open + 1.4, 0, Math.PI * 1.1, Math.PI * 1.9); g.stroke();
    },
  };
}
