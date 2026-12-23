// What stays when a run ends: the archive. Type earned every dawn buys small head starts, and heroes once freed can lead a run.
import { load, store } from '../core/save.js';
import { rollVerses, MORE } from './verses.js';

export const newMeta = () => ({ v: 1, type: 0, all: 0, found: {}, up: {}, heroes: { rian: 1 }, best: { day: 0, vol: 0, kills: 0 }, runs: 0, wins: 0, guards: {}, chiefs: {}, last: [] });
export function loadMeta() { const d = newMeta(), m = load('meta'); if (m?.up?.ink) { m.up.hp = m.up.ink; delete m.up.ink; } return m && m.v ? { ...d, ...m, heroes: { ...d.heroes, ...m.heroes }, best: { ...d.best, ...m.best } } : d; }
export const saveMeta = (m) => store('meta', m);
// Things to buy with type. c: price of each level.
export const UPS = {
  bag: { ic: 'bag', n: ['든든한 배낭', 'Well-packed Bag'], d: ['나무와 돌을 {n}개씩 들고 시작합니다.', 'Begin with {n} wood and stone.'], v: [6, 12, 18, 26, 36], c: [4, 8, 14, 22, 34] },
  lunch: { ic: 'tea', n: ['도시락', 'Packed Lunch'], d: ['구운 고기 {n}개를 들고 시작합니다.', 'Begin with {n} roast meat.'], v: [1, 2, 4], c: [4, 9, 18] },
  purse: { ic: 'gold', n: ['저금통', 'Piggy Bank'], d: ['금화 {n}을 들고 시작합니다.', 'Begin with {n} gold.'], v: [25, 50, 90, 150], c: [5, 10, 18, 30] },
  tool: { ic: 'pick', n: ['물려받은 연장', 'Hand-me-down Tools'], d: ['{n} 도끼와 곡괭이로 시작합니다.', 'Begin with a {n} axe and pickaxe.'], v: [['돌', 'stone'], ['구리', 'copper']], c: [12, 45] },
  verse: { ic: 'scroll', n: ['접어 둔 귀퉁이', 'Dog-eared Corner'], d: ['무작위 글귀 {n}개로 시작합니다.', 'Begin with {n} random verses.'], v: [1, 2, 3], c: [10, 26, 60] },
  page: { ic: 'book', n: ['여분의 책장', 'Spare Pages'], d: ['책장(목숨)이 {n}장 늘어납니다.', 'Begin with {n} more pages (lives).'], v: [1, 2], c: [30, 80] },
  luck: { ic: 'star', n: ['책갈피 네잎클로버', 'Pressed Clover'], d: ['멋진 글귀와 금박 글귀가 {n}% 더 자주 나옵니다.', 'Fine and gilded verses appear {n}% more often.'], v: [15, 30, 50], c: [16, 36, 70] },
  hp: { ic: 'heart', n: ['두꺼운 표지', 'Thick Cover'], d: ['최대 체력이 {n}% 늘어납니다.', 'Max health +{n}%.'], v: [5, 10, 16], c: [12, 28, 55] },
};
export const NEWV = { bolt: { c: 40 }, type: { c: 50 }, echo: { c: 60 }, ghost: { c: 60 } }; // verses that have to be printed first
export const level = (m, k) => m.up[k] || 0;
export const val = (m, k) => (m.up[k] ? UPS[k].v[m.up[k] - 1] : 0);
// The kit a new run starts with.
export function kit(m) { const n = val(m, 'bag'), v = {}; for (const k of rollVerses(val(m, 'verse') || 0, { luck: 0.4, shut: MORE.filter((q) => !m.found[q]) })) v[k] = 1; return { gold: val(m, 'purse') || 0, res: n ? { wood: n, stone: n } : {}, food: val(m, 'lunch') ? { steak: val(m, 'lunch') } : { berry: 2 }, tool: level(m, 'tool'), verses: v, lives: val(m, 'page') || 0 }; }
