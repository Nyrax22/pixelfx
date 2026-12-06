// CrazyGames SDK v3 wrapper. Every call is optional: the game runs the same
// with no SDK (local play, blocked script, other hosts).
let SDK = null;
const listeners = { pause: [], resume: [], mute: [] };
let adPlaying = false;

function loadScript(src, timeout) {
  return new Promise((res) => {
    const s = document.createElement("script");
    let done = false;
    const fin = (ok) => { if (!done) { done = true; res(ok); } };
    s.src = src; s.async = true;
    s.onload = () => fin(true);
    s.onerror = () => fin(false);
    document.head.appendChild(s);
    setTimeout(() => fin(false), timeout);
  });
}

export const sdk = {
  env: "none",
  get ready() { return !!SDK; },
  async init() {
    if (__ARTIFACT__ || /[?&](nosdk|capture)/.test(location.search)) return;
    // never hold the first screen hostage: give the SDK at most 3.5 s in total
    await Promise.race([this._init(), new Promise((r) => setTimeout(r, 3500))]);
  },
  async _init() {
    const ok = await loadScript("https://sdk.crazygames.com/crazygames-sdk-v3.js", 3000);
    if (!ok || !window.CrazyGames || !window.CrazyGames.SDK) return;
    try {
      await Promise.race([window.CrazyGames.SDK.init(), new Promise((_, r) => setTimeout(() => r("timeout"), 3000))]);
      SDK = window.CrazyGames.SDK;
      sdk.env = SDK.environment || "unknown";
      try {
        SDK.game.addSettingsChangeListener((s) => listeners.mute.forEach((f) => f(!!s.muteAudio)));
      } catch (e) {}
    } catch (e) { SDK = null; }
  },
  get muted() { try { return !!(SDK && SDK.game.settings && SDK.game.settings.muteAudio); } catch (e) { return false; } },
  on(ev, f) { listeners[ev].push(f); },
  loadingStart() { try { SDK && SDK.game.loadingStart(); } catch (e) {} },
  loadingStop() { try { SDK && SDK.game.loadingStop(); } catch (e) {} },
  gameplayStart() { try { SDK && SDK.game.gameplayStart(); } catch (e) {} },
  gameplayStop() { try { SDK && SDK.game.gameplayStop(); } catch (e) {} },
  happytime() { try { SDK && SDK.game.happytime(); } catch (e) {} },
  getItem(k) {
    try { if (SDK && SDK.data) return SDK.data.getItem(k); } catch (e) {}
    try { return localStorage.getItem(k); } catch (e) { return null; }
  },
  setItem(k, v) {
    try { if (SDK && SDK.data) { SDK.data.setItem(k, v); return; } } catch (e) {}
    try { localStorage.setItem(k, v); } catch (e) {}
  },
  get adsAvailable() { return !!SDK && sdk.env !== "disabled"; },
  // type: "midgame" | "rewarded". Resolves true when a rewarded ad finished.
  ad(type) {
    return new Promise((resolve) => {
      if (!SDK || adPlaying) return resolve(false);
      let settled = false;
      const end = (ok) => {
        if (settled) return; settled = true;
        if (adPlaying) { adPlaying = false; listeners.resume.forEach((f) => f()); }
        resolve(ok);
      };
      try {
        SDK.ad.requestAd(type, {
          adStarted: () => { adPlaying = true; listeners.pause.forEach((f) => f()); },
          adFinished: () => end(true),
          adError: () => end(false),
        });
      } catch (e) { end(false); }
    });
  },
};
