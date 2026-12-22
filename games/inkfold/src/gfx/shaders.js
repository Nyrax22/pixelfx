// World shaders. One vertex/fragment pair, specialised with #defines, so every object folds, hops,
// takes light and turns into pixels the same way.
export const FOLD = /* glsl */`
uniform float uTime, uFold, uFoldDir; uniform vec4 uWave; uniform vec4 uHero;
// How flat the world is at a point. While folding, a ring runs outward from the hero and presses it down.
float foldAt(vec2 xz){ if (uFoldDir == 0.0) return uFold; float k = 1.0 - smoothstep(uWave.z - 3.5, uWave.z + 3.5, distance(xz, uWave.xy)); return uFoldDir > 0.0 ? k : 1.0 - k; }
float ripple(vec2 xz){ if (uWave.w == 0.0) return 0.0; float k = clamp(1.0 - abs(distance(xz, uWave.xy) - uWave.z) / 5.0, 0.0, 1.0); return k * k * (3.0 - 2.0 * k) * uWave.w; }
vec3 toLin(vec3 c){ return c * (c * (c * 0.305306011 + 0.682171111) + 0.012522878); }
`;

export const WORLD_VERT = /* glsl */`
${FOLD}
varying vec3 vN; varying vec3 vW; varying vec4 vC; varying vec4 vS; varying float vK; varying float vF;
uniform mat4 uShadowMat;
attribute vec4 acol;
#ifdef SKIN
attribute vec4 sidx; attribute vec4 swgt; uniform mat4 uBones[BONES];
#endif
#ifdef CHUNK
attribute vec3 abase;
#endif
#ifdef TERRAIN
attribute float alvl;
#endif
#ifdef FXVARY
varying vec2 vUv;
#endif
#ifdef OUTLINE
uniform float uOutline;
#endif
void main(){
  vec3 p = position, n = normal; vK = 0.0; vF = uFold;
#ifdef RAWCOL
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
  float h = p.y - abase.y;
  float w = sin(uTime * 1.6 + abase.x * 0.35 + abase.z * 0.27) + 0.5 * sin(uTime * 2.7 + abase.x * 0.8);
  p.xz += sway * w * 0.016 * h * h * vec2(0.8, 0.5) / (1.0 + h * 0.18);
  float r = ripple(abase.xz); vF = foldAt(abase.xz);
  p.y = abase.y * (1.0 - vF) + h * (1.0 - 0.35 * r) + r * 1.1;
  vec3 wp = p; vec3 wn = n;
  // Trees and roofs between the camera and the hero turn see-through.
  vK = (abase.z > uHero.z + 0.6 && abs(abase.x - uHero.x) < 6.5 && h > 1.2) ? uHero.w : 0.0;
#elif defined(TERRAIN)
  vF = foldAt(p.xz); vec3 wp = p; wp.y = p.y * (1.0 - vF) + alvl * 0.05 * vF; wp.y += ripple(p.xz) * 0.4 * step(0.5, alvl);
  vec3 wn = n; vK = alvl;
#elif defined(USE_INSTANCING)
  vec3 ib = instanceMatrix[3].xyz; vec3 q = mat3(instanceMatrix) * p; vec3 wn = mat3(instanceMatrix) * n;
  float r = ripple(ib.xz); vF = foldAt(ib.xz);
  vec3 wp = ib + q; wp.y = ib.y * (1.0 - vF) + q.y * (1.0 - 0.4 * r) + r * 0.7;
#else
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
}`;

export const FRAG_PARS = /* glsl */`
precision highp float; precision highp sampler2DShadow;
uniform float uTime, uSnow, uLightAmt, uShadowAmt, uShadowTexel, uTexel, uCloud;
uniform vec3 uSunDir, uSunCol, uSky, uGround, uFogCol, uRim, uCam, uFoliage, uFoliage2, uHeroPx; uniform vec2 uFog; uniform vec4 uHero, uMapSize;
uniform sampler2D uNoise, uLightMap; uniform sampler2DShadow uShadowMap;
uniform vec4 uPL[4]; uniform vec3 uPLC[4];
varying vec3 vN; varying vec3 vW; varying vec4 vC; varying vec4 vS; varying float vK; varying float vF;
vec3 toSrgb(vec3 c){ c = max(c, 0.0); return max(1.055 * pow(c, vec3(0.4166667)) - 0.055, 0.0); }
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
  if (vF > 0.5) { float f2 = floor(wrap * 2.0 + 0.62) / 2.0; wrap = f2 * 0.7 + 0.22; }
  float sh = shadowAt();
  if (uCloud > 0.0) sh *= 1.0 - uCloud * smoothstep(0.5, 0.68, texture(uNoise, P.xz * 0.0052 + uTime * vec2(0.0035, 0.0016)).b) * (1.0 - vF);
  vec3 l = mix(uGround, uSky, N.y * 0.5 + 0.5) * ao + uSunCol * wrap * sh;
  if (uLightAmt > 0.0) { vec3 lm = texture(uLightMap, (P.xz - uMapSize.zw) / uMapSize.xy).rgb; l += lm * lm * 3.4 * uLightAmt; }
  for (int i = 0; i < 4; i++) { vec4 L = uPL[i]; if (L.w <= 0.0) continue; vec3 d = L.xyz - P; float a = clamp(1.0 - dot(d, d) / (L.w * L.w), 0.0, 1.0); l += uPLC[i] * a * a * (0.55 + 0.45 * max(0.0, dot(N, normalize(d)))); }
  return l;
}
vec3 fogIt(vec3 c, vec3 P){ float d = distance(P, uCam); float f = smoothstep(uFog.x, uFog.y, d) * (1.0 - vF); return mix(c, uFogCol, f); }
`;

export const WORLD_FRAG = /* glsl */`
${FRAG_PARS}
#ifdef ACTOR
uniform vec4 uFlash; uniform float uDissolve, uAlpha; uniform vec3 uTint, uDisCol; uniform vec4 uHue;
#endif
#ifdef PAINT
uniform vec3 uPaint;
#endif
void main(){
  vec3 N = normalize(vN); if (!gl_FrontFacing) N = -N;
  vec3 c = vC.rgb; float glow = 0.0; float ao = 1.0; float flag = vC.a;
  if (flag > 0.1 && flag < 0.6) { // foliage takes the colours of the region
    float l = dot(c, vec3(0.35, 0.5, 0.15)); float big = texture(uNoise, vW.xz * 0.013).r;
    vec3 f = mix(uFoliage, uFoliage2, clamp((flag - 0.2) * 3.0 + (big - 0.5) * 2.2, 0.0, 1.0)); c = f * (0.5 + l * 2.3);
    ao = 0.72 + 0.28 * smoothstep(0.0, 3.0, vW.y); }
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
#endif
  if (uSnow > 0.0 && flag < 0.9) { float s = smoothstep(0.25, 0.7, N.y + (texture(uNoise, vW.xz * 0.09).r - 0.5) * 0.6) * uSnow;
#ifdef ACTOR
    s = 0.0;
#endif
    c = mix(c, vec3(0.86, 0.91, 1.0), s); }
  vec3 l = lightAt(N, vW, ao);
  vec3 V = normalize(uCam - vW); float rim = pow(1.0 - max(0.0, dot(N, V)), 3.0) * (0.4 + 0.6 * N.y) * (1.0 - vF);
  vec3 o = c * l + uRim * max(rim, 0.0) * (0.35 + c);
  if (flag > 0.9) { float fl = 0.85 + 0.15 * sin(uTime * 9.0 + vW.x * 3.0 + vW.z * 5.0); o = c * 1.9 * fl; glow = 0.85; }
#ifdef ACTOR
  o = mix(o, uFlash.rgb, uFlash.a);
#endif
  gl_FragColor = vec4(toSrgb(fogIt(o, vW)), glow);
}`;

// Ground tops: grass, paths, stone, ink and shade are painted from the map's distance fields.
export const GROUND_COL = /* glsl */`
uniform vec3 uG1, uG2, uG3;
// Two sheets of coloured paper laid over the base sheet; each has a crisp cut edge.
vec2 sheets(vec2 xz){ vec3 a = texture(uNoise, xz * 0.0125).rgb, b = texture(uNoise, xz * 0.052).rgb; return vec2(a.r * 0.66 + b.r * 0.34 - 0.52, a.g * 0.6 + b.g * 0.4 - 0.62); }
vec3 grassCol(vec2 xz, float lvl){ vec2 m = sheets(xz); vec3 c = mix(uG1, uG2, smoothstep(-0.004, 0.004, m.x)); c = mix(c, uG3, smoothstep(-0.004, 0.004, m.y)); return c * (0.95 + 0.045 * lvl); }
`;
export const GROUND_FRAG = /* glsl */`
${FRAG_PARS}
${GROUND_COL}
uniform sampler2D uGroundMap, uGroundMap2, uPixPat; uniform vec3 uP1, uP2, uP3, uInk; uniform float uPlank;
void main(){
  vec3 N = vec3(0.0, 1.0, 0.0); bool flat2 = vF > 0.5;
  vec2 pxz = flat2 ? (floor(vW.xz / uTexel) + 0.5) * uTexel : vW.xz; vec2 uvp = (pxz - uMapSize.zw) / uMapSize.xy;
  vec4 g = texture(uGroundMap, uvp), g2 = texture(uGroundMap2, uvp);
  vec3 n1 = texture(uNoise, pxz * 0.0105).rgb, n2 = texture(uNoise, pxz * 0.071).rgb; float n3 = texture(uNoise, vW.xz * 0.43).b;
  vec2 sd = -uSunDir.xz * 0.2; vec3 c = grassCol(pxz, vK);
  if (!flat2) { vec2 m = sheets(vW.xz), ms = sheets(vW.xz - sd); // the sheet above throws a thin shadow
    float s1 = smoothstep(-0.004, 0.012, ms.x) * (1.0 - smoothstep(-0.004, 0.004, m.x)), s2 = smoothstep(-0.004, 0.012, ms.y) * (1.0 - smoothstep(-0.004, 0.004, m.y));
    c *= 1.0 - 0.2 * max(s1, s2); c *= 1.0 + 0.1 * (smoothstep(0.012, 0.0, abs(m.x - 0.004)) + smoothstep(0.012, 0.0, abs(m.y - 0.004))); c *= 0.95 + 0.1 * n3; }
  // second paint (stone slabs or planks): g.a is its distance field
  float w2 = (g.a - 0.5) * 8.0 + (n2.r - 0.5) * 0.7; float k2 = smoothstep(-0.05, 0.05, w2);
  if (k2 > 0.0) {
    vec2 q = uPlank > 0.5 ? pxz / vec2(3.4, 0.62) : pxz / vec2(1.34, 0.98); float row = floor(q.y); q.x += mod(row, 2.0) * 0.5 + row * 0.13; vec2 cell = floor(q), f = fract(q); float hsh = fract(sin(dot(cell, vec2(12.9898, 78.233))) * 43758.5453);
    float ex = min(f.x, 1.0 - f.x) * (uPlank > 0.5 ? 3.4 : 1.34), ey = min(f.y, 1.0 - f.y) * (uPlank > 0.5 ? 0.62 : 0.98); float e = min(ex, ey);
    float jn = smoothstep(0.02, 0.085, e + (n2.b - 0.5) * 0.05); float hl = smoothstep(0.2, 0.05, abs(e - 0.1)) * step(f.y, 0.5);
    vec3 st = uP3 * (0.86 + 0.24 * hsh) * (0.94 + 0.12 * n3) * (1.0 + 0.12 * hl); st = mix(uP3 * 0.52, st, jn);
    st = mix(st, c * 0.9, smoothstep(0.62, 0.74, n1.b * 0.4 + n2.g * 0.6) * 0.55 * (1.0 - uPlank)); c = mix(c, st, k2); }
  // path
  float w1 = (g.r - 0.5) * 8.0 + (n2.g - 0.5) * 0.9 + (n3 - 0.5) * 0.12; float k1 = smoothstep(-0.03, 0.03, w1) * (1.0 - k2);
  vec3 pc = mix(uP1, uP2, smoothstep(0.47, 0.53, n2.r * 0.7 + n1.g * 0.3)) * (flat2 ? 1.0 : 0.95 + 0.1 * n3);
  if (k1 > 0.0 && !flat2) { float w1s = (texture(uGroundMap, (vW.xz + sd * 1.3 - uMapSize.zw) / uMapSize.xy).r - 0.5) * 8.0 + (texture(uNoise, (vW.xz + sd * 1.3) * 0.071).g - 0.5) * 0.9; pc *= mix(0.74, 1.0, smoothstep(-0.05, 0.1, w1s)); }
  c = mix(c, pc, k1); if (!flat2) c = mix(c, mix(uG2, vec3(1.0, 0.95, 0.8), 0.45), (1.0 - smoothstep(0.0, 0.055, abs(w1 + 0.06))) * (1.0 - k2) * 0.6);
  if (flat2) { // in 2D: a pixel pattern instead of noise
    ivec2 ip = ivec2(floor(vW.xz / uTexel)); vec4 pt = texelFetch(uPixPat, ip & 127, 0); float on = pt.a * (1.0 - max(k1, k2)); c = mix(c, c * (pt.r > 0.5 ? 1.3 : 0.76), on); c = mix(c, c * 0.84, step(0.5, pt.b) * k1); }
  // shade at the foot of cliffs and walls
  float ao = mix(0.5, 1.0, smoothstep(0.0, 0.62, g.b)); c *= mix(vec3(0.6, 0.58, 0.78), vec3(1.0), ao);
  if (uSnow > 0.0) { float ks = uSnow * (1.0 - k1 * 0.7) * (1.0 - k2 * 0.6) * smoothstep(0.2, 0.5, n1.b + 0.25); c = mix(c, vec3(0.84, 0.9, 1.0) * (0.9 + 0.14 * n2.r) * mix(vec3(0.6, 0.66, 0.86), vec3(1.0), ao), ks); }
  vec3 l = lightAt(N, vW, 1.0); vec3 o = c * l; float glow = 0.0;
  // ink: a wet stain in 3D, a hard wall with a bright lip in 2D
  float wi = (g.g - 0.5) * 8.0 + (n2.b - 0.5) * 0.55 * (1.0 - vF); float ki = smoothstep(-0.02, 0.05, wi);
  if (ki > 0.0) {
    vec3 V = normalize(uCam - vW), H = normalize(uSunDir + V); vec3 iN = normalize(vec3((n2.r - 0.5) * 0.5, 1.0, (n2.g - 0.5) * 0.5)); float sp = pow(max(0.0, dot(iN, H)), 60.0) * 1.1;
    vec3 ic = uInk * (0.5 + 0.6 * l) + sp * vec3(0.7, 0.75, 1.0) + uInk * 1.6 * smoothstep(0.25, 0.0, wi);
    if (flat2) { float hatch = step(0.5, fract((pxz.x + pxz.y) * 0.9)); ic = uInk * (0.75 + 0.5 * hatch); ic = mix(ic, uInk * 3.2 + 0.05, step(wi, 0.2)); }
    o = mix(o, ic, ki); }
  gl_FragColor = vec4(toSrgb(fogIt(o, vW)), glow);
}`;

// The cut edge of each layer: a pale torn rim in 3D, a contour line in 2D. uv.x runs along, uv.y across.
export const RIM_FRAG = /* glsl */`
${FRAG_PARS}
uniform vec3 uRimA, uRimB; varying vec2 vUv;
void main(){
  float n = texture(uNoise, vW.xz * 0.23).r; float v = vUv.y + (n - 0.5) * 0.5 * (1.0 - vF);
  if (vF > 0.5) { if (vUv.y > 0.62 || fract(vUv.x * 0.42) > 0.72) discard; gl_FragColor = vec4(toSrgb(uRimB * 0.34), 0.3); return; }
  if (v > 0.8) discard;
  vec3 l = lightAt(vec3(0.0, 1.0, 0.0), vW, 1.0); vec3 c = mix(uRimA, uRimB, smoothstep(0.3, 0.8, v)) * (0.94 + 0.1 * n); if (uSnow > 0.0) c = mix(c, vec3(0.93, 0.96, 1.0), uSnow);
  gl_FragColor = vec4(toSrgb(fogIt(c * l, vW)), 0.0);
}`;

// Cliff sides: stacked sheets of paper. acol.r = height up the wall, acol.g = which sheet, acol.b = 1 on the lip of a sheet.
export const CLIFF_FRAG = /* glsl */`
${FRAG_PARS}
uniform vec3 uC1, uC2, uC3;
void main(){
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
uniform sampler2D uGroundMap, uGroundMap2; uniform vec3 uW1, uW2, uW3, uInk;
void main(){
  vec2 pxz = vW.xz; float t = uTime; if (vF > 0.5) { pxz = (floor(vW.xz / uTexel) + 0.5) * uTexel; t = floor(uTime * 5.0) / 5.0; }
  float d = texture(uGroundMap2, (pxz - uMapSize.zw) / uMapSize.xy).r * 4.0; // distance to the shore
  vec2 fl = vec2(0.03, 0.02) * t;
  vec3 n1 = texture(uNoise, pxz * 0.045 + fl).rgb, n2 = texture(uNoise, pxz * 0.075 - fl * 1.6).rgb;
  float k = n1.r + n2.g; vec3 c = mix(uW2, uW1, smoothstep(0.1, 2.6, d));
  float ca = 1.0 - smoothstep(0.0, 0.045, abs(k - 1.0)); c = mix(c, uW3, ca * 0.4);
  float foam = 1.0 - smoothstep(0.0, 0.03, abs(d - 0.5 - 0.2 * sin(t * 1.2 + n1.b * 9.0)) - 0.05 - 0.05 * n2.r); float edge = 1.0 - smoothstep(0.1, 0.26, d + (n2.b - 0.5) * 0.25);
  c = mix(c, vec3(0.93, 0.97, 1.0), clamp(foam * 0.75 + edge, 0.0, 1.0));
  vec3 V = normalize(uCam - vW); vec3 N = normalize(vec3((n1.g - 0.5) * 0.7, 1.0, (n2.b - 0.5) * 0.7)); float sp = pow(max(0.0, dot(N, normalize(uSunDir + V))), 90.0) * (1.0 - vF);
  vec3 l = lightAt(vec3(0.0, 1.0, 0.0), vW, 1.0); vec3 o = c * l + sp * uSunCol * 0.7;
  // an ink line drawn across the water: a floating film in 3D, a wall in 2D
  vec2 iw = (n1.rg - 0.5) * 1.2 * (1.0 - vF); float wi = (texture(uGroundMap, (pxz + iw - uMapSize.zw) / uMapSize.xy).g - 0.5) * 8.0, ki = smoothstep(-0.02, 0.05, wi);
  if (ki > 0.0) { vec3 ic = uInk * (0.5 + 0.6 * l) + sp * 0.8 + uInk * 1.6 * smoothstep(0.25, 0.0, wi); if (vF > 0.5) { ic = uInk * (0.75 + 0.5 * step(0.5, fract((pxz.x + pxz.y) * 0.9))); ic = mix(ic, uInk * 3.2 + 0.05, step(wi, 0.2)); } else ki *= 0.9; o = mix(o, ic, ki); }
  gl_FragColor = vec4(toSrgb(fogIt(o, vW)), sp * 0.5);
}`;

// The book page the whole world stands on, and the desk around it.
export const PAGE_FRAG = /* glsl */`
${FRAG_PARS}
uniform sampler2D uPage, uGroundMap, uGroundMap2; uniform vec4 uPageRect; uniform vec3 uPageCol, uDesk, uInk, uPit;
void main(){
  vec2 uv = (vW.xz - uPageRect.xy) / uPageRect.zw;
  float n = texture(uNoise, vW.xz * 0.02).r, n2 = texture(uNoise, vW.xz * 0.21).g;
  float inside = step(0.0, uv.x) * step(uv.x, 1.0) * step(0.0, uv.y) * step(uv.y, 1.0);
  vec3 pg = uPageCol * (0.95 + 0.07 * n + 0.04 * n2); float t = texture(uPage, uv).r; pg = mix(pg, vec3(0.16, 0.11, 0.09), t * 0.6 * inside);
  vec2 e = min(uv, 1.0 - uv) * uPageRect.zw; float ed = min(e.x, e.y); pg *= mix(0.8, 1.0, smoothstep(0.0, 6.0, ed));
  float gut = abs(uv.x - 0.5) * uPageRect.z; pg *= mix(0.7, 1.0, smoothstep(0.0, 5.0, gut));
  vec3 dk = uDesk * (0.8 + 0.35 * texture(uNoise, vW.xz * vec2(0.004, 0.05)).r); dk *= mix(0.35, 1.0, smoothstep(0.0, 5.0, -ed)); vec3 c = mix(dk, pg, smoothstep(-0.06, 0.06, ed));
  vec3 l = lightAt(vec3(0.0, 1.0, 0.0), vW, 1.0); vec3 o = c * l; vec2 mu = (vW.xz - uMapSize.zw) / uMapSize.xy;
  // pits: bottomless in 3D, blank paper with a faint grid in 2D
  if (all(greaterThan(mu, vec2(0.0))) && all(lessThan(mu, vec2(1.0)))) { float pit = (texture(uGroundMap2, mu).g - 0.5) * 8.0; if (pit > 0.0) {
    if (vF > 0.5) { vec2 q = (floor(vW.xz / uTexel) + 0.5) * uTexel; vec2 gr = step(fract(q * 0.5), vec2(0.05)); o = mix(uPit * 0.42 + 0.05, uPit * 0.85 + 0.1, max(gr.x, gr.y)) * (0.92 + 0.16 * step(0.5, fract((q.x + q.y) * 0.25))); if (pit < 0.22) o = uPit * 1.5 + 0.12; }
    else { float sw = texture(uNoise, vW.xz * 0.05 + vec2(uTime * 0.012, -uTime * 0.02)).r * texture(uNoise, vW.xz * 0.11 - vec2(uTime * 0.02, 0.0)).g; o = mix(uPit * 0.34, vec3(0.012, 0.008, 0.024), smoothstep(0.0, 1.7, pit)) + uPit * smoothstep(0.3, 0.55, sw) * 0.22; }
    float wi = (texture(uGroundMap, mu).g - 0.5) * 8.0, ki = smoothstep(-0.02, 0.05, wi); if (ki > 0.0 && vF > 0.5) { vec3 ic = uInk * (0.75 + 0.5 * step(0.5, fract((vW.x + vW.z) * 0.9))); o = mix(o, mix(ic, uInk * 3.2 + 0.05, step(wi, 0.2)), ki); } } }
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
void main(){
  float lv = floor(vK), hue = fract(vK); vec3 c = grassCol(vW.xz, lv); vec3 tip = mix(c * 1.4, uFoliage2 * 1.45, hue * 0.7);
  c = mix(c * 0.86, tip, vC.x * vC.x); if (vF > 0.5) c = vC.x > 0.45 ? tip * 0.95 : c * 0.8;
  if (uSnow > 0.0) c = mix(c, vec3(0.85, 0.91, 1.0), uSnow * (0.3 + 0.6 * vC.x));
  vec3 l = lightAt(vec3(0.0, 1.0, 0.0), vW, 1.0);
  gl_FragColor = vec4(toSrgb(fogIt(c * l, vW)), 0.3 * step(0.5, vF));
}`;

export const DEPTH_FRAG = 'void main(){ gl_FragColor = vec4(1.0); }';
