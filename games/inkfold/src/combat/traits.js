// What makes each hero fight in a way of their own: a trait that grows with training, their own way to dodge
// and their own way to come down from a jump (combat/slam.js).
import { TAU, clamp } from '../core/math.js';
import { D, F } from '../gfx/fx.js';
import { lang, t } from '../core/i18n.js';

const R = Math.random, pct = (v) => Math.round(v * 100);
// v(l): the numbers at training level l + 1. d, dodge and slam are what the menu says about it.
export const TRAITS = {
  rian: {
    ic: 'riposte', n: ['반격의 방패', 'Riposte'], short: ['막고 되받아치기', 'Block and strike back'], roll: { ic: 'run', lab: ['구르기', 'Roll'] }, v: (l) => ({ a: 7.5 - l * 0.75, b: 2.9 + l * 0.35 }), show: (v) => ({ a: +v.a.toFixed(1), b: pct(v.b) }),
    d: ['{a}초마다 방패가 공격을 한 번 막습니다. 막거나 완벽하게 피한 뒤 바로 공격하면 넓게 베는 반격이 나갑니다(공격력 {b}%).', 'The shield stops one blow every {a} s. Attack right after a block or a perfect dodge for a wide counter ({b}% attack).'],
    dodge: ['굴러서 피합니다. 완벽하게 피하면 반격이 준비됩니다.', 'Rolls out of the way. A perfect dodge readies the counter.'], slam: ['뛰어올라 내려찍으면 방패 충격이 퍼져 적을 밀쳐 내고, 반격이 준비됩니다.', 'His slam sends out a shield shock that throws foes back and readies the counter.'],
  },
  sera: {
    ic: 'hawk', n: ['매의 눈', 'Hawk Eye'], short: ['멀수록 아프게, 네 번째는 관통', 'Hurts more from afar, every fourth pierces'], roll: { ic: 'run', lab: ['구르기', 'Roll'] }, v: (l) => ({ a: 0.36 + l * 0.07, b: 1.7 + l * 0.2 }), show: (v) => ({ a: pct(v.a), b: pct(v.b) }),
    d: ['멀리서 맞힐수록 피해가 커집니다(최대 +{a}%). 네 번째 화살은 모두를 꿰뚫고 피해가 {b}%입니다.', 'The farther the target, the harder the hit (up to +{a}%). Every fourth shot goes through everyone for {b}% damage.'],
    dodge: ['구르면 꿰뚫는 화살이 바로 장전됩니다.', 'Rolling loads the piercing shot at once.'], slam: ['뛰어올라 공격하면 공중에 잠깐 떠서 화살 다섯 발을 아래로 쏩니다.', 'Attacking from a jump, she hangs in the air and looses five bolts at the ground.'],
  },
  mori: {
    ic: 'word', n: ['이어지는 활자', 'Chain Letters'], short: ['글자 넷이 모이면 폭발', 'Four letters spell a blast'], roll: { ic: 'blink', lab: ['순간이동', 'Blink'] }, v: (l) => ({ a: 1.5 + l * 0.32, r: 3 + l * 0.15 }), show: (v) => ({ a: pct(v.a) }),
    d: ['맞힐 때마다 적에게 글자가 붙습니다. 네 글자가 모이면 터져 둘레에 공격력 {a}% 피해를 주고, 곁의 적에게 글자가 옮겨 붙습니다.', 'Every hit stamps a letter on the foe. Four of them go off for {a}% attack all around and pass a letter on to everyone near.'],
    dodge: ['구르는 대신 짧게 순간이동하고, 지나친 적에게 글자를 남깁니다.', 'Blinks instead of rolling, and stamps every foe on the way.'], slam: ['뛰어올라 공격하면 커다란 활자가 떨어지고, 맞은 적에게 글자가 두 개씩 붙습니다.', 'Attacking from a jump calls down a giant block of type that stamps two letters on everyone it hits.'],
  },
  bram: {
    ic: 'boil', n: ['끓는 피', 'Boiling Blood'], short: ['다칠수록 세지고, 이기면 회복', 'Stronger when hurt, heals with every kill'], roll: { ic: 'charge', lab: ['들이받기', 'Charge'] }, v: (l) => ({ a: 0.5 + l * 0.09, s: 0.22 + l * 0.04, h: 0.03 + l * 0.005 }), show: (v) => ({ a: pct(v.a), b: +(v.h * 100).toFixed(1) }),
    d: ['체력이 낮을수록 세고 빨라집니다(최대 피해 +{a}%). 적을 쓰러뜨리면 체력을 {b}% 되찾습니다.', 'The lower his health, the harder and faster he strikes (up to +{a}% damage). Every kill gives back {b}% health.'],
    dodge: ['구르는 대신 어깨로 들이받아 적을 밀쳐 냅니다.', 'Charges shoulder first instead of rolling and throws foes aside.'], slam: ['남들보다 넓고 세게 내려찍고, 맞은 적을 띄워 올립니다.', 'He slams wider and harder than the others and throws foes into the air.'],
  },
};
export const newTrait = () => ({ wait: 0, counter: 0, shots: 0, load: 0, boil: 0, gone: 0 });
export const trLv = (g, id) => g.S?.heroes[id]?.sk.tr || 1;
export const trVal = (g, id, up = 0) => TRAITS[id].v(trLv(g, id) - 1 + up);
export const trText = (id, lv, k = 'd') => t(TRAITS[id][k], TRAITS[id].show(TRAITS[id].v(lv - 1)));
const own = (h) => trVal(h.g, h.id);

/* ---------- every frame ---------- */
export function traitTick(h, dt) {
  const g = h.g, q = h.tr; if (h.state === 'dead') { q.boil = q.counter = q.gone = 0; return; } q.counter = Math.max(0, q.counter - dt);
  if (h.id === 'rian') { if (q.wait > 0 && (q.wait -= dt) <= 0) ready(h); }
  else if (h.id === 'bram') {
    const k = g.S.heroes.bram.hp / g.stats('bram').hp; q.boil = clamp((0.78 - k) / 0.55); if (q.boil > 0.25) { if (h.mine) g.hint('tr_bram'); if (R() < dt * 26 * q.boil) g.parts.add({ x: h.x + (R() - 0.5) * 1.1, y: h.dy + R() * 1.9, z: h.z + (R() - 0.5) * 0.6, vy: 2 + q.boil * 1.6, life: 0.42, size: 0.36 + q.boil * 0.3, size1: 0.08, f: F.flame, color: q.boil > 0.7 ? 0xff4a2a : 0xff8a3a, add: 1 }); }
  }
}
function ready(h) { const g = h.g, q = h.tr; q.wait = 0; if (g.mode !== 'play') return; if (h.mine) g.sfx('plateUp', h, 0.55); g.combat.ring(h.x, h.dy, h.z, 1.5, 0x9fe0ff, 0.3, 0.7); }

/* ---------- striking ---------- */
export const traitSpeed = (h) => (h.id === 'bram' ? h.tr.boil * own(h).s : 0);
// How much this hero's trait adds to a blow against e.
export function traitMul(h, e) {
  if (h.id === 'bram') return 1 + own(h).a * h.tr.boil; if (h.id !== 'sera') return 1;
  return 1 + own(h).a * clamp((h.distTo(e) - e.r - 2.5) / 6);
}
// After a blow has landed.
export function traitLand(h, e, o) {
  const g = h.g; if (h.id === 'mori' && !o.sub) stamp(h, e, o.heavy ? 2 : 1);
  if (h.id === 'bram' && e.dead && !e.prop) { const v = Math.round(g.stats('bram').hp * own(h).h * (e.elite || e.boss ? 3 : 1)); g.heal(h, v, true); g.parts.burst(5, { life: 0.7, size: 0.34, size1: 0.1, f: F.heart, color: 0xff7a6a, add: 0.5 }, (q) => { q.x = h.x + (R() - 0.5); q.z = h.z + (R() - 0.5) * 0.6; q.y = h.dy + 0.8 + R(); q.vy = 1.6 + R(); }); }
}
/* the knight's counter */
export function arm(h) { if (h.id !== 'rian') return; h.tr.counter = 3; }
export function traitBlock(h, src, o) {
  const g = h.g, q = h.tr; if (h.id !== 'rian' || q.wait > 0 || o.unavoidable || o.pct) return false; q.wait = own(h).a; arm(h); h.inv = Math.max(h.inv, 0.5); const x = src?.x ?? h.x, z = src?.z ?? h.z, dx = x - h.x, dz = z - h.z, l = Math.hypot(dx, dz) || 1, X = h.x + (dx / l) * 0.8, Z = h.z + (dz / l) * 0.8;
  if (src?.x !== undefined && h.state === 'free') h.yawTo = Math.atan2(dx, dz); g.sfx('clank', h, h.mine ? 1 : 0.5); g.combat.spark(X, h.y + 1.1, Z, 0xbfeaff, 12); g.combat.ring(X, h.dy, Z, 1.9, 0x9fe0ff, 0.35); g.parts.add({ x: X, y: h.dy + 1.1, z: Z, life: 0.3, size: 1.2, size1: 3, f: F.ring, color: 0xbfeaff, add: 1 }); g.over.pop(t(['막았다!', 'BLOCKED!']), h.x, h.y + h.h + 0.2, h.z, { color: 0x9fe0ff, size: h.mine ? 24 : 15, split: false, life: 0.9, big: 0.4 }); h.knock(-dx, -dz, 3);
  if (h.mine) { if (h.mine) g.stop(0.07); g.e.addShake((0.3) * (h.mine ? 1 : 0.3)); g.haptic(15); g.hint('tr_rian'); } if (src?.knock && !src.anchor && !src.boss) src.knock(dx, dz, 5); return true;
}
// The swing that answers a block, in place of the next one in the row.
export function counterStep(h) {
  const q = h.tr; if (h.id !== 'rian' || q.counter <= 0) return null; q.counter = 0; const g = h.g; g.over.pop(t(['반격!', 'COUNTER!']), h.x, h.y + h.h + 0.4, h.z, { color: 0xffd23a, size: h.mine ? 29 : 16, split: false, life: 1, big: 0.7 }); if (h.mine) { g.track('counter'); if (h.mine) g.slow(0.45, 0.14); } g.sfx('swingBig', h, h.mine ? 1 : 0.4);
  return { clip: '2H_Melee_Attack_Slice', strike: 0.39, sp: 2.1, hit: 0.15, next: 0.36, end: 0.52, m: own(h).b, range: 3.7, arc: 3.5, lunge: 8, kb: 12, heavy: 1, gold: 1, status: { stun: 1 }, slash: { from: 2.1, to: -2, roll: 0.08, r1: 3.9 } };
}
/* the archer's fourth bolt */
export function loaded(h) { const q = h.tr; if (h.id !== 'sera') return null; if (q.load) { q.load = q.shots = 0; if (h.mine) h.g.hint('tr_sera'); return { m: own(h).b, pierce: 99, homing: 0, heavy: 1, kb: 7, r: 0.5, speed: 33, scale: 2.3, color: 0xffe08a, tail: { l: 4, w: 0.26, c: 0xffc23a, c1: 0xfff6d8 }, tr: { f: F.star, size: 0.55, life: 0.32, every: 0.012, a: 0.8, color: 0xffd23a } }; } if (++q.shots >= 3) load(h); return null; }
function load(h) { const g = h.g; h.tr.load = 1; h.tr.shots = 3; if (!h.mine) return; g.sfx('tick', h, 0.7); g.parts.add({ x: h.x + Math.sin(h.yaw) * 0.8, y: h.dy + 1.3, z: h.z + Math.cos(h.yaw) * 0.8, life: 0.3, size: 0.4, size1: 1.5, f: F.star, color: 0xffd23a, add: 1, rot: R() * 3 }); }
/* the mage's letters */
const WORD = [['활', '자', '폭', '발'], ['B', 'O', 'O', 'M']], HUE = [0xff8ad0, 0xffc46a, 0x8ad8ff, 0xb6f08a];
const letters = () => WORD[lang.id ? 1 : 0];
export function stamp(h, e, n, seen) {
  if (e.dead || e.prop || e.untouchable) return; const g = h.g, w = (e.word ||= { n: 0, t: 0, pop: 0 }); w.n = Math.min(4, w.n + n); w.t = 7; w.pop = 1; if (h.mine) { g.hint('tr_mori'); g.sfx('tick', e, 0.45); } if (w.n < 4) return; e.word = null; g.run_(blast(h, e, seen || new Set()));
}
function* blast(h, e, seen) {
  const g = h.g, v = own(h), me = h.mine; seen.add(e); yield 0.09; const x = e.x, z = e.z, y = g.level.height(x, z), Y = y, top = e.y + e.h; letters().forEach((c, i) => g.over.pop(c, x + (i - 1.5) * 0.75, top + 0.2 + Math.sin(i * 2) * 0.2, z, { color: HUE[i], size: me ? 30 : 18, split: false, life: 0.9, big: 0.6, rise: 1.9, dx: 0 }));
  g.sfx('boom', e, me ? 0.6 : 0.25); g.sfx('stampit', e, me ? 0.8 : 0.3); if (me) g.e.addShake((0.32) * (h.mine ? 1 : 0.3)); g.combat.ring(x, Y, z, v.r, 0xf0a0ff, 0.36); g.light(x, Y + 1.4, z, v.r * 2.4, 0xd06ae0, 0.3); g.parts.add({ x, y: Y + 0.9, z, life: 0.2, size: v.r * 0.7, size1: v.r * 2, f: F.dot, color: 0xffd8ff, add: 1, fadeIn: 0.02 });
  g.parts.burst(16, { x, y: Y + 0.7, z, life: 0.6, size: 0.4, drag: 2.5, grav: 6 }, (q) => { const a = R() * TAU, s = 4 + R() * v.r * 2; q.vx = Math.cos(a) * s; q.vz = Math.sin(a) * s; q.vy = 2 + R() * 4; q.f = [F.scrap, F.page, F.drop][(R() * 3) | 0]; q.color = HUE[(R() * 4) | 0]; q.vr = (R() - 0.5) * 16; q.size = 0.22 + R() * 0.28; });
  for (const q of g.combat.arc({ team: 'hero', x, z, y: y + 0.5, yaw: 0 }, { range: v.r, up: 3, through: 1 })) { const link = q !== e && !seen.has(q); g.combat.hit(h, q, { m: v.a, kb: 5, kx: q.x - x || 0.01, kz: q.z - z || 0.01, sub: 1, multi: 1, brk: 2, sfx: 'magicHit' }); if (link) stamp(h, q, 1, seen); } if (me) g.track('word');
}
// The letters over every marked foe, and the leader's own gauge at the feet.
export function traitDraw(g, dt, sc) {
  const O = g.over, L = letters(), o = O.tmp; for (const e of g.enemies) { const w = e.word; if (!w || e.asleep || e.dead) continue; w.t -= dt; w.pop = Math.max(0, w.pop - dt * 5); if (w.t <= 0) { e.word = null; continue; } g.e.project(g.tv.set(e.x, e.dy + e.h * 1.05 + 0.55, e.z), o); if (o.behind) continue; const X = o.x, Y = o.y - 13 * sc, a = Math.min(1, w.t * 1.5); for (let i = 0; i < w.n; i++) { const last = i === w.n - 1; O.text(L[i], X + (i - 1.5) * 15 * sc, Y + Math.sin(g.S.time * 5 + i * 1.4) * 1.6 * sc, (17 + (last ? w.pop * 11 : 0)) * sc, HUE[i], a); } }
  const h = g.hero, q = h.tr; if (h.state === 'dead' || g.locked || g.mode !== 'play') return; const c = h.id, hot = g.inCombat; let k = -1, col = 0, arr = 0;
  if (c === 'rian') { k = q.counter > 0 ? q.counter / 3 : 1 - q.wait / own(h).a; col = q.counter > 0 ? 0xffd23a : q.wait > 0 ? 0x5d86a8 : 0x9fe0ff; if (!hot && !q.wait) return; } else if (c === 'sera') { if (!hot && !q.shots) return; arr = 1; } else if (c === 'bram') { k = q.boil; col = k > 0.7 ? 0xff4a2a : 0xff9a3a; if (k < 0.02) return; } else return;
  g.e.project(g.tv.set(h.x, h.dy, h.z), o); if (o.behind) return; const W = 44 * sc, H = 5 * sc, x = Math.round(o.x - W / 2), y = Math.round(o.y + 15 * sc); if (arr) { const w = W / 4; for (let i = 0; i < 4; i++) { const on = i < (q.load ? 4 : q.shots); O.rect(x + i * w - 1, y - 1.5, w - 1, H + 3, 0x1a1024, 0.8); O.rect(x + i * w + 0.5, y, w - 4, H, on ? (q.load ? 0xffd23a : 0x9ff0bf) : 0x4a4458, 1); } return; }
  O.rect(x - 1.5, y - 1.5, W + 3, H + 3, 0x1a1024, 0.8); O.rect(x, y, W * clamp(k), H, col, 1);
}

/* ---------- dodging ---------- */
export function* dodge(h, a) {
  const g = h.g, s = Math.sin(a), c = Math.cos(a);
  if (h.id === 'mori') { // gone for a blink, and there again a few steps on
    const puff = () => { g.combat.ink(h.x, h.dy + 1, h.z, 9, 0x7a3a8a, 0.9); g.parts.add({ x: h.x, y: h.dy + 1.1, z: h.z, life: 0.24, size: 2.2, size1: 0.3, f: F.ring, color: 0xe08aff, add: 1 }); g.parts.burst(7, { x: h.x, z: h.z, life: 0.5, size: 0.3, drag: 3 }, (q) => { q.y = h.dy + R() * 2; q.vx = (R() - 0.5) * 5; q.vz = (R() - 0.5) * 5; q.vy = 1 + R() * 2; q.f = R() < 0.5 ? F.page : F.star; q.color = HUE[(R() * 4) | 0]; q.vr = 8; }); }, hit = new Set(); puff(); h.tr.gone = 1; h.play('Spellcast_Shoot', { speed: 1.6, fade: 0, loop: false }); h.push(s * 32, c * 32, 0.145); g.sfx('blink', h);
    for (let i = 0; i < 5; i++) { yield 0.029; for (const e of g.combat.arc(h, { range: 1.3 })) if (!hit.has(e)) { hit.add(e); g.combat.hit(h, e, { m: 0.35, kb: 1, multi: 1 }); } g.parts.add({ x: h.x, y: h.dy + 1, z: h.z, life: 0.25, size: 1.1, size1: 0.2, f: F.star, color: 0xe08aff, a: 0.6, add: 1 }); } h.tr.gone = 0; puff(); h.cancel = true; h.landed(); yield 0.13; return;
  }
  if (h.id === 'bram') { // shoulder first
    const hit = new Set(); h.play('Running_B', { speed: 2, fade: 0.04 }); h.lean = 0.34; h.armor = 1; h.push(s * 14.5, c * 14.5, 0.32); g.sfx('dash', h); for (let i = 0; i < 8; i++) { yield 0.04; g.combat.dust(h.x - s * 0.6, h.dy, h.z - c * 0.6, 1, 1.1); g.parts.add({ x: h.x + s * 0.7 + (R() - 0.5), y: h.dy + 0.5 + R() * 1.4, z: h.z + c * 0.7 + (R() - 0.5), vx: -s * 4, vz: -c * 4, life: 0.2, size: 0.6, size1: 0.1, f: F.streak, along: 1, color: 0xffd9a0, add: 1 }); for (const e of g.combat.arc(h, { x: h.x + s * 0.5, z: h.z + c * 0.5, range: 1.35 })) if (!hit.has(e)) { hit.add(e); g.combat.hit(h, e, { m: 0.75, kb: 14, kx: s, kz: c, heavy: 1, brk: 0.6, stop: 0.03, sfx: 'thud' }); } } h.lean = 0; h.armor = 0; h.cancel = true; h.landed(); yield 0.1; return;
  }
  h.play('Dodge_Forward', { speed: 1.05, fade: 0.04, loop: false }); h.push(s * 13.5, c * 13.5, 0.3); g.sfx('dodge', h); g.combat.dust(h.x, h.dy, h.z, 5, 1); if (h.id === 'sera' && !h.tr.load) load(h); for (let i = 0; i < 5; i++) { yield 0.055; g.parts.add({ x: h.x, y: h.dy + 1, z: h.z, life: 0.24, size: 1.5, size1: 0.6, f: F.dot, color: h.def.color, a: 0.32, add: 0.8 }); } h.cancel = true; h.landed(); yield 0.1;
}
void D;
