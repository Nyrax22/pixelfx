// What there is to play with today. Every piece of land gets a few things each morning, presents drift by on the wind, stars fall at
// night, and whoever eats the wrong berry becomes a giant.
import { Isle } from './isle.js';
import { NODES } from './data.js';
import { CU } from './mesh.js';
import { makeThing } from '../world/things.js';
import { rollItem, rollUniq, UNIQ } from '../data/items.js';
import { meta } from '../gfx/models.js';
import { D, F } from '../gfx/fx.js';
import { TAU, clamp, damp, hashStr, lerp, rng, weighted } from '../core/math.js';
import { confetti, shout } from './gimmicks.js';

const R = Math.random, ri = (a, b) => a + Math.floor(R() * (b - a + 1)), hyp = Math.hypot;
const SHARE = 0.36; // how many pieces of land have something on a given day
const TALL = /ptree|puff_[abc]|oak|fir|pine|tree_fat|maple_[lm]|dead_tree_l/;
// The first morning everything waits close by: [chunks east, chunks south] of the start.
const FIRST = { '0,0': 'coinrock', '1,0': 'ball', '-1,0': 'keg', '0,-1': 'lift', '0,1': 'hive', '1,-1': 'growberry', '-1,-1': 'glow', '1,1': 'coinrock', '-1,1': 'hive', '2,0': 'keg', '-2,0': 'ball' };
// What finding so many paper sprites is worth.
export const SPRITES = [[3, 'gem', 5], [6, 'verse', 0.3], [10, 'gear', 3], [16, 'verse', 0.6], [24, 'page', 1], [34, 'gear', 4], [46, 'verse', 1.4], [60, 'page', 1], [75, 'uniq', 1]];

Object.assign(Isle.prototype, {
  treat() { const sv = this.sv; sv.spri ||= {}; if (sv.treat?.d !== sv.day) sv.treat = { d: sv.day, k: {} }; return sv.treat; },
  // A thing of today, bound to its piece of land. It goes when the land goes.
  lay(type, x, z, c, o = {}) { const g = this.g, th = makeThing(g, { type, x, z, ck: c.key, key: 'treat', r: 0, ...o }); if (th && !th.gone) g.things.push(th); return th; },
  // A place for a thing in a piece of land: dry, level, not on a road, not where people live.
  room(c, r, rad = 1.4, ok, tries = 14) { const L = this.level, W = this.W; for (let i = 0; i < tries; i++) { const x = (c.cx + 0.1 + r() * 0.8) * CU, z = (c.cz + 0.1 + r() * 0.8) * CU; if (!L.dryAt(x, z, rad) || W.at(W.C, x / 2, z / 2) < 1.5 || (ok ? !ok(x, z) : this.calm(x, z)) || !this.clear(x, z)) continue; return [x, z]; } return null; },
  // Nothing tall between the camera and the spot, no cliff right in front of it.
  clear(x, z) { const L = this.level; for (const n of L.nodesNear(x, z + 1.6, 4.4)) if (!n.off && Math.abs(n.x - x) < 2.5 && n.z > z - 1 && n.z < z + 5 && meta(n.name).max[1] * n.s > 1.9) return false; return Math.abs(L.height(x, z + 1.6) - L.height(x, z)) < 0.4; },
  // The nearest spot in the open.
  open_(x, z, reach, rad = 1.6) { for (let i = 0; i < 90; i++) { const d = Math.sqrt(i / 90) * reach, a = i * 2.4, X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d; if (this.level.dryAt(X, Z, rad) && this.clear(X, Z)) return { x: X, z: Z }; } return null; },
  next_(x, z, a, b, r, rad = 0.8) { const L = this.level, y = L.height(x, z); for (let i = 0; i < 26; i++) { const q = r() * TAU, d = a + r() * (b - a), X = x + Math.cos(q) * d, Z = z + Math.sin(q) * d; if (L.dryAt(X, Z, rad) && Math.abs(L.height(X, Z) - y) < 0.4 && L.los(x, z, X, Z, y + 0.7, 0.3) && this.clear(X, Z)) return [X, Z]; } return null; },

  // Called for every piece of land that has just been put down, and for all of them in the morning.
  treats(c) {
    const sv = this.sv, W = this.W, T = this.treat(), id = c.cx + ',' + c.cz, mine = (q) => Math.floor(q.x / CU) === c.cx && Math.floor(q.z / CU) === c.cz, here = (t) => this.g.things.some((o) => !o.gone && o.type === t && mine(o));
    for (const q of sv.plants || []) if (mine(q) && !this.g.things.some((o) => o.p === q && !o.gone)) this.lay('coinplant', q.x, q.z, c, { p: q });
    for (const q of sv.pals || []) if (mine(q) && !this.g.things.some((o) => o.p === q && !o.gone)) this.lay('pal', q.x, q.z, c, { p: q, snow: q.s });
    for (const q of sv.stars || []) if (mine(q) && !this.g.things.some((o) => o.s === q && !o.gone)) { const s = this.level.landSpot(q.x, q.z, 7); if (s) this.lay('starbit', s.x, s.z, c, { s: q }); }
    if (sv.xmap && mine(sv.xmap) && !here('cross')) { const s = this.open_(sv.xmap.x, sv.xmap.z, 14) || this.level.landSpot(sv.xmap.x, sv.xmap.z, 9) || sv.xmap; this.lay('cross', s.x, s.z, c); }
    this.cracks?.(c); this.bows?.(c); if (T.k[id]) return; const S = W.start, first = sv.day === 1 && sv.vol === 1 && FIRST[`${c.cx - Math.floor(S.x / 24)},${c.cz - Math.floor(S.z / 24)}`], r = rng(hashStr(`${sv.seed}:${sv.vol}:${sv.day}:${id}`)); const want = first ? null : this.wanted?.(c); if (!first && !(want && want !== 'crack') && r() > SHARE) return; const far = (x, z) => hyp(x - S.x * 2, z - S.z * 2) > 17, ok = first ? far : null, b = W.biome(c.cx * 24 + 12, c.cz * 24 + 12);
    const o = { tk: id }, D0 = W.at(W.D, c.cx * 24 + 12, c.cz * 24 + 12); if (D0 < -16) return; let k = first || (want !== 'crack' && want); if (!k && D0 < 15 && r() < 0.5) { const p = this.room(c, r, 0.5, (x, z) => { const d = W.at(W.D, x / 2, z / 2); return d > -1 && d < 4.5; }, 60); if (p) { this.lay('bottle', p[0], p[1], c, { ...o, r: r() * TAU }); return; } }
    const snowy = this.sky_ === 'snow'; k ||= weighted([['coinrock', 3], ['ball', snowy ? 11 : b === 3 ? 5 : 2.6], ['keg', 2.8], ['hive', b < 3 ? 2.6 : 1], ['lift', 1.9], ['growberry', 1.2], ['glow', 1.3]], r());
    if (k === 'hive') { const l = []; for (const n of this.level.nodesNear(c.cx * CU + CU / 2, c.cz * CU + CU / 2, CU * 0.7)) if (!n.off && n.id !== undefined && n.c === c && TALL.test(n.name) && NODES[n.name]?.kind === 'tree' && meta(n.name).max[1] * n.s > 3.6 && (first ? far(n.x, n.z) : !this.calm(n.x, n.z)) && this.level.dryAt(n.x, n.z + 1.6, 0.5)) l.push(n); if (l.length) { this.hang(l[Math.floor(r() * l.length)], c, o); return; } k = 'coinrock'; }
    for (let t = 0; t < 5; t++) {
      const p = this.room(c, r, k === 'lift' ? 2.2 : k === 'keg' ? 1.9 : 1.4, ok, first || want ? 60 : 16); if (!p) return; const [x, z] = p, snow = snowy || W.biome(x / 2, z / 2) === 3;
      if (k === 'ball') { const q = this.next_(x, z, 3.4, 6, r, 1); if (!q) continue; this.lay('ball', x, z, c, { ...o, snow, R: 0.74 }); this.lay('ball', q[0], q[1], c, { ...o, snow, R: 0.56 }); }
      else if (k === 'keg') { const q = this.next_(x, z, 4.6, 7.4, r, 0.7), q2 = this.next_(x, z, 4.6, 7.4, r, 0.7); if (!q) continue; this.lay('split', x, z, c, o); this.lay('keg', q[0], q[1], c, o); if (q2 && hyp(q2[0] - q[0], q2[1] - q[1]) > 1.5) this.lay('keg', q2[0], q2[1], c, o); } else this.lay(k, x, z, c, { ...o, a: r() * TAU }); return;
    }
  },
  // A bees' nest, in front of the leaves so that it can be seen.
  hang(n, c, o = {}) { const q = meta(n.name), H = q.max[1] * n.s, w = Math.min(2.4, ((q.max[2] - q.min[2]) / 2) * n.s * 0.92 + 0.3); return this.lay('hive', n.x + (n.id % 2 ? 0.45 : -0.45), n.z + w, c, { ...o, node: n, hy: clamp(H * 0.3, 1.25, 2.1) }); },
  // Now and then a tree that falls had a nest nobody saw.
  shaken(n) { if (this.sv.day < 2 || R() > 0.035 || this.g.inCombat) return; const c = this.level.chunkAt(n.x, n.z); if (c) this.lay('hive', n.x, n.z + 0.5, c, { hy: 2.6, now: 1 }); },

  /* ---------- a new morning ---------- */
  fresh() {
    const g = this.g, h = g.hero, sv = this.sv, L = this.level; this.treat(); this.giftT = 12 + R() * 14; this.fallN = 0;
    for (const o of [...g.things]) if (!o.gone && o.key === 'treat' && !/coinplant|cross|starbit/.test(o.type)) { if (o.type === 'pal') { if (o.p.d < sv.day) o.melt(); } else if (o.type === 'bees' || o.type === 'gift' || o.type === 'rainbow' || hyp(o.x - h.x, o.z - h.z) > 27) o.remove(); } sv.pals = (sv.pals || []).filter((q) => q.d >= sv.day);
    if (sv.wishn) { const H = this.home(), n = sv.wishn; sv.stars = (sv.stars || []).slice(-6); for (let i = 0; i < n; i++) { const a = (i / n) * TAU + R(), d = 7 + R() * 9; sv.stars.push({ x: +(H.x + Math.cos(a) * d).toFixed(1), z: +(H.z + Math.sin(a) * d).toFixed(1), big: i % 3 === 2 ? 1 : 0 }); } sv.wishn = 0; g.toast([`별 조각 ${n}개가 책갈피 곁에 떨어졌습니다.`, n > 1 ? `${n} star pieces have fallen beside your bookmark.` : 'A star piece has fallen beside your bookmark.'], 'star'); }
    const done = new Set(); for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) { const c = L.chunkAt(h.x + b * CU, h.z + a * CU); if (!c || done.has(c)) continue; done.add(c); const id = c.cx + ',' + c.cz; for (const q of [id, 'c' + id]) if (g.things.some((o) => !o.gone && o.tk === q)) this.treat().k[q] = 1; this.treats(c); }
  },

  /* ---------- while time passes ---------- */
  play(dt) {
    const g = this.g, h = g.hero, sv = this.sv; if (g.lock || h.state === 'dead') { if (this.big && h.state === 'dead') this.giantOff(); return; } if (this.big) this.tower(dt);
    if (this.night) { if (this.giftT < 20) this.giftT = 20; if (this.bossNight || this.ev === 'storm') return; this.fallT = (this.fallT ?? 16 + R() * 16) - dt; const many = this.sky_ === 'star'; if (many && this.fallT > 14) this.fallT = 4 + R() * 6; if (this.fallT <= 0 && (this.fallN || 0) < (many ? 9 : 5)) { this.fallT = many ? 9 + R() * 5 : 34 + R() * 26; this.fallN = (this.fallN || 0) + 1; g.run_(this.streak()); } return; }
    this.giftT = (this.giftT ?? (sv.day === 1 ? 34 : 24 + R() * 20)) - dt; if (this.giftT > 0 || g.boss) return; this.giftT = (62 + R() * 42) * (this.sky_ === 'wind' ? 0.45 : 1); this.present();
  },
  // A balloon comes over from the side and passes close by.
  present(k) { const g = this.g, h = g.hero, L = this.level, s = R() < 0.5 ? 1 : -1, a = (R() - 0.35) * 0.9, d = Math.min(27, (g.e.V || 15) * (g.e.w / g.e.h) * 0.62 + 5), x = h.x + s * Math.cos(a) * d, z = h.z - Math.sin(a) * d * 0.7 - 1; if (!L.map.loaded(x, z)) { this.giftT = 6; return null; } const tx = h.x + (R() - 0.5) * 7 + h.vx * 2, tz = h.z - 1.5 + (R() - 0.5) * 5 + h.vz * 2, l = hyp(tx - x, tz - z) || 1, v = 2.1; const th = makeThing(g, { type: 'gift', x, z, r: 0, key: 'treat', wx: ((tx - x) / l) * v, wz: ((tz - z) / l) * v, k: k ?? weighted([[0, 4], [1, 4], [2, 2.4], [3, 2], [4, 1.2]], R()) }); g.things.push(th); return th; },
  // A star crosses the page. Whoever is quick makes a wish.
  *streak() {
    const g = this.g, h = g.hero, s = R() < 0.5 ? 1 : -1, w = Math.min(15, (g.e.V || 15) * (g.e.w / g.e.h) * 0.5), x0 = h.x - s * w, x1 = h.x + s * w * 0.9, z0 = h.z - 7, z1 = h.z - 3; g.sfx('wish', null, 0.45); let x = x0; for (let q = 0; q < 1.05; q += g.dt) { const u = q / 1.05; x = lerp(x0, x1, u); const y = h.y + lerp(9.5, 5, u), z = lerp(z0, z1, u); for (let i = 0; i < 3; i++) g.parts.add({ x: x - s * i * 0.25, y: y + i * 0.05, z, vx: -s * (1 + R() * 3), vy: (R() - 0.3) * 1.4, vz: (R() - 0.5), life: 0.9, size: 0.75 - i * 0.12, size1: 0.05, f: i ? F.star : F.spark6, color: [0xfff6c8, 0xffd84a, 0x9fe0ff][i], add: 1, vr: 5 }); g.parts.put(x, y, z, 2.4, F.dot, 0xfff0b0, 0.9, 0, 1); g.light(x, y, z, 9, 0xffe9a0, 0.1); if (u > 0.35 && !this.wishing) { this.wishing = 1; g.hint('star'); g.things.push(makeThing(g, { type: 'wish', x: h.x, z: h.z, r: 0, key: 'treat' })); } yield; } this.wishing = 0;
  },
  wished() { const g = this.g, h = g.hero, sv = this.sv; sv.wishn = Math.min(5, (sv.wishn || 0) + 1); g.sfx('wish'); g.sfx('heart', null, 0.6); g.parts.burst(26, { x: h.x, y: h.dy + 1, z: h.z, life: 1.3, size: 0.5, size1: 0.05, f: F.star, color: 0xffe07a, add: 1, grav: -2 }, (q) => { const a = R() * TAU; q.vx = Math.cos(a) * 2.4; q.vz = Math.sin(a) * 2.4; q.vy = 2 + R() * 3; }); g.toast([`소원을 빌었습니다. 내일 아침 별 조각이 떨어집니다. (${sv.wishn}/5)`, `Your wish is made. Star pieces will fall tomorrow morning. (${sv.wishn}/5)`], 'star'); g.track('wish'); },

  /* ---------- the giant ---------- */
  giantOn() { const g = this.g, h = g.hero; this.big = this.bigL = 16; this.giant = h; this.bigHot = new Map(); this.treeT = 0; h.big = 1.7; g.sfx('grow', h); g.haptic?.(40); g.e.addShake(0.5); g.camZoom = 1.18; g.combat.ring(h.x, h.dy, h.z, 4, 0xffb0d0, 0.6); g.dirty(); shout(g, ['거인이 되었다!', 'YOU ARE A GIANT!'], h, 4.4, 0xffb0d0, 32); g.track('giant'); },
  giantOff() { const g = this.g, h = this.giant; if (!this.big && !h) return; this.big = 0; this.giant = null; if (h) { h.big = 0; h.s = 1; g.sfx('shrink', h); g.combat.dust(h.x, h.dy, h.z, 12, 1.6); h.inv = Math.max(h.inv, 0.8); } g.camZoom = null; g.dirty(); },
  // Foes are trodden on, trees and rocks give way.
  tower(dt) {
    const g = this.g, h = g.hero, L = this.level, o = Math.ceil(this.big); if (this.giant !== h) { if (this.giant) { this.giant.big = 0; this.giant.s = 1; } this.giant = h; h.big = 1.7; } this.big -= dt; if (this.big <= 0) { this.giantOff(); return; } if (this.big < 3 && Math.ceil(this.big) !== o) g.sfx('tick', null, 0.7); const S = this.big < 2.4 && Math.sin(this.big * 16) > 0 ? 1.75 : 2.05; h.s = damp(h.s, S, 9, dt); if (g.camZoom === null) g.camZoom = 1.18;
    const v = hyp(h.vx, h.vz); if (h.air < 0.2) { this.stepT = (this.stepT || 0) - v * dt; if (this.stepT <= 0 && v > 1) { this.stepT = 2.6; g.sfx('stomp', h, 0.8); g.e.addShake(0.16); g.combat.ring(h.x, h.gy, h.z, 1.7, 0xf0e2c4, 0.35); g.combat.dust(h.x, h.gy, h.z, 4, 1.2); } for (const e of [...g.enemies]) { if (e.dead || e.untouchable || e.asleep || e.fly || hyp(e.x - h.x, e.z - h.z) > 1.35 + e.r || Math.abs(e.y - h.gy) > 1.6 || (this.bigHot.get(e) || 0) > g.S.time) continue; this.bigHot.set(e, g.S.time + 0.45); g.combat.hit(h, e, { m: 1.2, kb: 10, heavy: 1, sub: 1 }); } }
    this.treeT -= dt; if (this.treeT > 0 || h.air > 0.4) return; for (const n of L.nodesNear(h.x, h.z, 2.2)) { const N = NODES[n.name]; if (!N || n.off || n.id === undefined || hyp(n.x - h.x, n.z - h.z) > 1.35 + (n.col?.r ?? 0.4) || (N.need || 0) > (this.sv.tool[N.tool] || 0) || Math.abs(n.y - h.gy) > 1.3) continue; this.treeT = 0.11; this.work = null; this.blow(n, N, h); if (!n.off && n.hp > 0) { n.hp = 0.01; this.blow(n, N, h); } g.e.addShake(0.2); break; }
  },
  giantBoon(s) { if (this.big > 0) { s.atk = Math.round(s.atk * 1.5); s.def = Math.round((s.def + 10) * 2); } },

  /* ---------- the friend made of two balls ---------- */
  befriend(x, z, snow) { const g = this.g, sv = this.sv, c = this.level.chunkAt(x, z); if (!c) return; sv.pals = sv.pals || []; if (sv.pals.length > 2) { const q = sv.pals.shift(); g.things.find((o) => o.p === q && !o.gone)?.melt(); } const p = { x: +x.toFixed(1), z: +z.toFixed(1), s: snow, d: sv.day }; sv.pals.push(p); this.lay('pal', x, z, c, { p, snow, fresh: 1 }); g.sfx('chest', { x, z }); g.sfx('yip', { x, z }); g.combat.ring(x, this.level.height(x, z), z, 3, 0xffffff, 0.5); confetti(g, x, this.level.height(x, z) + 2, z, 34); g.gainXp(12 + sv.day * 3); g.toast(snow ? ['눈사람 친구가 생겼습니다. 내일 아침까지 눈을 던져 지켜 줍니다.', 'You made a snowman. It throws snowballs at foes until tomorrow morning.'] : ['허수아비 친구가 생겼습니다. 내일 아침까지 짚 뭉치를 던져 지켜 줍니다.', 'You made a scarecrow. It throws balls of straw at foes until tomorrow morning.'], 'party'); g.track('pal'); },

  /* ---------- the letter in the bottle ---------- */
  letter(x, z) {
    const g = this.g, sv = this.sv, W = this.W; if (sv.xmap) { g.coins(x, this.level.height(x, z) + 0.8, z, 25 + sv.day * 8); g.toast(['지난 편지의 보물부터 찾으세요. 병에는 금화가 들어 있었습니다.', 'Find the treasure of your last letter first. This bottle held gold.'], 'scroll'); return; } let b = null; for (let i = 0; i < 400 && !b; i++) { const a = R() * TAU, d = 34 + R() * (28 + i * 0.12), X = x / 2 + Math.cos(a) * d, Z = z / 2 + Math.sin(a) * d; if (X < 40 || Z < 40 || X > W.size - 40 || Z > W.size - 40 || !W.main[Math.floor(Z / 4) * W.n + Math.floor(X / 4)] || W.at(W.D, X, Z) < 6 || W.at(W.RD, X, Z) < 4 || W.at(W.C, X, Z) < 3 || this.calm(X * 2, Z * 2)) continue; b = [X * 2, Z * 2]; } if (!b) { g.coins(x, this.level.height(x, z) + 0.8, z, 40 + sv.day * 10); return; }
    sv.xmap = { x: Math.round(b[0]), z: Math.round(b[1]) }; this.pin = { x: sv.xmap.x, z: sv.xmap.z }; const c = this.level.chunkAt(...b); if (c) this.treats(c); g.toast(['보물 지도입니다! 붉은 표시를 찾아가 파 보세요.', 'A treasure map! Go to the red cross and dig.'], 'scroll'); g.run_((function* (I) { yield 0.5; if (!g.lock && !g.inCombat && !g.ui.layers.length) g.ui.openMap({ x: I.sv.xmap.x, z: I.sv.xmap.z }); })(this));
  },

  /* ---------- the paper sprites ---------- */
  sprites() { const n = Object.keys(this.sv.spri || {}).length; return { n, all: this.W.byT.nook?.length || 0, next: SPRITES.find((q) => q[0] > n) }; },
  spriteGot() {
    const g = this.g, h = g.hero, sv = this.sv, { n, all, next } = this.sprites(), M = g.meta, G = SPRITES.find((q) => q[0] === n); M.spri = (M.spri || 0) + 1; g.S.gem++; g.gainXp(10 + sv.day * 3); g.sfx('gem'); g.combat.ring(h.x, h.dy, h.z, 2, 0xfff0a0, 0.4); g.track('sprite'); if (!G) { g.toast([`쪽요정 ${n}명째! ${next ? `${next[0] - n}명 더 찾으면 선물이 있습니다.` : ''}`, `Paper sprite no. ${n}!${next ? ` ${next[0] - n} more until a present.` : ''}`], 'party'); void all; return; }
    const [, k, v] = G, lv = Math.max(g.S.lvl, this.wildLv(h.x, h.z)); g.sfx('rare'); confetti(g, h.x, h.dy + 1.6, h.z, 40); g.toast([`쪽요정 ${n}명이 모여 선물을 가져왔습니다!`, `${n} paper sprites have brought you a present!`], 'party'); if (k === 'gem') g.drop(h.x, h.z + 1.4, { gem: v }); else if (k === 'verse') this.offer(3, { luck: v }, 0.9); else if (k === 'page') { sv.lives += v; g.toast(['책장 한 장을 받았습니다. 목숨이 하나 늘었습니다.', 'They gave you a page. You have one more life.'], 'book'); } else if (k === 'gear') g.drop(h.x, h.z + 1.4, { item: rollItem(lv, { r: v, cls: g.classes() }) }); else { const l = Object.keys(UNIQ).filter((u) => !g.meta.uq?.[u]), u = l.length ? l[ri(0, l.length - 1)] : Object.keys(UNIQ)[0]; g.drop(h.x, h.z + 1.4, { item: rollUniq(u, lv, g.classes()) }); }
  },
  playDraw(dt, sc) { const h = this.giant; if (!this.big || !h) return; const g = this.g, k = clamp(this.big / this.bigL); g.decals.put(D.circle, h.x, h.gy, h.z, 0, 2.1, 2.1, 0, k < 0.2 ? 0xff7a5a : 0xffb0d0, 0.55); g.decals.put(D.ring, h.x, h.gy, h.z, 0, 0.6 + k * 1.5, 0.6 + k * 1.5, 0, 0xffffff, 0.7); void dt; void sc; },
});
