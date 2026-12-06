// CrazyGames SDK v3 wrapper. Every call is safe when the SDK is absent.
let sdk = null;
let playing = false;
export let adPlaying = false;

export async function initSDK() {
  const w = window;
  if (!w.CrazyGames || !w.CrazyGames.SDK) return false;
  try {
    await Promise.race([w.CrazyGames.SDK.init(), new Promise((_, r) => setTimeout(() => r(new Error('timeout')), 4000))]);
    sdk = w.CrazyGames.SDK;
    return true;
  } catch (e) { sdk = null; return false; }
}

const safe = (f) => { try { return f(); } catch (e) { return undefined; } };

export const SDK = {
  get available() { return !!sdk; },
  loadingStart() { safe(() => sdk && sdk.game.loadingStart()); },
  loadingStop() { safe(() => sdk && sdk.game.loadingStop()); },
  gameplayStart() { if (playing) return; playing = true; safe(() => sdk && sdk.game.gameplayStart()); },
  gameplayStop() { if (!playing) return; playing = false; safe(() => sdk && sdk.game.gameplayStop()); },
  happytime() { safe(() => sdk && sdk.game.happytime()); },
  // midgame ad; cb runs when done (immediately when no SDK)
  midgame(hooks) {
    if (!sdk) { hooks.done && hooks.done(); return; }
    const wasPlaying = playing;
    SDK.gameplayStop();
    const finish = () => { adPlaying = false; hooks.end && hooks.end(); if (wasPlaying) SDK.gameplayStart(); hooks.done && hooks.done(); };
    safe(() => sdk.ad.requestAd('midgame', {
      adStarted: () => { adPlaying = true; hooks.start && hooks.start(); },
      adFinished: finish,
      adError: finish,
    })) ?? null;
  },
  // rewarded ad; reward() only when the ad completed
  rewarded(hooks) {
    if (!sdk) { hooks.fail && hooks.fail('unavailable'); return; }
    const wasPlaying = playing;
    SDK.gameplayStop();
    safe(() => sdk.ad.requestAd('rewarded', {
      adStarted: () => { adPlaying = true; hooks.start && hooks.start(); },
      adFinished: () => { adPlaying = false; hooks.end && hooks.end(); if (wasPlaying) SDK.gameplayStart(); hooks.reward && hooks.reward(); },
      adError: (e) => { adPlaying = false; hooks.end && hooks.end(); if (wasPlaying) SDK.gameplayStart(); hooks.fail && hooks.fail(e); },
    }));
  },
  dataGet(k) { return safe(() => (sdk && sdk.data ? sdk.data.getItem(k) : null)); },
  dataSet(k, v) { return safe(() => { if (sdk && sdk.data) { sdk.data.setItem(k, v); return true; } return false; }); },
};
