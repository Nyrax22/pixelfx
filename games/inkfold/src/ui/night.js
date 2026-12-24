// The nights on screen: what dusk foretells, how the night went, the page that looks ahead, gear that is put on with one tap, and the shelf of one-of-a-kind pieces.
import { UI, itPic } from './ui.js';
import { h, svg, fmt } from './dom.js';
import { icon } from './icons.js';
import { t } from '../core/i18n.js';
import { HEROES } from '../data/heroes.js';
import { ENEMIES } from '../data/enemies.js';
import { BOSSES } from '../actors/boss.js';
import { TITANS } from '../actors/titans.js';
import { RARITY, BASES, POWERS, UNIQ, STATS, itemName, itemPower } from '../data/items.js';
import { canWear } from '../rpg/state.js';
import { CHIEFS, DAY } from '../survival/data.js';
import { STAGES, EVENTS, GRADE } from '../survival/night.js';
import * as pic from '../gfx/portrait.js';

const I = (n) => svg(icon(n)), face = (id, cls = '') => h('i.nf' + cls, { style: `background-image:url(${pic.face(id)})` }), hex = (c) => '#' + c.toString(16).padStart(6, '0');
const put = (e, ...k) => { e.append(...k.flat().filter((q) => q !== null && q !== undefined && q !== false)); return e; };
export const times = (v) => '×' + (v < 10 ? v.toFixed(1) : Math.round(v));
const GR = ['S', 'A', 'B', 'C'];
// What each grade takes, and what lies in the chest at dawn for it.
const NEED = { S: ['거의 다 쓰러뜨리고 적게 다침', 'Nearly all, barely hurt'], A: ['열에 여덟을 쓰러뜨림', 'Eight in ten'], B: ['열에 넷을 쓰러뜨림', 'Four in ten'], C: ['숨어서 새벽까지 버팀', 'Hid until dawn'] };
const PRIZE = { S: ['장비 2개 · 결정 3', '2 pieces of gear, 3 crystals'], A: ['좋은 장비 1~2개 · 결정 2', '1 or 2 good pieces, 2 crystals'], B: ['장비 1개', '1 piece of gear'], C: ['재료만', 'Materials only'] };

Object.assign(UI.prototype, {
  /* ---------- the card at dusk ---------- */
  forecast() { this.ban(7000, () => this.fcast()); },
  fcast() {
    const N = this.g.isle, E = this.el; if (!N) return; if (!E.fc) { E.fc = h('div.fcast', { onclick: () => { E.fc.classList.remove('on'); this.openNight(); } }); this.root.insertBefore(E.fc, E.layer); } const d = N.sv.day, x = N.threat(d), up = d > 1 ? Math.round((x / N.threat(d - 1) - 1) * 100) : 0, big = N.bossNight && N.sv.chiefDay !== d, ev = EVENTS[N.eventOf(d)], news = N.news(d), S0 = N.stage(d), S1 = d > 1 ? N.stage(d - 1) : S0, rows = [];
    if (big) { const C = N.chiefOf(d); rows.push(h('div.fr.bad', face(C[0], '.big'), h('div', h('b', t(C[1])), h('span', t(['우두머리가 옵니다. 반쯤 쓰러뜨리면 분노합니다.', 'A chief is coming. At half health it goes into a rage.']))))); } if (ev) rows.push(h('div.fr', { style: `--ec:${ev.c}` }, h('i.ei.' + ev.ic, I(ev.ic)), h('div', h('b', t(ev.n)), h('span', t(ev.d))))); if (news.length) rows.push(h('div.fr', h('div.nfs', news.map((k) => face(k))), h('div', h('b', t(['처음 나타나는 적', 'New tonight'])), h('span', news.map((k) => t(ENEMIES[k].name)).join(', '))))); if (S0 > S1) rows.push(h('div.fr', { style: `--ec:${hex(STAGES[S0].c)}` }, h('i.ei', I('up')), h('div', h('b', t([`이제부터 ${STAGES[S0].n[0]} 몬스터`, `From now on: ${STAGES[S0].n[1]} foes`])), h('span', t(STAGES[S0].d)))));
    if (!rows.length) rows.push(h('div.fr', h('i.ei', I('moon')), h('div', h('b', t(['해가 집니다', 'The sun is setting'])), h('span', t(d === 1 ? ['곧 적이 몰려옵니다. 불빛 곁에서 준비하세요.', 'Foes are on their way. Get ready by the light of a fire.'] : ['불빛 곁에서 밤을 준비하세요.', 'Get ready by the light of a fire.']))))); const w = ev ? t(ev.w) : big ? t(['장비 2개와 하나뿐인 보물', '2 pieces of gear and a one-of-a-kind treasure']) : null;
    E.fc.replaceChildren(h('div.fh', h('b', t([`${d}일째 밤`, `Night ${d}`])), h('span.thr', I('skull'), t(['몬스터 힘', 'Foe strength']), h('em', times(x)), up > 0 ? h('small', `▲${up}%`) : null)), ...rows, w ? h('div.fp', I('gold'), t([`전리품: ${w}`, `Spoils: ${w}`])) : ''); E.fc.className = 'fcast on' + (big ? ' chief' : ''); clearTimeout(this.fcT); this.fcT = setTimeout(() => E.fc.classList.remove('on'), 6700);
  },
  fcHide() { this.el.fc?.classList.remove('on'); },

  /* ---------- the card at dawn ---------- */
  dawnCard(q) { this.fcHide(); this.ban(3500, () => this.dcard(q)); },
  dcard(q) {
    const E = this.el, N = this.g.isle; if (!N) return; if (!E.dc) { E.dc = h('div.dcast'); this.root.insertBefore(E.dc, E.layer); } const x = N.threat(q.day + 1); E.dc.replaceChildren(h('div.stampg.g' + q.g, q.g), h('div.dl', h('b', t(GRADE[q.g])), h('span', t([`물리친 적 ${q.k} / ${q.n}`, `Foes beaten ${q.k} / ${q.n}`]), ' · ', t([`다친 양 ${Math.round(q.h * 100)}%`, `Harm taken ${Math.round(q.h * 100)}%`])), h('span', h('em.g_', I('gold'), ` +${fmt(q.gold)}`), I('skull'), ' ', t([`내일 밤 몬스터 힘 ${times(x)}`, `Foe strength tomorrow ${times(x)}`])))); E.dc.classList.remove('on'); void E.dc.offsetWidth; E.dc.classList.add('on'); this.g.sfx(q.g === 'S' ? 'questDone' : 'stampit');
  },

  /* ---------- the page that looks ahead ---------- */
  openNight(tab) { const g = this.g; if (g.mode !== 'play' || g.lock || !g.isle || this.layers.length) return; g.sfx('book'); this.fcHide(); const N = g.isle; this.nightPage(tab || (N.sv.t >= DAY.dusk ? 'night' : 'today')); },
  nightTabs() { return [['today', 'clip', ['오늘', 'Today']], ['night', 'moon', ['밤', 'Nights']]]; },
  nightPage(tab) { const m = this.bookEl(this.nightTabs(), tab, (q) => this.nightPage(q)); this.ntab = tab; this['np_' + tab](m.p1, m.p2, m); this.tab_ = this.tab; this.redo(m); },
  np_night(L, R) {
    const N = this.g.isle, sv = N.sv, d = sv.day, x = N.threat(d), ev = EVENTS[N.eventOf(d)], big = N.bossOn(d), C = big && N.chiefOf(d), news = N.news(d), s = N.stage(d), B = h('div.scr');
    put(L, h('div.h', I('moon'), t([`${d}일째 밤`, `Night ${d}`]), h('small.thr', I('skull'), t(['몬스터 힘', 'Foe strength']), h('em', times(x)))), B);
    if (C) put(B, h('div.fr.bad', face(C[0], '.big'), h('div', h('b', t(C[1])), h('span', t(sv.chiefDay === d ? ['오늘 밤 이미 쓰러뜨렸습니다.', 'Already beaten tonight.'] : ['우두머리가 옵니다. 반쯤 쓰러뜨리면 분노해 부하를 부릅니다.', 'A chief is coming. At half health it rages and calls for help.'])))));
    if (ev) put(B, h('div.fr', { style: `--ec:${ev.c}` }, h('i.ei.' + ev.ic, I(ev.ic)), h('div', h('b', t(ev.n)), h('span', t(ev.d)), h('span.wn', I('gold'), t([`전리품: ${ev.w[0]}`, `Spoils: ${ev.w[1]}`]))))); if (!C && !ev) put(B, h('div.fr', h('i.ei', I('moon')), h('div', h('b', t(['여느 밤', 'A plain night'])), h('span', t(['특별한 일은 없습니다. 몬스터는 어제보다 강합니다.', 'Nothing out of the ordinary, but the foes are stronger than last night.'])))));
    if (news.length) put(B, h('div.fr', h('div.nfs', news.map((k) => face(k))), h('div', h('b', t(['처음 나타나는 적', 'New tonight'])), h('span', news.map((k) => t(ENEMIES[k].name)).join(', ')))));
    put(B, h('div.sub.nh', t(['새벽 전리품은 얼마나 싸웠는지로 정해집니다', 'Beat more of them for better spoils'])), h('div.grs', GR.map((k) => h('div', h('i.stampg.sm.g' + k, k), h('span', t(NEED[k])), h('em', t(PRIZE[k]))))));
    const T = h('div.scr'); put(R, h('div.h', I('hour'), t(['앞으로의 밤', 'The nights ahead'])), T); for (let i = 1; i < 8; i++) { const q = d + i, e = EVENTS[N.eventOf(q)], c = N.bossOn(q) && N.chiefOf(q), n = N.news(q), up = N.stage(q) > N.stage(q - 1); put(T, h('div.nr' + (c ? '.bad' : ''), h('b', t([`${q}일`, `${q}`])), c ? face(c[0]) : h('i.ei' + (e ? (i < 3 ? '.' + e.ic : '') : '.no'), { style: e && i < 3 ? `--ec:${e.c}` : '' }, I(e ? (i < 3 ? e.ic : 'star') : 'moon')), h('span', c ? t(c[1]) : e ? t(i < 3 ? e.n : ['특별한 밤', 'A special night']) : n.length ? t([`새 몬스터: ${ENEMIES[n[0]].name[0]}${n.length > 1 ? ` 외 ${n.length - 1}` : ''}`, `New: ${ENEMIES[n[0]].name[1]}${n.length > 1 ? ` +${n.length - 1}` : ''}`]) : t(['여느 밤', 'A plain night']), up ? h('small', { style: `color:${hex(STAGES[N.stage(q)].c)}` }, I('up'), t([`${STAGES[N.stage(q)].n[0]} 몬스터`, `${STAGES[N.stage(q)].n[1]} foes`])) : null), h('em', times(N.threat(q))))); }
    put(R, h('div.stg', STAGES.map((q, i) => h('span' + (i === s ? '.on' : i < s ? '.was' : ''), { style: `--ec:${q.c ? hex(q.c) : '#a08c6c'}` }, t(q.n)))), h('div.sub', t(STAGES[s].d)));
  },

  /* ---------- gear that has just been found ---------- */
  // Who would be stronger with it: the hero in front first, then the others.
  whoFor(it) { const S = this.g.S, k = BASES[it.b].k; let b = null; for (const id of [S.hero, ...S.party.filter((i) => i !== S.hero)]) { if (!canWear(id, it) || !S.heroes[id]) continue; const o = S.heroes[id].eq[k], up = itemPower(it) - (o ? itemPower(o) : 0); if (up > 0 && (!b || (b.id !== S.hero && up > b.up))) b = { id, up }; } return b; },
  item(it) {
    const g = this.g, E = this.el, r = RARITY[it.r], w = g.S.inv.includes(it) && this.whoFor(it), e = h('div.icard' + (it.r > 2 ? '.fine' : '') + (it.q ? '.uniq' : ''), { style: `--rc:${r.c}` }, h('div.ii', itPic(it)), h('div', h('b', t(itemName(it))), h('span', t(r.n) + ' · Lv.' + it.l, w ? h('em.up', ` ▲${w.up}`) : null), it.g && it.r > 3 ? h('span.pw', t(POWERS[it.g].d)) : null)); let out = 0; const bye = (ms) => { clearTimeout(out); out = setTimeout(() => { e.on_ = null; e.classList.add('out'); setTimeout(() => e.remove(), 350); }, ms); };
    if (w) { const b = h('div.wear', { onpointerdown: (q) => { q.preventDefault(); q.stopPropagation(); e.on_?.(); } }, w.id === g.S.hero ? null : h('i', { style: `background-image:url(${pic.face(w.id)})` }), t(['착용', 'Wear']), h('kbd', 'T')); e.append(b); e.on_ = () => { e.on_ = null; if (!g.S.inv.includes(it) || !g.S.party.includes(w.id)) return bye(0); this.equip(w.id, it); b.replaceChildren(I('check')); b.classList.add('ok'); g.save(); bye(700); for (const q of E.items.children) q.look_?.(); }; e.look_ = () => { if (e.on_ && this.whoFor(it)?.id !== w.id) { e.on_ = null; b.remove(); e.querySelector('.up')?.remove(); bye(900); } }; }
    E.items.append(e); while (E.items.children.length > 3) { const l = [...E.items.children].filter((q) => q !== e), o = l.find((q) => !q.on_) || l.find((q) => !q.classList.contains('uniq')) || l[0]; o.on_ = null; o.remove(); } bye(w ? 7500 : it.q ? 5200 : 2800);
  },
  // The key does what the newest button says, a treasure's first.
  wearNow() { const l = [...this.el.items.children].reverse().filter((q) => q.on_), e = l.find((q) => q.classList.contains('uniq')) || l[0]; if (e) e.on_(); return !!e; },

  /* ---------- the shelf of one-of-a-kind pieces ---------- */
  bearer(id) { const b = UNIQ[id].by, C = CHIEFS.find((c) => c[0] === b); return C ? { n: C[1], k: b, s: ['우두머리의 밤에 나타납니다', 'Comes on a chief’s night'] } : { n: BOSSES[b].name, k: b, s: b === 'king' ? ['왕좌에서 기다립니다', 'Waits on the throne'] : TITANS.includes(b) ? ['섬의 커다란 석상에 잠들어 있습니다', 'Asleep in a great statue on the island'] : this.g.isle ? ['섬의 제단을 지킵니다', 'Guards an altar on the island'] : ['이야기 속 우두머리입니다', 'A boss of the story'] }; },
  uniqs(L, R) {
    const g = this.g, S = g.S, M = g.meta?.uq || {}, seen = (k) => (S.uq?.[k] || 0) + (M[k] || 0), l = Object.keys(UNIQ), cur = l.includes(this.usel) ? this.usel : l.find(seen) || l[0], n = l.filter(seen).length, own = [...S.inv, ...S.party.flatMap((i) => Object.values(S.heroes[i].eq))].filter(Boolean), as = (k) => { const b = UNIQ[k].b; return { b: typeof b === 'string' ? b : b[HEROES[S.hero].weapon], r: 5, q: k, g: k, l: 1, a: [] }; };
    L.append(h('div.scr', h('div.grid', l.map((k) => { const on = seen(k); return h('div.btn.cell' + (k === cur ? '.sel' : '') + (on ? '' : '.dk'), { style: `--rc:${on ? RARITY[5].c : '#8a7a6a'}`, onclick: () => { this.usel = k; g.sfx('uiMove'); this.page('beast'); } }, itPic(as(k)), own.some((q) => q.q === k) ? h('span.new', '✓') : null); })))); L.append(h('div.sub', t(['세상에 하나뿐인 장비', 'One-of-a-kind gear']), ` ${n} / ${l.length}`));
    const U = UNIQ[cur], on = seen(cur), B = this.bearer(cur), it = as(cur); R.append(h('div.rowb', { style: 'flex-wrap:nowrap' }, h('div.pic' + (on ? '' : '.dk'), { style: `--rc:${on ? RARITY[5].c : '#8a7a6a'}` }, itPic(it)), h('div', h('div', { style: `color:${RARITY[5].c};font-size:1.16em;line-height:1.2` }, on ? t(U.n) : '???'), h('div.sub', t(BASES[it.b].k === 'w' ? ['무기 · 앞에 선 영웅의 모양으로 나옵니다', 'Weapon, shaped for the hero in front'] : BASES[it.b].k === 'a' ? ['방어구', 'Armour'] : ['장신구', 'Charm'])))), h('div.pow', I('star'), ' ', h('b', { style: 'font-weight:400' }, t(POWERS[cur].n)), h('br'), t(POWERS[cur].d)), h('div.sub', on ? U.a.map((s) => t(STATS[s].n)).join(' · ') : ''), h('div.fr' + (on ? '' : '.bad'), { style: 'margin-top:auto' }, face(B.k, '.big'), h('div', h('b', t(B.n)), h('span', t(B.s)), h('span', t(on ? ['다시 쓰러뜨리면 셋에 하나꼴로 또 떨어뜨립니다.', 'Drops it again about one time in three.'] : ['처음 쓰러뜨리면 반드시 떨어뜨립니다.', 'Sure to drop it the first time you win.'])))));
  },
});
