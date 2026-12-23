// The day on screen: the card of the morning with its weather and three small notes, the slim bar when one of them moves on, and the page "today".
import { UI } from './ui.js';
import { h, svg, fmt } from './dom.js';
import { icon } from './icons.js';
import { t } from '../core/i18n.js';
import { SKIES, NOTES } from '../survival/today.js';
import { EVENTS } from '../survival/night.js';
import { times } from './night.js';
import * as pic from '../gfx/portrait.js';

const I = (n) => svg(icon(n)), face = (id, cls = '') => h('i.nf' + cls, { style: `background-image:url(${pic.face(id)})` });
const put = (e, ...k) => { e.append(...k.flat().filter((q) => q !== null && q !== undefined && q !== false)); return e; };
export const noteText = (q) => t(NOTES[q.k].x, { n: q.n });

Object.assign(UI.prototype, {
  /* ---------- the card of the morning ---------- */
  greet() { this.ban(5400, () => this.gcard()); },
  gcard() {
    const N = this.g.isle, E = this.el; if (!N) return; if (!E.gc) { E.gc = h('div.fcast.gcast', { onclick: () => { this.gcHide(); this.openNight('today'); } }); this.root.insertBefore(E.gc, E.layer); } const s = N.slips(), W = SKIES[N.sky_];
    E.gc.replaceChildren(h('div.fr', { style: `--ec:${W.c}` }, h('i.ei', I(W.ic)), h('div', h('b', t([`${N.sv.day}일째: ${W.n[0]}`, `Day ${N.sv.day}: ${W.n[1]}`])), h('span', t(W.d)))), h('div.sl3', h('b', I('clip'), t(['오늘의 쪽지', "Today's notes"])), s.l.map((q) => h('span' + (q.v >= q.n ? '.ok' : ''), I(NOTES[q.k].ic), noteText(q))))); E.gc.classList.add('on'); clearTimeout(this.gcT); this.gcT = setTimeout(() => this.gcHide(), 5200);
  },
  gcHide() { this.el.gc?.classList.remove('on'); },

  /* ---------- the slim bar ---------- */
  slip(i) {
    const N = this.g.isle, E = this.el; if (!N || !E.toasts) return; const q = N.slips().l[i], K = NOTES[q.k], done = q.v >= q.n; if (!E.sb) { E.sbI = h('span.sbi'); E.sbT = h('span.sbt'); E.sbN = h('em'); E.sbB = h('i'); E.sb = h('div.slipb', E.sbI, h('div', h('span.sbl', E.sbT, E.sbN), h('u', E.sbB))); } E.toasts.after(E.sb);
    const p = N.slipPay(); E.sbI.replaceChildren(I(done ? 'check' : K.ic)); E.sbT.textContent = noteText(q); E.sbN.replaceChildren(done ? I('gold') : '', done ? `+${fmt(p.gold)}` : `${q.v}/${q.n}`); E.sbB.style.width = (q.v / q.n) * 100 + '%'; E.sb.classList.toggle('ok', done); E.sb.classList.remove('on'); void E.sb.offsetWidth; E.sb.classList.add('on'); clearTimeout(this.sbT); this.sbT = setTimeout(() => E.sb.classList.remove('on'), done ? 2600 : 1700); this.last.slips = null;
  },
  // The pill under the clock.
  slipPill() { const N = this.g.isle, E = this.el, s = N.slips(), n = s.l.filter((q) => q.v >= q.n).length; this.set('slips', s.d + ':' + n, () => { E.slN.textContent = `${n}/${s.l.length}`; E.sl.classList.toggle('ok', n === s.l.length); }); },

  /* ---------- the page ---------- */
  np_today(L, R) {
    const g = this.g, N = g.isle, sv = N.sv, s = N.slips(), W = SKIES[N.sky_], p = N.slipPay(), A = h('div.scr'), n = s.l.filter((q) => q.v >= q.n).length;
    put(L, h('div.h', I('sun'), t([`${sv.day}일째`, `Day ${sv.day}`]), h('small', t(['오늘의 날씨', "Today's weather"]))), A); put(A, h('div.fr.wthr', { style: `--ec:${W.c}` }, h('i.ei', I(W.ic)), h('div', h('b', t(W.n)), h('span', t(W.d)))));
    put(A, h('div.wnext', [1, 2, 3].map((i) => { const w = SKIES[N.skyOf(sv.day + i)]; return h('div', h('small', t([`${sv.day + i}일`, `Day ${sv.day + i}`])), h('i.ei', { style: `--ec:${w.c}` }, I(w.ic)), h('span', t(w.n))); })));
    const ev = EVENTS[N.eventOf()], C = N.bossOn(sv.day) && N.chiefOf(sv.day); put(A, h('div.fr' + (C ? '.bad' : ''), { style: ev ? `--ec:${ev.c}` : '' }, C ? face(C[0], '.big') : h('i.ei' + (ev ? '.' + ev.ic : ''), I(ev ? ev.ic : 'moon')), h('div', h('b', t([`오늘 밤: ${C ? C[1][0] : ev ? ev.n[0] : '여느 밤'}`, `Tonight: ${C ? C[1][1] : ev ? ev.n[1] : 'a plain night'}`])), h('span', t([`몬스터 힘 ${times(N.threat(sv.day))}`, `Foe strength ${times(N.threat(sv.day))}`])))));
    const B = h('div.scr'); put(R, h('div.h', I('clip'), t(['오늘의 쪽지', "Today's notes"]), h('small', `${n} / ${s.l.length}`)), B); for (const q of s.l) { const K = NOTES[q.k], ok = q.v >= q.n; put(B, h('div.slr' + (ok ? '.ok' : ''), h('i.ei', { style: `--ec:${ok ? '#6a9a3a' : ['#b0763a', '#b8484a', '#5a78b8'][K.g]}` }, I(ok ? 'check' : K.ic)), h('div', h('b', noteText(q)), h('div.slu', h('u', h('i', { style: `width:${(q.v / q.n) * 100}%` })), h('em', `${q.v}/${q.n}`))), h('span.pill', I('gold'), fmt(p.gold)))); }
    put(B, h('div.slall' + (s.all ? '.ok' : ''), h('span', t(s.all ? ['모두 끝냈습니다! 새 쪽지는 내일 아침에 옵니다.', 'All done! New notes come tomorrow morning.'] : ['세 장을 모두 끝내면', 'For finishing all three'])), s.all ? null : h('span.pill', I('gem'), String(p.gem)), h('small', t(s.run + (s.all ? 1 : 0) ? [`${s.run + (s.all ? 1 : 0)}일 연속으로 모두 끝냈습니다. 이어 갈수록 결정이 늘어납니다.`, `${s.run + (s.all ? 1 : 0)} days in a row. Each day more brings more crystals.`] : ['날마다 이어 가면 결정이 늘어납니다.', 'Do it day after day for more crystals.']))));
    const S = N.sprites(); put(R, h('div.slsp', { onclick: () => { g.sfx('uiMove'); } }, h('i.ei', { style: '--ec:#c99a2e' }, I('eye')), h('div', h('b', t([`종이 요정 ${S.n}명`, `Paper sprites: ${S.n}`])), h('span', S.next ? t([`${S.next[0] - S.n}명 더 찾으면 선물을 줍니다. 어딘가 어색한 곳을 살펴보세요.`, `${S.next[0] - S.n} more until a present. Look for things that seem out of place.`]) : t(['선물을 모두 받았습니다.', 'You have had every present.'])))));
  },
});
