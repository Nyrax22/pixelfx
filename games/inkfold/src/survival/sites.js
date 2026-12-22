// What waits at the places of the island: chests with verses, battle totems, guardians, cages, springs, altars, traders.
import { goalAt } from './goals.js';
import { Isle } from './isle.js';
import { VERSES, VR, rollVerses } from './verses.js';
import { BUFFS, RES, FOOD, RECIPES, WILD } from './data.js';
import { Thing, Arena, addKinds } from '../world/things.js';
import { Boss } from '../actors/boss.js';
import { CharModel } from '../gfx/models.js';
import { ENEMIES } from '../data/enemies.js';
import { HEROES, ORDER } from '../data/heroes.js';
import { rollItem } from '../data/items.js';
import { foldAt } from '../gfx/uniforms.js';
import { D, F } from '../gfx/fx.js';
import { t } from '../core/i18n.js';
import { TAU, clamp, damp, easeOutBack, hashStr, rng, weighted } from '../core/math.js';

const R = Math.random, ri = (a, b) => a + Math.floor(R() * (b - a + 1));
const say = (g, kr, en, ic) => g.toast([kr, en], ic);

/* ---------- chests ---------- */
// price, which verses, days until it fills again
export const TIER = [
  { n: ['낡은 상자', 'Old chest'], p: 0, m: 'chest', s: 0.85, days: 7, c: 0xfff0c0, tint: 0xd8c0a0 }, { n: ['상자', 'Chest'], p: 25, m: 'chest', s: 0.95, w: [70, 27, 3], days: 9, c: 0xfff0c0 },
  { n: ['푸른 상자', 'Blue chest'], p: 70, m: 'chest', s: 1.05, w: [0, 90, 10], days: 12, c: 0x7cc4ff, tint: 0x8fc4ff }, { n: ['금박 상자', 'Gilded chest'], p: 220, m: 'chest_gold', s: 1.2, w: [0, 0, 1], days: 16, c: 0xffd23a },
];
class VChest extends Thing {
  constructor(g, o) { super(g, o); const T = (this.T = TIER[o.tier]); if (o.guard) this.lock = () => !this.clear; this.open = (g.isle.sv.open[this.key] || 0) > g.isle.sv.day; this.body = this.add(T.m, { s: T.s, tint: T.tint }); this.lid = this.add(T.m + '.lid', { y: 0.5 * T.s, z: -0.565 * T.s, s: T.s, tint: T.tint }); this.solid(T.m, T.s, { h: 1 }); this.lidA = this.open ? 1 : 0; this.useR = 2.1; this.type = 'chest'; this.gold = o.tier === 3; if (o.tier > 1) this.lum = o.tier === 3 ? [1.2, 0.9, 0.3, 6] : [0.3, 0.7, 1.2, 5]; }
  get price() { const I = this.g.isle; return this.free || !this.T.p ? 0 : Math.round((this.T.p * (1 + 0.1 * (I.sv.day - 1)) * (1 + (I.sv.vol - 1) * 1.2)) / 5) * 5; }
  get verb() { const p = this.price; return p ? [`열기 (금화 ${p})`, `Open (${p} gold)`] : ['열기', 'Open']; }
  set verb(v) { void v; }
  canUse() { return !this.open && !(this.lock && this.lock()) && super.canUse(); }
  use() {
    const g = this.g, S = g.S, I = g.isle, p = this.price; if (S.gold < p) { g.sfx('deny'); say(g, `금화가 ${p - S.gold} 모자랍니다.`, `You need ${p - S.gold} more gold.`, 'gold'); return; } S.gold -= p; this.open = true; I.sv.open[this.poi?.id] = I.sv.open[this.key] = I.sv.day + this.T.days; I.sv.nchest = (I.sv.nchest || 0) + 1; S.st.chests++; g.track('chest', 1, this.key); g.sfx('chest', this); if (p) g.sfx('coin'); g.run_(this.spill());
  }
  *spill() {
    const g = this.g, I = g.isle, T = this.T, dir = this.r || 0; g.hero.face(this.x, this.z); yield 0.22; for (let i = 0; i < 18 + this.tier * 6; i++) g.parts.add({ x: this.x, y: this.dy + 0.9, z: this.z, vx: (R() - 0.5) * 5, vz: (R() - 0.2) * 5, vy: 5 + R() * 4, grav: 9, life: 1, size: 0.4, size1: 0.1, f: F.star, color: T.c, add: 1, vr: 5 }); g.combat.ring(this.x, this.dy, this.z, 2.6 + this.tier * 0.6, T.c, 0.5);
    if (!this.tier) { g.coins(this.x, this.dy + 1, this.z, ri(9, 16) + I.sv.day * 3); const lt = weighted([[['wood', 4, 8], 3], [['stone', 3, 6], 3], [['berry', 2, 4], 3], [['bread', 1, 2], 2], [['fiber', 4, 7], 2], [['copper', 2, 4], I.sv.day > 1 ? 2 : 0.6], [['paper', 4, 8], 2]], R()); I.pop(lt[0], ri(lt[1], lt[2]), this.x, this.y, this.z); if (R() < 0.3) { yield 0.3; this.verse([85, 15, 0]); } }
    else { if (R() < 0.35) g.drop(this.x + Math.sin(dir) * 1.8, this.z + Math.cos(dir) * 1.8, { gem: this.tier, from: this }); if (this.tier > 1 && R() < 0.4) g.drop(this.x + Math.sin(dir + 0.7) * 1.9, this.z + Math.cos(dir + 0.7) * 1.9, { item: rollItem(I.wildLv(this.x, this.z), { luck: this.tier, cls: g.classes() }), from: this }); this.verse(T.w); } g.save();
  }
  // A guarded chest: its keepers stand round it until the hero has dealt with all of them.
  watch() {
    const g = this.g, I = g.isle, h = g.hero, d = Math.hypot(h.x - this.x, h.z - this.z); if (this.clear) return; if (!this.list) { if (d > 30 || g.lock || g.boss) return; const K = KEEP[this.guard], b = I.W.biome(this.x / 2, this.z / 2), pool = K.pool || WILD[b].filter((q) => !ENEMIES[q[0]].flee && !ENEMIES[q[0]].big), day = I.sv.day + (I.sv.vol - 1) * 12, lv = I.wildLv(this.x, this.z) + 1, n = K.n + (day > 5 ? 1 : 0); this.list = []; for (let i = 0; i <= n; i++) { const a = (i / (n + 1)) * TAU + 0.5, boss = !i; this.list.push(g.spawn(boss && K.head ? K.head : weighted(pool.map((q) => [q[0], q[1]]), R()), this.x + Math.cos(a) * (boss ? 3 : 5.5), this.z + Math.sin(a) * (boss ? 3 : 4.6) + 1.4, { lv, leash: 22, elite: boss && day > 2 ? (hashStr(this.key) % 2 ? '2D' : '3D') : null, hpMul: boss ? 1.4 : 1, s: boss ? 1.25 : undefined })); this.list[i].noOffer = true; } return; }
    this.left = 0; for (const e of this.list) if (!e.dead && !e.gone) this.left++; if (!this.left) { this.clear = true; g.sfx('clear'); say(g, '지키던 적이 모두 사라졌습니다. 상자를 여세요!', 'The keepers are gone. Open the chest!', 'check'); g.combat.ring(this.x, this.dy, this.z, 3.4, this.T.c, 0.7); } else if (d > 64) { for (const e of this.list) if (!e.dead && !e.gone) { e.remove(); e.dead = true; } this.list = null; }
  }
  remove() { for (const e of this.list || []) if (!e.dead && !e.gone && !e.aggro) { e.remove(); e.dead = true; } super.remove(); }
  verse(w) { const g = this.g, I = g.isle, k = weighted(Object.keys(VERSES).filter((v) => !I.shut.includes(v) && !(VERSES[v].max && (I.sv.verses[v] || 0) >= VERSES[v].max)).map((v) => [v, w[VERSES[v].r] / COUNT[VERSES[v].r]]), R()); g.run_(floatVerse(g, k, this.x, this.y + 1, this.z)); }
  update(dt) { super.update(dt); if (this.guard && !this.open) this.watch(); this.lidA = damp(this.lidA, this.open ? 1 : 0, 9, dt); if (!this.open && R() < dt * (2 + this.tier * 2)) this.g.parts.add({ x: this.x + (R() - 0.5) * 1.6, y: this.dy + 0.4 + R(), z: this.z + (R() - 0.5), vy: 0.5, life: 0.9, size: 0.34, f: F.spark6, color: this.T.c, add: 1, vr: 2 }); }
  draw(dt, sc) { this.place(); this.lid.rotation.x = -1.9 * easeOutBack(clamp(this.lidA)) * (this.lidA > 0.01 ? 1 : 0); if (this.c && this.dim) this.c.off = !this.inDim(); if (this.open || this.g.locked) return; this.sketch(); if (this.guard && !this.clear) { if (this.left && Math.hypot(this.g.hero.x - this.x, this.g.hero.z - this.z) < 16) this.label(t([`지키는 적 ${this.left}`, `Keepers ${this.left}`]), sc, 1.9, 0xff9a8a, 15); return; } const g = this.g, p = this.price; if (this.tier > 1) g.decals.put(D.glow, this.x, this.y, this.z, 0, 2, 2, 0, this.T.c, 0.4 + 0.1 * Math.sin(this.t * 2)); if (Math.hypot(g.hero.x - this.x, g.hero.z - this.z) < 11 && p) { const ok = g.S.gold >= p; this.label(String(p), sc, 1.85, ok ? 0xffe08a : 0xff9a8a, 17); const o = g.over.tmp; void o; g.parts.put(this.x - 0.62 - String(p).length * 0.09, this.dy + 1.92, this.z, 0.44, F.coin, 0xffffff, 1); } }
}
const KEEP = { camp: { n: 3 }, nest: { n: 2, pool: [['wolf', 3], ['crane', 2]] }, graves: { n: 3, pool: [['skeleton', 4], ['skRogue', 2]], head: 'skWarrior' } };
const COUNT = [0, 1, 2].map((r) => Object.values(VERSES).filter((v) => v.r === r).length);
// A page rises, turns once, and slips into the hero's book.
function* floatVerse(g, k, x, y, z) { const v = VERSES[k], c = VR[v.r].x; let q = 0; const h = g.hero; g.sfx(v.r > 1 ? 'rare' : 'item'); while (q < 1) { q += g.dt / 0.8; const s = Math.sin(Math.min(1, q) * Math.PI * 0.5), px = x + (h.x - x) * Math.max(0, q - 0.55) * 2.2, pz = z + (h.z - z) * Math.max(0, q - 0.55) * 2.2, f = 1 - foldAt(px, pz), py = y * f + s * 1.9 + (1 - f) * 0.6; g.parts.put(px, py, pz, 2.6, F.dot, c, 0.6, 0, 1); g.parts.put(px, py, pz, 1.25, F.page, 0xfff6dc, 1, Math.sin(q * 6) * 0.25); g.parts.put(px, py, pz, 0.66, F.star, c, 1, q * 3); if (R() < 0.6) g.parts.add({ x: px + (R() - 0.5), y: py + (R() - 0.5), z: pz, vy: -0.6, life: 0.6, size: 0.4, size1: 0.1, f: F.star, color: c, add: 1 }); yield; } g.isle?.verse(k); }

/* ---------- battle totems ---------- */
const TOT = [{ m: 'totem_r', c: 0xff7a5a, n: ['싸움 말뚝', 'Battle totem'], luck: 0.2, cnt: 3 }, { m: 'totem_b', c: 0x6ab8ff, n: ['접힌 말뚝', 'Folded totem'], luck: 0.6, cnt: 3, el: 1 }, { m: 'totem_g', c: 0x8fe07a, n: ['우두머리 말뚝', "Champion's totem"], luck: 0.9, cnt: 1, el: 1, big: 1 }];
// These need the world to stand up: fold back for the player.
const stand = (g) => !g.flat || g.tryFold();
class Totem extends Thing {
  constructor(g, o) { super(g, o); this.T = TOT[o.v || 0]; this.body = this.add(this.T.m); this.solid(this.T.m); this.useR = 2.6; this.verb = ['깨우기', 'Wake it']; this.lum = [((this.T.c >> 16) & 255) / 200, ((this.T.c >> 8) & 255) / 200, (this.T.c & 255) / 200, 7]; }
  get ready() { return !this.on && (this.g.isle.sv.open[this.key] || 0) <= this.g.isle.sv.day; }
  canUse() { return this.ready && super.canUse(); }
  use() { if (!stand(this.g)) return; this.on = true; this.g.run_(this.fight()); }
  reset() { for (const e of this.list || []) if (!e.dead && !e.gone) { e.remove(); e.dead = true; } this.on = false; this.list = null; }
  *fight() {
    const g = this.g, I = g.isle, T = this.T, l = (this.list = []), b = I.W.biome(this.x / 2, this.z / 2), day = I.sv.day + 3 + (I.sv.vol - 1) * 12, pool = WILD[b].filter((q) => q[2] <= day && !ENEMIES[q[0]].flee && (T.big ? 1 : !ENEMIES[q[0]].big)), lv = Math.max(1, I.wildLv(this.x, this.z)); g.sfx('war', this, 0.8); g.combat.ring(this.x, this.dy, this.z, 6, T.c, 0.7); g.e.addShake(0.3); g.audio?.fight?.(true); yield 0.35;
    for (let i = 0; i < T.cnt; i++) { const a = (i / T.cnt) * TAU + R(), k = weighted(pool.map((q) => [q[0], q[1]]), R()), e = g.spawn(k, this.x + Math.cos(a) * 5.5, this.z + Math.sin(a) * 5.5, { lv, spawn: true, leash: 60, elite: T.el ? (i % 2 ? '3D' : '2D') : null, hpMul: T.big ? 1.9 : T.el ? 0.45 : 1.15, s: T.big ? (ENEMIES[k].big ? 1.25 : 1.6) : undefined }); e.aggro = true; e.noOffer = true; l.push(e); yield 0.15; }
    while (l.some((e) => !e.dead)) { if (l.every((e) => e.dead || e.gone)) break; const h = g.hero; if (h.state !== 'dead' && Math.hypot(h.x - this.x, h.z - this.z) > 44) { this.reset(); say(g, '말뚝이 다시 잠들었습니다.', 'The totem falls asleep again.', 'close'); g.audio?.fight?.(false); return; } yield; }
    this.on = false; this.list = null; I.sv.open[this.poi?.id] = I.sv.open[this.key] = I.sv.day + 5; I.sv.ntotem = (I.sv.ntotem || 0) + 1; g.sfx('clear'); g.slow(0.3, 0.5); g.audio?.fight?.(false); g.combat.ring(this.x, this.dy, this.z, 7, T.c, 0.8); g.coins(this.x, this.dy + 1.5, this.z, 10 + 5 * I.sv.day); g.gainXp(12 + lv * 6); I.offer(3, { luck: T.luck + I.sv.day * 0.02 }, 0.9);
  }
  update(dt) { super.update(dt); if ((this.ready || this.on) && R() < dt * (this.on ? 24 : 5)) this.g.parts.add({ x: this.x + (R() - 0.5) * 1.4, y: this.dy + R() * 2.8, z: this.z + (R() - 0.5) * 1.2, vy: 1 + R(), life: 0.9, size: 0.4, size1: 0.1, f: F.star, color: this.T.c, add: 1 }); }
  draw(dt, sc) { this.place(); const g = this.g, on = this.ready || this.on, u = this.body.material.uniforms; u.uTint.value.setScalar(on ? 1 : 0.55); if (on) g.decals.put(D.magic, this.x, this.y, this.z, this.t * (this.on ? 1.6 : 0.4), 2.7, 2.7, 0, this.T.c, 0.55); if (this.on && this.list) this.label(`${this.list.filter((e) => e.dead).length} / ${this.T.cnt}`, sc, 3.7, this.T.c, 19); else if (on && Math.hypot(g.hero.x - this.x, g.hero.z - this.z) < 9) this.label(t(this.T.n), sc, 3.6, 0xfff6dc, 14); }
}

/* ---------- guardians and the throne ---------- */
export const GUARDS = [ // by altar number
  { boss: 'craneQueen', music: 'boss_craneQueen', dy: 6, n: ['종이학 여왕', 'The Crane Queen'] }, { boss: 'librarian', music: 'boss_librarian', n: ['뼈 사서', 'The Bone Librarian'] }, { boss: 'mountain', music: 'boss_mountain', n: ['움직이는 산', 'The Walking Mountain'] }, { boss: 'emberBloom', music: 'boss_emberBloom', n: ['불타는 목차', 'The Burning Index'] }, { boss: 'frogKing', music: 'boss_frogKing', n: ['천 겹 개구리', 'The Thousandfold Frog'] },
];
class Altar extends Arena {
  constructor(g, o) { super(g, { ...o, waves: [] }); this.R = o.R0 * 2; const I = g.isle; this.G = GUARDS[o.n]; this.body = this.add('altar_' + o.n); this.solid('altar_' + o.n); if (!I.sv.guard[o.n]) this.scrap = this.add('scrap_' + o.n, { y: 1.5, s: 0.9 }); this.on = false; this.done = true; this.useR = 3; this.lum = [1.3, 0.5, 0.9, 10]; this.type = 'altar'; this.sync_(); }
  get beaten() { return this.g.isle.sv.guard[this.n]; }
  get ready() { const b = this.beaten; return !this.fightOn && (!b || this.g.isle.sv.day >= b + 6); }
  sync_() { this.verb = this.beaten ? ['다시 겨루기', 'Challenge again'] : ['수호자 깨우기', 'Wake the guardian']; }
  update(dt) { Thing.prototype.update.call(this, dt); if (!this.ready) return; const g = this.g; if (R() < dt * 10) { const a = R() * TAU, r = 1.5 + R() * 2; g.parts.add({ x: this.x + Math.cos(a) * r, y: this.dy + 0.2, z: this.z + Math.sin(a) * r, vy: 1.4 + R() * 1.4, life: 1.3, size: 0.4, size1: 0.1, f: F.star, color: 0xff8ab0, add: 1 }); } if (!this.beaten && Math.hypot(g.hero.x - this.x, g.hero.z - this.z) < 26 && !this.seen) { this.seen = 1; g.ui.region(this.G.n, ['수호자의 제단', "A guardian's altar"]); } }
  canUse() { return this.ready && !this.g.boss && Math.abs(this.g.hero.gy - this.y) < 2; }
  use() { const g = this.g; if (!stand(g)) return; const lv = this.lvl(), d = lv - g.S.lvl; g.ui.confirm(t([`${this.G.n[0]} (Lv.${lv})와 겨룰까요?${d > 4 ? '\n지금은 벅찬 상대입니다.' : ''}`, `Fight ${this.G.n[1]} (Lv.${lv})?${d > 4 ? '\nThis will be a hard fight.' : ''}`]), t(['겨루기', 'Fight']), () => { this.fightOn = true; g.run_(this.fight()); }); }
  lvl() { const I = this.g.isle; return Math.round((this.p?.lv ?? 5) + 1 + (I.sv.day - 1) * 0.3 + I.tough + (this.beaten ? 4 : 0)); }
  reset() { if (!this.fightOn) return; this.fightOn = false; this.end = 0; this.k = 0; this.down = 0; if (this.c) this.c.off = false; this.unseal(); if (this.b && !this.b.gone) { this.b.remove(); this.b.dead = true; } this.b = null; this.g.boss = null; this.g.ui.boss(null); }
  *fight() {
    const g = this.g, I = g.isle, G = this.G, lv = this.lvl(), first = !this.beaten; g.save(); this.down = 1; if (this.c) this.c.off = true; g.audio?.music(null, 0.8); this.seal(); this.end = 0; g.run.taken = 0; const b = (this.b = new Boss(g, G.boss, { level: lv, center: { x: this.x, z: this.z }, radius: this.R - 1, x: this.x, z: this.z - 5, atkMul: 2.1, hpMul: g.diff.hp * 2.1 * (1 + 0.4 * I.squad.length) })); this.gather(); b.yaw = b.yawTo = 0; g.enemies.push(b); let k = 0; g.combat.ring(b.x, b.dy, b.z, 9, 0xff8ab0, 0.9); g.e.addShake(0.9); g.flash(0.5); g.ui.region(G.n, ['수호자', 'Guardian']); g.sfx('bossRoar', b); while (k < 1) { k = Math.min(1, k + g.dt * 2.5); this.k = k; yield; } g.audio?.music(G.music, 0.3);
    b.loot = () => { const S = g.S; S.beast[G.boss] = (S.beast[G.boss] || 0) + 1; if (!g.run.taken) S.st.nohit = 1; g.drop(b.x, b.z, { item: rollItem(lv + 1, { r: first ? 3 : 2, cls: g.classes() }) }); I.relic(G.boss, b.x, b.z, lv + 1); g.drop(b.x, b.z, { gem: 5 + ((lv / 4) | 0) }); g.coins(b.x, b.dy + 1, b.z, 60 + lv * 9); g.run_(this.won(first)); }; b.begin(); while (!b.dead) yield;
  }
  *won(first) {
    const g = this.g, I = g.isle; this.fightOn = false; yield 1.3; this.end = 1; this.down = 0; if (this.c) this.c.off = false; yield 0.4; this.unseal(); I.sv.guard[this.n] = I.sv.day; g.audio?.music(I.song(), 2); if (first) { if (this.scrap) { const m = this.scrap; let q = 0; const x = this.x, z = this.z, h = g.hero; this.parts = this.parts.filter((p) => p !== m); while (q < 1) { q += g.dt / 1.1; const e = q * q * (3 - 2 * q); m.position.set(x + (h.x - x) * e, (this.y + 1.5) * (1 - foldAt(x, z)) + Math.sin(q * Math.PI) * 3 + e * 0.6, z + (h.z - z) * e); m.rotation.y += g.dt * 9; m.scale.setScalar(0.9 * (1 - e * 0.5)); yield; } g.unmesh(m); this.scrap = null; } const n = Object.keys(I.sv.guard).length; g.ui.great?.([`찢긴 표지 ${n} / 5`, `Torn cover ${n} / 5`]); I.offer(3, { luck: 1.4, least: 1 }, 2.4); if (n === 5) g.after(() => { say(g, '표지가 완성되었습니다. 활자의 폐허에서 왕좌가 열립니다!', 'The cover is whole. The throne opens in the ruins of type!', 'crown'); I.sv.goal = Math.max(I.sv.goal, goalAt('king')); }); } else I.offer(3, { luck: 2.2, least: 1 }, 1.2); this.sync_(); g.found?.('guard', this.G.boss); g.save();
  }
  draw(dt, sc) { Arena.prototype.draw.call(this, dt); this.dn = damp(this.dn || 0, this.down ? 1 : 0, 3, dt); this.lift = -2.6 * this.dn; Thing.prototype.place.call(this); const g = this.g; if (this.dn > 0.98) for (const m of this.parts) m.visible = false; if (this.ready) g.decals.put(D.magic, this.x, this.y, this.z, this.t * 0.3, 4, 4, 0, 0xff8ab0, 0.6); if (this.scrap && this.parts.includes(this.scrap)) { this.scrap.rotation.y = this.t * 0.9; this.scrap.position.y += Math.sin(this.t * 1.8) * 0.12; } if (this.ready && !g.locked && Math.hypot(g.hero.x - this.x, g.hero.z - this.z) < 13) this.label(`${t(this.G.n)} Lv.${this.lvl()}`, sc, 3.4, 0xffc0d0, 15); }
  remove() { super.remove(); for (const m of this.parts) this.g.unmesh(m); if (this.c) this.g.level?.removeDyn(this.c); if (this.fightOn) { this.g.boss = null; this.g.ui.boss(null); } }
}
class Throne extends Arena {
  constructor(g, o) { super(g, { ...o, waves: [] }); this.R = o.R0 * 2; this.done = true; this.on = false; this.useR = 4; this.lum = [1.6, 1.2, 0.5, 14]; this.type = 'throne'; this.verb = ['왕에게 도전하기', 'Challenge the King']; this.body = this.add('st_throne'); this.solid('st_throne'); }
  get n5() { return Object.keys(this.g.isle.sv.guard).length; }
  canUse() { return !this.fightOn && !this.g.boss && Math.abs(this.g.hero.gy - this.y) < 2.5; }
  update(dt) { Thing.prototype.update.call(this, dt); const g = this.g; if (this.n5 >= 5 && R() < dt * 14) { const a = R() * TAU, r = 2 + R() * 6; g.parts.add({ x: this.x + Math.cos(a) * r, y: this.dy + 0.2, z: this.z + Math.sin(a) * r, vy: 2, life: 1.4, size: 0.5, size1: 0.1, f: F.star, color: 0xffd23a, add: 1 }); } }
  use() { const g = this.g, I = g.isle, n = this.n5; if (n < 5) { g.sfx('deny'); say(g, `표지 조각이 ${5 - n}장 더 필요합니다.`, `You need ${5 - n} more pieces of the cover.`, 'lock'); return; } if (!stand(g)) return; if (I.sv.won) { g.ui.volumeEnd(I); return; } g.ui.confirm(t([`납작왕 (Lv.${this.lvl()})에게 도전할까요?`, `Challenge the Flat King (Lv.${this.lvl()})?`]), t(['도전하기', 'Challenge']), () => { this.fightOn = true; g.run_(this.fight()); }); }
  lvl() { const I = this.g.isle; return Math.round(17 + (I.sv.day - 1) * 0.25 + I.tough); }
  reset() { Altar.prototype.reset.call(this); }
  *fight() {
    const g = this.g, lv = this.lvl(); g.save(); this.down = 1; if (this.c) this.c.off = true; g.audio?.music(null, 0.8); this.seal(); this.end = 0; const b = (this.b = new Boss(g, 'king', { level: lv, center: { x: this.x, z: this.z }, radius: this.R - 1, x: this.x, z: this.z - 6, atkMul: 2, hpMul: g.diff.hp * 1.25 * (1 + 0.4 * g.isle.squad.length) })); this.gather(); b.yaw = b.yawTo = 0; g.enemies.push(b); g.flash(0.7); g.e.addShake(1); g.ui.region(['납작왕', 'The Flat King'], ['모든 페이지의 주인', 'Lord of every page']); g.sfx('bossRoar', b); let k = 0; while (k < 1) { k = Math.min(1, k + g.dt * 2); this.k = k; yield; } g.audio?.music('boss_king', 0.3);
    b.loot = () => { g.S.beast.king = (g.S.beast.king || 0) + 1; g.drop(b.x, b.z, { item: rollItem(lv + 2, { r: 4, cls: g.classes() }) }); g.isle.relic('king', b.x, b.z, lv + 2, 1); g.drop(b.x, b.z, { gem: 20 }); g.coins(b.x, b.dy + 1, b.z, 600); g.run_(this.won()); }; b.begin(); while (!b.dead) yield;
  }
  *won() { const g = this.g, I = g.isle; this.fightOn = false; yield 1.8; this.end = 1; this.down = 0; if (this.c) this.c.off = false; yield 0.6; this.unseal(); I.sv.won = 1; I.sv.wonDay = I.sv.day; g.found?.('win', I.sv.vol); g.audio?.music('title', 2); g.save(); yield 2.2; g.after(() => g.ui.volumeEnd(I)); }
  draw(dt, sc) { Arena.prototype.draw.call(this, dt); this.dn = damp(this.dn || 0, this.down ? 1 : 0, 3, dt); this.lift = -5.2 * this.dn; Thing.prototype.place.call(this); if (this.dn > 0.98) for (const m of this.parts) m.visible = false; const g = this.g, d = Math.hypot(g.hero.x - this.x, g.hero.z - this.z); if (d < 30) g.decals.put(D.magic, this.x, this.y, this.z, this.t * 0.25, 6, 6, 0, this.n5 >= 5 ? 0xffd23a : 0x8a7a9a, 0.6); if (d < 16 && !this.fightOn && !g.locked) this.label(this.n5 >= 5 ? t(['왕좌가 열렸습니다', 'The throne is open']) : `${t(['찢긴 표지', 'Torn cover'])} ${this.n5} / 5`, sc, 5.6, 0xffe08a, 17); }
}

/* ---------- a friend behind bars ---------- */
class Cage extends Thing {
  constructor(g, o) {
    super(g, o); const I = g.isle, left = ORDER.filter((id) => id !== (I.sv.first || 'rian')); this.who = left[o.n % 3]; this.free = !!I.sv.open[this.key]; if (this.free) { this.body = null; this.off = true; return; } if (g.S.party.includes(this.who)) this.who = null; this.body = this.add('st_cage'); this.solid('st_cage'); this.useR = 2.8; this.verb = ['우리 열기', 'Open the cage']; this.lum = [1, 0.8, 0.5, 7]; if (this.who) { const d = HEROES[this.who]; this.m = new CharModel(d.char, { gear: d.gear }); this.m.anim?.play('Sit_Floor_Idle', { fade: 0 }); g.e.scene.add(this.m); }
  }
  canUse() { return !this.free && !this.on && super.canUse(); }
  reset() { for (const e of this.list || []) if (!e.dead && !e.gone) { e.remove(); e.dead = true; } this.on = false; this.list = null; }
  use() { const g = this.g; if (this.won_) { this.openUp(); return; } if (!stand(g)) return; this.on = true; g.run_(this.fight()); }
  *fight() {
    const g = this.g, I = g.isle, lv = Math.max(2, I.wildLv(this.x, this.z)), l = (this.list = []), b = I.W.biome(this.x / 2, this.z / 2), pool = WILD[b].filter((q) => !ENEMIES[q[0]].flee && !ENEMIES[q[0]].big); say(g, '함정입니다! 우리를 지키던 적들이 나타납니다.', 'A trap! The guards of the cage appear.', 'skull'); g.sfx('arena', this); g.e.addShake(0.4); g.audio?.fight?.(true); const N = this.n ? 4 : 3; for (let i = 0; i < N; i++) { const a = (i / N) * TAU + 0.6, e = g.spawn(weighted(pool.map((q) => [q[0], q[1]]), R()), this.x + Math.cos(a) * 6, this.z + Math.sin(a) * 6, { lv: this.n ? lv : Math.min(lv, 2), spawn: true, leash: 50, elite: i === 3 ? '3D' : null, hpMul: i === 3 ? 0.6 : 1, atkMul: this.n ? undefined : 1 }); e.aggro = true; e.noOffer = true; l.push(e); yield 0.18; }
    while (l.some((e) => !e.dead && !e.gone)) { if (Math.hypot(g.hero.x - this.x, g.hero.z - this.z) > 44 && g.hero.state !== 'dead') { this.reset(); return; } yield; } if (!this.list) return; this.on = false; this.list = null; this.won_ = true; g.sfx('clear'); g.audio?.fight?.(false); say(g, '적을 모두 물리쳤습니다. 우리를 여세요!', 'All clear. Open the cage!', 'check'); g.combat.ring(this.x, this.dy, this.z, 4, 0xffe08a, 0.7);
  }
  openUp() {
    const g = this.g, I = g.isle, S = g.S; this.free = true; I.sv.open[this.poi?.id] = I.sv.open[this.key] = 9e9; g.sfx('gate', this); g.combat.burstPaper?.({ x: this.x, dy: this.dy, y: this.dy, z: this.z, r: 1, h: 2 }, [0xc79561, 0x8a5a3a], 22); g.combat.dust(this.x, this.dy, this.z, 12, 1.4); for (const m of this.parts) g.unmesh(m); this.parts = []; g.level.removeDyn(this.c); this.c = null; this.lum = null; if (this.m) { g.e.scene.remove(this.m); this.m.dispose?.(); this.m = null; }
    if (this.who) { const id = this.who, H = S.heroes[id]; S.party.push(id); H.eq.w = rollItem(Math.max(2, S.lvl), { k: 'w', cls: [HEROES[id].weapon], r: 1 }); g.dirty(); H.hp = g.calc(id).hp; g.setParty(); g.ui.party(); g.ui.join(id); g.sfx('levelup'); g.found?.('hero', id); const q = g.heroes[id]; Object.assign(q, { x: this.x, z: this.z + 2.2, yaw: 0, yawTo: 0, gy: 99 }); g.level.ground(q, true, g.flat); g.run_((function* () { yield 2.6; q.ctl.say?.('join'); })()); g.hint('mate'); } else { g.coins(this.x, this.dy + 1, this.z, 90); I.offer(3, { luck: 1.5, least: 1 }, 0.8); } g.save();
  }
  draw(dt, sc) { if (this.free) return; this.place(); const f = foldAt(this.x, this.z); if (this.m) { const s = 1 + 0.1 * f; this.m.position.set(this.x, this.y * (1 - f) + 0.25, this.z); this.m.rotation.set(-0.5 * f, 0.4, 0); this.m.scale.setScalar(s); this.m.tick(dt, this.g.flat ? 1 / 11 : 0); this.m.updateMatrixWorld(true); } const g = this.g; if (!g.locked && Math.hypot(g.hero.x - this.x, g.hero.z - this.z) < 15) this.label(this.who ? t(['살려 주세요!', 'Help me!']) : t(['낡은 우리', 'An old cage']), sc, 3.4 + Math.sin(this.t * 4) * 0.06, 0xffe9a8, 16); }
  remove() { if (this.m) { this.g.e.scene.remove(this.m); this.m.dispose?.(); this.m = null; } super.remove(); }
}

/* ---------- small wonders ---------- */
const SITE = {
  spring: { verb: ['물 마시기', 'Drink'], days: 1, n: ['맑은 샘', 'Clear spring'], use(g, I) { g.restAll(); I.sv.hunger = Math.min(100, I.sv.hunger + 25); g.sfx('potion'); say(g, '맑은 샘물이 몸을 채웁니다.', 'Clear water fills you up.', 'heart'); } },
  statue: { verb: ['어루만지기', 'Touch'], days: 1, n: ['축복의 석상', 'Statue of blessing'], use(g, I, q) { const k = ['atk', 'def', 'spd', 'crit', 'regen'][hashStr(q.key + I.sv.day) % 5]; I.buff(k, 240); g.sfx('questDone'); } },
  shrine: { n: ['글귀 제단', 'Shrine of verses'], cost: (I, n) => Math.round((35 * 1.6 ** n * (1 + 0.08 * (I.sv.day - 1)) * (1 + (I.sv.vol - 1))) / 5) * 5, max: 3, use(g, I, q) { const p = q.price; if (g.S.gold < p) { g.sfx('deny'); say(g, `금화가 ${p - g.S.gold} 모자랍니다.`, `You need ${p - g.S.gold} more gold.`, 'gold'); return false; } g.S.gold -= p; g.sfx('coin'); if (R() < 0.62) { const k = rollVerses(1, { luck: 0.7, own: I.sv.verses, shut: I.shut })[0]; if (k) g.run_(floatVerse(g, k, q.x, q.y + 2, q.z)); } else { g.sfx('smoke', q); g.combat.dust(q.x, q.dy + 1.5, q.z, 10, 1.2, 0x8a7a9a); say(g, '제단은 아무 말이 없습니다.', 'The shrine stays silent.', 'close'); } return true; } },
  picnic: { verb: ['앉아 먹기', 'Sit down and eat'], days: 2, n: ['소풍 자리', 'Picnic spot'], use(g, I, q) { g.heal(g.hero, g.stats(g.hero.id).hp * 0.4); I.sv.hunger = Math.min(100, I.sv.hunger + 45); I.pop(['soup', 'pie', 'stew', 'bread', 'steak'][ri(0, 4)], 1, q.x, q.y + 1, q.z); g.sfx('potion'); say(g, '따뜻한 음식이 차려져 있습니다.', 'Somebody has laid out warm food.', 'tea'); } },
  library: { verb: ['책 찾아보기', 'Search the shelves'], days: 1e6, n: ['숲속 책장', 'Forgotten shelves'], use(g, I, q) { I.reveal(q.x, q.z, 7); g.sfx('book'); say(g, '오래된 지도를 찾았습니다. 주변 땅이 지도에 나타납니다.', 'You found an old map. The land around appears on yours.', 'map'); I.offer(3, { luck: 0.5 }, 0.7); } },
  chart: { verb: ['지도 보기', 'Read the map'], days: 1e6, n: ['길잡이 바위', 'Wayfinder stone'], use(g, I, q) { I.reveal(q.x, q.z, 5); g.sfx('page'); say(g, '주변 땅이 지도에 나타납니다.', 'The land around appears on your map.', 'map'); } },
};
class Site extends Thing {
  constructor(g, o) { super(g, o); const K = (this.K = SITE[o.k]); if (o.m) { this.body = this.add(o.m, { s: o.s || 1, tint: o.tint }); if (!o.soft_) this.solid(o.m, o.s || 1); } this.useR = o.useR || 2.4; if (K.verb) this.verb = K.verb; this.lum = o.lum || [0.7, 0.8, 1, 6]; this.type = 'site'; }
  get cnt() { return this.g.isle.sv.open[this.key + '#'] || 0; }
  get price() { return this.K.cost(this.g.isle, this.cnt); }
  get verb() { return this.K.cost ? [`소원 빌기 (금화 ${this.price})`, `Make a wish (${this.price} gold)`] : this.v_; }
  set verb(v) { this.v_ = v; }
  get ready() { return this.K.max ? this.cnt < this.K.max : (this.g.isle.sv.open[this.key] || 0) <= this.g.isle.sv.day; }
  canUse() { return this.ready && super.canUse(); }
  use() { const g = this.g, I = g.isle; if (this.K.use(g, I, this) === false) return; if (this.K.max) { I.sv.open[this.key + '#'] = this.cnt + 1; if (this.cnt >= this.K.max) I.sv.open[this.poi?.id] = 9e9; } else I.sv.open[this.poi?.id] = I.sv.open[this.key] = I.sv.day + this.K.days; g.combat.ring(this.x, this.dy, this.z, 3.4, 0xbfe8ff, 0.6); for (let i = 0; i < 16; i++) { const a = R() * TAU; g.parts.add({ x: this.x + Math.cos(a) * 1.2, y: this.dy + 0.3, z: this.z + Math.sin(a) * 1.2, vy: 2 + R() * 3, life: 0.9, size: 0.45, size1: 0.1, f: F.star, color: 0xd8f0ff, add: 1 }); } g.save(); }
  update(dt) { super.update(dt); if (this.ready && R() < dt * 4) this.g.parts.add({ x: this.x + (R() - 0.5) * 2, y: this.dy + 0.4 + R() * 1.6, z: this.z + (R() - 0.5) * 1.6, vy: 0.6, life: 1.1, size: 0.34, f: F.spark6, color: 0xdff4ff, add: 1 }); }
  draw(dt, sc) { this.place(); const g = this.g; if (!this.ready || g.locked) return; g.decals.put(D.glow, this.x, this.y, this.z, 0, 2.6, 2.6, 0, 0x9fd8ff, 0.35 + 0.08 * Math.sin(this.t * 2)); if (Math.hypot(g.hero.x - this.x, g.hero.z - this.z) < 9) this.label(t(this.K.n), sc, this.ly || 3, 0xe8f6ff, 14); }
}
// A station that belongs to a village: anyone may work at it.
class Craft extends Thing { constructor(g, o) { super(g, o); this.add(o.m); this.solid(o.m); this.useR = 2.6; this.verb = ['만들기', 'Craft']; this.type = 'craft'; } use() { this.g.ui.craftMenu(this.tab, this); } draw(dt, sc) { this.place(); const h = this.g.hero; if (!this.g.locked && Math.hypot(h.x - this.x, h.z - this.z) < 7) this.label(t(this.n), sc, 2.7, 0xfff0c8, 14); } }
addKinds({ craft: Craft, vchest: VChest, totem: Totem, altar: Altar, throne: Throne, cage: Cage, site: Site });

Object.assign(Isle.prototype, {
  buff(k, s) { const o = this.sv.buffs.find((b) => b[0] === k); if (o) o[1] = Math.max(o[1], s); else this.sv.buffs.push([k, s]); this.g.dirty(); this.g.ui.last.buff = null; this.g.toast(BUFFS[k].n, BUFFS[k].ic); },
  reveal(x, z, r) { const N = this.W.nc, cx = Math.floor(x / 48), cz = Math.floor(z / 48); for (let j = -r; j <= r; j++) for (let i = -r; i <= r; i++) if (i * i + j * j <= r * r + 1 && cx + i >= 0 && cz + j >= 0 && cx + i < N && cz + j < N) this.fog[(cz + j) * N + cx + i] = 1; this.mapDirty = true; },
  // What a trader has today. The same all day long.
  wares(key) {
    const sv = this.sv, day = sv.day, r = rng(hashStr(`${sv.seed}:${key}:${day}`)), k = (1 + 0.06 * (day - 1)) * (1 + (sv.vol - 1) * 0.8), P = (v) => Math.max(2, Math.round(v * k)), tier = Math.min(4, Math.max(sv.tool.pick, 1)), l = [], pick = (a) => a[Math.floor(r() * a.length)]; const F1 = ['steak', 'bread', 'skewer'], F2 = ['soup', 'porridge', 'pie', 'stew', 'curry', 'sherbet'], a = pick(F1), b = pick(F2); l.push({ id: a, food: 1, n: 3, p: P(12) }, { id: b, food: 1, n: 1, p: P(16) });
    for (const id of [pick(['wood', 'stone', 'fiber', 'paper', 'coal']), pick([['copper', 'coal'], ['copper', 'iron'], ['iron', 'silver'], ['silver', 'ink'], ['star', 'crystal']][tier - 1] || ['iron'])]) l.push({ id, n: { wood: 12, stone: 12, fiber: 12, paper: 10, coal: 6, copper: 6, iron: 5, silver: 4, ink: 4, star: 3, crystal: 2 }[id], p: P({ wood: 10, stone: 12, fiber: 9, paper: 14, coal: 14, copper: 20, iron: 30, silver: 42, ink: 44, star: 80, crystal: 60 }[id]) }); const v = rollVerses(1, { luck: 0.6, r, own: sv.verses, shut: this.shut })[0]; if (v) l.push({ verse: v, p: P([38, 85, 240][VERSES[v].r]) }); l.push({ id: 'home', n: 1, p: P(18) }, { gem: 2, p: P(45) }); const sold = (sv.sold ||= {}); for (const [i, q] of l.entries()) { q.key = `${key}:${day}:${i}`; q.off = !!sold[q.key]; } return l;
  },
  // What a village asks for today.
  wish(key) { const sv = this.sv, r = rng(hashStr(`${sv.seed}:${key}:w${sv.day}`)), t_ = Math.min(4, sv.tool.pick), pool = [['wood', 14, 24], ['stone', 12, 20], ['berry', 5, 9], ['fiber', 12, 18], ['jelly', 5, 9], ['mush', 4, 7]]; if (t_ > 0) pool.push(['copper', 6, 12], ['coal', 5, 10], ['bone', 5, 9], ['hide', 4, 8]); if (t_ > 1) pool.push(['iron', 6, 11], ['steak', 3, 5], ['feather', 6, 10]); if (t_ > 2) pool.push(['silver', 5, 9], ['crystal', 2, 4]); const q = pool[Math.floor(r() * pool.length)], n = q[1] + Math.floor(r() * (q[2] - q[1] + 1)); return { id: q[0], n, gold: Math.round((22 + 6 * sv.day) * (1 + (sv.vol - 1) * 0.8)), key: `${key}:w${sv.day}`, done: !!(sv.sold ||= {})[`${key}:w${sv.day}`] }; },
  resets() { for (const q of this.g.things) q.reset?.(); },
});
void RES; void FOOD; void RECIPES;
