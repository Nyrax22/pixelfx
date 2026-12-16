// 폐허의 탑 (Ruinspire): a deckbuilding roguelike prototype. Every card is a pixelfx move, acted out.

import { tr, EN, LANG, localizePage } from "./lang.js";
import { startMusic, renderMusic } from "./music.js";
import { createFrame, clearFrame, createFx, createAct, composite, painterFor, actSpan, actBounds, posed, READY, DUMMY_PAL, hex, setSkin, skinned, setBuild, BUILDS, STEEL } from "../../src/core/index.js";
import { paintBust, BUST_W, BUST_H } from "./faces.js";
import { createSparks } from "./sparks.js";
// moves and melee
import * as swordSlash from "../../src/fx/melee/sword-slash.js";
import * as doubleSlash from "../../src/fx/melee/double-slash.js";
import * as thrustFx from "../../src/fx/melee/thrust.js";
import * as uppercutFx from "../../src/fx/melee/uppercut.js";
import * as whipFx from "../../src/fx/melee/whip-crack.js";
import * as clawFx from "../../src/fx/melee/claw-swipe.js";
import * as flurryFx from "../../src/fx/melee/dagger-flurry.js";
import * as cleaveFx from "../../src/fx/melee/heavy-cleave.js";
import * as hammerFx from "../../src/fx/melee/hammer-smash.js";
import * as spinFx from "../../src/fx/melee/spin-slash.js";
import * as sweepFx from "../../src/fx/melee/spear-sweep.js";
import * as scytheFx from "../../src/fx/melee/scythe-reap.js";
import * as comboFx from "../../src/fx/moves/sword-combo.js";
import * as dashFx from "../../src/fx/moves/dash-strike.js";
import * as arrowFx from "../../src/fx/moves/arrow-shot.js";
import * as lanceFx from "../../src/fx/moves/ice-lance-throw.js";
import * as fireballFx from "../../src/fx/moves/fireball-throw.js";
import * as smiteFx from "../../src/fx/moves/holy-smite.js";
import * as stompFx from "../../src/fx/moves/earth-stomp.js";
import * as poundFx from "../../src/fx/moves/ground-pound.js";
import * as callFx from "../../src/fx/moves/lightning-call.js";
import * as meteorFx from "../../src/fx/moves/meteor-call.js";
import * as missilesFx from "../../src/fx/arcane/arcane-missiles.js";
import * as chainFx from "../../src/fx/lightning/chain-lightning.js";
import * as clapFx from "../../src/fx/lightning/thunderclap.js";
import * as novaFx from "../../src/fx/ice/frost-nova.js";
import * as ringFx from "../../src/fx/fire/fire-ring.js";
import * as drainFx from "../../src/fx/shadow/life-steal.js";
import * as blockFx from "../../src/fx/impacts/shield-block.js";
import * as healFx from "../../src/fx/holy/heal.js";
import * as rageFx from "../../src/fx/status/rage.js";
import * as hasteFx from "../../src/fx/status/haste.js";
import * as chargeFx from "../../src/fx/lightning/charge-up.js";
// enemies and their attacks
import * as slimeC from "../../src/fx/critters/slime.js";
import * as batC from "../../src/fx/critters/bat.js";
import * as eyeC from "../../src/fx/critters/eyeball.js";
import * as skullC from "../../src/fx/critters/flying-skull.js";
import * as snakeC from "../../src/fx/critters/snake.js";
import { rigFoe, rigBox, rigTop } from "./foes.js";
import { sprFoe, sprBox, sprTop } from "./demonfx.js";
import { towerArt } from "./towerart.js";
import { lootArt } from "./lootart.js";
import { uiArt } from "./uiart.js";
import * as bluntFx from "../../src/fx/impacts/blunt-hit.js";
import * as sparkFx from "../../src/fx/impacts/hit-spark.js";
import * as critFx from "../../src/fx/impacts/crit-hit.js";
import * as acidFx from "../../src/fx/nature/acid-splash.js";
import * as zapFx from "../../src/fx/lightning/zap-hit.js";
import * as curseFx from "../../src/fx/shadow/curse.js";
import * as breathFx from "../../src/fx/fire/fire-breath.js";
import * as poofFx from "../../src/fx/spawn/poof.js";
import * as poisonFx from "../../src/fx/status/poisoned.js";
import * as levelFx from "../../src/fx/ui/level-up.js";
import * as dissolveFx from "../../src/fx/spawn/disintegrate.js";
import * as campfireFx from "../../src/fx/fire/campfire.js";
import * as gemI from "../../src/fx/pickups/gem-spin.js";
import * as crystalI from "../../src/fx/pickups/crystal-shard.js";
import * as heartI from "../../src/fx/pickups/heart-pickup.js";
import * as keyI from "../../src/fx/pickups/key-glint.js";
import * as potionI from "../../src/fx/pickups/potion.js";
import * as starI from "../../src/fx/pickups/power-star.js";
import * as coinI from "../../src/fx/pickups/coin-spin.js";
import * as coinDropFx from "../../src/fx/spawn/coin-drop.js";
import * as chestFx from "../../src/fx/pickups/chest-open.js";
import * as spellFx from "../../src/fx/arcane/spell-charge.js";
import * as beamFx from "../../src/fx/arcane/arcane-beam.js";
import * as divineFx from "../../src/fx/holy/divine-shield.js";
import * as icicleF from "../../src/fx/ice/icicle-fall.js";
import * as handsF from "../../src/fx/shadow/grasping-hands.js";
import * as cloudF from "../../src/fx/nature/poison-cloud.js";
import * as starfallF from "../../src/fx/arcane/star-fall.js";
import * as boomFx from "../../src/fx/explosions/small-explosion.js";
import * as boltF from "../../src/fx/lightning/lightning-strike.js";
import * as tendrilF from "../../src/fx/shadow/shadow-tendrils.js";
import * as spikeF from "../../src/fx/nature/earth-spike.js";
import * as pillarF from "../../src/fx/holy/holy-pillar.js";
import * as tornadoF from "../../src/fx/fire/fire-tornado.js";
import * as holeF from "../../src/fx/shadow/black-hole.js";
import * as clockF from "../../src/fx/arcane/time-stop.js";
import * as flamePillarF from "../../src/fx/fire/flame-pillar.js";
import * as shadowFlamesF from "../../src/fx/shadow/shadow-flames.js";
import * as darkExpF from "../../src/fx/shadow/dark-explosion.js";
import * as skullsF from "../../src/fx/shadow/necro-skulls.js";
import * as exclaimFx from "../../src/fx/ui/exclamation.js";
import * as burstFx from "../../src/fx/arcane/mana-burst.js";
import * as collectFx from "../../src/fx/pickups/collect-burst.js";

// the page's own words, in the player's language, before anything is shown
localizePage();

const $ = (id) => document.getElementById(id);
const rnd = (a, b) => a + Math.random() * (b - a);
const ri = (a, b) => Math.floor(rnd(a, b + 1));
const pick = (a) => a[Math.floor(Math.random() * a.length)];
const shuffle = (a) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(Math.random() * (i + 1)); [a[i], a[j]] = [a[j], a[i]]; } return a; };
const esc = (s) => String(s).replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" }[c]));

// ---------- the stage: one pixel frame ----------

// the stage is 216 px tall and as wide as the screen allows (384 to 640), centred on the action
const H = 216, FLOOR = 186;
let W = 384, OFF = 0, HOME = 96;
const SLOT0 = { 1: [282], 2: [252, 316], 3: [236, 282, 328] };
let SLOTS = SLOT0;
const cv = $("stage-cv"), ctx = cv.getContext("2d");
let frame, heroLayer, img, BG;
let bgTheme = 0;
function sizeStage() {
  const top = 52, hand = Math.min(250, Math.max(170, innerHeight * 0.3));
  const aw = innerWidth, ah = Math.max(120, innerHeight - top - hand);
  const nw = Math.max(384, Math.min(640, Math.round((H * aw) / ah / 2) * 2));
  if (nw === W && frame) return;
  const d = (nw - 384) / 2 - OFF;
  W = nw; OFF = (W - 384) / 2; HOME = 96 + OFF;
  SLOTS = Object.fromEntries(Object.entries(SLOT0).map(([k, v]) => [k, v.map((x) => x + OFF)]));
  cv.width = W; cv.height = H;
  $("stage").style.aspectRatio = `${W} / ${H}`;
  $("stage").style.width = `min(100vw, calc((100dvh - var(--top) - var(--handh)) * ${W / H}))`;
  frame = createFrame(W, H); heroLayer = createFrame(W, H); img = new ImageData(W, H); BG = new Uint32Array(W * H);
  buildBG(bgTheme);
  hero.x += d; hero.tx += d;
  if (B) for (const e of B.enemies) e.x += d;
  if (fire) fire.options.x += d;
}
addEventListener("resize", () => { clearTimeout(sizeStage.t); sizeStage.t = setTimeout(() => { sizeStage(); sizeEnemyUI(); }, 120); });

// the dummy, dressed: bronze armour over a navy suit, an ember mark
const DRESS = new Map();
const LOOKS = {
  blade: { A: "#ffe9bf", B: "#e7b062", C: "#b8743a", D: "#7d4426", E: "#3f6aa6", F: "#2d4c80", G: "#1f335c", J: "#152242", m: "#ff6a3c" },
  mage: { A: "#f3e6ff", B: "#c79bff", C: "#8a58d6", D: "#55308f", E: "#2f8f7a", F: "#226a5c", G: "#174a42", J: "#0e302c", m: "#7bff8a" },
  monk: { A: "#fff6ee", B: "#f0d2bf", C: "#c4927c", D: "#84543f", E: "#cc2a3c", F: "#9a1c2c", G: "#6a1220", J: "#420a14", m: "#ffd24a" },
  archer: { A: "#a8e07a", B: "#5aa848", C: "#3a7a34", D: "#1e4a24", E: "#d49e62", F: "#9e683e", G: "#6c4228", J: "#44281a", m: "#ffd24a" },
  berserker: { A: "#ffdcbc", B: "#f0b48c", C: "#c98060", D: "#8a4a3e", E: "#b8b0a8", F: "#7c7470", G: "#48423e", J: "#2a2624", m: "#ff6a2a" },
};
// ---------- costumes: every pixel of the posed skeleton knows its part, where it sits on the standing body and how lit it
// is, so each hero wears real clothes (hair, face, armour, belt, boots) over the very same moves ----------
const TONES = (a) => a.map((c) => hex(c) >>> 0);
// each stuff in four steps, lit to deep, the shadows leaning cool and the lights warm
const MAT = {
  skin: TONES(["#ffdcbc", "#f0b48c", "#c98060", "#8a4a3e"]),
  pale: TONES(["#f8e4da", "#dcb4a8", "#a87e86", "#6a4a5e"]),
  hair: TONES(["#c08048", "#8a4e26", "#5a321c", "#381c12"]),
  black: TONES(["#5e586e", "#363242", "#221e2c", "#14111a"]),
  tunic: TONES(["#8ac4ff", "#4f86d6", "#33589e", "#1f3466"]),
  leather: TONES(["#d49e62", "#9e683e", "#6c4228", "#44281a"]),
  steel: TONES(["#f6faff", "#bcc6dc", "#7e88a8", "#4a5272"]),
  // armour plate: a cooler, darker steel than a blade's, so the sword stands out against it
  plate: TONES(["#dce4f4", "#98a4c4", "#606c90", "#373e5c"]),
  mail: TONES(["#8e96b0", "#5e6684", "#3e4460", "#262a3e"]),
  pants: TONES(["#7c728c", "#524a64", "#383146", "#221d2c"]),
  boots: TONES(["#96623c", "#6c432a", "#4a2a1c", "#2c1810"]),
  gold: TONES(["#fff6b4", "#ffd24a", "#d09a24", "#8a5a14"]),
  red: TONES(["#ff8e7c", "#e83c3c", "#aa2232", "#6a1424"]),
  robe: TONES(["#bc96f6", "#8659ce", "#5a3a9c", "#372266"]),
  hood: TONES(["#9e78e0", "#6c46b2", "#482a86", "#2a1856"]),
  sash: TONES(["#a8f6b4", "#4cc87a", "#2a8a5a", "#175a40"]),
  gi: TONES(["#ffcc88", "#f2903e", "#c45e26", "#82381a"]),
  slate: TONES(["#747c9a", "#4c5476", "#343a54", "#212437"]),
  wrap: TONES(["#fffcf4", "#ece2d2", "#bcab9c", "#7c6e66"]),
  belt: TONES(["#605868", "#3c3646", "#28232e", "#17141c"]),
  forest: TONES(["#a8e07a", "#5aa848", "#3a7a34", "#1e4a24"]),
  auburn: TONES(["#ffa860", "#e0682c", "#a8401c", "#5e2010"]),
  fur: TONES(["#dcb88c", "#a47c52", "#6c4e36", "#402c20"]),
  iron: TONES(["#a8a8bc", "#6a6a82", "#44445a", "#26263a"]),
  bone: TONES(["#fffaf0", "#ece0c4", "#c0ab88", "#7a6a50"]),
};
// the parts of the skeleton (rig.js PART); place on the standing body: c (0 back to 23 front), r (0 crown to 37 soles)
const P_ = { pelvis: 1, waist: 2, chest: 3, neck: 4, head: 5, face: 6, upperN: 7, elbowN: 8, foreN: 9, handN: 10, upperF: 11, elbowF: 12, foreF: 13, handF: 14, thighN: 15, kneeN: 16, shinN: 17, footN: 18, thighF: 19, kneeF: 20, shinF: 21, footF: 22 };
const isUpper = (p) => p === P_.upperN || p === P_.upperF, isElbow = (p) => p === P_.elbowN || p === P_.elbowF;
const isFore = (p) => p === P_.foreN || p === P_.foreF, isHand = (p) => p === P_.handN || p === P_.handF;
const isThigh = (p) => p === P_.thighN || p === P_.thighF || p === P_.kneeN || p === P_.kneeF;
const isShin = (p) => p === P_.shinN || p === P_.shinF, isFoot = (p) => p === P_.footN || p === P_.footF;
const COSTUME = {
  // a young knight: a steel helm with a gold brim and a red plume, steel pauldrons, breastplate, gauntlets and greaves over a
  // blue tabard, a leather belt with a gold buckle, a red cape (TRIMS)
  blade: {
    ink: "#1c1426", eye: "#1c1426", mark: "#ffd24a", white: "#f4f0ff",
    wear(p, c, r) {
      // the plume rides the head drawn as the face's part (BUILDS.heroBlade): a face pixel off the face is plume
      if (p === P_.face && (r <= 2 || c <= 11)) return MAT.red;
      if (p === P_.head || p === P_.face) {
        if (r === 3) return c >= 13 ? MAT.gold : MAT.plate;
        if (r <= 2) return MAT.plate;
        if (c <= 11) return r >= 6 ? MAT.hair : c === 11 && r === 4 ? MAT.gold : MAT.plate;
        return MAT.skin;
      }
      if (p === P_.neck) return MAT.mail;
      if (p === P_.chest) return r >= 12 ? MAT.tunic : MAT.plate;
      if (p === P_.waist) return r === 16 || r === 17 ? (c >= 15 ? MAT.gold : MAT.leather) : MAT.tunic;
      if (p === P_.pelvis) return MAT.tunic;
      if (isUpper(p)) return r <= 11 ? MAT.plate : MAT.tunic;
      if (isElbow(p)) return MAT.plate;
      if (isFore(p)) return r >= 18 ? MAT.plate : MAT.tunic;
      if (isHand(p)) return MAT.leather;
      if (isThigh(p)) return MAT.mail;
      if (isShin(p)) return r <= 33 ? MAT.plate : MAT.boots;
      if (isFoot(p)) return MAT.boots;
      return null;
    },
  },
  // a mage in a deep violet hood and robe, gold-trimmed, a green sash; pale hands, a green glint under the hood
  mage: {
    ink: "#170c26", eye: "#7bff8a", glow: true, mark: "#7bff8a",
    wear(p, c, r) {
      if (p === P_.head) return c >= 13 && r >= 3 ? MAT.pale : MAT.hood;
      if (p === P_.neck) return MAT.hood;
      if (p === P_.face) return r >= 3 ? MAT.pale : MAT.hood;
      if (p === P_.chest) return c >= 16 ? MAT.gold : MAT.robe;
      if (p === P_.waist) return r === 16 || r === 17 ? MAT.sash : MAT.robe;
      if (p === P_.pelvis || isUpper(p) || isElbow(p) || isThigh(p)) return MAT.robe;
      if (isFore(p)) return r >= 21 ? MAT.gold : MAT.robe;
      if (isHand(p)) return MAT.pale;
      if (isShin(p)) return r <= 32 ? MAT.robe : r === 33 ? MAT.gold : MAT.belt;
      if (isFoot(p)) return MAT.belt;
      return null;
    },
  },
  // a fighter: black hair under a red headband, an orange gi open at the collar, a black belt, wrapped fists, bare feet
  monk: {
    ink: "#200f10", eye: "#200f10", mark: "#ffd24a", white: "#f4f0ff",
    wear(p, c, r) {
      if (p === P_.head) return r <= 2 ? MAT.black : r === 3 ? MAT.red : MAT.skin;
      if (p === P_.face) return r === 3 ? MAT.red : MAT.skin;
      if (p === P_.neck) return MAT.skin;
      if (p === P_.chest) return c >= 15 && r <= 9 ? MAT.skin : MAT.gi;
      if (p === P_.waist) return r === 16 || r === 17 ? MAT.belt : MAT.gi;
      if (p === P_.pelvis) return MAT.gi;
      if (isUpper(p)) return r <= 12 ? MAT.gi : MAT.skin;
      if (isElbow(p)) return MAT.skin;
      if (isFore(p)) return r >= 20 ? MAT.wrap : MAT.skin;
      if (isHand(p)) return MAT.wrap;
      if (isThigh(p)) return MAT.slate;
      if (isShin(p)) return r >= 31 ? MAT.wrap : MAT.slate;
      if (isFoot(p)) return MAT.skin;
      return null;
    },
  },
};
// an archer: a forest-green hood up over the head and down on the shoulders, an auburn fringe and ponytail (TRIMS) out
// from under it, a leather jerkin with a quiver
// strap across it, bracers and gloves, soft boots
COSTUME.archer = {
  ink: "#1a1410", eye: "#3a1e0c", mark: "#ffd24a", white: "#f4f0ff", brow: "auburn",
  wear(p, c, r) {
    // the fringe rides the head drawn as the face's part (BUILDS.heroArcher): a face pixel off the face is hair
    if (p === P_.face && (r <= 2 || c <= 11)) return MAT.auburn;
    if (p === P_.head || p === P_.face) return r <= 2 || c <= 11 || (r === 3 && c <= 13) ? MAT.forest : MAT.skin;
    if (p === P_.neck) return MAT.leather;
    // the hood bunched round the shoulders, the jerkin under it, the strap from the near shoulder down across
    if (p === P_.chest) return Math.abs(c - 6 - r) <= 1 ? MAT.belt : r <= 9 ? MAT.forest : MAT.leather;
    if (p === P_.waist) return r === 16 || r === 17 ? (c >= 15 ? MAT.gold : MAT.belt) : MAT.leather;
    if (p === P_.pelvis) return MAT.forest;
    if (isUpper(p)) return r <= 11 ? MAT.forest : MAT.leather;
    if (isElbow(p)) return MAT.leather;
    if (isFore(p)) return r >= 18 ? MAT.boots : MAT.leather;
    if (isHand(p)) return MAT.boots;
    if (isThigh(p)) return MAT.pants;
    if (isShin(p)) return r <= 30 ? MAT.pants : MAT.leather;
    if (isFoot(p)) return MAT.boots;
    return null;
  },
};
// a berserker: an iron helm with two bone horns (drawn as the face's part, like the knight's plume), wild red hair
// out from under it, war paint across the eyes, a wolf-fur mantle (TRIMS) over a bare, strapped chest
COSTUME.berserker = {
  ink: "#1c0e0e", eye: "#ff8a2a", mark: "#ff6a2a", white: "#fff0d8",
  wear(p, c, r) {
    if (p === P_.face && (r <= 2 || c <= 11)) return MAT.bone;
    if (p === P_.head || p === P_.face) {
      if (r <= 3) return MAT.iron;
      // hair out from under the helm at the back, a beard on the jaw
      if (c <= 11 || (r >= 5 && c >= 13)) return MAT.red;
      return MAT.skin;
    }
    if (p === P_.neck) return MAT.fur;
    if (p === P_.chest) return r <= 9 ? MAT.fur : Math.abs(c - 6 - r) <= 1 ? MAT.leather : MAT.skin;
    if (p === P_.waist) return r === 16 || r === 17 ? (c >= 15 ? MAT.gold : MAT.leather) : MAT.skin;
    if (p === P_.pelvis) return MAT.belt;
    if (isUpper(p)) return r <= 10 ? MAT.fur : MAT.skin;
    if (isElbow(p)) return MAT.skin;
    if (isFore(p)) return r >= 19 ? MAT.leather : MAT.skin;
    if (isHand(p)) return MAT.leather;
    if (isThigh(p)) return MAT.belt;
    if (isShin(p)) return r >= 30 ? MAT.fur : MAT.belt;
    if (isFoot(p)) return MAT.boots;
    return null;
  },
};
// the heroes drawn as game heroes: a big head (fit: the costume and its eye sit on it where they would), big fists and
// boots, and a shape to know each by at a glance: the knight's plumed helm, the mage's hood point, the fighter's
// bristling crop. adds ride the head in its own frame (x forward, y up), placed for the bigger head
// (spikes and points are given on the plain head, crown at y 3.3, and grow with the head)
const onHead = (k, adds) => adds.map(([at, to, r, r1]) => ({ on: "head", at: at.map((v) => v * k), to: to.map((v) => v * k), r: [r * k], r1: r1 * k, part: "head" }));
Object.assign(BUILDS, {
  heroBlade: {
    fit: true, head: 1.4, face: 1.4, neck: 0.95, shoulder: 1.22, hand: 1.25, foot: 1.2, chest: 1.06,
    // the helm's crest ridge, then the plume springing from it and sweeping back (drawn as the face's part: see COSTUME)
    adds: [...onHead(1.4, [[[1.2, 2.9, 0], [-1.6, 3.1, 0], 0.75, 0.75]]),
      ...onHead(1.4, [[[0.5, 3.5, 0], [-1.8, 5.1, 0], 1.05, 1.0], [[-1.8, 5.0, 0], [-5.0, 3.9, 0], 1.0, 0.75], [[-4.8, 4.0, 0], [-6.6, 1.2, 0], 0.75, 0.3], [[-3.0, 4.2, 0], [-5.4, 1.8, 0], 0.6, 0.3]]).map((a) => ({ ...a, part: "face" }))],
  },
  heroMage: {
    fit: true, head: 1.36, face: 1.36, neck: 0.85, hand: 1.15, foot: 1.12,
    adds: onHead(1.36, [[[-1.2, 2.4, 0], [-4.4, 4.5, 0], 1.6, 0.25]]),
  },
  heroMonk: {
    fit: true, head: 1.36, face: 1.36, neck: 1.0, chest: 1.06, shoulder: 1.16, upper: 1.08, fore: 1.1, hand: 1.4, foot: 1.15,
    adds: onHead(1.36, [[[0.5, 2.6, 0.25], [1.0, 4.8, 0.25], 0.95, 0.2], [[-0.6, 2.7, 0.25], [-1.5, 5.0, 0.25], 1.0, 0.2], [[-1.7, 2.2, 0.15], [-3.7, 3.7, 0.15], 0.95, 0.2], [[1.4, 2.2, 0.3], [2.7, 3.8, 0.3], 0.8, 0.2]]),
  },
});
Object.assign(BUILDS, {
  heroArcher: {
    fit: true, head: 1.36, face: 1.36, neck: 0.9, shoulder: 1.1, hand: 1.15, foot: 1.12,
    // the hood's point falling back at the crown, and a fringe over the brow (the face's part: hair, see COSTUME)
    adds: [...onHead(1.36, [[[-1.0, 2.9, 0], [-2.9, 3.3, 0], 1.1, 0.45]]),
      ...onHead(1.36, [[[0.9, 3.0, 0.2], [2.0, 2.0, 0.2], 0.85, 0.4]]).map((a) => ({ ...a, part: "face" }))],
  },
  heroBerserker: {
    fit: true, head: 1.36, face: 1.36, neck: 1.05, chest: 1.12, shoulder: 1.3, upper: 1.14, fore: 1.12, hand: 1.32, foot: 1.2,
    // two horns from the helm's sides, sweeping out and up (the face's part: bone, see COSTUME); a spike of hair at the nape
    adds: [...onHead(1.36, [[[0.6, 2.4, 1.5], [3.0, 3.2, 1.8], 1.0, 0.75], [[3.0, 3.2, 1.8], [4.0, 5.6, 1.8], 0.75, 0.3],
      [[-1.0, 2.4, -1.5], [-3.4, 3.2, -1.8], 1.0, 0.75], [[-3.4, 3.2, -1.8], [-4.4, 5.6, -1.8], 0.75, 0.3]]).map((a) => ({ ...a, part: "face" })),
      ...onHead(1.36, [[[-2.3, 1.4, 0.2], [-4.2, 0.4, 0.2], 0.9, 0.2], [[-2.0, 0.6, -0.2], [-3.6, -0.8, -0.2], 0.8, 0.2]])],
  },
});
const HERO_BUILD = { blade: "heroBlade", mage: "heroMage", monk: "heroMonk", archer: "heroArcher", berserker: "heroBerserker" };
// a part's middle on the standing body, for the few pixels that can't say where they came from
const MIDR = { 1: 18, 2: 15, 3: 10, 4: 7, 5: 4, 6: 4, 7: 12, 8: 16, 9: 19, 10: 23, 11: 12, 12: 16, 13: 19, 14: 23, 15: 22, 16: 27, 17: 32, 18: 36, 19: 22, 20: 27, 21: 32, 22: 36 };
// ---------- looks bought with coins: the metal of a blade, the colour of its swing, a hero's clothes. never power ----------
// a blade: its steel (lit edge to dark), its guard, its grip; glow, a light it gives off
const STEEL_KEYS = ["hi", "a", "b", "d", "gold", "goldD", "grip", "gripD"];
const WSKINS = [
  { id: "steel", name: tr("기사의 강철검", "Knight's Steel"), price: 0, desc: tr("잘 벼린 강철. 칼날이 하얗게 빛나요", "Well-honed steel with a gleaming edge") },
  { id: "bronze", name: tr("청동 고검", "Ancient Bronze"), price: 0, desc: tr("탑지기가 남긴 따뜻한 청동", "Warm bronze left by the tower's keeper"), c: ["#fff4d8", "#f2c88e", "#c48a4a", "#7a4e2a", "#9ef0d0", "#3a9a86", "#24345a", "#141e38"] },
  { id: "obsidian", name: tr("흑요석 검", "Obsidian Sword"), price: 250, desc: tr("보랏빛이 도는 검은 유리", "Black glass with a violet sheen"), c: ["#e4d8ff", "#7a68b0", "#45386c", "#241a3e", "#c08cff", "#6a3ab0", "#2a2238", "#17121f"], glow: "#7a4aff", gk: 0.22 },
  { id: "frost", name: tr("서리 검", "Frost Sword"), price: 400, desc: tr("닿는 곳마다 하얀 김이 서려요", "Leaves a white mist wherever it touches"), c: ["#ffffff", "#c8f4ff", "#7cd6f0", "#3a8ab8", "#e8faff", "#7ab8d8", "#2a4a6a", "#18304a"], glow: "#4ab8ff", gk: 0.4 },
  { id: "jade", name: tr("비취 검", "Jade Sword"), price: 450, desc: tr("깊은 숲의 옥으로 깎은 칼날", "A blade carved from deep-forest jade"), c: ["#eafff0", "#8ff0b8", "#3ec88a", "#1f7a5a", "#ffd24a", "#a8862a", "#4a2a1a", "#2a160c"], glow: "#3ef0a0", gk: 0.24 },
  { id: "ember", name: tr("화염 검", "Flame Sword"), price: 600, desc: tr("식지 않는 불씨를 품은 칼날", "A blade holding an ember that never cools"), c: ["#fff6c0", "#ffb04a", "#ff6a2a", "#b02a1a", "#ffd24a", "#a8501a", "#3a1810", "#220c08"], glow: "#ff5a1a", gk: 0.5 },
  { id: "gold", name: tr("황금 검", "Golden Sword"), price: 800, desc: tr("왕의 보물고에서 나온 검", "Straight from the king's treasury"), c: ["#fffbe0", "#ffe680", "#f0b830", "#a8701a", "#fff6b4", "#d09a24", "#8a1424", "#4a0a14"], glow: "#ffc83a", gk: 0.3 },
  { id: "blood", name: tr("혈검", "Bloodblade"), price: 1000, desc: tr("피를 마실수록 붉어지는 마검", "A cursed sword that reddens as it drinks"), c: ["#ffd0d0", "#ff4a4a", "#b01a2a", "#5a0a14", "#2a1018", "#120608", "#2a1018", "#120608"], glow: "#ff2040", gk: 0.45 },
  { id: "void", name: tr("공허의 검", "Void Sword"), price: 1300, desc: tr("별빛을 삼킨 칼날", "A blade that swallowed the starlight"), c: ["#ffa8f4", "#4a1468", "#2a0a3c", "#14041e", "#f05ad8", "#7a1a70", "#1a0a22", "#0e0612"], glow: "#d040ff", gk: 0.55 },
  { id: "holy", name: tr("성검", "Holy Sword"), price: 1800, desc: tr("탑 꼭대기에 꽂혀 있던 빛의 검", "The sword of light that stood atop the tower"), c: ["#ffffff", "#fffbea", "#ffe9a8", "#d8b060", "#ffffff", "#ffd24a", "#e8e0f0", "#a89cc0"], glow: "#fff0a0", gk: 0.6 },
];
// the swing: the arc a blow leaves (dark to white), and its sparks (bright to dark). the first keeps each move's own colours
const TSKINS = [
  { id: "base", name: tr("기술마다 다른 빛", "Move Colors"), price: 0, desc: tr("기술마다 고유한 색으로 그어져요", "Each move draws in its own color") },
  { id: "silver", name: tr("은빛 바람", "Silver Wind"), price: 0, desc: tr("모든 기술을 맑은 은빛으로", "Every move in clear silver"), p: ["#1e2438", "#3a4664", "#62729a", "#94a4c8", "#c8d4ee", "#eef3ff", "#ffffff"], s: ["#ffffff", "#dfe8ff", "#a8b8e0", "#6a7aa8"] },
  { id: "fire", name: tr("불꽃", "Flame"), price: 300, desc: tr("휘두를 때마다 불길이 일어요", "Flames flare with every swing"), p: ["#2a0808", "#6a1410", "#b8301a", "#f0642a", "#ffa63a", "#ffe07a", "#fff8d8"], s: ["#fff3a6", "#ffd166", "#ff8a2a", "#c42a1a"] },
  { id: "ice", name: tr("서리", "Frost"), price: 300, desc: tr("차갑게 갈라지는 얼음 궤적", "A cold trail of cracking ice"), p: ["#0a1a3a", "#1a3e7a", "#2a72c0", "#4ab8f0", "#9ae6ff", "#e0faff", "#ffffff"], s: ["#ffffff", "#c8f4ff", "#7cd6f0", "#3a8ab8"] },
  { id: "venom", name: tr("맹독", "Venom"), price: 450, desc: tr("독이 흩날리는 초록 궤적", "A green trail spraying poison"), p: ["#0a200e", "#14481c", "#1e7a2a", "#3ec84a", "#8af06a", "#d8ffb0", "#ffffff"], s: ["#eaffc0", "#a8f06a", "#4cc84a", "#1e7a2a"] },
  { id: "bolt", name: tr("번개", "Lightning"), price: 600, desc: tr("보랏빛 하늘을 가르는 벼락", "Thunder splitting a violet sky"), p: ["#1a0a3a", "#3a1a8a", "#6a3ad8", "#9a7aff", "#ffe84a", "#fff8b0", "#ffffff"], s: ["#ffffff", "#fff38a", "#ffd23a", "#9a7aff"] },
  { id: "sakura", name: tr("벚꽃", "Blossom"), price: 700, desc: tr("꽃잎처럼 흩어지는 분홍 궤적", "A pink trail that scatters like petals"), p: ["#3a0a24", "#7a1a4a", "#c03a7a", "#f07aaa", "#ffb0d0", "#ffe4f0", "#ffffff"], s: ["#ffffff", "#ffd0e4", "#ff8ab8", "#d04a8a"] },
  { id: "abyss", name: tr("심연", "Abyss"), price: 900, desc: tr("칠흑 속에서 번뜩이는 자홍빛", "Magenta flashing out of pitch black"), p: ["#050208", "#12061e", "#2a0c40", "#5a1a7a", "#a02ac0", "#ff5ae0", "#ffd0f8"], s: ["#ffd0f8", "#ff5ae0", "#a02ac0", "#3a0a50"] },
  { id: "aurora", name: tr("오로라", "Aurora"), price: 1200, desc: tr("하늘빛이 차례로 물드는 궤적", "A trail that runs through the sky's colors"), p: ["#1a0a3a", "#2a4ab8", "#22b0c8", "#4ef088", "#f0e84a", "#ffa070", "#ffffff"], s: ["#ffffff", "#a8fff0", "#7ab8ff", "#c07aff"] },
  { id: "royal", name: tr("황금", "Royal Gold"), price: 1500, desc: tr("왕의 검기. 금빛 섬광", "The king's sword aura, a golden flash"), p: ["#2a1804", "#6a4008", "#b87a10", "#f0b828", "#ffe060", "#fff6b8", "#ffffff"], s: ["#ffffff", "#fff6b4", "#ffd24a", "#d09a24"] },
];
// clothes: a hero's own stuffs traded for others (each four tones, lit to deep)
const OSKINS = {
  blade: [
    { id: "base", name: tr("청색 기사복", "Blue Knight"), price: 0, desc: tr("탑에 처음 오른 날의 옷", "Worn on the very first climb") },
    { id: "ranger", name: tr("숲의 순찰자", "Forest Ranger"), price: 0, desc: tr("초록 망토의 길잡이", "A green-cloaked pathfinder"), sub: { tunic: ["#a8e07a", "#5aa848", "#3a7a34", "#1e4a24"], red: ["#f0d890", "#c8a050", "#8a6a2a", "#4a3a18"], steel: ["#e8d8b8", "#b8a080", "#7a6850", "#4a3c2c"] }, mark: "#f0d890" },
    { id: "black", name: tr("흑기사", "Black Knight"), price: 500, desc: tr("검은 갑옷에 붉은 망토", "Black armor, red cape"), sub: { tunic: ["#6a6480", "#3e3a50", "#28243a", "#16131f"], steel: ["#c8c8d8", "#7a7a90", "#4a4a60", "#2a2a3c"], plate: ["#8c8aa2", "#55536c", "#35334a", "#1c1a2a"], mail: ["#5e586e", "#3a3648", "#26222f", "#15121c"], leather: ["#e06a6a", "#a83a3a", "#701e28", "#421018"], red: ["#ff6a5a", "#d0242c", "#8a1420", "#4a0a14"], hair: ["#5e586e", "#363242", "#221e2c", "#14111a"] }, mark: "#ff3a3a" },
    { id: "paladin", name: tr("백은 성기사", "Silver Paladin"), price: 900, desc: tr("금빛 견갑, 푸른 망토", "Gold pauldrons, blue cape"), sub: { tunic: ["#ffffff", "#e0e6f4", "#aab4cc", "#6a7490"], steel: ["#fff6b4", "#ffd24a", "#d09a24", "#8a5a14"], leather: ["#8ac4ff", "#4f86d6", "#33589e", "#1f3466"], red: ["#9ad8ff", "#3a8ae0", "#2456a8", "#142e66"], hair: ["#fff0a0", "#f0c850", "#b88a2a", "#6a4a14"], pants: ["#c8c4d8", "#8e88a4", "#5e5874", "#3a3448"] }, mark: "#ffd24a" },
  ],
  mage: [
    { id: "base", name: tr("보랏빛 로브", "Violet Robe"), price: 0, desc: tr("고서관 마도사의 로브", "Worn by the old library's mages") },
    { id: "night", name: tr("밤하늘 로브", "Night Sky Robe"), price: 0, desc: tr("남색 로브에 은빛 장식", "Indigo robe with silver trim"), sub: { robe: ["#7a8ae8", "#4a56b8", "#2e3680", "#1a1e4e"], hood: ["#5a68c8", "#38409a", "#242a6a", "#141842"], gold: ["#ffffff", "#d8e4f4", "#9aaac8", "#5a6a8c"] }, eye: "#ffe680", mark: "#ffe680" },
    { id: "frost", name: tr("서리 현자", "Frost Sage"), price: 500, desc: tr("얼음 결정이 박힌 하늘색 로브", "A sky-blue robe set with ice crystals"), sub: { robe: ["#c8f0ff", "#7cc8f0", "#3a88c0", "#1e4a80"], hood: ["#a8e0ff", "#5aa8e0", "#2a6aa8", "#163e6e"], gold: ["#ffffff", "#d8e4f4", "#9aaac8", "#5a6a8c"], sash: ["#ffffff", "#c8f4ff", "#7cd6f0", "#3a8ab8"] }, eye: "#9ae6ff", mark: "#9ae6ff" },
    { id: "crimson", name: tr("심홍 마녀", "Crimson Witch"), price: 900, desc: tr("검은 두건, 핏빛 로브, 금 허리띠", "Black hood, blood-red robe, gold sash"), sub: { robe: ["#ff8e7c", "#d0303c", "#8a1428", "#4a0a18"], hood: ["#5e586e", "#363242", "#221e2c", "#14111a"], sash: ["#fff6b4", "#ffd24a", "#d09a24", "#8a5a14"] }, eye: "#ff5a3a", mark: "#ff5a3a" },
  ],
  monk: [
    { id: "base", name: tr("주황 도복", "Orange Gi"), price: 0, desc: tr("수련장의 낡은 도복", "A worn gi from the training hall") },
    { id: "white", name: tr("백도복", "White Gi"), price: 0, desc: tr("흰 도복에 검은 띠", "White gi, black belt"), sub: { gi: ["#ffffff", "#e8e4ee", "#b4aec4", "#76708a"], red: ["#7ec8ff", "#3a8ae0", "#2456a8", "#142e66"] }, mark: "#7ec8ff" },
    { id: "shadow", name: tr("흑도복", "Shadow Gi"), price: 500, desc: tr("검은 도복, 흰 띠와 머리띠", "Black gi, white belt and headband"), sub: { gi: ["#6a6480", "#3e3a50", "#28243a", "#16131f"], belt: ["#ffffff", "#e8e4ee", "#b4aec4", "#76708a"], red: ["#ffffff", "#e8e4ee", "#b4aec4", "#76708a"], slate: ["#4a4458", "#2e2a3a", "#1e1a28", "#110e18"] }, mark: "#ff4a4a" },
    { id: "dragon", name: tr("청룡", "Azure Dragon"), price: 900, desc: tr("청록 도복에 금빛 띠", "Teal gi with a golden belt"), sub: { gi: ["#9af0e0", "#3ec8b0", "#1e8a7a", "#0e5048"], belt: ["#fff6b4", "#ffd24a", "#d09a24", "#8a5a14"], red: ["#fff6b4", "#ffd24a", "#d09a24", "#8a5a14"], slate: ["#6a7ac0", "#3e4a8a", "#283060", "#161c3c"] }, mark: "#ffd24a" },
  ],
  archer: [
    { id: "base", name: tr("숲의 사냥꾼", "Forest Hunter"), price: 0, desc: tr("초록 두건의 명사수", "A green-hooded sharpshooter") },
    { id: "snow", name: tr("설원의 추적자", "Snow Tracker"), price: 0, desc: tr("하얀 두건, 은빛 머리칼", "White hood, silver hair"), sub: { forest: ["#ffffff", "#dfe6f0", "#a8b4c8", "#6a7490"], auburn: ["#ffffff", "#d8dcec", "#9aa2bc", "#5c6280"], leather: ["#a8c8e8", "#6a8ab8", "#46628a", "#2a3c5a"] }, eye: "#2a4a8a", mark: "#9ae6ff" },
    { id: "shade", name: tr("그림자 사수", "Shadow Marksman"), price: 500, desc: tr("검은 두건에 보랏빛 가죽", "Black hood, violet leather"), sub: { forest: ["#6a6480", "#3e3a50", "#28243a", "#16131f"], leather: ["#b48ad8", "#7a52a8", "#4e3274", "#2c1a44"], auburn: ["#5e586e", "#363242", "#221e2c", "#14111a"] }, eye: "#c08cff", mark: "#c08cff" },
    { id: "royal", name: tr("왕실 궁수", "Royal Archer"), price: 900, desc: tr("푸른 두건, 금빛 가죽 갑옷", "Blue hood, golden leather"), sub: { forest: ["#8ac4ff", "#4f86d6", "#33589e", "#1f3466"], leather: ["#fff6b4", "#ffd24a", "#d09a24", "#8a5a14"], auburn: ["#fff0a0", "#f0c850", "#b88a2a", "#6a4a14"] }, eye: "#1f3466", mark: "#ffd24a" },
  ],
  berserker: [
    { id: "base", name: tr("북방의 광전사", "Northern Berserker"), price: 0, desc: tr("늑대 모피와 뿔 투구", "Wolf fur and a horned helm") },
    { id: "ash", name: tr("잿빛 늑대", "Ash Wolf"), price: 0, desc: tr("검은 모피, 은빛 머리칼", "Black fur, silver hair"), sub: { fur: ["#8a8a96", "#5a5a66", "#3a3a44", "#202028"], red: ["#ffffff", "#d8dcec", "#9aa2bc", "#5c6280"] }, eye: "#9ae6ff", mark: "#9ae6ff" },
    { id: "lava", name: tr("용암 투사", "Lava Fighter"), price: 500, desc: tr("흑철 투구, 불타는 머리칼", "Black iron helm, burning hair"), sub: { iron: ["#6a4a4a", "#4a2c2c", "#2e1818", "#180c0c"], fur: ["#5e586e", "#363242", "#221e2c", "#14111a"], red: ["#fff6a0", "#ffb030", "#e05a10", "#8a2a08"], bone: ["#ffd0a0", "#e08a4a", "#a8501c", "#5a2a0c"] }, eye: "#ffd24a", mark: "#ff8a1a" },
    { id: "king", name: tr("황금 군주", "Golden Warlord"), price: 900, desc: tr("황금 투구에 흰 모피", "A golden helm and white fur"), sub: { iron: ["#fff6b4", "#ffd24a", "#d09a24", "#8a5a14"], fur: ["#ffffff", "#ece8f4", "#b8b0cc", "#78708e"], leather: ["#e06a6a", "#a83a3a", "#701e28", "#421018"] }, eye: "#ff5a3a", mark: "#ffd24a" },
  ],
};
const SKIN0 = { w: "steel", t: "base", o: { blade: "base", mage: "base", monk: "base", archer: "base", berserker: "base" } };
// what is worn (kept in META.skin once the save is read)
let WORN = structuredClone(SKIN0);
const skinOf = (list, id) => list.find((s) => s.id === id) || list[0];
let WSK = null, WGLOW = 0, WGK = 0, WSET = new Set(), OSUB = null, OSK = null;
// the look a hero wears: the weapon (a Map from steel to its colours), the clothes (a Map from a stuff to its swap)
function lookFor(id, w = WORN.w, o = WORN.o[id]) {
  const ws = skinOf(WSKINS, w), os = skinOf(OSKINS[id] || OSKINS.blade, o);
  const wmap = ws.c ? new Map(STEEL_KEYS.map((k, i) => [STEEL[k], hex(ws.c[i]) >>> 0])) : null;
  const sub = new Map();
  for (const [k, v] of Object.entries(os.sub || {})) sub.set(MAT[k], TONES(v));
  if (os.sub && os.sub.steel && !os.sub.plate) sub.set(MAT.plate, TONES(os.sub.steel));
  // the fighter's fist wraps take the blade's metal
  if (id === "monk" && ws.c) sub.set(MAT.wrap, TONES([ws.c[0], ws.c[1], ws.c[2], ws.c[3]]));
  const set = new Set(ws.c ? ws.c.slice(0, 4).map((c) => hex(c) >>> 0) : [STEEL.hi, STEEL.a, STEEL.b, STEEL.d]);
  return { ws, os, wmap, sub: sub.size ? sub : null, glow: ws.glow ? hex(ws.glow) >>> 0 : 0, gk: ws.gk || 0, set };
}
function costumeOf(id, L = lookFor(id)) {
  const K = COSTUME[id];
  if (!K) return null;
  const ink = hex(K.ink) >>> 0, eye = hex(L.os.eye || K.eye) >>> 0, mark = hex(L.os.mark || K.mark) >>> 0, wm = L.wmap, sub = L.sub;
  // a face at this size is three pixels: the white of the eye before the pupil, and a brow over it
  const white = K.white ? hex(K.white) >>> 0 : 0, brow = K.brow ? ((sub && sub.get(MAT[K.brow])) || MAT[K.brow])[3] : 0;
  return (r) => {
    const out = new Uint32Array(r.n);
    for (let k = 0; k < r.n; k++) {
      const t = r.tone[k], p = r.part[k], s = r.src[k];
      if (t === 5) { out[k] = ink; continue; }
      if (t === 7 || !p || p > 22) { const c0 = r.color[k]; out[k] = wm && p > 22 ? wm.get(c0) ?? c0 : c0; continue; }
      if (t === 6) { out[k] = mark; continue; }
      // (a head's pixel the plain head never had, a spike of hair or a hood's point, is the crown: hair or hood)
      const hd = p === P_.head || p === P_.face, c = s >= 0 ? s % 24 : 13, rr = s >= 0 ? (s / 24) | 0 : hd ? 0 : MIDR[p] ?? 10;
      // the eye: just behind the brow, on the side towards us
      if (hd && s >= 0) {
        if (rr === 4 && c === 14) { out[k] = eye; continue; }
        if (white && rr === 4 && c === 13) { out[k] = white; continue; }
        if (brow && rr === 3 && c === 14) { out[k] = brow; continue; }
      }
      let m = K.wear(p, c, rr);
      if (m && sub) m = sub.get(m) ?? m;
      out[k] = m ? m[t === 4 ? 3 : Math.min(3, t)] : r.color[k];
    }
    return out;
  };
}
let dressed = "";
function setDress(id) {
  dressed = id;
  DRESS.clear();
  for (const [k, v] of Object.entries(LOOKS[id])) DRESS.set(hex(DUMMY_PAL[k]) >>> 0, hex(v) >>> 0);
  const L = lookFor(id);
  WSK = L.ws; WGLOW = L.glow; WGK = L.gk; WSET = L.set; OSUB = L.sub; OSK = L.os;
  setSkin(costumeOf(id, L));
  setBuild(HERO_BUILD[id]);
}
const subMat = (m) => (OSUB && OSUB.get(m)) || m;
// the swing's colours for a move, if a look other than its own is worn
function trailOpts(c) {
  const T = skinOf(TSKINS, WORN.t);
  if (!T.p || !c.tag || !["slash", "pierce", "blunt"].includes(c.tag)) return {};
  return trailOf(T, c.fx);
}
function trailOf(T, mod) {
  const o = mod.meta?.options || {}, out = {};
  if (!T.p) return out;
  if (Array.isArray(o.palette)) out.palette = resample(T.p, o.palette.length);
  if (Array.isArray(o.sparks)) out.sparks = T.s.slice();
  return out;
}
// a ramp stretched or squeezed to n steps
function resample(a, n) {
  if (a.length === n) return a.slice();
  return Array.from({ length: n }, (_, i) => a[Math.round((i * (a.length - 1)) / (n - 1))]);
}
// a worn blade's glow, and on a held blade a glint that runs up it now and then
const glowPts = [];
function bladeLight(f, idle, Lk = null, T = heroT) {
  const G = Lk ? Lk.glow : WGLOW, GK = Lk ? Lk.gk : WGK, S = Lk ? Lk.set : WSET;
  if (!G && !idle) return;
  const C = f.color, L = f.light, w = f.w, n = C.length;
  glowPts.length = 0;
  let v0 = 1e9, v1 = -1e9;
  for (let i = w; i < n - w; i++) {
    const c = C[i];
    if (!c || !S.has(c >>> 0)) continue;
    glowPts.push(i);
    const v = (i % w) - ((i / w) | 0);
    if (v < v0) v0 = v;
    if (v > v1) v1 = v;
  }
  if (glowPts.length < 6) return;
  const add = (j, r, g, b) => {
    const l = L[j], lr = Math.min(255, (l & 255) + r), lg = Math.min(255, ((l >>> 8) & 255) + g), lb = Math.min(255, ((l >>> 16) & 255) + b);
    L[j] = (255 << 24) | (lb << 16) | (lg << 8) | lr;
  };
  if (G) {
    const k = GK * (0.78 + 0.22 * Math.sin(T * 5)), r = (G & 255) * k, g = ((G >>> 8) & 255) * k, b = ((G >>> 16) & 255) * k;
    for (const i of glowPts) for (const d of [-1, 1, -w, w, -2, 2, -2 * w, 2 * w]) {
      const j = i + d, q = d === 2 || d === -2 || d === 2 * w || d === -2 * w ? 0.45 : 1;
      if (j >= 0 && j < n && !C[j]) add(j, r * q, g * q, b * q);
    }
  }
  // the glint: once every few seconds a bright band runs from the hilt to the tip
  const u = (T % 3.4) / 0.42;
  if (idle && u < 1) {
    const at = v0 + (v1 - v0) * u;
    for (const i of glowPts) {
      const v = (i % w) - ((i / w) | 0), dv = Math.abs(v - at);
      if (dv < 2.5) add(i, 150 * (1 - dv / 2.5), 150 * (1 - dv / 2.5), 140 * (1 - dv / 2.5));
    }
  }
}
setDress("blade");
function dress(f) {
  const C = f.color;
  for (let i = 0; i < C.length; i++) { const c = C[i]; if (c) { const d = DRESS.get(c >>> 0); if (d !== undefined) C[i] = d; } }
}

// the backdrop: a ruined tower hall at night
function rgba(r, g, b) { return (255 << 24) | (b << 16) | (g << 8) | r; }
function mixRGB(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t].map(Math.round); }
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
// the backdrops: one painted picture for each stretch of the tower, the old ruins drawn here until they come
const BGART = {};
function bgThemeFor(f, boss) {
  // the demon tower burns the same halls red: themes 10 and up are the tower's own, recoloured
  if (R && R.demon) return 10 + bgThemeFor0(f, boss);
  return bgThemeFor0(f, boss);
}
function bgThemeFor0(f, boss) {
  if (boss) return 2;
  const tier = Math.floor(Math.max(0, f - 1) / 10);
  // the first ten floors: night, then dawn; past them, ice, the forge, the stars, and round again
  if (!tier) return (f - 1) % 10 >= 4 ? 1 : 0;
  return 3 + ((tier - 1) % 3);
}
// a painted backdrop burnt red for the demon tower: its light laid along a ramp of embers, a little of its own colour
// kept so stone and sky still read apart
const HELLBG = [[0, [5, 2, 3]], [0.16, [24, 6, 8]], [0.34, [58, 14, 14]], [0.52, [104, 30, 18]], [0.7, [168, 62, 24]], [0.86, [232, 126, 48]], [1, [255, 226, 150]]];
function hellBG(base) {
  const src = BGART[base];
  if (!src) return null;
  if (BGART[10 + base]) return BGART[10 + base];
  const out = new Uint32Array(src.length);
  for (let i = 0; i < src.length; i++) {
    const c = src[i], r = c & 255, g = (c >>> 8) & 255, b = (c >>> 16) & 255, L = (0.3 * r + 0.59 * g + 0.11 * b) / 255;
    let k = 1;
    while (k < HELLBG.length - 1 && HELLBG[k][0] < L) k++;
    const [l0, c0] = HELLBG[k - 1], [l1, c1] = HELLBG[k], t = Math.max(0, Math.min(1, (L - l0) / Math.max(1e-6, l1 - l0)));
    const m = [0, 1, 2].map((j) => c0[j] + (c1[j] - c0[j]) * t), o = [r, g, b];
    out[i] = rgba(...m.map((v, j) => Math.round(v * 0.82 + o[j] * 0.18)));
  }
  return (BGART[10 + base] = out);
}
function buildBG(theme = 0) {
  bgTheme = theme;
  const art = theme >= 10 ? hellBG(theme - 10) : BGART[theme];
  if (art) {
    const ox = (640 - W) >> 1;
    for (let y = 0; y < H; y++) BG.set(art.subarray(y * 640 + ox, y * 640 + ox + W), y * W);
    return;
  }
  const skies = [
    [[10, 12, 30], [34, 30, 70], [70, 44, 86]],
    [[8, 18, 26], [20, 44, 58], [46, 78, 80]],
    [[22, 8, 16], [60, 18, 34], [120, 46, 40]],
    [[8, 14, 30], [30, 52, 86], [96, 128, 160]],
    [[20, 6, 4], [70, 24, 10], [150, 60, 20]],
    [[12, 4, 30], [44, 14, 80], [110, 50, 150]],
  ][theme] || (theme >= 10 ? [[20, 4, 6], [74, 14, 10], [156, 52, 18]] : [[10, 12, 30], [34, 30, 70], [70, 44, 86]]);
  let s = 11 + theme * 7;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  for (let y = 0; y < H; y++)
    for (let x = 0; x < W; x++) {
      const t = y / FLOOR, d = BAYER[((y & 3) << 2) | (x & 3)] / 16;
      const st = Math.min(1, Math.floor(t * 7 + d) / 6);
      const c = st < 0.6 ? mixRGB(skies[0], skies[1], st / 0.6) : mixRGB(skies[1], skies[2], (st - 0.6) / 0.4);
      BG[y * W + x] = rgba(...c);
    }
  // stars
  for (let i = 0; i < W / 4; i++) { const x = Math.floor(r() * W), y = Math.floor(r() * 110); BG[y * W + x] = rgba(200, 200, 255); }
  // the moon
  const mx = W - 84, my = 46;
  for (let y = -14; y <= 14; y++) for (let x = -14; x <= 14; x++) {
    const d = Math.hypot(x, y);
    if (d < 11) BG[(my + y) * W + mx + x] = d < 9.5 && x + y < 4 ? rgba(255, 244, 220) : rgba(230, 210, 190);
  }
  // far ruins: broken pillars and arches, two depths
  const sil = (base, col, n, hmin, hmax, wmin, wmax) => {
    for (let i = 0; i < n; i++) {
      const x0 = Math.floor(r() * W), w = wmin + Math.floor(r() * (wmax - wmin)), h = hmin + Math.floor(r() * (hmax - hmin));
      for (let y = base - h; y < base; y++) {
        const jag = y < base - h + 4 ? Math.floor(r() * 3) : 0;
        for (let x = x0 + jag; x < x0 + w - jag; x++) if (x >= 0 && x < W) BG[y * W + x] = col;
      }
      if (r() < 0.4) for (let x = x0 + w; x < Math.min(W, x0 + w + 26); x++) for (let y = base - h + 4; y < base - h + 9; y++) BG[y * W + x] = col;
    }
  };
  sil(FLOOR - 10, rgba(...mixRGB(skies[1], [8, 6, 16], 0.55)), Math.round(W / 42), 40, 100, 8, 18);
  sil(FLOOR, rgba(...mixRGB(skies[0], [4, 3, 8], 0.7)), Math.round(W / 55), 30, 80, 12, 26);
  // the floor: worn flagstones with a lit edge
  for (let y = FLOOR; y < H; y++)
    for (let x = 0; x < W; x++) {
      const gy = y - FLOOR, row = Math.floor(gy / 6), off = row % 2 ? 9 : 0;
      const mortar = gy % 6 === 5 || (x + off) % 18 === 0;
      let c = gy === 0 ? [96, 84, 120] : mortar ? [16, 13, 24] : gy < 3 ? [52, 45, 70] : [36, 31, 50];
      if (!mortar && BAYER[((y & 3) << 2) | (x & 3)] > 13) c = c.map((v) => v + 6);
      BG[y * W + x] = rgba(...c);
    }
}

// ---------- blitting a small frame into the stage ----------

function put(DC, i, c) {
  const a = c >>> 24;
  if (a === 255 || !DC[i]) { DC[i] = c; return; }
  const d = DC[i], k = a / 255;
  const ch = (n) => Math.round(((c >>> n) & 255) * k + ((d >>> n) & 255) * (1 - k));
  DC[i] = (Math.max(a, d >>> 24) << 24) | (ch(16) << 16) | (ch(8) << 8) | ch(0);
}
function addL(DL, i, l) {
  const d = DL[i];
  DL[i] = (255 << 24) | (Math.min(255, ((d >>> 16) & 255) + ((l >>> 16) & 255)) << 16) | (Math.min(255, ((d >>> 8) & 255) + ((l >>> 8) & 255)) << 8) | Math.min(255, (d & 255) + (l & 255));
}
function tintc(c, t, k) {
  const ch = (n) => Math.round(((c >>> n) & 255) * (1 - k) + ((t >>> n) & 255) * k);
  return (c & 0xff000000) | (ch(16) << 16) | (ch(8) << 8) | ch(0);
}
function blit(src, dst, dx, dy, s = 1, tint = 0, tk = 0, alpha = 1) {
  const sw = src.w, sh = src.h, SC = src.color, SL = src.light, DC = dst.color, DL = dst.light;
  for (let y = 0; y < sh * s; y++) {
    const py = dy + y;
    if (py < 0 || py >= H) continue;
    const row = ((y / s) | 0) * sw;
    for (let x = 0; x < sw * s; x++) {
      const px = dx + x;
      if (px < 0 || px >= W) continue;
      const si = row + ((x / s) | 0), di = py * W + px;
      let c = SC[si];
      if (c) {
        if (tk) c = tintc(c, tint, tk);
        if (alpha < 1) c = (Math.round((c >>> 24) * alpha) << 24) | (c & 0xffffff);
        put(DC, di, c);
      }
      const l = SL[si];
      if (l & 0xffffff) addL(DL, di, alpha < 1 ? scaleL(l, alpha) : l);
    }
  }
}
const scaleL = (l, k) => (255 << 24) | (Math.round(((l >>> 16) & 255) * k) << 16) | (Math.round(((l >>> 8) & 255) * k) << 8) | Math.round((l & 255) * k);
function merge(src, dst) {
  const SC = src.color, SL = src.light, DC = dst.color, DL = dst.light;
  for (let i = 0; i < SC.length; i++) {
    if (SC[i]) put(DC, i, SC[i]);
    if (SL[i] & 0xffffff) addL(DL, i, SL[i]);
  }
}

// ---------- cards ----------

const CARDS = {
  strike: { name: tr("참격", "Slash"), cost: 1, fx: swordSlash, d: 6, up: { d: 9 }, rar: 0 },
  defend: { name: tr("철벽 방어", "Iron Guard"), cost: 0, fx: blockFx, block: 5, up: { block: 8 }, rar: 0 },
  double: { name: tr("이연참", "Twin Slash"), cost: 1, fx: doubleSlash, d: 4, up: { d: 6 }, rar: 0 },
  thrust: { name: tr("관통 찌르기", "Piercing Thrust"), cost: 1, fx: thrustFx, d: 8, vuln: 1, up: { d: 11, vuln: 2 }, rar: 1 },
  uppercut: { name: tr("승천격", "Rising Smash"), cost: 1, fx: uppercutFx, d: 9, weak: 1, up: { d: 12, weak: 2 }, rar: 1 },
  whip: { name: tr("가시 채찍", "Thorn Whip"), cost: 0, fx: whipFx, d: 4, up: { d: 6 }, rar: 1 },
  claw: { name: tr("야수의 발톱", "Beast Claw"), cost: 1, fx: clawFx, d: 3, up: { d: 4 }, rar: 1 },
  dash: { name: tr("질풍 돌격", "Gale Rush"), cost: 1, fx: dashFx, d: 10, up: { d: 14 }, rar: 1 },
  arrow: { name: tr("섬광 화살", "Flash Arrow"), cost: 1, fx: arrowFx, d: 7, draw: 1, up: { d: 10 }, rar: 1 },
  spin: { name: tr("회오리 베기", "Cyclone Slash"), cost: 1, fx: spinFx, d: 6, aoe: true, up: { d: 9 }, rar: 1 },
  sweep: { name: tr("질풍 창격", "Gale Spear"), cost: 1, fx: sweepFx, d: 5, aoe: true, weak: 1, up: { d: 7 }, rar: 1 },
  missiles: { name: tr("비전 탄막", "Arcane Barrage"), cost: 1, fx: missilesFx, d: 2, random: true, up: { d: 3 }, rar: 1 },
  shield: { name: tr("불굴의 방패", "Aegis"), cost: 0, fx: blockFx, block: 12, up: { block: 16 }, rar: 1 },
  haste: { name: tr("신속", "Haste"), cost: 0, fx: hasteFx, draw: 2, up: { draw: 3 }, rar: 1 },
  flurry: { name: tr("단검 난무", "Dagger Flurry"), cost: 2, fx: flurryFx, d: 2, up: { d: 3 }, rar: 2 },
  cleave: { name: tr("천붕참", "Skyfall Cleave"), cost: 2, fx: cleaveFx, d: 15, up: { d: 20 }, rar: 1 },
  hammer: { name: tr("철퇴 분쇄", "Crushing Mace"), cost: 2, fx: hammerFx, d: 18, vuln: 1, up: { d: 24 }, rar: 2 },
  scythe: { name: tr("영혼 수확", "Soul Reap"), cost: 2, fx: scytheFx, d: 12, heal: 4, up: { d: 16, heal: 6 }, rar: 2 },
  combo: { name: tr("검무 난격", "Blade Dance"), cost: 2, fx: comboFx, d: 4, up: { d: 6 }, rar: 2 },
  chain: { name: tr("연쇄 번개", "Arc Lightning"), cost: 2, fx: chainFx, d: 8, chain: true, up: { d: 11 }, rar: 2 },
  clap: { name: tr("뇌성 충격", "Thunder Shock"), cost: 1, fx: clapFx, d: 4, aoe: true, weak: 1, up: { d: 6 }, rar: 2 },
  nova: { name: tr("빙결 폭발", "Frost Nova"), cost: 2, fx: novaFx, d: 6, aoe: true, weak: 2, up: { d: 9 }, rar: 2 },
  ring: { name: tr("업화 고리", "Hellfire Ring"), cost: 2, fx: ringFx, d: 4, aoe: true, poison: 3, up: { d: 6, poison: 4 }, rar: 2 },
  drain: { name: tr("생명 흡수", "Life Drain"), cost: 1, fx: drainFx, d: 4, heal: 4, up: { d: 6, heal: 6 }, rar: 2 },
  lance: { name: tr("빙창", "Ice Lance"), cost: 2, fx: lanceFx, d: 7, weak: 1, up: { d: 10 }, rar: 2 },
  fireball: { name: tr("화염구", "Fireball"), cost: 2, fx: fireballFx, d: 8, poison: 2, up: { d: 11, poison: 3 }, rar: 2 },
  smite: { name: tr("심판의 낙뢰", "Judgment Bolt"), cost: 2, fx: smiteFx, d: 7, vuln: 2, up: { d: 10 }, rar: 2 },
  stomp: { name: tr("대지 강타", "Earth Stomp"), cost: 2, fx: stompFx, d: 5, aoe: true, up: { d: 7 }, rar: 2 },
  pound: { name: tr("방패 낙하", "Shield Slam"), cost: 2, fx: poundFx, d: 3, aoe: true, block: 6, up: { d: 4, block: 9 }, rar: 2 },
  heal: { name: tr("치유의 빛", "Healing Light"), cost: 1, fx: healFx, heal: 8, exhaust: true, up: { heal: 12 }, rar: 2 },
  rage: { name: tr("광전사의 분노", "Berserk"), cost: 1, fx: rageFx, str: 2, exhaust: true, up: { str: 3 }, rar: 2 },
  charge: { name: tr("투기 해방", "Battle Spirit"), cost: 0, fx: chargeFx, energy: 2, exhaust: true, up: { energy: 3 }, rar: 3 },
  call: { name: tr("뇌신 강림", "Thunder God"), cost: 3, fx: callFx, d: 6, up: { d: 8 }, rar: 3 },
  meteor: { name: tr("메테오", "Meteor"), cost: 3, fx: meteorFx, d: 9, aoe: true, up: { d: 12 }, rar: 3 },
  finisher: { name: tr("결정타", "Finisher"), cost: 2, fx: hammerFx, d: 6, comboK: 3, up: { d: 9, comboK: 4 }, rar: 2 },
  flow: { name: tr("연격 태세", "Flow Stance"), cost: 0, fx: hasteFx, comboAdd: 2, draw: 1, up: { draw: 2 }, rar: 1 },
  storm: { name: tr("칼날 폭풍", "Blade Storm"), cost: 1, fx: spinFx, d: 3, aoe: true, comboK: 2, up: { d: 5 }, rar: 2 },
  shout: { name: tr("전투 함성", "Battle Cry"), cost: 1, fx: rageFx, comboAdd: 3, block: 4, up: { block: 7 }, rar: 1 },
  // unlocked by achievements
  burst: { name: tr("연격 폭발", "Chain Burst"), cost: 1, fx: dashFx, d: 2, comboK: 5, up: { d: 5, comboK: 6 }, rar: 3, lock: "combo8" },
  icicle: { name: tr("고드름 낙하", "Icicle Drop"), cost: 2, fx: spellFx, foe: icicleF, foeT: 0.9, d: 14, weak: 2, up: { d: 19 }, rar: 2, lock: "hit40" },
  plague: { name: tr("역병 안개", "Plague Fog"), cost: 1, fx: spellFx, foe: cloudF, foeT: 0.45, foeLife: 1.6, d: 1, aoe: true, poison: 5, up: { poison: 7 }, rar: 2, lock: "poison5" },
  starfall: { name: tr("유성우", "Starfall"), cost: 3, fx: spellFx, foe: starfallF, foeT: 0.7, foeAoe: true, d: 13, aoe: true, up: { d: 18 }, rar: 3, lock: "boss" },
  bulwark: { name: tr("신성 방벽", "Holy Bulwark"), cost: 0, fx: divineFx, block: 13, heal: 3, up: { block: 18, heal: 5 }, rar: 2, lock: "clutch" },
  beam: { name: tr("비전 광선", "Arcane Beam"), cost: 1, fx: beamFx, d: 5, vuln: 1, up: { d: 7, vuln: 2 }, rar: 2, lock: "daily" },
  hands: { name: tr("망자의 손", "Hands of the Dead"), cost: 1, fx: spellFx, foe: handsF, foeT: 0.75, d: 7, vuln: 2, weak: 1, up: { d: 10 }, rar: 2, lock: "deck25" },
  // a few more spells, and the legendary cards: those only turn up high in the tower
  bolt: { name: tr("뇌격", "Thunderbolt"), cost: 1, fx: spellFx, foe: boltF, foeT: 0.72, d: 10, draw: 1, up: { d: 14 }, rar: 2 },
  tendril: { name: tr("그림자 촉수", "Shadow Tendrils"), cost: 1, fx: spellFx, foe: tendrilF, foeT: 0.55, d: 7, weak: 2, heal: 3, up: { d: 10, heal: 4 }, rar: 2 },
  earthspike: { name: tr("대지 가시", "Earthspike"), cost: 2, fx: spellFx, foe: spikeF, foeT: 0.4, foeAoe: true, d: 7, aoe: true, vuln: 1, up: { d: 10 }, rar: 2 },
  pillar: { name: tr("성광 기둥", "Pillar of Light"), cost: 2, fx: spellFx, foe: pillarF, foeT: 0.62, d: 17, vuln: 2, up: { d: 23 }, rar: 3 },
  firestorm: { name: tr("화염 회오리", "Fire Tornado"), cost: 2, fx: spellFx, foe: tornadoF, foeT: 0.6, foeLife: 1.3, d: 6, aoe: true, poison: 3, up: { d: 8, poison: 4 }, rar: 3 },
  singularity: { name: tr("암흑 특이점", "Singularity"), cost: 3, fx: spellFx, foe: holeF, foeT: 0.9, foeLife: 1.5, foeAoe: true, d: 15, aoe: true, vuln: 2, weak: 2, up: { d: 20 }, rar: 4 },
  timestop: { name: tr("시간 정지", "Time Stop"), cost: 2, fx: spellFx, foe: clockF, foeT: 0.35, foeAoe: true, aoe: true, stop: 4, draw: 2, exhaust: true, up: { stop: 5, draw: 3 }, rar: 4 },
  worldsplit: { name: tr("천지개벽", "World Splitter"), cost: 3, fx: cleaveFx, d: 30, vuln: 2, up: { d: 40 }, rar: 4 },
  // found only in the Demon Tower: hellfire and dark pacts
  hellblade: { name: tr("지옥검", "Hellblade"), cost: 1, fx: swordSlash, d: 9, poison: 3, up: { d: 12, poison: 4 }, rar: 2, demon: true },
  hellpillar: { name: tr("지옥불 기둥", "Hellfire Pillar"), cost: 2, fx: spellFx, foe: flamePillarF, foeT: 0.66, foeLife: 2.2, d: 16, poison: 4, up: { d: 22, poison: 5 }, rar: 3, demon: true },
  shadowflame: { name: tr("그림자 불꽃", "Shadowflame"), cost: 1, fx: spellFx, foe: shadowFlamesF, foeT: 0.4, foeLife: 1.5, d: 4, aoe: true, weak: 2, poison: 2, up: { d: 6, poison: 3 }, rar: 2, demon: true },
  soulrend: { name: tr("영혼 착취", "Soul Rend"), cost: 2, fx: spellFx, foe: skullsF, foeT: 0.55, foeLife: 1.4, d: 12, heal: 6, up: { d: 16, heal: 8 }, rar: 3, demon: true },
  pact: { name: tr("악마의 계약", "Demon Pact"), cost: 0, fx: rageFx, hpCost: 6, str: 3, energy: 2, exhaust: true, up: { hpCost: 4, str: 4 }, rar: 3, demon: true },
  demonhide: { name: tr("악마의 껍질", "Demon Hide"), cost: 0, fx: blockFx, block: 8, str: 1, up: { block: 11 }, rar: 3, demon: true },
  doom: { name: tr("멸망의 낙인", "Mark of Doom"), cost: 3, fx: spellFx, foe: darkExpF, foeT: 0.52, foeLife: 2.0, foeAoe: true, d: 14, aoe: true, vuln: 3, weak: 2, up: { d: 19 }, rar: 4, demon: true },
  // a curse: it clogs the hand
  wound: { name: tr("상처", "Wound"), cost: 0, unplay: true, rar: -1 },
};
const RAR = tr(["기본", "일반", "고급", "희귀", "전설"], ["Starter", "Common", "Uncommon", "Rare", "Legendary"]);
// what a card is, as its face says it
const KIND = { atk: tr("공격", "Attack"), pow: tr("능력", "Power"), skl: tr("기술", "Skill"), curse: tr("저주", "Curse") };

// every card has a style; some orders of styles, played in one turn, chain into a combo
const TAG = tr({ slash: "베기", pierce: "찌르기", blunt: "타격", magic: "마법", guard: "방어", focus: "집중" }, { slash: "Slash", pierce: "Pierce", blunt: "Blunt", magic: "Magic", guard: "Guard", focus: "Focus" });
const TAGOF = {
  slash: ["strike", "double", "spin", "storm", "cleave", "combo", "flurry", "claw", "scythe", "dash", "whip", "worldsplit", "hellblade"],
  pierce: ["thrust", "arrow", "lance", "sweep", "beam"],
  blunt: ["hammer", "uppercut", "stomp", "pound", "finisher", "burst", "earthspike"],
  magic: ["missiles", "chain", "clap", "nova", "ring", "fireball", "smite", "call", "meteor", "icicle", "plague", "starfall", "hands", "drain", "bolt", "tendril", "pillar", "firestorm", "singularity", "hellpillar", "shadowflame", "soulrend", "doom"],
  guard: ["defend", "shield", "bulwark", "demonhide"],
  focus: ["haste", "flow", "rage", "charge", "shout", "heal", "timestop", "pact"],
};
const ATK = ["slash", "pierce", "blunt", "magic"];
// cards fall in four kinds by what they do: weapon attacks, magic, guard and support (curses on their own)
const CGROUPS = [
  { k: "atk", name: tr("공격", "Attack"), sub: tr("베기 · 찌르기 · 타격", "Slash · Pierce · Blunt"), has: (c) => c.tag === "slash" || c.tag === "pierce" || c.tag === "blunt" },
  { k: "mag", name: tr("마법", "Magic"), sub: tr("주문으로 공격", "Spell attacks"), has: (c) => c.tag === "magic" },
  { k: "def", name: tr("방어", "Defense"), sub: tr("방어도 · 패링", "Block · Parry"), has: (c) => c.tag === "guard" },
  { k: "sup", name: tr("보조", "Support"), sub: tr("강화 · 회복 · 특수", "Boosts · Healing · Tricks"), has: (c) => c.tag === "focus" },
  { k: "cur", name: tr("저주", "Curse"), sub: "", has: () => true },
];
const cgOf = (c) => CGROUPS.find((g) => g.has(c)).k;
const CG_ORDER = Object.fromEntries(CGROUPS.map((g, i) => [g.k, i]));
const cgIcon = (k) => (k === "def" || k === "cur" || k === "all" ? `<i class="cgi bd" style="--bd:url(${UI.badges[k === "def" ? "shield" : k === "cur" ? "skull" : "card"]})"></i>` : `<i class="cgi itm" style="--ix:${{ atk: 0, mag: 3, sup: 4 }[k]}"></i>`);
const COMBOS = [
  { id: "tri", name: tr("삼연참", "Triple Cut"), seq: ["slash", "slash", "slash"], desc: tr("적 하나에게 피해 12, 반드시 치명타", "Deal 12 to one enemy, always a crit") },
  { id: "storm", name: tr("폭풍 연타", "Storm Barrage"), seq: ["slash", "pierce", "blunt"], desc: tr("무작위 적에게 피해 6, 세 번", "Deal 6 to a random enemy, 3 times") },
  { id: "elem", name: tr("원소 폭주", "Elemental Surge"), seq: ["magic", "magic", "magic"], desc: tr("모든 적에게 피해 8, 독 3", "Deal 8 and 3 poison to all enemies") },
  { id: "bash", name: tr("방패 강타", "Shield Bash"), seq: ["guard", "blunt"], desc: tr("모든 적에게 내 방어도만큼 피해", "Deal your block as damage to all enemies") },
  { id: "quake", name: tr("대지 분쇄", "Earthshatter"), seq: ["blunt", "blunt"], desc: tr("모든 적에게 피해 9", "Deal 9 to all enemies") },
  { id: "pierce", name: tr("꿰뚫는 연계", "Piercing Link"), seq: ["pierce", "slash"], desc: tr("모든 적에게 취약 2", "2 Vulnerable to all enemies") },
  { id: "spell", name: tr("마검", "Spellblade"), seq: ["slash", "magic"], desc: tr("카드 2장 뽑기", "Draw 2 cards") },
  { id: "fort", name: tr("철옹성", "Fortress"), seq: ["guard", "guard"], desc: tr("방어도 +8", "+8 Block") },
  { id: "surge", name: tr("기합", "Second Wind"), seq: ["focus", "atk"], desc: tr("에너지 +1", "+1 Energy") },
];
const tagMatch = (want, t) => want === t || (want === "atk" && ATK.includes(t));
// the combo that playing a card with tag t would complete now, if any (longest first)
function comboFor(seq, t) {
  if (!t) return null;
  const s = [...seq, t];
  let best = null;
  for (const C of COMBOS) {
    const n = C.seq.length;
    if (s.length < n) continue;
    if (C.seq.every((w, i) => tagMatch(w, s[s.length - n + i])) && (!best || n > best.seq.length)) best = C;
  }
  return best;
}

// how many times each move lands on its target (from its act data)
for (const [id, c] of Object.entries(CARDS)) {
  c.id = id;
  const hits = (c.fx?.act?.hits ?? []).filter((h) => h.target !== false);
  c.n = c.random ? hits.length : c.chain ? 1 : Math.max(1, hits.length);
  if (c.foe) c.n = 1;
  if (!c.d) c.n = 0;
  c.kind = c.unplay ? "curse" : c.d ? "atk" : c.str ? "pow" : "skl";
  c.tag = Object.keys(TAGOF).find((k) => TAGOF[k].includes(id)) || null;
  c.needsTarget = !!c.d && !c.aoe && !c.random && !c.chain;
}
function stat(inst) {
  const c = CARDS[inst.id];
  return inst.up ? { ...c, ...c.up, name: c.name + "+" } : c;
}
// flat damage a card gains from skills and the style relics
const flatBonus = (c) => 2 * sk("blade") + (c.tag === "slash" && has("edge") ? 3 : 0) + (c.tag === "pierce" && has("mark") ? 1 : 0) + (c.tag === "magic" && has("tome") ? 2 : 0);
function cardText(inst, live = false) {
  const c = stat(inst), out = [];
  if (c.d) {
    let d = c.d;
    if (live && B) { d = Math.max(0, d + B.hero.str + Math.min(B.combo || 0, RT.comboCap) * (comboPer() + (c.comboK || 0)) + flatBonus(c)); if (B.hero.weak) d = Math.floor(d * 0.75); if (B.feverT > 0) d = Math.floor(d * 1.5); }
    const dd = live && B && d !== c.d ? `<b class="${d > c.d ? "up" : "dn"}">${d}</b>` : `<b>${d}</b>`;
    const n = c.n > 1 ? `×${c.n}` : "";
    if (EN) out.push(`Deal ${dd}${n}${c.aoe ? " to all" : c.random ? " at random" : c.chain ? " to up to 3" : ""}`);
    else out.push(`${c.aoe ? "모든 적에게 " : c.random ? "무작위 적에게 " : c.chain ? "적 최대 3명에게 " : ""}피해 ${dd}${n}`);
  }
  if (c.comboK) out.push(tr(`연격당 +${c.comboK}\u00a0· 연격 소모`, `+${c.comboK} per chain\u00a0· uses chain`));
  if (c.comboAdd) out.push(tr(`연격 +${c.comboAdd}`, `Chain +${c.comboAdd}`));
  if (c.block) out.push(`${tr("방어도", "Block")} <b>${c.block + (live ? 3 * sk("iron") : 0)}</b>`);
  if (c.vuln) out.push(`${tr("취약", "Vulnerable")} ${c.vuln}`);
  if (c.weak) out.push(`${tr("약화", "Weak")} ${c.weak}`);
  if (c.poison) out.push(`${tr("독", "Poison")} ${c.poison}`);
  if (c.heal) out.push(tr(`체력 <b>${c.heal}</b> 회복`, `Heal <b>${c.heal}</b>`));
  if (c.draw) out.push(tr(`카드 ${c.draw}장 뽑기`, `Draw ${c.draw}`));
  if (c.hpCost) out.push(tr(`체력 <b>${c.hpCost}</b> 지불`, `Pay <b>${c.hpCost}</b> HP`));
  if (c.str) out.push(`${tr("힘", "Strength")} +${c.str}`);
  if (c.energy) out.push(`${tr("에너지", "Energy")} +${c.energy}`);
  if (c.stop) out.push(tr(`모든 적 <b>${c.stop}</b>초 정지`, `Freeze all enemies <b>${c.stop}</b>s`));
  if (c.exhaust) out.push(`<i>${tr("소멸", "Exhaust")}</i>`);
  if (c.unplay) out.push(`<i>${tr("사용할 수 없음", "Unplayable")}</i>`);
  return out.join("\u00a0· "); // the dot stays with the word before it when the line wraps
}

// card art: one frame of the move at its first hit, straw target and all (shown until the painted pictures arrive)
const ART = {};
// the painted pictures: made with an image model, pixelized to the game's scale (tools/art.py)
const PAINT = {};
const artOf = (id) => PAINT[id] || ART[id];
let artV = 0;
function bakeFoeArt(id) {
  const c = CARDS[id], mod = c.foe, [w, h] = mod.meta.size, [ox, oy] = mod.meta.origin;
  const fx = createFx(mod, { x: ox, y: oy, seed: 3 });
  for (let t = 0; t < c.foeT + 0.15; t += 1 / 30) fx.update(1 / 30);
  const f = createFrame(w, h);
  fx.draw(f);
  const out = new Uint8ClampedArray(w * h * 4);
  composite(f, out, hex("#141127") >>> 0);
  const AW = 132, AH = 84, c2 = document.createElement("canvas");
  c2.width = AW; c2.height = AH;
  const id2 = new ImageData(AW, AH), k = Math.min(1, w / AW * 0.9, h / AH * 0.9), x0 = ox - (AW * k) / 2, y0 = oy + 8 - AH * k;
  for (let y = 0; y < AH; y++) for (let x = 0; x < AW; x++) {
    const sx = Math.round(x0 + x * k), sy = Math.round(y0 + y * k), j = (y * AW + x) * 4;
    if (sx >= 0 && sy >= 0 && sx < w && sy < h) { const i = (sy * w + sx) * 4; id2.data[j] = out[i]; id2.data[j + 1] = out[i + 1]; id2.data[j + 2] = out[i + 2]; }
    else { id2.data[j] = 20; id2.data[j + 1] = 17; id2.data[j + 2] = 39; }
    id2.data[j + 3] = 255;
  }
  c2.getContext("2d").putImageData(id2, 0, 0);
  ART[id] = c2.toDataURL();
}
function bakeArt(id) {
  if (CARDS[id].foe) return bakeFoeArt(id);
  if (!CARDS[id].fx) return;
  const c = CARDS[id], mod = c.fx, bx = actBounds(mod), w = Math.ceil(bx.x1 - bx.x0), h = Math.ceil(bx.y1 - bx.y0);
  const f = createFrame(w, h, Math.floor(bx.x0), Math.floor(bx.y0));
  const act = createAct(mod, { x: 0, y: 0, seed: 3 });
  const hit = (mod.act?.hits ?? []).find((q) => q.target !== false) ?? mod.act?.hits?.[0];
  const span = actSpan(mod), tEnd = hit ? hit.t + 0.08 : Math.min(mod.meta.loop ? 0.6 : (span.to - span.from) * 0.45 + span.from, 1.4);
  let guard = 0;
  while (act.t < tEnd && guard++ < 600) act.update(1 / 30);
  act.draw(f);
  dress(f);
  const out = new Uint8ClampedArray(w * h * 4);
  composite(f, out, hex("#141127") >>> 0);
  const tg = mod.act?.target?.x ?? mod.act?.targets?.[0]?.x ?? 0;
  const AW = 132, AH = 84, cx = Math.min(tg * 0.5, 70), cy = -30;
  const c2 = document.createElement("canvas");
  c2.width = AW; c2.height = AH;
  const id2 = new ImageData(AW, AH);
  for (let y = 0; y < AH; y++) for (let x = 0; x < AW; x++) {
    const sx = Math.round(cx - AW / 2 + x - f.ox), sy = Math.round(cy - AH / 2 + y - f.oy), j = (y * AW + x) * 4;
    if (sx >= 0 && sy >= 0 && sx < w && sy < h) { const i = (sy * w + sx) * 4; id2.data[j] = out[i]; id2.data[j + 1] = out[i + 1]; id2.data[j + 2] = out[i + 2]; id2.data[j + 3] = 255; }
    else { id2.data[j] = 20; id2.data[j + 1] = 17; id2.data[j + 2] = 39; id2.data[j + 3] = 255; }
  }
  c2.getContext("2d").putImageData(id2, 0, 0);
  ART[id] = c2.toDataURL();
}

// ---------- relics ----------

const RAMP = {
  red: ["#2a0610", "#5c0c1e", "#9a1830", "#d8304a", "#ff6a7a", "#ffb0b8", "#fff0f2"],
  blue: ["#06122a", "#0c2a5c", "#1c4f9a", "#3a86d8", "#6ac0ff", "#b8e6ff", "#f0faff"],
  gold: ["#2a1a04", "#5c3a08", "#9a6a10", "#d8a020", "#ffd24a", "#ffeaa0", "#fffbe8"],
  purple: ["#1a062a", "#3a0c5c", "#64209a", "#9a46d8", "#c27bff", "#e2b8ff", "#faf0ff"],
  green: ["#062a10", "#0c5c22", "#1c9a3a", "#3ad858", "#7bff8a", "#c0ffc8", "#f0fff2"],
  ice: ["#0a1a2a", "#16405c", "#2a7a9a", "#4ab8d8", "#8ae6ff", "#c8f6ff", "#ffffff"],
  dark: ["#12040a", "#2e0814", "#561024", "#8a1c38", "#c23a58", "#ff7a90", "#ffe0e6"],
  orange: ["#2a0e02", "#5c2006", "#9a3c0c", "#e06a1a", "#ff9a3a", "#ffd08a", "#fff4e0"],
  teal: ["#04201e", "#0a4440", "#147a70", "#22b8a8", "#4ae6d4", "#a8fff2", "#f0fffc"],
};
const RELICS = {
  ember: { name: tr("불꽃 심장", "Ember Heart"), desc: tr("전투에서 이기면 체력 6 회복", "Heal 6 after you win a battle"), icon: [heartI, "orange"], start: true },
  ruby: { name: tr("붉은 루비", "Red Ruby"), desc: tr("전투 시작 시 힘 +1", "Start each battle with +1 Strength"), icon: [gemI, "red"] },
  quartz: { name: tr("푸른 수정", "Blue Quartz"), desc: tr("전투 시작 시 방어도 10 (7초 유지)", "Start each battle with 10 Block (lasts 7s)"), icon: [crystalI, "blue"] },
  star: { name: tr("별의 조각", "Star Shard"), desc: tr("4번째 공격마다 반드시 치명타", "Every 4th attack is a sure crit"), icon: [starI, "gold"] },
  lens: { name: tr("매의 눈", "Hawk Eye"), desc: tr("치명타 확률 +15%", "+15% crit chance"), icon: [crystalI, "gold"] },
  amulet: { name: tr("연격 부적", "Chain Charm"), desc: tr("연격 보너스가 2배", "Chain bonus doubled"), icon: [gemI, "purple"] },
  fang: { name: tr("흡혈 송곳니", "Vampire Fang"), desc: tr("적을 쓰러뜨릴 때마다 체력 3 회복", "Heal 3 for every enemy you slay"), icon: [gemI, "dark"] },
  purse: { name: tr("금화 주머니", "Coin Purse"), desc: tr("전투에서 얻는 골드 +50%", "+50% gold from battles"), icon: [coinI, null] },
  orb: { name: tr("마나 물약", "Mana Flask"), desc: tr("에너지가 가득 찬 채로 전투 시작", "Start each battle with full energy"), icon: [potionI, "blue"] },
  venom: { name: tr("독사의 병", "Viper Vial"), desc: tr("독을 걸 때마다 +2", "+2 to every poison you apply"), icon: [potionI, "green"] },
  thorns: { name: tr("가시 갑옷", "Thorn Mail"), desc: tr("공격받을 때마다 공격한 적에게 3 피해", "Deal 3 to every enemy that hits you"), icon: [crystalI, "green"] },
  frost: { name: tr("서리 결정", "Frost Crystal"), desc: tr("전투 시작 시 모든 적에게 약화 2", "Start each battle with 2 Weak on all enemies"), icon: [crystalI, "ice"] },
  key: { name: tr("황금 열쇠", "Golden Key"), desc: tr("상점 가격 25% 할인", "25% off in shops"), icon: [keyI, null], lock: "gold300" },
  boots: { name: tr("바람의 별", "Wind Star"), desc: tr("카드가 40% 더 빨리 들어옴", "Cards come in 40% faster"), icon: [starI, "teal"], rare: true },
  phoenix: { name: tr("불사조 깃털", "Phoenix Feather"), desc: tr("쓰러지면 한 번, 체력 절반으로 되살아남", "Once, rise again at half HP when you fall"), icon: [heartI, "gold"], rare: true, lock: "relic6" },
  belt: { name: tr("물약 벨트", "Potion Belt"), desc: tr("물약 칸 +1, 전투 후 물약이 더 자주 나옴", "+1 potion slot, and potions drop more often"), icon: [potionI, "red"], lock: "potion10" },
  grimoire: { name: tr("독의 마도서", "Venom Grimoire"), desc: tr("전투 시작 시 모든 적에게 독 3", "Start each battle with 3 poison on all enemies"), icon: [gemI, "green"], start: true },
  beads: { name: tr("기의 염주", "Ki Beads"), desc: tr("연격이 1 아래로 떨어지지 않고 1.5초 더 이어짐", "Chain never drops below 1 and lasts 1.5s longer"), icon: [gemI, "gold"], start: true },
  quiver: { name: tr("명궁의 화살통", "Marksman's Quiver"), desc: tr("치명타 확률 +10%, 치명타 피해 2배", "+10% crit chance, and crits deal double damage"), start: true },
  bloodlust: { name: tr("광기의 피", "Mad Blood"), desc: tr("잃은 체력만큼 주는 피해 증가 (최대 +40%)", "Deal more damage the more health you have lost (up to +40%)"), start: true },
  lantern: { name: tr("영혼 등불", "Soul Lantern"), desc: tr("6초마다 방어도 4", "Gain 4 Block every 6s"), icon: [potionI, "purple"] },
  glove: { name: tr("도박사의 장갑", "Gambler's Glove"), desc: tr("카드 교체 대기시간 절반", "Card swap cooldown halved"), icon: [keyI, "teal"] },
  hourglass: { name: tr("모래시계", "Hourglass"), desc: tr("에너지가 25% 더 빨리 참", "Energy fills 25% faster"), icon: [crystalI, "gold"] },
  clock: { name: tr("멈춘 시계", "Stopped Clock"), desc: tr("적의 행동 게이지가 12% 느리게 참", "Enemy action bars fill 12% slower"), icon: [gemI, "ice"], lock: "break10" },
  metronome: { name: tr("박자 추", "Metronome"), desc: tr("빈틈 공격과 반격의 피해가 더 커짐", "Openings and counters hit harder"), icon: [starI, "purple"] },
  cloak: { name: tr("그림자 망토", "Shadow Cloak"), desc: tr("저스트 회피의 반격 피해 +8", "+8 counter damage after a just dodge"), icon: [crystalI, "purple"], lock: "dodge10" },
  ultgem: { name: tr("분노의 보석", "Rage Gem"), desc: tr("필살기 게이지가 50% 찬 채로 전투 시작", "Start each battle with the Ultimate gauge at 50%"), icon: [gemI, "orange"], lock: "ult5" },
  // one per style: each pulls a deck toward a kind of card
  edge: { name: tr("검성의 문장", "Sword Saint's Crest"), desc: tr("베기 카드 피해 +3", "Slash cards deal +3"), icon: [starI, "red"], tag: "slash" },
  mark: { name: tr("사냥꾼의 표식", "Hunter's Mark"), desc: tr("찌르기 카드가 취약을 1 더 걸고 피해 +1", "Pierce cards deal +1 and add 1 more Vulnerable"), icon: [keyI, "orange"], tag: "pierce" },
  anvil: { name: tr("거인의 모루", "Giant's Anvil"), desc: tr("타격 카드의 그로기 피해 2배", "Blunt cards deal double stagger damage"), icon: [crystalI, "orange"], tag: "blunt" },
  tome: { name: tr("현자의 수정", "Sage's Crystal"), desc: tr("마법 카드 피해 +2, 독 +1", "Magic cards deal +2 and add +1 poison"), icon: [gemI, "blue"], tag: "magic" },
  aegis: { name: tr("반격의 방패", "Riposte Shield"), desc: tr("방어 카드를 쓰면 목표에게 얻은 방어도만큼 피해", "Guard cards also hit the target for the block gained"), icon: [heartI, "teal"], tag: "guard" },
  bell: { name: tr("명상의 종", "Meditation Bell"), desc: tr("집중 카드를 쓰면 다음 공격 피해 2배", "Focus cards double your next attack"), icon: [potionI, "gold"], tag: "focus" },
  // the newer twelve, with icons of their own (uiart.js)
  giant: { name: tr("거인의 심장", "Giant's Heart"), desc: tr("얻는 즉시 최대 체력 +12", "+12 max HP the moment you take it") },
  prism: { name: tr("마력 결정", "Mana Prism"), desc: tr("최대 에너지 +1", "+1 max energy"), rare: true },
  feather: { name: tr("바람 깃털", "Wind Feather"), desc: tr("회피 재사용 대기시간 30% 감소", "Dodge cooldown 30% shorter") },
  ring: { name: tr("수호의 반지", "Guardian Ring"), desc: tr("방어도를 얻을 때마다 +2", "+2 to every block you gain") },
  drum: { name: tr("전쟁의 북", "War Drum"), desc: tr("연격 3을 쌓은 채로 전투 시작", "Start each battle with a 3-chain") },
  crown: { name: tr("정복자의 왕관", "Conqueror's Crown"), desc: tr("강적과 보스에게 주는 피해 +20%", "+20% damage to elites and bosses") },
  horn: { name: tr("사냥꾼의 뿔피리", "Hunter's Horn"), desc: tr("전투 시작 시 카드를 2장 더 뽑음", "Draw 2 more cards as each battle starts") },
  dagger: { name: tr("그림자 단검", "Shadow Dagger"), desc: tr("저스트 회피 뒤의 반격이 반드시 치명타", "Your counter after a just dodge always crits") },
  chalice: { name: tr("피의 성배", "Blood Chalice"), desc: tr("강적이나 보스를 쓰러뜨리면 최대 체력 +4", "+4 max HP for every elite or boss you beat") },
  helm: { name: tr("불굴의 투구", "Unyielding Helm"), desc: tr("체력이 30% 이하일 때 받는 피해 -30%", "Take 30% less damage while below 30% HP") },
  mirror: { name: tr("반사의 거울", "Mirror of Reflection"), desc: tr("패링으로 튕겨내는 피해 3배", "Parries throw back three times the damage"), rare: true },
  hand: { name: tr("망자의 손", "Dead Man's Hand"), desc: tr("적을 쓰러뜨릴 때마다 에너지 +1", "Gain 1 energy for every enemy you slay") },
  // found only in the Demon Tower
  dhorn: { name: tr("악마의 뿔", "Demon Horn"), desc: tr("전투 시작 시 힘 +2, 대신 받는 피해 +10%", "Start each battle with +2 Strength, but take 10% more damage"), demon: true },
  brimstone: { name: tr("유황 결정", "Brimstone"), desc: tr("적이 쓰러지면 폭발해 다른 모든 적에게 피해 8", "A slain enemy bursts, dealing 8 to all the others"), demon: true },
  cinder: { name: tr("잿불 반지", "Cinder Ring"), desc: tr("독에 걸린 적에게 주는 피해 +25%", "+25% damage to poisoned enemies"), demon: true },
  soulstone: { name: tr("영혼석", "Soul Stone"), desc: tr("이번 등반에서 얻는 영혼 +30%", "+30% souls from this climb"), demon: true },
  hellmail: { name: tr("지옥 갑주", "Hellforged Mail"), desc: tr("패링하면 공격한 적에게 독 5", "Parrying poisons the attacker for 5"), demon: true, rare: true },
};
const ICONS = {};
// the biggest solid blob of a picture (8-connected, alpha over th): the item itself, without its sparks, trails and shadow
function blobBox(px, w, h, th = 150) {
  const seen = new Uint8Array(w * h), st = [];
  let best = null, bn = 0;
  for (let s = 0; s < w * h; s++) {
    if (seen[s] || px[s * 4 + 3] <= th) continue;
    let n = 0, x0 = w, y0 = h, x1 = -1, y1 = -1;
    seen[s] = 1; st.push(s);
    while (st.length) {
      const i = st.pop(), x = i % w, y = (i / w) | 0;
      n++; if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const nx = x + dx, ny = y + dy;
        if (nx < 0 || ny < 0 || nx >= w || ny >= h) continue;
        const j = ny * w + nx;
        if (!seen[j] && px[j * 4 + 3] > th) { seen[j] = 1; st.push(j); }
      }
    }
    if (n > bn) { bn = n; best = [x0, y0, x1, y1]; }
  }
  return best;
}
// an item picture, square, with the item's body in the very middle and about half its width (sparks and trails
// on one side used to push the body into a corner). A map room keeps its whole scene: smoke, rays and all.
function bakeIcon(id, mod = RELICS[id].icon[0], ramp = RELICS[id].icon[1], whole = false) {
  const [w, h] = mod.meta.size, [ox, oy] = mod.meta.origin;
  const fx = createFx(mod, { x: ox, y: oy, seed: 3, ...(ramp ? { palette: RAMP[ramp] } : {}) });
  fx.update(0.35);
  const f = createFrame(w, h);
  fx.draw(f);
  const out = new Uint8ClampedArray(w * h * 4);
  composite(f, out, null);
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (out[(y * w + x) * 4 + 3] > 60) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const pad = 2, full = Math.max(x1 - x0 + 1, y1 - y0 + 1) + pad * 2;
  const bb = (!whole && blobBox(out, w, h)) || [x0, y0, x1, y1];
  const big = Math.max(bb[2] - bb[0] + 1, bb[3] - bb[1] + 1);
  const S = whole ? full : Math.max(big + pad * 2, Math.min(full, big * 2));
  const c = document.createElement("canvas");
  c.width = S; c.height = S;
  const id2 = new ImageData(w, h);
  id2.data.set(out);
  const tmp = document.createElement("canvas");
  tmp.width = w; tmp.height = h;
  tmp.getContext("2d").putImageData(id2, 0, 0);
  c.getContext("2d").drawImage(tmp, Math.round((bb[0] + bb[2] + 1 - S) / 2), Math.round((bb[1] + bb[3] + 1 - S) / 2), S, S, 0, 0, S, S);
  ICONS[id] = c.toDataURL();
}
// a relic the hero holds, or the hero's own gift (each hero is born with one; it is no relic and is never found)
const has = (id) => !!(R && ((R.relics && R.relics.includes(id)) || (R.hero && HEROES[R.hero]?.trait === id)));
const comboPer = () => (has("amulet") ? 2 : 1) * (M("frenzy") ? 2 : 1);

// ---------- levels: fighting well earns experience, and every level a skill (up to three ranks each) ----------
const SKILLS = {
  blade: { name: tr("예리한 칼날", "Keen Edge"), desc: (l) => tr(`공격 카드 피해 +${2 * l}`, `Attack cards deal +${2 * l}`), icon: [starI, "red"] },
  mana: { name: tr("마나 순환", "Mana Flow"), desc: (l) => tr(`에너지가 ${20 * l}% 더 빨리 참`, `Energy fills ${20 * l}% faster`), icon: [potionI, "blue"] },
  hands: { name: tr("신속의 손", "Swift Hands"), desc: (l) => tr(`카드가 ${25 * l}% 더 빨리 들어옴`, `Cards come in ${25 * l}% faster`), icon: [starI, "teal"] },
  crit: { name: tr("급소 간파", "Vital Strike"), desc: (l) => tr(`치명타 확률 +${10 * l}%`, `+${10 * l}% crit chance`), icon: [crystalI, "gold"] },
  iron: { name: tr("강철 피부", "Iron Skin"), desc: (l) => tr(`방어도를 얻을 때마다 +${3 * l}`, `+${3 * l} to every block you gain`), icon: [crystalI, "blue"] },
  riposte: { name: tr("반격술", "Riposte"), desc: (l) => tr(`저스트 회피의 반격 피해 +${7 * l}`, `+${7 * l} counter damage after a just dodge`), icon: [keyI, "purple"] },
  shatter: { name: tr("파쇄", "Shatter"), desc: (l) => tr(`그로기 피해 +${35 * l}%`, `+${35 * l}% stagger damage`), icon: [crystalI, "orange"] },
  leech: { name: tr("피의 갈증", "Bloodthirst"), desc: (l) => tr(`적을 쓰러뜨리면 체력 ${3 * l} 회복`, `Heal ${3 * l} for every enemy you slay`), icon: [gemI, "dark"] },
  vigor: { name: tr("생명 각성", "Vital Surge"), desc: () => tr("최대 체력 +10, 체력 10 회복", "+10 max HP and heal 10"), icon: [heartI, "red"] },
  flow: { name: tr("끊기지 않는 연격", "Unbroken Chain"), desc: (l) => tr(`연격이 ${(0.8 * l).toFixed(1)}초 더 이어짐`, `Chain lasts ${(0.8 * l).toFixed(1)}s longer`), icon: [gemI, "gold"] },
  fury: { name: tr("투지", "Fighting Spirit"), desc: (l) => tr(`필살기 게이지가 ${30 * l}% 더 빨리 참`, `Ultimate gauge fills ${30 * l}% faster`), icon: [gemI, "orange"] },
  venom: { name: tr("맹독 칼날", "Venom Edge"), desc: (l) => tr(`공격 카드가 독 ${l}을 걸음`, `Attack cards apply ${l} poison`), icon: [potionI, "green"] },
  frenzy: { name: tr("광란", "Frenzy"), desc: (l) => tr(`피버 게이지 +${30 * l}%, 피버 시간 +${l}초`, `Fever gauge +${30 * l}%, Fever time +${l}s`), icon: [starI, "purple"] },
  spikes: { name: tr("가시 방패", "Spiked Shield"), desc: (l) => tr(`공격받으면 그 적에게 ${5 * l} 피해`, `Deal ${5 * l} to every enemy that hits you`), icon: [crystalI, "green"] },
  echo: { name: tr("잔상 연격", "Afterimage"), desc: (l) => tr(`공격 카드가 ${15 * l}% 확률로 한 번 더 때림`, `Attack cards have a ${15 * l}% chance to hit again`), icon: [gemI, "purple"] },
  pierce: { name: tr("관통 일격", "Pierce Through"), desc: (l) => tr(`단일 공격 피해의 ${30 * l}%가 다른 적에게도`, `${30 * l}% of single-target damage hits the others too`), icon: [keyI, "red"] },
  blast: { name: tr("시체 폭발", "Corpse Blast"), desc: (l) => tr(`적이 쓰러지면 다른 적 모두에게 피해 ${7 * l}`, `When an enemy falls, deal ${7 * l} to all the others`), icon: [starI, "orange"] },
};
const sk = (id) => (R && R.sk && R.sk[id]) || 0;
const xpNeed = (lv) => 8 + (lv - 1) * 6;
function gainRelic(id, extra = {}) {
  seeRelic(id);
  if (!R.relics.includes(id)) {
    R.relics.push(id);
    if (id === "giant") { R.max += 12; R.hp += 12; }
  }
  if (extra) noteGot({ k: "relic", id, ...extra });
  else snd("relic", 880, 0.3, "triangle", 0.06, 1.5);
  renderTop();
}
function relicPool(n, rare = false) {
  const pool = shuffle(Object.keys(RELICS).filter((k) => !RELICS[k].start && isOpen(RELICS[k]) && !R.relics.includes(k) && (!RELICS[k].demon || R.demon) && (rare || !RELICS[k].rare || Math.random() < 0.3)));
  // the Demon Tower's chests lean to its own relics
  const i = R.demon ? pool.findIndex((k) => RELICS[k].demon) : -1;
  if (i > 0 && Math.random() < 0.5) pool.unshift(pool.splice(i, 1)[0]);
  return pool.slice(0, n);
}
function relicHTML(id, big = false) {
  const r = RELICS[id];
  return `<button class="relic${big ? " lg" : ""}" data-rid="${id}"${big ? "" : ` data-tip="${esc(r.name)}: ${esc(r.desc)}"`}>${ICONS[id] ? `<img${big && !r.icon ? ' class="px"' : ""} src="${ICONS[id]}" alt="">` : ""}${big ? `<b>${esc(r.name)}</b><span>${esc(r.desc)}</span>` : ""}</button>`;
}

// ---------- souls: what carries over between runs ----------

const META_UP = {
  hp: { name: tr("강인함", "Toughness"), desc: tr("시작 최대 체력 +5", "+5 starting max HP"), max: 8, cost: (l) => 20 + l * 14 },
  gold: { name: tr("유산", "Inheritance"), desc: tr("시작 골드 +40", "+40 starting gold"), max: 4, cost: (l) => 25 + l * 20 },
  potion: { name: tr("약초꾼", "Herbalist"), desc: tr("무작위 물약을 하나 더 들고 시작", "Start with one more random potion"), max: 2, cost: (l) => 40 + l * 60 },
  heal: { name: tr("모닥불 지기", "Firekeeper"), desc: tr("모닥불 회복량 +10%", "+10% campfire healing"), max: 4, cost: (l) => 25 + l * 20 },
  choose: { name: tr("선택받은 자", "Chosen One"), desc: tr("보물상자에서 유물 4개 중 1개를 고름", "Treasure chests offer 4 relics to choose from"), max: 1, cost: () => 70 },
  // the newer four: grown with the Demon Tower
  str: { name: tr("힘의 근원", "Inner Might"), desc: tr("전투 시작 시 힘 +1", "+1 Strength as each battle starts"), max: 2, cost: (l) => 80 + l * 70 },
  dodge: { name: tr("바람걸음", "Windstep"), desc: tr("회피 재사용 대기시간 -10%", "Dodge cooldown 10% shorter"), max: 3, cost: (l) => 35 + l * 25 },
  ult: { name: tr("투지", "Fighting Spirit"), desc: tr("필살기 게이지가 20% 이상 찬 채로 전투 시작", "Start each battle with the Ultimate at 20% or more"), max: 2, cost: (l) => 45 + l * 35 },
  dhunt: { name: tr("악마 사냥꾼", "Demon Hunter"), desc: tr("악마탑에서 주는 피해 +5%, 받는 피해 -5%", "In the Demon Tower: deal 5% more, take 5% less"), max: 3, cost: (l) => 60 + l * 40, demon: true },
};
const META0 = { souls: 0, hp: 0, gold: 0, choose: 0, heal: 0, potion: 0, str: 0, dodge: 0, ult: 0, dhunt: 0, ach: {}, asc: {}, st: { runs: 0, elites: 0, poisonKills: 0, potions: 0, bosses: 0, wins: {}, dwins: {} }, daily: {} };
let META = structuredClone(META0);
try {
  const sv = JSON.parse(localStorage.getItem("rs-meta")) || {};
  META = { ...META, ...sv, ach: { ...(sv.ach || {}) }, asc: { ...(sv.asc || {}) }, st: { ...META0.st, ...(sv.st || {}), wins: { ...(sv.st?.wins || {}) }, dwins: { ...(sv.st?.dwins || {}) } }, daily: { ...(sv.daily || {}) } };
} catch {}
// the shop: coins, what is owned, what is worn
META.coins = META.coins || 0;
META.owned = { ...(META.owned || {}) };
WORN = META.skin = { ...SKIN0, ...(META.skin || {}), o: { ...SKIN0.o, ...(META.skin?.o || {}) } };
setDress(dressed || "blade");
const saveMeta = () => { try { localStorage.setItem("rs-meta", JSON.stringify(META)); } catch {} };
const isOpen = (x) => !x.lock || !!META.ach[x.lock];

// ---------- the codex: every card, level-up skill, monster and monster move met so far ----------
META.dex = { f: { ...(META.dex?.f || {}) }, m: { ...(META.dex?.m || {}) }, c: { ...(META.dex?.c || {}) }, s: { ...(META.dex?.s || {}) }, r: { ...(META.dex?.r || {}) }, n: META.dex?.n || 0 };
let dexT = 0;
function dexMark(kind, key) {
  if (!key || META.dex[kind][key]) return false;
  META.dex[kind][key] = 1;
  META.dex.n = (META.dex.n || 0) + 1;
  clearTimeout(dexT);
  dexT = setTimeout(() => { saveMeta(); dexBadge(); }, 500);
  return true;
}
// the title's codex button: how many entries are new, and a glow while a tenth of the book waits to be paid
function dexBadge() {
  const b = document.getElementById("dexn");
  if (!b) return;
  const n = META.dex.n || 0, due = dexDue();
  b.hidden = !(n > 0 || due);
  b.textContent = n > 0 ? (n > 99 ? "99+" : n) : "!";
  $("dexbtn").classList.toggle("due", due);
}
const seeCard = (id) => id !== "wound" && !!CARDS[id] && dexMark("c", id);
const seeSkill = (id) => dexMark("s", id);
const seeRelic = (id) => !!RELICS[id] && dexMark("r", id);
// a monster's move counts as seen when it is called (its badge shows NEW the first time)
function seeMove(e) {
  if (!B || B.kind === "demo" || !e || !e.intent) return;
  if (dexMark("m", e.intent.key)) e.fresh = e.intent.key;
}
function seeFoe(e) {
  if (!B || B.kind === "demo") return;
  dexMark("f", e.id);
  seeMove(e);
}

// ---------- settings: the helps a newcomer leans on; a veteran can switch each one off ----------
const OPT0 = { plate: 1, now: 1, ring: 1, track: 1, tags: 1, tips: 1, shake: 1, fx: 1, music: 1 };
let OPT = { ...OPT0 };
try { OPT = { ...OPT0, ...(JSON.parse(localStorage.getItem("rs-opt")) || {}) }; } catch {}
function applyOpt() {
  const c = document.body.classList;
  c.toggle("no-track", !OPT.track);
  c.toggle("no-tags", !OPT.tags);
}
const saveOpt = () => { try { localStorage.setItem("rs-opt", JSON.stringify(OPT)); } catch {} applyOpt(); };
applyOpt();

// ---------- heroes ----------

const HEROES = {
  blade: { name: tr("기사", "Knight"), desc: tr("균형 잡힌 기사. 전투에서 이기면 체력을 회복해요.", "A balanced knight who heals after every win."), max: 72, trait: "ember",
    deck: ["strike", "strike", "strike", "strike", "strike", "defend", "defend", "defend", "defend", "double"],
    aff: ["thrust", "dash", "cleave", "hammer", "scythe", "spin", "sweep", "shield", "uppercut", "pound", "stomp", "bulwark", "pillar", "earthspike", "worldsplit"],
    ult: { name: tr("검성 난무", "Saint's Dance"), desc: tr("모든 적에게 9씩 네 번 베기", "Slash all enemies for 9, four times"), fx: comboFx, d: 9, aoe: true } },
  mage: { name: tr("마도사", "Mage"), desc: tr("독과 광역 마법. 체력은 낮지만 무리를 녹여요.", "Poison and area spells. Frail, but melts whole packs."), max: 62, trait: "grimoire",
    deck: ["strike", "strike", "strike", "strike", "defend", "defend", "defend", "defend", "missiles", "drain"],
    aff: ["missiles", "chain", "clap", "nova", "ring", "drain", "lance", "fireball", "smite", "call", "meteor", "charge", "heal", "icicle", "plague", "starfall", "beam", "hands", "bolt", "tendril", "firestorm", "singularity", "timestop"],
    ult: { name: tr("유성 낙하", "Meteor Fall"), desc: tr("모든 적에게 18씩 두 번, 독 5", "Hit all enemies for 18 twice, plus 5 poison"), fx: meteorFx, d: 18, aoe: true, poison: 5 } },
  monk: { name: tr("권사", "Monk"), desc: tr("연격을 쌓아 한 번에 터뜨리는 격투가.", "A brawler who builds a chain and cashes it in at once."), max: 68, trait: "beads",
    deck: ["strike", "strike", "strike", "strike", "defend", "defend", "defend", "defend", "whip", "flow"],
    aff: ["whip", "claw", "flurry", "combo", "uppercut", "flow", "storm", "haste", "rage", "finisher", "double", "dash", "shout", "burst", "earthspike", "timestop"],
    ult: { name: tr("백열권", "Blazing Fists"), desc: tr("무작위 적에게 6씩 일곱 번, 연격 +3", "Hit random enemies for 6, seven times; Chain +3"), fx: flurryFx, d: 6, random: true, comboAdd: 3 } },
  archer: { name: tr("궁수", "Archer"), desc: tr("활과 치명타의 명수. 체력은 낮지만 카드를 빠르게 돌려요.", "A master of the bow and the critical hit. Frail, but cycles cards fast."), max: 64, trait: "quiver",
    deck: ["strike", "strike", "strike", "strike", "defend", "defend", "defend", "defend", "arrow", "haste"],
    aff: ["arrow", "thrust", "lance", "sweep", "beam", "dash", "flurry", "haste", "double", "claw", "bolt", "smite", "pillar", "flow", "charge", "timestop"],
    ult: { name: tr("천공의 화살", "Sky Piercer"), desc: tr("모든 적을 꿰뚫어 30 피해, 취약 2", "Pierce every enemy for 30, plus 2 Vulnerable"), fx: arrowFx, d: 30, aoe: true, vuln: 2 } },
  berserker: { name: tr("광전사", "Berserker"), desc: tr("거대한 대검을 휘두르는 전사. 체력이 낮을수록 강해져요.", "Swings a huge greatsword, and grows deadlier as health runs low."), max: 84, trait: "bloodlust",
    deck: ["strike", "strike", "strike", "strike", "defend", "defend", "defend", "defend", "cleave", "shout"],
    aff: ["cleave", "hammer", "spin", "storm", "uppercut", "rage", "shout", "finisher", "stomp", "pound", "scythe", "combo", "dash", "charge", "worldsplit"],
    ult: { name: tr("대지 가르기", "Earthsplitter"), desc: tr("모든 적에게 34 피해, 체력 8 회복", "Hit every enemy for 34 and heal 8"), fx: cleaveFx, d: 34, aoe: true, heal: 8 } },
};

for (const h of Object.values(HEROES)) {
  const u = h.ult, hits = (u.fx.act?.hits ?? []).filter((q) => q.target !== false);
  Object.assign(u, { id: "ult", cost: 0, n: u.random ? hits.length : Math.max(1, hits.length), kind: "atk", tag: null, needsTarget: false });
}

// ---------- ascension: a harder tower for those who've topped it ----------

const ASC = tr(["", "적 체력 +10%", "강적과 보스의 공격 +15%", "시작 체력 -6", "모닥불 회복량 -10%", "일반 적의 공격 +1", "얻는 골드 -20%", "보스 체력 +20%", "시작 덱에 「상처」 1장", "적 체력 +10% 더", "보스가 행동할 때마다 힘 +1"],
  ["", "Enemy HP +10%", "Elite and boss attacks +15%", "Start with 6 less HP", "Campfire healing -10%", "Normal enemies hit +1", "Gold earned -20%", "Boss HP +20%", "A Wound in your starting deck", "Enemy HP +10% more", "Bosses gain 1 Strength with every action"]);
const A = (n) => !!R && (R.asc || 0) >= n;

// ---------- the daily climb: one hero, two twists, the same for everyone today ----------

const DMODS = {
  glass: { name: tr("유리 대포", "Glass Cannon"), desc: tr("주고받는 모든 피해 +40%", "All damage dealt and taken +40%") },
  rich: { name: tr("벼락부자", "Windfall"), desc: tr("시작 골드 +150", "+150 starting gold") },
  giant: { name: tr("거인의 탑", "Giant's Tower"), desc: tr("적 체력 +30%, 골드 +50%", "Enemy HP +30%, gold +50%") },
  frenzy: { name: tr("연격 폭주", "Chain Frenzy"), desc: tr("연격 보너스 2배", "Chain bonus doubled") },
  hoard: { name: tr("보물 사냥꾼", "Hoarder"), desc: tr("보물방이 훨씬 자주 나오고, 보물상자에서 유물 4개 중 1개를 고름", "Treasure rooms turn up far more often, and chests offer 4 relics") },
  rush: { name: tr("속전속결", "Blitz"), desc: tr("카드가 40% 더 빨리 들어옴, 적의 공격 +25%", "Cards come in 40% faster, enemy attacks +25%") },
  toxic: { name: tr("독의 탑", "Toxic Tower"), desc: tr("전투마다 모든 적에게 독 4, 나에게 독 2", "Every battle: 4 poison on all enemies, 2 on you") },
  fragile: { name: tr("유리 몸", "Glass Body"), desc: tr("최대 체력 -20, 모든 카드가 강화된 채 시작", "Max HP -20, but every card starts upgraded") },
};
const M = (k) => !!R && !!R.mods && R.mods.includes(k);
const today = () => { const d = new Date(); return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`; };
function dailyPlan(date = today()) {
  let h = 2166136261;
  for (const ch of date) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  const r = () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296;
  const heroes = Object.keys(HEROES), mods = Object.keys(DMODS);
  const hero = heroes[Math.floor(r() * heroes.length)];
  const a = mods.splice(Math.floor(r() * mods.length), 1)[0], b = mods[Math.floor(r() * mods.length)];
  return { hero, mods: [a, b], date };
}

// ---------- achievements: goals that open up new cards, relics and heroes ----------

// goals: what can be done once, each paying souls and coins. most ask for a deft moment, not a long grind
// (cat: the shelf it sits on; coins: what it pays)
const ACH_CATS = tr({ climb: "등반", skill: "기술", power: "화력", lore: "수집" }, { climb: "Climb", skill: "Skill", power: "Power", lore: "Lore" });
const ACH = {
  floor3: { cat: "climb", name: tr("첫 걸음", "First Steps"), desc: tr("3층에 도달", "Reach floor 3"), souls: 10, coins: 20, test: () => R.floor >= 3 },
  floor5: { cat: "climb", name: tr("탑의 중턱", "Halfway Up"), desc: tr("5층에 도달", "Reach floor 5"), souls: 15, coins: 30, test: () => R.floor >= 5 },
  elite3: { cat: "climb", name: tr("강적 사냥꾼", "Elite Hunter"), desc: tr("강적을 모두 합쳐 3번 처치", "Defeat 3 elites in total"), souls: 20, coins: 40, prog: () => [META.st.elites, 3] },
  boss: { cat: "climb", name: tr("정상 정복", "Summit"), desc: tr("보스를 처치", "Defeat a boss"), souls: 50, coins: 100, prog: () => [META.st.bosses, 1] },
  daily: { cat: "climb", name: tr("오늘의 도전자", "Daily Challenger"), desc: tr("일일 도전에서 5층 도달", "Reach floor 5 in a Daily Challenge"), souls: 20, coins: 40, test: () => R.daily && R.floor >= 5 },
  endless15: { cat: "climb", name: tr("회랑을 넘어", "Past the Halls"), desc: tr("20층에 도달", "Reach floor 20"), souls: 30, coins: 60, test: () => !R.daily && R.floor >= 20 },
  endless30: { cat: "climb", name: tr("서리의 문턱", "The Frost Threshold"), desc: tr("35층에 도달", "Reach floor 35"), souls: 80, coins: 150, test: () => !R.daily && R.floor >= 35 },
  endless50: { cat: "climb", name: tr("폐허의 정복자", "Conqueror of Ruin"), desc: tr("50층의 폐허의 왕을 쓰러뜨리고 탑 정복", "Defeat the Ruined King and conquer the tower"), souls: 120, coins: 250, test: () => !R.daily && !R.demon && R.st.won },
  // the Demon Tower's own
  dfloor10: { cat: "climb", name: tr("지옥의 문턱", "Hell's Threshold"), desc: tr("악마탑 10층에 도달", "Reach floor 10 of the Demon Tower"), souls: 40, coins: 80, test: () => R.demon && R.floor >= 10 },
  dfloor30: { cat: "climb", name: tr("유황의 심장부", "Heart of Brimstone"), desc: tr("악마탑 30층에 도달", "Reach floor 30 of the Demon Tower"), souls: 80, coins: 160, test: () => R.demon && R.floor >= 30 },
  dking: { cat: "climb", name: tr("마왕 토벌", "Hellbane"), desc: tr("악마탑 50층의 마왕을 쓰러뜨리기", "Defeat the Demon King atop the Demon Tower"), souls: 200, coins: 400, test: () => R.demon && R.st.won },
  dcards: { cat: "lore", name: tr("지옥의 무기고", "Hell's Armoury"), desc: tr("악마탑 카드 4종을 도감에 기록", "Record 4 of the Demon Tower's cards in the codex"), souls: 30, coins: 80, prog: () => [Object.keys(CARDS).filter((id) => CARDS[id].demon && META.dex.c[id]).length, 4] },
  asc3: { cat: "climb", name: tr("승천자", "Ascendant"), desc: tr("승천 3 이상에서 탑 정복", "Conquer the tower on Ascension 3+"), souls: 100, coins: 200, test: () => R.st.won && R.asc >= 3 },
  asc5: { cat: "climb", name: tr("천상의 탑", "Heavenly Tower"), desc: tr("승천 5 이상에서 탑 정복", "Conquer the tower on Ascension 5+"), souls: 150, coins: 250, test: () => R.st.won && R.asc >= 5 },
  all3: { cat: "climb", name: tr("만능", "All-Rounder"), desc: tr("서로 다른 영웅 셋으로 탑 정복", "Conquer the tower with three different heroes"), souls: 150, coins: 300, prog: () => [Object.keys(HEROES).filter((h) => META.st.wins[h]).length, 3] },
  flawless: { cat: "skill", name: tr("무결점", "Flawless"), desc: tr("피해를 한 번도 받지 않고 전투 승리", "Win a battle without taking damage"), souls: 15, coins: 40, test: () => R.st.flawless },
  flawElite: { cat: "skill", name: tr("완벽한 사냥", "Perfect Hunt"), desc: tr("강적이나 보스를 피해 없이 처치", "Defeat an elite or a boss without taking damage"), souls: 30, coins: 80, test: () => R.st.flawElite },
  pd5: { cat: "skill", name: tr("그림자 춤", "Shadow Dance"), desc: tr("한 전투에서 저스트 회피 5번", "5 just dodges in one battle"), souls: 20, coins: 50, test: () => R.st.pd5 },
  pa3: { cat: "skill", name: tr("받아치기 장인", "Parry Master"), desc: tr("한 전투에서 패링 3번", "3 parries in one battle"), souls: 20, coins: 50, test: () => R.st.pa3 },
  chain3: { cat: "skill", name: tr("삼연속 완벽", "Perfect Trio"), desc: tr("저스트 회피·패링을 끊기지 않고 3번 연속", "3 just dodges or parries in a row"), souls: 25, coins: 60, test: () => (R.st.pStreak || 0) >= 3 },
  peril5: { cat: "skill", name: tr("칼날 위의 춤", "Dance on the Blade"), desc: tr("「회피만!」 공격을 저스트 회피로 모두 합쳐 5번", "Just-dodge 5 Dodge only! attacks in total"), souls: 20, coins: 50, prog: () => [META.st.perilSlips || 0, 5] },
  cut2: { cat: "skill", name: tr("흐름 읽기", "Read the Flow"), desc: tr("한 전투에서 위험 공격을 2번 차단", "Interrupt 2 perilous attacks in one battle"), souls: 20, coins: 50, test: () => R.st.cut2 },
  ctrKill: { cat: "skill", name: tr("역습", "Counterstrike"), desc: tr("저스트 회피 뒤 반격으로 적을 쓰러뜨리기", "Slay an enemy with the counter after a just dodge"), souls: 10, coins: 30, test: () => R.st.ctrKill },
  moS: { cat: "skill", name: tr("기세등등", "Unstoppable"), desc: tr("전투 중 기세 S 달성", "Reach S momentum in a battle"), souls: 15, coins: 40, test: () => (R.st.moTop || 0) >= 4 },
  gradeS: { cat: "skill", name: tr("S급 전투", "S-Rank Battle"), desc: tr("전투 평가 S 받기", "Earn an S battle grade"), souls: 20, coins: 50, prog: () => [META.st.gradeS || 0, 1] },
  gradeS3: { cat: "skill", name: tr("S급 행진", "S-Rank Parade"), desc: tr("한 판에 전투 평가 S를 3번", "Earn 3 S grades in one run"), souls: 40, coins: 100, test: () => (R.st.gradeS || 0) >= 3 },
  bossS: { cat: "skill", name: tr("보스 완봉", "Boss Shutout"), desc: tr("보스전에서 평가 S", "Earn an S grade against a boss"), souls: 60, coins: 150, test: () => R.st.bossS },
  clutch: { cat: "skill", name: tr("구사일생", "Close Call"), desc: tr("체력 5 이하로 전투 승리", "Win a battle with 5 HP or less"), souls: 20, coins: 50, test: () => R.st.clutch },
  lowBoss: { cat: "skill", name: tr("벼랑 끝 승부", "On the Brink"), desc: tr("체력 10% 이하로 보스 처치", "Defeat a boss at 10% HP or less"), souls: 30, coins: 80, test: () => R.st.lowBoss },
  dodge10: { cat: "skill", name: tr("그림자 걸음", "Shadow Step"), desc: tr("저스트 회피를 모두 합쳐 10번", "10 just dodges in total"), souls: 15, coins: 30, prog: () => [META.st.dodges || 0, 10] },
  parry10: { cat: "skill", name: tr("철벽", "Iron Wall"), desc: tr("패링을 모두 합쳐 10번", "10 parries in total"), souls: 15, coins: 30, prog: () => [META.st.parries || 0, 10] },
  cut5: { cat: "skill", name: tr("흐름을 끊다", "Break the Flow"), desc: tr("위험 공격을 모두 합쳐 5번 차단", "Interrupt 5 perilous attacks in total"), souls: 20, coins: 40, prog: () => [META.st.cuts || 0, 5] },
  combo8: { cat: "power", name: tr("연격의 달인", "Chain Adept"), desc: tr("연격 8 달성", "Reach an 8-hit chain"), souls: 15, coins: 30, test: () => R.st.combo >= 8 },
  combo15: { cat: "power", name: tr("끝없는 연격", "Endless Chain"), desc: tr("연격 15 달성", "Reach a 15-hit chain"), souls: 25, coins: 60, test: () => R.st.combo >= 15 },
  hit40: { cat: "power", name: tr("일격필살", "One Shot"), desc: tr("한 번에 피해 40", "Deal 40 in a single hit"), souls: 15, coins: 30, test: () => R.st.hit >= 40 },
  hit100: { cat: "power", name: tr("천지개벽", "Earthshaker"), desc: tr("한 번에 피해 100", "Deal 100 in a single hit"), souls: 40, coins: 100, test: () => R.st.hit >= 100 },
  multi3: { cat: "power", name: tr("일망타진", "Clean Sweep"), desc: tr("카드 한 장으로 적 3마리 처치", "Slay 3 enemies with one card"), souls: 25, coins: 60, test: () => R.st.multi3 },
  fever3: { cat: "power", name: tr("피버 학살", "Fever Rampage"), desc: tr("피버 타임 한 번에 적 3마리 처치", "Slay 3 enemies in a single Fever"), souls: 25, coins: 60, test: () => R.st.fever3 },
  speed10: { cat: "power", name: tr("번개 같은 승리", "Lightning Win"), desc: tr("전투를 10초 안에 끝내기", "Win a battle in under 10 seconds"), souls: 15, coins: 40, test: () => R.st.speed10 },
  ultBoss: { cat: "power", name: tr("피날레", "Finale"), desc: tr("필살기로 보스를 마무리", "Finish a boss with your Ultimate"), souls: 30, coins: 80, test: () => R.st.ultBoss },
  poison5: { cat: "power", name: tr("독의 대가", "Poison Master"), desc: tr("독으로 적을 모두 합쳐 5번 처치", "Slay 5 enemies with poison in total"), souls: 15, coins: 30, prog: () => [META.st.poisonKills, 5] },
  ult5: { cat: "power", name: tr("필살의 일격", "Killer Move"), desc: tr("필살기를 모두 합쳐 5번 사용", "Use your Ultimate 5 times in total"), souls: 15, coins: 30, prog: () => [META.st.ults || 0, 5] },
  break10: { cat: "power", name: tr("그로기 사냥꾼", "Stagger Hunter"), desc: tr("적을 모두 합쳐 10번 그로기에 빠뜨리기", "Stagger enemies 10 times in total"), souls: 15, coins: 30, prog: () => [META.st.breaks || 0, 10] },
  fever5: { cat: "power", name: tr("피버 중독", "Fever Addict"), desc: tr("피버 타임을 모두 합쳐 5번", "Hit Fever 5 times in total"), souls: 15, coins: 30, prog: () => [META.st.fevers || 0, 5] },
  combo5k: { cat: "lore", name: tr("콤보 수집가", "Combo Collector"), desc: tr("서로 다른 콤보 5종 발동", "Set off 5 different combos"), souls: 25, coins: 60, prog: () => [Object.keys(META.st.cbSeen || {}).length, 5] },
  comboAll: { cat: "lore", name: tr("콤보 마스터", "Combo Master"), desc: tr("모든 콤보를 한 번씩 발동", "Set off every combo once"), souls: 60, coins: 150, prog: () => [COMBOS.filter((c) => (META.st.cbSeen || {})[c.id]).length, COMBOS.length] },
  treasure: { cat: "lore", name: tr("보물 사냥꾼", "Treasure Hunter"), desc: tr("도망가는 황금 박쥐 잡기", "Catch a fleeing golden bat"), souls: 15, coins: 40, prog: () => [META.st.goldbats || 0, 1] },
  relic6: { cat: "lore", name: tr("수집가", "Collector"), desc: tr("한 판에 유물 6개 보유", "Hold 6 relics in one run"), souls: 20, coins: 40, test: () => R.relics.length >= 6 },
  gold300: { cat: "lore", name: tr("부자", "Rich"), desc: tr("골드 300 보유", "Hold 300 gold"), souls: 15, coins: 30, test: () => R.gold >= 300 },
  deck25: { cat: "lore", name: tr("대식가", "Glutton"), desc: tr("덱 25장 이상", "Have 25+ cards in your deck"), souls: 10, coins: 20, test: () => R.deck.length >= 25 },
  lv8: { cat: "lore", name: tr("일취월장", "Fast Learner"), desc: tr("한 판에 레벨 8 달성", "Reach level 8 in one run"), souls: 20, coins: 40, test: () => (R.lv || 1) >= 8 },
  potion10: { cat: "lore", name: tr("약제사", "Apothecary"), desc: tr("물약을 모두 합쳐 10번 사용", "Use 10 potions in total"), souls: 15, coins: 30, prog: () => [META.st.potions, 10] },
  noPotion: { cat: "lore", name: tr("맨몸 정복", "Bare Bones"), desc: tr("물약을 한 번도 쓰지 않고 탑 정복", "Conquer the tower without using a potion"), souls: 50, coins: 120, test: () => R.st.won && !R.st.potUsed },
  dailyWin: { cat: "lore", name: tr("오늘의 정복자", "Daily Conqueror"), desc: tr("일일 도전에서 탑 정복", "Conquer the tower in a Daily Challenge"), souls: 40, coins: 100, test: () => R.daily && R.st.won },
};
// souls are earned slowly: a goal pays half of what its line once said, never under 5
for (const a of Object.values(ACH)) a.souls = Math.max(5, Math.round(a.souls / 10) * 5);
function unlockText(id) {
  const o = [];
  for (const [k, h] of Object.entries(HEROES)) if (h.lock === id) o.push(tr(`영웅 「${h.name}」`, `Hero: ${h.name}`));
  for (const c of Object.values(CARDS)) if (c.lock === id) o.push(tr(`카드 「${c.name}」`, `Card: ${c.name}`));
  for (const r of Object.values(RELICS)) if (r.lock === id) o.push(tr(`유물 「${r.name}」`, `Relic: ${r.name}`));
  if (id === "boss") o.push(tr("승천 모드", "Ascension"));
  return o.join(", ");
}
const achQ = [];
let achShowing = false;
function checkAch() {
  if (!R || !R.hero) return;
  for (const [id, a] of Object.entries(ACH)) {
    if (META.ach[id]) continue;
    let ok = false;
    try { ok = a.prog ? (([c, n]) => c >= n)(a.prog()) : a.test(); } catch {}
    if (!ok) continue;
    META.ach[id] = 1;
    META.souls += a.souls;
    META.coins = (META.coins || 0) + (a.coins || 0);
    R.coins = (R.coins || 0) + (a.coins || 0);
    R.newAch.push(id);
    saveMeta();
    achQ.push(id);
  }
  if (achQ.length && !achShowing && !inFight()) showAchToast();
}
// from the first wind-up to the last blow: no popups over the action track
const inFight = () => !!(B && B.kind !== "demo" && scene === "battle" && !B.over);
let achT = 0, achCur = null;
function showAchToast() {
  if (inFight()) { achShowing = false; return; }
  const id = achQ.shift();
  if (!id) { achShowing = false; return; }
  achShowing = true;
  achCur = id;
  const el = $("achtoast");
  if (id.quest || id.wquest) {
    const D = id.quest ? QUESTS[id.quest] : WQUESTS[id.wquest];
    el.innerHTML = `<i class="tro qt">✓</i><small>${id.quest ? tr("오늘의 미션 완료", "Daily mission done") : tr("주간 미션 완료", "Weekly mission done")} · <em class="cns"><i class="cn"></i>+${D.coins}</em></small><b>${esc(D.name)}</b><span class="un">${tr("타이틀 화면의 「보상」에서 받으세요", "Claim it under Rewards on the title screen")}</span>`;
    el.hidden = false;
    el.classList.remove("go"); void el.offsetWidth; el.classList.add("go");
    snd("ach", 784, 0.12, "triangle", 0.05, 1.5);
    clearTimeout(achT);
    achT = setTimeout(() => { el.hidden = true; achCur = null; showAchToast(); }, 3000);
    return;
  }
  const a = ACH[id], u = unlockText(id);
  el.innerHTML = `<i class="tro">★</i><small>${tr("도전과제 달성", "Achievement")} · <em class="soul">+${a.souls} ${tr("영혼", "souls")}</em> · <em class="cns"><i class="cn"></i>+${a.coins}</em></small><b>${esc(a.name)}</b>${u ? `<span class="un">${tr("해금", "Unlocks")}: ${esc(u)}</span>` : ""}`;
  el.hidden = false;
  el.classList.remove("go"); void el.offsetWidth; el.classList.add("go");
  snd("ach", 660, 0.15, "triangle", 0.06, 1.5);
  setTimeout(() => snd("ach2", 990, 0.25, "triangle", 0.06, 1.3), 120);
  clearTimeout(achT);
  achT = setTimeout(() => { el.hidden = true; achCur = null; showAchToast(); }, 3200);
}
// a fight starting takes the top of the screen back; a toast it cuts short comes back after the fight
function holdAchToast() {
  if (!achShowing) return;
  clearTimeout(achT);
  $("achtoast").hidden = true;
  if (achCur) achQ.unshift(achCur);
  achCur = null;
  achShowing = false;
}
function nextGoal() {
  // the locked achievement that's nearest done, for the game over screen
  let best = null;
  for (const [id, a] of Object.entries(ACH)) {
    if (META.ach[id]) continue;
    let k = 0, txt = "";
    if (a.prog) { const [c, n] = a.prog(); k = c / n; txt = ` (${Math.min(c, n)}/${n})`; }
    const u = unlockText(id);
    const score = k + (u ? 0.3 : 0);
    if (!best || score > best.score) best = { score, html: `<b>${esc(a.name)}</b> ${esc(a.desc)}${txt}${u ? ` <i>→ ${esc(u)}</i>` : ""}` };
  }
  return best ? best.html : "";
}

// ---------- records: the player's own bests ----------
// kept on this device: the highest floors, the conquests, and the counts that tell a climber's story

function localRecord(floor, heroId, rid, won = false, key = "climbs") {
  // a revived run keeps one entry: replace it instead of adding another
  const L = (META.st[key] || []).filter((r) => !rid || r.rid !== rid);
  L.push({ floor, hero: heroId, date: today(), rid, won });
  L.sort((a, b) => b.floor - a.floor || (b.won ? 1 : 0) - (a.won ? 1 : 0));
  META.st[key] = L.slice(0, 10);
  saveMeta();
}
// a climb of the tower itself (not the daily, not practice) goes in the book
function recordClimb(won) {
  if (!R || R.daily || R.practice || !R.floor) return;
  R.rid ||= Date.now();
  localRecord(R.floor, R.hero, R.rid, won, R.demon ? "dclimbs" : "climbs");
}
// the longest chain of the run, kept as it grows
function keepCombo() {
  if (!R || R.practice || (R.st.combo || 0) <= (META.st.combo || 0)) return;
  META.st.combo = R.st.combo;
  saveMeta();
}
// a floor, as a short label: 12층, F12
const FL = (n) => tr(`${n}층`, `F${n}`);
const heroPic = (id) => (PORTRAIT[id] ? `<img src="${PORTRAIT[id]}" alt="">` : "");
function showRecords() {
  const S = META.st, art = UI.badges;
  const daily = Math.max(0, ...Object.values(META.daily || {}).map((d) => d.floor || 0));
  const tiles = [
    ["tower", tr("최고 층", "Best floor"), best.floor, tr("층", "")],
    ["crown", tr("탑 정복", "Conquests"), best.wins || 0, tr("회", "")],
    ["spiral", tr("S급 전투", "S grades"), S.gradeS || 0, ""],
    ["sun", tr("일일 도전", "Daily best"), daily, tr("층", "")],
    ["skull", tr("보스 처치", "Bosses slain"), S.bosses || 0, ""],
    ["blades", tr("강적 처치", "Elites slain"), S.elites || 0, ""],
    ["fire", tr("최고 연격", "Best chain"), S.combo || 0, ""],
    ["gem", tr("저스트 회피", "Just dodges"), S.dodges || 0, ""],
    ["shield", tr("패링", "Parries"), S.parries || 0, ""],
    ["dtower", tr("악마탑 최고 층", "Demon Tower best"), best.dfloor || 0, tr("층", "")],
    ["dcrown", tr("악마탑 정복", "Demon conquests"), best.dwins || 0, tr("회", "")],
    ["demon", tr("악마 처치", "Demons slain"), S.demons || 0, ""],
  ];
  $("recsub").textContent = S.runs ? tr(`지금까지 ${S.runs}번 탑에 도전했어요`, `You have taken on the tower ${S.runs} time${S.runs > 1 ? "s" : ""}`) : tr("아직 기록이 없어요. 탑에 올라 보세요!", "No records yet. Go climb the tower!");
  $("rectiles").innerHTML = tiles.map(([k, name, v, u]) => `<div class="rec${v ? "" : " zero"}"><img src="${art[k]}" alt=""><b>${v ? v + u : "-"}</b><small>${name}</small></div>`).join("");
  const L = (S.climbs || []).slice(0, 3), DL = (S.dclimbs || []).slice(0, 3);
  const rows = (L) => L.map((r, i) => `<div class="rrow${i < 3 ? " top" + (i + 1) : ""}${r.won ? " won" : ""}"><em>${i + 1}</em>${heroPic(r.hero)}<b><span class="nm">${esc(HEROES[r.hero]?.name || "")}</span>${r.won ? `<small>${tr("정복", "Conquered")}</small>` : ""}</b><span>${esc(r.date)}</span><i>${FL(r.floor)}</i></div>`).join("");
  // the demon tower's climbs get a shelf of their own once it is open
  $("ranklist").innerHTML = (L.length ? rows(L) : `<p class="recnone">${tr("탑에 오르면 가장 높이 오른 기록이 여기에 남아요", "Climb the tower and your highest climbs show up here")}</p>`)
    + (demonOpen() || DL.length ? `<h4 class="rk-dm"><img src="${art.demon}" alt="">${tr("악마탑 기록", "Demon Tower climbs")}</h4>` + (DL.length ? `<div class="dmrows">${rows(DL)}</div>` : `<p class="recnone">${tr("악마탑에 오르면 기록이 여기에 남아요", "Your Demon Tower climbs show up here")}</p>`) : "");
  $("rankmodal").hidden = false;
}
$("rankbtn").addEventListener("click", showRecords);
$("rankclose").addEventListener("click", () => ($("rankmodal").hidden = true));

// ---------- potions ----------

const POTIONS = {
  heal: { name: tr("회복 물약", "Healing Potion"), desc: tr("체력 20 회복", "Heal 20"), ramp: "red" },
  fire: { name: tr("화염 물약", "Fire Potion"), desc: tr("모든 적에게 피해 14", "Deal 14 to all enemies"), ramp: "orange" },
  str: { name: tr("힘의 물약", "Strength Potion"), desc: tr("이번 전투 동안 힘 +2", "+2 Strength for this battle"), ramp: "dark" },
  block: { name: tr("철벽 물약", "Bulwark Potion"), desc: tr("방어도 14", "Gain 14 Block"), ramp: "blue" },
  energy: { name: tr("기력 물약", "Energy Potion"), desc: tr("에너지 +2", "+2 Energy"), ramp: "gold" },
  poison: { name: tr("독 물약", "Poison Potion"), desc: tr("모든 적에게 독 7", "7 poison on all enemies"), ramp: "green" },
  swift: { name: tr("민첩 물약", "Swift Potion"), desc: tr("카드 3장 뽑기", "Draw 3 cards"), ramp: "teal" },
  fury: { name: tr("연격 물약", "Chain Potion"), desc: tr("연격 +4", "Chain +4"), ramp: "purple" },
};
const potionSlots = () => 2 + (has("belt") ? 1 : 0);
function gainPotion(id = pick(Object.keys(POTIONS))) {
  if (R.potions.length >= potionSlots()) return null;
  R.potions.push(id);
  renderPotions();
  return id;
}
function potionHTML(id, i, big = false) {
  const p = POTIONS[id];
  return `<button class="potion${big ? " lg" : ""}" data-pi="${i}"${big ? "" : ` data-tip="${esc(p.name)}: ${esc(p.desc)}"`}>${ICONS["p:" + id] ? `<img src="${ICONS["p:" + id]}" alt="">` : ""}${big ? `<b>${esc(p.name)}</b><span>${esc(p.desc)}</span>` : ""}</button>`;
}
let potSel = -1;
function renderPotions() {
  const el = $("potions");
  if (!R || !R.potions) { el.innerHTML = ""; return; }
  let h = "";
  for (let i = 0; i < potionSlots(); i++) h += R.potions[i] ? potionHTML(R.potions[i], i).replace('class="potion', `class="potion${potSel === i ? " sel" : ""}`) : `<span class="potion empty"></span>`;
  el.innerHTML = h;
}
async function usePotion(i) {
  const id = R.potions[i];
  if (!id || !B || !B.live || scene !== "battle" || demo) return;
  R.potions.splice(i, 1);
  potSel = -1;
  META.st.potions++;
  R.st.potUsed = true;
  saveMeta();
  renderPotions();
  snd("drink", 500, 0.3, "sine", 0.06, 1.8);
  floatAt(HOME, FLOOR - 86, POTIONS[id].name, "buff");
  if (id === "heal") { addFx(healFx, HOME, FLOOR, {}); healHero(20); }
  else if (id === "fire") {
    for (const e of alive()) addFx(boomFx, e.x, FLOOR, { life: 0.9 });
    shake(0.3, 3);
    await sleep(0.2);
    for (const e of alive()) strike(e, 14);
  } else if (id === "str") { addFx(rageFx, HOME, FLOOR, {}); B.hero.str += 2; floatAt(HOME, FLOOR - 64, tr("힘 +2", "Strength +2"), "buff"); }
  else if (id === "block") { addFx(blockFx, HOME, FLOOR, {}); gainBlock(14); }
  else if (id === "energy") { addFx(chargeFx, HOME, FLOOR, { life: 0.8 }); B.energy = Math.min(B.maxE + 3, B.energy + 2); }
  else if (id === "poison") { for (const e of alive()) { e.poison += 7; e.skin = SKIN.poison; e.skinT = 0.6; floatAt(e.x, e.y - e.D.top, tr("독 7", "Poison 7"), "poison"); } }
  else if (id === "swift") await drawCards(3);
  else if (id === "fury") { B.combo += 4; updateCombo(true); }
  checkAch();
  renderAll();
}
// plain damage from something other than a card: block soaks it, vulnerable sharpens it
function strike(e, d, cls = "dmg") {
  if (e.dead) return;
  d = Math.floor(d * (e.vuln ? 1.5 : 1) * (e.broken ? 1.5 : 1) * (M("glass") ? 1.4 : 1) * (B && B.feverT > 0 ? 1.5 : 1));
  const bl = Math.min(e.block, d);
  e.block -= bl;
  e.hp -= d - bl;
  e.flash = 0.08;
  floatAt(e.x, e.y - e.D.top + 8, String(d - bl), cls);
  if (e.hp <= 0) killEnemy(e);
  else poiseHit(e, d);
  renderEnemies();
}

// ---------- enemies ----------

const ENEMIES = {
  // the crypt's vermin: an ooze that has eaten its fill of the dead, and the bats that roost over them
  slime: { name: tr("부패한 점액", "Rotting Slime"), mod: slimeC, hp: [11, 14], dy: 0, top: 40, grow: 1.25, box: [128, 100, 64, 84], opts: { rot: true, hop: 10, grow: 1.25, palette: ["#050604", "#0e140a", "#1a2612", "#2a3c1a", "#405a22", "#647e30", "#98ac5c"] }, moves: [{ t: "atk", d: 6, nm: tr("덮치기", "Pounce") }, { t: "atk", d: 3, poison: 2, fx: "acid", nm: tr("부식액", "Acid Spit") }, { t: "curse", seal: 1, fx: "acid", nm: tr("끈끈이 점액", "Sticky Ooze") }] },
  bat: { name: tr("흡혈 박쥐", "Vampire Bat"), mod: batC, hp: [7, 9], dy: -36, top: 58, opts: { palette: ["#07050a", "#140e1a", "#261a2c", "#3a2436", "#562e40", "#7a3e52", "#a45a6a"] }, moves: [{ t: "atk", d: 3, n: 2, nm: tr("연속 할퀴기", "Claw Flurry") }, { t: "atk", d: 5, drain: 1, nm: tr("흡혈 물기", "Draining Bite") }, { t: "atk", d: 5, fast: true, nm: tr("급강하", "Dive") }] },
  // the tower's dead and its faithful, built on the same skeleton as the heroes (foes.js)
  skel: { name: tr("해골 병사", "Skeleton Soldier"), rig: { style: "blade", build: "bone", size: 1.15, skin: "skel" }, hp: [14, 17], dy: 0, moves: [{ t: "atk", d: 6, nm: tr("녹슨 검", "Rusty Sword") }, { t: "def", b: 7, nm: tr("방패 들기", "Raise Shield") }, { t: "atk", d: 3, n: 2, nm: tr("연속 베기", "Double Cut") }, { t: "atk", d: 4, weak: 1, nm: tr("방패 밀치기", "Shield Shove") }] },
  ghoul: { name: tr("구울", "Ghoul"), rig: { style: "claw", build: "gaunt", size: 1.2, skin: "ghoul" }, hp: [15, 18], dy: 0, moves: [{ t: "atk", d: 3, n: 2, nm: tr("썩은 손톱", "Rotten Claws") }, { t: "atk", d: 4, poison: 3, nm: tr("썩은 이빨", "Rotten Fangs") }, { t: "buff", str: 2, nm: tr("굶주린 광기", "Hungry Frenzy") }, { t: "atk", d: 5, drain: 1, nm: tr("살점 뜯기", "Flesh Rend") }] },
  cultist: { name: tr("광신도", "Cultist"), rig: { style: "cast", build: "robe", size: 1.08, skin: "cultist" }, hp: [16, 19], dy: 0, moves: [{ t: "atk", d: 8, fx: "zap", nm: tr("피의 화살", "Blood Bolt") }, { t: "curse", weak: 2, nm: tr("저주의 주문", "Hex") }, { t: "atk", d: 5, wound: 1, nm: tr("저주받은 단검", "Cursed Dagger") }, { t: "heal", healP: 0.18, all: true, nm: tr("어둠의 의식", "Dark Rite") }] },
  wraith: { name: tr("망령", "Wraith"), rig: { style: "haunt", build: "shroud", size: 1.12, skin: "wraith" }, hp: [17, 20], dy: 0, moves: [{ t: "atk", d: 7, nm: tr("망자의 손톱", "Dead Man's Nails") }, { t: "curse", weak: 2, vuln: 1, nm: tr("울부짖음", "Wail") }, { t: "atk", d: 3, n: 3, fx: "zap", drain: 1, nm: tr("영혼 흡수", "Soul Drain") }, { t: "ghost", dur: 2.6, nm: tr("실체 소멸", "Fade Out") }] },
  snake: { name: tr("독뱀", "Viper"), mod: snakeC, hp: [13, 16], dy: 0, top: 38, flip: true, opts: { rear: true }, moves: [{ t: "atk", d: 4, poison: 3, nm: tr("독니", "Venom Fang") }, { t: "def", b: 6, thorns: 3, dur: 2.5, nm: tr("독가시 똬리", "Spiked Coil") }, { t: "atk", d: 6, fast: true, nm: tr("기습", "Snap Strike") }] },
  eye: { name: tr("감시자의 눈", "Watcher's Eye"), mod: eyeC, hp: [20, 24], dy: 0, top: 78, moves: [{ t: "atk", d: 9, fx: "zap", nm: tr("눈빛 광선", "Eye Beam") }, { t: "curse", vuln: 2, nm: tr("꿰뚫는 시선", "Piercing Gaze") }, { t: "curse", sap: 2, nm: tr("정신 흡수", "Mind Drain") }] },
  skull: { name: tr("불타는 해골", "Burning Skull"), mod: skullC, hp: [40, 46], dy: 0, top: 104, elite: true, grow: 1.4, box: [190, 186, 95, 166], breath: [-24, 44], opts: { grow: 1.4, hover: 46 }, moves: [{ t: "atk", d: 11, fx: "breath", nm: tr("불꽃 숨결", "Flame Breath") }, { t: "buff", str: 3, nm: tr("분노의 불길", "Raging Flames") }, { t: "atk", d: 6, n: 2, nm: tr("뼈 연타", "Bone Barrage") }, { t: "thorn", thorns: 4, dur: 3, nm: tr("불꽃 갑옷", "Flame Armor") }, { t: "atk", d: 20, fx: "breath", peril: tr("지옥불 숨결", "Hellfire Breath") }] },
  captain: { name: tr("해골 대장", "Skeleton Captain"), rig: { style: "great", build: "bone", size: 1.5, skin: "captain" }, hp: [42, 48], dy: 0, elite: true, moves: [{ t: "atk", d: 11, nm: tr("녹슨 대검", "Rusty Greatsword") }, { t: "def", b: 12, nm: tr("뼈 갑주", "Bone Plate") }, { t: "atk", d: 5, n: 2, nm: tr("연속 베기", "Double Cut") }, { t: "summon", summon: "skel", nm: tr("망자 소환", "Raise the Dead") }, { t: "atk", d: 20, peril: tr("참수", "Behead") }] },
  knight: { name: tr("저주받은 기사", "Cursed Knight"), rig: { style: "great", build: "plate", size: 1.4, skin: "knight" }, hp: [46, 52], dy: 0, elite: true, moves: [{ t: "atk", d: 12, nm: tr("대검 내려치기", "Greatsword Slam") }, { t: "def", b: 14, thorns: 5, dur: 3, nm: tr("반격 자세", "Counter Stance") }, { t: "atk", d: 6, n: 2, nm: tr("연속 베기", "Double Cut") }, { t: "atk", d: 22, wound: 1, peril: tr("저주받은 일격", "Cursed Strike") }] },
  priest: { name: tr("피의 사제", "Blood Priest"), rig: { style: "cast", build: "robe", size: 1.35, skin: "priest" }, hp: [36, 40], dy: 0, elite: true, moves: [{ t: "atk", d: 4, n: 3, fx: "zap", nm: tr("피의 화살비", "Blood Rain") }, { t: "curse", weak: 2, vuln: 2, nm: tr("피의 계약", "Blood Pact") }, { t: "def", b: 12, nm: tr("피의 장막", "Blood Veil") }, { t: "heal", healP: 0.2, all: true, nm: tr("피의 치유", "Blood Mending") }, { t: "atk", d: 18, fx: "zap", peril: tr("핏빛 폭발", "Blood Burst") }] },
  // the bosses, drawn at full pixel detail in their own bigger canvases
  warden: { name: tr("묘지기", "Gravekeeper"), rig: { style: "reap", build: "brute", size: 2.3, skin: "warden" }, hp: [130, 130], dy: 0, boss: true,
    moves: [{ t: "atk", d: 11, nm: tr("사신의 낫", "Reaper's Scythe") }, { t: "summon", summon: "skel", n: 2, nm: tr("망자 소환", "Raise the Dead") }, { t: "atk", d: 5, n: 3, nm: tr("연속 베어내기", "Reaping Cuts") }, { t: "def", b: 12, str: 2, nm: tr("무덤의 맹세", "Grave Oath") }, { t: "curse", vuln: 1, weak: 1, nm: tr("망자의 종소리", "Death Knell") }, { t: "atk", d: 22, peril: tr("처형", "Execution") }], seq: true,
    rage: [{ t: "atk", d: 4, n: 4, drain: 1, nm: tr("영혼 착취", "Soul Siphon") }, { t: "curse", seal: 2, sap: 1, nm: tr("무덤의 족쇄", "Grave Shackles") }, { t: "summon", summon: "skel", n: 2, nm: tr("망자 소환", "Raise the Dead") }, { t: "atk", d: 13, fast: true, nm: tr("사신의 일섬", "Reaper's Flash") }, { t: "atk", d: 26, peril: tr("대처형", "Grand Execution") }] },
  eyelord: { name: tr("천 개의 눈", "Thousand Eyes"), mod: eyeC, hp: [152, 152], dy: 0, top: 128, grow: 2, box: [184, 176, 92, 164], boss: true, opts: { iris: ["#2a0c0c", "#6a1a1a", "#c22a2a", "#ff5a3a", "#ffd0a0"], hover: 62, grow: 2, brood: 9, slit: true },
    moves: [{ t: "curse", vuln: 2, weak: 2, nm: tr("천 개의 시선", "Thousand Gazes") }, { t: "atk", d: 5, n: 3, fx: "zap", nm: tr("광선 난사", "Beam Spray") }, { t: "curse", seal: 2, nm: tr("석화의 시선", "Petrifying Gaze") }, { t: "atk", d: 22, fx: "zap", peril: tr("파멸의 시선", "Gaze of Ruin") }, { t: "def", b: 15, str: 3, nm: tr("눈꺼풀 장벽", "Eyelid Wall") }], seq: true,
    rage: [{ t: "summon", summon: "eye", nm: tr("눈알 분열", "Spawn Eye") }, { t: "atk", d: 4, n: 5, fx: "zap", nm: tr("광선 폭풍", "Beam Storm") }, { t: "curse", sap: 2, seal: 1, nm: tr("정신 붕괴", "Mind Shatter") }, { t: "ghost", dur: 2.4, nm: tr("눈 감기", "Closed Eyes") }, { t: "atk", d: 26, fx: "zap", peril: tr("파멸의 시선", "Gaze of Ruin") }] },
  boss: { name: tr("해골 군주", "Skull Lord"), mod: skullC, hp: [135, 135], dy: 0, top: 132, grow: 2, box: [240, 214, 120, 200], breath: [-30, 40], boss: true, opts: { palette: ["#1a0a2e", "#3b1269", "#6a22b0", "#9b45e6", "#c27bff", "#e2b8ff", "#ffffff"], grow: 2, hover: 54, crown: true },
    moves: [{ t: "atk", d: 13, fx: "breath", nm: tr("망령의 숨결", "Wraith Breath") }, { t: "summon", summon: "bat", n: 2, nm: tr("박쥐 떼", "Bat Swarm") }, { t: "atk", d: 6, n: 3, nm: tr("해골 연타", "Skull Barrage") }, { t: "def", b: 14, str: 3, nm: tr("뼈 갑옷", "Bone Armor") }, { t: "curse", vuln: 2, weak: 2, nm: tr("죽음의 저주", "Death Curse") }, { t: "atk", d: 26, fx: "breath", peril: tr("멸망의 불길", "Flames of Doom") }], seq: true,
    rage: [{ t: "atk", d: 7, n: 2, fx: "breath", drain: 1, nm: tr("영혼 불꽃", "Soulfire") }, { t: "thorn", thorns: 6, dur: 3.5, b: 10, nm: tr("지옥불 갑옷", "Hellfire Armor") }, { t: "curse", wound: 2, weak: 2, nm: tr("파멸의 저주", "Curse of Ruin") }, { t: "atk", d: 5, n: 4, nm: tr("해골 폭풍", "Skull Storm") }, { t: "atk", d: 30, fx: "breath", peril: tr("멸망의 불길", "Flames of Doom") }] },
  // the fourth act's master: a giant knight sheathed in ice, a frozen greatsword, cold that locks the hands
  frost: { name: tr("서리 군주", "Frost Tyrant"), rig: { style: "great", build: "plate", size: 2.3, skin: "frost" }, hp: [150, 150], dy: 0, boss: true,
    moves: [{ t: "atk", d: 14, nm: tr("빙결 대검", "Frozen Greatsword") }, { t: "curse", seal: 2, weak: 1, nm: tr("얼음 족쇄", "Ice Shackles") }, { t: "atk", d: 6, n: 3, nm: tr("빙인 연참", "Ice Blade Flurry") }, { t: "def", b: 16, thorns: 5, dur: 3, nm: tr("빙벽 갑주", "Glacier Plate") }, { t: "summon", summon: "wraith", nm: tr("서리 망령", "Frost Wraith") }, { t: "atk", d: 15, fast: true, nm: tr("빙창 돌격", "Ice Lance Charge") }, { t: "atk", d: 28, peril: tr("절대 영도", "Absolute Zero") }], seq: true,
    rage: [{ t: "atk", d: 5, n: 4, nm: tr("눈보라 연격", "Blizzard Barrage") }, { t: "curse", sap: 2, vuln: 2, nm: tr("혹한의 숨결", "Breath of Winter") }, { t: "thorn", thorns: 7, dur: 3.5, b: 14, nm: tr("서리 갑옷", "Rime Armor") }, { t: "atk", d: 16, fast: true, nm: tr("빙창 돌격", "Ice Lance Charge") }, { t: "summon", summon: "wraith", n: 2, nm: tr("서리 망령", "Frost Wraith") }, { t: "atk", d: 33, wound: 1, peril: tr("빙하 붕괴", "Glacier Collapse") }] },
  // the tower's last master, on its ruined throne: a crowned king of the dead who floats in a shroud of night
  lich: { name: tr("폐허의 왕", "The Ruined King"), rig: { style: "haunt", build: "shroud", size: 2.3, skin: "lich" }, hp: [150, 150], dy: 0, boss: true,
    moves: [{ t: "atk", d: 8, n: 2, fx: "zap", nm: tr("공허의 손톱", "Void Talons") }, { t: "curse", vuln: 2, weak: 2, nm: tr("몰락의 선고", "Sentence of Ruin") }, { t: "summon", summon: "wraith", nm: tr("망령 군단", "Wraith Legion") }, { t: "atk", d: 4, n: 4, fx: "zap", drain: 1, nm: tr("영혼 수확", "Soul Harvest") }, { t: "def", b: 18, str: 3, nm: tr("폐허의 왕관", "Crown of Ruin") }, { t: "ghost", dur: 2.6, nm: tr("공허 속으로", "Into the Void") }, { t: "atk", d: 30, fx: "zap", peril: tr("폐허의 심판", "Judgment of Ruin") }], seq: true,
    rage: [{ t: "atk", d: 5, n: 5, fx: "zap", nm: tr("공허 폭풍", "Void Storm") }, { t: "curse", seal: 2, sap: 2, wound: 1, nm: tr("왕의 저주", "The King's Curse") }, { t: "atk", d: 16, fast: true, nm: tr("순간 강림", "Sudden Descent") }, { t: "thorn", thorns: 7, dur: 3, b: 16, nm: tr("공허의 장막", "Veil of the Void") }, { t: "summon", summon: "wraith", nm: tr("망령 군단", "Wraith Legion") }, { t: "atk", d: 36, fx: "zap", peril: tr("탑의 붕괴", "Fall of the Tower") }] },
  // a treasure that won't fight: it flees when its gauge fills, and drops a fortune if caught
  goldbat: { name: tr("황금 박쥐", "Golden Bat"), mod: batC, hp: [15, 18], dy: -40, top: 58, treasure: true, opts: { palette: ["#2a1a04", "#5c3a08", "#9a6a10", "#d8a020", "#ffd24a", "#ffeaa0", "#fffbe8"], eyes: ["#5c3a08", "#fff6c8", "#ffffff", "#ffffff"] }, moves: [{ t: "flee", nm: tr("도망", "Flee") }] },
};
// ---------- the demon tower's monsters ----------
// demons of their own (sprites from free CC0 packs, recoloured: see demonfx.js) and the tower's own monsters reborn
// in hellfire; everyone here hits harder and stands longer than their kin below (see DEMON_K)
{
  const E = ENEMIES, imp = (look, k = 1) => ({ art: "imp", k, look });
  Object.assign(ENEMIES, {
    imp: { name: tr("하급 악마", "Lesser Demon"), spr: imp("red"), hp: [16, 19], dy: 0, demon: true,
      moves: [{ t: "atk", d: 7, nm: tr("지옥 발톱", "Hell Claws") }, { t: "atk", d: 3, n: 3, nm: tr("광란의 할퀴기", "Frenzied Rake") }, { t: "atk", d: 5, poison: 3, fx: "zap", nm: tr("유황 불씨", "Brimstone Ember") }, { t: "buff", str: 2, nm: tr("악마의 웃음", "Demonic Cackle") }] },
    fiend: { name: tr("심연 악마", "Abyssal Fiend"), spr: imp("abyss"), hp: [18, 21], dy: 0, demon: true, aura: hex("#8a3aff") >>> 0,
      moves: [{ t: "atk", d: 8, drain: 1, nm: tr("심연의 손아귀", "Abyssal Grasp") }, { t: "curse", weak: 2, sap: 1, nm: tr("공허의 속삭임", "Void Whisper") }, { t: "atk", d: 4, n: 2, fast: true, nm: tr("그림자 습격", "Shadow Pounce") }, { t: "ghost", dur: 2.2, nm: tr("심연 잠행", "Abyss Walk") }] },
    ashimp: { name: tr("잿빛 악마", "Ash Demon"), spr: imp("ash"), hp: [20, 24], dy: 0, demon: true, breath: [-2, 38],
      moves: [{ t: "atk", d: 9, fx: "breath", nm: tr("잿불 숨결", "Cinder Breath") }, { t: "def", b: 10, thorns: 3, dur: 2.5, nm: tr("재의 갑옷", "Ash Armour") }, { t: "atk", d: 5, n: 2, wound: 1, nm: tr("그을린 발톱", "Scorched Talons") }, { t: "curse", vuln: 2, nm: tr("재 뿌리기", "Ash Cloud") }] },
    hskel: { ...E.skel, name: tr("지옥 해골병", "Hell Skeleton"), rig: { ...E.skel.rig, skin: "hskel" }, hp: [16, 19], demon: true,
      moves: [{ t: "atk", d: 7, nm: tr("불타는 검", "Burning Blade") }, { t: "def", b: 8, nm: tr("흑철 방패", "Blackiron Shield") }, { t: "atk", d: 4, n: 2, nm: tr("불꽃 연참", "Flame Cuts") }, { t: "atk", d: 5, poison: 2, nm: tr("지옥불 베기", "Hellfire Slash") }] },
    hghoul: { ...E.ghoul, name: tr("불타는 구울", "Burning Ghoul"), rig: { ...E.ghoul.rig, skin: "hghoul" }, hp: [17, 20], demon: true,
      moves: [{ t: "atk", d: 4, n: 2, nm: tr("불타는 손톱", "Burning Claws") }, { t: "atk", d: 5, poison: 4, nm: tr("유황 이빨", "Sulphur Fangs") }, { t: "buff", str: 3, nm: tr("불타는 허기", "Burning Hunger") }, { t: "atk", d: 6, drain: 1, nm: tr("살점 태우기", "Searing Bite") }] },
    hcult: { ...E.cultist, name: tr("악마 숭배자", "Demon Worshipper"), rig: { ...E.cultist.rig, skin: "hcult" }, hp: [18, 21], demon: true, aura: hex("#a83aff") >>> 0,
      moves: [{ t: "atk", d: 9, fx: "zap", nm: tr("지옥불 화살", "Hellfire Bolt") }, { t: "curse", weak: 2, vuln: 1, nm: tr("악마의 낙인", "Demon Brand") }, { t: "heal", healP: 0.2, all: true, nm: tr("피의 제물", "Blood Offering") }, { t: "summon", summon: "imp", nm: tr("악마 소환", "Summon Demon") }] },
    hwraith: { ...E.wraith, name: tr("지옥 망령", "Hell Wraith"), rig: { ...E.wraith.rig, skin: "hwraith" }, hp: [19, 22], demon: true,
      moves: [{ t: "atk", d: 8, nm: tr("불타는 손길", "Burning Touch") }, { t: "curse", weak: 2, vuln: 1, nm: tr("지옥의 비명", "Hellish Shriek") }, { t: "atk", d: 3, n: 3, fx: "zap", drain: 1, nm: tr("영혼 태우기", "Soulburn") }, { t: "ghost", dur: 2.6, nm: tr("연기 속으로", "Into the Smoke") }] },
    hbat: { ...E.bat, name: tr("지옥 박쥐", "Hellbat"), hp: [9, 11], demon: true, opts: { palette: ["#0a0204", "#2a0806", "#5a1008", "#8a1c0a", "#c4380e", "#f06a1a", "#ffb040"], eyes: ["#5a1008", "#ffe060", "#ffffff", "#ffffff"] },
      moves: [{ t: "atk", d: 4, n: 2, nm: tr("불꽃 할퀴기", "Flame Claws") }, { t: "atk", d: 6, drain: 1, nm: tr("흡혈 불꽃", "Draining Bite") }, { t: "atk", d: 6, fast: true, nm: tr("화염 급강하", "Fire Dive") }] },
    heye: { ...E.eye, name: tr("지옥의 감시자", "Hell Watcher"), hp: [22, 26], demon: true, opts: { palette: ["#000000", "#100608", "#261014", "#401c20", "#5e2c2a", "#8a4a40"], flesh: ["#0e0406", "#2a0c0c", "#4a1410", "#7a2414", "#b0401a"], iris: ["#1a0400", "#6a1000", "#c02a08", "#ff6a1a", "#fff0a0"] },
      moves: [{ t: "atk", d: 10, fx: "zap", nm: tr("업화 광선", "Hellfire Beam") }, { t: "curse", vuln: 2, weak: 1, nm: tr("불타는 시선", "Burning Gaze") }, { t: "curse", seal: 1, sap: 1, nm: tr("정신 소각", "Mind Burn") }] },
    // the elites: a greater demon, two basilisks and a knight of hell
    greater: { name: tr("대악마", "Greater Demon"), spr: imp("blood", 2), hp: [52, 58], dy: 0, elite: true, demon: true, breath: [-2, 76],
      moves: [{ t: "atk", d: 13, nm: tr("대악마의 일격", "Greater Blow") }, { t: "atk", d: 6, n: 2, nm: tr("지옥 연격", "Hell Combo") }, { t: "buff", str: 3, nm: tr("피의 포효", "Blood Roar") }, { t: "summon", summon: "imp", nm: tr("졸개 소환", "Call Minion") }, { t: "atk", d: 24, fx: "breath", peril: tr("지옥문 개방", "Gate of Hell") }] },
    basilisk: { name: tr("지옥 바실리스크", "Hell Basilisk"), spr: { art: "basilisk", k: 1.5, look: "brim" }, hp: [50, 56], dy: 0, elite: true, demon: true,
      moves: [{ t: "atk", d: 6, poison: 3, nm: tr("독 물기", "Venom Bite") }, { t: "curse", seal: 2, nm: tr("석화의 눈빛", "Petrifying Glare") }, { t: "def", b: 14, thorns: 4, dur: 3, nm: tr("가시 비늘", "Spined Scales") }, { t: "atk", d: 4, n: 3, fast: true, nm: tr("꼬리 채찍", "Tail Lash") }, { t: "atk", d: 22, fx: "acid", peril: tr("석화 독액", "Petrifying Venom") }] },
    basilisk2: { name: tr("심연 바실리스크", "Abyss Basilisk"), spr: { art: "basilisk2", k: 1.5, look: "void" }, hp: [54, 60], dy: 0, elite: true, demon: true, aura: hex("#8a3aff") >>> 0,
      moves: [{ t: "atk", d: 8, drain: 1, nm: tr("심연 물기", "Abyss Bite") }, { t: "curse", seal: 1, vuln: 2, nm: tr("공허의 눈빛", "Void Glare") }, { t: "ghost", dur: 2.4, nm: tr("심연 잠수", "Abyss Dive") }, { t: "atk", d: 4, n: 4, nm: tr("꼬리 난타", "Tail Flurry") }, { t: "atk", d: 24, fx: "zap", peril: tr("심연 광선", "Abyss Beam") }] },
    hknight: { ...E.knight, name: tr("지옥 기사", "Hell Knight"), rig: { ...E.knight.rig, skin: "hknight" }, hp: [50, 56], demon: true,
      moves: [{ t: "atk", d: 13, nm: tr("업화의 대검", "Inferno Greatsword") }, { t: "def", b: 15, thorns: 6, dur: 3, nm: tr("지옥불 자세", "Hellfire Stance") }, { t: "atk", d: 7, n: 2, nm: tr("불꽃 연참", "Flame Cuts") }, { t: "curse", wound: 1, weak: 1, nm: tr("낙인 찍기", "Branding") }, { t: "atk", d: 24, wound: 1, peril: tr("지옥 처형", "Hell's Execution") }] },
    // the demon tower's five masters
    dwarden: { ...E.warden, name: tr("지옥의 묘지기", "Hell's Gravekeeper"), rig: { ...E.warden.rig, skin: "hwarden" }, hp: [140, 140], demon: true,
      moves: [{ t: "atk", d: 12, nm: tr("업화의 낫", "Inferno Scythe") }, { t: "summon", summon: "hskel", n: 2, nm: tr("지옥 망자 소환", "Raise the Damned") }, { t: "atk", d: 5, n: 3, nm: tr("불꽃 베어내기", "Burning Reap") }, { t: "def", b: 13, str: 2, nm: tr("지옥의 맹세", "Hell's Oath") }, { t: "curse", vuln: 1, weak: 1, seal: 1, nm: tr("지옥의 종소리", "Hell's Bell") }, { t: "atk", d: 24, peril: tr("업화 처형", "Inferno Execution") }],
      rage: [{ t: "atk", d: 4, n: 4, drain: 1, nm: tr("영혼 소각", "Soul Burn") }, { t: "curse", seal: 2, sap: 1, nm: tr("불타는 족쇄", "Burning Shackles") }, { t: "summon", summon: "hskel", n: 2, nm: tr("지옥 망자 소환", "Raise the Damned") }, { t: "atk", d: 14, fast: true, nm: tr("사신의 불꽃", "Reaper's Flame") }, { t: "atk", d: 28, peril: tr("지옥 대처형", "Grand Execution") }] },
    deyelord: { ...E.eyelord, name: tr("업화의 눈", "Eye of Hellfire"), hp: [160, 160], demon: true, opts: { ...E.eyelord.opts, palette: ["#000000", "#100608", "#261014", "#401c20", "#5e2c2a", "#8a4a40"], flesh: ["#0e0406", "#2a0c0c", "#4a1410", "#7a2414", "#b0401a"], iris: ["#2a0c04", "#7a2a08", "#d0560e", "#ffa030", "#fff0b0"] },
      moves: [{ t: "curse", vuln: 2, weak: 2, nm: tr("불타는 천 개의 시선", "Thousand Burning Gazes") }, { t: "atk", d: 5, n: 3, fx: "zap", poison: 1, nm: tr("업화 난사", "Hellfire Spray") }, { t: "curse", seal: 2, sap: 1, nm: tr("재가 되는 시선", "Gaze of Ashes") }, { t: "atk", d: 24, fx: "zap", peril: tr("멸각의 시선", "Gaze of Annihilation") }, { t: "def", b: 16, str: 3, nm: tr("불꽃 눈꺼풀", "Burning Lids") }],
      rage: [{ t: "summon", summon: "heye", nm: tr("불타는 눈알 분열", "Spawn Hell Watcher") }, { t: "atk", d: 4, n: 5, fx: "zap", nm: tr("업화 폭풍", "Hellfire Storm") }, { t: "curse", sap: 2, seal: 1, wound: 1, nm: tr("정신 연소", "Mind Blaze") }, { t: "ghost", dur: 2.4, nm: tr("불꽃 속으로", "Into the Flames") }, { t: "atk", d: 28, fx: "zap", peril: tr("멸각의 시선", "Gaze of Annihilation") }] },
    dboss: { ...E.boss, name: tr("지옥불 해골 군주", "Hellfire Skull Lord"), hp: [150, 150], demon: true, opts: { ...E.boss.opts, palette: ["#1a0604", "#4a1006", "#8a2008", "#c84010", "#f07a20", "#ffc060", "#fffbe0"] },
      moves: [{ t: "atk", d: 14, fx: "breath", nm: tr("유황의 숨결", "Brimstone Breath") }, { t: "summon", summon: "hbat", n: 2, nm: tr("지옥 박쥐 떼", "Hellbat Swarm") }, { t: "atk", d: 6, n: 3, nm: tr("불타는 해골 연타", "Burning Skull Barrage") }, { t: "thorn", thorns: 5, dur: 3, b: 12, nm: tr("지옥불 갑옷", "Hellfire Armour") }, { t: "curse", vuln: 2, weak: 2, nm: tr("유황의 저주", "Brimstone Curse") }, { t: "atk", d: 28, fx: "breath", peril: tr("유황 대폭발", "Brimstone Eruption") }],
      rage: [{ t: "atk", d: 7, n: 2, fx: "breath", drain: 1, nm: tr("영혼 업화", "Soul Inferno") }, { t: "buff", str: 4, nm: tr("타오르는 분노", "Blazing Wrath") }, { t: "curse", wound: 2, weak: 2, nm: tr("멸망의 낙인", "Brand of Ruin") }, { t: "atk", d: 5, n: 4, nm: tr("해골 화염폭풍", "Skull Firestorm") }, { t: "atk", d: 32, fx: "breath", peril: tr("유황 대폭발", "Brimstone Eruption") }] },
    dfrost: { ...E.frost, name: tr("업화 군주", "Inferno Tyrant"), rig: { ...E.frost.rig, skin: "hfrost" }, hp: [165, 165], demon: true,
      moves: [{ t: "atk", d: 15, nm: tr("업화 대검", "Inferno Greatsword") }, { t: "curse", seal: 2, weak: 1, nm: tr("불타는 족쇄", "Burning Shackles") }, { t: "atk", d: 6, n: 3, nm: tr("화염 연참", "Flame Flurry") }, { t: "def", b: 17, thorns: 6, dur: 3, nm: tr("용암 갑주", "Lava Plate") }, { t: "summon", summon: "hwraith", nm: tr("지옥 망령 소환", "Summon Hell Wraith") }, { t: "atk", d: 16, fast: true, nm: tr("화염 돌격", "Flame Charge") }, { t: "atk", d: 30, peril: tr("업화 붕괴", "Inferno Collapse") }],
      rage: [{ t: "atk", d: 5, n: 4, nm: tr("화염 폭풍 연격", "Firestorm Barrage") }, { t: "curse", sap: 2, vuln: 2, nm: tr("열사의 숨결", "Scorching Breath") }, { t: "thorn", thorns: 8, dur: 3.5, b: 15, nm: tr("화산 갑옷", "Volcanic Armour") }, { t: "atk", d: 17, fast: true, nm: tr("화염 돌격", "Flame Charge") }, { t: "summon", summon: "hwraith", n: 2, nm: tr("지옥 망령 소환", "Summon Hell Wraith") }, { t: "atk", d: 35, wound: 1, peril: tr("화산 대붕괴", "Volcanic Collapse") }] },
    demonking: { name: tr("마왕", "The Demon King"), spr: imp("king", 2.5), hp: [170, 170], dy: 0, boss: true, demon: true, breath: [-2, 94],
      moves: [{ t: "atk", d: 15, nm: tr("마왕의 일격", "The King's Blow") }, { t: "curse", vuln: 2, weak: 2, nm: tr("멸망의 선고", "Doom Decree") }, { t: "summon", summon: "fiend", nm: tr("심연의 군단", "Abyssal Legion") }, { t: "atk", d: 5, n: 4, fx: "zap", drain: 1, nm: tr("영혼 착취", "Soul Reaping") }, { t: "def", b: 18, str: 3, nm: tr("마왕의 위엄", "Majesty") }, { t: "ghost", dur: 2.4, nm: tr("어둠 속으로", "Into the Dark") }, { t: "atk", d: 32, fx: "breath", peril: tr("지옥 강림", "Hell Descends") }],
      rage: [{ t: "atk", d: 6, n: 5, fx: "zap", nm: tr("업화 폭풍", "Inferno Storm") }, { t: "curse", seal: 2, sap: 2, wound: 1, nm: tr("마왕의 저주", "The King's Curse") }, { t: "atk", d: 18, fast: true, nm: tr("마왕 강림", "Sudden Wrath") }, { t: "thorn", thorns: 8, dur: 3, b: 18, nm: tr("지옥불 장막", "Hellfire Veil") }, { t: "summon", summon: "imp", n: 2, nm: tr("악마 소환", "Summon Demons") }, { t: "atk", d: 40, fx: "breath", peril: tr("세계의 종말", "End of the World") }] },
  });
  for (const id of ["dwarden", "deyelord", "dboss", "dfrost", "demonking"]) ENEMIES[id].seq = true;
}
// a rig monster's height, its canvas and how big it stands, from its poses (a sprite monster's from its frames)
for (const D of Object.values(ENEMIES)) if (D.rig) { D.top = rigTop(D.rig); D.grow = D.rig.size; } else if (D.spr) { D.top = sprTop(D.spr); D.grow = D.spr.k || 1; }
for (const [id, D] of Object.entries(ENEMIES)) { D.moves.forEach((m, i) => (m.key = `${id}:${i}`)); (D.rage || []).forEach((m, i) => (m.key = `${id}:r${i}`, (m.rage = true))); }
const BOSSES = ["boss", "warden", "eyelord", "frost", "lich"];
// a run climbs five acts of ten floors, fifty in all, with a boss at the top of each, every act harder than the last
// and the last two cruel (the daily challenge is a single act); the Ruined King waits on the fiftieth floor
const ACTS = [
  { name: tr("지하 묘지", "The Catacombs"), boss: "warden" },
  { name: tr("저주받은 회랑", "The Cursed Halls"), boss: "eyelord" },
  { name: tr("탑의 심장", "The Tower's Heart"), boss: "boss" },
  { name: tr("얼어붙은 첨탑", "The Frozen Spire"), boss: "frost" },
  { name: tr("폐허의 왕좌", "The Ruined Throne"), boss: "lich" },
];
// the demon tower, opened by conquering the tower: fifty floors of its own, five acts, five masters, hotter blows
const DEMON_ACTS = [
  { name: tr("불타는 문", "The Burning Gate"), boss: "dwarden" },
  { name: tr("피의 회랑", "The Blood Corridor"), boss: "deyelord" },
  { name: tr("유황 심장", "The Brimstone Heart"), boss: "dboss" },
  { name: tr("재의 첨탑", "The Ash Spire"), boss: "dfrost" },
  { name: tr("마왕의 옥좌", "The Demon King's Throne"), boss: "demonking" },
];
const actsOf = () => (R && R.demon ? DEMON_ACTS : ACTS);
// how much harder the demon tower is than the tower: health, blows, speed (and the souls and coins it pays)
const DEMON_K = { hp: 1.5, boss: 1.35, dmg: 1.22, spd: 1.08, souls: 1.6, coins: 1.5 };
const actOf = (f) => Math.floor(Math.max(0, f - 1) / 10);
const runTop = () => (R.daily ? 10 : ACTS.length * 10);
const bossFor = (seg) => (R.daily || seg >= ACTS.length ? pick(BOSSES) : actsOf()[seg].boss);
const actName = (f) => { const A_ = actsOf(), a = Math.min(actOf(f), A_.length - 1); return tr(`${a + 1}막 · ${A_[a].name}`, `Act ${a + 1} · ${A_[a].name}`); };
// a monster's own canvas [w, h, origin x, origin y]: its module's, or the bigger one a grown boss brings
const boxOf = (D) => D.box || (D.box = D.spr ? sprBox(D.spr) : D.rig ? rigBox(D.rig) : [...D.mod.meta.size, ...D.mod.meta.origin]);
// how big it stands, for sizing what bursts and flies off it
const bulk = (D) => D.grow || D.scale || 1;
// who stands in each act's fights: a few gentler ones for its first floors, then the usual run, the hard ones further
// up, and the elites
const ENCOUNTERS = [
  // act 1, the catacombs: the dead and what feeds on them
  {
    easy: [["skel"], ["bat", "bat"], ["slime"], ["skel", "bat"]],
    mid: [["skel", "skel"], ["ghoul"], ["slime", "slime", "bat"], ["ghoul", "bat"], ["skel", "slime"], ["ghoul", "skel"], ["bat", "bat", "skel"], ["slime", "ghoul", "bat"]],
    hard: [["ghoul", "ghoul"], ["skel", "skel", "bat"], ["ghoul", "skel", "slime"], ["snake", "skel"]],
    elite: [["skull"], ["captain"], ["skull", "bat"], ["captain", "bat"]],
  },
  // act 2, the cursed corridor: cultists at their rites, wraiths, serpents and the watching eye
  {
    easy: [["cultist"], ["wraith"], ["snake", "bat"], ["skel", "cultist"]],
    mid: [["cultist", "skel"], ["wraith", "bat"], ["eye"], ["snake", "ghoul"], ["cultist", "wraith"], ["eye", "bat"], ["snake", "snake"], ["ghoul", "cultist", "bat"], ["wraith", "skel", "bat"]],
    hard: [["eye", "wraith", "bat"], ["cultist", "cultist", "ghoul"], ["snake", "snake", "cultist"], ["wraith", "wraith"], ["captain"]],
    elite: [["knight"], ["priest", "bat"], ["priest", "cultist"], ["skull", "wraith"]],
  },
  // act 3, the tower's heart: its knights and priests, and everything it has gathered
  {
    easy: [["cultist", "wraith"], ["skel", "skel", "cultist"], ["ghoul", "ghoul", "bat"]],
    mid: [["knight"], ["wraith", "wraith"], ["cultist", "eye"], ["snake", "wraith", "bat"], ["ghoul", "cultist", "skel"], ["eye", "skel", "skel"], ["priest"], ["captain", "bat"]],
    hard: [["knight", "cultist"], ["eye", "wraith", "cultist"], ["priest", "wraith"], ["skull", "skel"], ["knight", "bat", "bat"], ["captain", "ghoul"]],
    elite: [["knight", "wraith"], ["skull", "cultist"], ["priest", "eye"], ["knight", "skel"], ["captain", "priest"]],
  },
  // act 4, the frozen spire: the tower's guard, its elites standing in its ranks
  {
    easy: [["wraith", "wraith"], ["knight"], ["eye", "cultist"], ["captain", "bat"]],
    mid: [["knight", "wraith"], ["priest", "skel"], ["eye", "eye"], ["captain", "cultist"], ["wraith", "wraith", "bat"], ["skull", "bat"], ["knight", "ghoul"], ["snake", "snake", "wraith"]],
    hard: [["knight", "priest"], ["captain", "wraith", "bat"], ["eye", "eye", "wraith"], ["skull", "knight"], ["priest", "cultist", "cultist"]],
    elite: [["knight", "knight"], ["priest", "skull"], ["captain", "knight"], ["skull", "eye", "bat"], ["priest", "wraith", "wraith"]],
  },
  // act 5, the ruined throne: the king's court, nothing ordinary left in it
  {
    easy: [["knight", "wraith"], ["priest", "skel"], ["captain", "eye"], ["skull", "bat"]],
    mid: [["knight", "priest"], ["skull", "wraith"], ["captain", "cultist", "bat"], ["eye", "eye", "bat"], ["knight", "snake"], ["priest", "wraith"], ["skull", "skel", "skel"]],
    hard: [["knight", "knight"], ["skull", "priest"], ["captain", "knight"], ["eye", "wraith", "wraith"], ["priest", "priest"]],
    elite: [["knight", "knight", "bat"], ["skull", "skull"], ["priest", "knight", "cultist"], ["captain", "skull"], ["knight", "priest", "eye"]],
  },
];
// the demon tower's fights, act by act: demons from the first floor, the tower's monsters burning among them, and
// every elite a big one
const DEMON_ENC = [
  // the burning gate: lesser demons, burning bones and their bats
  {
    easy: [["imp"], ["hskel"], ["hbat", "hbat"], ["imp", "hbat"]],
    mid: [["imp", "imp"], ["hskel", "hskel"], ["hghoul", "hbat"], ["imp", "hskel"], ["hghoul", "imp"], ["hbat", "hbat", "hskel"]],
    hard: [["imp", "imp", "hbat"], ["hghoul", "hghoul"], ["hskel", "hskel", "imp"], ["fiend", "hbat"]],
    elite: [["greater"], ["hknight"], ["basilisk"]],
  },
  // the blood corridor: the worshippers at their rites, fiends of the abyss, wraiths in the smoke
  {
    easy: [["hcult"], ["fiend"], ["hwraith"], ["imp", "hcult"]],
    mid: [["hcult", "imp"], ["fiend", "hbat"], ["hwraith", "hskel"], ["hcult", "hwraith"], ["fiend", "imp"], ["hghoul", "hcult", "hbat"], ["hwraith", "hwraith"]],
    hard: [["fiend", "fiend"], ["hcult", "hcult", "imp"], ["hwraith", "fiend", "hbat"], ["heye", "hcult"]],
    elite: [["greater", "hbat"], ["basilisk"], ["hknight", "imp"], ["basilisk2"]],
  },
  // the brimstone heart: ash demons and the watchers
  {
    easy: [["ashimp"], ["heye"], ["fiend", "hbat"]],
    mid: [["ashimp", "imp"], ["heye", "hcult"], ["fiend", "hwraith"], ["ashimp", "hskel", "hbat"], ["heye", "heye"], ["hknight"]],
    hard: [["ashimp", "ashimp"], ["heye", "fiend", "hbat"], ["hknight", "hcult"], ["greater"]],
    elite: [["greater", "imp"], ["basilisk2"], ["hknight", "fiend"], ["skull", "ashimp"], ["basilisk", "hbat"]],
  },
  // the ash spire: the elites stand in the ranks now
  {
    easy: [["ashimp", "hwraith"], ["hknight"], ["heye", "fiend"]],
    mid: [["ashimp", "fiend"], ["hknight", "imp"], ["heye", "heye", "hbat"], ["greater"], ["hwraith", "hwraith", "hcult"], ["ashimp", "ashimp", "hbat"]],
    hard: [["hknight", "ashimp"], ["greater", "hbat"], ["fiend", "fiend", "ashimp"], ["basilisk"]],
    elite: [["greater", "fiend"], ["basilisk2", "hbat"], ["hknight", "hknight"], ["basilisk", "imp"]],
  },
  // the Demon King's throne
  {
    easy: [["greater"], ["hknight", "imp"], ["ashimp", "fiend"]],
    mid: [["greater", "hbat"], ["hknight", "fiend"], ["ashimp", "ashimp", "heye"], ["basilisk"], ["fiend", "fiend", "imp"]],
    hard: [["greater", "imp"], ["hknight", "ashimp", "hbat"], ["basilisk2", "hbat"], ["heye", "heye", "fiend"]],
    elite: [["greater", "fiend"], ["basilisk2", "imp"], ["hknight", "greater"], ["basilisk", "ashimp"]],
  },
];

// ---------- tiny coroutine scheduler ----------

let waits = [];
const sleep = (s) => new Promise((r) => waits.push({ t: s, r }));
const until = (f) => new Promise((r) => waits.push({ f, r }));
function tickWaits(dt) {
  const keep = [];
  for (const w of waits) {
    if (w.f ? w.f() : (w.t -= dt) <= 0) w.r();
    else keep.push(w);
  }
  waits = keep;
}

// ---------- sound ----------

let AC = null, muted = false;
try { muted = localStorage.getItem("rs-muted") === "1"; } catch {}
const lastS = {};
function snd(name, f, dur, type = "square", vol = 0.05, slide = 1, gap = 0.03) {
  if (muted || !AC) return;
  const now = AC.currentTime;
  if (lastS[name] && now - lastS[name] < gap) return;
  lastS[name] = now;
  const o = AC.createOscillator(), g = AC.createGain();
  o.type = type;
  o.frequency.setValueAtTime(f, now);
  if (slide !== 1) o.frequency.exponentialRampToValueAtTime(Math.max(30, f * slide), now + dur);
  g.gain.setValueAtTime(vol, now);
  g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  o.connect(g).connect(AC.destination);
  o.start(now); o.stop(now + dur + 0.02);
}
function noise(dur = 0.15, vol = 0.08) {
  if (muted || !AC) return;
  const n = Math.floor(AC.sampleRate * dur), buf = AC.createBuffer(1, n, AC.sampleRate), d = buf.getChannelData(0);
  for (let i = 0; i < n; i++) d[i] = (Math.random() * 2 - 1) * (1 - i / n) ** 2;
  const s = AC.createBufferSource(), g = AC.createGain();
  s.buffer = buf; g.gain.value = vol;
  s.connect(g).connect(AC.destination);
  s.start();
}

// ---------- world state ----------

let R = null; // the run
let B = null; // the battle
let scene = "title";
const hero = { x: 96, tx: HOME, act: null, hurtT: 0, flash: 0, ghost: 0, dead: false, poisonFx: null };
let fxs = []; // things that play out on the stage: { update(dt), draw(frame), done(), layer }
// particles: off the blade as it swings, out of every blow by its kind and element, round spells, heals and guards
const SPK = createSparks(() => FLOOR - 1, () => calm.matches, () => !!OPT.fx);
const CARD_EL = { hellblade: "fire", hellpillar: "fire", shadowflame: "shadow", soulrend: "shadow", doom: "shadow", pact: "fire", fireball: "fire", ring: "fire", meteor: "fire", nova: "ice", lance: "ice", icicle: "ice", chain: "shock", clap: "shock", call: "shock", smite: "holy", starfall: "holy", heal: "holy", bulwark: "holy", drain: "shadow", hands: "shadow", scythe: "shadow", plague: "poison", missiles: "arcane", beam: "arcane", stomp: "earth", pound: "earth" };
const SKIN_EL = { char: "fire", ice: "ice", shock: "shock", holy: "holy", shadow: "shadow", curse: "shadow", poison: "poison" };
// a swing bought in the shop lends its element to plain blows
const TRAIL_EL = { fire: "fire", ice: "ice", venom: "poison", bolt: "shock", abyss: "shadow", aurora: "arcane", royal: "holy" };
const HERO_EL = { blade: "holy", mage: "arcane", monk: "fire", archer: "shock", berserker: "fire" };
function elOf(c, h) {
  const e = SKIN_EL[h && h.skin] || CARD_EL[c.id];
  if (e) return e;
  if (c.id === "ult") return HERO_EL[R && R.hero] || "holy";
  if (c.tag === "magic") return "arcane";
  return TRAIL_EL[WORN.t] || "steel";
}
// the swing's particles: those of the look worn, else the move's own brightest colours
const looks = new Map();
function swingLook(c) {
  const T = skinOf(TSKINS, WORN.t);
  if (T.p) return { key: T.id };
  let L = looks.get(c.fx);
  if (!L) {
    const pal = c.fx.meta && c.fx.meta.options && c.fx.meta.options.palette;
    const sp = Array.isArray(pal) && pal.length >= 4 ? pal.slice(-4).reverse() : SPK.PAL.steel;
    looks.set(c.fx, (L = { key: null, sparks: sp, id: "move:" + sp.join() }));
  }
  return L;
}
// where the blade's tip is this frame: the piece of it farthest from his body (its white edge left out, as the
// arcs of the moves are white too)
let TIPSET = null, tipOf = null;
function bladeTip(f) {
  if (tipOf !== WSET) { tipOf = WSET; TIPSET = new Set([...WSET].slice(1)); }
  const C = f.color, w = f.w, cx = Math.round(hero.x), cy = FLOOR - 22;
  const x0 = Math.max(0, cx - 70), x1 = Math.min(w - 1, cx + 110), y0 = Math.max(0, FLOOR - 130), y1 = Math.min(f.h - 1, FLOOR + 2);
  let best = 150, bx = -1, by = 0;
  for (let y = y0; y <= y1; y++) for (let x = x0, i = y * w + x0; x <= x1; x++, i++) {
    const c = C[i];
    if (!c || !TIPSET.has(c >>> 0)) continue;
    const d = (x - cx) * (x - cx) + (y - cy) * (y - cy);
    if (d > best) { best = d; bx = x; by = y; }
  }
  return bx < 0 ? null : [bx, by];
}
const SWINGS = new Set(["slash", "pierce", "blunt"]);
let shakeT = 0, shakeA = 0, ambient = null, fire = null;

function newRun(heroId = "blade", asc = 0, daily = null, demon = false) {
  const H0 = HEROES[heroId];
  demon = !!demon && !daily;
  R = { hero: heroId, ult: 0, asc: daily || demon ? 0 : asc, daily: !!daily, demon, date: daily?.date, mods: daily ? daily.mods : [], floor: 0, deck: [], uid: 1, path: [], wins: 0, elites: 0,
    gold: 40 + META.gold * 40, relics: [], potions: [], revived: false, phoenix: false, boss: pick(BOSSES), st: { combo: 0, hit: 0, clutch: false, won: false }, newAch: [],
    lv: 1, xp: 0, lvUp: 0, sk: {}, lvOffer: null, fever: 0 };
  R.max = H0.max + META.hp * 5 - (A(3) ? 6 : 0) - (M("fragile") ? 20 : 0);
  R.hp = R.max;
  for (const id of H0.deck) R.deck.push({ id, up: M("fragile"), uid: R.uid++ });
  if (A(8)) R.deck.push({ id: "wound", up: false, uid: R.uid++ });
  if (M("rich")) R.gold += 150;
  for (let k = 0; k < (META.potion || 0); k++) R.potions.push(pick(Object.keys(POTIONS)));
  R.boss = bossFor(0);
  // how high the climb stays gentle: a run's five acts (the last two steeper)
  R.calmTo = ACTS.length * 10;
  R.path = makePath();
  META.st.runs++;
  saveMeta();
}
function makePath(seg = 0) {
  // ten floors; each offers a choice of rooms (another ten stack on after every boss, up to the fiftieth)
  const P = [], hoard = M("hoard");
  // relics are found in chests, and chests are rare: one chest room stands somewhere in each act's middle (a
  // hoarder's tower has another early on) and at most one more turns up by luck. A campfire always waits just
  // before the boss; at most one more burns anywhere else. Elites still drop a relic: the brave are paid.
  const chestAt = new Set([ri(5, 7), ...(hoard ? [ri(3, 4)] : [])]);
  let chestX = hoard ? 2 : 1, restX = 1;
  for (let f = 1; f <= 10; f++) {
    if (f === 10) { P.push(["boss"]); continue; }
    if (f === 1) { P.push(seg ? ["fight", "elite", "event"] : ["fight", "fight"]); continue; }
    const o = new Set();
    if (chestAt.has(f)) o.add("treasure");
    if (f === 9) o.add("rest");
    const W8 = { fight: 40, event: 22, elite: f >= 3 ? 14 : 0, shop: f >= 3 ? 11 : 0, rest: f >= 4 && f <= 7 && restX > 0 ? 5 : 0, treasure: f >= 3 && !chestAt.has(f) && chestX > 0 ? (hoard ? 10 : 3) : 0 };
    const want = f >= 3 && Math.random() < 0.45 ? 3 : 2;
    let guard = 0;
    while (o.size < want && guard++ < 50) {
      let r = Math.random() * Object.values(W8).reduce((a, b) => a + b, 0);
      for (const [k, w] of Object.entries(W8)) if ((r -= w) <= 0) { o.add(k); break; }
    }
    if (!o.has("fight") && !o.has("elite") && Math.random() < 0.6) o.add("fight");
    if (o.has("treasure") && !chestAt.has(f)) chestX--;
    if (o.has("rest") && f !== 9) restX--;
    P.push([...o]);
  }
  return P;
}

// ---------- battle ----------
// the fight runs in real time and nobody waits a turn. energy refills and cards come in on their own; each
// monster's gauge fills on its own clock and a full gauge starts its move. a blow is wound up in plain sight (the
// monster draws back and glows hotter), then it lunges or shoots. when to dodge and when to strike is the
// player's call: a monster that has just swung stands open for a moment, and one caught winding up can be
// knocked out of it. one monster swings at a time; a card played while the hero is mid-swing waits its turn.

const RT = { eMax: 5, eEvery: 2.3, dEvery: 1.5, hand: 5, handCap: 7, queue: 2, chain: 3.2, blockT: 3.5, tick: 3, swapCd: 5, comboCap: 6 };
// the dodge: how long the hero slips through blows, how fresh a dodge must be to count as perfect, how soon he
// can go again, the grace given a press on the very instant of a hit, and the counter window a perfect one opens
const DG = { iframe: 0.36, perfect: 0.16, cd: 0.5, grace: 0.07, ctr: 1.4, guard: 0.45 };
const SPD = { slime: 2.7, bat: 2.2, skel: 2.6, ghoul: 2.4, cultist: 3.0, wraith: 2.8, snake: 2.5, eye: 3.1, skull: 2.8, captain: 2.8, knight: 2.9, priest: 2.6, boss: 2.5, warden: 2.7, eyelord: 2.5, frost: 2.6, lich: 2.4, goldbat: 7.5,
  imp: 2.5, fiend: 2.6, ashimp: 2.7, hskel: 2.5, hghoul: 2.3, hcult: 2.9, hwraith: 2.7, hbat: 2.1, heye: 2.9, greater: 2.7, basilisk: 2.6, basilisk2: 2.6, hknight: 2.8, dwarden: 2.6, deyelord: 2.4, dboss: 2.4, dfrost: 2.5, demonking: 2.3 };
// how long each monster draws back before an ordinary blow: the quick ones give less warning
const WIND = { slime: 0.8, bat: 0.55, skel: 0.75, ghoul: 0.6, cultist: 0.85, wraith: 0.7, snake: 0.65, eye: 0.85, skull: 0.85, captain: 0.85, knight: 0.9, priest: 0.8, boss: 0.75, warden: 0.85, eyelord: 0.75, frost: 0.85, lich: 0.75,
  imp: 0.62, fiend: 0.55, ashimp: 0.72, hskel: 0.7, hghoul: 0.55, hcult: 0.8, hwraith: 0.65, hbat: 0.5, heye: 0.8, greater: 0.8, basilisk: 0.72, basilisk2: 0.68, hknight: 0.85, dwarden: 0.8, deyelord: 0.72, dboss: 0.72, dfrost: 0.8, demonking: 0.72 };
const hostile = (m) => m.t === "atk" || m.t === "curse";
const ranged = (m) => m.t === "curse" || m.fx === "zap" || m.fx === "breath" || m.fx === "acid";
let TICK = null; // a test hook, called every battle tick
// past the tenth floor the climb compounds: gently through a run's first three acts, harder through its last two (hard,
// from floor 30: the climb to fifty is for the best); calm, hard and wild are the rates per floor, wild for any floor
// past a run's top (none today: the tower ends at fifty)
const HARD_AT = 30;
function steep(f, calm, wild, hard = calm) {
  if (f <= 10) return 1;
  const top = Math.max(10, (R && R.calmTo) || 10), mid = Math.min(f, top);
  return Math.pow(calm, Math.min(mid, HARD_AT) - 10) * Math.pow(hard, Math.max(0, mid - HARD_AT)) * Math.pow(wild, Math.max(0, f - top));
}
function periodOf(e) {
  const f = R.floor || 1, top = Math.max(10, R.calmTo || 10);
  let k = 1 + Math.min(0.3, f * 0.022) + (f > 10 ? Math.min(0.35, (Math.min(f, top) - 10) * 0.006 + Math.max(0, f - top) * 0.012) : 0);
  // the last two acts of a run come quicker still
  // (the demon tower keeps the old, steeper pace: the tower itself is now the road to it, and a little kinder)
  if (f > HARD_AT && top > HARD_AT) k += R.demon ? Math.min(0.14, (Math.min(f, top) - HARD_AT) * 0.007) : Math.min(0.1, (Math.min(f, top) - HARD_AT) * 0.005);
  if (has("clock")) k *= 0.88;
  if (R.demon) k *= DEMON_K.spd;
  if (e.rage) k *= 1.2;
  // a perilous blow takes longer to gather: the window to cut it off
  return ((SPD[e.id] || 3.6) * (e.intent.peril ? 1.2 : hostile(e.intent) ? 1 : 0.75)) / k;
}
// the wind-up of a blow (the later blows of a flurry come quick), its lunge or shot, and the opening after it
function windT(e, m, i) {
  const f = R.floor || 1;
  // the later blows of a flurry come quick, and past the first floor never on the same beat twice
  let t = i > 0 ? (f > 1 ? rnd(0.3, 0.5) : 0.38) : m.peril ? 1.25 : WIND[e.id] || 0.75;
  // no two wind-ups quite alike: they have to be watched, not counted
  if (i === 0 && !m.peril && f > 1) t *= rnd(0.86, 1.2);
  // elites and bosses (and higher up, anyone) now and then hold a blow a beat longer
  if (i === 0 && !m.peril && Math.random() < (e.D.boss || e.D.elite ? 0.3 : f >= 4 ? 0.16 : 0)) t *= 1.45;
  if (e.rage) t *= 0.85;
  // a quick strike (a dive, a snap) gives barely half the usual warning
  if (i === 0 && m.fast) t *= 0.6;
  // the first floor gives a newcomer longer to read it
  if ((R.floor || 1) <= 1) t *= 1.25;
  return t;
}
const lungeT = (m) => (ranged(m) ? 0.26 : 0.16);
const openT = (e, m) => (m.peril ? 2 : e.D.boss ? 1.1 : 1.4);
const FEVER_T = 6;

function startBattle(kind, forced, lesson = false) {
  flushWipe();
  SPK.clear();
  holdAchToast();
  endCoach();
  if (TUT) tutEnd();
  const f = R.floor;
  // the very first fight is a lesson: one skeleton, taken slowly
  if (!forced && kind === "fight" && !META.st.rt && !META.st.tut && !R.daily && !R.demon) { forced = ["skel"]; lesson = true; }
  const EN = R.demon ? DEMON_ENC : ENCOUNTERS, E = EN[Math.min(actOf(f), EN.length - 1)], fa = ((Math.max(1, f) - 1) % 10) + 1;
  const pool = kind === "boss" ? [[R.boss]] : kind === "elite" ? E.elite : fa <= 3 ? E.easy : fa > 6 && Math.random() < (f > 10 ? 0.4 : 0.25) ? E.hard : E.mid;
  let ids = forced || pick(pool);
  // now and then a golden bat tags along: catch it before it flies off
  const treasure = forced ? forced.includes("goldbat") : kind === "fight" && f >= 2 && ids.length < 3 && Math.random() < 0.13;
  if (treasure && !forced) ids = [...ids, "goldbat"];
  const xs = SLOTS[ids.length];
  buildBG(bgThemeFor(f, kind === "boss"));
  B = {
    kind, tut: lesson, energy: 2, maxE: RT.eMax + (has("prism") ? 1 : 0), eT: 0, drawT: 0, busy: true, live: false, gen: 0, acting: false, cine: false,
    tok: null, tokT: 0, pend: null, commit: false, cutReq: false, dodgeCd: 0, dodgeBuf: 0, ctrT: 0, guardT: 0,
    combo: 0, comboT: 0, seq: [], atkN: 0, gold: 0, queue: [], focus: null, swapT: 0, swapMode: false, tickT: 0, lampT: 0,
    fever: R.fever || 0, feverT: 0, feverMax: FEVER_T, bell: false, lvT: 0, mo: 0, moT: 0, moTop: 0, fat: 0, fatT: 0, perfects: 0, hitsTaken: 0, cutsN: 0,
    hero: { block: 0, blockT: 0, str: 0, weak: 0, vuln: 0, poison: 0 },
    draw: shuffle(R.deck.map((c) => ({ ...c }))), hand: [], discard: [], exhaust: [],
    enemies: ids.map((id, i) => makeEnemy(id, xs[i], f)),
  };
  hero.dead = false; hero.act = null; hero.iT = 0; hero.dAge = 9;
  // he runs in from the left edge; they close in from the right
  hero.tx = HOME; hero.x = Math.max(visL() - 30, HOME - 120);
  B.enemies.forEach((e, i) => (e.lx = 70 + i * 26));
  fxs = [];
  scene = "battle";
  paused = false;
  showScreen(null);
  $("hud").hidden = false;
  if (has("ruby")) B.hero.str += 1;
  if (has("dhorn")) B.hero.str += 2;
  if (has("frost")) for (const e of B.enemies) e.weak += 2;
  if (has("grimoire")) for (const e of B.enemies) e.poison += 3 + (has("venom") ? 2 : 0);
  if (M("toxic")) { for (const e of B.enemies) e.poison += 4; B.hero.poison += 2; }
  if (has("ultgem")) R.ult = Math.max(R.ult, 50);
  B.hero.str += META.str || 0;
  if (META.ult) R.ult = Math.min(100, Math.max(R.ult, 20 * META.ult));
  if (has("orb")) B.energy = B.maxE;
  // they come in half-gathered, so the first blow isn't long in coming (gentler on the first floor)
  for (const e of B.enemies) { e.period = periodOf(e); e.atb = e.D.treasure ? 0 : f <= 1 ? rnd(0, 0.25) : rnd(0.2, 0.5); }
  $("stage").classList.remove("fever");
  for (const e of B.enemies) seeFoe(e);
  for (const c of R.deck) seeCard(c.id);
  buildEnemyUI();
  renderAll();
  updateCombo();
  (async () => {
    const b = B;
    await sleep(0.35);
    if (B !== b) return;
    // the lesson's own bubble opens it: no banner across the plate it points at
    if (!lesson) banner(kind === "boss" ? ENEMIES[R.boss].name : kind === "elite" ? tr("강적 등장", "An elite appears") : treasure ? tr("황금 박쥐 출현!", "A golden bat!") : tr("전투 시작!", "Fight!"), treasure ? "gold" : "");
    if ((META.st.rt || 0) < 2) { META.st.rt = (META.st.rt || 0) + 1; saveMeta(); }
    else if (treasure && (META.st.goldTips || 0) < 2) { META.st.goldTips = (META.st.goldTips || 0) + 1; saveMeta(); coachTip(tr("황금 박쥐", "Golden bat"), tr("게이지가 차면 도망가요! 박쥐를 눌러 목표로 삼고 잡으면 골드를 왕창 줘요", "It flees when its bar fills! Tap the bat to target it, and catch it for a pile of gold")); }
    B.combo = has("drum") ? 3 : has("beads") ? 1 : 0;
    // the war drum's chain waits for the opening hand to be dealt
    if (has("drum")) B.comboT = chainTime() + 3;
    updateCombo();
    if (has("quartz")) gainBlock(10, 7);
    await drawCards(RT.hand + (has("horn") ? 2 : 0));
    if (B !== b) return;
    B.busy = false;
    B.live = true;
    renderAll();
    battleLoop();
    if (b.tut) tutStart(R.practice);
    else if (coachNext) coachTip(...coachNext);
  })();
}
function makeEnemy(id, x, floor) {
  // real-time fights run hot (dodges, staggers, chains), so the tower's monsters are hardier than their turn-based selves
  // (from the second floor on, a little hardier again: the first fight stays a gentle start)
  let hpK = D0(id).boss ? 3.3 * 1.06 * (A(7) ? 1.2 : 1) * (1 + Math.min(2, Math.ceil(floor / 10) - 1) * 0.65 + Math.max(0, Math.ceil(floor / 10) - 3) * (R && R.demon ? 0.4 : 0.33)) : 2.2 * (1 + floor * 0.09) * (floor > 1 ? 1.08 : 1);
  if (R && R.hero) hpK *= (A(1) ? 1.1 : 1) * (A(9) ? 1.1 : 1) * (M("giant") ? 1.3 : 1);
  // (the tower's last two acts thin their crowds' health a little: rests are few now, and the long fights wore climbers down)
  if (R) hpK *= D0(id).boss ? steep(floor, 1.015, 1.045, 1.022) : steep(floor, 1.02, 1.06, R.demon ? 1.03 : 1.026);
  // past the first two floors, every monster is a touch hardier; in the last act, hardier floor by floor
  if (floor >= 3) hpK *= 1.05;
  if (floor > 40) hpK *= 1 + Math.min(10, floor - 40) * (R && R.demon ? 0.01 : 0.005);
  if (R && R.demon) hpK *= D0(id).boss ? DEMON_K.boss : DEMON_K.hp;
  const D = ENEMIES[id], hp = Math.round(ri(D.hp[0], D.hp[1]) * hpK);
  const e = { id, D, x, y: FLOOR + D.dy, hp, max: hp, block: 0, str: 0, weak: 0, vuln: 0, poison: 0, lx: 0, ltx: 0, flash: 0, skin: 0, skinT: 0, dead: false, fade: 1, mi: 0, uid: Math.random() };
  const [bw, bh, bx, by] = boxOf(D);
  e.fx = D.spr ? sprFoe(D.spr, e, [bw, bh, bx, by]) : D.rig ? rigFoe(D.rig, e, [bw, bh, bx, by]) : createFx(D.mod, { x: bx, y: by, flip: !!D.flip, seed: ri(1, 99), ...(D.opts || {}) });
  e.fx.update(rnd(0, 2));
  e.f = createFrame(bw, bh);
  e.moves = D.moves;
  e.mi = D.seq ? 0 : ri(0, D.moves.length - 1);
  if (D.moves[e.mi].peril || !usable(e, D.moves[e.mi], true)) e.mi = 0;
  e.intent = D.moves[e.mi];
  // the gauge to its next move, and its footing: hit it enough and it reels
  e.atb = 0; e.period = 4.6; e.broken = 0; e.breaks = 0; e.poiseT = 0;
  // where it is in its move: charge (gauge filling), ready, wind (winding up), lunge, open (just swung), busy
  e.st = "charge"; e.stT = 0; e.hitI = 0; e.windT = 1; e.lungeT = 1;
  e.poiseMax = e.poise = Math.round(Math.max(10, hp * (D.boss ? 0.35 : D.elite ? 0.5 : 0.7)));
  return e;
}
const alive = () => B.enemies.filter((e) => !e.dead);
const D0 = (id) => ENEMIES[id];
const frontFoe = () => alive().sort((p, q) => p.x - q.x)[0] || null;
function focusFoe() {
  if (!B.focus || B.focus.dead) B.focus = frontFoe();
  return B.focus;
}
const chainTime = () => RT.chain + (has("beads") ? 1.5 : 0) + 0.8 * sk("flow");

// one conductor per battle plays the hero's cards in order; the monsters move on their own (enemyTick)
async function battleLoop() {
  const b = B, my = ++b.gen;
  const on = () => B === b && b.live && b.gen === my;
  while (on()) {
    await until(() => !on() || R.hp <= 0 || !alive().length || (b.queue.length > 0 && !b.commit && !(hero.iT > 0) && !(b.fluster > 0)));
    if (!on()) return;
    if (R.hp <= 0) return die();
    if (!alive().length) return winBattle();
    // (between the wait and here a fluster may have sent the waiting cards back to the hand)
    if (!b.queue.length || b.fluster > 0 || b.commit || hero.iT > 0) continue;
    try {
      await resolveCard(b.queue.shift());
    } catch (err) {
      // a move that breaks must never freeze the fight: drop it, free the hero, and still report it
      if (B === b) { b.acting = false; b.cine = false; b.commit = false; hero.act = null; hero.tx = HOME; renderAll(); }
      setTimeout(() => { throw err; });
    }
  }
}
// a move worth making now: no healing the unhurt, no calling a fourth into the line, no stance already up
function usable(e, m, first = false) {
  if (!B || !B.enemies) return !first || (m.t !== "heal" && m.t !== "summon");
  const live = B.enemies.filter((o) => !o.dead);
  if (m.t === "heal") return live.some((o) => (m.all || o === e) && o.hp < o.max * 0.8);
  if (m.t === "summon") return !first && live.length < 3;
  if (m.t === "thorn" || m.thorns) return !(e.thornT > 0);
  if (m.t === "ghost") return !(e.ghostT > 0);
  return true;
}
function nextIntent(e, mi) {
  if (e.dead) return;
  const L = e.moves || e.D.moves, n = L.length;
  e.mi = mi ?? (e.D.seq ? (e.mi + 1) % n : Math.random() < 0.65 ? (e.mi + 1) % n : ri(0, n - 1));
  // (one it can't use now gives way to the next in line)
  for (let k = 0; mi === undefined && k < n && !usable(e, L[e.mi]); k++) e.mi = (e.mi + 1) % n;
  e.intent = L[e.mi];
  e.fresh = null;
  seeMove(e);
  e.atb = 0;
  // whatever it was in the middle of is dropped
  if (B && B.tok === e) { B.tok = null; B.tokT = 0.3; }
  e.st = "charge";
  e.ltx = 0;
  e.period = periodOf(e);
  if (e.intent.peril) perilWarn(e);
  renderEnemies();
}
// a perilous blow is called out: it winds up slowly, off balance, and can be cut off with a stagger
function perilWarn(e) {
  if (!B || B.kind === "demo") return;
  e.poise = Math.min(e.poise, Math.ceil(e.poiseMax * 0.6));
  addFx(exclaimFx, Math.min(W - 14, e.x + 34), uiTop(e) + 42, { opts: { palette: ["#2a0406", "#5c0a10", "#9a1420", "#e02a30", "#ff5a4a", "#ff9a8a", "#ffe0d8", "#ffffff"] } });
  floatAt(Math.min(W - 60, e.x), uiTop(e) < 60 ? uiTop(e) + 30 : uiTop(e) - 34, tr(`위험! ${e.intent.peril}`, `Danger! ${e.intent.peril}`), "peril");
  snd("peril", 196, 0.5, "sawtooth", 0.05, 0.7);
  setTimeout(() => snd("peril2", 196, 0.5, "sawtooth", 0.05, 0.7), 260);
  if ((META.st.perilTips || 0) < 2) { META.st.perilTips = (META.st.perilTips || 0) + 1; saveMeta(); coachTip(tr("위험 공격!", "Perilous attack!"), tr("아주 아프고 방어도로 못 막아요! 모으는 동안 몰아쳐 그로기로 끊거나, 닿기 직전에 피하세요", "It hurts a lot and block can't stop it! Pile on hits while it charges to stagger it, or dodge just before it lands")); }
}
// a boss at half health loses its temper: stronger, faster, and it goes straight for its worst
function enrage(e) {
  e.rage = true;
  e.str += 2;
  e.skin = SKIN.red; e.skinT = 1.2;
  banner(e.D.rage ? tr(`${e.D.name} 격노! · 2페이즈`, `${e.D.name} enraged! · Phase 2`) : tr(`${e.D.name} 격노!`, `${e.D.name} is enraged!`), "rage");
  shake(0.6, 5);
  slowT = Math.max(slowT, 0.4);
  snd("rage", 110, 0.9, "sawtooth", 0.07, 0.5);
  noise(0.4, 0.09);
  // its second phase: a new set of moves, opening with its worst
  if (e.D.rage) { e.moves = e.D.rage; e.mi = 0; }
  if (!e.broken) {
    const pi = e.moves.findIndex((m) => m.peril);
    if (pi >= 0) nextIntent(e, pi);
    else nextIntent(e, 0);
  }
  e.period = periodOf(e);
  renderEnemies();
}

// ---------- fever: a gauge filled by playing well; full, it bursts into a few seconds of everything at once ----------
function gainFever(n) {
  if (!B || B.kind === "demo" || !B.live || B.feverT > 0 || !alive().length) return;
  B.fever = Math.min(100, B.fever + n * (1 + 0.3 * sk("frenzy")));
  if (B.fever >= 100) startFever();
}
function startFever() {
  questProg("fever");
  B.fever = 100;
  B.fevK = 0;
  B.feverT = B.feverMax = FEVER_T + sk("frenzy");
  banner(tr("피버 타임!", "Fever Time!"), "fever");
  $("stage").classList.add("fever");
  addFx(burstFx, HOME, FLOOR, { opts: { palette: ["#2a0420", "#5c0a44", "#a0207a", "#f0409a", "#ff86c8", "#ffd24a", "#fff4c0", "#ffffff"] } });
  [523, 659, 784, 1046, 1318].forEach((f, i) => setTimeout(() => snd("fv" + i, f, 0.12, "square", 0.04, 1.2), i * 55));
  slowT = Math.max(slowT, 0.3);
  META.st.fevers = (META.st.fevers || 0) + 1;
  saveMeta();
  checkAch();
  if (META.st.fevers <= 2) showTip(tr("피버 타임!", "Fever Time!"), tr("잠깐 동안 에너지가 3배로 차고, 카드가 쏟아지고, 피해가 1.5배! 마구 때리세요", "For a few seconds energy fills 3× faster, cards pour in and damage is ×1.5. Go wild!"), 3500);
  renderAll();
}
function endFever() {
  $("stage").classList.remove("fever");
  if (!B || B.kind === "demo") return;
  B.feverT = 0;
  B.fever = 0;
  if (!B.live) $("fever").hidden = true;
  renderAll();
}

// ---------- momentum (기세): earned by skill alone (perfect dodges and guards, cuts, counters, openings) and lost to a
// blow taken; the higher it runs the harder every card hits, and the fight is graded by it ----------
const MO = { names: ["D", "C", "B", "A", "S"], at: [0, 18, 40, 64, 86], mult: [1, 1.08, 1.16, 1.26, 1.4], hold: 3.2, fall: 3.5 };
const moRank = (v) => { let r = 0; for (let i = 1; i < MO.at.length; i++) if (v >= MO.at[i]) r = i; return r; };
const moMult = () => (B && B.kind !== "demo" && B.queue ? MO.mult[moRank(B.mo || 0)] : 1);
function moGain(n) {
  const b = B;
  if (!b || b.kind === "demo" || !b.queue || (n > 0 && !b.live)) return;
  const r0 = moRank(b.mo || 0);
  b.mo = Math.max(0, Math.min(100, (b.mo || 0) + n));
  if (n > 0) b.moT = 0;
  const r1 = moRank(b.mo);
  if (r1 !== r0) {
    const el = $("mo");
    el.classList.remove("up", "down"); void el.offsetWidth; el.classList.add(r1 > r0 ? "up" : "down");
    if (r1 > r0) {
      snd("mo" + r1, 440 + r1 * 150, 0.14, "square", 0.04, 1.5);
      if (r1 === 4) setTimeout(() => snd("moS", 1568, 0.3, "triangle", 0.05, 1.4), 90);
    }
  }
  if (r1 > (b.moTop || 0)) b.moTop = r1;
  if (r1 > (R.st.moTop || 0)) R.st.moTop = r1;
  if (r1 > (META.st.moTop || 0)) { META.st.moTop = r1; saveMeta(); if (r1 >= 4) checkAch(); }
  renderMo();
}
function renderMo() {
  const el = LV.mo || (LV.mo = $("mo"));
  if (!B || B.kind === "demo" || !B.queue) return;
  const v = B.mo || 0, r = moRank(v), lo = MO.at[r], hi = MO.at[r + 1] ?? 100;
  if (LV.moR !== r) {
    LV.moR = r;
    el.dataset.r = r;
    el.querySelector("b").textContent = MO.names[r];
    el.querySelector("em").textContent = `${tr("피해", "DMG")} +${r ? Math.round((MO.mult[r] - 1) * 100) : 0}%`;
  }
  const m = Math.round(Math.min(1, (v - lo) / Math.max(1, hi - lo)) * 50) / 50;
  if (LV.moM !== m) { LV.moM = m; el.style.setProperty("--m", m); }
}
// a dodge that slipped nothing: the next one comes slower, and a run of them leaves him short of breath
function whiff() {
  const b = B;
  b.fat = Math.min(3, (b.fat || 0) + 1);
  b.fatT = 1.5;
  b.whiffs = (b.whiffs || 0) + 1;
  moGain(-5);
  if (b.fat >= 2) floatAt(hero.x, FLOOR - 84, b.fat >= 3 ? tr("숨이 차요!", "Out of breath!") : tr("헛회피", "Wasted dodge"), "info");
}
// ---------- mashing: cards thrown out in a flurry of taps, with no eye on the monsters, leave the hero flustered ----------
// taps: card taps inside win seconds that trip it (more in fever, when cards come thick and fast); fails: taps on cards that
// can't go (no energy, a full line) inside fwin; t: how long it lasts, longer by step each time it comes again within
// again seconds (up to max); vuln: how much harder a blow lands on a flustered hero. caught: how much harder one lands on
// a hero caught in the middle of his own attack, stepping in or swinging: the price of not watching the monster
const MASH = { win: 1.2, taps: 5, tapsFv: 8, fwin: 1.6, fails: 3, failsFv: 4, t: 1.5, step: 0.6, max: 2.7, again: 6, vuln: 1.3, caught: 1.1 };
// a card tapped (ok: it could go). true when the tap tripped the fluster, and so does nothing
function noteTap(ok) {
  const b = B;
  if (!b || !b.live || b.kind === "demo" || b.tut || TUT) return false;
  const now = b.rclock || 0, fv = b.feverT > 0;
  b.taps = (b.taps || []).filter((t) => now - t <= MASH.win);
  b.fails = (b.fails || []).filter((t) => now - t <= MASH.fwin);
  b.taps.push(now);
  if (!ok) b.fails.push(now);
  const nT = fv ? MASH.tapsFv : MASH.taps, nF = fv ? MASH.failsFv : MASH.fails;
  if (b.taps.length >= nT || b.fails.length >= nF) { fluster(); return true; }
  // one tap short of it: a word of warning, now and then
  if ((b.taps.length >= nT - 1 || b.fails.length >= nF - 1) && now - (b.warnAt ?? -9) > 3) { b.warnAt = now; floatAt(hero.x, FLOOR - 100, tr("경고! 연타하면 혼란에 빠져요", "Careful! Mashing leaves you dazed"), "warn"); }
  return false;
}
function fluster() {
  const b = B, now = b.rclock || 0;
  b.flusterN = now - (b.flusterAt ?? -99) < MASH.again ? (b.flusterN || 0) + 1 : 1;
  b.flusterAt = now;
  b.fluster = b.flusterMax = Math.min(MASH.max, MASH.t + MASH.step * (b.flusterN - 1));
  b.flusters = (b.flusters || 0) + 1;
  b.taps = [];
  b.fails = [];
  // the cards still waiting in line go back to the hand, paid back: what he loses is the moment (a guard that went up at
  // its tap stays in line: it has already done its work)
  b.queue = b.queue.filter((q) => {
    if (q.ult || q.pre !== undefined) return true;
    (b.hand.length < RT.handCap ? b.hand : b.discard).push(q.inst);
    b.energy = Math.min(b.maxE + 3, b.energy + stat(q.inst).cost);
    return false;
  });
  if (b.commit === "step") b.cancel = true;
  moGain(-12);
  dropCombo();
  floatAt(hero.x, FLOOR - 86, tr("혼란!", "Dazed!"), "fluster");
  snd("fluster", 620, 0.4, "square", 0.04, 0.3);
  setTimeout(() => snd("fluster2", 460, 0.3, "square", 0.035, 0.3), 120);
  shake(0.18, 2);
  if (OPT.tips && (META.st.mashTips || 0) < 2) {
    META.st.mashTips = (META.st.mashTips || 0) + 1;
    saveMeta();
    coachTip(tr("혼란!", "Dazed!"), tr("공격 카드를 연타하면 혼란에 빠져요. 잠깐 공격을 못 하고, 맞으면 더 아파요! 방어 카드는 혼란 중에도 쓸 수 있어요. 「공격!」이 뜨면 차분히 공격하세요", "Mash the attack cards and your hero gets dazed: no attacks for a moment, and blows hurt more! Guard cards still work while dazed. Attack calmly when ATTACK! shows"));
  }
  renderAll();
}
// how the fight went, judged on skill: the momentum reached, perfect moves, cuts, and the blows taken
const GRADE_COINS = [2, 3, 5, 7, 10];
function gradeFight() {
  const b = B, hits = b.hitsTaken || 0;
  const p = (b.moTop || 0) * 16 + Math.min(30, (b.perfects || 0) * 6) + (b.cutsN || 0) * 4 + (hits ? -hits * 6 : 24) - (b.flusters || 0) * 8 - (b.caughtN || 0) * 3;
  return p >= 58 ? 4 : p >= 38 ? 3 : p >= 20 ? 2 : p >= 5 ? 1 : 0;
}
function gainCoins(n) {
  n = Math.max(0, Math.round(n));
  if (!n) return 0;
  META.coins = (META.coins || 0) + n;
  if (R) R.coins = (R.coins || 0) + n;
  saveMeta();
  return n;
}
async function showGrade() {
  const b = B, g = gradeFight(), k = b.kind === "boss" ? 3 : b.kind === "elite" ? 1.5 : 1;
  const coins = gainCoins(GRADE_COINS[g] * k);
  b.grade = g; b.gradeCoins = coins;
  R.st.grades = R.st.grades || [0, 0, 0, 0, 0];
  R.st.grades[g]++;
  if (g === 4) { META.st.gradeS = (META.st.gradeS || 0) + 1; R.st.gradeS = (R.st.gradeS || 0) + 1; if (b.kind === "boss") R.st.bossS = true; questProg("gradeS"); }
  saveMeta();
  const el = $("grade");
  el.dataset.g = g;
  el.querySelector("b").textContent = MO.names[g];
  el.querySelector("em").textContent = `+${coins} ${tr("코인", "coins")}`;
  el.hidden = false;
  el.classList.remove("go"); void el.offsetWidth; el.classList.add("go");
  snd("grade", 330 + g * 110, 0.18, "square", 0.05, 0.9);
  if (g >= 3) setTimeout(() => snd("grade2", 990 + g * 60, 0.3, "triangle", 0.05, 1.5), 120);
  if (g === 4) shake(0.2, 2);
  checkAch();
  await sleep(1.15);
  el.hidden = true;
}

// ---------- experience and levels ----------
function gainXP(n) {
  if (!R || !R.hero || R.practice || !B || B.kind === "demo") return;
  R.xp += n;
  let up = false;
  while (R.xp >= xpNeed(R.lv)) { R.xp -= xpNeed(R.lv); R.lv++; R.lvUp++; up = true; }
  if (up) {
    addFx(levelFx, HOME, FLOOR, {});
    floatAt(HOME, FLOOR - 96, `${tr("레벨 업!", "Level up!")} Lv ${R.lv}`, "lvup");
    snd("lv", 659, 0.18, "triangle", 0.06, 1.5);
    setTimeout(() => snd("lv2", 988, 0.3, "triangle", 0.06, 1.4), 120);
    B.lvT = 0.6;
    checkAch();
  }
  renderXP();
}
function renderXP() {
  if (!R || !R.hero) return;
  $("xpbar").style.setProperty("--xp", Math.min(1, R.xp / xpNeed(R.lv)).toFixed(3));
  $("lvl").textContent = `Lv ${R.lv}`;
}
// three skills to choose from: the ones not yet at rank three, with a stopgap if all are
function skillOffer() {
  // skills already taken come up twice as often, so a build can grow
  const open = Object.keys(SKILLS).filter((id) => sk(id) < 3), o = [];
  for (const id of shuffle(open.flatMap((id) => (sk(id) ? [id, id] : [id])))) if (!o.includes(id) && o.length < 3) o.push(id);
  for (const id of ["_heal", "_gold"]) if (o.length < 3) o.push(id);
  return o;
}
const SKILL_X = { _heal: { name: tr("응급 처치", "First Aid"), desc: () => tr("체력 20 회복", "Heal 20"), icon: [heartI, "green"] }, _gold: { name: tr("금화 자루", "Bag of Gold"), desc: () => tr("골드 +50", "+50 gold"), icon: [coinI, null] } };
function skillHTML(id) {
  const S = SKILLS[id] || SKILL_X[id], l = sk(id), x = !SKILLS[id];
  const pips = x ? "" : `<span class="pips">${[1, 2, 3].map((i) => `<i class="${i <= l ? "on" : i === l + 1 ? "new" : ""}"></i>`).join("")}</span>`;
  return `<button class="skill${l ? " owned" : ""}" data-sk="${id}">${ICONS["s:" + id] ? `<img src="${ICONS["s:" + id]}" alt="">` : "<img alt=\"\">"}<b>${esc(S.name)}</b>${pips}<span>${esc(S.desc(l + 1))}</span>${l ? `<small>${tr("지금", "Now")}: ${esc(S.desc(l))}</small>` : x ? "" : `<small>${tr("새 스킬", "New skill")}</small>`}</button>`;
}
let lvDone = null;
function showLevelUp() {
  if (!R.lvOffer) R.lvOffer = skillOffer();
  for (const id of R.lvOffer) if (SKILLS[id]) seeSkill(id);
  $("lvtitle").textContent = `${tr("레벨 업!", "Level up!")} Lv ${R.lv - R.lvUp + 1}`;
  $("skillopts").innerHTML = R.lvOffer.map(skillHTML).join("");
  $("tip").hidden = true;
  showScreen("levelup");
  [523, 784, 1046].forEach((f, i) => setTimeout(() => snd("lvo" + i, f, 0.14, "triangle", 0.05, 1.3), i * 80));
  return new Promise((r) => (lvDone = r));
}
function takeSkill(id) {
  if (id === "_heal") healHero(20);
  else if (id === "_gold") { R.gold += 50; floatAt(HOME, FLOOR - 70, tr("+50 골드", "+50 gold"), "gold"); }
  else {
    R.sk[id] = sk(id) + 1;
    if (id === "vigor") { R.max += 10; healHero(10); }
  }
  R.lvOffer = null;
  R.lvUp = Math.max(0, R.lvUp - 1);
  snd("take", 880, 0.2, "triangle", 0.06, 1.5);
  renderTop();
}
$("skillopts").addEventListener("click", (ev) => {
  const el = ev.target.closest(".skill");
  if (!el || !R || !R.lvOffer) return;
  takeSkill(el.dataset.sk);
  showScreen(null);
  if (B && scene === "battle") { renderAll(); updateCombo(); }
  const done = lvDone;
  lvDone = null;
  if (done) done();
});

// the battle clock: it stops while a monster swings or an ultimate plays
function battleTick(dt) {
  const b = B;
  if (b.cine || R.hp <= 0 || !alive().length) return;
  // a level gained mid-fight is chosen at the first quiet moment: no blow on its way, the hero not mid-swing
  if (R.lvUp > 0 && (b.lvT -= dt) <= 0 && !b.tok && !b.pend && !b.commit && $("levelup").hidden) { showLevelUp(); return; }
  b.clock = (b.clock || 0) + dt;
  // the dodge runs on the player's own clock: a faster game speed doesn't shrink its windows
  const hdt = dt / GAME_SPEED;
  hero.dAge += hdt;
  b.rclock = (b.rclock || 0) + hdt;
  if (ringFlash > 0) ringFlash = Math.max(0, ringFlash - hdt);
  if (guardFlash > 0) guardFlash = Math.max(0, guardFlash - hdt);
  if (hero.iT > 0 && (hero.iT -= hdt) <= 0) {
    hero.iT = 0;
    if (!hero.act) hero.tx = HOME;
    if (b.dodgeOn) { b.dodgeOn = false; if (!b.dodgeHit) whiff(); }
  }
  if (b.fat > 0 && (b.fatT -= hdt) <= 0) { b.fat--; b.fatT = 1.2; }
  if (b.fluster > 0 && (b.fluster -= hdt) <= 0) { b.fluster = 0; renderAll(); }
  // momentum holds a few seconds after the last good move, then ebbs
  if (b.mo > 0 && (b.moT = (b.moT || 0) + hdt) > MO.hold) moGain(-MO.fall * hdt);
  if (b.dodgeCd > 0) b.dodgeCd -= hdt;
  if (b.ctrT > 0) b.ctrT -= hdt;
  if (b.guardT > 0) b.guardT -= hdt;
  // a dodge pressed mid-swing is held until the swing's blow lands, then goes at once
  if (b.dodgeBuf > 0 && b.commit !== "swing") {
    if (b.dodgeCd <= 0) { b.dodgeBuf = 0; dodge(); }
    else if ((b.dodgeBuf -= hdt) <= 0) b.dodgeBuf = 0;
  }
  // a blow that has just landed waits a breath for a dodge pressed on the very instant
  if (b.pend && (b.pend.t -= hdt) <= 0) { const p = b.pend; b.pend = null; landHit(p.e, p.m); if (!b.live) return; }
  if (b.tokT > 0) b.tokT -= dt;
  const fv = b.feverT > 0;
  if (fv && (b.feverT -= dt) <= 0) endFever();
  if (b.energy < b.maxE) {
    b.eT += dt * (has("hourglass") ? 1.25 : 1) * (1 + 0.2 * sk("mana")) * (fv ? 3 : 1);
    if (b.eT >= RT.eEvery) { b.eT = 0; b.energy++; snd("en", 880, 0.05, "sine", 0.025, 1.2); renderAll(); }
  } else b.eT = 0;
  // cards come in while the hand is short
  if (b.hand.length < RT.hand && (b.draw.length || b.discard.length)) {
    b.drawT += dt * (has("boots") ? 1.4 : 1) * (M("rush") ? 1.4 : 1) * (1 + 0.25 * sk("hands")) * (fv ? 2.5 : 1);
    if (b.drawT >= RT.dEvery) { b.drawT = 0; drawOne(); renderAll(); }
  } else b.drawT = 0;
  // block holds a while, then breaks
  if (b.hero.block > 0 && (b.hero.blockT -= dt) <= 0) { b.hero.block = 0; renderHero(); }
  if (b.swapT > 0) b.swapT = Math.max(0, b.swapT - dt);
  if (has("lantern") && (b.lampT += dt) >= 6) { b.lampT = 0; gainBlock(4); renderHero(); }
  // the chain fades when the hand goes quiet
  if ((b.combo > (has("beads") ? 1 : 0) || b.seq.length) && !b.acting && !b.queue.length && !fv && (b.comboT -= dt) <= 0) dropCombo();
  // poison bites; weak and vulnerable wear off
  if ((b.tickT += dt) >= RT.tick) { b.tickT = 0; statusTick(); if (!b.live) return; }
  for (const c of b.hand) if (c.seal > 0 && (c.seal -= dt) <= 0) { c.seal = 0; renderHand(); }
  for (const e of b.enemies) {
    if (e.dead) continue;
    if (TUT && TUT.freeze) continue;
    if (e.thornT > 0) { const was = Math.ceil(e.thornT); if ((e.thornT -= dt) <= 0) e.thornT = 0; if (Math.ceil(e.thornT) !== was) renderEnemies(); }
    if (e.ghostT > 0 && (e.ghostT -= dt) <= 0) { e.ghostT = 0; floatAt(e.x, e.y - e.D.top - 8, tr("실체화", "Solid again"), "info"); renderEnemies(); }
    // a boss at half health loses its temper, between blows
    if (e.D.boss && !e.rage && !e.broken && e.hp <= e.max / 2 && (e.st === "charge" || e.st === "ready" || e.st === "open")) enrage(e);
    if (e.broken > 0) {
      if ((e.broken -= dt) <= 0) { e.broken = 0; e.poise = e.poiseMax; renderEnemies(); }
      continue;
    }
    // winding up a perilous blow, it can't find its feet again
    if (e.poiseT > 0) e.poiseT -= dt;
    else if (e.poise < e.poiseMax && !e.intent.peril) e.poise = Math.min(e.poiseMax, e.poise + e.poiseMax * 0.3 * dt);
    enemyTick(e, dt);
    if (!b.live) return;
  }
  if (TUT) tutTick(dt);
  if (TICK) TICK(dt);
}
function statusTick() {
  const h = B.hero;
  if (h.poison > 0) { hurtHero(h.poison, true); h.poison--; }
  if (h.weak) h.weak--;
  if (h.vuln) h.vuln--;
  for (const e of alive()) {
    if (e.poison > 0) {
      e.hp -= e.poison;
      floatAt(e.x, e.y - e.D.top + 8, String(e.poison), "poison");
      e.poison--;
      e.skin = SKIN.poison; e.skinT = 0.5;
      if (e.hp <= 0) { killEnemy(e); META.st.poisonKills++; saveMeta(); checkAch(); }
    }
    if (e.weak) e.weak--;
    if (e.vuln) e.vuln--;
  }
  renderAll();
}

function drawOne() {
  if (B.hand.length >= RT.handCap) return false;
  if (!B.draw.length) {
    if (!B.discard.length) return false;
    B.draw = shuffle(B.discard);
    B.discard = [];
    floatAt(HOME, FLOOR - 70, tr("덱을 섞었다", "Deck shuffled"), "info");
  }
  const c = B.draw.pop();
  c.seal = 0;
  B.hand.push(c);
  snd("draw", 560, 0.05, "triangle", 0.03);
  return true;
}
async function drawCards(n) {
  for (let i = 0; i < n; i++) {
    if (!drawOne()) break;
    renderHand(true);
    await sleep(0.07);
  }
  renderAll();
}

function canPlay(inst) {
  const c = stat(inst);
  return !!B && !!B.live && !c.unplay && c.cost <= B.energy && !(inst.seal > 0);
}
// a tapped card pays now and waits in line; the conductor plays it out. a guard card is the exception: its guard
// goes up the instant it is tapped, whatever is still in line, so a block is timed by the player and nothing else
const pureGuard = (c) => !!(c.block && !c.d);
function playCard(uid, target) {
  if (!B || !B.live) return false;
  const idx = B.hand.findIndex((c) => c.uid === uid);
  if (idx < 0) return false;
  const inst = B.hand[idx], c = stat(inst), guard = pureGuard(c) && B.kind !== "demo";
  // only the attacks wait: a guard card goes up at once, dazed or not, whatever is still in line
  if ((B.fluster > 0 && !guard) || !canPlay(inst) || (B.queue.length >= RT.queue && !guard)) return false;
  B.energy -= c.cost;
  B.hand.splice(idx, 1);
  const q = { inst, target: target || null };
  if (guard) q.pre = raiseGuard(c);
  B.queue.push(q);
  if (TUT && c.kind === "atk") tutDid("atk");
  B.swapMode = false;
  snd("play", 300, 0.08, "triangle", 0.04, 1.6);
  renderAll();
  return true;
}
// the guard key (0 on a keyboard): whatever slot it sits in, a guard card goes up. the one picked is the smallest
// that holds the next blow off, or the biggest there is when none does
function guardKey() {
  if (!B || !B.live || B.kind === "demo") return false;
  const all = B.hand.filter((c) => stat(c).tag === "guard"), gs = all.filter((c) => !(c.seal > 0));
  const tap = (c) => { if (B.swapMode) { B.swapMode = false; renderAll(); } $("hand").querySelector(`.card[data-uid="${c.uid}"]`)?.click(); };
  if (!gs.length) {
    // only sealed ones: tapping one says so
    if (all.length) { tap(all[0]); return false; }
    floatAt(hero.x, FLOOR - 96, tr("방어 카드가 없어요", "No guard card in hand"), "info");
    snd("no", 150, 0.12, "square", 0.04);
    return false;
  }
  let need = 0, soon = 1e9;
  const eta = etaAll();
  for (const e of alive()) {
    const m = e.intent, t = eta.get(e) ?? 1e9;
    if (guardable(m) && t < soon) { soon = t; need = enemyDmg(e, m) * (m.n || 1); }
  }
  need -= B.hero.block;
  const bl = (c) => stat(c).block || 0;
  const fit = gs.filter((c) => bl(c) >= need).sort((p, q) => bl(p) - bl(q));
  tap(fit[0] || gs.sort((p, q) => bl(q) - bl(p))[0]);
  return true;
}
// the guard goes up: block now, and a blow that lands in the next moment glances off (a perfect block)
function raiseGuard(c) {
  const b = B;
  // tapped just after a blow already landed: say so, so the next one comes sooner
  if (OPT.tips && b.hitAt !== undefined && (b.rclock || 0) - b.hitAt < 0.5 && !b.lateSaid) { b.lateSaid = true; floatAt(hero.x, FLOOR - 96, tr("늦었어요! 링이 닿기 직전에", "Late! Go just before the ring closes"), "info"); }
  const got = gainBlock(c.block);
  b.guardT = DG.guard;
  b.guardAt = b.rclock || 0;
  guardFlash = 0.22;
  // a blow landing this very instant is caught by it
  if (b.pend && guardable(b.pend.m)) { const p = b.pend; b.pend = null; parried(p.e, p.m); }
  renderHero();
  return got;
}
async function resolveCard(q) {
  if (q.ult) return resolveUlt();
  const { inst } = q, c = stat(inst);
  const target = c.needsTarget ? (q.target && !q.target.dead ? q.target : focusFoe()) : null;
  B.acting = true;
  renderQueue();
  const guardNow = !!(c.block && !c.d && B.kind !== "demo");
  let got = 0;
  // (a guard tapped from the hand went up already, at the tap)
  if (guardNow) got = q.pre ?? raiseGuard(c);
  const r = await performCard(c, target);
  if (r) {
    if (r === "cancel") {
      (B.hand.length < RT.handCap ? B.hand : B.discard).push(inst);
      B.energy = Math.min(B.maxE + 3, B.energy + c.cost);
      floatAt(hero.x + 10, FLOOR - 86, tr("취소", "Canceled"), "info");
    }
    B.acting = false;
    renderAll();
    return;
  }
  if (c.comboK) {
    // a finisher spends the chain
    if (B.combo > 1) floatAt(HOME + 40, FLOOR - 104, tr(`연격 ${B.combo} 폭발!`, `${B.combo}-chain burst!`), "perfect");
    B.combo = has("beads") ? 1 : 0;
  } else B.combo += 1 + (c.comboAdd || 0) + (B.lastJudge === "perfect" ? 1 : 0);
  R.st.combo = Math.max(R.st.combo, B.combo); questProg("combo", B.combo, true);
  B.comboT = chainTime();
  updateCombo(true);
  checkAch();
  (c.exhaust ? B.exhaust : B.discard).push(inst);
  gainFever(5 + (B.lastJudge === "perfect" ? 6 : B.lastJudge === "good" ? 3 : 0));
  if (c.block) {
    if (!guardNow) got = gainBlock(c.block);
    // the shield bash relic: a guard card hits back as hard as it held
    const t = has("aegis") && c.tag === "guard" ? focusFoe() : null;
    if (t) { addFx(bluntFx, t.x, t.y - Math.min(30, t.D.top * 0.4), {}); strike(t, got); }
  }
  if (has("bell") && c.tag === "focus" && !B.bell) { B.bell = true; floatAt(HOME, FLOOR - 76, tr("다음 공격 2배", "Next attack ×2"), "buff"); }
  // a pact is paid in blood, but it never kills
  if (c.hpCost) {
    const lost = Math.min(c.hpCost, R.hp - 1);
    if (lost > 0) { R.hp -= lost; floatAt(HOME, FLOOR - 58, String(lost), "hurt"); SPK.impact(hero.x, FLOOR - 40, "magic", "fire", 0.8); snd("pact", 110, 0.32, "sawtooth", 0.05, 0.45); }
  }
  if (c.str) { B.hero.str += c.str; floatAt(hero.x, FLOOR - 64, tr(`힘 +${c.str}`, `Strength +${c.str}`), "buff"); }
  if (c.energy) { B.energy = Math.min(B.maxE + 3, B.energy + c.energy); floatAt(hero.x, FLOOR - 64, tr(`에너지 +${c.energy}`, `Energy +${c.energy}`), "buff"); }
  if (c.heal && !c.d) healHero(c.heal);
  if (c.draw) await drawCards(c.draw);
  if (c.tag) {
    const C = alive().length ? comboFor(B.seq, c.tag) : null;
    B.seq.push(c.tag);
    if (C) { B.seq = []; renderSeq(); await doCombo(C, target); }
    else if (B.seq.length > 3) B.seq.shift();
    renderSeq();
  }
  B.acting = false;
  B.comboT = chainTime();
  renderAll();
}
function dropCombo(hit = false) {
  if (!B || B.kind === "demo") return;
  const base = has("beads") ? 1 : 0;
  if (B.combo >= 3) floatAt(HOME + 40, FLOOR - 100, hit ? tr("연격이 끊겼다", "Chain broken") : tr("연격 끝", "Chain over"), "info");
  B.combo = Math.min(B.combo, base);
  B.seq = [];
  renderSeq();
  updateCombo();
}
// footing: blows wear it down (blunt ones most); at zero the monster reels, its swing undone
function poiseHit(e, p) {
  if (!B || B.kind === "demo" || e.dead || e.broken || !e.poiseMax) return;
  // a monster gathering itself for a blow is easier to knock off its feet; one gathering a perilous blow most of all
  const winding = e.st === "wind" || e.st === "lunge", cut = !!e.intent.peril && e.st !== "open" && e.st !== "busy";
  e.poise -= p * (1 + 0.35 * sk("shatter")) * (cut ? 1.6 : winding ? 1.3 : 1);
  e.poiseT = 1.8;
  if (e.poise > 0) return;
  e.broken = e.D.boss ? 1.5 : 2;
  e.breaks++;
  e.openG = 0;
  e.poise = 0;
  e.poiseMax = Math.round(e.poiseMax * 1.8);
  e.atb = 0;
  e.block = 0;
  e.thornT = 0;
  e.ghostT = 0;
  // whatever it was in the middle of is undone
  if (B.tok === e) { B.tok = null; B.tokT = 0.3; }
  if (e.st !== "busy") e.st = "charge";
  e.ltx = 0;
  e.skin = SKIN.holy; e.skinT = 0.5;
  floatAt(e.x, e.y - e.D.top - 22, cut ? tr("차단!", "Interrupted!") : winding ? tr("끊었다!", "Broken!") : tr("그로기!", "Stagger!"), "crit");
  moGain(cut ? 22 : winding ? 12 : 8);
  B.breaksN = (B.breaksN || 0) + 1;
  if (cut && ++B.cutsN >= 2) R.st.cut2 = true;
  shake(cut ? 0.4 : 0.25, cut ? 5 : 3);
  slowT = Math.max(slowT, cut ? 0.45 : winding ? 0.25 : 0.18);
  hitStop(cut ? 0.1 : 0.07);
  kick(4, -1);
  punchZoom();
  snd("break", 140, 0.35, "square", 0.06, 0.4);
  noise(0.2, 0.08);
  gainUlt(6);
  gainFever(15);
  gainXP(2);
  // knocked out of an ordinary wind-up: a smaller prize than a cut, but a prize
  if (winding && !cut) { gainUlt(4); gainFever(8); }
  if (cut) {
    // the blow it was gathering is lost: it starts over on its next move
    addFx(collectFx, e.x, e.y - Math.min(40, e.D.top * 0.5) + 30, { opts: { palette: ["#2a1a04", "#5c3a08", "#9a6a10", "#d8a020", "#ffd24a", "#ffeaa0", "#fffbe8", "#ffffff"] } });
    snd("cut", 1046, 0.3, "square", 0.05, 0.5);
    gainUlt(15);
    gainFever(25);
    gainXP(3);
    META.st.cuts = (META.st.cuts || 0) + 1;
    questProg("peril");
    nextIntent(e, (e.mi + 1) % e.moves.length);
  }
  META.st.breaks = (META.st.breaks || 0) + 1;
  checkAch();
  renderEnemies();
}

// ---------- coach: a first-time lesson holds the fight still until the player taps ----------
let coach = null, coachNext = null, coachEat = false;
function coachTip(title, desc, hl) {
  if (!B || B.kind === "demo" || demo || !OPT.tips) return;
  // before the fight is live (cards still coming, no action track yet) it waits for its moment
  if (!B.live) { coachNext = [title, desc, hl]; return; }
  const tip = $("tip");
  clearTimeout(tipT);
  tip.innerHTML = `<b>${esc(title)}</b><span>${esc(desc)}</span><small class="tap">${tr("화면을 누르면 계속", "Tap to continue")}</small>`;
  tip.classList.remove("low");
  tip.classList.add("coach");
  tip.hidden = false;
  if (coach && coach.hl) coach.hl.classList.remove("coach-hl");
  coach = { hl: hl ? $(hl) : null, t0: performance.now() };
  if (coach.hl) coach.hl.classList.add("coach-hl");
}
function endCoach() {
  coachNext = null;
  if (!coach) return;
  if (coach.hl) coach.hl.classList.remove("coach-hl");
  coach = null;
  const tip = $("tip");
  tip.hidden = true;
  tip.classList.remove("coach");
}
// the tap (or key) that sends the lesson away does nothing else
addEventListener("pointerdown", (e) => {
  // (a new touch: whatever comes of it is the player's own)
  coachEat = false;
  if (!coach || paused) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  coachEat = true;
  if (performance.now() - coach.t0 >= 350) endCoach();
}, { capture: true });
addEventListener("click", (e) => {
  if ((coach && !paused) || coachEat) { coachEat = false; e.preventDefault(); e.stopImmediatePropagation(); }
}, { capture: true });
addEventListener("keydown", (e) => {
  if (!coach || paused) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  if (!e.repeat && performance.now() - coach.t0 >= 350) endCoach();
}, { capture: true });

// ---------- the first fight teaches itself: one skeleton, and a hand that points at what to press ----------
// it holds the skeleton still while the player learns to strike, then lets one blow come at a time, slows it, and
// stops the clock on the very instant to press: first the dodge, then a guard card. nothing in it can go wrong.
let TUT = null;
const UI = uiArt();
Object.assign(ICONS, UI.relics);
document.documentElement.style.setProperty("--ui-hand", `url(${UI.hand})`);
const tutKeys = () => (touchy.matches ? "" : " (Space)");
const tutGuardKey = () => (touchy.matches ? "" : tr(" (키보드 0)", " (key 0)"));
function tutStart(practice) {
  const b = B;
  TUT = { b, step: "", hold: false, freeze: true, slow: false, want: null, tgt: null, t: 0, n0: 0, practice: !!practice, nope: 0 };
  // a hand to learn with: two blows to strike, a guard to hold up
  const isAtk = (c) => stat(c).kind === "atk", isGd = (c) => pureGuard(stat(c));
  const swapIn = (want, drop) => {
    const j = b.draw.findIndex(want), i = b.hand.findIndex(drop);
    if (j >= 0 && i >= 0) [b.hand[i], b.draw[j]] = [b.draw[j], b.hand[i]];
  };
  while (b.hand.filter(isAtk).length < 2 && b.draw.some(isAtk)) swapIn(isAtk, isGd);
  if (!b.hand.some(isGd) && b.hand.filter(isAtk).length > 2) swapIn(isGd, isAtk);
  b.energy = Math.max(b.energy, 2);
  document.body.classList.add("tut");
  $("tut").hidden = false;
  renderAll();
  tutStep("hit1");
}
function tutSay(n, title, text, more = "") {
  const el = $("tut");
  el.querySelector(".tstep").textContent = n;
  el.querySelector("b").textContent = title;
  el.querySelector("span").innerHTML = esc(text) + (more ? `<small class="tap">${esc(more)}</small>` : "");
  const bub = el.querySelector(".tbub");
  if (!calm.matches) { bub.classList.remove("pop"); void bub.offsetWidth; bub.classList.add("pop"); }
}
const tutCard = (cls) => () => [...$("hand").children].find((el) => el.classList.contains(cls) && !el.classList.contains("off")) || null;
function tutStep(id) {
  const T = TUT;
  if (!T) return;
  T.step = id; T.t = 0; T.want = null; T.tgt = null; T.hold = false; T.slow = false; T.at = performance.now();
  const foe = alive()[0];
  if (id === "hit1") {
    T.freeze = true;
    T.want = "atk";
    T.tgt = tutCard("atk");
    tutSay(tr("튜토리얼 1/4 · 공격", "Tutorial 1/4 · Attack"), tr("카드를 눌러 공격!", "Tap a card to attack!"), tr("아래의 공격 카드를 누르면 주인공이 해골을 베어요", "Tap an attack card below and your hero slashes the skeleton"));
  } else if (id === "hit2") {
    T.want = "atk";
    T.tgt = tutCard("atk");
    T.ring = $("energy");
    tutSay(tr("튜토리얼 1/4 · 공격", "Tutorial 1/4 · Attack"), tr("한 번 더!", "Once more!"), tr("공격 카드는 에너지(왼쪽 아래 숫자)가 들어요. 에너지는 시간이 지나면 다시 차요", "Attack cards cost energy (the number at the bottom left). Energy refills over time"));
  } else if (id === "ready" || id === "ready2") {
    T.ring = null;
    tutSay(id === "ready" ? tr("튜토리얼 2/4 · 수비", "Tutorial 2/4 · Defense") : tr("튜토리얼 3/4 · 방어", "Tutorial 3/4 · Guard"), tr("적이 공격하려 해요!", "The enemy is about to attack!"), tr("적이 빨갛게 달아오르며 공격을 모으면 「수비!」예요. 주인공 둘레의 링을 보세요", "When an enemy glows red and winds up, it's time to DEFEND! Watch the ring around your hero"));
  } else if (id === "dodgeNow") {
    T.hold = true;
    T.want = "dodge";
    T.tgt = () => $("dodgebtn");
    snd("tutnow", 990, 0.12, "square", 0.04, 1.2);
    tutSay(tr("튜토리얼 2/4 · 회피", "Tutorial 2/4 · Dodge"), tr("지금! 회피!", "Now! Dodge!"), tr(`링이 노래졌어요. 회피 버튼을 누르세요${tutKeys()}`, `The ring turned yellow. Press the Dodge button${tutKeys()}`));
  } else if (id === "guardNow") {
    T.hold = true;
    T.want = "guard";
    T.tgt = tutCard("gd");
    snd("tutnow", 990, 0.12, "square", 0.04, 1.2);
    tutSay(tr("튜토리얼 3/4 · 방어", "Tutorial 3/4 · Guard"), tr("지금! 방어 카드!", "Now! Guard card!"), tr(`빛나는 방어 카드를 누르면 공격을 튕겨내요. 방어 카드는 에너지 없이 언제든 쓸 수 있어요${tutGuardKey()}`, `Tap the glowing guard card to bounce the attack back. Guard cards need no energy: play them any time${tutGuardKey()}`));
  } else if (id === "dodged") {
    T.hold = true;
    T.want = "tap";
    tutSay(tr("튜토리얼 2/4 · 회피", "Tutorial 2/4 · Dodge"), tr("저스트 회피!", "Just Dodge!"), tr("공격이 닿기 직전 「지금!」에 피하면 하나도 안 아프고 반격까지 해요", "Dodge on NOW!, just before the blow lands: no damage, and you counter too"), tr("화면을 누르면 계속 ▶", "Tap to continue ▶"));
  } else if (id === "guarded") {
    T.hold = true;
    T.want = "tap";
    tutSay(tr("튜토리얼 3/4 · 방어", "Tutorial 3/4 · Guard"), tr("패링!", "Parry!"), tr("방어 카드도 「지금!」에 쓰면 공격을 튕겨내요. 미리 써 두면 방어도로 피해를 줄여요", "A guard card played on NOW! bounces the blow back. Played early, its block soaks up the damage"), tr("화면을 누르면 계속 ▶", "Tap to continue ▶"));
  } else if (id === "free") {
    T.hold = true;
    T.want = "tap";
    T.ring = $("phase");
    tutSay(tr("튜토리얼 4/4 · 실전", "Tutorial 4/4 · Battle"), tr("이제 직접 싸워요!", "Now fight on your own!"), tr("빛나는 표시판이 「공격!」이면 카드로 공격, 「수비!」면 회피나 방어. 빨간 「회피만!」은 꼭 피하세요", "When the glowing sign says ATTACK!, attack with cards; on DEFEND!, dodge or guard. Always dodge the red DODGE ONLY!"), tr("화면을 누르면 시작 ▶", "Tap to begin ▶"));
  }
  if (foe && (id === "ready" || id === "ready2")) T.foe = foe;
  renderAll();
}
// the lesson's clock: called once a battle tick, after the monsters have moved
function tutTick(dt) {
  const T = TUT, b = B;
  if (!T || b !== T.b) return;
  T.t += dt;
  const e = T.foe && !T.foe.dead ? T.foe : alive()[0];
  if ((T.step === "ready" || T.step === "ready2") && !T.armed) {
    // once the hero has finished what he was doing, the skeleton gathers one plain blow
    if (b.queue.length || b.acting || b.commit || hero.iT > 0 || b.dodgeCd > 0 || !e) return;
    if (T.step === "ready2") {
      b.energy = Math.max(b.energy, 1);
      if (!b.hand.some((c) => pureGuard(stat(c)))) {
        const j = b.draw.findIndex((c) => pureGuard(stat(c))), k = b.discard.findIndex((c) => pureGuard(stat(c)));
        const card = j >= 0 ? b.draw.splice(j, 1)[0] : k >= 0 ? b.discard.splice(k, 1)[0] : { id: "defend", up: false, uid: R.uid++ };
        if (b.hand.length >= RT.handCap) b.discard.push(b.hand.shift());
        b.hand.push(card);
      }
    }
    T.foe = e;
    e.broken = 0;
    nextIntent(e, 0);
    e.atb = 0.82;
    T.freeze = false;
    T.armed = true;
    renderAll();
    return;
  }
  if (T.armed && (T.step === "ready" || T.step === "ready2") && e) {
    const left = blowLeft(e);
    if (left !== null) T.slow = true;
    if (left !== null && left <= 0.13) { T.armed = false; T.slow = false; tutStep(T.step === "ready" ? "dodgeNow" : "guardNow"); }
    return;
  }
  // after the blow is slipped or turned: a breath for the riposte, then a word
  if (T.step === "dodging" && R.st.slips > T.n0 && T.t > 0.9) tutStep("dodged");
  if (T.step === "guarding" && R.st.parries > T.n0 && T.t > 0.9) tutStep("guarded");
}
// what the player did, when the lesson was waiting for it
function tutDid(what) {
  const T = TUT;
  if (!T) return;
  if (what === "atk" && T.want === "atk") tutStep(T.step === "hit1" ? "hit2" : "ready");
  else if (what === "dodge" && T.want === "dodge") {
    T.hold = false; T.want = null; T.tgt = null; T.n0 = R.st.slips || 0; T.step = "dodging"; T.t = 0;
    R.st.slips = R.st.slips || 0;
    dodge();
  } else if (what === "guard" && T.want === "guard") {
    T.hold = false; T.want = null; T.tgt = null; T.n0 = R.st.parries || 0; T.step = "guarding"; T.t = 0;
    R.st.parries = R.st.parries || 0;
  } else if (what === "tap" && T.want === "tap") {
    if (T.step === "dodged") tutStep("ready2");
    else if (T.step === "guarded") tutStep("free");
    else if (T.step === "free") tutEnd();
  }
}
function tutEnd(skipped) {
  const T = TUT;
  if (!T) return;
  TUT = null;
  for (const c of document.querySelectorAll(".tut-tgt")) c.classList.remove("tut-tgt");
  $("phase").style.top = "";
  META.st.tut = 1;
  saveMeta();
  document.body.classList.remove("tut");
  $("tut").hidden = true;
  $("tutptr").hidden = true;
  if (T.practice && skipped) { toTitle(); return; }
  renderAll();
}
$("tutskip").addEventListener("click", (e) => { e.stopPropagation(); tutEnd(true); });
// the pointing hand and the ring, kept on their target every frame
function tutSync() {
  const ptr = $("tutptr"), T = TUT;
  // the plate the lesson talks about comes out from under its bubble (a long word on a small screen wraps to three lines)
  const ph = $("phase");
  if (T && !$("tut").hidden) {
    const bb = $("tut").querySelector(".tbub").getBoundingClientRect(), sr = $("stage").getBoundingClientRect();
    if (ph.style.top) ph.style.top = "";
    const pr = ph.getBoundingClientRect();
    if (!ph.hidden && pr.top < bb.bottom + 8) ph.style.top = Math.round(bb.bottom + 8 - sr.top) + "px";
  } else if (ph.style.top) ph.style.top = "";
  const live = T && scene === "battle" && !paused && $("levelup").hidden;
  const el = live ? (T.tgt && T.tgt()) || null : null;
  const ring = live ? (T.ring && !T.ring.hidden ? T.ring : el) : null;
  // a card it points at comes out from behind its neighbours
  const was = document.querySelector("#hand .card.tut-tgt");
  if (was && was !== el) was.classList.remove("tut-tgt");
  if (el && el.classList.contains("card")) el.classList.add("tut-tgt");
  let rg = document.querySelector(".tut-ring");
  if (!ring) { if (rg) rg.remove(); }
  else {
    if (!rg) { rg = document.createElement("i"); rg.className = "tut-ring"; document.body.appendChild(rg); }
    const r = ring.getBoundingClientRect();
    rg.style.cssText = `left:${Math.round(r.left - 6)}px;top:${Math.round(r.top - 6)}px;width:${Math.round(r.width + 12)}px;height:${Math.round(r.height + 12)}px`;
  }
  if (!el) { if (!ptr.hidden) ptr.hidden = true; return; }
  const r = el.getBoundingClientRect();
  ptr.hidden = false;
  ptr.style.left = Math.round(r.left + r.width / 2 - 20) + "px";
  ptr.style.top = Math.round(Math.max(4, r.top - 58)) + "px";
}
// while the lesson waits, only what it asks for goes through
function tutGate(e) {
  const T = TUT;
  if (!T || scene !== "battle" || paused) return;
  const t = e.target;
  if (t.closest && (t.closest("#tutskip") || t.closest("#pausebtn") || t.closest("#pause") || t.closest("#mute") || t.closest("#levelup"))) return;
  const key = e.type === "keydown", sp = key && e.key === " ";
  const eat = () => { e.preventDefault(); e.stopImmediatePropagation(); };
  const nope = (msg) => { eat(); if (e.type !== "click" && performance.now() - T.nope > 500) { T.nope = performance.now(); floatAt(HOME, FLOOR - 92, msg, "info"); const bub = $("tut").querySelector(".tbub"); bub.classList.remove("nope"); void bub.offsetWidth; bub.classList.add("nope"); } };
  if (T.want === "tap") {
    eat();
    if ((e.type === "pointerdown" || (key && (sp || e.key === "Enter"))) && !e.repeat && performance.now() - (T.at || 0) > 350) tutDid("tap");
    return;
  }
  if (T.want === "dodge") {
    const ok = sp || (!key && (t.closest("#dodgebtn") || (t.closest("#stage") && !t.closest(".eu"))));
    if (ok) { eat(); if (e.type === "pointerdown" || (sp && !e.repeat)) tutDid("dodge"); return; }
    return nope(touchy.matches ? tr("회피 버튼을 누르세요!", "Press the Dodge button!") : tr("Space나 회피 버튼!", "Space or the Dodge button!"));
  }
  if (T.want === "guard") {
    if (key && e.key === "0" && !e.repeat && B.hand.some((c) => stat(c).tag === "guard")) { tutDid("guard"); return; }
    if (key && "123456789".includes(e.key)) { const c = $("hand").children["123456789".indexOf(e.key)]; if (c && c.classList.contains("gd")) { tutDid("guard"); return; } return nope(tr("방어 카드를 누르세요!", "Tap the guard card!")); }
    const card = t.closest && t.closest(".card");
    if (card && card.classList.contains("gd") && !card.classList.contains("off")) { if (e.type === "click") tutDid("guard"); return; }
    return nope(tr("빛나는 방어 카드를 누르세요!", "Tap the glowing guard card!"));
  }
  // a blow on its way, slowed down: it's not time yet
  if (T.armed) {
    if (sp || (!key && (t.closest("#dodgebtn") || t.closest("#hand .card") || (t.closest("#stage") && !t.closest(".eu"))))) nope(tr("아직! 링이 노래질 때까지", "Not yet! Wait for the yellow ring"));
    return;
  }
  // striking: the cards and nothing else that would get in the way
  if (T.want === "atk" && (sp || (!key && t.closest("#dodgebtn")))) nope(tr("먼저 카드로 공격해요!", "Attack with a card first!"));
}
addEventListener("pointerdown", tutGate, { capture: true });
addEventListener("click", tutGate, { capture: true });
addEventListener("keydown", tutGate, { capture: true });

// ---------- input: the dodge, any time ----------
// the dodge button, Space, or a tap on an open spot of the stage
addEventListener("pointerdown", (e) => {
  if (scene !== "battle" || demo || !B || !B.live || B.kind === "demo" || halted()) return;
  if (e.target.closest("#dodgebtn") || (e.target.closest("#stage") && !e.target.closest(".eu,button"))) { dodge(); e.preventDefault(); }
}, { capture: true });
addEventListener("keydown", (e) => {
  if (e.key !== " " || scene !== "battle" || demo || !B || B.kind === "demo") return;
  e.preventDefault();
  if (!e.repeat && B.live && !halted()) dodge();
});

// ---------- combos ----------

async function doCombo(C, target) {
  const tg = target && !target.dead ? target : alive()[0], str = B.hero.str;
  R.st.combos = (R.st.combos || 0) + 1;
  META.st.cbSeen = { ...(META.st.cbSeen || {}), [C.id]: ((META.st.cbSeen || {})[C.id] || 0) + 1 };
  saveMeta();
  moGain(8);
  gainUlt(14);
  gainFever(12);
  gainXP(2);
  banner(`${tr("콤보!", "Combo!")} ${C.name}`, "cbo");
  [523, 659, 784, 1046].forEach((f, i) => setTimeout(() => snd("cb" + i, f, 0.14, "square", 0.045, 1.2), i * 70));
  shake(0.2, 2);
  await sleep(0.35);
  if (C.id === "tri" && tg) { addFx(critFx, tg.x - 4, tg.y - Math.min(40, tg.D.top * 0.5), {}); addFx(spinFx, tg.x, FLOOR, {}); strike(tg, Math.floor((12 + str) * critK() * (1 + bloodK())), "crit"); shake(0.3, 4); }
  else if (C.id === "storm") { for (let i = 0; i < 3 && alive().length; i++) { const e = pick(alive()); addFx(sparkFx, e.x, e.y - Math.min(30, e.D.top * 0.4), {}); strike(e, 6 + str); snd("hit", 200, 0.08, "square", 0.05, 0.5); await sleep(0.18); } }
  else if (C.id === "elem") { for (const e of alive()) { addFx(zapFx, e.x, e.y - Math.min(30, e.D.top * 0.4), {}); e.poison += 3 + (has("venom") ? 2 : 0); strike(e, 8 + str); } shake(0.3, 3); }
  else if (C.id === "bash") { const d = B.hero.block; for (const e of alive()) { addFx(bluntFx, e.x, e.y - Math.min(30, e.D.top * 0.4), {}); strike(e, d); } shake(0.3, 3.5); }
  else if (C.id === "quake") { addFx(poundFx, (HOME + alive()[0].x) / 2, FLOOR, {}); shake(0.45, 4); for (const e of alive()) strike(e, 9 + str); }
  else if (C.id === "pierce") { for (const e of alive()) { e.vuln += 2; e.skin = SKIN.red; e.skinT = 0.5; floatAt(e.x, e.y - e.D.top, tr("취약 2", "Vulnerable 2"), "debuff"); } }
  else if (C.id === "spell") { await drawCards(2); }
  else if (C.id === "fort") { addFx(blockFx, HOME, FLOOR, {}); gainBlock(8); }
  else if (C.id === "surge") { B.energy += 1; floatAt(HOME, FLOOR - 64, tr("에너지 +1", "Energy +1"), "buff"); }
  B.combo += 1;
  R.st.combo = Math.max(R.st.combo, B.combo); questProg("combo", B.combo, true);
  updateCombo(true);
  checkAch();
  await sleep(0.3);
}
function renderSeq() {
  const el = $("seq");
  if (!B || !B.seq || B.kind === "demo" || !B.seq.length) { el.hidden = true; return; }
  el.hidden = false;
  el.innerHTML = `<small>${tr("연계", "Link")}</small>${B.seq.map((t) => `<em class="tg ${t}">${TAG[t]}</em>`).join("<i>›</i>")}<i>›</i><em class="tg q">?</em>`;
}
// each kind of card, a thing to hold: the pictures are 16x16 items (CC0), the shield the game's own
const TAG_ITEM = { slash: 0, pierce: 1, blunt: 2, magic: 3, focus: 4, atk: 11 };
const tagSlot = (t) => `<span class="ct ${t}"><i class="slot">${t === "guard" ? `<b class="bd" style="--bd:url(${UI.badges.shield})"></b>` : `<b class="itm" style="--ix:${TAG_ITEM[t] ?? 11}"></b>`}</i><small>${t === "atk" ? tr("공격", "Attack") : TAG[t]}</small></span>`;
function showComboBook() {
  const seen = META.st.cbSeen || {}, n = COMBOS.filter((C) => seen[C.id]).length;
  $("cbcount").textContent = `${n} / ${COMBOS.length}`;
  $("cbbar").style.setProperty("--p", (n / COMBOS.length).toFixed(3));
  $("cblist").innerHTML = COMBOS.map((C) => {
    const k = seen[C.id] || 0;
    return `<div class="cbrow${k ? " seen" : ""}"><div class="cbseq">${C.seq.map(tagSlot).join("<u>›</u>")}</div><div class="cbt"><b>${esc(C.name)}</b><span>${esc(C.desc)}</span></div><em class="cbn${k ? "" : " new"}">${k ? tr(`발동 ${k}회`, `Used ×${k}`) : tr("미발견", "Not found")}</em></div>`;
  }).join("");
  $("cbmodal").hidden = false;
}
$("cbbtn").addEventListener("click", showComboBook);
$("cbclose").addEventListener("click", () => ($("cbmodal").hidden = true));

// ---------- swapping a card: throw one away and draw another, then wait a little ----------

$("swapbtn").addEventListener("click", () => {
  if (!B || !B.live || B.swapT > 0) return;
  B.swapMode = !B.swapMode;
  renderAll();
});
function swapCard(uid) {
  const idx = B.hand.findIndex((c) => c.uid === uid);
  if (idx < 0 || !B.live || B.swapT > 0) return;
  B.swapMode = false;
  B.swapT = RT.swapCd * (has("glove") ? 0.5 : 1);
  const el = $("hand").querySelector(`[data-uid="${uid}"]`);
  if (el && !calm.matches) {
    const r = el.getBoundingClientRect(), to = pileAt("disc"), ghost = el.cloneNode(true);
    ghost.classList.add("tossed");
    ghost.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
    document.body.appendChild(ghost);
    ghost.animate([
      { translate: "0 0", scale: 1, rotate: "0deg", opacity: 1 },
      { translate: `${Math.round(to.x - r.left - r.width / 2)}px ${Math.round(to.y - r.top - r.height / 2)}px`, scale: 0.25, rotate: "40deg", opacity: 0.4 },
    ], { duration: 340, easing: "cubic-bezier(.5,0,.8,.6)", fill: "forwards" }).onfinish = () => ghost.remove();
  }
  B.discard.push(B.hand.splice(idx, 1)[0]);
  snd("swap", 420, 0.12, "triangle", 0.04, 0.6);
  drawOne();
  renderAll();
}

function gainBlock(n, hold = RT.blockT) {
  n += 3 * sk("iron") + (has("ring") ? 2 : 0);
  B.hero.block += n;
  B.hero.blockT = Math.max(B.hero.blockT || 0, hold);
  floatAt(HOME, FLOOR - 58, `+${n}`, "block");
  SPK.guard(hero.x, FLOOR - 26);
  snd("block", 700, 0.12, "sine", 0.05, 0.6);
  return n;
}
function healHero(n) {
  const before = R.hp;
  R.hp = Math.min(R.max, R.hp + n);
  if (R.hp > before) { floatAt(hero.x, FLOOR - 60, `+${R.hp - before}`, "heal"); if (scene === "battle") SPK.heal(hero.x, FLOOR - 30); }
  snd("heal", 660, 0.25, "triangle", 0.05, 1.5);
}

// play the move: the hero steps in, acts it out, and every landed hit deals its share. a dodge while he steps in
// calls the move off (the card comes back); once he swings he is committed until his first blow lands (a dodge
// waits for it); after that a dodge or the next card cuts the follow-through short, and the rest plays out on its own
// a hero's own way with the starter blow: the archer looses an arrow where the others swing a blade
const HERO_MOVE = { archer: { strike: arrowFx } };
async function performCard(c, target) {
  const mod = (R && HERO_MOVE[R.hero]?.[c.id]) || c.fx, a = mod.act ?? {}, tgs = a.targets ?? (a.target ? [a.target] : []), loop = !!mod.meta.loop;
  const b0 = B, live = !!(B && B.kind !== "demo" && B.queue), cuttable = live && c.id !== "ult";
  const al = alive();
  let ox = !tgs.length && c.block && !c.d ? hero.x : HOME;
  if (tgs.length) {
    // (the last of them may have just fallen: then he swings where he stands)
    const anchor = (c.needsTarget ? target : c.chain ? al[0] : al[Math.floor((al.length - 1) / 2)]) ?? al[0];
    if (anchor) ox = Math.max(36, Math.min(Math.round(anchor.x - tgs[0].x), 250));
  }
  if (live) { B.commit = "step"; B.cutReq = false; B.cancel = false; B.atkMove = !!c.d; }
  // step in
  if (Math.abs(ox - hero.x) > 4) {
    hero.tx = ox;
    hero.ghost = 0.3;
    await until(() => Math.abs(hero.x - ox) < 1.5 || (live && (B.cancel || B !== b0 || !b0.live)));
    if (live && (B !== b0 || !b0.live)) { if (B === b0) B.commit = false; return "gone"; }
    if (live && B.cancel) { B.commit = false; B.cancel = false; return "cancel"; }
    hero.x = ox;
  }
  if (live) B.commit = "swing";
  const act = createAct(mod, { x: ox, y: FLOOR, seed: ri(1, 99), ...trailOpts(c) });
  act.X = ox;
  act.card = c;
  if (c.tag === "magic") SPK.cast(ox + 12, FLOOR - 34, elOf(c, null));
  const landed = (a.hits ?? []).filter((h) => h.target !== false);
  // an ultimate is a burst, not a cutscene: its move plays fast enough that the last blow lands within ~2.6s
  if (R && c === HEROES[R.hero]?.ult) act.rate = Math.max(1.15, Math.min(2.6, ((landed.length ? landed[landed.length - 1].t : actSpan(mod).to) + 0.55) / 2.6));
  const ctx = { combo: Math.min(B.combo || 0, RT.comboCap), crit: false, mult: 1 };
  B.lastJudge = null;
  if (c.d && live) {
    B.atkN = (B.atkN || 0) + 1;
    ctx.crit = (has("star") && B.atkN % 4 === 0) || Math.random() < 0.1 + (has("lens") ? 0.15 : 0) + (has("quiver") ? 0.1 : 0) + 0.1 * sk("crit");
    if (B.bell) { ctx.boost = 2; B.bell = false; }
    // the first blow after a perfect dodge is a counter
    if (B.ctrT > 0 && c.id !== "ult") { B.ctrT = 0; ctx.counter = true; ctx.mult = has("metronome") ? 1.8 : 1.5; B.lastJudge = "perfect"; if (has("dagger")) ctx.crit = true; }
  }
  let hi = 0;
  const perf = { c, ctx, kills: 0 };
  act.onHit = (h) => {
    if (h.shake) shake(h.shake, (h.amp ?? 2) * 0.8);
    if (h.target === false || !c.d) return;
    const k = hi++;
    if (k === 0 && ctx.counter) { floatAt(hero.x + 30, FLOOR - 92, tr("반격!", "Counter!"), "perfect"); snd("perfect", 1320, 0.16, "square", 0.05, 1.3); slowT = Math.max(slowT, 0.12); gainUlt(8); moGain(5); }
    let who;
    if (c.aoe) who = alive();
    else if (c.chain) { const order = alive().sort((p, q) => p.x - q.x); who = [order[h.at ?? k]].filter(Boolean); }
    else if (c.random) who = [pick(alive())].filter(Boolean);
    else who = [target && !target.dead ? target : alive()[0]].filter(Boolean);
    if (c.n === 1 && k > 0 && !c.chain) return;
    B.perf = perf;
    for (const e of who) hitEnemy(e, c, h, k === 0 || c.random, ctx);
    B.perf = null;
  };
  hero.act = act;
  const lastHit = landed.length ? landed[landed.length - 1].t : null;
  const span = actSpan(mod);
  const detach = loop ? (c.foe ? 0.5 : 1.0) : lastHit !== null ? Math.min(span.to, lastHit + 0.55) : span.to;
  const commitT = landed.length ? Math.min(landed[0].t + 0.06, 0.9) : Math.min(detach, 0.4);
  const free = () => { if (B.commit && act.t >= commitT) B.commit = false; return !B.commit; };
  const gone = () => live && (B !== b0 || !b0.live);
  await until(() => act.t >= detach || (!loop && act.done()) || gone() || (cuttable && free() && (B.cutReq || B.queue.length > 0)));
  if (gone()) { if (hero.act === act) hero.act = null; if (B === b0) { B.commit = false; B.atkMove = false; } return "gone"; }
  if (live) { B.commit = false; B.cutReq = false; B.atkMove = false; }
  hero.act = null;
  if (loop) act.stop();
  if (!act.done()) fxs.push({ update: (dt) => act.update(dt), draw: (f) => act.draw(f, { body: false, target: false }), done: () => act.done() || (loop && act.t > 2.2) });
  // home again, unless another move follows at once (or he is mid-dodge)
  if (!(hero.iT > 0)) { hero.x = ox; hero.tx = live && B.queue.length ? ox : HOME; }
  if (c.foe) {
    // a spell that falls on them: it plays where they stand, then lands
    const who = c.aoe ? alive() : [target && !target.dead ? target : alive()[0]].filter(Boolean);
    if (who.length) {
      if (c.foeAoe) { const xs = who.map((e) => e.x); addFx(c.foe, Math.round((Math.min(...xs) + Math.max(...xs)) / 2), FLOOR, { life: c.foeLife }); }
      else for (const e of who) addFx(c.foe, e.x, FLOOR, { life: c.foeLife });
      snd("cast", 700, 0.3, "sine", 0.04, 1.8);
      await sleep(c.foeT);
      shake(0.18, 2.5);
      for (const e of who) if (!e.dead) { if (c.d) hitEnemy(e, c, {}, true, ctx); if (c.stop && live) stopFoe(e, c.stop); }
      if (c.stop && live) { slowT = Math.max(slowT, 0.3); snd("tick", 1760, 0.5, "square", 0.04, 0.25); }
    }
  }
  // effects with no landed hits (or loops) resolve their damage now
  else if (c.d && !landed.length) for (const e of c.aoe ? alive() : [target && !target.dead ? target : alive()[0]].filter(Boolean)) hitEnemy(e, c, {}, true, ctx);
  if (c.heal && c.d) healHero(c.heal);
}

// a crit: half again, or double with the archer's quiver; the berserker's blood: up to +40% as health runs out
const critK = () => (has("quiver") ? 2 : 1.5);
const bloodK = () => (R && R.max && has("bloodlust") ? Math.min(0.4, 0.6 * Math.max(0, 1 - R.hp / R.max)) : 0);
function hitEnemy(e, c, h, first = true, ctx = { combo: 0, crit: false }) {
  if (e.dead) return;
  let d = c.d + B.hero.str + ctx.combo * (comboPer() + (c.comboK || 0)) + flatBonus(c);
  if (B.hero.weak) d *= 0.75;
  if (e.vuln) d *= 1.5;
  if (e.broken) d *= 1.5;
  if (e.poison > 0 && has("cinder")) d *= 1.25;
  // a monster that has just swung stands wide open
  const open = B.kind !== "demo" && (e.st === "open" || e.openG > 0);
  if (open) d *= has("metronome") ? 1.6 : 1.3;
  if (ctx.crit) d *= critK();
  if (ctx.mult) d *= ctx.mult;
  d *= 1 + bloodK();
  if (ctx.boost) d *= ctx.boost;
  if (B.feverT > 0) d *= 1.5;
  if (M("glass")) d *= 1.4;
  if (has("crown") && (e.D.boss || e.D.elite)) d *= 1.2;
  if (R.demon && META.dhunt) d *= 1 + 0.05 * META.dhunt;
  d *= moMult();
  // a faded monster: the blow passes mostly through it
  const faded = e.ghostT > 0 && B.kind !== "demo";
  if (faded) d *= 0.3;
  d = Math.max(0, Math.floor(d));
  if (R.st && d > R.st.hit) { R.st.hit = d; checkAch(); }
  if (faded && first) floatAt(e.x + 8, e.y - e.D.top - 26, tr("통하지 않는다!", "No effect!"), "info");
  // spikes out: the blow is paid for
  if (first && e.thornT > 0 && B.kind !== "demo" && c.id !== "ult") thornBack(e);
  {
    const hy = e.y - Math.min(40, e.D.top * 0.5), big = (ctx.crit ? 1.5 : 1) * (e.D.boss ? 1.4 : 1) * (c.id === "ult" ? 1.6 : 1);
    SPK.impact(e.x - 6 + rnd(-3, 3), hy + rnd(-6, 6), c.tag === "guard" || c.tag === "focus" || !c.tag ? "slash" : c.tag, elOf(c, h), big);
    if (ctx.crit && first) SPK.crit(e.x - 4, hy);
  }
  if (ctx.crit && first) {
    addFx(critFx, e.x - 4, e.y - Math.min(40, e.D.top * 0.5), {});
    floatAt(e.x, e.y - e.D.top - 14, tr("치명타!", "Critical!"), "critlabel");
    shake(0.2, 3);
    snd("crit", 900, 0.18, "square", 0.05, 0.4);
    if (B.kind !== "demo") { hitStop(0.07); kick(4, -1); punchZoom(); }
  }
  const blocked = Math.min(e.block, d);
  e.block -= blocked;
  const dmg = d - blocked;
  e.hp -= dmg;
  e.flash = 0.09;
  e.lx += (h.push ?? 1) * (ctx.crit ? 13 : dmg >= 15 ? 10 : 7) * (e.D.boss ? 0.35 : 1);
  if (h.skin && SKIN[h.skin]) { e.skin = SKIN[h.skin]; e.skinT = 0.6; }
  floatAt(e.x, e.y - e.D.top + 8, dmg ? String(dmg) : tr("막힘", "Blocked"), ctx.crit || dmg >= 20 ? "crit" : blocked && !dmg ? "blocked" : "dmg");
  if (open && first && !ctx.opened) { ctx.opened = true; floatAt(e.x + 6, e.y - e.D.top - 26, tr("빈틈!", "Opening!"), "good"); if (!B.lastJudge) B.lastJudge = "good"; gainUlt(3); moGain(3); questProg("open"); }
  if (dmg >= 15 && B.kind !== "demo") { slowT = Math.max(slowT, 0.07); hitStop(0.045); kick(2); }
  snd("hit", 160 + Math.random() * 60, 0.09, "square", 0.05, 0.5);
  noise(0.08, 0.05);
  if (first && c.vuln) e.vuln += c.vuln;
  if (first && c.weak) e.weak += c.weak;
  if (first && c.poison) e.poison += c.poison + (has("venom") ? 2 : 0);
  if (first && c.tag === "pierce" && has("mark")) e.vuln += 1;
  if (first && c.tag === "magic" && has("tome")) e.poison += 1;
  if (first && sk("venom") && B.kind !== "demo") e.poison += sk("venom");
  const live = B.kind !== "demo" && c.id !== "ult";
  // the echo: now and then a blow lands twice
  if (first && live && sk("echo") && dmg > 0 && Math.random() < 0.15 * sk("echo")) {
    const b = B;
    sleep(0.22).then(() => { if (B === b && b.live && !e.dead) { floatAt(e.x + 10, e.y - e.D.top - 4, tr("메아리!", "Echo!"), "good"); addFx(sparkFx, e.x, e.y - Math.min(30, e.D.top * 0.4), {}); strike(e, Math.max(1, Math.round(dmg * 0.8))); } });
  }
  if (e.hp <= 0) killEnemy(e);
  else poiseHit(e, d * (c.tag === "blunt" ? (has("anvil") ? 3.4 : 1.7) : 1) * (ctx.crit ? 1.3 : 1) * ((ctx.mult || 1) > 1 ? 1.3 : 1) * (open ? 1.25 : 1));
  // pierce: a single-target blow spills onto the others
  if (live && c.needsTarget && sk("pierce") && dmg > 0) for (const o of alive()) if (o !== e) strike(o, Math.max(1, Math.round(dmg * 0.3 * sk("pierce"))));
  renderEnemies();
}
const SKIN = { ice: hex("#a8e8ff"), char: hex("#1a0c0e"), shock: hex("#8fd6ff"), holy: hex("#fff4c0"), shadow: hex("#3a1a70"), poison: hex("#58c43a"), red: hex("#ff2040"), open: hex("#c4ccff"), curse: hex("#a64cff"), thorn: hex("#ffa03a"), drain: hex("#ff5a8a") };
// a card that strikes a monster with its spikes out: the hero takes a cut back (block soaks it), once a card
function thornBack(e) {
  const b = B, d = Math.round(e.thorns * (1 + (R.floor || 0) * 0.035));
  sleep(0.12).then(() => {
    if (B !== b || !b.live || R.hp <= 0) return;
    floatAt(hero.x + 6, FLOOR - 92, tr(`가시 반격 ${d}!`, `Thorns ${d}!`), "peril");
    addFx(sparkFx, hero.x + 10, FLOOR - 24, {});
    snd("thornhit", 300, 0.15, "square", 0.05, 0.6);
    b.thornHits = (b.thornHits || 0) + 1;
    hurtHero(d);
    renderAll();
  });
}

function killEnemy(e) {
  e.hp = 0;
  e.dead = true;
  e.dying = 0.35;
  const s = bulk(e.D);
  addFx(poofFx, e.x, FLOOR - 4, { scale: s });
  shatter(e, e.D.boss ? 2.4 : e.D.elite ? 1.6 : 1);
  SPK.kill(e.x, e.y - Math.min(30, e.D.top * 0.4), e.D.boss ? 2 : e.D.elite ? 1.4 : 1);
  snd("die", 240, 0.3, "sawtooth", 0.05, 0.3);
  if (B.kind === "demo") return;
  hitStop(alive().length ? 0.075 : 0.12);
  kick(3, -2);
  multiKill(e);
  const pf = B.perf;
  if (pf) {
    if (++pf.kills >= 3) R.st.multi3 = true;
    if (pf.ctx.counter) R.st.ctrKill = true;
    if (e.D.boss && pf.c.id === "ult") R.st.ultBoss = true;
  }
  if (B.feverT > 0 && ++B.fevK >= 3) R.st.fever3 = true;
  questProg("kill");
  moGain(4);
  if (has("hand") && B.live && B.energy < B.maxE + 3) { B.energy += 1; floatAt(HOME, FLOOR - 84, tr("에너지 +1", "+1 energy"), "buff"); }
  if (has("brimstone") && B.live && alive().length) {
    const b = B;
    addFx(boomFx, e.x, e.y - Math.min(26, e.D.top * 0.4), { scale: 1.3 });
    sleep(0.14).then(() => { if (B !== b || !b.live) return; shake(0.16, 2.5); for (const o of alive()) { addFx(sparkFx, o.x, o.y - Math.min(30, o.D.top * 0.4), {}); strike(o, 8); } renderEnemies(); });
  }
  if (B.tok === e) { B.tok = null; B.tokT = 0.3; }
  e.ltx = 0;
  addFx(coinDropFx, e.x, FLOOR, {});
  const g = Math.round((e.D.boss ? 60 : e.D.elite ? ri(18, 26) : e.D.treasure ? ri(55, 75) : e.minion ? ri(1, 3) : ri(6, 11)) * (has("purse") ? 1.5 : 1) * (A(6) ? 0.8 : 1) * (M("giant") ? 1.5 : 1));
  B.gold += g;
  // the coins call out the sum themselves; with motion turned down, a plain number does
  if (!coinsFly(e.x, FLOOR - 24, g)) floatAt(e.x, FLOOR - 20, `+${g} ${tr("골드", "gold")}`, "gold");
  if (e.D.treasure) {
    // caught: a shower of gold
    addFx(collectFx, e.x, e.y + 20, { opts: { palette: ["#2a1a04", "#5c3a08", "#9a6a10", "#d8a020", "#ffd24a", "#ffeaa0", "#fffbe8", "#ffffff"] } });
    for (const dx of [-18, 18]) addFx(coinDropFx, e.x + dx, FLOOR, {});
    floatAt(e.x, e.y - e.D.top - 20, tr("보물 획득!", "Treasure!"), "perfect");
    [784, 988, 1175, 1568].forEach((f, i) => setTimeout(() => snd("gb" + i, f, 0.1, "square", 0.04, 1.1), i * 60));
    META.st.goldbats = (META.st.goldbats || 0) + 1;
    saveMeta();
    checkAch();
    if (Math.random() < 0.5) { const p = gainPotion(); if (p) floatAt(e.x, e.y - e.D.top - 40, POTIONS[p].name, "buff"); }
  }
  gainUlt(4);
  gainFever(e.D.treasure ? 20 : 8);
  gainXP(e.D.boss ? 20 : e.D.elite ? 8 : e.D.treasure ? 6 : e.minion ? 1 : 3);
  if (has("fang")) healHero(3);
  if (sk("leech")) healHero(3 * sk("leech"));
  // a corpse that bursts: it hurts the rest (and can set off a chain)
  if (sk("blast") && alive().length) {
    addFx(boomFx, e.x, FLOOR - 6, {});
    shake(0.2, 2.5);
    for (const o of alive()) strike(o, 7 * sk("blast"));
  }
  // the summoner's fall takes what it summoned with it
  const left = alive();
  if (!e.minion && left.length && left.every((o) => o.minion)) {
    for (const o of left) { floatAt(o.x, o.y - o.D.top - 10, tr("소멸!", "Gone!"), "info"); killEnemy(o); }
    return;
  }
  // the last one falls in slow motion
  if (!alive().length) {
    slowT = 0.9;
    snd("final", 120, 0.6, "sawtooth", 0.06, 0.3);
    shake(0.3, 3);
    const st = $("stage");
    st.classList.remove("finale"); void st.offsetWidth; st.classList.add("finale");
    setTimeout(() => st.classList.remove("finale"), 1000);
  }
}

// two or more falling within a breath of each other: a shout, and a little fever for it
function multiKill(e) {
  const b = B, now = b.rclock || 0;
  b.kills = now - (b.killAt ?? -9) < 0.8 ? (b.kills || 1) + 1 : 1;
  b.killAt = now;
  if (b.kills < 2 || b.multiP) return;
  // the whole sweep is counted before it is called out: a fire that fells three says it once
  b.multiP = true;
  queueMicrotask(() => {
    b.multiP = false;
    if (B !== b) return;
    const n = b.kills;
    floatAt(e.x, FLOOR - 104, n >= 4 ? tr("몰살!", "Wipeout!") : n === 3 ? tr("트리플 킬!", "Triple kill!") : tr("더블 킬!", "Double kill!"), "perfect multi");
    gainFever(6 * (n - 1));
    [659, 880, 1175].slice(0, n).forEach((f, i) => setTimeout(() => snd("mk" + i, f, 0.09, "square", 0.04, 1.2), i * 70));
  });
}

function enemyDmg(e, m) {
  let d = m.d + e.str + (A(5) && !e.D.elite && !e.D.boss ? 1 : 0);
  d *= (1.3 + (R.floor || 0) * 0.045) * ((R.floor || 0) > 1 ? 1.08 : 1);
  d *= steep(R.floor, 1, 1.04, R.demon ? 1.012 : 1.009);
  // the last act (41-50) is the climb's wall: every floor there hits a little harder again (the demon tower's, harder)
  if ((R.floor || 0) > 40) d *= 1 + Math.min(10, R.floor - 40) * (R.demon ? 0.012 : 0.006);
  // and hits a touch harder
  if ((R.floor || 0) >= 3) d *= 1.05;
  if (A(2) && (e.D.elite || e.D.boss)) d *= 1.15;
  // a boss swings often, so each blow is a little lighter
  if (e.D.boss) d *= 0.85;
  // the first two floors are where a new climber learns to wait for the opening: their blows land softer
  if ((R.floor || 0) <= 2 && !e.D.elite && !e.D.boss) d *= 0.85;
  if (M("rush")) d *= 1.25;
  if (M("glass")) d *= 1.4;
  if (R.demon) d *= DEMON_K.dmg * (1 - 0.05 * (META.dhunt || 0));
  if (e.weak) d *= 0.75;
  if (B.hero.vuln) d *= 1.5;
  return Math.floor(d);
}
// ---------- the dodge: whenever the player judges it right ----------
// the hero hops back and slips through whatever lands in the next moment; mid-swing, the dodge comes out the
// instant his blow lands. a dodge pressed just before a hit is perfect: time slows, he ripostes, and his next
// card is a counter
function dodge() {
  const b = B;
  if (!b || !b.live || b.kind === "demo" || b.cine || hero.dead || scene !== "battle") return false;
  if (b.commit === "swing") { b.dodgeBuf = 0.6; return false; }
  if (b.dodgeCd > 0) { if (b.dodgeCd < 0.15) b.dodgeBuf = 0.15; return false; }
  if (b.commit === "step") b.cancel = true;
  // a dodge just after a blow already landed: say so, so the next one comes sooner
  if (OPT.tips && b.hitAt !== undefined && b.rclock - b.hitAt < 0.5 && !b.lateSaid) { b.lateSaid = true; floatAt(hero.x, FLOOR - 96, tr("늦었어요! 링이 닿기 직전에", "Late! Go just before the ring closes"), "info"); }
  b.dodgeAt = b.rclock || 0;
  b.dodgeOn = true;
  b.dodgeHit = false;
  hero.iT = DG.iframe;
  hero.dAge = 0;
  hero.ghost = DG.iframe;
  b.dodgeCd = b.dodgeCdMax = DG.cd * (1 + 0.7 * (b.fat || 0)) * (has("feather") ? 0.7 : 1) * (1 - 0.1 * (META.dodge || 0));
  b.cutReq = true;
  hero.tx = Math.max(HOME - 28, visL() + 22, hero.x - 34);
  SPK.dodge(hero.x, FLOOR, false);
  snd("slip", 520, 0.09, "triangle", 0.03, 1.5);
  // pressed on the very instant a blow landed: still in time
  if (b.pend) { const p = b.pend; b.pend = null; slipped(p.e, p.m, true); }
  return true;
}

// ---------- the ultimate: a gauge filled by skill, spent with one tap ----------

function gainUlt(n) {
  if (!R || !R.hero || !B || B.kind === "demo") return;
  const was = R.ult;
  R.ult = Math.min(100, R.ult + n * (1 + 0.3 * sk("fury")));
  if (was < 100 && R.ult >= 100) { snd("ultready", 880, 0.4, "triangle", 0.06, 1.5); floatAt(HOME, FLOOR - 100, tr("필살기 준비!", "Ultimate ready!"), "perfect"); }
  renderUlt();
}
function renderUlt() {
  const b = $("ultbtn");
  if (!R || !R.hero) return;
  const u = HEROES[R.hero].ult;
  b.style.setProperty("--u", R.ult + "%");
  b.classList.toggle("ready", R.ult >= 100);
  b.querySelector("b").textContent = R.ult >= 100 ? "GO!" : `${Math.floor(R.ult)}%`;
  $("ultcap").textContent = R.ult >= 100 ? u.name : tr("필살기", "Ult");
  b.disabled = !B || !B.live;
}
function useUlt() {
  if (!B || !B.live || scene !== "battle" || !alive().length) return;
  const u = HEROES[R.hero].ult;
  if (R.ult < 100) { showTip(tr(`필살기: ${u.name}`, `Ultimate: ${u.name}`), tr(`${u.desc}. 저스트 회피, 콤보, 빈틈 공격, 그로기로 게이지를 채우세요 (${Math.floor(R.ult)}%)`, `${u.desc}. Fill the gauge with just dodges, combos, openings and staggers (${Math.floor(R.ult)}%)`)); return; }
  if (B.queue.some((q) => q.ult)) return;
  if (B.fluster > 0) { floatAt(hero.x, FLOOR - 90, tr("혼란!", "Dazed!"), "info"); return; }
  R.ult = 0;
  B.queue.unshift({ ult: true });
  B.swapMode = false;
  renderAll();
}
async function resolveUlt() {
  const u = HEROES[R.hero].ult, b = B;
  B.acting = true;
  B.cine = true;
  META.st.ults = (META.st.ults || 0) + 1;
  saveMeta();
  renderAll();
  banner(u.name, "ult");
  SPK.ult(hero.x + 10, FLOOR - 30, HERO_EL[R.hero] || "holy");
  $("stage").classList.add("ultflash");
  setTimeout(() => $("stage").classList.remove("ultflash"), 900);
  [262, 330, 392, 523, 659].forEach((f, i) => setTimeout(() => snd("ult" + i, f, 0.2, "sawtooth", 0.04, 1.3), i * 60));
  slowT = 0.5;
  await sleep(0.6);
  if (B !== b || !b.live || !alive().length) {
    // the fight was over before it went off (poison, a parry, thorns): the gauge comes back
    R.ult = 100;
    if (B === b) { b.cine = false; b.acting = false; renderAll(); }
    return;
  }
  questProg("ult");
  await performCard(u, focusFoe());
  if (u.comboAdd) { B.combo += u.comboAdd; updateCombo(true); }
  checkAch();
  B.cine = false;
  B.acting = false;
  B.comboT = chainTime();
  renderAll();
}
$("ultbtn").addEventListener("click", useUlt);

// ---------- the monsters' moves, each on its own clock ----------

// time stopped: the monster hangs where it is (a boss shrugs it off sooner)
function stopFoe(e, t) {
  e.timeT = Math.max(e.timeT || 0, e.D.boss ? t * 0.6 : t);
  e.skin = SKIN.ice; e.skinT = 0.5;
  floatAt(e.x, e.y - e.D.top - 12, tr("정지!", "Frozen!"), "buff");
  renderEnemies();
}
function enemyTick(e, dt) {
  const b = B, m = e.intent;
  if (e.timeT > 0) {
    const was = Math.ceil(e.timeT);
    e.timeT -= dt;
    if (Math.ceil(e.timeT) !== was) renderEnemies();
    return;
  }
  if (e.st === "charge") {
    if (e.atb < 1) { e.atb = Math.min(1, e.atb + dt / e.period); return; }
    e.st = "ready";
  }
  if (e.st === "ready") {
    if (!hostile(m)) { enemyMove(e); return; }
    // one blow at a time, and a breath between them
    if (b.tok || b.tokT > 0 || b.pend) return;
    b.tok = e;
    e.block = 0;
    b.acts = (b.acts || 0) + 1;
    if (e.D.boss && A(10)) { e.str += 1; floatAt(e.x, e.y - e.D.top - 6, tr("힘 +1", "Strength +1"), "buff"); }
    e.hitI = 0;
    windUp(e, 0);
    renderEnemies();
    return;
  }
  if (e.st === "wind") {
    // it draws back further and glows hotter as the blow gathers
    const p = 1 - Math.max(0, e.stT) / e.windT, r = ranged(m);
    e.ltx = (r ? 2 : 3) + (r ? 3 : 6) * p;
    if ((e.stT -= dt) <= 0) lunge(e);
    return;
  }
  if (e.st === "lunge") {
    if ((e.stT -= dt) <= 0) impact(e);
    return;
  }
  if (e.st === "open") {
    e.atb = Math.min(1, e.atb + dt / e.period);
    // a blow already on its way when the opening closes still counts as punishing it
    if ((e.stT -= dt) <= 0) { e.st = "charge"; e.openG = 0.45; }
    return;
  }
  if (e.openG > 0) e.openG -= dt;
}
function windUp(e, i) {
  const m = e.intent;
  e.st = "wind";
  e.stT = e.windT = windT(e, m, i);
  // a rising whine: the blow can be read by ear as well as by eye
  snd(i ? "wind2" : "wind", m.peril ? 150 : i ? 420 : 300, e.windT, "triangle", m.peril ? 0.04 : 0.028, m.peril ? 2.2 : 1.7);
}
function lunge(e) {
  const m = e.intent, s = bulk(e.D);
  e.st = "lunge";
  e.stT = e.lungeT = lungeT(m);
  if (ranged(m)) {
    e.ltx = -5;
    if (m.fx === "breath") {
      const [bx, by] = e.D.breath || [-18 * s, 40 * s];
      addFx(breathFx, e.x + bx, FLOOR - by, { flip: true, life: 0.7 });
    }
    snd("shot", m.t === "curse" ? 260 : 700, 0.2, "sawtooth", 0.03, 0.5);
  } else {
    e.ltx = Math.min(0, -(e.x - hero.x - 40) * 0.45);
    noise(0.08, 0.05);
  }
}
// the blow arrives: slipped if the hero is mid-dodge; otherwise it lands, after a breath of grace
function impact(e) {
  const m = e.intent, b = B;
  ringFlash = 0.2;
  if (b.pend) { const p = b.pend; b.pend = null; landHit(p.e, p.m); if (!b.live) return; }
  if (hero.iT > 0) slipped(e, m, hero.dAge <= DG.perfect);
  else if (b.guardT > 0 && guardable(m)) parried(e, m);
  else b.pend = { e, m, t: DG.grace };
  e.hitI++;
  if (e.hitI < (m.n || 1) && !e.dead && !e.broken) { windUp(e, e.hitI); e.ltx = 4; return; }
  nextIntent(e);
  e.st = "open";
  e.stT = openT(e, m);
  if (b.tok === e || !b.tok) { b.tok = null; b.tokT = 0.45; }
  renderEnemies();
}
function landHit(e, m) {
  if (!B || !B.live) return;
  if (m.t === "curse") {
    addFx(curseFx, hero.x, FLOOR, {});
    snd("curse", 180, 0.5, "sawtooth", 0.04, 0.5);
    if (m.weak) { B.hero.weak += m.weak; floatAt(hero.x, FLOOR - 70, tr(`약화 ${m.weak}`, `Weak ${m.weak}`), "debuff"); }
    if (m.vuln) { B.hero.vuln += m.vuln; floatAt(hero.x, FLOOR - 82, tr(`취약 ${m.vuln}`, `Vulnerable ${m.vuln}`), "debuff"); }
    afflict(m);
    renderAll();
    return;
  }
  let d = enemyDmg(e, m);
  // caught stepping in or swinging, or flustered: it lands harder
  const caught = !!B.atkMove && (B.commit === "swing" || B.commit === "step");
  if (caught) {
    d = Math.round(d * MASH.caught);
    B.caughtN = (B.caughtN || 0) + 1;
    floatAt(hero.x, FLOOR - 104, tr("카운터 히트!", "Counter Hit!"), "peril");
    if (OPT.tips && (META.st.caughtTips || 0) < 1 && !B.tut) { META.st.caughtTips = 1; saveMeta(); sleep(0.5).then(() => coachTip(tr("카운터 히트!", "Counter Hit!"), tr("적이 빨갛게 빛나며 공격을 모을 때 카드를 내면, 휘두르는 도중에 맞아 더 아파요. 그땐 피하고, 공격이 끝나 「공격!」이 뜨면 치세요", "Play a card while a monster glows red, gathering a blow, and it catches you mid-swing, harder. Dodge then, and strike once it has swung and ATTACK! shows"))); }
  }
  if (B.fluster > 0) d = Math.round(d * MASH.vuln);
  // a dodge or a guard that ran out just before the blow: too early, by how much; a guard against what no guard holds
  const now = B.rclock || 0, gap = now - (B.dodgeAt ?? -9), gg = now - (B.guardAt ?? -9);
  if (!OPT.tips) {}
  else if (m.peril && gg < DG.guard + 0.6) floatAt(hero.x, FLOOR - 96, tr("위험 공격은 회피만!", "Perilous attacks: dodge only!"), "info");
  else if (gap > DG.iframe && gap < DG.iframe + 0.8 && gap <= gg) floatAt(hero.x, FLOOR - 96, OPT.ring ? tr("너무 빨라요! 링이 노래지면", "Too early! Wait for the yellow ring") : tr("너무 빨라요!", "Too early!"), "info");
  else if (gg > DG.guard && gg < DG.guard + 0.8) floatAt(hero.x, FLOOR - 96, OPT.ring ? tr("방어가 빨랐어요! 링이 노래지면", "Guarded too early! Wait for the yellow ring") : tr("방어가 빨랐어요!", "Guarded too early!"), "info");
  B.hitAt = B.rclock || 0;
  B.lateSaid = false;
  if (m.fx === "acid") addFx(acidFx, hero.x + 4, FLOOR, { scale: 1 });
  else if (m.fx === "zap") addFx(zapFx, hero.x + 4, FLOOR - 22, { flip: true });
  addFx(d >= 12 ? critFx : bluntFx, hero.x + 2, FLOOR - 22, { flip: true });
  if (m.peril) shake(0.4, 5);
  // a perilous blow goes straight through a block
  R.st.hits = (R.st.hits || 0) + 1;
  const hp0 = R.hp;
  hurtHero(d, false, !!m.peril);
  if (!B.live) return;
  // a draining blow feeds the one that struck it
  if (m.drain && !e.dead && R.hp < hp0) {
    const n = Math.min(e.max - e.hp, Math.round((hp0 - R.hp) * m.drain));
    if (n > 0) { e.hp += n; floatAt(e.x, e.y - e.D.top + 8, `+${n}`, "heal"); e.skin = SKIN.drain; e.skinT = 0.5; snd("drain", 330, 0.25, "sine", 0.04, 1.8); renderEnemies(); }
  }
  if (m.weak) { B.hero.weak += m.weak; floatAt(hero.x, FLOOR - 70, tr(`약화 ${m.weak}`, `Weak ${m.weak}`), "debuff"); }
  if (m.vuln) { B.hero.vuln += m.vuln; floatAt(hero.x, FLOOR - 82, tr(`취약 ${m.vuln}`, `Vulnerable ${m.vuln}`), "debuff"); }
  afflict(m);
  const spikes = (has("thorns") ? 3 : 0) + 5 * sk("spikes");
  if (spikes && !e.dead) strike(e, spikes);
  if (m.poison) { B.hero.poison += m.poison; floatAt(hero.x, FLOOR - 74, tr(`독 ${m.poison}`, `Poison ${m.poison}`), "poison"); }
}
// what a curse or a blow can leave behind besides the hurt: cards sealed, energy drained, wounds in the deck
function afflict(m) {
  if (m.seal) sealCards(m.seal);
  if (m.sap && B.energy > 0) {
    const n = Math.min(B.energy, m.sap);
    B.energy -= n;
    floatAt(hero.x + 12, FLOOR - 58, tr(`에너지 -${n}`, `Energy -${n}`), "debuff");
    snd("sap", 520, 0.3, "sawtooth", 0.035, 0.4);
  }
  if (m.wound) addWounds(m.wound);
}
const SEAL_T = 4;
function sealCards(n) {
  const can = shuffle(B.hand.filter((c) => !(c.seal > 0) && !stat(c).unplay)).slice(0, n);
  if (!can.length) return;
  for (const c of can) c.seal = SEAL_T;
  floatAt(hero.x, FLOOR - 96, tr(`봉인! 카드 ${can.length}장`, `Sealed! ${can.length} card${can.length > 1 ? "s" : ""}`), "debuff");
  snd("seal", 240, 0.35, "square", 0.04, 0.6);
  renderHand();
}
function addWounds(n) {
  for (let i = 0; i < n; i++) {
    const w = { id: "wound", up: false, uid: R.uid++, tmp: true };
    if (B.hand.length < RT.handCap) B.hand.push(w);
    else B.draw.splice(ri(0, B.draw.length), 0, w);
  }
  floatAt(hero.x, FLOOR - 108, tr(`상처 카드 +${n}`, `+${n} Wound`), "debuff");
  renderHand(true);
}
// a guard put up just before a blow: it glances off, half of it goes back, the monster reels, and the next card is a counter
const guardable = (m) => m.t === "atk" && !m.peril;
function parried(e, m) {
  const b = B, d = enemyDmg(e, m);
  b.perfects++;
  b.parriesN = (b.parriesN || 0) + 1;
  if (b.parriesN >= 3) R.st.pa3 = true;
  b.pStreak = (b.pStreak || 0) + 1;
  R.st.pStreak = Math.max(R.st.pStreak || 0, b.pStreak);
  moGain(16);
  R.st.parries = (R.st.parries || 0) + 1;
  META.st.parries = (META.st.parries || 0) + 1;
  questProg("parry");
  floatAt(hero.x + 8, FLOOR - 70, tr("패링!", "Parry!"), "perfect parry");
  if (has("hellmail") && !e.dead) { e.poison += 5; floatAt(e.x, e.y - e.D.top - 22, tr("독 5", "Poison 5"), "poison"); }
  addFx(sparkFx, hero.x + 18, FLOOR - 24, {});
  SPK.parry(hero.x + 18, FLOOR - 26);
  snd("parry", 1560, 0.08, "square", 0.05, 0.5);
  setTimeout(() => snd("parry2", 2090, 0.16, "triangle", 0.04, 0.8), 40);
  shake(0.15, 2);
  slowT = Math.max(slowT, 0.22);
  hitStop(0.06);
  kick(3);
  const st = $("stage");
  st.classList.remove("parry"); void st.offsetWidth; st.classList.add("parry");
  gainUlt(8);
  gainFever(10);
  gainXP(1);
  b.combo++;
  R.st.combo = Math.max(R.st.combo, b.combo); questProg("combo", b.combo, true);
  b.comboT = chainTime();
  updateCombo(true);
  b.ctrT = DG.ctr;
  sleep(0.08).then(() => {
    if (B !== b || !b.live || e.dead) return;
    floatAt(e.x, e.y - e.D.top - 10, tr("튕겨냄", "Deflected"), "buff");
    strike(e, Math.max(2, Math.round(d * (has("mirror") ? 1.5 : 0.5))));
    if (!e.dead) poiseHit(e, e.poiseMax * 0.35);
  });
  checkAch();
}
// a dodge that met a blow: a plain one is merely safe; a perfect one (pressed just before) turns the fight
function slipped(e, m, perfect) {
  const b = B;
  b.dodgeHit = true;
  b.fat = 0;
  R.st.slips = (R.st.slips || 0) + 1;
  if (perfect) R.st.perfect = (R.st.perfect || 0) + 1;
  if (!perfect) {
    floatAt(hero.x, FLOOR - 70, tr("회피", "Dodged"), "good");
    snd("dodge", 900, 0.1, "triangle", 0.04, 1.4);
    gainFever(3);
    moGain(3);
    b.pStreak = 0;
    return;
  }
  b.perfects++;
  b.pdodges = (b.pdodges || 0) + 1;
  if (b.pdodges >= 5) R.st.pd5 = true;
  b.pStreak = (b.pStreak || 0) + 1;
  R.st.pStreak = Math.max(R.st.pStreak || 0, b.pStreak);
  if (m.peril) { META.st.perilSlips = (META.st.perilSlips || 0) + 1; questProg("peril"); }
  questProg("pdodge");
  moGain(m.peril ? 22 : 14);
  floatAt(hero.x, FLOOR - 70, m.peril ? tr("간파!", "Saw it coming!") : tr("저스트 회피!", "Just Dodge!"), "perfect");
  SPK.dodge(hero.x, FLOOR, true);
  snd("dodge", 1100, 0.12, "triangle", 0.05, 1.6);
  setTimeout(() => snd("dodge2", 1480, 0.1, "triangle", 0.04, 1.3), 60);
  slowT = Math.max(slowT, m.peril ? 0.45 : 0.3);
  const st = $("stage");
  st.classList.remove("slip"); void st.offsetWidth; st.classList.add("slip");
  META.st.dodges = (META.st.dodges || 0) + 1;
  gainUlt(10);
  gainFever(m.peril ? 22 : 12);
  gainXP(m.peril ? 3 : 1);
  b.combo++;
  R.st.combo = Math.max(R.st.combo, b.combo); questProg("combo", b.combo, true);
  b.comboT = chainTime();
  updateCombo(true);
  // ready to go again at once, and the next card is a counter
  b.dodgeCd = 0;
  b.ctrT = DG.ctr;
  // the riposte: slipping a perilous blow opens the monster wide, and it lands double
  sleep(0.1).then(() => {
    if (B !== b || !b.live || e.dead) return;
    addFx(m.peril ? critFx : sparkFx, e.x, e.y - Math.min(30, e.D.top * 0.4), {});
    strike(e, (4 + b.hero.str + (has("cloak") ? 8 : 0) + 7 * sk("riposte")) * (m.peril ? 2 : 1), m.peril ? "crit" : "dmg");
    floatAt(e.x, e.y - e.D.top - 10, tr("반격", "Counter"), "buff");
  });
  checkAch();
}
// a monster calls more into the line (three at most): they rise beside it, lesser than their kind
function summonFoes(e, m) {
  const b = B;
  let made = 0;
  for (let k = 0; k < (m.n || 1) && alive().length < 3; k++) {
    const x = freeSpot(e);
    if (x === null) break;
    const s = makeEnemy(m.summon, x, R.floor);
    s.max = s.hp = Math.max(6, Math.round(s.max * 0.55));
    s.poiseMax = s.poise = Math.round(Math.max(8, s.hp * 0.7));
    s.minion = true;
    s.period = periodOf(s);
    s.atb = 0;
    s.lx = 0;
    b.enemies.push(s);
    addFx(poofFx, x, FLOOR - 4, { scale: 1 });
    addFx(curseFx, x, FLOOR, {});
    seeFoe(s);
    made++;
  }
  if (!made) return;
  floatAt(e.x, e.y - e.D.top - 24, tr("소환!", "Summon!"), "peril");
  snd("summon", 150, 0.6, "sawtooth", 0.05, 2.2);
  shake(0.2, 2);
  buildEnemyUI();
}
// a free place in the line: in front of the summoner, behind it, or further out, clear of the living and the hero
function freeSpot(e) {
  const live = alive(), span = e.D.boss ? 88 : 62;
  for (const x of [e.x - span, e.x + span * 0.8, e.x - span * 1.7, e.x + span * 1.5]) {
    if (x < HOME + 74 || x > W - 22) continue;
    if (live.every((o) => Math.abs(o.x - x) >= (o.D.boss ? 70 : 44))) return Math.round(x);
  }
  return null;
}
// a move that isn't a blow plays out on its own while the fight goes on
async function enemyMove(e) {
  const m = e.intent, b = B;
  e.st = "busy";
  e.block = 0;
  if (m.nm && m.t !== "flee") floatAt(e.x, e.y - e.D.top - 30, m.nm, "skill");
  b.acts = (b.acts || 0) + 1;
  if (e.D.boss && A(10)) { e.str += 1; floatAt(e.x, e.y - e.D.top - 6, tr("힘 +1", "Strength +1"), "buff"); }
  if (m.thorns) {
    // spikes out: a while, every card that strikes it pays for it
    e.thorns = m.thorns; e.thornT = m.dur || 3;
    floatAt(e.x, e.y - e.D.top - 8, tr("가시 반격 태세!", "Thorns up!"), "peril");
    snd("thorn", 260, 0.3, "sawtooth", 0.04, 1.6);
    if ((META.st.thornTips || 0) < 1 && !B.tut) { META.st.thornTips = 1; saveMeta(); coachTip(tr("가시 반격 태세", "Thorns"), tr("가시가 돋은 동안 공격하면 반격당해요. 가시가 사라질 때까지 피하며 기다리거나, 다른 적을 노리세요", "Strike it while its spikes are out and you get hurt back. Dodge and wait for them to go, or hit another monster")); }
  }
  if (m.t === "def" || m.t === "thorn") {
    if (m.b) { e.block += m.b; floatAt(e.x, e.y - e.D.top + 8, `+${m.b}`, "block"); }
    snd("eblock", 500, 0.15, "sine", 0.04, 0.7);
    if (m.str) { e.str += m.str; floatAt(e.x, e.y - e.D.top - 6, tr(`힘 +${m.str}`, `Strength +${m.str}`), "buff"); }
    e.skin = m.thorns ? SKIN.thorn : SKIN.ice; e.skinT = 0.4;
    renderEnemies();
    await sleep(0.5);
  } else if (m.t === "ghost") {
    // it thins to a shadow: blows pass mostly through it for a while
    e.ghostT = m.dur || 2.5;
    floatAt(e.x, e.y - e.D.top - 8, tr("실체 소멸!", "Faded!"), "debuff");
    snd("ghost", 700, 0.5, "sine", 0.04, 0.3);
    if ((META.st.ghostTips || 0) < 1 && !B.tut) { META.st.ghostTips = 1; saveMeta(); coachTip(tr("실체 소멸", "Faded"), tr("흐릿해진 적은 공격이 거의 통하지 않아요. 다시 선명해질 때 공격하세요", "A faded monster takes almost nothing. Strike once it is solid again")); }
    renderEnemies();
    await sleep(0.5);
  } else if (m.t === "heal") {
    // a rite that mends: itself, or every monster still standing
    for (const o of m.all ? alive() : [e]) {
      const n = Math.min(o.max - o.hp, Math.max(1, Math.round(o.max * m.healP)));
      if (n <= 0) continue;
      o.hp += n;
      floatAt(o.x, o.y - o.D.top + 8, `+${n}`, "heal");
      o.skin = SKIN.drain; o.skinT = 0.6;
      addFx(healFx, o.x, FLOOR, {});
    }
    snd("eheal", 520, 0.4, "triangle", 0.04, 1.6);
    renderEnemies();
    await sleep(0.6);
  } else if (m.t === "summon") {
    summonFoes(e, m);
    await sleep(0.6);
  } else if (m.t === "buff") {
    e.str += m.str;
    e.skin = SKIN.red; e.skinT = 0.5;
    floatAt(e.x, e.y - e.D.top + 8, tr(`힘 +${m.str}`, `Strength +${m.str}`), "buff");
    snd("buff", 220, 0.3, "sawtooth", 0.04, 1.6);
    renderEnemies();
    await sleep(0.6);
  } else if (m.t === "flee") {
    // the treasure gets away
    floatAt(e.x, e.y - e.D.top - 10, tr("도망쳤다!", "It got away!"), "info");
    snd("flee", 900, 0.35, "triangle", 0.04, 2.2);
    e.ltx = W - e.x + 40;
    await sleep(0.45);
    if (B !== b || e.dead) return;
    e.dead = true;
    e.fled = true;
    e.fade = 0;
    e.ltx = 0;
    if (b.focus === e) b.focus = null;
    renderAll();
    return;
  }
  if (B !== b || e.dead) return;
  if (e.st === "busy") nextIntent(e);
  renderAll();
}

function hurtHero(d, poison = false, pierce = false) {
  if (!poison && has("helm") && R.hp <= R.max * 0.3) d = Math.max(1, Math.round(d * 0.7));
  if (!poison && has("dhorn")) d = Math.round(d * 1.1);
  let dmg = d;
  if (!poison && !pierce) {
    const bl = Math.min(B.hero.block, d);
    B.hero.block -= bl;
    dmg = d - bl;
    if (bl && !dmg) { floatAt(HOME, FLOOR - 58, tr(`막음 ${bl}`, `Blocked ${bl}`), "blocked"); snd("tink", 1200, 0.1, "square", 0.04, 0.8); renderAll(); return; }
    if (bl) floatAt(HOME + 14, FLOOR - 72, tr(`막음 ${bl}`, `Blocked ${bl}`), "blocked");
  }
  R.hp = Math.max(0, R.hp - dmg);
  B.taken = (B.taken || 0) + dmg;
  if (!poison && dmg > 0) { dropCombo(true); B.hitsTaken++; B.pStreak = 0; moGain(-30); }
  hero.hurtT = 0.35;
  hero.flash = 0.09;
  shake(0.25, 2.5);
  if (!poison) kick(-3);
  if (!poison && (dmg >= 12 || pierce)) hitStop(0.06);
  floatAt(HOME, FLOOR - 58, String(dmg), poison ? "poison" : "hurt");
  snd("hurt", 120, 0.2, "square", 0.06, 0.6);
  noise(0.12, 0.07);
  $("stage").classList.remove("ouch");
  void $("stage").offsetWidth;
  $("stage").classList.add("ouch");
  renderAll();
  if (R.hp <= 0 && B.live) die();
}

async function winBattle() {
  B.busy = true;
  B.live = false;
  B.over = true;
  B.queue = [];
  B.swapMode = false;
  B.pend = null; B.tok = null; B.commit = false;
  hero.iT = 0;
  // the fever gauge carries over to the next fight, unless it was just spent
  R.fever = B.feverT > 0 ? 0 : Math.floor(B.fever);
  endFever();
  hero.tx = HOME;
  renderAll();
  await sleep(0.8);
  banner(R.practice ? tr("훈련 완료!", "Training complete!") : B.kind === "boss" ? tr("보스 격파!", "Boss defeated!") : B.kind === "elite" ? tr("강적 격파!", "Elite defeated!") : tr("승리!", "Victory!"), "win");
  addFx(levelFx, HOME, FLOOR, {});
  snd("win", 523, 0.2, "triangle", 0.06, 1.5);
  setTimeout(() => snd("win2", 784, 0.3, "triangle", 0.06, 1.5), 140);
  await sleep(0.45);
  if (R.practice) { await sleep(1.2); toTitle(); return; }
  if (!B.hitsTaken) { R.st.flawless = true; if (B.kind !== "fight") R.st.flawElite = true; }
  if ((B.clock || 0) <= 10) R.st.speed10 = true;
  if (B.kind === "boss" && R.hp <= R.max * 0.1) R.st.lowBoss = true;
  await showGrade();
  // levels earned in the last moments are chosen before the spoils
  while (R.lvUp > 0) await showLevelUp();
  R.wins++;
  if (R.demon) META.st.demons = (META.st.demons || 0) + B.enemies.filter((e) => e.dead && !e.D.treasure).length;
  if (R.hp <= 5) R.st.clutch = true;
  if (has("ember")) healHero(6);
  R.gold += B.gold;
  B.banked = true;
  questProg("gold", B.gold);
  if (!B.flusters) questProg("calm");
  if (B.kind === "boss" || B.kind === "elite") {
    questProg("elite");
    if (has("chalice")) { R.max += 4; R.hp += 4; }
  }
  keepCombo();
  if (B.kind === "boss") {
    META.st.bosses++;
    saveMeta();
    questProg("boss");
    if (R.floor >= runTop()) return victory();
    // the tower goes on: heal up, take a relic, and the next ten floors rise
    R.max += 5;
    healHero(Math.round(R.max * 0.35));
    R.hp = Math.min(R.max, R.hp);
    R.boss = bossFor(R.floor / 10);
    R.path.push(...makePath(R.floor / 10));
    saveBest();
    checkAch();
    return showTreasure(tr(`${R.floor}층 돌파! 보스의 보물상자에서 유물을 고르세요`, `Floor ${R.floor} cleared! Pick a relic from the boss's chest`));
  }
  if (B.kind === "elite") {
    R.elites++; META.st.elites++; saveMeta(); R.max += 6; R.hp += 6;
    // a fallen elite leaves a chest behind: it opens where it fell, and what was inside is shown before the spoils
    const relic = relicPool(1)[0];
    if (relic) await dropChest(relic);
  }
  const pot = Math.random() < (B.kind === "elite" ? 0.6 : 0.35) + (has("belt") ? 0.25 : 0) ? gainPotion() : null;
  checkAch();
  showReward(B.kind === "elite", B.gold, null, pot);
}

async function die() {
  B.busy = true;
  B.live = false;
  B.over = true;
  B.queue = [];
  B.swapMode = false;
  B.pend = null; B.tok = null; B.commit = false;
  hero.iT = 0;
  endFever();
  if (has("phoenix") && !R.phoenix) {
    R.phoenix = true;
    await sleep(0.3);
    R.hp = Math.round(R.max * 0.5);
    addFx(levelFx, HOME, FLOOR, {});
    banner(tr("불사조의 가호", "The phoenix rises!"));
    snd("phoenix", 440, 0.6, "triangle", 0.07, 2);
    floatAt(HOME, FLOOR - 60, `+${R.hp}`, "heal");
    renderAll();
    await sleep(0.8);
    if (B.enemies.some((e) => !e.dead)) {
      B.busy = false;
      B.live = true;
      B.over = false;
      for (const e of alive()) { e.atb = Math.min(e.atb, 0.4); if (e.st !== "busy") e.st = "charge"; e.ltx = 0; }
      renderAll();
      battleLoop();
    }
    return;
  }
  hero.dead = true;
  const act = createAct(dissolveFx, { x: hero.x, y: FLOOR, seed: 4 });
  act.X = hero.x; act.noTrim = true;
  hero.act = act;
  snd("dead", 200, 1.2, "sawtooth", 0.06, 0.2);
  await sleep(2.2);
  hero.act = null;
  if (R.practice) { banner(tr("다시 해 봐요!", "Try again!")); await sleep(1.2); toTitle(); return; }
  runOver(false);
}
// the run is over, by a fall or by giving up: souls, records, and the way back
function runOver(quit) {
  // the best this mode had before this run, to tell a new record from an old one
  const was = (R.demon ? best.dfloor : best.floor) || 0;
  saveBest();
  keepCombo();
  const souls = earnSouls(false);
  earnCoins(false);
  $("overhead").innerHTML = runHead(false, souls);
  $("overinfo").innerHTML = runStats();
  $("overextra").innerHTML = endExtra();
  $("overrank").hidden = !!R.daily;
  recordClimb(false);
  const top = R.demon ? best.dfloor : best.floor, tw = R.demon ? tr("악마탑 ", "Demon Tower ") : "";
  $("rankline").innerHTML = R.floor > was && was ? tr(`<em class="newrec">${tw}새 최고 기록!</em> ${R.floor}층`, `<em class="newrec">${tw}New best!</em> Floor ${R.floor}`) : top ? tr(`${tw}최고 기록 ${top}층`, `${tw}Best: floor ${top}`) : "";
  $("overtitle").textContent = quit ? tr("포기했다", "You gave up") : tr("쓰러졌다", "You fell");
  $("revive").hidden = quit || !!R.revived;
  showScreen("over");
}

// ---------- stage fx helpers ----------

function addFx(mod, x, y, o = {}) {
  const fx = createFx(mod, { x, y, flip: !!o.flip, seed: ri(1, 99), ...(o.opts || {}) });
  const s = o.scale || 1, f = s !== 1 ? createFrame(Math.ceil(mod.meta.size[0]), Math.ceil(mod.meta.size[1]), 0, 0) : null;
  let t = 0;
  const item = {
    update(dt) { t += dt; fx.update(dt); if (o.life && t > o.life) fx.stop(); },
    draw(fr) {
      if (!f) return fx.draw(fr);
      // scaled: draw at its own origin, then blow it up round (x, y)
      clearFrame(f);
      const [ox, oy] = mod.meta.origin;
      fx.options.x = ox; fx.options.y = oy;
      fx.draw(f);
      blit(f, fr, Math.round(x - ox * s), Math.round(y - oy * s), s);
    },
    done: () => fx.done() || (mod.meta.loop && !o.life && t > 3),
  };
  fxs.push(item);
  return item;
}
function shake(t, a) { if (!OPT.shake) return; shakeT = Math.max(shakeT, t); shakeA = Math.max(shakeA * (shakeT > 0 ? 1 : 0), a); }
// ---------- weight: a blow that lands holds the picture still for a few frames, the camera jolts the way it went,
// and a monster that falls bursts into its own pixels ----------
let stopT = 0, kickX = 0, kickY = 0, bits = [];
function hitStop(t) { if (B && B.kind !== "demo") stopT = Math.max(stopT, t); }
function kick(dx, dy = 0) {
  if (!OPT.shake) return;
  if (Math.abs(dx) >= Math.abs(kickX)) kickX = dx;
  if (Math.abs(dy) >= Math.abs(kickY)) kickY = dy;
}
function punchZoom() {
  const st = $("stage");
  if (calm.matches || !OPT.shake || st.classList.contains("finale")) return;
  st.classList.remove("punch"); void st.offsetWidth; st.classList.add("punch");
  clearTimeout(punchZoom.t);
  punchZoom.t = setTimeout(() => st.classList.remove("punch"), 320);
}
function shatter(e, k = 1) {
  const f = e.f, C = f.color, s = e.D.scale || 1, big = bulk(e.D), [, , ox, oy] = boxOf(e.D);
  const x0 = Math.round(e.x + e.lx - ox * s), y0 = Math.round(e.y - oy * s), pts = [];
  for (let i = 0; i < C.length; i++) if ((C[i] >>> 24) > 150) pts.push(i);
  if (!pts.length) return;
  // the middle of the body, for the pieces to fly out from
  let mx = 0, my = 0;
  for (const i of pts) { mx += i % f.w; my += (i / f.w) | 0; }
  mx /= pts.length; my /= pts.length;
  const n = Math.min(pts.length, Math.round((44 + 18 * big) * k)), step = pts.length / n;
  for (let j = 0; j < n; j++) {
    const i = pts[Math.min(pts.length - 1, Math.floor((j + Math.random()) * step))], px = i % f.w, py = (i / f.w) | 0;
    bits.push({
      x: x0 + px * s, y: y0 + py * s, c: C[i] >>> 0, sz: big > 1 ? 3 : 2, t: 0, life: rnd(0.55, 1.15), glow: Math.random() < 0.3,
      // away from the hero, up and out from the middle
      vx: (px - mx) * rnd(3, 6) * s + rnd(30, 110), vy: (py - my) * rnd(1.5, 3) * s - rnd(110, 230),
    });
  }
  if (bits.length > 500) bits.splice(0, bits.length - 500);
}
function updateBits(dt) {
  for (const p of bits) {
    p.t += dt;
    p.vy += 620 * dt;
    p.x += p.vx * dt;
    p.y += p.vy * dt;
    if (p.y >= FLOOR - 1 && p.vy > 0) { p.y = FLOOR - 1; p.vy *= -0.34; p.vx *= 0.55; }
  }
  bits = bits.filter((p) => p.t < p.life);
}
function drawBits() {
  const C = frame.color, L = frame.light;
  for (const p of bits) {
    // white-hot as they burst, then their own colour, fading as they settle
    const k = Math.min(1, (p.life - p.t) / 0.3), hot = Math.max(0, 1 - p.t / 0.12);
    const c = (Math.round(255 * k) << 24) | ((hot ? tintc(p.c, 0xffffffff, hot) : p.c) & 0xffffff);
    const x = Math.round(p.x), y = Math.round(p.y);
    for (let v = 0; v < p.sz; v++) for (let u = 0; u < p.sz; u++) {
      const xx = x + u, yy = y - v;
      if (xx < 0 || yy < 0 || xx >= W || yy >= H) continue;
      put(C, yy * W + xx, c);
      if (p.glow) addL(L, yy * W + xx, scaleL(p.c, 0.4 * k));
    }
  }
}

// ---------- update + draw ----------

let heroT = 0;
function update(dt) {
  // the jolt springs back (first, so a jolt dealt this step shows whole through its hit-stop)
  if (kickX || kickY) {
    const k = Math.min(1, dt * 16);
    kickX -= kickX * k; kickY -= kickY * k;
    if (Math.abs(kickX) < 0.3) kickX = 0;
    if (Math.abs(kickY) < 0.3) kickY = 0;
  }
  tickWaits(dt);
  if (scene === "battle" && B && B.live && !demo) battleTick(dt);
  const frozen = hero.act && hero.act.frozen;
  heroT += dt;
  // hero sliding between home and where a move needs him
  const dx = hero.tx - hero.x;
  if (Math.abs(dx) > 0.5) hero.x += Math.sign(dx) * Math.min(Math.abs(dx), dt * 620);
  else hero.x = hero.tx;
  if (hero.act) hero.act.update(dt * (hero.act.rate || 1.15));
  updateTrims(dt);
  hero.hurtT -= dt; hero.flash -= dt; hero.ghost -= dt;
  if (!frozen && B) for (const e of B.enemies) {
    if (!(e.timeT > 0)) e.fx.update(dt);
    e.lx += (e.ltx - e.lx) * Math.min(1, dt * (e.st === "lunge" ? 34 : 18));
    e.flash -= dt;
    e.skinT -= dt;
    if (e.dead) e.fade = Math.max(0, e.fade - dt * 3);
  }
  if (!frozen) for (const f of fxs) f.update(dt);
  if (!frozen) SPK.update(dt);
  fxs = fxs.filter((f) => !f.done());
  if (!frozen && bits.length) updateBits(dt);
  if (ambient) ambient.update(dt);
  if (fire) fire.update(dt);
  if (shakeT > 0) shakeT -= dt;
}

// ---------- what flutters: a cape on the knight, headband tails on the fighter, a hood's tail on the mage; each a
// little chain pinned to the body that trails behind as he moves ----------
const TRIMS = {
  blade: [{ part: P_.chest, row: 8, n: 7, len: 2.6, w: 1, wx: 4, cape: true, mat: "red", g: 95, wind: 120 }],
  monk: [{ part: P_.head, row: 3, n: 5, len: 2.6, w: 1, mat: "red", g: 70, wind: 150 }, { part: P_.head, row: 3, n: 4, len: 2.6, w: 1, mat: "red", g: 110, wind: 120, dy: 1 }],
  mage: [{ part: P_.head, n: 5, len: 2.4, w: 2, mat: "hood", g: 170, wind: 70, dy: 2 }],
  archer: [{ part: P_.head, row: 1, n: 6, len: 2.5, w: 2, mat: "auburn", g: 110, wind: 120, dy: 1 }],
  berserker: [{ part: P_.chest, row: 8, n: 6, len: 2.6, w: 2, wx: 3, cape: true, mat: "fur", g: 90, wind: 90 }],
};
let trims = [], trimHero = "";
const anchorMemo = new WeakMap();
// where a trim is pinned on a pose: the hindmost pixel of its part (on the row asked for), feet at (0, 0)
function anchorOf(r, t, ti) {
  let m = anchorMemo.get(r);
  if (!m) anchorMemo.set(r, (m = {}));
  const key = trimHero + ti;
  if (m[key] !== undefined) return m[key];
  let best = null;
  // (the row asked for may be hidden in this pose: then the part's top back corner)
  for (const strict of [true, false]) {
    for (let k = 0; k < r.n; k++) {
      if (r.part[k] !== t.part || r.tone[k] === 5) continue;
      if (strict && t.row !== undefined && (r.src[k] < 0 || ((r.src[k] / 24) | 0) !== t.row)) continue;
      if (!best || r.xs[k] - r.ys[k] * (strict ? 0 : 1) < best[0] - best[1] * (strict ? 0 : 1) || (r.xs[k] === best[0] && r.ys[k] > best[1])) best = [r.xs[k], r.ys[k]];
    }
    if (best) break;
  }
  if (best) best = [best[0], best[1] + (t.dy || 0)];
  return (m[key] = best);
}
// the knight waits with his blade up; the others with open hands
const HOLD = { blade: { weapon: "sword", fx: 12, sa: -0.85 }, archer: { weapon: "bow", sa: -0.4, fx: 12 }, berserker: { weapon: "greatsword", fx: 9, sa: -0.45 } };
const holdOf = (id) => HOLD[id] || null;
function idlePose() {
  const breathe = Math.floor(heroT * 2.5) & 1;
  let q = { ...READY, ...(scene === "rest" ? null : holdOf(dressed)), crouch: READY.crouch + breathe, fy: READY.fy + breathe, by: READY.by + breathe };
  const moving = Math.abs(hero.tx - hero.x) > 1;
  if (moving) q = { ...q, lean: 4, crouch: 5, ffx: 10, fbx: -9, ghost: true };
  if (hero.iT > 0) q = { ...q, lean: -7, crouch: 7, ghost: true };
  if (hero.hurtT > 0) q = { ...q, lean: -5, crouch: 4, fx: 4, fy: -27, bx: 2, by: -25, hx: -2, ffx: 4, fbx: -9 };
  else if (B && B.fluster > 0 && scene === "battle") { const w = Math.sin(heroT * 7); q = { ...q, lean: Math.round(w * 5), crouch: q.crouch + 3, hx: Math.round(w * 2), fy: q.fy + 4, by: q.by + 4 }; }
  if (scene === "rest") q = { ...q, crouch: 9, fx: 8, fy: -10, bx: 10, by: -12, ffx: 6, fbx: -6 };
  return q;
}
// the body as it stands this moment: its pose, and where its feet are
function heroPoseNow() {
  if (hero.act) {
    const q = hero.act.pose;
    if (!q || hero.act.noTrim) return null;
    return { q, bx: Math.round(hero.act.X ?? hero.x) + Math.round(q.x ?? 0), by: FLOOR + Math.round(q.y ?? 0) };
  }
  if (hero.dead) return null;
  return { q: idlePose(), bx: Math.round(hero.x), by: FLOOR };
}
function updateTrims(dt) {
  const spec = TRIMS[dressed] || [], hp = heroPoseNow();
  if (trimHero !== dressed || trims.length !== spec.length) { trimHero = dressed; trims = spec.map(() => null); }
  if (!hp || dt <= 0) return;
  const r = posed(hp.q);
  spec.forEach((t, ti) => {
    const a = anchorOf(r, t, ti);
    if (!a) return;
    const ax = hp.bx + a[0], ay = hp.by + a[1];
    let ch = trims[ti];
    // (re)pinned: a chain hanging straight down from where it is pinned
    if (!ch || Math.hypot(ch[0].x - ax, ch[0].y - ay) > 40) ch = trims[ti] = Array.from({ length: t.n }, (_, i) => ({ x: ax - i * 0.6, y: ay + i * t.len, px: ax - i * 0.6, py: ay + i * t.len }));
    ch[0].x = ax; ch[0].y = ay;
    const k2 = dt * dt, wind = -(t.wind || 100) * (0.75 + 0.35 * Math.sin(heroT * 5.3 + ti * 1.7));
    for (let i = 1; i < ch.length; i++) {
      const p = ch[i], vx = (p.x - p.px) * 0.9, vy = (p.y - p.py) * 0.9;
      p.px = p.x; p.py = p.y;
      p.x += vx + wind * k2;
      p.y += vy + t.g * k2;
    }
    for (let it = 0; it < 3; it++) for (let i = 1; i < ch.length; i++) {
      const a0 = ch[i - 1], p = ch[i], dx = p.x - a0.x, dy = p.y - a0.y, d = Math.hypot(dx, dy) || 1e-6;
      p.x = a0.x + (dx / d) * t.len; p.y = a0.y + (dy / d) * t.len;
      // the floor holds it up
      if (p.y > FLOOR - 1) p.y = FLOOR - 1;
    }
  });
}
function drawTrims(f) {
  const spec = TRIMS[dressed] || [];
  if (!spec.length || !heroPoseNow()) return;
  const C = f.color, ink = hex(COSTUME[dressed]?.ink || "#140c1c") >>> 0;
  const dot = (x, y, c) => { x = Math.round(x); y = Math.round(y); if (x >= 0 && y >= 0 && x < W && y < H) C[y * W + x] = c; };
  const seg = (a, b, w, c, grow) => {
    const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) * 2));
    for (let j = 0; j <= n; j++) {
      const x = a.x + ((b.x - a.x) * j) / n, y = a.y + ((b.y - a.y) * j) / n;
      for (let u = -grow; u < w + grow; u++) for (let v = -grow; v <= grow; v++) dot(x + v, y + u, c);
    }
  };
  spec.forEach((t, ti) => {
    const ch = trims[ti];
    if (!ch) return;
    const M = subMat(MAT[t.mat] || MAT.red);
    if (t.cape) {
      // each link a row of cloth reaching back from the chain, wider to the hem: an ink line round, the inside lit, the
      // back edge and the hem in shade
      const span = (i) => Math.round(t.wx * (0.45 + (0.55 * i) / (ch.length - 1)));
      const row = (a, b, i, fill) => {
        const n = Math.max(1, Math.ceil(Math.hypot(b.x - a.x, b.y - a.y) * 2)), w = span(i);
        for (let j = 0; j <= n; j++) {
          const x = a.x + ((b.x - a.x) * j) / n, y = a.y + ((b.y - a.y) * j) / n;
          for (let v = fill ? 0 : -1; v <= w + (fill ? 0 : 1); v++) for (let u = fill ? 0 : -1; u <= (fill ? 0 : 1); u++) {
            const tn = v >= w ? 3 : v >= w - 1 || i === ch.length - 1 ? 2 : i <= 1 && v <= 1 ? 0 : 1;
            dot(x - v, y + u, fill ? M[tn] : ink);
          }
        }
      };
      for (let i = 1; i < ch.length; i++) row(ch[i - 1], ch[i], i, false);
      for (let i = 1; i < ch.length; i++) row(ch[i - 1], ch[i], i, true);
      return;
    }
    // an ink line round it, then the cloth: lit along its top, dark to its tip
    if (t.w > 1) for (let i = 1; i < ch.length; i++) seg(ch[i - 1], ch[i], t.w, ink, 1);
    for (let i = 1; i < ch.length; i++) seg(ch[i - 1], ch[i], t.w, M[Math.min(3, (t.w > 1 ? 1 : 0) + Math.floor((i * 3) / ch.length))], 0);
    for (let i = 1; i < Math.min(3, ch.length); i++) seg(ch[i - 1], ch[i], 1, M[0], 0);
  });
}
function drawHero(f) {
  drawTrims(f);
  if (hero.act) {
    hero.act.draw(f, { target: false });
    return;
  }
  if (hero.dead) return;
  const q = idlePose();
  const r = posed(q), col = skinned(r), bx = Math.round(hero.x), by = FLOOR, C = f.color;
  // a soft shadow
  for (let x = -10; x <= 10; x++) { const i = by * W + bx + x; if (i >= 0 && i < C.length) C[i] = (C[i] & 0xffffff) | (110 << 24); }
  const flash = hero.flash > 0;
  // slipping a blow: two fading after-images trail him
  if (hero.iT > 0) for (const [off, a] of [[18, 70], [9, 130]]) for (let i = 0; i < r.n; i++) {
    const px = bx + off + r.xs[i], py = by + r.ys[i];
    if (px >= 0 && py >= 0 && px < W && py < H) put(C, py * W + px, (a << 24) | 0xe8d070);
  }
  for (let i = 0; i < r.n; i++) {
    const px = bx + r.xs[i], py = by + r.ys[i];
    if (px < 0 || py < 0 || px >= W || py >= H) continue;
    C[py * W + px] = flash ? 0xffffffff : col[i];
  }
}

// flustered: three little stars wheel round his head
const STAR = [hex("#fff8d0") >>> 0, hex("#ffd24a") >>> 0, hex("#c8781a") >>> 0];
function drawDizzy(f) {
  const r = posed(idlePose());
  let top = 0;
  for (let i = 0; i < r.n; i++) if (r.ys[i] < top) top = r.ys[i];
  const cx = Math.round(hero.x) + 1, cy = FLOOR + top - 4, C = f.color, L = f.light;
  for (let k = 0; k < 3; k++) {
    const a = heroT * 6 + (k * Math.PI * 2) / 3, x = Math.round(cx + Math.cos(a) * 9), y = Math.round(cy + Math.sin(a) * 3);
    const dim = Math.sin(a) < 0 ? 1 : 0;
    for (const [dx, dy, t] of [[0, 0, 0], [1, 0, 1], [-1, 0, 1], [0, 1, 1], [0, -1, 1], [2, 0, 2], [-2, 0, 2], [0, 2, 2], [0, -2, 2]]) {
      const px = x + dx, py = y + dy;
      if (px < 0 || py < 0 || px >= W || py >= H) continue;
      C[py * W + px] = STAR[Math.min(2, t + dim)];
      if (!t) L[py * W + px] = hex("#806020") >>> 0;
    }
  }
}
const AURA = hex("#ff4a1a") >>> 0;
function draw() {
  clearFrame(frame);
  if (ambient) ambient.draw(frame);
  // enemies
  if (B && scene === "battle") for (const e of B.enemies) {
    if (e.fade <= 0) continue;
    clearFrame(e.f);
    e.fx.draw(e.f);
    const s = e.D.scale || 1, [, , ox, oy] = boxOf(e.D);
    // demons smoulder: a low glow of hellfire round each, so the dark ones stand out of the dark
    if (e.D.demon && !e.dead) painterFor(e.f).glow(ox, oy - e.D.top * 0.5, e.D.top * 0.7, e.D.aura || AURA, 0.22 + 0.04 * Math.sin(heroT * 3 + e.x));
    let tint = e.flash > 0 ? 0xffffffff : e.skinT > 0 ? e.skin : 0, tk = e.flash > 0 ? 0.85 : e.skinT > 0 ? 0.55 * Math.min(1, e.skinT / 0.3) : 0, wob = 0;
    if (!tint && B.live && !e.dead && !e.broken && B.kind !== "demo") {
      const m = e.intent;
      if (e.timeT > 0) { tint = SKIN.ice; tk = 0.42 + 0.08 * Math.sin(heroT * 6); }
      // a blow gathering: it glows hotter and trembles harder until it lets go
      else if (e.st === "wind") {
        const p = 1 - Math.max(0, e.stT) / e.windT;
        if (p < 0.78) { tint = m.t === "curse" ? SKIN.curse : SKIN.red; tk = (m.peril ? 0.25 : 0.12) + 0.5 * p; }
        else { tint = 0xffffffff; tk = 0.35 + 1.2 * (p - 0.78); }
        wob = Math.round(Math.sin(heroT * 50) * (0.4 + 1.4 * p));
      }
      else if (e.st === "lunge") { tint = 0xffffffff; tk = 0.5; }
      else if (e.thornT > 0) { tint = SKIN.thorn; tk = 0.2 + 0.14 * Math.sin(heroT * 12); }
      else if (e.st === "ready" && hostile(m)) { tint = SKIN.red; tk = 0.1 + 0.06 * Math.sin(heroT * 14); }
      else if (e.st === "open") { tint = SKIN.open; tk = 0.24; }
      else if (e.rage) { tint = SKIN.red; tk = 0.12 + 0.08 * Math.sin(heroT * 7); }
    }
    if (e.broken > 0) wob = Math.round(Math.sin(heroT * 22) * 1.5);
    const ghost = e.ghostT > 0 && !e.dead ? 0.45 + 0.1 * Math.sin(heroT * 9) : 1;
    blit(e.f, frame, Math.round(e.x + e.lx - ox * s) + wob, Math.round(e.y - oy * s), s, tint, tk, e.fade * ghost);
    if (e.thornT > 0 && !e.dead && B.live) drawSpikes(e, Math.round(e.x + e.lx - ox * s) + wob, Math.round(e.y - oy * s), s);
  }
  if (fire) fire.draw(frame);
  if (bits.length) drawBits();
  SPK.draw(frame, "back");
  // shots in flight
  if (B && scene === "battle" && B.kind !== "demo") for (const e of B.enemies) if (e.st === "lunge" && !e.dead && ranged(e.intent) && e.intent.fx !== "breath") drawShot(e);
  drawRing();
  // the hero on his own layer, dressed, then laid over the scene
  clearFrame(heroLayer);
  drawHero(heroLayer);
  dress(heroLayer);
  bladeLight(heroLayer, !hero.act && !hero.dead);
  // sparks off the tip of a swinging blade
  const swing = hero.act && hero.act.card && SWINGS.has(hero.act.card.tag) && OPT.fx ? bladeTip(heroLayer) : null;
  if (swing) SPK.trail(swing[0], swing[1], swingLook(hero.act.card)); else SPK.endTrail();
  merge(heroLayer, frame);
  if (B && B.fluster > 0 && scene === "battle" && !hero.dead) drawDizzy(frame);
  drawGuard();
  for (const f of fxs) f.draw(frame);
  SPK.draw(frame, "front");
  composite(frame, img.data, BG);
  let sx = 0, sy = 0;
  if (shakeT > 0) { sx = Math.round(rnd(-shakeA, shakeA)); sy = Math.round(rnd(-shakeA, shakeA) * 0.6); }
  const as = hero.act ? hero.act.shake : [0, 0];
  sx += as[0] + Math.round(kickX); sy += as[1] + Math.round(kickY);
  if (sx || sy) { ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H); }
  ctx.putImageData(img, sx, sy);
  positionEnemyUI();
  syncLive();
  if (TUT || !$("tutptr").hidden) tutSync();
}
// ---------- the timing ring: it closes on the hero as a blow comes; dodge as it meets the circle ----------
// one blow comes at a time, so one ring: white while it gathers, yellow once a dodge would slip it, green for a
// perfect one; teal when the hero's block would take the whole blow anyway, red when nothing but a dodge will do
const RING = { r0: 15, k: 54, max: 86 };
let ringFlash = 0, ringCol = 0, ringTag = "", guardFlash = 0, handCue = "", btnCue = "";
function blowLeft(e) {
  // real seconds until the blow lands: the dodge runs on the player's own clock, whatever the game's speed
  if (!e || e.dead || e.broken) return null;
  const g = e.st === "wind" ? Math.max(0, e.stT) + lungeT(e.intent) : e.st === "lunge" ? Math.max(0, e.stT) : null;
  return g === null ? null : g / GAME_SPEED;
}
function circlePx(cx, cy, r, col, a, glow, dash = 0) {
  const C = frame.color, L = frame.light, n = Math.max(28, Math.round(r * 7));
  let last = -1;
  for (let i = 0; i < n; i++) {
    if (dash && Math.floor((i / n) * dash * 2) % 2) continue;
    const t = (i / n) * Math.PI * 2, x = Math.round(cx + Math.cos(t) * r), y = Math.round(cy + Math.sin(t) * r);
    if (x < 0 || y < 0 || x >= W || y >= H) continue;
    const j = y * W + x;
    if (j === last) continue;
    last = j;
    put(C, j, ((a & 255) << 24) | (col & 0xffffff));
    if (glow) addL(L, j, glow);
  }
}
function drawRing() {
  const b = B, tag = $("ringtag");
  let show = "", cue = "", dcue = "";
  if (b && scene === "battle" && b.kind !== "demo" && b.live && !hero.dead && !b.cine) {
    const cx = Math.round(hero.x) + 2, cy = FLOOR - 17;
    const e = b.tok, left = blowLeft(e);
    if (left !== null) {
      const m = e.intent, inGood = left <= DG.iframe, inPerfect = left <= DG.perfect;
      const covered = guardable(m) && b.hero.block >= enemyDmg(e, m);
      const base = m.peril ? rgba(255, 74, 74) : m.t === "curse" ? rgba(186, 110, 255) : covered ? rgba(70, 214, 200) : rgba(236, 232, 255);
      const col = inPerfect ? rgba(110, 255, 120) : inGood ? rgba(255, 216, 74) : base;
      const r = RING.r0 + Math.min(RING.max, left * RING.k);
      // the circle it closes on, and the ring itself (a veteran can do without it)
      if (OPT.ring || TUT) {
        circlePx(cx, cy, RING.r0, inGood ? col : rgba(255, 216, 74), inGood ? 255 : 220, inGood ? rgba(60, 50, 10) : rgba(26, 20, 4), inGood ? 0 : 10);
        circlePx(cx, cy, r, col, inGood ? 255 : 200, inGood ? rgba(70, 60, 16) : rgba(24, 22, 34));
        if (inGood || m.peril) circlePx(cx, cy, r + 1, col, inGood ? 230 : 120, 0);
      }
      ringCol = col;
      if (OPT.now || TUT) {
        if (inGood && hero.iT <= 0) show = "now";
        // the guard cards in hand light up for a blow a guard can take, gold in the window; the dodge button too
        cue = guardable(m) ? (inGood ? "now" : "on") : "";
        // the dodge button wakes as soon as a blow gathers, and flares in the window
        dcue = hero.iT > 0 ? "" : inGood ? "now" : "on";
      }
    }
    // the blow arrives: the ring snaps shut in a flash
    if (ringFlash > 0 && (OPT.ring || TUT)) {
      const k = ringFlash / 0.2;
      circlePx(cx, cy, RING.r0 + (1 - k) * 10, ringCol || rgba(255, 255, 255), Math.round(255 * k), rgba(80, 80, 60));
    }
  }
  if (cue !== handCue) { handCue = cue; const hd = LV.hd || (LV.hd = $("hand")); if (cue) hd.dataset.cue = cue; else delete hd.dataset.cue; }
  if (dcue !== btnCue) { btnCue = dcue; const db = LV.db || (LV.db = $("dodgebtn")); if (dcue) db.dataset.cue = dcue; else delete db.dataset.cue; }
  if (show !== ringTag) {
    ringTag = show;
    tag.hidden = !show;
    if (show) { tag.classList.remove("pop"); void tag.offsetWidth; tag.classList.add("pop"); }
  }
  if (show) {
    tag.style.left = ((hero.x + 2) / W) * 100 + "%";
    tag.style.top = ((FLOOR - 52) / H) * 100 + "%";
  }
}

// ---------- the beat of the fight, in one word: attack while nothing is coming, defend while a blow gathers ----------
// a plate under the action track says whose move it is, a bar under it how long that lasts, and the stage's edge
// takes its colour: gold to attack, red to defend (teal when the guard already holds it, violet for a curse)
const STAR_SVG = '<svg viewBox="0 0 24 24"><path d="M12 1l2.6 7.4L22 9l-5.8 4.8L18.2 22 12 17.6 5.8 22l2-8.2L2 9l7.4-.6z" fill="currentColor"/></svg>';
const BANG_SVG = '<svg viewBox="0 0 24 24"><path d="M12 1 23 21H1z" fill="currentColor"/><path d="M10.6 8h2.8l-.5 7h-1.8zM10.6 16.4h2.8v2.8h-2.8z" fill="#0d0a14"/></svg>';
const touchy = matchMedia("(hover:none)");
const PHASE = {
  atk: () => [tr("공격!", "ATTACK!"), tr("카드를 내세요", "Play a card"), ICON.atk],
  wait: () => [tr("공격!", "ATTACK!"), tr("에너지 모으는 중…", "Gathering energy…"), ICON.atk],
  open: () => [tr("빈틈!", "OPENING!"), tr("지금 때리면 더 아파요", "Hits hurt more now"), STAR_SVG],
  stun: () => [tr("그로기!", "STAGGERED!"), tr("마구 때리세요", "Pile on the hits"), STAR_SVG],
  warn: () => [tr("또 와요!", "AGAIN!"), tr("수비 준비", "Get ready to defend"), ICON.def],
  def: () => [tr("수비!", "DEFEND!"), touchy.matches ? tr("방어 카드 · 회피 버튼", "Guard card · Dodge button") : tr("방어 0 · 회피 Space", "Guard: 0 · Dodge: Space"), ICON.def],
  safe: () => [tr("막아요", "COVERED"), tr("방어도가 다 막아요", "Your block stops it all"), ICON.def],
  peril: () => [tr("회피만!", "DODGE ONLY!"), tr("막을 수 없어요", "Can't be blocked"), BANG_SVG],
  curse: () => [tr("회피!", "DODGE!"), tr("저주는 회피로만", "Only a dodge escapes a curse"), ICON.curse],
};
const PH = { k: "", now: false, hint: "", p: -1 };
function phaseOf(eta) {
  const b = B, e = b.tok, left = blowLeft(e);
  if (left !== null) {
    const m = e.intent;
    const k = m.peril ? "peril" : m.t === "curse" ? "curse" : guardable(m) && b.hero.block >= enemyDmg(e, m) ? "safe" : "def";
    const tot = ((e.st === "wind" ? e.windT : 0) + lungeT(m)) / GAME_SPEED;
    return { k, p: tot > 0 ? Math.min(1, left / tot) : 0, now: left <= DG.iframe && hero.iT <= 0 && (!!OPT.now || !!TUT) };
  }
  // the hero's moment: until the next blow starts to gather
  let t = 1e9;
  if (eta) for (const f of b.enemies) {
    if (f.dead || f.broken || !hostile(f.intent)) continue;
    t = Math.min(t, ((eta.get(f) ?? 0) - windGuess(f, f.intent) - lungeT(f.intent)) / GAME_SPEED);
  }
  if (b.pend) t = 0;
  if (t < 0.5) return { k: "warn", p: Math.max(0, t / 0.5), now: false };
  const p = Math.min(1, t / 3);
  if (b.enemies.some((f) => !f.dead && f.broken > 0)) return { k: "stun", p, now: false };
  if (b.enemies.some((f) => !f.dead && !f.broken && f.st === "open")) return { k: "open", p, now: false };
  return { k: b.hand.some((c) => canPlay(c)) || b.queue.length ? "atk" : "wait", p, now: false };
}
function syncPhase(eta) {
  const el = LV.ph || (LV.ph = $("phase")), st = LV.st || (LV.st = $("stage"));
  const show = !!B && B.live && !B.cine && scene === "battle" && B.kind !== "demo" && !hero.dead && !B.noPhase && (!!OPT.plate || !!TUT);
  if (el.hidden === show) el.hidden = !show;
  const ph = show ? phaseOf(eta) : null, k = ph ? ph.k : "";
  if (st.dataset.ph !== k) { if (k) st.dataset.ph = k; else delete st.dataset.ph; }
  st.classList.toggle("ph-now", !!(ph && ph.now));
  if (!ph) { PH.k = ""; return; }
  const [word, hint, icon] = PHASE[k]();
  if (k !== PH.k || ph.now !== PH.now || hint !== PH.hint) {
    // a new beat pops in; the window flares
    const fresh = (k === "atk" || k === "wait" ? "a" : k) !== (PH.k === "atk" || PH.k === "wait" ? "a" : PH.k) || (ph.now && !PH.now);
    PH.k = k; PH.now = ph.now; PH.hint = hint;
    el.dataset.k = k;
    el.classList.toggle("now", ph.now);
    el.querySelector("b").textContent = ph.now ? tr("지금!", "NOW!") : word;
    el.querySelector("small").textContent = ph.now ? (k === "def" || k === "safe" ? (touchy.matches ? tr("회피 버튼 · 방어 카드", "Dodge button · Guard card") : tr("Space 회피 · 0 방어", "Space: dodge · 0: guard")) : touchy.matches ? tr("회피 버튼!", "Dodge button!") : "Space!") : hint;
    el.querySelector(".pi").innerHTML = icon;
    if (fresh && !calm.matches) { el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop"); }
  }
  const p = Math.round(ph.p * 100) / 100;
  if (p !== PH.p) { PH.p = p; el.style.setProperty("--p", p); }
}

// the hero's guard: a bright shield in front of him while a guard card's catch window is open, a faint one while block holds
function drawGuard() {
  const b = B;
  if (!b || scene !== "battle" || b.kind === "demo" || !b.live || hero.dead || b.cine) return;
  const win = b.guardT > 0;
  if (!win && !(b.hero.block > 0)) return;
  const C = frame.color, L = frame.light, cx = Math.round(hero.x) + 3, cy = FLOOR - 17;
  const grow = win ? Math.round((guardFlash / 0.22) * 8) : 0, rx = 13 + grow, ry = 17 + grow;
  const col = win ? rgba(214, 255, 246) : rgba(70, 214, 200), a = win ? 255 : 110;
  for (let k = 0; k < (win ? 2 : 1); k++) for (let i = 0; i <= 40; i++) {
    const t = -1.1 + (i / 40) * 2.2, x = Math.round(cx + Math.cos(t) * (rx - k)), y = Math.round(cy + Math.sin(t) * (ry - k));
    if (x < 0 || y < 0 || x >= W || y >= H) continue;
    const j = y * W + x;
    put(C, j, (a << 24) | (col & 0xffffff));
    if (win) addL(L, j, rgba(24, 80, 70));
  }
}
// a shot from a monster to the hero: a hot core in a halo
// a monster in its thorned stance: a crackling orange rim round its body, with spikes standing out from it
function drawSpikes(e, X0, Y0, s) {
  const f = e.f, sw = f.w, sh = f.h, SC = f.color, C = frame.color, L = frame.light, w = Math.ceil(sw * s), h = Math.ceil(sh * s);
  const op = (x, y) => x >= 0 && y >= 0 && x < w && y < h && SC[((y / s) | 0) * sw + ((x / s) | 0)] >>> 24 > 60;
  const ph = Math.floor(heroT * 12), edge = [];
  let cx = 0, cy = 0, n = 0;
  for (let y = -1; y <= h; y++) for (let x = -1; x <= w; x++) {
    if (op(x, y)) { cx += x; cy += y; n++; }
    else if (op(x - 1, y) || op(x + 1, y) || op(x, y - 1) || op(x, y + 1)) edge.push(x, y);
  }
  if (!n) return;
  cx /= n; cy /= n;
  const dot = (x, y, c, l) => {
    const px = X0 + x, py = Y0 + y;
    if (px < 0 || py < 0 || px >= W || py >= H) return;
    C[py * W + px] = c;
    if (l) addL(L, py * W + px, l);
  };
  // (the last half second it flickers out)
  if (e.thornT < 0.5 && ph % 2) return;
  for (let k = 0; k < edge.length; k += 2) {
    const x = edge[k], y = edge[k + 1], hot = (x + y + ph) % 6 < 2;
    dot(x, y, hot ? rgba(255, 226, 130) : rgba(255, 128, 36), hot ? rgba(120, 60, 10) : 0);
    if ((x * 7 + y * 13) % 7 === 0 && y < h * 0.85) {
      let dx = x - cx, dy = y - cy;
      const d = Math.hypot(dx, dy) || 1;
      dx /= d; dy /= d;
      for (let t = 1; t <= 4; t++) dot(Math.round(x + dx * t), Math.round(y + dy * t), t >= 3 ? rgba(255, 246, 206) : rgba(255, 168, 56), rgba(96, 46, 8));
    }
  }
}
function drawShot(e) {
  const m = e.intent, s = bulk(e.D), p = 1 - Math.max(0, e.stT) / e.lungeT;
  const x0 = e.x + e.lx - 8 * s, y0 = e.y - Math.min(40 * s, e.D.top * (e.D.scale || 1) * 0.5), x1 = hero.x + 4, y1 = FLOOR - 22;
  const cx = Math.round(x0 + (x1 - x0) * p), cy = Math.round(y0 + (y1 - y0) * p);
  const [r, g, bl] = m.t === "curse" ? [176, 96, 255] : m.fx === "acid" ? [120, 230, 70] : [140, 220, 255];
  const C = frame.color, L = frame.light;
  for (let dy = -4; dy <= 4; dy++) for (let dx = -4; dx <= 4; dx++) {
    const x = cx + dx, y = cy + dy, q = dx * dx + dy * dy;
    if (x < 0 || y < 0 || x >= W || y >= H || q > 16) continue;
    const i = y * W + x, k = 1 - q / 17;
    if (q <= 2) C[i] = q === 0 ? 0xffffffff : rgba(Math.min(255, r + 70), Math.min(255, g + 70), Math.min(255, bl + 70));
    addL(L, i, rgba(Math.round(r * k * 0.7), Math.round(g * k * 0.7), Math.round(bl * k * 0.7)));
  }
}

// ---------- UI ----------

// ---------- scene changes: diamonds close over the old scene, then open on the new one ----------
const wipeC = document.createElement("canvas"), WIPE_PX = 4, WIPE_T = 6;
wipeC.id = "wipe";
document.body.appendChild(wipeC);
let wipeA = null;
const calm = matchMedia("(prefers-reduced-motion: reduce)");
// the spoils' pixel art for the styles: the turning coin, the twinkle, the back of a reward card
{
  const L = lootArt(), rs = document.documentElement.style;
  for (const [k, u] of Object.entries({ coin: L.coin, spark: L.spark, back: L.back })) rs.setProperty("--lt-" + k, `url(${u})`);
}
function wipe(mid, inT = 0.2, outT = 0.3) {
  // already wiping: the change happens now, and the opening goes on from where it is
  if (wipeA) { const m = wipeA.mid; wipeA.mid = null; m && m(); mid && mid(); return; }
  if (calm.matches || document.hidden) { mid && mid(); return; }
  // the old scene's buttons go quiet under the cover: a held Enter can't pick twice
  document.activeElement?.blur?.();
  wipeC.width = Math.ceil(innerWidth / WIPE_PX);
  wipeC.height = Math.ceil(innerHeight / WIPE_PX);
  wipeC.classList.add("on", "block");
  wipeA = { t0: performance.now(), mid, inT, outT };
  requestAnimationFrame(wipeStep);
}
// another scene asked for while the wipe is still closing: the change it was waiting to make goes first
function flushWipe() {
  if (wipeA && wipeA.mid) { const m = wipeA.mid; wipeA.mid = null; m(); wipeC.classList.remove("block"); }
}
function wipeStep(now) {
  const A = wipeA;
  if (!A) return;
  const t = (now - A.t0) / 1000;
  if (t < A.inT) drawWipe(t / A.inT, false);
  else {
    if (A.mid) { const m = A.mid; A.mid = null; try { m(); } catch (err) { setTimeout(() => { throw err; }); } wipeC.classList.remove("block"); }
    const k = (t - A.inT) / A.outT;
    if (k >= 1) { wipeA = null; wipeC.classList.remove("on", "block"); return; }
    drawWipe(k, true);
  }
  requestAnimationFrame(wipeStep);
}
function drawWipe(p, opening) {
  const g = wipeC.getContext("2d"), w = wipeC.width, h = wipeC.height, T = WIPE_T;
  const nx = Math.ceil(w / T), ny = Math.ceil(h / T), span = nx + ny;
  g.clearRect(0, 0, w, h);
  g.fillStyle = "#0d0a14";
  for (let ty = 0; ty < ny; ty++) for (let tx = 0; tx < nx; tx++) {
    // a diagonal sweep: the top left goes first
    const d = (tx + ty) / span, k0 = Math.max(0, Math.min(1, (p - d * 0.5) / 0.5)), k = opening ? 1 - k0 : k0;
    if (k <= 0) continue;
    const x0 = tx * T, y0 = ty * T;
    if (k >= 1) { g.fillRect(x0, y0, T, T); continue; }
    const r = k * T, cx = x0 + T / 2, cy = y0 + T / 2;
    for (let dy = -Math.ceil(r); dy <= Math.ceil(r); dy++) {
      const half = Math.floor(r - Math.abs(dy));
      if (half > 0) g.fillRect(cx - half, cy + dy, half * 2, 1);
    }
  }
}
function showScreen(id) {
  if (id && id !== "pause") endCoach();
  for (const s of document.querySelectorAll(".screen")) s.hidden = s.id !== id;
  if (id) $("combo").hidden = true;
  if (id && id !== "pause") $("seq").hidden = true;
  $("pausebtn").hidden = !(!id && scene === "battle" && B && B.kind !== "demo");
}
function banner(text, cls = "") {
  const b = $("banner");
  b.textContent = text;
  b.className = cls;
  void b.offsetWidth; b.classList.add("go");
}
// how far in from the stage's left edge the screen begins, in stage pixels: a phone held upright crops the stage
function visL() {
  const r = $("stage").getBoundingClientRect();
  return r.width ? (Math.max(0, -r.left) / r.width) * W : 0;
}
function floatAt(x, y, text, cls) {
  const el = document.createElement("div");
  el.className = "float " + cls;
  el.textContent = text;
  // kept on screen, clear of a cropped edge
  const r = $("stage").getBoundingClientRect();
  if (r.width) {
    const m = Math.min(72, innerWidth * 0.2), px = Math.max(m, Math.min(innerWidth - m, r.left + (x / W) * r.width));
    x = ((px - r.left) / r.width) * W;
  }
  el.style.left = (x / W) * 100 + "%";
  el.style.top = (y / H) * 100 + "%";
  $("floats").appendChild(el);
  setTimeout(() => el.remove(), 1100);
}

const ICON = {
  atk: '<svg viewBox="0 0 24 24"><path d="M14.5 3 21 3l0 6.5-9.6 9.6 1.4 1.4-1.4 1.4-2.8-2.8-3.5 3.5-1.4-1.4 3.5-3.5L4.4 15l1.4-1.4 1.4 1.4z" fill="currentColor"/></svg>',
  def: '<svg viewBox="0 0 24 24"><path d="M12 2 4 5v6c0 5 3.4 9.4 8 11 4.6-1.6 8-6 8-11V5z" fill="currentColor"/></svg>',
  buff: '<svg viewBox="0 0 24 24"><path d="M12 3 4 13h5v8h6v-8h5z" fill="currentColor"/></svg>',
  curse: '<svg viewBox="0 0 24 24"><path d="M12 2C7 2 4 5.6 4 10c0 2.6 1.2 4.6 3 5.8V19h2v2h2v-2h2v2h2v-2h2v-3.2c1.8-1.2 3-3.2 3-5.8 0-4.4-3-8-8-8zm-3.5 11a2 2 0 1 1 0-4 2 2 0 0 1 0 4zm7 0a2 2 0 1 1 0-4 2 2 0 0 1 0 4z" fill="currentColor"/></svg>',
  heal: '<svg viewBox="0 0 24 24"><path d="M9 3h6v6h6v6h-6v6H9v-6H3V9h6z" fill="currentColor"/></svg>',
  summon: '<svg viewBox="0 0 24 24"><path d="M10 2a6 6 0 0 0-6 6c0 2 .9 3.6 2.4 4.6V15h2v-2h1v2h2v-2h1v2h2v-2.4A6 6 0 0 0 10 2zM7.5 9.5a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zm5 0a1.5 1.5 0 1 1 0-3 1.5 1.5 0 0 1 0 3zM18 14h2v3h3v2h-3v3h-2v-3h-3v-2h3z" fill="currentColor"/></svg>',
  thorn: '<svg viewBox="0 0 24 24"><path d="M12 1l2 5 4-3-1 5 5 1-4 3 4 4-5 0 1 5-4-3-2 5-2-5-4 3 1-5-5 0 4-4-4-3 5-1-1-5 4 3z" fill="currentColor"/></svg>',
  ghost: '<svg viewBox="0 0 24 24"><path d="M12 2a8 8 0 0 0-8 8v12l3-2 2.5 2 2.5-2 2.5 2 2.5-2 3 2V10a8 8 0 0 0-8-8zM9 12a1.6 1.6 0 1 1 0-3.2A1.6 1.6 0 0 1 9 12zm6 0a1.6 1.6 0 1 1 0-3.2 1.6 1.6 0 0 1 0 3.2z" fill="currentColor"/></svg>',
  seal: '<svg viewBox="0 0 24 24"><path d="M7 10V7a5 5 0 0 1 10 0v3h2v12H5V10zm3 0h4V7a2 2 0 0 0-4 0zm1 4v4h2v-4z" fill="currentColor"/></svg>',
};
function intentHTML(e) {
  if (e.broken) return `<span class="intent stun"><b>${tr("그로기", "Staggered")}</b></span>`;
  const m = e.intent;
  if (m.t === "flee") return `<span class="intent flee"><b>${tr("도망 준비", "Fleeing")}</b></span>`;
  const nw = e.fresh && e.fresh === m.key ? `<i class="nw">NEW</i>` : "";
  return intentBody(e, m).replace(/<\/span>$/, `${nw}</span>`);
}
function intentBody(e, m) {
  if (m.t === "atk") {
    const d = enemyDmg(e, m);
    return `<span class="intent atk${m.peril ? " peril" : ""}${m.fast ? " fast" : ""}">${ICON.atk}<b>${d}${m.n > 1 ? `×${m.n}` : ""}</b>${m.peril ? `<em>${tr("위험", "Danger")}</em>` : m.fast ? `<em>${tr("기습", "Quick")}</em>` : m.drain ? `<em class="dr">${tr("흡혈", "Drain")}</em>` : ""}</span>`;
  }
  if (m.thorns || m.t === "thorn") return `<span class="intent thorn">${ICON.thorn}${m.b ? `<b>${m.b}</b>` : ""}</span>`;
  if (m.t === "def") return `<span class="intent def">${ICON.def}<b>${m.b}</b></span>`;
  if (m.t === "buff") return `<span class="intent buff">${ICON.buff}</span>`;
  if (m.t === "heal") return `<span class="intent heal">${ICON.heal}</span>`;
  if (m.t === "summon") return `<span class="intent summon">${ICON.summon}</span>`;
  if (m.t === "ghost") return `<span class="intent ghost">${ICON.ghost}</span>`;
  if (m.seal) return `<span class="intent curse">${ICON.seal}</span>`;
  return `<span class="intent curse">${ICON.curse}</span>`;
}
function chips(s) {
  const o = [];
  if (s.str) o.push(`<span class="chip str">${tr("힘", "Str")} ${s.str}</span>`);
  if (s.vuln) o.push(`<span class="chip vuln">${tr("취약", "Vuln")} ${s.vuln}</span>`);
  if (s.weak) o.push(`<span class="chip weak">${tr("약화", "Weak")} ${s.weak}</span>`);
  if (s.poison) o.push(`<span class="chip poison">${tr("독", "Poison")} ${s.poison}</span>`);
  if (s.thornT > 0) o.push(`<span class="chip thorn">${tr("가시", "Thorns")} ${Math.ceil(s.thornT)}${tr("초", "s")}</span>`);
  if (s.ghostT > 0) o.push(`<span class="chip ghost">${tr("실체 없음", "Faded")}</span>`);
  if (s.minion) o.push(`<span class="chip minion">${tr("소환", "Summoned")}</span>`);
  if (s.timeT > 0) o.push(`<span class="chip time">${tr("정지", "Frozen")} ${Math.ceil(s.timeT)}${tr("초", "s")}</span>`);
  return o.join("");
}
function buildEnemyUI() {
  $("eui").innerHTML = B.enemies.map((e, i) => `
    <div class="eu" data-i="${i}">
      <button class="hitbox" aria-label="${tr(`${esc(e.D.name)} 목표로 삼기`, `Target ${esc(e.D.name)}`)}"></button>
      <div class="top"><div class="stun"><i>★</i><i>★</i><i>★</i></div><div class="opn">${tr("빈틈!", "Opening!")}</div><div class="cast"><span class="wn">!</span><b></b><span class="gh"></span><i></i></div><div class="int"></div><div class="atb"><i></i></div></div>
      <div class="bot">
        <div class="bar"><i class="trail"></i><i class="fill"></i><span></span><em class="blk"></em></div>
        <div class="pz"><i></i></div>
        <div class="nm" data-full="${esc(e.D.name)}" data-short="${esc(SHORT_NAME[e.id] || e.D.name)}">${esc(e.D.name)}</div>
        <div class="chips"></div>
      </div>
    </div>`).join("");
  // the action track: one token per monster, sliding toward the moment its move goes off
  $("tltrack").innerHTML = `<i class="tl-hit"></i>` + B.enemies.map((e, i) => `<span class="tk" data-i="${i}"><img src="${foePic(e.id)}" alt=""><em></em><small></small></span>`).join("");
  LV.tks = [...$("tltrack").querySelectorAll(".tk")].map((el) => ({ el, t: el.querySelector("small"), x: -1, s: "" }));
  LV.eus = [...$("eui").children];
  sizeEnemyUI();
  renderEnemies();
}
// a monster's likeness for the action track
const FOEPIC = {};
function foePic(id) {
  if (FOEPIC[id]) return FOEPIC[id];
  const D = ENEMIES[id];
  let w, h, fx;
  // (a boss's badge is its monster at plain size: a grown one would only be shrunk back down)
  if (D.spr) {
    const box = sprBox(D.spr);
    [w, h] = box;
    fx = sprFoe(D.spr, { st: "charge", hp: 1, intent: {} }, box);
  } else if (D.rig) {
    const R = { ...D.rig, size: Math.min(D.rig.size, 1.2) }, box = rigBox(R);
    [w, h] = box;
    fx = rigFoe(R, { st: "charge", hp: 1, intent: {} }, box);
  } else {
    const mod = D.mod, [ox, oy] = mod.meta.origin;
    [w, h] = mod.meta.size;
    fx = createFx(mod, { x: ox, y: oy, flip: !!D.flip, seed: 7, ...(D.opts || {}), grow: 1 });
  }
  fx.update(0.4);
  const f = createFrame(w, h);
  fx.draw(f);
  const out = new Uint8ClampedArray(w * h * 4);
  composite(f, out, null);
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (out[(y * w + x) * 4 + 3] > 60) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  if (x1 < x0) return (FOEPIC[id] = "");
  const cw = x1 - x0 + 1, ch = y1 - y0 + 1, S = Math.max(cw, ch) + 2;
  const tmp = document.createElement("canvas");
  tmp.width = w; tmp.height = h;
  const im = new ImageData(w, h);
  im.data.set(out);
  tmp.getContext("2d").putImageData(im, 0, 0);
  const c = document.createElement("canvas");
  c.width = S; c.height = S;
  c.getContext("2d").drawImage(tmp, x0, y0, cw, ch, Math.floor((S - cw) / 2), Math.floor((S - ch) / 2), cw, ch);
  return (FOEPIC[id] = c.toDataURL());
}
// how long (game seconds) until a monster's move goes off: for a blow, until it lands. A guess until it winds up
function windGuess(e, m, i = 0) {
  let t = i > 0 ? 0.38 : m.peril ? 1.25 : WIND[e.id] || 0.75;
  if (e.rage) t *= 0.85;
  if (i === 0 && m.fast) t *= 0.6;
  if ((R.floor || 1) <= 1) t *= 1.25;
  return t;
}
// when each monster's next blow lands (game seconds): its own gauge first, then its turn in line,
// since only one of them swings at a time and a breath passes between them
function etaAll() {
  const b = B, out = new Map(), line = [];
  const tk = b.tok && !b.tok.dead && !b.tok.broken ? b.tok : null;
  let free = Math.max(0, b.tokT);
  if (tk) {
    const m = tk.intent, left = Math.max(0, tk.timeT || 0) + (tk.st === "wind" ? Math.max(0, tk.stT) + lungeT(m) : tk.st === "lunge" ? Math.max(0, tk.stT) : 0);
    out.set(tk, left);
    free = left + Math.max(0, (m.n || 1) - tk.hitI - 1) * (windGuess(tk, m, 1) + lungeT(m)) + 0.45;
  }
  for (const e of b.enemies) {
    if (e.dead || e === tk) continue;
    const m = e.intent;
    let r = Math.max(0, e.timeT || 0) + (e.broken ? e.broken + e.period : e.st === "ready" || e.st === "busy" ? 0 : e.st === "open" ? Math.max(Math.max(0, e.stT), (1 - e.atb) * e.period) : (1 - e.atb) * e.period);
    if (!hostile(m)) out.set(e, r);
    else line.push({ e, r });
  }
  line.sort((p, q) => p.r - q.r);
  for (const { e, r } of line) {
    const m = e.intent, go = Math.max(r, free), w = windGuess(e, m) + lungeT(m);
    out.set(e, go + w);
    free = go + w + ((m.n || 1) - 1) * (windGuess(e, m, 1) + lungeT(m)) + 0.45;
  }
  return out;
}
const etaOf = (e) => etaAll().get(e) ?? 0;
const moveName = (m) => m.peril || m.nm || "";
// health bars as wide as the room between monsters allows
// the short form a monster's name takes when three stand close together
const SHORT_NAME = { slime: tr("점액", "Slime"), bat: tr("박쥐", "Bat"), skel: tr("해골 병사", "Skeleton"), eye: tr("눈", "Eye"), skull: tr("해골", "Skull"), captain: tr("대장", "Captain"), knight: tr("기사", "Knight"), priest: tr("사제", "Priest"), goldbat: tr("황금 박쥐", "Gold Bat"),
  imp: tr("악마", "Demon"), fiend: tr("심연 악마", "Fiend"), ashimp: tr("잿빛 악마", "Ash Demon"), hskel: tr("해골병", "Skeleton"), hghoul: tr("구울", "Ghoul"), hcult: tr("숭배자", "Worshipper"), hwraith: tr("망령", "Wraith"), hbat: tr("박쥐", "Hellbat"), heye: tr("감시자", "Watcher"), greater: tr("대악마", "Greater"), basilisk: tr("바실리스크", "Basilisk"), basilisk2: tr("바실리스크", "Basilisk"), hknight: tr("지옥 기사", "Hell Knight") };
function sizeEnemyUI() {
  if (!B || !B.enemies || !B.enemies.length) return;
  const xs = B.enemies.filter((e) => !e.dead).map((e) => e.x).sort((p, q) => p - q);
  let gap = 140;
  for (let i = 1; i < xs.length; i++) gap = Math.min(gap, xs[i] - xs[i - 1]);
  LV.stw = $("stage").clientWidth;
  LV.sth = $("stage").clientHeight;
  $("eui").style.setProperty("--bw", Math.min(200, Math.round(LV.stw * (gap / W) * 0.92)) + "px");
  for (const nm of $("eui").querySelectorAll(".nm")) {
    nm.textContent = nm.dataset.full;
    if (nm.scrollWidth > nm.clientWidth + 1) nm.textContent = nm.dataset.short;
  }
}
// (a towering boss keeps its badges low enough to clear the action track)
const uiTop = (e) => Math.max(e.D.boss ? 84 : 28, FLOOR - e.D.top * (e.D.scale || 1) + (e.D.boss ? 30 : 0));
function positionEnemyUI() {
  if (!B) return;
  const els = $("eui").children;
  // the highest head in the line: on a small screen a move's name plate rises to it, clear of the neighbours
  const head = Math.min(...B.enemies.filter((e) => !e.dead).map(uiTop));
  B.enemies.forEach((e, i) => {
    const el = els[i];
    if (!el) return;
    const s = e.D.scale || 1;
    const lift = Number.isFinite(head) ? Math.round(((uiTop(e) - head) / H) * (LV.sth || 0)) : 0;
    if (lift !== el._lift) { el._lift = lift; el.style.setProperty("--lift", lift + "px"); }
    // the bars keep to the monster's place in the line; its calls follow it when it lunges out
    el.style.left = (e.x / W) * 100 + "%";
    const ox = e.st === "wind" ? 0 : Math.round((e.lx / W) * (LV.stw || 0));
    if (ox !== el._ox) { el._ox = ox; el.style.setProperty("--ox", ox + "px"); }
    el.style.setProperty("--top", (uiTop(e) / H) * 100 + "%");
    if (e.atb !== undefined && B.kind !== "demo") {
      const st = e.broken || e.dead ? "" : e.st;
      el.style.setProperty("--atb", (st === "ready" || st === "wind" || st === "lunge" ? 1 : e.atb).toFixed(3));
      el.style.setProperty("--pz", Math.max(0, e.poise / e.poiseMax).toFixed(3));
      el.classList.toggle("soon", st === "charge" && e.atb >= 0.78);
      el.classList.toggle("ready", st === "ready");
      el.classList.toggle("wind", st === "wind" || st === "lunge");
      el.classList.toggle("hot", (st === "wind" && e.stT <= e.windT * 0.22) || st === "lunge");
      el.style.setProperty("--cp", st === "wind" ? (1 - Math.max(0, e.stT) / e.windT).toFixed(3) : st === "lunge" ? "1" : "0");
      el.classList.toggle("open", st === "open");
    }
  });
  // a move's name plate stays on the screen: a phone held upright crops the stage's sides (an uncropped stage
  // needs no measuring, which would force a layout every frame)
  const cropped = (LV.stw || 0) > innerWidth + 1;
  for (const el of els) {
    const c = cropped && el.classList.contains("wind") ? el.querySelector(".cast") : null;
    if (!c) { if (el._cx) { el._cx = 0; el.style.setProperty("--cx", "0px"); } continue; }
    // measured from its middle and its own width, so the pop it comes in with doesn't shake it
    const r = c.getBoundingClientRect(), cur = el._cx || 0, mid = (r.left + r.right) / 2 - cur, half = c.offsetWidth / 2;
    const l = mid - half - 20, rt = mid + half + 4;
    let cx = 0;
    if (rt > innerWidth - 4) cx = innerWidth - 4 - rt;
    if (l + cx < 4) cx = 4 - l;
    cx = Math.round(cx);
    if (cx !== cur) { el._cx = cx; el.style.setProperty("--cx", cx + "px"); }
  }
  // the hero's bar stays home: in a real-time fight he's often off at a monster's side
  $("heroui").style.left = (HOME / W) * 100 + "%";
}
function renderEnemies() {
  if (!B) return;
  const els = $("eui").children;
  const fo = B.kind !== "demo" && B.queue ? focusFoe() : null, many = fo && alive().length > 1;
  B.enemies.forEach((e, i) => {
    const el = els[i];
    if (!el) return;
    el.classList.toggle("dead", e.dead);
    el.classList.toggle("focus", !!many && e === fo);
    el.classList.toggle("broken", e.broken > 0);
    el.classList.toggle("peril", !!e.intent.peril && !e.broken);
    el.classList.toggle("rage", !!e.rage);
    el.dataset.t = e.intent.t;
    el.querySelector(".int").innerHTML = e.dead ? "" : intentHTML(e);
    // the cast plate: the move's name, what it will cost, and whether a guard can take it
    const cast = el.querySelector(".cast"), nm = moveName(e.intent), m = e.intent;
    const dmg = m.t === "atk" ? String(enemyDmg(e, m)) + (m.n > 1 ? "×" + m.n : "") : "";
    if (cast.dataset.nm !== nm + m.t + dmg) {
      cast.dataset.nm = nm + m.t + dmg;
      cast.querySelector("b").textContent = nm;
      const gh = cast.querySelector(".gh"), g = guardable(m);
      gh.innerHTML = `${dmg ? `<em>${dmg}</em>` : ""}<span>${g ? tr("막기·회피", "Block·Dodge") : m.t === "curse" ? tr("저주", "Curse") : tr("회피만!", "Dodge only!")}</span>`;
      gh.classList.toggle("x", !g);
    }
    const tk = LV.tks && LV.tks[i];
    if (tk) {
      tk.el.dataset.t = e.broken ? "stun" : e.intent.t;
      tk.el.classList.toggle("peril", !!e.intent.peril && !e.broken);
      tk.el.classList.toggle("dead", e.dead);
      const ic = e.broken ? "★" : e.intent.t === "atk" ? String(enemyDmg(e, e.intent)) + (e.intent.n > 1 ? "×" + e.intent.n : "") : "";
      const em = tk.el.querySelector("em");
      if (em.textContent !== ic) em.textContent = ic;
    }
    const hw = (Math.max(0, e.hp) / e.max) * 100 + "%";
    el.querySelector(".bar .fill").style.width = el.querySelector(".bar .trail").style.width = hw;
    el.querySelector(".bar span").textContent = `${Math.max(0, e.hp)}/${e.max}`;
    const blk = el.querySelector(".blk");
    blk.textContent = e.block || "";
    blk.hidden = !e.block;
    el.querySelector(".chips").innerHTML = chips(e);
  });
}
// tapping a monster makes it the target of single-target cards
$("eui").addEventListener("click", (ev) => {
  const el = ev.target.closest(".eu");
  if (!el || !B || !B.queue) return;
  const e = B.enemies[+el.dataset.i];
  if (!e || e.dead) return;
  B.focus = e;
  snd("focus", 640, 0.05, "triangle", 0.03);
  renderEnemies();
});

function renderTop() {
  checkAch();
  renderPotions();
  $("hp").textContent = `${R.hp}/${R.max}`;
  // the lost part of the bar lingers a moment in pale, then drains away
  $("hpfill").style.width = $("hptrail").style.width = (R.hp / R.max) * 100 + "%";
  const tp = $("tpic");
  if (tp.dataset.h !== R.hero) { tp.dataset.h = R.hero; tp.innerHTML = heroBust(R.hero); }
  $("floor").textContent = tr(`${Math.max(1, R.floor)}층`, `${innerWidth <= 420 ? "F" : "Floor "}${Math.max(1, R.floor)}`);
  renderXP();
  $("deckn").textContent = R.deck.length;
  setGold(liveGold());
  const rs = (R.relics || []).join();
  if ($("relics").dataset.sig !== rs + Object.keys(ICONS).length) {
    $("relics").dataset.sig = rs + Object.keys(ICONS).length;
    $("relics").innerHTML = (R.relics || []).map((id) => relicHTML(id)).join("");
    $("relics").classList.toggle("many", (R.relics || []).length > 9);
  }
  const bar = $("pathbar");
  const base = Math.floor(Math.max(0, R.floor - 1) / 10) * 10;
  bar.innerHTML = R.path.slice(base, base + 10).map((_, j) => { const i = base + j; return `<i class="${i + 1 < R.floor ? "done" : i + 1 === R.floor ? "now" : ""} ${j === 9 ? "boss" : ""}"></i>`; }).join("");
}
// the purse shows what the fight has dropped so far, counted up as the coins land
let goldShown = null, goldRaf = 0, goldHold = 0;
const liveGold = () => (R ? (R.gold ?? 0) + (B && B.kind !== "demo" && !B.banked ? B.gold || 0 : 0) - goldHold : 0);
function setGold(v) {
  const el = $("gold");
  if (goldShown === null || v < goldShown) { cancelAnimationFrame(goldRaf); goldShown = v; el.textContent = v; return; }
  if (v === goldShown) return;
  const from = goldShown, t0 = performance.now(), dur = Math.min(800, 260 + (v - from) * 9);
  goldShown = v;
  cancelAnimationFrame(goldRaf);
  const box = el.closest(".goldbox");
  box.classList.remove("bump"); void box.offsetWidth; box.classList.add("bump");
  const step = (t) => { const k = Math.min(1, (t - t0) / dur); el.textContent = Math.round(from + (v - from) * k); if (k < 1) goldRaf = requestAnimationFrame(step); };
  goldRaf = requestAnimationFrame(step);
}
function coinsFly(x, y, g) {
  const st = $("stage").getBoundingClientRect(), gb = $("gold").closest(".goldbox").getBoundingClientRect();
  if (!st.width || !gb.width || $("top").hidden || calm.matches) return false;
  const u = st.height / H, sx = st.left + (x / W) * st.width, sy = st.top + (y / H) * st.height, fy = st.top + (FLOOR / H) * st.height;
  const n = Math.min(16, 4 + Math.floor(g / 3)), sz = Math.max(16, Math.round(u * 6) * 2), tx = gb.left + 8, ty = gb.top + gb.height / 2;
  goldHold += g;
  lootPop(sx, sy - 14 * u, `+${g}`, "gold");
  const fl = document.createElement("i");
  fl.className = "goldflash";
  fl.style.cssText = `left:${Math.round(sx)}px;top:${Math.round(sy)}px;--s:${Math.round(70 * u)}px`;
  document.body.appendChild(fl);
  fl.onanimationend = () => fl.remove();
  let left = n, paid = 0;
  for (let i = 0; i < n; i++) {
    const c = document.createElement("i");
    c.className = "coin2";
    c.style.cssText = `left:${Math.round(sx)}px;top:${Math.round(sy)}px;--sz:${sz}px;--spin:${(0.34 + Math.random() * 0.22).toFixed(2)}s;--ph:${(-Math.random()).toFixed(2)}s`;
    document.body.appendChild(c);
    // the hop and the bounces, stepped at thirty frames a second
    const kf = [], dt = 1 / 30, G = 820 * u, floor = fy - sy - Math.random() * 7 * u;
    let px = 0, py = 0, vx = (Math.random() - 0.5) * 170 * u, vy = -(150 + Math.random() * 120) * u, t = 0, hits = 0;
    while (hits < 2 && t < 1.6) {
      kf.push([t, px, py]);
      t += dt;
      vy += G * dt;
      px += vx * dt;
      py += vy * dt;
      if (py >= floor) { py = floor; vy *= -0.4; vx *= 0.55; hits++; }
    }
    kf.push([t, px, py]);
    const t1 = t + 0.06 + Math.random() * 0.12 + i * 0.025, fly = 0.34 + Math.random() * 0.1, ex = tx - sx, ey = ty - sy;
    kf.push([t1, px, py]);
    for (let k = 1; k <= 8; k++) {
      const q = k / 8, e = q * q, lift = Math.sin(q * Math.PI) * 26 * u;
      kf.push([t1 + fly * q, px + (ex - px) * e, py + (ey - py) * e - lift]);
    }
    const total = t1 + fly;
    c.animate(kf.map(([tt, kx, ky], j) => ({ transform: `translate(${kx.toFixed(1)}px,${ky.toFixed(1)}px)${j === kf.length - 1 ? " scale(.55)" : ""}`, offset: Math.min(1, tt / total) })), { duration: total * 1000, fill: "forwards" }).onfinish = () => {
      c.remove();
      snd("coin" + (i % 3), 1240 + (n - left) * 45, 0.05, "square", 0.025, 1.2);
      // the purse counts up as each coin drops in
      const share = left === 1 ? g - paid : Math.floor(g / n);
      paid += share;
      goldHold = Math.max(0, goldHold - share);
      setGold(liveGold());
      if (--left === 0) lootPop(gb.right + 10, ty, `+${g}`, "gold small");
    };
  }
  return true;
}
// a number that pops out of the action and floats away: gold won, a card's rarity
function lootPop(x, y, text, cls = "") {
  const el = document.createElement("i");
  el.className = "lootpop " + cls;
  el.textContent = text;
  el.style.cssText = `left:${Math.round(x)}px;top:${Math.round(y)}px`;
  document.body.appendChild(el);
  el.onanimationend = () => el.remove();
}
function renderHero() {
  $("heroui").hidden = !(B && scene === "battle" && !demo);
  if (!B) return;
  $("hblk").textContent = B.hero.block || "";
  $("hblk").hidden = !B.hero.block;
  $("hchips").innerHTML = chips(B.hero);
  $("hhp").textContent = `${R.hp}/${R.max}`;
  $("hhpfill").style.width = $("hhptrail").style.width = (R.hp / R.max) * 100 + "%";
}
let handSig = "";
function cardHTML(inst, i, live) {
  const c = stat(inst), playable = !live || canPlay(inst), mid = live && B ? (B.hand.length - 1) / 2 : i;
  const ahead = live && B && B.seq ? [...B.seq, ...B.queue.filter((q) => !q.ult).map((q) => stat(q.inst).tag).filter(Boolean)].slice(-3) : null;
  const cb = ahead && playable ? comboFor(ahead, c.tag) : null;
  return `<button class="card r${c.rar} ${c.kind === "curse" ? "skl" : c.kind}${pureGuard(c) ? " gd" : ""}${c.demon ? " dm" : ""} ${playable ? "" : "off"} ${cb ? "cb" : ""} ${live && B && B.swapMode ? "swap" : ""}${live && inst.seal > 0 ? " sealed" : ""}" data-uid="${inst.uid}" style="--i:${i};--r:${i - mid};--a:${Math.abs(i - mid)}">
    <span class="cost">${c.unplay ? "–" : c.cost}</span>${live && inst.seal > 0 ? `<i class="sealmark">${ICON.seal}</i>` : ""}${live && c.tag === "guard" && !touchy.matches ? `<i class="kcap">0</i>` : ""}
    ${cb ? `<span class="cbadge">${tr("콤보!", "Combo!")} ${esc(cb.name)}</span>` : ""}
    <span class="art">${artOf(c.id) ? `<img src="${artOf(c.id)}" data-art="${c.id}" alt="">` : ""}</span>
    <span class="name">${esc(c.name)}</span>
    <span class="kind">${KIND[c.kind]}${c.tag ? ` · <em class="tg ${c.tag}">${TAG[c.tag]}</em>` : ""}</span>
    <span class="txt">${cardText(inst, live)}</span>
  </button>`;
}
function renderHand(force) {
  if (!B) return;
  const n = B.hand.length;
  const sig = B.hand.map((c) => c.uid + (canPlay(c) ? "y" : "n") + (c.seal > 0 ? "s" : "")).join() + "|" + B.hero.str + B.hero.weak + "|" + Math.min(B.combo || 0, RT.comboCap) + "|" + Object.keys(ART).length + "/" + artV + "|" + (B.seq || []).join() + "|" + (B.queue || []).map((q) => (q.ult ? "u" : q.inst.uid)).join() + B.swapMode + (B.feverT > 0) + JSON.stringify(R.sk || {});
  if (sig === handSig && !force) return;
  handSig = sig;
  const hand = $("hand"), tpl = document.createElement("template"), old = new Map([...hand.children].map((el) => [el.dataset.uid, el]));
  const fresh = [];
  const els = B.hand.map((c, i) => {
    tpl.innerHTML = cardHTML(c, i, true).trim();
    const nu = tpl.content.firstElementChild, el = old.get(String(c.uid));
    if (!el) { fresh.push(nu); return nu; }
    if (el.className !== nu.className) el.className = nu.className;
    if (el.style.cssText !== nu.style.cssText) el.style.cssText = nu.style.cssText;
    if (el.innerHTML !== nu.innerHTML) el.innerHTML = nu.innerHTML;
    return el;
  });
  const keep = new Set(els);
  for (const el of [...hand.children]) if (!keep.has(el)) el.remove();
  els.forEach((el, i) => { if (hand.children[i] !== el) hand.insertBefore(el, hand.children[i] || null); });
  const first = hand.firstElementChild;
  if (first && n > 1) {
    const cw = first.offsetWidth, avail = hand.clientWidth - 28;
    hand.style.setProperty("--ov", Math.max(-8, (n * cw - avail) / (n - 1)) + "px");
  }
  if (fresh.length && !$("hud").hidden && !calm.matches) {
    const src = pileAt("draw");
    for (const el of fresh) {
      const r = el.getBoundingClientRect();
      if (!r.width) continue;
      el.animate([
        { translate: `${Math.round(src.x - r.left - r.width / 2)}px ${Math.round(src.y - r.top - r.height / 2)}px`, scale: 0.3, rotate: "-35deg", opacity: 0.3 },
        { translate: "0 0", scale: 1, rotate: "0deg", opacity: 1 },
      ], { duration: 320, easing: "cubic-bezier(.2,.8,.3,1.1)" });
    }
  }
}
// where a pile sits on screen (a phone hides the piles: the cards come from the left, and go off to the right)
function pileAt(which) {
  const ic = document.querySelector(`#hud .pile.${which} .ic`), r = ic && ic.getBoundingClientRect();
  if (r && r.width) return { x: r.left + r.width / 2, y: r.top + r.height / 2 };
  const hr = $("hud").getBoundingClientRect();
  return which === "draw" ? { x: hr.left - 30, y: hr.bottom - 60 } : { x: hr.right + 30, y: hr.bottom - 60 };
}
function renderQueue() {
  const el = $("queue");
  if (!B || !B.queue || !B.queue.length || scene !== "battle" || B.swapMode) { el.hidden = true; return; }
  el.hidden = false;
  el.innerHTML = `<small>${tr("다음", "Next")}</small>` + B.queue.map((q) => (q.ult ? `<em class="u">${tr("필살기", "Ult")}</em>` : `<span class="qc">${artOf(q.inst.id) ? `<img src="${artOf(q.inst.id)}" alt="">` : ""}<b>${esc(stat(q.inst).name)}</b></span>`)).join("<i>›</i>");
}
// bits of the HUD that move every frame: refill rings, cooldowns, the chain's fuse, the dodge button
const LV = {};
function syncLive() {
  if (!B || scene !== "battle" || B.kind === "demo" || !B.queue) { if (PH.k || !(LV.ph || $("phase")).hidden) syncPhase(null); return; }
  const en = LV.en || (LV.en = $("energy")), sw = LV.sw || (LV.sw = $("swapbtn")), cb = LV.cb || (LV.cb = $("combo")), db = LV.db || (LV.db = $("dodgebtn")), hb = LV.hb || (LV.hb = $("hblk"));
  en.style.setProperty("--e", (B.energy >= B.maxE ? 1 : B.eT / RT.eEvery).toFixed(3));
  en.classList.toggle("fv", B.feverT > 0);
  const cd = B.swapT > 0 ? B.swapT / (RT.swapCd * (has("glove") ? 0.5 : 1)) : 0;
  sw.style.setProperty("--cd", cd.toFixed(3));
  const off = !B.live || cd > 0;
  if (sw.disabled !== off) sw.disabled = off;
  cb.style.setProperty("--ct", B.feverT > 0 ? "1" : Math.max(0, Math.min(1, B.comboT / chainTime())).toFixed(3));
  db.style.setProperty("--cd", Math.max(0, B.dodgeCd / (B.dodgeCdMax || DG.cd)).toFixed(3));
  db.classList.toggle("tired", (B.fat || 0) >= 2);
  db.classList.toggle("busy", B.commit === "swing");
  db.classList.toggle("on", hero.iT > 0);
  const ctr = B.ctrT > 0;
  db.classList.toggle("ctr", ctr);
  const hd = LV.hd || (LV.hd = $("hand"));
  hd.classList.toggle("ctr", ctr);
  const dz = B.fluster > 0;
  if (hd.classList.contains("dizzy") !== dz) { hd.dataset.dizzy = tr("혼란!", "Dazed!"); hd.classList.toggle("dizzy", dz); }
  hb.classList.toggle("fading", B.hero.block > 0 && B.hero.blockT < 1.2);
  // the fever gauge: filling, then burning down
  const fe = LV.fe || (LV.fe = $("fever")), on = B.feverT > 0, show = !!B.live;
  if (fe.hidden === show) fe.hidden = !show;
  const mo = LV.mo || (LV.mo = $("mo"));
  if (mo.hidden === show) mo.hidden = !show;
  if (show) renderMo();
  fe.style.setProperty("--f", (on ? B.feverT / B.feverMax : B.fever / 100).toFixed(3));
  fe.classList.toggle("on", on);
  fe.classList.toggle("hot", !on && B.fever >= 75);
  // the action track: who moves next, and in how many seconds
  const tl = LV.tl || (LV.tl = $("tline"));
  if (tl.hidden === show) tl.hidden = !show;
  let next = null, nextT = 1e9;
  const eta = show && LV.tks ? etaAll() : null;
  if (eta) B.enemies.forEach((e, i) => {
    const tk = LV.tks[i];
    if (!tk || e.dead) return;
    const t = (eta.get(e) ?? 0) / GAME_SPEED, x = Math.min(t, TL_HZ) / TL_HZ;
    if (Math.abs(x - tk.x) > 0.002) { tk.x = x; tk.el.style.setProperty("--x", x.toFixed(3)); tk.el.style.zIndex = String(100 - Math.round(x * 100)); }
    const s = t < 9.95 ? t.toFixed(1) : "";
    if (s !== tk.s) { tk.s = s; tk.t.textContent = s; }
    const w = !e.broken && (e.st === "wind" || e.st === "lunge");
    tk.el.classList.toggle("wind", w);
    tk.el.classList.toggle("hot", w && (e.st === "lunge" || e.stT <= e.windT * 0.22));
    tk.el.classList.toggle("soon", !w && !e.broken && hostile(e.intent) && t < 1.5);
    if (!e.broken && e.intent.t === "atk" && t < nextT) { nextT = t; next = e; }
    // a blow the hero's guard already covers
    const el = LV.eus && LV.eus[i];
    if (el) el.classList.toggle("covered", !e.broken && guardable(e.intent) && B.hero.block >= enemyDmg(e, e.intent) * (e.intent.n || 1));
  });
  // the next blow, marked on the health bars: what it will take after the guard
  let pv = 0;
  if (next && nextT < 5) { const m = next.intent; pv = Math.max(0, enemyDmg(next, m) * (m.n || 1) - (m.peril ? 0 : B.hero.block)); }
  pv = Math.min(pv, Math.max(0, R.hp));
  if (pv !== LV.pv || R.hp !== LV.pvh || R.max !== LV.pvm) {
    LV.pv = pv; LV.pvh = R.hp; LV.pvm = R.max;
    for (const id of ["hppv", "hhppv"]) {
      const el = $(id);
      el.hidden = !pv;
      el.style.left = (Math.max(0, R.hp - pv) / R.max) * 100 + "%";
      el.style.width = (pv / R.max) * 100 + "%";
    }
  }
  syncPhase(eta);
}
const TL_HZ = 6; // seconds the action track looks ahead
function renderAll() {
  if (!R) return;
  renderTop();
  if (B && scene === "battle") {
    renderHero();
    renderHand();
    renderEnemies();
    renderQueue();
    $("energy").querySelector("b").textContent = B.energy;
    $("energy").querySelector("small").textContent = `/${B.maxE}`;
    $("energy").classList.toggle("empty", B.energy === 0);
    $("drawn").textContent = B.draw.length;
    $("discn").textContent = B.discard.length;
    $("hint").textContent = B.swapMode ? tr("버릴 카드를 고르세요", "Pick a card to discard") : "";
    $("hint").hidden = !B.swapMode;
    $("swapbtn").classList.toggle("on", !!B.swapMode);
    renderUlt();
  }
}
$("hand").addEventListener("click", (ev) => {
  const el = ev.target.closest(".card");
  if (!el || !B || !B.live) return;
  const uid = +el.dataset.uid, inst = B.hand.find((c) => c.uid === uid);
  if (!inst) return;
  if (B.swapMode) return swapCard(uid);
  // flustered: the attacks won't come, and tapping on keeps him so a little longer (a guard card still goes up)
  const gd = pureGuard(stat(inst)) && B.kind !== "demo";
  if (B.fluster > 0 && !gd) { el.classList.remove("nope"); void el.offsetWidth; el.classList.add("nope"); B.fluster = Math.min(B.flusterMax || MASH.max, B.fluster + 0.2); return; }
  // sealed: it says so, and the tap doesn't count against him
  if (inst.seal > 0) { el.classList.remove("nope"); void el.offsetWidth; el.classList.add("nope"); floatAt(HOME, FLOOR - 90, tr(`봉인됨 · ${Math.ceil(inst.seal)}초`, `Sealed · ${Math.ceil(inst.seal)}s`), "info"); return; }
  const c = stat(inst);
  const why = c.unplay ? tr("쓸 수 없는 카드예요 · 교체로 버리세요", "This card can't be played · Swap it away") : c.cost > B.energy ? tr("에너지가 부족해요", "Not enough energy") : B.queue.length >= RT.queue && !pureGuard(c) ? tr("앞의 기술이 끝나길 기다리는 중", "Waiting for the last move to finish") : "";
  if (!gd && noteTap(!why)) return;
  if (why) { el.classList.remove("nope"); void el.offsetWidth; el.classList.add("nope"); floatAt(HOME, FLOOR - 90, why, "info"); return; }
  // the card is thrown up off the hand as it goes
  const r = el.getBoundingClientRect(), ghost = el.cloneNode(true);
  if (!playCard(uid, c.needsTarget ? focusFoe() : null)) return;
  ghost.classList.add("flying");
  ghost.style.cssText = `left:${r.left}px;top:${r.top}px;width:${r.width}px;height:${r.height}px`;
  document.body.appendChild(ghost);
  setTimeout(() => ghost.remove(), 400);
});
addEventListener("keydown", (e) => {
  if (scene !== "battle" || !B || demo || B.kind === "demo") return;
  if (!lvM.hidden) { const k = "123".indexOf(e.key); if (k >= 0) $("skillopts").children[k]?.click(); return; }
  if (e.key === "p" || e.key === "P" || e.key === "Escape") {
    if (e.key === "Escape" && B.swapMode) { B.swapMode = false; renderAll(); return; }
    if (paused) setPause(false);
    else if (deckM.hidden && cbM.hidden) setPause(true);
    return;
  }
  if (!B.live || paused) return;
  if (e.key === "0") { if (!e.repeat) guardKey(); return; }
  const k = "123456789".indexOf(e.key);
  if (k >= 0 && B.hand[k]) $("hand").children[k]?.click();
  if (e.key === "Tab" && alive().length > 1) {
    e.preventDefault();
    const al = alive().sort((p, q) => p.x - q.x);
    B.focus = al[(al.indexOf(focusFoe()) + 1) % al.length];
    renderEnemies();
  }
  if (e.key === "u" || e.key === "U") useUlt();
  if (e.key === "q" || e.key === "Q") $("swapbtn").click();
});

// ---------- between battles ----------

const ROOM = {
  fight: { name: tr("전투", "Battle"), desc: tr("평범한 괴물들", "Ordinary monsters"), cls: "fight" },
  elite: { name: tr("강적", "Elite"), desc: tr("위험하지만 좋은 보상, 최대 체력 +6", "Dangerous, but rich rewards and +6 max HP"), cls: "elite" },
  rest: { name: tr("모닥불", "Campfire"), desc: tr("쉬거나 카드를 강화", "Rest or upgrade a card"), cls: "rest" },
  shop: { name: tr("상점", "Shop"), desc: tr("골드로 카드와 유물을 산다", "Spend gold on cards and relics"), cls: "shop" },
  treasure: { name: tr("보물", "Treasure"), desc: tr("유물 하나를 고른다", "Pick a relic"), cls: "treasure" },
  event: { name: "???", desc: tr("무슨 일이 생길지 모른다", "Anything could happen"), cls: "event" },
  boss: { name: tr("보스", "Boss"), desc: tr("탑의 꼭대기", "The top of the tower"), cls: "boss" },
};
// each kind of room, in a picture: a painted token (tools/art.py), one per boss; until those are in, its
// monster, a campfire, a coin, a chest, a question
const ROOMART = {};
const roomKey = (k) => (k === "boss" ? "boss-" + R.boss : k);
function roomPic(k, big) {
  const art = ROOMART[roomKey(k)]?.[big ? "l" : "s"];
  if (art) return `<img class="art" src="${art}" alt="">`;
  if (k === "event") return `<em>?</em>`;
  const id = { fight: "skel", elite: "skull", boss: R.boss }[k];
  if (id) return `<img src="${foePic(id)}" alt="">`;
  const key = "room-" + k;
  if (!ICONS[key]) bakeIcon(key, { rest: campfireFx, shop: coinI, treasure: chestFx }[k], null, true);
  return `<img src="${ICONS[key]}" alt="">`;
}
function showPath() {
  if (gotQ.length || gotRun) { flushGot().then(() => wipe(showPath0)); return; }
  wipe(showPath0);
}
// hands the tower's pixel art to the map's styles: the stone of the act in view, the next act's for the floors above
// it, and the torches, braziers and gates every act shares
function paintTower(base) {
  const T = towerArt(), el = $("rooms"), act = (f) => Math.min(actOf(f), 3), a = act(base + 1), up = act(base + 11);
  const url = (u) => `url(${u})`, set = (k, u) => el.style.setProperty("--tw-" + k, url(u));
  set("wall", T.wall[a]);
  set("ledge", T.ledge[a]);
  set("plaque", T.plaque[a]);
  set("gate", T.gate[a]);
  set("wall2", T.wall[up]);
  set("ledge2", T.ledge[up]);
  set("won", base ? T.gateOpen[act(base)] : T.door);
  set("wall0", T.wall[base ? act(base) : a]);
  set("ledge0", T.ledge[base ? act(base) : a]);
  el.dataset.act = a;
  if (!paintTower.done) {
    paintTower.done = true;
    const root = document.documentElement.style;
    for (const [k, u] of Object.entries({ torch: T.torch, cold: T.torchCold, brazier: T.brazier, gold: T.ledgeGold, pgold: T.plaqueGold, pboss: T.plaqueBoss })) root.setProperty("--tw-" + k, url(u));
  }
}
// over the map: a run's tower ends at its fiftieth floor, the ruined throne; the daily challenge at its tenth
const skyText = () => R && R.daily ? tr(`오늘의 도전 · ${runTop()}층이 정상`, `Daily challenge · The top is floor ${runTop()}`) : R && R.demon ? tr(`악마탑의 정상 · ${runTop()}층 ${DEMON_ACTS[DEMON_ACTS.length - 1].name}`, `The Demon Tower's summit · Floor ${runTop()}, ${DEMON_ACTS[DEMON_ACTS.length - 1].name}`) : tr(`탑의 정상 · ${runTop()}층 ${ACTS[ACTS.length - 1].name}`, `The summit · Floor ${runTop()}, ${ACTS[ACTS.length - 1].name}`);
function showPath0() {
  scene = "path";
  $("heroui").hidden = true;
  B = null;
  fxs = [];
  $("hud").hidden = true;
  buildBG(bgThemeFor(R.floor + 1, false));
  const next = R.floor + 1, opts = R.path[next - 1];
  $("pathtitle").textContent = next % 10 === 0 ? tr(`${next}층, 보스가 기다린다`, `Floor ${next}: the boss awaits`) : tr(`${next}층, 어디로 갈까?`, `Floor ${next}: which way?`);
  $("pathsub").innerHTML = `<b class="act">${actName(next)}</b> · ${esc(HEROES[R.hero].name)}${R.asc ? ` · <b class="asc">${tr("승천", "Ascension")} ${R.asc}</b>` : ""}${R.demon ? ` · <b class="asc dm">${tr("악마탑", "Demon Tower")}</b>` : ""}${R.daily ? ` · <b class="asc">${tr("일일 도전", "Daily Challenge")}</b> ${R.mods.map((k) => esc(DMODS[k].name)).join(", ")}` : ""} · ${tr("꼭대기의 주인", "Waiting at the top")}: <b>${esc(ENEMIES[R.boss].name)}</b>`;
  // the tower, floor by floor: what was taken below, the choice at hand, and everything still to come; every floor
  // is a chamber of its act's stone with a torch on the wall, lit where the hero has been and is going
  const base = Math.floor((next - 1) / 10) * 10, me = `<i class="me">${heroPic(R.hero)}</i>`, bossName = esc(ENEMIES[R.boss].name);
  paintTower(base);
  const rows = [`<div class="fl ground ${base ? "won" : ""} ${R.floor === base ? "cur" : ""}"><span class="fn">${base || tr("입구", "Gate")}</span>${R.floor === base ? me : "<i class=\"me0\"></i>"}<div class="opts"><i class="gateic"></i><span class="gl">${base ? tr("정복한 꼭대기", "Conquered top") : tr("탑 입구", "Tower gate")}</span></div><i class="tch"></i></div>`];
  for (let f = base + 1; f <= base + 10; f++) {
    const o = R.path[f - 1] || [], st = f <= R.floor ? "done" : f === next ? "next" : "later";
    const name = (k) => (k === "boss" ? bossName : ROOM[k].name);
    const inner = st === "next"
      ? o.map((k, i) => `<button class="room ${ROOM[k].cls}" data-k="${k}" data-i="${i}" style="--d:${i * 0.06}s"><i class="ric" data-room="${roomKey(k)}" data-sz="l">${roomPic(k, true)}</i><b>${name(k)}</b><span>${ROOM[k].desc}</span></button>`).join("")
      : o.map((k, i) => `<i class="node ${ROOM[k].cls} ${st === "done" && R.taken && R.taken[f - 1] === i ? "took" : ""}" data-room="${roomKey(k)}" data-sz="s" data-tip="${name(k)}">${roomPic(k)}</i>`).join("") + (f % 10 === 0 && st !== "next" ? `<b class="bn">${bossName}</b>` : "");
    // the floors above fade into the dark the higher they are
    const fog = st === "later" ? `style="--fog:${Math.min(0.62, 0.16 + (f - next) * 0.06).toFixed(2)}"` : "";
    rows.push(`<div class="fl ${st} ${f % 10 === 0 ? "top" : ""} ${f === R.floor ? "cur" : ""}" ${fog}><span class="fn">${f}</span>${f === R.floor ? me : "<i class=\"me0\"></i>"}<div class="opts">${inner}</div>${f % 10 ? `<i class="tch"></i>` : ""}</div>`);
  }
  // above the ten in view the tower goes on: floors fading into the clouds, and over the box, its summit
  const cap = $("towercap");
  cap.hidden = !!R.daily;
  if (!R.daily) {
    // (at a run's top act nothing lies above the last boss but the summit)
    for (let k = 1; k <= (base + 10 < runTop() ? 2 : 0); k++) {
      const note = k > 1 ? "" : base + 10 < runTop() ? tr(`${base + 10}층 보스를 넘으면 열려요`, `Opens after the floor ${base + 10} boss`) : tr(`${base + 10}층 보스를 쓰러뜨리면 계속 오를 수 있어요`, `Beat the floor ${base + 10} boss to keep climbing`);
      rows.push(`<div class="fl haze h${k}"><span class="fn">${base + 10 + k}</span><i class="me0"></i><div class="opts"><span class="gl">${note}</span></div><i class="tch"></i></div>`);
    }
    $("skyline").textContent = skyText();
  }
  $("rooms").innerHTML = rows.join("");
  $("rooms").classList.remove("going");
  // (a short screen keeps the choice at hand in view)
  requestAnimationFrame(() => $("rooms").querySelector(".fl.next")?.scrollIntoView({ block: "nearest" }));
  renderTop();
  $("top").hidden = false;
  showScreen("path");
}
$("rooms").addEventListener("click", (e) => {
  const b = e.target.closest(".room"), list = $("rooms");
  if (!b || list.classList.contains("going")) return;
  list.classList.add("going");
  const k = b.dataset.k;
  (R.taken = R.taken || [])[R.floor] = +b.dataset.i;
  snd("go", 440, 0.12, "triangle", 0.05, 1.5);
  b.classList.add("picked");
  // the hero climbs to the room he chose, then goes in
  const meEl = list.querySelector(".me"), to = b.closest(".fl").querySelector(".me0");
  if (meEl && to) {
    const r0 = meEl.getBoundingClientRect(), r1 = to.getBoundingClientRect();
    meEl.style.transform = `translate(${Math.round(r1.left - r0.left)}px,${Math.round(r1.top - r0.top)}px)`;
  }
  setTimeout(() => wipe(() => {
    if (scene !== "path") return;
    R.floor++;
    checkAch();
    questProg("floor", R.floor, true);
    questProg("climb");
    if (k === "rest") showRest();
    else if (k === "shop") showShop();
    else if (k === "treasure") showTreasure();
    else if (k === "event") showEvent();
    else startBattle(k);
  }), 330);
});

// the Demon Tower's own cards turn up only there
const cardPool = () => Object.values(CARDS).filter((c) => c.rar > 0 && isOpen(c) && (!c.demon || (R && R.demon)) && (c.rar < 4 || (R && R.floor >= 11)));
// the odds of each rarity on a reward: higher in the tower, the better the cards (a legendary from floor 11)
function rarOdds(elite, f = R.floor || 1) {
  const leg = f >= 11 ? Math.min(0.07, 0.012 + (f - 11) * 0.003) * (elite ? 2.5 : 1) : 0;
  const rare = elite ? Math.min(0.45, 0.2 + f * 0.01) : Math.min(0.3, 0.04 + f * 0.009);
  const unc = elite ? 0.5 : Math.min(0.5, 0.3 + f * 0.008);
  return { leg, rare, unc };
}
function rewardChoices(elite) {
  const pool = cardPool(), aff = HEROES[R.hero]?.aff || [];
  if (elite === "shop") return pool;
  const out = [], { leg, rare, unc } = rarOdds(elite);
  // in the Demon Tower one of the three is often a card of hellfire (an elite's spoils, half the time)
  if (R.demon && Math.random() < (elite ? 0.5 : 0.2)) {
    const dem = pool.filter((c) => c.demon && (c.rar < 4 || Math.random() < 0.35));
    if (dem.length) out.push(pick(dem).id);
  }
  let guard = 0;
  while (out.length < 3 && guard++ < 200) {
    const r = Math.random(), want = r < leg ? 4 : r < leg + rare ? 3 : r < leg + rare + unc ? 2 : 1;
    let opts = pool.filter((c) => c.rar === want && !out.includes(c.id));
    // half the time, a card that suits the hero
    const mine = opts.filter((c) => aff.includes(c.id));
    if (mine.length && Math.random() < 0.55) opts = mine;
    if (opts.length) out.push(pick(opts).id);
  }
  return out;
}
let rewardAt = 0, rewardT = [];
// ---------- spoils: whatever was just picked up is shown big in the middle, then the climb goes on ----------
// anything gained between fights is noted; the notes are shown one by one (tap, or wait) before the map comes back
const gotQ = [];
let gotRun = null, gotNow = null;
const GOT_KICK = {
  relic: tr("유물 획득!", "New relic!"), potion: tr("물약 획득!", "New potion!"), card: tr("카드 획득!", "New card!"),
  up: tr("카드 강화!", "Card upgraded!"), gold: tr("골드 획득!", "Gold!"), heal: tr("체력 회복!", "Healed!"),
  maxhp: tr("최대 체력 증가!", "Max HP up!"), remove: tr("카드 제거!", "Card removed!"), bust: tr("꽝!", "Bust!"),
};
const GOT_SPARK = { relic: ["#fff3b0", "#ffc83a"], potion: ["#ffd8f2", "#ff6ad0"], card: ["#dff2ff", "#5ab0ff"], up: ["#dcffe6", "#4ee07a"], gold: ["#fff3b0", "#ffb020"], heal: ["#ffe0e0", "#ff5a6a"], maxhp: ["#ffe0e0", "#ff5a6a"] };
function noteGot(g) { gotQ.push(g); }
function flushGot() {
  if (!gotRun && gotQ.length) {
    gotRun = (async () => {
      await null;
      while (gotQ.length) {
        const g = gotQ.shift();
        try { await showGot(g); } catch (err) { $("got").hidden = true; gotNow = null; document.body.classList.remove("gotting"); setTimeout(() => { throw err; }); }
      }
      gotRun = null;
    })();
  }
  return gotRun || Promise.resolve();
}
function showGot(g) {
  const el = $("got"), slot = (inner) => `<i class="gotslot">${inner}</i>`, bd = (k) => `<i class="bd" style="--bd:url(${UI.badges[k]})"></i>`;
  let pic = "", name = "", sub = "", desc = "";
  if (g.k === "relic") {
    const r = RELICS[g.id];
    pic = slot(ICONS[g.id] ? `<img${r.icon ? "" : ' class="px"'} src="${ICONS[g.id]}" alt="">` : bd("gem"));
    name = r.name; desc = r.desc; sub = r.rare ? tr("희귀 유물", "Rare relic") : tr("유물", "Relic");
  } else if (g.k === "potion") {
    const q = POTIONS[g.id];
    pic = slot(ICONS["p:" + g.id] ? `<img src="${ICONS["p:" + g.id]}" alt="">` : bd("flask"));
    name = q.name; desc = q.desc; sub = tr(`물약 ${R.potions.length}/${potionSlots()}`, `Potions ${R.potions.length}/${potionSlots()}`);
  } else if (g.k === "card" || g.k === "up" || g.k === "remove") {
    const L = g.list || [g.inst];
    pic = L.map((c, i) => cardHTML(c, i, false)).join("");
    name = L.map((c) => stat(c).name).join(" · ");
    sub = g.k === "remove" ? tr(`덱 ${R.deck.length}장`, `Deck: ${R.deck.length} cards`) : g.k === "up" ? tr("더 강해졌어요", "Now stronger") : tr(`덱에 추가 · ${R.deck.length}장`, `Added to your deck · ${R.deck.length} cards`);
  } else if (g.k === "gold") {
    pic = slot(`<i class="gcoin"></i>`);
    name = tr(`+${g.n} 골드`, `+${g.n} gold`); sub = tr(`보유 ${R.gold}골드`, `You have ${R.gold} gold`);
  } else if (g.k === "heal" || g.k === "maxhp") {
    pic = slot(bd("heart"));
    name = g.k === "maxhp" ? tr(`최대 체력 +${g.n}`, `+${g.n} max HP`) : g.n > 0 ? tr(`체력 +${g.n}`, `+${g.n} HP`) : tr("체력이 이미 가득해요", "Already at full HP");
    sub = `${tr("체력", "HP")} ${R.hp} / ${R.max}`;
  } else {
    pic = slot(bd("skull"));
    name = g.name || tr("아무것도 얻지 못했다", "You won nothing");
  }
  el.dataset.k = g.k;
  $("gotkick").textContent = GOT_KICK[g.k] || GOT_KICK.bust;
  $("gotpic").className = "gotpic" + ((g.list || []).length > 1 ? " two" : "");
  $("gotpic").innerHTML = pic;
  $("gotname").innerHTML = esc(name) + (sub ? `<small>${esc(sub)}</small>` : "");
  $("gotdesc").textContent = desc;
  $("gotcost").textContent = g.cost || "";
  $("gotcost").hidden = !g.cost;
  $("gottap").textContent = touchy.matches ? tr("탭하여 계속", "Tap to continue") : tr("클릭하여 계속", "Click to continue");
  const dur = (g.short ? 1700 : g.k === "card" || g.k === "up" || g.k === "remove" ? 2600 : 2300) + ((g.list || []).length > 1 ? 400 : 0);
  $("gotfill").style.animationDuration = dur + "ms";
  // shown afresh, so every entrance plays again
  el.classList.remove("out");
  el.hidden = true;
  void el.offsetWidth;
  el.hidden = false;
  document.body.classList.add("gotting");
  clearTimeout(tipT);
  $("tip").hidden = true;
  document.activeElement?.blur?.();
  if (g.k === "bust") snd("bust", 220, 0.3, "square", 0.04, 0.6);
  else [659, 880, 1175].forEach((f, i) => setTimeout(() => snd("got" + i, f, i === 2 ? 0.35 : 0.12, "triangle", 0.05, i === 2 ? 1.5 : 1.2), 60 + i * 90));
  // a ring of sparks bursts from behind the prize
  const sp = GOT_SPARK[g.k];
  if (sp && !calm.matches) setTimeout(() => {
    if (el.hidden) return;
    const box = $("gotpic").getBoundingClientRect(), x = box.left + box.width / 2, y = box.top + box.height / 2, n = 22;
    for (let k = 0; k < n; k++) {
      const d = document.createElement("i"), a = (k / n) * Math.PI * 2 + Math.random() * 0.4, r = 90 + Math.random() * 90;
      d.className = "gotspark";
      d.style.cssText = `left:${x}px;top:${y}px;--c:${k % 3 ? sp[0] : sp[1]}`;
      el.appendChild(d);
      const dx = Math.cos(a) * r, dy = Math.sin(a) * r * 0.8;
      d.animate([
        { transform: "translate(0,0) scale(1.6)", opacity: 1 },
        { transform: `translate(${(dx * 0.7).toFixed(1)}px,${(dy * 0.7 - 10).toFixed(1)}px) scale(1)`, opacity: 1, offset: 0.55 },
        { transform: `translate(${dx.toFixed(1)}px,${(dy + 16).toFixed(1)}px) scale(.3)`, opacity: 0 },
      ], { duration: 700 + Math.random() * 400, easing: "cubic-bezier(.15,.8,.35,1)" }).onfinish = () => d.remove();
    }
  }, 160);
  return new Promise((done) => {
    let over = false, tm = 0;
    const close = () => {
      if (over) return;
      over = true;
      clearTimeout(tm);
      el.classList.add("out");
      setTimeout(() => { el.hidden = true; el.classList.remove("out"); gotNow = null; if (gotQ.length <= 0) document.body.classList.remove("gotting"); done(); }, calm.matches ? 0 : 150);
    };
    tm = setTimeout(close, dur);
    gotNow = { close, t0: performance.now() };
  });
}
// a tap (or Space, Enter, Esc) moves on early; the first moment is ignored, so the tap that took the prize can't skip it
$("got").addEventListener("click", () => { if (gotNow && performance.now() - gotNow.t0 > 320) gotNow.close(); });
addEventListener("keydown", (e) => {
  if (!gotNow) return;
  e.preventDefault();
  e.stopImmediatePropagation();
  if (!e.repeat && (e.key === " " || e.key === "Enter" || e.key === "Escape") && performance.now() - gotNow.t0 > 320) gotNow.close();
}, { capture: true });
function showReward(elite, gold = 0, relic = null, pot = null) {
  flushWipe();
  scene = "reward";
  $("heroui").hidden = true;
  $("hud").hidden = true;
  const ids = rewardChoices(elite), upP = R.floor > 10 ? Math.min(0.4, (R.floor - 10) * 0.03) : 0;
  const ups = ids.map((id) => !!CARDS[id].up && Math.random() < upP);
  ids.forEach(seeCard);
  rewardT.forEach(clearTimeout);
  rewardT = [];
  rewardAt = calm.matches ? 0 : performance.now() + 760 + (ids.length - 1) * 200;
  $("rewardcards").innerHTML = ids.map((id, i) => cardHTML({ id, up: ups[i], uid: -1 - i }, i, false)).join("");
  $("rewardcards").querySelectorAll(".card").forEach((el, i) => { el.dataset.id = ids[i]; if (ups[i]) el.dataset.up = 1; });
  // dealt face down, then turned over one by one (the rarer, the brighter the chime)
  ids.forEach((id, i) => {
    rewardT.push(setTimeout(() => snd("deal" + i, 300, 0.05, "square", 0.025, 0.7), 200 + i * 200));
    rewardT.push(setTimeout(() => { snd("flip" + i, CARDS[id].rar >= 4 ? 1175 : CARDS[id].rar >= 3 ? 990 : CARDS[id].rar === 2 ? 740 : 560, CARDS[id].rar >= 3 ? 0.4 : 0.12, "triangle", 0.05, 1.5); revealFx(i); }, 760 + i * 200));
  });
  $("rewardloot").innerHTML = `${gold ? `<span class="loot gold"><i class="lcoin"></i>+${gold} ${tr("골드", "gold")}</span>` : ""}${relic ? relicHTML(relic, true) : ""}${pot ? potionHTML(pot, -1, true) : ""}`;
  renderTop();
  showScreen("reward");
}
// a reward card turning face up: light bursts behind it in its rarity's colour (rays that stay, for a rare one),
// sparks fly, a shine runs across its face; a rare card flashes the screen and gets its name called
const RV = { 1: ["#fff6e0", "#e8d8b0"], 2: ["#bfe6ff", "#5ab0ff"], 3: ["#fff2a0", "#ffb020"], 4: ["#ffd0e0", "#ff6a3a"] };
function revealFx(i) {
  const row = $("rewardcards"), el = row.querySelectorAll(".card")[i];
  if (!el || el.dataset.rv || calm.matches || scene !== "reward") return;
  el.dataset.rv = 1;
  const rar = Math.max(1, Math.min(4, CARDS[el.dataset.id]?.rar || 1)), [c0, c1] = RV[rar];
  const x = el.offsetLeft + el.offsetWidth / 2, y = el.offsetTop + el.offsetHeight / 2;
  const burst = document.createElement("i");
  burst.className = "rvburst r" + rar;
  burst.style.cssText = `left:${x}px;top:${y}px;--w:${Math.round(el.offsetWidth * 2.6)}px`;
  row.appendChild(burst);
  if (rar < 3) burst.onanimationend = () => burst.remove();
  const n = [0, 10, 16, 28, 40][rar];
  for (let k = 0; k < n; k++) {
    const s = document.createElement("i"), a = (k / n) * Math.PI * 2 + Math.random() * 0.5, d = (0.55 + Math.random() * 0.6) * el.offsetWidth * (rar >= 3 ? 1.3 : 1);
    s.className = "rvspark";
    s.style.cssText = `left:${x}px;top:${y}px;--c:${k % 3 ? c0 : c1}`;
    row.appendChild(s);
    const dx = Math.cos(a) * d, dy = Math.sin(a) * d * 0.85;
    s.animate([
      { transform: "translate(0,0) scale(1.4)", opacity: 1 },
      { transform: `translate(${(dx * 0.75).toFixed(1)}px,${(dy * 0.75 - 12).toFixed(1)}px) scale(1)`, opacity: 1, offset: 0.55 },
      { transform: `translate(${dx.toFixed(1)}px,${(dy + 14).toFixed(1)}px) scale(.3)`, opacity: 0 },
    ], { duration: 640 + Math.random() * 380, easing: "cubic-bezier(.15,.8,.35,1)" }).onfinish = () => s.remove();
  }
  const sh = document.createElement("i");
  sh.className = "rvshine";
  el.appendChild(sh);
  sh.onanimationend = () => sh.remove();
  if (rar >= 3) {
    const fl = document.createElement("i");
    fl.className = "rvflash";
    $("reward").appendChild(fl);
    fl.onanimationend = () => fl.remove();
    const tag = document.createElement("i");
    tag.className = "rvtag" + (rar === 4 ? " r4" : "");
    tag.textContent = rar === 4 ? tr("전설!", "Legendary!") : tr("희귀!", "Rare!");
    if (rar === 4) setTimeout(() => snd("legend", 1760, 0.5, "triangle", 0.06, 1.5), 160);
    tag.style.cssText = `left:${x}px;top:${el.offsetTop}px`;
    row.appendChild(tag);
    snd("rare", 1320, 0.35, "triangle", 0.06, 2);
  }
}
// a tap while the cards are still being dealt turns them all over at once; the next one picks
$("rewardcards").addEventListener("click", (e) => {
  const el = e.target.closest(".card");
  if (!el || scene !== "reward" || wipeA) return;
  if (performance.now() < rewardAt) {
    rewardAt = 0;
    rewardT.forEach(clearTimeout);
    rewardT = [];
    for (const a of $("rewardcards").getAnimations({ subtree: true })) if (a.effect?.getComputedTiming().iterations !== Infinity) a.finish();
    snd("flipall", 740, 0.12, "triangle", 0.05, 1.5);
    $("rewardcards").querySelectorAll(".card").forEach((_, i) => revealFx(i));
    return;
  }
  const inst = { id: el.dataset.id, up: el.dataset.up === "1", uid: R.uid++ };
  R.deck.push(inst);
  noteGot({ k: "card", inst });
  showPath();
});
$("skip").addEventListener("click", showPath);

function showRest() {
  flushWipe();
  scene = "rest";
  $("heroui").hidden = true;
  B = null;
  fxs = [];
  hero.x = hero.tx = HOME + 40;
  fire = createFx(campfireFx, { x: HOME + 92, y: FLOOR, seed: 2 });
  const heal = Math.round(R.max * (0.3 + META.heal * 0.1 - (A(4) ? 0.1 : 0)));
  $("resttext").textContent = tr(`체력 ${heal} 회복하거나, 카드 한 장을 강화할 수 있어요.`, `Heal ${heal} HP, or upgrade one card.`);
  $("restheal").textContent = `${tr("쉬기", "Rest")} (+${heal})`;
  $("restheal").onclick = () => {
    if (gotRun) return;
    const was = R.hp;
    healHero(heal);
    R.hp = Math.min(R.max, R.hp);
    renderTop();
    noteGot({ k: "heal", n: R.hp - was });
    flushGot().then(leaveRest);
  };
  $("upgrades").hidden = true;
  renderTop();
  $("top").hidden = false;
  showScreen("rest");
}
$("restup").addEventListener("click", () => {
  const list = R.deck.filter((c) => !c.up).sort(byKind);
  $("upgrades").innerHTML = list.map((c, i) => cardHTML({ ...c, up: true }, i, false).replace("<button", `<button data-ruid="${c.uid}"`)).join("") || tr("<p>강화할 카드가 없어요.</p>", "<p>No cards to upgrade.</p>");
  $("upgrades").hidden = false;
});
$("upgrades").addEventListener("click", (e) => {
  const el = e.target.closest(".card");
  if (!el) return;
  if (gotRun) return;
  const c = R.deck.find((d) => d.uid === +el.dataset.ruid);
  if (c) { c.up = true; noteGot({ k: "up", inst: c }); }
  $("upgrades").hidden = true;
  flushGot().then(leaveRest);
});
function leaveRest() {
  fire = null;
  hero.x = hero.tx = HOME;
  showPath();
}

const byKind = (a, b) => CG_ORDER[cgOf(stat(a))] - CG_ORDER[cgOf(stat(b))] || stat(a).cost - stat(b).cost;
function showDeck() {
  const by = {};
  for (const c of R.deck) (by[cgOf(stat(c))] ||= []).push(c);
  const G = CGROUPS.filter((g) => by[g.k]);
  $("decksum").innerHTML = `<span class="dsall">${tr(`총 <b>${R.deck.length}</b>장`, `<b>${R.deck.length}</b> cards`)}</span>` + G.map((g) => `<span class="cg-${g.k}">${cgIcon(g.k)}${g.name}<b>${by[g.k].length}</b></span>`).join("");
  let i = 0;
  const RL = R.relics || [], rIcon = `<i class="cgi bd" style="--bd:url(${UI.badges.gem})"></i>`;
  if (RL.length) $("decksum").innerHTML += `<span class="cg-relic">${rIcon}${tr("유물", "Relics")}<b>${RL.length}</b></span>`;
  $("decklist").innerHTML = G.map((g) => dexBand("g-" + g.k, g.name, by[g.k].length, 0, cgIcon(g.k), g.sub) + `<div class="cardrow">${by[g.k].sort((a, b) => stat(a).cost - stat(b).cost || (CARDS[a.id].rar || 0) - (CARDS[b.id].rar || 0)).map((c) => cardHTML(c, i++, false)).join("")}</div>`).join("")
    + (RL.length ? `<div class="dexband g-relic wi nb">${rIcon}<b>${tr("유물", "Relics")}<em>${tr("이번 등반에서 모은 유물", "Gathered on this climb")}</em></b><small>${tr(`${RL.length}개`, `×${RL.length}`)}</small></div><div class="relicrow">${RL.map((id) => relicHTML(id, true)).join("")}</div>` : "");
  $("decklist").scrollTop = 0;
  $("deckmodal").hidden = false;
}
$("deckbtn").addEventListener("click", showDeck);
// a long row of relics scrolls sideways under the mouse wheel
$("relics").addEventListener("wheel", (e) => { const el = e.currentTarget; if (el.scrollWidth > el.clientWidth + 2 && Math.abs(e.deltaY) > Math.abs(e.deltaX)) { el.scrollLeft += e.deltaY; e.preventDefault(); } }, { passive: false });
$("deckclose").addEventListener("click", () => ($("deckmodal").hidden = true));

function victory() {
  R.st.won = true;
  // the first conquest of the tower breaks the demon tower's seal
  const opened = !R.daily && !R.demon && !R.practice && !demonOpen();
  if (!R.daily && !R.demon && !R.practice) META.dopen = 1;
  if (R.demon) { META.st.dwins = { ...(META.st.dwins || {}) }; META.st.dwins[R.hero] = (META.st.dwins[R.hero] || 0) + 1; }
  else META.st.wins[R.hero] = (META.st.wins[R.hero] || 0) + 1;
  let ascUp = false;
  if (!R.daily && !R.demon && R.asc >= (META.asc[R.hero] || 0) && R.asc < 10) { META.asc[R.hero] = R.asc + 1; ascUp = true; }
  saveMeta();
  checkAch();
  saveBest(true);
  recordClimb(true);
  keepCombo();
  scene = "win";
  $("hud").hidden = true;
  const souls = earnSouls(true);
  earnCoins(true);
  const bn = ENEMIES[R.boss].name, jj = (bn.charCodeAt(bn.length - 1) - 0xac00) % 28 ? "이" : "가";
  $("wintitle").textContent = R.demon ? tr("악마탑 정복!", "Demon Tower conquered!") : tr(`${R.floor}층 정복!`, `Floor ${R.floor} conquered!`);
  $("wintext").textContent = tr(`${bn}${jj} 무너졌어요.${ascUp ? ` 승천 ${R.asc + 1} 해금!` : ""}${opened ? " 봉인이 풀리고 악마탑이 열렸어요!" : ""}`, `${/^The /.test(bn) ? bn : "The " + bn} ${R.boss === "eyelord" ? "have" : "has"} fallen.${ascUp ? ` Ascension ${R.asc + 1} unlocked!` : ""}${opened ? " The seal breaks: the Demon Tower is open!" : ""}`);
  $("winhead").innerHTML = runHead(true, souls);
  $("wininfo").innerHTML = runStats();
  $("winextra").innerHTML = endExtra();
  showScreen("win");
}
// the end of a run: who climbed, how high, how the fights went, and what was earned
function runHead(won, souls) {
  const g = R.st.grades || [0, 0, 0, 0, 0];
  const chips = [4, 3, 2, 1, 0].filter((i) => g[i]).map((i) => `<span class="gch" data-g="${i}"><b>${MO.names[i]}</b>×${g[i]}</span>`).join("");
  const mode = R.daily ? ` · ${tr("일일 도전", "Daily")}` : R.demon ? ` · ${tr("악마탑", "Demon Tower")}` : R.asc ? ` · ${tr("승천", "Ascension")} ${R.asc}` : "";
  return `<div class="rh-pic${won ? " won" : ""}"><i class="rh-img">${heroPic(R.hero)}</i><span class="rh-fl">${tr(`<b>${R.floor}</b>층`, `F<b>${R.floor}</b>`)}</span></div>
    <div class="rh-mid"><b class="rh-name">${esc(HEROES[R.hero].name)}<small>${esc(mode)}</small></b><div class="rh-grades"><small>${tr("전투 평가", "Battle grades")}</small>${chips || `<em>${tr("아직 없음", "None yet")}</em>`}</div></div>
    <div class="rh-loot"><span class="sl"><i></i><small>${tr("영혼", "Souls")}</small><b>+${souls}</b></span><span class="cc"><i class="cn"></i><small>${tr("코인", "Coins")}</small><b>+${R.coins || 0}</b></span></div>`;
}
function runStats() {
  const t = (pic, label, val) => `<div class="stt">${pic}<span>${label}</span><b>${val}</b></div>`;
  const bd = (k) => `<i class="bd" style="--bd:url(${UI.badges[k]})"></i>`, it = (n) => `<i class="itm" style="--ix:${n}"></i>`, mo = R.st.moTop || 0;
  return t(bd("tower"), tr("도달한 층", "Floor reached"), `${R.floor}<small>/${runTop()}</small>`) + t(it(7), tr("레벨", "Level"), `Lv ${R.lv || 1}`) + t(bd("blades"), tr("최대 연격", "Best chain"), R.st.combo)
    + t(it(0), tr("최대 피해", "Top hit"), R.st.hit) + t(bd("walk"), tr("저스트 회피", "Just dodges"), R.st.perfect || 0) + t(bd("fire"), tr("최고 기세", "Top momentum"), `<em class="mol" data-r="${mo}">${MO.names[mo]}</em>`);
}
function endExtra() {
  let h = "";
  const sks = Object.entries(R.sk || {});
  if (sks.length) h += `<div class="goal build"><small>${tr("이번 판의 스킬", "Skills this run")}</small><span>${sks.map(([id, l]) => `<em>${ICONS["s:" + id] ? `<img src="${ICONS["s:" + id]}" alt="">` : ""}${esc(SKILLS[id].name)} <b>${l}</b></em>`).join("")}</span></div>`;
  if (R.newAch.length) {
    const sum = R.newAch.reduce((n, id) => n + ACH[id].coins, 0), un = R.newAch.map((id) => unlockText(id) && `<span>${esc(ACH[id].name)} → ${esc(unlockText(id))}</span>`).filter(Boolean).join("");
    h += `<div class="newach"><small>${tr("이번 판에 달성", "Earned this run")} · <i class="cn"></i>+${sum}</small><div class="nachs">${R.newAch.map((id) => `<span class="nach"><i class="medal" style="${medalOf(ACH[id])}"></i><b>${esc(ACH[id].name)}</b></span>`).join("")}</div>${un}</div>`;
  }
  if (!R.practice) {
    const Q = questDay(), due = Q.list.filter((q) => q.done && !q.got).length;
    h += `<div class="goal quests"><small>${tr("오늘의 미션", "Today's missions")}${due ? ` · <em>${tr(`보상 ${due}개 받을 수 있어요!`, `${due} to claim!`)}</em>` : ""}</small><span>${Q.list.map((q) => { const D = QUESTS[q.id], n = Math.min(q.p, D.n); return `<em class="${q.done ? "ok" : ""}"><i class="qk"></i><span class="qt">${esc(D.desc(D.n))}</span><i class="qb"><i style="--p:${(n / D.n).toFixed(3)}"></i></i><b>${n}/${D.n}</b></em>`; }).join("")}</span></div>`;
  }
  const g = nextGoal();
  if (g) h += `<div class="goal"><small>${tr("다음 목표", "Next goal")}</small><span>${g}</span></div>`;
  if (R.daily) {
    const rec = META.daily[R.date] || {};
    h += `<div class="goal"><small>${tr("오늘의 도전 기록", "Today's challenge")}</small><span>${FL(rec.floor || R.floor)}${rec.won ? ` · ${tr("정복", "Conquered")}` : ""}</span></div>`;
  }
  return h;
}
let best = { floor: 0, wins: 0 };
try { best = JSON.parse(localStorage.getItem("rs-best")) || best; } catch {}
// coins for the climb itself, paid once when the run ends: two a floor, fifty for the top
function earnCoins(won) {
  if (R.coinsEnd === undefined) R.coinsEnd = gainCoins(Math.round(((R.floor - (R.coinsAt || 0)) * 2 + (won ? 50 : 0)) * (R.demon ? DEMON_K.coins : 1)));
  return R.coinsEnd;
}
function earnSouls(won) {
  if (R.soulsGiven) return R.soulsGiven;
  const a = R.soulsAt || { floor: 0, elites: 0, wins: 0 };
  let n = Math.round((R.floor - a.floor) * 1.5) + (R.elites - a.elites) * 3 + (R.wins - a.wins) + (won ? 30 : 0);
  n = Math.round(n * (1 + 0.2 * (R.asc || 0)) * (R.demon ? DEMON_K.souls : 1) * (has("soulstone") ? 1.3 : 1));
  if (R.daily) {
    const rec = META.daily[R.date] || {};
    if (!rec.paid) n *= 2;
    META.daily[R.date] = { floor: Math.max(rec.floor || 0, R.floor), won: rec.won || won, paid: true };
  }
  R.soulsGiven = n;
  META.souls += n;
  saveMeta();
  return n;
}
function saveBest(won) {
  // the demon tower keeps a best of its own
  if (R.demon) { best.dfloor = Math.max(best.dfloor || 0, R.floor); if (won) best.dwins = (best.dwins || 0) + 1; }
  else { best.floor = Math.max(best.floor, R.floor); if (won) best.wins = (best.wins || 0) + 1; }
  try { localStorage.setItem("rs-best", JSON.stringify(best)); } catch {}
}


// ---------- combo meter ----------

const SHOUTS = tr([[50, "신화!!"], [40, "전설!!"], [30, "무쌍!!"], [20, "굉장해!"], [15, "대단해!"], [10, "멋져!"], [5, "좋아!"]], [[50, "MYTHIC!!"], [40, "LEGENDARY!!"], [30, "UNSTOPPABLE!!"], [20, "AMAZING!"], [15, "SUPERB!"], [10, "GREAT!"], [5, "NICE!"]]);
function updateCombo(bump = false) {
  const el = $("combo");
  if (!B || !B.combo || B.kind === "demo") { el.hidden = true; return; }
  el.hidden = false;
  el.querySelector("b").textContent = B.combo;
  const cap = B.combo >= RT.comboCap;
  el.querySelector("span").textContent = `${tr("공격", "ATK")} +${Math.min(B.combo, RT.comboCap) * comboPer()}${cap ? tr(" 최대", " MAX") : ""}`;
  el.style.setProperty("--heat", Math.min(1, B.combo / 8));
  if (bump) {
    el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump");
    snd("combo", 330 * Math.pow(1.06, Math.min(B.combo, 14)), 0.1, "triangle", 0.04);
    const m = SHOUTS.find(([n]) => B.combo >= n);
    if (m && (B.shout || 0) < m[0]) {
      B.shout = m[0];
      floatAt(hero.x + 24, FLOOR - 118, tr(`${B.combo}연격 ${m[1]}`, `${B.combo} CHAIN ${m[1]}`), "shout");
      [660, 880, 1100].forEach((f, i) => setTimeout(() => snd("sh" + i, f, 0.09, "square", 0.035, 1.25), i * 55));
    }
  }
  if (B.combo < 5) B.shout = 0;
  renderHand(true);
}

// ---------- relic choice, card picking ----------

function showRelicChoice(title, ids, then) {
  flushWipe();
  scene = "relicpick";
  $("relictitle").textContent = title;
  ids.forEach(seeRelic);
  $("relicopts").innerHTML = ids.length ? ids.map((id) => relicHTML(id, true)).join("") : tr("<p>남은 유물이 없어요.</p>", "<p>No relics left.</p>");
  $("relicopts").classList.toggle("four", ids.length === 4);
  $("relicskip").onclick = () => then();
  $("relicopts").onclick = (e) => {
    const b = e.target.closest(".relic");
    if (!b) return;
    if (gotRun) return;
    gainRelic(b.dataset.rid);
    flushGot().then(then);
  };
  showScreen("relicpick");
}
function showPickCard(title, list, onPick, onCancel) {
  list = list.slice().sort(byKind);
  $("picktitle").textContent = title;
  $("picklist").innerHTML = list.map((c, i) => cardHTML(c, i, false).replace("<button", `<button data-puid="${c.uid}"`)).join("") || tr("<p>고를 카드가 없어요.</p>", "<p>No cards to choose.</p>");
  $("picklist").onclick = (e) => {
    const el = e.target.closest(".card");
    if (!el) return;
    $("pickmodal").hidden = true;
    onPick(R.deck.find((d) => d.uid === +el.dataset.puid));
  };
  $("pickcancel").onclick = () => { $("pickmodal").hidden = true; onCancel?.(); };
  $("pickmodal").hidden = false;
}

// ---------- shop ----------

const price = (n) => Math.round(n * (has("key") ? 0.75 : 1));
function showShop() {
  flushWipe();
  scene = "shop";
  $("heroui").hidden = true;
  const pool = shuffle(rewardChoices("shop").slice());
  const cards = [];
  const shelf = R.floor >= 14 ? [2, 2, 3, 3, 4] : R.floor >= 7 ? [1, 2, 2, 3, 3] : [1, 1, 2, 2, 3];
  for (const r of shelf) { const i = pool.findIndex((c) => c.rar === r); if (i >= 0) cards.push(pool.splice(i, 1)[0]); }
  cards.forEach((c) => seeCard(c.id));
  const relics = relicPool(2, true);
  relics.forEach(seeRelic);
  const stock = [
    ...cards.map((c) => ({ kind: "card", id: c.id, cost: price([0, 50, 75, 150, 260][c.rar] + ri(-5, 8)) })),
    ...relics.map((id) => ({ kind: "relic", id, cost: price((RELICS[id].rare ? 220 : 150) + ri(-10, 15)) })),
    ...shuffle(Object.keys(POTIONS)).slice(0, 2).map((id) => ({ kind: "potion", id, cost: price(50 + ri(0, 15)) })),
    { kind: "remove", cost: price(75) },
  ];
  const render = () => {
    $("shopgold").textContent = R.gold;
    $("shopitems").innerHTML = stock.map((it, i) => {
      const inner = it.kind === "card" ? cardHTML({ id: it.id, up: false, uid: -10 - i }, i, false) : it.kind === "relic" ? relicHTML(it.id, true) : it.kind === "potion" ? potionHTML(it.id, -1, true) : `<div class="remove"><b>${tr("카드 제거", "Remove a card")}</b><span>${tr("덱에서 카드 한 장을 없앤다", "Take one card out of your deck")}</span></div>`;
      return `<div class="ware ${it.sold ? "sold" : ""} ${R.gold < it.cost ? "poor" : ""}" data-i="${i}">${inner}<span class="price">${it.sold ? tr("판매됨", "Sold") : `<i class="pcoin"></i>${it.cost}`}</span></div>`;
    }).join("");
    renderTop();
  };
  $("shopitems").onclick = (e) => {
    const w = e.target.closest(".ware");
    if (!w) return;
    const it = stock[+w.dataset.i];
    if (it.sold || R.gold < it.cost) { snd("no", 150, 0.12, "square", 0.04); return; }
    const pay = () => { R.gold -= it.cost; it.sold = true; snd("buy", 1100, 0.12, "square", 0.04, 1.3); render(); };
    if (it.kind === "card") { const inst = { id: it.id, up: false, uid: R.uid++ }; R.deck.push(inst); pay(); noteGot({ k: "card", inst, short: true }); flushGot(); }
    else if (it.kind === "relic") { gainRelic(it.id, { short: true }); pay(); flushGot(); }
    else if (it.kind === "potion") { if (gainPotion(it.id)) { pay(); noteGot({ k: "potion", id: it.id, short: true }); flushGot(); } else { showTip(tr("물약 칸이 가득 찼어요", "Potion slots full"), tr("물약을 쓰고 다시 오세요", "Use a potion and come back")); snd("no", 150, 0.12, "square", 0.04); } }
    else showPickCard(tr("제거할 카드", "Remove which card?"), R.deck, (c) => { R.deck.splice(R.deck.indexOf(c), 1); pay(); noteGot({ k: "remove", inst: c, short: true }); flushGot(); });
  };
  $("shopleave").onclick = showPath;
  render();
  showScreen("shop");
}

// ---------- treasure: every relic is found in a chest (a treasure room's, a boss's, or one an elite drops) ----------

const chestN = () => (META.choose || M("hoard") ? 4 : 3);
async function showTreasure(title = tr("보물 상자! 유물 하나를 고르세요", "A treasure chest! Choose a relic")) {
  flushWipe();
  scene = "treasure";
  $("heroui").hidden = true;
  $("hud").hidden = true;
  showScreen(null);
  fxs = [];
  addFx(chestFx, W / 2, FLOOR, {});
  snd("chest", 330, 0.5, "triangle", 0.05, 2);
  questProg("chest");
  await sleep(1.6);
  showRelicChoice(title, relicPool(chestN(), true), showPath);
}
// an elite's chest: no choosing, the one relic inside is the prize
async function dropChest(id) {
  addFx(chestFx, W / 2, FLOOR, {});
  snd("chest", 330, 0.5, "triangle", 0.05, 2);
  questProg("chest");
  await sleep(1.5);
  gainRelic(id);
  await flushGot();
}

// ---------- events ----------

const EVENTS = [
  {
    id: "spring", title: tr("속삭이는 샘", "The Whispering Spring"), text: tr("맑은 물이 고인 샘이 반짝인다. 바닥에 금화가 잔뜩 깔려 있다.", "A spring of clear water glitters. Its bed is thick with gold coins."),
    opts: [
      { label: tr("물을 마신다", "Drink the water"), note: tr("체력 25 회복", "Heal 25 HP"), go: () => evHeal(25) },
      { label: tr("금화를 던지며 소원을 빈다", "Toss a coin and make a wish"), note: tr("30골드 잃고 유물 1개", "Lose 30 gold, gain a relic"), ok: () => R.gold >= 30, go: () => { R.gold -= 30; const r = relicPool(1)[0], cost = tr("골드 -30", "-30 gold"); if (r) gainRelic(r, { cost }); else noteGot({ k: "bust", name: tr("소원은 메아리만 남겼다", "Your wish only echoes back"), cost }); } },
      { label: tr("지나간다", "Walk on"), go: () => {} },
    ],
  },
  {
    id: "forge", title: tr("버려진 대장간", "The Abandoned Forge"), text: tr("아직 숯불이 남아 있는 모루. 누군가 급히 떠난 것 같다.", "An anvil beside coals that still glow. Someone left in a hurry."),
    opts: [
      { label: tr("무기를 벼린다", "Hone your weapons"), note: tr("무작위 카드 2장 강화", "Upgrade 2 random cards"), go: () => { const L = shuffle(R.deck.filter((d) => !d.up)).slice(0, 2); for (const c of L) c.up = true; if (L.length) noteGot({ k: "up", list: L }); } },
      { label: tr("짐을 정리한다", "Lighten your pack"), note: tr("카드 1장 제거", "Remove a card"), pick: true, go: (done) => showPickCard(tr("제거할 카드", "Remove which card?"), R.deck, (c) => { R.deck.splice(R.deck.indexOf(c), 1); noteGot({ k: "remove", inst: c }); done(); }, done) },
    ],
  },
  {
    id: "gambler", title: tr("해골 도박사", "The Skeleton Gambler"), text: tr("\"동전 하나에 운명을 걸어 보겠나?\" 해골이 주사위를 굴린다.", "\"Care to bet your fate on a coin?\" The skeleton rolls its dice."),
    opts: [
      { label: tr("50골드를 건다", "Bet 50 gold"), note: tr("절반 확률로 130골드", "50% chance of 130 gold"), ok: () => R.gold >= 50, go: () => { R.gold -= 50; if (Math.random() < 0.5) { R.gold += 130; noteGot({ k: "gold", n: 130, cost: tr("판돈 50골드", "Stake: 50 gold") }); } else noteGot({ k: "bust", name: tr("해골이 판돈을 쓸어 갔다", "The skeleton sweeps up your stake"), cost: tr("골드 -50", "-50 gold") }); } },
      { label: tr("체력을 건다", "Bet your health"), note: tr("체력 10 잃고 희귀 카드 1장", "Lose 10 HP, gain a rare card"), go: () => { R.hp = Math.max(1, R.hp - 10); const c = pick(cardPool().filter((c) => c.rar === 3)), inst = { id: c.id, up: false, uid: R.uid++ }; R.deck.push(inst); noteGot({ k: "card", inst, cost: tr("체력 -10", "-10 HP") }); } },
      { label: tr("거절한다", "Decline"), go: () => {} },
    ],
  },
  {
    id: "altar", title: tr("저주받은 제단", "The Cursed Altar"), text: tr("검붉은 빛이 감도는 제단. 피를 바치면 힘을 준다고 적혀 있다.", "An altar aglow in dark red. Its carving promises power for blood."),
    opts: [
      { label: tr("피를 바친다", "Offer blood"), note: tr("최대 체력 -7, 유물 1개", "-7 max HP, gain a relic"), go: () => { R.max -= 7; R.hp = Math.min(R.hp, R.max); const r = relicPool(1, true)[0], cost = tr("최대 체력 -7", "-7 max HP"); if (r) gainRelic(r, { cost }); else noteGot({ k: "bust", name: tr("제단은 침묵했다", "The altar stays silent"), cost }); } },
      { label: tr("기도만 한다", "Only pray"), note: tr("체력 10 회복", "Heal 10 HP"), go: () => evHeal(10) },
    ],
  },
  {
    id: "pupil", title: tr("길 잃은 수련생", "The Lost Apprentice"), text: tr("검술을 배우고 싶다는 소년이 길을 막아선다.", "A boy blocks the path, begging to learn the sword."),
    opts: [
      { label: tr("가르쳐 준다", "Teach him"), note: tr("고급 카드 1장 얻고 체력 -6", "Gain an uncommon card, -6 HP"), go: () => { R.hp = Math.max(1, R.hp - 6); const c = pick(cardPool().filter((c) => c.rar === 2)), inst = { id: c.id, up: false, uid: R.uid++ }; R.deck.push(inst); noteGot({ k: "card", inst, cost: tr("체력 -6", "-6 HP") }); } },
      { label: tr("용돈을 준다", "Give him some coin"), note: tr("20골드 잃고 최대 체력 +5", "Lose 20 gold, +5 max HP"), ok: () => R.gold >= 20, go: () => { R.gold -= 20; R.max += 5; R.hp += 5; noteGot({ k: "maxhp", n: 5, cost: tr("골드 -20", "-20 gold") }); } },
    ],
  },
];
// a heal at an event is shown like any other prize
function evHeal(n) {
  const was = R.hp;
  healHero(n);
  noteGot({ k: "heal", n: R.hp - was });
}
// each place has its emblem; each choice shows what it gives (green) and what it costs (red)
const EV_ART = { spring: "flask", forge: "fire", gambler: "skull", altar: "spiral", pupil: "blades" };
function evNote(n) {
  const out = [];
  let rest = n || "";
  while (rest) {
    const m = rest.match(EN ? /(,)\s*/ : /(잃고|얻고|,)\s*/);
    let seg = (m ? rest.slice(0, m.index + m[1].length) : rest).replace(/,$/, "").trim();
    rest = m ? rest.slice(m.index + m[0].length) : "";
    if (EN) seg = seg.charAt(0).toUpperCase() + seg.slice(1);
    if (seg) out.push([seg, (EN ? /^lose|-\d/i : /잃|-\d/).test(seg) ? "dn" : "up"]);
  }
  return out;
}
function evIcon(segs) {
  const gain = (segs.find(([, c]) => c === "up") || [""])[0];
  const [relic, card, gold, hp] = EN ? [/relic/i, /card/i, /gold/i, /HP/] : [/유물/, /카드/, /골드/, /체력/];
  return relic.test(gain) ? "gem" : card.test(gain) ? "card" : gold.test(gain) ? "bag" : hp.test(gain) ? "heart" : "walk";
}
function showEvent() {
  flushWipe();
  scene = "event";
  $("heroui").hidden = true;
  const ev = pick(EVENTS), art = UI.badges;
  $("evimg").src = art[EV_ART[ev.id] || "gem"];
  $("evtitle").textContent = ev.title;
  $("evtext").textContent = ev.text;
  $("evopts").innerHTML = ev.opts.map((o, i) => {
    const ok = !o.ok || o.ok(), segs = evNote(o.note);
    return `<button class="evopt${segs.length ? "" : " nn"}" data-i="${i}" ${ok ? "" : "disabled"}><i class="eic"><img src="${art[evIcon(segs)]}" alt=""></i><b>${esc(o.label)}</b>${segs.length ? `<span>${segs.map(([t, c]) => `<em class="${c}">${esc(t)}</em>`).join("")}</span>` : ""}<i class="ego">▶</i></button>`;
  }).join("");
  $("evopts").onclick = (e) => {
    const b = e.target.closest(".evopt");
    if (!b || b.disabled) return;
    const o = ev.opts[+b.dataset.i];
    if (gotRun) return;
    snd("go", 520, 0.12, "triangle", 0.05, 1.4);
    if (o.pick) o.go(() => { renderTop(); showPath(); });
    else { o.go(); renderTop(); showPath(); }
  };
  renderTop();
  showScreen("event");
}

// ---------- souls (title screen) ----------

function syncSouls() {
  $("soulsn").textContent = META.souls;
  $("coinn").textContent = META.coins;
}
const META_ART = { hp: "heart", gold: "bag", potion: "flask", heal: "fire", choose: "crown" };
const META_NOW = tr({ hp: (l) => `최대 체력 +${l * 5}`, gold: (l) => `시작 골드 +${l * 40}`, potion: (l) => `물약 ${l}개 들고 시작`, heal: (l) => `회복량 +${l * 10}%`, choose: () => "보물상자 4개 중 선택", str: (l) => `힘 +${l}`, dodge: (l) => `회피 대기 -${l * 10}%`, ult: (l) => `필살기 ${l * 20}%로 시작`, dhunt: (l) => `악마탑 피해 +${l * 5}% · 받는 피해 -${l * 5}%` },
  { hp: (l) => `Max HP +${l * 5}`, gold: (l) => `Starting gold +${l * 40}`, potion: (l) => `Start with ${l} potion${l > 1 ? "s" : ""}`, heal: (l) => `Healing +${l * 10}%`, choose: () => "Chests offer 4 relics", str: (l) => `Strength +${l}`, dodge: (l) => `Dodge cooldown -${l * 10}%`, ult: (l) => `Ultimate starts at ${l * 20}%`, dhunt: (l) => `Demon Tower: +${l * 5}% dealt, -${l * 5}% taken` });
function showMeta() {
  const render = (got) => {
    const ups = Object.entries(META_UP);
    let lv = 0, top = 0, left = 0;
    for (const [k, u] of ups) {
      const l = META[k] || 0;
      lv += l; top += u.max;
      for (let i = l; i < u.max; i++) left += u.cost(i);
    }
    $("metasouls").textContent = META.souls;
    $("metalv").textContent = `${tr("강화", "Upgrades")} ${lv} / ${top}`;
    $("metabar").style.setProperty("--p", lv / top);
    $("metaleft").textContent = left;
    $("metalist").innerHTML = ups.map(([k, u]) => {
      const l = META[k] || 0, done = l >= u.max, cost = done ? 0 : u.cost(l);
      // the demon hunter waits for the Demon Tower to open
      if (u.demon && !demonOpen()) return `<button class="metaup sealed" data-k="${k}" disabled><span class="mslot"><img src="${UI.souls[k]}" alt=""></span><b>${u.name}<small>${tr("봉인됨", "Sealed")}</small></b><span>${tr("탑을 정복해 악마탑이 열리면 강화할 수 있어요", "Opens once you conquer the tower and the Demon Tower unseals")}</span><i class="pips"></i><em class="buy">${ICON.seal || "🔒"}</em></button>`;
      const pips = Array.from({ length: u.max }, (_, i) => `<u class="${i < l ? "on" : ""}${got === k && i === l - 1 ? " up" : ""}"></u>`).join("");
      return `<button class="metaup ${done ? "max" : META.souls < cost ? "poor" : ""}${got === k ? " got" : ""}" data-k="${k}" ${done ? "disabled" : ""}>
        <span class="mslot"><img src="${UI.souls[k] || UI.badges[META_ART[k]]}" alt=""></span><b>${u.name}<small>${done ? tr("완성", "Maxed") : `Lv ${l} / ${u.max}`}</small></b><span>${u.desc}</span><i class="pips">${pips}${l ? `<small><em>${tr("지금 ", "Now: ")}</em>${META_NOW[k](l)}</small>` : ""}</i><em class="buy">${done ? "MAX" : `<i class="sl"></i>${cost}`}</em></button>`;
    }).join("");
    syncSouls();
  };
  $("metalist").onclick = (e) => {
    const b = e.target.closest(".metaup");
    if (!b || b.disabled) return;
    const k = b.dataset.k, u = META_UP[k], l = META[k] || 0, cost = u.cost(l);
    if (META.souls < cost) { snd("no", 150, 0.12, "square", 0.04); return; }
    META.souls -= cost;
    META[k] = l + 1;
    saveMeta();
    snd("up", 880, 0.2, "triangle", 0.05, 1.5);
    render(k);
  };
  render();
  $("metamodal").hidden = false;
}
$("metabtn").addEventListener("click", showMeta);
$("metaclose").addEventListener("click", () => ($("metamodal").hidden = true));

// ---------- speed, relic tips ----------

const speedBtn = $("speed");
const syncSpeed = () => (speedBtn.querySelector("b").textContent = `${GAME_SPEED}x`);
speedBtn.addEventListener("click", () => {
  GAME_SPEED = GAME_SPEED === 1 ? 1.5 : GAME_SPEED === 1.5 ? 2 : 1;
  try { localStorage.setItem("rs-speed", String(GAME_SPEED)); } catch {}
  syncSpeed();
});
let tipT = 0;
function showTip(title, desc, ms = 2400) {
  if (coach) return;
  const tip = $("tip");
  tip.innerHTML = `<b>${esc(title)}</b><span>${esc(desc)}</span>`;
  tip.classList.toggle("low", !!(B && B.live));
  tip.hidden = false;
  clearTimeout(tipT);
  tipT = setTimeout(() => (tip.hidden = true), ms);
}
const hovTip = document.createElement("div");
hovTip.id = "hovtip";
hovTip.hidden = true;
document.body.appendChild(hovTip);
addEventListener("pointerover", (e) => {
  if (e.pointerType !== "mouse") return;
  const el = e.target.closest?.("[data-tip]");
  if (!el) { hovTip.hidden = true; return; }
  const t = el.dataset.tip, k = t.indexOf(": ");
  hovTip.innerHTML = k > 0 ? `<b>${esc(t.slice(0, k))}</b><span>${esc(t.slice(k + 2))}</span>` : `<b>${esc(t)}</b>`;
  hovTip.hidden = false;
  const r = el.getBoundingClientRect(), w = hovTip.offsetWidth, h = hovTip.offsetHeight;
  let y = r.top - h - 8;
  if (y < 4) y = r.bottom + 8;
  hovTip.style.left = Math.round(Math.max(4, Math.min(innerWidth - w - 4, r.left + r.width / 2 - w / 2))) + "px";
  hovTip.style.top = Math.round(y) + "px";
});
addEventListener("pointerdown", () => { hovTip.hidden = true; }, { capture: true });
addEventListener("blur", () => { hovTip.hidden = true; });
document.addEventListener("click", (e) => {
  const r = e.target.closest(".relic:not(.lg)");
  if (!r) return;
  const R0 = RELICS[r.dataset.rid];
  showTip(R0.name, R0.desc);
});
$("potions").addEventListener("click", (e) => {
  const b = e.target.closest(".potion[data-pi]");
  if (!b || !R) return;
  const i = +b.dataset.pi, P = POTIONS[R.potions[i]];
  if (!P) return;
  const usable = scene === "battle" && B && B.live && !demo;
  if (usable && potSel === i) return usePotion(i);
  potSel = usable ? i : -1;
  renderPotions();
  showTip(P.name, usable ? `${P.desc} · ${tr("한 번 더 누르면 사용", "Tap again to use")}` : `${P.desc} · ${tr("전투 중에 사용", "Use it in battle")}`);
});

// ---------- title + flow ----------

function audioOn() {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch {} }
  AC?.resume?.();
}
function startRun(heroId = "blade", asc = 0, daily = null, demon = false) {
  audioOn();
  goldShown = null; goldHold = 0;
  demo = false;
  document.body.classList.remove("title");
  waits = [];
  hero.act = null;
  hero.x = hero.tx = HOME;
  newRun(heroId, asc, daily, demon);
  document.body.classList.toggle("demon", !!R.demon);
  seeRelic(HEROES[heroId].trait);
  // a day's challenge counts once a day towards the week's goal
  if (daily) { const WK = questWeek(); if (WK.dd !== daily.date) { WK.dd = daily.date; questStep("daily"); } }
  setDress(heroId);
  if (artHero !== heroId) bakeAllArt();
  renderTop();
  $("top").hidden = false;
  $("hud").hidden = true;
  showPath();
}

// ---------- choosing a hero ----------

const PORTRAIT = {};
function bakePortrait(id) {
  const w = 44, h = 50, f = createFrame(w, h), prev = dressed;
  setDress(id);
  const r = posed(READY), col = skinned(r);
  for (let i = 0; i < r.n; i++) { const x = 22 + r.xs[i], y = 47 + r.ys[i]; if (x >= 0 && y >= 0 && x < w && y < h) f.color[y * w + x] = col[i]; }
  dress(f); setDress(prev || id);
  const out = new Uint8ClampedArray(w * h * 4);
  composite(f, out, null);
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  const im = new ImageData(w, h); im.data.set(out);
  c.getContext("2d").putImageData(im, 0, 0);
  PORTRAIT[id] = c.toDataURL();
}
// the close-up for the panels: head and shoulders with a face, in the clothes they wear now (faces.js)
const BUST = {};
function bakeBust(id) {
  const L = lookFor(id), K = COSTUME[id], m = (k) => (L.sub && L.sub.get(MAT[k])) || MAT[k];
  const ink = hex(K.ink) >>> 0, eye = hex(L.os.eye || K.eye) >>> 0, white = hex("#ffffff") >>> 0, blush = hex("#f29a86") >>> 0;
  const P = id === "mage" ? { skin: m("pale"), cloth: m("robe"), cloth2: m("hood"), trim: m("gold"), ink, eye, glow: eye, white: eye }
    : id === "monk" ? { skin: m("skin"), hair: m("black"), cloth: m("gi"), band: m("red"), ink, eye: hex("#4a2a1a") >>> 0, white, blush }
      : { skin: m("skin"), hair: m("hair"), cloth: m("tunic"), trim: m("gold"), metal: m("plate"), band: m("red"), ink, eye: hex("#3a6ab0") >>> 0, white, blush };
  const b = paintBust(id, P), f = createFrame(BUST_W, BUST_H);
  f.color.set(b.color); f.light.set(b.light);
  const out = new Uint8ClampedArray(BUST_W * BUST_H * 4);
  composite(f, out, null);
  const c = document.createElement("canvas");
  c.width = BUST_W; c.height = BUST_H;
  const im = new ImageData(BUST_W, BUST_H); im.data.set(out);
  c.getContext("2d").putImageData(im, 0, 0);
  BUST[id] = c.toDataURL();
}
// the heroes' painted faces (tools/art.py), in the page itself: the battle HUD shows them
const HEROART = (window.__ART0 && window.__ART0.heroes) || {};
const heroBust = (id) => (HEROART[id]?.s ? `<img class="paint" src="${HEROART[id].s}" alt="">` : BUST[id] ? `<img src="${BUST[id]}" alt="">` : heroPic(id));
// the hero whole, standing on the pause card in what they wear now: the knight with his blade raised
const CARD_POSE = { blade: { weapon: "sword", fx: 10, fy: -20, sa: -1.2 }, archer: { weapon: "bow", fx: 13, fy: -22, sa: -0.3 }, berserker: { weapon: "greatsword", fx: 10, fy: -17, sa: -0.45 } };
function heroCard(id) {
  try {
    const L = lookFor(id), f = bakeBody(posed({ ...READY, ...CARD_POSE[id], build: HERO_BUILD[id] }), id, L);
    bladeLight(f, false, L, 0.3);
    const u = frameURL(f, 2);
    return `<img src="${u.src}" width="${u.w}" height="${u.h}" alt="">`;
  } catch (err) {
    console.warn("card", id, err);
    return heroPic(id);
  }
}
let selHero = "blade", selAsc = 0, selTower = "tower";
try { const sv = JSON.parse(localStorage.getItem("rs-pick")) || {}; if (HEROES[sv.h]) selHero = sv.h; selAsc = sv.a || 0; if (sv.t === "demon") selTower = "demon"; } catch {}
// the Demon Tower opens to a climber who has stood on top of the tower once
// the demon tower opens once the tower itself has been conquered (a fiftieth floor, never the daily's tenth)
const demonOpen = () => !!META.dopen || (META.st.climbs || []).some((r) => r.won && r.floor >= 50);
function showHeroSel() {
  flushWipe();
  audioOn();
  if (!HEROES[selHero]) selHero = "blade";
  if (selTower === "demon" && !demonOpen()) selTower = "tower";
  const render = () => {
    const dm = selTower === "demon", open = demonOpen(), W8 = dm ? META.st.dwins || {} : META.st.wins;
    $("herosel").classList.toggle("demon", dm);
    $("heroseltitle").textContent = dm ? tr("악마탑", "The Demon Tower") : tr("영웅 선택", "Choose a hero");
    $("heroselsub").textContent = dm
      ? tr("탑을 정복한 자에게만 열리는 50층의 악마탑. 적이 훨씬 강하고 빠르지만, 여기서만 얻는 악마의 기술과 유물이 기다려요", "Fifty floors that open only to those who conquered the tower. Its demons are far stronger and faster, but its own skills and relics wait inside")
      : tr("5막 50층의 탑. 10층마다 보스가 기다려요. 정상에 오르면 악마탑이 열려요", "5 acts, 50 floors, a boss every 10 floors. Reach the top and the Demon Tower opens");
    $("towertabs").innerHTML = `<button data-t="tower" class="tt-tower${dm ? "" : " on"}" aria-pressed="${!dm}"><img src="${UI.badges.tower}" alt=""><span>${tr("탑", "Tower")}<small>${best.floor ? tr(`최고 ${best.floor}층`, `Best F${best.floor}`) : tr("50층", "50 floors")}</small></span></button>`
      + `<button data-t="demon" class="tt-demon${dm ? " on" : ""}${open ? "" : " lk"}" aria-pressed="${dm}"${open ? "" : ' aria-disabled="true"'}><img src="${UI.badges.demon}" alt=""><span>${tr("악마탑", "Demon Tower")}<small>${open ? (best.dfloor ? tr(`최고 ${best.dfloor}층`, `Best F${best.dfloor}`) : tr("50층 · 어려움", "50 floors · Hard")) : tr("탑 정복 시 열림", "Conquer the tower")}</small></span></button>`;
    $("heroes").innerHTML = Object.entries(HEROES).map(([id, h]) => {
      const wins = W8[id] || 0;
      return `<button class="herocard${id === selHero ? " sel" : ""}" data-h="${id}" aria-pressed="${id === selHero}"><span class="pic">${PORTRAIT[id] ? `<img src="${PORTRAIT[id]}" alt="">` : ""}</span><b>${esc(h.name)}</b>${wins ? `<i class="hwin" title="${tr("정복", "Conquests")}">${wins}</i>` : ""}</button>`;
    }).join("");
    const h = HEROES[selHero], wins = W8[selHero] || 0, T = RELICS[h.trait];
    $("herodetail").innerHTML = `<div class="hdpic">${heroCard(selHero)}</div><div class="hdtxt"><b class="hdn">${esc(h.name)}<small>${tr("체력", "HP")} ${h.max}${wins ? tr(` · 정복 ${wins}회`, ` · Conquered ×${wins}`) : ""}</small></b><span class="hd">${esc(h.desc)}</span>`
      + `<span class="ht">${ICONS[h.trait] ? `<img src="${ICONS[h.trait]}" alt=""${T.icon ? "" : ' class="px"'}>` : ""}<span><em>${tr(`고유 능력 「${esc(T.name)}」`, `Gift · ${esc(T.name)}`)}</em>${esc(T.desc)}</span></span>`
      + `<span class="hu"><img src="${UI.badges.fire}" alt=""><span><em>${tr(`필살기 「${esc(h.ult.name)}」`, `Ult · ${esc(h.ult.name)}`)}</em>${esc(h.ult.desc)}</span></span></div>`;
    const maxA = dm ? 0 : META.asc[selHero] || 0;
    selAsc = Math.max(0, Math.min(selAsc, META.asc[selHero] || 0));
    $("ascbox").hidden = !maxA;
    $("ascn").textContent = selAsc ? `${tr("승천", "Ascension")} ${selAsc}` : tr("보통", "Normal");
    $("ascdesc").textContent = selAsc ? ASC.slice(1, selAsc + 1).reverse().slice(0, 1)[0] + (selAsc > 1 ? tr(` 외 ${selAsc - 1}개`, ` +${selAsc - 1} more`) : "") + ` · ${tr("영혼", "Souls")} +${selAsc * 20}%` : tr(`탑을 정복하면 다음 단계가 열려요 (최대 ${maxA})`, `Conquer the tower to open the next level (max ${maxA})`);
    $("ascdn").disabled = selAsc <= 0;
    $("ascup").disabled = selAsc >= maxA;
    $("herogo").textContent = dm ? tr("악마탑 입장", "Enter") : tr("출발", "Go");
  };
  $("heroes").onclick = (e) => {
    const b = e.target.closest(".herocard");
    if (!b || b.dataset.h === selHero) return;
    selHero = b.dataset.h;
    selAsc = META.asc[selHero] || 0;
    snd("take", 660, 0.1, "triangle", 0.04, 1.4);
    render();
  };
  $("towertabs").onclick = (e) => {
    const b = e.target.closest("button");
    if (!b || b.dataset.t === selTower) return;
    if (b.dataset.t === "demon" && !demonOpen()) { showTip(tr("잠긴 악마탑", "The Demon Tower is sealed"), tr("일반 탑 50층의 보스를 쓰러뜨리면 열려요", "Defeat the boss on floor 50 of the tower to open it")); snd("no", 150, 0.12, "square", 0.04); return; }
    selTower = b.dataset.t;
    snd(selTower === "demon" ? "hit" : "take", selTower === "demon" ? 180 : 660, 0.14, selTower === "demon" ? "sawtooth" : "triangle", 0.05, selTower === "demon" ? 0.6 : 1.4);
    render();
  };
  $("ascdn").onclick = () => { selAsc--; render(); };
  $("ascup").onclick = () => { selAsc++; render(); };
  $("herogo").onclick = () => {
    try { localStorage.setItem("rs-pick", JSON.stringify({ h: selHero, a: selAsc, t: selTower })); } catch {}
    startRun(selHero, selTower === "demon" ? 0 : selAsc, null, selTower === "demon");
  };
  render();
  showScreen("herosel");
}
$("heroback").addEventListener("click", () => { if (demo) showScreen("title"); else { showScreen("title"); toTitle(); } });
// the lesson again, on its own: one skeleton, nothing kept, and back to the title after
function startPractice() {
  audioOn();
  goldShown = null; goldHold = 0;
  demo = false;
  document.body.classList.remove("title");
  waits = [];
  hero.act = null;
  hero.x = hero.tx = HOME;
  const runs = META.st.runs;
  newRun("blade");
  META.st.runs = runs;
  saveMeta();
  R.practice = true;
  R.floor = 1;
  setDress("blade");
  if (artHero !== "blade") bakeAllArt();
  renderTop();
  $("top").hidden = false;
  $("hud").hidden = true;
  startBattle("fight", ["skel"], true);
}
$("learnbtn").addEventListener("click", startPractice);
function toTitle() {
  flushWipe();
  // back to the title: a fresh demo behind it
  document.body.classList.add("title");
  document.body.classList.remove("demon");
  $("top").hidden = true;
  $("hud").hidden = true;
  $("heroui").hidden = true;
  fire = null;
  fxs = [];
  waits = [];
  hero.dead = false; hero.act = null; hero.x = hero.tx = HOME;
  $("eui").innerHTML = "";
  $("fever").hidden = true;
  $("stage").classList.remove("fever");
  paused = false;
  lvDone = null;
  setDress("blade");
  demo = true;
  startDemo();
  syncTitle();
  showScreen("title");
}
function syncTitle() {
  syncSouls();
  const plan = dailyPlan(), rec = META.daily[plan.date];
  $("dailyinfo").textContent = rec ? tr(`오늘 기록 ${rec.floor}층${rec.won ? " · 정복" : ""}`, `Today: F${rec.floor}${rec.won ? " · Conquered" : ""}`) : tr("영혼 2배", "2× souls");
  const n = Object.keys(ACH).filter((k) => META.ach[k]).length;
  $("achn").textContent = `${n}/${Object.keys(ACH).length}`;
  dexBadge();
  if (best.floor) $("best").textContent = tr(`최고 기록 ${best.floor}층${best.wins ? ` · 정복 ${best.wins}회` : ""}${best.dfloor ? ` · 악마탑 ${best.dfloor}층` : ""}`, `Best: floor ${best.floor}${best.wins ? ` · Conquered ×${best.wins}` : ""}${best.dfloor ? ` · Demon Tower F${best.dfloor}` : ""}`);
  syncGifts();
  offerGifts();
}
function showDaily() {
  audioOn();
  const plan = dailyPlan(), h = HEROES[plan.hero], rec = META.daily[plan.date];
  $("dailyhero").innerHTML = `${PORTRAIT[plan.hero] ? `<img src="${PORTRAIT[plan.hero]}" alt="">` : ""}<div><b>${esc(h.name)}</b><span>${esc(h.desc)}</span></div>`;
  $("dailymods").innerHTML = plan.mods.map((k) => `<div class="dmod"><b>${esc(DMODS[k].name)}</b><span>${esc(DMODS[k].desc)}</span></div>`).join("");
  $("dailyrec").textContent = rec ? tr(`오늘 기록: ${rec.floor}층${rec.won ? " · 정복" : ""} (영혼 2배는 하루 한 번)`, `Today: floor ${rec.floor}${rec.won ? " · Conquered" : ""} (2× souls once a day)`) : tr("오늘 첫 도전은 영혼 2배!", "Your first try today earns 2× souls!");
  $("dailygo").onclick = () => startRun(plan.hero, 0, plan);
  showScreen("dailymodal");
}

// ---------- a reason to come back: a gift for each day's visit, a week round, and three small goals a day ----------
// LOGIN: the week's gifts, one a visit, in turn (a day missed takes nothing back: the next visit gets the next gift).
// QUESTS: the goals a day may deal: n, the count; coins, the pay; max, the best in one go rather than a running total.
// Three a day, the same for everyone that day: one plain, one of skill, one of either
const LOGIN = [{ coins: 30 }, { souls: 8 }, { coins: 50 }, { souls: 12 }, { coins: 80 }, { souls: 20 }, { coins: 300, souls: 35 }];
const QUESTS = {
  kill: { n: 15, coins: 30, name: tr("몬스터 사냥", "Monster Hunt"), desc: (n) => tr(`몬스터 ${n}마리 처치`, `Defeat ${n} monsters`) },
  gold: { n: 150, coins: 30, name: tr("황금 주머니", "Gold Pouch"), desc: (n) => tr(`전투에서 골드 ${n} 모으기`, `Collect ${n} gold in battles`) },
  floor: { n: 5, coins: 40, max: true, name: tr("높이 더 높이", "Higher and Higher"), desc: (n) => tr(`한 판에 ${n}층 도달`, `Reach floor ${n} in one run`) },
  fever: { n: 2, coins: 30, name: tr("불타는 투지", "Burning Spirit"), desc: (n) => tr(`피버 타임 ${n}번`, `Enter Fever Time ${n} times`) },
  pdodge: { n: 5, coins: 35, name: tr("그림자 걸음", "Shadow Step"), desc: (n) => tr(`저스트 회피 ${n}번`, `${n} just dodges`) },
  parry: { n: 3, coins: 35, name: tr("철벽", "Iron Wall"), desc: (n) => tr(`패링 ${n}번`, `${n} parries`) },
  open: { n: 4, coins: 30, name: tr("빈틈 노리기", "Find the Gap"), desc: (n) => tr(`적의 「빈틈!」을 ${n}번 공격`, `Hit ${n} Openings`) },
  calm: { n: 3, coins: 40, name: tr("평정심", "Composure"), desc: (n) => tr(`혼란 없이 전투 ${n}번 승리`, `Win ${n} battles without getting dazed`) },
  combo: { n: 8, coins: 35, max: true, name: tr("연격의 달인", "Chain Master"), desc: (n) => tr(`연격 ${n} 달성`, `Reach an ${n}-chain`) },
  ult: { n: 3, coins: 30, name: tr("필살의 일격", "Finishing Blow"), desc: (n) => tr(`필살기 ${n}번 쓰기`, `Use your ultimate ${n} times`) },
  elite: { n: 1, coins: 40, name: tr("강적 사냥", "Elite Hunt"), desc: () => tr("강적이나 보스 처치", "Defeat an elite or a boss") },
  peril: { n: 2, coins: 40, name: tr("간파", "Read It"), desc: (n) => tr(`위험 공격을 끊거나 저스트 회피 ${n}번`, `Interrupt or just-dodge ${n} perilous attacks`) },
};
const QUEST_POOLS = [["kill", "gold", "floor", "fever"], ["pdodge", "parry", "open", "calm", "combo"], ["ult", "elite", "peril", "open", "fever", "kill"]];
const QUEST_ALL = { coins: 60, souls: 10 };
// WQUESTS: the week's four, bigger goals that run Monday to Sunday. src: the step that feeds one (the same steps as the
// day's goals, plus climb, boss, chest, gradeS and daily); a goal fed with a best (max) keeps the best in one go
const WQUESTS = {
  wkill: { src: "kill", n: 120, coins: 100, name: tr("학살자", "Slayer"), desc: (n) => tr(`몬스터 ${n}마리 처치`, `Defeat ${n} monsters`) },
  wfever: { src: "fever", n: 12, coins: 100, name: tr("끓어오르는 피", "Boiling Blood"), desc: (n) => tr(`피버 타임 ${n}번`, `Enter Fever Time ${n} times`) },
  wclimb: { src: "climb", n: 40, coins: 100, name: tr("끝없는 계단", "Endless Stairs"), desc: (n) => tr(`탑을 모두 ${n}층 오르기`, `Climb ${n} floors in all`) },
  welite: { src: "elite", n: 6, coins: 120, name: tr("강자 사냥꾼", "Giant Hunter"), desc: (n) => tr(`강적이나 보스 ${n}번 처치`, `Defeat ${n} elites or bosses`) },
  wboss: { src: "boss", n: 2, coins: 150, name: tr("탑의 주인 사냥", "Master Hunt"), desc: (n) => tr(`보스 ${n}번 처치`, `Defeat ${n} bosses`) },
  wchest: { src: "chest", n: 5, coins: 110, name: tr("보물 사냥꾼", "Treasure Hunter"), desc: (n) => tr(`보물 상자 ${n}개 열기`, `Open ${n} treasure chests`) },
  wpd: { src: "pdodge", n: 30, coins: 120, name: tr("바람의 춤", "Wind Dance"), desc: (n) => tr(`저스트 회피 ${n}번`, `${n} just dodges`) },
  wparry: { src: "parry", n: 20, coins: 120, name: tr("강철 성벽", "Steel Rampart"), desc: (n) => tr(`패링 ${n}번`, `${n} parries`) },
  wgrade: { src: "gradeS", n: 5, coins: 130, name: tr("완벽주의자", "Perfectionist"), desc: (n) => tr(`전투 평가 S ${n}번`, `Earn an S grade ${n} times`) },
  wfloor: { src: "floor", n: 20, coins: 150, name: tr("정상을 향해", "Toward the Summit"), desc: (n) => tr(`한 판에 ${n}층 도달`, `Reach floor ${n} in one run`) },
  wdaily: { src: "daily", n: 3, coins: 120, name: tr("매일의 도전자", "Daily Challenger"), desc: (n) => tr(`일일 도전 ${n}일 참여`, `Play the daily challenge on ${n} days`) },
};
const WQUEST_POOLS = [["wkill", "wfever", "wclimb"], ["welite", "wboss", "wchest"], ["wpd", "wparry", "wgrade"], ["wfloor", "wdaily"]];
const WEEK_CHEST = { coins: 200, souls: 20 };
const ymd = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
// the same deal for everyone on a day (or in a week): a hash of the date drives the picks
function seeded(key) {
  let h = 2166136261;
  for (const ch of key) h = Math.imul(h ^ ch.charCodeAt(0), 16777619);
  return () => ((h = Math.imul(h ^ (h >>> 15), 2246822507) ^ Math.imul(h ^ (h >>> 13), 3266489909)) >>> 0) / 4294967296;
}
// a week starts on Monday, at midnight where the player is
function weekStart() {
  const d = new Date();
  const m = new Date(d.getFullYear(), d.getMonth(), d.getDate());
  m.setDate(m.getDate() - ((m.getDay() + 6) % 7));
  return m;
}
function weekLeft() {
  const end = weekStart();
  end.setDate(end.getDate() + 7);
  const hrs = Math.max(1, Math.ceil((end - Date.now()) / 36e5)), d = Math.floor(hrs / 24), h = hrs % 24;
  return d ? (h ? tr(`${d}일 ${h}시간 남음`, `${d}d ${h}h left`) : tr(`${d}일 남음`, `${d}d left`)) : tr(`${h}시간 남음`, `${h}h left`);
}
function questWeek() {
  const w = ymd(weekStart());
  if (!META.wq || META.wq.week !== w) {
    const r = seeded(w + "/w");
    META.wq = { week: w, list: WQUEST_POOLS.map((pool) => ({ id: pool[Math.floor(r() * pool.length)], p: 0 })), all: 0 };
    saveMeta();
  }
  return META.wq;
}
function questDay() {
  const d = today();
  if (!META.quests || META.quests.date !== d) {
    const r = seeded(d + "/q");
    const ids = [];
    for (const pool of QUEST_POOLS) { const left = pool.filter((x) => !ids.includes(x)); ids.push(left[Math.floor(r() * left.length)]); }
    META.quests = { date: d, list: ids.map((id) => ({ id, p: 0 })), all: 0 };
    saveMeta();
  }
  return META.quests;
}
// a step towards today's goals; one reached says so (after the fight, with the achievements)
function questProg(id, n = 1, max = false) {
  if (!R || !R.hero || R.practice || demo || (B && B.kind === "demo" && scene === "battle")) return;
  questStep(id, n, max);
}
function questStep(id, n = 1, max = false) {
  const Q = questDay(), WK = questWeek();
  let hit = false;
  for (const q of Q.list) {
    if (q.id !== id || q.done) continue;
    const D = QUESTS[id], was = q.p;
    q.p = Math.min(D.n, max ? Math.max(q.p, n) : q.p + n);
    if (q.p === was) continue;
    hit = true;
    if (q.p >= D.n) { q.done = 1; achQ.push({ quest: id }); }
  }
  for (const q of WK.list) {
    const D = WQUESTS[q.id];
    if (!D || D.src !== id || q.done) continue;
    const was = q.p;
    q.p = Math.min(D.n, max ? Math.max(q.p, n) : q.p + n);
    if (q.p === was) continue;
    hit = true;
    if (q.p >= D.n) { q.done = 1; achQ.push({ wquest: q.id }); }
  }
  if (!hit) return;
  saveMeta();
  if (achQ.length && !achShowing && !inFight()) showAchToast();
}
function loginNow() {
  const L = META.login || (META.login = { n: 0, last: "", streak: 0 });
  const can = L.last !== today();
  // n: the gifts already taken this week, as it shows (a finished week starts over on the next visit)
  return { L, can, n: can && L.n >= LOGIN.length ? 0 : L.n || 0 };
}
// what waits to be claimed: today's (the visit's gift and the day's goals) and this week's
function dayDue() {
  const Q = questDay();
  return (loginNow().can ? 1 : 0) + Q.list.filter((q) => q.done && !q.got).length + (!Q.all && Q.list.every((q) => q.got) ? 1 : 0);
}
function weekDue() {
  const WK = questWeek();
  return WK.list.filter((q) => q.done && !q.got).length + (!WK.all && WK.list.every((q) => q.got) ? 1 : 0);
}
const giftsDue = () => dayDue() + weekDue();
function syncGifts() {
  const n = giftsDue(), b = $("giftn");
  b.textContent = String(n);
  b.hidden = !n;
  $("giftbtn").classList.toggle("due", n > 0);
}
const giftLine = (g) => (g.coins ? `<span class="gc"><i class="cn"></i>${g.coins}</span>` : "") + (g.souls ? `<span class="gs"><i class="sl"></i>${g.souls}</span>` : "");
function renderGifts() {
  const { L, can, n } = loginNow();
  $("streak").textContent = L.streak > 1 ? tr(`연속 출석 ${L.streak}일`, `${L.streak}-day streak`) : "";
  $("week").innerHTML = LOGIN.map((g, i) => {
    const got = i < n, now = can && i === n, next = !can && i === n;
    const tag = got ? tr("받음", "Got") : now ? tr("오늘", "Today") : next ? tr("내일", "Tomorrow") : "";
    return `<div class="day${got ? " got" : ""}${now ? " now" : ""}${next ? " next" : ""}${i === LOGIN.length - 1 ? " d7" : ""}"><small>${tr(`${i + 1}일째`, `Day ${i + 1}`)}</small><i class="gi ${i === LOGIN.length - 1 ? "chest" : g.coins ? "coin" : "soul"}"></i><span class="amt">${giftLine(g)}</span>${tag ? `<u>${tag}</u>` : ""}</div>`;
  }).join("");
  $("loginbtn").hidden = !can;
  $("loginbtn").innerHTML = can ? `${tr("오늘의 선물 받기", "Claim today's gift")} ${giftLine(LOGIN[n])}` : "";
  $("loginnote").innerHTML = can ? "" : n >= LOGIN.length ? tr("일주일 출석 완료! 내일부터 새 한 주가 시작돼요", "A full week! A new one starts tomorrow") : `${tr("내일 또 오면", "Come back tomorrow for")} ${giftLine(LOGIN[n])}`;
  const Q = questDay(), WK = questWeek();
  $("quests").innerHTML = Q.list.map((q, i) => questRow(QUESTS[q.id], q, i)).join("");
  const got = Q.list.filter((q) => q.got).length;
  $("qall").innerHTML = `<div class="qt"><b>${tr("모두 완료 보너스", "All-clear bonus")}</b><span>${tr("미션 3개 보상을 다 받으면", "Claim all three missions")} · ${got}/3</span></div>${Q.all ? `<u class="stamp">${tr("받음", "Claimed")}</u>` : got >= 3 ? `<button class="qget" data-q="all">${tr("받기", "Claim")}<span>${giftLine(QUEST_ALL)}</span></button>` : `<span class="qpay">${giftLine(QUEST_ALL)}</span>`}`;
  $("qall").classList.toggle("ready", !Q.all && got >= 3);
  // the week: four goals, and a chest for clearing them all
  $("wtitle").textContent = tr("이번 주 미션", "This Week's Missions");
  $("wleft").textContent = weekLeft();
  $("wquests").innerHTML = WK.list.map((q, i) => questRow(WQUESTS[q.id], q, "w" + i)).join("");
  const wgot = WK.list.filter((q) => q.got).length, wn = WK.list.length;
  $("wall").innerHTML = `<i class="wchest"></i><div class="qt"><b>${tr("주간 보물 상자", "Weekly Chest")}</b><span>${tr(`주간 미션 ${wn}개 보상을 다 받으면`, `Claim all ${wn} weekly missions`)} · ${wgot}/${wn}</span></div>${WK.all ? `<u class="stamp">${tr("받음", "Claimed")}</u>` : wgot >= wn ? `<button class="qget" data-q="wall">${tr("열기", "Open")}<span>${giftLine(WEEK_CHEST)}</span></button>` : `<span class="qpay">${giftLine(WEEK_CHEST)}</span>`}`;
  $("wall").classList.toggle("ready", !WK.all && wgot >= wn);
  // two tabs, each with a count of what waits in it
  const due = { day: dayDue(), week: weekDue() };
  $("gifttabs").innerHTML = [["day", tr("오늘", "Today")], ["week", tr("이번 주", "This Week")]].map(([k, n]) => `<button data-t="${k}" class="gt-${k}${k === giftTab ? " on" : ""}"><i class="ti"></i>${n}${due[k] ? `<b class="tb">${due[k]}</b>` : ""}</button>`).join("");
  for (const el of document.querySelectorAll("#giftmodal .gday")) el.hidden = giftTab !== "day";
  $("gweek").hidden = giftTab !== "week";
  syncGifts();
}
// one goal's row: its name, what it asks, how far along, and its pay (or the button to claim it)
function questRow(D, q, key) {
  const p = Math.min(q.p, D.n);
  const right = q.got ? `<u class="stamp">${tr("받음", "Claimed")}</u>` : q.done ? `<button class="qget" data-q="${key}">${tr("받기", "Claim")}<span>${giftLine({ coins: D.coins })}</span></button>` : `<span class="qpay">${giftLine({ coins: D.coins })}</span>`;
  return `<div class="quest${q.done ? " done" : ""}${q.got ? " got" : ""}"><div class="qt"><b>${esc(D.name)}</b><span>${esc(D.desc(D.n))}</span><span class="pline"><span class="pbar sm"><i style="--p:${(p / D.n).toFixed(3)}"></i></span><em>${p}/${D.n}</em></span></div>${right}</div>`;
}
let giftTab = "day";
function showGifts() {
  audioOn();
  // opens on today's, unless only the week has something waiting
  giftTab = !dayDue() && weekDue() ? "week" : "day";
  renderGifts();
  $("giftmodal").hidden = false;
}
// paid: the coins and souls go in, the counts on the title catch up, and what was claimed pops
function payGift(g, pop) {
  if (g.coins) gainCoins(g.coins);
  if (g.souls) META.souls += g.souls;
  saveMeta();
  snd("ach", 660, 0.15, "triangle", 0.06, 1.5);
  setTimeout(() => snd("ach2", 990, 0.25, "triangle", 0.06, 1.3), 120);
  setTimeout(() => snd("coin", 1320, 0.12, "square", 0.04, 1.2), 240);
  renderGifts();
  syncSouls();
  const el = pop && pop();
  if (el) { el.classList.remove("pop"); void el.offsetWidth; el.classList.add("pop"); }
}
function claimLogin() {
  const { L, can, n } = loginNow();
  if (!can) return;
  const y = new Date();
  y.setDate(y.getDate() - 1);
  L.streak = L.last === ymd(y) ? (L.streak || 0) + 1 : 1;
  L.last = today();
  L.n = n + 1;
  L.total = (L.total || 0) + 1;
  payGift(LOGIN[n], () => $("week").children[n]);
}
function claimQuest(k) {
  const Q = questDay(), WK = questWeek();
  if (k === "wall") {
    if (WK.all || !WK.list.every((q) => q.got)) return;
    WK.all = 1;
    return payGift(WEEK_CHEST, () => $("wall"));
  }
  if (k[0] === "w") {
    const i = +k.slice(1), q = WK.list[i];
    if (!q || !q.done || q.got) return;
    q.got = 1;
    return payGift({ coins: WQUESTS[q.id].coins }, () => $("wquests").children[i]);
  }
  if (k === "all") {
    if (Q.all || !Q.list.every((q) => q.got)) return;
    Q.all = 1;
    return payGift(QUEST_ALL, () => $("qall"));
  }
  const q = Q.list[+k];
  if (!q || !q.done || q.got) return;
  q.got = 1;
  payGift({ coins: QUESTS[q.id].coins }, () => $("quests").children[+k]);
}
$("giftbtn").addEventListener("click", showGifts);
$("giftclose").addEventListener("click", () => { $("giftmodal").hidden = true; syncGifts(); });
$("loginbtn").addEventListener("click", claimLogin);
$("giftmodal").addEventListener("click", (e) => {
  const t = e.target.closest("#gifttabs button");
  if (t) {
    if (t.dataset.t === giftTab) return;
    giftTab = t.dataset.t;
    snd("tick", 660, 0.05, "square", 0.03, 1);
    renderGifts();
    return;
  }
  const b = e.target.closest(".qget");
  if (b) claimQuest(b.dataset.q);
});
addEventListener("keydown", (e) => { if (e.key === "Escape" && !$("giftmodal").hidden) { $("giftmodal").hidden = true; syncGifts(); } });
// a returning player, on a new day, is met with the day's gift (once a day; a first-timer goes straight to the climb)
function offerGifts() {
  if (!demo || scene === "battle" && B && B.kind !== "demo") return;
  const { can } = loginNow();
  if (!can || !META.st.runs || META.giftSeen === today()) return;
  META.giftSeen = today();
  saveMeta();
  setTimeout(() => { if (demo && !$("title").hidden && $("giftmodal").hidden) showGifts(); }, 700);
}
// a medal for each goal: its ribbon says the shelf, its metal what it pays
const MEDAL_RIB = { power: 0, skill: 1, climb: 2, lore: 3 };
const medalOf = (a) => `--mx:${MEDAL_RIB[a.cat] ?? 0};--my:${a.coins >= 100 ? 0 : a.coins >= 50 ? 1 : 2}`;
let achCat = "all";
function showAchList() {
  const all = Object.entries(ACH), isDone = ([id]) => !!META.ach[id];
  const done = all.filter(isDone), got = done.reduce((n, [, a]) => n + a.coins, 0), left = all.reduce((n, e) => n + (isDone(e) ? 0 : e[1].coins), 0);
  $("achcount").textContent = `${done.length} / ${all.length}`;
  $("achbar").style.setProperty("--p", (done.length / all.length).toFixed(3));
  $("achgot").textContent = got;
  $("achleft").textContent = left;
  $("achtabs").innerHTML = [["all", tr("전체", "All")], ...Object.entries(ACH_CATS)].map(([k, n]) => {
    const l = all.filter(([, a]) => k === "all" || a.cat === k);
    return `<button data-c="${k}" class="${k === achCat ? "on" : ""}">${n}<small>${l.filter(isDone).length}/${l.length}</small></button>`;
  }).join("");
  // what is still to do first, nearest to done at the top; what is done after
  const prog = ([, a]) => { if (!a.prog) return 0; const [c, n] = a.prog(); return Math.min(1, c / n); };
  const list = all.filter(([, a]) => achCat === "all" || a.cat === achCat).sort((p, q) => isDone(p) - isDone(q) || (isDone(p) ? 0 : prog(q) - prog(p)));
  $("achlist").innerHTML = list.map((e) => {
    const [id, a] = e, d = isDone(e), u = unlockText(id);
    let bar = "";
    if (!d && a.prog) { const [c, n] = a.prog(); bar = `<span class="pline"><span class="pbar sm"><i style="--p:${Math.min(1, c / n).toFixed(3)}"></i></span><em>${Math.min(c, n)}/${n}</em></span>`; }
    return `<div class="achrow${d ? " done" : ""}"><i class="medal" style="${medalOf(a)}"></i><div class="at"><b>${esc(a.name)}</b><span>${esc(a.desc)}</span>${bar}${u ? `<em class="un">${tr("해금", "Unlocks")}: ${esc(u)}</em>` : ""}</div><div class="rw"><span class="sl">+${a.souls}</span><span class="cc"><i class="cn"></i>+${a.coins}</span></div>${d ? `<u class="stamp">${tr("달성", "Done")}</u>` : ""}</div>`;
  }).join("");
  $("achmodal").hidden = false;
}
$("achtabs").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b || b.dataset.c === achCat) return;
  achCat = b.dataset.c;
  snd("tick", 660, 0.05, "square", 0.03, 1);
  showAchList();
  $("achlist").scrollTop = 0;
});
// ---------- the codex: what has been met is written in; the rest waits as ??? ----------
const DEX_CARDS = () => Object.keys(CARDS).filter((id) => id !== "wound").sort((a, b) => (CARDS[a].rar || 0) - (CARDS[b].rar || 0));
const foeMoves = (D) => [...D.moves, ...(D.rage || [])];
const tierOf = (D) => (D.boss ? "boss" : D.demon ? (D.elite ? "delite" : "dcommon") : D.elite ? "elite" : D.treasure ? "treasure" : "common");
const TIER = { common: [0, tr("일반", "Common")], treasure: [1, tr("보물", "Treasure")], elite: [2, tr("정예", "Elite")], dcommon: [0, tr("악마", "Demon")], delite: [2, tr("악마 정예", "Demon elite")], boss: [3, tr("보스", "Boss")] };
// what a move does, in a few words (numbers grow with the floor, so the codex speaks of kinds, not amounts)
function moveDesc(m) {
  const o = [];
  if (m.t === "atk") {
    o.push(m.n > 1 ? tr(`${m.n}연타`, `${m.n} hits`) : m.d >= 18 ? tr("필살의 일격", "Deadly blow") : m.d >= 11 ? tr("강타", "Heavy blow") : tr("공격", "Attack"));
    if (m.peril) o.push(tr("회피만!", "Dodge only!"));
    if (m.fast) o.push(tr("기습 (빨리 날아옴)", "Quick (comes fast)"));
    if (m.drain) o.push(tr("준 피해만큼 회복", "Heals by the damage"));
    if (m.poison) o.push(tr(`독 ${m.poison}`, `Poison ${m.poison}`));
    if (m.weak) o.push(tr(`약화 ${m.weak}`, `Weak ${m.weak}`));
    if (m.wound) o.push(tr(`상처 카드 ${m.wound}장`, `${m.wound} Wound card${m.wound > 1 ? "s" : ""}`));
  } else if (m.t === "def" || m.t === "thorn") {
    if (m.b || m.t === "def") o.push(tr("방어 자세", "Guard up"));
    if (m.str) o.push(tr(`힘 +${m.str}`, `Strength +${m.str}`));
    if (m.thorns) o.push(tr(`${m.dur}초 가시: 때리면 반격당함`, `Thorns ${m.dur}s: hitting it hurts`));
  } else if (m.t === "buff") o.push(tr(`힘 +${m.str}`, `Strength +${m.str}`));
  else if (m.t === "heal") o.push(m.all ? tr(`몬스터 모두 체력 ${Math.round(m.healP * 100)}% 회복`, `Heals every monster ${Math.round(m.healP * 100)}%`) : tr(`체력 ${Math.round(m.healP * 100)}% 회복`, `Heals ${Math.round(m.healP * 100)}%`));
  else if (m.t === "summon") o.push(tr(`${ENEMIES[m.summon].name} ${m.n || 1}마리 소환`, `Summons ${m.n > 1 ? m.n + " × " : ""}${ENEMIES[m.summon].name}`));
  else if (m.t === "ghost") o.push(tr(`${m.dur}초 실체 없음: 받는 피해 -70%`, `Faded ${m.dur}s: takes 70% less`));
  else if (m.t === "flee") o.push(tr("도망친다! 그 전에 잡아요", "Runs away! Catch it first"));
  else {
    if (m.weak) o.push(tr(`약화 ${m.weak}`, `Weak ${m.weak}`));
    if (m.vuln) o.push(tr(`취약 ${m.vuln}`, `Vulnerable ${m.vuln}`));
    if (m.seal) o.push(tr(`카드 ${m.seal}장 봉인`, `Seals ${m.seal} card${m.seal > 1 ? "s" : ""}`));
    if (m.sap) o.push(tr(`에너지 ${m.sap} 빼앗기`, `Steals ${m.sap} energy`));
    if (m.wound) o.push(tr(`상처 카드 ${m.wound}장`, `${m.wound} Wound card${m.wound > 1 ? "s" : ""}`));
    if (!o.length) o.push(tr("저주", "Curse"));
  }
  return o.join(" · ");
}
const moveIcon = (m) => m.t === "atk" ? [m.peril ? "atk peril" : "atk", ICON.atk] : m.thorns || m.t === "thorn" ? ["thorn", ICON.thorn] : m.t === "def" ? ["def", ICON.def] : m.t === "buff" ? ["buff", ICON.buff] : m.t === "heal" ? ["heal", ICON.heal] : m.t === "summon" ? ["summon", ICON.summon] : m.t === "ghost" ? ["ghost", ICON.ghost] : m.t === "flee" ? ["flee", ICON.buff] : m.seal ? ["curse", ICON.seal] : ["curse", ICON.curse];
let dexTab = "card", dexGrp = "all";
const DEX_TABS = [["card", tr("카드", "Cards")], ["skill", tr("스킬", "Skills")], ["relic", tr("유물", "Relics")], ["foe", tr("몬스터", "Foes")], ["boss", tr("보스", "Bosses")]];
// a boss's act: 0-4 in the tower, 10-14 in the demon tower
const BOSS_ACT = (id) => { const a = ACTS.findIndex((x) => x.boss === id); return a >= 0 ? a : 10 + DEMON_ACTS.findIndex((x) => x.boss === id); };
// relics stand on three shelves: the ones chests hold, the rare ones, and the one each hero carries from the start
const RELIC_SHELF = [["plain", tr("유물", "Relics")], ["rare", tr("희귀 유물", "Rare relics")], ["hero", tr("영웅의 유물", "Hero relics")], ["demon", tr("악마탑 유물", "Demon Tower relics")]];
const shelfOf = (id) => (RELICS[id].start ? "hero" : RELICS[id].demon ? "demon" : RELICS[id].rare ? "rare" : "plain");
const heroOfRelic = (id) => Object.keys(HEROES).find((h) => HEROES[h].trait === id);
function dexTally() {
  const d = META.dex, cards = DEX_CARDS(), sks = Object.keys(SKILLS), all = Object.keys(ENEMIES);
  const foes = all.filter((id) => !ENEMIES[id].boss), bosses = all.filter((id) => ENEMIES[id].boss).sort((a, b) => BOSS_ACT(a) - BOSS_ACT(b));
  const rels = RELIC_SHELF.flatMap(([g]) => Object.keys(RELICS).filter((id) => shelfOf(id) === g));
  const fn = (ids) => { const ms = ids.flatMap((id) => foeMoves(ENEMIES[id])); return [ids.filter((id) => d.f[id]).length + ms.filter((m) => d.m[m.key]).length, ids.length + ms.length]; };
  const t = { card: [cards.filter((id) => d.c[id]).length, cards.length], skill: [sks.filter((id) => d.s[id]).length, sks.length], relic: [rels.filter((id) => d.r[id]).length, rels.length], foe: fn(foes), boss: fn(bosses) };
  const got = Object.values(t).reduce((n, v) => n + v[0], 0), of = Object.values(t).reduce((n, v) => n + v[1], 0);
  return { d, cards, sks, rels, foes, bosses, t, got, of };
}
const pct = (a, b) => (b ? Math.floor((a / b) * 100) : 0);
// the book pays as it fills: a gift for every tenth of it written in (claimed in the codex, one at a time)
const DEX_PAY = [{ coins: 40 }, { coins: 60, souls: 5 }, { coins: 80 }, { coins: 100, souls: 8 }, { coins: 150, souls: 10 }, { coins: 150 }, { coins: 200, souls: 12 }, { coins: 200 }, { coins: 250, souls: 15 }, { coins: 500, souls: 30 }];
const dexPaid = () => Math.min(META.dexPaid || 0, DEX_PAY.length);
function dexDue(T = dexTally()) {
  const k = dexPaid();
  return k < DEX_PAY.length && pct(T.got, T.of) >= (k + 1) * 10;
}
function renderDexGoal(T) {
  const k = dexPaid(), el = $("dexgoal");
  $("dexbar").parentElement.style.setProperty("--g", k < DEX_PAY.length ? ((k + 1) / 10).toFixed(2) : "1");
  if (k >= DEX_PAY.length) { el.innerHTML = `<u class="stamp">${tr("도감 완성!", "Codex complete!")}</u>`; el.className = "dexgoal all"; return; }
  const at = (k + 1) * 10, due = dexDue(T);
  el.className = "dexgoal" + (due ? " due" : "");
  el.innerHTML = due
    ? `<small>${tr(`도감 ${at}% 달성!`, `Codex ${at}%!`)}</small><button class="qget" id="dexclaim">${tr("보상 받기", "Claim")}<span>${giftLine(DEX_PAY[k])}</span></button>`
    : `<small>${tr(`${at}% 달성 보상`, `Reward at ${at}%`)}</small><span class="qpay">${giftLine(DEX_PAY[k])}</span>`;
}
function claimDex() {
  const T = dexTally(), k = dexPaid();
  if (!dexDue(T)) return;
  META.dexPaid = k + 1;
  renderDexGoal(T);
  payGift(DEX_PAY[k], () => $("dexgoal").lastElementChild);
  dexBadge();
}
const relicImg = (id) => (ICONS[id] ? `<img${RELICS[id].icon ? "" : ' class="px"'} src="${ICONS[id]}" alt="">` : "<img alt=\"\">");
// an unseen relic: a shadow; one still locked tells (when tapped) which achievement brings it into the tower,
// and a hero's own tells whose it is
function relicTile(id, seen) {
  const r = RELICS[id], g = shelfOf(id);
  if (seen) return `<button class="dsk rl" data-dex="r:${id}"><i class="gem rl-${g}">${relicImg(id)}</i><b>${esc(r.name)}</b></button>`;
  const lock = !!r.lock && !isOpen(r), hint = lock || g === "hero" || g === "demon";
  return `<button class="dsk rl q${lock ? " lk" : ""}" data-dex="${hint ? "h:" + id : ""}"><i class="gem">${relicImg(id)}</i><b>${lock ? tr("잠김", "Locked") : "???"}</b></button>`;
}
// a ribbon over each shelf: its name, how much of it is found, and a bar
const dexBand = (cls, name, a, b, icon = "", sub = "") => `<div class="dexband ${cls}${icon ? " wi" : ""}${b ? "" : " nb"}">${icon}<b>${name}${sub ? `<em>${sub}</em>` : ""}</b>${b ? `<span class="pbar"><i style="--p:${(a / Math.max(1, b)).toFixed(3)}"></i></span><small>${a}/${b}</small>` : `<small>${tr(`${a}장`, `×${a}`)}</small>`}</div>`;
function moveRow(m, seen) {
  if (!seen) return `<li class="q"><i class="mi">?</i><b>???</b><span>${tr("아직 못 본 기술", "Not seen yet")}</span></li>`;
  const [c, svg] = moveIcon(m);
  return `<li class="${m.peril ? "pr" : ""}"><i class="mi ${c}">${svg}</i><b>${esc(moveName(m))}</b><span>${esc(moveDesc(m))}</span></li>`;
}
function showDex() {
  const T = dexTally(), { d } = T;
  $("dexpct").textContent = pct(T.got, T.of) + "%";
  $("dexbar").style.setProperty("--p", (T.got / Math.max(1, T.of)).toFixed(3));
  $("dexcount").textContent = tr(`${T.got} / ${T.of} 기록`, `${T.got} / ${T.of} recorded`);
  renderDexGoal(T);
  $("dexsub").hidden = dexTab !== "card";
  $("dextabs").innerHTML = DEX_TABS.map(([k, n]) => `<button data-c="${k}" class="dt-${k}${k === dexTab ? " on" : ""}"><i class="ti"></i>${n}<small>${pct(...T.t[k])}%</small></button>`).join("");
  let h = "";
  if (dexTab === "card") {
    $("dexnote").textContent = tr("카드를 얻거나 보상·상점에서 보면 기록돼요. 기록된 카드를 누르면 강화 모습도 볼 수 있어요. 붉은 명판의 카드는 악마탑에서만 나와요.", "Recorded when you own a card or see it offered. Tap a recorded card to see it upgraded. Cards with a red nameplate turn up only in the Demon Tower.");
    // attack, magic, defense and support each have a shelf (rarest last); the chips above show one kind alone
    const G = CGROUPS.map((g) => ({ ...g, ids: T.cards.filter((id) => cgOf(CARDS[id]) === g.k) })).filter((g) => g.ids.length);
    if (dexGrp !== "all" && !G.some((g) => g.k === dexGrp)) dexGrp = "all";
    const got = (ids) => ids.filter((id) => d.c[id]).length;
    $("dexsub").innerHTML = [{ k: "all", name: tr("전체", "All"), ids: T.cards }, ...G].map((g) => `<button data-g="${g.k}" class="cg-${g.k}${g.k === dexGrp ? " on" : ""}">${cgIcon(g.k)}<b>${g.name}</b><small>${got(g.ids)}/${g.ids.length}</small></button>`).join("");
    let i = 0;
    for (const g of G) {
      if (dexGrp !== "all" && g.k !== dexGrp) continue;
      h += dexBand("g-" + g.k, g.name, got(g.ids), g.ids.length, cgIcon(g.k), g.sub) + `<div class="dexcards">`;
      h += g.ids.map((id) => { const r = CARDS[id].rar || 0, n = i++; return d.c[id] ? cardHTML({ id, up: false, uid: -200 - n }, n, false).replace('<button class="card', `<button data-dex="c:${id}" class="card`) : `<button class="card dexq r${r}${CARDS[id].demon ? " dm" : ""}" data-dex="" aria-label="???"><b>?</b>${CARDS[id].demon ? `<small>${tr("악마탑", "Demon Tower")}</small>` : ""}</button>`; }).join("") + "</div>";
    }
  } else if (dexTab === "skill") {
    $("dexnote").textContent = tr("레벨업에서 고를 수 있게 나오면 기록돼요. 누르면 단계별 효과를 볼 수 있어요.", "Recorded when a level-up offers it. Tap one to see every level.");
    h += dexBand("sk", tr("레벨업 스킬", "Level-up skills"), T.t.skill[0], T.t.skill[1]) + `<div class="dexsk">`;
    h += T.sks.map((id) => { const im = ICONS["s:" + id] ? `<img src="${ICONS["s:" + id]}" alt="">` : "<img alt=\"\">"; return d.s[id] ? `<button class="dsk" data-dex="s:${id}"><i class="gem">${im}</i><b>${esc(SKILLS[id].name)}</b></button>` : `<button class="dsk q" data-dex=""><i class="gem">${im}</i><b>???</b></button>`; }).join("") + "</div>";
  } else if (dexTab === "relic") {
    $("dexnote").textContent = tr("보물 상자·상점·강적이 보여 주면 기록돼요. 잠긴 유물은 도전과제를 달성하면 탑에 나타나요.", "Recorded when a chest, a shop or an elite shows you one. Locked relics join the tower once you earn their achievement.");
    for (const [g, name] of RELIC_SHELF) {
      const ids = T.rels.filter((id) => shelfOf(id) === g);
      h += dexBand("rl-" + g, name, ids.filter((id) => d.r[id]).length, ids.length) + `<div class="dexsk">${ids.map((id) => relicTile(id, d.r[id])).join("")}</div>`;
    }
  } else if (dexTab === "foe") {
    $("dexnote").textContent = tr("만난 몬스터와 쓰는 걸 본 기술이 기록돼요. 몬스터를 누르면 기술을 볼 수 있어요.", "Monsters you meet and moves you see are recorded. Tap a monster to see its moves.");
    const BAND = { common: tr("일반 몬스터", "Monsters"), treasure: tr("보물 몬스터", "Treasure"), elite: tr("정예 몬스터", "Elites"), dcommon: tr("악마탑 몬스터", "Demon Tower monsters"), delite: tr("악마탑 정예", "Demon Tower elites") };
    for (const t of ["common", "treasure", "elite", "dcommon", "delite"]) {
      const ids = T.foes.filter((id) => tierOf(ENEMIES[id]) === t);
      if (!ids.length) continue;
      h += dexBand(t, BAND[t], ids.filter((id) => d.f[id]).length, ids.length) + `<div class="dexfoes">`;
      h += ids.map((id) => {
        const D = ENEMIES[id], seen = !!d.f[id], ms = foeMoves(D);
        return `<button class="dft ${t}${seen ? "" : " q"}" data-dex="${seen ? "f:" + id : ""}"><span class="pt"><img src="${foePic(id)}" alt=""></span><b>${seen ? esc(D.name) : "???"}</b><span class="pips">${ms.map((m) => `<i class="${d.m[m.key] ? "on" : ""}"></i>`).join("")}</span></button>`;
      }).join("") + "</div>";
    }
  } else {
    $("dexnote").textContent = tr("10층마다 기다리는 탑의 주인들. 체력이 절반 아래로 떨어지면 격노해 기술이 바뀌어요.", "The tower's masters, one every 10 floors. Below half health they rage and change their moves.");
    h += T.bosses.map((id) => {
      const D = ENEMIES[id], seen = !!d.f[id], ai = BOSS_ACT(id), ms = foeMoves(D), n = ms.filter((m) => d.m[m.key]).length;
      // the floor, then the place: on a phone the two sit on their own lines, never broken mid-name
      const at = (fl, place) => `<span class="bfl">${fl}</span><i> · </i><span>${esc(place)}</span>`;
      const where = ai >= 10 ? at(tr(`악마탑 ${(ai - 9) * 10}층`, `Demon F${(ai - 9) * 10}`), DEMON_ACTS[ai - 10].name) : ai >= 0 ? at(tr(`${(ai + 1) * 10}층`, `Floor ${(ai + 1) * 10}`), ACTS[ai].name) : "";
      return `<div class="dboss${seen ? "" : " q"}"><div class="bp"><img src="${foePic(id)}" alt=""><em>${where}</em></div><div class="bi"><div class="bh"><b>${seen ? esc(D.name) : "???"}</b><small>${tr("기술", "Moves")} ${n}/${ms.length}</small></div>${seen ? "" : `<p class="lock">${tr("아직 만나지 못한 보스예요", "Not met yet")}</p>`}<div class="phs"><div class="ph1"><h4>${tr("1페이즈", "Phase 1")}</h4><ul>${D.moves.map((m) => moveRow(m, d.m[m.key])).join("")}</ul></div>${D.rage ? `<div class="ph2"><h4>${tr("2페이즈 · 격노", "Phase 2 · Enraged")}</h4><ul>${D.rage.map((m) => moveRow(m, d.m[m.key])).join("")}</ul></div>` : ""}</div></div></div>`;
    }).join("");
  }
  $("dexlist").innerHTML = h;
  // opened: what was new has been seen
  if (META.dex.n) { META.dex.n = 0; saveMeta(); dexBadge(); }
  $("dexmodal").hidden = false;
}
// one entry, up close
function showDexEntry(key) {
  const [k, id] = key.split(":"), d = META.dex;
  let h = "";
  if (k === "c") {
    const c = CARDS[id];
    h = `<div class="dxh"><b class="rr r${c.rar || 0}">${RAR[c.rar || 0]}</b><h3>${esc(c.name)}</h3></div><div class="dxcards"><div>${cardHTML({ id, up: false, uid: -300 }, 0, false)}<small>${tr("기본", "Base")}</small></div>${c.up ? `<i class="arr">▶</i><div>${cardHTML({ id, up: true, uid: -301 }, 1, false)}<small>${tr("강화", "Upgraded")}</small></div>` : ""}</div>`;
  } else if (k === "r" || k === "h") {
    // a relic up close: its picture, its shelf, what it does and where it is found (or, unseen, how to find it)
    const r = RELICS[id], g = shelfOf(id), hid = heroOfRelic(id), tag = `<em class="tier rl-${g}">${RELIC_SHELF.find((x) => x[0] === g)[1]}</em>`;
    if (k === "r") {
      const from = g === "hero" ? tr(`${HEROES[hid].name}가 처음부터 지니고 있어요`, `The ${HEROES[hid].name} carries it from the start`) : g === "demon" ? tr("악마탑의 보물 상자 · 강적 · 상점에서만 얻어요", "Found only in the Demon Tower's chests, elites and shops") : tr("보물 상자 · 강적 · 상점에서 얻어요", "Found in chests, on elites and in shops");
      h = `<div class="dxrl"><i class="gem lg rl-${g}">${relicImg(id)}</i><div>${tag}<h3>${esc(r.name)}</h3></div></div><p class="dxdesc">${esc(r.desc)}</p><p class="dxfrom">${from}</p>`;
    } else {
      const a = r.lock && ACH[r.lock];
      const how = g === "hero" ? tr(`${HEROES[hid].name}로 탑에 오르면 기록돼요`, `Climb as the ${HEROES[hid].name} to record it`) : g === "demon" ? tr("악마탑에서만 나오는 유물이에요. 탑을 정복하면 악마탑이 열려요", "A relic found only in the Demon Tower, which opens once you conquer the tower") : tr(`도전과제 「${a ? a.name : "?"}」를 달성하면 탑에 나타나요`, `Earn the achievement "${a ? a.name : "?"}" and it joins the tower`);
      h = `<div class="dxrl q"><i class="gem lg">${relicImg(id)}</i><div>${tag}<h3>???</h3></div></div><p class="dxdesc lock">${how}</p>${a && a.desc ? `<p class="dxfrom">${esc(a.desc)}</p>` : ""}`;
    }
  } else if (k === "s") {
    const S = SKILLS[id];
    h = `<div class="dxh"><i class="gem lg">${ICONS["s:" + id] ? `<img src="${ICONS["s:" + id]}" alt="">` : ""}</i><h3>${esc(S.name)}</h3></div><ol class="dxlv">${[1, 2, 3].map((l) => `<li><em>Lv ${l}</em><span>${esc(S.desc(l))}</span></li>`).join("")}</ol>`;
  } else {
    const D = ENEMIES[id], t = tierOf(D), ms = foeMoves(D);
    h = `<div class="dxfoe"><span class="pt"><img src="${foePic(id)}" alt=""></span><div><em class="tier ${t}">${TIER[t][1]}</em><h3>${esc(D.name)}</h3><small>${tr("기술", "Moves")} ${ms.filter((m) => d.m[m.key]).length}/${ms.length}</small></div></div><ul class="dxmoves">${D.moves.map((m) => moveRow(m, d.m[m.key])).join("")}</ul>`;
  }
  $("dexpopbody").innerHTML = h;
  $("dexpop").hidden = false;
  snd("tick", 880, 0.06, "square", 0.03, 1.2);
}
$("dexlist").addEventListener("click", (e) => {
  const el = e.target.closest("[data-dex]");
  if (!el) return;
  if (!el.dataset.dex) { el.classList.remove("nope"); void el.offsetWidth; el.classList.add("nope"); snd("nope", 200, 0.08, "square", 0.03, 0.8); return; }
  showDexEntry(el.dataset.dex);
});
$("dexpop").addEventListener("click", (e) => { if (e.target.id === "dexpop" || e.target.closest("#dexpopclose")) $("dexpop").hidden = true; });
$("dexsub").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b || b.dataset.g === dexGrp) return;
  dexGrp = b.dataset.g;
  snd("tick", 760, 0.05, "square", 0.03, 1);
  showDex();
  $("dexlist").scrollTop = 0;
});
$("dextabs").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b || b.dataset.c === dexTab) return;
  dexTab = b.dataset.c;
  snd("tick", 660, 0.05, "square", 0.03, 1);
  showDex();
  $("dexlist").scrollTop = 0;
});
$("dexbtn").addEventListener("click", showDex);
$("dexgoal").addEventListener("click", (e) => { if (e.target.closest("#dexclaim")) claimDex(); });
$("dexclose").addEventListener("click", () => { $("dexmodal").hidden = true; $("dexpop").hidden = true; });
$("start").addEventListener("click", () => showHeroSel("normal"));
$("again").addEventListener("click", toTitle);
$("overshop").addEventListener("click", () => { toTitle(); showStore(); });
$("again2").addEventListener("click", toTitle);
$("dailybtn").addEventListener("click", showDaily);
$("dailyback").addEventListener("click", () => showScreen("title"));
$("achbtn").addEventListener("click", showAchList);
$("achclose").addEventListener("click", () => ($("achmodal").hidden = true));

// ---------- the shop: coins buy looks, nothing that wins fights. the free ones are made to be worn proudly too ----------
const SHOP = {
  w: { name: tr("무기", "Weapons"), list: () => WSKINS, worn: () => WORN.w, note: tr("모든 영웅의 「참격」 검과 기사의 검이 바뀌어요. 권사는 주먹 붕대도!", "Changes every hero's Slash sword and the Knight's blade. The Monk's fist wraps too!") },
  t: { name: tr("검기", "Trails"), list: () => TSKINS, worn: () => WORN.t, note: tr("베기·찌르기·타격 기술의 궤적 색이 바뀌어요.", "Changes the trail color of Slash, Pierce and Blunt moves.") },
  o: { name: tr("의상", "Outfits"), list: () => OSKINS[shopHero], worn: () => WORN.o[shopHero], note: tr("영웅마다 따로 입어요.", "Each hero wears their own.") },
};
let shopTab = "w", shopHero = "blade", shopSel = null, shopRaf = 0, stage = null;
const ownKey = (tab, id) => (tab === "o" ? `o:${shopHero}:${id}` : `${tab}:${id}`);
const owns = (tab, s) => s.price === 0 || !!META.owned[ownKey(tab, s.id)];
// the look on show: the item picked, worn with whatever else is worn now
function shopLook() {
  const sel = shopSel || SHOP[shopTab].worn(), hero = shopTab === "o" ? shopHero : selHero || "blade";
  const w = shopTab === "w" ? sel : WORN.w, t = shopTab === "t" ? sel : WORN.t, o = shopTab === "o" ? sel : WORN.o[hero];
  return { hero, w, t, o, tab: shopTab, key: `${hero}|${w}|${t}|${o}|${shopTab === "o"}` };
}
// draw a body's pixels (only those that pass) in a look, onto a fresh frame cropped to them
function bakeBody(r, hero, L, keep = () => true, pad = 3) {
  const col = costumeOf(hero, L)(r);
  let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
  for (let k = 0; k < r.n; k++) if (keep(r, k)) { x0 = Math.min(x0, r.xs[k]); x1 = Math.max(x1, r.xs[k]); y0 = Math.min(y0, r.ys[k]); y1 = Math.max(y1, r.ys[k]); }
  const w = x1 - x0 + 1 + pad * 2, h = y1 - y0 + 1 + pad * 2, f = createFrame(w, h);
  for (let k = 0; k < r.n; k++) if (keep(r, k)) f.color[(r.ys[k] - y0 + pad) * w + r.xs[k] - x0 + pad] = col[k];
  const DR = new Map(Object.entries(LOOKS[hero]).map(([k, v]) => [hex(DUMMY_PAL[k]) >>> 0, hex(v) >>> 0]));
  for (let i = 0; i < f.color.length; i++) { const d = DR.get(f.color[i] >>> 0); if (d !== undefined) f.color[i] = d; }
  return f;
}
function frameURL(f, scale = 2) {
  const out = new Uint8ClampedArray(f.w * f.h * 4);
  composite(f, out, null);
  const c = document.createElement("canvas");
  c.width = f.w; c.height = f.h;
  const im = new ImageData(f.w, f.h); im.data.set(out);
  c.getContext("2d").putImageData(im, 0, 0);
  return { src: c.toDataURL(), w: f.w * scale, h: f.h * scale };
}
const THUMB = {};
function thumbOf(tab, s) {
  const key = tab === "o" ? `o:${shopHero}:${s.id}:${WORN.w}` : `${tab}:${s.id}`;
  if (THUMB[key]) return THUMB[key];
  let f;
  if (tab === "w") {
    // the blade alone, held up at a slant
    const L = lookFor("blade", s.id, "base");
    f = bakeBody(posed({ ...READY, weapon: "sword", fx: 4, fy: -22, sa: -0.785, build: HERO_BUILD.blade }), "blade", L, (r, k) => r.part[k] >= 23);
    bladeLight(f, false, L, 0.3);
  } else if (tab === "t") {
    // the arc of a blow in that colour
    const T = s, mod = swordSlash, fx = createFx(mod, { ...trailOf(T, mod), seed: 2 }), [W0, H0] = mod.meta.size, [ox, oy] = mod.meta.origin;
    const g = createFrame(W0, H0, -ox, -oy);
    for (let i = 0; i < 5; i++) fx.update(0.028);
    fx.draw(g);
    let x0 = 1e9, y0 = 1e9, x1 = -1e9, y1 = -1e9;
    for (let i = 0; i < g.color.length; i++) if (g.color[i] >>> 24 > 40 || g.light[i] & 0xffffff) { const x = i % W0, y = (i / W0) | 0; x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
    if (x1 < x0) { x0 = y0 = 0; x1 = W0 - 1; y1 = H0 - 1; }
    f = createFrame(x1 - x0 + 1, y1 - y0 + 1);
    for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) { const i = y * W0 + x, j = (y - y0) * f.w + x - x0; f.color[j] = g.color[i]; f.light[j] = g.light[i]; }
  } else {
    const L = lookFor(shopHero, WORN.w, s.id);
    f = bakeBody(posed({ ...READY, ...holdOf(shopHero), build: HERO_BUILD[shopHero] }), shopHero, L);
    bladeLight(f, false, L, 0.3);
  }
  const sc = tab === "t" ? (f.w > 70 ? 1 : 2) : 2;
  return (THUMB[key] = frameURL(f, sc));
}
// the stage: the hero swings over and over in the look on show
// what the preview hero does: a blade swing shows a blade and its trail, but clothes are shown off in the hero's own
// way (the archer looses an arrow, as in a fight)
const stageMove = (lk) => (lk.tab === "o" && HERO_MOVE[lk.hero]?.strike) || swordSlash;
const stageAct = (mod, T, seed) => createAct(mod, { x: 0, y: 0, seed, ...(T.p && mod === swordSlash ? trailOf(T, mod) : {}) });
function makeStage(lk) {
  const mod = stageMove(lk), bx = actBounds(mod), w = Math.ceil(bx.x1 - bx.x0), h = Math.ceil(bx.y1 - bx.y0);
  const T = skinOf(TSKINS, lk.t);
  const act = stageAct(mod, T, 3);
  const cv = $("shopcv");
  cv.width = w; cv.height = h;
  return { ...lk, mod, act, f: createFrame(w, h, Math.floor(bx.x0), Math.floor(bx.y0)), L: lookFor(lk.hero, lk.w, lk.o), span: actSpan(mod), img: new ImageData(w, h), out: new Uint8ClampedArray(w * h * 4), wait: 0 };
}
function stageTick(now) {
  if ($("shopmodal").hidden) { shopRaf = 0; return; }
  shopRaf = requestAnimationFrame(stageTick);
  const dt = Math.min(0.05, (now - (stageTick.t || now)) / 1000);
  stageTick.t = now;
  const lk = shopLook();
  if (!stage || stage.key !== lk.key) stage = makeStage(lk);
  const S = stage, f = S.f;
  if (S.act.t >= S.span.to + 0.05) {
    S.wait += dt;
    if (S.wait > 0.9) { S.act = stageAct(S.mod, skinOf(TSKINS, S.t), ri(1, 99)); S.wait = 0; }
  } else S.act.update(dt);
  clearFrame(f);
  // worn for this drawing only, then the hero's own look goes back on
  setSkin(costumeOf(S.hero, S.L));
  setBuild(HERO_BUILD[S.hero]);
  S.act.draw(f, { target: false });
  setDress(dressed || "blade");
  const DR = new Map(Object.entries(LOOKS[S.hero]).map(([k, v]) => [hex(DUMMY_PAL[k]) >>> 0, hex(v) >>> 0]));
  for (let i = 0; i < f.color.length; i++) { const c = f.color[i]; if (c) { const d = DR.get(c >>> 0); if (d !== undefined) f.color[i] = d; } }
  bladeLight(f, S.act.t >= S.span.to, S.L, now / 1000);
  composite(f, S.out, null);
  S.img.data.set(S.out);
  $("shopcv").getContext("2d").putImageData(S.img, 0, 0);
}
function renderShop() {
  const tab = SHOP[shopTab], list = tab.list(), worn = tab.worn();
  if (!shopSel || !list.some((s) => s.id === shopSel)) shopSel = worn;
  $("shopcoins").textContent = META.coins;
  $("coinn").textContent = META.coins;
  for (const b of document.querySelectorAll("#shoptabs button")) b.classList.toggle("on", b.dataset.t === shopTab);
  $("shopheroes").hidden = shopTab !== "o";
  $("shopheroes").innerHTML = Object.entries(HEROES).map(([id, h]) => `<button data-h="${id}" class="${id === shopHero ? "on" : ""}">${PORTRAIT[id] ? `<img src="${PORTRAIT[id]}" alt="">` : ""}<span>${esc(h.name)}</span></button>`).join("");
  $("shopnote").textContent = tab.note;
  $("shopgrid").innerHTML = list.map((s) => {
    const own = owns(shopTab, s), on = s.id === worn, th = thumbOf(shopTab, s), afford = META.coins >= s.price;
    const tag = on ? `<em class="st wearing">${tr("장착 중", "Equipped")}</em>` : own ? `<em class="st own">${s.price ? tr("보유", "Owned") : tr("무료", "Free")}</em>` : `<em class="st price${afford ? "" : " poor"}"><i class="cn"></i>${s.price}</em>`;
    return `<button class="sitem${own ? " own" : ""}${on ? " on" : ""}${s.id === shopSel ? " sel" : ""}${s.price >= 1000 ? " rare" : ""}" data-id="${s.id}"><span class="th"><img src="${th.src}" alt="" style="width:${th.w}px;height:${th.h}px"></span><b>${esc(s.name)}</b>${tag}</button>`;
  }).join("");
  const s = list.find((q) => q.id === shopSel) || list[0], own = owns(shopTab, s), on = s.id === worn, btn = $("shopbuy");
  $("shopname").textContent = s.name;
  $("shopdesc").textContent = s.desc;
  btn.className = "big";
  btn.disabled = false;
  if (on) { btn.textContent = tr("장착 중", "Equipped"); btn.disabled = true; }
  else if (own) { btn.textContent = tr("장착하기", "Equip"); btn.classList.add("ad"); }
  else if (META.coins >= s.price) btn.innerHTML = tr(`<i class="cn"></i>${s.price} 구매`, `Buy <i class="cn"></i>${s.price}`);
  else { btn.innerHTML = tr(`<i class="cn"></i>${s.price - META.coins} 더 필요`, `Need <i class="cn"></i>${s.price - META.coins} more`); btn.disabled = true; }
}
function wear(tab, id) {
  if (tab === "w") WORN.w = id;
  else if (tab === "t") WORN.t = id;
  else WORN.o[shopHero] = id;
  saveMeta();
  setDress(dressed || "blade");
  for (const h of Object.keys(HEROES)) { bakePortrait(h); bakeBust(h); }
  $("tpic").dataset.h = "";
  for (const k of Object.keys(THUMB)) if (k.startsWith("o:")) delete THUMB[k];
}
function showStore(tab) {
  audioOn();
  if (tab) shopTab = tab;
  shopHero = selHero || "blade";
  shopSel = null;
  $("shopmodal").hidden = false;
  // a first visit: a purse to start with
  if (!META.shopGift) {
    META.shopGift = 1;
    gainCoins(100);
    const g = $("shopgift");
    g.hidden = false;
    g.classList.remove("go"); void g.offsetWidth; g.classList.add("go");
    snd("coin", 988, 0.12, "square", 0.05, 1.5);
    setTimeout(() => (g.hidden = true), 2600);
  }
  renderShop();
  if (!shopRaf) { stageTick.t = 0; shopRaf = requestAnimationFrame(stageTick); }
}
$("shoptabs").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b || b.dataset.t === shopTab) return;
  shopTab = b.dataset.t; shopSel = null;
  snd("tick", 660, 0.05, "square", 0.03, 1);
  renderShop();
});
$("shopheroes").addEventListener("click", (e) => {
  const b = e.target.closest("button");
  if (!b) return;
  shopHero = b.dataset.h; shopSel = null;
  snd("tick", 660, 0.05, "square", 0.03, 1);
  renderShop();
});
$("shopgrid").addEventListener("click", (e) => {
  const b = e.target.closest(".sitem");
  if (!b) return;
  const id = b.dataset.id;
  // a second tap on what you own puts it on
  if (id === shopSel && owns(shopTab, SHOP[shopTab].list().find((s) => s.id === id)) && id !== SHOP[shopTab].worn()) { wear(shopTab, id); snd("equip", 784, 0.1, "triangle", 0.05, 1.3); }
  else snd("tick", 740, 0.05, "square", 0.03, 1);
  shopSel = id;
  renderShop();
});
$("shopbuy").addEventListener("click", () => {
  const s = SHOP[shopTab].list().find((q) => q.id === shopSel);
  if (!s) return;
  if (!owns(shopTab, s)) {
    if (META.coins < s.price) return;
    META.coins -= s.price;
    META.owned[ownKey(shopTab, s.id)] = 1;
    META.st.bought = (META.st.bought || 0) + 1;
    snd("buy", 659, 0.1, "square", 0.05, 1.5);
    setTimeout(() => snd("buy", 988, 0.16, "triangle", 0.05, 1.3), 90);
    const st = $("shopstage");
    st.classList.remove("got"); void st.offsetWidth; st.classList.add("got");
    if (typeof checkAch === "function") checkAch();
  } else snd("equip", 784, 0.1, "triangle", 0.05, 1.3);
  wear(shopTab, s.id);
  renderShop();
});
$("shopclose").addEventListener("click", () => { $("shopmodal").hidden = true; syncCoins(); });
$("shopbtn").addEventListener("click", () => showStore());
function syncCoins() { $("coinn").textContent = META.coins; }
syncCoins();
$("revive").addEventListener("click", () => {
  // rewarded-ad slot: on CrazyGames a rewarded video plays first
  R.revived = true;
  R.hp = Math.round(R.max * 0.5);
  hero.dead = false;
  showScreen(null);
  B.busy = false;
  B.live = true;
  B.over = false;
  B.hero.poison = 0;
  for (const e of alive()) e.atb = Math.min(e.atb, 0.3);
  renderAll();
  battleLoop();
});
const muteBtn = $("mute");
const syncMute = () => { muteBtn.setAttribute("aria-pressed", String(!muted)); muteBtn.setAttribute("aria-label", muted ? tr("소리 꺼짐", "Sound off") : tr("소리 켜짐", "Sound on")); };
muteBtn.addEventListener("click", () => { muted = !muted; try { localStorage.setItem("rs-muted", muted ? "1" : "0"); } catch {} syncMute(); });
syncMute();
// the settings window: each help a switch, and two presets
const OPTS = [
  ["plate", tr("공격·수비 표시판", "Attack/Defend sign"), tr("화면 위 「공격!」「수비!」 판과 테두리 색", "The ATTACK!/DEFEND! sign and the edge glow"), "blades"],
  ["now", tr("「지금!」 신호", "NOW! cue"), tr("완벽 타이밍의 「지금!」과 버튼 반짝임", "The NOW! flash at the perfect moment"), "sun"],
  ["ring", tr("회피 타이밍 원", "Dodge timing ring"), tr("공격이 올 때 영웅에게 좁혀 오는 원", "A ring closes on your hero as a blow comes"), "spiral"],
  ["track", tr("적 행동 순서 막대", "Enemy turn bar"), tr("위쪽 막대의 적 얼굴과 남은 시간", "Enemy faces and time left on the top bar"), "walk"],
  ["tags", tr("적 기술 이름표", "Enemy move tags"), tr("적 머리 위의 기술 이름과 막는 법", "Enemy move names and how to stop them"), "card"],
  ["tips", tr("도움말", "Tips"), tr("처음 보는 것의 설명과 타이밍 조언", "Explains new things, gives timing advice"), "@book"],
  ["shake", tr("화면 흔들림", "Screen shake"), tr("세게 때리면 화면이 흔들려요", "Big hits shake the screen"), "fire"],
  ["fx", tr("파티클 효과", "Particles"), tr("칼끝과 타격에서 튀는 불꽃·파편 (느린 폰이면 끄세요)", "Sparks and shards (turn off on slow phones)"), "sun"],
  ["music", tr("배경 음악", "Music"), tr("탑을 오르는 동안 흐르는 칩튠 음악", "Chiptune music while you climb"), "@note"],
  ["sound", tr("소리", "Sound"), tr("효과음과 음악 모두", "All sound: effects and music"), "@sound"],
  // the language, in both tongues so either reader finds it; switching reloads the page (only offered on the title)
  ["lang", tr("언어 · Language", "Language · 언어"), "한국어 / English", "card"],
];
function renderOpt() {
  const atTitle = document.body.classList.contains("title");
  $("optlist").innerHTML = OPTS.filter(([k]) => k !== "lang" || atTitle).map(([k, name, desc, ic]) => {
    if (k === "lang") return `<button class="opt on lang" data-k="lang"><i class="oi" style="--oi:url(${UI.badges[ic]})"></i><span><b>${name}</b><small>${desc}</small></span><i class="sw"><u></u><em>${EN ? "EN" : "한"}</em></i></button>`;
    const on = k === "sound" ? !muted : !!OPT[k], pic = ic[0] === "@" ? `var(--ic-${ic.slice(1)})` : `url(${UI.badges[ic]})`;
    return `<button class="opt${on ? " on" : ""}" data-k="${k}" aria-pressed="${on}"><i class="oi" style="--oi:${pic}"></i><span><b>${name}</b><small>${desc}</small></span><i class="sw"><u></u><em>${on ? "ON" : "OFF"}</em></i></button>`;
  }).join("");
}
function showOpt() { renderOpt(); $("optmodal").hidden = false; }
$("optlist").addEventListener("click", (e) => {
  const b = e.target.closest(".opt");
  if (!b) return;
  const k = b.dataset.k;
  if (k === "lang") { OPT.lang = EN ? "ko" : "en"; saveOpt(); location.reload(); return; }
  if (k === "sound") muteBtn.click();
  else { OPT[k] = OPT[k] ? 0 : 1; saveOpt(); }
  audioOn();
  snd("tick", OPT[k] || (k === "sound" && !muted) ? 880 : 520, 0.05, "square", 0.03, 1);
  renderOpt();
});
$("optall").addEventListener("click", () => { OPT = { ...OPT0, ...(OPT.lang ? { lang: OPT.lang } : {}) }; saveOpt(); renderOpt(); snd("tick", 880, 0.08, "triangle", 0.04, 1.4); });
$("optpro").addEventListener("click", () => { Object.assign(OPT, { plate: 0, now: 0, ring: 0, tips: 0 }); saveOpt(); renderOpt(); snd("tick", 660, 0.08, "square", 0.04, 1); });
$("optclose").addEventListener("click", () => ($("optmodal").hidden = true));
$("optbtn").addEventListener("click", showOpt);
$("pzopt").addEventListener("click", showOpt);

// ---------- the music (music.js): calm on the title and the climb, a driving loop in fights, a darker one for bosses.
// Browsers keep sound off until the first tap or key, so the band starts then ----------
const songNow = () => {
  if (!$("over").hidden || !$("win").hidden) return "calm";
  return scene === "battle" && B && B.kind !== "demo" ? (B.kind === "boss" ? "boss" : "battle") : "calm";
};
const BAND = startMusic({ ctx: () => AC, on: () => !muted && !!OPT.music, want: songNow });
addEventListener("pointerdown", audioOn, { capture: true, once: true });
addEventListener("keydown", audioOn, { capture: true, once: true });

// the title's tip line turns over every few seconds
const HINTS = EN ? [
  "When the sign says ATTACK!, tap a card to attack.",
  "A red DEFEND! sign: dodge, or play a guard card!",
  "Dodge on NOW! for a Just Dodge and a counter.",
  "Guard cards played on NOW! parry the blow.",
  "Red DODGE ONLY! attacks can't be blocked.",
  "Opening! means the enemy is wide open. Hit it!",
  "The top bar shows who attacks next, and when.",
  "Play cards in a listed order to set off a combo.",
  "Ultimate gauge full? Tap the flame button or U!",
  "Space, Dodge button, or tap empty space: all dodge.",
  "Souls buy upgrades that make every climb easier.",
  "Unsure of the controls? Practice in Tutorial.",
  "Floor 31 and up is for masters. Have your deck ready!",
] : [
  "화면 위 표시판이 「공격!」이면 카드를 눌러 공격하세요.",
  "표시판이 빨간 「수비!」로 바뀌면 공격이 와요. 회피 버튼이나 방어 카드!",
  "「지금!」이 뜨는 순간 회피하면 저스트 회피! 곧바로 반격할 수 있어요.",
  "방어 카드도 「지금!」에 쓰면 패링! 공격을 튕겨내요.",
  "빨간 「회피만!」 공격은 막을 수 없어요. 꼭 피하세요!",
  "「빈틈!」이 뜨면 적이 무방비예요. 마구 때리세요!",
  "위쪽 막대는 적이 공격해 오는 순서표예요. 숫자는 남은 초!",
  "콤보 목록의 순서대로 카드를 이어 쓰면 콤보가 터져요.",
  "필살기 게이지가 다 차면 불꽃 버튼이나 U 키!",
  "Space, 회피 버튼, 화면 빈 곳 터치 모두 회피예요.",
  "영혼을 모아 영구 강화를 사면 다음 도전이 쉬워져요.",
  "조작이 헷갈리면 「배우기」에서 다시 연습해 보세요.",
  "31층부터는 진짜 실력자의 영역! 그 전에 덱을 완성해 두세요.",
];
let hintI = 0;
setInterval(() => {
  const el = $("hintline");
  if ($("title").hidden || document.hidden) return;
  el.classList.add("out");
  setTimeout(() => { hintI = (hintI + 1) % HINTS.length; el.querySelector("span").textContent = HINTS[hintI]; el.classList.remove("out"); }, 360);
}, 5200);

// the title screen plays the moves on a pair of monsters, for show
let demo = true;
async function demoLoop() {
  const ids = ["combo", "hammer", "chain", "nova", "flurry", "smite", "dash", "uppercut", "lance"];
  let k = 0;
  while (demo) {
    await sleep(1.0);
    if (!demo || !B) break;
    const c = CARDS[ids[k++ % ids.length]];
    const al = alive();
    if (!al.length) break;
    B.hero.str = 0;
    await performCard({ ...c, d: 0, heal: 0 }, al[0]);
    if (!demo) break;
    await sleep(1.2);
  }
}
// ---------- the painted pictures: the first backdrop is in the page, the rest arrive in art.js after the title ----------
function applyArt(P) {
  if (!P) return;
  for (const [id, url] of Object.entries(P.cards || {})) if (CARDS[id]) PAINT[id] = url;
  if (P.cards) {
    artV++;
    for (const img of document.querySelectorAll("img[data-art]")) if (PAINT[img.dataset.art]) img.src = PAINT[img.dataset.art];
  }
  for (const [k, url] of Object.entries(P.bg || {})) loadBg(+k.slice(2), url);
  if (P.tower) document.documentElement.style.setProperty("--tower", `url(${P.tower})`);
  if (P.rooms) {
    Object.assign(ROOMART, P.rooms);
    for (const el of document.querySelectorAll("[data-room]")) { const a = ROOMART[el.dataset.room]?.[el.dataset.sz]; if (a) el.innerHTML = `<img class="art" src="${a}" alt="">`; }
  }
  if (P.cards && B && scene === "battle" && B.kind !== "demo") renderAll();
}
function loadBg(theme, url) {
  const im = new Image();
  im.onload = () => {
    try {
      const c = document.createElement("canvas");
      c.width = 640; c.height = 216;
      const g = c.getContext("2d");
      g.drawImage(im, 0, 0);
      BGART[theme] = new Uint32Array(g.getImageData(0, 0, 640, 216).data.buffer);
      // the backdrop in view is repainted, unless a fight is going on in front of it
      if (bgTheme === theme && BG && !(B && B.live && B.kind !== "demo")) buildBG(theme);
    } catch (err) { console.warn("backdrop", theme, err); }
  };
  im.src = url;
}
let artAsked = false;
function loadArtPack() {
  if (artAsked) return;
  artAsked = true;
  if (window.__ARTPACK) return applyArt(window.__ARTPACK);
  const s = document.createElement("script");
  s.src = "art.js" + (window.__ARTV ? "?v=" + window.__ARTV : "");
  s.async = true;
  s.onload = () => applyArt(window.__ARTPACK);
  document.head.appendChild(s);
}
if (window.__ART0) applyArt(window.__ART0);


// ---------- an app of its own: where the browser offers to install the game, a button by the corner ones does it;
// a service worker keeps it playable offline. Neither runs inside a frame (a portal, the artifact viewer) ----------
const TOP_LEVEL = (() => { try { return window.self === window.top; } catch { return false; } })();
// in a portal's frame the arrow keys, the space bar and the wheel would scroll the page around the game, which has
// nothing to scroll with them: they stop here, unless they're over a list that scrolls. Space on a button presses it
if (!TOP_LEVEL) {
  const KEYS = new Set([" ", "ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "PageUp", "PageDown", "Home", "End"]);
  const el = (e) => (e.target instanceof Element ? e.target : null);
  addEventListener("keydown", (e) => {
    if (!KEYS.has(e.key) || e.defaultPrevented) return;
    const t = el(e);
    if (t && (t.closest("input,textarea,select,[contenteditable]") || (e.key === " " && t.closest("button,a,[role=button]")))) return;
    e.preventDefault();
  });
  const scrolls = (n, dx, dy) => {
    for (; n && n !== document.body; n = n.parentElement) {
      const cs = getComputedStyle(n);
      if (dy && /auto|scroll/.test(cs.overflowY) && n.scrollHeight > n.clientHeight + 1) return true;
      if (dx && /auto|scroll/.test(cs.overflowX) && n.scrollWidth > n.clientWidth + 1) return true;
    }
    return false;
  };
  addEventListener("wheel", (e) => { if (!e.ctrlKey && !scrolls(el(e), e.deltaX, e.deltaY)) e.preventDefault(); }, { passive: false });
}
const asApp = () => matchMedia("(display-mode: fullscreen), (display-mode: standalone)").matches || navigator.standalone === true;
let installEv = null;
addEventListener("beforeinstallprompt", (e) => {
  if (!TOP_LEVEL || asApp()) return;
  e.preventDefault();
  installEv = e;
  $("installbtn").hidden = false;
});
$("installbtn").addEventListener("click", async () => {
  const ev = installEv;
  if (!ev) return;
  installEv = null;
  $("installbtn").hidden = true;
  try { await ev.prompt(); await ev.userChoice; } catch { /* the browser said no: nothing to do */ }
});
addEventListener("appinstalled", () => { installEv = null; $("installbtn").hidden = true; });
if ("serviceWorker" in navigator && TOP_LEVEL && (location.protocol === "https:" || /^(localhost|127\.0\.0\.1)$/.test(location.hostname))
  && !/crazygames|1001juegos/i.test(location.hostname)) {
  const reg = () => navigator.serviceWorker.register("sw.js").catch(() => {});
  if (document.readyState === "complete") reg(); else addEventListener("load", reg);
}

function startDemo() {
  R = { hp: 1, max: 1, floor: 0, deck: [], path: [], relics: [] };
  buildBG(0);
  B = { kind: "demo", busy: true, hero: { block: 0, str: 0, weak: 0, vuln: 0, poison: 0 }, hand: [], draw: [], discard: [], enemies: [makeEnemy("skel", SLOTS[2][0], 0), makeEnemy("bat", SLOTS[2][1], 0)] };
  for (const e of B.enemies) e.hp = e.max = 1e9;
  scene = "battle";
  demoLoop();
}

// ---------- pause: a real-time fight holds still while paused, or while a list is open over it ----------

let paused = false;
const deckM = $("deckmodal"), cbM = $("cbmodal"), lvM = $("levelup");
const halted = () => scene === "battle" && !demo && !!B && B.kind !== "demo" && (paused || !!coach || !!(TUT && TUT.hold) || !deckM.hidden || !cbM.hidden || !lvM.hidden);
function setPause(on) {
  if (on && !(scene === "battle" && B && B.live && !demo)) return;
  paused = on;
  if (on) { $("tip").hidden = true; pauseGuide(); pauseRun(); disarmQuit(); }
  else $("optmodal").hidden = true;
  showScreen(on ? "pause" : null);
  if (!on) { updateCombo(); if (coach) $("tip").hidden = false; }
}
$("pausebtn").addEventListener("click", () => setPause(true));
$("resume").addEventListener("click", () => setPause(false));
// the run at a glance, over the guide: the hero's face, life, where they are, and what the run has picked up
function pauseRun() {
  const bd = (k) => `<i class="bd" style="--bd:url(${UI.badges[k]})"></i>`;
  const rel = (R.relics || []).map((id) => `<i class="pr" data-tip="${esc(RELICS[id].name)}: ${esc(RELICS[id].desc)}">${ICONS[id] ? `<img src="${ICONS[id]}" alt="">` : ""}</i>`).join("");
  const sks = Object.entries(R.sk || {}).map(([id, l]) => `<i class="ps" data-tip="${esc(SKILLS[id].name)} Lv ${l}: ${esc(SKILLS[id].desc(l))}">${ICONS["s:" + id] ? `<img src="${ICONS["s:" + id]}" alt="">` : ""}<b>${l}</b></i>`).join("");
  $("pzrun").innerHTML = `<i class="pp">${heroCard(R.hero)}</i><div class="pzr"><b>${esc(HEROES[R.hero].name)} <small>Lv ${R.lv || 1}</small></b><span class="hpb"><i style="--p:${Math.max(0, Math.min(1, R.hp / R.max)).toFixed(3)}"></i><em>${R.hp} / ${R.max}</em></span>
    <div class="pzc"><span>${bd("tower")}<b>${FL(R.floor)}</b></span><span><i class="itm" style="--ix:5"></i><b>${R.gold + (B && !B.banked ? B.gold : 0)}</b><small>${tr("골드", "gold")}</small></span><span><i class="cn"></i><b>${R.coins || 0}</b><small>${tr("코인", "coins")}</small></span><span>${bd("card")}<b>${R.deck.length}</b><small>${tr("장", "cards")}</small></span></div></div>
    <div class="pzb"><small>${tr("유물", "Relics")}</small>${rel || `<em>${tr("없음", "None")}</em>`}<small>${tr("스킬", "Skills")}</small>${sks || `<em>${tr("레벨업하면 생겨요", "Level up to get some")}</em>`}</div>`;
}
// the four faces of the plate, drawn as the plate draws them; on a phone the guide below turns into cards to swipe
function pauseGuide() {
  pzCards();
  const el = $("pzplates");
  if (el.childElementCount) return;
  const row = [["atk", tr("카드로 공격", "Attack with cards")], ["def", touchy.matches ? tr("회피 · 방어 카드", "Dodge · Guard card") : tr("Space 회피 · 0 방어", "Space: dodge · 0: guard")], ["now", tr("바로 누르면 완벽!", "Press right then: perfect!")], ["peril", tr("막을 수 없어요", "Can't be blocked")]];
  el.innerHTML = row.map(([k, hint]) => {
    const [w, , ic] = k === "now" ? [tr("지금!", "NOW!"), "", ICON.def] : PHASE[k]();
    return `<div class="mplate" data-k="${k}"><i class="pi">${ic}</i><b>${esc(w)}</b><small>${esc(hint)}</small></div>`;
  }).join("");
}
let pzSet = false;
function pzCards() {
  const how = $("pzhow"), dots = $("pzdots"), n = how.children.length;
  const page = () => Math.max(0, Math.min(n - 1, Math.round(how.scrollLeft / Math.max(1, how.clientWidth))));
  const mark = () => { const k = page(); [...dots.children].forEach((d, i) => d.classList.toggle("on", i === k)); $("pzpg").textContent = `${k + 1} / ${n}`; };
  const to = (k) => { how.scrollTo({ left: ((k + n) % n) * how.clientWidth, behavior: "smooth" }); snd("tick", 900, 0.03, "square", 0.02); };
  if (!pzSet) {
    pzSet = true;
    dots.innerHTML = Array.from({ length: n }, (_, i) => `<i data-i="${i}"></i>`).join("");
    how.addEventListener("scroll", () => requestAnimationFrame(mark), { passive: true });
    document.querySelector(".pzprev").addEventListener("click", () => to(page() - 1));
    document.querySelector(".pznext").addEventListener("click", () => to(page() + 1));
    dots.addEventListener("click", (e) => { const i = e.target.dataset && e.target.dataset.i; if (i != null) to(+i); });
  }
  requestAnimationFrame(mark);
}
// giving up: the first press arms it, the second ends the run
let quitT = 0;
function disarmQuit() { quitT = 0; const b = $("giveup"); b.lastElementChild.textContent = tr("포기하기", "Give up"); b.classList.remove("arm"); }
$("giveup").addEventListener("click", () => {
  if (!quitT || performance.now() - quitT > 3000) {
    quitT = performance.now();
    const b = $("giveup");
    b.lastElementChild.textContent = tr("다시 눌러 포기", "Tap again to give up");
    b.classList.add("arm");
    snd("no", 150, 0.12, "square", 0.04);
    return;
  }
  disarmQuit();
  giveUp();
});
function giveUp() {
  paused = false;
  if (TUT) tutEnd();
  if (!R || R.practice) { toTitle(); return; }
  if (B) { B.busy = true; B.live = false; B.over = true; B.queue = []; B.swapMode = false; B.pend = null; B.tok = null; B.commit = false; }
  hero.iT = 0;
  endFever();
  runOver(true);
}
document.addEventListener("visibilitychange", () => { if (document.hidden && !paused) setPause(true); });

// ---------- loop + boot ----------

let last = 0;
function loop(now) {
  requestAnimationFrame(loop);
  const raw = last ? now - last : 0;
  let dt = Math.min(1 / 20, raw / 1000 || 0);
  last = now;
  if (achQ.length && !achShowing && !inFight()) showAchToast();
  if (halted()) { draw(); return; }
  // a hit-stop: the picture holds (still shaking) for a few frames
  if (stopT > 0) { stopT -= dt; draw(); return; }
  if (slowT > 0) { slowT -= dt; dt *= 0.3; }
  // the lesson's blow comes in slow motion
  if (TUT && TUT.slow) dt *= 0.35;
  const k = SPEED * (scene === "battle" && !demo ? GAME_SPEED : 1), n = Math.ceil(k);
  for (let i = 0; i < n; i++) update((dt * k) / n);
  draw();
}

async function boot() {
  sizeStage();
  // drifting motes of light over the ruins
  const motes = Array.from({ length: 34 }, () => ({ x: rnd(0, 640), y: rnd(50, FLOOR - 8), p: rnd(0, 6.3), s: rnd(0.4, 1.1) }));
  let at = 0;
  ambient = {
    options: {},
    update(dt) { at += dt; },
    draw(f) {
      const L = f.light;
      for (const m of motes) {
        const x = Math.floor((m.x + at * 5 * m.s) % W), y = Math.floor(m.y + Math.sin(at * m.s + m.p) * 7);
        const k = Math.max(0, Math.sin(at * 1.7 * m.s + m.p * 3)) * 0.9;
        if (k < 0.05 || y < 0 || y >= H) continue;
        const c = (v) => (255 << 24) | (Math.round(110 * v) << 16) | (Math.round(230 * v) << 8) | Math.round(170 * v);
        addL(L, y * W + x, c(k));
        for (const [dx, dy] of [[1, 0], [-1, 0], [0, 1], [0, -1]]) if (x + dx >= 0 && x + dx < W && y + dy >= 0 && y + dy < H) addL(L, (y + dy) * W + x + dx, c(k * 0.3));
      }
    },
  };
  startDemo();
  requestAnimationFrame(loop);
  $("start").disabled = false;
  window.__ready = performance.now();
  // the first screen is up: now the painted pictures come in behind it
  setTimeout(loadArtPack, 60);
  syncSpeed();
  for (const id of Object.keys(HEROES)) try { bakePortrait(id); bakeBust(id); } catch (err) { console.warn("portrait", id, err); }
  syncTitle();
  await bakeAllArt();
  for (const id of Object.keys(RELICS)) { if (!RELICS[id].icon) continue; await new Promise((r) => setTimeout(r, 0)); try { bakeIcon(id); } catch (err) { console.warn("icon", id, err); } }
  for (const [id, p] of Object.entries(POTIONS)) { await new Promise((r) => setTimeout(r, 0)); try { bakeIcon("p:" + id, potionI, p.ramp); } catch (err) { console.warn("icon", id, err); } }
  for (const [id, S] of Object.entries({ ...SKILLS, ...SKILL_X })) { await new Promise((r) => setTimeout(r, 0)); try { bakeIcon("s:" + id, S.icon[0], S.icon[1]); } catch (err) { console.warn("icon", id, err); } }
  window.__art = performance.now();
  if (B && scene === "battle") renderHand(true);
  if (R && R.hero) renderTop();
}
// card art bakes in the background, the hero's own deck first; a new hero re-dresses it
let artGen = 0, artHero = "";
async function bakeAllArt() {
  artHero = dressed;
  const gen = ++artGen, first = R && R.deck ? [...new Set(R.deck.map((c) => c.id))] : ["strike", "defend", "double"];
  const order = [...first, ...Object.keys(CARDS).filter((k) => !first.includes(k))];
  for (const id of order) {
    await new Promise((r) => setTimeout(r, 0));
    if (gen !== artGen) return;
    if (PAINT[id]) continue;
    try { bakeArt(id); } catch (err) { console.warn("art", id, err); }
    if (B && scene === "battle" && first.includes(id)) renderHand(true);
  }
}
let SPEED = 1, slowT = 0, GAME_SPEED = 1;
try { GAME_SPEED = +localStorage.getItem("rs-speed") || 1; } catch {}
window.__rs = { BUST, PORTRAIT, render: () => renderAll(), music: () => BAND.song, renderMusic, foe: (id, t = 0.5, floor = 10) => { const e = makeEnemy(id, 0, floor); e.fx.update(t); clearFrame(e.f); e.fx.draw(e.f); return { ...frameURL(e.f, 1), scale: e.D.scale || 1 }; }, sprite: (id = "blade", pose = {}, k = 1, o) => { const L = lookFor(id, WORN.w, o ?? WORN.o[id]), f = bakeBody(posed({ ...READY, ...CARD_POSE[id], ...pose, build: HERO_BUILD[id] }), id, L); if (id === "blade") bladeLight(f, false, L, 0.3); return frameURL(f, k); }, spk: SPK, mkpath: (seg) => makePath(seg), store: (t) => showStore(t), coins: (n) => gainCoins(n), set speed(v) { SPEED = v; }, rank: () => showRecords(), dodge: () => dodge(), DG, get hero() { return hero; }, set onTick(f) { TICK = f; }, ult: () => useUlt(), swap: (u) => swapCard(u), COMBOS, start: (h, a, d, dm) => startRun(h, a, d ? dailyPlan() : null, dm), META: () => META, potion: (id) => gainPotion(id), usePotion: (i) => usePotion(i), ach: () => META.ach, go: { shop: () => showShop(), treasure: () => showTreasure(), event: () => showEvent(), rest: () => showRest(), path: () => showPath(), reward: () => showReward(false, 20), deck: () => showDeck(), fight: (k, ids) => startBattle(k || "fight", ids) }, give: (id) => R.relics.push(id), gain: (id, x) => gainRelic(id, x), slay: () => { for (const e of alive()) strike(e, 99999); }, playCard: (u, e) => playCard(u, e), pause: (on) => setPause(on), RT, stat: (c) => stat(c), focus: (e) => { B.focus = e; }, get B() { return B; }, get R() { return R; }, get scene() { return scene; }, CARDS, xp: (n) => gainXP(n), fever: (n) => gainFever(n), SKILLS, peril: (i) => { const e = B.enemies[i]; nextIntent(e, e.moves.findIndex((m) => m.peril)); }, seal: (n) => sealCards(n), wound: (n) => addWounds(n), move: (i, k) => { const e = B.enemies[i]; nextIntent(e, k); e.atb = Math.max(0, e.period - 0.1); }, dex: () => META.dex, icons: () => ICONS, RELICS, HEROES, COSTUME, MAT, OSK: () => Object.fromEntries(Object.entries(OSKINS).map(([k, v]) => [k, v.map((x) => x.id)])), qweek: () => questWeek(), qday: () => questDay(), qstep: (id, n, max) => questStep(id, n, max), enrage: (i) => enrage(B.enemies[i]), poise: (i, p) => poiseHit(B.enemies[i], p), eta: (e) => etaOf(e) / GAME_SPEED, get juice() { return { bits: bits.length, stopT, kickX, kickY }; } };
boot();
