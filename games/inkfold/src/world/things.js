// Interactive objects: chests, bookmarks, exits, signs, breakables, switches, blocks, arenas, drops and people.
import { foldAt } from '../gfx/uniforms.js';
import { D, F } from '../gfx/fx.js';
import { meta, CharModel } from '../gfx/models.js';
import { makeCreature } from '../gfx/creatures.js';
import { Actor } from '../actors/actor.js';
import { colliderFor } from './props.js';
import { TAU, clamp, damp, easeOutBack, wrapA } from '../core/math.js';
import { RARITY, itemName, rollItem } from '../data/items.js';
import { Boss } from '../actors/boss.js';
import { NPCS } from '../data/npcs.js';
import { t } from '../core/i18n.js';
import { LH } from './map.js';

const R = Math.random;
export class Thing {
  constructor(g, o) { Object.assign(this, o); this.g = g; this.t = R() * 9; this.y = g.level.height(this.x, this.z); this.gone = false; this.parts = []; this.show = 1; }
  // Objects drawn in ink exist only in 2D, cut-out ones only in 3D.
  inDim() { return !this.dim || (this.dim === '2D') === this.g.flat; }
  get dy() { return this.y * (1 - foldAt(this.x, this.z)); }
  add(name, { x = 0, y = 0, z = 0, s = 1, tint } = {}) { const m = this.g.mesh(name, tint); m.off = [x, y, z]; m.scale.setScalar(s); m.rotation.order = 'YXZ'; m.rotation.y = this.r || 0; m.s0 = s; this.parts.push(m); return m; }
  solid(name, s = 1, o = {}) { const c = colliderFor({ name, x: this.x, z: this.z, r: this.r || 0, s }, this.y) || { x: this.x, z: this.z, r: 0.6, y: this.y, h: 1.6 }; Object.assign(c, o); if (this.dim) c.mode = this.dim; this.c = this.g.level.addDyn(c); return c; }
  update(dt) { this.t += dt; }
  place() { const f = foldAt(this.x, this.z), sn = Math.sin(this.r || 0), cs = Math.cos(this.r || 0), k = this.dim ? (this.dim === '2D' ? f : 1 - f) : 1; for (const m of this.parts) { const [x, y, z] = m.off; m.position.set(this.x + x * cs + z * sn, this.y * (1 - f) + y + (this.lift || 0), this.z - x * sn + z * cs); m.visible = k * this.show > 0.02; const s = m.s0 * (this.dim ? easeOutBack(clamp(k)) : 1) * this.show; m.scale.set(s, s, s); m.material.uniforms.uFlash.value.w = this.fl > 0 ? 0.8 : 0; } this.fl = Math.max(0, (this.fl || 0) - 0.02); }
  draw() { this.place(); }
  sketch() { if (this.dim !== '2D' || this.g.flat || this.gone) return; const g = this.g, a = 0.55 + 0.15 * Math.sin(this.t * 2); g.decals.put(D.rect, this.x - 0.9, this.y, this.z, Math.PI / 2, 0.9, 0.55, 0, 0x2a2150, a); g.decals.put(D.glow, this.x, this.y, this.z, 0, 1.7, 1.7, 0, 0x7ad8ff, 0.3); }
  canUse() { return !this.off && this.inDim() && Math.abs(this.g.hero.gy - this.y) < 1.4 + (this.g.flat ? 99 : 0); }
  remove() { for (const m of this.parts) this.g.unmesh(m); if (this.c) this.g.level?.removeDyn(this.c); this.gone = true; }
  label(txt, sc, dy = 2, color = 0xfff6dc, size = 15) { const g = this.g, v = g.tv.set(this.x, this.dy + dy, this.z), o = g.over.tmp; g.e.project(v, o); if (!o.behind) g.over.text(txt, o.x, o.y, size * sc, color); }
}

export class Chest extends Thing {
  constructor(g, o) { super(g, o); this.name = o.gold ? 'chest_gold' : 'chest'; this.open = !!g.S.flags[this.key]; const s = o.gold ? 1.1 : 0.95; this.body = this.add(this.name, { s }); this.lid = this.add(this.name + '.lid', { y: 0.5 * s, z: -0.565 * s, s }); this.solid(this.name, s, { h: 1 }); this.lidA = this.open ? 1 : 0; this.useR = 2; this.verb = ['열기', 'Open']; if (this.guard) this.off = !this.open && !g.sw[this.guard]; }
  canUse() { return !this.open && !(this.guard && !this.g.sw[this.guard]) && super.canUse(); }
  use() { const g = this.g; this.open = true; g.S.flags[this.key] = 1; g.S.st.chests++; g.track('chest', 1, this.key); g.sfx('chest', this); g.run_(this.spill()); }
  *spill() { const g = this.g, l = this.loot || {}; g.hero.face(this.x, this.z); yield 0.25; for (let i = 0; i < 18; i++) g.parts.add({ x: this.x, y: this.dy + 0.9, z: this.z, vx: (R() - 0.5) * 5, vz: (R() - 0.2) * 5, vy: 5 + R() * 4, grav: 9, life: 1, size: 0.4, size1: 0.1, f: F.star, color: this.gold ? 0xffd23a : 0xfff0c0, add: 1, vr: 5 }); g.combat.ring(this.x, this.dy, this.z, 2.6, 0xffe08a, 0.5); if (l.gold) g.coins(this.x, this.dy + 1, this.z, l.gold); const dir = this.r || 0, at = (a) => [this.x + Math.sin(dir + a) * 1.8, this.z + Math.cos(dir + a) * 1.8]; for (const it of [].concat(l.item || [])) { yield 0.15; const [x, z] = at((R() - 0.5) * 1.4); g.drop(x, z, { item: typeof it === 'function' ? it(g) : it, from: this }); } if (l.gem) g.drop(...at(0.6), { gem: l.gem, from: this }); if (l.shard) g.drop(...at(0), { shard: this.key, from: this }); if (l.pot) { g.S.pot = Math.min(g.S.potMax, g.S.pot + l.pot); g.toast(['물약을 얻었습니다.', 'Found a potion.'], 'pot'); } if (l.run) l.run(g); g.save(); }
  update(dt) { super.update(dt); this.lidA = damp(this.lidA, this.open ? 1 : 0, 9, dt); if (!this.open && this.inDim() && !(this.guard && !this.g.sw[this.guard]) && R() < dt * 3) this.g.parts.add({ x: this.x + (R() - 0.5) * 1.6, y: this.dy + 0.4 + R(), z: this.z + (R() - 0.5), vy: 0.5, life: 0.9, size: 0.34, f: F.spark6, color: this.gold ? 0xffe08a : 0xfff6dc, add: 1, vr: 2 }); }
  draw() { const lock = this.guard && !this.g.sw[this.guard] && !this.open; this.show = lock ? 0 : damp(this.show, 1, 6, this.g.dt); if (this.c) this.c.off = lock || !this.inDim(); this.place(); if (!lock && !this.open) this.sketch(); this.lid.rotation.x = -1.9 * easeOutBack(clamp(this.lidA)) * (this.lidA > 0.01 ? 1 : 0); }
}

export class Bookmark extends Thing {
  constructor(g, o) { super(g, o); this.m = this.add('bookmark', { s: 1 }); this.c = g.level.addDyn({ x: this.x, z: this.z, r: 0.55, y: this.y, h: 3 }); this.useR = 2.2; this.verb = ['쉬기', 'Rest']; this.id = g.map.id + '/' + (o.name0 || 'mark'); this.lum = [1.1, 0.75, 0.4, 8]; }
  get lit() { return this.g.S.marks.includes(this.id); }
  use() { const g = this.g, first = !this.lit; if (first) g.S.marks.push(this.id); g.S.mark = this.id; g.S.map = g.map.id; g.restAll(); g.run_(this.glow(first)); g.save(); g.track('rest', 1, this.id); }
  *glow(first) { const g = this.g; g.sfx('bookmark', this); if (first) g.toast(['새 책갈피! 이제 이곳으로 돌아올 수 있습니다.', 'New bookmark! You can travel back here.'], 'mark'); else g.toast(['체력과 물약을 채우고 저장했습니다.', 'Healed, potions refilled, game saved.'], 'mark'); g.combat.ring(this.x, this.dy, this.z, 4, 0xffd27a, 0.6); for (let i = 0; i < 24; i++) { const a = i * 0.7; g.parts.add({ x: this.x + Math.cos(a) * 0.9, y: this.dy + 0.2 + i * 0.12, z: this.z + Math.sin(a) * 0.9, vy: 1.6, life: 0.9, size: 0.45, size1: 0.1, f: F.star, color: i % 2 ? 0xffd27a : 0xff8a7a, add: 1 }); yield 0.02; } yield 0.25; g.ui.markMenu?.(this, first); }
  update(dt) { super.update(dt); if (this.lit && R() < dt * 5) this.g.parts.add({ x: this.x + (R() - 0.5) * 1.3, y: this.dy + R() * 2.6, z: this.z + 0.3, vy: 0.7, life: 1, size: 0.26, f: F.dot, color: 0xffc46a, add: 1 }); }
  draw(dt, sc) { this.place(); const g = this.g; this.m.rotation.y = Math.sin(this.t * 1.1) * 0.16; g.decals.put(D.glow, this.x, this.y, this.z, 0, 2.4, 2.4, 0, this.lit ? 0xffb45a : 0x8a7a9a, 0.35 + 0.1 * Math.sin(this.t * 2)); this.m.material.uniforms.uTint.value.setScalar(this.lit ? 1 : 0.72); void sc; }
}

class Exit extends Thing {
  constructor(g, o) { super(g, o); this.w = (o.w || 2) * 2; this.h = (o.h || 2) * 2; this.arm = false; this.yaw = { E: Math.PI / 2, W: -Math.PI / 2, N: Math.PI, S: 0 }[o.dir || 'E']; }
  inside() { const h = this.g.hero; return Math.abs(h.x - this.x) < this.w / 2 && Math.abs(h.z - this.z) < this.h / 2; }
  update(dt) { super.update(dt); const g = this.g; if (g.locked) return; const i = this.inside(); if (!i) { this.arm = true; return; } if (!this.arm) return; if (this.need && !this.need(g)) { if ((this.msgT || 0) < g.S.time) { this.msgT = g.S.time + 4; g.toast(this.why || ['아직 갈 수 없습니다.', 'You cannot go there yet.']); } g.hero.knock(-Math.sin(this.yaw), -Math.cos(this.yaw), 9); return; } if (g.flat) { g.toast(['책장을 넘기려면 먼저 3D로 펼치세요.', 'Unfold to 3D before turning the page.']); g.hero.knock(-Math.sin(this.yaw), -Math.cos(this.yaw), 9); return; } this.arm = false; g.travel(this.to, this.at); }
  draw(dt, sc) { const g = this.g, d = Math.hypot(g.hero.x - this.x, g.hero.z - this.z); if (d > 26) return; const a = clamp((26 - d) / 8) * 0.9, s = Math.sin(this.yaw), c = Math.cos(this.yaw); g.decals.put(D.arrow, this.x - s * 0.6, this.y, this.z - c * 0.6, this.yaw, 1.7, 0.95, 0, 0xfff0b0, a); if (d < 15 && this.name && !g.lock) this.label(t(this.name), sc, 2.4, 0xfff0c0, 16); }
}

class Sign extends Thing {
  constructor(g, o) { super(g, o); this.act = o.use; this.add(o.model || 'sign', { s: o.s || 0.85 }); if (!o.flat) this.solid(o.model || 'sign', 0.7, { r: 0.35 * (o.s || 0.85) / 0.85, hx: undefined }); this.verb = o.verb || ['읽기', 'Read']; this.useR = o.useR || 1.9; delete this.use; }
  canUse() { return (!this.need || this.need(this.g)) && super.canUse(); }
  use() { if (this.act) { this.act(this.g, this); return; } this.g.run_(this.g.talk(this.text.map ? [].concat(Array.isArray(this.text[0]) ? this.text.map((q) => ({ t: q })) : [{ t: this.text }]) : [{ t: this.text }])); }
  draw() { if (this.need) { const v = this.need(this.g); this.show = v ? 1 : 0; if (this.c) this.c.off = !v; if (!v) { this.place(); return; } if (this.glow) this.g.decals.put(D.glow, this.x, this.y, this.z, 0, 2, 2, 0, this.glow, 0.4 + 0.15 * Math.sin(this.t * 3)); } this.place(); this.g.decals.put(D.shadow, this.x, this.y, this.z, 0, 0.6, 0.4, 0, 0x1c1230, 0.4); }
}

class Breakable extends Thing {
  constructor(g, o) { super(g, o); this.breakable = true; const n = (this.model = o.model || ['barrel', 'box', 'crates'][(R() * 3) | 0]); this.sc = o.s || 0.85; this.add(n, { s: this.sc }); this.r0 = 0; const c = this.solid(n, this.sc); c.onShot = (s) => this.hit(s.src); this.rad = c.r || c.hx || 0.6; this.hp = o.hp || 1; }
  hit(src) { const g = this.g; if (this.gone) return; this.fl = 0.08; if (--this.hp > 0) { g.sfx('hit', this); return; } g.sfx('crate', this); g.parts.burst(12, { x: this.x, z: this.z, life: 0.8, grav: 14, drag: 0.6 }, (q) => { const a = R() * TAU; q.y = this.dy + 0.3 + R(); q.vx = Math.cos(a) * 4; q.vz = Math.sin(a) * 4; q.vy = 3 + R() * 4; q.f = [F.scrap, F.cube, F.scrapT][(R() * 3) | 0]; q.vr = (R() - 0.5) * 16; q.color = [0xc79561, 0xd8ab76, 0x8a5a3a][(R() * 3) | 0]; q.size = 0.2 + R() * 0.3; q.floor = this.dy; }); g.combat.dust(this.x, this.dy, this.z, 5); g.track('break'); const q = R(); if (this.boom) { g.run_(this.blast()); } else if (this.drops) this.drops(g, this); else if (q < 0.34) g.coins(this.x, this.dy + 0.5, this.z, Math.round((2 + R() * 5) * (1 + (g.map.level || 1) * 0.25))); else if (q < 0.42) g.drop(this.x, this.z, { heart: 1 }); this.remove(); void src; }
  *blast() { const g = this.g, { x, z } = this; yield 0.05; g.sfx('boom', { x, z }); g.e.addShake(0.6); g.combat.ring(x, this.dy, z, 3.6, 0xffd9a0); g.light(x, this.y + 1.5, z, 9, 0xff8a3a, 0.35); g.parts.burst(16, { x, z, y: this.dy + 0.6, life: 0.5, size: 1.5, size1: 0.3, f: F.flame, color: 0xff9a3a, add: 0.8, drag: 3 }, (q) => { const a = R() * TAU; q.vx = Math.cos(a) * 8; q.vz = Math.sin(a) * 8; q.vy = R() * 5; }); for (const e of g.combat.arc({ team: 'hero', x, z, y: this.y + 0.5, yaw: 0 }, { range: 3.6 })) g.combat.hit(g.hero, e, { m: 3, kb: 12, heavy: 1, kx: e.x - x, kz: e.z - z, status: { burn: 3 } }); const h = g.hero; if (Math.hypot(h.x - x, h.z - z) < 3.2) h.hurt(null, { dmg: 10 + (g.map.level || 1) * 3, kx: h.x - x, kz: h.z - z, kb: 8, heavy: 1 }); }
  draw() { if (this.gone) return; this.place(); }
}

// An ink crystal: strike it to flip a switch. Some can only be struck in one dimension.
class Crystal extends Thing {
  constructor(g, o) { super(g, o); this.breakable = true; this.add('_base', { s: 1 }); this.gem = this.add('crystal', { y: 0.75, s: 1 }); this.c = g.level.addDyn({ x: this.x, z: this.z, r: 0.6, y: this.y, h: 2.2, onShot: () => this.hit() }); this.on = !!g.S.flags[this.key + '!']; if (this.on) g.sw[this.sw] = 1; this.left = 0; if (this.dim) this.c.mode = undefined; this.lum = [0.3, 0.5, 1, 6]; this.dim0 = this.dim; this.dim = null; this.cd = 0; }
  hit() { const g = this.g; if (this.cd > 0 || (this.on && !this.toggle)) return; if (this.dim0 && (this.dim0 === '2D') !== g.flat) { this.cd = 0.3; g.sfx('clank', this); g.over.pop(t(this.dim0 === '2D' ? ['2D에서만!', '2D ONLY'] : ['3D에서만!', '3D ONLY']), this.x, this.y + 2.6, this.z, { color: 0xb5bfc8, size: 16, split: false }); return; } this.cd = 0.4; this.on = this.toggle ? !this.on : true; this.left = this.timer || 0; this.fl = 0.15; g.sfx('switch', this); g.combat.ring(this.x, this.dy, this.z, 2.4, 0x9fe0ff, 0.5); g.combat.spark(this.x, this.dy + 1.4, this.z, 0x9fe0ff, 10); g.setSwitch(this.sw, this.on, this); if (!this.timer && !this.toggle) g.S.flags[this.key + '!'] = 1; }
  update(dt) { super.update(dt); this.cd -= dt; if (this.left > 0) { const o = Math.ceil(this.left); this.left -= dt; if (Math.ceil(this.left) !== o) this.g.sfx('tick', this, 0.6); if (this.left <= 0 && !this.g.sw['done:' + this.sw]) { this.on = false; this.g.setSwitch(this.sw, false, this); this.g.sfx('deny', this); } } }
  draw(dt, sc) { this.place(); const g = this.g, m = this.gem; m.rotation.y = this.t * (this.on ? 2.2 : 0.7); m.position.y += Math.sin(this.t * 2) * 0.1; const c = this.dim0 === '2D' ? [0.55, 0.85, 1.4] : this.dim0 === '3D' ? [1.4, 0.8, 0.45] : [1.1, 0.75, 1.3]; const k = this.on ? 1.5 : 0.72; m.material.uniforms.uTint.value.setRGB(c[0] * k, c[1] * k, c[2] * k); this.lum[0] = c[0] * (this.on ? 0.9 : 0.35); this.lum[1] = c[1] * (this.on ? 0.9 : 0.35); this.lum[2] = c[2] * (this.on ? 0.9 : 0.35); g.decals.put(D.glow, this.x, this.y, this.z, 0, 1.8, 1.8, 0, this.dim0 === '2D' ? 0x5ad0ff : this.dim0 === '3D' ? 0xffa04a : 0xc98aff, this.on ? 0.7 : 0.3); if (this.dim0 && !g.lock && Math.hypot(g.hero.x - this.x, g.hero.z - this.z) < 9) this.label(this.dim0, sc, 2.9, this.dim0 === '2D' ? 0x7ad8ff : 0xffb46a, 16); if (this.left > 0) this.label(String(Math.ceil(this.left)), sc, 3.6, 0xffffff, 20); }
}

class Plate extends Thing {
  constructor(g, o) { super(g, o); this.m = this.add('plate', { s: 1 }); this.on = false; }
  update(dt) { super.update(dt); const g = this.g, R1 = 1.05; let p = !g.flat && Math.hypot(g.hero.x - this.x, g.hero.z - this.z) < R1 && Math.abs(g.hero.gy - this.y) < 0.5; if (!p) for (const q of g.things) if (q.isBlock && Math.hypot(q.x - this.x, q.z - this.z) < 0.9) { p = true; break; } if (this.sticky && this.on) p = true; if (p !== this.on) { this.on = p; g.sfx(p ? 'plate' : 'plateUp', this); g.setSwitch(this.sw, p, this); } this.lift = damp(this.lift || 0, this.on ? -0.14 : 0, 14, dt); }
  draw() { this.place(); this.m.material.uniforms.uTint.value.setRGB(...(this.on ? [1.25, 1.15, 0.7] : [1, 1, 1])); }
}

// Heavy box. Push it in 3D; it slides a tile at a time and stops at anything solid.
class Block extends Thing {
  constructor(g, o) { super(g, o); this.isBlock = true; this.hx = this.x; this.hz = this.z; const s = g.S.flags[this.key + '@']; if (s && !this.reset) { this.x = s[0]; this.z = s[1]; } this.add('pblock', { s: 1 }); this.c = g.level.addDyn({ x: this.x, z: this.z, hx: 0.95, hz: 0.95, sn: 0, cs: 1, y: this.y, h: 1.9, own: this }); this.push = 0; this.mv = null; }
  update(dt) {
    super.update(dt); const g = this.g, h = g.hero; if (this.mv) { const m = this.mv; m.t = Math.min(1, m.t + dt / 0.34); this.x = m.x0 + (m.x1 - m.x0) * m.t; this.z = m.z0 + (m.z1 - m.z0) * m.t; this.c.x = this.x; this.c.z = this.z; if (R() < dt * 30) g.combat.dust(this.x, this.dy, this.z, 1, 0.8); if (m.t >= 1) { this.mv = null; g.level.navBlock2 = g.level.navBlock3 = null; if (g.things.some((q) => q.type === 'plate' && Math.hypot(q.x - this.x, q.z - this.z) < 0.9)) g.S.flags[this.key + '@'] = [this.x, this.z]; else delete g.S.flags[this.key + '@']; } return; }
    const dx = this.x - h.x, dz = this.z - h.z, touching = h.hitC === this.c && !g.flat && !g.locked && h.state === 'free' && Math.hypot(h.vx, h.vz) > 2; if (!touching) { this.push = Math.max(0, this.push - dt * 2); return; } const ax = Math.abs(dx) > Math.abs(dz) ? Math.sign(dx) : 0, az = ax ? 0 : Math.sign(dz); if (h.vx * ax + h.vz * az < 1.4) return; this.push += dt; if (this.push > 0.22) { this.push = 0; const x = this.x + ax * 2, z = this.z + az * 2; if (this.free(x, z)) { this.mv = { x0: this.x, z0: this.z, x1: x, z1: z, t: 0 }; g.sfx('drag', this); } else { g.sfx('thud', this, 0.6); this.push = -0.3; } }
  }
  free(x, z) { const L = this.g.level, m = L.map; for (const [a, b] of [[0, 0], [0.8, 0.8], [-0.8, 0.8], [0.8, -0.8], [-0.8, -0.8]]) { if (m.levelAt(x + a, z + b) !== m.levelAt(this.x, this.z) || m.rampAt(x + a, z + b)) return false; for (const c of L.near(x + a, z + b)) { if (c === this.c || c.off || c.mode === '2D') continue; if (c.r ? Math.hypot(c.x - x - a, c.z - z - b) < c.r : Math.abs((x + a - c.x) * c.cs - (z + b - c.z) * c.sn) < c.hx && Math.abs((x + a - c.x) * c.sn + (z + b - c.z) * c.cs) < c.hz) return false; } } return true; }
  home() { this.x = this.hx; this.z = this.hz; this.c.x = this.x; this.c.z = this.z; delete this.g.S.flags[this.key + '@']; this.g.combat.dust(this.x, this.dy, this.z, 8, 1.2); }
}

// Opens while all its switches are on; stays open for good once `latch` is set.
class Gate extends Thing {
  constructor(g, o) { super(g, o); this.model = o.model || 'pgate'; const s = o.s || 1; this.add(this.model, { s }); this.solid(this.model, s, { h: 4 }); this.sws = [].concat(o.sw || []); this.open = !!g.S.flags[this.key] || (o.isOpen?.(g) ?? false); this.k = this.open ? 1 : 0; this.H = meta(this.model).max[1] * s; this.solidOn(!this.open); }
  solidOn(v) { if (this.c.off === !v) return; this.c.off = !v; this.g.level.navBlock2 = this.g.level.navBlock3 = null; }
  check() { const g = this.g, on = this.sws.length && this.sws.every((s) => g.sw[s]); if (on !== this.open && (on || !this.latched)) this.set(on); }
  set(on) { const g = this.g; if (this.open === on) return; this.open = on; g.sfx(on ? 'gate' : 'thud', this); if (on && this.latch !== false) { this.latched = true; g.S.flags[this.key] = 1; for (const s of this.sws) g.sw['done:' + s] = 1; } this.solidOn(!on); if (on && this.show_ !== false && Math.hypot(g.hero.x - this.x, g.hero.z - this.z) > 9) g.run_(g.lookAt(this.x, this.z, 1.1)); }
  update(dt) { super.update(dt); this.k = damp(this.k, this.open ? 1 : 0, 4, dt); this.lift = -this.k * (this.H + 0.3); if (this.k > 0.02 && this.k < 0.95 && R() < dt * 26) this.g.combat.dust(this.x + (R() - 0.5) * 3, this.dy, this.z, 1, 1); }
}

class Trigger extends Thing {
  constructor(g, o) { super(g, o); if (o.once !== false && g.S.flags[this.key]) this.gone = true; this.w2 = (o.w || 0); }
  update() { const g = this.g; if (g.locked || this.gone || (this.need && !this.need(g))) return; const h = g.hero; if (this.w ? Math.abs(h.x - this.x) < this.w && Math.abs(h.z - this.z) < this.h : Math.hypot(h.x - this.x, h.z - this.z) < (this.r || 2) * 2) { if (this.once !== false) { g.S.flags[this.key] = 1; this.gone = true; } else if (this.inn) return; this.inn = true; const s = this.run(g, this); if (s && s.next) g.run_(s); } else this.inn = false; }
  draw() {}
}

// Height shard: the story's collectible. Three of them make the ink bottle bigger.
class Shard extends Thing {
  constructor(g, o) { super(g, o); if (g.S.flags[this.key]) { this.gone = true; return; } this.m = this.add('shard', { s: 1 }); this.lum = [1.1, 0.8, 0.3, 7]; }
  update(dt) { super.update(dt); const g = this.g, h = g.hero; if (!this.inDim() || g.locked) return; if (Math.hypot(h.x - this.x, h.z - this.z) < 1.3 && (g.flat || Math.abs(h.y - this.y) < 1.6)) { g.S.flags[this.key] = 1; g.gotShard(this.x, this.z); this.remove(); } }
  draw() { if (this.gone) return; this.lift = 0.45 + Math.sin(this.t * 2) * 0.14; this.place(); this.m.rotation.y = this.t * 1.6; if (this.inDim()) { this.g.decals.put(D.glow, this.x, this.y, this.z, 0, 2, 2, 0, 0xffd23a, 0.5); if (R() < this.g.dt * 6) this.g.parts.add({ x: this.x + (R() - 0.5) * 1.2, y: this.dy + 0.3 + R() * 1.5, z: this.z, vy: 0.6, life: 0.8, size: 0.4, f: F.spark6, color: 0xffe08a, add: 1 }); } }
}

class Drop extends Thing {
  constructor(g, o) { super(g, o); const a = o.a ?? R() * TAU; this.sx = o.from ? o.from.x : o.x; this.sz = o.from ? o.from.z : o.z; const d = o.from || o.fix ? 0 : 0.8 + R() * 0.8; let x = o.x + Math.cos(a) * d, z = o.z + Math.sin(a) * d; const s = g.level.dryAt(x, z, 0.4) ? { x, z } : g.level.unfoldSpot(o.x, o.z, 6) || { x: g.hero.x, z: g.hero.z }; this.tx = s.x; this.tz = s.z; this.y = g.level.height(s.x, s.z); this.x = this.sx; this.z = this.sz; this.k = 0; const it = o.item; this.col = it ? RARITY[it.r].x : o.heart ? 0xff7a8a : o.gem ? 0xb08aff : 0xffd23a; if (it) this.lum = [((this.col >> 16) & 255) / 340, ((this.col >> 8) & 255) / 340, (this.col & 255) / 340, 5]; }
  update(dt) { super.update(dt); const g = this.g; this.k = Math.min(1, this.k + dt / 0.45); this.x = this.sx + (this.tx - this.sx) * this.k; this.z = this.sz + (this.tz - this.sz) * this.k; this.up = Math.sin(this.k * Math.PI) * 1.6; if (this.k < 1 || this.t < 0) return; const h = g.hero, d = Math.hypot(h.x - this.x, h.z - this.z); if (h.state === 'dead') return; if (d < 3.4 && (this.age = (this.age || 0) + dt) > 0.25) { this.tx = this.x += ((h.x - this.x) / d) * dt * 9; this.tz = this.z += ((h.z - this.z) / d) * dt * 9; this.sx = this.tx; this.sz = this.tz; } if (d < 1.1) this.take(); }
  take() { const g = this.g, h = g.hero; if (this.item) { if (this.item.r >= 3) g.combat.ring(this.x, this.dy, this.z, 3.4, this.col, 0.6); g.give(this.item); } else if (this.heart) { g.heal(h, g.stats(h.id).hp * 0.14); g.sfx('heart'); } else if (this.gem) { g.S.gem += this.gem; g.toast([`잉크 결정 +${this.gem}`, `Ink crystal +${this.gem}`], 'gem'); g.sfx('gem'); g.track('gem', this.gem); } else if (this.shard) { g.gotShard(this.x, this.z); } else if (this.q) { g.sfx('gem'); g.track('collect', 1, this.q); this.onTake?.(g); } g.parts.burst(8, { x: this.x, y: this.dy + 0.7, z: this.z, life: 0.5, size: 0.4, f: F.star, color: this.col, add: 1 }, (p) => { const a = R() * TAU; p.vx = Math.cos(a) * 3; p.vz = Math.sin(a) * 3; p.vy = R() * 3; }); this.remove(); }
  draw(dt, sc) { if (this.gone) return; const g = this.g, b = this.dy + 0.55 + this.up + Math.sin(this.t * 3) * 0.1, it = this.item; g.decals.put(D.shadow, this.x, this.y, this.z, 0, 0.4, 0.3, 0, 0x1c1230, 0.4); g.decals.put(D.glow, this.x, this.y, this.z, 0, 1.6, 1.6, 0, this.col, 0.6); g.parts.put(this.x, b, this.z, it ? 1.15 : 0.9, F.dot, this.col, 0.55, 0, 1); if (it) { g.parts.put(this.x, b, this.z, 0.8, F.page, 0xfff6dc, 1, Math.sin(this.t * 2) * 0.25); g.parts.put(this.x, b, this.z, 0.42, F.star, this.col, 1, this.t); if (it.r >= 2) { g.parts.put(this.x, b + 1.9, this.z, 4.4, F.smear, this.col, 0.5, Math.PI / 2, 1, 1); if (this.k >= 1) { let up = 0; for (const q of g.things) { if (q === this) break; if (q.item && !q.gone && q.k >= 1 && q.item.r >= 2 && Math.abs(q.x - this.x) < 3.2 && Math.abs(q.z - this.z) < 0.9) up++; } this.label(t(itemName(it)), sc, 2.1 + up * 0.62, this.col, 13); } } } else g.parts.put(this.x, b, this.z, 0.72, this.heart ? F.heart : this.gem ? F.shard : this.q ? this.qf ?? F.star : F.star, this.col, 1, this.heart ? 0 : Math.sin(this.t * 2) * 0.3); }
}

// Animated scenery and small emitters.
class Deco extends Thing {
  constructor(g, o) { super(g, o); this.m = o.model ? this.add(o.model, { y: o.y0 || 0, z: o.z0 || 0, x: o.x0 || 0, s: o.s || 1, tint: o.tint }) : null; if (o.lum) this.lum = o.lum; this.e = 0; }
  update(dt) { super.update(dt); const g = this.g, h = g.hero; if (Math.abs(h.x - this.x) > 24 || Math.abs(h.z - this.z) > 18) return; this.e -= dt; if (this.e > 0) return; const y = this.dy + (this.h || 0.4), P = g.parts; if (this.fx === 'fire') { this.e = 0.06; P.add({ x: this.x + (R() - 0.5) * 0.5 * (this.s || 1), y, z: this.z + (R() - 0.5) * 0.3, vy: 1.5 + R(), life: 0.45, size: 0.7 * (this.s || 1), size1: 0.12, f: F.flame, color: R() < 0.5 ? 0xffa23a : 0xff6a2a, add: 0.12 + 0.4 * (g.level.dark ?? 1) }); if (R() < 0.12) P.add({ x: this.x, y: y + 0.6, z: this.z, vy: 1.8, vx: 0.4, life: 1.2, size: 0.12, f: F.dot, color: 0xffd27a, add: 1 }); } else if (this.fx === 'smoke') { this.e = 0.35; P.add({ x: this.x, y: y + 0.2, z: this.z, vy: 1.1, vx: 0.35, life: 2.6, size: 0.6, size1: 1.9, f: F.puff, color: 0xf3ead8, a: 0.4, vr: 0.4 }); } else if (this.fx === 'spark') { this.e = 0.16; P.add({ x: this.x + (R() - 0.5) * 2, y: y + R() * 1.6, z: this.z + (R() - 0.5) * 1.4, vy: 0.5, life: 0.9, size: 0.34, f: F.spark6, color: this.color || 0xfff0c0, add: 1 }); } else if (this.fx === 'fall') { this.e = 0.05; P.add({ x: this.x + (R() - 0.5) * (this.w || 2), y, z: this.z + 0.1, vy: -2, vz: 0.5, grav: 9, life: 0.7, size: 0.4, size1: 0.25, f: F.drop, color: 0xd8f6fa, a: 0.85 }); } else this.e = 9; }
  draw() { this.place(); if (this.spin && this.m) this.m.rotation[this.axis || 'z'] += this.spin * this.g.dt; if (this.sway && this.m) this.m.rotation.z = Math.sin(this.t * 1.4) * this.sway; if (this.fx === 'fire') this.g.decals.put(D.glow, this.x, this.y, this.z, 0, 3, 3, 0, 0xff9a4a, 0.34 + 0.06 * Math.sin(this.t * 9)); }
}

// Seals the ground with ink thorns and sends waves of enemies until none are left.
export class Arena extends Thing {
  constructor(g, o) { super(g, o); this.R = (o.r || 6) * 2; this.done = !!g.S.flags[this.key] && !this.again; this.on = false; this.th = []; if (this.done) g.sw[this.sw || this.key] = 1; }
  update(dt) { super.update(dt); const g = this.g; if (this.done || this.on || g.locked || g.flat || (this.need && !this.need(g))) return; if (Math.hypot(g.hero.x - this.x, g.hero.z - this.z) < this.R - 3) { this.on = true; g.run_(this.fight()); } }
  *fight() {
    const g = this.g; if (this.intro) yield* this.intro(g, this); this.seal(); let grow = 0;
    const ids = []; for (const w of this.waves) { yield 0.5; const l = w.flatMap((q) => Array.from({ length: q.n || 1 }, () => q)); for (let i = 0; i < l.length; i++) { const q = l[i], a = (i / l.length) * TAU + R(), d = q.d ?? this.R * 0.55; let x = this.x + Math.cos(a) * d * (q.at ? 0 : 1), z = this.z + Math.sin(a) * d * (q.at ? 0 : 1); if (Math.hypot(x - g.hero.x, z - g.hero.z) < 3 && !q.at) { x = 2 * this.x - x; z = 2 * this.z - z; } const e = g.spawn(q.k, x, z, { lv: q.lv ?? this.lv, elite: q.elite, spawn: true, leash: 60, s: q.s, hpMul: q.hpMul }); e.noLoot = this.again; ids.push(e); yield 0.12; } while (ids.some((e) => !e.dead)) { grow = Math.min(1, grow + g.dt * 3); this.k = grow; yield; } ids.length = 0; }
    this.done = true; g.S.flags[this.key] = 1; g.sfx('clear'); g.slow(0.3, 0.6); g.toast(['모두 물리쳤습니다!', 'All clear!'], 'star'); g.audio?.fight?.(false); g.setSwitch(this.sw || this.key, true, this); this.end = 1; if (this.outro) g.run_(this.outro(g, this)); yield 0.6; this.unseal();
  }
  seal() { const g = this.g, n = Math.round(this.R * 1.55); g.sfx('arena', this); g.e.addShake(0.5); g.audio?.fight?.(true); this.k = 0; for (let i = 0; i < n; i++) { const a = (i / n) * TAU, x = this.x + Math.cos(a) * this.R, z = this.z + Math.sin(a) * this.R; if (g.map.levelAt(x, z) < -1) continue; const m = g.mesh('ink_spike'); m.p = [x, z, g.level.height(x, z), 0.8 + R() * 0.5]; m.rotation.y = R() * 6; m.visible = false; this.th.push({ m, c: g.level.addDyn({ x, z, r: 0.9, y: 0, h: 9 }) }); } }
  // Companions who were left outside step in.
  gather() { for (const m of this.g.isle?.squad || this.g.mates) if (Math.hypot(m.x - this.x, m.z - this.z) > this.R - 1.6) m.ctl.rejoin(); }
  unseal() { const g = this.g; for (const q of this.th) { g.level.removeDyn(q.c); g.unmesh(q.m); } this.th = []; }
  draw(dt) { if (this.end) this.k = Math.max(0, this.k - dt * 2.4); const k = clamp(this.k || 0); for (const { m } of this.th) { const [x, z, y, s] = m.p, f = foldAt(x, z); m.visible = k > 0.01; m.position.set(x, y * (1 - f), z); m.scale.set(s, Math.max(0.01, s * easeOutBack(k)), s); } }
  remove() { for (const q of this.th) { this.g.level?.removeDyn(q.c); this.g.unmesh(q.m); } this.th = []; this.gone = true; }
}

// A boss waiting in its arena. Sealed in with the hero once the fight begins.
class BossGate extends Arena {
  constructor(g, o) { super(g, { ...o, waves: [] }); this.done = !!g.S.flags[o.flag]; g.sw.boss = this.done ? 1 : 0; if (this.done) { this.gone = true; return; } const b = (this.b = new Boss(g, o.boss, { level: o.lv || g.map.level, center: { x: this.x, z: this.z }, radius: this.R - 1, x: this.x, z: this.z - (o.dz ?? 4), hpMul: g.diff.hp })); b.yaw = b.yawTo = 0; g.enemies.push(b); }
  *fight() {
    const g = this.g, b = this.b; g.hero.vx = g.hero.vz = 0; g.audio?.music(null, 1); yield* g.scene(this.intro(g, b)); g.save(); g.run.taken = 0; this.seal(); g.audio?.music('boss_' + this.boss, 0.3); g.sfx('bossRoar', b); b.loot = () => { const lv = b.level, c = g.classes(); g.S.beast[this.boss] = (g.S.beast[this.boss] || 0) + 1; if (!g.run.taken) { g.S.st.nohit = 1; g.quests.need = true; g.toast(['한 번도 맞지 않았습니다! 완벽합니다.', 'Not a single hit taken! Perfect.'], 'star'); } g.drop(b.x, b.z, { item: rollItem(lv + 1, { r: 3, cls: c }) }); g.drop(b.x, b.z, { item: rollItem(lv, { r: 2, cls: c }) }); g.relic(this.boss, b.x, b.z, lv + 1); g.drop(b.x, b.z, { gem: 4 + ((lv / 4) | 0) }); g.run_(this.after(b)); }; b.begin(); let k = 0; while (!b.dead) { k = Math.min(1, k + g.dt * 3); this.k = k; yield; } this.done = true;
  }
  *after(b) { const g = this.g; yield 1.4; this.end = 1; yield 0.5; this.unseal(); g.audio?.music('soft', 2); const s = g.level.unfoldSpot(b.x, b.z, 8) || this; g.setSwitch('boss', true, this); yield* g.scene(this.outro(g, { x: s.x, z: s.z })); if (!g.turning) g.audio?.music(g.region?.music || 'meadow', 2); }
}

// Strong wind along a strip. It carries anyone who stands up; a folded page lets it pass.
class Wind extends Thing {
  constructor(g, o) { super(g, o); this.hw = o.w; this.hh = o.h; this.a = { E: 0, S: Math.PI / 2, W: Math.PI, N: -Math.PI / 2 }[o.dir || 'E']; this.f = o.force || 9; this.per = o.per || 0; this.ph = o.ph || 0; this.k = 0; }
  update(dt) {
    super.update(dt); const g = this.g, h = g.hero, on = !this.per || (g.S.time + this.ph) % this.per < this.per * 0.6; this.k = damp(this.k, on ? 1 : 0, 6, dt); const dx = h.x - this.x, dz = h.z - this.z, c = Math.cos(this.a), s = Math.sin(this.a), inn = Math.abs(dx) < this.hw && Math.abs(dz) < this.hh;
    if (inn && !g.flat && !g.locked && this.k > 0.3 && h.state !== 'dead') { h.kx += c * this.f * this.k * dt * 6; h.kz += s * this.f * this.k * dt * 6; if ((this.sn = (this.sn || 0) - dt) < 0) { this.sn = 0.7; g.sfx('gust', null, 0.5); } if (h.air < 0.1) h.windy = 0.3; }
    if (Math.abs(dx) < this.hw + 20 && Math.abs(dz) < this.hh + 14 && R() < dt * 34 * this.k) { const x = this.x + (R() * 2 - 1) * this.hw, z = this.z + (R() * 2 - 1) * this.hh, v = 13 + R() * 8, y = g.level.height(x, z) * (g.flat ? 0 : 1); g.parts.add({ x, y: y + 0.3 + R() * 2, z, vx: c * v, vz: s * v, life: 0.7, size: g.flat ? 0.34 : 0.26, size1: 0.1, f: R() < 0.7 ? F.streak : F.leaf, along: 1, st: 5, color: this.color || 0xf4fbff, a: 0.75, add: 0.3 }); }
  }
  draw() {}
}
// Something nasty that goes off again and again: floor spikes (3D only) or falling icicles.
class Spikes extends Thing {
  constructor(g, o) { super(g, o); this.per = o.per || 2.4; this.ph = o.ph || 0; this.add('spike_trap', { s: 1 }); this.sp = this.add('spike_trap.spikes', { y: -1.2, s: 1 }); this.up = 0; this.hitT = 0; }
  update(dt) { super.update(dt); const g = this.g, h = g.hero, q = ((g.S.time + this.ph) % this.per) / this.per; const on = q > 0.6; if (on && !this.on && Math.hypot(h.x - this.x, h.z - this.z) < 16) g.sfx('spike', this, 0.35); this.on = on; this.up = damp(this.up, on ? 1 : q > 0.46 ? 0.22 : 0, on ? 26 : 10, dt); this.hitT -= dt; if (on && this.up > 0.6 && !g.flat && this.hitT <= 0 && !g.locked && h.air < 0.3 && Math.abs(h.x - this.x) < 1.9 && Math.abs(h.z - this.z) < 1.9 && Math.abs(h.gy - this.y) < 0.6) { this.hitT = 0.8; h.hurt(null, { pct: 0.09, kx: h.x - this.x || 0.1, kz: h.z - this.z, kb: 6 }); } }
  draw() { const f = foldAt(this.x, this.z); this.sp.off[1] = -1.2 + this.up * 1.2 * (1 - 0.8 * f); this.place(); this.sp.visible = this.up > 0.03; }
}
class Icicles extends Thing {
  constructor(g, o) { super(g, o); this.R = (o.r || 5) * 2; this.per = o.per || 1.5; this.e = 1; }
  update(dt) { super.update(dt); const g = this.g, h = g.hero; if (g.locked || g.boss || Math.hypot(h.x - this.x, h.z - this.z) > this.R + 4) return; this.e -= dt; if (this.e > 0) return; this.e = this.per * (0.7 + R() * 0.6); for (let i = 0; i < (this.n || 1); i++) { const a = R() * TAU, d = i === 0 && R() < 0.6 ? R() * 1.6 : R() * 6, x = h.x + h.vx * 0.5 + Math.cos(a) * d, z = h.z + h.vz * 0.5 + Math.sin(a) * d; if (g.level.dryAt(x, z, 0.3) && Math.hypot(x - this.x, z - this.z) < this.R) g.run_(this.fall(x, z)); } }
  *fall(x, z) { const g = this.g, y = g.level.height(x, z), T = 1.05, r = 1.5; g.decals.add({ k: D.circle, x, y, z, sx: r, sy: r, life: T, color: 0xff9a2a, a: 0.85 }); yield T - 0.28; const m = g.mesh('ice_spike'); m.rotation.x = Math.PI; try { for (let q = 0; q < 1; q += g.dt / 0.28) { m.position.set(x, y * (1 - foldAt(x, z)) + 2 + (1 - q * q) * 13, z); m.scale.setScalar(1.15); m.visible = !g.flat; yield; } } finally { g.unmesh(m); } g.sfx('shatter', { x, z }, 0.5); g.combat.ring(x, y * (g.flat ? 0 : 1), z, r * 1.3, 0xbfe8ff, 0.3); g.parts.burst(9, { x, z, y: y * (g.flat ? 0 : 1) + 0.4, life: 0.6, size: 0.4, f: F.shard, color: 0xcfefff, grav: 12 }, (p) => { const a = R() * TAU; p.vx = Math.cos(a) * 5; p.vz = Math.sin(a) * 5; p.vy = 3 + R() * 3; p.vr = 9; }); const h = g.hero; if (Math.hypot(h.x - x, h.z - z) < r + 0.3) { if (g.flat) { if (h.foldT < 0.3 && h.state !== 'dead') g.perfect('flip'); } else h.hurt(null, { pct: 0.11, kx: h.x - x || 0.1, kz: h.z - z, kb: 7 }); } }
  draw() {}
}

// People.
export class Npc extends Actor {
  constructor(g, o) {
    const n = NPCS[o.id_], m = n.look ? makeCreature(n.look) : new CharModel(n.char); super(g, m, { x: o.x, z: o.z, yaw: o.r ?? 0, r: 0.5, s: (n.s || 1) * (o.s || 1) }); this.npc = true; this.o = o; this.n = n; this.id = o.id_; if (o.down) this.lean = -1.5; this.height = n.h || 2.2; this.yaw0 = this.yaw; if (n.gear) for (const k in n.gear) m.equip(k, n.gear[k][0], { grip: n.gear[k][1] }); if (n.tint) m.mat.uniforms.uTint.value.setRGB(...n.tint); if (n.hue) m.mat.uniforms.uHue.value.set(...n.hue); this.clip = o.clip || n.clip || 'Idle'; if (m.anim) m.anim.play(this.clip, { from: R() }); this.c = o.ghost ? null : g.level.addDyn({ x: this.x, z: this.z, r: 0.55, y: this.gy, h: 2, own: this }); this.useR = 2.1; this.verb = o.verb || n.verb || ['말하기', 'Talk']; this.type = 'npc'; this.turn = 7; if (n.fly) this.air = n.fly;
  }
  canUse() { return !this.off && this.visible && (this.g.flat || Math.abs(this.g.hero.gy - this.gy) < 1.4) && !!this.talk; }
  get talk() { return this.o.talk || this.n.talk; }
  use() { const g = this.g; this.face(g.hero.x, g.hero.z); g.hero.face(this.x, this.z); g.track('talk', 1, this.id); const s = this.talk(g, this); if (s && s.next) g.run_(g.scene(s)); }
  update(dt) { const g = this.g, d = this.distTo(g.hero); if (this.lean && !this.o.down) { this.lean = damp(this.lean, 0, 2.2, dt); if (this.lean > -0.02) this.lean = 0; } if (this.o.pal) { this.visible = g.S.hero !== this.o.pal; if (this.c) this.c.off = !this.visible; } if (this.walk) { const w = this.walk; const dx = w.x - this.x, dz = w.z - this.z, l = Math.hypot(dx, dz); if (l < 0.15) { this.walk = null; this.m.anim?.play(this.clip); if (this.c) { this.c.x = this.x; this.c.z = this.z; this.c.off = false; } } else { const v = Math.min(l, (w.v || 4) * dt); this.x += (dx / l) * v; this.z += (dz / l) * v; this.yawTo = Math.atan2(dx, dz); g.level.ground(this, false, true); if (this.c) this.c.off = true; } } else if (d < 4.5 && !this.o.still) this.face(g.hero.x, g.hero.z); else if (!this.hold) this.yawTo = this.yaw0; this.yaw += wrapA(this.yawTo - this.yaw) * (1 - Math.exp(-this.turn * dt)); if (this.n.fly) this.air = this.n.fly + Math.sin(this.t * 2) * 0.15; }
  go(x, z, v = 4) { this.walk = { x, z, v }; this.yaw0 = this.yawTo; if (this.m.anim) this.m.anim.play(v > 3 ? 'Running_A' : 'Walking_A'); }
  draw(dt, sc) { const g = this.g; if (!this.visible) { this.m.visible = false; return; } const dx = Math.abs(this.x - g.hero.x), dz = Math.abs(this.z - g.hero.z); if (dx + dz > 40 && !g.camAt) { this.m.visible = false; return; } this.sync(dt); this.shadow(); if (g.locked) return; const d = Math.hypot(dx, dz), mk = g.quests?.markFor(this.id), v = g.tv.set(this.x, this.dy + this.h + 0.35, this.z), o = g.over.tmp; g.e.project(v, o); if (o.behind) return; if (d < 7 && this.n.name) g.over.text(t(this.n.name), o.x, o.y, 13 * sc, 0xfff6dc); if (mk) g.over.text(mk[0], o.x, o.y - (d < 7 ? 25 : 8) * sc + Math.sin(this.t * 4) * 3 * sc, 30 * sc, mk[1]); }
  remove() { if (this.c) this.g.level?.removeDyn(this.c); super.remove(); }
}
const KINDS = { chest: Chest, mark: Bookmark, exit: Exit, sign: Sign, crate: Breakable, crystal: Crystal, plate: Plate, block: Block, gate: Gate, trig: Trigger, shard: Shard, drop: Drop, deco: Deco, arena: Arena, npc: Npc, bossgate: BossGate, wind: Wind, spikes: Spikes, icicles: Icicles };
export const addKinds = (o) => Object.assign(KINDS, o);
export function makeThing(g, o) { if (o.if && !o.if(g)) return null; const K = KINDS[o.type]; if (!K) throw new Error('unknown thing ' + o.type); const q = new K(g, o); return q.gone ? null : q; }
void LH;
