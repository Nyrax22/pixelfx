// 폐허의 탑 (Ruinspire): a deckbuilding roguelike prototype. Every card is a pixelfx move, acted out.

import { createFrame, clearFrame, createFx, createAct, composite, actSpan, actBounds, posed, READY, DUMMY_PAL, hex } from "../../src/core/index.js";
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
import * as ghostC from "../../src/fx/critters/ghost.js";
import * as eyeC from "../../src/fx/critters/eyeball.js";
import * as skullC from "../../src/fx/critters/flying-skull.js";
import * as snakeC from "../../src/fx/critters/snake.js";
import * as frogC from "../../src/fx/critters/frog.js";
import * as jellyC from "../../src/fx/critters/jellyfish.js";
import * as wispC from "../../src/fx/critters/wisp.js";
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
addEventListener("resize", () => { clearTimeout(sizeStage.t); sizeStage.t = setTimeout(sizeStage, 120); });

// the dummy, dressed: bronze armour over a navy suit, an ember mark
const DRESS = new Map();
{
  const to = { A: "#ffe9bf", B: "#e7b062", C: "#b8743a", D: "#7d4426", E: "#3f6aa6", F: "#2d4c80", G: "#1f335c", J: "#152242", m: "#ff6a3c" };
  for (const [k, v] of Object.entries(to)) DRESS.set(hex(DUMMY_PAL[k]) >>> 0, hex(v) >>> 0);
}
function dress(f) {
  const C = f.color;
  for (let i = 0; i < C.length; i++) { const c = C[i]; if (c) { const d = DRESS.get(c >>> 0); if (d !== undefined) C[i] = d; } }
}

// the backdrop: a ruined tower hall at night
function rgba(r, g, b) { return (255 << 24) | (b << 16) | (g << 8) | r; }
function mixRGB(a, b, t) { return [a[0] + (b[0] - a[0]) * t, a[1] + (b[1] - a[1]) * t, a[2] + (b[2] - a[2]) * t].map(Math.round); }
const BAYER = [0, 8, 2, 10, 12, 4, 14, 6, 3, 11, 1, 9, 15, 7, 13, 5];
function buildBG(theme = 0) {
  bgTheme = theme;
  const skies = [
    [[10, 12, 30], [34, 30, 70], [70, 44, 86]],
    [[8, 18, 26], [20, 44, 58], [46, 78, 80]],
    [[22, 8, 16], [60, 18, 34], [120, 46, 40]],
  ][theme];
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
  strike: { name: "베기", cost: 1, fx: swordSlash, d: 6, up: { d: 9 }, rar: 0 },
  defend: { name: "방어", cost: 1, fx: blockFx, block: 5, up: { block: 8 }, rar: 0 },
  double: { name: "이중 베기", cost: 1, fx: doubleSlash, d: 4, up: { d: 6 }, rar: 0 },
  thrust: { name: "찌르기", cost: 1, fx: thrustFx, d: 8, vuln: 1, up: { d: 11, vuln: 2 }, rar: 1 },
  uppercut: { name: "올려치기", cost: 1, fx: uppercutFx, d: 9, weak: 1, up: { d: 12, weak: 2 }, rar: 1 },
  whip: { name: "채찍질", cost: 0, fx: whipFx, d: 4, up: { d: 6 }, rar: 1 },
  claw: { name: "할퀴기", cost: 1, fx: clawFx, d: 3, up: { d: 4 }, rar: 1 },
  dash: { name: "질풍 돌격", cost: 1, fx: dashFx, d: 10, up: { d: 14 }, rar: 1 },
  arrow: { name: "화살 사격", cost: 1, fx: arrowFx, d: 7, draw: 1, up: { d: 10 }, rar: 1 },
  spin: { name: "회전 베기", cost: 1, fx: spinFx, d: 6, aoe: true, up: { d: 9 }, rar: 1 },
  sweep: { name: "창 휩쓸기", cost: 1, fx: sweepFx, d: 5, aoe: true, weak: 1, up: { d: 7 }, rar: 1 },
  missiles: { name: "비전 화살", cost: 1, fx: missilesFx, d: 2, random: true, up: { d: 3 }, rar: 1 },
  shield: { name: "굳건한 방패", cost: 2, fx: blockFx, block: 12, up: { block: 16 }, rar: 1 },
  haste: { name: "가속", cost: 0, fx: hasteFx, draw: 2, up: { draw: 3 }, rar: 1 },
  flurry: { name: "단검 난무", cost: 2, fx: flurryFx, d: 2, up: { d: 3 }, rar: 2 },
  cleave: { name: "내려베기", cost: 2, fx: cleaveFx, d: 15, up: { d: 20 }, rar: 1 },
  hammer: { name: "망치 강타", cost: 2, fx: hammerFx, d: 18, vuln: 1, up: { d: 24 }, rar: 2 },
  scythe: { name: "영혼 수확", cost: 2, fx: scytheFx, d: 12, heal: 4, up: { d: 16, heal: 6 }, rar: 2 },
  combo: { name: "검 연속기", cost: 2, fx: comboFx, d: 4, up: { d: 6 }, rar: 2 },
  chain: { name: "연쇄 번개", cost: 2, fx: chainFx, d: 8, chain: true, up: { d: 11 }, rar: 2 },
  clap: { name: "천둥 박수", cost: 1, fx: clapFx, d: 4, aoe: true, weak: 1, up: { d: 6 }, rar: 2 },
  nova: { name: "서리 폭발", cost: 2, fx: novaFx, d: 6, aoe: true, weak: 2, up: { d: 9 }, rar: 2 },
  ring: { name: "불꽃 고리", cost: 2, fx: ringFx, d: 4, aoe: true, poison: 3, up: { d: 6, poison: 4 }, rar: 2 },
  drain: { name: "생명 흡수", cost: 1, fx: drainFx, d: 4, heal: 4, up: { d: 6, heal: 6 }, rar: 2 },
  lance: { name: "얼음 창", cost: 2, fx: lanceFx, d: 7, weak: 1, up: { d: 10 }, rar: 2 },
  fireball: { name: "화염구", cost: 2, fx: fireballFx, d: 8, poison: 2, up: { d: 11, poison: 3 }, rar: 2 },
  smite: { name: "신성한 낙뢰", cost: 2, fx: smiteFx, d: 7, vuln: 2, up: { d: 10 }, rar: 2 },
  stomp: { name: "대지 강타", cost: 2, fx: stompFx, d: 5, aoe: true, up: { d: 7 }, rar: 2 },
  pound: { name: "지면 내려찍기", cost: 2, fx: poundFx, d: 3, aoe: true, block: 6, up: { d: 4, block: 9 }, rar: 2 },
  heal: { name: "치유의 빛", cost: 1, fx: healFx, heal: 8, exhaust: true, up: { heal: 12 }, rar: 2 },
  rage: { name: "분노", cost: 1, fx: rageFx, str: 2, exhaust: true, up: { str: 3 }, rar: 2 },
  charge: { name: "기 모으기", cost: 0, fx: chargeFx, energy: 2, exhaust: true, up: { energy: 3 }, rar: 3 },
  call: { name: "번개 소환", cost: 3, fx: callFx, d: 6, up: { d: 8 }, rar: 3 },
  meteor: { name: "운석 낙하", cost: 3, fx: meteorFx, d: 9, aoe: true, up: { d: 12 }, rar: 3 },
  finisher: { name: "결정타", cost: 2, fx: hammerFx, d: 6, comboK: 3, up: { d: 9, comboK: 4 }, rar: 2 },
  flow: { name: "흐름", cost: 0, fx: hasteFx, comboAdd: 2, draw: 1, up: { draw: 2 }, rar: 1 },
  storm: { name: "칼날 폭풍", cost: 1, fx: spinFx, d: 3, aoe: true, comboK: 2, up: { d: 5 }, rar: 2 },
};
const RAR = ["기본", "일반", "고급", "희귀"];

// how many times each move lands on its target (from its act data)
for (const [id, c] of Object.entries(CARDS)) {
  c.id = id;
  const hits = (c.fx.act?.hits ?? []).filter((h) => h.target !== false);
  c.n = c.random ? hits.length : c.chain ? 1 : Math.max(1, hits.length);
  if (!c.d) c.n = 0;
  c.kind = c.d ? "공격" : c.str ? "능력" : "기술";
  c.needsTarget = !!c.d && !c.aoe && !c.random && !c.chain;
}
function stat(inst) {
  const c = CARDS[inst.id];
  return inst.up ? { ...c, ...c.up, name: c.name + "+" } : c;
}
function cardText(inst, live = false) {
  const c = stat(inst), out = [];
  if (c.d) {
    let d = c.d;
    if (live && B) { d = Math.max(0, d + B.hero.str + (B.combo || 0) * (comboPer() + (c.comboK || 0))); if (B.hero.weak) d = Math.floor(d * 0.75); }
    const dd = live && B && d !== c.d ? `<b class="${d > c.d ? "up" : "dn"}">${d}</b>` : `<b>${d}</b>`;
    const who = c.aoe ? "모든 적에게 " : c.random ? "무작위 적에게 " : c.chain ? "적 최대 3명에게 " : "";
    out.push(`${who}피해 ${dd}${c.n > 1 ? `×${c.n}` : ""}`);
  }
  if (c.comboK) out.push(`연격당 +${c.comboK}`);
  if (c.comboAdd) out.push(`연격 +${c.comboAdd}`);
  if (c.block) out.push(`방어도 <b>${c.block}</b>`);
  if (c.vuln) out.push(`취약 ${c.vuln}`);
  if (c.weak) out.push(`약화 ${c.weak}`);
  if (c.poison) out.push(`독 ${c.poison}`);
  if (c.heal) out.push(`체력 <b>${c.heal}</b> 회복`);
  if (c.draw) out.push(`카드 ${c.draw}장 뽑기`);
  if (c.str) out.push(`힘 +${c.str}`);
  if (c.energy) out.push(`에너지 +${c.energy}`);
  if (c.exhaust) out.push(`<i>소멸</i>`);
  return out.join(" · ");
}

// card art: one frame of the move at its first hit, straw target and all
const ART = {};
function bakeArt(id) {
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
  ember: { name: "불꽃 심장", desc: "전투에서 이기면 체력 6 회복", icon: [heartI, "orange"], start: true },
  ruby: { name: "붉은 루비", desc: "전투 시작 시 힘 +1", icon: [gemI, "red"] },
  quartz: { name: "푸른 수정", desc: "전투 첫 턴에 방어도 10", icon: [crystalI, "blue"] },
  star: { name: "별의 조각", desc: "매 턴 첫 공격은 반드시 치명타", icon: [starI, "gold"] },
  lens: { name: "매의 눈", desc: "치명타 확률 +15%", icon: [crystalI, "gold"] },
  amulet: { name: "연격 부적", desc: "연격 보너스가 2배", icon: [gemI, "purple"] },
  fang: { name: "흡혈 송곳니", desc: "적을 쓰러뜨릴 때마다 체력 3 회복", icon: [gemI, "dark"] },
  purse: { name: "금화 주머니", desc: "전투에서 얻는 골드 +50%", icon: [coinI, null] },
  orb: { name: "마나 물약", desc: "전투 첫 턴 에너지 +2", icon: [potionI, "blue"] },
  venom: { name: "독사의 병", desc: "독을 걸 때마다 +2", icon: [potionI, "green"] },
  thorns: { name: "가시 갑옷", desc: "공격받을 때마다 공격한 적에게 3 피해", icon: [crystalI, "green"] },
  frost: { name: "서리 결정", desc: "전투 시작 시 모든 적에게 약화 2", icon: [crystalI, "ice"] },
  key: { name: "황금 열쇠", desc: "상점 가격 25% 할인", icon: [keyI, null] },
  boots: { name: "바람의 별", desc: "매 턴 카드 1장 더 뽑기", icon: [starI, "teal"], rare: true },
  phoenix: { name: "불사조 깃털", desc: "쓰러지면 한 번, 체력 절반으로 되살아남", icon: [potionI, "orange"], rare: true },
  lantern: { name: "영혼 등불", desc: "매 턴 시작 시 방어도 3", icon: [potionI, "purple"] },
};
const ICONS = {};
function bakeIcon(id) {
  const [mod, ramp] = RELICS[id].icon, [w, h] = mod.meta.size, [ox, oy] = mod.meta.origin;
  const fx = createFx(mod, { x: ox, y: oy, seed: 3, ...(ramp ? { palette: RAMP[ramp] } : {}) });
  fx.update(0.35);
  const f = createFrame(w, h);
  fx.draw(f);
  const out = new Uint8ClampedArray(w * h * 4);
  composite(f, out, null);
  let x0 = w, y0 = h, x1 = 0, y1 = 0;
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (out[(y * w + x) * 4 + 3] > 60) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y); }
  const pad = 2, cw = x1 - x0 + 1 + pad * 2, ch = y1 - y0 + 1 + pad * 2, S = Math.max(cw, ch);
  const c = document.createElement("canvas");
  c.width = S; c.height = S;
  const id2 = new ImageData(w, h);
  id2.data.set(out);
  const tmp = document.createElement("canvas");
  tmp.width = w; tmp.height = h;
  tmp.getContext("2d").putImageData(id2, 0, 0);
  c.getContext("2d").drawImage(tmp, x0 - pad - Math.floor((S - cw) / 2), y0 - pad - Math.floor((S - ch) / 2), S, S, 0, 0, S, S);
  ICONS[id] = c.toDataURL();
}
const has = (id) => !!(R && R.relics && R.relics.includes(id));
const comboPer = () => (has("amulet") ? 2 : 1);
function gainRelic(id) {
  if (!R.relics.includes(id)) R.relics.push(id);
  floatAt(W / 2, 60, RELICS[id].name, "buff");
  snd("relic", 880, 0.3, "triangle", 0.06, 1.5);
  renderTop();
}
function relicPool(n, rare = false) {
  const pool = Object.keys(RELICS).filter((k) => !RELICS[k].start && !R.relics.includes(k) && (rare || !RELICS[k].rare || Math.random() < 0.3));
  return shuffle(pool).slice(0, n);
}
function relicHTML(id, big = false) {
  const r = RELICS[id];
  return `<button class="relic${big ? " big" : ""}" data-rid="${id}" title="${esc(r.name)}: ${esc(r.desc)}">${ICONS[id] ? `<img src="${ICONS[id]}" alt="">` : ""}${big ? `<b>${esc(r.name)}</b><span>${esc(r.desc)}</span>` : ""}</button>`;
}

// ---------- souls: what carries over between runs ----------

const META_UP = {
  hp: { name: "강인함", desc: "시작 최대 체력 +5", max: 5, cost: (l) => 15 + l * 10 },
  gold: { name: "유산", desc: "시작 골드 +40", max: 3, cost: (l) => 20 + l * 15 },
  choose: { name: "선택받은 자", desc: "시작할 때 유물 3개 중 1개를 고름", max: 1, cost: () => 50 },
  heal: { name: "모닥불 지기", desc: "모닥불 회복량 +10%", max: 3, cost: (l) => 20 + l * 15 },
};
let META = { souls: 0, hp: 0, gold: 0, choose: 0, heal: 0 };
try { META = { ...META, ...(JSON.parse(localStorage.getItem("rs-meta")) || {}) }; } catch {}
const saveMeta = () => { try { localStorage.setItem("rs-meta", JSON.stringify(META)); } catch {} };

// ---------- enemies ----------

const ENEMIES = {
  slime: { name: "산성 슬라임", mod: slimeC, hp: [11, 14], dy: 0, top: 30, moves: [{ t: "atk", d: 6 }, { t: "atk", d: 3, poison: 2, fx: "acid" }] },
  bat: { name: "흡혈 박쥐", mod: batC, hp: [7, 9], dy: -36, top: 58, moves: [{ t: "atk", d: 3, n: 2 }, { t: "atk", d: 5 }] },
  ghost: { name: "울보 유령", mod: ghostC, hp: [16, 19], dy: 0, top: 44, moves: [{ t: "atk", d: 7 }, { t: "curse", weak: 2 }] },
  snake: { name: "독뱀", mod: snakeC, hp: [13, 16], dy: 0, top: 30, flip: true, moves: [{ t: "atk", d: 4, poison: 3 }, { t: "def", b: 6 }] },
  eye: { name: "감시자의 눈", mod: eyeC, hp: [20, 24], dy: 0, top: 78, moves: [{ t: "atk", d: 9, fx: "zap" }, { t: "curse", vuln: 2 }] },
  frog: { name: "늪 개구리", mod: frogC, hp: [14, 17], dy: 0, top: 34, flip: true, moves: [{ t: "atk", d: 5 }, { t: "buff", str: 2 }] },
  jelly: { name: "유령 해파리", mod: jellyC, hp: [12, 15], dy: -46, top: 84, moves: [{ t: "atk", d: 2, n: 3, fx: "zap" }, { t: "def", b: 8 }] },
  skull: { name: "불타는 해골", mod: skullC, hp: [40, 46], dy: 0, top: 84, elite: true, moves: [{ t: "atk", d: 11, fx: "breath" }, { t: "buff", str: 3 }, { t: "atk", d: 6, n: 2 }] },
  wisp: { name: "도깨비불", mod: wispC, hp: [34, 38], dy: 0, top: 70, elite: true, moves: [{ t: "atk", d: 4, n: 3, fx: "zap" }, { t: "curse", weak: 2, vuln: 2 }, { t: "def", b: 12 }] },
  boss: { name: "해골 군주", mod: skullC, hp: [130, 130], dy: 0, top: 150, scale: 2, boss: true, opts: { palette: ["#1a0a2e", "#3b1269", "#6a22b0", "#9b45e6", "#c27bff", "#e2b8ff", "#ffffff"] },
    moves: [{ t: "atk", d: 14, fx: "breath" }, { t: "def", b: 14, str: 3 }, { t: "atk", d: 6, n: 3 }, { t: "curse", vuln: 2, weak: 2 }], seq: true },
};
const ENCOUNTERS = {
  easy: [["slime"], ["bat", "bat"], ["snake"], ["slime", "bat"]],
  mid: [["ghost", "bat"], ["eye"], ["slime", "slime", "bat"], ["snake", "frog"], ["jelly", "ghost"], ["eye", "bat"], ["frog", "frog"]],
  elite: [["skull"], ["wisp", "bat"], ["skull", "bat"]],
  boss: [["boss"]],
};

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
let shakeT = 0, shakeA = 0, ambient = null, fire = null;

function newRun() {
  const max = 72 + META.hp * 5;
  R = { hp: max, max, floor: 0, deck: [], uid: 1, path: [], wins: 0, elites: 0, gold: 40 + META.gold * 40, relics: ["ember"], revived: false, phoenix: false };
  for (const id of ["strike", "strike", "strike", "strike", "strike", "defend", "defend", "defend", "defend", "double"]) R.deck.push({ id, up: false, uid: R.uid++ });
  R.path = makePath();
}
function makePath() {
  // ten floors; each offers a choice of rooms
  const P = [];
  for (let f = 1; f <= 10; f++) {
    if (f === 10) { P.push(["boss"]); continue; }
    if (f === 1) { P.push(["fight", "fight"]); continue; }
    const o = new Set();
    if (f === 5) o.add("treasure");
    if (f === 9) o.add("rest");
    const W8 = { fight: 40, event: 22, elite: f >= 3 ? 14 : 0, shop: f >= 3 ? 11 : 0, rest: f >= 4 ? 10 : 0, treasure: f >= 3 && f !== 5 ? 5 : 0 };
    const want = f >= 3 && Math.random() < 0.45 ? 3 : 2;
    let guard = 0;
    while (o.size < want && guard++ < 50) {
      let r = Math.random() * Object.values(W8).reduce((a, b) => a + b, 0);
      for (const [k, w] of Object.entries(W8)) if ((r -= w) <= 0) { o.add(k); break; }
    }
    if (!o.has("fight") && !o.has("elite") && Math.random() < 0.6) o.add("fight");
    P.push([...o]);
  }
  return P;
}

// ---------- battle ----------

function startBattle(kind) {
  const f = R.floor;
  const pool = kind === "boss" ? ENCOUNTERS.boss : kind === "elite" ? ENCOUNTERS.elite : f <= 3 ? ENCOUNTERS.easy : ENCOUNTERS.mid;
  const ids = pick(pool), xs = SLOTS[ids.length];
  buildBG(kind === "boss" ? 2 : f >= 5 ? 1 : 0);
  B = {
    kind, turn: 0, energy: 3, maxE: 3, busy: true, sel: null, combo: 0, first: true, gold: 0,
    hero: { block: 0, str: 0, weak: 0, vuln: 0, poison: 0 },
    draw: shuffle(R.deck.map((c) => ({ ...c }))), hand: [], discard: [], exhaust: [],
    enemies: ids.map((id, i) => makeEnemy(id, xs[i], f)),
  };
  hero.x = hero.tx = HOME; hero.dead = false; hero.act = null;
  fxs = [];
  scene = "battle";
  showScreen(null);
  $("hud").hidden = false;
  if (has("ruby")) B.hero.str += 1;
  if (has("frost")) for (const e of B.enemies) e.weak += 2;
  buildEnemyUI();
  renderAll();
  updateCombo();
  (async () => {
    await sleep(0.5);
    if (kind === "boss") banner("해골 군주");
    else if (kind === "elite") banner("강적 등장");
    await playerTurn();
  })();
}
function makeEnemy(id, x, floor) {
  const D = ENEMIES[id], hpK = D.boss ? 1 : 1 + floor * 0.06, hp = Math.round(ri(D.hp[0], D.hp[1]) * hpK);
  const e = { id, D, x, y: FLOOR + D.dy, hp, max: hp, block: 0, str: 0, weak: 0, vuln: 0, poison: 0, lx: 0, ltx: 0, flash: 0, skin: 0, skinT: 0, dead: false, fade: 1, mi: 0, uid: Math.random() };
  e.fx = createFx(D.mod, { x: D.mod.meta.origin[0], y: D.mod.meta.origin[1], flip: !!D.flip, seed: ri(1, 99), ...(D.opts || {}) });
  e.fx.update(rnd(0, 2));
  e.f = createFrame(D.mod.meta.size[0], D.mod.meta.size[1]);
  e.mi = D.seq ? 0 : ri(0, D.moves.length - 1);
  e.intent = D.moves[e.mi];
  return e;
}
const alive = () => B.enemies.filter((e) => !e.dead);

async function playerTurn() {
  if (!B || scene !== "battle") return;
  B.turn++;
  B.hero.block = 0;
  B.energy = B.maxE + (B.turn === 1 && has("orb") ? 2 : 0);
  B.combo = 0;
  B.first = true;
  updateCombo();
  if (B.turn === 1 && has("quartz")) gainBlock(10);
  if (has("lantern")) gainBlock(3);
  if (B.hero.poison > 0) {
    await sleep(0.2);
    hurtHero(B.hero.poison, true);
    B.hero.poison--;
    if (R.hp <= 0) return die();
  }
  await drawCards(5 + (has("boots") ? 1 : 0));
  B.busy = false;
  renderAll();
}
async function drawCards(n) {
  for (let i = 0; i < n; i++) {
    if (!B.draw.length) {
      if (!B.discard.length) break;
      B.draw = shuffle(B.discard);
      B.discard = [];
      floatAt(HOME, FLOOR - 70, "덱을 섞었다", "info");
    }
    if (B.hand.length >= 10) break;
    B.hand.push(B.draw.pop());
    snd("draw", 520 + i * 40, 0.05, "triangle", 0.03);
    renderHand(true);
    await sleep(0.07);
  }
  renderAll();
}

function canPlay(inst) {
  return B && !B.busy && stat(inst).cost <= B.energy;
}
async function playCard(uid, target) {
  const idx = B.hand.findIndex((c) => c.uid === uid);
  if (idx < 0) return;
  const inst = B.hand[idx], c = stat(inst);
  if (!canPlay(inst)) return;
  if (c.needsTarget && !target) target = alive()[0];
  B.busy = true;
  B.sel = null;
  B.energy -= c.cost;
  B.hand.splice(idx, 1);
  renderAll();
  snd("play", 300, 0.08, "triangle", 0.04, 1.6);
  await performCard(c, target);
  B.combo += 1 + (c.comboAdd || 0);
  updateCombo(true);
  (c.exhaust ? B.exhaust : B.discard).push(inst);
  if (c.block) gainBlock(c.block);
  if (c.str) { B.hero.str += c.str; floatAt(hero.x, FLOOR - 64, `힘 +${c.str}`, "buff"); }
  if (c.energy) { B.energy += c.energy; floatAt(hero.x, FLOOR - 64, `에너지 +${c.energy}`, "buff"); }
  if (c.heal && !c.d) healHero(c.heal);
  if (c.draw) await drawCards(c.draw);
  renderAll();
  if (!alive().length) return winBattle();
  B.busy = false;
  renderAll();
}

function gainBlock(n) {
  B.hero.block += n;
  floatAt(HOME, FLOOR - 58, `+${n}`, "block");
  snd("block", 700, 0.12, "sine", 0.05, 0.6);
}
function healHero(n) {
  const before = R.hp;
  R.hp = Math.min(R.max, R.hp + n);
  if (R.hp > before) floatAt(hero.x, FLOOR - 60, `+${R.hp - before}`, "heal");
  snd("heal", 660, 0.25, "triangle", 0.05, 1.5);
}

// play the move: the hero steps in, acts it out, and every landed hit deals its share
async function performCard(c, target) {
  const mod = c.fx, a = mod.act ?? {}, tgs = a.targets ?? (a.target ? [a.target] : []), loop = !!mod.meta.loop;
  const al = alive();
  let ox = HOME;
  if (tgs.length) {
    const anchor = c.needsTarget ? target : c.chain ? al[0] : al[Math.floor((al.length - 1) / 2)];
    ox = Math.round((anchor ?? al[0]).x - tgs[0].x);
    ox = Math.max(36, Math.min(ox, 250));
  }
  // step in
  if (Math.abs(ox - hero.x) > 4) {
    hero.tx = ox;
    hero.ghost = 0.3;
    await until(() => Math.abs(hero.x - ox) < 1.5);
    hero.x = ox;
  }
  const act = createAct(mod, { x: ox, y: FLOOR, seed: ri(1, 99) });
  const landed = (a.hits ?? []).filter((h) => h.target !== false);
  const ctx = { combo: B.combo || 0, crit: false };
  if (c.d && B.enemies && B.kind !== "demo") {
    ctx.crit = (has("star") && B.first) || Math.random() < 0.1 + (has("lens") ? 0.15 : 0);
    B.first = false;
  }
  let hi = 0;
  act.onHit = (h) => {
    if (h.shake) shake(h.shake, (h.amp ?? 2) * 0.8);
    if (h.target === false || !c.d) return;
    const k = hi++;
    let who;
    if (c.aoe) who = alive();
    else if (c.chain) { const order = alive().sort((p, q) => p.x - q.x); who = [order[h.at ?? k]].filter(Boolean); }
    else if (c.random) who = [pick(alive())].filter(Boolean);
    else who = [target && !target.dead ? target : alive()[0]].filter(Boolean);
    if (c.n === 1 && k > 0 && !c.chain) return;
    for (const e of who) hitEnemy(e, c, h, k === 0 || c.random, ctx);
  };
  hero.act = act;
  const lastHit = landed.length ? landed[landed.length - 1].t : null;
  const span = actSpan(mod);
  const detach = loop ? 1.0 : lastHit !== null ? Math.min(span.to, lastHit + 0.55) : span.to;
  await until(() => act.t >= detach || (!loop && act.done()));
  // effects with no landed hits (or loops) resolve their damage now
  if (c.d && !landed.length) for (const e of c.aoe ? alive() : [target ?? alive()[0]].filter(Boolean)) hitEnemy(e, c, {}, true, ctx);
  if (c.heal && c.d) healHero(c.heal);
  hero.act = null;
  if (loop) act.stop();
  if (!act.done()) fxs.push({ update: (dt) => act.update(dt), draw: (f) => act.draw(f, { body: false, target: false }), done: () => act.done() || (loop && act.t > 2.2) });
  hero.x = ox;
  hero.tx = HOME;
}

function hitEnemy(e, c, h, first = true, ctx = { combo: 0, crit: false }) {
  if (e.dead) return;
  let d = c.d + B.hero.str + ctx.combo * (comboPer() + (c.comboK || 0));
  if (B.hero.weak) d *= 0.75;
  if (e.vuln) d *= 1.5;
  if (ctx.crit) d *= 1.5;
  d = Math.max(0, Math.floor(d));
  if (ctx.crit && first) {
    addFx(critFx, e.x - 4, e.y - Math.min(40, e.D.top * 0.5), {});
    floatAt(e.x, e.y - e.D.top - 14, "치명타!", "critlabel");
    shake(0.2, 3);
    snd("crit", 900, 0.18, "square", 0.05, 0.4);
  }
  const blocked = Math.min(e.block, d);
  e.block -= blocked;
  const dmg = d - blocked;
  e.hp -= dmg;
  e.flash = 0.09;
  e.lx += (h.push ?? 1) * 7 * (e.D.boss ? 0.3 : 1);
  if (h.skin && SKIN[h.skin]) { e.skin = SKIN[h.skin]; e.skinT = 0.6; }
  floatAt(e.x, e.y - e.D.top + 8, dmg ? String(dmg) : "막힘", ctx.crit || dmg >= 20 ? "crit" : blocked && !dmg ? "blocked" : "dmg");
  snd("hit", 160 + Math.random() * 60, 0.09, "square", 0.05, 0.5);
  noise(0.08, 0.05);
  if (first && c.vuln) e.vuln += c.vuln;
  if (first && c.weak) e.weak += c.weak;
  if (first && c.poison) e.poison += c.poison + (has("venom") ? 2 : 0);
  if (e.hp <= 0) killEnemy(e);
  renderEnemies();
}
const SKIN = { ice: hex("#a8e8ff"), char: hex("#1a0c0e"), shock: hex("#8fd6ff"), holy: hex("#fff4c0"), shadow: hex("#3a1a70"), poison: hex("#58c43a"), red: hex("#ff2040") };

function killEnemy(e) {
  e.hp = 0;
  e.dead = true;
  e.dying = 0.35;
  const s = e.D.scale || 1;
  addFx(poofFx, e.x, FLOOR - 4, { scale: s });
  snd("die", 240, 0.3, "sawtooth", 0.05, 0.3);
  if (B.kind === "demo") return;
  addFx(coinDropFx, e.x, FLOOR, {});
  const g = Math.round((e.D.boss ? 60 : e.D.elite ? ri(18, 26) : ri(6, 11)) * (has("purse") ? 1.5 : 1));
  B.gold += g;
  floatAt(e.x, FLOOR - 20, `+${g}G`, "gold");
  if (has("fang")) healHero(3);
  // the last one falls in slow motion
  if (!alive().length) { slowT = 0.9; snd("final", 120, 0.6, "sawtooth", 0.06, 0.3); }
}

async function endTurn() {
  if (!B || B.busy) return;
  B.busy = true;
  B.sel = null;
  for (const c of B.hand) B.discard.push(c);
  B.hand = [];
  if (B.hero.weak) B.hero.weak--;
  if (B.hero.vuln) B.hero.vuln--;
  renderAll();
  await sleep(0.25);
  for (const e of alive()) {
    e.block = 0;
    if (e.poison > 0) {
      e.hp -= e.poison;
      floatAt(e.x, e.y - e.D.top + 8, String(e.poison), "poison");
      e.poison--;
      e.skin = SKIN.poison; e.skinT = 0.5;
      if (e.hp <= 0) { killEnemy(e); renderEnemies(); continue; }
      await sleep(0.25);
    }
  }
  if (!alive().length) return winBattle();
  for (const e of alive()) {
    await enemyAct(e);
    if (!alive().length) return winBattle();
    if (R.hp <= 0) return die();
    if (e.weak) e.weak--;
    if (e.vuln) e.vuln--;
    // next intent
    e.mi = e.D.seq ? (e.mi + 1) % e.D.moves.length : (Math.random() < 0.65 ? (e.mi + 1) % e.D.moves.length : ri(0, e.D.moves.length - 1));
    e.intent = e.D.moves[e.mi];
    renderEnemies();
    await sleep(0.15);
  }
  await playerTurn();
}

async function enemyAct(e) {
  const m = e.intent;
  if (m.t === "atk") {
    for (let i = 0; i < (m.n || 1); i++) {
      if (e.dead) return;
      e.ltx = -(e.x - HOME - 40) * (m.fx === "breath" || m.fx === "zap" ? 0.08 : 0.32);
      await sleep(0.13);
      let d = m.d + e.str;
      if (e.weak) d *= 0.75;
      if (B.hero.vuln) d *= 1.5;
      d = Math.floor(d);
      if (m.fx === "acid") addFx(acidFx, HOME + 4, FLOOR, { scale: 1 });
      else if (m.fx === "zap") addFx(zapFx, HOME + 4, FLOOR - 22, { flip: true });
      else if (m.fx === "breath") addFx(breathFx, e.x - 18 * (e.D.scale || 1), FLOOR - 40 * (e.D.scale || 1), { flip: true, life: 0.7 });
      addFx(d >= 12 ? critFx : bluntFx, HOME + 2, FLOOR - 22, { flip: true });
      hurtHero(d);
      if (has("thorns") && !e.dead) {
        e.hp -= 3; e.flash = 0.08;
        floatAt(e.x, e.y - e.D.top + 8, "3", "dmg");
        if (e.hp <= 0) { killEnemy(e); renderEnemies(); e.ltx = 0; if (!alive().length) return; }
      }
      if (m.poison) { B.hero.poison += m.poison; floatAt(HOME, FLOOR - 74, `독 ${m.poison}`, "poison"); }
      e.ltx = 0;
      await sleep(m.n > 1 ? 0.22 : 0.35);
      if (R.hp <= 0) return;
    }
  } else if (m.t === "def") {
    e.block += m.b;
    floatAt(e.x, e.y - e.D.top + 8, `+${m.b}`, "block");
    snd("eblock", 500, 0.15, "sine", 0.04, 0.7);
    if (m.str) { e.str += m.str; floatAt(e.x, e.y - e.D.top - 6, `힘 +${m.str}`, "buff"); }
    e.skin = SKIN.ice; e.skinT = 0.3;
    await sleep(0.5);
  } else if (m.t === "buff") {
    e.str += m.str;
    e.skin = SKIN.red; e.skinT = 0.5;
    floatAt(e.x, e.y - e.D.top + 8, `힘 +${m.str}`, "buff");
    snd("buff", 220, 0.3, "sawtooth", 0.04, 1.6);
    await sleep(0.6);
  } else if (m.t === "curse") {
    addFx(curseFx, HOME, FLOOR, {});
    snd("curse", 180, 0.5, "sawtooth", 0.04, 0.5);
    await sleep(0.7);
    if (m.weak) { B.hero.weak += m.weak; floatAt(HOME, FLOOR - 70, `약화 ${m.weak}`, "debuff"); }
    if (m.vuln) { B.hero.vuln += m.vuln; floatAt(HOME, FLOOR - 82, `취약 ${m.vuln}`, "debuff"); }
    await sleep(0.4);
  }
  renderAll();
}

function hurtHero(d, poison = false) {
  let dmg = d;
  if (!poison) {
    const bl = Math.min(B.hero.block, d);
    B.hero.block -= bl;
    dmg = d - bl;
    if (bl && !dmg) { floatAt(HOME, FLOOR - 58, "막음", "blocked"); snd("tink", 1200, 0.1, "square", 0.04, 0.8); renderAll(); return; }
  }
  R.hp = Math.max(0, R.hp - dmg);
  hero.hurtT = 0.35;
  hero.flash = 0.09;
  shake(0.25, 2.5);
  floatAt(HOME, FLOOR - 58, String(dmg), poison ? "poison" : "hurt");
  snd("hurt", 120, 0.2, "square", 0.06, 0.6);
  noise(0.12, 0.07);
  $("stage").classList.remove("ouch");
  void $("stage").offsetWidth;
  $("stage").classList.add("ouch");
  renderAll();
}

async function winBattle() {
  B.busy = true;
  renderAll();
  await sleep(0.8);
  addFx(levelFx, HOME, FLOOR, {});
  snd("win", 523, 0.2, "triangle", 0.06, 1.5);
  setTimeout(() => snd("win2", 784, 0.3, "triangle", 0.06, 1.5), 140);
  await sleep(1.1);
  R.wins++;
  if (has("ember")) healHero(6);
  R.gold += B.gold;
  if (B.kind === "boss") return victory();
  let relic = null;
  if (B.kind === "elite") { R.elites++; R.max += 6; R.hp += 6; relic = relicPool(1)[0]; if (relic) R.relics.push(relic); }
  showReward(B.kind === "elite", B.gold, relic);
}

async function die() {
  B.busy = true;
  if (has("phoenix") && !R.phoenix) {
    R.phoenix = true;
    await sleep(0.3);
    R.hp = Math.round(R.max * 0.5);
    addFx(levelFx, HOME, FLOOR, {});
    banner("불사조의 가호");
    snd("phoenix", 440, 0.6, "triangle", 0.07, 2);
    floatAt(HOME, FLOOR - 60, `+${R.hp}`, "heal");
    renderAll();
    await sleep(0.8);
    if (B.enemies.some((e) => !e.dead)) { B.busy = false; return playerTurn(); }
    return;
  }
  hero.dead = true;
  const act = createAct(dissolveFx, { x: hero.x, y: FLOOR, seed: 4 });
  hero.act = act;
  snd("dead", 200, 1.2, "sawtooth", 0.06, 0.2);
  await sleep(2.2);
  hero.act = null;
  saveBest();
  const souls = earnSouls(false);
  $("overinfo").innerHTML = `<div><span>도달한 층</span><b>${R.floor} / 10</b></div><div><span>승리한 전투</span><b>${R.wins}</b></div><div><span>얻은 영혼</span><b class="soul">+${souls}</b></div>`;
  $("revive").hidden = !!R.revived;
  showScreen("over");
}

// ---------- stage fx helpers ----------

function addFx(mod, x, y, o = {}) {
  const fx = createFx(mod, { x, y, flip: !!o.flip, seed: ri(1, 99) });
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
function shake(t, a) { shakeT = Math.max(shakeT, t); shakeA = Math.max(shakeA * (shakeT > 0 ? 1 : 0), a); }

// ---------- update + draw ----------

let heroT = 0;
function update(dt) {
  tickWaits(dt);
  const frozen = hero.act && hero.act.frozen;
  heroT += dt;
  // hero sliding between home and where a move needs him
  const dx = hero.tx - hero.x;
  if (Math.abs(dx) > 0.5) hero.x += Math.sign(dx) * Math.min(Math.abs(dx), dt * 620);
  else hero.x = hero.tx;
  if (hero.act) hero.act.update(dt * 1.15);
  hero.hurtT -= dt; hero.flash -= dt; hero.ghost -= dt;
  if (!frozen && B) for (const e of B.enemies) {
    e.fx.update(dt);
    e.lx += (e.ltx - e.lx) * Math.min(1, dt * 18);
    e.flash -= dt;
    e.skinT -= dt;
    if (e.dead) e.fade = Math.max(0, e.fade - dt * 3);
  }
  if (!frozen) for (const f of fxs) f.update(dt);
  fxs = fxs.filter((f) => !f.done());
  if (ambient) ambient.update(dt);
  if (fire) fire.update(dt);
  if (shakeT > 0) shakeT -= dt;
}

function drawHero(f) {
  if (hero.act) {
    hero.act.draw(f, { target: false });
    return;
  }
  if (hero.dead) return;
  const breathe = Math.floor(heroT * 2.5) & 1;
  let q = { ...READY, crouch: READY.crouch + breathe, fy: READY.fy + breathe, by: READY.by + breathe };
  const moving = Math.abs(hero.tx - hero.x) > 1;
  if (moving) q = { ...q, lean: 4, crouch: 5, ffx: 10, fbx: -9, ghost: true };
  if (hero.hurtT > 0) q = { ...q, lean: -5, crouch: 4, fx: 4, fy: -27, bx: 2, by: -25, hx: -2, ffx: 4, fbx: -9 };
  if (scene === "rest") q = { ...q, crouch: 9, fx: 8, fy: -10, bx: 10, by: -12, ffx: 6, fbx: -6 };
  const r = posed(q), bx = Math.round(hero.x), by = FLOOR, C = f.color;
  // a soft shadow
  for (let x = -10; x <= 10; x++) { const i = by * W + bx + x; if (i >= 0 && i < C.length) C[i] = (C[i] & 0xffffff) | (110 << 24); }
  const flash = hero.flash > 0;
  for (let i = 0; i < r.n; i++) {
    const px = bx + r.xs[i], py = by + r.ys[i];
    if (px < 0 || py < 0 || px >= W || py >= H) continue;
    C[py * W + px] = flash ? 0xffffffff : r.color[i];
  }
}

function draw() {
  clearFrame(frame);
  if (ambient) ambient.draw(frame);
  // enemies
  if (B && scene === "battle") for (const e of B.enemies) {
    if (e.fade <= 0) continue;
    clearFrame(e.f);
    e.fx.draw(e.f);
    const s = e.D.scale || 1, [ox, oy] = e.D.mod.meta.origin;
    const tint = e.flash > 0 ? 0xffffffff : e.skinT > 0 ? e.skin : 0, tk = e.flash > 0 ? 0.85 : e.skinT > 0 ? 0.55 * Math.min(1, e.skinT / 0.3) : 0;
    blit(e.f, frame, Math.round(e.x + e.lx - ox * s), Math.round(e.y - oy * s), s, tint, tk, e.fade);
  }
  if (fire) fire.draw(frame);
  // the hero on his own layer, dressed, then laid over the scene
  clearFrame(heroLayer);
  drawHero(heroLayer);
  dress(heroLayer);
  merge(heroLayer, frame);
  for (const f of fxs) f.draw(frame);
  composite(frame, img.data, BG);
  let sx = 0, sy = 0;
  if (shakeT > 0) { sx = Math.round(rnd(-shakeA, shakeA)); sy = Math.round(rnd(-shakeA, shakeA) * 0.6); }
  const as = hero.act ? hero.act.shake : [0, 0];
  sx += as[0]; sy += as[1];
  if (sx || sy) { ctx.fillStyle = "#000"; ctx.fillRect(0, 0, W, H); }
  ctx.putImageData(img, sx, sy);
  positionEnemyUI();
}

// ---------- UI ----------

function showScreen(id) {
  for (const s of document.querySelectorAll(".screen")) s.hidden = s.id !== id;
  if (id) $("combo").hidden = true;
}
function banner(text) {
  const b = $("banner");
  b.textContent = text;
  b.classList.remove("go"); void b.offsetWidth; b.classList.add("go");
}
function floatAt(x, y, text, cls) {
  const el = document.createElement("div");
  el.className = "float " + cls;
  el.textContent = text;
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
};
function intentHTML(e) {
  const m = e.intent;
  if (m.t === "atk") {
    let d = m.d + e.str;
    if (e.weak) d *= 0.75;
    if (B.hero.vuln) d *= 1.5;
    d = Math.floor(d);
    return `<span class="intent atk">${ICON.atk}<b>${d}${m.n > 1 ? `×${m.n}` : ""}</b></span>`;
  }
  if (m.t === "def") return `<span class="intent def">${ICON.def}<b>${m.b}</b></span>`;
  if (m.t === "buff") return `<span class="intent buff">${ICON.buff}</span>`;
  return `<span class="intent curse">${ICON.curse}</span>`;
}
function chips(s) {
  const o = [];
  if (s.str) o.push(`<span class="chip str">힘 ${s.str}</span>`);
  if (s.vuln) o.push(`<span class="chip vuln">취약 ${s.vuln}</span>`);
  if (s.weak) o.push(`<span class="chip weak">약화 ${s.weak}</span>`);
  if (s.poison) o.push(`<span class="chip poison">독 ${s.poison}</span>`);
  return o.join("");
}
function buildEnemyUI() {
  $("eui").innerHTML = B.enemies.map((e, i) => `
    <div class="eu" data-i="${i}">
      <button class="hitbox" aria-label="${esc(e.D.name)} 선택"></button>
      <div class="top"><div class="int"></div></div>
      <div class="bot">
        <div class="bar"><i></i><span></span><em class="blk"></em></div>
        <div class="nm">${esc(e.D.name)}</div>
        <div class="chips"></div>
      </div>
    </div>`).join("");
  renderEnemies();
}
function positionEnemyUI() {
  if (!B) return;
  const els = $("eui").children;
  B.enemies.forEach((e, i) => {
    const el = els[i];
    if (!el) return;
    const s = e.D.scale || 1;
    el.style.left = ((e.x + e.lx) / W) * 100 + "%";
    el.style.setProperty("--top", ((FLOOR - e.D.top * s + (e.D.boss ? 30 : 0)) / H) * 100 + "%");
  });
  $("heroui").style.left = (hero.x / W) * 100 + "%";
}
function renderEnemies() {
  if (!B) return;
  const els = $("eui").children;
  B.enemies.forEach((e, i) => {
    const el = els[i];
    if (!el) return;
    el.classList.toggle("dead", e.dead);
    el.classList.toggle("targetable", !!(B.sel && !e.dead && stat(B.sel).needsTarget));
    el.querySelector(".int").innerHTML = e.dead ? "" : intentHTML(e);
    el.querySelector(".bar i").style.width = (Math.max(0, e.hp) / e.max) * 100 + "%";
    el.querySelector(".bar span").textContent = `${Math.max(0, e.hp)}/${e.max}`;
    const blk = el.querySelector(".blk");
    blk.textContent = e.block || "";
    blk.hidden = !e.block;
    el.querySelector(".chips").innerHTML = chips(e);
  });
}
$("eui").addEventListener("click", (ev) => {
  const el = ev.target.closest(".eu");
  if (!el || !B || !B.sel) return;
  const e = B.enemies[+el.dataset.i];
  if (e.dead) return;
  const uid = B.sel.uid;
  B.sel = null;
  playCard(uid, e);
});

function renderTop() {
  $("hp").textContent = `${R.hp}/${R.max}`;
  $("hpfill").style.width = (R.hp / R.max) * 100 + "%";
  $("floor").textContent = `${Math.max(1, R.floor)}층`;
  $("deckn").textContent = R.deck.length;
  $("gold").textContent = R.gold ?? 0;
  const rs = (R.relics || []).join();
  if ($("relics").dataset.sig !== rs + Object.keys(ICONS).length) { $("relics").dataset.sig = rs + Object.keys(ICONS).length; $("relics").innerHTML = (R.relics || []).map((id) => relicHTML(id)).join(""); }
  const bar = $("pathbar");
  bar.innerHTML = R.path.map((_, i) => `<i class="${i + 1 < R.floor ? "done" : i + 1 === R.floor ? "now" : ""} ${i === 9 ? "boss" : ""}"></i>`).join("");
}
function renderHero() {
  $("heroui").hidden = !(B && scene === "battle" && !demo);
  if (!B) return;
  $("hblk").textContent = B.hero.block || "";
  $("hblk").hidden = !B.hero.block;
  $("hchips").innerHTML = chips(B.hero);
  $("hhp").textContent = `${R.hp}/${R.max}`;
  $("hhpfill").style.width = (R.hp / R.max) * 100 + "%";
}
let handSig = "";
function cardHTML(inst, i, live) {
  const c = stat(inst), playable = !live || canPlay(inst), mid = live && B ? (B.hand.length - 1) / 2 : i;
  return `<button class="card r${c.rar} ${c.kind === "공격" ? "atk" : c.kind === "능력" ? "pow" : "skl"} ${playable ? "" : "off"} ${B && B.sel && B.sel.uid === inst.uid ? "sel" : ""}" data-uid="${inst.uid}" style="--i:${i};--r:${i - mid};--a:${Math.abs(i - mid)}">
    <span class="cost">${c.cost}</span>
    <span class="art">${ART[c.id] ? `<img src="${ART[c.id]}" alt="">` : ""}</span>
    <span class="name">${esc(c.name)}</span>
    <span class="kind">${c.kind}</span>
    <span class="txt">${cardText(inst, live)}</span>
  </button>`;
}
function renderHand(force) {
  if (!B) return;
  const n = B.hand.length;
  const sig = B.hand.map((c) => c.uid + (canPlay(c) ? "y" : "n")).join() + "|" + (B.sel?.uid ?? "") + "|" + B.hero.str + B.hero.weak + "|" + Object.keys(ART).length;
  if (sig === handSig && !force) return;
  handSig = sig;
  const hand = $("hand");
  hand.innerHTML = B.hand.map((c, i) => cardHTML(c, i, true)).join("");
  const first = hand.firstElementChild;
  if (first && n > 1) {
    const cw = first.offsetWidth, avail = hand.clientWidth - 28;
    hand.style.setProperty("--ov", Math.max(-8, (n * cw - avail) / (n - 1)) + "px");
  }
}
function renderAll() {
  if (!R) return;
  renderTop();
  if (B && scene === "battle") {
    renderHero();
    renderHand();
    renderEnemies();
    $("energy").textContent = `${B.energy}/${B.maxE}`;
    $("energy").classList.toggle("empty", B.energy === 0);
    $("drawn").textContent = B.draw.length;
    $("discn").textContent = B.discard.length;
    $("endturn").disabled = B.busy;
    $("hint").textContent = B.sel ? "대상을 고르세요" : B.busy ? "" : "카드를 눌러 사용";
  }
}
$("hand").addEventListener("click", (ev) => {
  const el = ev.target.closest(".card");
  if (!el || !B || B.busy) return;
  const uid = +el.dataset.uid, inst = B.hand.find((c) => c.uid === uid);
  if (!inst) return;
  if (!canPlay(inst)) { el.classList.remove("nope"); void el.offsetWidth; el.classList.add("nope"); floatAt(HOME, FLOOR - 90, "에너지가 부족해요", "info"); return; }
  const c = stat(inst);
  if (c.needsTarget && alive().length > 1) {
    B.sel = B.sel && B.sel.uid === uid ? null : inst;
    renderAll();
    return;
  }
  playCard(uid, c.needsTarget ? alive()[0] : null);
});
$("endturn").addEventListener("click", endTurn);
addEventListener("keydown", (e) => {
  if (scene === "battle" && B && !B.busy) {
    if (e.key === "e" || e.key === "E") endTurn();
    if (e.key === "Escape") { B.sel = null; renderAll(); }
    const k = "1234567890".indexOf(e.key);
    if (k >= 0 && B.hand[k]) $("hand").children[k]?.click();
  }
});

// ---------- between battles ----------

const ROOM = {
  fight: { name: "전투", desc: "평범한 괴물들", cls: "fight" },
  elite: { name: "강적", desc: "위험하지만 좋은 보상, 최대 체력 +6", cls: "elite" },
  rest: { name: "모닥불", desc: "쉬거나 카드를 강화", cls: "rest" },
  shop: { name: "상점", desc: "골드로 카드와 유물을 산다", cls: "shop" },
  treasure: { name: "보물", desc: "유물 하나를 고른다", cls: "treasure" },
  event: { name: "???", desc: "무슨 일이 생길지 모른다", cls: "event" },
  boss: { name: "해골 군주", desc: "탑의 꼭대기", cls: "boss" },
};
function showPath() {
  scene = "path";
  $("heroui").hidden = true;
  B = null;
  fxs = [];
  $("hud").hidden = true;
  buildBG(R.floor >= 5 ? 1 : 0);
  const next = R.floor + 1, opts = R.path[next - 1];
  $("pathtitle").textContent = next === 10 ? "마지막 층" : `${next}층, 어디로 갈까?`;
  $("rooms").innerHTML = opts.map((k, i) => `<button class="room ${ROOM[k].cls}" data-k="${k}" style="--d:${i * 0.06}s"><b>${ROOM[k].name}</b><span>${ROOM[k].desc}</span></button>`).join("");
  renderTop();
  $("top").hidden = false;
  showScreen("path");
}
$("rooms").addEventListener("click", (e) => {
  const b = e.target.closest(".room");
  if (!b) return;
  R.floor++;
  const k = b.dataset.k;
  snd("go", 440, 0.12, "triangle", 0.05, 1.5);
  if (k === "rest") showRest();
  else if (k === "shop") showShop();
  else if (k === "treasure") showTreasure();
  else if (k === "event") showEvent();
  else startBattle(k);
});

function rewardChoices(elite) {
  const pool = Object.values(CARDS).filter((c) => c.rar > 0);
  if (elite === "shop") return pool;
  const out = [];
  while (out.length < 3) {
    const r = Math.random(), want = elite ? (r < 0.25 ? 3 : r < 0.75 ? 2 : 1) : r < 0.06 ? 3 : r < 0.4 ? 2 : 1;
    const opts = pool.filter((c) => c.rar === want && !out.includes(c.id));
    if (opts.length) out.push(pick(opts).id);
  }
  return out;
}
function showReward(elite, gold = 0, relic = null) {
  scene = "reward";
  $("heroui").hidden = true;
  $("hud").hidden = true;
  const ids = rewardChoices(elite);
  $("rewardcards").innerHTML = ids.map((id, i) => cardHTML({ id, up: false, uid: -1 - i }, i, false)).join("");
  $("rewardcards").querySelectorAll(".card").forEach((el, i) => (el.dataset.id = ids[i]));
  $("rewardloot").innerHTML = `<span class="loot gold">+${gold} 골드</span>${relic ? relicHTML(relic, true) : ""}`;
  renderTop();
  showScreen("reward");
}
$("rewardcards").addEventListener("click", (e) => {
  const el = e.target.closest(".card");
  if (!el) return;
  R.deck.push({ id: el.dataset.id, up: false, uid: R.uid++ });
  snd("take", 660, 0.15, "triangle", 0.05, 1.5);
  showPath();
});
$("skip").addEventListener("click", showPath);

function showRest() {
  scene = "rest";
  $("heroui").hidden = true;
  B = null;
  fxs = [];
  hero.x = hero.tx = HOME + 40;
  fire = createFx(campfireFx, { x: HOME + 92, y: FLOOR, seed: 2 });
  const heal = Math.round(R.max * (0.3 + META.heal * 0.1));
  $("resttext").textContent = `체력 ${heal} 회복하거나, 카드 한 장을 강화할 수 있어요.`;
  $("restheal").textContent = `쉬기 (+${heal})`;
  $("restheal").onclick = () => { healHero(heal); R.hp = Math.min(R.max, R.hp); leaveRest(); };
  $("upgrades").hidden = true;
  renderTop();
  $("top").hidden = false;
  showScreen("rest");
}
$("restup").addEventListener("click", () => {
  const list = R.deck.filter((c) => !c.up);
  $("upgrades").innerHTML = list.map((c, i) => cardHTML({ ...c, up: true }, i, false).replace("<button", `<button data-ruid="${c.uid}"`)).join("") || "<p>강화할 카드가 없어요.</p>";
  $("upgrades").hidden = false;
});
$("upgrades").addEventListener("click", (e) => {
  const el = e.target.closest(".card");
  if (!el) return;
  const c = R.deck.find((d) => d.uid === +el.dataset.ruid);
  if (c) c.up = true;
  snd("up", 880, 0.2, "triangle", 0.05, 1.5);
  leaveRest();
});
function leaveRest() {
  fire = null;
  hero.x = hero.tx = HOME;
  showPath();
}

function showDeck() {
  $("decklist").innerHTML = R.deck.slice().sort((a, b) => stat(a).cost - stat(b).cost).map((c, i) => cardHTML(c, i, false)).join("");
  $("deckmodal").hidden = false;
}
$("deckbtn").addEventListener("click", showDeck);
$("deckclose").addEventListener("click", () => ($("deckmodal").hidden = true));

function victory() {
  saveBest(true);
  scene = "win";
  $("hud").hidden = true;
  const souls = earnSouls(true);
  $("wininfo").innerHTML = `<div><span>승리한 전투</span><b>${R.wins}</b></div><div><span>유물</span><b>${R.relics.length}개</b></div><div><span>얻은 영혼</span><b class="soul">+${souls}</b></div>`;
  showScreen("win");
}
let best = { floor: 0, wins: 0 };
try { best = JSON.parse(localStorage.getItem("rs-best")) || best; } catch {}
function earnSouls(won) {
  if (R.soulsGiven) return R.soulsGiven;
  const n = R.floor * 2 + R.elites * 4 + R.wins + (won ? 40 : 0);
  R.soulsGiven = n;
  META.souls += n;
  saveMeta();
  return n;
}
function saveBest(won) {
  best.floor = Math.max(best.floor, R.floor);
  if (won) best.wins = (best.wins || 0) + 1;
  try { localStorage.setItem("rs-best", JSON.stringify(best)); } catch {}
}


// ---------- combo meter ----------

function updateCombo(bump = false) {
  const el = $("combo");
  if (!B || !B.combo || B.kind === "demo") { el.hidden = true; return; }
  el.hidden = false;
  el.querySelector("b").textContent = B.combo;
  el.querySelector("span").textContent = `공격 +${B.combo * comboPer()}`;
  el.style.setProperty("--heat", Math.min(1, B.combo / 8));
  if (bump) {
    el.classList.remove("bump"); void el.offsetWidth; el.classList.add("bump");
    snd("combo", 330 * Math.pow(1.06, Math.min(B.combo, 14)), 0.1, "triangle", 0.04);
  }
  renderHand(true);
}

// ---------- relic choice, card picking ----------

function showRelicChoice(title, ids, then) {
  scene = "relicpick";
  $("relictitle").textContent = title;
  $("relicopts").innerHTML = ids.length ? ids.map((id) => relicHTML(id, true)).join("") : "<p>남은 유물이 없어요.</p>";
  $("relicskip").onclick = () => then();
  $("relicopts").onclick = (e) => {
    const b = e.target.closest(".relic");
    if (!b) return;
    gainRelic(b.dataset.rid);
    then();
  };
  showScreen("relicpick");
}
function showPickCard(title, list, onPick, onCancel) {
  $("picktitle").textContent = title;
  $("picklist").innerHTML = list.map((c, i) => cardHTML(c, i, false).replace("<button", `<button data-puid="${c.uid}"`)).join("") || "<p>고를 카드가 없어요.</p>";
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
  scene = "shop";
  $("heroui").hidden = true;
  const pool = shuffle(rewardChoices("shop").slice());
  const cards = [];
  for (const r of [1, 1, 2, 2, 3]) { const i = pool.findIndex((c) => c.rar === r); if (i >= 0) cards.push(pool.splice(i, 1)[0]); }
  const relics = relicPool(2, true);
  const stock = [
    ...cards.map((c) => ({ kind: "card", id: c.id, cost: price([0, 50, 75, 150][c.rar] + ri(-5, 8)) })),
    ...relics.map((id) => ({ kind: "relic", id, cost: price((RELICS[id].rare ? 220 : 150) + ri(-10, 15)) })),
    { kind: "remove", cost: price(75) },
  ];
  const render = () => {
    $("shopgold").textContent = R.gold;
    $("shopitems").innerHTML = stock.map((it, i) => {
      const inner = it.kind === "card" ? cardHTML({ id: it.id, up: false, uid: -10 - i }, i, false) : it.kind === "relic" ? relicHTML(it.id, true) : `<div class="remove"><b>카드 제거</b><span>덱에서 카드 한 장을 없앤다</span></div>`;
      return `<div class="ware ${it.sold ? "sold" : ""} ${R.gold < it.cost ? "poor" : ""}" data-i="${i}">${inner}<span class="price">${it.sold ? "판매됨" : it.cost + "G"}</span></div>`;
    }).join("");
    renderTop();
  };
  $("shopitems").onclick = (e) => {
    const w = e.target.closest(".ware");
    if (!w) return;
    const it = stock[+w.dataset.i];
    if (it.sold || R.gold < it.cost) { snd("no", 150, 0.12, "square", 0.04); return; }
    const pay = () => { R.gold -= it.cost; it.sold = true; snd("buy", 1100, 0.12, "square", 0.04, 1.3); render(); };
    if (it.kind === "card") { R.deck.push({ id: it.id, up: false, uid: R.uid++ }); pay(); }
    else if (it.kind === "relic") { gainRelic(it.id); pay(); }
    else showPickCard("제거할 카드", R.deck, (c) => { R.deck.splice(R.deck.indexOf(c), 1); pay(); });
  };
  $("shopleave").onclick = showPath;
  render();
  showScreen("shop");
}

// ---------- treasure ----------

async function showTreasure() {
  scene = "treasure";
  $("heroui").hidden = true;
  showScreen(null);
  fxs = [];
  addFx(chestFx, W / 2 + 20, FLOOR, {});
  snd("chest", 330, 0.5, "triangle", 0.05, 2);
  await sleep(1.6);
  showRelicChoice("보물 상자! 유물 하나를 고르세요", relicPool(3, true), showPath);
}

// ---------- events ----------

const EVENTS = [
  {
    title: "속삭이는 샘", text: "맑은 물이 고인 샘이 반짝인다. 바닥에 금화가 잔뜩 깔려 있다.",
    opts: [
      { label: "물을 마신다", note: "체력 25 회복", go: () => healHero(25) },
      { label: "금화를 던지며 소원을 빈다", note: "30골드 잃고 유물 1개", ok: () => R.gold >= 30, go: () => { R.gold -= 30; const r = relicPool(1)[0]; if (r) gainRelic(r); } },
      { label: "지나간다", go: () => {} },
    ],
  },
  {
    title: "버려진 대장간", text: "아직 숯불이 남아 있는 모루. 누군가 급히 떠난 것 같다.",
    opts: [
      { label: "무기를 벼린다", note: "무작위 카드 2장 강화", go: () => { for (const c of shuffle(R.deck.filter((d) => !d.up)).slice(0, 2)) { c.up = true; floatAt(W / 2, 80, stat(c).name, "buff"); } } },
      { label: "짐을 정리한다", note: "카드 1장 제거", pick: true, go: (done) => showPickCard("제거할 카드", R.deck, (c) => { R.deck.splice(R.deck.indexOf(c), 1); done(); }, done) },
    ],
  },
  {
    title: "해골 도박사", text: "\"동전 하나에 운명을 걸어 보겠나?\" 해골이 주사위를 굴린다.",
    opts: [
      { label: "50골드를 건다", note: "절반 확률로 130골드", ok: () => R.gold >= 50, go: () => { R.gold -= 50; if (Math.random() < 0.5) { R.gold += 130; floatAt(W / 2, 80, "+130G", "gold"); snd("win", 880, 0.3, "triangle", 0.05, 1.5); } else floatAt(W / 2, 80, "꽝!", "hurt"); } },
      { label: "체력을 건다", note: "체력 10 잃고 희귀 카드 1장", go: () => { R.hp = Math.max(1, R.hp - 10); const c = pick(Object.values(CARDS).filter((c) => c.rar === 3)); R.deck.push({ id: c.id, up: false, uid: R.uid++ }); floatAt(W / 2, 80, c.name, "buff"); } },
      { label: "거절한다", go: () => {} },
    ],
  },
  {
    title: "저주받은 제단", text: "검붉은 빛이 감도는 제단. 피를 바치면 힘을 준다고 적혀 있다.",
    opts: [
      { label: "피를 바친다", note: "최대 체력 -7, 유물 1개", go: () => { R.max -= 7; R.hp = Math.min(R.hp, R.max); const r = relicPool(1, true)[0]; if (r) gainRelic(r); } },
      { label: "기도만 한다", note: "체력 10 회복", go: () => healHero(10) },
    ],
  },
  {
    title: "길 잃은 수련생", text: "검술을 배우고 싶다는 소년이 길을 막아선다.",
    opts: [
      { label: "가르쳐 준다", note: "고급 카드 1장 얻고 체력 -6", go: () => { R.hp = Math.max(1, R.hp - 6); const c = pick(Object.values(CARDS).filter((c) => c.rar === 2)); R.deck.push({ id: c.id, up: false, uid: R.uid++ }); floatAt(W / 2, 80, c.name, "buff"); } },
      { label: "용돈을 준다", note: "20골드 잃고 최대 체력 +5", ok: () => R.gold >= 20, go: () => { R.gold -= 20; R.max += 5; R.hp += 5; } },
    ],
  },
];
function showEvent() {
  scene = "event";
  $("heroui").hidden = true;
  const ev = pick(EVENTS);
  $("evtitle").textContent = ev.title;
  $("evtext").textContent = ev.text;
  $("evopts").innerHTML = ev.opts.map((o, i) => {
    const ok = !o.ok || o.ok();
    return `<button class="evopt" data-i="${i}" ${ok ? "" : "disabled"}><b>${esc(o.label)}</b>${o.note ? `<span>${esc(o.note)}</span>` : ""}</button>`;
  }).join("");
  $("evopts").onclick = (e) => {
    const b = e.target.closest(".evopt");
    if (!b || b.disabled) return;
    const o = ev.opts[+b.dataset.i];
    snd("go", 520, 0.12, "triangle", 0.05, 1.4);
    if (o.pick) o.go(() => { renderTop(); showPath(); });
    else { o.go(); renderTop(); setTimeout(showPath, 500); }
  };
  renderTop();
  showScreen("event");
}

// ---------- souls (title screen) ----------

function syncSouls() {
  $("soulsn").textContent = META.souls;
}
function showMeta() {
  const render = () => {
    $("metasouls").textContent = META.souls;
    $("metalist").innerHTML = Object.entries(META_UP).map(([k, u]) => {
      const l = META[k] || 0, done = l >= u.max, cost = done ? 0 : u.cost(l);
      return `<button class="metaup ${done ? "max" : META.souls < cost ? "poor" : ""}" data-k="${k}" ${done ? "disabled" : ""}>
        <b>${u.name}</b><span>${u.desc}</span><i>${"●".repeat(l)}${"○".repeat(u.max - l)}</i><em>${done ? "완료" : cost + " 영혼"}</em></button>`;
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
    render();
  };
  render();
  $("metamodal").hidden = false;
}
$("metabtn").addEventListener("click", showMeta);
$("metaclose").addEventListener("click", () => ($("metamodal").hidden = true));

// ---------- speed, relic tips ----------

const speedBtn = $("speed");
const syncSpeed = () => (speedBtn.textContent = `속도 ${GAME_SPEED}x`);
speedBtn.addEventListener("click", () => {
  GAME_SPEED = GAME_SPEED === 1 ? 1.5 : GAME_SPEED === 1.5 ? 2 : 1;
  try { localStorage.setItem("rs-speed", String(GAME_SPEED)); } catch {}
  syncSpeed();
});
let tipT = 0;
document.addEventListener("click", (e) => {
  const r = e.target.closest(".relic:not(.big)");
  if (!r) return;
  const R0 = RELICS[r.dataset.rid], tip = $("tip");
  tip.innerHTML = `<b>${esc(R0.name)}</b><span>${esc(R0.desc)}</span>`;
  tip.hidden = false;
  clearTimeout(tipT);
  tipT = setTimeout(() => (tip.hidden = true), 2400);
});

// ---------- title + flow ----------

function startRun() {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch {} }
  AC?.resume?.();
  demo = false;
  document.body.classList.remove("title");
  waits = [];
  hero.act = null;
  hero.x = hero.tx = HOME;
  newRun();
  renderTop();
  $("top").hidden = false;
  if (META.choose) showRelicChoice("시작 유물을 고르세요", relicPool(3), showPath);
  else showPath();
}
$("start").addEventListener("click", startRun);
$("again").addEventListener("click", startRun);
$("again2").addEventListener("click", startRun);
$("revive").addEventListener("click", () => {
  // rewarded-ad slot: on CrazyGames a rewarded video plays first
  R.revived = true;
  R.hp = Math.round(R.max * 0.5);
  hero.dead = false;
  showScreen(null);
  B.busy = false;
  B.hero.poison = 0;
  renderAll();
  playerTurn();
});
const muteBtn = $("mute");
const syncMute = () => { muteBtn.textContent = muted ? "소리 꺼짐" : "소리 켜짐"; muteBtn.setAttribute("aria-pressed", String(!muted)); };
muteBtn.addEventListener("click", () => { muted = !muted; try { localStorage.setItem("rs-muted", muted ? "1" : "0"); } catch {} syncMute(); });
syncMute();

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
function startDemo() {
  R = { hp: 1, max: 1, floor: 0, deck: [], path: [] };
  buildBG(0);
  B = { kind: "demo", busy: true, hero: { block: 0, str: 0, weak: 0, vuln: 0, poison: 0 }, hand: [], draw: [], discard: [], enemies: [makeEnemy("slime", SLOTS[2][0], 0), makeEnemy("bat", SLOTS[2][1], 0)] };
  for (const e of B.enemies) e.hp = e.max = 1e9;
  scene = "battle";
  demoLoop();
}

// ---------- loop + boot ----------

let last = 0;
function loop(now) {
  requestAnimationFrame(loop);
  let dt = Math.min(1 / 20, (now - last) / 1000 || 0);
  last = now;
  if (slowT > 0) { slowT -= dt; dt *= 0.3; }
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
  syncSouls();
  syncSpeed();
  if (best.floor) $("best").textContent = `최고 기록 ${best.floor}층${best.wins ? ` · 클리어 ${best.wins}회` : ""}`;
  // card art bakes in the background, starter cards first
  const order = ["strike", "defend", "double", ...Object.keys(CARDS).filter((k) => !["strike", "defend", "double"].includes(k))];
  for (const id of order) {
    await new Promise((r) => setTimeout(r, 0));
    try { bakeArt(id); } catch (err) { console.warn("art", id, err); }
  }
  for (const id of Object.keys(RELICS)) { await new Promise((r) => setTimeout(r, 0)); try { bakeIcon(id); } catch (err) { console.warn("icon", id, err); } }
  window.__art = performance.now();
  if (B && scene === "battle") renderHand(true);
}
let SPEED = 1, slowT = 0, GAME_SPEED = 1;
try { GAME_SPEED = +localStorage.getItem("rs-speed") || 1; } catch {}
window.__rs = { set speed(v) { SPEED = v; }, go: { shop: () => showShop(), treasure: () => showTreasure(), event: () => showEvent(), fight: (k) => startBattle(k || "fight") }, give: (id) => R.relics.push(id), playCard: (u, e) => playCard(u, e), endTurn: () => endTurn(), get B() { return B; }, get R() { return R; }, get scene() { return scene; }, CARDS };
boot();
