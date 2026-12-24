// Giving companions work: the page in the book, their faces on the main screen, and what they did while the game was closed.
import { UI } from './ui.js';
import { h, svg, fmt } from './dom.js';
import { icon } from './icons.js';
import { sign } from './emblem.js';
import { t, josa } from '../core/i18n.js';
import { HEROES, ORDER } from '../data/heroes.js';
import { RES, FOOD } from '../survival/data.js';
import { JOBS, TALENT, mmss } from '../survival/jobs.js';
import { BIO, PLACE_N } from '../survival/isle.js';
import * as pic from '../gfx/portrait.js';

const I = (n) => svg(icon(n)), P = (id) => h('i', { style: `background-image:url(${pic.thing((RES[id] || FOOD[id]).m, 96)})` }), hex = (c) => '#' + c.toString(16).padStart(6, '0');
const LIST = ['follow', 'wood', 'mine', 'forage', 'hunt', 'scout', 'stay'], HERE = ['wood', 'mine', 'forage', 'hunt', 'stay'], AFAR = ['wood', 'mine', 'forage', 'hunt'];
const RISK = (Q) => (Q.safe ? ['s', ['밤에도 안전', 'Safe at night']] : Q.p < 0.25 ? ['l', ['습격 드묾', 'Few attacks']] : Q.p < 0.5 ? ['m', ['가끔 습격', 'Some attacks']] : ['h', ['자주 습격', 'Many attacks']]);
const loot = (l, n = 3) => h('span.loot', l.slice(0, n).map(([r, v]) => h('span', P(r), v >= 10 ? Math.round(v) : v < 0.1 ? '' : v.toFixed(1))));

const party0 = UI.prototype.party;
Object.assign(UI.prototype, {
  // The faces under the health bar. On the island each shows its work, and a flag opens the page of orders.
  party() {
    party0.call(this); const g = this.g, N = g.isle, E = this.el; if (!N) return; for (const c of E.party.children) c.append(h('em.jb')); E.party.append(h('div.pc.flag', { onpointerdown: (e) => { e.preventDefault(); e.stopPropagation(); this.openJobs(); } }, h('u'), sign('flag'), h('span.lb', t(['일 맡기기', 'Orders'])))); E.wp = h('div.pc.flag.wpb', { onpointerdown: (e) => { e.preventDefault(); e.stopPropagation(); this.openWarp(); } }, h('u'), sign('warp'), h('span.lb', t(['순간이동', 'Teleport'])), h('kbd', 'P')); E.party.append(E.wp); this.last.wp = null; this.last.jobs = null; this.jobs();
  },
  // Badges: what each one is doing. Called when something changes and once a second.
  jobs() {
    const N = this.g.isle, E = this.el; if (!N) return; for (const c of E.party.children) { const id = c.dataset.id; if (!id) continue; const j = N.job(id), aw = N.away(id), sos = j?.sos > 0, k = !j ? '' : j.go > 0 ? 'boot' : JOBS[j.k].ic, key = k + aw + sos; if (c.dataset.k !== key) { c.dataset.k = key; c.classList.toggle('away', aw); c.classList.toggle('sos', sos); c.querySelector('.jb').replaceChildren(...(k ? [I(sos ? 'skull' : k)] : [])); } if (sos) c.style.setProperty('--s', Math.round((j.sos / 32) * 100)); }
  },
  autoTag(k) { const E = this.el; if (!E.auto) { E.auto = h('div.autot'); this.root.append(E.auto); } E.auto.classList.toggle('on', !!k); if (k) E.auto.replaceChildren(I(JOBS[k].ic), h('span', t(JOBS[k].n), h('small', t(['맡겨 두었습니다. 움직이면 직접 조종합니다.', 'Working alone. Move to take over.'])))); },
  // at: a place was chosen on the map; the work that pays best there is already picked out.
  openJobs(id, at) { const g = this.g, N = g.isle; if (g.mode !== 'play' || g.lock) return; this.jid = id || this.jid; if (at) { let bv = 0; for (const k of AFAR) { const q = N.spots(this.jid, k).find((s) => s.pin); if (q && q.v > bv) { bv = q.v; this.jk = k; } } } this.openMenu('jobs'); },
  jobState(id) {
    const N = this.g.isle, j = N.job(id), H = this.g.S.heroes[id]; if (id === this.g.S.hero) return N.auto ? [JOBS[N.auto.k].ic, t(['맡겨 둠', 'On their own']) + ' · ' + t(JOBS[N.auto.k].n)] : ['hero', t(['직접 조종 중', 'You are playing them'])]; if (H.hp <= 0) return ['heart', t(['쓰러짐 · 새벽에 일어남', 'Down until dawn'])]; if (!j) return ['party', t(JOBS.follow.n)]; if (j.sos > 0) return ['skull', t(['습격당하는 중!', 'Under attack!'])]; if (j.go > 0) return ['boot', (j.k === 'follow' ? t(['돌아오는 중', 'On the way back']) : t(['가는 중', 'On the way'])) + ' ' + mmss(j.go)];
    const w = N.where(id), p = N.placeAt(w.x, w.z), d = Math.round(Math.hypot(w.x - this.g.hero.x, w.z - this.g.hero.z) / 2), where = p && p.t !== 'islet' ? PLACE_N[p.t] || PLACE_N.mark : BIO[N.W.biome(w.x / 2, w.z / 2)][0]; return [JOBS[j.k].ic, `${t(JOBS[j.k].n)} · ${t(where)}${d > 20 ? ` ${fmt(d)}m` : ''}`];
  },
  pg_jobs(L, R_) {
    const g = this.g, N = g.isle, S = g.S, re = () => this.page('jobs'); if (!S.party.includes(this.jid)) this.jid = S.party.find((i) => i !== S.hero) || S.hero; const id = this.jid, me = id === S.hero, j = me ? N.auto : N.job(id), k = LIST.includes(this.jk) ? this.jk : j?.k || (me ? null : 'follow');
    L.append(h('div.h', I('flag'), t(['일 맡기기', 'Orders'])), h('div.scr', ORDER.map((q) => { const on = S.party.includes(q); if (!on) return h('div.li.jr.lk', h('span.fc', '?'), h('div', t(['아직 만나지 못함', 'Not found yet']), h('small', t(['우리에 갇힌 동료를 구하세요', 'Free them from a cage'])))); const [ic, s] = this.jobState(q), lv = N.workLv(q), J = N.job(q), bag = q !== S.hero && J?.away ? Object.entries(J.bag || {}) : []; return h('div.btn.li.jr' + (q === id ? '.sel' : '') + (J?.sos > 0 ? '.sos' : ''), { onclick: () => { g.sfx('uiMove'); this.jid = q; this.jk = null; re(); } }, h('span.fc', { style: `background-image:url(${pic.face(q)});--hc:${hex(HEROES[q].color)}` }), h('div', t(HEROES[q].name), h('em', t([`솜씨 ${lv}`, `Work ${lv}`])), h('small', I(ic), ' ', s), bag.length ? loot(bag, 4) : null)); })), h('div.sub', t(['멀리 보낸 동료는 모은 것을 종이비행기로 보내옵니다. 얼굴을 누르면 그 자리로 바꿔 직접 움직입니다.', 'Those far away send what they gather by paper plane. Press a face to take over where they stand.'])));
    const tile = (q) => { const m = TALENT[id][q]; return h('div.btn.jt' + (q === k ? '.sel' : '.b2') + (me && q === 'scout' ? '.off' : ''), { onclick: () => { if (me && q === 'scout') return g.sfx('deny'); g.sfx('uiMove'); this.jk = q; if (q === 'follow' || q === 'scout') { N.order(id, q); this.jk = null; } re(); } }, I(q === 'follow' && me ? 'hand' : JOBS[q].ic), h('span', t(q === 'follow' && me ? ['직접 조종', 'Play them'] : JOBS[q].n)), m > 1.3 ? h('em', t(['특기', 'Best'])) : null); };
    R_.append(h('div.rowb', { style: 'flex-wrap:nowrap' }, h('span.fc.big', { style: `background-image:url(${pic.face(id)});--hc:${hex(HEROES[id].color)}` }), h('div', h('div', { style: 'font-size:1.16em;color:#a8433a' }, t(HEROES[id].name)), h('div.sub', this.jobState(id)[1])), !me && N.away(id) ? h('div.btn.b2', { style: 'margin-left:auto', onclick: () => { this.popAll(); g.swapTo(id); } }, I('swap'), t(['이 동료로 바꾸기', 'Take over'])) : null), h('div.jts', LIST.map(tile))); const B = h('div.scr'); R_.append(B);
    if (!k || k === 'follow' || k === 'scout') { B.append(h('div.txt', !k ? t(['일을 고르면 이 자리에서 알아서 일합니다. 언제든 움직이면 다시 직접 조종합니다.', 'Pick some work and they carry on alone right here. Move at any time to take over again.']) : t(JOBS[k].d))); if (k === 'scout' && !me) B.append(h('div.sub', id === 'sera' ? t(['세라는 찾아낸 마을과 책갈피를 바로 갈 수 있는 곳으로 표시합니다.', 'Sera marks every village and bookmark she finds, so you can travel there at once.']) : t(['세라에게 맡기면 훨씬 빠르고, 찾아낸 책갈피로 바로 갈 수 있습니다.', 'Sera does this much faster, and you can travel to the bookmarks she finds.']))); return; }
    const row = (ic, n, sub, Y, Q, on) => h('div.btn.li.js', { onclick: on }, I(ic), h('div', n, h('small', sub), Y ? h('div.yl', loot(Y.l), h('small', t(['1분에', 'a minute']))) : null), Q ? h('span.rk.' + RISK(Q)[0], t(RISK(Q)[1])) : null), send = (at) => { N.order(id, k, at); this.jk = null; if (me) this.popAll(); else re(); };
    if (HERE.includes(k)) { const X = g.hero, Y = k === 'stay' ? null : N.yields(id, k, X.x, X.z); B.append(row('pin', t(['여기서', 'Right here']), t(k === 'stay' ? ['지금 있는 자리를 지킵니다', 'Holds the place where you stand'] : ['내 눈앞에서 일합니다', 'Works where you can see it']), Y, null, () => send())); }
    if (AFAR.includes(k) && !me) { const l = N.spots(id, k); B.append(h('div.sub', { style: 'margin:.5em 0 .2em' }, t(['멀리 보내기', 'Send them away']))); for (const q of l) { const b = t(BIO[N.W.biome(q.x / 2, q.z / 2)][0]); B.append(row(q.own ? 'home' : q.pin ? 'pin' : q.p && /village|mark/.test(q.p.t) ? 'mark' : 'map', h('span', t(q.n), q.Y.bonus > 1 ? h('em.bn', `+${Math.round((q.Y.bonus - 1) * 100)}%`) : null), `${b} · ${fmt(Math.round(q.d / 2))}m`, q.Y, q.Q, () => send(q))); } if (l.length < 3) B.append(h('div.sub', t(['지도를 밝힐수록 보낼 곳이 늘어납니다. 지도에 표식을 찍어 두면 그곳으로도 보낼 수 있습니다.', 'The more of the map you uncover, the more places you can choose. A pin on the map works too.']))); }
  },
  // What they gathered while the game was closed.
  awayReport(list, ms) {
    const g = this.g, hrs = ms / 36e5, m = h('div.menu.over', h('div.obox.away', h('h2', t(['자리를 비운 사이', 'While you were away'])), h('div.sub', hrs >= 1 ? t([`${Math.floor(hrs)}시간 동안 동료들이 일했습니다.`, `Your companions worked for ${Math.floor(hrs)} hours.`]) : t([`${Math.round(ms / 6e4)}분 동안 동료들이 일했습니다.`, `Your companions worked for ${Math.round(ms / 6e4)} minutes.`])), list.map(([id, k, got]) => h('div.li.jr', h('span.fc', { style: `background-image:url(${pic.face(id)});--hc:${hex(HEROES[id].color)}` }), h('div', t(HEROES[id].name), h('small', I(JOBS[k].ic), ' ', t(JOBS[k].n)), h('span.loot', Object.entries(got).map(([r, n]) => h('span', P(r), '+' + n)))))), h('div.rowb', h('div.btn.first.grow', { onclick: () => { g.sfx('heart'); this.pop(); } }, t(['받기', 'Collect']))))); this.push(m);
  },
  // Where everyone is, on the island map.
  jobDots(X, Y, dot, lab) { const g = this.g, N = g.isle; for (const id of g.S.party) { if (id === g.S.hero || !N.job(id)) continue; const w = N.where(id), a = X(w.x / 48), b = Y(w.z / 48); dot(a, b, 0.95, hex(HEROES[id].color), N.job(id).sos > 0 ? '#ff4a3a' : '#2b1d2a'); lab(a, b, t(HEROES[id].name), '#ffffff'); } },
});
void josa;
