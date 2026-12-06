// Sky, distant mountains, snowfall, stars, aurora, lights: everything that sets the mood,
// blended between biomes by distance.
import * as THREE from "three";
import { BIOMES, BIOME_LEN } from "./data.js";
import { part, merge } from "./models.js";

const col = (h) => new THREE.Color(h);
const PAL = BIOMES.map((b) => ({
  ...b,
  skyTop: col(b.skyTop), skyMid: col(b.skyMid), horizon: col(b.horizon), fog: col(b.fog),
  sun: col(b.sun), hemiSky: col(b.hemiSky), hemiGround: col(b.hemiGround),
  snow: col(b.snow), snowShade: col(b.snowShade), tree: col(b.tree), mount: col(b.mount), mountTop: col(b.mountTop),
  sunDirV: new THREE.Vector3(...b.sunDir).normalize(),
}));

const TRANS = 140;
// Returns [indexA, indexB, t] for distance s.
export function biomeAt(s) {
  const n = PAL.length;
  const k = Math.floor(s / BIOME_LEN);
  const into = s - k * BIOME_LEN;
  const a = ((k % n) + n) % n;
  const b = (a + 1) % n;
  const t = into > BIOME_LEN - TRANS ? (into - (BIOME_LEN - TRANS)) / TRANS : 0;
  const tt = t * t * (3 - 2 * t);
  return [a, b, tt];
}
export function biomeIndex(s) { return ((Math.floor(s / BIOME_LEN) % PAL.length) + PAL.length) % PAL.length; }
export function blendColor(s, key, out) {
  const [a, b, t] = biomeAt(s);
  return out.copy(PAL[a][key]).lerp(PAL[b][key], t);
}
export function blendNum(s, key) {
  const [a, b, t] = biomeAt(s);
  return PAL[a][key] + (PAL[b][key] - PAL[a][key]) * t;
}
export { PAL };

export class Environment {
  constructor(scene, quality) {
    this.scene = scene;
    this.group = new THREE.Group();
    scene.add(this.group);

    // sky dome
    this.skyU = {
      top: { value: new THREE.Color() }, mid: { value: new THREE.Color() }, hor: { value: new THREE.Color() },
      sunDir: { value: new THREE.Vector3(0, 1, 0) }, sunCol: { value: new THREE.Color() },
    };
    const sky = new THREE.Mesh(
      new THREE.SphereGeometry(900, 24, 16),
      new THREE.ShaderMaterial({
        uniforms: this.skyU, side: THREE.BackSide, depthWrite: false, fog: false,
        vertexShader: `varying vec3 vP; void main(){ vP = normalize(position); gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
        fragmentShader: `uniform vec3 top, mid, hor, sunDir, sunCol; varying vec3 vP;
          void main(){ float h = vP.y; vec3 c = h > 0.18 ? mix(mid, top, smoothstep(0.18, 0.75, h)) : mix(hor, mid, smoothstep(-0.05, 0.18, h));
          float sd = max(dot(normalize(vP), normalize(sunDir)), 0.);
          c += sunCol * (pow(sd, 400.) * 1.6 + pow(sd, 12.) * 0.25);
          gl_FragColor = vec4(c, 1.); }`,
      })
    );
    sky.renderOrder = -10;
    sky.frustumCulled = false;
    this.sky = sky;
    this.group.add(sky);

    // stars
    const sp = [];
    let r = 3;
    const rr = () => { r = (r * 9301 + 49297) % 233280; return r / 233280; };
    for (let i = 0; i < 700; i++) {
      const th = rr() * Math.PI * 2, ph = Math.acos(rr() * 0.95);
      sp.push(Math.sin(ph) * Math.cos(th) * 800, Math.cos(ph) * 800, Math.sin(ph) * Math.sin(th) * 800);
    }
    const sg = new THREE.BufferGeometry();
    sg.setAttribute("position", new THREE.Float32BufferAttribute(sp, 3));
    this.starMat = new THREE.PointsMaterial({ color: 0xffffff, size: 2.2, sizeAttenuation: false, transparent: true, opacity: 0, fog: false, depthWrite: false });
    this.stars = new THREE.Points(sg, this.starMat);
    this.stars.frustumCulled = false;
    this.group.add(this.stars);

    // aurora ribbons
    this.auroraU = { time: { value: 0 }, opacity: { value: 0 } };
    const amat = new THREE.ShaderMaterial({
      uniforms: this.auroraU, transparent: true, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide, fog: false,
      vertexShader: `varying vec2 vUv; uniform float time; void main(){ vUv = uv; vec3 p = position; p.z += sin(uv.x*9.+time*0.4)*40.; p.y += sin(uv.x*5.+time*0.3)*15.; gl_Position = projectionMatrix*modelViewMatrix*vec4(p,1.); }`,
      fragmentShader: `varying vec2 vUv; uniform float time, opacity;
        void main(){ float band = smoothstep(0., 0.35, vUv.y) * (1. - smoothstep(0.35, 1., vUv.y));
        float rays = 0.55 + 0.45*sin(vUv.x*80. + time*1.3 + sin(vUv.x*13.+time)*3.);
        vec3 c = mix(vec3(0.15,1.,0.55), vec3(0.6,0.3,1.), vUv.y*0.9 + 0.2*sin(vUv.x*6.+time*0.2));
        float edge = smoothstep(0., 0.08, vUv.x) * smoothstep(1., 0.92, vUv.x);
        gl_FragColor = vec4(c * band * rays * edge * opacity * 0.9, 1.); }`,
    });
    this.aurora = new THREE.Group();
    for (let i = 0; i < 3; i++) {
      const m = new THREE.Mesh(new THREE.PlaneGeometry(1100, 160, 60, 1), amat);
      m.position.set((i - 1) * 120, 260 + i * 50, -600 + i * 60);
      m.rotation.set(0.25, (i - 1) * 0.35, 0);
      m.frustumCulled = false;
      this.aurora.add(m);
    }
    this.aurora.visible = false;
    this.group.add(this.aurora);

    // distant mountains (two rings), tinted toward the horizon
    this.mountMats = [];
    this.mountGroup = new THREE.Group();
    scene.add(this.mountGroup);
    for (let ring = 0; ring < 2; ring++) {
      const parts = [];
      const R = ring ? 720 : 560;
      const count = ring ? 26 : 22;
      for (let i = 0; i < count; i++) {
        const a = (i / count) * Math.PI * 2 + ring * 0.13;
        const h = (ring ? 190 : 150) + rr() * (ring ? 90 : 80);
        const w = (ring ? 150 : 110) + rr() * 70;
        const x = Math.cos(a) * R, z = Math.sin(a) * R;
        parts.push(part(new THREE.ConeGeometry(w, h, 5), "#ffffff", { p: [x, h / 2 - 40, z], r: [0, rr() * 3, 0], jitterVerts: 25, jitter: 0.18 }));
        parts.push(part(new THREE.ConeGeometry(w * 0.36, h * 0.36, 5), "#ffffff", { p: [x, h - 40 - h * 0.18 + 1, z], r: [0, rr() * 3, 0], jitter: 0.05 }));
      }
      const g = merge(parts);
      // vertex colours: darker low, white caps (second cone of each pair)
      const c = g.attributes.color;
      const pos = g.attributes.position;
      for (let i = 0; i < c.count; i++) {
        const y = pos.getY(i);
        const k = Math.min(1, Math.max(0, (y + 40) / (ring ? 330 : 230)));
        const v = 0.55 + k * 0.45;
        c.setXYZ(i, c.getX(i) * v, c.getY(i) * v, c.getZ(i) * v);
      }
      const m = new THREE.MeshBasicMaterial({ vertexColors: true, fog: false, transparent: false });
      this.mountMats.push(m);
      const mesh = new THREE.Mesh(g, m);
      mesh.frustumCulled = false;
      mesh.renderOrder = -9;
      this.mountGroup.add(mesh);
    }

    // snowfall (wrapped around the camera in the shader)
    const N = quality === "low" ? 900 : 2200;
    const pos = new Float32Array(N * 3), rnd = new Float32Array(N);
    for (let i = 0; i < N; i++) { pos[i * 3] = rr() * 70; pos[i * 3 + 1] = rr() * 40; pos[i * 3 + 2] = rr() * 70; rnd[i] = rr(); }
    const fg = new THREE.BufferGeometry();
    fg.setAttribute("position", new THREE.BufferAttribute(pos, 3));
    fg.setAttribute("rnd", new THREE.BufferAttribute(rnd, 1));
    this.snowU = { cam: { value: new THREE.Vector3() }, time: { value: 0 }, amount: { value: 0.3 }, scale: { value: 400 }, drift: { value: new THREE.Vector3() } };
    this.snowfall = new THREE.Points(fg, new THREE.ShaderMaterial({
      uniforms: this.snowU, transparent: true, depthWrite: false, fog: false,
      vertexShader: `attribute float rnd; uniform vec3 cam, drift; uniform float time, amount, scale; varying float vA;
        void main(){ vec3 box = vec3(70., 40., 70.);
          vec3 p = position + vec3(sin(time*0.7+rnd*20.)*1.5, -time*(3.+rnd*3.), 0.) - drift;
          p = mod(p - cam + box*0.5, box) - box*0.5 + cam;
          vec4 mv = modelViewMatrix*vec4(p,1.);
          vA = step(rnd, amount) * smoothstep(60., 20., -mv.z) * smoothstep(2.5, 6., -mv.z);
          gl_PointSize = min(14., (0.5 + rnd*0.7) * scale / -mv.z * 0.12);
          gl_Position = projectionMatrix*mv; }`,
      fragmentShader: `varying float vA; void main(){ float d = length(gl_PointCoord-0.5); if(d>0.5 || vA < 0.01) discard; gl_FragColor = vec4(1.,1.,1., vA*smoothstep(0.5,0.1,d)*0.9); }`,
    }));
    this.snowfall.frustumCulled = false;
    scene.add(this.snowfall);

    // lights
    this.hemi = new THREE.HemisphereLight(0xffffff, 0x8899aa, 1.2);
    scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight(0xffffff, 2.2);
    this.sun.castShadow = quality !== "low";
    this.sun.shadow.mapSize.set(2048, 2048);
    const sc = this.sun.shadow.camera;
    sc.left = -38; sc.right = 38; sc.top = 38; sc.bottom = -38; sc.near = 1; sc.far = 160;
    this.sun.shadow.bias = -0.0008;
    this.sun.shadow.normalBias = 0.04;
    scene.add(this.sun);
    scene.add(this.sun.target);
    scene.fog = new THREE.Fog(0xffffff, 40, 230);

    this._c = new THREE.Color();
    this._v = new THREE.Vector3();
    this.time = 0;
    this.lightLevel = 0;
  }

  setShadows(on) { this.sun.castShadow = on; }

  update(dt, s, camera, focus) {
    this.time += dt;
    const c = this._c;
    blendColor(s, "skyTop", this.skyU.top.value);
    blendColor(s, "skyMid", this.skyU.mid.value);
    blendColor(s, "horizon", this.skyU.hor.value);
    blendColor(s, "sun", this.skyU.sunCol.value);
    const [a, b, t] = biomeAt(s);
    this.skyU.sunDir.value.copy(PAL[a].sunDirV).lerp(PAL[b].sunDirV, t).normalize();

    this.group.position.set(camera.position.x, camera.position.y * 0.6 + focus.y * 0.4, camera.position.z);
    this.group.position.y = camera.position.y - 20;
    this.sky.position.set(0, 20, 0);
    this.mountGroup.position.set(camera.position.x, camera.position.y - 130, camera.position.z);

    const fogC = blendColor(s, "fog", c);
    this.scene.fog.color.copy(fogC);
    this.scene.fog.far = blendNum(s, "fogFar");
    this.scene.fog.near = 30;
    this.scene.background = null;

    for (let i = 0; i < 2; i++) {
      const m = this.mountMats[i];
      blendColor(s, "mount", m.color);
      m.color.lerp(this.skyU.hor.value, i ? 0.55 : 0.3);
    }
    this.starMat.opacity = blendNum(s, "stars");
    this.stars.visible = this.starMat.opacity > 0.01;
    this.auroraU.opacity.value = blendNum(s, "aurora");
    this.aurora.visible = this.auroraU.opacity.value > 0.01;
    this.auroraU.time.value = this.time;

    blendColor(s, "hemiSky", this.hemi.color);
    blendColor(s, "hemiGround", this.hemi.groundColor);
    this.hemi.intensity = blendNum(s, "hemiI");
    blendColor(s, "sun", this.sun.color);
    this.sun.intensity = blendNum(s, "sunI");
    const sd = this.skyU.sunDir.value;
    this.sun.position.set(focus.x + sd.x * 60, focus.y + sd.y * 60, focus.z + sd.z * 60);
    this.sun.target.position.copy(focus);
    // keep the shadow camera from shimmering
    this.sun.target.updateMatrixWorld();

    this.snowU.cam.value.copy(camera.position);
    this.snowU.time.value = this.time;
    this.snowU.amount.value = blendNum(s, "snowfall");
    this.lightLevel = blendNum(s, "lights");
  }

  setPixelScale(h, fov) {
    this.snowU.scale.value = h / (2 * Math.tan((fov * Math.PI) / 360));
  }
}
