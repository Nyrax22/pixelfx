// First-Page Hill: waking up, meeting Galpi, learning to fold.
import { GameMap, dress, fence, gear, L } from './kit.js';
import { SC } from './scenes.js';

export function prologue() {
  const m = new GameMap('prologue', 74, 32, { theme: 'dawn', seed: 21 }); m.level = 1;
  // a wall of cliffs from edge to edge, a river, and land beyond
  m.land(25, 0, 12, 32, 1); m.blob(30.5, 5, 5.2, 7, 2); m.blob(31.5, 27.5, 5, 6.5, 2); m.blob(31, 3, 3, 3.4, 3); m.blob(5, 5, 6, 4, 1); m.blob(16, 28, 6, 4, 1); m.blob(62, 27, 9, 4.4, 1); m.blob(66, 5, 7, 4, 1); m.blob(68, 3.5, 3.6, 2.4, 2);
  m.river([[44, -2], [43, 6], [45, 14], [43, 22], [45, 34]], 4.6); m.blob(43.4, 7.4, 1.7, 1.5, 1); m.bridge(39.6, 15.6, 1.8, 2, 0); m.bridge(47.4, 15.6, 1.6, 2, 0);
  m.path([[5, 18.5], [10, 19], [16, 17.5], [21, 16.6], [25, 16.6]], 1.6); m.path([[26, 16.6], [31, 17], [36.6, 16.6]], 1.5); m.path([[37.4, 16.6], [41, 16.6]], 1.5); m.path([[48.6, 16.6], [54, 16.4], [60, 16.6], [66, 17], [75, 17]], 1.6); m.plaza(62, 16.7, 4.6, 3.8);
  m.ink([[56, -1], [55.2, 8], [56.4, 16], [55.4, 24], [56, 33]], 0.75);
  m.prop('tent', 4, 15.6, { s: 1, r: 0.5 }); m.prop('campfire', 7.2, 16.6, { s: 1 }); m.ent('deco', 7.2, 16.6, { fx: 'fire', h: 0.4, lum: [0.34, 0.17, 0.06, 6] }); m.prop('log', 8.8, 15.7, { r: 0.5 }); m.prop('sack', 5.8, 14.6); m.prop('bucket_water', 9, 17.4); m.prop('sign', 23, 14.8, { s: 0.85 });
  for (const [x, z, r] of [[23.8, 15.6, 0.3], [24.2, 18, 1.4], [23.6, 17.2, 2.2]]) m.prop('rubble', x, z, { s: 0.55, r, col: 0 }); fence(m, 10, 20.8, 17, 19.6); fence(m, 11, 16.6, 15, 15.4); m.prop('scaffold', 39.2, 13.7, { s: 0.7, r: 0.2 }); m.prop('lumber', 49.8, 14.2, { r: 0.4 }); fence(m, 67, 15, 73, 15.2); fence(m, 67, 19, 73, 19);
  m.mark('start', 6.2, 18.8); m.mark('fromHub', 71, 17); m.clear(6.5, 18.5, 3); m.clear(18, 17, 3.4); m.clear(62, 16.7, 6.4); m.clear(52, 16.5, 3);
  m.ent('crate', 12.6, 21.2, { model: 'box' }); m.ent('crate', 13.3, 21.8, { model: 'barrel' }); m.ent('crate', 13.7, 21, { model: 'box_small' }); m.ent('enemy', 12.5, 15.6, { kind: 'slime', lv: 1, once: 1 });
  m.ent('npc', 18.3, 16.4, { id_: 'galpi', if: (g) => !g.S.flags.fold, still: 1 });
  m.ent('trig', 17.4, 17.2, { id: 'cage', r: 3.6, once: false, need: (g) => !g.S.flags.fold, *run(g, q) { if (q.busy) return; q.busy = true; yield* g.scene(SC.cage(g)); const es = [[-2.6, 0.6], [2.4, 1.6], [0.6, -2.8]].map(([x, z]) => { const e = g.spawn('slime', 36.6 + x, 33 + z, { lv: 1, spawn: true, leash: 60 }); e.alert?.(); return e; }); yield () => es.every((e) => e.dead); q.off = true; yield 0.5; yield* g.scene(SC.freed(g)); } });
  m.ent('sign', 22.6, 18.4, { text: ['이음새 마을은 동쪽. (계단이 있던 자리에는 자국만 남아 있습니다.)', 'Seam Village: east. (Only a mark remains where the stairs used to be.)'] });
  m.ent('trig', 24, 16.6, { r: 1.7, need: (g) => g.S.flags.fold && !g.flat, run: (g) => { g.hint('fold'); } }); m.ent('trig', 31, 16.8, { r: 2.4, run: function* (g) { yield 0.2; if (g.flat) yield* g.talk([L('galpi', '다 건넜으면 다시 펼쳐! 잉크는 3D에서만 다시 차.', 'Unfold once you are across! Ink only refills in 3D.')]); } });
  m.ent('chest', 31, 13.4, { id: 'c1', r: 0.2, loot: { gold: 40, item: gear(2, 1, { k: 'a', b: 'coat2' }), run: (g) => { g.hint('gear'); } } }); m.ent('enemy', 33.6, 18.6, { kind: 'slime', lv: 1, n: 2 });
  m.ent('trig', 39.4, 16.6, { r: 1.8, need: (g) => !g.flat, run: function* (g) { yield* g.talk([L('galpi', '다리도 끊겼네. 괜찮아, 강도 접으면 파란 물감이야!', 'The bridge is out, too. No matter. Fold a river and it is only blue paint!')]); } });
  m.ent('shard', 43.4, 7.4, { id: 'sh1' }); m.ent('enemy', 53, 14.6, { kind: 'crane', lv: 1 }); m.ent('enemy', 52.4, 18.6, { kind: 'crane', lv: 1 }); m.ent('trig', 50.4, 16.6, { r: 2, run: (g) => g.hint('crane') });
  m.ent('trig', 54.6, 16.4, { r: 1.7, run: (g) => g.hint('wall') }); m.ent('mark', 58.2, 13.2, { name0: 'camp', id: 'mark' }); m.ent('trig', 58.2, 14.6, { r: 1.6, run: (g) => g.hint('mark') }); m.ent('chest', 31, 3.4, { id: 'c2', gold: 1, loot: { gold: 120, gem: 2, item: gear(3, 2, { k: 'w' }) } }); m.ent('chest', 5, 5.4, { id: 'c3', loot: { gold: 60, pot: 1 } });
  m.ent('arena', 62.4, 16.7, { id: 'golem', r: 4.6, waves: [[{ k: 'golem', lv: 1, at: 1, hpMul: 2.4 }]], need: (g) => g.S.flags.fold, *intro(g) { yield* g.scene(SC.golemIn(g)); }, *outro(g) { yield* g.scene(SC.golemOut(g)); } });
  m.ent('exit', 73, 17, { to: 'hub', at: 'fromPrologue', dir: 'E', w: 1.6, h: 3.6, name: ['이음새 마을', 'Seam Village'], need: (g) => g.S.flags['prologue:golem'], why: ['골렘이 길을 막고 있습니다.', 'The golem blocks the way.'] });
  return dress(m, 'meadow', { tree: 0.62, small: 0.17, zones: [[19, 7, 6], [10, 27, 6], [52, 6, 6], [52, 27, 6], [38.5, 26, 3], [39, 4, 3]] }).build();
}
