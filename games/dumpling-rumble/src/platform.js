// CrazyGames SDK wrapper (safe no-op elsewhere), save data, input.

/* ---------------- SDK ---------------- */
export const SDK = {
  ready: false, sdk: null,
  async init() {
    const onCG = /crazygames/i.test(location.hostname) || /crazygames/i.test(document.referrer || '');
    if (!onCG && !window.CrazyGames) return;
    try {
      if (!window.CrazyGames) {
        await new Promise((res, rej) => {
          const s = document.createElement('script');
          s.src = 'https://sdk.crazygames.com/crazygames-sdk-v3.js';
          s.onload = res; s.onerror = rej; document.head.appendChild(s);
          setTimeout(rej, 6000);
        });
      }
      await window.CrazyGames.SDK.init();
      this.sdk = window.CrazyGames.SDK; this.ready = true;
    } catch (e) { this.ready = false; }
  },
  call(fn) { try { if (this.ready) fn(this.sdk); } catch (e) { /* ignore */ } },
  loadingStart() { this.call(s => s.game.loadingStart && s.game.loadingStart()); },
  loadingStop() { this.call(s => s.game.loadingStop && s.game.loadingStop()); },
  gameplayStart() { this.call(s => s.game.gameplayStart()); },
  gameplayStop() { this.call(s => s.game.gameplayStop()); },
  happytime() { this.call(s => s.game.happytime()); },
  get canReward() { return this.ready; },
  ad(type, audio) {
    return new Promise(res => {
      if (!this.ready) return res(false);
      let done = false;
      const fin = ok => { if (done) return; done = true; audio && audio.setMuted(false); res(ok); };
      try {
        this.sdk.ad.requestAd(type, {
          adStarted: () => audio && audio.setMuted(true),
          adFinished: () => fin(true),
          adError: () => fin(false),
        });
      } catch (e) { fin(false); }
    });
  },
};

/* ---------------- SAVE ---------------- */
const KEY = 'dumpling-rumble-v1';
const DEFAULT = { coins: 0, stars: {}, owned: ['mandu'], hats: ['none'], char: 'mandu', hat: 'none', music: true, sfx: true, quality: 'auto', plays: 0, tut: false, wins: 0, kos: 0,
  bestKos: 0, streak: 0, bestStreak: 0, powers: 0, coolWins: 0, hotWins: 0, arenaWon: [], trophies: {}, daily: '' };
const fresh = () => JSON.parse(JSON.stringify(DEFAULT));
export const Save = {
  d: null,
  load() {
    let raw = null;
    try { raw = SDK.ready && SDK.sdk.data ? SDK.sdk.data.getItem(KEY) : localStorage.getItem(KEY); } catch (e) { /* ignore */ }
    try { this.d = { ...fresh(), ...(raw ? JSON.parse(raw) : {}) }; } catch (e) { this.d = fresh(); }
    return this.d;
  },
  reset() { this.d = fresh(); this.save(); return this.d; },
  save() {
    const s = JSON.stringify(this.d);
    try { if (SDK.ready && SDK.sdk.data) SDK.sdk.data.setItem(KEY, s); else localStorage.setItem(KEY, s); } catch (e) { /* ignore */ }
  },
};

/* ---------------- INPUT ---------------- */
export class Input {
  constructor(canvas) {
    this.keys = new Set(); this.dashQ = false; this.pauseQ = false;
    this.joy = { active: false, id: null, ox: 0, oy: 0, x: 0, y: 0 };
    this.mouse = { down: false, x: 0, y: 0 };
    this.touchUsed = false;
    const dashKeys = ['Space', 'KeyJ', 'KeyK', 'ShiftLeft', 'ShiftRight', 'Enter'];
    addEventListener('keydown', e => {
      if (e.repeat) { if (dashKeys.includes(e.code) || e.code.startsWith('Arrow') || e.code === 'Space') e.preventDefault(); return; }
      this.keys.add(e.code);
      if (dashKeys.includes(e.code)) this.dashQ = true;
      if (e.code === 'Escape' || e.code === 'KeyP') this.pauseQ = true;
      if (['Space', 'ArrowUp', 'ArrowDown', 'ArrowLeft', 'ArrowRight'].includes(e.code)) e.preventDefault();
    });
    addEventListener('keyup', e => this.keys.delete(e.code));
    addEventListener('blur', () => { this.keys.clear(); this.joy.active = false; this.mouse.down = false; });
    // touch joystick on the left side of the screen
    this.joyEl = document.getElementById('joy'); this.knobEl = document.getElementById('knob');
    const dashBtn = document.getElementById('dashBtn');
    canvas.addEventListener('touchstart', e => {
      this.touchUsed = true; document.body.classList.add('touch');
      for (const t of e.changedTouches) {
        if (!this.joy.active && t.clientX < innerWidth * 0.6) {
          Object.assign(this.joy, { active: true, id: t.identifier, ox: t.clientX, oy: t.clientY, x: 0, y: 0 });
          this.showJoy();
        } else if (t.clientX >= innerWidth * 0.6) this.dashQ = true;
      }
      e.preventDefault();
    }, { passive: false });
    canvas.addEventListener('touchmove', e => {
      for (const t of e.changedTouches) if (t.identifier === this.joy.id) {
        let dx = t.clientX - this.joy.ox, dy = t.clientY - this.joy.oy; const l = Math.hypot(dx, dy), R = 55;
        if (l > R) { this.joy.ox += dx - dx / l * R; this.joy.oy += dy - dy / l * R; dx = dx / l * R; dy = dy / l * R; }
        this.joy.x = dx / R; this.joy.y = dy / R; this.showJoy();
      }
      e.preventDefault();
    }, { passive: false });
    const end = e => { for (const t of e.changedTouches) if (t.identifier === this.joy.id) { this.joy.active = false; this.joy.x = this.joy.y = 0; this.showJoy(); } };
    canvas.addEventListener('touchend', end); canvas.addEventListener('touchcancel', end);
    if (dashBtn) dashBtn.addEventListener('touchstart', e => { this.dashQ = true; this.touchUsed = true; e.preventDefault(); e.stopPropagation(); }, { passive: false });
    if (dashBtn) dashBtn.addEventListener('mousedown', e => { this.dashQ = true; e.preventDefault(); });
    // mouse: hold left to move toward cursor, right click to dash
    canvas.addEventListener('mousedown', e => { if (e.button === 0) this.mouse.down = true; if (e.button === 2) this.dashQ = true; this.mouse.x = e.clientX; this.mouse.y = e.clientY; });
    addEventListener('mouseup', e => { if (e.button === 0) this.mouse.down = false; });
    canvas.addEventListener('mousemove', e => { this.mouse.x = e.clientX; this.mouse.y = e.clientY; });
    canvas.addEventListener('contextmenu', e => e.preventDefault());
  }
  showJoy() {
    if (!this.joyEl) return;
    this.joyEl.style.display = this.joy.active ? 'block' : 'none';
    this.joyEl.style.transform = `translate(${this.joy.ox}px,${this.joy.oy}px)`;
    this.knobEl.style.transform = `translate(${this.joy.x * 55}px,${this.joy.y * 55}px)`;
  }
  // returns movement in screen space (x right, y down), magnitude <= 1
  axes(playerScreen) {
    let x = 0, y = 0;
    const k = this.keys;
    if (k.has('KeyA') || k.has('ArrowLeft')) x -= 1;
    if (k.has('KeyD') || k.has('ArrowRight')) x += 1;
    if (k.has('KeyW') || k.has('ArrowUp')) y -= 1;
    if (k.has('KeyS') || k.has('ArrowDown')) y += 1;
    if (this.joy.active) { x += this.joy.x; y += this.joy.y; }
    if (this.mouse.down && playerScreen) {
      const dx = this.mouse.x - playerScreen.x, dy = this.mouse.y - playerScreen.y, l = Math.hypot(dx, dy);
      if (l > 18) { x += dx / l; y += dy / l; }
    }
    // gamepad
    const pads = navigator.getGamepads ? navigator.getGamepads() : [];
    for (const p of pads) {
      if (!p) continue;
      const ax = p.axes[0] || 0, ay = p.axes[1] || 0;
      if (Math.hypot(ax, ay) > 0.2) { x += ax; y += ay; }
      const b = p.buttons;
      const dashNow = !!(b[0]?.pressed || b[1]?.pressed || b[2]?.pressed || b[7]?.pressed);
      if (dashNow && !this.padDash) this.dashQ = true;
      this.padDash = dashNow;
      const pauseNow = !!b[9]?.pressed;
      if (pauseNow && !this.padPause) this.pauseQ = true;
      this.padPause = pauseNow;
    }
    const l = Math.hypot(x, y);
    if (l > 1) { x /= l; y /= l; }
    return { x, y };
  }
  takeDash() { const d = this.dashQ; this.dashQ = false; return d; }
  takePause() { const p = this.pauseQ; this.pauseQ = false; return p; }
}
