// The tower map's pixel art, painted once on small canvases and handed to CSS as data URLs: the stone of each act's
// walls, the ledge every floor stands on, the floor plaques, a wall torch with four flame frames, the boss gate with
// its braziers, and the tower's door. Everything is drawn at one pixel per art pixel and shown at 2x, pixelated.

const INK = "#0b0812";

// each act has its own stone, darkest to lightest, and what grows in its joints
export const STONES = [
  // 1 · catacombs: cold blue-grey stone, damp moss in the joints
  { mortar: "#130f1c", s: ["#1d1829", "#262036", "#302943", "#3b3353", "#4d4469"], moss: ["#1f2e2a", "#2c4136"] },
  // 2 · cursed hall: wine-dark stone, old blood down the blocks
  { mortar: "#170a13", s: ["#27121f", "#321829", "#3e2035", "#4c2943", "#633659"], blood: ["#4e0c16", "#76141f"] },
  // 3 · heart of the tower: black basalt split by embers
  { mortar: "#120b0b", s: ["#1c1414", "#251a1a", "#2f2221", "#3b2b29", "#513a35"], ember: ["#8a2410", "#e0521a", "#ffb05a"] },
  // beyond: starlit blue stone carved with faint runes
  { mortar: "#0c0f1e", s: ["#141a2e", "#1b223d", "#232b4d", "#2d3760", "#3e4a7c"], rune: ["#2c58b8", "#7ab8ff"] },
];
export const stoneOf = (act) => STONES[act < 3 ? act : 3];

function rng(seed) {
  let s = seed >>> 0 || 1;
  return () => (s = (s * 1664525 + 1013904223) >>> 0) / 4294967296;
}
function canvas(w, h) {
  const c = document.createElement("canvas");
  c.width = w;
  c.height = h;
  const g = c.getContext("2d");
  const px = (x, y, col, ww = 1, hh = 1) => { if (col) { g.fillStyle = col; g.fillRect(x, y, ww, hh); } };
  return { c, g, px, url: () => c.toDataURL() };
}

// two courses of blocks, lit from the top left, seamless both ways
function wall(P, seed) {
  const W = 96, H = 22, { px, url } = canvas(W, H), r = rng(seed), S = P.s;
  const at = (x, y, col) => px(((x % W) + W) % W, y, col);
  px(0, 0, P.mortar, W, H);
  const courses = [[0, [0, 15, 33, 46, 64, 79, 96]], [11, [7, 23, 38, 53, 70, 87, 103]]];
  for (const [y0, xs] of courses) {
    for (let i = 0; i < xs.length - 1; i++) {
      const x0 = xs[i], x1 = xs[i + 1] - 1, y1 = y0 + 10, b = r() < 0.55 ? 1 : 2;
      for (let y = y0; y < y1; y++) for (let x = x0; x < x1; x++) {
        const q = r();
        at(x, y, S[q < 0.09 ? b - 1 : q > 0.95 ? b + 1 : b]);
      }
      for (let x = x0; x < x1; x++) { at(x, y0, S[b + 1]); at(x, y1 - 1, S[b - 1]); }
      for (let y = y0; y < y1; y++) { at(x0, y, S[b + 1]); at(x1 - 1, y, S[b - 1]); }
      at(x0, y0, S[b + 2]);
      at(x0 + 1, y0, S[b + 2]);
      at(x0, y0 + 1, S[b + 2]);
      // chipped corners
      if (r() < 0.5) at(x1 - 1, y0, P.mortar);
      if (r() < 0.4) at(x0, y1 - 1, P.mortar);
      // a crack wandering down the face, lit along one side
      if (r() < 0.45) {
        let x = x0 + 3 + Math.floor(r() * Math.max(1, x1 - x0 - 6)), y = y0 + 1 + Math.floor(r() * 3);
        const n = 3 + Math.floor(r() * 4), lean = r() < 0.5 ? -1 : 1;
        for (let k = 0; k < n && y < y1 - 1; k++) {
          at(x, y, P.ember ? P.ember[0] : S[0]);
          if (P.ember && k % 2) at(x, y, P.ember[1]);
          else at(x + 1, y, S[b + 1]);
          if (r() < 0.5) x += lean; else y++;
        }
      }
      // what lives in this act's stone
      if (P.moss && r() < 0.4) {
        const mx = x0 + 1 + Math.floor(r() * (x1 - x0 - 4));
        for (let k = 0; k < 4; k++) at(mx + k, y1 - 1 - (k % 3 === 1 ? 1 : 0), P.moss[(k + 1) % 2]);
        at(mx + 1, y1 - 2, P.moss[1]);
      }
      if (P.blood && r() < 0.3) {
        const bx = x0 + 2 + Math.floor(r() * (x1 - x0 - 4)), L = 2 + Math.floor(r() * 5);
        for (let k = 0; k < L; k++) at(bx, y0 + 1 + k, P.blood[k < L - 1 ? 1 : 0]);
        at(bx + 1, y0 + 1, P.blood[0]);
      }
      if (P.rune && r() < 0.22) {
        const rx = x0 + 3 + Math.floor(r() * (x1 - x0 - 7)), ry = y0 + 3;
        const glyph = [[0, 0], [0, 1], [0, 2], [1, 1], [2, 0], [2, 2], [2, 1]];
        for (const [dx, dy] of glyph.slice(0, 4 + Math.floor(r() * 3))) at(rx + dx, ry + dy, P.rune[0]);
        at(rx + 1, ry + 1, P.rune[1]);
      }
    }
  }
  return url();
}

// the slab each floor stands on: a lit lip, its face, the shadow it throws; seams every sixteen pixels
function ledge(S, seed) {
  const W = 32, H = 5, { px, url } = canvas(W, H), r = rng(seed);
  px(0, 0, S[4], W, 1);
  px(0, 1, S[3], W, 1);
  px(0, 2, S[2], W, 1);
  px(0, 3, S[1], W, 1);
  px(0, 4, INK, W, 1);
  for (let x = 0; x < W; x++) {
    if (r() < 0.16) px(x, 2, S[1]);
    if (r() < 0.1) px(x, 1, S[4]);
  }
  for (const sx of [0, 16]) { px(sx, 1, INK, 1, 3); px(sx + 1, 1, S[4], 1, 2); }
  return url();
}
const GOLD = ["#5a3414", "#8a5524", "#c8913a", "#f6d48a", "#fff2c0"];
const BLOOD = ["#2a0610", "#4e0c18", "#7a1626", "#a8283a", "#e05a64"];

// a riveted plate for the floor number
function plaque(S) {
  const W = 17, H = 13, { px, url } = canvas(W, H);
  px(1, 0, INK, W - 2, 1); px(1, H - 1, INK, W - 2, 1); px(0, 1, INK, 1, H - 2); px(W - 1, 1, INK, 1, H - 2);
  px(1, 1, S[2], W - 2, H - 2);
  px(1, 1, S[4], W - 2, 1); px(1, 1, S[3], 1, H - 2);
  px(1, H - 2, S[0], W - 2, 1); px(W - 2, 1, S[1], 1, H - 2);
  px(1, 1, S[4]);
  for (const [x, y] of [[3, 3], [W - 4, 3], [3, H - 4], [W - 4, H - 4]]) { px(x, y, S[4]); px(x, y + 1, S[0]); }
  return url();
}

// a wall torch: iron plate and cup, a wooden haft, and four frames of flame (lit), or a cold one
const FLAME = [
  ["..o...", "..mo..", ".omo..", ".mym..", "omyyo.", "myywm.", "mywwm.", ".mmm.."],
  ["...o..", "...m..", "..omo.", ".omym.", ".myyo.", "omywm.", "mywwm.", ".mmm.."],
  ["......", "..o...", ".om...", ".mmo..", "omymo.", "myyym.", "mywwm.", ".mmm.."],
  ["...o..", "..om..", "..mmo.", ".omym.", "omyym.", "myywmo", "mywwm.", ".mmm.."],
];
const FIRE = { o: "#a8301a", m: "#f0741e", y: "#ffc83a", w: "#fff4c8" };
const HELL = { o: "#5a0e3a", m: "#c0244a", y: "#ff6a5a", w: "#ffd8c8" };
function flame(px, f, ox, oy, pal) {
  FLAME[f].forEach((row, y) => [...row].forEach((ch, x) => ch !== "." && px(ox + x, oy + y, pal[ch])));
}
function torch(lit) {
  const FW = 8, FH = 18, n = lit ? 4 : 1, { px, url } = canvas(FW * n, FH);
  for (let f = 0; f < n; f++) {
    const o = f * FW;
    if (lit) flame(px, f, o + 1, 0, FIRE);
    else { px(o + 3, 6, "#2a2226", 2, 1); px(o + 3, 7, "#1a1418", 2, 1); px(o + 4, 6, "#7a2c14"); }
    // cup
    px(o + 2, 8, INK, 4, 1); px(o + 2, 9, "#4a4458", 4, 1); px(o + 2, 9, "#6a6480"); px(o + 3, 10, "#2a2436", 2, 1);
    // haft
    px(o + 3, 11, "#6a4424", 1, 4); px(o + 4, 11, "#43281a", 1, 4);
    // clamp and wall plate
    px(o + 2, 12, "#5a5470", 4, 1); px(o + 2, 13, "#2a2436", 4, 1);
    px(o + 2, 15, INK, 4, 3); px(o + 3, 15, "#4a4458", 2, 2); px(o + 3, 15, "#6a6480");
  }
  return url();
}

// a brazier for the boss's door: hellfire over a wide iron bowl on a stem, four frames
function brazier() {
  const FW = 12, FH = 20, { px, url } = canvas(FW * 4, FH);
  for (let f = 0; f < 4; f++) {
    const o = f * FW;
    flame(px, (f + 1) % 4, o, 3, HELL);
    flame(px, (f + 3) % 4, o + 6, 3, HELL);
    flame(px, f, o + 3, 0, HELL);
    px(o, 10, INK, 12, 1); px(o + 1, 11, "#6a6480", 10, 1); px(o + 1, 11, "#9a94b0", 3, 1);
    px(o + 2, 12, "#3a3448", 8, 1); px(o + 3, 13, "#241f30", 6, 1);
    px(o + 5, 14, "#3a3448", 2, 4); px(o + 5, 14, "#5a5470");
    px(o + 3, 18, "#3a3448", 6, 1); px(o + 2, 19, INK, 8, 1);
  }
  return url();
}

// the boss's gate: pillars, an arch of wedge stones with a skull for its keystone, and a portcullis with a red glow
// behind it; open, the bars are raised into the arch and the hall beyond is dark
function gate(S, open) {
  const W = 84, H = 46, { px, url } = canvas(W, H), cx = 42;
  const inDoor = (x, y) => Math.abs(x + 0.5 - cx) <= 17 && (y >= 22 || ((x + 0.5 - cx) / 17) ** 2 + ((y - 22) / 15) ** 2 <= 1);
  const inArch = (x, y) => Math.abs(x + 0.5 - cx) <= 24 && (y >= 22 || ((x + 0.5 - cx) / 24) ** 2 + ((y - 22) / 21) ** 2 <= 1);
  // the hall beyond
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!inDoor(x, y)) continue;
    const t = y / H;
    px(x, y, open ? (t < 0.5 ? "#06050c" : t < 0.8 ? "#0c0a18" : "#141026") : t < 0.35 ? "#08040a" : t < 0.6 ? "#1e060c" : t < 0.82 ? "#3a0a12" : "#5e1018");
  }
  if (!open) for (let x = cx - 14; x <= cx + 14; x++) if ((x * 7) % 5 < 2) px(x, H - 3, "#8a1a1c");
  // portcullis: bars and crossbars, spikes at the foot; raised, only its teeth show under the arch
  const barY0 = open ? 7 : 8, barY1 = open ? 15 : H - 2;
  for (let x = cx - 15; x <= cx + 14; x += 5) for (let y = barY0; y < barY1; y++) {
    if (!inDoor(x, y)) continue;
    px(x, y, "#4a4458"); px(x + 1, y, "#1c1824");
  }
  for (let x = cx - 15; x <= cx + 14; x += 5) if (inDoor(x, barY1)) { px(x, barY1, "#6a6480"); px(x, barY1 + 1, "#4a4458"); }
  for (const by of open ? [11] : [24, 34]) for (let x = cx - 16; x <= cx + 16; x++) if (inDoor(x, by)) { px(x, by, "#5a5470"); px(x, by + 1, "#1c1824"); }
  // the arch of wedge stones, a mortar joint every fifteen degrees
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (!inArch(x, y) || inDoor(x, y)) continue;
    const dx = x + 0.5 - cx, dy = y - 22;
    if (y >= 22) {
      const band = Math.floor((y - 22) / 6), edge = (y - 22) % 6 === 5;
      px(x, y, edge ? S.mortar : S.s[band % 2 ? 2 : 3]);
      if ((y - 22) % 6 === 0) px(x, y, S.s[4]);
      if (Math.abs(dx) > 23) px(x, y, S.s[1]);
      if (Math.abs(dx) < 18.5) px(x, y, S.s[1]);
      continue;
    }
    const ang = Math.atan2(-dy, dx) * 180 / Math.PI, seg = ang / 15;
    const joint = Math.abs(seg - Math.round(seg)) < 0.09;
    const outer = (dx / 24) ** 2 + (dy / 21) ** 2 > 0.86, inner = (dx / 18) ** 2 + (dy / 16) ** 2 < 1.08;
    px(x, y, joint ? S.mortar : outer ? S.s[4] : inner ? S.s[1] : S.s[3]);
  }
  // keystone and its skull
  px(cx - 5, 0, INK, 10, 1); px(cx - 5, 1, S.s[4], 10, 9); px(cx - 5, 1, INK, 1, 9); px(cx + 4, 1, INK, 1, 9); px(cx - 4, 9, S.s[2], 8, 1);
  const bone = ["#e8e0cc", "#b8ae98", "#7a7262"], eye = open ? "#1a1418" : "#ff3a2a";
  px(cx - 3, 2, bone[0], 6, 4); px(cx - 2, 6, bone[1], 4, 2); px(cx + 2, 3, bone[1], 1, 3);
  px(cx - 2, 3, INK, 2, 2); px(cx + 1, 3, INK, 2, 2); px(cx - 2, 4, eye); px(cx + 1, 4, eye);
  px(cx, 5, bone[2]); px(cx - 2, 7, INK); px(cx, 7, INK); px(cx + 1, 7, INK);
  // pillars
  for (const x0 of [2, W - 12]) {
    px(x0 - 1, 10, INK, 12, 1); px(x0 - 1, 11, S.s[4], 12, 2); px(x0 - 1, 13, S.s[1], 12, 1);
    for (let y = 14; y < H - 3; y++) {
      px(x0, y, S.s[3], 1, 1); px(x0 + 1, y, S.s[4], 2, 1); px(x0 + 3, y, S.s[3], 4, 1); px(x0 + 7, y, S.s[2], 2, 1); px(x0 + 9, y, S.s[1], 1, 1);
      if ((y - 14) % 8 === 7) px(x0, y, S.mortar, 10, 1);
    }
    px(x0 - 1, H - 3, S.s[4], 12, 1); px(x0 - 1, H - 2, S.s[2], 12, 1); px(x0 - 1, H - 1, INK, 12, 1);
  }
  return url();
}

// the tower's door at the foot of the first act: oak planks under an iron-banded arch
function door(S) {
  const W = 30, H = 30, { px, url } = canvas(W, H), cx = 15;
  const inD = (x, y) => Math.abs(x + 0.5 - cx) <= 10 && (y >= 10 || ((x + 0.5 - cx) / 10) ** 2 + ((y - 10) / 9) ** 2 <= 1);
  const inA = (x, y) => Math.abs(x + 0.5 - cx) <= 14 && (y >= 10 || ((x + 0.5 - cx) / 14) ** 2 + ((y - 10) / 12) ** 2 <= 1);
  for (let y = 0; y < H; y++) for (let x = 0; x < W; x++) {
    if (inD(x, y)) {
      const plank = Math.floor((x - 5) / 4), edge = (x - 5) % 4 === 3;
      px(x, y, edge ? "#2a1810" : plank % 2 ? "#5a3a22" : "#6a4428");
      if ((x - 5) % 4 === 0) px(x, y, "#7a5432");
    } else if (inA(x, y)) {
      const ang = Math.atan2(-(y - 10), x + 0.5 - cx) * 180 / Math.PI, seg = ang / 22.5;
      px(x, y, y < 10 && Math.abs(seg - Math.round(seg)) < 0.12 ? S.mortar : y >= 10 && (y - 10) % 5 === 4 ? S.mortar : S.s[3]);
    }
  }
  for (const by of [12, 22]) for (let x = 5; x < 26; x++) if (inD(x, by)) { px(x, by, "#2a2436"); px(x, by - 1, "#5a5470"); }
  px(cx + 4, 17, "#c8913a", 2, 2); px(cx + 4, 17, "#f6d48a");
  px(cx - 1, 2, INK, 2, H - 2);
  return url();
}

let made = null;
// every image, painted on first use; the act decides the stone
export function towerArt() {
  if (made) return made;
  made = { wall: [], ledge: [], plaque: [], gate: [], gateOpen: [] };
  STONES.forEach((P, i) => {
    made.wall[i] = wall(P, 11 + i * 97);
    made.ledge[i] = ledge(P.s, 5 + i);
    made.plaque[i] = plaque(P.s);
    made.gate[i] = gate(P, false);
    made.gateOpen[i] = gate(P, true);
  });
  made.ledgeGold = ledge(GOLD, 3);
  made.plaqueGold = plaque(GOLD);
  made.plaqueBoss = plaque(BLOOD);
  made.torch = torch(true);
  made.torchCold = torch(false);
  made.brazier = brazier();
  made.door = door(STONES[0]);
  return made;
}
