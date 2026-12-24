// Making things: what is known how to make, what can be made here and now, and buildings folded up to be carried.
import { Isle } from './isle.js';
import { FOOD, USE, BUILD, RECIPES, SEEDS, ILV, thingOf } from './data.js';
import { rollItem } from '../data/items.js';
import { HEROES } from '../data/heroes.js';
import { josa } from '../core/i18n.js';
import { has } from '../gfx/models.js';
import { FN } from './build.js';

// Found within the first steps of the island, so whatever needs nothing else is known from the start.
const BASIC = new Set(['wood', 'stone', 'fiber', 'paper', 'berry', 'mush', 'jelly', 'wheat', 'pumpkin']);
const PAPER = /wings|boat/;
// Everything there is to make, buildings too, in one shape.
export const ALL = [...RECIPES, ...Object.keys(BUILD).map((k) => ({ id: k, b: 1, tab: BUILD[k].cat, ...BUILD[k] }))];
export const ALLBY = Object.fromEntries(ALL.map((r) => [r.id, r]));
// Takes out of the lists whatever has no model or no use yet. Called once the models are loaded.
const JOB = /^(set|snap|dmg|shot)$/, LATER = /^(burn|bait|trap|keg|pad|chill|lob|zap|aura|heal|bell|gate)$/, GROWN = new Set([...SEEDS, 'egg']); // only a garden gives these
export function prune() { for (let i = ALL.length - 1; i >= 0; i--) { const r = ALL[i], B = r.b && BUILD[r.id]; if (r.won || (!r.set && r.m && !has(r.m)) || (!FN.plot && Object.keys(r.c).some((k) => GROWN.has(k))) || (r.top && !has(r.top)) || (r.use && !Isle.prototype.useGood) || (B && ((B.fn && !B.slots && !FN[B.fn]) || (B.cat === 'def' && Object.keys(B).some((k) => LATER.test(k)) && !Isle.prototype.defend) || (B.set && !Isle.prototype.putSet) || B.lay))) { ALL.splice(i, 1); delete ALLBY[r.id]; } } }
void JOB;
// What a material goes into.
export const usesOf = (id) => ALL.filter((r) => id in r.c);

Object.assign(Isle.prototype, {
  seen_(id) { return BASIC.has(id) || !!this.sv.got[id]; },
  // A recipe is known once each of its materials has been in hand.
  known(r) { for (const id in r.c) if (!this.seen_(id)) return false; return !r.after || !!this.sv.made[r.after] || !!this.sv.made[r.id]; },
  here(r) { return !r.at || this.near.has(r.at); },
  // Made once and for all, or as often as allowed.
  done(r) { return !!((r.tool && this.sv.tool[r.tool] >= r.lv) || (r.once && this.sv.made[r.id])); },
  topped(r) { return !!(r.b && r.max && this.count(r.id) + (this.sv.goods['k_' + r.id] || 0) >= r.max); },
  price(r) { return r.b ? r.c : this.cost(r); },
  makeable(r) { return this.known(r) && this.here(r) && !this.done(r) && !this.topped(r) && this.can(this.price(r)); },
  // The first time a material is in hand: what can be made of it from now on.
  learnt(id) { if (BASIC.has(id)) return; const l = usesOf(id).filter((r) => this.known(r) && !this.done(r)); if (l.length) this.g.ui.learnCard?.(id, l); },

  craft(r) {
    const g = this.g, S = this.S, sv = this.sv, c = this.cost(r); if (!this.can(c) || !this.here(r) || this.done(r) || (r.after && !sv.made[r.after])) { g.sfx('deny'); return null; } if (r.gear && !this.gearFits()) { g.sfx('deny'); this.fullT = 0; g.toast(['가방에 빈칸이 없어 장비를 만들 수 없습니다.', 'No free slot in your bag for a new piece of gear.'], 'bag'); return null; } let out = true; this.pay(c);
    if (r.tool) { sv.tool[r.tool] = r.lv; g.toast([`${josa(r.n[0], '을', '를')} 만들었습니다!`, `Made a ${r.n[1]}!`], r.tool); } else if (r.gear) { const luck = 0.6 + this.st().luck, it = rollItem(ILV[r.lv] + this.tough + Math.max(0, Math.round((S.lvl - ILV[r.lv]) * 0.25)), { k: r.gear, cls: [HEROES[S.hero].weapon], luck }); if (it.r < 1) it.r = 0; g.give(it, true); out = it; } else if (r.food) this.take(r.food, r.k || 1, true, true); else if (r.use) this.take(r.use, r.k || 1, false, true);
    else if (r.id === 'verse') { sv.made.verse = (sv.made.verse || 0) + 1; g.sfx('stampit'); this.offer(3, { luck: 0.6 }, 0.1); return true; } else if (r.id === 'page') sv.lives++; else if (r.id === 'gemup') S.gem += 4; else if (r.once) { const p = PAPER.test(r.id); g.toast(p ? [`${josa(r.n[0], '을', '를')} 접었습니다!`, `You folded ${r.n[1].toLowerCase()}!`] : [`${josa(r.n[0], '을', '를')} 만들었습니다!`, `Made: ${r.n[1]}!`], r.id === 'wings' ? 'wing' : r.bag ? 'bag' : 'check'); g.hint(r.id); g.dirty(); }
    sv.made[r.id] = (sv.made[r.id] || 0) + 1; g.sfx(r.food ? 'sizzle' : r.use?.startsWith('p_') ? 'potion' : 'craft'); g.track('craft', 1, r.id); g.gainXp(4 + (r.lv || 0) * 8 + (r.bag ? 10 : 0)); g.save(); return out;
  },
  // A building made to be carried: it goes into the bag folded up.
  kitUp(k, n = 1) { const g = this.g, B = BUILD[k], r = { id: k, b: 1, ...B }; let m = 0; for (; m < n; m++) { if (!this.can(B.c) || !this.here(r) || this.topped(r)) break; if (this.fits('k_' + k) < 1) { this.fullT = 0; g.toast(['가방에 빈칸이 없습니다.', 'No free slot in your bag.'], 'bag'); break; } this.pay(B.c); this.take('k_' + k, 1, false, true); } if (!m) { g.sfx('deny'); return 0; } g.sfx('craft'); g.track('craft', m, k); g.gainXp(2 * m); g.save(); return m; },
  kits(k) { return this.amount('k_' + k); },
  // Take a folded building apart again. Three quarters of it come back.
  unkit(k, n = 1) { const m = Math.min(n, this.shelf('k_' + k)['k_' + k] || 0); if (m <= 0) return 0; this.pay({ ['k_' + k]: m }); const o = this.scrapOf(k); for (const id in o) this.take(id, o[id] * m, id in FOOD, true); this.g.sfx('crate'); this.g.save(); return m; },
});
void USE; void thingOf;
