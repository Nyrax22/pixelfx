// How building blocks look: all their painted faces in one stack of pictures, the material that draws them, and small
// pictures of them for the menus.
import * as THREE from 'three';
import { U } from './uniforms.js';
import { FOLD, FRAG_PARS, DEPTH_FRAG, BIO, GROUND_COL } from './shaders.js';
import ART from '../../assets/img/blocks.json';

const S = ART.s, W = ART.w, PAD = ART.p, STEP = S + 2 * PAD, at = (n) => [(n % W) * STEP + PAD, ((n / W) | 0) * STEP + PAD]; // where a face lies in the picture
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
  const N = Object.keys(FACE).length; let d = null; try { const r = await fetch(url); if (!r.ok) throw new Error(url); const im = await createImageBitmap(await r.blob()); sheet = document.createElement('canvas'); sheet.width = im.width; sheet.height = im.height; const g = sheet.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); const s = new Uint32Array(g.getImageData(0, 0, im.width, im.height).data.buffer); d = new Uint32Array(S * S * N); for (let n = 0; n < N; n++) for (let y = 0; y < S; y++) { const [ax, ay] = at(n), o = (ay + y) * im.width + ax; d.set(s.subarray(o, o + S), n * S * S + (S - 1 - y) * S); } const names = Object.keys(FACE); for (let n = 0; n < N; n++) { let r = 0, gr = 0, b = 0, c = 0; for (let i = n * S * S; i < (n + 1) * S * S; i += 7) { const v = d[i]; if (v >>> 24 < 128) continue; r += v & 255; gr += (v >> 8) & 255; b += (v >> 16) & 255; c++; } c ||= 1; TINT[names[n]] = (Math.round(r / c) << 16) | (Math.round(gr / c) << 8) | Math.round(b / c); } for (let i = 0; i < d.length; i++) if (d[i] >>> 24 < 8) d[i] = ((i / S / S) | 0) === FACE.crack ? 0x2a1d3a : 0xf4e6cc; } catch (e) { if (DEV) console.warn('blocks', e); d = new Uint32Array(S * S * N).fill(0xffb0c8d8); }
  const t = new THREE.DataArrayTexture(new Uint8Array(d.buffer), S, S, N); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; t.colorSpace = THREE.SRGBColorSpace; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.needsUpdate = true; BU.uTiles.value = t;
}

// dat: which face, light in the corner, kind (+ 8 for every stage of damage), tone. edg: how much the edge is worn, and the place within the block.
const VERT = /* glsl */`
${FOLD}
varying vec3 vN; varying vec3 vW; varying vec4 vC; varying vec4 vS; varying float vK; varying float vF; varying vec3 vT; varying vec2 vD;
uniform mat4 uShadowMat; uniform vec4 uPop[8]; attribute vec4 dat; attribute vec4 edg;
void main(){
  vec3 p = (modelMatrix * vec4(position, 1.0)).xyz, n = normalize(mat3(modelMatrix) * normal), q = floor((p - (edg.yzw * 2.0 - 1.0) * 0.06) * 0.5);
  for (int i = 0; i < 8; i++) { vec4 u = uPop[i]; if (u.x < 1e5 && distance(q, u.xyz) < 0.25) { vec3 c = q * 2.0 + vec3(1.0, 0.7, 1.0); p = c + (p - c) * u.w; } }
  vF = foldAt(p.xz); p.y *= 1.0 - vF; vN = n; vW = p; vC = edg; vT = vec3(uv, dat.x); vK = dat.y / 255.0; vD = vec2(dat.z, dat.w / 255.0);
  vS = uShadowMat * vec4(p + n * 0.07, 1.0); gl_Position = projectionMatrix * viewMatrix * vec4(p, 1.0);
#ifdef DEPTH
  float k = mod(dat.z, 8.0); if (k > 1.5 && k < 3.5) gl_Position = vec4(2.0, 2.0, 2.0, 1.0); // light falls through glass
#endif
}`;
// Kinds: 0 plain, 1 shines, 2 window pane, 3 glass, 4 no snow, 5 turf and 6 path, which take the colours of the land they lie in.
const FRAG = /* glsl */`
${FRAG_PARS}
${BIO}
${GROUND_COL}
precision highp sampler2DArray;
#ifdef BIOME
uniform sampler2D uTurf; uniform vec3 uBP[18];
#endif
uniform sampler2DArray uTiles; uniform sampler2D uCutMap; uniform vec4 uCut; uniform float uCrack, uHid; varying vec3 vT; varying vec2 vD;
void main(){
  float kd = floor(vD.x + 0.5), hurt = floor(kd / 8.0), kind = kd - hurt * 8.0, by = bayer(gl_FragCoord.xy); vec3 N = normalize(vN);
  bool cut = false; if (uCut.w > 0.0) { vec2 c = floor((vW.xz - N.xz * 0.03) * 0.5) - uCut.xy; if (min(c.x, c.y) >= 0.0 && max(c.x, c.y) < ${CUT}.0) { float h = texelFetch(uCutMap, ivec2(c), 0).r * 31.875 - 2.0; if (vW.y > h && by < uCut.w) discard; cut = h < 29.5; } }
  if (uHid > 0.0 && vW.z > uHero.z + 0.3 && vW.y > uHero.y + 0.4) { vec2 d = (gl_FragCoord.xy - uHeroPx.xy) / uHeroPx.z; float k = length(d * vec2(1.0, 0.8)); if (k < 1.0 && by > 1.0 - uHid * (0.88 - smoothstep(0.4, 1.0, k) * 0.88)) discard; }
  bool pane = kind > 1.5 && kind < 2.5, see = pane || (kind > 2.5 && kind < 3.5);
  if (!gl_FrontFacing) { if (see) discard; vec3 core = cut ? vec3(0.76, 0.64, 0.48) : textureLod(uTiles, vec3(0.5, 0.5, vT.z), 6.0).rgb * 0.7; // looking into a wall that is cut open: its paper core
    vec3 l = uSky * 0.8 + uSunCol * 0.42; if (uLightAmt > 0.0) { vec3 lm = texture(uLightMap, (vW.xz - uMapSize.zw) / uMapSize.xy).rgb; l += lm * lm * 2.4 * uLightAmt; } gl_FragColor = vec4(toSrgb(fogIt(core * l, vW)), 0.0); return; }
  vec4 t = texture(uTiles, kind > 4.5 ? vec3(vT.x, clamp(vT.y, 0.02, 0.98), vT.z) : vT); float glow = 0.0;
  if (t.a < 0.5) { float w = pane ? smoothstep(0.25, 0.8, uLightAmt) : 0.0; if (by > w) discard; gl_FragColor = vec4(toSrgb(fogIt(vec3(1.5, 0.92, 0.42) * (0.75 + 0.35 * vT.y), vW)), 0.5); return; }
  vec3 c = t.rgb * vD.y * 1.12; if (kind < 4.5) c = mix(c, c * 1.2 + 0.035, vC.x * vC.x * 0.5);
#ifdef BIOME
  if (kind > 4.5) { // painted like the ground around it
    vec2 xz = vW.xz; vec3 n1 = texture(uNoise, xz * 0.0105).rgb, n2 = texture(uNoise, xz * 0.071).rgb; float bE; int bB, bA = bioAt(xz, n1, n2, bE, bB); bioCol(bA); uSnow = max(uSnow, uWx.x);
    vec3 tf = texture(uTurf, xz * 0.0781).rgb * 2.0, tg = texture(uTurf, xz.yx * 0.0293 + 0.37).rgb * 2.0, g; float fl = smoothstep(0.3, 0.72, N.y), k = fl;
    if (kind < 5.5) { float bl = tf.r - 1.0, f = 1.0 + bl * 0.9 + (tg.r - 1.0) * 0.45, gr = smoothstep(0.0, 0.09, t.g - max(t.r, t.b)); g = grassMix(xz, floor(vW.y * 0.5 + 0.02), bl * 0.22) * mix(0.55 + t.g * 1.6, f * f, fl); k = max(gr, fl); }
    else { float er = 1.0 + (tf.g - 1.0) * 1.1 + (tg.g - 1.0) * 0.5; g = mix(uBP[bA * 3], uBP[bA * 3 + 1], smoothstep(0.4, 0.6, n2.r * 0.7 + n1.g * 0.3)) * er * er; }
    g = mix(g, vec3(0.84, 0.9, 1.0) * (0.9 + 0.14 * n2.r), uSnow * smoothstep(0.2, 0.5, n1.b + 0.25) * (kind < 5.5 ? 1.0 : 0.4)); c = mix(c, g, k); }
#endif
  c *= 0.7 + 0.3 * vK;
  if (hurt > 0.0) { vec4 k = texture(uTiles, vec3(vT.xy, uCrack)); c = mix(c, vec3(0.045, 0.03, 0.06), k.a * min(1.0, 0.34 * hurt)); if (hurt > 1.5) { k = texture(uTiles, vec3(1.0 - vT.y, vT.x, uCrack)); c = mix(c, vec3(0.045, 0.03, 0.06), k.a * 0.3 * hurt); } }
  float sn = uWx.x * 0.92; if (sn > 0.0 && (kind < 3.5 || kind > 4.5)) c = mix(c, vec3(0.86, 0.91, 1.0) * (1.0 - 0.2 * uWx.x), sn * smoothstep(0.3, 0.75, N.y + (texture(uNoise, vW.xz * 0.09).r - 0.5) * 0.5));
  vec3 l = lightAt(N, vW, vK), V = normalize(uCam - vW); float rim = pow(1.0 - max(0.0, dot(N, V)), 3.0) * (0.4 + 0.6 * N.y) * (1.0 - vF); vec3 o = c * l + uRim * max(rim, 0.0) * (0.3 + c);
  if (kind > 0.5 && kind < 1.5) { float lum = dot(t.rgb, vec3(0.3, 0.55, 0.15)), g = smoothstep(0.12, 0.5, lum); o = mix(o, t.rgb * (1.25 + 0.55 * uLightAmt), g); glow = g * (0.3 + 0.5 * uLightAmt); }
  gl_FragColor = vec4(toSrgb(fogIt(o, vW)), glow);
}`;
// mesher: knows the colours of the lands; without it blocks look as in a picture.
export const blockMat = (mesher) => new THREE.ShaderMaterial({ defines: mesher ? { BIOME: 1 } : {}, uniforms: { ...U, ...BU, ...(mesher ? { ...mesher.bio, uBG: mesher.pal.uBG, uBP: mesher.pal.uBP, uRect: { value: new THREE.Vector4(1, 1, 0, 0) } } : { uG1: { value: new THREE.Color() }, uG2: { value: new THREE.Color() }, uG3: { value: new THREE.Color() } }) }, vertexShader: VERT, fragmentShader: FRAG, side: THREE.DoubleSide });
export const blockDepth = () => new THREE.ShaderMaterial({ defines: { DEPTH: 1 }, uniforms: { ...U, ...BU }, vertexShader: VERT, fragmentShader: DEPTH_FRAG, side: THREE.DoubleSide });

/* ---------- small pictures ---------- */
const pics = new Map();
// boxes: [x0, y0, z0, x1, y1, z1, side, top] in a square of 2 units; drawn from the south-east, above.
export function boxPic(key, boxes, size = 96, span = 2.1) {
  const k = key + '@' + size; let v = pics.get(k); if (v) return v; if (!sheet) return ''; const c = document.createElement('canvas'); c.width = c.height = size; const g = c.getContext('2d'); g.imageSmoothingQuality = 'high'; const q = size / (span * 1.86), X = (x, z) => size / 2 + (x - z) * q * 0.866, Y = (x, y, z) => size * 0.53 + (x + z) * q * 0.5 - y * q * 0.98;
  const face = (f, a, b, d, u0, v0, u1, v1, dark, lit) => { if (f === undefined) return; const [sx, sy] = at(FACE[f] ?? 0), w = (u1 - u0) * S, h = (v1 - v0) * S; if (w <= 0 || h <= 0) return; g.save(); g.setTransform((b[0] - a[0]) / w, (b[1] - a[1]) / w, (d[0] - a[0]) / h, (d[1] - a[1]) / h, a[0], a[1]); g.beginPath(); g.rect(-0.5, -0.5, w + 1, h + 1); g.clip(); g.drawImage(sheet, sx + u0 * S, sy + v0 * S, w, h, -0.5, -0.5, w + 1, h + 1); g.globalCompositeOperation = 'source-atop'; if (dark) { g.fillStyle = `rgba(40,20,60,${dark})`; g.fillRect(-1, -1, w + 2, h + 2); } if (lit) { g.fillStyle = `rgba(255,250,225,${lit})`; g.fillRect(-1, -1, w + 2, h + 2); } g.restore(); };
  for (const [x0, y0, z0, x1, y1, z1, sd, tp] of boxes) {
    const P = (x, y, z) => [X(x - 1, z - 1), Y(x - 1, y - 1, z - 1)]; // seen: south (left), east (right), top
    face(sd, P(x0, y1, z1), P(x1, y1, z1), P(x0, y0, z1), x0 / 2, 1 - y1 / 2, x1 / 2, 1 - y0 / 2, 0.1, 0); face(sd, P(x1, y1, z1), P(x1, y1, z0), P(x1, y0, z1), 1 - z1 / 2, 1 - y1 / 2, 1 - z0 / 2, 1 - y0 / 2, 0.3, 0); face(tp ?? sd, P(x0, y1, z0), P(x1, y1, z0), P(x0, y1, z1), x0 / 2, z0 / 2, x1 / 2, z1 / 2, 0, 0.12);
  }
  v = c.toDataURL('image/png'); pics.set(k, v); return v;
}
export const facePic = (f, size = 48) => { const k = 'f:' + f + size; let v = pics.get(k); if (v || !sheet) return v || ''; const c = document.createElement('canvas'), [sx, sy] = at(FACE[f] ?? 0); c.width = c.height = size; c.getContext('2d').drawImage(sheet, sx, sy, S, S, 0, 0, size, size); v = c.toDataURL('image/png'); pics.set(k, v); return v; };
