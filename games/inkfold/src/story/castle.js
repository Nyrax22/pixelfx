// The Flat Castle: everything learned on the way here, one hall after another, and the king at the end.
import { Dungeon, door, gear, L, say, loot, reset } from './kit.js';
import { SC } from './scenes.js';

export function castle() {
  const m = new Dungeon('castle', 78, 86, { theme: 'castle', seed: 2222 }); m.level = 22;
  // south to north: gatehouse, great hall with two wings, court, two treasuries, throne room
  m.room(30, 74, 16, 10, { carpet: [37, 74, 2, 10] }); m.room(36, 68, 4, 6, { carpet: [37, 68, 2, 6] }); m.room(24, 52, 28, 16, { carpet: [37, 52, 2, 16] });
  m.room(18, 58, 6, 4); m.room(4, 50, 14, 18); m.room(8, 68, 4, 4); m.room(6, 72, 8, 8); m.room(52, 58, 6, 4); m.room(58, 48, 14, 20);
  m.room(36, 46, 4, 6, { carpet: [37, 46, 2, 6] }); m.room(20, 30, 36, 16, { carpet: [37, 30, 2, 16] }); m.room(4, 30, 12, 16); m.room(60, 30, 12, 16); m.room(16, 36, 4, 4); m.room(56, 36, 4, 4); m.room(36, 24, 4, 6, { carpet: [37, 24, 2, 6] }); m.room(20, 2, 36, 22, { carpet: [36.5, 5, 3, 19] });
  // pits and ink
  m.hole(16, 36, 4, 4); m.hole(56.4, 36, 3.2, 4); m.land(57, 37, 2, 2, 0); m.ink([[58, 35.6], [58, 40.4]], 0.62, false);
  m.hole(59.4, 50, 11.2, 11); m.land(62.4, 52.4, 2.6, 2.6, 0); m.land(66.8, 55.6, 2.6, 2.6, 0); m.ink([[59, 54], [70.8, 54]], 0.62, false); m.ink([[68.1, 48], [68.1, 62]], 0.62, false); for (const z of [63, 65.4]) m.ink([[58, z], [72, z]], 0.55, false);
  m.inkRing(11, 58.6, 2.3, 0.6);
  // galleries
  m.land(24, 52, 7, 5, 1); m.land(45, 52, 7, 5, 1); m.ramp(27, 57, 2, 3, 1, 0); m.land(4, 50, 14, 4, 1); m.land(20, 30, 6, 5, 1); m.land(50, 30, 6, 5, 1); m.land(4, 30, 5, 5, 1); m.land(4, 30, 2.6, 2.6, 2);
  m.walls({ kinds: ['wall', 'wall', 'wall', 'wall_pillar', 'wall_window', 'wall'], torch: 0.24, banner: 0.24, banners: ['banner_red', 'banner_big', 'banner_shield'], lcol: 0xffb060, lr: 13 });
  // furniture: everything here is a little too low
  for (const [n, x, z, r, s] of [['pillar_banner', 33, 60, 0, 0.95], ['pillar_banner', 43, 60, 0, 0.95], ['pillar_banner', 33, 65.6, 0, 0.95], ['pillar_banner', 43, 65.6, 0, 0.95], ['pillar', 32.6, 77, 0, 0.9], ['pillar', 43.4, 77, 0, 0.9], ['pillar', 32.6, 81.6, 0, 0.9], ['pillar', 43.4, 81.6, 0, 0.9], ['table_long', 7, 62.4, Math.PI / 2, 0.9], ['table_long', 14.6, 62.4, Math.PI / 2, 0.9], ['stool', 7, 64, 0, 0.8], ['stool', 14.6, 64, 0, 0.8], ['stool', 15.6, 60.8, 0, 0.8], ['shelves', 5.6, 72.4, 0, 1], ['trunk', 12.4, 74, -0.4, 0.9], ['sword_shield', 26, 52.6, 0, 1], ['column', 24.8, 38, 0, 1], ['column', 24.8, 43, 0, 1], ['column', 51.2, 38, 0, 1], ['column', 51.2, 43, 0, 1], ['statue_broken', 29, 32.4, 0.2, 0.7], ['statue_broken', 47, 32.4, -0.2, 0.7], ['shelves', 14, 31, 0, 1], ['table_cards', 68.6, 42.6, 0.4, 0.9], ['bed', 70, 32, 0, 0.9], ['trunk', 66, 31.4, 0, 0.9], ['altar_candles', 38, 4, 0, 1.2]]) m.prop(n, x, z, { r, s });
  for (const [x, z] of [[25, 7], [25, 13], [25, 19], [51, 7], [51, 13], [51, 19]]) { m.prop('pillar_banner', x, z, { s: 1 }); m.light(x + (x < 38 ? 1.6 : -1.6), z + 1, 0xffb060, 13); } m.stone(33, 3, 10, 4);
  for (const [x, z, c, r] of [[38, 78, 0xffb060, 14], [38, 60, 0xffc080, 17], [11, 58, 0xffb060, 14], [65, 50, 0xffb060, 12], [65, 66, 0xffb060, 13], [38, 38, 0xffc080, 18], [28, 40, 0xffb060, 12], [48, 40, 0xffb060, 12], [10, 40, 0xc8a0ff, 12], [66, 38, 0xc8a0ff, 13], [38, 12, 0xffd0a0, 20], [10, 76, 0x8fd8ff, 10]]) m.light(x, z, c, r);
  m.mark('start', 38, 81.6); m.mark('fromBoss', 38, 26);
  // west wing: three lights before the bell runs out
  m.ent('crystal', 6, 51.8, { id: 't1', sw: 't1', dim: '3D', timer: 13 }); m.ent('crystal', 11, 58.6, { id: 't2', sw: 't2', dim: '2D', timer: 13 }); m.ent('crystal', 15.6, 66.4, { id: 't3', sw: 't3', dim: '3D', timer: 13 }); door(m, 10, 69, { id: 'cell', sw: ['t1', 't2', 't3'] }); m.ent('crystal', 10, 77.4, { id: 'cA', sw: 'A' });
  // east wing: a floor that is mostly missing, then spikes between ink lines
  let n = 0; for (const [z, ph] of [[64.2, 0]]) for (let x = 59; x < 72; x += 1.9) m.ent('spikes', x, z, { per: 2.4, ph: ph + (n & 1) * 1.2, id: 'sp' + n++ }); for (const x of [59, 60.9, 62.8, 64.7, 66.6, 68.5, 70.4]) m.ent('spikes', x, 66.7, { per: 2.4, ph: 0.6 + (n & 1) * 1.2, id: 'sp' + n++ });
  m.ent('crystal', 70.6, 48.9, { id: 'cB', sw: 'B' }); door(m, 38, 49, { id: 'mid', sw: ['A', 'B'] });
  // the court
  m.ent('arena', 38, 38, { id: 'court', sw: 'court', r: 6.4, waves: [[{ k: 'soldierBlack', n: 4 }], [{ k: 'craneInk', n: 3 }, { k: 'skMage', n: 1 }, { k: 'wraith', n: 1 }], [{ k: 'soldierBlack', n: 1, elite: '2D' }, { k: 'soldierBlack', n: 1, elite: '3D' }, { k: 'golemRock', n: 1 }]] }); door(m, 38, 27, { id: 'last', sw: 'court' });
  m.ent('mark', 34.6, 58.4, { name0: 'hall', id: 'mark' }); m.ent('mark', 42, 32.6, { name0: 'throne', id: 'mark2' });
  m.ent('sign', 41.4, 75.4, { text: ['성내 규칙: 천장 등을 갈 때에도 눕는 자세를 유지할 것.', 'House rule: remain lying down even when changing the ceiling lamps.'] }); m.ent('sign', 20.4, 61, { s: 0.8, text: ['만찬 순서: 등불 셋을 열세 셈 안에. 펼치고, 접고, 다시 펼치고.', 'Order of dinner: three lights within thirteen counts. Open, folded, open again.'] });
  say(m, 57, 60, 1.8, [L('mori', '바닥 대부분이 여백이로군. 줄은 디딤돌 위에서만 넘을 수 있겠네.', 'Most of this floor is margin. The lines can only be crossed on the stones.')]); say(m, 38, 30.8, 1.6, [L('galpi', '이 문 너머야. 늘 누워 있던 자리.', 'Beyond this door. Where he always lay.'), L('rian', '준비됐어?', 'Ready?'), L('galpi', '……응. 이번엔 인사부터 할 거야.', '...Yes. This time I will start with hello.')], { need: (g) => !g.flat && !g.inCombat && !!g.sw.court });
  // treasure
  m.ent('shard', 5.4, 31.4, { id: 'sh1' }); m.ent('shard', 63.7, 53.7, { id: 'sh2' }); m.ent('shard', 70, 44, { id: 'sh3' });
  m.ent('chest', 13, 44, { id: 'c1', gold: 1, loot: { gold: 1900, gem: 9, item: gear(24, 3, { k: 'w' }) } }); m.ent('chest', 7, 38.6, { id: 'c2', loot: loot(23, 3, { k: 'a' }) }); m.ent('chest', 64, 32, { id: 'c3', gold: 1, loot: { gold: 1800, gem: 9, item: gear(24, 3, { k: 'c' }) } }); m.ent('chest', 48.6, 53.4, { id: 'c4', loot: loot(23, 2, { gem: 5 }) }); m.ent('chest', 28, 53, { id: 'c5', dim: '2D', loot: loot(23, 3, { k: 'c' }) }); m.ent('chest', 53, 31.6, { id: 'c6', loot: { gold: 900, pot: 1 } }); m.ent('chest', 8, 78.4, { id: 'c7', loot: loot(23, 3, { k: 'a' }) });
  for (const [x, z, k] of [[31.4, 75, 'barrel'], [45, 82.6, 'box'], [25, 66.4, 'crates'], [51, 66.8, 'barrel'], [17, 51.4, 'keg'], [16.4, 60, 'barrel_small'], [21, 45, 'barrels'], [55, 45, 'box'], [12.6, 31.4, 'box'], [71, 38, 'barrel'], [12.6, 79, 'keg']]) m.ent('crate', x, z, { model: k });
  const e = (kind, x, z, c, o) => m.ent('enemy', x, z, { kind, n: c, ...o }); e('soldierBlack', 38, 64, 2); e('craneInk', 38, 56, 2); e('soldierBlack', 30, 62, 1); e('skMage', 48, 62, 1); e('soldierBlack', 8, 56, 2); e('wraith', 14, 57, 2); e('craneInk', 65, 49.4, 2); e('skRogue', 61, 62, 1); e('skRogue', 69.6, 62, 1); e('soldierBlack', 25, 40, 2); e('skMage', 23, 32, 1); e('skRogue', 53, 33.6, 1); e('wraith', 50, 40, 2); e('golemRock', 10, 40.6, 1, { elite: '3D', once: 1, id: 'el1' }); e('soldierBlack', 66, 38, 3); e('craneInk', 66, 43, 2);
  m.ent('bossgate', 38, 13, { id: 'boss', boss: 'king', flag: 'king', r: 9.6, dz: 5, lv: 24, need: (g) => !g.S.flags.king, intro: SC.kingIn, outro: SC.kingOut });
  m.ent('exit', 38, 83.1, { to: 'gate', at: 'fromCastle', dir: 'S', w: 3, h: 1.4, name: ['납작성 앞길', 'Road to the Castle'] });
  void reset; return m.build();
}
