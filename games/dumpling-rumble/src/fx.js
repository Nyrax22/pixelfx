// Particles (one instanced mesh), steam sprites, floating text, screen shake.
import * as THREE from 'three';
import { softTexture } from './models.js';

const MAX = 700;
export class Particles {
  constructor(scene) {
    const geo = new THREE.IcosahedronGeometry(1, 0);
    this.mat = new THREE.MeshBasicMaterial({ color: 0xffffff });
    this.mesh = new THREE.InstancedMesh(geo, this.mat, MAX);
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    this.mesh.frustumCulled = false;
    this.mesh.count = 0;
    const col = new THREE.Color();
    for (let i = 0; i < MAX; i++) this.mesh.setColorAt(i, col.set(0xffffff));
    scene.add(this.mesh);
    this.p = [];
    this.m = new THREE.Matrix4(); this.q = new THREE.Quaternion(); this.e = new THREE.Euler(); this.v = new THREE.Vector3(); this.s = new THREE.Vector3();
    this.c = new THREE.Color();
  }
  spawn(x, y, z, o = {}) {
    if (this.p.length >= MAX) this.p.shift();
    const sp = o.speed ?? 3, a = Math.random() * Math.PI * 2, up = o.up ?? 0.5;
    const dir = o.dir;
    let vx, vy, vz;
    if (dir) {
      const spr = o.spread ?? 0.5;
      vx = (dir.x + (Math.random() - 0.5) * spr) * sp; vz = (dir.z + (Math.random() - 0.5) * spr) * sp; vy = (dir.y ?? 0) * sp + Math.random() * up * sp;
    } else {
      const h = Math.random();
      vx = Math.cos(a) * sp * (0.3 + h * 0.7); vz = Math.sin(a) * sp * (0.3 + h * 0.7); vy = (Math.random() * 0.6 + 0.4) * up * sp;
    }
    this.p.push({
      x, y, z, vx, vy, vz, life: o.life ?? 0.6, t: 0, size: o.size ?? 0.12, g: o.gravity ?? 9, drag: o.drag ?? 1.5,
      color: o.color ?? 0xffffff, color2: o.color2, rx: Math.random() * 6, ry: Math.random() * 6, spin: (Math.random() - 0.5) * 10,
      floor: o.floor ?? -100, grow: o.grow ?? -1,
    });
  }
  burst(x, y, z, n, o) { for (let i = 0; i < n; i++) this.spawn(x, y, z, o); }
  update(dt) {
    const { m, q, e, v, s, c } = this;
    let k = 0;
    for (let i = this.p.length - 1; i >= 0; i--) {
      const p = this.p[i];
      p.t += dt;
      if (p.t >= p.life) { this.p.splice(i, 1); continue; }
    }
    for (const p of this.p) {
      const d = Math.exp(-p.drag * dt);
      p.vx *= d; p.vz *= d; p.vy = p.vy * d - p.g * dt;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      if (p.y < p.floor) { p.y = p.floor; p.vy *= -0.3; p.vx *= 0.6; p.vz *= 0.6; }
      p.rx += p.spin * dt; p.ry += p.spin * dt * 0.7;
      const u = p.t / p.life;
      const sc = p.size * (p.grow > 0 ? 1 + u * p.grow : 1 - u * u);
      e.set(p.rx, p.ry, 0); q.setFromEuler(e); v.set(p.x, p.y, p.z); s.setScalar(Math.max(0.001, sc));
      m.compose(v, q, s);
      this.mesh.setMatrixAt(k, m);
      c.set(p.color);
      if (p.color2 !== undefined) c.lerp((this._c2 || (this._c2 = new THREE.Color())).set(p.color2), u);
      this.mesh.setColorAt(k, c);
      k++;
    }
    this.mesh.count = k;
    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
  }
  clear() { this.p.length = 0; this.mesh.count = 0; }
}

// Soft drifting steam puffs above the liquid
export class Steam {
  constructor(scene, count = 26) {
    this.group = new THREE.Group();
    scene.add(this.group);
    this.items = [];
    const mat = new THREE.SpriteMaterial({ map: softTexture(), color: 0xffffff, transparent: true, opacity: 0.22, depthWrite: false });
    for (let i = 0; i < count; i++) {
      const s = new THREE.Sprite(mat.clone());
      this.group.add(s);
      this.items.push({ s, t: Math.random() * 6, life: 5 + Math.random() * 4, x: 0, z: 0 });
      this.reset(this.items[i], true);
    }
  }
  reset(it, initial) {
    const a = Math.random() * Math.PI * 2, r = 9 + Math.random() * 16;
    it.x = Math.cos(a) * r; it.z = Math.sin(a) * r;
    it.t = initial ? Math.random() * it.life : 0;
  }
  update(dt) {
    for (const it of this.items) {
      it.t += dt;
      if (it.t > it.life) this.reset(it);
      const u = it.t / it.life;
      it.s.position.set(it.x + Math.sin(it.t * 0.7) * 0.6, -3 + u * 9, it.z);
      const sc = 2 + u * 5;
      it.s.scale.set(sc, sc, 1);
      it.s.material.opacity = Math.sin(u * Math.PI) * 0.22;
    }
  }
}

// HTML floating text that tracks a world position
export class FloatText {
  constructor(layer, camera) { this.layer = layer; this.camera = camera; this.items = []; this.v = new THREE.Vector3(); }
  add(text, x, y, z, cls = '', life = 1.0) {
    const el = document.createElement('div');
    el.className = 'ft ' + cls;
    el.textContent = text;
    this.layer.appendChild(el);
    this.items.push({ el, x, y, z, t: 0, life });
  }
  update(dt, w, h) {
    for (let i = this.items.length - 1; i >= 0; i--) {
      const it = this.items[i];
      it.t += dt;
      if (it.t > it.life) { it.el.remove(); this.items.splice(i, 1); continue; }
      this.v.set(it.x, it.y + it.t * 1.2, it.z).project(this.camera);
      const u = it.t / it.life;
      const sc = u < 0.15 ? 0.4 + u / 0.15 * 0.8 : 1.2 - Math.min(0.2, (u - 0.15) * 0.6);
      it.el.style.transform = `translate(${(this.v.x * 0.5 + 0.5) * w}px,${(-this.v.y * 0.5 + 0.5) * h}px) translate(-50%,-50%) scale(${sc})`;
      it.el.style.opacity = u > 0.7 ? (1 - (u - 0.7) / 0.3) : 1;
    }
  }
  clear() { this.items.forEach(i => i.el.remove()); this.items.length = 0; }
}

export class Shake {
  constructor() { this.t = 0; this.amp = 0; }
  add(a) { this.amp = Math.min(1.2, Math.max(this.amp, a)); }
  sample(dt, out) {
    this.amp = Math.max(0, this.amp - dt * 2.8);
    this.t += dt * 60;
    const a = this.amp * this.amp * 0.6;
    out.set(Math.sin(this.t * 1.3) * a, Math.sin(this.t * 1.7 + 1) * a, Math.sin(this.t * 1.1 + 2) * a);
    return out;
  }
}
