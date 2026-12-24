// The title and the credits.
import { UI } from './ui.js';
import { h } from './dom.js';
import { I, sk } from './emblem.js';
import { t } from '../core/i18n.js';
import { loadSlot, settings } from '../core/save.js';
import { fill, isHand } from '../core/view.js';

export const CREDITS = `잉크폴드 / INKFOLD

Heroes and buildings: KayKit by Kay Lousberg (CC0)
More models and icons: Kenney (CC0)
Creatures, statues, nature, food, interface,
terrain and effects: made for this game

Music and sound: composed and synthesised for this game
FluidR3 GM SoundFont by Frank Wen (MIT)

Fonts: Jua, Gowun Batang (SIL OFL 1.1)
Engine: three.js (MIT)

놀아 주셔서 고맙습니다.
Thank you for playing.`;
export const LOGO = () => t(['img/ui/logo_ko.webp', 'img/ui/logo_en.webp']);
Object.assign(UI.prototype, {
  title() {
    this.titleOff(); this.show(false); const g = this.g, l = ['v0', 'v1', 'v2'].map(loadSlot).filter((q) => q?.sv), run = l.find((q) => q.slot === settings.slot) || l.sort((a, b) => (b.saved || 0) - (a.saved || 0))[0], click = (fn) => () => { g.sfx('ui'); g.audio?.unlock(); if (isHand() && settings.full) fill(); fn(); };
    const E = (this.ttl = h('div.title', h('div.logo', h('img', { src: LOGO(), alt: t(['잉크폴드', 'Inkfold']), draggable: 'false' }), h('p', t(['짓고, 모으고, 밤을 버티는 섬 모험', 'Build, collect and outlast the night']))), h('div.tbtns', run ? h('div.btn.big.first', { onclick: click(() => g.loadGame(run.slot)) }, I('play'), t(['모험 이어하기', 'Continue']), h('small', ` ${t([`${run.sv.day}일째`, `Day ${run.sv.day}`])} · Lv.${run.lvl}`)) : h('div.btn.big.first', { onclick: click(() => this.runMenu('v0')) }, I('sun'), t(['모험 시작', 'Start'])), h('div.rowb', run ? h('div.btn.b2', { onclick: click(() => this.isleSlots()) }, I('plus'), t(['새 모험', 'New run'])) : null, h('div.btn.b2', { onclick: click(() => this.archive()) }, I('stamp'), t(['서고', 'Archive']))), h('div.rowb', h('div.btn.b2', { onclick: click(() => this.titleSet()) }, I('gear'), t(['설정', 'Settings'])), h('div.btn.b2', { onclick: click(() => this.credits()) }, I('heart'), t(['만든 사람들', 'Credits'])), this.canInstall() ? h('div.btn.b2', { onclick: click(() => this.install_()) }, I('down'), t(['앱으로 설치', 'Install'])) : null)), h('div.tcopy', 'v1.0.0')));
    this.el.layer.append(E); this.layers.push(E); E.onBack = false; this.focusFirst(E);
  },
  titleOff() { if (!this.ttl) return; const i = this.layers.indexOf(this.ttl); if (i >= 0) this.layers.splice(i, 1); this.ttl.remove(); this.ttl = null; },
  // The web version can be put on the phone as an app. 1: the browser asks, 2: an iPhone, where the player does it by hand.
  canInstall() { return window.INKFOLD_INSTALL ? 1 : document.querySelector('link[rel="manifest"]') && navigator.standalone === false ? 2 : 0; },
  install_() {
    const e = window.INKFOLD_INSTALL; if (e) { window.INKFOLD_INSTALL = null; e.prompt(); e.userChoice?.then(() => this.tail_(), () => 0); return; }
    this.push(h('div.menu.over', h('div.obox', h('p', { style: 'margin-top:0' }, t(['사파리 아래쪽의 공유 버튼을 누르고 "홈 화면에 추가"를 고르면 잉크폴드가 앱으로 설치됩니다.', 'Tap the share button of Safari, then "Add to Home Screen": Inkfold becomes an app on your phone.'])), h('div.rowb', h('div.btn.first', { onclick: () => { this.g.sfx('ui'); this.pop(); } }, t(['알겠습니다', 'Got it']))))));
  },
  tail_() { if (this.ttl) { this.titleOff(); this.title(); this.layers.splice(this.layers.indexOf(this.ttl), 1); this.layers.unshift(this.ttl); this.el.layer.prepend(this.ttl); } },
  titleSet() { const go = () => { const m = this.bookEl([['set', 'gear', ['설정', 'Settings']]], 'set', () => {}, true); this.tab = 'set'; m.p1.append(h('div.scr', this.settings_(go))); this.redo(m); }; go(); },
  credits() { const m = this.bookEl([['c', 'heart', ['만든 사람들', 'Credits']]], 'c', () => {}, true); this.tab = 'c'; m.p1.append(h('div.scr', h('div.cred', CREDITS), sk('four'))); this.redo(m); },
});
addEventListener('inkfold-install', () => window.G?.ui?.tail_?.());
