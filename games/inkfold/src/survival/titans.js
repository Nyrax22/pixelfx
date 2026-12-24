// The stone statues that stand in every land. One touch, the stone bursts, and what slept in it wakes up.
import { Thing, addKinds } from '../world/things.js';
import { BOSSES } from '../actors/boss.js';
import { Titan, TITANS } from '../actors/titans.js';
import { EYE, STAND, rockOf } from '../gfx/statue.js';
import { LOOKS } from '../gfx/looks.js';
import { meta } from '../gfx/models.js';
import { rollItem } from '../data/items.js';
import { D, F } from '../gfx/fx.js';
import { josa, t } from '../core/i18n.js';
import { TAU, clamp, damp, easeOutBack } from '../core/math.js';
import { Isle } from './isle.js';

const R = Math.random, ri = (a, b) => a + Math.floor(R() * (b - a + 1)), REST = 4; // days until a fallen statue stands again
// How large its plinth is, and how far it is lifted off it.
const BASE = { irontusk: [1.2, 0], inkstag: [1.15, 0], warden: [1.3, 0], titan: [1.45, 0], widow: [1.45, 0], whitewolf: [1.2, 0], storm: [1.25, 0.9], serpentFire: [1.15, 0], general: [1.05, 0] };
// Which way each looks: turned a little, so that one sees whom one is dealing with.
const FACE = { irontusk: 0.85, inkstag: 0.75, warden: 0.5, titan: 0.12, widow: 0.55, whitewolf: 0.8, storm: 0.45, serpentFire: 0.2, general: 0.35 };
// What each of them leaves behind besides gear: what its body is made of, and what its land is rich in.
const SPOIL = { irontusk: [['hide', 4], ['meat', 3], ['copper', 6]], inkstag: [['hide', 5], ['ink', 3], ['feather', 3]], warden: [['hide', 7], ['wood', 14], ['iron', 4]], titan: [['iron', 5], ['silver', 3], ['jelly', 6]], widow: [['fiber', 14], ['silver', 5], ['bone', 5]], whitewolf: [['hide', 6], ['silver', 6], ['crystal', 2]], storm: [['feather', 10], ['star', 2], ['crystal', 2]], serpentFire: [['coal', 12], ['star', 3], ['ink', 5]], general: [['iron', 12], ['silver', 7], ['star', 3]] };
const SONG = { irontusk: 'boss_mountain', inkstag: 'boss_craneQueen', warden: 'boss_frogKing', titan: 'boss_frogKing', widow: 'boss_librarian', whitewolf: 'boss_craneQueen', storm: 'boss_craneQueen', serpentFire: 'boss_emberBloom', general: 'boss_king' };
const css = (c) => [((c >> 16) & 255) / 255, ((c >> 8) & 255) / 255, (c & 255) / 255];

class Sleeper extends Thing {
  constructor(g, o) {
    super(g, o); const k = this.k, p = (this.p = o.poi), b = (this.land = p.sea ? 6 : p.b), [ps, up] = BASE[k], c = css(EYE[k]); this.B = BOSSES[k]; this.ps = ps; this.sc = this.B.s * (LOOKS[k].s || 1); this.top = 0.8 * ps + up; this.r = FACE[k] * (p.x & 1 ? 1 : -1);
    this.base = this.add('plinth_' + b, { s: ps }); this.sign = this.add('plinth_sign', { s: ps, tint: EYE[k] }); this.fig = this.add(`statue_${k}_${b}`, { y: this.top, s: this.sc }); this.rub = this.add('ruin_b_' + b, { y: 0.76 * ps, x: -0.2, s: ps * 0.86 });
    this.solid('plinth_' + b, ps, { h: 5 }); this.useR = this.c.r + 1.5; this.verb = ['깨우기', 'Wake it']; this.glow = [c[0] * 1.3, c[1] * 1.3, c[2] * 1.3, 9]; this.H = this.top + meta(`statue_${k}_${b}`).max[1] * this.sc;
  }
  get up() { return (this.g.isle.sv.fell?.[this.p.id] || 0) <= this.g.isle.sv.day; }
  get ready() { return this.up && !this.fightOn; }
  get lum() { return this.ready ? this.glow : null; }
  get wins() { return this.g.isle.sv.slain?.[this.k] || 0; }
  lvl() { return this.g.isle.sleepLv(this.p); }
  update(dt) {
    super.update(dt); if (!this.ready) return; const g = this.g, h = g.hero, d = Math.hypot(h.x - this.x, h.z - this.z); if (d > 40) return; const c = EYE[this.k];
    if (R() < dt * 7) { const a = R() * TAU, r = this.ps * (1.7 + R() * 1.2); g.parts.add({ x: this.x + Math.cos(a) * r, y: this.y + 0.3, z: this.z + Math.sin(a) * r, vy: 0.9 + R(), life: 1.7, size: 0.26, size1: 0.05, f: F.dot, color: c, add: 1 }); }
    if (g.boss || g.locked) return; if (d < 15) g.sight = { x: this.x, z: this.z, zoom: clamp(0.86 + this.H * 0.045, 1.04, 1.24) }; if (d < 20 && !this.seen) { this.seen = 1; g.hint('sleeper'); }
  }
  canUse() { return this.ready && !this.g.boss && Math.abs(this.g.hero.gy - this.y) < 2; }
  use() {
    const g = this.g, lv = this.lvl(), hard = lv - g.S.lvl > 4, n = this.B.name, w = this.wins, a = [`${n[0]}(Lv.${lv})${josa(n[0], '을', '를').slice(n[0].length)} 깨울까요?`, `Wake ${n[1]} (Lv.${lv})?`], b = hard ? ['지금은 벅찬 상대입니다.', 'This will be a hard fight.'] : w ? this.B.info : ['쓰러뜨리면 세상에 하나뿐인 장비를 얻습니다.', 'Beat it for a one-of-a-kind piece of gear.'];
    g.ui.confirm(`${t(a)}\n${t(b)}`, t(['깨우기', 'Wake it']), () => { if (!this.canUse()) return; this.fightOn = true; g.run_(this.fight()); });
  }
  // Back to stone, whatever was going on.
  reset() {
    if (!this.fightOn) return; const g = this.g, b = this.b; this.fightOn = false; this.out = this.down = 0; this.jit = 0; this.b = null; if (this.c) this.c.off = false; if (b && !b.gone) { b.brain?.stop(); b.cancelTele(); b.remove(); b.dead = true; } if (g.boss === b) g.boss = null; g.ui.boss(null); g.camZoom = null; g.audio?.music(g.isle?.song(), 2);
  }
  *fight() {
    const g = this.g, I = g.isle, k = this.k, lv = this.lvl(); g.save(); g.run.taken = 0; const b = (this.b = new Titan(g, k, { level: lv, x: this.x, z: this.z, center: { x: this.x, z: this.z }, atkMul: 2, hpMul: g.diff.hp * 1.4 * (1 + 0.4 * I.squad.length), rock: rockOf(this.land) })); b.freeze(STAND[k], this.top); b.yaw = b.yawTo = this.r; b.visible = false; b.shA = 0; g.enemies.push(b); b.loot = () => this.won(b, lv);
    yield* g.scene(this.wake(b)); if (!this.fightOn || b.dead) return; b.begin(); for (const m of I.squad) if (Math.hypot(m.x - this.x, m.z - this.z) > 20) m.ctl.rejoin();
    let away = 0; while (!b.dead) { const h = g.hero; away = h.state !== 'dead' && Math.hypot(h.x - this.x, h.z - this.z) > 46 ? away + g.dt : 0; if (away > 2.5) { this.reset(); g.toast([`${josa(this.B.name[0], '이', '가')} 다시 돌이 되었습니다.`, `${this.B.name[1]} has turned back to stone.`], 'hour'); return; } yield; }
  }
  // The stone trembles, cracks, and falls off. Shorter when it is not the first try.
  *wake(b) {
    const g = this.g, { x, y, z } = this, c = EYE[this.k], again = this.tried, r = this.ps * 2, cols = [0x7d7a74, 0xa39d92, 0xc2bbab, 0x5f5c58]; this.tried = 1; g.ui.hush(); g.ui.unhint('sleeper'); g.audio?.music(null, 0.7); g.hero.face(x, z); g.camAt = { x, z: z + 0.6, y: y + this.H * 0.44, k: 1 }; g.camZoom = clamp((this.H * 0.74 + this.ps * 3) / 9.4, 0.62, 1.3);
    try {
      const T = again ? 0.6 : 1.5; let snd = 0; for (let q = 0; q < T; q += g.dt) { const k = q / T; this.jit = 0.02 + 0.1 * k * k; this.hot = k; snd -= g.dt; if (snd <= 0) { snd = 0.34 - 0.2 * k; g.sfx('mine', this, 0.25 + k * 0.5); g.e.addShake(0.1 + k * 0.25); if (k > 0.35) g.combat.scatter({ x: x + (R() - 0.5) * r, y: y + this.top + R() * (this.H - this.top) * 0.8, z: z + r * 0.3, gy: y, dy: y + 1, r: 0.5, s: 1.1, h: 1, d: { mat: 'stone', cols } }, 3); } if (R() < g.dt * 26) g.parts.add({ x: x + (R() - 0.5) * r * 1.6, y: y + this.top + R() * (this.H - this.top), z: z + (R() - 0.5) * r, vy: -2.4, grav: 7, floor: y, life: 1, size: 0.12 + R() * 0.16, f: R() < 0.5 ? F.cube : F.puff, color: cols[ri(0, 3)], a: 0.9, vr: 6 }); if (R() < g.dt * 18 * k) g.parts.add({ x: x + (R() - 0.5) * r * 1.4, y: y + this.top + R() * (this.H - this.top) * 0.8, z: z + r * 0.4, life: 0.5, size: 1.2, size1: 0.2, f: F.spark6, color: c, add: 1 }); yield; }
      this.jit = 0; this.out = 1; b.visible = true; b.shA = 1; const m = this.top + (this.H - this.top) * 0.5; for (const f of [0.25, 0.6, 0.9]) g.combat.scatter({ x, y: y + this.top + (this.H - this.top) * f, z, gy: y, dy: y + this.top, r: b.r + 0.3, s: 2, h: 1.4, d: { mat: 'stone', cols } }, 16); g.sfx('crumble', this); g.sfx('break', this); g.sfx('boom', this, 0.6); g.flash(0.4); g.e.addShake(0.9); g.light(x, y + m, z + 1.5, 16, c, 0.7); g.combat.ring(x, y, z, 8, c, 0.7); g.combat.dust(x, y, z, 18, 2.2, 0xb8b0a4);
      b.animRate = 1; b.pose('roar', 1.5); b.call(1.2); g.sfx('bossRoar', b); g.ui.region(this.B.name, this.B.sub, 1); for (let q = 0; q < 1.15; q += g.dt) { b.crust = 1 - clamp((q - 0.1) / 0.8); b.dress(); if (R() < g.dt * 30 * b.crust) g.parts.add({ x: x + (R() - 0.5) * r, y: y + this.top + R() * b.h, z: z + (R() - 0.5) * r * 0.6, vy: -1, grav: 12, floor: y, life: 0.8, size: 0.14 + R() * 0.2, f: F.cube, color: cols[ri(0, 3)], vr: 8 }); yield; }
      this.down = 1; if (this.c) this.c.off = true; b.held = false; g.sfx('gate', this, 0.7); if (!b.fly) { b.vair = 4; yield () => b.air <= 0; b.sq = 0.24; g.sfx('slam', b); g.e.addShake(0.8); g.combat.shock(b.x, b.gy, b.z, 5); } yield 0.35; g.audio?.music(SONG[this.k], 0.3);
    } finally { g.camZoom = null; this.hot = 0; }
  }
  won(b, lv) {
    const g = this.g, I = g.isle, S = g.S, sv = I.sv, k = this.k, first = !this.wins, { x, z } = b; (sv.slain ||= {})[k] = this.wins + 1; (sv.fell ||= {})[this.p.id] = sv.day + REST; this.fightOn = false; this.b = null; if (!g.run.taken) S.st.nohit = 1;
    g.drop(x, z, { item: rollItem(lv + 1, { r: first ? 3 : 2, cls: g.classes() }) }); g.relic(k, x, z, lv + 1, first ? 1 : 0.35); g.drop(x, z, { gem: 4 + ((lv / 4) | 0) }); g.coins(x, b.dy + 1, z, 40 + lv * 8); for (const [id, n] of SPOIL[k]) I.pop(id, first ? n : Math.ceil(n * 0.7), x, b.gy, z); I.pop('core', 2, x, b.gy, z); g.track('titan', 1, k); g.found?.('guard', k); g.run_(this.after(first));
  }
  // Only rubble is left on the plinth. In a few days it stands there again.
  *after(first) {
    const g = this.g, I = g.isle, k = this.k; yield 1.4; g.audio?.music(I.song(), 2); this.out = 0; this.down = 0; if (this.c) this.c.off = false; g.sfx('gate', this, 0.7); g.combat.dust(this.x, this.y, this.z, 14, 1.8, 0xb8b0a4);
    if (first) { const n = Object.keys(I.sv.slain).length, all = n >= TITANS.length; g.ui.great?.([`석상의 괴물 ${n} / ${TITANS.length}`, `Beasts of stone ${n} / ${TITANS.length}`], all ? ['섬의 석상이 모두 입을 다물었습니다', 'Every statue on the island has fallen silent'] : [`${this.B.name[0]} 조각상을 얻었습니다. 집에 세워 보세요.`, `You receive a figure of ${this.B.name[1]} for your home.`]); I.take('k_fig_' + k, 1, false, true); if (all) { g.S.gem += 30; I.offer(3, { luck: 3, least: 2 }, 5); } I.offer(3, { luck: 1.3, least: 1 }, 2.6); } else I.offer(2, { luck: 1.4 }, 1.2);
    g.save();
  }
  draw(dt, sc) {
    const g = this.g, j = this.jit || 0, up = this.up; this.dn = damp(this.dn || 0, this.down ? 1 : 0, this.down ? 7 : 3, dt); this.lift = -1.9 * this.ps * this.dn; this.fig.off[0] = (R() - 0.5) * j; this.fig.off[2] = (R() - 0.5) * j; this.place(); if (this.dn > 0.97) this.base.visible = false; this.fig.visible = up && !this.out; this.rub.visible = !up && !this.fightOn; this.sign.visible = up && !this.out;
    const c = EYE[this.k], k = 0.5 + 0.5 * Math.sin(this.t * 1.7), h = this.hot || 0; this.sign.material.uniforms.uTint.value.setHex(c).multiplyScalar(0.75 + 0.35 * k + h); if (up && !this.out) g.decals.put(D.glow, this.x, this.y, this.z, 0, this.ps * 4.6, this.ps * 4.6, 0, c, 0.26 + 0.1 * k + h * 0.5); if (h > 0) g.decals.put(D.crack, this.x, this.y, this.z, 0.4, this.ps * 4.2 * easeOutBack(clamp(h)), this.ps * 4.2 * easeOutBack(clamp(h)), 0.2, 0x2a2024, 0.8 * h);
    if (this.ready && !g.locked && !g.boss && Math.hypot(g.hero.x - this.x, g.hero.z - this.z) < 15) { const v = g.tv.set(this.x, this.y + 0.3, this.z + this.ps * 2.9), o = g.over.tmp; g.e.project(v, o); if (!o.behind) g.over.text(`${t(this.B.name)} Lv.${this.lvl()}`, o.x, o.y, 15 * sc, c); }
  }
  remove() { const on = this.fightOn; if (on) this.reset(); super.remove(); }
}
addKinds({ sleeper: Sleeper });

Object.assign(Isle.prototype, {
  // How strong the one in a statue is: its land, the day, and how often it was beaten before.
  sleepLv(p) { return Math.round((p.lv ?? 1) + 1 + (this.sv.day - 1) * 0.3 + this.tough + Math.min(5, this.sv.slain?.[p.k] || 0) * 2); },
  // How many of the nine have been beaten.
  slain() { return Object.keys(this.sv.slain || {}).length; },
  // The next statue worth going to: near, awake, and not far above the hero.
  statue(ok = () => true) { return this.poi((p) => p.t === 'sleeper' && (this.sv.fell?.[p.id] || 0) <= this.sv.day && !this.sv.slain?.[p.k] && ok(p)); },
});
