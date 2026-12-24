// What the beasts do that nothing else does: charges, swoops, paws, stings, a thief's hands, walls climbed, and wild game that runs.
import { D, F } from '../gfx/fx.js';
import { NODES } from '../survival/data.js';
import { TAU, clamp, damp, dampA, lerp, wrapA } from '../core/math.js';

const R = Math.random;

/* ---------- ways to attack ---------- e = enemy, a = its numbers, g = game */
export const MOVES = {
  // Straight on until something stops it. Step aside in front of a tree and it knocks itself out; at the water's edge it goes in.
  *charge(e, a, g) {
    e.pose('windup', a.wind); e.call(0.9); const t = e.tele(D.rect, { sx: a.len / 2, sy: e.r + 0.3, life: a.wind }); for (let q = 0; q < a.wind * 0.74; q += g.dt) { e.aimAt(0.1); t.rot = e.yaw; t.x = e.x; t.z = e.z; if (R() < g.dt * 9) g.combat.dust(e.x - Math.sin(e.yaw) * e.r, e.dy, e.z - Math.cos(e.yaw) * e.r, 1, 0.9); yield; }
    e.yawTo = e.yaw; yield a.wind * 0.26; const V = a.sp || 15, T = a.len / V, s = Math.sin(e.yaw), c = Math.cos(e.yaw), met = new Set(); e.pose('attack', T); g.sfx('dash', e, 0.9); e.push(s * V, c * V, T); let foot = 0;
    for (let q = 0; q < T; ) {
      foot -= g.dt; if (foot < 0) { foot = 0.07; g.combat.dust(e.x - s * e.r, e.dy, e.z - c * e.r, 1, 1); g.sfx('stomp', e, 0.34, clamp(1.5 - e.r * 0.5, 0.8, 1.5)); } e.wade = 0.12;
      for (const h of g.combat.arc(e, { range: 0.5 })) if (!met.has(h)) { met.add(h); g.combat.hit(e, h, { m: a.m, kb: 15, kx: s, kz: c, heavy: 1 }); }
      for (const o of g.enemies) if (o !== e && !o.dead && !o.boss && !o.untouchable && !o.fly && !met.has(o) && o.type !== e.type && Math.abs(o.gy - e.gy) < 1.5 && o.distTo(e) < o.r + e.r + 0.15) { met.add(o); o.knock(o.x - e.x + s * 0.6, o.z - e.z + c * 0.6, 9 * (o.kbMul ?? 1)); g.combat.impact(o.x, o.y + 1, o.z, s, c, 0xfff0d0, 1, o); g.sfx('hitBig', o, 0.7); o.lose(e.atk * 1.5); } // whoever stands in the way is bowled over, friend or not
      const ox = e.x, oz = e.z, d = g.dt; yield; q += d; if (e.pt <= 0) break; if (e.hitWall && q > 0.05 && (e.x - ox) * s + (e.z - oz) * c < V * d * 0.42) { yield* crash(e, g, s, c); return; }
    }
    e.pt = 0; e.pose('idle'); e.pose('move'); g.combat.dust(e.x, e.dy, e.z, 6, 1.1); e.push(s * 5, c * 5, 0.18); yield 0.2; e.pose('idle'); yield 0.55;
  },
  // Down, past, and up again.
  *swoop(e, a, g) {
    e.pose('windup', a.wind); e.diving = true; if (!e.d.hush) e.call(0.5); const t = e.tele(D.rect, { sx: a.len / 2, sy: e.r + 0.25, life: a.wind, a: 0.75 }); for (let q = 0; q < a.wind * 0.7; q += g.dt) { e.aimAt(0.12); e.air = damp(e.air, e.alt + 0.5, 6, g.dt); t.rot = e.yaw; t.x = e.x; t.z = e.z; yield; } e.yawTo = e.yaw; yield a.wind * 0.3;
    const V = a.sp || 14, T = a.len / V, s = Math.sin(e.yaw), c = Math.cos(e.yaw), y0 = e.air, met = new Set(); e.pose('attack', T); g.sfx('wing', e, 1, clamp(1.35 - e.r * 0.45, 0.7, 1.3)); e.push(s * V, c * V, T);
    for (let q = 0; q < T; q += g.dt) { const u = q / T; e.air = lerp(y0, 0.55, Math.sin(Math.min(1, u * 1.25) * Math.PI * 0.8) ** 0.8); for (const h of g.combat.arc(e, { range: 0.35, up: 2.4 })) if (!met.has(h)) { met.add(h); const d = g.combat.hit(e, h, { m: a.m, kb: 5, kx: s, kz: c, status: status(a) }); if (d && a.leech && e.hp < e.maxHp) { e.hp = Math.min(e.maxHp, e.hp + e.maxHp * a.leech); e.barT = 3; g.over.pop('+', e.x, e.y + e.h + 0.2, e.z, { color: 0xff7a8a, size: 20, split: false }); } } if (e.hitWall && q > 0.08) break; yield; }
    e.pt = 0; e.diving = false; e.pose('move'); yield 0.55;
  },
  // One paw, a step, the other paw.
  *swipe(e, a, g) {
    for (let i = 0; i < a.n; i++) {
      const w = i ? a.wind * 0.7 : a.wind, k = i & 1 ? -1 : 1; e.m.act = i & 1 ? 'sweep2' : 'sweep'; e.pose('windup', w); const t = e.tele(D.cone, { sx: a.R + e.r * 0.4, sy: a.arc / 2, life: w }); for (let q = 0; q < w * 0.62; q += g.dt) { e.aimAt(); t.rot = e.yaw; t.x = e.x; t.z = e.z; yield; } yield w * 0.38;
      e.pose('attack', 0.42); e.push(Math.sin(e.yaw) * 7, Math.cos(e.yaw) * 7, 0.12); g.sfx('claw', e, 1, clamp(1.2 - e.r * 0.25, 0.72, 1.15)); g.slashes.add({ x: e.x, y: e.dy + e.h * 0.45, z: e.z, yaw: e.yaw, from: (-a.arc / 2) * k, to: (a.arc / 2) * k, r0: 1, r1: a.R + e.r * 0.4, life: 0.24, color: 0xffe8d0, color2: 0xc05a3a, a: 0.85 }); yield 0.08; e.strike({ range: a.R + e.r * 0.4, arc: a.arc, m: a.m, kb: 9 }); yield i === a.n - 1 ? 0.75 : 0.2;
    }
  },
  // The tail comes down on the spot where somebody stood.
  *sting(e, a, g) {
    e.pose('windup', a.wind); e.aimAt(); const t = e.tele(D.circle, { sx: a.R, sy: a.R, life: a.wind + 0.08 }); let x = e.x, z = e.z; for (let q = 0; q < a.wind * 0.58; q += g.dt) { const h = e.tgt, d = Math.min(e.distTo(h), a.max + 0.3); e.aimAt(); x = e.x + Math.sin(e.yawTo) * d; z = e.z + Math.cos(e.yawTo) * d; t.x = x; t.z = z; t.y = g.level.height(x, z); yield; } yield a.wind * 0.42;
    e.pose('attack', 0.45); g.sfx('swing', e, 0.8); yield 0.08; g.sfx('spike', { x, z }, 0.7); g.combat.dust(x, g.level.height(x, z), z, 4, 0.8); g.combat.ink(x, g.level.height(x, z) + 0.2, z, 5, a.poison ? 0x8ab04a : 0x6a5a4a, 0.7); e.strike({ x, z, range: a.R, m: a.m, kb: 5, poison: a.poison }); yield 0.6;
  },
};
export const status = (a) => (a.slow || a.poison ? { ...(a.slow && { slow: a.slow }), ...(a.poison && { poison: a.poison }) } : undefined);

// It ran into something. Trees lose wood, walls lose more, and the head aches.
export function* crash(e, g, s, c) {
  const I = g.isle, C = e.hitC, b = C?.build || (e.hitB && I?.brick?.(e.hitB)), x = e.x + s * e.r, z = e.z + c * e.r, near = g.hero.distTo(e) < 16; e.pt = 0; e.kx -= s * 5; e.kz -= c * 5; e.sq = 0.24; g.sfx('slam', e, 0.8); g.sfx('thud', e); g.combat.dust(x, e.dy, z, 10, 1.3); g.combat.spark(x, e.dy + 0.9, z, 0xfff0d0, 7); if (near) g.e.addShake(0.5);
  if (b?.hurt) b.hurt(e.atk * 2.6, e); else if (I && C) for (const n of g.level.nodesNear(C.x ?? x, C.z ?? z, 1)) if (n.col === C) { const N = NODES[n.name]; g.level.shake(n, 2); if (N?.kind === 'tree') { for (let i = 0; i < 8; i++) I.leaf(n); I.pop('wood', 2, x, n.y, z); } else if (N && N.kind !== 'bush') I.pop('stone', 2, x, n.y, z); break; }
  g.over.pop(g.t(['쿵!', 'THUD!']), e.x, e.y + e.h + 0.3, e.z, { color: 0xffe2a8, size: 24, split: false }); g.track('crash'); yield* dizzy(e, b ? 1 : 2.4);
}
// Sees stars: every blow lands. The gauge above the head runs on while this lasts.
export function* dizzy(e, v) { e.st.stun = Math.max(e.st.stun || 0, v); e.pose('stun', v); for (let t = 0; t < v && e.st.stun > 0; t += e.g.dt) yield; e.st.stun = 0; e.pose('idle'); yield 0.2; }

/* ---------- up one side of a wall and down the other ---------- */
// Where a climber would come down, or null. top: the highest it has to go.
export function over(e, dx, dz) {
  const L = e.g.level, V = L.blk, y0 = e.gy; let top = y0; const up = (x, z) => { let t = L.height(x, z); if (V?.some(x, z)) t = Math.max(t, V.topAt(x, z, y0 + 12)); for (const c of L.near(x, z)) { if (c.off || c.own === e || !c.build) continue; if (c.r ? (c.x - x) ** 2 + (c.z - z) ** 2 < c.r * c.r : Math.abs((x - c.x) * c.cs - (z - c.z) * c.sn) < c.hx && Math.abs((x - c.x) * c.sn + (z - c.z) * c.cs) < c.hz) t = Math.max(t, y0 + (c.h ?? 3)); } return t; };
  for (let q = 0.6; q < 6; q += 0.35) { const x = e.x + dx * q, z = e.z + dz * q, t = up(x, z); if (t > y0 + 7.2) return null; top = Math.max(top, t); if (q > 1.2 && t < y0 + 0.4 + Math.max(0, L.map.heightAt(x, z) - y0) && L.dryAt(x, z, 0.5) && !(V?.some(x, z) && V.ceil(x, z, t + 0.5) < 90)) return top > y0 + 0.6 ? { x, z, top } : null; } return null;
}
export function* climb(e, o) {
  const g = e.g, x0 = e.x, z0 = e.z, y0 = e.gy, L = g.level, hold = (x, z, y, lean) => { e.x = x; e.z = z; e.gy = Math.max(0, L.height(x, z)); e.air = Math.max(0, y - e.gy); e.vair = 0; e.up_ = false; e.lean = dampA(e.lean, lean, 12, g.dt); }; e.anchorKeep = e.anchor = true; e.wx = e.wz = 0; e.pose('move'); e.crawl = 5; g.sfx('rustle', e, 0.6);
  try {
    const T1 = (o.top - y0 + 0.3) / 6.5; for (let t = 0; t < T1; t += g.dt) { hold(x0, z0, y0 + (o.top - y0 + 0.3) * (t / T1), -1.35); yield; }
    const d = Math.hypot(o.x - x0, o.z - z0), T2 = d / 6; for (let t = 0; t < T2; t += g.dt) { const u = t / T2; hold(lerp(x0, o.x, u), lerp(z0, o.z, u), o.top + 0.3, 0); yield; }
    const y1 = Math.max(0, L.height(o.x, o.z)), T3 = (o.top + 0.3 - y1) / 9; for (let t = 0; t < T3; t += g.dt) { hold(o.x, o.z, lerp(o.top + 0.3, y1, t / T3), 1.35); yield; }
  } finally { e.anchorKeep = false; e.anchor = false; e.crawl = 0; e.lean = 0; e.vair = 0; e.up_ = e.air > 0.1; }
  yield* e.think();
}

/* ---------- a thief ---------- */
// Slips in, puts a paw in the bag and is off. Whoever catches it gets everything back and more (isle.js pays it out).
export function* prowl(e) {
  const g = e.g, h = e.tgt, I = g.isle, d = e.distTo(h); if (e.sack || !I?.robbed || h !== g.hero) { yield* e.fleeing(); return; } if (d > 1.75 || e.cool > 0) { e.approach(); yield; return; }
  e.wx = e.wz = 0; e.aimAt(); e.m.act = 'bite'; e.pose('windup', 0.25); yield 0.25; e.pose('attack', 0.3); yield 0.08; if (e.distTo(h) < 2.5 && h.inv <= 0 && !(h.state === 'dodge')) { e.sack = I.robbed(e); g.hint?.('thief'); g.sfx('rustle', e); g.sfx('drag', e, 0.7); e.call(1); e.life = 0; } e.cool = 1.1; yield 0.16;
}

/* ---------- wild game ---------- */
// Grazes, listens, runs. A stag that has been struck turns on whoever did it.
export function* graze(e) {
  const g = e.g, d = e.d; let next = R() * 3; e.pose('idle'); while (true) {
    if (e.aggro) return; const h = g.hero, q = e.distTo(h), slow = Math.hypot(h.vx, h.vz) < 3.6, s = d.sight * (slow ? 0.55 : 1) * (g.isle?.sky_ === 'fog' ? 0.7 : 1); if (h.state !== 'dead' && !g.locked && q < s && (q < 3 || g.level.los(e.x, e.z, h.x, h.z, e.gy))) e.spook(h);
    if (e.scare > 0) { yield* bolt(e); next = 0.6 + R(); continue; }
    e.wary = q < s * 1.6 ? 1 : 0; if (e.wary && !g.hinted) { g.hinted = 1; g.hint?.('game'); } next -= g.dt; if (e.wary) { e.wx = e.wz = 0; e.face(h.x, h.z); e.pose('idle'); yield; continue; } // looks up and listens
    if (next < 0) { next = 2 + R() * 4; const far = Math.hypot(e.x - e.home.x, e.z - e.home.z) > 6; if (far || R() < 0.45) { const a = far ? Math.atan2(e.home.x - e.x, e.home.z - e.z) : R() * TAU, k = 0.2; e.wx = Math.sin(a) * k; e.wz = Math.cos(a) * k; e.yawTo = a; e.pose('move'); next *= 0.6; } else { e.wx = e.wz = 0; e.pose(R() < 0.75 ? 'eat' : 'idle', 1); } }
    if (e.hitWall && (e.wx || e.wz)) { e.wx = e.wz = 0; e.pose('eat', 1); } yield;
  }
}
// Away, round whatever stands in the way.
function* bolt(e) {
  const g = e.g, L = g.level; let a = null, turn = 0; e.wary = 0; while (e.scare > 0 && !e.aggro) {
    const f = e.from || g.hero; e.scare -= g.dt; turn -= g.dt; if (a === null || turn < 0 || e.hitWall) { turn = 0.35 + R() * 0.4; const b = Math.atan2(e.x - f.x, e.z - f.z), l = [0, 0.5, -0.5, 1, -1, 1.6, -1.6, 2.3, -2.3], j = (R() - 0.5) * 0.5; a = b; for (const o of l) { const q = b + (o ? o * e.strafe : j); let ok = true; for (const k of [1.6, 3.4]) if (!L.dryAt(e.x + Math.sin(q) * k, e.z + Math.cos(q) * k, 0.5) || Math.abs(L.height(e.x + Math.sin(q) * k, e.z + Math.cos(q) * k) - e.gy) > 0.9) { ok = false; break; } if (ok) { a = q; break; } } }
    e.yawTo = a; e.wx = Math.sin(e.yaw); e.wz = Math.cos(e.yaw); e.pose('move'); if (e.distTo(f) > 17) e.scare = Math.min(e.scare, 0.3); yield;
  }
  e.wx = e.wz = 0; e.home.x = e.x; e.home.z = e.z; e.pose('idle');
}
void clamp; void wrapA; void F;
