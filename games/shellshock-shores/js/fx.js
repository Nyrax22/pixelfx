'use strict';
// ---------- particles, floating text, shockwaves ----------
const FX = {
  list: [], texts: [], rings: [],
  clear() { this.list.length = 0; this.texts.length = 0; this.rings.length = 0; },
  add(o) { if (this.list.length > 1600) this.list.shift(); o.t = 0; this.list.push(o); return o; },

  explosion(x, y, r, colors, terrain) {
    const big = r / 26;
    this.rings.push({ x, y, r: 2, max: r * 1.6, t: 0, life: 0.32, c: '#ffffff' });
    this.rings.push({ x, y, r: 2, max: r * 1.15, t: 0, life: 0.22, c: '#fff2a0' });
    // flash core
    this.add({ k: 'flash', x, y, r: r * 1.1, life: 0.12 });
    // fireballs
    for (let i = 0; i < 14 * big; i++) {
      const a = rnd(0, TAU), s = rnd(10, 70) * big;
      this.add({ k: 'fire', x: x + Math.cos(a) * r * 0.3, y: y + Math.sin(a) * r * 0.3, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 20, life: rnd(0.25, 0.55), s: rnd(3, 6) * Math.sqrt(big) });
    }
    // smoke
    for (let i = 0; i < 10 * big; i++) {
      const a = rnd(0, TAU), s = rnd(5, 30) * big;
      this.add({ k: 'smoke', x: x + Math.cos(a) * r * 0.5, y: y + Math.sin(a) * r * 0.5, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 18, life: rnd(0.8, 1.6), s: rnd(4, 8) * Math.sqrt(big), delay: rnd(0.05, 0.2) });
    }
    // sparks
    for (let i = 0; i < 18 * big; i++) {
      const a = rnd(0, TAU), s = rnd(90, 260) * Math.sqrt(big);
      this.add({ k: 'spark', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s - 60, life: rnd(0.25, 0.7) });
    }
    // terrain debris
    for (let i = 0; i < 26 * big; i++) {
      const a = rnd(-Math.PI, 0) + rnd(-0.4, 0.4), s = rnd(60, 220) * Math.sqrt(big);
      this.add({ k: 'chip', x: x + rnd(-r, r) * 0.5, y: y + rnd(-r, r) * 0.5, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rnd(0.8, 1.8), c: pick(colors), terrain });
    }
  },
  splash(x, y, n, waterCols) {
    for (let i = 0; i < n; i++) {
      const a = -Math.PI / 2 + rnd(-0.6, 0.6), s = rnd(60, 200);
      this.add({ k: 'drop', x: x + rnd(-4, 4), y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rnd(0.5, 1.1), c: i % 3 ? waterCols[3] : waterCols[2] });
    }
    this.rings.push({ x, y, r: 2, max: 18, t: 0, life: 0.4, c: waterCols[3], flat: true });
  },
  bubbles(x, y, n) { for (let i = 0; i < n; i++) this.add({ k: 'bubble', x: x + rnd(-5, 5), y: y + rnd(0, 6), vx: rnd(-6, 6), vy: rnd(-40, -15), life: rnd(0.6, 1.4) }); },
  puff(x, y, n, c) { for (let i = 0; i < n; i++) this.add({ k: 'dust', x: x + rnd(-4, 4), y, vx: rnd(-30, 30), vy: rnd(-25, -5), life: rnd(0.3, 0.6), c: c || '#f5e6c8', s: rnd(1.5, 3) }); },
  zap(x0, y0, x1, y1) { this.add({ k: 'bolt', x: x0, y: y0, x1, y1, life: 0.35, seed: Math.random() * 1000 }); },
  text(x, y, s, c, big) { this.texts.push({ x, y, s: String(s), c: c || '#ffffff', t: 0, life: big ? 1.6 : 1.2, big: !!big }); },
  trail(x, y, c) { this.add({ k: 'trail', x, y, vx: 0, vy: 0, life: 0.35, c }); },

  update(dt, waterY) {
    const L = this.list;
    for (let i = L.length - 1; i >= 0; i--) {
      const p = L[i];
      if (p.delay > 0) { p.delay -= dt; continue; }
      p.t += dt;
      if (p.t >= p.life) { L.splice(i, 1); continue; }
      switch (p.k) {
        case 'fire': p.vx *= 0.9; p.vy = p.vy * 0.9 - 40 * dt; break;
        case 'smoke': p.vx *= 0.96; p.vy = p.vy * 0.96 - 12 * dt; break;
        case 'spark': p.vy += 500 * dt; break;
        case 'drop': p.vy += 600 * dt; if (p.y > waterY + 2 && p.vy > 0) p.t = p.life; break;
        case 'bubble': p.vx += rnd(-30, 30) * dt; break;
        case 'dust': p.vx *= 0.9; p.vy *= 0.92; break;
        case 'chip':
          p.vy += 600 * dt;
          if (p.terrain && p.vy > 0 && p.terrain.solid(p.x + p.vx * dt, p.y + p.vy * dt)) { p.vy *= -0.3; p.vx *= 0.5; if (Math.abs(p.vy) < 20) { p.vy = 0; p.vx = 0; } }
          if (p.y > waterY) { p.vx *= 0.8; p.vy = Math.min(p.vy, 30); }
          break;
        case 'ember': p.vx += rnd(-40, 40) * dt; break;
        default: break;
      }
      p.x += (p.vx || 0) * dt; p.y += (p.vy || 0) * dt;
    }
    for (let i = this.texts.length - 1; i >= 0; i--) { const t = this.texts[i]; t.t += dt; t.y -= (t.big ? 18 : 26) * dt * (1 - t.t / t.life); if (t.t > t.life) this.texts.splice(i, 1); }
    for (let i = this.rings.length - 1; i >= 0; i--) { const r = this.rings[i]; r.t += dt; if (r.t > r.life) this.rings.splice(i, 1); }
  },

  draw(ctx) {
    for (const p of this.list) {
      if (p.delay > 0) continue;
      const k = p.t / p.life, x = Math.round(p.x), y = Math.round(p.y);
      switch (p.k) {
        case 'flash': ctx.fillStyle = 'rgba(255,250,220,' + (1 - k) + ')'; ctx.beginPath(); ctx.arc(p.x, p.y, p.r * (0.7 + k * 0.5), 0, TAU); ctx.fill(); break;
        case 'fire': {
          const s = Math.max(1, Math.round(p.s * (1 - k * 0.6)));
          ctx.fillStyle = k < 0.2 ? '#ffffff' : k < 0.4 ? '#ffe14d' : k < 0.65 ? '#ff9a2a' : k < 0.85 ? '#e84a2a' : '#6a3030';
          ctx.fillRect(x - (s >> 1), y - (s >> 1), s, s); break;
        }
        case 'smoke': {
          const s = Math.round(p.s * (0.6 + k * 0.9));
          ctx.fillStyle = 'rgba(70,60,70,' + (0.55 * (1 - k)) + ')'; ctx.fillRect(x - (s >> 1), y - (s >> 1), s, s);
          ctx.fillStyle = 'rgba(130,120,130,' + (0.35 * (1 - k)) + ')'; ctx.fillRect(x - (s >> 1), y - (s >> 1), s - 1, 1); break;
        }
        case 'spark': ctx.fillStyle = k < 0.5 ? '#fff6c0' : '#ffb03a'; ctx.fillRect(x, y, 1, 1); ctx.fillRect(Math.round(p.x - p.vx * 0.012), Math.round(p.y - p.vy * 0.012), 1, 1); break;
        case 'chip': ctx.fillStyle = p.c; ctx.fillRect(x, y, k > 0.85 && (p.t * 20 | 0) % 2 ? 0 : 1, 1); if (p.life > 1.3) ctx.fillRect(x + 1, y, 1, 1); break;
        case 'drop': ctx.fillStyle = p.c; ctx.fillRect(x, y, 1, 2); break;
        case 'bubble': ctx.strokeStyle = 'rgba(220,250,255,' + (1 - k) + ')'; ctx.lineWidth = 1; ctx.strokeRect(x - 1 + 0.5, y - 1 + 0.5, 2, 2); break;
        case 'dust': { const s = Math.round(p.s * (1 + k)); ctx.fillStyle = p.c; ctx.globalAlpha = 0.7 * (1 - k); ctx.fillRect(x - (s >> 1), y - (s >> 1), s, s); ctx.globalAlpha = 1; break; }
        case 'trail': ctx.fillStyle = p.c; ctx.globalAlpha = 0.6 * (1 - k); ctx.fillRect(x, y, 1, 1); ctx.globalAlpha = 1; break;
        case 'ember': ctx.fillStyle = k < 0.5 ? '#ffd04a' : '#ff6a2a'; ctx.fillRect(x, y, 1, 1); break;
        case 'bolt': {
          ctx.strokeStyle = (p.t * 30 | 0) % 2 ? '#fff6a0' : '#a8f0ff'; ctx.lineWidth = 1.5; ctx.beginPath(); ctx.moveTo(p.x, p.y);
          const n = 7; const r = makeRng((p.seed + (p.t * 20 | 0)) | 0);
          for (let i = 1; i < n; i++) { const t = i / n; ctx.lineTo(lerp(p.x, p.x1, t) + r.range(-6, 6), lerp(p.y, p.y1, t) + r.range(-6, 6)); }
          ctx.lineTo(p.x1, p.y1); ctx.stroke(); break;
        }
        default: break;
      }
    }
    for (const r of this.rings) {
      const k = r.t / r.life, rad = lerp(r.r, r.max, 1 - Math.pow(1 - k, 2));
      ctx.strokeStyle = r.c; ctx.globalAlpha = 1 - k; ctx.lineWidth = Math.max(1, 3 * (1 - k));
      ctx.beginPath(); if (r.flat) ctx.ellipse(r.x, r.y, rad, rad * 0.25, 0, 0, TAU); else ctx.arc(r.x, r.y, rad, 0, TAU); ctx.stroke(); ctx.globalAlpha = 1;
    }
  },

  drawTexts(ctx, toScreen, scale) {
    for (const t of this.texts) {
      const k = t.t / t.life, s = toScreen(t.x, t.y);
      const pop = t.t < 0.15 ? easeOutBack(t.t / 0.15) : 1;
      const size = Math.round((t.big ? 30 : 20) * scale * pop);
      ctx.globalAlpha = k > 0.75 ? (1 - k) / 0.25 : 1;
      ctx.font = size + 'px "Luckiest Guy", Impact, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.lineWidth = Math.max(3, size * 0.22); ctx.strokeStyle = '#22142a'; ctx.lineJoin = 'round';
      ctx.strokeText(t.s, s.x, s.y); ctx.fillStyle = t.c; ctx.fillText(t.s, s.x, s.y);
      ctx.globalAlpha = 1;
    }
  },
};
