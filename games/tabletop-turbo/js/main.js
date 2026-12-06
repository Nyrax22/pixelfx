'use strict';
// ---------- boot, loop, input, game flow ----------
const isTouchDevice = ('ontouchstart' in window) || navigator.maxTouchPoints > 0;
const isMobile = isTouchDevice && Math.min(screen.width, screen.height) < 820;

const Input = {
  keys: Object.create(null), t: { l: 0, r: 0, d: 0, i: 0, b: 0 }, touchMode: false,
  down(k) { return !!this.keys[k]; },
  read() {
    const k = this.keys, t = this.t;
    let steer = (k.ArrowRight || k.KeyD ? 1 : 0) - (k.ArrowLeft || k.KeyA ? 1 : 0) + (t.r ? 1 : 0) - (t.l ? 1 : 0);
    let throttle = k.ArrowUp || k.KeyW ? 1 : 0;
    let brake = k.ArrowDown || k.KeyS || t.b ? 1 : 0;
    let drift = !!(k.Space || k.ShiftLeft || k.ShiftRight || t.d);
    let item = !!(k.KeyE || k.KeyX || k.KeyQ || k.Enter || k.ControlLeft || k.KeyK || t.i);
    if (this.touchMode && !brake) throttle = 1;
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const gp of pads) {
      if (!gp) continue;
      const ax = gp.axes[0] || 0;
      if (Math.abs(ax) > 0.18) steer += ax;
      if (gp.buttons[14] && gp.buttons[14].pressed) steer -= 1;
      if (gp.buttons[15] && gp.buttons[15].pressed) steer += 1;
      const b = (i) => gp.buttons[i] && (gp.buttons[i].pressed || gp.buttons[i].value > 0.3);
      if (b(0) || b(7)) throttle = 1;
      if (b(1) || b(6)) brake = 1;
      if (b(2) || b(5)) drift = true;
      if (b(3) || b(4)) item = true;
      if (b(9) && !this._gpStart) { this._gpStart = true; Game.togglePause(); } else if (!b(9)) this._gpStart = false;
    }
    return { steer: clamp(steer, -1, 1), throttle, brake, drift, item };
  },
};

const Game = {
  state: 'loading', race: null, mode: 'race', trackIdx: 0, steerS: 0, timers: [], fpsAcc: 0, fpsN: 0, lowFps: 0,

  async boot() {
    const bar = $('loadbar');
    bar.style.width = '20%';
    Render.init($('game'));
    await SDK.init(3500);
    SDK.loadingStart();
    Save.load();
    bar.style.width = '45%';
    const s = Save.data.settings;
    Sound.setVol(s.sfx, s.music);
    this.applyQuality();
    this.applyTouch();
    this.bindUI();
    this.bindInput();
    await new Promise((r) => setTimeout(r, 16));
    this.trackIdx = clamp(Save.data.lastTrack || 0, 0, Save.unlockedTracks() - 1);
    this.makeAttract(this.trackIdx);
    bar.style.width = '100%';
    SDK.loadingStop();
    SDK.onAdStart = () => { Sound.setMuted(true); this.adPause = true; };
    SDK.onAdEnd = () => { Sound.setMuted(false); this.adPause = false; this.last = performance.now(); };
    if (/[?&]cover/.test(location.search)) { this.setupCover(); return; }
    this.toMenu();
    this.last = performance.now();
    requestAnimationFrame((t) => this.frame(t));
    if (document.fonts && document.fonts.load) document.fonts.load('40px "Lilita One"').catch(() => {});
  },

  bgScale() { const q = this.quality; return q === 'high' && !isMobile ? 1.25 : 1; },
  applyQuality() {
    let q = Save.data.settings.quality;
    if (q === 'auto') q = this.lowFps >= 2 ? 'low' : isMobile ? 'medium' : 'high';
    this.quality = q;
    Render.resize(q);
  },
  applyTouch() {
    const s = Save.data.settings.touch;
    Input.touchMode = s === 'on' || (s === 'auto' && (this.touchSeen || isMobile));
    document.body.classList.toggle('touch', Input.touchMode);
    $('touch').classList.toggle('hidden', !Input.touchMode);
    $('itemKey').classList.toggle('hidden', Input.touchMode);
    $('mHelp').innerHTML = Input.touchMode
      ? 'Your car drives itself. Steer with <b>◀ ▶</b>, hold <b>DRIFT</b> in turns, tap <b>ITEM</b>'
      : 'Steer <b>← →</b> &nbsp; Gas <b>↑</b> &nbsp; Brake <b>↓</b> &nbsp; Drift <b>SPACE</b> &nbsp; Item <b>E</b> &nbsp; Pause <b>ESC</b>';
  },

  makeAttract(i) {
    const def = CARS[0];
    this.race = new Race(i, { mode: 'attract', car: def, paint: def.color, bgScale: this.bgScale(), countdown: 0, laps: 999 });
    this.race.autopilot = true;
    // fast-forward a little so cars are spread out
    for (let k = 0; k < 240; k++) this.race.step(1 / 60);
    this.race.cam.z = 1;
    this.race.events.length = 0;
  },

  // staged scene for store covers + preview video (driven frame by frame from outside)
  setupCover() {
    this.state = 'cover';
    UI.hideAll();
    $('caplogo').classList.remove('hidden');
    const r = new Race(0, { mode: 'attract', car: CARS[0], paint: CARS[0].color, bgScale: 1.5, countdown: 0, laps: 999 });
    r.autopilot = true;
    const cols = ['#3db8ff', '#ffcf3a', '#ff4d3d', '#3ddc84', '#a96bff', '#ff7ac8'];
    const kinds = ['f1', 'muscle', 'hatch', 'kart', 'rocket', 'coupe'];
    r.cars.forEach((c, i) => { c.color = cols[i]; c.def = CARS.find((d) => d.kind === kinds[i]); c.st = carStats(CARS[0], null, 1.04); c.ai.skill = 0.97; });
    r.viewWorld = +(new URLSearchParams(location.search).get('w')) || 560; r.camPack = r.cars[2];
    this.race = r;
    for (let k = 0; k < 120 * (+(new URLSearchParams(location.search).get('t')) || 1.2); k++) r.step(1 / 120);
    r.cam.z = 1.12; r.events.length = 0;
    window.coverStep = (frames) => { for (let k = 0; k < frames; k++) { r.step(1 / 120); r.cam.z = 1.12; } r.events.length = 0; Render.drawRace(r); return true; };
    Render.drawRace(r);
  },

  toMenu() {
    this.state = 'menu';
    if (this.race && this.race.mode !== 'attract') { this.race.autopilot = true; this.race.laps = 999; }
    UI.hudHide();
    UI.menu();
    Sound.playMusic(-1);
    SDK.gameplayStop();
  },

  startRace(i, mode) {
    this.trackIdx = i; this.mode = mode;
    Save.data.lastTrack = i; Save.save();
    UI.hideAll();
    $('loading').classList.remove('hidden');
    $('loadbar').style.width = '60%';
    setTimeout(() => {
      const def = CARS.find((c) => c.id === Save.data.car) || CARS[0];
      let ghost = null;
      if (mode === 'trial') { try { ghost = JSON.parse(SDK.getItem('tt_ghost_' + TRACKS[i].id) || 'null'); } catch (e) { ghost = null; } }
      this.race = new Race(i, { mode, car: def, paint: UI.paintOf(def.id), upg: Save.data.upg, bgScale: this.bgScale(), ghost });
      $('loading').classList.add('hidden');
      UI.hudInit(this.race);
      this.state = 'race';
      this.resultsShown = false; this.finishAt = 0;
      this.tut = { on: !Save.data.tutorial && mode === 'race', step: 0, t: 0 };
      Sound.stopMusic();
      SDK.gameplayStart();
      this.last = performance.now();
    }, 40);
  },

  togglePause() {
    if (this.state === 'race' && !this.race.player.finished) {
      this.state = 'pause';
      $('pInfo').textContent = TRACKS[this.trackIdx].name + ' · Lap ' + clamp(this.race.player.lap, 1, this.race.laps) + '/' + this.race.laps;
      UI.show('pause');
      SDK.gameplayStop();
      Sound.engine(false, 0, 0, false, 0);
    } else if (this.state === 'pause') {
      UI.hideAll();
      this.state = 'race';
      SDK.gameplayStart();
      this.last = performance.now();
    }
  },

  // ---------- main loop ----------
  frame(now) {
    if (this.state === 'cover') return;
    requestAnimationFrame((t) => this.frame(t));
    let dt = Math.min(0.05, (now - this.last) / 1000);
    this.last = now;
    if (this.adPause) return;
    // fps watchdog for auto quality
    this.fpsAcc += dt; this.fpsN++;
    if (this.fpsAcc > 3) {
      const fps = this.fpsN / this.fpsAcc;
      if (fps < 38 && Save.data.settings.quality === 'auto' && this.quality !== 'low') { this.lowFps++; if (this.lowFps >= 2) { this.applyQuality(); } }
      this.fpsAcc = 0; this.fpsN = 0;
    }
    for (let i = this.timers.length - 1; i >= 0; i--) { const tm = this.timers[i]; tm.t -= dt; if (tm.t <= 0) { this.timers.splice(i, 1); tm.f(); } }
    const r = this.race;
    if (!r) return;
    if (this.state !== 'pause') {
      if (this.state === 'race' && r.player && !r.player.finished) {
        const inp = Input.read();
        const tgt = inp.steer;
        const rate = Math.abs(tgt) > Math.abs(this.steerS) || Math.sign(tgt) !== Math.sign(this.steerS) ? 9 : 14;
        this.steerS += clamp(tgt - this.steerS, -rate * dt, rate * dt);
        Object.assign(r.player.ctrl, inp, { steer: this.steerS });
        if (Input.down('KeyR') && (r.player.offT > 1 || r.player.stuckT > 1 || r.player.wrongT > 1)) r.resetCar(r.player);
      }
      let acc = (this.acc || 0) + dt;
      const h = 1 / 120;
      let n = 0;
      while (acc >= h && n < 8) { r.step(h); acc -= h; n++; }
      this.acc = acc;
      this.handleEvents(r);
      if (this.state === 'race') this.raceTick(r, dt);
    }
    Render.drawRace(r);
    if (this.state === 'race' || this.state === 'pause') UI.hud(r);
    if (UI.cur === 'garage') UI.garageTick(now / 1000);
    // engine audio
    if (this.state === 'race' && r.player && r.state !== 'countdown') {
      const p = r.player, sp = Math.hypot(p.vx, p.vy) / p.st.maxV;
      Sound.engine(true, clamp(sp, 0, 1.4), p.ctrl.throttle, p.boostT > 0, p.drifting ? 0.9 : p.slip / 300);
    } else if (this.state === 'race' && r.state === 'countdown') Sound.engine(true, 0.05 + (r.player.ctrl.throttle ? 0.25 : 0), r.player.ctrl.throttle, false, 0);
    else Sound.engine(false, 0, 0, false, 0);
  },

  raceTick(r, dt) {
    const p = r.player;
    // wrong way
    if (p.wrongT > 1.2 && !p.finished) { if (!this.wrongShown) { UI.banner('WRONG WAY', 'warn'); this.wrongShown = true; } }
    else if (this.wrongShown) { this.wrongShown = false; UI.banner('', ''); }
    // tutorial
    const tu = this.tut;
    if (tu && tu.on && r.state === 'race') {
      tu.t += dt;
      if (tu.step === 0 && tu.t > 0.3) { tu.step = 1; UI.hint(Input.touchMode ? 'Your car drives itself. Steer with <b>◀ ▶</b>' : 'Hold <b>↑</b> to drive, steer with <b>← →</b>', 5000); }
      if (tu.step === 1 && tu.t > 6.5) { tu.step = 2; UI.hint(Input.touchMode ? 'In a turn, hold <b>DRIFT</b> while steering. Let go for a <b>boost!</b>' : 'In a turn, hold <b>SPACE</b> while steering to drift. Let go for a <b>boost!</b>', 7000); }
    }
    if (p.finished && !this.finishAt) this.finishAt = r.clock;
    if (this.finishAt && !this.resultsShown && r.clock - this.finishAt > 2.6) { this.resultsShown = true; this.showResults(); }
  },

  handleEvents(r) {
    const ev = r.events;
    if (!ev.length) return;
    const inRace = this.state === 'race' && r.mode !== 'attract';
    const near = (c) => c && r.visible(c.x, c.y, 50);
    for (const [name, d] of ev) {
      if (!inRace) {
        if (this.state === 'results' || this.state === 'menu') continue;
      }
      const isP = d && (d.isPlayer || (d.c && d.c.isPlayer));
      switch (name) {
        case 'count': if (d > 0) { UI.banner(String(d), '', 900); Sound.sfx('count', 1); } break;
        case 'go': UI.banner('GO!', 'go', 900); Sound.sfx('count', 0); Sound.playMusic(this.trackIdx); break;
        case 'rocket': if (isP) { UI.sub('Rocket start!', 1500); Sound.sfx('rocket'); } break;
        case 'driftStart': if (isP) Sound.sfx('hop'); break;
        case 'driftLv': if (isP) Sound.sfx('driftLv', d.lv - 1); break;
        case 'driftBoost': if (isP) {
          Sound.sfx('driftBoost', d.lv); Save.data.stats.drifts++;
          if (d.lv >= 2) UI.sub(['', 'Super boost!', 'ULTRA boost!'][d.lv], 1100);
          if (this.tut && this.tut.on && this.tut.step < 4) { this.tut.step = 4; UI.hint('Nice! Longer drifts charge bigger boosts: <b style="color:#7fd8ff">blue</b> → <b style="color:#ffb02e">orange</b> → <b style="color:#e070ff">purple</b>', 5000); }
        } break;
        case 'pad': case 'turbo': if (isP) { Sound.sfx('boost'); r.shake = Math.max(r.shake, 3); } break;
        case 'jump': if (isP || near(d)) Sound.sfx('jump'); break;
        case 'land': if (isP) { Sound.sfx('land'); r.shake = Math.max(r.shake, 5); } break;
        case 'bump': if (isP) { Sound.sfx('bump', d.v); r.shake = Math.max(r.shake, Math.min(10, d.v / 40)); if (navigator.vibrate && Input.touchMode) try { navigator.vibrate(20); } catch (e) { /* no-op */ } } break;
        case 'carHit': if (d.a.isPlayer || d.b.isPlayer) { Sound.sfx('bump', d.v * 0.6); r.shake = Math.max(r.shake, 3); } break;
        case 'box': if (isP) Sound.sfx('box'); break;
        case 'itemGot': if (isP) {
          Sound.sfx('itemGot');
          if (this.tut && this.tut.on && !this.tut.item) { this.tut.item = true; UI.hint(Input.touchMode ? 'You got an item! Tap <b>ITEM</b> to use it' : 'You got an item! Press <b>E</b> to use it', 4500); }
        } break;
        case 'coin': Sound.sfx('coin'); break;
        case 'throw': if (isP || near(d)) Sound.sfx('throw'); break;
        case 'boing': if (near(d)) Sound.sfx('boing'); break;
        case 'spill': if (isP || near(d)) Sound.sfx('spill'); break;
        case 'splash': if (isP || near(d)) Sound.sfx('splash'); break;
        case 'shield': if (isP || near(d)) Sound.sfx('shield'); break;
        case 'shieldPop': if (isP || near(d)) Sound.sfx('shieldPop'); break;
        case 'spin':
          if (d.c.isPlayer) { Sound.sfx('spin'); r.shake = 8; }
          else if (near(d.c)) Sound.sfx('spin');
          if (d.by && d.by.isPlayer && !d.c.isPlayer) UI.sub('Hit ' + d.c.name + '!', 1100);
          break;
        case 'reset': if (isP) Sound.sfx('reset'); break;
        case 'lap':
          if (isP) {
            if (d.lap === r.laps) { UI.banner('FINAL LAP', 'gold', 1600); Sound.sfx('final'); }
            else { UI.sub('Lap ' + d.lap + ' · ' + fmtTime(d.lapTimes[d.lapTimes.length - 1]), 1600); Sound.sfx('lap'); }
          }
          break;
        case 'finish':
          if (isP) {
            const pl = d.place;
            if (r.mode === 'trial') { UI.banner('FINISH!', 'gold'); Sound.sfx('finish'); }
            else { UI.banner(ORD(pl) + '!', pl <= 3 ? 'gold' : '', 0); Sound.sfx(pl <= 3 ? 'finish' : 'lose'); }
            if (r.mode === 'trial' || pl <= 3) r.confetti(d.x, d.y, 90);
            UI.hint('');
            r.autopilot = true;
          }
          break;
      }
    }
    ev.length = 0;
  },

  showResults() {
    const r = this.race, p = r.player, T = TRACKS[this.trackIdx], rec = Save.track(T.id);
    const d = Save.data;
    UI.hudHide();
    UI.banner('', '');
    this.state = 'results';
    SDK.gameplayStop();
    d.stats.races++;
    let coinRows = [], earned = 0, res;
    if (r.mode === 'trial') {
      const time = p.finishTime, tg = trialTargets(this.trackIdx);
      const medal = time <= tg[0] ? 3 : time <= tg[1] ? 2 : time <= tg[2] ? 1 : 0;
      const newBest = !rec.trial || time < rec.trial;
      if (newBest) { rec.trial = time; try { SDK.setItem('tt_ghost_' + T.id, JSON.stringify(r.ghostRec)); } catch (e) { /* storage full */ } }
      const MED = [0, 60, 140, 260];
      if (medal > (rec.medal || 0)) { const c = MED[medal] - MED[rec.medal || 0]; coinRows.push(['New medal', c]); earned += c; rec.medal = medal; }
      if (medal === 3) SDK.happytime();
      res = { trial: true, time, best: rec.trial, newBest, medal, targets: tg, trackName: T.name, coinRows, earned, trackIndex: this.trackIdx };
    } else {
      const place = p.place;
      const stars = place === 1 ? 3 : place === 2 ? 2 : place === 3 ? 1 : 0;
      const before = Save.unlockedTracks();
      if (stars > rec.stars) rec.stars = stars;
      if (!rec.best || p.finishTime < rec.best) rec.best = p.finishTime;
      if (p.bestLap && (!rec.bestLap || p.bestLap < rec.bestLap)) rec.bestLap = p.bestLap;
      const placeC = Math.round(PLACE_COINS[place - 1] * (1 + this.trackIdx * 0.12));
      coinRows.push([ORD(place) + ' place', placeC]); earned += placeC;
      if (r.coinsGot) { coinRows.push(['Coins picked up', r.coinsGot * 3]); earned += r.coinsGot * 3; }
      if (place === 1) { d.stats.wins++; SDK.happytime(); }
      const order = r.order.map((c) => {
        let time = c.finished ? c.finishTime : r.t + Math.max(0, (r.laps + 1) * r.T.L - c.total) / 400;
        return { place: c.place, name: c.name, def: c.def, color: c.color, isPlayer: c.isPlayer, time };
      });
      order.sort((a, b) => a.time - b.time); order.forEach((o, i) => { o.place = i + 1; });
      res = { place, stars, order, trackName: T.name, bestLap: p.bestLap, coinRows, earned, trackIndex: this.trackIdx };
      const after = Save.unlockedTracks();
      if (after > before) this.timers.push({ t: 1.2, f: () => { Sound.sfx('unlock'); UI.toast('New track unlocked: ' + TRACKS[after - 1].name + '!', 2600); } });
    }
    d.coins += earned; d.stats.coins += earned;
    if (r.mode === 'race') d.tutorial = true;
    Save.save();
    this.lastEarned = earned;
    UI.results(res);
    Sound.playMusic(-1);
  },

  afterResults(next) {
    SDK.ad('midgame').then(() => next());
  },

  // ---------- binding ----------
  bindUI() {
    const on = (id, f) => $(id).addEventListener('click', (e) => { Sound.unlock(); f(e); });
    on('bPlay', () => { Sound.sfx('click'); UI.tracks('race'); });
    on('bTrial', () => { Sound.sfx('click'); UI.tracks('trial'); });
    on('bGarage', () => { Sound.sfx('click'); this.garageBack = 'menu'; UI.garage(); });
    on('bSettings', () => { Sound.sfx('click'); UI.settings('menu'); });
    on('mRace', () => { Sound.sfx('click'); UI.tracks('race'); });
    on('mTrial', () => { Sound.sfx('click'); UI.tracks('trial'); });
    on('tabCars', () => { Sound.sfx('click'); UI.gTab('cars'); });
    on('tabUpg', () => { Sound.sfx('click'); UI.gTab('upg'); });
    on('gAction', () => UI.garageAction());
    document.querySelectorAll('[data-back]').forEach((b) => b.addEventListener('click', () => {
      Sound.unlock(); Sound.sfx('back');
      let to = b.dataset.back;
      if (to === 'auto') to = UI.cur === 'settings' ? UI.setBack : this.garageBack || 'menu';
      if (to === 'pause') UI.show('pause');
      else if (to === 'results') UI.show('results');
      else UI.menu();
    }));
    on('pauseBtn', () => this.togglePause());
    on('pResume', () => this.togglePause());
    on('pRestart', () => { Sound.sfx('click'); this.startRace(this.trackIdx, this.mode); });
    on('pSettings', () => { Sound.sfx('click'); UI.settings('pause'); });
    on('pQuit', () => { Sound.sfx('back'); this.toMenu(); });
    on('reset', () => { if (this.race && this.race.player) this.race.resetCar(this.race.player); });
    on('rRetry', () => { Sound.sfx('click'); this.afterResults(() => this.startRace(this.trackIdx, this.mode)); });
    on('rNext', () => { Sound.sfx('click'); this.afterResults(() => this.startRace(this.trackIdx + 1, this.mode)); });
    on('rMenu', () => { Sound.sfx('back'); this.afterResults(() => this.toMenu()); });
    on('rGarage', () => { Sound.sfx('click'); this.garageBack = 'results'; UI.garage(); });
    on('rDouble', () => {
      const b = $('rDouble'); b.disabled = true;
      SDK.ad('rewarded').then((ok) => {
        if (ok) { Save.data.coins += this.lastEarned; Save.save(); Sound.sfx('buy'); UI.toast('+' + this.lastEarned + ' coins!'); b.classList.add('hidden'); }
        else { b.disabled = false; UI.toast('Ad not available right now'); }
      });
    });
    // settings
    const s = () => Save.data.settings;
    $('sMus').addEventListener('input', (e) => { s().music = e.target.value / 100; Sound.setVol(s().sfx, s().music); Save.save(); });
    $('sSfx').addEventListener('input', (e) => { s().sfx = e.target.value / 100; Sound.setVol(s().sfx, s().music); Save.save(); });
    $('sSfx').addEventListener('change', () => Sound.sfx('coin'));
    on('sShake', () => { s().shake = !s().shake; Save.save(); Sound.sfx('click'); UI.settings(UI.setBack); });
    on('sQual', () => { const o = ['auto', 'high', 'medium', 'low']; s().quality = o[(o.indexOf(s().quality) + 1) % 4]; this.lowFps = 0; Save.save(); this.applyQuality(); Sound.sfx('click'); UI.settings(UI.setBack); });
    on('sTouch', () => { const o = ['auto', 'on', 'off']; s().touch = o[(o.indexOf(s().touch) + 1) % 3]; Save.save(); this.applyTouch(); Sound.sfx('click'); UI.settings(UI.setBack); });
    window.addEventListener('resize', () => Render.resize(this.quality));
    document.addEventListener('visibilitychange', () => {
      if (document.hidden) { if (this.state === 'race') this.togglePause(); if (Sound.ctx) Sound.ctx.suspend().catch(() => {}); }
      else if (Sound.ctx && !Sound.muted) Sound.ctx.resume().catch(() => {});
    });
  },
  bindInput() {
    const block = new Set(['ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight', 'Space']);
    window.addEventListener('keydown', (e) => {
      if (block.has(e.code)) e.preventDefault();
      Sound.unlock();
      if (e.repeat) return;
      Input.keys[e.code] = true;
      if (e.code === 'Escape' || e.code === 'KeyP') this.togglePause();
      if (this.touchSeen && Save.data.settings.touch === 'auto' && !isMobile) { this.touchSeen = false; this.applyTouch(); }
    }, { passive: false });
    window.addEventListener('keyup', (e) => { Input.keys[e.code] = false; });
    window.addEventListener('blur', () => { Input.keys = Object.create(null); });
    window.addEventListener('pointerdown', (e) => {
      Sound.unlock();
      if (e.pointerType === 'touch' && !this.touchSeen) { this.touchSeen = true; this.applyTouch(); }
    });
    const map = { tL: 'l', tR: 'r', tD: 'd', tI: 'i', tB: 'b' };
    for (const id in map) {
      const el = $(id), key = map[id];
      const set = (v) => (e) => { e.preventDefault(); Input.t[key] = v; el.classList.toggle('on', !!v); if (v) { try { el.setPointerCapture(e.pointerId); } catch (er) { /* ignore */ } } };
      el.addEventListener('pointerdown', set(1));
      el.addEventListener('pointerup', set(0));
      el.addEventListener('pointercancel', set(0));
      el.addEventListener('lostpointercapture', () => { Input.t[key] = 0; el.classList.remove('on'); });
    }
    document.addEventListener('contextmenu', (e) => e.preventDefault());
    // touch: tapping the right half of the screen (outside buttons) also drifts
  },
};

Game.boot();
