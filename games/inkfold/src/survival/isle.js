// One run of the survival adventure: the clock, what is gathered and eaten, who roams the island and who comes at night.
import { World } from './world.js';
import { WindowMap, StreamLevel } from './stream.js';
import { CU } from './mesh.js';
import { RES, FOOD, BUFFS, NODES, KIND, WORK, WILD, RAID, CHIEFS, LOOT, DAY, RULES, BUILD, ILV } from './data.js';
import { VERSES, VR, rollVerses, MORE } from './verses.js';
import { GOALS, OLD, goalAt } from './goals.js';
import { val } from './meta.js';
import { newState } from '../rpg/state.js';
import { rollItem } from '../data/items.js';
import { HEROES } from '../data/heroes.js';
import { ENEMIES } from '../data/enemies.js';
import { THEMES } from '../data/themes.js';
import { makeThing } from '../world/things.js';
import { meta } from '../gfx/models.js';
import { D, F } from '../gfx/fx.js';
import { foldAt } from '../gfx/uniforms.js';
import { t, josa } from '../core/i18n.js';
import { ROLE } from './folk.js';
import { Ally } from './ally.js';
import { input } from '../core/input.js';
import { TAU, clamp, hashStr, rng, smooth, weighted, wrapA } from '../core/math.js';

const R = Math.random, ri = (a, b) => a + Math.floor(R() * (b - a + 1)), pause = () => new Promise((r) => setTimeout(r, 0));
const CHIP = { tree: [0xc79561, 0xd8ab76, 0x8a5a3a], rock: [0xb9b3c4, 0x8b8696, 0xdad5e2], ore: [0xb9b3c4, 0x77717f, 0xffe0a0], type: [0x5a5670, 0x8a86a0, 0xf5c244], bush: [0x8fae48, 0xb8c878, 0x6f9440] };
const QUIET = { start: 12, village: 8, mark: 7, spring: 5, trader: 6, shrine: 4, statue: 4 }; // tiles round a place where nothing wild lives
export const ORES = ['copper', 'coal', 'iron', 'silver', 'ink', 'crystal', 'star'];

export function newRun(slot, { diff = 1, hero = 'rian', seed, meta: M } = {}) {
  const S = newState(slot, diff); S.hero = hero; S.party = [hero]; S.flags.fold = 1; S.gold = M?.gold || 0; S.pot = S.potMax = 0; S.map = 'isle'; S.last = { map: 'isle', at: 'start' };
  S.sv = { v: 1, gen: 2, seed: seed || 1 + ((R() * 2 ** 31) | 0), vol: 1, day: 1, t: 8, res: { ...(M?.res || {}) }, food: { ...(M?.food || {}) }, got: {}, made: {}, tool: { axe: M?.tool || 0, pick: M?.tool || 0 }, cut: {}, open: {}, builds: [], hunger: 85, verses: { ...(M?.verses || {}) }, nv: 0, dead: {}, guard: {}, lives: RULES[diff].lives + (M?.lives || 0), goal: 0, buffs: [], fog: '', at: null, kills: 0, pack: null }; return S;
}

const LADDER = [0, 2, 4, 7, 9, 12, 14, 16, 19, 21]; // things picked up in a row climb a pentatonic scale
export class Isle {
  constructor(g, S) {
    this.g = g; this.S = S; this.sv = S.sv; this.fly = []; this.fall = []; this.wild = new Map(); this.mobs = new Set(); this.plan = null; this.tgt = null; this.tT = 0; this.wT = 1; this.nT = 0; this.sT = 45; this.waves = []; this.chief = null; this.eatT = 0; this.heal = 0; this.healT = 0; this.hits = 0; this.orb = 0; this.orbHit = new Map(); this.near = new Set(); this.built = new Map(); this.warm = false; this.fxT = 0; this.pages = []; this.planes = []; this.auto = null; const G = this.sv.gid || OLD[this.sv.goal]; if (this.sv.goal || G !== 'wood') this.sv.goal = G ? goalAt(G) : GOALS.length;
    this.fog = new Uint8Array(48 * 48); if (this.sv.fog) for (let i = 0; i < this.fog.length; i++) this.fog[i] = (parseInt(this.sv.fog[i >> 2] || '0', 16) >> (i & 3)) & 1; this.real = g.quests; this.quests = this.stub(); g.isle = this; g.quests = this.quests; g.boon = (s) => this.boon(s);
  }
  get rule() { return RULES[this.S.diff ?? 1]; }
  get night() { return this.sv.t >= DAY.night && this.sv.t < DAY.dawn; }
  get bossNight() { return this.sv.day % this.rule.boss === 0; }
  get tough() { return (this.sv.vol - 1) * 14; }

  /* ---------- arriving and leaving ---------- */
  // Makes the world and the ground round the hero while a cover hides it. on(share).
  async load(on) {
    const g = this.g, sv = this.sv, W = (this.W = new World(sv.seed, { vol: sv.vol, gen: sv.gen || 1 })); let t0 = performance.now(); for (const p of W.make()) if (performance.now() - t0 > 10) { on?.((p || 0) * 0.45); await pause(); t0 = performance.now(); }
    this.keep = true; g.clearMap(); this.keep = false; const m = (this.map = new WindowMap(W)), L = (this.level = new StreamLevel(m, THEMES.meadow, g.e)); L.game = g; L.prep = (M, c) => this.prep(M, c); L.onChunk = (c, up) => this.chunk(c, up); g.level = L; g.map = m; const at = sv.at || [W.start.x * 2, W.start.z * 2 + 3.4]; await this.fill(at[0], at[1], (v) => on?.(0.45 + v * 0.55)); this.light(true); const s = L.dryAt(at[0], at[1], 0.5) ? { x: at[0], z: at[1] } : L.unfoldSpot(at[0], at[1], 8) || { x: at[0], z: at[1] }; return s;
  }
  async fill(x, z, on) { let t0 = performance.now(); for (const p of this.level.fill(x, z)) if (performance.now() - t0 > 10) { on?.(p); await pause(); t0 = performance.now(); } }
  // The run steps aside for the story or the title.
  leave() { const g = this.g; this.stopPlan?.(true); this.autoOff(); this.postNow(); g.isle = null; g.boon = null; g.quests = this.real; g.mates = []; for (const id in g.heroes) g.heroes[id].ctl = input; for (const q of this.fly) this.take(q.id, q.n, q.food, true); this.fly = []; this.wild.clear(); this.mobs.clear(); this.built.clear(); g.ui.isle?.(false); }
  stamp() { const sv = this.sv, g = this.g; sv.gid = GOALS[sv.goal]?.id || 'none'; if (g.safe) sv.at = [+g.safe.x.toFixed(1), +g.safe.z.toFixed(1)]; let s = ''; for (let i = 0; i < this.fog.length; i += 4) s += (this.fog[i] | (this.fog[i + 1] << 1) | (this.fog[i + 2] << 2) | (this.fog[i + 3] << 3)).toString(16); sv.fog = s; }
  // Felled trees stay felled until their day comes.
  prep(M, c) { const k = c.cx + ',' + c.cz, q = this.sv.cut[k]; if (!q) return; let n = 0; for (const id in q) if (q[id] <= this.sv.day) delete q[id]; else n++; if (!n) { delete this.sv.cut[k]; return; } let o = 0; for (const p of M.props) if (!((p.id ?? p.pid) in q)) M.props[o++] = p; M.props.length = o; }
  chunk(c, up) {
    const g = this.g; if (up) { for (const o of c.ents) { if (o.type === 'enemy') continue; const th = makeThing(g, { ...o, ...(o.role ? ROLE[o.role] : null), key: o.key ?? `v${this.sv.vol}:${o.poi?.id ?? c.key}:${o.id}` }); if (!th || th.gone) continue; th.ck = c.key; (th.npc ? g.npcs : g.things).push(th); } for (const b of this.sv.builds) if (Math.floor(b.x / CU) === c.cx && Math.floor(b.z / CU) === c.cz) this.raise(b, c.key); const p = this.sv.pack; if (p && Math.floor(p.x / CU) === c.cx && Math.floor(p.z / CU) === c.cz) this.bundle(c.key); return; }
    for (const l of [g.things, g.npcs]) for (const q of l) if (q.ck === c.key && !q.gone) q.remove(); for (const [k, w] of this.wild) if (w.ck === c.key && w.list.every((e) => e.dead || e.gone || !e.aggro)) { for (const e of w.list) if (!e.dead && !e.gone) { e.remove(); e.dead = true; } this.wild.delete(k); }
  }
  raise(b, ck) { const g = this.g, th = makeThing(g, { type: 'built', b, x: b.x, z: b.z, r: b.r, ck, key: 'b' + b.x + ',' + b.z }); if (th) { g.things.push(th); this.built.set(b, th); } return th; }
  bundle(ck) { const p = this.sv.pack; this.g.things.push(makeThing(this.g, { type: 'pack', x: p.x, z: p.z, ck, key: 'pack' })); }

  /* ---------- companions ---------- */
  // Everyone freed walks along. place: put them beside the player, after a journey.
  allies(place) { const g = this.g, L = g.hero; g.mates = []; if (!L) return; for (const id in g.heroes) { const h = g.heroes[id], j = this.job(id); if (h === L) { h.ctl = this.auto && h.ctl instanceof Ally ? h.ctl : input; h.visible = h.m.visible = true; continue; } if (!(h.ctl instanceof Ally)) h.ctl = new Ally(this, h); if (place && j) j.away = true; h.visible = this.S.party.includes(id) && !j?.away; if (!h.visible) { h.m.visible = false; continue; } h.m.visible = true; g.mates.push(h); if (place) h.ctl.rejoin(true); } g.ui.party?.(); }
  // The player takes over another of the party. The one left behind carries on alone.
  handOver(o, h) { const g = this.g, far = h.distTo(o), down = o.state === 'dead'; this.stopPlan?.(true); this.autoOff(); if (!down) { o.act?.stop(); o.end(); o.clip = null; } h.act?.stop(); h.end(); Object.assign(h, { foldT: 9, clip: null, inv: 0.45, pt: 0 }); this.allies(); if (down) o.ctl.down(); if (far > 15) g.snap = true; if (this.level.dryAt(h.x, h.z, 0.4)) { g.safe.x = h.x; g.safe.z = h.z; } }
  // Those who walk with the player, not the ones at work nearby.
  get squad() { return this.g.mates.filter((m) => !m.ctl.order); }
  bark(ev, p) { const l = this.g.mates.filter((m) => m.state !== 'dead'); if (l.length) l[ri(0, l.length - 1)].ctl.say(ev, p); }
  // Work of the same kind, near where the player is busy. taken: what others already do.
  share(h, W, taken) { const L = this.g.hero, flat = this.g.flat; let b = null, bs = 1e9; for (const n of this.level.nodesNear(L.x, L.z, 9)) { const N = NODES[n.name]; if (!N || n.id === undefined || n.off || N.kind !== W.kind || taken.includes(n) || (N.need || 0) > (this.sv.tool[N.tool] || 0) || (N.dim && (N.dim === '2D') !== flat) || (!flat && Math.abs(n.y - L.gy) > 1.1)) continue; const s = Math.hypot(n.x - h.x, n.z - h.z) + (n === W.n ? 4 : 0); if (s < bs) { bs = s; b = n; } } return b; }
  *lend(h, n) { const w = { held: '' }; try { while (!n.off && h.ctl.job === n) { h.cancel = false; yield* this.stroke(h, n, NODES[n.name], w); yield 0.1 + R() * 0.25; } } finally { if (w.held && h.state !== 'dead') h.wear(); } }

  /* ---------- numbers ---------- */
  boon(s) { const v = this.sv.verses; for (const k in v) VERSES[k]?.f(s, v[k]); for (const [k] of this.sv.buffs) BUFFS[k]?.f(s); if (s.pals && this.S.party.length < 2) s.atk *= 1 + s.pals * 0.27; if (this.sv.hunger <= 0) s.spd -= 0.12; this.extra?.(s); }
  st() { return this.g.stats(this.g.hero.id); }
  // Extra force of a blow that depends on the moment.
  force(st, src) { const q = this.S.heroes[src.id]; return st.last && q ? 1 + st.last * (1 - clamp(q.hp / st.hp)) : 1; }
  wildLv(x, z) { return Math.max(1, Math.round(this.W.zone(x / 2, z / 2) + (this.sv.day - 1) * 0.4 + this.tough)); }
  raidLv() { const h = this.g.hero; return Math.max(1, Math.round(0.4 + 1.45 * this.sv.day + this.tough + this.wildLv(h.x, h.z) * 0.12)); }
  // How hard raiders hit: the first night is gentle, by the third they mean it.
  get bite() { const d = this.sv.day + (this.sv.vol - 1) * 6; return Math.min(2.2, 1.75 + 0.15 * d) + 0.03 * Math.max(0, d - 4); }
  // How many more raiders dare to strike at once.
  get fury() { const d = this.sv.day + (this.sv.vol - 1) * 6; return this.night ? 1 + (d > 1 ? 1 : 0) + (d > 4 ? 1 : 0) + (d > 9 ? 1 : 0) : 0; }
  has(id, n = 1) { return ((id in FOOD ? this.sv.food[id] : this.sv.res[id]) || 0) >= n; }
  amount(id) { return (id in FOOD ? this.sv.food[id] : this.sv.res[id]) || 0; }
  cost(r) { const k = r.grow ? r.grow ** (this.sv.made[r.id] || 0) : 1, o = {}; for (const id in r.c) o[id] = Math.ceil(r.c[id] * k); return o; }
  can(c) { for (const id in c) if (!this.has(id, c[id])) return false; return true; }
  pay(c) { for (const id in c) { const b = id in FOOD ? this.sv.food : this.sv.res; b[id] = (b[id] || 0) - c[id]; if (b[id] <= 0) delete b[id]; } this.g.ui.last.res = null; }
  count(k) { let n = 0; for (const b of this.sv.builds) if (b.k === k) n++; return n; }

  /* ---------- the clock ---------- */
  step(dt, rdt) {
    const g = this.g, h = g.hero; if (!this.warm) { this.warm = true; if (this.night) this.plot(true); } if (!g.lock) { this.clock(dt); this.body(dt); this.jobs(dt); } this.wT -= dt; if (this.wT <= 0) { this.wT = 0.4; this.roam(); this.look(); } this.tT -= rdt; if (this.tT <= 0) { this.tT = 0.1; this.eye(); } this.raid(dt); this.bash(dt); this.powers(dt); this.goals(dt); this.sT -= rdt; if (this.sT <= 0 && !g.inCombat && !g.lock) { this.sT = 60; g.save(); } if (h.state === 'dead') this.stopPlan?.(true);
  }
  light(now) { const v = this.sv.t, d = this.level.day; d.t = v < DAY.dusk ? 0.12 + 0.42 * (v / DAY.dusk) : 0.54 + 0.06 * clamp((v - DAY.dusk) / 23); d.n = v < DAY.dusk ? 0 : smooth(DAY.dusk, DAY.night + 8, v) * (1 - smooth(DAY.dawn - 6, DAY.len, v)); if (v > DAY.dawn - 6) d.t = 0.12; d.d = Math.max(0, 1 - Math.abs(v - DAY.dusk - 6) / 26, 1 - Math.abs(v - DAY.dawn) / 14, v < 16 ? 1 - v / 16 : 0); if (now) this.level.sky(0, true); }
  clock(dt) {
    const sv = this.sv, o = sv.t, pass = (q) => o < q && sv.t >= q; sv.t += dt; if (pass(DAY.dusk)) this.dusk(); if (pass(DAY.night)) this.plot(); if (pass(DAY.dawn)) this.dawn(); if (sv.t >= DAY.len) { sv.t -= DAY.len; sv.day++; this.morning(); } this.light();
  }
  dusk() { const g = this.g; g.sfx('horn'); this.bark('dusk'); g.ui.omen?.(this.bossNight ? 'boss' : 'dusk'); g.save(); }
  morning() { const g = this.g; g.ui.omen?.('day'); g.st_ = 0; this.S.st.days = Math.max(this.S.st.days || 0, this.sv.day); this.g.ui.last.trk = null; g.save(); }
  // What comes tonight. late: the run was loaded in the middle of a night.
  plot(late) {
    const sv = this.sv, day = sv.day, left = DAY.dawn - sv.t, D = day + (sv.vol - 1) * 4, B = (5 + 6 * Math.min(4, D) + 4.5 * Math.max(0, D - 4)) * this.rule.foe * (1 + 0.25 * this.g.mates.length), big = this.bossNight && sv.chiefDay !== day, at = day < 3 ? [2, 31, 60] : [2, 24, 45, 65], w4 = day < 3 ? [0.3, 0.33, 0.37] : [0.22, 0.24, 0.26, 0.28]; this.waves = at.map((q, i) => ({ t: q - (late ? sv.t - DAY.night : 0), b: B * w4[i] * (big ? 0.62 : 1) })).filter((w) => w.t > -4 && w.t < left - 6); if (big && !this.chief) this.waves.unshift({ t: late ? 3 : 6, chief: true }); this.g.ui.omen?.(big ? 'chief' : 'night'); if (big) this.g.sfx('war'); this.g.audio?.music(this.song(), 2); this.duskJobs();
  }
  dawn() {
    const g = this.g, sv = this.sv; this.waves = []; g.sfx('bell'); for (const e of this.mobs) { if (e.dead || e.gone || e === this.chief) continue; e.burnt = true; for (let i = 0; i < 9; i++) g.parts.add({ x: e.x + (R() - 0.5) * e.r * 2, y: e.dy + R() * e.h, z: e.z, vy: 2 + R() * 2, life: 0.6 + R() * 0.4, size: 0.8, size1: 0.1, f: F.flame, color: 0xffb04a, add: 1 }); e.noLoot = true; e.hp = 0; e.die({}); } this.mobs.clear(); if (this.chief && !this.chief.dead) this.mobs.add(this.chief);
    const gold = Math.round((14 + 7 * sv.day + this.tough * 3) * (this.bossNight ? 2 : 1)); g.addGold(gold); g.gainXp(14 + 12 * sv.day * (1 + this.tough * 0.1)); g.audio?.music(this.song(), 3); g.toast([`${sv.day}일째 밤을 버텼습니다! 금화 +${gold}`, `You made it through night ${sv.day}! Gold +${gold}`], 'crown'); this.S.st.nights = (this.S.st.nights || 0) + 1; this.mend?.(); for (const m of g.mates) if (m.state === 'dead') { if (!m.ctl.order) m.ctl.rejoin(true); m.ctl.wake(0.5); } this.dawnJobs(); this.bark('dawn'); g.found?.('dawn', sv.day); this.offer(3, { luck: 0.1 * sv.day ** 0.5 }, 1.6);
  }
  // The hush of the place: waves at the shore, crickets after dark.
  air() { const h = this.g.hero, W = this.W; if (!h) return 'field'; const x = h.x / 2, z = h.z / 2; if (W.at(W.D, x, z) < 7) return 'sea'; return this.night ? 'night' : ['field', 'wood', 'night', 'wind', 'castle', 'castle'][W.biome(x, z)]; }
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
    const g = this.g, h = g.hero, sv = this.sv, k = id || this.meal(); if (h.state === 'dead' || (g.locked && !id)) return false; if (!k || !this.has(k)) { g.sfx('deny'); g.toast(['먹을 것이 없습니다. 열매를 따거나 고기를 구우세요.', 'Nothing to eat. Pick berries or roast some meat.'], 'tea'); return false; } if (this.eatT > 0) return false; const q = FOOD[k], st = this.st(), H = this.S.heroes[h.id]; if (sv.hunger > 97 && H.hp >= st.hp && !q.b) { g.sfx('deny'); g.toast(['배가 부릅니다.', 'You are full.'], 'tea'); return false; }
    this.eatT = 1.4; this.pay({ [k]: 1 }); const c = 1 + (st.cook || 0); sv.hunger = Math.min(100, sv.hunger + q.f * c); this.heal = q.h * c; this.healT = 1.6; for (const m of g.mates) if (m.state !== 'dead') g.heal(m, g.stats(m.id).hp * q.h * c * 0.7, true); g.over.pop('+' + Math.round(st.hp * q.h * c), h.x, h.y + h.h, h.z, { color: 0x8fe07a, size: 22 }); if (q.ink) g.ink = Math.min(g.inkMax, g.ink + q.ink); if (q.b) { const [id_, s] = q.b, o = sv.buffs.find((b) => b[0] === id_); if (o) o[1] = Math.max(o[1], s * c); else sv.buffs.push([id_, s * c]); g.toast([`${q.n[0]}: ${BUFFS[id_].n[0]}`, `${q.n[1]}: ${BUFFS[id_].n[1]}`], BUFFS[id_].ic); g.ui.last.buff = null; } g.dirty(); g.sfx('eat'); g.run_((function* () { yield 0.3; g.sfx('potion', null, 0.8); })()); g.track('eat', 1, k); g.parts.burst(12, { life: 0.8, size: 0.4, size1: 0.1, f: F.heart, color: 0x8fe07a, add: 0.6 }, (p) => { p.x = h.x + (R() - 0.5) * 1.3; p.z = h.z + (R() - 0.5); p.y = h.dy + 0.6 + R(); p.vy = 1.5 + R() * 1.6; }); return true;
  }

  /* ---------- gathering ---------- */
  // The best thing to work on within arm's reach.
  aim(h, far = 0) {
    const flat = this.g.flat, go = input.x || input.z, dir = go ? Math.atan2(input.x, input.z) : h.yaw; let b = null, bs = 1e9; for (const n of this.level.nodesNear(h.x, h.z, 4.2)) { const N = NODES[n.name]; if (!N || n.id === undefined) continue; if (!flat && Math.abs(n.y - h.gy) > 1.1) continue; const dx = n.x - h.x, dz = n.z - h.z, d = Math.hypot(dx, dz) - (n.col ? n.col.r ?? Math.min(n.col.hx, n.col.hz) : 0.2); if (d > (N.kind === 'bush' ? 1.5 : 1.7) + far) continue; const s = d + Math.abs(wrapA(Math.atan2(dx, dz) - dir)) * (go ? 1.2 : 0.7) + (N.kind === 'bush' ? 0.5 : 0) + (N.dim && (N.dim === '2D') !== flat ? 3 : 0) + ((N.need || 0) > (this.sv.tool[N.tool] || 0) ? 2 : 0); if (s < bs) { bs = s; b = n; } } return b;
  }
  foeNear(h) { for (const e of this.g.enemies) { if (e.dead || e.untouchable || e.asleep) continue; const d = h.distTo(e) - e.r; if (d < 2.6 || (e.aggro && d < (h.def.ranged ? 11 : 5.4))) return true; } return false; }
  // Ten times a second: what the attack button would do now.
  eye() { const g = this.g, h = g.hero; this.st0 = this.st(); if (this.plan) { this.tgt = null; g.ui.verb?.('hammer'); return; } this.tgt = g.locked || h.state === 'dead' || this.foeNear(h) ? null : this.aim(h, 0.25); const N = this.tgt && NODES[this.tgt.name]; g.ui.verb?.(!N ? null : N.kind === 'bush' ? 'hand' : N.tool === 'axe' ? 'axe' : 'pick'); this.cosy = false; this.near.clear(); let glow = 0; for (const [b, th] of this.built) { const d = Math.hypot(b.x - h.x, b.z - h.z); if (d < 10) this.near.add(b.k); if (b.k === 'fire' && d < 6 && !th.gone) this.cosy = true; if (d < 11 && !th.gone && /fire|furnace|pot/.test(b.k)) glow = Math.max(glow, (b.k === 'fire' ? 1 : 0.6) * (1 - d / 11)); } for (const o of g.things) if (o.fx === 'fire') { const d = Math.hypot(o.x - h.x, o.z - h.z); if (d < 11) glow = Math.max(glow, 1 - d / 11); } this.glow = Math.round(glow * 10) / 10; for (const q of g.things) if (q.station && Math.hypot(q.x - h.x, q.z - h.z) < 10) for (const s of q.station) this.near.add(s); }
  // Called when the hero wants to strike: a script for him to follow, or null for a real attack.
  swing(h) { if (this.plan) { this.put(); return (function* () { yield 0.12; })(); } if (this.foeNear(h)) return null; for (const p of this.g.things) if (p.breakable && !p.gone && Math.hypot(p.x - h.x, p.z - h.z) < 2.4) return null; const n = this.aim(h); return n ? this.gather(h, n) : null; }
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
    const g = this.g, sv = this.sv, lv = sv.tool[N.tool] || 0, st = this.st(), L = this.level, y = n.y + Math.min(1.1, meta(n.name).max[1] * n.s * 0.5), dy = n.y * (1 - foldAt(n.x, n.z)) + (y - n.y), me = h === g.hero; if (n.off) return; if (me) this.work = { n, kind: N.kind, t: g.S.time, flat: g.flat };
    if (N.dim && (N.dim === '2D') !== g.flat) { g.sfx('clank', n); L.shake(n, 0.4); this.say(['2D로 접어야 캘 수 있습니다.', 'Fold to 2D to work this vein.']); return; } if ((N.need || 0) > lv) { g.sfx('clank', n); L.shake(n, 0.4); g.combat.spark(n.x, dy, n.z, 0xd8d8e8, 5); this.say([`${['돌', '구리', '철', '먹쇠', '별쇠'][N.need - 1]} 곡괭이가 필요합니다.`, `Needs a ${['stone', 'copper', 'iron', 'ink-steel', 'star'][N.need - 1]} pickaxe.`]); return; }
    if (!n.bag) { const l = (g.flat && N.flat) || N.y, big = n.s > 1.6 ? n.s * 1.7 : 1, k = (1 + Math.max(0, lv - 1) * 0.15) * big; n.bag = []; for (const [id, a, b] of l) { let q = Math.round(ri(a, b) * k); if (st.twice && R() < st.twice) q *= 2; for (let i = 0; i < q; i++) n.bag.splice(Math.floor(R() * (n.bag.length + 1)), 0, id); } n.all = n.bag.length; n.max = n.hp = N.hp * big; }
    n.hp -= WORK[lv] * (1 + (st.work || 0)) * (me && h.ctl === input ? 1 : 0.65 * (h.ctl.order ? this.talent(h.id, KIND[N.kind]) : 1)); L.shake(n, N.kind === 'bush' ? 0.6 : 1); const C = CHIP[N.kind], wood = N.tool === 'axe', dead = n.hp <= 0, hand = me && h.ctl === input; if (N.kind !== 'bush') { g.sfx(wood ? 'chop' : 'mine', n, me ? 1 : 0.55); if (hand) { g.stop(dead ? 0.05 : 0.018); g.haptic(dead ? 14 : 6); g.e.addKick(Math.sin(h.yaw), Math.cos(h.yaw), dead ? 0.12 : 0.05); } if (!wood) g.combat.spark(n.x - Math.sin(h.yaw) * 0.6, dy, n.z - Math.cos(h.yaw) * 0.6, 0xffe6a0, 4); }
    g.parts.burst(N.kind === 'bush' ? 9 : 8, { x: n.x - Math.sin(h.yaw) * 0.5, y: dy, z: n.z - Math.cos(h.yaw) * 0.5, life: 0.7, grav: N.kind === 'bush' ? 5 : 15, drag: 1 }, (q) => { const a = h.yaw + Math.PI + (R() - 0.5) * 2.4; q.vx = Math.sin(a) * (1.5 + R() * 3); q.vz = Math.cos(a) * (1.5 + R() * 3); q.vy = 2 + R() * 4; q.f = N.kind === 'bush' ? F.leaf : wood ? (R() < 0.5 ? F.scrap : F.scrapT) : F.cube; q.vr = (R() - 0.5) * 16; q.color = C[ri(0, 2)]; q.size = 0.13 + R() * 0.17; q.floor = n.y * (1 - foldAt(n.x, n.z)); }); if (N.kind === 'tree' && n.name !== 'log' && n.name !== 'stump') for (let i = 0; i < 4; i++) this.leaf(n);
    const keep = dead ? 0 : Math.ceil(n.all * clamp(n.hp / n.max)), free = {}; while (n.bag.length > keep) { const id = n.bag.pop(); free[id] = (free[id] || 0) + 1; } for (const id in free) this.pop(id, free[id], n.x, n.y, n.z, h); if (dead) this.fell(n, N, h);
  }
  say(m) { if ((this.sayT || 0) > this.S.time) return; this.sayT = this.S.time + 1.6; this.g.toast(m, 'pick'); }
  leaf(n) { const H = meta(n.name).max[1] * n.s; this.g.parts.add({ x: n.x + (R() - 0.5) * 2, y: n.y * (1 - foldAt(n.x, n.z)) + H * (0.5 + R() * 0.4), z: n.z + (R() - 0.5) * 1.4, vx: (R() - 0.5) * 2, vz: (R() - 0.5) * 2, vy: -0.4, grav: 1.6, drag: 1.4, life: 1.3, size: 0.26, f: F.leaf, color: this.leafCol(), vr: (R() - 0.5) * 6, fadeOut: 0.3 }); }
  leafCol() { const h = this.g.hero, b = this.W.biome(h.x / 2, h.z / 2); return [[0xa8c95a, 0xd3dc7a], [0x5fae6a, 0x3f8a5a], [0x8a7a9a, 0xb09ac0], [0xdff0f4, 0xb8d8d0], [0xd98a4a, 0xb8603a], [0xc06a8a, 0xe0a0a0]][b][ri(0, 1)]; }
  fell(n, N, h) {
    const g = this.g, L = this.level, k = n.c.cx + ',' + n.c.cz, y = n.y * (1 - foldAt(n.x, n.z)); (this.sv.cut[k] ||= {})[n.id] = this.sv.day + (N.days || 4); const small = /log|stump|barrel|box|crates|stool/.test(n.name), tall = N.kind === 'tree' && !small; if (tall) { const m = g.mesh(n.name); this.fall.push({ m, x: n.x, y: n.y, z: n.z, s: n.s, r: n.r || 0, a: Math.atan2(n.x - h.x, n.z - h.z) + (R() - 0.5) * 0.5, t: 0, H: meta(n.name).max[1] * n.s }); g.sfx('timber', n); for (let i = 0; i < 10; i++) this.leaf(n); } else if (N.kind === 'bush') g.combat.dust(n.x, y, n.z, 3, 0.6, 0xcfd8a0); else { g.sfx(N.tool === 'axe' ? 'crate' : 'crumble', n); g.combat.dust(n.x, y, n.z, 9, 1.2, N.tool === 'axe' ? 0xe9d3a8 : 0xd8d2dc); g.parts.burst(12, { x: n.x, y: y + 0.4, z: n.z, life: 0.8, grav: 16 }, (q) => { const a = R() * TAU; q.vx = Math.cos(a) * 3.4; q.vz = Math.sin(a) * 3.4; q.vy = 3 + R() * 4; q.f = N.tool === 'axe' ? F.scrap : F.cube; q.vr = (R() - 0.5) * 14; q.color = CHIP[N.kind][ri(0, 2)]; q.size = 0.2 + R() * 0.26; q.floor = y; }); g.e.addShake(0.18); }
    L.hide(n); g.gainXp({ tree: 2, rock: 2, bush: 1, type: 5, ore: 4 + (N.need || 0) * 5 }[N.kind]); g.track('gather', 1, N.kind);
  }

  /* ---------- things that hop out and fly to the hero ---------- */
  pop(id, n, x, y, z, to, up = 0.7) { const food = id in FOOD, M = food ? FOOD[id].m : RES[id].m, k = Math.min(n, this.fly.length > 26 ? 1 : 5); let left = n; for (let i = 0; i < k; i++) { const c = Math.ceil(left / (k - i)); left -= c; const a = R() * TAU, v = 1.6 + R() * 1.8, q = meta(M), s = 0.78 / Math.max(q.max[0] - q.min[0], q.max[1] - q.min[1], q.max[2] - q.min[2]), m = this.g.mesh(M); m.rotation.set(0, R() * TAU, 0); this.fly.push({ id, food, n: c, m, s, x, z, y: Math.max(0, y), h: up, to: to && to !== this.g.hero && Math.hypot(to.x - this.g.hero.x, to.z - this.g.hero.z) > 13 ? to : null, vx: Math.cos(a) * v, vz: Math.sin(a) * v, vh: 5 + R() * 2.4, t: -R() * 0.12, vr: (R() - 0.5) * 6 }); } }
  take(id, n, food, quiet) { const sv = this.sv, b = food ? sv.food : sv.res; b[id] = (b[id] || 0) + n; sv.got[id] = (sv.got[id] || 0) + n; if (quiet) return; this.g.ui.got?.(id, n, b[id], food); this.g.ui.last.res = null; }
  flying(dt) {
    const g = this.g; if (!this.fly.length) return; let o = 0; for (const q of this.fly) { q.t += dt; const h = q.to || g.hero, f = foldAt(q.x, q.z), dx = h.x - q.x, dz = h.z - q.z, d = Math.hypot(dx, dz); let y = q.y * (1 - f) + q.h; if (q.t > 0.5 && h.state !== 'dead') { q.k = Math.min(1, (q.k || 0) + dt * 2.6); const v = 7 + q.k * 24; q.x += (dx / (d || 1)) * Math.min(d, v * dt); q.z += (dz / (d || 1)) * Math.min(d, v * dt); const ty = h.dy + 1; y = (q.vy0 ??= y); q.vy0 = y + (ty - y) * (1 - Math.exp(-9 * dt)); y = q.vy0; if (d < 0.55) { g.unmesh(q.m); this.take(q.id, q.n, q.food); if (q.to) continue; this.pk = g.S.time - (this.pkT || -9) < 0.7 ? Math.min(9, this.pk + 1) : 0; this.pkT = g.S.time; g.audio?.sfx('pluck', 0.6, 0, 2 ** (LADDER[this.pk] / 12)); g.parts.add({ x: h.x, y: h.dy + 1.1, z: h.z, life: 0.22, size: 0.4, size1: 1.1, f: F.ring, color: 0xfff0c0, add: 0.8, a: 0.7 }); continue; } } else { q.vh -= 22 * dt; q.h += q.vh * dt; q.x += q.vx * dt; q.z += q.vz * dt; if (q.h < 0.12) { q.h = 0.12; q.vh = Math.abs(q.vh) > 2 ? -q.vh * 0.35 : 0; q.vx *= 0.5; q.vz *= 0.5; } y = q.y * (1 - f) + q.h; } q.m.rotation.y += q.vr * dt; q.m.position.set(q.x, y, q.z); q.m.scale.setScalar(q.s * (q.k ? 1 - q.k * 0.25 : Math.min(1, 0.4 + (q.t + 0.12) * 5))); this.fly[o++] = q; } this.fly.length = o;
  }
  falling(dt) {
    const g = this.g; if (!this.fall.length) return; this.fall = this.fall.filter((q) => { q.t += dt; const k = Math.min(1, q.t / 0.72), a = k * k * 1.52, f = foldAt(q.x, q.z), m = q.m; m.rotation.set(0, 0, 0); m.quaternion.setFromAxisAngle(g.tv.set(Math.cos(q.a), 0, -Math.sin(q.a)), a); m.rotateY(q.r); m.position.set(q.x, q.y * (1 - f), q.z); m.scale.setScalar(q.s * (q.t > 0.86 ? Math.max(0.01, 1 - (q.t - 0.86) / 0.16) : 1)); if (k >= 1 && !q.hit) { q.hit = true; g.sfx('crash', q); g.e.addShake(0.22); for (let i = 1; i < 5; i++) { const d = (q.H * i) / 5, x = q.x + Math.sin(q.a) * d, z = q.z + Math.cos(q.a) * d; g.combat.dust(x, q.y * (1 - f), z, 3, 1.1); for (let j = 0; j < 4; j++) g.parts.add({ x: x + (R() - 0.5) * 1.6, y: q.y * (1 - f) + 0.4 + R(), z: z + (R() - 0.5) * 1.6, vx: (R() - 0.5) * 4, vz: (R() - 0.5) * 4, vy: 1.5 + R() * 2.4, grav: 5, drag: 1.4, life: 0.9, size: 0.28, f: F.leaf, color: this.leafCol(), vr: (R() - 0.5) * 9 }); } } if (q.t < 1.02) return true; g.unmesh(m); return false; });
  }
  draw(dt, sc) { const g = this.g, n = this.tgt; for (const m of g.mates) m.ctl.draw(sc); this.flying(dt); this.falling(dt); this.post(dt, sc); if (n && !n.off && !this.plan) { const y = n.y, r = (n.col?.r ?? 0.6) + 0.55; g.decals.put(D.ring, n.x, y, n.z, 0, r, r, 0, 0xfff0b0, 0.55 + 0.2 * Math.sin(g.S.time * 5)); } this.ghost?.(dt); this.notes(dt); }

  /* ---------- who lives here ---------- */
  calm(x, z) { const cx = Math.floor(x / CU), cz = Math.floor(z / CU), n = this.W.near[cz * this.W.nc + cx]; if (n) for (const p of n.poi) if (QUIET[p.t] && Math.hypot(x / 2 - p.x, z / 2 - p.z) < p.r + QUIET[p.t]) return true; return this.lit(x, z); }
  // Inside the circle of a fire or a lamp.
  lit(x, z, k = 1) { for (const b of this.sv.builds) { const q = BUILD[b.k].r; if (q && Math.hypot(b.x - x, b.z - z) < q * k) return true; } return false; }
  packs(c) { // where the creatures of a chunk live, the same every time
    if (c.wild) return c.wild; const r = rng(hashStr(`${this.sv.seed}:${this.sv.vol}:${c.cx}:${c.cz}`)), out = [], q = r(), n = q < 0.16 ? 0 : q < 0.62 ? 1 : 2; for (let i = 0; i < n; i++) for (let k = 0; k < 9; k++) { const x = (c.cx + 0.1 + r() * 0.8) * CU, z = (c.cz + 0.1 + r() * 0.8) * CU; if (!this.level.dryAt(x, z, 1.4) || this.calm(x, z)) continue; out.push({ key: `${c.cx},${c.cz},${i}`, ck: c.key, x, z, b: this.W.biome(x / 2, z / 2) }); break; } return (c.wild = out);
  }
  roam() {
    const g = this.g, h = g.hero, sv = this.sv; if (g.lock || h.state === 'dead') return; let live = 0; for (const [k, w] of this.wild) { let far = true, up = 0; for (const e of w.list) { if (e.dead || e.gone) continue; up++; if (h.distTo(e) < 62) far = false; } if (!up) { sv.dead[k] = sv.day + 3; this.wild.delete(k); continue; } if (far) { for (const e of w.list) if (!e.dead && !e.gone) { e.remove(); e.dead = true; } this.wild.delete(k); continue; } live += up; }
    if (live > 13 || this.g.boss) return; for (const c of this.level.chunks.values()) { if (!c.ready || this.level.gap(c.cx, c.cz, h.x, h.z) > 38) continue; for (const p of this.packs(c)) { if (this.wild.has(p.key) || sv.dead[p.key] > sv.day) continue; const d = Math.hypot(p.x - h.x, p.z - h.z); if (d < 23 || d > 40 || this.lit(p.x, p.z)) continue; delete sv.dead[p.key]; this.settle(p); return; } }
  }
  settle(p) {
    const sv = this.sv, day = sv.day + (sv.vol - 1) * 12, k = weighted(WILD[p.b].filter((q) => q[2] <= day), R()), d = ENEMIES[k], one = d.big || d.flee, n = one ? 1 : ri(1, 2) + (R() < 0.4 ? 1 : 0) + (day > 6 && R() < 0.4 ? 1 : 0), lv = this.wildLv(p.x, p.z), list = [], el = day > 1 && !d.flee && R() < 0.05 + day * 0.004; for (let i = 0; i < n; i++) { const a = (i / n) * TAU + R(), e = this.g.spawn(k, p.x + (n > 1 ? Math.cos(a) * 1.9 : 0), p.z + (n > 1 ? Math.sin(a) * 1.9 : 0), { lv, elite: el && !i ? (R() < 0.5 ? '2D' : '3D') : null, leash: 26 }); e.pack = p.key; list.push(e); } this.wild.set(p.key, { ck: p.ck, list });
  }
  // Somewhere just out of sight from which the hero can be reached.
  spot(min = 17, max = 23, fly) { const L = this.level, h = this.g.hero; for (let i = 0; i < 30; i++) { const a = R() * TAU, d = min + R() * (max - min), x = h.x + Math.cos(a) * d * 1.15, z = h.z + Math.sin(a) * d * 0.92; if (!L.map.loaded(x, z) || this.lit(x, z, 0.8)) continue; if (!fly && (!L.dryAt(x, z, 0.8) || !L.flowDir(x, z, false))) continue; return { x, z }; } return null; }
  raid(dt) {
    const g = this.g, h = g.hero; if (this.waves.length && !g.lock && h.state !== 'dead') { for (const w of this.waves) w.t -= dt; const w = this.waves[0]; if (w.t <= 0) { this.waves.shift(); if (w.chief) this.callChief(); else this.wave(w.b); } }
    for (const e of this.mobs) { if (e.dead || e.gone) { this.mobs.delete(e); continue; } if (h.state !== 'dead' && !g.lock && h.distTo(e) > 46) { const s = this.spot(17, 22, e.fly); if (s) { e.x = s.x; e.z = s.z; this.level.ground(e, true); e.air = e.alt; } } }
    if (this.chief?.dead) this.chief = null;
  }
  wave(b) {
    const g = this.g, h = g.hero, day = this.sv.day + (this.sv.vol - 1) * 12, lv = this.raidLv(), I = this; this.level.updateFlow(h.x, h.z, false, 36); const l = RAID.filter((q) => q[2] <= day && q[2] > day - 16), out = []; let left = b; for (let i = 0; i < 40 && left > 0.6 && out.length + this.mobs.size < 12; i++) { const q = l[Math.floor(R() * l.length)]; if (q[1] > left + 0.6) continue; left -= q[1]; out.push(q[0]); } if (day === 1 && !this.waves.length) out.push('+slime'); /* the first night ends with something that has to be folded */ const up = 1 + Math.max(0, left) * 0.03; g.sfx('gust'); g.audio?.fight?.(true);
    const dirs = day > 1 && out.length > 4 ? 2 : 1, camp = []; g.run_((function* () {
      for (let i = 0; i < out.length; i++) {
        let k = out[i], c = camp[i % dirs]; const star = k[0] === '+'; if (star) k = k.slice(1); if (!c) { c = I.spot(17, 22); if (c) camp[i % dirs] = c; } let s = c && I.beside(c, i); if (!s) { k = 'crane'; s = I.spot(16, 22, true); if (!s) continue; } if (g.isle !== I || !I.night) return;
        const e = g.spawn(k, s.x, s.z, { lv, spawn: true, leash: 1e9, hpMul: up * (ENEMIES[k].hp < 50 ? 1.6 : 2.3) * (day > 1 ? 1 : 0.8), atkMul: I.bite, elite: star ? '2D' : day > 2 && R() < 0.03 + day * 0.007 ? (R() < 0.5 ? '2D' : '3D') : null }); e.raid = true; e.grim = day > 1; I.mobs.add(e); g.combat.ink(s.x, I.level.height(s.x, s.z), s.z, 8, 0x2a1f4a, 1.2); yield 0.1 + R() * 0.12;
      }
    })());
  }
  // Room for the i-th of a pack around the place where it gathers.
  beside(c, i) { for (let k = 0; k < 8; k++) { const a = i * 2.4 + k * 0.8, q = 0.9 + Math.sqrt(i) * 1.15, x = c.x + Math.cos(a) * q, z = c.z + Math.sin(a) * q; if (this.level.dryAt(x, z, 0.6) && Math.abs(this.level.height(x, z) - this.level.height(c.x, c.z)) < 1) return { x, z }; } return c; }
  callChief() {
    const g = this.g, h = g.hero, n = Math.round(this.sv.day / this.rule.boss) - 1 + (this.sv.vol - 1) * 2, C = CHIEFS[((n % CHIEFS.length) + CHIEFS.length) % CHIEFS.length], lv = this.raidLv() + 2; this.level.updateFlow(h.x, h.z, false, 36); const s = this.spot(13, 19) || this.level.unfoldSpot(h.x + 12, h.z, 10) || { x: h.x + 6, z: h.z }; const e = g.spawn(C[0], s.x, s.z, { lv, spawn: true, leash: 1e9, hpMul: 21 * (1 + 0.25 * g.mates.length), atkMul: this.bite, s: ENEMIES[C[0]].big ? 1.55 : 2.1 }); Object.assign(e, { raid: true, chief: true, title: C[1], sub: ['밤의 우두머리', 'Chief of the Night'], brkMax: 130, xp: ENEMIES[C[0]].exp * 7, kbMul: 0.12 }); e.poiseMax = e.poise = 80; e.barrier = { dim: n % 2 ? '3D' : '2D', hp: e.maxHp * 0.12, max: e.maxHp * 0.12 }; this.chief = e; this.mobs.add(e); g.sfx('bossRoar', e); g.e.addShake(0.8); g.boss = e; g.ui.boss(e); g.audio?.music('boss_mountain', 0.6); g.combat.ring(s.x, 0, s.z, 6, 0xff5a4a, 0.8);
  }
  // Whatever the raiders bump into on their way, they tear down.
  bash(dt) { const g = this.g; for (const e of g.enemies) { if (e.dead || !e.aggro || e.fly || e.asleep) continue; const b = e.hitC?.build; if (!b || !e.hitWall || b.gone || e.st.stun > 0 || e.st.freeze > 0 || e.broken > 0) { e.bashT = Math.max(0, (e.bashT || 0) - dt * 0.5); continue; } e.bashT = (e.bashT || 0) + dt; if (e.bashT > 0.7) { e.bashT = -0.25; e.pose('attack', 0.35); b.hurt(e.atk * (e.d.big || e.chief ? 2.2 : 1) * 0.8, e); } } }
  look() { // uncover the map
    const h = this.g.hero, N = this.W.nc, cx = Math.floor(h.x / CU), cz = Math.floor(h.z / CU); if (cx === this.fx_ && cz === this.fz_) return; const nw = this.fx_ !== undefined && !this.g.boss; this.fx_ = cx; this.fz_ = cz; for (let j = -1; j <= 1; j++) for (let i = -1; i <= 1; i++) if (cx + i >= 0 && cz + j >= 0 && cx + i < N && cz + j < N) this.fog[(cz + j) * N + cx + i] = 1; const s = this.song(); if (nw && !this.night && this.g.audio?.base !== s && !this.g.boss) this.g.audio?.music(s, 3); const b = this.W.biome(h.x / 2, h.z / 2); if (this.bio !== undefined && b !== this.bio) { this.g.ui.region(BIO[b][0], BIO[b][1]); this.g.track('biome', 1, b); } this.bio = b; (this.sv.bio ||= {})[b] = 1;
  }

  /* ---------- powers of the verses ---------- */
  onHit(src, e, dmg, crit, o) {
    const g = this.g, st = g.stats(src.id); if (o.sub || e.dead) return; const I = this; this.hits++; if (st.echo && R() < st.echo) g.run_((function* () { yield 0.12; if (!e.dead && !e.gone) { g.combat.ring(e.x, e.dy + 1, e.z, 1.6, 0xbfe8ff, 0.25); g.combat.hit(src, e, { m: (o.m ?? 1) * 0.8, kb: 2, multi: 1, sub: 1 }); } })());
    if (crit && st.bolt) { const near = g.enemies.filter((q) => q !== e && !q.dead && !q.untouchable && q.distTo(e) < 8).sort((a, b) => a.distTo(e) - b.distTo(e)).slice(0, 3); let a = e; for (const q of near.length ? near : [e]) { I.spark(a, q); g.combat.hit(src, q, { m: st.bolt, kb: 2, multi: 1, sub: 1, sfx: 'magicHit' }); a = q; } }
    if (st.type && this.hits % 12 === 0) { const x = e.x, z = e.z, y = this.level.height(x, z); g.run_((function* () { const m = g.mesh(['type_g', 'type_n', 'type_m'][ri(0, 2)]); let h = 9; while (h > 0) { h -= g.dt * 34; m.position.set(x, y * (1 - foldAt(x, z)) + Math.max(0, h), z); m.scale.setScalar(0.9); m.rotation.y = h * 0.4; yield; } g.combat.shock(x, y * (1 - foldAt(x, z)), z, 3.2); g.sfx('slam', { x, z }); g.e.addShake(0.4); for (const q of g.combat.arc({ team: 'hero', x, z, y: y + 0.5, yaw: 0 }, { range: 3.2, up: 4, through: 1 })) g.combat.hit(src, q, { m: st.type, kb: 7, heavy: 1, sub: 1, kx: q.x - x, kz: q.z - z }); yield 0.35; g.unmesh(m); })()); }
  }
  spark(a, b) { const g = this.g, n = 9, x0 = a.x, z0 = a.z, y0 = a.dy + a.h * 0.6, x1 = b.x, z1 = b.z, y1 = b.dy + b.h * 0.6; for (let i = 0; i <= n; i++) { const k = i / n, j = Math.sin(k * Math.PI) * 0.7; g.parts.add({ x: x0 + (x1 - x0) * k + (R() - 0.5) * j, y: y0 + (y1 - y0) * k + (R() - 0.5) * j, z: z0 + (z1 - z0) * k + (R() - 0.5) * j, life: 0.2 + R() * 0.1, size: 0.75, size1: 0.1, f: F.spark6, color: i % 2 ? 0xfff6b0 : 0x9fd8ff, add: 1 }); } g.light(x1, y1 + 1, z1, 7, 0xbfe0ff, 0.18); g.sfx('zap', b, 0.6); }
  powers(dt) { const g = this.g, h = g.hero, st = this.st(); if (!st.orbit || h.state === 'dead') return; this.orb += dt * 3.4; for (const [e, q] of this.orbHit) { if (e.dead || q - dt <= 0) this.orbHit.delete(e); else this.orbHit.set(e, q - dt); } for (let i = 0; i < st.orbit; i++) { const a = this.orb + (i / st.orbit) * TAU, x = h.x + Math.cos(a) * 2.3, z = h.z + Math.sin(a) * 2.3; for (const e of g.enemies) if (!e.dead && !e.untouchable && !this.orbHit.has(e) && Math.hypot(e.x - x, e.z - z) < e.r + 0.55 && (g.flat || Math.abs(e.y - h.y) < 2.4)) { this.orbHit.set(e, 0.5); g.combat.hit(h, e, { m: 0.42, kb: 3, multi: 1, sub: 1, sfx: 'cut' }); } } }
  notes() { const g = this.g, h = g.hero, n = h.state === 'dead' ? 0 : this.st().orbit || 0; for (let i = 0; i < n; i++) { const a = this.orb + (i / n) * TAU, x = h.x + Math.cos(a) * 2.3, z = h.z + Math.sin(a) * 2.3; g.parts.put(x, h.dy + 1 + Math.sin(a * 2) * 0.12, z, 0.95, F.page, 0xfff6dc, 1, a * 1.5); g.parts.put(x, h.dy + 1, z, 1.3, F.dot, 0xffe08a, 0.4, 0, 1); } }
  onKill(e) {
    const g = this.g, S = this.S, h = g.hero, st = this.st(); this.sv.kills++; if (st.mend) g.heal(h, st.hp * st.mend, true); if (e.noLoot && !e.chief) return; const gain = 1 + (e.elite ? 2 : 0); for (const [id, p, a, b] of LOOT[e.type] || []) if (R() < p * (e.elite ? 2 : 1)) this.pop(id, ri(a, b) * gain, e.x, e.gy, e.z, g.friends().sort((p, q) => p.distTo(e) - q.distTo(e))[0]);
    if (e.elite && !e.noOffer) this.offer(2, { luck: 0.8 }, 1.1); if (!e.chief) return; this.sv.chiefDay = this.sv.day; g.boss = null; g.ui.boss(null); g.slow(0.2, 1.4); g.flash(0.6); g.audio?.music(this.song(), 2); const lv = e.level; for (let i = 0; i < 2; i++) g.drop(e.x, e.z, { item: rollItem(lv + 1, { r: i ? 2 : R() < 0.35 ? 3 : 2, cls: g.classes() }) }); g.drop(e.x, e.z, { gem: 4 + S.sv.vol * 2 }); g.coins(e.x, e.dy + 1, e.z, 60 + 25 * this.sv.day); S.st.chiefs = (S.st.chiefs || 0) + 1; g.toast([`${josa(e.title[0], '을', '를')} 쓰러뜨렸습니다!`, `${e.title[1]} has fallen!`], 'crown'); this.offer(3, { luck: 2, least: 1 }, 2.2); g.found?.('chief', e.type);
  }

  /* ---------- making things ---------- */
  craft(r) {
    const g = this.g, S = this.S, sv = this.sv, c = this.cost(r); if (!this.can(c) || (r.at && !this.near.has(r.at))) { g.sfx('deny'); return null; } let out = true; if (r.tool) { if (sv.tool[r.tool] >= r.lv) return null; sv.tool[r.tool] = r.lv; g.toast([`${josa(r.n[0], '을', '를')} 만들었습니다!`, `Made a ${r.n[1]}!`], r.tool); } else if (r.gear) { const luck = 0.6 + this.st().luck, it = rollItem(ILV[r.lv] + this.tough + Math.round((S.lvl - ILV[r.lv]) * 0.25 > 0 ? (S.lvl - ILV[r.lv]) * 0.25 : 0), { k: r.gear, cls: [HEROES[S.hero].weapon], luck, r: undefined }); if (it.r < 1) it.r = 0; g.give(it, true); out = it; } else if (r.food) { sv.food[r.food] = (sv.food[r.food] || 0) + (r.k || 1); sv.got[r.food] = (sv.got[r.food] || 0) + (r.k || 1); } else if (r.id === 'verse') { this.pay(c); sv.made.verse = (sv.made.verse || 0) + 1; g.sfx('stampit'); this.offer(3, { luck: 0.6 }, 0.1); return true; } else if (r.id === 'page') { sv.lives++; } else if (r.id === 'home') sv.res.home = (sv.res.home || 0) + 1; else if (r.id === 'gemup') S.gem += 4; this.pay(c); sv.made[r.id] = (sv.made[r.id] || 0) + 1; g.sfx(r.food ? 'sizzle' : 'craft'); g.track('craft', 1, r.id); g.gainXp(4 + (r.lv || 0) * 8); g.save(); return out;
  }

  /* ---------- falling and waking ---------- */
  *fallen() {
    const g = this.g, sv = this.sv, h = g.hero; this.stopPlan?.(true); this.S.st.deaths++; sv.lives--; g.audio?.music(null, 1.5); yield 1.1; const keep = this.rule.keep, lost = {}; if (keep < 1 && sv.lives > 0) { let n = 0; for (const id in sv.res) { const q = Math.floor(sv.res[id] * (1 - keep)); if (q > 0) { lost[id] = q; sv.res[id] -= q; n += q; } } const s = this.level.dryAt(h.x, h.z, 0.4) ? h : g.safe; if (n) sv.pack = { x: +s.x.toFixed(1), z: +s.z.toFixed(1), res: lost }; } g.ui.fallen(sv.lives, lost); yield () => false;
  }
  home() { const m = this.S.mark && this.marks().find((q) => q.id === this.S.mark); if (m) return m; const s = this.W.start; return { x: s.x * 2, z: s.z * 2 + 2 }; }
  // Bookmarks that can be travelled to: those of the island that were found, and those that were built.
  marks() { const l = []; for (const b of this.sv.builds) if (b.k === 'mark') l.push({ id: `isle/b${b.x},${b.z}`, x: b.x, z: b.z + 2, own: 1, n: ['내 책갈피', 'My bookmark'] }); for (const p of this.W.pois) { const id = `isle/${p.id}`; if (this.S.marks.includes(id)) l.push({ id, x: (p.x + (p.mx || 0)) * 2, z: (p.z + (p.mz || 0)) * 2 + 2, p, n: PLACE_N[p.t] || ['책갈피', 'Bookmark'] }); } return l; }
  async warp(x, z, { name, heal, who } = {}) {
    const g = this.g, ui = g.ui, S = this.S; if (g.turning) return; g.turning = true; g.lock++; input.clear(); ui.popAll(); await ui.cover(true, name); g.paused = true; for (const e of g.enemies) if (!e.gone) { e.remove(); e.dead = true; } g.enemies.length = 0; this.wild.clear(); this.mobs.clear(); if (this.chief) { this.chief = null; g.boss = null; ui.boss(null); } this.resets?.(); this.autoOff(); this.postNow(); this.saved = null; if (who) { S.hero = who; g.hero = g.heroes[who]; } g.combat.clear(); g.tokens = 0; for (const q of this.fly) { this.take(q.id, q.n, q.food, true); g.unmesh(q.m); } this.fly = []; if (g.flat) g.setFlat(false, true); g.e.setFlat(false); await this.fill(x, z); const L = this.level, s = L.dryAt(x, z, 0.5) ? { x, z } : L.unfoldSpot(x, z, 8) || { x, z }, P = this.sv.pack, C = P && L.chunkAt(P.x, P.z); if (C && !g.things.some((q) => q.key === 'pack')) this.bundle(C.key); for (const id in g.heroes) { const a = g.heroes[id]; Object.assign(a, { x: s.x, z: s.z, air: 0, vair: 0, vx: 0, vz: 0, kx: 0, kz: 0, pt: 0, gy: 99 }); L.ground(a, true); a.end(); a.clip = null; } g.safe = { x: s.x, z: s.z }; g.runner.clear(); if (heal) { for (const id in S.heroes) S.heroes[id].hp = Math.max(S.heroes[id].hp, g.calc(id).hp * heal); g.ink = g.inkMax; this.sv.hunger = Math.max(this.sv.hunger, 45); } for (const id of S.party) if (S.heroes[id].hp > 0 && g.heroes[id]?.state === 'dead') g.heroes[id].revive(); this.allies(true); this.fx_ = undefined; this.bio = undefined; g.snap = true; g.lock = 0; g.turning = false; g.paused = false; g.camAt = null; this.warm = !this.night; ui.last = {}; ui.flat(false); L.updateFlow(s.x, s.z, false); L.sky(0, true); g.frame(0.016); g.frame(0.016); g.audio?.music(this.song()); g.save(); await ui.cover(false);
  }

  /* ---------- what to do next ---------- */
  goals(dt) { this.nT -= dt; if (this.nT > 0) return; this.nT = 0.5; const g = this.g, G = GOALS[this.sv.goal]; if (!G) return; const [a, b] = G.v(this); if (a >= b) { this.sv.goal++; g.sfx('questDone'); if (G.gold) g.addGold(G.gold); g.gainXp(G.xp || 12); g.toast([`목표 달성: ${G.n[0]}`, `Done: ${G.n[1]}`], 'check'); const nx = GOALS[this.sv.goal]; if (nx?.hint) g.hint(nx.hint); g.ui.last.trk = null; } }
  find(ok, reach = 46) { const h = this.g.hero; let b = null, bd = 1e9; for (const n of this.level.nodesNear(h.x, h.z, reach)) { const N = NODES[n.name]; if (!N || n.id === undefined || !ok(N, n)) continue; const d = (n.x - h.x) ** 2 + (n.z - h.z) ** 2; if (d < bd) { bd = d; b = n; } } return b; }
  poi(ok) { const h = this.g.hero; let b = null, bd = 1e9; for (const p of this.W.pois) { if (!ok(p)) continue; const d = (p.x * 2 - h.x) ** 2 + (p.z * 2 - h.z) ** 2; if (d < bd) { bd = d; b = p; } } return b && { x: b.x * 2, z: b.z * 2, p: b }; }
  stub() { // stands in for the story's quest log
    const I = this, G = () => GOALS[I.sv.goal]; let at = 0, last; return { need: false, track: (k, n, d) => I.track?.(k, n, d), check() {}, *talk() { return false; }, hasTalk: () => false, markFor: () => null, trackId: () => null, list: () => [], achs: () => I.real.achs(), main: null,
      tracked() { const q = G(); if (!q) return null; const [a, b] = q.v(I); return { key: q.id + a, name: q.n, main: true, text: q.x ? `${t(q.x)}${b > 1 ? ` (${Math.min(a, b)}/${b})` : ''}` : `${Math.min(a, b)} / ${b}` }; },
      target() { const now = performance.now(); if (now - at > 700) { at = now; last = I.pin || G()?.at?.(I) || undefined; } return last; } };
  }
}
export const BIO = [[['종이 들판', 'Paper Meadows'], ['바람이 책장을 넘기는 곳', 'Where the wind turns the pages']], [['오려 낸 숲', 'The Cut-out Forest'], ['나무가 겹겹이 접힌 숲', 'Trees folded layer upon layer']], [['묵은 책장 묘지', 'Graveyard of Old Pages'], ['잊힌 이야기가 묻힌 땅', 'Where forgotten stories lie']], [['하얀 여백', 'The White Margin'], ['아무도 쓰지 않은 산', 'Mountains no one has written on']], [['그을린 페이지', 'The Scorched Pages'], ['가장자리가 타들어 간 땅', 'Land burnt at the edges']], [['활자의 폐허', 'Ruins of Type'], ['왕의 활자가 무너져 쌓인 곳', "Where the King's type lies in heaps"]]];
export const PLACE_N = { start: ['첫 장', 'First Page'], village: ['마을', 'Village'], mark: ['책갈피', 'Bookmark'] };
