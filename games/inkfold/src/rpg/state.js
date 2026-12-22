// The saved game: what the party has, and the numbers that follow from it.
import { HEROES, ORDER } from '../data/heroes.js';
import { itemStats, rollItem, BASES } from '../data/items.js';
import { SAVE_V } from '../core/save.js';

export const MAXLV = 40, BAG = 60;
export const xpNeed = (l) => Math.round(22 * l ** 1.5 + 26 * l);
// The shared "folding" tree.
export const TREE = {
  ink: { n: ['넓은 잉크통', 'Bigger Inkwell'], d: ['잉크 용량 +{v}', 'Ink capacity +{v}'], v: 12, max: 5, ic: 'ink' }, regen: { n: ['빨리 마르는 잉크', 'Quick-dry Ink'], d: ['잉크 회복 +{v}%', 'Ink recovery +{v}%'], v: 12, max: 5, ic: 'drop' }, window: { n: ['종이의 숨', 'Breath of Paper'], d: ['퍼펙트 플립 판정 +{v}ms', 'Perfect flip window +{v} ms'], v: 25, max: 4, ic: 'clock' },
  shock: { n: ['접힘 충격', 'Fold Shock'], d: ['접거나 펼 때 주위에 공격력의 {v}% 피해', 'Folding hits nearby enemies for {v}% attack'], v: 25, max: 5, ic: 'burst' }, crit2: { n: ['날 선 모서리', 'Sharp Corners'], d: ['2D에서 치명타 확률 +{v}%', '2D crit chance +{v}%'], v: 3, max: 5, ic: 'edge' }, guard3: { n: ['두꺼운 종이', 'Heavy Stock'], d: ['3D에서 받는 피해 -{v}%', '3D damage taken -{v}%'], v: 4, max: 5, ic: 'shield' },
  pot: { n: ['진한 차', 'Strong Tea'], d: ['물약 회복량 +{v}%', 'Potion healing +{v}%'], v: 8, max: 4, ic: 'tea' }, luck: { n: ['보물 표시', 'Treasure Marks'], d: ['좋은 장비가 나올 확률 +{v}%', 'Better gear chance +{v}%'], v: 12, max: 4, ic: 'star' },
};
export function newState(slot, diff = 1) {
  const S = { v: SAVE_V, slot, diff, time: 0, hero: 'rian', party: ['rian'], lvl: 1, xp: 0, gold: 60, gem: 0, fp: 0, tree: {}, pot: 3, potMax: 3, inkUp: 0, shard: 0, heroes: {}, inv: [], map: 'prologue', mark: null, marks: [], flags: {}, main: 0, quests: {}, done: [], beast: {}, ach: {}, seen: {}, st: { kills: 0, perfect: 0, folds: 0, chests: 0, gold: 0, deaths: 0, maxCombo: 0, tower: 0, ults: 0, enh: 0 } };
  for (const id of ORDER) { const base = rollItem(1, { b: { sword: 'sword1', bow: 'bow1', staff: 'staff1', axe: 'axe1' }[HEROES[id].weapon], r: 0 }); S.heroes[id] = { hp: 1, sp: 0, sk: { s1: 1, s2: 0, ult: 0, tr: 1 }, eq: { w: base, a: null, c: null } }; } for (const id of ORDER) S.heroes[id].hp = heroStats(S, id).hp; return S;
}
export const tv = (S, k) => (S.tree[k] || 0) * TREE[k].v;
export function heroStats(S, id) {
  const d = HEROES[id], h = S.heroes[id], L = S.lvl - 1, sum = {}; for (const k in h.eq) { const it = h.eq[k]; if (!it) continue; const s = itemStats(it); for (const q in s) sum[q] = (sum[q] || 0) + s[q]; } const p = (k) => (sum[k] || 0) / 100;
  const o = { atk: (d.base.atk + d.grow.atk * L + (sum.ATK || 0)) * (1 + p('atk')), def: (d.base.def + d.grow.def * L + (sum.DEF || 0)) * (1 + p('def')), hp: Math.round((d.base.hp + d.grow.hp * L + (sum.HP || 0)) * (1 + p('hp'))), crit: d.base.crit + p('crit'), critDmg: p('critDmg'), dmg2: p('dmg2'), dmg3: p('dmg3'), spd: Math.min(0.3, p('spd')), cdr: Math.min(0.4, p('cdr')), leech: Math.min(0.06, p('leech')), gold: p('gold'), xp: p('xp'), inkMax: 100 + (S.inkUp || 0) * 8 + tv(S, 'ink') + (sum.ink || 0), inkRe: 1 + p('inkRe') + tv(S, 'regen') / 100, crit2: tv(S, 'crit2') / 100, guard3: tv(S, 'guard3') / 100, shock: tv(S, 'shock') / 100, window: tv(S, 'window') / 1000, luck: tv(S, 'luck') / 100, pow: {} };
  for (const k in h.eq) if (h.eq[k]?.g) o.pow[h.eq[k].g] = 1; if (o.pow.crown) o.dmg2 += 0.4; if (o.pow.black) o.dmg2 += 0.25; o.power = Math.round(o.atk * 4 * (1 + o.crit * (0.6 + o.critDmg)) + o.def * 3 + o.hp * 0.55 + (o.dmg2 + o.dmg3) * o.atk * 1.6); return o;
}
export const canWear = (id, it) => { const b = BASES[it.b]; return b.k !== 'w' || b.cls === HEROES[id].weapon; };
