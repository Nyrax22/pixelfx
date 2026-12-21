// Uniforms every world material shares. Changing a value here changes it everywhere at once.
import * as THREE from 'three';
export const MAX_LIGHTS = 4;
export const U = {
  uTime: { value: 0 },
  uFold: { value: 0 },              // 0 = 3D, 1 = flat page (once the fold has settled)
  uWave: { value: new THREE.Vector4(0, 0, -10, 0) }, // x, z, radius, hop height of the fold ripple
  uFoldDir: { value: 0 },           // 0 settled, 1 = flat inside the ripple, -1 = flat outside it
  uSunDir: { value: new THREE.Vector3(0.45, 0.8, 0.4).normalize() },
  uSunCol: { value: new THREE.Color(1.5, 1.35, 1.1) },
  uSky: { value: new THREE.Color(0.62, 0.72, 0.9) },
  uGround: { value: new THREE.Color(0.5, 0.45, 0.38) },
  uFogCol: { value: new THREE.Color(0.8, 0.85, 0.9) },
  uFog: { value: new THREE.Vector2(60, 140) },
  uRim: { value: new THREE.Color(0.35, 0.36, 0.42) },
  uCam: { value: new THREE.Vector3() },
  uFoliage: { value: new THREE.Color(0.42, 0.62, 0.25) },
  uFoliage2: { value: new THREE.Color(0.55, 0.7, 0.3) },
  uSnow: { value: 0 },
  uCloud: { value: 0.5 },           // strength of drifting cloud shadows
  uHero: { value: new THREE.Vector4(0, 0, 0, 1) },  // xyz position, w = 1 while see-through props are on
  uHeroPx: { value: new THREE.Vector3(0, 0, 100) }, // hero on screen: x, y, radius of the see-through window
  uNoise: { value: null },
  uLightMap: { value: null },
  uLightAmt: { value: 0 },
  uMapSize: { value: new THREE.Vector4(1, 1, 0, 0) }, // size and origin of the map textures in world units
  uShadowMap: { value: null },
  uShadowMat: { value: new THREE.Matrix4() },
  uShadowAmt: { value: 1 },
  uShadowTexel: { value: 1 / 1024 },
  uPL: { value: new Float32Array(MAX_LIGHTS * 4) },     // xyz, radius
  uPLC: { value: new Float32Array(MAX_LIGHTS * 3) },    // rgb
  uTexel: { value: 0.06 },          // world size of one pixel in 2D mode
};
// The same fold curve the shaders use, for things that are placed from JavaScript.
export function foldAt(x, z) {
  const d = U.uFoldDir.value; if (d === 0) return U.uFold.value;
  const w = U.uWave.value, r = Math.hypot(x - w.x, z - w.y); let k = Math.min(1, Math.max(0, (r - w.z + 3.5) / 7)); k = 1 - k * k * (3 - 2 * k); return d > 0 ? k : 1 - k;
}
export function rippleAt(x, z) { const w = U.uWave.value; if (w.w === 0) return 0; const k = Math.min(1, Math.max(0, 1 - Math.abs(Math.hypot(x - w.x, z - w.y) - w.z) / 5)); return k * k * (3 - 2 * k) * w.w; }
