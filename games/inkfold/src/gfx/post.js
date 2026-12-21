// Full-screen passes: bloom and tilt-shift for 3D, outlines and palette for 2D.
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
    // 3D: grade + bloom + tilt-shift + paper grain. During a fold the inside of the ring is already pixelated.
    this.m3 = mk(`precision highp float; varying vec2 vUv; uniform sampler2D tex, soft, bloom, noise; uniform vec2 res; uniform vec4 mos; uniform vec3 mos2; uniform vec4 grade; uniform vec3 tintA, tintB; uniform vec4 fx; uniform vec4 fade; uniform float t, hurt;
      void main(){ vec2 uv = vUv; vec2 px = uv * res; float ring = 0.0;
        if (mos.w != 0.0) { float d = distance(px, mos.xy); bool in2 = mos.w > 0.0 ? d < mos.z : d > mos.z; if (in2) uv = (floor(px / mos2.x) + 0.5) * mos2.x / res; ring = exp(-pow((d - mos.z) / (mos2.y), 2.0)); vec2 dir = (px - mos.xy) / max(d, 1.0); if (!in2) uv -= dir * ring * 0.012; }
        vec3 c = texture(tex, uv).rgb;
      #ifdef HQ
        float b = smoothstep(0.24, 0.62, abs(vUv.y - 0.47)) * fx.x; c = mix(c, texture(soft, uv).rgb, b);
        c += texture(bloom, uv).rgb * fx.y;
      #endif
        float l = dot(c, vec3(0.3, 0.55, 0.15)); c = mix(vec3(l), c, grade.x); c = (c - 0.5) * grade.y + 0.5 + grade.z; c *= mix(tintB, tintA, smoothstep(0.15, 0.85, l));
        vec2 v = vUv - 0.5; float vg = dot(v, v); c *= 1.0 - vg * fx.z; c = mix(c, c * vec3(1.0, 0.25, 0.22) + vec3(0.16, 0.0, 0.0), hurt * smoothstep(0.1, 0.5, vg));
        float gr = texture(noise, px / 256.0).b - 0.5; c += gr * fx.w; c += ring * mos2.z * vec3(1.0, 0.94, 0.8);
        c = mix(c, fade.rgb, fade.a); gl_FragColor = vec4(c, 1.0); }`, { tex: { value: null }, soft: { value: this.q[0].texture }, bloom: { value: this.e[0].texture }, noise: { value: null }, res: { value: new THREE.Vector2() }, mos: { value: new THREE.Vector4() }, mos2: { value: new THREE.Vector3(4, 60, 0) }, grade: { value: new THREE.Vector4(1.08, 1.04, 0, 0) }, tintA: { value: new THREE.Vector3(1, 1, 1) }, tintB: { value: new THREE.Vector3(1, 1, 1) }, fx: { value: new THREE.Vector4(0.8, 0.9, 0.5, 0.03) }, fade: { value: new THREE.Vector4(0, 0, 0, 0) }, t: { value: 0 }, hurt: { value: 0 } }, { HQ: 1 });
    // 2D: integer upscale, one-pixel outlines from depth, colours snapped to a fixed palette.
    this.m2 = mk(`precision highp float; precision highp sampler2D; uniform sampler2D tex, dep, lut; uniform vec2 res, shift, rsz; uniform float p, near, far, hurt; uniform vec4 fade; uniform vec3 tintA; 
      float D(ivec2 q){ return texelFetch(dep, clamp(q, ivec2(0), ivec2(rsz) - 1), 0).r * (far - near); }
      float bayer(ivec2 i){ i &= 3; int k = i.x + i.y * 4; const float m[16] = float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.); return (m[k] + 0.5) / 16.0 - 0.5; }
      void main(){ ivec2 q = ivec2(floor((gl_FragCoord.xy + shift) / p)); vec4 s = texelFetch(tex, clamp(q, ivec2(0), ivec2(rsz) - 1), 0); vec3 c = s.rgb; float d = D(q); 
        float best = 0.0; vec3 oc = c; const ivec2 o[4] = ivec2[4](ivec2(1,0), ivec2(-1,0), ivec2(0,1), ivec2(0,-1));
        for (int i = 0; i < 4; i++) { ivec2 r = q + o[i]; float e = d - D(r); vec4 k = texelFetch(tex, clamp(r, ivec2(0), ivec2(rsz) - 1), 0); if (e > 0.62 && e > best && (k.a < 0.2 || k.a > 0.6)) { best = e; oc = k.rgb; } }
        if (best > 0.0) c = oc * vec3(0.3, 0.26, 0.36) + vec3(0.02, 0.01, 0.05);
        c *= tintA; float l = dot(c, vec3(0.3, 0.55, 0.15)); c = mix(vec3(l), c, 1.12);
         c = clamp(c, 0.0, 1.0); vec3 g = floor(c * 31.0 + 0.5); c = texelFetch(lut, ivec2(int(g.r) + int(g.b) * 32, int(g.g)), 0).rgb;
        vec2 v = gl_FragCoord.xy / res - 0.5; float vg = dot(v, v); vec2 qv = (vec2(q) + 0.5) * p / res - 0.5; float vq = dot(qv, qv); c = mix(c, vec3(0.62, 0.09, 0.12), step(0.5 - hurt * 0.32, vq + bayer(q) * 0.12) * step(0.01, hurt)); c *= 1.0 - vg * 0.25;
        c = mix(c, fade.rgb, fade.a); gl_FragColor = vec4(c, 1.0); }`, { tex: { value: null }, dep: { value: null }, lut: { value: paletteLUT() }, res: { value: new THREE.Vector2() }, rsz: { value: new THREE.Vector2() }, shift: { value: new THREE.Vector2() }, p: { value: 4 }, near: { value: 1 }, far: { value: 10 }, hurt: { value: 0 }, fade: { value: new THREE.Vector4() }, tintA: { value: new THREE.Vector3(1, 1, 1) } });
    this.mCopy = mk('precision highp float; varying vec2 vUv; uniform sampler2D tex; void main(){ gl_FragColor = vec4(texture(tex, vUv).rgb, 1.0); }', { tex: { value: null } });
  }
  resize(w, h) { this.q.forEach((r) => r.setSize(Math.max(4, w >> 2), Math.max(4, h >> 2))); this.e.forEach((r) => r.setSize(Math.max(4, w >> 3), Math.max(4, h >> 3))); this.m3.uniforms.res.value.set(w, h); this.m2.uniforms.res.value.set(w, h); }
  setQuality(hq) { const d = this.m3.defines; if (!!d.HQ === hq) return; if (hq) d.HQ = 1; else delete d.HQ; this.m3.needsUpdate = true; this.hq = hq; }
  glow(renderer, src) {
    const q = this.q, e = this.e, B = this.mBlur.uniforms, w = src.width, h = src.height; this.mDown.uniforms.tex.value = src.texture; this.mDown.uniforms.px.value.set(1 / w, 1 / h); pass(renderer, this.mDown, q[0]); this.mBright.uniforms.tex.value = q[0].texture; pass(renderer, this.mBright, e[0]);
    for (const [r, k] of [[q, 1.05], [e, 1.3]]) { B.tex.value = r[0].texture; B.px.value.set(k / r[0].width, 0); pass(renderer, this.mBlur, r[1]); B.tex.value = r[1].texture; B.px.value.set(0, k / r[0].height); pass(renderer, this.mBlur, r[0]); }
    B.tex.value = e[0].texture; B.px.value.set(2.6 / e[0].width, 0); pass(renderer, this.mBlur, e[1]); B.tex.value = e[1].texture; B.px.value.set(0, 2.6 / e[0].height); pass(renderer, this.mBlur, e[0]);
  }
}

// 72 hand-picked colours: warm paper, inks, greens, stone, skin, metal and accent ramps.
export const PALETTE = ['16121f', '241c33', '352a4a', '4b3c66', '665486', '8a77a8', 'b3a3c9', 'dcd2e6', '2a1a1c', '452a28', '643c30', '87543a', 'a87248', 'c79561', 'e0b884', 'f3d9ad', 'fdf1d6', '3b2f2a', '5a4a3e', '7a6754', '9a866c', 'bba88a', 'd9caa9', '18261f', '22402e', '2f5c37', '45793c', '66983f', '8fb74a', 'bdd368', 'e4ec9c', '173233', '1f5150', '2f7768', '4ea081', '86c79b', '1b2a4a', '274878', '3570a6', '4f9bca', '7cc4e0', 'b4e3ee', 'e6f7f7', '4a1428', '7a1f33', 'ab3038', 'd34f43', 'ec7d55', 'f7ab6c', '7d3f12', 'b8641b', 'e0922a', 'f5c244', 'fce788', '5b1f5e', '8d3585', 'c055a0', 'e886b4', 'f7bccb', '2d2f3a', '454a58', '666e7d', '8c96a3', 'b5bfc8', 'dbe2e6', 'ffffff', '9c4a3a', 'c8705a', 'e39a7c', 'f2c3a4', '3f3a5e', '5c5b8c'].map((h) => [parseInt(h.slice(0, 2), 16), parseInt(h.slice(2, 4), 16), parseInt(h.slice(4), 16)]);
const oklab = (r, g, b) => { const f = (v) => { v /= 255; return v <= 0.04045 ? v / 12.92 : Math.pow((v + 0.055) / 1.055, 2.4); }; r = f(r); g = f(g); b = f(b); const l = Math.cbrt(0.4122214708 * r + 0.5363325363 * g + 0.0514459929 * b), m = Math.cbrt(0.2119034982 * r + 0.6806995451 * g + 0.1073969566 * b), s = Math.cbrt(0.0883024619 * r + 0.2817188376 * g + 0.6299787005 * b); return [0.2104542553 * l + 0.793617785 * m - 0.0040720468 * s, 1.9779984951 * l - 2.428592205 * m + 0.4505937099 * s, 0.0259040371 * l + 0.7827717662 * m - 0.808675766 * s]; };
function paletteLUT() {
  const n = 32, d = new Uint8Array(n * n * n * 4), P = PALETTE.map((c) => oklab(...c)); for (let b = 0; b < n; b++) for (let g = 0; g < n; g++) for (let r = 0; r < n; r++) { const L = oklab((r * 255) / 31, (g * 255) / 31, (b * 255) / 31); let bi = 0, bd = 1e9; for (let i = 0; i < P.length; i++) { const p = P[i], dl = (p[0] - L[0]) * 1.15, da = (p[1] - L[1]) * 1.25, db = (p[2] - L[2]) * 1.25, e = dl * dl + da * da + db * db; if (e < bd) { bd = e; bi = i; } } const o = (g * n * n + b * n + r) * 4, c = PALETTE[bi]; d[o] = c[0]; d[o + 1] = c[1]; d[o + 2] = c[2]; d[o + 3] = 255; }
  const t = new THREE.DataTexture(d, n * n, n, THREE.RGBAFormat); t.minFilter = t.magFilter = THREE.NearestFilter; t.needsUpdate = true; return t;
}
