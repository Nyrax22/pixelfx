// 던전이 살아있다: the shell around the defense. HUD, the build ring on each spot, the horn that
// calls the next wave, the heart's abilities, card picks, the end, and the prologue in front of it all.

import * as S from "./sim.js"; // the old rules: only the prologue's battle still runs on them
import * as T from "./td.js";
import { Renderer, cloneCanvas, critterIcon } from "./render.js";
import { cardIcon, chibi } from "./sprites.js";
import { towerBody, towerIcon } from "./towers.js";
import { organIcon } from "./organs.js";
import * as A from "./audio.js";
import { save, load } from "./save.js";
import { playPrologue } from "./prologue.js";
import { kinetic, setKineticSound, KINETIC_CSS } from "./kinetic.js";

{ const st = document.createElement("style"); st.textContent = KINETIC_CSS; document.head.appendChild(st); }
setKineticSound((n) => A.sfx(n));

const $ = (id) => document.getElementById(id);
function h(tag, cls, html) {
  const e = document.createElement(tag);
  if (cls) e.className = cls;
  if (html != null) e.innerHTML = html;
  return e;
}
const esc = (s) => String(s).replace(/[&<>"]/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;" })[c]);
const TD = T.TD;
const ICON = (id) => (id === "nest" ? "nest" : id);

const R = new Renderer($("cv"));
R.spots = T.SPOTS;
let { meta, run } = load();
meta.best ??= 0;
let mode = "boot", speed = 1, modalOpen = false, menuPause = false, lastPhase = null;
let prologue = null, backdrop = null, selSpot = null, aiming = null;
window.__game = { get run() { return run; }, get meta() { return meta; }, T, R, chibi };

// ---------------------------------------------------------------- layout
function fit() {
  const portrait = innerHeight > innerWidth * 1.05;
  if (portrait !== R.portrait) R.setLayout(portrait);
  R.follow = portrait ? true : false;
  const st = $("stage").getBoundingClientRect();
  R.resizeView(Math.max(1, st.width), Math.max(1, st.height), Math.min(2, window.devicePixelRatio || 1));
}
addEventListener("resize", fit);
const toScreen = (x, y) => R.worldToScreen(x, y);
R.onText = (x, y, text, cls) => {
  const [sx, sy] = toScreen(x, y);
  const e = h("div", "ft " + cls, esc(text));
  e.style.left = sx + "px"; e.style.top = sy + "px";
  $("floaters").appendChild(e);
  setTimeout(() => e.remove(), 1300);
};

// ---------------------------------------------------------------- little UI pieces
function toast(text, onClick) {
  const e = h("div", "tt", text);
  if (onClick) e.onclick = onClick;
  $("toast").appendChild(e);
  setTimeout(() => e.remove(), 3600);
}
function banner(text, sub = "") {
  const b = $("banner");
  b.innerHTML = `<span class="bt"></span>` + (sub ? `<small>${esc(sub)}</small>` : "");
  kinetic(b.querySelector(".bt"), text, { speed: 45, quiet: true });
  b.classList.remove("show"); void b.offsetWidth; b.classList.add("show");
}
let hintText = "";
function hint(t) { if (t !== hintText) { hintText = t; $("hint").textContent = t; $("hint").style.opacity = t ? 1 : 0; } }
function subtitle(t) { $("subtitle").style.opacity = t ? 1 : 0; if (t) kinetic($("subtitle"), t, { speed: 45 }); }
function shakeEl(el) { if (!el) return; el.classList.remove("nope"); void el.offsetWidth; el.classList.add("nope"); }
function openModal(build) {
  const m = $("modal");
  m.innerHTML = ""; m.hidden = false; modalOpen = true;
  build(m);
}
function closeModal() { $("modal").hidden = true; $("modal").innerHTML = ""; modalOpen = false; }
/** Card element for the prologue's old-rules picks. */
function cardEl(card, big = false) {
  const def = S.cardDef(card);
  const e = h("div", `card k-${def.kind}${big ? " big" : ""}`);
  e.appendChild(h("div", "stripe"));
  e.appendChild(def.kind === "monster" ? cloneCanvas(critterIcon(def.species, null)) : cloneCanvas(cardIcon(card.id)));
  e.appendChild(h("div", "nm", esc(def.name)));
  if (big) e.appendChild(h("div", "ds", esc(def.desc ?? "")));
  return e;
}
function streakText(text, n) {
  const el = h("div", "streak", "");
  el.style.fontSize = Math.min(40, 20 + n * 3) + "px";
  $("stage").appendChild(el);
  kinetic(el, n >= 5 ? `*${text}*` : text, { speed: 30, quiet: true });
  setTimeout(() => el.classList.add("go"), 700);
  setTimeout(() => el.remove(), 1500);
}

// ---------------------------------------------------------------- hud
let hudSig = "", missionSig = "";
const mmss = (t) => { const v = Math.max(0, Math.floor(t)); return String(Math.floor(v / 60)).padStart(2, "0") + ":" + String(v % 60).padStart(2, "0"); };
function syncHud() {
  $("livesN").textContent = Math.max(0, run.heart.hp);
  $("killN").textContent = run.kills;
  $("lvN").textContent = run.lvl;
  { const c = $("combo"), n = run.streak.t > 0 ? run.streak.n : 0; c.style.opacity = n >= 5 ? 1 : 0; if (n >= 5) { c.querySelector("b").textContent = n; c.style.fontSize = Math.min(40, 20 + Math.log2(n) * 3) + "px"; } }
  $("timer").innerHTML = run.t < run.dur ? `<small>새벽까지</small> ${mmss(run.dur - run.t)}` : `<small>새벽</small>`;
  $("timer").classList.toggle("late", run.t > run.dur - 30 && run.t < run.dur);
  $("xpFill").style.width = Math.min(100, (100 * run.xp) / run.xpNeed) + "%";
  const sig = run.relics.join(",");
  if (sig !== hudSig) {
    hudSig = sig;
    const bar = $("relicBar");
    bar.innerHTML = "";
    for (const id of run.relics) { const r = TD.relics.find((q) => q.id === id); const e = h("span", "relic"); e.appendChild(cloneCanvas(cardIcon(r.icon))); e.title = `${r.name}: ${r.desc}`; e.onclick = () => toast(`<b>${esc(r.name)}</b> · ${esc(r.desc)}`); bar.appendChild(e); }
  }
  for (const k of ["grab", "rockfall", "roll"]) {
    const b = $("ab-" + k), full = k === "grab" ? run.cd.grabRegen ?? 1.4 : TD.abilities[k].cd, cd = run.cd[k];
    b.style.setProperty("--cd", cd > 0 ? (cd / full) * 360 + "deg" : "0deg");
    b.classList.toggle("ready", cd <= 0);
    b.classList.toggle("on", aiming === k);
    b.querySelector("i").textContent = cd > 0 ? Math.ceil(cd) : "";
  }
  { const pips = $("ab-grab").querySelector("b"), hd = run.hand; pips.innerHTML = "●".repeat(hd.n) + "<s>" + "●".repeat(hd.max - hd.n) + "</s>"; }
  // the run's errands
  { const sig = run.missions.map((m) => m.id + ":" + T.missionProgress(run, m)).join("|");
    if (sig !== missionSig) { missionSig = sig; const el = $("missions"); el.innerHTML = `<div class="mh">이번 밤의 갈증</div>`; for (const m of run.missions) { const p = T.missionProgress(run, m); el.appendChild(h("div", "mi", `<span>${esc(m.text)}</span><b>${p}/${m.need}</b><i style="width:${(100 * p) / m.need}%"></i>`)); } } }
  { const b = $("ab-awaken"), f = run.awakeT > 0 ? run.awakeT / TD.awaken.dur : run.rage / run.rageNeed;
    b.style.setProperty("--fill", f); b.classList.toggle("full", run.rage >= run.rageNeed && run.awakeT <= 0); b.classList.toggle("on", run.awakeT > 0);
    if (run.rage >= run.rageNeed && !seen.has("awakeHint")) { seen.add("awakeHint"); hint("광란 준비 완료! ♥ 버튼(E)을 누르면 모든 장기가 두 배로 날뛰어요"); } }
  // the captain's health across the top
  const bb = $("bossBar"), boss = run.boss && !run.boss.dead && !run.boss.out ? run.boss : null;
  bb.hidden = !boss;
  if (boss) { bb.querySelector("i").style.width = (100 * boss.hp) / boss.max + "%"; bb.querySelector("span").textContent = boss.name; }
  $("waveBtn").hidden = true; $("nextWave").hidden = true;
}
// ---------------------------------------------------------------- building: the ring on a spot
function spotAt(x, y) {
  let best = null, bd = R.portrait ? 34 : 22;
  for (const s of T.SPOTS) {
    const [sx, sy] = T.wpXY(s.w);
    const tw = T.towerAt(run, s.i), wy = tw && (tw.id === "arrow" || tw.id === "tesla") ? sy - 44 : sy - 10;
    const d = Math.min(Math.hypot(sx - x, sy - 10 - y), Math.hypot(sx - x, wy - y));
    if (d < bd) { bd = d; best = s.i; }
  }
  return best;
}
function closeRing() { selSpot = null; R.sel = null; $("ring").hidden = true; $("ring").innerHTML = ""; $("info").hidden = true; }
// the next wave, face by face, beside the horn
let prevSig = "";
function renderPreview() {
  const p = run.preview, el = $("nextWave");
  const [gx, gy] = T.wpXY(T.GATE_WP), [sx, sy] = toScreen(gx + 46, gy - 22);
  el.style.left = sx + 38 + "px"; el.style.top = sy - 26 + "px";
  const sig = run.wave + ":" + (p?.band ?? "");
  if (sig === prevSig || !p) return;
  prevSig = sig;
  el.innerHTML = `<div class="nh">NEXT · WAVE <b>${run.wave + 1}</b></div>`;
  const row = el.appendChild(h("div", "faces"));
  const tally = {};
  for (const [c, n] of p.groups) tally[c] = (tally[c] ?? 0) + n;
  for (const [c, n] of Object.entries(tally)) {
    const f = row.appendChild(h("span", "face" + (c === "boss" ? " boss" : c === "knight" ? " big" : "")));
    f.appendChild(cloneCanvas(chibi(TD.enemies[c].skin ?? c, 0, "walk")));
    f.appendChild(h("b", "", "×" + n));
    f.title = TD.enemies[c].name;
  }
}
const MODES = [["first", "맨 앞"], ["strong", "체력 높은 적"], ["last", "맨 뒤"]];
function showInfo(tw) {
  const D = TD.towers[tw.id], L = T.lvStats(tw.id, tw.lvl), el = $("info");
  el.hidden = false;
  el.innerHTML = "";
  const head = el.appendChild(h("div", "ih"));
  head.appendChild(organIcon(tw.id, tw.lvl));
  head.appendChild(h("div", "", `<b>${esc(D.name)}</b> <span class="lv">${"★".repeat(tw.lvl)}${"☆".repeat(T.MAX_LVL - tw.lvl)}</span><br><small>${tw.lvl}단계 · 처치 ${tw.kills}${tw.lvl < T.MAX_LVL ? ` · 먹이 ${Math.floor(tw.feed ?? 0)}/${tw.feedNeed ?? 2 + tw.lvl}` : ""}</small>`));
  const st = [];
  if (L.dmg) st.push(`피해 <b>${L.dmg}</b>`);
  if (L.every) st.push(`공속 <b>${L.every}</b>초`);
  if (L.r) st.push(`범위 <b>${L.r}</b>`);
  if (L.chain) st.push(`연쇄 <b>${L.chain}</b>`);
  if (L.count) st.push(`슬라임 <b>${L.count}</b> · HP ${L.hp}`);
  if (L.burn) st.push(`화상 ${L.burn}/s`);
  if (L.bleed) st.push(`출혈 ${L.bleed}/s`);
  if (L.pierce) st.push("관통");
  el.appendChild(h("div", "is", st.join(" · ")));
  if (tw.id === "arrow" || tw.id === "tesla") {
    const row = el.appendChild(h("div", "im"));
    row.appendChild(h("span", "", "타겟"));
    for (const [m, label] of MODES) {
      const b = row.appendChild(h("button", (tw.mode ?? "first") === m ? "on" : "", label));
      b.onclick = (ev) => { ev.stopPropagation(); T.setMode(run, tw.spot, m); A.sfx("hover"); showInfo(tw); };
    }
  }
}
function openRing(spot) {
  A.sfx("hover");
  selSpot = spot;
  const ring = $("ring");
  ring.innerHTML = "";
  ring.hidden = false;
  const tw = T.towerAt(run, spot);
  const [x, y] = T.wpXY(T.SPOTS[spot].w);
  const opts = [];
  if (!tw) {
    for (const id of Object.keys(TD.towers)) opts.push({ icon: id, cost: T.costOf(run, id, 1), label: TD.towers[id].name, desc: TD.towers[id].desc, go: () => T.build(run, spot, id), range: TD.towers[id].lv[0].r, wall: TD.towers[id].where === "wall" });
    R.sel = { spot };
  } else {
    const D = TD.towers[tw.id];
    if (tw.lvl < 3) opts.push({ icon: "up", cost: T.costOf(run, tw.id, tw.lvl + 1), label: `업그레이드 → Lv.${tw.lvl + 1}`, desc: upgradeText(tw), go: () => T.upgrade(run, spot), range: D.lv[tw.lvl].r, wall: D.where === "wall" });
    else opts.push({ icon: "max", label: "MAX", desc: `최대 레벨 · 처치 ${tw.kills}`, go: null });
    opts.push({ icon: "sell", cost: -Math.floor(tw.spent * TD.sellBack), label: "판매", desc: `피 ${Math.floor(tw.spent * TD.sellBack)} 환급`, go: () => T.sell(run, spot) });
    const L = D.lv[tw.lvl - 1];
    R.sel = { spot, x, y: D.where === "wall" ? y - 10 : y, r: L.r };
    showInfo(tw);
  }
  opts.forEach((o, i) => {
    const b = h("button", "rb" + (o.cost != null && o.cost > run.blood ? " poor" : ""));
    const ang = -Math.PI / 2 + (i - (opts.length - 1) / 2) * (opts.length > 3 ? 0.78 : 1.0);
    b.style.setProperty("--dx", Math.cos(ang) * 62 + "px"); b.style.setProperty("--dy", Math.sin(ang) * 62 + "px");
    if (o.icon === "up") b.innerHTML = "<em>▲</em>";
    else if (o.icon === "sell") b.innerHTML = "<em>✕</em>";
    else if (o.icon === "max") b.innerHTML = "<em>★</em>";
    else b.appendChild(cloneCanvas(towerIcon(o.icon, 1)));
    if (o.cost != null) b.appendChild(h("b", "", o.cost < 0 ? "+" + -o.cost : String(o.cost)));
    b.onpointerenter = () => { $("ringTip").innerHTML = `<b>${esc(o.label)}</b><br>${esc(o.desc)}`; if (o.range) R.sel = { ...R.sel, x, y: o.wall ? y - 10 : y, r: o.range }; };
    b.onclick = (ev) => {
      ev.stopPropagation();
      if (!o.go) return;
      if (o.cost > run.blood) { A.sfx("deny"); shakeEl(b); shakeEl($("bloodBox")); return; }
      // a touch screen has no hover: the first tap explains, the second builds
      if (ev.pointerType !== "mouse" && b.dataset.armed !== "1" && o.icon !== "sell") { ring.querySelectorAll(".rb").forEach((q) => (q.dataset.armed = "")); b.dataset.armed = "1"; b.onpointerenter(); return; }
      if (o.go()) { A.sfx(o.icon === "sell" ? "coin" : "place"); if (!seen.has("built") && run.phase === "build") hint("준비됐으면 ☠ 버튼을 눌러 웨이브 시작!"); seen.add("built"); closeRing(); }
    };
    ring.appendChild(b);
  });
  ring.appendChild(h("div", "tip", "")).id = "ringTip";
  placeRing();
}
function upgradeText(tw) {
  const D = TD.towers[tw.id], a = D.lv[tw.lvl - 1], b = D.lv[tw.lvl];
  const parts = [];
  if (b.dmg) parts.push(`피해 ${a.dmg}→${b.dmg}`);
  if (b.r && b.r !== a.r) parts.push(`범위 ${a.r}→${b.r}`);
  if (b.chain) parts.push(`연쇄 ${a.chain}→${b.chain}`);
  if (b.count) parts.push(`슬라임 ${a.count}→${b.count}`);
  if (b.bleed) parts.push("+출혈");
  if (b.pierce) parts.push("+관통");
  return parts.join(" · ");
}
function placeRing() {
  const s = T.SPOTS[selSpot];
  if (!s) return;
  const [x, y] = T.wpXY(s.w);
  const [sx, sy] = toScreen(x, y - 14);
  const ring = $("ring");
  ring.style.left = sx + "px"; ring.style.top = sy + "px";
}

// ---------------------------------------------------------------- canvas input
function worldFromEvent(ev) {
  const cr = $("cv").getBoundingClientRect();
  return R.screenToWorld(ev.clientX - cr.left, ev.clientY - cr.top);
}
function advAt(x, y) {
  let best = null, bd = 22;
  for (const a of run.advs) {
    if (a.dead || a.out) continue;
    const [ax, ay] = R.advXY(a), d = Math.hypot(ax - x, ay - 18 * (a.scale ?? 1) - y);
    if (d < bd) { bd = d; best = a; }
  }
  return best;
}
let press = null, seenGrab = false;
const heldAdv = () => run?.advs.find((a) => a.fly?.held) ?? null;
$("cv").addEventListener("pointerdown", (ev) => {
  A.initAudio();
  if (mode !== "run" || !run || aiming) return;
  const [x, y] = worldFromEvent(ev), a = advAt(x, y);
  if (!a) return;
  press = { id: a.id, sx: ev.clientX, sy: ev.clientY, grabbed: false, samples: [[x, y, performance.now()]] };
  try { $("cv").setPointerCapture(ev.pointerId); } catch {}
});
$("cv").addEventListener("pointermove", (ev) => {
  if (mode !== "run" || !run) return;
  const [x, y] = worldFromEvent(ev), now = performance.now();
  if (press) {
    if (!press.grabbed && Math.hypot(ev.clientX - press.sx, ev.clientY - press.sy) > 6) {
      const r = T.grab(run, press.id);
      if (r.ok) { press.grabbed = true; A.sfx("grab"); closeRing(); if (!seenGrab) { seenGrab = true; hint(""); } }
      else { if (r.why === "cd") { R.onText(x, y - 30, "쿨타임!", "warn"); A.sfx("deny"); } press = null; return; }
    }
    if (press.grabbed) {
      T.holdAt(run, x, y + 12);
      press.samples.push([x, y, now]);
      while (press.samples.length > 2 && now - press.samples[0][2] > 90) press.samples.shift();
      // the arc this throw would take right now
      const s0 = press.samples[0], s1 = press.samples[press.samples.length - 1], dtm = Math.max(16, s1[2] - s0[2]) / 1000;
      const held = heldAdv();
      if (held) R.throwAim = { x: held.fly.x, y: held.fly.y, vx: ((s1[0] - s0[0]) / dtm) * 1.15, vy: ((s1[1] - s0[1]) / dtm) * 1.15 };
    }
    return;
  }
  R.aim = aiming ? { kind: aiming, x, y: y + 6 } : null;
  const a = !aiming && advAt(x, y);
  R.clawHover = a ? a.id : null;
  $("cv").classList.toggle("claw", !!a);
});
$("cv").addEventListener("pointerup", (ev) => {
  const [x, y] = worldFromEvent(ev);
  if (mode === "prologue") return prologue?.tap(x, y);
  if (mode !== "run" || !run) return;
  if (press) {
    const p = press; press = null; R.throwAim = null;
    if (p.grabbed) {
      const s0 = p.samples[0], s1 = p.samples[p.samples.length - 1], dtm = Math.max(16, s1[2] - s0[2]) / 1000;
      const vx = ((s1[0] - s0[0]) / dtm) * 1.15, vy = ((s1[1] - s0[1]) / dtm) * 1.15;
      if (T.fling(run, vx, vy) && Math.hypot(vx, vy) > 200) A.sfx("whoosh");
      return;
    }
  }
  if (aiming) {
    if (T.cast(run, aiming, x, y)) { A.sfx(aiming === "roll" ? "roll" : "crumble"); aiming = null; R.aim = null; hint(""); }
    else A.sfx("deny");
    return;
  }
  const s = spotAt(x, y);
  if (run.phase === "place") {
    if (s != null && T.place(run, s)) { A.sfx("whoosh"); hint(""); R.placing = null; }
    else A.sfx("deny");
    return;
  }
  if (s != null && T.towerAt(run, s)) { if (selSpot === s) closeRing(); else { selSpot = s; const tw = T.towerAt(run, s), [tx, ty] = T.wpXY(tw.w), L = T.lvStats(tw.id, tw.lvl); R.sel = { spot: s, x: tx, y: TD.towers[tw.id].where === "wall" ? ty - 10 : ty, r: L.r }; showInfo(tw); } return; }
  closeRing();
});
$("ring").addEventListener("pointerdown", (ev) => ev.stopPropagation());
function useAbility(k) {
  if (!run || mode !== "run") return;
  A.initAudio();
  closeRing();
  if (k === "grab") { hint("적을 꾹 눌러 끌고, 놓아서 던지세요 · 벽에 세게 박거나 함정으로 던지면 콤보!"); return; }
  if (run.cd[k] > 0) { A.sfx("deny"); shakeEl($("ab-" + k)); return; }
  aiming = aiming === k ? null : k;
  R.aim = null;
  if (aiming) hint(k === "roll" ? "길을 탭: 바위가 입구 쪽으로 굴러가며 적을 쓸어버려요" : "길을 탭: 천장이 무너져 돌이 쏟아져요");
  else hint("");
}
for (const k of ["grab", "rockfall", "roll"]) $("ab-" + k).onclick = () => useAbility(k);
// pixel icons on the ability buttons instead of emoji
for (const [k, ic] of [["grab", "hand"], ["rockfall", "rockfall"], ["roll", "clot"], ["awaken", "mend"]]) { const sp = $("ab-" + k).querySelector("span"); sp.textContent = ""; sp.appendChild(cloneCanvas(cardIcon(ic), "abIcon")); }
function doAwaken() {
  if (!run || mode !== "run") return;
  A.initAudio();
  if (T.awaken(run)) return;
  A.sfx("deny"); shakeEl($("ab-awaken"));
  if (run.rage < run.rageNeed) R.onText(...T.wpXY(T.HEART_WP), "게이지 부족", "warn");
}
$("ab-awaken").onclick = doAwaken;
$("waveBtn").onclick = () => { if (run && T.callWave(run)) { closeRing(); } };
addEventListener("keydown", (ev) => {
  if (mode !== "run" || !run || modalOpen) return;
  if (ev.key === "Escape") { closeRing(); aiming = null; R.aim = null; hint(""); }
  if (ev.key === "1") useAbility("rockfall");
  if (ev.key === "2") useAbility("roll");
  if (ev.key === "e" || ev.key === "E" || ev.key === "ㄷ") doAwaken();
  if (ev.key === "w" || ev.key === "W" || ev.key === "ㅈ") $("waveBtn").click();
  if (ev.key === " ") { ev.preventDefault(); toggleSpeed(); }
});
function toggleSpeed() { speed = speed === 1 ? 2 : 1; $("speedBtn").textContent = speed + "×"; }
$("speedBtn").onclick = toggleSpeed;
$("muteBtn").onclick = () => { A.initAudio(); A.setMuted(!A.isMuted()); $("muteBtn").textContent = A.isMuted() ? "♪̸" : "♪"; };
$("menuBtn").onclick = () => { if (mode === "run") showMenu(); };
addEventListener("pointerdown", () => A.initAudio());

// ---------------------------------------------------------------- events: sound and words
const TRAP_SFX = { tesla: "zap", flame: "fire", spike: "spike", arrow: "arrow" };
const seen = new Set();
// in a horde the same sound would fire dozens of times a second: space them out
const sfxLast = {};
const SFX_GAP = { hit: 0.06, squelch: 0.07, arrow: 0.08, spike: 0.1, zap: 0.12, fire: 0.15, thud: 0.06, drop: 0.05, death: 0.07 };
const sfx = (n, arg) => { const now = performance.now() / 1000, gap = SFX_GAP[n] ?? 0; if (gap && now - (sfxLast[n] ?? 0) < gap) return; sfxLast[n] = now; A.sfx(n, arg); };
function handle(e) {
  switch (e.t) {
    case "dmg": if (!e.dot && Math.random() < 0.5) sfx("hit"); break;
    case "trap": if (TRAP_SFX[e.id]) sfx(TRAP_SFX[e.id]); break;
    case "shoot": sfx("arrow"); break;
    case "shotHit": if (Math.random() < 0.6) sfx("hit"); break;
    case "death": {
      sfx("squelch");
      bloodFly(e.x, e.y - 20, e.big ? 4 : 1);
      break;
    }
    case "heartHit": sfx("heartHit"); { const b = $("livesBox"); b.classList.remove("hurt"); void b.offsetWidth; b.classList.add("hurt"); } if (!seen.has("leak")) { seen.add("leak"); hint("적이 심장에 닿으면 ♥가 깎여요. 0이 되면 게임 오버"); } break;
    case "spawn": break;
    case "wave": {
      sfx("horn");
      banner(`WAVE ${e.n}`, `${e.band} · 적 ${e.party.length}`);
      if (e.n === 1 && !seen.has("grabHint")) { seen.add("grabHint"); setTimeout(() => { if (!seenGrab) hint("TIP · 적을 꾹 눌러 끌었다 놓으면 던져져요. 가시판 위로 던지면 꽂기 콤보!"); }, 3500); }
      break;
    }
    case "early": sfx("coin"); toast(`조기 소집 보너스 <b>+${e.amount}</b>`); break;
    case "interest": toast(`이자 <b>+${e.amount}</b>`); break;
    case "place": sfx("whoosh"); break;
    case "upgrade": sfx("power"); if (e.fed) { const [x, y] = T.wpXY(e.w); R.onText(x, y - 60, "자랐다!", "synergy"); } break;
    case "summon": sfx("summon"); break;
    case "slam": sfx(e.v > 400 ? "thudBig" : "thud"); break;
    case "bowl": sfx("thud"); break;
    case "rumble": sfx("crumble"); break;
    case "rockHit": sfx("thud"); break;
    case "rockBreak": if (e.kind === "roll") sfx("crumble"); break;
    case "tooHeavy": sfx("deny"); break;
    case "pyre": sfx("fire"); break;
    case "lash": sfx("claw"); sfx("thud"); break;
    case "airGrab": sfx("grab"); sfx("whoosh"); R.onText(e.x, e.y - 46, `공중 ×${e.n}!`, "combo"); break;
    case "strike": sfx("thudBig"); R.onText(e.x, e.y - 50, "몰살!", "combo mega"); break;
    case "mission": sfx("fanfare"); banner("갈증 해소", e.text + " · 변이 하나 더"); break;
    case "heal": break;
    case "streak": {
      streakText(e.n >= 100 ? `${e.n}명 · 학살` : e.n >= 50 ? `${e.n}명 · 포식 광란` : `${e.n}명 연속!`, Math.min(8, 3 + Math.floor(Math.log2(e.n / 5))));
      sfx("combo", Math.min(10, e.n));
      break;
    }
    case "levelup": sfx("power"); setTimeout(showLevelUp, 120); break;
    case "rush": banner("돌격대가 쏟아진다", `${e.n}명이 한꺼번에 내려와요`); sfx("horn"); break;
    case "bossSpawn": banner(e.final ? "새벽 · 봉인 기사 단장" : "토벌대장이 내려온다", e.final ? "쓰러뜨리면 복수 완료 · 심장에 닿으면 재봉인" : "덩치가 커서 삼킬 수 없어요 · 장기에 던지면 물어뜯어요"); sfx("horn"); sfx("wave"); break;
    case "healHeart": sfx("chime"); break;
    case "combo": sfx("thudBig"); sfx("coin"); R.onText(e.x, e.y - 24, `+${e.bonus}`, "blood"); if (!seen.has("comboTip")) { seen.add("comboTip"); toast("<b>함정 콤보!</b> 던진 적을 함정에 꽂으면 추가 피해 + 보너스 피"); } break;
    case "awaken": sfx("roar"); sfx("boomBig"); banner("광란", "8초 동안 모든 장기가 두 배로 날뛴다"); break;
    case "devour": sfx("squelch"); sfx("thudBig"); R.onText(e.x, e.y - 40, e.chain > 1 ? `포식 ×${e.chain}!` : "삼켰다!", e.chain > 2 ? "combo mega" : "combo"); if (e.air) R.onText(e.x, e.y - 62, `공중 포식 +${e.air * 2}`, "synergy"); if (!seen.has("devourTip")) { seen.add("devourTip"); toast("<b>삼켰다!</b> 던져서 먹인 장기는 자라요 · 장기 밑의 초록 막대가 차면 다음 단계"); } break;
    case "night": banner(`DAY ${e.n}`, "적이 더 많고 더 강해져요"); sfx("wave"); break;
    case "waveClear": save(meta, run); break;
    case "end": setTimeout(showEnd, 1400); break;
  }
}

// blood drops arc from a kill up into the blood counter, which bumps as they land
let dropsLive = 0;
function bloodFly(wx, wy, n) {
  if (dropsLive > 40) return;
  const [sx, sy] = toScreen(wx, wy), st = $("stage").getBoundingClientRect(), box = $("xpFill").getBoundingClientRect();
  const tx = box.right - st.left, ty = box.top + box.height / 2 - st.top;
  for (let i = 0; i < n; i++) {
    const d = h("i", "bd");
    d.style.left = sx + "px"; d.style.top = sy + "px";
    $("stage").appendChild(d);
    dropsLive++;
    const ox = (Math.random() - 0.5) * 60, oy = -30 - Math.random() * 40;
    const an = d.animate([
      { transform: "translate(-50%,-50%) scale(1)" },
      { transform: `translate(calc(-50% + ${ox}px), calc(-50% + ${oy}px)) scale(1.2)`, offset: 0.3 },
      { transform: `translate(calc(-50% + ${tx - sx}px), calc(-50% + ${ty - sy}px)) scale(.6)` },
    ], { duration: 520 + i * 70, easing: "cubic-bezier(.4,0,.7,1)" });
    an.onfinish = () => { d.remove(); dropsLive--; if (Math.random() < 0.3) A.sfx("drop"); };
  }
}
R.onLand = () => A.sfx("build");

// ---------------------------------------------------------------- picks, menu, end
function relicCard(r) {
  const e = h("div", "card big relicCard");
  e.appendChild(h("div", "stripe"));
  e.appendChild(cloneCanvas(cardIcon(r.icon)));
  e.appendChild(h("div", "nm", esc(r.name)));
  e.appendChild(h("div", "ds", esc(r.desc)));
  return e;
}
const RELIC_ORGAN = { spikeDmg: "spike", bleed: "spike", arrowRate: "arrow", pierce: "arrow", flameRange: "flame", pyre: "flame", chain: "tesla", slimeHp: "nest", sticky: "nest", cheap: "nest" };
function offerCard(o) {
  const e = h("div", "card big relicCard lvCard k-" + o.kind);
  let name, desc, tag, icon;
  if (o.kind === "build") { const D = TD.towers[o.id]; tag = "새 장기"; name = D.name; desc = D.desc; icon = organIcon(o.id, 1); }
  else if (o.kind === "up") { const D = TD.towers[o.id], a = T.lvStats(o.id, o.lv), b = T.lvStats(o.id, o.lv + 1); tag = `성장 ${o.lv}→${o.lv + 1}단계`; name = D.name; desc = "모든 " + D.name + "이 자라요" + (b.dmg ? ` · 피해 ${a.dmg}→${b.dmg}` : "") + (b.count && b.count !== a.count ? ` · 새끼 ${a.count}→${b.count}` : "") + (b.chain && b.chain !== a.chain ? ` · 전류 ${a.chain}→${b.chain}` : ""); icon = organIcon(o.id, o.lv + 1); }
  else if (o.kind === "heal") { tag = "재생"; name = "새 살"; desc = "심장 ♥ +10"; icon = cloneCanvas(cardIcon("mend")); }
  else { const r = TD.relics.find((q) => q.id === o.id); tag = "변이"; name = r.name; desc = r.desc; const org = RELIC_ORGAN[o.id]; icon = org ? organIcon(org, 3) : cloneCanvas(cardIcon(r.icon)); }
  e.appendChild(h("div", "tag", tag));
  e.appendChild(icon);
  e.appendChild(h("div", "nm", esc(name)));
  e.appendChild(h("div", "ds", esc(desc)));
  return e;
}
function showLevelUp() {
  if (run.phase !== "levelup" || !run.offer) return;
  openModal((m) => {
    m.classList.add("lvl");
    const pn = m.appendChild(h("div", "panel lvPanel"));
    pn.appendChild(h("h2", "lvTitle", `심장이 변이한다`));
    pn.appendChild(h("div", "lvSub", `${run.lvl}번째 변이 · 하나를 골라요`));
    const row = pn.appendChild(h("div", "choices"));
    run.offer.forEach((o, i) => {
      const c = row.appendChild(offerCard(o));
      c.style.animationDelay = i * 0.07 + "s";
      c.onclick = () => {
        A.sfx("pick"); closeModal(); m.classList.remove("lvl");
        const build = o.kind === "build";
        T.choose(run, i);
        if (build) { R.placing = o.id; hint(`${TD.towers[o.id].name}이 자랄 살점을 고르세요 · 빛나는 혹을 탭`); }
      };
    });
  });
}
function showMenu() {
  menuPause = true;
  openModal((m) => {
    const pn = m.appendChild(h("div", "panel"));
    pn.appendChild(h("h2", "", "일시정지"));
    const row = pn.appendChild(h("div", "col"));
    row.appendChild(h("button", "btn", "계속")).onclick = () => { menuPause = false; closeModal(); };
    row.appendChild(h("button", "btn ghost", "플레이 방법")).onclick = () => showHelp(() => showMenu());
    row.appendChild(h("button", "btn ghost", "오프닝 보기")).onclick = () => { menuPause = false; startPrologue(() => startRun()); };
    const re = row.appendChild(h("button", "btn red", "재시작"));
    re.onclick = () => { if (re.dataset.a) { menuPause = false; closeModal(); startRun(); } else { re.dataset.a = 1; re.textContent = "한 번 더 누르면 재시작"; } };
  });
}
function showHelp(back) {
  openModal((m) => {
    const pn = m.appendChild(h("div", "panel"));
    pn.appendChild(h("h2", "", "플레이 방법"));
    pn.appendChild(h("div", "", `<div style="text-align:left;line-height:1.8;font-size:15px">
      <b>목표</b> · 새벽까지 버티고, 새벽에 내려오는 봉인 기사 단장을 쓰러뜨리세요.<br>
      <b>장기</b> · 던전의 함정은 장기예요. 이빨, 눈알, 위산 주머니, 신경 다발, 알집.<br>
      <b>변이</b> · 적을 쓰러뜨리면 피가 심장으로 흘러들고, 핏줄 막대가 차면 심장이 변이해요. 새 장기 · 성장 · 변이 중 하나를 골라요.<br>
      <b>손아귀</b> · 적을 꾹 눌러 끌고 놓아서 던져요. <b>장기에 던지면 통째로 삼키고, 먹은 장기는 자라요.</b><br>
      <b>천장 경련 · 핏덩이 토하기</b> · 버튼을 누르고 길을 탭.<br>
      <b>광란</b> · 처치하고 삼킬수록 차올라요. 발동하면 8초 동안 모든 장기가 두 배로 날뛰어요.<br>
      <span class="legend">단축키 · 1 천장 경련 · 2 핏덩이 · E 광란 · Space 배속 · Esc 취소</span></div>`));
    pn.appendChild(h("div", "row")).appendChild(h("button", "btn", "확인")).onclick = () => { closeModal(); back?.(); };
  });
}
function showEnd() {
  const r = run.result;
  if (!r) return;
  meta.best = Math.max(meta.best ?? 0, Math.floor(r.time));
  meta.runs = (meta.runs ?? 0) + 1;
  if (r.win) meta.wins = (meta.wins ?? 0) + 1;
  save(meta, null);
  A.sfx(r.win ? "fanfare" : "stamp");
  openModal((m) => {
    const pn = m.appendChild(h("div", "panel"));
    pn.appendChild(h("div", "stamp" + (r.win ? " win" : ""), r.win ? "복수" : "재봉인"));
    pn.appendChild(h("div", "sub", r.win ? "새벽, 봉인 기사 단장이 던전의 뱃속으로 사라졌다" : "사슬이 다시 심장을 감았다 · 다른 장기로 다시 도전"));
    const st = pn.appendChild(h("div", "stats"));
    st.innerHTML = `<span>버틴 시간</span><b>${mmss(r.time)}</b><span>처치</span><b>${r.kills}명</b><span>레벨</span><b>${r.lvl}</b><span>최고 기록</span><b>${mmss(meta.best)}</b>`;
    pn.appendChild(h("div", "row")).appendChild(h("button", "btn", "다시 하기")).onclick = () => { closeModal(); startRun(); };
  });
}
function showTitle() {
  mode = "meta";
  document.body.classList.add("meta");
  backdrop = T.newRun(7);
  R.roomsDirty = true;
  R.nightTarget = 0.6;
  openModal((m) => {
    const pn = m.appendChild(h("div", "panel titlePanel"));
    pn.appendChild(h("h1", "logoText", "던전이 살아있다"));
    pn.appendChild(h("div", "sub", "삼키고, 자라고, 복수한다"));
    if (meta.best) pn.appendChild(h("div", "sub", `최고 기록 ${mmss(meta.best)} · 승리 ${meta.wins ?? 0}회`));
    const row = pn.appendChild(h("div", "col"));
    row.appendChild(h("button", "btn big", "게임 시작")).onclick = () => { closeModal(); startRun(); };
    row.appendChild(h("button", "btn ghost", "오프닝 보기")).onclick = () => startPrologue(() => startRun());
    row.appendChild(h("button", "btn ghost", "플레이 방법")).onclick = () => showHelp(() => showTitle());
  });
}

// ---------------------------------------------------------------- runs
function startRun() {
  document.body.classList.remove("meta");
  run = T.newRun();
  begin();
  hint("적을 꾹 눌러 끌어서 장기에 던지세요 · 통째로 삼켜요 · 날아가는 적도 다시 잡을 수 있어요");
  setTimeout(() => { if (hintText.startsWith("적을 꾹")) hint(""); }, 7000);
}
function begin() {
  closeModal(); closeRing();
  aiming = null; R.aim = null;
  R.mons.clear(); R.corpses = []; R.roomsDirty = true;
  R.nightTarget = 0.45;
  lastPhase = null;
  mode = "run";
  A.setMusic("night", 70);
  fit();
}
function resumeRun(saved) {
  run = saved;
  run.events = [];
  begin();
  if (run.phase === "levelup") setTimeout(showLevelUp, 300);
}

// ---------------------------------------------------------------- the loop
let last = 0;
function frame(ts) {
  const dt = Math.min(0.05, (ts - last) / 1000 || 0);
  last = ts;
  if (mode === "run" && run) {
    const paused = menuPause || modalOpen;
    const feel = paused ? 1 : R.timeScale(dt);
    const k = paused ? 0 : speed * feel * (heldAdv() ? 0.45 : 1);
    let simDt = dt * k;
    while (simDt > 1e-6) { const s = Math.min(simDt, 1 / 30); T.step(run, s); simDt -= s; }
    for (const e of run.events) { R.onEvent(e, run); handle(e); }
    run.events.length = 0;
    if (run.phase !== lastPhase) { lastPhase = run.phase; if (run.phase === "wave" && (hintText.startsWith("빈 받침대") || hintText.startsWith("준비됐으면"))) hint(""); }
    A.setMusic("night", 60 + (1 - run.heart.hp / run.heart.max) * 90);
    R.follow = R.portrait && selSpot == null && !aiming;
    if (R.portrait && selSpot != null) { const [sx, sy] = T.wpXY(T.SPOTS[selSpot].w); R.camOverride = { x: sx, y: sy - 30, z: R.vw / 230, speed: 6, td: true }; } else if (R.camOverride?.td) R.camOverride = null;
    R.update(dt * (paused ? 0 : speed * feel || 0));
    R.draw(run);
    R.present(run, dt);
    syncHud();
  } else if (mode === "prologue" && prologue) {
    prologue.tick(dt);
  } else if (mode === "meta" && backdrop) {
    R.update(dt); R.draw(backdrop); R.present(backdrop, dt);
  }
  requestAnimationFrame(frame);
}

// ---------------------------------------------------------------- the prologue
function startPrologue(after) {
  closeModal(); closeRing();
  mode = "prologue";
  document.body.classList.remove("meta");
  document.body.classList.add("cine");
  prologue = playPrologue({ R, S, A, meta, subtitle, banner, toast, openModal, closeModal, h, esc, cardEl, chibi, cloneCanvas, fit,
    done() {
      document.body.classList.remove("cine");
      meta.seenPrologue = true;
      meta.prologueV = 2;
      save(meta, null);
      prologue = null;
      R.camOverride = null; R.heartDead = false; R.chains = []; R.sealCircle = null; R.chainDrain = false; R.mode = "normal";
      after();
      R.gray = 1;
      const t0 = performance.now();
      const fade = () => { R.gray = Math.max(0, 1 - (performance.now() - t0) / 3500); if (R.gray > 0) requestAnimationFrame(fade); };
      requestAnimationFrame(fade);
      subtitle("봉인이 약해졌다. 빼앗긴 것을 되찾을 시간이다.");
      setTimeout(() => subtitle(""), 4200);
    },
  });
}

// ---------------------------------------------------------------- boot
function boot() {
  document.querySelectorAll('link[media="print"]').forEach((l) => (l.media = "all"));
  if (/skipprologue/.test(location.search)) { meta.seenPrologue = true; meta.prologueV = 2; }
  fit();
  requestAnimationFrame(frame);
  if (!meta.seenPrologue || (meta.prologueV ?? 1) < 2) startPrologue(() => startRun());
  else if (run && run.td && run.phase !== "end") { resumeRun(run); toast("이어하기"); }
  else if (/autostart/.test(location.search)) startRun();
  else showTitle();
}
boot();
