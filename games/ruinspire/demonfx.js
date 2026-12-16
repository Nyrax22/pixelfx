// the demon tower's own monsters: small sprites from free (CC0) packs, recoloured for each kind and grown with EPX
// (scale2x); the tower's own monsters reborn in fire wear hell costumes instead (foes.js)
import { painterFor } from "../../src/core/index.js";
import { DEMON_ART, DEMON_PAL } from "./demonart.js";

const hexRGB = (s) => [parseInt(s.slice(1, 3), 16), parseInt(s.slice(3, 5), 16), parseInt(s.slice(5, 7), 16)];
const ABGR = (r, g, b, a = 255) => (((a & 255) << 24) | ((b & 255) << 16) | ((g & 255) << 8) | (r & 255)) >>> 0;
function rgbHsl(r, g, b) {
  r /= 255; g /= 255; b /= 255;
  const mx = Math.max(r, g, b), mn = Math.min(r, g, b), l = (mx + mn) / 2, d = mx - mn;
  if (!d) return [0, 0, l];
  const s = d / (1 - Math.abs(2 * l - 1));
  const h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4;
  return [(h * 60 + 360) % 360, Math.min(1, s), l];
}
// a ramp: stops of [lightness, colour]; the colour at a lightness, blended between its two stops
function rampAt(stops, L) {
  if (L <= stops[0][0]) return hexRGB(stops[0][1]);
  for (let i = 1; i < stops.length; i++) {
    const [l1, c1] = stops[i];
    if (L > l1) continue;
    const [l0, c0] = stops[i - 1], t = (L - l0) / Math.max(1e-6, l1 - l0), a = hexRGB(c0), b = hexRGB(c1);
    return a.map((v, k) => Math.round(v + (b[k] - v) * t));
  }
  return hexRGB(stops[stops.length - 1][1]);
}

// ---------- the sprites ----------
// each look recolours the packs' few colours: the outline (ink), a hide (the reds), horns and claws (the oranges),
// eyes (the blues), a beast's scales (the greys) and its claws (the greens)
const LOOKS = {
  // a lesser demon: red hide, horns of old brass, eyes of yellow fire
  red: { ink: "#16060a", hide: [[0.26, "#7a1422"], [0.5, "#d2362e"]], horn: [[0.34, "#a0601e"], [0.5, "#f4c862"]], eye: [[0.35, "#c8300c"], [0.83, "#fff27a"]], glow: "#ffb020" },
  // the abyss: violet hide, horns of pale bone, green witch-light in its eyes
  abyss: { ink: "#0a0612", hide: [[0.26, "#2c1450"], [0.5, "#7242b4"]], horn: [[0.34, "#8e8270"], [0.5, "#ecdfc2"]], eye: [[0.35, "#168a3a"], [0.83, "#c0ff8a"]], glow: "#60ff70" },
  // ash: charcoal hide, horns that still burn, ember eyes
  ash: { ink: "#0a0808", hide: [[0.26, "#2c2828"], [0.5, "#6e6664"]], horn: [[0.34, "#b8420e"], [0.5, "#ffa440"]], eye: [[0.35, "#c44010"], [0.83, "#ffe070"]], glow: "#ff7a20" },
  // blood: the greater demon, a crimson hide, black horns, white-hot eyes
  blood: { ink: "#100206", hide: [[0.26, "#4e0816"], [0.5, "#ae182c"]], horn: [[0.34, "#221a1c"], [0.5, "#5e4e50"]], eye: [[0.35, "#ff6420"], [0.83, "#fffbe0"]], glow: "#ff8a30" },
  // the Demon King: an obsidian hide with a violet sheen, a crown of golden horns, eyes of blood
  king: { ink: "#040106", hide: [[0.26, "#120816"], [0.5, "#36204a"]], horn: [[0.34, "#b47a20"], [0.5, "#ffe274"]], eye: [[0.35, "#c80c0c"], [0.83, "#ff8a5a"]], glow: "#ff2a1a" },
  // a hell basilisk: scales charred to brimstone, a crest of fire, sulphur claws
  brim: { ink: "#0a0404", grey: [[0, "#0a0404"], [0.25, "#1e0c0a"], [0.45, "#3e1c16"], [0.65, "#6e3424"], [0.85, "#b0603a"], [1, "#f4b878"]], hide: [[0, "#3a0404"], [0.3, "#c42a10"], [0.62, "#ffb040"]], green: [[0.1, "#6a4a08"], [0.56, "#ffe040"]] },
  // an abyss basilisk: violet-black scales, a magenta crest, cyan claws
  void: { ink: "#06040c", grey: [[0, "#06040c"], [0.2, "#1a1032"], [0.45, "#3e2a6c"], [0.7, "#8c6cba"], [1, "#f2e2ff"]], hide: [[0, "#2a0420"], [0.3, "#9c1a7c"], [0.62, "#ff6ad2"]], green: [[0.1, "#0a4a5a"], [0.56, "#6ae8ff"]] },
};
// which of a look's ramps a pack colour takes, by its hue
function classOf(r, g, b) {
  const [h, s, l] = rgbHsl(r, g, b);
  if (l < 0.03) return ["ink", l];
  if (s < 0.2) return ["grey", l];
  if (h < 22 || h > 330) return ["hide", l];
  if (h < 70) return ["horn", l];
  if (h < 200) return ["green", l];
  return ["eye", l];
}
const PALS = {};
function palOf(look) {
  if (PALS[look]) return PALS[look];
  const K = LOOKS[look] || LOOKS.red, c = new Uint32Array(DEMON_PAL.length), eye = new Uint8Array(DEMON_PAL.length);
  DEMON_PAL.forEach((hx, i) => {
    if (!i) return;
    const [r, g, b] = hexRGB(hx), [k, l] = classOf(r, g, b);
    const rgb = k === "ink" ? hexRGB(K.ink) : K[k] ? rampAt(K[k], l) : [r, g, b];
    c[i] = ABGR(...rgb);
    eye[i] = k === "eye" ? 1 : 0;
  });
  return (PALS[look] = { c, eye, glow: ABGR(...hexRGB(K.glow || "#ffb020")) });
}
function decode(w, h, b64) {
  const raw = atob(b64), px = new Uint8Array(w * h);
  let o = 0;
  for (let i = 0; i + 1 < raw.length; i += 2) {
    const n = raw.charCodeAt(i);
    px.fill(raw.charCodeAt(i + 1), o, o + n);
    o += n;
  }
  return px;
}
// EPX / scale2x: doubles pixel art and rounds its diagonals instead of leaving stairs
function epx(px, w, h) {
  const o = new Uint8Array(w * h * 4), W2 = w * 2;
  const at = (x, y) => (x < 0 || y < 0 || x >= w || y >= h ? 0 : px[y * w + x]);
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const P = px[y * w + x], up = at(x, y - 1), rt = at(x + 1, y), lt = at(x - 1, y), dn = at(x, y + 1);
      const i = y * 2 * W2 + x * 2;
      o[i] = lt === up && up !== rt && lt !== dn ? lt : P;
      o[i + 1] = up === rt && up !== lt && rt !== dn ? rt : P;
      o[i + W2] = lt === dn && lt !== up && dn !== rt ? lt : P;
      o[i + W2 + 1] = dn === rt && lt !== dn && up !== rt ? rt : P;
    }
  return o;
}
// nearest-neighbour to any size (used to grow past 2x: every few rows doubled, nothing lost)
function resize(px, w, h, W, H) {
  const o = new Uint8Array(W * H);
  for (let y = 0; y < H; y++) {
    const sy = Math.min(h - 1, Math.floor(((y + 0.5) * h) / H));
    for (let x = 0; x < W; x++) o[y * W + x] = px[sy * w + Math.min(w - 1, Math.floor(((x + 0.5) * w) / W))];
  }
  return o;
}
const FRAMES = new Map();
function framesOf(art, k, look) {
  const key = `${art}|${k}|${look}`;
  if (FRAMES.has(key)) return FRAMES.get(key);
  const pal = palOf(look);
  const out = DEMON_ART[art].map(([w, h, b64]) => {
    let px = decode(w, h, b64), fw = w, fh = h;
    if (k > 1) { px = epx(px, w, h); fw *= 2; fh *= 2; }
    const W = Math.round(w * k), H = Math.round(h * k);
    if (W !== fw || H !== fh) px = resize(px, fw, fh, W, H);
    const color = new Uint32Array(W * H);
    let ex = 0, ey = 0, en = 0;
    for (let i = 0; i < px.length; i++) {
      if (!px[i]) continue;
      color[i] = pal.c[px[i]];
      if (pal.eye[px[i]]) { ex += i % W; ey += (i / W) | 0; en++; }
    }
    return { w: W, h: H, color, eye: en ? [ex / en + 0.5, ey / en + 0.5] : null };
  });
  FRAMES.set(key, out);
  return out;
}
// which frame for which moment: the imp sheet has idles, a walk, arms flung wide and a start of shock; a beast with
// one picture breathes and leans instead
const POSES = {
  imp: { idle: [0, 9, 10, 9], fps: 3, wind: 12, lunge: [1, 2, 3, 4], open: 11, hurt: 11, roar: 12 },
  still: { still: true, idle: [0] },
};
/** A sprite monster's canvas [w, h, origin x, origin y], from its biggest frame. */
export function sprBox(S) {
  const k = S.k || 1, F = DEMON_ART[S.art];
  const w = Math.round(Math.max(...F.map((f) => f[0])) * k), h = Math.round(Math.max(...F.map((f) => f[1])) * k), m = Math.round(6 + 4 * k);
  return [w + m * 2, h + m + 4, (w >> 1) + m, h + m];
}
/** How tall it stands at rest, for what floats over its head. */
export function sprTop(S) {
  return Math.round(DEMON_ART[S.art][0][1] * (S.k || 1)) + 6;
}
/**
 * A sprite monster as an effect, like a rig monster: S is its { art, k, look }; who is the monster it plays (st, stT,
 * windT, intent, broken, dead, hp), read every frame; box its canvas.
 */
export function sprFoe(S, who, box) {
  const k = S.k || 1, F = framesOf(S.art, k, S.look || "red"), P = POSES[S.art] || POSES.still, pal = palOf(S.look || "red"), [, , ox, oy] = box;
  let t = Math.random() * 3, hurtT = 0, lastHp = who.hp, st0 = 0, lastSt = "";
  const pick = () => {
    const st = who.st, m = who.intent || {};
    if (who.dead || who.broken > 0) return P.hurt ?? P.idle[0];
    if (hurtT > 0 && st !== "wind" && st !== "lunge") return P.hurt ?? P.idle[0];
    if (st === "wind") return P.wind ?? P.idle[0];
    if (st === "lunge") return P.lunge ? P.lunge[Math.floor((t - st0) * 16) % P.lunge.length] : P.idle[0];
    if (st === "open") return P.open ?? P.idle[0];
    if (st === "busy" && (m.t === "buff" || m.t === "summon")) return P.roar ?? P.idle[0];
    return P.idle[Math.floor(t * (P.fps || 3)) % P.idle.length];
  };
  return {
    update(dt) {
      t += dt;
      if (who.hp < lastHp && !who.dead) hurtT = 0.22;
      lastHp = who.hp;
      hurtT -= dt;
      if (who.st !== lastSt) { st0 = t; lastSt = who.st; }
    },
    draw(f) {
      const fr = F[pick()] || F[0], C = f.color, w = f.w, h = f.h;
      let dx = 0, dy = 0;
      if (P.still) {
        // one picture: it rears back as a blow gathers, sags when open, and breathes the rest of the time
        if (who.st === "wind") { const p = Math.min(1, 1 - Math.max(0, who.stT) / (who.windT || 1)); dx = Math.round(3 * k * p); dy = -Math.round(k * p); }
        else if (who.st === "open" || who.broken > 0 || who.dead || hurtT > 0) dy = Math.round(k * 0.6);
        else dy = Math.round(Math.sin(t * 2.4) * 0.7 * k);
      }
      // a shadow pooled under it
      const sr = Math.round(fr.w * 0.34);
      for (let x = -sr; x <= sr; x++)
        for (let y = 0; y <= 1; y++) {
          const px = ox + x, py = oy + y;
          if (px < 0 || py < 0 || py >= h || px >= w || Math.abs(x) > sr * (y ? 0.72 : 1)) continue;
          C[py * w + px] = (100 << 24) | 0x0a0608;
        }
      const x0 = ox - (fr.w >> 1) + dx, y0 = oy - fr.h + 1 + dy;
      for (let y = 0; y < fr.h; y++) {
        const py = y0 + y;
        if (py < 0 || py >= h) continue;
        const row = y * fr.w;
        for (let x = 0; x < fr.w; x++) {
          const c = fr.color[row + x];
          if (!c) continue;
          const px = x0 + x;
          if (px >= 0 && px < w) C[py * w + px] = c;
        }
      }
      // eyes that burn
      if (fr.eye && !who.dead) painterFor(f).glow(x0 + fr.eye[0], y0 + fr.eye[1], 2.5 + 2.2 * k, pal.glow, 0.42 + 0.12 * Math.sin(t * 5));
    },
  };
}
