'use strict';
// ---------- boot, game flow, input and the main loop ----------
const Game = {
  canvas: null, ctx: null, battle: null, dpr: 1, last: 0,
  mode: 'demo', level: -1, bonus: false, versus: false,
  quickOpts: { isle: 'random', mine: 3, foe: 3, ai: 1 },
  pointers: new Map(), pmode: null, endTimer: null,

  async boot() {
    this.canvas = $('game'); this.ctx = this.canvas.getContext('2d', { alpha: false });
    this.resize(); window.addEventListener('resize', () => this.resize());
    $('loadbar').style.width = '20%';
    const sdkP = SDK.init(2500);
    const fontP = Promise.race([
      Promise.all([document.fonts.load('40px "Luckiest Guy"'), document.fonts.load('600 16px Fredoka')]).catch(() => null),
      new Promise((r) => setTimeout(r, 1500)),
    ]);
    $('loadbar').style.width = '45%';
    await sdkP; SDK.loadingStart();
    Save.load();
    $('loadbar').style.width = '70%';
    await fontP;
    this.startDemo();
    $('loadbar').style.width = '100%';
    this.bindInput(); this.bindUI();
    SDK.onAdStart = () => { Snd.setMuted(true); if (this.battle) this.battle.paused = true; };
    SDK.onAdEnd = () => { Snd.setMuted(!!Snd.userMuted); if (this.battle && (this.mode === 'demo' || UI.cur === 'result')) this.battle.paused = false; };
    SDK.loadingStop();
    setTimeout(() => UI.home(), 150);
    this.last = performance.now();
    requestAnimationFrame((t) => this.loop(t));
  },

  resize() {
    this.dpr = Math.min(2, window.devicePixelRatio || 1);
    const w = Math.max(320, Math.floor(window.innerWidth * this.dpr)), h = Math.max(240, Math.floor(window.innerHeight * this.dpr));
    if (this.canvas.width !== w || this.canvas.height !== h) { this.canvas.width = w; this.canvas.height = h; }
    if (this.battle) this.battle.resize(w, h);
  },

  loop(now) {
    const dt = Math.min(0.05, (now - this.last) / 1000); this.last = now;
    const b = this.battle;
    if (b) {
      if (!SDK.adPlaying) b.update(dt);
      const ctx = this.ctx; ctx.imageSmoothingEnabled = false;
      b.draw(ctx);
      this.drawSling(ctx);
      if (this.mode !== 'demo') UI.updateHud(b);
    }
    requestAnimationFrame((t) => this.loop(t));
  },

  drawSling(ctx) {
    const b = this.battle, a = b && b.aimDrag;
    if (!a || this.mode === 'demo') return;
    const d = this.dpr; ctx.setTransform(1, 0, 0, 1, 0, 0);
    const len = Math.hypot(a.sx - a.cx, a.sy - a.cy);
    ctx.lineWidth = 3 * d; ctx.strokeStyle = 'rgba(255,255,255,0.8)'; ctx.setLineDash([6 * d, 6 * d]);
    ctx.beginPath(); ctx.moveTo(a.sx * d, a.sy * d); ctx.lineTo(a.cx * d, a.cy * d); ctx.stroke(); ctx.setLineDash([]);
    ctx.fillStyle = 'rgba(255,255,255,0.25)'; ctx.beginPath(); ctx.arc(a.sx * d, a.sy * d, 10 * d, 0, TAU); ctx.fill();
    ctx.strokeStyle = '#fff'; ctx.beginPath(); ctx.arc(a.sx * d, a.sy * d, 10 * d, 0, TAU); ctx.stroke();
    ctx.fillStyle = '#ffd23f'; ctx.strokeStyle = '#1b1f3b'; ctx.lineWidth = 3 * d; ctx.beginPath(); ctx.arc(a.cx * d, a.cy * d, 9 * d, 0, TAU); ctx.fill(); ctx.stroke();
    if (len > 10) {
      const w = WEAPON_BY_ID[b.teams[b.curTeam].weapon];
      const txt = w.kind === 'shot' ? 'AIM' : Math.round(b.power * 100) + '%';
      ctx.font = Math.round(20 * d) + 'px "Luckiest Guy", sans-serif'; ctx.textAlign = 'center'; ctx.textBaseline = 'bottom';
      ctx.lineWidth = 5 * d; ctx.strokeStyle = '#1b1f3b'; ctx.strokeText(txt, a.cx * d, (a.cy - 14) * d); ctx.fillStyle = '#fff'; ctx.fillText(txt, a.cx * d, (a.cy - 14) * d);
    }
  },

  // ---------- battles ----------
  makeBattle(cfg) {
    if (this.endTimer) { clearTimeout(this.endTimer); this.endTimer = null; }
    FX.clear();
    const b = new Battle(cfg);
    b.resize(this.canvas.width, this.canvas.height);
    this.battle = b;
    return b;
  },
  startDemo() {
    this.mode = 'demo'; UI.hudOn(false); SDK.gameplayStop();
    const isle = pick(ISLES);
    const b = this.makeBattle({
      mode: 'demo', biome: isle, seed: rndi(1, 99999), w: 820, wind: 0.6, turnTime: 30, gaps: 0,
      teams: [{ count: 3, hp: 70, ai: 1, hat: pick(HATS).id }, { count: 3, hp: 70, ai: 1 }],
      hooks: { onEnd: () => { this.endTimer = setTimeout(() => { if (this.mode === 'demo') this.startDemo(); }, 2500); } },
    });
    b.cam.zoomMul = 0.85;
  },

  availableWeapons(levelIdx) { return WEAPONS.filter((w) => w.unlock <= levelIdx).map((w) => w.id); },

  prepareLevel(i) {
    this.level = i; this.bonus = false;
    UI.buildPrebattle(i);
    UI.open('prebattle');
  },
  startLevel(i) {
    const l = LEVELS[i], S = Save.data;
    this.mode = 'campaign'; this.level = i; this.versus = false;
    const avail = this.availableWeapons(i);
    const cfg = {
      mode: 'campaign', biome: l.isle, seed: l.seed, w: l.w, wind: l.wind, turnTime: S.settings.turn, first: 0,
      lockedWeapons: WEAPONS.map((w) => w.id).filter((id) => !avail.includes(id)),
      teams: [
        { count: l.mine, hp: 100 + 15 * S.upg.shell, ai: null, hat: S.hat, pouch: S.upg.pouch, weapons: avail },
        { count: l.foe, hp: l.foeHp, ai: l.ai, weapons: avail, boss: l.boss },
      ],
    };
    this.begin(cfg, l.name, BIOMES[l.isle].name);
    if (this.bonus) { const t = this.battle.teams[0]; for (const w of WEAPONS) if (w.ammo > 0 && avail.includes(w.id)) t.ammo[w.id]++; this.bonus = false; }
  },
  startQuick(versus) {
    const q = this.quickOpts, S = Save.data;
    this.mode = versus ? 'versus' : 'quick'; this.versus = versus;
    const isle = q.isle === 'random' ? pick(ISLES) : q.isle;
    const cfg = {
      mode: this.mode, biome: isle, seed: rndi(1, 999999), w: 760 + (q.mine + q.foe) * 40, wind: 1, turnTime: S.settings.turn, first: versus ? 0 : 0,
      teams: versus
        ? [{ count: q.mine, hp: 100, ai: null, hat: S.hat, name: 'Player 1' }, { count: q.foe, hp: 100, ai: null, name: 'Player 2' }]
        : [{ count: q.mine, hp: 100 + 15 * S.upg.shell, ai: null, hat: S.hat, pouch: S.upg.pouch }, { count: q.foe, hp: 100, ai: q.ai }],
    };
    this.begin(cfg, versus ? '2 Player Battle' : 'Quick Battle', BIOMES[isle].name);
  },
  begin(cfg, title, sub) {
    this.lastCfg = cfg;
    cfg.hooks = {
      onTurn: (u, team) => this.onTurn(u, team),
      onEnd: (r) => this.onEnd(r),
      onMessage: (m, c, small) => UI.toast(m, c, small ? 1500 : 2200),
      onFire: () => { UI.tip(null); },
      onState: (s) => { if (s === 'flight') UI.tip(null); },
    };
    const b = this.makeBattle(cfg);
    UI.stack = []; UI.show(null); UI.hudOn(true); UI.buildTeams(b); UI.tip(null);
    $('keys').classList.toggle('hidden', 'ontouchstart' in window && !window.matchMedia('(pointer:fine)').matches);
    UI.banner(title, sub, '#fff', 1800);
    SDK.gameplayStart();
    Save.data.stats.battles++; Save.save();
  },

  onTurn(u, team) {
    if (this.mode === 'demo') return;
    const human = team.human;
    let t2 = human ? (this.versus ? team.name + ' — your move!' : 'Your turn!') : 'Enemy turn';
    UI.banner(u.name, t2, team.style.ui, 1100);
    UI.tip(null);
    if (this.mode === 'campaign' && this.level === 0 && human) {
      const n = team.turns;
      if (n === 1) UI.tip('<b>Drag back</b> anywhere and <b>let go</b> to fire!<br>Pull further for more power.');
      else if (n === 2) UI.tip('Walk with <b>◀ ▶</b> · hop with <b>⤒</b>.<br>Knock lobsters into the <b>sea</b> for an instant splash-out!');
      else if (n === 3) UI.tip('Mind the <b>WIND</b> up top. Try the <b>Coconut</b> from the weapon button: it bounces!');
    }
  },

  onEnd(r) {
    SDK.gameplayStop();
    const b = this.battle, S = Save.data;
    const st = r.stats;
    S.stats.kills += st.kills; S.stats.splashes += st.splashes; S.stats.shots += st.shots;
    this.endTimer = setTimeout(() => {
      let res;
      if (this.mode === 'campaign') {
        const i = this.level, l = LEVELS[i], win = r.winner === 0;
        const alive = r.alive[0], turns = r.turns[0];
        const stars = win ? 1 + (alive >= Math.ceil(l.mine / 2) ? 1 : 0) + (turns <= l.par ? 1 : 0) : 0;
        const coins = win ? 30 + 6 * i + 10 * stars + st.kills * 4 : 8 + st.kills * 4;
        const prev = Save.level(l.id).stars || 0;
        if (win) { S.levels[l.id] = { stars: Math.max(prev, stars) }; S.stats.wins++; if (i === 0) S.tutorial = true; }
        S.coins += coins;
        const nw = win && i + 1 < LEVELS.length ? WEAPONS.filter((w) => w.unlock === i + 1) : [];
        res = {
          win, title: win ? (l.boss ? 'THE KING FALLS!' : 'VICTORY!') : 'WASHED UP!', stars,
          sub: win ? (nw.length ? 'Unlocked: ' + nw.map((w) => w.name).join(', ') + '!' : l.name + ' cleared') : 'The lobsters hold the beach. Try again!',
          coins, next: win && i + 1 < LEVELS.length,
          lines: [['Lobsters bonked', st.kills], ['Splashed into the sea', st.splashes], ['Crabs standing', alive + '/' + r.total[0]], ['Your turns', turns + ' (par ' + l.par + ')']],
        };
      } else if (this.mode === 'quick') {
        const win = r.winner === 0;
        const coins = Math.round((win ? 25 + st.kills * 4 : 6 + st.kills * 3) * [1, 1.3, 1.7][this.quickOpts.ai]);
        S.coins += coins; if (win) S.stats.wins++;
        res = { win, title: win ? 'VICTORY!' : 'WASHED UP!', sub: win ? 'The beach is yours!' : 'Better luck next tide.', coins, lines: [['Lobsters bonked', st.kills], ['Splashed into the sea', st.splashes], ['Damage dealt', st.dealt]] };
      } else {
        const w = r.winner;
        res = { win: true, title: w < 0 ? 'DRAW!' : (b.teams[w].name + ' WINS!'), sub: w < 0 ? 'Everyone went for a swim.' : (w === 0 ? 'The crabs rule the beach!' : 'The lobsters rule the beach!'), coins: 0, lines: [['Crabs left', r.alive[0]], ['Lobsters left', r.alive[1]]] };
      }
      Save.save();
      this.lastResult = res;
      if (res.win) { Snd.play('win'); SDK.happytime(); } else Snd.play('lose');
      UI.hudOn(false); UI.showResult(res);
    }, 1800);
  },

  async midgame() { await SDK.ad('midgame'); },

  pause() {
    if (!this.battle || this.mode === 'demo' || this.battle.over) return;
    if (UI.cur === 'pause' || UI.cur === 'settings' || UI.cur === 'weapons') return;
    this.battle.paused = true; this.battle.input.left = this.battle.input.right = false; this.battle.charging = false; this.battle.aimDrag = null;
    SDK.gameplayStop(); UI.show('pause');
  },
  resume() { UI.show(null); if (this.battle) this.battle.paused = false; SDK.gameplayStart(); },
  quitToMenu() { UI.hudOn(false); this.startDemo(); UI.home(); },

  openWeapons() {
    const b = this.battle;
    if (!b || this.mode === 'demo' || b.state !== 'control' || !b.teams[b.curTeam].human) return;
    b.paused = true; b.charging = false; b.aimDrag = null;
    UI.buildWeapons(b); UI.show('weapons');
  },
  closeWeapons() { UI.show(null); if (this.battle) this.battle.paused = false; },

  humanControl() { const b = this.battle; return b && this.mode !== 'demo' && !b.paused && b.state === 'control' && b.teams[b.curTeam].human; },

  // ---------- input ----------
  bindInput() {
    const cv = this.canvas;
    const gesture = () => { Snd.init(); Snd.resume(); if (!Snd.musicOn) Snd.startMusic(); };
    window.addEventListener('pointerdown', gesture, { capture: true });
    window.addEventListener('keydown', gesture, { capture: true });
    cv.addEventListener('contextmenu', (e) => e.preventDefault());
    document.addEventListener('contextmenu', (e) => e.preventDefault());
    cv.addEventListener('pointerdown', (e) => this.onDown(e));
    cv.addEventListener('pointermove', (e) => this.onMove(e));
    cv.addEventListener('pointerup', (e) => this.onUp(e));
    cv.addEventListener('pointercancel', (e) => this.onUp(e, true));
    cv.addEventListener('wheel', (e) => { e.preventDefault(); if (this.battle && this.mode !== 'demo') this.battle.zoomBy(e.deltaY > 0 ? 0.9 : 1.11); }, { passive: false });
    window.addEventListener('keydown', (e) => this.onKey(e, true));
    window.addEventListener('keyup', (e) => this.onKey(e, false));
    document.addEventListener('visibilitychange', () => { if (document.hidden) { this.pause(); Snd.setMuted(true); } else Snd.setMuted(!!Snd.userMuted); });
    window.addEventListener('blur', () => { if (this.battle) { this.battle.input.left = this.battle.input.right = this.battle.input.up = this.battle.input.down = false; } });
    // on-screen buttons
    const hold = (id, key) => {
      const el = $(id);
      const on = (e) => { e.preventDefault(); if (this.battle) this.battle.input[key] = true; el.classList.add('on'); el.setPointerCapture && el.setPointerCapture(e.pointerId); };
      const off = () => { if (this.battle) this.battle.input[key] = false; el.classList.remove('on'); };
      el.addEventListener('pointerdown', on); el.addEventListener('pointerup', off); el.addEventListener('pointercancel', off); el.addEventListener('lostpointercapture', off);
    };
    hold('h-left', 'left'); hold('h-right', 'right');
    $('h-jump').addEventListener('pointerdown', (e) => { e.preventDefault(); if (this.battle) this.battle.jump(false); });
    $('h-weapon').addEventListener('click', () => { Snd.play('click'); this.openWeapons(); });
    $('h-pause').addEventListener('click', () => { Snd.play('click'); this.pause(); });
  },
  onDown(e) {
    const b = this.battle; if (!b || this.mode === 'demo' || b.paused) return;
    this.canvas.setPointerCapture(e.pointerId);
    this.pointers.set(e.pointerId, { x: e.clientX, y: e.clientY, sx: e.clientX, sy: e.clientY });
    if (this.pointers.size >= 2) { this.pmode = 'pan2'; b.aimDrag = null; return; }
    if (e.button === 1 || e.button === 2) { this.pmode = 'pan'; return; }
    if (this.humanControl()) {
      if (b.targetMode) { this.pmode = 'target'; return; }
      this.pmode = 'aim'; b.aimDrag = { sx: e.clientX, sy: e.clientY, cx: e.clientX, cy: e.clientY };
      return;
    }
    this.pmode = 'pan';
  },
  onMove(e) {
    const b = this.battle; if (!b || this.mode === 'demo') return;
    b.pointerWorld = b.toWorld(e.clientX * this.dpr, e.clientY * this.dpr);
    const p = this.pointers.get(e.pointerId); if (!p) return;
    const dx = e.clientX - p.x, dy = e.clientY - p.y; p.x = e.clientX; p.y = e.clientY;
    if (this.pmode === 'pan') b.pan(dx * this.dpr, dy * this.dpr);
    else if (this.pmode === 'pan2') b.pan(dx * this.dpr / this.pointers.size, dy * this.dpr / this.pointers.size);
    else if (this.pmode === 'target') { if (Math.hypot(e.clientX - p.sx, e.clientY - p.sy) > 14) this.pmode = 'pan'; }
    else if (this.pmode === 'aim' && b.aimDrag) {
      const a = b.aimDrag; a.cx = e.clientX; a.cy = e.clientY;
      const vx = a.sx - a.cx, vy = a.sy - a.cy, len = Math.hypot(vx, vy);
      if (len < 8 || !b.cur) return;
      if (Math.abs(vx) > 3) b.cur.facing = vx >= 0 ? 1 : -1;
      b.cur.aim = clamp(Math.atan2(vy, Math.abs(vx)), -1.55, 1.3);
      b.power = clamp(len / (Math.min(window.innerWidth, window.innerHeight) * 0.32), 0.05, 1);
    }
  },
  onUp(e, cancel) {
    const b = this.battle; const p = this.pointers.get(e.pointerId);
    this.pointers.delete(e.pointerId);
    if (!b || !p) return;
    const mode = this.pmode;
    if (this.pointers.size === 0) this.pmode = null;
    if (cancel) { b.aimDrag = null; return; }
    if (mode === 'target' && this.humanControl()) {
      const w = b.toWorld(e.clientX * this.dpr, e.clientY * this.dpr);
      b.targetTap(w.x, w.y);
    } else if (mode === 'aim' && b.aimDrag && this.humanControl()) {
      const a = b.aimDrag, len = Math.hypot(a.sx - a.cx, a.sy - a.cy);
      const w = WEAPON_BY_ID[b.teams[b.curTeam].weapon];
      b.aimDrag = null;
      if (w.kind === 'mine') { b.fire(1); return; }
      if (len >= 14) b.fire(b.power);
      else UI.toast('Drag back, then let go!', '#fff', 1200);
    } else b.aimDrag = null;
  },
  onKey(e, down) {
    const k = e.key;
    if ([' ', 'ArrowLeft', 'ArrowRight', 'ArrowUp', 'ArrowDown', 'Tab'].includes(k) || e.code === 'Space') e.preventDefault();
    const b = this.battle;
    if (!b || this.mode === 'demo') return;
    if (down && (k === 'Escape' || k === 'p' || k === 'P')) {
      if (UI.cur === 'weapons') this.closeWeapons(); else if (UI.cur === 'pause') this.resume(); else this.pause();
      return;
    }
    if (UI.cur === 'weapons' && down && (k === 'Tab' || k === 'q' || k === 'Q')) { this.closeWeapons(); return; }
    if (b.paused) return;
    const I = b.input;
    switch (k) {
      case 'ArrowLeft': case 'a': case 'A': I.left = down; break;
      case 'ArrowRight': case 'd': case 'D': I.right = down; break;
      case 'ArrowUp': case 'w': case 'W': I.up = down; break;
      case 'ArrowDown': case 's': case 'S': I.down = down; break;
      case ' ': if (down && !e.repeat) b.startCharge(); if (!down) b.releaseCharge(); break;
      case 'Enter': if (down && !e.repeat) b.jump(false); break;
      case 'Backspace': if (down && !e.repeat) b.jump(true); break;
      case 'Tab': case 'q': case 'Q': if (down && !e.repeat) this.openWeapons(); break;
      default:
        if (down && /^[0-9]$/.test(k) && this.humanControl()) { const i = k === '0' ? 9 : +k - 1; if (WEAPONS[i] && b.selectWeapon(WEAPONS[i].id)) Snd.play('select'); }
    }
  },

  // ---------- menu wiring ----------
  bindUI() {
    document.querySelectorAll('[data-back]').forEach((el) => el.addEventListener('click', () => { UI.click(); UI.back(); }));
    document.querySelectorAll('[data-close-weapons]').forEach((el) => el.addEventListener('click', () => { UI.click(); this.closeWeapons(); }));
    $('b-play').onclick = () => { UI.click(); if (!Save.data.tutorial && Save.unlockedCount() === 1) this.startLevel(0); else UI.open('campaign'); };
    $('b-quick').onclick = () => { UI.click(); this.versus = false; UI.buildQuick(false); UI.open('quick'); };
    $('b-versus').onclick = () => { UI.click(); this.versus = true; UI.buildQuick(true); UI.open('quick'); };
    $('b-shop').onclick = () => { UI.click(); UI.open('shop'); };
    $('b-daily').onclick = () => { const c = Daily.claim(); if (c) { Snd.play('pickup'); UI.toast('+' + c + ' coins! Day ' + Save.data.daily.streak + ' streak', '#ffd23f', 2200); } UI.buildMenu(); };
    $('b-settings').onclick = () => { UI.click(); UI.open('settings'); };
    $('b-sound').onclick = () => { Snd.userMuted = !Snd.userMuted; Snd.setMuted(Snd.userMuted); UI.buildMenu(); UI.click(); };
    document.querySelectorAll('#shop .tabs button').forEach((b) => b.addEventListener('click', () => { UI.click(); UI.shopTab = b.dataset.tab; UI.buildShop(); }));
    $('q-go').onclick = () => { UI.click(); this.startQuick(this.versus); };
    $('pb-go').onclick = () => { UI.click(); this.startLevel(this.level); };
    $('pb-bonus').onclick = async () => {
      $('pb-bonus').disabled = true;
      const ok = await SDK.ad('rewarded');
      if (ok) { this.bonus = true; Snd.play('pickup'); $('pb-bonus').innerHTML = '✔ Bonus crate packed!'; } else { $('pb-bonus').disabled = false; UI.toast('Ad not available right now', '#fff'); }
    };
    $('p-resume').onclick = () => { UI.click(); this.resume(); };
    $('p-restart').onclick = () => { UI.click(); this.restart(); };
    $('p-settings').onclick = () => { UI.click(); UI.open('settings'); };
    $('p-quit').onclick = () => { UI.click(); SDK.gameplayStop(); this.quitToMenu(); };
    $('r-double').onclick = async () => {
      $('r-double').disabled = true;
      const ok = await SDK.ad('rewarded');
      if (ok && this.lastResult) { Save.data.coins += this.lastResult.coins; Save.save(); $('r-coins').textContent = '+' + this.lastResult.coins * 2; Snd.play('coin'); $('r-double').classList.add('hidden'); }
      else $('r-double').disabled = false;
    };
    $('r-menu').onclick = () => { UI.click(); this.quitToMenu(); };
    $('r-retry').onclick = async () => { UI.click(); await this.midgame(); this.restart(); };
    $('r-next').onclick = async () => { UI.click(); await this.midgame(); this.quitToMenuSilently(); this.prepareLevel(this.level + 1); };
  },
  quitToMenuSilently() { UI.hudOn(false); this.startDemo(); UI.stack = ['menu', 'campaign']; UI.show('campaign'); UI.buildCampaign(); },
  restart() {
    if (this.mode === 'campaign') this.startLevel(this.level);
    else if (this.mode === 'quick' || this.mode === 'versus') this.startQuick(this.mode === 'versus');
  },
};

window.addEventListener('load', () => { Game.boot(); });
