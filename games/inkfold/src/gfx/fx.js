// Effects: particles, ground decals and telegraphs, slash arcs, and the screen-space layer for numbers and bars.
import * as THREE from 'three';
import { U } from './uniforms.js';
import { FOLD } from './shaders.js';
import { particleAtlas, CELLS, F } from './atlas.js';
import { TAU, clamp, lerp, pick } from '../core/math.js';
import { view } from '../core/view.js';
export { F };

const MAXP = 900, MAXD = 160, MAXQ = 700;
const PREMUL = { transparent: true, depthWrite: false, blending: THREE.CustomBlending, blendEquation: THREE.AddEquation, blendSrc: THREE.OneFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor };
const inst = (g, name, n, size) => { const a = new THREE.InstancedBufferAttribute(new Float32Array(n * size), size); a.setUsage(THREE.DynamicDrawUsage); g.setAttribute(name, a); return a; };
const quadGeo = () => { const g = new THREE.InstancedBufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute([-0.5, -0.5, 0, 0.5, -0.5, 0, 0.5, 0.5, 0, -0.5, 0.5, 0], 3)); g.setIndex([0, 1, 2, 0, 2, 3]); g.instanceCount = 0; g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e9); return g; };
const rgb = new THREE.Color(); const colCache = new Map();
export const C3 = (h) => { let c = colCache.get(h); if (!c) { rgb.set(h).convertLinearToSRGB(); c = [rgb.r, rgb.g, rgb.b]; colCache.set(h, c); } return c; };

const SIDE = [0, 1, -1, 0.5, -0.5];
export class Particles {
  constructor(scene) {
    const g = quadGeo(); this.aP = inst(g, 'ip', MAXP, 4); this.aC = inst(g, 'ic', MAXP, 4); this.aR = inst(g, 'ir', MAXP, 4); this.live = []; this.pool = []; this.now = []; this.amb = null; this.scale = 1;
    const m = new THREE.ShaderMaterial({ ...PREMUL, uniforms: { ...U, tex: { value: particleAtlas() } },
      vertexShader: `${FOLD} attribute vec4 ip, ic, ir; varying vec2 vUv; varying vec4 vC; varying float vA; void main(){ float c = cos(ir.x), s = sin(ir.x); vec2 q = position.xy * vec2(max(1.0, abs(ir.w)), 1.0); q = vec2(q.x * c - q.y * s, q.x * s + q.y * c) * ip.w; vec3 up = ir.w < 0.0 ? vec3(0.0, 0.0, -1.0) : vec3(viewMatrix[0][1], viewMatrix[1][1], viewMatrix[2][1]); vec3 w = ip.xyz + vec3(q.x, 0.0, 0.0) + up * q.y;
        float f = floor(ir.y + 0.5); vUv = (vec2(mod(f, ${CELLS}.0), floor(f / ${CELLS}.0)) + vec2(position.x + 0.5, 0.5 - position.y)) / ${CELLS}.0; vC = ic; vA = ir.z; vec4 v = viewMatrix * vec4(w, 1.0); v.z += ir.w < 0.0 ? 0.05 : 0.6; gl_Position = projectionMatrix * v; }`,
      fragmentShader: `precision highp float; uniform sampler2D tex; varying vec2 vUv; varying vec4 vC; varying float vA; void main(){ vec4 t = texture(tex, vUv); float a = t.a * vC.a; if (a < 0.01) discard; gl_FragColor = vec4(t.rgb * vC.rgb * a, a * (1.0 - vA)); }` });
    this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 20; scene.add(this.mesh);
  }
  // o: x y z vx vy vz life size size1 color a rot vr f(rame) add grav drag flat stretch fade
  add(o) { if (this.live.length >= MAXP - 60) return null; const p = this.pool.pop() || {}; p.x = o.x; p.y = o.y; p.z = o.z; p.vx = o.vx || 0; p.vy = o.vy || 0; p.vz = o.vz || 0; p.t = 0; p.life = o.life || 0.6; p.s0 = o.size ?? 0.4; p.s1 = o.size1 ?? p.s0; const c = o.color === undefined ? WHITE : Array.isArray(o.color) ? o.color : C3(o.color); p.r = c[0]; p.g = c[1]; p.b = c[2]; const c1 = o.color1 === undefined ? c : C3(o.color1); p.r1 = c1[0]; p.g1 = c1[1]; p.b1 = c1[2]; p.a = o.a ?? 1; p.rot = o.rot ?? 0; p.vr = o.vr ?? 0; p.f = o.f ?? 0; p.add = o.add ?? 0; p.gr = o.grav ?? 0; p.dr = o.drag ?? 0; p.flat = o.flat ? 1 : 0; p.st = o.stretch ?? 1; p.fi = o.fadeIn ?? 0.08; p.fo = o.fadeOut ?? 0.5; p.floor = o.floor ?? -99; p.along = o.along ? 1 : 0; p.seek = o.seek || null; p.dl = o.delay || 0; this.live.push(p); return p; }
  put(x, y, z, size, f, color, a = 1, rot = 0, add = 0, st = 1) { const c = C3(color); this.now.push(x, y, z, size, c[0], c[1], c[2], a, rot, f, add, st); }
  burst(n, o, fn) { n = Math.max(1, Math.round(n * this.scale)); for (let i = 0; i < n; i++) { const q = { ...o }; fn(q, i, n); this.add(q); } }
  ambient(kind) { this.amb = kind; this.aList = []; if (!kind) return; const n = Math.round(kind.n * (0.5 + 0.5 * this.scale)); for (let i = 0; i < n; i++) this.aList.push({ x: Math.random(), y: Math.random(), z: Math.random(), r: Math.random() * TAU, s: 0.7 + Math.random() * 0.6, p: Math.random() * TAU, f: pick(kind.f), c: C3(pick(kind.c)) }); }
  update(dt, focus) {
    const P = this.aP.array, C = this.aC.array, R = this.aR.array, L = this.live; let n = 0, w = 0;
    for (let i = 0; i < L.length; i++) {
      const p = L[i]; if (p.dl > 0) { p.dl -= dt; L[w++] = p; continue; } p.t += dt; if (p.t >= p.life) { this.pool.push(p); continue; } L[w++] = p; const k = Math.exp(-p.dr * dt); p.vx *= k; p.vz *= k; p.vy = p.vy * k - p.gr * dt; p.x += p.vx * dt; p.y += p.vy * dt; p.z += p.vz * dt; if (p.y < p.floor) { p.y = p.floor; p.vy = -p.vy * 0.35; p.vx *= 0.6; p.vz *= 0.6; p.vr *= 0.5; } p.rot += p.vr * dt;
      if (p.seek && p.t > p.life * 0.35) { const q = p.seek, e = (p.t / p.life - 0.35) / 0.65, m = Math.min(1, e * e * dt * 26); p.x += (q.x - p.x) * m; p.y += (q.y + 1 - p.y) * m; p.z += (q.z - p.z) * m; }
      const u = p.t / p.life, o = n * 4; P[o] = p.x; P[o + 1] = p.y; P[o + 2] = p.z; P[o + 3] = lerp(p.s0, p.s1, u); C[o] = lerp(p.r, p.r1, u); C[o + 1] = lerp(p.g, p.g1, u); C[o + 2] = lerp(p.b, p.b1, u); C[o + 3] = p.a * Math.min(1, u / p.fi) * Math.min(1, (1 - u) / p.fo); R[o] = p.along ? Math.atan2(p.vy * 0.75 - p.vz * 0.7, p.vx) : p.rot; R[o + 1] = p.f; R[o + 2] = p.add; R[o + 3] = p.flat ? -p.st : p.st; n++;
    }
    L.length = w; const Q = this.now; for (let i = 0; i < Q.length && n < MAXP; i += 12) { const o = n * 4; for (let k = 0; k < 4; k++) { P[o + k] = Q[i + k]; C[o + k] = Q[i + 4 + k]; R[o + k] = Q[i + 8 + k]; } n++; } Q.length = 0;
    if (this.amb && this.aList) { const A = this.amb, t = U.uTime.value, W = 34, D = 30, H = 11; for (const a of this.aList) { a.x = (a.x + (A.vx * dt + Math.sin(t * 0.7 + a.p) * A.sway * dt) / W + 1) % 1; a.z = (a.z + (A.vz * dt) / D + 1) % 1; a.y = (a.y + (A.vy * dt) / H + 1) % 1; const bx = focus.x + mod(a.x * W - focus.x, W) - W / 2, bz = focus.z + mod(a.z * D - focus.z, D) - D / 2; const o = n * 4; P[o] = bx; P[o + 1] = a.y * H + 0.2; P[o + 2] = bz; P[o + 3] = A.size * a.s; const e = Math.min(1, Math.min(a.y, 1 - a.y) * 7); C[o] = a.c[0]; C[o + 1] = a.c[1]; C[o + 2] = a.c[2]; C[o + 3] = A.a * e * (A.blink ? 0.4 + 0.6 * Math.abs(Math.sin(t * 1.3 + a.p)) : 1); R[o] = A.rot ?? a.r + t * A.spin * (a.p > 3 ? 1 : -1) + Math.sin(t * 1.4 + a.p) * 0.6; R[o + 1] = a.f; R[o + 2] = A.add || 0; R[o + 3] = A.st || 1; n++; if (n >= MAXP) break; } }
    this.mesh.geometry.instanceCount = n; for (const a of [this.aP, this.aC, this.aR]) { a.clearUpdateRanges(); a.addUpdateRange(0, n * 4); a.needsUpdate = true; }
  }
  clear() { this.live.length = 0; }
}
const WHITE = [1, 1, 1]; const mod = (a, n) => ((a % n) + n) % n;

// Decal kinds understood by the shader
export const D = { shadow: 0, ring: 1, circle: 2, cone: 3, rect: 4, magic: 5, pool: 6, crack: 7, glow: 8, arrow: 9, web: 10 };
export class Decals {
  constructor(scene) {
    const g = quadGeo(); this.aP = inst(g, 'ip', MAXD, 4); this.aS = inst(g, 'is2', MAXD, 4); this.aC = inst(g, 'ic', MAXD, 4); this.list = []; this.n = 0;
    const m = new THREE.ShaderMaterial({ ...PREMUL, polygonOffset: true, polygonOffsetFactor: -1, polygonOffsetUnits: -6, uniforms: { ...U },
      vertexShader: `${FOLD} attribute vec4 ip, is2, ic; varying vec2 vP; varying vec4 vC; varying vec4 vS; void main(){ float c = cos(ip.w), s = sin(ip.w), vF = foldAt(ip.xz); float k = floor(is2.z + 0.5); vec2 h = k == 3.0 ? vec2(is2.x) : is2.xy; vP = position.xy * 2.0; vec2 q = vP * h; if (k == 4.0) q.x += h.x; vec2 w = ip.xz + vec2(q.x * s + q.y * c, q.x * c - q.y * s); vC = ic; vS = is2; float y = ip.y * (1.0 - vF) + 0.05; vec4 v = viewMatrix * vec4(w.x, y, w.y, 1.0); gl_Position = projectionMatrix * v; }`,
      // local x runs forward, y sideways; vP is -1..1
      fragmentShader: `precision highp float; uniform float uTime; uniform sampler2D uNoise; varying vec2 vP; varying vec4 vC; varying vec4 vS; float h1(float x) { return fract(sin(x * 12.9898) * 4375.85); }
        // Broken ground: jagged cracks run outwards from the middle, fork, and thin out before the rim.
        float split(vec2 p, float r, float t, float sd) {
          vec2 q = vec2(t * 8.0, log(r + 0.07) * 1.7 + sd) + (texture(uNoise, p * 0.21 + sd * 0.13).rg - 0.5) * vec2(0.9, 0.5), c = floor(q); float f1 = 9.0, f2 = 9.0;
          for (int j = -1; j < 2; j++) for (int i = -1; i < 2; i++) { vec2 n = c + vec2(float(i), float(j)), m = vec2(mod(n.x, 8.0), n.y); vec2 h = fract(sin(vec2(dot(m, vec2(12.71, 31.17)), dot(m, vec2(26.95, 18.33))) + sd) * 4375.85); float d = length(q - n - 0.12 - 0.76 * h); if (d < f1) { f2 = f1; f1 = d; } else f2 = min(f2, d); }
          float w = 0.17 * (1.0 - smoothstep(0.1, 0.9, r + (h1(sd + floor(t * 8.0)) - 0.5) * 0.3)); return max((1.0 - smoothstep(w * 0.4, w + 0.001, f2 - f1)) * step(0.012, w), (1.0 - smoothstep(0.0, 0.5, r)) * 0.3);
        }
        void main(){ int k = int(vS.z + 0.5); float r = length(vP), g = vS.w, a = 0.0, add = 0.0; vec3 c = vC.rgb; float px = fwidth(r) * 1.2; float an = atan(vP.y, vP.x);
          if (k == 0) { a = smoothstep(1.0, 0.35, r) * vC.a; }
          else if (k == 1) { float e = 1.0 - smoothstep(0.05, 0.05 + px, abs(r - 0.88)); a = e * step(0.35, fract(an * 1.2732 + uTime * 0.35)) * vC.a; }
          else if (k == 2) { float e = 1.0 - smoothstep(0.03, 0.03 + px, abs(r - 0.95)); float fl = step(r, 0.95) * (0.2 + 0.1 * step(0.5, fract((vP.x + vP.y) * vS.x * 0.7 - uTime * 0.6))); float gr = step(r, g * 0.95) * (0.3 + 0.35 * r); a = max(e, max(fl, gr)) * vC.a; }
          else if (k == 3) { float ha = vS.y; float in1 = step(abs(an), ha) * step(r, 0.97); float edge = in1 * max(step(0.93, r), step(ha - 0.035 / max(r, 0.2), abs(an))); float fl = in1 * (0.2 + 0.1 * step(0.5, fract(r * vS.x * 0.8 - uTime * 0.8))); float gr = in1 * step(r, g) * (0.3 + 0.35 * r); a = max(edge, max(fl, gr)) * vC.a; }
          else if (k == 4) { float x = vP.x * 0.5 + 0.5; vec2 m = vec2((1.0 - abs(vP.x)) * vS.x, (1.0 - abs(vP.y)) * vS.y); float edge = step(min(m.x, m.y), 0.12); float fl = 0.2 + 0.1 * step(0.5, fract(x * vS.x * 0.7 - uTime * 0.9 + abs(vP.y) * 0.4)); float gr = step(x, g) * (0.3 + 0.35 * x); a = max(edge, max(fl, gr)) * vC.a; }
          else if (k == 5) { float t = uTime * 0.8; float e = 1.0 - smoothstep(0.02, 0.02 + px, min(abs(r - 0.94), abs(r - 0.7))); float tk = step(0.72, r) * step(r, 0.92) * step(0.6, fract((an + t) * 2.8648)) * step(0.4, fract(r * 9.0)); float t2 = -t * 1.3; float tri = 1e9; for (int i = 0; i < 3; i++) { float q = t2 + float(i) * 2.0944; tri = min(tri, 0.35 - dot(vP, vec2(cos(q), sin(q)))); } float t3 = 1.0 - smoothstep(0.018, 0.018 + px, abs(tri)); a = clamp(e + tk * 0.8 + t3 * step(r, 0.71) + 0.16 * step(r, 0.94), 0.0, 1.0) * vC.a; add = 0.7; }
          else if (k == 6) { float n = texture(uNoise, vP * 0.12 + vec2(vS.w)).r; float e = 0.72 + (n - 0.5) * 0.55; a = (1.0 - smoothstep(e - 0.03, e, r)) * vC.a; c = mix(c, c * 2.2 + 0.05, smoothstep(e - 0.16, e - 0.03, r) * 0.7); }
          else if (k == 7) { a = split(vP, r, an / 6.28318 + 0.5, floor(vS.w * 61.0)) * vC.a; }
          else if (k == 8) { a = pow(max(0.0, 1.0 - r), 1.6) * vC.a; add = 1.0; }
          else if (k == 10) { float n = 11.0, sd = floor(vS.w * 61.0), u = (an / 6.28318 + 0.5) * n, i = floor(u); float s0 = i + h1(mod(i, n) + sd) * 0.6, s1; if (u < s0) { i -= 1.0; s0 = i + h1(mod(i + n, n) + sd) * 0.6; } s1 = i + 1.0 + h1(mod(i + 1.0 + n, n) + sd) * 0.6; float t = (u - s0) / (s1 - s0), q = min(u - s0, s1 - u) * 0.5712 * r, id = mod(i + n, n); float sp = (1.0 - smoothstep(0.007, 0.007 + px, q)) * step(r, 0.82 + 0.18 * h1(id * 3.1 + sd)); float rr = r / (1.0 - 0.62 * t * (1.0 - t)), m = rr * 6.6 + h1(id * 1.7 + sd) * 0.22, f = abs(fract(m) - 0.5) / 6.6; float th = (1.0 - smoothstep(0.005, 0.005 + px, f)) * step(rr, 0.96) * step(0.1, h1(id * 7.3 + floor(m) * 2.9 + sd)); a = max(max(sp, th * 0.82), 0.13 * (1.0 - r)) * vC.a; }
          else { float x = vP.x * 0.5 + 0.5; float w = fract(x * 3.0 - uTime * 1.4); float ch = step(abs(w - 0.5 + abs(vP.y) * 0.35), 0.14); a = ch * vC.a * smoothstep(0.0, 0.2, x) * smoothstep(1.0, 0.8, x); }
          if (a < 0.01) discard; gl_FragColor = vec4(c * a, a * (1.0 - add)); }` });
    this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false; this.mesh.renderOrder = 5; scene.add(this.mesh);
  }
  // Immediate mode: call put() every frame for things that move with an actor.
  put(k, x, y, z, rot, sx, sy, prog, color, a) { if (this.n >= MAXD) return; const o = this.n * 4, c = C3(color); this.aP.array.set([x, y, z, rot], o); this.aS.array.set([sx, sy, k, prog], o); this.aC.array[o] = c[0]; this.aC.array[o + 1] = c[1]; this.aC.array[o + 2] = c[2]; this.aC.array[o + 3] = a; this.n++; }
  // Timed: lives by itself. grow > 0 scales up over its life; fill = true drives the progress from 0 to 1.
  add(o) { const d = { k: D.circle, x: 0, y: 0, z: 0, rot: 0, sx: 1, sy: 1, life: 1, t: 0, color: 0xff5040, a: 0.85, fill: true, grow: 0, fadeIn: 0.1, fadeOut: 0.12, prog: 0, ...o }; this.list.push(d); return d; }
  begin() { this.n = 0; }
  update(dt) {
    let w = 0; for (const d of this.list) { d.t += dt; if (d.dead || d.t >= d.life) continue; this.list[w++] = d; if (d.follow) { d.x = d.follow.x; d.y = d.follow.gy ?? d.follow.y; d.z = d.follow.z; } const u = d.t / d.life, s = d.grow ? lerp(d.grow, 1, 1 - (1 - u) ** 3) : 1; this.put(d.k, d.x, d.y, d.z, d.rot, d.sx * s, d.k === D.cone ? d.sy : d.sy * s, d.fill ? u : d.prog, d.color, d.a * Math.min(1, d.t / d.fadeIn) * Math.min(1, (d.life - d.t) / d.fadeOut)); } this.list.length = w;
    const n = this.n; this.mesh.geometry.instanceCount = n; for (const a of [this.aP, this.aS, this.aC]) { a.clearUpdateRanges(); a.addUpdateRange(0, n * 4); a.needsUpdate = true; }
  }
  clear() { this.list.length = 0; }
}

// Crescent slashes: a ring sector whose bright edge sweeps along the arc.
export class Slashes {
  constructor(scene, n = 14) {
    const seg = 28, p = [], ix = []; for (let i = 0; i <= seg; i++) for (let j = 0; j < 2; j++) p.push(i / seg, j, 0); for (let i = 0; i < seg; i++) { const a = i * 2; ix.push(a, a + 1, a + 2, a + 2, a + 1, a + 3); } const g = new THREE.BufferGeometry(); g.setAttribute('position', new THREE.Float32BufferAttribute(p, 3)); g.setIndex(ix); g.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e9);
    this.items = []; for (let i = 0; i < n; i++) { const m = new THREE.ShaderMaterial({ ...PREMUL, side: THREE.DoubleSide, uniforms: { ...U, uA: { value: new THREE.Vector4() }, uP: { value: new THREE.Vector4() }, uC: { value: new THREE.Color() }, uC2: { value: new THREE.Color() } },
      vertexShader: 'uniform vec4 uA; varying vec2 vU; void main(){ float t = position.x, a = mix(uA.x, uA.y, t); float w = sin(3.1416 * clamp(t * 0.92 + 0.04, 0.0, 1.0)); float r = mix(uA.w - (uA.w - uA.z) * (0.25 + 0.75 * w), uA.w, position.y); vU = vec2(t, position.y); gl_Position = projectionMatrix * modelViewMatrix * vec4(sin(a) * r, 0.0, cos(a) * r, 1.0); }',
      fragmentShader: `precision highp float; uniform vec4 uP; uniform vec3 uC, uC2; uniform float uTime; uniform sampler2D uNoise; varying vec2 vU; void main(){ float h = uP.x; float d = h - vU.x; float body = smoothstep(0.0, 0.05, d) * (1.0 - smoothstep(uP.y * 0.4, uP.y, d)); float n = texture(uNoise, vec2(vU.x * 0.35 + uP.w, vU.y * 0.16)).b; float edge = smoothstep(0.0, 0.55, vU.y) * (1.0 - smoothstep(0.93, 1.0, vU.y)); float a = body * edge * smoothstep(0.18, 0.55, n + vU.y * 0.55) * uP.z; vec3 c = mix(uC2, uC, smoothstep(0.35, 0.9, vU.y)); c = mix(c, vec3(1.0), smoothstep(0.72, 0.95, vU.y) * 0.8); if (a < 0.02) discard; gl_FragColor = vec4(c * a, a * 0.55); }` }); const q = new THREE.Mesh(g, m); q.visible = false; q.frustumCulled = false; q.renderOrder = 15; q.rotation.order = 'YXZ'; scene.add(q); this.items.push({ q, m, t: 9, life: 1 }); }
  }
  // yaw: facing; from/to: swing angles around it; tilt and roll lean the blade's plane.
  add({ x, y, z, yaw = 0, from = -1.4, to = 1.4, r0 = 0.9, r1 = 2.6, life = 0.26, color = 0xffffff, color2 = 0x88bbff, tilt = 0, roll = 0, tail = 0.75, a = 1, follow = null }) { const s = this.items.reduce((m, i) => (i.t / i.life > m.t / m.life ? i : m)); s.t = 0; s.life = life; s.follow = follow; s.off = [x, y, z]; const u = s.m.uniforms; u.uA.value.set(from, to, r0, r1); u.uP.value.set(0, tail, a, Math.random()); const c = C3(color), d = C3(color2); u.uC.value.setRGB(c[0], c[1], c[2], THREE.LinearSRGBColorSpace); u.uC2.value.setRGB(d[0], d[1], d[2], THREE.LinearSRGBColorSpace); s.q.position.set(x, y, z); s.q.rotation.set(tilt, yaw, roll); s.q.visible = true; return s; }
  update(dt) { for (const s of this.items) { if (!s.q.visible) continue; s.t += dt; const u = s.t / s.life; if (u >= 1) { s.q.visible = false; continue; } if (s.follow) s.q.position.set(s.follow.x + s.off[0], s.follow.y + s.off[1], s.follow.z + s.off[2]); s.m.uniforms.uP.value.x = (1 - (1 - u) ** 2.4) * (1 + s.m.uniforms.uP.value.y); } }
}

// Screen-space quads: damage numbers, health bars, quest markers. Drawn after the picture is composed.
export class Overlay {
  constructor(engine) {
    this.e = engine; const cv = (this.cv = document.createElement('canvas')); cv.width = 1024; cv.height = 1024; this.g = cv.getContext('2d', { willReadFrequently: false }); this.tex = new THREE.CanvasTexture(cv); this.tex.flipY = false; this.tex.generateMipmaps = false; this.tex.minFilter = THREE.LinearFilter; this.map = new Map(); this.cx = 0; this.cy = 0; this.rowH = 0; this.pops = [];
    const g = quadGeo(); this.aP = inst(g, 'ip', MAXQ, 4); this.aU = inst(g, 'iu', MAXQ, 4); this.aC = inst(g, 'ic', MAXQ, 4); this.aR = inst(g, 'ir', MAXQ, 1); this.n = 0;
    const m = new THREE.ShaderMaterial({ transparent: true, depthTest: false, depthWrite: false, uniforms: { tex: { value: this.tex }, res: { value: new THREE.Vector2(1, 1) } }, vertexShader: 'attribute vec4 ip, iu, ic; attribute float ir; uniform vec2 res; varying vec2 vUv; varying vec4 vC; void main(){ float c = cos(ir), s = sin(ir); vec2 q = position.xy * ip.zw; q = vec2(q.x * c - q.y * s, q.x * s + q.y * c); vec2 p = (ip.xy + vec2(q.x, -q.y)) / res * 2.0 - 1.0; gl_Position = vec4(p.x, -p.y, 0.0, 1.0); vUv = iu.xy + vec2(position.x + 0.5, 0.5 - position.y) * iu.zw; vC = ic; }', fragmentShader: 'precision mediump float; uniform sampler2D tex; varying vec2 vUv; varying vec4 vC; void main(){ vec4 t = texture2D(tex, vUv) * vC; if (t.a < 0.01) discard; gl_FragColor = t; }' });
    this.mesh = new THREE.Mesh(g, m); this.mesh.frustumCulled = false; engine.over.add(this.mesh); this.glyph('\u0000'); this.tmp = {};
  }
  // Draws a string into the atlas once and remembers where it is.
  glyph(s) {
    let q = this.map.get(s); if (q) return q; const g = this.g; let w, h;
    if (s === '\u0000') { w = h = 8; }
    else { g.font = `56px Jua, 'Apple SD Gothic Neo', 'Noto Sans KR', sans-serif`; const mt = g.measureText(s); w = Math.ceil(mt.width) + 18; h = 72; this.reserve(w, h); g.save(); g.translate(this.cx + 9, this.cy + 54); g.lineJoin = 'round'; g.lineWidth = 12; g.strokeStyle = '#2a1a22'; g.strokeText(s, 0, 0); g.fillStyle = '#fff'; g.fillText(s, 0, 0); g.restore(); q = { u: this.cx, v: this.cy, w, h, dw: w / h, dh: 1 }; }
    if (!q) { this.reserve(w, h); g.fillStyle = '#fff'; g.fillRect(this.cx, this.cy, w, h); q = { u: this.cx + 2, v: this.cy + 2, w: 4, h: 4, dw: 1, dh: 1 }; } this.cx += w + 2; this.rowH = Math.max(this.rowH, h); this.map.set(s, q); this.tex.needsUpdate = true; return q;
  }
  reserve(w, h) { if (this.cx + w > 1024) { this.cx = 0; this.cy += this.rowH + 2; this.rowH = 0; } if (this.cy + h > 1024) { this.map.clear(); this.g.clearRect(0, 0, 1024, 1024); this.cx = this.cy = this.rowH = 0; this.glyph('\u0000'); } }
  quad(q, x, y, w, h, c, a, rot = 0) { if (this.n >= MAXQ) return; const o = this.n * 4; this.aP.array[o] = x; this.aP.array[o + 1] = y; this.aP.array[o + 2] = w; this.aP.array[o + 3] = h; this.aU.array[o] = q.u / 1024; this.aU.array[o + 1] = q.v / 1024; this.aU.array[o + 2] = q.w / 1024; this.aU.array[o + 3] = q.h / 1024; this.aC.array[o] = c[0]; this.aC.array[o + 1] = c[1]; this.aC.array[o + 2] = c[2]; this.aC.array[o + 3] = a; this.aR.array[this.n] = rot; this.n++; }
  rect(x, y, w, h, color, a = 1) { this.quad(this.map.get('\u0000'), x + w / 2, y + h / 2, w, h, C3(color), a); }
  text(s, x, y, size, color, a = 1, rot = 0, split = false) { // centred, in CSS pixels
    const gl = (split ? s.split('') : [s]).map((p) => this.glyph(p)), W = (q) => (q.dw - 0.2) * size * 1.28; let tw = 0; for (const q of gl) tw += W(q); let cx = x - tw / 2; const c = C3(color), cs = Math.cos(rot), sn = Math.sin(rot); for (const q of gl) { const w = W(q), dx = cx + w / 2 - x; this.quad(q, x + dx * cs, y - dx * sn, q.dw * size * 1.28, size * 1.28, c, a, rot); cx += w; } return tw; }
  // Numbers that come quickly after each other stand side by side, words stack up above them.
  pop(s, wx, wy, wz, { color = 0xffffff, size = 22, life = 0.8, rise = 1.6, split = true, big = 0, dx } = {}) {
    if (this.pops.length > 60) this.pops.shift(); let n = 0; for (const p of this.pops) if (p.split === split && p.t < (split ? 0.34 : 0.6) && Math.abs(p.wx - wx) < 1.1 && Math.abs(p.z - wz) < 1.1) n++; const wide = String(s).length * size * 0.0135;
    this.pops.push({ s: String(s), wx, x: wx + (dx ?? (split ? SIDE[n % 5] * (0.34 + wide) : 0)), y: wy + (split ? (n > 2 ? 0.3 : 0) : Math.min(3, n) * 0.62 + 0.25), z: wz, vx: split ? SIDE[n % 5] * 0.8 : 0, t: 0, life, rise, color, size, split, big });
  }
  begin() { this.n = 0; }
  update(dt) {
    const v = this._v || (this._v = new THREE.Vector3()), o = this.tmp, sc = Math.min(view.h, view.w) / 390; let w = 0;
    for (const p of this.pops) { p.t += dt; if (p.t >= p.life) continue; this.pops[w++] = p; const u = p.t / p.life, e = 1 - (1 - u) ** 3; v.set(p.x + p.vx * e * 0.5, p.y + p.rise * e, p.z); this.e.project(v, o); if (o.behind) continue; const k = p.t < 0.12 ? 0.5 + (p.t / 0.12) * (0.9 + p.big) : 1 + p.big * Math.max(0, 1 - (p.t - 0.12) / 0.12) * 0.9; this.text(p.s, o.x, o.y, p.size * sc * k, p.color, clamp((1 - u) * 3.2), 0, p.split); } this.pops.length = w;
    this.mesh.material.uniforms.res.value.set(view.w, view.h); const n = this.n; this.mesh.geometry.instanceCount = n; for (const a of [this.aP, this.aU, this.aC]) { a.clearUpdateRanges(); a.addUpdateRange(0, n * 4); a.needsUpdate = true; } this.aR.clearUpdateRanges(); this.aR.addUpdateRange(0, n); this.aR.needsUpdate = true;
  }
}
