// Graveyard of Sleeping Letters: tombs, a dark river, Mori's print shop and the way down to the library.
import { GameMap, N_, dress, fence, gear, L, F, say, pick, loot, reset } from './kit.js';
import { F as FX } from '../gfx/fx.js';
import { SC } from './scenes.js';
import { chat } from './hub.js';

export function grave() {
  const m = new GameMap('grave', 92, 66, { theme: 'grave', seed: 808 }); m.level = 8;
  // terraces: the high north-east, a mound in the west, cliffs south of the river
  m.blob(80, 9, 13, 9.4, 1); m.blob(83, 6.4, 8, 5.4, 2); m.blob(9, 30, 9, 7.4, 1); m.blob(7, 30, 4.6, 4, 2); m.land(0, 48, 34, 18, 1); m.land(58, 48, 34, 18, 1); m.blob(80, 58, 9, 6, 2); m.blob(13, 59, 8, 5, 2);
  // the river of spilled ink-water
  m.river([[-2, 42], [12, 43.4], [26, 41], [40, 43.6], [54, 42], [68, 44.4], [80, 41.6], [94, 43]], 4.2); m.blob(25, 41.6, 2.4, 1.7, 0); m.blob(69, 43.6, 2.2, 1.6, 0); m.bridge(44.8, 39.4, 2.4, 1.6, 0); m.bridge(44.8, 44.6, 2.4, 1.5, 0);
  m.ramp(70, 17, 2.8, 3, N_, 0);
  // paths
  m.path([[46, -1], [46, 8], [46, 17], [46, 28], [46, 39.6]], 1.75); m.path([[46, 45.6], [46, 52], [46, 57.6]], 1.7); m.plaza(46, 18, 6.6, 5); m.stoneRound(46, 18, 4.6, 3.4); m.path([[40, 18], [30, 18.4], [22, 17.6]], 1.4); m.path([[52, 18], [62, 24], [66, 30.6]], 1.4); m.path([[62, 23.6], [70, 22.6], [71.4, 20]], 1.3); m.path([[46, 32], [36, 33], [26, 34], [18, 31]], 1.3); m.stone(42.4, 52.4, 7.2, 6);
  // ink
  m.ink([[34.6, 47.6], [38, 49.4], [42, 49.8], [46, 49.6], [50, 49.8], [54, 49.4], [57.6, 47.6]], 0.75); m.inkRing(25, 41.6, 3.1, 0.62); m.ink([[74.8, 0], [75, 5], [73.6, 10.4], [75, 14.4], [80, 14.8], [86, 13.6], [92, 13.4]], 0.72);
  // tombs in fenced plots
  const plot = (x, z, w, h, gate, kinds, lane) => { const I = 'iron_fence'; if (gate !== 'N') fence(m, x, z, x + w, z, I); else fence(m, x, z, x + w, z, I, 2, { gap: [0.5, 1.2 / w] }); if (gate !== 'S') fence(m, x, z + h, x + w, z + h, I); else fence(m, x, z + h, x + w, z + h, I, 2, { gap: [0.5, 1.2 / w] }); if (gate !== 'W') fence(m, x, z, x, z + h, I); if (gate !== 'E') fence(m, x + w, z, x + w, z + h, I); for (let j = 1.6; j < h - 0.8; j += 2.6) for (let i = 1.5; i < w - 1; i += 2.3) if (kinds && !lane?.(x + i, z + j)) m.prop(m.r.pick(kinds), x + i + m.r.range(-0.2, 0.2), z + j, { r: m.r.range(-0.12, 0.12), s: 0.95 }); m.clear(x + w / 2, z + h / 2, Math.max(w, h) * 0.6); };
  const K = ['grave_a', 'grave_b', 'gravestone', 'grave_broken', 'grave_a']; plot(24, 6, 12, 8, 'S', K, (x, z) => (x > 28.4 && x < 31.8) || (z > 9 && z < 12.4 && x > 28)); plot(26, 21, 10, 7.8, 'N', K, (x, z) => Math.hypot(x - 31, z - 25) < 2.2); plot(54, 5, 12, 8, 'S', K); plot(10, 6, 10, 7.8, 'E', ['grave_wood', 'grave_wood_b', 'grave_a']); plot(76, 26, 10, 7.8, 'W', ['coffin', 'gravestone', 'grave_b']);
  // the print shop
  const S = 0.82; m.prop('blacksmith', 68.6, 28.4, { s: S, r: -0.15 }); m.ent('deco', 68.2, 27.6, { fx: 'smoke', h: 6 }); for (const [n, x, z, r, s] of [['type_g', 63.4, 33.8, 0.3, 1.5], ['type_n', 64.8, 34.6, -0.2, 1.3], ['type_m', 72.8, 31.4, 0.5, 1.6], ['type_d', 62.6, 28.6, 0.2, 1.2], ['shelves', 74.2, 28.6, -0.4, 0.9], ['table_long', 66, 34.8, 0.1, 0.8], ['barrel', 72.6, 27.8, 0, 0.9]]) m.prop(n, x, z, { r, s, col: /type/.test(n) ? 0.8 * s : undefined }); m.light(67, 32, 0xffb060, 13, 2.6);
  // entrance of the library
  m.prop('crypt', 46, 60.4, { s: 0.86 }); for (const [x, z] of [[41.4, 53], [50.6, 53], [41.4, 57.4], [50.6, 57.4]]) { m.prop('pillar', x, z, { s: 0.75 }); } for (const [x, z] of [[43, 55.2], [49, 55.2], [43.4, 15], [48.6, 15], [43.4, 21.4], [48.6, 21.4], [43.8, 30], [48.2, 30], [43.8, 37], [48.2, 37], [31, 16.6], [58, 20.6], [43.6, 5], [48.4, 5], [22, 32.4]]) { m.prop('post_lantern', x, z, { s: 0.85 }); m.light(x, z + 0.3, 0xffb35a, 9); }
  for (const [n, x, z, r, s] of [['shrine', 46, 14.6, 0, 1], ['arch_gate', 46, 3.4, 0, 0.9], ['statue_broken', 38.8, 11.4, 0.4, 0.8], ['coffin_open', 38.4, 24, 0.5, 0.9], ['altar_candles', 9, 9.8, 0.3, 0.9], ['bench', 40.4, 21.6, 1.4, 0.9], ['bench', 51.6, 21.6, -1.4, 0.9], ['obelisk', 80, 57, 0, 1], ['ribcage', 60, 38.6, 0.5, 1], ['post_skull', 30.6, 37.4, 0.2, 0.9], ['post_skull', 58.4, 34.6, -0.2, 0.9], ['pumpkin_jack', 51.8, 16, 0.4, 0.9], ['pumpkin_jack', 40, 15.6, -0.3, 0.9]]) m.prop(n, x, z, { r, s });
  fence(m, 34.4, 48, 34.4, 66, 'fence_stone'); fence(m, 57.8, 48, 57.8, 66, 'fence_stone');
  m.mark('start', 46, 3.4 + 2); m.mark('fromCrypt', 46, 54.6); m.mark('lamps', 16.6, 10); m.mark('boneSpots', 60, 38); m.clear(46, 5, 3.4); m.clear(46, 18, 7); m.clear(46, 54, 5); m.clear(25, 41.6, 3); m.clear(67, 32, 5); m.clear(80, 10, 4);
  // people
  m.ent('npc', 40.8, 13.4, { id_: 'keeper', r: 0.5, talk: chat('keeper', (g) => (g.S.done.includes('lamps') ? L('keeper', '오늘 밤은 “ㅁ”까지 읽었다. 다들 잘 잔다.', 'Tonight I read as far as M. They are all sleeping well.') : L('keeper', '이름은 읽어 줄 때만 살아 있다. 그래서 매일 읽는다.', 'A name is alive only while it is read. So I read them every night.'))) });
  m.ent('npc', 22.6, 19.4, { id_: 'bones', r: 0.6, talk: chat('bones', (g) => (g.S.flags.librarian ? L('bones', '사서님이 도서 카드를 만들어 주셨어요! 직업란에 “뼈”라고 적으셨더라고요.', 'The librarian made me a library card! Under occupation it says "bones".') : L('bones', '다른 뼈들은 왜 화가 났을까요? 저는 재채기만 했는데.', 'Why are the other skeletons so cross? All I did was sneeze.'))) });
  m.ent('npc', 65.2, 31.8, { id_: 'mori', r: 0, if: (g) => !g.S.flags.mori, talk: function* (g) { yield* SC.mori(g); } });
  m.ent('mark', 51.4, 9.6, { name0: 'gate', id: 'mark' }); m.ent('mark', 60.6, 31.6, { name0: 'press', id: 'mark2' });
  m.ent('sign', 49.6, 12, { text: ['잠든 글자를 깨우지 마시오. ↙ 묘지기   ↘ 인쇄소   ↓ 지하 서고 (폐관)', 'Do not wake the sleeping letters. Southwest: keeper. Southeast: print shop. South: library (closed).'] }); m.ent('sign', 49.4, 38.4, { text: ['다리가 얕아져서 떠내려갔음. 건널 사람은 알아서 접을 것.', 'The bridge grew shallow and floated off. If you must cross, do your own folding.'] });
  say(m, 46, 47.4, 1.8, [L('mori', '서고 앞에 줄을 그어 둔 건 날세. 납작한 것들이 못 넘어오게. 접은 채로는 못 지나가네.', 'I drew the line before the library myself, to keep flat things out. You cannot pass while folded.')], { need: (g) => g.S.flags.mori && !g.flat }); say(m, 72, 14.6, 2, [L('galpi', '위에서 쏘는 녀석들이야! 벼랑이 있는 쪽이 어딘지 잘 봐. 접으면 화살은 잉크 선에 막혀.', 'Archers up there! In 2D their bolts stop at ink lines. Use that.')]);
  // lamps
  m.ent('crystal', 16.6, 9.6, { id: 'lamp1', sw: 'lamp1', dim: '2D' }); m.ent('crystal', 81.6, 29.6, { id: 'lamp2', sw: 'lamp2', dim: '3D' }); m.ent('crystal', 7, 28.8, { id: 'lamp3', sw: 'lamp3', dim: '3D' }); m.ent('crystal', 69, 43.2, { id: 'lamp4', sw: 'lamp4', dim: '2D' }); m.onSwitch = (g, k, on) => { if (on && /^lamp/.test(k)) g.track('lamp', 1); };
  // a mausoleum with a heavy box
  m.stone(74, 47.6, 10, 1); m.ent('plate', 33, 11, { sw: 'pl1', id: 'pl1' }); m.ent('block', 30, 16, { id: 'bl1' }); m.ent('gate', 31, 21, { id: 'vault', sw: 'pl1', s: 0.98 }); m.ent('trig', 30, 17.6, { r: 1.8, run: (g) => g.hint('block') }); reset(m, 33.4, 15.6);
  // treasure
  m.ent('shard', 25, 41.4, { id: 'sh1' }); m.ent('shard', 86.4, 5, { id: 'sh2' }); m.ent('shard', 11.6, 58.4, { id: 'sh3' });
  m.ent('chest', 31, 25.2, { id: 'c1', gold: 1, loot: { gold: 420, gem: 4, item: gear(10, 3, { k: 'a' }) } }); m.ent('chest', 80, 4, { id: 'c2', loot: loot(9, 2, { k: 'w' }) }); m.ent('chest', 6.4, 31.2, { id: 'c3', loot: loot(9, 1, { gem: 3 }) }); m.ent('chest', 81.4, 60, { id: 'c4', loot: loot(9, 2, { k: 'c' }) }); m.ent('chest', 60, 8, { id: 'c5', dim: '2D', loot: loot(9, 2, { gem: 2 }) }); m.ent('chest', 28.4, 53.6, { id: 'c6', loot: { gold: 260, pot: 1 } });
  for (const [x, z, k] of [[62.4, 26, 'crates'], [73.4, 33.4, 'barrel'], [38, 30.6, 'coffin'], [54, 30, 'barrel_small'], [21, 9, 'box'], [87, 36, 'barrels']]) m.ent('crate', x, z, { model: k });
  pick(m, 'bones', 'bone', 1, 60, 36.8, FX.bone); pick(m, 'bones', 'bone', 2, 12, 24, FX.bone); pick(m, 'bones', 'bone', 3, 27, 58, FX.bone);
  // the unquiet
  const e = (kind, x, z, n, o) => m.ent('enemy', x, z, { kind, n, ...o }); e('skeleton', 30, 10, 3); e('skeleton', 56, 24.6, 2); e('wraith', 36, 32.6, 2); e('skeleton', 20, 24, 3); e('wraith', 14, 36, 2); e('skRogue', 74, 8.4, 2); e('skRogue', 84, 10.4, 1); e('skeleton', 78, 19.6, 3); e('wraith', 60, 38, 1); e('wraith', 84, 37, 2); e('skeleton', 52, 34.6, 2); e('skWarrior', 81, 32.4, 1); e('skeleton', 20, 52, 3); e('skRogue', 27, 62, 2); e('skeleton', 70, 52, 3); e('skRogue', 74, 61, 2); e('wraith', 5, 14.6, 2); e('skWarrior', 86.6, 52, 1, { elite: '3D', once: 1, id: 'el1' });
  m.ent('arena', 46, 18, { id: 'wake', r: 5.4, sw: 'wake', need: (g) => g.S.lvl >= 6, waves: [[{ k: 'skeleton', n: 4 }], [{ k: 'skeleton', n: 2 }, { k: 'skRogue', n: 2 }], [{ k: 'skWarrior', n: 1 }, { k: 'wraith', n: 2 }]], *intro(g) { yield* g.talk([L('galpi', '쉿…… 늦었다. 다 깼어.', 'Shh... too late. They are all awake.')]); } });
  m.ent('exit', 46, 0.9, { to: 'hub', at: 'fromGrave', dir: 'N', w: 3.6, h: 1.6, name: ['이음새 마을', 'Seam Village'] }); m.ent('exit', 46, 57.2, { to: 'crypt', at: 'start', dir: 'S', w: 3, h: 1.4, name: ['지하 서고', 'The Buried Library'], need: F('mori'), why: ['문에 “직원 외 출입 금지”라고 찍혀 있습니다. 인쇄소의 모리를 찾아가 보세요.', 'The door is stamped STAFF ONLY. Look for Mori at the print shop.'] });
  return dress(m, 'grave', { tree: 0.4, small: 0.16, rock: 0.03, edge: 0.9, zones: [[4, 4, 4], [6, 20, 4], [22, 2, 3], [70, 4, 3], [89, 22, 4], [36, 58, 2.6], [56, 58, 2.6], [4, 52, 4], [22, 47.4, 3], [66, 63, 4], [89, 63, 3]] }).build();
}
