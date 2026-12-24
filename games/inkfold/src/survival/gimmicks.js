// Playthings of the island. Each one answers to a single, simple action: step on it, hit it, push it, jump at it.
import * as THREE from 'three';
import { Thing, addKinds, makeThing } from '../world/things.js';
import { Actor } from '../actors/actor.js';
import { D, F } from '../gfx/fx.js';
import { rollItem } from '../data/items.js';
import { t } from '../core/i18n.js';
import { TAU, clamp, damp, easeOutBack, lerp } from '../core/math.js';

const R = Math.random, ri = (a, b) => a + Math.floor(R() * (b - a + 1)), hyp = Math.hypot;
const LAD = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21]; // a row of successes climbs a pentatonic scale
export const ting = (g, i, v = 0.9) => g.audio?.sfx('ting', v, 0, 2 ** (LAD[Math.min(9, i)] / 12));
export const shout = (g, txt, o, dy = 1.8, color = 0xfff0a0, size = 24) => g.over.pop(t(txt), o.x, (o.dy ?? o.y) + dy, o.z, { color, size, split: false, life: 1.3, big: 0.6, dx: 0 });
const PARTY = [0xe6c06a, 0xc4664f, 0x6a97bd, 0x8aa85e, 0xf6ead0, 0x9c88b8];
export const confetti = (g, x, y, z, n = 22, cols = PARTY, k = 1) => g.parts.burst(n, { x, y, z, life: 1.2, grav: 8, drag: 1.4 }, (q, i) => { const a = R() * TAU, v = (2 + R() * 5) * k; q.vx = Math.cos(a) * v; q.vz = Math.sin(a) * v; q.vy = (4 + R() * 5) * k; q.f = i & 1 ? F.scrap : F.scrapT; q.vr = (R() - 0.5) * 16; q.color = cols[i % cols.length]; q.size = 0.2 + R() * 0.22; q.floor = y - 2; });
// An arrow or an orb of the player's side passing within r of a point.
export const shotAt = (g, x, y, z, r, up = 2.6) => g.combat.shots.find((s) => !s.gone && s.team === 'hero' && hyp(s.x - x, s.z - z) < r + s.r && Math.abs(s.y - y) < up);
// What the rock of each region holds.
const LODE = [['copper', 'coal'], ['copper', 'iron'], ['iron', 'coal'], ['silver', 'iron'], ['ink', 'silver'], ['ink', 'crystal']];
export const lode = (I, x, z) => LODE[I.W.biome(x / 2, z / 2)][R() < 0.65 ? 0 : 1];

// Something to play with: explains itself once, and is gone for today when it has been used.
export class Toy extends Thing {
  near(r) { const h = this.g.hero; return hyp(h.x - this.x, h.z - this.z) < r; }
  tip(id, r = 8) { const u = this.g.ui; if (!this.tipped && !this.g.locked && !u.hintNow && !u.hintQ.length && this.near(r)) { this.tipped = true; this.g.hint(id); } }
  spent() { const T = this.g.isle?.sv.treat; if (T && this.tk) T.k[this.tk] = 1; }
  shade(r, a = 0.45) { this.g.decals.put(D.shadow, this.x, this.y, this.z, 0, r, r * 0.8, 0, 0x1c1230, a); }
}

// A fat mushroom with a springy stalk: whoever steps on it is thrown into the air.
class Bounce extends Thing {
  constructor(g, o) { super(g, o); this.v ||= 17; this.R = o.R || 1.15; this.m = this.add('bouncer', { s: o.s || 1 }); this.q = 0; this.qv = 0; this.hot = new Map(); this.lum = [0.7, 0.45, 0.25, 5]; }
  throws(a) { const g = this.g; a.vair = this.v; a.air = Math.max(a.air, 0.05); a.leapt = true; a.glide = false; this.qv = -9; this.hot.set(a, 0.5); g.sfx('boing', this, a === g.hero ? 1 : 0.4); g.combat.ring(this.x, this.y + 0.1, this.z, 2.2, 0xffe08a, 0.35); g.combat.dust(this.x, this.y, this.z, 6, 1); for (let i = 0; i < 9; i++) { const q = (i / 9) * TAU; g.parts.add({ x: this.x + Math.cos(q) * 0.6, y: this.y + 1, z: this.z + Math.sin(q) * 0.6, vx: Math.cos(q) * 2.4, vz: Math.sin(q) * 2.4, vy: 4 + R() * 3, grav: 9, life: 0.7, size: 0.34, size1: 0.1, f: F.star, color: i & 1 ? 0xffe08a : 0xfffaf0, add: 0.6, vr: 5 }); } if (a === g.hero) { g.track('bounce'); g.haptic?.(20); } }
  on(a) { return !(this.hot.get(a) > 0) && a.vair <= 0 && a.air < 0.7 && Math.abs(a.gy - this.y) < 0.6 && Math.hypot(a.x - this.x, a.z - this.z) < this.R; }
  update(dt) {
    super.update(dt); const g = this.g; this.qv += (-this.q * 190 - this.qv * 7) * dt; this.q = clamp(this.q + this.qv * dt, -0.6, 0.6); for (const [a, v] of this.hot) { if (v <= dt) this.hot.delete(a); else this.hot.set(a, v - dt); }
    // Companions only bounce while they are on their way, so that nobody hops there for ever.
    for (const a of g.friends()) if (this.on(a) && (a === g.hero || Math.hypot(a.vx, a.vz) > 1)) { if (a.act && a.state !== 'dodge' && a !== g.hero) continue; this.throws(a); }
    // A foe that blunders onto it lands hard.
    for (const e of g.enemies) if (!e.dead && !e.boss && !e.fly && e.r < 1 && this.on(e)) { this.throws(e); this.hot.set(e, 5); }
    if (R() < dt * 2.2) g.parts.add({ x: this.x + (R() - 0.5) * 1.4, y: this.y + 1.1, z: this.z + (R() - 0.5) * 0.9, vy: 1.7, life: 0.9, size: 0.26, size1: 0.06, f: F.spark6, color: 0xffe9a8, add: 1, vr: 2 });
  }
  draw() { this.place(); const k = 1 + this.q + Math.sin(this.t * 2.6) * 0.03, w = 1 - this.q * 0.45; this.m.scale.y *= k; this.m.scale.x *= w; this.m.scale.z *= w; this.g.decals.put(D.shadow, this.x, this.y, this.z, 0, 1.1, 0.8, 0, 0x1c1230, 0.45); }
}

/* ---------- the glinting rock: hit it as often as you can before the circle closes. It hops away when it hurts ---------- */
class CoinRock extends Toy {
  constructor(g, o) { super(g, o); this.breakable = true; this.rad = 1; this.m = this.add('coin_rock'); this.solid('coin_rock', 1, { r: 0.98, h: 1.4, onShot: () => this.hit() }); this.n = 0; this.left = 0; this.cd = 0; this.sq = 0; this.lum = [0.8, 0.6, 0.2, 4.5]; }
  hit() {
    const g = this.g, I = g.isle; if (this.over || this.cd > 0 || this.leap) return; this.cd = 0.15; if (!this.n) { this.left = this.len = 6.4; this.grab = g.hero.def.ranged ? 10 : 5; this.spent(); } const i = this.n++; if (this.n === 3 || this.n === 6) this.flee(); this.fl = 0.06; this.sq = 0.26; ting(g, i); g.sfx('mine', this, 0.6); g.stop(0.03); g.haptic?.(12); g.e.addKick(0, -1, 0.07); g.coins(this.x, this.dy + 1.3, this.z, Math.round((2 + i * 1.2) * (1 + I.sv.day * 0.22)));
    g.combat.spark(this.x, this.dy + 1, this.z, 0xffe08a, 9); g.parts.burst(7, { x: this.x, y: this.dy + 0.9, z: this.z, life: 0.7, grav: 15 }, (q) => { const a = R() * TAU; q.vx = Math.cos(a) * 3.6; q.vz = Math.sin(a) * 3.6; q.vy = 3 + R() * 4; q.f = F.cube; q.vr = 9; q.color = 0x8d93ad; q.size = 0.14 + R() * 0.16; q.floor = this.y; });
    if (this.n >= 8) { this.over = 0.4; g.sfx('rare', this); shout(g, ['남김없이 캤다!', 'EVERY LAST COIN!'], this, 2.4, 0xffd23a, 28); confetti(g, this.x, this.dy + 1.4, this.z, 26); I.pop(lode(I, this.x, this.z), ri(3, 5), this.x, this.y, this.z); g.drop(this.x, this.z + 1.4, { gem: 2, from: this }); g.track('coinrock'); }
  }
  update(dt) {
    super.update(dt); const g = this.g; this.cd -= dt; this.sq = damp(this.sq, 0, 9, dt); if (this.leap) this.hopping(dt); if (this.over) { this.over -= dt; if (this.over <= 0) this.crumble(); return; } if (!this.n) { this.tip('coinrock'); if (R() < dt * 5) { const a = R() * TAU; g.parts.add({ x: this.x + Math.cos(a) * 0.9, y: this.dy + 0.4 + R() * 1.1, z: this.z + Math.sin(a) * 0.8 + 0.2, life: 0.5, size: 0.5, size1: 0.1, f: F.spark6, color: 0xffe9a0, add: 1, vr: 3 }); } return; }
    const o = Math.ceil(this.left); this.left -= dt; if (Math.ceil(this.left) !== o && this.left < 3) g.sfx('tick', this, 0.6); if (this.left <= 0) { this.over = 0.05; if (this.near(12)) shout(g, [`${this.n}번 캤다!`, `${this.n} HITS!`], this, 2.4, 0xffe9a0, 22); }
  }
  flee() { const g = this.g, h = g.hero, L = g.level, a0 = Math.atan2(this.x - h.x, this.z - h.z); for (let i = 0; i < 24; i++) { const a = a0 + (R() - 0.5) * (1.2 + i * 0.24), d = 3 + R() * 1.3, x = this.x + Math.sin(a) * d, z = this.z + Math.cos(a) * d; if (!L.dryAt(x, z, 1) || Math.abs(L.height(x, z) - this.y) > 0.3) continue; this.leap = { x0: this.x, z0: this.z, x, z, u: 0 }; this.c.off = true; g.sfx('boing', this, 0.8); g.sfx('yip', this, 0.5); g.combat.dust(this.x, this.y, this.z, 5, 1.1); return; } }
  hopping(dt) { const q = this.leap; q.u = Math.min(1, q.u + dt / 0.4); this.x = lerp(q.x0, q.x, q.u); this.z = lerp(q.z0, q.z, q.u); this.lift = Math.sin(q.u * Math.PI) * 1.7; if (q.u < 1) return; this.leap = null; this.lift = 0; this.sq = 0.36; this.c.x = this.x; this.c.z = this.z; this.c.off = false; this.g.sfx('thud', this, 0.7); this.g.combat.dust(this.x, this.y, this.z, 6, 1.2); }
  crumble() { const g = this.g; g.sfx('crumble', this); g.combat.dust(this.x, this.dy, this.z, 10, 1.4, 0xd8d2dc); g.isle.pop('stone', ri(3, 5), this.x, this.y, this.z); this.remove(); }
  draw(dt, sc) { this.place(); const m = this.m, q = this.sq, sh = this.over ? Math.sin(this.t * 60) * 0.05 : 0; m.scale.set(1 + q * 0.5, 1 - q, 1 + q * 0.5); m.position.x += sh; this.shade(1.2); if (this.n && !this.over) { const k = clamp(this.left / this.len), r = 1.5 + k * 1.3; this.g.decals.put(D.circle, this.x, this.y, this.z, 0, r, r, 0, k < 0.35 ? 0xff7a3a : 0xffd23a, 0.9); this.label(`${this.n} / 8`, sc, 2.5, 0xffe08a, 21); } }
}

/* ---------- a nest in a tree: honey, and somebody who minds ---------- */
class Hive extends Toy {
  constructor(g, o) { super(g, o); this.breakable = true; this.rad = 0.9; this.m = this.add('hive', { y: o.hy }); this.hy = o.hy; this.v = 0; if (o.now) this.drop(); }
  hit() { this.drop(); }
  onBoom(x, z, r) { if (hyp(x - this.x, z - this.z) < r + 1.5) this.drop(); }
  drop() { if (this.down) return; this.down = true; this.breakable = false; this.v = -1; this.spent(); this.g.sfx('rustle', this); this.g.sfx('buzz', this); }
  update(dt) {
    super.update(dt); const g = this.g, y = this.y + this.hy; if (!this.down) { this.tip('bees', 7); if (this.node?.off || shotAt(g, this.x, y + 0.6, this.z, 0.6, 2.2)) this.drop(); else if (this.near(20) && R() < dt * 0.35) g.sfx('buzz', this, 0.35); return; }
    this.v -= 30 * dt; this.hy += this.v * dt; if (this.hy > 0.1) return; g.sfx('splat', this); g.sfx('crate', this, 0.6); g.e.addShake(0.15); g.combat.dust(this.x, this.y, this.z, 6, 1, 0xf7d68a); g.parts.burst(16, { x: this.x, y: this.y + 0.5, z: this.z, life: 0.9, grav: 14 }, (q, i) => { const a = R() * TAU, v = 2 + R() * 4; q.vx = Math.cos(a) * v; q.vz = Math.sin(a) * v; q.vy = 3 + R() * 4; q.f = i % 3 ? F.scrap : F.drop; q.vr = 8; q.color = i % 3 ? 0xf7d68a : 0xf5a52a; q.size = 0.24 + R() * 0.24; q.floor = this.y; });
    g.isle.pop('honey', ri(2, 3), this.x, this.y, this.z); g.things.push(makeThing(g, { type: 'bees', x: this.x, z: this.z, ck: this.ck })); g.track('hive'); this.remove();
  }
  draw() { if (this.gone) return; this.m.off[1] = this.hy; this.place(); const m = this.m; m.rotation.z = this.down ? this.t * 5 : Math.sin(this.t * 1.5) * 0.08; if (!this.down) for (let i = 0; i < 3; i++) { const a = this.t * (2.4 + i) + i * 2, y = this.y + this.hy + 0.6 + Math.sin(this.t * 3 + i) * 0.4; bee(this.g, this.x + Math.cos(a) * 0.95, y, this.z + Math.sin(a) * 0.8, a); } this.shade(0.5, 0.3); }
}
const bee = (g, x, y, z, a) => { g.parts.put(x, y + 0.09, z, 0.17, F.petal, 0xffffff, 0.75, a * 7); g.parts.put(x, y, z, 0.17, F.disc, 0xffc02a, 1); g.parts.put(x, y, z, 0.075, F.disc, 0x3a2418, 1); };
class Bees extends Toy {
  constructor(g, o) { super(g, o); this.q = 0; this.n = 0; this.cd = 0; this.vx = this.vz = 0; this.buz = 0; this.hot = new Map(); this.b = Array.from({ length: 17 }, () => ({ a: R() * TAU, r: 0.3 + R() * 0.75, h: 0.5 + R() * 1.2, w: (3 + R() * 6) * (R() < 0.5 ? 1 : -1), p: R() * 9 })); g.toast(['벌 떼입니다! 물에 뛰어들거나 달아나세요.', 'Bees! Jump into water, or run.'], 'boot'); }
  // They lose interest, are lost in the water, or fall asleep in the smoke of a fire.
  quit(k) {
    const g = this.g, I = g.isle, h = g.hero; if (this.end) return; this.end = 0.01; if (k === 'gone') return; const xp = 6 + I.sv.day * 2; if (k === 'water') shout(g, ['벌들이 포기했다!', 'THE BEES GAVE UP!'], h, 2.6, 0x9fe0ff); else if (k === 'smoke') { shout(g, ['연기에 벌들이 잠들었다!', 'THE SMOKE CALMED THEM!'], h, 2.6, 0xffe08a); I.pop('honey', 1, this.x, this.y, this.z); } else if (!this.n) { shout(g, ['한 번도 안 쏘였다!', 'NOT A SINGLE STING!'], h, 2.6, 0xffe08a); I.pop('honey', 1, this.x, this.y, this.z); } else return; g.sfx('perfect', null, 0.6); g.gainXp(xp); g.track('bees');
  }
  update(dt) {
    super.update(dt); const g = this.g, h = g.hero; this.q += dt; if (this.end) { this.end += dt; if (this.end > 1.3) this.remove(); return; } this.buz -= dt; if (this.buz < 0) { this.buz = 0.5; g.sfx('buzz', this, 0.8); } this.y = damp(this.y, g.level.height(this.x, this.z), 6, dt); if (this.q < 0.8) return;
    if (h.state === 'dead' || g.locked) { this.quit('gone'); return; } if (this.q > 8.5) { this.quit('tired'); return; } if (h.wet && h.air < 0.4) { this.quit('water'); return; } for (const o of g.things) if ((o.fx === 'fire' || o.b?.k === 'fire') && !o.gone && hyp(o.x - this.x, o.z - this.z) < 4.5) { this.quit('smoke'); return; }
    const dx = h.x - this.x, dz = h.z - this.z, d = hyp(dx, dz) || 1, sp = h.def.speed * (this.q < 2 ? 0.8 : 1.03), k = 1 - Math.exp(-3.4 * dt); this.vx += ((dx / d) * sp - this.vx) * k; this.vz += ((dz / d) * sp - this.vz) * k; if (d > 0.3) { this.x += this.vx * dt; this.z += this.vz * dt; } this.cd -= dt; if (d < 1 && Math.abs(h.dy - this.y) < 2.4 && this.cd <= 0) { this.cd = 0.7; if (h.hurt(null, { pct: 0.03, multi: 1, kb: 0 })) { this.n++; g.sfx('sting', this); } }
    // Whoever else gets in the way is stung as well.
    for (const e of g.enemies) { if (e.dead || e.untouchable || e.asleep || hyp(e.x - this.x, e.z - this.z) > 1.4 + e.r) continue; const w = this.hot.get(e) || 0; if (g.S.time < w) continue; this.hot.set(e, g.S.time + 0.45); g.combat.hit(h, e, { m: 0.3, kb: 1, multi: 1, sub: 1 }); g.sfx('sting', e, 0.6); }
  }
  draw() { const e = this.end || 0, up = this.q < 0.8 ? this.q / 0.8 : 1; for (const b of this.b) { const a = b.a + this.t * b.w, r = b.r * (0.4 + 0.6 * up) * (1 + e * 3); bee(this.g, this.x + Math.cos(a) * r, this.y + b.h * up + Math.sin(this.t * 5 + b.p) * 0.2 + e * e * 7, this.z + Math.sin(a) * r * 0.8, a); } if (!e) this.shade(0.9, 0.3); }
}

/* ---------- a present under a balloon: jump at it, or shoot it down ---------- */
const AIR = [0xe4c993, 0x9ab6cf, 0xa5c284, 0xcf917f, 0xb6a8d0]; // the cloths of tools/made/toys.mjs, a little lighter
class Gift extends Toy {
  constructor(g, o) { super(g, o); this.y = Math.max(this.y, -0.55); this.ba = this.add('balloon_' + o.k); this.bx = this.add('present_' + o.k, { s: 0.92 }); this.hb = 2.6; this.v = 0; this.q = 0; g.sfx('chimes', this); }
  pop_() { const g = this.g, y = this.y + this.hb + 2.6; if (this.fell) return; this.fell = true; g.unmesh(this.ba); this.parts.shift(); this.v = 1.5; g.sfx('burst', this); g.haptic?.(14); g.stop(0.04); confetti(g, this.x, y, this.z, 20, [AIR[this.k], 0xfffaf0]); g.parts.add({ x: this.x, y, z: this.z, life: 0.25, size: 0.8, size1: 3, f: F.ring, color: AIR[this.k], add: 1 }); g.track('gift'); }
  onBoom(x, z, r) { if (hyp(x - this.x, z - this.z) < r + 1.5) this.pop_(); }
  update(dt) {
    super.update(dt); const g = this.g, gy = Math.max(g.level.height(this.x, this.z), -0.55); this.y = this.fell ? (this.y > gy ? gy : this.y) : damp(this.y, gy, 1.6, dt);
    if (!this.fell) {
      this.q += dt; this.x += (this.wx + Math.sin(this.t * 0.7) * 0.25) * dt; this.z += (this.wz + Math.cos(this.t * 0.6) * 0.25) * dt; this.tip('gift', 13); if (this.near(16) && (this.ch = (this.ch || 0) - dt) < 0) { this.ch = 5; g.sfx('chimes', this, 0.6); } if (this.q > 25 && !this.near(38) || this.q > 80) { this.remove(); return; }
      const lo = this.y + this.hb; for (const a of g.friends()) if (a.air > 0.3 && hyp(a.x - this.x, a.z - this.z) < 1.45 && a.y + a.h > lo - 0.25 && a.y < lo + 3.6) { this.pop_(); break; } if (!this.fell && shotAt(g, this.x, lo + 1.2, this.z, 1.1, 3.4)) this.pop_(); return;
    }
    if (this.hb > 0) { this.v -= 24 * dt; this.hb += this.v * dt; if (this.hb <= 0) { this.hb = 0; if (Math.abs(this.v) > 3) { this.v *= -0.32; this.hb = 0.01; g.sfx(gy < -0.4 ? 'splash' : 'thud', this, 0.7); g.combat.dust(this.x, this.y, this.z, 4); } else this.wait = 0.32; } } else if ((this.wait -= dt) <= 0) this.open_();
  }
  open_() {
    const g = this.g, I = g.isle, { x, y, z } = this, day = I.sv.day, k = this.k; this.remove(); g.sfx('chest', this); confetti(g, x, y + 0.7, z, 30, PARTY, 0.9); g.combat.ring(x, y, z, 2.6, AIR[k], 0.5); g.light(x, y + 1.5, z, 6, AIR[k], 0.5);
    if (k === 0) g.coins(x, y + 0.7, z, Math.round((26 + day * 10) * (0.8 + R() * 0.5))); else if (k === 1) { const l = [['wood', 7, 11], ['stone', 6, 9], ['fiber', 5, 8], ['paper', 5, 8], ['coal', 3, 5]]; for (let i = 0; i < 2; i++) { const [id, a, b] = l.splice(ri(0, l.length - 1), 1)[0]; I.pop(id, ri(a, b), x, y, z); } I.pop(lode(I, x, z), ri(2, 4), x, y, z); }
    else if (k === 2) { const l = ['bread', 'steak', 'soup', 'pie', 'stew', 'honey', 'porridge']; for (let i = 0; i < 2; i++) I.pop(l.splice(ri(0, l.length - 1), 1)[0], ri(1, 2), x, y, z); } else if (k === 3) g.drop(x, z, { item: rollItem(I.wildLv(x, z), { luck: 0.9 + I.st().luck, cls: g.classes() }), from: this }); else if (R() < 0.5) I.offer(2, { luck: 0.3 }, 0.7); else g.drop(x, z, { gem: 4, from: this });
  }
  draw(dt, sc) { if (this.gone) return; const g = this.g, w = Math.sin(this.t * 1.7) * 0.1; this.bx.off[1] = this.hb; if (!this.fell) { this.ba.off[1] = this.hb + 2.62; this.ba.off[0] = w * 1.6; } this.place(); this.bx.rotation.z = this.fell ? 0 : w * 0.8; if (this.wait > 0) { const q = Math.sin(this.t * 50) * 0.06; this.bx.rotation.z = q; } this.shade(0.7, 0.4); if (!this.fell) { const p = 1.15 + Math.sin(this.t * 4) * 0.08; g.decals.put(D.ring, this.x, this.y, this.z, 0, p, p, 0, AIR[this.k], 0.85); void sc; } }
}

/* ---------- balls of straw and snow: push them, they grow; hit them, they fly ---------- */
const QA = new THREE.Quaternion(), QB = new THREE.Quaternion(), AX = new THREE.Vector3(), UP = new THREE.Vector3(0, 1, 0);
// Turns q the way something round of radius r turns when it rolls by (dx, dz).
const rollBy = (q, dx, dz, r) => { const l = hyp(dx, dz); if (l < 1e-5) return; AX.set(dz / l, 0, -dx / l); q.premultiply(QA.setFromAxisAngle(AX, l / r)); };
class Ball extends Toy {
  constructor(g, o) {
    super(g, o); this.R = o.R || 0.62; this.m = this.add(o.snow ? 'snow_ball' : 'paper_ball'); const a = (this.a = new Actor(g, null, { x: this.x, z: this.z, r: this.R })); g.level.settle(a); a.gy = this.y; this.vx = this.vz = 0; this.go = 0; this.n = 0; this.rolled = 0; this.breakable = true; this.rad = this.R; this.q = new THREE.Quaternion().setFromAxisAngle(AX.set(R() - 0.5, R(), R() - 0.5).normalize(), R() * 6); this.hot = new Map(); this.c = g.level.addDyn({ x: this.x, z: this.z, r: this.R, y: this.y, h: 1.2, own: a, onShot: (s) => this.launch(s.vx, s.vz, 7) });
  }
  hit(src) { const h = src || this.g.hero; this.launch(this.x - h.x, this.z - h.z, 13.5 - this.R * 2.6); }
  onBoom(x, z, r) { if (hyp(x - this.x, z - this.z) < r + this.R) this.launch(this.x - x, this.z - z, 15); }
  launch(dx, dz, v) { const g = this.g, l = hyp(dx, dz) || 1; if (g.S.time < (this.cd || 0)) return; this.cd = g.S.time + 0.18; this.vx = (dx / l) * v; this.vz = (dz / l) * v; this.go = 2.4; this.n = 0; this.hot.clear(); g.sfx('bowl', this); g.sfx('roll', this); g.stop(0.03); g.combat.dust(this.x, this.y, this.z, 6, 1); }
  update(dt) {
    super.update(dt); const g = this.g, a = this.a, L = g.level; if (!L.map.loaded(a.x, a.z)) return; if (!this.moved) this.tip('ball', 6.5); this.go = Math.max(0, this.go - dt);
    for (const p of g.friends()) { const dx = a.x - p.x, dz = a.z - p.z, d = hyp(dx, dz) || 0.01; if (d > this.R + p.r + 0.16 || Math.abs(p.gy + p.air - a.gy) > 1.1) continue; const v = (p.vx * dx + p.vz * dz) / d, w = (this.vx * dx + this.vz * dz) / d; if (v > 1 && w < v * 1.05) { this.vx += (dx / d) * (v * 1.05 - w); this.vz += (dz / d) * (v * 1.05 - w); } }
    let sp = hyp(this.vx, this.vz); if (sp < 0.12) { this.vx = this.vz = 0; sp = 0; } const k = Math.exp(-(this.go > 0 ? 0.32 : 1.7) * dt); this.vx *= k; this.vz *= k; if (!sp && a.air <= 0) { this.merge(); return; }
    a.vx = this.vx; a.vz = this.vz; const ox = a.x, oz = a.z; a.physics(dt); const mx = a.x - ox, mz = a.z - oz, m = hyp(mx, mz); this.x = a.x; this.z = a.z; this.y = a.gy + a.air; rollBy(this.q, mx, mz, this.R); if (a.wet) { g.sfx('splash', this); g.toast(this.snow ? ['눈덩이가 물에 녹았습니다.', 'The snowball melted in the water.'] : ['짚 공이 물에 풀렸습니다.', 'The straw ball came apart in the water.'], 'drop'); this.spent(); this.remove(); return; }
    if (a.hitWall && a.hitN) { const [nx, nz] = a.hitN, d = this.vx * nx + this.vz * nz; if (d < 0) { const e = this.go > 0 ? 1.55 : 1; this.vx -= e * d * nx; this.vz -= e * d * nz; if (d < -3) { g.sfx('bowl', this, 0.6); g.combat.dust(this.x, this.y, this.z, 4); } } }
    if (m > 0.001) { this.rolled += m; if (this.rolled > 3 && !this.moved) { this.moved = true; this.spent(); this.ck = L.chunkAt(this.x, this.z)?.key ?? this.ck; } if (this.R < 1.5) this.R = Math.min(1.5, this.R + m * (this.go > 0 ? 0.02 : 0.05)); a.r = this.rad = this.R; if ((this.foot = (this.foot || 0) - m) < 0) { this.foot = 1.7; g.sfx('roll', this, 0.5); g.combat.dust(this.x - mx, this.y, this.z - mz, 1, 0.8, this.snow ? 0xffffff : 0xe9dcc0); } }
    Object.assign(this.c, { x: this.x, z: this.z, r: this.R, y: this.y, h: Math.max(1.2, this.R * 1.9) });
    if (sp > 4) for (const e of g.enemies) { if (e.dead || e.untouchable || e.asleep || hyp(e.x - this.x, e.z - this.z) > this.R + e.r + 0.12 || Math.abs(e.y - this.y) > 2) continue; if ((this.hot.get(e) || 0) > g.S.time) continue; this.hot.set(e, g.S.time + (this.go > 0 ? 9 : 0.8)); g.combat.hit(g.hero, e, { m: 0.7 + this.R * 1.5, kb: 9, kx: this.vx, kz: this.vz, heavy: 1, sub: 1 }); g.sfx('bowl', e); this.vx *= 0.9; this.vz *= 0.9; if (++this.n === 3) { shout(g, ['스트라이크!', 'STRIKE!'], this, 3, 0xffd23a, 32); g.sfx('rare', this); confetti(g, this.x, this.y + 1.5, this.z, 26); g.coins(this.x, this.y + 1, this.z, 20 + g.isle.sv.day * 6); g.track('strike'); } }
    this.merge();
  }
  // Two of them, one on top of the other, and somebody looks back at you.
  merge() { const g = this.g; for (const o of g.things) { if (o === this || !(o instanceof Ball) || o.gone) continue; const dx = o.x - this.x, dz = o.z - this.z, d = hyp(dx, dz) || 0.01; if (d > this.R + o.R + 0.12) continue; if (Math.max(this.R, o.R) > 0.95) { const b = this.R > o.R ? this : o; this.spent(); o.spent(); this.remove(); o.remove(); g.isle.befriend(b.x, b.z, this.snow && o.snow ? 1 : 0); return; } const v = (this.vx * dx + this.vz * dz) / d; if (v > 0.4) { o.vx += (dx / d) * v * 0.9; o.vz += (dz / d) * v * 0.9; this.vx *= 0.4; this.vz *= 0.4; } } }
  draw() { if (this.gone) return; this.m.off[1] = this.R; this.m.s0 = this.R; this.place(); this.m.quaternion.copy(this.q); this.shade(this.R * 1.15); const g = this.g, o = this.R > 0.95 && !this.near(30) ? null : this.R > 0.95 && g.things.find((b) => b !== this && b instanceof Ball && !b.gone && hyp(b.x - this.x, b.z - this.z) < 14); if (o) g.decals.put(D.ring, o.x, o.y, o.z, 0, o.R + 0.7, o.R + 0.7, 0, 0xfff0b0, 0.6 + 0.2 * Math.sin(this.t * 5)); }
}
// The friend made of two balls. Throws what it is made of at everything that comes near, until the morning after.
class Pal extends Toy {
  constructor(g, o) { super(g, o); this.m = this.add(o.snow ? 'snowman' : 'paperman'); this.solid(o.snow ? 'snowman' : 'paperman', 1, { r: 0.85, h: 2.5 }); this.cd = 1; this.sq = o.fresh ? 0.6 : 0; this.yaw = 0; this.useR = 2.2; this.soft = true; this.verb = ['쓰다듬기', 'Pat']; }
  use() { const g = this.g; g.sfx('yip', this); g.sfx('heart', this, 0.6); this.sq = 0.3; g.parts.burst(8, { x: this.x, y: this.dy + 2.6, z: this.z, life: 1, size: 0.45, size1: 0.1, f: F.heart, color: 0xff8ab0, add: 0.5 }, (q) => { q.vx = (R() - 0.5) * 3; q.vz = (R() - 0.5) * 2; q.vy = 1.5 + R() * 2; }); if (this.pat === g.isle.sv.day) return; this.pat = g.isle.sv.day; g.heal(g.hero, g.stats(g.hero.id).hp * 0.15); }
  update(dt) {
    super.update(dt); const g = this.g; this.sq = damp(this.sq, 0, 6, dt); if ((this.cd -= dt) > 0) return; let b = null, bd = 13; for (const e of g.enemies) { if (e.dead || e.untouchable || e.asleep || !(e.aggro || e.raid)) continue; const d = hyp(e.x - this.x, e.z - this.z); if (d < bd) { this.c.off = true; if (g.level.los(this.x, this.z, e.x, e.z, this.y + 1.2)) { bd = d; b = e; } this.c.off = false; } } if (!b) { this.cd = 0.3; return; } this.cd = 1.05; this.yaw = Math.atan2(b.x - this.x, b.z - this.z); this.sq = 0.28; if (bd < 2.6) { g.sfx('bowl', this, 0.7); g.combat.hit(g.hero, b, { m: 0.9, kb: 8, heavy: 1, kx: b.x - this.x, kz: b.z - this.z, multi: 1, sub: 1 }); return; } g.sfx('throw', this, 0.7); const y = this.y + 1.9, T = Math.max(0.05, (bd - 1) / 20);
    g.combat.shoot(g.hero, { x: this.x + Math.sin(this.yaw) * 1, z: this.z + Math.cos(this.yaw) * 1, y, yaw: this.yaw, speed: 20, life: 0.85, r: 0.5, m: 0.75, kb: 5, multi: 1, sub: 1, model: this.snow ? 'snow_ball' : 'paper_ball', scale: 0.3, spin: 9, color: 0xffffff, status: this.snow ? { slow: 1.6 } : undefined, vy: (b.y + b.h * 0.5 - y) / T, grav: 0.001, tr: { f: F.puff, size: 0.24, life: 0.25, every: 0.03, a: 0.6, add: 0, color: this.snow ? 0xf0fbff : 0xe6cf95 } });
  }
  melt() { const g = this.g; if (this.gone) return; g.sfx(this.snow ? 'ice' : 'unfold', this); confetti(g, this.x, this.y + 1.6, this.z, 30, this.snow ? [0xffffff, 0xd9eef8] : [0xe3c57c, 0xc9a55c]); g.isle.pop(this.snow ? 'crystal' : 'fiber', this.snow ? 2 : ri(6, 10), this.x, this.y, this.z); this.remove(); }
  draw() { this.place(); const m = this.m, q = this.sq, k = 1 + Math.sin(this.t * 2.2) * 0.015; m.rotation.y = this.yaw = this.yaw * (1 - 0) ; m.scale.set(1 + q * 0.5, (1 - q) * k, 1 + q * 0.5); this.shade(1.1); }
}

/* ---------- fireworks: hit the barrel, it rolls off and goes up ---------- */
// Everything an explosion does. Heroes who stand in it are thrown into the air.
export function blast(g, x, z, r = 3.7, y = g.level.height(x, z)) {
  const h = g.hero; g.sfx('boom', { x, z }); g.sfx('rocket', { x, z }, 0.7); g.e.addShake(0.75); g.haptic?.(30); g.combat.ring(x, y, z, r, 0xffd9a0); g.combat.crack(x, y, z, r * 0.7); g.light(x, y + 1.6, z, 11, 0xff9a4a, 0.4); g.parts.burst(18, { x, y: y + 0.6, z, life: 0.5, size: 1.7, size1: 0.3, f: F.flame, color: 0xff9a3a, add: 0.8, drag: 3 }, (q) => { const a = R() * TAU; q.vx = Math.cos(a) * 9; q.vz = Math.sin(a) * 9; q.vy = R() * 5; }); g.run_(sky(g, x, y, z));
  for (const e of g.combat.arc({ team: 'hero', x, z, y: y + 0.5, yaw: 0 }, { range: r, up: 3 })) { g.combat.hit(h, e, { m: 3, kb: 12, heavy: 1, sub: 1, kx: e.x - x || 0.01, kz: e.z - z || 0.01, status: { burn: 3 } }); e.toss?.(9); }
  for (const a of g.friends()) if (hyp(a.x - x, a.z - z) < r * 0.85 && Math.abs(a.gy - y) < 2 && a.state !== 'busy') { a.hurt(null, { pct: 0.03, multi: 1, kb: 0 }); a.vair = 16; a.air = Math.max(a.air, 0.06); a.leapt = true; a.glide = false; if (a === h) { shout(g, ['로켓 점프!', 'ROCKET JUMP!'], h, 2.6, 0xffb45a, 27); g.track('rocket'); } }
  for (const q of [...g.things]) if (!q.gone) { if (q.onBoom) q.onBoom(x, z, r); else if (q.breakable && hyp(q.x - x, q.z - z) < r) q.hit(null); } for (const n of g.level.nodesNear(x, z, r)) if (hyp(n.x - x, n.z - z) < r) g.level.shake(n, 1); g.isle?.blastBlocks(x, y, z, r, false);
}
// The rockets inside go off over the heads of everybody.
function* sky(g, x, y, z) { for (let i = 0; i < 4; i++) { const px = x + (R() - 0.5) * 5, pz = z + (R() - 0.5) * 4 - 1.5, H = y + 5 + R() * 2.5, c = PARTY[ri(0, 5)]; for (let q = 0; q < 0.22; q += g.dt) { const u = q / 0.22; g.parts.add({ x: lerp(x, px, u), y: lerp(y + 1, H, u), z: lerp(z, pz, u), life: 0.25, size: 0.4, size1: 0.1, f: F.spark, color: 0xffe9a0, add: 1 }); yield; } g.sfx('sky', { x: px, z: pz }, 0.8); g.light(px, H - 2, pz, 8, c, 0.35); g.parts.burst(24, { x: px, y: H, z: pz, life: 0.8, size: 0.5, size1: 0.08, f: F.star, color: c, add: 1, drag: 2.2, grav: 2.5 }, (q, j, n) => { const a = (j / n) * TAU, e = (R() - 0.5) * 2, v = 5 + R() * 1.5; q.vx = Math.cos(a) * v * Math.cos(e); q.vz = Math.sin(a) * v * 0.4; q.vy = Math.sin(a) * v * 0.8 + e; }); yield 0.09; } }
class Keg extends Toy {
  constructor(g, o) { super(g, o); this.breakable = true; this.rad = 0.6; this.m = this.add('boom_barrel'); const a = (this.a = new Actor(g, null, { x: this.x, z: this.z, r: 0.5 })); g.level.settle(a); this.c = g.level.addDyn({ x: this.x, z: this.z, r: 0.55, y: this.y, h: 1.2, own: a, onShot: (s) => this.kick(s.vx, s.vz) }); this.fuse = 0; this.vx = this.vz = 0; this.q = new THREE.Quaternion(); this.lay = 0; this.lum = null; }
  hit(src) { const h = src || this.g.hero; this.kick(this.x - h.x, this.z - h.z); }
  kick(dx, dz) { const g = this.g, l = hyp(dx, dz) || 1; if (g.S.time < (this.cd || 0)) return; this.cd = g.S.time + 0.2; if (!this.fuse) { this.fuse = 1.5; this.spent(); g.sfx('fuse', this); } this.vx = (dx / l) * 11; this.vz = (dz / l) * 11; this.lay = 1; g.sfx('roll', this); g.sfx('crate', this, 0.5); this.lum = [2, 1, 0.4, 6]; }
  onBoom(x, z, r) { if (!this.gone && hyp(x - this.x, z - this.z) < r + 0.8 && (!this.fuse || this.fuse > 0.3)) { this.spent(); this.fuse = 0.12 + R() * 0.18; } }
  update(dt) {
    super.update(dt); const g = this.g, a = this.a; if (!this.fuse) { this.tip('keg', 7); return; } if (!g.level.map.loaded(a.x, a.z)) { this.remove(); return; } this.fuse -= dt; const k = Math.exp(-0.9 * dt); this.vx *= k; this.vz *= k; a.vx = this.vx; a.vz = this.vz; const ox = a.x, oz = a.z, sp = hyp(this.vx, this.vz); a.physics(dt); this.x = a.x; this.z = a.z; this.y = a.gy + a.air; rollBy(this.q, a.x - ox, a.z - oz, 0.5); this.c.x = this.x; this.c.z = this.z; this.c.y = this.y; let now = this.fuse <= 0 || a.wet && this.fuse < 1; if (a.hitWall && a.hitN && sp > 3 && this.vx * a.hitN[0] + this.vz * a.hitN[1] < -2.5) now = true; if (sp > 3) for (const e of g.enemies) if (!e.dead && !e.untouchable && !e.asleep && hyp(e.x - this.x, e.z - this.z) < 0.6 + e.r && Math.abs(e.y - this.y) < 2) now = true;
    const s = this.tail(); g.parts.add({ x: s[0], y: s[1], z: s[2], vx: (R() - 0.5) * 3, vz: (R() - 0.5) * 3, vy: 1.5 + R() * 2, life: 0.35, size: 0.45, size1: 0.05, f: F.spark6, color: 0xffe08a, add: 1, vr: 6 }); if (now) { this.remove(); g.track('keg'); blast(g, this.x, this.z); }
  }
  tail() { const v = hyp(this.vx, this.vz) || 1; return this.lay ? [this.x + (this.vz / v) * 0.75, this.y + 0.55, this.z - (this.vx / v) * 0.75] : [this.x, this.y + 1.7, this.z]; }
  // Standing at first; once it rolls it lies on its side, across the way it goes.
  draw() {
    if (this.gone) return; this.place(); const m = this.m; if (this.lay) { const v = hyp(this.vx, this.vz) || 1, ux = this.vz / v, uz = -this.vx / v; AX.set(ux, 0, uz); m.quaternion.copy(this.q).multiply(QB.setFromUnitVectors(UP, AX)); AX.set(0, 0.5, 0).applyQuaternion(m.quaternion); m.position.set(this.x - AX.x, this.y + 0.52 - AX.y, this.z - AX.z); } else m.position.x += 0; this.shade(0.7); if (this.fuse > 0) { const p = 1 - this.fuse / 1.5; this.g.decals.put(D.circle, this.x, this.y, this.z, 0, 3.7, 3.7, clamp(p), 0xffa03a, 0.7); }
  }
}
class Split extends Toy {
  constructor(g, o) { super(g, o); this.breakable = true; this.rad = 1.3; this.m = this.add('rock_split'); this.c = g.level.addDyn({ x: this.x, z: this.z, r: 1.35, y: this.y, h: 1.9, onShot: () => this.hit() }); this.lum = [1.1, 0.6, 0.15, 5]; }
  hit() { const g = this.g; this.fl = 0.05; g.sfx('clank', this); g.combat.spark(this.x, this.y + 1, this.z + 1, 0xffd9a0, 6); if ((this.said || 0) < g.S.time) { this.said = g.S.time + 4; g.toast(['무기로는 안 깨집니다. 폭죽통을 이쪽으로 때려 보내세요.', 'Weapons will not do. Knock a firework barrel at it.'], 'fire'); } }
  onBoom(x, z, r) { const g = this.g, I = g.isle; if (this.gone || hyp(x - this.x, z - this.z) > r + 1.5) return; this.spent(); g.sfx('crumble', this); g.sfx('rare', this); g.stop(0.06); g.combat.dust(this.x, this.y, this.z, 16, 2, 0xd8d2dc); g.parts.burst(26, { x: this.x, y: this.y + 1, z: this.z, life: 1, grav: 16 }, (q, i) => { const a = R() * TAU, v = 3 + R() * 6; q.vx = Math.cos(a) * v; q.vz = Math.sin(a) * v; q.vy = 4 + R() * 6; q.f = i % 4 ? F.cube : F.shard; q.color = i % 4 ? [0x8a8696, 0x7c7889, 0x9a96a8][i % 3] : 0xffd23a; q.vr = 10; q.size = 0.2 + R() * 0.3; q.floor = this.y; }); shout(g, ['바위 속 보물!', 'A HIDDEN LODE!'], this, 2.6, 0xffd23a, 28); I.pop(lode(I, this.x, this.z), ri(6, 9), this.x, this.y, this.z); I.pop('stone', 5, this.x, this.y, this.z); g.drop(this.x, this.z + 1, { gem: 3, from: this }); g.coins(this.x, this.y + 1, this.z, 24 + I.sv.day * 9); if (R() < 0.35) g.drop(this.x - 1, this.z + 1, { item: rollItem(I.wildLv(this.x, this.z), { luck: 1.2, cls: g.classes() }), from: this }); g.track('split'); this.remove(); }
  update(dt) { super.update(dt); this.tip('keg', 7); if (R() < dt * 3) this.g.parts.add({ x: this.x + (R() - 0.5) * 0.5, y: this.y + 0.3 + R() * 1.4, z: this.z + 1.1, vy: 0.7, life: 0.8, size: 0.35, size1: 0.05, f: F.spark6, color: 0xffd98a, add: 1, vr: 2 }); }
  draw() { this.place(); this.shade(1.9); }
}

/* ---------- the cannon: climb in, fly over ---------- */
class Cannon extends Toy {
  constructor(g, o) { const [x, z] = o.to; super(g, { ...o, r: Math.atan2(x - o.x, z - o.z) }); this.add('cannon_base'); this.m = this.add('cannon', { y: 1.05 }); this.c = g.level.addDyn({ x: this.x, z: this.z, r: 1.15, y: this.y, h: 1.7 }); this.pit = -0.62; this.kickB = 0; this.useR = 2.7; this.verb = ['대포에 타기', 'Climb in']; }
  canUse() { return !this.busy && !this.g.inCombat && super.canUse(); }
  use() { const h = this.g.hero; this.busy = 1; h.do(this.fly(h)); }
  *fly(h) {
    const g = this.g, L = g.level, [tx, tz] = this.to, d = hyp(tx - this.x, tz - this.z), sn = Math.sin(this.r), cs = Math.cos(this.r); h.inv = 12; h.armor = 1; h.yaw = h.yawTo = this.r; const mates = g.mates.filter((m) => !m.ctl.order && m.state !== 'dead'); this.c.off = true;
    try {
      g.sfx('hop', h); h.play('Jump_Start', { speed: 2, fade: 0.05, loop: false }); const x0 = h.x, z0 = h.z; h.vair = 9; h.air = 0.05; for (let q = 0; q < 0.42; q += g.dt) { const u = Math.min(1, q / 0.42); h.x = lerp(x0, this.x, u); h.z = lerp(z0, this.z, u); yield; } h.visible = false; g.sfx('thud', this, 0.7); this.kickB = 0.5; g.camZoom = 1.35; g.sfx('fuse', this);
      for (let q = 0; q < 0.95; q += g.dt) { h.x = this.x; h.z = this.z; h.air = h.vair = 0; const b = this.back(); g.parts.add({ x: b[0], y: b[1], z: b[2], vx: (R() - 0.5) * 3, vz: (R() - 0.5) * 3, vy: 2 + R() * 2, life: 0.35, size: 0.45, size1: 0.05, f: F.spark6, color: 0xffe08a, add: 1 }); this.pit = damp(this.pit, -0.82, 5, g.dt); this.shk = q * 0.06; yield; } this.shk = 0;
      const T = clamp(d / 30, 1.3, 2.8), H = 6 + d * 0.075, m = this.mouth(); h.visible = true; g.sfx('cannon', this); g.e.addShake(0.8); g.haptic?.(40); this.kickB = 1; g.combat.dust(m[0], m[1] - 0.5, m[2], 16, 1.6); g.light(m[0], m[1], m[2], 9, 0xffb45a, 0.25); confetti(g, m[0], m[1], m[2], 26); h.gy = this.y; h.air = m[1] - this.y; h.grav = h.fall = (8 * H) / (T * T); h.vair = (4 * H) / T; h.play('Jump_Idle', { fade: 0.05 }); h.leapt = true; let q = 0; g.track('cannon');
      while (q < T) { const u = Math.min(1, q / T); if (u > 0.72 && !L.map.loaded(tx, tz)) { h.vair = Math.max(h.vair, 0); } else q += g.dt; h.x = lerp(m[0], tx, u); h.z = lerp(m[2], tz, u); h.lean = 0.9 * (1 - u); g.parts.add({ x: h.x, y: h.dy + 0.8, z: h.z, vx: -sn * 3, vz: -cs * 3, life: 0.45, size: 0.6, size1: 0.1, f: F.puff, color: 0xffffff, a: 0.6 }); if (h.air <= 0.02 && u > 0.6) break; yield; }
      h.lean = 0; for (let i = 0; h.air > 0.05 && i < 120; i++) yield; g.camZoom = null; if (!h.wet) { g.combat.shock(h.x, h.gy, h.z, 3.6, 0xffd9a0); g.sfx('slam', h); g.e.addShake(0.6); for (const e of g.combat.arc({ team: 'hero', x: h.x, z: h.z, y: h.gy, yaw: 0 }, { range: 3.8, up: 2.8, through: 1 })) g.combat.hit(h, e, { m: 2, kb: 11, heavy: 1, slam: 1, sub: 1, status: { stun: 0.8 } }); g.breakProps({ x: h.x, z: h.z, yaw: h.yaw }, 2.6, TAU); } for (const m of mates) if (m.state !== 'dead') m.ctl.rejoin(true); h.inv = 0.6; yield 0.12;
    } finally { this.busy = 0; this.c.off = false; h.visible = true; h.lean = 0; g.camZoom = null; }
  }
  // Where the fuse and the mouth of the barrel are.
  back() { const p = this.pit, s = Math.sin(this.r), c = Math.cos(this.r), f = -1.1 * Math.cos(p); return [this.x + s * f, this.y + 1.05 + 1.1 * Math.sin(p) + 0.8, this.z + c * f]; }
  mouth() { const p = this.pit, s = Math.sin(this.r), c = Math.cos(this.r), f = 1.7 * Math.cos(p); return [this.x + s * f, this.y + 1.05 - 1.7 * Math.sin(p), this.z + c * f]; }
  update(dt) { super.update(dt); this.tip('cannon', 9); this.kickB = damp(this.kickB, 0, 7, dt); if (!this.busy) this.pit = damp(this.pit, -0.62, 3, dt); }
  draw() { const s = Math.sin(this.r), c = Math.cos(this.r), k = this.kickB * 0.5; this.place(); const m = this.m; m.rotation.x = this.pit + (this.shk ? Math.sin(this.t * 70) * this.shk : 0); m.position.x -= s * k; m.position.z -= c * k; void c; this.shade(1.9); }
}

/* ---------- rising air: step in and be carried up, past a trail of coins ---------- */
class Lift extends Toy {
  constructor(g, o) { super(g, o); this.add('wind_stones'); this.hot = new Map(); this.co = []; const a = o.a ?? R() * TAU; for (let i = 0; i < 6; i++) this.co.push({ x: this.x + Math.sin(a) * (0.6 + i * 1.5), z: this.z + Math.cos(a) * (0.6 + i * 1.5), h: i < 3 ? 3.2 + i * 1.5 : 7 - (i - 3) * 0.9, on: true }); this.got = 0; }
  update(dt) {
    super.update(dt); const g = this.g, h = g.hero; this.tip('lift', 7); for (const [a, v] of this.hot) { if (v <= dt) this.hot.delete(a); else this.hot.set(a, v - dt); }
    for (const a of g.friends()) if (!this.hot.has(a) && a.air < 2.4 && Math.abs(a.gy - this.y) < 0.7 && hyp(a.x - this.x, a.z - this.z) < 1.25 && (a === h || hyp(a.vx, a.vz) > 1)) { if (a.act && a.state !== 'dodge') continue; a.vair = 20.5; a.air = Math.max(a.air, 0.05); a.leapt = true; a.glide = false; this.hot.set(a, 1); g.sfx('gust', this, a === h ? 1 : 0.4); a.play?.('Jump_Start', { speed: 2.4, fade: 0.04, loop: false }); if (a === h) { this.ride = 1.6; g.haptic?.(20); g.track('lift'); } g.parts.burst(12, { x: this.x, y: this.y + 0.3, z: this.z, life: 0.7, size: 1, size1: 0.2, f: F.streak, along: 1, color: 0xe8fbff, a: 0.8 }, (q) => { q.x += (R() - 0.5) * 2; q.z += (R() - 0.5) * 1.6; q.vy = 12 + R() * 9; }); }
    // Whoever owns paper wings has them open at the top without doing anything.
    if (this.ride > 0) { this.ride -= dt; if (h.air < 0.1 && this.ride < 1.4) this.ride = 0; else if (h.vair < 1.5 && h.air > 3 && g.isle.wings && !h.glide) { h.glide = true; h.vair = Math.max(h.vair, 0); h.clip = null; this.ride = 0; } }
    for (const c of this.co) if (c.on && hyp(h.x - c.x, h.z - c.z) < 1.25 && Math.abs(h.dy + 1 - (this.y + c.h)) < 1.5) { c.on = false; ting(g, this.got++); g.coins(c.x, this.y + c.h, c.z, 3 + Math.round(g.isle.sv.day * 1.5)); if (this.got === 6) { this.spent(); shout(g, ['모두 모았다!', 'GOT THEM ALL!'], h, 2.4, 0xffd23a); const dry = g.level.dryAt(h.x, h.z, 0.7), q = dry ? h : this; g.drop(q.x, q.z + (dry ? 0.4 : 2.4), { gem: 2, from: h }); } }
    if (R() < dt * 16) { const a = R() * TAU, r = 0.5 + R() * 0.7; g.parts.add({ x: this.x + Math.cos(a) * r, y: this.y + R() * 1.5, z: this.z + Math.sin(a) * r * 0.8, vx: -Math.sin(a) * 2.4, vz: Math.cos(a) * 2.4, vy: 5 + R() * 4, life: 0.9, size: 0.4, size1: 0.12, f: R() < 0.6 ? F.leaf : F.scrap, color: [0xe8fbff, 0xbfe6ff, 0xa8d86a][ri(0, 2)], a: 0.9, vr: 6 }); }
  }
  draw() { this.place(); const g = this.g; g.decals.put(D.glow, this.x, this.y, this.z, 0, 1.7, 1.5, 0, 0xbfeaff, 0.45 + Math.sin(this.t * 3) * 0.12); for (let i = 0; i < 3; i++) { const k = (this.t * 0.5 + i / 3) % 1; g.parts.put(this.x, this.y + 0.2 + k * 3.4, this.z, 1.5 + k * 1.2, F.ringT, 0xdff6ff, (1 - k) * 0.55, 0, 0.6, -1); } for (const c of this.co) if (c.on) { const b = this.y + c.h + Math.sin(this.t * 3 + c.h) * 0.1; g.parts.put(c.x, b, c.z, 0.95, F.dot, 0xffd23a, 0.4, 0, 1); g.parts.put(c.x, b, c.z, 0.7, F.coin, 0xffd23a, 1, Math.sin(this.t * 2 + c.h) * 0.2); } }
}
addKinds({ bounce: Bounce, coinrock: CoinRock, hive: Hive, bees: Bees, gift: Gift, ball: Ball, pal: Pal, keg: Keg, split: Split, cannon: Cannon, lift: Lift });
void easeOutBack;
