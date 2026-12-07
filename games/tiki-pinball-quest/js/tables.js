// Table themes and layouts. Every table shares the same cabinet shell; layouts add the toys.
"use strict";

const THEMES = {
  jungle: {
    name: "Jungle Ruins", floor: "#2c6a45", floor2: "#235638", tile: "#3a7d52", line: "#1b4430",
    wall: "#8a5527", wallHi: "#d99a55", wallLo: "#4a2a12", rubber: "#f2d36b",
    accent: "#ffcf3d", glow: "#ffb347", bumper: "#b5652c", bumperHi: "#f0a35e", face: "#3b1d0b",
    sky1: "#0e2d1f", sky2: "#1e5a37", leaf: "#164a2c", leaf2: "#2b7a45", insert: "#ffd75a",
  },
  volcano: {
    name: "Volcano Caldera", floor: "#3b2220", floor2: "#2c1817", tile: "#4a2b28", line: "#1d0f0e",
    wall: "#3b2b2b", wallHi: "#8a6152", wallLo: "#160c0c", rubber: "#ff8a3d",
    accent: "#ffb22e", glow: "#ff5a1f", bumper: "#5a3a34", bumperHi: "#a8735e", face: "#ffcf6a",
    sky1: "#1c0907", sky2: "#521a0f", leaf: "#2a0f0b", leaf2: "#6e2412", insert: "#ff7a2a",
  },
  lagoon: {
    name: "Moon Lagoon", floor: "#125463", floor2: "#0c4351", tile: "#1b6576", line: "#08303b",
    wall: "#c9d8cf", wallHi: "#ffffff", wallLo: "#6c8a86", rubber: "#ff8f8f",
    accent: "#ffd85a", glow: "#62f2df", bumper: "#e2786d", bumperHi: "#ffb0a2", face: "#4a1714",
    sky1: "#04202a", sky2: "#0d4a58", leaf: "#063542", leaf2: "#11677a", insert: "#7af7e6",
  },
};

const ACTS = [
  { theme: "jungle", name: "Jungle Ruins", boss: "golem" },
  { theme: "volcano", name: "Volcano Caldera", boss: "magma" },
  { theme: "lagoon", name: "Moon Lagoon", boss: "tide" },
];

const BOSSES = {
  golem: { name: "Stonejaw", title: "the Golem Idol", hp: 40, color: "#8f8a7c", hi: "#cfc8b2", lo: "#4e4a40", eye: "#7dffb0" },
  magma: { name: "Magmaw", title: "Tiki of Fire", hp: 50, color: "#4a2620", hi: "#a3533a", lo: "#200d0a", eye: "#ffd23a" },
  tide: { name: "Coralith", title: "the Tide Totem", hp: 60, color: "#d76a62", hi: "#ffb0a0", lo: "#7a2c2a", eye: "#8ffff0" },
};

const LAYOUTS = ["gate", "falls", "coil", "altar", "serpent"];
const LAYOUT_NAMES = { gate: "Ruin Gate", falls: "Twin Falls", coil: "Serpent Coil", altar: "Sun Altar", serpent: "Monkey Steps", boss: "Idol Chamber" };

function newTable(themeKey, layout) {
  return {
    theme: THEMES[themeKey], themeKey, layout,
    segs: [], circles: [], flippers: [], drawWalls: [], bumpers: [], banks: [], standups: [],
    lanes: [], spinners: [], saucers: [], slings: [], posts: [], decor: [], inserts: [], boss: null,
    plunger: { x: 560, y: 958 }, hazards: [], orbiters: [], kickers: [],
  };
}

function buildShell(T, flipLen = 82) {
  const th = { kind: "wall" };
  addWall(T, arcPts(304, 300, 276, Math.PI, Math.PI * 2, 44), Object.assign({ e: 0.45, drawW: 14 }, th));
  addWall(T, [[28, 300], [28, 1060]], { e: 0.45, drawW: 14 });
  addWall(T, [[580, 300], [580, 1060]], { e: 0.45, drawW: 14 });
  addWall(T, [[540, 1060], [540, 346]], { r: 4, e: 0.4, drawW: 10 });
  addWall(T, [[540, 974], [580, 974]], { e: 0.1, drawW: 8, kind: "floor" });
  T.segs.push(makeSeg(544, 352, 578, 318, { oneway: [0, -1], e: 0.3, tag: "gate" }));
  T.decor.push({ type: "gate", ax: 544, ay: 352, bx: 578, by: 318 });

  // Lower assemblies with slingshots, mirrored about x = 284.
  for (const side of [1, -1]) {
    const m = (x) => (side > 0 ? x : 568 - x);
    const P = [[m(60), 772], [m(72), 700], [m(172), 866], [m(184), 894], [m(60), 806]];
    const sling = { side, flash: 0, ax: P[1][0], ay: P[1][1], bx: P[2][0], by: P[2][1] };
    T.slings.push(sling);
    for (let i = 0; i < P.length; i++) {
      const a = P[i], b = P[(i + 1) % P.length];
      const isSling = i === 1;
      T.segs.push(makeSeg(a[0], a[1], b[0], b[1], { r: isSling ? 3 : 2, e: isSling ? 0.55 : 0.4, tag: isSling ? "sling" : "wall", ref: isSling ? sling : null }));
    }
    T.drawWalls.push({ pts: P, closed: true, w: 6, kind: "sling", side });
    T.flippers.push(new Flipper(side > 0 ? 192 : 376, 906, flipLen, side));
  }

  // Top rollover lanes T-I-K-I
  const letters = ["T", "I", "K", "I"];
  for (let i = 0; i < 5; i++) {
    const x = 184 + i * 50;
    T.segs.push(makeSeg(x, 112, x, 150, { r: 5, e: 0.5 }));
    T.posts.push({ x, y1: 112, y2: 150 });
  }
  for (let i = 0; i < 4; i++) T.lanes.push({ x: 209 + i * 50, y: 131, lit: false, flash: 0, letter: letters[i] });
}

function addBumper(T, x, y, r = 27) {
  const b = { x, y, r, flash: 0, squash: 0, hits: 0 };
  T.bumpers.push(b);
  T.circles.push(makeCircle(x, y, r, { e: 0.35, tag: "bumper", ref: b }));
  return b;
}
function addPost(T, x, y, r = 9) {
  const p = { x, y, r, flash: 0 };
  T.circles.push(makeCircle(x, y, r, { e: 0.7, tag: "rubber", ref: p }));
  T.decor.push({ type: "post", p });
}
// Drop targets: n tablets laid along a line, facing (fx, fy).
function addBank(T, x1, y1, x2, y2, n, back) {
  const bank = { targets: [], reset: 0, done: 0, flash: 0 };
  const dx = (x2 - x1) / n, dy = (y2 - y1) / n;
  for (let i = 0; i < n; i++) {
    const ax = x1 + dx * (i + 0.12), ay = y1 + dy * (i + 0.12), bx = x1 + dx * (i + 0.88), by = y1 + dy * (i + 0.88);
    const t = { up: true, flash: 0, ax, ay, bx, by, bank, drop: 0 };
    t.seg = makeSeg(ax, ay, bx, by, { r: 4, e: 0.3, tag: "target", ref: t });
    T.segs.push(t.seg);
    bank.targets.push(t);
  }
  if (back) addWall(T, back, { r: 3, e: 0.4, drawW: 8 });
  T.banks.push(bank);
  return bank;
}
function addStandup(T, x, y, ang) {
  const c = Math.cos(ang) * 14, s = Math.sin(ang) * 14;
  const t = { x, y, ang, flash: 0, lit: false };
  T.segs.push(makeSeg(x - c, y - s, x + c, y + s, { r: 5, e: 0.4, tag: "standup", ref: t }));
  T.standups.push(t);
}
function addSpinnerLane(T, wallX, y0, y1, laneL, laneR, sy) {
  addWall(T, [[wallX, y1], [wallX, y0]], { r: 4, e: 0.4, drawW: 10 });
  T.spinners.push({ x1: laneL + 4, x2: laneR - 4, y: sy, angle: 0, vel: 0, flash: 0 });
  T.inserts.push({ type: "arrow", x: (laneL + laneR) / 2, y: y1 + 40, ang: -Math.PI / 2, ref: "spinner" });
}
// Rubber deflectors on the side walls turn orbiting balls back into the playfield.
function addDeflector(T, ax, ay, bx, by) {
  const k = { flash: 0, ax, ay, bx, by };
  T.segs.push(makeSeg(ax, ay, bx, by, { r: 4, e: 0.7, tag: "kicker", ref: k }));
  T.kickers.push(k);
}
function addSaucer(T, x, y) {
  const s = { x, y, r: 16, ball: null, t: 0, glow: 0, lit: false };
  T.saucers.push(s);
  return s;
}

function buildTable(themeKey, layout, opts = {}) {
  const T = newTable(themeKey, layout);
  buildShell(T, opts.flipLen || 82);
  switch (layout) {
    case "gate":
      addBumper(T, 226, 282); addBumper(T, 342, 282); addBumper(T, 284, 362);
      addBank(T, 37, 430, 37, 545, 3);
      addSpinnerLane(T, 482, 380, 525, 482, 540, 452);
      addSaucer(T, 108, 305);
      addStandup(T, 176, 560, 0.9); addStandup(T, 392, 560, -0.9);
      addPost(T, 284, 600, 8);
      break;
    case "falls":
      addBumper(T, 212, 258); addBumper(T, 356, 258); addBumper(T, 284, 338);
      addSpinnerLane(T, 88, 372, 520, 28, 88, 446);
      addBank(T, 531, 430, 531, 545, 3);
      addSaucer(T, 284, 478);
      addStandup(T, 430, 330, -0.5);
      addPost(T, 170, 640, 8); addPost(T, 398, 640, 8);
      break;
    case "coil":
      addBumper(T, 284, 236, 24); addBumper(T, 218, 304, 24); addBumper(T, 350, 304, 24); addBumper(T, 284, 372, 24);
      addBank(T, 37, 440, 37, 530, 3);
      addBank(T, 531, 440, 531, 530, 3);
      addSaucer(T, 462, 255);
      addPost(T, 150, 620, 9); addPost(T, 418, 620, 9);
      break;
    case "altar":
      addBumper(T, 178, 290); addBumper(T, 390, 290);
      addBank(T, 228, 430, 340, 430, 3, [[224, 422], [284, 406], [344, 422]]);
      addSaucer(T, 104, 335); addSaucer(T, 300, 230);
      addSpinnerLane(T, 482, 400, 540, 482, 540, 470);
      addStandup(T, 160, 520, 0.6); addStandup(T, 408, 520, -0.6);
      break;
    case "serpent":
      addBumper(T, 150, 300, 24); addBumper(T, 220, 245, 24); addBumper(T, 230, 345, 24);
      addBank(T, 360, 320, 450, 380, 3, null);
      addSpinnerLane(T, 482, 420, 540, 482, 540, 480);
      addSaucer(T, 400, 220);
      addStandup(T, 70, 470, 1.4);
      addPost(T, 300, 560, 9); addPost(T, 160, 610, 8);
      break;
    case "boss":
      addBumper(T, 118, 440, 24); addBumper(T, 450, 440, 24);
      addBank(T, 37, 520, 37, 590, 2);
      addBank(T, 531, 520, 531, 590, 2);
      addPost(T, 284, 610, 8);
      T.boss = { x: 284, y: 292, r: 64, flash: 0, shake: 0, mouth: 0 };
      T.bossCircle = makeCircle(284, 292, 64, { e: 0.55, tag: "boss", ref: T.boss });
      T.circles.push(T.bossCircle);
      break;
  }
  const DEF = { gate: [590, 585], falls: [560, 590], coil: [575, 575], altar: [420, 590], serpent: [520, 590], boss: [625, 625] }[layout];
  addDeflector(T, 28, DEF[0], 66, DEF[0] + 58);
  addDeflector(T, 540, DEF[1], 502, DEF[1] + 58);
  // Multiplier inserts above the flippers, ball save light, lane arrows.
  for (let i = 0; i < 4; i++) T.inserts.push({ type: "mult", x: 236 + i * 32, y: 790, n: i + 2 });
  T.inserts.push({ type: "save", x: 284, y: 842 });
  for (const s of T.saucers) T.inserts.push({ type: "ring", x: s.x, y: s.y, ref: s });
  return T;
}
