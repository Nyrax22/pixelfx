// The avalanche: a tumbling wall of snow boulders and powder that never stops.
import * as THREE from "three";
import { centerX, baseY, groundRel } from "./track.js";
import { part } from "./models.js";
import { fxRand } from "./rng.js";

export class Avalanche {
  constructor(scene, puffs) {
    this.scene = scene;
    this.puffs = puffs;
    this.count = 90;
    const g = part(new THREE.IcosahedronGeometry(1, 1), "#ffffff", { jitterVerts: 0.35, jitter: 0.12 });
    // tint the underside blue
    const c = g.attributes.color, p = g.attributes.position;
    for (let i = 0; i < c.count; i++) {
      const k = 0.78 + 0.22 * Math.max(0, Math.min(1, (p.getY(i) + 1) / 2));
      c.setXYZ(i, c.getX(i) * k * 0.96, c.getY(i) * k * 0.98, c.getZ(i) * k);
    }
    this.mesh = new THREE.InstancedMesh(g, new THREE.MeshLambertMaterial({ vertexColors: true, emissive: 0x3a4a60 }), this.count);
    this.mesh.castShadow = true;
    this.mesh.frustumCulled = false;
    scene.add(this.mesh);
    this.items = [];
    for (let i = 0; i < this.count; i++) {
      const back = Math.pow(fxRand(), 0.8) * 34;
      this.items.push({
        x: (fxRand() * 2 - 1) * 44,
        back,
        r: 1.2 + fxRand() * 2.2 + back * 0.14,
        rot: fxRand() * 6, spinK: 0.6 + fxRand() * 0.8,
        ph: fxRand() * 6, ax: new THREE.Vector3(1, (fxRand() - 0.5) * 0.6, (fxRand() - 0.5) * 0.6).normalize(),
      });
    }
    this.front = -100;
    this.emitAcc = 0;
    this.time = 0;
    this._m = new THREE.Matrix4(); this._q = new THREE.Quaternion(); this._v = new THREE.Vector3(); this._s = new THREE.Vector3();
    this.visible = true;
  }

  setVisible(v) { this.visible = v; this.mesh.visible = v; }

  update(dt, front, speed, near) {
    this.front = front;
    this.time += dt;
    if (!this.visible) return;
    const m = this._m, q = this._q, v = this._v, s = this._s;
    for (let i = 0; i < this.count; i++) {
      const it = this.items[i];
      it.rot += dt * speed / it.r * 0.9 * it.spinK;
      const ss = front - it.back + Math.sin(this.time * 1.7 + it.ph) * 1.2;
      const x = it.x + Math.sin(this.time * 0.8 + it.ph) * 0.8;
      const up = it.r * 0.75 + it.back * 0.32 + Math.abs(Math.sin(this.time * 3 + it.ph)) * 0.5;
      v.set(centerX(ss) + x, baseY(ss) + groundRel(ss, Math.max(-14, Math.min(14, x))) + up, -ss);
      q.setFromAxisAngle(it.ax, -it.rot);
      s.setScalar(it.r);
      m.compose(v, q, s);
      this.mesh.setMatrixAt(i, m);
    }
    this.mesh.instanceMatrix.needsUpdate = true;

    // powder: billows rolling off the front and spray thrown ahead
    if (near < 120) {
      this.emitAcc += dt * 46;
      while (this.emitAcc > 1) {
        this.emitAcc -= 1;
        const x = (fxRand() * 2 - 1) * 30;
        const back = fxRand() * 8;
        const ss = front - back;
        const y = baseY(ss) + groundRel(ss, Math.max(-14, Math.min(14, x))) + 1 + fxRand() * 9;
        this.puffs.emit({
          x: centerX(ss) + x, y, z: -ss,
          vx: (fxRand() - 0.5) * 3, vy: 2 + fxRand() * 5, vz: -(speed + 2 + fxRand() * 6),
          life: 1.2 + fxRand() * 1.0, size: 4 + fxRand() * 4, size1: 9 + fxRand() * 8,
          color: fxRand() < 0.5 ? 0xffffff : 0xe4eefa, alpha: 0.85, drag: 0.6,
        });
      }
      // high spray drifts over the camera when it's close
      if (fxRand() < dt * 18) {
        const ss = front + 2;
        const x = (fxRand() * 2 - 1) * 14;
        this.puffs.emit({
          x: centerX(ss) + x, y: baseY(ss) + 8 + fxRand() * 6, z: -ss,
          vx: 0, vy: -1, vz: -(speed + 9 + fxRand() * 5),
          life: 1.6, size: 2.5, size1: 6, color: 0xffffff, alpha: 0.55, drag: 0.4,
        });
      }
    }
  }
}
