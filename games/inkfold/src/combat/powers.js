// What one-of-a-kind gear does in a fight. st.pow says which powers the pieces a hero wears carry (data/items.js names them).
import { TAU, clamp } from '../core/math.js';
import { D, F } from '../gfx/fx.js';

const R = Math.random;
export const newPower = () => ({ hunt: 0, still: 0, bone: 0, shell: 0, shellT: 0, echo: 0, quake: 0, pull: 0, flock: 0, crease: 0, doll: 0, run: 0, runT: 0, shade: 0, bark: 0, barkT: 0, barkH: 0, pack: 0, rain: 0, rainT: 0 });
const pow = (h) => h.g.stats(h.id).pow;

/* ---------- every frame ---------- */
// A coat of bark or of mossy rock over the whole body, k from 0 to 1.
function clad(h, k) { const u = h.m?.mat?.uniforms?.uHue?.value; if (!u) return; const q = h.pw; if (k > 0.01) { q.clad = 1; if (q.barkT > 0) u.set(0.36, 0.25, 0.15, 0.72 * k); else u.set(0.3, 0.33, 0.24, 0.66 * k); } else if (q.clad) { q.clad = 0; u.set(0, 0, 0, 0); } }
export function powerTick(h, dt) {
  const g = h.g, q = h.pw, st = g.stats(h.id), p = st.pow; for (const k of ['hunt', 'bone', 'echo', 'quake', 'pull', 'flock', 'crease', 'doll', 'shade', 'bark', 'pack', 'rainT']) if (q[k] > 0) q[k] -= dt; if (h.air < 0.05) h.sky = false; if (h.state === 'dead') { q.shell = q.hunt = q.echo = q.run = q.barkT = 0; clad(h, 0); return; }
  clad(h, q.barkT > 0 ? clamp(q.barkT * 2) : p.crate && q.still > 1 ? clamp((q.still - 1) * 4) : 0);
  if (p.crate) { const o = q.still > 1; q.still = Math.hypot(h.vx, h.vz) < 0.5 && h.state === 'free' ? q.still + dt : 0; if (q.still > 1 && !o) { g.sfx('thud', h, h.mine ? 0.5 : 0.2); g.combat.dust(h.x, h.dy, h.z, 6, 0.9); } if (q.still > 1) { for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU + 0.3, u = i % 3; g.parts.put(h.x + Math.cos(a) * 0.95, h.dy + 0.3 + u * 0.5, h.z + Math.sin(a) * 0.75, 0.66 - u * 0.1, F.cube, u === 2 ? 0x6f8a4a : u ? 0x8b8d84 : 0x74766f, 1, a * 2); } if (R() < dt * 5) g.parts.add({ x: h.x + (R() - 0.5) * 2, y: h.dy + 0.3 + R() * 1.4, z: h.z + (R() - 0.5) * 1.6, life: 0.7, size: 0.26, size1: 0.1, f: F.leaf, color: 0x7f9a52, vy: 0.3, vr: 3 }); } }
  if (p.tusk) { if (Math.hypot(h.vx, h.vz) > 4 && (h.state === 'free' || h.state === 'dodge') && h.air < 0.3) { const o = q.run > 1; q.run = Math.min(2, q.run + dt); q.runT = 0.55; if (q.run > 1 && !o) { g.sfx('dash', h, h.mine ? 0.4 : 0.15); g.combat.ring(h.x, h.gy, h.z, 1.7, 0xffc67a, 0.3); } } else if ((q.runT -= dt) <= 0) q.run = 0; if (q.run > 1 && R() < dt * 26) g.parts.add({ x: h.x + (R() - 0.5) * 1.1, y: h.dy + 0.2 + R() * 1.5, z: h.z + (R() - 0.5) * 0.7, vx: -h.vx * 0.5, vz: -h.vz * 0.5, life: 0.3, size: 0.9, size1: 0.2, f: F.streak, along: 1, color: 0xffd9a0, add: 0.8, a: 0.8 }); }
  if (q.barkT > 0) { q.barkT -= dt; q.barkH += st.hp * 0.06 * dt; if (q.barkH >= 1) { const s = g.S.heroes[h.id], n = Math.floor(q.barkH); q.barkH -= n; if (s.hp > 0) s.hp = Math.min(st.hp, s.hp + n); } for (let i = 0; i < 6; i++) { const a = h.t * 1.1 + (i / 6) * TAU, u = i % 3; g.parts.put(h.x + Math.cos(a) * 0.95, h.dy + 0.4 + u * 0.55, h.z + Math.sin(a) * 0.75, 0.6, F.cube, [0x7d5d3f, 0x5f452f, 0x8f6f4c][u], 0.97, a); } if (R() < dt * 16) g.parts.add({ x: h.x + (R() - 0.5) * 1.6, y: h.dy + R() * 0.8, z: h.z + (R() - 0.5), vy: 1.5, life: 0.9, size: 0.3, size1: 0.12, f: F.leaf, color: R() < 0.5 ? 0x8fb35a : 0x6c9444, vr: 4 }); }
  if (q.hunt > 0 && R() < dt * 24) g.parts.add({ x: h.x + (R() - 0.5), y: h.dy + 0.3 + R() * 1.6, z: h.z + (R() - 0.5) * 0.6, vx: -h.vx * 0.4, vz: -h.vz * 0.4, vy: 0.6, life: 0.32, size: 0.6, size1: 0.1, f: F.streak, along: 1, color: 0xff6a4a, add: 1 });
  if (q.echo > 0 && R() < dt * 14) { const a = R() * TAU; g.parts.add({ x: h.x + Math.cos(a), y: h.dy + R() * 2, z: h.z + Math.sin(a) * 0.7, vy: 1.2, life: 0.6, size: 0.4, size1: 0.1, f: F.page, color: 0xc7a8ff, vr: 5, add: 0.4 }); }
  if (q.shell > 0) { q.shellT -= dt; if (q.shellT <= 0) crumble(h); else for (let i = 0; i < 6; i++) { const a = h.t * 2.2 + (i / 6) * TAU; g.parts.put(h.x + Math.cos(a) * 1.05, h.dy + 0.9 + Math.sin(a * 2) * 0.2, h.z + Math.sin(a) * 0.9, 0.46, F.cube, i % 2 ? 0x9a9098 : 0xc8bcb4, 1, a); } }
}
function crumble(h) { const g = h.g; h.pw.shell = 0; g.sfx('crumble', h, h.mine ? 0.8 : 0.3); g.parts.burst(12, { x: h.x, y: h.dy + 1, z: h.z, life: 0.6, size: 0.34, f: F.cube, color: 0xb0a497, grav: 13 }, (p) => { const a = R() * TAU; p.vx = Math.cos(a) * 5; p.vz = Math.sin(a) * 5; p.vy = 2 + R() * 4; p.vr = (R() - 0.5) * 12; }); }

/* ---------- striking ---------- */
export const powerSpeed = (h) => (h.pw.hunt > 0 ? 0.25 : 0);
export const powerMove = (h) => (h.pw.hunt > 0 ? 0.15 : 0);
export const powerMul = (st, e, h) => (st.pow.rime && e.st?.slow > 0 ? 1.25 : 1) * (st.pow.black && h.landT < 0.4 ? 1.25 : 1) * (st.pow.tusk && h.pw?.run > 1 ? 1.8 : 1);
// A blow has landed. Blows that come from a power or a verse (o.sub) set nothing off.
export function powerHit(h, e, dmg, crit, o) {
  const g = h.g, p = pow(h), q = h.pw; if (o.sub || !q) return; if (p.rime && !e.dead) { e.status?.('slow', 1.8); if (R() < 0.5) g.parts.add({ x: e.x + (R() - 0.5), y: e.dy + R() * e.h, z: e.z, vy: 0.6, life: 0.6, size: 0.4, size1: 0.1, f: F.shard, color: 0xbfeaff, add: 0.8, vr: 4 }); }
  if (p.tusk && q.run > 1) { q.runT = Math.min(q.runT, 0.07); g.sfx('slam', h, h.mine ? 0.6 : 0.2); g.combat.ring(e.x, e.dy + 0.3, e.z, 2.2, 0xffd9a0, 0.3); if (h.mine) g.e.addShake(0.35); if (!e.boss && !e.anchor && !e.dead) { e.knock(e.x - h.x, e.z - h.z, 15); g.run_(rammed(h, e)); } }
  if (p.silk && o.heavy && !e.dead && !(g.S.time < e.silkT)) { e.silkT = g.S.time + 5; e.status?.(e.boss ? 'slow' : 'stun', 2); g.run_(bound(h, e)); }
  if (p.rain && !(q.rainT > 0) && ++q.rain >= 8) { q.rain = 0; q.rainT = 0.8; g.run_(volley(h, e.x, e.z)); }
  if (p.bones && crit && q.bone <= 0) { q.bone = 0.3; const a = Math.atan2(e.x - h.x, e.z - h.z); for (const s of [-1, 1]) g.combat.shoot(h, { x: h.x + Math.sin(a + s) * 0.8, z: h.z + Math.cos(a + s) * 0.8, y: h.y + 1.3, yaw: a + s * 1.15, speed: 15, life: 1.5, r: 0.42, model: 'bone_a', scale: 1.1, spin: 14, color: 0xfff0cc, homing: 6.5, m: 0.45, kb: 2, sub: 1, multi: 1, tr: { f: F.dot, size: 0.3, life: 0.25, every: 0.03, a: 0.6 } }); }
  if (q.echo > 0 && !e.dead) g.run_(again(h, e, o));
  if (p.pull && o.heavy && q.pull <= 0) { q.pull = 0.35; let n = 0; for (const f of g.combat.arc(h, { range: 6.5, up: 3 })) { if (f.anchor || f.boss) continue; const d = h.distTo(f); if (d < 1.8) continue; n++; f.knock(h.x - f.x, h.z - f.z, Math.min(10, d * 2)); g.parts.add({ x: f.x, y: f.dy + 0.7, z: f.z, vx: (h.x - f.x) * 3, vz: (h.z - f.z) * 3, life: 0.26, size: 1, size1: 0.2, f: F.streak, along: 1, color: 0xff8aa0, add: 1 }); } if (n) { g.combat.ring(h.x, h.dy, h.z, 5, 0x8fe07a, 0.3); g.sfx('splat', h, 0.6); } }
}
// Flung away: whoever is stopped by a wall or a tree sees stars.
function* rammed(h, e) { const g = h.g; for (let t = 0; t < 0.5 && !e.dead && !e.gone; t += g.dt) { if (t > 0.04 && e.hitWall) { e.status?.('stun', 1.6); g.sfx('thud', e); g.combat.dust(e.x, e.dy + 0.5, e.z, 8, 1.3); g.combat.hit(h, e, { m: 0.5, kb: 0, sub: 1, multi: 1, heavy: 1 }); if (h.mine) g.e.addShake(0.3); return; } yield; } }
// Silk round the feet and round the body.
function* bound(h, e) { const g = h.g, o = R() * TAU, w = Math.max(1.3, e.r * 2), T = 2; g.sfx('rustle', e, 0.8); for (let t = 0; t < T && !e.dead && !e.gone; t += g.dt) { const k = clamp(t * 8) * clamp((T - t) * 4); g.decals.put(D.web, e.x, e.gy, e.z, o, w, w, o / TAU, 0xeef2f5, 0.95 * k); for (let i = 0; i < 5; i++) g.parts.put(e.x + Math.sin(i * 2.1 + o) * 0.12, e.dy + e.h * (0.18 + i * 0.16), e.z + e.r * 0.7, e.r * 3.1, F.streak, 0xf4f6f8, 0.85 * k, Math.sin(i * 2.7 + o) * 0.42); yield; } }
// Eight arrows out of the sky, all around the one that was hit.
function* volley(h, x, z) { const g = h.g; g.sfx('arrows', { x, z }, h.mine ? 0.7 : 0.25); g.decals.add({ k: D.ring, x, y: g.level.height(x, z), z, sx: 2.9, sy: 2.9, life: 0.9, color: 0xffd28a, a: 0.7 }); for (let i = 0; i < 8; i++) { const a = R() * TAU, r = i ? 0.5 + R() * 1.9 : 0; g.run_(arrow(h, x + Math.cos(a) * r, z + Math.sin(a) * r)); yield 0.06; } }
function* arrow(h, x, z) {
  const g = h.g, y = g.level.height(x, z), m = g.mesh('g_sk_arrow'); m.scale.setScalar(1.7); m.rotation.order = 'YXZ'; m.rotation.set(Math.PI / 2 - 0.12, R() * TAU, 0);
  try { for (let t = 0; t < 0.24; t += g.dt) { m.position.set(x, y + 0.7 + (1 - t / 0.24) * 10, z); g.parts.put(x, m.position.y + 1.3, z, 1.5, F.streak, 0xffe2a8, 0.7, Math.PI / 2, 1, 2.4); yield; } m.position.set(x, y + 0.7, z); g.combat.dust(x, y, z, 2, 0.7); for (const e of g.combat.arc({ team: 'hero', x, z, y: y + 0.5, yaw: 0 }, { range: 1.25, up: 3, through: 1 })) g.combat.hit(h, e, { m: 0.4, over: 1, kb: 1, kx: e.x - x || 0.01, kz: e.z - z || 0.01, sub: 1, multi: 1, sfx: 'cut' }); yield 0.55; } finally { g.unmesh(m); }
}
// Lightning from one point to another: a bright core with a soft glow, and a few side branches.
export function zap(g, ax, ay, az, bx, by, bz, col = 0xffeec0, w = 1) {
  const n = Math.max(3, Math.round(Math.hypot(bx - ax, by - ay, bz - az) / 1.1)), seg = (px, py, pz, x, y, z, k) => { const dx = x - px, dy = (y - py - z + pz) * 0.707, l = Math.hypot(dx, dy) || 0.1; for (const [s, c, a] of [[1.9 * w * k, col, 0.42], [0.85 * w * k, 0xffffff, 1]]) g.parts.add({ x: (x + px) / 2, y: (y + py) / 2, z: (z + pz) / 2, life: 0.15 + R() * 0.12, size: s, size1: s * 0.3, f: F.streak, rot: Math.atan2(dy, dx), stretch: Math.max(1, (l / s) * 1.3), color: c, add: 1, a, fadeIn: 0.01 }); };
  let px = ax, py = ay, pz = az; for (let i = 1; i <= n; i++) { const k = i / n, j = i < n ? 0.55 * w : 0, x = ax + (bx - ax) * k + (R() - 0.5) * 2 * j, y = ay + (by - ay) * k + (R() - 0.5) * j, z = az + (bz - az) * k; seg(px, py, pz, x, y, z, 1); if (i > 1 && i < n && R() < 0.35) seg(x, y, z, x + (R() < 0.5 ? -1 : 1) * (0.6 + R() * 0.7) * w, y - 0.7 * w, z, 0.6); px = x; py = y; pz = z; }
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
  if (p.shade && h.pw.shade <= 0) { h.pw.shade = 4; g.run_(beast(h, 'inkstag', x, z, aimed(h, 14), { speed: 21, life: 0.72, r: 1.15, m: 1.6, kb: 9, heavy: 1, scale: 0.92, hue: [0.05, 0.035, 0.11, 0.96], tr: { f: F.puff2, size: 1.2, size1: 0.3, life: 0.4, color: 0x3a2f5a, a: 0.55, every: 0.025 } })); g.sfx('dash', h, h.mine ? 0.7 : 0.25); }
  if (p.ember) { const n = Math.max(2, Math.round(Math.hypot(h.x - x, h.z - z) / 1.1)); for (let i = 0; i <= n; i++) g.run_(patch(h, x + ((h.x - x) * i) / n, z + ((h.z - z) * i) / n, i * 0.02)); g.sfx('fire', h, h.mine ? 0.5 : 0.2); }
}
// The way to the nearest foe, or straight on.
function aimed(h, L, k = 0) { const l = h.g.combat.arc({ team: 'hero', x: h.x, z: h.z, y: h.gy + 0.5, yaw: 0 }, { range: L, up: 3, through: 1 }).filter((e) => !e.d?.game && !e.prop).sort((a, b) => h.distTo(a) - h.distTo(b)), e = l[k] || l[0]; return e ? Math.atan2(e.x - h.x, e.z - h.z) : h.yaw; }
// A beast made of ink or snow runs out and through whatever it meets.
function* beast(h, look, x, z, yaw, { hue, scale, act = 'dash', v = 7, ...o }) {
  const g = h.g, s = g.combat.shoot(h, { x, z, y: g.level.height(x, z) + 0.02, yaw, pierce: 9, model: look, creature: 1, scale, ghost: 1, sub: 1, multi: 1, ...o }), u = s.mesh.mat.uniforms; if (hue) u.uHue.value.set(...hue); s.mesh.act = act; s.mesh.play('move', 0.5); while (!s.gone) { u.uDissolve.value = clamp((s.t / s.life - 0.75) * 4); s.mesh.feel(v, 0, 0, true); yield; }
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
  const g = h.g, p = pow(h), q = h.pw; if (p.tide) g.run_(surge(h, x, y, z)); if (p.stone) { q.shell = g.stats(h.id).hp * 0.2; q.shellT = 5; g.sfx('plateUp', h, h.mine ? 0.8 : 0.3); g.combat.dust(h.x, h.dy, h.z, 8, 1.2); } if (!p.boom && !p.press) return;
  if (p.boom) { g.combat.ring(x, y, z, 5.4, 0xffd27a, 0.5); g.light(x, y + 1.5, z, 9, 0xffa04a, 0.3); } for (const e of g.combat.arc({ team: 'hero', x, z, y, yaw: 0 }, { range: p.boom ? 5.4 : 3.6, up: 3, through: 1 })) { if (p.boom) g.combat.hit(h, e, { m: 1.4, kb: 9, kx: e.x - x || 0.01, kz: e.z - z || 0.01, heavy: 1, sub: 1, multi: 1 }); if (p.press && !e.dead && g.S.time > (e.pressT || 0)) { e.pressT = g.S.time + 4; e.status?.('stun', 1.5); } }
}
// A wave that runs outwards over the ground.
function* surge(h, x, y, z) {
  const g = h.g, met = new Set(), L = 8.5; g.sfx('splash', h, h.mine ? 0.8 : 0.3); for (let r = 1; r < L; r += 15 * g.dt) {
    const k = clamp((L - r) / 3); const N = Math.min(40, Math.ceil(r * 5)); for (let i = 0; i < N; i++) { const a = (i / N) * TAU + r * 0.2, c = Math.cos(a), s = Math.sin(a), u = 0.25 * Math.sin(i * 2.4 + r * 2); g.parts.put(x + c * (r - 0.45), y + 0.2, z + s * (r - 0.45), 1.25 * k + 0.2, F.puff2, 0x3f9cc0, 0.7 * k, a); g.parts.put(x + c * (r + u * 0.4), y + 0.42 + u, z + s * (r + u * 0.4), 0.72 * k + 0.15, F.puff, i & 1 ? 0xd4f1f7 : 0x9adbe8, 0.9 * k, a * 2); } for (let i = 0; i < 4; i++) { const a = R() * TAU, c = Math.cos(a), s = Math.sin(a); g.parts.add({ x: x + c * r, y: y + 0.35, z: z + s * r, vx: c * 8, vz: s * 8, vy: 1.8 + R() * 2.6, grav: 13, floor: y, life: 0.42, size: 0.32, size1: 0.12, f: F.drop, color: [0x3a94b8, 0xdaf6fa, 0x63bcd6][i % 3], a: 0.85 * k, vr: 3 }); }
    for (const e of g.combat.arc({ team: 'hero', x, z, y, yaw: 0 }, { range: r + 0.4, up: 3, through: 1 })) if (!met.has(e)) { met.add(e); g.combat.hit(h, e, { m: 0.9, over: 1, kb: 11, kx: e.x - x || 0.01, kz: e.z - z || 0.01, sub: 1, multi: 1 }); } yield;
  }
}
export function powerCast(h) {
  const g = h.g, p = pow(h), q = h.pw; if (p.quote) q.echo = 4; if (p.pack && q.pack <= 0) { q.pack = 0.8; g.sfx('growl', h, h.mine ? 0.7 : 0.2); for (const s of [-1, 1]) { const a = h.yaw + s * 1.5, x = h.x + Math.sin(a) * 1.4, z = h.z + Math.cos(a) * 1.4; g.combat.dust(x, h.gy, z, 5, 1, 0xeaf6fc); g.run_(beast(h, 'wolfIce', x, z, aimed(h, 13, s > 0 ? 1 : 0), { speed: 15, life: 0.95, r: 0.9, m: 1.1, kb: 5, homing: 4.5, scale: 1.05, hue: [0.62, 0.78, 0.9, 0.55], status: { slow: 2 }, tr: { f: F.snow, size: 0.5, size1: 0.1, life: 0.5, color: 0xeefaff, a: 0.8, every: 0.03 } })); } }
}
// Once more in the air, off a flash of lightning.
export function powerSky(h) {
  const g = h.g; if (h.sky || !pow(h).sky) return false; h.sky = true; const { x, z } = h, y = h.gy; g.sfx('zap', h, h.mine ? 0.8 : 0.3); g.light(x, y + 1.5, z, 8, 0x8a90b0, 0.18); zap(g, x, h.y - 0.1, z, x + (R() - 0.5), y, z + 0.1, 0xbfdcff, 0.9); g.combat.ring(x, h.y, z, 1.5, 0xcfe6ff, 0.24); g.combat.ring(x, y, z, 3, 0xcfe6ff, 0.34); g.combat.crack(x, y, z, 1.5, 0x1a1626, 1.8); if (h.mine) g.e.addShake(0.25);
  for (const e of g.combat.arc({ team: 'hero', x, z, y: y + 0.5, yaw: 0 }, { range: 3, up: 3.5, through: 1 })) g.combat.hit(h, e, { m: 1.5, kb: 6, kx: e.x - x || 0.01, kz: e.z - z || 0.01, heavy: 1, sub: 1, multi: 1 }); return true;
}

/* ---------- being hit ---------- */
// What is left of a blow after the gear has dealt with it.
export function powerGuard(h, d) {
  const g = h.g, p = pow(h), q = h.pw; if (p.crate && q.still > 1) d *= 0.5; if (p.black && h.landT < 0.4) d *= 0.5; if (q.barkT > 0) d *= 0.7;
  if (q.shell > 0) { const a = Math.min(q.shell, d); q.shell -= a; d -= a; g.combat.spark(h.x, h.y + 1, h.z, 0xc8bcb4, 6); if (q.shell <= 0) crumble(h); else g.sfx('clank', h, h.mine ? 0.7 : 0.3); } return Math.round(d);
}
export function powerHurt(h) {
  const g = h.g, q = h.pw, p = pow(h), s = g.S.heroes[h.id]; if (p.bark && q.bark <= 0 && s.hp > 0 && s.hp < g.stats(h.id).hp * 0.35) { q.bark = 40; q.barkT = 5; q.barkH = 0; g.sfx('timber', h, h.mine ? 0.6 : 0.2); g.combat.ring(h.x, h.gy, h.z, 2.4, 0x9ac46a, 0.5); g.combat.dust(h.x, h.dy, h.z, 6, 1, 0x8a6a48); } if (!p.quake || q.quake > 0) return; q.quake = 8; g.combat.shock(h.x, h.dy, h.z, 3.4, 0xe0c090); g.sfx('slam', h, h.mine ? 0.9 : 0.3); if (h.mine) g.e.addShake(0.5); for (let i = 0; i < 6; i++) { const a = (i / 6) * TAU; g.spike?.('rock_b', h.x + Math.cos(a) * 2.1, h.z + Math.sin(a) * 2.1, 0.42, 0.7); } for (const e of g.combat.arc(h, { range: 3.6, up: 3 })) { g.combat.hit(h, e, { m: 1.6, kb: 7, heavy: 1, sub: 1, multi: 1 }); if (!e.dead) { e.toss?.(5); e.status?.('stun', 0.8); } }
}
// The blow took only the old skin: it lies there and burns to ash, and pushes back whoever stood too near.
export function powerMolt(h) {
  const g = h.g, { x, z, gy: y } = h; g.sfx('crumble', h); g.sfx('fire', h, 0.8); g.combat.ring(x, y, z, 4.5, 0xff9a4a, 0.5); g.e.addShake(0.5); g.parts.burst(34, { x, z, life: 1, size: 0.34, size1: 0.12, grav: 5, drag: 1.6 }, (q) => { const a = R() * TAU, v = 2 + R() * 6; q.y = y + 0.3 + R() * 1.9; q.vx = Math.cos(a) * v; q.vz = Math.sin(a) * v; q.vy = 1 + R() * 3; q.vr = (R() - 0.5) * 9; q.f = R() < 0.6 ? F.shard : F.flame; q.color = [0xa8442a, 0x4a3530, 0xff8a34, 0xd86a34][(R() * 4) | 0]; });
  for (const e of g.combat.arc({ team: 'hero', x, z, y: y + 0.5, yaw: 0 }, { range: 4.5, up: 3, through: 1 })) { e.status?.('burn', 2); g.combat.hit(h, e, { m: 0.8, kb: 12, kx: e.x - x || 0.01, kz: e.z - z || 0.01, heavy: 1, sub: 1, multi: 1, elem: 'fire' }); }
}
