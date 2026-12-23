// The title, loading a run, and keeping the picture smooth.
import { titleMap } from './world/diorama.js';
import { settings, saveSettings, loadSlot } from './core/save.js';
import { newState, modern } from './rpg/state.js';
import { input } from './core/input.js';
import { ORDER } from './data/heroes.js';
import { Game } from './game.js';
import { view } from './core/view.js';

// Steps from the best picture to the lightest one: [quality tier, share of the full resolution].
const LADDER = [[2, 1], [1, 1], [1, 0.85], [1, 0.72], [0, 0.85], [0, 0.7], [0, 0.55]];
Object.assign(Game.prototype, {
  async toTitle() {
    const run = this.isle, ui = this.ui; this.combatT = 0; this.boss = null; if (this.S && this.mode === 'play') await ui.cover(true, ['잉크폴드', 'Inkfold']); if (run) { this.save(); run.leave(); ui.isle?.(false); }
    this.lock = 0; this.noSave = true; for (const id in this.heroes) this.heroes[id].remove?.(); this.heroes = {}; this.hero = null; this.S = newState(-1); this.stCache = {}; this.paused = true; const map = titleMap(); this.loadMap(map, map.marks.start); this.mode = 'title'; this.lock = 0; this.camAt = null; this.camZoom = null; input.clear(); this.paused = false; this.audio?.music('title'); ui.last = {}; this.e.flatten(); this.frame(0.016); this.frame(0.016); ui.title(); this.e.unfold(this.hero.x, this.hero.z, 1.7); await ui.cover(false);
  },
  loadGame(slot) { const S = loadSlot(slot); return S?.sv ? this.isleBegin(migrate(S), false) : undefined; },
  // Characters stand beside the logo on a wide screen and between logo and buttons on a tall one.
  titleCam() { const h = this.hero, a = view.w / view.h; return { x: h.x - (a > 1 ? 4.2 : 0) * Math.min(1.6, a / 1.7), z: h.z + (a > 1 ? 1.2 : 0.6), k: 9 }; },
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
  guessTier() { const n = navigator.hardwareConcurrency || 4, m = navigator.deviceMemory || 4, big = view.w * (devicePixelRatio || 1) > 1200; return this.autoTier ?? (n >= 8 && m >= 6 && big ? 2 : n >= 4 ? 1 : 0); },
});
// Fill in anything a save from an older version lacks.
function migrate(S) { const d = newState(S.slot, S.diff); for (const k in d) if (S[k] === undefined) S[k] = d[k]; for (const id of ORDER) S.heroes[id] ||= d.heroes[id]; S.st = { ...d.st, ...S.st }; return modern(S); }
