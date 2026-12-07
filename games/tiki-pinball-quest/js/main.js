// Boot, layout, input and the main loop.
"use strict";

const Main = { last: 0, touch: false, pointers: new Map(), wide: false };

function layout() {
  const W = window.innerWidth, H = window.innerHeight;
  const M = R.M, TW = TABLE_W + M * 2, TH = TABLE_H + M * 2;
  const landscape = W > H * 1.05;
  let s, top = 0;
  if (landscape) {
    s = Math.min((H * 0.985) / TH, (W * 0.62) / TW);
  } else {
    top = 58;
    s = Math.min((H - top - 6) / TH, (W - 4) / TW);
  }
  const tw = TW * s, th = TH * s;
  const left = (W - tw) / 2, tp = landscape ? (H - th) / 2 : top + (H - top - th) / 2;
  const view = { s, ox: left + M * s, oy: tp + M * s };
  const side = (W - tw) / 2;
  Main.wide = landscape && side >= 190;
  document.body.classList.toggle("wide", Main.wide);
  document.body.classList.toggle("narrow", !Main.wide);
  document.documentElement.style.setProperty("--side", Math.max(0, side) + "px");
  document.documentElement.style.setProperty("--tleft", left + "px");
  document.documentElement.style.setProperty("--tw", tw + "px");
  resizeRender(W, H, view);
}

function frame(t) {
  requestAnimationFrame(frame);
  const dt = Math.min(0.05, (t - Main.last) / 1000 || 0.016);
  Main.last = t;
  if (G.input.launch) G.input.charge = clamp((performance.now() - G.input.launchT) / 900, 0, 1);
  updateGame(dt);
  drawFrame(dt);
  if (G.mode === "play") updateHud();
}

// ---------- input ----------
const KEYS_L = ["ArrowLeft", "KeyA", "KeyZ", "ShiftLeft", "KeyQ"];
const KEYS_R = ["ArrowRight", "KeyD", "Slash", "KeyM", "ShiftRight", "KeyE"];
const KEYS_LAUNCH = ["Space", "ArrowDown", "KeyS", "Enter"];

function launchStart() { if (G.mode !== "play" || G.input.launch) return; if (plungerBall()) { G.input.launch = true; G.input.launchT = performance.now(); G.input.charge = 0; } }
function launchEnd() {
  if (!G.input.launch) return;
  G.input.launch = false;
  if (G.mode === "play") launch(Math.max(0.3, G.input.charge));
  G.input.charge = 0;
}

function onKey(e, down) {
  const k = e.code;
  if (KEYS_L.includes(k) || KEYS_R.includes(k) || KEYS_LAUNCH.includes(k)) e.preventDefault();
  if (down) Sfx.init();
  if (G.mode === "play") {
    if (KEYS_L.includes(k)) G.input.L = down;
    if (KEYS_R.includes(k)) G.input.R = down;
    if (KEYS_LAUNCH.includes(k)) {
      if (down && !e.repeat) { if (plungerBall()) launchStart(); else if (k === "Space") nudge(); }
      if (!down) launchEnd();
    }
    if (down && (k === "Escape" || k === "KeyP")) pauseGame();
    if (down && k === "KeyN") nudge();
  } else if (G.mode === "paused" && down && (k === "Escape" || k === "KeyP")) resumeGame();
}

function pointerSide(x) { return x < window.innerWidth / 2 ? "L" : "R"; }
function refreshPointers() {
  let L = false, R2 = false;
  for (const side of Main.pointers.values()) { if (side === "L") L = true; else R2 = true; }
  G.input.L = L; G.input.R = R2;
}
function initInput() {
  window.addEventListener("keydown", (e) => onKey(e, true));
  window.addEventListener("keyup", (e) => onKey(e, false));
  const area = $("#touch");
  area.addEventListener("pointerdown", (e) => {
    Sfx.init();
    if (G.mode !== "play") return;
    e.preventDefault();
    if (e.pointerType === "touch") document.body.classList.add("touch");
    try { area.setPointerCapture(e.pointerId); } catch (er) {}
    if (plungerBall() && !G.pendingLaunch.length) { Main.pointers.set(e.pointerId, "P"); launchStart(); return; }
    Main.pointers.set(e.pointerId, pointerSide(e.clientX));
    refreshPointers();
  });
  const up = (e) => {
    const side = Main.pointers.get(e.pointerId);
    Main.pointers.delete(e.pointerId);
    if (side === "P") launchEnd();
    refreshPointers();
  };
  area.addEventListener("pointerup", up);
  area.addEventListener("pointercancel", up);
  area.addEventListener("contextmenu", (e) => e.preventDefault());
  window.addEventListener("blur", () => { G.input.L = G.input.R = false; Main.pointers.clear(); if (G.mode === "play") pauseGame(); });
  document.addEventListener("visibilitychange", () => { if (document.hidden && G.mode === "play") pauseGame(); });
  // block page scroll / zoom gestures
  document.addEventListener("touchmove", (e) => { if (!e.target.closest(".scrolly")) e.preventDefault(); }, { passive: false });
  document.addEventListener("wheel", (e) => { if (e.ctrlKey) e.preventDefault(); }, { passive: false });
}

function boot() {
  Save.load();
  Sfx.on = Save.data.sound; Sfx.musicOn = Save.data.music;
  initRender($("#game"));
  layout();
  window.addEventListener("resize", layout);
  initInput();
  initUI();
  startAttract();
  showTitle();
  requestAnimationFrame(frame);
  if (document.fonts && document.fonts.ready) document.fonts.ready.then(() => { R.cacheKey = ""; });
  if (window.matchMedia && matchMedia("(pointer: coarse)").matches) document.body.classList.add("touch");
  document.body.classList.add("ready");
  CG.init().then(() => { CG.loadingStop(); });
}
boot();
