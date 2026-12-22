// The Folded Peak: four terraces of snow, gusts that push you off, a ridge and the mouth of a cave.
import { GameMap, N_, dress, fence, gear, L, F, say, loot } from './kit.js';
import { SC } from './scenes.js';
import { chat } from './hub.js';

export function peak() {
  const m = new GameMap('peak', 88, 80, { theme: 'peak', seed: 1414 }); m.level = 14;
  const band = (lv, f) => m.each(0, 0, m.w, m.h, (k, x, z) => { if (x >= 0 && z >= 0 && x < m.w && z < m.h && z < f(x)) m.lv[k] = lv; });
  band(1, (x) => 60 + 2 * Math.sin(x * 0.16) + Math.sin(x * 0.47) * 0.8); band(2, (x) => 43 + 2.2 * Math.sin(x * 0.13 + 1.7) + Math.sin(x * 0.5) * 0.7); band(3, (x) => 27 + 2 * Math.sin(x * 0.17 + 0.6) + Math.sin(x * 0.43) * 0.7);
  m.blob(74, 5, 14, 8, 4); m.blob(13, 5, 13, 7.6, 4); m.blob(80, 3, 6, 4, 5);
  // pillars, the ice lake and a melt-water stream
  m.blob(72, 68, 3, 2.6, 1); m.blob(72, 68, 1.9, 1.6, 2); m.blob(81, 37, 3.2, 2.8, 3); m.blob(81, 37, 2, 1.7, 4); m.blob(5.6, 38, 3, 2.7, 3); m.blob(5.6, 38, 1.9, 1.7, 4); m.blob(12, 52.6, 8.6, 4.6, -1); m.blob(12.4, 52.4, 1.9, 1.5, 1); m.river([[52, 82], [54, 74], [51, 66], [54, 62.6]], 2.6); m.bridge(49.4, 71, 7.4, 2.5, 0); m.blob(54, 61, 3, 1.7, -1);
  // two honest stairs
  m.land(24, 56, 9, 4, 1); m.land(24, 60, 9, 6, 0); m.ramp(27, 60, 3, 3.2, N_, 0); m.land(9, 24, 9, 4, 3); m.land(9, 28, 9, 6, 2); m.ramp(12, 28, 3, 3.2, N_, 2);
  m.path([[43, 81], [43, 74], [38, 69], [31, 67], [28.5, 64], [28.5, 56], [34, 52.4], [46, 52], [58, 51.6], [68, 49]], 1.6); m.path([[43, 74], [54, 72.2], [64, 71], [72, 73]], 1.3); m.path([[68, 40], [58, 36], [46, 35.6], [32, 36], [20, 35], [13.5, 32], [13.5, 25], [18, 20.6], [30, 19.6], [43, 20.6], [54, 19], [62, 14], [62, 9]], 1.6);
  // ink lines on the steps
  m.ink([[60, 41.6], [64, 38.4], [70, 38], [76, 39.6], [80, 42.6], [82, 46]], 0.75); m.ink([[-1, 21], [4, 19.6], [8, 16.4], [10, 13.6], [18, 13.2], [26, 12.6], [30, 8], [31, -1]], 0.72); m.ink([[58, -1], [59, 6], [58, 12], [66, 14.8], [74, 14.2], [82, 14.6], [89, 13]], 0.72);
  // what is left of the trail
  for (const [n, x, z, r, s] of [['tent', 36.4, 72, 0.5, 1], ['tent', 47, 75.4, -0.6, 0.9], ['log', 40.6, 71.6, 0.3, 1], ['log', 38.4, 74.8, 2, 1], ['sack', 34.6, 73.4, 0, 1], ['lumber', 33, 70.6, 0.2, 0.9], ['scaffold', 63.6, 45.6, 0.3, 0.8], ['ladder', 70.6, 46.8, 0, 0.9], ['rubble', 66.4, 45.4, 0.4, 0.6], ['rubble_l', 69.6, 44.4, 1, 0.6], ['obelisk', 47.6, 17, 0, 1], ['obelisk', 38.4, 17, 0, 1], ['bench', 43, 17.4, 0, 1], ['sign', 26.4, 65.6, 0.2, 0.85], ['post_lantern', 26, 58, 0, 0.85], ['post_lantern', 31, 58, 0, 0.85], ['post_lantern', 58.8, 14.8, 0, 0.85], ['post_lantern', 65.4, 14.8, 0, 0.85], ['flag_blue', 40, 77, 0, 0.9], ['flag_red', 46, 77.6, 0, 0.9]]) m.prop(n, x, z, { r, s });
  m.prop('campfire', 39.6, 73.4); m.ent('deco', 39.6, 73.4, { fx: 'fire', h: 0.4, lum: [0.5, 0.26, 0.08, 8] }); m.prop('mine', 62, 7.4, { s: 0.92 }); fence(m, 34, 56.4, 42, 56.8, 'fence_wood', 2, { gap: [0.6, 0.12] }); fence(m, 44, 24.8, 54, 24, 'fence_wood');
  for (const [x, z, s] of [[24, 8, 1.1], [50, 6, 1.2], [38, 7, 1]]) m.prop('mountain_' + (x > 40 ? 'b' : 'a'), x, z, { s: 0.34 * s, col: 2.4 * s, gap: 5 });
  m.mark('start', 43, 76.4); m.mark('fromCave', 62, 12.6); m.mark('wolves', 26, 35.4); m.mark('flagSpots', 72, 68); m.clear(43, 76, 4); m.clear(43, 20, 6); m.clear(62, 12, 4); m.clear(28.5, 61, 4); m.clear(13.5, 30, 4); m.clear(46, 52, 7); m.clear(68, 44, 5); m.clear(21, 33.4, 5);
  // the wind
  m.ent('wind', 46, 51.6, { w: 22, h: 8, dir: 'S', force: 11, per: 0, id: 'w1' }); m.ent('wind', 34, 19.6, { w: 11, h: 6, dir: 'S', force: 9, per: 5, id: 'w2' }); say(m, 34.8, 52.4, 1.6, [L('galpi', '으아아, 바람! 종이는 바람에 못 이겨!', 'Waaah, the wind! Paper cannot win against wind!'), L('sera', '서 있으니까 밀리는 거야. 누우면 지나가. 접어.', 'It only pushes what stands up. Lie flat and it passes over. Fold.')]);
  // people
  m.ent('npc', 41.6, 70.2, { id_: 'climber', r: 0.4, talk: chat('climber', (g) => (g.S.flags.mountain ? L('climber', '정상이 돌아왔습니다. 이제 진짜 등반을 해야 하는군요. ……조금 귀찮습니다.', 'The summit is back. That means a real climb. ...What a bother.') : L('climber', '등반의 기본은 세 점 지지입니다. 두 손과 한 발. 종이는 네 귀퉁이 지지고요.', 'Always keep three points of contact: two hands, one foot. For paper it is four corners.'))) });
  m.ent('npc', 47, 19.6, { id_: 'bram', r: -0.6, if: (g) => !g.S.flags.bram, talk: function* (g) { yield* SC.bram(g); } });
  m.ent('npc', 40.4, 18.8, { id_: 'kingGood', r: Math.PI, still: 1, if: (g) => g.S.quests.summit?.st === 1, talk: function* (g) { yield* SC.summit(g); } });
  m.ent('mark', 36, 68.6, { name0: 'camp', id: 'mark' }); m.ent('mark', 43.2, 22.8, { name0: 'ridge', id: 'mark2' });
  m.ent('sign', 25, 66.4, { text: ['등산로. 1구간: 계단. 2구간: 바람길 (납작하게 지나갈 것). 3구간: 계단 분실. 정상: 분실.', 'Trail. Section 1: stairs. Section 2: windy pass (go flat). Section 3: stairs missing. Summit: missing.'] }); say(m, 66.8, 47.2, 1.8, [L('galpi', '계단이 여기서 끊겼어. 위에 잉크 선도 있네. 가장자리에서 한 번 펼쳐야겠다.', 'The stairs break off here. And there is an ink line above. We will have to unfold once at the rim.')]);
  // flags for the climber
  [[72, 67.8], [5.6, 37.8], [81, 36.8]].forEach(([x, z], i) => { const k = 'pflag' + (i + 1); m.ent('sign', x, z, { id: 'fl' + i, model: 'plate', s: 0.55, flat: 1, glow: 0xff8a6a, useR: 2, verb: ['깃발 꽂기', 'Plant the flag'], need: (g) => g.S.quests.flags?.st === 1 && !g.S.flags[k], use: (g, q) => { g.S.flags[k] = 1; g.sfx('switch', q); g.combat.ring(q.x, q.dy, q.z, 3, 0xff8a6a, 0.5); g.track('flag'); g.addEnt({ type: 'deco', x: q.x, z: q.z, model: 'flag_red', s: 0.9, key: 'df' + i }); } }); m.ent('deco', x, z, { model: 'flag_red', s: 0.9, if: (g) => !!g.S.flags[k] }); });
  // treasure
  m.ent('shard', 12.4, 52.2, { id: 'sh1' }); m.ent('shard', 10, 4.4, { id: 'sh2' }); m.ent('shard', 81.4, 2.6, { id: 'sh3' });
  m.ent('chest', 70, 75.6, { id: 'c1', loot: loot(15, 2, { k: 'a' }) }); m.ent('chest', 80.4, 54.6, { id: 'c2', loot: loot(15, 2, { gem: 4 }) }); m.ent('chest', 18, 4.6, { id: 'c3', gold: 1, loot: { gold: 900, gem: 6, item: gear(16, 3, { k: 'w' }) } }); m.ent('chest', 72, 5.4, { id: 'c4', loot: loot(16, 3, { k: 'c' }) }); m.ent('chest', 35.6, 33, { id: 'c5', loot: { gold: 420, pot: 1 } }); m.ent('chest', 4.6, 66, { id: 'c6', dim: '2D', loot: loot(15, 2, { k: 'w' }) }); m.ent('chest', 13.6, 21.6, { id: 'c7', gold: 1, guard: 'stair', loot: { gold: 760, gem: 5, item: gear(16, 3, { k: 'a' }) } });
  for (const [x, z, k] of [[34, 74.6, 'box'], [48.6, 77, 'barrel'], [62, 47.4, 'crates'], [57.8, 11.4, 'barrel'], [66.6, 11, 'box'], [22, 57, 'barrel_small'], [80, 63, 'box']]) m.ent('crate', x, z, { model: k });
  const e = (kind, x, z, n, o) => m.ent('enemy', x, z, { kind, n, ...o }); e('frogBlue', 24, 71, 2); e('slimeIce', 34, 63.6, 3); e('wolfIce', 62, 67, 2); e('frogBlue', 78, 72, 2); e('craneBlue', 30, 52, 2); e('slimeIce', 62, 54.6, 2); e('wolfIce', 76, 52, 3); e('frogBlue', 21, 49.6, 1); e('wolfIce', 26, 35.4, 3); e('wolfIce', 50, 36.6, 2); e('craneBlue', 58, 33, 2); e('golemRock', 72, 33, 1); e('frogBlue', 40, 38, 2); e('craneBlue', 23, 17, 2); e('slimeIce', 53, 21.4, 3); e('golemRock', 75, 19.6, 1, { elite: '2D', once: 1, id: 'el1' }); e('frogBlue', 14, 71, 1); e('wolfIce', 72, 9.6, 2);
  m.ent('arena', 21, 33.4, { id: 'stair', sw: 'stair', r: 4.8, waves: [[{ k: 'wolfIce', n: 3 }], [{ k: 'frogBlue', n: 2 }, { k: 'craneBlue', n: 2 }], [{ k: 'wolfIce', n: 1, elite: '3D', s: 1.1 }, { k: 'slimeIce', n: 3 }]] });
  m.ent('exit', 43, 79.1, { to: 'hub', at: 'fromPeak', dir: 'S', w: 3.6, h: 1.6, name: ['이음새 마을', 'Seam Village'] }); m.ent('exit', 62, 10.2, { to: 'cave', at: 'start', dir: 'N', w: 3, h: 1.4, name: ['얼음 뱃속', 'The Ice Belly'], need: F('bram'), why: ['동굴에서 낮은 소리가 울립니다. 능선에 있는 누군가가 이쪽을 보고 있습니다.', 'A low rumble comes from the cave. Someone on the ridge is watching.'] });
  return dress(m, 'peak', { tree: 0.52, small: 0.07, rock: 0.05, zones: [[8, 73, 5], [82, 77, 4], [84, 60, 4], [44, 60, 4], [84, 46, 3], [48, 42, 4], [38, 29.6, 4], [3, 27, 3], [34, 12, 3], [84, 26, 4]] }).build();
}
