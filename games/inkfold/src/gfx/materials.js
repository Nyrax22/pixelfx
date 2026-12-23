import * as THREE from 'three';
import { U } from './uniforms.js';
import * as S from './shaders.js';

export const BONES = 23;
const mk = (o) => { const m = new THREE.ShaderMaterial(o); m.defaultAttributeValues = { ...m.defaultAttributeValues, aloc: [0, 0, 0, 0] }; return m; }; // models without painted surfaces read zeros
// Props that were just struck: x, z, seconds since, strength.
export const HIT = { value: Array.from({ length: 4 }, () => new THREE.Vector4(1e9, 1e9, 9, 0)) };

// Everything in the world except the ground. Options pick the #defines.
export function worldMat({ skin, chunk, terrain, actor, paint, baked, side = THREE.FrontSide } = {}) {
  const defines = {}; const uniforms = { ...U };
  if (skin) { defines.SKIN = 1; defines.BONES = skin.length / 16; uniforms.uBones = { value: skin }; }
  if (chunk) defines.CHUNK = 1;
  if (baked) { defines.BAKED = 1; uniforms.uHit = HIT; }
  if (terrain) defines.TERRAIN = 1;
  if (actor) {
    defines.ACTOR = 1;
    Object.assign(uniforms, { uFlash: { value: new THREE.Vector4(1, 1, 1, 0) }, uDissolve: { value: 0 }, uAlpha: { value: 1 }, uTint: { value: new THREE.Color(1, 1, 1) }, uDisCol: { value: new THREE.Color(0.3, 0.3, 2) }, uHue: { value: new THREE.Vector4(1, 1, 1, 0) } });
  }
  if (paint) { defines.PAINT = 1; uniforms.uPaint = { value: new THREE.Color(paint === true ? 0xffffff : paint) }; }
  return mk({ defines, uniforms, vertexShader: S.WORLD_VERT, fragmentShader: S.WORLD_FRAG, side });
}

export function depthMat({ skin, chunk, terrain, baked, top, side = THREE.FrontSide } = {}) {
  const defines = { DEPTH: 1 }; const uniforms = { ...U };
  if (skin) { defines.SKIN = 1; defines.BONES = skin.length / 16; uniforms.uBones = { value: skin }; }
  if (chunk) defines.CHUNK = 1;
  if (baked) { defines.BAKED = 1; uniforms.uHit = HIT; }
  if (terrain) defines.TERRAIN = 1;
  if (top) defines.TOP = 1;
  return mk({ defines, uniforms, vertexShader: S.WORLD_VERT, fragmentShader: S.DEPTH_FRAG, side });
}

export const terrainMat = (frag, uniforms, extra = {}) => mk({ defines: { TERRAIN: 1, RAWCOL: 1, ...(extra.defines || {}) }, uniforms: { ...U, ...uniforms }, vertexShader: S.WORLD_VERT, fragmentShader: frag, ...(extra.params || {}) });

// Hero silhouette when something solid is in front of it.
export function xrayMat(bones, color = 0x4a5a8a) {
  return mk({ defines: { SKIN: 1, BONES: bones.length / 16 }, uniforms: { ...U, uBones: { value: bones }, uCol: { value: new THREE.Color(color) } }, vertexShader: S.WORLD_VERT,
    fragmentShader: 'uniform vec3 uCol; varying vec3 vN; void main(){ if (mod(floor(gl_FragCoord.x) + floor(gl_FragCoord.y), 2.0) < 0.5) discard; gl_FragColor = vec4(uCol, 0.0); }', depthFunc: THREE.GreaterDepth, depthWrite: false, transparent: true });
}
// Inverted hull: a thin line around characters so they read against a busy ground.
export function outlineMat(bones, color = 0x2a1d1a, width = 0.03) {
  return mk({ defines: { SKIN: 1, BONES: bones.length / 16, OUTLINE: 1 }, uniforms: { ...U, uBones: { value: bones }, uOutline: { value: width }, uCol: { value: new THREE.Color(color) } }, vertexShader: S.WORLD_VERT,
    fragmentShader: 'uniform vec3 uCol; void main(){ gl_FragColor = vec4(uCol, 0.0); }', side: THREE.BackSide });
}
