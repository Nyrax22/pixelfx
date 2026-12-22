// The Ice Belly: round caverns, falling icicles, a windy chasm and the golem that ate a mountain.
import { Dungeon, crust, door, gear, L, say, loot } from './kit.js';
import { SC } from './scenes.js';

export function cave() {
  const m = new Dungeon('cave', 78, 76, { theme: 'cave', seed: 1616, soft: 2, wob: 0.26 }); m.level = 16;
  const tunnel = (...pts) => m.river(pts, 4.3, 0);
  // caverns and the throats between them
  m.blob(39, 66, 8.4, 5.4); m.land(37, 68, 4, 5); m.blob(39, 47.6, 11, 7.6); m.blob(12.6, 46.6, 9.4, 8.6); m.blob(65.4, 46.6, 9.2, 8.4); m.blob(39, 27, 10, 6.2); m.blob(12.6, 23, 8.4, 7.4); m.blob(65.4, 22.6, 8.4, 7.4); m.blob(39, 10.4, 13.6, 9.2); m.blob(11.6, 68, 6.4, 4.8); m.blob(66.4, 68, 6.4, 4.8);
  tunnel([39, 62], [38, 57], [39, 53]); tunnel([29, 48], [24, 49], [20, 47.4]); tunnel([49, 48], [54, 49], [58, 47.4]); tunnel([39, 41], [40, 36.6], [39, 32]); tunnel([12.6, 39], [11.6, 34], [12.6, 29.6]); tunnel([65.4, 39], [66.4, 34], [65.4, 29.4]); tunnel([39, 22], [39, 19]); tunnel([12, 54], [11, 59], [11.6, 64]); tunnel([66, 54], [67, 59], [66.4, 64]);
  // the west cavern: a chasm with a pillar in the middle
  m.chasm(12.4, 46.4, 6.8, 5.8, { wob: 0.1 }); m.blob(12.4, 46.4, 1.9, 1.6, 0, { wob: 0.06 }); m.blob(16, 46.4, 1.7, 1.5, 0, { wob: 0.06 }); m.inkRing(12.4, 46.4, 3.55, 0.6);
  m.chasm(11.6, 59.6, 3, 2.6, { wob: 0.05 }); m.chasm(67, 59.6, 3, 2.6, { wob: 0.05 }); m.ink([[63, 59.8], [70.6, 59.8]], 0.62, false); m.blob(67, 59.8, 1.8, 1.7, 0, { wob: 0.05 });
  // the east cavern: a shelf of ice
  m.blob(69.6, 42.4, 4.4, 3.4, 1, { only: 0 }); m.blob(60.2, 50.6, 3.2, 2.4, 1, { only: 0 }); m.inkRing(65.6, 50.4, 1.9, 0.55); m.blob(33.6, 44, 3.6, 2.4, 1, { only: 0 }); m.blob(16.6, 19.4, 3.4, 2.6, 1, { only: 0 }); m.blob(16.8, 18.8, 1.8, 1.4, 2, { only: 1 });
  // combs of ink across the drip tunnel
  for (const z of [37.4, 34.6, 31.8]) m.ink([[8, z], [16.6, z + 0.2]], 0.55, false);
  crust(m, { ice: 0.3, tint: [0.62, 0.82, 1.05] });
  // what the mountain left behind
  for (const [n, x, z, r, s] of [['scaffold', 33.4, 65, 0.4, 0.7], ['ladder', 45.4, 63.4, 0, 0.9], ['lumber', 34.4, 68.6, 0.3, 0.9], ['wheelbarrow', 44.6, 67.6, -0.6, 0.9], ['ribcage', 46.4, 51.4, 0.6, 1.1], ['bone_a', 44.6, 53, 0.2, 1], ['rubble', 29.8, 51.4, 0.3, 0.7], ['ribcage', 9.4, 26.4, -0.4, 1.2], ['rubble_l', 71, 26.4, 0.3, 0.8], ['tent', 60.6, 18.6, 0.6, 0.8], ['rubble', 31.4, 28.6, 0.8, 0.7]]) m.prop(n, x, z, { r, s, col: /ladder|bone/.test(n) ? 0 : undefined });
  for (const [x, z, s] of [[29.4, 46.4, 1.3], [48.6, 44.4, 1.5], [44.6, 42, 1.1], [31.4, 23.6, 1.3], [47.4, 25, 1.4], [46.6, 30.6, 1], [58, 42, 1.3], [73, 49.6, 1.4], [5, 41, 1.4], [20.4, 51, 1.2], [6, 20, 1.5], [59, 26, 1.3], [72, 19, 1.4], [27.6, 7, 1.7], [50.6, 7.6, 1.8], [29.4, 15.4, 1.3], [48.8, 15.4, 1.4]]) { m.prop('ice_spike', x, z, { s, r: x, col: 0.62 * s }); m.light(x, z + 0.6, 0x7ad8ff, 10); }
  for (const [x, z, c, r] of [[39, 65, 0xffb060, 13], [39, 47, 0x8fd8ff, 14], [12.4, 46, 0xb08aff, 13], [65, 47, 0x8fd8ff, 13], [39, 27, 0x8fd8ff, 14], [39, 10, 0x9ad0ff, 18], [11.6, 67, 0x7affd8, 11], [66.4, 67, 0x7affd8, 11], [65, 22, 0x8fd8ff, 13], [12.6, 23, 0x8fd8ff, 13]]) m.light(x, z, c, r);
  m.prop('campfire', 36, 64); m.ent('deco', 36, 64, { fx: 'fire', h: 0.4, lum: [0.5, 0.26, 0.08, 8] });
  m.mark('start', 39, 68); m.mark('fromBoss', 39, 24);
  // hazards
  m.ent('icicles', 39, 47.6, { r: 9, per: 1.7, id: 'i1' }); m.ent('icicles', 12.4, 34.6, { r: 4.6, per: 0.95, n: 2, id: 'i2' }); m.ent('icicles', 39, 27, { r: 8, per: 2.2, id: 'i3' }); m.ent('wind', 12.4, 46.4, { w: 14, h: 11, dir: 'S', force: 10, per: 5.2, id: 'w1' }); m.ent('wind', 39.4, 37, { w: 4.4, h: 7, dir: 'S', force: 12, id: 'w2' });
  say(m, 39, 53.4, 2, [L('sera', '천장을 봐. 고드름이 떨어질 자리에 동그라미가 생겨. 주황색이면 접어서 피해.', 'Watch the ceiling. A circle shows where an icicle will land. Orange means you can fold to dodge it.')], { need: (g) => !g.flat }); say(m, 19, 47.4, 2, [L('mori', '바람은 세워진 것만 미네. 돌 위에서 바람이 멎기를 기다렸다 펼치게.', 'Wind pushes only what stands. Wait on the stone until it drops, then unfold.')]); say(m, 58.4, 47.4, 1.8, [L('bram', '등이 둘이다. 하나는 펼쳐서, 하나는 접어서. 빨리빨리 켜야 안 꺼진다.', 'Two lights. One open, one folded. Be quick or the first goes out.')]);
  // switches
  m.ent('crystal', 12.4, 46, { id: 'cA', sw: 'A', dim: '3D' }); m.ent('crystal', 70.6, 42, { id: 't1', sw: 't1', dim: '3D', timer: 9 }); m.ent('crystal', 65.6, 50.4, { id: 't2', sw: 't2', dim: '2D', timer: 9 }); door(m, 66, 35.6, { id: 'gE', sw: ['t1', 't2'], w: 6, side: 'rock', tint: [0.62, 0.82, 1.05] }); m.ent('crystal', 65.4, 18.4, { id: 'cB', sw: 'B' }); door(m, 39.4, 34.4, { id: 'mid', sw: ['A', 'B'], w: 6, side: 'rock', tint: [0.62, 0.82, 1.05] });
  m.ent('arena', 65.4, 23.4, { id: 'geode', sw: 'geode', r: 4.6, waves: [[{ k: 'slimeIce', n: 3 }, { k: 'wolfIce', n: 1 }], [{ k: 'golemRock', n: 1 }, { k: 'frogBlue', n: 2 }], [{ k: 'golemRock', n: 1, elite: '3D' }, { k: 'slimeIce', n: 2 }]] });
  m.ent('mark', 42.6, 64.4, { name0: 'mouth', id: 'mark' }); m.ent('mark', 35.4, 29.4, { name0: 'deep', id: 'mark2' });
  m.ent('sign', 42.8, 69.4, { text: ['광부의 쪽지: 이 동굴은 숨을 쉰다. 그리고 배에서 소리가 난다. 나는 퇴직한다.', "A miner's note: this cave breathes. And its stomach rumbles. I quit."] });
  // treasure
  m.ent('shard', 11, 68.6, { id: 'sh1' }); m.ent('shard', 16.8, 18.6, { id: 'sh2' }); m.ent('shard', 68.4, 68.4, { id: 'sh3' });
  m.ent('chest', 8.4, 66.6, { id: 'c1', loot: loot(17, 2, { k: 'c', gem: 3 }) }); m.ent('chest', 64, 66.4, { id: 'c2', loot: loot(17, 2, { k: 'a' }) }); m.ent('chest', 8.4, 20.4, { id: 'c3', gold: 1, loot: { gold: 1100, gem: 7, item: gear(18, 3, { k: 'w' }) } }); m.ent('chest', 70.4, 22, { id: 'c4', gold: 1, guard: 'geode', loot: { gold: 1000, gem: 6, item: gear(18, 3, { k: 'a' }) } }); m.ent('chest', 32.4, 43.6, { id: 'c5', loot: loot(17, 2, { k: 'w' }) }); m.ent('chest', 60, 50.4, { id: 'c6', loot: { gold: 480, pot: 1 } }); m.ent('chest', 47.4, 28, { id: 'c7', dim: '2D', loot: loot(17, 2, { gem: 4 }) });
  for (const [x, z, k] of [[32.6, 68.4, 'barrel'], [46, 65, 'crates'], [47, 49, 'box'], [21, 44.6, 'barrel'], [57.4, 45, 'box'], [61.4, 20, 'crates'], [30.6, 26, 'barrel_small'], [14.6, 28, 'box']]) m.ent('crate', x, z, { model: k });
  const e = (kind, x, z, n, o) => m.ent('enemy', x, z, { kind, n, ...o }); e('slimeIce', 36, 50, 3); e('golemRock', 44, 46.6, 1); e('frogBlue', 26, 48.6, 2); e('wolfIce', 12.6, 53.4, 2); e('craneBlue', 6.6, 44, 2); e('slimeIce', 62, 45, 2); e('golemRock', 68, 46.6, 1); e('frogBlue', 71.4, 51, 2); e('wraith', 12, 25, 2); e('golemRock', 9.4, 23.4, 1, { elite: '2D', once: 1, id: 'el1' }); e('wolfIce', 39, 25.4, 3); e('slimeIce', 34, 24, 2); e('slimeIce', 66, 69.4, 3); e('frogBlue', 12.4, 70, 2); e('craneBlue', 54, 49, 2);
  m.ent('bossgate', 39, 11, { id: 'boss', boss: 'mountain', flag: 'mountain', r: 8.6, dz: 3, lv: 18, need: (g) => !g.S.flags.mountain, intro: SC.mountIn, outro: SC.mountOut });
  m.ent('exit', 39, 71.6, { to: 'peak', at: 'fromCave', dir: 'S', w: 3, h: 1.4, name: ['접힌 봉우리', 'The Folded Peak'] });
  return m.build();
}
