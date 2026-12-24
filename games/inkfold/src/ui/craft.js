// The page of things to make: what can be made right now comes first, then everything by kind. Recipes whose material was never found stay dark.
import { UI } from './ui.js';
import { h, fmt } from './dom.js';
import { I, sk } from './emblem.js';
import { t, josa } from '../core/i18n.js';
import { HEROES } from '../data/heroes.js';
import { BASES } from '../data/items.js';
import { FOOD, BUFFS, BUILD, STATION, TN, USE, thingOf } from '../survival/data.js';
import { ALL, ALLBY } from '../survival/craft.js';
import { bpic } from './bag.js';
import './mason.js';
import * as pic from '../gfx/portrait.js';

const P = (m, s = 96) => h('i', { style: `background-image:url(${pic.thing(m, s)})` }), add = (e, ...k) => { e.append(...k.flat(3).filter((q) => q !== null && q !== undefined && q !== false && q !== '')); return e; };
const clock = (s) => `${Math.floor(s / 60)}:${String(Math.floor(s % 60)).padStart(2, '0')}`, mult = (c, n) => Object.fromEntries(Object.entries(c).map(([k, v]) => [k, v * n]));
export const TC = ['#8a8798', '#c9702f', '#7d92b0', '#5f4be0', '#c98a10'];
const CATS = [['now', 'star', ['지금', 'Now']], ['st', 'hammer', ['시설', 'Base']], ['block', 'block', ['블록', 'Blocks']], ['plan', 'home', ['설계도', 'Plans']], ['furn', 'sofa', ['가구', 'Decor']], ['def', 'shield', ['방어', 'Guard']], ['tool', 'pick', ['도구', 'Tools']], ['gear', 'sword', ['장비', 'Gear']], ['use', 'potion', ['쓸 것', 'Items']], ['food', 'tea', ['요리', 'Cook']]];
const RANK = { tool: 0, st: 1, use: 2, food: 3, gear: 4, house: 5, furn: 6, def: 7 };
// Headings inside a long category.
const HEAD = {
  furn: [['bed', ['잠자리', 'Beds']], ['store', ['수납', 'Storage']], ['seat', ['앉을 곳', 'Seats']], ['table', ['탁자', 'Tables']], ['read', ['책', 'Books']], ['cook|warm', ['부엌과 난로', 'Kitchen and hearth']], ['light', ['불빛', 'Lights']], ['rug', ['깔개', 'Rugs']], ['green', ['화초', 'Plants']], ['fun|bath|show', ['즐길 거리', 'Pastimes']], ['deco', ['장식', 'Decorations']], ['yard', ['마당', 'Yard']]],
  house: [['set', ['한 번에 짓기', 'All at once']], ['floor', ['바닥', 'Floors']], ['w', ['나무 벽', 'Wooden walls']], ['p', ['종이 벽', 'Paper walls']], ['s', ['벽돌 벽', 'Brick walls']], ['roof', ['지붕', 'Roofs']]],
  use: [['throw', ['던지는 것', 'To throw']], ['self', ['쓰는 것', 'To use']], ['drink', ['물약', 'Potions']], ['print', ['인쇄', 'Printing']]],
};
const headOf = (cat, r) => (cat === 'furn' ? r.cc : cat === 'house' ? (r.set ? 'set' : r.lay === 'edge' ? r.sty : r.lay) : cat === 'use' ? (!r.use ? 'print' : USE[r.use].drink ? 'drink' : USE[r.use].to) : '');

const DRAW = { furn: 'dawn', house: 'dawn', def: 'tower', food: 'camp', use: 'satchel', press: 'verse' }; // the pen drawing under what a thing costs
Object.assign(UI.prototype, {
  openCraft(cat, id, th) { if (this.g.mode !== 'play' || this.g.lock) return; this.stnT = th || null; if (cat) this.ccat = cat; if (id) this.rid = id; this.g.isle.eye(); this.openMenu('craft'); },
  // Opened at a station: that station can be taken down from here as well.
  craftMenu(cat, th) { this.openCraft(cat, null, th); },
  list_(cat) {
    const N = this.g.isle, sv = N.sv, up = (r) => (!r.tool || (r.lv <= sv.tool[r.tool] + 2 && r.lv >= sv.tool[r.tool])) && (!r.after || sv.made[r.after]); if (cat === 'now') return ALL.filter((r) => up(r) && N.makeable(r)).sort((a, b) => RANK[a.tab === 'press' ? 'use' : a.tab] - RANK[b.tab === 'press' ? 'use' : b.tab]); const l = ALL.filter((r) => r.tab === cat && up(r)); return [...l.filter((r) => N.known(r)), ...l.filter((r) => !N.known(r))];
  },
  // Picture of a recipe.
  rpic(r, s = 96) { if (r.gear) { const c = HEROES[this.g.S.hero].weapon, l = Object.values(BASES).filter((b) => b.k === r.gear && (r.gear !== 'w' || b.cls === c)).sort((a, b) => a.t - b.t), b = l[Math.min(l.length - 1, Math.round((r.lv / 4) * (l.length - 1)))]; if (b?.m) return P(b.m, s); const e = I(b?.ic || 'ring'); e.style.color = TC[r.lv]; return e; } return r.set ? P('set:' + r.id, s) : r.m ? P(r.b ? bpic(r) : r.m, s) : I(r.ic || 'star'); },
  pg_craft(L, R) {
    const g = this.g, N = g.isle, re = () => this.page('craft'), cat = (this.ccat ||= 'now'), l = this.list_(cat), fresh = this.newR; if (!l.some((r) => r.id === this.rid)) this.rid = (l.find((r) => N.makeable(r)) || l[0])?.id;
    const th = this.stnT; if (th && !th.gone && th.askDown) add(L, h('div.h', this.rpic({ id: th.k, b: 1, ...th.B }), t(th.B.n), h('small', h('div.btn.b2.mini', { onclick: () => th.askDown() }, I('hammer'), t(['치우기', 'Take down'])))));
    add(L, h('div.seg.cats.nine', CATS.filter(([k]) => /^(now|block|plan)$/.test(k) || ALL.some((r) => (r.tab === 'press' ? 'use' : r.tab) === k)).map(([k, ic, n]) => h('div.btn' + (k === cat ? '.sel' : ''), { onclick: () => { g.sfx('ui'); this.ccat = k; this.rid = null; re(); } }, I(ic), h('span', t(n)), fresh && [...fresh].some((q) => (ALLBY[q]?.tab === 'press' ? 'use' : ALLBY[q]?.tab) === k) ? h('span.dot') : null))));
    if (cat === 'block' || cat === 'plan') { this['pg_' + cat](L, R, re); return; }
    const cell = (r) => {
      if (!N.known(r)) return h('div.btn.cell.rc.dkr' + (r.id === this.rid ? '.sel' : ''), { onclick: () => { g.sfx('uiMove'); this.rid = r.id; re(); } }, h('b', '?')); const ok = N.makeable(r), done = N.done(r), k = r.b ? N.kits(r.id) : r.use ? N.amount(r.use) : r.food ? N.amount(r.food) : 0;
      return h('div.btn.cell.rc' + (r.id === this.rid ? '.sel' : '') + (ok ? '.can' : '.cant') + (done ? '.done' : ''), { onclick: () => { g.sfx('uiMove'); this.rid = r.id; fresh?.delete(r.id); re(); } }, this.rpic(r), r.gear || r.tool ? h('u.tg', { style: `background:${TC[r.gear ? r.lv : r.lv - 1]}` }, t(TN[r.gear ? r.lv : r.lv - 1])) : null, k ? h('em', '×' + k) : null, done ? I('check') : fresh?.has(r.id) ? h('span.new', 'N') : null);
    };
    const B = h('div.scr'), H = HEAD[cat]; add(L, B); if (!l.length) add(B, h('div.empty', t(cat === 'now' ? ['지금 가진 재료로는 만들 것이 없습니다.\n나무와 돌, 풀실을 모아 보세요.', 'Nothing to make with what you have.\nGather wood, stone and fibre.'] : ['더 만들 것이 없습니다.', 'Nothing left to make.'])));
    else if (H) for (const [k, n] of H) { const q = l.filter((r) => k.split('|').includes(headOf(cat, r))); if (q.length) add(B, h('div.sub.hd', t(n)), h('div.grid', q.map(cell))); } else if (cat === 'now') for (const [k, , n] of CATS.slice(1)) { const q = l.filter((r) => (r.tab === 'press' ? 'use' : r.tab) === k); if (q.length) add(B, h('div.sub.hd', t(n)), h('div.grid', q.map(cell))); } else add(B, h('div.grid', l.map(cell)));
    const r = l.find((q) => q.id === this.rid); if (r) this.recipe(R, r, re);
  },
  // The right page: what it is, what it needs, and the buttons.
  recipe(R, r, re) {
    const g = this.g, N = g.isle, c = N.price(r), here = N.here(r), done = N.done(r), full = N.topped(r), ok = N.makeable(r), F = r.food && FOOD[r.food], X = r.use && USE[r.use];
    if (!N.known(r)) { const m = Object.keys(r.c).filter((id) => !N.seen_(id)); add(R, h('div.rowb', { style: 'flex-wrap:nowrap' }, h('div.pic.dk', this.rpic(r, 160)), h('div', h('div.tn', '???'), h('div.sub', t(['아직 모르는 제작법', 'A recipe you do not know yet'])))), h('div.txt', t(['이 재료를 손에 넣으면 만드는 법을 알게 됩니다.', 'You will learn it once you have found these.'])), h('div.scr.costs', m.map((id) => h('div.cost', P(thingOf(id).m), h('span', t(thingOf(id).n)))))); return; }
    const kits = r.b ? N.kits(r.id) : 0, up = r.b ? N.count(r.id) : 0, own = r.b ? 0 : r.food ? N.amount(r.food) : r.use ? N.amount(r.use) : 0, st = STATION[r.at], many = (r.food || r.use || (r.b && !r.set)) && !r.max && ok && N.can(mult(c, 5)), made = (o) => { if (!o) return; this.flash_(r); if (r.id === 'verse') { this.popAll(); return; } re(); if (o !== true && o.b) this.item(o); };
    add(R, h('div.rowb', { style: 'flex-wrap:nowrap' }, h('div.pic', this.rpic(r, 160)), h('div', h('div.tn', t(r.n), r.k > 1 ? ` ×${r.k}` : ''), own ? h('div.sub', t([`가진 수 ${own}`, `You have ${own}`])) : null, kits || up ? h('div.sub', [up ? t([`세운 수 ${up}`, `${up} standing`]) : '', kits ? t([`가방에 ${kits}`, `${kits} in bag`]) : ''].filter(Boolean).join(' · ')) : null, r.set?.w ? h('div.sub', t([`크기 ${r.set.w}×${r.set.d}칸`, `${r.set.w}×${r.set.d} squares`])) : null, r.at ? h('div.sub' + (here ? '.up' : '.dn'), I(here ? 'check' : 'close'), ' ', t([`${st[0]} 곁에서`, `Beside a ${st[1].toLowerCase()}`])) : null)));
    add(R, h('div.txt', t(r.d || ''), r.cz ? h('div.sub.cz', I('heart'), ' ', t([`아늑함 +${r.cz}`, `Cosiness +${r.cz}`])) : null, F && (F.f || F.h) ? h('div.sub', { style: 'margin-top:.4em' }, `${t(['허기', 'Hunger'])} +${F.f} · ${t(['체력', 'Health'])} +${Math.round(F.h * 100)}%${F.b ? ` · ${t(BUFFS[F.b[0]].n)} ${clock(F.b[1])}` : ''}`) : null));
    add(R, h('div.scr.costs', Object.keys(c).map((id) => { const v = N.amount(id); return h('div.cost' + (v >= c[id] ? '' : '.miss'), P(thingOf(id).m), h('span', t(thingOf(id).n)), h('b', `${fmt(v)} / ${c[id]}`)); })), sk(DRAW[r.tab] || 'forge')); const E = h('div.rowb.end'); add(R, E);
    const no = done ? t(['이미 있습니다', 'You have it']) : full ? t(['더 세울 수 없음', 'Limit reached']) : !here ? t([`${josa(st[0], '이', '가')} 필요합니다`, `Needs a ${st[1].toLowerCase()}`]) : null;
    if (r.b) { const go = ok || kits > 0; add(E, h('div.btn.first.grow' + (go ? '' : '.off'), { onclick: () => { this.popAll(); N.startPlan(r.id); } }, I('home'), kits || !no ? t(kits ? ['가방에서 꺼내 놓기', 'Place from bag'] : r.set ? ['여기 짓기', 'Build it here'] : ['바로 놓기', 'Place it']) : no), r.set ? null : h('div.btn.b2' + (ok ? '' : '.off'), { onclick: () => { if (N.kitUp(r.id)) { this.flash_(r); re(); } } }, I('bag'), t(['가방에 넣기', 'Into the bag'])), many ? h('div.btn.b2', { onclick: () => { if (N.kitUp(r.id, 5)) { this.flash_(r); re(); } } }, '×5') : null); return; }
    add(E, h('div.btn.first.grow' + (ok ? '' : '.off'), { onclick: () => made(N.craft(r)) }, I('hammer'), no || t(r.food ? ['요리하기', 'Cook'] : ['만들기', 'Make'])), many ? h('div.btn.b2', { onclick: () => { let o = null; for (let i = 0; i < 5 && N.can(c); i++) o = N.craft(r) || o; made(o); } }, '×5') : null, X && own ? h('div.btn.b2', { onclick: () => { N.sv.qk = r.use; this.last.qk = null; g.sfx('ui'); this.toast(t([`${josa(r.n[0], '을', '를')} 빠른 버튼에 올렸습니다.`, `${r.n[1]} is on the quick button now.`]), 'pin'); } }, I('pin')) : null);
  },
  flash_() { const e = this.layers[this.layers.length - 1]?.querySelector('.pg2 .pic'); if (!e) return; const f = h('div.shine'); e.append(f); setTimeout(() => f.remove(), 700); },
  // While something is being placed: its picture, its name and what one more costs.
  planOn(k) { const E = this.el; this.root.classList.toggle('plan', !!k); if (!E.pcard) return; if (!k) { E.pcard.classList.remove('on'); return; } const N = this.g.isle; if (k === '*off') { E.pcard.replaceChildren(I('trash'), h('b', t(['치울 것을 바라보세요', 'Look at what should go']))); E.pcard.classList.add('on'); this.last.pok = null; return; } const B = BUILD[k], n = N.kits(k); E.pcard.replaceChildren(this.rpic({ id: k, b: 1, ...B }), h('b', t(B.n)), n ? h('span', h('em', I('bag'), ` ×${n}`)) : h('span', ...Object.keys(N.plan?.cost || B.c).map((id) => { const c = (N.plan?.cost || B.c)[id]; return h('em' + (N.has(id, c) ? '' : '.miss'), P(thingOf(id).m), `${N.amount(id)}/${c}`); }))); E.pcard.classList.add('on'); this.last.pok = null; },
});
