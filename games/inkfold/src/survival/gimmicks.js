// Playthings of the island. Each one answers to a single, simple action: step on it, hit it, push it.
import { Thing, addKinds } from '../world/things.js';
import { D, F } from '../gfx/fx.js';
import { TAU, clamp } from '../core/math.js';

const R = Math.random;
// A fat mushroom with a springy stalk: whoever steps on it is thrown into the air.
class Bounce extends Thing {
  constructor(g, o) { super(g, o); this.v ||= 17; this.R = o.R || 1.15; this.m = this.add('bouncer', { s: o.s || 1 }); this.q = 0; this.qv = 0; this.hot = new Map(); this.lum = [0.7, 0.45, 0.25, 5]; }
  throws(a) { const g = this.g; a.vair = this.v; a.air = Math.max(a.air, 0.05); a.leapt = true; a.glide = false; this.qv = -9; this.hot.set(a, 0.5); g.sfx('boing', this, a === g.hero ? 1 : 0.4); g.combat.ring(this.x, this.y + 0.1, this.z, 2.2, 0xffe08a, 0.35); g.combat.dust(this.x, this.y, this.z, 6, 1); for (let i = 0; i < 9; i++) { const q = (i / 9) * TAU; g.parts.add({ x: this.x + Math.cos(q) * 0.6, y: this.y + 1, z: this.z + Math.sin(q) * 0.6, vx: Math.cos(q) * 2.4, vz: Math.sin(q) * 2.4, vy: 4 + R() * 3, grav: 9, life: 0.7, size: 0.34, size1: 0.1, f: F.star, color: i & 1 ? 0xffe08a : 0xfffaf0, add: 0.6, vr: 5 }); } if (a === g.hero) { g.track('bounce'); g.haptic?.(20); } }
  on(a) { return !(this.hot.get(a) > 0) && a.vair <= 0 && a.air < 0.7 && Math.abs(a.gy - this.y) < 0.6 && Math.hypot(a.x - this.x, a.z - this.z) < this.R; }
  update(dt) {
    super.update(dt); const g = this.g; this.qv += (-this.q * 190 - this.qv * 7) * dt; this.q = clamp(this.q + this.qv * dt, -0.6, 0.6); for (const [a, v] of this.hot) { if (v <= dt) this.hot.delete(a); else this.hot.set(a, v - dt); }
    // Companions only bounce while they are on their way, so that nobody hops there for ever.
    for (const a of g.friends()) if (this.on(a) && (a === g.hero || Math.hypot(a.vx, a.vz) > 1)) { if (a.act && a.state !== 'dodge' && a !== g.hero) continue; this.throws(a); }
    // A foe that blunders onto it lands hard.
    for (const e of g.enemies) if (!e.dead && !e.boss && !e.fly && e.r < 1 && this.on(e)) { this.throws(e); this.hot.set(e, 5); }
    if (R() < dt * 2.2) g.parts.add({ x: this.x + (R() - 0.5) * 1.4, y: this.y + 1.1, z: this.z + (R() - 0.5) * 0.9, vy: 1.7, life: 0.9, size: 0.26, size1: 0.06, f: F.spark6, color: 0xffe9a8, add: 1, vr: 2 });
  }
  draw() { this.place(); const k = 1 + this.q + Math.sin(this.t * 2.6) * 0.03, w = 1 - this.q * 0.45; this.m.scale.y *= k; this.m.scale.x *= w; this.m.scale.z *= w; this.g.decals.put(D.shadow, this.x, this.y, this.z, 0, 1.1, 0.8, 0, 0x1c1230, 0.45); }
}
addKinds({ bounce: Bounce });
