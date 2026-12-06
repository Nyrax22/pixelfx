// Procedural mini-golf hole generator. Pure data: no rendering here, so the
// same code runs in the browser and in the offline par/validation tool.
import { makeRng } from './rng.js';

export const H = 0.4;          // height of one level
export const BALL_R = 0.1;
export const CUP_R = 0.17;
export const RAIL_H = 0.2;
export const DX = [1, 0, -1, 0];
export const DZ = [0, 1, 0, -1];
export const key = (i, j) => ((i + 512) << 10) | (j + 512);

export const THEMES = ['meadow', 'dunes', 'frost', 'ember'];

const FEATURES = {
  meadow: { slope: 0.22, drop: 0.04, jump: 0.0, wide: 0.5, sand: 0.25, ice: 0, boost: 0.15, hazard: 0.25, bumper: 0.5, spinner: 0.35, slider: 0.1, windmill: 0.5, open: 0.0 },
  dunes:  { slope: 0.24, drop: 0.12, jump: 0.2, wide: 0.5, sand: 0.75, ice: 0, boost: 0.35, hazard: 0.15, bumper: 0.35, spinner: 0.25, slider: 0.5, windmill: 0, open: 0.35 },
  frost:  { slope: 0.28, drop: 0.1, jump: 0.65, wide: 0.45, sand: 0.0, ice: 0.75, boost: 0.25, hazard: 0.5, bumper: 0.3, spinner: 0.35, slider: 0.3, windmill: 0, open: 0.3 },
  ember:  { slope: 0.28, drop: 0.15, jump: 0.6, wide: 0.5, sand: 0.12, ice: 0, boost: 0.4, hazard: 0.95, bumper: 0.45, spinner: 0.45, slider: 0.45, windmill: 0, open: 0.5 },
};

export function heightIn(c, x, z) {
  if (c.slope < 0) return c.h0 * H;
  const fx = x - c.i, fz = z - c.j;
  let t = c.slope === 0 ? fx : c.slope === 1 ? fz : c.slope === 2 ? 1 - fx : 1 - fz;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  return (c.h0 + t) * H;
}

// Heights of the two endpoints of side s of cell c (in the order the
// endpoints are listed by edgePoints).
export function edgePoints(c, s) {
  const i = c.i, j = c.j;
  switch (s) {
    case 0: return [i + 1, j, i + 1, j + 1];
    case 1: return [i, j + 1, i + 1, j + 1];
    case 2: return [i, j, i, j + 1];
    default: return [i, j, i + 1, j];
  }
}
function edgeHeights(c, s) {
  const p = edgePoints(c, s);
  return [heightIn(c, p[0], p[1]), heightIn(c, p[2], p[3])];
}

function buildPath(rng, len) {
  for (let attempt = 0; attempt < 80; attempt++) {
    const cells = [{ i: 0, j: 0 }];
    const dirs = [rng.int(0, 3)];
    const occ = new Map([[key(0, 0), 0]]);
    let dir = dirs[0];
    let ok = true;
    const free = (ni, nj, cur) => {
      if (occ.has(key(ni, nj))) return false;
      for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
        const idx = occ.get(key(ni + a, nj + b));
        if (idx !== undefined && idx < cur - 1) return false;
      }
      return true;
    };
    let segs = 0;
    while (cells.length < len) {
      const segLen = segs === 0 ? rng.int(2, 4) : rng.chance(0.22) ? 6 : rng.int(2, 5);
      let placed = 0;
      for (let s = 0; s < segLen && cells.length < len; s++) {
        const cur = cells[cells.length - 1];
        const ni = cur.i + DX[dir], nj = cur.j + DZ[dir];
        if (!free(ni, nj, cells.length - 1)) break;
        cells.push({ i: ni, j: nj });
        dirs.push(dir);
        occ.set(key(ni, nj), cells.length - 1);
        placed++;
      }
      if (placed === 0) { ok = false; break; }
      segs++;
      if (cells.length >= len) break;
      // turn, preferring to stay compact
      const cur = cells[cells.length - 1];
      const l = (dir + 3) % 4, r = (dir + 1) % 4;
      const score = (d) => Math.abs(cur.i + DX[d] * 3) + Math.abs(cur.j + DZ[d] * 3);
      const pref = score(l) < score(r) ? l : r;
      dir = rng.chance(0.65) ? pref : (pref === l ? r : l);
    }
    if (!ok) continue;
    // last straight should be at least 2 long so the cup is not on a corner
    const n = cells.length;
    if (n >= 3 && dirs[n - 1] !== dirs[n - 2]) continue;
    return { cells, dirs };
  }
  return null;
}

export function generate(seed, theme, diff) {
  const rng = makeRng(seed * 7919 + THEMES.indexOf(theme) * 104729 + 17);
  const F = FEATURES[theme];
  const d = Math.max(0, Math.min(1, diff));
  const len = Math.round(6 + d * 13 + rng.range(-1.5, 2.5));
  let built = null;
  for (let tries = 0; tries < 10 && !built; tries++) built = buildPath(rng, len - tries);
  const { cells: pc, dirs } = built;
  const n = pc.length;
  const straight = (k) => k >= 1 && k <= n - 2 && dirs[k] === dirs[k + 1];

  // ---- features along the main line
  const feat = new Array(n).fill(null);
  // jumps first
  if (rng.chance(F.jump * (0.4 + d))) {
    const cands = [];
    for (let k = 2; k + 3 <= n - 1; k++) {
      if (dirs[k - 1] === dirs[k] && dirs[k] === dirs[k + 1] && dirs[k + 1] === dirs[k + 2] && dirs[k + 2] === dirs[k + 3]) cands.push(k);
    }
    if (cands.length) {
      const k = rng.pick(cands);
      feat[k] = 'kick'; feat[k + 1] = 'gap'; feat[k + 2] = 'land';
      if (k - 1 >= 1) feat[k - 1] = 'boostpre';
    }
  }
  let level = rng.int(0, 1);
  const startLevel = level;
  for (let k = 1; k < n - 1; k++) {
    if (feat[k] || !straight(k)) continue;
    if (feat[k - 1] === 'kick' || feat[k - 1] === 'gap') continue;
    const r = rng.next();
    if (r < F.slope * (0.6 + d * 0.6)) feat[k] = rng.chance(0.55) ? 'up' : 'down';
    else if (r < F.slope * (0.6 + d * 0.6) + F.drop * (0.3 + d)) feat[k] = 'drop';
  }
  // resolve levels (keep 0..3)
  const main = [];
  for (let k = 0; k < n; k++) {
    const f = feat[k];
    const c = { i: pc[k].i, j: pc[k].j, h0: level, slope: -1, surf: 'turf', boostDir: 0, hazard: false, ord: k, lane: 0, open: [false, false, false, false], main: true, dir: dirs[k] };
    if (f === 'up' || f === 'kick') {
      if (level >= 3 && f === 'up') { feat[k] = null; } else { c.slope = dirs[k]; level++; if (f === 'kick' && level > 3) { /* still ok */ } }
    } else if (f === 'down' || f === 'drop') {
      if (level <= 0) { feat[k] = null; } else { level--; c.h0 = level; c.slope = f === 'down' ? (dirs[k] + 2) % 4 : -1; }
    } else if (f === 'land') {
      level--; c.h0 = level;
    }
    if (feat[k] === 'gap') c.gap = true;
    main.push(c);
  }
  // shift so the lowest level is 0
  let minL = Infinity;
  for (const c of main) minL = Math.min(minL, c.h0);
  for (const c of main) c.h0 -= minL;

  const cells = new Map();
  for (const c of main) if (!c.gap) cells.set(key(c.i, c.j), c);
  const gaps = main.filter((c) => c.gap);
  const lanesAt = main.map((c) => (c.gap ? [] : [c]));

  // ---- widen straight runs into rooms
  const runs = [];
  for (let k = 1; k < n - 1; k++) {
    if (!straight(k) || feat[k] === 'kick' || feat[k] === 'gap' || feat[k] === 'land' || feat[k] === 'boostpre') continue;
    if (runs.length && runs[runs.length - 1][1] === k - 1) runs[runs.length - 1][1] = k;
    else runs.push([k, k]);
  }
  const rooms = [];
  const occupiedBy = new Map();
  for (const c of main) occupiedBy.set(key(c.i, c.j), c.ord);
  for (const [a, b] of runs) {
    if (b - a + 1 < 2 || !rng.chance(F.wide * (0.6 + d * 0.5))) continue;
    const dir = dirs[a];
    const side = rng.chance(0.5) ? (dir + 1) % 4 : (dir + 3) % 4;
    const maxLanes = b - a + 1 >= 3 && rng.chance(0.3 + d * 0.4) ? 2 : 1;
    const allowed = new Set();
    for (let k = Math.max(0, a - 1); k <= Math.min(n - 1, b + 1); k++) allowed.add(key(main[k].i, main[k].j));
    let lanes = 0;
    for (let L = 1; L <= maxLanes; L++) {
      const cand = [];
      let ok = true;
      for (let k = a; k <= b && ok; k++) {
        const ci = main[k].i + DX[side] * L, cj = main[k].j + DZ[side] * L;
        const kk = key(ci, cj);
        if (occupiedBy.has(kk)) { ok = false; break; }
        for (let x = -1; x <= 1 && ok; x++) for (let z = -1; z <= 1; z++) {
          const nk = key(ci + x, cj + z);
          if (occupiedBy.has(nk) && !allowed.has(nk)) { ok = false; break; }
        }
        cand.push({ k, ci, cj });
      }
      if (!ok) break;
      for (const { k, ci, cj } of cand) {
        const p = main[k];
        const c = { ...p, i: ci, j: cj, lane: L, main: false, open: [false, false, false, false] };
        cells.set(key(ci, cj), c);
        occupiedBy.set(key(ci, cj), k);
        allowed.add(key(ci, cj));
        lanesAt[k].push(c);
      }
      lanes = L;
    }
    if (lanes) rooms.push({ a, b, lanes, side });
  }
  const inRoom = (k) => lanesAt[k].length > 1;

  // ---- surfaces and hazards
  const flatTurf = (c) => c.slope < 0 && c.surf === 'turf' && !c.hazard;
  // boost before kickers / up slopes
  for (let k = 1; k < n - 1; k++) {
    const f = feat[k];
    if (f === 'boostpre') for (const c of lanesAt[k]) { c.surf = 'boost'; c.boostDir = dirs[k]; }
    else if (k + 1 < n && (feat[k + 1] === 'up') && !feat[k] && main[k].slope < 0 && rng.chance(F.boost * (0.5 + d))) {
      for (const c of lanesAt[k]) { c.surf = 'boost'; c.boostDir = dirs[k]; }
    }
  }
  if (rng.chance(F.boost * 0.5 * d)) {
    const ks = [];
    for (let k = 2; k < n - 2; k++) if (straight(k) && main[k].slope < 0 && main[k].surf === 'turf' && !main[k].gap && !inRoom(k)) ks.push(k);
    if (ks.length) { const k = rng.pick(ks); main[k].surf = 'boost'; main[k].boostDir = dirs[k]; }
  }
  // ice stretches
  if (F.ice && rng.chance(F.ice * (0.5 + d * 0.6))) {
    const start = rng.int(1, Math.max(1, n - 4));
    const L = rng.int(2, 5);
    for (let k = start; k < Math.min(n - 1, start + L); k++) for (const c of lanesAt[k]) if (c.surf === 'turf') c.surf = 'ice';
    if (rng.chance(0.4)) for (let k = 1; k < n - 1; k++) for (const c of lanesAt[k]) if (c.surf === 'turf' && rng.chance(0.25) && c.slope >= 0) c.surf = 'ice';
  }
  // sand
  const sandTries = F.sand ? (rng.chance(F.sand) ? 1 : 0) + (rng.chance(F.sand * d) ? 1 : 0) : 0;
  for (let s = 0; s < sandTries; s++) {
    if (rooms.length && rng.chance(0.6)) {
      const rm = rng.pick(rooms);
      const L = rng.int(0, rm.lanes);
      const k0 = rng.int(rm.a, rm.b);
      for (let k = k0; k <= Math.min(rm.b, k0 + 1); k++) { const c = lanesAt[k][L]; if (c && flatTurf(c)) c.surf = 'sand'; }
    } else {
      const k = rng.chance(0.5) ? n - 2 : rng.int(2, n - 2);
      if (k > 0 && k < n - 1) for (const c of lanesAt[k]) if (flatTurf(c)) c.surf = 'sand';
    }
  }
  // hazards (water / lava) inside rooms, one lane, interior positions only
  for (const rm of rooms) {
    if (rm.b - rm.a + 1 < 3 || !rng.chance(F.hazard * (0.6 + d * 0.6))) continue;
    const L = rng.int(0, rm.lanes);
    const k0 = rng.int(rm.a + 1, rm.b - 1);
    const k1 = Math.min(rm.b - 1, k0 + rng.int(0, 1));
    for (let k = k0; k <= k1; k++) {
      const c = lanesAt[k][L];
      if (c && c.slope < 0) { c.hazard = true; c.surf = 'turf'; }
    }
  }

  // side ponds: a hazard pocket beside a corridor, open toward the path
  const pondTries = (rng.chance(F.hazard * (0.5 + d * 0.7)) ? 1 : 0) + (rng.chance(F.hazard * d * 0.6) ? 1 : 0);
  for (let t = 0, placedP = 0; t < 8 && placedP < pondTries; t++) {
    const ks = [];
    for (let k = 2; k < n - 2; k++) if (straight(k) && !inRoom(k) && main[k].slope < 0 && !main[k].gap && !feat[k] && main[k].surf === 'turf') ks.push(k);
    if (!ks.length) break;
    const k = rng.pick(ks);
    const side = rng.chance(0.5) ? (dirs[k] + 1) % 4 : (dirs[k] + 3) % 4;
    const len2 = straight(k + 1) && !inRoom(k + 1) && main[k + 1].slope < 0 && main[k + 1].h0 === main[k].h0 && rng.chance(0.5) ? 2 : 1;
    const add = [];
    let ok = true;
    for (let q = 0; q < len2 && ok; q++) {
      const p = main[k + q];
      const ci = p.i + DX[side], cj = p.j + DZ[side];
      if (occupiedBy.has(key(ci, cj))) { ok = false; break; }
      for (let x = -1; x <= 1 && ok; x++) for (let z = -1; z <= 1; z++) {
        const o = occupiedBy.get(key(ci + x, cj + z));
        if (o !== undefined && (o < k - 1 || o > k + len2)) { ok = false; break; }
      }
      add.push({ p, ci, cj });
    }
    if (!ok) continue;
    placedP++;
    for (const { p, ci, cj } of add) {
      const c = { ...p, i: ci, j: cj, lane: 9, main: false, hazard: true, surf: 'turf', open: [false, false, false, false], pond: true };
      cells.set(key(ci, cj), c);
      occupiedBy.set(key(ci, cj), p.ord);
      lanesAt[p.ord].push(c);
    }
  }

  // ---- obstacles
  const obstacles = [];
  const used = new Set();
  const corridor = [];
  for (let k = 2; k < n - 2; k++) {
    const c = main[k];
    if (straight(k) && !inRoom(k) && c.slope < 0 && !c.gap && !feat[k] && c.surf === 'turf' && !c.hazard) corridor.push(k);
  }
  const maxObs = Math.round(1 + d * 2.5 + rng.range(-0.5, 0.5));
  let nObs = 0;
  const tryPlace = (type) => {
    if (nObs >= maxObs) return;
    const ks = corridor.filter((k) => !used.has(k) && !used.has(k - 1) && !used.has(k + 1));
    if (!ks.length) return;
    const k = rng.pick(ks);
    used.add(k);
    const c = main[k];
    const x = c.i + 0.5, z = c.j + 0.5, y = c.h0 * H;
    const along = dirs[k] % 2; // 0: travel along x, 1: along z
    if (type === 'spinner') obstacles.push({ type, x, z, y, len: 0.44, arms: rng.chance(0.3 + d * 0.3) ? 4 : 2, w: (rng.chance(0.5) ? 1 : -1) * rng.range(1.1, 1.6 + d), phase: rng.range(0, 6.28), thick: 0.045 });
    else if (type === 'slider') obstacles.push({ type, x, z, y, axis: along === 0 ? 1 : 0, amp: 0.3, period: rng.range(2.4, 3.4) - d * 0.6, phase: rng.range(0, 6.28), hw: 0.2, hd: 0.13 });
    else if (type === 'windmill') obstacles.push({ type, x, z, y, axis: along, dir: dirs[k], w: rng.range(1.0, 1.5), phase: rng.range(0, 6.28) });
    nObs++;
    c.obstacle = type;
  };
  if (rng.chance(F.windmill * (0.4 + d))) tryPlace('windmill');
  if (rng.chance(F.spinner * (0.4 + d))) tryPlace('spinner');
  if (rng.chance(F.slider * (0.4 + d))) tryPlace('slider');
  if (rng.chance(F.spinner * d * 0.6)) tryPlace('spinner');
  // bumpers in rooms
  for (const rm of rooms) {
    if (!rng.chance(F.bumper * (0.6 + d * 0.5))) continue;
    const count = rng.int(1, Math.min(3, rm.lanes + 1));
    for (let b = 0; b < count; b++) {
      const k = rng.int(rm.a, rm.b);
      const L = rng.int(0, rm.lanes);
      const c = lanesAt[k][L];
      if (!c || c.hazard || c.slope >= 0 || c.bumper) continue;
      c.bumper = true;
      // sometimes on a cell corner between lanes for a more interesting layout
      let x = c.i + 0.5, z = c.j + 0.5;
      if (rng.chance(0.4)) { x += rng.range(-0.25, 0.25); z += rng.range(-0.25, 0.25); }
      obstacles.push({ type: 'bumper', x, z, y: c.h0 * H, r: 0.15 });
    }
  }
  // a bumper in a plain corridor sometimes
  if (rng.chance(F.bumper * 0.3)) {
    const ks = corridor.filter((k) => !used.has(k));
    if (ks.length) {
      const k = rng.pick(ks); used.add(k);
      const c = main[k];
      const off = rng.chance(0.5) ? 0.22 : -0.22;
      const along = dirs[k] % 2;
      obstacles.push({ type: 'bumper', x: c.i + 0.5 + (along ? off : 0), z: c.j + 0.5 + (along ? 0 : off), y: c.h0 * H, r: 0.13 });
    }
  }

  // ---- open edges (no rail, fall into the sky)
  if (F.open && rng.chance(F.open * (0.4 + d * 0.8))) {
    const ks = [];
    for (let k = 2; k < n - 2; k++) if (straight(k) && !inRoom(k) && !main[k].gap && !main[k].obstacle) ks.push(k);
    if (ks.length) {
      const k0 = rng.pick(ks);
      const side = rng.chance(0.5) ? (dirs[k0] + 1) % 4 : (dirs[k0] + 3) % 4;
      for (let k = k0; k < Math.min(n - 2, k0 + rng.int(2, 3)); k++) {
        if (!straight(k) || inRoom(k) || main[k].gap) break;
        const c = main[k];
        if (!cells.has(key(c.i + DX[side], c.j + DZ[side]))) c.open[side] = true;
      }
    }
  }
  // jump kicker and landing are open toward the gap
  for (const g of gaps) {
    const k = g.ord;
    main[k - 1].open[dirs[k]] = true;
    main[k + 1].open[(dirs[k] + 2) % 4] = true;
  }

  const course = {
    seed, theme, diff: d, cells, main, gaps, obstacles, rooms, dirs, startLevel,
    list: [...cells.values()],
    tee: { x: main[0].i + 0.5, z: main[0].j + 0.5 },
    cup: { x: main[n - 1].i + 0.5, z: main[n - 1].j + 0.5, y: main[n - 1].h0 * H },
    jumps: gaps.map((g) => ({ from: main[g.ord - 1], to: main[g.ord + 1], dir: dirs[g.ord] })),
  };
  course.tee.y = main[0].h0 * H;
  course.teeDir = dirs[1] ?? dirs[0];
  buildWalls(course);
  buildDecor(course, rng);
  buildDistance(course);
  placeCoins(course, rng);
  computeBounds(course);
  return course;
}

export function cellAt(course, x, z) {
  return course.cells.get(key(Math.floor(x), Math.floor(z)));
}

function buildWalls(course) {
  const walls = [];
  const { cells } = course;
  for (const c of course.list) {
    for (let s = 0; s < 4; s++) {
      const nb = cells.get(key(c.i + DX[s], c.j + DZ[s]));
      const p = edgePoints(c, s);
      const ea = edgeHeights(c, s);
      if (!nb) {
        if (c.open[s]) continue;
        walls.push({ ax: p[0], az: p[1], bx: p[2], bz: p[3], bot: Math.min(ea[0], ea[1]) - 0.05, top: Math.max(ea[0], ea[1]) + RAIL_H, h0: ea[0], h1: ea[1], kind: 'rail', nx: DX[s], nz: DZ[s], thick: 0 });
        continue;
      }
      const eb = edgeHeights(nb, (s + 2) % 4);
      const same = Math.abs(ea[0] - eb[0]) < 1e-4 && Math.abs(ea[1] - eb[1]) < 1e-4;
      const connected = Math.abs(nb.ord - c.ord) <= 1;
      if (same) {
        if (!connected && key(c.i, c.j) < key(nb.i, nb.j)) {
          walls.push({ ax: p[0], az: p[1], bx: p[2], bz: p[3], bot: Math.min(ea[0], ea[1]) - 0.05, top: Math.max(ea[0], ea[1]) + RAIL_H, h0: ea[0], h1: ea[1], kind: 'divider', nx: DX[s], nz: DZ[s], thick: 0.04 });
        }
        continue;
      }
      if (Math.max(eb[0], eb[1]) > Math.max(ea[0], ea[1])) {
        walls.push({ ax: p[0], az: p[1], bx: p[2], bz: p[3], bot: Math.min(ea[0], ea[1]) - 0.05, top: Math.max(eb[0], eb[1]) - 0.002, h0: ea[0], h1: ea[1], kind: 'step', nx: DX[s], nz: DZ[s], thick: 0 });
      }
    }
  }
  // merge collinear flat rails for nicer visuals and fewer collision tests
  const merged = [];
  const used = new Array(walls.length).fill(false);
  const flat = (w) => Math.abs(w.h0 - w.h1) < 1e-4;
  for (let a = 0; a < walls.length; a++) {
    if (used[a]) continue;
    let w = { ...walls[a] };
    used[a] = true;
    if (w.kind === 'rail' && flat(w)) {
      let grew = true;
      while (grew) {
        grew = false;
        for (let b = 0; b < walls.length; b++) {
          if (used[b]) continue;
          const o = walls[b];
          if (o.kind !== 'rail' || !flat(o) || o.nx !== w.nx || o.nz !== w.nz || Math.abs(o.h0 - w.h0) > 1e-4) continue;
          if (o.ax === w.bx && o.az === w.bz) { w.bx = o.bx; w.bz = o.bz; used[b] = true; grew = true; }
          else if (o.bx === w.ax && o.bz === w.az) { w.ax = o.ax; w.az = o.az; used[b] = true; grew = true; }
        }
      }
    }
    merged.push(w);
  }
  course.walls = merged;
  // spatial index: each cell lists walls within reach
  const idx = new Map();
  merged.forEach((w, wi) => {
    const minI = Math.floor(Math.min(w.ax, w.bx)) - 1, maxI = Math.floor(Math.max(w.ax, w.bx));
    const minJ = Math.floor(Math.min(w.az, w.bz)) - 1, maxJ = Math.floor(Math.max(w.az, w.bz));
    for (let i = minI; i <= maxI; i++) for (let j = minJ; j <= maxJ; j++) {
      const k = key(i, j);
      if (!idx.has(k)) idx.set(k, []);
      idx.get(k).push(wi);
    }
  });
  course.wallIdx = idx;
}

function buildDecor(course, rng) {
  const { cells, gaps } = course;
  const blocked = new Set();
  for (const c of course.list) for (let s = 0; s < 4; s++) if (c.open[s]) {
    const ni = c.i + DX[s], nj = c.j + DZ[s];
    blocked.add(key(ni, nj));
    blocked.add(key(ni + DX[s], nj + DZ[s]));
  }
  for (const g of gaps) {
    blocked.add(key(g.i, g.j));
    for (let s = 0; s < 4; s++) blocked.add(key(g.i + DX[s], g.j + DZ[s]));
  }
  const decor = new Map();
  for (const c of course.list) {
    for (let a = -2; a <= 2; a++) for (let b = -2; b <= 2; b++) {
      const i = c.i + a, j = c.j + b, k = key(i, j);
      if (cells.has(k) || blocked.has(k)) continue;
      const ring = Math.max(Math.abs(a), Math.abs(b));
      const y = c.h0 * H - 0.42 - (ring - 1) * 0.3;
      const cur = decor.get(k);
      if (!cur) { const r = rng.next(); decor.set(k, { i, j, y: y - (r > 0.6 ? (r - 0.6) * 0.6 : 0), ring, r: rng.next(), r2: rng.next() }); }
      else { cur.y = Math.min(cur.y, y); cur.ring = Math.min(cur.ring, ring); }
    }
  }
  // drop some outer-ring cells for a ragged island edge
  for (const [k, dc] of decor) if (dc.ring === 2 && dc.r < 0.6) decor.delete(k);
  course.decor = decor;
}

export function decorAt(course, x, z) {
  return course.decor.get(key(Math.floor(x), Math.floor(z)));
}

// ---- geodesic distance to the cup on a 4x4 sub-grid per cell
const SUB = 4;
function segCross(ax, az, bx, bz, cx, cz, dx, dz) {
  const d1 = (bx - ax) * (cz - az) - (bz - az) * (cx - ax);
  const d2 = (bx - ax) * (dz - az) - (bz - az) * (dx - ax);
  const d3 = (dx - cx) * (az - cz) - (dz - cz) * (ax - cx);
  const d4 = (dx - cx) * (bz - cz) - (dz - cz) * (bx - cx);
  return d1 * d2 < 0 && d3 * d4 < 0;
}
function buildDistance(course) {
  const nodes = new Map();
  const list = [];
  for (const c of course.list) {
    if (c.hazard) continue;
    for (let a = 0; a < SUB; a++) for (let b = 0; b < SUB; b++) {
      const si = c.i * SUB + a, sj = c.j * SUB + b;
      const x = (si + 0.5) / SUB, z = (sj + 0.5) / SUB;
      const node = { si, sj, x, z, y: heightIn(c, x, z), d: Infinity, c };
      nodes.set(key(si, sj), node);
      list.push(node);
    }
  }
  const blockedMove = (from, to) => {
    // ball moving from -> to
    const ws = course.wallIdx.get(key(Math.floor(from.x), Math.floor(from.z))) || [];
    for (const wi of ws) {
      const w = course.walls[wi];
      if (!segCross(from.x, from.z, to.x, to.z, w.ax, w.az, w.bx, w.bz)) continue;
      if (w.kind === 'step') { if (to.y > from.y + 0.05) return true; continue; }
      return true;
    }
    return false;
  };
  // binary heap
  const heap = [];
  const push = (n) => { heap.push(n); let i = heap.length - 1; while (i > 0) { const p = (i - 1) >> 1; if (heap[p].d <= heap[i].d) break; [heap[p], heap[i]] = [heap[i], heap[p]]; i = p; } };
  const pop = () => { const top = heap[0]; const last = heap.pop(); if (heap.length) { heap[0] = last; let i = 0; for (;;) { const l = i * 2 + 1, r = l + 1; let m = i; if (l < heap.length && heap[l].d < heap[m].d) m = l; if (r < heap.length && heap[r].d < heap[m].d) m = r; if (m === i) break; [heap[m], heap[i]] = [heap[i], heap[m]]; i = m; } } return top; };
  const cup = course.cup;
  const csi = Math.floor(cup.x * SUB), csj = Math.floor(cup.z * SUB);
  for (let a = -1; a <= 0; a++) for (let b = -1; b <= 0; b++) {
    const nd = nodes.get(key(csi + a + (cup.x * SUB - csi >= 0.5 ? 1 : 0), csj + b + (cup.z * SUB - csj >= 0.5 ? 1 : 0)));
    if (nd) { nd.d = Math.hypot(nd.x - cup.x, nd.z - cup.z); push(nd); }
  }
  // jump links: landing -> kicker top
  const jumpLinks = new Map();
  for (const jp of course.jumps) {
    const f = jp.from, t = jp.to;
    for (let a = 0; a < SUB; a++) for (let b = 0; b < SUB; b++) {
      const ln = nodes.get(key(t.i * SUB + a, t.j * SUB + b));
      if (!ln) continue;
      const lst = [];
      for (let a2 = 0; a2 < SUB; a2++) for (let b2 = 0; b2 < SUB; b2++) {
        const kn = nodes.get(key(f.i * SUB + a2, f.j * SUB + b2));
        if (kn) lst.push(kn);
      }
      jumpLinks.set(ln, lst);
    }
  }
  while (heap.length) {
    const u = pop();
    if (u.done) continue;
    u.done = true;
    for (let a = -1; a <= 1; a++) for (let b = -1; b <= 1; b++) {
      if (!a && !b) continue;
      const v = nodes.get(key(u.si + a, u.sj + b));
      if (!v || v.done) continue;
      if (blockedMove(v, u)) continue;
      const len = Math.hypot(a, b) / SUB;
      const climb = Math.max(0, u.y - v.y);
      const nd = u.d + len + climb * 1.5;
      if (nd < v.d) { v.d = nd; push(v); }
    }
    const jl = jumpLinks.get(u);
    if (jl) for (const v of jl) {
      if (v.done) continue;
      const nd = u.d + 2.2;
      if (nd < v.d) { v.d = nd; push(v); }
    }
  }
  course.dist = nodes;
  let maxD = 0;
  for (const nd of list) if (nd.d < Infinity) maxD = Math.max(maxD, nd.d);
  course.maxDist = maxD;
}

export function distAt(course, x, z) {
  const nd = course.dist.get(key(Math.floor(x * SUB), Math.floor(z * SUB)));
  if (!nd) return Infinity;
  return nd.d + Math.hypot(x - nd.x, z - nd.z) * 0.5;
}

function placeCoins(course, rng) {
  const coins = [];
  const n = course.main.length;
  const targets = [0.3, 0.58, 0.82];
  const busy = (x, z) => course.obstacles.some((o) => Math.hypot(o.x - x, o.z - z) < 0.55);
  for (const t of targets) {
    const k0 = Math.max(1, Math.min(n - 2, Math.round(t * (n - 1))));
    let best = null;
    for (let dk = 0; dk < n && !best; dk++) {
      for (const k of [k0 + dk, k0 - dk]) {
        if (k < 1 || k > n - 2) continue;
        const opts = course.list.filter((c) => c.ord === k && !c.hazard);
        rng.shuffle(opts);
        opts.sort((a, b) => b.lane - a.lane);
        for (const c of opts) {
          const x = c.i + 0.5 + rng.range(-0.15, 0.15), z = c.j + 0.5 + rng.range(-0.15, 0.15);
          if (busy(x, z) || distAt(course, x, z) === Infinity) continue;
          if (coins.some((o) => Math.hypot(o.x - x, o.z - z) < 1.2)) continue;
          best = { x, z, y: heightIn(c, x, z) };
          break;
        }
        if (best) break;
      }
    }
    if (best) coins.push(best);
  }
  course.coins = coins;
}

function computeBounds(course) {
  let minX = Infinity, maxX = -Infinity, minZ = Infinity, maxZ = -Infinity, minY = Infinity, maxY = -Infinity;
  for (const c of course.list) {
    minX = Math.min(minX, c.i); maxX = Math.max(maxX, c.i + 1);
    minZ = Math.min(minZ, c.j); maxZ = Math.max(maxZ, c.j + 1);
    minY = Math.min(minY, c.h0 * H); maxY = Math.max(maxY, (c.h0 + 1) * H);
  }
  course.bounds = { minX, maxX, minZ, maxZ, minY, maxY, cx: (minX + maxX) / 2, cz: (minZ + maxZ) / 2 };
}
