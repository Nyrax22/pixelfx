// Six kitchen arenas. Each one: visuals, solid(x,z) ground test, surface drift, obstacles and hazards.
import * as THREE from 'three';
import { toon, OUTLINE, gradientMap } from './models.js';

const TAU = Math.PI * 2;
const rand = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => Math.max(a, Math.min(b, v));

function m(geo, mat, { cast = false, recv = true } = {}) { const x = new THREE.Mesh(geo, mat); x.castShadow = cast; x.receiveShadow = recv; return x; }
function canvasTex(w, h, draw, repeat) {
  const c = document.createElement('canvas'); c.width = w; c.height = h;
  draw(c.getContext('2d'), w, h);
  const t = new THREE.CanvasTexture(c);
  t.colorSpace = THREE.SRGBColorSpace;
  t.anisotropy = 4;
  if (repeat) { t.wrapS = t.wrapT = THREE.RepeatWrapping; t.repeat.set(repeat, repeat); }
  return t;
}
function decalMat(color, opacity = 0.5) {
  return new THREE.MeshBasicMaterial({ color, transparent: true, opacity, depthWrite: false, polygonOffset: true, polygonOffsetFactor: -2 });
}
export function segClosest(px, pz, ax, az, bx, bz) {
  const dx = bx - ax, dz = bz - az;
  const t = clamp(((px - ax) * dx + (pz - az) * dz) / (dx * dx + dz * dz || 1), 0, 1);
  const cx = ax + dx * t, cz = az + dz * t;
  return { cx, cz, d: Math.hypot(px - cx, pz - cz), t };
}
// push a fighter out of a circle obstacle (optionally moving)
function pushCircle(f, cx, cz, r, ovx = 0, ovz = 0, bounce = 0.5) {
  if (f.falling || f.y > 0.9) return false;
  const dx = f.x - cx, dz = f.z - cz, d = Math.hypot(dx, dz), min = r + f.r;
  if (d >= min || d < 1e-5) return false;
  const nx = dx / d, nz = dz / d;
  f.x = cx + nx * min; f.z = cz + nz * min;
  const rvx = f.vx - ovx, rvz = f.vz - ovz, vn = rvx * nx + rvz * nz;
  if (vn < 0) { f.vx -= (1 + bounce) * vn * nx; f.vz -= (1 + bounce) * vn * nz; }
  return true;
}
function roundRectShape(w, h, r) {
  const s = new THREE.Shape(), x = -w / 2, y = -h / 2;
  s.moveTo(x + r, y); s.lineTo(x + w - r, y); s.quadraticCurveTo(x + w, y, x + w, y + r);
  s.lineTo(x + w, y + h - r); s.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  s.lineTo(x + r, y + h); s.quadraticCurveTo(x, y + h, x, y + h - r);
  s.lineTo(x, y + r); s.quadraticCurveTo(x, y, x + r, y);
  return s;
}
// extrude a 2D shape (in x,z plane) downward from y=0 to y=-depth
function slab(shape, depth, mats, bevel = 0.08) {
  const g = new THREE.ExtrudeGeometry(shape, { depth, bevelEnabled: bevel > 0, bevelThickness: bevel, bevelSize: bevel, bevelSegments: 2, curveSegments: 24 });
  g.rotateX(Math.PI / 2); // shape y -> -z ; extrusion +z -> -y... (rotate so top face at y=0)
  g.translate(0, -bevel, 0);
  return m(g, mats, { cast: false, recv: true });
}

class Arena {
  constructor(def) {
    this.def = def;
    this.group = new THREE.Group();
    this.obstacles = [];  // static circles {x,z,r}
    this.t = 0;
  }
  solid() { return true; }
  surfaceVel(x, z, out) { out.x = 0; out.z = 0; return out; }
  danger(x, z, out) { out.x = 0; out.z = 0; return out; }
  update() {}
  collide() {}
  // random point that is solid and away from edges (by probing)
  randomPoint(margin = 1.5, tries = 60) {
    for (let i = 0; i < tries; i++) {
      const a = Math.random() * TAU, r = Math.sqrt(Math.random()) * this.extent;
      const x = Math.cos(a) * r, z = Math.sin(a) * r;
      if (this.edgeDist(x, z, margin + 0.1) >= margin && !this.obstacles.some(o => Math.hypot(o.x - x, o.z - z) < o.r + 0.8)) return { x, z };
    }
    return { x: 0, z: 0 };
  }
  // distance to nearest non-solid ground (probe, capped)
  edgeDist(x, z, cap = 3) {
    if (!this.solid(x, z)) return 0;
    let best = cap;
    for (let i = 0; i < 12; i++) {
      const a = i / 12 * TAU, c = Math.cos(a), s = Math.sin(a);
      for (let d = 0.4; d < best; d += 0.4) if (!this.solid(x + c * d, z + s * d)) { best = d; break; }
    }
    return best;
  }
  spawnPoints(n) {
    const pts = [];
    for (let i = 0; i < n; i++) {
      const a = i / n * TAU + 0.3;
      pts.push(this.spawnAt(a, i, n));
    }
    return pts;
  }
  spawnAt(a) { const r = this.extent * 0.55; return { x: Math.cos(a) * r, z: Math.sin(a) * r }; }
  dispose() {
    this.group.traverse(o => { if (o.geometry && !o.geometry.userData.keep) o.geometry.dispose(); });
  }
}

/* ---------------- FRYING PAN ---------------- */
class Pan extends Arena {
  constructor(def) {
    super(def);
    this.R = 7; this.extent = 7;
    const g = this.group;
    const body = m(new THREE.CylinderGeometry(7.15, 6.5, 0.7, 72), toon(0x34343c)); body.position.y = -0.35; g.add(body);
    const inner = m(new THREE.CircleGeometry(6.95, 72), toon(0x4a4a54)); inner.rotation.x = -Math.PI / 2; inner.position.y = 0.005; g.add(inner);
    const rim = m(new THREE.TorusGeometry(7.1, 0.16, 10, 90), toon(0x26262c), { cast: true }); rim.rotation.x = Math.PI / 2; rim.position.y = 0.04; g.add(rim);
    // oil sheen blobs
    for (let i = 0; i < 9; i++) {
      const s = m(new THREE.CircleGeometry(rand(0.4, 1.1), 20), decalMat(0xffe9a0, 0.13)); s.rotation.x = -Math.PI / 2;
      const a = rand(0, TAU), r = rand(1, 6); s.position.set(Math.cos(a) * r, 0.012, Math.sin(a) * r); s.scale.set(1, rand(0.5, 1), 1); g.add(s);
    }
    // fried egg
    const egg = new THREE.Group();
    const white = new THREE.Shape(); for (let i = 0; i <= 24; i++) { const a = i / 24 * TAU, r = 1.4 + Math.sin(a * 3) * 0.18 + Math.sin(a * 5) * 0.1; i ? white.lineTo(Math.cos(a) * r, Math.sin(a) * r) : white.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    const wm = m(new THREE.ExtrudeGeometry(white, { depth: 0.04, bevelEnabled: false }), toon(0xfffdf5)); wm.rotation.x = -Math.PI / 2; egg.add(wm);
    const yolk = m(new THREE.SphereGeometry(0.5, 24, 12, 0, TAU, 0, Math.PI / 2), toon(0xffb21e)); yolk.scale.y = 0.3; yolk.position.y = 0.03; egg.add(yolk);
    egg.position.set(-3, 0.005, 2.4); g.add(egg);
    // handle (walkable)
    const hm = m(new THREE.BoxGeometry(5.4, 0.5, 1.3), toon(0x2c2c33)); hm.position.set(9.6, -0.25, 0); g.add(hm);
    const grip = m(new THREE.BoxGeometry(2.6, 0.62, 1.42), toon(0x8a4a2a)); grip.position.set(11, -0.24, 0); g.add(grip);
    const hole = m(new THREE.CylinderGeometry(0.25, 0.25, 0.64, 16), toon(0x1c1c22)); hole.position.set(11.9, -0.24, 0); g.add(hole);
    this.bubbles = [];
    this.next = 3;
    this.bubbleGeo = new THREE.CircleGeometry(1, 28);
  }
  solid(x, z) {
    if (x * x + z * z < 49) return true;
    return x > 6.5 && x < 12.3 && Math.abs(z) < 0.65;
  }
  danger(x, z, out) {
    out.x = out.z = 0;
    for (const b of this.bubbles) { const dx = x - b.x, dz = z - b.z, d = Math.hypot(dx, dz); if (d < 2) { out.x += dx / (d + 0.1) * 2; out.z += dz / (d + 0.1) * 2; } }
    return out;
  }
  update(dt, M) {
    this.t += dt;
    this.next -= dt;
    if (this.next <= 0 && M.active) {
      this.next = rand(2.6, 4.2) - M.intensity * 1.4;
      const n = M.intensity > 0.5 ? 2 : 1;
      for (let k = 0; k < n; k++) {
        let p;
        const alive = M.fighters.filter(f => f.alive && !f.falling);
        if (alive.length && Math.random() < 0.6) { const f = alive[Math.floor(Math.random() * alive.length)]; p = { x: f.x + rand(-1, 1), z: f.z + rand(-1, 1) }; }
        else p = this.randomPoint(0.5);
        if (!this.solid(p.x, p.z)) continue;
        const mesh = m(this.bubbleGeo, decalMat(0xffc533, 0.0)); mesh.rotation.x = -Math.PI / 2; mesh.position.set(p.x, 0.02, p.z);
        const ring = m(new THREE.RingGeometry(1.05, 1.2, 32), decalMat(0xff7a1a, 0.8)); ring.rotation.x = -Math.PI / 2; ring.position.set(p.x, 0.022, p.z);
        this.group.add(mesh, ring);
        this.bubbles.push({ x: p.x, z: p.z, t: 0, warn: 1.3, mesh, ring });
      }
    }
    for (let i = this.bubbles.length - 1; i >= 0; i--) {
      const b = this.bubbles[i]; b.t += dt;
      const u = b.t / b.warn;
      b.mesh.scale.setScalar(0.2 + u * 0.95);
      b.mesh.material.opacity = 0.25 + 0.35 * u + Math.sin(b.t * 30) * 0.1 * u;
      if (Math.random() < dt * 10) M.parts.spawn(b.x + rand(-0.6, 0.6), 0.05, b.z + rand(-0.6, 0.6), { speed: 1.2, up: 1.4, size: 0.07, color: 0xffd36b, life: 0.4, gravity: 6 });
      if (b.t >= b.warn) {
        for (const f of M.fighters) {
          if (!f.alive || f.falling || f.y > 0.6) continue;
          const dx = f.x - b.x, dz = f.z - b.z, d = Math.hypot(dx, dz);
          if (d < 1.25 + f.r * 0.5) M.hit(f, dx / (d + 0.01) * 3.5, dz / (d + 0.01) * 3.5, 8.5, 9, null, 'pop');
        }
        M.parts.burst(b.x, 0.1, b.z, 26, { speed: 5, up: 1.6, size: 0.12, color: 0xffe08a, color2: 0xff9a1a, life: 0.7, gravity: 12 });
        M.sfx('pop'); M.shake(0.25);
        this.group.remove(b.mesh, b.ring); b.ring.geometry.dispose(); b.mesh.material.dispose(); b.ring.material.dispose();
        this.bubbles.splice(i, 1);
      }
    }
  }
}

/* ---------------- CHOPPING BOARD ---------------- */
class Board extends Arena {
  constructor(def) {
    super(def);
    this.hw = 7.6; this.hh = 5.4; this.cr = 1.3; this.extent = 8;
    const wood = canvasTex(512, 512, (x, w, h) => {
      x.fillStyle = '#dca86b'; x.fillRect(0, 0, w, h);
      for (let i = 0; i < 70; i++) {
        x.strokeStyle = `rgba(${150 + Math.random() * 40},${90 + Math.random() * 30},40,${0.15 + Math.random() * 0.25})`;
        x.lineWidth = 1 + Math.random() * 3; x.beginPath();
        const y0 = Math.random() * h; x.moveTo(0, y0);
        for (let k = 0; k <= 8; k++) x.lineTo(k / 8 * w, y0 + Math.sin(k * 1.3 + i) * 6);
        x.stroke();
      }
      for (let i = 0; i < 14; i++) { x.strokeStyle = 'rgba(120,70,30,.25)'; x.lineWidth = 1.5; x.beginPath(); x.moveTo(Math.random() * w, Math.random() * h); x.lineTo(Math.random() * w, Math.random() * h); x.stroke(); }
    });
    wood.wrapS = wood.wrapT = THREE.RepeatWrapping; wood.repeat.set(0.07, 0.07);
    const top = toon(0xffffff, { map: wood });
    const side = toon(0xb07a45);
    const b = slab(roundRectShape(this.hw * 2, this.hh * 2, this.cr), 0.7, [top, side]);
    this.group.add(b);
    const juice = m(new THREE.CircleGeometry(0.5, 16), decalMat(0xd44a3a, 0.35)); juice.rotation.x = -Math.PI / 2; juice.position.set(2.2, 0.012, 1.4); juice.scale.set(1.6, 0.8, 1); this.group.add(juice);
    // obstacles: tomato and onion half
    const tom = new THREE.Group();
    const tb = m(new THREE.SphereGeometry(0.85, 24, 16), toon(0xff3b30), { cast: true }); tb.scale.y = 0.8; tom.add(tb);
    const tO = new THREE.Mesh(tb.geometry, OUTLINE); tO.scale.set(1.04, 0.84, 1.04); tom.add(tO);
    for (let i = 0; i < 5; i++) { const l = m(new THREE.SphereGeometry(0.2, 8, 6), toon(0x3e9a3a)); l.scale.set(1, 0.2, 0.4); const a = i / 5 * TAU; l.position.set(Math.cos(a) * 0.18, 0.68, Math.sin(a) * 0.18); l.rotation.y = -a; tom.add(l); }
    tom.position.set(3.8, 0.66, -2.2); this.group.add(tom);
    this.obstacles.push({ x: 3.8, z: -2.2, r: 0.85 });
    const on = new THREE.Group();
    const ob = m(new THREE.SphereGeometry(0.75, 24, 12, 0, TAU, 0, Math.PI / 2), toon(0xf3e3f0), { cast: true }); on.add(ob);
    for (let i = 1; i < 4; i++) { const r = m(new THREE.TorusGeometry(0.75 * i / 4, 0.025, 6, 32), toon(0xc58ac4)); r.rotation.x = Math.PI / 2; r.position.y = 0.01; on.add(r); }
    on.position.set(-4.4, 0, 2.3); this.group.add(on);
    this.obstacles.push({ x: -4.4, z: 2.3, r: 0.75 });
    // carrot slices (flat decor)
    for (let i = 0; i < 4; i++) { const c = m(new THREE.CylinderGeometry(0.3, 0.3, 0.06, 18), toon(0xff8a2a)); c.position.set(-5.6 + i * 0.5, 0.03, -3.6 + i * 0.25); this.group.add(c); }
    // cleaver
    const k = new THREE.Group();
    const blade = m(new THREE.BoxGeometry(7, 2.4, 0.14), toon(0xc9d2dc, {}), { cast: true }); blade.position.y = 1.2; k.add(blade);
    const edge = m(new THREE.BoxGeometry(7, 0.18, 0.08), toon(0xf4f8ff)); edge.position.y = 0.09; k.add(edge);
    const bO = new THREE.Mesh(blade.geometry, OUTLINE); bO.position.copy(blade.position); bO.scale.set(1.01, 1.03, 1.6); k.add(bO);
    const hole = m(new THREE.CylinderGeometry(0.28, 0.28, 0.16, 18), toon(0x5a6470)); hole.rotation.x = Math.PI / 2; hole.position.set(2.8, 1.9, 0); k.add(hole);
    const handle = m(new THREE.BoxGeometry(2.6, 0.55, 0.36), toon(0x2a1f1a), { cast: true }); handle.position.set(4.6, 2.05, 0); k.add(handle);
    for (const x of [3.9, 4.6, 5.3]) { const r = m(new THREE.CylinderGeometry(0.07, 0.07, 0.38, 8), toon(0xd8d8d8)); r.rotation.x = Math.PI / 2; r.position.set(x, 2.05, 0); k.add(r); }
    k.position.y = 12; this.group.add(k);
    this.knife = k;
    this.stripe = m(new THREE.PlaneGeometry(7, 1.3), decalMat(0xff2a2a, 0)); this.stripe.rotation.x = -Math.PI / 2; this.stripe.position.y = 0.02; this.group.add(this.stripe);
    this.st = { phase: 'idle', t: 0, next: 4, x: 0, z: 0, ang: 0 };
  }
  solid(x, z) {
    const qx = Math.abs(x) - (this.hw - this.cr), qz = Math.abs(z) - (this.hh - this.cr);
    const d = Math.hypot(Math.max(qx, 0), Math.max(qz, 0)) + Math.min(Math.max(qx, qz), 0) - this.cr;
    return d < 0;
  }
  spawnAt(a) { return { x: Math.cos(a) * 4.4, z: Math.sin(a) * 2.8 }; }
  lineEnds() {
    const s = this.st, c = Math.cos(s.ang), n = Math.sin(s.ang);
    return [s.x - c * 3.5, s.z - n * 3.5, s.x + c * 3.5, s.z + n * 3.5];
  }
  danger(x, z, out) {
    out.x = out.z = 0;
    const s = this.st;
    if (s.phase === 'warn' || s.phase === 'drop') {
      const [ax, az, bx, bz] = this.lineEnds();
      const c = segClosest(x, z, ax, az, bx, bz);
      if (c.d < 1.8) { const d = c.d + 0.05; out.x = (x - c.cx) / d * 3; out.z = (z - c.cz) / d * 3; if (c.d < 0.05) { out.x = -Math.sin(s.ang) * 3; out.z = Math.cos(s.ang) * 3; } }
    }
    return out;
  }
  update(dt, M) {
    this.t += dt;
    const s = this.st, k = this.knife;
    s.t += dt;
    if (s.phase === 'idle') {
      k.position.y += (12 - k.position.y) * Math.min(1, dt * 2);
      if (M.active) s.next -= dt;
      if (s.next <= 0) {
        const alive = M.fighters.filter(f => f.alive && !f.falling);
        const f = alive.length ? alive[Math.floor(Math.random() * alive.length)] : null;
        s.x = f ? clamp(f.x + rand(-0.6, 0.6), -5, 5) : rand(-4, 4); s.z = f ? clamp(f.z + rand(-0.6, 0.6), -3.5, 3.5) : rand(-3, 3);
        s.ang = Math.random() < 0.5 ? 0 : Math.PI / 2;
        if (Math.random() < 0.3) s.ang = rand(0, Math.PI);
        s.phase = 'warn'; s.t = 0; s.warn = 1.5 - M.intensity * 0.4;
        k.rotation.set(0, -s.ang, 0); k.position.x = s.x - Math.cos(s.ang) * 0; k.position.z = s.z;
        this.stripe.position.set(s.x, 0.02, s.z); this.stripe.rotation.z = -s.ang;
        M.sfx('warn');
      }
    } else if (s.phase === 'warn') {
      const u = s.t / s.warn;
      k.position.y += (4.2 - k.position.y) * Math.min(1, dt * 6);
      this.stripe.material.opacity = 0.25 + 0.3 * (0.5 + 0.5 * Math.sin(s.t * (10 + u * 20)));
      if (s.t >= s.warn) { s.phase = 'drop'; s.t = 0; }
    } else if (s.phase === 'drop') {
      k.position.y = Math.max(0.12, 4.2 - s.t * s.t * 260);
      if (k.position.y <= 0.12) {
        s.phase = 'stuck'; s.t = 0; this.stripe.material.opacity = 0;
        const [ax, az, bx, bz] = this.lineEnds();
        for (const f of M.fighters) {
          if (!f.alive || f.falling || f.y > 1.5) continue;
          const c = segClosest(f.x, f.z, ax, az, bx, bz);
          if (c.d < 0.75 + f.r * 0.4) {
            let nx = (f.x - c.cx), nz = (f.z - c.cz), d = Math.hypot(nx, nz);
            if (d < 0.01) { nx = -Math.sin(s.ang); nz = Math.cos(s.ang); d = 1; }
            M.hit(f, nx / d * 10, nz / d * 10, 4, 18, null, 'chop');
          }
        }
        M.shake(0.7); M.sfx('chop');
        for (let i = 0; i < 30; i++) { const t = rand(-3.4, 3.4); M.parts.spawn(s.x + Math.cos(s.ang) * t, 0.15, s.z + Math.sin(s.ang) * t, { speed: 3, up: 1.4, size: 0.1, color: 0xe7b27a, life: 0.6, gravity: 12 }); }
      }
    } else if (s.phase === 'stuck') {
      if (s.t > 0.7) { s.phase = 'idle'; s.t = 0; s.next = rand(2.2, 3.8) - M.intensity * 1.2; }
    }
  }
  collide(f) {
    for (const o of this.obstacles) pushCircle(f, o.x, o.z, o.r);
    if (this.st.phase === 'stuck') {
      const [ax, az, bx, bz] = this.lineEnds();
      const c = segClosest(f.x, f.z, ax, az, bx, bz);
      if (c.d < f.r + 0.1 && c.d > 0.001) { const nx = (f.x - c.cx) / c.d, nz = (f.z - c.cz) / c.d; f.x = c.cx + nx * (f.r + 0.1); f.z = c.cz + nz * (f.r + 0.1); const vn = f.vx * nx + f.vz * nz; if (vn < 0) { f.vx -= 1.5 * vn * nx; f.vz -= 1.5 * vn * nz; } }
    }
  }
}

/* ---------------- SUSHI TRAIN ---------------- */
class Sushi extends Arena {
  constructor(def) {
    super(def);
    this.L = 4.2; this.Ro = 6.7; this.Ri = 2.2; this.extent = 10.9; this.speed = 1.6;
    const L = this.L;
    const stadium = (r, hole) => {
      const s = hole ? new THREE.Path() : new THREE.Shape();
      s.moveTo(-L, -r); s.lineTo(L, -r); s.absarc(L, 0, r, -Math.PI / 2, Math.PI / 2, false); s.lineTo(-L, r); s.absarc(-L, 0, r, Math.PI / 2, Math.PI * 1.5, false);
      return s;
    };
    const ringShape = (ro, ri) => { const s = stadium(ro); s.holes.push(stadium(ri, true)); return s; };
    const base = slab(ringShape(this.Ro, this.Ri), 0.8, [toon(0x3a4258), toon(0xb8c2d6)]);
    this.group.add(base);
    const railO = slab(ringShape(this.Ro + 0.05, this.Ro - 0.28), 0.1, [toon(0xd9dfe8), toon(0xd9dfe8)], 0.03); railO.position.y = 0.03; this.group.add(railO);
    const railI = slab(ringShape(this.Ri + 0.28, this.Ri - 0.05), 0.1, [toon(0xd9dfe8), toon(0xd9dfe8)], 0.03); railI.position.y = 0.03; this.group.add(railI);
    // moving chevrons along the belt
    const chevG = new THREE.ShapeGeometry((() => { const s = new THREE.Shape(); s.moveTo(-0.25, -0.35); s.lineTo(0.15, 0); s.lineTo(-0.25, 0.35); s.lineTo(-0.1, 0.35 * 0); s.closePath(); return s; })());
    chevG.rotateX(-Math.PI / 2);
    this.chevs = new THREE.InstancedMesh(chevG, decalMat(0x6b7aa0, 0.8), 54);
    this.chevs.position.y = 0.012;
    this.group.add(this.chevs);
    this.Rm = (this.Ro + this.Ri) / 2;
    this.len = 4 * L + TAU * this.Rm;
    this.dummy = new THREE.Object3D();
    // plates with sushi
    this.plates = [];
    const pcol = [0xff4d6d, 0x3bb6ff, 0xffc93a, 0x6bdc6b, 0xffffff];
    const tops = [0xff8a5c, 0xff3b3b, 0xffe08a, 0x2f2f2f, 0xffa7b8];
    for (let i = 0; i < 5; i++) {
      const p = new THREE.Group();
      const plate = m(new THREE.CylinderGeometry(0.62, 0.45, 0.14, 24), toon(pcol[i]), { cast: true }); plate.position.y = 0.07; p.add(plate);
      const po = new THREE.Mesh(plate.geometry, OUTLINE); po.position.y = 0.07; po.scale.set(1.04, 1.2, 1.04); p.add(po);
      const rice = m(new THREE.CapsuleGeometry(0.17, 0.4, 4, 10), toon(0xffffff), { cast: true }); rice.rotation.z = Math.PI / 2; rice.position.y = 0.3; p.add(rice);
      const fish = m(new THREE.BoxGeometry(0.85, 0.1, 0.42), toon(tops[i]), { cast: true }); fish.position.y = 0.48; p.add(fish);
      if (i === 3) { const egg = m(new THREE.BoxGeometry(0.15, 0.13, 0.46), toon(0x1e2a22)); egg.position.y = 0.4; p.add(egg); fish.material = toon(0xffd84a); }
      this.group.add(p);
      this.plates.push({ g: p, s: i / 5 * this.len, x: 0, z: 0, vx: 0, vz: 0 });
    }
  }
  pathPos(s) {
    const L = this.L, R = this.Rm;
    s = ((s % this.len) + this.len) % this.len;
    // bottom straight (z=-R) left->right, then right arc, top straight right->left, left arc
    if (s < 2 * L) return { x: -L + s, z: -R, a: 0 };
    s -= 2 * L;
    const arc = Math.PI * R;
    if (s < arc) { const t = s / R - Math.PI / 2; return { x: L + Math.cos(t) * R, z: Math.sin(t) * R, a: t + Math.PI / 2 }; }
    s -= arc;
    if (s < 2 * L) return { x: L - s, z: R, a: Math.PI };
    s -= 2 * L;
    const t = s / R + Math.PI / 2; return { x: -L + Math.cos(t) * R, z: Math.sin(t) * R, a: t + Math.PI / 2 };
  }
  dist(x, z) { const c = segClosest(x, z, -this.L, 0, this.L, 0); return c; }
  solid(x, z) { const d = this.dist(x, z).d; return d < this.Ro && d > this.Ri; }
  surfaceVel(x, z, out) {
    const c = this.dist(x, z);
    if (c.d < 0.01) { out.x = out.z = 0; return out; }
    const rx = (x - c.cx) / c.d, rz = (z - c.cz) / c.d;
    // bottom straight: radial (0,-1) -> moves +x, matching pathPos
    const sp = this.curSpeed || this.speed;
    out.x = -rz * sp; out.z = rx * sp;
    return out;
  }
  spawnAt(a) { const p = this.pathPos(a / TAU * this.len); return { x: p.x, z: p.z }; }
  update(dt, M) {
    this.t += dt;
    const sp = this.speed * (1 + M.intensity * 0.6);
    this.curSpeed = sp;
    const n = this.chevs.count;
    for (let i = 0; i < n; i++) {
      const lane = i % 2 ? 0.9 : -0.9;
      const p = this.pathPos(i / n * this.len * 2 + this.t * sp);
      const R = this.Rm + lane;
      // offset sideways from centerline
      const nx = Math.sin(p.a), nz = -Math.cos(p.a);
      this.dummy.position.set(p.x + nx * lane, 0, p.z + nz * lane);
      this.dummy.rotation.set(0, -p.a, 0);
      this.dummy.updateMatrix();
      this.chevs.setMatrixAt(i, this.dummy.matrix);
      void R;
    }
    this.chevs.instanceMatrix.needsUpdate = true;
    for (const pl of this.plates) {
      pl.s += sp * dt;
      const p = this.pathPos(pl.s);
      pl.vx = (p.x - pl.x) / Math.max(dt, 1e-4); pl.vz = (p.z - pl.z) / Math.max(dt, 1e-4);
      pl.x = p.x; pl.z = p.z;
      pl.g.position.set(p.x, 0, p.z); pl.g.rotation.y = -p.a;
    }
  }
  collide(f) { for (const p of this.plates) pushCircle(f, p.x, p.z, 0.62, 0, 0, 0.25); /* plates ride the belt: still in its frame */ }
}

/* ---------------- PARTY CAKE ---------------- */
class Cake extends Arena {
  constructor(def) {
    super(def);
    this.r0 = 2.8; this.r1 = 5.0; this.r2 = 7.4; this.extent = 7.4;
    const g = this.group;
    const sponge = toon(0xf6d49a), sideL = toon(0xfff3e0);
    const center = m(new THREE.CylinderGeometry(this.r0, this.r0, 1.6, 48), sponge); center.position.y = -0.8; g.add(center);
    const ctop = m(new THREE.CylinderGeometry(this.r0 + 0.02, this.r0 + 0.02, 0.16, 48), toon(0x7a4a2e)); ctop.position.y = -0.06; g.add(ctop);
    // big strawberry on top center? (flat star decal instead to keep the middle walkable)
    const star = new THREE.Shape(); for (let i = 0; i <= 10; i++) { const a = i / 10 * TAU + Math.PI / 2, r = i % 2 ? 0.5 : 1.1; i ? star.lineTo(Math.cos(a) * r, Math.sin(a) * r) : star.moveTo(Math.cos(a) * r, Math.sin(a) * r); }
    const sm = m(new THREE.ShapeGeometry(star), decalMat(0xffd23a, 0.9)); sm.rotation.x = -Math.PI / 2; sm.position.y = 0.025; g.add(sm);
    this.slices = [];
    const mk = (ri, ro, a0, a1, frost, ring, idx) => {
      const s = new THREE.Shape();
      const gap = 0.012;
      s.absarc(0, 0, ro, a0 + gap, a1 - gap, false);
      s.absarc(0, 0, ri + 0.02, a1 - gap, a0 + gap, true);
      const grp = new THREE.Group();
      const body = slab(s, 1.5, [sponge, sideL], 0.03); body.position.y = -0.16; grp.add(body);
      const fr = slab(s, 0.14, [toon(frost), toon(frost)], 0.04); grp.add(fr);
      // frosting drips on the outside
      if (ring === 2) for (let k = 0; k < 3; k++) { const a = a0 + (k + 0.5) / 3 * (a1 - a0); const d = m(new THREE.CapsuleGeometry(0.14, rand(0.15, 0.4), 4, 8), toon(frost)); d.position.set(Math.cos(a) * (ro + 0.02), -0.3, Math.sin(a) * (ro + 0.02)); grp.add(d); }
      // sprinkles
      for (let k = 0; k < 6; k++) {
        const a = rand(a0 + 0.05, a1 - 0.05), r = rand(ri + 0.3, ro - 0.3);
        const sp = m(new THREE.CapsuleGeometry(0.035, 0.12, 2, 4), toon([0xff4d6d, 0x3bb6ff, 0xffe14a, 0x6bdc6b, 0xffffff][k % 5]));
        sp.rotation.set(Math.PI / 2, 0, rand(0, TAU)); sp.position.set(Math.cos(a) * r, 0.05, Math.sin(a) * r); grp.add(sp);
      }
      let candle = null;
      if (ring === 2 && idx % 2 === 0) {
        const a = (a0 + a1) / 2, r = (ri + ro) / 2 + 0.3;
        const cg = new THREE.Group();
        const st = m(new THREE.CylinderGeometry(0.16, 0.16, 1.1, 12), toon(idx % 4 ? 0x7ad0ff : 0xff8ab8), { cast: true }); st.position.y = 0.55; cg.add(st);
        const fl = new THREE.Mesh(new THREE.SphereGeometry(0.13, 10, 8), new THREE.MeshBasicMaterial({ color: 0xffb02e })); fl.scale.y = 1.7; fl.position.y = 1.32; cg.add(fl);
        const fl2 = new THREE.Mesh(new THREE.SphereGeometry(0.07, 8, 6), new THREE.MeshBasicMaterial({ color: 0xfff6c0 })); fl2.position.y = 1.28; cg.add(fl2);
        cg.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); grp.add(cg);
        candle = { x: cg.position.x, z: cg.position.z, r: 0.2, flame: fl };
        this.obstacles.push(candle);
      }
      g.add(grp);
      return { grp, ring, a0, a1, state: 'solid', t: 0, vy: 0, candle, spin: rand(-1, 1) };
    };
    this.n1 = 8; this.n2 = 12;
    this.mid = []; this.out = [];
    for (let i = 0; i < this.n1; i++) this.mid.push(mk(this.r0, this.r1, i / this.n1 * TAU, (i + 1) / this.n1 * TAU, 0xfffaf0, 1, i));
    for (let i = 0; i < this.n2; i++) this.out.push(mk(this.r1, this.r2, i / this.n2 * TAU, (i + 1) / this.n2 * TAU, 0xff9ec4, 2, i));
    this.next = 16;
  }
  ang(x, z) { let a = Math.atan2(z, x); if (a < 0) a += TAU; return a; }
  up(s) { return s.state === 'solid' || s.state === 'warn'; }
  solid(x, z) {
    const r = Math.hypot(x, z);
    if (!(r < this.r2)) return false;
    if (r < this.r0) return true;
    if (r > this.r2) return false;
    const a = this.ang(x, z);
    if (r < this.r1) return this.up(this.mid[Math.floor(a / TAU * this.n1) % this.n1]);
    return this.up(this.out[Math.floor(a / TAU * this.n2) % this.n2]);
  }
  danger(x, z, out) {
    out.x = out.z = 0;
    const r = Math.hypot(x, z);
    if (r < this.r0) return out;
    const a = this.ang(x, z);
    const s = r < this.r1 ? this.mid[Math.floor(a / TAU * this.n1) % this.n1] : this.out[Math.floor(a / TAU * this.n2) % this.n2];
    if (s.state === 'warn') { out.x = -x / r * 3; out.z = -z / r * 3; }
    return out;
  }
  spawnAt(a) { const r = 4.6; return { x: Math.cos(a) * r, z: Math.sin(a) * r }; }
  update(dt, M) {
    this.t += dt;
    if (M.active) this.next -= dt;
    if (this.next <= 0) {
      const outs = this.out.filter(s => s.state === 'solid');
      const mids = this.mid.filter(s => s.state === 'solid');
      let pool = outs.length ? outs : mids;
      if (outs.length && outs.length <= 6 && mids.length && Math.random() < 0.35) pool = mids;
      if (pool.length) {
        const s = pool[Math.floor(Math.random() * pool.length)];
        s.state = 'warn'; s.t = 0;
        M.sfx('crack');
      }
      this.next = (outs.length ? 4.0 : 5.5) - M.intensity * 1.6;
    }
    for (const s of [...this.mid, ...this.out]) {
      if (s.candle) s.candle.flame.scale.set(1 + Math.sin(this.t * 17 + s.a0 * 5) * 0.12, 1.7 + Math.sin(this.t * 13 + s.a0) * 0.25, 1);
      if (s.state === 'warn') {
        s.t += dt;
        s.grp.position.set(Math.sin(s.t * 50) * 0.04 * s.t, 0, Math.cos(s.t * 43) * 0.04 * s.t);
        if (Math.random() < dt * 14) { const a = rand(s.a0, s.a1), r = rand(s.ring === 2 ? this.r1 : this.r0, s.ring === 2 ? this.r2 : this.r1); M.parts.spawn(Math.cos(a) * r, 0.1, Math.sin(a) * r, { speed: 1.5, up: 1, size: 0.08, color: 0xf6d49a, life: 0.5, gravity: 10 }); }
        if (s.t > 1.9) {
          s.state = 'fall'; s.t = 0; s.vy = 0;
          if (s.candle) { const i = this.obstacles.indexOf(s.candle); if (i >= 0) this.obstacles.splice(i, 1); }
          M.sfx('crumble'); M.shake(0.2);
          const am = (s.a0 + s.a1) / 2, rm = s.ring === 2 ? (this.r1 + this.r2) / 2 : (this.r0 + this.r1) / 2;
          M.parts.burst(Math.cos(am) * rm, 0, Math.sin(am) * rm, 22, { speed: 3, up: 1, size: 0.14, color: 0xf6d49a, life: 0.9, gravity: 12 });
        }
      } else if (s.state === 'fall') {
        s.t += dt; s.vy -= 22 * dt;
        s.grp.position.y += s.vy * dt;
        const am = (s.a0 + s.a1) / 2;
        s.grp.position.x += Math.cos(am) * dt * 1.5; s.grp.position.z += Math.sin(am) * dt * 1.5;
        if (s.grp.position.y < -12) { s.state = 'gone'; s.grp.visible = false; }
      }
    }
  }
  collide(f) { for (const o of this.obstacles) pushCircle(f, o.x, o.z, o.r); }
}

/* ---------------- WAFFLE IRON ---------------- */
class Waffle extends Arena {
  constructor(def) {
    super(def);
    this.N = 6; this.size = 2.3; this.gap = 0.14; this.cell = this.size + this.gap;
    this.half = (this.N * this.cell - this.gap) / 2; this.extent = this.half * 1.3;
    const tex = canvasTex(256, 256, (x, w, h) => {
      x.fillStyle = '#e9a640'; x.fillRect(0, 0, w, h);
      const n = 4, c = w / n;
      for (let i = 0; i < n; i++) for (let j = 0; j < n; j++) {
        const gr = x.createLinearGradient(i * c, j * c, i * c + c, j * c + c);
        gr.addColorStop(0, '#b8661c'); gr.addColorStop(1, '#d98a2c');
        x.fillStyle = gr; x.fillRect(i * c + 9, j * c + 9, c - 18, c - 18);
      }
      x.strokeStyle = 'rgba(255,230,160,.6)'; x.lineWidth = 3;
      for (let i = 0; i <= n; i++) { x.beginPath(); x.moveTo(i * c + 4, 0); x.lineTo(i * c + 4, h); x.stroke(); x.beginPath(); x.moveTo(0, i * c + 4); x.lineTo(w, i * c + 4); x.stroke(); }
    });
    const topMat = toon(0xffffff, { map: tex });
    const side = toon(0xd48a34), bottom = toon(0x9a5a20);
    const geo = new THREE.BoxGeometry(this.size, 0.9, this.size);
    this.tiles = [];
    for (let i = 0; i < this.N; i++) for (let j = 0; j < this.N; j++) {
      const mats = [side, side, topMat.clone(), bottom, side, side];
      const t = new THREE.Mesh(geo, mats); t.receiveShadow = true;
      const x = -this.half + this.size / 2 + i * this.cell, z = -this.half + this.size / 2 + j * this.cell;
      t.position.set(x, -0.45, z);
      this.group.add(t);
      this.tiles.push({ mesh: t, x, z, state: 'solid', t: 0, i, j, top: mats[2] });
    }
    // butter + syrup puddle (flat decor on the center tile)
    const c = this.tiles[2 * this.N + 2];
    const butter = m(new THREE.BoxGeometry(0.9, 0.18, 0.7), toon(0xfff09a), { cast: true }); butter.position.set(0, 0.54, 0); butter.rotation.y = 0.4; c.mesh.add(butter);
    this.next = 14;
  }
  tileAt(x, z) {
    const i = Math.floor((x + this.half + this.gap / 2) / this.cell), j = Math.floor((z + this.half + this.gap / 2) / this.cell);
    if (i < 0 || j < 0 || i >= this.N || j >= this.N) return null;
    return this.tiles[i * this.N + j];
  }
  solid(x, z) {
    if (Math.abs(x) > this.half || Math.abs(z) > this.half) return false;
    const t = this.tileAt(x, z);
    return !!t && (t.state === 'solid' || t.state === 'warn' || (t.state === 'rise' && t.t > 0.8));
  }
  danger(x, z, out) {
    out.x = out.z = 0;
    const t = this.tileAt(x, z);
    if (t && t.state === 'warn') {
      // push toward the nearest solid neighbor
      let best = null, bd = 1e9;
      for (const n of this.tiles) if (n.state === 'solid') { const d = Math.hypot(n.x - x, n.z - z); if (d < bd) { bd = d; best = n; } }
      if (best) { out.x = (best.x - x) / bd * 3; out.z = (best.z - z) / bd * 3; }
    }
    return out;
  }
  spawnAt(a) { return { x: Math.cos(a) * 4, z: Math.sin(a) * 4 }; }
  update(dt, M) {
    this.t += dt;
    if (M.active) this.next -= dt;
    if (this.next <= 0) {
      this.next = rand(2.8, 3.8) - M.intensity * 1.2;
      const solid = this.tiles.filter(t => t.state === 'solid');
      const k = Math.min(solid.length - 9, 1 + Math.floor(Math.random() * (1.6 + M.intensity * 2)));
      for (let n = 0; n < k; n++) {
        let pick;
        if (Math.random() < 0.45) {
          const alive = M.fighters.filter(f => f.alive && !f.falling);
          const f = alive[Math.floor(Math.random() * alive.length)];
          const t = f && this.tileAt(f.x, f.z);
          if (t && t.state === 'solid') pick = t;
        }
        if (!pick) { const s = this.tiles.filter(t => t.state === 'solid'); pick = s[Math.floor(Math.random() * s.length)]; }
        if (pick) { pick.state = 'warn'; pick.t = 0; }
      }
      if (k > 0) M.sfx('warn');
    }
    for (const t of this.tiles) {
      t.t += dt;
      if (t.state === 'warn') {
        const f = 0.5 + 0.5 * Math.sin(t.t * (12 + t.t * 14));
        t.top.color.setRGB(1, 1 - f * 0.55, 1 - f * 0.65);
        t.mesh.position.x = t.x + Math.sin(t.t * 60) * 0.03 * t.t;
        if (t.t > 1.6) { t.state = 'fall'; t.t = 0; t.vy = 0; t.top.color.setRGB(1, 1, 1); t.mesh.position.x = t.x; M.sfx('drop'); }
      } else if (t.state === 'fall') {
        t.vy -= 25 * dt; t.mesh.position.y += t.vy * dt;
        t.mesh.rotation.x += dt * 0.6;
        if (t.mesh.position.y < -14) { t.state = 'gone'; t.t = 0; t.mesh.visible = false; }
      } else if (t.state === 'gone') {
        if (t.t > 6.5) { t.state = 'rise'; t.t = 0; t.mesh.visible = true; t.mesh.rotation.x = 0; t.mesh.position.y = -6; }
      } else if (t.state === 'rise') {
        const u = Math.min(1, t.t / 1.0);
        t.mesh.position.y = -6 + (5.55) * (1 - (1 - u) ** 3);
        t.top.color.setRGB(1, 1, 0.75 + 0.25 * u);
        if (t.t > 1.0) {
          t.state = 'solid'; t.mesh.position.y = -0.45; t.top.color.setRGB(1, 1, 1);
          // anyone standing on the hole when it rises gets popped up
          for (const f of M.fighters) if (f.alive && f.falling && f.y > -1.2 && Math.abs(f.x - t.x) < this.size / 2 && Math.abs(f.z - t.z) < this.size / 2) { f.falling = false; f.y = 0; f.vy = 6; }
        }
      }
    }
  }
}

/* ---------------- HOT POT SPIN ---------------- */
class HotPot extends Arena {
  constructor(def) {
    super(def);
    this.R = 7.2; this.extent = 7.2; this.safe = 2.3;
    const g = this.group;
    this.table = new THREE.Group(); g.add(this.table);
    const wood = toon(0x9a5a34);
    const top = m(new THREE.CylinderGeometry(this.R, this.R - 0.2, 0.7, 72), wood); top.position.y = -0.35; this.table.add(top);
    const inlay = m(new THREE.RingGeometry(this.R - 0.9, this.R - 0.5, 72), decalMat(0xd8342a, 0.9)); inlay.rotation.x = -Math.PI / 2; inlay.position.y = 0.01; this.table.add(inlay);
    const inlay2 = m(new THREE.RingGeometry(this.safe, this.safe + 0.18, 48), decalMat(0xffd23a, 0.95)); inlay2.rotation.x = -Math.PI / 2; inlay2.position.y = 0.012; this.table.add(inlay2);
    // yin-yang of broth colors in the middle
    const yin = m(new THREE.CircleGeometry(this.safe, 48, 0, Math.PI), decalMat(0xd8342a, 0.85)); yin.rotation.x = -Math.PI / 2; yin.position.y = 0.011; this.table.add(yin);
    const yang = m(new THREE.CircleGeometry(this.safe, 48, Math.PI, Math.PI), decalMat(0xfff1d6, 0.9)); yang.rotation.x = -Math.PI / 2; yang.position.y = 0.011; this.table.add(yang);
    // spokes
    for (let i = 0; i < 8; i++) { const sp = m(new THREE.PlaneGeometry(0.12, this.R - this.safe - 1.2), decalMat(0x6e3a1e, 0.5)); sp.rotation.x = -Math.PI / 2; sp.rotation.z = i / 8 * TAU; const a = i / 8 * TAU, r = (this.R + this.safe) / 2 - 0.4; sp.position.set(Math.sin(a) * -r, 0.011, Math.cos(a) * -r); this.table.add(sp); }
    // little bowls riding on the table (moving obstacles)
    this.bowls = [];
    for (let i = 0; i < 3; i++) {
      const b = new THREE.Group();
      const bowl = m(new THREE.SphereGeometry(0.55, 20, 10, 0, TAU, Math.PI / 2, Math.PI / 2), toon(0xffffff, { side: THREE.DoubleSide }), { cast: true }); bowl.rotation.x = Math.PI; bowl.position.y = 0.5; b.add(bowl);
      const band = m(new THREE.TorusGeometry(0.5, 0.04, 6, 24), toon(0x3b6bd8)); band.rotation.x = Math.PI / 2; band.position.y = 0.35; b.add(band);
      const soup = m(new THREE.CircleGeometry(0.5, 20), toon([0xffb02e, 0x6bdc6b, 0xff6a4a][i])); soup.rotation.x = -Math.PI / 2; soup.position.y = 0.42; b.add(soup);
      const a = i / 3 * TAU + 0.5, r = 5.4;
      b.position.set(Math.cos(a) * r, 0, Math.sin(a) * r); this.table.add(b);
      this.bowls.push({ g: b, a, r, x: 0, z: 0 });
    }
    // chopsticks
    this.sticks = new THREE.Group(); g.add(this.sticks);
    for (const off of [-0.2, 0.2]) {
      const st = m(new THREE.CylinderGeometry(0.11, 0.16, 7.4, 10), toon(0xc8261e), { cast: true }); st.rotation.z = Math.PI / 2; st.position.set(this.safe + 3.6, 0.45, off); this.sticks.add(st);
      const so = new THREE.Mesh(st.geometry, OUTLINE); so.rotation.copy(st.rotation); so.position.copy(st.position); so.scale.set(1.25, 1.01, 1.25); this.sticks.add(so);
      const tip = m(new THREE.CylinderGeometry(0.165, 0.165, 0.8, 10), toon(0xffc93a)); tip.rotation.z = Math.PI / 2; tip.position.set(this.safe + 7.0, 0.45, off); this.sticks.add(tip);
    }
    this.ang = 0; this.stickAng = Math.PI; this.w = 0.3; this.sw = -0.9;
    this.hitCd = new Map();
  }
  solid(x, z) { return x * x + z * z < this.R * this.R; }
  surfaceVel(x, z, out) { out.x = -this.w * z; out.z = this.w * x; return out; }
  spawnAt(a) { return { x: Math.cos(a) * 4.6, z: Math.sin(a) * 4.6 }; }
  stickSeg() { const c = Math.cos(this.stickAng), s = Math.sin(this.stickAng); return [c * this.safe, s * this.safe, c * (this.safe + 7.4), s * (this.safe + 7.4)]; }
  danger(x, z, out) {
    out.x = out.z = 0;
    const r = Math.hypot(x, z);
    if (r < this.safe) return out;
    // angle until the sweep reaches us
    let a = Math.atan2(z, x) - this.stickAng;
    a = ((a % TAU) + TAU) % TAU; // positive = ahead in +angle
    const ahead = this.sw > 0 ? a : TAU - a;
    if (ahead < 0.9) { out.x = -x / r * 2.5; out.z = -z / r * 2.5; } // go inward
    return out;
  }
  update(dt, M) {
    this.t += dt;
    const I = M.active ? M.intensity : 0.2;
    this.w = 0.26 + I * 0.3;
    this.sw = -(0.55 + I * 0.65);
    this.ang += this.w * dt;
    this.stickAng += this.sw * dt;
    this.table.rotation.y = -this.ang;
    this.sticks.rotation.y = -this.stickAng;
    this.sticks.position.y = Math.sin(this.t * 3) * 0.04;
    for (const b of this.bowls) { const a = b.a + this.ang; b.x = Math.cos(a) * b.r; b.z = Math.sin(a) * b.r; }
    for (const [f, t] of this.hitCd) { if (t - dt <= 0) this.hitCd.delete(f); else this.hitCd.set(f, t - dt); }
  }
  collide(f, M) {
    for (const b of this.bowls) pushCircle(f, b.x, b.z, 0.55, -this.w * b.z, this.w * b.x, 0.6);
    if (f.falling || f.y > 0.9) return;
    const [ax, az, bx, bz] = this.stickSeg();
    const c = segClosest(f.x, f.z, ax, az, bx, bz);
    const rad = 0.38 + f.r;
    if (c.d < rad) {
      // sweep direction (tangent)
      const r = Math.hypot(c.cx, c.cz) || 1;
      const sgn = Math.sign(this.sw);
      const tx = -c.cz / r * sgn, tz = c.cx / r * sgn;
      const side = (f.x - c.cx) * tx + (f.z - c.cz) * tz;
      if (side < 0) { f.x = c.cx - tx * rad; f.z = c.cz - tz * rad; return; } // behind the sweep: just block
      f.x = c.cx + tx * rad; f.z = c.cz + tz * rad;
      if (!this.hitCd.has(f)) {
        this.hitCd.set(f, 1.4);
        const sp = Math.abs(this.sw) * r;
        M.hit(f, tx * (3.4 + sp * 0.6), tz * (3.4 + sp * 0.6), 2.6, 8, null, 'stick');
      }
    }
  }
}

const KINDS = { pan: Pan, board: Board, sushi: Sushi, cake: Cake, waffle: Waffle, hotpot: HotPot };
export function makeArena(def) { return new KINDS[def.id](def); }

/* ---------------- ENVIRONMENT (liquid bowl, garnish) ---------------- */
export class Environment {
  constructor(scene) {
    this.group = new THREE.Group(); scene.add(this.group);
    const geo = new THREE.PlaneGeometry(90, 90, 46, 46); geo.rotateX(-Math.PI / 2);
    this.base = Float32Array.from(geo.attributes.position.array);
    this.liquidMat = new THREE.MeshToonMaterial({ color: 0xe08a2c, gradientMap: gradientMap() });
    this.liquid = new THREE.Mesh(geo, this.liquidMat);
    this.liquid.position.y = -3; this.liquid.receiveShadow = true;
    this.group.add(this.liquid);
    // bowl rim + wall
    this.rimMat = toon(0x6b4a3a);
    const rim = new THREE.Mesh(new THREE.TorusGeometry(30, 1.5, 12, 96), this.rimMat); rim.rotation.x = Math.PI / 2; rim.position.y = -2.4; this.group.add(rim);
    const wall = new THREE.Mesh(new THREE.CylinderGeometry(31.4, 31.4, 30, 64, 1, true), this.rimMat); wall.position.y = -17.4; this.group.add(wall);
    // garnish
    this.garnish = [];
    const tor = new THREE.TorusGeometry(0.32, 0.12, 6, 14); tor.rotateX(Math.PI / 2);
    const box = new THREE.BoxGeometry(0.6, 0.4, 0.6);
    const sph = new THREE.SphereGeometry(0.3, 10, 8);
    this.gMeshes = [
      new THREE.InstancedMesh(tor, toon(0x6bcf55), 26),
      new THREE.InstancedMesh(box, toon(0xfff6e0), 14),
      new THREE.InstancedMesh(sph, toon(0xff5a3a), 18),
    ];
    this.gMeshes.forEach(x => { x.frustumCulled = false; this.group.add(x); });
    this.items = [];
    this.gMeshes.forEach((im, k) => { for (let i = 0; i < im.count; i++) { const a = rand(0, TAU), r = rand(9, 27); this.items.push({ im, i, x: Math.cos(a) * r, z: Math.sin(a) * r, ph: rand(0, TAU), rot: rand(0, TAU), k }); } });
    this.dummy = new THREE.Object3D();
    this.t = 0;
  }
  setTheme(def) {
    this.liquidMat.color.set(def.liquid);
    this.rimMat.color.set(def.rim);
    const G = { pan: [0x6bcf55, 0xfff6e0, 0xff5a3a], board: [0x6bcf55, 0xf2f2f2, 0x2a2a2a], sushi: [0x2f6b3a, 0xfffdf3, 0xff9a5a],
      cake: [0xffffff, 0xffc0dc, 0xff4d6d], waffle: [0x4a6bff, 0xfff09a, 0x5a2a6a], hotpot: [0x6bcf55, 0xfff1d6, 0xff2a1a] }[def.id];
    this.gMeshes.forEach((im, k) => im.material.color.set(G[k]));
  }
  update(dt) {
    this.t += dt;
    const p = this.liquid.geometry.attributes.position, b = this.base, t = this.t;
    for (let i = 0; i < p.count; i++) {
      const x = b[i * 3], z = b[i * 3 + 2];
      p.array[i * 3 + 1] = Math.sin(x * 0.35 + t * 1.3) * 0.12 + Math.cos(z * 0.3 + t * 1.1) * 0.12;
    }
    p.needsUpdate = true;
    this.liquid.geometry.computeVertexNormals();
    const d = this.dummy;
    for (const it of this.items) {
      const y = -2.9 + Math.sin(t * 1.2 + it.ph) * 0.12;
      it.x += Math.sin(t * 0.2 + it.ph) * dt * 0.15;
      d.position.set(it.x, y, it.z); d.rotation.set(Math.sin(t + it.ph) * 0.2, it.rot + t * 0.1, 0); d.updateMatrix();
      it.im.setMatrixAt(it.i, d.matrix);
    }
    this.gMeshes.forEach(x => x.instanceMatrix.needsUpdate = true);
  }
}
