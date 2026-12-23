// The sheet for the one spot to come back to: set it here, go there, move it, or take it away.
import { UI } from './ui.js';
import { h, svg, fmt } from './dom.js';
import { icon } from './icons.js';
import { t } from '../core/i18n.js';

const I = (n) => svg(icon(n)), CU = 48;

Object.assign(UI.prototype, {
  openWarp(after) {
    const g = this.g, N = g.isle; if (!N || g.mode !== 'play' || g.lock || this.layers.some((l) => l.classList.contains('wsheet'))) return; const w = N.warpInfo(), bad = N.warpBad(), busy = g.inCombat || g.boss, done = () => { this.pop(); after?.(); }, b = (ic, n, fn, cls = '') => h('div.btn' + cls, { onclick: fn }, I(ic), t(n));
    const map = w ? this.mapBit(N.sv.warp.x, N.sv.warp.z) : this.mapBit(g.hero.x, g.hero.z), far = w && w.d > 3;
    const row = w ? [b('warp', ['그곳으로 가기', 'Go there'], () => { if (!far) return; if (busy) { N.goWarp(); return; } this.bmap = null; this.popAll(); N.goWarp(); }, '.first' + (far && !busy ? '' : '.off')), b('pin', ['여기로 옮기기', 'Move it here'], () => { if (N.setWarp()) done(); }, '.b2' + (bad || !far ? '.off' : '')), b('trash', ['지우기', 'Remove'], () => { N.clearWarp(); done(); }, '.b2')] : [b('warp', ['여기에 찍기', 'Set it here'], () => { if (N.setWarp()) done(); }, '.first' + (bad ? '.off' : ''))];
    const say = w ? [h('b', t(w.n)), ' · ', far ? t([`${fmt(w.d)}m 떨어짐`, `${fmt(w.d)}m away`]) : t(['바로 여기', 'Right here'])] : [t(['지금 서 있는 곳을 순간이동 지점으로 찍습니다.\n섬 어디에서든 이곳으로 단숨에 돌아올 수 있습니다.', 'Marks the spot where you stand.\nFrom anywhere on the island you can come back to it at once.'])];
    this.push(h('div.menu.over.wsheet', h('div.obox', h('h2', I('warp'), ' ', t(['순간이동 지점', 'Teleport point'])), map, h('p', ...say, h('small', t(busy && w ? ['싸우는 동안에는 순간이동할 수 없습니다.', 'You cannot teleport during a fight.'] : bad && !w ? bad : ['쓰러지면 이 지점에서 다시 일어납니다. 한 곳만 찍을 수 있고, 언제든 옮기거나 지울 수 있습니다.', 'If you fall you get up here again. There is only one, and you can move or remove it any time.']))), h('div.rowb', ...row, b('close', ['닫기', 'Close'], () => { g.sfx('uiBack'); this.pop(); }, '.b2')))));
    g.sfx('page');
  },
  // A piece of the island map round a spot, just to look at.
  mapBit(x, z) { const c = h('canvas'), box = h('div.wmap', c), V = { x: x / CU, z: z / CU, s: 5.2 }; let n = 0; const go = () => { if (!box.isConnected && n++ > 4) return; const q = Math.min(2.5, window.devicePixelRatio || 1), w = box.clientWidth, ht = box.clientHeight; if (w && ht) { c.width = Math.round(w * q); c.height = Math.round(ht * q); if (!this.paintMap(c, V, q, null, false)) return; } requestAnimationFrame(go); }; requestAnimationFrame(go); return box; },
});
