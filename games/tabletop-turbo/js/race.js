'use strict';
// ---------- race simulation: cars, AI, items, laps ----------
const CAR_R = 14;
const DRIFT_LV = [0.55, 1.25, 2.1];
const DRIFT_BOOST = [0.45, 0.8, 1.2];
const DRIFT_COL = ['#7fd8ff', '#ffb02e', '#e070ff'];

function carStats(def, upg, aiMul) {
  upg = upg || { engine: 0, tires: 0, turbo: 0 };
  const m = aiMul || 1;
  return {
    maxV: (430 + def.spd * 30) * (1 + 0.03 * upg.engine) * m,
    accel: (270 + def.acc * 72) * (1 + 0.04 * upg.engine) * (0.6 + 0.4 * m),
    grip: (6.5 + def.grip * 1.5) * (1 + 0.06 * upg.tires),
    turn: (3.05 + def.grip * 0.12) * (1 + 0.035 * upg.tires),
    driftGrip: 3.4 + (5 - def.drift) * 0.35,
    driftRate: (0.82 + def.drift * 0.09) * (def.perk === 'drift' ? 1.25 : 1),
    boostMul: 1.32 + upg.turbo * 0.035,
    boostLen: 1 + upg.turbo * 0.08,
    weight: def.weight,
    r: def.kind === 'truck' ? 17 : def.kind === 'kart' ? 13 : CAR_R,
  };
}

class Race {
  constructor(trackIndex, opts) {
    this.opts = opts;
    this.mode = opts.mode; // 'race' | 'trial' | 'attract'
    this.T = buildTrack(TRACKS[trackIndex], trackIndex);
    this.theme = THEMES[this.T.def.theme];
    this.bgScale = opts.bgScale || 1;
    this.bg = renderTrackBG(this.T, this.bgScale);
    this.bgCtx = this.bg.getContext('2d');
    this.bgCtx.setTransform(this.bgScale, 0, 0, this.bgScale, 0, 0);
    this.t = 0;            // race clock (starts at GO)
    this.clock = 0;        // total sim time
    this.state = 'countdown';
    this.count = opts.countdown != null ? opts.countdown : 3.6;
    this.cars = [];
    this.parts = [];
    this.balls = [];
    this.spills = [];
    this.floaters = [];
    this.boxes = this.T.features.items.map((b) => Object.assign({}, b));
    this.coins = this.T.features.coins.map((b) => Object.assign({}, b));
    this.coinsGot = 0;
    this.shake = 0;
    this.events = [];
    this.finishOrder = [];
    this.ghostRec = [];
    this.ghost = opts.ghost || null;
    this.laps = opts.laps || LAPS;
    this.setupCars();
    const p = this.player || this.cars[0];
    this.cam = { x: p.x, y: p.y, z: 0.6, tx: p.x, ty: p.y };
  }

  emit(name, data) { this.events.push([name, data]); }

  setupCars() {
    const T = this.T;
    const n = this.mode === 'trial' ? 1 : RACERS;
    const g = RNG(Math.floor(rnd() * 65536) + T.index);
    const pool = CARS.filter((c) => c.id !== (this.opts.car && this.opts.car.id));
    const names = AI_NAMES.slice().sort(() => g() - 0.5);
    const playerSlot = this.mode === 'attract' ? -1 : n - 1;
    for (let i = 0; i < n; i++) {
      const slot = gridSlot(T, i);
      const isP = i === playerSlot;
      const def = isP ? this.opts.car : pool[Math.floor(g() * pool.length)];
      const color = isP ? this.opts.paint : (i === 0 && this.mode !== 'attract' ? def.color : PAINTS[(i * 3 + T.index) % PAINTS.length]);
      const skill = this.mode === 'attract' ? 0.92 : clamp(T.def.ai + (i - 2) * 0.012, 0.7, 1.02);
      const st = isP ? carStats(def, this.opts.upg) : carStats(def, null, skill);
      const car = {
        i, isPlayer: isP, def, color, st, name: isP ? 'You' : names[i % names.length],
        x: slot.x, y: slot.y, a: slot.a, vx: 0, vy: 0, z: 0, vz: 0, airT: 0, airMax: 0,
        idx: -1, prog: 0, lap: 0, half: true, total: 0, place: i + 1,
        drifting: false, driftDir: 0, driftT: 0, driftLv: 0, hop: 0,
        boostT: 0, spinT: 0, spinDir: 1, shieldT: 0, item: null, itemN: 0, roll: 0, rollItem: null,
        finished: false, finishTime: 0, lapStart: 0, lapTimes: [], bestLap: 0,
        stuckT: 0, wrongT: 0, offT: 0, slip: 0, onTrack: true,
        ctrl: { steer: 0, throttle: 0, brake: 0, drift: false, item: false },
        prevDrift: false, prevItem: false,
        ai: { skill, lane: g.range(-0.4, 0.4), laneT: g.range(1, 3), drift: 0, itemT: g.range(1, 3), rev: 0 },
        lastSkid: null, trail: [],
      };
      car.idx = nearestIdx(T, car.x, car.y, -1, 0);
      car.prog = T.S[car.idx].d;
      this.cars.push(car);
      if (isP) this.player = car;
    }
    this.updatePlaces();
  }

  // ---------------- main step ----------------
  step(dt) {
    this.clock += dt;
    if (this.state === 'countdown') {
      const before = this.count;
      this.count -= dt;
      const b = Math.ceil(before), a = Math.ceil(this.count);
      if (a !== b && a >= 0 && b <= 3) this.emit('count', a);
      if (this.count <= 0) {
        this.state = 'race';
        this.emit('go');
        for (const c of this.cars) {
          if (c.isPlayer && c.rocketReady) { c.boostT = 0.9; this.emit('rocket', c); }
          if (!c.isPlayer && c.ai.skill > 0.88 && rnd() < 0.5) c.boostT = 0.5;
        }
      }
    } else this.t += dt;

    for (const c of this.cars) {
      if (!c.isPlayer || c.finished || this.mode === 'attract' || this.autopilot) this.aiControl(c, dt);
    }
    if (this.state === 'countdown') {
      const p = this.player;
      if (p) {
        // rocket start: press gas in the last ~0.55s before GO
        if (p.ctrl.throttle > 0 && !p.gasDown) { p.gasDown = true; p.rocketReady = this.count < 0.62 && this.count > 0; }
        if (p.ctrl.throttle <= 0) { p.gasDown = false; p.rocketReady = false; }
      }
      for (const c of this.cars) { c.vx = c.vy = 0; }
    } else {
      for (const c of this.cars) this.updateCar(c, dt);
      this.collideCars();
    }
    this.updateBalls(dt);
    this.updateObjects(dt);
    this.updateParts(dt);
    this.updatePlaces();
    if (this.player && this.mode !== 'attract' && this.state !== 'countdown' && !this.player.finished) {
      if (this.ghostRec.length === 0 || this.t - this.ghostRec[this.ghostRec.length - 1][3] >= 0.05) {
        const p = this.player; this.ghostRec.push([p.x | 0, p.y | 0, +p.a.toFixed(2), +this.t.toFixed(2)]);
      }
    }
    this.shake = Math.max(0, this.shake - dt * 30);
    this.updateCam(dt);
  }

  updateCam(dt) {
    const cam = this.cam;
    let focus = this.player && this.mode !== 'attract' ? this.player : this.cars.slice().sort((a, b) => a.place - b.place)[0];
    if (this.camPack) { // follow the hero, nudged toward the cars around it
      const h = this.camPack;
      let x = 0, y = 0, n = 0;
      for (const c of this.cars) if (dist2(c.x, c.y, h.x, h.y) < 300 * 300) { x += c.x; y += c.y; n++; }
      focus = { x: (h.x + x / n) / 2, y: (h.y + y / n) / 2, vx: h.vx * 0.5, vy: h.vy * 0.5 };
    }
    const sp = Math.hypot(focus.vx, focus.vy);
    cam.tx = focus.x + focus.vx * 0.32;
    cam.ty = focus.y + focus.vy * 0.32;
    const k = 1 - Math.exp(-5 * dt);
    cam.x += (cam.tx - cam.x) * k;
    cam.y += (cam.ty - cam.y) * k;
    const zt = 1 - 0.14 * clamp(sp / 560, 0, 1.2);
    cam.z += (zt - cam.z) * (1 - Math.exp(-(this.state === 'countdown' ? 1.6 : 2.5) * dt));
  }

  // ---------------- AI ----------------
  aiControl(c, dt) {
    const T = this.T, ai = c.ai, ctrl = c.ctrl;
    if (c.idx < 0) return;
    const sp = Math.hypot(c.vx, c.vy);
    ai.laneT -= dt;
    if (ai.laneT <= 0) { ai.laneT = rnd.range(1.5, 3.5); ai.lane = rnd.range(-0.5, 0.5); }
    const look = 46 + sp * 0.3;
    const tgt = sampleAt(T, c.prog + look);
    // corner: bias toward inside
    const kAhead = sampleAt(T, c.prog + look * 1.6).k;
    let lane = ai.lane * 0.7 - Math.sign(kAhead) * clamp(Math.abs(kAhead) * 90, 0, 0.3);
    // dodge spills / hazards / cars ahead
    for (const s of this.spills) if (dist2(s.x, s.y, tgt.x, tgt.y) < 60 * 60) lane += ((s.x - tgt.x) * tgt.nx + (s.y - tgt.y) * tgt.ny) > 0 ? -0.5 : 0.5;
    for (const h of T.features.hazards) if (dist2(h.x, h.y, tgt.x, tgt.y) < (h.r + 40) ** 2 && ai.skill > 0.84) lane += ((h.x - tgt.x) * tgt.nx + (h.y - tgt.y) * tgt.ny) > 0 ? -0.6 : 0.6;
    for (const o of this.cars) {
      if (o === c) continue;
      const dx = o.x - c.x, dy = o.y - c.y;
      const fwd = dx * Math.cos(c.a) + dy * Math.sin(c.a);
      const side = -dx * Math.sin(c.a) + dy * Math.cos(c.a);
      if (fwd > 0 && fwd < 70 && Math.abs(side) < 26) lane += side > 0 ? -0.35 : 0.35;
    }
    lane = clamp(lane, -0.6, 0.6);
    const tx = tgt.x + tgt.nx * lane * HALF, ty = tgt.y + tgt.ny * lane * HALF;
    const want = Math.atan2(ty - c.y, tx - c.x);
    const da = angDiff(c.a, want);
    ctrl.steer = clamp(da * 3.2, -1, 1);
    // pull back toward the road when drifting wide
    if (c.lat != null && Math.abs(c.lat) > HALF * 0.8) {
      const s0 = T.S[c.idx];
      const back = Math.atan2(s0.y + s0.ty * 60 - c.y, s0.x + s0.tx * 60 - c.x);
      ctrl.steer = clamp(angDiff(c.a, back) * 3.5, -1, 1);
    }

    // speed planning: corner speed from turn rate + braking distance
    const st = c.st;
    const aTurn = st.turn * 0.86 * (c.drifting ? 1.2 : 1);
    const latAcc = 2000 * (0.8 + 0.25 * ai.skill);
    let vT = st.maxV * 1.25;
    let km = 0;
    const span = 60 + sp * 0.9;
    for (let o = 0; o < span; o += 20) {
      const k = Math.abs(sampleAt(T, c.prog + o).k);
      if (k > km) km = k;
      const R = 1 / Math.max(k, 1e-4) + HALF * 0.35;
      const vc = Math.min(Math.sqrt(latAcc * R), aTurn * R / (1 + 0.32 * aTurn * R / st.maxV)) * (0.88 + 0.14 * ai.skill);
      const va = Math.sqrt(vc * vc + 2 * 760 * o);
      if (va < vT) vT = va;
    }
    // rubber band against the player
    let rub = 1;
    const ref = this.player || this.camPack;
    if (ref && ref !== c && (this.mode === 'race' || this.camPack)) {
      const diff = ref.total - c.total;
      rub = this.camPack ? clamp(1 + diff / 700 * 0.12, 0.8, 1.15) : clamp(1 + diff / 2600 * 0.11, 0.9, 1.1);
      if (ref.finished) rub = 1;
    }
    c.rub = rub;
    if (!c.onTrack) vT = Math.min(vT, st.maxV * this.theme.off * 1.05);
    vT *= rub;
    ctrl.throttle = sp < vT ? 1 : 0;
    ctrl.brake = sp > vT * 1.06 && sp > 140 ? 1 : 0;
    // reversing out when stuck
    if (ai.rev > 0) { ai.rev -= dt; ctrl.throttle = 0; ctrl.brake = 1; ctrl.steer = -ctrl.steer; }
    // drifting through big bends
    // drifting through long bends: measure how much the road turns ahead, one way
    if (!window.NODRIFT && ai.skill > 0.8 && sp > 280 && !c.drifting && ai.drift <= 0) {
      let turn = 0, sgn = 0, ok = true;
      for (let o = 30; o < 330; o += 20) {
        const k = sampleAt(T, c.prog + o).k;
        if (Math.abs(k) < 1 / 900) continue;
        if (!sgn) sgn = Math.sign(k); else if (Math.sign(k) !== sgn) { ok = false; break; }
        turn += Math.abs(k) * 20;
      }
      if (ok && turn > 0.9 && Math.sign(ctrl.steer) === sgn && rnd() < dt * 4 * ai.skill) ai.drift = 0.25 + turn * 0.45;
    }
    if (ai.drift > 0) ai.drift -= dt;
    ctrl.drift = ai.drift > 0;
    if (c.drifting && (Math.abs(c.lat) > HALF * 0.7 || Math.sign(sampleAt(T, c.prog + 60).k) !== c.driftDir)) ai.drift = 0;

    // items
    ctrl.item = false;
    if (c.item) {
      ai.itemT -= dt;
      if (ai.itemT <= 0) {
        let use = false;
        if (c.item === 'turbo' || c.item === 'turbo3') use = km < 1 / 500;
        else if (c.item === 'shield') use = true;
        else if (c.item === 'ball') use = this.cars.some((o) => o !== c && this.inCone(c, o, 520, 0.4));
        else if (c.item === 'spill') use = this.cars.some((o) => o !== c && this.inCone(c, o, 200, 0.6, true)) || ai.itemT < -4;
        if (ai.itemT < -9) use = true;
        if (use) { ctrl.item = true; ai.itemT = rnd.range(0.4, 1.4); }
      }
    }
  }
  inCone(c, o, range, cosMin, behind) {
    const dx = o.x - c.x, dy = o.y - c.y, d = Math.hypot(dx, dy);
    if (d > range || d < 1) return false;
    const dot = (dx * Math.cos(c.a) + dy * Math.sin(c.a)) / d;
    return behind ? dot < -cosMin : dot > 1 - cosMin * 0.25;
  }

  // ---------------- car physics ----------------
  updateCar(c, dt) {
    const T = this.T, st = c.st, ctrl = c.ctrl;
    const prevIdx = c.idx;
    c.idx = nearestIdx(T, c.x, c.y, c.idx, 14);
    const s = T.S[c.idx];
    c.prog = s.d;
    const lat = (c.x - s.x) * s.nx + (c.y - s.y) * s.ny;
    c.lat = lat;
    c.onTrack = Math.abs(lat) < HALF + 6;
    let maxMul = c.onTrack ? 1 : this.theme.off;
    let gripMul = c.onTrack ? 1 : this.theme.offGrip;
    c.inHazard = 0;
    for (const h of T.features.hazards) {
      if (dist2(c.x, c.y, h.x, h.y) < (h.r + 6) ** 2) {
        if (h.slick) { gripMul *= 0.22; c.inHazard = 1; } else { maxMul *= 0.55; c.inHazard = 2; }
      }
    }
    const air = c.z > 0.5;
    const ctl = c.spinT <= 0 && !c.finished || (c.finished && !c.isPlayer) || (c.finished && c.isPlayer);
    let steer = ctl ? ctrl.steer : 0, throttle = ctl ? ctrl.throttle : 0, brake = ctl ? ctrl.brake : 0;
    if (c.spinT > 0) { steer = 0; throttle = 0; brake = 0; }

    // drift state
    let fx = Math.cos(c.a), fy = Math.sin(c.a);
    let vF = c.vx * fx + c.vy * fy;
    const sp = Math.abs(vF);
    if (ctrl.drift && !c.prevDrift && !c.drifting && sp > 190 && Math.abs(steer) > 0.25 && !air && c.spinT <= 0) {
      c.drifting = true; c.driftDir = Math.sign(steer); c.driftT = 0; c.driftLv = 0; c.hop = 0.14;
      this.emit('driftStart', c);
    } else if (ctrl.drift && !c.drifting && sp > 190 && Math.abs(steer) > 0.25 && !air && c.spinT <= 0 && c.prevDrift) {
      // allow holding drift then steering
      c.drifting = true; c.driftDir = Math.sign(steer); c.driftT = 0; c.driftLv = 0; c.hop = 0.14;
      this.emit('driftStart', c);
    }
    if (c.drifting && (!ctrl.drift || sp < 140 || c.spinT > 0)) {
      if (c.driftLv > 0 && c.spinT <= 0) {
        const lv = c.driftLv - 1;
        c.boostT = Math.max(c.boostT, DRIFT_BOOST[lv] * st.boostLen);
        this.emit('driftBoost', { c, lv });
        this.burst(c.x, c.y, DRIFT_COL[lv], 14, 160);
      }
      c.drifting = false; c.driftT = 0; c.driftLv = 0;
    }
    c.prevDrift = ctrl.drift;
    let steerAmt = steer;
    if (c.drifting) {
      steerAmt = clamp(c.driftDir * 0.45 + steer * 0.62, -1.1, 1.1);
      c.driftT += dt * st.driftRate * (0.7 + 0.5 * Math.abs(steerAmt)) * (c.onTrack ? 1 : 0.4);
      const lv = c.driftT > DRIFT_LV[2] ? 3 : c.driftT > DRIFT_LV[1] ? 2 : c.driftT > DRIFT_LV[0] ? 1 : 0;
      if (lv !== c.driftLv) { c.driftLv = lv; if (lv > 0) this.emit('driftLv', { c, lv }); }
    }
    if (c.hop > 0) c.hop -= dt;

    // steering
    const turnF = clamp(sp / 110, 0, 1) * (1 - 0.32 * clamp(sp / st.maxV, 0, 1.2));
    let rate = st.turn * turnF * (c.drifting ? 1.32 : 1) * (air ? 0.25 : 1);
    if (c.spinT > 0) {
      c.spinT -= dt;
      c.a += c.spinDir * 13 * dt * clamp(c.spinT + 0.3, 0.3, 1);
    } else c.a += steerAmt * rate * dt * (vF < -5 ? -1 : 1);

    fx = Math.cos(c.a); fy = Math.sin(c.a);
    const rx = -fy, ry = fx;
    vF = c.vx * fx + c.vy * fy;
    let vR = c.vx * rx + c.vy * ry;

    // longitudinal
    let maxV = st.maxV * maxMul;
    if (c.boostT > 0) { c.boostT -= dt; maxV = st.maxV * st.boostMul * Math.max(maxMul, 0.85); }
    if (!air) {
      if (throttle > 0 && vF < maxV) vF += st.accel * throttle * (1 - 0.82 * clamp(vF / maxV, 0, 1)) * dt;
      if (c.boostT > 0) vF += 1100 * dt;
      if (brake > 0) {
        if (vF > 15) vF -= 950 * dt * brake;
        else vF = Math.max(-170, vF - 380 * dt * brake);
      }
      if (throttle <= 0 && brake <= 0) vF -= vF * 0.9 * dt;
      if (vF > maxV) vF -= (vF - maxV) * 2.6 * dt;
      if (c.spinT > 0) vF *= Math.exp(-2.4 * dt);
      const grip = c.drifting ? st.driftGrip * (c.onTrack ? 1 : 1.6) : st.grip * gripMul;
      vR *= Math.exp(-grip * dt);
      if (c.drifting) vF -= Math.abs(vR) * 0.25 * dt; // drifting scrubs a little speed
    }
    c.slip = Math.abs(vR);
    c.vx = fx * vF + rx * vR;
    c.vy = fy * vF + ry * vR;
    c.x += c.vx * dt;
    c.y += c.vy * dt;

    // airborne
    if (c.airMax > 0) {
      c.airT += dt;
      const u = c.airT / c.airMax;
      c.z = Math.sin(Math.PI * clamp(u, 0, 1)) * 26 * c.airMax;
      if (u >= 1) { c.airMax = 0; c.z = 0; this.emit('land', c); this.ring(c.x, c.y, this.theme.dust); }
    } else c.z = c.hop > 0 ? Math.sin((0.14 - c.hop) / 0.14 * Math.PI) * 4 : 0;

    // ramps
    for (const rp of T.features.ramps) {
      let dd = c.prog - rp.d;
      if (dd > T.L / 2) dd -= T.L; if (dd < -T.L / 2) dd += T.L;
      if (Math.abs(dd) < rp.len / 2 + 4 && Math.abs(lat) < HALF + 4 && vF > 160 && c.airMax === 0 && !c.rampLock) {
        c.airMax = clamp(vF / 560, 0.45, 1.05) * 0.78; c.airT = 0; c.rampLock = true;
        if (c.drifting) { c.drifting = false; c.driftT = 0; c.driftLv = 0; }
        this.emit('jump', c);
      }
      if (Math.abs(dd) > rp.len) c.rampLock = false;
    }
    // boost pads
    if (!air) for (const b of T.features.boosts) {
      const dx = c.x - b.x, dy = c.y - b.y;
      const al = dx * Math.cos(b.ang) + dy * Math.sin(b.ang), sd = -dx * Math.sin(b.ang) + dy * Math.cos(b.ang);
      if (Math.abs(al) < 32 && Math.abs(sd) < 22 + st.r * 0.6) {
        if (c.boostT < 0.75) this.emit('pad', c);
        c.boostT = Math.max(c.boostT, 0.85 * st.boostLen);
      }
    }
    // shield
    if (c.shieldT > 0) c.shieldT -= dt;

    // item roulette & use
    if (c.roll > 0) { c.roll -= dt; if (c.roll <= 0) { c.item = c.rollItem; c.itemN = c.item === 'turbo3' ? 3 : 1; this.emit('itemGot', c); } }
    if (ctrl.item && !c.prevItem && c.item && c.spinT <= 0 && this.state === 'race') this.useItem(c);
    c.prevItem = ctrl.item;

    // walls & props
    this.collideWorld(c);

    // progress & laps
    const N = T.N;
    if (prevIdx >= 0) {
      if (prevIdx > N * 0.75 && c.idx < N * 0.25) {
        if (c.half) { c.lap++; c.half = false; this.onLap(c); }
      } else if (prevIdx < N * 0.25 && c.idx > N * 0.75) {
        if (!c.half) { c.lap--; c.half = true; }
      }
      if (c.idx > N * 0.42 && c.idx < N * 0.58) c.half = true;
    }
    c.total = c.lap * T.L + c.prog;

    // wrong way / stuck
    const tdot = c.vx * s.tx + c.vy * s.ty;
    c.wrongT = tdot < -60 && c.spinT <= 0 ? c.wrongT + dt : 0;
    c.offT = !c.onTrack ? c.offT + dt : 0;
    if (Math.hypot(c.vx, c.vy) < 45 && this.state === 'race' && c.spinT <= 0) c.stuckT += dt; else c.stuckT = Math.max(0, c.stuckT - dt * 2);
    if (!c.isPlayer || c.finished || this.autopilot) {
      if (c.stuckT > 1.0 && c.ai.rev <= 0 && c.stuckT < 1.1) c.ai.rev = 0.7;
      if (c.stuckT > 3 || c.wrongT > 2.5) this.resetCar(c);
    } else if (c.stuckT > 4 && (c.ctrl.throttle > 0 || c.ctrl.brake > 0)) this.resetCar(c);

    // particles: smoke / sparks / boost flames / skids
    this.carFx(c, dt);
  }

  resetCar(c) {
    const T = this.T;
    const s = sampleAt(T, c.prog - 40);
    c.x = s.x; c.y = s.y; c.a = s.ang; c.vx = c.vy = 0; c.spinT = 0; c.stuckT = 0; c.wrongT = 0;
    c.drifting = false; c.idx = nearestIdx(T, c.x, c.y, -1, 0); c.airMax = 0; c.z = 0;
    this.burst(c.x, c.y, '#ffffff', 16, 120);
    this.emit('reset', c);
  }

  collideWorld(c) {
    const T = this.T, r = c.st.r;
    const pad = 44 + r;
    let hit = 0;
    if (c.x < pad) { c.x = pad; if (c.vx < 0) { hit = -c.vx; c.vx *= -0.4; } }
    if (c.y < pad) { c.y = pad; if (c.vy < 0) { hit = -c.vy; c.vy *= -0.4; } }
    if (c.x > T.W - pad) { c.x = T.W - pad; if (c.vx > 0) { hit = c.vx; c.vx *= -0.4; } }
    if (c.y > T.H - pad) { c.y = T.H - pad; if (c.vy > 0) { hit = c.vy; c.vy *= -0.4; } }
    if (c.z < 8) for (const o of T.solids) {
      const dx = c.x - o.x, dy = c.y - o.y, rr = o.r + r;
      const d2 = dx * dx + dy * dy;
      if (d2 < rr * rr && d2 > 0.01) {
        const d = Math.sqrt(d2), nx = dx / d, ny = dy / d;
        c.x = o.x + nx * rr; c.y = o.y + ny * rr;
        const vn = c.vx * nx + c.vy * ny;
        if (vn < 0) { c.vx -= 1.4 * vn * nx; c.vy -= 1.4 * vn * ny; c.vx *= 0.8; c.vy *= 0.8; hit = Math.max(hit, -vn); }
      }
    }
    if (hit > 110) {
      this.emit('bump', { c, v: hit });
      if (c.drifting) { c.drifting = false; c.driftT = 0; c.driftLv = 0; }
      this.burst(c.x, c.y, '#ffffff', 6, 90);
    }
  }

  collideCars() {
    const cs = this.cars;
    for (let i = 0; i < cs.length; i++) for (let j = i + 1; j < cs.length; j++) {
      const a = cs[i], b = cs[j];
      if (Math.abs(a.z - b.z) > 10) continue;
      const dx = b.x - a.x, dy = b.y - a.y, rr = a.st.r + b.st.r;
      const d2 = dx * dx + dy * dy;
      if (d2 >= rr * rr || d2 < 0.01) continue;
      const d = Math.sqrt(d2), nx = dx / d, ny = dy / d;
      const ma = a.st.weight, mb = b.st.weight, sum = ma + mb;
      const over = rr - d;
      a.x -= nx * over * (mb / sum); a.y -= ny * over * (mb / sum);
      b.x += nx * over * (ma / sum); b.y += ny * over * (ma / sum);
      const rv = (b.vx - a.vx) * nx + (b.vy - a.vy) * ny;
      if (rv < 0) {
        const jimp = -(1.5) * rv / (1 / ma + 1 / mb);
        a.vx -= jimp * nx / ma; a.vy -= jimp * ny / ma;
        b.vx += jimp * nx / mb; b.vy += jimp * ny / mb;
        if (-rv > 120) this.emit('carHit', { a, b, v: -rv });
      }
    }
  }

  onLap(c) {
    if (c.lap >= 2) {
      const lt = this.t - c.lapStart;
      c.lapTimes.push(lt);
      if (!c.bestLap || lt < c.bestLap) c.bestLap = lt;
    }
    c.lapStart = this.t;
    if (c.lap > this.laps && !c.finished) {
      c.finished = true; c.finishTime = this.t;
      this.finishOrder.push(c);
      this.emit('finish', c);
    } else if (c.lap >= 2) this.emit('lap', c);
  }

  updatePlaces() {
    const sorted = this.cars.slice().sort((a, b) => {
      if (a.finished && b.finished) return a.finishTime - b.finishTime;
      if (a.finished) return -1; if (b.finished) return 1;
      return b.total - a.total;
    });
    sorted.forEach((c, i) => { c.place = i + 1; });
    this.order = sorted;
  }

  // ---------------- items ----------------
  rollItemFor(c) {
    const n = this.cars.length;
    const grp = n <= 1 ? 1 : c.place <= 1 ? 0 : c.place >= n - 1 ? 2 : 1;
    const odds = this.mode === 'trial' ? { turbo: 1 } : ITEM_ODDS[grp];
    let tot = 0; for (const k in odds) tot += odds[k];
    let r = rnd() * tot;
    for (const k in odds) { r -= odds[k]; if (r <= 0) return k; }
    return 'turbo';
  }
  useItem(c) {
    const it = c.item;
    const fx = Math.cos(c.a), fy = Math.sin(c.a);
    if (it === 'turbo' || it === 'turbo3') {
      c.boostT = Math.max(c.boostT, 1.25 * c.st.boostLen);
      this.emit('turbo', c);
    } else if (it === 'ball') {
      const sp = Math.max(0, c.vx * fx + c.vy * fy);
      this.balls.push({ x: c.x + fx * 24, y: c.y + fy * 24, vx: fx * (sp + 420), vy: fy * (sp + 420), owner: c, t: 0, life: 3.6, z: 0, bz: 0, col: rnd.pick(['#ff4d3d', '#3db8ff', '#ffcf3a', '#3ddc84']) });
      this.emit('throw', c);
    } else if (it === 'spill') {
      this.spills.push({ x: c.x - fx * 30, y: c.y - fy * 30, r: 24, t: 0, life: 16, owner: c, grow: 0 });
      this.emit('spill', c);
    } else if (it === 'shield') {
      c.shieldT = c.def.perk === 'shield' ? 14 : 7;
      this.emit('shield', c);
    }
    c.itemN--;
    if (c.itemN <= 0) c.item = null;
  }
  hitCar(c, by) {
    if (c.shieldT > 0) { c.shieldT = 0; this.emit('shieldPop', c); this.burst(c.x, c.y, '#bfe9ff', 18, 160); return false; }
    if (c.spinT > 0 || c.z > 8) return false;
    c.spinT = 1.05; c.spinDir = rnd() < 0.5 ? -1 : 1;
    c.drifting = false; c.driftT = 0; c.driftLv = 0; c.boostT = 0;
    this.emit('spin', { c, by });
    this.stars(c.x, c.y);
    return true;
  }
  updateBalls(dt) {
    const T = this.T;
    for (let i = this.balls.length - 1; i >= 0; i--) {
      const b = this.balls[i];
      b.t += dt;
      // light homing toward the nearest car ahead
      let best = null, bd = 1e9;
      for (const o of this.cars) {
        if (o === b.owner && b.t < 0.6) continue;
        const dx = o.x - b.x, dy = o.y - b.y, d = Math.hypot(dx, dy);
        const sp = Math.hypot(b.vx, b.vy) || 1;
        const dot = (dx * b.vx + dy * b.vy) / (d * sp);
        if (d < 380 && dot > 0.55 && d < bd) { bd = d; best = o; }
      }
      if (best) {
        const sp = Math.hypot(b.vx, b.vy);
        const want = Math.atan2(best.y - b.y, best.x - b.x), cur = Math.atan2(b.vy, b.vx);
        const na = cur + clamp(angDiff(cur, want), -3.2 * dt, 3.2 * dt);
        b.vx = Math.cos(na) * sp; b.vy = Math.sin(na) * sp;
      }
      b.x += b.vx * dt; b.y += b.vy * dt;
      b.bz += dt * 9; b.z = Math.abs(Math.sin(b.bz)) * 14;
      // bounce on props / walls
      for (const o of T.solids) {
        const dx = b.x - o.x, dy = b.y - o.y, rr = o.r + 9, d2 = dx * dx + dy * dy;
        if (d2 < rr * rr) {
          const d = Math.sqrt(d2) || 1, nx = dx / d, ny = dy / d, vn = b.vx * nx + b.vy * ny;
          b.x = o.x + nx * rr; b.y = o.y + ny * rr;
          if (vn < 0) { b.vx -= 2 * vn * nx; b.vy -= 2 * vn * ny; this.emit('boing', b); }
        }
      }
      if (b.x < 50 || b.x > T.W - 50) { b.vx *= -1; b.x = clamp(b.x, 50, T.W - 50); this.emit('boing', b); }
      if (b.y < 50 || b.y > T.H - 50) { b.vy *= -1; b.y = clamp(b.y, 50, T.H - 50); this.emit('boing', b); }
      let gone = b.t > b.life;
      for (const o of this.cars) {
        if (o === b.owner && b.t < 0.5) continue;
        if (dist2(o.x, o.y, b.x, b.y) < (o.st.r + 10) ** 2) { this.hitCar(o, b.owner); gone = true; break; }
      }
      if (gone) { this.burst(b.x, b.y, b.col, 12, 140); this.balls.splice(i, 1); }
    }
  }
  updateObjects(dt) {
    for (const b of this.boxes) {
      if (b.t > 0) { b.t -= dt; continue; }
      for (const c of this.cars) {
        if (c.z > 10) continue;
        if (dist2(c.x, c.y, b.x, b.y) < (c.st.r + 16) ** 2) {
          b.t = 2.6;
          this.burst(b.x, b.y, null, 14, 170);
          if (!c.item && c.roll <= 0 && this.state === 'race') { c.roll = c.isPlayer ? 1.1 : 0.6; c.rollItem = this.rollItemFor(c); this.emit('box', c); }
          break;
        }
      }
    }
    for (const k of this.coins) {
      if (k.t > 0) { k.t -= dt; continue; }
      for (const c of this.cars) {
        if (c.z > 12) continue;
        if (dist2(c.x, c.y, k.x, k.y) < (c.st.r + 10) ** 2) {
          k.t = 9;
          if (c.isPlayer && this.mode === 'race') { this.coinsGot++; this.emit('coin', c); this.sparkle(k.x, k.y); }
          break;
        }
      }
    }
    for (let i = this.spills.length - 1; i >= 0; i--) {
      const s = this.spills[i];
      s.t += dt; s.grow = Math.min(1, s.grow + dt * 4);
      let gone = s.t > s.life;
      for (const c of this.cars) {
        if (c === s.owner && s.t < 0.8) continue;
        if (c.z > 6) continue;
        if (dist2(c.x, c.y, s.x, s.y) < (s.r + c.st.r * 0.6) ** 2) { if (this.hitCar(c, s.owner) || c.shieldT <= 0) gone = true; this.emit('splash', c); break; }
      }
      if (gone) this.spills.splice(i, 1);
    }
  }

  // ---------------- particles ----------------
  addPart(p) { if (this.parts.length < 900) this.parts.push(p); }
  burst(x, y, col, n, sp) {
    const cols = ['#ff4d3d', '#ffcf3a', '#3db8ff', '#3ddc84', '#ff7ac8', '#ffffff'];
    for (let i = 0; i < n; i++) {
      const a = rnd() * TAU, v = rnd.range(0.3, 1) * sp;
      this.addPart({ k: 'sq', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rnd.range(0.35, 0.7), t: 0, s: rnd.range(3, 6), col: col || rnd.pick(cols), rot: rnd() * 6, vr: rnd.range(-12, 12) });
    }
  }
  sparkle(x, y) { for (let i = 0; i < 6; i++) { const a = i / 6 * TAU; this.addPart({ k: 'star', x, y, vx: Math.cos(a) * 90, vy: Math.sin(a) * 90, life: 0.45, t: 0, s: 5, col: '#ffe14d' }); } }
  ring(x, y, col) { this.addPart({ k: 'ring', x, y, vx: 0, vy: 0, life: 0.45, t: 0, s: 10, col }); }
  stars(x, y) { this.addPart({ k: 'dizzy', x, y, vx: 0, vy: 0, life: 1.1, t: 0, s: 1, col: '#ffe14d' }); }
  confetti(x, y, n) {
    const cols = ['#ff4d3d', '#ffcf3a', '#3db8ff', '#3ddc84', '#ff7ac8', '#a96bff'];
    for (let i = 0; i < n; i++) { const a = rnd() * TAU, v = rnd.range(80, 420); this.addPart({ k: 'conf', x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rnd.range(1.2, 2.2), t: 0, s: rnd.range(4, 8), col: rnd.pick(cols), rot: rnd() * 6, vr: rnd.range(-10, 10) }); }
  }
  carFx(c, dt) {
    const fx = Math.cos(c.a), fy = Math.sin(c.a), rx = -fy, ry = fx;
    const back = c.st.r * 0.95, side = c.st.r * 0.62;
    const wl = { x: c.x - fx * back + rx * side, y: c.y - fy * back + ry * side };
    const wr = { x: c.x - fx * back - rx * side, y: c.y - fy * back - ry * side };
    const sp = Math.hypot(c.vx, c.vy);
    const sliding = c.z < 1 && (c.drifting || c.slip > 95) && sp > 80;
    // skid marks painted into the track background
    if (sliding && c.onTrack) {
      if (c.lastSkid) {
        const g = this.bgCtx;
        g.strokeStyle = c.inHazard === 1 ? 'rgba(255,255,255,.12)' : 'rgba(30,20,20,.16)';
        g.lineWidth = 4; g.lineCap = 'round';
        g.beginPath();
        g.moveTo(c.lastSkid[0].x, c.lastSkid[0].y); g.lineTo(wl.x, wl.y);
        g.moveTo(c.lastSkid[1].x, c.lastSkid[1].y); g.lineTo(wr.x, wr.y);
        g.stroke();
      }
      c.lastSkid = [wl, wr];
    } else c.lastSkid = null;
    if (!this.visible(c.x, c.y, 300)) return;
    if (sliding && rnd() < dt * 26) {
      const w = rnd() < 0.5 ? wl : wr;
      this.addPart({ k: 'smoke', x: w.x, y: w.y, vx: -c.vx * 0.1 + rnd.range(-20, 20), vy: -c.vy * 0.1 + rnd.range(-20, 20), life: rnd.range(0.4, 0.8), t: 0, s: rnd.range(5, 9), col: c.onTrack ? '#f2f2f2' : this.theme.dust });
    }
    if (!c.onTrack && sp > 120 && c.z < 1 && rnd() < dt * 22) {
      this.addPart({ k: 'smoke', x: c.x - fx * back, y: c.y - fy * back, vx: rnd.range(-30, 30), vy: rnd.range(-30, 30), life: 0.5, t: 0, s: rnd.range(4, 8), col: this.theme.dust });
    }
    if (c.drifting && c.driftLv > 0 && rnd() < dt * 50) {
      const w = rnd() < 0.5 ? wl : wr;
      const a = Math.atan2(-c.vy, -c.vx) + rnd.range(-0.9, 0.9), v = rnd.range(90, 220);
      this.addPart({ k: 'spark', x: w.x, y: w.y, vx: Math.cos(a) * v, vy: Math.sin(a) * v, life: rnd.range(0.15, 0.3), t: 0, s: 2, col: DRIFT_COL[c.driftLv - 1] });
    }
    if (c.boostT > 0 && rnd() < dt * 60) {
      const ex = c.x - fx * (back + 6), ey = c.y - fy * (back + 6);
      this.addPart({ k: 'flame', x: ex + rnd.range(-3, 3), y: ey + rnd.range(-3, 3), vx: -fx * 160 + rnd.range(-30, 30), vy: -fy * 160 + rnd.range(-30, 30), life: rnd.range(0.15, 0.3), t: 0, s: rnd.range(5, 8), col: rnd() < 0.5 ? '#ffcf3a' : '#ff6a1f' });
    }
  }
  visible(x, y, m) {
    const cam = this.cam, vw = (this.viewW || 1200) / 2 + m, vh = (this.viewH || 800) / 2 + m;
    return Math.abs(x - cam.x) < vw && Math.abs(y - cam.y) < vh;
  }
  updateParts(dt) {
    const ps = this.parts;
    for (let i = ps.length - 1; i >= 0; i--) {
      const p = ps[i];
      p.t += dt;
      if (p.t >= p.life) { ps[i] = ps[ps.length - 1]; ps.pop(); continue; }
      p.x += p.vx * dt; p.y += p.vy * dt;
      const drag = p.k === 'conf' ? 2.2 : p.k === 'smoke' ? 2.5 : 3.5;
      p.vx *= Math.exp(-drag * dt); p.vy *= Math.exp(-drag * dt);
      if (p.rot != null) p.rot += p.vr * dt;
    }
  }
}
