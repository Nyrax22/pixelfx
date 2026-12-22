// Windy Meadow: rolling hills, a mill, wheat, two rivers and a rock that lost its stairs.
import { GameMap, N_, E_, W_, dress, fence, gear, L, F, say, pick, loot } from './kit.js';
import { F as FX } from '../gfx/fx.js';
import { SC } from './scenes.js';
import { chat } from './hub.js';

export function meadow() {
  const m = new GameMap('meadow', 98, 60, { theme: 'meadow', seed: 311 }); m.level = 3;
  // hills
  m.blob(10, 7, 13, 8.5, 1); m.blob(7.5, 5.4, 6.6, 4.8, 2); m.blob(47, 15, 13, 9.6, 1); m.blob(46, 11.6, 8, 6, 2); m.blob(63, 28, 3.7, 3.3, 1); m.blob(63, 28, 2.5, 2.2, 2); m.blob(21.5, 17.6, 2.3, 2.1, 1); m.blob(8, 54, 9, 6, 1); m.blob(61, 58.8, 9, 3.6, 1);
  m.land(84, 0, 14, 60, 1); m.blob(84, 14, 5, 7, 1); m.blob(85, 44, 5, 8, 1); m.blob(91, 6, 8, 5.6, 2); m.blob(92, 51, 6.5, 5.6, 2);
  // water
  m.river([[34, -2], [31.4, 8], [33.6, 20], [31.6, 33], [35.6, 46], [33.6, 62]], 2.9); m.river([[74, -2], [72.6, 12], [75.4, 25], [73, 38], [76, 50], [74.6, 62]], 4.4); m.blob(45, 47, 7, 5, -1); m.blob(45, 46.6, 2.3, 1.7, 0); m.blob(74, 11.4, 1.9, 1.6, 0);
  m.bridge(28.6, 29.2, 7.6, 2.6, 0); m.bridge(71, 29.6, 1.7, 2.2, 0); m.bridge(77.3, 29.6, 1.5, 2.2, 0);
  m.ramp(45.4, 23, 2.8, 3, N_, 0); m.ramp(51.6, 16.4, 2.6, 3, N_, 1); m.ramp(82, 28.8, 3, 3, E_, 0);
  // paths
  m.path([[-1, 30.4], [8, 30.4], [18, 30.2], [28, 30.5], [40, 30.5], [54, 31.6], [64, 32.8], [71, 30.7]], 1.75); m.path([[78, 30.7], [84, 30.3], [92, 30.2], [99, 30.2]], 1.7); m.path([[46.8, 31], [46.8, 26], [46.8, 21], [52.6, 20.6]], 1.4); m.path([[18, 30.4], [18.6, 38], [19, 44]], 1.4); m.path([[55, 32], [57, 40], [58, 46]], 1.4); m.path([[42.6, 19.4], [46.8, 20.6]], 1.3);
  // ink
  m.inkRing(21.5, 17.6, 3.9, 0.7); m.ink([[80, -1], [79.4, 12], [80.6, 24], [79.8, 32], [80.8, 44], [80, 61]], 0.72); m.ink([[83, 9.4], [87, 12.2], [92, 13], [99, 12.4]], 0.7);
  // the mill
  const S = 0.84; m.prop('windmill', 45.6, 10.4, { s: S, r: 0.2 }); m.ent('deco', 45.6, 10.4, { model: 'windmill.fan', r: 0.2, s: S, y0: 7.66 * S, z0: 2.66 * S, spin: 0.8 }); m.prop('home_a', 39.6, 16.8, { s: 0.8, r: 0.35 }); m.ent('deco', 39.1, 16, { fx: 'smoke', h: 6.2 }); for (const [n, x, z, r] of [['sack', 42.4, 17, 0.2], ['sack', 43.1, 17.5, 1.2], ['sack', 42.1, 17.8, 2.2], ['wheelbarrow', 49.6, 12.6, 0.8], ['crate_open', 41, 19.6, 0.3], ['bucket_water', 47.8, 12.2, 0]]) m.prop(n, x, z, { r }); fence(m, 36, 21.4, 43, 23); fence(m, 50.6, 22.4, 57, 20.8);
  // the wheat field
  for (let j = 0; j < 7; j++) for (let i = 0; i < 13; i++) { const x = 13.6 + i * 0.95 + (j % 2) * 0.4, z = 45.6 + j * 0.95; if (Math.hypot(x - 19.4, z - 48.6) > 2.6) m.prop('wheat', x, z, { r: i * 1.7 + j, s: 0.95 }); } fence(m, 12, 44, 17.4, 44); fence(m, 21, 44, 27, 44); fence(m, 12, 44, 12, 53); fence(m, 27, 44, 27, 53); m.prop('home_b_green', 22.4, 38.6, { s: 0.8, r: -0.4 }); m.prop('lumber', 15.4, 41.6, { r: 0.3 }); m.prop('crate_food', 25.4, 41.8, { r: 0.2 }); m.prop('stall', 13.4, 40.4, { r: 0.4, s: 0.95 });
  // golem yard: an old theatre of statues
  m.stoneRound(58, 49, 5.4, 4.4); m.prop('statue_head', 52.8, 45.6, { s: 1, r: 0.4 }); m.prop('statue_ring', 63.4, 45.8, { s: 0.9, r: -0.5 }); m.prop('statue_broken', 53.6, 52.2, { s: 0.9, r: 0.9 }); m.prop('statue_column', 63, 51.4, { s: 0.9 }); m.prop('stone_pillar', 55.4, 44.8, { s: 0.9 }); m.prop('stone_pillar', 60.6, 44.8, { s: 0.9 }); m.prop('ruin', 66.4, 41.4, { s: 0.7, r: -0.4 });
  for (const [n, x, z, r] of [['sign', 26.6, 28.4, 0], ['post_lantern', 9.6, 32.8, 0], ['bench', 53, 29.6, 0.1], ['obelisk', 88, 33.8, 0], ['post_lantern', 89.6, 28.2, 0], ['post_lantern', 89.6, 32.4, 0], ['lumber', 69.6, 27.4, 0.4], ['scaffold', 68.6, 33.6, 0.3]]) m.prop(n, x, z, { r, s: 0.88 }); fence(m, 2, 28.4, 8, 28.2); fence(m, 2, 32.8, 8, 32.8);
  m.mark('start', 3.4, 30.6); m.mark('fromGrove', 94.6, 30.2); m.mark('foxes', 57.4, 11.4); m.mark('frogs', 19.4, 48.6); m.mark('golems', 58, 49); m.mark('slips', 47, 38); m.clear(4, 30.4, 3); m.clear(58, 49, 5.4); m.clear(91, 30.2, 5.4); m.clear(63, 28, 5); m.clear(21.5, 17.6, 5.2); m.clear(57, 11, 4); m.clear(45, 47, 4);
  // people
  m.ent('npc', 42.8, 18.8, { id_: 'miller', r: 0.5, talk: chat('miller', (g) => (g.S.flags.queen ? L('miller', '바람이 높은 데서 불어오니 날개가 가볍게 도는구먼! 톱밥도 신이 났어.', 'With the wind coming from up high again, the sails spin like nothing! Even the sawdust is excited.') : L('miller', '풍차는 바람을 넘겨 주는 책장이라네. 요즘은 자꾸 제자리에서 맴돌지만.', 'A windmill is a page that hands on the wind. These days it only goes round in circles.'))) });
  m.ent('npc', 18, 42.4, { id_: 'farmer', r: 0.3, talk: chat('farmer', () => L('farmer', '올해 밀은 옆으로 자라요. 아래로 안 자라는 게 어디예요.', 'The wheat grows sideways this year. At least it is not growing down.')) });
  m.ent('npc', 63, 27.7, { id_: 'sera', r: 0.2, if: (g) => !g.S.flags.sera, still: 1, talk: function* (g) { yield* SC.sera(g); } });
  // bookmarks and signs
  m.ent('mark', 8.6, 27.6, { name0: 'gate', id: 'mark' }); m.ent('mark', 57.4, 28.4, { name0: 'hill', id: 'mark2' });
  m.ent('sign', 14.4, 28.6, { text: ['↑ 고리 언덕   ↓ 밀밭   → 풍차 언덕. (누군가 아래에 작게 써 두었다: 고리는 3D에서 밟고 들어가 안에서 접을 것.)', 'North: Ring Knoll. South: wheat fields. East: Windmill Hill. (Someone added below: step over the ring in 3D, fold inside.)'] });
  m.ent('sign', 66, 34.8, { text: ['다리 공사 중. (공사하던 다리가 납작해졌습니다. 날짜는 적혀 있지 않습니다.)', 'Bridge under repair. (The bridge went flat while being repaired. There is no date.)'] });
  say(m, 58.6, 31.8, 2.2, [L('galpi', '저 바위 위에 누가 있어! 올라가는 계단은…… 역시 없네.', 'Somebody is on top of that rock! And the stairs are... gone, of course.'), L('rian', '접어서 올라가자.', 'We fold and walk up.')], { need: (g) => !g.S.flags.sera && !g.flat });
  say(m, 79, 30.6, 1.5, [L('sera', '강둑에 잉크 선이 있어. 강은 접어서, 선은 펼쳐서. 순서만 기억해.', 'There is an ink line on this bank. Fold for the river, unfold for the line. Just mind the order.')], { need: (g) => g.S.flags.sera && !g.flat });
  // treasure
  m.ent('shard', 21.5, 17.4, { id: 'sh1' }); m.ent('shard', 74, 11.3, { id: 'sh2' }); m.ent('shard', 92.4, 5.4, { id: 'sh3' });
  m.ent('chest', 7, 5, { id: 'c1', r: 0.2, loot: loot(4, 1, { gem: 1 }) }); m.ent('chest', 45, 46.2, { id: 'c2', loot: loot(4, 2, { k: 'a' }) }); m.ent('chest', 58, 45.8, { id: 'c3', gold: 1, guard: 'yard', loot: { gold: 160, gem: 3, item: gear(5, 2, { k: 'w' }) } }); m.ent('chest', 41, 9.6, { id: 'c4', r: 0.3, loot: { gold: 70, pot: 1 } }); m.ent('chest', 92.6, 50.6, { id: 'c5', r: -0.2, loot: loot(5, 2, { gem: 2 }) }); m.ent('chest', 7.4, 54, { id: 'c6', loot: loot(3, 1) });
  for (const [x, z, k] of [[24.4, 26.6, 'box'], [25.1, 27, 'barrel'], [40.4, 13.6, 'barrel'], [51.4, 10.6, 'crates'], [51, 28.8, 'box'], [16, 38.6, 'barrel'], [16.8, 38.2, 'box_small'], [66.8, 37.6, 'crates'], [87, 27, 'barrel'], [86.4, 27.8, 'box']]) m.ent('crate', x, z, { model: k });
  pick(m, 'planes', 'slip', 1, 25, 11.4, FX.page); pick(m, 'planes', 'slip', 2, 39.4, 40, FX.page); pick(m, 'planes', 'slip', 3, 67.4, 16.4, FX.page);
  // creatures
  const e = (kind, x, z, n, o) => m.ent('enemy', x, z, { kind, n, ...o }); e('slime', 16.6, 26, 2); e('slime', 24, 33.4, 3); e('crane', 26.6, 21.4, 2); e('crane', 40.4, 33.8, 2); e('slime', 41, 27, 2); e('wolf', 57, 11.4, 3); e('wolf', 65.6, 16, 2); e('wolf', 39, 7, 1); e('frog', 19.4, 48.6, 3); e('frog', 24.4, 55, 2); e('frog', 38.6, 52, 1); e('slime', 48.6, 38.4, 3); e('crane', 65.4, 39, 2); e('golem', 58, 49, 1); e('golem', 66, 47.4, 1); e('crane', 12, 14, 2); e('slime', 88, 40, 3); e('wolf', 88, 21.4, 2); e('slime', 57.4, 21, 1, { elite: '2D', once: 1, id: 'el1' });
  m.ent('trig', 57.4, 21, { id: 'tel', r: 2.6, need: (g) => !g.S.flags['meadow:el1'], run: (g) => g.hint('barrier') });
  m.ent('arena', 58, 49, { id: 'yard', r: 5, sw: 'yard', need: (g) => g.S.lvl >= 3 && !g.enemies.some((q) => !q.dead && q.type === 'golem' && Math.hypot(q.x - 116, q.z - 98) < 12), waves: [[{ k: 'slime', n: 3 }, { k: 'crane', n: 2 }], [{ k: 'wolf', n: 2 }, { k: 'frog', n: 1 }]] });
  m.ent('arena', 91, 30.2, { id: 'pass', r: 4.6, need: F('sera'), waves: [[{ k: 'crane', n: 3 }], [{ k: 'wolf', n: 2 }, { k: 'crane', n: 2 }]], *intro(g) { yield* g.scene((function* () { yield* g.talk([L('sera', '숲 입구야. ……위!', 'The grove starts here. ...Above you!')]); })()); } });
  m.ent('exit', 0.9, 30.4, { to: 'hub', at: 'fromMeadow', dir: 'W', w: 1.6, h: 3.6, name: ['이음새 마을', 'Seam Village'] }); m.ent('exit', 97.1, 30.2, { to: 'grove', at: 'start', dir: 'E', w: 1.6, h: 3.6, name: ['속삭임 숲', 'Whispering Grove'], need: F('sera'), why: ['숲길은 세라가 알고 있습니다. 풍차 언덕 동쪽 바위로 가 보세요.', 'Sera knows the way through the grove. Try the rock east of Windmill Hill.'] });
  void W_; return dress(m, 'meadow', { tree: 0.5, small: 0.2, rock: 0.03, zones: [[25, 5, 4], [38, 57, 5], [68, 5, 5], [69, 57, 5], [4, 42, 5], [82, 20, 3], [94, 20, 5], [94, 40, 5]] }).build();
}
