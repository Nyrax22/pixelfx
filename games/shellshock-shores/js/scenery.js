'use strict';
// ---------- sky, far islands, clouds, ambient life and the sea ----------
class Scenery {
  constructor(biomeId, w, h, seed) {
    this.b = BIOMES[biomeId]; this.id = biomeId; this.w = w; this.h = h; this.t = 0;
    const N = makeNoise(seed * 3 + 11), R = makeRng(seed + 99);
    this.layers = [0.25, 0.5].map((par, li) => {
      const pts = [], span = w + 900;
      for (let x = -300; x <= span; x += 4) {
        let y = 0.55 + (N.fbm1(x / (li ? 90 : 140) + li * 40, 4) - 0.5) * 1.1;
        if (biomeId === 'volcano' && li === 0) y -= Math.exp(-Math.pow((x - span * 0.45) / 120, 2)) * 0.9;
        if (biomeId === 'ice') y += (N.n1(x / 7 + li * 9) > 0.7 ? -0.12 : 0);
        pts.push([x, y]);
      }
      return { par, pts, col: li ? this.b.far2 : this.b.far };
    });
    this.clouds = [];
    for (let i = 0; i < 9; i++) this.clouds.push({ x: R.range(-200, w + 400), y: R.range(-60, 120), s: R.range(0.6, 1.5), puffs: Array.from({ length: R.int(3, 6) }, () => [R.range(-14, 14), R.range(-4, 4), R.range(5, 10)]) });
    this.amb = [];
    for (let i = 0; i < 60; i++) this.amb.push({ x: R.range(0, w), y: R.range(-100, h), p: R.range(0, TAU), s: R.range(0.5, 1.5) });
    this.stars = [];
    if (this.b.sun === 'moon' || this.b.sun === 'aurora') for (let i = 0; i < 70; i++) this.stars.push([R(), R() * 0.6, R()]);
    this.skyKey = ''; this.skyGrad = null;
  }

  update(dt, wind) {
    this.t += dt;
    for (const c of this.clouds) { c.x += (4 + wind * 14) * dt * c.s; if (c.x > this.w + 500) c.x = -300; if (c.x < -320) c.x = this.w + 480; }
    for (const a of this.amb) {
      switch (this.b.amb) {
        case 'snow': a.y += 14 * a.s * dt; a.x += (wind * 30 + Math.sin(this.t + a.p) * 6) * dt; if (a.y > this.h) { a.y = -100; a.x = rnd(0, this.w); } break;
        case 'embers': a.y -= 16 * a.s * dt; a.x += (wind * 20 + Math.sin(this.t * 2 + a.p) * 10) * dt; if (a.y < -100) { a.y = this.h; a.x = rnd(0, this.w); } break;
        case 'bubbles': a.y -= 8 * a.s * dt; if (a.y < -100) { a.y = this.h; } break;
        default: a.x += Math.sin(this.t * 0.7 + a.p) * 6 * dt; a.y += Math.cos(this.t * 0.9 + a.p) * 5 * dt; break;
      }
    }
  }

  drawSky(ctx, cw, ch, cam) {
    const key = cw + 'x' + ch;
    if (key !== this.skyKey) { this.skyKey = key; const g = ctx.createLinearGradient(0, 0, 0, ch); g.addColorStop(0, this.b.sky[0]); g.addColorStop(1, this.b.sky[1]); this.skyGrad = g; }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = this.skyGrad; ctx.fillRect(0, 0, cw, ch);
    for (const s of this.stars) { ctx.fillStyle = 'rgba(255,255,255,' + (0.35 + 0.5 * Math.abs(Math.sin(this.t * 1.3 + s[2] * 9))) + ')'; const z = cam.z > 3 ? 2 : 1; ctx.fillRect(Math.round(s[0] * cw), Math.round(s[1] * ch), z, z); }
    const sx = cw * 0.78 - cam.x * cam.z * 0.03, sy = ch * 0.2 - cam.y * cam.z * 0.03, R = Math.min(cw, ch) * 0.07;
    switch (this.b.sun) {
      case 'sun': this.glowDisc(ctx, sx, sy, R, '#fff6c8', 'rgba(255,240,170,'); break;
      case 'sunset': this.glowDisc(ctx, sx, ch * 0.42, R * 1.3, '#ffd08a', 'rgba(255,170,120,'); break;
      case 'moon': this.glowDisc(ctx, sx, sy, R * 0.8, '#f4ecff', 'rgba(220,200,255,'); ctx.fillStyle = 'rgba(180,160,220,0.5)'; ctx.beginPath(); ctx.arc(sx - R * 0.25, sy - R * 0.1, R * 0.18, 0, TAU); ctx.arc(sx + R * 0.2, sy + R * 0.25, R * 0.12, 0, TAU); ctx.fill(); break;
      case 'volcano': this.glowDisc(ctx, sx, sy, R * 0.7, '#ffb07a', 'rgba(255,120,60,'); break;
      case 'aurora': {
        for (let k = 0; k < 3; k++) {
          ctx.beginPath();
          for (let i = 0; i <= 40; i++) { const x = i / 40 * cw, y = ch * (0.16 + k * 0.07) + Math.sin(i * 0.4 + this.t * 0.5 + k) * ch * 0.04; i ? ctx.lineTo(x, y) : ctx.moveTo(x, y); }
          ctx.strokeStyle = ['rgba(80,255,170,0.18)', 'rgba(120,200,255,0.14)', 'rgba(200,120,255,0.12)'][k]; ctx.lineWidth = ch * 0.05; ctx.stroke();
        }
        break;
      }
      default: break;
    }
  }
  glowDisc(ctx, x, y, r, c, glow) {
    const g = ctx.createRadialGradient(x, y, r * 0.5, x, y, r * 3.2); g.addColorStop(0, glow + '0.55)'); g.addColorStop(1, glow + '0)');
    ctx.fillStyle = g; ctx.fillRect(x - r * 3.2, y - r * 3.2, r * 6.4, r * 6.4);
    ctx.fillStyle = c; ctx.beginPath(); ctx.arc(x, y, r, 0, TAU); ctx.fill();
  }

  drawFar(ctx, cam, cw, ch, waterY) {
    for (const L of this.layers) {
      const z = cam.z, ox = -cam.x * L.par, base = waterY + 2;
      ctx.setTransform(z, 0, 0, z, (ox - cam.x * (1 - L.par)) * z + 0, 0);
      // y mapping: layer sits on the horizon line at water level, scaled by parallax
      const ty = (base - cam.y) * z, hgt = ch * (L.par < 0.4 ? 0.34 : 0.24);
      ctx.setTransform(1, 0, 0, 1, 0, 0);
      ctx.fillStyle = L.col; ctx.beginPath(); ctx.moveTo(0, ch);
      for (const [x, y] of L.pts) {
        const sx = (x - cam.x * L.par) * z;
        if (sx < -20 || sx > cw + 20) continue;
        ctx.lineTo(sx, ty - (1 - y) * hgt);
      }
      ctx.lineTo(cw, ch); ctx.closePath(); ctx.fill();
    }
    // clouds
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = this.b.clouds;
    for (const c of this.clouds) {
      const z = cam.z, sx = (c.x - cam.x * 0.35) * z, sy = (c.y - cam.y * 0.3) * z;
      if (sx < -200 || sx > cw + 200) continue;
      ctx.globalAlpha = 0.85;
      for (const [dx, dy, r] of c.puffs) { const rr = r * c.s * z; ctx.fillRect(Math.round(sx + dx * c.s * z - rr), Math.round(sy + dy * c.s * z - rr * 0.6), Math.round(rr * 2), Math.round(rr * 1.2)); }
      ctx.globalAlpha = 1;
    }
  }

  drawAmbient(ctx) {
    const kind = this.b.amb;
    for (const a of this.amb) {
      const x = Math.round(a.x), y = Math.round(a.y);
      switch (kind) {
        case 'snow': ctx.fillStyle = '#ffffff'; ctx.fillRect(x, y, 1, 1); break;
        case 'embers': ctx.fillStyle = (a.p * 10 | 0) % 2 ? '#ffb03a' : '#ff6a2a'; ctx.fillRect(x, y, 1, 1); break;
        case 'fireflies': { const k = 0.5 + 0.5 * Math.sin(this.t * 3 + a.p * 5); if (k > 0.4) { ctx.fillStyle = 'rgba(220,255,140,' + k + ')'; ctx.fillRect(x, y, 1, 1); } break; }
        case 'bubbles': ctx.strokeStyle = 'rgba(255,255,255,0.35)'; ctx.lineWidth = 1; ctx.strokeRect(x + 0.5, y + 0.5, 2, 2); break;
        default: { const k = Math.sin(this.t * 2 + a.p * 7); if (k > 0.85) { ctx.fillStyle = '#ffffff'; ctx.fillRect(x, y, 1, 1); } break; }
      }
    }
  }

  drawWater(ctx, x0, x1, waterY, bottom) {
    const W = this.b.water, t = this.t;
    x0 = Math.floor(x0 / 2) * 2; x1 = Math.ceil(x1);
    ctx.globalAlpha = 0.82;
    for (let x = x0; x < x1; x += 2) {
      const y = Math.round(waterY + Math.sin(x * 0.045 + t * 1.8) * 1.6 + Math.sin(x * 0.12 - t * 2.6) * 0.8);
      ctx.fillStyle = W[1]; ctx.fillRect(x, y, 2, 6);
      ctx.fillStyle = W[0]; ctx.fillRect(x, y + 6, 2, bottom - y);
      ctx.fillStyle = W[2]; ctx.fillRect(x, y, 2, 2);
    }
    ctx.globalAlpha = 1;
    for (let x = x0; x < x1; x += 2) {
      const y = Math.round(waterY + Math.sin(x * 0.045 + t * 1.8) * 1.6 + Math.sin(x * 0.12 - t * 2.6) * 0.8);
      if (Math.sin(x * 0.31 + t * 3.1) > 0.82) { ctx.fillStyle = W[3]; ctx.fillRect(x, y - 1, 2, 1); }
      if (Math.sin(x * 0.07 - t * 0.9 + Math.sin(x * 0.02)) > 0.97) { ctx.fillStyle = W[3]; ctx.fillRect(x, y + 4 + ((x * 7) % 9), 3, 1); }
    }
  }
}
