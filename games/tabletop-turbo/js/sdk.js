'use strict';
// ---------- CrazyGames SDK v3 wrapper (safe when the SDK is missing) + save data ----------
const SDK = {
  sdk: null, ready: false, env: 'disabled', adPlaying: false, _gp: false,
  onAdStart: null, onAdEnd: null,

  init(timeoutMs) {
    return new Promise((resolve) => {
      let done = false;
      const finish = () => { if (!done) { done = true; resolve(this.ready); } };
      const timer = setTimeout(finish, timeoutMs || 4000);
      try {
        const s = document.createElement('script');
        s.src = 'https://sdk.crazygames.com/crazygames-sdk-v3.js';
        s.async = true;
        s.onload = async () => {
          try {
            if (window.CrazyGames && window.CrazyGames.SDK) {
              this.sdk = window.CrazyGames.SDK;
              await this.sdk.init();
              this.env = this.sdk.environment;
              this.ready = this.env === 'crazygames' || this.env === 'local';
            }
          } catch (e) { console.warn('[SDK] init failed', e); }
          clearTimeout(timer); finish();
        };
        s.onerror = () => { clearTimeout(timer); finish(); };
        document.head.appendChild(s);
      } catch (e) { clearTimeout(timer); finish(); }
    });
  },
  call(fn) { if (!this.ready) return; try { fn(this.sdk); } catch (e) { console.warn('[SDK]', e); } },
  loadingStart() { this.call((s) => s.game.loadingStart && s.game.loadingStart()); },
  loadingStop() { this.call((s) => s.game.loadingStop && s.game.loadingStop()); },
  gameplayStart() { if (this._gp) return; this._gp = true; this.call((s) => s.game.gameplayStart()); },
  gameplayStop() { if (!this._gp) return; this._gp = false; this.call((s) => s.game.gameplayStop()); },
  happytime() { this.call((s) => s.game.happytime()); },
  ad(type) { // resolves true when the ad finished (rewarded => grant reward)
    if (!this.ready) return Promise.resolve(type === 'rewarded');
    return new Promise((resolve) => {
      const end = (ok) => { this.adPlaying = false; if (this.onAdEnd) this.onAdEnd(); resolve(ok); };
      try {
        this.sdk.ad.requestAd(type, {
          adStarted: () => { this.adPlaying = true; if (this.onAdStart) this.onAdStart(); },
          adFinished: () => end(true),
          adError: () => end(false),
        });
      } catch (e) { end(false); }
    });
  },
  getItem(k) {
    try { if (this.ready && this.sdk.data) { const v = this.sdk.data.getItem(k); if (v != null) return v; } } catch (e) { /* ignore */ }
    try { return localStorage.getItem(k); } catch (e) { return null; }
  },
  setItem(k, v) {
    try { if (this.ready && this.sdk.data) this.sdk.data.setItem(k, v); } catch (e) { /* ignore */ }
    try { localStorage.setItem(k, v); } catch (e) { /* ignore */ }
  },
};

const Save = {
  key: 'tabletop_turbo_v1',
  data: null,
  defaults() {
    return {
      v: 1, coins: 0, cars: { pip: true }, car: 'pip', paint: {}, upg: { engine: 0, tires: 0, turbo: 0 },
      tracks: {}, // id -> { stars, best, bestLap, trial, medal }
      ghosts: {},
      stats: { races: 0, wins: 0, drifts: 0, coins: 0 },
      settings: { sfx: 0.7, music: 0.45, shake: true, quality: 'auto', touch: 'auto' },
      tutorial: false, lastTrack: 0,
    };
  },
  load() {
    const d = this.defaults();
    try {
      const raw = SDK.getItem(this.key);
      if (raw) {
        const o = JSON.parse(raw);
        Object.assign(d, o);
        d.settings = Object.assign(this.defaults().settings, o.settings || {});
        d.upg = Object.assign(this.defaults().upg, o.upg || {});
        d.stats = Object.assign(this.defaults().stats, o.stats || {});
        d.cars = Object.assign({ pip: true }, o.cars || {});
        d.tracks = o.tracks || {}; d.paint = o.paint || {};
      }
    } catch (e) { console.warn('save load failed', e); }
    this.data = d;
  },
  save() {
    try {
      const copy = Object.assign({}, this.data);
      SDK.setItem(this.key, JSON.stringify(copy));
    } catch (e) { /* ignore */ }
  },
  track(id) { return this.data.tracks[id] || (this.data.tracks[id] = { stars: 0, best: 0, bestLap: 0, trial: 0, medal: 0 }); },
  unlockedTracks() {
    let n = 1;
    for (let i = 0; i < TRACKS.length - 1; i++) { if ((this.data.tracks[TRACKS[i].id] || {}).stars > 0) n = i + 2; else break; }
    return Math.min(n, TRACKS.length);
  },
  totalStars() { let s = 0; for (const t of TRACKS) s += (this.data.tracks[t.id] || {}).stars || 0; return s; },
};
const Settings = { get shake() { return Save.data ? Save.data.settings.shake : true; } };
