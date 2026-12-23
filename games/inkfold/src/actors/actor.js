// Anything that stands in the world and can be hurt or talked to.
import * as THREE from 'three';
import { foldAt, rippleAt, U } from '../gfx/uniforms.js';
import { D } from '../gfx/fx.js';
import { clamp, damp, wrapA } from '../core/math.js';

export class Actor {
  constructor(g, model, o = {}) {
    this.g = g; this.m = model; this.x = o.x || 0; this.z = o.z || 0; this.gy = 0; this.lv = 0; this.air = 0; this.vair = 0; this.dip = 0; this.grav = 26; this.fall = 26; this.yaw = o.yaw || 0; this.yawTo = this.yaw; this.r = o.r ?? 0.5; this.s = o.s ?? 1; this.fly = false; this.kx = 0; this.kz = 0; this.vx = 0; this.vz = 0; this.px = 0; this.pz = 0; this.pt = 0; this.flashT = 0; this.flashC = [1, 1, 1]; this.dead = false; this.visible = true; this.t = 0; this.turn = 14; this.lean = 0; this.shA = 1; this.sq = 0; this.maxFall = 40; this.up_ = false; this.wade = 0; this.wet = false;
    if (model) { g.e.scene.add(model); g.level?.ground(this); this.air = 0; this.sync(0); }
  }
  get y() { return this.gy + this.air; }
  get h() { return (this.height ?? 2) * this.s; }
  // Height as drawn: steps are taken smoothly.
  get dy() { return this.gy + this.air + this.dip; }
  face(x, z) { this.yawTo = Math.atan2(x - this.x, z - this.z); }
  distTo(o) { return Math.hypot(o.x - this.x, o.z - this.z); }
  // A shove that lasts `t` seconds: dodge rolls, lunges, dashes.
  push(vx, vz, t) { this.px = vx; this.pz = vz; this.pt = t; }
  knock(dx, dz, f) { const l = Math.hypot(dx, dz) || 1; this.kx += (dx / l) * f; this.kz += (dz / l) * f; }
  physics(dt) {
    let vx = this.vx, vz = this.vz; if (this.pt > 0) { vx += this.px; vz += this.pz; this.pt -= dt; } const k = Math.exp(-9 * dt); vx += this.kx; vz += this.kz; this.kx *= k; this.kz *= k; this.hitWall = false; if (vx || vz) this.hitWall = this.g.level.move(this, vx * dt, vz * dt, this.fly); else if (!this.anchor) this.hitWall = this.g.level.move(this, 0, 0, this.fly);
    if (!this.fly) { if (this.air > 0 || this.vair > 0) { this.up_ = true; this.vair -= (this.vair > 0 ? this.grav : this.fall) * dt; if (this.vair < -this.maxFall) this.vair = -this.maxFall; this.air += this.vair * dt; if (this.air <= 0) { const v = -this.vair; this.air = this.vair = 0; this.up_ = false; this.onLand?.(v); } } else if (this.up_) { const v = Math.max(0, -this.vair); this.vair = 0; this.up_ = false; this.onLand?.(v); } }
    this.yaw = this.yaw + wrapA(this.yawTo - this.yaw) * (1 - Math.exp(-this.turn * dt));
  }
  flash(c = [1, 1, 1], t = 0.09) { this.flashT = t; this.flashC = c; }
  sync(dt) {
    const m = this.m; if (!m) return; const f = foldAt(this.x, this.z), g = this.g; this.t += dt; m.visible = this.visible; this.dip = Math.abs(this.dip) < 0.004 ? 0 : damp(this.dip, 0, 13, dt);
    this.sq = damp(this.sq, 0, 12, dt); const s = this.s, q = this.sq; m.position.set(this.x, this.dy * (1 - f) + rippleAt(this.x, this.z) * 0.8, this.z); m.rotation.set(this.lean, this.yaw, 0); m.scale.set(s * (1 + q * 0.5), s * (1 - q) * (1 - 0.97 * f), s * (1 + q * 0.5));
    if (this.visible) m.tick(dt * (this.animRate ?? 1), 0); const u = m.mat.uniforms; this.flashT = Math.max(0, this.flashT - Math.max(dt, (g.rdt || 0) * 0.8)); u.uFlash.value.set(this.flashC[0], this.flashC[1], this.flashC[2], this.flashT > 0 ? 0.35 + 5 * Math.min(0.08, this.flashT) : 0); m.updateMatrixWorld(true);
  }
  shadow() { if (!this.visible || this.shA <= 0) return; if (this.wet && !this.fly) return; const a = (U.uShadowAmt.value > 0 ? 0.28 : 0.45) * (1 - foldAt(this.x, this.z)), k = clamp(1 - this.air * 0.06, 0.55, 1); this.g.decals.put(D.shadow, this.x, this.gy + Math.min(0, this.dip), this.z, 0, this.r * 1.25 * k + 0.12, this.r * 1.25 * k + 0.1, 0, 0x1c1230, a * this.shA); }
  remove() { if (this.m) { this.g.e.scene.remove(this.m); this.m.dispose?.(); } this.gone = true; }
}
export const tmpV = new THREE.Vector3();
