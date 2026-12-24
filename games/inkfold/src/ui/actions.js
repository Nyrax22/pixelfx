// The action buttons. Each one shows a picture and a word for what it would do at this very moment:
// the big one holds the weapon, or the axe beside a tree, and becomes the slam in the air; the jump says when it would climb or glide.
import { UI } from './ui.js';
import { h } from './dom.js';
import { sign } from './emblem.js';
import { t } from '../core/i18n.js';
import { settings } from '../core/save.js';
import { HEROES } from '../data/heroes.js';
import { TRAITS } from '../combat/traits.js';
import * as pic from '../gfx/portrait.js';

const HANDS = { sword: 'g_sword', bow: 'g_crossbow2', staff: 'g_staff', axe: 'g_axe2' };
const WORDS = { attack: ['공격', 'Attack'], hit: ['치기', 'Hit'], chop: ['나무 베기', 'Chop'], mine: ['캐기', 'Mine'], pluck: ['뜯기', 'Pick'], put: ['여기 놓기', 'Place'], counter: ['반격!', 'Counter!'], slam: ['내려찍기!', 'Slam!'], ult: ['필살기', 'Ultimate'], potion: ['물약', 'Potion'], eat: ['먹기', 'Eat'], nofood: ['음식 없음', 'No food'], net: ['잡기', 'Catch'], rod: ['낚시', 'Fish'], wait: ['기다리기', 'Wait'], bite: ['당기기!', 'Pull!'], pull: ['연타!', 'Tap fast!'], craft: ['만들기', 'Craft'], turn: ['돌리기', 'Turn'], stop: ['그만', 'Cancel'] };
const JUMP = { jump: ['점프', 'Jump'], up: ['오르기', 'Climb'], out: ['물 밖으로', 'Get out'], glide: ['날개 펴기', 'Glide'], again: ['한 번 더', 'Again'] };

Object.assign(UI.prototype, {
  word(b, w) { const s = t(w); if (b.w_ === s) return; b.w_ = s; (b.lb ||= b.appendChild(h('span.lb'))).textContent = s; },
  face_(b, ic, p) { const k = ic + (p || ''); if (b.f_ === k) return; b.f_ = k; b.querySelector('.sg').replaceWith(sign(ic)); b.classList.toggle('wpic', !!p); b.style.setProperty('--wp', p ? `url(${p})` : 'none'); },
  // New hero, new weapon or another language: name everything again.
  actFaces(id) {
    const B = this.el.b, d = HEROES[id]; for (const k of ['s1', 's2', 'ult']) this.face_(B[k], d.skills[k].icon); for (const k of ['s1', 's2']) this.word(B[k], d.skills[k].lab); this.word(B.ult, WORDS.ult); const T = TRAITS[id].roll; this.face_(B.dodge, T.ic); this.word(B.dodge, T.lab); this.actMain();
  },
  // The big button.
  actMain() {
    if (this.g.isle?.bm) return; const g = this.g, b = this.el.b.attack, q = this.useQ, d = HEROES[g.hero.id], v = this.vic, tool = g.isle?.sv.tool; const sky = this.last.sky, talk = q && !q.soft && !sky, arm = this.last.arm || 0; b.classList.toggle('talk', !!talk); b.classList.toggle('sky', !!sky); b.classList.toggle('armed', (arm > 0 && !talk) || v === 'bite' || v === 'pull'); const line = v === 'wait' || v === 'bite' || v === 'pull'; if (line) b.classList.remove('talk', 'sky');
    if (line || ((v === 'rod' || v === 'net') && !talk && !sky)) { this.face_(b, v === 'net' ? 'net' : 'rod', pic.thing(v === 'net' ? 't_net' : 't_rod')); this.word(b, WORDS[v]); } else if (sky) { this.face_(b, 'slam'); this.word(b, WORDS.slam); } else if (talk) { this.face_(b, q.npc ? 'talk' : 'grab'); this.word(b, this.useV); } else if (v === 'hammer') { this.face_(b, 'hammer'); this.word(b, WORDS.put); } else if (v === 'axe' || v === 'pick') { const lv = tool?.[v] || 0; this.face_(b, v, lv ? pic.thing((v === 'axe' ? 'g_taxe' : 'g_tpick') + (lv - 1)) : ''); this.word(b, v === 'axe' ? WORDS.chop : WORDS.mine); } else if (v === 'hand') { this.face_(b, 'grab'); this.word(b, WORDS.pluck); }
    else { this.face_(b, { sword: 'sword', bow: 'bow', staff: 'staff', axe: 'axe' }[d.weapon], pic.thing(g.weaponOf(d.id || g.hero.id)?.model || HANDS[d.weapon])); this.word(b, arm === 1 ? WORDS.counter : v === 'hit' ? WORDS.hit : WORDS.attack); }
  },
  // The knight's answer or the archer's piercing bolt is ready, or there is air to come down from: the big button says so.
  actTrait() { const o = this.g.hero, q = o.tr; this.set('sky', o.air > 0.45 && !o.glide && o.state !== 'dead' && o.state !== 'busy', () => this.actMain()); this.set('arm', q.counter > 0 ? 1 : q.load ? 2 : 0, () => this.actMain()); },
  verb(ic) { if (this.vic === ic) return; this.vic = ic; this.actMain(); },
  focus(q) {
    const E = this.el; this.useQ = q; if (q) { this.useV = typeof q.verb === 'function' ? q.verb() : q.verb || ['살펴보기', 'Look']; E.ut.textContent = t(this.useV); E.use.classList.add('on'); } else E.use.classList.remove('on'); this.actMain();
  },
  // The jump: over a step, out of the water, or on paper wings.
  actJump() {
    const g = this.g, o = g.hero, b = this.el.b.jump; if (o.wet && o.air < 0.05) this.jk = o.deep === undefined ? 'out' : 'jump'; else if (o.air > 0.05) this.jk = !o.glide && !o.sky && g.stats(o.id).pow.sky ? 'again' : g.isle?.wings && !o.glide ? 'glide' : 'jump'; else if ((this.jt = (this.jt || 0) - 1) < 0) { this.jt = 5; this.jk = g.level.ledge(o, Math.sin(o.yaw), Math.cos(o.yaw)) !== null ? 'up' : 'jump'; }
    this.set('jw', this.jk || 'jump', (v) => { this.word(b, JUMP[v]); this.face_(b, v === 'glide' ? 'wing' : 'jump'); b.classList.toggle('near', v !== 'jump'); }); this.set('swim', !!o.swim, (v) => this.root.classList.toggle('swim', v));
  },
  actNames() { const B = this.el.b; for (const k in B) B[k].w_ = null; this.root.classList.toggle('nolab', settings.names === 0); this.last.jw = null; if (this.g.hero) this.actFaces(this.g.hero.id); },
  actWords: WORDS,
});
