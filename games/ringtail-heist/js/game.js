'use strict';
// ---------- the heist itself: raccoon, guards, dogs, cameras, gadgets, light and the camera ----------
const GUARD_CFG = {
  guard: { patrol: 58, invest: 84, chase: 136, range: 5.6 * TILE, fov: 0.62, lose: 2.6, catchR: 21 },
  dog: { patrol: 72, invest: 112, chase: 170, range: 4.3 * TILE, fov: 0.95, lose: 1.7, catchR: 21, smell: 1.7 * TILE },
};
const PLAYER = { walk: 104, run: 168, r: 10 };
const GADGETS = ['pebble', 'banana', 'smoke', 'emp'];

class Game {
  constructor(canvas) {
    this.cv = canvas;
    this.ctx = canvas.getContext('2d');
    this.dark = document.createElement('canvas');
    this.dctx = this.dark.getContext('2d');
    this.time = 0;
    this.input = { x: 0, y: 0, run: false };
    this.cam = { x: 0, y: 0, s: 1, mapMix: 0 };
    this.handlers = {};
    this.world = null;
    this.paused = false;
    this.mapView = false;
    this.shake = 0;
    this.shakeOn = true;
    this.resize();
  }
  on(ev, fn) { (this.handlers[ev] = this.handlers[ev] || []).push(fn); }
  emit(ev, d) { for (const fn of this.handlers[ev] || []) fn(d); }

  resize() {
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const W = Math.max(1, window.innerWidth), H = Math.max(1, window.innerHeight);
    this.dpr = dpr; this.W = W; this.H = H;
    this.cv.width = Math.round(W * dpr); this.cv.height = Math.round(H * dpr);
    this.dark.width = Math.ceil(this.cv.width / 2); this.dark.height = Math.ceil(this.cv.height / 2);
    this.baseScale = clamp(Math.sqrt((W * H) / (19 * 12 * TILE * TILE)), 0.8, 3);
  }

  // ======================= loading =======================
  load(def, opts) {
    opts = opts || {};
    this.def = def;
    this.world = new World(def);
    this.world.buildLight();
    this.bg = Art.buildBackground(this.world);
    this.th = THEMES[def.theme] || THEMES.house;
    this.demo = !!opts.demo;
    this.hat = opts.hat || 'none';
    this.paws = opts.paws || 0;
    this.cloak = opts.cloak || 0;
    const s = this.world.start;
    this.p = { x: s.x, y: s.y, r: PLAYER.r, ang: 0, moving: false, running: false, hidden: false, keys: 0, carry: false, invis: 0, noiseT: 0, stepT: 0, ventLock: -1, tipT: 0, safe: null };
    if (this.demo) { this.p.x = -9999; this.p.y = -9999; }
    this.guards = [];
    const keys = Object.keys(this.world.routes).sort();
    keys.forEach((k, n) => this.guards.push(this.makeGuard(k, this.world.routes[k], n)));
    this.loot = 0; this.lootGot = 0;
    this.lootCount = this.world.loot.length + this.world.safes.length;
    this.lootTotal = this.world.loot.reduce((a, l) => a + l.value, 0) + this.world.safes.reduce((a, s2) => a + s2.value, 0);
    this.spotted = false; this.alarm = 0; this.clock = 0;
    this.noises = []; this.smokes = []; this.bananas = []; this.pebbles = []; this.emps = []; this.parts = []; this.floats = [];
    this.gadgets = Object.assign({ pebble: 0, banana: 0, smoke: 0, emp: 0 }, opts.gadgets || {});
    this.sel = GADGETS.find((g) => this.gadgets[g] > 0) || null;
    this.tipsShown = {};
    this.revived = false;
    this.hintCool = 0;
    this.mapView = false; this.cam.mapMix = 0;
    const tg = this.world.target || s;
    if (this.demo) {
      this.state = 'demo';
      this.cam.x = this.world.w * TILE / 2; this.cam.y = this.world.h * TILE / 2;
    } else {
      this.state = 'intro'; this.introT = 0;
      this.cam.x = tg.x; this.cam.y = tg.y;
    }
    this.emit('gadgets'); this.emit('loot');
  }
  makeGuard(key, pts, n) {
    const type = 'hi'.includes(key) ? 'dog' : 'guard';
    // order waypoints as a nearest-neighbour tour from the first one
    const left = pts.slice(); const order = [left.shift()];
    while (left.length) {
      const last = order[order.length - 1];
      let bi = 0, bd = Infinity;
      left.forEach((q, i) => { const d = Math.abs(q.tx - last.tx) + Math.abs(q.ty - last.ty); if (d < bd) { bd = d; bi = i; } });
      order.push(left.splice(bi, 1)[0]);
    }
    const ov = (this.def.guards || {})[key] || {};
    const looks = ov.look ? ov.look.map((d) => d * Math.PI / 180) : this.openDirs(order[0].tx, order[0].ty);
    let dir = looks[0];
    if (order.length > 1) dir = Math.atan2(order[1].y - order[0].y, order[1].x - order[0].x);
    return {
      key, type, x: order[0].x, y: order[0].y, home: { x: order[0].x, y: order[0].y, dir }, dir, pts: order, wp: order.length > 1 ? 1 : 0,
      looks, lookI: 0, lookBase: dir, state: 'patrol', alert: 0, wait: 0.6 + n * 0.4, path: null, pathGoal: -1, repath: 0,
      target: null, fast: false, searchT: 0, susT: 0, lost: 0, lastSeen: null, stun: 0, blind: 0, react: 0, moving: false, seed: n * 1.7, barkT: 0,
      speedMul: ov.speed || 1,
    };
  }
  openDirs(tx, ty) {
    const out = [];
    for (const [dx, dy, a] of [[1, 0, 0], [0, 1, Math.PI / 2], [-1, 0, Math.PI], [0, -1, -Math.PI / 2]]) {
      if (!this.world.solid(tx + dx, ty + dy, true) && !this.world.solid(tx + dx * 2, ty + dy * 2, true)) out.push(a);
    }
    return out.length ? out : [0];
  }
  resetGuards() {
    for (const g of this.guards) {
      g.x = g.home.x; g.y = g.home.y; g.dir = g.home.dir; g.state = 'patrol'; g.alert = 0; g.path = null; g.wp = g.pts.length > 1 ? 1 : 0;
      g.wait = 1; g.stun = 0; g.blind = 0; g.lost = 0; g.target = null; g.react = 0;
    }
    this.alarm = 0;
  }
  revive() {
    this.resetGuards();
    this.p.invis = 3;
    this.revived = true;
    this.state = 'play';
  }

  // ======================= helpers =======================
  tileOf(x, y) { return [Math.floor(x / TILE), Math.floor(y / TILE)]; }
  inSmoke(x, y) { return this.smokes.some((s) => s.t > 0.4 && dist(x, y, s.x, s.y) < s.r * 0.85); }
  clearLine(x0, y0, x1, y1) {
    if (!this.world.los(x0, y0, x1, y1)) return false;
    for (const s of this.smokes) if (s.t > 0.4 && segHitsCircle(x0, y0, x1, y1, s.x, s.y, s.r * 0.8)) return false;
    return true;
  }
  laserOn(i) {
    if (!this.world.lasersOn) return false;
    const x = (i % this.world.w) * TILE + 16, y = ((i / this.world.w) | 0) * TILE + 16;
    return !this.emps.some((e) => e.t > 0 && dist(x, y, e.x, e.y) < e.r);
  }
  float(x, y, text, color) { this.floats.push({ x, y, text, color: color || '#fff', life: 1.2 }); }
  burst(x, y, color, n, spd) {
    for (let i = 0; i < n; i++) {
      const a = Math.random() * TAU, v = (spd || 80) * (0.4 + Math.random());
      this.parts.push({ x, y, vx: Math.cos(a) * v, vy: Math.sin(a) * v - 30, life: 0.5 + Math.random() * 0.5, max: 1, color, size: 2 + Math.random() * 2.5, grav: 120 });
    }
  }
  tip(key) {
    if (this.tipsShown[key] || this.demo) return;
    this.tipsShown[key] = true;
    this.emit('tip', key);
  }
  hint(text) { if (this.hintCool > 0) return; this.hintCool = 2.5; this.emit('hint', text); }

  // ======================= noise and alarms =======================
  noise(x, y, r, kind) {
    this.noises.push({ x, y, r, t: 0, kind });
    for (const g of this.guards) {
      if (g.state === 'chase' || g.stun > 0) continue;
      const d = dist(x, y, g.x, g.y);
      const eff = this.world.los(x, y, g.x, g.y) ? r : r * 0.55;
      if (d < eff) {
        this.investigate(g, x, y, false);
        if (kind !== 'step') g.alert = Math.max(g.alert, 0.25);
      }
    }
  }
  investigate(g, x, y, fast) {
    const [tx, ty] = this.tileOf(x, y);
    let gx = tx, gy = ty;
    if (this.world.solid(tx, ty, true)) { // aim at a walkable neighbour
      for (const [dx, dy] of [[0, 1], [1, 0], [-1, 0], [0, -1], [1, 1], [-1, 1], [1, -1], [-1, -1]]) if (!this.world.solid(tx + dx, ty + dy, true)) { gx = tx + dx; gy = ty + dy; break; }
    }
    if (g.state !== 'investigate' && g.state !== 'chase') Sound.play('huh');
    g.state = 'investigate'; g.target = { x: gx * TILE + 16, y: gy * TILE + 16 }; g.fast = fast; g.path = null; g.susT = 0;
  }
  triggerAlarm(x, y) {
    if (this.alarm <= 0) { Sound.play('alarm'); this.emit('alarm'); }
    this.alarm = 9;
    this.markSpotted();
    this.addShake(5);
    for (const g of this.guards) {
      if (g.state === 'chase' || g.stun > 0) continue;
      if (dist(g.x, g.y, x, y) < 22 * TILE) this.investigate(g, x, y, true);
    }
  }
  markSpotted() { if (!this.spotted) { this.spotted = true; this.emit('spotted'); } }
  addShake(v) { if (this.shakeOn) this.shake = Math.max(this.shake, v); }

  // ======================= gadgets =======================
  select(k) { if (this.gadgets[k] > 0 || k === this.sel) { this.sel = k; this.emit('gadgets'); Sound.play('ui'); } }
  cycle() {
    const have = GADGETS.filter((g) => this.gadgets[g] > 0);
    if (!have.length) return;
    const i = have.indexOf(this.sel);
    this.sel = have[(i + 1) % have.length]; this.emit('gadgets'); Sound.play('ui');
  }
  useGadget() {
    if (this.state !== 'play') return;
    const k = this.sel, p = this.p;
    if (!k || !(this.gadgets[k] > 0)) { Sound.play('nope'); return; }
    if (k === 'pebble') {
      const max = 5 * TILE;
      const d = Math.max(12, Math.min(max, this.world.ray(p.x, p.y, p.ang, max) - 10));
      this.pebbles.push({ x0: p.x, y0: p.y, x1: p.x + Math.cos(p.ang) * d, y1: p.y + Math.sin(p.ang) * d, t: 0, dur: 0.25 + d / 600 });
      Sound.play('throw');
    } else if (k === 'banana') {
      let bx = p.x - Math.cos(p.ang) * 16, by = p.y - Math.sin(p.ang) * 16;
      const [tx, ty] = this.tileOf(bx, by);
      if (this.world.solid(tx, ty)) { bx = p.x; by = p.y; }
      this.bananas.push({ x: bx, y: by, t: 0 });
      Sound.play('drop');
    } else if (k === 'smoke') {
      this.smokes.push({ x: p.x, y: p.y, r: 66, t: 7, max: 7 });
      Sound.play('smoke');
      for (const g of this.guards) if (g.state === 'chase') g.lost = Math.max(g.lost, 1.2);
    } else if (k === 'emp') {
      const R = 5 * TILE;
      this.emps.push({ x: p.x, y: p.y, r: R, t: 8, ring: 0 });
      Sound.play('emp');
      let lamps = false;
      for (const c of this.world.cameras) if (dist(c.x, c.y, p.x, p.y) < R) { c.off = 8; c.alert = 0; }
      for (const l of this.world.lamps) if (dist(l.x, l.y, p.x, p.y) < R) { if (l.off <= 0) lamps = true; l.off = 8; }
      for (const g of this.guards) if (dist(g.x, g.y, p.x, p.y) < R && g.type === 'guard') { g.blind = 2.5; }
      if (lamps) this.world.buildLight();
    }
    this.gadgets[k]--;
    if (!(this.gadgets[k] > 0)) { const nxt = GADGETS.find((g) => this.gadgets[g] > 0); if (nxt) this.sel = nxt; }
    this.emit('gadgets');
  }

  // ======================= update =======================
  update(dt) {
    if (!this.world) return;
    dt = Math.min(dt, 1 / 20);
    this.time += dt;
    if (this.shake > 0) this.shake = Math.max(0, this.shake - dt * 14);
    // camera zoom for the plan view
    this.cam.mapMix = lerp(this.cam.mapMix, this.mapView ? 1 : 0, 1 - Math.exp(-dt * 7));
    if (this.paused || this.mapView) { this.updateCamera(dt); return; }
    if (this.state === 'intro') {
      this.introT += dt;
      if (this.introT > 2.4) this.startPlay();
    }
    if (this.state === 'play') {
      this.clock += dt;
      this.hintCool -= dt;
      this.updatePlayer(dt);
    }
    if (this.state === 'play' || this.state === 'demo') {
      for (const g of this.guards) this.updateGuard(g, dt);
      this.updateCameras(dt);
    }
    this.updateWorldFx(dt);
    this.updateCamera(dt);
  }
  startPlay() {
    if (this.state !== 'intro') return;
    this.state = 'play';
    this.emit('go');
  }
  skipIntro() { if (this.state === 'intro') this.startPlay(); }

  updatePlayer(dt) {
    const p = this.p, w = this.world;
    let ix = this.input.x, iy = this.input.y;
    const mag = Math.min(1, Math.hypot(ix, iy));
    p.moving = mag > 0.12;
    p.running = p.moving && this.input.run;
    if (p.invis > 0) p.invis -= dt;
    if (p.moving) {
      const a = Math.atan2(iy, ix);
      p.ang = a;
      const sp = (p.running ? PLAYER.run : PLAYER.walk) * (p.running ? 1 : Math.max(0.55, mag));
      this.moveCircle(p, Math.cos(a) * sp * dt, Math.sin(a) * sp * dt);
      p.stepT -= dt * (p.running ? 1.6 : 1);
      if (p.stepT <= 0) { p.stepT = 0.28; Sound.play('step', p.running ? 0.1 : 0.035); }
      if (p.running) {
        p.noiseT -= dt;
        if (p.noiseT <= 0) { p.noiseT = 0.34; this.noise(p.x, p.y, 2.9 * TILE * (1 - this.paws * 0.2), 'step'); }
      }
    } else p.noiseT = 0;
    const [tx, ty] = this.tileOf(p.x, p.y);
    p.hidden = w.tile(tx, ty) === 'B';
    // pickups
    for (const l of w.loot) {
      if (!l.got && dist(p.x, p.y, l.x, l.y) < 20) {
        l.got = true; this.loot += l.value; this.lootGot++;
        if (l.kind === 'gem') { Sound.play('gem'); this.burst(l.x, l.y, '#7ce9ff', 12); } else { Sound.play('coin'); this.burst(l.x, l.y, '#ffd34d', 8); }
        this.float(l.x, l.y - 10, '+' + l.value, l.kind === 'gem' ? '#8ef0ff' : '#ffd34d');
        this.emit('loot');
      }
    }
    for (const k of w.keys) {
      if (!k.got && dist(p.x, p.y, k.x, k.y) < 20) { k.got = true; p.keys++; Sound.play('key'); this.float(k.x, k.y - 10, 'Keycard', '#ffcf3d'); this.burst(k.x, k.y, '#ffcf3d', 8); this.emit('loot'); }
    }
    const tg = w.target;
    if (tg && !tg.got && dist(p.x, p.y, tg.x, tg.y) < 22) {
      tg.got = true; p.carry = true; this.loot += 500;
      Sound.play('target'); this.burst(tg.x, tg.y, '#ffd34d', 26, 140); this.addShake(3);
      this.float(tg.x, tg.y - 14, 'Got it! Now escape', '#c9ffe9');
      this.emit('target'); this.emit('loot');
    }
    // locked doors
    for (const d of w.doors) {
      if (d.open) continue;
      const dx = d.tx * TILE + 16, dy = d.ty * TILE + 16;
      if (dist(p.x, p.y, dx, dy) < 28) {
        if (p.keys > 0) {
          p.keys--; d.open = true; w.t[w.idx(d.tx, d.ty)] = 'd';
          Sound.play('door'); this.float(dx, dy - 12, 'Unlocked', '#c9ffe9'); this.emit('loot');
          w.buildLight();
        } else { this.hint('Locked. Find a keycard.'); this.tip('door'); }
      }
    }
    // safes: stand still beside one to crack it
    p.safe = null;
    for (const s of w.safes) {
      if (s.open) continue;
      if (dist(p.x, p.y, s.x, s.y) < 30) {
        p.safe = s; this.tip('safe');
        if (!p.moving) {
          const before = Math.floor(s.prog * 8);
          s.prog += dt / 1.8;
          if (Math.floor(s.prog * 8) !== before) Sound.play('tick');
          if (s.prog >= 1) {
            s.open = true; this.loot += s.value; this.lootGot++;
            Sound.play('safe'); this.burst(s.x, s.y, '#ffd34d', 18, 120); this.burst(s.x, s.y, '#7ce9ff', 8, 100);
            this.float(s.x, s.y - 16, '+' + s.value, '#ffd34d'); this.emit('loot');
          }
        }
      }
    }
    // laser switch
    for (const s of w.switches) {
      if (s.on && dist(p.x, p.y, s.x, s.y) < 22) {
        for (const s2 of w.switches) s2.on = false;
        w.lasersOn = false; Sound.play('switch'); this.float(s.x, s.y - 14, 'Lasers off', '#3ee6b4'); this.burst(s.x, s.y, '#3ee6b4', 10);
      }
    }
    // vents
    const vi = w.idx(tx, ty);
    const vk = w.ventAt[vi];
    if (vk && p.ventLock !== vi && w.vents[vk].length === 2) {
      const other = w.vents[vk].find((v) => v.tx !== tx || v.ty !== ty);
      Sound.play('vent'); this.burst(p.x, p.y, '#9aa1b3', 10);
      p.x = other.x; p.y = other.y; p.ventLock = w.idx(other.tx, other.ty); p.invis = Math.max(p.invis, 0.5);
      this.burst(p.x, p.y, '#9aa1b3', 10);
      this.cam.x = lerp(this.cam.x, p.x, 0.6); this.cam.y = lerp(this.cam.y, p.y, 0.6);
    } else if (!vk) p.ventLock = -1;
    // lasers
    if (w.lasers.has(vi) && this.laserOn(vi) && p.invis <= 0) {
      if (!this.laserCool || this.laserCool <= 0) {
        Sound.play('zap'); this.triggerAlarm(p.x, p.y); this.laserCool = 2.5;
        this.float(p.x, p.y - 16, 'Tripped!', '#ff4d6d');
      }
    }
    if (this.laserCool > 0) this.laserCool -= dt;
    // exit
    const ex = w.exit;
    if (ex && dist(p.x, p.y, ex.x, ex.y) < 20) {
      if (p.carry) { this.win(); return; }
      this.hint('Grab the target first!');
    }
    // contextual tips
    p.tipT -= dt;
    if (p.tipT <= 0) {
      p.tipT = 0.3;
      const near = (x, y, r) => dist(p.x, p.y, x, y) < r * TILE;
      for (const g of this.guards) if (near(g.x, g.y, 7)) this.tip(g.type === 'dog' ? 'dog' : 'guard');
      for (const c of w.cameras) if (near(c.x, c.y, 7)) this.tip('camera');
      if (w.lasersOn) for (const i of w.lasers) { if (near((i % w.w) * TILE + 16, ((i / w.w) | 0) * TILE + 16, 4)) { this.tip('laser'); break; } }
      for (const k in w.vents) for (const v of w.vents[k]) if (near(v.x, v.y, 3)) this.tip('vent');
      for (const k of w.keys) if (!k.got && near(k.x, k.y, 4)) this.tip('key');
      for (let y = ty - 2; y <= ty + 2; y++) for (let x = tx - 2; x <= tx + 2; x++) {
        if (w.tile(x, y) === 'B') this.tip('bush');
        if (w.tile(x, y) === '=') this.tip('glass');
      }
    }
  }
  moveCircle(o, dx, dy) {
    const steps = Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 6) || 1;
    for (let i = 0; i < steps; i++) {
      o.x += dx / steps; this.resolve(o);
      o.y += dy / steps; this.resolve(o);
    }
  }
  resolve(o) {
    const r = o.r, w = this.world;
    const x0 = Math.floor((o.x - r) / TILE), x1 = Math.floor((o.x + r) / TILE);
    const y0 = Math.floor((o.y - r) / TILE), y1 = Math.floor((o.y + r) / TILE);
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
      if (!w.solid(tx, ty)) continue;
      const nx = clamp(o.x, tx * TILE, tx * TILE + TILE), ny = clamp(o.y, ty * TILE, ty * TILE + TILE);
      const dx = o.x - nx, dy = o.y - ny, d2 = dx * dx + dy * dy;
      if (d2 < r * r) {
        if (d2 > 0.0001) { const d = Math.sqrt(d2); o.x = nx + (dx / d) * r; o.y = ny + (dy / d) * r; }
        else { o.y = ty * TILE - r; }
      }
    }
  }

  // ---------- guards ----------
  canSee(g) {
    const p = this.p;
    if (this.state !== 'play' || p.invis > 0 || g.blind > 0 || g.stun > 0) return 0;
    const cfg = GUARD_CFG[g.type];
    const d = dist(g.x, g.y, p.x, p.y);
    if (p.hidden && !(g.state === 'chase' && d < 46)) return 0;
    if (this.inSmoke(g.x, g.y)) return 0;
    const light = this.world.lightAt(p.x, p.y);
    let range = cfg.range * (0.42 + 0.58 * light) * (1 - this.cloak * 0.08 * (1 - light));
    if (p.running) range *= 1.15;
    if (g.state === 'chase') range *= 1.4;
    else if (g.state === 'suspect' || g.state === 'investigate' || g.state === 'search') range *= 1.12;
    const smelled = g.type === 'dog' && d < cfg.smell;
    if (d > range && !smelled) return 0;
    const fov = g.state === 'chase' ? cfg.fov * 1.7 : cfg.fov;
    if (!smelled && d > 24 && Math.abs(angDiff(g.dir, Math.atan2(p.y - g.y, p.x - g.x))) > fov) return 0;
    if (!this.clearLine(g.x, g.y, p.x, p.y)) return 0;
    return clamp(1.25 - d / Math.max(range, 1), 0.25, 1);
  }
  updateGuard(g, dt) {
    const cfg = GUARD_CFG[g.type];
    const p = this.p;
    g.moving = false;
    if (g.barkT > 0) g.barkT -= dt;
    if (g.stun > 0) {
      g.stun -= dt;
      if (g.stun <= 0) { g.state = 'search'; g.searchT = 2.5; g.alert = 0.2; }
      return;
    }
    if (g.blind > 0) g.blind -= dt;
    const see = this.canSee(g);
    if (see > 0) { g.lastSeen = { x: p.x, y: p.y }; }
    const diff = this.def.diff || 1;
    if (g.state === 'chase') {
      if (see > 0) g.lost = 0; else g.lost += dt;
      if (g.lost > cfg.lose) {
        g.alert = 0.6;
        if (g.lastSeen) this.investigate(g, g.lastSeen.x, g.lastSeen.y, true); else { g.state = 'search'; g.searchT = 3; }
      }
    } else if (see > 0) {
      g.alert += dt * (0.55 + 1.9 * see) * diff;
      if (g.state !== 'suspect') {
        if (g.state === 'patrol' || g.state === 'return') g.resume = true;
        g.state = 'suspect'; g.susT = 0;
        if (g.alert < 0.5) Sound.play('huh');
      }
      g.susT = 0;
      if (g.alert >= 1) this.startChase(g);
    } else {
      if (g.state === 'suspect') {
        g.susT += dt;
        g.alert -= dt * 0.4;
        if (g.alert <= 0) { g.alert = 0; g.state = 'return'; g.path = null; Sound.play('calm'); }
        else if (g.susT > 0.9 && g.alert > 0.3 && g.lastSeen) this.investigate(g, g.lastSeen.x, g.lastSeen.y, false);
      } else g.alert = Math.max(0, g.alert - dt * 0.25);
    }
    // touch: bumping into a guard always ends badly
    const d = dist(g.x, g.y, p.x, p.y);
    if (this.state === 'play' && p.invis <= 0 && d < cfg.catchR + 4 && !(p.hidden && g.state !== 'chase')) {
      if (g.state === 'chase' && g.react <= 0) { this.caught(g); return; }
      if (g.state !== 'chase') { g.react = 0.35; this.startChase(g); }
    }
    if (g.react > 0) g.react -= dt;

    switch (g.state) {
      case 'patrol': {
        if (g.wait > 0) {
          g.wait -= dt;
          if (g.pts.length === 1) {
            // a sentry turns between its open directions
            this.turnTo(g, g.looks[g.lookI % g.looks.length], dt, 3);
            if (g.wait <= 0) { g.lookI++; g.wait = 2.2; }
          } else {
            this.turnTo(g, g.lookBase + Math.sin((2.4 - g.wait) * 2.4) * 0.7, dt, 4);
          }
          break;
        }
        if (g.pts.length === 1) { g.wait = 2.2; break; }
        const wp = g.pts[g.wp];
        if (this.walkTo(g, wp.x, wp.y, cfg.patrol * g.speedMul, dt)) {
          g.lookBase = g.dir; g.wait = 1.1;
          g.wp = (g.wp + 1) % g.pts.length;
        }
        break;
      }
      case 'suspect': {
        if (g.lastSeen) this.turnTo(g, Math.atan2(g.lastSeen.y - g.y, g.lastSeen.x - g.x), dt, 5);
        break;
      }
      case 'investigate': {
        const sp = g.fast ? cfg.chase * 0.85 : cfg.invest;
        if (this.walkTo(g, g.target.x, g.target.y, sp * g.speedMul, dt)) { g.state = 'search'; g.searchT = 3.2; g.lookBase = g.dir; }
        break;
      }
      case 'search': {
        g.searchT -= dt;
        this.turnTo(g, g.lookBase + Math.sin(g.searchT * 2.2) * 1.6, dt, 4);
        if (g.searchT <= 0) { g.state = 'return'; g.path = null; g.alert = 0; }
        break;
      }
      case 'return': {
        const wp = g.pts[g.pts.length > 1 ? g.wp : 0];
        if (this.walkTo(g, wp.x, wp.y, cfg.patrol * g.speedMul, dt)) {
          g.state = 'patrol'; g.wait = 0.8; g.lookBase = g.dir;
          if (g.pts.length > 1) g.wp = (g.wp + 1) % g.pts.length;
          else g.lookI = 0;
        }
        break;
      }
      case 'chase': {
        const tgt = see > 0 ? p : (g.lastSeen || p);
        if (d < 40 && see > 0) {
          g.moving = true;
          const a = Math.atan2(p.y - g.y, p.x - g.x);
          this.turnTo(g, a, dt, 12);
          const step = cfg.chase * dt;
          const o = { x: g.x, y: g.y, r: 9 };
          this.moveCircleGuard(o, Math.cos(a) * step, Math.sin(a) * step);
          g.x = o.x; g.y = o.y;
        } else this.walkTo(g, tgt.x, tgt.y, cfg.chase * g.speedMul, dt, 0.25);
        if (g.type === 'dog' && g.barkT <= 0) { g.barkT = 1.1; Sound.play('bark'); this.noise(g.x, g.y, 6 * TILE, 'bark'); }
        break;
      }
      default: break;
    }
    // bananas
    for (const b of this.bananas) {
      if (b.gone || b.t < 0.4) continue;
      if (dist(g.x, g.y, b.x, b.y) < 15) {
        b.gone = true; g.stun = 4.5; g.state = 'stun'; g.alert = 0; g.path = null;
        Sound.play('slip'); this.float(g.x, g.y - 20, 'Whoops!', '#ffd93b'); this.burst(g.x, g.y, '#ffd93b', 8);
      }
    }
  }
  moveCircleGuard(o, dx, dy) {
    o.x += dx; this.resolveGuard(o); o.y += dy; this.resolveGuard(o);
  }
  resolveGuard(o) {
    const r = o.r, w = this.world;
    const x0 = Math.floor((o.x - r) / TILE), x1 = Math.floor((o.x + r) / TILE);
    const y0 = Math.floor((o.y - r) / TILE), y1 = Math.floor((o.y + r) / TILE);
    for (let ty = y0; ty <= y1; ty++) for (let tx = x0; tx <= x1; tx++) {
      if (!w.solid(tx, ty, true)) continue;
      const nx = clamp(o.x, tx * TILE, tx * TILE + TILE), ny = clamp(o.y, ty * TILE, ty * TILE + TILE);
      const dx = o.x - nx, dy = o.y - ny, d2 = dx * dx + dy * dy;
      if (d2 < r * r && d2 > 0.0001) { const d = Math.sqrt(d2); o.x = nx + (dx / d) * r; o.y = ny + (dy / d) * r; }
    }
  }
  startChase(g) {
    if (g.state !== 'chase') {
      Sound.play(g.type === 'dog' ? 'bark' : 'spotted');
      this.addShake(3);
    }
    g.state = 'chase'; g.alert = 1; g.lost = 0; g.path = null;
    this.markSpotted();
    // a shout brings nearby guards running
    for (const o of this.guards) {
      if (o === g || o.state === 'chase' || o.stun > 0) continue;
      if (dist(o.x, o.y, g.x, g.y) < 7 * TILE) this.investigate(o, this.p.x, this.p.y, true);
    }
  }
  turnTo(g, a, dt, rate) {
    const d = angDiff(g.dir, a);
    const m = rate * dt;
    g.dir += Math.abs(d) < m ? d : Math.sign(d) * m;
  }
  // follows an A* path toward (x,y); true once there
  walkTo(g, x, y, speed, dt, repathEvery) {
    const w = this.world;
    const [gx, gy] = this.tileOf(x, y);
    const goal = w.idx(gx, gy);
    g.repath -= dt;
    if (!g.path || g.pathGoal !== goal || (repathEvery && g.repath <= 0)) {
      const [sx, sy] = this.tileOf(g.x, g.y);
      g.path = w.findPath(sx, sy, gx, gy, true) || [];
      g.pathGoal = goal; g.repath = repathEvery || 99;
      g.path.push({ x, y });
    }
    let step = speed * dt;
    while (step > 0 && g.path.length) {
      const n = g.path[0];
      const dx = n.x - g.x, dy = n.y - g.y, d = Math.hypot(dx, dy);
      if (d < 0.5) { g.path.shift(); continue; }
      g.moving = true;
      this.turnTo(g, Math.atan2(dy, dx), dt, 9);
      if (d <= step) { g.x = n.x; g.y = n.y; step -= d; g.path.shift(); }
      else { g.x += (dx / d) * step; g.y += (dy / d) * step; step = 0; }
    }
    if (!g.path.length) { g.path = null; g.pathGoal = -1; return true; }
    return false;
  }

  // ---------- cameras ----------
  updateCameras(dt) {
    const p = this.p;
    for (const c of this.world.cameras) {
      if (c.off > 0) { c.off -= dt; c.seeing = false; continue; }
      if (c.cool > 0) c.cool -= dt;
      let see = false;
      if (this.state === 'play' && p.invis <= 0 && !p.hidden) {
        const d = dist(c.x, c.y, p.x, p.y);
        const light = this.world.lightAt(p.x, p.y);
        const range = 6 * TILE * (0.55 + 0.45 * light);
        if (d < range && Math.abs(angDiff(c.ang, Math.atan2(p.y - c.y, p.x - c.x))) < 0.42 && this.clearLine(c.x, c.y, p.x, p.y)) see = true;
      }
      c.seeing = see;
      if (see && c.cool <= 0) {
        if (c.alert === 0) Sound.play('huh');
        c.alert += dt * 1.15 * (this.def.diff || 1);
        this.turnCam(c, Math.atan2(p.y - c.y, p.x - c.x), dt, 2);
        if (c.alert >= 1) { this.triggerAlarm(p.x, p.y); c.alert = 0; c.cool = 3; this.float(c.x, c.y - 14, 'Spotted!', '#ff4d6d'); }
      } else {
        c.alert = Math.max(0, c.alert - dt * 0.5);
        if (c.alert <= 0) {
          c.t = (c.t || 0) + dt;
          const want = c.base + Math.sin(c.t * 0.8 + c.phase) * c.sweep;
          this.turnCam(c, want, dt, 1.2);
        }
      }
    }
  }
  turnCam(c, a, dt, rate) {
    // keep the camera inside its arc
    let rel = angDiff(c.base, a);
    rel = clamp(rel, -c.sweep - 0.2, c.sweep + 0.2);
    const target = c.base + rel;
    const d = angDiff(c.ang, target);
    const m = rate * dt;
    c.ang += Math.abs(d) < m ? d : Math.sign(d) * m;
  }

  // ---------- particles, gadgets in flight, timers ----------
  updateWorldFx(dt) {
    if (this.alarm > 0) { this.alarm -= dt; if (this.alarm <= 0) this.emit('alarmEnd'); }
    for (const n of this.noises) n.t += dt;
    this.noises = this.noises.filter((n) => n.t < 0.7);
    for (const s of this.smokes) s.t -= dt;
    this.smokes = this.smokes.filter((s) => s.t > 0);
    for (const b of this.bananas) b.t += dt;
    this.bananas = this.bananas.filter((b) => !b.gone);
    for (const pb of this.pebbles) {
      pb.t += dt;
      if (pb.t >= pb.dur && !pb.done) {
        pb.done = true; Sound.play('clack');
        this.noise(pb.x1, pb.y1, 6.2 * TILE, 'pebble');
        this.burst(pb.x1, pb.y1, '#e8e2d2', 6, 60);
      }
    }
    this.pebbles = this.pebbles.filter((pb) => pb.t < pb.dur + 0.6);
    let relight = false;
    for (const e of this.emps) { e.t -= dt; e.ring += dt; }
    this.emps = this.emps.filter((e) => e.t > 0);
    for (const l of this.world.lamps) if (l.off > 0) { l.off -= dt; if (l.off <= 0) relight = true; }
    if (relight) this.world.buildLight();
    for (const q of this.parts) { q.life -= dt; q.x += q.vx * dt; q.y += q.vy * dt; q.vy += q.grav * dt; q.vx *= 0.96; }
    this.parts = this.parts.filter((q) => q.life > 0);
    for (const f of this.floats) { f.life -= dt; f.y -= dt * 22; }
    this.floats = this.floats.filter((f) => f.life > 0);
  }

  // ---------- endings ----------
  caught(g) {
    if (this.state !== 'play') return;
    this.state = 'caught';
    this.catcher = g;
    Sound.play('caught');
    this.addShake(8);
    this.emit('caught');
  }
  win() {
    if (this.state !== 'play') return;
    this.state = 'won';
    Sound.play('win');
    this.burst(this.p.x, this.p.y, '#3ee6b4', 30, 160);
    this.emit('win', {
      loot: this.loot, lootGot: this.lootGot, lootCount: this.lootCount, lootTotal: this.lootTotal,
      spotted: this.spotted, time: this.clock,
    });
  }

  // ======================= camera =======================
  viewScale() {
    const s = this.baseScale;
    const fit = Math.min(this.W / (this.world.w * TILE + 40), this.H / (this.world.h * TILE + 120));
    return lerp(s, Math.min(s, fit), this.cam.mapMix);
  }
  updateCamera(dt) {
    const w = this.world, c = this.cam;
    let tx, ty;
    if (this.state === 'demo') {
      const t = this.time * 0.07;
      tx = w.w * TILE * (0.5 + Math.sin(t) * 0.3);
      ty = w.h * TILE * (0.5 + Math.sin(t * 1.7) * 0.25);
    } else if (this.state === 'intro') {
      const tg = w.target || this.p;
      const k = easeInOut(clamp((this.introT - 1.1) / 1.1, 0, 1));
      tx = lerp(tg.x, this.p.x, k); ty = lerp(tg.y, this.p.y, k);
      c.x = tx; c.y = ty;
    } else {
      tx = this.p.x + (this.p.moving ? Math.cos(this.p.ang) * 30 : 0);
      ty = this.p.y + (this.p.moving ? Math.sin(this.p.ang) * 30 : 0);
    }
    const mm = c.mapMix;
    tx = lerp(tx, w.w * TILE / 2, mm); ty = lerp(ty, w.h * TILE / 2, mm);
    if (this.state !== 'intro') {
      const k = 1 - Math.exp(-dt * (this.state === 'demo' ? 2 : 6));
      c.x = lerp(c.x, tx, k); c.y = lerp(c.y, ty, k);
    }
    // keep the view inside the level
    const S = this.viewScale();
    const vw = this.W / S, vh = this.H / S, LW = w.w * TILE, LH = w.h * TILE;
    // a little slack past the edges so the corners never hide under the HUD
    const px = 64 / S, py = 76 / S;
    c.cx = LW + px * 2 <= vw ? LW / 2 : clamp(c.x, vw / 2 - px, LW - vw / 2 + px);
    c.cy = LH + py * 2 <= vh ? LH / 2 : clamp(c.y, vh / 2 - py, LH - vh / 2 + py);
    c.s = S;
  }

  // ======================= rendering =======================
  render() {
    const ctx = this.ctx, w = this.world;
    if (!w) return;
    const dpr = this.dpr, S = this.cam.s * dpr;
    const t = this.time;
    let ox = -this.cam.cx * S + this.cv.width / 2, oy = -this.cam.cy * S + this.cv.height / 2;
    if (this.shake > 0) { ox += (Math.random() - 0.5) * this.shake * 2 * dpr; oy += (Math.random() - 0.5) * this.shake * 2 * dpr; }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.fillStyle = '#0c0a18'; ctx.fillRect(0, 0, this.cv.width, this.cv.height);
    ctx.setTransform(S, 0, 0, S, ox, oy);
    ctx.imageSmoothingEnabled = true;
    ctx.drawImage(this.bg, 0, 0, w.w * TILE, w.h * TILE);

    // floor-level props
    for (const d of w.doors) Art.door(ctx, d, this.th);
    if (w.exit) Art.exit(ctx, w.exit.x, w.exit.y, t, this.p.carry || this.demo);
    for (const i of w.lasers) Art.laser(ctx, w, i, t, this.laserOn(i));
    for (const s of w.switches) Art.switchBox(ctx, s);
    for (const s of w.safes) Art.safe(ctx, s, t);
    for (const b of this.bananas) Art.banana(ctx, b.x, b.y);
    // vision cones under everything that stands
    const cones = [];
    for (const g of this.guards) if (g.stun <= 0) cones.push(this.guardCone(g));
    for (const c of w.cameras) if (c.off <= 0) cones.push(this.camCone(c));
    for (const cn of cones) this.drawConeTint(ctx, cn);
    // items
    for (const l of w.loot) if (!l.got) (l.kind === 'gem' ? Art.gem : Art.coin).call(Art, ctx, l.x, l.y, t);
    for (const k of w.keys) if (!k.got) Art.key(ctx, k.x, k.y, t);
    if (w.target && !w.target.got) Art.target(ctx, this.def.target, w.target.x, w.target.y, t, 1);
    // characters sorted by y
    const actors = this.guards.slice();
    if (!this.demo) actors.push(this.p);
    actors.sort((a, b) => a.y - b.y);
    for (const a of actors) {
      if (a === this.p) this.drawPlayer(ctx, 1);
      else if (a.type === 'dog') Art.dog(ctx, a, t); else Art.guard(ctx, a, t);
    }
    for (const c of w.cameras) Art.camera(ctx, c, t);
    // thrown pebbles
    for (const pb of this.pebbles) {
      const k = clamp(pb.t / pb.dur, 0, 1);
      const x = lerp(pb.x0, pb.x1, k), y = lerp(pb.y0, pb.y1, k) - Math.sin(k * Math.PI) * 26;
      Art.pebble(ctx, x, y);
    }
    // smoke
    for (const s of this.smokes) this.drawSmoke(ctx, s, t);

    // ---------- darkness with flashlight holes ----------
    const d = this.dctx;
    d.setTransform(1, 0, 0, 1, 0, 0);
    d.globalCompositeOperation = 'source-over';
    d.clearRect(0, 0, this.dark.width, this.dark.height);
    d.setTransform(S / 2, 0, 0, S / 2, ox / 2, oy / 2);
    d.imageSmoothingEnabled = true;
    d.drawImage(w.lightmap, 0, 0, w.w * TILE, w.h * TILE);
    d.globalCompositeOperation = 'destination-out';
    for (const cn of cones) this.cutCone(d, cn);
    if (!this.demo) {
      const gr = d.createRadialGradient(this.p.x, this.p.y, 2, this.p.x, this.p.y, 46);
      gr.addColorStop(0, 'rgba(0,0,0,.45)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      d.fillStyle = gr; d.fillRect(this.p.x - 50, this.p.y - 50, 100, 100);
    }
    if (w.target && !w.target.got) {
      const tg = w.target;
      const gr = d.createRadialGradient(tg.x, tg.y, 2, tg.x, tg.y, 40);
      gr.addColorStop(0, 'rgba(0,0,0,.7)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      d.fillStyle = gr; d.fillRect(tg.x - 44, tg.y - 44, 88, 88);
    }
    if (w.exit && (this.p.carry)) {
      const ex = w.exit;
      const gr = d.createRadialGradient(ex.x, ex.y, 2, ex.x, ex.y, 44);
      gr.addColorStop(0, 'rgba(0,0,0,.75)'); gr.addColorStop(1, 'rgba(0,0,0,0)');
      d.fillStyle = gr; d.fillRect(ex.x - 48, ex.y - 48, 96, 96);
    }
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    ctx.drawImage(this.dark, 0, 0, this.dark.width * 2, this.dark.height * 2);
    // warm lamp glow
    ctx.setTransform(S, 0, 0, S, ox, oy);
    ctx.globalCompositeOperation = 'lighter';
    ctx.globalAlpha = 0.55;
    ctx.drawImage(w.glowmap, 0, 0, w.w * TILE, w.h * TILE);
    ctx.globalAlpha = 1;
    ctx.globalCompositeOperation = 'source-over';

    // ---------- things that must read even in the dark ----------
    if (!this.demo && this.state !== 'won') {
      const light = w.lightAt(this.p.x, this.p.y);
      this.drawPlayer(ctx, clamp((1 - light) * 0.6, 0, 0.6));
      // feet ring
      ctx.strokeStyle = this.p.hidden ? 'rgba(120,255,170,.8)' : 'rgba(255,255,255,.35)';
      ctx.lineWidth = 1.5; Art.circle(ctx, this.p.x, this.p.y + 2, 14); ctx.stroke();
    }
    for (const g of this.guards) {
      if (g.type === 'dog') { ctx.globalAlpha = 0.45; Art.dog(ctx, g, t); ctx.globalAlpha = 1; }
    }
    for (const n of this.noises) {
      const k = n.t / 0.7;
      ctx.strokeStyle = n.kind === 'step' ? `rgba(255,255,255,${0.35 * (1 - k)})` : `rgba(255,236,170,${0.8 * (1 - k)})`;
      ctx.lineWidth = n.kind === 'step' ? 1.5 : 2.5;
      Art.circle(ctx, n.x, n.y, n.r * (0.25 + 0.75 * easeOut(k))); ctx.stroke();
    }
    for (const e of this.emps) {
      if (e.ring < 0.6) {
        const k = e.ring / 0.6;
        ctx.strokeStyle = `rgba(127,232,255,${1 - k})`; ctx.lineWidth = 4;
        Art.circle(ctx, e.x, e.y, e.r * easeOut(k)); ctx.stroke();
      }
    }
    for (const c of w.cameras) {
      if (c.off > 0 && Math.random() < 0.15) { Art.sparkle(ctx, c.x + (Math.random() - 0.5) * 10, c.y + (Math.random() - 0.5) * 10, 3); }
      if (c.alert > 0.02 && c.off <= 0) this.ring(ctx, c.x, c.y - 18, c.alert, '#ff4d6d');
    }
    for (const g of this.guards) {
      const by = g.y - 26;
      if (g.stun > 0) { Art.stars(ctx, g.x, g.y - 4, t); continue; }
      if (g.blind > 0) Art.bubble(ctx, g.x, by, 'z', 1, t);
      else if (g.state === 'chase') Art.bubble(ctx, g.x, by, '!', 1, t);
      else if (g.alert > 0.02 || g.state === 'investigate' || g.state === 'search') Art.bubble(ctx, g.x, by, '?', Math.max(g.alert, g.state === 'investigate' ? 0.35 : 0.2), t);
    }
    if (this.p.safe && !this.p.safe.open) this.ring(ctx, this.p.safe.x, this.p.safe.y - 22, this.p.safe.prog, '#ffd34d');
    for (const q of this.parts) {
      ctx.globalAlpha = clamp(q.life * 2, 0, 1);
      ctx.fillStyle = q.color; ctx.fillRect(q.x - q.size / 2, q.y - q.size / 2, q.size, q.size);
    }
    ctx.globalAlpha = 1;
    ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
    for (const f of this.floats) {
      ctx.globalAlpha = clamp(f.life * 1.5, 0, 1);
      ctx.font = '11px Bungee, Impact, sans-serif';
      ctx.lineWidth = 3; ctx.strokeStyle = '#140f22'; ctx.strokeText(f.text, f.x, f.y);
      ctx.fillStyle = f.color; ctx.fillText(f.text, f.x, f.y);
    }
    ctx.globalAlpha = 1;
    if (this.state === 'intro' && w.target) {
      const k = clamp(1 - Math.abs(this.introT - 0.6) / 0.9, 0, 1);
      if (k > 0) {
        ctx.globalAlpha = k;
        ctx.font = '13px Bungee, Impact, sans-serif';
        ctx.lineWidth = 4; ctx.strokeStyle = '#140f22';
        const txt = 'Target: ' + this.def.targetName;
        ctx.strokeText(txt, w.target.x, w.target.y - 34); ctx.fillStyle = '#ffd84a'; ctx.fillText(txt, w.target.x, w.target.y - 34);
        ctx.globalAlpha = 1;
      }
    }
    if (this.cam.mapMix > 0.3) this.drawPlanMarks(ctx);

    // ---------- screen space ----------
    ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    if (this.state === 'play' && this.cam.mapMix < 0.2) this.drawObjectiveArrow(ctx);
    if (this.alarm > 0) {
      const a = 0.18 + Math.sin(t * 10) * 0.1;
      const g = ctx.createRadialGradient(this.W / 2, this.H / 2, Math.min(this.W, this.H) * 0.35, this.W / 2, this.H / 2, Math.max(this.W, this.H) * 0.75);
      g.addColorStop(0, 'rgba(255,40,70,0)'); g.addColorStop(1, `rgba(255,40,70,${a})`);
      ctx.fillStyle = g; ctx.fillRect(0, 0, this.W, this.H);
    }
    if (this.joy && this.joy.active) this.drawJoystick(ctx);
  }
  drawPlayer(ctx, alpha) {
    if (alpha <= 0.01) return;
    const p = this.p;
    let a = alpha;
    if (p.hidden) a *= 0.55;
    if (p.invis > 0) a *= 0.4 + Math.sin(this.time * 20) * 0.2;
    Art.raccoon(ctx, p.x, p.y, p.ang, this.time, { moving: p.moving, running: p.running, carry: p.carry, hat: this.hat, alpha: a });
  }
  guardCone(g) {
    const cfg = GUARD_CFG[g.type];
    const fov = g.state === 'chase' ? cfg.fov * 1.3 : cfg.fov;
    const range = cfg.range * (g.state === 'chase' ? 1.15 : 1) * (g.blind > 0 ? 0.25 : 1);
    return this.cone(g.x, g.y, g.dir, fov, range, g.type === 'dog' ? 'dog' : (g.state === 'chase' ? 'chase' : g.alert > 0.02 || g.state === 'investigate' || g.state === 'search' ? 'warn' : 'calm'), g.type === 'dog' ? 0.35 : 1);
  }
  camCone(c) { return this.cone(c.x, c.y, c.ang, 0.42, 6 * TILE, c.alert > 0.02 ? 'chase' : 'cam', 0.6); }
  cone(x, y, dir, fov, range, mood, light) {
    const n = Math.max(10, Math.ceil(fov * 2 / 0.055));
    const pts = [x, y];
    for (let i = 0; i <= n; i++) {
      const a = dir - fov + (2 * fov * i) / n;
      let d = this.world.ray(x, y, a, range);
      const dx = Math.cos(a), dy = Math.sin(a);
      for (const s of this.smokes) if (s.t > 0.4) d = Math.min(d, rayCircle(x, y, dx, dy, s.x, s.y, s.r * 0.8));
      pts.push(x + dx * d, y + dy * d);
    }
    return { x, y, range, pts, mood, light };
  }
  conePath(c, cn) {
    c.beginPath(); c.moveTo(cn.pts[0], cn.pts[1]);
    for (let i = 2; i < cn.pts.length; i += 2) c.lineTo(cn.pts[i], cn.pts[i + 1]);
    c.closePath();
  }
  drawConeTint(ctx, cn) {
    const col = { calm: '255,236,160', warn: '255,190,70', chase: '255,70,90', cam: '120,220,255', dog: '255,200,150' }[cn.mood];
    const g = ctx.createRadialGradient(cn.x, cn.y, 4, cn.x, cn.y, cn.range);
    g.addColorStop(0, `rgba(${col},.28)`); g.addColorStop(1, `rgba(${col},.07)`);
    ctx.fillStyle = g; this.conePath(ctx, cn); ctx.fill();
    ctx.strokeStyle = `rgba(${col},.45)`; ctx.lineWidth = 1; ctx.stroke();
  }
  cutCone(d, cn) {
    const g = d.createRadialGradient(cn.x, cn.y, 4, cn.x, cn.y, cn.range);
    g.addColorStop(0, `rgba(0,0,0,${0.9 * cn.light})`); g.addColorStop(0.7, `rgba(0,0,0,${0.55 * cn.light})`); g.addColorStop(1, 'rgba(0,0,0,0)');
    d.fillStyle = g; this.conePath(d, cn); d.fill();
  }
  drawSmoke(ctx, s, t) {
    const life = s.t / s.max;
    const grow = clamp((s.max - s.t) / 0.4, 0, 1);
    for (let i = 0; i < 9; i++) {
      const a = (i / 9) * TAU + t * 0.3;
      const r = s.r * (0.25 + 0.5 * ((i * 37) % 10) / 10) * grow;
      ctx.fillStyle = `rgba(${200 + (i % 3) * 15},${202 + (i % 3) * 14},${215 + (i % 3) * 10},${0.75 * Math.min(1, life * 3)})`;
      Art.circle(ctx, s.x + Math.cos(a) * r * 0.8, s.y + Math.sin(a) * r * 0.6, s.r * 0.42 * grow); ctx.fill();
    }
  }
  ring(ctx, x, y, k, col) {
    ctx.strokeStyle = 'rgba(20,15,34,.8)'; ctx.lineWidth = 5; Art.circle(ctx, x, y, 7); ctx.stroke();
    ctx.strokeStyle = col; ctx.lineWidth = 3;
    ctx.beginPath(); ctx.arc(x, y, 7, -Math.PI / 2, -Math.PI / 2 + TAU * clamp(k, 0, 1)); ctx.stroke();
  }
  drawPlanMarks(ctx) {
    const w = this.world, a = clamp((this.cam.mapMix - 0.3) / 0.5, 0, 1);
    ctx.globalAlpha = a;
    for (const g of this.guards) {
      ctx.strokeStyle = g.type === 'dog' ? 'rgba(255,200,150,.7)' : 'rgba(255,236,160,.7)'; ctx.setLineDash([5, 5]); ctx.lineWidth = 2;
      if (g.pts.length > 1) {
        ctx.beginPath(); ctx.moveTo(g.pts[0].x, g.pts[0].y);
        for (const q of g.pts) ctx.lineTo(q.x, q.y);
        if (g.pts.length > 2) ctx.closePath();
        ctx.stroke();
      }
      ctx.setLineDash([]);
    }
    const mark = (x, y, col, label, below) => {
      ctx.fillStyle = col; Art.circle(ctx, x, y, 7); ctx.fill();
      ctx.font = '12px Bungee, Impact, sans-serif'; ctx.textAlign = 'center'; ctx.lineWidth = 4; ctx.strokeStyle = '#140f22';
      const ly = below ? y + 22 : y - 18;
      ctx.strokeText(label, x, ly); ctx.fillStyle = col; ctx.fillText(label, x, ly);
    };
    if (w.target && !w.target.got) mark(w.target.x, w.target.y, '#ffd84a', 'Target');
    if (w.exit) mark(w.exit.x, w.exit.y, '#3ee6b4', 'Exit', true);
    if (!this.demo) mark(this.p.x, this.p.y, '#ffffff', 'You');
    for (const k of w.keys) if (!k.got) mark(k.x, k.y, '#ffcf3d', 'Key');
    for (const s of w.switches) if (s.on) mark(s.x, s.y, '#ff6b8a', 'Switch');
    ctx.globalAlpha = 1;
  }
  drawObjectiveArrow(ctx) {
    const w = this.world;
    const tgt = this.p.carry ? w.exit : (w.target && !w.target.got ? w.target : null);
    if (!tgt) return;
    const S = this.cam.s;
    const sx = (tgt.x - this.cam.cx) * S + this.W / 2, sy = (tgt.y - this.cam.cy) * S + this.H / 2;
    const m = 46;
    if (sx > 16 && sx < this.W - 16 && sy > 16 && sy < this.H - 16) return;
    const cx = this.W / 2, cy = this.H / 2;
    const a = Math.atan2(sy - cy, sx - cx);
    const rx = this.W / 2 - m, ry = this.H / 2 - m - 30;
    const k = Math.min(rx / Math.abs(Math.cos(a) || 1e-6), ry / Math.abs(Math.sin(a) || 1e-6));
    const x = cx + Math.cos(a) * k, y = cy + Math.sin(a) * k;
    ctx.save(); ctx.translate(x, y);
    ctx.fillStyle = 'rgba(20,15,34,.75)'; Art.circle(ctx, 0, 0, 17); ctx.fill();
    ctx.rotate(a);
    ctx.fillStyle = this.p.carry ? '#3ee6b4' : '#ffd84a';
    ctx.beginPath(); ctx.moveTo(12, 0); ctx.lineTo(-4, -8); ctx.lineTo(-1, 0); ctx.lineTo(-4, 8); ctx.closePath(); ctx.fill();
    ctx.restore();
  }
  drawJoystick(ctx) {
    const j = this.joy;
    ctx.fillStyle = 'rgba(255,255,255,.08)'; Art.circle(ctx, j.ox, j.oy, 56); ctx.fill();
    ctx.strokeStyle = 'rgba(255,255,255,.35)'; ctx.lineWidth = 2; Art.circle(ctx, j.ox, j.oy, 56); ctx.stroke();
    ctx.fillStyle = 'rgba(255,255,255,.55)'; Art.circle(ctx, j.ox + j.dx * 56, j.oy + j.dy * 56, 24); ctx.fill();
  }
}
