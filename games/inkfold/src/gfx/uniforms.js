// Uniforms every world material shares. Changing a value here changes it everywhere at once.
import * as THREE from 'three';
export const MAX_LIGHTS = 4;
export const U = {
  uTime: { value: 0 },
  uFold: { value: 0 },              // 1 = the island still lies flat on the page, 0 = it stands
  uWave: { value: new THREE.Vector4(0, 0, -10, 0) }, // x, z, radius, hop height of the ring that opens it
  uFoldDir: { value: 0 },           // 0 settled, -1 = still flat outside the ring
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
  uWx: { value: new THREE.Vector2(0, 0) }, // weather: how much snow lies, how wet the ground is
  uCloud: { value: 0.5 },           // strength of drifting cloud shadows
  uHero: { value: new THREE.Vector4(0, 0, 0, 1) },  // xyz position, w = 1 while see-through props are on
  uHeroPx: { value: new THREE.Vector3(0, 0, 100) }, // hero on screen: x, y, radius of the see-through window
  uFoe: { value: [0, 1, 2].map(() => new THREE.Vector4(0, 0, 0, 0)) },  // the same for the foes that are fighting the hero: xyz, w = 1 while there is one
  uFoePx: { value: [0, 1, 2].map(() => new THREE.Vector3(-9999, -9999, 1)) },
  uNoise: { value: null },
  uLightMap: { value: null },
  uDetail: { value: null }, uTurf: { value: null }, uPlate: { value: null }, // painted surfaces of things and of the ground
  uLightAmt: { value: 0 },
  uMapSize: { value: new THREE.Vector4(1, 1, 0, 0) }, // size and origin of the map textures in world units
  uShadowMap: { value: null },
  uShadowMat: { value: new THREE.Matrix4() },
  uShadowAmt: { value: 1 },
  uShadowTexel: { value: 1 / 1024 },
  uPL: { value: new Float32Array(MAX_LIGHTS * 4) },     // xyz, radius
  uPLC: { value: new Float32Array(MAX_LIGHTS * 3) },    // rgb
};
// How flat the page still is at a point: the curve the shaders use, for things that are placed from JavaScript.
export function foldAt(x, z) {
  if (U.uFoldDir.value === 0) return U.uFold.value;
  const w = U.uWave.value, r = Math.hypot(x - w.x, z - w.y); let k = Math.min(1, Math.max(0, (r - w.z + 3.5) / 7)); return k * k * (3 - 2 * k);
}
export function rippleAt(x, z) { const w = U.uWave.value; if (w.w === 0) return 0; const k = Math.min(1, Math.max(0, 1 - Math.abs(Math.hypot(x - w.x, z - w.y) - w.z) / 5)); return k * k * (3 - 2 * k) * w.w; }
