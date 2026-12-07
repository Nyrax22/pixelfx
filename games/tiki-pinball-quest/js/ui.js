// DOM screens: title, map, rewards, shop, shrine, HUD and banners.
"use strict";

const $ = (s) => document.querySelector(s);
const UI = { screen: null, hudCache: {}, shop: null, reward: null, stagesSinceAd: 0 };

function show(id) {
  for (const el of document.querySelectorAll(".screen")) el.classList.add("hidden");
  UI.screen = id;
  if (id) $("#" + id).classList.remove("hidden");
  $("#hud").classList.toggle("hidden", !(id === null && G.mode === "play") && id !== "pause");
  document.body.classList.toggle("playing", id === null);
}
function click(sel, fn) { const el = typeof sel === "string" ? $(sel) : sel; if (el) el.addEventListener("click", (e) => { Sfx.init(); Sfx.play("ui"); fn(e); }); }

function relicChip(id, big) {
  const r = RELIC_BY_ID[id]; if (!r) return "";
  return `<span class="chip ${big ? "big" : ""}" title="${r.name}: ${r.desc}"><img src="${iconURL(r.sym, r.col, 64)}" alt=""><span class="tip"><b>${r.name}</b>${r.desc}</span></span>`;
}

// ---------- title ----------
function showTitle() {
  if (G.mode !== "attract") startAttract();
  const s = Save.data;
  $("#t-jade").textContent = fmt(s.jade);
  $("#t-best").textContent = s.best ? fmt(s.best) : "none yet";
  $("#t-deep").textContent = s.deepest ? deepName(s.deepest) : "none yet";
  const d = s.daily[todayKey()];
  $("#b-daily").innerHTML = `Daily Temple${d ? `<small>best ${short(d)}</small>` : "<small>new today</small>"}`;
  show("title");
  CG.gameplayStop();
  Sfx.startMusic(0);
}
function deepName(n) { const act = Math.floor((n - 1) / 3) + 1, st = ((n - 1) % 3) + 1; return n > 9 ? "Endless " + (n - 9) : "Act " + act + ", temple " + st; }

// ---------- pre-run: choose a ball ----------
function showPrerun(daily) {
  UI.daily = daily;
  const s = Save.data;
  $("#pr-title").textContent = daily ? "Daily Temple" : "Choose your ball";
  $("#pr-sub").textContent = daily ? "Same temples and relic offers for everyone today. One run counts toward your daily best." : "Unlock more balls with jade at the Shrine.";
  const box = $("#pr-balls"); box.innerHTML = "";
  for (const b of BALLS) {
    const owned = s.balls.includes(b.id);
    const el = document.createElement("button");
    el.className = "ballcard" + (s.ball === b.id ? " sel" : "") + (owned ? "" : " locked");
    el.innerHTML = `<img src="${ballURL(b.id)}" alt=""><b>${b.name}</b><span>${b.desc}</span>${owned ? "" : `<em>${b.cost} jade at the Shrine</em>`}`;
    if (owned) click(el, () => { s.ball = b.id; Save.write(); showPrerun(daily); });
    box.appendChild(el);
  }
  show("prerun");
}

function beginRun() {
  const daily = UI.daily;
  const seed = daily ? hashStr("tiki" + todayKey()) : undefined;
  G.run = newRun({ seed, daily, ball: Save.data.ball });
  G.stats = { bumpers: 0, multiballs: 0, maxMult: 1 };
  Save.data.runs++; Save.write();
  showMap();
}

// ---------- map ----------
function showMap() {
  const run = G.run;
  G.mode = "menu";
  const act = run.act % 3, endless = run.act >= 3;
  $("#m-act").textContent = endless ? "Endless Temples, loop " + (Math.floor(run.act / 3)) : "Act " + (act + 1) + ": " + ACTS[act].name;
  $("#m-coins").textContent = run.coins;
  // trail
  const trail = $("#m-trail"); trail.innerHTML = "";
  for (let i = 0; i < 3; i++) {
    const el = document.createElement("div");
    el.className = "node" + (i < run.step ? " done" : i === run.step ? " now" : "") + (i === 2 ? " boss" : "");
    el.innerHTML = `<i></i><span>${i === 2 ? BOSSES[ACTS[act].boss].name : "Temple " + (i + 1)}</span>`;
    trail.appendChild(el);
  }
  const box = $("#m-choices"); box.innerHTML = "";
  for (const ch of run.choices) {
    const el = document.createElement("button");
    el.className = "choice" + (ch.boss ? " boss" : "");
    const pv = `<img class="pv" src="${layoutPreviewURL(ACTS[act].theme, ch.layout)}" alt="">`;
    if (ch.boss) {
      const B = BOSSES[ACTS[act].boss], hp = Math.round(B.hp * (1 + Math.floor(run.act / 3) * 0.7));
      el.innerHTML = `${pv}<div class="cbody"><small>Idol chamber</small><b>${B.name}</b><span>${B.title}. Smash it with the ball. Clear drop target banks for Idol Strikes.</span><em>${hp} HP</em></div>`;
    } else {
      const mod = MOD_BY_ID[ch.mod], target = stageTarget(run, ch.mod);
      el.innerHTML = `${pv}<div class="cbody"><small>${LAYOUT_NAMES[ch.layout]}</small><b>${mod.name}</b><span>${mod.desc}</span><em>Score ${fmt(target)}</em></div>`;
    }
    click(el, () => enterStage(ch));
    box.appendChild(el);
  }
  $("#m-relics").innerHTML = run.relics.length ? run.relics.map((id) => relicChip(id, true)).join("") : `<span class="muted">No relics yet. Clear temples to earn them.</span>`;
  $("#m-ball").innerHTML = `<img src="${ballURL(run.ball, 48)}" alt=""> ${BALL_BY_ID[run.ball].name}`;
  show("map");
  CG.gameplayStop();
}

function enterStage(ch) {
  const go = () => {
    startStage(ch);
    show(null);
    Sfx.startMusic(G.run.act % 3);
    CG.gameplayStart();
    updateHud(true);
    if (!Save.data.tutorial) {
      Save.data.tutorial = true; Save.write();
      const touch = document.body.classList.contains("touch");
      setTimeout(() => banner(touch ? "Hold anywhere to launch" : "Hold Space to launch", "small"), 1600);
      setTimeout(() => banner(touch ? "Tap left or right half to flip" : "Left / Right arrows flip", "small"), 3400);
    }
  };
  UI.stagesSinceAd++;
  if (UI.stagesSinceAd >= 2 && CG.ready) { UI.stagesSinceAd = 0; CG.gameplayStop(); CG.ad("midgame", go, go); }
  else go();
}

// ---------- stage results ----------
function onStageClear(res) {
  CG.gameplayStop();
  if (res.boss) CG.happytime();
  const run = G.run;
  Save.data.deepest = Math.max(Save.data.deepest, run.depth);
  Save.data.best = Math.max(Save.data.best, run.totalScore);
  if (res.boss) Save.data.bossKills++;
  Save.write();
  // finished act 3 boss: victory
  if (res.boss && run.act === 3 && !run.endless) { showVictory(); return; }
  showReward(res);
}

function showReward(res) {
  const run = G.run;
  const n = 3 + (run.perks.choice ? 1 : 0);
  const offers = rollRelics(run.rng, run.relics, n, run.rareNext);
  UI.reward = offers;
  $("#r-title").textContent = res && res.boss ? "Idol defeated!" : "Temple cleared!";
  const lines = [];
  if (res) {
    lines.push(`Score <b>${fmt(res.score)}</b>`);
    lines.push(`+${res.coins} coins` + (res.spare ? ` (${res.spare} spare ball${res.spare > 1 ? "s" : ""})` : ""));
    if (res.interest) lines.push(`+${res.interest} interest`);
  }
  $("#r-sub").innerHTML = lines.join(" · ");
  const box = $("#r-cards"); box.innerHTML = "";
  for (const r of offers) {
    const el = document.createElement("button");
    el.className = "relic " + r.r;
    el.innerHTML = `<img src="${iconURL(r.sym, r.col, 96)}" alt=""><small>${RARITY[r.r].name}</small><b>${r.name}</b><span>${r.desc}</span>`;
    click(el, () => { run.relics.push(r.id); Sfx.play("pickup"); showShop(); });
    box.appendChild(el);
  }
  show("reward");
}

function priceOf(r, run) { return Math.max(1, Math.round(RARITY[r.r].price * (1 - runMods(run).discount) * (run.marketNext ? 0.8 : 1))); }
function showShop(keep) {
  const run = G.run;
  if (!keep) UI.shop = { items: rollRelics(run.rng, run.relics, run.marketNext ? 4 : 3), reroll: 2, ball: false, sold: [] };
  const sh = UI.shop;
  $("#s-coins").textContent = run.coins;
  const box = $("#s-items"); box.innerHTML = "";
  sh.items.forEach((r, i) => {
    const sold = sh.sold.includes(i), price = priceOf(r, run);
    const el = document.createElement("button");
    el.className = "relic small " + r.r + (sold ? " sold" : "");
    el.disabled = sold || run.coins < price;
    el.innerHTML = `<img src="${iconURL(r.sym, r.col, 72)}" alt=""><b>${r.name}</b><span>${r.desc}</span><em>${sold ? "Sold" : price + " coins"}</em>`;
    click(el, () => { if (run.coins < price) return; run.coins -= price; run.relics.push(r.id); sh.sold.push(i); Sfx.play("buy"); showShop(true); });
    box.appendChild(el);
  });
  const ballPrice = 10;
  const eb = document.createElement("button");
  eb.className = "relic small util" + (sh.ball ? " sold" : "");
  eb.disabled = sh.ball || run.coins < ballPrice;
  eb.innerHTML = `<img src="${iconURL("ball", "#e8e2d0", 72)}" alt=""><b>Extra Ball</b><span>+1 ball in the next temple.</span><em>${sh.ball ? "Bought" : ballPrice + " coins"}</em>`;
  click(eb, () => { if (run.coins < ballPrice) return; run.coins -= ballPrice; run.extraNext++; sh.ball = true; Sfx.play("buy"); showShop(true); });
  box.appendChild(eb);
  const rb = document.createElement("button");
  rb.className = "relic small util";
  rb.disabled = run.coins < sh.reroll;
  rb.innerHTML = `<img src="${iconURL("reroll", "#9ad8ff", 72)}" alt=""><b>Reroll</b><span>New relics on the shelf.</span><em>${sh.reroll} coins</em>`;
  click(rb, () => { if (run.coins < sh.reroll) return; run.coins -= sh.reroll; const r = sh.reroll + 1; UI.shop = { items: rollRelics(run.rng, run.relics, run.marketNext ? 4 : 3), reroll: r, ball: sh.ball, sold: [] }; showShop(true); });
  box.appendChild(rb);
  $("#s-relics").innerHTML = run.relics.map((id) => relicChip(id)).join("");
  show("shop");
}

function onStageFail(res) {
  CG.gameplayStop();
  const run = G.run;
  $("#o-sub").textContent = res.boss ? `${G.boss.def.name} still stands with ${G.boss.hp} HP.` : `You scored ${fmt(res.score)} of ${fmt(res.target)}.`;
  const cont = $("#b-continue");
  cont.classList.toggle("hidden", run.continued);
  cont.innerHTML = CG.ready ? "Watch an ad for +2 balls" : "Second chance: +2 balls";
  show("over");
}

function endRun(victory) {
  const run = G.run, s = Save.data;
  let jade = run.cleared * 3 + run.bosses * 10 + Math.floor(run.totalScore / 25000) + (victory ? 25 : 0);
  if (run.daily) jade = Math.round(jade * 1.5);
  jade = Math.max(1, jade);
  s.jade += jade; s.totalJade += jade;
  s.best = Math.max(s.best, run.totalScore);
  if (victory) s.wins++;
  if (run.daily) { const k = todayKey(); s.daily[k] = Math.max(s.daily[k] || 0, run.totalScore); }
  if (run.act >= 3) s.endlessBest = Math.max(s.endlessBest, run.depth);
  Save.write();
  $("#su-title").textContent = victory ? "Legend of the Idols!" : "Run over";
  const st = G.stats || {};
  $("#su-stats").innerHTML = [
    ["Total score", fmt(run.totalScore)], ["Temples cleared", run.cleared], ["Idols defeated", run.bosses],
    ["Bumper hits", fmt(st.bumpers || 0)], ["Multiballs", st.multiballs || 0], ["Best multiplier", "x" + (st.maxMult || 1)],
  ].map(([a, b]) => `<div><span>${a}</span><b>${b}</b></div>`).join("");
  $("#su-jade").textContent = "+" + jade;
  $("#su-relics").innerHTML = run.relics.map((id) => relicChip(id)).join("");
  G.run = null;
  show("summary");
  CG.gameplayStop();
}

function showVictory() { show("victory"); Sfx.play("jackpot"); }

// ---------- shrine ----------
function showShrine() {
  const s = Save.data;
  $("#sh-jade").textContent = fmt(s.jade);
  const balls = $("#sh-balls"); balls.innerHTML = "";
  for (const b of BALLS) {
    const owned = s.balls.includes(b.id);
    const el = document.createElement("button");
    el.className = "ballcard" + (owned ? " owned" : "") + (s.ball === b.id ? " sel" : "");
    el.disabled = !owned && s.jade < b.cost;
    el.innerHTML = `<img src="${ballURL(b.id)}" alt=""><b>${b.name}</b><span>${b.desc}</span><em>${owned ? (s.ball === b.id ? "Equipped" : "Equip") : b.cost + " jade"}</em>`;
    click(el, () => {
      if (!owned) { if (s.jade < b.cost) return; s.jade -= b.cost; s.balls.push(b.id); Sfx.play("buy"); }
      s.ball = b.id; Save.write(); showShrine();
    });
    balls.appendChild(el);
  }
  const perks = $("#sh-perks"); perks.innerHTML = "";
  for (const p of PERKS) {
    const lvl = s.perks[p.id] || 0, maxed = lvl >= p.max, cost = p.cost(lvl);
    const el = document.createElement("button");
    el.className = "perk" + (maxed ? " maxed" : "");
    el.disabled = maxed || s.jade < cost;
    el.innerHTML = `<b>${p.name}</b><span>${p.desc(maxed ? lvl - 1 : lvl)}</span><i>${"●".repeat(lvl)}${"○".repeat(p.max - lvl)}</i><em>${maxed ? "Maxed" : cost + " jade"}</em>`;
    click(el, () => { if (maxed || s.jade < cost) return; s.jade -= cost; s.perks[p.id] = lvl + 1; Save.write(); Sfx.play("buy"); showShrine(); });
    perks.appendChild(el);
  }
  show("shrine");
}

// ---------- HUD ----------
function setText(id, v) { if (UI.hudCache[id] !== v) { UI.hudCache[id] = v; const el = document.getElementById(id); if (el) el.textContent = v; } }
function updateHud(force) {
  if (force) UI.hudCache = {};
  if (!G.run || !G.T) return;
  const run = G.run;
  setText("h-score", fmt(G.score));
  if (G.boss) {
    setText("h-target", G.boss.def.name + "  " + G.boss.hp + " HP");
    const f = 1 - G.boss.hp / G.boss.max;
    if (UI.hudCache.bar !== f) { UI.hudCache.bar = f; $("#h-bar i").style.width = (f * 100).toFixed(1) + "%"; }
  } else {
    setText("h-target", "Target " + fmt(G.target));
    const f = clamp(G.score / G.target, 0, 1);
    if (UI.hudCache.bar !== f) { UI.hudCache.bar = f; $("#h-bar i").style.width = (f * 100).toFixed(1) + "%"; }
  }
  setText("h-mult", "x" + G.mult);
  setText("h-coins", String(run.coins));
  const balls = Math.max(0, G.ballsLeft);
  if (UI.hudCache.balls !== balls) {
    UI.hudCache.balls = balls;
    $("#h-balls").innerHTML = Array.from({ length: Math.min(balls, 8) }, () => `<img src="${ballURL(run.ball, 36)}" alt="">`).join("") + (balls > 8 ? `<span>+${balls - 8}</span>` : "");
  }
  const act = run.act % 3;
  setText("h-stage", G.boss ? "Idol chamber" : (run.act >= 3 ? "Endless" : "Act " + (act + 1)) + " · Temple " + (run.step + 1));
  setText("h-mod", G.boss ? G.boss.def.title : MOD_BY_ID[G.stage.mod].name);
  const rk = run.relics.join(",");
  if (UI.hudCache.relics !== rk) { UI.hudCache.relics = rk; $("#h-relics").innerHTML = run.relics.map((id) => relicChip(id)).join(""); }
  const pb = plungerBall() && !G.pendingLaunch.length;
  if (UI.hudCache.launch !== pb) { UI.hudCache.launch = pb; $("#launchHint").classList.toggle("hidden", !pb); }
}

// ---------- banner ----------
function banner(text, kind) {
  const el = document.createElement("div");
  el.className = "banner " + (kind || "");
  el.textContent = text;
  $("#banners").appendChild(el);
  setTimeout(() => el.remove(), kind === "small" ? 1500 : 2000);
  while ($("#banners").children.length > 3) $("#banners").firstChild.remove();
}

function pauseGame() {
  if (G.mode !== "play") return;
  G.mode = "paused"; show("pause"); CG.gameplayStop();
  $("#b-snd").textContent = "Sound: " + (Save.data.sound ? "on" : "off");
  $("#b-mus").textContent = "Music: " + (Save.data.music ? "on" : "off");
}
function resumeGame() { if (G.mode !== "paused") return; G.mode = "play"; show(null); CG.gameplayStart(); G.input.L = G.input.R = false; }

function initUI() {
  G.hooks.stageClear = onStageClear;
  G.hooks.stageFail = onStageFail;
  G.hooks.banner = banner;
  click("#b-play", () => showPrerun(false));
  click("#b-daily", () => showPrerun(true));
  click("#b-shrine", showShrine);
  click("#b-how", () => { UI.howBack = UI.screen; show("how"); });
  click("#how-close", () => { if (UI.howBack === "pause") show("pause"); else showTitle(); });
  click("#pr-back", showTitle);
  click("#pr-go", beginRun);
  click("#sh-back", showTitle);
  click("#r-skip", () => { G.run.coins += 5; showShop(); });
  click("#s-leave", () => { G.run.marketNext = false; showMap(); });
  click("#b-continue", () => { CG.ad("rewarded", () => { continueStage(2); show(null); CG.gameplayStart(); updateHud(true); }, () => banner("Ad not available", "small")); });
  click("#b-giveup", () => endRun(false));
  click("#su-done", showTitle);
  click("#v-endless", () => { G.run.endless = true; showReward({ boss: true, score: G.score, coins: 0, spare: 0 }); });
  click("#v-finish", () => endRun(true));
  click("#b-pause", pauseGame);
  click("#b-resume", resumeGame);
  click("#b-quit", () => { G.mode = "menu"; endRun(false); });
  click("#b-how2", () => { UI.howBack = "pause"; show("how"); });
  click("#b-snd", () => { Save.data.sound = !Save.data.sound; Sfx.setSound(Save.data.sound); Save.write(); $("#b-snd").textContent = "Sound: " + (Save.data.sound ? "on" : "off"); });
  click("#b-mus", () => { Save.data.music = !Save.data.music; Sfx.setMusic(Save.data.music); Save.write(); $("#b-mus").textContent = "Music: " + (Save.data.music ? "on" : "off"); });
  click("#b-sound-title", () => { const on = !(Save.data.sound && Save.data.music); Save.data.sound = Save.data.music = on; Sfx.setSound(on); Sfx.setMusic(on); Save.write(); $("#b-sound-title").classList.toggle("off", !on); });
  $("#b-sound-title").classList.toggle("off", !(Save.data.sound && Save.data.music));
}
