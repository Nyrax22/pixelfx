// What kind of day it is: the weather, which always gives something to do, and three small notes that fit into one day.
import { bowMesh } from '../gfx/bow.js';
import { Isle } from './isle.js';
import { CU } from './mesh.js';
import { D, F } from '../gfx/fx.js';
import { WATER_Y } from '../world/map.js';
import { addKinds } from '../world/things.js';
import { TAU, clamp, damp, hashStr, rng } from '../core/math.js';
import { Toy, confetti, shout } from './gimmicks.js';

const R = Math.random, hyp = Math.hypot;
export const SKIES = {
  sun: { n: ['맑음', 'Clear'], ic: 'sun', c: '#e89a2e', d: ['벌레가 많이 나옵니다.', 'Plenty of insects are about.'] },
  rain: { n: ['비', 'Rain'], ic: 'rainy', c: '#4a8fd0', d: ['물고기가 두 배로 나오고, 귀한 물고기도 자주 보입니다.', 'Twice as many fish, and rare ones show up more often.'] },
  bow: { n: ['무지개', 'Rainbow'], ic: 'bows', c: '#c05aa8', d: ['무지개 끝에 금화 항아리가 있습니다. 지도에 표시했습니다.', 'A pot of gold stands at the end of the rainbow. It is marked on your map.'] },
  wind: { n: ['바람', 'Wind'], ic: 'windy', c: '#3f9a7a', d: ['풍선 선물이 두 배로 날아옵니다.', 'Twice as many balloon presents drift by.'] },
  fog: { n: ['안개', 'Fog'], ic: 'foggy', c: '#7a80a0', d: ['적이 가까이 와야 알아채고, 별 모양 틈이 두 배로 생깁니다.', 'Foes notice you late, and twice as many star-shaped cracks open.'] },
  snow: { n: ['눈', 'Snow'], ic: 'snowy', c: '#4fa0cc', d: ['눈덩이가 곳곳에 있습니다. 두 개를 붙이면 눈사람 친구가 생깁니다.', 'Snowballs lie everywhere. Put two together to make a friend.'] },
  star: { n: ['별 쏟아지는 밤', 'Night of Falling Stars'], ic: 'star', c: '#6a5ad0', d: ['밤에 별똥별이 잇따라 떨어집니다. 볼 때마다 소원을 비세요.', 'Stars fall one after another tonight. Make a wish on each of them.'] },
};

// The notes. ev: what counts (see g.track), is: only this kind of it, n: how many, on a hard day a few more; want: a thing that must then lie near by.
const N = (g, ic, ev, n, x, o) => ({ g, ic, ev, n, x, ...o });
export const NOTES = {
  wood: N(0, 'axe', 'gather', [5, 9], ['나무 {n}그루 베기', 'Fell {n} trees'], { is: 'tree' }),
  rock: N(0, 'pick', 'gather', [5, 9], ['바위 {n}개 깨기', 'Break {n} rocks'], { is: 'rock' }),
  bush: N(0, 'hand', 'gather', [6, 10], ['풀숲 {n}곳 뜯기', 'Pick {n} bushes'], { is: 'bush' }),
  fish: N(0, 'fish', 'fish', [2, 4], ['물고기 {n}마리 낚기', 'Catch {n} fish'], { ok: (I) => I.sv.made.rod }),
  bug: N(0, 'bug', 'bug', [2, 4], ['벌레 {n}마리 잡기', 'Catch {n} insects'], { ok: (I) => I.sv.made.net && I.sky_ !== 'rain' }),
  relic: N(0, 'bones', 'relic', [1, 1], ['별 모양 틈에서 유물 캐기', 'Dig a relic out of a star-shaped crack'], { want: 'crack' }),
  draw: N(0, 'book', 'draw', [2, 2], ['도감에 그림 {n}장 더하기', 'Add {n} pictures to your book'], { ok: (I) => I.drawn() < 70 }),
  eat: N(0, 'tea', 'eat', [2, 3], ['음식 {n}번 먹기', 'Eat {n} times']),
  build: N(0, 'hammer', 'build', [1, 3], ['시설 {n}개 세우기', 'Build {n} things']),
  kill: N(1, 'skull', 'kill', [8, 18], ['적 {n}마리 쓰러뜨리기', 'Beat {n} foes']),
  elite: N(1, 'crown', 'elite', [1, 2], ['이름 붙은 적 {n}마리 쓰러뜨리기', 'Beat {n} named foes'], { from: 3 }),
  perfect: N(1, 'dodge', 'perfect', [2, 4], ['맞기 직전에 {n}번 피하기', 'Dodge {n} times at the last moment']),
  slam: N(1, 'slam', 'slam', [3, 6], ['공중에서 {n}번 내려찍기', 'Slam down {n} times']),
  splash: N(1, 'drop', 'splash', [1, 2], ['적 {n}마리 물에 빠뜨리기', 'Knock {n} foes into the water'], { from: 2 }),
  strike: N(1, 'spin', 'strike', [2, 3], ['굴린 공으로 적 {n}마리 맞히기', 'Bowl over {n} foes with a ball'], { want: 'ball' }),
  skill: N(1, 'bolt', 'skill', [6, 12], ['기술 {n}번 쓰기', 'Use skills {n} times']),
  coinrock: N(2, 'gold', 'coinrock', [1, 1], ['반짝 바위 캐기', 'Mine a glinting rock'], { want: 'coinrock' }),
  gift: N(2, 'gift', 'gift', [1, 2], ['풍선 선물 {n}개 터뜨리기', 'Pop {n} balloon presents']),
  hive: N(2, 'bee', 'hive', [1, 1], ['벌집 떨어뜨리기', "Knock down a bees' nest"], { want: 'hive' }),
  split: N(2, 'fire', 'split', [1, 1], ['폭죽통으로 금 간 바위 부수기', 'Blow up a cracked rock'], { want: 'keg' }),
  lift: N(2, 'wing', 'lift', [1, 1], ['바람 기둥 타고 솟아오르기', 'Ride a column of rising wind'], { want: 'lift' }),
  giant: N(2, 'burst', 'giant', [1, 1], ['거인 열매 먹기', 'Eat a giant berry'], { want: 'growberry' }),
  wish: N(2, 'star', 'wish', [2, 2], ['별똥별에 소원 {n}번 빌기', 'Make {n} wishes on falling stars'], { ok: (I) => I.sky_ === 'star' }),
  sprite: N(2, 'eye', 'sprite', [1, 1], ['숨은 쪽요정 찾기', 'Find a hidden sprite'], { from: 2 }),
  bow: N(2, 'bows', 'bow', [1, 1], ['무지개 끝에 가 보기', 'Reach the end of the rainbow'], { ok: (I) => I.sky_ === 'bow' && I.sv.bow }),
};
const NEAR = ['1,0', '0,-1', '-1,0', '0,1', '1,-1', '-1,-1', '1,1', '-1,1']; // where the wanted things go, in pieces of land around the hero
export const RAINS = { rain: { n: 270, f: [F.streak], c: [0xcfeaff, 0xa8d4f4, 0xe8f6ff], vx: -3.4, vy: -25, vz: 0, sway: 0, size: 0.44, a: 0.72, spin: 0, st: 4.4, rot: Math.atan2(-25 * 0.75, -3.4) }, gale: { n: 44, f: [F.leaf, F.petal, F.leaf, F.scrap], c: [0xb7d86a, 0xf3a7b8, 0x8fc45a, 0xffe08a], vx: 9, vy: -0.9, vz: 1.4, sway: 2.4, size: 0.27, a: 0.9, spin: 4 }, flakes: { n: 170, f: [F.dot, F.snow, F.dot, F.dot], c: [0xffffff, 0xeef8ff], vx: 1.1, vy: -1.9, vz: 0.4, sway: 0.9, size: 0.2, a: 0.95, spin: 0.6 } };
const LANDS = ['leaf', 'petal', 'spirit', 'snow', 'ash', 'scraps'];

Object.assign(Isle.prototype, {
  /* ---------- the weather ---------- */
  // The first day is clear, the second brings rain and the third the rainbow. Then every week holds each kind once.
  skyOf(day = this.sv.day) {
    if (day < 2) return 'sun'; const sv = this.sv, b = Math.floor((day - 2) / 7), r = rng(hashStr(`sky${sv.seed}:${sv.vol}:${b}`)), l = ['wind', 'fog', 'snow', 'star', 'sun']; for (let i = 4; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [l[i], l[j]] = [l[j], l[i]]; } l.splice(b ? Math.floor(r() * 6) : 0, 0, 'rain', 'bow'); const k = l[(day - 2) % 7]; return k === 'star' && (this.bossOn(day) || this.eventOf(day) === 'storm') ? 'wind' : k;
  },
  weather(dt) {
    const g = this.g, A = (this.airs ||= { rain: 0, snow: 0, fog: 0, wind: 0 }), k = (this.sky_ = this.skyOf()), now = !this.airOn, L = this.level; this.airOn = 1; for (const q in A) A[q] = now ? +(k === q) : damp(A[q], +(k === q), 0.4, dt); const cold = clamp(L.mix[3] || 0), wet = A.rain * (1 - cold), white = Math.max(A.snow, A.rain * cold); this.wetness = wet; L.air = { dull: Math.max(wet * 0.9, A.fog * 0.55, A.snow * 0.4), fog: A.fog, cover: A.snow, wet };
    let lead = 0; for (let i = 1; i < 6; i++) if ((L.mix[i] || 0) > (L.mix[lead] || 0)) lead = i; const drift = white > 0.4 ? 'flakes' : wet > 0.4 ? 'rain' : A.wind > 0.4 ? 'gale' : this.night && lead < 2 ? 'firefly' : LANDS[lead]; if (drift !== this.drift) { this.drift = drift; g.drift(drift, RAINS[drift], now); }
    if (g.lock > 1) return; const V = L.e.V || 14, W = clamp(V * (g.e.w / g.e.h) * 0.62, 7, 21), H = V * 0.72, c = L.e.target, low = g.e.tier < 1 ? 0.5 : 1, at = (fn) => { const x = c.x + (R() - 0.5) * 2 * W, z = c.z + (R() - 0.6) * 2 * H; if (L.map.loaded(x, z)) fn(x, z); };
    if (wet > 0.3) for (let n = dt * 80 * wet * low; n > 0; n--) if (R() < n) at((x, z) => { const y = Math.max(L.height(x, z), WATER_Y); g.parts.add({ x, y: y + 0.04, z, life: 0.34, size: 0.12, size1: y <= WATER_Y ? 1 : 0.62, f: F.ringT, color: 0xe4f6ff, a: 0.85, flat: 1, fadeOut: 0.8 }); });
    if (A.fog > 0.4 && R() < dt * 1.1 * low) at((x, z) => g.parts.add({ x: x - 3, y: L.height(x, z) + 1.6, z, vx: 0.9 + R() * 0.5, life: 7, size: 6 + R() * 3, size1: 9, f: F.puff2, color: 0xe8ecf6, a: 0.13 * A.fog, rot: R() * TAU, vr: 0.05, fadeIn: 0.35, fadeOut: 0.45 }));
    if (A.wind > 0.4 && R() < dt * 5 * low) at((x, z) => g.parts.add({ x: x - 6, y: L.height(x, z) + 0.8 + R() * 2.4, z, vx: 17 + R() * 5, life: 0.75, size: 0.42, f: F.streak, color: 0xffffff, a: 0.4, stretch: 7, fadeIn: 0.3, fadeOut: 0.6 }));
  },
  // The rainbow comes down on a spot some way off, on open land.
  bowDown() {
    const sv = this.sv, h = this.g.hero, W = this.W, r = rng(hashStr(`bow${sv.seed}:${sv.vol}:${sv.day}`)); for (let i = 0; i < 240; i++) { const a = r() * TAU, d = 46 + (i / 240) * 90 + r() * 16, x = h.x + Math.cos(a) * d, z = h.z + Math.sin(a) * d, X = x / 2, Z = z / 2; if (W.at(W.D, X, Z) < 5 || W.at(W.RD, X, Z) < 4 || W.at(W.C, X, Z) < 2.5 || this.calm(x, z)) continue; let wet = 0; for (let k = 1; k < 12; k++) { const u = k / 12, qx = (h.x + (x - h.x) * u) / 2, qz = (h.z + (z - h.z) * u) / 2; if (W.at(W.D, qx, qz) < 0.5 || W.at(W.RD, qx, qz) < 0.5) wet++; } if (wet > 1) continue; sv.bow = { d: sv.day, x: +x.toFixed(1), z: +z.toFixed(1) }; if (!this.pin) this.pin = { x: sv.bow.x, z: sv.bow.z }; return; } sv.bow = null;
  },
  bows(c) { const q = this.sv.bow; if (!q || q.d !== this.sv.day || q.got || Math.floor(q.x / CU) !== c.cx || Math.floor(q.z / CU) !== c.cz || this.g.things.some((o) => o.type === 'rainbow' && !o.gone)) return; const s = this.wide(q.x, q.z, 22) || this.open_(q.x, q.z, 13, 2.6) || this.level.landSpot(q.x, q.z, 9) || q; if (this.pin && hyp(this.pin.x - q.x, this.pin.z - q.z) < 2) this.pin = { x: s.x, z: s.z }; q.x = s.x; q.z = s.z; this.lay('rainbow', s.x, s.z, this.level.chunkAt(s.x, s.z) || c); },

  // Room for the whole arch: both feet, the middle and the way to the pot lie open. x, z: where the pot stands.
  wide(x, z, reach) { const L = this.level; for (let i = 0; i < 260; i++) { const d = Math.sqrt(i / 260) * reach, a = i * 2.4, X = x + Math.cos(a) * d, Z = z + Math.sin(a) * d; if (!L.map.loaded(X, Z) || !L.map.loaded(X - 8, Z)) continue; const y = L.height(X, Z); if ([[0, 0, 1.1], [0, 2.2, 1], [-2.2, 0, 0.7], [-4, -0.6, 0.9], [-7.8, -0.8, 1]].every(([u, w, r]) => L.dryAt(X + u, Z + w, r) && Math.abs(L.height(X + u, Z + w) - y) < 0.3 && this.clear(X + u, Z + w))) return { x: X, z: Z }; } return null; },

  /* ---------- the notes ---------- */
  slips() { const sv = this.sv; if (sv.slips?.d !== sv.day) this.deal(); return sv.slips; },
  // One note about collecting, one about fighting, one about playing.
  deal() {
    const sv = this.sv, d = sv.day, r = rng(hashStr(`slip${sv.seed}:${sv.vol}:${d}`)), old = new Set(sv.slips?.l.map((q) => q.k)), run = sv.slips?.d === d - 1 && sv.slips.all ? (sv.slips.run || 0) + 1 : 0, first = d === 1 && sv.vol === 1 ? ['draw', 'slam', 'coinrock'] : d === 2 ? [null, null, 'gift'] : []; this.sky_ = this.skyOf();
    const l = [0, 1, 2].map((g, i) => { let k = first[i]; if (!k) { const p = Object.keys(NOTES).filter((q) => { const o = NOTES[q]; return o.g === g && d >= (o.from || 1) && !old.has(q) && (!o.ok || o.ok(this)); }); k = this.sky_ === 'star' && g === 2 ? 'wish' : this.sky_ === 'bow' && g === 2 && sv.bow ? 'bow' : this.sky_ === 'rain' && g === 0 && sv.made.rod ? 'fish' : p[Math.floor(r() * p.length)]; } const [a, b] = NOTES[k].n; return { k, v: 0, n: d === 1 && k === 'draw' ? 5 : Math.round(a + (b - a) * clamp((d - 1) / 14)) }; });
    sv.slips = { d, l, run }; const h = this.g.hero, w = l.map((q) => NOTES[q.k].want).filter(Boolean); if (w.length && h) { const o = (sv.slips.w = {}); NEAR.forEach((q, i) => { if (i < w.length * 3) o[q] = w[i % w.length]; }); sv.slips.at = [Math.floor(h.x / CU), Math.floor(h.z / CU)]; }
  },
  slipPay() { const d = this.sv.day; return { gold: 24 + 12 * d, xp: 14 + 7 * d, gem: 5 + Math.min(5, this.slips().run) }; },
  // What today's notes ask for lies somewhere near.
  wanted(c) { const s = this.sv.slips; return s?.w && s.d === this.sv.day ? s.w[`${c.cx - s.at[0]},${c.cz - s.at[1]}`] : null; },
  // The things close by that a note still asks for, to be marked on the maps.
  wants() { const s = this.sv.slips, k = {}; if (s?.d !== this.sv.day) return []; for (const q of s.l) { const w = NOTES[q.k].want; if (w && q.v < q.n) { k[w] = q; if (w === 'keg') k.split = q; } } return Object.keys(k).length ? this.g.things.filter((o) => k[o.type] && !o.gone).map((o) => ({ x: o.x, z: o.z, q: k[o.type] })) : []; },
  noted(ev, n = 1, what) {
    const g = this.g, s = this.slips(); s.l.forEach((q, i) => {
      const K = NOTES[q.k]; if (K.ev !== ev || q.v >= q.n || (K.is && K.is !== what)) return; q.v = Math.min(q.n, q.v + n); const done = q.v >= q.n; if (!done) { g.ui.slip?.(i); return; } const p = this.slipPay(); g.addGold(p.gold); g.gainXp(p.xp); g.sfx('questDone'); g.sfx('coin'); g.ui.slip?.(i);
      if (s.l.every((o) => o.v >= o.n) && !s.all) { s.all = 1; this.S.gem += p.gem; g.after(() => { g.sfx('stampit'); g.sfx('clear'); g.ui.great?.(['오늘의 쪽지 완료!', "Today's notes are done!"], [`결정 ${p.gem}개${s.run ? ` · ${s.run + 1}일 연속` : ''}`, `${p.gem} crystals${s.run ? `, ${s.run + 1} days in a row` : ''}`]); confetti(g, g.hero.x, g.hero.dy + 2, g.hero.z, 30); }); } g.save?.();
    });
  },
  // A new day: its weather, its notes.
  greet() { const o = this.sv.bow, q = this.pin; if (o && q && hyp(o.x - q.x, o.z - q.z) < 4) this.pin = null; this.sv.bow = null; this.sky_ = this.skyOf(); if (this.sky_ === 'bow') this.bowDown(); this.deal(); this.g.ui.greet?.(); },
});

class Rainbow extends Toy {
  constructor(g, o) { super(g, o); this.arch = bowMesh(); g.e.scene.add(this.arch); this.pot = this.add('gold_pot', { s: 1 }); this.useR = 2.4; this.verb = ['항아리 열기', 'Open the pot']; this.rise = 0; this.lum = [1, 0.8, 0.4, 7]; }
  canUse() { return !this.done && super.canUse(); }
  use() {
    const g = this.g, I = g.isle, sv = I.sv, { x, y, z } = this; this.done = 1; if (sv.bow) sv.bow.got = 1; if (I.pin && hyp(I.pin.x - this.x, I.pin.z - this.z) < 4) I.pin = null; g.sfx('chest', this); g.sfx('rare', this); g.haptic?.(30); const n = 70 + 28 * sv.day; g.run_((function* (o) { for (let i = 0; i < 5; i++) { g.coins(x, y + 1.2, z, Math.round(n / 5)); g.sfx('coin', o, 0.7); yield 0.18; } })(this)); g.drop(x + 0.5, z + 1, { gem: 4, from: this }); confetti(g, x, y + 1.4, z, 40); shout(g, ['금화 항아리!', 'POT OF GOLD!'], { x, dy: y, z }, 3, 0xffd23a, 32); g.track('bow'); g.save?.();
    for (let i = 0; i < 2; i++) { const a = R() * TAU, X = x + Math.cos(a) * 3.4, Z = z + 1 + Math.sin(a) * 2.2; if (I.level.dryAt(X, Z, 0.5)) I.hatch?.('rainbow', X, I.level.height(X, Z), Z); }
  }
  remove() { super.remove(); this.g.e.scene.remove(this.arch); this.arch.material.dispose(); }
  update(dt) { super.update(dt); const g = this.g; if (this.rise < 1 && this.near(22)) { if (!this.rise) g.sfx('popbook', this); this.rise = Math.min(1, this.rise + dt / 1.8); } if (!this.done && R() < dt * 7) g.parts.add({ x: this.x + (R() - 0.5) * 1.2, y: this.y + 0.9 + R() * 0.6, z: this.z + (R() - 0.5) * 0.6, vy: 0.9, life: 0.9, size: 0.5, size1: 0.05, f: F.spark6, color: 0xffe07a, add: 1, vr: 3 }); }
  draw() { this.place(); const u = this.arch.material.uniforms; u.uRise.value = this.rise; u.uA.value = 0.92 + 0.08 * Math.sin(this.t * 0.9); this.arch.position.set(this.x - 4.1, this.y, this.z - 0.7); this.pot.position.set(this.x, this.y, this.z); this.pot.scale.setScalar(this.done ? 0.9 : 1 + 0.02 * Math.sin(this.t * 3)); const g = this.g; g.decals.put(D.shadow, this.x, this.y, this.z, 0, 1, 0.8, 0, 0x1c1230, 0.4); if (!this.done) g.decals.put(D.glow, this.x, this.y, this.z, 0, 2, 1.7, 0, 0xffe07a, 0.8); }
}
addKinds({ rainbow: Rainbow });
