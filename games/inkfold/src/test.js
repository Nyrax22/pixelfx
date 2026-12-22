// Development scenes, opened with ?test=...
import { GameMap, N_, E_, S_, W_ } from './world/map.js';
import { COL } from './world/props.js';
import { newState } from './rpg/state.js';
import { input } from './core/input.js';
import { ORDER } from './data/heroes.js';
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
