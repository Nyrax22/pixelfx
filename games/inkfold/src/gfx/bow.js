// A rainbow made of light: nothing one could touch, soft at both edges, thin towards the ground. It draws itself from the far end.
import * as THREE from 'three';

let geo = null;
const arch = () => { if (geo) return geo; const n = 48, P = [], T = [], I = []; for (let i = 0; i <= n; i++) { const a = (i / n) * Math.PI, c = -Math.cos(a), s = Math.sin(a); for (const [r, v] of [[3.2, 0], [5, 1]]) { P.push(c * r, s * r * 1.04 - 0.1, 0); T.push(i / n, v); } } for (let i = 0; i < n; i++) { const a = i * 2; I.push(a, a + 1, a + 3, a, a + 3, a + 2); } geo = new THREE.BufferGeometry(); geo.setAttribute('position', new THREE.Float32BufferAttribute(P, 3)); geo.setAttribute('uv', new THREE.Float32BufferAttribute(T, 2)); geo.setIndex(I); return geo; };
export function bowMesh() {
  const m = new THREE.Mesh(arch(), new THREE.ShaderMaterial({
    uniforms: { uRise: { value: 0 }, uA: { value: 1 } }, vertexShader: 'varying vec2 vU; void main(){ vU = uv; gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0); }',
    fragmentShader: `precision highp float; varying vec2 vU; uniform float uRise, uA;
      void main(){ float v = vU.y; vec3 h = clamp(vec3(smoothstep(0.42, 0.68, v) + 0.55 * smoothstep(0.24, 0.06, v), smoothstep(0.28, 0.46, v) * smoothstep(0.92, 0.68, v), smoothstep(0.52, 0.34, v)), 0.0, 1.0);
        float band = smoothstep(0.02, 0.24, v) * smoothstep(1.0, 0.8, v), foot = smoothstep(0.0, 0.17, vU.x) * smoothstep(1.0, 0.86, vU.x) * 0.72 + 0.28, a = band * foot * smoothstep(uRise * 1.15, uRise * 1.15 - 0.15, vU.x) * uA;
        gl_FragColor = vec4(mix(h, vec3(1.0), 0.3), a * 0.46); }`,
    transparent: true, depthWrite: false, side: THREE.DoubleSide, blending: THREE.CustomBlending, blendSrc: THREE.SrcAlphaFactor, blendDst: THREE.OneMinusSrcAlphaFactor, blendSrcAlpha: THREE.ZeroFactor, blendDstAlpha: THREE.OneFactor }));
  m.frustumCulled = false; m.renderOrder = 6; return m;
}
