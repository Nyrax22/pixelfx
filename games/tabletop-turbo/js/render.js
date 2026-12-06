'use strict';
// ---------- rendering: car sprites, world view, item icons, minimap ----------
const SPR = 3; // sprite supersampling
const Render = {
  cv: null, ctx: null, dpr: 1, W: 0, H: 0,
  cache: new Map(),

  init(cv) { this.cv = cv; this.ctx = cv.getContext('2d'); this.resize(); },
  resize(quality) {
    const q = quality || this.quality || 'high';
    this.quality = q;
    const maxDpr = q === 'low' ? 1 : q === 'medium' ? 1.5 : 2;
    this.dpr = Math.min(window.devicePixelRatio || 1, maxDpr);
    this.W = window.innerWidth; this.H = window.innerHeight;
    this.cv.width = Math.round(this.W * this.dpr); this.cv.height = Math.round(this.H * this.dpr);
  },

  // ---- cars: drawn facing +x, centered ----
  carSprite(kind, color) {
    const key = kind + color;
    if (this.cache.has(key)) return this.cache.get(key);
    const w = 64, h = 48;
    const cv = makeCanvas(w * SPR, h * SPR);
    const c = cv.getContext('2d');
    c.scale(SPR, SPR); c.translate(w / 2, h / 2);
    drawCar(c, kind, color);
    const spr = { cv, w, h };
    this.cache.set(key, spr);
    return spr;
  },

  view(race) {
    if (race.viewWorld) return Math.max(this.W, this.H * 0.75) / race.viewWorld;
    const base = clamp(Math.sqrt(this.W * this.H) / 760, 0.62, 1.55);
    return base * race.cam.z;
  },

  drawRace(race, alpha) {
    const c = this.ctx, d = this.dpr, cam = race.cam;
    const z = this.view(race);
    race.viewW = this.W / z; race.viewH = this.H / z;
    let sx = 0, sy = 0;
    if (race.shake > 0 && Settings.shake) { sx = (Math.random() - 0.5) * race.shake; sy = (Math.random() - 0.5) * race.shake; }
    // clamp camera to world
    const hw = race.viewW / 2, hh = race.viewH / 2, T = race.T;
    let cx = race.viewW >= T.W ? T.W / 2 : clamp(cam.x, hw, T.W - hw);
    let cy = race.viewH >= T.H ? T.H / 2 : clamp(cam.y, hh, T.H - hh);
    cx += sx; cy += sy;
    race.camX = cx; race.camY = cy;
    c.setTransform(1, 0, 0, 1, 0, 0);
    c.fillStyle = race.theme.floor; c.fillRect(0, 0, this.cv.width, this.cv.height);
    c.setTransform(d * z, 0, 0, d * z, d * (this.W / 2 - cx * z), d * (this.H / 2 - cy * z));
    // background (track + scenery + skids)
    const bs = race.bgScale;
    const x0 = Math.max(0, cx - hw - 4), y0 = Math.max(0, cy - hh - 4);
    const x1 = Math.min(T.W, cx + hw + 4), y1 = Math.min(T.H, cy + hh + 4);
    c.imageSmoothingEnabled = true;
    if (x1 > x0 && y1 > y0) c.drawImage(race.bg, x0 * bs, y0 * bs, (x1 - x0) * bs, (y1 - y0) * bs, x0, y0, x1 - x0, y1 - y0);

    const time = race.clock;
    // boost pad shimmer
    for (const b of T.features.boosts) {
      if (!race.visible(b.x, b.y, 60)) continue;
      c.save(); c.translate(b.x, b.y); c.rotate(b.ang);
      const ph = (time * 2.2) % 1;
      c.globalAlpha = 0.55 * (1 - ph);
      c.fillStyle = '#fff6a0';
      c.fillRect(-26 + ph * 52 - 5, -18, 10, 36);
      c.restore();
    }
    c.globalAlpha = 1;
    // spills
    for (const s of race.spills) {
      const r = s.r * easeOutBack(s.grow);
      const fade = clamp((s.life - s.t) / 1.5, 0, 1);
      c.globalAlpha = 0.9 * fade;
      c.fillStyle = '#ff9a1a'; circle(c, s.x, s.y, r); c.fill();
      c.fillStyle = '#ffb84a'; circle(c, s.x - r * 0.2, s.y - r * 0.2, r * 0.6); c.fill();
      c.fillStyle = 'rgba(255,255,255,.55)'; c.beginPath(); c.ellipse(s.x - r * 0.35, s.y - r * 0.35, r * 0.25, r * 0.12, -0.6, 0, TAU); c.fill();
      c.globalAlpha = 1;
    }
    // coins
    for (const k of race.coins) {
      if (k.t > 0 || !race.visible(k.x, k.y, 40)) continue;
      const sw = Math.abs(Math.cos(time * 4 + k.ph));
      c.fillStyle = 'rgba(0,0,0,.2)'; c.beginPath(); c.ellipse(k.x + 3, k.y + 5, 9 * sw + 2, 9, 0, 0, TAU); c.fill();
      c.fillStyle = '#d48a00'; c.beginPath(); c.ellipse(k.x, k.y, 9 * sw + 1.5, 9.5, 0, 0, TAU); c.fill();
      c.fillStyle = '#ffd23f'; c.beginPath(); c.ellipse(k.x, k.y, 9 * sw, 9, 0, 0, TAU); c.fill();
      c.fillStyle = '#fff6c0'; c.beginPath(); c.ellipse(k.x - 2 * sw, k.y - 3, 3 * sw, 3, 0, 0, TAU); c.fill();
    }
    // item boxes
    for (const b of race.boxes) {
      if (!race.visible(b.x, b.y, 40)) continue;
      if (b.t > 0) { if (b.t < 0.5) { c.globalAlpha = 1 - b.t / 0.5; } else continue; }
      const bob = Math.sin(time * 3 + b.x) * 3;
      c.fillStyle = 'rgba(0,0,0,.22)'; c.beginPath(); c.ellipse(b.x + 4, b.y + 8, 15, 11, 0, 0, TAU); c.fill();
      c.save(); c.translate(b.x, b.y - 4 + bob); c.rotate(time * 1.4 + b.x);
      const hue = (time * 90 + b.x * 0.3) % 360;
      c.fillStyle = 'hsl(' + hue + ',90%,55%)'; rrect(c, -13, -13, 26, 26, 6); c.fill();
      c.fillStyle = 'rgba(255,255,255,.35)'; rrect(c, -10, -10, 20, 8, 4); c.fill();
      c.fillStyle = '#fff'; c.fillRect(-13, -3, 26, 6); c.fillRect(-3, -13, 6, 26);
      c.restore();
      c.globalAlpha = 1;
    }
    // ghost
    if (race.ghost && race.mode === 'trial' && race.state !== 'countdown') {
      const g = race.ghost, t = race.t;
      let i = Math.min(g.length - 2, Math.floor(t / 0.05));
      while (i > 0 && g[i][3] > t) i--;
      while (i < g.length - 2 && g[i + 1][3] < t) i++;
      if (i >= 0 && i < g.length - 1) {
        const a = g[i], b = g[i + 1], u = clamp((t - a[3]) / ((b[3] - a[3]) || 1), 0, 1);
        const spr = this.carSprite(race.player.def.kind, '#ffffff');
        c.globalAlpha = 0.38;
        c.save(); c.translate(lerp(a[0], b[0], u), lerp(a[1], b[1], u)); c.rotate(a[2] + angDiff(a[2], b[2]) * u);
        c.drawImage(spr.cv, -spr.w / 2, -spr.h / 2, spr.w, spr.h); c.restore();
        c.globalAlpha = 1;
      }
    }
    // particles under cars (smoke)
    for (const p of race.parts) if (p.k === 'smoke') {
      const u = p.t / p.life;
      c.globalAlpha = 0.5 * (1 - u);
      c.fillStyle = p.col; circle(c, p.x, p.y, p.s * (1 + u * 1.8)); c.fill();
    }
    c.globalAlpha = 1;
    // cars sorted by z
    const cars = race.cars.slice().sort((a, b) => a.z - b.z);
    for (const car of cars) this.drawCar(c, car, race, time);
    // balls
    for (const b of race.balls) {
      c.fillStyle = 'rgba(0,0,0,.25)'; c.beginPath(); c.ellipse(b.x + 3, b.y + 5, 9, 7, 0, 0, TAU); c.fill();
      glossCircle(c, b.x, b.y - b.z, 9, b.col);
      c.strokeStyle = 'rgba(255,255,255,.8)'; c.lineWidth = 2; c.beginPath(); c.arc(b.x, b.y - b.z, 6, b.t * 9, b.t * 9 + 2.2); c.stroke();
    }
    // particles over
    for (const p of race.parts) {
      if (p.k === 'smoke') continue;
      const u = p.t / p.life;
      if (p.k === 'sq' || p.k === 'conf') {
        c.globalAlpha = 1 - u * u;
        c.save(); c.translate(p.x, p.y); c.rotate(p.rot); c.fillStyle = p.col;
        if (p.k === 'conf') c.fillRect(-p.s / 2, -p.s / 4, p.s, p.s / 2); else c.fillRect(-p.s / 2, -p.s / 2, p.s, p.s);
        c.restore();
      } else if (p.k === 'spark') {
        c.globalAlpha = 1 - u; c.strokeStyle = p.col; c.lineWidth = 2.2;
        c.beginPath(); c.moveTo(p.x, p.y); c.lineTo(p.x - p.vx * 0.04, p.y - p.vy * 0.04); c.stroke();
      } else if (p.k === 'flame') {
        c.globalAlpha = 1 - u; c.fillStyle = p.col; circle(c, p.x, p.y, p.s * (1 - u * 0.6)); c.fill();
      } else if (p.k === 'star') {
        c.globalAlpha = 1 - u; c.fillStyle = p.col; star(c, p.x, p.y, p.s * (1 - u * 0.5), time * 6); c.fill();
      } else if (p.k === 'ring') {
        c.globalAlpha = 0.7 * (1 - u); c.strokeStyle = p.col; c.lineWidth = 4 * (1 - u) + 1;
        circle(c, p.x, p.y, 10 + u * 34); c.stroke();
      }
    }
    c.globalAlpha = 1;
    // night headlights
    if (T.def.night) {
      c.save(); c.globalCompositeOperation = 'lighter';
      for (const car of race.cars) {
        if (!race.visible(car.x, car.y, 200)) continue;
        c.save(); c.translate(car.x, car.y - car.z); c.rotate(car.a);
        const gr = c.createRadialGradient(20, 0, 4, 90, 0, 120);
        gr.addColorStop(0, 'rgba(255,240,190,.32)'); gr.addColorStop(1, 'rgba(255,240,190,0)');
        c.fillStyle = gr; c.beginPath(); c.moveTo(16, -8); c.lineTo(170, -70); c.lineTo(170, 70); c.lineTo(16, 8); c.closePath(); c.fill();
        c.restore();
      }
      c.restore();
    }
    // name tags + place for opponents near player
    if (race.mode !== 'attract') {
      c.font = '900 12px "Lilita One",system-ui'; c.textAlign = 'center'; c.textBaseline = 'middle';
      for (const car of race.cars) {
        if (car.isPlayer || !race.visible(car.x, car.y, 0)) continue;
        const ty = car.y - car.z - 30;
        const label = car.place + ' ' + car.name;
        const w = c.measureText(label).width + 12;
        c.fillStyle = 'rgba(29,35,64,.72)'; rrect(c, car.x - w / 2, ty - 9, w, 18, 9); c.fill();
        c.fillStyle = '#fff'; c.fillText(label, car.x, ty + 1);
      }
      const p = race.player;
      if (p && race.state === 'countdown') {
        const bob = Math.sin(time * 6) * 3;
        c.fillStyle = '#ffcf3a'; c.strokeStyle = '#1d2340'; c.lineWidth = 3;
        c.beginPath(); c.moveTo(p.x - 9, p.y - 46 + bob); c.lineTo(p.x + 9, p.y - 46 + bob); c.lineTo(p.x, p.y - 34 + bob); c.closePath(); c.stroke(); c.fill();
        c.font = '900 14px "Lilita One",system-ui';
        c.lineWidth = 4; c.strokeText('YOU', p.x, p.y - 56 + bob); c.fillStyle = '#fff'; c.fillText('YOU', p.x, p.y - 56 + bob);
      }
    }
    c.setTransform(1, 0, 0, 1, 0, 0);
  },

  drawCar(c, car, race, time) {
    if (!race.visible(car.x, car.y, 60)) return;
    const spr = this.carSprite(car.def.kind, car.color);
    const sc = 1 + car.z * 0.012;
    // shadow
    c.save();
    c.translate(car.x + 3 + car.z * 0.5, car.y + 5 + car.z * 0.8); c.rotate(car.a);
    c.fillStyle = 'rgba(20,10,30,' + (0.32 - car.z * 0.005) + ')';
    rrect(c, -car.st.r * 1.45, -car.st.r * 0.95, car.st.r * 2.9, car.st.r * 1.9, 8); c.fill();
    c.restore();
    c.save();
    c.translate(car.x, car.y - car.z); c.rotate(car.a + (car.drifting ? car.driftDir * 0.12 : 0)); c.scale(sc, sc);
    // drift glow under wheels
    if (car.drifting && car.driftLv > 0) {
      c.globalCompositeOperation = 'lighter';
      const col = DRIFT_COL[car.driftLv - 1];
      const gr = c.createRadialGradient(-car.st.r, 0, 2, -car.st.r, 0, 26);
      gr.addColorStop(0, rgba(col, 0.75)); gr.addColorStop(1, rgba(col, 0));
      c.fillStyle = gr; circle(c, -car.st.r, 0, 26); c.fill();
      c.globalCompositeOperation = 'source-over';
    }
    if (car.boostT > 0) {
      c.globalCompositeOperation = 'lighter';
      const fl = 14 + Math.random() * 10;
      const gr = c.createLinearGradient(-car.st.r * 1.3, 0, -car.st.r * 1.3 - fl, 0);
      gr.addColorStop(0, 'rgba(255,240,150,.95)'); gr.addColorStop(1, 'rgba(255,90,20,0)');
      c.fillStyle = gr; c.beginPath(); c.moveTo(-car.st.r * 1.25, -5); c.lineTo(-car.st.r * 1.3 - fl, 0); c.lineTo(-car.st.r * 1.25, 5); c.fill();
      c.globalCompositeOperation = 'source-over';
    }
    if (car.spinT > 0 && Math.floor(time * 20) % 2) c.globalAlpha = 0.75;
    c.drawImage(spr.cv, -spr.w / 2, -spr.h / 2, spr.w, spr.h);
    c.globalAlpha = 1;
    c.restore();
    if (car.shieldT > 0) {
      const a = car.shieldT < 1.5 && Math.floor(time * 10) % 2 ? 0.3 : 0.75;
      c.save(); c.translate(car.x, car.y - car.z);
      const gr = c.createRadialGradient(-6, -8, 4, 0, 0, 30);
      gr.addColorStop(0, 'rgba(255,255,255,' + 0.35 * a + ')'); gr.addColorStop(0.7, 'rgba(140,220,255,' + 0.18 * a + ')'); gr.addColorStop(1, 'rgba(120,200,255,' + 0.6 * a + ')');
      c.fillStyle = gr; circle(c, 0, 0, 30); c.fill();
      c.strokeStyle = 'rgba(200,240,255,' + a + ')'; c.lineWidth = 2; circle(c, 0, 0, 30); c.stroke();
      c.restore();
    }
    if (car.spinT > 0) {
      c.save(); c.translate(car.x, car.y - car.z - 22);
      for (let i = 0; i < 3; i++) { const a = time * 7 + i * TAU / 3; c.fillStyle = '#ffe14d'; star(c, Math.cos(a) * 16, Math.sin(a) * 6, 5, a); c.fill(); }
      c.restore();
    }
  },
};

function star(c, x, y, r, rot) {
  c.beginPath();
  for (let i = 0; i < 10; i++) { const a = rot + i * Math.PI / 5, rr = i % 2 ? r * 0.45 : r; c.lineTo(x + Math.cos(a) * rr, y + Math.sin(a) * rr); }
  c.closePath();
}

// car painter (top-down, facing +x). Size roughly 44x26.
function drawCar(c, kind, col) {
  const dark = shade(col, -0.35), light = shade(col, 0.35), glass = '#23304f';
  const wheel = (x, y, w, h) => { c.fillStyle = '#16161e'; rrect(c, x - w / 2, y - h / 2, w, h, 2.5); c.fill(); c.fillStyle = '#3a3a48'; c.fillRect(x - w / 2 + 1.5, y - h / 2 + 1, w - 3, 1.5); };
  const body = (x, y, w, h, r) => {
    const g = c.createLinearGradient(0, y, 0, y + h);
    g.addColorStop(0, light); g.addColorStop(0.45, col); g.addColorStop(1, dark);
    c.fillStyle = g; rrect(c, x, y, w, h, r); c.fill();
    c.strokeStyle = shade(col, -0.55); c.lineWidth = 1.3; rrect(c, x, y, w, h, r); c.stroke();
  };
  const lights = (fx, rx, hw) => {
    c.fillStyle = '#fff6c8'; rrect(c, fx - 2.5, -hw + 1.5, 3, 4.5, 1.5); c.fill(); rrect(c, fx - 2.5, hw - 6, 3, 4.5, 1.5); c.fill();
    c.fillStyle = '#ff3048'; c.fillRect(rx, -hw + 2, 2, 4); c.fillRect(rx, hw - 6, 2, 4);
  };
  const shine = (x, y, w, h) => { c.fillStyle = 'rgba(255,255,255,.35)'; rrect(c, x, y, w, h, h / 2); c.fill(); };
  c.lineJoin = 'round';
  switch (kind) {
    case 'hatch':
      wheel(-11, -11, 9, 5); wheel(-11, 11, 9, 5); wheel(10, -11, 9, 5); wheel(10, 11, 9, 5);
      body(-19, -11.5, 38, 23, 7);
      c.fillStyle = glass; rrect(c, -9, -9, 20, 18, 4); c.fill();
      body(-6, -8, 12, 16, 3);
      c.fillStyle = glass; c.beginPath(); c.moveTo(7, -8); c.lineTo(11, -9); c.lineTo(11, 9); c.lineTo(7, 8); c.fill();
      shine(-4, -6.5, 9, 2.5); lights(18, -19, 11.5);
      break;
    case 'kart':
      wheel(-11, -12, 9, 6); wheel(-11, 12, 9, 6); wheel(10, -11, 8, 5); wheel(10, 11, 8, 5);
      c.fillStyle = '#2b2f45'; rrect(c, -15, -8, 30, 16, 4); c.fill();
      body(-6, -9, 22, 18, 6);
      c.fillStyle = '#2b2f45'; rrect(c, -13, -5, 9, 10, 3); c.fill();
      glossCircle(c, -5, 0, 6, '#ffffff'); c.fillStyle = glass; c.fillRect(-2, -3.5, 3, 7);
      c.fillStyle = dark; rrect(c, 13, -10, 4, 20, 2); c.fill();
      shine(0, -7, 12, 2.5);
      break;
    case 'coupe':
      wheel(-12, -11, 10, 5); wheel(-12, 11, 10, 5); wheel(12, -11, 9, 5); wheel(12, 11, 9, 5);
      body(-21, -10.5, 42, 21, 9);
      c.fillStyle = glass; rrect(c, -10, -8, 16, 16, 5); c.fill();
      body(-8, -6.5, 10, 13, 3);
      c.fillStyle = dark; c.fillRect(-22, -11, 4, 22);
      c.fillStyle = 'rgba(255,255,255,.85)'; c.fillRect(4, -2, 16, 1.6); c.fillRect(4, 0.6, 16, 1.6);
      shine(6, -8, 12, 2.2); lights(20, -21, 10.5);
      break;
    case 'truck':
      wheel(-13, -15, 14, 8); wheel(-13, 15, 14, 8); wheel(13, -15, 14, 8); wheel(13, 15, 14, 8);
      c.fillStyle = '#2b2f45'; c.fillRect(-16, -12, 32, 24);
      body(-19, -11, 38, 22, 5);
      c.fillStyle = glass; rrect(c, -4, -9, 13, 18, 3); c.fill();
      body(-2, -8, 8, 16, 2);
      c.strokeStyle = '#d0d4dc'; c.lineWidth = 2; c.beginPath(); c.moveTo(-8, -10); c.lineTo(-8, 10); c.stroke();
      c.fillStyle = dark; c.fillRect(-17, -8, 9, 16);
      shine(-16, -9, 26, 2.5); lights(18, -19, 11);
      break;
    case 'van':
      wheel(-12, -12, 9, 5); wheel(-12, 12, 9, 5); wheel(12, -12, 9, 5); wheel(12, 12, 9, 5);
      body(-22, -12, 44, 24, 5);
      c.fillStyle = glass; c.fillRect(13, -10.5, 5, 21);
      c.fillStyle = '#ffffff'; rrect(c, -18, -10, 29, 20, 3); c.fill();
      c.fillStyle = col; c.fillRect(-18, -2, 29, 4);
      c.fillStyle = 'rgba(0,0,0,.12)'; for (let i = -14; i < 10; i += 6) c.fillRect(i, -9, 1.5, 18);
      lights(21, -22, 12);
      break;
    case 'muscle':
      wheel(-13, -12, 11, 6); wheel(-13, 12, 11, 6); wheel(12, -12, 10, 6); wheel(12, 12, 10, 6);
      body(-22, -12, 44, 24, 6);
      c.fillStyle = glass; rrect(c, -10, -9.5, 15, 19, 4); c.fill();
      body(-8, -8, 10, 16, 3);
      c.fillStyle = '#ffffff'; c.fillRect(-22, -4, 44, 2.5); c.fillRect(-22, 1.5, 44, 2.5);
      c.fillStyle = dark; rrect(c, 8, -4, 8, 8, 2); c.fill();
      c.fillStyle = '#2b2f45'; c.fillRect(-23, -12, 3, 24);
      lights(21, -22, 12);
      break;
    case 'rocket':
      wheel(-10, -10, 10, 5); wheel(-10, 10, 10, 5); wheel(12, -8, 8, 4); wheel(12, 8, 8, 4);
      c.fillStyle = dark; c.beginPath(); c.moveTo(-22, -15); c.lineTo(-10, -8); c.lineTo(-10, 8); c.lineTo(-22, 15); c.lineTo(-18, 0); c.closePath(); c.fill();
      { const g = c.createLinearGradient(0, -9, 0, 9); g.addColorStop(0, light); g.addColorStop(0.5, col); g.addColorStop(1, dark);
        c.fillStyle = g; c.beginPath(); c.moveTo(-20, -8); c.lineTo(10, -8); c.quadraticCurveTo(26, -4, 26, 0); c.quadraticCurveTo(26, 4, 10, 8); c.lineTo(-20, 8); c.closePath(); c.fill();
        c.strokeStyle = shade(col, -0.55); c.lineWidth = 1.3; c.stroke(); }
      c.fillStyle = glass; c.beginPath(); c.ellipse(2, 0, 7, 5, 0, 0, TAU); c.fill();
      shine(-2, -3, 7, 2);
      c.fillStyle = '#6b7281'; rrect(c, -24, -5, 5, 10, 2); c.fill();
      c.fillStyle = '#ff5d5d'; c.fillRect(-14, -8, 3, 16);
      break;
    case 'f1':
      wheel(-14, -12, 11, 6); wheel(-14, 12, 11, 6); wheel(12, -11, 9, 5); wheel(12, 11, 9, 5);
      c.fillStyle = dark; rrect(c, -24, -13, 6, 26, 2); c.fill();
      c.fillStyle = dark; rrect(c, 19, -12, 5, 24, 2); c.fill();
      { const g = c.createLinearGradient(0, -7, 0, 7); g.addColorStop(0, light); g.addColorStop(0.5, col); g.addColorStop(1, dark);
        c.fillStyle = g; c.beginPath(); c.moveTo(-20, -7); c.lineTo(-4, -8); c.lineTo(8, -4); c.lineTo(22, -2.5); c.lineTo(22, 2.5); c.lineTo(8, 4); c.lineTo(-4, 8); c.lineTo(-20, 7); c.closePath(); c.fill();
        c.strokeStyle = shade(col, -0.55); c.lineWidth = 1.2; c.stroke(); }
      c.fillStyle = '#16161e'; rrect(c, -8, -4.5, 10, 9, 3); c.fill();
      glossCircle(c, -4, 0, 4, '#ffcf3a');
      c.fillStyle = '#ffffff'; c.fillRect(8, -1, 13, 2);
      break;
  }
}

// item icons into a 2D context, centered, size s
function drawItemIcon(c, item, s) {
  c.save();
  c.scale(s / 40, s / 40);
  c.lineJoin = 'round';
  if (item === 'turbo' || item === 'turbo3') {
    const n = item === 'turbo3' ? 3 : 1;
    for (let i = 0; i < n; i++) {
      c.save(); c.translate(n === 3 ? (i - 1) * 9 : 0, n === 3 ? (i === 1 ? -4 : 3) : 0); c.scale(n === 3 ? 0.62 : 1, n === 3 ? 0.62 : 1);
      c.fillStyle = '#ff6a1f'; c.beginPath(); c.moveTo(-6, 10); c.quadraticCurveTo(0, 26, 6, 10); c.fill();
      c.fillStyle = '#ffcf3a'; c.beginPath(); c.moveTo(-3.5, 10); c.quadraticCurveTo(0, 19, 3.5, 10); c.fill();
      c.fillStyle = '#e9edf5'; c.beginPath(); c.moveTo(0, -17); c.quadraticCurveTo(9, -8, 7, 10); c.lineTo(-7, 10); c.quadraticCurveTo(-9, -8, 0, -17); c.fill();
      c.strokeStyle = '#1d2340'; c.lineWidth = 2.5; c.stroke();
      c.fillStyle = '#ff4d3d'; c.beginPath(); c.moveTo(-7, 3); c.lineTo(-12, 12); c.lineTo(-6, 10); c.fill(); c.beginPath(); c.moveTo(7, 3); c.lineTo(12, 12); c.lineTo(6, 10); c.fill();
      c.fillStyle = '#3db8ff'; circle(c, 0, -4, 3.5); c.fill();
      c.restore();
    }
  } else if (item === 'ball') {
    glossCircle(c, 0, 0, 15, '#ff4d3d');
    c.strokeStyle = '#ffffff'; c.lineWidth = 4; c.beginPath(); c.arc(0, 0, 10, 0.3, 2.6); c.stroke();
    c.strokeStyle = '#1d2340'; c.lineWidth = 2.5; circle(c, 0, 0, 15); c.stroke();
  } else if (item === 'spill') {
    c.fillStyle = '#ff9a1a'; c.beginPath(); c.ellipse(0, 9, 16, 7, 0, 0, TAU); c.fill();
    c.fillStyle = '#fff'; c.save(); c.rotate(-0.5);
    rrect(c, -7, -16, 14, 22, 3); c.fill(); c.strokeStyle = '#1d2340'; c.lineWidth = 2.5; c.stroke();
    c.fillStyle = '#ff9a1a'; c.fillRect(-7, -6, 14, 8); c.fillStyle = '#3ddc84'; c.fillRect(-4, -20, 8, 5);
    c.restore();
  } else if (item === 'shield') {
    const g = c.createRadialGradient(-5, -6, 2, 0, 0, 17);
    g.addColorStop(0, 'rgba(255,255,255,.95)'); g.addColorStop(0.6, 'rgba(140,220,255,.55)'); g.addColorStop(1, 'rgba(80,170,255,.95)');
    c.fillStyle = g; circle(c, 0, 0, 16); c.fill();
    c.strokeStyle = '#1d2340'; c.lineWidth = 2.5; circle(c, 0, 0, 16); c.stroke();
    c.fillStyle = '#fff'; c.beginPath(); c.ellipse(-6, -7, 4, 2.5, -0.6, 0, TAU); c.fill();
  }
  c.restore();
}
