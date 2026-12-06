'use strict';
// ---------- DOM UI: menus, garage, HUD, results ----------
const $ = (id) => document.getElementById(id);
const SCREENS = ['loading', 'menu', 'tracks', 'garage', 'settings', 'pause', 'results'];
const PREVIEW_BG = { kitchen: '#c98b52', rug: '#3aa7a0', sand: '#efd193', bath: '#e3edf7', workshop: '#2f8f6a', garden: '#66ba48', snow: '#55618f', desk: '#3d2a1e' };
const MEDAL_COL = ['#d6d2c6', '#d08a4a', '#c9d2dc', '#ffcf3a'];
const LOCK_SVG = '<svg viewBox="0 0 24 24"><rect x="4" y="10" width="16" height="11" rx="3" fill="#fff" stroke="#1d2340" stroke-width="2"/><path d="M8 10V7a4 4 0 0 1 8 0v3" fill="none" stroke="#fff" stroke-width="3"/></svg>';

const Geo = [];
function geo(i) { return Geo[i] || (Geo[i] = buildTrack(TRACKS[i], i)); }

function carIcon(def, color, w, h) {
  const cv = makeCanvas(w * 2, h * 2);
  const c = cv.getContext('2d');
  c.scale(2, 2); c.translate(w / 2, h / 2);
  const s = Math.min(w / 54, h / 34);
  c.scale(s, s); c.rotate(-0.35);
  c.fillStyle = 'rgba(0,0,0,.18)'; c.beginPath(); c.ellipse(3, 6, 24, 14, 0, 0, TAU); c.fill();
  drawCar(c, def.kind, color);
  return cv;
}

const UI = {
  cur: null,
  show(id) {
    for (const s of SCREENS) $(s).classList.toggle('hidden', s !== id);
    this.cur = id;
  },
  hideAll() { for (const s of SCREENS) $(s).classList.add('hidden'); this.cur = null; },

  toast(msg, ms) {
    const t = $('toast');
    t.textContent = msg; t.classList.remove('hidden');
    t.style.animation = 'none'; void t.offsetWidth; t.style.animation = '';
    clearTimeout(this._tt);
    this._tt = setTimeout(() => t.classList.add('hidden'), ms || 1800);
  },

  // ---------- menu ----------
  menu() {
    $('mCoins').textContent = Save.data.coins;
    $('mStars').textContent = Save.totalStars() + '/' + TRACKS.length * 3;
    this.show('menu');
  },

  // ---------- track select ----------
  tracks(mode) {
    Game.mode = mode;
    $('mRace').classList.toggle('on', mode === 'race');
    $('mTrial').classList.toggle('on', mode === 'trial');
    $('tTitle').textContent = mode === 'race' ? 'Pick a table' : 'Time Trial';
    $('tSub').textContent = mode === 'race' ? 'Finish in the top 3 to unlock the next track. 3 laps, 6 racers, items on.' : 'Race your own ghost. Beat the target times for medals and coins.';
    $('tStars').textContent = Save.totalStars() + '/' + TRACKS.length * 3;
    const unl = Save.unlockedTracks();
    const grid = $('tGrid');
    grid.innerHTML = '';
    TRACKS.forEach((t, i) => {
      const rec = Save.track(t.id);
      const locked = i >= unl;
      const b = document.createElement('button');
      b.className = 'tcard' + (locked ? ' locked' : '');
      const stars = [0, 1, 2].map((k) => '<i class="star' + (k < rec.stars ? '' : ' off') + '"></i>').join('');
      const right = mode === 'race'
        ? '<span>' + stars + '</span><span>' + (rec.best ? fmtTime(rec.best) : '') + '</span>'
        : '<span><i class="medal" style="background:' + MEDAL_COL[rec.medal || 0] + '"></i> ' + (rec.trial ? fmtTime(rec.trial) : 'No time yet') + '</span><span>' + fmtTime(trialTargets(i)[0]) + '</span>';
      b.innerHTML = '<canvas width="320" height="200"></canvas><span class="num">' + (i + 1) + '</span>' +
        '<div class="tinfo"><div class="tn"></div><div class="tp"></div><div class="ts">' + right + '</div></div>' +
        (locked ? '<div class="lock">' + LOCK_SVG + '<span>Top 3 on ' + TRACKS[i - 1].name + '</span></div>' : '');
      b.querySelector('.tn').textContent = t.name;
      b.querySelector('.tp').textContent = t.place + (t.night ? ' · night' : '');
      grid.appendChild(b);
      this.drawPreview(b.querySelector('canvas'), i);
      b.addEventListener('click', () => {
        if (locked) { Sound.sfx('deny'); this.toast('Finish top 3 on ' + TRACKS[i - 1].name + ' first'); return; }
        Sound.sfx('click');
        Game.startRace(i, mode);
      });
    });
    this.show('tracks');
  },
  drawPreview(cv, i) {
    const T = geo(i), c = cv.getContext('2d');
    const W = cv.width, H = cv.height;
    c.fillStyle = PREVIEW_BG[T.def.theme]; c.fillRect(0, 0, W, H);
    const s = Math.min(W / T.W, H / T.H) * 1.05;
    c.save(); c.translate(W / 2, H / 2); c.scale(s, s); c.translate(-T.W / 2, -T.H / 2);
    const p = new Path2D(); T.S.forEach((q, k) => (k ? p.lineTo(q.x, q.y) : p.moveTo(q.x, q.y))); p.closePath();
    c.lineJoin = 'round';
    c.strokeStyle = 'rgba(0,0,0,.25)'; c.lineWidth = HALF * 2 + 50; c.save(); c.translate(14, 20); c.stroke(p); c.restore();
    c.strokeStyle = T.def.rail; c.lineWidth = HALF * 2 + 40; c.stroke(p);
    c.strokeStyle = T.def.road; c.lineWidth = HALF * 2; c.stroke(p);
    const s0 = T.S[0];
    c.strokeStyle = '#fff'; c.lineWidth = 34; c.beginPath(); c.moveTo(s0.x + s0.nx * HALF, s0.y + s0.ny * HALF); c.lineTo(s0.x - s0.nx * HALF, s0.y - s0.ny * HALF); c.stroke();
    c.restore();
  },

  // ---------- garage ----------
  garage() {
    this.gSel = Save.data.car;
    this.gTab('cars');
    this.renderGarage();
    this.show('garage');
  },
  gTab(t) {
    this.tab = t;
    $('tabCars').classList.toggle('yel', t === 'cars');
    $('tabUpg').classList.toggle('yel', t === 'upg');
    $('gCars').classList.toggle('hidden', t !== 'cars');
    $('gUpg').classList.toggle('hidden', t !== 'upg');
  },
  paintOf(id) { return Save.data.paint[id] || CARS.find((c) => c.id === id).color; },
  renderGarage() {
    const d = Save.data;
    $('gCoins').textContent = d.coins;
    const def = CARS.find((c) => c.id === this.gSel);
    const owned = !!d.cars[def.id];
    $('gName').textContent = def.name;
    $('gDesc').textContent = def.desc;
    const st = [['Speed', def.spd], ['Accel', def.acc], ['Grip', def.grip], ['Drift', def.drift]];
    $('gStats').innerHTML = st.map(([n, v]) => '<div class="stat"><span>' + n + '</span><div class="sb"><i style="width:' + v * 20 + '%"></i></div></div>').join('');
    const pal = $('gPaints');
    pal.innerHTML = '';
    const curP = this.paintOf(def.id);
    for (const col of [def.color].concat(PAINTS.filter((p) => p !== def.color))) {
      const b = document.createElement('button');
      b.style.background = col; if (col === curP) b.className = 'on';
      b.setAttribute('aria-label', 'Paint');
      b.addEventListener('click', () => { Save.data.paint[def.id] = col; Save.save(); Sound.sfx('click'); this.renderGarage(); });
      pal.appendChild(b);
    }
    const act = $('gAction');
    if (!owned) {
      act.innerHTML = 'Buy <i class="coin"></i> ' + def.price;
      act.className = 'btn ' + (d.coins >= def.price ? 'grn' : '');
      act.disabled = false;
    } else if (d.car === def.id) { act.textContent = 'Selected ✓'; act.className = 'btn'; act.disabled = true; }
    else { act.textContent = 'Drive this car'; act.className = 'btn yel'; act.disabled = false; }
    // car list
    const grid = $('gCars');
    grid.innerHTML = '';
    for (const c of CARS) {
      const b = document.createElement('button');
      const own = !!d.cars[c.id];
      b.className = 'ccard' + (c.id === this.gSel ? ' sel' : '') + (own ? '' : ' locked');
      b.appendChild(carIcon(c, this.paintOf(c.id), 120, 90));
      const n = document.createElement('div'); n.className = 'cn'; n.textContent = c.name; b.appendChild(n);
      const p = document.createElement('div'); p.className = 'cp';
      p.innerHTML = own ? (d.car === c.id ? 'Driving' : 'Owned') : '<i class="coin" style="width:16px;height:16px"></i>' + c.price;
      b.appendChild(p);
      b.addEventListener('click', () => { this.gSel = c.id; Sound.sfx('click'); this.renderGarage(); });
      grid.appendChild(b);
    }
    // upgrades
    const up = $('gUpg');
    up.innerHTML = '<p class="sub" style="margin-bottom:8px">Upgrades work on every car you own.</p>';
    for (const u of UPGRADES) {
      const lv = d.upg[u.id];
      const cost = UPG_COST[lv];
      const row = document.createElement('div'); row.className = 'ucard';
      row.innerHTML = '<div class="un"></div><div class="ud"></div><div class="pips">' + Array.from({ length: UPG_MAX }, (_, k) => '<i class="' + (k < lv ? 'on' : '') + '"></i>').join('') + '</div>';
      row.querySelector('.un').textContent = u.name;
      row.querySelector('.ud').textContent = u.desc;
      const b = document.createElement('button');
      if (lv >= UPG_MAX) { b.className = 'btn sm'; b.textContent = 'Max'; b.disabled = true; }
      else { b.className = 'btn sm ' + (d.coins >= cost ? 'grn' : ''); b.innerHTML = '<i class="coin" style="width:18px;height:18px"></i>' + cost; }
      b.addEventListener('click', () => {
        if (lv >= UPG_MAX) return;
        if (d.coins < cost) { Sound.sfx('deny'); this.toast('Not enough coins'); return; }
        d.coins -= cost; d.upg[u.id]++; Save.save(); Sound.sfx('buy'); this.toast(u.name + ' level ' + d.upg[u.id] + '!'); this.renderGarage();
      });
      row.appendChild(b);
      up.appendChild(row);
    }
  },
  garageAction() {
    const d = Save.data, def = CARS.find((c) => c.id === this.gSel);
    if (!d.cars[def.id]) {
      if (d.coins < def.price) { Sound.sfx('deny'); this.toast('Not enough coins: win races to earn more'); return; }
      d.coins -= def.price; d.cars[def.id] = true; d.car = def.id; Save.save();
      Sound.sfx('unlock'); this.toast(def.name + ' is yours!');
    } else { d.car = def.id; Save.save(); Sound.sfx('click'); }
    this.renderGarage();
  },
  garageTick(t) {
    const cv = $('gcv');
    if (!cv || this.cur !== 'garage') return;
    const r = cv.getBoundingClientRect();
    const dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.round(r.width * dpr), h = Math.round(r.height * dpr);
    if (cv.width !== w || cv.height !== h) { cv.width = w; cv.height = h; }
    const c = cv.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, w, h);
    const s = Math.min(w / 80, h / 52);
    c.translate(w / 2, h * 0.52); c.scale(s, s);
    c.fillStyle = 'rgba(29,35,64,.12)'; c.beginPath(); c.ellipse(0, 4, 34, 20, 0, 0, TAU); c.fill();
    c.strokeStyle = 'rgba(29,35,64,.25)'; c.lineWidth = 1; c.beginPath(); c.ellipse(0, 4, 34, 20, 0, 0, TAU); c.stroke();
    const def = CARS.find((x) => x.id === this.gSel);
    c.rotate(t * 0.6);
    c.fillStyle = 'rgba(0,0,0,.2)'; rrect(c, -20, -11, 44, 26, 8); c.fill();
    drawCar(c, def.kind, this.paintOf(def.id));
  },

  // ---------- settings ----------
  settings(back) {
    this.setBack = back;
    const s = Save.data.settings;
    $('sMus').value = Math.round(s.music * 100);
    $('sSfx').value = Math.round(s.sfx * 100);
    $('sShake').textContent = s.shake ? 'On' : 'Off';
    $('sQual').textContent = { auto: 'Auto', high: 'High', medium: 'Medium', low: 'Low' }[s.quality];
    $('sTouch').textContent = { auto: 'Auto', on: 'On', off: 'Off' }[s.touch];
    this.show('settings');
  },

  // ---------- HUD ----------
  hudInit(race) {
    $('hud').classList.remove('hidden');
    $('hCoinsPill').classList.toggle('hidden', race.mode !== 'race');
    $('itemSlot').classList.toggle('hidden', race.mode === 'trial');
    $('tI').classList.toggle('hidden', race.mode === 'trial');
    $('banner').textContent = ''; $('sub').textContent = '';
    $('hint').classList.add('hidden'); $('reset').classList.add('hidden');
    this.lastItem = undefined;
    // minimap
    const T = race.T, mc = $('mini');
    const ar = T.W / T.H;
    mc.width = 360; mc.height = Math.round(360 / ar);
    const s = Math.min(mc.width / T.W, mc.height / T.H) * 0.92;
    this.mini = { s, ox: (mc.width - T.W * s) / 2, oy: (mc.height - T.H * s) / 2, path: new Path2D() };
    T.S.forEach((q, k) => (k ? this.mini.path.lineTo(q.x, q.y) : this.mini.path.moveTo(q.x, q.y)));
    this.mini.path.closePath();
  },
  hudHide() { $('hud').classList.add('hidden'); },
  hud(race) {
    const p = race.player;
    if (!p) return;
    const n = race.cars.length;
    const pos = $('hpos');
    const ph = n > 1 ? p.place + '<small>' + ({ 1: 'st', 2: 'nd', 3: 'rd' }[p.place] || 'th') + '</small>' : '';
    if (pos._v !== ph) { pos.innerHTML = ph; pos._v = ph; }
    pos.style.display = n > 1 ? '' : 'none';
    const lap = clamp(p.lap, 1, race.laps);
    $('hlap').textContent = 'Lap ' + lap + '/' + race.laps;
    $('htime').textContent = race.state === 'countdown' ? '0:00.00' : fmtTime(p.finished ? p.finishTime : Math.max(0.001, race.t));
    $('hcoins').textContent = race.coinsGot;
    // boost / drift meter
    const bf = $('boostFill');
    if (p.drifting) {
      const v = clamp(p.driftT / DRIFT_LV[2], 0, 1);
      bf.style.width = (v * 100).toFixed(1) + '%';
      bf.style.background = p.driftLv ? DRIFT_COL[p.driftLv - 1] : '#c9cfe0';
    } else if (p.boostT > 0) { bf.style.width = clamp(p.boostT / 1.3, 0, 1) * 100 + '%'; bf.style.background = '#ff8a1f'; }
    else bf.style.width = '0%';
    // item slot
    let it = p.roll > 0 ? 'roll' : p.item ? p.item + (p.itemN > 1 ? p.itemN : '') : null;
    if (p.roll > 0) {
      const k = Math.floor(race.clock * 14) % 4;
      it = 'roll' + k;
    }
    if (it !== this.lastItem) {
      const ic = $('itemCv').getContext('2d');
      ic.setTransform(1, 0, 0, 1, 0, 0); ic.clearRect(0, 0, 120, 120);
      ic.translate(60, 60);
      let draw = p.item;
      if (p.roll > 0) { draw = ['ball', 'turbo', 'spill', 'shield'][Math.floor(race.clock * 14) % 4]; Sound.sfx('tick'); ic.globalAlpha = 0.7; }
      if (draw) drawItemIcon(ic, draw === 'turbo3' && p.itemN < 3 ? (p.itemN === 1 ? 'turbo' : 'turbo3') : draw, 100);
      if (draw === 'turbo3' && p.itemN === 2) { /* show two */ }
      ic.globalAlpha = 1;
      if (p.item && this.lastItem && this.lastItem.startsWith('roll')) { const s = $('itemSlot'); s.classList.remove('got'); void s.offsetWidth; s.classList.add('got'); }
      this.lastItem = it;
    }
    $('reset').classList.toggle('hidden', !(p.offT > 2.5 || p.wrongT > 2 || (p.stuckT > 2 && p.ctrl.throttle > 0)) || p.finished || race.state !== 'race');
    this.drawMini(race);
  },
  drawMini(race) {
    const mc = $('mini'), c = mc.getContext('2d'), m = this.mini;
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, mc.width, mc.height);
    c.translate(m.ox, m.oy); c.scale(m.s, m.s);
    c.lineJoin = 'round';
    c.strokeStyle = 'rgba(255,255,255,.9)'; c.lineWidth = HALF * 2 + 50; c.stroke(m.path);
    c.strokeStyle = race.T.def.road; c.lineWidth = HALF * 2 - 10; c.stroke(m.path);
    const s0 = race.T.S[0];
    c.strokeStyle = '#1d2340'; c.lineWidth = 40; c.beginPath(); c.moveTo(s0.x + s0.nx * HALF * 1.3, s0.y + s0.ny * HALF * 1.3); c.lineTo(s0.x - s0.nx * HALF * 1.3, s0.y - s0.ny * HALF * 1.3); c.stroke();
    const cars = race.cars.slice().sort((a, b) => a.isPlayer - b.isPlayer);
    for (const car of cars) {
      const r = car.isPlayer ? 95 : 70;
      c.fillStyle = '#1d2340'; circle(c, car.x, car.y, r + 22); c.fill();
      c.fillStyle = car.isPlayer ? '#ffffff' : car.color; circle(c, car.x, car.y, r); c.fill();
      if (car.isPlayer) { c.fillStyle = '#ff4d3d'; circle(c, car.x, car.y, r * 0.5); c.fill(); }
    }
  },
  banner(text, cls, ms) {
    const b = $('banner');
    b.textContent = text; b.className = (cls || '') + ' anim';
    void b.offsetWidth;
    clearTimeout(this._bt);
    if (ms) this._bt = setTimeout(() => { b.textContent = ''; }, ms);
  },
  sub(text, ms) {
    const s = $('sub'); s.textContent = text;
    clearTimeout(this._st);
    if (ms) this._st = setTimeout(() => { s.textContent = ''; }, ms);
  },
  hint(html, ms) {
    const h = $('hint');
    if (!html) { h.classList.add('hidden'); return; }
    h.innerHTML = html; h.classList.remove('hidden');
    clearTimeout(this._ht);
    if (ms) this._ht = setTimeout(() => h.classList.add('hidden'), ms);
  },

  // ---------- results ----------
  results(r) {
    $('rplace').textContent = r.trial ? fmtTime(r.time) : ORD(r.place) + (r.place <= 3 ? '!' : '');
    $('rplace').style.color = r.trial ? '#fff' : r.place === 1 ? '#ffcf3a' : r.place <= 3 ? '#fff' : '#c9cfe0';
    $('rtrack').textContent = r.trackName + (r.trial ? (r.newBest ? ' · New record!' : ' · Best ' + fmtTime(r.best)) : (r.bestLap ? ' · Best lap ' + fmtTime(r.bestLap) : ''));
    const st = $('rstars');
    st.innerHTML = '';
    const total = r.trial ? 3 : 3;
    const got = r.trial ? r.medal : r.stars;
    for (let i = 0; i < total; i++) {
      const s = document.createElement('i');
      s.className = 'star' + (i < got ? ' pop' : ' off');
      if (i < got) { s.style.animationDelay = (0.25 + i * 0.22) + 's'; setTimeout(() => Sound.sfx('star', i), 250 + i * 220); }
      st.appendChild(s);
    }
    const list = $('rlist');
    list.innerHTML = '';
    if (r.trial) {
      const tg = r.targets;
      ['Gold', 'Silver', 'Bronze'].forEach((nm, k) => {
        const row = document.createElement('div');
        row.className = 'rrow' + (r.time <= tg[k] ? ' me' : '');
        row.innerHTML = '<span class="rp"><i class="medal" style="background:' + MEDAL_COL[3 - k] + '"></i></span><span></span><span>' + nm + '</span><span class="rt">' + fmtTime(tg[k]) + '</span>';
        list.appendChild(row);
      });
    } else {
      r.order.forEach((c) => {
        const row = document.createElement('div');
        row.className = 'rrow' + (c.isPlayer ? ' me' : '');
        row.innerHTML = '<span class="rp">' + c.place + '</span>';
        row.appendChild(carIcon(c.def, c.color, 46, 32));
        const nm = document.createElement('span'); nm.textContent = c.name; row.appendChild(nm);
        const tm = document.createElement('span'); tm.className = 'rt'; tm.textContent = fmtTime(c.time); row.appendChild(tm);
        list.appendChild(row);
      });
    }
    const rc = $('rcoins');
    rc.innerHTML = '';
    for (const [lab, v] of r.coinRows) {
      const s = document.createElement('span'); s.innerHTML = lab + ' <b>+' + v + '</b>'; rc.appendChild(s);
    }
    $('rDouble').classList.toggle('hidden', !r.earned);
    $('rDouble').disabled = false;
    const canNext = r.trackIndex < TRACKS.length - 1 && r.trackIndex + 1 < Save.unlockedTracks();
    $('rNext').classList.toggle('hidden', !canNext);
    this.show('results');
  },
};

function trialTargets(i) {
  // gold, silver, bronze total race times, scaled from track length
  const par = TRACKS[i].par;
  return [par * 0.98, par * 1.07, par * 1.18];
}
