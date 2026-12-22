// Title, save slots and credits.
import { UI } from './ui.js';
import { h, svg } from './dom.js';
import { icon } from './icons.js';
import { t } from '../core/i18n.js';
import { loadSlot, dropSlot, settings } from '../core/save.js';
import { REGIONS } from '../world/regions.js';
import * as pic from '../gfx/portrait.js';

const I = (n) => svg(icon(n)); const time = (s) => `${Math.floor(s / 3600)}:${String(Math.floor(s / 60) % 60).padStart(2, '0')}`;
export const CREDITS = `잉크폴드 / INKFOLD

3D models: KayKit by Kay Lousberg (CC0)
Icons and extra art: Kenney (CC0)
Paper creatures, terrain, effects: made for this game

Music and sound: composed and synthesised for this game
FluidR3 GM SoundFont by Frank Wen (MIT)

Fonts: Jua, Gowun Batang, Galmuri (SIL OFL 1.1)
Engine: three.js (MIT)

읽어 주셔서 고맙습니다.
Thank you for reading.`;
Object.assign(UI.prototype, {
  title() {
    this.titleOff(); this.show(false); const g = this.g, last = (ids) => { const l = ids.map(loadSlot); return l.find((q) => q && q.slot === settings.slot) || l.filter(Boolean).sort((a, b) => (b.saved || 0) - (a.saved || 0))[0]; }, run = last(['v0', 'v1', 'v2']), tale = last([0, 1, 2]), click = (fn) => () => { g.sfx('ui'); g.audio?.unlock(); fn(); };
    const E = (this.ttl = h('div.title', h('div.logo', h('div', h('span.a', t(['잉크', 'Ink'])), h('span.b', t(['폴드', 'fold']))), h('p', t(['세계를 접으며 살아남는 모험', 'Fold the world. Live through the night.']))), h('div.tbtns', run ? h('div.btn.big.first', { onclick: click(() => g.loadGame(run.slot)) }, I('play'), t(['모험 이어하기', 'Continue']), h('small', ` ${t([`${run.sv.day}일째`, `Day ${run.sv.day}`])} · Lv.${run.lvl}`)) : h('div.btn.big.first', { onclick: click(() => this.runMenu('v0')) }, I('sun'), t(['생존 모험 시작', 'Start surviving'])), h('div.rowb', run ? h('div.btn.b2', { onclick: click(() => this.isleSlots()) }, I('plus'), t(['새 모험', 'New run'])) : null, h('div.btn.b2', { onclick: click(() => (tale ? g.loadGame(tale.slot) : this.newSlot(0))) }, I('book'), t(['이야기', 'Story'])), h('div.btn.b2', { onclick: click(() => this.archive()) }, I('stamp'), t(['서고', 'Archive']))), h('div.rowb', tale ? h('div.btn.b2', { onclick: click(() => this.slots()) }, I('mark'), t(['이야기 저장', 'Story saves'])) : null, h('div.btn.b2', { onclick: click(() => this.titleSet()) }, I('gear'), t(['설정', 'Settings'])), h('div.btn.b2', { onclick: click(() => this.credits()) }, I('heart')))), h('div.tcopy', 'v1.0.0')));
    this.el.layer.append(E); this.layers.push(E); E.onBack = false; this.focusFirst(E);
  },
  titleOff() { if (!this.ttl) return; const i = this.layers.indexOf(this.ttl); if (i >= 0) this.layers.splice(i, 1); this.ttl.remove(); this.ttl = null; },
  tail_() { if (this.ttl) { const o = this.ttl; this.titleOff(); this.title(); this.layers.splice(this.layers.indexOf(this.ttl), 1); this.layers.unshift(this.ttl); this.el.layer.prepend(this.ttl); void o; } },
  slots() { const m = this.bookEl([['s', 'mark', ['저장 목록', 'Save slots']]], 's', () => {}, true); this.tab = 's'; m.p1.append(h('div.scr', [0, 1, 2].map((i) => { const S = loadSlot(i); if (!S) return h('div.btn.li.slot', { onclick: () => { this.g.sfx('ui'); this.newSlot(i); } }, I('plus'), h('div', t(['새로운 이야기', 'New story']), h('small', t(['빈 책장', 'Empty shelf'])))); return h('div.btn.li.slot', { onclick: () => { this.g.sfx('ui'); this.g.loadGame(i); } }, h('div.faces', S.party.map((id) => h('div.fc', { style: `background-image:url(${pic.face(id)})` }))), h('div', { style: 'margin-left:calc(var(--u)*3)' }, `Lv.${S.lvl} · ${t(REGIONS[S.last?.map]?.name || REGIONS.prologue.name)}`, h('small', `${t([['이야기', '모험', '도전'], ['Story', 'Normal', 'Hard']].map((q) => q[S.diff]))} · ${time(S.time)}`)), h('div.bt', h('div.btn.br', { style: 'min-height:calc(var(--u)*8);padding:.3em .8em .4em', onclick: (e) => { e.stopPropagation(); this.confirm(t(['이 저장을 지울까요? 되돌릴 수 없습니다.', 'Delete this save? This cannot be undone.']), t(['지우기', 'Delete']), () => { dropSlot(i); this.slots(); this.tail_(); }); } }, I('trash')))); }))); this.redo(m); },
  newSlot(i) { const pick = (d) => { this.g.sfx('questDone'); this.popAll(); this.g.newGame(i, d); }; const D = [[0, 'tea', ['이야기', 'Story'], ['적이 약하고 덜 공격합니다. 이야기를 편하게 즐기고 싶을 때.', 'Gentle foes. For enjoying the tale.']], [1, 'sword', ['모험', 'Normal'], ['권장 난이도입니다.', 'The recommended way to play.']], [2, 'skull', ['도전', 'Hard'], ['적이 강하고 쉬지 않고 덤빕니다.', 'Relentless foes that hit hard.']]]; const m = this.bookEl([['n', 'book', ['난이도', 'Difficulty']]], 'n', () => {}, true); this.tab = 'n'; m.p1.append(h('div.h', t(['어떻게 읽을까요?', 'How would you like to read?'])), h('div.scr', D.map(([d, ic, n, x]) => h('div.btn.li.slot' + (d === 1 ? '.sel.first' : ''), { onclick: () => pick(d) }, I(ic), h('div', { style: 'font-size:1.1em' }, t(n), h('small', t(x)))))), h('div.sub', t(['설정에서 언제든 바꿀 수 있습니다.', 'You can change this any time in the settings.']))); this.redo(m); },
  titleSet() { const go = () => { const m = this.bookEl([['set', 'gear', ['설정', 'Settings']]], 'set', () => {}, true); this.tab = 'set'; m.p1.append(h('div.scr', this.settings_(go))); this.redo(m); }; go(); },
  credits() { const m = this.bookEl([['c', 'heart', ['만든 사람들', 'Credits']]], 'c', () => {}, true); this.tab = 'c'; m.p1.append(h('div.scr', h('div.cred', CREDITS))); this.redo(m); },
});
