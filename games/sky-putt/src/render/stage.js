// Renderer, sky, lights, cloud sea and ambient particles.
import * as THREE from 'three';
import { THEME_INFO } from './themes.js';

const skyVert = `varying vec3 vDir; void main(){ vec4 w = modelMatrix*vec4(position,1.0); vDir = w.xyz - cameraPosition; gl_Position = projectionMatrix*viewMatrix*w; gl_Position.z = gl_Position.w; }`;
const skyFrag = `uniform vec3 top; uniform vec3 hor; uniform vec3 bot; uniform vec3 sunDir; uniform vec3 sunCol; varying vec3 vDir;
void main(){ vec3 d = normalize(vDir); float h = d.y;
 vec3 c = h > 0.0 ? mix(hor, top, pow(clamp(h,0.0,1.0), 0.6)) : mix(hor, bot, pow(clamp(-h*2.2,0.0,1.0), 0.7));
 float s = max(dot(d, normalize(sunDir)), 0.0);
 c += sunCol * (pow(s, 600.0) * 1.4 + pow(s, 12.0) * 0.25);
 gl_FragColor = vec4(c, 1.0);
 #include <colorspace_fragment>
}`;

function dotTexture() {
  const cv = document.createElement('canvas');
  cv.width = cv.height = 32;
  const g = cv.getContext('2d');
  const gr = g.createRadialGradient(16, 16, 0, 16, 16, 16);
  gr.addColorStop(0, 'rgba(255,255,255,1)');
  gr.addColorStop(0.4, 'rgba(255,255,255,0.8)');
  gr.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = gr; g.fillRect(0, 0, 32, 32);
  const t = new THREE.CanvasTexture(cv);
  return t;
}

export class Stage {
  constructor(canvas, quality = 'high') {
    this.canvas = canvas;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance', preserveDrawingBuffer: false });
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.ACESFilmicToneMapping;
    this.renderer.toneMappingExposure = 1.12;
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFShadowMap;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(48, 1, 0.05, 200);
    this.setQuality(quality);

    this.hemi = new THREE.HemisphereLight(0xffffff, 0x888888, 1.2);
    this.scene.add(this.hemi);
    this.sun = new THREE.DirectionalLight(0xffffff, 2.5);
    this.sun.castShadow = true;
    this.sun.shadow.mapSize.set(2048, 2048);
    this.sun.shadow.bias = -0.0006;
    this.sun.shadow.normalBias = 0.02;
    this.sun.shadow.radius = 3;
    this.scene.add(this.sun, this.sun.target);
    this.sunOffset = new THREE.Vector3(-6, 12, -4);

    this.skyU = { top: { value: new THREE.Color() }, hor: { value: new THREE.Color() }, bot: { value: new THREE.Color() }, sunDir: { value: this.sunOffset.clone().normalize() }, sunCol: { value: new THREE.Color() } };
    const sky = new THREE.Mesh(new THREE.SphereGeometry(100, 32, 16), new THREE.ShaderMaterial({ uniforms: this.skyU, vertexShader: skyVert, fragmentShader: skyFrag, side: THREE.BackSide, depthWrite: false, fog: false, toneMapped: false }));
    sky.frustumCulled = false;
    sky.renderOrder = -10;
    this.sky = sky;
    this.scene.add(sky);
    this.scene.fog = new THREE.Fog(0xffffff, 30, 90);

    // cloud sea
    const cg = new THREE.IcosahedronGeometry(1, 1);
    this.cloudMat = new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 1, flatShading: true, emissive: 0xffffff, emissiveIntensity: 0.35 });
    const N = 130;
    this.clouds = new THREE.InstancedMesh(cg, this.cloudMat, N);
    this.cloudData = [];
    const rnd = mulberry(5);
    for (let k = 0; k < N; k++) {
      const high = k > 110;
      const a = rnd() * Math.PI * 2;
      const r = high ? 40 + rnd() * 30 : 4 + Math.sqrt(rnd()) * 48;
      this.cloudData.push({
        x: Math.cos(a) * r, z: Math.sin(a) * r,
        y: high ? 4 + rnd() * 10 : -7.5 - rnd() * 4,
        s: high ? 2 + rnd() * 3 : 1.6 + rnd() * 2.8,
        sy: 0.45 + rnd() * 0.3,
        sp: 0.15 + rnd() * 0.25,
        rot: rnd() * 6,
      });
    }
    this.scene.add(this.clouds);

    // ambient particles around the camera target
    const PN = 160;
    const pg = new THREE.BufferGeometry();
    this.pPos = new Float32Array(PN * 3);
    this.pSeed = new Float32Array(PN * 4);
    for (let k = 0; k < PN; k++) {
      this.pSeed[k * 4] = rnd() * 16 - 8; this.pSeed[k * 4 + 1] = rnd() * 6; this.pSeed[k * 4 + 2] = rnd() * 16 - 8; this.pSeed[k * 4 + 3] = rnd();
    }
    pg.setAttribute('position', new THREE.BufferAttribute(this.pPos, 3));
    this.pMat = new THREE.PointsMaterial({ size: 0.08, map: dotTexture(), transparent: true, depthWrite: false, color: 0xffffff, opacity: 0.8 });
    this.particles = new THREE.Points(pg, this.pMat);
    this.particles.frustumCulled = false;
    this.scene.add(this.particles);
    this.focus = new THREE.Vector3();
    this.time = 0;
  }

  setQuality(q) {
    this.quality = q;
    const dpr = window.devicePixelRatio || 1;
    this.renderer.setPixelRatio(Math.min(dpr, q === 'low' ? 1 : 2));
    this.renderer.shadowMap.enabled = q !== 'low';
    if (this.sun) { this.sun.castShadow = q !== 'low'; }
    this.scene && this.scene.traverse((o) => { if (o.material) o.material.needsUpdate = true; });
  }

  setTheme(name) {
    const T = THEME_INFO[name];
    this.theme = T;
    this.skyU.top.value.set(T.skyTop);
    this.skyU.hor.value.set(T.skyHorizon);
    this.skyU.bot.value.set(T.skyBottom);
    this.skyU.sunCol.value.set(T.sun);
    this.scene.fog.color.set(T.fog);
    this.hemi.color.set(T.hemiSky);
    this.hemi.groundColor.set(T.hemiGround);
    this.hemi.intensity = T.hemiI;
    this.sun.color.set(T.sun);
    this.sun.intensity = T.sunI;
    this.cloudMat.color.set(T.cloud);
    this.cloudMat.emissive.set(T.cloud);
    this.cloudMat.emissiveIntensity = name === 'ember' ? 0.3 : 0.38;
    const pc = { pollen: 0xfff6b0, dust: 0xffe0b0, snow: 0xffffff, embers: 0xff8a3a }[T.ambient];
    this.pMat.color.set(pc);
    this.pMat.size = T.ambient === 'snow' ? 0.09 : T.ambient === 'embers' ? 0.07 : 0.05;
    this.pMat.blending = T.ambient === 'embers' ? THREE.AdditiveBlending : THREE.NormalBlending;
    this.pMat.needsUpdate = true;
  }

  // Fit the shadow camera around the course bounds.
  fitShadow(b) {
    const cx = (b.minX + b.maxX) / 2, cz = (b.minZ + b.maxZ) / 2;
    const r = Math.max(b.maxX - b.minX, b.maxZ - b.minZ) / 2 + 3;
    this.sun.target.position.set(cx, 0, cz);
    this.sun.position.set(cx + this.sunOffset.x, this.sunOffset.y, cz + this.sunOffset.z);
    const sc = this.sun.shadow.camera;
    sc.left = -r; sc.right = r; sc.top = r; sc.bottom = -r; sc.near = 1; sc.far = 40;
    sc.updateProjectionMatrix();
    this.islandCenter = new THREE.Vector3(cx, 0, cz);
  }

  resize(w, h) {
    this.renderer.setSize(w, h, false);
    this.camera.aspect = w / h;
    // keep the course visible in tall portrait screens
    this.camera.fov = w / h < 0.8 ? 62 : 48;
    this.camera.updateProjectionMatrix();
  }

  update(dt) {
    this.time += dt;
    const t = this.time;
    this.sky.position.copy(this.camera.position);
    const m = new THREE.Matrix4();
    const q = new THREE.Quaternion();
    const s = new THREE.Vector3();
    const p = new THREE.Vector3();
    const c = this.islandCenter || new THREE.Vector3();
    for (let k = 0; k < this.cloudData.length; k++) {
      const d = this.cloudData[k];
      let x = d.x + t * d.sp;
      x = ((x + 60) % 120 + 120) % 120 - 60;
      p.set(c.x + x, d.y + Math.sin(t * 0.3 + k) * 0.15, c.z + d.z);
      s.set(d.s, d.s * d.sy, d.s * 0.9);
      q.setFromAxisAngle(new THREE.Vector3(0, 1, 0), d.rot);
      m.compose(p, q, s);
      this.clouds.setMatrixAt(k, m);
    }
    this.clouds.instanceMatrix.needsUpdate = true;
    // ambient particles drift
    const T = this.theme;
    const f = this.focus;
    for (let k = 0; k < this.pPos.length / 3; k++) {
      const sx = this.pSeed[k * 4], sy = this.pSeed[k * 4 + 1], sz = this.pSeed[k * 4 + 2], r = this.pSeed[k * 4 + 3];
      let x = sx, y = sy, z = sz;
      if (T.ambient === 'snow') { y = 6 - ((sy + t * (0.4 + r * 0.3)) % 6); x += Math.sin(t * 0.7 + r * 10) * 0.4; }
      else if (T.ambient === 'embers') { y = (sy + t * (0.3 + r * 0.4)) % 6; x += Math.sin(t + r * 10) * 0.3; z += Math.cos(t * 0.8 + r * 7) * 0.3; }
      else { y = sy * 0.5 + Math.sin(t * 0.5 + r * 20) * 0.4 + 0.3; x += Math.sin(t * 0.2 + r * 30) * 0.8; z += Math.cos(t * 0.25 + r * 40) * 0.8; }
      this.pPos[k * 3] = f.x + (((x + 8) % 16 + 16) % 16 - 8);
      this.pPos[k * 3 + 1] = f.y - 1 + y;
      this.pPos[k * 3 + 2] = f.z + (((z + 8) % 16 + 16) % 16 - 8);
    }
    this.particles.geometry.attributes.position.needsUpdate = true;
  }

  render() { this.renderer.render(this.scene, this.camera); }
}

function mulberry(a) {
  return () => {
    a |= 0; a = (a + 0x6d2b79f5) | 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
