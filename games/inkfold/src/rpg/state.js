// The saved game: what the party has, and the numbers that follow from it.
import { HEROES, ORDER } from '../data/heroes.js';
import { itemStats, rollItem, BASES } from '../data/items.js';
import { SAVE_V } from '../core/save.js';

export const MAXLV = 40, BAG = 60;
export const xpNeed = (l) => Math.round(22 * l ** 1.5 + 26 * l);
// Training that helps every hero.
export const TREE = {
  vigor: { n: ['튼튼한 종이', 'Sturdy Paper'], d: ['최대 체력 +{v}%', 'Max health +{v}%'], v: 4, max: 5, ic: 'heart' }, rush: { n: ['달아오른 책장', 'Heated Pages'], d: ['필살 게이지 획득 +{v}%', 'Finisher gain +{v}%'], v: 8, max: 5, ic: 'burst' }, window: { n: ['종이의 숨', 'Breath of Paper'], d: ['완벽 회피 판정 +{v}ms', 'Perfect dodge window +{v} ms'], v: 25, max: 4, ic: 'dodge' },
  slam: { n: ['무거운 착지', 'Heavy Landing'], d: ['내려찍기 피해 +{v}%', 'Slam damage +{v}%'], v: 15, max: 5, ic: 'slam' }, crit: { n: ['날 선 모서리', 'Sharp Corners'], d: ['치명타 확률 +{v}%', 'Critical chance +{v}%'], v: 2, max: 5, ic: 'edge' }, tough: { n: ['두꺼운 종이', 'Heavy Stock'], d: ['받는 피해 -{v}%', 'Damage taken -{v}%'], v: 3, max: 5, ic: 'shield' },
  cook: { n: ['진한 차', 'Strong Tea'], d: ['음식 회복량 +{v}%', 'Food heals +{v}%'], v: 8, max: 4, ic: 'tea' }, luck: { n: ['보물 표시', 'Treasure Marks'], d: ['좋은 장비가 나올 확률 +{v}%', 'Better gear chance +{v}%'], v: 12, max: 4, ic: 'star' },
};
// Bring an older save up to date: numbers that belonged to the folding world become their new counterparts.
const NEWSTAT = { dmg2: ['slam', 1], dmg3: ['giant', 1], ink: ['ultRe', 0.7], inkRe: ['tough', 0.3] };
export function modern(S) {
  for (const k in S.tree) if (!TREE[k]) { S.fp = (S.fp || 0) + S.tree[k]; delete S.tree[k]; } delete S.inkUp; delete S.shard;
  const walk = (o) => { if (!o || typeof o !== 'object') return; if (Array.isArray(o.a) && o.b && BASES[o.b]) { for (const a of o.a) { const q = NEWSTAT[a[0]]; if (q) { a[0] = q[0]; a[1] = +(a[1] * q[1]).toFixed(1); } } const by = {}; for (const [s, v] of o.a) by[s] = +((by[s] || 0) + v).toFixed(1); o.a = Object.entries(by); return; } for (const k in o) walk(o[k]); }; walk(S.inv); walk(S.heroes); walk(S.sv); return S;
}
export function newState(slot, diff = 1) {
  const S = { v: SAVE_V, slot, diff, time: 0, hero: 'rian', party: ['rian'], lvl: 1, xp: 0, gold: 60, gem: 0, fp: 0, tree: {}, pot: 3, potMax: 3, heroes: {}, inv: [], map: 'isle', mark: null, marks: [], flags: {}, main: 0, quests: {}, done: [], beast: {}, ach: {}, seen: {}, st: { kills: 0, perfect: 0, slams: 0, chests: 0, gold: 0, deaths: 0, maxCombo: 0, tower: 0, ults: 0, enh: 0 } };
  for (const id of ORDER) { const base = rollItem(1, { b: { sword: 'sword1', bow: 'bow1', staff: 'staff1', axe: 'axe1' }[HEROES[id].weapon], r: 0 }); S.heroes[id] = { hp: 1, sp: 0, sk: { s1: 1, s2: 0, ult: 0, tr: 1 }, eq: { w: base, a: null, c: null } }; } for (const id of ORDER) S.heroes[id].hp = heroStats(S, id).hp; return S;
}
export const tv = (S, k) => (S.tree[k] || 0) * TREE[k].v;
export function heroStats(S, id) {
  const d = HEROES[id], h = S.heroes[id], L = S.lvl - 1, sum = {}; for (const k in h.eq) { const it = h.eq[k]; if (!it) continue; const s = itemStats(it); for (const q in s) sum[q] = (sum[q] || 0) + s[q]; } const p = (k) => (sum[k] || 0) / 100;
  const o = { atk: (d.base.atk + d.grow.atk * L + (sum.ATK || 0)) * (1 + p('atk')), def: (d.base.def + d.grow.def * L + (sum.DEF || 0)) * (1 + p('def')), hp: Math.round((d.base.hp + d.grow.hp * L + (sum.HP || 0)) * (1 + p('hp') + tv(S, 'vigor') / 100)), crit: d.base.crit + p('crit') + tv(S, 'crit') / 100, critDmg: p('critDmg'), slam: p('slam') + tv(S, 'slam') / 100, giant: p('giant'), spd: Math.min(0.3, p('spd')), cdr: Math.min(0.4, p('cdr')), leech: Math.min(0.06, p('leech')), gold: p('gold'), xp: p('xp'), ultRe: p('ultRe') + tv(S, 'rush') / 100, tough: Math.min(0.45, p('tough') + tv(S, 'tough') / 100), cook: tv(S, 'cook') / 100, window: tv(S, 'window') / 1000, luck: tv(S, 'luck') / 100, pow: {} };
  for (const k in h.eq) if (h.eq[k]?.g) o.pow[h.eq[k].g] = 1; if (o.pow.crown) o.giant += 0.4; o.power = Math.round(o.atk * 4 * (1 + o.crit * (0.6 + o.critDmg)) + o.def * 3 + o.hp * 0.55 * (1 + o.tough) + (o.slam + o.giant) * o.atk * 1.2); return o;
}
export const canWear = (id, it) => { const b = BASES[it.b]; return b.k !== 'w' || b.cls === HEROES[id].weapon; };
