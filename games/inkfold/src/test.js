// Development scenes: ISLE({...}) in the console.
import { newState } from './rpg/state.js';
import { World } from './survival/world.js';
import { WindowMap, StreamLevel } from './survival/stream.js';
import { THEMES } from './data/themes.js';

// The island without its rules, to look at: o = { seed, at: 'altar:2' or [x, z] in tiles, t: hour, lv }.
export async function isle(g, o = {}) {
  const S = newState(0, 1); S.lvl = o.lv || 5; S.party = o.party || ['rian']; g.noSave = true; g.S = S; const t0 = performance.now(), W = new World(o.seed || 1).build(), t1 = performance.now(); g.ui.popAll?.(); g.ui.titleOff?.(); g.clearMap(); const m = new WindowMap(W), l = new StreamLevel(m, THEMES.meadow, g.e); l.game = g; let p = W.start; if (typeof o.at === 'string') { const [k, i] = o.at.split(':'); p = W.byT[k][+i || 0]; } else if (o.at) p = { x: o.at[0], z: o.at[1] }; l.finish(); for (const q of l.fill(p.x * 2, p.z * 2)) void q; const t2 = performance.now(); Object.assign(l.day, o.day); g.loadMap(m, { x: p.x * 2, z: p.z * 2 }, l); l.sky(0, true); g.mode = 'play'; g.paused = false; g.ui.hud?.(true); return { world: t1 - t0, fill: t2 - t1, at: [p.x, p.z], n: l.chunks.size };
}
