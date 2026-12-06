// Particles, floating text, and pixelfx effects played live at the game's art-pixel scale.

import { createFrame, clearFrame, createFx, composite } from "../../../src/core/index.js";
import * as bigExplosion from "../../../src/fx/explosions/big-explosion.js";
import * as smallExplosion from "../../../src/fx/explosions/small-explosion.js";
import * as dirtExplosion from "../../../src/fx/explosions/dirt-explosion.js";
import * as poof from "../../../src/fx/spawn/poof.js";
import * as collectBurst from "../../../src/fx/pickups/collect-burst.js";
import * as confetti from "../../../src/fx/ui/confetti.js";
import * as hitSpark from "../../../src/fx/impacts/hit-spark.js";
import * as poisonCloud from "../../../src/fx/nature/poison-cloud.js";
import * as campfire from "../../../src/fx/fire/campfire.js";
import * as torch from "../../../src/fx/fire/torch.js";
import * as fireball from "../../../src/fx/fire/fireball.js";
import * as chestOpen from "../../../src/fx/pickups/chest-open.js";
import * as lootBeam from "../../../src/fx/pickups/loot-beam.js";
import { rand } from "./util.js";

export const PFX = { bigExplosion, smallExplosion, dirtExplosion, poof, collectBurst, confetti, hitSpark, poisonCloud, campfire, torch, fireball, chestOpen, lootBeam };

// the pixel font's fi/fl ligatures are missing from its subset, so keep those letters apart in canvas text
export const noLig = (s) => String(s).replace(/f(?=[ilt])/g, "f\u200c");

export class Effects {
  constructor() {
    this.parts = [];
    this.texts = [];
    this.live = [];
  }
  clear() { this.parts.length = 0; this.texts.length = 0; this.live = this.live.filter((l) => l.keep); }

  // ---- pixelfx ----
  play(name, x, y, opts = {}, keep = false) {
    const mod = PFX[name];
    if (!mod) return null;
    const [w, h] = mod.meta.size, [ox, oy] = mod.meta.origin;
    const frame = createFrame(w, h);
    const fx = createFx(mod, { ...opts, x: ox, y: oy, seed: opts.seed ?? ((Math.random() * 1e6) | 0) });
    const cv = document.createElement("canvas");
    cv.width = w; cv.height = h;
    const g = cv.getContext("2d");
    const img = g.createImageData(w, h);
    const e = { fx, frame, cv, g, img, x, y, ox, oy, w, h, keep, scale: opts.scale || 1, visible: true };
    this.live.push(e);
    return e;
  }
  // ---- particles ----
  debris(x, y, cols, n = 10, spd = 1) {
    for (let i = 0; i < n; i++) {
      const a = rand(0, Math.PI * 2), v = rand(60, 260) * spd;
      this.parts.push({ k: 0, x: x + rand(-14, 14), y: y + rand(-14, 14), vx: Math.cos(a) * v, vy: Math.sin(a) * v - 140, life: rand(0.4, 0.9), t: 0, s: rand(3, 7) | 0, c: cols[(Math.random() * cols.length) | 0], g: 900 });
    }
  }
  sparkle(x, y, col = "#fff6b0", n = 8) {
    for (let i = 0; i < n; i++) {
      const a = rand(0, Math.PI * 2), v = rand(40, 180);
      this.parts.push({ k: 1, x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rand(0.3, 0.7), t: 0, s: 3, c: col, g: 0 });
    }
  }
  puff(x, y, col = "#c8c0b0", n = 6, big = 1) {
    for (let i = 0; i < n; i++)
      this.parts.push({ k: 2, x: x + rand(-10, 10), y: y + rand(-6, 6), vx: rand(-40, 40), vy: rand(-60, -10), life: rand(0.5, 1), t: 0, s: rand(6, 12) * big, c: col, g: -20 });
  }
  ambient(x, y, kind) {
    const p = { k: 3, x, y, vx: 0, vy: 0, life: rand(3, 6), t: 0, s: 3, c: "#fff", g: 0, kind };
    if (kind === "spore") { p.vx = rand(-10, 10); p.vy = rand(-18, -6); p.c = Math.random() < 0.5 ? "#7affff" : "#d08aff"; }
    else if (kind === "snow") { p.vx = rand(-12, 12); p.vy = rand(14, 30); p.c = "#e8f6ff"; }
    else if (kind === "ember") { p.vx = rand(-14, 14); p.vy = rand(-40, -16); p.c = Math.random() < 0.5 ? "#ffb040" : "#ff6a2a"; p.s = 2 + (Math.random() < 0.3); }
    else if (kind === "glint") { p.life = rand(0.5, 1.2); p.c = Math.random() < 0.5 ? "#ff8ae8" : "#8affff"; p.s = 3; }
    else if (kind === "drip") { p.vy = 0; p.g = 600; p.c = "#8ac8ff"; p.s = 2; p.life = 1.4; }
    else { p.vx = rand(-6, 6); p.vy = rand(-6, 6); p.c = "#d8c8a8"; p.s = 2; }
    this.parts.push(p);
  }
  text(x, y, str, col = "#fff", size = 1, life = 1.1) {
    this.texts.push({ x, y, str: noLig(str), col, size, life, t: 0 });
  }
  update(dt, solidAt) {
    for (const p of this.parts) {
      p.t += dt;
      p.vy += p.g * dt;
      const nx = p.x + p.vx * dt, ny = p.y + p.vy * dt;
      if (p.k === 0 && solidAt && solidAt(nx, ny)) { p.vy *= -0.35; p.vx *= 0.6; }
      else { p.x = nx; p.y = ny; }
      if (p.k === 2) { p.vx *= 0.96; p.s *= 1 + dt * 0.8; }
    }
    this.parts = this.parts.filter((p) => p.t < p.life);
    for (const t of this.texts) { t.t += dt; t.y -= 40 * dt * (1 - t.t / t.life); }
    this.texts = this.texts.filter((t) => t.t < t.life);
    for (const l of this.live) l.fx.update(dt);
    this.live = this.live.filter((l) => !l.fx.done());
  }
  drawFx(g, view) {
    for (const l of this.live) {
      const x = l.x - l.ox * l.scale, y = l.y - l.oy * l.scale;
      if (x > view.x1 || y > view.y1 || x + l.w * l.scale < view.x0 || y + l.h * l.scale < view.y0) continue;
      clearFrame(l.frame);
      l.fx.draw(l.frame);
      composite(l.frame, l.img.data, null);
      l.g.putImageData(l.img, 0, 0);
      g.drawImage(l.cv, Math.round(x), Math.round(y), l.w * l.scale, l.h * l.scale);
    }
  }
  drawParts(g) {
    for (const p of this.parts) {
      const a = 1 - p.t / p.life;
      if (p.k === 2) { g.globalAlpha = a * 0.5; g.fillStyle = p.c; const s = p.s | 0; g.fillRect((p.x - s / 2) | 0, (p.y - s / 2) | 0, s, s); continue; }
      g.globalAlpha = p.k === 3 ? Math.min(1, a * 2, p.t * 3) : Math.min(1, a * 1.6);
      g.fillStyle = p.c;
      g.fillRect(p.x | 0, p.y | 0, p.s, p.s);
    }
    g.globalAlpha = 1;
  }
  drawTexts(g, scale) {
    for (const t of this.texts) {
      const a = Math.min(1, (1 - t.t / t.life) * 2.5), pop = t.t < 0.12 ? 1 + (0.12 - t.t) * 4 : 1;
      g.globalAlpha = a;
      const fs = Math.round(22 * t.size * pop);
      g.font = `700 ${fs}px Pixelify, monospace`;
      g.textAlign = "center";
      g.lineWidth = 6; g.strokeStyle = "#1a1020";
      g.strokeText(t.str, t.x, t.y);
      g.fillStyle = t.col;
      g.fillText(t.str, t.x, t.y);
    }
    g.globalAlpha = 1;
    void scale;
  }
}
