// Ball simulation. Deterministic and render-free so the bot and the
// offline par tool can run it too.
import { H, BALL_R, CUP_R, DX, DZ, key, heightIn, cellAt, decorAt } from './course.js';

export const DT = 1 / 120;
export const MAX_SHOT = 9.2;
const G = 9.8;
const ROLL_G = 7.0;
const FRICTION = { turf: 1.25, sand: 5.2, ice: 0.32, boost: 1.0 };
const BOOST_ACC = 18, BOOST_MAX = 9.5;
const REST_V = 0.07;

export function makeBall(x, y, z) {
  return { x, y: y + BALL_R, z, vx: 0, vy: 0, vz: 0, grounded: true, rest: true, restT: 0, simT: 0, holed: false, hazard: false, oob: false, decor: false, gvy: 0 };
}

export function shoot(ball, angle, power) {
  const sp = Math.max(0.02, Math.min(1, power)) * MAX_SHOT;
  ball.vx = Math.cos(angle) * sp;
  ball.vz = Math.sin(angle) * sp;
  ball.rest = false;
  ball.restT = 0;
  ball.simT = 0;
}

function gradOf(c) {
  if (!c || c.slope < 0) return [0, 0];
  return [DX[c.slope] * H, DZ[c.slope] * H];
}

// Positions of moving obstacles at time t
export function spinnerArms(o, t) {
  const th = o.phase + o.w * t;
  const out = [];
  const n = o.arms === 4 ? 2 : 1;
  for (let k = 0; k < n; k++) {
    const a = th + (k * Math.PI) / 2;
    const cx = Math.cos(a) * o.len, cz = Math.sin(a) * o.len;
    out.push([o.x - cx, o.z - cz, o.x + cx, o.z + cz]);
  }
  return out;
}
export function sliderPos(o, t) {
  const s = Math.sin((t / o.period) * Math.PI * 2 + o.phase);
  const off = s * o.amp;
  const vel = Math.cos((t / o.period) * Math.PI * 2 + o.phase) * o.amp * (Math.PI * 2) / o.period;
  return o.axis === 0 ? [o.x + off, o.z, vel, 0] : [o.x, o.z + off, 0, vel];
}
export function windmillAngle(o, t) { return o.phase + o.w * t; }
export function windmillBlocked(o, t) {
  // four blades; blocked when one is within ~20 degrees of straight down
  let a = windmillAngle(o, t) % (Math.PI / 2);
  if (a < 0) a += Math.PI / 2;
  return a < 0.36 || a > Math.PI / 2 - 0.36;
}

function collideSeg(b, ax, az, bx, bz, rad, e, ovx, ovz, wx, wz, w, ev, kind) {
  const ex = bx - ax, ez = bz - az;
  const l2 = ex * ex + ez * ez;
  let t = l2 > 0 ? ((b.x - ax) * ex + (b.z - az) * ez) / l2 : 0;
  t = t < 0 ? 0 : t > 1 ? 1 : t;
  const px = ax + ex * t, pz = az + ez * t;
  let dx = b.x - px, dz = b.z - pz;
  const d2 = dx * dx + dz * dz;
  if (d2 >= rad * rad) return false;
  let d = Math.sqrt(d2);
  if (d < 1e-6) { dx = -ez; dz = ex; d = Math.hypot(dx, dz) || 1; }
  const nx = dx / d, nz = dz / d;
  b.x = px + nx * rad; b.z = pz + nz * rad;
  // obstacle surface velocity (rotation about wx,wz with rate w, plus linear)
  let svx = ovx, svz = ovz;
  if (w) { svx += -w * (pz - wz); svz += w * (px - wx); }
  const rvx = b.vx - svx, rvz = b.vz - svz;
  const vn = rvx * nx + rvz * nz;
  if (vn < 0) {
    b.vx -= (1 + e) * vn * nx;
    b.vz -= (1 + e) * vn * nz;
    // a little tangential damping
    const tx = -nz, tz = nx;
    const vt = b.vx * tx + b.vz * tz;
    b.vx -= vt * tx * 0.04; b.vz -= vt * tz * 0.04;
    if (ev) ev(kind, -vn, px, pz);
  }
  return true;
}

function collideCircle(b, cx, cz, R, e, kick, ev, kind) {
  const dx = b.x - cx, dz = b.z - cz;
  const rad = R + BALL_R;
  const d2 = dx * dx + dz * dz;
  if (d2 >= rad * rad) return;
  const d = Math.sqrt(d2) || 1e-4;
  const nx = dx / d, nz = dz / d;
  b.x = cx + nx * rad; b.z = cz + nz * rad;
  const vn = b.vx * nx + b.vz * nz;
  if (vn < 0) {
    b.vx -= (1 + e) * vn * nx; b.vz -= (1 + e) * vn * nz;
    if (kick) { b.vx += nx * kick; b.vz += nz * kick; }
    if (ev) ev(kind, -vn, cx, cz);
  }
}

function collideBox(b, cx, cz, hx, hz, ovx, ovz, ev) {
  const px = Math.max(cx - hx, Math.min(cx + hx, b.x));
  const pz = Math.max(cz - hz, Math.min(cz + hz, b.z));
  let dx = b.x - px, dz = b.z - pz;
  let d2 = dx * dx + dz * dz;
  if (d2 >= BALL_R * BALL_R) return;
  if (d2 < 1e-10) {
    // centre inside the box: push out along the smallest axis
    const ox = hx - Math.abs(b.x - cx), oz = hz - Math.abs(b.z - cz);
    if (ox < oz) { dx = Math.sign(b.x - cx) || 1; dz = 0; } else { dz = Math.sign(b.z - cz) || 1; dx = 0; }
    b.x = dx ? cx + dx * (hx + BALL_R) : b.x;
    b.z = dz ? cz + dz * (hz + BALL_R) : b.z;
    d2 = 1;
  } else {
    const d = Math.sqrt(d2);
    dx /= d; dz /= d;
    b.x = px + dx * BALL_R; b.z = pz + dz * BALL_R;
  }
  const rvx = b.vx - ovx, rvz = b.vz - ovz;
  const vn = rvx * dx + rvz * dz;
  if (vn < 0) {
    b.vx -= 1.7 * vn * dx; b.vz -= 1.7 * vn * dz;
    if (ev) ev('slider', -vn, b.x, b.z);
  }
}

function obstacles(course, b, t, ev) {
  for (const o of course.obstacles) {
    if (Math.abs(o.x - b.x) > 1 || Math.abs(o.z - b.z) > 1) continue;
    if (b.y - BALL_R > o.y + 0.3) continue;
    if (o.type === 'bumper') collideCircle(b, o.x, o.z, o.r, 0.9, 2.2, ev, 'bumper');
    else if (o.type === 'spinner') {
      collideCircle(b, o.x, o.z, 0.06, 0.6, 0, ev, 'wall');
      for (const s of spinnerArms(o, t)) collideSeg(b, s[0], s[1], s[2], s[3], BALL_R + o.thick, 0.65, 0, 0, o.x, o.z, o.w, ev, 'spinner');
    } else if (o.type === 'slider') {
      const [sx, sz, svx, svz] = sliderPos(o, t);
      const hx = o.axis === 0 ? o.hw : o.hd, hz = o.axis === 0 ? o.hd : o.hw;
      collideBox(b, sx, sz, hx, hz, svx, svz, ev);
    } else if (o.type === 'windmill') {
      if (windmillBlocked(o, t)) {
        if (o.axis === 0) collideSeg(b, o.x, o.z - 0.5, o.x, o.z + 0.5, BALL_R + 0.05, 0.5, 0, 0, 0, 0, 0, ev, 'windmill');
        else collideSeg(b, o.x - 0.5, o.z, o.x + 0.5, o.z, BALL_R + 0.05, 0.5, 0, 0, 0, 0, 0, ev, 'windmill');
      }
    }
  }
}

function walls(course, b, ev) {
  const ws = course.wallIdx.get(key(Math.floor(b.x), Math.floor(b.z)));
  if (!ws) return;
  for (let k = 0; k < ws.length; k++) {
    const w = course.walls[ws[k]];
    if (b.y - BALL_R > w.top - 0.004 || b.y + BALL_R < w.bot) continue;
    collideSeg(b, w.ax, w.az, w.bx, w.bz, BALL_R + w.thick, w.kind === 'step' ? 0.55 : 0.72, 0, 0, 0, 0, 0, ev, 'wall');
  }
}

// Advance one fixed step. `t` is the hole clock (obstacle time).
export function step(course, b, t, ev) {
  if (b.holed || b.hazard || b.oob) return;
  const dt = DT;
  if (b.rest) { if (Math.hypot(b.vx, b.vz) > REST_V) b.rest = false; else b.simT = 0; }
  b.simT += dt;
  const c = cellAt(course, b.x, b.z);
  if (b.grounded && c) {
    const [gx, gz] = gradOf(c);
    const mu = FRICTION[c.surf] ?? 1.25;
    let sp = Math.hypot(b.vx, b.vz);
    if (sp > 1e-7) {
      const dec = mu * dt;
      if (dec >= sp) { b.vx = 0; b.vz = 0; sp = 0; } else { const f = (sp - dec) / sp; b.vx *= f; b.vz *= f; }
    }
    b.vx -= ROLL_G * gx * dt;
    b.vz -= ROLL_G * gz * dt;
    if (c.surf === 'boost') {
      const bx = DX[c.boostDir], bz = DZ[c.boostDir];
      const along = b.vx * bx + b.vz * bz;
      if (along < BOOST_MAX) { b.vx += bx * BOOST_ACC * dt; b.vz += bz * BOOST_ACC * dt; }
      // damp sideways a touch so pads feel like rails of air
      const sx = -bz, sz = bx;
      const side = b.vx * sx + b.vz * sz;
      b.vx -= sx * side * 2 * dt; b.vz -= sz * side * 2 * dt;
    }
    // cup pull
    const cdx = course.cup.x - b.x, cdz = course.cup.z - b.z;
    const cd = Math.hypot(cdx, cdz);
    if (cd < CUP_R) {
      const pull = 34 * (1 - cd / CUP_R) + 4;
      b.vx += (cdx / (cd || 1)) * pull * dt;
      b.vz += (cdz / (cd || 1)) * pull * dt;
      sp = Math.hypot(b.vx, b.vz);
      if (cd < CUP_R * 0.6 && sp < 3.6) { b.holed = true; b.vx = b.vz = 0; if (ev) ev('cup', sp, course.cup.x, course.cup.z); return; }
    }
    b.x += b.vx * dt; b.z += b.vz * dt;
    b.gvy = b.vx * gx + b.vz * gz;
    walls(course, b, ev);
    obstacles(course, b, t, ev);
    const c2 = cellAt(course, b.x, b.z);
    if (!c2) { b.grounded = false; b.vy = b.gvy; }
    else {
      const hg = heightIn(c2, b.x, b.z);
      if (hg < b.y - BALL_R - 0.03) { b.grounded = false; b.vy = b.gvy; }
      else {
        b.y = hg + BALL_R;
        if (c2.hazard) { b.hazard = true; if (ev) ev('hazard', 0, b.x, b.z); return; }
      }
    }
    // rest detection
    sp = Math.hypot(b.vx, b.vz);
    const c3 = cellAt(course, b.x, b.z);
    const [g2x, g2z] = gradOf(c3);
    const slopeAcc = ROLL_G * Math.hypot(g2x, g2z);
    const mu3 = c3 ? FRICTION[c3.surf] ?? 1.25 : 1.25;
    const boosting = c3 && c3.surf === 'boost';
    if (b.grounded && sp < REST_V && slopeAcc <= mu3 * 1.05 && !boosting) {
      b.restT += dt;
      if (b.restT > 0.12) { b.vx = b.vz = 0; b.rest = true; }
    } else b.restT = 0;
  } else {
    b.grounded = false;
    const py = b.y;
    b.vy -= G * dt;
    b.x += b.vx * dt; b.y += b.vy * dt; b.z += b.vz * dt;
    walls(course, b, ev);
    obstacles(course, b, t, ev);
    const c2 = cellAt(course, b.x, b.z);
    if (c2) {
      const hg = heightIn(c2, b.x, b.z);
      if (b.y - BALL_R <= hg) {
        if (py - BALL_R >= hg - 0.12) {
          b.y = hg + BALL_R;
          const impact = -b.vy;
          if (ev) ev('land', impact, b.x, b.z);
          if (c2.hazard) { b.hazard = true; if (ev) ev('hazard', 0, b.x, b.z); return; }
          if (impact > 1.4) { b.vy = impact * 0.38; b.vx *= 0.93; b.vz *= 0.93; }
          else { b.vy = 0; b.grounded = true; }
        }
      }
    } else {
      const dc = decorAt(course, b.x, b.z);
      if (dc && b.y - BALL_R <= dc.y + 0.02) { b.oob = true; b.decor = true; if (ev) ev('oob', 0, b.x, b.z); return; }
    }
    if (b.y < course.bounds.minY - 3.5) { b.oob = true; if (ev) ev('oob', 0, b.x, b.z); return; }
  }
  if (b.simT > 25) { b.vx = b.vz = 0; b.rest = true; }
}

// Simulate a whole shot from a copy of the ball. Returns the final ball and
// the time it took. `onStep` may record the path.
export function simulateShot(course, ball, angle, power, t0, onStep, maxT = 16) {
  const b = { ...ball };
  shoot(b, angle, power);
  let t = t0;
  let steps = 0;
  const maxSteps = Math.round(maxT / DT);
  while (!b.rest && !b.holed && !b.hazard && !b.oob && steps < maxSteps) {
    step(course, b, t, null);
    t += DT;
    steps++;
    if (onStep) onStep(b, steps);
  }
  return { ball: b, t: t - t0 };
}
