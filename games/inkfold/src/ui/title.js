// The title and the credits.
import { UI } from './ui.js';
import { h, svg } from './dom.js';
import { icon } from './icons.js';
import { t } from '../core/i18n.js';
import { loadSlot, settings } from '../core/save.js';
import { fill, isHand } from '../core/view.js';

const I = (n) => svg(icon(n));
export const CREDITS = `잉크폴드 / INKFOLD

3D models: KayKit by Kay Lousberg (CC0)
Icons and extra art: Kenney (CC0)
Paper creatures, terrain, effects: made for this game

Music and sound: composed and synthesised for this game
FluidR3 GM SoundFont by Frank Wen (MIT)

Fonts: Jua, Gowun Batang (SIL OFL 1.1)
Engine: three.js (MIT)

놀아 주셔서 고맙습니다.
Thank you for playing.`;
Object.assign(UI.prototype, {
  title() {
    this.titleOff(); this.show(false); const g = this.g, l = ['v0', 'v1', 'v2'].map(loadSlot).filter((q) => q?.sv), run = l.find((q) => q.slot === settings.slot) || l.sort((a, b) => (b.saved || 0) - (a.saved || 0))[0], click = (fn) => () => { g.sfx('ui'); g.audio?.unlock(); if (isHand() && settings.full) fill(); fn(); };
    const E = (this.ttl = h('div.title', h('div.logo', h('div', h('span.a', t(['잉크', 'Ink'])), h('span.b', t(['폴드', 'fold']))), h('p', t(['짓고, 모으고, 밤을 버티는 종이 섬 모험', 'Build, collect and outlast the night']))), h('div.tbtns', run ? h('div.btn.big.first', { onclick: click(() => g.loadGame(run.slot)) }, I('play'), t(['모험 이어하기', 'Continue']), h('small', ` ${t([`${run.sv.day}일째`, `Day ${run.sv.day}`])} · Lv.${run.lvl}`)) : h('div.btn.big.first', { onclick: click(() => this.runMenu('v0')) }, I('sun'), t(['모험 시작', 'Start'])), h('div.rowb', run ? h('div.btn.b2', { onclick: click(() => this.isleSlots()) }, I('plus'), t(['새 모험', 'New run'])) : null, h('div.btn.b2', { onclick: click(() => this.archive()) }, I('stamp'), t(['서고', 'Archive']))), h('div.rowb', h('div.btn.b2', { onclick: click(() => this.titleSet()) }, I('gear'), t(['설정', 'Settings'])), h('div.btn.b2', { onclick: click(() => this.credits()) }, I('heart'), t(['만든 사람들', 'Credits'])))), h('div.tcopy', 'v1.0.0')));
    this.el.layer.append(E); this.layers.push(E); E.onBack = false; this.focusFirst(E);
  },
  titleOff() { if (!this.ttl) return; const i = this.layers.indexOf(this.ttl); if (i >= 0) this.layers.splice(i, 1); this.ttl.remove(); this.ttl = null; },
  tail_() { if (this.ttl) { this.titleOff(); this.title(); this.layers.splice(this.layers.indexOf(this.ttl), 1); this.layers.unshift(this.ttl); this.el.layer.prepend(this.ttl); } },
  titleSet() { const go = () => { const m = this.bookEl([['set', 'gear', ['설정', 'Settings']]], 'set', () => {}, true); this.tab = 'set'; m.p1.append(h('div.scr', this.settings_(go))); this.redo(m); }; go(); },
  credits() { const m = this.bookEl([['c', 'heart', ['만든 사람들', 'Credits']]], 'c', () => {}, true); this.tab = 'c'; m.p1.append(h('div.scr', h('div.cred', CREDITS))); this.redo(m); },
});
