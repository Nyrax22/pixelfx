// The tower's soldiers: skeletons, ghouls, cultists, wraiths, knights and the warden of the crypt. They stand on the
// same skeleton the heroes do (rig.js), built heavier or thinner, bigger or smaller, and dressed in their own costumes,
// so they move like fighters: they set their feet, draw back, swing through and are left open after it. Each one is
// an effect like a critter (update, then draw into its own frame) that reads its owner's state to know what to do.
import { posed, skinned, BUILDS, STEEL, lerpPose, hex, painterFor } from "../../src/core/index.js";

// ---------- builds: how thick each part is next to the heroes, and what more the body carries ----------
Object.assign(BUILDS, {
  // bare bones: a skull, a ribcage on a spine, sticks for limbs, knuckled joints, a jaw
  bone: {
    head: 1.02, face: 0.94, neck: 0.5, chest: 0.9, waist: 0.34, pelvis: 0.82, shoulder: 0.62, upper: 0.46, elbow: 0.74, fore: 0.44, hand: 0.74, thigh: 0.44, knee: 0.78, shin: 0.42, foot: 0.74,
    adds: [{ on: "head", at: [1.5, -2.6, 0], r: [1.7, 0.95, 1.8], part: "face" }],
  },
  // a starved thing: wasted limbs and big hands, a hunched back, a long head with a pointed ear
  gaunt: {
    head: 0.98, face: 1.02, neck: 0.8, chest: 0.86, waist: 0.58, pelvis: 0.84, shoulder: 0.8, upper: 0.66, elbow: 0.8, fore: 0.62, hand: 1.08, thigh: 0.72, knee: 0.9, shin: 0.6, foot: 0.95,
    adds: [
      { on: "chest", at: [-2.1, 2.2, 0], r: [2.3, 2.7, 3.4], part: "chest" },
      { on: "head", at: [-0.6, 0.8, 2.2], to: [-2.9, 2.8, 2.9], r: [0.9], r1: 0.3, part: "head" },
    ],
  },
  // a robe to the floor and a deep hood with a point that falls back
  robe: {
    chest: 1.06, waist: 1.25, pelvis: 1.3, thigh: 1.05, shin: 0.95, upper: 1.12, fore: 1.12,
    adds: [
      { on: "head", at: [-0.55, 0.4, 0], r: [3.6, 3.8, 3.35], part: "head" },
      { on: "head", at: [-1.9, 2.6, 0], to: [-4.2, 4.4, 0], r: [1.7], r1: 0.45, part: "head" },
      { on: "pelvis", at: [0.2, -0.5, 0], to: [1.1, -15.5, 0], r: [4.1], r1: 6.4, part: "pelvis" },
    ],
  },
  // a wraith's robe: the same hood, wider sleeves, a hem that never quite reaches the floor
  shroud: {
    chest: 1.02, waist: 1.15, pelvis: 1.2, thigh: 0.9, shin: 0.8, upper: 1.2, fore: 1.25, hand: 0.82,
    adds: [
      { on: "head", at: [-0.55, 0.5, 0], r: [3.7, 3.9, 3.4], part: "head" },
      { on: "head", at: [-2.0, 2.8, 0], to: [-4.8, 4.0, 0], r: [1.8], r1: 0.4, part: "head" },
      { on: "pelvis", at: [0, -0.5, 0], to: [-1.2, -14, 0], r: [4.4], r1: 6.8, part: "pelvis" },
    ],
  },
  // plate armour: a great helm with horns, pauldrons, everything a size heavier
  plate: {
    head: 1.08, face: 1.0, neck: 1.2, chest: 1.18, waist: 1.08, pelvis: 1.12, shoulder: 1.2, upper: 1.12, elbow: 1.1, fore: 1.16, hand: 1.16, thigh: 1.12, knee: 1.15, shin: 1.12, foot: 1.12,
    adds: [
      { on: "upperN", at: [0.4, 0.7, 0], r: [2.9, 2.6, 3.4], part: "upperN" },
      { on: "upperF", at: [0.4, 0.7, 0], r: [2.9, 2.6, 3.4], part: "upperF" },
      { on: "head", at: [-0.2, 2.3, 2.1], to: [-2.6, 6.1, 3.4], r: [1.05], r1: 0.3, part: "head" },
      { on: "head", at: [-0.2, 2.3, -2.1], to: [-2.6, 6.1, -3.4], r: [1.05], r1: 0.3, part: "head" },
    ],
  },
  // the warden: a hulk with a hunched back under a hood
  brute: {
    head: 0.9, face: 0.92, neck: 1.3, chest: 1.28, waist: 1.12, pelvis: 1.12, shoulder: 1.3, upper: 1.28, elbow: 1.2, fore: 1.22, hand: 1.25, thigh: 1.2, knee: 1.15, shin: 1.1, foot: 1.15,
    adds: [
      { on: "chest", at: [-2.4, 2.6, 0], r: [3.1, 3.1, 4.8], part: "chest" },
      { on: "head", at: [-0.45, 0.45, 0], r: [3.05, 3.3, 2.9], part: "head" },
      { on: "head", at: [-1.4, 2.4, 0], to: [-3.4, 3.6, 0], r: [1.4], r1: 0.4, part: "head" },
    ],
  },
});

// ---------- costumes ----------
const T4 = (a) => a.map((c) => hex(c) >>> 0);
// the parts of the skeleton (rig.js PART)
const P_ = { pelvis: 1, waist: 2, chest: 3, neck: 4, head: 5, face: 6, upperN: 7, elbowN: 8, foreN: 9, handN: 10, upperF: 11, elbowF: 12, foreF: 13, handF: 14, thighN: 15, kneeN: 16, shinN: 17, footN: 18, thighF: 19, kneeF: 20, shinF: 21, footF: 22 };
const isHead = (p) => p === P_.head || p === P_.face, isArm = (p) => p >= 7 && p <= 14, isHand = (p) => p === P_.handN || p === P_.handF;
const isUpper = (p) => p === P_.upperN || p === P_.upperF || p === P_.elbowN || p === P_.elbowF, isFore = (p) => p === P_.foreN || p === P_.foreF;
const isThigh = (p) => p === 15 || p === 16 || p === 19 || p === 20, isShin = (p) => p === P_.shinN || p === P_.shinF, isFoot = (p) => p === P_.footN || p === P_.footF;
/**
 * A costume: wear(p, c, r, t) gives the material (four tones, lit to dark), a single colour, or EYE, for a pixel of part
 * p at column c (0 back to 23 front) and row r (0 crown to 37 soles) of the standing body, in tone t; c and r are -1 for
 * what lies off the standing body (a horn, a hood's point). cut(p, c, r) leaves the pixel out altogether (a ragged hem);
 * steel recolours the weapons' metal and wood.
 */
const EYE = -1;
function costume(K) {
  const ink = hex(K.ink) >>> 0, eye = hex(K.eye) >>> 0, steel = new Map(Object.entries(K.steel || {}).map(([k, v]) => [STEEL[k], hex(v) >>> 0]));
  const fn = (r) => {
    const out = new Uint32Array(r.n);
    for (let k = 0; k < r.n; k++) {
      const t = r.tone[k], p = r.part[k], s = r.src[k];
      const c = s >= 0 ? s % 24 : -1, rr = s >= 0 ? (s / 24) | 0 : -1;
      if (K.cut && p && p <= 22 && K.cut(p, c, rr)) continue;
      if (t === 5) { out[k] = ink; continue; }
      if (t === 7 || p > 22) { out[k] = steel.get(r.color[k]) ?? r.color[k]; continue; }
      if (!p) { out[k] = r.color[k]; continue; }
      const m = K.wear(p, c, rr, t);
      out[k] = m === EYE ? eye : typeof m === "number" ? m : m ? m[t === 4 ? 3 : t === 6 ? 1 : t] : r.color[k];
    }
    return out;
  };
  fn.eye = eye;
  fn.glow = K.glow ? hex(K.glow) >>> 0 : eye;
  fn.K = K;
  return fn;
}
const C1 = (c) => hex(c) >>> 0;
const M = {
  bone: T4(["#efe7cf", "#cbbf9e", "#958a6c", "#5a5244"]),
  helm: T4(["#a8988a", "#776558", "#4e423b", "#2c2426"]),
  rag: T4(["#7c3a36", "#5a2629", "#3d181d", "#230d12"]),
  ghoul: T4(["#a8b4a2", "#7a8878", "#525e52", "#323a34"]),
  ghoulD: T4(["#7a8878", "#525e52", "#363f38", "#1f2621"]),
  torn: T4(["#5c4c62", "#403348", "#2a2132", "#17111d"]),
  robe: T4(["#c24a4a", "#8e2e36", "#5e1c27", "#360e18"]),
  trim: T4(["#ffdc72", "#d6a83c", "#986c22", "#5a3e12"]),
  pale: T4(["#e6d8cc", "#b8a398", "#84706a", "#4e3e3c"]),
  priest: T4(["#5a4672", "#382c4e", "#221a32", "#120c1c"]),
  blood: T4(["#ff7a6a", "#d0343c", "#8c1a2a", "#4c0c18"]),
  shroud: T4(["#62729a", "#414e72", "#28304c", "#151a2e"]),
  shroudD: T4(["#414e72", "#28304c", "#151a2e", "#0b0e1c"]),
  claw: T4(["#d6e2ee", "#9aa8c0", "#606c86", "#353d52"]),
  plate: T4(["#9a9ab6", "#66668a", "#40405c", "#222234"]),
  plateD: T4(["#66668a", "#40405c", "#29293d", "#161624"]),
  gold: T4(["#e6be62", "#a8823a", "#6c5022", "#3a2a10"]),
  cloth: T4(["#9a2e40", "#6c1f30", "#461420", "#260a12"]),
  burlap: T4(["#6a5e50", "#4a4036", "#302922", "#1a1612"]),
  sack: T4(["#c2aa82", "#94805e", "#6a5840", "#403426"]),
  flesh: T4(["#9c9496", "#6e676e", "#4a454e", "#2c2930"]),
  leather: T4(["#86603c", "#5e4026", "#3e2816", "#24160c"]),
  wrapD: T4(["#4a4040", "#332c2e", "#221d20", "#141114"]),
  ice: T4(["#f4fbff", "#bfe6fa", "#7cbce0", "#3e78a6"]),
  iceD: T4(["#7cb6e4", "#4878b0", "#2a4a80", "#14264a"]),
  frostC: T4(["#3a4c9a", "#26346e", "#18214a", "#0c1128"]),
  silver: T4(["#ffffff", "#ccd6e4", "#8e9ab0", "#4e586c"]),
  voidR: T4(["#4e2c74", "#341a54", "#200e38", "#10061e"]),
  voidD: T4(["#341a54", "#200e38", "#12061f", "#08020e"]),
  crown: T4(["#fff0a0", "#f0c040", "#b07c1c", "#5c3c0c"]),
};
const VOID = C1("#100a10");
const RUST = { hi: "#dcd4c8", a: "#aca296", b: "#7e7268", d: "#4e4440", gold: "#8c6c3c", goldD: "#5a4426", grip: "#3e2c26", gripD: "#261a16", wood: "#6e5236", woodD: "#46321f" };

export const COSTUMES = {
  // a skeleton in a rusted half-helm and a rotten loincloth; red embers in its sockets, the jaw hanging slack
  skel: costume({
    ink: "#1a1216", eye: "#ff6a3a", glow: "#ff3a1a", steel: RUST,
    wear(p, c, r, t) {
      if (r < 0) return isHead(p) ? M.helm : M.bone;
      if (isHead(p)) {
        if (r === 4 && c === 14) return EYE;
        if ((r === 4 || r === 5) && c >= 13 && c <= 16) return VOID;
        if (r === 6 && c >= 17) return VOID;
        if (p === P_.face && r >= 7) return c % 2 ? M.bone : VOID;
        if (r <= 3 && p === P_.head) return M.helm;
        return M.bone;
      }
      if (p === P_.chest) return c <= 8 || c >= 18 ? M.bone : r % 2 ? VOID : M.bone;
      if (p === P_.neck || p === P_.waist) return r % 2 ? M.bone : M.bone.map((v, i) => M.bone[Math.min(3, i + 1)]);
      if (p === P_.pelvis) return r >= 18 ? M.rag : M.bone;
      if (isThigh(p) && r <= 21) return M.rag;
      return M.bone;
    },
  }),
  // the skeletons' captain: a closed helm of rusted iron, a tattered war-banner of a tabard, embers for eyes
  captain: costume({
    ink: "#1a1216", eye: "#ff6a3a", glow: "#ff3a1a", steel: RUST,
    wear(p, c, r, t) {
      if (r < 0) return isHead(p) ? M.helm : M.bone;
      if (isHead(p)) {
        if (r === 4 && c >= 13) return c === 14 || c === 15 ? EYE : VOID;
        if (p === P_.face && r >= 7) return c % 2 ? M.bone : VOID;
        return r <= 6 ? M.helm : M.bone;
      }
      if (p === P_.chest) return c >= 13 ? M.rag : c <= 8 ? M.bone : r % 2 ? VOID : M.bone;
      if (p === P_.waist) return M.rag;
      if (p === P_.pelvis || (isThigh(p) && r <= 25)) return (c * 3 + r) % 7 === 0 ? VOID : M.rag;
      if (isUpper(p) && r <= 11) return M.helm;
      return M.bone;
    },
  }),
  // a priest of the blood rite: a black robe stitched with gold, a red glare under the hood, gilt cuffs
  priest: costume({
    ink: "#0c0610", eye: "#ff6a5a", glow: "#ff2a2a",
    steel: { hi: "#ffffff", a: "#ffd0c8", b: "#d06a6a", d: "#7a2a34", gold: "#ffd84a", goldD: "#a87a24", grip: "#3a1a2a", gripD: "#24101a" },
    wear(p, c, r, t) {
      if (r < 0) return M.priest;
      if (p === P_.face) return r === 4 && (c === 14 || c === 16) ? EYE : r <= 2 ? M.gold : VOID;
      if (p === P_.head) return c >= 16 && r >= 3 ? VOID : M.priest;
      if (p === P_.chest) return c >= 17 ? M.gold : c >= 15 && r >= 8 ? M.blood : M.priest;
      if (p === P_.waist) return r === 16 ? M.gold : M.priest;
      if (isHand(p)) return M.pale;
      if (isFore(p)) return r >= 20 ? M.gold : M.priest;
      if (p === P_.pelvis || isThigh(p) || isShin(p)) return r >= 34 ? M.gold : c >= 16 && r >= 20 ? M.blood : M.priest;
      if (isFoot(p)) return M.leather;
      return M.priest;
    },
  }),
  // a ghoul: grey-green and starved, ribs showing, torn breeches, yellow eyes, a mouth of needles; yellowed talons
  ghoul: costume({
    ink: "#121610", eye: "#ffe866", glow: "#ffc81a", steel: { hi: "#fff4d0", a: "#e6d6a6", b: "#b49c6c", d: "#786242" },
    wear(p, c, r, t) {
      if (r < 0) return M.ghoul;
      if (isHead(p)) {
        if (r === 4 && (c === 14 || c === 15)) return EYE;
        if (p === P_.face && r === 6 && c >= 14) return c % 2 ? C1("#f2ecd0") : VOID;
        if (p === P_.face && r === 7 && c >= 14) return VOID;
        return r <= 1 ? M.ghoulD : M.ghoul;
      }
      if (p === P_.chest) return c >= 11 && r >= 8 && r <= 13 && r % 2 === 0 ? M.ghoulD : M.ghoul;
      if (p === P_.pelvis || isThigh(p)) return M.torn;
      if (isShin(p)) return r <= 29 && (c + r) % 3 === 0 ? M.torn : M.ghoul;
      if (isFoot(p)) return M.ghoulD;
      return M.ghoul;
    },
  }),
  // a cultist in a crimson robe and hood, gold at the hem and cuffs, a sickly green light where a face should be
  cultist: costume({
    ink: "#1a0c12", eye: "#c8ff6a", glow: "#8cff3a",
    steel: { hi: "#ffffff", a: "#dcd6ec", b: "#9a92b4", d: "#5e5878", gold: "#ffd84a", goldD: "#a87a24", grip: "#3a1a2a", gripD: "#24101a" },
    wear(p, c, r, t) {
      if (r < 0) return M.robe;
      if (p === P_.face) return r === 4 && (c === 14 || c === 16) ? EYE : r <= 2 ? M.trim : VOID;
      if (p === P_.head) return c >= 16 && r >= 3 ? VOID : M.robe;
      if (p === P_.chest) return c >= 17 && r >= 6 && r <= 7 ? M.trim : M.robe;
      if (p === P_.waist) return r === 16 ? M.trim : M.robe;
      if (isHand(p)) return M.pale;
      if (isFore(p)) return r >= 21 ? M.trim : M.robe;
      if (p === P_.pelvis || isThigh(p) || isShin(p)) return r >= 34 ? M.trim : M.robe;
      if (isFoot(p)) return M.leather;
      return M.robe;
    },
  }),
  // a wraith: a shroud of night blue, nothing under the hood but two cold lights, bone talons, a hem in tatters
  wraith: costume({
    ink: "#05060c", eye: "#c8fbff", glow: "#4adcff",
    steel: { hi: "#eaf6ff", a: "#c4d6ea", b: "#8aa0bc", d: "#4e5e7a" },
    cut: (p, c, r) => !isArm(p) && !isHead(p) && r >= 29 + ((c * 7) % 5) - (c % 3 === 0 ? 2 : 0),
    wear(p, c, r, t) {
      if (r < 0) return M.shroud;
      if (p === P_.face) return r === 4 && (c === 14 || c === 16) ? EYE : VOID;
      if (p === P_.head) return c >= 16 && r >= 3 ? VOID : M.shroud;
      if (isHand(p)) return M.claw;
      if (isFore(p)) return r >= 20 ? M.shroudD : M.shroud;
      if (p === P_.pelvis || isThigh(p) || isShin(p) || isFoot(p)) return r >= 25 ? M.shroudD : M.shroud;
      return M.shroud;
    },
  }),
  // a knight of the tower gone wrong: blackened plate, a horned great helm with a violet glow in the slit, a crimson
  // tabard, a dull gold trim
  knight: costume({
    ink: "#0c0c16", eye: "#e6b4ff", glow: "#a64aff",
    steel: { hi: "#e8e0ff", a: "#b4acd4", b: "#706a90", d: "#433e5e", gold: "#a8823a", goldD: "#6c5022", grip: "#2a1a22", gripD: "#180e14" },
    wear(p, c, r, t) {
      if (r < 0) return isHead(p) ? M.plateD : M.plate;
      if (isHead(p)) {
        if (r === 4 && c >= 13) return c === 14 || c === 15 ? EYE : VOID;
        if (r === 5 && c >= 13) return M.plateD;
        return p === P_.head && r <= 1 ? M.plateD : M.plate;
      }
      if (p === P_.neck) return M.plateD;
      if (p === P_.chest) return r <= 6 ? M.gold : c >= 15 ? M.cloth : M.plate;
      if (p === P_.waist) return r === 16 || r === 17 ? M.gold : M.cloth;
      if (p === P_.pelvis) return M.cloth;
      if (isUpper(p)) return M.plate;
      if (isFore(p)) return r >= 20 ? M.gold : M.plate;
      if (isHand(p)) return M.plateD;
      if (isThigh(p)) return (c + r) % 2 ? M.plateD : M.plate;
      return M.plate;
    },
  }),
  // the warden of the crypt: a hulk in a burlap hood and a stitched sack mask, two coals for eyes; grey hide with
  // straps across it, a leather apron, wrapped legs
  warden: costume({
    ink: "#0e0a08", eye: "#ffb04a", glow: "#ff6a1a",
    steel: { hi: "#f0e6d6", a: "#c8bca8", b: "#8a8070", d: "#504840", dark: "#3e2c22", darkD: "#24180f" },
    wear(p, c, r, t) {
      if (r < 0) return isHead(p) ? M.burlap : M.flesh;
      if (p === P_.face) {
        if (r === 4 && (c === 14 || c === 15)) return EYE;
        if (r === 4 && c === 13) return VOID;
        if (r === 6 && c >= 13) return c % 2 ? M.wrapD : M.sack;
        return M.sack;
      }
      if (p === P_.head) return c >= 15 && r >= 3 ? M.sack : M.burlap;
      if (p === P_.neck) return M.burlap;
      if (p === P_.chest) return c - 10 === r - 4 || c - 11 === r - 4 ? M.leather : r <= 7 && c <= 12 ? M.burlap : M.flesh;
      if (p === P_.waist) return r >= 16 ? M.leather : M.flesh;
      if (p === P_.pelvis || isThigh(p)) return c >= 12 ? M.leather : M.wrapD;
      if (isUpper(p)) return r <= 10 ? M.burlap : M.flesh;
      if (isFore(p)) return r >= 19 ? M.leather : M.flesh;
      if (isHand(p)) return M.flesh;
      if (isShin(p)) return M.wrapD;
      return M.leather;
    },
  }),
  // the frost tyrant: a giant in plate grown over with ice, a crown of icicles on the great helm, a glacier-blue tabard,
  // pale fire in the visor; its greatsword is a single shard of ice
  frost: costume({
    ink: "#060c18", eye: "#d6fbff", glow: "#5ae0ff",
    steel: { hi: "#ffffff", a: "#e0f6ff", b: "#96d2f0", d: "#4a86b4", gold: "#ccd6e4", goldD: "#8e9ab0", grip: "#2a3a5a", gripD: "#16203a" },
    wear(p, c, r, t) {
      if (r < 0) return M.ice;
      if (isHead(p)) {
        if (r === 4 && c >= 13) return c === 14 || c === 15 ? EYE : VOID;
        if (r === 5 && c >= 13) return M.iceD;
        if (p === P_.head && r <= 1) return c % 2 === 0 ? M.ice : M.silver;
        return M.iceD;
      }
      if (p === P_.neck) return M.frostC;
      if (p === P_.chest) return r <= 6 ? M.ice : c >= 15 ? M.frostC : (c + r) % 5 === 0 ? M.ice : M.iceD;
      if (p === P_.waist) return r === 16 || r === 17 ? M.silver : M.frostC;
      if (p === P_.pelvis) return M.frostC;
      if (isUpper(p)) return r <= 10 ? M.ice : M.iceD;
      if (isFore(p)) return r >= 20 ? M.silver : M.iceD;
      if (isHand(p)) return M.iceD;
      if (isThigh(p)) return (c + r) % 2 ? M.iceD : M.frostC;
      if (isFoot(p)) return M.ice;
      return M.iceD;
    },
  }),
  // the ruined king: a shroud of night purple over nothing at all, a gold crown on the hood, two violet fires for eyes,
  // bone talons, gold at the hem, the hem itself in tatters
  lich: costume({
    ink: "#05020a", eye: "#ffd8ff", glow: "#c24aff",
    steel: { hi: "#ffffff", a: "#f0dcff", b: "#b48ad8", d: "#6a4a90" },
    cut: (p, c, r) => !isArm(p) && !isHead(p) && r >= 30 + ((c * 5) % 4) - (c % 4 === 0 ? 2 : 0),
    wear(p, c, r, t) {
      if (r < 0) return M.voidR;
      if (p === P_.face) return r === 4 && (c === 14 || c === 16) ? EYE : VOID;
      if (p === P_.head) return r <= 1 ? (c % 2 ? M.crown : M.gold) : c >= 16 && r >= 3 ? VOID : M.voidR;
      if (p === P_.chest) return c >= 16 && r >= 6 && r <= 7 ? M.crown : M.voidR;
      if (p === P_.waist) return r === 16 ? M.crown : M.voidD;
      if (isHand(p)) return M.bone;
      if (isFore(p)) return r >= 21 ? M.crown : M.voidR;
      if (p === P_.pelvis || isThigh(p) || isShin(p) || isFoot(p)) return r >= 27 ? M.voidD : M.voidR;
      return M.voidR;
    },
  }),
};

// ---------- the demon tower's: the same monsters reborn in hellfire ----------
// every stuff of theirs swapped for a hellish one tone for tone, so the shading and the parts stay apart: bone burnt
// to embers, iron blackened, cloth on fire, ice turned to lava; their blades red-hot
const HELL_STEEL = { hi: "#fff4c8", a: "#ffc060", b: "#e8701e", d: "#962a0c", gold: "#ffd060", goldD: "#a8601a", grip: "#3a1410", gripD: "#200a08", wood: "#5a2a1a", woodD: "#341810", dark: "#3a1a18", darkD: "#22100e" };
const FIRE_M = new Map([
  [M.bone, T4(["#f6d2a0", "#cc8a52", "#84442a", "#3e1812"])],
  [M.helm, T4(["#9e5c4c", "#623232", "#381c20", "#1c0c10"])],
  [M.rag, T4(["#ff8a30", "#c8460e", "#801e0a", "#3c0a06"])],
  [M.ghoul, T4(["#d0907a", "#965046", "#5e2a2a", "#301214"])],
  [M.ghoulD, T4(["#965046", "#5e2a2a", "#3a1618", "#1e0a0c"])],
  [M.torn, T4(["#5a2a2c", "#3e1a1e", "#261014", "#12080a"])],
  [M.shroud, T4(["#b4624a", "#7c3a30", "#4c2220", "#261012"])],
  [M.shroudD, T4(["#7c3a30", "#4c2220", "#2c1214", "#16080a"])],
  [M.claw, T4(["#ffe0a0", "#f09848", "#b04a1c", "#5e1c0e"])],
  [M.plate, T4(["#b4685a", "#723434", "#42201e", "#201010"])],
  [M.plateD, T4(["#723434", "#42201e", "#2a1214", "#140809"])],
  [M.cloth, T4(["#ff7a2a", "#c83c0e", "#801c0a", "#400a06"])],
  [M.burlap, T4(["#8a4e38", "#5e3022", "#3c1c14", "#1e0c0a"])],
  [M.sack, T4(["#d89a62", "#a0603a", "#6c3822", "#3c1c12"])],
  [M.flesh, T4(["#c0705e", "#86403a", "#542426", "#2c1014"])],
  [M.leather, T4(["#8e4c2c", "#62301a", "#40180e", "#200a06"])],
  [M.wrapD, T4(["#4e2422", "#361618", "#220e10", "#140608"])],
  [M.ice, T4(["#fff2a8", "#ffb444", "#e4641c", "#8e260c"])],
  [M.iceD, T4(["#e4641c", "#aa3210", "#6c180a", "#380806"])],
  [M.frostC, T4(["#40181c", "#2c1014", "#1c080c", "#0e0406"])],
  [M.silver, T4(["#fff0d0", "#e8a870", "#a85e3a", "#5c2a1a"])],
  [M.gold, T4(["#ffd060", "#d08a2a", "#8a4a12", "#4a2208"])],
]);
// the abyss's worshippers: robes of violet night, grey-violet hands
const ABYSS_M = new Map([
  [M.robe, T4(["#8a46c4", "#5a2490", "#34125a", "#1a0832"])],
  [M.pale, T4(["#cab4dc", "#8c72a4", "#5c4672", "#32263e"])],
  [M.leather, T4(["#4a3058", "#30203c", "#1e1426", "#100a16"])],
]);
function hellish(base, mats, o) {
  const K = base.K, tone = new Map(), memo = new Map();
  for (const [a, b] of mats) a.forEach((c, i) => tone.set(c, b[i]));
  // a stuff made on the fly (a shade of another): each of its tones swapped one by one
  const of = (m) => { const k = m.join(); let v = memo.get(k); if (!v) memo.set(k, (v = m.map((c) => tone.get(c) ?? c))); return v; };
  return costume({
    ...K, ink: o.ink, eye: o.eye, glow: o.glow, steel: o.steel || HELL_STEEL,
    wear(p, c, r, t) {
      const m = K.wear(p, c, r, t);
      if (m === EYE || !m) return m;
      if (typeof m === "number") return tone.get(m) ?? m;
      return mats.get(m) || of(m);
    },
  });
}
const FIRE_O = { ink: "#0c0404", eye: "#fff07a", glow: "#ff6a1a" };
Object.assign(COSTUMES, {
  hskel: hellish(COSTUMES.skel, FIRE_M, FIRE_O),
  hghoul: hellish(COSTUMES.ghoul, FIRE_M, FIRE_O),
  hwraith: hellish(COSTUMES.wraith, FIRE_M, { ...FIRE_O, eye: "#ffe0a0", glow: "#ff4a1a" }),
  hknight: hellish(COSTUMES.knight, FIRE_M, FIRE_O),
  hwarden: hellish(COSTUMES.warden, FIRE_M, FIRE_O),
  hfrost: hellish(COSTUMES.frost, FIRE_M, { ...FIRE_O, eye: "#fffbe0", glow: "#ff8a2a" }),
  hcult: hellish(COSTUMES.cultist, ABYSS_M, { ink: "#0a0612", eye: "#ff6aff", glow: "#d03aff", steel: { hi: "#ffe8ff", a: "#e0b4f0", b: "#a070c0", d: "#5a3a80", gold: "#ffd84a", goldD: "#a87a24", grip: "#2a1a3a", gripD: "#1a1024" } }),
});

// ---------- poses: what each kind of fighter does with itself ----------
// Hero terms: facing right (they're mirrored to face him), y negative up, the near hand fx/fy, the far bx/by.
const SKEL = { weapon: "sword", offWeapon: "shield", sb: 1.6 };
const GH = { weapon: "claw", offWeapon: "claw", sb: 0.3 };
const CU = { weapon: "dagger" };
const WR = { weapon: "claw", offWeapon: "claw", sb: 0.4 };
const KN = { weapon: "greatsword", two: true };
const WD = { weapon: "scythe", two: true };
export const STYLES = {
  // sword and board: a guard behind the shield, an overhead chop, the shield raised to take a blow
  blade: {
    guard: { ...SKEL, crouch: 3, lean: 2, fx: 5, fy: -18, sa: -1.05, bx: 12, by: -22, bz: 3, ffx: 7, fbx: -7 },
    atk: {
      wind: { ...SKEL, crouch: 4, lean: -4, fx: -6, fy: -35, sa: -2.6, bx: 12, by: -23, bz: 3, ffx: 9, fbx: -8 },
      strike: { ...SKEL, crouch: 6, lean: 6, fx: 19, fy: -21, sa: 0.55, bx: 7, by: -21, bz: 3, ffx: 13, fbx: -10, toeB: true },
    },
    open: { ...SKEL, crouch: 7, lean: 8, fx: 17, fy: -13, sa: 0.95, bx: 4, by: -15, bz: 1, ffx: 12, fbx: -10 },
    block: { ...SKEL, crouch: 6, lean: 3, fx: 1, fy: -19, sa: -1.25, bx: 14, by: -27, bz: 4, ffx: 8, fbx: -8 },
    roar: { ...SKEL, crouch: 2, lean: -6, fx: -1, fy: -35, sa: -1.7, bx: 10, by: -24, bz: 3, hy: -2, ffx: 6, fbx: -7 },
    hurt: { ...SKEL, crouch: 4, lean: -6, fx: 2, fy: -22, sa: -1.3, bx: 8, by: -20, bz: 2, hx: -2, ffx: 4, fbx: -10 },
    reel: { ...SKEL, crouch: 11, lean: 10, fx: 14, fy: -8, sa: 1.2, bx: 6, by: -10, bz: 1, hy: 2, ffx: 9, fbx: -9 },
  },
  // talons: hunched low, rearing up with both arms, raking down
  claw: {
    guard: { ...GH, crouch: 7, lean: 10, fx: 15, fy: -14, sa: 0.5, bx: 11, by: -12, bz: 2, hy: -2, ffx: 9, fbx: -8 },
    atk: {
      wind: { ...GH, crouch: 5, lean: -1, fx: -5, fy: -33, sa: -2.3, bx: 7, by: -34, bz: 2, hy: -1, ffx: 10, fbx: -8 },
      strike: { ...GH, crouch: 9, lean: 13, fx: 23, fy: -11, sa: 0.9, bx: 17, by: -15, bz: 2, hy: -2, ffx: 14, fbx: -11, toeB: true },
    },
    open: { ...GH, crouch: 10, lean: 14, fx: 18, fy: -5, sa: 1.3, bx: 13, by: -7, bz: 2, hy: 1, ffx: 13, fbx: -10 },
    block: { ...GH, crouch: 9, lean: 5, fx: 11, fy: -27, sa: -1.2, bx: 13, by: -25, bz: 3, hy: 1, ffx: 7, fbx: -8 },
    roar: { ...GH, crouch: 4, lean: -5, fx: -6, fy: -30, sa: -2, bx: 15, by: -31, bz: 2, hy: -3, ffx: 8, fbx: -8 },
    hurt: { ...GH, crouch: 6, lean: 2, fx: 6, fy: -22, sa: -0.6, bx: 6, by: -18, hx: -2, ffx: 5, fbx: -10 },
    reel: { ...GH, crouch: 12, lean: 12, fx: 12, fy: -4, sa: 1.4, bx: 8, by: -5, hy: 2, ffx: 9, fbx: -9 },
  },
  // a caster with a knife: hands folded, one raised to call the spell down and thrust it out; or a stab
  cast: {
    guard: { ...CU, crouch: 2, lean: 3, fx: 9, fy: -18, sa: 1.2, bx: 11, by: -21, bz: 3, hy: 1, ffx: 5, fbx: -5 },
    atk: {
      wind: { ...CU, crouch: 4, lean: -4, fx: -5, fy: -35, sa: -2.4, bx: 10, by: -24, ffx: 7, fbx: -7 },
      strike: { ...CU, crouch: 6, lean: 8, fx: 20, fy: -20, sa: 0.3, bx: 4, by: -20, ffx: 13, fbx: -9, toeB: true },
    },
    cast: {
      wind: { ...CU, crouch: 3, lean: -5, fx: 6, fy: -19, sa: 1.0, bx: 3, by: -41, bz: 2, hy: -2, ffx: 5, fbx: -6 },
      strike: { ...CU, crouch: 4, lean: 7, fx: 4, fy: -18, sa: 1.1, bx: 19, by: -28, bz: 2, hy: -1, ffx: 9, fbx: -8 },
      hand: true,
    },
    open: { ...CU, crouch: 6, lean: 9, fx: 16, fy: -14, sa: 0.8, bx: 8, by: -16, ffx: 12, fbx: -9 },
    block: { ...CU, crouch: 4, lean: 2, fx: 11, fy: -28, sa: -1.3, bx: 13, by: -30, bz: 3, ffx: 6, fbx: -6 },
    roar: { ...CU, crouch: 2, lean: -6, fx: -6, fy: -34, sa: -2, bx: 12, by: -36, bz: 2, hy: -3, ffx: 5, fbx: -6 },
    hurt: { ...CU, crouch: 4, lean: -6, fx: 4, fy: -22, sa: 0.6, bx: 6, by: -24, hx: -2, ffx: 4, fbx: -9 },
    reel: { ...CU, crouch: 10, lean: 11, fx: 12, fy: -8, sa: 1.3, bx: 8, by: -9, hy: 2, ffx: 8, fbx: -8 },
  },
  // a wraith: drifting, talons out; it rears and shrieks to curse, swoops to rake
  haunt: {
    hover: 9,
    guard: { ...WR, crouch: 2, lean: 6, fx: 14, fy: -20, sa: 0.4, bx: 12, by: -18, bz: 2, hy: 1, ffx: 3, fbx: -3 },
    atk: {
      wind: { ...WR, crouch: 2, lean: -6, fx: -2, fy: -37, sa: -2.1, bx: 6, by: -38, bz: 2, hy: -2, ffx: 3, fbx: -3 },
      strike: { ...WR, crouch: 4, lean: 12, fx: 24, fy: -16, sa: 0.7, bx: 20, by: -20, bz: 2, ffx: 4, fbx: -3 },
    },
    cast: {
      wind: { ...WR, crouch: 1, lean: -8, fx: -8, fy: -30, sa: -2.4, bx: 14, by: -32, bz: 2, hy: -3, ffx: 3, fbx: -3 },
      strike: { ...WR, crouch: 3, lean: 9, fx: 18, fy: -26, sa: 0.2, bx: 20, by: -24, bz: 2, hy: -1, ffx: 4, fbx: -3 },
      hand: true,
    },
    open: { ...WR, crouch: 4, lean: 13, fx: 20, fy: -11, sa: 1.0, bx: 15, by: -13, bz: 2, hy: 1, ffx: 4, fbx: -3 },
    block: { ...WR, crouch: 3, lean: 2, fx: 12, fy: -28, sa: -1.2, bx: 13, by: -26, bz: 3, ffx: 3, fbx: -3 },
    roar: { ...WR, crouch: 1, lean: -8, fx: -8, fy: -30, sa: -2.4, bx: 14, by: -32, bz: 2, hy: -3, ffx: 3, fbx: -3 },
    hurt: { ...WR, crouch: 3, lean: -4, fx: 6, fy: -24, sa: -0.8, bx: 6, by: -22, hx: -2, ffx: 2, fbx: -4 },
    reel: { ...WR, crouch: 6, lean: 12, fx: 12, fy: -10, sa: 1.2, bx: 9, by: -11, hy: 2, ffx: 3, fbx: -3 },
  },
  // a two-handed greatsword: held high in guard, hauled overhead, driven down through the floor
  great: {
    guard: { ...KN, crouch: 4, lean: 2, fx: 11, fy: -20, sa: -1.05, ffx: 8, fbx: -8 },
    atk: {
      wind: { ...KN, crouch: 3, lean: -3, fx: 1, fy: -41, sa: -2.45, ffx: 8, fbx: -8 },
      strike: { ...KN, crouch: 8, lean: 7, fx: 17, fy: -20, sa: 0.72, ffx: 12, fbx: -10, toeB: true },
    },
    heavy: {
      wind: { ...KN, crouch: 6, lean: -6, fx: -6, fy: -40, sa: -2.9, ffx: 9, fbx: -9 },
      strike: { ...KN, crouch: 10, lean: 9, fx: 19, fy: -14, sa: 1.0, ffx: 13, fbx: -11, toeB: true },
    },
    open: { ...KN, crouch: 9, lean: 8, fx: 18, fy: -14, sa: 0.95, ffx: 12, fbx: -10 },
    block: { ...KN, crouch: 6, lean: 2, fx: 12, fy: -26, sa: -1.55, ffx: 8, fbx: -8 },
    roar: { ...KN, crouch: 2, lean: -5, fx: 6, fy: -38, sa: -1.6, hy: -2, ffx: 7, fbx: -8 },
    hurt: { ...KN, crouch: 5, lean: -5, fx: 8, fy: -24, sa: -1.3, hx: -2, ffx: 5, fbx: -10 },
    reel: { ...KN, crouch: 12, lean: 10, fx: 15, fy: -6, sa: 1.3, hy: 2, ffx: 10, fbx: -9 },
  },
  // the warden's scythe: a long reach, a hooking sweep, the haft raised to toll the dead
  reap: {
    guard: { ...WD, crouch: 5, lean: 5, fx: 10, fy: -19, sa: -1.25, hy: 1, ffx: 8, fbx: -8 },
    atk: {
      wind: { ...WD, crouch: 4, lean: -4, fx: -2, fy: -40, sa: -2.5, ffx: 9, fbx: -8 },
      strike: { ...WD, crouch: 9, lean: 9, fx: 17, fy: -25, sa: -0.55, ffx: 13, fbx: -10, toeB: true },
    },
    heavy: {
      wind: { ...WD, crouch: 6, lean: -7, fx: -7, fy: -39, sa: -2.95, ffx: 10, fbx: -9 },
      strike: { ...WD, crouch: 11, lean: 11, fx: 19, fy: -22, sa: -0.35, ffx: 14, fbx: -11, toeB: true },
    },
    cast: {
      wind: { ...WD, crouch: 3, lean: -6, fx: 6, fy: -40, sa: -1.57, hy: -3, ffx: 7, fbx: -8 },
      strike: { ...WD, crouch: 8, lean: 6, fx: 12, fy: -22, sa: -1.3, hy: 1, ffx: 10, fbx: -9 },
    },
    open: { ...WD, crouch: 10, lean: 10, fx: 18, fy: -15, sa: 0.3, ffx: 13, fbx: -10 },
    block: { ...WD, crouch: 7, lean: 3, fx: 12, fy: -27, sa: -1.6, ffx: 8, fbx: -8 },
    roar: { ...WD, crouch: 3, lean: -6, fx: 7, fy: -39, sa: -1.5, hy: -3, ffx: 7, fbx: -8 },
    hurt: { ...WD, crouch: 6, lean: -5, fx: 8, fy: -24, sa: -1.4, hx: -2, ffx: 5, fbx: -10 },
    reel: { ...WD, crouch: 13, lean: 11, fx: 16, fy: -6, sa: 1.2, hy: 2, ffx: 10, fbx: -9 },
  },
};
const easeOut = (u) => 1 - (1 - u) * (1 - u), easeIn = (u) => u * u, smooth = (u) => u * u * (3 - 2 * u);
const clamp01 = (v) => Math.max(0, Math.min(1, v));
const ranged = (m) => m.t === "curse" || m.fx === "zap" || m.fx === "breath" || m.fx === "acid";
// which swing a move is: a spell, a heavy blow, or the ordinary one
function swingOf(S, m) {
  if (ranged(m) && S.cast) return S.cast;
  if (m.peril && S.heavy) return S.heavy;
  return S.atk;
}
// a pose, as a body of this kind and size: build and size ride along with every pose so each is drawn as itself (one
// with no build of its own is "plain", never the hero's)
const as = (R, q) => ({ ...q, build: R.build || "plain", size: R.size });

/** The bounds of every pose a rig monster strikes, mirrored to face left, as its canvas [w, h, origin x, origin y]. */
export function rigBox(R) {
  const S = STYLES[R.style], list = [S.guard, S.open, S.block, S.roar, S.hurt, S.reel];
  for (const k of ["atk", "cast", "heavy"]) if (S[k]) list.push(S[k].wind, S[k].strike);
  let x0 = 0, x1 = 0, y0 = 0;
  for (const q of list) {
    const r = posed(as(R, q));
    x0 = Math.min(x0, -r.x1); x1 = Math.max(x1, -r.x0); y0 = Math.min(y0, r.y0);
  }
  const m = 6, lift = Math.ceil((S.hover || 0) * R.size) + 3;
  return [x1 - x0 + m * 2, -y0 + lift + m + 6, -x0 + m, -y0 + lift + m];
}
/** How tall it stands at guard, for what floats over its head. */
export function rigTop(R) {
  const r = posed(as(R, STYLES[R.style].guard));
  let y0 = 0;
  for (let i = 0; i < r.n; i++) if (r.part[i] && r.part[i] <= 22 && r.ys[i] < y0) y0 = r.ys[i];
  return Math.round(-y0 + (STYLES[R.style].hover || 0) * R.size + 6);
}

/**
 * A rig monster as an effect. R: { style, build, size, skin }; who: the monster it plays (its st, stT, windT, lungeT,
 * intent, hitI, broken, dead, block, hp), read every frame. box: its canvas [w, h, origin x, origin y].
 */
export function rigFoe(R, who, box) {
  const S = STYLES[R.style], skin = COSTUMES[R.skin], [, , ox, oy] = box;
  let t = Math.random() * 3, hurtT = 0, lastHp = who.hp, from = S.guard, fromT = 0, lastSt = "", lastHit = -1;
  const pose = () => {
    const m = who.intent || {}, sw = swingOf(S, m);
    if (who.dead) return S.reel;
    if (who.broken > 0) return S.reel;
    const st = who.st;
    // a hit rocks it back, unless it's in the middle of a blow: that stays readable
    if (hurtT > 0 && st !== "wind" && st !== "lunge") return lerpPose(from, S.hurt, smooth(clamp01((1 - hurtT / 0.24) * 2)));
    if (st === "wind") {
      const p = 1 - Math.max(0, who.stT) / (who.windT || 1), back = who.hitI > 0 ? sw.strike : S.guard;
      return lerpPose(back, sw.wind, easeOut(clamp01(p * 1.25)));
    }
    if (st === "lunge") return lerpPose(sw.wind, sw.strike, easeIn(clamp01(1 - Math.max(0, who.stT) / (who.lungeT || 1))));
    if (st === "open") {
      const left = Math.max(0, who.stT), u = clamp01((t - fromT) / 0.2);
      const q = lerpPose(sw.strike, S.open, smooth(u));
      return left < 0.3 ? lerpPose(S.guard, q, smooth(left / 0.3)) : q;
    }
    if (st === "busy" && m.t === "buff") return S.roar;
    if (st === "busy" && m.t === "def") return S.block;
    // shield up while it still has block to spend; otherwise breathing at guard
    const base = who.block > 0 ? S.block : S.guard, b = Math.floor(t * 2.2) & 1;
    return { ...base, crouch: (base.crouch || 0) + b, fy: base.fy + b, by: base.by + b };
  };
  return {
    update(dt) {
      t += dt;
      if (who.hp < lastHp && !who.dead) { hurtT = 0.24; from = S.guard; }
      lastHp = who.hp;
      hurtT -= dt;
      if (who.st !== lastSt || who.hitI !== lastHit) { fromT = t; lastSt = who.st; lastHit = who.hitI; }
    },
    draw(f) {
      const q = as(R, pose()), r = posed(q), col = skinned(r, skin), C = f.color, w = f.w, h = f.h;
      const hov = S.hover ? Math.round((S.hover + Math.sin(t * 2.6) * 2) * R.size) : 0;
      // a shadow pooled under it, fainter the higher it floats
      const sr = Math.round(9 * R.size), sa = hov ? 60 : 100;
      for (let x = -sr; x <= sr; x++) for (let y = 0; y <= 1; y++) {
        const px = ox + x, py = oy + y;
        if (px < 0 || py >= h || px >= w || Math.abs(x) > sr * (y ? 0.7 : 1)) continue;
        C[py * w + px] = (sa << 24) | 0x0a0608;
      }
      const eyes = [];
      for (let i = 0; i < r.n; i++) {
        const c = col[i];
        if (!(c >>> 24)) continue;
        const px = ox - r.xs[i], py = oy - hov + r.ys[i];
        if (px < 0 || py < 0 || px >= w || py >= h) continue;
        C[py * w + px] = c;
        if (c === skin.eye && eyes.length < 6) eyes.push(px, py);
      }
      const p = painterFor(f);
      // a wraith gives off a cold light of its own
      if (S.hover && !who.dead) p.glow(ox, oy - hov - 16 * R.size, 26 * R.size, skin.glow, 0.1 + 0.04 * Math.sin(t * 3.1));
      for (let i = 0; i < eyes.length; i += 2) p.glow(eyes[i] + 0.5, eyes[i + 1] + 0.5, 4 * Math.sqrt(R.size), skin.glow, 0.5);
      // a spell gathering in the raised hand
      const m = who.intent || {}, sw = swingOf(S, m);
      if (sw.hand && (who.st === "wind" || who.st === "lunge") && !who.dead && !who.broken) {
        const u = who.st === "wind" ? clamp01(1 - Math.max(0, who.stT) / (who.windT || 1)) : 1, at = who.st === "wind" ? q : as(R, sw.strike);
        const hx = ox - (at.bx ?? 0) * R.size, hy = oy - hov + (at.by ?? 0) * R.size, col2 = skin.glow;
        p.glow(hx, hy, 6 + 8 * u, col2, 0.35 + 0.45 * u);
        const rr = 1 + Math.round(2 * u);
        for (let y = -rr; y <= rr; y++) for (let x = -rr; x <= rr; x++) if (x * x + y * y <= rr * rr) p.put(Math.round(hx) + x, Math.round(hy) + y, x * x + y * y <= (rr - 1) * (rr - 1) ? 0xffffffff : col2);
      }
    },
  };
}
