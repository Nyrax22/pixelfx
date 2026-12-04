// The rules of the defense: one road from the gate down to the heart, build spots beside it, blood
// as money. Intruders walk the road in waves; traps built on the spots hurt them; the heart's own
// hand throws them into the rock; every few waves the heart wakes a little more (a card to keep).
// No DOM, no drawing: the renderer and the UI read the state and drain `run.events`.

import TD from "../data/td.json";
import { WP, ZONES, HEART_WP, ENT_WP, GATE_WP, MAP, wpXY, nearestWp } from "./map.js";
import { flyStep, hollowAt, ceilingAbove, G } from "./phys.js";

export { TD, WP, ZONES, HEART_WP, ENT_WP, GATE_WP, wpXY, hollowAt };

// ---------------------------------------------------------------- the road
/** Waypoint ids from the far end of the surface to the heart, by the shortest walk. */
export const ROUTE = (() => {
  const prev = new Map([[ENT_WP, null]]), q = [ENT_WP];
  while (q.length) {
    const w = q.shift();
    if (w === HEART_WP) break;
    for (const nb of WP[w].nb) if (!prev.has(nb)) { prev.set(nb, w); q.push(nb); }
  }
  const out = [];
  for (let w = HEART_WP; w != null; w = prev.get(w)) out.unshift(w);
  return out;
})();
const IDX = new Map(ROUTE.map((w, i) => [w, i]));
const SEG = ROUTE.map((w, i) => (i < ROUTE.length - 1 ? Math.hypot(WP[ROUTE[i + 1]].x - WP[w].x, WP[ROUTE[i + 1]].y - WP[w].y) : 0));
const ACC = SEG.reduce((a, s, i) => (a.push(a[i] + s), a), [0]);
export const ROUTE_LEN = ACC[ACC.length - 1];
/** The build spots: each one a waypoint on the road. */
export const SPOTS = (MAP.spots ?? []).map(([x, y], i) => ({ i, w: nearestWp(x, y, 40, (p) => IDX.has(p.id)), x, y }));
const routeAt = (x, y, maxR = Infinity) => nearestWp(x, y, maxR, (p) => IDX.has(p.id));

// ---------------------------------------------------------------- random
function rng(run) {
  return () => {
    let t = (run.rs = (run.rs + 0x6d2b79f5) >>> 0);
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}
const pick = (R, arr) => arr[Math.floor(R() * arr.length)];

// ---------------------------------------------------------------- a run
export function newRun(seed = (Math.random() * 2 ** 31) | 0) {
  const rooms = {};
  for (const z of Object.values(ZONES)) rooms[z.id] = { type: z.kind === "heart" ? "heart" : z.kind === "entrance" ? "entrance" : "hall", open: true };
  const run = {
    td: 1, v: 5, seed, rs: seed >>> 0 || 1, phase: "wave", night: 1, wave: 0, waveTotal: 0, dur: TD.horde.dur,
    xp: 0, lvl: 1, xpNeed: TD.horde.xp0, spawnAcc: 0, events2: [], bossAt: [...TD.horde.bosses], rushAt: 30, placing: null, boss: null,
    blood: TD.start.blood, heart: { hp: TD.start.lives, max: TD.start.lives }, rooms,
    cards: [], monsters: [], advs: [], rocks: [], spawnQ: [], spawnT: 0, nextT: 0, t: 0, uid: 1,
    relics: [], mods: {}, offer: null, kills: 0, leaked: 0, events: [], result: null,
    cd: { grab: 0, rockfall: 0, roll: 0 }, streak: { n: 0, t: 0, best: 0 }, speed: 1,
    hand: { n: TD.hand.charges, max: TD.hand.charges, t: 0 }, chain: { n: 0, t: 0 }, air: 0,
    stats: { devour: 0, devourBy: {}, strikes: 0, airMax: 0, awakens: 0, bigThrow: 0, lashKills: 0 }, missions: [], missionsDone: 0,
    // the renderer reads these from the old rules; keep them harmless
    rage: 0, rageNeed: TD.awaken.need, awakeT: 0, mercy: [], day: 1,
  };
  // the dungeon starts with one crossbow and one spike plate so the first kills come at once
  placeTower(run, TD.horde.startSpots[0], "arrow");
  placeTower(run, TD.horde.startSpots[1], "spike");
  run.events.length = 0;
  run.preview = null;
  run.beast = newBeast(); run.mut = {}; run.input = {};
  for (let i = 0; i < 3; i++) nextMission(run);
  return run;
}
const mod = (run, k) => run.mods[k] ?? 0;
const has = (run, id) => run.relics.includes(id);

// ---------------------------------------------------------------- building
export const towerDef = (id) => TD.towers[id];
export const MAX_LVL = 6;
/** A tower's numbers at any level: the table for 1-3, then each level beyond hits harder and faster. */
export function lvStats(id, lvl) {
  const T = TD.towers[id].lv;
  if (lvl <= 3) return T[lvl - 1];
  const b = T[2], k = lvl - 3, o = { ...b };
  if (b.dmg) o.dmg = Math.round(b.dmg * Math.pow(1.45, k));
  if (b.every) o.every = +(b.every * Math.pow(0.9, k)).toFixed(2);
  if (b.r) o.r = b.r + 6 * k;
  if (b.chain) o.chain = b.chain + k;
  if (b.hp) o.hp = Math.round(b.hp * Math.pow(1.4, k));
  if (b.atk) o.atk = b.atk * Math.pow(1.4, k);
  if (b.burn) o.burn = b.burn * Math.pow(1.4, k);
  if (b.bleed) o.bleed = b.bleed * Math.pow(1.4, k);
  return o;
}
function placeTower(run, spot, id) {
  const S = SPOTS[spot];
  const t = { uid: run.uid++, id, spot, w: S.w, lvl: 1, spent: 0, cd: 0.3, hp: 0, disabledT: 0, kills: 0 };
  run.cards.push(t);
  run.events.push({ t: "place", w: S.w, id, spot });
  if (id === "nest") refillNest(run, t, true);
  return t;
}
export function costOf(run, id, lvl) {
  const c = TD.towers[id].lv[lvl - 1].cost;
  return Math.round(c * (has(run, "cheap") ? 0.85 : 1));
}
export const towerAt = (run, spot) => run.cards.find((c) => c.spot === spot) ?? null;
export function build(run, spot, id) {
  if (towerAt(run, spot) || !TD.towers[id]) return false;
  const cost = costOf(run, id, 1);
  if (run.blood < cost) return false;
  run.blood -= cost;
  const S = SPOTS[spot];
  const t = { uid: run.uid++, id, spot, w: S.w, lvl: 1, spent: cost, cd: 0.3, hp: 0, disabledT: 0, kills: 0 };
  run.cards.push(t);
  run.events.push({ t: "place", w: S.w, id, spot });
  if (id === "nest") refillNest(run, t, true);
  return true;
}
export function upgrade(run, spot) {
  const t = towerAt(run, spot);
  if (!t || t.lvl >= 3) return false;
  const cost = costOf(run, t.id, t.lvl + 1);
  if (run.blood < cost) return false;
  run.blood -= cost; t.spent += cost; t.lvl++;
  run.events.push({ t: "upgrade", w: t.w, id: t.id, lvl: t.lvl, spot });
  if (t.id === "nest") { for (const m of run.monsters) if (m.owner === t.uid) { const L = nestLv(run, t); m.max = L.hp; m.hp = L.hp; m.atk = L.atk; } refillNest(run, t, true); }
  return true;
}
export function sell(run, spot) {
  const t = towerAt(run, spot);
  if (!t) return false;
  run.blood += Math.floor(t.spent * TD.sellBack);
  run.cards = run.cards.filter((c) => c !== t);
  run.monsters = run.monsters.filter((m) => m.owner !== t.uid);
  run.events.push({ t: "sell", w: t.w, spot });
  return true;
}

// slimes from a nest stand on the road next to it and hold the line
function nestLv(run, t) {
  const L = lvStats("nest", t.lvl);
  return { ...L, hp: Math.round(L.hp * (has(run, "slimeHp") ? 1.7 : 1)), atk: L.atk * (has(run, "slimeHp") ? 1.4 : 1) };
}
function refillNest(run, t, now = false) {
  const L = nestLv(run, t);
  const mine = run.monsters.filter((m) => m.owner === t.uid);
  t.waiting ??= 0;
  const i0 = IDX.get(t.w);
  for (let k = mine.length; k < L.count; k++) {
    if (!now && t.waiting > 0) return;
    const slot = [0, -3, 3][k] ?? 0;
    const w = ROUTE[Math.max(1, Math.min(ROUTE.length - 3, i0 + slot))];
    const m = { id: run.uid++, w, species: "slime", palette: ["#12040a", "#3a0812", "#64101e", "#a01c2c", "#e03a44", "#ff8a8a", "#ffe0e0"], hp: L.hp, max: L.hp, atk: L.atk, rate: 1, cd: 0, hitT: 0, owner: t.uid, traits: [], face: k % 2 ? 1 : -1, name: null };
    run.monsters.push(m);
    run.events.push({ t: "summon", w, m });
    t.waiting = L.respawn;
  }
}

// ---------------------------------------------------------------- waves
function makeWave(run, g) {
  const R = rng(run);
  const last = g === run.waveTotal - 1, n = g + 1;
  const pool = ["warrior", "rogue"];
  if (g >= 1) pool.push("mage");
  if (g >= 3) pool.push("cleric");
  const groups = [];
  let budget = 34 + g * 26 + g * g * 1.6;
  const price = { warrior: 6, rogue: 4.5, mage: 6.5, cleric: 7.5, knight: 26 };
  if (g >= 5 && g % 2 === 1) { const k = 1 + Math.floor((g - 5) / 4); groups.push(["knight", k]); budget -= price.knight * k; }
  while (budget > 4) {
    const cls = pick(R, pool), cnt = Math.max(2, Math.min(8, Math.round(budget / price[cls] * (0.35 + R() * 0.3))));
    groups.push([cls, cnt]);
    budget -= cnt * price[cls];
  }
  if (last) groups.push(["boss", 1]);
  return { n, groups, band: pick(R, TD.bands), captain: pick(R, TD.captains), hp: 1 + g * 0.09 + Math.max(0, g - 8) * 0.09 };
}
/** Start the next wave now (from the build phase, or early while the countdown runs). */
export function callWave(run) {
  if (run.phase === "relic" || run.phase === "end") return false;
  if (run.wave >= run.waveTotal) return false;
  const early = run.phase === "wave" && run.nextT > 0 ? Math.round(run.nextT * TD.earlyBonus) : 0;
  if (run.phase === "wave" && (run.spawnQ.length || run.nextT <= 0)) return false;
  if (early) { run.blood += early; run.events.push({ t: "early", amount: early }); }
  const W = run.preview;
  const R = rng(run);
  let lane = 0;
  for (const [cls, cnt] of W.groups) for (let i = 0; i < cnt; i++) run.spawnQ.push(makeAdv(run, cls, W.hp, lane++ % 3 - 1, R));
  run.spawnT = 0;
  run.wave++;
  run.phase = "wave";
  run.nextT = 0;
  run.events.push({ t: "wave", band: W.band, captain: W.captain, n: run.wave, of: run.waveTotal, party: run.spawnQ.map((a) => a.cls), boss: W.groups.some((g) => g[0] === "boss") });
  run.preview = run.wave < run.waveTotal ? makeWave(run, run.wave) : null;
  return true;
}
function makeAdv(run, cls, hpK, lane, R) {
  const E = TD.enemies[cls];
  const hp = Math.round(E.hp * hpK);
  return {
    id: run.uid++, cls, hp, max: hp, speed: E.speed * (0.92 + R() * 0.16), armor: E.armor, mres: E.mres, atk: E.atk, rate: E.rate, cd: 0,
    bounty: E.bounty, lives: E.lives, boss: cls === "boss", skin: E.skin, scale: E.scale ?? 1, ranged: E.ranged ?? 0, heal: E.heal ?? 0, healT: E.healEvery ?? 0,
    i: 0, cell: ROUTE[0], next: ROUTE[1], prog: 0, lane, face: 1, fly: null, frozenT: 0, dazeT: 0, slowT: 0, slowK: 0, burnT: 0, burnDps: 0, bleedT: 0, bleedDps: 0,
    hitT: 0, dead: false, out: false, gear: [...(E.armor >= 0.3 ? ["physical"] : []), ...(E.mres >= 0.3 ? ["arcane"] : [])], courage: 1, courageMax: 1, state: "walk", trig: [], name: TD.enemies[cls].name,
  };
}
const active = (a) => !a.dead && !a.out;
const targetable = (a) => active(a) && !a.npc;
/** How far along the road an intruder is: the front of the line is who traps aim at. */
const travel = (a) => (a.fly ? ACC[a.i] ?? 0 : ACC[a.i] + SEG[a.i] * a.prog);

export function advPos(a) {
  if (a.fly) return [a.fly.x, a.fly.y];
  const A = WP[a.cell];
  if (a.next == null) return [A.x, A.y];
  const B = WP[a.next];
  return [A.x + (B.x - A.x) * a.prog, A.y + (B.y - A.y) * a.prog];
}
const dist = (a, x, y) => { const [ax, ay] = advPos(a); return Math.hypot(ax - x, ay - y); };
export const advsNear = (run, x, y, r) => run.advs.filter((a) => targetable(a) && dist(a, x, y) <= r);

// ---------------------------------------------------------------- damage
function deal(run, a, amount, el, src = {}) {
  if (!targetable(a) || amount <= 0) return 0;
  let dmg = amount;
  if (el === "physical") dmg *= 1 - a.armor;
  else if (el === "fire" || el === "arcane") dmg *= 1 - a.mres;
  if (a.sticky > 0 && has(run, "sticky")) dmg *= 1.2;
  dmg = Math.max(0.5, Math.round(dmg * 10) / 10);
  a.hp -= dmg;
  a.hitT = 0.18;
  const [x, y] = advPos(a);
  if (!src.dot) run.events.push({ t: "dmg", id: a.id, amount: dmg, el, x, y, boosted: amount >= 20 });
  else { a.dot = (a.dot ?? 0) + dmg; if (a.dot >= 1) { run.events.push({ t: "dmg", id: a.id, amount: Math.floor(a.dot), el, dot: true, x, y }); a.dot -= Math.floor(a.dot); } }
  if (a.hp > 0 && has(run, "execute") && !a.boss && a.hp / a.max < 0.12) { run.events.push({ t: "execute", id: a.id, x, y }); a.hp = 0; }
  if (a.hp <= 0) kill(run, a, src);
  return dmg;
}
function kill(run, a, src) {
  a.dead = true; a.hp = 0;
  run.kills++;
  run.rage = Math.min(run.rageNeed, run.rage + 1);
  const [x, y] = advPos(a);
  const gain = Math.round(a.bounty * (has(run, "bounty") ? 1.3 : 1));
  run.blood += gain;
  run.xp += TD.enemies[a.cls].xp ?? 1;
  if (a.boss && a.final) run.bossDown = true;
  if (a === run.boss) run.boss = null;
  const sk = run.streak;
  sk.n = sk.t > 0 ? sk.n + 1 : 1; sk.t = 2.2; sk.best = Math.max(sk.best, sk.n);
  if ([10, 25, 50, 100, 150, 200, 300, 400, 500, 750, 1000].includes(sk.n)) { run.rage = Math.min(run.rageNeed, run.rage + 3); run.events.push({ t: "streak", n: sk.n, bonus: 0 }); }
  const fv = a.fly ? [a.fly.vx, a.fly.vy] : null;
  a.fly = null;
  if (src.tower) { src.tower.kills++; if (!src.devoured) feed(run, src.tower, 0.015); }
  run.events.push({ t: "death", devoured: !!src.devoured, id: a.id, x, y, fv, cls: a.skin === "boss" ? "boss" : a.cls, boss: a.boss, big: a.scale > 1 || src.big, from: src.from ?? null, bounty: gain,
    last: !!(a.boss && a.final) });
  // burning bodies go up like torches
  if (a.burnT > 0 && has(run, "pyre")) {
    run.events.push({ t: "pyre", x, y });
    for (const o of advsNear(run, x, y, 36)) if (o !== a) deal(run, o, 12, "fire", {});
  }
}

// ---------------------------------------------------------------- the heart's hand and the rock
export function launch(run, a, vx, vy) {
  if (!targetable(a) || a.boss) return;
  const heavy = a.boss ? 0.15 : a.scale > 1 ? 0.45 : a.cls === "warrior" ? 0.8 : 1;
  const [x, y] = advPos(a);
  if (a.fly) { a.fly.vx += vx * heavy; a.fly.vy = Math.min(a.fly.vy, vy * heavy); a.fly.ground = false; return; }
  a.fly = { x, y: y - 1, vx: vx * heavy, vy: vy * heavy, t: 0, hit: [] };
  a.next = null; a.prog = 0;
}
export function grab(run, id) {
  if (run.phase === "end" || run.hand.n < 1 || run.advs.some((o) => o.fly?.held)) return { ok: false, why: "cd" };
  const a = run.advs.find((x) => x.id === id);
  if (!a || !targetable(a)) return { ok: false };
  if (a.boss || a.scale > 1.2) { run.events.push({ t: "tooHeavy", id }); return { ok: false, why: "heavy" }; }
  const [x, y] = advPos(a);
  run.hand.n--;
  // snatching a body out of the air keeps the juggle going
  const air = a.fly && !a.fly.held ? (a.fly.air ?? 0) + 1 : 0;
  if (air) { run.stats.airMax = Math.max(run.stats.airMax, air); run.events.push({ t: "airGrab", n: air, x, y }); run.rage = Math.min(run.rageNeed, run.rage + air); checkMissions(run); }
  a.fly = { x, y, vx: 0, vy: 0, t: 0, hit: [], held: true, holdT: 0, air, kills: 0 };
  a.next = null; a.prog = 0;
  run.events.push({ t: "grab", id, x, y });
  return { ok: true };
}
export function holdAt(run, x, y) {
  const a = run.advs.find((o) => o.fly?.held);
  if (!a) return false;
  const f = a.fly, open = (px, py) => hollowAt(run.rooms, px, py) && hollowAt(run.rooms, px, py - 12);
  const dx = x - f.x, dy = y - f.y, steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 2));
  for (let i = 1; i <= steps; i++) {
    const px = f.x + dx / steps, py = f.y + dy / steps;
    if (open(px, py)) { f.x = px; f.y = py; } else if (open(px, f.y)) f.x = px; else if (open(f.x, py)) f.y = py; else break;
  }
  return true;
}
export function fling(run, vx, vy) {
  const a = run.advs.find((o) => o.fly?.held);
  if (!a) return false;
  const f = a.fly, sp = Math.hypot(vx, vy), max = TD.abilities.grab.flingMax, k = sp > max ? max / sp : 1;
  const heavy = a.cls === "warrior" ? 0.8 : 1;
  f.vx = vx * k * heavy; f.vy = vy * k * heavy; f.held = false; f.ground = false; f.t = 0;
  f.thrownAt = run.t;
  run.events.push({ t: "fling", id: a.id, x: f.x, y: f.y, speed: sp * k });
  return true;
}
function flyAdv(run, a, dt) {
  const f = a.fly;
  if (f.held) { f.holdT += dt; if (f.holdT > 2.2) fling(run, 0, 0); return; }
  f.t += dt;
  const heavy = has(run, "heavyHand") ? 1.6 : 1;
  const hit = (kind, v) => {
    if (!targetable(a)) return;
    const thr = kind === "floor" ? 230 : 170;
    if (v <= thr) return;
    const dmg = (v - thr) * (kind === "floor" ? 0.08 : 0.075) * heavy * (1 + run.wave * 0.06);
    run.events.push({ t: "slam", id: a.id, kind, v, x: f.x, y: f.y, vx: f.vx, vy: f.vy });
    deal(run, a, dmg, "true", { big: v > 420 });
  };
  const air = flyStep(run.rooms, f, dt, hit, { height: 16 });
  if (!targetable(a)) { a.fly = null; return; }
  const sp = Math.hypot(f.vx, f.vy);
  if (sp > 220) for (const o of run.advs) {
    if (o === a || !targetable(o) || f.hit.includes(o.id) || o.fly) continue;
    const [ox, oy] = advPos(o);
    if (Math.abs(ox - f.x) < 11 && Math.abs(oy - f.y) < 16) {
      f.hit.push(o.id);
      run.events.push({ t: "bowl", id: o.id, x: ox, y: oy });
      deal(run, o, sp * 0.035 * heavy, "true", {});
      if (!targetable(o)) { f.kills = (f.kills ?? 0) + 1; if (f.kills === 3) { run.stats.strikes++; run.events.push({ t: "strike", x: ox, y: oy }); run.xp += 3; checkMissions(run); } }
      if (targetable(o)) launch(run, o, f.vx * 0.7, -140 - sp * 0.15);
      f.vx *= 0.75;
    }
  }
  // our signature: throw them into your own traps
  if (!f.held && f.t > 0.05) trapCombo(run, a, f, air);
  if (!targetable(a)) { a.fly = null; return; }
  if (f.y > MAP.H + 20) return kill(run, a, {});
  if (!air || f.t > 5) {
    const w = routeAt(f.x, f.y, 60) ?? routeAt(f.x, f.y);
    a.fly = null;
    a.i = Math.min(IDX.get(w), ROUTE.length - 2); a.cell = ROUTE[a.i]; a.next = ROUTE[a.i + 1]; a.prog = 0;
    a.frozenT = Math.max(a.frozenT, 0.7); a.dazeT = Math.max(a.dazeT, 0.7);
    run.events.push({ t: "land", id: a.id });
  }
}
function combo(run, a, kind, text, x, y) {
  const bonus = TD.awaken.comboBlood;
  run.blood += bonus;
  run.rage = Math.min(run.rageNeed, run.rage + TD.awaken.perCombo);
  run.combos = (run.combos ?? 0) + 1;
  run.events.push({ t: "combo", kind, text, bonus, x, y, id: a.id });
}
/** Our signature: throw an intruder into an organ and it swallows them whole, and grows. */
function trapCombo(run, a, f, air) {
  for (const t of run.cards) {
    const [tx, ty] = wpXY(t.w);
    const top = t.id === "arrow" ? ty - 52 : t.id === "tesla" ? ty - 46 : ty - 30;
    if (Math.abs(f.x - tx) > 16 || f.y < top - 6 || f.y > ty + 6) continue;
    if (t.id === "spike" && air && f.y < ty - 10) continue; // the maw only catches what lands on it
    const L = lvStats(t.id, t.lvl);
    t.fireT = run.t;
    run.rage = Math.min(run.rageNeed, run.rage + TD.awaken.perCombo);
    run.combos = (run.combos ?? 0) + 1;
    if (a.scale > 1) {
      // too big to swallow: it tears a mouthful out instead
      run.events.push({ t: "combo", kind: t.id, text: "물어뜯기!", bonus: 0, x: f.x, y: f.y, id: a.id });
      deal(run, a, (L.dmg ?? 10) * 5, "true", { tower: t, big: true });
      if (targetable(a)) { a.fly = null; const w = routeAt(f.x, f.y, 60) ?? routeAt(f.x, f.y); a.i = Math.min(IDX.get(w), ROUTE.length - 2); a.cell = ROUTE[a.i]; a.next = ROUTE[a.i + 1]; a.prog = 0; }
    } else {
      const ch = run.chain; ch.n = ch.t > 0 ? ch.n + 1 : 1; ch.t = TD.hand.chainWindow;
      run.events.push({ t: "devour", kind: t.id, x: tx, y: ty, ax: f.x, ay: f.y, id: a.id, spot: t.spot, chain: ch.n, air: f.air ?? 0 });
      run.xp += 2 * ch.n + (f.air ?? 0) * 2;
      run.stats.devour++; run.stats.devourBy[t.id] = (run.stats.devourBy[t.id] ?? 0) + 1;
      kill(run, a, { tower: t, big: true, devoured: true });
      feed(run, t, 1 + Math.floor((ch.n - 1) / 2));
      checkMissions(run);
    }
    return;
  }
}
/** Organs grow by eating: a few bodies and they swell to the next stage. */
function feed(run, t, n) {
  if (t.lvl >= MAX_LVL) return;
  t.feed = (t.feed ?? 0) + n;
  t.feedNeed = 2 + t.lvl;
  if (t.feed >= t.feedNeed) {
    t.feed = 0; t.lvl++; t.feedNeed = 2 + t.lvl;
    run.events.push({ t: "upgrade", w: t.w, id: t.id, lvl: t.lvl, spot: t.spot, fed: true });
    if (t.id === "nest") { for (const m of run.monsters) if (m.owner === t.uid) { const L = nestLv(run, t); m.max = L.hp; m.hp = L.hp; m.atk = L.atk; } refillNest(run, t, true); }
  }
}
/** The heart is not helpless: its tendrils lash whoever comes close and hurl them back up the road. */
function heartLash(run, dt) {
  const H = TD.heart;
  run.lashCd = Math.max(0, (run.lashCd ?? 0) - dt * (run.awakeT > 0 ? 2 : 1));
  if (run.lashCd > 0) return;
  const [hx, hy] = wpXY(HEART_WP);
  const a = run.advs.filter((o) => targetable(o) && !o.fly && Math.hypot(advPos(o)[0] - hx, advPos(o)[1] - hy) < H.reach).sort((p, q) => travel(q) - travel(p))[0];
  if (!a) return;
  run.lashCd = H.every;
  const [ax, ay] = advPos(a);
  run.events.push({ t: "lash", id: a.id, x: ax, y: ay });
  deal(run, a, H.dmg * (1 + run.wave * 0.06), "true", { big: true });
  if (targetable(a)) launch(run, a, (ax < hx ? -1 : 1) * H.knock, -H.knock * 0.8);
}
/** The dungeon wakes: for a while every trap works twice as fast and the hand never tires. */
export function awaken(run) {
  if (run.phase !== "wave" || run.rage < run.rageNeed || run.awakeT > 0) return false;
  run.rage = 0;
  run.awakeT = TD.awaken.dur;
  run.hand.n = run.hand.max;
  run.events.push({ t: "awaken" });
  run.stats.awakens++; checkMissions(run);
  return true;
}
/** Ability by button: drop the ceiling or roll a boulder back up the road. */
export function cast(run, kind, x, y) {
  if (run.phase === "end" || run.cd[kind] > 0) return false;
  const A = TD.abilities[kind];
  const w = routeAt(x, y + 10, 80);
  if (w == null) return false;
  const [wx, wy] = wpXY(w);
  if (kind === "rockfall") {
    const n = A.count + (has(run, "landslide") ? 4 : 0);
    for (let i = 0; i < n; i++) {
      const rx = wx + (i - (n - 1) / 2) * 9 + (Math.random() - 0.5) * 6;
      if (!hollowAt(run.rooms, rx, wy - 4)) continue;
      run.rocks.push({ kind: "drop", x: rx, y: ceilingAbove(run.rooms, rx, wy - 4) + 3, vx: 0, vy: 0, t: -i * 0.07 - Math.random() * 0.05, hit: [], dmg: A.dmg, stun: A.stun });
    }
    run.events.push({ t: "rumble", x: wx, y: wy });
    run.cd.rockfall = A.cd - (has(run, "landslide") ? 4 : 0);
  } else {
    const n = has(run, "boulderX") ? 2 : 1;
    for (let k = 0; k < n; k++) run.rocks.push({ kind: "roll", x: wx + k * 16, y: wy - 1, vx: 0, vy: 0, ground: true, t: -k * 0.35, hit: [], dmg: A.dmg, knock: A.knock, speed: A.speed, i: IDX.get(w) });
    run.events.push({ t: "spell", id: "roll", w });
    run.cd.roll = A.cd;
  }
  return true;
}
function stepRocks(run, dt) {
  for (const r of run.rocks) {
    r.t += dt;
    if (r.t < 0) continue;
    let gone = false;
    if (r.kind === "roll") {
      // a boulder rolls back up the road toward the gate, over everyone on it
      const f = Math.max(0, r.i - 1), nx = WP[ROUTE[f]].x, ny = WP[ROUTE[f]].y;
      const L = Math.hypot(nx - r.x, ny - r.y), step = r.speed * dt;
      if (L <= step) { r.x = nx; r.y = ny; r.i = f; if (f === 0) gone = true; } else { r.x += ((nx - r.x) / L) * step; r.y += ((ny - r.y) / L) * step; }
      r.vx = nx < r.x ? -r.speed : r.speed;
      r.speed = Math.min(260, r.speed + 30 * dt);
    } else {
      const hit = () => { gone = true; };
      flyStep(run.rooms, r, dt, hit, { height: 10 });
    }
    for (const a of run.advs) {
      if (!targetable(a) || r.hit.includes(a.id)) continue;
      const [ax, ay] = advPos(a);
      if (Math.abs(ax - r.x) < 10 && r.y > ay - 24 * a.scale && r.y < ay + 6) {
        r.hit.push(a.id);
        run.events.push({ t: "rockHit", id: a.id, x: ax, y: ay, kind: r.kind });
        deal(run, a, r.dmg * (1 + run.wave * 0.05), "physical", { big: true });
        if (!targetable(a)) continue;
        if (r.kind === "roll") launch(run, a, Math.sign(r.vx) * r.knock, -r.knock * 0.75);
        else { a.frozenT = Math.max(a.frozenT, r.stun); a.dazeT = Math.max(a.dazeT, r.stun); gone = true; }
      }
    }
    if (r.t > 9 || r.y > MAP.H + 20) gone = true;
    if (gone) { r.dead = true; run.events.push({ t: "rockBreak", x: r.x, y: r.y, kind: r.kind }); }
  }
  run.rocks = run.rocks.filter((r) => !r.dead);
}

// ---------------------------------------------------------------- the step
export function step(run, dt) {
  if (run.phase !== "wave") return;
  run.t += dt;
  run.wave = Math.floor(run.t / 25); // the scaling clock the old rules called "wave"
  for (const k in run.cd) if (k !== "grab") run.cd[k] = Math.max(0, run.cd[k] - dt);
  { const h = run.hand, regen = TD.hand.regen / (has(run, "quickHand") ? 1.6 : 1) / (run.awakeT > 0 ? 3 : 1);
    if (h.n < h.max) { h.t += dt; if (h.t >= regen) { h.n++; h.t = 0; } } else h.t = 0;
    run.cd.grab = h.n >= 1 ? 0 : regen - h.t; run.cd.grabRegen = regen; }
  if (run.chain.t > 0) { run.chain.t -= dt; if (run.chain.t <= 0) run.chain.n = 0; }
  if (run.streak.t > 0) { run.streak.t -= dt; if (run.streak.t <= 0) run.streak.n = 0; }
  if (run.awakeT > 0) { run.awakeT -= dt; if (run.awakeT <= 0) run.events.push({ t: "awakeEnd" }); }
  stepRocks(run, dt);
  stepShots(run, dt);
  for (const t of run.cards) stepTower(run, t, dt);
  spawnHorde(run, dt);
  if (run.beast) stepBeast(run, dt);
  for (const a of run.advs) if (active(a)) stepAdv(run, a, dt);
  heartLash(run, dt);
  for (const m of run.monsters) if (m.hp > 0) stepMonster(run, m, dt);
  for (const m of run.monsters) if (m.hp <= 0) m.deadT -= dt;
  run.monsters = run.monsters.filter((m) => m.hp > 0 || m.deadT > 0);
  run.advs = run.advs.filter((a) => active(a) || run.t - (a.goneT ??= run.t) < 1);

  if (run.heart.hp <= 0) { run.heart.hp = 0; return finish(run, false); }
  if (run.bossDown) return finish(run, true);
  if (run.xp >= run.xpNeed) levelUp(run);
}
/** The horde: a stream that thickens with time, rushes every minute, captains at set times. */
function spawnHorde(run, dt) {
  const Hd = TD.horde, t = run.t, R = rng(run);
  const hpK = 1 + t / Hd.hpEvery + Math.pow(t / Hd.hpQuad, 2);
  const live = run.advs.filter(active).length;
  if (t < run.dur) {
    run.spawnAcc += dt * Math.min(Hd.rateMax, Hd.rate0 + t / Hd.rateEvery);
    while (run.spawnAcc >= 1 && live < Hd.cap) {
      run.spawnAcc -= 1;
      const pool = [["rogue", 4], ["warrior", 3]];
      if (t > 40) pool.push(["mage", 2]);
      if (t > 90) pool.push(["cleric", 1.5]);
      if (t > 150) pool.push(["knight", 0.35 + t / 600]);
      const tot = pool.reduce((a, [, w]) => a + w, 0);
      let r = R() * tot, cls = pool[0][0];
      for (const [c, w] of pool) { if ((r -= w) <= 0) { cls = c; break; } }
      addAdv(run, cls, hpK, R);
    }
  }
  // every minute a rush pours through the gate
  if (t >= run.rushAt && t < run.dur) {
    run.rushAt += Hd.rushEvery;
    const n = Hd.rushBase + Math.floor(t / 60) * Hd.rushPer;
    for (let i = 0; i < n; i++) addAdv(run, i % 4 === 3 ? "warrior" : "rogue", hpK * 0.8, R, i * 0.12);
    run.events.push({ t: "rush", n, min: Math.round(t / 60) });
  }
  // captains: a knight-captain midway, the seal-knight commander at the end
  if (run.bossAt.length && t >= run.bossAt[0]) {
    const at = run.bossAt.shift(), final = !run.bossAt.length;
    const a = addAdv(run, final ? "boss" : "captain", final ? 1 : hpK * 0.6, R);
    a.final = final;
    run.boss = a;
    run.events.push({ t: "bossSpawn", final, name: a.name, id: a.id });
  }
}
function addAdv(run, cls, hpK, R, delay = 0) {
  const a = makeAdv(run, cls, hpK, Math.floor(R() * 3) - 1, R);
  if (delay) { a.prog = 0; a.i = 0; a.waitT = delay; }
  run.advs.push(a);
  return a;
}
// ---------------------------------------------------------------- the run's errands
const MISSIONS = [
  { id: "dev5", text: "장기에 5명 먹이기", key: "devour", need: 5 },
  { id: "dev15", text: "장기에 15명 먹이기", key: "devour", need: 15 },
  { id: "dev40", text: "장기에 40명 먹이기", key: "devour", need: 40 },
  { id: "maw3", text: "이빨에 3명 먹이기", key: "by:spike", need: 3, organ: "spike" },
  { id: "eye3", text: "눈알에 3명 먹이기", key: "by:arrow", need: 3, organ: "arrow" },
  { id: "sac3", text: "위산 주머니에 3명 먹이기", key: "by:flame", need: 3, organ: "flame" },
  { id: "nerve3", text: "신경 다발에 3명 먹이기", key: "by:tesla", need: 3, organ: "tesla" },
  { id: "brood3", text: "알집에 3명 먹이기", key: "by:nest", need: 3, organ: "nest" },
  { id: "strike", text: "한 번 던져서 3명 쓰러뜨리기", key: "strikes", need: 1 },
  { id: "strike3", text: "던지기 몰살 3번", key: "strikes", need: 3 },
  { id: "air2", text: "공중에서 다시 잡기 2연속", key: "airMax", need: 2 },
  { id: "air3", text: "공중에서 다시 잡기 3연속", key: "airMax", need: 3 },
  { id: "awk2", text: "광란 2번 일으키기", key: "awakens", need: 2 },
  { id: "chain4", text: "연속 포식 ×4", key: "chainMax", need: 4 },
];
const statOf = (run, key) => key.startsWith("by:") ? run.stats.devourBy[key.slice(3)] ?? 0 : run.stats[key] ?? 0;
function nextMission(run) {
  const R = rng(run), have = new Set(run.missions.flatMap((m) => [m.id, m.key])), done = run.doneIds ??= [];
  const own = new Set(run.cards.map((c) => c.id));
  const pool = MISSIONS.filter((m) => !have.has(m.id) && !have.has(m.key) && !done.includes(m.id) && (!m.organ || own.has(m.organ)) && !(m.need > 5 && run.missionsDone < 2 && m.key === "devour"));
  if (!pool.length) return;
  const m = pool[Math.floor(R() * pool.length)];
  run.missions.push({ id: m.id, text: m.text, key: m.key, need: m.need, base: m.key === "airMax" || m.key === "chainMax" ? 0 : statOf(run, m.key) });
}
/** Progress on an errand: counted from when it was handed out. */
export const missionProgress = (run, m) => Math.min(m.need, statOf(run, m.key) - m.base);
function checkMissions(run) {
  run.stats.chainMax = Math.max(run.stats.chainMax ?? 0, run.chain.n);
  for (const m of [...run.missions]) {
    if (missionProgress(run, m) < m.need) continue;
    run.missions = run.missions.filter((q) => q !== m);
    run.doneIds.push(m.id);
    run.missionsDone++;
    run.events.push({ t: "mission", text: m.text });
    run.xp = Math.max(run.xp, run.xpNeed); // the reward: a mutation right away
    nextMission(run);
  }
}

// ---------------------------------------------------------------- levels
const OFFER_N = 3;
function levelUp(run) {
  run.xp -= run.xpNeed;
  run.lvl++;
  run.xpNeed = Math.round(TD.horde.xp0 + (run.lvl - 1) * TD.horde.xpStep + Math.pow(run.lvl - 1, 1.6) * TD.horde.xpCurve);
  run.offer = makeOffer(run);
  run.phase = "levelup";
  run.events.push({ t: "levelup", lvl: run.lvl, options: run.offer });
}
export const freeSpots = (run) => SPOTS.filter((s) => !towerAt(run, s.i));
function makeOffer(run) {
  const R = rng(run), opts = [];
  const free = freeSpots(run).length;
  const kinds = Object.keys(TD.towers);
  const have = kinds.filter((k) => run.cards.some((c) => c.id === k));
  const cand = [];
  if (free) for (const k of kinds) cand.push({ kind: "build", id: k, w: have.includes(k) ? 1.2 : 2.2 });
  for (const k of have) { const lv = Math.min(...run.cards.filter((c) => c.id === k).map((c) => c.lvl)); if (lv < MAX_LVL) cand.push({ kind: "up", id: k, w: 2.4, lv }); }
  for (const r of TD.relics) if (!run.relics.includes(r.id)) cand.push({ kind: "relic", id: r.id, w: run.lvl < 4 ? 0.5 : 1 });
  cand.push({ kind: "heal", id: "heal", w: run.heart.hp < run.heart.max * 0.6 ? 2 : 0.2 });
  for (const m of TD.mutations) if (mutLv(run, m.id) < m.max) cand.push({ kind: "mut", id: m.id, w: 3.2, lv: mutLv(run, m.id) });
  // the first picks always offer a new trap: the dungeon has to grow before it gets clever
  if (run.lvl === 2 && free) { const b = cand.filter((c) => c.kind === "build"); opts.push(b.splice(Math.floor(R() * b.length), 1)[0]); }
  while (opts.length < OFFER_N && cand.length) {
    const pool = cand.filter((c) => !opts.some((o) => o.kind === c.kind && o.id === c.id));
    if (!pool.length) break;
    const tot = pool.reduce((a, c) => a + c.w, 0);
    let r = R() * tot;
    for (const c of pool) { if ((r -= c.w) <= 0) { opts.push(c); break; } }
  }
  return opts.map(({ kind, id, lv }) => ({ kind, id, lv }));
}
/** Take a level-up card. A new trap then waits for a build spot to be chosen. */
export function choose(run, i) {
  if (run.phase !== "levelup") return false;
  const o = run.offer[i];
  if (!o) return false;
  run.offer = null;
  if (o.kind === "build") { run.placing = o.id; run.phase = "place"; run.events.push({ t: "placing", id: o.id }); return true; }
  if (o.kind === "up") for (const t of run.cards) if (t.id === o.id && t.lvl < MAX_LVL) { t.lvl++; run.events.push({ t: "upgrade", w: t.w, id: t.id, lvl: t.lvl, spot: t.spot }); if (t.id === "nest") { for (const m of run.monsters) if (m.owner === t.uid) { const L = nestLv(run, t); m.max = L.hp; m.hp = L.hp; m.atk = L.atk; } refillNest(run, t, true); } }
  if (o.kind === "relic") { run.relics.push(o.id); if (o.id === "lives") { run.heart.max += 6; run.heart.hp += 6; } run.events.push({ t: "relicTaken", id: o.id }); }
  if (o.kind === "heal") { run.heart.hp = Math.min(run.heart.max, run.heart.hp + 10); run.events.push({ t: "healHeart" }); }
  if (o.kind === "mut") { run.mut[o.id] = mutLv(run, o.id) + 1; if (o.id === "size") run.beast.hp += 25; run.events.push({ t: "mutate", id: o.id }); }
  run.phase = "wave";
  if (run.xp >= run.xpNeed) levelUp(run);
  return true;
}
/** Put the chosen new trap on a free spot. */
export function place(run, spot) {
  if (run.phase !== "place" || towerAt(run, spot) || !SPOTS[spot]) return false;
  placeTower(run, spot, run.placing);
  run.placing = null;
  run.phase = "wave";
  if (run.xp >= run.xpNeed) levelUp(run);
  return true;
}
const relicDue = (run) => run.wave % TD.relicEvery === 0 && run.wave < run.waveTotal && run.relicAt !== run.wave;

function stepAdv(run, a, dt) {
  a.hitT = Math.max(0, a.hitT - dt);
  a.cd -= dt;
  if (a.burnT > 0) { a.burnT -= dt; deal(run, a, a.burnDps * dt, "fire", { dot: true }); }
  if (a.bleedT > 0) { a.bleedT -= dt; deal(run, a, a.bleedDps * dt, "true", { dot: true }); }
  if (!active(a)) return;
  if (a.fly) return flyAdv(run, a, dt);
  if (a.waitT > 0) { a.waitT -= dt; return; }
  if (a.dazeT > 0) a.dazeT -= dt;
  if (a.slowT > 0) a.slowT -= dt;
  if (a.sticky > 0) a.sticky -= dt;
  if (a.frozenT > 0) { a.frozenT -= dt; return; }
  const [x, y] = advPos(a);
  // clerics patch up whoever is hurt nearby
  if (a.heal) {
    a.healT -= dt;
    if (a.healT <= 0) {
      a.healT = TD.enemies.cleric.healEvery;
      const low = advsNear(run, x, y, 60).filter((o) => o.hp < o.max).sort((p, q) => p.hp / p.max - q.hp / q.max)[0];
      if (low) { low.hp = Math.min(low.max, low.hp + a.heal * (1 + run.wave * 0.05)); run.events.push({ t: "heal", id: low.id, x: advPos(low)[0], y: advPos(low)[1] }); }
    }
  }
  // the heart
  if (a.i >= ROUTE.length - 2 || Math.hypot(WP[HEART_WP].x - x, WP[HEART_WP].y - y) < 34) {
    a.out = true;
    run.heart.hp -= a.final ? run.heart.hp : a.lives;
    run.leaked += a.lives;
    run.events.push({ t: "heartHit", id: a.id, amount: a.lives });
    return;
  }
  // the beast in reach: they turn on it
  const bt = run.beast;
  if (bt && bt.deadT <= 0) {
    const r = a.ranged || 16 + 4 * a.scale, dx = bt.x - x;
    if (Math.abs(dx) < r && Math.abs(bt.y - y) < 26) {
      if (Math.abs(dx) > 0.5) a.face = dx > 0 ? 1 : -1;
      if (a.cd <= 0) {
        a.cd = a.rate;
        run.events.push({ t: "advHit", id: a.id, cls: a.cls, beast: true });
        if (a.ranged) run.events.push({ t: "advShot", id: a.id, x, y, tx: bt.x, ty: bt.y - 8 });
        hurtBeast(run, a.atk * (1 + run.wave * 0.04), a);
      }
      if (!a.ranged || Math.abs(dx) < 16) return;
    }
  }
  // slimes in the way: stop and fight (mages throw fire from further off)
  const reach = a.ranged || 16;
  const foe = run.monsters.find((m) => m.hp > 0 && Math.abs(WP[m.w].x - x) < reach && Math.abs(WP[m.w].y - y) < 20 && (IDX.get(m.w) ?? 0) >= a.i - 1);
  if (foe) {
    a.sticky = 0.3;
    if (Math.abs(WP[foe.w].x - x) > 0.5) a.face = WP[foe.w].x > x ? 1 : -1;
    if (a.cd <= 0) {
      a.cd = a.rate;
      foe.hp -= a.atk * (1 + run.wave * 0.05);
      foe.hitT = 0.15;
      run.events.push({ t: "advHit", id: a.id, mid: foe.id, cls: a.cls });
      if (a.ranged) run.events.push({ t: "advShot", id: a.id, x, y, tx: WP[foe.w].x, ty: WP[foe.w].y });
      if (foe.hp <= 0) { foe.deadT = 0.4; const t = run.cards.find((c) => c.uid === foe.owner); if (t) t.waiting = nestLv(run, t).respawn; run.events.push({ t: "monDeath", mid: foe.id, w: foe.w }); }
    }
    if (!a.ranged || Math.abs(WP[foe.w].x - x) < 16) return;
  }
  // walk
  const slow = Math.max(a.slowT > 0 ? a.slowK : 0, a.sticky > 0 && has(run, "sticky") ? 0.4 : 0);
  a.prog += (dt * a.speed * (1 - slow)) / Math.max(1, SEG[a.i]);
  while (a.prog >= 1 && a.i < ROUTE.length - 2) { a.prog -= 1; a.i++; }
  a.cell = ROUTE[a.i]; a.next = ROUTE[a.i + 1];
  const dx = WP[a.next].x - WP[a.cell].x;
  if (Math.abs(dx) > 0.5) a.face = dx > 0 ? 1 : -1;
}
function stepMonster(run, m, dt) {
  m.hitT = Math.max(0, (m.hitT ?? 0) - dt);
  m.cd -= dt;
  if (m.cd > 0) return;
  const [x, y] = wpXY(m.w);
  const a = advsNear(run, x, y, 22).filter((o) => !o.fly)[0];
  if (!a) return;
  m.cd = m.rate;
  m.atkT = 0.2;
  run.events.push({ t: "monAtk", mid: m.id, x: advPos(a)[0], y: advPos(a)[1] });
  deal(run, a, m.atk, "physical", {});
}
function stepTower(run, t, dt) {
  const D = TD.towers[t.id], L = lvStats(t.id, t.lvl);
  if (t.id === "nest") {
    if (t.waiting > 0) t.waiting -= dt;
    else refillNest(run, t);
    return;
  }
  if (run.phase !== "wave") return;
  t.cd -= dt * (run.awakeT > 0 ? TD.awaken.rate : 1);
  if (t.cd > 0) return;
  const [x, y] = wpXY(t.w);
  const wallY = D.where === "wall" ? y - 40 : y;
  const r = L.r * (t.id === "flame" && has(run, "flameRange") ? 1.3 : 1);
  let near = advsNear(run, x, D.where === "wall" ? y - 10 : y, r).filter((a) => !a.fly || D.where === "wall");
  if (!near.length) { t.cd = 0.05; return; }
  const mode = t.mode ?? "first";
  if (mode === "strong") near.sort((p, q) => q.hp - p.hp);
  else if (mode === "last") near.sort((p, q) => travel(p) - travel(q));
  else near.sort((p, q) => travel(q) - travel(p));
  const src = { tower: t, from: [x, wallY] };
  { const [ax, ay] = advPos(near[0]); t.aim = [ax, ay - 16 * (near[0].scale ?? 1)]; t.fireT = run.t; }
  let every = L.every;
  if (t.id === "spike") {
    const dmg = L.dmg * (has(run, "spikeDmg") ? 1.45 : 1);
    run.events.push({ t: "trap", id: "spike", w: t.w, targets: near.map((a) => a.id) });
    for (const a of near) {
      deal(run, a, dmg, "physical", src);
      const bl = (L.bleed ?? 0) + (has(run, "bleed") ? 3 : 0);
      if (bl && targetable(a)) { a.bleedT = 3; a.bleedDps = Math.max(a.bleedDps, bl); }
    }
  } else if (t.id === "arrow") {
    if (has(run, "arrowRate")) every /= 1.3;
    const n = 1 + (L.pierce ?? 0) + (has(run, "pierce") ? 1 : 0), tg = near.slice(0, n);
    // real bolts: they fly, and hurt only when they land
    run.events.push({ t: "shoot", id: "arrow", spot: t.spot });
    run.shots ??= [];
    tg.forEach((a, k) => run.shots.push({ id: run.uid++, x: x, y: wallY - 4, tid: a.id, dmg: L.dmg, speed: 420, t: -k * 0.06, lvl: t.lvl, tower: t.uid, last: null }));
  } else if (t.id === "flame") {
    run.events.push({ t: "trap", id: "flame", w: t.w, targets: near.map((a) => a.id), r });
    const burn = L.burn * (has(run, "flameRange") ? 1.5 : 1);
    for (const a of near) { deal(run, a, L.dmg, "fire", src); if (targetable(a)) { a.burnT = 3; a.burnDps = Math.max(a.burnDps, burn); } }
  } else if (t.id === "tesla") {
    const n = L.chain + (has(run, "chain") ? 2 : 0), tg = [near[0]];
    while (tg.length < n) {
      const [lx, ly] = advPos(tg[tg.length - 1]);
      const nx = run.advs.filter((a) => targetable(a) && !tg.includes(a) && dist(a, lx, ly) < 70).sort((p, q) => dist(p, lx, ly) - dist(q, lx, ly))[0];
      if (!nx) break;
      tg.push(nx);
    }
    run.events.push({ t: "trap", id: "tesla", w: t.w, targets: tg.map((a) => a.id) });
    for (const a of tg) deal(run, a, L.dmg, "lightning", src);
  }
  t.cd = every;
}

function stepShots(run, dt) {
  if (!run.shots?.length) return;
  for (const sh of run.shots) {
    sh.t += dt;
    if (sh.t < 0) continue;
    const a = run.advs.find((q) => q.id === sh.tid);
    if (a && targetable(a)) { const [ax, ay] = advPos(a); sh.last = [ax, ay - 16 * (a.scale ?? 1)]; }
    if (!sh.last) { sh.dead = true; continue; }
    const [tx, ty] = sh.last, dx = tx - sh.x, dy = ty - sh.y, L = Math.hypot(dx, dy), stp = sh.speed * dt;
    sh.ang = Math.atan2(dy, dx);
    if (L <= stp + 3) {
      sh.dead = true;
      if (a && targetable(a)) { run.events.push({ t: "shotHit", x: tx, y: ty, ang: sh.ang, lvl: sh.lvl }); deal(run, a, sh.dmg, "physical", { tower: run.cards.find((c) => c.uid === sh.tower) }); }
      else run.events.push({ t: "shotMiss", x: tx, y: ty });
    } else { sh.x += (dx / L) * stp; sh.y += (dy / L) * stp; }
  }
  run.shots = run.shots.filter((q) => !q.dead);
}
/** Which intruder a trap aims at first. */
export function setMode(run, spot, mode) { const t = towerAt(run, spot); if (t) t.mode = mode; }

// ---------------------------------------------------------------- relics and the end
function offerRelic(run) {
  const R = rng(run);
  const pool = TD.relics.filter((r) => !run.relics.includes(r.id));
  const out = [];
  while (out.length < 3 && pool.length) out.push(pool.splice(Math.floor(R() * pool.length), 1)[0].id);
  run.offer = out;
  run.relicAt = run.wave;
  run.phase = "relic";
  run.events.push({ t: "relic", options: out });
}
export function chooseRelic(run, i) {
  if (run.phase !== "relic") return false;
  const id = run.offer[i];
  if (!id) return false;
  run.relics.push(id);
  if (id === "lives") { run.heart.max += 6; run.heart.hp += 6; }
  run.offer = null;
  // a new night after every second card
  if (run.wave % TD.wavesPerNight === 0) {
    run.night++;
    run.blood += TD.start.nightBlood;
    run.events.push({ t: "night", n: run.night });
  }
  run.phase = "wave";
  run.nextT = TD.waveGap;
  run.events.push({ t: "relicTaken", id });
  return true;
}
function finish(run, win) {
  run.phase = "end";
  run.result = { win, wave: run.wave, kills: run.kills, night: run.night, relics: run.relics.length, lives: run.heart.hp, time: run.t, lvl: run.lvl };
  run.events.push({ t: "end", win });
}

// ---------------------------------------------------------------- the beast: the dungeon's own body, played by hand
const B = () => TD.beast;
export const mutLv = (run, id) => run.mut?.[id] ?? 0;
function newBeast() {
  const [hx, hy] = wpXY(HEART_WP);
  return { x: hx - 40, y: hy - 1, vx: 0, vy: 0, ground: false, face: -1, hp: TD.beast.hp, max: TD.beast.hp, atkT: 0, combo: 0, comboT: 0, dashT: 0, dashCd: 0, jumps: 0, held: null, hurtT: 0, deadT: 0, inv: 0, biteT: 0, whipT: 1, eatT: 0, step: 0 };
}
export const beastSize = (run) => 1 + mutLv(run, "size") * 0.14;
const bOpen = (run, x, y) => hollowAt(run.rooms, x, y);
/** Advance the beast one frame from the player's input. */
function stepBeast(run, dt) {
  const b = run.beast, In = run.input ?? {}, Bd = B(), s = beastSize(run);
  b.max = Bd.hp + mutLv(run, "size") * 25;
  if (b.deadT > 0) {
    b.deadT -= dt;
    if (b.deadT <= 0) { const nb = newBeast(); Object.assign(b, nb, { max: b.max, hp: b.max }); b.inv = 1.5; run.events.push({ t: "beastBorn", x: b.x, y: b.y }); }
    In.jumpP = In.atkP = In.grabP = In.dashP = false;
    return;
  }
  b.inv = Math.max(0, b.inv - dt); b.hurtT = Math.max(0, b.hurtT - dt); b.atkT = Math.max(0, b.atkT - dt); b.biteT = Math.max(0, b.biteT - dt);
  b.dashCd = Math.max(0, b.dashCd - dt);
  if (b.comboT > 0) { b.comboT -= dt; if (b.comboT <= 0) b.combo = 0; }
  if (mutLv(run, "regen")) b.hp = Math.min(b.max, b.hp + mutLv(run, "regen") * 1.5 * dt);
  // moving
  const speed = Bd.speed * (run.awakeT > 0 ? 1.25 : 1);
  let want = (In.right ? 1 : 0) - (In.left ? 1 : 0);
  if (b.dashT > 0) { b.dashT -= dt; b.vx = b.face * Bd.dashSpeed; if (mutLv(run, "dashHit")) for (const a of run.advs) if (targetable(a) && !a.fly && !(b.dashHit ?? []).includes(a.id) && Math.abs(advPos(a)[0] - b.x) < 12 * s && Math.abs(advPos(a)[1] - b.y) < 20) { (b.dashHit ??= []).push(a.id); deal(run, a, 8 * mutLv(run, "dashHit") * (1 + run.wave * 0.05), "true", { big: true }); if (targetable(a)) launch(run, a, b.face * 220, -160); run.events.push({ t: "beastHit", x: advPos(a)[0], y: advPos(a)[1], big: true }); } }
  else { b.vx += (want * speed - b.vx) * Math.min(1, dt * (b.ground ? 14 : 6)); if (want) b.face = want; }
  if (In.dashP && b.dashCd <= 0) { b.dashT = Bd.dashTime; b.dashCd = Bd.dashCd; b.inv = Math.max(b.inv, Bd.dashTime + 0.05); b.dashHit = []; b.vy = Math.min(b.vy, 0); run.events.push({ t: "dash", x: b.x, y: b.y, face: b.face }); }
  const maxJ = 1 + (mutLv(run, "jump2") ? 1 : 0);
  if (b.ground) b.jumps = 0;
  if (In.jumpP && b.jumps < maxJ) { b.vy = -Bd.jump * (b.jumps ? 0.85 : 1); b.ground = false; b.jumps++; run.events.push({ t: "jump", x: b.x, y: b.y, n: b.jumps }); }
  // physics against the rock, with steps climbed automatically
  const n = Math.max(1, Math.ceil(dt * 240)), h = dt / n, H = 14 * s;
  for (let i = 0; i < n; i++) {
    if (b.dashT <= 0) b.vy += G * h; else b.vy = 0;
    const nx = b.x + b.vx * h;
    if (!bOpen(run, nx, b.y - 2) || !bOpen(run, nx, b.y - H)) {
      let up = 0;
      while (up < 9 && !(bOpen(run, nx, b.y - 2 - up) && bOpen(run, nx, b.y - H - up))) up++;
      if (up < 9 && (b.ground || up < 4)) { b.x = nx; b.y -= up; } else b.vx = 0;
    } else b.x = nx;
    const ny = b.y + b.vy * h;
    if (b.vy > 0 && !bOpen(run, b.x, ny)) { if (b.vy > 300) run.events.push({ t: "beastLand", x: b.x, y: b.y }); b.vy = 0; b.ground = true; let k = 0; while (k < 10 && !bOpen(run, b.x, b.y - 1)) { b.y--; k++; } }
    else if (b.vy < 0 && !bOpen(run, b.x, ny - H)) b.vy = 0;
    else {
      // keep to the floor going down slopes and stairs
      if (b.ground && b.vy >= 0) { let d = 0; while (d < 8 && bOpen(run, b.x, b.y + 1 + d)) d++; if (d < 8) { b.y += d; } else { b.ground = false; b.y = ny; } }
      else { b.ground = false; b.y = ny; }
    }
  }
  if (b.y > MAP.H) { b.hp = 0; beastDie(run); return; }
  if (Math.abs(b.vx) > 20 && b.ground) b.step += dt * Math.abs(b.vx) * 0.12;
  // the held intruder rides in the jaws
  if (b.held) {
    const a = run.advs.find((q) => q.id === b.held);
    if (!a || !targetable(a) || !a.fly?.held) b.held = null;
    else { a.fly.x = b.x + b.face * 12 * s; a.fly.y = b.y - 10 * s; a.fly.holdT = 0; a.face = -b.face; }
  }
  if (b.eatT > 0) { b.eatT -= dt; if (b.eatT <= 0) devourHeld(run); }
  // attack: a three-bite combo; while holding someone, attack eats them
  if (In.atkP && b.atkT <= 0 && b.eatT <= 0) {
    if (b.held) b.eatT = 0.35;
    else bite(run, b, s);
  }
  // grab / throw
  if (In.grabP) {
    if (b.held) throwHeld(run, In.aimX, In.aimY);
    else {
      const a = run.advs.filter((q) => targetable(q) && !q.boss && q.scale <= 1.2).map((q) => [q, advPos(q)]).filter(([, [x, y]]) => (x - b.x) * b.face > -6 && Math.abs(x - b.x) < 30 * s && Math.abs(y - b.y) < 26).sort((p, q) => Math.abs(p[1][0] - b.x) - Math.abs(q[1][0] - b.x))[0];
      if (a) { a[0].fly = { x: a[1][0], y: a[1][1], vx: 0, vy: 0, t: 0, hit: [], held: true, holdT: 0, air: 0, kills: 0 }; a[0].next = null; a[0].prog = 0; b.held = a[0].id; run.events.push({ t: "grab", id: a[0].id, x: b.x, y: b.y }); }
      else run.events.push({ t: "whiff", x: b.x, y: b.y });
    }
  }
  // tentacles that whip on their own
  if (mutLv(run, "whip")) {
    b.whipT -= dt;
    if (b.whipT <= 0) {
      const tg = run.advs.filter((q) => targetable(q) && !q.fly && Math.hypot(advPos(q)[0] - b.x, advPos(q)[1] - b.y) < 70).slice(0, mutLv(run, "whip"));
      if (tg.length) { b.whipT = 1.3; for (const a of tg) { const [x, y] = advPos(a); run.events.push({ t: "whip", x0: b.x, y0: b.y - 10 * s, x, y }); deal(run, a, 6 * (1 + 0.4 * (mutLv(run, "whip") - 1)) * (1 + run.wave * 0.05), "true", {}); } }
      else b.whipT = 0.3;
    }
  }
  In.jumpP = In.atkP = In.grabP = In.dashP = false;
}
function bite(run, b, s) {
  const Bd = B(), step = b.combo % 3;
  b.atkT = Bd.atkCd / (1 + mutLv(run, "frenzy") * 0.15) / (run.awakeT > 0 ? 1.4 : 1);
  b.combo = step + 1; b.comboT = 0.7; b.biteT = 0.16;
  const dmg = Bd.bite * (1 + mutLv(run, "jaw") * 0.25) * [1, 1.15, 1.9][step] * (1 + run.wave * 0.05) * (run.awakeT > 0 ? 1.5 : 1);
  const reach = (22 + (step === 2 ? 6 : 0)) * s;
  let hits = 0;
  for (const a of run.advs) {
    if (!targetable(a)) continue;
    const [x, y] = advPos(a), dx = (x - b.x) * b.face;
    if (dx < -6 || dx > reach || Math.abs(y - b.y) > 22 * s) continue;
    hits++;
    run.events.push({ t: "beastHit", x, y, big: step === 2 });
    deal(run, a, dmg, "physical", { big: step === 2 });
    if (mutLv(run, "leech")) b.hp = Math.min(b.max, b.hp + mutLv(run, "leech"));
    if (targetable(a) && !a.boss) { if (step === 2) launch(run, a, b.face * (200 + 40 * s), -170); else { a.frozenT = Math.max(a.frozenT, 0.12); } }
  }
  if (step === 2 && mutLv(run, "spit")) {
    run.shots ??= [];
    const tg = run.advs.filter((q) => targetable(q) && (advPos(q)[0] - b.x) * b.face > 0).sort((p, q) => Math.abs(advPos(p)[0] - b.x) - Math.abs(advPos(q)[0] - b.x))[0];
    if (tg) run.shots.push({ id: run.uid++, x: b.x + b.face * 10, y: b.y - 10 * s, tid: tg.id, dmg: 10 * mutLv(run, "spit") * (1 + run.wave * 0.05), speed: 380, t: 0, lvl: 5, tower: null, last: null });
  }
  run.events.push({ t: "bite", x: b.x + b.face * 14 * s, y: b.y - 8 * s, face: b.face, step, hits });
}
function throwHeld(run, ax, ay) {
  const b = run.beast, a = run.advs.find((q) => q.id === b.held);
  b.held = null;
  if (!a || !a.fly) return;
  let vx = b.face * 420, vy = -170;
  if (ax != null) { const dx = ax - a.fly.x, dy = ay - a.fly.y, L = Math.hypot(dx, dy) || 1; vx = (dx / L) * 470; vy = (dy / L) * 470 - 90; }
  fling(run, vx * (has(run, "heavyHand") ? 1.15 : 1), vy);
}
function devourHeld(run) {
  const b = run.beast, a = run.advs.find((q) => q.id === b.held);
  b.held = null;
  if (!a || !targetable(a)) return;
  const [x, y] = advPos(a);
  a.fly = null;
  b.hp = Math.min(b.max, b.hp + B().eatHeal);
  run.xp += 3;
  run.stats.devour++; run.stats.devourBy.beast = (run.stats.devourBy.beast ?? 0) + 1;
  run.events.push({ t: "devour", kind: "beast", x, y, ax: x, ay: y, id: a.id, chain: 1, air: 0 });
  kill(run, a, { devoured: true, big: true });
  checkMissions(run);
}
/** An intruder strikes the beast. */
function hurtBeast(run, dmg, from) {
  const b = run.beast;
  if (!b || b.deadT > 0 || b.inv > 0) return;
  b.hp -= dmg * (1 - Math.min(0.5, mutLv(run, "size") * 0.08));
  b.hurtT = 0.2;
  run.events.push({ t: "beastHurt", x: b.x, y: b.y, amount: dmg });
  if (mutLv(run, "spikes") && from && targetable(from)) deal(run, from, 4 * mutLv(run, "spikes") * (1 + run.wave * 0.05), "true", {});
  if (b.hp <= 0) beastDie(run);
}
function beastDie(run) {
  const b = run.beast;
  if (b.held) { const a = run.advs.find((q) => q.id === b.held); if (a?.fly) a.fly.held = false; b.held = null; }
  b.deadT = B().respawn; b.hp = 0;
  run.heart.hp -= B().deathCost;
  run.events.push({ t: "beastDie", x: b.x, y: b.y });
}
