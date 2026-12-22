// The little diorama behind the title. It folds and unfolds by itself.
import { GameMap, N_, dress } from './kit.js';
export function titleMap() {
  const m = new GameMap('title', 40, 26, { theme: 'dawn', seed: 77 }); m.level = 1; m.noTravel = true;
  m.blob(9, 5, 9, 5.4, 1); m.blob(7, 4, 5, 3, 2); m.blob(31, 6, 8, 5.5, 1); m.blob(34, 4.5, 4.4, 2.8, 2); m.river([[21, -2], [20, 5], [23, 11], [19, 17], [21, 28]], 3); m.bridge(18, 14.6, 7, 2.2, 0); m.ramp(12, 9, 2.6, 3, N_, 0); m.ramp(27, 10, 2.6, 3, N_, 0);
  m.path([[-1, 17], [8, 16], [16, 15.7], [26, 15.7], [34, 17], [42, 16]], 1.7); m.path([[13.300, 16], [13.300, 12]], 1.3); m.path([[28.300, 15.700], [28.300, 13]], 1.3); m.ink([[3, 21], [8, 22.500], [13, 21], [16, 23]], 0.6);
  m.prop('windmill', 9.500, 5.500, { s: 0.82, r: 0.25 }); m.ent('deco', 9.500, 5.500, { model: 'windmill.fan', r: 0.25, s: 0.82, y0: 7.66 * 0.82, z0: 2.66 * 0.82, spin: 0.7 }); m.prop('home_a_red', 29.500, 5.500, { s: 0.8, r: -0.3 }); m.prop('home_b', 34, 11.500, { s: 0.8, r: -0.5 }); m.prop('home_a_yellow', 5, 12.500, { s: 0.8, r: 0.4 }); m.prop('well', 25.500, 19, { s: 0.8 }); m.prop('sign', 16, 17.300, { s: 0.85, r: 0.3 });
  m.ent('chest', 35, 4.500, { r: -0.3 }); m.ent('npc', 15.700, 14.400, { id_: 'galpi', r: 0.3 }); for (const [w, x, z, r] of [['sera', 17.800, 18.200, -0.4], ['mori', 13.300, 18, 0.35], ['bram', 17.400, 15.300, -0.35]]) m.ent('npc', x, z, { id_: w, r, still: 1 });
  m.mark('start', 15.500, 16.600); m.clear(15.500, 17, 5); m.ent('enemy', 24.500, 12, { kind: 'slime', n: 2 }); return dress(m, 'meadow', { tree: 0.7, small: 0.2, zones: [[38, 20, 6], [2, 6, 3]] }).build();
}
