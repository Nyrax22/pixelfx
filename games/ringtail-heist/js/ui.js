'use strict';
// ---------- menus, HUD and the flow between them ----------
const App = {
  game: null, scr: 'title', levelIdx: 0, district: 0, shopTab: 'gear', sinceAd: 0, touch: false,
  keys: new Set(), runHeld: false, hudTimer: 0, tipQueue: [], last: 0,

  screens: ['title', 'select', 'shop', 'pause', 'result', 'caught', 'settings', 'confirm'],
  show(id) {
    for (const s of this.screens) el(s).classList.toggle('hidden', s !== id);
    el('hud').classList.toggle('hidden', !(id === null || id === 'pause' || id === 'result' || id === 'caught'));
    this.scr = id;
    if (id) Sound.play('ui');
  },

  // ======================= title =======================
  toTitle() {
    this.game.paused = false;
    this.game.load(LEVELS[6], { demo: true });
    Sound.setMode('calm');
    SDK.gameplayStop();
    this.show('title');
    el('hud').classList.add('hidden');
    el('tStars').innerHTML = ICONS.star.replace('<svg', '<svg class="st"') + ' ' + Save.totalStars() + ' / ' + LEVELS.length * 3;
    el('tCash').innerHTML = ICONS.cash + ' ' + fmtCash(Save.data.cash);
    el('bPlay').textContent = Save.totalStars() > 0 ? 'Continue' : 'Play';
  },

  // ======================= level board =======================
  toSelect(d) {
    const un = Save.unlockedCount();
    if (d == null) d = LEVELS[Math.min(un - 1, LEVELS.length - 1)].district;
    this.district = d;
    if (this.game.state !== 'demo') { this.game.load(LEVELS[6], { demo: true }); Sound.setMode('calm'); }
    SDK.gameplayStop();
    el('dTabs').innerHTML = DISTRICTS.map((D, i) => {
      const first = LEVELS.findIndex((l) => l.district === i);
      const locked = first >= un;
      return `<button class="tab${i === d ? ' on' : ''}" data-d="${i}" role="tab" aria-selected="${i === d}">${locked ? '<span class="lk">' + ICONS.lock + '</span> ' : ''}${D.name}</button>`;
    }).join('');
    el('dBlurb').textContent = DISTRICTS[d].blurb;
    el('lvGrid').innerHTML = LEVELS.map((L, i) => {
      if (L.district !== d) return '';
      const locked = i >= un, rec = Save.level(L.id);
      const stars = [0, 1, 2].map((k) => ICONS.star.replace('<svg', `<svg class="${k < (rec.stars || 0) ? 'on' : ''}"`)).join('');
      return `<button class="lv${locked ? ' locked' : ''}${i === un - 1 && !rec.stars ? ' next' : ''}" data-i="${i}" ${locked ? 'aria-disabled="true"' : ''}>
        ${locked ? `<span class="lock">${ICONS.lock}</span>` : ''}
        <span class="n">${i + 1}</span><span class="nm">${L.name}</span><span class="tg">${locked ? 'Locked' : 'Steal: ' + L.targetName}</span>
        <span class="stars">${stars}</span></button>`;
    }).join('');
    this.show('select');
  },

  // ======================= hideout shop =======================
  toShop(tab) {
    this.shopTab = tab || this.shopTab;
    el('stG').classList.toggle('on', this.shopTab === 'gear');
    el('stH').classList.toggle('on', this.shopTab === 'hats');
    el('shopCash').innerHTML = ICONS.cash + ' ' + fmtCash(Save.data.cash);
    const cash = Save.data.cash;
    if (this.shopTab === 'gear') {
      el('shopBody').innerHTML = '<div class="shopgrid">' + Object.keys(UPGRADES).map((k) => {
        const U = UPGRADES[k], lv = Save.data.up[k] || 0, max = U.cost.length;
        const cost = U.cost[lv];
        const gadgetLocked = GADGET_UNLOCK[k] != null && Save.unlockedCount() <= GADGET_UNLOCK[k];
        const pips = U.cost.map((_, i) => `<i class="${i < lv ? 'on' : ''}"></i>`).join('');
        let btn;
        if (lv >= max) btn = '<button class="btn sm ghost" disabled>Maxed</button>';
        else if (gadgetLocked) btn = `<button class="btn sm ghost" disabled>Heist ${GADGET_UNLOCK[k] + 1}</button>`;
        else btn = `<button class="btn sm ${cash >= cost ? 'warm' : 'ghost'}" data-up="${k}" ${cash >= cost ? '' : 'disabled'}>${fmtCash(cost)}</button>`;
        const base = GADGET_INFO[k] ? `${GADGET_INFO[k].name}: ${GADGET_INFO[k].base + lv} per heist. ` : '';
        return `<div class="item"><div class="ic">${ICONS[k]}</div><div class="nm">${U.name}</div><div class="ds">${base}${U.desc}</div><div class="ft"><span class="pips">${pips}</span>${btn}</div></div>`;
      }).join('') + '</div>';
    } else {
      const stars = Save.totalStars();
      el('shopBody').innerHTML = '<div class="hats">' + HATS.map((h) => {
        const own = !!Save.data.hats[h.id], eq = Save.data.hat === h.id;
        let btn;
        if (eq) btn = '<button class="btn sm ghost" disabled>Wearing</button>';
        else if (own) btn = `<button class="btn sm" data-eq="${h.id}">Wear</button>`;
        else if (h.stars) btn = stars >= h.stars ? `<button class="btn sm warm" data-buy="${h.id}">Claim</button>` : `<button class="btn sm ghost" disabled>${h.stars} stars</button>`;
        else btn = `<button class="btn sm ${cash >= h.cost ? 'warm' : 'ghost'}" data-buy="${h.id}" ${cash >= h.cost ? '' : 'disabled'}>${fmtCash(h.cost)}</button>`;
        return `<div class="hat${eq ? ' eq' : ''}"><canvas width="168" height="168" data-hat="${h.id}"></canvas><div class="nm">${h.name}</div>${btn}</div>`;
      }).join('') + '</div>';
      for (const cv of el('shopBody').querySelectorAll('canvas[data-hat]')) this.drawPortrait(cv, cv.dataset.hat, 0);
    }
    if (this.scr !== 'shop') this.show('shop');
  },
  buyUpgrade(k) {
    const U = UPGRADES[k], lv = Save.data.up[k] || 0, cost = U.cost[lv];
    if (cost == null || Save.data.cash < cost) { Sound.play('nope'); return; }
    Save.data.cash -= cost; Save.data.up[k] = lv + 1; Save.save();
    Sound.play('buy'); this.toShop();
  },
  buyHat(id) {
    const h = HATS.find((x) => x.id === id);
    if (!h) return;
    if (h.stars) { if (Save.totalStars() < h.stars) return; }
    else if (Save.data.cash < h.cost) { Sound.play('nope'); return; }
    else Save.data.cash -= h.cost;
    Save.data.hats[id] = true; Save.data.hat = id; Save.save();
    Sound.play('buy'); this.toShop();
  },
  drawPortrait(cv, hat, t) {
    const c = cv.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height);
    const s = cv.width / 34;
    c.setTransform(s, 0, 0, s, cv.width / 2, cv.height / 2 + 3 * s);
    Art.raccoon(c, 0, 0, -Math.PI / 2, t, { hat, moving: false });
  },

  // ======================= playing =======================
  gadgetCounts(i) {
    const out = {};
    for (const g of GADGETS) out[g] = i >= GADGET_UNLOCK[g] ? GADGET_INFO[g].base + (Save.data.up[g] || 0) : 0;
    return out;
  },
  startLevel(i, skipAd) {
    i = clamp(i, 0, LEVELS.length - 1);
    const go = () => {
      this.levelIdx = i;
      const L = LEVELS[i];
      this.game.paused = false;
      this.game.load(L, { hat: Save.data.hat, gadgets: this.gadgetCounts(i), paws: Save.data.up.paws, cloak: Save.data.up.eyes });
      this.show(null);
      this.buildGadgetBar();
      this.updateHud();
      el('bnNum').textContent = 'Heist ' + (i + 1) + ' · ' + DISTRICTS[L.district].name;
      el('bnTitle').textContent = L.name;
      el('bnIntro').textContent = L.intro;
      el('banner').className = '';
      el('alarm').classList.add('hidden');
      el('hint').className = '';
      clearTimeout(this.bannerT);
      this.bannerT = setTimeout(() => el('banner').classList.add('hidden'), 3200);
      Sound.setMode('calm');
      for (const g of GADGETS) {
        if (GADGET_UNLOCK[g] === i) { setTimeout(() => this.toast('New gadget: ' + GADGET_INFO[g].name), 900); }
      }
      this.game.cv.focus();
    };
    if (!skipAd && this.sinceAd >= 2) {
      this.sinceAd = 0;
      Sound.setMuted(true);
      SDK.ad('midgame').then(() => { Sound.setMuted(this.muted); go(); });
    } else go();
  },
  restart() { this.startLevel(this.levelIdx, true); },
  buildGadgetBar() {
    const g = this.game;
    const have = GADGETS.filter((k) => this.levelIdx >= GADGET_UNLOCK[k]);
    el('gadgets').innerHTML = have.map((k, n) => `<button class="gd${g.sel === k ? ' sel' : ''}${g.gadgets[k] > 0 ? '' : ' empty'}" data-g="${k}" aria-label="${GADGET_INFO[k].name}">${ICONS[k]}<b>${g.gadgets[k]}</b>${this.touch ? '' : `<span class="k">${n + 1}</span>`}</button>`).join('');
    el('gadgets').classList.toggle('hidden', !have.length);
  },
  updateHud() {
    const g = this.game;
    if (!g.world || g.demo) return;
    el('hudCash').innerHTML = ICONS.cash + ' ' + fmtCash(g.loot) + ` <span style="color:var(--dim);font-weight:700">· ${g.lootGot}/${g.lootCount} loot</span>`;
    const L = g.def;
    el('objText').textContent = g.p.carry ? 'Escape to the hatch!' : 'Steal the ' + L.targetName;
    el('hudObj').classList.toggle('got', g.p.carry);
    const oc = el('objIcon').getContext('2d');
    oc.setTransform(1, 0, 0, 1, 0, 0); oc.clearRect(0, 0, 56, 56);
    oc.setTransform(1.6, 0, 0, 1.6, 28, 30);
    if (g.p.carry) Art.exit(oc, 0, 0, 0, true); else Art.target(oc, L.target, 0, 0, 0, 0.9);
    el('hudKeys').innerHTML = ICONS.key.repeat(g.p.keys);
    el('hudSpot').classList.toggle('bad', g.spotted);
    el('hudSpot').querySelector('span').textContent = g.spotted ? 'Spotted' : 'Unseen';
  },
  toast(text) {
    const t = document.createElement('div');
    t.className = 'toast'; t.textContent = text;
    el('hud').appendChild(t);
    setTimeout(() => t.remove(), 2600);
  },
  hint(text, tip) {
    const h = el('hint');
    h.textContent = text;
    h.className = 'show' + (tip ? ' tip' : '');
    clearTimeout(this.hintT);
    this.hintT = setTimeout(() => { h.className = tip ? 'tip' : ''; }, tip ? 4200 : 2200);
  },
  pause() {
    if (this.scr !== null || this.game.state === 'won' || this.game.state === 'caught') return;
    this.game.paused = true;
    this.game.mapView = false;
    SDK.gameplayStop();
    const L = LEVELS[this.levelIdx];
    el('pauseInfo').textContent = 'Heist ' + (this.levelIdx + 1) + ': ' + L.name;
    this.syncSoundUi();
    this.show('pause');
  },
  resume() {
    if (this.scr !== 'pause') return;
    this.show(null);
    this.game.paused = false;
    if (this.game.state === 'play') SDK.gameplayStart();
    this.game.cv.focus();
  },
  toggleMap() {
    if (this.scr !== null) return;
    const g = this.game;
    if (g.state !== 'play' && g.state !== 'intro') return;
    g.mapView = !g.mapView;
    if (g.mapView) { g.skipIntro(); this.hint('Plan view. Press M or the map button to go back.'); }
    Sound.play('ui');
  },

  onWin(r) {
    const L = LEVELS[this.levelIdx];
    SDK.gameplayStop();
    const all = r.lootGot >= r.lootCount;
    const ghost = !r.spotted;
    const stars = 1 + (all ? 1 : 0) + (ghost ? 1 : 0);
    const bonus = ghost ? 150 : 0;
    const earned = r.loot + bonus;
    const rec = Save.level(L.id);
    const first = !rec.stars;
    Save.data.levels[L.id] = { stars: Math.max(rec.stars || 0, stars), best: Math.max(rec.best || 0, r.loot), ghost: !!(rec.ghost || ghost), all: !!(rec.all || all) };
    Save.data.cash += earned;
    Save.data.stats.heists++; Save.data.stats.loot += earned; if (ghost) Save.data.stats.ghosts++;
    Save.save();
    this.sinceAd++;
    if (stars === 3) SDK.happytime();
    setTimeout(() => {
      el('rTitle').textContent = ghost ? 'Like a shadow!' : stars === 2 ? 'Clean getaway!' : 'Got away with it!';
      el('rStars').innerHTML = [0, 1, 2].map((k) => ICONS.star.replace('<svg', `<svg class="bigstar${k < stars ? ' on' : ''}" style="animation-delay:${0.15 + k * 0.25}s"`)).join('');
      const goal = (on, text, v) => `<div class="goal${on ? ' on' : ''}">${ICONS.star}<span>${text}</span><span class="v">${v}</span></div>`;
      el('rGoals').innerHTML = goal(true, 'Escaped with the ' + L.targetName, Math.floor(r.time / 60) + ':' + String(Math.floor(r.time % 60)).padStart(2, '0'))
        + goal(all, 'Grabbed all the loot', r.lootGot + ' / ' + r.lootCount)
        + goal(ghost, 'Never spotted', ghost ? '+' + fmtCash(bonus) : 'Seen');
      el('rEarn').textContent = '+' + fmtCash(earned);
      const last = this.levelIdx >= LEVELS.length - 1;
      el('rNext').classList.toggle('hidden', last);
      el('hint').className = '';
      this.show('result');
      for (let k = 0; k < stars; k++) setTimeout(() => Sound.play('star', k), 250 + k * 250);
      if (first && last) setTimeout(() => this.toast('You cleaned out the whole city!'), 900);
    }, 900);
  },
  onCaught() {
    SDK.gameplayStop();
    Save.data.stats.busted++; Save.save();
    Sound.setMode('off');
    setTimeout(() => {
      const lines = ['"Hold it right there, bandit!"', '"Gotcha, you little trash panda!"', '"Not on my shift!"', '"Into the cage you go!"'];
      el('cLine').textContent = this.game.catcher && this.game.catcher.type === 'dog' ? 'Woof! The dog sat on you until the guards came.' : lines[Math.floor(Math.random() * lines.length)];
      el('cRevive').classList.toggle('hidden', this.game.revived);
      el('hint').className = '';
      this.drawCaught();
      this.show('caught');
    }, 700);
  },
  drawCaught() {
    const cv = el('caughtPic'), c = cv.getContext('2d');
    c.setTransform(1, 0, 0, 1, 0, 0); c.clearRect(0, 0, cv.width, cv.height);
    c.setTransform(4, 0, 0, 4, 0, 0);
    const g = { x: 80, y: 36, dir: Math.PI, state: 'chase', moving: false, stun: 0, blind: 0, seed: 0 };
    Art.raccoon(c, 30, 38, -0.3, 1, { hat: Save.data.hat });
    if (this.game.catcher && this.game.catcher.type === 'dog') Art.dog(c, g, 1); else Art.guard(c, g, 1);
    Art.bubble(c, 80, 14, '!', 1, 0);
  },
  revive() {
    Sound.setMuted(true);
    SDK.ad('rewarded').then((ok) => {
      Sound.setMuted(this.muted);
      if (!ok) { this.toast('No ad right now. Try again.'); return; }
      this.game.revive();
      this.show(null);
      Sound.setMode('calm');
      SDK.gameplayStart();
      this.game.cv.focus();
    });
  },

  // ======================= settings =======================
  muted: false,
  syncSoundUi() {
    el('tSound').innerHTML = this.muted ? ICONS.mute : ICONS.sound;
    el('pSound').classList.toggle('on', !this.muted);
  },
  toggleSound() {
    this.muted = !this.muted;
    Sound.setMuted(this.muted);
    Save.data.settings.muted = this.muted; Save.save();
    this.syncSoundUi();
  },
  toSettings() {
    const st = Save.data.settings;
    el('sMusic').value = Math.round(st.music * 100); el('oMusic').textContent = el('sMusic').value;
    el('sSfx').value = Math.round(st.sfx * 100); el('oSfx').textContent = el('sSfx').value;
    el('sShake').classList.toggle('on', st.shake);
    this.show('settings');
  },
  applySettings() {
    const st = Save.data.settings;
    Sound.vol.music = st.music; Sound.vol.sfx = st.sfx; Sound.applyVolumes();
    this.game.shakeOn = st.shake;
  },
};
