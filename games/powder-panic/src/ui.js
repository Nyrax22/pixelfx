// DOM interface: menus, shop, missions, HUD and all the popups.
import { save, persist } from "./save.js";
import { RIDERS, BOARDS, UPGRADES, UPGRADE_COST, MAX_UP, POWER_COLORS } from "./data.js";
import { missions } from "./missions.js";
import { audio } from "./audio.js";
import { sdk } from "./sdk.js";

const $ = (id) => document.getElementById(id);
const fmt = (n) => Math.floor(n).toLocaleString("en-US");
// with no ad service (the claude.ai build), revive and double coins are simply granted
const fakeAds = __ARTIFACT__ || /[?&]fakeads/.test(location.search);

const lerp = (a, b, t) => a + (b - a) * t;
function popKey(el, k) {
  let s, r, o, y = 0;
  if (k < 0.14) { const t = k / 0.14; s = lerp(0.3, 1.18, t); r = lerp(-6, 2, t); o = t; }
  else if (k < 0.24) { const t = (k - 0.14) / 0.1; s = lerp(1.18, 1, t); r = lerp(2, -1, t); o = 1; }
  else if (k < 0.78) { s = 1; r = 0; o = 1; }
  else { const t = (k - 0.78) / 0.22; s = lerp(1, 0.95, t); r = 0; o = 1 - t; y = -5 * t; }
  el.style.transform = `translateY(calc(var(--s)*${y})) scale(${s}) rotate(${r}deg)`;
  el.style.opacity = o;
}
function riseKey(el, k) {
  const s = k < 0.2 ? lerp(0.6, 1.1, k / 0.2) : 1;
  const y = k < 0.2 ? lerp(10, 0, k / 0.2) : 0;
  el.style.transform = `translateY(calc(${y}px + var(--s)*${-9 * Math.max(0, (k - 0.2) / 0.8)})) scale(${s})`;
  el.style.opacity = k < 0.2 ? k / 0.2 : 1 - (k - 0.2) / 0.8;
}
function bannerKey(el, k) {
  const o = k < 0.12 ? k / 0.12 : k < 0.8 ? 1 : 1 - (k - 0.8) / 0.2;
  el.style.opacity = o;
  el.style.transform = `translateY(${k < 0.12 ? -20 * (1 - k / 0.12) : 0}px)`;
}

export class UI {
  constructor() {
    this.game = null;
    this.screens = ["menu", "shop", "missions", "settings", "pause", "over"];
    this.tab = "riders";
    this.preview = null;
    this.hudCache = {};
    this.powerEls = {};
  }

  bind(game) {
    this.game = game;
    const click = (el, f) => el.addEventListener("click", (e) => { e.stopPropagation(); audio.init(); audio.click(); f(e); });
    click($("play-btn"), () => this.play());
    document.querySelectorAll("[data-open]").forEach((b) => click(b, () => this.open(b.dataset.open)));
    document.querySelectorAll(".back").forEach((b) => click(b, () => this.back()));
    document.querySelectorAll(".tabs button").forEach((b) => click(b, () => { this.tab = b.dataset.tab; this.renderShop(); }));
    document.querySelectorAll("[data-set]").forEach((b) => click(b, () => {
      const k = b.dataset.set; save[k] = !save[k]; persist(); this.applySettings();
    }));
    document.querySelectorAll("#q-seg button").forEach((b) => click(b, () => { game.setQuality(b.dataset.q); this.applySettings(); }));
    click($("replay-tut"), () => { save.tutorial = true; persist(); this.toast("Tutorial will play on your next run"); });
    click($("pause-btn"), () => game.togglePause(true));
    click($("resume-btn"), () => game.togglePause(false));
    click($("quit-btn"), () => { game.togglePause(false); game.run && (game.run.score = Math.floor(game.run.score)); game.mode = "caught"; game.caughtT = 1.5; game.finishRun(); });
    click($("again-btn"), () => this.afterRun(() => this.play()));
    click($("home-btn"), () => this.afterRun(() => this.home()));
    click($("revive-btn"), async () => {
      const ok = await this.rewarded();
      if (ok) { $("over").classList.add("hidden"); $("revive-btn").classList.add("hidden"); this.unbank(); game.revive(); }
    });
    click($("double-btn"), async () => {
      const ok = await this.rewarded();
      if (ok && game.run) {
        save.coins += game.run.coins; persist();
        $("double-btn").classList.add("hidden");
        $("o-coins").textContent = fmt(game.run.coins * 2);
        audio.buy();
        this.toast(`+${fmt(game.run.coins)} bonus coins!`);
      }
    });
    missions.onComplete = (m) => { if (game.mode === "play" && !game.capture) { this.popup(`✔ ${missions.text(m)}`, "mission"); audio.mission(); } };
    // first interaction unlocks audio
    const unlock = () => audio.init();
    window.addEventListener("pointerdown", unlock, { once: true });
    window.addEventListener("keydown", unlock, { once: true });
    window.addEventListener("keydown", (e) => {
      if ((e.code === "Space" || e.code === "Enter") && !$("menu").classList.contains("hidden") && !e.repeat) { e.preventDefault(); this.play(); }
      else if (e.code === "Enter" && !$("over").classList.contains("hidden")) this.afterRun(() => this.play());
    });
    this.applySettings();
    this.setControls();
  }

  setControls() {
    const touch = matchMedia("(pointer: coarse)").matches;
    $("controls").innerHTML = touch
      ? "<b>Drag</b> to steer · <b>Tap</b> to jump · <b>Hold</b> in the air to flip"
      : "<b>← →</b> steer · <b>SPACE</b> jump · <b>Hold SPACE</b> off ramps to flip";
  }

  applySettings() {
    document.querySelectorAll("[data-set]").forEach((b) => b.classList.toggle("on", !!save[b.dataset.set]));
    document.querySelectorAll("#q-seg button").forEach((b) => b.classList.toggle("on", b.dataset.q === (this.game ? this.game.quality : save.quality)));
    audio.setMusic(save.music);
    audio.setSfx(save.sfx);
  }

  async rewarded() {
    if (fakeAds) { await new Promise((r) => setTimeout(r, 400)); return true; }
    const ok = await sdk.ad("rewarded");
    if (!ok) this.toast("No ad available right now. Try again later!");
    return ok;
  }

  async afterRun(next) {
    // a midgame break between runs (the SDK also rate-limits these)
    const now = performance.now();
    if (save.runs >= 2 && now - this.game.lastAd > 150000 && sdk.adsAvailable) {
      this.game.lastAd = now;
      await sdk.ad("midgame");
    }
    next();
  }

  hideAll() { this.screens.forEach((s) => $(s).classList.add("hidden")); }

  home() {
    this.hideAll();
    this.showHud(false);
    this.game.applyLook();
    this.game.toAttract();
    $("menu").classList.remove("hidden");
    this.refreshMenu();
  }

  refreshMenu() {
    $("m-best").textContent = fmt(save.best);
    $("m-coins").textContent = fmt(save.coins);
    $("m-rank").textContent = `x${save.rank}`;
    const ready = missions.list().some((m) => m.done);
    $("m-badge").classList.toggle("hidden", !ready);
  }

  play() {
    if (this.game.mode === "intro" || this.game.mode === "play") return;
    audio.init();
    this.hideAll();
    this.game.applyLook();
    this.game.startRun();
  }

  open(name) {
    this.hideAll();
    $(name).classList.remove("hidden");
    if (name === "shop") { this.preview = null; this.game.toShowcase(true); this.renderShop(); }
    if (name === "missions") this.renderMissions();
    if (name === "settings") this.applySettings();
  }

  back() {
    if (this.game.mode === "showcase") { this.game.toShowcase(false); this.game.applyLook(); }
    this.hideAll();
    $("menu").classList.remove("hidden");
    this.refreshMenu();
  }

  // ---------- shop ----------
  renderShop() {
    document.querySelectorAll(".tabs button").forEach((b) => b.classList.toggle("on", b.dataset.tab === this.tab));
    $("s-coins").textContent = fmt(save.coins);
    const list = $("shop-list");
    list.innerHTML = "";
    if (this.tab === "upgrades") {
      for (const u of UPGRADES) {
        const lv = save.up[u.id] || 0;
        const val = u.base + u.step * lv;
        const cost = UPGRADE_COST[lv];
        const el = document.createElement("div");
        el.className = "card up-card";
        el.innerHTML = `<div class="ico">${u.icon}</div><div class="info">${u.name}<small>${u.desc} · now ${val}${u.unit}</small><div class="pips">${Array.from({ length: MAX_UP }, (_, i) => `<i class="${i < lv ? "on" : ""}"></i>`).join("")}</div></div>`;
        const b = document.createElement("button");
        b.className = "btn btn-small " + (lv >= MAX_UP ? "btn-gray" : "btn-gold");
        b.innerHTML = lv >= MAX_UP ? "MAX" : `<i class="coin-ico"></i>${fmt(cost)}`;
        if (lv >= MAX_UP) b.disabled = true;
        b.addEventListener("click", (e) => {
          e.stopPropagation();
          if (lv >= MAX_UP) return;
          if (save.coins < cost) { audio.deny(); this.toast("Not enough coins"); return; }
          save.coins -= cost; save.up[u.id] = lv + 1; persist(); audio.buy(); this.renderShop();
        });
        el.appendChild(b);
        list.appendChild(el);
      }
      return;
    }
    const items = this.tab === "riders" ? RIDERS : BOARDS;
    const kind = this.tab === "riders" ? "rider" : "board";
    const equipped = save[kind];
    const sel = this.preview || equipped;
    for (const it of items) {
      const own = save.owned[kind].includes(it.id);
      const el = document.createElement("div");
      el.className = "card" + (it.id === equipped ? " eq" : "") + (it.id === sel && it.id !== equipped ? " sel" : "");
      const sw = kind === "rider"
        ? `background: linear-gradient(135deg, ${it.jacket} 0 50%, ${it.pants} 50% 75%, ${it.accent} 75%)`
        : `background: linear-gradient(100deg, ${it.base} 0 15%, ${it.top} 15% 45%, ${it.stripe} 45% 55%, ${it.top} 55% 85%, ${it.base} 85%)`;
      let stats = "";
      if (kind === "board") {
        const bar = (n, v) => `${n}<div class="bar"><i style="width:${Math.round(((v - 0.9) / 0.35) * 100)}%"></i></div>`;
        stats = `<div class="stats">${bar("Speed", it.speed)}${bar("Handling", it.handling)}${bar("Air", it.air)}</div>`;
      }
      const price = it.id === equipped ? `<div class="price own">EQUIPPED</div>` : own ? `<div class="price own">OWNED · TAP TO USE</div>` : `<div class="price"><i class="coin-ico"></i>${fmt(it.price)}</div>`;
      el.innerHTML = `<div class="swatch" style="${sw}"></div><div class="name">${it.name}</div>${stats}${price}`;
      el.addEventListener("click", () => {
        audio.init(); audio.click();
        if (own) {
          save[kind] = it.id; persist(); this.preview = null;
          this.game.applyLook();
        } else if (this.preview === it.id) {
          if (save.coins >= it.price) {
            save.coins -= it.price; save.owned[kind].push(it.id); save[kind] = it.id; persist();
            audio.buy(); this.toast(`${it.name} unlocked!`); this.preview = null; this.game.applyLook();
          } else { audio.deny(); this.toast(`Need ${fmt(it.price - save.coins)} more coins`); }
        } else {
          this.preview = it.id;
          this.game.applyLook(kind === "rider" ? it.id : save.rider, kind === "board" ? it.id : save.board);
          this.toast(save.coins >= it.price ? "Tap again to buy" : `Need ${fmt(it.price - save.coins)} more coins`);
        }
        this.renderShop();
      });
      list.appendChild(el);
    }
  }

  // ---------- missions ----------
  renderMissions() {
    $("rank-badge").textContent = `x${save.rank}`;
    const st = save.missionStars || 0;
    $("stars").innerHTML = [0, 1, 2].map((i) => `<span class="${i < st ? "on" : ""}">★</span>`).join("");
    const list = $("mission-list");
    list.innerHTML = "";
    for (const m of missions.list()) {
      const el = document.createElement("div");
      el.className = "mission" + (m.done ? " done" : "");
      const pct = Math.min(100, (m.progress / m.target) * 100);
      el.innerHTML = `<div class="txt">${m.done ? "✔ " : ""}${missions.text(m)}<div class="bar"><i style="width:${pct}%"></i></div><div class="prog">${m.done ? "Complete! Reward paid after your next run" : `${fmt(m.progress)} / ${fmt(m.target)}`}</div></div><div class="rw"><i class="coin-ico"></i> ${m.reward}</div>`;
      list.appendChild(el);
    }
  }

  // ---------- hud ----------
  showHud(on) {
    $("hud").classList.toggle("hidden", !on);
    if (!on) { $("frost").style.opacity = 0; $("hint").classList.remove("show"); this.hintLeft = 0; $("popups").innerHTML = ""; $("smalls").innerHTML = ""; }
  }

  updateHud(g) {
    const r = g.run;
    if (!r) return;
    const c = this.hudCache;
    const sc = fmt(r.score);
    if (c.score !== sc) { $("score").textContent = sc; c.score = sc; }
    const d = `${Math.floor(r.dist)} m`;
    if (c.dist !== d) { $("dist").textContent = d; c.dist = d; }
    if (c.coins !== r.coins) { $("coins").textContent = fmt(r.coins); c.coins = r.coins; }
    const gap = Math.max(0, Math.min(52, g.gap));
    const pct = 6 + (1 - gap / 52) * 82;
    $("danger-wave").style.left = `${pct}%`;
    $("danger-fill").style.width = `${pct}%`;
    const hot = gap < 14;
    if (c.hot !== hot) { $("danger-fill").classList.toggle("hot", hot); c.hot = hot; }
    $("frost").style.opacity = Math.max(0, Math.min(1, (20 - gap) / 20)).toFixed(2);
    const m = g.mult;
    const mt = m > 1 ? `x${m} SCORE` : "";
    if (c.mult !== mt) { $("mult").textContent = mt; c.mult = mt; }
    // power-up timers
    const p = g.player.power;
    const icons = { magnet: "🧲", shield: "🛡️", rocket: "🚀", x2: "⭐" };
    for (const k of ["magnet", "shield", "rocket", "x2"]) {
      let el = this.powerEls[k];
      if (p[k] > 0) {
        if (!el) {
          el = document.createElement("div"); el.className = "pw";
          el.innerHTML = `<div class="pi" style="background:${POWER_COLORS[k]}">${icons[k]}</div><div class="pt"><i></i></div>`;
          $("powers").appendChild(el); this.powerEls[k] = el; el.max = p[k];
        }
        el.max = Math.max(el.max, p[k]);
        el.querySelector("i").style.width = `${(p[k] / el.max) * 100}%`;
      } else if (el) { el.remove(); delete this.powerEls[k]; }
    }
  }

  popup(text, cls) {
    const el = document.createElement("div");
    el.className = `pop ${cls || ""}`;
    el.innerHTML = text;
    const host = $("popups");
    if (cls !== "mission") host.querySelectorAll(".pop:not(.mission)").forEach((p) => { p.remove(); });
    host.appendChild(el);
    this.anim(el, cls === "mission" ? 1.8 : 1.0, popKey);
  }
  trick(name, perfect, pts, combo) {
    this.popup(`${perfect ? '<span class="perf">PERFECT!</span>' : ""}${name}${pts ? `<span class="pts">+${fmt(pts)}</span>` : ""}${combo > 1 ? `<span class="cmb">COMBO x${combo}</span>` : ""}`, "trick");
  }
  small(text, color) {
    const el = document.createElement("div");
    el.className = "sm"; el.textContent = text; el.style.color = color || "#fff";
    $("smalls").appendChild(el);
    this.anim(el, 0.9, riseKey);
  }
  warn(text) {
    const el = $("warn");
    el.textContent = `⚠ ${text}`;
    el.classList.remove("show"); void el.offsetWidth; el.classList.add("show");
    clearTimeout(this.warnT); this.warnT = setTimeout(() => el.classList.remove("show"), 1600);
  }
  hint(html, dur) {
    const el = $("hint");
    el.innerHTML = html; el.classList.add("show");
    this.hintLeft = dur;
  }
  banner(name, sub) {
    const el = $("banner");
    el.querySelector("b").textContent = name.toUpperCase();
    el.querySelector("span").textContent = sub;
    this.anims = (this.anims || []).filter((a) => a.el !== el);
    this.anim(el, 3, bannerKey, true);
  }
  // JS-driven animations so they follow game time (the trailer is captured frame by frame)
  anim(el, dur, key, keep) {
    (this.anims || (this.anims = [])).push({ el, t: 0, dur, key, keep });
    key(el, 0);
  }
  tick(dt) {
    if (this.hintLeft > 0) { this.hintLeft -= dt; if (this.hintLeft <= 0) $("hint").classList.remove("show"); }
    if (!this.anims || !this.anims.length) return;
    this.anims = this.anims.filter((a) => {
      a.t += dt;
      const k = Math.min(1, a.t / a.dur);
      a.key(a.el, k);
      if (k >= 1) { if (!a.keep) a.el.remove(); return false; }
      return a.el.isConnected;
    });
  }
  flash(color, dur) {
    const el = $("flash");
    el.style.background = color;
    el.style.transition = "none"; el.style.opacity = 1;
    requestAnimationFrame(() => { el.style.transition = `opacity ${dur}s ease-out`; el.style.opacity = 0; });
  }
  toast(text) {
    const el = $("toast");
    el.textContent = text; el.classList.add("show");
    clearTimeout(this.toastT); this.toastT = setTimeout(() => el.classList.remove("show"), 2200);
  }
  showPause(on) { $("pause").classList.toggle("hidden", !on); if (on) this.applySettings(); }

  showOver(g, best, done) {
    const r = g.run;
    this.hideAll();
    $("over").classList.remove("hidden");
    $("o-score").textContent = fmt(r.score);
    $("o-best").classList.toggle("hidden", !best);
    $("o-dist").textContent = `${fmt(r.dist)} m`;
    $("o-coins").textContent = fmt(r.coins);
    $("o-flips").textContent = fmt(r.flips);
    $("o-combo").textContent = `x${r.maxCombo}`;
    const mEl = $("o-missions");
    mEl.innerHTML = "";
    done.forEach((m, i) => {
      const d = document.createElement("div");
      d.className = "m-done"; d.style.animationDelay = `${0.3 + i * 0.25}s`;
      d.innerHTML = `<span>✔ ${missions.text(m)}</span><span><i class="coin-ico"></i> +${m.reward}</span>`;
      mEl.appendChild(d);
    });
    if (done.rankUp) {
      const d = document.createElement("div");
      d.className = "m-done m-rank"; d.style.animationDelay = `${0.3 + done.length * 0.25}s`;
      d.innerHTML = `<span>RANK UP! Score multiplier is now x${done.rankUp}</span><span>★</span>`;
      mEl.appendChild(d);
      setTimeout(() => audio.mission(), 600);
    }
    const ads = fakeAds || sdk.adsAvailable;
    $("revive-btn").classList.toggle("hidden", !ads || r.revived || r.dist < 150);
    $("double-btn").classList.toggle("hidden", !ads || r.coins < 10);
    this.banked = true;
  }
  // a revive continues the same run, so undo what finishRun banked
  unbank() {
    const r = this.game.run;
    if (!this.banked || !r) return;
    save.coins -= r.coins;
    save.runs--;
    save.totals.dist -= Math.floor(r.dist);
    save.totals.coins -= r.coins;
    save.totals.flips -= r.flips;
    save.totals.snowmen -= r.snowmen;
    persist();
    this.banked = false;
  }
}
