// CrazyGames SDK v3 wrapper. Loads the SDK in the background; every call is safe without it.
"use strict";

const CG = {
  sdk: null, ready: false, inAd: false, playing: false,
  init() {
    return new Promise((resolve) => {
      let done = false;
      const finish = () => { if (!done) { done = true; resolve(); } };
      setTimeout(finish, 2500);
      try {
        const s = document.createElement("script");
        s.src = "https://sdk.crazygames.com/crazygames-sdk-v3.js";
        s.async = true;
        s.onload = async () => {
          try {
            const sdk = window.CrazyGames && window.CrazyGames.SDK;
            if (!sdk) return finish();
            await sdk.init();
            if (sdk.environment === "disabled") return finish();
            this.sdk = sdk; this.ready = true;
            try {
              const st = sdk.game.settings;
              if (st && st.muteAudio) Sfx.pauseAll(true);
              sdk.game.addSettingsChangeListener((ns) => { if (!this.inAd) Sfx.pauseAll(!!ns.muteAudio); });
            } catch (e) {}
          } catch (e) {}
          finish();
        };
        s.onerror = finish;
        document.head.appendChild(s);
      } catch (e) { finish(); }
    });
  },
  loadingStart() { try { this.sdk && this.sdk.game.loadingStart(); } catch (e) {} },
  loadingStop() { try { this.sdk && this.sdk.game.loadingStop(); } catch (e) {} },
  gameplayStart() { if (this.playing) return; this.playing = true; try { this.sdk && this.sdk.game.gameplayStart(); } catch (e) {} },
  gameplayStop() { if (!this.playing) return; this.playing = false; try { this.sdk && this.sdk.game.gameplayStop(); } catch (e) {} },
  happytime() { try { this.sdk && this.sdk.game.happytime(); } catch (e) {} },
  ad(type, onDone, onFail) {
    if (!this.sdk) { if (type === "rewarded") onDone && onDone(); else onDone && onDone(); return; }
    let finished = false;
    const end = (ok) => { if (finished) return; finished = true; this.inAd = false; Sfx.pauseAll(false); (ok ? onDone : onFail || onDone) && (ok ? onDone : onFail || onDone)(); };
    try {
      this.sdk.ad.requestAd(type, {
        adStarted: () => { this.inAd = true; Sfx.pauseAll(true); },
        adFinished: () => end(true),
        adError: () => end(type !== "rewarded"),
      });
    } catch (e) { end(type !== "rewarded"); }
  },
};
