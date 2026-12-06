// Draws the world at 64 art px per tile, scaled to the screen, with a soft darkness map lit by the headlamp.

import { W, H, T, TILE, BIOMES, ORES, biomeAt, solid } from "./data.js";
import { TOWN, SPAWN_X } from "./game.js";
import { clamp, lerp, hash2, mulberry, mix } from "./util.js";
import { noLig } from "./fx.js";

function gradCanvas(w, h, stops, vertical = true) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d");
  const gr = vertical ? g.createLinearGradient(0, 0, 0, h) : g.createLinearGradient(0, 0, w, 0);
  stops.forEach(([o, col]) => gr.addColorStop(o, col));
  g.fillStyle = gr; g.fillRect(0, 0, w, h);
  return c;
}
function radial(r, col) {
  const c = document.createElement("canvas");
  c.width = c.height = r * 2;
  const g = c.getContext("2d");
  const gr = g.createRadialGradient(r, r, 0, r, r, r);
  gr.addColorStop(0, col); gr.addColorStop(1, "rgba(0,0,0,0)");
  g.fillStyle = gr; g.fillRect(0, 0, r * 2, r * 2);
  return c;
}
function hills(w, h, seed, cols, amp, base) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const g = c.getContext("2d"), r = mulberry(seed);
  const ph = [r() * 6, r() * 6, r() * 6];
  for (let x = 0; x < w; x++) {
    const y = base - (Math.sin(x / w * Math.PI * 2 * 2 + ph[0]) * 0.5 + Math.sin(x / w * Math.PI * 2 * 5 + ph[1]) * 0.25 + Math.sin(x / w * Math.PI * 2 * 11 + ph[2]) * 0.1) * amp;
    for (let yy = Math.floor(y); yy < h; yy++) {
      const k = (yy - y) / (h - y);
      g.fillStyle = cols[Math.min(cols.length - 1, Math.floor(k * cols.length * 1.6))];
      g.fillRect(x, yy, 1, 1);
    }
  }
  return c;
}
function cloud(seed) {
  const c = document.createElement("canvas");
  c.width = 160; c.height = 60;
  const g = c.getContext("2d"), r = mulberry(seed);
  for (let i = 0; i < 6; i++) {
    const x = 30 + r() * 100, y = 30 + r() * 10, rr = 14 + r() * 14;
    g.fillStyle = "#cfe6ff"; g.beginPath(); g.arc(Math.round(x), Math.round(y + 4), rr, 0, 7); g.fill();
  }
  for (let i = 0; i < 6; i++) {
    const x = 30 + r() * 100, y = 26 + r() * 10, rr = 12 + r() * 12;
    g.fillStyle = "#ffffff"; g.beginPath(); g.arc(Math.round(x), Math.round(y), rr, 0, 7); g.fill();
  }
  return c;
}

export class Renderer {
  constructor(canvas, art, img) {
    this.cv = canvas;
    this.g = canvas.getContext("2d");
    this.A = art; this.img = img;
    this.cam = { x: SPAWN_X * TILE, y: -4 * TILE };
    this.lightCv = document.createElement("canvas");
    this.lightG = this.lightCv.getContext("2d");
    this.aoTop = gradCanvas(TILE, 18, [[0, "rgba(0,0,0,0.55)"], [1, "rgba(0,0,0,0)"]]);
    this.aoBot = gradCanvas(TILE, 10, [[0, "rgba(0,0,0,0)"], [1, "rgba(0,0,0,0.35)"]]);
    this.aoL = gradCanvas(12, TILE, [[0, "rgba(0,0,0,0.45)"], [1, "rgba(0,0,0,0)"]], false);
    this.aoR = gradCanvas(12, TILE, [[0, "rgba(0,0,0,0)"], [1, "rgba(0,0,0,0.45)"]], false);
    this.glowLava = radial(110, "rgba(255,110,30,0.55)");
    this.glowLamp = radial(90, "rgba(255,230,160,0.35)");
    this.glowCyan = radial(80, "rgba(120,230,255,0.45)");
    this.glowGold = radial(70, "rgba(255,210,80,0.5)");
    this.hillsFar = hills(1024, 220, 3, ["#8fb8d8", "#7aa6c8", "#6a96b8"], 50, 120);
    this.hillsNear = hills(1024, 200, 9, ["#5a9a4a", "#4a8a3e", "#3e7a34", "#346a2c"], 34, 90);
    this.clouds = [1, 2, 3, 4].map(cloud);
    this.decor = [
      { k: "tree", i: 0, x: 0.2 }, { k: "bush", i: 0, x: 14.2 }, { k: "tree", i: 1, x: 14.6 }, { k: "bush", i: 1, x: 23.4 },
      { k: "tree", i: 2, x: 23.2 }, { k: "bush", i: 2, x: 37.2 }, { k: "tree", i: 0, x: 37.4 },
    ];
    this.resize();
  }
  resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.round(window.innerWidth * dpr), h = Math.round(window.innerHeight * dpr);
    this.cv.width = w; this.cv.height = h;
    this.dpr = dpr;
    const portrait = h > w;
    this.baseWant = portrait ? Math.min(w / (8.2 * TILE), h / (12 * TILE)) : h / (10.5 * TILE);
    this.zoom = this.zoom || 1;
    this.applyZoom();
  }
  applyZoom() {
    const w = this.cv.width, h = this.cv.height;
    const want = this.baseWant * this.zoom;
    this.tpx = Math.max(16, Math.round(TILE * want));
    this.S = this.tpx / TILE;
    this.vw = w / this.S; this.vh = h / this.S;
  }
  follow(game, dt, snap = false) {
    const p = game.p;
    // pull the camera back for the boss so the whole worm fits
    const z = (game.boss.fighting ? 0.68 : 1) * (this.capZoom || 1);
    if (Math.abs(this.zoom - z) > 0.002) {
      this.zoom += (z - this.zoom) * (snap ? 1 : Math.min(1, dt * 2.5));
      const old = this.tpx;
      if (Math.round(TILE * this.baseWant * this.zoom) !== old) {
        const cx = this.cam.x + this.vw / 2, cy = this.cam.y + this.vh / 2;
        this.applyZoom();
        this.cam.x = cx - this.vw / 2; this.cam.y = cy - this.vh / 2;
      }
    }
    const tx = (p.x + 0.5) * TILE - this.vw / 2;
    let ty = (p.y + 0.5) * TILE - this.vh * (this.camBias ?? 0.48);
    if (p.cy < 1) ty = Math.min(ty, -this.vh * 0.64);
    const k = snap ? 1 : 1 - Math.pow(0.0025, dt);
    this.cam.x = lerp(this.cam.x, tx, k);
    this.cam.y = lerp(this.cam.y, ty, p.state === "fall" ? Math.max(k, 0.25) : k);
    const maxX = W * TILE - this.vw;
    this.cam.x = maxX < 0 ? maxX / 2 : clamp(this.cam.x, 0, maxX);
    this.cam.y = Math.min(this.cam.y, H * TILE - this.vh);
  }

  draw(game, fx, opts = {}) {
    const g = this.g, A = this.A, S = this.S, world = game.world, p = game.p;
    let sx = 0, sy = 0;
    if (game.shakeT > 0) { sx = (Math.random() - 0.5) * game.shakeK * 2; sy = (Math.random() - 0.5) * game.shakeK * 2; }
    const camX = Math.round((this.cam.x + sx) * S), camY = Math.round((this.cam.y + sy) * S);
    const ox = camX / S, oy = camY / S;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.imageSmoothingEnabled = false;
    this.drawSky(g, oy, game.time);
    g.setTransform(S, 0, 0, S, -camX, -camY);
    g.imageSmoothingEnabled = false;
    const x0 = Math.max(-1, Math.floor(ox / TILE) - 1), x1 = Math.min(W, Math.ceil((ox + this.vw) / TILE) + 1);
    const y0 = Math.max(-6, Math.floor(oy / TILE) - 1), y1 = Math.min(H, Math.ceil((oy + this.vh) / TILE) + 1);
    const view = { x0: ox, y0: oy, x1: ox + this.vw, y1: oy + this.vh };
    if (y0 < 1) this.drawTown(g, game, fx);
    this.drawTiles(g, game, x0, x1, Math.max(0, y0), y1);
    // gadgets and entities
    for (const b of game.bombs) {
      const blink = Math.sin(game.time * (b.t < 0.6 ? 40 : 14)) > 0;
      g.drawImage(A.icons.bomb, (b.x + 0.5) * TILE - 24, (b.y + 1) * TILE - 52, 48, 48);
      if (blink) { g.globalCompositeOperation = "lighter"; g.drawImage(this.glowGold, (b.x + 0.5) * TILE - 40, (b.y + 0.5) * TILE - 60, 80, 80); g.globalCompositeOperation = "source-over"; }
    }
    for (const f of game.flares) g.drawImage(A.icons.flare, (f.x + 0.5) * TILE - 20, (f.y + 1) * TILE - 44, 40, 40);
    for (const f of game.falling) {
      if (f.k === "glob") { g.drawImage(this.glowLava, (f.x + 0.5) * TILE - 40, (f.y + 0.5) * TILE - 40, 80, 80); g.fillStyle = "#ffe070"; g.fillRect((f.x + 0.5) * TILE - 10, (f.y + 0.5) * TILE - 10, 20, 20); g.fillStyle = "#ff6a1a"; g.fillRect((f.x + 0.5) * TILE - 14, (f.y + 0.5) * TILE - 6, 28, 12); continue; }
      const im = f.k === "icicle" ? A.icicle : A.boulder;
      g.drawImage(im, f.x * TILE, f.y * TILE);
    }
    for (const e of game.enemies) {
      const fr = A.enemies[e.kind][Math.floor(e.t * 6) % 2];
      const face = e.move === "fly" ? (e.vx < 0 ? "l" : "r") : e.dir < 0 ? "l" : "r";
      const im = fr[face];
      g.drawImage(im, Math.round(e.x * TILE), Math.round(e.y * TILE) + 2);
      if (e.hurtT > 0) { g.globalCompositeOperation = "lighter"; g.globalAlpha = e.hurtT * 4; g.drawImage(im, Math.round(e.x * TILE), Math.round(e.y * TILE) + 2); g.globalAlpha = 1; g.globalCompositeOperation = "source-over"; }
      if (e.hp < e.maxHp * Math.pow(1.6, game.save.ng)) {
        const w = 40, f = clamp(e.hp / (e.maxHp * Math.pow(1.6, game.save.ng)));
        g.fillStyle = "#1a1020"; g.fillRect(e.x * TILE + 12, e.y * TILE + 2, w, 6);
        g.fillStyle = "#ff5a5a"; g.fillRect(e.x * TILE + 13, e.y * TILE + 3, (w - 2) * f, 4);
      }
    }
    game.boss.draw(g, A);
    if (!opts.hidePlayer) this.drawMole(g, game);
    fx.drawParts(g);
    if (!opts.noLight) this.drawLight(g, game, x0, x1, Math.max(0, y0), y1, ox, oy);
    fx.drawFx(g, view);
    if (game.radar > 0 && p.cy >= 0) this.drawRadar(g, game);
    this.drawLabels(g, game);
    fx.drawTexts(g, S);
    g.setTransform(1, 0, 0, 1, 0, 0);
  }

  drawSky(g, oy, time) {
    const w = this.cv.width, h = this.cv.height, S = this.S;
    const horizon = Math.round(-oy * S); // screen y of the surface
    if (horizon <= 0) { g.fillStyle = "#08060c"; g.fillRect(0, 0, w, h); return; }
    const gr = g.createLinearGradient(0, horizon - 900 * S, 0, horizon);
    gr.addColorStop(0, "#5aa8ec"); gr.addColorStop(0.6, "#9cd4ff"); gr.addColorStop(1, "#ffe8b8");
    g.fillStyle = gr; g.fillRect(0, 0, w, Math.min(h, horizon + 2));
    // sun
    g.fillStyle = "#fff6c8";
    const sunX = w * 0.78, sunY = horizon - 560 * S;
    g.beginPath(); g.arc(sunX, sunY, 46 * S, 0, 7); g.fill();
    g.fillStyle = "rgba(255,246,200,0.25)"; g.beginPath(); g.arc(sunX, sunY, 70 * S, 0, 7); g.fill();
    const cx = this.cam.x;
    this.clouds.forEach((c, i) => {
      const x = (((i * 520 + time * (8 + i * 3) - cx * 0.1) % (w / S + 300)) + w / S + 300) % (w / S + 300) - 160;
      g.drawImage(c, x * S, horizon - (620 - i * 70) * S, c.width * S * 1.4, c.height * S * 1.4);
    });
    const tile = (im, par, yOff) => {
      const iw = im.width * S * 1.5, off = (((-cx * par * S) % iw) + iw) % iw;
      for (let x = off - iw; x < w; x += iw) g.drawImage(im, x, horizon - yOff * S, iw, im.height * S * 1.5);
    };
    tile(this.hillsFar, 0.15, 330);
    tile(this.hillsNear, 0.35, 250);
    if (horizon < h) { g.fillStyle = "#08060c"; g.fillRect(0, horizon, w, h - horizon); }
  }

  drawTown(g, game, fx) {
    const A = this.A;
    for (const d of this.decor) {
      const im = d.k === "tree" ? A.trees[d.i] : A.bushes[d.i];
      g.drawImage(im, d.x * TILE, -im.height + 6);
    }
    for (const b of TOWN) {
      const im = A.build[b.id];
      g.drawImage(im, b.x * TILE + (b.w * TILE - im.width) / 2, -im.height + 4);
    }
    // fence near the dig site
    g.fillStyle = "#7a4a24";
    for (const x of [15.3, 23.7]) { g.fillRect(x * TILE, -46, 8, 46); g.fillRect(x * TILE - 8, -40, 24, 6); }
    // town torches and the campfire
    if (!this.townFx) {
      this.townFx = [fx.play("torch", 15.4 * TILE, -40, {}, true), fx.play("torch", 23.8 * TILE, -40, {}, true), fx.play("campfire", 8.1 * TILE + 70, 0, {}, true)];
    }
  }

  drawTiles(g, game, x0, x1, y0, y1) {
    const A = this.A, world = game.world, time = game.time, p = game.p;
    const lavaF = A.lava[Math.floor(time * 8) % A.lava.length];
    for (let y = y0; y < y1; y++) {
      const b = biomeAt(y), wall = A.walls[b], mat = BIOMES[b].mat;
      for (let x = x0; x < x1; x++) {
        const t = world.get(x, y), px = x * TILE, py = y * TILE;
        const isSolid = solid(t);
        if (!isSolid || t === T.BOULDER) {
          g.drawImage(wall, px, py);
          if (t !== T.LAVA) {
            if (world.solid(x, y - 1)) g.drawImage(this.aoTop, px, py);
            if (world.solid(x - 1, y)) g.drawImage(this.aoL, px, py);
            if (world.solid(x + 1, y)) g.drawImage(this.aoR, px + TILE - 12, py);
            if (world.solid(x, y + 1)) g.drawImage(this.aoBot, px, py + TILE - 10);
          }
        }
        if (t === T.LAVA) {
          g.drawImage(lavaF, px, py);
          if (world.get(x, y - 1) !== T.LAVA) {
            g.fillStyle = "#ffe070";
            for (let i = 0; i < 8; i++) g.fillRect(px + i * 8, py + Math.round(Math.sin(time * 4 + i + x) * 2), 8, 4);
          }
          continue;
        }
        if (t === T.AIR) continue;
        if (t === T.STATION) { g.drawImage(A.station, px, py); continue; }
        if (t === T.ICICLE) {
          const sh = game.icicleShake.get(y * W + x) ? (Math.random() - 0.5) * 4 : 0;
          g.drawImage(A.icicle, px + sh, py); continue;
        }
        if (t === T.BOULDER) {
          const s = game.boulderShake.get(y * W + x);
          const sh = s ? (Math.random() - 0.5) * 6 * Math.min(1, s * 2) : 0;
          g.drawImage(A.boulder, px + sh, py); continue;
        }
        const base = t === T.GAS || t === T.CHEST || t === T.RELIC ? mat : t;
        const dig = p.state === "dig" && p.digX === x && p.digY === y;
        const wob = dig ? (Math.random() - 0.5) * 3 : 0;
        g.drawImage(A.tiles[base] || A.tiles[mat], px + wob, py);
        if (t === T.GAS) g.drawImage(A.gas[(x + y) & 1], px, py);
        else if (t === T.CHEST) g.drawImage(A.chest, px, py);
        else if (t === T.RELIC) {
          g.drawImage(A.relic, px, py + Math.round(Math.sin(time * 3) * 2));
          g.globalCompositeOperation = "lighter"; g.globalAlpha = 0.35 + Math.sin(time * 4) * 0.15;
          g.drawImage(this.glowGold, px - 38, py - 38, 140, 140);
          g.globalAlpha = 1; g.globalCompositeOperation = "source-over";
        }
        const o = world.oreAt(x, y);
        if (o) {
          g.drawImage(A.ores[o - 1][((x * 7 + y * 13) % 3 + 3) % 3], px + wob, py);
        }
        // edges toward open space
        if (y === 0 && !solid(world.get(x, -1))) g.drawImage(A.grass, px, py - 6);
        else if (!world.solid(x, y - 1) && y > 0) { g.fillStyle = "rgba(255,255,255,0.14)"; g.fillRect(px, py, TILE, 3); g.fillStyle = "rgba(10,6,14,0.7)"; g.fillRect(px, py, TILE, 2); }
        if (!world.solid(x, y + 1)) { g.fillStyle = "rgba(10,6,14,0.45)"; g.fillRect(px, py + TILE - 8, TILE, 8); g.fillStyle = "rgba(10,6,14,0.8)"; g.fillRect(px, py + TILE - 2, TILE, 2); }
        if (!world.solid(x - 1, y)) { g.fillStyle = "rgba(10,6,14,0.75)"; g.fillRect(px, py, 2, TILE); g.fillStyle = "rgba(255,255,255,0.08)"; g.fillRect(px + 2, py, 2, TILE); }
        if (!world.solid(x + 1, y)) { g.fillStyle = "rgba(10,6,14,0.3)"; g.fillRect(px + TILE - 6, py, 6, TILE); g.fillStyle = "rgba(10,6,14,0.75)"; g.fillRect(px + TILE - 2, py, 2, TILE); }
        if (dig) {
          const k = clamp(p.digT / p.digDur);
          g.drawImage(A.cracks[Math.min(3, Math.floor(k * 4))], px + wob, py);
        }
      }
    }
  }

  drawMole(g, game) {
    const p = game.p, im = this.img.mole;
    if (!im) return;
    if (p.inv > 0 && Math.floor(p.inv * 14) % 2 === 0 && !p.down) return;
    let x = (p.x + 0.5) * TILE, y = (p.y + 1) * TILE;
    let sxk = 1 + p.squash * 0.28, syk = 1 - p.squash * 0.22, rot = 0;
    if (p.state === "move" && p.cy < 0) y -= Math.abs(Math.sin(p.t * Math.PI)) * 8;
    else if (p.state === "move") { y -= Math.abs(Math.sin(p.t * Math.PI)) * 4; }
    if (p.state === "fall") { sxk = 0.9; syk = 1.12; }
    if (p.state === "dig") {
      const dx = p.digX - p.cx, dy = p.digY - p.cy;
      const w = Math.sin(p.bob) * 2.5;
      x += dx * (6 + w); y += dy * (4 + w);
      rot = dx * 0.12 + Math.sin(p.bob * 0.5) * 0.05;
      sxk += Math.abs(Math.sin(p.bob)) * 0.05;
    }
    if (p.down) { rot = Math.PI / 2 * p.face; y -= 10; }
    // breathing when idle
    if (p.state === "idle" && !p.down) syk += Math.sin(game.time * 3) * 0.02;
    g.save();
    g.translate(Math.round(x), Math.round(y));
    g.rotate(rot);
    g.scale(sxk * (p.face < 0 ? -1 : 1), syk);
    g.drawImage(im, -32, -62);
    g.restore();
  }

  drawLight(g, game, x0, x1, y0, y1, ox, oy) {
    const p = game.p;
    if (y1 <= 0) return;
    const R = 2; // samples per tile
    const cols = (x1 - x0) * R + 1, rows = (y1 - y0) * R + 1;
    if (this.lightCv.width !== cols || this.lightCv.height !== rows) {
      this.lightCv.width = cols; this.lightCv.height = rows;
      this.lightImg = this.lightG.createImageData(cols, rows);
    }
    const src = [{ x: p.x + 0.5, y: p.y + 0.35, r: game.lamp, k: 1.15 }];
    for (const f of game.flares) src.push({ x: f.x + 0.5, y: f.y + 0.5, r: 7.5, k: 1 });
    for (const b of game.bombs) src.push({ x: b.x + 0.5, y: b.y + 0.5, r: 1.8, k: 0.7 });
    if (game.boss.fighting) src.push({ x: game.boss.x + 0.5, y: game.boss.y + 0.5, r: 5, k: 0.9 });
    for (const f of game.falling) if (f.k === "glob") src.push({ x: f.x + 0.5, y: f.y + 0.5, r: 2.5, k: 0.8 });
    const glows = [];
    for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
      const t = game.world.get(x, y);
      if (t === T.LAVA) { src.push({ x: x + 0.5, y: y + 0.5, r: 2.8, k: 0.9 }); glows.push([x, y, 0]); }
      else if (t === T.STATION) { src.push({ x: x + 0.5, y: y + 0.5, r: 2.4, k: 0.8 }); glows.push([x, y, 1]); }
      else if (t === T.RELIC) src.push({ x: x + 0.5, y: y + 0.5, r: 1.8, k: 0.6 });
    }
    const d = this.lightImg.data;
    const bAt = (wy) => biomeAt(Math.max(0, Math.floor(wy)));
    for (let j = 0; j < rows; j++) {
      const wy = y0 + j / R;
      const B = BIOMES[bAt(wy)];
      const amb = wy < 0 ? 1 : 1 - B.dark * clamp(wy / 10);
      const dk = B.id === "magma" || B.id === "heart" ? [24, 6, 2] : B.id === "fungus" ? [10, 4, 22] : B.id === "ice" ? [2, 8, 22] : [6, 4, 10];
      for (let i = 0; i < cols; i++) {
        const wx = x0 + i / R;
        let dark = 1 - amb;
        for (const s of src) {
          const dx = wx - s.x, dy = wy - s.y, q = (dx * dx + dy * dy) / (s.r * s.r);
          if (q < 1) dark *= 1 - s.k * (1 - q) * (1 - q * 0.3);
        }
        const a = clamp(dark) * 255, o = (j * cols + i) * 4;
        d[o] = dk[0]; d[o + 1] = dk[1]; d[o + 2] = dk[2]; d[o + 3] = a;
      }
    }
    this.lightG.putImageData(this.lightImg, 0, 0);
    this.lightMap = { x0, y0, cols, rows, R, d };
    g.imageSmoothingEnabled = true;
    g.drawImage(this.lightCv, 0, 0, cols, rows, x0 * TILE - TILE / R / 2 + TILE / 2 - TILE / 2, y0 * TILE - TILE / R / 2 + TILE / 2 - TILE / 2, cols * TILE / R, rows * TILE / R);
    g.imageSmoothingEnabled = false;
    // warm glows on top
    g.globalCompositeOperation = "lighter";
    for (const [x, y, k] of glows) {
      const im = k === 0 ? this.glowLava : this.glowCyan;
      g.globalAlpha = k === 0 ? 0.4 + Math.sin(game.time * 3 + x) * 0.08 : 0.5;
      g.drawImage(im, (x + 0.5) * TILE - im.width / 2, (y + 0.5) * TILE - im.height / 2);
    }
    if (p.cy >= 0) { g.globalAlpha = 0.5; g.drawImage(this.glowLamp, (p.x + 0.5) * TILE - 90, (p.y + 0.3) * TILE - 90); }
    for (const f of game.flares) { g.globalAlpha = 0.5 + Math.random() * 0.15; g.drawImage(this.glowLava, (f.x + 0.5) * TILE - 110, (f.y + 0.5) * TILE - 110); }
    g.globalAlpha = 1;
    g.globalCompositeOperation = "source-over";
    void ox; void oy;
  }
  lightAt(x, y) {
    const L = this.lightMap;
    if (!L) return 1;
    const i = Math.round((x + 0.5 - L.x0) * L.R), j = Math.round((y + 0.5 - L.y0) * L.R);
    if (i < 0 || j < 0 || i >= L.cols || j >= L.rows) return 0;
    return 1 - L.d[(j * L.cols + i) * 4 + 3] / 255;
  }
  drawRadar(g, game) {
    const p = game.p, r = game.radar, A = this.A;
    for (let y = Math.floor(p.y - r); y <= p.y + r; y++)
      for (let x = Math.floor(p.x - r); x <= p.x + r; x++) {
        const d = Math.hypot(x - p.x, y - p.y);
        if (d > r) continue;
        const lit = this.lightAt(x, y);
        if (lit > 0.55) continue;
        const k = (1 - d / r) * (1 - lit) * 0.9;
        const o = game.world.oreAt(x, y), t = game.world.get(x, y);
        if (o) { g.globalAlpha = k * 0.75; g.drawImage(A.ores[o - 1][0], x * TILE, y * TILE); }
        if (t === T.GAS || t === T.RELIC || t === T.CHEST || (t === T.BOULDER && !game.world.solid(x, y + 1))) {
          g.globalAlpha = k * (0.6 + Math.sin(game.time * 6) * 0.3);
          g.strokeStyle = t === T.RELIC || t === T.CHEST ? "#ffd34a" : "#ff4a4a"; g.lineWidth = 4;
          g.strokeRect(x * TILE + 6, y * TILE + 6, TILE - 12, TILE - 12);
        }
      }
    g.globalAlpha = 1;
  }
  drawLabels(g, game) {
    const p = game.p;
    if (p.cy !== -1) return;
    for (const b of TOWN) {
      const near = Math.abs(p.cx - b.door) <= 1;
      const x = (b.x + b.w / 2) * TILE, y = -232;
      g.font = `700 ${near ? 26 : 20}px Pixelify, monospace`;
      g.textAlign = "center";
      const nm = noLig(b.name);
      g.lineWidth = 6; g.strokeStyle = "#1a1020"; g.strokeText(nm, x, y);
      g.fillStyle = near ? "#ffe14a" : "#ffffff"; g.fillText(nm, x, y);
    }
    if (p.cx >= 15 && p.cx <= 23 && game.save.ores < 3) {
      const x = (SPAWN_X + 0.5) * TILE, y = 90 + Math.sin(game.time * 4) * 8;
      g.font = "700 24px Pixelify, monospace"; g.textAlign = "center";
      g.lineWidth = 6; g.strokeStyle = "#1a1020"; g.strokeText("DIG DOWN!", x, y + 60);
      g.fillStyle = "#ffe14a"; g.fillText("DIG DOWN!", x, y + 60);
      g.fillStyle = "#ffe14a";
      g.beginPath(); g.moveTo(x - 18, y + 74); g.lineTo(x + 18, y + 74); g.lineTo(x, y + 96); g.fill();
    }
    void mix; void hash2; void ORES;
  }
}
