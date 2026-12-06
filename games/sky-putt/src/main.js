// Sky Putt Islands: game flow, input, camera and UI.
import * as THREE from 'three';
import { generate, THEMES, cellAt, heightIn, decorAt, CUP_R, BALL_R, key } from './core/course.js';
import { makeBall, shoot, step, DT } from './core/physics.js';
import { findShot } from './core/bot.js';
import { Stage } from './render/stage.js';
import { buildCourse, updateCourse, disposeGroup } from './render/world.js';
import { BallView, AimView, Particles, SKINS, skinPreview } from './render/ball.js';
import { THEME_INFO } from './render/themes.js';
import { Audio } from './audio.js';
import { SDK, initSDK } from './sdk.js';
import * as SDKmod from './sdk.js';
import { loadSave, save } from './save.js';
import { CAREER, ENDLESS } from './data/holes.js';

const $ = (id) => document.getElementById(id);
const show = (id, on = true) => $(id).classList.toggle('hidden', !on);
const coarse = window.matchMedia && window.matchMedia('(pointer: coarse)').matches;
const WORLD_COLORS = ['linear-gradient(135deg,#4cc35a,#2f9fd8)', 'linear-gradient(135deg,#ffb04a,#e8643a)', 'linear-gradient(135deg,#7fd0ff,#4b7fd8)', 'linear-gradient(135deg,#ff7a3a,#5a2a6a)'];
const STAR_SVG = (on) => `<svg viewBox="0 0 24 24" class="${on ? 'on' : ''}"><path d="M12 2.5l2.9 6.1 6.6.8-4.9 4.6 1.3 6.6L12 17.3 6.1 20.6l1.3-6.6L2.5 9.4l6.6-.8z" fill="${on ? '#ffd23f' : '#e3e9f3'}" stroke="${on ? '#e0a400' : '#cfd8e6'}" stroke-width="1.5" stroke-linejoin="round"/></svg>`;

let S;               // save data
let stage, ballView, aim, fx;
const G = {
  mode: 'menu', state: 'idle', paused: false,
  course: null, group: null, ball: null, t: 0, acc: 0,
  strokes: 0, par: 3, label: '1', theme: null, coinsTaken: 0,
  lastRest: null, world: 0, hole: 0, scores: [],
  endless: null, timer: 0, holesSinceAd: 0, drag: null, shotsThisSession: 0,
  attract: { wait: 1.2, idx: 0 }, wallSoundT: 0, boostSound: false,
};
const cam = { target: new THREE.Vector3(), yaw: 0, yawGoal: 0, pitch: 0.8, dist: 5.2, distGoal: 5.2, overview: 0, overviewGoal: 0, intro: 0, rot: 0, look: new THREE.Vector3() };

// ---------------------------------------------------------------- boot
async function boot() {
  const bar = $('splashbar');
  bar.style.width = '45%';
  await initSDK();
  SDK.loadingStart();
  S = loadSave();
  stage = new Stage($('c'), S.quality);
  ballView = new BallView(stage.scene);
  aim = new AimView(stage.scene);
  fx = new Particles(stage.scene);
  setSkin(S.skin);
  Audio.setSfx(S.sfx); Audio.setMusic(S.music);
  bar.style.width = '80%';
  onResize();
  window.addEventListener('resize', onResize);
  bindInput();
  bindUI();
  startAttract();
  // warm up shaders before showing anything
  stage.render();
  const q = new URLSearchParams(location.search);
  bar.style.width = '100%';
  show('splash', false);
  openMenu();
  if (q.has('debug')) window.__sp = { G, S, bot: () => { const s = findShot(G.course, G.ball, G.t, { robust: true }); takeShot(s.angle, s.power); } };
  if (q.get('hole')) { const [w, h] = q.get('hole').split(',').map(Number); startCareer(w, h); }
  if (q.get('endless')) { const e = ENDLESS[+q.get('endless')]; G.mode = 'endless'; G.endless = { hearts: 3, cleared: 0, used: new Set(), coins: 0 }; beginHole({ theme: e.t, seed: e.s, diff: e.d, par: e.p, label: '1' }, null); }
  SDK.loadingStop();
  if (q.has('capture')) {
    window.__cap = {
      G, frame: (dt) => { if (window.__advance) window.__advance(dt); frame(dt); },
      menuHole: (w, h) => { G.mode = 'menu'; loadHole(holeSpec('career', w, h)); G.state = 'aim'; G.attract.wait = 999; },
      logoOnly: () => { document.querySelector('#menu .buttons').style.visibility = 'hidden'; show('corner', false); },
      hole: (w, h) => startCareer(w, h),
      plan: () => findShot(G.course, G.ball, G.t + 0.9, { robust: true }),
      aim: (a, p) => { const pp = (-0.65 + Math.sqrt(0.4225 + 1.4 * p)) / 0.7; G.drag = { x0: 0, y0: 0, x: 0, y: 0, angle: a, power: p }; show('power', true); $('powerbar').style.width = `${Math.round(pp * 100)}%`; aimPreview(a, p, pp); show('hint', false); },
      shoot: (a, p) => { G.drag = null; aim.hide(); show('power', false); takeShot(a, p); },
    };
    return;
  }
  let last = performance.now();
  const loop = (now) => {
    const dt = Math.min(0.05, (now - last) / 1000);
    last = now;
    frame(dt);
    requestAnimationFrame(loop);
  };
  requestAnimationFrame(loop);
}

function onResize() {
  stage.resize(window.innerWidth, window.innerHeight);
}

function setSkin(id) {
  const s = SKINS.find((k) => k.id === id) || SKINS[0];
  ballView.setSkin(s);
}

// ---------------------------------------------------------------- holes
function holeSpec(mode, a, b) {
  if (mode === 'career') {
    const h = CAREER[a][b];
    return { theme: THEMES[a], seed: h.s, diff: h.d, par: h.p, label: String(b + 1) };
  }
  return a;
}

function loadHole(spec) {
  if (G.group) { stage.scene.remove(G.group); disposeGroup(G.group); }
  const course = generate(spec.seed, spec.theme, spec.diff);
  G.course = course;
  G.par = spec.par;
  G.label = spec.label;
  G.group = buildCourse(course, spec.label);
  stage.scene.add(G.group);
  if (G.theme !== spec.theme) {
    stage.setTheme(spec.theme);
    if (G.mode !== 'menu' || G.theme === null) Audio.startMusic(THEME_INFO[spec.theme]);
    G.theme = spec.theme;
  }
  stage.fitShadow(course.bounds);
  G.ball = makeBall(course.tee.x, course.tee.y, course.tee.z);
  G.lastRest = { x: G.ball.x, y: G.ball.y, z: G.ball.z };
  G.t = 0; G.acc = 0; G.strokes = 0; G.coinsTaken = 0;
  ballView.mesh.position.set(G.ball.x, G.ball.y, G.ball.z);
  ballView.resetTrail();
  cam.target.set(G.ball.x, G.ball.y, G.ball.z);
  cam.yaw = cam.yawGoal = autoYaw();
  updateHud();
}

// direction toward the cup along the course, from the ball
function autoYaw() {
  const c = G.course, b = G.ball;
  const SUB = 4;
  let nd = c.dist.get(key(Math.floor(b.x * SUB), Math.floor(b.z * SUB)));
  if (!nd || nd.d === Infinity) return Math.atan2(c.cup.z - b.z, c.cup.x - b.x);
  for (let k = 0; k < 11; k++) {
    let best = nd;
    for (let a = -1; a <= 1; a++) for (let q = -1; q <= 1; q++) {
      const n = c.dist.get(key(nd.si + a, nd.sj + q));
      if (n && n.d < best.d) best = n;
    }
    if (best === nd) break;
    nd = best;
  }
  const dx = nd.x - b.x, dz = nd.z - b.z;
  if (Math.hypot(dx, dz) < 0.2) return Math.atan2(c.cup.z - b.z, c.cup.x - b.x);
  return Math.atan2(dz, dx);
}

// ---------------------------------------------------------------- attract mode (menu background)
function startAttract() {
  G.mode = 'menu';
  const themesOrder = ['meadow', 'dunes', 'frost', 'ember'];
  const th = themesOrder[G.attract.idx % 4];
  const pool = ENDLESS.filter((e) => e.t === th && e.d > 0.35 && e.d < 0.85);
  const e = pool[(G.attract.idx * 7) % pool.length];
  G.attract.idx++;
  loadHole({ theme: e.t, seed: e.s, diff: e.d, par: e.p, label: '★' });
  G.state = 'aim';
  G.attract.wait = 1.6;
  aim.hide();
}

function attractUpdate(dt) {
  const b = G.ball;
  if (b.holed || b.hazard || b.oob) {
    G.attract.wait -= dt;
    if (b.holed && G.state !== 'sinkA') { G.state = 'sinkA'; celebrate(1); }
    if (G.attract.wait < -2.2) {
      if (b.holed) startAttract();
      else { resetBall(); G.attract.wait = 1; }
    }
    return;
  }
  if (b.rest) {
    G.attract.wait -= dt;
    if (G.attract.wait <= 0) {
      const s = findShot(G.course, b, G.t + 0.05, { coarseA: 28, powers: [0.15, 0.25, 0.38, 0.52, 0.68, 0.85, 1.0] });
      const a = s.angle + (Math.random() - 0.5) * 0.03;
      shoot(b, a, s.power * (1 + (Math.random() - 0.5) * 0.05));
      Audio.play('putt', s.power * 0.6);
      G.attract.wait = 1.8;
    }
  }
}

// ---------------------------------------------------------------- game modes
function startCareer(w, h) {
  G.mode = 'career';
  G.world = w; G.hole = h;
  if (h === 0) G.scores = [];
  beginHole(holeSpec('career', w, h), h === 0 ? THEME_INFO[THEMES[w]].name : null);
}

function startEndless() {
  G.mode = 'endless';
  G.endless = { hearts: 3, cleared: 0, used: new Set(), coins: 0, best: S.endlessBest };
  nextEndless();
}
function nextEndless() {
  const n = G.endless.cleared;
  const theme = THEMES[Math.floor(n / 3) % 4];
  const target = Math.min(1, 0.15 + n * 0.045);
  const pool = ENDLESS.filter((e) => e.t === theme && !G.endless.used.has(e.s));
  pool.sort((a, b) => Math.abs(a.d - target) - Math.abs(b.d - target));
  const pick = pool[Math.floor(Math.random() * Math.min(3, pool.length))] || ENDLESS[Math.floor(Math.random() * ENDLESS.length)];
  G.endless.used.add(pick.s);
  beginHole({ theme: pick.t, seed: pick.s, diff: pick.d, par: pick.p, label: String(n + 1) }, n % 3 === 0 ? THEME_INFO[theme].name : null);
}

function beginHole(spec, subtitle) {
  hideOverlays();
  loadHole(spec);
  show('hud'); show('corner', false);
  show('h-hearts', G.mode === 'endless');
  G.state = 'intro';
  G.timer = 0;
  cam.intro = 1;
  cam.overview = 0; cam.overviewGoal = 0;
  aim.hide();
  const holeTxt = G.mode === 'endless' ? `Island ${spec.label}` : `Hole ${spec.label}`;
  banner(holeTxt, `${subtitle ? subtitle + ' · ' : ''}Par ${spec.par}`, 2.1);
  Audio.play('whoosh');
  show('hint', false);
}

function endIntro() {
  if (G.state !== 'intro') return;
  G.state = 'aim';
  SDK.gameplayStart();
  if (G.shotsThisSession < 2 || !S.tut) showHint();
}
function showHint() {
  $('hint').textContent = coarse ? 'Drag anywhere to aim · release to putt' : 'Click & drag anywhere to aim · release to putt';
  show('hint', true);
}

function resetBall() {
  const r = G.lastRest;
  const b = makeBall(r.x, r.y - BALL_R, r.z);
  G.ball = b;
  ballView.resetTrail();
  fx.burst(b.x, b.y, b.z, 14, { colors: [0xffffff, 0xeef6ff], speed: 1.2, up: 1.2, life: 0.6, size: 0.06, gravity: -1, drag: 3 });
  Audio.play('poof');
}

// ---------------------------------------------------------------- frame
function frame(dt) {
  if (!G.paused && !SDKmod.adPlaying) {
    if (G.state !== 'result') {
      G.acc += dt;
      let n = 0;
      while (G.acc >= DT && n < 12) {
        if (G.state === 'aim' || G.state === 'rolling' || G.state === 'intro' || G.mode === 'menu') step(G.course, G.ball, G.t, onEvent);
        G.t += DT; G.acc -= DT; n++;
      }
      if (n >= 12) G.acc = 0;
    }
    if (G.mode === 'menu') attractUpdate(dt);
    else gameUpdate(dt);
    updateCourse(G.group, G.t, dt, G.ball);
    fx.update(dt);
  }
  updateCamera(dt);
  // ball visuals
  const b = G.ball;
  if (b) {
    const c = cellAt(G.course, b.x, b.z);
    let gy = null;
    if (c) gy = c.hazard ? null : heightIn(c, b.x, b.z);
    else { const dc = decorAt(G.course, b.x, b.z); if (dc) gy = dc.y; }
    if (G.state === 'sink') gy = null;
    ballView.update(b, dt, gy, stage.camera);
    if ((G.state === 'aim') && b.rest && !G.drag && G.mode !== 'menu') aim.showIdle(b, stage.time);
  }
  stage.focus.copy(cam.target);
  stage.update(dt);
  stage.render();
}

function gameUpdate(dt) {
  const b = G.ball;
  G.timer += dt;
  if (G.state === 'intro') {
    if (G.timer > 0.9) cam.intro = Math.max(0, cam.intro - dt * 0.9);
    if (cam.intro <= 0) endIntro();
    return;
  }
  if (G.state === 'aim' && !b.rest && Math.hypot(b.vx, b.vz) > 0.3) {
    // pushed by an obstacle while waiting
    G.drag = null; aim.hide(); show('power', false);
    G.state = 'rolling';
  }
  if (G.state === 'rolling') {
    checkCoins();
    const c = cellAt(G.course, b.x, b.z);
    if (c && c.surf === 'sand' && b.grounded && Math.random() < Math.hypot(b.vx, b.vz) * dt * 6) fx.burst(b.x, b.y - 0.08, b.z, 2, { colors: [THEME_INFO[G.course.theme].sand], speed: 0.6, up: 0.8, life: 0.4, size: 0.025, gravity: 4 });
    const onBoost = c && c.surf === 'boost' && b.grounded;
    if (onBoost && !G.boostSound) { Audio.play('whoosh'); fx.burst(b.x, b.y - 0.05, b.z, 6, { colors: [THEME_INFO[G.course.theme].boost, 0xffffff], speed: 1, up: 1, life: 0.4, size: 0.03 }); }
    G.boostSound = onBoost;
    if (b.holed) { startSink(); return; }
    if (b.hazard || b.oob) { penalty(b.hazard ? 'hazard' : 'oob'); return; }
    if (b.rest) {
      G.timer2 = (G.timer2 || 0) + dt;
      if (G.timer2 > 0.2) { G.timer2 = 0; onRest(); }
    } else G.timer2 = 0;
  } else if (G.state === 'sink') {
    const u = Math.min(1, G.timer / 0.35);
    const cp = G.course.cup;
    b.x += (cp.x - b.x) * Math.min(1, dt * 14);
    b.z += (cp.z - b.z) * Math.min(1, dt * 14);
    b.y = cp.y + BALL_R - u * 0.2;
    if (G.timer > 1.25) finishHole(false);
  } else if (G.state === 'penalty') {
    if (G.timer > 1.0) {
      G.strokes++;
      updateHud();
      resetBall();
      if (G.strokes >= maxStrokes()) { finishHole(true); return; }
      G.state = 'aim';
      cam.yawGoal = autoYaw();
    }
  }
}

function maxStrokes() { return Math.min(10, G.par + 5); }

function onRest() {
  const b = G.ball;
  G.lastRest = { x: b.x, y: b.y, z: b.z };
  if (G.strokes >= maxStrokes()) { toast('Out of strokes — picked up'); finishHole(true); return; }
  G.state = 'aim';
  cam.yawGoal = autoYaw();
}

function penalty(kind) {
  const b = G.ball;
  G.state = 'penalty';
  G.timer = 0;
  if (kind === 'hazard') {
    const lava = G.course.theme === 'ember';
    if (lava) {
      Audio.play('sizzle');
      fx.burst(b.x, b.y, b.z, 22, { colors: [0xff6a1a, 0xffc040, 0xff3d1a], speed: 1.4, up: 3, life: 0.8, size: 0.04 });
      fx.burst(b.x, b.y, b.z, 10, { colors: [0x444444, 0x666666], speed: 0.5, up: 0.8, life: 1.2, size: 0.07, gravity: -1.5, drag: 2 });
      toast('Melted in lava! +1');
    } else {
      Audio.play('splash');
      fx.burst(b.x, b.y, b.z, 26, { colors: [0x7fd8ff, 0xffffff, 0x3fb6e8], speed: 1.3, up: 3.2, life: 0.8, size: 0.035 });
      toast('Splash! Water hazard +1');
    }
    b.y -= 0.3;
  } else {
    if (b.decor) { Audio.play('poof'); fx.burst(b.x, b.y, b.z, 12, { colors: [0xffffff], speed: 1, up: 1, life: 0.5, size: 0.05, gravity: -1 }); }
    else Audio.play('fall');
    toast('Out of bounds +1');
  }
}

function startSink() {
  G.state = 'sink';
  G.timer = 0;
  Audio.play('cup');
  const d = G.strokes - G.par;
  celebrate(G.strokes === 1 ? 3 : d <= -2 ? 2 : d <= -1 ? 1 : 0);
}

function celebrate(level) {
  const cp = G.course.cup;
  const T = THEME_INFO[G.course.theme];
  setTimeout(() => {
    fx.burst(cp.x, cp.y + 0.1, cp.z, 26 + level * 22, { colors: [0xff5a4e, 0xffd23f, 0x38d39f, 0x3d9cf5, 0xffffff, T.flag], speed: 1.8 + level * 0.5, up: 3.6 + level * 0.6, life: 1.6, size: 0.045, gravity: 3.2, drag: 1.4, flat: true });
    if (G.mode !== 'menu') Audio.play('fanfare', level);
  }, 220);
}

function checkCoins() {
  const b = G.ball;
  for (const c of G.group.userData.dyn.coins) {
    const u = c.userData;
    if (u.taken) continue;
    if (Math.hypot(b.x - u.coin.x, b.z - u.coin.z) < 0.28 && Math.abs(b.y - (u.coin.y + 0.12)) < 0.45) {
      u.taken = true; u.t = 0;
      G.coinsTaken++;
      Audio.play('coin');
      fx.burst(u.coin.x, u.coin.y + 0.25, u.coin.z, 12, { colors: [0xffd23f, 0xfff1a8, 0xffffff], speed: 1.2, up: 1.6, life: 0.6, size: 0.03, gravity: 2 });
      updateHud();
    }
  }
}

function onEvent(kind, v, x, z) {
  if (G.mode === 'menu' && kind !== 'bumper' && kind !== 'cup') { if (kind === 'wall' && v > 1.5 && G.wallSoundT <= 0) Audio.play('wall', v * 0.5); return; }
  if (kind === 'wall' || kind === 'spinner' || kind === 'slider' || kind === 'windmill') {
    if (v > 0.35) Audio.play(kind, v);
    if (v > 3) fx.burst(G.ball.x, G.ball.y, G.ball.z, 4, { colors: [0xffffff], speed: 0.8, up: 0.6, life: 0.3, size: 0.02 });
  } else if (kind === 'bumper') {
    Audio.play('bumper', v);
    for (const g of G.group.userData.dyn.bumpers) if (Math.hypot(g.userData.o.x - x, g.userData.o.z - z) < 0.01) g.userData.pulse = 1;
    fx.burst(G.ball.x, G.ball.y, G.ball.z, 8, { colors: [0xffd23f, 0xffffff], speed: 1.6, up: 1, life: 0.4, size: 0.03 });
  } else if (kind === 'land') {
    Audio.play('land', v);
    if (v > 2) fx.burst(x, G.ball.y - 0.08, z, 6, { colors: [0xffffff, THEME_INFO[G.course.theme].turfA], speed: 0.8, up: 0.8, life: 0.4, size: 0.03 });
  }
}

// ---------------------------------------------------------------- results
function scoreName(strokes, par, picked) {
  if (picked) return ['Picked Up', '#8a96b0'];
  if (strokes === 1) return ['Hole in One!', '#ff5a4e'];
  const d = strokes - par;
  if (d <= -3) return ['Albatross!', '#7a5cff'];
  if (d === -2) return ['Eagle!', '#ff8a1f'];
  if (d === -1) return ['Birdie!', '#1d9e6e'];
  if (d === 0) return ['Par', '#2c7be5'];
  if (d === 1) return ['Bogey', '#5a6a8a'];
  if (d === 2) return ['Double Bogey', '#5a6a8a'];
  return ['Triple Bogey+', '#5a6a8a'];
}

function finishHole(picked) {
  G.state = 'result';
  SDK.gameplayStop();
  const strokes = picked ? maxStrokes() : G.strokes;
  const d = strokes - G.par;
  const [name, color] = scoreName(strokes, G.par, picked);
  const stars = picked ? 1 : d <= 0 ? 3 : d === 1 ? 2 : 1;
  const coins = 5 + Math.max(0, -d) * 10 + (strokes === 1 && !picked ? 25 : 0) + G.coinsTaken * 5;
  S.coins += coins;
  S.totalHoles++;
  if (strokes === 1 && !picked) { S.aces++; SDK.happytime(); }
  if (G.shotsThisSession >= 1) S.tut = true;
  G.holesSinceAd++;
  let extra = '';
  let primary = 'Next hole', secondary = 'Retry';
  if (G.mode === 'career') {
    const k = `${G.world}-${G.hole}`;
    const prev = S.holes[k];
    S.holes[k] = { best: prev ? Math.min(prev.best, strokes) : strokes, stars: Math.max(prev ? prev.stars : 0, stars) };
    G.scores[G.hole] = { par: G.par, strokes };
    if (G.hole === 8) primary = 'Scorecard';
  } else if (G.mode === 'endless') {
    const E = G.endless;
    let delta = 0;
    if (picked) delta = -2;
    else if (d > 0) delta = -d;
    else if (d < 0) delta = 1;
    E.hearts = Math.max(0, Math.min(5, E.hearts + delta));
    E.cleared++;
    E.coins += coins;
    if (E.cleared > S.endlessBest) S.endlessBest = E.cleared;
    extra = `<p style="margin:0 0 10px">${delta > 0 ? '+1 heart for going under par!' : delta < 0 ? `Lost ${-delta} heart${delta < -1 ? 's' : ''}.` : 'Right on par, hearts kept.'}</p><div class="hearts" style="font-size:28px;margin-bottom:10px">${heartsStr(E.hearts)}</div>`;
    primary = E.hearts > 0 ? 'Next island' : 'See results';
    secondary = null;
  }
  save();
  const T = THEME_INFO[G.course.theme];
  const p = $('r-panel');
  p.innerHTML = `
    <div class="score-name" style="color:${color}">${name}</div>
    <p style="margin:0">${G.mode === 'endless' ? 'Island' : 'Hole'} ${G.label} · ${T.name}</p>
    <div class="stars">${[0, 1, 2].map((k) => STAR_SVG(k < stars)).join('')}</div>
    <div class="stats">
      <div class="stat"><b>${strokes}</b><small>strokes</small></div>
      <div class="stat"><b>${G.par}</b><small>par</small></div>
      <div class="stat"><b style="display:flex;align-items:center;justify-content:center;gap:6px"><span class="coin"></span>+${coins}</b><small>coins</small></div>
    </div>
    ${extra}
    <div class="actions">
      ${secondary ? `<button class="btn white" id="r-retry">${secondary}</button>` : ''}
      <button class="btn" id="r-next">${primary}</button>
    </div>
    ${SDK.available ? `<div style="margin-top:14px"><button class="btn mint small" id="r-double">Watch ad: double coins</button></div>` : ''}`;
  p.querySelectorAll('.stars svg').forEach((s, k) => (s.style.animationDelay = `${0.15 + k * 0.15}s`));
  setTimeout(() => { show('result'); show('hud', false); Audio.play(stars === 3 ? 'click' : 'tick'); }, 150);
  $('r-next').onclick = () => { Audio.play('click'); afterAd(() => nextFromResult()); };
  if ($('r-retry')) $('r-retry').onclick = () => { Audio.play('click'); retryHole(); };
  if ($('r-double')) $('r-double').onclick = () => {
    const btn = $('r-double');
    btn.disabled = true;
    SDK.rewarded({
      start: () => Audio.setMuted(true), end: () => Audio.setMuted(false),
      reward: () => { S.coins += coins; save(); btn.textContent = `+${coins} bonus coins!`; Audio.play('buy'); updateHud(); },
      fail: () => { btn.textContent = 'No ad available right now'; },
    });
  };
}

function afterAd(cb) {
  if (G.holesSinceAd >= 3 && SDK.available) {
    G.holesSinceAd = 0;
    SDK.midgame({ start: () => Audio.setMuted(true), end: () => Audio.setMuted(false), done: cb });
  } else cb();
}

function retryHole() {
  if (G.mode === 'career') startCareer(G.world, G.hole);
}

function nextFromResult() {
  if (G.mode === 'career') {
    if (G.hole < 8) startCareer(G.world, G.hole + 1);
    else worldSummary();
  } else if (G.mode === 'endless') {
    if (G.endless.hearts > 0) nextEndless();
    else endlessSummary();
  }
}

function worldSummary() {
  hideOverlays();
  const w = G.world;
  const T = THEME_INFO[THEMES[w]];
  let tp = 0, ts = 0, stars = 0;
  const rows = G.scores.map((s, h) => {
    tp += s.par; ts += s.strokes;
    const st = (S.holes[`${w}-${h}`] || {}).stars || 0;
    stars += st;
    const d = s.strokes - s.par;
    return `<tr><td>${h + 1}</td><td>${s.par}</td><td class="${d < 0 ? 'under' : d > 0 ? 'over' : ''}">${s.strokes}</td></tr>`;
  }).join('');
  const d = ts - tp;
  SDK.happytime();
  const hasNext = w < 3;
  $('s-panel').innerHTML = `
    <h2>${T.name} complete!</h2>
    <p>${d < 0 ? `${-d} under par. Superb putting!` : d === 0 ? 'Even par. Rock solid.' : `${d} over par. The next island awaits!`}</p>
    <table class="card"><tr><th>Hole</th><th>Par</th><th>Strokes</th></tr>${rows}
    <tr><th>Total</th><th>${tp}</th><th class="${d < 0 ? 'under' : d > 0 ? 'over' : ''}">${ts}</th></tr></table>
    <div class="actions">
      <button class="btn white" id="s-menu">Islands</button>
      ${hasNext ? `<button class="btn" id="s-next">Next island</button>` : `<button class="btn" id="s-next">Play Endless</button>`}
    </div>`;
  show('summary');
  celebrateScreen();
  $('s-menu').onclick = () => { Audio.play('click'); openMenu(); openWorlds(); };
  $('s-next').onclick = () => { Audio.play('click'); hasNext ? startCareer(w + 1, 0) : startEndless(); };
}

function endlessSummary() {
  hideOverlays();
  const E = G.endless;
  const best = E.cleared >= S.endlessBest;
  $('s-panel').innerHTML = `
    <h2>Out of hearts!</h2>
    <p>You cleared <b>${E.cleared}</b> island${E.cleared === 1 ? '' : 's'}${best && E.cleared > 0 ? ' — a new best!' : `. Best: ${S.endlessBest}`}</p>
    <div class="stats"><div class="stat"><b>${E.cleared}</b><small>islands</small></div><div class="stat"><b>${S.endlessBest}</b><small>best</small></div><div class="stat"><b style="display:flex;align-items:center;justify-content:center;gap:6px"><span class="coin"></span>${E.coins}</b><small>earned</small></div></div>
    <div class="actions"><button class="btn white" id="s-menu">Menu</button><button class="btn" id="s-next">Try again</button></div>`;
  show('summary');
  Audio.play('sad');
  $('s-menu').onclick = () => { Audio.play('click'); openMenu(); };
  $('s-next').onclick = () => { Audio.play('click'); startEndless(); };
}

function celebrateScreen() {
  const cp = G.course.cup;
  for (let k = 0; k < 3; k++) setTimeout(() => fx.burst(cp.x, cp.y + 0.2, cp.z, 40, { colors: [0xff5a4e, 0xffd23f, 0x38d39f, 0x3d9cf5, 0xffffff], speed: 2.4, up: 4, life: 1.8, size: 0.05, gravity: 3, flat: true }), k * 300);
  Audio.play('fanfare', 2);
}

// ---------------------------------------------------------------- menus
function hideOverlays() {
  ['worlds', 'pause', 'result', 'summary', 'shop', 'menu', 'banner'].forEach((id) => show(id, false));
}

function openMenu() {
  hideOverlays();
  G.paused = false;
  SDK.gameplayStop();
  show('hud', false);
  show('menu');
  show('corner');
  updateCoins();
  if (G.mode !== 'menu') {
    G.theme = G.theme; // keep music running
    startAttract();
  }
}

function worldUnlocked(w) {
  if (w === 0) return true;
  for (let h = 0; h < 9; h++) if (!S.holes[`${w - 1}-${h}`]) return false;
  return true;
}
function holeUnlocked(w, h) {
  return worldUnlocked(w) && (h === 0 || !!S.holes[`${w}-${h - 1}`]);
}

function islandSvg(w) {
  const tops = ['#5cc94a', '#8cc85a', '#f3f9ff', '#7f62d1'];
  const rock = ['#9b6a45', '#c8743f', '#8d9bb0', '#3a3040'];
  return `<svg class="isle" viewBox="0 0 58 44"><ellipse cx="29" cy="15" rx="26" ry="9" fill="${tops[w]}"/><path d="M3 15 Q29 30 55 15 L44 24 L34 42 L27 30 L18 36 L12 22 Z" fill="${rock[w]}"/><ellipse cx="29" cy="13" rx="26" ry="8" fill="${tops[w]}"/><rect x="36" y="2" width="2" height="12" fill="#fff"/><path d="M38 2 l9 3 -9 3z" fill="#ff5a4e"/></svg>`;
}

function openWorlds(selected = null) {
  hideOverlays();
  show('corner');
  show('worlds');
  const body = $('w-body');
  if (selected === null) {
    $('w-title').textContent = 'Choose an island';
    $('w-sub').textContent = 'Finish every hole on an island to unlock the next.';
    body.innerHTML = `<div class="worlds">${THEMES.map((t, w) => {
      const T = THEME_INFO[t];
      const un = worldUnlocked(w);
      let st = 0, done = 0;
      for (let h = 0; h < 9; h++) { const r = S.holes[`${w}-${h}`]; if (r) { st += r.stars; done++; } }
      return `<button class="wcard ${un ? '' : 'locked'}" data-w="${w}" style="background:${WORLD_COLORS[w]}">${un ? islandSvg(w) : '<span class="lock">Locked</span>'}<b>${T.name}</b><span>${done}/9 holes · ★ ${st}/27</span></button>`;
    }).join('')}</div>`;
    body.querySelectorAll('.wcard').forEach((el) => {
      el.onclick = () => {
        const w = +el.dataset.w;
        if (!worldUnlocked(w)) { Audio.play('deny'); toast('Finish the previous island first'); return; }
        Audio.play('click');
        openWorlds(w);
      };
    });
  } else {
    const w = selected;
    $('w-title').textContent = THEME_INFO[THEMES[w]].name;
    $('w-sub').textContent = 'Pick a hole. Par or better earns three stars.';
    let next = -1;
    for (let h = 0; h < 9; h++) if (holeUnlocked(w, h) && !S.holes[`${w}-${h}`]) { next = h; break; }
    body.innerHTML = `<div class="holes">${CAREER[w].map((hd, h) => {
      const r = S.holes[`${w}-${h}`];
      const un = holeUnlocked(w, h);
      const st = r ? r.stars : 0;
      return `<button class="hcell ${un ? '' : 'locked'} ${h === next ? 'next' : ''}" data-h="${h}">${h + 1}<small>Par ${hd.p}${r ? ` · best ${r.best}` : ''}</small><div class="st">${[0, 1, 2].map((k) => (k < st ? '<i>★</i>' : '★')).join('')}</div></button>`;
    }).join('')}</div><div class="actions"><button class="btn white small" id="w-back">All islands</button>${next >= 0 ? `<button class="btn small" id="w-go">Play hole ${next + 1}</button>` : ''}</div>`;
    body.querySelectorAll('.hcell').forEach((el) => {
      el.onclick = () => {
        const h = +el.dataset.h;
        if (!holeUnlocked(w, h)) { Audio.play('deny'); return; }
        Audio.play('click');
        G.scores = [];
        startCareer(w, h);
      };
    });
    $('w-back').onclick = () => { Audio.play('back'); openWorlds(); };
    if ($('w-go')) $('w-go').onclick = () => { Audio.play('click'); G.scores = []; startCareer(w, next); };
  }
}

function openShop() {
  hideOverlays();
  show('shop');
  show('corner');
  renderShop();
}
const previews = {};
function renderShop() {
  $('shop-coins').textContent = S.coins;
  $('shop-grid').innerHTML = SKINS.map((s) => {
    const owned = S.owned.includes(s.id);
    const sel = S.skin === s.id;
    if (!previews[s.id]) previews[s.id] = skinPreview(s, 96);
    return `<button class="item ${sel ? 'sel' : ''} ${!owned && S.coins < s.price ? 'cant' : ''}" data-id="${s.id}"><img src="${previews[s.id]}" alt=""><span>${s.name}</span>${owned ? `<span class="tag">${sel ? 'Equipped' : 'Owned'}</span>` : `<span class="price"><span class="coin"></span>${s.price}</span>`}</button>`;
  }).join('');
  $('shop-grid').querySelectorAll('.item').forEach((el) => {
    el.onclick = () => {
      const s = SKINS.find((k) => k.id === el.dataset.id);
      if (S.owned.includes(s.id)) { S.skin = s.id; Audio.play('click'); }
      else if (S.coins >= s.price) { S.coins -= s.price; S.owned.push(s.id); S.skin = s.id; Audio.play('buy'); toast(`${s.name} unlocked!`); }
      else { Audio.play('deny'); toast(`You need ${s.price - S.coins} more coins`); return; }
      save(); setSkin(S.skin); renderShop(); updateCoins();
    };
  });
}

function updateCoins() { $('coins').textContent = S.coins; $('h-coins').textContent = S.coins; }
function heartsStr(n) { return '♥'.repeat(n) + '<span style="color:#d5dcea">' + '♥'.repeat(Math.max(0, 5 - n)) + '</span>'; }

function updateHud() {
  $('h-hole').textContent = G.mode === 'endless' ? `Island ${G.label}` : `Hole ${G.label}`;
  $('h-par').textContent = G.mode === 'career' ? `${THEME_INFO[G.course.theme].name} · Par ${G.par}` : `Par ${G.par}`;
  $('h-strokes').textContent = G.strokes;
  $('h-coins').textContent = S.coins + G.coinsTaken * 5;
  if (G.mode === 'endless' && G.endless) $('h-heartv').innerHTML = heartsStr(G.endless.hearts);
}

let bannerTimer = null;
function banner(a, b, dur) {
  const el = $('banner');
  el.innerHTML = `<div class="b1 pop">${a}</div>${b ? `<div class="b2 pop" style="animation-delay:.12s"><span>${b}</span></div>` : ''}`;
  show('banner');
  clearTimeout(bannerTimer);
  bannerTimer = setTimeout(() => { el.firstChild && el.querySelectorAll('div').forEach((d) => d.classList.add('fadeout')); setTimeout(() => show('banner', false), 400); }, dur * 1000);
}
function toast(msg) {
  const el = document.createElement('div');
  el.textContent = msg;
  el.className = 'pop';
  $('toast').appendChild(el);
  setTimeout(() => { el.classList.add('fadeout'); setTimeout(() => el.remove(), 400); }, 1700);
}

function pause(on) {
  if (G.mode === 'menu' || G.state === 'result') return;
  G.paused = on;
  show('pause', on);
  if (on) { SDK.gameplayStop(); G.drag = null; aim.hide(); show('power', false); $('p-restart').classList.toggle('hidden', G.mode !== 'career'); $('p-quality').textContent = `Graphics: ${S.quality === 'high' ? 'High' : 'Fast'}`; }
  else if (G.state !== 'intro') SDK.gameplayStart();
}

function bindUI() {
  const click = (id, f) => $(id).addEventListener('click', (e) => { Audio.unlock(); f(e); });
  click('b-play', () => { Audio.play('click'); openWorlds(); });
  click('b-endless', () => { Audio.play('click'); startEndless(); });
  click('b-shop', () => { Audio.play('click'); openShop(); });
  click('w-close', () => { Audio.play('back'); openMenu(); });
  click('shop-close', () => { Audio.play('back'); openMenu(); });
  click('b-pause', () => { Audio.play('click'); pause(true); });
  click('p-resume', () => { Audio.play('click'); pause(false); });
  click('p-restart', () => { Audio.play('click'); G.paused = false; show('pause', false); retryHole(); });
  click('p-menu', () => { Audio.play('back'); G.paused = false; openMenu(); });
  click('p-quality', () => {
    S.quality = S.quality === 'high' ? 'low' : 'high';
    stage.setQuality(S.quality); onResize(); save();
    $('p-quality').textContent = `Graphics: ${S.quality === 'high' ? 'High' : 'Fast'}`;
  });
  click('b-map', () => { Audio.play('click'); cam.overviewGoal = cam.overviewGoal ? 0 : 1; });
  const sfxBtn = $('b-sfx'), musBtn = $('b-music');
  const syncToggles = () => { sfxBtn.classList.toggle('off', !S.sfx); musBtn.classList.toggle('off', !S.music); };
  syncToggles();
  click('b-sfx', () => { S.sfx = !S.sfx; Audio.setSfx(S.sfx); syncToggles(); save(); Audio.play('click'); });
  click('b-music', () => { S.music = !S.music; Audio.setMusic(S.music); syncToggles(); save(); });
  for (const [id, dir] of [['b-rotl', 1], ['b-rotr', -1]]) {
    const el = $(id);
    el.addEventListener('pointerdown', (e) => { e.stopPropagation(); cam.rot = dir; });
    const up = () => { cam.rot = 0; };
    el.addEventListener('pointerup', up); el.addEventListener('pointerleave', up); el.addEventListener('pointercancel', up);
  }
  document.addEventListener('visibilitychange', () => {
    if (document.hidden) { Audio.suspend(); if (G.mode !== 'menu' && G.state !== 'result') pause(true); }
    else Audio.resume();
  });
  // first interaction anywhere unlocks audio and starts music
  const first = () => {
    Audio.unlock();
    if (G.theme) Audio.startMusic(THEME_INFO[G.theme]);
    window.removeEventListener('pointerdown', first);
    window.removeEventListener('keydown', first);
  };
  window.addEventListener('pointerdown', first);
  window.addEventListener('keydown', first);
}

// ---------------------------------------------------------------- input
const pointers = new Map();
let pinch = null;
function bindInput() {
  const cv = $('c');
  cv.addEventListener('contextmenu', (e) => e.preventDefault());
  cv.addEventListener('pointerdown', (e) => {
    cv.setPointerCapture && cv.setPointerCapture(e.pointerId);
    pointers.set(e.pointerId, { x: e.clientX, y: e.clientY });
    if (G.state === 'intro') { cam.intro = Math.min(cam.intro, 0.35); return; }
    if (pointers.size === 2) {
      // two fingers: rotate / zoom, cancel any aim
      G.drag = null; aim.hide(); show('power', false);
      const [a, b] = [...pointers.values()];
      pinch = { d: Math.hypot(a.x - b.x, a.y - b.y), mx: (a.x + b.x) / 2, dist: cam.distGoal, yaw: cam.yawGoal };
      return;
    }
    if (e.button === 2 || e.button === 1) { G.rotDrag = { x: e.clientX, yaw: cam.yawGoal }; return; }
    if (G.mode === 'menu' || G.paused || G.state !== 'aim' || !G.ball.rest) return;
    if (cam.overviewGoal) cam.overviewGoal = 0;
    G.drag = { id: e.pointerId, x0: e.clientX, y0: e.clientY, x: e.clientX, y: e.clientY, angle: 0, power: 0 };
    show('hint', false);
  });
  cv.addEventListener('pointermove', (e) => {
    const p = pointers.get(e.pointerId);
    if (p) { p.x = e.clientX; p.y = e.clientY; }
    if (pinch && pointers.size >= 2) {
      const [a, b] = [...pointers.values()];
      const d = Math.hypot(a.x - b.x, a.y - b.y);
      cam.distGoal = Math.max(2.6, Math.min(11, pinch.dist * pinch.d / Math.max(20, d)));
      const mx = (a.x + b.x) / 2;
      cam.yawGoal = pinch.yaw - (mx - pinch.mx) * 0.008;
      return;
    }
    if (G.rotDrag) { cam.yawGoal = G.rotDrag.yaw - (e.clientX - G.rotDrag.x) * 0.008; return; }
    if (G.drag && G.drag.id === e.pointerId) { G.drag.x = e.clientX; G.drag.y = e.clientY; updateAim(); }
  });
  const end = (e) => {
    pointers.delete(e.pointerId);
    if (pointers.size < 2) pinch = null;
    if (G.rotDrag) { G.rotDrag = null; return; }
    if (G.drag && G.drag.id === e.pointerId) {
      const d = G.drag;
      G.drag = null;
      show('power', false);
      aim.hide();
      if (e.type === 'pointerup' && d.power >= 0.04 && G.state === 'aim' && G.ball.rest) takeShot(d.angle, d.power);
    }
  };
  cv.addEventListener('pointerup', end);
  cv.addEventListener('pointercancel', end);
  cv.addEventListener('wheel', (e) => { e.preventDefault(); cam.distGoal = Math.max(2.6, Math.min(11, cam.distGoal * (1 + Math.sign(e.deltaY) * 0.1))); }, { passive: false });
  const keys = {};
  window.addEventListener('keydown', (e) => {
    if (['ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', ' '].includes(e.key)) e.preventDefault();
    keys[e.key.toLowerCase()] = true;
    if (e.key === 'Escape' || e.key.toLowerCase() === 'p') { if (G.mode !== 'menu' && G.state !== 'result') pause(!G.paused); }
    if (e.key.toLowerCase() === 'm' && G.mode !== 'menu') cam.overviewGoal = cam.overviewGoal ? 0 : 1;
    updateKeyRot();
  });
  window.addEventListener('keyup', (e) => { keys[e.key.toLowerCase()] = false; updateKeyRot(); });
  function updateKeyRot() {
    const l = keys.arrowleft || keys.a || keys.q, r = keys.arrowright || keys.d || keys.e;
    cam.keyRot = (l ? 1 : 0) - (r ? 1 : 0);
  }
}

function aimFromDrag(d) {
  const dx = d.x - d.x0, dy = d.y - d.y0;
  const len = Math.hypot(dx, dy);
  const maxLen = Math.min(window.innerWidth, window.innerHeight) * 0.32;
  const p = Math.min(1, len / maxLen);
  const yaw = cam.yaw;
  const sx = dx * Math.sin(yaw) + dy * Math.cos(yaw);
  const sz = -dx * Math.cos(yaw) + dy * Math.sin(yaw);
  return { angle: Math.atan2(sz, sx), p, power: p * p * 0.35 + p * 0.65 };
}

function updateAim() {
  const d = G.drag;
  const r = aimFromDrag(d);
  d.angle = r.angle; d.power = r.p < 0.04 ? 0 : r.power;
  show('power', r.p > 0.02);
  $('powerbar').style.width = `${Math.round(r.p * 100)}%`;
  if (d.power <= 0) { aim.hide(); return; }
  aimPreview(d.angle, d.power, r.p);
}

function aimPreview(angle, power, p) {
  // preview: simulate until the first contact, then a little further
  const b = { ...G.ball };
  shoot(b, angle, power);
  const path = [];
  let hit = false, after = 0, t = G.t, travelled = 0, px = b.x, pz = b.z;
  const ev = (k) => { if (k !== 'land') hit = true; };
  for (let s = 0; s < 240; s++) {
    step(G.course, b, t, ev);
    t += DT;
    travelled += Math.hypot(b.x - px, b.z - pz); px = b.x; pz = b.z;
    if (s % 4 === 3) path.push({ x: b.x, y: b.y, z: b.z });
    if (hit) after++;
    if (after > 14 || travelled > 3.4 || b.rest || b.holed || b.hazard || b.oob) break;
  }
  aim.show(G.ball, angle, p, path);
}

function takeShot(angle, power) {
  const b = G.ball;
  G.strokes++;
  G.shotsThisSession++;
  shoot(b, angle, power);
  G.state = 'rolling';
  G.timer2 = 0;
  Audio.play('putt', power);
  fx.burst(b.x, b.y - 0.08, b.z, 5, { colors: [0xffffff], speed: 0.7, up: 0.5, life: 0.3, size: 0.02 });
  updateHud();
  show('hint', false);
}

// ---------------------------------------------------------------- camera
const tmpV = new THREE.Vector3();
function updateCamera(dt) {
  const c = G.course;
  if (!c) return;
  const b = G.ball;
  const camera = stage.camera;
  const portrait = window.innerWidth / window.innerHeight < 0.8;
  const bnd = c.bounds;
  if (cam.rot || cam.keyRot) cam.yawGoal += ((cam.rot || 0) + (cam.keyRot || 0)) * dt * 1.8;
  if (G.mode === 'menu') {
    // slow orbit around the island
    const size = Math.max(bnd.maxX - bnd.minX, bnd.maxZ - bnd.minZ);
    const yaw = stage.time * 0.07;
    const D = size * 0.9 + 4.5;
    const cx = (bnd.minX + bnd.maxX) / 2, cz = (bnd.minZ + bnd.maxZ) / 2;
    tmpV.set(cx - Math.cos(yaw) * D * 0.72, bnd.maxY + D * 0.62, cz - Math.sin(yaw) * D * 0.72);
    camera.position.lerp(tmpV, 1 - Math.exp(-dt * 2));
    cam.look.lerp(new THREE.Vector3(cx, bnd.minY - 0.6, cz), 1 - Math.exp(-dt * 2));
    camera.lookAt(cam.look);
    return;
  }
  const followY = Math.max(b.y, bnd.minY);
  tmpV.set(b.x, followY, b.z);
  const k = G.state === 'rolling' ? 5 : 3.5;
  cam.target.lerp(tmpV, 1 - Math.exp(-dt * k));
  let dy = cam.yawGoal - cam.yaw;
  dy = Math.atan2(Math.sin(dy), Math.cos(dy));
  cam.yaw += dy * (1 - Math.exp(-dt * 3.2));
  cam.dist += (cam.distGoal - cam.dist) * (1 - Math.exp(-dt * 5));
  cam.overview += (cam.overviewGoal - cam.overview) * (1 - Math.exp(-dt * 4));
  const fx2 = Math.cos(cam.yaw), fz2 = Math.sin(cam.yaw);
  const dist = cam.dist * (portrait ? 1.25 : 1);
  const pitch = cam.pitch;
  const pos = new THREE.Vector3(cam.target.x - fx2 * Math.cos(pitch) * dist, cam.target.y + Math.sin(pitch) * dist, cam.target.z - fz2 * Math.cos(pitch) * dist);
  const look = new THREE.Vector3(cam.target.x + fx2 * 0.7, cam.target.y, cam.target.z + fz2 * 0.7);
  // overview / intro pose fits the whole hole
  const ov = Math.max(cam.overview, smooth(cam.intro));
  if (ov > 0.001) {
    const cx = (bnd.minX + bnd.maxX) / 2, cz = (bnd.minZ + bnd.maxZ) / 2;
    const size = Math.max(bnd.maxX - bnd.minX, bnd.maxZ - bnd.minZ);
    const fov = camera.fov * Math.PI / 180;
    const aspect = Math.min(1.6, camera.aspect);
    const D = (size * 0.62 + 1) / Math.tan(fov / 2) / Math.max(0.6, aspect) * 0.95;
    const p2 = Math.PI * 0.36;
    const ovPos = new THREE.Vector3(cx - fx2 * Math.cos(p2) * D, bnd.maxY + Math.sin(p2) * D, cz - fz2 * Math.cos(p2) * D);
    const ovLook = new THREE.Vector3(cx, bnd.minY, cz);
    pos.lerp(ovPos, ov); look.lerp(ovLook, ov);
  }
  camera.position.copy(pos);
  camera.lookAt(look);
}
function smooth(x) { x = Math.max(0, Math.min(1, x)); return x * x * (3 - 2 * x); }

boot();
