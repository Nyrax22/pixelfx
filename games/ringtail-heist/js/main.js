'use strict';
// ---------- boot, input and the frame loop ----------
{
  const cv = el('game');
  const game = new Game(cv);
  App.game = game;

  // ----- game events -> interface -----
  game.on('loot', () => App.updateHud());
  game.on('target', () => { App.updateHud(); App.hint('Got it! Back to the hatch.'); });
  game.on('gadgets', () => App.buildGadgetBar());
  game.on('spotted', () => App.updateHud());
  game.on('alarm', () => { el('alarm').classList.remove('hidden'); Sound.setMode('tense'); });
  game.on('alarmEnd', () => { el('alarm').classList.add('hidden'); });
  game.on('go', () => {
    const b = el('banner');
    el('bnNum').textContent = ''; el('bnIntro').textContent = '';
    el('bnTitle').textContent = 'Go!';
    b.className = 'go';
    clearTimeout(App.bannerT);
    App.bannerT = setTimeout(() => b.classList.add('hidden'), 700);
    Sound.play('go');
    SDK.gameplayStart();
  });
  game.on('hint', (t) => App.hint(t));
  game.on('tip', (k) => {
    if (Save.data.seen[k] || !TIPS[k]) return;
    Save.data.seen[k] = 1; Save.save();
    App.hint(TIPS[k], true);
  });
  game.on('win', (r) => App.onWin(r));
  game.on('caught', () => App.onCaught());

  // music follows the danger level
  let lastMood = '';
  function moodTick() {
    if (game.state !== 'play') return;
    const chase = game.alarm > 0 || game.guards.some((g) => g.state === 'chase');
    const mood = chase ? 'tense' : 'calm';
    if (mood !== lastMood) { lastMood = mood; Sound.setMode(mood); }
  }

  // ----- keyboard -----
  const MOVE = { ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1], ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0] };
  window.addEventListener('keydown', (e) => {
    Sound.init();
    const code = e.code;
    if (MOVE[code] || code === 'Space') e.preventDefault();
    App.keys.add(code);
    if (e.repeat) return;
    if (App.scr === null) {
      if (game.state === 'intro' && (MOVE[code] || code === 'Space' || code === 'Enter')) game.skipIntro();
      if (code === 'Escape' || code === 'KeyP') { App.pause(); return; }
      if (code === 'KeyM' || code === 'Tab') { e.preventDefault(); App.toggleMap(); return; }
      if (game.mapView && (MOVE[code] || code === 'Space')) { game.mapView = false; }
      if (code === 'Space' || code === 'KeyE' || code === 'KeyF') game.useGadget();
      if (code === 'KeyQ') game.cycle();
      if (code === 'KeyR') App.restart();
      const n = ['Digit1', 'Digit2', 'Digit3', 'Digit4'].indexOf(code);
      if (n >= 0) { const have = GADGETS.filter((k) => App.levelIdx >= GADGET_UNLOCK[k]); if (have[n]) game.select(have[n]); }
    } else if (App.scr === 'pause' && (code === 'Escape' || code === 'KeyP')) App.resume();
    else if (code === 'Escape') {
      if (App.scr === 'select' || App.scr === 'shop' || App.scr === 'settings') App.toTitle();
    }
  });
  window.addEventListener('keyup', (e) => App.keys.delete(e.code));
  window.addEventListener('blur', () => { App.keys.clear(); App.pause(); });
  document.addEventListener('visibilitychange', () => { if (document.hidden) App.pause(); });

  // ----- touch / mouse joystick on the canvas -----
  const joy = { active: false, id: null, ox: 0, oy: 0, dx: 0, dy: 0 };
  game.joy = joy;
  cv.addEventListener('pointerdown', (e) => {
    Sound.init();
    if (e.pointerType === 'touch' && !App.touch) { App.touch = true; el('runBtn').classList.remove('hidden'); el('kbd').classList.add('hidden'); App.buildGadgetBar(); }
    if (App.scr !== null) return;
    if (game.state === 'intro') game.skipIntro();
    if (game.mapView) { game.mapView = false; return; }
    if (joy.active) return;
    joy.active = true; joy.id = e.pointerId; joy.ox = e.clientX; joy.oy = e.clientY; joy.dx = joy.dy = 0;
    try { cv.setPointerCapture(e.pointerId); } catch (err) { /* ignore */ }
  });
  cv.addEventListener('pointermove', (e) => {
    if (!joy.active || e.pointerId !== joy.id) return;
    let dx = (e.clientX - joy.ox) / 56, dy = (e.clientY - joy.oy) / 56;
    const m = Math.hypot(dx, dy);
    if (m > 1) {
      // drag the base along so the stick never runs out of reach
      joy.ox += (dx / m) * (m - 1) * 56; joy.oy += (dy / m) * (m - 1) * 56;
      dx /= m; dy /= m;
    }
    joy.dx = dx; joy.dy = dy;
  });
  const endJoy = (e) => { if (e.pointerId === joy.id) { joy.active = false; joy.dx = joy.dy = 0; joy.id = null; } };
  cv.addEventListener('pointerup', endJoy);
  cv.addEventListener('pointercancel', endJoy);
  cv.addEventListener('contextmenu', (e) => e.preventDefault());

  // run button (hold)
  const rb = el('runBtn');
  rb.innerHTML = ICONS.run + 'Run';
  const runOn = (e) => { e.preventDefault(); App.runHeld = true; rb.classList.add('on'); Sound.init(); };
  const runOff = () => { App.runHeld = false; rb.classList.remove('on'); };
  rb.addEventListener('pointerdown', runOn);
  rb.addEventListener('pointerup', runOff);
  rb.addEventListener('pointercancel', runOff);
  rb.addEventListener('pointerleave', runOff);

  el('gadgets').addEventListener('pointerdown', (e) => {
    const b = e.target.closest('.gd');
    if (!b) return;
    e.preventDefault();
    Sound.init();
    game.skipIntro();
    game.select(b.dataset.g);
    game.useGadget();
  });

  // ----- buttons -----
  const on = (id, fn) => el(id).addEventListener('click', (e) => { Sound.init(); fn(e); });
  el('btnPause').innerHTML = ICONS.pause;
  el('btnMap').innerHTML = ICONS.map;
  on('btnPause', () => App.pause());
  on('btnMap', () => App.toggleMap());
  on('bPlay', () => {
    const un = Save.unlockedCount();
    if (Save.totalStars() === 0) App.startLevel(0, true);
    else App.toSelect(LEVELS[un - 1].district);
  });
  on('bShop', () => App.toShop('gear'));
  on('tSound', () => App.toggleSound());
  on('tSettings', () => App.toSettings());
  on('selBack', () => App.toTitle());
  el('dTabs').addEventListener('click', (e) => { const t = e.target.closest('.tab'); if (t) { Sound.init(); App.toSelect(+t.dataset.d); } });
  el('lvGrid').addEventListener('click', (e) => {
    const b = e.target.closest('.lv');
    if (!b || b.classList.contains('locked')) { if (b) Sound.play('nope'); return; }
    Sound.init();
    App.startLevel(+b.dataset.i);
  });
  on('shopBack', () => App.toTitle());
  on('stG', () => App.toShop('gear'));
  on('stH', () => App.toShop('hats'));
  el('shopBody').addEventListener('click', (e) => {
    const b = e.target.closest('button');
    if (!b || b.disabled) return;
    if (b.dataset.up) App.buyUpgrade(b.dataset.up);
    else if (b.dataset.buy) App.buyHat(b.dataset.buy);
    else if (b.dataset.eq) { Save.data.hat = b.dataset.eq; Save.save(); Sound.play('ui'); App.toShop(); }
  });
  on('pResume', () => App.resume());
  on('pRestart', () => App.restart());
  on('pMap', () => App.toSelect());
  on('pSound', () => App.toggleSound());
  on('rNext', () => { if (App.levelIdx >= LEVELS.length - 1) App.toSelect(); else App.startLevel(App.levelIdx + 1); });
  on('rReplay', () => App.startLevel(App.levelIdx));
  on('rMap', () => App.toSelect());
  on('cRevive', () => App.revive());
  on('cRetry', () => App.restart());
  on('cMap', () => App.toSelect());
  on('setBack', () => { Save.save(); App.toTitle(); });
  on('setReset', () => App.show('confirm'));
  on('cfNo', () => App.toSettings());
  on('cfYes', () => { const keep = Save.data.settings; Save.data = Save.defaults(); Save.data.settings = keep; Save.save(); App.toTitle(); });
  const slider = (id, out, key) => el(id).addEventListener('input', () => {
    el(out).textContent = el(id).value;
    Save.data.settings[key] = el(id).value / 100;
    App.applySettings();
  });
  slider('sMusic', 'oMusic', 'music');
  slider('sSfx', 'oSfx', 'sfx');
  on('sShake', () => { Save.data.settings.shake = !Save.data.settings.shake; el('sShake').classList.toggle('on', Save.data.settings.shake); App.applySettings(); });

  window.addEventListener('resize', () => { game.resize(); });

  SDK.onAdStart = () => { Sound.setMuted(true); };
  SDK.onAdEnd = () => { Sound.setMuted(App.muted); };

  // ----- frame loop -----
  let titleT = 0;
  function frame(now) {
    const dt = App.last ? Math.min(0.05, (now - App.last) / 1000) : 0.016;
    App.last = now;
    // gather movement
    let ix = 0, iy = 0;
    for (const k of App.keys) if (MOVE[k]) { ix += MOVE[k][0]; iy += MOVE[k][1]; }
    const km = Math.hypot(ix, iy);
    if (km > 0) { ix /= km; iy /= km; }
    if (joy.active) { ix = joy.dx; iy = joy.dy; }
    game.input.x = ix; game.input.y = iy;
    game.input.run = App.keys.has('ShiftLeft') || App.keys.has('ShiftRight') || App.runHeld;
    if (App.scr === null && game.state === 'intro' && (km > 0 || (joy.active && Math.hypot(joy.dx, joy.dy) > 0.3))) game.skipIntro();
    game.update(dt);
    moodTick();
    game.render();
    if (App.scr === 'title') {
      titleT += dt;
      App.drawPortrait(el('mascot'), Save.data.hat, titleT);
    }
    requestAnimationFrame(frame);
  }

  // ----- start -----
  async function boot() {
    SDK.loadingStart();
    Save.load();
    App.muted = !!Save.data.settings.muted;
    Sound.setMuted(App.muted);
    App.applySettings();
    App.syncSoundUi();
    App.toTitle();
    requestAnimationFrame(frame);
    const ld = el('loading');
    ld.style.opacity = '0';
    setTimeout(() => ld.remove(), 350);
    SDK.loadingStop();
  }
  // the SDK gets a short window; the game never waits long for it
  const fontsReady = document.fonts && document.fonts.load ? Promise.race([document.fonts.load('20px Bungee'), new Promise((r) => setTimeout(r, 1200))]) : Promise.resolve();
  Promise.all([SDK.init(1500), fontsReady]).then(() => {
    Save.load();
    boot();
  });
}
