'use strict';
// ---------- menus, HUD and result screens ----------
const SCREENS = ['loading', 'menu', 'campaign', 'prebattle', 'quick', 'shop', 'settings', 'weapons', 'pause', 'result'];
const UI = {
  stack: [],
  show(id) {
    for (const s of SCREENS) $(s).classList.toggle('hidden', s !== id);
    this.cur = id;
  },
  open(id) { if (this.cur) this.stack.push(this.cur); this.show(id); this.refresh(id); },
  back() { const id = this.stack.pop() || 'menu'; this.show(id); this.refresh(id); },
  home() { this.stack = []; this.show('menu'); this.refresh('menu'); },
  refresh(id) {
    if (id === 'menu') this.buildMenu();
    if (id === 'campaign') this.buildCampaign();
    if (id === 'shop') this.buildShop();
    if (id === 'settings') this.buildSettings();
  },
  click() { Snd.play('click'); },

  // ---------- menu ----------
  buildMenu() {
    $('menu-coins').textContent = fmtNum(Save.data.coins);
    $('b-sound').textContent = Snd.userMuted ? '🔇' : '🔊';
    const n = Save.unlockedCount();
    $('b-play').textContent = n > 1 ? 'PLAY · ' + (n) + '/' + LEVELS.length : 'PLAY';
    $('b-daily').classList.toggle('hidden', !Daily.available());
  },

  // ---------- campaign ----------
  buildCampaign() {
    $('camp-stars').textContent = Save.totalStars() + '/' + LEVELS.length * 3;
    const wrap = $('isles'); wrap.innerHTML = '';
    const unlocked = Save.unlockedCount();
    ISLES.forEach((isle) => {
      const B = BIOMES[isle], lvls = LEVELS.map((l, i) => ({ l, i })).filter((o) => o.l.isle === isle);
      const el = document.createElement('div'); el.className = 'isle';
      el.style.setProperty('--c1', 'linear-gradient(180deg,' + B.sky[0] + ',' + B.layers[0] + ')');
      el.style.background = 'linear-gradient(180deg,' + B.sky[0] + ' 0%,' + B.sky[1] + ' 45%,' + B.layers[1] + ' 46%,' + B.deep + ' 100%)';
      if (lvls[0].i >= unlocked) el.classList.add('locked');
      el.innerHTML = '<h3>' + B.name + '</h3>';
      for (const { l, i } of lvls) {
        const b = document.createElement('button'); b.className = 'lvl'; b.disabled = i >= unlocked;
        const st = Save.level(l.id).stars || 0;
        b.innerHTML = '<span class="n">' + (i + 1) + '</span><span class="nm">' + l.name + (l.boss ? ' 👑' : '') + '</span><span class="st">' + [0, 1, 2].map((k) => '<i class="star' + (k < st ? '' : ' off') + '"></i>').join('') + '</span>';
        if (i >= unlocked) b.querySelector('.st').innerHTML = '🔒';
        b.onclick = () => { this.click(); Game.prepareLevel(i); };
        el.appendChild(b);
      }
      wrap.appendChild(el);
    });
  },

  buildPrebattle(i) {
    const l = LEVELS[i], B = BIOMES[l.isle];
    $('pb-isle').textContent = B.name + ' · Level ' + (i + 1);
    $('pb-name').textContent = l.name;
    $('pb-me').src = Art.unitSprite('crab', TEAM_STYLE[0], Save.data.hat, 0, false, false).toDataURL();
    $('pb-foe').src = Art.unitSprite('lobster', TEAM_STYLE[1], l.boss ? 'crown' : 'none', 0, false, false).toDataURL();
    $('pb-foe').style.transform = 'scaleX(-1)';
    $('pb-mec').textContent = l.mine + ' crabs';
    $('pb-foec').textContent = l.boss ? 'King + ' + (l.foe - 1) + ' guards' : l.foe + ' lobsters';
    const best = Save.level(l.id).stars || 0;
    const goals = ['Win the battle', 'Win with ' + Math.ceil(l.mine / 2) + '+ crabs left', 'Win in ' + l.par + ' turns or less'];
    $('pb-goals').innerHTML = goals.map((g, k) => '<div class="goal"><i class="star' + (k < best ? '' : ' off') + '"></i>' + g + '</div>').join('');
    const nw = WEAPONS.filter((w) => w.unlock === i);
    $('pb-new').innerHTML = nw.length ? '🎁 New weapon: <b>' + nw.map((w) => w.name).join(', ') + '</b>' : 'Enemy brains: <b>' + ['Snoozy', 'Sharp', 'Ruthless'][l.ai] + '</b>';
    $('pb-bonus').disabled = false;
    $('pb-bonus').innerHTML = '<span class="ad">AD</span> Bonus crate: +1 every special';
  },

  // ---------- quick / versus options ----------
  seg(el, opts, val, onPick) {
    el.innerHTML = '';
    for (const o of opts) {
      const b = document.createElement('button'); b.textContent = o.label; if (o.value === val) b.classList.add('on');
      b.onclick = () => { this.click(); [...el.children].forEach((c) => c.classList.remove('on')); b.classList.add('on'); onPick(o.value); };
      el.appendChild(b);
    }
  },
  buildQuick(versus) {
    const q = Game.quickOpts;
    $('q-title').textContent = versus ? '2 Player Battle' : 'Quick Battle';
    $('q-l1').textContent = versus ? 'Player 1 crabs' : 'Your crew';
    $('q-l2').textContent = versus ? 'Player 2 lobsters' : 'Lobsters';
    $('q-diffrow').classList.toggle('hidden', !!versus);
    this.seg($('q-isle'), [{ label: '🎲', value: 'random' }].concat(ISLES.map((k) => ({ label: { sand: '🏖', coral: '🪸', wreck: '⚓', volcano: '🌋', ice: '❄' }[k], value: k }))), q.isle, (v) => { q.isle = v; });
    this.seg($('q-mine'), [2, 3, 4, 5].map((n) => ({ label: String(n), value: n })), q.mine, (v) => { q.mine = v; });
    this.seg($('q-foe'), [2, 3, 4, 5].map((n) => ({ label: String(n), value: n })), q.foe, (v) => { q.foe = v; });
    this.seg($('q-diff'), [{ label: 'Easy', value: 0 }, { label: 'Normal', value: 1 }, { label: 'Hard', value: 2 }], q.ai, (v) => { q.ai = v; });
  },

  // ---------- shop ----------
  shopTab: 'hats',
  buildShop() {
    $('shop-coins').textContent = fmtNum(Save.data.coins);
    document.querySelectorAll('#shop .tabs button').forEach((b) => b.classList.toggle('on', b.dataset.tab === this.shopTab));
    $('shop-hats').classList.toggle('hidden', this.shopTab !== 'hats');
    $('shop-upg').classList.toggle('hidden', this.shopTab !== 'upg');
    const hg = $('shop-hats'); hg.innerHTML = '';
    for (const h of HATS) {
      const own = !!Save.data.hats[h.id], sel = Save.data.hat === h.id;
      const el = document.createElement('div'); el.className = 'item' + (sel ? ' sel' : '');
      el.innerHTML = '<img class="pix" alt="" src="' + Art.hatURL(h.id) + '"><div class="nm">' + h.name + '</div>';
      const b = document.createElement('button'); b.className = 'btn sm ' + (sel ? '' : own ? 'teal' : 'yel');
      b.innerHTML = sel ? 'Wearing' : own ? 'Wear' : '<i class="coin"></i>' + h.cost;
      b.disabled = sel || (!own && Save.data.coins < h.cost);
      b.onclick = () => {
        if (!own) { if (Save.data.coins < h.cost) return; Save.data.coins -= h.cost; Save.data.hats[h.id] = true; Snd.play('coin'); }
        else this.click();
        Save.data.hat = h.id; Save.save(); this.buildShop();
      };
      el.appendChild(b); hg.appendChild(el);
    }
    const ug = $('shop-upg'); ug.innerHTML = '';
    for (const u of UPGRADES) {
      const lvl = Save.data.upg[u.id], max = u.costs.length, cost = u.costs[lvl];
      const el = document.createElement('div'); el.className = 'upg';
      el.innerHTML = '<div class="info"><div class="nm">' + u.name + '</div><div class="sub">' + u.desc + '</div><div class="pips">' + u.costs.map((c, k) => '<i class="' + (k < lvl ? 'on' : '') + '"></i>').join('') + '</div></div>';
      const b = document.createElement('button'); b.className = 'btn yel';
      b.innerHTML = lvl >= max ? 'MAX' : '<i class="coin"></i>' + cost;
      b.disabled = lvl >= max || Save.data.coins < cost;
      b.onclick = () => { if (lvl >= max || Save.data.coins < cost) return; Save.data.coins -= cost; Save.data.upg[u.id]++; Save.save(); Snd.play('pickup'); this.buildShop(); };
      el.appendChild(b); ug.appendChild(el);
    }
  },

  // ---------- settings ----------
  buildSettings() {
    const s = Save.data.settings;
    $('s-sfx').value = s.sfx; $('s-music').value = s.music;
    $('s-sfx').oninput = (e) => { s.sfx = +e.target.value; Snd.applyVolumes(); Save.save(); };
    $('s-sfx').onchange = () => Snd.play('boom', 0.5);
    $('s-music').oninput = (e) => { s.music = +e.target.value; Snd.applyVolumes(); Save.save(); };
    const onoff = [{ label: 'On', value: true }, { label: 'Off', value: false }];
    this.seg($('s-shake'), onoff, s.shake, (v) => { s.shake = v; Save.save(); });
    this.seg($('s-guide'), onoff, s.guide, (v) => { s.guide = v; Save.save(); });
    this.seg($('s-turn'), [20, 30, 45, 60].map((n) => ({ label: n + 's', value: n })), s.turn, (v) => { s.turn = v; Save.save(); });
  },

  // ---------- HUD ----------
  hudOn(on) { $('hud').classList.toggle('hidden', !on); },
  buildTeams(b) {
    const el = $('h-teams'); el.innerHTML = '';
    b.teams.forEach((t, i) => {
      const d = document.createElement('div'); d.className = 'tbar'; d.id = 'tb' + i; d.style.setProperty('--tc', t.style.ui);
      d.innerHTML = '<span class="dot"></span><span class="nm">' + t.name + '</span><span class="hp"><i></i></span>';
      el.appendChild(d);
    });
    this.lastHud = '';
  },
  updateHud(b) {
    if (!b) return;
    const sig = [];
    b.teams.forEach((t, i) => {
      let hp = 0, max = 0; for (const u of t.units) { hp += Math.max(0, u.alive ? u.shownHp : 0); max += u.maxHp; }
      const el = $('tb' + i); if (!el) return;
      el.classList.toggle('cur', b.curTeam === i && b.state !== 'intro');
      el.querySelector('.hp i').style.width = (100 * hp / max).toFixed(1) + '%';
    });
    const tt = Math.max(0, Math.ceil(b.turnTimer));
    const showT = b.state === 'control' ? tt : (b.state === 'turnStart' ? b.turnTime : '·');
    const timer = $('h-timer');
    if (timer.textContent !== String(showT)) timer.textContent = showT;
    timer.classList.toggle('low', b.state === 'control' && tt <= 5);
    const w = b.wind, wi = $('h-wind');
    const pct = Math.abs(w) / Math.max(0.1, 1.3) * 50;
    wi.style.left = (w < 0 ? 50 - pct : 50) + '%'; wi.style.width = pct + '%';
    wi.style.background = w < 0 ? 'linear-gradient(270deg,#7fe0ff,#fff)' : 'linear-gradient(90deg,#7fe0ff,#fff)';
    // controls enabled only on a human turn
    const team = b.teams[b.curTeam];
    const human = team && team.human && (b.state === 'control' || (b.state === 'flight' && b.retreatT > 0));
    $('hud').classList.toggle('hud-off', !human);
    if (team && team.human) {
      const wid = team.weapon; sig.push(wid, team.ammo[wid]);
      const s = sig.join('|');
      if (s !== this.lastHud) {
        this.lastHud = s;
        $('h-wicon').src = Art.iconURL(wid);
        const a = team.ammo[wid]; $('h-wammo').textContent = a < 0 ? '∞' : a;
      }
    }
  },
  banner(t1, t2, color, ms) {
    const b = $('banner'); b.classList.remove('hidden');
    const e1 = $('ban1'); e1.textContent = t1; e1.style.color = color || '#fff';
    e1.style.animation = 'none'; void e1.offsetWidth; e1.style.animation = '';
    $('ban2').textContent = t2 || '';
    clearTimeout(this._bt); this._bt = setTimeout(() => b.classList.add('hidden'), ms || 1300);
  },
  toast(text, color, ms) {
    const t = $('toast'); t.classList.remove('hidden'); t.textContent = text; t.style.color = color || '#fff';
    t.style.animation = 'none'; void t.offsetWidth; t.style.animation = '';
    clearTimeout(this._tt); this._tt = setTimeout(() => t.classList.add('hidden'), ms || 1800);
  },
  tip(html) { const t = $('tip'); if (!html) { t.classList.add('hidden'); return; } t.innerHTML = html; t.classList.remove('hidden'); },

  // ---------- weapons ----------
  buildWeapons(b) {
    const team = b.teams[b.curTeam], g = $('w-grid'); g.innerHTML = '';
    $('w-desc').textContent = WEAPON_BY_ID[team.weapon].desc;
    WEAPONS.forEach((w, i) => {
      const a = team.ammo[w.id];
      const btn = document.createElement('button'); btn.className = 'wbtn' + (team.weapon === w.id ? ' sel' : '');
      btn.disabled = !a;
      const locked = a === 0 && b.cfg.lockedWeapons && b.cfg.lockedWeapons.includes(w.id);
      btn.innerHTML = '<img class="pix" alt="" src="' + Art.iconURL(w.id) + '"><div><div class="nm">' + (i + 1 < 10 ? (i + 1) : 0) + '. ' + w.name + '</div><div class="am">' + (locked ? '🔒 locked' : a < 0 ? '∞' : '×' + a) + '</div></div>';
      btn.onmouseenter = () => { $('w-desc').textContent = w.desc; };
      btn.onclick = () => { if (b.selectWeapon(w.id)) { Snd.play('select'); Game.closeWeapons(); } };
      g.appendChild(btn);
    });
  },

  // ---------- result ----------
  showResult(r) {
    this.show('result');
    $('r-title').textContent = r.title; $('r-title').style.color = r.win ? 'var(--coral)' : 'var(--ink)';
    $('r-sub').textContent = r.sub || '';
    const st = $('r-stars'); st.innerHTML = '';
    if (r.stars != null) for (let k = 0; k < 3; k++) { const i = document.createElement('i'); i.className = 'star' + (k < r.stars ? '' : ' off'); i.style.animationDelay = (0.25 + k * 0.25) + 's'; st.appendChild(i); }
    $('r-lines').innerHTML = (r.lines || []).map((l) => '<div class="line"><span>' + l[0] + '</span><b>' + l[1] + '</b></div>').join('');
    $('r-coins').textContent = '+' + r.coins;
    $('r-double').classList.toggle('hidden', !(r.coins > 0));
    $('r-double').disabled = false;
    $('r-next').classList.toggle('hidden', !r.next);
    $('r-retry').textContent = r.next ? '↻ Retry' : '↻ Rematch';
  },
};

// ---------- daily treasure ----------
const Daily = {
  today() { const d = new Date(); return d.getFullYear() + '-' + (d.getMonth() + 1) + '-' + d.getDate(); },
  available() { return Save.data.daily.last !== this.today(); },
  claim() {
    if (!this.available()) return 0;
    const D = Save.data.daily, y = new Date(Date.now() - 864e5);
    const yest = y.getFullYear() + '-' + (y.getMonth() + 1) + '-' + y.getDate();
    D.streak = D.last === yest ? Math.min(7, D.streak + 1) : 1;
    D.last = this.today();
    const coins = 40 + D.streak * 15;
    Save.data.coins += coins; Save.save();
    return coins;
  },
};
