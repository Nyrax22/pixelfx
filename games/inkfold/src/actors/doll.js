// A paper cut-out of the hero, left standing where the page was folded. Foes that cannot read a flat page fall for it.
import { Actor } from './actor.js';
import { CharModel } from '../gfx/models.js';
import { F, D } from '../gfx/fx.js';
import { TAU, damp } from '../core/math.js';

const R = Math.random;
export class Doll extends Actor {
  constructor(g) { super(g, null, { r: 0.45 }); this.kept = {}; this.state = 'free'; this.team = 'doll'; this.up = false; this.visible = false; }
  // show: is there anyone about to fool? Otherwise only the place is remembered.
  stand(h, show) {
    Object.assign(this, { x: h.x, z: h.z, gy: h.gy, air: 0, vx: 0, vz: 0, yaw: 0, yawTo: 0, t: 0, life: 4.2, wob: 0, hits: 0, hitAt: 0, who: h, height: h.height, up: show }); if (this.m) this.m.visible = false; if (!show) return; let m = this.kept[h.id];
    if (!m) { m = this.kept[h.id] = new CharModel(h.def.char); this.g.e.scene.add(m); m.mat.uniforms.uTint.value.setRGB(1.22, 1.17, 1.06); } this.m = m; this.id = h.id; this.def = h.def; h.wear.call(this); m.anim.play('Idle', { fade: 0 }); m.tick(0.01, 0); this.visible = true;
  }
  update(dt) {
    if (!this.up) return; const g = this.g; this.t += dt; this.wob = damp(this.wob, 0, 5, dt); if ((this.life -= dt) <= 0) { this.tear(); return; } if (g.S.time < this.hitAt) return;
    for (const e of g.enemies) if (!e.dead && !e.asleep && (e.cur === 'attack' || e.cur === 'sweep') && !e.sees && e.distTo(this) < 3 + e.r) { this.hitAt = g.S.time + 0.35; this.wob = 1; g.sfx('hit', this, 0.5); this.scraps(6); if (++this.hits >= 3) this.tear(); break; }
  }
  scraps(n) { this.g.parts.burst(n, { life: 0.9, size: 0.3, drag: 2, grav: 4 }, (q) => { const a = R() * TAU; q.x = this.x + (R() - 0.5) * 0.8; q.z = this.z; q.y = this.dy + R() * 2; q.vx = Math.cos(a) * 4; q.vz = Math.sin(a) * 4; q.vy = 1 + R() * 3; q.vr = 9; q.f = R() < 0.5 ? F.scrap : F.page; q.color = R() < 0.5 ? this.def.color : 0xfff6dc; }); }
  tear() {
    if (!this.up) return; const g = this.g, h = g.hero, k = g.stats(h.id).doll; this.up = false; this.visible = false; if (this.m) this.m.visible = false; this.scraps(18); g.sfx('cut', this, 0.7); if (!k) return;
    g.sfx('boom', this); g.combat.ring(this.x, this.dy, this.z, 3.6, 0xffb060, 0.45); g.e.addShake(0.4); const was = g.hid; g.hid = false; for (const e of g.combat.arc(h, { x: this.x, z: this.z, y: this.y, range: 3.6, up: 4, through: 1 })) g.combat.hit(h, e, { m: k, kb: 9, heavy: 1, multi: 1, kx: e.x - this.x, kz: e.z - this.z }); g.hid = was;
  }
  sync(dt) { if (!this.up) return; super.sync(0); void dt; const m = this.m; m.scale.z *= 0.07; m.mat.uniforms.uFlash.value.set(1, 0.97, 0.88, 0.36 + 0.3 * this.wob); m.rotation.z = Math.sin(this.t * 7) * 0.035 + Math.sin(this.t * 34) * 0.22 * this.wob; m.updateMatrixWorld(true); }
  shadow() { if (!this.up) return; const g = this.g; g.decals.put(D.shadow, this.x, this.gy, this.z, 0, 0.95, 0.5, 0, 0x1c1230, 0.45); g.decals.put(D.circle, this.x, this.gy, this.z, 0, 0.72, 0.36, 0, 0xfff6dc, 0.95); }
  remove() { for (const k in this.kept) { this.g.e.scene.remove(this.kept[k]); this.kept[k].dispose(); } this.kept = {}; this.m = null; this.up = false; this.gone = true; }
}
