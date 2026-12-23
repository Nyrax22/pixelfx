// One place to come back to. It is set where the hero stands, moved or taken away at will, and whoever falls gets up there.
import { Isle, BIO } from './isle.js';
import { CU } from './mesh.js';
import { Thing, addKinds, makeThing } from '../world/things.js';
import { D, F } from '../gfx/fx.js';
import { t } from '../core/i18n.js';
import { TAU } from '../core/math.js';

const R = Math.random;

class WarpSpot extends Thing {
  constructor(g, o) { super(g, o); this.add('warp_base'); this.star = this.add('warp_top', { y: 1.75, s: 1.1 }); this.useR = 1.8; this.soft = true; this.verb = ['순간이동', 'Teleport']; this.lum = [0.5, 0.85, 1.7, 8]; this.pop = o.fresh ? 0 : 1; }
  use() { this.g.ui.openWarp(); }
  update(dt) { super.update(dt); this.pop = Math.min(1, this.pop + dt * 2.2); const g = this.g; if (Math.abs(g.hero.x - this.x) < 26 && R() < dt * 7) { const a = R() * TAU, r = 0.4 + R() * 0.6; g.parts.add({ x: this.x + Math.cos(a) * r, y: this.dy + 0.15, z: this.z + Math.sin(a) * r, vy: 1.2 + R(), life: 1.1, size: 0.3, size1: 0.05, f: R() < 0.4 ? F.star : F.dot, color: R() < 0.5 ? 0x9fd4ff : 0xfff2c0, add: 1, vr: 2 }); } }
  draw(dt, sc) { this.lift = 0; this.place(); const g = this.g, q = this.pop < 1 ? Math.sin(this.pop * Math.PI * 0.5) * (1 + 0.3 * Math.sin(this.pop * Math.PI)) : 1; for (const m of this.parts) m.scale.setScalar(m.s0 * q); this.star.position.y = this.dy + 1.75 + Math.sin(this.t * 1.8) * 0.13; this.star.rotation.y = this.t * 1.5; g.decals.put(D.glow, this.x, this.y, this.z, 0, 2.7, 2.7, 0, 0x6ab4ff, 0.5 + 0.12 * Math.sin(this.t * 2.2)); if (Math.hypot(g.hero.x - this.x, g.hero.z - this.z) < 9) this.label(t(['순간이동 지점', 'Teleport point']), sc, 2.75, 0xd8efff, 12); }
}
addKinds({ warp: WarpSpot });

Object.assign(Isle.prototype, {
  warpIn(c) { const w = this.sv.warp; if (w && Math.floor(w.x / CU) === c.cx && Math.floor(w.z / CU) === c.cz) this.warpUp(c.key); },
  warpUp(ck, fresh) { const g = this.g, w = this.sv.warp; if (!w || g.things.some((q) => q.type === 'warp' && !q.gone)) return null; const th = makeThing(g, { type: 'warp', x: w.x, z: w.z, ck, key: 'warp', fresh }); if (th) g.things.push(th); return th; },
  // Why it cannot be set here, or nothing.
  warpBad() { const g = this.g, h = g.hero; if (h.state === 'dead' || g.lock) return ['지금은 찍을 수 없습니다.', 'Not right now.']; if (h.wet || !this.level.dryAt(h.x, h.z, 0.4)) return ['물 위에는 찍을 수 없습니다. 땅으로 올라가세요.', 'Not on water. Step onto dry land first.']; return this.noWarp || null; },
  setWarp() {
    const g = this.g, h = g.hero, no = this.warpBad(); if (no) { g.sfx('deny'); g.toast(no); return false; } const moved = !!this.sv.warp; this.clearWarp(true); this.sv.warp = { x: +h.x.toFixed(1), z: +h.z.toFixed(1), n: BIO[this.W.biome(h.x / 2, h.z / 2)][0] }; const th = this.warpUp(this.level.chunkAt(h.x, h.z)?.key, true); g.sfx('bookmark', h); g.sfx('stampit', h, 0.7); g.haptic(20); if (th) { g.combat.ring(th.x, th.dy + 0.05, th.z, 3.6, 0x8fc8ff, 0.7); for (let i = 0; i < 26; i++) { const a = (i / 26) * TAU; g.parts.add({ x: th.x + Math.cos(a) * 0.9, y: th.dy + 0.2, z: th.z + Math.sin(a) * 0.9, vx: Math.cos(a) * 2, vz: Math.sin(a) * 2, vy: 3 + (i % 5), grav: 7, life: 1, size: 0.42, size1: 0.1, f: F.star, color: i & 1 ? 0x9fd4ff : 0xfff2c0, add: 1, vr: 4 }); } }
    g.toast(moved ? ['순간이동 지점을 여기로 옮겼습니다.', 'Your teleport point is here now.'] : ['순간이동 지점을 찍었습니다. 쓰러져도 여기서 다시 일어납니다.', 'Teleport point set. You also get up here when you fall.'], 'warp'); g.track('warp', 1); g.ui.last.wp = null; g.save(); return true;
  },
  clearWarp(quiet) { const g = this.g, w = this.sv.warp; if (!w) return; this.sv.warp = null; for (const q of g.things) if (q.type === 'warp' && !q.gone) { if (!quiet) { g.combat.dust(q.x, q.dy, q.z, 8, 1.1); for (let i = 0; i < 14; i++) { const a = R() * TAU; g.parts.add({ x: q.x, y: q.dy + 1.4, z: q.z, vx: Math.cos(a) * 3, vz: Math.sin(a) * 3, vy: 2 + R() * 3, grav: 9, life: 0.8, size: 0.36, size1: 0.1, f: F.star, color: 0x9fd4ff, add: 1 }); } } q.remove(); } g.ui.last.wp = null; if (!quiet) { g.sfx('uiBack'); g.toast(['순간이동 지점을 지웠습니다.', 'Teleport point removed.'], 'warp'); g.save(); } },
  // Go there now. Not in the middle of a fight.
  goWarp() { const g = this.g, w = this.sv.warp, h = g.hero; if (!w) return false; if (g.inCombat || g.boss || g.locked) { g.sfx('deny'); g.toast(['싸우는 동안에는 순간이동할 수 없습니다.', 'You cannot teleport during a fight.']); return false; } g.sfx('fold', h); g.combat.ring(h.x, h.dy, h.z, 3.4, 0x8fc8ff, 0.5); this.warp(w.x, w.z, { name: ['순간이동', 'Teleport'] }); return true; },
  // How far away it is and in which land.
  warpInfo() { const w = this.sv.warp, h = this.g.hero; return w && { d: Math.round(Math.hypot(w.x - h.x, w.z - h.z) / 2), n: w.n || BIO[this.W.biome(w.x / 2, w.z / 2)][0] }; },
});
