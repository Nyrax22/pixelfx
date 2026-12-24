// Small carved pictures (one sheet, assets/img/ui/em.webp): emblems of verses, coats, charms and treasures, and the ivory signs on buttons and tabs.
import { h, svg } from './dom.js';
import { icon } from './icons.js';
import SHEET from '../../assets/img/em.json';

const { w: W, h: H, t: T } = SHEET;
const at = ([x, y, s]) => `background-size:${((W / s) * 100).toFixed(2)}% ${((H / s) * 100).toFixed(2)}%;background-position:${((x / (W - s)) * 100).toFixed(3)}% ${((y / (H - s)) * 100).toFixed(3)}%`;
export const hasEmb = (id) => !!T[id];
export const emb = (id, cls = '') => h('i.emb' + cls, { style: at(T[id] || T['.star']) });
// A small picture in a line of text: painted ones where there are any (coins, gems, weather …), the plain drawn sign otherwise.
export const I = (n) => T['i_' + n] ? h('i.emb.ic', { style: at(T['i_' + n]) }) : svg(icon(n));
export const sign = (n, cls = '') => h('i.emb.sg' + cls, { style: at(T['.' + n] || T['.star']) });
// A pen drawing that fills the empty rest of a page, if there is enough of it.
export const sk = (n, cls = '') => h('i.pen' + cls, { style: `--sk:url(img/ui/sk_${n}.webp)` });
// The pictures the interface is built from, fetched and decoded before the first menu opens.
export const loadKit = () => Promise.all(KIT.map((n) => { const i = new Image(); i.src = `img/ui/${n}.webp`; return i.decode().catch(() => 0); }));
const KIT = 'em table bookl bookr board note btn btn2 btnr btnb btng row rowon r0 r1 r2 r3 r4 r5 rk rv ron card0 card1 card2 ribbon plank tag tagn tagd trough seal k0 kg ko kr kb kv kt kd compass pring t_craft t_jobs t_party t_bag t_gear t_verse t_map t_beast t_set'.split(' ');
