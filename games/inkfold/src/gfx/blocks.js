// How building blocks look: all their painted faces in one stack of pictures, the material that draws them, and small
// pictures of them for the menus.
import * as THREE from 'three';
import { U } from './uniforms.js';
import { FOLD, FRAG_PARS, DEPTH_FRAG } from './shaders.js';
import ART from '../../assets/img/blocks.json';

const S = ART.s, W = ART.w;
export const FACE = ART.n;
export const TINT = {}; // the average colour of each face, for what flies off it
let sheet = null; // canvas with every face, for the menus
export const CUT = 64; // the map of what is cut away covers so many squares each way
export const BU = {
  uTiles: { value: null }, uCrack: { value: FACE.crack }, uHid: { value: 0 },
  uCut: { value: new THREE.Vector4(0, 0, 0, 0) }, uCutMap: { value: null }, // first square, and how far the house has opened
  uPop: { value: Array.from({ length: 8 }, () => new THREE.Vector4(1e6, 0, 0, 1)) }, // blocks just laid: square, layer, square, size
};
export async function loadBlocks(url) {
  const N = Object.keys(FACE).length; let d = null; try { const r = await fetch(url); if (!r.ok) throw new Error(url); const im = await createImageBitmap(await r.blob()); sheet = document.createElement('canvas'); sheet.width = im.width; sheet.height = im.height; const g = sheet.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); const s = new Uint32Array(g.getImageData(0, 0, im.width, im.height).data.buffer); d = new Uint32Array(S * S * N); for (let n = 0; n < N; n++) for (let y = 0; y < S; y++) { const o = (((n / W) | 0) * S + y) * im.width + (n % W) * S; d.set(s.subarray(o, o + S), n * S * S + (S - 1 - y) * S); } const names = Object.keys(FACE); for (let n = 0; n < N; n++) { let r = 0, gr = 0, b = 0, c = 0; for (let i = n * S * S; i < (n + 1) * S * S; i += 7) { const v = d[i]; if (v >>> 24 < 128) continue; r += v & 255; gr += (v >> 8) & 255; b += (v >> 16) & 255; c++; } c ||= 1; TINT[names[n]] = (Math.round(r / c) << 16) | (Math.round(gr / c) << 8) | Math.round(b / c); } for (let i = 0; i < d.length; i++) if (d[i] >>> 24 < 8) d[i] = ((i / S / S) | 0) === FACE.crack ? 0x2a1d3a : 0xf4e6cc; } catch (e) { if (DEV) console.warn('blocks', e); d = new Uint32Array(S * S * N).fill(0xffb0c8d8); }
  const t = new THREE.DataArrayTexture(new Uint8Array(d.buffer), S, S, N); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.wrapS = t.wrapT = THREE.ClampToEdgeWrapping; t.needsUpdate = true; BU.uTiles.value = t;
}

// dat: which face, light in the corner, kind (+ 8 for every stage of damage), tone. edg: distance to the four edges that show, in half units.
const VERT = /* glsl */`
${FOLD}
varying vec3 vN; varying vec3 vW; varying vec4 vC; varying vec4 vS; varying float vK; varying float vF; varying vec3 vT; varying vec2 vD;
uniform mat4 uShadowMat; uniform vec4 uPop[8]; attribute vec4 dat; attribute vec4 edg;
void main(){
  vec3 p = (modelMatrix * vec4(position, 1.0)).xyz, n = normalize(mat3(modelMatrix) * normal), q = floor((p - n * 0.04) * 0.5);
  for (int i = 0; i < 8; i++) { vec4 u = uPop[i]; if (u.x < 1e5 && distance(q, u.xyz) < 0.25) { vec3 c = q * 2.0 + vec3(1.0, 0.7, 1.0); p = c + (p - c) * u.w; } }
  vF = foldAt(p.xz); p.y *= 1.0 - vF; vN = n; vW = p; vC = edg * 2.0; vT = vec3(uv, dat.x); vK = dat.y / 255.0; vD = vec2(dat.z, dat.w / 255.0);
  vS = uShadowMat * vec4(p + n * 0.07, 1.0); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
#ifdef DEPTH
  float k = mod(dat.z, 8.0); if (k > 1.5 && k < 3.5) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); // light falls through glass
#endif
}`;
// Kinds: 0 plain, 1 shines, 2 window pane, 3 glass, 4 no snow.
const FRAG = /* glsl */`
${FRAG_PARS}
precision highp sampler2DArray;
uniform sampler2DArray uTiles; uniform sampler2D uCutMap; uniform vec4 uCut; uniform float uCrack, uHid; varying vec3 vT; varying vec2 vD;
void main(){
  float kd = floor(vD.x + 0.5), hurt = floor(kd / 8.0), kind = kd - hurt * 8.0, by = bayer(gl_FragCoord.xy); vec3 N = normalize(vN);
  if (uCut.w > 0.0) { vec2 c = floor((vW.xz - N.xz * 0.03) * 0.5) - uCut.xy; if (min(c.x, c.y) >= 0.0 && max(c.x, c.y) < ${CUT}.0) { float h = texelFetch(uCutMap, ivec2(c), 0).r * 31.875 - 2.0; if (vW.y > h && by < uCut.w) discard; } }
  if (uHid > 0.0 && vW.z > uHero.z + 0.3 && vW.y > uHero.y + 0.4) { vec2 d = (gl_FragCoord.xy - uHeroPx.xy) / uHeroPx.z; float k = length(d * vec2(1.0, 0.8)); if (k < 1.0 && by > 1.0 - uHid * (0.88 - smoothstep(0.4, 1.0, k) * 0.88)) discard; }
  bool pane = kind > 1.5 && kind < 2.5, see = pane || (kind > 2.5 && kind < 3.5);
  if (!gl_FrontFacing) { if (see) discard; // looking into a wall that is cut open: its paper core
    vec3 l = uSky * 0.8 + uSunCol * 0.42; if (uLightAmt > 0.0) { vec3 lm = texture(uLightMap, (vW.xz - uMapSize.zw) / uMapSize.xy).rgb; l += lm * lm * 2.4 * uLightAmt; } gl_FragColor = vec4(toSrgb(fogIt(vec3(0.76, 0.64, 0.48) * l, vW)), 0.0); return; }
  vec4 t = texture(uTiles, vT); float glow = 0.0;
  if (t.a < 0.5) { float w = pane ? smoothstep(0.25, 0.8, uLightAmt) : 0.0; if (by > w) discard; gl_FragColor = vec4(toSrgb(fogIt(vec3(1.5, 0.92, 0.42) * (0.75 + 0.35 * vT.y), vW)), 0.5); return; }
  vec3 c = t.rgb * vD.y * 1.12; float e = min(min(vC.x, vC.y), min(vC.z, vC.w)), ln = 1.0 - smoothstep(0.022, 0.062, e); c = mix(c, c * 1.22 + 0.07, ln * 0.6); c *= 0.7 + 0.3 * vK;
  if (hurt > 0.0) { vec4 k = texture(uTiles, vec3(vT.xy, uCrack)); c = mix(c, vec3(0.045, 0.03, 0.06), k.a * min(1.0, 0.34 * hurt)); if (hurt > 1.5) { k = texture(uTiles, vec3(1.0 - vT.y, vT.x, uCrack)); c = mix(c, vec3(0.045, 0.03, 0.06), k.a * 0.3 * hurt); } }
  float sn = uWx.x * 0.92; if (sn > 0.0 && kind < 3.5) c = mix(c, vec3(0.86, 0.91, 1.0) * (1.0 - 0.2 * uWx.x), sn * smoothstep(0.3, 0.75, N.y + (texture(uNoise, vW.xz * 0.09).r - 0.5) * 0.5));
  vec3 l = lightAt(N, vW, vK), V = normalize(uCam - vW); float rim = pow(1.0 - max(0.0, dot(N, V)), 3.0) * (0.4 + 0.6 * N.y) * (1.0 - vF); vec3 o = c * l + uRim * max(rim, 0.0) * (0.3 + c);
  if (kind > 0.5 && kind < 1.5) { float lum = dot(t.rgb, vec3(0.3, 0.55, 0.15)), g = smoothstep(0.12, 0.5, lum); o = mix(o, t.rgb * (1.25 + 0.55 * uLightAmt), g); glow = g * (0.3 + 0.5 * uLightAmt); }
  gl_FragColor = vec4(toSrgb(fogIt(o, vW)), glow);
}`;
export const blockMat = () => new THREE.ShaderMaterial({ uniforms: { ...U, ...BU }, vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide });
export const blockDepth = () => new THREE.ShaderMaterial({ defines: { DEPTH: 1 }, uniforms: { ...U, ...BU }, vertexShader: VERT, fragmentShader: DEPTH_FRAG, side: THREE.DoubleSide });

/* ---------- small pictures ---------- */
const pics = new Map();
// boxes: [x0, y0, z0, x1, y1, z1, side, top] in a square of 2 units; drawn from the south-east, above.
export function boxPic(key, boxes, size = 96, span = 2.1) {
  const k = key + '@' + size; let v = pics.get(k); if (v) return v; if (!sheet) return ''; const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; const q = size / (span * 1.86), X = (x, z) => size / 2 + (x - z) * q * 0.866, Y = (x, y, z) => size * 0.53 + (x + z) * q * 0.5 - y * q * 0.98;
  const face = (f, a, b, d, u0, v0, u1, v1, dark, lit) => { if (f === undefined) return; const n = FACE[f] ?? 0, sx = (n % W) * S, sy = ((n / W) | 0) * S, w = (u1 - u0) * S, h = (v1 - v0) * S; if (w <= 0 || h <= 0) return; g.save(); g.setTransform((b[0] - a[0]) / w, (b[1] - a[1]) / w, (d[0] - a[0]) / h, (d[1] - a[1]) / h, a[0], a[1]); g.beginPath(); g.rect(-0.5, -0.5, w + 1, h + 1); g.clip(); g.drawImage(sheet, sx + u0 * S, sy + v0 * S, w, h, -0.5, -0.5, w + 1, h + 1); g.globalCompositeOperation = 'source-atop'; if (dark) { g.fillStyle = `rgba(40,20,60,${dark})`; g.fillRect(-1, -1, w + 2, h + 2); } if (lit) { g.fillStyle = `rgba(255,250,225,${lit})`; g.fillRect(-1, -1, w + 2, h + 2); } g.restore(); };
  for (const [x0, y0, z0, x1, y1, z1, sd, tp] of boxes) {
    const P = (x, y, z) => [X(x - 1, z - 1), Y(x - 1, y - 1, z - 1)]; // seen: south (left), east (right), top
    face(sd, P(x0, y1, z1), P(x1, y1, z1), P(x0, y0, z1), x0 / 2, 1 - y1 / 2, x1 / 2, 1 - y0 / 2, 0.1, 0); face(sd, P(x1, y1, z1), P(x1, y1, z0), P(x1, y0, z1), 1 - z1 / 2, 1 - y1 / 2, 1 - z0 / 2, 1 - y0 / 2, 0.3, 0); face(tp ?? sd, P(x0, y1, z0), P(x1, y1, z0), P(x0, y1, z1), x0 / 2, z0 / 2, x1 / 2, z1 / 2, 0, 0.12);
  }
  v = c.toDataURL('image/png'); pics.set(k, v); return v;
}
export const facePic = (f, size = 48) => { const k = 'f:' + f + size; let v = pics.get(k); if (v || !sheet) return v || ''; const c = document.createElement('canvas'), n = FACE[f] ?? 0; c.width = c.height = size; c.getContext('2d').drawImage(sheet, (n % W) * S, ((n / W) | 0) * S, S, S, 0, 0, size, size); v = c.toDataURL('image/png'); pics.set(k, v); return v; };
