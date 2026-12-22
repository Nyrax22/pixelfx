// Moving through the book: title, starting and loading a story, turning pages between maps.
import { MAPS } from './story/index.js';
import { REGIONS } from './world/regions.js';
import { settings, saveSettings, loadSlot } from './core/save.js';
import { newState } from './rpg/state.js';
import { input } from './core/input.js';
import { ORDER } from './data/heroes.js';
import { Game } from './game.js';
import { onEnter } from './story/scenes.js';
import { BOONS } from './story/tower.js';

const wait = (ms) => new Promise((r) => setTimeout(r, ms));
// Steps from the best picture to the lightest one: [quality tier, share of the full resolution].
const LADDER = [[2, 1], [1, 1], [1, 0.85], [1, 0.72], [0, 0.85], [0, 0.7], [0, 0.55]];
Object.assign(Game.prototype, {
  build(id, arg) { return MAPS[id](this, arg); },
  place(map, at) { if (at && typeof at === 'object') return at; if (at?.[0] === '@') { const m = map.ents.find((e) => e.type === 'mark' && (e.name0 || 'mark') === at.slice(1)); if (m) return { x: m.x, z: m.z + 2, yaw: 0 }; } return map.marks[at] || map.marks.start; },
  // Turn the page to another map.
  async travel(to, at = 'start', o = {}) {
    if (this.turning) return; if (to !== 'tower' && this.tow) this.towerEnd(); this.turning = true; this.lock++; const ui = this.ui; input.clear(); if (!o.quiet) await ui.cover(true, REGIONS[to]?.name); this.paused = true; const map = this.build(to, o.arg); if (map.id !== to) map.reg = to; this.loadMap(map, this.place(map, at)); this.S.map = to; if (to !== 'title') this.S.last = { map: to, at: typeof at === 'string' ? at : 'start' }; this.mode = o.mode || 'play'; this.lock = 0; this.turning = false; this.camAt = null; this.camZoom = null; input.clear(); for (const id of this.S.party) if (this.S.heroes[id].hp <= 0) { this.S.heroes[id].hp = Math.max(1, Math.round(this.stats(id).hp * 0.3)); this.heroes[id].revive(); } if (this.S.heroes[this.S.hero].hp <= 0) this.swapTo(this.S.party[0], true); this.paused = false; this.audio?.music(to === 'title' ? 'title' : REGIONS[to]?.music || map.music); ui.last = {}; ui.flat(false); this.frame(0.016); this.frame(0.016); if (this.mode === 'play') { this.save(); this.quests.check(); }
    const r = REGIONS[to], S = this.S; const first = !S.seen[to] && this.mode === 'play'; if (first) S.seen[to] = 1; if (!o.quiet) await ui.cover(false); if (this.mode === 'play' && !o.noname && r) ui.region(map.title || r.name, map.sub || r.sub); if (this.mode === 'play') { map.enter?.(this, first); onEnter(this, to, first); }
  },
  // Fallen: back to the last bookmark or the entrance of the map.
  async respawn() { const S = this.S; await this.ui.cover(true, ['다시 펼치는 중', 'Opening the page again']); this.restAll(); this.ult = Math.min(this.ult, 50); const l = S.mark && (!S.last || S.mark.split('/')[0] === S.last.map) ? { map: S.mark.split('/')[0], at: '@' + S.mark.split('/')[1] } : S.last || { map: 'prologue', at: 'start' }; const to = l.map === 'tower' ? { map: 'hub', at: 'start' } : l; if (l.map === 'tower') this.towerEnd?.(); for (const id in this.heroes) this.heroes[id].revive(); await this.travel(to.map, to.at, { quiet: true, noname: true }); await this.ui.cover(false); },
  // The Endless Bookcase: a climb keeps its blessings until the party leaves or falls.
  towerStart(n = 1) { this.tow = { n, boons: [], seed: 1 + ((Math.random() * 9000) | 0), first: !this.S.st.tower }; this.boon = (s) => { for (const b of this.tow?.boons || []) BOONS[b].f?.(s); }; this.restAll(); this.dirty(); return this.travel('tower', 'start', { arg: { n } }); },
  towerNext() { this.tow.n++; return this.travel('tower', 'start', { arg: { n: this.tow.n } }); },
  towerLeave() { return this.travel('hub', 'tower'); },
  towerEnd() { this.tow = null; this.boon = null; this.dirty(); },
  gotShard(x, z) { const S = this.S; S.shard++; this.sfx('rare'); this.slow(0.3, 0.5); this.combat.ring(x, this.level.height(x, z) * (this.flat ? 0 : 1), z, 5, 0xffd23a, 0.7); this.gainXp(20 + S.lvl * 12); if (S.shard % 3 === 0) { S.inkUp++; this.dirty(); this.toast(['높이 조각 3개가 모여 잉크통이 커졌습니다! (잉크 +8)', 'Three shards: your inkwell grows! (Ink +8)'], 'ink'); } else this.toast([`높이 조각을 찾았습니다! (${S.shard % 3}/3)`, `Found a height shard! (${S.shard % 3}/3)`], 'star'); this.need = true; this.quests.need = true; this.quests.check(); this.save(); },
  async toTitle() { this.combatT = 0; const run = this.isle; this.boss = null; if (this.S && this.mode === 'play') await this.ui.cover(true, ['잉크폴드', 'Inkfold']); if (run) { this.save(); run.leave(); this.ui.isle?.(false); } this.lock = 0; this.noSave = true; for (const id in this.heroes) { this.heroes[id].remove?.(); } this.heroes = {}; this.hero = null; const S = (this.S = newState(-1)); S.flags.fold = 1; await this.travel('title', 'start', { quiet: true, mode: 'title' }); this.ui.title(); await this.ui.cover(false); },
  async begin(S, fresh) {
    this.ui.popAll(); this.ui.titleOff(); if (this.isle) { this.isle.leave(); this.ui.isle?.(false); } this.S = S; this.stCache = {}; this.noSave = false; settings.slot = S.slot; saveSettings(); for (const id in this.heroes) this.heroes[id].remove?.(); this.heroes = {}; this.hero = null; this.ink = 100; this.ult = 0; this.run = {}; const l = S.mark && S.last && S.mark.split('/')[0] === S.last.map ? { map: S.last.map, at: '@' + S.mark.split('/')[1] } : S.last || { map: 'prologue', at: 'start' }; const m = l.map === 'tower' ? { map: 'hub', at: 'start' } : l; for (const id of ORDER) S.heroes[id].hp = Math.max(1, S.heroes[id].hp); if (fresh) await this.travel('prologue', 'start', { noname: true }); else await this.travel(m.map, m.at);
  },
  newGame(slot, diff) { return this.begin(newState(slot, diff), true); },
  loadGame(slot) { const S = loadSlot(slot); if (!S) return undefined; return S.sv ? this.isleBegin(migrate(S), false) : this.begin(migrate(S), false); },
  // The title picture folds itself now and then.
  titleTick(dt) { this.tt = (this.tt ?? 3) - dt; if (this.tt <= 0) { this.tt = this.flat ? 6.5 : 4.2; this.ink = 100; this.setFlat(!this.flat, this.ttq); } },
  // Characters stand beside the logo on a wide screen and between logo and buttons on a tall one.
  titleCam() { const h = this.hero, a = innerWidth / innerHeight; return { x: h.x - (a > 1 ? 4.2 : 0) * Math.min(1.6, a / 1.7), z: h.z + (a > 1 ? 1.2 : 0.6), k: 9 }; },
  // Keeps the picture smooth: when frames come late, first the shadows and the resolution give way, one step at a time.
  watchFps(dt) {
    const F = this.fw || (this.fw = { n: 0, t: 0, wait: 3, stale: 0, best: 0, an: 0, at: 0 }); F.an++; F.at += dt; if (F.at > 0.5) { const el = document.getElementById('fps'); if (settings.fps) { const q = el || document.body.appendChild(Object.assign(document.createElement('div'), { id: 'fps' })); q.textContent = `${Math.round(F.an / F.at)} fps · ${this.e.r.info.render.calls}`; } else el?.remove(); F.an = F.at = 0; }
    if (settings.quality >= 0 || F.done || this.paused || this.turning || document.hidden || dt > 0.3) { F.n = F.t = 0; return; } if (F.wait > 0) { F.wait -= dt; return; } F.n++; F.t += dt; if (F.t < 2.4) return; const fps = F.n / F.t; F.n = F.t = 0; if (fps >= 48) { F.stale = 0; F.best = fps; return; }
    if (fps > F.best * 1.08) { F.stale = 0; F.best = fps; } else if (++F.stale > 2) { F.done = true; this.ladder(F.from); return; } // lowering did not help, so the drawing is not the bottleneck
    const i = settings.ladder ?? this.rung(); if (F.stale === 0 || F.from === undefined) F.from = i; if (i >= LADDER.length - 1) { F.done = true; return; } this.ladder(i + 1); F.wait = 1.4;
  },
  rung() { return [4, 1, 0][this.guessTier()]; },
  ladder(i) { const [t, s] = LADDER[i]; settings.ladder = i; saveSettings(); this.e.resScale = s; if (this.e.tier !== t) this.e.setTier(t); else { this.e.w = 0; this.e.resize(); } },
  quality(q) { this.fw = null; delete settings.ladder; this.e.resScale = 1; this.e.setTier(q < 0 ? this.guessTier() : q); },
  guessTier() { const n = navigator.hardwareConcurrency || 4, m = navigator.deviceMemory || 4, big = innerWidth * (devicePixelRatio || 1) > 1200; return this.autoTier ?? (n >= 8 && m >= 6 && big ? 2 : n >= 4 ? 1 : 0); },
});
// Fill in anything a save from an older version lacks.
function migrate(S) { const d = newState(S.slot, S.diff); for (const k in d) if (S[k] === undefined) S[k] = d[k]; for (const id of ORDER) S.heroes[id] ||= d.heroes[id]; S.st = { ...d.st, ...S.st }; return S; }
void wait;
