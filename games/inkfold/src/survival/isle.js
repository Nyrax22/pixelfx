// One run of the survival adventure: the clock, what is gathered and eaten, who roams the island and who comes at night.
import { World } from './world.js';
import { WindowMap, StreamLevel } from './stream.js';
import { CU } from './mesh.js';
import { FOOD, BUFFS, NODES, KIND, WORK, WILD, SHORE, HERDS, LOOT, DAY, RULES, BUILD, REACH, thingOf } from './data.js';
import { VERSES, VR, rollVerses, MORE } from './verses.js';
import { GOALS, OLD, goalAt } from './goals.js';
import { val } from './meta.js';
import { newState } from '../rpg/state.js';
import { rollItem } from '../data/items.js';
import { ENEMIES } from '../data/enemies.js';
import { THEMES } from '../data/themes.js';
import { makeThing } from '../world/things.js';
import { meta } from '../gfx/models.js';
import { D, F } from '../gfx/fx.js';
import { WATER_Y } from '../world/map.js';
import { t, josa } from '../core/i18n.js';
import { ROLE } from './folk.js';
import { Ally } from './ally.js';
import { input } from '../core/input.js';
import { TAU, clamp, hashStr, rng, smooth, weighted, wrapA } from '../core/math.js';

const R = Math.random, ri = (a, b) => a + Math.floor(R() * (b - a + 1)), pause = () => new Promise((r) => setTimeout(r, 0));
const CHIP = { tree: [0xc79561, 0xd8ab76, 0x8a5a3a], rock: [0xb9b3c4, 0x8b8696, 0xdad5e2], ore: [0xb9b3c4, 0x77717f, 0xffe0a0], type: [0x5a5670, 0x8a86a0, 0xf5c244], bush: [0x8fae48, 0xb8c878, 0x6f9440] };
const QUIET = { start: 12, village: 8, mark: 7, spring: 5, trader: 6, shrine: 4, statue: 4, sleeper: 8 }; // tiles round a place where nothing wild lives
export const ORES = ['copper', 'coal', 'iron', 'silver', 'ink', 'crystal', 'star'];

export function newRun(slot, { diff = 1, hero = 'rian', seed, meta: M } = {}) {
  const S = newState(slot, diff); S.hero = hero; S.party = [hero]; S.gold = M?.gold || 0; S.pot = S.potMax = 0; S.map = 'isle'; S.last = { map: 'isle', at: 'start' };
  S.sv = { v: 1, gen: 3, seed: seed || 1 + ((R() * 2 ** 31) | 0), vol: 1, day: 1, t: 8, res: { ...(M?.res || {}) }, food: { ...(M?.food || {}) }, goods: {}, sacks: [], got: {}, made: {}, tool: { axe: M?.tool || 0, pick: M?.tool || 0 }, cut: {}, open: {}, builds: [], hunger: 85, verses: { ...(M?.verses || {}) }, nv: 0, dead: {}, guard: {}, lives: RULES[diff].lives + (M?.lives || 0), goal: 0, buffs: [], fog: '', at: null, kills: 0, pack: null }; return S;
}

const LADDER = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21]; // things picked up in a row climb a pentatonic scale
export class Isle {
  constructor(g, S) {
    this.g = g; this.S = S; this.sv = S.sv; this.fly = []; this.fall = []; this.wild = new Map(); this.mobs = new Set(); this.plan = null; this.tgt = null; this.tT = 0; this.wT = 1; this.nT = 0; this.sT = 45; this.waves = []; this.chief = null; this.eatT = 0; this.heal = 0; this.healT = 0; this.hits = 0; this.orb = 0; this.orbHit = new Map(); this.near = new Set(); this.built = new Map(); this.warm = false; this.fxT = 0; this.pages = []; this.planes = []; this.auto = null; this.chests = []; this.sv.buffs = this.sv.buffs.filter((b) => BUFFS[b[0]]); this.sv.goods ||= {}; this.sv.sacks ||= []; if (this.sv.res.home) { this.sv.goods.home = (this.sv.goods.home || 0) + this.sv.res.home; delete this.sv.res.home; } if (this.sv.gid) this.sv.goal = goalAt(this.sv.gid); else if (!this.sv.gen) this.sv.goal = goalAt(OLD[this.sv.goal]); this.tidyJobs();
    this.fog = new Uint8Array(48 * 48); if (this.sv.fog) for (let i = 0; i < this.fog.length; i++) this.fog[i] = (parseInt(this.sv.fog[i >> 2] || '0', 16) >> (i & 3)) & 1; this.real = g.quests; this.quests = this.stub(); g.isle = this; g.quests = this.quests; g.boon = (s) => this.boon(s);
  }
  get rule() { return RULES[this.S.diff ?? 1]; }
  get night() { return this.sv.t >= DAY.night && this.sv.t < DAY.dawn; }
  get bossNight() { return this.sv.day % this.rule.boss === 0; }
  get tough() { return (this.sv.vol - 1) * 14; }
  // Paper wings carry whoever jumps once more in the air. With the boat nobody has to swim.
  get wings() { return !!this.sv.made.wings; }
  get boat() { return !!this.sv.made.boat; }

  /* ---------- arriving and leaving ---------- */
  // Makes the world and the ground round the hero while a cover hides it. on(share).
  async load(on) {
    const g = this.g, sv = this.sv, W = (this.W = new World(sv.seed, { vol: sv.vol, gen: sv.gen || 1 })); let t0 = performance.now(); for (const p of W.make()) if (performance.now() - t0 > 10) { on?.((p || 0) * 0.45); await pause(); t0 = performance.now(); }
    this.keep = true; g.clearMap(); this.keep = false; const m = (this.map = new WindowMap(W)), L = (this.level = new StreamLevel(m, THEMES.meadow, g.e)); L.game = g; L.prep = (M, c) => this.prep(M, c); L.onChunk = (c, up) => this.chunk(c, up); this.blocksIn(); g.level = L; g.map = m; const at = sv.at || [W.start.x * 2, W.start.z * 2 + 3.4]; await this.fill(at[0], at[1], (v) => on?.(0.45 + v * 0.55)); this.light(true); const s = L.dryAt(at[0], at[1], 0.5) ? { x: at[0], z: at[1] } : L.landSpot(at[0], at[1], 8) || { x: at[0], z: at[1] }; return s;
  }
  async fill(x, z, on) { let t0 = performance.now(); for (const p of this.level.fill(x, z)) if (performance.now() - t0 > 10) { on?.(p); await pause(); t0 = performance.now(); } }
  // The run steps aside for the title.
  leave() { const g = this.g; this.stopPlan?.(true); this.masonOff?.(true); this.autoOff(); this.postNow(); g.isle = null; g.boon = null; g.quests = this.real; g.mates = []; for (const id in g.heroes) g.heroes[id].ctl = input; for (const q of this.fly) this.take(q.id, q.n, q.food, true); this.fly = []; this.wild.clear(); this.mobs.clear(); this.built.clear(); g.ui.isle?.(false); }
  stamp() { const sv = this.sv, g = this.g; sv.gid = GOALS[sv.goal]?.id || 'none'; if (g.safe) sv.at = [+g.safe.x.toFixed(1), +g.safe.z.toFixed(1)]; let s = ''; for (let i = 0; i < this.fog.length; i += 4) s += (this.fog[i] | (this.fog[i + 1] << 1) | (this.fog[i + 2] << 2) | (this.fog[i + 3] << 3)).toString(16); sv.fog = s; }
  // Felled trees stay felled until their day comes.
  prep(M, c) { const k = c.cx + ',' + c.cz, q = this.sv.cut[k]; if (!q) return; let n = 0; for (const id in q) if (q[id] <= this.sv.day) delete q[id]; else n++; if (!n) { delete this.sv.cut[k]; return; } let o = 0; for (const p of M.props) if (!((p.id ?? p.pid) in q)) M.props[o++] = p; M.props.length = o; }
  chunk(c, up) {
    const g = this.g; this.blocksOf(c, up); if (up) { for (const o of c.ents) { if (o.type === 'enemy') continue; const th = makeThing(g, { ...o, ...(o.role ? ROLE[o.role] : null), key: o.key ?? `v${this.sv.vol}:${o.poi?.id ?? c.key}:${o.id}` }); if (!th || th.gone) continue; th.ck = c.key; (th.npc ? g.npcs : g.things).push(th); } for (const b of this.sv.builds) if (Math.floor(b.x / CU) === c.cx && Math.floor(b.z / CU) === c.cz) this.raise(b, c.key); const p = this.sv.pack; if (p && Math.floor(p.x / CU) === c.cx && Math.floor(p.z / CU) === c.cz) this.bundle(c.key); this.sacksIn(c); this.warpIn(c); const q = this.sv.spoil; if (q && Math.floor(q.x / CU) === c.cx && Math.floor(q.z / CU) === c.cz && !g.things.some((o) => o.key === 'spoils' && !o.gone)) this.box(c.key); this.treats?.(c); return; }
    for (const l of [g.things, g.npcs]) for (const q of l) if (q.ck === c.key && !q.gone) q.remove(); for (const [k, w] of this.wild) if (w.ck === c.key && w.list.every((e) => e.dead || e.gone || !e.aggro)) { for (const e of w.list) if (!e.dead && !e.gone) { e.remove(); e.dead = true; } this.wild.delete(k); }
  }
  raise(b, ck) { const g = this.g, th = makeThing(g, { type: 'built', b, x: b.x, z: b.z, r: b.r, ck, key: 'b' + b.x + ',' + b.z }); if (th) { g.things.push(th); this.built.set(b, th); } return th; }
  bundle(ck) { const p = this.sv.pack; this.g.things.push(makeThing(this.g, { type: 'pack', x: p.x, z: p.z, ck, key: 'pack' })); }

  /* ---------- companions ---------- */
  // Everyone freed walks along. place: put them beside the player, after a journey.
  allies(place) { const g = this.g, L = g.hero; g.mates = []; if (!L) return; for (const id in g.heroes) { const h = g.heroes[id], j = this.job(id); if (h === L) { h.ctl = this.auto && h.ctl instanceof Ally ? h.ctl : input; h.visible = h.m.visible = true; continue; } if (!(h.ctl instanceof Ally)) h.ctl = new Ally(this, h); if (place && j) j.away = true; h.visible = this.S.party.includes(id) && !j?.away; if (!h.visible) { h.m.visible = false; continue; } h.m.visible = true; g.mates.push(h); if (place) h.ctl.rejoin(true); } g.ui.party?.(); }
  // The player takes over another of the party. The one left behind carries on alone.
  handOver(o, h) { const g = this.g, far = h.distTo(o), down = o.state === 'dead'; this.stopPlan?.(true); this.autoOff(); if (!down) { o.act?.stop(); o.end(); o.clip = null; } h.act?.stop(); h.end(); Object.assign(h, { clip: null, inv: 0.45, pt: 0 }); this.allies(); if (down) o.ctl.down(); if (far > 15) g.snap = true; if (this.level.dryAt(h.x, h.z, 0.4)) { g.safe.x = h.x; g.safe.z = h.z; } }
  // Those who walk with the player, not the ones at work nearby.
  get squad() { return this.g.mates.filter((m) => !m.ctl.order); }
  bark(ev, p) { const l = this.g.mates.filter((m) => m.state !== 'dead'); if (l.length) l[ri(0, l.length - 1)].ctl.say(ev, p); }
  // Work of the same kind, near where the player is busy. taken: what others already do.
  share(h, W, taken) { const L = this.g.hero; let b = null, bs = 1e9; for (const n of this.level.nodesNear(L.x, L.z, 9)) { const N = NODES[n.name]; if (!N || n.id === undefined || n.off || N.kind !== W.kind || taken.includes(n) || (N.need || 0) > (this.sv.tool[N.tool] || 0) || Math.abs(n.y - L.gy) > 1.1) continue; const s = Math.hypot(n.x - h.x, n.z - h.z) + (n === W.n ? 4 : 0); if (s < bs) { bs = s; b = n; } } return b; }
  *lend(h, n) { const w = { held: '' }; try { while (!n.off && h.ctl.job === n) { h.cancel = false; yield* this.stroke(h, n, NODES[n.name], w); yield 0.1 + R() * 0.25; } } finally { if (w.held && h.state !== 'dead') h.wear(); } }

  /* ---------- numbers ---------- */
  boon(s) { const v = this.sv.verses; for (const k in v) VERSES[k]?.f(s, v[k]); for (const [k] of this.sv.buffs) BUFFS[k]?.f(s); if (s.pals && this.S.party.length < 2) s.atk *= 1 + s.pals * 0.27; if (this.sv.hunger <= 0) s.spd -= 0.12; this.extra?.(s); this.bookBoon?.(s); this.giantBoon?.(s); }
  st() { return this.g.stats(this.g.hero.id); }
  // Extra force of a blow that depends on the moment.
  force(st, src) { const q = this.S.heroes[src.id]; return st.last && q ? 1 + st.last * (1 - clamp(q.hp / st.hp)) : 1; }
  wildLv(x, z, day = this.sv.day) { return Math.max(1, Math.round(this.W.zone(x / 2, z / 2) + (day - 1) * 0.4 + this.tough)); }
  cost(r) { const k = r.grow ? r.grow ** (this.sv.made[r.id] || 0) : 1, o = {}; for (const id in r.c) o[id] = Math.ceil(r.c[id] * k); return o; }
  can(c) { for (const id in c) if (!this.has(id, c[id])) return false; return true; }
  count(k) { let n = 0; for (const b of this.sv.builds) if (b.k === k) n++; return n; }

  /* ---------- the clock ---------- */
  step(dt, rdt) {
    const g = this.g, h = g.hero; if (!this.warm) { this.warm = true; if (this.night) this.plot(true); } if (!g.lock) { this.clock(dt); this.body(dt); this.jobs(dt); } this.wT -= dt; if (this.wT <= 0) { this.wT = 0.4; this.roam(); this.look(); } this.tT -= rdt; if (this.tT <= 0) { this.tT = 0.1; this.eye(); } this.raid(dt); this.bash(dt); this.powers(dt); this.goals(dt); this.weather?.(dt); this.play?.(dt); this.nature?.(dt); this.hark?.(dt); this.mason?.(dt); this.sT -= rdt; if (this.sT <= 0 && !g.inCombat && !g.lock) { this.sT = 60; g.save(); } if (h.state === 'dead') { this.stopPlan?.(true); this.masonOff?.(true); }
  }
  light(now) { const v = this.sv.t, d = this.level.day; d.t = v < DAY.dusk ? 0.12 + 0.42 * (v / DAY.dusk) : 0.54 + 0.06 * clamp((v - DAY.dusk) / 23); d.n = v < DAY.dusk ? 0 : smooth(DAY.dusk, DAY.night + 8, v) * (1 - smooth(DAY.dawn - 6, DAY.len, v)); if (v > DAY.dawn - 6) d.t = 0.12; d.moon = this.moon; d.d = Math.max(0, 1 - Math.abs(v - DAY.dusk - 6) / 26, 1 - Math.abs(v - DAY.dawn) / 14, v < 16 ? 1 - v / 16 : 0); if (now) this.level.sky(0, true); }
  clock(dt) {
    const sv = this.sv, o = sv.t, pass = (q) => o < q && sv.t >= q; sv.t += dt; if (pass(DAY.dusk)) this.dusk(); if (pass(DAY.night)) this.plot(); if (pass(DAY.dawn)) this.dawn(); if (sv.t >= DAY.len) { sv.t -= DAY.len; sv.day++; this.morning(); } this.light();
  }
  morning() { const g = this.g; g.ui.omen?.('day'); g.st_ = 0; this.S.st.days = Math.max(this.S.st.days || 0, this.sv.day); this.g.ui.last.trk = null; this.greet?.(); this.fresh?.(); g.save(); }
  // The hush of the place: waves at the shore, crickets after dark.
  air() { const h = this.g.hero, W = this.W; if (!h) return 'field'; const x = h.x / 2, z = h.z / 2; if (this.wetness > 0.5) return 'rain'; if (W.at(W.D, x, z) < 7) return 'sea'; if (this.sky_ === 'wind') return 'wind'; return this.night ? 'night' : ['field', 'wood', 'night', 'wind', 'castle', 'castle'][W.biome(x, z)]; }
  song() { const h = this.g.hero, b = h ? this.W.biome(h.x / 2, h.z / 2) : 0; return this.night ? 'night' : ['meadow', 'grove', 'grave', 'peak', 'gate', 'castle'][b]; }

  /* ---------- verses ---------- */
  get shut() { const M = this.g.meta?.found || {}; return MORE.filter((k) => !M[k]); }
  // Choose one of n. Waits until no menu or fight scene is in the way.
  offer(n, o = {}, delay = 0) { const I = this, g = this.g; g.run_((function* () { yield delay; while (g.lock || g.ui.layers.length || g.hero.state === 'dead') yield 0.2; if (g.isle !== I) return; const l = rollVerses(n, { own: I.sv.verses, shut: I.shut, ...o, luck: (o.luck || 0) + (val(g.meta, 'luck') || 0) / 100 }); let pick = null; g.paused = true; g.sfx('chapter'); g.ui.verses(l).then((k) => { pick = k; g.paused = false; I.verse(k); }); yield () => pick; })()); }
  verse(k) { const g = this.g, sv = this.sv, h = g.hero, before = this.st().hp, v = VERSES[k]; if (!v) return; sv.verses[k] = (sv.verses[k] || 0) + 1; sv.nv++; g.dirty(); const d = this.st().hp - before, H = this.S.heroes[h.id]; if (d > 0 && H.hp > 0) H.hp += d; g.found?.('verse', k); g.sfx('stampit'); if (v.r > 1) g.sfx('rare'); g.combat.ring(h.x, h.dy, h.z, 3 + v.r, VR[v.r].x, 0.6); for (let i = 0; i < 16 + v.r * 8; i++) { const a = R() * TAU; g.parts.add({ x: h.x + Math.cos(a) * 1.2, y: h.dy + 0.1, z: h.z + Math.sin(a) * 1.2, vy: 2 + R() * 4, life: 0.9, size: 0.5, size1: 0.1, f: i % 3 ? F.star : F.page, color: VR[v.r].x, add: i % 3 ? 1 : 0, vr: 3 }); } g.ui.verseGot?.(k, sv.verses[k]); }

  /* ---------- hunger, healing, food ---------- */
  body(dt) {
    const g = this.g, sv = this.sv, h = g.hero, st = this.st(), H = this.S.heroes[h.id], o = sv.hunger; sv.hunger = Math.max(0, sv.hunger - dt * 0.138 * (1 - (st.hung || 0)) * (Math.hypot(h.vx, h.vz) > 1 ? 1 : 0.65)); if (o > 0 && sv.hunger <= 0) { g.dirty(); g.toast(['배가 고파 발이 느려집니다. 무언가 먹으세요.', 'Starving. You slow down until you eat.'], 'tea'); g.sfx('growl'); } else if (o > 25 && sv.hunger <= 25) { g.sfx('growl'); g.hint('hungry'); this.bark('hungry'); }
    if (sv.buffs.length) { for (const b of sv.buffs) b[1] -= dt; if (sv.buffs.some((b) => b[1] <= 0)) { sv.buffs = sv.buffs.filter((b) => b[1] > 0); g.dirty(); g.ui.last.buff = null; } } this.eatT -= dt; if (h.state === 'dead') return; let k = (sv.hunger > 60 ? 0.008 : sv.hunger > 20 ? 0.0035 : 0) * (g.inCombat ? 0.25 : 1) + (st.regen || 0) + (this.cosy ? 0.022 * (g.inCombat ? 0.3 : 1) : 0); if (this.healT > 0) { this.healT -= dt; k += this.heal / 1.6; } if (H.hp > 0 && H.hp < st.hp) H.hp = Math.min(st.hp, H.hp + st.hp * k * dt); if (st.ultre && g.inCombat) g.gainUlt(st.ultre * dt);
  }
  // What the eat button would take: the chosen food, else whatever suits best.
  meal() { const sv = this.sv, f = sv.food; if (sv.quick && f[sv.quick] > 0) return sv.quick; const H = this.S.heroes[this.g.hero.id], miss = 1 - H.hp / this.st().hp; let b = null, bs = -1; for (const k in f) { const q = FOOD[k]; if (!q || !(f[k] > 0) || (!q.f && !q.h)) continue; const s = Math.min(q.h, miss + 0.05) * 3 + Math.min(q.f, 100 - sv.hunger) / 100 - Math.max(0, q.h - miss) * 0.8 - (q.b ? 0.1 : 0) + 1; if (s > bs) { bs = s; b = k; } } return b; }
  eat(id) {
    const g = this.g, h = g.hero, sv = this.sv, k = id || this.meal(); if (h.state === 'dead' || (g.locked && !id)) return false; if (!k || !this.has(k)) { g.sfx('deny'); g.toast(['먹을 것이 없습니다. 열매를 따거나 고기를 구우세요.', 'Nothing to eat. Pick berries or roast some meat.'], 'tea'); return false; } if (this.eatT > 0) return false; const q = FOOD[k], st = this.st(), H = this.S.heroes[h.id]; if (sv.hunger > 97 && H.hp >= st.hp && !q.b && !(h.toxic > 0)) { g.sfx('deny'); g.toast(['배가 부릅니다.', 'You are full.'], 'tea'); return false; }
    this.eatT = 1.4; this.pay({ [k]: 1 }); for (const m of g.friends()) m.cure(); const c = 1 + (st.cook || 0); sv.hunger = Math.min(100, sv.hunger + q.f * c); this.heal = q.h * c; this.healT = 1.6; for (const m of g.mates) if (m.state !== 'dead') g.heal(m, g.stats(m.id).hp * q.h * c * 0.7, true); g.over.pop('+' + Math.round(st.hp * q.h * c), h.x, h.y + h.h, h.z, { color: 0x8fe07a, size: 22 }); if (q.ult) g.gainUlt(q.ult); if (q.b) { const [id_, s] = q.b, o = sv.buffs.find((b) => b[0] === id_); if (o) o[1] = Math.max(o[1], s * c); else sv.buffs.push([id_, s * c]); g.toast([`${q.n[0]}: ${BUFFS[id_].n[0]}`, `${q.n[1]}: ${BUFFS[id_].n[1]}`], BUFFS[id_].ic); g.ui.last.buff = null; } g.dirty(); g.sfx('eat'); g.run_((function* () { yield 0.3; g.sfx('potion', null, 0.8); })()); g.track('eat', 1, k); g.parts.burst(12, { life: 0.8, size: 0.4, size1: 0.1, f: F.heart, color: 0x8fe07a, add: 0.6 }, (p) => { p.x = h.x + (R() - 0.5) * 1.3; p.z = h.z + (R() - 0.5); p.y = h.dy + 0.6 + R(); p.vy = 1.5 + R() * 1.6; }); return true;
  }

  /* ---------- gathering ---------- */
  // The best thing to work on within arm's reach.
  aim(h, far = 0) {
    const go = input.x || input.z, dir = go ? Math.atan2(input.x, input.z) : h.yaw; let b = null, bs = 1e9; for (const n of this.level.nodesNear(h.x, h.z, 4.2)) { const N = NODES[n.name]; if (!N || n.id === undefined) continue; if (Math.abs(n.y - h.gy) > 1.1) continue; const dx = n.x - h.x, dz = n.z - h.z, d = Math.hypot(dx, dz) - (n.col ? n.col.r ?? Math.min(n.col.hx, n.col.hz) : 0.2); if (d > (N.kind === 'bush' ? 1.5 : 1.7) + far) continue; const s = d + Math.abs(wrapA(Math.atan2(dx, dz) - dir)) * (go ? 1.2 : 0.7) + (N.kind === 'bush' ? 0.5 : 0) + ((N.need || 0) > (this.sv.tool[N.tool] || 0) ? 2 : 0); if (s < bs) { bs = s; b = n; } } return b;
  }
  foeNear(h) { for (const e of this.g.enemies) { if (e.dead || e.untouchable || e.asleep || (e.d.game && !e.aggro)) continue; const d = h.distTo(e) - e.r; if (d < 2.6 || (e.aggro && d < (h.def.ranged ? 11 : 5.4))) return true; } return false; }
  // Ten times a second: what the attack button would do now.
  eye() { const g = this.g, h = g.hero; this.st0 = this.st(); if (this.plan || this.bm) { this.tgt = null; g.ui.verb?.('hammer'); return; } if (this.fishing || this.netting) { this.tgt = null; const s = this.fishing?.state; g.ui.verb?.(this.netting ? 'net' : s === 'bite' ? 'bite' : s === 'pull' ? 'pull' : s === 'up' ? null : 'wait'); return; } const no = g.locked || h.state === 'dead' || this.foeNear(h), [k, o] = no ? [] : this.job_(h, 0.25); this.tgt = k === 'node' ? o : null; const N = this.tgt && NODES[this.tgt.name]; g.ui.verb?.(k === 'toy' ? 'hit' : k === 'bug' ? 'net' : k === 'fish' ? 'rod' : !N ? null : N.kind === 'bush' ? 'hand' : N.tool === 'axe' ? 'axe' : 'pick'); this.cosy = false; this.near.clear(); this.chests.length = 0; let glow = 0; for (const [b, th] of this.built) { const d = Math.hypot(b.x - h.x, b.z - h.z), B = th.B; if (d < 10) { this.near.add(b.k); if (B?.stn) { this.near.add(B.stn); this.near.add('fire'); } } if (B?.slots && d < REACH) this.chests.push(b); if ((b.k === 'fire' || B?.cc === 'warm') && d < 6 && !th.gone) this.cosy = true; if (d < 11 && !th.gone && /fire|furnace|pot/.test(b.k)) glow = Math.max(glow, (b.k === 'fire' ? 1 : 0.6) * (1 - d / 11)); } for (const o of g.things) if (o.fx === 'fire') { const d = Math.hypot(o.x - h.x, o.z - h.z); if (d < 11) glow = Math.max(glow, 1 - d / 11); } this.glow = Math.round(glow * 10) / 10; for (const q of g.things) if (q.station && Math.hypot(q.x - h.x, q.z - h.z) < 10) for (const s of q.station) this.near.add(s); }
  // Called when the hero wants to strike: a script for him to follow, or null for a real attack.
  swing(h) { if (this.bm) { this.masonPress(); return (function* () { yield 0.1; })(); } if (this.plan) { this.put(); return (function* () { yield 0.12; })(); } if (this.foeNear(h)) return null; const [k, o] = this.job_(h); if (k === 'toy') { h.yaw = h.yawTo = Math.atan2(o.x - h.x, o.z - h.z); return null; } return k === 'node' ? this.gather(h, o) : k === 'bug' ? this.net(h) : k === 'fish' ? this.angle(h, o) : null; }
  // What the big button is for with no foe about: an insect close by (but nobody drops the axe for one in the middle of a tree), a thing to strike,
  // something to gather, an insect further off, a fish.
  job_(h, far = 0) { const on = this.work && this.S.time - this.work.t < 1.2; let o = this.bugNear?.(h, on ? 1.4 : 2.4); if (o) return ['bug', o]; if ((o = this.toyAt(h))) return ['toy', o]; if (!on && (o = this.bugNear?.(h, 4.6))) return ['bug', o]; if ((o = this.aim(h, far))) return ['node', o]; if ((o = this.bugNear?.(h, 6))) return ['bug', o]; if ((o = this.fishAt?.(h))) return ['fish', o]; return []; }
  // Something to strike that is no foe: a crate, a glinting rock, a barrel.
  toyAt(h) { let b = null, bd = 1e9; for (const p of this.g.things) { if (!p.breakable || p.gone) continue; const d = Math.hypot(p.x - h.x, p.z - h.z); if (d < (p.grab || 3) && d < bd) { bd = d; b = p; } } return b; }
  *gather(h, n) {
    const g = this.g, w = { held: '' };
    try {
      while (n) { h.cancel = false; yield* this.stroke(h, n, NODES[n.name], w); if (!(input.held.attack || input.peek('attack')) || this.foeNear(h) || g.locked) break; input.take('attack'); if (n.off) n = this.aim(h); }
      yield 0.08;
    } finally { if (w.held && h.state !== 'dead') h.wear(); }
  }
  // One swing of the tool, or one grab into a bush. w.held: the tool in hand.
  *stroke(h, n, N, w) {
    const g = this.g, st = this.st(), v = h === g.hero ? 1 : 0.5; h.moveMul = 0; h.yaw = h.yawTo = Math.atan2(n.x - h.x, n.z - h.z); if (N.kind === 'bush') { h.play('PickUp', { speed: 3, from: 0.25, fade: 0.05, loop: false }); g.sfx('rustle', h, 0.8 * v); this.level.shake(n, 0.9); yield 0.16; this.blow(n, N, h); h.cancel = true; yield 0.14; return; }
    const lv = this.sv.tool[N.tool] || 0, tool = lv ? (N.tool === 'axe' ? 'g_taxe' : 'g_tpick') + (lv - 1) : ''; if (tool !== w.held) { w.held = tool; if (tool) h.m.equip('r', tool, { grip: '1H_Axe', scale: 1 }); else h.wear(); } const sp = 1.85 * (1 + (st.aspd || 0) * 0.6) * (v < 1 ? 0.8 : 1); h.play('1H_Melee_Attack_Chop', { speed: sp, from: 0.2, fade: 0.04, loop: false }); yield 0.33 / sp; g.sfx('swing', h, 0.45 * v); this.blow(n, N, h); yield 0.1; h.cancel = true; yield 0.34 / sp;
  }
  // One stroke of the tool. Every stroke frees part of the yield, the last one all that is left.
  blow(n, N, h) {
    const g = this.g, sv = this.sv, lv = sv.tool[N.tool] || 0, st = this.st(), L = this.level, dy = n.y + Math.min(1.1, meta(n.name).max[1] * n.s * 0.5), me = h === g.hero; if (n.off) return; if (me) this.work = { n, kind: N.kind, t: g.S.time };
    if ((N.need || 0) > lv) { g.sfx('clank', n); L.shake(n, 0.4); g.combat.spark(n.x, dy, n.z, 0xd8d8e8, 5); this.say([`${['돌', '구리', '철', '먹쇠', '별쇠'][N.need - 1]} 곡괭이가 필요합니다.`, `Needs a ${['stone', 'copper', 'iron', 'ink-steel', 'star'][N.need - 1]} pickaxe.`]); return; }
    if (!n.bag) { const l = N.y, big = n.s > 1.6 ? n.s * 1.7 : 1, k = (1 + Math.max(0, lv - 1) * 0.15) * big; n.bag = []; for (const [id, a, b] of l) { let q = Math.round(ri(a, b) * k); if (st.twice && R() < st.twice) q *= 2; for (let i = 0; i < q; i++) n.bag.splice(Math.floor(R() * (n.bag.length + 1)), 0, id); } n.all = n.bag.length; n.max = n.hp = N.hp * big; }
    n.hp -= WORK[lv] * (1 + (st.work || 0)) * (me && h.ctl === input ? 1 : 0.65 * (h.ctl.order ? this.talent(h.id, KIND[N.kind]) : 1)); L.shake(n, N.kind === 'bush' ? 0.6 : 1); const C = CHIP[N.kind], wood = N.tool === 'axe', dead = n.hp <= 0, hand = me && h.ctl === input; if (N.kind !== 'bush') { g.sfx(wood ? 'chop' : 'mine', n, me ? 1 : 0.55); if (hand) { g.stop(dead ? 0.05 : 0.018); g.haptic(dead ? 14 : 6); g.e.addKick(Math.sin(h.yaw), Math.cos(h.yaw), dead ? 0.12 : 0.05); } if (!wood) g.combat.spark(n.x - Math.sin(h.yaw) * 0.6, dy, n.z - Math.cos(h.yaw) * 0.6, 0xffe6a0, 4); }
    g.parts.burst(N.kind === 'bush' ? 9 : 8, { x: n.x - Math.sin(h.yaw) * 0.5, y: dy, z: n.z - Math.cos(h.yaw) * 0.5, life: 0.7, grav: N.kind === 'bush' ? 5 : 15, drag: 1 }, (q) => { const a = h.yaw + Math.PI + (R() - 0.5) * 2.4; q.vx = Math.sin(a) * (1.5 + R() * 3); q.vz = Math.cos(a) * (1.5 + R() * 3); q.vy = 2 + R() * 4; q.f = N.kind === 'bush' ? F.leaf : wood ? (R() < 0.5 ? F.scrap : F.scrapT) : F.cube; q.vr = (R() - 0.5) * 16; q.color = C[ri(0, 2)]; q.size = 0.13 + R() * 0.17; q.floor = n.y; }); if (N.kind === 'tree' && n.name !== 'log' && n.name !== 'stump') for (let i = 0; i < 4; i++) this.leaf(n);
    const keep = dead ? 0 : Math.ceil(n.all * clamp(n.hp / n.max)), free = {}; while (n.bag.length > keep) { const id = n.bag.pop(); free[id] = (free[id] || 0) + 1; } for (const id in free) this.pop(id, free[id], n.x, n.y, n.z, h); if (dead) this.fell(n, N, h);
  }
  say(m) { if ((this.sayT || 0) > this.S.time) return; this.sayT = this.S.time + 1.6; this.g.toast(m, 'pick'); }
  leaf(n) { const H = meta(n.name).max[1] * n.s; this.g.parts.add({ x: n.x + (R() - 0.5) * 2, y: n.y + H * (0.5 + R() * 0.4), z: n.z + (R() - 0.5) * 1.4, vx: (R() - 0.5) * 2, vz: (R() - 0.5) * 2, vy: -0.4, grav: 1.6, drag: 1.4, life: 1.3, size: 0.26, f: F.leaf, color: this.leafCol(), vr: (R() - 0.5) * 6, fadeOut: 0.3 }); }
  leafCol() { const h = this.g.hero, b = this.W.biome(h.x / 2, h.z / 2); return [[0xa8c95a, 0xd3dc7a], [0x5fae6a, 0x3f8a5a], [0x8a7a9a, 0xb09ac0], [0xdff0f4, 0xb8d8d0], [0xd98a4a, 0xb8603a], [0xc06a8a, 0xe0a0a0]][b][ri(0, 1)]; }
  fell(n, N, h) {
    const g = this.g, L = this.level, k = n.c.cx + ',' + n.c.cz, y = n.y; (this.sv.cut[k] ||= {})[n.id] = this.sv.day + (N.days || 4); const small = /log|stump|barrel|box|crates|stool/.test(n.name), tall = N.kind === 'tree' && !small; if (tall) { const m = g.mesh(n.name); this.fall.push({ m, x: n.x, y: n.y, z: n.z, s: n.s, r: n.r || 0, a: Math.atan2(n.x - h.x, n.z - h.z) + (R() - 0.5) * 0.5, t: 0, H: meta(n.name).max[1] * n.s }); g.sfx('timber', n); for (let i = 0; i < 10; i++) this.leaf(n); } else if (N.kind === 'bush') g.combat.dust(n.x, y, n.z, 3, 0.6, 0xcfd8a0); else { g.sfx(N.tool === 'axe' ? 'crate' : 'crumble', n); g.combat.dust(n.x, y, n.z, 9, 1.2, N.tool === 'axe' ? 0xe9d3a8 : 0xd8d2dc); g.parts.burst(12, { x: n.x, y: y + 0.4, z: n.z, life: 0.8, grav: 16 }, (q) => { const a = R() * TAU; q.vx = Math.cos(a) * 3.4; q.vz = Math.sin(a) * 3.4; q.vy = 3 + R() * 4; q.f = N.tool === 'axe' ? F.scrap : F.cube; q.vr = (R() - 0.5) * 14; q.color = CHIP[N.kind][ri(0, 2)]; q.size = 0.2 + R() * 0.26; q.floor = y; }); g.e.addShake(0.18); }
    L.hide(n); g.gainXp({ tree: 2, rock: 2, bush: 1, type: 5, ore: 4 + (N.need || 0) * 5 }[N.kind]); g.track('gather', 1, N.kind); if (N.kind === 'tree' || N.kind === 'rock') this.learnLand?.(N.kind, n.x, n.z); if (tall) this.shaken?.(n);
  }

  /* ---------- things that hop out and fly to the hero ---------- */
  pop(id, n, x, y, z, to, up = 0.7) { const food = id in FOOD, M = thingOf(id).m, k = Math.min(n, this.fly.length > 26 ? 1 : 5); let left = n; for (let i = 0; i < k; i++) { const c = Math.ceil(left / (k - i)); left -= c; const a = R() * TAU, v = 1.6 + R() * 1.8, q = meta(M), s = 0.78 / Math.max(q.max[0] - q.min[0], q.max[1] - q.min[1], q.max[2] - q.min[2]), m = this.g.mesh(M); m.rotation.set(0, R() * TAU, 0); this.fly.push({ id, food, n: c, m, s, x, z, y: Math.max(0, y), h: up, to: to && to !== this.g.hero && Math.hypot(to.x - this.g.hero.x, to.z - this.g.hero.z) > 13 ? to : null, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vh: 5 + R() * 2.4, t: -R() * 0.12, vr: (R() - 0.5) * 6 }); } }
  flying(dt) {
    const g = this.g; if (!this.fly.length) return; let o = 0; for (const q of this.fly) { q.t += dt; const h = q.to || g.hero, dx = h.x - q.x, dz = h.z - q.z, d = Math.hypot(dx, dz); let y = q.y + q.h; if (q.t > 0.5 && h.state !== 'dead') { q.k = Math.min(1, (q.k || 0) + dt * 2.6); const v = 7 + q.k * 24; q.x += (dx / (d || 1)) * Math.min(d, v * dt); q.z += (dz / (d || 1)) * Math.min(d, v * dt); const ty = h.dy + 1; y = (q.vy0 ??= y); q.vy0 = y + (ty - y) * (1 - Math.exp(-9 * dt)); y = q.vy0; if (d < 0.55) { g.unmesh(q.m); this.take(q.id, q.n, q.food); if (q.to) continue; this.pk = g.S.time - (this.pkT || -9) < 0.7 ? Math.min(9, this.pk + 1) : 0; this.pkT = g.S.time; g.audio?.sfx('pluck', 0.6, 0, 2 ** (LADDER[this.pk] / 12)); g.parts.add({ x: h.x, y: h.dy + 1.1, z: h.z, life: 0.22, size: 0.4, size1: 1.1, f: F.ring, color: 0xfff0c0, add: 0.8, a: 0.7 }); continue; } } else { q.vh -= 22 * dt; q.h += q.vh * dt; q.x += q.vx * dt; q.z += q.vz * dt; if (q.h < 0.12) { q.h = 0.12; q.vh = Math.abs(q.vh) > 2 ? -q.vh * 0.35 : 0; q.vx *= 0.5; q.vz *= 0.5; } y = q.y + q.h; } q.m.rotation.y += q.vr * dt; q.m.position.set(q.x, y, q.z); q.m.scale.setScalar(q.s * (q.k ? 1 - q.k * 0.25 : Math.min(1, 0.4 + (q.t + 0.12) * 5))); this.fly[o++] = q; } this.fly.length = o;
  }
  falling(dt) {
    const g = this.g; if (!this.fall.length) return; this.fall = this.fall.filter((q) => { q.t += dt; const k = Math.min(1, q.t / 0.72), a = k * k * 1.52, m = q.m; m.rotation.set(0, 0, 0); m.quaternion.setFromAxisAngle(g.tv.set(Math.cos(q.a), 0, -Math.sin(q.a)), a); m.rotateY(q.r); m.position.set(q.x, q.y, q.z); m.scale.setScalar(q.s * (q.t > 0.86 ? Math.max(0.01, 1 - (q.t - 0.86) / 0.16) : 1)); if (k >= 1 && !q.hit) { q.hit = true; g.sfx('crash', q); g.e.addShake(0.22); for (let i = 1; i < 5; i++) { const d = (q.H * i) / 5, x = q.x + Math.sin(q.a) * d, z = q.z + Math.cos(q.a) * d; g.combat.dust(x, q.y, z, 3, 1.1); for (let j = 0; j < 4; j++) g.parts.add({ x: x + (R() - 0.5) * 1.6, y: q.y + 0.4 + R(), z: z + (R() - 0.5) * 1.6, vx: (R() - 0.5) * 4, vz: (R() - 0.5) * 4, vy: 1.5 + R() * 2.4, grav: 5, drag: 1.4, life: 0.9, size: 0.28, f: F.leaf, color: this.leafCol(), vr: (R() - 0.5) * 9 }); } } if (q.t < 1.02) return true; g.unmesh(m); return false; });
  }
  // A folded boat under everyone who is on the water.
  boats() { const g = this.g; for (const id in g.heroes) { const h = g.heroes[id], on = this.boat && h.wet && h.air < 0.05 && h.visible && h.state !== 'dead'; h.deep = this.boat ? WATER_Y + 0.13 : undefined; if (!on) { if (h.hull) { g.unmesh(h.hull); h.hull = null; } continue; } if (!h.hull) { h.hull = g.mesh('paper_boat'); h.hull.rotation.order = 'YXZ'; g.combat.ring(h.x, WATER_Y + 0.02, h.z, 2.2, 0xdff4ff, 0.6, 0.8); } const v = Math.hypot(h.vx, h.vz), t = g.S.time + h.x * 0.1; h.hull.position.set(h.x, WATER_Y + Math.sin(t * 2.1) * 0.04, h.z); h.hull.rotation.set(Math.sin(t * 1.7) * 0.03 - v * 0.012, h.yaw, Math.sin(t * 1.3) * 0.05); if (v > 1.5 && R() < 0.5) g.parts.add({ x: h.x - Math.sin(h.yaw) * 1.3, y: WATER_Y + 0.08, z: h.z - Math.cos(h.yaw) * 1.3, vx: (R() - 0.5) * 2, vz: (R() - 0.5) * 2, vy: 0.6, life: 0.5, size: 0.34, f: F.puff, color: 0xe8fbff, a: 0.8 }); } }
  // The paper wings: they snap open when a hero glides and fold away on landing.
  wingsOut(dt) {
    const g = this.g; for (const id in g.heroes) { const h = g.heroes[id], on = h.glide && h.visible && h.state !== 'dead'; if (!on && !h.sail) continue; if (!h.sail) { h.sail = g.mesh('paper_wings'); h.sail.rotation.order = 'YXZ'; h.sailK = 0; g.combat.dust(h.x, h.dy + 0.6, h.z, 5, 1.1, 0xfaf1dc); } h.sailK = clamp(h.sailK + (on ? dt : -dt) * 6); if (!on && h.sailK <= 0) { g.unmesh(h.sail); h.sail = null; continue; } const k = h.sailK, s = Math.sin(h.yaw), c = Math.cos(h.yaw); const w = Math.sin(g.S.time * 9); h.sail.position.set(h.x - s * 0.34, h.dy + 1.42, h.z - c * 0.34); h.sail.rotation.set(1.02 + w * 0.05, h.yaw, 0); h.sail.scale.set((0.15 + 0.85 * k) * 1.3, 1.5 + w * 0.1, 1.3 + w * 0.7); if (on && R() < dt * 26) g.parts.add({ x: h.x + c * 1.9 * (R() < 0.5 ? 1 : -1), y: h.dy + 1.6, z: h.z - s * 1.9, vx: -h.vx * 0.3, vz: -h.vz * 0.3, life: 0.4, size: 0.5, size1: 0.1, f: F.streak, along: 1, color: 0xe8fbff, a: 0.7 }); }
  }
  draw(dt, sc) { const g = this.g, n = this.tgt; if (this.bm) this.bm.ghost.tick(dt, this.bm.mode, !this.bm.q.length); this.boats(); this.wingsOut(dt); for (const m of g.mates) m.ctl.draw(sc); this.flying(dt); this.falling(dt); this.post(dt, sc); if (n && !n.off && !this.plan) { const y = n.y, r = (n.col?.r ?? 0.6) + 0.55; g.decals.put(D.ring, n.x, y, n.z, 0, r, r, 0, 0xfff0b0, 0.55 + 0.2 * Math.sin(g.S.time * 5)); } this.ghost?.(dt); this.playDraw?.(dt, sc); this.natureDraw?.(dt, sc); this.notes(dt); }

  /* ---------- who lives here ---------- */
  calm(x, z) { const cx = Math.floor(x / CU), cz = Math.floor(z / CU), n = this.W.near[cz * this.W.nc + cx]; if (n) for (const p of n.poi) if (QUIET[p.t] && Math.hypot(x / 2 - p.x, z / 2 - p.z) < p.r + QUIET[p.t]) return true; return this.lit(x, z); }
  // Inside the circle of a fire or a lamp.
  lit(x, z, k = 1) { for (const b of this.sv.builds) { const q = BUILD[b.k].r; if (q && Math.hypot(b.x - x, b.z - z) < q * k) return true; } return false; }
  packs(c) { // where the creatures of a chunk live, the same every time
    if (c.wild) return c.wild; const r = rng(hashStr(`${this.sv.seed}:${this.sv.vol}:${c.cx}:${c.cz}`)), out = [], q = r(), n = q < 0.16 ? 0 : q < 0.62 ? 1 : 2; for (let i = 0; i < n; i++) for (let k = 0; k < 9; k++) { const x = (c.cx + 0.1 + r() * 0.8) * CU, z = (c.cz + 0.1 + r() * 0.8) * CU; if (!this.level.dryAt(x, z, 1.4) || this.calm(x, z)) continue; out.push({ key: `${c.cx},${c.cz},${i}`, ck: c.key, x, z, b: this.W.biome(x / 2, z / 2) }); break; }
    { const q = rng(hashStr(`${this.sv.seed}:${this.sv.vol}:${c.cx}:${c.cz}:g`)); if (q() < 0.5) for (let k = 0; k < 6; k++) { const x = (c.cx + 0.15 + q() * 0.7) * CU, z = (c.cz + 0.15 + q() * 0.7) * CU, b = this.W.biome(x / 2, z / 2); if (!HERDS[b].length || !this.level.dryAt(x, z, 1.4) || this.lit(x, z)) continue; out.push({ key: c.cx + ',' + c.cz + ',g', ck: c.key, x, z, b, game: 1 }); break; } }
    return (c.wild = out);
  }
  roam() {
    const g = this.g, h = g.hero, sv = this.sv; if (g.lock || h.state === 'dead') return; let live = 0, tame = 0; for (const [k, w] of this.wild) { let far = true, up = 0; for (const e of w.list) { if (e.dead || e.gone) continue; up++; if (h.distTo(e) < 62) far = false; } if (!up) { if (k[0] !== 'h') sv.dead[k] = sv.day + 3; this.wild.delete(k); continue; } if (far) { for (const e of w.list) if (!e.dead && !e.gone) { e.remove(); e.dead = true; } this.wild.delete(k); continue; } if (w.game) tame += up; else live += up; }
    if (this.g.boss) return; for (const c of this.level.chunks.values()) { if (!c.ready || this.level.gap(c.cx, c.cz, h.x, h.z) > 38) continue; for (const p of this.packs(c)) { if ((p.game ? tame > 6 || this.night : live > 13) || this.wild.has(p.key) || sv.dead[p.key] > sv.day) continue; const d = Math.hypot(p.x - h.x, p.z - h.z); if (d < 23 || d > 40 || this.lit(p.x, p.z) || this.covered(p.x, p.z)) continue; delete sv.dead[p.key]; this.settle(p); return; } }
  }
  settle(p) {
    const sv = this.sv, day = sv.day + (sv.vol - 1) * 12, W = this.W, sea = !p.game && W.at(W.D, p.x / 2, p.z / 2) < 9 && R() < 0.6, k = weighted((p.game ? HERDS : sea ? [SHORE] : WILD)[p.game ? p.b : sea ? 0 : p.b].filter((q) => q[2] <= day && (q[3] !== 'n' || this.night)), R()), d = ENEMIES[k], many = d.herd || d.swarm, one = d.big || d.flee || d.thief || d.still === 2 || k === 'mimic';
    const n = many ? ri(many[0], many[1]) : one ? 1 : ri(1, 2) + (R() < 0.4 ? 1 : 0) + (day > 6 && R() < 0.4 ? 1 : 0), lv = this.wildLv(p.x, p.z), list = [], el = day > 1 && !d.flee && !d.game && !d.thief && R() < 0.05 + day * 0.004, gap = d.game ? 2.6 : 1.9; for (let i = 0; i < n; i++) { const a = (i / n) * TAU + R(), e = this.g.spawn(k, p.x + (n > 1 ? Math.cos(a) * gap : 0), p.z + (n > 1 ? Math.sin(a) * gap : 0), { lv, elite: el && !i ? 1 : null, leash: 26 }); e.pack = p.key; this.brand(e); list.push(e); } this.wild.set(p.key, { ck: p.ck, list, game: p.game });
  }
  // Somewhere just out of sight from which the hero can be reached.
  spot(min = 17, max = 23, fly) { const L = this.level, h = this.g.hero; for (let i = 0; i < 30; i++) { const a = R() * TAU, d = min + R() * (max - min), x = h.x + Math.cos(a) * d * 1.15, z = h.z + Math.sin(a) * d * 0.92; if (!L.map.loaded(x, z) || this.lit(x, z, 0.8) || this.covered(x, z)) continue; if (!fly && (!L.dryAt(x, z, 0.8) || !L.flowDir(x, z))) continue; return { x, z }; } return null; }
  // Whatever the raiders bump into on their way, they tear down.
  bash(dt) { const g = this.g; for (const e of g.enemies) { if (e.dead || !e.aggro || e.fly || e.asleep || e.d.thief || e.d.game) continue; const b = e.hitC?.build || (e.hitB && this.brick(e.hitB)); if (!b || !e.hitWall || b.gone || e.st.stun > 0 || e.st.freeze > 0 || e.broken > 0) { e.bashT = Math.max(0, (e.bashT || 0) - dt * 0.5); continue; } e.bashT = (e.bashT || 0) + dt; if (e.bashT > 0.7) { e.bashT = -0.25; e.pose('attack', 0.35); b.hurt(e.atk * (e.d.big || e.chief ? 2.2 : 1) * 0.8, e); } } }
  look() { // uncover the map
    const h = this.g.hero, N = this.W.nc, cx = Math.floor(h.x / CU), cz = Math.floor(h.z / CU); if (cx === this.fx_ && cz === this.fz_) return; const nw = this.fx_ !== undefined && !this.g.boss; this.fx_ = cx; this.fz_ = cz; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (cx + i >= 0 && cz + j >= 0 && cx + i < N && cz + j < N) this.fog[(cz + j) * N + cx + i] = 1; const s = this.song(); if (nw && !this.night && this.g.audio?.base !== s && !this.g.boss) this.g.audio?.music(s, 3); const b = this.W.biome(h.x / 2, h.z / 2); if (this.bio !== undefined && b !== this.bio) { this.g.ui.region(BIO[b][0], BIO[b][1]); this.g.track('biome', 1, b); } this.bio = b; (this.sv.bio ||= {})[b] = 1;
  }

  /* ---------- powers of the verses ---------- */
  onHit(src, e, dmg, crit, o) {
    const g = this.g, st = g.stats(src.id); if (o.sub || e.dead) return; const I = this; this.hits++; if (st.echo && R() < st.echo) g.run_((function* () { yield 0.12; if (!e.dead && !e.gone) { g.combat.ring(e.x, e.dy + 1, e.z, 1.6, 0xbfe8ff, 0.25); g.combat.hit(src, e, { m: (o.m ?? 1) * 0.8, kb: 2, multi: 1, sub: 1 }); } })());
    if (crit && st.bolt) { const near = g.enemies.filter((q) => q !== e && !q.dead && !q.untouchable && q.distTo(e) < 8).sort((a, b) => a.distTo(e) - b.distTo(e)).slice(0, 3); let a = e; for (const q of near.length ? near : [e]) { I.spark(a, q); g.combat.hit(src, q, { m: st.bolt, kb: 2, multi: 1, sub: 1, sfx: 'magicHit' }); a = q; } }
    if (st.type && this.hits % 12 === 0) { const x = e.x, z = e.z, y = this.level.height(x, z); g.run_((function* () { const m = g.mesh(['type_g', 'type_n', 'type_m'][ri(0, 2)]); let h = 9; while (h > 0) { h -= g.dt * 34; m.position.set(x, y + Math.max(0, h), z); m.scale.setScalar(0.9); m.rotation.y = h * 0.4; yield; } g.combat.shock(x, y, z, 3.2); g.sfx('slam', { x, z }); g.e.addShake(0.4); for (const q of g.combat.arc({ team: 'hero', x, z, y: y + 0.5, yaw: 0 }, { range: 3.2, up: 4, through: 1 })) g.combat.hit(src, q, { m: st.type, kb: 7, heavy: 1, sub: 1, kx: q.x - x, kz: q.z - z }); yield 0.35; g.unmesh(m); })()); }
  }
  spark(a, b) { const g = this.g, n = 9, x0 = a.x, z0 = a.z, y0 = a.dy + a.h * 0.6, x1 = b.x, z1 = b.z, y1 = b.dy + b.h * 0.6; for (let i = 0; i <= n; i++) { const k = i / n, j = Math.sin(k * Math.PI) * 0.7; g.parts.add({ x: x0 + (x1 - x0) * k + (R() - 0.5) * j, y: y0 + (y1 - y0) * k + (R() - 0.5) * j, z: z0 + (z1 - z0) * k + (R() - 0.5) * j, life: 0.2 + R() * 0.1, size: 0.75, size1: 0.1, f: F.spark6, color: i % 2 ? 0xfff6b0 : 0x9fd8ff, add: 1 }); } g.light(x1, y1 + 1, z1, 7, 0xbfe0ff, 0.18); g.sfx('zap', b, 0.6); }
  powers(dt) { const g = this.g, h = g.hero, st = this.st(); if (!st.orbit || h.state === 'dead') return; this.orb += dt * 3.4; for (const [e, q] of this.orbHit) { if (e.dead || q - dt <= 0) this.orbHit.delete(e); else this.orbHit.set(e, q - dt); } for (let i = 0; i < st.orbit; i++) { const a = this.orb + (i / st.orbit) * TAU, x = h.x + Math.cos(a) * 2.3, z = h.z + Math.sin(a) * 2.3; for (const e of g.enemies) if (!e.dead && !e.untouchable && !this.orbHit.has(e) && Math.hypot(e.x - x, e.z - z) < e.r + 0.55 && Math.abs(e.y - h.y) < 2.8) { this.orbHit.set(e, 0.5); g.combat.hit(h, e, { m: 0.42, kb: 3, multi: 1, sub: 1, sfx: 'cut' }); } } }
  notes() { const g = this.g, h = g.hero, n = h.state === 'dead' ? 0 : this.st().orbit || 0; for (let i = 0; i < n; i++) { const a = this.orb + (i / n) * TAU, x = h.x + Math.cos(a) * 2.3, z = h.z + Math.sin(a) * 2.3; g.parts.put(x, h.dy + 1 + Math.sin(a * 2) * 0.12, z, 0.95, F.page, 0xfff6dc, 1, a * 1.5); g.parts.put(x, h.dy + 1, z, 1.3, F.dot, 0xffe08a, 0.4, 0, 1); } }
  // A paw in the bag: some of whatever there is most of, or a few coins.
  robbed(e) {
    const g = this.g, sv = this.sv, l = Object.keys(sv.res).filter((k) => sv.res[k] > 3 && !/star|crystal|core/.test(k)).sort((a, b) => sv.res[b] - sv.res[a]), id = l[ri(0, Math.min(2, l.length - 1))], h = g.hero; let q; if (id) { q = { id, n: Math.min(12, Math.max(2, Math.round(sv.res[id] * 0.25))) }; if ((sv.res[id] -= q.n) <= 0) delete sv.res[id]; g.ui.last.res = null; } else { q = { gold: Math.min(S_GOLD, Math.ceil(g.S.gold * 0.2)) }; if (!q.gold) return { gold: 0 }; g.S.gold -= q.gold; }
    const T = q.id ? thingOf(q.id).n : ['금화', 'coins'], n = q.n || q.gold; g.over.pop('-' + n, h.x, h.y + h.h + 0.4, h.z, { color: 0xffb36a, size: 24, split: false }); g.toast([`도둑 너구리가 ${T[0]} ${n}개를 훔쳤습니다! 잡으면 돌려받습니다.`, `A raccoon dog stole ${n} ${T[1]}! Catch it to get it back.`], 'bag'); return q;
  }
  gotAway(e) { if (e.sack.id || e.sack.gold) this.g.toast(['도둑 너구리가 사라졌습니다.', 'The thief got away.'], 'bag'); }
  onKill(e) {
    if (e.sack) { const q = e.sack, g = this.g; if (q.id) this.pop(q.id, q.n + 2 + Math.round(q.n * 0.5), e.x, e.gy, e.z); g.coins(e.x, e.dy + 1, e.z, Math.round((q.gold || 0) * 1.5) + 15 + 5 * this.sv.day); g.track('thief'); }
    if (this.note?.('foe', e.type)) this.g.ui.record?.(e.type, e.d.name); const g = this.g, S = this.S, h = g.hero, st = this.st(); this.sv.kills++; const T = this.sv.tally; if (T && e.raid && !e.chief && !e.burnt) T.k++; if (st.mend) g.heal(h, st.hp * st.mend, true); if (e.noLoot && !e.chief) return; const gain = 1 + (e.elite ? 2 : 0); for (const [id, p, a, b] of LOOT[e.type] || []) if (R() < p * (e.elite ? 2 : 1)) this.pop(id, ri(a, b) * gain, e.x, e.gy, e.z, g.friends().sort((p, q) => p.distTo(e) - q.distTo(e))[0]);
    if (e.elite && !e.noOffer) this.offer(2, { luck: 0.8 }, 1.1); if (!e.chief) return; this.sv.chiefDay = this.sv.day; g.boss = null; g.ui.boss(null); g.slow(0.2, 1.4); g.flash(0.6); g.audio?.music(this.song(), 2); const lv = e.level; for (let i = 0; i < 2; i++) g.drop(e.x, e.z, { item: rollItem(lv + 1, { r: i ? 2 : R() < 0.35 ? 3 : 2, cls: g.classes() }) }); g.drop(e.x, e.z, { gem: 4 + S.sv.vol * 2 }); g.coins(e.x, e.dy + 1, e.z, 60 + 25 * this.sv.day); this.g.relic(e.type, e.x, e.z, lv + 1); S.st.chiefs = (S.st.chiefs || 0) + 1; g.toast([`${josa(e.title[0], '을', '를')} 쓰러뜨렸습니다!`, `${e.title[1]} has fallen!`], 'crown'); this.offer(3, { luck: 2, least: 1 }, 2.2); g.found?.('chief', e.type);
  }

  /* ---------- falling and waking ---------- */
  *fallen() {
    const g = this.g, sv = this.sv, h = g.hero; this.stopPlan?.(true); this.S.st.deaths++; sv.lives--; g.audio?.music(null, 1.5); yield 1.1; const keep = this.rule.keep, lost = {}; if (keep < 1 && sv.lives > 0) { let n = 0; for (const id in sv.res) { const q = Math.floor(sv.res[id] * (1 - keep)); if (q > 0) { lost[id] = q; sv.res[id] -= q; n += q; } } const s = this.level.dryAt(h.x, h.z, 0.4) ? h : g.safe; if (n) sv.pack = { x: +s.x.toFixed(1), z: +s.z.toFixed(1), res: lost }; } g.ui.fallen(sv.lives, lost); yield () => false;
  }
  // Where one gets up again: the teleport point first, then the last bookmark, then the first page.
  home() { const w = this.sv.warp; if (w) return { x: w.x, z: w.z + 1.2, warp: 1 }; const m = this.S.mark && this.marks().find((q) => q.id === this.S.mark); if (m) return m; const s = this.W.start; return { x: s.x * 2, z: s.z * 2 + 2 }; }
  // Bookmarks that can be travelled to: those of the island that were found, and those that were built.
  marks() { const l = []; for (const b of this.sv.builds) if (b.k === 'mark') l.push({ id: `isle/b${b.x},${b.z}`, x: b.x, z: b.z + 2, own: 1, n: ['내 책갈피', 'My bookmark'] }); for (const p of this.W.pois) { const id = `isle/${p.id}`; if (this.S.marks.includes(id)) l.push({ id, x: (p.x + (p.mx || 0)) * 2, z: (p.z + (p.mz || 0)) * 2 + 2, p, n: PLACE_N[p.t] || ['책갈피', 'Bookmark'] }); } return l; }
  async warp(x, z, { name, heal, who } = {}) {
    const g = this.g, ui = g.ui, S = this.S; if (g.turning) return; g.turning = true; g.lock++; input.clear(); ui.popAll(); await ui.cover(true, name); g.paused = true; for (const e of g.enemies) if (!e.gone) { e.remove(); e.dead = true; } g.enemies.length = 0; this.wild.clear(); this.mobs.clear(); if (this.chief) { this.chief = null; g.boss = null; ui.boss(null); } this.resets?.(); this.autoOff(); this.postNow(); this.saved = null; if (who) { S.hero = who; g.hero = g.heroes[who]; } g.combat.clear(); g.tokens = 0; for (const q of this.fly) { this.take(q.id, q.n, q.food, true); g.unmesh(q.m); } this.fly = []; g.e.flatten(); await this.fill(x, z); const L = this.level, s = L.dryAt(x, z, 0.5) ? { x, z } : L.landSpot(x, z, 8) || { x, z }, P = this.sv.pack, C = P && L.chunkAt(P.x, P.z); if (C && !g.things.some((q) => q.key === 'pack')) this.bundle(C.key); for (const id in g.heroes) { const a = g.heroes[id]; Object.assign(a, { x: s.x, z: s.z, vx: 0, vz: 0, kx: 0, kz: 0, pt: 0 }); L.settle(a); a.end(); a.clip = null; } g.safe = { x: s.x, z: s.z }; g.runner.clear(); if (heal) { for (const id in S.heroes) S.heroes[id].hp = Math.max(S.heroes[id].hp, g.calc(id).hp * heal); this.sv.hunger = Math.max(this.sv.hunger, 45); } for (const id of S.party) if (S.heroes[id].hp > 0 && g.heroes[id]?.state === 'dead') g.heroes[id].revive(); this.allies(true); this.fx_ = undefined; this.bio = undefined; g.snap = true; g.lock = 0; g.turning = false; g.paused = false; g.camAt = null; this.warm = !this.night; ui.last = {}; L.updateFlow(s.x, s.z); L.sky(0, true); g.frame(0.016); g.frame(0.016); g.audio?.music(this.song()); g.save(); g.e.unfold(s.x, s.z); g.sfx('popbook'); await ui.cover(false);
  }

  /* ---------- what to do next ---------- */
  track(k, n, d) { if (k === 'slam') this.sv.nslam = (this.sv.nslam || 0) + 1; else if (k === 'brick') this.sv.nbrick = (this.sv.nbrick || 0) + n; this.noted?.(k, n, d); }
  goals(dt) { this.nT -= dt; if (this.nT > 0) return; this.nT = 0.5; const g = this.g; if (!this.sv.warp && (this.sv.day > 1 || Math.hypot(g.hero.x - this.W.start.x * 2, g.hero.z - this.W.start.z * 2) > 80)) g.hint('warp'); const G = GOALS[this.sv.goal]; if (!G) return; const [a, b] = G.v(this); if (a >= b) { this.sv.goal++; g.sfx('questDone'); if (G.gold) g.addGold(G.gold); g.gainXp(G.xp || 12); g.toast([`목표 달성: ${G.n[0]}`, `Done: ${G.n[1]}`], 'check'); const nx = GOALS[this.sv.goal]; if (nx?.hint) g.hint(nx.hint); g.ui.last.trk = null; } }
  find(ok, reach = 46) { const h = this.g.hero; let b = null, bd = 1e9; for (const n of this.level.nodesNear(h.x, h.z, reach)) { const N = NODES[n.name]; if (!N || n.id === undefined || !ok(N, n)) continue; const d = (n.x - h.x) ** 2 + (n.z - h.z) ** 2; if (d < bd) { bd = d; b = n; } } return b; }
  poi(ok) { const h = this.g.hero; let b = null, bd = 1e9; for (const p of this.W.pois) { if (!ok(p)) continue; const d = (p.x * 2 - h.x) ** 2 + (p.z * 2 - h.z) ** 2; if (d < bd) { bd = d; b = p; } } return b && { x: b.x * 2, z: b.z * 2, p: b }; }
  stub() { // the goals of this run, in the shape the interface asks for
    const I = this, G = () => GOALS[I.sv.goal]; let at = 0, last; return { set need(v) { I.real.need = v; }, track: (k, n, d) => { I.track(k, n, d); I.real.track(k); }, check: () => I.real.check(), achs: () => I.real.achs(),
      tracked() { const q = G(), T = I.sv.tally; if (I.night && T) { const c = I.chief && !I.chief.dead; return { key: 'night' + I.sv.day + ':' + T.k + '/' + T.n + c, name: [`${I.sv.day}일째 밤`, `Night ${I.sv.day}`], main: true, text: c ? t(['우두머리를 쓰러뜨리세요', 'Bring down the chief']) : t([`물리친 적 ${T.k} / ${T.n}`, `Foes beaten ${T.k} / ${T.n}`]) }; } if (!q) return null; const [a, b] = q.v(I); return { key: q.id + a, name: q.n, main: true, text: q.x ? `${t(q.x)}${b > 1 ? ` (${Math.min(a, b)}/${b})` : ''}` : `${Math.min(a, b)} / ${b}` }; },
      target() { const now = performance.now(); if (now - at > 700) { at = now; last = I.pin || G()?.at?.(I) || undefined; } return last; } };
  }
}
const S_GOLD = 60;
export const BIO = [[['너른 들판', 'The Open Meadows'], ['바람이 책장을 넘기는 곳', 'Where the wind turns the pages']], [['잉크 그늘 숲', 'The Inkshade Forest'], ['해가 들지 않아 짐승이 모이는 숲', 'Where the sun hardly reaches and the beasts gather']], [['묵은 책장 묘지', 'Graveyard of Old Pages'], ['잊힌 이야기가 묻힌 땅', 'Where forgotten stories lie']], [['하얀 여백', 'The White Margin'], ['아무도 쓰지 않은 산', 'Mountains no one has written on']], [['그을린 페이지', 'The Scorched Pages'], ['가장자리가 타들어 간 땅', 'Land burnt at the edges']], [['활자의 폐허', 'Ruins of Type'], ['왕의 활자가 무너져 쌓인 곳', "Where the King's type lies in heaps"]]];
export const PLACE_N = { start: ['첫 장', 'First Page'], village: ['마을', 'Village'], mark: ['책갈피', 'Bookmark'], cannon: ['대포', 'Cannon'] };
