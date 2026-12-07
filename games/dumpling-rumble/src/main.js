// Dumpling Rumble: boot, render loop, screens and game flow.
import * as THREE from 'three';
import { CHARS, HATS, ARENAS, STAGES, BOT_NAMES, SLOT_COLORS, POWERS, PLACE_COINS, KO_COINS, TROPHIES } from './data.js';
import { makeArena, Environment } from './arenas.js';
import { Match } from './match.js';
import { Particles, Steam, FloatText, Shake } from './fx.js';
import { Sound } from './audio.js';
import { SDK, Save, Input } from './platform.js';
import { buildFighter, toon, OUTLINE } from './models.js';

const $ = id => document.getElementById(id);
const rand = (a, b) => a + Math.random() * (b - a);
const pick = a => a[Math.floor(Math.random() * a.length)];
const hex = n => '#' + n.toString(16).padStart(6, '0');
const setLoad = (p, t) => { $('loadBar').style.width = p + '%'; if (t) $('loadTxt').textContent = t; };

/* ---------------- renderer & scene ---------------- */
const canvas = $('c');
let renderer;
try { renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: 'high-performance' }); }
catch (e) {
  window.__gameReady = true;
  setLoad(100, 'This game needs WebGL (3D graphics). Turn on hardware acceleration in your browser settings, or try another browser.');
  throw e;
}
renderer.outputColorSpace = THREE.SRGBColorSpace;
renderer.shadowMap.enabled = true;
renderer.shadowMap.type = THREE.PCFShadowMap;
const scene = new THREE.Scene();
const camera = new THREE.PerspectiveCamera(45, 1, 0.1, 200);
const hemi = new THREE.HemisphereLight(0xfff4e6, 0xe08a2c, 1.5);
scene.add(hemi);
const sun = new THREE.DirectionalLight(0xffffff, 2.4);
sun.position.set(7, 16, 9);
sun.castShadow = true;
sun.shadow.mapSize.set(2048, 2048);
const sc = sun.shadow.camera; sc.left = -14; sc.right = 14; sc.top = 14; sc.bottom = -14; sc.near = 1; sc.far = 45;
sun.shadow.bias = -0.0008; sun.shadow.normalBias = 0.02;
scene.add(sun, sun.target);
const rim = new THREE.DirectionalLight(0xbfd4ff, 0.8); rim.position.set(-8, 6, -10); scene.add(rim);
scene.fog = new THREE.Fog(0xffd4a0, 34, 90);

const env = new Environment(scene);
const steam = new Steam(scene);
const parts = new Particles(scene);
const floats = new FloatText($('floats'), camera);
const shake = new Shake();
const audio = new Sound();
const input = new Input(canvas);

let quality = 'high';
function applyQuality(q) {
  quality = q;
  const dpr = Math.min(devicePixelRatio || 1, q === 'high' ? 2 : 1.25);
  renderer.setPixelRatio(q === 'low' ? Math.min(1, dpr) : dpr);
  renderer.shadowMap.enabled = q !== 'low';
  sun.castShadow = q !== 'low';
  const ms = q === 'high' ? 2048 : 1024;
  if (sun.shadow.map && sun.shadow.mapSize.x !== ms) { sun.shadow.map.dispose(); sun.shadow.map = null; }
  sun.shadow.mapSize.set(ms, ms);
  scene.traverse(o => { if (o.material) { const ms2 = Array.isArray(o.material) ? o.material : [o.material]; ms2.forEach(m => m.needsUpdate = true); } });
  resize();
}

function bgTexture(top, bottom) {
  const c = document.createElement('canvas'); c.width = 4; c.height = 256;
  const x = c.getContext('2d'); const g = x.createLinearGradient(0, 0, 0, 256);
  g.addColorStop(0, top); g.addColorStop(1, bottom); x.fillStyle = g; x.fillRect(0, 0, 4, 256);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t;
}

/* ---------------- state ---------------- */
const G = {
  state: 'loading', arena: null, arenaDef: null, match: null, mode: 'attract', stage: null,
  camPos: new THREE.Vector3(0, 14, 16), camLook: new THREE.Vector3(), orbit: 0, matches: 0,
  labels: [], countT: 0, outShown: false, spectate: false, result: null, lastCoins: 0, endTimer: -1,
  perf: { t: 0, n: 0, checked: false }, paused: false,
};
let D; // save data

function loadArena(def) {
  if (G.arena) { scene.remove(G.arena.group); G.arena.dispose(); }
  G.arenaDef = def;
  G.arena = makeArena(def);
  scene.add(G.arena.group);
  env.setTheme(def);
  if (scene.background && scene.background.dispose) scene.background.dispose();
  scene.background = bgTexture(def.sky[0], def.sky[1]);
  scene.fog.color.set(def.fog);
  hemi.groundColor.set(def.liquid);
  parts.clear();
}

function rosterFor(nBots, diff, attract) {
  const names = [...BOT_NAMES].sort(() => Math.random() - 0.5);
  const roster = [];
  let slot = 0;
  if (!attract) roster.push({ char: D.char, hat: D.hat, name: 'You', isPlayer: true, slot: 0, color: SLOT_COLORS[0] });
  slot = 1;
  for (let i = 0; i < nBots; i++, slot++) {
    const ch = pick(CHARS).id;
    const hat = Math.random() < 0.55 ? pick(HATS).id : 'none';
    roster.push({ char: ch, hat, name: names[i], slot, color: SLOT_COLORS[slot % SLOT_COLORS.length], diff: Math.max(0, Math.min(1, diff + rand(-0.08, 0.08))) });
  }
  return roster;
}

function newMatch(opts) {
  if (G.match) G.match.dispose();
  clearLabels();
  floats.clear();
  G.match = new Match({
    scene, arena: G.arena, parts, floats, audio, shake, attract: opts.attract,
    roster: rosterFor(opts.bots, opts.diff, opts.attract),
    on: {
      ko: (f, by) => onKO(f, by),
      end: r => onEnd(r),
      overtime: () => { if (!G.match.attract) banner('OVERTIME!', 'Steam is rising!'); $('timer').classList.add('ot'); },
      sudden: () => { if (!G.match.attract) banner('SUDDEN DEATH!', 'The plate is tipping over!', 2600); },
      power: () => { D.powers++; checkTrophies(); },
    },
  });
  if (!opts.attract) makeLabels();
  return G.match;
}

function startAttract() {
  G.mode = 'attract';
  const def = pick(ARENAS.slice(0, Math.max(1, unlockedArenas())));
  loadArena(def);
  newMatch({ bots: 6, diff: 0.55, attract: true });
  G.match.start();
  G.attractT = 0;
}

/* ---------------- labels ---------------- */
function clearLabels() { G.labels.forEach(l => l.el.remove()); G.labels = []; }
function makeLabels() {
  for (const f of G.match.fighters) {
    const el = document.createElement('div');
    el.className = 'lab' + (f.isPlayer ? ' me' : '');
    const n = document.createElement('span'); n.className = 'n'; n.textContent = f.isPlayer ? 'YOU' : f.name;
    const s = document.createElement('span'); s.className = 's'; s.textContent = '0%';
    el.append(n, s);
    $('labels').appendChild(el);
    G.labels.push({ el, s, f, last: -1 });
  }
}
const v3 = new THREE.Vector3();
function updateLabels(w, h) {
  for (const l of G.labels) {
    const f = l.f;
    if (!f.alive || G.state === 'results') { l.el.style.display = 'none'; continue; }
    l.el.style.display = '';
    v3.set(f.x, f.y + 1.35 * f.model.root.scale.x, f.z).project(camera);
    l.el.style.transform = `translate(${(v3.x * 0.5 + 0.5) * w}px,${(-v3.y * 0.5 + 0.5) * h}px) translate(-50%,-100%)`;
    const st = Math.round(f.steam);
    if (st !== l.last) {
      l.last = st; l.s.textContent = st + '%';
      const k = Math.min(1, st / 150);
      l.s.style.color = `rgb(255,${Math.round(255 - k * 190)},${Math.round(255 - k * 220)})`;
    }
  }
}

/* ---------------- HUD ---------------- */
function feed(parts2) {
  const el = document.createElement('div');
  for (const p of parts2) {
    if (typeof p === 'string') el.append(p);
    else { const b = document.createElement('b'); b.textContent = p.t; if (p.you) b.className = 'you'; el.append(b); }
  }
  const box = $('feed');
  box.prepend(el);
  while (box.children.length > 4) box.lastChild.remove();
  setTimeout(() => { el.style.opacity = 0; setTimeout(() => el.remove(), 400); }, 3200);
}
let bannerT = null;
function banner(text, sub, ms = 1800) {
  const b = $('banner');
  b.textContent = text;
  if (sub) { const s = document.createElement('small'); s.textContent = sub; b.appendChild(s); }
  b.classList.add('on');
  clearTimeout(bannerT); bannerT = setTimeout(() => b.classList.remove('on'), ms);
}
function renderAlive() {
  const box = $('alive'); box.textContent = '';
  for (const f of G.match.fighters) {
    const i = document.createElement('i');
    i.style.background = hex(f.color);
    if (!f.alive) i.className = 'out';
    box.appendChild(i);
  }
}
function updateHud() {
  const M = G.match, p = M.player;
  const t = Math.floor(M.time);
  $('timer').textContent = `${Math.floor(t / 60)}:${String(t % 60).padStart(2, '0')}`;
  if (!p) return;
  $('steamV').textContent = Math.round(p.steam) + '%';
  $('steamV').style.color = p.steam > 100 ? '#d8321a' : '';
  const cdk = p.cdT > 0 ? 1 - p.cdT / (p.cdBase * (p.pw.wasabi > 0 ? 0.45 : 1)) : 1;
  const pct = Math.round(Math.max(0, Math.min(1, cdk)) * 100) + '%';
  $('dashInd').style.setProperty('--p', pct);
  $('dashBtn').style.setProperty('--p', pct);
  $('dashInd').classList.toggle('ready', cdk >= 1);
  // power-up
  const pw = $('pwInd');
  let txt = null, sub = '';
  if (p.pw.chili > 0 || p.fire) { txt = 'Chili Rush'; sub = `${p.pw.chili + (p.fire ? 1 : 0)} fire dash${p.pw.chili === 1 ? '' : 'es'}`; }
  else if (p.pw.yeast > 0) { txt = 'Mega Rise'; sub = p.pw.yeast.toFixed(1) + 's'; }
  else if (p.pw.ice > 0) { txt = 'Ice Cube'; sub = p.pw.ice.toFixed(1) + 's'; }
  else if (p.pw.wasabi > 0) { txt = 'Wasabi Zoom'; sub = p.pw.wasabi.toFixed(1) + 's'; }
  if (txt) {
    pw.classList.remove('hidden');
    if (pw.dataset.k !== txt + sub) { pw.dataset.k = txt + sub; pw.textContent = ''; const b = document.createElement('b'); b.textContent = txt; pw.append(b, sub); }
  } else pw.classList.add('hidden');
}

/* ---------------- screens ---------------- */
const SCREENS = ['title', 'career', 'shop', 'settings', 'hud', 'out', 'results', 'pause', 'trophies'];
function show(...ids) {
  for (const s of SCREENS) $(s).classList.toggle('hidden', !ids.includes(s));
  document.body.classList.toggle('playing', ids.includes('hud'));
}
function totalStars() { return Object.values(D.stars).reduce((a, b) => a + b, 0); }
function stageUnlocked(i) { return i === 0 || (D.stars[i - 1] || 0) >= 1; }
function unlockedArenas() { let n = 0; for (let a = 0; a < ARENAS.length; a++) if (stageUnlocked(a * 3)) n = a + 1; return n; }
function refreshCoins() { $('tCoins').textContent = D.coins; $('sCoins').textContent = D.coins; $('tStars').textContent = totalStars(); $('cStars').textContent = totalStars(); }

function toTitle() {
  G.state = 'title'; G.paused = false;
  dailyTreat();
  checkTrophies();
  $('trophyDot').classList.toggle('hidden', !G.newTrophy);
  show('title');
  $('skipBtn').classList.add('hidden');
  $('count').classList.add('hidden');
  $('timer').classList.remove('ot');
  refreshCoins();
  audio.music('menu');
  SDK.gameplayStop();
  if (G.mode !== 'attract' || !G.match) startAttract();
  showcase.visible = false; if (G.arena) G.arena.group.visible = true; if (G.match) G.match.group.visible = true;
}

function openCareer() {
  G.state = 'career';
  show('career');
  const grid = $('agrid'); grid.textContent = '';
  let nextIdx = STAGES.findIndex((s, i) => stageUnlocked(i) && !(D.stars[i] > 0));
  ARENAS.forEach((a, ai) => {
    const card = document.createElement('div'); card.className = 'acard';
    const head = document.createElement('div'); head.className = 'ah';
    head.style.background = `linear-gradient(135deg, ${a.sky[0]}, ${hex(a.liquid)})`;
    const h3 = document.createElement('h3'); h3.textContent = a.name;
    const p = document.createElement('p'); p.textContent = a.hint;
    head.append(h3, p); card.append(head);
    const row = document.createElement('div'); row.className = 'stg';
    for (let s = 0; s < 3; s++) {
      const i = ai * 3 + s, st = STAGES[i], un = stageUnlocked(i);
      const b = document.createElement('button'); b.className = 'sbtn' + (un ? '' : ' locked') + (i === nextIdx ? ' next' : '');
      const lab = document.createElement('span'); lab.textContent = un ? ['I', 'II', 'III'][s] : 'Locked';
      const ss = document.createElement('span'); ss.className = 'ss';
      for (let k = 0; k < 3; k++) { const si = document.createElement('i'); si.className = 'star' + ((D.stars[i] || 0) > k ? '' : ' off'); ss.appendChild(si); }
      const bots = document.createElement('span'); bots.className = 'bots'; bots.textContent = `${st.bots + 1} dumplings`;
      b.append(lab, ss, bots);
      if (un) b.onclick = () => { audio.sfx('click'); startStage(i); };
      row.appendChild(b);
    }
    card.append(row); grid.appendChild(card);
  });
}

/* ---------------- match flow ---------------- */
function startStage(i) {
  G.stage = STAGES[i]; G.mode = 'career';
  beginMatch(ARENAS[G.stage.arena], G.stage.bots, G.stage.diff, G.stage.name);
}
function startQuick() {
  G.mode = 'quick'; G.stage = null;
  const n = Math.max(1, unlockedArenas());
  const def = ARENAS[Math.floor(Math.random() * n)];
  const diff = Math.min(0.9, 0.3 + totalStars() * 0.012);
  beginMatch(def, 5, diff, 'Quick match: ' + def.name);
}
function beginMatch(def, bots, diff, label) {
  loadArena(def);
  showcase.visible = false;
  G.arena.group.visible = true;
  newMatch({ bots, diff, attract: false });
  G.state = 'countdown'; G.countT = 3.4; G.outShown = false; G.spectate = false; G.endTimer = -1; G.lastCount = null;
  $('stageName').textContent = label;
  $('feed').textContent = '';
  $('timer').classList.remove('ot');
  $('skipBtn').classList.add('hidden');
  show('hud');
  renderAlive();
  audio.music('battle');
  // snap camera close to start view
  const p = G.match.player;
  G.camLook.set(p.x * 0.4, 0, p.z * 0.4);
  // tutorial hints for new players
  const tut = $('tut');
  if (!D.tut) {
    tut.classList.remove('hidden'); tut.textContent = '';
    const touch = document.body.classList.contains('touch');
    const hints = touch ? ['Drag the left side to move', 'Tap the right side to DASH', 'Bonk everyone into the soup!']
      : ['WASD or arrows to move', 'SPACE to dash into others', 'Last dumpling on the plate wins!'];
    hints.forEach(h => { const d = document.createElement('div'); d.textContent = h; tut.appendChild(d); });
  } else tut.classList.add('hidden');
  banner(def.name, def.hint, 2900);
}

function onKO(f, by) {
  const M = G.match;
  if (M.attract) return;
  renderAlive();
  const liq = G.arenaDef.liquidName;
  if (by) feed([{ t: by.isPlayer ? 'You' : by.name, you: by.isPlayer }, ' bonked ', { t: f.isPlayer ? 'you' : f.name, you: f.isPlayer }, ` into the ${liq}!`]);
  else feed([{ t: f.isPlayer ? 'You' : f.name, you: f.isPlayer }, ` slipped into the ${liq}.`]);
  if (by && by.isPlayer) { floats.add('+' + KO_COINS, by.x, 1.8, by.z, 'coin', 1.1); audio.sfx('coin'); }
  if (f.isPlayer && !M.over) {
    audio.sfx('lose');
    setTimeout(() => {
      if (G.state !== 'play' || G.match !== M || M.over) return;
      G.state = 'out';
      $('outTxt').textContent = `You finished ${ordinal(f.place)} of ${M.fighters.length}. ${f.kos ? `${f.kos} bonk${f.kos > 1 ? 's' : ''} landed.` : ''}`;
      show('hud', 'out');
      SDK.gameplayStop();
    }, 1300);
  }
}
function onEnd(r) {
  if (G.match.attract) return;
  const p = G.match.player;
  if (p && p.alive) { audio.sfx('win'); banner('VICTORY!', 'Last dumpling standing'); SDK.happytime(); }
  else if (r.winner) banner(r.winner.name.toUpperCase(), 'wins the rumble');
  G.endTimer = 2.4;
}
const ordinal = n => n + (n === 1 ? 'st' : n === 2 ? 'nd' : n === 3 ? 'rd' : 'th');

function showResults() {
  const M = G.match, p = M.player;
  G.state = 'results';
  SDK.gameplayStop();
  $('skipBtn').classList.add('hidden');
  const place = p.place || 1;
  const stars = place === 1 ? 3 : place === 2 ? 2 : place === 3 ? 1 : 0;
  const base = PLACE_COINS[Math.min(place - 1, PLACE_COINS.length - 1)];
  const koC = p.kos * KO_COINS;
  let starBonus = 0;
  if (G.mode === 'career') {
    const i = G.stage.i, prev = D.stars[i] || 0;
    if (stars > prev) { starBonus = (stars - prev) * 30; D.stars[i] = stars; }
  }
  const total = base + koC + starBonus;
  G.lastCoins = total;
  D.coins += total; D.plays++; D.kos += p.kos; if (place === 1) D.wins++;
  D.bestKos = Math.max(D.bestKos, p.kos);
  D.streak = place === 1 ? D.streak + 1 : 0; D.bestStreak = Math.max(D.bestStreak, D.streak);
  if (place === 1) {
    if (p.steam < 30) D.coolWins++;
    if (p.steam > 150) D.hotWins++;
    if (!D.arenaWon.includes(G.arenaDef.id)) D.arenaWon.push(G.arenaDef.id);
  }
  D.tut = true;
  Save.save();
  setTimeout(checkTrophies, 900);
  $('rPlace').textContent = ordinal(place);
  $('rPlace').className = 'place' + (place === 1 ? ' p1' : '');
  $('rSub').textContent = place === 1 ? 'Top dumpling! The kitchen is yours.' : place <= 3 ? 'Still on the podium. Nice bonking!' : 'Into the soup... shake it off and go again!';
  const rs = $('rStars'); rs.textContent = '';
  if (G.mode === 'career') for (let k = 0; k < 3; k++) { const s = document.createElement('i'); s.className = 'star' + (k < stars ? '' : ' off'); s.style.animationDelay = (0.25 + k * 0.18) + 's'; rs.appendChild(s); }
  const rows = $('rRows'); rows.textContent = '';
  const row = (a, b, cls) => { const d = document.createElement('div'); if (cls) d.className = cls; const l = document.createElement('span'); l.textContent = a; const r = document.createElement('b'); const c = document.createElement('i'); c.className = 'coin'; r.append(c, String(b)); d.append(l, r); rows.appendChild(d); };
  row(`${ordinal(place)} place`, base);
  row(`Bonk-outs x${p.kos}`, koC);
  if (starBonus) row('New stars', starBonus);
  row('Total', total, 'tot');
  // buttons
  const nextI = G.mode === 'career' ? G.stage.i + 1 : -1;
  const canNext = G.mode === 'quick' || (nextI < STAGES.length && stageUnlocked(nextI));
  $('rNext').classList.toggle('hidden', !canNext);
  $('rNext').textContent = G.mode === 'quick' ? 'Again' : 'Next';
  $('dblBtn').classList.toggle('hidden', !SDK.canReward);
  $('dblBtn').disabled = false;
  show('results');
  audio.music('menu');
  if (place === 1) audio.sfx('win');
}

async function maybeMidgame() {
  G.matches++;
  if (G.matches % 3 === 0) await SDK.ad('midgame', audio);
}

/* ---------------- shop & showcase ---------------- */
const showcase = new THREE.Group();
scene.add(showcase);
showcase.visible = false;
{
  const plate = new THREE.Mesh(new THREE.CylinderGeometry(1.6, 1.3, 0.25, 48), toon(0xffffff));
  plate.position.y = -0.13; plate.receiveShadow = true; showcase.add(plate);
  const band = new THREE.Mesh(new THREE.TorusGeometry(1.45, 0.05, 6, 48), toon(0x3b6bd8)); band.rotation.x = Math.PI / 2; band.position.y = 0.01; showcase.add(band);
  const po = new THREE.Mesh(plate.geometry, OUTLINE); po.position.copy(plate.position); po.scale.set(1.03, 1.15, 1.03); showcase.add(po);
  const steamer = new THREE.Mesh(new THREE.CylinderGeometry(2.3, 2.3, 0.6, 48, 1, true), toon(0xd8b07a, { side: THREE.DoubleSide })); steamer.position.y = -0.55; showcase.add(steamer);
  const sb = new THREE.Mesh(new THREE.CircleGeometry(2.3, 48), toon(0xc49a64)); sb.rotation.x = -Math.PI / 2; sb.position.y = -0.3; sb.receiveShadow = true; showcase.add(sb);
}
let showModel = null;
const shopSel = { tab: 'chars', id: null };
function setShowModel(charId, hatId) {
  if (showModel) showcase.remove(showModel.root);
  showModel = buildFighter(charId, hatId, 0xffd23a);
  showModel.ring.visible = false;
  showModel.root.scale.setScalar(1.7 * (CHARS.find(c => c.id === charId).scale));
  showcase.add(showModel.root);
}
function openShop() {
  G.state = 'shop';
  show('shop');
  showcase.visible = true;
  if (G.arena) G.arena.group.visible = false;
  if (G.match) G.match.group.visible = false;
  shopSel.id = shopSel.tab === 'chars' ? D.char : D.hat;
  renderShop();
}
function renderShop() {
  refreshCoins();
  document.querySelectorAll('[data-tab]').forEach(b => b.classList.toggle('on', b.dataset.tab === shopSel.tab));
  const isC = shopSel.tab === 'chars';
  const list = isC ? CHARS : HATS, owned = isC ? D.owned : D.hats, eq = isC ? D.char : D.hat;
  const grid = $('igrid'); grid.textContent = '';
  for (const it of list) {
    const b = document.createElement('button');
    b.className = 'item' + (it.id === shopSel.id ? ' sel' : '') + (it.id === eq ? ' eq' : '');
    const n = document.createElement('span'); n.textContent = it.name;
    const s = document.createElement('small');
    if (owned.includes(it.id)) s.textContent = it.id === eq ? 'Equipped' : 'Owned';
    else { const c = document.createElement('i'); c.className = 'coin'; s.append(c, String(it.cost)); }
    b.append(n, s);
    b.onclick = () => { shopSel.id = it.id; audio.sfx('click'); renderShop(); };
    grid.appendChild(b);
  }
  const it = list.find(x => x.id === shopSel.id) || list[0];
  setShowModel(isC ? it.id : D.char, isC ? D.hat : it.id);
  const det = $('det'); det.textContent = '';
  const h = document.createElement('h3'); h.textContent = it.name;
  if (isC) { const tg = document.createElement('span'); tg.className = 'tg'; tg.textContent = it.tag; h.appendChild(tg); }
  det.appendChild(h);
  if (isC) {
    const p = document.createElement('p'); p.textContent = it.blurb; det.appendChild(p);
    const stats = [['Weight', it.mass, 0.7, 1.6], ['Speed', it.speed, 0.8, 1.25], ['Power', it.power, 0.85, 1.45], ['Recharge', 1 / it.cd, 0.8, 1.7]];
    for (const [name, v, lo, hi] of stats) {
      const r = document.createElement('div'); r.className = 'stat';
      const l = document.createElement('span'); l.textContent = name;
      const sb = document.createElement('span'); sb.className = 'sb'; const fi = document.createElement('i'); fi.style.width = Math.round(15 + 85 * Math.max(0, Math.min(1, (v - lo) / (hi - lo)))) + '%'; sb.appendChild(fi);
      r.append(l, sb); det.appendChild(r);
    }
  } else {
    const p = document.createElement('p'); p.textContent = it.id === 'none' ? 'Let your dumpling go bare-headed.' : 'Purely for style. Every topper fits every dumpling.'; det.appendChild(p);
  }
  const bb = document.createElement('div'); bb.className = 'detb';
  const btn = document.createElement('button'); btn.className = 'btn';
  if (owned.includes(it.id)) {
    if (it.id === eq) { btn.textContent = 'Equipped'; btn.disabled = true; }
    else { btn.textContent = 'Equip'; btn.classList.add('grn'); btn.onclick = () => { if (isC) D.char = it.id; else D.hat = it.id; Save.save(); audio.sfx('click'); renderShop(); }; }
  } else {
    const c = document.createElement('i'); c.className = 'coin';
    btn.append('Buy ', c, String(it.cost)); btn.classList.add('red');
    if (D.coins < it.cost) { btn.disabled = true; const need = document.createElement('span'); need.className = 'sub'; need.style.alignSelf = 'center'; need.textContent = `Need ${it.cost - D.coins} more coins`; bb.appendChild(btn); bb.appendChild(need); det.appendChild(bb); return; }
    btn.onclick = () => {
      if (D.coins < it.cost) { audio.sfx('deny'); return; }
      D.coins -= it.cost; owned.push(it.id); if (isC) D.char = it.id; else D.hat = it.id;
      Save.save(); audio.sfx('buy'); checkTrophies();
      parts.clear(); G.shopFx = 1.2;
      parts.burst(0, 1.4, 0, 40, { speed: 5, up: 1.4, size: 0.12, color: 0xffd23a, color2: 0xff4b2b, life: 1.0, gravity: 8 });
      renderShop();
    };
  }
  bb.appendChild(btn); det.appendChild(bb);
}

/* ---------------- trophies & daily ---------------- */
function trophyProgress(t) {
  const v = { wins: D.wins, bestKos: D.bestKos, bestStreak: D.bestStreak, powers: D.powers, coolWins: D.coolWins, hotWins: D.hotWins, kos: D.kos,
    arenaWins: D.arenaWon.length, ownedChars: D.owned.length, ownedHats: D.hats.length - 1, stars: totalStars() }[t.stat] || 0;
  return Math.min(v, t.goal);
}
function toast(text, coins) {
  const el = document.createElement('div');
  const s = document.createElement('span'); s.textContent = text; el.appendChild(s);
  if (coins) { const c = document.createElement('i'); c.className = 'coin'; el.append(c, '+' + coins); }
  $('toasts').appendChild(el);
  setTimeout(() => { el.style.opacity = 0; el.style.transform = 'translateY(-10px)'; setTimeout(() => el.remove(), 400); }, 3200);
}
function checkTrophies() {
  let any = false;
  for (const t of TROPHIES) {
    if (D.trophies[t.id] || trophyProgress(t) < t.goal) continue;
    D.trophies[t.id] = 1; D.coins += t.reward; any = true;
    toast('Trophy: ' + t.name, t.reward);
    audio.sfx('buy');
  }
  if (any) { G.newTrophy = true; Save.save(); refreshCoins(); }
}
function openTrophies() {
  G.state = 'trophies'; G.newTrophy = false;
  show('trophies');
  $('trCoins').textContent = D.coins;
  const list = $('tlist'); list.textContent = '';
  for (const t of TROPHIES) {
    const done = !!D.trophies[t.id], pr = trophyProgress(t);
    const row = document.createElement('div'); row.className = 'tro' + (done ? ' done' : '');
    const ic = document.createElement('div'); ic.className = 'ic'; ic.appendChild(document.createElement('i'));
    const mid = document.createElement('div');
    const b = document.createElement('b'); b.textContent = t.name;
    const sm = document.createElement('small'); sm.textContent = t.goal > 1 ? `${t.how} (${pr}/${t.goal})` : t.how;
    const pb = document.createElement('div'); pb.className = 'pb'; const fi = document.createElement('i'); fi.style.width = Math.round(pr / t.goal * 100) + '%'; pb.appendChild(fi);
    mid.append(b, sm, pb);
    const rw = document.createElement('div'); rw.className = 'rw';
    if (done) rw.textContent = 'Done';
    else { const c = document.createElement('i'); c.className = 'coin'; rw.append(c, String(t.reward)); }
    row.append(ic, mid, rw); list.appendChild(row);
  }
}
function todayStr() { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); }
function dailyTreat() {
  const t = todayStr();
  if (D.daily === t) return;
  const first = !D.daily;
  D.daily = t;
  if (!first) { D.coins += 60; setTimeout(() => toast('Daily treat!', 60), 600); audio.sfx('coin'); }
  Save.save();
}

/* ---------------- settings ---------------- */
function syncToggles() {
  for (const id of ['tMusic', 'pMusic']) { $(id).classList.toggle('on', D.music); $(id).textContent = id === 'tMusic' ? (D.music ? 'On' : 'Off') : (D.music ? 'Music on' : 'Music off'); }
  for (const id of ['tSfx', 'pSfx']) { $(id).classList.toggle('on', D.sfx); $(id).textContent = id === 'tSfx' ? (D.sfx ? 'On' : 'Off') : (D.sfx ? 'Sound on' : 'Sound off'); }
  $('tGfx').textContent = { auto: 'Auto', high: 'High', low: 'Low' }[D.quality];
}
let resetArm = false;

/* ---------------- pause ---------------- */
function pause() {
  if (G.state !== 'play' && G.state !== 'countdown') return;
  G.paused = true; G.prevState = G.state; G.state = 'paused';
  syncToggles();
  show('hud', 'pause');
  SDK.gameplayStop();
}
function resume() {
  if (G.state !== 'paused') return;
  G.paused = false; G.state = G.prevState;
  show('hud');
  SDK.gameplayStart();
  canvas.focus();
}

/* ---------------- camera ---------------- */
const shakeV = new THREE.Vector3();
const tmpV = new THREE.Vector3();
function updateCamera(dt) {
  const aspect = innerWidth / innerHeight;
  const portrait = aspect < 1;
  let look = tmpV.set(0, 0, 0), dist, height, back;
  if (G.state === 'shop') {
    const t = performance.now() / 1000;
    showcase.rotation.y = t * 0.5;
    const off = portrait ? new THREE.Vector3(0, -1.1, 0) : new THREE.Vector3(-1.7, 0.2, 0);
    look.set(0, 1.0, 0).add(off);
    G.camPos.lerp(new THREE.Vector3(off.x, 2.6, portrait ? 8.5 : 6.4), Math.min(1, dt * 4));
    G.camLook.lerp(look, Math.min(1, dt * 4));
    camera.position.copy(G.camPos); camera.lookAt(G.camLook);
    return;
  }
  const M = G.match;
  if (!M) return;
  if (M.attract || G.state === 'title' || G.state === 'career' || G.state === 'settings') {
    G.orbit += dt * 0.12;
    dist = portrait ? 25 : 19;
    look.set(0, 0, 0);
    G.camPos.lerp(tmpV.set(Math.sin(G.orbit) * dist, dist * 0.62, Math.cos(G.orbit) * dist), Math.min(1, dt * 2));
    G.camLook.lerp(look.set(0, -0.5, 0), Math.min(1, dt * 2));
  } else {
    const p = M.player;
    let focusX = 0, focusZ = 0;
    if (p && p.alive && !p.falling) { focusX = p.x * 0.45; focusZ = p.z * 0.45; }
    else if (p && p.falling) { focusX = p.x * 0.6; focusZ = p.z * 0.6; }
    else {
      const alive = M.fighters.filter(f => f.alive);
      if (alive.length) { focusX = alive.reduce((a, f) => a + f.x, 0) / alive.length * 0.5; focusZ = alive.reduce((a, f) => a + f.z, 0) / alive.length * 0.5; }
    }
    if (M.over) { const w = M.fighters.find(f => f.place === 1); if (w) { focusX = w.x; focusZ = w.z; } }
    const ext = G.arena.extent;
    dist = (9.5 + ext * 0.95) * (portrait ? 1.0 + (1 / aspect - 1) * 0.6 : 1);
    if (M.over) dist *= 0.6;
    height = dist * 0.8; back = dist * 0.68;
    G.camLook.lerp(look.set(focusX, 0, focusZ), Math.min(1, dt * 3.5));
    G.camPos.lerp(tmpV.set(G.camLook.x, height, G.camLook.z + back), Math.min(1, dt * 3.5));
  }
  shake.sample(dt, shakeV);
  camera.position.copy(G.camPos).add(shakeV);
  camera.lookAt(G.camLook.x + shakeV.x * 0.5, G.camLook.y, G.camLook.z + shakeV.z * 0.5);
  sun.position.set(G.camLook.x + 7, 16, G.camLook.z + 9);
  sun.target.position.set(G.camLook.x, 0, G.camLook.z);
}

function resize() {
  const w = innerWidth, h = innerHeight;
  renderer.setSize(w, h, false);
  camera.aspect = w / h;
  camera.fov = w / h < 1 ? 55 : 45;
  camera.updateProjectionMatrix();
}
addEventListener('resize', resize);

/* ---------------- main loop ---------------- */
let lastT = performance.now();
const pScreen = { x: 0, y: 0 };
function frame(now) {
  requestAnimationFrame(frame);
  let dt = Math.min(0.05, (now - lastT) / 1000);
  lastT = now;
  const w = innerWidth, h = innerHeight;
  if (input.takePause()) { if (G.state === 'paused') resume(); else pause(); }
  const M = G.match;
  if (M && G.state !== 'paused') {
    if (G.state === 'countdown') {
      const prev = Math.ceil(G.countT);
      G.countT -= dt;
      const cur = Math.ceil(G.countT);
      const c = $('count');
      if (cur !== G.lastCount) {
        G.lastCount = cur;
        c.classList.remove('hidden');
        c.classList.toggle('go', cur <= 0);
        c.textContent = '';
        const sp = document.createElement('span');
        sp.textContent = cur > 0 ? (cur > 3 ? '' : String(cur)) : 'BITE!';
        c.appendChild(sp);
        if (cur > 0 && cur <= 3) audio.sfx('count');
        if (cur <= 0) { audio.sfx('go'); M.start(); G.state = 'play'; SDK.gameplayStart(); setTimeout(() => c.classList.add('hidden'), 800); }
      }
      void prev;
    }
    if (G.state === 'play' || G.state === 'out' || G.state === 'countdown' || G.state === 'results' || M.attract) {
      const p = M.player;
      if (p && G.state === 'play') {
        v3.set(p.x, p.y + 0.5, p.z).project(camera);
        pScreen.x = (v3.x * 0.5 + 0.5) * w; pScreen.y = (-v3.y * 0.5 + 0.5) * h;
        const ax = input.axes(pScreen);
        p.input.x = ax.x; p.input.z = ax.y;
        if (input.takeDash()) p.input.dash = true;
      } else input.takeDash();
      // fast spectating
      M.update(G.spectate && G.state === 'play' ? dt * 1.6 : dt);
      if (G.endTimer > 0 && G.state !== 'results') { G.endTimer -= dt; if (G.endTimer <= 0 && !M.attract) showResults(); }
      if (G.state === 'play' && !M.attract) { updateHud(); if (M.time > 9 && !$('tut').classList.contains('hidden')) $('tut').classList.add('hidden'); }
    }
    if (M.attract) {
      G.attractT += dt;
      if ((M.over && M.endT > 2.5) || G.attractT > 50) { if (G.state === 'title' || G.state === 'career' || G.state === 'settings') startAttract(); else G.attractT = 0; }
    }
    // performance auto-downgrade
    if (D && D.quality === 'auto' && !G.perf.checked && G.state === 'play') {
      G.perf.t += dt; G.perf.n++;
      if (G.perf.t > 4) {
        G.perf.checked = true;
        const fps = G.perf.n / G.perf.t;
        if (fps < 40 && quality === 'high') { applyQuality('medium'); G.perf = { t: 0, n: 0, checked: false }; }
        else if (fps < 40 && quality === 'medium') applyQuality('low');
      }
    }
  }
  env.update(dt);
  steam.update(dt);
  parts.update(G.state === 'paused' ? 0 : dt);
  parts.mesh.visible = G.state !== 'shop' || G.shopFx > 0; if (G.shopFx > 0) G.shopFx -= dt;
  updateCamera(dt);
  if (M && !M.attract) updateLabels(w, h);
  floats.update(G.state === 'paused' ? 0 : dt, w, h);
  renderer.render(scene, camera);
}

/* ---------------- wiring ---------------- */
function bind() {
  const tap = (id, fn) => $(id).addEventListener('click', e => { audio.unlock(); audio.sfx('click'); fn(e); });
  tap('playBtn', () => openCareer());
  tap('quickBtn', () => startQuick());
  tap('shopBtn', () => openShop());
  tap('trophyBtn', () => openTrophies());
  tap('setBtn', () => { G.state = 'settings'; show('settings'); syncToggles(); });
  document.querySelectorAll('[data-back]').forEach(b => b.addEventListener('click', () => { audio.sfx('click'); toTitle(); }));
  document.querySelectorAll('[data-tab]').forEach(b => b.addEventListener('click', () => { audio.sfx('click'); shopSel.tab = b.dataset.tab; shopSel.id = shopSel.tab === 'chars' ? D.char : D.hat; renderShop(); }));
  const toggleMusic = () => { D.music = !D.music; audio.setMusic(D.music); Save.save(); syncToggles(); };
  const toggleSfx = () => { D.sfx = !D.sfx; audio.setSfx(D.sfx); Save.save(); syncToggles(); };
  tap('tMusic', toggleMusic); tap('pMusic', toggleMusic);
  tap('tSfx', toggleSfx); tap('pSfx', toggleSfx);
  tap('tGfx', () => { D.quality = { auto: 'high', high: 'low', low: 'auto' }[D.quality]; applyQuality(D.quality === 'auto' ? 'high' : D.quality); G.perf = { t: 0, n: 0, checked: false }; Save.save(); syncToggles(); });
  tap('tReset', () => {
    if (!resetArm) { resetArm = true; $('tReset').textContent = 'Tap again to erase'; $('tReset').classList.add('red'); setTimeout(() => { resetArm = false; $('tReset').textContent = 'Reset'; $('tReset').classList.remove('red'); }, 3000); return; }
    resetArm = false; const keep = { music: D.music, sfx: D.sfx, quality: D.quality };
    D = Save.reset(); Object.assign(D, keep); D.daily = todayStr(); Save.save();
    $('tReset').textContent = 'Erased'; $('tReset').classList.remove('red'); refreshCoins();
  });
  tap('pauseBtn', () => pause());
  tap('resBtn', () => resume());
  tap('restartBtn', () => { G.paused = false; if (G.mode === 'career') startStage(G.stage.i); else startQuick(); });
  tap('quitBtn', () => { G.paused = false; G.mode = 'menu'; toTitle(); });
  tap('specBtn', () => { G.state = 'play'; G.spectate = true; show('hud'); $('skipBtn').classList.remove('hidden'); });
  tap('contBtn', () => showResults());
  tap('skipBtn', () => showResults());
  tap('rMenu', async () => { await maybeMidgame(); G.mode = 'menu'; toTitle(); });
  tap('rRetry', async () => { await maybeMidgame(); if (G.mode === 'career') startStage(G.stage.i); else startQuick(); });
  tap('rNext', async () => { await maybeMidgame(); if (G.mode === 'career') startStage(G.stage.i + 1); else startQuick(); });
  tap('dblBtn', async () => {
    $('dblBtn').disabled = true;
    const ok = await SDK.ad('rewarded', audio);
    if (ok) { D.coins += G.lastCoins; Save.save(); audio.sfx('buy'); $('dblBtn').textContent = 'Coins doubled!'; }
    else $('dblBtn').disabled = false;
  });
  // first gesture unlocks audio
  const unlock = () => { audio.unlock(); };
  addEventListener('pointerdown', unlock, { once: false });
  addEventListener('keydown', unlock, { once: false });
  document.addEventListener('visibilitychange', () => { if (document.hidden && G.state === 'play') pause(); });
}

/* ---------------- boot ---------------- */
async function boot() {
  setLoad(35, 'Heating the pan…');
  SDK.loadingStart();
  const sdkP = SDK.init();
  // never let the SDK hold up the first screen for long
  await Promise.race([sdkP, new Promise(r => setTimeout(r, 2500))]);
  D = Save.load();
  audio.musicOn = D.music; audio.sfxOn = D.sfx;
  setLoad(60, 'Folding dumplings…');
  if (matchMedia('(pointer: coarse)').matches) document.body.classList.add('touch');
  applyQuality(D.quality === 'auto' ? (matchMedia('(pointer: coarse)').matches ? 'medium' : 'high') : D.quality);
  bind();
  startAttract();
  // warm up shaders with one render
  updateCamera(0.016);
  renderer.compile(scene, camera);
  renderer.render(scene, camera);
  setLoad(100, 'Ready!');
  window.__gameReady = true;
  SDK.loadingStop();
  setTimeout(() => { $('loading').classList.add('hidden'); toTitle(); }, 150);
  requestAnimationFrame(frame);
  // keep the music settings in step once audio unlocks
  const syncAudio = () => { audio.setMusic && audio.ctx && (audio.setMusic(D.music), audio.setSfx(D.sfx)); };
  addEventListener('pointerdown', syncAudio, { once: true });
  addEventListener('keydown', syncAudio, { once: true });
}
// test hook (automation only)
if (navigator.webdriver || location.hash === '#debug') window.__DR = { G, startStage, startQuick, openShop, showResults, loadArena, ARENAS, THREE, scene, camera, buildFighter, CHARS, HATS, showcase, input, parts };
boot().catch(err => {
  console.error(err);
  setLoad(100, 'Something went wrong starting the game. Please reload.');
});
