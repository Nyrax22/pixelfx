'use strict';
// ---------- track geometry: spline, samples, features, props ----------
const GRID = 100;
const HALF = 72;          // half road width
const RAIL = 10;          // rail thickness drawn outside the road
const STEP = 8;           // sample spacing in px
const WORLD_PAD = 260;

function catmull(p0, p1, p2, p3, t) {
  // centripetal Catmull-Rom
  const a = 0.5;
  const d = (p, q) => Math.pow(Math.hypot(q[0] - p[0], q[1] - p[1]), a) || 1e-4;
  const t0 = 0, t1 = t0 + d(p0, p1), t2 = t1 + d(p1, p2), t3 = t2 + d(p2, p3);
  const tt = t1 + (t2 - t1) * t;
  const L = (pa, pb, ta, tb) => {
    const w = (tt - ta) / (tb - ta);
    return [pa[0] + (pb[0] - pa[0]) * w, pa[1] + (pb[1] - pa[1]) * w];
  };
  const A1 = L(p0, p1, t0, t1), A2 = L(p1, p2, t1, t2), A3 = L(p2, p3, t2, t3);
  const B1 = L(A1, A2, t0, t2), B2 = L(A2, A3, t1, t3);
  return L(B1, B2, t1, t2);
}

function buildTrack(def, index) {
  const raw = def.pts.map((p) => [p[0] * GRID, p[1] * GRID]);
  let minX = Infinity, minY = Infinity, maxX = -Infinity, maxY = -Infinity;
  for (const p of raw) { minX = Math.min(minX, p[0]); minY = Math.min(minY, p[1]); maxX = Math.max(maxX, p[0]); maxY = Math.max(maxY, p[1]); }
  const ox = WORLD_PAD - minX, oy = WORLD_PAD - minY;
  const pts = raw.map((p) => [p[0] + ox, p[1] + oy]);
  const W = Math.ceil(maxX - minX + WORLD_PAD * 2), H = Math.ceil(maxY - minY + WORLD_PAD * 2);

  // dense polyline
  const dense = [];
  const n = pts.length;
  for (let i = 0; i < n; i++) {
    const p0 = pts[(i - 1 + n) % n], p1 = pts[i], p2 = pts[(i + 1) % n], p3 = pts[(i + 2) % n];
    for (let k = 0; k < 80; k++) dense.push(catmull(p0, p1, p2, p3, k / 80));
  }
  // resample uniformly
  let total = 0;
  const cum = [0];
  for (let i = 1; i <= dense.length; i++) {
    const a = dense[i - 1], b = dense[i % dense.length];
    total += Math.hypot(b[0] - a[0], b[1] - a[1]);
    cum.push(total);
  }
  const N = Math.round(total / STEP);
  const step = total / N;
  const xs = new Float32Array(N), ys = new Float32Array(N);
  let j = 0;
  for (let i = 0; i < N; i++) {
    const d = i * step;
    while (cum[j + 1] < d) j++;
    const a = dense[j], b = dense[(j + 1) % dense.length];
    const w = (d - cum[j]) / ((cum[j + 1] - cum[j]) || 1);
    xs[i] = a[0] + (b[0] - a[0]) * w; ys[i] = a[1] + (b[1] - a[1]) * w;
  }
  const S = [];
  for (let i = 0; i < N; i++) {
    const a = (i - 2 + N) % N, b = (i + 2) % N;
    let tx = xs[b] - xs[a], ty = ys[b] - ys[a];
    const l = Math.hypot(tx, ty) || 1; tx /= l; ty /= l;
    S.push({ x: xs[i], y: ys[i], tx, ty, nx: -ty, ny: tx, d: i * step, k: 0, ang: Math.atan2(ty, tx) });
  }
  // curvature (signed), smoothed
  const kraw = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    const a = S[(i - 3 + N) % N], b = S[(i + 3) % N];
    kraw[i] = angDiff(a.ang, b.ang) / (6 * step);
  }
  for (let i = 0; i < N; i++) {
    let s = 0;
    for (let o = -6; o <= 6; o++) s += kraw[(i + o + N) % N];
    S[i].k = s / 13;
  }
  // pick start line: middle of the straightest 700px window
  const win = Math.round(700 / step);
  let best = 0, bestV = Infinity;
  for (let i = 0; i < N; i++) {
    let v = 0;
    for (let o = 0; o < win; o++) v += Math.abs(S[(i + o) % N].k);
    if (v < bestV) { bestV = v; best = i; }
  }
  const startIdx = (best + Math.round(win * 0.62)) % N;
  const rot = S.slice(startIdx).concat(S.slice(0, startIdx));
  rot.forEach((s, i) => { s.d = i * step; });

  const T = { def, index, W, H, S: rot, N, L: total, step, half: HALF, props: [], solids: [], features: null, seed: 1000 + index * 7919 };
  buildDistField(T);
  placeFeatures(T);
  return T;
}

// coarse distance-to-centerline grid (for prop placement)
function buildDistField(T) {
  const cs = 20;
  const gw = Math.ceil(T.W / cs), gh = Math.ceil(T.H / cs);
  const f = new Float32Array(gw * gh).fill(1e9);
  // splat: for each sample, update cells within radius R
  const R = 520;
  const rc = Math.ceil(R / cs);
  for (let i = 0; i < T.N; i += 2) {
    const s = T.S[i];
    const cx = Math.floor(s.x / cs), cy = Math.floor(s.y / cs);
    for (let y = Math.max(0, cy - rc); y <= Math.min(gh - 1, cy + rc); y++) {
      for (let x = Math.max(0, cx - rc); x <= Math.min(gw - 1, cx + rc); x++) {
        const dx = x * cs + cs / 2 - s.x, dy = y * cs + cs / 2 - s.y;
        const d = dx * dx + dy * dy;
        const k = y * gw + x;
        if (d < f[k]) f[k] = d;
      }
    }
  }
  for (let k = 0; k < f.length; k++) f[k] = Math.sqrt(f[k]);
  T.df = { cs, gw, gh, f };
}
function trackDist(T, x, y) {
  const { cs, gw, gh, f } = T.df;
  const cx = clamp(Math.floor(x / cs), 0, gw - 1), cy = clamp(Math.floor(y / cs), 0, gh - 1);
  return f[cy * gw + cx];
}

function sampleAt(T, d) { // sample by distance (wraps)
  const L = T.L;
  d = ((d % L) + L) % L;
  return T.S[Math.floor(d / T.step) % T.N];
}
function curvAround(T, d, span) {
  let m = 0;
  for (let o = -span; o <= span; o += 16) m = Math.max(m, Math.abs(sampleAt(T, d + o).k));
  return m;
}

function placeFeatures(T) {
  const r = RNG(T.seed);
  const L = T.L;
  const used = []; // distances already taken
  const free = (d, gap) => used.every((u) => { const dd = Math.abs(((d - u + L * 1.5) % L) - L * 0.5); return dd > gap; });
  const findStraight = (from, to, gap, span) => {
    let best = -1, bv = Infinity;
    for (let d = from * L; d < to * L; d += 24) {
      if (!free(d, gap)) continue;
      const v = curvAround(T, d, span);
      if (v < bv) { bv = v; best = d; }
    }
    return best;
  };
  const F = { boosts: [], ramps: [], items: [], coins: [], hazards: [] };
  used.push(0); used.push(L - 80);

  // ramp (one per track): needs a long straight after it for the airtime
  {
    let best = -1, bv = Infinity;
    for (let d = 0.12 * L; d < 0.9 * L; d += 24) {
      if (!free(d, 300)) continue;
      let m = 0;
      for (let o = -80; o <= 520; o += 16) m = Math.max(m, Math.abs(sampleAt(T, d + o).k));
      if (m < bv) { bv = m; best = d; }
    }
    if (best >= 0 && bv < 1 / 520) {
      used.push(best); used.push(best + 300);
      const s = sampleAt(T, best);
      F.ramps.push({ d: best, x: s.x, y: s.y, ang: s.ang, len: 46, color: r.pick(['#3d6bff', '#ff4d3d', '#2fb36d', '#a96bff']) });
    }
  }
  // item rows
  for (const fr of [0.2, 0.52, 0.8]) {
    let d = findStraight(fr - 0.06, fr + 0.06, 300, 60);
    if (d < 0) d = fr * L;
    used.push(d);
    const s = sampleAt(T, d);
    for (let k = 0; k < 4; k++) {
      const off = (k - 1.5) * HALF * 0.48;
      F.items.push({ x: s.x + s.nx * off, y: s.y + s.ny * off, d, t: 0, ang: s.ang });
    }
  }
  // boost pads
  const nb = 2 + (T.index >= 3 ? 1 : 0);
  for (let i = 0; i < nb; i++) {
    const d = findStraight(0.08, 0.95, 380, 90);
    if (d < 0) break;
    used.push(d);
    const s = sampleAt(T, d);
    const off = r.range(-0.42, 0.42) * HALF;
    F.boosts.push({ d, x: s.x + s.nx * off, y: s.y + s.ny * off, ang: s.ang, off });
  }
  // coin trails on the inside of bends
  const bends = [];
  for (let d = 0; d < L; d += 32) {
    const k = sampleAt(T, d).k;
    if (Math.abs(k) > 1 / 420) bends.push(d);
  }
  let lastCoin = -9999, trails = 0;
  for (const d of bends) {
    if (trails >= 5) break;
    if (d - lastCoin < 650 || !free(d, 200) || d < 300 || d > L - 300) continue;
    lastCoin = d; trails++;
    const k = sampleAt(T, d).k;
    for (let c = -3; c <= 3; c++) {
      const dd = d + c * 36;
      const s = sampleAt(T, dd);
      const off = -Math.sign(k) * HALF * (0.42 - 0.012 * c * c);
      F.coins.push({ x: s.x + s.nx * off, y: s.y + s.ny * off, d: dd, t: 0, ph: c * 0.4 });
    }
    used.push(d);
  }
  // hazards
  const nh = T.index === 0 ? 1 : 2;
  for (let i = 0; i < nh; i++) {
    let tries = 0, d;
    do { d = r.range(0.12, 0.9) * L; tries++; } while (!free(d, 260) && tries < 40);
    if (tries >= 40) break;
    used.push(d);
    const s = sampleAt(T, d);
    const off = (r() < 0.5 ? -1 : 1) * HALF * r.range(0.2, 0.42);
    F.hazards.push({ x: s.x + s.nx * off, y: s.y + s.ny * off, r: r.range(30, 40), slick: r() < 0.6, seed: r() * 1e6 | 0 });
  }
  T.features = F;
}

// grid slots behind the start line
function gridSlot(T, i) {
  const row = Math.floor(i / 2), col = i % 2;
  const s = sampleAt(T, -70 - row * 62 - col * 26);
  const off = (col === 0 ? -1 : 1) * HALF * 0.42;
  return { x: s.x + s.nx * off, y: s.y + s.ny * off, a: s.ang };
}

// nearest sample search around a hint index
function nearestIdx(T, x, y, hint, range) {
  const N = T.N, S = T.S;
  let bi = hint, bd = Infinity;
  if (hint < 0) {
    for (let i = 0; i < N; i += 2) { const d = dist2(x, y, S[i].x, S[i].y); if (d < bd) { bd = d; bi = i; } }
    hint = bi; range = 6;
  }
  for (let o = -range; o <= range; o++) {
    const i = (hint + o + N) % N;
    const d = dist2(x, y, S[i].x, S[i].y);
    if (d < bd) { bd = d; bi = i; }
  }
  return bi;
}

if (typeof module !== 'undefined') module.exports = { buildTrack, trackDist, sampleAt, nearestIdx, HALF };
