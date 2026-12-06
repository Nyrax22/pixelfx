// The simulation: Digby, the rock, the critters, the hazards, the gadgets and the money.

import {
  W, H, T, BIOMES, MATS, ORES, UPG_BY_ID, GADGETS, GADGET_BY_ID, ENEMIES, RELICS, biomeAt, solid, diggable,
  DIG_BASE, DIG_K, MAX_RATIO, FALL_SAFE, FALL_DMG, STAM_DIG, STAM_MOVE, STAM_CLIMB, TILE, BOSS_TOP,
} from "./data.js";
import { World, ARENA } from "./world.js";
import { Boss } from "./boss.js";
import { sfx, setTrack } from "./audio.js";
import { clamp, rand, pick, hash2, fmt } from "./util.js";

// The town, along the surface (tile columns). door = where you stand to go in.
export const TOWN = [
  { id: "market", name: "Ore Market", x: 2, w: 4, door: 4 },
  { id: "board", name: "Contract Board", x: 6, w: 4, door: 8 },
  { id: "workshop", name: "Workshop", x: 10, w: 4, door: 12 },
  { id: "tube", name: "Tube Station", x: 25, w: 4, door: 27 },
  { id: "gadget", name: "Gadget Shed", x: 29, w: 4, door: 31 },
  { id: "museum", name: "Museum", x: 33, w: 4, door: 35 },
];
const NO_DIG = new Set();
for (const b of TOWN) for (let x = b.x; x < b.x + b.w; x++) NO_DIG.add(x);
export const SPAWN_X = 19;

const OBJECTIVES = [
  { text: "Dig down and grab 5 ores", done: (g) => g.save.ores >= 5, reward: 15 },
  { text: "Sell your ore at the Ore Market", done: (g) => g.flags.sold, reward: 20 },
  { text: "Buy an upgrade at the Workshop", done: (g) => Object.values(g.save.upg).some((v) => v > 0), reward: 30 },
  { text: "Reach the Clay Burrows (44m)", done: (g) => g.save.deepest >= 44, reward: 60 },
  { text: "Unlock a Tube Station (glass capsule)", done: (g) => g.save.stations.length > 0, reward: 80 },
  { text: "Dig up a buried relic (golden cache)", done: (g) => g.save.relics.length > 0, reward: 100 },
  { text: "Reach the Echo Caverns (96m)", done: (g) => g.save.deepest >= 96, reward: 160 },
  { text: "Finish a job on the Contract Board", done: (g) => g.flags.contract, reward: 200 },
  { text: "Reach the Glowcap Grotto (152m)", done: (g) => g.save.deepest >= 152, reward: 350 },
  { text: "Reach the Frostbite Hollows (212m)", done: (g) => g.save.deepest >= 212, reward: 600 },
  { text: "Reach the Old Bone Beds (272m)", done: (g) => g.save.deepest >= 272, reward: 1000 },
  { text: "Reach the Prism Depths (332m)", done: (g) => g.save.deepest >= 332, reward: 1700 },
  { text: "Reach the Sunken Burrowkeep (392m)", done: (g) => g.save.deepest >= 392, reward: 2600 },
  { text: "Reach the Magma Rift (456m)", done: (g) => g.save.deepest >= 456, reward: 4000 },
  { text: "Find the Molten Heart (528m) and defeat Grumblecore", done: (g) => g.save.bossDown > 0, reward: 0 },
  { text: "Fill the Museum: find all 27 relics", done: (g) => g.save.relics.length >= RELICS.length, reward: 25000 },
  { text: "You did it all. Keep digging!", done: () => false, reward: 0 },
];

export class Game {
  constructor(save, hooks) {
    this.save = save;
    this.hooks = hooks; // toast, popup, onSurface, onKO, onRelic, onWin, onBossIntro, hudPulse
    this.world = new World(save.seed);
    this.world.apply(save.world);
    this.flags = { sold: false, contract: false };
    this.enemies = [];
    this.falling = [];
    this.bombs = [];
    this.flares = [];
    this.shakeT = 0; this.shakeK = 0;
    this.hitstop = 0;
    this.time = 0;
    this.spawnT = 0; this.hazT = 0; this.lavaT = 0; this.saveT = 0;
    this.boulderShake = new Map();
    this.icicleShake = new Map();
    this.tripStart = 0;
    this.adUsedTrip = false;
    this.paused = false;
    this.boss = new Boss(this);
    const p = save.player;
    this.p = {
      cx: p ? p.cx : SPAWN_X, cy: p ? p.cy : -1, x: 0, y: 0, state: "idle", t: 0, dur: 0, fx: 0, fy: 0, tx: 0, ty: 0,
      face: 1, digX: 0, digY: 0, digT: 0, digDur: 0, hp: 0, stam: 0, inv: 0, fallN: 0, squash: 0, bob: 0, atkCd: 0,
      walkT: 0, lastDir: [0, 0], tooHardT: 0, down: false, lavaT: 0,
    };
    this.p.x = this.p.cx; this.p.y = this.p.cy;
    this.cargo = new Array(ORES.length).fill(0);
    (save.cargo || []).forEach((n, i) => { if (i < ORES.length) this.cargo[i] = n | 0; });
    this.recalc();
    this.p.hp = p && p.hp > 0 ? Math.min(p.hp, this.maxHp) : this.maxHp;
    this.p.stam = p && p.stam > 0 ? Math.min(p.stam, this.maxStam) : this.maxStam;
    if (!this.save.contracts) this.newContracts();
    this.lastBiome = -1;
    this.underground = this.p.cy >= 0;
  }

  // ---------- stats ----------
  lv(id) { return this.save.upg[id] || 0; }
  val(id) { const u = UPG_BY_ID[id]; return u.vals[Math.min(this.lv(id), u.vals.length - 1)]; }
  setDone(b) { return RELICS.filter((r) => r.b === b).every((r) => this.save.relics.includes(r.id)); }
  recalc() {
    let valB = 1, stamB = 1, hpB = 1, fallB = 1;
    const sb = [0.05, 0.05, 0, 0, 0.1, 0, 0.1, 0, 0.15];
    for (let b = 0; b < 9; b++) if (this.setDone(b)) {
      valB += sb[b];
      if (b === 2) stamB += 0.08; if (b === 7) stamB += 0.15; if (b === 3) hpB += 0.08; if (b === 5) fallB = 0.75;
    }
    this.power = this.val("drill");
    this.bagCap = this.val("bag");
    this.maxStam = Math.round(this.val("stam") * stamB);
    this.maxHp = Math.round(this.val("armor") * hpB);
    this.lamp = this.val("lamp");
    this.speed = this.val("speed");
    this.radar = this.val("radar");
    this.luck = this.val("luck");
    this.valueMult = valB * Math.pow(1.5, this.save.ng);
    this.fallMult = fallB;
  }
  get cargoCount() { return this.cargo.reduce((a, b) => a + b, 0); }
  get cargoValue() { return this.cargo.reduce((a, n, i) => a + n * Math.round(ORES[i].value * this.valueMult), 0); }
  oreValue(i) { return Math.round(ORES[i].value * this.valueMult); }
  hardAt(x, y) {
    const t = this.world.get(x, y);
    if (t === T.BOULDER || t === T.GAS || t === T.CHEST || t === T.RELIC || t === T.ICICLE) return MATS[t].hard * (1 + biomeAt(Math.max(0, y)) * 0.6);
    return (MATS[t] || { hard: 99 }).hard;
  }

  // ---------- helpers ----------
  shake(k, t = 0.25) { if (!this.save.settings.shake) return; this.shakeK = Math.max(this.shakeK, k); this.shakeT = Math.max(this.shakeT, t); }
  wpx(x) { return (x + 0.5) * TILE; }
  isSolid(x, y) { return this.world.solid(x, y); }
  cling(cx, cy) { return cy >= 0 && (this.isSolid(cx - 1, cy) || this.isSolid(cx + 1, cy)); }
  enemyAt(x, y) { return this.enemies.find((e) => !e.dead && Math.abs(e.x - x) < 0.75 && Math.abs(e.y - y) < 0.75); }
  toast(msg, col, t) { this.hooks.toast(msg, col, t); }
  biomeNow() { return biomeAt(Math.max(0, this.p.cy)); }
  depthFactor() { return 1 + this.biomeNow() * 0.18; }

  // ---------- frame ----------
  update(dt, input) {
    if (this.paused) return;
    if (this.hitstop > 0) { this.hitstop -= dt; return; }
    this.time += dt;
    this.save.playTime += dt;
    if (this.shakeT > 0) { this.shakeT -= dt; if (this.shakeT <= 0) this.shakeK = 0; }
    this.updatePlayer(dt, input);
    this.updateHazards(dt);
    this.updateFalling(dt);
    this.updateBombs(dt);
    this.updateEnemies(dt);
    this.boss.update(dt);
    for (const f of this.flares) f.t -= dt;
    this.flares = this.flares.filter((f) => f.t > 0);
    this.checkObjective();
    // music follows depth
    const b = this.p.cy < 0 ? -1 : this.biomeNow();
    if (b !== this.lastBiome) {
      this.lastBiome = b;
      if (!this.boss.fighting) setTrack(b < 0 ? 10 : Math.min(8, b));
      if (b >= 0) this.hooks.biome(BIOMES[b]);
    }
    this.saveT += dt;
    if (this.saveT > 20) { this.saveT = 0; this.persist(); }
  }

  updatePlayer(dt, input) {
    const p = this.p;
    if (p.down) return;
    p.inv = Math.max(0, p.inv - dt);
    p.atkCd = Math.max(0, p.atkCd - dt);
    p.squash *= Math.pow(0.0005, dt);
    p.tooHardT = Math.max(0, p.tooHardT - dt);
    const dir = input.dir;
    if (p.state === "move" || p.state === "fall") {
      p.t += dt / p.dur;
      if (p.t >= 1) {
        p.cx = p.tx; p.cy = p.ty; p.x = p.cx; p.y = p.cy;
        this.arrive(p.state === "fall");
      } else {
        p.x = p.fx + (p.tx - p.fx) * p.t; p.y = p.fy + (p.ty - p.fy) * p.t;
      }
    } else if (p.state === "dig") {
      const same = dir && dir[0] === p.digX - p.cx && dir[1] === p.digY - p.cy;
      if (!same) { p.state = "idle"; p.digT = Math.max(0, p.digT - 0.05); }
      else {
        p.digT += dt;
        p.bob += dt * 30;
        if (Math.random() < dt * 14) {
          const m = MATS[this.world.get(p.digX, p.digY)];
          if (m) this.hooks.fx.debris(this.wpx(p.digX) - (p.digX - p.cx) * 26, this.wpx(p.digY) - (p.digY - p.cy) * 26, m.debris, 2, 0.6);
          sfx.dig(this.hardAt(p.digX, p.digY));
        }
        if (p.digT >= p.digDur) this.finishDig(p.digX, p.digY);
      }
    }
    if (p.state === "idle") {
      // gravity first
      if (p.cy >= -1 && !this.isSolid(p.cx, p.cy + 1) && !this.cling(p.cx, p.cy) && !(p.cy === -1 && this.isSolid(p.cx, 0))) {
        if (p.cy + 1 < H) { this.startMove(p.cx, p.cy + 1, Math.max(0.05, 0.13 - p.fallN * 0.012), "fall"); p.fallN++; }
      } else if (dir) this.tryDir(dir[0], dir[1]);
      else p.walkT = 0;
    }
    // standing in lava
    if (this.world.get(p.cx, p.cy) === T.LAVA || (p.state !== "idle" && this.world.get(Math.round(p.x), Math.round(p.y)) === T.LAVA)) {
      p.lavaT += dt;
      if (p.lavaT > 0.3) { p.lavaT = 0; this.hurt(Math.round(this.maxHp * 0.07 + 5), "lava"); sfx.hiss(); }
    }
  }
  startMove(tx, ty, dur, kind = "move") {
    const p = this.p;
    p.fx = p.cx; p.fy = p.cy; p.tx = tx; p.ty = ty; p.t = 0; p.dur = dur; p.state = kind;
    if (tx !== p.cx) p.face = tx > p.cx ? 1 : -1;
  }
  arrive(wasFalling) {
    const p = this.p;
    p.state = "idle";
    const supported = this.isSolid(p.cx, p.cy + 1) || this.cling(p.cx, p.cy) || (p.cy === -1);
    if (wasFalling && supported) {
      if (p.fallN > FALL_SAFE) {
        const dmg = Math.round(Math.min(this.maxHp * 0.4, (p.fallN - FALL_SAFE) * FALL_DMG * this.fallMult * (1 + this.biomeNow() * 0.15)));
        this.hurt(dmg, "fall");
        this.shake(4 + p.fallN, 0.25);
        sfx.land(p.fallN);
      } else if (p.fallN > 0) sfx.land(1);
      p.squash = Math.min(1, 0.3 + p.fallN * 0.1);
      p.fallN = 0;
    } else if (!wasFalling) p.fallN = 0;
    if (p.cy >= 0 && p.cy > this.save.deepest) this.save.deepest = p.cy;
    const here = this.world.get(p.cx, p.cy);
    if (here === T.STATION) this.unlockStation();
    // came home
    if (p.cy === -1 && this.underground) {
      this.underground = false;
      this.p.hp = this.maxHp; this.p.stam = this.maxStam;
      this.hooks.onSurface();
    } else if (p.cy >= 0 && !this.underground) { this.underground = true; this.tripStart = this.time; this.adUsedTrip = false; }
    if (p.cy >= ARENA.top - 1 && !this.save.bossWorld && !this.boss.fighting && !this.boss.dead) this.boss.wake();
  }
  tryDir(dx, dy) {
    const p = this.p;
    const tx = p.cx + dx, ty = p.cy + dy;
    if (dx) p.face = dx;
    if (ty < -1 || tx < 0 || tx >= W) return;
    // attack critters and the boss
    const e = this.enemyAt(tx, ty);
    if (e) { this.attack(e, dx, dy); return; }
    if (this.boss.fighting && this.boss.hitTest(tx, ty)) { if (p.atkCd <= 0) { p.atkCd = 0.28; this.boss.playerHit(tx, ty, 4 + this.power * 2.6); p.squash = 0.4; } return; }
    const t = this.world.get(tx, ty);
    if (solid(t)) {
      if (!diggable(t) || (ty === 0 && NO_DIG.has(tx))) {
        if (p.tooHardT <= 0) { this.toast(ty === 0 ? "Not under the town!" : "Bedrock. Nothing digs this.", "#c8c8d8", 1.2); p.tooHardT = 1.6; }
        sfx.clink();
        return;
      }
      const ratio = this.hardAt(tx, ty) / this.power;
      if (ratio > MAX_RATIO) {
        if (p.tooHardT <= 0) { this.toast(`Too hard! Upgrade your Drill Claws`, "#ff9a6a", 1.6); p.tooHardT = 2; }
        sfx.clink();
        this.hooks.fx.sparkle(this.wpx(p.cx) + dx * 30, this.wpx(p.cy) + dy * 30, "#ffffff", 3);
        return;
      }
      if (p.digX !== tx || p.digY !== ty) p.digT = 0;
      p.digX = tx; p.digY = ty;
      p.digDur = (DIG_BASE + DIG_K * ratio) * (dy < 0 ? 1.3 : 1) / Math.sqrt(this.speed);
      p.state = "dig";
      return;
    }
    // open space: walk, climb or drop
    if (dy < 0) {
      const can = ty === -1 || this.cling(p.cx, p.cy) || this.cling(tx, ty);
      if (!can) return;
      this.spend(STAM_CLIMB);
      this.startMove(tx, ty, 0.22 / this.speed);
    } else {
      if (dx) this.spend(p.cy >= 0 ? STAM_MOVE : 0);
      this.startMove(tx, ty, (p.cy < 0 ? 0.14 : 0.16) / this.speed);
      if (p.cy < 0) sfx.step();
    }
    p.walkT += 1;
  }
  spend(n) {
    if (this.p.cy < 0) return;
    this.p.stam -= n * this.depthFactor();
    if (this.p.stam < this.maxStam * 0.2) { sfx.warn(); this.hooks.lowStam && this.hooks.lowStam(); }
    if (this.p.stam <= 0) { this.p.stam = 0; this.knockout("stamina"); }
  }
  finishDig(x, y) {
    const p = this.p, t = this.world.get(x, y), o = this.world.oreAt(x, y);
    const m = MATS[t];
    const hard = this.hardAt(x, y);
    this.world.set(x, y, T.AIR, 0);
    this.boulderShake.delete(y * W + x);
    p.state = "idle"; p.digT = 0;
    this.hooks.fx.debris(this.wpx(x), this.wpx(y), m ? m.debris : ["#888"], 12);
    sfx.dug(hard);
    this.shake(1.5, 0.08);
    this.spend(STAM_DIG);
    if (p.down) return;
    if (t === T.CHEST) this.openChest(x, y);
    else if (t === T.RELIC) this.findRelic(x, y);
    else if (t === T.GAS) this.gasBurst(x, y);
    if (o) this.collectOre(o - 1, x, y);
    // keep moving into the hole so holding a direction tunnels
    if (!p.down && p.state === "idle") {
      const dx = x - p.cx, dy = y - p.cy;
      if (dy < 0) { this.startMove(x, y, 0.2 / this.speed); }
      else this.startMove(x, y, 0.12 / this.speed);
      void dx;
    }
  }
  collectOre(i, x, y, quiet = false) {
    const o = ORES[i];
    let n = 1;
    if (this.luck && Math.random() < this.luck) n = 2;
    const room = this.bagCap - this.cargoCount;
    if (room <= 0) {
      this.toast("Satchel full! Head home to sell.", "#ffcf5a", 1.6);
      sfx.nope();
      return false;
    }
    n = Math.min(n, room);
    this.cargo[i] += n;
    this.save.ores += n;
    if (!quiet) {
      sfx.ore(i);
      this.hooks.fx.sparkle(this.wpx(x), this.wpx(y), o.col[3], 10);
      this.hooks.fx.text(this.wpx(x), this.wpx(y) - 20, `+${n > 1 ? n + " " : ""}${o.name}`, o.col[2], 0.9);
      this.hooks.orePop(i, this.wpx(x), this.wpx(y));
    }
    if (this.cargoCount >= this.bagCap) this.toast("Satchel full! Time to go home.", "#ffcf5a", 2.2);
    return true;
  }
  openChest(x, y) {
    const b = biomeAt(y);
    this.hooks.fx.play("chestOpen", this.wpx(x), this.wpx(y) + 30);
    sfx.chest();
    if (Math.random() < 0.3) {
      const g = pick(GADGETS);
      this.save.gad[g.id] = Math.min(g.max, (this.save.gad[g.id] || 0) + 1);
      this.hooks.fx.text(this.wpx(x), this.wpx(y) - 40, `+1 ${g.name}`, "#9affc0", 1.1, 1.6);
      this.hooks.hud();
    } else {
      const c = Math.round((30 + Math.random() * 70) * (1 + b * 1.9) * Math.pow(1.5, this.save.ng));
      this.addCoins(c);
      this.hooks.fx.text(this.wpx(x), this.wpx(y) - 40, `+${fmt(c)} coins`, "#ffd34a", 1.2, 1.6);
    }
  }
  findRelic(x, y) {
    const k = this.world.relicAt.get(y * W + x);
    this.hooks.fx.play("lootBeam", this.wpx(x), this.wpx(y) + 30);
    if (k == null) return;
    const r = RELICS[k];
    if (this.save.relics.includes(r.id)) {
      const c = 250 * (1 + r.b);
      this.addCoins(c);
      this.hooks.fx.text(this.wpx(x), this.wpx(y) - 40, `Duplicate relic: +${fmt(c)}`, "#ffd34a", 1, 1.6);
      return;
    }
    this.save.relics.push(r.id);
    sfx.relic();
    this.hooks.fx.play("confetti", this.wpx(x), this.wpx(y));
    const setDone = this.setDone(r.b);
    this.recalc();
    this.persist();
    this.hooks.onRelic(r, setDone);
  }
  gasBurst(x, y) {
    const b = biomeAt(y);
    const poison = b === 3;
    this.hooks.fx.play(poison ? "poisonCloud" : "dirtExplosion", this.wpx(x), this.wpx(y) + 40);
    sfx.boom(0.6);
    this.shake(8, 0.35);
    const d = Math.hypot(this.p.cx - x, this.p.cy - y);
    if (d < 2.2) this.hurt(Math.round(18 + b * 14), "gas");
    for (const e of this.enemies) if (Math.hypot(e.x - x, e.y - y) < 2.2) this.damageEnemy(e, 40 + b * 20, 0, -1);
    this.toast(poison ? "Spore gas!" : "Gas pocket!", "#b4ff6a", 1);
  }
  hurt(n, why) {
    const p = this.p;
    if (p.down || n <= 0) return;
    if (why !== "lava" && p.inv > 0) return;
    p.hp -= n;
    p.inv = why === "lava" ? 0.2 : 0.9;
    sfx.hurt();
    this.hooks.fx.text(this.wpx(p.x), this.wpx(p.y) - 34, `-${n}`, "#ff5a5a", 1);
    this.hooks.hurtFlash();
    this.shake(5, 0.2);
    if (p.hp <= 0) { p.hp = 0; this.knockout(why); }
  }
  knockout(why) {
    const p = this.p;
    if (p.down) return;
    p.down = true; p.state = "idle";
    sfx.faint();
    this.hooks.onKO(why);
  }
  // after a KO: rescued home (cargo lost) or revived in place by a rewarded ad
  rescue(keepCargo) {
    const p = this.p;
    if (!keepCargo) this.cargo.fill(0);
    if (this.boss.fighting) this.boss.reset();
    this.teleportHome();
    p.down = false;
  }
  revive() {
    const p = this.p;
    p.down = false; p.hp = Math.max(p.hp, Math.round(this.maxHp * 0.6)); p.stam = this.maxStam; p.inv = 2;
    this.adUsedTrip = true;
    if (this.world.get(p.cx, p.cy) === T.LAVA) this.world.set(p.cx, p.cy, T.AIR);
  }
  teleportHome() {
    const p = this.p;
    p.cx = SPAWN_X; p.cy = -1; p.x = p.cx; p.y = p.cy; p.state = "idle"; p.fallN = 0;
    p.hp = this.maxHp; p.stam = this.maxStam;
    this.enemies.length = 0; this.falling.length = 0; this.bombs.length = 0;
    this.underground = false;
    this.hooks.onSurface(true);
  }
  teleportTo(st) {
    const p = this.p;
    p.cx = st.x; p.cy = st.y; p.x = p.cx; p.y = p.cy; p.state = "idle"; p.fallN = 0;
    this.enemies.length = 0; this.falling.length = 0;
    this.underground = true; this.tripStart = this.time; this.adUsedTrip = false;
    sfx.tube();
    this.hooks.fx.play("lootBeam", this.wpx(p.cx), this.wpx(p.cy) + 30);
  }
  unlockStation() {
    const st = this.world.stations.find((s) => s.x === this.p.cx && s.y === this.p.cy);
    if (!st || this.save.stations.includes(st.b)) return;
    this.save.stations.push(st.b);
    sfx.station();
    this.toast(`Tube Station unlocked: ${BIOMES[st.b].name}!`, "#8ae0f0", 2.4);
    this.persist();
  }
  addCoins(n) { this.save.coins += n; this.hooks.hud(); this.hooks.coinPulse && this.hooks.coinPulse(); }

  // ---------- combat ----------
  attack(e, dx, dy) {
    const p = this.p;
    if (p.atkCd > 0) return;
    p.atkCd = 0.3;
    p.squash = 0.35;
    this.damageEnemy(e, 2 + this.power * 2.5, dx, dy);
  }
  damageEnemy(e, n, dx, dy) {
    if (e.dead) return;
    n = Math.round(n);
    e.hp -= n; e.hurtT = 0.2;
    sfx.hit();
    this.hitstop = 0.035;
    this.hooks.fx.play("hitSpark", this.wpx(e.x) - dx * 10, this.wpx(e.y) + 10, { flip: dx < 0 });
    this.hooks.fx.text(this.wpx(e.x), this.wpx(e.y) - 30, `${n}`, "#ffffff", 0.9, 0.7);
    // knock back if there is room
    const nx = e.x + dx * 0.5, ny = e.y + dy * 0.5;
    if (!this.isSolid(Math.round(nx), Math.round(ny))) { e.x = nx; e.y = ny; }
    if (e.hp <= 0) {
      e.dead = true;
      sfx.pop();
      this.hooks.fx.play("poof", this.wpx(e.x), this.wpx(e.y) + 30);
      const c = Math.round(e.reward * Math.pow(1.5, this.save.ng));
      this.addCoins(c);
      this.save.kills++;
      this.hooks.fx.text(this.wpx(e.x), this.wpx(e.y) - 50, `+${fmt(c)}`, "#ffd34a", 1);
    }
  }

  // ---------- gadgets ----------
  useGadget(id) {
    const p = this.p, n = this.save.gad[id] || 0;
    if (p.down || this.paused) return;
    if (n <= 0) { sfx.nope(); this.toast(`No ${GADGET_BY_ID[id].name} left. Buy more at the Gadget Shed.`, "#c8c8d8", 1.6); return; }
    if (id === "bomb") {
      this.bombs.push({ x: p.cx, y: p.cy, t: 1.7 });
      sfx.fuse();
    } else if (id === "shroom") {
      if (p.cy < 0) { this.toast("You're already home!", "#c8c8d8"); return; }
      this.hooks.fx.play("lootBeam", this.wpx(p.cx), this.wpx(p.cy) + 30);
      sfx.tube();
      this.hooks.fade(() => { if (this.boss.fighting) this.boss.reset(); this.teleportHome(); });
    } else if (id === "snack") {
      if (p.stam >= this.maxStam) { this.toast("Not hungry.", "#c8c8d8"); return; }
      p.stam = Math.min(this.maxStam, p.stam + this.maxStam * 0.5);
      sfx.buy();
      this.hooks.fx.text(this.wpx(p.x), this.wpx(p.y) - 40, "+Stamina", "#ffe14a");
    } else if (id === "patch") {
      if (p.hp >= this.maxHp) { this.toast("You feel fine.", "#c8c8d8"); return; }
      p.hp = Math.min(this.maxHp, p.hp + this.maxHp * 0.5);
      sfx.buy();
      this.hooks.fx.text(this.wpx(p.x), this.wpx(p.y) - 40, "+Health", "#ff7a8a");
    } else if (id === "flare") {
      this.flares.push({ x: p.x, y: p.y, t: 40 });
      sfx.hiss();
    }
    this.save.gad[id] = n - 1;
    this.hooks.hud();
  }
  updateBombs(dt) {
    for (const b of this.bombs) {
      b.t -= dt;
      if (Math.random() < dt * 20) this.hooks.fx.sparkle(this.wpx(b.x) + 6, this.wpx(b.y) - 20, "#ffd040", 1);
      if (b.t <= 0) this.explode(b.x, b.y);
    }
    this.bombs = this.bombs.filter((b) => b.t > 0);
  }
  explode(x, y) {
    this.hooks.fx.play("bigExplosion", this.wpx(x), this.wpx(y) + 60, { scale: 1 });
    sfx.boom(1.2);
    this.shake(14, 0.5);
    this.hitstop = 0.06;
    for (let dy = -2; dy <= 2; dy++)
      for (let dx = -2; dx <= 2; dx++) {
        if (Math.abs(dx) + Math.abs(dy) > 3) continue;
        const cx = x + dx, cy = y + dy, t = this.world.get(cx, cy);
        if (!diggable(t) || (cy === 0 && NO_DIG.has(cx)) || cy < 0) continue;
        const o = this.world.oreAt(cx, cy);
        this.world.set(cx, cy, T.AIR, 0);
        if (t === T.CHEST) this.openChest(cx, cy);
        else if (t === T.RELIC) { this.world.set(cx, cy, T.RELIC); this.findRelic(cx, cy); this.world.set(cx, cy, T.AIR); }
        if (o) this.collectOre(o - 1, cx, cy, true);
        const m = MATS[t];
        if (m) this.hooks.fx.debris(this.wpx(cx), this.wpx(cy), m.debris, 4, 1.4);
      }
    const d = Math.hypot(this.p.x - x, this.p.y - y);
    if (d < 2.6) this.hurt(Math.round(this.maxHp * 0.3), "bomb");
    for (const e of this.enemies) if (Math.hypot(e.x - x, e.y - y) < 2.8) this.damageEnemy(e, 60 + this.power * 20, Math.sign(e.x - x), -1);
    if (this.boss.fighting) this.boss.bombHit(x, y);
  }

  // ---------- hazards ----------
  updateHazards(dt) {
    this.hazT += dt; this.lavaT += dt;
    const p = this.p, y0 = Math.max(0, p.cy - 16), y1 = Math.min(H - 1, p.cy + 16);
    if (this.hazT >= 0.1) {
      const step = this.hazT; this.hazT = 0;
      for (let y = y1; y >= y0; y--)
        for (let x = 1; x < W - 1; x++) {
          const t = this.world.get(x, y);
          if (t === T.BOULDER) {
            const below = this.world.get(x, y + 1);
            const i = y * W + x;
            if (!solid(below) && below !== T.LAVA) {
              const s = (this.boulderShake.get(i) || 0) + step;
              this.boulderShake.set(i, s);
              if (s > 0.1 && s - step <= 0.1) sfx.rumble();
              if (s >= 0.6) {
                this.boulderShake.delete(i);
                this.world.set(x, y, T.AIR);
                this.falling.push({ k: "boulder", x, y, vy: 0 });
              }
            } else this.boulderShake.delete(i);
          } else if (t === T.ICICLE) {
            const i = y * W + x;
            const near = Math.abs(p.cx - x) <= 1 && p.cy > y && p.cy - y <= 6;
            if (near || this.icicleShake.has(i)) {
              const s = (this.icicleShake.get(i) || 0) + step;
              this.icicleShake.set(i, s);
              if (s - step === 0) sfx.crack();
              if (s >= 0.4) { this.icicleShake.delete(i); this.world.set(x, y, T.AIR); this.falling.push({ k: "icicle", x, y, vy: 0 }); }
            }
          }
        }
    }
    if (this.lavaT >= 0.22) {
      this.lavaT = 0;
      for (let y = y1; y >= y0; y--)
        for (let x = 1; x < W - 1; x++) {
          if (this.world.get(x, y) !== T.LAVA || y >= BOSS_TOP) continue;
          const below = this.world.get(x, y + 1);
          if (below === T.AIR || below === T.STATION) { this.world.set(x, y + 1, T.LAVA); this.world.set(x, y, T.AIR); }
          else if (solid(below) || below === T.LAVA) {
            // a little sideways ooze into open air next to it, only on the same level
            const side = (hash2(x, y, (this.time * 4) | 0) < 0.5) ? -1 : 1;
            if (this.world.get(x + side, y) === T.AIR && this.world.get(x + side, y + 1) === T.AIR) { this.world.set(x + side, y, T.LAVA); this.world.set(x, y, T.AIR); }
          }
        }
    }
  }
  updateFalling(dt) {
    const p = this.p;
    for (const f of this.falling) {
      if (f.k === "glob") {
        f.vy += 22 * dt; f.x += f.vx * dt; f.y += f.vy * dt;
        if (Math.hypot(f.x - p.x, f.y - p.y) < 0.7) { this.hurt(Math.round(26 + this.maxHp * 0.06), "boss"); f.dead = true; }
        if (this.isSolid(Math.round(f.x), Math.round(f.y + 0.3)) || f.y > H) {
          f.dead = true;
          this.hooks.fx.debris(this.wpx(f.x), this.wpx(f.y), ["#ff6a1a", "#ffb040", "#ffe070"], 8, 0.8);
          sfx.hiss();
        }
        continue;
      }
      f.vy = Math.min(16, f.vy + 30 * dt);
      f.y += f.vy * dt;
      const below = Math.floor(f.y) + 1;
      // hit Digby?
      if (Math.abs(p.x - f.x) < 0.6 && f.y > p.y - 0.9 && f.y < p.y + 0.4) {
        const b = biomeAt(Math.max(0, f.y));
        this.hurt(Math.round((f.k === "boulder" ? 16 + b * 9 : 12 + b * 6) * (f.k === "rock" ? 1.4 : 1)), "rock");
        f.dead = true;
        this.hooks.fx.debris(this.wpx(f.x), this.wpx(f.y), f.k === "icicle" ? MATS[T.ICICLE].debris : MATS[T.BOULDER].debris, 14, 1.2);
        sfx.dug(3);
        continue;
      }
      for (const e of this.enemies) if (!e.dead && Math.abs(e.x - f.x) < 0.6 && Math.abs(e.y - f.y) < 0.6) this.damageEnemy(e, 999, 0, 1);
      const bt = this.world.get(f.x, below);
      if (solid(bt) || bt === T.LAVA || below >= H) {
        f.dead = true;
        const cy = below - 1;
        this.shake(f.k === "boulder" ? 5 : 2, 0.15);
        if (f.k === "boulder" && this.world.get(f.x, cy) === T.AIR && !(p.cx === f.x && p.cy === cy)) { this.world.set(f.x, cy, T.BOULDER); sfx.land(4); }
        else {
          this.hooks.fx.debris(this.wpx(f.x), this.wpx(cy), f.k === "icicle" ? MATS[T.ICICLE].debris : MATS[T.BOULDER].debris, 14, 1);
          f.k === "icicle" ? sfx.crack() : sfx.dug(2);
        }
      }
    }
    this.falling = this.falling.filter((f) => !f.dead);
  }

  // ---------- critters ----------
  updateEnemies(dt) {
    const p = this.p;
    this.spawnT -= dt;
    const b = this.biomeNow();
    if (this.spawnT <= 0 && p.cy > 8 && p.cy < BOSS_TOP - 2) {
      this.spawnT = 1.5;
      const cap = 3 + Math.floor(b / 2);
      if (this.enemies.length < cap && BIOMES[b].enemies.length) this.trySpawn(b);
    }
    for (const e of this.enemies) {
      if (e.dead) continue;
      e.t += dt; e.hurtT = Math.max(0, e.hurtT - dt);
      const dx = p.x - e.x, dy = p.y - e.y, dist = Math.hypot(dx, dy);
      const chase = dist < (e.move === "fly" ? 8 : 7) && !p.down;
      if (e.move === "fly") {
        let tx = chase ? dx / dist : Math.cos(e.t * 0.7 + e.seed), ty = chase ? dy / dist : Math.sin(e.t * 1.1 + e.seed) * 0.6;
        e.vx += (tx * e.speed - e.vx) * Math.min(1, dt * 3);
        e.vy += (ty * e.speed - e.vy) * Math.min(1, dt * 3);
        this.moveEntity(e, e.vx * dt, e.vy * dt, true);
      } else {
        e.vy = Math.min(14, e.vy + 28 * dt);
        if (chase && Math.abs(dy) < 3) e.dir = Math.sign(dx) || e.dir;
        let vx = e.dir * e.speed * (chase ? 1.25 : 0.7);
        if (e.move === "hop") { vx = e.onGround ? 0 : vx * 1.4; if (e.onGround && e.t > e.hopAt) { e.vy = -8.5; e.hopAt = e.t + 1 + Math.random(); } }
        const hitWall = this.moveEntity(e, vx * dt, 0);
        if (hitWall) e.dir *= -1;
        e.onGround = this.moveEntity(e, 0, e.vy * dt) && e.vy > 0;
        if (e.onGround) e.vy = 0;
        // don't walk off ledges unless chasing
        if (e.onGround && !chase && !this.isSolid(Math.round(e.x + e.dir * 0.5), Math.round(e.y) + 1)) e.dir *= -1;
      }
      if (this.world.get(Math.round(e.x), Math.round(e.y)) === T.LAVA) this.damageEnemy(e, 999, 0, 0);
      if (dist < 0.68 && !p.down) this.hurt(Math.round(e.dmg), "critter");
      if (dist > 22) e.dead = true;
    }
    this.enemies = this.enemies.filter((e) => !e.dead);
  }
  moveEntity(e, mx, my, fly) {
    const r = 0.36;
    const nx = e.x + mx, ny = e.y + my;
    const blocked = (x, y) => {
      for (const [ox, oy] of [[-r, -r], [r, -r], [-r, r], [r, r]]) if (this.isSolid(Math.round(x + ox), Math.round(y + oy))) return true;
      return false;
    };
    if (!blocked(nx, ny)) { e.x = nx; e.y = ny; return false; }
    if (fly) { e.vx *= -0.5; e.vy *= -0.5; }
    return true;
  }
  trySpawn(b) {
    const p = this.p;
    for (let tries = 0; tries < 20; tries++) {
      const x = 1 + Math.floor(Math.random() * (W - 2)), y = p.cy + Math.floor(rand(-12, 13));
      if (y < 8 || y >= BOSS_TOP - 1) continue;
      const d = Math.hypot(x - p.cx, y - p.cy);
      if (d < 6 || d > 14) continue;
      if (this.world.get(x, y) !== T.AIR) continue;
      let open = 0;
      for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (this.world.get(x + i, y + j) === T.AIR) open++;
      if (open < 6) continue;
      const kind = pick(BIOMES[biomeAt(y)].enemies);
      if (!kind) return;
      const E = ENEMIES[kind];
      const hpS = 1 + Math.max(0, biomeAt(y) - BIOMES.findIndex((B) => B.enemies.includes(kind))) * 0.3;
      this.enemies.push({ kind, x, y, vx: 0, vy: 0, dir: Math.random() < 0.5 ? -1 : 1, t: 0, seed: Math.random() * 6, hurtT: 0, hopAt: 1,
        hp: E.hp * hpS * Math.pow(1.6, this.save.ng), maxHp: E.hp * hpS, dmg: E.dmg * Math.pow(1.3, this.save.ng), speed: E.speed, move: E.move, reward: E.reward });
      return;
    }
  }

  // ---------- economy ----------
  sellAll(mult = 1) {
    const v = Math.round(this.cargoValue * mult), n = this.cargoCount;
    if (!n) return 0;
    this.cargo.fill(0);
    this.addCoins(v);
    this.flags.sold = true;
    sfx.coin(n);
    this.persist();
    return v;
  }
  upgradeCost(id) { const u = UPG_BY_ID[id], l = this.lv(id); return l < u.cost.length ? u.cost[l] : null; }
  buyUpgrade(id) {
    const c = this.upgradeCost(id);
    if (c == null || this.save.coins < c) { sfx.nope(); return false; }
    this.save.coins -= c;
    this.save.upg[id] = this.lv(id) + 1;
    const oldHp = this.maxHp, oldSt = this.maxStam;
    this.recalc();
    this.p.hp += this.maxHp - oldHp; this.p.stam += this.maxStam - oldSt;
    sfx.upgrade();
    this.persist();
    this.hooks.hud();
    return true;
  }
  buyGadget(id) {
    const g = GADGET_BY_ID[id], n = this.save.gad[id] || 0;
    if (n >= g.max || this.save.coins < g.cost) { sfx.nope(); return false; }
    this.save.coins -= g.cost; this.save.gad[id] = n + 1;
    sfx.buy(); this.persist(); this.hooks.hud();
    return true;
  }
  newContracts() {
    const deep = biomeAt(Math.max(0, this.save.deepest));
    const pool = ORES.map((o, i) => ({ o, i })).filter(({ o }) => o.from <= deep);
    const used = [];
    this.save.contracts = [0, 1, 2].map(() => { const c = this.makeContract(pool, used); used.push(c.ore); return c; });
  }
  makeContract(pool, avoid = []) {
    const cand = pool.slice(-5).filter((e) => !avoid.includes(e.i));
    const { o, i } = pick(cand.length ? cand : pool);
    const qty = 4 + Math.floor(Math.random() * 8);
    return { ore: i, qty, got: 0, reward: Math.round(qty * o.value * 2.4 * Math.pow(1.5, this.save.ng)) };
  }
  deliver(k) {
    const c = this.save.contracts[k];
    const n = Math.min(this.cargo[c.ore], c.qty - c.got);
    if (n <= 0) { sfx.nope(); return; }
    this.cargo[c.ore] -= n; c.got += n;
    sfx.buy();
    if (c.got >= c.qty) {
      this.addCoins(c.reward);
      sfx.coin(8);
      this.flags.contract = true;
      this.toast(`Contract done! +${fmt(c.reward)} coins`, "#ffd34a", 2);
      const deep = biomeAt(Math.max(0, this.save.deepest));
      this.save.contracts[k] = this.makeContract(ORES.map((o, i) => ({ o, i })).filter(({ o }) => o.from <= deep), this.save.contracts.map((c) => c.ore));
    }
    this.persist();
  }
  checkObjective() {
    const q = this.save.quest;
    if (q >= OBJECTIVES.length - 1) return;
    const o = OBJECTIVES[q];
    if (o.done(this)) {
      this.save.quest++;
      if (o.reward) { this.addCoins(o.reward); this.toast(`Goal complete! +${o.reward} coins`, "#9affc0", 2.2); sfx.station(); }
      this.hooks.objective(OBJECTIVES[this.save.quest].text);
    }
  }
  objectiveText() { return OBJECTIVES[Math.min(this.save.quest, OBJECTIVES.length - 1)].text; }

  persist() {
    const p = this.p;
    const s = this.save;
    s.player = { cx: p.cx, cy: p.state === "fall" ? p.ty : p.cy, hp: Math.round(p.hp), stam: Math.round(p.stam) };
    if (p.down) s.player = null;
    s.cargo = this.cargo.slice();
    s.world = this.world.serialize();
    this.hooks.write(s);
  }
}
