// The Endless Bookcase: every floor is a small world made up on the spot. Win, choose a blessing, climb on.
import { GameMap, L, dress, rollItem } from './kit.js';
import { BOSSES } from '../actors/boss.js';
import { rng, TAU } from '../core/math.js';
import { wait } from './scenes.js';

// f changes the hero's numbers for the rest of the climb, on happens once when it is chosen.
export const BOONS = {
  atk: { ic: 'sword', n: ['날 선 종이', 'Paper Edge'], d: ['공격력이 18% 오릅니다.', 'Attack +18%.'], f: (s) => { s.atk *= 1.18; } },
  hp: { ic: 'heart', n: ['두꺼운 표지', 'Thick Cover'], d: ['최대 체력이 20% 늘고 그만큼 회복합니다.', 'Max health +20%, and heal as much.'], f: (s) => { s.hp = Math.round(s.hp * 1.2); }, on: (g) => mend(g, 0.2) },
  def: { ic: 'shield', n: ['겹친 골판지', 'Layered Card'], d: ['방어력이 30% 오릅니다.', 'Defence +30%.'], f: (s) => { s.def *= 1.3; } },
  crit: { ic: 'star', n: ['붉은 밑줄', 'Red Underline'], d: ['치명타 확률이 10% 오릅니다.', 'Critical chance +10%.'], f: (s) => { s.crit += 0.1; } },
  d2: { ic: 'to2d', n: ['납작한 분노', 'Flat Fury'], d: ['2D에서 주는 피해가 24% 늘어납니다.', 'Deal 24% more damage in 2D.'], f: (s) => { s.dmg2 += 0.24; } },
  d3: { ic: 'to3d', n: ['우뚝 선 용기', 'Standing Courage'], d: ['3D에서 주는 피해가 24% 늘어납니다.', 'Deal 24% more damage in 3D.'], f: (s) => { s.dmg3 += 0.24; } },
  ink: { ic: 'ink', n: ['넘치는 잉크병', 'Brimming Inkwell'], d: ['최대 잉크가 30 늘어납니다.', 'Max ink +30.'], f: (s) => { s.inkMax += 30; } },
  regen: { ic: 'drop', n: ['마르지 않는 펜', 'The Pen That Never Dries'], d: ['잉크가 35% 빨리 차오릅니다.', 'Ink refills 35% faster.'], f: (s) => { s.inkRe *= 1.35; } },
  spd: { ic: 'boot', n: ['가벼운 종이', 'Light Paper'], d: ['이동 속도가 9% 빨라집니다.', 'Move 9% faster.'], f: (s) => { s.spd = Math.min(0.45, s.spd + 0.09); } },
  cdr: { ic: 'clock', n: ['빠른 책장', 'Quick Pages'], d: ['기술 대기 시간이 12% 줄어듭니다.', 'Skills recharge 12% sooner.'], f: (s) => { s.cdr = Math.min(0.55, s.cdr + 0.12); } },
  leech: { ic: 'gem', n: ['번지는 잉크', 'Spreading Ink'], d: ['준 피해의 2%만큼 체력을 되찾습니다.', 'Recover 2% of the damage you deal.'], f: (s) => { s.leech += 0.02; } },
  flip: { ic: 'lens', n: ['느린 책장 넘김', 'Slow Page-Turn'], d: ['퍼펙트 플립 판정이 넉넉해집니다.', 'Perfect flips are easier to time.'], f: (s) => { s.window += 0.08; } },
  gold: { ic: 'gold', n: ['금박 가장자리', 'Gilded Edges'], d: ['금화를 50% 더 얻습니다.', 'Find 50% more gold.'], f: (s) => { s.gold += 0.5; } },
  ult: { ic: 'burst', n: ['절정의 한 문장', 'A Climactic Line'], d: ['층마다 필살 게이지가 40씩 찹니다.', 'Gain 40 finisher charge on every floor.'], floor: (g) => { g.ult = Math.min(100, g.ult + 40); }, on: (g) => { g.ult = Math.min(100, g.ult + 40); } },
  tea: { ic: 'tea', n: ['따뜻한 홍차', 'A Warm Cup of Tea'], d: ['모두의 체력을 60% 회복하고 물약 2개를 채웁니다.', 'Everyone heals 60% and you gain 2 potions.'], on: (g) => { mend(g, 0.6); g.S.pot = Math.min(g.S.potMax, g.S.pot + 2); } },
};
const mend = (g, k) => { g.dirty(); for (const id of g.S.party) { const s = g.S.heroes[id], m = g.stats(id).hp; s.hp = Math.min(m, Math.round(Math.max(0, s.hp) + m * k)); if (g.heroes[id]?.state === 'dead') g.heroes[id].revive(); } g.sfx('heart'); };
export { mend };

const LOOKS = { tower: { ob: ['type_g', 'type_n', 'type_m', 'type_d', 'pillar', 'shelves'] }, meadow: { ob: ['puff_a', 'puff_b', 'ptree_a', 'rock_c'], set: 'meadow' }, grove: { ob: ['ptree_b', 'puff_b', 'rock_e', 'fir'], set: 'grove' }, grave: { ob: ['grave_a', 'grave_b', 'obelisk', 'dead_tree_m', 'coffin'], set: 'grave' }, crypt: { ob: ['pillar', 'shelves', 'column', 'coffin'] }, peak: { ob: ['rock_c', 'ptree_b', 'rock_e', 'ice_spike'], set: 'peak' }, cave: { ob: ['ice_spike', 'rock_e', 'rock_c'] }, gate: { ob: ['rock_e', 'dead_tree_m', 'barrier', 'statue_broken'], set: 'gate' }, castle: { ob: ['pillar_banner', 'pillar', 'column'] } };
const ORDER = ['tower', 'meadow', 'grave', 'peak', 'crypt', 'grove', 'cave', 'gate', 'castle'];
// kind: [first floor, cost]
const FOES = { slime: [1, 1], crane: [1, 1], wolf: [1, 1.2], frog: [2, 1.2], soldier: [3, 1.5], bloom: [3, 1.5], craneBlue: [4, 1.3], golem: [4, 4], skeleton: [5, 1], skRogue: [6, 1.5], wraith: [6, 1.7], skWarrior: [8, 2.4], skMage: [8, 2], slimeRed: [8, 1.3], wolfIce: [10, 1.5], frogBlue: [10, 1.4], slimeIce: [10, 1.3], golemRock: [12, 4.2], wolfGrey: [13, 1.7], bloomFire: [13, 1.8], craneInk: [13, 1.5], soldierBlack: [14, 2] };
const TWISTS = { calm: ['조용한 층', 'A quiet floor'], wind: ['바람 부는 층', 'A windy floor'], ice: ['고드름 층', 'A floor of icicles'], spikes: ['가시 돋친 층', 'A thorny floor'], lines: ['줄 그어진 층', 'A crossed-out floor'], pits: ['구멍 난 층', 'A floor full of holes'], ponds: ['잉크 고인 층', 'A flooded floor'], hills: ['울퉁불퉁한 층', 'A bumpy floor'] };
export const floorLevel = (n) => Math.round(6 + n * 0.95);

function waves(n, r) {
  const out = [], cnt = n < 4 ? 2 : 3, keys = Object.keys(FOES).filter((k) => FOES[k][0] <= n && FOES[k][0] >= n - 16); for (let w = 0; w < cnt; w++) { let b = Math.min(8.5, 3 + n * 0.2 + w * 0.7); const kinds = [r.pick(keys), r.pick(keys), r.pick(keys)], l = {}; let guard = 0; while (b > 0.8 && guard++ < 30) { const k = r.pick(kinds), c = FOES[k][1]; if (c > b + 0.6) { b -= 0.4; continue; } l[k] = (l[k] || 0) + 1; b -= c; } const g = Object.entries(l).map(([k, q]) => ({ k, n: q })); if (g.length && r() < Math.min(0.7, 0.04 + n * 0.022)) { const q = g[0]; q.n--; g.push({ k: q.k, n: 1, elite: r() < 0.4 ? true : r() < 0.5 ? '2D' : '3D' }); } out.push(g.filter((q) => q.n > 0)); } return out;
}

export function tower(g, arg) {
  const n = arg?.n || g.tow?.n || 1, T = g.tow || { n, boons: [], seed: 1 }, r = rng((n * 7919 + T.seed * 104729) >>> 0), last = n % 5 === 0, look = ORDER[(((n - 1) / 5) | 0) % ORDER.length], P = LOOKS[look], C = 21, R = last ? 9 : 8.4;
  const tw = last ? 'calm' : n < 2 ? 'calm' : r.pick(Object.keys(TWISTS)); const m = new GameMap('tower', C * 2, C * 2, { theme: look, seed: (n * 131 + T.seed) % 9973, fill: -2, wob: 0.3 }); m.level = floorLevel(n); m.noTravel = true; m.title = [`끝없는 책장 ${n}층`, `Bookcase, Floor ${n}`]; m.sub = last ? ['두꺼운 책이 꽂힌 층', 'Where the thick volumes stand'] : TWISTS[tw];
  m.blob(C, C, R + 3.2, R + 2.6, 0, { wob: 0.1, p: 2.1 }); const used = [[C, C, 2.6], [C, C + 5, 2]], spot = (rad, d0 = 4, d1 = R - 1.4) => { for (let i = 0; i < 40; i++) { const a = r() * TAU, d = r.range(d0, d1), x = C + Math.cos(a) * d, z = C + Math.sin(a) * d * 0.94; if (used.every((q) => Math.hypot(q[0] - x, q[1] - z) > q[2] + rad)) { used.push([x, z, rad]); return [x, z]; } } return null; };
  const many = (k, rad, fn) => { for (let i = 0; i < k; i++) { const p = spot(rad); if (p) fn(...p, i); } }; let id = 0;
  if (tw === 'ponds') many(3, 2.6, (x, z) => m.blob(x, z, r.range(1.8, 2.5), r.range(1.5, 2.1), -1)); else if (tw === 'pits') many(3, 2.6, (x, z) => m.chasm(x, z, r.range(1.8, 2.5), r.range(1.5, 2.1))); else if (tw === 'hills') many(3, 2.7, (x, z) => { m.blob(x, z, 2.4, 2, 1); m.ent('crate', x, z, {}); }); else if (tw === 'spikes') many(6, 1.4, (x, z) => m.ent('spikes', x, z, { per: 2.6, ph: r() * 2.6, id: 's' + id++ })); else if (tw === 'lines') { const a = r() * TAU; for (const o of [-3.6, 0.6, 4.4]) { const nx = Math.cos(a), nz = Math.sin(a); m.ink([-6.4, -2, 2, 6.4].map((t, i) => [C + nx * o - nz * t + (i & 1 ? 0.5 : -0.5) * nx, C + nz * o + nx * t]), 0.6); } } else if (tw === 'wind') m.ent('wind', C, C, { w: R * 2, h: R * 2, dir: r.pick(['E', 'S', 'W', 'N']), force: 8, per: 6, id: 'w' }); else if (tw === 'ice') m.ent('icicles', C, C, { r: R, per: 1.5, id: 'i' });
  if (tw !== 'hills' && tw !== 'lines' && r() < 0.5) many(1, 2.6, (x, z) => m.blob(x, z, 2.3, 1.9, r() < 0.5 ? 1 : -1)); if (!last) many(5, 1, (x, z) => { const k = r.pick(P.ob); m.prop(k, x, z, { r: r() * TAU, s: /type_/.test(k) ? r.range(1.2, 1.7) : r.range(0.85, 1.1), col: /type_/.test(k) ? 1.1 : undefined }); }); many(3, 0.8, (x, z) => m.ent('crate', x, z, {}));
  m.stoneRound(C, C + 0.4, 2.4, 2); m.mark('start', C, C + 4.6); for (let i = 0; i < 10; i++) { const a = (i / 10) * TAU + 0.3, x = C + Math.cos(a) * (R + 1.5), z = C + Math.sin(a) * (R + 1); if (look === 'tower' || look === 'crypt' || look === 'castle') m.prop(i % 2 ? 'candles' : look === 'tower' ? r.pick(['shelves', 'type_g', 'type_n']) : 'column', x, z, { r: Math.atan2(C - x, C - z), s: 1, col: 0 }); if (i % 2) m.light(x, z, look === 'cave' || look === 'peak' ? 0x9fdcff : 0xffc070, 10); }
  const next = function* () { yield* cleared(g, m, n, last); };
  if (last) {
    const B = [['queen', 'craneQueen'], ['librarian', 'librarian'], ['mountain', 'mountain'], ['king', 'king']], b = B[((n / 5 - 1) | 0) % 4]; if (g.S.flags[b[0]]) m.ent('bossgate', C, C, { id: 'boss', boss: b[1], flag: '-', r: R, dz: 3, lv: floorLevel(n) + 1, *intro(q, e) { q.camAt = { x: e.x, z: e.z + 2, k: 0.7 }; yield 0.7; yield* q.talk([L('galpi', `이 책에도 나오네! ${BOSSES[b[1]].name[0]}의 한 장면이야.`, `It is in this book too! A scene with ${BOSSES[b[1]].name[1]}.`)]); q.camAt = null; }, *outro() { g.run_(next()); yield 0.2; } });
    else m.ent('arena', C, C, { id: 'floor', r: R, again: 1, waves: [waves(n, r)[0], [{ k: n < 12 ? 'golem' : 'golemRock', n: 1, elite: true, s: 1.25, hpMul: 1.6 }, { k: n < 12 ? 'craneBlue' : 'craneInk', n: 2 }]], *outro() { yield* next(); } });
  } else m.ent('arena', C, C, { id: 'floor', r: R, again: 1, waves: waves(n, r), *outro() { yield* next(); } });
  m.enter = (q) => { for (const k of q.tow?.boons || []) BOONS[k].floor?.(q); };
  return (P.set ? dress(m, P.set, { tree: 0.5, small: 0.1, rock: 0.03, edge: 0, shore: 0 }) : m).build();
}

// What happens once a floor is quiet: rewards, a blessing, and the way up.
function* cleared(g, m, n, last) {
  const S = g.S, T = g.tow, C = 21, best = n > (S.st.tower || 0); if (!T) return; S.st.tower = Math.max(S.st.tower || 0, n); g.quests.need = true; g.quests.check(); yield 0.9;
  const gold = Math.round((70 + n * 24) * (last ? 2.5 : 1) * (1 + g.stats(S.hero).gold)); g.addGold(gold); S.gem += last ? 4 + ((n / 10) | 0) : 1; g.toast([`${n}층 돌파! 금화 ${gold}`, `Floor ${n} cleared! ${gold} gold`], 'tower'); mend(g, 0.08);
  if (last) g.addEnt({ type: 'chest', x: C * 2, z: (C - 1) * 2, id: 'top', gold: 1, key: 'tower:top' + n + ':' + T.seed, loot: { gold: 200 + n * 40, gem: 3 + ((n / 10) | 0), item: [rollItem(floorLevel(n) + 2, { r: n >= 20 && Math.random() < 0.35 ? 4 : 3, cls: g.classes() }), rollItem(floorLevel(n) + 1, { r: 2, cls: g.classes() })] } });
  if (best && n % 5 === 0) S.gem += 3; yield () => !g.lock; yield 0.5; const left = {}; for (const b of T.boons) left[b] = (left[b] || 0) + 1; const pool = Object.keys(BOONS).filter((k) => (left[k] || 0) < 3), pick = []; while (pick.length < 3 && pool.length) pick.push(pool.splice((Math.random() * pool.length) | 0, 1)[0]);
  if (g.flat) g.setFlat(false); let got = null; g.lock++; yield* wait(g.ui.boons(pick).then((b) => { got = b; })); g.lock = Math.max(0, g.lock - 1); T.boons.push(got); g.dirty(); BOONS[got].on?.(g); g.combat.ring(g.hero.x, g.hero.dy, g.hero.z, 4, 0xffe08a, 0.6); g.save(); yield 0.3;
  g.sfx('gate'); g.addEnt({ type: 'sign', x: C * 2, z: (C - 5) * 2, id: 'up', model: 'bookgate', s: 0.8, glow: 0xffe08a, verb: ['다음 층으로', 'Next floor'], useR: 2.6, use: () => g.towerNext() }); g.addEnt({ type: 'sign', x: (C + 5) * 2, z: (C + 3) * 2, id: 'out', model: 'bookmark', s: 0.9, glow: 0xff8a6a, verb: ['마을로 돌아가기', 'Back to the village'], useR: 2.4, use: () => g.towerLeave() }); if (T.first) { T.first = 0; yield* g.talk([L('galpi', '위로 가면 다음 층, 책갈피로 가면 마을이야. 얻은 건 다 가져가도 돼!', 'Go up for the next floor, or use the bookmark to go home. We keep everything we found!')]); }
}
