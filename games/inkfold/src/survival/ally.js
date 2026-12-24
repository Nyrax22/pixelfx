// Freed heroes at the player's side: whom they fight, where they walk, what they help with, how they get back up.
import { NODES } from './data.js';
import { LINES } from './lines.js';
import { BLUE } from '../combat/marks.js';
import { D, F } from '../gfx/fx.js';
import { HEROES } from '../data/heroes.js';
import { t, josa } from '../core/i18n.js';
import { TAU, clamp, wrapA } from '../core/math.js';

const R = Math.random, LOST = 27; // farther off than this they step through the page to the player
const ULT = { rian: 7, sera: 11, mori: 11, bram: 3.6 }; // from how far away their finisher makes sense
const SLOT = [[2.45, 2.7], [-2.45, 2.7], [Math.PI, 3.6]]; // angle and distance behind the player
// Stands in for the pad: a Hero asks its controller for x, z, peek() and take().
export class Ally {
  constructor(I, h) { this.I = I; this.g = I.g; this.h = h; this.x = 0; this.z = 0; this.k = 1; this.held = {}; this.want = null; this.wantT = 0; this.foe = null; this.pick = null; this.job = null; this.n = R() * 0.2; this.side = R() < 0.5 ? -1 : 1; this.sideT = 0; this.stuck = 0; this.lost = 0; this.ox = h.x; this.oz = h.z; this.oT = 0; this.skT = 1 + R(); this.up = 0; this.line = null; this.lineT = 0; this.going = false; this.still = 0; this.skip = null; this.skipT = 0; this.seen = new WeakMap(); this.hurtN = 1; this.blows = 0; this.breath = 0; this.bad = new Set(); this.beat = null; this.none = 0; this.tries = 0; this.ult = 40; this.cry = ''; this.cryT = 0; }
  // Work given by the player: { k, x, z }, or null when walking along.
  get order() { return this.h === this.g.hero ? this.I.auto : this.I.sv.jobs?.[this.h.id] || null; }
  peek(a) { return this.want === a; }
  take(a) { if (this.want !== a) return false; this.want = null; if (a === 'attack' && ++this.blows >= this.h.def.combo.length) { this.blows = 0; this.breath = 0.6 + R() * 0.8; } return true; }
  press(a, s = 0.2) { this.want = a; this.wantT = s; }
  // The leader's gauge is on the screen; everyone else fills one of their own.
  get charge() { return this.h === this.g.hero ? this.g.ult : this.ult; }
  // The name of the skill they have just used, over their head.
  shout(n) { this.cry = t(n); this.cryT = 1.3; }
  get hp() { const g = this.g; return g.S.heroes[this.h.id].hp / g.stats(this.h.id).hp; }
  say(ev, p = 1) { const I = this.I, now = this.g.S.time; if (R() > p || (p < 1 && now < (I.talkT || 0))) return; const l = LINES[ev]?.[this.h.id]; if (!l) return; I.talkT = now + 11; this.line = l[(R() * l.length) | 0]; this.lineT = 3.4; }

  update(dt, slot) {
    const g = this.g, h = this.h, L = g.hero, far = L.distTo(h); this.wantT -= dt; if (this.wantT <= 0) this.want = null; this.lineT -= dt; this.cryT -= dt; this.breath -= dt; this.skT -= dt; this.skipT -= dt; this.x = this.z = 0; this.k = 1; this.pick = this.foe && !this.foe.dead ? this.foe : null;
    if (h.state === 'dead') { this.fallen(dt, far); return; } if (g.locked || L.state === 'dead' && !this.foe) return;
    const S = g.S.heroes[h.id], st = g.stats(h.id), q = S.hp / st.hp; if (q < 1 && h !== L) S.hp = Math.min(st.hp, S.hp + st.hp * dt * (g.inCombat || h.hurtT < 4 ? 0.004 : 0.03)); if (q < 0.35 && this.hurtN > 0.5) this.say('hurt', 0.8); this.hurtN = q;
    const o = this.order; if (!o && far > LOST && L.state !== 'dead') { this.rejoin(); this.say('far', 0.3); return; }
    this.n -= dt; if (this.n <= 0) { this.n = 0.15 + R() * 0.1; this.decide(far); } this.go(dt, far, slot);
  }
  // A few times a second: is there something to fight, or some work to share?
  decide(far) {
    const g = this.g, h = this.h, L = g.hero, I = this.I, o = this.order, hunt = o?.k === 'hunt'; let b = null, bs = 1e9;
    if (o || far < 19) for (const e of g.enemies) {
      if (e.dead || e.untouchable || (e.asleep && !hunt) || (this.skipT > 0 && e === this.skip)) continue; const d = h.distTo(e) - e.r, dl = o ? Math.hypot(e.x - o.x, e.z - o.z) : L.distTo(e) - e.r; if (dl > (hunt ? 50 : o ? 22 : 16) || (!e.aggro && e !== L.target && !(hunt && !e.d.big && I.seen(e.x, e.z)))) continue; if (o && !hunt && d > 13) continue;
      let s = d + dl * 0.4 - (e === L.target ? 3.5 : 0) - (e === this.foe ? 1.5 : 0) - (e.tgt === h ? 1 : 0); if (!g.level.los(h.x, h.z, e.x, e.z, h.gy)) s += 8; if (s < bs) { bs = s; b = e; }
    }
    if (b && !this.foe && (b.boss || b.chief)) this.say('boss', 0.7); else if (b && b !== this.foe && b.elite) this.say('elite', 0.5); this.foe = b;
    if (o) { this.seek(o, b); return; } const W = I.work; if (b || !W || g.S.time - W.t > 2.8) { this.job = null; return; } if (this.job && !this.job.off) return; const j = I.share(h, W, g.mates.map((m) => m.ctl.job)); if (j && !this.job) this.say('work', 0.25); this.job = j;
  }
  // The next tree, vein or bush of their own work, or the next prey. After a while without any they move on.
  seek(o, foe) {
    const I = this.I; if (foe || o.k === 'stay') { this.job = null; this.none = 0; return; }
    if (o.k === 'hunt') { this.job = null; if (++this.none % 14 === 6) { const p = I.prey(o); if (p) { this.beat = { x: p.x, z: p.z, t: 16 }; this.going = true; this.blank = 0; } else if (p === null) this.blank = (this.blank || 0) + 1; } if ((this.none > 150 || this.blank > 1) && !o.lead) { this.none = this.blank = 0; I.wander(this.h.id); } return; }
    if (this.job && !this.job.off && !this.bad.has(this.job)) return; this.job = I.nodeFor(this.h, o, this.g.mates.map((m) => m.ctl.job), this.bad); this.tries = 0; if (this.job) { this.none = 0; return; } if (++this.none === 12) { this.bad.clear(); this.say('empty'); } else if (this.none > 40 && !o.lead) { this.none = 0; I.wander(this.h.id); }
  }
  go(dt, far, slot) {
    const g = this.g, h = this.h, L = g.hero, lv = g.level, e = this.foe, o = this.order, out = this.danger(); let vx = 0, vz = 0, path = false;
    if (out?.low) { if (out.left < 0.3 && h.air < 0.05) this.press('jump', 0.1); } else if (out) { vx = out.x; vz = out.z; if (out.left < 0.42 && h.dodgeCd <= 0) this.press('dodge', 0.1); }
    else if (e && !e.dead) {
      const d = h.distTo(e) - e.r, a = Math.atan2(e.x - h.x, e.z - h.z), see = lv.los(h.x, h.z, e.x, e.z, h.gy), s = Math.sin(a), c = Math.cos(a); this.sideT -= dt; if (this.sideT <= 0 || h.hitWall) { this.sideT = 1 + R() * 1.6; if (R() < 0.5 || h.hitWall) this.side *= -1; }
      const weary = this.hp < (h.id === 'bram' ? 0.1 : 0.28); if (h.def.ranged || weary) { if (d > 10.5 || !see) { vx = s; vz = c; path = !see; } else if (d < (weary ? 7 : h.id === 'sera' ? 6.4 : 4.4)) { vx = -s + c * this.side * 0.6; vz = -c - s * this.side * 0.6; } else { vx = c * this.side * 0.55; vz = -s * this.side * 0.55; } }
      else if (d > 1.25 || !see) { vx = s; vz = c; path = !see; } else if (e.cur === 'windup' && R() < dt * 2) { vx = -s; vz = -c; }
      if (h.air > 0.9 && d < 3.4 && h.state === 'free') { if (!this.want) this.press('attack'); } else if (see && Math.abs(e.y - h.y) < (h.def.ranged ? 9 : 2.2)) { const k = this.skT <= 0 && !weary ? this.skill(e, d) : null; if (k) { this.skT = 1.3 + R() * 1.5; this.press(k); } else if (!this.want && this.breath <= 0 && (h.def.ranged ? d < 12 : d < 1.9)) this.press(e.weak === 'slam' && !weary && d < 3 && h.air < 0.05 && R() < 0.2 ? 'jump' : 'attack'); }
    } else if (this.job && !this.job.off) {
      const n = this.job, N = NODES[n.name], dx = n.x - h.x, dz = n.z - h.z, d = Math.hypot(dx, dz) - (n.col ? n.col.r ?? Math.min(n.col.hx, n.col.hz) : 0.2); if (d < (N.kind === 'bush' ? 1.1 : 1.25)) { if (h.state === 'free') h.do(this.I.lend(h, n)); } else { const l = Math.hypot(dx, dz) || 1; vx = dx / l; vz = dz / l; }
    } else if (o) {
      if (o.k !== 'stay') { if (!this.beat || (this.beat.t -= dt) <= 0) { const a = R() * TAU, q = 4 + R() * (o.k === 'hunt' ? 18 : 7), x = o.x + Math.cos(a) * q, z = o.z + Math.sin(a) * q; this.beat = lv.dryAt(x, z, 0.5) && this.I.seen(x, z) ? { x, z, t: 4 + R() * 5 } : { x: o.x, z: o.z, t: 1 }; } } else this.beat = o; const dx = this.beat.x - h.x, dz = this.beat.z - h.z, d = Math.hypot(dx, dz) || 1; if (!this.going && d > 2.4) this.going = true; else if (this.going && d < 1) this.going = false; if (this.going) { const v = clamp(d / 2.4, 0.45, o.k === 'hunt' || d > 12 ? 1 : 0.6); vx = (dx / d) * v; vz = (dz / d) * v; this.still = 0; } else { this.still += dt; if (far < 8) this.rest(); }
    } else if (L.state !== 'dead') {
      const a = Math.atan2(L.vx, L.vz), on = Math.hypot(L.vx, L.vz) > 1; if (on) this.head = a; const [o, r] = SLOT[slot] || SLOT[2], w = (this.head ?? L.yaw) + o, dx = L.x + Math.sin(w) * r - h.x, dz = L.z + Math.cos(w) * r - h.z, d = Math.hypot(dx, dz); if (!this.going && (far > 4.6 || d > 3.4 || (on && d > 1.6))) this.going = true; else if (this.going && d < 0.7) this.going = false;
      if (this.going) { const v = clamp(d / 2.6, 0.45, 1); vx = (dx / d) * v; vz = (dz / d) * v; if (d > 5) this.k = 1.22; path = d > 3 && !lv.los(h.x, h.z, L.x, L.z, h.gy); this.still = 0; } else { this.still += dt; this.rest(); }
    }
    // round a corner along the flow field, which always leads to the player
    if (path && (!o || far < 14)) { this.lost += dt; g.flowWant = true; const f = lv.flowDir(h.x, h.z); if (f && (f[0] || f[1])) { vx = f[0]; vz = f[1]; if (f[2] < 40) this.lost = Math.max(0, this.lost - dt * 0.7); } if (this.lost > 2.6) { this.lost = 0; this.give(); return; } } else this.lost = Math.max(0, this.lost - dt);
    for (const m of [L, ...g.mates]) { if (m === h || m.state === 'dead') continue; const dx = h.x - m.x, dz = h.z - m.z, q = dx * dx + dz * dz; if (q < 1 && q > 1e-4) { const l = Math.sqrt(q); vx += (dx / l) * (1 - l) * 0.9; vz += (dz / l) * (1 - l) * 0.9; } }
    this.oT += dt; if (this.oT > 0.4) { const go = Math.hypot(vx, vz) > 0.4 && (h.state === 'free' || h.cancel); this.stuck = go && Math.hypot(h.x - this.ox, h.z - this.oz) < 0.5 ? this.stuck + this.oT : 0; this.ox = h.x; this.oz = h.z; this.oT = 0; if (this.stuck > 0.7) { this.side *= -1; this.turn = 0.45; } if (this.stuck > 2.6) { this.stuck = 0; this.give(); return; } }
    if ((this.turn || 0) > 0) { this.turn -= dt; const s = Math.sin(this.side * 1.25), c = Math.cos(this.side * 1.25), x = vx * c - vz * s; vz = vx * s + vz * c; vx = x; }
    const l = Math.hypot(vx, vz); if (l > 1) { vx /= l; vz /= l; } this.x = vx; this.z = vz; if (l < 0.12 && e && !e.dead && h.state === 'free') h.face(e.x, e.z);
  }
  // No way through: leave this foe or this work alone, or come back to the player.
  give() { if (this.foe && this.order?.k === 'hunt' && this.hopped !== this.foe && this.h.distTo(this.foe) > 6 && this.hop(this.foe.x, this.foe.z, 4.5)) this.hopped = this.foe; else if (this.foe) { this.skip = this.foe; this.skipT = 5; this.foe = null; } else if (this.job) { const n = this.job; if (this.order) { if (this.tries++ || !this.hop(n.x, n.z, (n.col ? n.col.r ?? Math.max(n.col.hx, n.col.hz) : 0.3) + 0.8)) { this.bad.add(n); this.job = null; } return; } this.job = null; if (this.I.work) this.I.work.t = 0; } else if (this.order) { this.beat = null; this.hop(this.order.x, this.order.z); } else this.rejoin(); }
  // Through the page and out again beside some other spot. False if there is no room.
  hop(x, z, r = 0.8) { const h = this.h, lv = this.g.level, y = lv.height(x, z); for (let i = 0; i < 10; i++) { const a = i * 2.4 + R(), q = r + i * 0.12, X = x + Math.cos(a) * q, Z = z + Math.sin(a) * q; if (!lv.dryAt(X, Z, 0.45) || Math.abs(lv.height(X, Z) - y) > 1) continue; this.I.puff(h); this.land(X, Z); this.I.puff(h); return true; } return false; }
  land(x, z) { const h = this.h, lv = this.g.level; h.act?.stop(); if (h.state !== 'dead') h.end(); Object.assign(h, { x, z, vx: 0, vz: 0, kx: 0, kz: 0, pt: 0, clip: h.state === 'dead' ? h.clip : null }); lv.settle(h); this.stuck = this.lost = 0; this.ox = h.x; this.oz = h.z; this.going = false; }
  // Skills come by themselves as soon as they are ready and there is someone worth them.
  skill(e, d) {
    const g = this.g, h = this.h, sk = g.S.heroes[h.id].sk, ok = (k) => sk[k] > 0 && h.cd[k] <= 0, big = e.boss || e.elite || e.chief || e.d.big, near = (r) => { let n = 0; for (const q of g.enemies) if (!q.dead && !q.untouchable && h.distTo(q) - q.r < r) n++; return n; };
    if (sk.ult > 0 && this.charge >= 100 && d < ULT[h.id] && (big || near(ULT[h.id]) > 2)) return 'ult'; const atk = g.stats(h.id).atk, last = (k) => big || e.hp > atk * k; if (!last(1.4) && near(4.5) < 2) return null; // not on someone who falls with the next blow
    if (h.id === 'rian') { if (ok('s1') && d < 2.6) return 's1'; if (ok('s2') && d > 2.2 && d < 7.5) return 's2'; } else if (h.id === 'sera') { if (ok('s1') && d < 2.8) return 's1'; if (ok('s2') && d < 10) return 's2'; }
    else if (h.id === 'mori') { if (ok('s2') && d < 4) return 's2'; if (ok('s1') && d < 11.5) return 's1'; } else if (h.id === 'bram') { if (ok('s2') && d < 6 && h.rage <= 0 && (last(4) || near(7) > 1)) return 's2'; if (ok('s1') && d < 4.8) return 's1'; } return null;
  }
  // The way out of a marked patch of ground. Noticing takes a moment, and now and then they miss it.
  danger() {
    const g = this.g, h = this.h; if (h.inv > 0.2) return null; if (g.boss?.hot) { g.boss.hot = g.boss.hot.filter((q) => !q[3].dead); for (const [x, z, r] of g.boss.hot) { const dx = h.x - x, dz = h.z - z, d = Math.hypot(dx, dz) || 1; if (d < r + 0.5) return { x: dx / d, z: dz / d, left: 1 }; } } for (const e of g.enemies) {
      if (e.dead || !e.teles?.length || Math.abs(e.x - h.x) + Math.abs(e.z - h.z) > 34) continue; for (const q of e.teles) {
        if (q.dead || q.t >= q.life) continue; const dx = h.x - q.x, dz = h.z - q.z, d = Math.hypot(dx, dz) || 1, s = Math.sin(q.rot), c = Math.cos(q.rot), f = dx * s + dz * c, w = dx * c - dz * s, k = w < 0 ? -1 : 1; let x, z;
        if (q.k === D.circle) { if (d > q.sx + 0.7) continue; x = d < 0.4 ? c * this.side : dx / d; z = d < 0.4 ? -s * this.side : dz / d; } else if (q.k === D.rect) { if (f < -0.5 || f > q.sx * 2 + 0.5 || Math.abs(w) > q.sy + 0.7) continue; x = c * k; z = -s * k; } else if (q.k === D.cone) { if (d > q.sx + 0.4 || Math.abs(wrapA(Math.atan2(dx, dz) - q.rot)) > q.sy + 0.2) continue; x = dx / d + c * k * 0.8; z = dz / d - s * k * 0.8; } else continue;
        let n = this.seen.get(q); if (n === undefined) this.seen.set(q, (n = R() < 0.24 ? 1e9 : 0.14 + R() * 0.3)); if (q.t < n) continue; return { x, z, left: q.life - q.t, low: q.color === BLUE }; } } return null;
  }
  // By the fire they sit down after a while.
  rest() { const g = this.g, h = this.h, I = this.I; if (this.still < 5 || !I.cosy || g.inCombat || h.state !== 'free') return; const self = this; h.do((function* () { for (const b of I.sv.builds) if (b.k === 'fire' && Math.hypot(b.x - h.x, b.z - h.z) < 8) h.face(b.x, b.z); h.play('Sit_Floor_Idle', { fade: 0.25 }); self.say('rest', 0.5); while (!self.going && !self.foe && !self.job && !g.inCombat) yield; h.clip = null; })()); h.cancel = true; }
  // Down: the player stands close for a moment, or they wake at dawn.
  fallen(dt, far) { const L = this.g.hero; this.foe = this.job = null; if (L.state !== 'dead' && far < 2.3 && !this.g.locked) { this.up += dt / (this.g.inCombat ? 2.4 : 1.3); if (this.up >= 1) this.wake(0.45); } else this.up = Math.max(0, this.up - dt * 0.4); }
  wake(k) { const g = this.g, h = this.h; this.up = 0; g.S.heroes[h.id].hp = Math.max(1, Math.round(g.stats(h.id).hp * k)); h.revive(); this.hurtN = k; g.sfx('heart', h); g.combat.ring(h.x, h.dy, h.z, 2.6, 0x8fe07a, 0.5); g.parts.burst(12, { life: 0.8, size: 0.4, size1: 0.1, f: F.heart, color: 0x8fe07a, add: 0.6 }, (p) => { p.x = h.x + (R() - 0.5) * 1.3; p.z = h.z + (R() - 0.5); p.y = h.dy + 0.5 + R(); p.vy = 1.4 + R() * 1.6; }); this.say('up'); g.ui.last.php = null; }
  down() { const g = this.g, h = this.h, n = t(HEROES[h.id].name); this.up = 0; g.sfx('down', h); g.toast([`${josa(n, '이', '가')} 쓰러졌습니다. 곁에 서서 일으켜 주세요.`, `${n} is down. Stand close to help them up.`], 'heart'); g.hint('mate'); }
  // Through the page and out again beside the player.
  rejoin(quiet) {
    const g = this.g, h = this.h, L = g.hero, lv = g.level, a = R() * TAU, x = L.x + Math.cos(a) * 1.7, z = L.z + Math.sin(a) * 1.7, puff = () => { g.parts.burst(9, { life: 0.6, size: 0.34, f: F.page, color: h.def.color, drag: 2 }, (p) => { const b = R() * TAU; p.x = h.x; p.z = h.z; p.y = h.dy + R() * 2; p.vx = Math.cos(b) * 3; p.vz = Math.sin(b) * 3; p.vy = 1 + R() * 2; p.vr = 8; }); g.combat.dust(h.x, h.dy, h.z, 4); }; if (!quiet) puff();
    const s = lv.dryAt(x, z, 0.45) && lv.los(L.x, L.z, x, z, L.gy) ? { x, z } : { x: L.x, z: L.z }; this.land(s.x, s.z); this.foe = this.job = null; if (!quiet) puff();
  }
  draw(sc) {
    const g = this.g, h = this.h, O = g.over, v = g.tv.set(h.x, h.dy + (h.state === 'dead' ? 1.1 : h.h + 0.3), h.z), o = O.tmp; g.e.project(v, o); if (o.behind || g.locked) return; const { x, y } = o;
    if (h.state === 'dead') { const near = g.hero.distTo(h) < 9; g.decals.put(D.circle, h.x, h.gy, h.z, 0, 1.6, 1.6, clamp(this.up), 0x8fe07a, near ? 0.8 : 0.45); O.text(near ? t(['곁에 서서 일으키기', 'Stand close to help']) : t(HEROES[h.id].name), x, y, 14 * sc, 0xbff0a8); return; }
    const k = this.hp; if (k < 0.995) { const w = 40 * sc, q = 4.5 * sc, X = Math.round(x - w / 2), Y = Math.round(y); O.rect(X - 1.5, Y - 1.5, w + 3, q + 3, 0x1a1024, 0.85); O.rect(X, Y, w * clamp(k), q, k < 0.35 ? 0xffb04a : 0x7fd67a, 1); }
    if (this.cryT > 0) O.text(this.cry, x, y - (17 + Math.max(0, this.cryT - 1.12) * 60) * sc, 16 * sc, h.def.color, clamp(this.cryT * 3)); else if (this.lineT > 0) O.text(t(this.line), x, y - (15 + Math.max(0, this.lineT - 3.2) * 40) * sc, 14 * sc, 0xfff6dc, clamp(this.lineT * 3));
  }
}
