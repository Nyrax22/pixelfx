// What one-of-a-kind gear does in a fight. st.pow says which powers the pieces a hero wears carry (data/items.js names them).
import { TAU, clamp } from '../core/math.js';
import { D, F } from '../gfx/fx.js';

const R = Math.random;
export const newPower = () => ({ hunt: 0, still: 0, bone: 0, shell: 0, shellT: 0, echo: 0, quake: 0, pull: 0, flock: 0, crease: 0, doll: 0 });
const pow = (h) => h.g.stats(h.id).pow;

/* ---------- every frame ---------- */
export function powerTick(h, dt) {
  const g = h.g, q = h.pw, p = pow(h); for (const k of ['hunt', 'bone', 'echo', 'quake', 'pull', 'flock', 'crease', 'doll']) if (q[k] > 0) q[k] -= dt; if (h.state === 'dead') { q.shell = q.hunt = q.echo = 0; return; }
  if (p.crate) { const o = q.still > 1; q.still = Math.hypot(h.vx, h.vz) < 0.5 && h.state === 'free' ? q.still + dt : 0; if (q.still > 1 && !o) { g.sfx('thud', h, h.mine ? 0.5 : 0.2); g.combat.dust(h.x, h.dy, h.z, 6, 0.9); } if (q.still > 1) { const s = 1.35 + Math.sin(h.t * 3) * 0.03; g.decals.put(D.rect, h.x, h.gy, h.z - 0.95, 0, s * 1.4, 0.95, 0, 0xc79561, 0.9); if (R() < dt * 9) g.parts.add({ x: h.x + (R() < 0.5 ? -0.95 : 0.95), y: h.dy + R() * 1.8, z: h.z + (R() - 0.5) * 1.6, life: 0.6, size: 0.42, size1: 0.34, f: F.scrap, color: R() < 0.5 ? 0xc79561 : 0xe0b988, vy: 0.3 }); } }
  if (q.hunt > 0 && R() < dt * 24) g.parts.add({ x: h.x + (R() - 0.5), y: h.dy + 0.3 + R() * 1.6, z: h.z + (R() - 0.5) * 0.6, vx: -h.vx * 0.4, vz: -h.vz * 0.4, vy: 0.6, life: 0.32, size: 0.6, size1: 0.1, f: F.streak, along: 1, color: 0xff6a4a, add: 1 });
  if (q.echo > 0 && R() < dt * 14) { const a = R() * TAU; g.parts.add({ x: h.x + Math.cos(a), y: h.dy + R() * 2, z: h.z + Math.sin(a) * 0.7, vy: 1.2, life: 0.6, size: 0.4, size1: 0.1, f: F.page, color: 0xc7a8ff, vr: 5, add: 0.4 }); }
  if (q.shell > 0) { q.shellT -= dt; if (q.shellT <= 0) crumble(h); else for (let i = 0; i < 6; i++) { const a = h.t * 2.2 + (i / 6) * TAU; g.parts.put(h.x + Math.cos(a) * 1.05, h.dy + 0.9 + Math.sin(a * 2) * 0.2, h.z + Math.sin(a) * 0.9, 0.46, F.cube, i % 2 ? 0x9a9098 : 0xc8bcb4, 1, a); } }
}
function crumble(h) { const g = h.g; h.pw.shell = 0; g.sfx('crumble', h, h.mine ? 0.8 : 0.3); g.parts.burst(12, { x: h.x, y: h.dy + 1, z: h.z, life: 0.6, size: 0.34, f: F.cube, color: 0xb0a497, grav: 13 }, (p) => { const a = R() * TAU; p.vx = Math.cos(a) * 5; p.vz = Math.sin(a) * 5; p.vy = 2 + R() * 4; p.vr = (R() - 0.5) * 12; }); }

/* ---------- striking ---------- */
export const powerSpeed = (h) => (h.pw.hunt > 0 ? 0.25 : 0);
export const powerMove = (h) => (h.pw.hunt > 0 ? 0.15 : 0);
export const powerMul = (st, e, h) => (st.pow.rime && e.st?.slow > 0 ? 1.25 : 1) * (st.pow.black && h.landT < 0.4 ? 1.25 : 1);
// A blow has landed. Blows that come from a power or a verse (o.sub) set nothing off.
export function powerHit(h, e, dmg, crit, o) {
  const g = h.g, p = pow(h), q = h.pw; if (o.sub || !q) return; if (p.rime && !e.dead) { e.status?.('slow', 1.8); if (R() < 0.5) g.parts.add({ x: e.x + (R() - 0.5), y: e.dy + R() * e.h, z: e.z, vy: 0.6, life: 0.6, size: 0.4, size1: 0.1, f: F.shard, color: 0xbfeaff, add: 0.8, vr: 4 }); }
  if (p.bones && crit && q.bone <= 0) { q.bone = 0.3; const a = Math.atan2(e.x - h.x, e.z - h.z); for (const s of [-1, 1]) g.combat.shoot(h, { x: h.x + Math.sin(a + s) * 0.8, z: h.z + Math.cos(a + s) * 0.8, y: h.y + 1.3, yaw: a + s * 1.15, speed: 15, life: 1.5, r: 0.42, model: 'bone_a', scale: 1.1, spin: 14, color: 0xfff0cc, homing: 6.5, m: 0.45, kb: 2, sub: 1, multi: 1, tr: { f: F.dot, size: 0.3, life: 0.25, every: 0.03, a: 0.6 } }); }
  if (q.echo > 0 && !e.dead) g.run_(again(h, e, o));
  if (p.pull && o.heavy && q.pull <= 0) { q.pull = 0.35; let n = 0; for (const f of g.combat.arc(h, { range: 6.5, up: 3 })) { if (f.anchor || f.boss) continue; const d = h.distTo(f); if (d < 1.8) continue; n++; f.knock(h.x - f.x, h.z - f.z, Math.min(10, d * 2)); g.parts.add({ x: f.x, y: f.dy + 0.7, z: f.z, vx: (h.x - f.x) * 3, vz: (h.z - f.z) * 3, life: 0.26, size: 1, size1: 0.2, f: F.streak, along: 1, color: 0xff8aa0, add: 1 }); } if (n) { g.combat.ring(h.x, h.dy, h.z, 5, 0x8fe07a, 0.3); g.sfx('splat', h, 0.6); } }
}
function* again(h, e, o) { const g = h.g; yield 0.13; if (e.dead || e.gone) return; g.combat.ring(e.x, e.dy + 1, e.z, 1.4, 0xc7a8ff, 0.24); g.combat.hit(h, e, { m: (o.m ?? 1) * 0.4, kb: 1, multi: 1, sub: 1, sfx: 'cut' }); }
export function powerKill(h, e) {
  const g = h.g, p = pow(h), q = h.pw; if (!q || e.prop) return; if (p.hunt) { if (q.hunt <= 0) { g.sfx('growl', h, h.mine ? 0.6 : 0.2); g.combat.ring(h.x, h.dy, h.z, 2, 0xff6a4a, 0.35); } q.hunt = 5; }
  if (p.crown && (e.elite || e.chief || e.boss) && h.mine) { g.gainUlt(100); g.combat.ring(h.x, h.dy, h.z, 2.6, 0xffd23a, 0.5); }
  if (p.jelly) g.run_(splat(h, e.x, e.z, e.gy));
}
function* splat(h, x, z, y) {
  const g = h.g, Y = y; yield 0.08; g.sfx('splat', { x, z }, 0.7); g.combat.ring(x, Y, z, 3.2, 0x7ab0ff, 0.34); g.parts.burst(16, { x, y: Y + 0.6, z, life: 0.6, size: 0.36, size1: 0.1, f: F.drop, grav: 11 }, (q) => { const a = R() * TAU, v = 3 + R() * 6; q.vx = Math.cos(a) * v; q.vz = Math.sin(a) * v; q.vy = 2 + R() * 4; q.color = R() < 0.5 ? 0x5a90f0 : 0xa8ccff; });
  for (const f of g.combat.arc({ team: 'hero', x, z, y: y + 0.5, yaw: 0 }, { range: 3.2, up: 3, through: 1 })) { f.status?.('slow', 2); g.combat.hit(h, f, { m: 0.9, kb: 4, kx: f.x - x || 0.01, kz: f.z - z || 0.01, sub: 1, multi: 1, sfx: 'splat' }); }
}

/* ---------- dodging, jumping, slamming, skills ---------- */
// x, z: where the dodge began.
export function powerDodge(h, x, z) {
  const g = h.g, p = pow(h), d = g.stats(h.id).doll; if (d && h.pw.doll <= 0) { h.pw.doll = 2.5; g.run_(doll(h, x, z, d)); } if (p.leap) { g.sfx('slam', h, h.mine ? 0.7 : 0.25); g.combat.ring(h.x, h.dy, h.z, 3.2, 0x8fe07a, 0.36); g.combat.dust(h.x, h.dy, h.z, 9, 1.2); if (h.mine) g.e.addShake(0.25); for (const e of g.combat.arc(h, { range: 3.2, up: 3 })) g.combat.hit(h, e, { m: 1.3, kb: 8, sub: 1, multi: 1, heavy: 1 }); }
  if (p.ember) { const n = Math.max(2, Math.round(Math.hypot(h.x - x, h.z - z) / 1.1)); for (let i = 0; i <= n; i++) g.run_(patch(h, x + ((h.x - x) * i) / n, z + ((h.z - z) * i) / n, i * 0.02)); g.sfx('fire', h, h.mine ? 0.5 : 0.2); }
}
// The firecracker doll: it stands where the hero stood, foes look at it, then it goes off.
function* doll(h, x, z, k) {
  const g = h.g, y = g.level.height(x, z), m = g.mesh('doll_fire'); g.sfx('sizzle', h, h.mine ? 0.6 : 0.2); for (let t = 0; t < 0.95; t += g.dt) { const s = Math.min(1, t * 9) * (1 + (t > 0.7 ? (t - 0.7) * 0.9 : 0)); m.position.set(x, y, z); m.rotation.set(0, 0.2 + Math.sin(t * 24) * 0.1, Math.sin(t * 31) * 0.07); m.scale.setScalar(s); if (R() < g.dt * 40) g.parts.add({ x: x + 0.16, y: y + 1.62 * s, z, vx: (R() - 0.5) * 4, vz: (R() - 0.5) * 3, vy: 2 + R() * 3, grav: 10, life: 0.35, size: 0.26, f: F.spark6, color: 0xffd27a, add: 1 }); yield; } g.unmesh(m);
  g.sfx('boom', { x, z }, h.mine ? 0.9 : 0.4); if (h.mine) g.e.addShake(0.4); g.light(x, y + 1.5, z, 9, 0xffa04a, 0.3); g.combat.ring(x, y, z, 3.4, 0xffb060, 0.45); g.parts.burst(24, { x, y: y + 1, z, life: 0.8, size: 0.36, grav: 8, drag: 1.5 }, (q) => { const a = R() * TAU, v = 3 + R() * 8; q.vx = Math.cos(a) * v; q.vz = Math.sin(a) * v; q.vy = 2 + R() * 6; q.vr = (R() - 0.5) * 16; q.f = R() < 0.5 ? F.scrap : F.scrapT; q.color = [0xff6a5a, 0xffd23a, 0xfaf1dc, 0x6ac0ff][(R() * 4) | 0]; });
  for (const e of g.combat.arc({ team: 'hero', x, z, y: y + 0.5, yaw: 0 }, { range: 3.4, up: 3, through: 1 })) g.combat.hit(h, e, { m: k, kb: 8, kx: e.x - x || 0.01, kz: e.z - z || 0.01, heavy: 1, sub: 1, multi: 1, elem: 'fire' });
}
// Down again after a jump.
export function powerLand(h) {
  const g = h.g, k = g.stats(h.id).crease, q = h.pw; if (!k || q.crease > 0) return; q.crease = 0.8; g.combat.ring(h.x, h.gy, h.z, 3, 0xffe2a8, 0.35); for (const e of g.combat.arc({ team: 'hero', x: h.x, z: h.z, y: h.gy, yaw: 0 }, { range: 3, up: 3, through: 1 })) g.combat.hit(h, e, { m: k, kb: 5, kx: e.x - h.x || 0.01, kz: e.z - h.z || 0.01, sub: 1, multi: 1 });
}
function* patch(h, x, z, wait) {
  const g = h.g, y = g.level.height(x, z); yield wait; let T = 3, k = 0; while (T > 0) { const Y = y, a = clamp(T * 2); g.decals.put(D.glow, x, y, z, 0, 1.3, 1.3, 0, 0xff7a2a, 0.5 * a); if (R() < g.dt * 11) g.parts.add({ x: x + (R() - 0.5) * 1.2, y: Y + 0.1, z: z + (R() - 0.5) * 0.9, vy: 1.6 + R(), life: 0.45, size: 0.7 * a, size1: 0.1, f: F.flame, color: R() < 0.5 ? 0xff8a3a : 0xffc04a, add: 1 }); T -= g.dt; k -= g.dt; if (k <= 0) { k = 0.45; for (const e of g.combat.arc({ team: 'hero', x, z, y: y + 0.5, yaw: 0 }, { range: 0.9, up: 1.6, through: 1 })) { e.status?.('burn', 1.6); g.combat.hit(h, e, { m: 0.22, kb: 1, sub: 1, quiet: 1, multi: 1, elem: 'fire', stop: 0 }); } } yield; }
}
export function powerJump(h) {
  const g = h.g, p = pow(h), q = h.pw; if (p.flock && !(q.flock > 0)) { q.flock = 3; g.sfx('gust', h, h.mine ? 0.6 : 0.2); for (let i = 0; i < 5; i++) { const a = h.yaw + (i - 2) * 0.75; g.combat.shoot(h, { x: h.x + Math.sin(a) * 0.9, z: h.z + Math.cos(a) * 0.9, y: h.y + 1.2, yaw: a, speed: 11, accel: 0.5, life: 2, r: 0.5, model: 'plane', creature: 1, scale: 0.95, color: 0xffc0dc, homing: 5, m: 0.6, kb: 3, sub: 1, quiet: 1, multi: 1, sfx: 'cut', tr: { f: F.streak, size: 0.45, life: 0.28, along: 1, color: 0xffd0e4, a: 0.6 } }); } }
}
// k: how high the slam came from, 0..1
export function powerSlam(h, x, y, z) {
  const g = h.g, p = pow(h), q = h.pw; if (p.stone) { q.shell = g.stats(h.id).hp * 0.2; q.shellT = 5; g.sfx('plateUp', h, h.mine ? 0.8 : 0.3); g.combat.dust(h.x, h.dy, h.z, 8, 1.2); } if (!p.boom && !p.press) return;
  if (p.boom) { g.combat.ring(x, y, z, 5.4, 0xffd27a, 0.5); g.light(x, y + 1.5, z, 9, 0xffa04a, 0.3); } for (const e of g.combat.arc({ team: 'hero', x, z, y, yaw: 0 }, { range: p.boom ? 5.4 : 3.6, up: 3, through: 1 })) { if (p.boom) g.combat.hit(h, e, { m: 1.4, kb: 9, kx: e.x - x || 0.01, kz: e.z - z || 0.01, heavy: 1, sub: 1, multi: 1 }); if (p.press && !e.dead && g.S.time > (e.pressT || 0)) { e.pressT = g.S.time + 4; e.status?.('stun', 1.5); } }
}
export function powerCast(h) { if (pow(h).quote) h.pw.echo = 4; }

/* ---------- being hit ---------- */
// What is left of a blow after the gear has dealt with it.
export function powerGuard(h, d) {
  const g = h.g, p = pow(h), q = h.pw; if (p.crate && q.still > 1) d *= 0.5; if (p.black && h.landT < 0.4) d *= 0.5;
  if (q.shell > 0) { const a = Math.min(q.shell, d); q.shell -= a; d -= a; g.combat.spark(h.x, h.y + 1, h.z, 0xc8bcb4, 6); if (q.shell <= 0) crumble(h); else g.sfx('clank', h, h.mine ? 0.7 : 0.3); } return Math.round(d);
}
export function powerHurt(h) {
  const g = h.g, q = h.pw; if (!pow(h).quake || q.quake > 0) return; q.quake = 8; g.combat.shock(h.x, h.dy, h.z, 3.4, 0xe0c090); g.sfx('slam', h, h.mine ? 0.9 : 0.3); if (h.mine) g.e.addShake(0.5); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; g.spike?.('rock_b', h.x + Math.cos(a) * 2.1, h.z + Math.sin(a) * 2.1, 0.42, 0.7); } for (const e of g.combat.arc(h, { range: 3.6, up: 3 })) { g.combat.hit(h, e, { m: 1.6, kb: 7, heavy: 1, sub: 1, multi: 1 }); if (!e.dead) { e.toss?.(5); e.status?.('stun', 0.8); } }
}
