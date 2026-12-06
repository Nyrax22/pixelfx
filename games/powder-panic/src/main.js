import { Game } from "./game.js";
import { UI } from "./ui.js";
import { sdk } from "./sdk.js";
import { loadSave, save } from "./save.js";
import { missions } from "./missions.js";
import { audio } from "./audio.js";

async function boot() {
  const params = new URLSearchParams(location.search);
  const cap = params.get("capture");
  await sdk.init();
  sdk.loadingStart();
  loadSave();
  missions.ensure();
  const ui = new UI();
  let capture = null;
  if (cap) {
    const [w, h] = cap.split("x").map(Number);
    capture = { w, h, seed: Number(params.get("seed") || 7), dpr: Number(params.get("dpr") || 1), minGap: 11, maxGap: 20 };
  }
  const game = new Game(document.getElementById("c"), ui, { capture, auto: params.has("auto") });
  ui.bind(game);
  window.__game = game;

  sdk.on("pause", () => { game.adPause = true; audio.setPaused(true); });
  sdk.on("resume", () => { game.adPause = false; audio.setPaused(false); });
  sdk.on("mute", (m) => audio.setMuted(m));
  audio.setMuted(sdk.muted);

  const loading = document.getElementById("loading");
  if (capture) {
    setupCapture(game, ui, capture);
  } else {
    ui.home();
    let last = performance.now();
    const frame = (now) => {
      const dt = Math.min(0.05, Math.max(0, (now - last) / 1000));
      last = now;
      if (!game.adPause) game.tick(dt);
      requestAnimationFrame(frame);
    };
    requestAnimationFrame(frame);
    document.addEventListener("visibilitychange", () => {
      if (document.hidden) { game.togglePause(true); audio.setPaused(true); }
      else if (!game.paused && !game.adPause) audio.setPaused(false);
    });
    window.addEventListener("blur", () => game.togglePause(true));
  }
  loading.style.opacity = 0;
  setTimeout(() => loading.remove(), 450);
  sdk.loadingStop();
  window.__ready = true;
}

// Deterministic, frame-by-frame control for recording the trailer and covers.
function setupCapture(game, ui, capture) {
  document.body.classList.add("capture");
  const logo = document.getElementById("logo-only");
  window.__cap = {
    game, ui,
    start(forced, startS) {
      game.world.forceNext = forced || null;
      game.startS = startS || 6;
      game.startRun();
      ui.showHud(true);
      game.noRender = true;
    },
    // advance without rendering
    ff(seconds, until) {
      const dt = 1 / 60;
      for (let t = 0; t < seconds; t += dt) {
        game.tick(dt);
        if (until && until(game)) return true;
      }
      return false;
    },
    // shots: [{at, dur, view, cut}] relative to now
    shots(list) { const t0 = game.time; capture.shots = list.map((s) => ({ a: t0 + s.at, b: t0 + s.at + s.dur, view: s.view, cut: s.cut, out: s.out })); },
    frame(dt, logoAlpha) {
      game.noRender = false;
      game.tick(dt);
      logo.classList.toggle("hidden", !(logoAlpha > 0));
      logo.style.opacity = logoAlpha;
    },
    state() {
      const p = game.player;
      return { t: game.time, s: p.s, air: !p.grounded, fromRamp: p.fromRamp, big: p.lastLaunchBig, flip: p.flip, airT: p.air, vrel: p.vrel, gap: game.gap, mode: game.mode, crash: p.crash, h: p.h };
    },
  };
}

boot();
