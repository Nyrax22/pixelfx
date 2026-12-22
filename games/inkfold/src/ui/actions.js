// The action buttons. Each one shows a picture and a word for what it would do at this very moment:
// the big one holds the weapon, or the axe beside a tree; the fold says whether it would cross, hide or stand up.
import { UI } from './ui.js';
import { h, svg } from './dom.js';
import { icon } from './icons.js';
import { t } from '../core/i18n.js';
import { clamp } from '../core/math.js';
import { settings } from '../core/save.js';
import { HEROES } from '../data/heroes.js';
import { TRAITS } from '../combat/traits.js';
import * as pic from '../gfx/portrait.js';

const HANDS = { sword: 'g_sword', bow: 'g_crossbow2', staff: 'g_staff', axe: 'g_axe2' };
const WORDS = { attack: ['공격', 'Attack'], chop: ['나무 베기', 'Chop'], mine: ['캐기', 'Mine'], pluck: ['뜯기', 'Pick'], put: ['여기 놓기', 'Place'], counter: ['반격!', 'Counter!'], ult: ['필살기', 'Ultimate'], potion: ['물약', 'Potion'], eat: ['먹기', 'Eat'], nofood: ['음식 없음', 'No food'], craft: ['만들기', 'Craft'], turn: ['돌리기', 'Turn'], stop: ['그만', 'Cancel'] };
const FOLD = { flat: ['2D로', 'Go 2D'], cross: ['건너기!', 'Cross!'], hide: ['숨기!', 'Hide!'], dry: ['잉크 부족', 'No ink'], stand: ['3D로', 'Go 3D'], pounce: ['덮치기!', 'Pounce!'] };

Object.assign(UI.prototype, {
  word(b, w) { const s = t(w); if (b.w_ === s) return; b.w_ = s; (b.lb ||= b.appendChild(h('span.lb'))).textContent = s; },
  face_(b, ic, p) { const k = ic + (p || ''); if (b.f_ === k) return; b.f_ = k; b.querySelector('svg').replaceWith(svg(icon(ic))); b.classList.toggle('wpic', !!p); b.style.setProperty('--wp', p ? `url(${p})` : 'none'); },
  // New hero, new weapon or another language: name everything again.
  actFaces(id) {
    const B = this.el.b, d = HEROES[id]; for (const k of ['s1', 's2', 'ult']) this.face_(B[k], d.skills[k].icon); for (const k of ['s1', 's2']) this.word(B[k], d.skills[k].lab); this.word(B.ult, WORDS.ult); const T = TRAITS[id].roll; this.face_(B.dodge, T.ic); this.word(B.dodge, T.lab); this.actMain();
  },
  // The big button.
  actMain() {
    const g = this.g, b = this.el.b.attack, q = this.useQ, d = HEROES[g.hero.id], v = this.vic, tool = g.isle?.sv.tool; const talk = q && !q.soft, arm = this.last.arm || 0; b.classList.toggle('talk', !!talk); b.classList.toggle('armed', arm > 0 && !talk);
    if (talk) { this.face_(b, q.npc ? 'talk' : 'grab'); this.word(b, this.useV); } else if (v === 'hammer') { this.face_(b, 'hammer'); this.word(b, WORDS.put); } else if (v === 'axe' || v === 'pick') { const lv = tool?.[v] || 0; this.face_(b, v, lv ? pic.thing((v === 'axe' ? 'g_taxe' : 'g_tpick') + (lv - 1)) : ''); this.word(b, v === 'axe' ? WORDS.chop : WORDS.mine); } else if (v === 'hand') { this.face_(b, 'grab'); this.word(b, WORDS.pluck); }
    else { this.face_(b, { sword: 'sword', bow: 'bow', staff: 'staff', axe: 'axe' }[d.weapon], pic.thing(g.weaponOf(d.id || g.hero.id)?.model || HANDS[d.weapon])); this.word(b, arm === 1 ? WORDS.counter : WORDS.attack); }
  },
  // The knight's answer or the archer's piercing bolt is ready: the big button says so.
  actTrait() { const q = this.g.hero.tr; this.set('arm', q.counter > 0 ? 1 : q.load ? 2 : 0, () => this.actMain()); },
  verb(ic) { if (this.vic === ic) return; this.vic = ic; this.actMain(); },
  focus(q) {
    const E = this.el; this.useQ = q; if (q) { this.useV = typeof q.verb === 'function' ? q.verb() : q.verb || ['살펴보기', 'Look']; E.ut.textContent = t(this.useV); E.use.classList.add('on'); } else E.use.classList.remove('on'); this.actMain();
  },
  // The fold: what it is good for now, how long the page can stay flat, and how long it still has to rest.
  actFold() {
    const g = this.g, b = this.el.b.fold, rest = g.foldCd > 0.35; let k; if (g.flat) { k = 'stand'; if (g.hid) for (const e of g.enemies) if (!e.dead && !e.sees && e.distTo(g.hero) < 3.6 + e.r) { k = 'pounce'; break; } }
    else if (rest) k = 'flat'; else if (g.ink < 12) k = 'dry'; else if (g.nudge > 0) k = 'cross'; else { k = 'flat'; if (g.inCombat && g.S.heroes[g.hero.id].hp < g.stats(g.hero.id).hp * 0.45) for (const e of g.enemies) if (!e.dead && e.aggro && !e.sees && e.distTo(g.hero) < 14) { k = 'hide'; break; } }
    this.set('fw', k, (v) => { this.word(b, FOLD[v]); this.face_(b, g.flat ? 'fold3' : 'fold2'); b.classList.toggle('call', v === 'cross' || v === 'hide' || v === 'pounce'); }); this.set('fi', Math.round((g.ink / g.inkMax) * 100), (v) => { b.style.setProperty('--p', v); b.classList.toggle('low', v < 25); });
    this.set('fc', rest ? Math.ceil((g.foldCd / Math.max(g.foldMax, 0.1)) * 60) : 0, (v) => { b.style.setProperty('--c', 100 - clamp(v / 60) * 100); b.classList.toggle('rest', v > 0); if (!v && !g.flat) { b.classList.remove('pop'); void b.offsetWidth; b.classList.add('pop'); if (g.isle && g.mode === 'play' && !g.lock) g.sfx('tick', null, 0.5); } });
    const s = g.flat ? Math.max(0, g.ink / g.inkDrain()) : rest ? g.foldCd : 0; this.set('ft', !s ? '' : s < 1 && rest ? s.toFixed(1) : String(Math.ceil(s)), (v) => (this.el.inkT.textContent = v)); this.set('foldOn', !!g.S.flags.fold, (v) => (b.style.display = v ? '' : 'none')); this.set('locked2', g.flatLock > 0 || g.dimLock > 0, (v) => b.classList.toggle('lockd', v));
  },
  flat(on) { this.root.classList.toggle('flat', on); this.last.fw = null; },
  // A tag under the hero while nobody can see them.
  hidden(on) { const e = (this.el.hid ||= this.root.insertBefore(h('div.hidt', svg(icon('hush')), h('b'), h('span')), this.el.boss)); if (on) { e.children[1].textContent = t(['숨음', 'Hidden']); e.children[2].textContent = t(['치면 기습 두 배', 'strike for double']); } e.classList.toggle('on', !!on); },
  actNames() { const B = this.el.b; for (const k in B) B[k].w_ = null; this.root.classList.toggle('nolab', settings.names === 0); this.last.fw = null; if (this.g.hero) this.actFaces(this.g.hero.id); },
  actWords: WORDS,
});
