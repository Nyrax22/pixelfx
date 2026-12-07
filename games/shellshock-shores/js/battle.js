'use strict';
// ---------- a battle: units, physics, weapons, turns, AI, camera and drawing ----------
const G_SHOT = 260;      // projectile gravity px/s^2
const G_UNIT = 430;      // unit gravity
const WIND_ACC = 70;     // wind acceleration at wind = 1
const SPEED_MIN = 70, SPEED_MAX = 430;
const WALK = 30;
const VIEW_H = 315;

class Unit {
  constructor(team, name, x, y, hp, style, opts) {
    opts = opts || {};
    this.team = team; this.name = name; this.x = x; this.y = y; this.vx = 0; this.vy = 0;
    this.hp = hp; this.maxHp = hp; this.shownHp = hp; this.alive = true; this.grounded = false;
    this.style = style; this.species = style.species; this.hat = opts.hat || 'none';
    this.scale = opts.scale || 1; this.boss = !!opts.boss;
    this.hw = Math.round(4 * this.scale); this.hh = Math.round(9 * this.scale);
    this.facing = team === 0 ? 1 : -1; this.aim = -0.6;
    this.walkAcc = 0; this.walkT = 0; this.walking = false; this.blinkT = rnd(1, 4); this.hurtT = 0;
    this.drowned = false; this.dmgTaken = 0; this.id = Math.random();
  }
  get cy() { return this.y - this.hh / 2; }
}

class Battle {
  constructor(cfg) {
    this.cfg = cfg; this.mode = cfg.mode; this.demo = cfg.mode === 'demo'; this.quiet = this.demo;
    this.hooks = cfg.hooks || {};
    const W = cfg.w || 960, H = 360;
    this.W = W; this.H = H;
    this.biomeId = cfg.biome;
    this.terrain = new Terrain(W, H, cfg.biome, cfg.seed).generate({ gaps: cfg.gaps, ledges: cfg.ledges });
    this.scenery = new Scenery(cfg.biome, W, H, cfg.seed);
    this.units = []; this.projectiles = []; this.crates = []; this.gulls = []; this.pending = [];
    this.teams = [];
    const used = [];
    cfg.teams.forEach((tc, ti) => {
      const style = tc.style || TEAM_STYLE[ti];
      const spots = this.terrain.findSpawns(tc.count, ti, used);
      used.push(...spots);
      const names = (ti === 0 && style.species === 'crab' ? CRAB_NAMES : FOE_NAMES).slice().sort(() => Math.random() - 0.5);
      const team = { id: ti, style, ai: tc.ai, units: [], next: 0, weapon: 'cannon', ammo: {}, name: tc.name || style.name, human: tc.ai == null, turns: 0 };
      for (const w of WEAPONS) {
        let a = w.ammo;
        if (tc.weapons && !tc.weapons.includes(w.id)) a = 0;
        else if (a > 0) a += tc.pouch || 0;
        team.ammo[w.id] = a;
      }
      spots.forEach((s, i) => {
        const isBoss = tc.boss && i === Math.floor(spots.length / 2);
        const u = new Unit(ti, isBoss ? 'King Thermidor' : names[i % names.length], s.x, s.y - 1, isBoss ? 320 : tc.hp, style,
          { hat: isBoss ? 'crown' : (tc.hat || 'none'), scale: isBoss ? 1.6 : 1, boss: isBoss });
        if (isBoss) { u.y -= 6; }
        team.units.push(u); this.units.push(u);
      });
      this.teams.push(team);
    });
    this.terrain.decorate(used);
    this.terrain.flush();
    // settle everyone onto the ground
    for (const u of this.units) { for (let k = 0; k < 40 && !this.boxFree(u.x, u.y, u); k++) u.y--; }
    this.wind = 0; this.maxWind = cfg.wind != null ? cfg.wind : 1;
    this.turnTime = cfg.turnTime || 30;
    this.state = 'intro'; this.stateT = 0; this.turnTimer = 0; this.turnCount = 0;
    this.cur = null; this.curTeam = cfg.first != null ? cfg.first : (Math.random() < 0.5 ? 0 : 1);
    this.cam = { x: W / 2, y: H / 2, z: 3, tx: W / 2, ty: H / 2, manual: 0, zoomMul: 1, shake: 0, dyn: 1 };
    this.input = { left: false, right: false, up: false, down: false, charge: false };
    this.aimDrag = null; this.power = 0; this.charging = false; this.chargeDir = 1;
    this.focus = null; this.retreatT = 0; this.fired = false; this.ai = null;
    this.stats = { kills: 0, splashes: 0, shots: 0, dealt: 0 };
    this.paused = false; this.over = false; this.result = null; this.t = 0;
    this.hint = null; this.targetMode = false; this.pointerWorld = null;
    this.shimmerT = 0; this.ticked = -1; this.suddenDeath = cfg.suddenDeath || 22;
    this.introT = this.demo ? 0.1 : 2.2;
    this.cam.x = this.cam.tx = W * 0.5; this.cam.y = this.cam.ty = H * 0.45;
  }

  sfx(name, k) { if (!this.quiet) Snd.play(name, k); }

  // ---------- geometry ----------
  boxFree(x, y, u) {
    const T = this.terrain, x0 = Math.round(x) - u.hw, x1 = Math.round(x) + u.hw - 1, y0 = Math.round(y) - u.hh, y1 = Math.round(y) - 1;
    for (let xx = x0; xx <= x1; xx++) { if (T.solid(xx, y0) || T.solid(xx, y1)) return false; }
    for (let yy = y0 + 1; yy < y1; yy++) { if (T.solid(x0, yy) || T.solid(x1, yy)) return false; }
    if (u.hw > 4) for (let yy = y0; yy <= y1; yy += 3) for (let xx = x0; xx <= x1; xx += 3) if (T.solid(xx, yy)) return false;
    return true;
  }
  onGround(u) {
    const T = this.terrain, y = Math.round(u.y), x0 = Math.round(u.x) - u.hw, x1 = Math.round(u.x) + u.hw - 1;
    for (let x = x0; x <= x1; x++) if (T.solid(x, y)) return true;
    return false;
  }
  aliveUnits(team) { return this.units.filter((u) => u.alive && (team == null || u.team === team)); }

  // ---------- turn flow ----------
  update(dt) {
    if (this.paused) return;
    this.t += dt;
    const step = 1 / 120;
    let acc = Math.min(dt, 0.05);
    while (acc > 1e-6) { const h = Math.min(step, acc); this.tick(h); acc -= h; }
    FX.update(dt, this.terrain.waterY);
    this.scenery.update(dt, this.wind);
    this.shimmerT -= dt; if (this.shimmerT < 0) { this.shimmerT = 0.12; this.terrain.shimmer(this.t); }
    this.terrain.flush();
    this.updateCamera(dt);
    for (const u of this.units) {
      u.shownHp += (Math.max(0, u.hp) - u.shownHp) * Math.min(1, dt * 4);
      u.blinkT -= dt; if (u.blinkT < -0.12) u.blinkT = rnd(2, 5);
      if (u.hurtT > 0) u.hurtT -= dt;
      if (u.walking) u.walkT += dt;
    }
  }

  tick(dt) {
    this.stateT += dt;
    switch (this.state) {
      case 'intro':
        this.cam.tx = this.W * (0.2 + 0.6 * smoothstep(0, this.introT, this.stateT)); this.cam.ty = this.H * 0.5;
        if (this.stateT > this.introT) this.nextTurn(true);
        break;
      case 'turnStart':
        if (this.stateT > (this.demo ? 0.5 : 0.9)) { this.setState('control'); }
        break;
      case 'control':
        if (!this.cur || !this.cur.alive || this.cur.hp <= 0) { this.endTurn(); break; }
        this.turnTimer -= dt;
        if (!this.demo && this.turnTimer < 5.5 && Math.ceil(this.turnTimer) !== this.ticked && this.turnTimer > 0) { this.ticked = Math.ceil(this.turnTimer); this.sfx('tick'); }
        if (this.turnTimer <= 0) { this.charging = false; this.aimDrag = null; this.endTurn(); break; }
        if (this.teams[this.curTeam].ai != null) this.aiTick(dt);
        else this.humanTick(dt);
        break;
      case 'flight':
        if (this.retreatT > 0 && this.cur && this.cur.alive) {
          this.retreatT -= dt;
          if (this.teams[this.curTeam].ai != null) this.aiRetreat(dt); else this.humanMove(dt);
        } else if (this.cur) this.cur.walking = false;
        if (this.projectiles.length === 0 && this.gulls.length === 0 && this.pending.length === 0 && this.retreatT <= 0 && this.allSettled()) this.setState('settle');
        break;
      case 'settle':
        if (!this.allSettled()) { this.stateT = 0; break; }
        if (this.stateT > 0.5) {
          if (this.processDeaths()) { this.stateT = 0; break; }
          if (this.checkEnd()) break;
          this.nextTurn(false);
        }
        break;
      case 'over': break;
      default: break;
    }
    this.physics(dt);
  }

  setState(s) { this.state = s; this.stateT = 0; if (this.hooks.onState) this.hooks.onState(s); }

  nextTurn(first) {
    const T = this.teams;
    if (!first) this.curTeam = (this.curTeam + 1) % T.length;
    let team = T[this.curTeam];
    if (!team.units.some((u) => u.alive)) { this.curTeam = (this.curTeam + 1) % T.length; team = T[this.curTeam]; }
    // next alive unit in this team
    let u = null;
    for (let k = 0; k < team.units.length; k++) { const c = team.units[(team.next + k) % team.units.length]; if (c.alive) { u = c; team.next = (team.next + k + 1) % team.units.length; break; } }
    if (!u) { this.checkEnd(); return; }
    this.turnCount++; team.turns++;
    this.cur = u; this.focus = u; this.fired = false; this.retreatT = 0; this.power = 0; this.charging = false; this.aimDrag = null; this.targetMode = false;
    this.turnTimer = this.turnTime; this.ticked = -1;
    this.wind = Math.round(rnd(-this.maxWind, this.maxWind) * 10) / 10;
    if (!team.ammo[team.weapon]) team.weapon = 'cannon';
    // a supply crate now and then
    if (this.turnCount > 2 && Math.random() < 0.3) this.dropCrate();
    // sudden death: the tide rises
    if (this.turnCount > this.suddenDeath) {
      this.terrain.waterY = Math.max(60, this.terrain.waterY - 6);
      if (this.turnCount === this.suddenDeath + 1 && this.hooks.onMessage) this.hooks.onMessage('THE TIDE IS RISING!', '#7fe0ff');
    }
    this.ai = team.ai != null ? { phase: 'think', t: 0 } : null;
    this.cam.manual = 0;
    this.setState('turnStart');
    this.sfx('turn');
    if (this.hooks.onTurn) this.hooks.onTurn(u, team);
  }

  endTurn() {
    if (this.cur) this.cur.walking = false;
    this.input.left = this.input.right = false;
    this.setState(this.projectiles.length || this.gulls.length || this.pending.length ? 'flight' : 'settle');
  }

  allSettled() {
    for (const u of this.units) if (!u.grounded && u.y < this.H + 30 && !u.drowned) return false;
    for (const c of this.crates) if (!c.landed) return false;
    return true;
  }

  processDeaths() {
    for (const u of this.units) {
      if (u.alive && u.hp <= 0) {
        u.alive = false; u.hp = 0;
        this.sfx('die');
        FX.text(u.x, u.y - u.hh - 10, 'R.I.P.', '#ffffff');
        if (u.team !== this.curTeam || true) { if (this.teams[u.team].human === false && this.teams[this.curTeam].human) this.stats.kills++; }
        if (this.hooks.onDeath) this.hooks.onDeath(u);
        this.explode(u.x, u.cy, 12, 10, null, { quiet: false });
        this.focus = u;
        return true;
      }
    }
    return false;
  }

  checkEnd() {
    const alive = this.teams.map((t) => t.units.some((u) => u.alive));
    const living = alive.filter(Boolean).length;
    if (living <= 1) {
      const winner = alive.indexOf(true);
      this.over = true; this.setState('over');
      this.result = { winner, alive: this.teams.map((t) => t.units.filter((u) => u.alive).length), total: this.teams.map((t) => t.units.length), turns: this.teams.map((t) => t.turns), stats: this.stats };
      if (this.hooks.onEnd) this.hooks.onEnd(this.result);
      return true;
    }
    return false;
  }

  // ---------- human control ----------
  humanMove(dt) {
    const u = this.cur, I = this.input;
    const dir = (I.right ? 1 : 0) - (I.left ? 1 : 0);
    if (dir && u.grounded) { u.facing = dir; this.walk(u, dir, dt); } else u.walking = false;
  }
  humanTick(dt) {
    const u = this.cur, I = this.input;
    if (!this.aimDrag) this.humanMove(dt);
    if (I.up) u.aim = clamp(u.aim - 1.5 * dt, -1.55, 1.3);
    if (I.down) u.aim = clamp(u.aim + 1.5 * dt, -1.55, 1.3);
    if (this.charging) {
      this.power += dt / 1.5 * this.chargeDir;
      if (this.power >= 1) { this.power = 1; this.chargeDir = -1; }
      if (this.power <= 0.05 && this.chargeDir < 0) { this.power = 0.05; this.chargeDir = 1; }
      if ((this.t * 12 | 0) % 2 === 0 && Math.random() < 0.2) this.sfx('charge', this.power);
    }
  }
  jump(back) {
    const u = this.cur;
    if (!u || !u.grounded || this.state !== 'control' && !(this.state === 'flight' && this.retreatT > 0)) return;
    u.vy = back ? -175 : -140; u.vx = u.facing * (back ? -28 : 70); u.grounded = false; u.y -= 1;
    this.sfx('jump'); FX.puff(u.x, u.y, 4, '#f5e6c8');
  }
  startCharge() { if (this.state !== 'control' || !this.cur || this.teams[this.curTeam].ai != null) return; const w = WEAPON_BY_ID[this.teams[this.curTeam].weapon]; if (w.kind === 'air' || w.kind === 'warp') return; if (w.kind === 'mine' || w.kind === 'shot') { this.fire(1); return; } this.charging = true; this.power = 0.05; this.chargeDir = 1; }
  releaseCharge() { if (!this.charging) return; this.charging = false; this.fire(this.power); }

  selectWeapon(id) {
    const team = this.teams[this.curTeam];
    if (!team || !team.ammo[id]) return false;
    team.weapon = id; this.targetMode = (WEAPON_BY_ID[id].kind === 'air' || WEAPON_BY_ID[id].kind === 'warp');
    this.charging = false; this.aimDrag = null;
    return true;
  }

  // world-space target tap for air strikes and warps
  targetTap(wx, wy) {
    if (this.state !== 'control' || !this.cur) return false;
    const team = this.teams[this.curTeam], w = WEAPON_BY_ID[team.weapon];
    if (w.kind === 'warp') {
      const u = this.cur;
      const ty = Math.round(wy + u.hh / 2);
      if (ty > this.terrain.waterY - 4 || wx < 4 || wx > this.W - 4 || !this.boxFree(wx, ty, u)) { this.sfx('beep'); FX.text(wx, wy, 'NO ROOM', '#ff8a8a'); return false; }
      FX.bubbles(u.x, u.cy, 14); u.x = wx; u.y = ty; u.vx = u.vy = 0; u.grounded = false; FX.bubbles(u.x, u.cy, 14);
      this.consume(team, w); this.sfx('warp'); team.weapon = 'cannon'; this.targetMode = false;
      if (this.hooks.onHud) this.hooks.onHud();
      return true;
    }
    if (w.kind === 'air') { this.fireAir(wx); return true; }
    return false;
  }

  consume(team, w) { if (team.ammo[w.id] > 0) team.ammo[w.id]--; }

  // ---------- firing ----------
  muzzle(u) {
    const ax = Math.cos(u.aim) * u.facing, ay = Math.sin(u.aim);
    return { x: u.x + ax * 9 * u.scale, y: u.y - 6 * u.scale + ay * 9 * u.scale, ax, ay };
  }
  fire(power) {
    if (this.state !== 'control' || !this.cur) return;
    const u = this.cur, team = this.teams[this.curTeam], w = WEAPON_BY_ID[team.weapon];
    if (!team.ammo[w.id]) return;
    if (w.kind === 'air' || w.kind === 'warp') return;
    this.fired = true; this.charging = false; this.aimDrag = null; u.walking = false;
    this.consume(team, w);
    if (team.human) { this.stats.shots++; }
    const m = this.muzzle(u), sp = lerp(SPEED_MIN, SPEED_MAX, clamp(power, 0, 1));
    switch (w.kind) {
      case 'shot':
        for (let i = 0; i < w.pellets; i++) {
          const a = Math.atan2(m.ay, m.ax) + (i - (w.pellets - 1) / 2) * w.spread;
          this.pending.push({ t: i * 0.16, fn: () => { this.spawn({ w, kind: 'pellet', x: m.x, y: m.y, vx: Math.cos(a) * 900, vy: Math.sin(a) * 900, owner: u, life: 0.9 }); this.sfx('shotgun'); this.cam.shake += 1.5; } });
        }
        break;
      case 'mine':
        this.spawn({ w, kind: 'mine', x: u.x + u.facing * 6, y: u.y - 5, vx: u.facing * 30, vy: -50, owner: u, fuse: w.fuse });
        this.retreatT = 4; this.sfx('throw');
        break;
      default:
        this.spawn({ w, kind: w.kind, x: m.x, y: m.y, vx: m.ax * sp, vy: m.ay * sp, owner: u, fuse: w.fuse });
        this.sfx(w.kind === 'grenade' || w.kind === 'cluster' ? 'throw' : 'shoot');
        FX.puff(m.x, m.y, 5, '#ffffff');
        break;
    }
    if (team.weapon !== 'cannon' && !team.ammo[team.weapon]) team.weapon = 'cannon';
    this.setState('flight');
    if (this.hooks.onFire) this.hooks.onFire(w);
    if (this.hooks.onHud) this.hooks.onHud();
  }
  fireAir(tx) {
    const u = this.cur, team = this.teams[this.curTeam], w = WEAPON_BY_ID.gull;
    if (!team.ammo.gull) return;
    this.consume(team, w); this.fired = true; this.targetMode = false; team.weapon = 'cannon';
    const fromLeft = tx > this.W / 2 ? false : true, dir = fromLeft ? 1 : -1;
    const y = Math.max(-30, Math.min(this.terrain.surfaceY(tx) - 120, 60));
    const drops = []; for (let i = 0; i < w.bombs; i++) drops.push(tx + (i - (w.bombs - 1) / 2) * 13);
    if (!fromLeft) drops.reverse();
    this.gulls.push({ x: fromLeft ? tx - 260 : tx + 260, y, dir, drops, w, owner: u, t: 0 });
    this.sfx('gull');
    this.setState('flight');
    if (this.hooks.onHud) this.hooks.onHud();
  }
  spawn(o) {
    const p = Object.assign({ t: 0, rot: 0, rest: false, bounces: 0 }, o);
    p.sprite = p.kind === 'pellet' ? null : (p.sub ? 'pearl' : p.egg ? 'egg' : p.w.id);
    this.projectiles.push(p); this.focus = p; return p;
  }

  // ---------- physics ----------
  physics(dt) {
    // pending (delayed) spawns
    for (let i = this.pending.length - 1; i >= 0; i--) { const p = this.pending[i]; p.t -= dt; if (p.t <= 0) { this.pending.splice(i, 1); p.fn(); } }
    // gulls
    for (let i = this.gulls.length - 1; i >= 0; i--) {
      const g = this.gulls[i]; g.t += dt; g.x += g.dir * 170 * dt;
      while (g.drops.length && (g.dir > 0 ? g.x >= g.drops[0] : g.x <= g.drops[0])) {
        const dx = g.drops.shift();
        this.spawn({ w: g.w, kind: 'shell', egg: true, x: dx, y: g.y + 4, vx: g.dir * 40, vy: 20, owner: g.owner, small: true });
      }
      if (!g.drops.length) { g.after = (g.after || 0) + dt; if (g.after > 1.2) this.gulls.splice(i, 1); }
      else if (g.t > 8) this.gulls.splice(i, 1);
    }
    // projectiles
    for (let i = this.projectiles.length - 1; i >= 0; i--) {
      const p = this.projectiles[i];
      const ev = this.stepProjectile(p, dt, false);
      if (ev) { this.projectiles.splice(i, 1); this.resolve(p, ev); }
    }
    // units
    for (const u of this.units) this.unitPhysics(u, dt);
    // crates
    for (let i = this.crates.length - 1; i >= 0; i--) {
      const c = this.crates[i];
      if (!c.landed) {
        c.y += (c.chute ? 45 : 200) * dt;
        if (this.terrain.solid(c.x, c.y + 1) || this.terrain.solid(c.x - 4, c.y + 1) || this.terrain.solid(c.x + 4, c.y + 1)) { c.landed = true; c.chute = false; FX.puff(c.x, c.y, 5); }
      } else if (!this.terrain.solid(c.x, c.y + 1) && !this.terrain.solid(c.x - 4, c.y + 1) && !this.terrain.solid(c.x + 4, c.y + 1)) c.landed = false;
      if (c.y > this.terrain.waterY + 4) { FX.splash(c.x, this.terrain.waterY, 8, this.terrain.biome.water); this.crates.splice(i, 1); continue; }
      for (const u of this.units) {
        if (!u.alive) continue;
        if (Math.abs(u.x - c.x) < u.hw + 6 && u.y > c.y - 14 && u.y - u.hh < c.y + 1) { this.pickCrate(c, u); this.crates.splice(i, 1); break; }
      }
    }
  }

  unitPhysics(u, dt) {
    if (u.drowned) return;
    const T = this.terrain;
    if (u.y - u.hh * 0.4 > T.waterY) {
      u.drowned = true; u.vx = u.vy = 0;
      FX.splash(u.x, T.waterY, 18, T.biome.water); FX.bubbles(u.x, T.waterY + 4, 10); this.sfx('splash');
      if (u.alive) {
        u.alive = false; u.hp = 0; FX.text(u.x, T.waterY - 18, 'SPLASH!', '#bdf3ff', true);
        if (this.teams[u.team].human === false && this.teams[this.curTeam].human) { this.stats.splashes++; this.stats.kills++; }
        if (this.hooks.onDeath) this.hooks.onDeath(u);
      }
      return;
    }
    if (u.grounded && u.vx === 0 && u.vy === 0) {
      if (!this.onGround(u)) u.grounded = false; else return;
    }
    // airborne / sliding
    u.vy += G_UNIT * dt;
    if (u.grounded) { u.vy = 0; const s = Math.sign(u.vx); u.vx -= s * 500 * dt; if (Math.sign(u.vx) !== s) u.vx = 0; }
    // horizontal
    const nx = u.x + u.vx * dt;
    if (Math.round(nx) !== Math.round(u.x)) {
      let moved = false;
      for (let s = 0; s <= (u.grounded ? 4 : 2); s++) if (this.boxFree(nx, u.y - s, u)) { u.x = nx; u.y -= s; moved = true; break; }
      if (!moved) u.vx *= -0.35;
    } else u.x = nx;
    // vertical
    const ny = u.y + u.vy * dt;
    const steps = Math.ceil(Math.abs(ny - u.y)) + 1;
    let landed = false;
    for (let k = 1; k <= steps; k++) {
      const yy = lerp(u.y, ny, k / steps);
      if (!this.boxFree(u.x, yy, u)) {
        if (u.vy > 0) landed = true; else u.vy = 0;
        break;
      }
      u.y = yy;
    }
    if (landed || (u.vy >= 0 && this.onGround(u))) {
      if (u.vy > 250 && u.alive) {
        const d = Math.round((u.vy - 250) * 0.1);
        if (d > 0) { u.hp -= d; u.hurtT = 0.3; FX.text(u.x, u.y - u.hh - 6, '-' + d, '#ffd1c4'); this.sfx('hurt'); }
      }
      if (u.vy > 60) FX.puff(u.x, u.y, 3, '#e8dcc8');
      u.vy = 0;
      u.grounded = true;
      if (Math.abs(u.vx) < 25) u.vx = 0;
    } else u.grounded = false;
    if (u.x < -40 || u.x > this.W + 40) { u.vx *= 0.99; }
  }

  walk(u, dir, dt) {
    u.walkAcc += dir * WALK * dt; u.walking = true;
    while (Math.abs(u.walkAcc) >= 1) {
      const s = Math.sign(u.walkAcc); u.walkAcc -= s;
      const nx = u.x + s;
      let ok = false;
      for (let up = 0; up <= Math.round(4 * u.scale); up++) if (this.boxFree(nx, u.y - up, u)) { u.x = nx; u.y -= up; ok = true; break; }
      if (!ok) { u.walkAcc = 0; break; }
      let d = 0; while (d < 4 && !this.onGround(u) && this.boxFree(u.x, u.y + 1, u)) { u.y++; d++; }
      if (!this.onGround(u)) { u.grounded = false; break; }
      if ((u.walkT * 10 | 0) % 2 === 0 && Math.random() < 0.3) this.sfx('step');
    }
  }

  // one projectile step; returns an event or null. sim = true for AI prediction (no side effects)
  stepProjectile(p, dt, sim) {
    const T = this.terrain, w = p.w;
    p.t += dt;
    if (p.fuse && p.t >= p.fuse && p.kind !== 'drill') return { ev: 'fuse', x: p.x, y: p.y };
    if (p.kind === 'pellet' && p.t > (p.life || 1)) return { ev: 'out' };
    if (p.drilling != null) {
      p.drilling -= dt;
      if (p.drilling <= 0) return { ev: 'fuse', x: p.x, y: p.y };
      p.x += p.dx * 75 * dt; p.y += p.dy * 75 * dt;
      if (!sim) { if ((p.t * 30 | 0) !== p.lastCarve) { p.lastCarve = p.t * 30 | 0; T.carve(p.x, p.y, 5, false); if (p.lastCarve % 3 === 0) { this.sfx('drill'); FX.add({ k: 'chip', x: p.x, y: p.y, vx: rnd(-60, 60), vy: rnd(-80, -20), life: 0.6, c: T.biome.layers[0], terrain: T }); } } }
      if (p.y > T.waterY) return { ev: 'water', x: p.x, y: T.waterY };
      return null;
    }
    if (p.rest) {
      if (!T.solid(p.x, p.y + 3)) p.rest = false; else return null;
    }
    const grav = p.kind === 'pellet' ? 0 : G_SHOT * (w.grav != null ? w.grav : 1);
    const wk = p.kind === 'pellet' || p.egg ? 0 : (w.wind || 0);
    p.vy += grav * dt; p.vx += this.wind * WIND_ACC * wk * dt;
    if (p.kind === 'mine' || p.kind === 'grenade') { p.vx *= 1 - 0.1 * dt; }
    const dx = p.vx * dt, dy = p.vy * dt, n = Math.max(1, Math.ceil(Math.max(Math.abs(dx), Math.abs(dy)) / 1.5));
    for (let s = 0; s < n; s++) {
      const nx = p.x + dx / n, ny = p.y + dy / n;
      // units
      if (p.kind !== 'mine' && p.kind !== 'grenade') {
        for (const u of this.units) {
          if (!u.alive || (u === p.owner && p.t < 0.25)) continue;
          if (nx >= u.x - u.hw - 1 && nx <= u.x + u.hw + 1 && ny >= u.y - u.hh - 1 && ny <= u.y + 1) {
            if (p.kind === 'drill') { /* drills ignore units */ } else return { ev: 'hit', x: nx, y: ny, unit: u };
          }
        }
      }
      if (T.solid(nx, ny)) {
        if (p.kind === 'grenade' || p.kind === 'mine') {
          const nrm = T.normal(nx, ny), dot = p.vx * nrm.x + p.vy * nrm.y;
          const e = w.bounce || 0.35;
          if (dot < 0) { p.vx -= (1 + e) * dot * nrm.x; p.vy -= (1 + e) * dot * nrm.y; }
          p.vx *= 0.85;
          // nudge out of the ground
          let k = 0; while (T.solid(p.x, p.y) && k < 6) { p.x += nrm.x; p.y += nrm.y; k++; }
          if (!sim && Math.hypot(p.vx, p.vy) > 40) this.sfx('bounce');
          if (Math.hypot(p.vx, p.vy) < 18 && nrm.y < -0.5) { p.vx = 0; p.vy = 0; p.rest = true; }
          return null;
        }
        if (p.kind === 'drill') {
          const l = Math.hypot(p.vx, p.vy) || 1; p.dx = p.vx / l; p.dy = p.vy / l; p.drilling = w.drill; p.x = nx; p.y = ny;
          return null;
        }
        return { ev: 'hit', x: nx, y: ny };
      }
      p.x = nx; p.y = ny;
      if (p.y > T.waterY + 2) return { ev: 'water', x: p.x, y: T.waterY };
      if (p.x < -400 || p.x > this.W + 400 || p.y > this.H + 40) return { ev: 'out' };
    }
    p.rot += (p.vx > 0 ? 1 : -1) * dt * 10;
    if (!sim && p.kind !== 'pellet' && (p.t * 60 | 0) % 2 === 0) FX.trail(p.x, p.y, p.w.id === 'puffer' ? '#fff0b0' : '#ffffff');
    return null;
  }

  resolve(p, ev) {
    const w = p.w;
    if (ev.ev === 'out') return;
    if (ev.ev === 'water' && p.kind !== 'mine' && p.kind !== 'grenade') {
      FX.splash(ev.x, this.terrain.waterY, 12, this.terrain.biome.water); this.sfx('splash'); return;
    }
    if (ev.ev === 'water') { FX.splash(ev.x, this.terrain.waterY, 10, this.terrain.biome.water); FX.bubbles(ev.x, this.terrain.waterY + 4, 6); this.sfx('splash'); return; }
    const x = ev.x, y = ev.y;
    if (p.kind === 'pellet') { this.explode(x, y, w.r, w.dmg, p.owner, { small: true, push: 0.6 }); return; }
    if (p.egg) { this.explode(x, y, w.r, w.dmg, p.owner, { small: true }); return; }
    if (p.sub) { this.explode(x, y, w.subR, w.subDmg, p.owner, { small: true }); return; }
    switch (p.kind) {
      case 'cluster':
        this.explode(x, y, w.r, w.dmg, p.owner, {});
        for (let i = 0; i < w.sub; i++) { const a = -Math.PI / 2 + (i - (w.sub - 1) / 2) * 0.32 + rnd(-0.08, 0.08), s = rnd(110, 170); this.spawn({ w, kind: 'shell', sub: true, x, y: y - 4, vx: Math.cos(a) * s, vy: Math.sin(a) * s, owner: null }); }
        break;
      case 'zap': this.zap(x, y, w); break;
      default: this.explode(x, y, w.r, w.dmg, p.owner, {});
    }
  }

  explode(x, y, r, dmg, owner, o) {
    o = o || {};
    const T = this.terrain;
    const cols = T.sample(x, y, r, 12);
    T.carve(x, y, r);
    FX.explosion(x, y, r, cols, T);
    if (!o.quiet || true) this.sfx(r < 18 ? 'smallboom' : 'boom', r / 26);
    if (Save.data.settings.shake || this.demo) this.cam.shake = Math.min(14, this.cam.shake + r * 0.22);
    const reach = r * 1.3 + 4;
    for (const u of this.units) {
      if (u.drowned) continue;
      const d = dist(x, y, u.x, u.cy);
      if (d > reach) continue;
      const f = 1 - d / reach;
      if (u.alive) {
        const dm = Math.max(1, Math.round(dmg * (0.3 + 0.7 * f)));
        u.hp -= dm; u.hurtT = 0.35; u.dmgTaken += dm;
        FX.text(u.x, u.y - u.hh - 8, '-' + dm, u.team === 0 ? '#ffb3a0' : '#a8d4ff');
        if (owner && this.teams[owner.team].human && u.team !== owner.team) this.stats.dealt += dm;
        this.sfx('hurt');
      }
      let nx = u.x - x, ny = u.cy - y; const l = Math.hypot(nx, ny);
      if (l < 0.5) { nx = 0; ny = -1; } else { nx /= l; ny /= l; }
      const k = (70 + 230 * f) * (dmg / 45) * (o.push || 1);
      u.vx += nx * k; u.vy += ny * k - 70 * f; u.grounded = false;
    }
    for (let i = this.crates.length - 1; i >= 0; i--) { const c = this.crates[i]; if (dist(x, y, c.x, c.y - 6) < reach) { this.crates.splice(i, 1); FX.text(c.x, c.y - 12, 'CRATE LOST', '#ffd23f'); FX.explosion(c.x, c.y - 6, 10, ['#c98a4a', '#8a5a2a'], T); } }
    for (const p of this.projectiles) if (p.kind === 'mine' && dist(x, y, p.x, p.y) < reach && p.fuse - p.t > 0.4) { p.t = p.fuse - 0.4; }
    if (this.hooks.onBoom) this.hooks.onBoom(r);
  }

  zap(x, y, w) {
    FX.rings.push({ x, y, r: 2, max: w.zapR, t: 0, life: 0.4, c: '#bff6ff' });
    FX.rings.push({ x, y, r: 2, max: w.zapR * 0.7, t: 0, life: 0.3, c: '#ffe14d' });
    this.sfx('zap'); this.cam.shake += 4;
    for (let i = 0; i < 16; i++) { const a = rnd(0, TAU), s = rnd(80, 200); FX.add({ k: 'spark', x, y, vx: Math.cos(a) * s, vy: Math.sin(a) * s, life: rnd(0.2, 0.5) }); }
    for (const u of this.units) {
      if (!u.alive) continue;
      const d = dist(x, y, u.x, u.cy);
      if (d > w.zapR) continue;
      const dm = Math.round(w.dmg * (0.6 + 0.4 * (1 - d / w.zapR)));
      u.hp -= dm; u.hurtT = 0.6; FX.zap(x, y, u.x, u.cy); FX.text(u.x, u.y - u.hh - 8, '-' + dm, '#fff6a0');
      if (this.cur && this.teams[this.cur.team].human && u.team !== this.cur.team) this.stats.dealt += dm;
      u.vy -= 90; u.vx += Math.sign(u.x - x || 1) * 50; u.grounded = false;
    }
  }

  dropCrate() {
    const x = rnd(40, this.W - 40);
    const sy = this.terrain.surfaceY(x);
    if (sy > this.terrain.waterY - 10) return;
    const kind = Math.random() < 0.5 ? 'health' : 'weapon';
    this.crates.push({ x, y: -40, kind, landed: false, chute: true });
    if (this.hooks.onMessage && !this.demo) this.hooks.onMessage(kind === 'health' ? 'Health crate incoming!' : 'Supply crate incoming!', '#ffd23f', true);
  }
  pickCrate(c, u) {
    const team = this.teams[u.team];
    if (c.kind === 'health') { u.hp = Math.min(u.maxHp + 40, u.hp + 35); FX.text(u.x, u.y - u.hh - 10, '+35', '#7dff8a', true); }
    else {
      const opts = WEAPONS.filter((w) => w.ammo > 0);
      const w = pick(opts); team.ammo[w.id] = (team.ammo[w.id] || 0) + 1;
      FX.text(u.x, u.y - u.hh - 10, '+1 ' + w.name, '#ffd23f', true);
    }
    this.sfx('pickup');
    if (this.hooks.onHud) this.hooks.onHud();
  }

  // ---------- AI ----------
  simulate(wid, x, y, facing, aim, power, wind) {
    const w = WEAPON_BY_ID[wid];
    const sp = lerp(SPEED_MIN, SPEED_MAX, power), ax = Math.cos(aim) * facing, ay = Math.sin(aim);
    const p = { w, kind: w.kind === 'cluster' || w.kind === 'zap' ? 'shell' : w.kind, x, y, vx: ax * sp, vy: ay * sp, owner: this.cur, t: 0, fuse: w.fuse, rest: false };
    const sw = this.wind; this.wind = wind;
    let ev = null; const dt = 1 / 45;
    for (let i = 0; i < 45 * 7 && !ev; i++) ev = this.stepProjectile(p, dt, true);
    this.wind = sw;
    if (p.kind === 'drill' && ev && ev.ev === 'fuse') return ev;
    if (!ev) return { ev: 'out' };
    return ev;
  }
  scoreImpact(ev, w, self, r, dmg, zapR) {
    if (!ev || ev.ev === 'out' || ev.ev === 'water') return { s: -60, near: 1e9 };
    let s = 0, near = 1e9;
    for (const u of this.units) {
      if (!u.alive) continue;
      const d = dist(ev.x, ev.y, u.x, u.cy);
      const foe = u.team !== self.team;
      if (foe) near = Math.min(near, d);
      const reach = zapR || (r * 1.3 + 4);
      if (d > reach) continue;
      const f = 1 - d / reach, est = zapR ? dmg * (0.6 + 0.4 * f) : dmg * (0.3 + 0.7 * f);
      const kill = est >= u.hp;
      const edge = (u.y > this.terrain.waterY - 40) ? 15 : 0;
      if (foe) s += est + (kill ? 45 : 0) + edge * f;
      else s -= (u === self ? 1.6 : 1.2) * est + (kill ? 70 : 0);
    }
    if (s <= 0) s += -Math.min(near, 400) * 0.08;
    return { s, near };
  }
  *planAI() {
    const u = this.cur, team = this.teams[this.curTeam], lvl = team.ai;
    const m0 = this.muzzle(u);
    let best = { s: -1e9 };
    const foes = this.units.filter((v) => v.alive && v.team !== u.team);
    const windKnown = lvl === 0 ? this.wind * 0.3 : this.wind;
    const cands = ['cannon', 'coconut'];
    if (lvl >= 1) for (const id of ['clam', 'urchin', 'jelly', 'puffer']) if (team.ammo[id]) cands.push(id);
    if (team.ammo.shrimp && lvl >= 1) cands.push('shrimp');
    for (const wid of cands) {
      const w = WEAPON_BY_ID[wid];
      const coarse = wid !== 'cannon' && wid !== 'coconut';
      const aStep = coarse ? 0.12 : 0.07, pStep = coarse ? 0.1 : 0.05;
      for (const facing of [-1, 1]) {
        for (let aim = -1.5; aim <= 0.7; aim += aStep) {
          const mx = u.x + Math.cos(aim) * facing * 9 * u.scale, my = u.y - 6 * u.scale + Math.sin(aim) * 9 * u.scale;
          if (wid === 'shrimp') {
            const ev = this.rayCast(mx, my, Math.cos(aim) * facing, Math.sin(aim));
            const sc = this.scoreImpact(ev, w, u, w.r, w.dmg * 2.4, 0);
            if (sc.s - 4 > best.s) best = { s: sc.s - 4, wid, facing, aim, power: 1 };
            continue;
          }
          for (let pw = 0.2; pw <= 1.001; pw += pStep) {
            const ev = this.simulate(wid, mx, my, facing, aim, pw, windKnown);
            let r = w.r, dmg = w.dmg, zapR = 0;
            if (w.kind === 'zap') { zapR = w.zapR; r = 0; }
            const sc = this.scoreImpact(ev, w, u, r, dmg, zapR);
            let s = sc.s;
            if (w.kind === 'cluster' && s > 0) s += 12;
            if (w.ammo > 0) s -= 14;          // save specials for when they matter
            if (s > best.s) best = { s, wid, facing, aim, power: pw, ev };
          }
          yield 0;
        }
      }
    }
    // gull strike on the juiciest cluster when regular shots are poor
    if (team.ammo.gull && lvl >= 1 && best.s < 25 && foes.length) {
      let tgt = null, ts = -1;
      for (const f of foes) { let s = 0; for (const g of foes) if (Math.abs(g.x - f.x) < 34) s += 30; s += (100 - f.hp) * 0.2; if (s > ts) { ts = s; tgt = f; } }
      if (tgt && ts > best.s) best = { s: ts, wid: 'gull', tx: tgt.x };
    }
    // mine if an enemy is right next to us
    if (team.ammo.mine && lvl >= 1) for (const f of foes) if (Math.abs(f.x - u.x) < 26 && Math.abs(f.y - u.y) < 16 && best.s < 40) best = { s: 40, wid: 'mine', facing: Math.sign(f.x - u.x) || 1, aim: 0, power: 0.3 };
    void m0;
    return best;
  }
  rayCast(x, y, dx, dy) {
    for (let i = 0; i < 700; i++) {
      x += dx; y += dy;
      for (const u of this.units) if (u.alive && u !== this.cur && x >= u.x - u.hw && x <= u.x + u.hw && y >= u.y - u.hh && y <= u.y) return { ev: 'hit', x, y };
      if (this.terrain.solid(x, y)) return { ev: 'hit', x, y };
      if (y > this.terrain.waterY) return { ev: 'water' };
    }
    return { ev: 'out' };
  }
  aiTick(dt) {
    const A = this.ai, u = this.cur, team = this.teams[this.curTeam];
    A.t += dt;
    switch (A.phase) {
      case 'think':
        if (!A.gen) A.gen = this.planAI();
        if (!A.plan) {
          const t0 = performance.now();
          for (;;) { const r = A.gen.next(); if (r.done) { A.plan = r.value; break; } if (performance.now() - t0 > 6) break; }
        }
        if (A.plan && A.t > (this.demo ? 0.4 : 0.8)) {
          // walk toward the enemy first when there is no good shot
          if (A.plan.s < 8 && !A.walked && team.ai >= 1) {
            const foes = this.aliveUnits().filter((v) => v.team !== u.team);
            let nf = null, nd = 1e9; for (const f of foes) { const d = Math.abs(f.x - u.x); if (d < nd) { nd = d; nf = f; } }
            if (nf && nd > 60) { A.phase = 'walk'; A.t = 0; A.dir = Math.sign(nf.x - u.x); A.walked = true; break; }
          }
          A.phase = 'aim'; A.t = 0;
          const err = [[0.13, 0.12], [0.05, 0.05], [0.018, 0.022]][team.ai];
          A.aim = clamp(A.plan.aim + rnd(-err[0], err[0]), -1.55, 1.3);
          A.power = clamp(A.plan.power + rnd(-err[1], err[1]), 0.08, 1);
          if (A.plan.wid && team.ammo[A.plan.wid]) team.weapon = A.plan.wid;
          if (A.plan.facing) u.facing = A.plan.facing;
          if (this.hooks.onHud) this.hooks.onHud();
        }
        break;
      case 'walk':
        this.walk(u, A.dir, dt); u.facing = A.dir;
        if (A.t > 1.4 || !u.grounded) { u.walking = false; A.phase = 'think'; A.t = 0.4; A.gen = null; A.plan = null; }
        break;
      case 'aim': {
        if (A.plan.wid === 'gull') { if (A.t > 0.6) { this.fireAir(A.plan.tx + rnd(-8, 8) * (2 - team.ai)); A.phase = 'done'; } break; }
        u.aim += (A.aim - u.aim) * Math.min(1, dt * 6);
        if (A.t > 0.6) { A.phase = 'charge'; A.t = 0; this.power = 0.05; this.charging = false; }
        break;
      }
      case 'charge':
        this.power = Math.min(A.power, this.power + dt / 1.5);
        if (this.power >= A.power - 1e-3) { u.aim = A.aim; this.fire(A.power); A.phase = 'done'; }
        break;
      default: break;
    }
  }
  aiRetreat(dt) {
    const u = this.cur; const m = this.projectiles.find((p) => p.kind === 'mine');
    if (!m) return;
    const dir = Math.sign(u.x - m.x) || 1; u.facing = dir;
    if (u.grounded) { this.walk(u, dir, dt); if (u.walkAcc === 0 && Math.random() < 0.02) this.jump(false); }
  }

  // ---------- camera ----------
  resize(cw, ch) { this.cw = cw; this.ch = ch; }
  baseZoom() { return Math.max(1, Math.min(this.ch / VIEW_H, this.cw / 320)); }
  updateCamera(dt) {
    const c = this.cam;
    const want = this.state === 'flight' && this.focus && this.focus.w && this.focus.kind !== 'pellet' ? 0.8 : 1;
    c.dyn += (want - c.dyn) * Math.min(1, dt * (want < c.dyn ? 2.5 : 1.5));
    const z = Math.max(0.6, this.baseZoom() * c.zoomMul * c.dyn); c.z = z;
    const vw = this.cw / z, vh = this.ch / z;
    if (c.manual > 0) c.manual -= dt;
    else if (this.state !== 'intro' && this.state !== 'over') {
      let f = this.focus;
      if (this.state === 'control' || this.state === 'turnStart') f = this.cur;
      if (f && (f.alive !== undefined || f.w)) {
        c.tx = f.x; c.ty = (f.cy !== undefined ? f.cy : f.y) + vh * 0.08;
        if (this.state === 'control' && this.cur && !this.targetMode) { c.tx += Math.cos(this.cur.aim) * this.cur.facing * vw * 0.12; c.ty += -vh * 0.06; }
      }
    } else if (this.state === 'over') { const a = this.aliveUnits(); if (a.length) { c.tx = a[0].x; c.ty = a[0].cy; } }
    c.tx = clamp(c.tx, vw / 2 - 60, this.W - vw / 2 + 60);
    c.ty = clamp(c.ty, -160 + vh / 2, this.H + 10 - vh / 2);
    if (vw > this.W + 120) c.tx = this.W / 2;
    const k = this.state === 'flight' ? 6 : 4;
    c.x += (c.tx - c.x) * Math.min(1, dt * k); c.y += (c.ty - c.y) * Math.min(1, dt * k);
    c.shake = Math.max(0, c.shake - dt * 22);
  }
  pan(dxScreen, dyScreen) { const c = this.cam; c.tx -= dxScreen / c.z; c.ty -= dyScreen / c.z; c.x = c.tx; c.y = c.ty; c.manual = 3; }
  zoomBy(f) { this.cam.zoomMul = clamp(this.cam.zoomMul * f, 0.55, 1.8); }
  view() {
    const c = this.cam, z = c.z;
    const sx = c.shake > 0 ? rnd(-c.shake, c.shake) * 0.5 : 0, sy = c.shake > 0 ? rnd(-c.shake, c.shake) * 0.5 : 0;
    const ox = Math.round((c.x - this.cw / 2 / z + sx / z) * z) / z, oy = Math.round((c.y - this.ch / 2 / z + sy / z) * z) / z;
    return { x: ox, y: oy, z };
  }
  toWorld(sx, sy) { const v = this.view(); return { x: v.x + sx / v.z, y: v.y + sy / v.z }; }

  // ---------- drawing ----------
  draw(ctx) {
    const v = this.view(), z = v.z, cw = this.cw, ch = this.ch;
    this.scenery.drawSky(ctx, cw, ch, { x: v.x + cw / z / 2, y: v.y + ch / z / 2, z });
    this.scenery.drawFar(ctx, { x: v.x, y: v.y, z }, cw, ch, this.terrain.waterY);
    ctx.setTransform(z, 0, 0, z, -v.x * z, -v.y * z);
    ctx.imageSmoothingEnabled = false;
    ctx.drawImage(this.terrain.canvas, 0, 0);
    this.scenery.drawAmbient(ctx);
    // crates
    for (const c of this.crates) {
      if (c.chute) {
        ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.ellipse(c.x, c.y - 26, 11, 6, 0, Math.PI, 0); ctx.fill();
        ctx.fillStyle = '#ff4d5a'; ctx.fillRect(Math.round(c.x - 4), Math.round(c.y - 32), 8, 6);
        ctx.strokeStyle = '#22142a'; ctx.lineWidth = 0.5; ctx.beginPath(); ctx.moveTo(c.x - 11, c.y - 26); ctx.lineTo(c.x - 5, c.y - 12); ctx.moveTo(c.x + 11, c.y - 26); ctx.lineTo(c.x + 5, c.y - 12); ctx.stroke();
      }
      ctx.drawImage(Art.crate(c.kind), Math.round(c.x - 7), Math.round(c.y - 13));
    }
    // units
    for (const u of this.units) if (!u.alive && !u.drowned) ctx.drawImage(Art.grave(u.style), Math.round(u.x - 7), Math.round(u.y - 13));
    for (const u of this.units) if (u.alive) this.drawUnit(ctx, u);
    // projectiles
    for (const p of this.projectiles) {
      if (p.kind === 'pellet') { ctx.strokeStyle = '#fff6c0'; ctx.lineWidth = 1; ctx.beginPath(); ctx.moveTo(p.x, p.y); ctx.lineTo(p.x - p.vx * 0.02, p.y - p.vy * 0.02); ctx.stroke(); continue; }
      const img = Art.shot(p.sprite);
      ctx.save(); ctx.translate(Math.round(p.x), Math.round(p.y));
      if (p.kind === 'grenade' || p.kind === 'drill') ctx.rotate(Math.round(p.rot * 2) / 2);
      ctx.drawImage(img, -6, -6); ctx.restore();
      if ((p.kind === 'mine' || p.kind === 'grenade') && p.fuse) {
        const left = p.fuse - p.t; if (left < 1.2 && (p.t * 10 | 0) % 2) { ctx.fillStyle = '#ff3d3d'; ctx.fillRect(Math.round(p.x) - 1, Math.round(p.y) - 1, 2, 2); }
      }
    }
    for (const g of this.gulls) { const img = Art.gull((g.t * 6 | 0) % 2); ctx.save(); ctx.translate(Math.round(g.x), Math.round(g.y)); if (g.dir < 0) ctx.scale(-1, 1); for (let i = 0; i < 3; i++) ctx.drawImage(img, -10 - i * 16, -6 + (i % 2) * 8 - (i ? 6 : 0)); ctx.restore(); }
    FX.draw(ctx);
    // aiming guide
    if (this.state === 'control' && this.cur && !this.demo) this.drawAim(ctx);
    // water on top
    this.scenery.drawWater(ctx, v.x - 4, v.x + cw / z + 4, this.terrain.waterY, this.H + 300);
    // screen-space labels
    ctx.setTransform(1, 0, 0, 1, 0, 0);
    const toS = (wx, wy) => ({ x: (wx - v.x) * z, y: (wy - v.y) * z });
    const ui = Math.max(0.7, Math.min(1.3, ch / 720));
    if (!this.demo) for (const u of this.units) if (u.alive) this.drawTag(ctx, u, toS, ui);
    FX.drawTexts(ctx, toS, ui);
    // off-screen projectile marker
    for (const p of this.projectiles) {
      const s = toS(p.x, p.y);
      if (s.y < 0 && s.x > 0 && s.x < cw) { ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(s.x, 6); ctx.lineTo(s.x - 8, 20); ctx.lineTo(s.x + 8, 20); ctx.fill(); }
    }
    if (this.targetMode && this.pointerWorld && this.state === 'control') {
      const s = toS(this.pointerWorld.x, this.pointerWorld.y), r = 14 * ui + Math.sin(this.t * 8) * 2;
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 3; ctx.beginPath(); ctx.arc(s.x, s.y, r, 0, TAU); ctx.moveTo(s.x - r - 6, s.y); ctx.lineTo(s.x - r + 6, s.y); ctx.moveTo(s.x + r - 6, s.y); ctx.lineTo(s.x + r + 6, s.y); ctx.stroke();
    }
  }

  drawUnit(ctx, u) {
    const frame = u.walking && u.grounded ? 1 + ((u.walkT * 10 | 0) % 2) : 0;
    const blink = u.blinkT < 0, hurt = u.hurtT > 0 && (u.hurtT * 20 | 0) % 2 === 0;
    const img = Art.unitSprite(u.species, u.style, u.hat, frame, blink, hurt);
    const s = u.scale, X = Math.round(u.x), Y = Math.round(u.y);
    const bob = this.cur === u && this.state === 'control' && !u.walking ? Math.round(Math.sin(this.t * 4) * 0.5) : 0;
    ctx.save(); ctx.translate(X, Y + bob); if (u.facing < 0) ctx.scale(-1, 1);
    ctx.drawImage(img, -12 * s, -24 * s, 24 * s, 27 * s);
    // front claw
    const active = this.cur === u && (this.state === 'control' || this.state === 'turnStart') && !this.targetMode;
    const ang = active ? u.aim : 0.35;
    ctx.translate(3 * s, -6 * s); ctx.rotate(ang);
    ctx.drawImage(Art.claw(u.style), -1 * s, -4 * s, 12 * s, 9 * s);
    if (active && !this.demo) {
      const w = WEAPON_BY_ID[this.teams[u.team].weapon];
      if (w && w.kind !== 'shot' && w.kind !== 'air' && w.kind !== 'warp') ctx.drawImage(Art.shot(w.id === 'clam' ? 'clam' : w.id), 5 * s, -6 * s, 13 * s * 0.8, 13 * s * 0.8);
    }
    ctx.restore();
    if (this.cur === u && (this.state === 'control' || this.state === 'turnStart')) {
      const ay = Y - (u.hat !== 'none' ? 25 : 19) * u.scale - 19 - Math.abs(Math.sin(this.t * 5)) * 3;
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.moveTo(X - 4, ay); ctx.lineTo(X + 4, ay); ctx.lineTo(X, ay + 5); ctx.fill();
      ctx.fillStyle = u.style.ui; ctx.beginPath(); ctx.moveTo(X - 2.5, ay + 0.8); ctx.lineTo(X + 2.5, ay + 0.8); ctx.lineTo(X, ay + 3.6); ctx.fill();
    }
  }

  drawAim(ctx) {
    const u = this.cur, team = this.teams[this.curTeam];
    if (team.ai != null && !this.ai) return;
    const w = WEAPON_BY_ID[team.weapon];
    if (this.targetMode) return;
    const m = this.muzzle(u);
    // crosshair
    const cx = u.x + m.ax * 30 * u.scale, cy = u.y - 6 * u.scale + m.ay * 30 * u.scale;
    ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 1;
    ctx.strokeRect(Math.round(cx) - 2.5, Math.round(cy) - 2.5, 5, 5);
    ctx.fillStyle = u.style.ui; ctx.fillRect(Math.round(cx) - 1, Math.round(cy) - 1, 2, 2);
    // power arc
    if (this.power > 0.01 && w.kind !== 'shot' && w.kind !== 'mine') {
      const n = Math.round(this.power * 14);
      for (let i = 0; i < n; i++) {
        const d = 8 + i * 1.6 * u.scale, k = i / 14;
        ctx.fillStyle = k < 0.5 ? mixHex('#7dff8a', '#ffe14d', k * 2) : mixHex('#ffe14d', '#ff4d3d', (k - 0.5) * 2);
        const sz = 1 + Math.floor(k * 3);
        ctx.fillRect(Math.round(u.x + m.ax * d) - (sz >> 1), Math.round(u.y - 6 * u.scale + m.ay * d) - (sz >> 1), sz, sz);
      }
    }
    // trajectory guide (no wind)
    if (team.human && Save.data.settings.guide && (this.aimDrag || this.charging) && w.kind !== 'mine') {
      const lvl = this.mode === 'versus' ? 1 : Save.data.upg.aim;
      const len = [0.45, 0.7, 1.0][lvl] || 0.45;
      if (w.kind === 'shot') {
        ctx.fillStyle = 'rgba(255,255,255,0.7)';
        for (let i = 3; i < 40; i += 3) ctx.fillRect(Math.round(m.x + m.ax * i * 3) - 1, Math.round(m.y + m.ay * i * 3) - 1, 2, 2);
      } else {
        const sp = lerp(SPEED_MIN, SPEED_MAX, this.power || 0.05);
        let x = m.x, y = m.y, vx = m.ax * sp, vy = m.ay * sp; const g = G_SHOT * (w.grav != null ? w.grav : 1);
        const dt = 1 / 60;
        for (let i = 0; i < len * 60; i++) {
          vy += g * dt; x += vx * dt; y += vy * dt;
          if (this.terrain.solid(x, y)) break;
          if (i % 4 === 0) { const a = 0.95 - i / (len * 60) * 0.6; ctx.fillStyle = 'rgba(34,20,42,' + a * 0.6 + ')'; ctx.fillRect(Math.round(x) - 1, Math.round(y), 3, 2); ctx.fillStyle = 'rgba(255,255,255,' + a + ')'; ctx.fillRect(Math.round(x) - 1, Math.round(y) - 1, 2, 2); }
        }
      }
    }
  }

  drawTag(ctx, u, toS, ui) {
    const s = toS(u.x, u.y - (u.hat !== 'none' ? 25 : 19) * u.scale);
    if (s.x < -60 || s.x > this.cw + 60 || s.y < -40 || s.y > this.ch + 40) return;
    const hp = Math.max(0, Math.round(u.shownHp));
    ctx.font = Math.round(11 * ui) + 'px Fredoka, sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
    const name = u.name, isCur = this.cur === u;
    const fs = Math.round(13 * ui);
    ctx.font = '700 ' + fs + 'px Fredoka, sans-serif';
    const tw = Math.max(ctx.measureText(String(hp)).width, 18 * ui) + 10 * ui;
    const y = s.y - 4 * ui;
    // hp pill
    ctx.fillStyle = 'rgba(20,12,28,0.78)';
    this.round(ctx, s.x - tw / 2, y - fs - 3 * ui, tw, fs + 4 * ui, 5 * ui); ctx.fill();
    ctx.fillStyle = u.style.ui; ctx.fillText(String(hp), s.x, y);
    if (isCur || u.boss) {
      ctx.font = '700 ' + Math.round(11 * ui) + 'px Fredoka, sans-serif';
      ctx.lineWidth = 3; ctx.strokeStyle = 'rgba(20,12,28,0.85)'; ctx.strokeText(name, s.x, y - fs - 5 * ui);
      ctx.fillStyle = '#ffffff'; ctx.fillText(name, s.x, y - fs - 5 * ui);
    }
  }
  round(ctx, x, y, w, h, r) { ctx.beginPath(); ctx.moveTo(x + r, y); ctx.arcTo(x + w, y, x + w, y + h, r); ctx.arcTo(x + w, y + h, x, y + h, r); ctx.arcTo(x, y + h, x, y, r); ctx.arcTo(x, y, x + w, y, r); ctx.closePath(); }
}
