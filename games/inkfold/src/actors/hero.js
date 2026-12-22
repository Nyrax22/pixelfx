// The player's side: movement, combo attacks, dodge, skills, getting hurt.
import { Actor } from './actor.js';
import { CharModel, clipDur } from '../gfx/models.js';
import { HEROES, skillMul, skillCd } from '../data/heroes.js';
import { SKILLS } from '../combat/skills.js';
import { input } from '../core/input.js';
import { F, D } from '../gfx/fx.js';
import { wrapA, damp, TAU } from '../core/math.js';
import { Script } from '../core/run.js';
import { foldAt } from '../gfx/uniforms.js';
import { newTrait, traitTick, traitSpeed, traitBlock, counterStep, loaded, dodge } from '../combat/traits.js';
import { newPower, powerTick, powerSpeed, powerMove, powerDodge, powerCast, powerGuard, powerHurt } from '../combat/powers.js';

export class Hero extends Actor {
  constructor(g, id, o) {
    const def = HEROES[id]; super(g, new CharModel(def.char), { r: 0.48, ...o }); this.id = id; this.def = def; this.ctl = input; this.team = 'hero'; this.height = def.height; this.state = 'free'; this.act = null; this.cancel = false; this.moveMul = 1; this.armor = 0; this.inv = 0; this.step = 0; this.chain = 0; this.cd = { s1: 0, s2: 0 }; this.cdMax = { s1: 1, s2: 1 }; this.focus = 0; this.rage = 0; this.dodgeT = 9; this.dodgeCd = 0; this.foldT = 9; this.hurtT = 9; this.foot = 0; this.idleT = 0; this.stat = {}; this.turn = 18; this.tr = newTrait(); this.pw = newPower(); this.wear();
  }
  // Is this the one the player steers? The others are led by survival/ally.js.
  get mine() { return this.g.hero === this; }
  // Put the equipped weapon in hand.
  wear() { const w = this.g.weaponOf(this.id), d = this.def; this.m.equip('r', w?.model || { sword: 'g_sword', bow: 'g_crossbow2', staff: 'g_staff', axe: 'g_axe2' }[d.weapon], { grip: d.grip, scale: w?.scale || 1, tint: w?.tint }); if (d.offhand) this.m.equip('l', w?.off || d.offhand[0], { grip: d.offhand[1] }); }
  play(n, o) { this.m.anim.play(n, o); this.clip = n; }
  aim(range = 6, cone = TAU) { // turn to the best target; returns it
    const g = this.g, ix = this.ctl.x, iz = this.ctl.z, dir = ix || iz ? Math.atan2(ix, iz) : this.yaw, pick = this.ctl.pick; let best = null, bs = 1e9; if (pick && !pick.dead && !pick.untouchable && this.distTo(pick) - pick.r < range + 2) { this.yaw = this.yawTo = Math.atan2(pick.x - this.x, pick.z - this.z); return (this.target = pick); } for (const e of g.foes()) { if (e.dead || e.untouchable || e.hidden) continue; const d = this.distTo(e) - e.r; if (d > range) continue; const a = Math.abs(wrapA(Math.atan2(e.x - this.x, e.z - this.z) - dir)); if (a > cone / 2 && d > 1.6) continue; let s = d + a * (ix || iz ? 3.2 : 1.6) + (e.prop ? 6 : 0); if (!g.level.los(this.x, this.z, e.x, e.z, g.flat, this.gy)) s += 9; if (!this.def.ranged && !g.flat && e.y - this.y > 1.9) s += 5; if (s < bs) { bs = s; best = e; } }
    if (best) this.yawTo = Math.atan2(best.x - this.x, best.z - this.z); else if (ix || iz) this.yawTo = dir; this.yaw = this.yawTo; this.target = best; return best;
  }
  do(gen, state = 'busy') { this.act?.stop(); this.state = state; this.cancel = false; this.moveMul = 0; this.armor = 0; this.lean = this.tr.gone = 0; this.act = new Script(gen); this.act.update(0); }
  detach() { /* the script keeps running on its own in the game's runner */ }
  end() { this.act = null; this.state = 'free'; this.moveMul = 1; this.armor = 0; this.cancel = false; this.lean = this.tr.gone = 0; }
  *attackGen(i) {
    const g = this.g, c = counterStep(this) || this.def.combo[i], R = this.def.ranged, q = 1 / (1 + (g.stats(this.id).aspd || 0) + traitSpeed(this) + powerSpeed(this)); this.step = i; const t = this.aim(R ? 13 : 5.2, R ? 5.5 : 4.4); this.play(c.clip, { speed: c.sp / q, from: Math.max(0, c.strike - c.hit * c.sp), fade: 0.05, loop: false }); this.moveMul = R ? 0.35 : 0.12;
    if (!R) { const d = t ? Math.max(0, this.distTo(t) - t.r - 1.1) : 9, v = Math.min(c.lunge, d / c.hit) / q; this.push(Math.sin(this.yaw) * v, Math.cos(this.yaw) * v, c.hit * q); }
    yield Math.max(0.01, c.hit * q - 0.045); const s = c.slash; if (s) { g.slashes.add({ x: 0, y: 1.05, z: 0, yaw: this.yaw, from: s.from, to: s.to, roll: s.roll, r0: 0.7, r1: s.r1 + 0.25, life: c.heavy ? 0.3 : 0.22, follow: this, color: 0xffffff, color2: c.gold ? 0xffc02a : this.rage > 0 || this.tr.boil > 0.5 ? 0xff5a3a : this.def.color, tilt: 0.05 }); g.sfx(c.heavy ? 'swingBig' : 'swing', this); } yield 0.045;
    if (R) { if (c.heavy && g.stats(this.id).pow.chain) g.wave2(this); const big = c.shot && loaded(this); if (c.shot) for (let k = 0; k < c.shot; k++) this.bolt(this.yaw + (k - (c.shot - 1) / 2) * (c.spread || 0), big && k === c.shot >> 1 ? { ...big, m: c.m * big.m } : { m: c.m, kb: c.kb }); else this.orb(c); g.sfx(big ? 'shootBig' : c.shot ? 'shoot' : 'magic', this); if (big) { this.push(-Math.sin(this.yaw) * 4, -Math.cos(this.yaw) * 4, 0.08); if (this.mine) g.e.addKick(-Math.sin(this.yaw), -Math.cos(this.yaw), 0.16); } } else {
      const list = g.combat.arc(this, { range: c.range, arc: c.arc }); let first = true; for (const e of list) { g.combat.hit(this, e, { m: c.m * (first ? 1 : 0.85), kb: c.kb, heavy: c.heavy, status: c.status, kx: Math.sin(this.yaw) + (e.x - this.x) * 0.3, kz: Math.cos(this.yaw) + (e.z - this.z) * 0.3 }); first = false; } g.breakProps(this, c.range, c.arc); if (c.heavy && g.stats(this.id).pow.chain) g.wave2(this); if (c.slam) { const x = this.x + Math.sin(this.yaw) * 1.8, z = this.z + Math.cos(this.yaw) * 1.8; g.combat.shock(x, this.dy, z, 2); g.sfx('slam', this); if (this.mine) g.e.addShake(0.45); } }
    yield Math.max(0, c.next - c.hit) * q; this.cancel = true; this.chain = c.gold ? i : (i + 1) % this.def.combo.length; this.chainT = 0.55; yield (c.end - c.next) * q;
  }
  muzzle(d = 1) { return [this.x + Math.sin(this.yaw) * d, this.z + Math.cos(this.yaw) * d]; }
  shotY() { const t = this.target; return this.y + (t && !this.g.flat && t.y - this.y > 1.5 ? 1.5 : 1.15); }
  bolt(yaw, o = {}) { const g = this.g, [x, z] = this.muzzle(0.9), t = this.target; const s = g.combat.shoot(this, { x, z, y: this.shotY(), yaw, speed: 25, life: 0.62, r: 0.3, model: 'g_arrow', scale: 1.1, color: 0xbdf0cf, homing: 3.2, tr: { f: F.dot, size: 0.24, life: 0.18, every: 0.015, a: 0.6 }, ...o }); if (g.flat && this.id === 'sera') { s.life *= 1.5; s.pierce++; } if (t && !g.flat && t.y - this.y > 1.5) { const T = this.distTo(t) / 25; s.vy = (t.y + 0.4 - s.y) / Math.max(0.1, T); s.grav = 0.001; } return s; }
  orb(c) { const g = this.g, [x, z] = this.muzzle(1), b = c.big; g.combat.shoot(this, { x, z, y: this.shotY(), yaw: this.yaw, speed: b ? 15 : 18, life: 0.85, r: b ? 0.6 : 0.4, orb: b ? 0.62 : 0.4, color: 0xd06ae0, core: 0xffe6ff, m: c.m, kb: c.kb, heavy: c.heavy, homing: b ? 5 : 6, pierce: b ? 2 : 0, sfx: 'magicHit', tr: { f: F.star, size: b ? 0.6 : 0.4, life: 0.3, every: 0.02 } }); }
  *dodgeGen() {
    const ix = this.ctl.x, iz = this.ctl.z, a = ix || iz ? Math.atan2(ix, iz) : this.yaw; this.yaw = this.yawTo = a; this.dodgeT = 0; this.dodgeCd = 0.62; this.inv = Math.max(this.inv, 0.34); this.dx0 = this.x; this.dz0 = this.z; yield* dodge(this, a);
  }
  // The dodge has come to its end.
  landed() { powerDodge(this, this.dx0, this.dz0); }
  *skillGen(k) { const lv = this.g.S.heroes[this.id].sk[k] || 1; yield* SKILLS[this.id][k](this, this.g, skillMul(lv), lv); }
  cast(k) { const g = this.g, sk = this.def.skills[k], lv = g.S.heroes[this.id].sk[k] || 0; if (!lv) { g.toast(['아직 배우지 않은 기술입니다.', 'You have not learned this skill yet.']); return false; } if (k === 'ult') { if (g.ult < 100) { g.sfx('deny'); return false; } g.ult = 0; g.S.st.ults++; g.quests && (g.quests.need = true); g.title3(sk.name, this.def.color); } else { if (this.cd[k] > 0) { g.sfx('deny'); return false; } this.cd[k] = this.cdMax[k] = skillCd(sk.cd, lv) * (1 - (g.stats(this.id).cdr || 0)); } powerCast(this); this.do(this.skillGen(k)); g.track('skill', 1); return true; }

  update(dt) {
    const g = this.g, i = this.ctl, me = this.mine; this.inv -= dt; this.dodgeT += dt; this.dodgeCd -= dt; this.foldT += dt; this.hurtT += dt; this.focus = Math.max(0, this.focus - dt); this.rage = Math.max(0, this.rage - dt); this.chainT = (this.chainT || 0) - dt; traitTick(this, dt); powerTick(this, dt); if (this.chainT <= 0 && this.state === 'free') this.chain = 0;
    if (this.state !== 'dead' && !g.locked) {
      const free = this.state === 'free' || this.cancel; if (i.peek('dodge') && this.dodgeCd <= 0 && (free || this.state === 'busy' && !this.armor && this.inv <= 0 || this.state === 'hit' && this.hurtT > 0.2)) { i.take('dodge'); this.do(this.dodgeGen(), 'dodge'); }
      else if (free) { if (i.take('ult')) this.cast('ult') || 0; else if (i.take('s1')) this.cast('s1'); else if (i.take('s2')) this.cast('s2'); else if (i.peek('attack') || i.held.attack) { if (!(me && g.focusUse && !g.focusUse.soft && i.peek('attack') && g.useNow())) { i.take('attack'); this.do((me && g.isle?.swing(this)) || this.attackGen(this.chain)); } } }
    }
    if (this.act) { this.act.update(dt); if (this.act?.done) this.end(); }
    let sp = 0; if (this.state !== 'dead' && this.state !== 'hit' && !g.locked) { const l = Math.hypot(i.x, i.z); sp = l > 0.12 ? this.def.speed * Math.min(1, l * 1.15) * this.moveMul * (i.k || 1) * (1 + (g.stats(this.id).spd || 0) + powerMove(this)) * (this.slowT > 0 ? 0.6 : 1) * (g.flat ? (g.hid ? 1.3 : 1.1) : 1) : 0; if (sp > 0 && (this.state === 'free' || this.cancel)) { if (this.cancel && l > 0.4 && this.state !== 'dodge') { this.act?.stop(); this.end(); sp = this.def.speed; } this.yawTo = Math.atan2(i.x, i.z); } this.vx = damp(this.vx, (l ? i.x / l : 0) * sp, 16, dt); this.vz = damp(this.vz, (l ? i.z / l : 0) * sp, 16, dt); } else { this.vx = damp(this.vx, 0, 14, dt); this.vz = damp(this.vz, 0, 14, dt); }
    this.slowT = (this.slowT || 0) - dt; const ox = this.x, oz = this.z; this.physics(dt); const v = Math.hypot(this.vx, this.vz); if (me && !g.flat) { this.block = sp > 3 && this.hitWall && !this.hitC && Math.hypot(this.x - ox, this.z - oz) < v * dt * 0.55 ? (this.block || 0) + dt : 0; if (this.block > 0.25) g.nudge = 1.6; }
    if (this.state === 'free') { if (this.air > 0.5) { if (this.clip !== 'Jump_Idle') this.play('Jump_Idle', { fade: 0.12 }); } else if (v > 0.8) { const run = v > 3.4; const c = run ? 'Running_A' : 'Walking_A'; if (this.clip !== c) this.play(c, { fade: 0.12 }); this.m.anim.speed = run ? v / 6.2 : v / 2.4; this.idleT = 0; this.foot -= dt * v; if (this.foot < 0) { this.foot = 2.5; g.sfx(g.flat ? 'step2' : 'step', this, me ? 0.5 : 0.16); if (g.flat && !g.level.dryAt(this.x, this.z, 0)) { if (me) g.wet = true; g.combat.ring(this.x, 0, this.z, 1.15, 0xdff4ff, 0.55, 0.75); } if (!g.flat) g.combat.dust(this.x - Math.sin(this.yaw) * 0.3, this.dy, this.z - Math.cos(this.yaw) * 0.3, 1, 0.7); } } else { const c = g.inCombat ? 'Idle_Combat' : 'Idle'; if (this.clip !== c) this.play(c, { fade: 0.16 }); this.m.anim.speed = 1; } }
    for (const k in this.cd) this.cd[k] = Math.max(0, this.cd[k] - dt);
    if (this.rage > 0 && Math.random() < dt * 22) g.parts.add({ x: this.x + (Math.random() - 0.5) * 1.1, y: this.dy + Math.random() * 1.8, z: this.z + (Math.random() - 0.5) * 0.6, vy: 2.4, life: 0.45, size: 0.5, size1: 0.1, f: F.flame, color: 0xff6a3a, add: 1 }); if (this.focus > 0) g.decals.put(D.ring, this.x, this.gy, this.z, 0, 1.1, 1.1, 0, 0xffd23a, 0.9);
  }
  onLand(v) { if (v > 9) { this.g.combat.dust(this.x, this.dy, this.z, 8, 1.2); this.g.sfx('land', this); this.sq = 0.22; this.g.e.addShake(0.15); if (this.state === 'free') this.clip = null; } }
  // o: dmg (flat amount), kb, heavy, status
  hurt(src, o) {
    const g = this.g; const me = this.mine; if (this.state === 'dead' || g.locked || g.god) return 0; if (me && this.foldT < 0.3 + g.stats(this.id).window && this.hurtT > 0.1 && !o.unavoidable) { g.perfect('flip', src); return 0; } if (this.state === 'dodge' && this.dodgeT < 0.24 && !o.unavoidable) { if (me) g.perfect('dodge', src); return 0; } if (this.inv > 0) return 0; if (g.hid && src?.d && !src.sees) { if (g.S.time > (this.missT || 0)) { this.missT = g.S.time + 0.7; g.over.pop(g.t(['빗나감!', 'MISS!']), this.x, this.y + this.h, this.z, { color: 0xd8c8ff, size: 18, split: false }); } return 0; } if (traitBlock(this, src, o)) return 0;
    const st = g.stats(this.id); if (st.ghost && Math.random() < st.ghost) { this.inv = 0.4; g.over.pop(g.t(['빗나감!', 'MISS!']), this.x, this.y + this.h, this.z, { color: 0xd8c8ff, size: 20, split: false }); g.sfx('smoke', this, 0.6); return 0; } let d = (o.dmg ?? src?.atk ?? 10) * (o.m ?? 1) * (0.94 + Math.random() * 0.12) * (60 / (60 + st.def)); if (o.pct) d = Math.max(4, st.hp * o.pct); if (this.armor) d *= 0.6; if (st.guard3 && !g.flat) d *= 1 - st.guard3; d = powerGuard(this, Math.max(1, Math.round(d * g.diff.dmg * (me ? 1 : 0.6)))); if (d <= 0) { this.inv = 0.4; return 0; } const sv = g.S.heroes[this.id]; sv.hp = Math.max(0, sv.hp - d); if (me) g.run.taken = (g.run.taken || 0) + d; g.over.pop(d, this.x, this.y + this.h, this.z, { color: me ? 0xff6a6a : 0xe8a090, size: me ? 24 : 16, big: me ? 0.4 : 0.1 }); this.flash([1, 0.35, 0.3], 0.12); this.inv = o.multi ? 0.18 : 0.62; this.hurtT = 0; g.sfx('hurt', this, me ? 1 : 0.45); if (me) { g.e.hurt = Math.min(1, 0.45 + d / st.hp); g.e.addShake(o.heavy ? 0.7 : 0.35); g.stop(0.05); g.combat.combo = 0; g.ui.combo(0); g.haptic(o.heavy ? 40 : 20); g.noHit = false; }
    const dx = o.kx ?? this.x - (src?.x ?? this.x), dz = o.kz ?? this.z - (src?.z ?? this.z), l = Math.hypot(dx, dz) || 1; if (o.status?.slow) this.slowT = o.status.slow; if (src?.frost) this.slowT = Math.max(this.slowT, src.frost); if (src?.leech && !src.dead) { src.hp = Math.min(src.maxHp, src.hp + src.maxHp * src.leech); g.over.pop('+', src.x, src.y + src.h, src.z, { color: 0xff7a8a, size: 26, split: false }); } if (me) g.isle?.bruise(d / st.hp); powerHurt(this); if (st.pow.thorn) for (const e of g.combat.arc(this, { range: 3 })) g.combat.hit(this, e, { m: (d * 3) / st.atk, kb: 5, multi: 1 }); if (sv.hp <= 0 && me && st.pow.second && g.secondT <= 0) { g.secondT = 90; sv.hp = Math.round(st.hp * 0.4); this.inv = 2; g.perfect('dodge'); g.toast(['다음 장으로! 다시 일어섰습니다.', 'Next page! You stand back up.']); } if (sv.hp <= 0) { this.die(); return d; }
    if (!this.armor) { this.knock(dx / l, dz / l, (o.kb ?? 5) * 1.1); if (o.heavy || d > st.hp * 0.22) { this.do(this.hitGen(o.heavy), 'hit'); } } return d;
  }
  *hitGen(big) { this.play(big ? 'Hit_B' : 'Hit_A', { speed: 1.6, fade: 0.04, loop: false }); this.moveMul = 0; yield big ? 0.42 : 0.26; }
  die() { this.act?.stop(); this.act = null; this.state = 'dead'; this.play('Death_A', { loop: false, fade: 0.06 }); this.g.onHeroDown(this); }
  revive() { this.end(); this.clip = null; this.inv = 1.5; }
  sync(dt) { super.sync(dt); const u = this.m.mat.uniforms; u.uAlpha.value = this.tr?.gone ? -1 : this.inv > 0 && this.hurtT < 0.7 && this.state !== 'dead' && Math.floor(this.t * 22) & 1 ? 0.55 : 1; }
}
void clipDur; void foldAt;
