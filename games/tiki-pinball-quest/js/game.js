// Game state, rules, scoring, bosses and the attract-mode bot. No DOM here.
"use strict";

const STEP = 1 / 120;
const NOOP = () => {};
const sfx = (name, a, b) => { if (typeof Sfx !== "undefined") Sfx.play(name, a, b); };

const G = {
  T: null, balls: [], parts: [], texts: [], rings: [], hazards: [], orbiters: [],
  mode: "title", attract: true, bot: false, time: 0, slow: 1, acc: 0,
  score: 0, target: 1, ballsLeft: 3, mult: 1, saveT: 0, ballTime: 0, combo: 0, comboT: 0,
  input: { L: false, R: false, launch: false, launchT: 0 }, prevL: false, prevR: false,
  run: null, stage: null, mods: baseMods(), boss: null, shake: 0, flash: 0, flashCol: "#fff",
  hooks: { stageClear: NOOP, stageFail: NOOP, banner: NOOP },
  stats: null, windX: 0, windT: 0, serveT: 0, pendingLaunch: [], nudgeCd: 0, clearing: 0,
  skillLane: -1, skillT: 0, kickL: 0, kickR: 0, magnetLeft: 0, coinRainNext: 10000, drumCount: 0,
  over: false, bannerQ: [],
};

// ---------- runs and stages ----------
function newRun(opts = {}) {
  const seed = opts.seed != null ? opts.seed : (Math.random() * 1e9) | 0;
  const s = Save.data || Save.defaults();
  const run = {
    seed, rng: mulberry(seed), daily: !!opts.daily, ball: opts.ball || s.ball || "stone",
    act: 0, step: 0, relics: [], coins: 4 * (s.perks.coins || 0) + 5, extraNext: 0, totalScore: 0,
    cleared: 0, bosses: 0, continued: false, endless: false, depth: 0, best: 0, choices: null,
    perks: Object.assign({}, s.perks), marketNext: false,
  };
  if (s.perks.relic >= 1) run.relics.push(rollRelic(run.rng, [], s.perks.relic >= 2 ? "rare" : null).id);
  run.choices = makeChoices(run);
  return run;
}

function runMods(run) {
  const m = baseMods();
  m.ballSave += run.perks.save || 0;
  for (const id of run.relics) RELIC_BY_ID[id] && RELIC_BY_ID[id].apply(m);
  const b = BALL_BY_ID[run.ball]; if (b && b.apply) b.apply(m);
  return m;
}

function stageTarget(run, mod) {
  const n = run.depth; // 0-based count of temples visited
  const base = [18000, 32000, 0, 55000, 85000, 0, 120000, 170000, 0];
  let t = n < 9 ? base[n] : 170000 * Math.pow(1.38, Math.ceil((n - 8) * 2 / 3));
  t *= (MOD_BY_ID[mod] || MODIFIERS[0]).target;
  return Math.round(t / 1000) * 1000;
}

function isBossStep(run) { return run.step === 2; }

function makeChoices(run) {
  if (isBossStep(run)) return [{ boss: true, layout: "boss", mod: "none" }];
  const rng = run.rng;
  const layouts = shuffle(LAYOUTS, rng);
  const mods = shuffle(MODIFIERS.slice(1), rng);
  const a = { layout: layouts[0], mod: rng() < 0.45 ? "none" : mods[0].id };
  const b = { layout: layouts[1], mod: mods[1].id };
  return [a, b];
}

function startStage(choice) {
  const run = G.run;
  G.attract = false; G.bot = G.bot && G.testMode;
  G.stage = Object.assign({}, choice);
  G.mods = runMods(run);
  const md = G.mods, mod = choice.mod;
  const actIdx = run.act % 3;
  const theme = ACTS[actIdx].theme;
  let flip = 82 * (1 + md.flipLen) * (mod === "tiny" ? 0.88 : 1);
  G.T = buildTable(theme, choice.layout, { flipLen: Math.min(flip, 100) });
  addEchoBumpers(G.T, md.echo);
  G.balls = []; G.parts = []; G.texts = []; G.rings = []; G.hazards = []; G.orbiters = []; G.pendingLaunch = [];
  G.score = 0; G.mult = md.startMult; G.saveT = 0; G.combo = 0; G.windX = 0; G.windT = 4;
  G.ballsLeft = 3 + md.extraBalls + run.extraNext + (choice.boss && run.perks.balls ? 1 : 0);
  run.extraNext = 0;
  G.target = choice.boss ? 0 : stageTarget(run, mod);
  G.coinRainNext = 10000; G.drumCount = 0; G.clearing = 0; G.over = false; G.slow = 1;
  G.stats = G.stats || {};
  G.boss = null;
  if (choice.boss) {
    const key = ACTS[actIdx].boss, def = BOSSES[key];
    const scale = 1 + Math.floor(run.act / 3) * 0.7;
    G.boss = { key, def, hp: Math.round(def.hp * scale), max: Math.round(def.hp * scale), t: 0, atk: 5, shield: 0, stun: 0, phase: 1, hurt: 0, cur: 0, curT: 9 };
  }
  G.mode = "play";
  serveBall(false);
  G.hooks.banner(choice.boss ? (BOSSES[ACTS[actIdx].boss].name + " awakens!") : ("Score " + fmt(G.target)), choice.boss ? "boss" : "start");
}

function addEchoBumpers(T, n) {
  const spots = [[284, 560], [150, 540], [418, 540], [284, 470], [130, 420], [438, 420], [200, 470], [368, 470]];
  let added = 0;
  for (const [x, y] of spots) {
    if (added >= n) break;
    let ok = true;
    for (const c of T.circles) if (Math.hypot(c.x - x, c.y - y) < c.r + 27 + 30) ok = false;
    for (const s of T.segs) {
      const px = x - s.ax, py = y - s.ay; let t = clamp((px * s.dx + py * s.dy) / s.len2, 0, 1);
      if (Math.hypot(x - (s.ax + s.dx * t), y - (s.ay + s.dy * t)) < 27 + s.r + 28) ok = false;
    }
    for (const sp of T.spinners) if (Math.abs(y - sp.y) < 80 && x > sp.x1 - 40 && x < sp.x2 + 40) ok = false;
    for (const sa of T.saucers) if (Math.hypot(sa.x - x, sa.y - y) < 70) ok = false;
    if (ok) { const b = addBumper(T, x, y, 24); b.echo = true; added++; }
  }
}

function startAttract() {
  G.attract = true; G.bot = true; G.mode = "attract";
  const th = pick(["jungle", "volcano", "lagoon"]);
  G.T = buildTable(th, pick(LAYOUTS));
  G.mods = baseMods(); G.mods.ballSave = 9999;
  G.balls = []; G.parts = []; G.texts = []; G.rings = []; G.hazards = []; G.orbiters = []; G.pendingLaunch = [];
  G.score = 0; G.mult = 1; G.boss = null; G.target = 0; G.ballsLeft = 99; G.stage = { layout: G.T.layout, mod: "none" };
  serveBall(true);
}

// ---------- balls ----------
function serveBall(auto, isNew = true) {
  const b = new Ball(560, 950);
  b.inLane = true;
  G.balls.push(b);
  if (isNew) {
    G.kickL = G.mods.kickL; G.kickR = G.mods.kickR; G.magnetLeft = G.mods.magnet; G.ballTime = 0;
  }
  if (auto) G.pendingLaunch.push({ t: 0.7, ball: b, power: 0.75 + Math.random() * 0.2 });
  return b;
}

function plungerBall() {
  for (const b of G.balls) if (b.x > 540 && b.y > 880 && Math.abs(b.vy) < 60 && !b.held) return b;
  return null;
}

function launch(power, ball) {
  const b = ball || plungerBall();
  if (!b) return false;
  b.vy = -(1500 + 1050 * clamp(power, 0, 1)); b.vx = 0;
  if (!ball) {
    if (!G.mods.thorn) G.saveT = Math.max(G.saveT, G.mods.ballSave + 1.2);
    G.skillLane = Math.floor(Math.random() * 4); G.skillT = 5;
    if (G.mods.startFire) b.fire = G.mods.startFire;
    if (G.mods.twin && Math.random() < G.mods.twin && !G.attract) {
      const nb = serveBall(false, false); G.pendingLaunch.push({ t: 0.8, ball: nb, power: 0.8 });
      G.hooks.banner("Twin Coconuts!", "small");
    }
  }
  sfx("launch", power);
  return true;
}

function startMultiball(n) {
  n = n || G.mods.mbSize;
  for (let i = 0; i < n; i++) {
    const b = serveBall(false, false);
    b.y -= i * 0; G.pendingLaunch.push({ t: 0.35 + i * 0.55, ball: b, power: 0.7 + Math.random() * 0.25 });
  }
  if (!G.mods.thorn) G.saveT = Math.max(G.saveT, G.mods.mbSize >= 3 ? 16 : 10);
  G.hooks.banner("MULTIBALL!", "big");
  sfx("multiball");
  G.flash = 0.5; G.flashCol = G.T.theme.accent;
  if (G.stats) G.stats.multiballs = (G.stats.multiballs || 0) + 1;
}

// ---------- scoring ----------
function scoreMul() {
  let m = G.mult * G.mods.allMul;
  if (G.mods.thorn) m *= 2;
  if (G.mods.sunDisk && G.ballTime < 15) m *= 1.5;
  if (G.mods.moonDisk && activeBalls() > 1) m *= 2;
  if (G.mods.combo) m *= 1 + Math.min(G.combo, 20) * 0.1;
  return m;
}
function activeBalls() { let n = 0; for (const b of G.balls) if (!b.inLane || b.held) n++; return Math.max(1, n); }

function addScore(pts, x, y, ball, opts = {}) {
  if (G.over) return 0;
  let m = scoreMul();
  if (ball && ball.fire > 0) m *= 2;
  const v = Math.round(pts * m / 10) * 10;
  G.score += v;
  if (G.run) G.run.totalScore += v;
  if (x != null && (v >= 100 || opts.text)) addText(x, y, opts.text || fmt(v), opts.col || (v >= 2000 ? G.T.theme.accent : "#fff"), v >= 5000 ? 30 : v >= 1000 ? 24 : 18);
  // combo + fire tracking
  if (!opts.passive) {
    if (G.time - G.comboT < 1.2) G.combo++; else G.combo = 0;
    G.comboT = G.time;
    if (ball && G.mods.fire) {
      if (G.time - ball.lastHit < 0.9) ball.hitCount++; else ball.hitCount = 1;
      ball.lastHit = G.time;
      if (ball.hitCount >= 4 && ball.fire <= 0) { ball.fire = 6; addText(ball.x, ball.y - 30, "ABLAZE!", "#ff8a2a", 26); sfx("fire"); }
    }
  }
  if (G.mods.scoreCoin && !G.attract) while (G.score >= G.coinRainNext) { G.coinRainNext += 10000; addCoins(G.mods.scoreCoin, x || 284, y || 500); }
  if (!G.attract && G.target && G.score >= G.target && !G.clearing && G.mode === "play") stageCleared();
  return v;
}

function addCoins(n, x, y) {
  if (!G.run || G.attract) return;
  let k = G.mods.coinMul * (G.stage && G.stage.mod === "gold" ? 2 : 1);
  const c = Math.max(1, Math.round(n * k));
  G.run.coins += c;
  for (let i = 0; i < Math.min(c, 8); i++) G.parts.push({ type: "coin", x, y, vx: rand(-160, 160), vy: rand(-380, -180), life: 1.1, max: 1.1, g: 900, size: 7 });
  addText(x, (y || 500) - 24, "+" + c + " coin" + (c > 1 ? "s" : ""), "#ffd84a", 20);
  sfx("coin");
}

function addText(x, y, text, col, size = 20) { G.texts.push({ x, y, text, col, size, life: 1.1, max: 1.1 }); if (G.texts.length > 40) G.texts.shift(); }
function burst(x, y, col, n = 10, speed = 260, type = "spark") {
  for (let i = 0; i < n; i++) {
    const a = Math.random() * TAU, s = speed * (0.4 + Math.random() * 0.8);
    G.parts.push({ type, x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rand(0.3, 0.7), max: 0.7, g: type === "leaf" ? 120 : 300, size: rand(2, 4.5), col, rot: Math.random() * TAU, vr: rand(-8, 8) });
  }
  if (G.parts.length > 500) G.parts.splice(0, G.parts.length - 500);
}
function ring(x, y, col, r = 60, w = 6) { G.rings.push({ x, y, col, r, w, life: 0.4, max: 0.4 }); }

// ---------- hit handlers ----------
function cooled(o, t = 0.07) { if (G.time - (o._cd || -9) < t) return false; o._cd = G.time; return true; }

function onBumper(b, ball, imp) {
  const nx = ball._nx, ny = ball._ny, vn = ball.vx * nx + ball.vy * ny;
  const want = 980;
  if (vn < want) { ball.vx += nx * (want - vn); ball.vy += ny * (want - vn); }
  if (!cooled(b, 0.05)) return;
  b.flash = 1; b.squash = 1; b.hits++;
  let pts = 100 * G.mods.bumperMul * (G.stage && G.stage.mod === "frenzy" ? 2 : 1);
  addScore(pts, b.x, b.y - b.r - 6, ball);
  burst(ball.x - nx * 11, ball.y - ny * 11, G.T.theme.accent, 7, 240);
  ring(b.x, b.y, G.T.theme.glow, b.r + 18, 5);
  sfx("bumper", b.x);
  G.shake = Math.max(G.shake, 2.5);
  if (G.stats) G.stats.bumpers = (G.stats.bumpers || 0) + 1;
  if (G.mods.drum && ++G.drumCount % 12 === 0) {
    ring(b.x, b.y, "#ffe14a", 220, 10); addScore(2500, b.x, b.y - 50, ball, { text: "THUNDER! " + fmt(2500 * scoreMul()), passive: true, col: "#ffe14a" });
    sfx("boom"); G.shake = 8;
    for (const o of G.balls) if (!o.held && !o.inLane) { const dx = o.x - b.x, dy = o.y - b.y, d = Math.hypot(dx, dy) || 1; if (d < 220) { o.vx += dx / d * 500; o.vy += dy / d * 500; } }
  }
}
function onSling(s, ball, imp) {
  if (imp < 90 || !cooled(s, 0.08)) return;
  const nx = ball._nx, ny = ball._ny;
  const k = 620 * G.mods.slingKick;
  ball.vx += nx * k; ball.vy += ny * k;
  s.flash = 1;
  addScore(30 * G.mods.slingMul, null, null, ball);
  burst(ball.x - nx * 11, ball.y - ny * 11, G.T.theme.rubber, 5, 200);
  sfx("sling");
}
function onTarget(t, ball) {
  if (!t.up) return;
  t.up = false; t.seg.off = true; t.flash = 1; t.drop = 1;
  addScore(250 * G.mods.targetMul, (t.ax + t.bx) / 2, (t.ay + t.by) / 2 - 18, ball);
  burst((t.ax + t.bx) / 2, (t.ay + t.by) / 2, G.T.theme.wallHi, 8, 200, "chip");
  sfx("target");
  if (G.mods.targetCoins) addCoins(G.mods.targetCoins, (t.ax + t.bx) / 2, (t.ay + t.by) / 2);
  const bank = t.bank;
  if (bank.targets.every((x) => !x.up)) {
    bank.done++; bank.reset = 1.6; bank.flash = 1.2;
    const cx = bank.targets.reduce((a, x) => a + x.ax + x.bx, 0) / (bank.targets.length * 2);
    const cy = bank.targets.reduce((a, x) => a + x.ay + x.by, 0) / (bank.targets.length * 2);
    addScore(2500 * G.mods.targetMul, cx, cy - 40, ball, { text: "BANK! " + fmt(2500 * G.mods.targetMul * scoreMul()), col: G.T.theme.accent });
    sfx("bank");
    if (G.boss) bossDamage(4, cx, cy, ball, true);
    else for (const s of G.T.saucers) s.lit = true;
    if (G.mods.volcano && !G.attract) startMultiball();
    else if (!G.boss && G.T.saucers.length) G.hooks.banner("Saucer lit: Multiball", "small");
    if (G.boss && G.boss.key === "tide" && G.boss.shield > 0) { G.boss.shield = 0; G.boss.stun = 4; G.hooks.banner("Shield shattered!", "small"); sfx("shatter"); }
  }
}
function onStandup(t, ball) {
  if (!cooled(t, 0.15)) return;
  t.flash = 1; t.lit = true;
  addScore(400, t.x, t.y - 22, ball); sfx("standup");
  if (G.T.standups.every((s) => s.lit)) {
    for (const s of G.T.standups) s.lit = false;
    if (!G.mods.thorn) G.saveT = Math.max(G.saveT, 6);
    addScore(1500, t.x, t.y - 50, ball, { text: "BALL SAVE LIT", col: "#7fffd2", passive: true });
  }
}
function onLane(i, ball) {
  const L = G.T.lanes[i];
  L.flash = 1;
  if (G.skillT > 0) {
    if (i === G.skillLane) { addScore(5000, L.x, L.y + 40, ball, { text: "SKILL SHOT!", col: "#7fffd2", passive: true }); sfx("skill"); }
    G.skillT = 0; G.skillLane = -1;
  }
  if (!L.lit) { L.lit = true; addScore(150 * G.mods.laneMul, null, null, ball); sfx("lane", i); }
  if (G.T.lanes.every((l) => l.lit)) {
    const old = G.mult;
    G.mult = Math.min(12, G.mult + G.mods.laneStep);
    for (const l of G.T.lanes) { l.lit = false; l.flash = 1.4; }
    addScore(1000 * G.mods.laneMul, 284, 190, ball, { text: "T-I-K-I!  x" + G.mult, col: G.T.theme.accent, passive: true });
    sfx("tiki");
    G.flash = 0.25; G.flashCol = G.T.theme.accent;
    if (G.mods.laneCoins) addCoins(G.mods.laneCoins, 284, 200);
    if (G.mods.rainbow && !G.mods.thorn) G.saveT = Math.max(G.saveT, 8);
    if (G.stats) G.stats.maxMult = Math.max(G.stats.maxMult || 1, G.mult);
  }
}
function rotateLanes(dir) {
  const L = G.T.lanes, lit = L.map((l) => l.lit);
  for (let i = 0; i < L.length; i++) L[i].lit = lit[(i - dir + L.length) % L.length];
}

function captureSaucer(s, ball) {
  s.ball = ball; s.t = 1.15; ball.held = 1; ball.vx = ball.vy = 0; s.glow = 1;
  sfx("saucer");
  const award = 1500 + G.mods.saucerBonus;
  addScore(award, s.x, s.y - 30, ball);
  const multi = s.lit || (G.stage && G.stage.mod === "lucky");
  if (multi && !G.attract && activeBalls() <= 1) { for (const o of G.T.saucers) o.lit = false; startMultiball(); return; }
  for (const o of G.T.saucers) o.lit = false;
  // mystery
  let best = null;
  for (let r = 0; r < G.mods.mysteryRolls; r++) {
    let tot = 0; for (const m of MYSTERIES) tot += m.w;
    let x = Math.random() * tot, got = MYSTERIES[0];
    for (const m of MYSTERIES) { x -= m.w; if (x <= 0) { got = m; break; } }
    if (got.id === "multiball" && (activeBalls() > 1 || G.attract)) got = MYSTERIES[0];
    if (!best || got.rank > best.rank) best = got;
  }
  if (G.attract) return;
  switch (best.id) {
    case "pts": addScore(5000, s.x, s.y - 60, ball, { text: "TREASURE " + fmt(5000 * scoreMul()), passive: true, col: G.T.theme.accent }); break;
    case "coins": addCoins(3, s.x, s.y); break;
    case "save": if (!G.mods.thorn) { G.saveT = Math.max(G.saveT, 10); addText(s.x, s.y - 60, "BALL SAVE", "#7fffd2", 24); } else addCoins(2, s.x, s.y); break;
    case "mult": G.mult = Math.min(12, G.mult + 1); addText(s.x, s.y - 60, "MULTIPLIER x" + G.mult, G.T.theme.accent, 24); break;
    case "multiball": startMultiball(); break;
    case "jackpot": addScore(15000, s.x, s.y - 60, ball, { text: "JACKPOT " + fmt(15000 * scoreMul()), passive: true, col: "#ffe14a" }); sfx("jackpot"); G.flash = 0.4; G.flashCol = "#ffe14a"; break;
  }
}

// ---------- boss ----------
function bossDamage(d, x, y, ball, strike) {
  const B = G.boss; if (!B || B.hp <= 0) return;
  if (B.shield > 0 && !strike) { addText(x, y - 20, "SHIELDED", "#8ffff0", 20); sfx("clink"); return; }
  let dmg = d * G.mods.bossDmg * (B.stun > 0 ? 2 : 1) * (ball && ball.fire > 0 ? 2 : 1);
  dmg = Math.max(1, Math.round(dmg));
  B.hp = Math.max(0, B.hp - dmg); B.hurt = 1; G.T.boss.flash = 1; G.T.boss.shake = 1;
  addText(x, y - 20, strike ? "IDOL STRIKE -" + dmg : "-" + dmg, strike ? "#ffe14a" : "#ff6a5a", strike ? 28 : 24);
  addScore(300 * dmg, null, null, ball, { passive: true });
  burst(x, y, B.def.hi, 10, 300, "chip");
  sfx("bosshit");
  G.shake = Math.max(G.shake, strike ? 9 : 5);
  if (strike) { ring(G.T.boss.x, G.T.boss.y, "#ffe14a", 140, 10); }
  if (B.phase === 1 && B.hp <= B.max / 2) { B.phase = 2; G.hooks.banner(B.def.name + " is enraged!", "boss"); sfx("roar"); }
  if (B.hp <= 0) bossDefeated();
}
function bossDefeated() {
  const T = G.T, B = G.boss;
  sfx("bossdie"); G.flash = 0.8; G.flashCol = "#fff"; G.shake = 16;
  for (let i = 0; i < 6; i++) burst(T.boss.x + rand(-50, 50), T.boss.y + rand(-50, 50), pick([B.def.hi, B.def.eye, "#ffe14a"]), 18, 420, i % 2 ? "chip" : "spark");
  T.boss.dead = 1; if (T.bossCircle) T.bossCircle.off = true;
  G.hazards = []; G.orbiters = [];
  addCoins(15, T.boss.x, T.boss.y);
  if (G.run) G.run.bosses++;
  stageCleared(true);
}
function updateBoss(dt) {
  const B = G.boss, T = G.T; if (!B || B.hp <= 0) return;
  B.t += dt; B.hurt = Math.max(0, B.hurt - dt * 3);
  if (B.stun > 0) B.stun -= dt;
  if (B.shield > 0) B.shield -= dt;
  const rage = B.phase === 2 ? 0.65 : 1;
  B.atk -= dt;
  if (B.key === "golem") {
    if (B.phase === 2 && G.orbiters.length === 0) for (let i = 0; i < 2; i++) G.orbiters.push({ ang: i * Math.PI, dist: 108, r: 17, x: 0, y: 0 });
    if (B.atk <= 0) {
      B.atk = 8 * rage;
      if (Math.random() < 0.5) {
        G.hooks.banner("QUAKE!", "small"); sfx("quake"); G.shake = 14;
        for (const b of G.balls) if (!b.held && !b.inLane) { b.vx += rand(-450, 450); b.vy -= rand(150, 400); }
      } else {
        T.boss.mouth = 1; sfx("throw");
        G.hazards.push({ type: "boulder", x: T.boss.x + rand(-30, 30), y: T.boss.y + 60, vx: rand(-80, 80), vy: 70, r: 16, rot: 0 });
      }
    }
  } else if (B.key === "magma") {
    if (B.atk <= 0) {
      B.atk = 7 * rage; T.boss.mouth = 1; sfx("spit");
      const n = B.phase === 2 ? 2 : 1;
      for (let i = 0; i < n; i++) G.hazards.push({ type: "lava", x: T.boss.x + rand(-20, 20), y: T.boss.y + 50, vx: rand(-130, 130), vy: rand(40, 70), r: 18, rot: 0 });
    }
  } else if (B.key === "tide") {
    if (B.atk <= 0) {
      B.atk = 11 * rage; B.shield = 6; sfx("shield");
      for (const bank of T.banks) { for (const t of bank.targets) { t.up = true; t.seg.off = false; t.drop = 0; } bank.reset = 0; }
      G.hooks.banner("Water shield! Clear a target bank", "small");
    }
    if (B.phase === 2) {
      B.curT -= dt;
      if (B.curT <= 0) { B.curT = 12; B.cur = 4; G.hooks.banner("Riptide!", "small"); sfx("wave"); B.curDir = Math.random() < 0.5 ? -1 : 1; }
    }
    if (B.cur > 0) { B.cur -= dt; G.windX = B.curDir * 380 * Math.sin(Math.min(1, B.cur / 4) * Math.PI); } else if (!G.stage || G.stage.mod !== "wind") G.windX = 0;
  }
  for (const o of G.orbiters) { o.ang += dt * 1.3; o.x = T.boss.x + Math.cos(o.ang) * o.dist; o.y = T.boss.y + Math.sin(o.ang) * o.dist * 0.85; }
  for (let i = G.hazards.length - 1; i >= 0; i--) {
    const h = G.hazards[i];
    h.vy += 60 * dt; h.x += h.vx * dt; h.y += h.vy * dt; h.rot += dt * 3;
    if (h.x < 50 || h.x > 520) h.vx *= -1;
    if (h.y > 850) {
      G.hazards.splice(i, 1);
      if (h.type === "lava") { B.hp = Math.min(B.max, B.hp + 1); addText(h.x, h.y - 20, "+1 HEAL", "#ff8a3a", 22); burst(h.x, h.y, "#ff6a1a", 14, 260); sfx("sizzle"); }
      else { const f = h.x < 284 ? T.flippers[0] : T.flippers[1]; f.stun = 1.3; addText(h.x, h.y - 20, "FLIPPER STUNNED", "#cfc8b2", 20); burst(h.x, h.y, "#bdb6a0", 14, 260, "chip"); sfx("quake"); G.shake = 8; }
    }
  }
}

// ---------- stage end ----------
function stageCleared(boss) {
  if (G.clearing) return;
  G.clearing = 2.0; G.slow = 0.3;
  sfx("clear");
  G.hooks.banner(boss ? "IDOL DEFEATED!" : "TEMPLE CLEARED!", "clear");
  for (let i = 0; i < 40; i++) G.parts.push({ type: "confetti", x: rand(60, 520), y: rand(-40, 80), vx: rand(-80, 80), vy: rand(80, 260), life: 2.2, max: 2.2, g: 160, size: rand(4, 7), col: pick(["#ffd23a", "#ff5a4a", "#5fd36a", "#5ad1ff", "#ff9a3c"]), rot: rand(0, TAU), vr: rand(-10, 10) });
}
function finishClear() {
  const run = G.run, md = G.mods, st = G.stage;
  G.mode = "menu";
  const spare = Math.max(0, G.ballsLeft - 1);
  let coins = 6 + spare * 2 + (MOD_BY_ID[st.mod] || MODIFIERS[0]).coins + (st.boss ? 6 : 0);
  coins = Math.round(coins * (md.coinMul > 1 ? Math.min(md.coinMul, 2) : 1));
  let interest = 0;
  if (md.interest) interest = Math.min(10, Math.floor(run.coins / 5));
  run.coins += coins + interest;
  run.cleared++; run.depth++;
  run.best = Math.max(run.best, G.score);
  const result = { boss: !!st.boss, score: G.score, coins, interest, spare };
  run.marketNext = st.mod === "market";
  run.rareNext = st.mod === "rare" ? "rare" : st.boss ? "rare" : null;
  run.step++;
  if (run.step > 2) { run.step = 0; run.act++; }
  run.choices = makeChoices(run);
  G.hooks.stageClear(result);
}
function failStage() {
  G.mode = "menu"; G.over = true;
  sfx("fail");
  G.hooks.stageFail({ score: G.score, target: G.target, boss: !!G.boss });
}
function continueStage(extra = 2) {
  G.over = false; G.mode = "play"; G.ballsLeft = extra; G.run.continued = true;
  serveBall(false);
  G.hooks.banner("Second chance!", "start");
}

function loseBall() {
  if (G.attract) { serveBall(true); return; }
  G.ballsLeft--;
  G.combo = 0;
  for (const b of G.balls) b.fire = 0;
  if (G.ballsLeft <= 0) { G.serveT = 0; failStage(); return; }
  G.hooks.banner(G.ballsLeft === 1 ? "Last ball!" : "Ball lost", "lost");
  sfx("drain");
  G.serveT = 1.0;
}

// ---------- update ----------
function updateGame(dt) {
  if (G.mode !== "play" && G.mode !== "attract") { updateFx(dt * 0.5); return; }
  dt = Math.min(dt, 0.05);
  if (G.clearing > 0) {
    G.clearing -= dt;
    if (G.clearing <= 0) { G.slow = 1; finishClear(); return; }
  }
  if (G.bot) botControl(dt);
  const T = G.T;
  // flipper edges: lane change + sound
  const L = G.input.L || T.flippers[0].botPress, R = G.input.R || T.flippers[1].botPress;
  if (L && !G.prevL) { rotateLanes(-1); sfx("flip", -1); }
  if (R && !G.prevR) { rotateLanes(1); sfx("flip", 1); }
  G.prevL = L; G.prevR = R;
  T.flippers[0].pressed = L; T.flippers[1].pressed = R;

  G.acc += dt * G.slow;
  let steps = 0;
  while (G.acc >= STEP && steps < 6) { G.acc -= STEP; steps++; stepWorld(STEP); }
  if (steps >= 6) G.acc = 0;
  updateFx(dt);
}

function stepWorld(dt) {
  const T = G.T;
  G.time += dt;
  for (const f of T.flippers) f.update(dt);
  // timers
  if (G.saveT > 0 && G.balls.some((b) => !b.inLane || b.held)) G.saveT -= dt;
  if (G.skillT > 0) G.skillT -= dt;
  G.ballTime += dt;
  G.nudgeCd -= dt;
  if (G.stage && G.stage.mod === "wind") {
    G.windT -= dt;
    if (G.windT <= 0) { G.windT = rand(6, 9); G.gust = 2.2; G.gustDir = Math.random() < 0.5 ? -1 : 1; G.hooks.banner(G.gustDir < 0 ? "Gust from the east!" : "Gust from the west!", "small"); sfx("wave"); }
    if (G.gust > 0) { G.gust -= dt; G.windX = G.gustDir * 420 * Math.sin(clamp(G.gust / 2.2, 0, 1) * Math.PI); } else G.windX = 0;
  }
  for (let i = G.pendingLaunch.length - 1; i >= 0; i--) {
    const p = G.pendingLaunch[i]; p.t -= dt;
    if (p.t <= 0) { G.pendingLaunch.splice(i, 1); if (G.balls.includes(p.ball)) { if (Math.abs(p.ball.vy) < 80 && p.ball.y > 860) launch(p.power, p.ball); else G.pendingLaunch.push({ t: 0.2, ball: p.ball, power: p.power }); } }
  }
  if (G.serveT > 0) { G.serveT -= dt; if (G.serveT <= 0) serveBall(G.bot); }
  for (const bank of T.banks) if (bank.reset > 0) { bank.reset -= dt; if (bank.reset <= 0) { for (const t of bank.targets) { t.up = true; t.seg.off = false; t.drop = 0; } sfx("reset"); } }
  for (const sp of T.spinners) {
    if (Math.abs(sp.vel) > 0.01) {
      const before = Math.floor(sp.angle / Math.PI);
      sp.angle += sp.vel * dt; sp.vel *= Math.pow(0.35, dt);
      const after = Math.floor(sp.angle / Math.PI);
      if (after !== before) { addScore(50 * G.mods.spinnerMul, null, null, null, { passive: true }); sfx("spin"); sp.flash = 0.4; }
      if (Math.abs(sp.vel) < 1) sp.vel = 0;
    }
  }
  for (const s of T.saucers) {
    if (s.ball) {
      s.t -= dt;
      const b = s.ball; b.x = s.x; b.y = s.y;
      if (s.t <= 0) {
        const dx = 284 - s.x + rand(-60, 60), dy = 640 - s.y, d = Math.hypot(dx, dy);
        b.held = 0; b.vx = dx / d * 760; b.vy = dy / d * 760; b.ghost = 0.25;
        s.ball = null; sfx("eject");
      }
    }
    s.glow = Math.max(0, s.glow - dt);
  }
  if (G.boss) updateBoss(dt);

  const g = GRAVITY * G.mods.gravity * (G.stage && G.stage.mod === "heavy" ? 1.15 : 1);
  const h = dt / SUBSTEPS;
  for (let sub = 0; sub < SUBSTEPS; sub++) {
    for (const b of G.balls) {
      if (b.held) continue;
      const px = b.x, py = b.y;
      b.vy += g * h; b.vx += G.windX * h * (b.inLane ? 0 : 1);
      b.x += b.vx * h; b.y += b.vy * h;
      collideBall(b, px, py);
    }
    if (G.balls.length > 1) ballBall();
  }
  // per-step ball bookkeeping
  for (let i = G.balls.length - 1; i >= 0; i--) {
    const b = G.balls[i];
    b.age += dt; if (b.fire > 0) b.fire -= dt; if (b.ghost > 0) b.ghost -= dt;
    if (b.inLane && b.x < 536) b.inLane = false;
    clampSpeed(b);
    // trail
    b.trail.push(b.x, b.y); if (b.trail.length > 16) b.trail.splice(0, 2);
    // stuck detection
    if (!b.held && !(b.inLane && b.y > 880)) {
      if (Math.hypot(b.x - b.lastX, b.y - b.lastY) < 0.5) b.still += dt; else { b.still = 0; b.lastX = b.x; b.lastY = b.y; }
      if (b.still > 2.2) { b.vx += rand(-260, 260); b.vy -= 380; b.still = 0; G.shake = 4; sfx("nudge"); }
    }
    // outlane kickbacks + magnet
    if (b.vy > 0 && b.y > 820 && b.y < 980) {
      if (b.x < 62 && G.kickL > 0) { G.kickL--; b.vy = -1650; b.vx = 70; kickFx(b); }
      else if (b.x > 506 && b.x < 538 && G.kickR > 0) { G.kickR--; b.vy = -1650; b.vx = -70; kickFx(b); }
    }
    if (G.magnetLeft > 0 && b.y > 940 && b.x > 240 && b.x < 328 && b.vy > 0) { G.magnetLeft--; b.vy = -1450; b.vx = rand(-120, 120); ring(b.x, b.y, "#ff5a5a", 70, 6); addText(b.x, b.y - 40, "MAGNET!", "#ff7a7a", 24); sfx("magnet"); }
    if (b.y > 1035 || b.x < -40 || b.x > 640 || b.y < -60) {
      G.balls.splice(i, 1);
      onDrain(b);
    }
  }
}
function kickFx(b) { ring(b.x, b.y, "#ff9a3a", 70, 6); addText(b.x + (b.x < 284 ? 30 : -30), b.y - 40, "KICKBACK!", "#ffb26a", 22); sfx("kick"); }

function onDrain(b) {
  if (G.clearing > 0) { if (!G.balls.length) serveBall(false); return; }
  if (G.saveT > 0 || G.attract) {
    serveBall(true, false);
    if (!G.attract) { addText(284, 860, "BALL SAVED", "#7fffd2", 28); sfx("save"); }
    return;
  }
  if (G.balls.length === 0) loseBall();
}

function collideBall(b, px, py) {
  const T = G.T;
  for (const s of T.segs) {
    if (s.off) continue;
    const imp = collideSeg(b, s);
    if (imp < 0) continue;
    if (s.tag === "sling") onSling(s.ref, b, imp);
    else if (s.tag === "target") onTarget(s.ref, b);
    else if (s.tag === "standup") onStandup(s.ref, b);
    else if (s.tag === "kicker") { if (imp > 120 && cooled(s.ref, 0.1)) { b.vx += b._nx * 260; b.vy += b._ny * 260; s.ref.flash = 1; addScore(20, null, null, b, { passive: true }); sfx("rubber"); } }
    else if (imp > 380 && cooled(s, 0.1)) sfx("wall", imp);
  }
  for (const c of T.circles) {
    if (c.off) continue;
    const imp = collideCircle(b, c);
    if (imp < 0) continue;
    if (c.tag === "bumper") onBumper(c.ref, b, imp);
    else if (c.tag === "boss") { if (cooled(c.ref, 0.12)) { const sp = Math.hypot(b.vx, b.vy); bossDamage(1 + (sp > 900 ? 1 : 0) + (sp > 1500 ? 1 : 0), b.x, b.y, b, false); const vn = b.vx * b._nx + b.vy * b._ny; if (vn < 650) { b.vx += b._nx * (650 - vn); b.vy += b._ny * (650 - vn); } } }
    else if (c.tag === "rubber") { if (imp > 200 && cooled(c.ref, 0.08)) { c.ref.flash = 1; addScore(10, null, null, b, { passive: true }); sfx("rubber"); } }
  }
  for (const f of T.flippers) collideFlipper(b, f);
  for (const o of G.orbiters) {
    const imp = collideCircle(b, { x: o.x, y: o.y, r: o.r, e: 0.6 });
    if (imp > 0 && cooled(o, 0.1)) { sfx("clink"); burst(o.x, o.y, "#cfc8b2", 4, 160, "chip"); }
  }
  for (let i = G.hazards.length - 1; i >= 0; i--) {
    const hz = G.hazards[i];
    const imp = collideCircle(b, { x: hz.x, y: hz.y, r: hz.r, e: 0.5 });
    if (imp >= 0) {
      G.hazards.splice(i, 1);
      addScore(600, hz.x, hz.y - 20, b, { text: hz.type === "lava" ? "DOUSED!" : "SMASHED!", col: "#fff" });
      burst(hz.x, hz.y, hz.type === "lava" ? "#ff7a2a" : "#bdb6a0", 14, 280, hz.type === "lava" ? "spark" : "chip");
      sfx("pop");
      if (Math.random() < 0.35) addCoins(1, hz.x, hz.y);
    }
  }
  // sensors
  if (!b.ghost || b.ghost <= 0) {
    for (const s of T.saucers) {
      if (s.ball) continue;
      const dx = b.x - s.x, dy = b.y - s.y;
      if (dx * dx + dy * dy < 13 * 13 && b.vx * b.vx + b.vy * b.vy < 1000 * 1000) { captureSaucer(s, b); return; }
    }
  }
  for (let i = 0; i < T.lanes.length; i++) {
    const L = T.lanes[i], dx = b.x - L.x, dy = b.y - L.y, inside = dx * dx + dy * dy < 14 * 14;
    const key = "_lane" + i;
    if (inside && !b[key]) onLane(i, b);
    b[key] = inside;
  }
  for (const sp of T.spinners) {
    if (b.x > sp.x1 - 4 && b.x < sp.x2 + 4 && (py - sp.y) * (b.y - sp.y) <= 0 && py !== b.y) {
      sp.vel = clamp(Math.abs(b.vy) / 40, 6, 60) * Math.sign(-b.vy || 1); sp.flash = 1; sfx("spin");
    }
  }
}

function ballBall() {
  const B = G.balls;
  for (let i = 0; i < B.length; i++) for (let j = i + 1; j < B.length; j++) {
    const a = B[i], b = B[j]; if (a.held || b.held) continue;
    let dx = b.x - a.x, dy = b.y - a.y; const d2 = dx * dx + dy * dy, rr = a.r + b.r;
    if (d2 >= rr * rr || d2 === 0) continue;
    const d = Math.sqrt(d2); dx /= d; dy /= d;
    const o = (rr - d) / 2; a.x -= dx * o; a.y -= dy * o; b.x += dx * o; b.y += dy * o;
    const rv = (b.vx - a.vx) * dx + (b.vy - a.vy) * dy;
    if (rv < 0) { const k = rv * 0.95; a.vx += dx * k; a.vy += dy * k; b.vx -= dx * k; b.vy -= dy * k; }
  }
}

function nudge() {
  if (G.nudgeCd > 0 || G.mode !== "play") return;
  G.nudgeCd = 1.0; G.shake = 7; sfx("nudge");
  for (const b of G.balls) if (!b.held && !b.inLane) { b.vx += rand(-160, 160); b.vy -= 260; }
}

function updateFx(dt) {
  const T = G.T; if (!T) return;
  for (const b of T.bumpers) { b.flash = Math.max(0, b.flash - dt * 4); b.squash = Math.max(0, b.squash - dt * 6); }
  for (const s of T.slings) s.flash = Math.max(0, s.flash - dt * 6);
  for (const k of T.kickers) k.flash = Math.max(0, k.flash - dt * 6);
  for (const l of T.lanes) l.flash = Math.max(0, l.flash - dt * 2.5);
  for (const bank of T.banks) { bank.flash = Math.max(0, bank.flash - dt); for (const t of bank.targets) { t.flash = Math.max(0, t.flash - dt * 4); } }
  for (const s of T.standups) s.flash = Math.max(0, s.flash - dt * 4);
  for (const sp of T.spinners) sp.flash = Math.max(0, sp.flash - dt * 2);
  for (const c of T.circles) if (c.tag === "rubber") c.ref.flash = Math.max(0, c.ref.flash - dt * 5);
  if (T.boss) { T.boss.flash = Math.max(0, T.boss.flash - dt * 4); T.boss.shake = Math.max(0, T.boss.shake - dt * 4); T.boss.mouth = Math.max(0, T.boss.mouth - dt * 1.5); if (T.boss.dead) T.boss.dead += dt; }
  for (let i = G.parts.length - 1; i >= 0; i--) {
    const p = G.parts[i]; p.life -= dt;
    if (p.life <= 0) { G.parts.splice(i, 1); continue; }
    p.vy += (p.g || 0) * dt; p.x += p.vx * dt; p.y += p.vy * dt; if (p.vr) p.rot += p.vr * dt;
    if (p.type !== "confetti") { p.vx *= 1 - dt * 1.5; }
  }
  for (let i = G.texts.length - 1; i >= 0; i--) { const t = G.texts[i]; t.life -= dt; t.y -= 40 * dt; if (t.life <= 0) G.texts.splice(i, 1); }
  for (let i = G.rings.length - 1; i >= 0; i--) { const r = G.rings[i]; r.life -= dt; if (r.life <= 0) G.rings.splice(i, 1); }
  G.shake = Math.max(0, G.shake - dt * 30);
  G.flash = Math.max(0, G.flash - dt * 1.8);
}

// ---------- bot (attract mode and balance tests) ----------
function botControl(dt) {
  const T = G.T;
  for (const f of T.flippers) {
    f.botHold = (f.botHold || 0) - dt; f.botCd = (f.botCd || 0) - dt;
    let want = false;
    for (const b of G.balls) {
      if (b.held || b.inLane) continue;
      const dx = (b.x - f.px) * f.side, dy = b.y - f.py;
      // ball is above this flipper's blade, heading down or slow
      const lead = b.vy * 0.045;
      if (dx > 8 && dx < f.len + 10 && dy + lead > -40 && dy < 30 && b.vy > -150) want = true;
    }
    if (want && f.botCd <= 0 && f.botHold <= 0) { f.botHold = 0.22 + Math.random() * 0.06; f.botCd = 0.3; }
    f.botPress = f.botHold > 0;
  }
  const pb = plungerBall();
  if (pb && !G.pendingLaunch.length) { G.botLaunchT = (G.botLaunchT || 0) + dt; if (G.botLaunchT > 0.8) { G.botLaunchT = 0; launch(0.7 + Math.random() * 0.3); } }
}
