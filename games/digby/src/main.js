// Boot: show a playable title screen within a fraction of a second, load the SDK behind it.

import { loadImages } from "./assets.js";
import { buildArt, relicArt } from "./art.js";
import { RELICS, BIOMES, TILE, W, ORES } from "./data.js";
import { Game, TOWN, SPAWN_X } from "./game.js";
import { Renderer } from "./render.js";
import { Effects } from "./fx.js";
import { UI, h } from "./ui.js";
import { Input } from "./input.js";
import { Platform, loadSave, writeSave, freshSave, wipeSave } from "./platform.js";
import { initAudio, setVolumes, setMuted, suspendAudio, sfx, setTrack } from "./audio.js";
import { fmt } from "./util.js";
import font400 from "../assets/pixelify-sans-latin-400-normal.woff2";
import font700 from "../assets/pixelify-sans-latin-700-normal.woff2";
import { startCapture } from "./capture.js";

const Q = new URLSearchParams(location.search);
const canvas = document.getElementById("c");
const root = document.getElementById("ui");
let A, R, img, ui, renderer, fx, input, game, save;
let mode = "title";            // title | play
let lastAdAt = performance.now(), adSellUsed = false, lastTime = performance.now();
const sdkReady = Platform.boot();

async function boot() {
  const fonts = [new FontFace("Pixelify", `url(${font400})`, { weight: "400" }), new FontFace("Pixelify", `url(${font700})`, { weight: "700" })];
  await Promise.all([
    loadImages().then((i) => (img = i)),
    ...fonts.map((f) => f.load().then((ff) => document.fonts.add(ff)).catch(() => {})),
  ]);
  A = buildArt(img);
  R = relicArt(RELICS);
  fx = new Effects();
  renderer = new Renderer(canvas, A, img);
  ui = new UI(root, A, R);
  input = new Input();
  input.bindTouch(ui.touch.querySelector(".dpad"), ui.el.act);
  wireInput();
  ui.onPause = () => pauseMenu();
  ui.onGadget = (id) => { if (mode === "play" && !ui.open) game.useGadget(id); };
  ui.modalOpen = () => { Platform.stop(); input.clear(); };
  ui.modalClosed = () => { if (mode === "play") Platform.start(); };
  ui.fx = (k) => { if (k === "upgrade") fx.play("confetti", (game.p.x + 0.5) * TILE, (game.p.y + 0.5) * TILE); };
  addEventListener("resize", () => renderer.resize());
  document.addEventListener("visibilitychange", () => { if (document.hidden && mode === "play" && !ui.open) pauseMenu(); });
  Platform.listeners.adStart.push(() => { setMuted(true); input.clear(); });
  Platform.listeners.adEnd.push(() => { setMuted(false); });
  document.addEventListener("contextmenu", (e) => e.preventDefault());
  addEventListener("pointerdown", (e) => {
    if (e.pointerType === "touch" && mode === "play" && !document.body.classList.contains("touchmode")) {
      input.touchUsed = true; ui.show(ui.touch, true); document.body.classList.add("touchmode");
    }
  }, true);
  if (Q.get("capture")) { document.body.classList.add("capture"); startCapture({ A, R, img, fx, renderer, ui, Game, Q }); return; }
  // the title backdrop: a demo world, never saved
  game = new Game(freshSave(1), hooksFor(true));
  renderer.follow(game, 1, true);
  showTitle();
  requestAnimationFrame(frame);
  sdkReady.then(() => { Platform.loadingStop(); refreshTitle(); });
}

function hooksFor(demo) {
  return {
    fx,
    toast: (m, c, t) => !demo && ui.toast(m, c, t),
    hud: () => {},
    write: (s) => { if (!demo) writeSave(s); },
    orePop: (i, wx, wy) => !demo && orePop(i, wx, wy),
    hurtFlash: () => ui.hurtFlash(),
    fade: (f) => ui.fade(f),
    objective: (t) => ui.objective(t),
    biome: (B) => { if (!demo && mode === "play") ui.banner(B.name, `${B.top}m`, B.col); },
    onSurface: (rescued) => { if (!demo) arrivedHome(rescued); },
    onKO: (why) => { if (!demo) knockedOut(why); },
    onRelic: (r, setDone) => {
      if (demo) return;
      if (setDone) Platform.happy();
      ui.relicFound(r, RELICS.indexOf(r), setDone, () => {});
    },
    onBossIntro: () => { if (!demo) ui.banner("GRUMBLECORE", "the Molten Heartworm awakens!", "#ff5a2a"); },
    bossBar: (v) => ui && ui.bossBar(v),
    onWin: () => { if (!demo) victory(); },
    lowStam: () => {},
    coinPulse: () => ui.pulse(".coins"),
  };
}

// ---------- title ----------
function showTitle() {
  mode = "title";
  Platform.stop();
  ui.show(ui.hud, false); ui.show(ui.touch, false);
  ui.title.innerHTML = "";
  const s = loadSave();
  const hasSave = !!(s && (s.ores > 0 || s.coins > 0));
  ui.title.append(
    h("div", { class: "logo" },
      h("img", { class: "logo-mole", src: img.mole ? img.mole.src : "", alt: "" }),
      h("h1", {}, h("span", { class: "l1" }, "DIGBY'S"), h("span", { class: "l2" }, "DEEP DIG"))),
    h("p", { class: "tag" }, "Dig to the Molten Heart. Sell ore, upgrade, and find all 27 relics!"),
    h("div", { class: "tbtns" },
      h("button", { class: "btn huge", onclick: () => startGame(false) }, hasSave ? "Continue" : "Play"),
      hasSave ? h("button", { class: "btn", onclick: () => confirmNew() }, "New game") : null,
      h("button", { class: "btn", onclick: () => titleSettings() }, "Settings")),
    h("p", { class: "credits" }, "Move & dig: WASD / arrows · Touch: D-pad"));
  ui.show(ui.title, true);
}
function refreshTitle() { if (mode === "title" && !ui.open) showTitle(); }
function confirmNew() {
  ui.openModal("Start over?", h("div", { class: "center" }, h("p", {}, "Your coins, upgrades and relics will be lost."),
    h("div", { class: "btns" }, h("button", { class: "btn big danger", onclick: () => { wipeSave(); ui.close(); startGame(true); } }, "Start over"), h("button", { class: "btn", onclick: () => ui.close() }, "Cancel"))), { cls: "narrow" });
}
function titleSettings() {
  const s = loadSave() || freshSave(1);
  ui.openModal("Settings", ui.settings(s, () => { setVolumes(s.settings.sfx, s.settings.music); writeSave(s); }), { cls: "narrow" });
}
async function startGame(fresh) {
  initAudio();
  sfx.click();
  await Promise.race([sdkReady, new Promise((r) => setTimeout(r, 2500))]);
  save = (!fresh && loadSave()) || freshSave((Math.random() * 1e9) | 0);
  setVolumes(save.settings.sfx, save.settings.music);
  fx.clear();
  game = new Game(save, hooksFor(false));
  renderer.follow(game, 1, true);
  ui.show(ui.title, false);
  ui.show(ui.hud, true);
  const touch = input.touchUsed || matchMedia("(pointer: coarse)").matches;
  ui.show(ui.touch, touch);
  document.body.classList.toggle("touchmode", touch);
  ui.objective(game.objectiveText());
  mode = "play";
  setTrack(game.p.cy < 0 ? 10 : Math.min(8, game.biomeNow()));
  Platform.start();
  if (!save.tutorial) {
    save.tutorial = 1;
    ui.openModal("Welcome to Burrowbrook!", h("div", {},
      h("p", {}, "Digby the mole wants to reach the Molten Heart, deep below town. Dig for ore, sell it, and upgrade your gear to go deeper."),
      ui.help(),
      h("div", { class: "btns" }, h("button", { class: "btn big", onclick: () => ui.close() }, "Let's dig!"))), { cls: "narrow" });
  }
}

// ---------- in play ----------
function nearDoor() {
  const p = game.p;
  if (p.cy !== -1 || p.state !== "idle") return null;
  return TOWN.find((b) => Math.abs(p.cx - b.door) <= 1) || null;
}
function onStation() {
  const p = game.p;
  return p.cy >= 0 && game.world.get(p.cx, p.cy) === 16 && p.state === "idle";
}
function interact() {
  if (mode !== "play" || ui.open || game.p.down) return;
  const b = nearDoor();
  if (b) { sfx.click(); openBuilding(b.id); return; }
  if (onStation()) { sfx.click(); ui.stationUp(() => { sfx.tube(); ui.fade(() => game.teleportHome()); }); }
}
function openBuilding(id) {
  if (id === "market") ui.market(game, adSell, !adSellUsed);
  else if (id === "workshop") ui.workshop(game);
  else if (id === "gadget") ui.gadgets(game);
  else if (id === "tube") ui.tube(game, (st) => { ui.close(); ui.fade(() => game.teleportTo(st)); });
  else if (id === "museum") ui.museum(game);
  else if (id === "board") ui.board(game);
}
async function adSell() {
  const total = game.cargoValue;
  const ok = await Platform.ad("rewarded");
  if (ok) { adSellUsed = true; const v = game.sellAll(2); ui.toast(`Sold for ${fmt(v)} coins!`, "#ffd34a", 2); ui.close(); }
  else ui.toast("Ad not available right now.", "#ccc");
  void total;
}
function arrivedHome(rescued) {
  adSellUsed = false;
  if (!rescued) ui.toast("Home sweet home! Fully rested.", "#9affc0", 1.8);
  game.persist();
  // a natural break: show a midgame ad at most every 3 minutes, only after a real trip
  const trip = game.time - game.tripStart;
  if (performance.now() - lastAdAt > 180000 && trip > 40) {
    lastAdAt = performance.now();
    Platform.stop();
    Platform.ad("midgame").then(() => { if (mode === "play" && !ui.open) Platform.start(); });
  }
  if (game.cargoCount > 0 && !rescued) ui.toast("Sell your ore at the Ore Market ←", "#ffd34a", 2.4);
}
function knockedOut(why) {
  Platform.stop();
  const canAd = !game.adUsedTrip && why !== "boss";
  ui.ko(why, canAd, async () => {
    const ok = await Platform.ad("rewarded");
    if (ok) { ui.close(); game.revive(); ui.toast("Back on your paws!", "#9affc0"); }
    else { ui.toast("Ad not available. Heading home.", "#ccc"); ui.close(); ui.fade(() => game.rescue(false)); }
  }, () => ui.fade(() => game.rescue(false)));
}
function victory() {
  Platform.happy();
  sfx.win();
  save.bossDown = (save.bossDown || 0) + 1;
  save.bossWorld = 1;
  game.persist();
  ui.win(game, () => {}, () => newGamePlus());
}
function newGamePlus() {
  save.ng += 1;
  save.seed = (Math.random() * 1e9) | 0;
  save.world = ""; save.stations = []; save.player = null; save.bossWorld = 0; save.contracts = null;
  writeSave(save);
  ui.fade(() => {
    fx.clear();
    game = new Game(save, hooksFor(false));
    renderer.follow(game, 1, true);
    ui.toast(`New Game+ ${save.ng}: ore is worth more, critters are tougher!`, "#ffd34a", 3);
  });
}
function pauseMenu() {
  if (mode !== "play" || ui.open) return;
  ui.openModal("Paused", h("div", {},
    ui.settings(save, () => { setVolumes(save.settings.sfx, save.settings.music); writeSave(save); }),
    ui.help(),
    h("div", { class: "btns" },
      h("button", { class: "btn big", onclick: () => ui.close() }, "Resume"),
      h("button", { class: "btn", onclick: () => { game.persist(); ui.close(); showTitle(); } }, "Title screen"))), { cls: "narrow" });
}
function orePop(i, wx, wy) {
  const S = renderer.S, dpr = renderer.dpr;
  const sx = (wx * S - Math.round(renderer.cam.x * S)) / dpr, sy = (wy * S - Math.round(renderer.cam.y * S)) / dpr;
  const target = ui.hud.querySelector(".bagrow .ic").getBoundingClientRect();
  const el = h("img", { class: "fly", src: ui.url("o_" + i, A.oreIcons[i]), style: `left:${sx - 16}px;top:${sy - 16}px` });
  root.append(el);
  requestAnimationFrame(() => requestAnimationFrame(() => {
    el.style.transform = `translate(${target.left - sx + 4}px, ${target.top - sy + 4}px) scale(0.6)`;
    el.style.opacity = "0.4";
  }));
  setTimeout(() => { el.remove(); ui.pulse(".bagrow"); }, 620);
}
function wireInput() {
  input.on("act", () => {
    if (mode === "play" && !ui.open) return interact();
    // a dialog with a single main button: Enter / Space / E presses it
    if (ui.open && document.activeElement?.tagName !== "BUTTON") {
      const btns = ui.modal.querySelectorAll(".btn");
      if (btns.length === 1) btns[0].click();
    }
  });
  input.on("up", () => { if (mode === "play" && !ui.open && nearDoor()) interact(); });
  input.on("pause", () => { if (ui.open) { if (mode === "play" && ui.modal.querySelector(".x")) ui.close(); } else pauseMenu(); });
  input.on("gadget", (i) => { if (mode === "play" && !ui.open) game.useGadget(["bomb", "shroom", "snack", "patch", "flare"][i]); });
}

// ---------- loop ----------
function frame(t) {
  window.__g = game; window.__save = save;
  requestAnimationFrame(frame);
  let dt = Math.min(0.05, (t - lastTime) / 1000);
  lastTime = t;
  if (Platform.adActive) return;
  if (mode === "play") {
    const blocked = ui.open || game.p.down;
    if (!blocked) {
      // up at a door enters it instead of climbing into the sky
      const d = input.dir;
      const atDoor = d && d[1] === -1 && nearDoor();
      game.update(dt, { dir: atDoor ? null : d });
    }
    const b = nearDoor();
    ui.setAction(b ? `Enter ${b.name}` : onStation() ? "Ride tube" : null);
    ui.updateHud(game);
  } else {
    // title: Digby strolls around town
    game.time += dt;
    const p = game.p;
    if (p.state === "idle") { const want = SPAWN_X + Math.round(Math.sin(game.time * 0.25) * 3); if (want !== p.cx) game.tryDir(Math.sign(want - p.cx), 0); }
    game.updatePlayer(dt, { dir: null });
  }
  fx.update(dt, (x, y) => game.isSolid(Math.floor(x / TILE), Math.floor(y / TILE)));
  // ambient motes for the biome
  if (game.p.cy > 2 && Math.random() < dt * 10) {
    const B = BIOMES[game.biomeNow()];
    fx.ambient(renderer.cam.x + Math.random() * renderer.vw, renderer.cam.y + Math.random() * renderer.vh, B.amb);
  }
  renderer.follow(game, dt);
  const t0 = performance.now();
  renderer.draw(game, fx);
  const ft = performance.now() - t0;
  window.__perf = (window.__perf || 0) * 0.95 + ft * 0.05;
}

boot();
void W; void ORES; void suspendAudio;
