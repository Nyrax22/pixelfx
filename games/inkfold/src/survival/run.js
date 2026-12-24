// Starting, loading and finishing a run of the survival adventure.
import { Game } from '../game.js';
import { input } from '../core/input.js';
import { settings, saveSettings, dropSlot } from '../core/save.js';
import { Isle, newRun } from './isle.js';
import { prune } from './craft.js';
import { loadMeta, saveMeta, kit, val } from './meta.js';
import { BUILD } from './data.js';
import { matOf } from './voxel.js';
import './bag.js';

import './build.js';
import './blocks.js';
import './mason.js';
import './sounds.js';
import './warp.js';
import './sites.js';
import './jobs.js';
import './night.js';
import './gimmicks.js';
import './finds.js';
import './daily.js';
import './book.js';
import './catch.js';
import './today.js';

Object.defineProperty(Game.prototype, 'meta', { get() { return (this.meta_ ||= loadMeta()); }, configurable: true });
Object.assign(Game.prototype, {
  // slot 'v0' to 'v2'. o: { diff, hero, seed }
  isleNew(slot, o = {}) { const M = this.meta; M.runs++; saveMeta(M); return this.isleBegin(newRun(slot, { ...o, meta: o.bare ? null : kit(M) }), true); },
  async isleBegin(S, fresh) {
    if (this.turning) return; const ui = this.ui; this.turning = true; this.lock++; input.clear(); await ui.cover(true, fresh ? ['새 섬을 펼치는 중', 'Unfolding a new island'] : ['섬으로 돌아가는 중', 'Back to the island']); ui.popAll(); ui.titleOff(); this.paused = true; this.isle?.leave();
    for (const id in this.heroes) this.heroes[id].remove?.(); this.heroes = {}; this.hero = null; this.S = S; this.stCache = {}; this.noSave = false; this.ult = 0; this.run = {}; settings.slot = S.slot; saveSettings(); prune(); const I = new Isle(this, S); I.extra = (s) => { const n = val(this.meta, 'hp'); if (n) s.hp = Math.round(s.hp * (1 + n / 100)); }; for (const id in S.heroes) if (fresh || S.heroes[id].hp <= 0) S.heroes[id].hp = this.calc(id).hp;
    const gone = fresh || !S.saved ? 0 : Date.now() - S.saved; for (const id in S.sv.jobs || {}) S.sv.jobs[id].away = id !== S.hero; const at = await I.load((p) => ui.loadBar?.(p)); this.loadMap(I.map, at, I.level); I.allies(true); I.unload(); this.mode = 'play'; this.lock = 0; this.turning = false; this.camAt = null; this.camZoom = null; this.paused = false; input.clear(); this.audio?.music(I.song()); ui.last = {}; ui.isle(true); this.e.flatten(); this.frame(0.016); this.frame(0.016); this.save(); this.e.unfold(this.hero.x, this.hero.z); this.sfx('popbook'); await ui.cover(false); const did = gone > 6e5 ? I.idle(gone) : null; S.sv.auto = null; if (did) ui.awayReport(did, gone); else ui.omen('day'); if (fresh) for (const k in S.sv.verses) ui.verseGot?.(k, S.sv.verses[k]);
  },
  // Things that stay: what was found, felled, freed. Called from all over the island.
  found(kind, id) { const M = this.meta; if (kind === 'dawn') { const I = this.isle, n = 1 + Math.floor(I.sv.day / 3) + (I.sv.vol - 1) * 2 + (I.bossNight ? 2 : 0); this.earn(n); M.best.day = Math.max(M.best.day, I.sv.day); M.best.vol = Math.max(M.best.vol, I.sv.vol); } else if (kind === 'guard') { M.guards[id] = (M.guards[id] || 0) + 1; this.earn(5); } else if (kind === 'chief') { M.chiefs[id] = (M.chiefs[id] || 0) + 1; this.earn(3); } else if (kind === 'hero') M.heroes[id] = 1; else if (kind === 'win') { M.wins++; this.earn(25 + id * 10); } else if (kind === 'verse') M.found[id] = (M.found[id] || 0) + 1; else if (kind === 'uniq') { M.uq ||= {}; if (!M.uq[id]) this.earn(4); M.uq[id] = (M.uq[id] || 0) + 1; } saveMeta(M); },
  keepMeta() { saveMeta(this.meta); },
  earn(n) { const M = this.meta; M.type += n; M.all += n; const sv = this.isle?.sv; if (sv) sv.type = (sv.type || 0) + n; this.ui.got?.('type', n, M.type); },
  // No pages left: the run is over and leaves its mark in the archive.
  runOver() { const S = this.S, sv = S.sv, M = this.meta; M.best.day = Math.max(M.best.day, sv.day); M.best.kills = Math.max(M.best.kills, sv.kills); M.last.unshift({ day: sv.day, vol: sv.vol, kills: sv.kills, hero: S.hero, lvl: S.lvl }); M.last.length = Math.min(M.last.length, 8); saveMeta(M); this.noSave = true; dropSlot(S.slot); },
  // The king has fallen and the next volume opens: a new island, harder, with everything the hero carries.
  // What stood on the old island, and what lay in its chests, comes along folded up in one big bundle.
  async nextVolume() { const S = this.S, sv = S.sv, k = Math.round((sv.seed * 48271) % 2147483647) || 7; this.isle.stamp(); const keep = { ...sv, seed: k, vol: sv.vol + 1, t: 8, cut: {}, open: {}, fell: {}, blk: {}, brk: [], molt: 0, builds: [], sacks: [], warp: null, cozy: 0, jobs: {}, guard: {}, dead: {}, bio: {}, sold: {}, fog: '', at: null, pack: null, spoil: null, tally: null, treat: null, spri: {}, xmap: null, pals: [], plants: [], stars: [], wishn: 0, slips: null, bow: null, chiefDay: 0, won: 0, gen: 3, gid: 'guard1', hunger: Math.max(80, sv.hunger), lives: sv.lives + 1 }; keep.odd = { ...(sv.odd || {}) }; for (const c of this.isle.V.m.values()) { const id = matOf(c).id; keep.odd[id] = (keep.odd[id] || 0) + 1; } const it = {}, gear = [], all = (o) => { for (const id in o || {}) if (o[id] > 0) it[id] = (it[id] || 0) + o[id]; }; for (const b of sv.builds) { if (BUILD[b.k]) all({ ['k_' + b.k]: 1 }); all(b.it); gear.push(...(b.gear || [])); } for (const q of sv.sacks || []) { all(q.it); gear.push(...(q.gear || [])); } keep.moving = Object.keys(it).length || gear.length ? { it, gear } : null; S.sv = keep; for (const id in S.heroes) S.heroes[id].hp = 0; S.marks = []; S.mark = null; S.flags = {}; return this.isleBegin(S, false); },
});
