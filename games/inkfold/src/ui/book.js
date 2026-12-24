// The picture book as the player sees it: a card for every new find, and the pages with all that is drawn and all that is missing.
import { UI, itPic } from './ui.js';
import { TITANS } from '../actors/titans.js';
import { h, fmt } from './dom.js';
import { I, sk } from './emblem.js';
import { t } from '../core/i18n.js';
import { ENEMIES } from '../data/enemies.js';
import { BOSSES } from '../actors/boss.js';
import { FISH, BUGS, RELICS, SETS, GOODS, RAR, LAND, WATERS, HAUNT } from '../data/species.js';
import { RES, FOOD, RECIPES, STATION, BUFFS } from '../survival/data.js';
import { PAGES, PAGE, STEP, BOOK_N } from '../survival/book.js';
import * as pic from '../gfx/portrait.js';

const url = (m, s = 128) => `background-image:url(${pic.thing(m, s)})`;
const MODEL = { fish: (k) => 'fish_' + k, bug: (k) => 'bug_' + k, relic: (k) => k, res: (k) => RES[k].m, food: (k) => FOOD[k].m };
const DATA = { fish: FISH, bug: BUGS, relic: RELICS, res: RES, food: FOOD };
const size = (cm) => (cm >= 100 ? (cm / 100).toFixed(1) + 'm' : cm + 'cm');
const img = (kind, k, s) => (kind === 'foe' ? h('i', { style: `background-image:url(${pic.face(k)})` }) : h('i', { style: url(MODEL[kind](k), s) }));

const PEN = { fish: 'carp', bug: 'moth', relic: 'fossil', foe: 'howl', res: 'forge', food: 'camp' }; // the pen drawing below the pictures of a page
Object.assign(UI.prototype, {
  /* ---- a card slides in for every fish, insect and relic ---- */
  entry(kind, id, o = {}) { const Q = (this.entQ ||= []); Q.push([kind, id, o]); if (Q.length > 3) Q.shift(); if (!this.entOn) this.entNext(); },
  entNext() {
    const q = this.entQ.shift(); this.entOn = !!q; this.root.classList.toggle('card', !!q); if (!q) return; const [kind, id, o] = q, K = DATA[kind][id], P = PAGE[kind], N = this.g.isle, r = K.r ?? 1, E = (this.el.ent ||= this.root.appendChild(h('div.ents'))), rec = o.big && !o.first;
    const e = h('div.ent' + (o.first ? '.nw' : ''), { onpointerdown: (v) => { v.preventDefault(); this.bpg = kind; this.bsel = id; this.openMenu('beast'); } }, h('div.ep.r' + [0, 2, 4, 5][r], img(kind, id, 160)), h('div', h('small', o.first ? h('em', t(['새 그림!', 'New picture!'])) : rec ? h('em.rec', t(['최고 기록!', 'New record!'])) : null, N ? ` ${t(P.n)} ${N.filled(kind)}/${P.l.length}` : ''), h('b', t(K.n)), h('span', o.cm ? h('u', size(o.cm)) : null, o.gold ? [I('gold'), '+' + fmt(o.gold)] : null, o.gem ? [I('gem'), '+' + o.gem] : null, !o.first && o.n > 1 ? `×${o.n}` : null)));
    E.replaceChildren(e); clearTimeout(this.entT); this.entT = setTimeout(() => { e.classList.add('out'); setTimeout(() => { e.remove(); this.entNext(); }, 260); }, o.first ? 3300 : 1900);
  },

  /* ---- the book ---- */
  pg_beast(L, R) {
    const g = this.g, N = g.isle, re = () => this.page('beast'), cur = (this.bpg ||= 'fish'), n = N.drawn(), rank = Math.floor(n / STEP);
    L.append(h('div.btabs', [...PAGES, { id: 'ach', ic: 'medal', n: ['업적', 'Feats'] }].map((p) => { const a = p.l && N.filled(p.id), full = p.l && a >= p.l.length; return h('div.btn' + (p.id === cur ? '.sel' : '') + (full ? '.full' : ''), { onclick: () => { this.bpg = p.id; g.sfx('uiMove'); re(); } }, I(p.ic), h('small', p.l ? `${a}/${p.l.length}` : t(p.n))); })));
    if (cur === 'ach') { this.feats(L, R); return; } const P = PAGE[cur], have = N.filled(cur), w = N.won_(cur); L.append(h('div.h.bh', t(P.n), h('small', t(w < 1 ? ['다 채우면', 'Full page:'] : ['완성!', 'Complete!']), ' ', t(P.p).replace('{v}', P.v), w === 0.5 ? t([' (절반 받는 중)', ' (half won)']) : '')));
    if (cur === 'uniq') this.uniqs(L, R); else this.plates(L, R, cur, P); L.append(h('div.bfoot', h('span', I('book'), ` ${n}/${BOOK_N}`), h('div.bar', h('i', { style: `width:${((n % STEP) / STEP) * 100}%` })), h('span', t([`체력 +${rank}% · 공격력 +${(rank * 0.6).toFixed(1)}%`, `HP +${rank}% · ATK +${(rank * 0.6).toFixed(1)}%`])))); void have;
  },
  plates(L, R, cur, P) {
    const g = this.g, N = g.isle, l = P.l, got = (k) => N.get_(cur, k), sel = l.includes(this.bsel) ? this.bsel : l.find(got) || l[0]; let fresh = false;
    L.append(h('div.scr', h('div.grid.plates', l.map((k) => { const e = got(k), nw = e && !e[2]; if (nw && k === sel) { e[2] = 1; fresh = true; } return h('div.btn.cell' + (k === sel ? '.sel' : '') + (e ? (DATA[cur]?.[k].r ? '.r' + [0, 2, 4, 5][DATA[cur][k].r] : '') : '.dk'), { onclick: () => { this.bsel = k; g.sfx('uiMove'); this.page('beast'); } }, img(cur, k, 128), nw ? h('span.new', 'N') : null); })), PEN[cur] ? sk(PEN[cur]) : null)); if (fresh) g.keepMeta?.();
    const e = got(sel); if (cur === 'foe') { this.foePlate(R, sel, e); return; } const K = DATA[cur][sel], pill = (ic, s, c) => h('span.pill', c ? { style: `background:${c}` } : null, ic ? I(ic) : null, s), tags = [];
    if (cur === 'fish') { for (const w of K.w) tags.push(pill('drop', t(WATERS[w]), '#2f86b8')); } else if (cur === 'bug') tags.push(pill('leaf', t(HAUNT[K.h]), '#5a8a3a')); if (cur === 'fish' || cur === 'bug') { tags.push(pill(K.t === 'n' ? 'moon' : K.t ? 'sun' : 'clock', t(K.t === 'n' ? ['밤', 'Night'] : K.t ? ['낮', 'Day'] : ['언제나', 'Any time']), K.t === 'n' ? '#4a4a9a' : '#c8842a')); for (const b of K.b || []) tags.push(pill('map', t(LAND[b]))); }
    const rec = cur === 'food' && RECIPES.find((q) => q.food === sel), sub = K.r !== undefined ? h('small', { style: `color:${RAR[K.r].c}` }, '★'.repeat(K.r + 1) + ' ' + t(RAR[K.r].n)) : cur === 'relic' ? h('small', t(SETS[K.g])) : null;
    R.append(h('div.h', e ? t(K.n) : '???', sub), h('div.plate' + (e ? '' : '.dk'), img(cur, sel, 320), e && K.cm ? h('span.cm', t(['최고', 'Best']), ' ', size(e[1])) : null, e ? h('span.cnt', '×' + fmt(cur === 'res' || cur === 'food' ? Math.max(e[0], N.sv.got[sel] || 0) : e[0])) : null), h('div.rowb.tags', tags));
    if (cur === 'relic') { const s = l.filter((k) => RELICS[k].g === K.g); R.append(h('div.rowb.sets', s.map((k) => h('div.btn.cell' + (got(k) ? '' : '.dk') + (k === sel ? '.sel' : ''), { onclick: () => { this.bsel = k; this.page('beast'); } }, img(cur, k, 96))))); }
    R.append(h('div.txt', e && K.d ? t(K.d) : rec ? t([`${STATION[rec.at][0]}에서 만듭니다: ${Object.entries(rec.c).map(([k, v]) => (FOOD[k] || RES[k]).n[0] + ' ' + v).join(', ')}`, `Made at a ${STATION[rec.at][1].toLowerCase()}: ${Object.entries(rec.c).map(([k, v]) => v + ' ' + (FOOD[k] || RES[k]).n[1].toLowerCase()).join(', ')}`]) : GOODS[sel] ? t(GOODS[sel]) : cur === 'relic' ? t(['땅에 별 모양으로 갈라진 틈을 파면 나옵니다.', 'Dig where the ground has cracked in the shape of a star.']) : cur === 'fish' ? t(['물속 그림자 가까이에서 낚싯대를 던지세요.', 'Cast your line near a shadow in the water.']) : t(['버튼을 누른 채 살금살금 다가가 떼면 잡습니다.', 'Hold the button to creep up, let go to swing the net.']))); if (cur === 'food' && e) R.append(h('div.sub', `${t(['허기', 'Hunger'])} +${K.f} · ${t(['체력', 'Health'])} +${Math.round(K.h * 100)}%${K.b ? ' · ' + t(BUFFS[K.b[0]].n) : ''}`));
  },
  foePlate(R, k, e) {
    const S = this.g.S, d = ENEMIES[k] || BOSSES[k], W = { slam: ['내려찍기에 약함', 'Weak to slams'], back: ['등 뒤가 약점', 'Weak from behind'] }[d.weak]; if (!e) { R.append(h('div.h', '???'), h('div.plate.dk', h('i', { style: `background-image:url(${pic.face(k)})` })), h('div.txt', t(ENEMIES[k] ? ['아직 쓰러뜨리지 못한 적입니다. 밤이 깊을수록 새로운 적이 나타납니다.', 'You have not beaten this one yet. The later the night, the more new foes appear.'] : TITANS.includes(k) ? ['섬의 커다란 석상에 잠들어 있습니다. 만지면 깨어납니다.', 'Asleep in one of the great statues. Touch it and it wakes.'] : ['섬의 우두머리입니다.', 'One of the great ones of the island.']))); return; }
    R.append(h('div.h', t(d.name), h('small', t(['처치 {n}', 'Defeated {n}'], { n: fmt(Math.max(e[0], S.beast[k] || 0)) }))), h('div.bodyp', { style: `background-image:url(${pic.body(k, [], 400, 400)});max-height:55%` }), h('div.rowb', W ? h('span.pill', { style: `background:${d.weak === 'slam' ? '#d0742a' : '#2f86b8'}` }, I(d.weak === 'slam' ? 'slam' : 'turn'), t(W)) : null, d.fly ? h('span.pill', t(['비행', 'Flying'])) : null, d.shield ? h('span.pill', t(['방패', 'Shield'])) : null, d.resist ? h('span.pill', t(d.resist === 'fire' ? ['불에 강함', 'Resists fire'] : ['얼음에 강함', 'Resists ice'])) : null), h('div.txt', t(d.info || ['', ''])));
  },
  feats(L, R) { const l = this.g.quests.achs(), half = Math.ceil(l.length / 2), row = (a) => h('div.li', { style: 'display:flex' + (a.done ? '' : ';opacity:.8') }, I(a.done ? 'medal' : 'lock'), h('div', { style: 'flex:1' }, t(a.n), h('small', t(a.d)), h('div.bar', { style: 'height:calc(var(--u)*1.3)' }, h('i', { style: `width:${Math.min(100, (a.v / a.max) * 100)}%` }))), h('span.r', `${fmt(Math.min(a.v, a.max))}/${fmt(a.max)}`)); L.append(h('div.scr', l.slice(0, half).map(row))); R.append(h('div.sub', t(['업적을 이룰 때마다 잉크 결정을 얻습니다.', 'Each feat rewards ink crystals.'])), h('div.scr', l.slice(half).map(row))); },
});
void itPic;
