// Grumblecore, the Molten Heartworm: a segmented worm that swims through the arena, charges, spits lava
// and erupts from the floor. Its head is armoured; hit the body (the tail hurts it most) or blow it up.

import { BOSS, TILE, W } from "./data.js";
import { ARENA } from "./world.js";
import { sfx, setTrack } from "./audio.js";
import { clamp, rand } from "./util.js";

const SPACING = 1.05;

export class Boss {
  constructor(game) {
    this.g = game;
    this.fighting = false;
    this.dead = false;
    this.reset();
  }
  reset() {
    const ng = this.g.save ? this.g.save.ng : 0;
    this.maxHp = Math.round(BOSS.hp * Math.pow(1.6, ng));
    this.hp = this.maxHp;
    this.fighting = false;
    this.x = (ARENA.left + ARENA.right) / 2; this.y = ARENA.bottom + 3;
    this.vx = 0; this.vy = -1;
    this.trail = [];
    for (let i = 0; i < 200; i++) this.trail.push([this.x, this.y + i * 0.2]);
    this.segs = Array.from({ length: BOSS.segs }, () => [this.x, this.y + 3]);
    this.state = "rise"; this.st = 0; this.mouth = 0; this.flash = 0; this.next = "roam";
    this.target = [this.x, ARENA.top + 8];
    this.dying = 0; this.deathT = 0; this.boomIdx = 0;
    this.rockT = 3;
    if (this.g.hooks) this.g.hooks.bossBar && this.g.hooks.bossBar(null);
  }
  get phase() { return this.hp > this.maxHp * 0.66 ? 0 : this.hp > this.maxHp * 0.33 ? 1 : 2; }
  wake() {
    if (this.fighting || this.dead) return;
    this.reset();
    this.fighting = true;
    this.state = "rise"; this.st = 0;
    setTrack(9);
    sfx.roar();
    this.g.shake(10, 1.2);
    this.g.hooks.onBossIntro();
    this.g.hooks.bossBar(1);
  }
  hitTest(x, y) {
    if (this.dying) return false;
    for (let i = 0; i < this.segs.length; i++) {
      const [sx, sy] = this.segs[i];
      if (Math.hypot(sx - x, sy - y) < 0.95) return true;
    }
    return Math.hypot(this.x - x, this.y - y) < 1.2;
  }
  playerHit(x, y, dmg) {
    // nearest part
    let best = -1, bd = 9;
    for (let i = 0; i < this.segs.length; i++) { const d = Math.hypot(this.segs[i][0] - x, this.segs[i][1] - y); if (d < bd) { bd = d; best = i; } }
    const dh = Math.hypot(this.x - x, this.y - y);
    if (dh < bd || best < 0) {
      sfx.clink();
      this.g.toast("The head is armoured! Hit the body.", "#ffb07a", 1.2);
      this.g.hooks.fx.sparkle((this.x + 0.5) * TILE, (this.y + 0.5) * TILE, "#ffffff", 6);
      return;
    }
    const tail = best === this.segs.length - 1;
    this.damage(dmg * (tail ? 2 : 1), this.segs[best]);
  }
  bombHit(x, y) {
    let hit = false;
    for (const s of this.segs) if (Math.hypot(s[0] - x, s[1] - y) < 2.8) hit = true;
    if (Math.hypot(this.x - x, this.y - y) < 2.8) hit = true;
    if (hit) this.damage(380 * Math.pow(1.3, this.g.save.ng), [x, y]);
  }
  damage(n, at) {
    if (this.dying || !this.fighting) return;
    n = Math.round(n);
    const before = this.phase;
    this.hp -= n; this.flash = 0.15;
    sfx.hit();
    this.g.hitstop = 0.04;
    this.g.hooks.fx.play("hitSpark", (at[0] + 0.5) * TILE, (at[1] + 0.5) * TILE + 10);
    this.g.hooks.fx.text((at[0] + 0.5) * TILE, (at[1] + 0.5) * TILE - 30, `${n}`, "#ffe070", 1.1, 0.8);
    this.g.hooks.bossBar(Math.max(0, this.hp / this.maxHp));
    if (this.phase !== before) { sfx.roar(); this.g.shake(8, 0.6); this.g.toast(this.phase === 1 ? "Grumblecore is getting angry!" : "Grumblecore is FURIOUS!", "#ff8a5a", 1.8); this.state = "roam"; this.st = 0; }
    if (this.hp <= 0) this.die();
  }
  die() {
    this.hp = 0; this.dying = 1; this.deathT = 0; this.boomIdx = this.segs.length - 1;
    sfx.roar();
    this.g.shake(12, 2);
  }

  steer(tx, ty, speed, turn, dt) {
    const dx = tx - this.x, dy = ty - this.y, d = Math.hypot(dx, dy) || 1;
    const wx = (dx / d) * speed, wy = (dy / d) * speed;
    this.vx += (wx - this.vx) * Math.min(1, turn * dt);
    this.vy += (wy - this.vy) * Math.min(1, turn * dt);
    return d;
  }
  update(dt) {
    if (!this.fighting) return;
    const g = this.g, p = g.p;
    this.flash = Math.max(0, this.flash - dt);
    this.st += dt;
    const ph = this.phase, spd = [5, 6.2, 7.4][ph];
    // leaving the arena calms him down
    if (p.cy < ARENA.top - 8 && !this.dying) { this.fighting = false; setTrack(8); g.hooks.bossBar(null); this.hp = Math.min(this.maxHp, this.hp + this.maxHp * 0.25); return; }
    if (this.dying) return this.updateDeath(dt);
    const px = p.x, py = p.y;
    switch (this.state) {
      case "rise":
        this.steer(this.x, ARENA.top + 9, 7, 3, dt);
        this.mouth = Math.min(1, this.st);
        if (this.st > 2.2) { this.state = "roam"; this.st = 0; }
        break;
      case "roam": {
        const d = this.steer(this.target[0], this.target[1], spd, 1.6, dt);
        this.mouth = Math.max(0, this.mouth - dt * 2);
        if (d < 1.5) this.target = [rand(ARENA.left + 3, ARENA.right - 3), rand(ARENA.top + 3, ARENA.bottom - 4)];
        if (this.st > [3.2, 2.6, 2][ph]) {
          const r = Math.random();
          this.state = r < 0.4 ? "windup" : r < 0.75 ? "spit" : "dive";
          this.st = 0; this.shots = 0;
        }
        break;
      }
      case "windup":
        this.vx *= 0.9; this.vy *= 0.9;
        this.mouth = Math.min(1, this.st * 2);
        if (this.st < dt * 1.5) sfx.roar();
        if (this.st > 0.75) { this.state = "charge"; this.st = 0; this.target = [px, py]; }
        break;
      case "charge": {
        const d = this.steer(this.target[0], this.target[1], spd * 2.1, 5, dt);
        if (d < 1 || this.st > 1.6) { this.state = "roam"; this.st = 0; this.target = [rand(ARENA.left + 3, ARENA.right - 3), ARENA.top + 4]; }
        break;
      }
      case "spit": {
        this.steer(clamp(px, ARENA.left + 4, ARENA.right - 4), ARENA.top + 4, spd * 0.7, 2, dt);
        this.mouth = Math.min(1, this.st * 3);
        const n = [3, 5, 7][ph];
        if (this.st > 0.5 + this.shots * 0.28 && this.shots < n) {
          this.shots++;
          const t = 0.9 + Math.random() * 0.5, x0 = this.x + Math.sign(this.vx || 1), y0 = this.y + 0.4;
          const tx = px + rand(-1.5, 1.5);
          g.falling.push({ k: "glob", x: x0, y: y0, vx: (tx - x0) / t, vy: (py - y0 - 0.5 * 22 * t * t) / t });
          sfx.hiss();
        }
        if (this.shots >= n && this.st > 0.5 + n * 0.28 + 0.4) { this.state = "roam"; this.st = 0; }
        break;
      }
      case "dive":
        this.steer(this.x, ARENA.bottom + 6, spd * 1.5, 3, dt);
        if (this.y > ARENA.bottom + 4) { this.state = "under"; this.st = 0; this.erX = clamp(px, ARENA.left + 2, ARENA.right - 2); this.vx = 0; this.vy = 0; }
        break;
      case "under":
        this.x += (this.erX - this.x) * Math.min(1, dt * 4);
        if (Math.random() < dt * 20) g.hooks.fx.debris((this.erX + 0.5) * TILE + rand(-40, 40), (ARENA.bottom + 0.5) * TILE, ["#ff6a1a", "#3a2c34", "#ffb040"], 1, 0.7);
        if (this.st < dt * 1.5) sfx.rumble();
        if (this.st > 1.1) { this.state = "erupt"; this.st = 0; this.vy = -17; this.vx = 0; sfx.roar(); g.shake(10, 0.5); }
        break;
      case "erupt":
        this.vy += 9 * dt;
        this.mouth = 1;
        if (this.y < ARENA.top + 6 || this.vy > 0) { this.state = "roam"; this.st = 0; }
        break;
    }
    // keep inside the arena box (head may dip into rock a little)
    this.x += this.vx * dt; this.y += this.vy * dt;
    this.x = clamp(this.x, ARENA.left + 1, ARENA.right - 1);
    if (this.state !== "dive" && this.state !== "under") this.y = clamp(this.y, ARENA.top + 1.5, ARENA.bottom + 1);
    // body follows the head's path
    const last = this.trail[0];
    if (Math.hypot(this.x - last[0], this.y - last[1]) > 0.1) { this.trail.unshift([this.x, this.y]); if (this.trail.length > 400) this.trail.pop(); }
    let acc = 0, ti = 0;
    for (let i = 0; i < this.segs.length; i++) {
      const want = (i + 1) * SPACING;
      while (ti < this.trail.length - 1 && acc < want) {
        acc += Math.hypot(this.trail[ti + 1][0] - this.trail[ti][0], this.trail[ti + 1][1] - this.trail[ti][1]);
        ti++;
      }
      this.segs[i] = this.trail[ti].slice();
    }
    // contact damage
    if (!p.down) {
      if (Math.hypot(this.x - px, this.y - py) < 1.25) g.hurt(Math.round(40 + g.maxHp * 0.1), "boss");
      else for (const s of this.segs) if (Math.hypot(s[0] - px, s[1] - py) < 0.85) { g.hurt(Math.round(22 + g.maxHp * 0.05), "boss"); break; }
    }
    // falling rocks in the last phase
    if (ph === 2) {
      this.rockT -= dt;
      if (this.rockT <= 0) {
        this.rockT = 1.6;
        const x = Math.round(clamp(px + rand(-4, 4), ARENA.left + 1, ARENA.right - 1));
        g.falling.push({ k: "rock", x, y: ARENA.top - 1, vy: 0 });
        sfx.rumble();
      }
    }
    if (Math.random() < dt * 6) g.hooks.fx.ambient((this.x + 0.5) * TILE + rand(-50, 50), (this.y + 0.5) * TILE + rand(-30, 30), "ember");
    void W;
  }
  updateDeath(dt) {
    const g = this.g;
    this.deathT += dt;
    this.mouth = 1;
    this.vx *= 0.9; this.vy *= 0.9;
    if (this.deathT > 0.2 && this.boomIdx >= 0) {
      this.deathT = 0;
      const s = this.segs[this.boomIdx];
      g.hooks.fx.play("smallExplosion", (s[0] + 0.5) * TILE, (s[1] + 0.5) * TILE + 40, { scale: 0.7 });
      sfx.boom(0.6);
      g.shake(6, 0.2);
      this.segs.splice(this.boomIdx, 1);
      this.boomIdx--;
    } else if (this.boomIdx < 0 && this.deathT > 0.6 && this.dying === 1) {
      this.dying = 2;
      g.hooks.fx.play("bigExplosion", (this.x + 0.5) * TILE, (this.y + 0.5) * TILE + 60);
      g.hooks.fx.play("confetti", (this.x + 0.5) * TILE, (this.y + 0.5) * TILE);
      sfx.boom(1.5);
      g.shake(16, 1);
      this.dead = true;
      this.fighting = false;
      g.hooks.bossBar(null);
      setTimeout(() => g.hooks.onWin(), 1600);
    }
  }
  draw(ctx, art) {
    if (!this.fighting && !this.dying) return;
    if (this.dying === 2) return;
    const under = (x, y) => this.g.isSolid(Math.round(x), Math.round(y));
    for (let i = this.segs.length - 1; i >= 0; i--) {
      const [sx, sy] = this.segs[i];
      const tail = i === this.segs.length - 1 && !this.dying;
      const im = tail ? art.bossTail : art.bossSeg, sz = im.width;
      ctx.globalAlpha = under(sx, sy) ? 0.35 : 1;
      ctx.drawImage(im, (sx + 0.5) * TILE - sz / 2, (sy + 0.5) * TILE - sz / 2);
    }
    const flip = (this.vx || 0) < 0;
    const head = art.bossHead[this.mouth > 0.5 ? 1 : 0][flip ? "l" : "r"];
    ctx.globalAlpha = under(this.x, this.y) ? 0.35 : 1;
    const bob = Math.sin(this.g.time * 6) * 3;
    ctx.drawImage(head, (this.x + 0.5) * TILE - 64, (this.y + 0.5) * TILE - 64 + bob);
    if (this.flash > 0) {
      ctx.globalCompositeOperation = "lighter"; ctx.globalAlpha = this.flash * 4;
      ctx.drawImage(head, (this.x + 0.5) * TILE - 64, (this.y + 0.5) * TILE - 64 + bob);
      ctx.globalCompositeOperation = "source-over";
    }
    ctx.globalAlpha = 1;
    if (this.state === "under") {
      ctx.fillStyle = "rgba(255,120,40,0.25)";
      ctx.fillRect((this.erX - 0.5) * TILE, (ARENA.top) * TILE, TILE * 2, (ARENA.bottom - ARENA.top + 1) * TILE);
    }
  }
}
