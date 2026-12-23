// Big moments, and the phone's back button.
import { UI } from './ui.js';
import { h, svg } from './dom.js';
import { icon } from './icons.js';
import { t } from '../core/i18n.js';
import { HEROES } from '../data/heroes.js';
import { TRAITS } from '../combat/traits.js';
import * as pic from '../gfx/portrait.js';

const I = (n) => svg(icon(n));
Object.assign(UI.prototype, {
  join(id) { const E = this.el.lvup, d = HEROES[id]; E.replaceChildren(h('i.jf', { style: `background-image:url(${pic.face(id, 256)})` }), h('b', t(d.name)), h('span', t(d.title)), h('small', t(['동료가 되었습니다', 'has joined you'])), h('small.trn', I(TRAITS[id].ic), t(TRAITS[id].n), ' · ', t(TRAITS[id].short))); E.classList.remove('on'); void E.offsetWidth; E.classList.add('on'); },
  great(n, sub) { this.ban(2600, () => this.great_(n, sub)); },
  great_(n, sub) { const E = this.el.lvup; this.g.sfx('levelup'); E.replaceChildren(I('star'), h('b', t(n)), h('small', t(sub || ['되찾았습니다', 'has been won back']))); E.classList.remove('on'); void E.offsetWidth; E.classList.add('on'); },
  sysBack() { if (this.layers.length > 1 || (this.layers.length && !this.ttl)) { this.back(); return true; } if (this.ttl) return false; if (this.g.mode === 'play' && !this.g.lock) { this.openMenu(); return true; } return true; },
});
