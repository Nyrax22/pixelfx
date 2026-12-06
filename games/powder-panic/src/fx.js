// Particles (snow spray, sparkles, puffs) and ribbon trails.
import * as THREE from "three";
import { fxRand } from "./rng.js";

const VS = `attribute float size; attribute vec4 rgba; uniform float scale; varying vec4 vC;
void main(){ vC = rgba; vec4 mv = modelViewMatrix*vec4(position,1.); gl_PointSize = size*scale / max(0.1, -mv.z); gl_Position = projectionMatrix*mv; }`;
const FS = `varying vec4 vC; uniform float soft;
void main(){ float d = length(gl_PointCoord-0.5); if(d>0.5) discard; float a = mix(1., smoothstep(0.5, 0.0, d), soft); gl_FragColor = vec4(vC.rgb, vC.a*a); }`;

export class Particles {
  constructor(scene, max, additive, soft = 1) {
    this.max = max;
    this.n = 0;
    this.pos = new Float32Array(max * 3);
    this.vel = new Float32Array(max * 3);
    this.rgba = new Float32Array(max * 4);
    this.size = new Float32Array(max);
    this.life = new Float32Array(max);
    this.maxLife = new Float32Array(max);
    this.s0 = new Float32Array(max);
    this.s1 = new Float32Array(max);
    this.a0 = new Float32Array(max);
    this.grav = new Float32Array(max);
    this.drag = new Float32Array(max);
    this.geo = new THREE.BufferGeometry();
    this.pAttr = new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage);
    this.cAttr = new THREE.BufferAttribute(this.rgba, 4).setUsage(THREE.DynamicDrawUsage);
    this.sAttr = new THREE.BufferAttribute(this.size, 1).setUsage(THREE.DynamicDrawUsage);
    this.geo.setAttribute("position", this.pAttr);
    this.geo.setAttribute("rgba", this.cAttr);
    this.geo.setAttribute("size", this.sAttr);
    this.uniforms = { scale: { value: 500 }, soft: { value: soft } };
    this.mat = new THREE.ShaderMaterial({
      uniforms: this.uniforms, vertexShader: VS, fragmentShader: FS, transparent: true, depthWrite: false,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
    });
    this.points = new THREE.Points(this.geo, this.mat);
    this.points.frustumCulled = false;
    this.points.renderOrder = 5;
    scene.add(this.points);
    this._c = new THREE.Color();
  }
  // o: {x,y,z, vx,vy,vz, life, size, size1, color, alpha, grav, drag}
  emit(o) {
    if (this.n >= this.max) return;
    const i = this.n++;
    this.pos[i * 3] = o.x; this.pos[i * 3 + 1] = o.y; this.pos[i * 3 + 2] = o.z;
    this.vel[i * 3] = o.vx || 0; this.vel[i * 3 + 1] = o.vy || 0; this.vel[i * 3 + 2] = o.vz || 0;
    this._c.set(o.color === undefined ? 0xffffff : o.color);
    this.rgba[i * 4] = this._c.r; this.rgba[i * 4 + 1] = this._c.g; this.rgba[i * 4 + 2] = this._c.b;
    this.a0[i] = o.alpha === undefined ? 1 : o.alpha;
    this.life[i] = this.maxLife[i] = o.life || 1;
    this.s0[i] = o.size || 0.3; this.s1[i] = o.size1 === undefined ? this.s0[i] : o.size1;
    this.grav[i] = o.grav === undefined ? 0 : o.grav;
    this.drag[i] = o.drag === undefined ? 0 : o.drag;
  }
  burst(x, y, z, count, o) {
    for (let i = 0; i < count; i++) {
      const sp = o.speed * (0.4 + fxRand() * 0.6);
      const th = fxRand() * Math.PI * 2, ph = Math.acos(1 - 2 * fxRand() * (o.hemi ? 0.5 : 1));
      this.emit({
        x: x + (fxRand() - 0.5) * (o.spread || 0), y: y + (fxRand() - 0.5) * (o.spread || 0) * 0.5, z: z + (fxRand() - 0.5) * (o.spread || 0),
        vx: Math.sin(ph) * Math.cos(th) * sp + (o.vx || 0), vy: Math.cos(ph) * sp + (o.vy || 0), vz: Math.sin(ph) * Math.sin(th) * sp + (o.vz || 0),
        life: o.life * (0.6 + fxRand() * 0.6), size: o.size * (0.7 + fxRand() * 0.6), size1: o.size1, color: Array.isArray(o.color) ? o.color[Math.floor(fxRand() * o.color.length)] : o.color,
        alpha: o.alpha, grav: o.grav, drag: o.drag,
      });
    }
  }
  update(dt) {
    let i = 0;
    while (i < this.n) {
      this.life[i] -= dt;
      if (this.life[i] <= 0) {
        const j = --this.n;
        if (i !== j) this.copy(j, i);
        continue;
      }
      const d = Math.max(0, 1 - this.drag[i] * dt);
      this.vel[i * 3] *= d; this.vel[i * 3 + 1] = this.vel[i * 3 + 1] * d - this.grav[i] * dt; this.vel[i * 3 + 2] *= d;
      this.pos[i * 3] += this.vel[i * 3] * dt; this.pos[i * 3 + 1] += this.vel[i * 3 + 1] * dt; this.pos[i * 3 + 2] += this.vel[i * 3 + 2] * dt;
      const t = 1 - this.life[i] / this.maxLife[i];
      this.size[i] = this.s0[i] + (this.s1[i] - this.s0[i]) * t;
      this.rgba[i * 4 + 3] = this.a0[i] * (t < 0.1 ? t / 0.1 : 1 - (t - 0.1) / 0.9);
      i++;
    }
    this.geo.setDrawRange(0, this.n);
    this.pAttr.needsUpdate = this.cAttr.needsUpdate = this.sAttr.needsUpdate = true;
  }
  copy(from, to) {
    for (let k = 0; k < 3; k++) { this.pos[to * 3 + k] = this.pos[from * 3 + k]; this.vel[to * 3 + k] = this.vel[from * 3 + k]; }
    for (let k = 0; k < 4; k++) this.rgba[to * 4 + k] = this.rgba[from * 4 + k];
    this.size[to] = this.size[from]; this.life[to] = this.life[from]; this.maxLife[to] = this.maxLife[from];
    this.s0[to] = this.s0[from]; this.s1[to] = this.s1[from]; this.a0[to] = this.a0[from];
    this.grav[to] = this.grav[from]; this.drag[to] = this.drag[from];
  }
  clear() { this.n = 0; this.geo.setDrawRange(0, 0); }
}

// A ribbon that follows a pair of points (left/right edge) over time.
export class Ribbon {
  constructor(scene, n, opt) {
    this.n = n;
    this.opt = opt;
    this.pts = []; // {l:Vector3, r:Vector3, a, c:Color}
    this.pos = new Float32Array(n * 2 * 3);
    this.col = new Float32Array(n * 2 * 4);
    const idx = [];
    for (let i = 0; i < n - 1; i++) { const a = i * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    this.geo = new THREE.BufferGeometry();
    this.pa = new THREE.BufferAttribute(this.pos, 3).setUsage(THREE.DynamicDrawUsage);
    this.ca = new THREE.BufferAttribute(this.col, 4).setUsage(THREE.DynamicDrawUsage);
    this.geo.setAttribute("position", this.pa);
    this.geo.setAttribute("color", this.ca);
    this.geo.setIndex(idx);
    this.mat = new THREE.MeshBasicMaterial({
      vertexColors: true, transparent: true, depthWrite: false, side: THREE.DoubleSide,
      blending: opt.additive ? THREE.AdditiveBlending : THREE.NormalBlending, fog: !opt.additive,
      polygonOffset: true, polygonOffsetFactor: -2, polygonOffsetUnits: -2,
    });
    this.mesh = new THREE.Mesh(this.geo, this.mat);
    this.mesh.frustumCulled = false;
    this.mesh.renderOrder = opt.additive ? 6 : 1;
    scene.add(this.mesh);
    this.last = null;
  }
  add(l, r, alpha, color) {
    if (this.pts.length >= this.n) this.pts.shift();
    this.pts.push({ l: l.clone(), r: r.clone(), a: alpha, c: color ? color.clone() : null });
  }
  // move the newest point without adding (keeps the ribbon attached to the source)
  setHead(l, r, alpha, color) {
    if (!this.pts.length) return this.add(l, r, alpha, color);
    const p = this.pts[this.pts.length - 1];
    p.l.copy(l); p.r.copy(r); p.a = alpha; if (color) p.c = color.clone();
  }
  clear() { this.pts.length = 0; this.geo.setDrawRange(0, 0); }
  update(fade) {
    const m = this.pts.length;
    const base = this.opt.color;
    for (let i = 0; i < m; i++) {
      const p = this.pts[i];
      const age = (m - 1 - i) / Math.max(1, this.n - 1);
      const a = p.a * Math.max(0, 1 - age * fade);
      const c = p.c || base;
      this.pos.set([p.l.x, p.l.y, p.l.z, p.r.x, p.r.y, p.r.z], i * 6);
      this.col.set([c.r, c.g, c.b, a, c.r, c.g, c.b, a], i * 8);
    }
    this.geo.setDrawRange(0, Math.max(0, (m - 1) * 6));
    this.pa.needsUpdate = this.ca.needsUpdate = true;
  }
}
