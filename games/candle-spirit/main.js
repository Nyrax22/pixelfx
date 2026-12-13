// Candle Spirit: a survivor-style prototype built on pixelfx effects.
// Every sprite in the game is a pixelfx effect, baked into sprite sheets at load time.

import { createFrame, clearFrame, createFx, composite, FONTS } from "../../src/core/index.js";
import * as candleFx from "../../src/fx/fire/candle.js";
import * as slimeFx from "../../src/fx/critters/slime.js";
import * as batFx from "../../src/fx/critters/bat.js";
import * as ghostFx from "../../src/fx/critters/ghost.js";
import * as eyeFx from "../../src/fx/critters/eyeball.js";
import * as skullFx from "../../src/fx/critters/flying-skull.js";
import * as fireballFx from "../../src/fx/fire/fireball.js";
import * as xpFx from "../../src/fx/pickups/xp-orb.js";
import * as coinFx from "../../src/fx/pickups/coin-spin.js";
import * as heartFx from "../../src/fx/pickups/heart-pickup.js";
import * as poofFx from "../../src/fx/spawn/poof.js";
import * as sparkFx from "../../src/fx/impacts/hit-spark.js";
import * as zapFx from "../../src/fx/lightning/zap-hit.js";
import * as smiteFx from "../../src/fx/holy/smite.js";
import * as orbFx from "../../src/fx/arcane/arcane-orb.js";
import * as snowFx from "../../src/fx/ice/snowflake-burst.js";
import * as levelFx from "../../src/fx/ui/level-up.js";
import * as collectFx from "../../src/fx/pickups/collect-burst.js";
import * as chestFx from "../../src/fx/pickups/chest-open.js";

const $ = (id) => document.getElementById(id);
const cv = $("game"), ctx = cv.getContext("2d");
const TAU = Math.PI * 2;
const rnd = (a, b) => a + Math.random() * (b - a);
const clamp = (v, a, b) => (v < a ? a : v > b ? b : v);

// ---------- baking: pixelfx effect -> sprite sheet canvases ----------

function mk(w, h) {
  const c = document.createElement("canvas");
  c.width = w; c.height = h;
  return c;
}

function bake(mod, { fps = 12, opts = {}, center = false, tints = false } = {}) {
  const m = mod.meta, [w, h] = m.size, [ox, oy] = m.origin;
  const N = Math.max(1, Math.round(m.duration * fps));
  const fx = createFx(mod, { x: ox, y: oy, ...opts });
  const f = createFrame(w, h);
  const cols = Math.ceil(Math.sqrt(N)), rows = Math.ceil(N / cols);
  const cc = mk(cols * w, rows * h), lc = mk(cols * w, rows * h);
  const cx = cc.getContext("2d"), lx = lc.getContext("2d");
  const ci = new ImageData(w, h), li = new ImageData(w, h);
  const offs = [];
  // light fades out toward the frame's edges, so wide ambient glows never show the sheet's box
  const edge = new Float32Array(w * h), E = Math.max(8, Math.min(w, h) * 0.22);
  for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
    const u = Math.min(1, Math.min(x, w - 1 - x, y, h - 1 - y) / E);
    edge[y * w + x] = u * u * (3 - 2 * u);
  }
  for (let i = 0; i < N; i++) {
    clearFrame(f);
    fx.draw(f);
    composite(f, ci.data, null, 0);
    const L = f.light, d = li.data;
    for (let k = 0; k < L.length; k++) {
      const l = L[k], j = k * 4;
      const e = edge[k];
      if (l & 0xffffff && e > 0) { d[j] = (l & 255) * e; d[j + 1] = ((l >>> 8) & 255) * e; d[j + 2] = ((l >>> 16) & 255) * e; d[j + 3] = 255; }
      else d[j + 3] = 0;
    }
    const sx = (i % cols) * w, sy = Math.floor(i / cols) * h;
    cx.putImageData(ci, sx, sy);
    lx.putImageData(li, sx, sy);
    if (center) {
      // keep drifting critters (figure-eight fliers) in place: centre each frame on its body
      let n = 0, mx = 0, my = 0;
      const c = ci.data;
      for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (c[(y * w + x) * 4 + 3] > 160) { n++; mx += x; my += y; }
      offs.push(n ? [mx / n - ox, my / n - oy] : [0, 0]);
    } else offs.push([0, 0]);
    fx.update(1 / fps);
  }
  const S = { c: cc, l: lc, w, h, ox, oy, N, cols, fps, loop: !!m.loop, dur: N / fps, offs };
  if (tints) {
    S.white = tint(cc, "#ffffff");
    S.ice = tint(cc, "#9fe6ff");
  }
  return S;
}

function tint(src, color) {
  const c = mk(src.width, src.height), x = c.getContext("2d");
  x.drawImage(src, 0, 0);
  x.globalCompositeOperation = "source-in";
  x.fillStyle = color;
  x.fillRect(0, 0, c.width, c.height);
  return c;
}

const SPR = {};
const BAKES = [
  ["candle", candleFx, { fps: 12 }],
  ["slime", slimeFx, { fps: 12, tints: true }],
  ["bat", batFx, { fps: 12, center: true, tints: true }],
  ["ghost", ghostFx, { fps: 12, tints: true }],
  ["eye", eyeFx, { fps: 12, tints: true }],
  ["skull", skullFx, { fps: 12, tints: true }],
  ["fireball", fireballFx, { fps: 15 }],
  ["xp", xpFx, { fps: 12, center: true }],
  ["coin", coinFx, { fps: 12 }],
  ["heart", heartFx, { fps: 12 }],
  ["orb", orbFx, { fps: 12, center: true }],
  ["poof", poofFx, { fps: 20 }],
  ["spark", sparkFx, { fps: 24 }],
  ["zap", zapFx, { fps: 20 }],
  ["smite", smiteFx, { fps: 20 }],
  ["snow", snowFx, { fps: 20 }],
  ["levelup", levelFx, { fps: 20 }],
  ["collect", collectFx, { fps: 20 }],
  ["chest", chestFx, { fps: 20 }],
];

// ---------- pixel digits for damage numbers (pixelfx's mini font) ----------

const DIGITS = {};
function bakeDigits() {
  const g = FONTS.mini.glyphs;
  for (const [key, col] of [["w", "#ffffff"], ["y", "#ffd34a"], ["r", "#ff5a4a"]]) {
    DIGITS[key] = {};
    for (const ch of "0123456789+") {
      const gl = g[ch], c = mk(gl.w + 2, 7), x = c.getContext("2d");
      for (const [dx, dy] of [[-1, 0], [1, 0], [0, -1], [0, 1]])
        gl.rows.forEach((r, y) => r.forEach((on, xx) => { if (on) { x.fillStyle = "#120a14"; x.fillRect(xx + 1 + dx, y + 1 + dy, 1, 1); } }));
      gl.rows.forEach((r, y) => r.forEach((on, xx) => { if (on) { x.fillStyle = col; x.fillRect(xx + 1, y + 1, 1, 1); } }));
      DIGITS[key][ch] = c;
    }
  }
}

// ---------- the ground ----------

let groundPat = null;
function bakeGround() {
  const T = 192, c = mk(T, T), x = c.getContext("2d");
  let s = 7;
  const r = () => ((s = (s * 16807) % 2147483647) / 2147483647);
  x.fillStyle = "#16121f";
  x.fillRect(0, 0, T, T);
  for (let i = 0; i < 900; i++) {
    x.fillStyle = r() < 0.5 ? "#1a1524" : "#120f1a";
    x.fillRect(Math.floor(r() * T), Math.floor(r() * T), 1, 1);
  }
  // flagstones
  for (let i = 0; i < 14; i++) {
    const px = Math.floor(r() * T), py = Math.floor(r() * T), w = 10 + Math.floor(r() * 14), h = 6 + Math.floor(r() * 7);
    for (const [ox, oy] of [[0, 0], [-T, 0], [0, -T], [-T, -T]]) {
      x.fillStyle = "#211b2c"; x.fillRect(px + ox, py + oy, w, h);
      x.fillStyle = "#2a2338"; x.fillRect(px + ox, py + oy, w, 1);
      x.fillStyle = "#100c16"; x.fillRect(px + ox, py + oy + h, w, 1);
    }
  }
  // grass tufts
  for (let i = 0; i < 26; i++) {
    const px = Math.floor(r() * (T - 4)), py = Math.floor(r() * (T - 4));
    x.fillStyle = "#1c2a26"; x.fillRect(px, py + 1, 1, 2); x.fillRect(px + 2, py, 1, 3);
    x.fillStyle = "#243830"; x.fillRect(px + 1, py + 1, 1, 2);
  }
  groundPat = ctx.createPattern(c, "repeat");
}

// ---------- sound ----------

let AC = null, muted = false;
try { muted = localStorage.getItem("cs-muted") === "1"; } catch {}
const lastSnd = {};
function snd(name, freq, dur, type = "square", vol = 0.05, slide = 0, gap = 0.04) {
  if (muted || !AC) return;
  const now = AC.currentTime;
  if (lastSnd[name] && now - lastSnd[name] < gap) return;
  lastSnd[name] = now;
  const o = AC.createOscillator(), g = AC.createGain();
  o.type = type;
  o.frequency.setValueAtTime(freq, now);
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(30, freq * slide), now + dur);
  g.gain.setValueAtTime(vol, now);
  g.gain.exponentialRampToValueAtTime(0.0001, now + dur);
  o.connect(g).connect(AC.destination);
  o.start(now);
  o.stop(now + dur + 0.02);
}

// ---------- view ----------

let VW = 480, VH = 300;
function resize() {
  const W = innerWidth, H = innerHeight, s = Math.max(1, Math.min(W, H) / 330);
  VW = Math.ceil(W / s); VH = Math.ceil(H / s);
  cv.width = VW; cv.height = VH;
  ctx.imageSmoothingEnabled = false;
}
addEventListener("resize", resize);
resize();

// ---------- input ----------

const keys = new Set();
addEventListener("keydown", (e) => {
  keys.add(e.key.toLowerCase());
  if (state === "level" && "123".includes(e.key)) pickCard(+e.key - 1);
  if ((e.key === "Escape" || e.key.toLowerCase() === "p") && (state === "play" || state === "pause")) togglePause();
  if (e.key.startsWith("Arrow")) e.preventDefault();
});
addEventListener("keyup", (e) => keys.delete(e.key.toLowerCase()));
addEventListener("blur", () => { keys.clear(); stick.on = false; if (state === "play") togglePause(); });

const stick = { on: false, x0: 0, y0: 0, dx: 0, dy: 0, id: null };
cv.addEventListener("pointerdown", (e) => {
  if (state !== "play") return;
  stick.on = true; stick.id = e.pointerId; stick.x0 = e.clientX; stick.y0 = e.clientY; stick.dx = stick.dy = 0;
  cv.setPointerCapture(e.pointerId);
});
cv.addEventListener("pointermove", (e) => {
  if (!stick.on || e.pointerId !== stick.id) return;
  let dx = e.clientX - stick.x0, dy = e.clientY - stick.y0;
  const d = Math.hypot(dx, dy), R = 44;
  if (d > R) { stick.x0 += (dx / d) * (d - R); stick.y0 += (dy / d) * (d - R); dx = (dx / d) * R; dy = (dy / d) * R; }
  stick.dx = dx / R; stick.dy = dy / R;
});
const endStick = (e) => { if (e.pointerId === stick.id) { stick.on = false; stick.dx = stick.dy = 0; } };
cv.addEventListener("pointerup", endStick);
cv.addEventListener("pointercancel", endStick);

// ---------- game data ----------

const ENEMY = {
  slime: { hp: 7, spd: 24, dmg: 6, r: 8, xp: 1 },
  bat: { hp: 5, spd: 50, dmg: 5, r: 8, xp: 1 },
  ghost: { hp: 16, spd: 36, dmg: 8, r: 9, xp: 2 },
  eye: { hp: 34, spd: 22, dmg: 10, r: 10, xp: 3 },
  skull: { hp: 80, spd: 42, dmg: 14, r: 12, xp: 8 },
};

const WEAPONS = {
  ember: { name: "불씨 탄", desc: ["가장 가까운 적에게 불덩이를 쏜다", "불덩이 +1", "피해 +40%", "불덩이 +1, 관통 +1", "연사 속도 +30%, 피해 +30%"] },
  zap: { name: "연쇄 번개", desc: ["번개가 적 사이를 튄다", "튀는 횟수 +2", "피해 +40%", "재사용 대기 -25%", "튀는 횟수 +3, 피해 +30%"] },
  orbs: { name: "비전 구체", desc: ["보라색 구체가 주위를 돈다", "구체 +1", "피해 +40%, 회전 빨라짐", "구체 +1, 반경 증가", "구체 +1, 피해 +40%"] },
  smite: { name: "성스러운 낙뢰", desc: ["하늘에서 빛의 망치가 떨어진다", "낙뢰 +1", "범위 +30%, 피해 +30%", "낙뢰 +1", "재사용 대기 -30%, 피해 +40%"] },
  frost: { name: "서리 고리", desc: ["주변 적을 얼려 멈춘다", "범위 +25%", "얼리는 시간 +50%", "재사용 대기 -25%", "범위 +25%, 피해 3배"] },
};
const PASSIVES = {
  wick: { name: "굵은 심지", desc: "최대 불꽃 +25, 즉시 25 회복" },
  wind: { name: "산들바람", desc: "이동 속도 +12%" },
  magnet: { name: "끌어당김", desc: "경험치 줍는 범위 +40%" },
  focus: { name: "집중", desc: "모든 스킬 재사용 대기 -8%" },
  heat: { name: "열기", desc: "모든 피해 +12%" },
};
const MAXLV = 5, PMAX = 5, RUN = 600;

let state = "title";
let P, enemies, shots, gems, fxs, nums, bolts, pending, rings, time, kills, coins, spawnAcc, shake, hurtFlash, bossesDone, revived, cards, nextBossAt;

function newRun() {
  P = { x: 0, y: 0, hp: 100, max: 100, spd: 70, magnet: 56, lvl: 1, xp: 0, next: xpNeed(1), inv: 0, moving: 0, t: 0,
    w: { ember: 1 }, p: {}, cd: { ember: 0.4, zap: 0, orbs: 0, smite: 0, frost: 0 }, orbA: 0, orbHit: new Map(), dmgK: 1, cdK: 1 };
  enemies = []; shots = []; gems = []; fxs = []; nums = []; bolts = []; pending = []; rings = [];
  time = 0; kills = 0; coins = 0; spawnAcc = 0; shake = 0; hurtFlash = 0; bossesDone = 0; revived = false; nextBossAt = [300, 480];
  updateSkillBar();
}
const xpNeed = (l) => Math.floor(4 + l * 2 + l * l * 0.35);

function addFx(S, x, y, o = {}) {
  if (fxs.length > 160) fxs.shift();
  fxs.push({ S, x, y, t: -(o.delay || 0), angle: o.angle || 0, scale: o.scale || 1, follow: o.follow || null });
}
function addNum(x, y, v, col = "w") {
  if (nums.length > 70) nums.shift();
  nums.push({ x: x + rnd(-4, 4), y, v: String(Math.round(v)), col, t: 0 });
}

// ---------- enemies ----------

function spawnEnemy(type, opt = {}) {
  const T = ENEMY[type], a = opt.a ?? rnd(0, TAU), d = opt.d ?? Math.hypot(VW, VH) / 2 + 24;
  const hpK = 1 + time / 150, spK = 1 + time / 700, dmK = 1 + time / 400;
  const e = { type, S: SPR[type], x: P.x + Math.cos(a) * d, y: P.y + Math.sin(a) * d, hp: T.hp * hpK, max: T.hp * hpK,
    spd: T.spd * spK * rnd(0.9, 1.1), dmg: Math.round(T.dmg * dmK), r: T.r, xp: T.xp, t: rnd(0, 5), flash: 0, frz: 0, kx: 0, ky: 0, scale: 1, boss: false };
  if (opt.boss) {
    Object.assign(e, { boss: true, scale: 2, hp: 1400 * (1 + bossesDone * 0.8), r: 22, spd: 44, dmg: 30, xp: 0 });
    e.max = e.hp;
    showBanner("해골 군주가 나타났다!");
    snd("boss", 110, 0.8, "sawtooth", 0.08, 0.5);
  }
  enemies.push(e);
  return e;
}

function director(dt) {
  const t = time;
  const rate = Math.min(24, 1.1 + t / 26);
  spawnAcc += rate * dt;
  const pool = ["slime"];
  if (t > 35) pool.push("bat", "bat");
  if (t > 90) pool.push("ghost");
  if (t > 150) pool.push("eye");
  if (t > 220) pool.push("skull");
  while (spawnAcc >= 1) {
    spawnAcc--;
    if (enemies.length < 300) spawnEnemy(pool[Math.floor(Math.random() * pool.length)]);
  }
  // every minute a ring of bats closes in
  if (Math.floor(t / 60) !== Math.floor((t - dt) / 60) && t > 50) {
    const n = 12 + Math.floor(t / 60) * 2;
    for (let i = 0; i < n; i++) spawnEnemy("bat", { a: (i / n) * TAU, d: Math.hypot(VW, VH) / 2 + 10 }).spd *= 0.7;
    showBanner("박쥐 떼가 몰려온다!");
  }
  if (nextBossAt.length && t >= nextBossAt[0]) { nextBossAt.shift(); spawnEnemy("skull", { boss: true }); }
}

function hurt(e, dmg, kx = 0, ky = 0, col = "w") {
  if (e.hp <= 0) return;
  dmg *= P.dmgK;
  e.hp -= dmg;
  e.flash = 0.1;
  const kb = e.boss ? 0.15 : 1;
  e.kx += kx * kb; e.ky += ky * kb;
  addNum(e.x, e.y - 18 * e.scale, dmg, col);
  snd("hit", 220 + Math.random() * 60, 0.05, "square", 0.025, 0.6, 0.03);
  if (e.hp <= 0) kill(e);
}

function kill(e) {
  kills++;
  addFx(SPR.poof, e.x, e.y + 2, { scale: e.scale });
  if (e.boss) {
    bossesDone++;
    addFx(SPR.chest, e.x, e.y + 4);
    pending.push({ t: 1.4, fn: () => { snd("chest", 520, 0.4, "triangle", 0.06, 2); queueLevels(2); } });
    shake = 0.5;
    return;
  }
  const roll = Math.random();
  if (roll < 0.018) gems.push({ kind: "heart", x: e.x, y: e.y, v: 20, pull: 0, t: 0 });
  else if (roll < 0.05) gems.push({ kind: "coin", x: e.x, y: e.y, v: 1, pull: 0, t: 0 });
  gems.push({ kind: "xp", x: e.x + rnd(-3, 3), y: e.y + rnd(-3, 3), v: e.xp, pull: 0, t: rnd(0, 2) });
  if (gems.length > 360) mergeGems();
}
function mergeGems() {
  let sum = 0;
  const keep = [];
  for (const g of gems) {
    const far = Math.hypot(g.x - P.x, g.y - P.y) > 220;
    if (g.kind === "xp" && far) sum += g.v; else keep.push(g);
  }
  gems = keep;
  if (sum) gems.push({ kind: "xp", x: P.x + rnd(-120, 120), y: P.y + rnd(-90, 90), v: sum, pull: 0, t: 0 });
}

// ---------- weapons ----------

function nearest(n, x = P.x, y = P.y, maxD = 1e9, skip = null) {
  const out = [];
  for (const e of enemies) {
    if (e.hp <= 0 || (skip && skip.has(e))) continue;
    const d = (e.x - x) ** 2 + (e.y - y) ** 2;
    if (d > maxD * maxD) continue;
    out.push([d, e]);
  }
  out.sort((a, b) => a[0] - b[0]);
  return out.slice(0, n).map((o) => o[1]);
}

function weapons(dt) {
  const W = P.w, cd = P.cd, K = P.cdK;
  for (const k in cd) cd[k] -= dt;

  if (W.ember && cd.ember <= 0) {
    const L = W.ember, n = 1 + (L >= 2) + (L >= 4), dmg = 9 * (L >= 3 ? 1.4 : 1) * (L >= 5 ? 1.3 : 1);
    const ts = nearest(n, P.x, P.y, 260);
    if (ts.length) {
      cd.ember = (L >= 5 ? 0.7 : 1) * K;
      for (let i = 0; i < n; i++) {
        const e = ts[i % ts.length], a = Math.atan2(e.y - 8 - (P.y - 16), e.x - P.x) + (i >= ts.length ? rnd(-0.3, 0.3) : 0);
        shots.push({ x: P.x, y: P.y - 16, vx: Math.cos(a) * 230, vy: Math.sin(a) * 230, a, dmg, pierce: 1 + (L >= 4), life: 1.4, hit: new Set(), t: 0 });
      }
      snd("ember", 330, 0.09, "sawtooth", 0.025, 0.5, 0.06);
    }
  }

  if (W.zap && cd.zap <= 0) {
    const L = W.zap, jumps = 2 + (L >= 2) * 2 + (L >= 5) * 3, dmg = 11 * (L >= 3 ? 1.4 : 1) * (L >= 5 ? 1.3 : 1);
    const first = nearest(1, P.x, P.y, 200)[0];
    if (first) {
      cd.zap = 2.4 * (L >= 4 ? 0.75 : 1) * K;
      const seen = new Set([first]), pts = [[P.x, P.y - 22], [first.x, first.y - 8]];
      let cur = first;
      hurt(first, dmg, 0, 0, "y");
      addFx(SPR.zap, first.x, first.y - 8, { angle: Math.atan2(first.y - P.y, first.x - P.x) });
      for (let j = 0; j < jumps; j++) {
        const nx = nearest(1, cur.x, cur.y, 90, seen)[0];
        if (!nx) break;
        seen.add(nx);
        addFx(SPR.zap, nx.x, nx.y - 8, { angle: Math.atan2(nx.y - cur.y, nx.x - cur.x) });
        hurt(nx, dmg, 0, 0, "y");
        pts.push([nx.x, nx.y - 8]);
        cur = nx;
      }
      bolts.push({ pts: jag(pts), t: 0 });
      snd("zap", 900, 0.15, "sawtooth", 0.035, 0.3, 0.1);
    }
  }

  if (W.orbs) {
    const L = W.orbs, n = 1 + (L >= 2) + (L >= 4) + (L >= 5), R = L >= 4 ? 50 : 40, dmg = 7 * (L >= 3 ? 1.4 : 1) * (L >= 5 ? 1.4 : 1);
    P.orbA += dt * (L >= 3 ? 3.4 : 2.6);
    P.orbs = [];
    for (let i = 0; i < n; i++) {
      const a = P.orbA + (i / n) * TAU, ox = P.x + Math.cos(a) * R, oy = P.y - 10 + Math.sin(a) * R * 0.8;
      P.orbs.push([ox, oy]);
      for (const e of enemies) {
        if (e.hp <= 0) continue;
        if ((e.x - ox) ** 2 + (e.y - 8 - oy) ** 2 < (e.r + 9) ** 2) {
          const last = P.orbHit.get(e) || 0;
          if (time - last > 0.45) {
            P.orbHit.set(e, time);
            const d = Math.hypot(e.x - P.x, e.y - P.y) || 1;
            hurt(e, dmg, ((e.x - P.x) / d) * 90, ((e.y - P.y) / d) * 90);
            addFx(SPR.spark, e.x, e.y - 6, { angle: Math.atan2(e.y - P.y, e.x - P.x), scale: 0.6 });
          }
        }
      }
    }
  } else P.orbs = [];

  if (W.smite && cd.smite <= 0) {
    const L = W.smite, n = 1 + (L >= 2) + (L >= 4), R = 34 * (L >= 3 ? 1.3 : 1), dmg = 34 * (L >= 3 ? 1.3 : 1) * (L >= 5 ? 1.4 : 1);
    const vis = enemies.filter((e) => e.hp > 0 && Math.abs(e.x - P.x) < VW / 2 && Math.abs(e.y - P.y) < VH / 2);
    if (vis.length) {
      cd.smite = 3.2 * (L >= 5 ? 0.7 : 1) * K;
      for (let i = 0; i < n; i++) {
        const e = vis[Math.floor(Math.random() * vis.length)], x = e.x, y = e.y;
        addFx(SPR.smite, x, y, { delay: i * 0.18 });
        pending.push({ t: 0.55 + i * 0.18, fn: () => {
          shake = Math.max(shake, 0.15);
          snd("smite", 160, 0.3, "triangle", 0.07, 0.4, 0.05);
          for (const o of enemies) if ((o.x - x) ** 2 + ((o.y - y) / 0.7) ** 2 < R * R) hurt(o, dmg, 0, 0, "y");
        } });
      }
    }
  }

  if (W.frost && cd.frost <= 0) {
    const L = W.frost, R = 70 * (L >= 2 ? 1.25 : 1) * (L >= 5 ? 1.25 : 1), frz = 1.3 * (L >= 3 ? 1.5 : 1), dmg = 5 * (L >= 5 ? 3 : 1);
    if (nearest(1, P.x, P.y, R)[0]) {
      cd.frost = 5 * (L >= 4 ? 0.75 : 1) * K;
      addFx(SPR.snow, P.x, P.y, { follow: P });
      rings.push({ x: P.x, y: P.y, R, t: 0 });
      snd("frost", 1400, 0.4, "sine", 0.05, 0.4, 0.1);
      for (const e of enemies) if ((e.x - P.x) ** 2 + ((e.y - P.y) / 0.75) ** 2 < R * R) { e.frz = e.boss ? frz * 0.3 : frz; hurt(e, dmg, 0, 0); }
    }
  }
}

function jag(pts) {
  const out = [pts[0]];
  for (let i = 1; i < pts.length; i++) {
    const [ax, ay] = pts[i - 1], [bx, by] = pts[i], n = Math.max(2, Math.floor(Math.hypot(bx - ax, by - ay) / 10));
    for (let k = 1; k <= n; k++) {
      const u = k / n, j = k === n ? 0 : 5;
      out.push([ax + (bx - ax) * u + rnd(-j, j), ay + (by - ay) * u + rnd(-j, j)]);
    }
  }
  return out;
}

// ---------- level ups ----------

let levelQueue = 0;
function queueLevels(n) {
  levelQueue += n;
  if (state === "play") openLevel();
}
function options() {
  const o = [];
  const owned = Object.keys(P.w).length;
  for (const k in WEAPONS) {
    const L = P.w[k] || 0;
    if (L >= MAXLV || (!L && owned >= 4)) continue;
    o.push({ kind: "w", k, L, name: WEAPONS[k].name, desc: WEAPONS[k].desc[L], w: L ? 3 : 2.2 });
  }
  for (const k in PASSIVES) {
    const L = P.p[k] || 0;
    if (L >= PMAX) continue;
    o.push({ kind: "p", k, L, name: PASSIVES[k].name, desc: PASSIVES[k].desc, w: 1.2 });
  }
  const pick = [];
  while (pick.length < 3 && o.length) {
    let s = o.reduce((a, b) => a + b.w, 0), r = Math.random() * s, i = 0;
    while ((r -= o[i].w) > 0) i++;
    pick.push(o.splice(i, 1)[0]);
  }
  if (!pick.length) pick.push({ kind: "heal", name: "따뜻한 밀랍", desc: "불꽃 40 회복", L: 0 });
  return pick;
}
function openLevel() {
  if (levelQueue <= 0) return;
  levelQueue--;
  state = "level";
  cards = options();
  $("cards").innerHTML = cards.map((c, i) => `
    <button class="card" data-i="${i}">
      <span class="key">${i + 1}</span>
      <span class="tag">${c.kind === "w" ? (c.L ? `Lv ${c.L} → ${c.L + 1}` : "새 스킬") : c.kind === "p" ? `강화 ${c.L + 1}/${PMAX}` : "회복"}</span>
      <strong>${c.name}</strong>
      <span class="desc">${c.desc}</span>
    </button>`).join("");
  show("level");
  snd("lvl", 523, 0.12, "triangle", 0.06, 1.5);
  setTimeout(() => snd("lvl2", 784, 0.2, "triangle", 0.06, 1.5), 90);
}
$("cards").addEventListener("click", (e) => {
  const b = e.target.closest(".card");
  if (b) pickCard(+b.dataset.i);
});
function pickCard(i) {
  const c = cards && cards[i];
  if (!c || state !== "level") return;
  if (c.kind === "w") P.w[c.k] = c.L + 1;
  else if (c.kind === "p") {
    P.p[c.k] = c.L + 1;
    if (c.k === "wick") { P.max += 25; P.hp = Math.min(P.max, P.hp + 25); }
    if (c.k === "wind") P.spd *= 1.12;
    if (c.k === "magnet") P.magnet *= 1.4;
    if (c.k === "focus") P.cdK *= 0.92;
    if (c.k === "heat") P.dmgK *= 1.12;
  } else P.hp = Math.min(P.max, P.hp + 40);
  addFx(SPR.levelup, P.x, P.y + 2, { follow: P });
  updateSkillBar();
  hide("level");
  state = "play";
  if (levelQueue > 0) openLevel();
}

// ---------- update ----------

function update(dt) {
  time += dt;
  P.t += dt;
  // move
  let mx = 0, my = 0;
  if (keys.has("a") || keys.has("arrowleft")) mx--;
  if (keys.has("d") || keys.has("arrowright")) mx++;
  if (keys.has("w") || keys.has("arrowup")) my--;
  if (keys.has("s") || keys.has("arrowdown")) my++;
  if (stick.on) { mx = stick.dx; my = stick.dy; }
  const ml = Math.hypot(mx, my);
  if (ml > 1) { mx /= ml; my /= ml; }
  P.x += mx * P.spd * dt;
  P.y += my * P.spd * dt;
  P.moving = ml > 0.1 ? Math.min(1, P.moving + dt * 6) : Math.max(0, P.moving - dt * 6);
  P.inv -= dt;

  director(dt);
  weapons(dt);

  // enemies: chase, separate, touch
  const grid = new Map(), CS = 24;
  for (const e of enemies) {
    const k = (Math.floor(e.x / CS) * 92821) ^ Math.floor(e.y / CS);
    let b = grid.get(k);
    if (!b) grid.set(k, (b = []));
    b.push(e);
  }
  for (const e of enemies) {
    e.t += dt;
    e.flash -= dt;
    if (e.frz > 0) e.frz -= dt;
    const dx = P.x - e.x, dy = P.y - e.y, d = Math.hypot(dx, dy) || 1;
    const sp = e.frz > 0 ? 0 : e.spd;
    let vx = (dx / d) * sp + e.kx, vy = (dy / d) * sp + e.ky;
    const cx = Math.floor(e.x / CS), cy = Math.floor(e.y / CS);
    for (let ix = -1; ix <= 1; ix++) for (let iy = -1; iy <= 1; iy++) {
      const b = grid.get(((cx + ix) * 92821) ^ (cy + iy));
      if (!b) continue;
      for (const o of b) {
        if (o === e) continue;
        const ox = e.x - o.x, oy = e.y - o.y, dd = ox * ox + oy * oy, rr = (e.r + o.r) * 0.8;
        if (dd < rr * rr && dd > 0.01) {
          const q = Math.sqrt(dd), push = ((rr - q) / rr) * 60 * (o.boss && !e.boss ? 3 : 1);
          vx += (ox / q) * push; vy += (oy / q) * push;
        }
      }
    }
    e.x += vx * dt; e.y += vy * dt;
    const decay = Math.exp(-9 * dt);
    e.kx *= decay; e.ky *= decay;
    if (d < e.r + 7 && P.inv <= 0 && e.frz <= 0) {
      P.hp -= e.dmg;
      P.inv = 0.45;
      hurtFlash = 0.25;
      shake = Math.max(shake, 0.18);
      addNum(P.x, P.y - 40, e.dmg, "r");
      snd("hurt", 140, 0.18, "square", 0.06, 0.5);
      if (P.hp <= 0) { P.hp = 0; gameOver(); return; }
    }
    // far behind: bring it back round in front
    if (d > Math.hypot(VW, VH) * 0.9 && !e.boss) {
      const a = Math.atan2(-dy, -dx) + Math.PI + rnd(-0.6, 0.6), R = Math.hypot(VW, VH) / 2 + 20;
      e.x = P.x + Math.cos(a) * R; e.y = P.y + Math.sin(a) * R;
    }
  }
  enemies = enemies.filter((e) => e.hp > 0);
  for (const [e] of P.orbHit) if (e.hp <= 0) P.orbHit.delete(e);

  // shots
  for (const s of shots) {
    s.t += dt; s.life -= dt;
    s.x += s.vx * dt; s.y += s.vy * dt;
    for (const e of enemies) {
      if (s.pierce <= 0 || e.hp <= 0 || s.hit.has(e)) continue;
      if ((e.x - s.x) ** 2 + (e.y - 8 - s.y) ** 2 < (e.r + 5) ** 2) {
        s.hit.add(e);
        s.pierce--;
        hurt(e, s.dmg, Math.cos(s.a) * 120, Math.sin(s.a) * 120);
        addFx(SPR.spark, e.x, e.y - 8, { angle: s.a });
      }
    }
  }
  shots = shots.filter((s) => s.life > 0 && s.pierce > 0);

  // pickups
  for (const g of gems) {
    g.t += dt;
    const dx = P.x - g.x, dy = P.y - 12 - g.y, d = Math.hypot(dx, dy);
    if (d < P.magnet || g.pull) {
      g.pull = Math.min(420, (g.pull || 60) + dt * 600);
      g.x += (dx / (d || 1)) * g.pull * dt; g.y += (dy / (d || 1)) * g.pull * dt;
    }
    if (d < 9) {
      g.dead = true;
      if (g.kind === "xp") { P.xp += g.v; snd("xp", 880 + Math.random() * 200, 0.05, "sine", 0.03, 1.3, 0.02); }
      if (g.kind === "coin") { coins += g.v; addFx(SPR.collect, P.x, P.y - 14, { scale: 0.6 }); snd("coin", 1320, 0.12, "square", 0.03, 1.5); }
      if (g.kind === "heart") { P.hp = Math.min(P.max, P.hp + g.v); addNum(P.x, P.y - 40, g.v, "y"); addFx(SPR.collect, P.x, P.y - 14, { scale: 0.7 }); snd("heal", 660, 0.25, "triangle", 0.05, 1.6); }
    }
  }
  gems = gems.filter((g) => !g.dead);
  while (P.xp >= P.next) { P.xp -= P.next; P.lvl++; P.next = xpNeed(P.lvl); levelQueue++; }

  for (const f of fxs) {
    f.t += dt;
    if (f.follow) { f.x = f.follow.x; f.y = f.follow.y + 2; }
  }
  fxs = fxs.filter((f) => f.t < f.S.dur);
  for (const n of nums) n.t += dt;
  nums = nums.filter((n) => n.t < 0.7);
  for (const b of bolts) b.t += dt;
  bolts = bolts.filter((b) => b.t < 0.2);
  for (const r of rings) r.t += dt;
  rings = rings.filter((r) => r.t < 0.6);
  for (const p of pending) { p.t -= dt; if (p.t <= 0) p.fn(); }
  pending = pending.filter((p) => p.t > 0);
  shake = Math.max(0, shake - dt);
  hurtFlash = Math.max(0, hurtFlash - dt);

  if (time >= RUN) { win(); return; }
  if (levelQueue > 0) openLevel();
}

// ---------- render ----------

const Q = [];
function put(S, i, x, y, o) {
  Q.push({ S, i, x, y, a: o?.a || 0, s: o?.s || 1, tint: o?.tint || null, alpha: o?.alpha ?? 1, light: o?.light ?? 1, z: o?.z ?? y });
}
function frameOf(S, t) {
  const i = Math.floor(t * S.fps);
  return S.loop ? ((i % S.N) + S.N) % S.N : Math.min(S.N - 1, Math.max(0, i));
}
function blit(img, d, cx, cy) {
  const S = d.S, sx = (d.i % S.cols) * S.w, sy = Math.floor(d.i / S.cols) * S.h, [fx, fy] = S.offs[d.i];
  const px = Math.round(d.x - cx), py = Math.round(d.y - cy);
  if (d.a) {
    ctx.save();
    ctx.translate(px, py);
    ctx.rotate(d.a);
    ctx.scale(d.s, d.s);
    ctx.drawImage(img, sx, sy, S.w, S.h, -S.ox - fx, -S.oy - fy, S.w, S.h);
    ctx.restore();
  } else {
    const w = S.w * d.s, h = S.h * d.s;
    ctx.drawImage(img, sx, sy, S.w, S.h, Math.round(px - (S.ox + fx) * d.s), Math.round(py - (S.oy + fy) * d.s), w, h);
  }
}

function render(attract = false) {
  const sh = shake > 0 ? 3 * shake / 0.3 : 0;
  const cx = Math.round(P.x - VW / 2 + rnd(-sh, sh)), cy = Math.round(P.y - 12 - VH / 2 + rnd(-sh, sh));
  // ground
  ctx.save();
  ctx.translate(-cx, -cy);
  ctx.fillStyle = groundPat;
  ctx.fillRect(cx, cy, VW, VH);
  ctx.restore();

  Q.length = 0;
  // shadows + queue
  ctx.fillStyle = "rgba(0,0,0,0.35)";
  const shadow = (x, y, rx) => { ctx.beginPath(); ctx.ellipse(Math.round(x - cx), Math.round(y - cy), rx, rx * 0.4, 0, 0, TAU); ctx.fill(); };

  for (const g of gems) {
    const S = g.kind === "xp" ? SPR.xp : g.kind === "coin" ? SPR.coin : SPR.heart;
    put(S, frameOf(S, g.t), g.x, g.y + (g.kind === "xp" ? 0 : 6), { s: g.kind === "xp" ? (g.v >= 8 ? 1 : 0.6) : 0.7, z: g.y - 40 });
  }
  for (const e of enemies) {
    if (Math.abs(e.x - P.x) > VW / 2 + 60 || Math.abs(e.y - P.y) > VH / 2 + 80) continue;
    shadow(e.x, e.y + 1, e.r * e.scale * 0.9);
    const fr = frameOf(e.S, e.frz > 0 ? e.t * 0.2 : e.t);
    put(e.S, fr, e.x, e.y + (e.type === "bat" ? -10 : e.type === "skull" ? 4 : 2), { s: e.scale, tint: e.flash > 0 ? "white" : e.frz > 0 ? "ice" : null, z: e.y });
  }
  shadow(P.x, P.y + 1, 9);
  const bob = Math.round(Math.sin(P.t * 14) * 1.5 * P.moving);
  if (!(P.inv > 0 && Math.floor(P.inv * 20) % 2)) put(SPR.candle, frameOf(SPR.candle, P.t), P.x, P.y + 4 - Math.abs(bob), { z: P.y });
  for (const [ox, oy] of P.orbs || []) put(SPR.orb, frameOf(SPR.orb, time), ox, oy, { z: oy + 10 });
  for (const s of shots) put(SPR.fireball, frameOf(SPR.fireball, s.t), s.x, s.y, { a: s.a, s: 0.6, z: s.y + 16 });
  for (const f of fxs) if (f.t >= 0) put(f.S, frameOf(f.S, f.t), f.x, f.y, { a: f.angle, s: f.scale, z: f.S === SPR.smite || f.S === SPR.poof ? f.y + 1 : 1e9 });

  Q.sort((a, b) => a.z - b.z);
  for (const d of Q) {
    if (d.tint) { blit(d.S.c, d, cx, cy); ctx.globalAlpha = 0.8; blit(d.S[d.tint], d, cx, cy); ctx.globalAlpha = 1; }
    else blit(d.S.c, d, cx, cy);
  }

  // frost rings on the floor
  for (const r of rings) {
    const u = Math.min(1, r.t / 0.35), R = r.R * (0.2 + 0.8 * u);
    ctx.strokeStyle = `rgba(190,240,255,${0.9 * (1 - r.t / 0.6)})`;
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.ellipse(Math.round(r.x - cx), Math.round(r.y - cy), R, R * 0.75, 0, 0, TAU);
    ctx.stroke();
  }

  // the dark, lit by the candle: it closes in as the flame weakens, and lifts toward dawn
  const px = P.x - cx, py = P.y - 14 - cy, hpK = P.hp / P.max;
  const dawn = clamp((time - (RUN - 60)) / 60, 0, 1);
  const R = Math.min(VW, VH) * (0.34 + 0.3 * hpK) * (1 + dawn);
  const gr = ctx.createRadialGradient(px, py, R * 0.25, px, py, R * 1.35);
  const dk = 0.86 * (1 - dawn * 0.8);
  gr.addColorStop(0, "rgba(6,3,14,0)");
  gr.addColorStop(0.55, `rgba(6,3,14,${dk * 0.55})`);
  gr.addColorStop(1, `rgba(6,3,14,${dk})`);
  ctx.fillStyle = gr;
  ctx.fillRect(0, 0, VW, VH);
  if (dawn > 0) { ctx.fillStyle = `rgba(255,170,110,${dawn * 0.12})`; ctx.fillRect(0, 0, VW, VH); }

  // light pass: glows burn through the dark
  ctx.globalCompositeOperation = "lighter";
  for (const d of Q) if (d.light) blit(d.S.l, d, cx, cy);
  for (const b of bolts) {
    const k = 1 - b.t / 0.2;
    ctx.lineJoin = "bevel";
    for (const [w, c] of [[5, `rgba(60,110,255,${0.35 * k})`], [2, `rgba(150,220,255,${0.9 * k})`], [1, `rgba(255,255,255,${k})`]]) {
      ctx.lineWidth = w;
      ctx.strokeStyle = c;
      ctx.beginPath();
      b.pts.forEach(([x, y], i) => (i ? ctx.lineTo(Math.round(x - cx), Math.round(y - cy)) : ctx.moveTo(Math.round(x - cx), Math.round(y - cy))));
      ctx.stroke();
    }
  }
  ctx.globalCompositeOperation = "source-over";

  // damage numbers
  for (const n of nums) {
    const k = n.t / 0.7, x0 = Math.round(n.x - cx - n.v.length * 2), y0 = Math.round(n.y - cy - 10 * Math.sin(Math.min(1, k * 2.2) * 1.4) - k * 4);
    ctx.globalAlpha = k > 0.75 ? (1 - k) / 0.25 : 1;
    let x = x0;
    for (const ch of n.v) { const g = DIGITS[n.col][ch]; if (g) { ctx.drawImage(g, x, y0); x += g.width - 1; } }
    ctx.globalAlpha = 1;
  }

  // the player's flame bar
  if (!attract) {
    const bw = 22, bx = Math.round(px - bw / 2), by = Math.round(P.y - cy + 7);
    ctx.fillStyle = "#120a14"; ctx.fillRect(bx - 1, by - 1, bw + 2, 4);
    ctx.fillStyle = "#3a1a14"; ctx.fillRect(bx, by, bw, 2);
    ctx.fillStyle = hpK > 0.3 ? "#ffb03a" : "#ff4a3a"; ctx.fillRect(bx, by, Math.round(bw * hpK), 2);
  }
  if (hurtFlash > 0) { ctx.fillStyle = `rgba(255,40,30,${hurtFlash * 0.5})`; ctx.fillRect(0, 0, VW, VH); }

  // touch stick
  if (stick.on) {
    const r = cv.getBoundingClientRect(), k = VW / r.width, sx = (stick.x0 - r.left) * k, sy = (stick.y0 - r.top) * k;
    ctx.strokeStyle = "rgba(255,220,160,0.35)"; ctx.lineWidth = 1;
    ctx.beginPath(); ctx.arc(sx, sy, 44 * k, 0, TAU); ctx.stroke();
    ctx.fillStyle = "rgba(255,220,160,0.45)";
    ctx.beginPath(); ctx.arc(sx + stick.dx * 44 * k, sy + stick.dy * 44 * k, 14 * k, 0, TAU); ctx.fill();
  }
}

// ---------- HUD ----------

const hud = { t: "", lv: "", k: "", c: "", xp: -1, boss: "" };
function updateHud() {
  const left = Math.max(0, RUN - time), t = `${String(Math.floor(left / 60)).padStart(2, "0")}:${String(Math.floor(left % 60)).padStart(2, "0")}`;
  if (t !== hud.t) $("timer").textContent = hud.t = t;
  const lv = `Lv ${P.lvl}`;
  if (lv !== hud.lv) $("lv").textContent = hud.lv = lv;
  const k = String(kills);
  if (k !== hud.k) $("kills").textContent = hud.k = k;
  const c = String(coins);
  if (c !== hud.c) $("coins").textContent = hud.c = c;
  const xp = Math.round((P.xp / P.next) * 1000);
  if (xp !== hud.xp) { hud.xp = xp; $("xpfill").style.width = xp / 10 + "%"; }
  const boss = enemies.find((e) => e.boss);
  const bs = boss ? String(Math.round((boss.hp / boss.max) * 100)) : "";
  if (bs !== hud.boss) {
    hud.boss = bs;
    $("boss").hidden = !boss;
    if (boss) $("bossfill").style.width = bs + "%";
  }
}
function updateSkillBar() {
  const w = Object.entries(P.w).map(([k, L]) => `<span class="sk">${WEAPONS[k].name} <b>${L}</b></span>`);
  const p = Object.entries(P.p).map(([k, L]) => `<span class="sk pv">${PASSIVES[k].name} <b>${L}</b></span>`);
  $("skills").innerHTML = w.concat(p).join("");
}
let bannerT = 0;
function showBanner(s) {
  const b = $("banner");
  b.textContent = s;
  b.classList.remove("go");
  void b.offsetWidth;
  b.classList.add("go");
  clearTimeout(bannerT);
  bannerT = setTimeout(() => b.classList.remove("go"), 2600);
}

const show = (id) => { $(id).hidden = false; };
const hide = (id) => { $(id).hidden = true; };

// ---------- flow ----------

let best = 0, bank = 0;
try { best = +localStorage.getItem("cs-best") || 0; bank = +localStorage.getItem("cs-coins") || 0; } catch {}
function fmt(s) { return `${Math.floor(s / 60)}분 ${String(Math.floor(s % 60)).padStart(2, "0")}초`; }
function save() {
  best = Math.max(best, time);
  bank += coins;
  try { localStorage.setItem("cs-best", String(best)); localStorage.setItem("cs-coins", String(bank)); } catch {}
}
function stats() {
  return `<div><span>버틴 시간</span><b>${fmt(time)}</b></div><div><span>레벨</span><b>${P.lvl}</b></div><div><span>처치</span><b>${kills}</b></div><div><span>코인</span><b>${coins}</b></div>`;
}

function start() {
  if (!AC) { try { AC = new (window.AudioContext || window.webkitAudioContext)(); } catch {} }
  AC?.resume?.();
  newRun();
  ["title", "over", "win", "pause"].forEach(hide);
  show("hud");
  state = "play";
  showBanner("새벽까지 버텨라");
}
function gameOver() {
  state = "over";
  snd("die", 300, 0.9, "sawtooth", 0.07, 0.25);
  $("overstats").innerHTML = stats();
  $("revive").hidden = revived;
  show("over");
}
function win() {
  state = "win";
  save();
  snd("win", 523, 0.5, "triangle", 0.07, 2);
  $("winstats").innerHTML = stats();
  show("win");
}
function togglePause() {
  if (state === "play") { state = "pause"; show("pause"); }
  else if (state === "pause") { state = "play"; hide("pause"); }
}
$("start").addEventListener("click", start);
$("again").addEventListener("click", () => { save(); start(); });
$("again2").addEventListener("click", start);
$("resume").addEventListener("click", togglePause);
$("pausebtn").addEventListener("click", togglePause);
$("revive").addEventListener("click", () => {
  // rewarded ad slot: on CrazyGames this would show a rewarded video first
  revived = true;
  P.hp = P.max;
  P.inv = 2;
  for (const e of enemies) if (!e.boss && Math.hypot(e.x - P.x, e.y - P.y) < 90) e.hp = 0, kill(e);
  enemies = enemies.filter((e) => e.hp > 0);
  addFx(SPR.levelup, P.x, P.y + 2, { follow: P });
  hide("over");
  state = "play";
});
$("double").addEventListener("click", () => {
  // rewarded ad slot: double the coins from this run
  bank += coins;
  try { localStorage.setItem("cs-coins", String(bank)); } catch {}
  coins *= 2;
  $("winstats").innerHTML = stats();
  $("double").disabled = true;
});
const muteBtn = $("mute");
const syncMute = () => { muteBtn.textContent = muted ? "소리 꺼짐" : "소리 켜짐"; muteBtn.setAttribute("aria-pressed", String(!muted)); };
muteBtn.addEventListener("click", () => { muted = !muted; try { localStorage.setItem("cs-muted", muted ? "1" : "0"); } catch {} syncMute(); });
syncMute();
document.addEventListener("visibilitychange", () => { if (document.hidden && state === "play") togglePause(); });

// ---------- attract mode behind the title ----------

function attract(dt) {
  time += dt;
  P.t += dt;
  if (enemies.length < 14 && Math.random() < dt * 3) {
    const types = ["slime", "bat", "ghost", "eye"];
    const e = spawnEnemy(types[Math.floor(Math.random() * types.length)], { d: rnd(90, 200) });
    e.wa = rnd(0, TAU);
  }
  for (const e of enemies) {
    e.t += dt;
    e.wa += rnd(-1, 1) * dt;
    e.x += Math.cos(e.wa) * e.spd * 0.4 * dt;
    e.y += Math.sin(e.wa) * e.spd * 0.4 * dt;
    const d = Math.hypot(e.x - P.x, e.y - P.y);
    if (d < 60) e.wa = Math.atan2(e.y - P.y, e.x - P.x);
    if (d > 320) e.hp = 0;
  }
  enemies = enemies.filter((e) => e.hp > 0);
  for (const f of fxs) f.t += dt;
  fxs = fxs.filter((f) => f.t < f.S.dur);
  P.orbA += dt * 2.6;
  P.orbs = [[P.x + Math.cos(P.orbA) * 40, P.y - 10 + Math.sin(P.orbA) * 32]];
}

// ---------- main loop ----------

let last = 0, ready = false;
function loop(now) {
  requestAnimationFrame(loop);
  const dt = Math.min(1 / 20, (now - last) / 1000 || 0);
  last = now;
  if (!ready) return;
  if (state === "play") update(dt);
  else if (state === "title") attract(dt);
  render(state === "title");
  if (state !== "title") updateHud();
}

// ---------- boot: bake in small slices so the title screen paints at once ----------

async function boot() {
  const bar = $("loadfill"), btn = $("start");
  const tick = () => new Promise((r) => setTimeout(r, 0));
  bakeGround();
  bakeDigits();
  for (let i = 0; i < BAKES.length; i++) {
    const [k, mod, o] = BAKES[i];
    SPR[k] = bake(mod, o);
    bar.style.width = ((i + 1) / BAKES.length) * 100 + "%";
    await tick();
  }
  newRun();
  ready = true;
  btn.disabled = false;
  btn.textContent = "불 붙이기";
  $("loading").hidden = true;
  if (best) $("best").textContent = `최고 기록 ${fmt(best)} · 모은 코인 ${bank}`;
  window.__ready = performance.now();
  // test hooks for automated playtests
  window.__cs = { get P() { return P; }, get state() { return state; }, get n() { return enemies.length; }, skip(t) { time = t; },
    sim(sec) {
      // headless balance check: a simple bot dodges the crowd and grabs pickups
      const log = [];
      for (let i = 0; i < sec * 30 && (state === "play" || state === "level"); i++) {
        if (state === "level") { pickCard(Math.floor(Math.random() * cards.length)); continue; }
        let ax = 0, ay = 0;
        for (const e of enemies) { const dx = P.x - e.x, dy = P.y - e.y, d2 = dx * dx + dy * dy; if (d2 < 120 * 120) { ax += dx / d2; ay += dy / d2; } }
        const g = gems.find((g) => Math.hypot(g.x - P.x, g.y - P.y) < 120);
        if (g && Math.hypot(ax, ay) < 0.02) { ax += (g.x - P.x) * 0.001; ay += (g.y - P.y) * 0.001; }
        const l = Math.hypot(ax, ay) || 1;
        stick.on = true; stick.dx = ax / l; stick.dy = ay / l;
        update(1 / 30);
        if (i % 900 === 0) log.push(`${Math.round(time)}s lv${P.lvl} hp${Math.round(P.hp)} en${enemies.length} k${kills}`);
      }
      stick.on = false;
      log.push(`END ${state} ${Math.round(time)}s lv${P.lvl} k${kills} ${JSON.stringify(P.w)}`);
      return log;
    }, give(k, L) { P.w[k] = L; updateSkillBar(); } };
}
requestAnimationFrame(loop);
boot();
