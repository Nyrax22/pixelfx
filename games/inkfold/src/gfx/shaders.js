// World shaders. One vertex/fragment pair, specialised with #defines, so every object takes light the same way
// and stands up out of the page together when the island opens.
import { ACROSS, DOWN } from './surface.js';

export const FOLD = /* glsl */`
uniform float uTime, uFold, uFoldDir; uniform vec4 uWave; uniform vec4 uHero;
// How flat the page still is at a point. A ring runs outward and the world stands up behind it.
float foldAt(vec2 xz){ if (uFoldDir == 0.0) return uFold; return smoothstep(uWave.z - 3.5, uWave.z + 3.5, distance(xz, uWave.xy)); }
float ripple(vec2 xz){ if (uWave.w == 0.0) return 0.0; float k = clamp(1.0 - abs(distance(xz, uWave.xy) - uWave.z) / 5.0, 0.0, 1.0); return k * k * (3.0 - 2.0 * k) * uWave.w; }
vec3 toLin(vec3 c){ return c * (c * (c * 0.305306011 + 0.682171111) + 0.012522878); }
`;

export const WORLD_VERT = /* glsl */`
${FOLD}
varying vec3 vN; varying vec3 vW; varying vec4 vC; varying vec4 vS; varying float vK; varying float vF;
#ifdef CHUNK
uniform vec4 uFoe[3]; varying vec3 vO;
#endif
uniform mat4 uShadowMat;
attribute vec4 acol;
#ifndef TERRAIN
#define SURF
#define PLATE_X ${ACROSS.toFixed(1)}
#define PLATE_Y ${DOWN.toFixed(1)}
attribute vec4 aloc; varying vec4 vL; flat varying vec3 vD; // place on the model and how hidden it is; surface, direction of its grain, strength
#endif
#ifdef SKIN
attribute vec4 sidx; attribute vec4 swgt; uniform mat4 uBones[BONES];
#endif
#ifdef CHUNK
attribute vec3 abase;
#ifdef BAKED
uniform vec4 uHit[4];
#endif
#endif
#if defined(TERRAIN) && !defined(TOP)
attribute float alvl;
#endif
#ifdef FXVARY
varying vec2 vUv;
#endif
#ifdef OUTLINE
uniform float uOutline;
#endif
void main(){
#ifdef TOP
  vec3 p = position, n = vec3(0.0, 1.0, 0.0); float alvl = p.y < -0.1 ? -1.0 : p.y * 0.5; vC = vec4(0.0);
#elif defined(UPN)
  vec3 p = position, n = vec3(0.0, 1.0, 0.0);
#else
  vec3 p = position, n = normal;
#endif
  vK = 0.0; vF = uFold;
#ifdef SURF
  vD = vec3(mod(aloc.y, 32.0), floor(aloc.y / 32.0), aloc.w / 255.0); vL = vec4(p, aloc.z / 255.0);
#ifdef ACTOR
  { float k = vD.x - 25.0 + 7.0 * vD.y; if (vD.x > 24.5 && k > 31.5) vD = vec3(k - 7.0, 9.0, vD.z * 1.6); } // a skin (HIDES): its layer; 9 stands for it below
#endif
#ifdef SKIN
  vL.xyz *= 1.9; vD.z *= 0.62; // fur and feathers are finer than bark and stone
#endif
#endif
#ifdef TOP
#elif defined(RAWCOL)
  vC = acol;
#else
  vC = vec4(toLin(acol.rgb), acol.a);
#endif
#ifdef SKIN
  mat4 sm = swgt.x * uBones[int(sidx.x + 0.5)] + swgt.y * uBones[int(sidx.y + 0.5)] + swgt.z * uBones[int(sidx.z + 0.5)] + swgt.w * uBones[int(sidx.w + 0.5)];
  p = (sm * vec4(p, 1.0)).xyz; n = mat3(sm) * n;
#endif
#ifdef CHUNK
  float sway = step(0.1, acol.a) * step(acol.a, 0.6);
  float h = p.y - abase.y; { float a = aloc.x * 0.0245436926, ca = cos(a), sa = sin(a); vec3 q = p - abase; vL.xyz = vec3(q.x * ca - q.z * sa, q.y, q.x * sa + q.z * ca); }
  float w = sin(uTime * 1.6 + abase.x * 0.35 + abase.z * 0.27) + 0.5 * sin(uTime * 2.7 + abase.x * 0.8);
  p.xz += sway * w * 0.016 * h * h * vec2(0.8, 0.5) / (1.0 + h * 0.18);
#ifdef BAKED
  for (int i = 0; i < 4; i++) { vec2 q = abs(abase.xz - uHit[i].xy); if (q.x + q.y < 0.05) { float a = uHit[i].w * exp(-uHit[i].z * 6.5); p.x += sin(uHit[i].z * 46.0) * a * (0.05 + h * 0.055); p.y += h * a * 0.05 * sin(uHit[i].z * 38.0 + 1.0); } } // struck by a tool
#endif
  float r = ripple(abase.xz); vF = foldAt(abase.xz);
  if (vF > 0.001) { // turned back round its foot, lying on the page, swinging up
    float a = vF * 1.5, ca = cos(a), sa = sin(a), dz = p.z - abase.z; p.z = abase.z + dz * ca - h * sa; h = h * ca + max(dz * sa, 0.0) * 0.2; n = vec3(n.x, n.y * ca + n.z * sa, n.z * ca - n.y * sa); }
  p.y = abase.y * (1.0 - vF) + h * (1.0 - 0.35 * r) + r * 1.1;
  vec3 wp = p; vec3 wn = n;
  // Trees and roofs between the camera and the hero turn see-through.
  vK = (abase.z > uHero.z + 0.6 && abs(abase.x - uHero.x) < 6.5 && h > 1.2) ? uHero.w : 0.0;
  vO = vec3(0.0); if (h > 1.0) for (int i = 0; i < 3; i++) if (uFoe[i].w > 0.5 && abase.z > uFoe[i].z + 0.5 && abs(abase.x - uFoe[i].x) < 5.5) vO[i] = 1.0;
#elif defined(TERRAIN)
  vF = foldAt(p.xz); vec3 wp = p; wp.y = p.y * (1.0 - vF) + alvl * 0.05 * vF; wp.y += ripple(p.xz) * 0.4 * step(0.5, alvl);
  vec3 wn = n; vK = alvl;
#elif defined(USE_INSTANCING)
  vL.xyz *= length(instanceMatrix[0].xyz); vec3 ib = instanceMatrix[3].xyz; vec3 q = mat3(instanceMatrix) * p; vec3 wn = mat3(instanceMatrix) * n;
  float r = ripple(ib.xz); vF = foldAt(ib.xz);
  vec3 wp = ib + q; wp.y = ib.y * (1.0 - vF) + q.y * (1.0 - 0.4 * r) + r * 0.7;
#else
#ifdef SURF
  vL.xyz *= length(modelMatrix[0].xyz);
#endif
  vec3 wp = (modelMatrix * vec4(p, 1.0)).xyz; vec3 wn = mat3(modelMatrix) * n; vF = foldAt(modelMatrix[3].xz);
#endif
#ifdef FXVARY
  vUv = uv;
#endif
#ifdef OUTLINE
  wp += normalize(wn) * uOutline;
#endif
  vN = wn; vW = wp;
  vS = uShadowMat * vec4(wp + normalize(wn) * 0.07, 1.0);
  gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
#ifdef SURF
  if (vD.x > 24.5 && vD.y < 8.5) { float k = vD.x - 25.0 + 7.0 * vD.y; vL = vec4((vec2(mod(k, PLATE_X), floor(k / PLATE_X)) + (vec2(aloc.x, aloc.z) * 0.98 + 2.55) / 255.0) / vec2(PLATE_X, PLATE_Y), 0.0, 0.0); // a painted picture: which one, and the place on it
#ifdef DEPTH
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0);
#endif
  } else if (vD.x > 19.5 && vD.y < 8.5) { float k = floor(aloc.x + 0.5); vL.xy = vec2(mod(k, 2.0), floor(mod(k, 4.0) * 0.5)) * 0.96 + 0.02; // a leaf card: which corner this is
#ifdef DEPTH
    gl_Position = vec4(2.0, 2.0, 2.0, 1.0); // the crown behind the leaves throws the shadow
#endif
  }
#endif
}`;

// The painted surface of a model, laid on from the side it faces most. 1 = colour stays as it is.
export const SURFACE = /* glsl */`
precision highp sampler2DArray; uniform sampler2DArray uDetail; varying vec4 vL; flat varying vec3 vD;
#ifdef ACTOR
uniform sampler2D uPlate;
#endif
vec4 surface(){
#ifdef ACTOR
  if (vD.x > 24.5 && vD.y < 8.5) return texture(uPlate, vL.xy);
#endif
  // the factors keep faces that lean by exactly 45 degrees from flickering between two sides
  vec3 q = vL.xyz * 0.5, g = abs(cross(dFdx(vL.xyz), dFdy(vL.xyz))) * vec3(1.0, 1.09, 0.95); if (vD.y > 8.5) {} else if (vD.y > 1.5) { q = q.xzy; g = g.xzy; } else if (vD.y > 0.5) { q = q.yxz; g = g.yxz; }
  vec2 uv = vD.x > 19.5 && vD.y < 8.5 ? vL.xy : g.x > max(g.y, g.z) ? q.zy : g.y > g.z ? q.xz : q.xy; vec4 t = texture(uDetail, vec3(uv, vD.x)); vec3 f = t.rgb * 2.0; return vec4(mix(vec3(1.0), f * f, vD.z), t.a); }
`;

export const FRAG_PARS = /* glsl */`
precision highp float; precision highp sampler2DShadow;
uniform float uTime, uLightAmt, uShadowAmt, uShadowTexel, uCloud;
#ifdef BIOME
float uSnow = 0.0;
#else
uniform float uSnow;
#endif
uniform vec3 uSunDir, uSunCol, uSky, uGround, uFogCol, uRim, uCam, uFoliage, uFoliage2, uHeroPx; uniform vec2 uFog; uniform vec4 uHero, uMapSize;
uniform sampler2D uNoise, uLightMap; uniform sampler2DShadow uShadowMap;
uniform vec4 uPL[4]; uniform vec3 uPLC[4]; uniform vec2 uWx;
varying vec3 vN; varying vec3 vW; varying vec4 vC; varying vec4 vS; varying float vK; varying float vF;
#ifdef CHUNK
uniform vec3 uFoePx[3]; varying vec3 vO;
#endif
// Very bright colours are pressed together below white, so that snow and plaster keep their shape in the sun.
vec3 toSrgb(vec3 c){ c = max(c, 0.0); float m = max(c.r, max(c.g, c.b)); if (m > 0.66) c = mix(min(c, 1.0), c * (0.66 + 0.34 * (1.0 - exp((0.66 - m) * 2.94))) / m, 0.8); return max(1.055 * pow(c, vec3(0.4166667)) - 0.055, 0.0); }
float bayer(vec2 p){ ivec2 i = ivec2(p) & 3; int k = i.x + i.y * 4;
  const float m[16] = float[16](0.,8.,2.,10.,12.,4.,14.,6.,3.,11.,1.,9.,15.,7.,13.,5.); return (m[k] + 0.5) / 16.0; }
float shadowAt(){
  float amt = uShadowAmt * (1.0 - vF); if (amt < 0.01) return 1.0;
  vec3 c = vS.xyz; if (c.x < 0.0 || c.x > 1.0 || c.y < 0.0 || c.y > 1.0 || c.z > 1.0) return 1.0;
  c.z -= 0.0008; float s = 0.0, t = uShadowTexel;
  s += texture(uShadowMap, vec3(c.xy + vec2(-0.6, -1.1) * t, c.z));
  s += texture(uShadowMap, vec3(c.xy + vec2( 1.1, -0.5) * t, c.z));
  s += texture(uShadowMap, vec3(c.xy + vec2( 0.5,  1.1) * t, c.z));
  s += texture(uShadowMap, vec3(c.xy + vec2(-1.1,  0.6) * t, c.z));
  vec2 e = smoothstep(vec2(0.0), vec2(0.06), c.xy) * smoothstep(vec2(0.0), vec2(0.06), 1.0 - c.xy);
  return mix(1.0, s * 0.25, amt * e.x * e.y);
}
// Light that reaches a point: sky + sun + the baked torch map + up to four moving lights.
vec3 lightAt(vec3 N, vec3 P, float ao){
  float nl = dot(N, uSunDir); float wrap = clamp(nl * 0.78 + 0.22, 0.0, 1.0); wrap = wrap * wrap * (3.0 - 2.0 * wrap);
  float sh = shadowAt();
  if (uCloud > 0.0) sh *= 1.0 - uCloud * smoothstep(0.5, 0.68, texture(uNoise, P.xz * 0.0052 + uTime * vec2(0.0035, 0.0016)).b) * (1.0 - vF);
  vec3 l = mix(uGround, uSky, N.y * 0.5 + 0.5) * ao + uSunCol * wrap * sh;
  if (uLightAmt > 0.0) { vec3 lm = texture(uLightMap, (P.xz - uMapSize.zw) / uMapSize.xy).rgb; l += lm * lm * 3.4 * uLightAmt; }
  for (int i = 0; i < 4; i++) { vec4 L = uPL[i]; if (L.w <= 0.0) continue; vec3 d = L.xyz - P; float a = clamp(1.0 - dot(d, d) / (L.w * L.w), 0.0, 1.0); l += uPLC[i] * a * a * (0.55 + 0.45 * max(0.0, dot(N, normalize(d)))); }
  return l;
}
// Distance haze. Where the page is still flat the world is only a brown drawing on it, with a glow where it wakes.
vec3 fogIt(vec3 c, vec3 P){ c = mix(c, uFogCol, smoothstep(uFog.x, uFog.y, distance(P, uCam)));
  if (vF > 0.0) { float l = dot(c, vec3(0.3, 0.55, 0.15)); c = mix(c, vec3(1.0, 0.82, 0.58) * (0.16 + l * 0.8), vF * 0.9) + vF * (1.0 - vF) * vec3(1.6, 1.15, 0.5); } return c; }
`;

// The big island has six regions at once: which one a point belongs to comes from two small maps of weights and a noise
// that tears the border. Its colours are looked up in tables; everywhere else they are plain uniforms.
export const BIO = /* glsl */`
#ifdef BIOME
#define MAPR uRect
uniform sampler2D uBioA, uBioB; uniform float uWorld; uniform vec4 uRect;
int bioAt(vec2 xz, vec3 n1, vec3 n2, out float e, out int second){
  vec4 a = texture(uBioA, xz * uWorld), b = texture(uBioB, xz * uWorld); vec3 o = (n1 - 0.5) * 0.5 + (n2.grb - 0.5) * 0.2;
  float w[6] = float[6](a.r + o.x, a.g - o.x, a.b + o.y, a.a - o.y, b.r + o.z, b.g - o.z);
  int k = 0; second = 0; float m = w[0], s = -9.0; for (int i = 1; i < 6; i++) { if (w[i] > m) { s = m; second = k; m = w[i]; k = i; } else if (w[i] > s) { s = w[i]; second = i; } }
  e = m - s; return k; }
#else
#define MAPR uMapSize
#endif
`;

export const WORLD_FRAG = /* glsl */`
${FRAG_PARS}
#ifndef TERRAIN
#define SURF
${SURFACE}
#endif
#ifdef ACTOR
uniform vec4 uFlash; uniform float uDissolve, uAlpha; uniform vec3 uTint, uDisCol; uniform vec4 uHue;
#endif
#ifdef PAINT
uniform vec3 uPaint;
#endif
void main(){
  vec3 N = normalize(vN); float glow = 0.0, ao = 1.0, flag = vC.a; vec3 c = vC.rgb;
#ifdef SURF
  vec4 sf = surface(); float hid = vL.w; if (vD.y > 8.5) { if (!gl_FrontFacing) N = -N; } else if (vD.x > 24.5) { if (sf.a < 0.1 + 0.62 * bayer(gl_FragCoord.xy)) discard; if (!gl_FrontFacing) N = -N; } else if (vD.x > 19.5) { if (sf.a < 0.42) discard; } else if (!gl_FrontFacing) N = -N;
#else
  if (!gl_FrontFacing) N = -N;
#endif
#ifndef ACTOR
  if (flag > 0.1 && flag < 0.6) { // foliage takes the colours of the region
#ifndef BAKED
    float l = dot(c, vec3(0.35, 0.5, 0.15)); float big = texture(uNoise, vW.xz * 0.013).r;
    vec3 f = mix(uFoliage, uFoliage2, clamp((flag - 0.2) * 3.0 + (big - 0.5) * 2.2, 0.0, 1.0)); c = f * (0.5 + l * 2.3);
#endif
    ao = 0.72 + 0.28 * smoothstep(0.0, 3.0, vW.y); }
#endif
#ifdef SURF
  c *= sf.rgb * (1.0 - 0.34 * hid); ao *= 1.0 - 0.72 * hid;
#endif
#ifdef PAINT
  c *= uPaint;
#endif
#ifdef ACTOR
  if (uHue.w > 0.0) { float l = dot(c, vec3(0.3, 0.55, 0.15)), q = c.b / max(c.r, 0.01), skin = smoothstep(0.5, 0.75, c.r) * smoothstep(0.1, 0.18, q) * smoothstep(0.62, 0.42, q); c = mix(c, uHue.rgb * (0.25 + l * 1.8), uHue.w * (1.0 - 0.88 * skin)); }
  c *= uTint;
  if (uAlpha < 1.0 && bayer(gl_FragCoord.xy) > uAlpha) discard;
  if (uDissolve > 0.0) { float dn = texture(uNoise, vW.xy * 0.13 + vW.zz * 0.09).g; if (dn < uDissolve * 1.08) discard; float e = 1.0 - smoothstep(0.0, 0.12, dn - uDissolve * 1.08); c = mix(c, uDisCol, e); glow = max(glow, e * 0.9); }
#endif
#ifdef CHUNK
  if (vK > 0.5) { // window onto the hero
    vec2 d = (gl_FragCoord.xy - uHeroPx.xy) / uHeroPx.z; float k = length(d * vec2(1.0, 0.8)); if (k < 1.0 && bayer(gl_FragCoord.xy) > smoothstep(0.45, 1.0, k) * 0.9 + 0.12) discard; }
  if (vO.x + vO.y + vO.z > 0.3) for (int i = 0; i < 3; i++) if (vO[i] > 0.5) { // and onto those it is fighting
    vec2 d = (gl_FragCoord.xy - uFoePx[i].xy) / uFoePx[i].z; float k = dot(d, d); if (k < 1.0 && bayer(gl_FragCoord.xy) > k * 0.9 + 0.1) discard; }
#endif
#ifndef ACTOR
#ifdef BAKED
  float sn = uWx.x * 0.92;
#else
  float sn = max(uSnow, uWx.x * 0.92);
#endif
  if (sn > 0.0 && flag < 0.9) c = mix(c, vec3(0.86, 0.91, 1.0) * (1.0 - 0.2 * uWx.x), sn * smoothstep(0.25, 0.7, N.y + (texture(uNoise, vW.xz * 0.09).r - 0.5) * 0.6));
#endif
  vec3 l = lightAt(N, vW, ao);
  vec3 V = normalize(uCam - vW); float rim = pow(1.0 - max(0.0, dot(N, V)), 3.0) * (0.4 + 0.6 * N.y) * (1.0 - vF);
  vec3 o = c * l + uRim * max(rim, 0.0) * (0.35 + c);
#ifdef ACTOR
  if (flag > 0.1 && flag < 0.22) { // wet or polished: the sky above and one bright window in it
    float g = clamp(flag * 8.5 - 0.8333, 0.0, 1.0); vec3 R = reflect(-V, N); float a = dot(R, vec3(-0.42, 0.78, 0.46)), lit = dot(l, vec3(0.3, 0.5, 0.2));
    o += g * lit * (smoothstep(0.93, 0.975, a) * vec3(0.95, 0.97, 1.0) + smoothstep(0.35, 1.0, a) * 0.2 * (0.35 * uSky + c) + pow(1.0 - max(0.0, dot(N, V)), 2.5) * smoothstep(-0.3, 0.8, R.y) * 0.32 * (0.5 * uSky + c)); }
#endif
  if (flag > 0.9) { float fl = 0.85 + 0.15 * sin(uTime * 9.0 + vW.x * 3.0 + vW.z * 5.0); o = c * 1.9 * fl; glow = 0.85; }
#ifdef ACTOR
  o = mix(o, uFlash.rgb, uFlash.a);
#endif
  gl_FragColor = vec4(toSrgb(fogIt(o, vW)), glow);
}`;

// Ground tops: grass, paths, stone, ink and shade are painted from the map's distance fields.
export const GROUND_COL = /* glsl */`
#ifdef BIOME
uniform vec4 uBG[18]; vec3 uG1, uG2, uG3;
void bioCol(int b){ uG1 = uBG[b * 3].rgb; uG2 = uBG[b * 3 + 1].rgb; uG3 = uBG[b * 3 + 2].rgb; uSnow = uBG[b * 3].a; }
#else
uniform vec3 uG1, uG2, uG3;
#endif
// Three shades of grass that run into each other; t: the blades, which let one shade reach into the other.
vec2 sheets(vec2 xz){ vec3 a = texture(uNoise, xz * 0.0125).rgb, b = texture(uNoise, xz * 0.052).rgb; return vec2(a.r * 0.66 + b.r * 0.34 - 0.52, a.g * 0.6 + b.g * 0.4 - 0.62); }
vec3 grassMix(vec2 xz, float lvl, float t){ vec2 m = sheets(xz) + t; vec3 c = mix(uG1, uG2, smoothstep(-0.07, 0.07, m.x)); c = mix(c, uG3, smoothstep(-0.05, 0.09, m.y)); return c * (0.95 + 0.045 * lvl); }
vec3 grassCol(vec2 xz, float lvl){ return grassMix(xz, lvl, 0.0); }
`;
export const GROUND_FRAG = /* glsl */`
${FRAG_PARS}
${BIO}
${GROUND_COL}
uniform sampler2D uGroundMap, uGroundMap2, uTurf; uniform vec3 uInk; uniform float uPlank;
#ifdef BIOME
uniform vec3 uBP[18]; vec3 uP1, uP2, uP3;
#else
uniform vec3 uP1, uP2, uP3;
#endif
void main(){
  vec3 N = vec3(0.0, 1.0, 0.0); vec2 pxz = vW.xz, uvp = (pxz - MAPR.zw) / MAPR.xy;
  vec4 g = texture(uGroundMap, uvp), g2 = texture(uGroundMap2, uvp);
  vec3 n1 = texture(uNoise, pxz * 0.0105).rgb, n2 = texture(uNoise, pxz * 0.071).rgb; float n3 = texture(uNoise, vW.xz * 0.43).b;
#ifdef BIOME
  float bE; int bB, bA = bioAt(pxz, n1, n2, bE, bB); bioCol(bA); uSnow = max(uSnow, uWx.x); uP1 = uBP[bA * 3]; uP2 = uBP[bA * 3 + 1]; uP3 = uBP[bA * 3 + 2];
#endif
  vec3 tf = texture(uTurf, pxz * 0.0781).rgb * 2.0, tg = texture(uTurf, pxz.yx * 0.0293 + 0.37).rgb * 2.0; // painted blades, earth and rock; the second, larger copy hides that the first repeats
  float bl = tf.r - 1.0; vec3 c = grassMix(pxz, vK, bl * 0.22); { float f = 1.0 + bl * 0.9 + (tg.r - 1.0) * 0.45; c *= f * f * (0.97 + 0.06 * n3); }
#ifdef BIOME // where two regions meet they run into each other
  if (bE < 0.09) { vec3 a1 = uG1, a2 = uG2, a3 = uG3; float s0 = uSnow; bioCol(bB); vec3 o = grassMix(pxz, vK, bl * 0.22) * (1.0 + bl * 1.4); float k = 0.5 * (1.0 - smoothstep(0.0, 0.09, bE + bl * 0.1)); c = mix(c, o, k); uSnow = mix(s0, uSnow, k); uSnow = max(uSnow, uWx.x); uG1 = a1; uG2 = a2; uG3 = a3; }
#endif
  // second paint (stone slabs or planks): g.a is its distance field
  float w2 = (g.a - 0.5) * 8.0 + (n2.r - 0.5) * 0.7; float k2 = smoothstep(-0.05, 0.05, w2);
  if (k2 > 0.0) {
    vec2 q = uPlank > 0.5 ? pxz / vec2(3.4, 0.62) : pxz / vec2(1.34, 0.98); float row = floor(q.y); q.x += mod(row, 2.0) * 0.5 + row * 0.13; vec2 cell = floor(q), f = fract(q); float hsh = fract(sin(dot(cell, vec2(12.9898, 78.233))) * 43758.5453);
    float ex = min(f.x, 1.0 - f.x) * (uPlank > 0.5 ? 3.4 : 1.34), ey = min(f.y, 1.0 - f.y) * (uPlank > 0.5 ? 0.62 : 0.98); float e = min(ex, ey);
    float jn = smoothstep(0.02, 0.085, e + (n2.b - 0.5) * 0.05); float hl = smoothstep(0.2, 0.05, abs(e - 0.1)) * step(f.y, 0.5);
    float rk = 1.0 + (texture(uTurf, pxz * 0.0781 + cell * 0.31).b * 2.0 - 1.0) * 0.9; vec3 st = uP3 * (0.88 + 0.2 * hsh) * rk * rk * (1.0 + 0.12 * hl); st = mix(uP3 * 0.52, st, jn);
    st = mix(st, c * 0.9, smoothstep(0.6, 0.76, n1.b * 0.4 + n2.g * 0.6 + bl * 0.12) * 0.6 * (1.0 - uPlank)); st = mix(st, c * 0.82, (1.0 - jn) * 0.45 * (1.0 - uPlank)); c = mix(c, st, k2); }
  // path
  float w1 = (g.r - 0.5) * 8.0 + (n2.g - 0.5) * 0.9 - bl * 0.9; float k1 = smoothstep(-0.14, 0.14, w1) * (1.0 - k2);
  float er = 1.0 + (tf.g - 1.0) * 1.1 + (tg.g - 1.0) * 0.5; vec3 pc = mix(uP1, uP2, smoothstep(0.4, 0.6, n2.r * 0.7 + n1.g * 0.3)) * er * er;
  c = mix(c, pc * mix(0.8, 1.0, smoothstep(0.0, 0.55, w1)), k1);
  // shade at the foot of cliffs and walls
  float ao = mix(0.5, 1.0, smoothstep(0.0, 0.62, g.b)); c *= mix(vec3(0.6, 0.58, 0.78), vec3(1.0), ao);
  if (uSnow > 0.0) { float ks = uSnow * (1.0 - k1 * 0.7) * (1.0 - k2 * 0.6) * smoothstep(0.2, 0.5, n1.b + 0.25); c = mix(c, vec3(0.84, 0.9, 1.0) * (0.9 + 0.14 * n2.r - 0.2 * uWx.x) * mix(vec3(0.6, 0.66, 0.86), vec3(1.0), ao), ks); }
  vec3 l = lightAt(N, vW, 1.0); vec3 o = c * l; float glow = 0.0;
  if (uWx.y > 0.0) { o *= 1.0 - 0.16 * uWx.y; float pn = n2.r * 0.62 + n1.g * 0.38, pd = smoothstep(0.664, 0.674, pn); vec3 rf = uSky * (1.0 + 0.6 * (n2.g - 0.5)) * vec3(0.86, 1.04, 1.2); o = mix(o, mix(o * 0.72, rf, 0.62), pd * uWx.y); o += uSky * 0.16 * uWx.y * smoothstep(0.664, 0.671, pn) * (1.0 - smoothstep(0.673, 0.683, pn)); } // wet ground, puddles that mirror the sky
  // spilled ink: a wet stain
  float wi = (g.g - 0.5) * 8.0 + (n2.b - 0.5) * 0.55; float ki = smoothstep(-0.02, 0.05, wi);
  if (ki > 0.0) {
    vec3 V = normalize(uCam - vW), H = normalize(uSunDir + V); vec3 iN = normalize(vec3((n2.r - 0.5) * 0.5, 1.0, (n2.g - 0.5) * 0.5)); float sp = pow(max(0.0, dot(iN, H)), 60.0) * 1.1;
    vec3 ic = uInk * (0.5 + 0.6 * l) + sp * vec3(0.7, 0.75, 1.0) + uInk * 1.6 * smoothstep(0.25, 0.0, wi);
    o = mix(o, ic, ki); }
  gl_FragColor = vec4(toSrgb(fogIt(o, vW)), glow);
}`;

// The cut edge of each layer: a pale torn rim. uv.x runs along, uv.y across.
export const RIM_FRAG = /* glsl */`
${FRAG_PARS}
varying vec2 vUv;
#ifdef BIOME
uniform vec3 uBR[12];
#else
uniform vec3 uRimA, uRimB;
#endif
void main(){
#ifdef BIOME
  int bi = int(vC.a * 255.0 + 0.5); vec3 uRimA = uBR[bi * 2], uRimB = uBR[bi * 2 + 1]; uSnow = max(bi == 3 ? 1.0 : 0.0, uWx.x);
#endif
  float n = texture(uNoise, vW.xz * 0.23).r; float v = vUv.y + (n - 0.5) * 0.5;
  if (v > 0.8) discard;
  vec3 l = lightAt(vec3(0.0, 1.0, 0.0), vW, 1.0); vec3 c = mix(uRimA, uRimB, smoothstep(0.3, 0.8, v)) * (0.94 + 0.1 * n); if (uSnow > 0.0) c = mix(c, vec3(0.93, 0.96, 1.0), uSnow);
  gl_FragColor = vec4(toSrgb(fogIt(c * l, vW)), 0.0);
}`;

// Cliff sides: stacked sheets of paper. acol.r = height up the wall, acol.g = which sheet, acol.b = 1 on the lip of a sheet.
export const CLIFF_FRAG = /* glsl */`
${FRAG_PARS}
#ifdef BIOME
uniform vec3 uBC[18];
#else
uniform vec3 uC1, uC2, uC3;
#endif
void main(){
#ifdef BIOME
  int bi = int(vC.a * 255.0 + 0.5); vec3 uC1 = uBC[bi * 3], uC2 = uBC[bi * 3 + 1], uC3 = uBC[bi * 3 + 2]; uSnow = max(bi == 3 ? 1.0 : 0.0, uWx.x);
#endif
  vec3 N = normalize(vN); float y = vW.y;
  float n = texture(uNoise, vec2((vW.x - vW.z) * 0.05, y * 0.11)).r, n2 = texture(uNoise, vec2((vW.x + vW.z) * 0.21, y * 0.6)).g;
  float band = vC.r; vec3 c = mix(uC1, uC2, smoothstep(0.05, 0.95, band + (n - 0.5) * 0.5));
  float s = fract(vC.g * 127.5 + 0.01); c *= 0.9 + 0.2 * step(0.4, s); c = mix(c, uC3, smoothstep(0.55, 0.75, n) * 0.5);
  c *= 0.88 + 0.24 * n2; c = mix(c, uC3 * 1.25, vC.b * 0.55); c *= mix(0.55, 1.0, smoothstep(0.0, 0.45, band));
  if (uSnow > 0.0) c = mix(c, vec3(0.8, 0.87, 1.0), uSnow * max(vC.b, smoothstep(0.8, 1.0, band + (n2 - 0.5) * 0.4)) * 0.9);
  vec3 l = lightAt(N, vW, 1.0);
  gl_FragColor = vec4(toSrgb(fogIt(c * l, vW)), 0.0);
}`;

export const WATER_FRAG = /* glsl */`
${FRAG_PARS}
${BIO}
uniform sampler2D uGroundMap, uGroundMap2; uniform vec3 uInk;
#ifdef BIOME
uniform vec3 uBW[18], uSea[3], uPaper;
#else
uniform vec3 uW1, uW2, uW3;
#endif
void main(){
  vec2 pxz = vW.xz; float t = uTime;
  float d = texture(uGroundMap2, (pxz - MAPR.zw) / MAPR.xy).r * 4.0; // distance to the shore
#ifdef BIOME
  vec4 ba = texture(uBioA, vW.xz * uWorld), bb = texture(uBioB, vW.xz * uWorld); float sea = bb.b * 64.0; ba *= ba * ba; bb.rg *= bb.rg * bb.rg; float bs = 1.0 / (ba.r + ba.g + ba.b + ba.a + bb.r + bb.g);
  vec3 W[3]; for (int i = 0; i < 3; i++) W[i] = mix((uBW[i] * ba.r + uBW[3 + i] * ba.g + uBW[6 + i] * ba.b + uBW[9 + i] * ba.a + uBW[12 + i] * bb.r + uBW[15 + i] * bb.g) * bs, uSea[i], smoothstep(1.0, 20.0, sea) * 0.85);
  vec3 uW1 = W[0], uW2 = W[1], uW3 = W[2];
#endif
  vec2 fl = vec2(0.03, 0.02) * t;
  vec3 n1 = texture(uNoise, pxz * 0.045 + fl).rgb, n2 = texture(uNoise, pxz * 0.075 - fl * 1.6).rgb;
  float k = n1.r + n2.g; vec3 c = mix(uW2, uW1, smoothstep(0.1, 2.6, d));
  float ca = 1.0 - smoothstep(0.0, 0.045, abs(k - 1.0)); c = mix(c, uW3, ca * 0.4);
  float foam = 1.0 - smoothstep(0.0, 0.03, abs(d - 0.5 - 0.2 * sin(t * 1.2 + n1.b * 9.0)) - 0.05 - 0.05 * n2.r); float edge = 1.0 - smoothstep(0.1, 0.26, d + (n2.b - 0.5) * 0.25);
  c = mix(c, vec3(0.93, 0.97, 1.0), clamp(foam * 0.75 + edge, 0.0, 1.0));
#ifdef BIOME // far out the sea has not been painted yet: bare paper with waves in pen
  float un = smoothstep(-0.7, 0.7, sea - 43.0 + (n1.b - 0.5) * 14.0); if (un > 0.0) { float pen = 1.0 - smoothstep(0.0, 0.03, abs(n1.r + n1.g - 1.0)); c = mix(c, mix(uPaper, vec3(0.16, 0.13, 0.22), pen * 0.55 * smoothstep(0.45, 0.6, n2.b)), un); }
#endif
  vec3 V = normalize(uCam - vW); vec3 N = normalize(vec3((n1.g - 0.5) * 0.7, 1.0, (n2.b - 0.5) * 0.7)); float sp = pow(max(0.0, dot(N, normalize(uSunDir + V))), 90.0) * (1.0 - vF);
  vec3 l = lightAt(vec3(0.0, 1.0, 0.0), vW, 1.0); vec3 o = c * l + sp * uSunCol * 0.7;
  // spilled ink drifting on the water
  vec2 iw = (n1.rg - 0.5) * 1.2; float wi = (texture(uGroundMap, (pxz + iw - MAPR.zw) / MAPR.xy).g - 0.5) * 8.0, ki = smoothstep(-0.02, 0.05, wi);
  if (ki > 0.0) { vec3 ic = uInk * (0.5 + 0.6 * l) + sp * 0.8 + uInk * 1.6 * smoothstep(0.25, 0.0, wi); o = mix(o, ic, ki * 0.9); }
  gl_FragColor = vec4(toSrgb(fogIt(o, vW)), sp * 0.5);
}`;

// The book page the whole world stands on, and the desk around it.
export const PAGE_FRAG = /* glsl */`
${FRAG_PARS}
uniform sampler2D uPage; uniform vec4 uPageRect; uniform vec3 uPageCol, uDesk;
void main(){
  vec2 uv = (vW.xz - uPageRect.xy) / uPageRect.zw;
  float n = texture(uNoise, vW.xz * 0.02).r, n2 = texture(uNoise, vW.xz * 0.21).g;
  float inside = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);
  vec3 pg = uPageCol * (0.95 + 0.07 * n + 0.04 * n2); float t = texture(uPage, uv).r; pg = mix(pg, vec3(0.16, 0.11, 0.09), t * 0.6 * inside);
  vec2 e = min(uv, 1.0 - uv) * uPageRect.zw; float ed = min(e.x, e.y); pg *= mix(0.8, 1.0, smoothstep(0.0, 6.0, ed));
  float gut = abs(uv.x - 0.5) * uPageRect.z; pg *= mix(0.7, 1.0, smoothstep(0.0, 5.0, gut));
  vec3 dk = uDesk * (0.8 + 0.35 * texture(uNoise, vW.xz * vec2(0.004, 0.05)).r); dk *= mix(0.35, 1.0, smoothstep(0.0, 5.0, -ed)); vec3 c = mix(dk, pg, smoothstep(-0.06, 0.06, ed));
  vec3 o = c * lightAt(vec3(0.0, 1.0, 0.0), vW, 1.0);
  gl_FragColor = vec4(toSrgb(fogIt(o, vW)), 0.0);
}`;

// Grass tufts: instanced blades that take the colour of the ground under them and lean away from the hero.
export const GRASS_VERT = /* glsl */`
${FOLD}
varying vec3 vN; varying vec3 vW; varying vec4 vC; varying vec4 vS; varying float vK; varying float vF;
uniform mat4 uShadowMat; uniform vec4 uPush[6];
attribute vec4 ia; attribute vec2 ib; void main(){
  float s = sin(ia.w), c = cos(ia.w); vec3 p = position * ib.x; p.xz = vec2(p.x * c - p.z * s, p.x * s + p.z * c);
  vF = foldAt(ia.xz); float t = position.y; // 0 at the root, 1 at the tip
  float w = sin(uTime * 1.9 + ia.x * 0.5 + ia.z * 0.35) + 0.45 * sin(uTime * 4.1 + ia.x * 1.7 + ia.z); p.xz += t * t * w * 0.11 * vec2(0.9, 0.45);
  for (int i = 0; i < 6; i++) { vec2 aw = ia.xz - uPush[i].xy; float k = max(0.0, 1.0 - length(aw) / max(uPush[i].z, 0.01)); p.xz += t * normalize(aw + 0.001) * k * 0.65; p.y *= 1.0 - 0.55 * k; }
  float r = ripple(ia.xz); vec3 wp = vec3(ia.x, ia.y * (1.0 - vF), ia.z) + p; wp.y += r * 0.5;
  vN = normalize(vec3(normal.x * 0.3, 1.0, 0.35)); vW = wp; vK = ib.y; vC = vec4(t, position.x, 0.0, 0.0); vS = uShadowMat * vec4(ia.xyz + vec3(0.0, 0.1, 0.0), 1.0);
  gl_Position = projectionMatrix * viewMatrix * vec4(wp, 1.0);
}`;
export const GRASS_FRAG = /* glsl */`
${FRAG_PARS}
${GROUND_COL}
#ifdef BIOME
uniform vec3 uBF[6];
#endif
void main(){
#ifdef BIOME
  int bi = int(vK * 0.125 + 0.001); float vk = vK - float(bi) * 8.0; bioCol(bi); vec3 fol = uBF[bi];
#else
  float vk = vK; vec3 fol = uFoliage2;
#endif
  float lv = floor(vk), hue = fract(vk); vec3 c = grassCol(vW.xz, lv); vec3 tip = mix(c * 1.4, fol * 1.45, hue * 0.7);
  c = mix(c * 0.86, tip, vC.x * vC.x);
  if (uSnow > 0.0) c = mix(c, vec3(0.85, 0.91, 1.0), uSnow * (0.3 + 0.6 * vC.x));
  vec3 l = lightAt(vec3(0.0, 1.0, 0.0), vW, 1.0);
  gl_FragColor = vec4(toSrgb(fogIt(c * l, vW)), 0.0);
}`;

export const DEPTH_FRAG = 'void main(){ gl_FragColor = vec4(1.0); }';
