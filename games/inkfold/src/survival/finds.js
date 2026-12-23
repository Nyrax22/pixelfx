// Things to find and to dig up: a letter in a bottle, the cross it speaks of, gold that grows, fallen stars, and the paper sprites in their hiding places.
import { addKinds, makeThing } from '../world/things.js';
import { D, F } from '../gfx/fx.js';
import { t } from '../core/i18n.js';
import { rollItem } from '../data/items.js';
import { TAU, clamp, damp, easeOutBack, lerp } from '../core/math.js';
import { Toy, ting, shout, shotAt, confetti } from './gimmicks.js';

const R = Math.random, ri = (a, b) => a + Math.floor(R() * (b - a + 1)), hyp = Math.hypot;
export const soil = (g, x, y, z, n = 8) => { g.combat.dust(x, y, z, 3, 0.9, 0xcaa06a); g.parts.burst(n, { x, y: y + 0.2, z, life: 0.7, grav: 15 }, (q) => { const a = R() * TAU; q.vx = Math.cos(a) * 2.6; q.vz = Math.sin(a) * 2.6; q.vy = 3 + R() * 4; q.f = F.cube; q.vr = 9; q.color = [0xb98a56, 0x8a5f36][ri(0, 1)]; q.size = 0.12 + R() * 0.18; q.floor = y; }); };
// The hero digs n times at a spot.
export function* dig(g, h, at, n = 3) { h.yaw = h.yawTo = Math.atan2(at.x - h.x, at.z - h.z); for (let i = 0; i < n; i++) { h.play('1H_Melee_Attack_Chop', { speed: 2, from: 0.22, fade: 0.05, loop: false }); yield 0.17; g.sfx('dig', at); g.haptic?.(8); g.e.addKick(0, 1, 0.07); soil(g, at.x, at.y, at.z); yield 0.16; } }

/* ---------- a letter from the sea ---------- */
class Bottle extends Toy {
  constructor(g, o) { super(g, o); this.y = Math.max(this.y, -0.5); this.m = this.add('bottle', { s: 1.15 }); this.useR = 2.1; this.verb = ['편지 읽기', 'Read the letter']; this.lum = [0.2, 0.7, 0.6, 4]; }
  use() { const g = this.g; this.spent(); g.sfx('page'); g.sfx('found', this, 0.7); confetti(g, this.x, this.y + 0.6, this.z, 12, [0xfdf4dd, 0x8fe0c4]); g.track('bottle'); this.remove(); g.isle.letter(this.x, this.z); }
  update(dt) { super.update(dt); this.tip('bottle'); if (R() < dt * 2.5) this.g.parts.add({ x: this.x + (R() - 0.5), y: this.y + 0.3 + R() * 0.5, z: this.z + 0.3, life: 0.6, size: 0.45, size1: 0.05, f: F.spark6, color: 0xd8fff0, add: 1, vr: 3 }); }
  draw() { this.place(); this.m.rotation.y = (this.r || 0) + 0.7; this.m.rotation.z = Math.sin(this.t * 1.3) * 0.12; this.shade(0.6); }
}
// Where the letter's cross lies. One dig, and up comes the chest - now and then together with those who buried it.
class Cross extends Toy {
  constructor(g, o) { super(g, o); this.m = this.add('x_mark'); this.useR = 2.2; this.verb = ['파기', 'Dig']; this.lum = [1.2, 0.4, 0.2, 5]; }
  canUse() { return !this.busy && super.canUse(); }
  use() { this.busy = 1; const h = this.g.hero; h.do(this.dig(h)); }
  *dig(h) {
    const g = this.g, I = g.isle, sv = I.sv, { x, y, z } = this; yield* dig(g, h, this, 4); this.show = 0; I.pin = null; sv.xmap = null; const id = `x${sv.vol}.${sv.day}`, th = makeThing(g, { type: 'vchest', tier: 2, free: 1, x, z, r: 0, key: id, poi: { id }, ck: this.ck }); g.things.push(th); th.lift = -1.2; g.sfx('drag', this); g.run_((function* () { for (let q = 0; q < 0.5; q += g.dt) { th.lift = lerp(-1.2, 0, easeOutBack(clamp(q / 0.5))); yield; } th.lift = 0; g.sfx('chest', th); if (!th.gone && !th.open) th.use(); g.coins(x, y + 1, z, 50 + sv.day * 16); yield 0.3; g.drop(x + 1.2, z + 1, { gem: 3, from: th }); g.drop(x - 1.2, z + 1, { item: rollItem(I.wildLv(x, z), { luck: 1.1 + I.st().luck, cls: g.classes() }), from: th }); shout(g, ['보물이다!', 'TREASURE!'], th, 3, 0xffd23a, 32); confetti(g, x, y + 1, z, 34); g.track('treasure'); })()); soil(g, x, y, z, 18); this.remove();
    if (sv.day > 1 && R() < 0.45) { const lv = I.wildLv(x, z), n = 3 + (sv.day > 6 ? 1 : 0); g.run_((function* () { yield 0.9; g.sfx('alert'); g.toast(['보물을 지키던 해골들이 깨어났습니다!', 'The skeletons who guarded it have woken!'], 'skull'); for (let i = 0; i < n; i++) { const a = (i / n) * TAU + 0.5, s = g.level.landSpot(x + Math.cos(a) * 4.5, z + Math.sin(a) * 4, 4); if (!s) continue; soil(g, s.x, g.level.height(s.x, s.z), s.z, 10); const e = g.spawn(i ? 'skeleton' : 'skWarrior', s.x, s.z, { lv, leash: 30, spawn: 1 }); e.alert?.(); yield 0.2; } })()); }
  }
  update(dt) { super.update(dt); this.tip('cross', 12); if (R() < dt * 2) this.g.parts.add({ x: this.x + (R() - 0.5) * 1.6, y: this.y + 0.2, z: this.z + (R() - 0.5) * 1.4, vy: 1, life: 0.9, size: 0.4, size1: 0.05, f: F.spark6, color: 0xffc09a, add: 1, vr: 2 }); }
  draw() { this.place(); const p = 1.7 + Math.sin(this.t * 3) * 0.12; this.g.decals.put(D.ring, this.x, this.y, this.z, 0, p, p, 0, 0xff6a4a, 0.8); }
}

/* ---------- gold that grows ---------- */
class Glow extends Toy {
  constructor(g, o) { super(g, o); this.useR = 1.9; this.lum = [1, 0.8, 0.25, 5]; }
  get price() { return 60 + this.g.isle.sv.day * 20; }
  get verb() { return [`금화 ${this.price} 묻기`, `Bury ${this.price} gold`]; }
  set verb(v) { void v; }
  canUse() { return !this.busy && super.canUse(); }
  use() { const g = this.g, h = g.hero; if (g.S.gold < this.price) { g.sfx('deny'); g.toast([`금화가 ${this.price - g.S.gold} 모자랍니다.`, `You need ${this.price - g.S.gold} more gold.`], 'gold'); return; } this.busy = 1; h.do(this.plant(h)); }
  *plant(h) { const g = this.g, I = g.isle, p = this.price; yield* dig(g, h, this, 2); g.S.gold -= p; g.ui.gold?.(-p); g.sfx('coin'); this.spent(); const q = { x: +this.x.toFixed(1), z: +this.z.toFixed(1), d: I.sv.day, v: p * 3 }; (I.sv.plants ||= []).push(q); g.things.push(makeThing(g, { type: 'coinplant', p: q, x: q.x, z: q.z, r: 0, ck: this.ck, fresh: 1 })); g.toast(['금화를 심었습니다. 이틀 뒤 아침에 금화가 열립니다.', 'You planted gold. In two mornings it will bear fruit.'], 'gold'); g.track('plant'); this.remove(); }
  update(dt) { super.update(dt); this.tip('glow', 7); if (R() < dt * 9) { const a = R() * TAU, r = Math.sqrt(R()) * 0.8; this.g.parts.add({ x: this.x + Math.cos(a) * r, y: this.y + 0.1, z: this.z + Math.sin(a) * r * 0.8, vy: 1.6 + R(), life: 1, size: 0.4, size1: 0.05, f: F.spark6, color: 0xffe08a, add: 1, vr: 2 }); } }
  draw() { const g = this.g; g.decals.put(D.glow, this.x, this.y, this.z, 0, 1.6, 1.4, 0, 0xffd23a, 0.7 + Math.sin(this.t * 3) * 0.2); g.decals.put(D.crack, this.x, this.y, this.z, 0.6, 0.9, 0.8, 0.4, 0x7a5a2a, 0.5); }
}
class CoinPlant extends Toy {
  constructor(g, o) { super(g, o); this.useR = 2.2; this.grow(); this.show = o.fresh ? 0.1 : 1; }
  get age() { return this.g.isle.sv.day - this.p.d; }
  grow() { const a = Math.min(2, this.age); if (this.a_ === a) return; this.a_ = a; for (const m of this.parts) this.g.unmesh(m); this.parts.length = 0; this.m = this.add(a > 1 ? 'coin_tree' : 'coin_sprout', { s: a > 1 ? 1 : 1.1 + a * 0.6 }); this.show = 0.1; if (a > 1 && !this.c) this.c = this.g.level.addDyn({ x: this.x, z: this.z, r: 0.42, y: this.y, h: 3 }); }
  get verb() { return this.a_ > 1 ? [`금화 ${this.p.v} 따기`, `Pick ${this.p.v} gold`] : ['살펴보기', 'Look']; }
  set verb(v) { void v; }
  get soft() { return this.a_ < 2; }
  use() {
    const g = this.g, I = g.isle, { x, y, z } = this; if (this.a_ < 2) { g.toast(this.a_ ? ['내일 아침이면 금화가 열립니다.', 'It will bear gold tomorrow morning.'] : ['이틀 뒤 아침에 금화가 열립니다.', 'It will bear gold in two mornings.'], 'gold'); return; } I.sv.plants = I.sv.plants.filter((q) => q !== this.p); g.sfx('rustle', this); g.sfx('rare', this); g.coins(x, y + 1.8, z, this.p.v); g.drop(x, z + 1.4, { gem: 2, from: this }); shout(g, [`금화 ${this.p.v}!`, `${this.p.v} GOLD!`], this, 3.4, 0xffd23a, 30); confetti(g, x, y + 2, z, 30, [0xffd23a, 0xfff0a0, 0x8fc25a]); g.track('goldtree'); this.remove();
  }
  update(dt) { super.update(dt); this.grow(); this.show = damp(this.show, 1, 5, dt); if (this.a_ > 1 && R() < dt * 4) this.g.parts.add({ x: this.x + (R() - 0.5) * 2, y: this.y + 1.2 + R() * 1.4, z: this.z + 0.6, vy: -0.4, life: 0.8, size: 0.4, size1: 0.05, f: F.spark6, color: 0xffe08a, add: 1, vr: 2 }); }
  draw() { this.place(); this.m.rotation.z = Math.sin(this.t * 1.4) * 0.03; this.shade(this.a_ > 1 ? 1.2 : 0.6); }
}

/* ---------- a berry that makes giants ---------- */
class Berry extends Toy {
  constructor(g, o) { super(g, o); this.m = this.add('grow_berry'); this.useR = 1.9; this.verb = ['먹기', 'Eat']; this.lum = [1.1, 0.35, 0.6, 5]; }
  use() { const g = this.g; this.spent(); g.sfx('eat', this); confetti(g, this.x, this.y + 0.8, this.z, 16, [0xf0457a, 0xffd23a, 0x8fc25a]); this.remove(); g.isle.giantOn(); }
  update(dt) { super.update(dt); this.tip('berry'); if (R() < dt * 5) this.g.parts.add({ x: this.x + (R() - 0.5) * 1.4, y: this.y + R() * 1.4, z: this.z + 0.4, vy: 0.9, life: 0.8, size: 0.4, size1: 0.05, f: F.star, color: 0xffb0d0, add: 0.8, vr: 2 }); }
  draw() { this.place(); const k = 1 + Math.sin(this.t * 3.2) * 0.04; this.m.scale.y *= k; this.m.scale.x *= 2 - k; this.shade(0.9); }
}

/* ---------- stars: wish upon one, find a piece of it in the morning ---------- */
class Wish extends Toy {
  constructor(g, o) { super(g, o); this.useR = 4; this.soft = true; this.verb = ['소원 빌기', 'Make a wish']; this.life = 3.4; }
  canUse() { return !this.off; }
  use() { this.off = true; this.life = 0; this.g.isle.wished(); }
  update(dt) { super.update(dt); const h = this.g.hero; this.x = h.x; this.z = h.z; this.life -= dt; if (this.life <= 0) this.remove(); }
  draw() { /* only the button shows */ }
}
class StarBit extends Toy {
  constructor(g, o) { super(g, o); this.m = this.add('star_piece', { y: 0.35 }); this.lum = [1.3, 1.1, 0.4, 6]; this.lift = 0; }
  update(dt) {
    super.update(dt); const g = this.g, I = g.isle, h = g.hero; if (R() < dt * 8) g.parts.add({ x: this.x + (R() - 0.5), y: this.y + 0.4 + R(), z: this.z + (R() - 0.5) * 0.6, vy: 1.2, life: 0.8, size: 0.4, size1: 0.05, f: F.spark6, color: 0xfff0a0, add: 1, vr: 2 }); if (h.state === 'dead' || !this.near(1.4) || h.air > 2) return;
    I.sv.stars = (I.sv.stars || []).filter((q) => q !== this.s); const left = I.sv.stars.length; ting(g, 7 - Math.min(6, left)); g.sfx('found', this, 0.8); g.S.gem += 2; g.toast(['별 조각을 주웠습니다. 잉크 결정 +2', 'You picked up a star piece. Ink crystal +2'], 'star'); if (this.s.big) I.pop('star', 1, this.x, this.y, this.z); g.gainXp(8 + I.sv.day * 2); confetti(g, this.x, this.y + 0.8, this.z, 14, [0xffd84a, 0xfff6c0]); g.track('star'); this.remove();
  }
  draw() { if (this.gone) return; this.place(); this.m.position.y += Math.sin(this.t * 2.4) * 0.12; this.m.rotation.y = Math.sin(this.t * 1.1) * 0.7; this.g.decals.put(D.glow, this.x, this.y, this.z, 0, 1.5, 1.3, 0, 0xffe07a, 0.7); }
}

/* ---------- the paper sprites and where they hide ---------- */
// Every hiding place looks a little odd, and one simple thing is to be done there: k says which.
const spotAt = (g, x, z, r = 5) => g.level.landSpot(x, z, r) || { x, z };
class Nook extends Toy {
  constructor(g, o) { const s = g.isle.sv.spri?.[o.poi.id] ? null : spotAt(g, o.x, o.z); super(g, s ? { ...o, x: s.x, z: s.z, r: 0 } : o); this.nid = o.poi.id; if (!s) { this.gone = true; return; } this.wh = 2; this.q = 0; this['is_' + this.k](); }
  is_rock() { this.m = this.add('odd_rock', { s: 1.15 }); this.solid('odd_rock', 1.15, { r: 0.66, h: 1 }); this.verb = ['들추기', 'Lift it']; this.use = this.lift_; this.useR = 2; }
  is_leaf() { this.m = this.add('leaf_heap', { s: 1.15 }); this.breakable = true; this.rad = 0.9; this.hit = this.scatter_; this.verb = ['헤치기', 'Rummage']; this.use = this.scatter_; }
  is_pot() { this.m = this.add('flower_pot'); this.solid('flower_pot', 1, { r: 0.5, h: 0.9, onShot: () => this.smash_() }); this.breakable = true; this.hit = this.smash_; this.verb = ['들여다보기', 'Peek inside']; this.use = this.smash_; this.useR = 1.8; }
  is_hop() { this.m = this.add('hop_flower', { s: 1.7 }); this.legs = 3; this.hx = this.x; this.hz = this.z; }
  is_pin() { this.add('pinwheel_post'); this.pw = this.add('pinwheel', { y: 1.67, z: 0.16 }); this.solid('pinwheel_post', 1, { r: 0.22, h: 1.7 }); this.spin = 0; this.pops = null; }
  is_stump() { this.m = this.add('step_stump'); this.c = this.g.level.addDyn({ x: this.x, z: this.z, r: 0.66, y: this.y, h: 0.37 }); this.wt = 0; }
  is_ring() { const g = this.g, n = 7, gap = 1; this.st = []; for (let i = 0; i < n; i++) { const a = (i / n) * TAU + 0.35, x = Math.cos(a) * 1.5, z = Math.sin(a) * 1.25; if (i === gap) { this.hole = [x, z]; continue; } this.st.push(this.add('odd_rock', { x, z, s: 0.5 })); } let b = null; for (let i = 0; i < 24 && !b; i++) { const a = R() * TAU, d = 5 + R() * 3, x = this.x + Math.cos(a) * d, z = this.z + Math.sin(a) * d; if (g.level.dryAt(x, z, 0.7) && Math.abs(g.level.height(x, z) - this.y) < 0.3) b = { x, z }; } b ||= spotAt(g, this.x + 4, this.z + 3); this.loose = makeThing(g, { type: 'loose', ...b, nook: this, r: 0 }); g.things.push(this.loose); }

  // The deed is done: out comes whoever was hiding here.
  found(x = this.x, z = this.z, after = 0.05) { const g = this.g, I = g.isle; if (this.done) return; this.done = true; this.off = true; this.breakable = false; (I.sv.spri ||= {})[this.nid] = 1; const ck = this.ck; g.run_((function* () { yield after; g.things.push(makeThing(g, { type: 'sprite', x, z, r: 0, ck })); })()); }
  lift_() { const g = this.g; if (this.done) return; g.sfx('drag', this); g.hero.face(this.x, this.z); g.hero.play?.('PickUp', { speed: 1.6, fade: 0.05, loop: false }); this.tilt = 0.01; if (this.c) this.c.off = true; this.found(this.x, this.z + 0.5, 0.35); }
  scatter_() { const g = this.g; if (this.done) return; g.sfx('rustle', this); g.sfx('crumble', this, 0.3); g.parts.burst(30, { x: this.x, y: this.y + 0.5, z: this.z, life: 1.5, grav: 4, drag: 1.6 }, (q) => { const a = R() * TAU, v = 2 + R() * 5; q.vx = Math.cos(a) * v; q.vz = Math.sin(a) * v; q.vy = 3 + R() * 5; q.f = F.leaf; q.vr = (R() - 0.5) * 9; q.color = [0xe08a3a, 0xc9582f, 0xf0b84a, 0xb8733a][ri(0, 3)]; q.size = 0.28 + R() * 0.2; q.floor = this.y; }); this.found(); this.fade = 1; }
  smash_() { const g = this.g; if (this.done) return; g.sfx('shatter', this, 0.7); confetti(g, this.x, this.y + 0.6, this.z, 20, [0xc9683f, 0xe08a5a, 0xf58ab0, 0x7fae48]); if (this.c) this.c.off = true; this.found(); this.fade = 1; }

  update(dt) {
    super.update(dt); const g = this.g, h = g.hero; if (this.done) { if (this.tilt) this.tilt = Math.min(1, this.tilt + dt * 3.4); if (this.fade) { this.show = 0; } this.q += dt; if (this.q > 2.6 && !this.goal) this.remove(); if (this.goal) this.goal = null; return; }
    if (g.locked || h.state === 'dead') return; this.tip('nook', 6.5); this.wh -= dt; if (this.wh < 0) { this.wh = 4 + R() * 3; if (this.near(15)) { g.sfx('giggle', this, this.near(7) ? 0.45 : 0.25); this.wig = 0.5; g.parts.burst(4, { x: this.x, y: this.y + 1, z: this.z, life: 1, size: 0.4, size1: 0.05, f: F.star, color: 0xfff0a0, add: 1 }, (q) => { q.vx = (R() - 0.5) * 2.4; q.vz = (R() - 0.5) * 2; q.vy = 1.4 + R(); }); } } this.wig = Math.max(0, (this.wig || 0) - dt); this['do_' + this.k]?.(dt, h);
  }
  // A flower that will not be picked: three times it hops off, then it is out of breath.
  do_hop(dt, h) {
    const g = this.g; if (this.hopT > 0) { this.hopT -= dt; const u = 1 - clamp(this.hopT / 0.5), y1 = g.level.height(this.tx, this.tz); this.x = lerp(this.sx, this.tx, u); this.z = lerp(this.sz, this.tz, u); this.y = lerp(this.sy, y1, u); this.lift = Math.sin(u * Math.PI) * 2; if (this.hopT <= 0) { this.lift = 0; this.y = y1; g.sfx('hop', this); g.combat.dust(this.x, this.y, this.z, 4); } return; } const d = hyp(h.x - this.x, h.z - this.z); if (this.legs <= 0) { if (d < 1.7) { confetti(g, this.x, this.y + 0.8, this.z, 16, [0xf58ab0, 0xffd23a, 0x7fae48]); this.found(); this.fade = 1; } return; } if (d > 2.9) return;
    let b = null; for (let i = 0; i < 22 && !b; i++) { const a = Math.atan2(this.x - h.x, this.z - h.z) + (R() - 0.5) * (0.9 + i * 0.25), r = 5 + R() * 1.8, x = this.x + Math.sin(a) * r, z = this.z + Math.cos(a) * r; if (g.level.dryAt(x, z, 0.7) && hyp(x - this.hx, z - this.hz) < 17 && Math.abs(g.level.height(x, z) - this.y) < 2.2) b = [x, z]; } if (!b) { this.legs = 0; return; } this.legs--; [this.tx, this.tz] = b; this.sx = this.x; this.sz = this.z; this.sy = this.y; this.hopT = 0.5; g.sfx('giggle', this, 0.7); g.sfx('boing', this, 0.4);
  }
  // Touch the pinwheel and three balloons go up. Have them all before it stops.
  do_pin(dt, h) {
    const g = this.g; this.spin = damp(this.spin, this.pops ? 11 : 1.4, 3, dt); if (!this.pops) { if (this.near(1.9) && h.air < 0.5 && !(this.rest > 0)) { this.wt = this.len = 16; this.pops = []; for (let i = 0; i < 3; i++) { let b = null; for (let j = 0; j < 20 && !b; j++) { const a = (i / 3) * TAU + 0.6 + (R() - 0.5) * 1.4, d = 4 + R() * 4, x = this.x + Math.cos(a) * d, z = this.z + Math.sin(a) * d * 0.85; if (g.level.dryAt(x, z, 0.6) && Math.abs(g.level.height(x, z) - this.y) < 0.4) b = [x, z]; } b ||= [this.x + 3 + i, this.z + 2]; const p = makeThing(g, { type: 'popper', x: b[0], z: b[1], k: i, nook: this, ck: this.ck }); this.pops.push(p); g.things.push(p); } g.sfx('gust', this); g.sfx('unfold', this); shout(g, ['풍선을 모두 터뜨려라!', 'POP THEM ALL!'], this, 3, 0xffe08a, 24); } this.rest = this.near(4) ? this.rest : 0; return; }
    this.pops = this.pops.filter((p) => !p.gone); if (!this.pops.length) { this.pops = null; this.found(this.x, this.z + 0.9); return; } const o = Math.ceil(this.wt); this.wt -= dt; if (Math.ceil(this.wt) !== o && this.wt < 5) g.sfx('tick', this, 0.6); if (this.wt <= 0) { for (const p of this.pops) p.fly = 0.01; this.pops = null; this.rest = 1; g.sfx('deny', this); shout(g, ['다시 해 보자!', 'TRY AGAIN!'], this, 3, 0xffb0a0, 20); }
  }
  // Bump into the stump and a ring lights up some way off. Be there in time.
  do_stump(dt, h) {
    const g = this.g, L = g.level; if (!this.goal) { if (!this.near(1.35) || Math.abs(h.gy - this.y) > 0.6 || this.rest > 0) { if (!this.near(3)) this.rest = 0; return; } let b = null, bs = -1; for (let i = 0; i < 28; i++) { const a = R() * TAU, want = 25; let s = 0, y = this.y; for (let d = 1.5; d <= want; d += 1.5) { const x = this.x + Math.cos(a) * d, z = this.z + Math.sin(a) * d, H = L.height(x, z); if (!L.map.loaded(x, z) || L.map.sample(L.map.dry, x, z) < 0.8 || Math.abs(H - y) > 0.4) break; y = H; s = d; } if (s > bs && L.dryAt(this.x + Math.cos(a) * s, this.z + Math.sin(a) * s, 1)) { bs = s; b = [this.x + Math.cos(a) * s, this.z + Math.sin(a) * s]; } if (bs >= want - 1.5) break; } if (!b || bs < 9) { this.found(this.x, this.z + 0.9); return; } this.goal = { x: b[0], z: b[1], y: L.height(...b) }; this.wt = this.len = 1.1 + (bs / h.def.speed) * 1.28; g.sfx('switch', this); g.sfx('horn', this, 0.25); shout(g, ['저 고리까지 달려!', 'RUN TO THE RING!'], h, 2.7, 0xffe08a, 25); return; }
    const o = Math.ceil(this.wt), G = this.goal; this.wt -= dt; if (Math.ceil(this.wt) !== o) g.sfx('tick', null, 0.7); if (hyp(h.x - G.x, h.z - G.z) < 1.9) { this.goal = null; this.found(G.x, G.z); return; } if (this.wt <= 0) { this.goal = null; this.rest = 1; g.sfx('deny'); shout(g, ['아깝다! 다시 해 보자.', 'SO CLOSE! TRY AGAIN.'], h, 2.7, 0xffb0a0, 20); }
  }
  draw(dt, sc) {
    if (this.gone) return; const g = this.g; this.place(); const w = this.wig > 0 ? Math.sin(this.t * 34) * 0.09 * Math.min(1, this.wig * 4) : 0, m = this.m; if (m) { m.rotation.z = w; if (this.tilt) { m.rotation.x = -1.15 * easeOutBack(clamp(this.tilt)); m.position.z -= 0.7 * clamp(this.tilt); m.position.y += 0.18 * clamp(this.tilt); } } if (this.st) for (const q of this.st) q.rotation.z = w; if (this.pw) this.pw.rotation.z = this.pa = (this.pa || 0) - this.spin * dt; if (this.show > 0.1 && this.k !== 'ring') this.shade(this.k === 'pin' ? 0.4 : 0.85);
    if (this.hole && !this.done) g.decals.put(D.circle, this.x + this.hole[0], this.y, this.z + this.hole[1], 0, 0.55, 0.55, 0, 0xfff0a0, 0.6 + 0.3 * Math.sin(this.t * 5)); if (this.k === 'hop' && this.legs <= 0 && !(this.hopT > 0)) g.decals.put(D.ring, this.x, this.y, this.z, 0, 0.9, 0.9, 0, 0xfff0a0, 0.8);
    if (this.pops) { this.label(String(Math.ceil(this.wt)), sc, 2.9, this.wt < 5 ? 0xff8a6a : 0xffffff, 26); }
    const G = this.goal; if (G) { const h = g.hero, p = 1.9 + Math.sin(this.t * 6) * 0.1, k = clamp(this.wt / this.len); g.decals.put(D.circle, G.x, G.y, G.z, 0, p, p, k, 0xffd23a, 0.9); for (let i = 0; i < 4; i++) { const u = (this.t * 0.7 + i / 4) % 1; g.parts.put(G.x, G.y + u * 5, G.z, 3.4, F.ringT, 0xffe08a, (1 - u) * 0.8, 0, 0.8, -1); } const a = Math.atan2(G.x - h.x, G.z - h.z); g.decals.put(D.arrow, h.x + Math.sin(a) * 1.3, h.gy, h.z + Math.cos(a) * 1.3, a, 1, 0.8, 0, 0xffd23a, 0.95); const v = g.tv.set(h.x, h.dy + 3, h.z), q = g.over.tmp; g.e.project(v, q); if (!q.behind) g.over.text(this.wt.toFixed(1), q.x, q.y, 27 * sc, this.wt < 2 ? 0xff7a5a : 0xffe08a); }
  }
  remove() { if (this.loose && !this.loose.gone) this.loose.remove(); if (this.pops) for (const p of this.pops) if (!p.gone) p.remove(); super.remove(); }
}
// The stone that is missing from the ring. One push and it finds its way home.
class Loose extends Toy {
  constructor(g, o) { super(g, o); this.m = this.add('odd_rock', { s: 0.5 }); this.useR = 1.8; this.verb = ['제자리로 보내기', 'Send it home']; this.ck = o.nook.ck; }
  canUse() { return !this.busy && super.canUse(); }
  use() { this.busy = 0.01; this.sx = this.x; this.sz = this.z; this.sy = this.y; this.g.sfx('hop', this); this.g.sfx('switch', this, 0.5); }
  update(dt) { super.update(dt); this.ck = this.nook.ck; if (!this.busy) return; const N = this.nook, g = this.g, o = this.busy; this.busy += dt / 0.95; const u = clamp(this.busy), x = N.x + N.hole[0], z = N.z + N.hole[1]; this.x = lerp(this.sx, x, u); this.z = lerp(this.sz, z, u); this.y = lerp(this.sy, N.y, u); this.lift = Math.abs(Math.sin(u * Math.PI * 3)) * (1.5 - u); if (Math.floor(u * 3) !== Math.floor(clamp(o) * 3)) g.sfx('hop', this); if (u >= 1 && !N.done) { this.lift = 0; g.sfx('plateUp', this); g.combat.ring(N.x, N.y, N.z, 2.4, 0xfff0a0, 0.5); N.found(N.x, N.z, 0.3); N.st.push(this.m); } }
  draw() { if (this.gone) return; this.place(); this.m.rotation.z = this.busy ? this.t * 9 : Math.sin(this.t * 8) * 0.06; this.shade(0.42); if (!this.busy) this.g.decals.put(D.ring, this.x, this.y, this.z, 0, 0.85, 0.85, 0, 0xfff0a0, 0.6 + 0.2 * Math.sin(this.t * 5)); }
}
class Popper extends Toy {
  constructor(g, o) { super(g, o); this.m = this.add('balloon_' + o.k, { y: 2.9, s: 0.9 }); this.show = 0.1; this.p = R() * 6; }
  update(dt) { super.update(dt); const g = this.g; this.show = damp(this.show, 1, 6, dt); if (this.fly) { this.fly += dt; if (this.fly > 1.4) this.remove(); return; } this.x += Math.cos(this.t * 1.2 + this.p) * 0.6 * dt; this.z += Math.sin(this.t * 1.1 + this.p) * 0.5 * dt; for (const a of g.friends()) if (a.air > 0.25 && hyp(a.x - this.x, a.z - this.z) < 1.35 && a.y + a.h > this.y + 1.9 && a.y < this.y + 4) this.burst_(); if (!this.gone && shotAt(g, this.x, this.y + 2.6, this.z, 0.95, 2.8)) this.burst_(); }
  onBoom(x, z, r) { if (!this.gone && hyp(x - this.x, z - this.z) < r + 1) this.burst_(); }
  burst_() { if (this.gone) return; const g = this.g, n = this.nook.pops?.length || 1; g.sfx('burst', this); ting(g, 6 - n * 2); g.haptic?.(10); confetti(g, this.x, this.y + 3, this.z, 16, [[0xffd23a, 0x4aa8f0, 0x6cc05a][this.k], 0xfffaf0]); this.remove(); }
  draw() { if (this.gone) return; this.m.off[1] = 2.9 + Math.sin(this.t * 2 + this.p) * 0.12 + (this.fly ? this.fly * this.fly * 6 : 0); this.place(); this.shade(0.55, 0.35); this.g.decals.put(D.ring, this.x, this.y, this.z, 0, 1, 1, 0, 0xffe08a, 0.8); }
}
// One of them, found. Jumps for joy, then it comes along.
class Sprite extends Toy {
  constructor(g, o) { super(g, o); this.m = this.add('sprite', { s: 1.05 }); this.lum = [1, 0.85, 0.5, 5]; this.q = 0; this.sx = this.x; this.sz = this.z; this.sy = this.y; g.sfx('found', this); g.sfx('giggle', this); g.haptic?.(24); confetti(g, this.x, this.y + 0.8, this.z, 30); g.combat.ring(this.x, this.y, this.z, 2.8, 0xfff0a0, 0.5); shout(g, ['앗, 들켰다!', 'YOU FOUND ME!'], this, 2.3, 0xfff0a0, 26); }
  update(dt) {
    super.update(dt); const g = this.g, h = g.hero; this.q += dt; if (this.q < 1.75) { this.lift = Math.abs(Math.sin(this.q * 5.4)) * (this.q < 0.6 ? 1.7 : 0.7); return; } const u = clamp((this.q - 1.75) / 0.55); this.x = lerp(this.sx, h.x, u * u); this.z = lerp(this.sz, h.z, u * u); this.lift = Math.sin(u * Math.PI) * 1.6 + u; this.show = 1 - u * 0.75; g.parts.add({ x: this.x, y: this.y + this.lift + 0.6, z: this.z, life: 0.5, size: 0.5, size1: 0.05, f: F.star, color: 0xfff0a0, add: 1, vr: 4 }); if (u >= 1) { this.remove(); g.isle.spriteGot(); }
  }
  draw() { if (this.gone) return; this.place(); const m = this.m; m.rotation.y = this.q < 0.6 ? this.q * 21 : Math.sin(this.t * 6) * 0.35; m.rotation.z = Math.sin(this.t * 11) * 0.12; this.shade(0.5); }
}
addKinds({ bottle: Bottle, cross: Cross, glow: Glow, coinplant: CoinPlant, growberry: Berry, wish: Wish, starbit: StarBit, nook: Nook, loose: Loose, popper: Popper, sprite: Sprite });
void t;
