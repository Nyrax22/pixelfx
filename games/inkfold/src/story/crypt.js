// The Buried Library: a reading room with two wings, a sealed stair and the librarian at the bottom.
import { Dungeon, gear, L, F, say, loot, reset } from './kit.js';
import { SC } from './scenes.js';

export function crypt() {
  const m = new Dungeon('crypt', 78, 76, { theme: 'crypt', seed: 1010 }); m.level = 10;
  // rooms
  m.room(32, 2, 12, 8, { carpet: [37, 2, 2, 8] }); m.room(36, 10, 4, 4, { carpet: [37, 10, 2, 4] }); m.room(26, 14, 24, 14, { carpet: [37, 14, 2, 14] }); m.room(20, 18, 6, 4); m.room(50, 14, 6, 4);
  m.room(4, 14, 16, 14); m.room(10, 28, 4, 4); m.room(4, 32, 16, 12); m.room(56, 14, 18, 16); m.room(63, 30, 4, 4); m.room(56, 34, 18, 12); m.room(36, 28, 4, 6, { carpet: [37, 28, 2, 6] }); m.room(26, 34, 24, 12, { carpet: [37, 34, 2, 12] }); m.room(20, 38, 6, 4); m.room(50, 38, 6, 4); m.room(36, 46, 4, 6, { carpet: [37, 46, 2, 6] }); m.room(24, 52, 28, 22, { carpet: [36.5, 52, 3, 14] });
  // hidden rooms behind bottomless gaps
  m.room(4, 2, 14, 6); m.room(60, 2, 14, 6); m.room(4, 54, 12, 10); m.room(60, 54, 14, 10);
  m.room(8, 8, 4, 6); m.hole(8, 9, 4, 4); m.room(64, 8, 4, 6); m.hole(64, 8.6, 4, 4.8); m.room(8, 44, 4, 10); m.hole(8, 45, 4, 8); m.land(9, 48, 2, 2, 0); m.room(65, 46, 4, 8); m.hole(65, 47, 4, 6);
  // east wing: a floor that fell in, with stepping stones
  m.hole(56, 18.2, 18, 8.8); m.land(60, 19.4, 2.6, 2.4, 0); m.land(67.6, 19.4, 2.6, 2.4, 0); m.land(63.6, 23.4, 2.8, 2.4, 0); m.ink([[64.9, 14], [64.9, 24.6], [64.9, 24.8]], 0.7, false); m.ink([[56, 24.6], [65, 24.6], [74, 24.6]], 0.7, false);
  // raised galleries
  m.land(26, 14, 7, 5, 1); m.ramp(29, 19, 2, 3, 1, 0); m.land(4, 32, 16, 3.4, 1); m.land(44, 34, 6, 3.4, 1);
  m.walls({ torch: 0.26, banner: 0.12, banners: ['banner_shield', 'banner_tall'], lcol: 0xffa050, lr: 13 });
  // furniture
  for (const [n, x, z, r, s] of [['shelves', 44, 16.2, 0, 1], ['shelves', 47, 16.2, 0, 1], ['shelves', 41.4, 16.2, 0, 1], ['table_long', 44.6, 22.6, 0, 0.9], ['table_long', 31, 25, 0, 0.9], ['chair', 43, 24, 0.2, 0.9], ['chair', 46, 21, 3, 0.9], ['shelves', 28, 15.4, 0, 1], ['candles', 44.4, 20.6, 0, 1], ['trunk', 48.4, 26, -0.6, 0.9], ['pillar', 34.4, 21, 0, 0.9], ['pillar', 41.6, 21, 0, 0.9], ['pillar', 34.4, 26.6, 0, 0.9], ['pillar', 41.6, 26.6, 0, 0.9], ['column', 33.6, 5, 0, 0.8], ['column', 42.4, 5, 0, 0.8], ['rubble', 33.6, 8.6, 0.4, 0.6], ['shelves', 28, 44, Math.PI, 1], ['shelves', 31, 44, Math.PI, 1], ['shelves', 45, 44, Math.PI, 1], ['shelves', 48, 44, Math.PI, 1], ['shelves', 28.6, 36, 0, 1], ['pillar', 34.4, 37, 0, 0.9], ['pillar', 41.6, 37, 0, 0.9], ['pillar', 34.4, 43, 0, 0.9], ['pillar', 41.6, 43, 0, 0.9], ['coffin', 57.8, 36, 0.2, 0.9], ['coffin_open', 71.6, 36.6, -0.3, 0.9], ['rubble_l', 58.4, 44, 0.5, 0.6], ['shelves', 6, 3.4, 0, 1], ['shelves', 9, 3.4, 0, 1], ['candle', 15, 4, 0, 1], ['shelves', 71, 3.4, 0, 1], ['altar_candles', 9.8, 55.6, 0, 0.9], ['table', 67, 57, 0, 0.8]]) m.prop(n, x, z, { r, s });
  for (const [x, z] of [[27, 56], [27, 66], [49, 56], [49, 66]]) { m.prop('pillar', x, z, { s: 1 }); m.light(x + (x < 38 ? 1.6 : -1.6), z + 0.6, 0xc080ff, 13); m.ent('deco', x + (x < 38 ? 1.3 : -1.3), z, { model: 'candles', fx: 'fire', h: 0.7, s: 0.5 }); } for (const x of [30, 33, 43, 46]) m.prop('shelves', x, 53.4, { s: 1.1 });
  for (const [x, z, c, r] of [[38, 21, 0xffb060, 16], [38, 5, 0xffa050, 12], [12, 21, 0xffa050, 13], [65, 16, 0xffa050, 12], [65, 28.6, 0x9a7aff, 12], [12, 39, 0xffa050, 13], [65, 40, 0xffa050, 13], [38, 40, 0xffb060, 15], [10, 5, 0x7ad8ff, 11], [67, 5, 0x7ad8ff, 11], [10, 59, 0x7ad8ff, 12], [67, 59, 0x7ad8ff, 12], [38, 62, 0xb07aff, 18]]) m.light(x, z, c, r);
  m.mark('start', 38, 5.4); m.mark('fromBoss', 38, 48);
  // west wing: two boxes, two plates
  m.ent('plate', 7, 17, { id: 'p1', sw: 'p1' }); m.ent('plate', 17, 17, { id: 'p2', sw: 'p2' }); m.ent('block', 10, 22, { id: 'b1' }); m.ent('block', 14, 24, { id: 'b2' }); for (const [x, z] of [[9, 19], [8, 23], [12, 20], [15, 21], [12, 25], [17, 23]]) m.prop('pillar', x, z, { s: 0.62 }); m.ent('gate', 12, 29.6, { id: 'gw', sw: ['p1', 'p2'], s: 1 }); reset(m, 12, 17.4); m.ent('trig', 12, 22, { r: 3.4, run: (g) => g.hint('block') });
  // lower west: guards on the gallery, crystal behind them
  m.ent('crystal', 12, 33.4, { id: 'cA', sw: 'A' }); m.ent('gate', 23, 40, { id: 'gA', sw: 'A', r: Math.PI / 2 });
  // lower east
  m.ent('arena', 65, 40, { id: 'stacks', sw: 'stacks', r: 4.4, waves: [[{ k: 'skMage', n: 2 }, { k: 'skeleton', n: 2 }], [{ k: 'skWarrior', n: 1 }, { k: 'skRogue', n: 2 }]] }); m.ent('crystal', 71.6, 43.6, { id: 'cB', sw: 'B', dim: '2D' }); m.ent('gate', 53, 40, { id: 'gB', sw: 'B', r: Math.PI / 2 });
  // the seal above the last stair: both seals turned from the two wings
  m.ent('gate', 38, 30.6, { id: 'mid', sw: ['A', 'B'] }); m.ent('crystal', 29.6, 41, { id: 't1', sw: 't1', dim: '2D', timer: 9 }); m.ent('crystal', 46.4, 41, { id: 't2', sw: 't2', dim: '3D', timer: 9 }); m.ent('gate', 38, 47.6, { id: 'seal', sw: ['t1', 't2'] });
  // people and signs
  m.ent('mark', 35.6, 16.4, { name0: 'hall', id: 'mark' }); m.ent('mark', 35.6, 35.8, { name0: 'deep', id: 'mark2' });
  m.ent('sign', 41.2, 18.4, { text: ['서고 안내. 서쪽: 무거운 책. 동쪽: 떨어진 바닥. 아래: 사서 (면회 불가)', 'Library guide. West: heavy volumes. East: fallen floor. Below: the librarian (no visitors).'] }); m.ent('sign', 41, 39, { text: ['두 등을 함께 켜야 문이 열립니다. 파란 등은 접힌 쪽에서, 주황 등은 펼친 쪽에서. 서두르세요.', 'Both lights must burn together to open the door. Blue from the folded side, orange from the open side. Be quick.'] });
  say(m, 58, 16, 1.6, [L('mori', '바닥이 꺼졌군. 접으면 여백일 뿐이네만, 줄이 그어져 있어. 디딤돌에서 펼쳐서 넘게.', 'The floor has fallen in. Folded, it is only a blank margin. But there are lines across it. Unfold on a stepping stone to cross them.')]); say(m, 38, 24.6, 2, [L('sera', '문에 책갈피 홈이 둘. 서쪽과 동쪽을 다 열어야 해.', 'Two slots in this door. We need both wings, west and east.')], { need: (g) => !g.flat && !g.S.flags['crypt:mid'] });
  // treasure
  m.ent('shard', 14.6, 4.4, { id: 'sh1' }); m.ent('shard', 71, 5.6, { id: 'sh2' }); m.ent('shard', 13, 61, { id: 'sh3' });
  m.ent('chest', 12, 3.6, { id: 'c1', loot: loot(11, 2, { k: 'a' }) }); m.ent('chest', 63.6, 3.6, { id: 'c2', loot: loot(11, 2, { k: 'c', gem: 2 }) }); m.ent('chest', 7.4, 60.6, { id: 'c3', gold: 1, loot: { gold: 620, gem: 6, item: gear(12, 3, { k: 'w' }) } }); m.ent('chest', 70.4, 60, { id: 'c4', gold: 1, loot: { gold: 520, gem: 4, item: gear(12, 3, { k: 'c' }) } }); m.ent('chest', 47.6, 35.6, { id: 'c5', loot: { gold: 300, pot: 1 } }); m.ent('chest', 58, 42, { id: 'c6', guard: 'stacks', loot: loot(11, 2) }); m.ent('chest', 27.6, 17, { id: 'c7', dim: '2D', loot: loot(11, 2, { k: 'w' }) });
  for (const [x, z, k] of [[42.6, 8.6, 'box'], [27.6, 26.6, 'barrel'], [28.6, 27, 'box_small'], [48, 19.6, 'barrels'], [5.6, 26.4, 'crates'], [18, 26.4, 'barrel'], [5.4, 42.6, 'box'], [18.6, 42.4, 'barrel'], [72.4, 44.4, 'barrel_small'], [73, 28.6, 'box'], [27.4, 38, 'barrel'], [61.4, 62.4, 'keg']]) m.ent('crate', x, z, { model: k });
  const e = (kind, x, z, n, o) => m.ent('enemy', x, z, { kind, n, ...o }); e('skeleton', 38, 24, 2); e('skMage', 46, 25, 1); e('slimeRed', 30, 23, 2); e('wraith', 23, 20, 1); e('skeleton', 8, 25.4, 2); e('skRogue', 60, 28.4, 2); e('wraith', 65, 20.4, 1); e('skWarrior', 8, 38, 1); e('skeleton', 15.4, 39, 2); e('skRogue', 7, 33.6, 1); e('skRogue', 17, 33.6, 1); e('slimeRed', 65, 60, 3); e('skMage', 9, 58, 1); e('wraith', 13, 57, 2); e('skWarrior', 31, 40, 1); e('skMage', 45.4, 42.6, 1, { elite: '3D', once: 1, id: 'el1' }); e('slimeRed', 41, 38, 2);
  m.ent('bossgate', 38, 62.4, { id: 'boss', boss: 'librarian', flag: 'librarian', r: 9.4, dz: 3, lv: 12, need: (g) => !g.S.flags.librarian, intro: SC.libIn, outro: SC.libOut });
  m.ent('exit', 38, 2.9, { to: 'grave', at: 'fromCrypt', dir: 'N', w: 3, h: 1.4, name: ['잠든 글자 묘지', 'Graveyard of Letters'] });
  void F; return m.build();
}
