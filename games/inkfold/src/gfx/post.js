// Full-screen passes: bloom, tilt-shift, colour grade and paper grain.
import * as THREE from 'three';

const VS = 'varying vec2 vUv; void main(){ vUv = position.xy * 0.5 + 0.5; gl_Position = vec4(position.xy, 0.0, 1.0); }';
const mk = (fragmentShader, uniforms, defines = {}) => new THREE.ShaderMaterial({ vertexShader: VS, fragmentShader, uniforms, defines, depthTest: false, depthWrite: false });
const tri = new THREE.BufferGeometry(); tri.setAttribute('position', new THREE.Float32BufferAttribute([-1, -1, 0, 3, -1, 0, -1, 3, 0], 3)); tri.boundingSphere = new THREE.Sphere(new THREE.Vector3(), 1e9);
const cam = new THREE.Camera(); const quad = new THREE.Mesh(tri, null); quad.frustumCulled = false; const qs = new THREE.Scene(); qs.add(quad);
export function pass(renderer, mat, target) { quad.material = mat; renderer.setRenderTarget(target); renderer.render(qs, cam); }

export class Post {
  constructor() {
    const rt = () => new THREE.WebGLRenderTarget(4, 4, { depthBuffer: false, magFilter: THREE.LinearFilter, minFilter: THREE.LinearFilter, type: THREE.UnsignedByteType }); this.q = [rt(), rt()]; this.e = [rt(), rt()];
    this.mDown = mk(`precision highp float; varying vec2 vUv; uniform sampler2D tex; uniform vec2 px; void main(){ gl_FragColor = 0.25 * (texture(tex, vUv + px * vec2(-1.0, -1.0)) + texture(tex, vUv + px * vec2(1.0, -1.0)) + texture(tex, vUv + px * vec2(-1.0, 1.0)) + texture(tex, vUv + px * vec2(1.0, 1.0))); }`, { tex: { value: null }, px: { value: new THREE.Vector2() } });
    this.mBright = mk(`precision highp float; varying vec2 vUv; uniform sampler2D tex; void main(){ vec4 c = texture(tex, vUv); float l = dot(c.rgb, vec3(0.3, 0.55, 0.15)); float k = c.a * 1.1 + smoothstep(0.86, 1.05, l) * 0.32; gl_FragColor = vec4(c.rgb * c.rgb * k, 1.0); }`, { tex: { value: null } });
    this.mBlur = mk(`precision highp float; varying vec2 vUv; uniform sampler2D tex; uniform vec2 px; void main(){ vec4 c = texture(tex, vUv) * 0.227; c += (texture(tex, vUv + px * 1.385) + texture(tex, vUv - px * 1.385)) * 0.316; c += (texture(tex, vUv + px * 3.231) + texture(tex, vUv - px * 3.231)) * 0.0703; gl_FragColor = c; }`, { tex: { value: null }, px: { value: new THREE.Vector2() } });
    this.mix = mk(`precision highp float; varying vec2 vUv; uniform sampler2D tex, soft, bloom, noise; uniform vec2 res; uniform vec4 grade; uniform vec3 tintA, tintB; uniform vec4 fx; uniform vec4 fade; uniform float t, hurt;
      void main(){ vec2 uv = vUv; vec2 px = uv * res;
        vec3 c = texture(tex, uv).rgb;
      #ifdef HQ
        float b = smoothstep(0.24, 0.62, abs(vUv.y - 0.47)) * fx.x; c = mix(c, texture(soft, uv).rgb, b);
        c += texture(bloom, uv).rgb * fx.y;
      #endif
        float l = dot(c, vec3(0.3, 0.55, 0.15)); c = mix(vec3(l), c, grade.x); c = (c - 0.5) * grade.y + 0.5 + grade.z; c *= mix(tintB, tintA, smoothstep(0.15, 0.85, l));
        vec2 v = vUv - 0.5; float vg = dot(v, v); c *= 1.0 - vg * fx.z; c = mix(c, c * vec3(1.0, 0.25, 0.22) + vec3(0.16, 0.0, 0.0), hurt * smoothstep(0.1, 0.5, vg));
        float gr = texture(noise, px / 256.0).b - 0.5; c += gr * fx.w;
        c = mix(c, fade.rgb, fade.a); gl_FragColor = vec4(c, 1.0); }`, { tex: { value: null }, soft: { value: this.q[0].texture }, bloom: { value: this.e[0].texture }, noise: { value: null }, res: { value: new THREE.Vector2() }, grade: { value: new THREE.Vector4(1.08, 1.04, 0, 0) }, tintA: { value: new THREE.Vector3(1, 1, 1) }, tintB: { value: new THREE.Vector3(1, 1, 1) }, fx: { value: new THREE.Vector4(0.8, 0.9, 0.5, 0.03) }, fade: { value: new THREE.Vector4(0, 0, 0, 0) }, t: { value: 0 }, hurt: { value: 0 } }, { HQ: 1 });
  }
  resize(w, h) { this.q.forEach((r) => r.setSize(Math.max(4, w >> 2), Math.max(4, h >> 2))); this.e.forEach((r) => r.setSize(Math.max(4, w >> 3), Math.max(4, h >> 3))); this.mix.uniforms.res.value.set(w, h); }
  setQuality(hq) { const d = this.mix.defines; if (!!d.HQ === hq) return; if (hq) d.HQ = 1; else delete d.HQ; this.mix.needsUpdate = true; this.hq = hq; }
  glow(renderer, src) {
    const q = this.q, e = this.e, B = this.mBlur.uniforms, w = src.width, h = src.height; this.mDown.uniforms.tex.value = src.texture; this.mDown.uniforms.px.value.set(1 / w, 1 / h); pass(renderer, this.mDown, q[0]); this.mBright.uniforms.tex.value = q[0].texture; pass(renderer, this.mBright, e[0]);
    for (const [r, k] of [[q, 1.05], [e, 1.3]]) { B.tex.value = r[0].texture; B.px.value.set(k / r[0].width, 0); pass(renderer, this.mBlur, r[1]); B.tex.value = r[1].texture; B.px.value.set(0, k / r[0].height); pass(renderer, this.mBlur, r[0]); }
    B.tex.value = e[0].texture; B.px.value.set(2.6 / e[0].width, 0); pass(renderer, this.mBlur, e[1]); B.tex.value = e[1].texture; B.px.value.set(0, 2.6 / e[0].height); pass(renderer, this.mBlur, e[0]);
  }
}
