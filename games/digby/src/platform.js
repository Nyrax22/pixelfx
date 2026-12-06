// CrazyGames SDK v3, loaded in the background so it never holds up the first screen.
// Everything here degrades to a no-op (and localStorage) when the SDK isn't there.

const SDK_URL = "https://sdk.crazygames.com/crazygames-sdk-v3.js";

export const Platform = {
  sdk: null,
  on: false,
  adActive: false,
  playing: false,
  listeners: { adStart: [], adEnd: [] },

  boot() {
    return new Promise((done) => {
      const finish = () => done(this.on);
      const t = setTimeout(finish, 6000);
      try {
        const s = document.createElement("script");
        s.src = SDK_URL;
        s.async = true;
        s.onload = async () => {
          try {
            const cg = window.CrazyGames && window.CrazyGames.SDK;
            if (cg) {
              await cg.init();
              this.sdk = cg;
              this.on = cg.environment === "crazygames" || cg.environment === "local";
            }
          } catch (e) { console.warn("[cg] init", e); }
          clearTimeout(t); finish();
        };
        s.onerror = () => { clearTimeout(t); finish(); };
        document.head.appendChild(s);
      } catch (e) { clearTimeout(t); finish(); }
    });
  },
  _do(fn) { if (this.on) try { fn(this.sdk); } catch (e) { console.warn("[cg]", e); } },
  loadingStop() { this._do((s) => s.game.loadingStop && s.game.loadingStop()); },
  start() { if (!this.playing) { this.playing = true; this._do((s) => s.game.gameplayStart()); } },
  stop() { if (this.playing) { this.playing = false; this._do((s) => s.game.gameplayStop()); } },
  happy() { this._do((s) => s.game.happytime()); },
  // type: "midgame" | "rewarded". Resolves true when a rewarded ad finished (grant the reward).
  ad(type) {
    if (!this.on) return Promise.resolve(type === "rewarded");
    return new Promise((resolve) => {
      let settled = false;
      const end = (ok) => {
        if (settled) return; settled = true;
        if (this.adActive) { this.adActive = false; this.listeners.adEnd.forEach((f) => f()); }
        resolve(ok);
      };
      try {
        this.sdk.ad.requestAd(type, {
          adStarted: () => { this.adActive = true; this.listeners.adStart.forEach((f) => f()); },
          adFinished: () => end(true),
          adError: () => end(false),
        });
      } catch (e) { end(false); }
    });
  },
  read(key) {
    try { if (this.on && this.sdk.data) { const v = this.sdk.data.getItem(key); if (v != null) return v; } } catch (e) { /* fall through */ }
    try { return localStorage.getItem(key); } catch (e) { return null; }
  },
  write(key, val) {
    try { if (this.on && this.sdk.data) this.sdk.data.setItem(key, val); } catch (e) { /* ignore */ }
    try { localStorage.setItem(key, val); } catch (e) { /* ignore */ }
  },
};

const KEY = "digby_deep_dig_v1";
export function freshSave(seed) {
  return {
    v: 1, seed, ng: 0, coins: 0, upg: {}, gad: { bomb: 1, flare: 2 }, relics: [], stations: [],
    deepest: 0, ores: 0, kills: 0, playTime: 0, quest: 0, contracts: null, bossDown: 0,
    player: null, world: "", cargo: [], tutorial: 0,
    settings: { sfx: 0.8, music: 0.55, shake: 1 },
  };
}
export function loadSave() {
  try {
    const raw = Platform.read(KEY);
    if (!raw) return null;
    const s = JSON.parse(raw);
    if (!s || s.v !== 1) return null;
    const d = freshSave(s.seed);
    return Object.assign(d, s, { settings: Object.assign(d.settings, s.settings || {}) });
  } catch (e) { return null; }
}
export function writeSave(s) {
  try { Platform.write(KEY, JSON.stringify(s)); } catch (e) { /* ignore */ }
}
export function wipeSave() {
  try { localStorage.removeItem(KEY); } catch (e) { /* ignore */ }
  try { if (Platform.on && Platform.sdk.data) Platform.sdk.data.removeItem(KEY); } catch (e) { /* ignore */ }
}
