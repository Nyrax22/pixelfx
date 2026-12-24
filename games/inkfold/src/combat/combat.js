// Damage, hit queries, projectiles and the effects that go with a blow.
import * as THREE from 'three';
import { clamp, wrapA, TAU, dist2 } from '../core/math.js';
import { D, F } from '../gfx/fx.js';
import { geometry } from '../gfx/models.js';
import { worldMat, depthMat } from '../gfx/materials.js';
import { makeCreature } from '../gfx/creatures.js';
import { traitMul, traitLand } from './traits.js';
import { powerMul, powerHit } from './powers.js';

const TIP = new THREE.Vector3();
const projMat = {};
// What flies off when something is struck: [sprites, how fast it falls, how much the air holds it, size, how long].
const MATTER = {
  ink: [[F.drop, F.disc, F.drop], 15, 0.6, 0.24, 0.7], fur: [[F.smear, F.puff2, F.smear], 5, 3.4, 0.26, 0.9], feather: [[F.feather], 2.6, 3, 0.36, 1.7], skin: [[F.drop, F.dot], 13, 1, 0.17, 0.6], shell: [[F.shard, F.cube, F.shard], 17, 0.8, 0.21, 0.8],
  steel: [[F.spark6, F.shard], 16, 0.8, 0.2, 0.6], stone: [[F.cube, F.shard, F.cube], 18, 0.6, 0.24, 0.9], bone: [[F.shard, F.cube], 16, 0.8, 0.2, 0.9], wood: [[F.shard, F.scrap], 15, 1, 0.22, 0.9], plant: [[F.leaf, F.leaf, F.drop], 5, 2.6, 0.28, 1.1],
};
// What it sounds like beside the blow itself: [sound, how loud].
const RING = { steel: ['clank', 0.42], stone: ['mine', 0.5], shell: ['v_clack', 0.45], bone: ['v_rattle', 0.4], wood: ['chop', 0.5], plant: ['pluck', 0.4] };
const pmat = (tint) => (projMat[tint || 0] ||= (() => { const m = worldMat({ actor: true }); if (tint) m.uniforms.uTint.value.set(tint); return m; })());

// Is the blow coming from behind?
const behind = (src, e, o) => { const x = o.shot ? e.x - o.shot.vx : src.x, z = o.shot ? e.z - o.shot.vz : src.z; return Math.abs(wrapA(Math.atan2(x - e.x, z - e.z) - e.yaw)) > 1.9; };

export class Combat {
  constructor(g) { this.g = g; this.shots = []; this.combo = 0; this.comboT = 0; }
  get P() { return this.g.parts; }

  /* ---- queries ---- */
  // Everything on the other side inside a wedge (arc in radians) of radius `range`.
  arc(src, o) {
    const g = this.g, out = [], list = src.team === 'hero' ? g.foes() : g.friends(); const x = o.x ?? src.x, z = o.z ?? src.z, y = o.y ?? src.y, yaw = o.yaw ?? src.yaw, R = o.range * (src.big || 1), A = o.arc ?? TAU;
    for (const e of list) { if (e.dead || e.untouchable) continue; const d2 = dist2(x, z, e.x, e.z), rr = R + e.r; if (d2 > rr * rr) continue; if (!o.anyH) { const lo = e.y - (o.up ?? 1.9), hi = e.y + e.h + 0.6; if (y < lo || y > hi) continue; } const d = Math.sqrt(d2); if (A < TAU && d > e.r + 0.35) { const a = Math.abs(wrapA(Math.atan2(e.x - x, e.z - z) - yaw)); if (a > A / 2 + Math.asin(clamp(e.r / Math.max(d, e.r))) * 0.9) continue; } if (o.inner && d < o.inner - e.r) continue; if (!o.through && !g.level.los(x, z, e.x, e.z, Math.max(y, e.y), 0.02)) continue; out.push(e); } return out;
  }
  // Oriented box from (x, z) forward.
  box(src, x, z, yaw, len, wid) { const g = this.g, s = Math.sin(yaw), c = Math.cos(yaw), out = []; for (const e of src.team === 'hero' ? g.foes() : g.friends()) { if (e.dead || e.untouchable) continue; const dx = e.x - x, dz = e.z - z, f = dx * s + dz * c, w = dx * c - dz * s; if (f > -e.r && f < len + e.r && Math.abs(w) < wid + e.r) out.push(e); } return out; }

  /* ---- damage ---- */
  // o: m multiplier, kb knockback, kx kz direction, crit, heavy, brk break bonus, status {burn, freeze, stun, slow}, pierceBarrier, kind
  hit(src, e, o = {}) {
    const g = this.g; if (e.dead || e.untouchable) return 0; const hero = src.team === 'hero', ally = !!src.ctl && src !== g.hero;
    if (!hero) return (e.hurt ? e : g.hero).hurt(src, o);
    const st = g.stats(src.id); let atk = st.atk * (src.rage > 0 ? 1.4 : 1); let crit = o.crit || Math.random() < st.crit; if (src.focus > 0) { crit = true; if (!o.multi) src.focus = 0; }
    const weak = e.weak === 'slam' ? !!o.slam : e.weak === 'back' && behind(src, e, o); let dmg = atk * (o.m ?? 1) * (0.93 + Math.random() * 0.14) * (70 / (70 + e.def)); if (crit) dmg *= 1.6 + (st.critDmg || 0); if (weak) dmg *= 1.5; if (e.broken > 0) dmg *= 1.35; if (o.slam) dmg *= 1 + (st.slam || 0); if (e.elite || e.boss || e.chief) dmg *= 1 + (st.giant || 0); if (st.last) dmg *= 1 + st.last * (1 - g.S.heroes[src.id].hp / st.hp); if (src.tr && !o.sub) dmg *= traitMul(src, e); if (src.pw) dmg *= powerMul(st, e, src); if (o.elem && e.resist === o.elem) dmg *= 0.5; if (ally) dmg *= 0.42 * (1 + (st.pals || 0)); if (src === g.hero && !o.quiet && !o.sub && e.d && !e.aggro && !(e.scare > 0) && !e.prop && !e.boss) { dmg *= 1.8 * (1 + (st.ambush || 0)); g.over.pop(g.t(['기습!', 'AMBUSH!']), e.x, e.y + e.h + 0.7, e.z, { color: 0xd8b0ff, size: 27, split: false, life: 1, big: 0.6 }); g.sfx('ultCut', e, 0.6); g.track('ambush'); }
    const dx = o.kx ?? e.x - src.x, dz = o.kz ?? e.z - src.z, l = Math.hypot(dx, dz) || 1;
    if (e.barrier && e.barrier.hp > 0 && !o.pierceBarrier) { // the paper shell of an elite: every blow cracks it, a slam three times as much
      dmg *= (o.heavy ? 1.6 : 1) * (o.slam ? 2 : 1); e.barrier.hp -= dmg; e.barrier.ping = 0.3; g.over.pop(Math.round(dmg), e.x, e.y + e.h + 0.2, e.z, { color: 0xffe2b0, size: 20 }); this.spark(e.x, e.y + e.h * 0.5, e.z, 0xffe2b0, 8); g.sfx('ice', e, ally ? 0.5 : 1); e.alert?.(); if (!ally) g.stop(0.03); if (e.barrier.hp <= 0) { this.shatter(e); } return dmg; }
    if (e.guard?.(src, o)) { if (g.S.time > (e.gdMsg || 0)) { e.gdMsg = g.S.time + 0.5; g.over.pop(g.t(['막힘', 'GUARD']), e.x, e.y + e.h + 0.2, e.z, { color: 0xdbe2e6, size: 17, split: false }); } this.spark(e.x - (dx / l) * 0.6, e.y + 1.1, e.z - (dz / l) * 0.6, 0xffe9a0, 7); g.sfx('clank', e, ally ? 0.5 : 1); e.knock(dx, dz, 3); if (!ally) g.stop(0.03); return 0; }
    dmg = Math.max(1, Math.round(dmg)); e.hp -= dmg; g.over.pop(dmg, e.x, e.y + e.h * 0.85, e.z, { color: ally ? 0xc8d8e8 : crit ? 0xffd23a : weak ? 0xff9a5a : 0xffffff, size: ally ? 14 : crit ? 29 : weak ? 24 : 20, big: ally ? 0 : crit ? 0.8 : 0.35 }); if (weak && !ally && Math.random() < 0.5) g.over.pop(g.t(['약점!', 'WEAK!']), e.x, e.y + e.h + 0.55, e.z, { color: 0xffb36a, size: 14, split: false, life: 0.6 });
    e.flash(crit ? [1, 0.95, 0.6] : [1, 1, 1], 0.08); e.sq = Math.max(e.sq, e.mat && e.mat !== 'ink' ? 0.07 : 0.16); if (o.kb && !e.anchor) e.knock(dx, dz, (o.kb * (e.kbMul ?? 1)) / 1.6); this.impact(e.x - (dx / l) * e.r * 0.5, e.y + Math.min(e.h * 0.55, 1.4), e.z - (dz / l) * e.r * 0.5, dx / l, dz / l, src.def?.color ?? 0xffffff, !ally && (crit || o.heavy), e);
    if (!ally) { g.stop(o.stop ?? (o.heavy ? 0.075 : crit ? 0.06 : o.multi ? 0.012 : 0.035)); g.e.addKick(dx / l, dz / l, o.heavy ? 0.22 : 0.09); if (o.heavy || crit) g.e.addShake(o.heavy ? 0.42 : 0.3); } g.sfx(o.sfx || (crit || o.heavy ? 'hitBig' : 'hit'), e, ally ? 0.4 : 1); const rg = !o.multi && RING[e.d?.mat]; if (rg) g.sfx(rg[0], e, rg[1] * (ally ? 0.4 : 1));
    if (crit && st.pow.bleed) e.status?.('burn', 3); if (o.status) for (const k in o.status) e.status?.(k, o.status[k], src, dmg); if (!ally) this.addCombo(); g.gainUlt((o.multi ? 1.1 : 2.6) * (o.ult ? 0 : ally ? 0.25 : 1)); if (ally && !o.ult && src.ctl?.ult < 100) src.ctl.ult += o.multi ? 1 : 2.4; if (src.rage > 0) g.heal(src, dmg * 0.06, true); if (st.leech) g.heal(src, dmg * st.leech, true);
    const brk = (o.brk ?? 1) * (o.heavy ? 2.2 : 1) * (weak ? 1.8 : 1) * (crit ? 1.3 : 1) * (o.multi ? 0.45 : 1) * (ally ? 0.5 : 1); e.damaged(dmg, { ...o, crit, weak, brk, dx: dx / l, dz: dz / l, src }); if (src.tr) { traitLand(src, e, o); powerHit(src, e, dmg, crit, o); } if (!ally) g.isle?.onHit(src, e, dmg, crit, o); return dmg;
  }
  addCombo() { this.combo++; this.comboT = 2.6; this.g.ui?.combo(this.combo); this.g.run.maxCombo = Math.max(this.g.run.maxCombo || 0, this.combo); }

  /* ---- shared effects ---- */
  // Where a shot leaves the bow or the staff.
  muzzle(x, y, z, yaw, color, s = 1) {
    const P = this.P, sx = Math.sin(yaw), sz = Math.cos(yaw), rot = Math.atan2(-sz * 0.707, sx); P.add({ x, y, z, life: 0.1, size: 0.9 * s, size1: 1.5 * s, f: F.star, rot: Math.random() * 3, color: 0xffffff, add: 1, fadeIn: 0.01 }); P.add({ x: x + sx * 0.5 * s, y, z: z + sz * 0.5 * s, vx: sx * 5, vz: sz * 5, life: 0.13, size: 1.1 * s, size1: 1.9 * s, f: F.smear, rot, color, add: 0.9, a: 0.8, fadeIn: 0.01 });
    P.burst(5, { x, y, z, life: 0.24, size: 0.5 * s, size1: 0.08, f: F.streak, add: 1, drag: 6, along: 1, color, stretch: 1.2 }, (q) => { const a = yaw + (Math.random() - 0.5) * 1.5, v = 5 + Math.random() * 7; q.vx = Math.sin(a) * v; q.vz = Math.cos(a) * v; q.vy = (Math.random() - 0.3) * 3; });
  }
  impact(x, y, z, dx, dz, color, big, e) {
    const P = this.P, n = big ? 12 : 7; P.add({ x, y, z, life: 0.13, size: big ? 1.5 : 1.0, size1: big ? 2.5 : 1.7, f: F.star, rot: Math.random() * 3, color: 0xffffff, add: 1, fadeIn: 0.02 }); P.add({ x, y, z, life: 0.2, size: 0.5, size1: big ? 2.8 : 1.9, f: F.ring, color, add: 0.6, fadeIn: 0.02, a: 0.8 });
    P.burst(n, { x, y, z, life: 0.3, size: 0.55, size1: 0.1, f: F.streak, add: 1, drag: 5, along: 1, stretch: 1.3 }, (q) => { const a = Math.atan2(dx, dz) + (Math.random() - 0.5) * 1.9, s = 5 + Math.random() * (big ? 13 : 8); q.vx = Math.sin(a) * s; q.vz = Math.cos(a) * s; q.vy = (Math.random() - 0.2) * 5; q.color = Math.random() < 0.5 ? 0xffffff : color; q.life = 0.16 + Math.random() * 0.2; });
    if (e?.d?.cols) this.chips(e, big ? 8 : 4, x, y, z, dx, dz);
  }
  // Bits of whatever it is made of. With a direction they fly that way, without one all round.
  chips(e, n, x, y, z, dx, dz) {
    const M = MATTER[e.d.mat] || MATTER.ink, c = e.d.cols, s = Math.min(1.7, e.s || 1); this.P.burst(n, { x, y, z, life: M[4], grav: M[1], drag: M[2] }, (q) => { const a = dx === undefined ? Math.random() * TAU : Math.atan2(dx, dz) + (Math.random() - 0.5) * 2.2, v = 1.5 + Math.random() * 4.5; q.vx = Math.sin(a) * v; q.vz = Math.cos(a) * v; q.vy = 2 + Math.random() * 3.6; q.f = M[0][(Math.random() * M[0].length) | 0]; q.vr = (Math.random() - 0.5) * 13; q.color = c[Math.random() < 0.62 ? 0 : Math.random() < 0.6 ? 1 : 2]; q.size = M[3] * (0.65 + Math.random() * 0.7) * s; q.life = M[4] * (0.7 + Math.random() * 0.6); q.floor = (e.gy ?? y - 1) + 0.04; if (q.f === F.puff2) { q.size1 = q.size * 2; q.a = 0.45; q.grav = 0; } });
  }
  spark(x, y, z, color, n = 6) { this.P.burst(n, { x, y, z, life: 0.3, size: 0.4, size1: 0.08, f: F.streak, add: 1, drag: 4, along: 1, color, stretch: 1.4 }, (q) => { const a = Math.random() * TAU, s = 4 + Math.random() * 6; q.vx = Math.cos(a) * s; q.vz = Math.sin(a) * s; q.vy = 1 + Math.random() * 5; }); }
  dust(x, y, z, n = 5, s = 1, color = 0xe9dcc0) { this.P.burst(n, { x, y: y + 0.15, z, life: 0.5, size: 0.3 * s, size1: 0.75 * s, f: F.puff, drag: 4, a: 0.55, color }, (q) => { const a = Math.random() * TAU; q.vx = Math.cos(a) * 2.4 * s; q.vz = Math.sin(a) * 2.4 * s; q.vy = 0.6 + Math.random(); q.f = Math.random() < 0.5 ? F.puff : F.puff2; q.vr = (Math.random() - 0.5) * 3; q.life = 0.35 + Math.random() * 0.3; }); }
  ring(x, y, z, r, color, life = 0.4, a = 0.9) { this.P.add({ x, y: y + 0.12, z, life, size: r * 0.5, size1: r * 2.15, f: F.ringT, flat: 1, color, add: 0.7, a, fadeIn: 0.05, fadeOut: 0.7 }); }
  crack(x, y, z, r, color = 0x2a1a1c, life = 2.2) { this.g.decals.add({ k: D.crack, x, y, z, sx: r, sy: r, life, color, a: 0.75, fill: false, prog: Math.random(), fadeIn: 0.03, fadeOut: 1.2, rot: Math.random() * 6 }); }
  shock(x, y, z, r, color = 0xffe2a8) { this.ring(x, y, z, r, color, 0.38); this.crack(x, y, z, r * 0.8); this.dust(x, y, z, 10, 1.3); this.P.burst(14, { x, y: y + 0.2, z, life: 0.6, size: 0.22, grav: 16, f: F.cube, color: 0x9a7a5a }, (q) => { const a = Math.random() * TAU, d = Math.random() * r * 0.6; q.x = x + Math.cos(a) * d; q.z = z + Math.sin(a) * d; q.vx = Math.cos(a) * 3; q.vz = Math.sin(a) * 3; q.vy = 4 + Math.random() * 5; q.vr = (Math.random() - 0.5) * 14; q.size = 0.14 + Math.random() * 0.2; q.floor = y; }); }
  ink(x, y, z, n = 10, color = 0x2a1f4a, s = 1) { this.P.burst(n, { x, y, z, life: 0.6, size: 0.3 * s, size1: 0.1, f: F.drop, grav: 14, color }, (q) => { const a = Math.random() * TAU, v = 2 + Math.random() * 4; q.vx = Math.cos(a) * v; q.vz = Math.sin(a) * v; q.vy = 3 + Math.random() * 5; q.size = (0.16 + Math.random() * 0.26) * s; q.f = Math.random() < 0.6 ? F.drop : F.disc; }); }
  // The last blow: a good handful of what it was made of, and the dust it raises as it goes down.
  scatter(e, n = 8) { const s = Math.min(2, e.s || 1); for (let i = 0; i < n; i += 4) this.chips(e, 4, e.x + (Math.random() - 0.5) * e.r, e.y + e.h * (0.25 + Math.random() * 0.5), e.z + (Math.random() - 0.5) * e.r); this.dust(e.x, e.gy ?? e.y, e.z, 5, 1.1 * s); }
  shatter(e) { const g = this.g; g.over.pop(g.t(['껍질이 깨졌다!', 'SHELL BROKEN!']), e.x, e.y + e.h + 0.7, e.z, { color: 0xffe2b0, size: 22, split: false, life: 1.1, big: 0.5 }); this.P.burst(20, { x: e.x, y: e.y + e.h * 0.5, z: e.z, life: 0.7, size: 0.4, f: F.scrap, color: 0xfff0cc, grav: 8 }, (q) => { const a = Math.random() * TAU, v = 4 + Math.random() * 6; q.vx = Math.cos(a) * v; q.vz = Math.sin(a) * v; q.vy = 2 + Math.random() * 6; q.vr = (Math.random() - 0.5) * 14; }); this.ring(e.x, e.y, e.z, 3, 0xffe2b0, 0.5); g.sfx('shatter', e); g.e.addShake(0.5); g.stop(0.12); e.barrier = null; e.status?.('stun', 1.2); }

  /* ---- projectiles ---- */
  // o: x y z yaw speed r life m look(model|orb) color pierce homing grav boom kb status
  shoot(src, o) {
    const s = { t: 0, r: 0.35, life: 1.6, pierce: 0, hits: new Set(), src, team: src.team, vy: 0, spin: 0, trail: 0, ...o }; s.vx = Math.sin(o.yaw) * o.speed; s.vz = Math.cos(o.yaw) * o.speed; if (o.model) { const m = o.creature ? makeCreature(o.model) : new THREE.Mesh(geometry(o.model), pmat(o.tint)); if (!o.creature) { m.customDepthMaterial = shotDepth; m.castShadow = true; m.frustumCulled = false; } m.scale.setScalar(o.scale ?? 1); this.g.e.scene.add(m); s.mesh = m; } this.shots.push(s); return s;
  }
  kill(s) { if (s.mesh) { this.g.e.scene.remove(s.mesh); if (s.creature) s.mesh.dispose(); } s.gone = true; }
  clear() { for (const s of this.shots) this.kill(s); this.shots = []; }
  update(dt) {
    const g = this.g, P = this.P; this.comboT -= dt; if (this.comboT <= 0 && this.combo) { this.combo = 0; g.ui?.combo(0); }
    for (const s of this.shots) {
      if (s.gone) continue; s.t += dt; const hostile = s.team !== 'hero'; if (s.homing) { let best = null, bd = 100; for (const e of hostile ? g.friends() : g.foes()) { if (e.dead || e.untouchable || s.hits.has(e)) continue; const d = dist2(s.x, s.z, e.x, e.z); if (d < bd) { bd = d; best = e; } } if (best) { const v = Math.hypot(s.vx, s.vz), a = Math.atan2(s.vx, s.vz), b = Math.atan2(best.x - s.x, best.z - s.z), na = a + clamp(wrapA(b - a), -s.homing * dt, s.homing * dt); s.vx = Math.sin(na) * v; s.vz = Math.cos(na) * v; s.y += (best.y + best.h * 0.5 - s.y) * Math.min(1, dt * 7); } }
      if (s.accel) { const k = 1 + s.accel * dt; s.vx *= k; s.vz *= k; } s.x += s.vx * dt; s.z += s.vz * dt; if (s.grav) { s.vy -= s.grav * dt; s.y += s.vy * dt; }
      const gy = g.level.height(s.x, s.z), dy = s.y; let end = s.t >= s.life;
      if (!end && !s.ghost) { const lv = g.level, m = lv.map; if (m.heightAt(s.x, s.z) > s.y + 0.15) end = 'wall'; else if (lv.blk?.some(s.x, s.z) && (s.hitB = lv.blk.solid(s.x, s.y, s.z) || lv.blk.solid(s.x - s.vx * dt * 0.5, s.y, s.z - s.vz * dt * 0.5))) { end = 'wall'; g.isle?.shotBlock?.(s); } else for (const c of lv.near(s.x, s.z)) { if (c.off || (c.h ?? 9) < 1.1 || s.y > (c.y ?? 0) + (c.h ?? 9)) continue; const dx = s.x - c.x, dz = s.z - c.z; if (c.r ? dx * dx + dz * dz < c.r * c.r : Math.abs(dx * c.cs - dz * c.sn) < c.hx && Math.abs(dx * c.sn + dz * c.cs) < c.hz) { end = 'wall'; if (!hostile) c.onShot?.(s); break; } } if (s.grav && s.y < gy + 0.1) end = 'ground'; }
      if (!end || end === true) for (const e of hostile ? g.friends() : g.foes()) { if (e.dead || e.untouchable || s.hits.has(e)) continue; const R = s.r + e.r; if (dist2(s.x, s.z, e.x, e.z) > R * R) continue; if (s.y < e.y - 0.5 || s.y > e.y + e.h + 0.6) continue; s.hits.add(e); if (s.boom) { end = 'hit'; break; } this.hit(s.src, e, { m: s.m, kb: s.kb, kx: s.vx, kz: s.vz, status: s.status, heavy: s.heavy, multi: s.multi, elem: s.elem, dmg: s.dmg, sfx: s.sfx, sub: s.sub, quiet: s.quiet, slam: s.slam, shot: s }); if (s.pierce-- <= 0) { end = 'hit'; break; } }
      if (s.mesh) { s.mesh.position.set(s.x, dy, s.z); s.mesh.rotation.order = 'YXZ'; s.mesh.rotation.set((s.pitch ?? 0) + (s.spin ? s.t * s.spin : 0) + (s.grav ? -Math.atan2(s.vy, Math.hypot(s.vx, s.vz)) : 0), Math.atan2(s.vx, s.vz), 0); if (s.creature) s.mesh.tick(dt, 0); }
      if (s.orb) { P.put(s.x, dy, s.z, s.orb * 1.9, F.dot, s.color, 0.8, 0, 1); P.put(s.x, dy, s.z, s.orb * 1.1, s.orbF ?? F.disc, s.core ?? 0xffffff, 1, s.t * 9, s.orbF ? 0 : 1); g.decals.put(D.glow, s.x, gy, s.z, 0, s.orb * 2.6, s.orb * 2.6, 0, s.color, 0.35); }
      if (s.tail) { const q = s.tail, v = Math.hypot(s.vx, s.vy, s.vz) || 1, ax = s.vx / v, ay = s.vy / v, az = s.vz / v, L = Math.min(q.l, s.t * v), up = ay * 0.707 - az * 0.707, f = Math.hypot(ax, up), rot = Math.atan2(up, ax), bx = s.x - ax * L * 0.46, by = dy - ay * L * 0.46, bz = s.z - az * L * 0.46; if (L > 0.5) { P.put(bx, by, bz, q.w * 4.2, F.comet, q.c, q.a ?? 0.75, rot, q.add ?? 0.65, (L * f) / (q.w * 4.2)); P.put(bx, by, bz, q.w * 1.7, F.comet, q.c1 ?? 0xffffff, 0.95, rot, 0.9, (L * f * 0.96) / (q.w * 1.7)); } P.put(s.x, dy, s.z, q.w * 4.6, F.dot, q.c, 0.6, 0, 1); g.decals.put(D.glow, s.x, gy, s.z, 0, q.w * 5, q.w * 5, 0, q.c, 0.4); }
      s.trail -= dt; if (s.trail <= 0 && s.tr) { s.trail = s.tr.every ?? 0.03; P.add({ x: s.x, y: dy, z: s.z, vx: (Math.random() - 0.5) * 0.8, vy: (Math.random() - 0.5) * 0.8, vz: (Math.random() - 0.5) * 0.8, life: s.tr.life ?? 0.3, size: s.tr.size ?? 0.35, size1: s.tr.size1 ?? 0.05, f: s.tr.f ?? F.dot, color: s.tr.color ?? s.color, add: s.tr.add ?? 1, a: s.tr.a ?? 0.7, rot: s.tr.along ? Math.atan2(-s.vz * 0.7, s.vx) : Math.random() * 6 }); }
      if (end) { if (s.boom) s.boom(s.x, gy, s.z, dy); else if (end === 'wall' || end === 'ground') { if (s.model && /arrow|bolt|feather/.test(s.model)) g.sfx('arrow', s, 0.6); this.spark(s.x, dy, s.z, s.color ?? 0xffffff, 4); if (s.mesh && !s.creature && end === 'wall') this.P.add({ x: s.x, y: dy, z: s.z, life: 0.3, size: 0.5, size1: 0.9, f: F.puff, color: 0xe9dcc0, a: 0.6 }); } this.kill(s); }
    }
    this.shots = this.shots.filter((s) => !s.gone);
  }
}
const shotDepth = depthMat({}); void TIP;
