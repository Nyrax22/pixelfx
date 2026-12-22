// Whispering Grove: an old forest around a lake. Three wing crystals open the way to the crane nest.
import { GameMap, N_, dress, fence, gear, L, F, say, loot } from './kit.js';
import { SC } from './scenes.js';

export function grove() {
  const m = new GameMap('grove', 90, 64, { theme: 'grove', seed: 512 }); m.level = 5;
  // high ground
  m.blob(13, 13, 13.4, 10, 1); m.land(16, 7, 10, 13, 1); m.blob(10.6, 10, 7, 5.4, 2); m.blob(70, 52, 12, 8.6, 1); m.blob(40, 5, 9, 5, 1); m.blob(82, 38, 6, 5, 1); m.blob(84, 37.6, 3.6, 3, 2); m.blob(84.6, 5, 5, 5, 1);
  // lake, brook and pond
  m.blob(40, 27, 10, 6.6, -1); m.blob(36.6, 26.6, 2, 1.6, 0); m.blob(44, 27.6, 1.7, 1.4, 0); m.river([[48, 30], [54, 34], [56, 42], [52, 52], [54, 66]], 2.4); m.bridge(52.8, 42.8, 6.6, 2.5, 0); m.blob(21, 54, 9, 6, -1); m.blob(21, 55, 2, 1.7, 0); m.land(20, 46, 2.4, 6.6, 0);
  m.ramp(17, 20, 2.8, 3, N_, 0);
  // paths
  m.path([[-1, 40], [8, 40], [16, 37.6], [26, 38.6], [34, 41], [42, 44.4], [52, 44], [60, 43.4], [66, 38], [66.4, 31], [66.4, 25], [66.4, 20]], 1.75); m.path([[16, 38], [18.2, 31], [18.4, 24]], 1.4); m.path([[60, 43], [64, 47]], 1.3); m.path([[26, 39], [23, 44], [21.2, 48]], 1.3); m.plaza(45, 44, 4.6, 3.8);
  // ink
  m.ink([[26.4, 8], [26.3, 13.5], [26.4, 19.2]], 1, false); m.inkRing(70.6, 52, 5, 0.7); m.inkRing(21, 55, 3.7, 0.7);
  // the old wall that shuts off the nest
  const wall = (x0, z0, x1, z1, o) => fence(m, x0, z0, x1, z1, 'fence_stone', 2, { s: 1, ...o }); wall(52, 24, 65.2, 24); wall(67.6, 24, 90, 24); wall(52, 0, 52, 24); for (const x of [65, 67.8]) m.prop('stone_pillar', x, 24, { s: 0.9 }); m.ent('gate', 66.4, 24, { id: 'nestGate', sw: ['w1', 'w2', 'w3'], s: 0.72 });
  // a walled pocket under the cliff: jump in, find the way out
  wall(26.8, 8.4, 33, 8.4); wall(33, 8.4, 33, 19); wall(26.8, 19, 28.4, 19); wall(31.4, 19, 33, 19); m.ent('gate', 29.9, 19, { id: 'pocket', sw: 'pk', s: 0.72 }); m.ent('crystal', 31.2, 10.4, { id: 'pkc', sw: 'pk' });
  // scenery
  for (const [n, x, z, r, s] of [['statue_ring', 45, 39.4, 0, 0.8], ['stone_pillar', 40.6, 42, 0, 0.9], ['stone_pillar', 49.4, 42, 0, 0.9], ['statue_broken', 41, 47.4, 0.6, 0.8], ['log', 11.4, 42.4, 0.4, 1.1], ['log', 30, 36.6, 2.6, 1.1], ['log', 62.6, 35.4, 1, 1.1], ['post_lantern', 7, 38, 0, 0.85], ['post_lantern', 63.8, 27.6, 0, 0.85], ['post_lantern', 69, 27.6, 0, 0.85], ['obelisk', 58.4, 7, 0.2, 0.9], ['obelisk', 82.6, 14, 0.4, 0.9], ['tent', 27.6, 43.4, 0.6, 0.8], ['statue_head', 78.6, 28.4, -0.5, 0.9]]) m.prop(n, x, z, { r, s }); m.prop('campfire', 29.8, 44, { s: 0.9 }); m.ent('deco', 29.8, 44, { fx: 'fire', h: 0.4, lum: [0.5, 0.26, 0.08, 8] });
  for (let i = 0; i < 16; i++) { const a = (i / 16) * 6.283, d = 9.6 + (i % 3) * 0.7; m.prop(['ptree_b', 'puff_b', 'ptree_b'][i % 3], 72 + Math.cos(a) * d * 1.12, 11.4 + Math.sin(a) * d * (i > 1 && i < 7 ? 1.02 : 0.98), { s: 1.35, r: i, col: 0.6 }); }
  for (const [x, z] of [[66.4, 14.6], [77.6, 14.6], [68, 5], [76, 5]]) m.prop('statue_column', x, z, { s: 0.7, col: 0 }); for (const [x, z, c] of [[26, 38, 0x8fe8c0], [45, 44, 0xffe08a], [66.4, 33, 0x8fe8c0], [66.4, 22, 0xffd27a], [36.6, 26.6, 0x7ad8ff], [72, 11, 0xffe6b0], [18, 28, 0x8fe8c0], [10.6, 10, 0xffd27a], [70.6, 52, 0xffb46a]]) m.light(x, z, c, 9);
  m.mark('start', 3.6, 40.2); m.mark('fromCrypt', 3.6, 40.2); m.mark('goldie', 31, 31); m.clear(4, 40, 3); m.clear(45, 44, 5.4); m.clear(72, 11.4, 9.4); m.clear(66.4, 26, 3.4); m.clear(29.6, 13.6, 4.4); m.clear(21, 50, 3.4); m.clear(70.6, 52, 6.4); m.clear(18.4, 24.4, 2.4); m.clear(66.4, 20, 3);
  // bookmarks, signs
  m.ent('mark', 9.4, 37.4, { name0: 'edge', id: 'mark' }); m.ent('mark', 61.8, 28.8, { name0: 'nest', id: 'mark2' });
  m.ent('sign', 63.4, 25.8, { text: ['세 날개가 빛나면 둥지가 열린다. 하나는 벼랑 위, 하나는 물 위, 하나는 고리 속.', 'When three wings shine, the nest will open. One on the cliff, one on the water, one within the ring.'] }); m.ent('sign', 23.6, 46.4, { text: ['낚시 금지. (물고기가 납작해서 못 낚음.)', 'No fishing. (The fish are too flat to hook.)'] });
  say(m, 63, 41, 2.4, [L('sera', '돌담이 숲을 막고 있어. 문은 하나, 위에 날개 문양이 셋.', 'A stone wall across the forest. One gate, and three wing crests above it.'), L('galpi', '날개 결정 세 개를 깨우면 열릴 거야. 근처 어딘가에 있어!', 'Wake three wing crystals and it opens. They must be somewhere around here!')]);
  say(m, 25, 13.4, 1.4, [L('galpi', '아래에 뭔가 반짝여! 그런데 벼랑 밑에 잉크 선이 그어져 있네. 접어서는 못 가. 그냥 뛰어내리자.', 'Something shines down there! But there is an ink line along the foot of the cliff. No use folding. Let us just jump.')]);
  say(m, 62.4, 48, 1.8, [L('sera', '고리가 언덕 위에 있네. 접어서 가장자리까지, 거기서 펼쳐서 선을 넘으면 돼.', 'This ring sits on top of the hill. Fold up to the rim, then unfold there and step over the line.')]);
  // wing crystals
  m.ent('crystal', 9.6, 8.6, { id: 'w1', sw: 'w1' }); m.ent('crystal', 36.6, 26.4, { id: 'w2', sw: 'w2', dim: '2D' }); m.ent('crystal', 70.6, 51.6, { id: 'w3', sw: 'w3', dim: '3D' });
  // treasure
  m.ent('shard', 29.4, 11.4, { id: 'sh1' }); m.ent('shard', 21, 55, { id: 'sh2' }); m.ent('shard', 84.6, 4.4, { id: 'sh3' });
  m.ent('chest', 44, 27.4, { id: 'c1', loot: loot(6, 1, { gem: 2 }) }); m.ent('chest', 13.6, 7, { id: 'c2', loot: loot(6, 2, { k: 'w' }) }); m.ent('chest', 84.4, 36.6, { id: 'c3', gold: 1, loot: { gold: 240, gem: 4, item: gear(7, 3) } }); m.ent('chest', 40, 3.6, { id: 'c4', loot: loot(6, 2, { k: 'c' }) }); m.ent('chest', 45, 40.8, { id: 'c5', gold: 1, guard: 'glade', loot: { gold: 220, item: gear(6, 2, { k: 'a' }), pot: 1 } }); m.ent('chest', 29.2, 58.4, { id: 'c6', dim: '2D', loot: loot(6, 2) }); m.ent('sign', 31.4, 57, { text: ['그림으로만 있는 것은, 그림이 되어야 만질 수 있다.', 'What exists only as a drawing can only be touched by a drawing.'] });
  for (const [x, z, k] of [[13.4, 35, 'log2'], [28.4, 41, 'box'], [26.6, 45, 'barrel'], [48.4, 47.4, 'crates'], [62, 39.4, 'barrel'], [22.6, 9, 'box'], [57, 12, 'barrels'], [86, 28.6, 'barrel']]) m.ent('crate', x, z, { model: k === 'log2' ? 'barrel_small' : k });
  const e = (kind, x, z, n, o) => m.ent('enemy', x, z, { kind, n, ...o }); e('bloom', 21, 35.4, 1); e('bloom', 15, 33, 1); e('soldier', 32.4, 39, 2); e('craneBlue', 30, 22, 2); e('craneBlue', 47, 21.4, 1); e('slimeGold', 31, 31, 1); e('wolf', 24, 30, 2); e('bloom', 7.6, 13.4, 1); e('bloom', 15.4, 10.4, 1); e('crane', 20.6, 15, 2); e('frog', 13.6, 48, 2); e('frog', 29.4, 51, 1); e('soldier', 58.6, 40.6, 2); e('bloom', 63.4, 36, 1); e('golem', 70.6, 49, 1); e('soldier', 74, 54, 2); e('wolf', 76.6, 33, 3); e('craneBlue', 80, 45, 2); e('soldier', 66.6, 28.6, 1, { elite: '2D', once: 1, id: 'el1' }); e('crane', 40, 9.4, 2); e('golem', 38, 55, 1); e('bloom', 45, 57, 2);
  m.ent('trig', 28.4, 38.6, { r: 2.4, run: (g) => g.hint('shield') }); m.ent('trig', 34, 34.6, { r: 3, need: (g) => g.flat, run: (g) => g.hint('splash') });
  m.ent('arena', 45, 44, { id: 'glade', sw: 'glade', r: 4.7, waves: [[{ k: 'soldier', n: 3 }], [{ k: 'soldier', n: 2 }, { k: 'craneBlue', n: 2 }], [{ k: 'soldier', n: 1, elite: '3D' }, { k: 'wolf', n: 2 }]], *intro(g) { yield* g.talk([L('galpi', '병정들이 숨어 있었어! 정면은 방패야. 접거나 뒤로 돌아가!', 'Soldiers in hiding! Their shields face front. Fold, or get behind them!')]); } });
  m.ent('bossgate', 72, 11.4, { id: 'boss', boss: 'craneQueen', flag: 'queen', r: 8.6, dz: 3.4, lv: 7, need: (g) => !g.S.flags.queen, intro: SC.queenIn, outro: SC.queenOut });
  m.ent('exit', 0.9, 40.2, { to: 'meadow', at: 'fromGrove', dir: 'W', w: 1.6, h: 3.6, name: ['바람 들판', 'Windy Meadow'] });
  void F; return dress(m, 'grove', { tree: 0.86, small: 0.26, rock: 0.05, edge: 1.1, zones: [[8, 28, 5], [6, 55, 6], [44, 35.4, 4], [36, 50, 4], [60, 58, 5], [80, 58, 5], [58, 18, 4], [86, 20, 4], [84, 47, 4], [24, 25, 4], [46, 15, 4], [54, 14, 3]] }).build();
}
