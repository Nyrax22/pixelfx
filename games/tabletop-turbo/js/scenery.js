'use strict';
// ---------- scenery: per-theme surfaces, props, road painting ----------

function shadowBlob(ctx, x, y, rx, ry, a) {
  ctx.save();
  ctx.translate(x + rx * 0.16 + 4, y + ry * 0.22 + 6);
  ctx.scale(1, ry / rx);
  const g = ctx.createRadialGradient(0, 0, rx * 0.3, 0, 0, rx * 1.12);
  g.addColorStop(0, 'rgba(20,10,30,' + (a || 0.32) + ')');
  g.addColorStop(1, 'rgba(20,10,30,0)');
  ctx.fillStyle = g;
  circle(ctx, 0, 0, rx * 1.12); ctx.fill();
  ctx.restore();
}
function glossCircle(ctx, x, y, r, col) {
  const g = ctx.createRadialGradient(x - r * 0.35, y - r * 0.4, r * 0.1, x, y, r);
  g.addColorStop(0, shade(col, 0.55)); g.addColorStop(0.45, col); g.addColorStop(1, shade(col, -0.35));
  ctx.fillStyle = g; circle(ctx, x, y, r); ctx.fill();
}
function polyPath(ctx, x, y, r, n, rot, jitter, rng) {
  ctx.beginPath();
  for (let i = 0; i < n; i++) {
    const a = rot + (i / n) * TAU, rr = r * (1 + (jitter ? (rng() - 0.5) * jitter : 0));
    const px = x + Math.cos(a) * rr, py = y + Math.sin(a) * rr;
    i ? ctx.lineTo(px, py) : ctx.moveTo(px, py);
  }
  ctx.closePath();
}
function boxTop(ctx, x, y, s, ang, col, h) { // a cube seen from above with a little side
  ctx.save(); ctx.translate(x, y); ctx.rotate(ang);
  ctx.fillStyle = shade(col, -0.35); rrect(ctx, -s + h * 0.4, -s + h, s * 2, s * 2, s * 0.22); ctx.fill();
  ctx.fillStyle = col; rrect(ctx, -s, -s, s * 2, s * 2, s * 0.22); ctx.fill();
  ctx.fillStyle = 'rgba(255,255,255,.22)'; rrect(ctx, -s * 0.82, -s * 0.82, s * 1.64, s * 0.5, s * 0.18); ctx.fill();
  ctx.restore();
}

// ---- prop painters: (ctx, x, y, r, rng) ----
const P = {
  plate(c, x, y, r, g) {
    shadowBlob(c, x, y, r, r);
    let gr = c.createRadialGradient(x - r * 0.3, y - r * 0.3, r * 0.2, x, y, r);
    gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#dcdce8');
    c.fillStyle = gr; circle(c, x, y, r); c.fill();
    c.strokeStyle = 'rgba(120,120,160,.25)'; c.lineWidth = 3; circle(c, x, y, r * 0.72); c.stroke();
    const k = g.int(0, 2);
    if (k === 0) { // pancakes
      for (let i = 0; i < 3; i++) {
        const ox = x + (i - 1) * r * 0.05, oy = y - i * r * 0.06;
        c.fillStyle = '#b8701f'; circle(c, ox, oy + 4, r * 0.56); c.fill();
        gr = c.createRadialGradient(ox - r * 0.15, oy - r * 0.2, 2, ox, oy, r * 0.56);
        gr.addColorStop(0, '#f6c66a'); gr.addColorStop(1, '#d58d32');
        c.fillStyle = gr; circle(c, ox, oy, r * 0.54); c.fill();
      }
      c.fillStyle = 'rgba(150,70,10,.72)';
      c.beginPath(); c.ellipse(x + r * 0.05, y - r * 0.12, r * 0.36, r * 0.28, 0.3, 0, TAU); c.fill();
      c.fillStyle = '#fff2a6'; rrect(c, x - r * 0.12, y - r * 0.26, r * 0.24, r * 0.2, 4); c.fill();
    } else if (k === 1) { // eggs
      for (let i = 0; i < 2; i++) {
        const ox = x + (i ? r * 0.25 : -r * 0.22), oy = y + (i ? r * 0.12 : -r * 0.12);
        c.fillStyle = '#fffdf6'; polyPath(c, ox, oy, r * 0.32, 9, g() * 3, 0.35, g); c.fill();
        glossCircle(c, ox, oy, r * 0.13, '#ffb21c');
      }
    } else { // toast
      c.save(); c.translate(x, y); c.rotate(g.range(-0.5, 0.5));
      c.fillStyle = '#a55d1d'; rrect(c, -r * 0.48, -r * 0.5, r * 0.96, r * 0.98, r * 0.22); c.fill();
      c.fillStyle = '#e8b36a'; rrect(c, -r * 0.38, -r * 0.4, r * 0.76, r * 0.8, r * 0.16); c.fill();
      c.fillStyle = '#7a1f3d'; c.beginPath(); c.ellipse(0, 0, r * 0.26, r * 0.2, 0.4, 0, TAU); c.fill();
      c.restore();
    }
  },
  mug(c, x, y, r, g) {
    const col = g.pick(['#ff4d3d', '#3db8ff', '#ffcf3a', '#3ddc84', '#ff7ac8', '#ffffff']);
    const a = g() * TAU;
    shadowBlob(c, x, y, r * 1.1, r);
    c.save(); c.translate(x, y); c.rotate(a);
    c.fillStyle = shade(col, -0.25); rrect(c, r * 0.7, -r * 0.22, r * 0.62, r * 0.44, r * 0.2); c.fill();
    c.fillStyle = shade(col, -0.5); rrect(c, r * 0.86, -r * 0.1, r * 0.3, r * 0.2, r * 0.08); c.fill();
    c.restore();
    glossCircle(c, x, y, r, col);
    c.fillStyle = '#4b2711'; circle(c, x, y, r * 0.76); c.fill();
    c.fillStyle = 'rgba(232,200,150,.75)'; circle(c, x + r * 0.05, y + r * 0.05, r * 0.5); c.fill();
    c.fillStyle = 'rgba(255,255,255,.35)'; c.beginPath(); c.ellipse(x - r * 0.3, y - r * 0.3, r * 0.18, r * 0.1, -0.7, 0, TAU); c.fill();
  },
  bowl(c, x, y, r, g) {
    const col = g.pick(['#3db8ff', '#ff9a2e', '#3ddc84', '#a96bff']);
    shadowBlob(c, x, y, r, r);
    glossCircle(c, x, y, r, col);
    c.fillStyle = '#f7f2e6'; circle(c, x, y, r * 0.8); c.fill();
    const cols = ['#ff9a2e', '#ff5d8f', '#ffd23d', '#8ad04b', '#a96bff'];
    for (let i = 0; i < 26; i++) {
      const a = g() * TAU, d = Math.sqrt(g()) * r * 0.66;
      c.strokeStyle = g.pick(cols); c.lineWidth = r * 0.07;
      circle(c, x + Math.cos(a) * d, y + Math.sin(a) * d, r * 0.07); c.stroke();
    }
  },
  glass(c, x, y, r) {
    shadowBlob(c, x, y, r, r, 0.2);
    c.fillStyle = 'rgba(200,235,255,.55)'; circle(c, x, y, r); c.fill();
    c.fillStyle = '#ff9a1a'; circle(c, x, y, r * 0.82); c.fill();
    c.fillStyle = 'rgba(255,220,120,.6)'; circle(c, x - r * 0.15, y - r * 0.15, r * 0.5); c.fill();
    c.strokeStyle = 'rgba(255,255,255,.85)'; c.lineWidth = 3; circle(c, x, y, r - 1.5); c.stroke();
  },
  berry(c, x, y, r, g) {
    if (g() < 0.5) {
      c.fillStyle = 'rgba(0,0,0,.18)'; circle(c, x + 3, y + 4, r); c.fill();
      c.fillStyle = '#e8243c'; c.beginPath(); c.ellipse(x, y, r, r * 1.2, g() * TAU, 0, TAU); c.fill();
      c.fillStyle = '#ffe680'; for (let i = 0; i < 6; i++) { circle(c, x + g.range(-r, r) * 0.6, y + g.range(-r, r) * 0.7, 1.4); c.fill(); }
      c.fillStyle = '#2f9e3a'; polyPath(c, x, y - r * 0.9, r * 0.5, 5, 0, 0.5, g); c.fill();
    } else for (let i = 0; i < 4; i++) glossCircle(c, x + g.range(-r, r), y + g.range(-r, r), r * 0.42, '#4152c8');
  },
  crumbs(c, x, y, r, g) {
    for (let i = 0; i < 9; i++) { c.fillStyle = g.pick(['#d49a52', '#b8763a', '#f0c27a']); polyPath(c, x + g.range(-r, r), y + g.range(-r, r), g.range(2, 5), 5, g() * 3, 0.6, g); c.fill(); }
  },
  spoon(c, x, y, r, g) {
    c.save(); c.translate(x, y); c.rotate(g() * TAU);
    c.fillStyle = 'rgba(0,0,0,.18)'; rrect(c, -r + 5, -5 + 6, r * 1.4, 10, 5); c.fill(); c.beginPath(); c.ellipse(r * 0.55 + 5, 6, r * 0.32, r * 0.22, 0, 0, TAU); c.fill();
    const gr = c.createLinearGradient(0, -12, 0, 12); gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#9aa3b8');
    c.fillStyle = gr; rrect(c, -r, -5, r * 1.4, 10, 5); c.fill();
    c.beginPath(); c.ellipse(r * 0.55, 0, r * 0.32, r * 0.22, 0, 0, TAU); c.fill();
    c.restore();
  },
  napkin(c, x, y, r, g) {
    c.save(); c.translate(x, y); c.rotate(g() * TAU);
    c.fillStyle = 'rgba(0,0,0,.12)'; c.fillRect(-r + 5, -r + 6, r * 2, r * 2);
    c.fillStyle = '#fff6f0'; c.fillRect(-r, -r, r * 2, r * 2);
    c.strokeStyle = '#ff6b6b'; c.lineWidth = 3;
    for (let i = -r + 10; i < r; i += 18) { c.beginPath(); c.moveTo(i, -r); c.lineTo(i, r); c.stroke(); c.beginPath(); c.moveTo(-r, i); c.lineTo(r, i); c.stroke(); }
    c.strokeStyle = 'rgba(0,0,0,.1)'; c.beginPath(); c.moveTo(-r, -r); c.lineTo(r, r); c.stroke();
    c.restore();
  },
  // rug
  block(c, x, y, r, g) {
    const col = g.pick(['#ff4d3d', '#3db8ff', '#ffcf3a', '#3ddc84', '#a96bff', '#ff9a2e']);
    shadowBlob(c, x, y, r * 1.2, r * 1.2, 0.3);
    const a = g.range(-0.6, 0.6);
    boxTop(c, x, y, r * 0.78, a, col, 8);
    c.save(); c.translate(x, y); c.rotate(a);
    c.fillStyle = '#ffffff'; c.font = '900 ' + Math.round(r * 0.95) + 'px "Lilita One", system-ui, sans-serif';
    c.textAlign = 'center'; c.textBaseline = 'middle';
    c.fillText(String.fromCharCode(65 + g.int(0, 25)), 0, 2);
    c.restore();
  },
  toyball(c, x, y, r, g) {
    shadowBlob(c, x, y, r, r);
    const cols = ['#ff4d3d', '#ffcf3a', '#3db8ff', '#ffffff', '#3ddc84', '#ffffff'];
    const rot = g() * TAU;
    for (let i = 0; i < 6; i++) {
      c.fillStyle = cols[i]; c.beginPath(); c.moveTo(x, y); c.arc(x, y, r, rot + i * TAU / 6, rot + (i + 1) * TAU / 6); c.fill();
    }
    const gr = c.createRadialGradient(x - r * 0.4, y - r * 0.4, 1, x, y, r);
    gr.addColorStop(0, 'rgba(255,255,255,.6)'); gr.addColorStop(0.4, 'rgba(255,255,255,0)'); gr.addColorStop(1, 'rgba(0,0,40,.35)');
    c.fillStyle = gr; circle(c, x, y, r); c.fill();
    c.fillStyle = '#fff'; circle(c, x, y, r * 0.16); c.fill();
  },
  marble(c, x, y, r, g) {
    c.fillStyle = 'rgba(0,0,0,.25)'; circle(c, x + 3, y + 4, r); c.fill();
    glossCircle(c, x, y, r, g.pick(['#3db8ff', '#3ddc84', '#ff4d3d', '#a96bff', '#ffcf3a']));
    c.strokeStyle = 'rgba(255,255,255,.7)'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r * 0.55, 0.4, 2.2); c.stroke();
  },
  crayon(c, x, y, r, g) {
    const col = g.pick(['#ff4d3d', '#3db8ff', '#ffcf3a', '#3ddc84', '#a96bff', '#ff9a2e']);
    c.save(); c.translate(x, y); c.rotate(g() * TAU);
    c.fillStyle = 'rgba(0,0,0,.16)'; rrect(c, -r + 4, -7 + 6, r * 1.7, 14, 6); c.fill();
    c.fillStyle = col; rrect(c, -r, -7, r * 1.7, 14, 6); c.fill();
    c.beginPath(); c.moveTo(r * 0.7, -6); c.lineTo(r, 0); c.lineTo(r * 0.7, 6); c.fill();
    c.fillStyle = 'rgba(255,255,255,.25)'; c.fillRect(-r * 0.6, -7, r * 1.0, 14);
    c.fillStyle = shade(col, -0.3); c.fillRect(-r * 0.62, -7, 3, 14); c.fillRect(r * 0.4, -7, 3, 14);
    c.restore();
  },
  puzzle(c, x, y, r, g) {
    const col = g.pick(['#ff7ac8', '#3db8ff', '#ffcf3a', '#3ddc84']);
    c.save(); c.translate(x, y); c.rotate(g() * TAU);
    for (let pass = 0; pass < 2; pass++) {
      c.fillStyle = pass ? col : 'rgba(0,0,0,.18)';
      const o = pass ? 0 : 5;
      c.beginPath(); c.rect(-r * 0.7 + o, -r * 0.7 + o, r * 1.4, r * 1.4);
      c.moveTo(r * 0.7 + o, 0 + o); c.arc(r * 0.84 + o, o, r * 0.24, 0, TAU);
      c.moveTo(o, -r * 0.7 + o); c.arc(o, -r * 0.86 + o, r * 0.24, 0, TAU);
      c.fill();
    }
    c.restore();
  },
  rings(c, x, y, r) {
    shadowBlob(c, x, y, r, r);
    const cols = ['#ff4d3d', '#ff9a2e', '#ffcf3a', '#3ddc84', '#3db8ff'];
    for (let i = 0; i < 5; i++) glossCircle(c, x, y, r * (1 - i * 0.16), cols[i]);
    glossCircle(c, x, y, r * 0.18, '#f4f4f4');
  },
  // sand
  bucket(c, x, y, r, g) {
    const col = g.pick(['#ff4d3d', '#3db8ff', '#ffcf3a', '#3ddc84', '#ff7ac8']);
    shadowBlob(c, x, y, r, r);
    glossCircle(c, x, y, r, col);
    c.fillStyle = shade(col, -0.35); circle(c, x, y, r * 0.8); c.fill();
    c.fillStyle = '#e7c27e'; circle(c, x + 2, y + 3, r * 0.68); c.fill();
    c.strokeStyle = shade(col, -0.5); c.lineWidth = 3;
    const a = g() * TAU; c.beginPath(); c.arc(x, y, r * 1.08, a, a + 2.4); c.stroke();
  },
  castle(c, x, y, r, g) {
    shadowBlob(c, x, y, r * 1.15, r * 1.15, 0.35);
    const sand = '#e9c178', dark = '#c69a51';
    c.save(); c.translate(x, y); c.rotate(g.range(-0.3, 0.3));
    c.fillStyle = dark; c.fillRect(-r * 0.62, -r * 0.62 + 6, r * 1.24, r * 1.24);
    c.fillStyle = sand; c.fillRect(-r * 0.62, -r * 0.62, r * 1.24, r * 1.24);
    c.fillStyle = '#f5d796'; c.fillRect(-r * 0.4, -r * 0.4, r * 0.8, r * 0.8);
    for (let i = -2; i <= 2; i++) { c.fillStyle = dark; c.fillRect(i * r * 0.24 - 5, -r * 0.62 - 3, 10, 6); c.fillRect(i * r * 0.24 - 5, r * 0.62 - 3, 10, 6); }
    for (const [sx, sy] of [[-1, -1], [1, -1], [1, 1], [-1, 1]]) {
      c.fillStyle = dark; circle(c, sx * r * 0.62, sy * r * 0.62 + 5, r * 0.3); c.fill();
      c.fillStyle = sand; circle(c, sx * r * 0.62, sy * r * 0.62, r * 0.3); c.fill();
      c.fillStyle = '#f7dea6'; circle(c, sx * r * 0.62 - 3, sy * r * 0.62 - 3, r * 0.14); c.fill();
    }
    c.fillStyle = '#7a4a26'; c.fillRect(-1.5, -r * 0.5, 3, r * 0.5);
    c.fillStyle = '#ff4d3d'; c.beginPath(); c.moveTo(1.5, -r * 0.5); c.lineTo(r * 0.32, -r * 0.42); c.lineTo(1.5, -r * 0.32); c.fill();
    c.restore();
  },
  pebble(c, x, y, r, g) {
    c.fillStyle = 'rgba(60,40,10,.25)'; c.beginPath(); c.ellipse(x + 3, y + 4, r, r * 0.8, 0, 0, TAU); c.fill();
    const col = g.pick(['#9aa0a8', '#b7aea2', '#80868f', '#c9c3b8']);
    c.save(); c.translate(x, y); c.rotate(g() * TAU);
    const gr = c.createRadialGradient(-r * 0.3, -r * 0.3, 1, 0, 0, r);
    gr.addColorStop(0, shade(col, 0.4)); gr.addColorStop(1, shade(col, -0.25));
    c.fillStyle = gr; c.beginPath(); c.ellipse(0, 0, r, r * 0.78, 0, 0, TAU); c.fill();
    c.restore();
  },
  shell(c, x, y, r, g) {
    c.save(); c.translate(x, y); c.rotate(g() * TAU);
    c.fillStyle = 'rgba(0,0,0,.15)'; c.beginPath(); c.moveTo(3, r + 4); c.arc(3, 4, r, Math.PI * 1.1, Math.PI * 1.9); c.closePath(); c.fill();
    c.fillStyle = '#ffd1c1'; c.beginPath(); c.moveTo(0, r); c.arc(0, 0, r, Math.PI * 1.1, Math.PI * 1.9); c.closePath(); c.fill();
    c.strokeStyle = '#e8957f'; c.lineWidth = 1.5;
    for (let i = 0; i < 6; i++) { const a = Math.PI * (1.15 + i * 0.13); c.beginPath(); c.moveTo(0, r); c.lineTo(Math.cos(a) * r, Math.sin(a) * r); c.stroke(); }
    c.restore();
  },
  shovel(c, x, y, r, g) {
    const col = g.pick(['#ff4d3d', '#3db8ff', '#ffcf3a', '#3ddc84']);
    c.save(); c.translate(x, y); c.rotate(g() * TAU);
    c.fillStyle = 'rgba(0,0,0,.16)'; c.fillRect(-r + 4, -4 + 6, r, 8); rrect(c, 4, -r * 0.3 + 6, r * 0.8, r * 0.6, 8); c.fill();
    c.fillStyle = shade(col, -0.2); c.fillRect(-r, -4, r, 8);
    c.fillStyle = col; rrect(c, 0, -r * 0.3, r * 0.8, r * 0.6, 8); c.fill();
    c.fillStyle = 'rgba(255,255,255,.3)'; rrect(c, 6, -r * 0.22, r * 0.6, r * 0.12, 4); c.fill();
    c.restore();
  },
  starfish(c, x, y, r, g) {
    c.save(); c.translate(x, y); c.rotate(g() * TAU);
    for (let pass = 0; pass < 2; pass++) {
      c.fillStyle = pass ? '#ff8a5c' : 'rgba(0,0,0,.16)';
      const o = pass ? 0 : 4;
      c.beginPath();
      for (let i = 0; i < 10; i++) { const a = i * TAU / 10, rr = i % 2 ? r * 0.4 : r; c.lineTo(Math.cos(a) * rr + o, Math.sin(a) * rr + o); }
      c.closePath(); c.fill();
    }
    c.fillStyle = '#ffd0b5'; for (let i = 0; i < 5; i++) { const a = i * TAU / 5; circle(c, Math.cos(a) * r * 0.5, Math.sin(a) * r * 0.5, 2); c.fill(); }
    c.restore();
  },
  // bath
  soap(c, x, y, r, g) {
    const col = g.pick(['#ffb3d1', '#b8f0e0', '#cfe0ff', '#fff1a8']);
    c.save(); c.translate(x, y); c.rotate(g() * TAU);
    c.fillStyle = 'rgba(0,30,60,.2)'; rrect(c, -r + 5, -r * 0.62 + 7, r * 2, r * 1.24, r * 0.5); c.fill();
    c.fillStyle = shade(col, -0.15); rrect(c, -r, -r * 0.62, r * 2, r * 1.24, r * 0.5); c.fill();
    c.fillStyle = col; rrect(c, -r * 0.9, -r * 0.56, r * 1.8, r * 1.1, r * 0.44); c.fill();
    c.strokeStyle = shade(col, -0.2); c.lineWidth = 2; c.beginPath(); c.ellipse(0, 0, r * 0.5, r * 0.26, 0, 0, TAU); c.stroke();
    c.fillStyle = 'rgba(255,255,255,.55)'; rrect(c, -r * 0.7, -r * 0.46, r * 0.8, r * 0.18, 5); c.fill();
    c.restore();
  },
  duck(c, x, y, r, g) {
    c.save(); c.translate(x, y); c.rotate(g() * TAU);
    shadowBlob(c, 0, 0, r * 1.1, r * 0.9);
    c.fillStyle = '#ffcc1a'; c.beginPath(); c.ellipse(0, 0, r, r * 0.74, 0, 0, TAU); c.fill();
    c.fillStyle = '#ffdf5a'; c.beginPath(); c.ellipse(-r * 0.15, -r * 0.1, r * 0.6, r * 0.42, 0, 0, TAU); c.fill();
    c.fillStyle = '#ffcc1a'; c.beginPath(); c.moveTo(-r, -r * 0.2); c.lineTo(-r * 1.25, 0); c.lineTo(-r, r * 0.2); c.fill();
    glossCircle(c, r * 0.55, 0, r * 0.46, '#ffd21f');
    c.fillStyle = '#ff7a1a'; c.beginPath(); c.ellipse(r * 1.02, 0, r * 0.24, r * 0.14, 0, 0, TAU); c.fill();
    c.fillStyle = '#222'; circle(c, r * 0.68, -r * 0.24, r * 0.07); c.fill(); circle(c, r * 0.68, r * 0.24, r * 0.07); c.fill();
    c.restore();
  },
  sponge(c, x, y, r, g) {
    c.save(); c.translate(x, y); c.rotate(g() * TAU);
    c.fillStyle = 'rgba(0,30,60,.2)'; rrect(c, -r + 5, -r * 0.7 + 7, r * 2, r * 1.4, 8); c.fill();
    c.fillStyle = '#3fbf5a'; rrect(c, -r, -r * 0.7, r * 2, r * 0.45, 8); c.fill();
    c.fillStyle = '#ffe14d'; rrect(c, -r, -r * 0.35, r * 2, r * 1.05, 8); c.fill();
    c.fillStyle = 'rgba(200,150,0,.45)';
    for (let i = 0; i < 12; i++) { circle(c, g.range(-r * 0.85, r * 0.85), g.range(-r * 0.2, r * 0.6), g.range(2, 5)); c.fill(); }
    c.restore();
  },
  bottle(c, x, y, r, g) {
    const col = g.pick(['#3db8ff', '#ff7ac8', '#a96bff', '#3ddc84']);
    c.save(); c.translate(x, y); c.rotate(g() * TAU);
    c.fillStyle = 'rgba(0,30,60,.22)'; rrect(c, -r * 0.6 + 5, -r + 7, r * 1.2, r * 2, r * 0.4); c.fill();
    c.fillStyle = col; rrect(c, -r * 0.6, -r, r * 1.2, r * 2, r * 0.4); c.fill();
    c.fillStyle = '#fff'; rrect(c, -r * 0.45, -r * 0.3, r * 0.9, r * 0.7, 5); c.fill();
    c.fillStyle = col; c.fillRect(-r * 0.3, -r * 0.1, r * 0.6, 4); c.fillRect(-r * 0.3, r * 0.06, r * 0.4, 4);
    glossCircle(c, 0, -r * 0.78, r * 0.3, shade(col, -0.35));
    c.fillStyle = 'rgba(255,255,255,.35)'; rrect(c, -r * 0.5, -r * 0.9, r * 0.18, r * 1.6, 5); c.fill();
    c.restore();
  },
  suds(c, x, y, r, g) {
    for (let i = 0; i < 9; i++) {
      const bx = x + g.range(-r, r), by = y + g.range(-r, r), br = g.range(5, r * 0.5);
      c.fillStyle = 'rgba(255,255,255,.55)'; circle(c, bx, by, br); c.fill();
      c.strokeStyle = 'rgba(160,200,255,.7)'; c.lineWidth = 1.5; circle(c, bx, by, br); c.stroke();
      c.fillStyle = 'rgba(255,255,255,.95)'; circle(c, bx - br * 0.35, by - br * 0.35, br * 0.22); c.fill();
    }
  },
  drain(c, x, y, r) {
    const gr = c.createRadialGradient(x - r * 0.3, y - r * 0.3, 1, x, y, r);
    gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#8b95a8');
    c.fillStyle = gr; circle(c, x, y, r); c.fill();
    c.fillStyle = '#3a4152';
    for (let i = -2; i <= 2; i++) rrect(c, x - r * 0.6, y + i * r * 0.28 - 2, r * 1.2, 4, 2), c.fill();
  },
  toothbrush(c, x, y, r, g) {
    const col = g.pick(['#3db8ff', '#ff4d3d', '#3ddc84']);
    c.save(); c.translate(x, y); c.rotate(g() * TAU);
    c.fillStyle = 'rgba(0,30,60,.18)'; rrect(c, -r + 4, -5 + 6, r * 2, 10, 5); c.fill();
    c.fillStyle = col; rrect(c, -r, -5, r * 2, 10, 5); c.fill();
    c.fillStyle = '#fff'; rrect(c, r * 0.5, -8, r * 0.45, 16, 4); c.fill();
    c.fillStyle = '#7fd3ff'; for (let i = 0; i < 5; i++) c.fillRect(r * 0.52 + i * r * 0.08, -7, 3, 14);
    c.restore();
  },
  // workshop
  nut(c, x, y, r, g) {
    c.fillStyle = 'rgba(0,0,0,.3)'; polyPath(c, x + 4, y + 5, r, 6, 0.3, 0, g); c.fill();
    const gr = c.createLinearGradient(x - r, y - r, x + r, y + r);
    gr.addColorStop(0, '#f2f4f8'); gr.addColorStop(0.5, '#a9b0bd'); gr.addColorStop(1, '#6b7281');
    c.fillStyle = gr; polyPath(c, x, y, r, 6, g() * 2, 0, g); c.fill();
    c.fillStyle = '#3a3f4b'; circle(c, x, y, r * 0.45); c.fill();
    c.strokeStyle = '#c8ced8'; c.lineWidth = 2; circle(c, x, y, r * 0.45); c.stroke();
  },
  tape(c, x, y, r, g) {
    const col = g.pick(['#c0c7d4', '#ffcf3a', '#ff4d3d', '#3db8ff']);
    shadowBlob(c, x, y, r, r);
    glossCircle(c, x, y, r, col);
    c.strokeStyle = 'rgba(0,0,0,.12)'; c.lineWidth = 1;
    for (let i = 1; i < 6; i++) { circle(c, x, y, r * (0.62 + i * 0.06)); c.stroke(); }
    c.fillStyle = '#c99a5b'; circle(c, x, y, r * 0.6); c.fill();
    c.fillStyle = '#2f8f6a'; circle(c, x, y, r * 0.48); c.fill();
  },
  paintcan(c, x, y, r, g) {
    const col = g.pick(['#ff4d3d', '#3db8ff', '#ffcf3a', '#a96bff', '#3ddc84']);
    shadowBlob(c, x, y, r, r);
    const gr = c.createRadialGradient(x - r * 0.3, y - r * 0.3, 2, x, y, r);
    gr.addColorStop(0, '#ffffff'); gr.addColorStop(1, '#8e97a8');
    c.fillStyle = gr; circle(c, x, y, r); c.fill();
    c.strokeStyle = '#6b7281'; c.lineWidth = 3; circle(c, x, y, r * 0.86); c.stroke();
    c.fillStyle = col; circle(c, x, y, r * 0.7); c.fill();
    c.fillStyle = 'rgba(255,255,255,.3)'; c.beginPath(); c.ellipse(x - r * 0.2, y - r * 0.25, r * 0.3, r * 0.14, -0.6, 0, TAU); c.fill();
    c.fillStyle = col; const a = g() * TAU;
    c.beginPath(); c.ellipse(x + Math.cos(a) * r * 0.95, y + Math.sin(a) * r * 0.95, r * 0.2, r * 0.13, a, 0, TAU); c.fill();
  },
  gear(c, x, y, r, g) {
    const teeth = 10, rot = g() * TAU;
    for (let pass = 0; pass < 2; pass++) {
      const o = pass ? 0 : 5;
      c.beginPath();
      for (let i = 0; i < teeth * 2; i++) {
        const a = rot + i * Math.PI / teeth, rr = i % 2 ? r * 0.8 : r;
        c.lineTo(x + o + Math.cos(a - 0.12) * rr, y + o + Math.sin(a - 0.12) * rr);
        c.lineTo(x + o + Math.cos(a + 0.12) * rr, y + o + Math.sin(a + 0.12) * rr);
      }
      c.closePath();
      if (pass) {
        const gr = c.createLinearGradient(x - r, y - r, x + r, y + r);
        gr.addColorStop(0, '#ffe08a'); gr.addColorStop(1, '#b07a1e');
        c.fillStyle = gr;
      } else c.fillStyle = 'rgba(0,0,0,.3)';
      c.fill();
    }
    c.fillStyle = '#2f8f6a'; circle(c, x, y, r * 0.3); c.fill();
  },
  ruler(c, x, y, r, g) {
    c.save(); c.translate(x, y); c.rotate(g() * TAU);
    c.fillStyle = 'rgba(0,0,0,.2)'; c.fillRect(-r + 5, -16 + 6, r * 2, 32);
    c.fillStyle = '#ffd84a'; c.fillRect(-r, -16, r * 2, 32);
    c.fillStyle = '#4a3a10';
    for (let i = 0; i <= r * 2; i += 8) c.fillRect(-r + i, -16, 1.5, i % 40 === 0 ? 14 : 7);
    c.font = 'bold 9px system-ui'; c.textAlign = 'center';
    for (let i = 40, n = 1; i < r * 2; i += 40, n++) c.fillText(n, -r + i, 9);
    c.restore();
  },
  wrench(c, x, y, r, g) {
    c.save(); c.translate(x, y); c.rotate(g() * TAU);
    for (let pass = 0; pass < 2; pass++) {
      const o = pass ? 0 : 5;
      c.fillStyle = pass ? '#b9c0cc' : 'rgba(0,0,0,.25)';
      rrect(c, -r + o, -6 + o, r * 1.6, 12, 6); c.fill();
      circle(c, r * 0.65 + o, o, 15); c.fill();
    }
    c.fillStyle = '#2f8f6a'; c.fillRect(r * 0.65, -6, 18, 12);
    c.fillStyle = 'rgba(255,255,255,.4)'; c.fillRect(-r + 6, -4, r * 1.3, 3);
    c.restore();
  },
  screw(c, x, y, r, g) {
    c.save(); c.translate(x, y); c.rotate(g() * TAU);
    c.fillStyle = 'rgba(0,0,0,.25)'; c.fillRect(-r + 3, -2 + 4, r * 1.6, 5);
    c.fillStyle = '#9aa2b0'; c.fillRect(-r, -2.5, r * 1.6, 5);
    c.strokeStyle = '#6b7281'; c.lineWidth = 1; for (let i = -r; i < r * 0.6; i += 4) { c.beginPath(); c.moveTo(i, -2.5); c.lineTo(i + 2, 2.5); c.stroke(); }
    glossCircle(c, r * 0.65, 0, 7, '#c8ced8');
    c.restore();
  },
  // garden
  pot(c, x, y, r, g) {
    shadowBlob(c, x, y, r * 1.1, r * 1.1, 0.35);
    glossCircle(c, x, y, r, '#d9663a');
    c.fillStyle = '#5a3a22'; circle(c, x, y, r * 0.78); c.fill();
    const leaf = g.pick(['#2e9e48', '#3fb85a']);
    for (let i = 0; i < 9; i++) {
      const a = g() * TAU;
      c.save(); c.translate(x, y); c.rotate(a);
      c.fillStyle = i % 2 ? leaf : shade(leaf, -0.2);
      c.beginPath(); c.ellipse(r * 0.42, 0, r * 0.46, r * 0.18, 0, 0, TAU); c.fill();
      c.restore();
    }
    const fc = g.pick(['#ff5d8f', '#ffcf3a', '#ffffff', '#a96bff']);
    for (let i = 0; i < 4; i++) { const a = g() * TAU, d = r * g.range(0.1, 0.55); flowerAt(c, x + Math.cos(a) * d, y + Math.sin(a) * d, r * 0.18, fc); }
  },
  rock(c, x, y, r, g) {
    c.fillStyle = 'rgba(0,30,0,.28)'; polyPath(c, x + 5, y + 6, r, 8, 0, 0.3, g); c.fill();
    const gr = c.createRadialGradient(x - r * 0.3, y - r * 0.3, 2, x, y, r * 1.1);
    gr.addColorStop(0, '#c9ccd2'); gr.addColorStop(1, '#6d727c');
    c.fillStyle = gr; polyPath(c, x, y, r, 8, g(), 0.3, g); c.fill();
    c.fillStyle = 'rgba(80,140,60,.5)'; circle(c, x + r * 0.2, y + r * 0.25, r * 0.3); c.fill();
  },
  mushroom(c, x, y, r) {
    shadowBlob(c, x, y, r, r, 0.3);
    glossCircle(c, x, y, r, '#e8303a');
    c.fillStyle = '#fff';
    for (const [dx, dy, s] of [[-0.4, -0.3, 0.2], [0.35, -0.2, 0.16], [0, 0.35, 0.18], [-0.3, 0.35, 0.1], [0.4, 0.35, 0.1]]) { circle(c, x + dx * r, y + dy * r, s * r); c.fill(); }
  },
  flower(c, x, y, r, g) { flowerAt(c, x, y, r, g.pick(['#ff5d8f', '#ffcf3a', '#ffffff', '#a96bff', '#ff9a2e'])); },
  stone(c, x, y, r, g) {
    c.save(); c.translate(x, y); c.rotate(g() * TAU);
    c.fillStyle = 'rgba(0,30,0,.2)'; c.beginPath(); c.ellipse(4, 5, r, r * 0.75, 0, 0, TAU); c.fill();
    c.fillStyle = '#b9b4a8'; c.beginPath(); c.ellipse(0, 0, r, r * 0.75, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(255,255,255,.18)'; c.beginPath(); c.ellipse(-r * 0.2, -r * 0.2, r * 0.6, r * 0.4, 0, 0, TAU); c.fill();
    c.fillStyle = 'rgba(0,0,0,.08)'; for (let i = 0; i < 6; i++) { circle(c, g.range(-r, r) * 0.6, g.range(-r, r) * 0.45, g.range(2, 5)); c.fill(); }
    c.restore();
  },
  leaf(c, x, y, r, g) {
    c.save(); c.translate(x, y); c.rotate(g() * TAU);
    c.fillStyle = g.pick(['#e0a030', '#c8532e', '#8fb83a']);
    c.beginPath(); c.ellipse(0, 0, r, r * 0.45, 0, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(0,0,0,.2)'; c.lineWidth = 1.5; c.beginPath(); c.moveTo(-r, 0); c.lineTo(r, 0); c.stroke();
    c.restore();
  },
  can(c, x, y, r, g) {
    c.save(); c.translate(x, y); c.rotate(g() * TAU);
    shadowBlob(c, 0, 0, r * 1.2, r);
    c.fillStyle = '#2e8fd6'; c.save(); c.rotate(-0.35); rrect(c, r * 0.5, -6, r * 0.9, 12, 5); c.fill(); c.restore();
    glossCircle(c, 0, 0, r * 0.75, '#3db8ff');
    c.fillStyle = '#1d5f99'; circle(c, 0, 0, r * 0.4); c.fill();
    c.strokeStyle = '#2e8fd6'; c.lineWidth = 6; c.beginPath(); c.arc(-r * 0.2, 0, r * 0.7, 2.2, 4.1); c.stroke();
    c.restore();
  },
  // snow
  candle(c, x, y, r) {
    shadowBlob(c, x, y, r, r, 0.3);
    glossCircle(c, x, y, r, '#fff3dc');
    c.fillStyle = '#f2dcb8'; circle(c, x, y, r * 0.7); c.fill();
    c.fillStyle = '#3a2a1a'; circle(c, x, y, 2.5); c.fill();
    c.fillStyle = '#ffd36b'; c.beginPath(); c.ellipse(x, y - 4, 4, 7, 0, 0, TAU); c.fill();
    c.fillStyle = '#fff8d8'; c.beginPath(); c.ellipse(x, y - 3, 2, 4, 0, 0, TAU); c.fill();
  },
  ornament(c, x, y, r, g) {
    c.fillStyle = 'rgba(0,0,30,.35)'; circle(c, x + 4, y + 6, r); c.fill();
    const col = g.pick(['#e8344a', '#3db8ff', '#ffcf3a', '#3ddc84', '#a96bff']);
    glossCircle(c, x, y, r, col);
    c.strokeStyle = 'rgba(255,255,255,.55)'; c.lineWidth = 2; c.beginPath(); c.arc(x, y, r * 0.7, 0.2, 1.4); c.stroke();
    c.fillStyle = '#d4af37'; c.fillRect(x - 4, y - r - 3, 8, 6);
  },
  gift(c, x, y, r, g) {
    const col = g.pick(['#e8344a', '#2fb36d', '#3db8ff', '#a96bff']);
    shadowBlob(c, x, y, r * 1.1, r * 1.1, 0.35);
    const a = g.range(-0.5, 0.5);
    boxTop(c, x, y, r * 0.8, a, col, 7);
    c.save(); c.translate(x, y); c.rotate(a);
    c.fillStyle = '#ffd84a'; c.fillRect(-r * 0.8, -4, r * 1.6, 8); c.fillRect(-4, -r * 0.8, 8, r * 1.6);
    c.fillStyle = '#ffe98a'; c.beginPath(); c.ellipse(-7, 0, 9, 5, 0.5, 0, TAU); c.fill(); c.beginPath(); c.ellipse(7, 0, 9, 5, -0.5, 0, TAU); c.fill();
    c.restore();
  },
  pinecone(c, x, y, r, g) {
    c.save(); c.translate(x, y); c.rotate(g() * TAU);
    c.fillStyle = 'rgba(0,0,30,.3)'; c.beginPath(); c.ellipse(4, 5, r * 1.3, r * 0.8, 0, 0, TAU); c.fill();
    c.fillStyle = '#7a4a26'; c.beginPath(); c.ellipse(0, 0, r * 1.3, r * 0.8, 0, 0, TAU); c.fill();
    c.fillStyle = '#a8693a';
    for (let i = -3; i <= 3; i++) for (let j = -1; j <= 1; j++) { c.beginPath(); c.ellipse(i * r * 0.32, j * r * 0.42 + (i % 2) * 3, r * 0.2, r * 0.14, 0, 0, TAU); c.fill(); }
    c.fillStyle = 'rgba(255,255,255,.75)'; c.beginPath(); c.ellipse(-r * 0.3, -r * 0.3, r * 0.5, r * 0.2, 0, 0, TAU); c.fill();
    c.restore();
  },
  branch(c, x, y, r, g) {
    c.save(); c.translate(x, y); c.rotate(g() * TAU);
    c.strokeStyle = '#5a3a22'; c.lineWidth = 4; c.beginPath(); c.moveTo(-r, 0); c.lineTo(r, 0); c.stroke();
    for (let i = -r; i < r; i += 5) {
      c.strokeStyle = g() < 0.5 ? '#1f6b3a' : '#2b8a4b'; c.lineWidth = 2.5;
      c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 8, -14 - g() * 6); c.stroke();
      c.beginPath(); c.moveTo(i, 0); c.lineTo(i + 8, 14 + g() * 6); c.stroke();
    }
    c.fillStyle = 'rgba(255,255,255,.8)'; for (let i = 0; i < 7; i++) { circle(c, g.range(-r, r), g.range(-12, 12), g.range(2, 5)); c.fill(); }
    c.restore();
  },
  snowpile(c, x, y, r, g) {
    for (let i = 0; i < 6; i++) {
      const bx = x + g.range(-r, r) * 0.6, by = y + g.range(-r, r) * 0.5, br = g.range(r * 0.3, r * 0.6);
      c.fillStyle = 'rgba(120,150,200,.35)'; circle(c, bx + 3, by + 4, br); c.fill();
      c.fillStyle = '#f6fbff'; circle(c, bx, by, br); c.fill();
    }
  },
  // desk
  notebook(c, x, y, r, g) {
    const col = g.pick(['#3d6bff', '#e8344a', '#2fb36d', '#a96bff']);
    c.save(); c.translate(x, y); c.rotate(g.range(-0.6, 0.6));
    c.fillStyle = 'rgba(0,0,0,.35)'; c.fillRect(-r * 0.75 + 7, -r + 9, r * 1.5, r * 2);
    c.fillStyle = col; c.fillRect(-r * 0.75, -r, r * 1.5, r * 2);
    c.fillStyle = '#fbf8ef'; c.fillRect(-r * 0.68, -r * 0.94, r * 1.4, r * 1.88);
    c.strokeStyle = 'rgba(80,120,200,.4)'; c.lineWidth = 1;
    for (let i = -r * 0.8; i < r * 0.9; i += 12) { c.beginPath(); c.moveTo(-r * 0.6, i); c.lineTo(r * 0.68, i); c.stroke(); }
    c.strokeStyle = 'rgba(230,80,80,.5)'; c.beginPath(); c.moveTo(-r * 0.42, -r * 0.94); c.lineTo(-r * 0.42, r * 0.94); c.stroke();
    c.fillStyle = '#9aa2b0'; for (let i = -r * 0.85; i < r * 0.9; i += 14) { circle(c, -r * 0.72, i, 4); c.fill(); }
    c.restore();
  },
  pencil(c, x, y, r, g) {
    c.save(); c.translate(x, y); c.rotate(g() * TAU);
    c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(-r + 5, -6 + 7, r * 1.7, 12);
    c.fillStyle = '#ffc61a'; c.fillRect(-r, -6, r * 1.7, 12);
    c.fillStyle = '#e6a800'; c.fillRect(-r, -2, r * 1.7, 4);
    c.fillStyle = '#f1d1a5'; c.beginPath(); c.moveTo(r * 0.7, -6); c.lineTo(r, 0); c.lineTo(r * 0.7, 6); c.fill();
    c.fillStyle = '#333'; c.beginPath(); c.moveTo(r * 0.9, -2); c.lineTo(r, 0); c.lineTo(r * 0.9, 2); c.fill();
    c.fillStyle = '#c0c4cc'; c.fillRect(-r - 2, -6, 10, 12);
    c.fillStyle = '#ff8fa8'; rrect(c, -r - 12, -6, 12, 12, 4); c.fill();
    c.restore();
  },
  eraser(c, x, y, r, g) {
    c.save(); c.translate(x, y); c.rotate(g() * TAU);
    c.fillStyle = 'rgba(0,0,0,.35)'; rrect(c, -r + 5, -r * 0.6 + 6, r * 2, r * 1.2, 5); c.fill();
    c.fillStyle = '#ff8fa8'; rrect(c, -r, -r * 0.6, r * 2, r * 1.2, 5); c.fill();
    c.fillStyle = '#3d6bff'; c.fillRect(-r * 0.2, -r * 0.6, r * 1.2, r * 1.2);
    c.fillStyle = 'rgba(255,255,255,.35)'; rrect(c, -r * 0.9, -r * 0.5, r * 1.8, r * 0.25, 3); c.fill();
    c.restore();
  },
  sticky(c, x, y, r, g) {
    c.save(); c.translate(x, y); c.rotate(g.range(-0.4, 0.4));
    c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(-r + 5, -r + 6, r * 2, r * 2);
    c.fillStyle = g.pick(['#fff176', '#ff9ec7', '#9ef0c9', '#9ed3ff']); c.fillRect(-r, -r, r * 2, r * 2);
    c.strokeStyle = 'rgba(40,40,80,.45)'; c.lineWidth = 2;
    for (let i = 0; i < 3; i++) { c.beginPath(); c.moveTo(-r * 0.7, -r * 0.4 + i * r * 0.4); c.lineTo(r * (0.2 + g() * 0.5), -r * 0.4 + i * r * 0.4); c.stroke(); }
    c.restore();
  },
  keyboard(c, x, y, r, g) {
    c.save(); c.translate(x, y); c.rotate(g.range(-0.3, 0.3));
    const w = r * 2, h = r * 0.75;
    c.fillStyle = 'rgba(0,0,0,.4)'; rrect(c, -w / 2 + 8, -h / 2 + 10, w, h, 12); c.fill();
    c.fillStyle = '#2b2f45'; rrect(c, -w / 2, -h / 2, w, h, 12); c.fill();
    const kw = (w - 20) / 14;
    for (let row = 0; row < 5; row++) for (let k = 0; k < 14; k++) {
      c.fillStyle = (row === 4 && k > 3 && k < 10) ? '#4b5170' : '#3c4260';
      if (row === 4 && k > 4 && k < 10) continue;
      rrect(c, -w / 2 + 10 + k * kw + 1, -h / 2 + 10 + row * (h - 20) / 5 + 1, kw - 3, (h - 20) / 5 - 3, 3); c.fill();
    }
    c.fillStyle = '#4b5170'; rrect(c, -w / 2 + 10 + 4 * kw + 1, -h / 2 + 10 + 4 * (h - 20) / 5 + 1, kw * 6 - 3, (h - 20) / 5 - 3, 3); c.fill();
    c.restore();
  },
  clip(c, x, y, r, g) {
    c.save(); c.translate(x, y); c.rotate(g() * TAU);
    c.strokeStyle = g.pick(['#c8ced8', '#ff5d8f', '#3db8ff']); c.lineWidth = 2.5;
    rrect(c, -r, -r * 0.35, r * 2, r * 0.7, r * 0.35); c.stroke();
    rrect(c, -r * 0.7, -r * 0.18, r * 1.5, r * 0.36, r * 0.18); c.stroke();
    c.restore();
  },
};
function flowerAt(c, x, y, r, col) {
  for (let i = 0; i < 5; i++) {
    const a = i * TAU / 5;
    c.fillStyle = col; circle(c, x + Math.cos(a) * r * 0.6, y + Math.sin(a) * r * 0.6, r * 0.5); c.fill();
  }
  c.fillStyle = '#ffb21c'; circle(c, x, y, r * 0.38); c.fill();
}

// ---- surfaces ----
function noiseDots(c, W, H, n, cols, rmin, rmax, g, alpha) {
  c.globalAlpha = alpha;
  for (let i = 0; i < n; i++) { c.fillStyle = cols[i % cols.length]; circle(c, g() * W, g() * H, g.range(rmin, rmax)); c.fill(); }
  c.globalAlpha = 1;
}
const SURF = {
  kitchen(c, W, H, g) {
    const ph = 150;
    for (let y = 0; y < H; y += ph) {
      const base = ['#c98b52', '#c4854c', '#cf9259', '#be7f47'][g.int(0, 3)];
      c.fillStyle = base; c.fillRect(0, y, W, ph);
      c.strokeStyle = 'rgba(110,60,20,.18)'; c.lineWidth = 2;
      for (let k = 0; k < 7; k++) {
        const yy = y + g() * ph; c.beginPath(); c.moveTo(0, yy);
        for (let x = 0; x <= W; x += 80) c.lineTo(x, yy + Math.sin(x * 0.004 + k) * 8);
        c.stroke();
      }
      c.fillStyle = 'rgba(80,40,10,.35)'; c.fillRect(0, y, W, 3);
      for (let x = g() * 900; x < W; x += 700 + g() * 600) { c.fillRect(x, y, 3, ph); }
    }
  },
  rug(c, W, H, g) {
    c.fillStyle = '#3aa7a0'; c.fillRect(0, 0, W, H);
    noiseDots(c, W, H, 9000, ['#2f938d', '#48b9b1', '#329c96'], 1, 3, g, 0.6);
    const bands = [['#ffcf3a', 60], ['#ff6b6b', 90], ['#fff4dc', 104], ['#ff6b6b', 118]];
    for (const [col, inset] of bands) { c.strokeStyle = col; c.lineWidth = 10; c.strokeRect(inset, inset, W - inset * 2, H - inset * 2); }
    c.fillStyle = 'rgba(255,255,255,.08)';
    for (let x = 200; x < W - 200; x += 160) for (let y = 200; y < H - 200; y += 160) { c.save(); c.translate(x, y); c.rotate(Math.PI / 4); c.fillRect(-24, -24, 48, 48); c.restore(); }
  },
  sand(c, W, H, g) {
    c.fillStyle = '#efd193'; c.fillRect(0, 0, W, H);
    for (let i = 0; i < 30; i++) {
      const gr = c.createRadialGradient(0, 0, 10, 0, 0, 200);
      gr.addColorStop(0, 'rgba(200,160,90,.28)'); gr.addColorStop(1, 'rgba(200,160,90,0)');
      c.save(); c.translate(g() * W, g() * H); c.fillStyle = gr; circle(c, 0, 0, 200); c.fill(); c.restore();
    }
    noiseDots(c, W, H, 14000, ['#d9b46e', '#fff0c4', '#c79f5c'], 0.8, 2.2, g, 0.7);
    c.strokeStyle = 'rgba(180,140,70,.25)'; c.lineWidth = 3;
    for (let k = 0; k < 40; k++) {
      const x0 = g() * W, y0 = g() * H; c.beginPath();
      for (let t = 0; t < 8; t++) { const xx = x0 + t * 22, yy = y0 + Math.sin(t * 0.9) * 6; t ? c.lineTo(xx, yy) : c.moveTo(xx, yy); }
      c.stroke();
    }
  },
  bath(c, W, H, g) {
    const ts = 90;
    c.fillStyle = '#c9d6e3'; c.fillRect(0, 0, W, H);
    for (let y = 0; y < H; y += ts) for (let x = 0; x < W; x += ts) {
      const acc = g() < 0.07;
      const gr = c.createLinearGradient(x, y, x + ts, y + ts);
      gr.addColorStop(0, acc ? '#9fe0ea' : '#f7fbff'); gr.addColorStop(1, acc ? '#7ccfdc' : '#e3edf7');
      c.fillStyle = gr; rrect(c, x + 3, y + 3, ts - 6, ts - 6, 8); c.fill();
    }
  },
  workshop(c, W, H) {
    c.fillStyle = '#2f8f6a'; c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(255,255,255,.12)'; c.lineWidth = 1;
    for (let x = 0; x < W; x += 25) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
    for (let y = 0; y < H; y += 25) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    c.strokeStyle = 'rgba(255,255,255,.28)'; c.lineWidth = 2;
    for (let x = 0; x < W; x += 250) { c.beginPath(); c.moveTo(x, 0); c.lineTo(x, H); c.stroke(); }
    for (let y = 0; y < H; y += 250) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    c.fillStyle = 'rgba(255,255,255,.4)'; c.font = 'bold 14px system-ui';
    for (let x = 250, n = 1; x < W; x += 250, n++) c.fillText(n * 10, x + 4, 60);
    c.strokeStyle = 'rgba(255,255,255,.18)'; c.lineWidth = 2;
    for (let i = 0; i < 6; i++) { c.beginPath(); c.moveTo(0, H * (i / 6)); c.lineTo(W, H * (i / 6) + 600); c.stroke(); }
  },
  garden(c, W, H, g) {
    for (let x = 0; x < W; x += 200) { c.fillStyle = (x / 200) % 2 ? '#62b544' : '#6cc04c'; c.fillRect(x, 0, 200, H); }
    for (let i = 0; i < 18000; i++) {
      const x = g() * W, y = g() * H;
      c.strokeStyle = g.pick(['#4e9e36', '#80d05e', '#5aae3e']); c.lineWidth = 1.5;
      c.beginPath(); c.moveTo(x, y); c.lineTo(x + g.range(-3, 3), y - g.range(4, 9)); c.stroke();
    }
  },
  snow(c, W, H, g) {
    const gr = c.createLinearGradient(0, 0, 0, H);
    gr.addColorStop(0, '#e9f1fa'); gr.addColorStop(1, '#d5e2f0');
    c.fillStyle = gr; c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(140,160,190,.25)'; c.lineWidth = 2;
    for (let y = 0; y < H; y += 120) { c.beginPath(); c.moveTo(0, y); c.lineTo(W, y); c.stroke(); }
    noiseDots(c, W, H, 5000, ['#ffffff'], 1, 4, g, 0.8);
  },
  desk(c, W, H, g) {
    c.fillStyle = '#93603c'; c.fillRect(0, 0, W, H);
    c.strokeStyle = 'rgba(40,20,10,.3)'; c.lineWidth = 2;
    for (let k = 0; k < 90; k++) {
      const y0 = g() * H; c.beginPath(); c.moveTo(0, y0);
      for (let x = 0; x <= W; x += 60) c.lineTo(x, y0 + Math.sin(x * 0.003 + k) * 14);
      c.stroke();
    }
    c.strokeStyle = 'rgba(255,200,150,.07)'; c.lineWidth = 6;
    for (let k = 0; k < 30; k++) { const y0 = g() * H; c.beginPath(); c.moveTo(0, y0); c.lineTo(W, y0 + g.range(-30, 30)); c.stroke(); }
  },
};

// props per theme: [painter, count, rmin, rmax, solid]
const THEMES = {
  kitchen:  { border: '#6b3d1c', floor: '#3b2416', off: 0.6,  offGrip: 0.85, slick: '#ff9a1a', sticky: '#d98a1e', dust: '#d9a066',
              props: [['plate', 7, 74, 96, 1], ['bowl', 3, 60, 72, 1], ['mug', 5, 38, 46, 1], ['glass', 4, 28, 34, 1], ['napkin', 4, 50, 64, 0], ['spoon', 5, 46, 60, 0], ['berry', 22, 9, 14, 0], ['crumbs', 40, 12, 22, 0]] },
  rug:      { border: '#7a4a26', floor: '#4a2c18', off: 0.55, offGrip: 0.9, slick: '#bcd7ff', sticky: '#ff7ac8', dust: '#7fd6cf',
              props: [['rings', 3, 44, 52, 1], ['toyball', 4, 40, 52, 1], ['block', 18, 32, 44, 1], ['marble', 18, 10, 14, 1], ['crayon', 14, 40, 56, 0], ['puzzle', 14, 22, 30, 0]] },
  sand:     { border: '#9a6a3a', floor: '#5a3d22', off: 0.45, offGrip: 0.8, slick: '#69b9ff', sticky: '#c7a161', dust: '#e2c084',
              props: [['castle', 4, 70, 86, 1], ['bucket', 5, 44, 56, 1], ['pebble', 30, 12, 26, 1], ['shovel', 6, 50, 64, 0], ['starfish', 8, 16, 22, 0], ['shell', 20, 12, 18, 0]] },
  bath:     { border: '#7d8fa8', floor: '#4b5a70', off: 0.65, offGrip: 0.55, slick: '#ffffff', sticky: '#9be3ff', dust: '#ffffff',
              props: [['duck', 4, 36, 42, 1], ['soap', 6, 34, 42, 1], ['sponge', 4, 38, 46, 1], ['bottle', 5, 32, 40, 1], ['suds', 18, 26, 40, 0], ['toothbrush', 5, 50, 60, 0], ['drain', 3, 20, 24, 0]] },
  workshop: { border: '#4a3220', floor: '#2b1d12', off: 0.6, offGrip: 0.85, slick: '#151821', sticky: '#d9b27c', dust: '#9fd8bf',
              props: [['paintcan', 4, 46, 56, 1], ['tape', 5, 42, 50, 1], ['gear', 6, 32, 44, 1], ['nut', 20, 18, 26, 1], ['ruler', 5, 80, 110, 0], ['wrench', 6, 50, 64, 0], ['screw', 24, 14, 20, 0]] },
  garden:   { border: '#8a7a66', floor: '#5d5245', off: 0.5, offGrip: 0.8, slick: '#69b9ff', sticky: '#6b4a2a', dust: '#8acb62',
              props: [['pot', 5, 44, 54, 1], ['can', 2, 44, 48, 1], ['rock', 14, 24, 40, 1], ['mushroom', 10, 16, 24, 1], ['stone', 12, 40, 55, 0], ['flower', 50, 14, 20, 0], ['leaf', 30, 12, 18, 0]] },
  snow:     { border: '#f4f8ff', floor: '#1a2140', off: 0.55, offGrip: 0.6, slick: '#bfe6ff', sticky: '#ffffff', dust: '#ffffff',
              props: [['candle', 6, 26, 32, 1], ['gift', 6, 34, 42, 1], ['ornament', 12, 22, 30, 1], ['pinecone', 10, 18, 24, 1], ['branch', 8, 50, 70, 0], ['snowpile', 18, 26, 40, 0]] },
  desk:     { border: '#3a2214', floor: '#120c0a', off: 0.6, offGrip: 0.85, slick: '#1b2a6b', sticky: '#ff8fa8', dust: '#c8a07a',
              props: [['keyboard', 1, 150, 170, 0], ['notebook', 4, 80, 100, 0], ['mug', 4, 38, 46, 1], ['eraser', 10, 18, 24, 1], ['sticky', 10, 28, 36, 0], ['pencil', 10, 50, 70, 0], ['clip', 14, 12, 18, 0]] },
};

// ---- build the background canvas for a track ----
function renderTrackBG(T, scale) {
  const theme = THEMES[T.def.theme];
  const W = T.W, H = T.H;
  const cv = makeCanvas(W * scale, H * scale);
  const c = cv.getContext('2d');
  c.scale(scale, scale);
  const g = RNG(T.seed + 17);
  SURF[T.def.theme](c, W, H, g);

  // --- place props ---
  T.props = []; T.solids = [];
  const placed = [];
  for (const [name, count, rmin, rmax, solid] of theme.props) {
    for (let i = 0; i < count; i++) {
      for (let tries = 0; tries < 70; tries++) {
        const r = g.range(rmin, rmax);
        const x = g.range(60 + r, W - 60 - r), y = g.range(60 + r, H - 60 - r);
        const need = HALF + RAIL + r + (solid ? 26 : 12);
        if (trackDist(T, x, y) < need) continue;
        if (solid && placed.some((p) => p.solid && dist2(x, y, p.x, p.y) < (r + p.r + 14) ** 2)) continue;
        if (!solid && placed.some((p) => p.solid && dist2(x, y, p.x, p.y) < (r * 0.6 + p.r) ** 2)) continue;
        placed.push({ name, x, y, r, solid, seed: g() * 1e9 | 0 });
        break;
      }
    }
  }
  // flat first, then solid on top
  placed.sort((a, b) => a.solid - b.solid);

  // --- track ---
  const S = T.S;
  const path = new Path2D();
  S.forEach((s, i) => (i ? path.lineTo(s.x, s.y) : path.moveTo(s.x, s.y)));
  path.closePath();
  const road = T.def.road, rail = T.def.rail;
  c.lineJoin = 'round'; c.lineCap = 'round';

  // flat props under the track shadow
  for (const p of placed) if (!p.solid) P[p.name](c, p.x, p.y, p.r, RNG(p.seed));

  c.save(); c.translate(9, 12); c.strokeStyle = 'rgba(20,10,30,.28)'; c.lineWidth = HALF * 2 + RAIL * 2 + 12; c.stroke(path); c.restore();
  c.strokeStyle = shade(rail, -0.45); c.lineWidth = HALF * 2 + RAIL * 2 + 4; c.stroke(path);
  c.strokeStyle = rail; c.lineWidth = HALF * 2 + RAIL * 2; c.stroke(path);
  c.strokeStyle = shade(road, -0.22); c.lineWidth = HALF * 2 + 2; c.stroke(path);
  c.strokeStyle = road; c.lineWidth = HALF * 2 - 6; c.stroke(path);
  c.strokeStyle = shade(road, 0.12); c.lineWidth = HALF * 2 - 40; c.stroke(path);
  c.strokeStyle = shade(road, 0.2); c.lineWidth = HALF * 2 - 90; c.stroke(path);
  // seams
  c.strokeStyle = shade(road, -0.18); c.lineWidth = 2;
  for (let d = 0; d < T.L; d += 180) {
    const s = sampleAt(T, d);
    c.beginPath(); c.moveTo(s.x + s.nx * (HALF - 2), s.y + s.ny * (HALF - 2)); c.lineTo(s.x - s.nx * (HALF - 2), s.y - s.ny * (HALF - 2)); c.stroke();
  }
  // lane dashes
  c.strokeStyle = 'rgba(255,255,255,.45)'; c.lineWidth = 4; c.setLineDash([26, 30]); c.stroke(path); c.setLineDash([]);
  // curbs on bends
  for (let d = 0, k = 0; d < T.L; d += 18, k++) {
    const s = sampleAt(T, d);
    if (Math.abs(s.k) < 1 / 300) continue;
    const side = -Math.sign(s.k); // outside of the bend
    c.save(); c.translate(s.x + s.nx * side * (HALF - 6), s.y + s.ny * side * (HALF - 6)); c.rotate(s.ang);
    c.fillStyle = k % 2 ? '#ffffff' : '#ff3b3b'; c.fillRect(-9, -6, 18, 12);
    c.restore();
  }
  // start line
  {
    const s = S[0];
    c.save(); c.translate(s.x, s.y); c.rotate(s.ang);
    const cell = 12, n = Math.ceil((HALF * 2) / cell);
    for (let i = 0; i < n; i++) for (let j = 0; j < 3; j++) { c.fillStyle = (i + j) % 2 ? '#111' : '#fff'; c.fillRect(-18 + j * cell, -HALF + i * cell, cell, cell); }
    c.restore();
    for (let i = 0; i < RACERS; i++) {
      const gs = gridSlot(T, i);
      c.save(); c.translate(gs.x, gs.y); c.rotate(gs.a);
      c.strokeStyle = 'rgba(255,255,255,.75)'; c.lineWidth = 3;
      c.beginPath(); c.moveTo(-6, -16); c.lineTo(22, -16); c.moveTo(22, -16); c.lineTo(22, 16); c.lineTo(-6, 16); c.stroke();
      c.restore();
    }
  }
  // hazards
  for (const h of T.features.hazards) drawHazard(c, h, theme);
  // boost pads
  for (const b of T.features.boosts) {
    c.save(); c.translate(b.x, b.y); c.rotate(b.ang);
    c.fillStyle = 'rgba(0,0,0,.25)'; rrect(c, -30 + 3, -22 + 4, 60, 44, 10); c.fill();
    c.fillStyle = '#2b2f45'; rrect(c, -30, -22, 60, 44, 10); c.fill();
    for (let i = 0; i < 3; i++) {
      c.fillStyle = ['#ffcf3a', '#ff9a2e', '#ff4d3d'][i];
      c.beginPath(); c.moveTo(-20 + i * 14, -14); c.lineTo(-8 + i * 14, 0); c.lineTo(-20 + i * 14, 14); c.lineTo(-26 + i * 14, 14); c.lineTo(-14 + i * 14, 0); c.lineTo(-26 + i * 14, -14); c.closePath(); c.fill();
    }
    c.restore();
  }
  // ramps (books!)
  for (const rp of T.features.ramps) {
    c.save(); c.translate(rp.x, rp.y); c.rotate(rp.ang);
    const w = HALF * 2 + 16, l = rp.len;
    c.fillStyle = 'rgba(0,0,0,.3)'; c.fillRect(-l / 2 + 8, -w / 2 + 8, l + 8, w);
    c.fillStyle = shade(rp.color, -0.3); c.fillRect(-l / 2, -w / 2, l + 6, w);
    const gr = c.createLinearGradient(-l / 2, 0, l / 2, 0);
    gr.addColorStop(0, shade(rp.color, -0.15)); gr.addColorStop(1, shade(rp.color, 0.2));
    c.fillStyle = gr; c.fillRect(-l / 2, -w / 2, l, w);
    c.fillStyle = '#fbf3df'; c.fillRect(l / 2 - 2, -w / 2 + 4, 6, w - 8);
    c.fillStyle = '#ffd84a'; c.fillRect(-l / 2 + 8, -w / 2, 6, w);
    c.fillStyle = 'rgba(255,255,255,.8)';
    for (let k = -1; k <= 1; k++) { c.beginPath(); c.moveTo(-8, k * 36 - 12); c.lineTo(10, k * 36); c.lineTo(-8, k * 36 + 12); c.closePath(); c.fill(); }
    c.restore();
  }

  // solid props on top
  for (const p of placed) if (p.solid) { P[p.name](c, p.x, p.y, p.r, RNG(p.seed)); T.solids.push({ x: p.x, y: p.y, r: p.r * (p.name === 'block' || p.name === 'gift' ? 0.95 : 0.92) }); }
  T.props = placed;

  // border frame (table edge)
  c.lineWidth = 36; c.strokeStyle = theme.border; c.strokeRect(18, 18, W - 36, H - 36);
  c.lineWidth = 8; c.strokeStyle = 'rgba(0,0,0,.25)'; c.strokeRect(40, 40, W - 80, H - 80);
  c.lineWidth = 3; c.strokeStyle = 'rgba(255,255,255,.25)'; c.strokeRect(3, 3, W - 6, H - 6);

  if (T.def.night) nightPass(c, T, placed, g);
  return cv;
}

function drawHazard(c, h, theme) {
  const g = RNG(h.seed);
  const col = h.slick ? theme.slick : theme.sticky;
  c.save(); c.translate(h.x, h.y);
  c.fillStyle = rgba(col, 0.82);
  polyPath(c, 0, 0, h.r, 12, g() * 3, 0.35, g); c.fill();
  for (let i = 0; i < 5; i++) { const a = g() * TAU, d = h.r * g.range(0.95, 1.25); circle(c, Math.cos(a) * d, Math.sin(a) * d, g.range(2.5, 5)); c.fill(); }
  c.fillStyle = 'rgba(255,255,255,' + (h.slick ? 0.45 : 0.18) + ')';
  c.beginPath(); c.ellipse(-h.r * 0.3, -h.r * 0.3, h.r * 0.35, h.r * 0.16, -0.6, 0, TAU); c.fill();
  c.restore();
}

function nightPass(c, T, placed, g) {
  const W = T.W, H = T.H;
  c.save();
  c.globalCompositeOperation = 'multiply';
  c.fillStyle = T.def.theme === 'desk' ? '#7d80b4' : '#8f9ad6'; c.fillRect(0, 0, W, H);
  c.restore();
  c.save();
  c.globalCompositeOperation = 'lighter';
  const glow = (x, y, r, col, a) => {
    const gr = c.createRadialGradient(x, y, 0, x, y, r);
    gr.addColorStop(0, rgba(col, a)); gr.addColorStop(1, rgba(col, 0));
    c.fillStyle = gr; circle(c, x, y, r); c.fill();
  };
  if (T.def.theme === 'desk') {
    // desk lamp pools
    for (let i = 0; i < 4; i++) { const sp = sampleAt(T, T.L * (0.12 + i * 0.25)); glow(sp.x, sp.y, 620, i % 2 ? '#80b8ff' : '#ffcf80', i % 2 ? 0.16 : 0.26); }
  } else {
    glow(W * 0.5, -200, 1400, '#9ec9ff', 0.2); // moonlight through window
  }
  for (const p of placed) {
    if (p.name === 'candle') glow(p.x, p.y, 170, '#ffb347', 0.5);
    if (p.name === 'ornament') glow(p.x, p.y, 40, '#ffffff', 0.15);
  }
  // fairy lights along the border
  const cols = ['#ff4d3d', '#ffcf3a', '#3ddc84', '#3db8ff', '#ff7ac8'];
  let k = 0;
  const bulb = (x, y) => { const col = cols[k++ % cols.length]; glow(x, y, 46, col, 0.55); c.fillStyle = col; circle(c, x, y, 6); c.fill(); };
  for (let x = 60; x < W - 40; x += 70) { bulb(x, 22 + Math.sin(x * 0.05) * 6); bulb(x, H - 22 + Math.sin(x * 0.05) * 6); }
  for (let y = 90; y < H - 60; y += 70) { bulb(22, y); bulb(W - 22, y); }
  c.restore();
}
