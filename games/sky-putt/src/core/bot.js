// A golfer that searches shots with the real simulation.
import { simulateShot, MAX_SHOT } from './physics.js';
import { distAt, CUP_R } from './course.js';

function scoreResult(course, start, res) {
  const b = res.ball;
  if (b.holed) return -1000 + res.t * 0.1;
  if (b.hazard || b.oob) return distAt(course, start.x, start.z) + 6;
  const d = distAt(course, b.x, b.z);
  if (d === Infinity) return distAt(course, start.x, start.z) + 6;
  return d + res.t * 0.01;
}

// Returns {angle, power, score}. Pure CPU, synchronous.
export function findShot(course, ball, t0, opts = {}) {
  const rng = opts.rng || Math.random;
  const coarseA = opts.coarseA || 40;
  const powers = opts.powers || [0.12, 0.2, 0.3, 0.4, 0.52, 0.65, 0.8, 1.0];
  const cands = [];
  const direct = Math.atan2(course.cup.z - ball.z, course.cup.x - ball.x);
  const angles = [];
  for (let i = 0; i < coarseA; i++) angles.push((i / coarseA) * Math.PI * 2);
  for (let i = -3; i <= 3; i++) angles.push(direct + i * 0.03);
  for (const a of angles) for (const p of powers) {
    const res = simulateShot(course, ball, a, p, t0, null, 12);
    cands.push({ angle: a, power: p, score: scoreResult(course, ball, res) });
  }
  cands.sort((x, y) => x.score - y.score);
  // refine around the best few, and check robustness against small errors
  const top = cands.slice(0, 5);
  const refined = [];
  for (const c of top) {
    for (let da = -2; da <= 2; da++) for (let dp = -2; dp <= 2; dp++) {
      const a = c.angle + da * 0.025, p = Math.max(0.05, Math.min(1, c.power + dp * 0.035));
      const res = simulateShot(course, ball, a, p, t0, null, 12);
      refined.push({ angle: a, power: p, score: scoreResult(course, ball, res) });
    }
  }
  refined.sort((x, y) => x.score - y.score);
  // robustness: prefer shots whose neighbours are also good
  let best = refined[0];
  if (opts.robust) {
    let bestR = Infinity;
    for (const c of refined.slice(0, 6)) {
      let s = c.score;
      for (const [da, dp] of [[0.02, 0], [-0.02, 0], [0, 0.03], [0, -0.03]]) {
        const res = simulateShot(course, ball, c.angle + da, Math.min(1, c.power + dp), t0, null, 12);
        s += scoreResult(course, ball, res) * 0.5;
      }
      if (s < bestR) { bestR = s; best = c; }
    }
  }
  return { ...best };
}

// Play a full hole; returns strokes used (cap) and the shot list.
export function playHole(course, makeBall, opts = {}) {
  const noiseA = opts.noiseA || 0, noiseP = opts.noiseP || 0;
  const rng = opts.rng || Math.random;
  let ball = makeBall(course.tee.x, course.tee.y, course.tee.z);
  let t = 0, strokes = 0;
  const cap = opts.cap || 10;
  while (strokes < cap) {
    const s = findShot(course, ball, t, opts);
    const a = s.angle + (rng() * 2 - 1) * noiseA;
    const p = Math.max(0.03, Math.min(1, s.power * (1 + (rng() * 2 - 1) * noiseP)));
    const res = simulateShot(course, ball, a, p, t, null, 20);
    strokes++;
    t += res.t + 1.5;
    const b = res.ball;
    if (b.holed) return { strokes, holed: true };
    if (b.hazard || b.oob) { strokes++; continue; }
    ball = { ...b, vx: 0, vy: 0, vz: 0, rest: true };
  }
  return { strokes: cap, holed: false };
}
