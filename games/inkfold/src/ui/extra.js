// Bounty board, bookcase tower, big moments and the ending.
import { UI } from './ui.js';
import { h, svg, fmt } from './dom.js';
import { icon } from './icons.js';
import { t } from '../core/i18n.js';
import { HEROES } from '../data/heroes.js';
import { TRAITS } from '../combat/traits.js';
import { ENEMIES } from '../data/enemies.js';
import { REGIONS } from '../world/regions.js';
import { BOONS } from '../story/tower.js';
import { CREDITS } from './title.js';
import * as pic from '../gfx/portrait.js';

const I = (n) => svg(icon(n)), wait = (ms) => new Promise((r) => setTimeout(r, DEV && window.FAST ? 1 : ms));
Object.assign(UI.prototype, {
  openBoard() { const g = this.g, Q = g.quests, S = g.S, m = this.bookEl([['b', 'quest', ['현상 수배', 'Bounties']]], 'b', () => {}, true); this.tab = 'b'; const l = Q.bounties(); m.p1.append(h('div.h', I('quest'), t(['현상 수배', 'Bounties'])), h('div.scr', l.map((b) => { S.quests['*tmp'] = { b: { ...b, lv: S.lvl } }; const D = Q.bdef('*tmp'); delete S.quests['*tmp']; const on = !!S.quests['*' + b.k]; return h('div.li', { style: 'display:flex' }, h('i.bface', { style: `background-image:url(${pic.face(b.k)})` }), h('div', { style: 'flex:1' }, t(ENEMIES[b.k].name), ` ×${b.n}`, h('small', t(REGIONS[b.map].name)), h('div.rowb', Q.rewardList(D.reward).map((r) => h('span.pill', I(r[0]), r[1])))), h('div.btn' + (on ? '.off' : ''), { onclick: () => { if (Q.takeBounty(b)) { g.toast(['수배를 맡았습니다.', 'Bounty accepted.'], 'quest'); this.openBoard(); } else g.sfx('deny'); } }, t(on ? ['진행 중', 'Active'] : ['맡기', 'Accept']))); }), !l.length ? h('div.empty', t(['새 수배는 레벨이 오르면 붙습니다.', 'New bounties appear when you level up.'])) : null), h('div.sub', t(['수배를 마치면 보상이 바로 도착합니다.', 'Rewards arrive as soon as a bounty is done.']))); this.redo(m); },
  openTower() { const g = this.g, S = g.S, m = this.bookEl([['t', 'tower', ['끝없는 책장', 'Bookcase']]], 't', () => {}, true); this.tab = 't'; const start = [1, ...[5, 10, 15, 20, 25, 30, 40, 50].filter((n) => n <= S.st.tower)].slice(-3); m.p1.append(h('div.h', I('tower'), t(['끝없는 책장', 'The Endless Bookcase']), h('small', `${t(['최고', 'Best'])} ${S.st.tower}${t(['층', 'F'])}`)), h('div.scr', h('div.txt', t(['층마다 새로운 싸움이 펼쳐집니다. 이길 때마다 축복 하나를 고르고, 다섯 층마다 강한 적과 큰 보상이 기다립니다. 언제든 나올 수 있고, 얻은 것은 모두 남습니다.', 'Every floor unfolds a new fight. Choose a blessing after each win. Every fifth floor holds a powerful foe and a great reward. Leave whenever you like; you keep everything you earn.'])), h('div.sub', { style: 'margin-top:.8em' }, t(['쓰러지면 등반이 끝나고 마을에서 깨어납니다.', 'If you fall, the climb ends and you wake in the village.']))), h('div.rowb.end', start.map((n) => h('div.btn' + (n === start[start.length - 1] ? '.first' : '.b2'), { onclick: () => { this.popAll(); g.towerStart(n); } }, I('up'), n === 1 ? t(['1층부터', 'From floor 1']) : t(['{n}층부터', 'From floor {n}'], { n }))))); this.redo(m); },
  // Pick one of three blessings. Resolves with the index.
  boons(list) { return new Promise((ok) => { const m = h('div.menu.over', h('div.boonw', h('h2', t(['축복을 고르세요', 'Choose a blessing'])), h('div.boons', list.map((b, i) => { const B = BOONS[b]; return h('div.btn.boon' + (i ? '' : '.first'), { onclick: () => { this.g.sfx('questDone'); this.pop(); ok(b); } }, I(B.ic), h('b', t(B.n)), h('span', t(B.d))); })))); this.push(m, false); m.onBack = false; }); },
  join(id) { const E = this.el.lvup, d = HEROES[id]; E.replaceChildren(h('i.jf', { style: `background-image:url(${pic.face(id, 256)})` }), h('b', t(d.name)), h('span', t(d.title)), h('small', t(['동료가 되었습니다', 'has joined you'])), h('small.trn', I(TRAITS[id].ic), t(TRAITS[id].n), ' · ', t(TRAITS[id].short))); E.classList.remove('on'); void E.offsetWidth; E.classList.add('on'); },
  great(n) { this.ban(2600, () => this.great_(n)); },
  great_(n) { const E = this.el.lvup; this.g.sfx('levelup'); E.replaceChildren(I('star'), h('b', t(n)), h('small', t(['되찾았습니다', 'has been won back']))); E.classList.remove('on'); void E.offsetWidth; E.classList.add('on'); },
  async ending() { this.g.audio?.music('title', 1.5); const E = h('div.menu.end', h('div.endc', h('div.logo', h('div', h('span.a', t(['잉크', 'Ink'])), h('span.b', t(['폴드', 'fold'])))), h('div.cred', CREDITS), h('p', t(['이야기는 계속됩니다. 끝없는 책장과 남은 부탁들이 기다립니다.', 'The story goes on. The Endless Bookcase and a few more favours await.'])))); let done = false; this.push(E, () => { done = true; }); E.addEventListener('pointerdown', () => { if (E.t0 && performance.now() - E.t0 > 1500) done = true; }); E.t0 = performance.now(); this.g.paused = false; for (let i = 0; i < 260 && !done; i++) await wait(100); this.pop(); },
  // The phone's back button.
  sysBack() { if (this.layers.length > 1 || (this.layers.length && !this.ttl)) { this.back(); return true; } if (this.ttl) return false; if (this.g.mode === 'play' && !this.g.lock) { this.openMenu(); return true; } return true; },
  tick() { const g = this.g; if (g.mode === 'title') g.titleTick?.(g.rdt || 0.016); },
});
void fmt;
