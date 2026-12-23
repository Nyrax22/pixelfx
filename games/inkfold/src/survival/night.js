// The nights: how the foes grow from one to the next, what kind of night it is, the chiefs, and what fighting one through earns.
import { Isle } from './isle.js';
import { RAID, CHIEFS, DAY } from './data.js';
import { ENEMIES, lvHp, lvAtk } from '../data/enemies.js';
import { rollItem } from '../data/items.js';
import { HEROES } from '../data/heroes.js';
import { Thing, addKinds, makeThing } from '../world/things.js';
import { D, F } from '../gfx/fx.js';
import { RED } from '../combat/marks.js';
import { t, josa } from '../core/i18n.js';
import { TAU, clamp, damp, easeOutBack, hashStr, rng } from '../core/math.js';

const R = Math.random, ri = (a, b) => a + Math.floor(R() * (b - a + 1)), LIGHT = { S: 0xffd23a, A: 0xc79aff, B: 0x7cc4ff, C: 0xfff0c0 };
// What becomes of the night's foes as the days go by. tone tints them, c glows at their feet. fuse: how many burst when they fall. keen: how many hardly rest between two blows.
export const STAGES = [
  { from: 1, n: ['평범한', 'Plain'], d: ['이제 막 잉크에 물들기 시작한 것들입니다.', 'The ink has only just begun to stain them.'], fuse: 0, keen: 0, c: 0 },
  { from: 4, n: ['물든', 'Stained'], d: ['더 크고 빠릅니다. 몇몇은 쓰러지며 터집니다.', 'Bigger and faster. Some burst when they fall.'], tone: [0.82, 0.68, 1.24], c: 0x9a5ae0, fuse: 0.14, keen: 0 },
  { from: 8, n: ['사나운', 'Savage'], d: ['한꺼번에 덤비고, 더 자주 터집니다.', 'They come at you together, and burst more often.'], tone: [1.34, 0.64, 0.56], c: 0xff5a3a, fuse: 0.24, keen: 0 },
  { from: 13, n: ['악몽의', 'Nightmare'], d: ['눈이 붉은 놈은 쉬지 않고 덤빕니다.', 'The red-eyed ones never stop to rest.'], tone: [0.58, 0.42, 1.02], c: 0x6a2ae0, fuse: 0.28, keen: 0.25 },
  { from: 19, n: ['끝 모를', 'Endless'], d: ['글자조차 남지 않은 어둠. 끝없이 강해집니다.', 'Darkness without a word left in it. It never stops growing.'], tone: [0.36, 0.3, 0.44], c: 0xff2a6a, fuse: 0.34, keen: 0.35 },
];
// Nights unlike the others. from: the first day they can come. k: what the prize at dawn is sure to be. moon: the colour of the light.
export const EVENTS = {
  pack: { ic: 'fang', from: 3, c: '#7f90b8', moon: [0.42, 0.52, 0.8], k: 'w', n: ['송곳니의 밤', 'Night of Fangs'], d: ['여우와 늑대만 떼 지어 옵니다. 아주 빠릅니다.', 'Only foxes and wolves come, in packs, and they are very fast.'], w: ['무기', 'a weapon'] },
  gold: { ic: 'gold', from: 3, c: '#d79a1a', moon: [0.78, 0.62, 0.34], k: 0, n: ['금박의 밤', 'Gilded Night'], d: ['금박 방울이 섞여 옵니다. 모든 적이 금화를 두 배로 떨어뜨립니다.', 'Gilded blobs come along, and every foe drops twice the gold.'], w: ['금화 두 배', 'twice the gold'] },
  storm: { ic: 'bolt', from: 4, c: '#3f7fd0', moon: [0.3, 0.5, 0.94], k: 'c', n: ['벼락 치는 밤', 'Night of Lightning'], d: ['붉은 원에 벼락이 떨어집니다. 적도 맞으니 끌어들여 보세요.', 'Lightning strikes the red circles. Foes are hit as well, so lure them in.'], w: ['장신구', 'a charm'] },
  giant: { ic: 'quake', from: 5, c: '#5a8a5a', moon: [0.4, 0.68, 0.56], k: 'a', n: ['거인의 밤', 'Night of Giants'], d: ['수는 적지만 아주 크고 단단합니다. 쓰러뜨릴 때마다 장비가 나옵니다.', 'Few, but huge and tough. Every one of them drops gear.'], w: ['갑옷', 'armour'] },
  bell: { ic: 'bell', from: 6, c: '#8a5ad0', moon: [0.62, 0.42, 0.92], k: 0, n: ['땅이 우는 밤', 'Night of the Bell'], d: ['종이 세 번 울리면 땅이 물결칩니다. 그때 뛰면 적들만 넘어집니다.', 'When the bell has rung three times the ground rolls. Jump, and only the foes fall over.'], w: ['잉크 결정', 'ink crystals'] },
};
export const CHIEF_MOON = [0.86, 0.34, 0.36];
// What sets one elite apart from the next. The names (MODN in actors/enemy.js) stand before its own.
export const MODS = {
  swift: { f: (e) => (e.haste = (e.haste || 1) * 1.35) }, stout: { f: (e) => { e.maxHp = e.hp = Math.round(e.maxHp * 1.45); e.kbMul *= 0.4; } },
  bomb: { f: (e) => (e.fuse = 1.5) }, leech: { f: (e) => (e.leech = 0.07) }, frost: { f: (e) => (e.frost = 2.2) },
  call: { f: (e) => (e.onHalf = (q) => q.g.isle?.summon(q, 2)) },
};
export const GRADE = { S: ['완벽한 밤', 'A perfect night'], A: ['훌륭한 밤', 'A fine night'], B: ['버텨 낸 밤', 'Held out'], C: ['숨죽인 밤', 'A night in hiding'] };

const more = {
  /* ---------- how strong ---------- */
  // Days, counted on across the volumes.
  age(day = this.sv.day) { return day + (this.sv.vol - 1) * 6; },
  raidLv(day = this.sv.day) { const h = this.g.hero; return Math.max(1, Math.round(0.4 + 1.45 * day + this.tough + this.wildLv(h.x, h.z, day) * 0.12)); },
  // How hard raiders hit: the first night is gentle, by the third they mean it.
  biteAt(day = this.sv.day) { const d = this.age(day); return Math.min(2.2, 1.75 + 0.15 * d) + 0.03 * Math.max(0, d - 4); },
  // How much more they can take than their level says: heroes gather verses and powers, so do they.
  grow(day = this.sv.day) { return 1 + 0.03 * Math.max(0, this.age(day) - 3); },
  // One number for it all, next to the very first night.
  threat(day = this.sv.day) { const p = (d, tough, age) => { const l = 0.4 + 1.45 * d + tough + 0.12 * (1 + (d - 1) * 0.4 + tough); return lvHp(l) * (1 + 0.03 * Math.max(0, age - 3)) * (age === 1 ? 0.8 : 1) * lvAtk(l) * (Math.min(2.2, 1.75 + 0.15 * age) + 0.03 * Math.max(0, age - 4)); }; return Math.sqrt(p(day, this.tough, this.age(day)) / p(1, 0, 1)); },
  stage(day = this.sv.day) { const d = this.age(day); let s = 0; STAGES.forEach((q, i) => { if (d >= q.from) s = i; }); return s; },
  bossOn(day) { return day % this.rule.boss === 0; },
  chiefOf(day = this.sv.day) { const n = Math.round(day / this.rule.boss) - 1 + (this.sv.vol - 1) * 2; return CHIEFS[((n % CHIEFS.length) + CHIEFS.length) % CHIEFS.length]; },
  // Kinds that come for the first time on that night.
  news(day = this.sv.day) { const d = day + (this.sv.vol - 1) * 12; return RAID.filter((q) => q[2] === d && d > 1).map((q) => q[0]); },
  // Which nights are special is settled from the start, so that the page of nights can foretell them.
  eventOf(day = this.sv.day) {
    const sv = this.sv, M = (this.evs ||= {}), k = sv.vol + ':' + day; if (k in M) return M[k]; if (day < 1 || (sv.vol === 1 && day < 3) || this.bossOn(day)) return (M[k] = null); const a = this.eventOf(day - 1); if (a) return (M[k] = null); const r = rng(hashStr(`${sv.seed}:${sv.vol}:${day}:night`)); r(); if (!(sv.vol === 1 && day === 3) && r() > 0.75) return (M[k] = null);
    let last = null; for (let q = day - 2; q > day - 5 && q > 0 && !last; q--) last = this.eventOf(q); const l = Object.keys(EVENTS).filter((e) => EVENTS[e].from <= this.age(day) && e !== last); return (M[k] = l[(r() * l.length) | 0] || null);
  },

  /* ---------- the clock ---------- */
  dusk() { const g = this.g; g.sfx('horn'); this.bark('dusk'); g.ui.forecast?.(); g.hint('forecast'); g.save(); },
  // What comes tonight. late: the run was loaded in the middle of a night.
  plot(late) {
    const g = this.g, sv = this.sv, day = sv.day, left = DAY.dawn - sv.t, D_ = day + (sv.vol - 1) * 4, B = (5 + 6 * Math.min(4, D_) + 4.5 * Math.max(0, D_ - 4)) * this.rule.foe * (1 + 0.25 * g.mates.length), big = this.bossNight && sv.chiefDay !== day, at = day < 3 ? [2, 31, 60] : [2, 24, 45, 65], w4 = day < 3 ? [0.3, 0.33, 0.37] : [0.22, 0.24, 0.26, 0.28], T = sv.tally; sv.tally = late && T?.day === day ? { ...T, n: T.k } : { day, n: 0, k: 0, h: 0 };
    this.waves = at.map((q, i) => ({ t: q - (late ? sv.t - DAY.night : 0), b: B * w4[i] * (big ? 0.55 : 1) })).filter((w) => w.t > -4 && w.t < left - 6); if (big && !this.chief) this.waves.unshift({ t: late ? 3 : 6, chief: true }); g.ui.omen?.(big ? 'chief' : 'night'); if (big) g.sfx('war'); g.audio?.music(this.song(), 2); this.boltT = 5; this.toll = 0; this.duskJobs();
  },
  dawn() {
    const g = this.g, sv = this.sv, q = this.grade(), ev = this.ev; this.waves = []; g.sfx('bell'); for (const e of this.mobs) { if (e.dead || e.gone || e === this.chief) continue; e.burnt = true; for (let i = 0; i < 9; i++) g.parts.add({ x: e.x + (R() - 0.5) * e.r * 2, y: e.dy + R() * e.h, z: e.z, vy: 2 + R() * 2, life: 0.6 + R() * 0.4, size: 0.8, size1: 0.1, f: F.flame, color: 0xffb04a, add: 1 }); e.noLoot = true; e.hp = 0; e.die({}); } this.mobs.clear(); if (this.chief && !this.chief.dead) this.mobs.add(this.chief);
    const gold = Math.round((14 + 7 * sv.day + this.tough * 3) * (this.bossNight ? 2 : 1) * { S: 1.6, A: 1.3, B: 1, C: 0.6 }[q.g]); g.addGold(gold); g.ui.dawnCard?.({ ...q, ev, gold, day: sv.day }); const l0 = this.S.lvl; g.gainXp(14 + 12 * sv.day * (1 + this.tough * 0.1)); g.audio?.music(this.song(), 3); this.S.st.nights = (this.S.st.nights || 0) + 1; if (q.g === 'S') this.S.st.perfectNights = (this.S.st.perfectNights || 0) + 1; this.mend?.(); for (const m of g.mates) if (m.state === 'dead') { if (!m.ctl.order) m.ctl.rejoin(true); m.ctl.wake(0.5); }
    this.dawnJobs(); this.bark('dawn'); g.found?.('dawn', sv.day); this.reward(q.g, ev); this.offer(3, { luck: 0.1 * sv.day ** 0.5 + { S: 0.5, A: 0.25, B: 0, C: 0 }[q.g] }, this.S.lvl > l0 ? 5.8 : 4);
  },
  // How the night went: how many of those who came were beaten, how much it hurt, and whether the chief fell.
  grade() { const sv = this.sv, T = sv.tally?.day === sv.day ? sv.tally : { n: 0, k: 0, h: 0 }, big = this.bossNight, won = !big || sv.chiefDay === sv.day, w = big ? 6 : 0, p = T.n + w ? (T.k + (won ? w : 0)) / (T.n + w) : 0; /* a chief counts for six */ return { g: p >= 0.95 && T.h <= 0.75 && won ? 'S' : p >= 0.8 && won ? 'A' : p >= 0.4 ? 'B' : 'C', n: T.n, k: T.k, h: T.h, big, won }; },
  // The leader was hurt by this share of their health.
  bruise(k) { const T = this.sv.tally; if (T && this.night) T.h = +(T.h + k).toFixed(3); },

  /* ---------- those who come ---------- */
  raid(dt) {
    const g = this.g, h = g.hero, up = !g.lock && h.state !== 'dead'; if (this.waves.length && up) { for (const w of this.waves) w.t -= dt; const w = this.waves[0]; if (w.t <= 0) { this.waves.shift(); if (w.chief) this.callChief(); else this.wave(w.b); } }
    for (const e of this.mobs) { if (e.dead || e.gone) { this.mobs.delete(e); continue; } if (up && h.distTo(e) > 46) { const s = this.spot(17, 22, e.fly); if (s) { e.x = s.x; e.z = s.z; this.level.settle(e); e.air = e.alt; } } }
    if (this.chief?.dead) this.chief = null; if (!this.night || !up) return; this.water(dt); const ev = this.ev, q = this.sv.t - DAY.night; if (ev === 'storm' && q < 88) this.storm(dt); if (ev === 'bell') { const n = [11, 39, 66].filter((v) => q >= v).length; if (n > this.toll) { this.toll = n; if (q - [11, 39, 66][n - 1] < 3 && !g.boss) g.run_(this.tolling()); } }
  },
  // Water is no place to hide from the night: it turns to ink that eats away at whoever swims, and those that fly come over.
  water(dt) {
    const g = this.g, h = g.hero, sv = this.sv; if (!h.wet || g.boss) { this.wetT = Math.min(0, this.wetT || 0); return; } this.wetT = (this.wetT || 0) + dt; if (h.swim) { this.soak = (this.soak || 0) + dt; if (this.soak > 0.8) { this.soak = 0; const H = this.S.heroes[h.id], d = Math.min(H.hp - 1, Math.max(1, Math.round(this.st().hp * 0.026))); if (d > 0) { H.hp -= d; g.over.pop(d, h.x, h.y + h.h, h.z, { color: 0x9a7aff, size: 18 }); g.combat.ink(h.x, h.dy + 1.4, h.z, 6, 0x2a1f4a, 0.8); } if (this.inky !== sv.day) { this.inky = sv.day; g.toast(['밤의 물은 잉크입니다. 어서 나오세요! 종이배를 타면 괜찮습니다.', 'After dark the water is ink. Get out! A paper boat would keep you dry.'], 'drop'); } } }
    if (this.wetT > 4 && this.mobs.size < 12) { this.wetT = -9; const k = sv.day > 10 ? 'craneInk' : sv.day > 4 ? 'craneBlue' : 'crane', st = this.stage(); for (let i = 0; i < 2; i++) { const s = this.spot(14, 20, true); if (!s) continue; const e = g.spawn(k, s.x, s.z, { lv: this.raidLv(), spawn: true, leash: 1e9, hpMul: 1.5 * this.grow(), atkMul: this.bite }); e.raid = e.aggro = true; if (sv.tally) sv.tally.n++; this.stain(e, st); this.mobs.add(e); } }
  },
  wave(b) {
    const g = this.g, h = g.hero, sv = this.sv, day = sv.day + (sv.vol - 1) * 12, lv = this.raidLv(), I = this, ev = this.ev, giant = ev === 'giant'; this.level.updateFlow(h.x, h.z, 36); let l = RAID.filter((q) => q[2] <= day && q[2] > day - 16); if (ev === 'pack') { l = l.filter((q) => q[0].startsWith('wolf')); if (!l.length) l = RAID.filter((q) => q[0] === (day > 12 ? 'wolfIce' : 'wolf')); } if (giant) l = l.filter((q) => ENEMIES[q[0]].hp > 40);
    const out = []; let left = b * (ev === 'pack' ? 0.86 : 1); const take = (q) => { left -= q[1] * (giant ? 3.2 : 1); for (let i = ENEMIES[q[0]].swarm ? 3 : 1; i--; ) out.push(q[0]); }; const fresh = ev || day < 2 ? [] : l.filter((q) => q[2] === day); for (const q of this.bossNight ? fresh.slice(this.waves.length % 2, (this.waves.length % 2) + 1) : fresh) if (left > q[1]) take(q); // whoever is new tonight is in every wave, by turns when a chief comes too
    for (let i = 0; i < 40 && left > 0.6 && out.length + this.mobs.size < 12; i++) { const q = l[Math.floor(R() * l.length)]; if (q[1] * (giant ? 3.2 : 1) > left + (giant ? 2 : 0.6)) continue; take(q); } if (day === 1 && !this.waves.length) out.push('+slime'); /* the first night ends with one in a paper shell */ if (ev === 'gold') for (let i = 0; i < 1 + (R() < 0.6 ? 1 : 0); i++) out.push('slimeGold'); const up = 1 + Math.max(0, left) * 0.03; g.sfx('gust'); g.audio?.fight?.(true);
    const dirs = day > 1 && out.length > 4 ? 2 : 1, camp = [];
    g.run_((function* () {
      for (let i = 0; i < out.length; i++) {
        let k = out[i], c = camp[i % dirs]; const star = k[0] === '+'; if (star) k = k.slice(1); const gild = !!ENEMIES[k].flee; if (!c) { c = I.spot(17, 22); if (c) camp[i % dirs] = c; } let s = c && I.beside(c, i); if (!s) { k = gild ? k : 'crane'; s = I.spot(16, 22, true); if (!s) continue; } if (g.isle !== I || !I.night) return;
        const st = I.stage(), e = g.spawn(k, s.x, s.z, { lv, spawn: true, leash: 1e9, s: (giant ? 1.55 : 1) * (1 + st * 0.035), hpMul: gild ? 1 : up * (ENEMIES[k].hp < 50 ? 1.6 : 2.3) * (day > 1 ? 1 : 0.8) * I.grow() * (giant ? 2.7 : 1), atkMul: I.bite * (giant ? 1.25 : 1), elite: star || (!gild && day > 2 && R() < 0.03 + day * 0.007) ? 1 : null }); if (!gild) { e.raid = true; sv.tally.n++; } e.grim = day > 1; I.stain(e, st); if (ev === 'pack') e.haste = (e.haste || 1) * 1.16; if (giant) { e.gear = 1; e.kbMul *= 0.4; } if (gild) e.lure = 1; I.brand(e); I.mobs.add(e); g.combat.ink(s.x, I.level.height(s.x, s.z), s.z, 8, 0x2a1f4a, 1.2); yield 0.1 + R() * 0.12;
      }
    })());
  },
  // The mark of the days on a raider.
  stain(e, s = this.stage()) { const T = STAGES[s]; if (!s || e.d.flee) return; e.tone = T.tone; e.aura = T.c; e.haste = (e.haste || 1) * (1 + s * 0.035); if (e.chief) return; if (R() < T.fuse && !e.d.burst) e.fuse = 1; if (R() < T.keen) e.keen = true; },
  // Elites carry a trait of their own, two of them later on.
  brand(e) { if (!e.elite || this.age() < 3) return; const l = Object.keys(MODS); e.mods = []; for (let i = 0; i < (this.age() > 9 ? 2 : 1); i++) { const k = l.splice(ri(0, l.length - 1), 1)[0]; e.mods.push(k); MODS[k].f(e); } },
  // Room for the i-th of a pack around the place where it gathers.
  beside(c, i) { for (let k = 0; k < 8; k++) { const a = i * 2.4 + k * 0.8, q = 0.9 + Math.sqrt(i) * 1.15, x = c.x + Math.cos(a) * q, z = c.z + Math.sin(a) * q; if (this.level.dryAt(x, z, 0.6) && Math.abs(this.level.height(x, z) - this.level.height(c.x, c.z)) < 1) return { x, z }; } return c; },
  // Helpers crawl out of the ink round e.
  summon(e, n) { const g = this.g, day = this.sv.day + (this.sv.vol - 1) * 12, l = RAID.filter((q) => q[2] <= day && q[1] < 1.9); g.sfx('horn', e, 0.7); g.combat.ring(e.x, e.dy, e.z, 4, 0xff5a4a, 0.5); for (let i = 0; i < n; i++) { const a = (i / n) * TAU + R(), k = l[ri(0, l.length - 1)][0], q = g.spawn(k, e.x + Math.cos(a) * 3, e.z + Math.sin(a) * 3, { lv: e.level, spawn: true, leash: e.leash, hpMul: 1.2, atkMul: this.night ? this.bite : 1.5 }); q.noOffer = q.noLoot = true; q.grim = e.grim; this.stain(q); g.combat.ink(q.x, q.dy + 0.2, q.z, 12, 0x2a1f4a, 1.3); if (e.raid) this.mobs.add(q); } },
  callChief() {
    const g = this.g, h = g.hero, C = this.chiefOf(), lv = this.raidLv() + 2; this.level.updateFlow(h.x, h.z, 36); const s = this.spot(13, 19) || this.level.landSpot(h.x + 12, h.z, 10) || { x: h.x + 6, z: h.z }; const e = g.spawn(C[0], s.x, s.z, { lv, spawn: true, leash: 1e9, hpMul: ((21 * (36 + 0.22 * ENEMIES[C[0]].hp)) / ENEMIES[C[0]].hp) * Math.sqrt(this.grow()) * (1 + 0.25 * g.mates.length), atkMul: this.bite, s: ENEMIES[C[0]].big ? 1.55 : 2.1 }); Object.assign(e, { raid: true, chief: true, title: C[1], sub: ['밤의 우두머리', 'Chief of the Night'], brkMax: 130, xp: ENEMIES[C[0]].exp * 7, kbMul: 0.12, onHalf: (q) => this.rage(q) }); e.poiseMax = e.poise = 80; e.barrier = { hp: e.maxHp * 0.12, max: e.maxHp * 0.12 }; this.stain(e); this.chief = e; this.mobs.add(e);
    g.sfx('bossRoar', e); g.e.addShake(0.8); g.boss = e; g.ui.boss(e); g.audio?.music('boss_mountain', 0.6); g.combat.ring(s.x, 0, s.z, 6, 0xff5a4a, 0.8);
  },
  // Half beaten, a chief roars: help comes, a new paper shell closes round it, and it is quicker from then on.
  rage(e) { const g = this.g; e.barrier = { hp: e.maxHp * 0.09, max: e.maxHp * 0.09 }; e.broken = 0; e.brk = 0; e.haste = (e.haste || 1) * 1.18; e.wild = 1; g.sfx('bossRoar', e); g.e.addShake(0.9); g.slow(0.35, 0.5); g.combat.shock(e.x, e.dy, e.z, 5, 0xff7a5a); g.combat.ring(e.x, e.dy, e.z, 8, 0xff3a2a, 0.7); g.over.pop(t(['분노!', 'ENRAGED!']), e.x, e.y + e.h + 0.8, e.z, { color: 0xff5a4a, size: 32, split: false, life: 1.4, big: 0.9 }); this.summon(e, 3); g.toast([`${josa(e.title[0], '이', '가')} 울부짖으며 부하를 부릅니다! 껍질부터 깨세요.`, `${e.title[1]} roars for help! Crack its shell first.`], 'skull'); },

  /* ---------- nights of their own ---------- */
  // Lightning: a circle warns of it, whoever is still in it is struck.
  storm(dt) {
    this.boltT -= dt; if (this.boltT > 0) return; this.boltT = 0.9 + R() * 1.5; const g = this.g, h = g.hero, near = [...this.mobs].filter((e) => !e.dead && e.distTo(h) < 17), o = near.length && R() < 0.5 ? near[ri(0, near.length - 1)] : h, a = R() * TAU, d = o === h ? R() * 2.4 : R() * 1.2; this.strike(o.x + (o.vx || 0) * 0.5 + Math.cos(a) * d, o.z + (o.vz || 0) * 0.5 + Math.sin(a) * d);
  },
  strike(x, z) { this.g.run_(this.bolt_(x, z)); },
  *bolt_(x, z) {
    const g = this.g, L = this.level, y = L.height(x, z), rad = 2.3; g.decals.add({ k: D.circle, x, y, z, sx: rad, sy: rad, life: 1.05, color: RED, a: 0.85 }); for (let q = 0; q < 1.05; q += g.dt) { if (R() < g.dt * 22) { const a = R() * TAU; g.parts.add({ x: x + Math.cos(a) * rad * R(), y: y + 0.1, z: z + Math.sin(a) * rad * R(), vy: 3 + q * 5, life: 0.35, size: 0.3, f: F.spark6, color: 0xcfe4ff, add: 1 }); } yield; }
    if (g.isle !== this) return; const Y = y; let px = x, pz = z; for (let i = 0; i < 13; i++) { const ny = Y + i * 1.05; g.parts.add({ x: px, y: ny + 0.4, z: pz, life: 0.16 + R() * 0.14, size: 1.5, size1: 0.3, f: i % 2 ? F.spark6 : F.dot, color: i % 3 ? 0xffffff : 0x9fd0ff, add: 1 }); px = x + (R() - 0.5) * 1.3; pz = z + (R() - 0.5) * 0.7; }
    const far = g.hero.distTo({ x, z }); g.light(x, Y + 2.5, z, 15, 0xbfdcff, 0.24); if (far < 24) { g.sfx('zap', { x, z }); g.sfx('boom', { x, z }, 0.55); if (far < 9) { g.flash(0.16, 0xdfeeff); g.e.addShake(0.35); } } g.combat.ring(x, Y, z, rad, 0xcfe4ff, 0.3); g.combat.crack(x, y, z, rad * 0.8, 0x1a1626, 3);
    const src = { x, z, y, yaw: 0, team: 'foe', atk: 9 * lvAtk(this.raidLv()) * this.bite }; for (const f of g.friends()) if (Math.hypot(f.x - x, f.z - z) < rad + f.r && Math.abs(f.y - y) < 3) f.hurt(src, { m: 1.05, kb: 6, heavy: 1 });
    for (const e of g.enemies) { if (e.dead || e.untouchable || Math.hypot(e.x - x, e.z - z) > rad + e.r) continue; const dm = Math.max(1, Math.round(e.maxHp * (e.boss ? 0.01 : e.chief ? 0.03 : e.elite ? 0.12 : 0.34))); e.hp -= dm; e.barT = 4; e.flash([0.8, 0.95, 1], 0.12); g.over.pop(dm, e.x, e.y + e.h, e.z, { color: 0xbfe0ff, size: 23, big: 0.5 }); if (e.hp <= 0) { e.zapped = 1; e.die({ dx: 0, dz: 0 }); } else { e.alert(); e.status('stun', 1.3); } }
  },
  // The bell rings three times, then the ground rolls: whoever stands on it falls over, foes and all.
  *tolling() {
    const g = this.g, off = () => g.isle !== this || g.boss || g.hero.state === 'dead' || g.lock; for (let i = 3; i > 0; i--) { if (off()) return; g.sfx('bell', null, 1); const h = g.hero; g.over.pop(String(i), h.x, h.y + h.h + 1.1, h.z, { color: 0xd8b0ff, size: 46, split: false, life: 0.9, big: 0.8, dx: 0 }); g.combat.ring(h.x, h.dy, h.z, 3 + i * 2.5, 0xc79aff, 0.7, 0.8); yield 0.9; } if (off()) return;
    const h = g.hero, a = R() * TAU, x = h.x + Math.cos(a) * 10, z = h.z + Math.sin(a) * 8, y = this.level.height(x, z), hit = new Set(), V = 13; g.sfx('bell', null, 1); g.sfx('bossRoar', { x, z }, 0.4); g.e.addShake(0.5); g.over.pop(t(['뛰어요!', 'JUMP!']), h.x, h.y + h.h + 1.1, h.z, { color: 0x9fe0ff, size: 40, split: false, life: 0.9, big: 0.8, dx: 0 }); g.wave({ x, z, y, team: 'foe', atk: 9 * lvAtk(this.raidLv()) * this.bite }, x, z, 32, V, 0.9);
    for (let r = 1.4; r < 32 && !off(); r += V * g.dt) { for (const e of g.enemies) if (!e.dead && !e.fly && !e.boss && !e.untouchable && !hit.has(e) && Math.hypot(e.x - x, e.z - z) < r) { hit.add(e); e.alert?.(); e.toss?.(5); e.status('stun', e.chief ? 0.7 : 2.2); g.combat.dust(e.x, e.gy, e.z, 5, 1); } yield; }
  },

  /* ---------- what is won ---------- */
  // The spoils of the night come down beside the hero at dawn.
  reward(k, ev) {
    const g = this.g, h = g.hero, sv = this.sv; if (sv.spoil) this.collect(); const s = this.level.dryAt(h.x, h.z, 0.5) ? h : g.safe; let at = null; for (let i = 0; i < 24 && !at; i++) { const a = 0.6 + i * 1.1, d = 3.2 + (i % 5) * 0.5, x = s.x + Math.cos(a) * d, z = s.z + Math.sin(a) * d; if (this.level.dryAt(x, z, 1) && Math.abs(this.level.height(x, z) - this.level.height(s.x, s.z)) < 0.6) at = { x, z }; } at ||= s; sv.spoil = { x: +at.x.toFixed(1), z: +at.z.toFixed(1), g: k, ev, lv: this.raidLv(), day: sv.day }; this.box(this.level.chunkAt(at.x, at.z)?.key, true);
  },
  box(ck, fall) { const p = this.sv.spoil, th = makeThing(this.g, { type: 'spoils', x: p.x, z: p.z, q: p, ck, key: 'spoils', fall }); if (th) this.g.things.push(th); },
  // What is in it. Fighting pays: hiding all night leaves a few materials.
  prize(p) {
    const cls = this.g.classes(), me = [HEROES[this.S.hero].weapon], E = p.ev && EVENTS[p.ev], k = E?.k || undefined, o = [], roll = (luck, least = 0, kind) => { let it; for (let i = 0; i < 24; i++) { it = rollItem(p.lv, { luck, k: kind, cls: kind === 'w' ? me : cls }); if (it.r >= least) break; } o.push(it); }; if (p.g === 'S') { roll(2.6, 1 + (k ? 1 : 0), k); roll(1.5); } else if (p.g === 'A') { roll(1.7, 1, k); if (R() < 0.5) roll(0.8); } else if (p.g === 'B') roll(0.8, 0, k); return o;
  },
  // Spoils that were left lying are fetched when the next ones come.
  collect() { const p = this.sv.spoil, g = this.g; this.sv.spoil = null; for (const it of this.prize(p)) g.give(it, true); for (const q of g.things) if (q.type === 'spoils' && !q.gone) q.remove(); g.toast(['두고 온 전리품을 챙겼습니다.', 'You picked up the spoils you left behind.'], 'bag'); },
};
const get = (k, f) => Object.defineProperty(Isle.prototype, k, { get: f, configurable: true });
Object.assign(Isle.prototype, more); get('bite', function () { return this.biteAt(); });
// How many more raiders dare to strike at once.
get('fury', function () { const d = this.age(); return this.night ? 1 + (d > 1 ? 1 : 0) + (d > 4 ? 1 : 0) + (d > 7 ? 1 : 0) + (d > 12 ? 1 : 0) : 0; });
get('ev', function () { return this.sv.t >= DAY.dusk ? this.eventOf() : null; });
// The colour of the moonlight tonight.
get('moon', function () { return this.bossNight ? CHIEF_MOON : EVENTS[this.eventOf()]?.moon || null; });

const PILE = [[['wood', 14], ['stone', 10], ['paper', 8]], [['copper', 8], ['coal', 6], ['paper', 10]], [['iron', 8], ['coal', 8], ['paper', 12]], [['silver', 6], ['iron', 8], ['crystal', 1]], [['ink', 6], ['silver', 8], ['crystal', 2]]];
class Spoils extends Thing {
  constructor(g, o) { super(g, o); const p = this.q, big = p.g === 'S' || p.g === 'A'; this.col = LIGHT[p.g]; this.s = big ? 1.25 : 1; const m = big ? 'chest_gold' : 'chest'; this.body = this.add(m, { s: this.s }); this.lid = this.add(m + '.lid', { y: 0.5 * this.s, z: -0.565 * this.s, s: this.s }); this.lidA = 0; this.useR = 2.4; this.verb = ['전리품 열기', 'Open the spoils']; this.h0 = o.fall ? 16 : 0; this.vy = 0; this.gold = big; this.lum = [((this.col >> 16) & 255) / 210, ((this.col >> 8) & 255) / 210, (this.col & 255) / 210, 8]; if (!o.fall) this.solid(m, this.s, { h: 1 }); }
  canUse() { return !this.open && this.h0 <= 0 && super.canUse(); }
  use() { const g = this.g; this.open = true; g.isle.sv.spoil = null; g.sfx('chest', this); g.S.st.chests++; g.track('chest', 1, 'spoils'); g.run_(this.spill()); }
  *spill() {
    const g = this.g, I = g.isle, p = this.q, l = I.prize(p); g.hero.face(this.x, this.z); yield 0.22; if (this.gold) g.sfx('rare'); g.combat.ring(this.x, this.dy, this.z, 4, this.col, 0.6); for (let i = 0; i < 34; i++) g.parts.add({ x: this.x, y: this.dy + 0.9, z: this.z, vx: (R() - 0.5) * 7, vz: (R() - 0.3) * 6, vy: 5 + R() * 6, grav: 9, life: 1.1, size: 0.46, size1: 0.1, f: i % 3 ? F.star : F.page, color: i % 3 ? this.col : 0xfff6dc, add: i % 3 ? 1 : 0, vr: 6 });
    const T = PILE[clamp(((I.age(p.day) - 1) / 4) | 0, 0, 4)], k = { S: 1.7, A: 1.3, B: 1, C: 0.7 }[p.g]; for (const [id, n] of T) { I.pop(id, Math.max(1, Math.round(n * k * (0.8 + R() * 0.4))), this.x, this.y, this.z); yield 0.06; } const n = l.length; for (let i = 0; i < n; i++) { yield 0.16; const a = Math.PI / 2 + (i - (n - 1) / 2) * 0.9; g.drop(this.x + Math.cos(a) * 2.2, this.z + Math.sin(a) * 2, { item: l[i], from: this }); }
    const gem = { S: 3, A: 2, B: 0, C: 0 }[p.g] + (p.ev === 'bell' ? 4 : 0); if (gem) g.drop(this.x + 1.9, this.z + 0.4, { gem, from: this }); if (p.ev === 'gold') g.coins(this.x, this.dy + 1, this.z, 30 + 12 * p.day); g.save(); yield 2.4; for (let q = 0; q < 1; q += g.dt * 2) { this.show = 1 - q; yield; } this.remove();
  }
  update(dt) {
    super.update(dt); const g = this.g; if (this.h0 > 0) { this.vy += 34 * dt; this.h0 -= this.vy * dt; if (this.h0 <= 0) { this.h0 = 0; g.combat.shock(this.x, this.dy, this.z, 2.6, this.col); g.sfx('slam', this); g.sfx(this.gold ? 'rare' : 'chest', this, 0.7); g.e.addShake(0.4); this.sq = 0.3; this.solid(this.gold ? 'chest_gold' : 'chest', this.s, { h: 1 }); } }
    this.sq = damp(this.sq || 0, 0, 8, dt); this.lidA = damp(this.lidA, this.open ? 1 : 0, 9, dt); if (!this.open && R() < dt * 9) g.parts.add({ x: this.x + (R() - 0.5) * 1.8, y: this.dy + this.h0 + 0.3 + R() * 1.4, z: this.z + (R() - 0.5), vy: 1, life: 0.9, size: 0.4, f: F.spark6, color: this.col, add: 1, vr: 2 });
  }
  draw(dt, sc) { this.lift = this.h0; this.place(); for (const m of this.parts) { m.scale.y *= 1 - this.sq * 0.5; m.scale.x *= 1 + this.sq * 0.25; } this.lid.rotation.x = -1.9 * easeOutBack(clamp(this.lidA)) * (this.lidA > 0.01 ? 1 : 0); if (this.open) return; const g = this.g, w = 0.5 + 0.12 * Math.sin(this.t * 2.4); g.decals.put(D.glow, this.x, this.y, this.z, 0, 2.7, 2.7, 0, this.col, 0.6); g.decals.put(D.magic, this.x, this.y, this.z, this.t * 0.4, 2, 2, 0, this.col, 0.6); for (let i = 0; i < 3; i++) g.parts.put(this.x, this.dy + 2.6 + i * 3.6, this.z, 7.4, F.smear, this.col, w * (1 - i * 0.28), Math.PI / 2, 1, 0.9 + i * 0.25); if (Math.hypot(g.hero.x - this.x, g.hero.z - this.z) < 26 && !g.locked) this.label(`${t(['밤의 전리품', 'Spoils of the night'])} ${this.q.g}`, sc, 2.4, this.col, 16); }
}
addKinds({ spoils: Spoils });
