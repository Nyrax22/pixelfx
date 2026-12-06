// Ball skins, the ball mesh, the aim arrow, preview dots and particle bursts.
import * as THREE from 'three';
import { BALL_R } from '../core/course.js';

export const SKINS = [
  { id: 'classic', name: 'Classic', price: 0, base: '#ffffff', trail: 0xffffff },
  { id: 'sunny', name: 'Sunny', price: 60, base: '#ffd23f', trail: 0xffd23f },
  { id: 'mint', name: 'Mint', price: 90, base: '#7ff0c4', trail: 0x7ff0c4 },
  { id: 'bubble', name: 'Bubblegum', price: 140, base: '#ff8fc8', trail: 0xff8fc8 },
  { id: 'stripe', name: 'Racer', price: 200, base: '#ffffff', pattern: 'stripe', c2: '#ff4d4d', trail: 0xff4d4d },
  { id: 'polka', name: 'Polka', price: 280, base: '#3d8bff', pattern: 'dots', c2: '#ffffff', trail: 0x3d8bff },
  { id: 'melon', name: 'Melon', price: 380, base: '#4cc35a', pattern: 'melon', c2: '#1e7a33', trail: 0x4cc35a },
  { id: 'eight', name: 'Eight', price: 480, base: '#1d1d24', pattern: 'eight', c2: '#ffffff', trail: 0x9aa0ff },
  { id: 'planet', name: 'Planet', price: 650, base: '#ff9d4a', pattern: 'bands', c2: '#c85a2a', trail: 0xffb36b },
  { id: 'galaxy', name: 'Galaxy', price: 850, base: '#1b1446', pattern: 'stars', c2: '#ffffff', emissive: 0x2a1a6a, trail: 0xa58bff },
  { id: 'lava', name: 'Magma', price: 1100, base: '#2a1a1a', pattern: 'cracks', c2: '#ff6a1a', emissive: 0xff4a10, emissiveMap: true, trail: 0xff6a1a },
  { id: 'neon', name: 'Neon', price: 1400, base: '#28f0ff', emissive: 0x18c8ff, trail: 0x28f0ff },
  { id: 'gold', name: 'Royal Gold', price: 2000, base: '#ffcf40', metal: true, trail: 0xffe27a },
];

function skinCanvas(s) {
  const cv = document.createElement('canvas');
  cv.width = 256; cv.height = 128;
  const g = cv.getContext('2d');
  g.fillStyle = s.base; g.fillRect(0, 0, 256, 128);
  const r = mulberry(7);
  if (s.pattern === 'stripe') { g.fillStyle = s.c2; g.fillRect(0, 52, 256, 24); g.fillStyle = '#222'; g.fillRect(0, 48, 256, 4); g.fillRect(0, 76, 256, 4); }
  else if (s.pattern === 'dots') { g.fillStyle = s.c2; for (let y = 10; y < 128; y += 26) for (let x = (y / 26) % 2 ? 0 : 16; x < 256; x += 32) { g.beginPath(); g.arc(x, y, 7, 0, 7); g.fill(); } }
  else if (s.pattern === 'melon') { g.fillStyle = s.c2; for (let x = 0; x < 256; x += 32) { g.beginPath(); for (let y = 0; y <= 128; y += 8) g.lineTo(x + Math.sin(y * 0.2) * 4 + 6, y); for (let y = 128; y >= 0; y -= 8) g.lineTo(x + Math.sin(y * 0.2) * 4 - 6, y); g.fill(); } }
  else if (s.pattern === 'eight') { g.fillStyle = s.c2; g.beginPath(); g.ellipse(64, 64, 22, 36, 0, 0, 7); g.fill(); g.fillStyle = '#111'; g.font = '700 40px Arial'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.fillText('8', 64, 66); }
  else if (s.pattern === 'bands') { for (let k = 0; k < 6; k++) { g.fillStyle = k % 2 ? s.c2 : '#ffd08a'; g.fillRect(0, 20 + k * 15 + r() * 4, 256, 6 + r() * 6); } }
  else if (s.pattern === 'stars') { for (let k = 0; k < 90; k++) { g.fillStyle = `rgba(255,255,255,${0.4 + r() * 0.6})`; g.fillRect(r() * 256, r() * 128, 1 + r() * 2, 1 + r() * 2); } g.fillStyle = 'rgba(170,120,255,0.35)'; g.beginPath(); g.ellipse(150, 70, 70, 18, 0.4, 0, 7); g.fill(); }
  else if (s.pattern === 'cracks') { g.strokeStyle = s.c2; g.lineWidth = 3; for (let k = 0; k < 14; k++) { g.beginPath(); let x = r() * 256, y = r() * 128; g.moveTo(x, y); for (let q = 0; q < 5; q++) { x += (r() - 0.5) * 40; y += (r() - 0.5) * 30; g.lineTo(x, y); } g.stroke(); } }
  else {
    // subtle dimple shading for plain balls
    for (let k = 0; k < 220; k++) { g.fillStyle = 'rgba(0,0,0,0.05)'; g.beginPath(); g.arc(r() * 256, r() * 128, 2.5, 0, 7); g.fill(); }
  }
  return cv;
}

export function skinMaterial(s) {
  const cv = skinCanvas(s);
  const tex = new THREE.CanvasTexture(cv);
  tex.colorSpace = THREE.SRGBColorSpace;
  const m = new THREE.MeshStandardMaterial({ map: tex, roughness: s.metal ? 0.25 : 0.35, metalness: s.metal ? 0.85 : 0.0 });
  if (s.emissive) { m.emissive = new THREE.Color(s.emissive); m.emissiveIntensity = 0.7; if (s.emissiveMap) m.emissiveMap = tex; }
  return m;
}

export function skinPreview(s, size = 96) {
  // flat CSS-friendly preview image of a skin
  const cv = skinCanvas(s);
  const out = document.createElement('canvas');
  out.width = out.height = size;
  const g = out.getContext('2d');
  g.save();
  g.beginPath(); g.arc(size / 2, size / 2, size / 2 - 2, 0, 7); g.clip();
  g.drawImage(cv, 0, 0, 128, 128, 0, 0, size, size);
  const gr = g.createRadialGradient(size * 0.35, size * 0.3, size * 0.05, size / 2, size / 2, size / 2);
  gr.addColorStop(0, 'rgba(255,255,255,0.55)');
  gr.addColorStop(0.5, 'rgba(255,255,255,0)');
  gr.addColorStop(1, 'rgba(0,0,0,0.35)');
  g.fillStyle = gr; g.fillRect(0, 0, size, size);
  g.restore();
  return out.toDataURL();
}

export class BallView {
  constructor(scene) {
    this.scene = scene;
    this.mesh = new THREE.Mesh(new THREE.SphereGeometry(BALL_R, 28, 18), new THREE.MeshStandardMaterial());
    this.mesh.castShadow = true;
    scene.add(this.mesh);
    // fake contact shadow to read height while airborne
    const sc = document.createElement('canvas'); sc.width = sc.height = 64;
    const g = sc.getContext('2d');
    const gr = g.createRadialGradient(32, 32, 0, 32, 32, 32);
    gr.addColorStop(0, 'rgba(0,0,0,0.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
    g.fillStyle = gr; g.fillRect(0, 0, 64, 64);
    this.blob = new THREE.Mesh(new THREE.PlaneGeometry(0.34, 0.34), new THREE.MeshBasicMaterial({ map: new THREE.CanvasTexture(sc), transparent: true, depthWrite: false }));
    this.blob.rotation.x = -Math.PI / 2;
    scene.add(this.blob);
    // trail
    this.trailN = 26;
    this.trailPts = [];
    const tg = new THREE.BufferGeometry();
    this.trailPos = new Float32Array(this.trailN * 2 * 3);
    this.trailAlpha = new Float32Array(this.trailN * 2);
    tg.setAttribute('position', new THREE.BufferAttribute(this.trailPos, 3));
    tg.setAttribute('alpha', new THREE.BufferAttribute(this.trailAlpha, 1));
    const idx = [];
    for (let k = 0; k < this.trailN - 1; k++) { const a = k * 2; idx.push(a, a + 1, a + 2, a + 1, a + 3, a + 2); }
    tg.setIndex(idx);
    this.trailMat = new THREE.ShaderMaterial({
      uniforms: { color: { value: new THREE.Color(0xffffff) } },
      vertexShader: 'attribute float alpha; varying float vA; void main(){ vA = alpha; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.0); }',
      fragmentShader: 'uniform vec3 color; varying float vA; void main(){ gl_FragColor = vec4(color, vA*0.4); }',
      transparent: true, depthWrite: false, side: THREE.DoubleSide,
    });
    this.trail = new THREE.Mesh(tg, this.trailMat);
    this.trail.frustumCulled = false;
    scene.add(this.trail);
    this.q = new THREE.Quaternion();
    this.setSkin(SKINS[0]);
  }
  setSkin(s) {
    if (this.mesh.material) this.mesh.material.dispose();
    this.mesh.material = skinMaterial(s);
    this.trailMat.uniforms.color.value.set(s.trail);
    this.skin = s;
  }
  resetTrail() { this.trailPts.length = 0; }
  update(b, dt, groundY, camera) {
    const m = this.mesh;
    const dx = b.x - m.position.x, dz = b.z - m.position.z;
    const dist = Math.hypot(dx, dz);
    if (dist > 1e-5 && dist < 1) {
      const axis = new THREE.Vector3(dz, 0, -dx).normalize();
      const q = new THREE.Quaternion().setFromAxisAngle(axis, dist / BALL_R);
      m.quaternion.premultiply(q);
    }
    m.position.set(b.x, b.y, b.z);
    if (groundY != null) {
      this.blob.visible = true;
      this.blob.position.set(b.x, groundY + 0.006, b.z);
      const hgt = Math.max(0, b.y - 0.1 - groundY);
      const s = 1 + hgt * 0.8;
      this.blob.scale.set(s, s, s);
      this.blob.material.opacity = Math.max(0, 1 - hgt * 0.6);
    } else this.blob.visible = false;
    // trail points
    const sp = Math.hypot(b.vx, b.vz);
    this.trailPts.unshift({ x: b.x, y: b.y, z: b.z, a: Math.min(1, sp / 6) });
    if (this.trailPts.length > this.trailN) this.trailPts.length = this.trailN;
    const camDir = new THREE.Vector3();
    camera.getWorldDirection(camDir);
    for (let k = 0; k < this.trailN; k++) {
      const p = this.trailPts[Math.min(k, this.trailPts.length - 1)] || { x: b.x, y: b.y, z: b.z, a: 0 };
      const q = this.trailPts[Math.min(k + 1, this.trailPts.length - 1)] || p;
      let tx = p.x - q.x, tz = p.z - q.z;
      const tl = Math.hypot(tx, tz) || 1;
      tx /= tl; tz /= tl;
      const w = BALL_R * 0.9 * (1 - k / this.trailN);
      const nx = -tz * w, nz = tx * w;
      this.trailPos.set([p.x + nx, p.y, p.z + nz, p.x - nx, p.y, p.z - nz], k * 6);
      const a = p.a * (1 - k / this.trailN);
      this.trailAlpha[k * 2] = a; this.trailAlpha[k * 2 + 1] = a;
    }
    this.trail.geometry.attributes.position.needsUpdate = true;
    this.trail.geometry.attributes.alpha.needsUpdate = true;
  }
}

export class AimView {
  constructor(scene) {
    const g = new THREE.BufferGeometry();
    this.pos = new Float32Array(7 * 3);
    g.setAttribute('position', new THREE.BufferAttribute(this.pos, 3));
    g.setIndex([0, 1, 2, 0, 2, 3, 4, 5, 6]);
    this.mat = new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.9, depthWrite: false, side: THREE.DoubleSide });
    this.arrow = new THREE.Mesh(g, this.mat);
    this.arrow.frustumCulled = false;
    this.arrow.renderOrder = 5;
    scene.add(this.arrow);
    this.dotN = 40;
    this.dots = new THREE.InstancedMesh(new THREE.SphereGeometry(0.022, 6, 4), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.85 }), this.dotN);
    this.dots.frustumCulled = false;
    scene.add(this.dots);
    // power ring around the ball
    this.ring = new THREE.Mesh(new THREE.RingGeometry(0.16, 0.19, 40, 1, 0, Math.PI * 2), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.6, depthWrite: false, side: THREE.DoubleSide }));
    this.ring.rotation.x = -Math.PI / 2;
    scene.add(this.ring);
    this.hide();
  }
  hide() { this.arrow.visible = false; this.dots.visible = false; this.ring.visible = false; }
  showIdle(b, t) {
    this.ring.visible = true;
    this.ring.position.set(b.x, b.y - 0.095, b.z);
    const s = 1 + Math.sin(t * 4) * 0.08;
    this.ring.scale.set(s, s, s);
    this.ring.material.color.set(0xffffff);
    this.ring.material.opacity = 0.55;
  }
  show(b, angle, power, path) {
    const col = new THREE.Color().setHSL(0.33 - power * 0.33, 0.95, 0.55);
    this.mat.color.copy(col);
    this.arrow.visible = true;
    const fx = Math.cos(angle), fz = Math.sin(angle), sx = -fz, sz = fx;
    const y = b.y - 0.085;
    const L0 = 0.17, L = 0.25 + power * 1.25, w = 0.045, hw = 0.11;
    const P = (along, side) => [b.x + fx * along + sx * side, y, b.z + fz * along + sz * side];
    const pts = [P(L0, -w), P(L0, w), P(L, w), P(L, -w), P(L, -hw), P(L, hw), P(L + 0.2, 0)];
    pts.forEach((p, k) => this.pos.set(p, k * 3));
    this.arrow.geometry.attributes.position.needsUpdate = true;
    this.ring.visible = true;
    this.ring.position.set(b.x, b.y - 0.095, b.z);
    this.ring.material.color.copy(col);
    this.ring.material.opacity = 0.9;
    this.ring.scale.set(1, 1, 1);
    // preview dots
    this.dots.visible = true;
    const m = new THREE.Matrix4();
    let n = 0;
    for (let k = 0; k < path.length && n < this.dotN; k++) {
      const p = path[k];
      const s = 1 - n / this.dotN * 0.6;
      m.makeScale(s, s, s);
      m.setPosition(p.x, p.y - 0.06, p.z);
      this.dots.setMatrixAt(n++, m);
    }
    for (; n < this.dotN; n++) { m.makeScale(0, 0, 0); this.dots.setMatrixAt(n, m); }
    this.dots.instanceMatrix.needsUpdate = true;
  }
}

// Simple pooled particle bursts (confetti, splash, dust, sparks).
export class Particles {
  constructor(scene, max = 400) {
    this.max = max;
    this.mesh = new THREE.InstancedMesh(new THREE.IcosahedronGeometry(1, 0), new THREE.MeshStandardMaterial({ roughness: 0.6, flatShading: true }), max);
    this.mesh.frustumCulled = false;
    this.mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage);
    scene.add(this.mesh);
    this.ps = [];
    this.m = new THREE.Matrix4();
    this.q = new THREE.Quaternion();
    this.e = new THREE.Euler();
    this.c = new THREE.Color();
    for (let k = 0; k < max; k++) { this.mesh.setColorAt(k, this.c.set(0xffffff)); }
  }
  burst(x, y, z, n, o) {
    for (let k = 0; k < n; k++) {
      if (this.ps.length >= this.max) this.ps.shift();
      const a = Math.random() * Math.PI * 2;
      const sp = (o.speed || 2) * (0.4 + Math.random() * 0.8);
      const up = (o.up ?? 2) * (0.5 + Math.random());
      const cols = o.colors || [0xffffff];
      this.ps.push({
        x, y, z,
        vx: Math.cos(a) * sp, vy: up, vz: Math.sin(a) * sp,
        life: (o.life || 1) * (0.6 + Math.random() * 0.6), t: 0,
        s: (o.size || 0.04) * (0.6 + Math.random() * 0.8),
        g: o.gravity ?? 6, drag: o.drag ?? 1.5,
        rx: Math.random() * 6, ry: Math.random() * 6, spin: (Math.random() - 0.5) * 12,
        col: cols[Math.floor(Math.random() * cols.length)], flat: o.flat,
      });
    }
  }
  update(dt) {
    let i = 0;
    const live = [];
    for (const p of this.ps) {
      p.t += dt;
      if (p.t > p.life) continue;
      p.vy -= p.g * dt;
      const d = Math.exp(-p.drag * dt);
      p.vx *= d; p.vz *= d; if (p.g < 0) p.vy *= d;
      p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt;
      p.rx += p.spin * dt; p.ry += p.spin * dt * 0.7;
      live.push(p);
    }
    this.ps = live;
    for (const p of this.ps) {
      const f = 1 - p.t / p.life;
      const s = p.s * Math.min(1, f * 3);
      this.e.set(p.rx, p.ry, 0);
      this.q.setFromEuler(this.e);
      this.m.compose(new THREE.Vector3(p.x, p.y, p.z), this.q, p.flat ? new THREE.Vector3(s, s * 0.25, s * 1.4) : new THREE.Vector3(s, s, s));
      this.mesh.setMatrixAt(i, this.m);
      this.mesh.setColorAt(i, this.c.set(p.col));
      i++;
    }
    this.mesh.count = i;
    this.mesh.instanceMatrix.needsUpdate = true;
    if (this.mesh.instanceColor) this.mesh.instanceColor.needsUpdate = true;
  }
}

function mulberry(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
