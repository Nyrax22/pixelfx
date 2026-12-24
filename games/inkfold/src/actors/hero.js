// The player's side: movement, jumping, combo attacks, dodge, skills, getting hurt.
import { Actor } from './actor.js';
import { CharModel, clipDur } from '../gfx/models.js';
import { HEROES, skillMul, skillCd } from '../data/heroes.js';
import { SKILLS } from '../combat/skills.js';
import { input } from '../core/input.js';
import { F, D } from '../gfx/fx.js';
import { wrapA, damp, TAU } from '../core/math.js';
import { Script } from '../core/run.js';
import { slam } from '../combat/slam.js';
import { settings } from '../core/save.js';
import { WATER_Y } from '../world/map.js';
import { newTrait, traitTick, traitSpeed, traitBlock, counterStep, loaded, dodge } from '../combat/traits.js';
import { newPower, powerTick, powerSpeed, powerMove, powerDodge, powerCast, powerGuard, powerHurt, powerJump, powerLand, powerSky, powerMolt } from '../combat/powers.js';

const TYPES = ['shot_g', 'shot_n', 'shot_m', 'shot_d'], BOLT = { l: 2.6, w: 0.15, c: 0x8fe8b0, c1: 0xf4fff0 }; // what the mage throws, and the trail of a crossbow bolt
const JUMP = 11.4, OUT = 14, UP = 30, DOWN = 40; // speed of a jump, of one out of the water, and what pulls it back
export class Hero extends Actor {
  constructor(g, id, o) {
    const def = HEROES[id]; super(g, new CharModel(def.char), { r: 0.48, ...o }); this.id = id; this.def = def; this.ctl = input; this.team = 'hero'; this.height = def.height; this.state = 'free'; this.act = null; this.cancel = false; this.moveMul = 1; this.armor = 0; this.inv = 0; this.step = 0; this.chain = 0; this.cd = { s1: 0, s2: 0 }; this.cdMax = { s1: 1, s2: 1 }; this.focus = 0; this.rage = 0; this.dodgeT = 9; this.dodgeCd = 0; this.hurtT = 9; this.foot = 0; this.idleT = 0; this.stat = {}; this.turn = 18; this.tr = newTrait(); this.pw = newPower(); this.swims = true; this.reach = 0.6; this.grav = UP; this.fall = DOWN; this.maxFall = 34; this.airT = 0; this.landT = 9; this.leapt = false; this.glide = false; this.block = 0; this.wear();
  }
  // Up to the chest in water. In a boat they stand dry and can fight.
  get swim() { return this.wet && this.air < 0.05 && this.deep === undefined; }
  // Is this the one the player steers? The others are led by survival/ally.js.
  get mine() { return this.g.hero === this; }
  // Put the equipped weapon in hand.
  wear() { const w = this.g.weaponOf(this.id), d = this.def; this.m.equip('r', w?.model || { sword: 'g_sword', bow: 'g_crossbow2', staff: 'g_staff', axe: 'g_axe2' }[d.weapon], { grip: d.grip, scale: w?.scale || 1, tint: w?.tint }); if (d.offhand) this.m.equip('l', w?.off || d.offhand[0], { grip: d.offhand[1] }); }
  play(n, o) { this.m.anim.play(n, o); this.clip = n; }
  aim(range = 6, cone = TAU) { // turn to the best target; returns it
    const g = this.g, ix = this.ctl.x, iz = this.ctl.z, dir = ix || iz ? Math.atan2(ix, iz) : this.yaw, pick = this.ctl.pick; let best = null, bs = 1e9; if (pick && !pick.dead && !pick.untouchable && this.distTo(pick) - pick.r < range + 2) { this.yaw = this.yawTo = Math.atan2(pick.x - this.x, pick.z - this.z); return (this.target = pick); } for (const e of g.foes()) { if (e.dead || e.untouchable || e.hidden) continue; const d = this.distTo(e) - e.r; if (d > range) continue; const a = Math.abs(wrapA(Math.atan2(e.x - this.x, e.z - this.z) - dir)); const tame = e.d?.game && !e.aggro; if (tame ? a > 0.6 : a > cone / 2 && d > 1.6) continue; let s = d + a * (ix || iz ? 3.2 : 1.6) + (e.prop ? 6 : 0) + (tame ? 7 : 0); if (!g.level.los(this.x, this.z, e.x, e.z, this.y)) s += 9; if (!this.def.ranged && e.y - this.y > 1.9) s += 5; if (s < bs) { bs = s; best = e; } }
    if (best) this.yawTo = Math.atan2(best.x - this.x, best.z - this.z); else if (ix || iz) this.yawTo = dir; this.yaw = this.yawTo; this.target = best; return best;
  }
  do(gen, state = 'busy') { this.act?.stop(); this.grav = UP; this.fall = DOWN; this.state = state; this.cancel = false; this.moveMul = 0; this.armor = 0; this.lean = this.tr.gone = 0; this.act = new Script(gen); this.act.update(0); }
  detach() { /* the script keeps running on its own in the game's runner */ }
  end() { this.act = null; this.state = 'free'; this.grav = UP; this.fall = DOWN; this.moveMul = 1; this.armor = 0; this.cancel = false; this.lean = this.tr.gone = 0; }
  *attackGen(i) {
    const g = this.g, c = counterStep(this) || this.def.combo[i], R = this.def.ranged, q = 1 / (1 + (g.stats(this.id).aspd || 0) + traitSpeed(this) + powerSpeed(this)); this.step = i; const t = this.aim(R ? 13 : 5.2, R ? 5.5 : 4.4); this.play(c.clip, { speed: c.sp / q, from: Math.max(0, c.strike - c.hit * c.sp), fade: 0.05, loop: false }); this.moveMul = R ? 0.35 : 0.12;
    if (!R) { const d = t ? Math.max(0, this.distTo(t) - t.r - 1.1) : 9, v = Math.min(c.lunge, d / c.hit) / q; this.push(Math.sin(this.yaw) * v, Math.cos(this.yaw) * v, c.hit * q); }
    yield Math.max(0.01, c.hit * q - 0.045); const s = c.slash; if (s) { g.slashes.add({ x: 0, y: 1.05, z: 0, yaw: this.yaw, from: s.from, to: s.to, roll: s.roll, r0: 0.7, r1: s.r1 + 0.25, life: c.heavy ? 0.3 : 0.22, follow: this, color: 0xffffff, color2: c.gold ? 0xffc02a : this.rage > 0 || this.tr.boil > 0.5 ? 0xff5a3a : this.def.color, tilt: 0.05 }); g.sfx(c.heavy ? 'swingBig' : 'swing', this); } yield 0.045;
    if (R) { if (c.heavy && g.stats(this.id).pow.chain) g.wave2(this); const big = c.shot && loaded(this); if (c.shot) for (let k = 0; k < c.shot; k++) this.bolt(this.yaw + (k - (c.shot - 1) / 2) * (c.spread || 0), big && k === c.shot >> 1 ? { ...big, m: c.m * big.m } : { m: c.m, kb: c.kb }); else this.orb(c); g.sfx(big ? 'shootBig' : c.shot ? 'shoot' : 'magic', this); if (big) { this.push(-Math.sin(this.yaw) * 4, -Math.cos(this.yaw) * 4, 0.08); if (this.mine) g.e.addKick(-Math.sin(this.yaw), -Math.cos(this.yaw), 0.16); } } else {
      const list = g.combat.arc(this, { range: c.range, arc: c.arc }); let first = true; for (const e of list) { g.combat.hit(this, e, { m: c.m * (first ? 1 : 0.85), kb: c.kb, heavy: c.heavy, status: c.status, kx: Math.sin(this.yaw) + (e.x - this.x) * 0.3, kz: Math.cos(this.yaw) + (e.z - this.z) * 0.3 }); first = false; } g.breakProps(this, c.range, c.arc); if (c.heavy && g.stats(this.id).pow.chain) g.wave2(this); if (c.slam) { const x = this.x + Math.sin(this.yaw) * 1.8, z = this.z + Math.cos(this.yaw) * 1.8; g.combat.shock(x, this.dy, z, 2); g.sfx('slam', this); if (this.mine) g.e.addShake(0.45); } }
    yield Math.max(0, c.next - c.hit) * q; this.cancel = true; this.chain = c.gold ? i : (i + 1) % this.def.combo.length; this.chainT = 0.55; yield (c.end - c.next) * q;
  }
  muzzle(d = 1) { return [this.x + Math.sin(this.yaw) * d, this.z + Math.cos(this.yaw) * d]; }
  shotY() { const t = this.target; return this.y + (t && t.y - this.y > 1.5 ? 1.5 : 1.15); }
  bolt(yaw, o = {}) { const g = this.g, [x, z] = this.muzzle(0.9), t = this.target; const s = g.combat.shoot(this, { x, z, y: this.shotY(), yaw, speed: 25, life: 0.62, r: 0.3, model: 'g_arrow', scale: 1.6, color: 0xbdf0cf, homing: 3.2, tail: BOLT, tr: { f: F.spark6, size: 0.26, life: 0.26, every: 0.03, a: 0.8, color: 0xe6ffd8 }, ...o }); g.combat.muzzle(x, s.y, z, yaw, o.color ?? 0xa8f0c0, o.heavy ? 1.5 : 0.8); if (t && Math.abs(t.y - this.y) > 1.2) { const T = this.distTo(t) / 25; s.vy = (t.y + Math.min(0.9, t.h * 0.4) - s.y) / Math.max(0.1, T); s.grav = 0.001; } else if (o.down) { s.vy = -9; s.grav = 0.001; } return s; }
  // A block of type, fresh from the press: it tumbles through the air and drips ink on the way.
  orb(c) {
    const g = this.g, [x, z] = this.muzzle(1), b = c.big, y = this.shotY(), n = (this.typeN = ((this.typeN ?? -1) + 1) % 4); g.combat.muzzle(x, y, z, this.yaw, 0xd06ae0, b ? 1.5 : 0.9);
    const s = g.combat.shoot(this, { x, z, y, yaw: this.yaw, speed: b ? 15 : 18, life: 0.85, r: b ? 0.6 : 0.4, model: TYPES[n], scale: b ? 0.6 : 0.4, spin: b ? 9 : 13, color: 0xd06ae0, tail: b ? { l: 3, w: 0.3, c: 0xc04ae8, c1: 0xffe0ff } : { l: 2.3, w: 0.21, c: 0xc04ae8, c1: 0xffe0ff }, m: c.m, kb: c.kb, heavy: c.heavy, homing: b ? 5 : 6, pierce: b ? 2 : 0, sfx: 'magicHit', tr: { f: F.drop, size: b ? 0.42 : 0.3, life: 0.42, every: 0.028, color: 0x4a2470, add: 0, a: 0.95 } }); return s;
  }
  *dodgeGen() {
    const ix = this.ctl.x, iz = this.ctl.z, a = ix || iz ? Math.atan2(ix, iz) : this.yaw; this.yaw = this.yawTo = a; this.dodgeT = 0; this.dodgeCd = 0.62 * (1 - (this.g.stats(this.id).dodge || 0)); this.inv = Math.max(this.inv, 0.34); this.dx0 = this.x; this.dz0 = this.z; yield* dodge(this, a);
  }
  // Off the ground, out of the water, or on paper wings once more in the air.
  jump() {
    const g = this.g, me = this.mine, swim = this.wet && this.air < 0.05; if (this.air > 0.05 && (this.airT > 0.12 || this.leapt)) { if (!this.glide && powerSky(this)) { this.act?.stop(); this.end(); this.leapt = true; this.vair = 10.6; this.sq = -0.14; this.play('Jump_Start', { speed: 2.4, fade: 0.04, loop: false }); if (me) g.track('jump'); return true; } if (!g.isle?.wings || this.glide) return false; this.glide = true; this.vair = Math.max(this.vair, 6.5); this.act?.stop(); this.end(); this.clip = null; g.sfx('gust', this, me ? 0.6 : 0.2); return true; }
    if (this.act) { this.act.stop(); this.end(); } this.vair = swim ? OUT : JUMP; this.leapt = true; this.glide = false; this.block = 0; this.sq = -0.14; this.play('Jump_Start', { speed: 2.4, fade: 0.04, loop: false }); g.sfx('jump', this, me ? 0.8 : 0.25); if (swim) { g.combat.ink(this.x, WATER_Y, this.z, 10, 0xa8ecf0, 0.9); g.sfx('splash', this, me ? 0.4 : 0.15); } else g.combat.dust(this.x, this.gy, this.z, 4, 0.9); if (me) g.track('jump'); powerJump(this); return true;
  }
  // The dodge has come to its end.
  landed() { powerDodge(this, this.dx0, this.dz0); }
  *skillGen(k) { const lv = this.g.S.heroes[this.id].sk[k] || 1; yield* SKILLS[this.id][k](this, this.g, skillMul(lv), lv); }
  cast(k) { const g = this.g, me = this.mine, sk = this.def.skills[k], lv = g.S.heroes[this.id].sk[k] || 0; if (!lv) { if (me) g.toast(['아직 배우지 않은 기술입니다.', 'You have not learned this skill yet.']); return false; } if (k === 'ult') { const q = me ? g : this.ctl; if (q.ult < 100) { if (me) g.sfx('deny'); return false; } q.ult = 0; if (me) { g.S.st.ults++; g.quests && (g.quests.need = true); g.title3(sk.name, this.def.color); } } else { if (this.cd[k] > 0) { if (me) g.sfx('deny'); return false; } this.cd[k] = this.cdMax[k] = skillCd(sk.cd, lv) * (1 - (g.stats(this.id).cdr || 0)); } powerCast(this); this.do(this.skillGen(k)); if (me) g.track('skill', 1); else this.ctl.shout?.(sk.name); return true; }

  update(dt) {
    const g = this.g, i = this.ctl, me = this.mine; this.inv -= dt; this.dodgeT += dt; this.dodgeCd -= dt; this.hurtT += dt; this.airT = this.air > 0.05 ? this.airT + dt : 0; this.landT = this.air > 0.3 ? 0 : this.landT + dt; this.focus = Math.max(0, this.focus - dt); this.rage = Math.max(0, this.rage - dt); this.chainT = (this.chainT || 0) - dt; traitTick(this, dt); powerTick(this, dt); if (this.chainT <= 0 && this.state === 'free') this.chain = 0;
    if (this.state !== 'dead' && !g.locked) {
      const free = this.state === 'free' || this.cancel, swim = this.swim; if (i.peek('jump') && (free || this.state === 'dodge' && this.dodgeT > 0.18) && this.jump()) i.take('jump');
      else if (swim) { for (const k of ['attack', 'dodge', 's1', 's2', 'ult']) if (i.peek(k)) { i.take(k); if (me && !(k === 'attack' && g.useNow())) g.hint('swim'); } }
      else if (i.peek('dodge') && this.dodgeCd <= 0 && (free || this.state === 'busy' && !this.armor && this.inv <= 0 || this.state === 'hit' && this.hurtT > 0.2)) { i.take('dodge'); this.do(this.dodgeGen(), 'dodge'); }
      else if (free) { if (i.take('ult')) this.cast('ult') || 0; else if (i.take('s1')) this.cast('s1'); else if (i.take('s2')) this.cast('s2'); else if (this.air > 0.45) { if (i.peek('attack')) { i.take('attack'); this.do(slam(this)); } } else if (i.peek('attack') || i.held.attack) { if (!(me && g.focusUse && !g.focusUse.soft && i.peek('attack') && g.useNow())) { i.take('attack'); this.do((me && g.isle?.swing(this)) || this.attackGen(this.chain)); } } }
    }
    if (this.act) { this.act.update(dt); if (this.act?.done) this.end(); }
    let sp = 0; if (this.state !== 'dead' && this.state !== 'hit' && !g.locked) { const l = Math.hypot(i.x, i.z); sp = l > 0.12 ? this.def.speed * Math.min(1, l * 1.15) * this.moveMul * (i.k || 1) * (1 + (g.stats(this.id).spd || 0) + powerMove(this)) * (this.slowT > 0 ? 0.6 : 1) * (this.wet && this.air < 0.05 ? (this.deep === undefined ? 0.52 : 1.55) : 1) : 0; if (sp > 0 && (this.state === 'free' || this.cancel)) { if (this.cancel && l > 0.4 && this.state !== 'dodge') { this.act?.stop(); this.end(); sp = this.def.speed; } this.yawTo = Math.atan2(i.x, i.z); } this.vx = damp(this.vx, (l ? i.x / l : 0) * sp, 16, dt); this.vz = damp(this.vz, (l ? i.z / l : 0) * sp, 16, dt); } else { this.vx = damp(this.vx, 0, 14, dt); this.vz = damp(this.vz, 0, 14, dt); }
    this.slowT = (this.slowT || 0) - dt; const ox = this.x, oz = this.z; this.maxFall = this.glide ? 2.4 : 34; this.physics(dt); const v = Math.hypot(this.vx, this.vz), l = Math.hypot(i.x, i.z);
    // Someone who keeps walking against a step hops up by themselves.
    this.block = sp > 1.5 && l > 0.4 && this.hitWall && !this.hitC && this.air < 0.05 && Math.hypot(this.x - ox, this.z - oz) < v * dt * 0.6 ? this.block + dt : 0; if (this.block > 0.13) { this.block = 0; if ((!me || settings.hop !== 0) && g.level.ledge(this, i.x / l, i.z / l, this.wet ? 2.05 - this.gy : undefined) !== null) this.jump(); }
    if (this.wet && this.air < 0.05) { this.foot -= dt * (0.6 + v); if (this.foot < 0) { this.foot = 2.2; g.combat.ring(this.x, WATER_Y + 0.02, this.z, 1.3, 0xdff4ff, 0.7, 0.7); if (v > 1 && this.deep === undefined) g.sfx('stroke', this, me ? 0.5 : 0.15); } }
    if (this.state === 'free') { if (this.air > 0.3 || this.vair > 0) { if (this.clip !== 'Jump_Idle' && !(this.clip === 'Jump_Start' && this.airT < 0.24)) this.play('Jump_Idle', { fade: 0.12 }); } else if (this.swim) { const c = v > 0.8 ? 'Running_A' : 'Jump_Idle'; if (this.clip !== c) this.play(c, { fade: 0.2 }); this.m.anim.speed = v > 0.8 ? 0.55 : 0.6; } else if (this.wet) { if (this.clip !== 'Idle') this.play('Idle', { fade: 0.16 }); this.m.anim.speed = 1; } else if (v > 0.8) { const run = v > 3.4; const c = run ? 'Running_A' : 'Walking_A'; if (this.clip !== c) this.play(c, { fade: 0.12 }); this.m.anim.speed = run ? v / 6.2 : v / 2.4; this.idleT = 0; this.foot -= dt * v; if (this.foot < 0) { this.foot = 2.5; g.sfx(g.isle?.footing(this) || 'step', this, me ? (run ? 0.8 : 0.6) : 0.26); g.combat.dust(this.x - Math.sin(this.yaw) * 0.3, this.dy, this.z - Math.cos(this.yaw) * 0.3, 1, 0.7); } } else { const c = g.inCombat ? 'Idle_Combat' : 'Idle'; if (this.clip !== c) this.play(c, { fade: 0.16 }); this.m.anim.speed = 1; } }
    for (const k in this.cd) this.cd[k] = Math.max(0, this.cd[k] - dt);
    if (this.toxic > 0 && !g.locked) this.sick(dt);
    if (this.rage > 0 && Math.random() < dt * 22) g.parts.add({ x: this.x + (Math.random() - 0.5) * 1.1, y: this.dy + Math.random() * 1.8, z: this.z + (Math.random() - 0.5) * 0.6, vy: 2.4, life: 0.45, size: 0.5, size1: 0.1, f: F.flame, color: 0xff6a3a, add: 1 }); if (this.focus > 0) g.decals.put(D.ring, this.x, this.gy, this.z, 0, 1.1, 1.1, 0, 0xffd23a, 0.9);
  }
  onLand(v) {
    const g = this.g, me = this.mine, leapt = this.leapt; this.leapt = this.glide = false; if (this.wet) { if (v > 4 && this.deep === undefined) { g.combat.ink(this.x, WATER_Y, this.z, 14, 0xa8ecf0, 1.2); g.combat.ring(this.x, WATER_Y + 0.02, this.z, 2.4, 0xdff4ff, 0.6, 0.8); g.sfx('splash', this, me ? 0.7 : 0.2); } this.clip = this.state === 'free' ? null : this.clip; return; }
    if (v > 7) { const hard = v > 17; g.combat.dust(this.x, this.gy, this.z, hard ? 9 : 4, hard ? 1.3 : 0.9); g.sfx('land', this, (hard ? 1 : 0.5) * (me ? 1 : 0.3)); g.sfx(g.isle?.footing(this) || 'step', this, me ? 1.3 : 0.4); this.sq = hard ? 0.26 : 0.16; if (hard && me) g.e.addShake(0.18); if (this.state === 'free') this.clip = null; } if (leapt) powerLand(this);
  }
  // o: dmg (flat amount), kb, heavy, status
  hurt(src, o) { this.struck = this.g.S.time;
    const g = this.g; const me = this.mine; if (this.state === 'dead' || g.locked || g.god) return 0; if (o.low && this.air > 0.5 && !o.unavoidable) { if (me) g.perfect('jump', src); return 0; } if (this.state === 'dodge' && this.dodgeT < 0.24 + g.stats(this.id).window && !o.unavoidable) { if (me) g.perfect('dodge', src); return 0; } if (this.inv > 0) return 0; if (traitBlock(this, src, o)) return 0;
    const st = g.stats(this.id); if (st.ghost && Math.random() < st.ghost) { this.inv = 0.4; g.over.pop(g.t(['빗나감!', 'MISS!']), this.x, this.y + this.h, this.z, { color: 0xd8c8ff, size: 20, split: false }); g.sfx('smoke', this, 0.6); return 0; } let d = (o.dmg ?? src?.atk ?? 10) * (o.m ?? 1) * (0.94 + Math.random() * 0.12) * (60 / (60 + st.def)); if (o.pct) d = Math.max(4, st.hp * o.pct); if (this.armor) d *= 0.6; if (st.tough) d *= 1 - st.tough; d = powerGuard(this, Math.max(1, Math.round(d * g.diff.dmg * (me ? 1 : 0.6)))); if (d <= 0) { this.inv = 0.4; return 0; } const sv = g.S.heroes[this.id]; sv.hp = Math.max(0, sv.hp - d); if (me) g.run.taken = (g.run.taken || 0) + d; g.over.pop(d, this.x, this.y + this.h, this.z, { color: me ? 0xff6a6a : 0xe8a090, size: me ? 24 : 16, big: me ? 0.4 : 0.1 }); this.flash([1, 0.35, 0.3], 0.12); this.inv = o.multi ? 0.18 : 0.62; this.hurtT = 0; g.sfx('hurt', this, me ? 1 : 0.45); if (me) { g.e.hurt = Math.min(1, 0.45 + d / st.hp); g.e.addShake(o.heavy ? 0.7 : 0.35); g.stop(0.05); g.combat.combo = 0; g.ui.combo(0); g.haptic(o.heavy ? 40 : 20); g.noHit = false; }
    const dx = o.kx ?? this.x - (src?.x ?? this.x), dz = o.kz ?? this.z - (src?.z ?? this.z), l = Math.hypot(dx, dz) || 1; if (o.status?.slow) this.slowT = o.status.slow; if (o.status?.poison) { if (!(this.toxic > 0)) this.toxT = 0.8; this.toxic = Math.max(this.toxic || 0, o.status.poison); if (me) g.hint('poison'); } if (src?.frost) this.slowT = Math.max(this.slowT, src.frost); if (src?.leech && !src.dead) { src.hp = Math.min(src.maxHp, src.hp + src.maxHp * src.leech); g.over.pop('+', src.x, src.y + src.h, src.z, { color: 0xff7a8a, size: 26, split: false }); } if (me) g.isle?.bruise(d / st.hp); powerHurt(this); if (st.pow.thorn) for (const e of g.combat.arc(this, { range: 3 })) g.combat.hit(this, e, { m: (d * 3) / st.atk, kb: 5, multi: 1 }); if (sv.hp <= 0 && me && st.pow.second && g.secondT <= 0) { g.secondT = 90; sv.hp = Math.round(st.hp * 0.4); this.inv = 2; g.perfect('dodge'); g.toast(['다음 장으로! 다시 일어섰습니다.', 'Next page! You stand back up.']); } if (sv.hp <= 0 && me && st.pow.molt && g.isle && g.isle.sv.molt !== g.isle.sv.day) { g.isle.sv.molt = g.isle.sv.day; sv.hp = Math.round(st.hp * 0.4); this.inv = 2.2; powerMolt(this); g.toast(['허물을 벗고 버텼습니다! 내일 다시 벗을 수 있습니다.', 'You shed your skin and stand! It grows back by tomorrow.']); } if (sv.hp <= 0) { this.die(); return d; }
    if (!this.armor) { this.knock(dx / l, dz / l, (o.kb ?? 5) * 1.1); if (o.heavy || d > st.hp * 0.22) { this.do(this.hitGen(o.heavy), 'hit'); } } return d;
  }
  // Poison gnaws at one until it wears off or something is eaten. It never takes the last of anyone's health.
  sick(dt) {
    const g = this.g, R = Math.random; this.toxic -= dt; this.toxT -= dt; if (this.state === 'dead') { this.toxic = 0; return; } if (R() < dt * 9) g.parts.add({ x: this.x + (R() - 0.5) * 0.9, y: this.dy + 0.5 + R() * 1.5, z: this.z + (R() - 0.5) * 0.5, vy: 0.9, life: 0.8, size: 0.16, size1: 0.3, f: F.bubble, color: 0xa8d04a, a: 0.9 });
    if (this.toxT > 0) return; this.toxT = 1; const S = g.S.heroes[this.id], d = Math.min(Math.max(1, Math.round(g.stats(this.id).hp * 0.022)), Math.ceil(S.hp) - 1); if (d <= 0) return; S.hp -= d; this.flash([0.6, 1, 0.3], 0.14); g.over.pop(d, this.x, this.y + this.h, this.z, { color: 0xa8d85a, size: this.mine ? 20 : 14, split: false });
  }
  cure() { if (!(this.toxic > 0)) return; this.toxic = 0; this.g.over.pop(this.g.t(['해독!', 'Cured!']), this.x, this.y + this.h + 0.3, this.z, { color: 0xc8f08a, size: 22, split: false }); }
  *hitGen(big) { this.play(big ? 'Hit_B' : 'Hit_A', { speed: 1.6, fade: 0.04, loop: false }); this.moveMul = 0; yield big ? 0.42 : 0.26; }
  die() { this.act?.stop(); this.act = null; this.state = 'dead'; this.play('Death_A', { loop: false, fade: 0.06 }); this.g.onHeroDown(this); }
  revive() { this.end(); this.clip = null; this.inv = 1.5; }
  sync(dt) { super.sync(dt); const u = this.m.mat.uniforms; u.uAlpha.value = this.tr?.gone ? -1 : this.inv > 0 && this.hurtT < 0.7 && this.state !== 'dead' && Math.floor(this.t * 22) & 1 ? 0.55 : 1; }
}
void clipDur;
