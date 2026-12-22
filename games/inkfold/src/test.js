// Development scenes, opened with ?test=...
import { GameMap, N_, E_, S_, W_ } from './world/map.js';
import { COL } from './world/props.js';
import { newState } from './rpg/state.js';
import { input } from './core/input.js';
import { ORDER, HEROES } from './data/heroes.js';
import { rollItem } from './data/items.js';
import { MAIN } from './story/quests.js';
import { World } from './survival/world.js';
import { WindowMap, StreamLevel } from './survival/stream.js';
import { THEMES } from './data/themes.js';
void [E_, S_, W_];
export function testMap() {
  const m = new GameMap('test', 44, 34, { theme: 'meadow' }); const r = m.r; m.level = 3;
  m.blob(10, 8, 7, 5, 1); m.blob(9, 7, 4, 2.6, 2); m.blob(33, 9, 8, 5.5, 1); m.blob(36, 26, 6, 5, 1);
  m.river([[21, -2], [22, 6], [19, 14], [23, 22], [21, 36]], 3.2); m.bridge(17.5, 14.5, 6.5, 2.2, 0);
  m.ramp(9, 12.2, 2.5, 3.2, N_, 0); m.ramp(29, 13.8, 2.5, 3, N_, 0);
  m.path([[2, 20], [9, 17], [18, 15.6], [26, 15.6], [34, 19], [42, 18]], 1.7); m.path([[10.2, 16.5], [10.2, 14]], 1.4); m.path([[30.2, 17], [30.2, 15]], 1.3); m.stone(27, 20, 5, 4);
  m.ink([[4, 24], [9, 26], [14, 24], [17, 27]], 0.7); m.prop('home_a', 6, 21.5); m.prop('well', 13, 20); m.prop('market', 28, 25); m.prop('windmill', 38, 9);
  for (let i = 0; i < 90; i++) { const x = r.range(1, 43), z = r.range(1, 33); const n = r.pick(['ptree_a', 'ptree_b', 'ptree_c', 'puff_a', 'puff_b', 'puff_c', 'rock_a', 'rock_c', 'puff_bush']); const k = m.cellAt(x * 2, z * 2); if (m.lv[k] < 0 || m.pathF[k] > -1.4 || m.rampId[k] || m.stoneF[k] > -1 || m.inkF[k] > -1.2) continue; if (m.props.some((p) => Math.hypot(p.x - x * 2, p.z - z * 2) < 2.6)) continue; if (Math.hypot(x - 14, z - 17) < 5) continue; m.prop(n, x, z, { r: r() * 6.28, s: r.range(0.85, 1.2) }); }
  m.mark('start', 14, 17); m.ent('chest', 12, 22, { r: 0, loot: { gold: 50 } }); m.ent('mark', 16, 19); m.ent('crate', 11, 19); m.ent('crate', 11.6, 19.6); m.ent('crystal', 17, 13, { sw: 'a', dim: '2D' }); m.ent('plate', 9, 19.5, { sw: 'b' }); m.ent('block', 14, 21); m.ent('shard', 10, 7); m.ent('sign', 15.5, 16, { text: ['안녕', 'Hello'] }); m.ent('gate', 26, 17); m.ent('npc', 13, 15.4, { id_: 'galpi' }); m.ent('exit', 42, 18, { dir: 'E', name: ['숲', 'Grove'] }); void COL; return m.build();
}
const nullUi = new Proxy({}, { get: (o, k) => o[k] ?? (() => ({ done: true })), set: (o, k, v) => ((o[k] = v), true) });
export function start(g, q) {
  g.ui = nullUi; const S = (g.S = newState(0)); g.noSave = true; S.party = [...ORDER]; S.flags.fold = 1; S.lvl = +(q.get('lv') || 5); for (const id of ORDER) S.heroes[id].sk = { s1: 1, s2: 1, ult: 1 }; S.hero = q.get('hero') || 'rian'; for (const id of ORDER) S.heroes[id].hp = g.calc(id).hp; g.loadMap(testMap(), 'start'); g.mode = 'play'; g.paused = false; g.input = input;
}

// Jump into the story: o = { main: step id or index, lv, map, at, party, flags, seen, diff }. Gear and skills fit the level.
export async function jump(g, o) {
  const S = newState(0, o.diff ?? 1), i = typeof o.main === 'string' ? MAIN.findIndex((m) => m.id === o.main) : o.main ?? 0; S.main = i; S.lvl = o.lv || 1; for (const m of MAIN.slice(0, i)) { const k = /flags\[(?:'|")?(\w+)/.exec(String(m.done)); void k; } const F = ['fold', 'golem', 'elder1', 'sera', 'queen', 'elder2', 'mori', 'librarian', 'elder3', 'bram', 'mountain', 'elder4', 'confess', 'king', 'epilogue']; for (const k of F.slice(0, i)) S.flags[k] = 1; if (i > 1) S.flags['prologue:golem'] = 1; if (o.fold) S.flags.fold = 1; Object.assign(S.flags, o.flags); S.party = o.party || ['rian', ...(i > 3 ? ['sera'] : []), ...(i > 6 ? ['mori'] : []), ...(i > 9 ? ['bram'] : [])]; S.hero = o.hero || S.party[0];
  for (const id of ORDER) { const H = S.heroes[id], p = S.lvl, w = HEROES[id].weapon; H.sp = Math.max(0, p - 1); if (p >= 3 && !o.raw) { H.sk = { s1: Math.min(5, 1 + (p >> 2)), s2: Math.min(5, 1 + (p >> 3)), ult: p >= 4 ? Math.min(5, 1 + (p >> 3)) : 0 }; H.sp = 0; } if (p >= 2 && !o.raw) { const r = Math.min(3, 1 + (p >> 3)), pl = Math.min(8, p >> 2); H.eq.w = { ...rollItem(p, { r, k: 'w', cls: [w] }), p: pl }; H.eq.a = { ...rollItem(p, { r, k: 'a' }), p: pl }; H.eq.c = { ...rollItem(p, { r, k: 'c' }), p: pl }; } }
  S.fp = S.lvl - 1; S.gold = 500 * S.lvl; S.gem = S.lvl * 2; S.potMax = 3 + (i > 5) + (i > 8) + (i > 11); S.pot = S.potMax; for (const m of o.seen || []) S.seen[m] = 1; S.last = { map: o.map || MAIN[i].at?.[0] || 'hub', at: o.at || 'start' }; for (const id of ORDER) S.heroes[id].hp = 99999; await g.begin(S, false); for (const id of ORDER) S.heroes[id].hp = g.calc(id).hp; return S;
}

// The island without its rules, to look at: o = { seed, at: 'altar:2' or [x, z] in tiles, t: hour, lv }.
export async function isle(g, o = {}) {
  const S = newState(0, 1); S.flags.fold = 1; S.lvl = o.lv || 5; S.party = o.party || ['rian']; g.noSave = true; g.S = S; const t0 = performance.now(), W = new World(o.seed || 1).build(), t1 = performance.now(); g.ui.popAll?.(); g.ui.titleOff?.(); g.clearMap(); const m = new WindowMap(W), l = new StreamLevel(m, THEMES.meadow, g.e); l.game = g; let p = W.start; if (typeof o.at === 'string') { const [k, i] = o.at.split(':'); p = W.byT[k][+i || 0]; } else if (o.at) p = { x: o.at[0], z: o.at[1] }; l.finish(); for (const q of l.fill(p.x * 2, p.z * 2)) void q; const t2 = performance.now(); Object.assign(l.day, o.day); g.loadMap(m, { x: p.x * 2, z: p.z * 2 }, l); l.sky(0, true); g.mode = 'play'; g.paused = false; g.ui.hud?.(true); return { world: t1 - t0, fill: t2 - t1, at: [p.x, p.z], n: l.chunks.size };
}
