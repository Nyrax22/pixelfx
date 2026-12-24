// The blow from above: attack while in the air. Every hero comes down in a way of their own, and the higher the jump the harder the landing.
import { TAU, clamp } from '../core/math.js';
import { D, F } from '../gfx/fx.js';
import { WATER_Y } from '../world/map.js';
import { arm } from './traits.js';
import { powerSlam } from './powers.js';

const R = Math.random, TYPES = ['type_g', 'type_n', 'type_m', 'type_d'];
// r reach, m strength, kb shove
export const SLAM = { rian: { r: 3.2, m: 1.7, kb: 13, c: 0x9fe0ff }, sera: { m: 0.5, n: 5 }, mori: { r: 3, m: 1.6, kb: 6, c: 0xe9b0ff }, bram: { r: 4.2, m: 2.1, kb: 6, c: 0xffc27a } };

export function* slam(h) {
  const g = h.g, S = SLAM[h.id]; h.armor = 1; h.glide = false; if (h.id === 'sera') { yield* volley(h, S); return; } if (h.id === 'mori') { yield* press(h, S); return; }
  const t = h.aim(4.4, 4.4), top = h.y, d = t ? clamp(h.distTo(t) - t.r - 0.8, 0, 3.2) : 0.6; h.play('1H_Melee_Attack_Jump_Chop', { speed: 1.7, from: 0.28, fade: 0.05, loop: false }); h.moveMul = 0.25; h.vair = 4; h.push((Math.sin(h.yaw) * d) / 0.28, (Math.cos(h.yaw) * d) / 0.28, 0.28); g.sfx('swingBig', h, h.mine ? 1 : 0.4); yield 0.13; h.vair = -32;
  for (let i = 0; h.air > 0.05 && i < 90; i++) { g.parts.add({ x: h.x + (R() - 0.5) * 0.9, y: h.dy + 1.2 + R(), z: h.z + (R() - 0.5) * 0.5, vy: 9, life: 0.2, size: 1.1, size1: 0.2, f: F.streak, along: 1, color: S.c, add: 1 }); yield; }
  if (h.wet) { h.cancel = true; return; } const k = clamp((top - h.gy - 2.2) / 6); hitAll(h, h.x, h.gy, h.z, S, k); if (h.id === 'rian') { arm(h); g.combat.ring(h.x, h.gy, h.z, S.r * 1.25, 0xbfeaff, 0.5); } h.moveMul = 0; yield 0.13; h.cancel = true; yield 0.16;
}
// k: how high it came from, 0..1
function hitAll(h, x, y, z, S, k = 0) {
  const g = h.g, r = S.r * (1 + k * 0.25), now = g.S.time; g.combat.shock(x, y, z, r, S.c); g.sfx('slam', { x, z }, h.mine ? 1 : 0.35); if (h.mine) { g.e.addShake((0.5 + k * 0.5) * (h.mine ? 1 : 0.3)); g.haptic(22); if (k > 0.35) g.stop(0.05); }
  for (const e of g.combat.arc({ team: 'hero', x, z, y, yaw: 0 }, { range: r, up: 2.8, through: 1 })) { const fresh = now - (e.slamT || -9) > 3.5; if (fresh) e.slamT = now; g.combat.hit(h, e, { m: S.m * (1 + k * 0.9), kb: S.kb, kx: e.x - x || 0.01, kz: e.z - z || 0.01, heavy: 1, slam: 1, status: fresh ? { stun: 0.8 } : undefined }); if (h.id === 'bram') e.toss?.(6); }
  for (const e of g.enemies) if (e.shade && Math.hypot(e.x - x, e.z - z) < r + e.r && e.flush()) g.combat.hit(h, e, { m: S.m * 0.6, kb: 4, heavy: 1, slam: 1, sub: 1 });
  g.breakProps({ x, z, yaw: h.yaw }, r, TAU); powerSlam(h, x, y, z, k); if (h.mine) { g.track('slam'); g.S.st.slams = (g.S.st.slams || 0) + 1; }
}
// The archer hangs in the air for a moment and shoots down.
function* volley(h, S) {
  const g = h.g; h.play('2H_Ranged_Shooting', { speed: 1.9, fade: 0.05, loop: true }); h.moveMul = 0.5; h.grav = h.fall = 3; h.vair = 1.4; const seen = new Set(); for (let i = 0; i < S.n; i++) {
    let b = null, bd = 100; for (const e of g.foes()) { if (e.dead || e.untouchable) continue; const d = (e.x - h.x) ** 2 + (e.z - h.z) ** 2 + (seen.has(e) ? 30 : 0); if (d < bd) { bd = d; b = e; } } if (b) { seen.add(b); h.target = b; h.yaw = h.yawTo = Math.atan2(b.x - h.x, b.z - h.z); } else h.target = null;
    h.bolt(h.yaw + (b ? 0 : (i - 2) * 0.2), { m: S.m, kb: 3, pierce: 1, slam: 1, down: b ? 0 : 1 }); g.sfx('shoot', h, h.mine ? 0.8 : 0.3); if (h.mine) g.e.addKick(0, 0.05, 1); yield 0.075; } h.grav = 30; h.fall = 40; if (h.mine) { g.track('slam'); g.S.st.slams = (g.S.st.slams || 0) + 1; } powerSlam(h, h.x, h.gy, h.z, 0); h.cancel = true; yield 0.12;
}
// The mage calls down a block of type and floats after it.
function* press(h, S) {
  const g = h.g, t = h.aim(8, 4.4), x = t ? t.x : h.x + Math.sin(h.yaw) * 2.6, z = t ? t.z : h.z + Math.cos(h.yaw) * 2.6; h.play('Spellcast_Raise', { speed: 2.2, from: 0.1, fade: 0.05, loop: false }); h.moveMul = 0.6; h.grav = h.fall = 9; h.vair = Math.max(0, h.vair); g.sfx('magic', h, h.mine ? 1 : 0.4); g.run_(block(h, S, x, z)); yield 0.34; h.cancel = true; yield 0.1;
}
function* block(h, S, x, z) {
  const g = h.g, y = g.level.height(x, z), m = g.mesh(TYPES[(R() * 4) | 0]), r = (R() - 0.5) * 0.8; m.scale.setScalar(1.7); g.decals.add({ k: D.circle, x, y, z, sx: S.r, sy: S.r, life: 0.34, color: 0xe08aff, a: 0.55 }); let q = 0; while (q < 0.32) { q += g.dt; const u = Math.min(1, q / 0.32); m.position.set(x, y + (1 - u * u) * 11, z); m.rotation.set((1 - u) * 1.4, r, (1 - u) * 0.8); yield; } if (y <= WATER_Y + 0.1) g.combat.ink(x, y, z, 16, 0xa8ecf0, 1.3); hitAll(h, x, y, z, S); yield 0.45; for (q = 0; q < 0.3; q += g.dt) { m.position.y -= g.dt * 8; yield; } g.unmesh(m);
}
