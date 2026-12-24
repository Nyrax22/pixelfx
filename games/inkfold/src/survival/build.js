// What the hero puts up on the island: choosing a spot, setting it down, and what each piece does afterwards.
import { Isle } from './isle.js';
import { BUILD, RES, FOOD } from './data.js';
import { CU } from './mesh.js';
import { Thing, addKinds } from '../world/things.js';
import { meta } from '../gfx/models.js';
import { D, F } from '../gfx/fx.js';
import { t, josa } from '../core/i18n.js';
import { TAU, clamp, damp, wrapA } from '../core/math.js';

const R = Math.random, TAB = { bench: 'now', furnace: 'gear', anvil: 'gear', fire: 'food', pot: 'food', press: 'use' }, tabOf = (k) => TAB[k] || (BUILD[k].stn ? 'food' : null);
// What a piece of furniture does when it is used: fn -> { verb, use(thing) }. Filled by the files that know how.
export const FN = {};
export const box = (k) => { const m = meta(BUILD[k].m); return [(m.max[0] - m.min[0]) / 2, (m.max[2] - m.min[2]) / 2]; };

class Built extends Thing {
  constructor(g, o) {
    super(g, o); const b = this.b, B = (this.B = BUILD[b.k]); this.k = b.k; this.body = this.add(B.m); if (B.top) { this.head = this.add(B.top, { y: 1.06 }); this.aim = this.r || 0; } if (b.k === 'gate') { this.open_ = this.add('st_gate_open'); this.o = 0; }
    this.solid(B.m, 1, { build: this, pass: b.k === 'gate' }); if (B.lum) { this.lum = [...B.lum.map((v) => v * 0.55), B.r]; const c = B.lum.map((v) => Math.min(255, Math.round((v / 2.9) * 255))); this.lamp = g.level.addLamp?.(this.x, this.z, (c[0] << 16) | (c[1] << 8) | c[2], B.r); }
    b.hp ??= this.max; this.soft = true; this.useR = 2.2; this.cd = R(); this.e = 0; this.pop = o.fresh ? 0 : 1; this.verb = b.k === 'fire' || B.stn === 'fire' ? ['굽기', 'Cook'] : tabOf(b.k) ? ['만들기', 'Craft'] : b.k === 'mark' ? ['쉬기', 'Rest'] : B.slots ? ['열기', 'Open'] : FN[B.fn]?.verb || ['치우기', 'Take down'];
  }
  get max() { return Math.round(this.B.hp * (1 + (this.g.isle?.st0?.mason || 0)) * (1 + (this.g.isle?.tough || 0) * 0.12)); }
  use() { const g = this.g, k = this.k, T = tabOf(k); if (this.B.slots) { g.sfx('chest', this, 0.6); g.ui.openChest(this.b, this); return; } if (T) { g.ui.craftMenu(T, this); return; } if (k === 'mark') { this.rest(); return; } if (FN[this.B.fn]) { FN[this.B.fn].use(this); return; } this.askDown(); }
  askDown() { const g = this.g; g.ui.confirm(t([`${josa(this.B.n[0], '을', '를')} 치울까요? 접어서 가방에 넣습니다.`, `Take down the ${this.B.n[1].toLowerCase()}? It folds up into your bag.`]), t(['치우기', 'Take down']), () => { g.ui.popAll(); g.isle.takeDown(this); }); }
  rest() { const g = this.g, S = g.S; S.mark = `isle/b${this.b.x},${this.b.z}`; g.restAll(); g.isle.pages_?.(); g.sfx('bookmark', this); g.combat.ring(this.x, this.dy, this.z, 4, 0xffd27a, 0.6); g.save(); g.ui.isleTravel?.(S.mark); }
  hurt(d) {
    const g = this.g, b = this.b; if (this.gone) return; d /= 1 + 0; b.hp -= d; this.fl = 0.12; this.hit = 1; this.barT = 4; g.sfx(/wall|furnace/.test(this.k) ? 'mine' : 'chop', this, 0.7); const y = this.dy + 0.8; g.parts.burst(6, { x: this.x, y, z: this.z, life: 0.6, grav: 14 }, (q) => { const a = R() * TAU; q.vx = Math.cos(a) * 3; q.vz = Math.sin(a) * 3; q.vy = 2 + R() * 3; q.f = F.scrap; q.vr = 9; q.size = 0.16 + R() * 0.14; q.color = /wall|furnace/.test(this.k) ? 0xb9b3c4 : 0xc79561; });
    if (b.hp > 0) return; g.sfx(/wall|furnace/.test(this.k) ? 'crumble' : 'crash', this); g.combat.dust(this.x, this.dy, this.z, 8, 1.2); g.e.addShake(0.2); if (!/fence|spikes|wall/.test(this.k)) g.toast([`${josa(this.B.n[0], '이', '가')} 부서졌습니다!`, `Your ${this.B.n[1].toLowerCase()} was destroyed!`], 'skull'); g.isle.drop_(this);
  }
  update(dt) {
    super.update(dt); const g = this.g, h = g.hero, B = this.B, far = Math.abs(h.x - this.x) > 30 || Math.abs(h.z - this.z) > 24; this.pop = Math.min(1, this.pop + dt * 3.4); this.hit = damp(this.hit || 0, 0, 9, dt); this.barT = (this.barT || 0) - dt; if (far) return;
    if (this.lum && /fire|furnace|pot/.test(this.k)) { this.e -= dt; if (this.e < 0) { this.e = 0.06; const big = this.k === 'fire', y = this.dy + (big ? 0.35 : this.k === 'pot' ? 0.25 : 0.45), fz = big ? 0 : 0.7, sn = Math.sin(this.r || 0), cs = Math.cos(this.r || 0), s = big ? 1 : 0.55; g.parts.add({ x: this.x + sn * fz + (R() - 0.5) * 0.6 * s, y, z: this.z + cs * fz + (R() - 0.5) * 0.4 * s, vy: 1.5 + R(), life: 0.45, size: 0.8 * s, size1: 0.12, f: F.flame, color: R() < 0.5 ? 0xffa23a : 0xff6a2a, add: 0.12 + 0.3 * (g.level.dark ?? 1) }); if (R() < 0.1) g.parts.add({ x: this.x, y: y + 0.7, z: this.z, vy: 1.8, vx: 0.4, life: 1.3, size: 0.12, f: F.dot, color: 0xffd27a, add: 1 }); if (!big && R() < 0.08) g.parts.add({ x: this.x, y: this.dy + 2.1, z: this.z, vy: 1.1, vx: 0.3, life: 2.2, size: 0.4, size1: 1.4, f: F.puff, color: 0xf3ead8, a: 0.4, vr: 0.4 }); } }
    if (B.dmg) { this.cd -= dt; if (this.cd < 0) { this.cd = 0.16; for (const e of g.enemies) { if (e.dead || e.fly || e.untouchable || (e.spT || 0) > g.S.time || Math.hypot(e.x - this.x, e.z - this.z) > e.r + 1.25) continue; e.spT = g.S.time + 0.7; g.combat.hit(h, e, { m: B.dmg * this.power(), kb: 5, kx: e.x - this.x, kz: e.z - this.z, multi: 1, sub: 1 }); this.b.hp -= 1.5; if (this.b.hp <= 0) { this.hurt(1); return; } } } }
    if (B.shot) { this.cd -= dt; let b = null, bd = B.range; for (const e of g.enemies) { if (e.dead || e.untouchable || e.hidden || e.asleep || (!e.aggro && !e.raid)) continue; const d = Math.hypot(e.x - this.x, e.z - this.z); if (d < bd) { bd = d; b = e; } } this.tg = b; if (b) { const a = Math.atan2(b.x + (b.vx || 0) * (bd / 24) - this.x, b.z + (b.vz || 0) * (bd / 24) - this.z); this.aim += wrapA(a - this.aim) * (1 - Math.exp(-12 * dt)); if (this.cd <= 0 && Math.abs(wrapA(a - this.aim)) < 0.3) { this.cd = B.every; this.kick = 1; g.sfx('shoot', this, 0.55); const n = B.twin ? 2 : 1; for (let i = 0; i < n; i++) { const o = n > 1 ? (i - 0.5) * 0.5 : 0, x = this.x + Math.cos(this.aim) * o + Math.sin(this.aim) * 0.6, z = this.z - Math.sin(this.aim) * o + Math.cos(this.aim) * 0.6, y0 = this.y + 1.5, ty = b.y + Math.min(1.1, b.h * 0.5), T = Math.max(0.05, bd / 24); g.combat.shoot(h, { x, z, y: y0, yaw: this.aim, speed: 24, life: (B.range + 2) / 24, r: 0.42, m: B.shot * this.power(), kb: 3, multi: 1, sub: 1, model: 'g_arrow', scale: 1.15, color: 0xffe0a0, vy: (ty - y0) / T, grav: 0.001, tr: { f: F.dot, size: 0.2, life: 0.16, every: 0.02, a: 0.6 } }); } } } this.kick = damp(this.kick || 0, 0, 10, dt); }
    if (this.open_) this.o = damp(this.o, Math.hypot(h.x - this.x, h.z - this.z) < 2.9 ? 1 : 0, 14, dt);
  }
  power() { return 1 + 0.35 * (this.g.isle?.st0?.mason || 0); }
  draw(dt, sc) {
    this.lift = 0; this.place(); const g = this.g, p = this.pop < 1 ? 1 + Math.sin(this.pop * Math.PI) * 0.16 : 1; if (this.pop < 1) for (const m of this.parts) m.scale.set(m.s0 * p, m.s0 * (0.4 + 0.6 * this.pop) * (2 - p), m.s0 * p); if (this.hit > 0.02) this.body.rotation.z = Math.sin(this.t * 60) * 0.06 * this.hit; else this.body.rotation.z = 0; if (this.head) { this.head.rotation.y = this.aim; this.head.position.set(this.x - Math.sin(this.aim) * 0.18 * (this.kick || 0), this.dy + 1.06, this.z - Math.cos(this.aim) * 0.18 * (this.kick || 0)); } if (this.open_) { this.open_.visible = this.o > 0.5; this.body.visible = this.o <= 0.5; }
    if (this.k === 'mark') { this.body.rotation.y = (this.r || 0) + Math.sin(this.t * 1.1) * 0.16; g.decals.put(D.glow, this.x, this.y, this.z, 0, 2.4, 2.4, 0, 0xffb45a, 0.35 + 0.1 * Math.sin(this.t * 2)); } else if (this.B.lum) g.decals.put(D.glow, this.x, this.y, this.z, 0, 3, 3, 0, 0xff9a4a, 0.28 + 0.05 * Math.sin(this.t * 9)); const hurt = this.b.hp < this.max * 0.995; if (hurt && (this.barT > 0 || this.b.hp < this.max * 0.5) && !g.lock) { const v = g.tv.set(this.x, this.dy + 2.3, this.z), o = g.over.tmp; g.e.project(v, o); if (!o.behind) { const w = 38 * sc, k = clamp(this.b.hp / this.max); g.over.rect(o.x, o.y, w + 4 * sc, 7 * sc, 0x2b1d2a, 0.8); g.over.rect(o.x - (w * (1 - k)) / 2, o.y, w * k, 4 * sc, k > 0.4 ? 0x9fd0ff : 0xff8a5a, 1); } }
  }
  remove() { if (this.lamp) { this.g.level?.dropLamp?.(this.lamp); this.lamp = null; } super.remove(); }
}

// What a fallen hero left behind.
class Pack extends Thing {
  constructor(g, o) { super(g, o); this.add('sack', { s: 1.15 }); this.useR = 2.2; this.verb = ['되찾기', 'Take back']; this.lum = [0.9, 0.75, 0.4, 6]; }
  use() { const g = this.g, I = g.isle, p = I.sv.pack; if (!p) { this.remove(); return; } for (const id in p.res) I.pop(id, p.res[id], this.x, this.y, this.z); I.sv.pack = null; g.sfx('chest', this); g.toast(['흘린 보따리를 되찾았습니다.', 'You got your bundle back.'], 'bag'); this.remove(); g.save(); }
  update(dt) { super.update(dt); const h = this.g.hero; if (this.t > 0.6 && !this.g.locked && h.state !== 'dead' && Math.hypot(h.x - this.x, h.z - this.z) < 1.7) { this.use(); return; } if (R() < dt * 4) this.g.parts.add({ x: this.x + (R() - 0.5) * 1.4, y: this.dy + 0.3 + R(), z: this.z + (R() - 0.5), vy: 0.8, life: 0.9, size: 0.34, f: F.spark6, color: 0xffe08a, add: 1, vr: 2 }); }
  draw(dt, sc) { this.place(); const g = this.g; g.decals.put(D.glow, this.x, this.y, this.z, 0, 2, 2, 0, 0xffd23a, 0.5); g.parts.put(this.x, this.dy + 2.4, this.z, 5, F.smear, 0xffe08a, 0.4, Math.PI / 2, 1, 1); this.label(t(['흘린 보따리', 'Lost bundle']), sc, 1.9, 0xffe9a8, 13); }
}
addKinds({ built: Built, pack: Pack });

Object.assign(Isle.prototype, {
  /* ---------- choosing a spot ---------- */
  // Folded up in the bag, or the materials for one at hand.
  afford(k) { return this.kits(k) > 0 || this.can(BUILD[k].c); },
  startPlan(k) {
    const g = this.g, B = BUILD[k]; if (!this.afford(k)) { g.sfx('deny'); return false; } if (B.max && this.count(k) >= B.max) { g.sfx('deny'); g.toast([`${josa(B.n[0], '은', '는')} ${B.max}개까지 세울 수 있습니다.`, `You can only have ${B.max} of these.`]); return false; } this.stopPlan(true); const m = g.mesh(B.m); m.castShadow = false; const top = B.top ? g.mesh(B.top) : null; this.plan = { k, B, m, top, r: this.lastR || 0, x: 0, z: 0, ok: false, t: 0 }; g.ui.planOn?.(k); g.sfx('ui'); this.eye(); return true;
  },
  stopPlan(quiet) { const p = this.plan; if (!p) return; this.g.unmesh(p.m); if (p.top) this.g.unmesh(p.top); this.plan = null; this.g.ui.planOn?.(null); if (!quiet) this.g.sfx('uiBack'); },
  turnPlan() { if (!this.plan) return; this.plan.r = (this.plan.r + 1) % 4; this.lastR = this.plan.r; this.g.sfx('uiMove'); },
  // In front of the hero, on the grid. Walls sit on the lines between cells so that they join up.
  planAt(p) { const h = this.g.hero, d = p.B.snap ? 2 : 2.7, x = h.x + Math.sin(h.yaw) * d, z = h.z + Math.cos(h.yaw) * d; if (p.B.snap) return p.r & 1 ? [Math.round(x / 2) * 2, Math.round((z - 1) / 2) * 2 + 1] : [Math.round((x - 1) / 2) * 2 + 1, Math.round(z / 2) * 2]; return [Math.round(x), Math.round(z)]; },
  roomFor(k, x, z, r) {
    const L = this.level, h = this.g.hero, [bx, bz] = box(k), sn = Math.sin(r * TAU * 0.25), cs = Math.cos(r * TAU * 0.25), hx = Math.max(0.3, bx * 0.82), hz = Math.max(0.12, bz * 0.82), y = L.map.heightAt(x, z), nx = Math.max(1, Math.ceil(hx / 0.7)), nz = Math.max(1, Math.ceil(hz / 0.7)); if (!L.map.loaded(x, z)) return false;
    for (let j = -nz; j <= nz; j++) for (let i = -nx; i <= nx; i++) { const u = (i / nx) * hx, v = (j / nz) * hz, px = x + u * cs + v * sn, pz = z - u * sn + v * cs; if (!L.dryAt(px, pz, 0.06) || Math.abs(L.map.heightAt(px, pz) - y) > 0.5) return false; } const dx = h.x - x, dz = h.z - z, u = Math.abs(dx * cs - dz * sn), v = Math.abs(dx * sn + dz * cs); if (u < bx + 0.35 && v < bz + 0.35 && k !== 'gate') return false;
    for (const e of this.g.enemies) if (!e.dead && Math.hypot(e.x - x, e.z - z) < e.r + Math.max(bx, bz) * 0.8) return false; const c = this.W.near[Math.floor(z / CU) * this.W.nc + Math.floor(x / CU)]; for (const p of c?.poi || []) if (/altar|throne|sleeper/.test(p.t) && Math.hypot(p.x * 2 - x, p.z * 2 - z) < p.r * 2 + 1) return false; return true;
  },
  // Draws the piece that would be set down.
  ghost(dt) {
    const p = this.plan; if (!p) return; const g = this.g, L = this.level; p.t += dt; const [x, z] = this.planAt(p); if (x !== p.x || z !== p.z || p.r !== p.r0 || p.t > 0.2) { p.t = 0; p.x = x; p.z = z; p.r0 = p.r; p.ok = this.afford(p.k) && this.roomFor(p.k, x, z, p.r); } p.dx = p.dx === undefined ? x : damp(p.dx, x, 22, dt); p.dz = p.dz === undefined ? z : damp(p.dz, z, 22, dt); const y = L.map.heightAt(x, z), yaw = p.r * TAU * 0.25; p.yaw = p.yaw === undefined ? yaw : p.yaw + wrapA(yaw - p.yaw) * (1 - Math.exp(-20 * dt));
    for (const m of [p.m, p.top]) if (m) { m.position.set(p.dx, y + (m === p.top ? 1.06 : 0.03), p.dz); m.rotation.y = p.yaw; const u = m.material.uniforms; u.uAlpha.value = 0.62; u.uTint.value.setHex(p.ok ? 0xd8ffd0 : 0xff8a80); }
    const [bx, bz] = box(p.k), c = p.ok ? 0x8fe07a : 0xff5a4a; g.decals.put(D.rect, x - Math.cos(yaw) * bx, y, z + Math.sin(yaw) * bx, yaw + Math.PI / 2, bx * 2, Math.max(0.5, bz + 0.15), 0, c, 0.5); const rad = p.B.range || p.B.r; if (rad) g.decals.put(D.ring, x, y, z, 0, rad, rad, 0, p.B.range ? 0xffe08a : 0xffb45a, 0.5);
  },
  put() {
    const g = this.g, p = this.plan, h = g.hero; if (!p) return; if ((this.putT || 0) > g.S.time) return; if (!p.ok) { g.sfx('deny'); this.putT = g.S.time + 0.3; if (!this.afford(p.k)) { g.toast(['재료가 모자랍니다.', 'Not enough materials.']); this.stopPlan(true); } else g.toast(['여기에는 세울 수 없습니다. 평평하고 빈 땅에 세우세요.', 'No room here. Find flat, open ground.']); return; }
    this.putT = g.S.time + 0.22; this.pay(this.kits(p.k) > 0 ? { ['k_' + p.k]: 1 } : p.B.c); const b = { k: p.k, x: p.x, z: p.z, r: p.r * TAU * 0.25 }; this.sv.builds.push(b); this.sv.made[p.k] = (this.sv.made[p.k] || 0) + 1; this.clearSpot(b); const c = this.level.chunkAt(b.x, b.z), th = this.raise(b, c?.key); if (th) th.pop = 0; h.yawTo = Math.atan2(b.x - h.x, b.z - h.z); h.play('PickUp', { speed: 2.4, from: 0.2, fade: 0.05, loop: false }); g.sfx('place', b); g.haptic(16); const y = th.dy; g.combat.dust(b.x, y, b.z, 7, 1.1); for (let i = 0; i < 12; i++) { const a = (i / 12) * TAU; g.parts.add({ x: b.x + Math.cos(a), y: y + 0.2, z: b.z + Math.sin(a), vx: Math.cos(a) * 3, vz: Math.sin(a) * 3, vy: 2, life: 0.5, size: 0.4, size1: 0.1, f: F.star, color: 0xffe08a, add: 1, drag: 2 }); }
    g.gainXp(3 + (p.B.st ? 12 : 0)); g.track('build', 1, p.k); if (p.k === 'mark') { g.S.mark = `isle/b${b.x},${b.z}`; } if (!(p.B.snap || /lamp|turret/.test(p.k)) || !this.afford(p.k) || (p.B.max && this.count(p.k) >= p.B.max)) this.stopPlan(true); else { p.t = 9; p.ok = false; g.ui.planOn?.(p.k); } g.save();
  },
  // Grass and flowers under a new building go for good.
  clearSpot(b) { const [bx, bz] = box(b.k), q = Math.max(bx, bz) + 0.2; for (const n of [...this.level.nodesNear(b.x, b.z, q)]) { if (n.off || n.id === undefined || (n.col && n.name !== 'puff_bush')) continue; (this.sv.cut[n.c.cx + ',' + n.c.cz] ||= {})[n.id] = 99999; this.level.hide(n); } },
  // Forget a building (broken or taken down).
  drop_(th) { this.empty_(th.b); const l = this.sv.builds, i = l.indexOf(th.b); if (i >= 0) l.splice(i, 1); this.built.delete(th.b); if (this.g.S.mark === `isle/b${th.b.x},${th.b.z}`) this.g.S.mark = null; th.remove(); },
  takeDown(th) { const g = this.g, c = th.B.c; if (th.gone) return; if (th.b.hp / th.max > 0.5) this.pop('k_' + th.k, 1, th.x, th.y, th.z); else for (const id in c) { const n = Math.floor(c[id] * 0.5); if (n) this.pop(id, n, th.x, th.y, th.z); } g.sfx('crate', th); g.combat.dust(th.x, th.dy, th.z, 6, 1); this.drop_(th); g.save(); },
  // Mended every dawn: paper heals overnight.
  mend() { for (const [b, th] of this.built) b.hp = th.max; for (const b of this.sv.builds) if (!this.built.has(b)) delete b.hp; this.mendBlocks(); },
});
void RES; void FOOD;
