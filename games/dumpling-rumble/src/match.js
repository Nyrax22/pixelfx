// Match simulation: fighters, physics, AI, power-ups, rules.
import * as THREE from 'three';
import { CHARS, POWER_IDS, POWERS } from './data.js';
import { buildFighter, buildPower } from './models.js';

const TAU = Math.PI * 2;
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));
const GRAV = 24;
const DIRS = Array.from({ length: 8 }, (_, i) => [Math.cos(i / 8 * TAU), Math.sin(i / 8 * TAU)]);
const DIRS12 = Array.from({ length: 12 }, (_, i) => [Math.cos(i / 12 * TAU), Math.sin(i / 12 * TAU)]);

class Fighter {
  constructor(spec, slotColor) {
    const c = CHARS.find(c => c.id === spec.char) || CHARS[0];
    this.spec = spec; this.c = c;
    this.name = spec.name; this.isPlayer = !!spec.isPlayer; this.slot = spec.slot; this.color = slotColor;
    this.model = buildFighter(c.id, spec.hat, slotColor);
    this.baseScale = c.scale * 1.22;
    this.model.root.scale.setScalar(this.baseScale);
    this.r0 = 0.55 * this.baseScale; this.r = this.r0;
    this.mass = c.mass; this.maxSpeed = 5.6 * c.speed; this.dashPow = c.power; this.cdBase = 1.4 * c.cd;
    this.bounce = c.bounce || 1;
    this.x = 0; this.z = 0; this.y = 0; this.vx = 0; this.vz = 0; this.vy = 0;
    this.yaw = 0; this.dashT = 0; this.cdT = 0; this.stunT = 0; this.steam = 0;
    this.alive = true; this.falling = false; this.fallT = 0; this.splashed = false;
    this.lastHitBy = null; this.lastHitT = -99; this.kos = 0; this.place = 0;
    this.fire = false; this.pw = { chili: 0, yeast: 0, ice: 0, wasabi: 0 };
    this.sq = 0; this.sqv = 0; this.tilt = 0; this.spin = 0; this.blinkT = rand(1, 4); this.edgeWob = 0; this.happy = 0;
    this.ai = { target: null, thinkT: 0, edge: [0, 0], wander: rand(0, TAU), diff: spec.diff ?? 0.5, dashWant: 0, circle: Math.random() < 0.5 ? 1 : -1, attack: false, modeT: rand(0.4, 1.6), err: 0 };
    this.input = { x: 0, z: 0, dash: false };
    // ice cube shell
    const ice = new THREE.Mesh(new THREE.BoxGeometry(1.4, 1.3, 1.4), new THREE.MeshToonMaterial({ color: 0xbff2ff, transparent: true, opacity: 0.45, depthWrite: false }));
    ice.position.y = 0.6; ice.visible = false; this.model.root.add(ice); this.iceMesh = ice;
    // player arrow
    if (this.isPlayer) {
      const a = new THREE.Mesh(new THREE.ConeGeometry(0.18, 0.32, 4), new THREE.MeshBasicMaterial({ color: 0xffd23a }));
      a.rotation.x = Math.PI; a.position.y = 1.6; this.model.root.add(a); this.arrow = a;
    }
  }
  get massEff() { return this.mass * (this.pw.yeast > 0 ? 1.9 : 1) * (this.pw.ice > 0 ? 6 : 1); }
  get grounded() { return !this.falling && this.y <= 0.001 && this.vy <= 0; }
  get speedMul() { return (this.pw.wasabi > 0 ? 1.4 : 1) * (this.pw.ice > 0 ? 0.55 : 1) * (this.pw.yeast > 0 ? 0.92 : 1); }
}

export class Match {
  constructor(o) {
    Object.assign(this, { scene: o.scene, arena: o.arena, parts: o.parts, floats: o.floats, audio: o.audio, shaker: o.shake, attract: !!o.attract });
    this.on = o.on || {};
    this.group = new THREE.Group(); this.scene.add(this.group);
    this.fighters = o.roster.map(s => new Fighter(s, s.color));
    const pts = this.arena.spawnPoints(this.fighters.length);
    // shuffle spawn slots
    for (let i = pts.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [pts[i], pts[j]] = [pts[j], pts[i]]; }
    this.fighters.forEach((f, i) => {
      f.x = pts[i].x; f.z = pts[i].z; f.yaw = Math.atan2(-f.x, -f.z);
      this.group.add(f.model.root);
    });
    this.time = 0; this.active = false; this.over = false; this.endT = 0;
    this.intensity = 0; this.knockMult = 1; this.overtime = false; this.tilt = 0; this.tiltA = rand(0, TAU); this.suddenDeath = false;
    this.hitstop = 0; this.slowmo = 0;
    this.pickups = []; this.pickT = 5.5;
    this.tmp = { x: 0, z: 0 }; this.tmp2 = { x: 0, z: 0 };
    this.alive = this.fighters.length;
    this.player = this.fighters.find(f => f.isPlayer) || null;
    this.ripples = [];
    this.syncModels(0);
  }
  get M() { return this; }
  sfx(n, v) { this.audio && this.audio.sfx(n, v); }
  shake(a) { this.shaker && this.shaker.add(a); }
  start() {
    this.active = true;
    for (const f of this.fighters) if (!f.isPlayer) { f.ai.thinkT = rand(0.3, 1.0); f.cdT = rand(0.9, 1.8) * (1.2 - f.ai.diff * 0.5); }
  }
  dispose() {
    this.scene.remove(this.group);
    this.pickups.forEach(p => this.scene.remove(p.mesh));
    this.ripples.forEach(r => this.scene.remove(r.mesh));
  }

  // external hit (hazards, garlic)
  hit(f, ix, iz, vy, steam, attacker, cause) {
    if (!f.alive || f.falling) return;
    let k = (1 + f.steam / 110) * this.knockMult / Math.pow(f.massEff, 0.6);
    if (f.pw.ice > 0) k *= 0.25;
    f.vx += ix * k; f.vz += iz * k;
    f.vy = Math.max(f.vy, vy * (f.pw.ice > 0 ? 0.3 : 1)); f.y = Math.max(f.y, 0.01);
    f.stunT = Math.max(f.stunT, 0.3 + Math.hypot(ix, iz) * k * 0.025);
    f.steam += steam * (f.pw.ice > 0 ? 0.3 : 1);
    f.dashT = 0;
    if (attacker) { f.lastHitBy = attacker; f.lastHitT = this.time; }
    f.sqv -= 6;
    if (cause && f.isPlayer) this.shake(0.35);
    this.parts.burst(f.x, 0.5 + f.y, f.z, 8, { speed: 3, up: 1, size: 0.09, color: 0xffffff, life: 0.4, gravity: 4 });
  }

  knock(att, vic, nx, nz, atk, rel) {
    const cx = (att.x + vic.x) / 2, cz = (att.z + vic.z) / 2, cy = 0.5 + Math.max(att.y, vic.y);
    if (vic.pw.ice > 0) {
      att.vx = -nx * 6; att.vz = -nz * 6; att.dashT = 0; att.stunT = 0.25;
      this.sfx('clink'); this.parts.burst(cx, cy, cz, 10, { speed: 4, size: 0.08, color: 0xbff2ff, life: 0.4 });
      return;
    }
    const fire = att.fire;
    const kb = (3.6 + vic.steam * 0.07) * atk * (fire ? 1.6 : 1) * this.knockMult / Math.pow(vic.massEff, 0.7);
    vic.vx += nx * kb; vic.vz += nz * kb;
    vic.vy = Math.max(vic.vy, 1.5 + kb * 0.1); vic.y = Math.max(vic.y, 0.01);
    vic.stunT = 0.2 + kb * 0.025;
    vic.steam += (5.5 + rel * 0.3) * atk * (fire ? 1.4 : 1);
    vic.lastHitBy = att; vic.lastHitT = this.time;
    vic.sqv -= 9; att.sqv += 4;
    att.dashT = 0; att.fire = false;
    att.vx = att.vx * 0.2 - nx * 1.5; att.vz = att.vz * 0.2 - nz * 1.5;
    const involvesPlayer = att.isPlayer || vic.isPlayer;
    this.hitstop = Math.max(this.hitstop, (involvesPlayer ? 0.07 : 0.035) + kb * 0.003);
    this.shake((involvesPlayer ? 0.3 : 0.12) + kb * 0.015);
    this.sfx(fire ? 'firebonk' : 'bonk', clamp(kb / 14, 0.4, 1));
    this.parts.burst(cx, cy, cz, 14, { speed: 5, up: 0.8, size: 0.12, color: 0xfff3b0, color2: 0xffa040, life: 0.45, gravity: 3 });
    this.parts.burst(cx, cy, cz, 6, { speed: 2.5, up: 0.5, size: 0.2, color: 0xffffff, life: 0.5, gravity: -1, grow: 1 });
    if (fire) this.parts.burst(cx, cy, cz, 18, { speed: 6, up: 1, size: 0.16, color: 0xffd23a, color2: 0xff2a1a, life: 0.6, gravity: -2 });
    if (kb > 10 || involvesPlayer) {
      const words = kb > 16 ? ['MEGA BONK!', 'KAPOW!', 'WHAM!'] : ['BONK!', 'BOP!', 'THWAP!', 'BOING!'];
      this.floats.add(words[Math.floor(Math.random() * words.length)], cx, cy + 0.6, cz, kb > 16 ? 'big' : '', 0.8);
    }
  }

  update(dt) {
    if (this.hitstop > 0) { this.hitstop -= dt; dt *= 0.05; }
    if (this.slowmo > 0) { this.slowmo -= dt; dt *= 0.35; }
    if (this.active && !this.over) {
      this.time += dt;
      this.intensity = clamp(this.time / 80, 0, 1);
      if (this.time > 70 && !this.overtime) {
        this.overtime = true;
        this.on.overtime && this.on.overtime();
        this.sfx('overtime');
      }
      if (this.overtime) this.knockMult = 1 + (this.time - 70) * 0.05;
      if (this.time > 95) {
        if (!this.suddenDeath) { this.suddenDeath = true; this.on.sudden && this.on.sudden(); this.sfx('overtime'); }
        this.tilt = Math.min(12, (this.time - 95) * 0.2);
        this.tiltA += dt * 0.2;
      }
    }
    this.arena.update(dt, this);
    const fs = this.fighters;
    for (const f of fs) if (f.alive) { if (!f.isPlayer) this.think(f, dt); this.move(f, dt); }
    this.collide();
    for (const f of fs) if (f.alive && !f.falling) this.arena.collide(f, this);
    for (const f of fs) if (f.alive) this.ground(f, dt);
    this.updatePickups(dt);
    this.updateRipples(dt);
    this.syncModels(dt);
    if (!this.over && this.active) {
      const alive = fs.filter(f => f.alive);
      if (alive.length <= 1) {
        this.over = true; this.endT = 0;
        if (alive[0]) { alive[0].place = 1; alive[0].happy = 1; }
        this.on.end && this.on.end(this.result());
      }
    }
    if (this.over) this.endT += dt;
  }

  result() {
    const p = this.player;
    return { place: p ? p.place : 0, kos: p ? p.kos : 0, winner: this.fighters.find(f => f.place === 1), fighters: this.fighters, time: this.time };
  }

  move(f, dt) {
    const inp = f.input;
    if (f.falling) {
      f.vy -= GRAV * dt; f.x += f.vx * dt; f.z += f.vz * dt; f.y += f.vy * dt;
      f.vx *= Math.exp(-0.5 * dt); f.vz *= Math.exp(-0.5 * dt);
      f.fallT += dt;
      if (f.y < -3.1 && !f.splashed) this.splash(f);
      return;
    }
    for (const k in f.pw) if (k !== 'chili' && f.pw[k] > 0) { f.pw[k] -= dt; if (f.pw[k] <= 0) this.powerEnd(f, k); }
    if (this.overtime && this.active) f.steam += dt * 3;
    f.cdT -= dt; f.stunT -= dt;
    const air = f.y > 0.02;
    const canAct = this.active && !this.over;
    let ix = canAct ? inp.x : 0, iz = canAct ? inp.z : 0;
    const il = Math.hypot(ix, iz); if (il > 1) { ix /= il; iz /= il; }
    if (f.dashT > 0) {
      f.dashT -= dt;
      const k = Math.exp(-1.0 * dt); f.vx *= k; f.vz *= k;
      if (Math.random() < dt * 40) this.parts.spawn(f.x, 0.25, f.z, { speed: 0.6, up: 0.4, size: 0.18, color: f.fire ? 0xff7a1a : (f.pw.wasabi > 0 ? 0x9be36a : 0xfff6e8), life: 0.45, gravity: -0.5, grow: 0.8 });
      if (f.dashT <= 0) { f.fire = false; f.vx *= 0.4; f.vz *= 0.4; }
    } else if (f.stunT > 0 || air) {
      const k = Math.exp(-(air ? 0.3 : 1.25 + 1.6 / (1 + f.steam / 40)) * dt); f.vx *= k; f.vz *= k;
      f.vx += ix * 6 * dt; f.vz += iz * 6 * dt;
    } else {
      const ms = f.maxSpeed * f.speedMul;
      const rate = 1 - Math.exp(-8.5 * dt);
      f.vx += (ix * ms - f.vx) * rate; f.vz += (iz * ms - f.vz) * rate;
    }
    if (canAct && inp.dash && f.cdT <= 0 && f.stunT <= 0.08 && !air && f.dashT <= 0) {
      let dx = ix, dz = iz;
      if (Math.hypot(dx, dz) < 0.2) { dx = Math.sin(f.yaw); dz = Math.cos(f.yaw); }
      const l = Math.hypot(dx, dz); dx /= l; dz /= l;
      const sp = 12.5 * (0.88 + 0.12 * f.dashPow) * (f.pw.wasabi > 0 ? 1.12 : 1) * (f.pw.ice > 0 ? 0.7 : 1);
      f.vx = dx * sp; f.vz = dz * sp; f.yaw = Math.atan2(dx, dz);
      f.dashT = 0.19; f.cdT = f.cdBase * (f.pw.wasabi > 0 ? 0.45 : 1);
      if (f.pw.chili > 0) { f.pw.chili--; f.fire = true; }
      f.sqv += 7;
      this.parts.burst(f.x - dx * 0.5, 0.2, f.z - dz * 0.5, 7, { dir: { x: -dx, z: -dz, y: 0.2 }, speed: 2.5, spread: 1.2, size: 0.16, color: 0xffffff, life: 0.4, gravity: -0.5, grow: 0.6 });
      if (f.isPlayer || Math.random() < 0.5) this.sfx(f.fire ? 'firedash' : 'dash', f.isPlayer ? 1 : 0.4);
    }
    inp.dash = false;
    if (canAct && Math.hypot(f.vx, f.vz) > 0.6 && f.dashT <= 0 && f.stunT <= 0) {
      const target = Math.hypot(ix, iz) > 0.2 ? Math.atan2(ix, iz) : Math.atan2(f.vx, f.vz);
      let d = target - f.yaw; d = Math.atan2(Math.sin(d), Math.cos(d)); f.yaw += d * Math.min(1, dt * 12);
    }
    f.x += f.vx * dt; f.z += f.vz * dt;
    if (!air) { const sv = this.arena.surfaceVel(f.x, f.z, this.tmp); f.x += sv.x * dt; f.z += sv.z * dt; }
    if (this.tilt > 0 && !air) { f.x += Math.cos(this.tiltA) * this.tilt * dt; f.z += Math.sin(this.tiltA) * this.tilt * dt; }
    if (f.y > 0 || f.vy > 0) { f.vy -= GRAV * dt; f.y += f.vy * dt; }
  }

  ground(f, dt) {
    if (f.falling) return;
    if (f.y <= 0 && f.vy <= 0) {
      if (f.y < 0 || f.vy < -1) { if (f.vy < -4) { f.sqv -= Math.min(10, -f.vy * 0.8); this.parts.burst(f.x, 0.05, f.z, 5, { speed: 1.6, up: 0.3, size: 0.14, color: 0xffffff, life: 0.35, gravity: 0 }); } }
      f.y = 0; f.vy = 0;
      if (!this.arena.solid(f.x, f.z)) {
        f.falling = true; f.fallT = 0; f.vy = 1.5; f.spin = rand(-8, 8);
        f.vx *= 0.8; f.vz *= 0.8;
        if (f.isPlayer || Math.random() < 0.5) this.sfx('fall', f.isPlayer ? 1 : 0.5);
      }
    }
    // teeter: near the edge
    f.edgeWob = 0;
    if (!f.falling && f.y <= 0.01) {
      const sp = Math.hypot(f.vx, f.vz);
      const ahead = f.r * 0.9;
      if (sp > 0.1) { const nx = f.vx / sp, nz = f.vz / sp; if (!this.arena.solid(f.x + nx * ahead, f.z + nz * ahead)) f.edgeWob = 1; }
    }
  }

  collide() {
    const fs = this.fighters;
    for (let i = 0; i < fs.length; i++) {
      const a = fs[i]; if (!a.alive || a.falling) continue;
      for (let j = i + 1; j < fs.length; j++) {
        const b = fs[j]; if (!b.alive || b.falling) continue;
        if (Math.abs(a.y - b.y) > 0.9) continue;
        let dx = b.x - a.x, dz = b.z - a.z; const d = Math.hypot(dx, dz), min = a.r + b.r;
        if (d >= min) continue;
        if (d < 1e-4) { dx = 1; dz = 0; } else { dx /= d; dz /= d; }
        const ma = a.massEff, mb = b.massEff, ov = min - d;
        a.x -= dx * ov * mb / (ma + mb); a.z -= dz * ov * mb / (ma + mb);
        b.x += dx * ov * ma / (ma + mb); b.z += dz * ov * ma / (ma + mb);
        const van = a.vx * dx + a.vz * dz, vbn = b.vx * dx + b.vz * dz, rel = vbn - van;
        if (rel >= 0) continue;
        const aAtk = a.dashT > 0 && van > 3 ? a.dashPow * a.bounce ** 0.5 : 0;
        const bAtk = b.dashT > 0 && vbn < -3 ? b.dashPow * b.bounce ** 0.5 : 0;
        if (aAtk > 0 || bAtk > 0) {
          // dash hit: soak up the normal momentum, then the knock formula decides the launch
          a.vx -= van * dx; a.vz -= van * dz; b.vx -= vbn * dx; b.vz -= vbn * dz;
          if (aAtk >= bAtk) this.knock(a, b, dx, dz, Math.max(0.35, aAtk - bAtk * 0.6), -rel);
          else this.knock(b, a, -dx, -dz, Math.max(0.35, bAtk - aAtk * 0.6), -rel);
          continue;
        }
        const e = 0.45 * Math.max(a.bounce, b.bounce);
        const jimp = -(1 + e) * rel / (1 / ma + 1 / mb);
        a.vx -= jimp / ma * dx; a.vz -= jimp / ma * dz;
        b.vx += jimp / mb * dx; b.vz += jimp / mb * dz;
        {
          const s = -rel;
          a.steam += s * 0.25 / ma; b.steam += s * 0.25 / mb;
          if (s > 2.5) { this.sfx('bump', clamp(s / 8, 0.15, 0.6)); a.sqv -= s * 0.4; b.sqv -= s * 0.4; }
          if (s > 4) { a.stunT = Math.max(a.stunT, 0.12); b.stunT = Math.max(b.stunT, 0.12); }
          // credit bumps for KOs too (weaker)
          if (Math.abs(van) > Math.abs(vbn)) { b.lastHitBy = a; b.lastHitT = this.time - 1.5; } else { a.lastHitBy = b; a.lastHitT = this.time - 1.5; }
        }
      }
    }
  }

  splash(f) {
    f.splashed = true; f.alive = false;
    const before = this.fighters.filter(x => x.alive).length + 1;
    f.place = before;
    const by = f.lastHitBy && f.lastHitBy !== f && this.time - f.lastHitT < 5 ? f.lastHitBy : null;
    if (by) by.kos++;
    const col = this.arena.def.liquid2;
    this.parts.burst(f.x, -2.9, f.z, 34, { speed: 5, up: 2.2, size: 0.16, color: col, color2: this.arena.def.liquid, life: 0.9, gravity: 14 });
    this.parts.burst(f.x, -2.9, f.z, 10, { speed: 1.5, up: 0.8, size: 0.35, color: 0xffffff, life: 0.8, gravity: -1, grow: 1.4 });
    const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.08, 6, 32), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.8 }));
    ring.rotation.x = Math.PI / 2; ring.position.set(f.x, -2.85, f.z); this.scene.add(ring);
    this.ripples.push({ mesh: ring, t: 0 });
    this.sfx('splash', f.isPlayer ? 1 : 0.7);
    if (this.active) this.shake(f.isPlayer ? 0.6 : 0.25);
    this.floats.add('SPLASH!', f.x, -1.5, f.z, 'splash', 1.0);
    const remaining = this.fighters.filter(x => x.alive).length;
    if (this.active && remaining === 1) this.slowmo = 0.9;
    this.koSteam = (this.koSteam || []); this.koSteam.push(Math.round(f.steam));
    this.on.ko && this.on.ko(f, by);
  }
  updateRipples(dt) {
    for (let i = this.ripples.length - 1; i >= 0; i--) {
      const r = this.ripples[i]; r.t += dt;
      r.mesh.scale.setScalar(1 + r.t * 4); r.mesh.material.opacity = Math.max(0, 0.8 - r.t);
      if (r.t > 0.8) { this.scene.remove(r.mesh); r.mesh.geometry.dispose(); r.mesh.material.dispose(); this.ripples.splice(i, 1); }
    }
  }

  /* ---------- power-ups ---------- */
  updatePickups(dt) {
    if (this.active && !this.over) {
      this.pickT -= dt;
      if (this.pickT <= 0 && this.pickups.length < 2) {
        this.pickT = rand(6.5, 9.5);
        const p = this.arena.randomPoint(1.6);
        const type = POWER_IDS[Math.floor(Math.random() * POWER_IDS.length)];
        const mesh = buildPower(type);
        mesh.position.set(p.x, 0.6, p.z);
        this.scene.add(mesh);
        this.pickups.push({ type, x: p.x, z: p.z, mesh, t: 0 });
        this.parts.burst(p.x, 0.5, p.z, 12, { speed: 2.5, up: 1, size: 0.1, color: POWERS[type].color, life: 0.6, gravity: 2 });
        this.sfx('spawn', 0.5);
      }
    }
    for (let i = this.pickups.length - 1; i >= 0; i--) {
      const p = this.pickups[i]; p.t += dt;
      p.mesh.position.y = 0.65 + Math.sin(p.t * 3) * 0.12;
      p.mesh.userData.inner.rotation.y += dt * 2;
      p.mesh.userData.glow.material.opacity = 0.35 + Math.sin(p.t * 6) * 0.15;
      const s = Math.min(1, p.t * 4) * (p.t > 13 ? (Math.sin(p.t * 20) > 0 ? 1 : 0.3) : 1);
      p.mesh.scale.setScalar(s);
      // ride moving floors and vanish if the floor fell
      const sv = this.arena.surfaceVel(p.x, p.z, this.tmp2); p.x += sv.x * dt; p.z += sv.z * dt; p.mesh.position.x = p.x; p.mesh.position.z = p.z;
      let taken = null;
      for (const f of this.fighters) if (f.alive && !f.falling && Math.hypot(f.x - p.x, f.z - p.z) < f.r + 0.45 && f.y < 1) { taken = f; break; }
      if (taken) this.applyPower(taken, p.type);
      if (taken || p.t > 15 || !this.arena.solid(p.x, p.z)) {
        this.scene.remove(p.mesh); this.pickups.splice(i, 1);
      }
    }
  }
  applyPower(f, type) {
    const P = POWERS[type];
    this.parts.burst(f.x, 0.8, f.z, 16, { speed: 3.5, up: 1, size: 0.11, color: P.color, color2: 0xffffff, life: 0.6, gravity: 1 });
    if (f.isPlayer) { this.sfx('power'); this.floats.add(P.name.toUpperCase() + '!', f.x, 1.6, f.z, 'power', 1.2); this.on.power && this.on.power(type); }
    else this.sfx('power', 0.35);
    if (type === 'chili') f.pw.chili = 3;
    else if (type === 'yeast') f.pw.yeast = 7;
    else if (type === 'ice') { f.pw.ice = 4.5; f.iceMesh.visible = true; }
    else if (type === 'wasabi') f.pw.wasabi = 6;
    else if (type === 'garlic') {
      const R = 4.4;
      for (const o of this.fighters) {
        if (o === f || !o.alive || o.falling) continue;
        const dx = o.x - f.x, dz = o.z - f.z, d = Math.hypot(dx, dz);
        if (d < R) { const s = (1 - d / R) * 9 + 4; this.hit(o, dx / (d + 0.01) * s, dz / (d + 0.01) * s, 4.5, 12, f, 'garlic'); }
      }
      const ring = new THREE.Mesh(new THREE.TorusGeometry(1, 0.15, 6, 40), new THREE.MeshBasicMaterial({ color: 0xfff6d8, transparent: true, opacity: 0.9 }));
      ring.rotation.x = Math.PI / 2; ring.position.set(f.x, 0.3, f.z); this.scene.add(ring);
      this.ripples.push({ mesh: ring, t: 0 });
      this.parts.burst(f.x, 0.4, f.z, 30, { speed: 8, up: 0.2, size: 0.18, color: 0xfff6d8, color2: 0xd8e88a, life: 0.6, gravity: 0, grow: 0.5 });
      this.shake(f.isPlayer ? 0.6 : 0.3); this.sfx('boom', f.isPlayer ? 1 : 0.6);
    }
  }
  powerEnd(f, k) {
    if (k === 'ice') { f.iceMesh.visible = false; this.parts.burst(f.x, 0.6, f.z, 12, { speed: 3, size: 0.1, color: 0xbff2ff, life: 0.5 }); this.sfx('clink', 0.4); }
  }

  /* ---------- AI ---------- */
  edgeDir(x, z) {
    // direction to the nearest drop and its distance
    let best = 9, bx = 0, bz = 0;
    for (const [c, s] of DIRS12) {
      for (let d = 0.5; d < best; d += 0.5) if (!this.arena.solid(x + c * d, z + s * d)) { best = d; bx = c; bz = s; break; }
    }
    return { x: bx, z: bz, d: best };
  }
  think(f, dt) {
    const ai = f.ai, d = ai.diff, A = this.arena;
    const inp = f.input;
    if (!this.active || this.over || f.falling) { inp.x = inp.z = 0; return; }
    ai.thinkT -= dt;
    if (ai.thinkT <= 0) {
      ai.thinkT = (0.55 - 0.35 * d) * rand(0.7, 1.3);
      // choose a target
      let best = null, bs = -1e9;
      const onPlayer = this.fighters.filter(o => !o.isPlayer && o.alive && o.ai.target && o.ai.target.isPlayer).length;
      for (const o of this.fighters) {
        if (o === f || !o.alive || o.falling) continue;
        const dist = Math.hypot(o.x - f.x, o.z - f.z);
        const ed = this.edgeDir(o.x, o.z).d;
        let s = -dist * 0.55 + (3 - Math.min(3, ed)) * (0.4 + d * 0.8) + o.steam * 0.008 + rand(0, 1.4);
        if (o.isPlayer && !this.attract) s += (0.3 + d * 0.9) - onPlayer * 0.7;
        if (o === ai.target) s += 0.8;
        if (s > bs) { bs = s; best = o; }
      }
      ai.target = best;
      ai.tEdge = best ? this.edgeDir(best.x, best.z) : null;
      ai.myEdge = this.edgeDir(f.x, f.z);
      ai.err = (1 - d) * rand(-0.5, 0.5);
      ai.goPick = null;
      if (this.pickups.length && Math.random() < 0.4 + d * 0.4) {
        let bp = null, bd = 6;
        for (const p of this.pickups) { const pd = Math.hypot(p.x - f.x, p.z - f.z); if (pd < bd) { bd = pd; bp = p; } }
        ai.goPick = bp;
      }
    }
    // pacing: alternate between stalking (circling at range) and attacking
    ai.modeT = (ai.modeT ?? rand(0.5, 2)) - dt;
    if (ai.modeT <= 0) {
      ai.attack = !ai.attack;
      ai.modeT = ai.attack ? rand(1.4, 2.8) * (0.6 + d) : rand(1.2, 3.2) * (1.35 - d);
      ai.circle = Math.random() < 0.5 ? 1 : -1;
    }
    const aggressive = ai.attack || this.overtime || this.attract && Math.random() < 0.002;
    let dx = 0, dz = 0;
    const t = ai.target;
    let tdx = 0, tdz = 0, tdist = 99;
    let gx = null, gz = null, gw = 1;
    if (ai.goPick && this.pickups.includes(ai.goPick)) {
      gx = ai.goPick.x; gz = ai.goPick.z; gw = 1.2;
    } else if (t && t.alive && !t.falling) {
      tdx = t.x - f.x; tdz = t.z - f.z; tdist = Math.hypot(tdx, tdz) || 1; tdx /= tdist; tdz /= tdist;
      if (aggressive) {
        gx = t.x; gz = t.z;
        const te = ai.tEdge;
        if (te && tdist > 2.2 && d > 0.25) { gx -= te.x * 1.6; gz -= te.z * 1.6; } // get behind them, relative to their nearest edge
      } else {
        // hover around them at range, drifting sideways
        const R = 3.2;
        const ox = -tdx, oz = -tdz, cs = Math.cos(0.5 * ai.circle), sn = Math.sin(0.5 * ai.circle);
        gx = t.x + (ox * cs - oz * sn) * R; gz = t.z + (ox * sn + oz * cs) * R;
        gw = Math.min(1, Math.abs(tdist - R) * 0.8 + 0.25);
      }
    } else {
      ai.wander += rand(-1, 1) * dt; dx += Math.cos(ai.wander) * 0.5 - f.x * 0.05; dz += Math.sin(ai.wander) * 0.5 - f.z * 0.05;
    }
    if (gx !== null) {
      let ax = gx - f.x, az = gz - f.z; const al = Math.hypot(ax, az) || 1; ax /= al; az /= al;
      const c = Math.cos(ai.err), s = Math.sin(ai.err);
      let wx = ax * c - az * s, wz = ax * s + az * c;
      // path check: if the straight line crosses a gap, swing to the side that stays on solid ground
      const reach = Math.min(al, 3.2);
      const clear = (cx, cz) => { for (let k = 1; k <= 4; k++) if (!A.solid(f.x + cx * reach * k / 4, f.z + cz * reach * k / 4)) return false; return true; };
      if (!clear(wx, wz)) {
        for (const ang of [0.5, -0.5, 1.0, -1.0, 1.5, -1.5, 2.1, -2.1]) {
          const a2 = ang * (ai.circle || 1), c2 = Math.cos(a2), s2 = Math.sin(a2);
          const rx = wx * c2 - wz * s2, rz = wx * s2 + wz * c2;
          if (clear(rx, rz)) { wx = rx; wz = rz; break; }
        }
      }
      dx += wx * gw; dz += wz * gw;
    }
    // edge avoidance by probing
    const sp = Math.hypot(f.vx, f.vz);
    const caution = 0.8 + d * 0.9;
    const look = 0.8 + sp * 0.12;
    for (const [c, s] of DIRS) {
      if (!A.solid(f.x + c * look, f.z + s * look)) { dx -= c * 1.6 * caution; dz -= s * 1.6 * caution; }
      else if (!A.solid(f.x + c * look * 2, f.z + s * look * 2)) { dx -= c * 0.6 * caution; dz -= s * 0.6 * caution; }
    }
    // braking if momentum carries us off
    const sv = A.surfaceVel(f.x, f.z, this.tmp2);
    const px = f.x + (f.vx + sv.x) * 0.4, pz = f.z + (f.vz + sv.z) * 0.4;
    const danger = sp > 1 && !A.solid(px, pz);
    if (danger) { dx -= f.vx / sp * 2.5 * caution; dz -= f.vz / sp * 2.5 * caution; }
    const dv = A.danger(f.x, f.z, this.tmp);
    dx += dv.x * (0.5 + d * 0.7); dz += dv.z * (0.5 + d * 0.7);
    // dodge incoming dashers (higher difficulty)
    if (d > 0.45) {
      for (const o of this.fighters) {
        if (o === f || !o.alive || o.dashT <= 0) continue;
        const ox = f.x - o.x, oz = f.z - o.z, od = Math.hypot(ox, oz);
        if (od < 3 && (o.vx * ox + o.vz * oz) / (od * (Math.hypot(o.vx, o.vz) || 1)) > 0.8 && Math.random() < d * 0.7) { dx += -oz / od * 2; dz += ox / od * 2; }
      }
    }
    const l = Math.hypot(dx, dz);
    if (l > 0.01) { inp.x = dx / Math.max(1, l); inp.z = dz / Math.max(1, l); if (l < 1) { inp.x = dx / l * Math.min(1, l * 2); inp.z = dz / l * Math.min(1, l * 2); } }
    else { inp.x = inp.z = 0; }
    // dash decisions
    if (f.cdT <= 0 && f.stunT <= 0) {
      if (danger && d > 0.35 && Math.random() < d * 0.8) {
        // recovery dash toward the safest landing spot
        let bx = 0, bz = 0, bs = 0;
        for (const [c, s] of DIRS12) {
          if (!A.solid(f.x + c * 1.2, f.z + s * 1.2) || !A.solid(f.x + c * 2.4, f.z + s * 2.4)) continue;
          const sc = A.edgeDist(f.x + c * 2.4, f.z + s * 2.4, 2.5) - (c * f.vx + s * f.vz < 0 ? 0 : 0.1);
          if (sc > bs) { bs = sc; bx = c; bz = s; }
        }
        if (bs > 0.6) { inp.x = bx; inp.z = bz; inp.dash = true; }
      } else if (t && tdist < 1.7 + d * 1.0 && tdist > 0.6 && (aggressive || tdist < 1.3)) {
        const fx = inp.x, fz = inp.z, fl = Math.hypot(fx, fz) || 1;
        const align = (fx * tdx + fz * tdz) / fl;
        if (align > 0.9 - d * 0.15 && Math.random() < (0.12 + d * 0.6) * dt * 6) {
          // don't dash into the void if we'd overshoot
          const ex = f.x + tdx * tdist * 0.8, ez = f.z + tdz * tdist * 0.8;
          if (A.solid(ex, ez) || d < 0.3) {
            const c = Math.cos(ai.err * 0.4), s = Math.sin(ai.err * 0.4);
            inp.x = tdx * c - tdz * s; inp.z = tdx * s + tdz * c; inp.dash = true;
          }
        }
      }
    }
  }

  /* ---------- visuals ---------- */
  syncModels(dt) {
    for (const f of this.fighters) {
      const m = f.model, root = m.root;
      if (!f.alive) {
        if (f.splashed) {
          // sink
          root.position.y -= dt * 2; root.visible = root.position.y > -4.5;
        }
        continue;
      }
      // size from yeast
      const targetScale = f.baseScale * (f.pw.yeast > 0 ? 1.45 : 1);
      const cs = root.scale.x + (targetScale - root.scale.x) * Math.min(1, dt * 8);
      root.scale.setScalar(cs);
      f.r = f.r0 * cs / f.baseScale;
      root.position.set(f.x, f.y, f.z);
      // spring squash
      f.sqv += (-f.sq * 140 - f.sqv * 9) * dt; f.sq += f.sqv * dt;
      f.sq = clamp(f.sq, -0.45, 0.45);
      const moving = Math.hypot(f.vx, f.vz);
      const bob = f.grounded && moving > 0.5 && f.dashT <= 0 ? Math.abs(Math.sin(this.time * 14 + f.slot)) * 0.06 : 0;
      const s = f.sq;
      m.body.scale.set(1 - s * 0.5, 1 + s + bob * 0.5, 1 - s * 0.5);
      m.body.position.y = bob * 0.6;
      // facing & tilt
      root.rotation.y = f.yaw;
      let tiltX = 0, tiltZ = 0;
      if (f.dashT > 0) tiltX = 0.35;
      else if (moving > 0.5 && f.grounded) tiltX = Math.min(0.18, moving * 0.03);
      if (f.edgeWob) { tiltZ = Math.sin(this.time * 22) * 0.25; tiltX += 0.2; }
      if (f.falling) { m.body.rotation.x += f.spin * dt; m.body.rotation.z += f.spin * 0.6 * dt; }
      else {
        m.body.rotation.x += (tiltX - m.body.rotation.x) * Math.min(1, dt * 12);
        m.body.rotation.z += (tiltZ - m.body.rotation.z) * Math.min(1, dt * 12);
      }
      // face
      f.blinkT -= dt;
      let mode = 'idle';
      if (f.falling || f.edgeWob) mode = 'shock';
      else if (f.stunT > 0.05) mode = 'hurt';
      else if (f.dashT > 0 || f.fire) mode = 'dash';
      else if (f.happy || (this.over && f.place === 1)) mode = 'happy';
      m.setFace(mode);
      if (mode === 'idle') { const bl = f.blinkT < 0.1 ? 0.15 : 1; m.eyes.forEach(e => e.scale.y = bl); if (f.blinkT < 0) f.blinkT = rand(2, 5); }
      // ring
      m.ring.visible = !f.falling;
      m.ring.material.opacity = f.isPlayer ? 0.95 : 0.6;
      if (f.arrow) { f.arrow.position.y = 1.6 + Math.sin(this.time * 5) * 0.1; f.arrow.visible = !this.attract; }
      const spin = m.hat && m.hat.getObjectByName('spin'); if (spin) spin.rotation.y += dt * (8 + moving * 4);
      // power visuals
      if (f.pw.ice > 0) f.iceMesh.rotation.y = -f.yaw;
      if (f.fire || f.pw.chili > 0) { if (Math.random() < dt * (f.fire ? 50 : 8)) this.parts.spawn(f.x + rand(-0.3, 0.3), 0.5 + f.y + rand(0, 0.5), f.z + rand(-0.3, 0.3), { speed: 0.6, up: 1.5, size: 0.09, color: 0xffd23a, color2: 0xff2a1a, life: 0.5, gravity: -3 }); }
      if (f.pw.wasabi > 0 && Math.random() < dt * 12) this.parts.spawn(f.x, 0.3, f.z, { speed: 0.4, up: 0.6, size: 0.07, color: 0x9be36a, life: 0.5, gravity: -1 });
      if (this.over && f.place === 1) { f.happy = 1; if (Math.random() < dt * 3) f.vy = 5.5, f.y = 0.01; }
      if (f.steam > 100 && Math.random() < dt * (f.steam / 40)) this.parts.spawn(f.x + rand(-0.2, 0.2), 1 + f.y, f.z + rand(-0.2, 0.2), { speed: 0.3, up: 1.4, size: 0.12, color: 0xffffff, life: 0.8, gravity: -2, grow: 1.2 });
    }
  }
}
