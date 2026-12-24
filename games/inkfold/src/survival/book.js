// The picture book: which pages it has, what has been drawn so far, and the strength that comes with it. It belongs to the player,
// not to a run, so it is kept in the archive and grows from volume to volume.
import { Isle } from './isle.js';
import { RES, FOOD } from './data.js';
import { saveMeta } from './meta.js';
import { FISH, BUGS, RELICS, SETS } from '../data/species.js';
import { ENEMIES } from '../data/enemies.js';
import { UNIQ } from '../data/items.js';
import { TITANS } from '../actors/titans.js';

const up = (k, v) => (s, q) => { s[k] = (s[k] || 0) + v * q; };
// n: name, l: what is on it, p: what a full page gives (half of it from the middle on), v: its number in per cent.
export const PAGES = [
  { id: 'fish', ic: 'fish', n: ['물고기', 'Fish'], l: Object.keys(FISH), v: 8, p: ['최대 체력 +{v}%', 'Max health +{v}%'], f: (s, q) => { s.hp = Math.round(s.hp * (1 + 0.08 * q)); } },
  { id: 'bug', ic: 'bug', n: ['벌레', 'Insects'], l: Object.keys(BUGS), v: 6, p: ['이동 속도 +{v}%', 'Speed +{v}%'], f: up('spd', 0.06) },
  { id: 'relic', ic: 'bones', n: ['유물', 'Relics'], l: Object.keys(RELICS), v: 20, p: ['금화 획득 +{v}%', 'Gold +{v}%'], f: up('gold', 0.2) },
  { id: 'res', ic: 'pick', n: ['재료', 'Goods'], l: Object.keys(RES), v: 20, p: ['채집 힘 +{v}%', 'Gathering +{v}%'], f: up('work', 0.2) },
  { id: 'food', ic: 'meat', n: ['음식', 'Food'], l: Object.keys(FOOD), v: 20, p: ['음식 효과 +{v}%', 'Food works +{v}%'], f: up('cook', 0.2) },
  { id: 'foe', ic: 'skull', n: ['괴물', 'Foes'], l: [...Object.keys(ENEMIES).filter((k) => !ENEMIES[k].hide), ...TITANS, 'craneQueen', 'librarian', 'mountain', 'emberBloom', 'frogKing', 'king'], v: 8, p: ['공격력 +{v}%', 'Attack +{v}%'], f: (s, q) => { s.atk *= 1 + 0.08 * q; } },
  { id: 'uniq', ic: 'crown', n: ['보물', 'Treasures'], l: Object.keys(UNIQ), v: 20, p: ['치명타 피해 +{v}%', 'Crit damage +{v}%'], f: up('critDmg', 0.2) },
];
export const PAGE = Object.fromEntries(PAGES.map((p) => [p.id, p]));
export const STEP = 5; // so many new pictures make the whole party a little stronger
export const BOOK_N = PAGES.reduce((a, p) => a + p.l.length, 0);
const WORTH = [[15, 1], [30, 1], [80, 3], [250, 8]]; // gold and gems for a first find, by rarity

Object.assign(Isle.prototype, {
  get_(kind, id) { const M = this.g.meta; return kind === 'uniq' ? (M.uq?.[id] || this.S.uq?.[id] ? [1, 0, 1] : null) : M.book?.[kind + ':' + id] || null; },
  filled(kind) { let n = 0; for (const id of PAGE[kind].l) if (this.get_(kind, id)) n++; return n; },
  drawn() { let n = 0; for (const p of PAGES) n += this.filled(p.id); return n; },
  // How much of a page's gift is won: nothing, half, or all.
  won_(kind) { const n = this.filled(kind), m = PAGE[kind].l.length; return n >= m ? 1 : n * 2 >= m ? 0.5 : 0; },
  bookBoon(s) { const r = Math.floor(this.drawn() / STEP); if (r) { s.hp = Math.round(s.hp * (1 + r * 0.01)); s.atk *= 1 + r * 0.006; } for (const p of PAGES) { const q = this.won_(p.id); if (q) p.f(s, q); } },
  // Writes a find down. Says whether it was the first, and whether it was the biggest.
  record(kind, id, cm = 0, quiet = false) {
    const g = this.g, M = g.meta, B = (M.book ||= {}), k = kind + ':' + id, old = B[k]; if (old) { old[0]++; const big = cm > old[1]; if (big) old[1] = cm; if (cm) saveMeta(M); return { n: old[0], big }; }
    const w0 = this.won_(kind), d0 = this.drawn(); B[k] = [1, cm, quiet ? 1 : 0]; if (quiet) return { n: 1, first: true }; const d1 = d0 + 1, w1 = this.won_(kind); saveMeta(M); g.dirty(); g.track('draw', 1, kind); const P = PAGE[kind], o = { n: 1, first: true, gold: 0, gem: 0 };
    const r = kind === 'fish' ? FISH[id].r : kind === 'bug' ? BUGS[id].r : kind === 'relic' ? 1 : -1; if (r >= 0) { [o.gold, o.gem] = WORTH[r]; o.gold = Math.round(o.gold * (1 + this.sv.day * 0.08)); g.addGold(o.gold); this.S.gem += o.gem; g.sfx('scribble', null, 0.8); g.sfx(r > 1 ? 'rare' : 'questDone', null, 0.7); }
    if (Math.floor(d1 / STEP) > Math.floor(d0 / STEP)) { const q = Math.floor(d1 / STEP); g.toast([`도감 ${d1}/${BOOK_N}: 체력 +${q}%, 공격력 +${(q * 0.6).toFixed(1)}%`, `Book ${d1}/${BOOK_N}: health +${q}%, attack +${(q * 0.6).toFixed(1)}%`], 'book'); }
    if (w1 > w0) { const v = P.v * w1; g.sfx('clear'); g.ui.great?.([`${P.n[0]} 도감 ${w1 < 1 ? '절반' : '완성'}! ${P.p[0].replace('{v}', v)}`, `${P.n[1]} page ${w1 < 1 ? 'half full' : 'complete'}! ${P.p[1].replace('{v}', v)}`], ['영원히 이어집니다', 'It stays with you for ever']); if (w1 === 1) { this.S.gem += 15; this.offer?.(3, { luck: 1.2, least: 1 }, 3); } }
    if (kind === 'relic') this.setDone(RELICS[id].g); return o;
  },
  // Four relics that belong together.
  setDone(n) { const l = Object.keys(RELICS).filter((k) => RELICS[k].g === n); if (!l.every((k) => this.get_('relic', k))) return; const g = this.g; g.ui.great?.([`${SETS[n][0]} 완성!`, `${SETS[n][1]}: complete!`], ['결정 10개와 글귀 하나를 얻었습니다', 'You receive 10 crystals and a verse']); this.S.gem += 10; this.offer?.(3, { luck: 0.8 }, 2.4); },
  // Goods and foes write themselves down the first time.
  note(kind, id) { const s = (this.met_ ||= new Set()), k = kind + ':' + id; if (s.has(k)) return false; s.add(k); if (!PAGE[kind].l.includes(id) || this.get_(kind, id)) return false; this.record(kind, id); return true; },
  // What a run already knew before there was a book.
  recall() { for (const id in this.sv.got) this.old_(id in FOOD ? 'food' : 'res', id); for (const id in this.S.beast) this.old_('foe', id); saveMeta(this.g.meta); this.g.dirty(); },
  old_(kind, id) { if (PAGE[kind].l.includes(id) && !this.get_(kind, id)) this.record(kind, id, 0, true); },
});
