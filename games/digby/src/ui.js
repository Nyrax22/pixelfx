// The DOM layer: HUD, town menus, popups, title, pause and the touch controls.

import { ORES, UPGRADES, GADGETS, RELICS, BIOMES, SET_BONUS, BOSS } from "./data.js";
import { fmt } from "./util.js";
import { sfx } from "./audio.js";

const $ = (sel, root = document) => root.querySelector(sel);
export function h(tag, attrs = {}, ...kids) {
  const el = document.createElement(tag);
  for (const [k, v] of Object.entries(attrs || {})) {
    if (k === "class") el.className = v;
    else if (k.startsWith("on")) el.addEventListener(k.slice(2), v);
    else if (k === "style") el.style.cssText = v;
    else if (v !== false && v != null) el.setAttribute(k, v);
  }
  for (const c of kids.flat()) if (c != null && c !== false) el.append(c.nodeType ? c : document.createTextNode(c));
  return el;
}

export class UI {
  constructor(root, art, relicArt) {
    this.root = root;
    this.A = art; this.R = relicArt;
    this.urls = {};
    this.modalStack = [];
    this.build();
  }
  url(key, cv) { return this.urls[key] || (this.urls[key] = cv.toDataURL()); }
  icon(name, cls = "ic") { return h("img", { class: cls, src: this.url("i_" + name, this.A.icons[name]), alt: "", draggable: "false" }); }
  oreImg(i, cls = "ic") { return h("img", { class: cls, src: this.url("o_" + i, this.A.oreIcons[i]), alt: "", draggable: "false" }); }
  relicImg(k, on, cls = "relic") { return h("img", { class: cls, src: this.url((on ? "r_" : "rx_") + k, on ? this.R.on[k] : this.R.off[k]), alt: "", draggable: "false" }); }

  build() {
    const r = this.root;
    this.hud = h("div", { class: "hud hidden" },
      h("div", { class: "hud-l" },
        h("div", { class: "bar-row" }, this.icon("heart"), h("div", { class: "bar hp" }, h("i"), h("span"))),
        h("div", { class: "bar-row" }, this.icon("bolt"), h("div", { class: "bar st" }, h("i"), h("span"))),
        h("div", { class: "bar-row bagrow" }, this.icon("bag"), h("b", { class: "bagtxt" }), h("em", { class: "bagval" }))),
      h("div", { class: "hud-r" },
        h("div", { class: "pill coins" }, this.icon("coin"), h("b")),
        h("div", { class: "pill depth" }, this.icon("depth"), h("b"), h("small")),
        h("button", { class: "pausebtn", "aria-label": "Pause", onclick: () => this.onPause() }, "II")),
      h("div", { class: "objective" }, h("small", {}, "GOAL"), h("span")),
      h("div", { class: "bossbar hidden" }, h("span", {}, `${BOSS.name.toUpperCase()} · ${BOSS.title}`), h("div", { class: "bar boss" }, h("i"))),
      h("div", { class: "gadgets" }, GADGETS.map((g) =>
        h("button", { class: "gslot", "data-id": g.id, onpointerdown: (e) => { e.preventDefault(); this.onGadget(g.id); } },
          this.icon(g.id), h("b"), h("kbd", {}, g.key)))),
      h("div", { class: "toasts" }),
      h("div", { class: "banner" }),
    );
    this.touch = h("div", { class: "touch hidden" },
      h("div", { class: "dpad" },
        ...[["up", 0, -1, "▲"], ["left", -1, 0, "◀"], ["right", 1, 0, "▶"], ["down", 0, 1, "▼"]].map(([n, dx, dy, s]) =>
          h("button", { class: "dp " + n, "data-dx": dx, "data-dy": dy }, s))),
      h("button", { class: "act hidden" }, h("span")));
    this.modal = h("div", { class: "modal hidden" });
    this.fadeEl = h("div", { class: "fade" });
    this.flashEl = h("div", { class: "hurtflash" });
    this.title = h("div", { class: "title hidden" });
    r.append(this.hud, this.touch, this.modal, this.flashEl, this.fadeEl, this.title);
    this.el = {
      hp: $(".bar.hp", this.hud), st: $(".bar.st", this.hud), bag: $(".bagtxt", this.hud), bagv: $(".bagval", this.hud),
      coins: $(".coins b", this.hud), depth: $(".depth b", this.hud), biome: $(".depth small", this.hud),
      obj: $(".objective span", this.hud), boss: $(".bossbar", this.hud), bossFill: $(".bossbar i", this.hud),
      toasts: $(".toasts", this.hud), banner: $(".banner", this.hud), act: $(".act", this.touch), actTxt: $(".act span", this.touch),
      slots: [...this.hud.querySelectorAll(".gslot")],
    };
    this.last = {};
  }
  show(el, on) { el.classList.toggle("hidden", !on); }

  // ---------- HUD ----------
  updateHud(g) {
    const set = (k, v, fn) => { if (this.last[k] !== v) { this.last[k] = v; fn(v); } };
    const p = g.p;
    set("hp", `${Math.ceil(p.hp)}/${g.maxHp}`, (v) => { this.el.hp.firstChild.style.width = (100 * p.hp / g.maxHp) + "%"; this.el.hp.lastChild.textContent = v; });
    set("st", `${Math.ceil(p.stam)}/${g.maxStam}`, (v) => {
      this.el.st.firstChild.style.width = (100 * p.stam / g.maxStam) + "%"; this.el.st.lastChild.textContent = v;
      this.el.st.classList.toggle("low", p.stam < g.maxStam * 0.25);
    });
    set("bag", `${g.cargoCount}/${g.bagCap}`, (v) => { this.el.bag.textContent = v; this.el.bag.classList.toggle("full", g.cargoCount >= g.bagCap); });
    set("bagv", g.cargoValue, (v) => { this.el.bagv.textContent = v ? `≈ ${fmt(v)}` : ""; });
    set("coins", g.save.coins, (v) => { this.el.coins.textContent = fmt(v); });
    const depth = Math.max(0, p.cy);
    set("depth", depth, (v) => { this.el.depth.textContent = `${v}m`; });
    set("biome", p.cy < 0 ? "Burrowbrook Town" : BIOMES[g.biomeNow()].name, (v) => { this.el.biome.textContent = v; });
    set("gad", JSON.stringify(g.save.gad), () => {
      this.el.slots.forEach((s) => { const n = g.save.gad[s.dataset.id] || 0; s.querySelector("b").textContent = n; s.classList.toggle("empty", !n); });
    });
  }
  objective(text) { this.el.obj.textContent = text; this.el.obj.parentElement.classList.remove("pop"); void this.el.obj.offsetWidth; this.el.obj.parentElement.classList.add("pop"); }
  bossBar(v) { this.show(this.el.boss, v != null); if (v != null) this.el.bossFill.style.width = (v * 100) + "%"; }
  toast(msg, col = "#fff", t = 1.4) {
    const now = performance.now();
    if (this.lastToast === msg && now - this.lastToastT < 900) return;
    this.lastToast = msg; this.lastToastT = now;
    const el = h("div", { class: "toast", style: `color:${col}` }, msg);
    this.el.toasts.append(el);
    while (this.el.toasts.children.length > 3) this.el.toasts.firstChild.remove();
    setTimeout(() => el.classList.add("out"), t * 1000);
    setTimeout(() => el.remove(), t * 1000 + 400);
  }
  banner(title, sub, col) {
    const b = this.el.banner;
    b.innerHTML = "";
    b.append(h("small", {}, sub), h("div", { style: `color:${col}` }, title));
    b.classList.remove("on"); void b.offsetWidth; b.classList.add("on");
  }
  hurtFlash() { this.flashEl.classList.remove("on"); void this.flashEl.offsetWidth; this.flashEl.classList.add("on"); }
  fade(mid) {
    this.fadeEl.classList.add("on");
    setTimeout(() => { mid && mid(); setTimeout(() => this.fadeEl.classList.remove("on"), 120); }, 380);
  }
  setAction(label) {
    this.show(this.el.act, !!label);
    if (label) this.el.actTxt.textContent = label;
  }
  pulse(sel) { const el = $(sel, this.hud); if (!el) return; el.classList.remove("pulse"); void el.offsetWidth; el.classList.add("pulse"); }

  // ---------- modals ----------
  get open() { return !this.modal.classList.contains("hidden"); }
  openModal(title, body, opts = {}) {
    this.modal.innerHTML = "";
    const card = h("div", { class: "card " + (opts.cls || "") },
      h("div", { class: "card-h" }, opts.icon || null, h("h2", {}, title),
        opts.noClose ? null : h("button", { class: "x", "aria-label": "Close", onclick: () => this.close() }, "✕")),
      h("div", { class: "card-b" }, body));
    this.modal.append(card);
    this.show(this.modal, true);
    this.onClose = opts.onClose || null;
    this.modalOpen && this.modalOpen();
  }
  close() {
    if (!this.open) return;
    this.show(this.modal, false);
    this.modal.innerHTML = "";
    sfx.click();
    const f = this.onClose; this.onClose = null;
    f && f();
    this.modalClosed && this.modalClosed();
  }
  refresh() { this.refresher && this.refresher(); }

  market(g, adSell, adAvailable) {
    const draw = () => {
      const rows = ORES.map((o, i) => g.cargo[i] ? h("div", { class: "row" }, this.oreImg(i), h("span", { class: "grow" }, o.name), h("b", {}, `×${g.cargo[i]}`), h("em", {}, fmt(g.cargo[i] * g.oreValue(i)))) : null).filter(Boolean);
      const total = g.cargoValue;
      const body = h("div", {},
        rows.length ? h("div", { class: "list" }, rows) : h("p", { class: "muted" }, "Your satchel is empty. Dig up some ore and bring it here!"),
        h("div", { class: "total" }, "Total ", this.icon("coin"), h("b", {}, fmt(total))),
        h("div", { class: "btns" },
          h("button", { class: "btn big", disabled: !total, onclick: () => { const v = g.sellAll(); this.toast(`Sold for ${fmt(v)} coins!`, "#ffd34a"); this.close(); } }, "Sell all"),
          adAvailable && total ? h("button", { class: "btn big ad", onclick: () => adSell() }, h("span", { class: "adtag" }, "AD"), `Sell ×2 → ${fmt(total * 2)}`) : null));
      return body;
    };
    this.openModal("Ore Market", draw(), { icon: this.icon("coin", "hic") });
  }
  workshop(g) {
    const draw = () => h("div", { class: "grid" }, UPGRADES.map((u) => {
      const lv = g.lv(u.id), max = u.vals.length - 1, cost = g.upgradeCost(u.id);
      const cur = u.fmt(u.vals[lv]), next = lv < max ? u.fmt(u.vals[lv + 1]) : null;
      return h("div", { class: "upg" },
        h("div", { class: "upg-h" }, this.icon(u.icon, "ic big"), h("div", {}, h("b", {}, u.name), h("small", {}, u.desc))),
        h("div", { class: "pips" }, Array.from({ length: max }, (_, i) => h("i", { class: i < lv ? "on" : "" }))),
        h("div", { class: "upg-v" }, cur, next ? h("span", {}, " → ", h("b", {}, next)) : h("span", { class: "maxed" }, " MAX")),
        cost != null ? h("button", { class: "btn buy", disabled: g.save.coins < cost, onclick: () => { if (g.buyUpgrade(u.id)) { this.toast(`${u.name} upgraded!`, "#9affc0"); this.fx && this.fx("upgrade"); this.workshop(g); } } }, this.icon("coin"), fmt(cost)) : h("button", { class: "btn buy", disabled: true }, "Maxed"));
    }));
    this.openModal("Workshop", draw(), { icon: this.icon("drill", "hic"), cls: "wide" });
  }
  gadgets(g) {
    const draw = () => h("div", { class: "list" }, GADGETS.map((gd) => {
      const n = g.save.gad[gd.id] || 0;
      return h("div", { class: "row tall" }, this.icon(gd.id, "ic big"),
        h("div", { class: "grow" }, h("b", {}, gd.name, h("kbd", {}, gd.key)), h("small", {}, gd.desc)),
        h("em", {}, `${n}/${gd.max}`),
        h("button", { class: "btn buy", disabled: n >= gd.max || g.save.coins < gd.cost, onclick: () => { if (g.buyGadget(gd.id)) this.gadgets(g); } }, this.icon("coin"), fmt(gd.cost)));
    }));
    this.openModal("Gadget Shed", draw(), { icon: this.icon("bomb", "hic") });
  }
  tube(g, ride) {
    const body = h("div", {},
      h("p", { class: "muted" }, "Pneumatic tubes run to every station you've unlocked. Whoosh!"),
      h("div", { class: "list" }, g.world.stations.map((st) => {
        const on = g.save.stations.includes(st.b);
        return h("div", { class: "row" + (on ? "" : " locked") }, on ? this.icon("depth") : this.icon("lock"),
          h("span", { class: "grow" }, h("b", {}, BIOMES[st.b].name), h("small", {}, ` ${st.y}m`)),
          on ? h("button", { class: "btn", onclick: () => ride(st) }, "Ride") : h("small", { class: "muted" }, "Find it first"));
      })));
    this.openModal("Tube Station", body, { icon: this.icon("depth", "hic") });
  }
  stationUp(goUp) {
    this.openModal("Tube Station", h("div", {},
      h("p", {}, "This station connects straight to Burrowbrook Town."),
      h("div", { class: "btns" }, h("button", { class: "btn big", onclick: () => { this.close(); goUp(); } }, "Ride up to town"), h("button", { class: "btn", onclick: () => this.close() }, "Keep digging"))), { icon: this.icon("depth", "hic") });
  }
  museum(g) {
    const n = g.save.relics.length;
    const body = h("div", {},
      h("p", { class: "muted" }, `${n} / ${RELICS.length} relics found. Complete a row for a permanent bonus.`),
      h("div", { class: "museum" }, BIOMES.slice(0, 9).map((B, b) => {
        const rel = RELICS.map((r, k) => ({ r, k })).filter((e) => e.r.b === b);
        const done = rel.every((e) => g.save.relics.includes(e.r.id));
        return h("div", { class: "mrow" + (done ? " done" : "") },
          h("div", { class: "mname", style: `color:${B.col}` }, B.name, h("small", {}, done ? `✓ ${SET_BONUS[b]}` : SET_BONUS[b])),
          h("div", { class: "mslots" }, rel.map(({ r, k }) => {
            const on = g.save.relics.includes(r.id);
            return h("button", { class: "mslot" + (on ? " on" : ""), onclick: () => on ? this.toast(`${r.name}: ${r.lore}`, "#ffe9b0", 3.2) : this.toast("Still buried somewhere in " + B.name + "...", "#aaa", 1.6) }, this.relicImg(k, on));
          })));
      })));
    this.openModal("Museum of the Deep", body, { icon: this.icon("star", "hic"), cls: "wide" });
  }
  board(g) {
    const draw = () => h("div", {},
      h("p", { class: "muted" }, "Townsfolk pay extra for specific ore. Deliver from your satchel."),
      h("div", { class: "list" }, g.save.contracts.map((c, k) => {
        const have = g.cargo[c.ore];
        return h("div", { class: "row tall" }, this.oreImg(c.ore, "ic big"),
          h("div", { class: "grow" }, h("b", {}, `${c.qty} × ${ORES[c.ore].name}`), h("div", { class: "prog" }, h("i", { style: `width:${100 * c.got / c.qty}%` })), h("small", {}, `${c.got}/${c.qty} delivered · you carry ${have}`)),
          h("em", {}, this.icon("coin"), fmt(c.reward)),
          h("button", { class: "btn", disabled: !have, onclick: () => { g.deliver(k); this.board(g); } }, "Deliver"));
      })));
    this.openModal("Contract Board", draw(), { icon: this.icon("star", "hic") });
  }
  relicFound(r, k, setDone, onOk) {
    this.openModal("Relic found!", h("div", { class: "center" },
      h("div", { class: "relicbig" }, this.relicImg(k, true, "relic huge")),
      h("h3", {}, r.name), h("p", { class: "lore" }, r.lore),
      setDone ? h("p", { class: "setdone" }, `Set complete! ${SET_BONUS[r.b]}`) : h("p", { class: "muted" }, "It's been sent to the Museum."),
      h("button", { class: "btn big", onclick: () => this.close() }, "Wonderful!")), { cls: "narrow", noClose: true, onClose: onOk });
  }
  ko(why, canAd, onAd, onHome) {
    const msg = why === "stamina" ? "Digby ran out of stamina and curled up for a nap." : why === "lava" ? "Ouch! Way too hot down there." : "Digby got knocked out!";
    this.openModal("Out cold!", h("div", { class: "center" },
      h("p", {}, msg), h("p", { class: "muted" }, "The rescue moles will carry you home, but your satchel will be lost."),
      h("div", { class: "btns col" },
        canAd ? h("button", { class: "btn big ad", onclick: () => onAd() }, h("span", { class: "adtag" }, "AD"), "Wake up here & keep ore") : null,
        h("button", { class: "btn big", onclick: () => { this.close(); onHome(); } }, "Carry me home"))), { cls: "narrow", noClose: true });
  }
  win(g, onKeep, onNG) {
    const t = Math.floor(g.save.playTime), mm = Math.floor(t / 60), hh = Math.floor(mm / 60);
    this.openModal("Grumblecore is defeated!", h("div", { class: "center" },
      h("p", {}, "The Molten Heart cools to a gentle glow. Burrowbrook is safe, and Digby is the deepest digger in mole history!"),
      h("div", { class: "stats" },
        h("div", {}, h("small", {}, "Time"), h("b", {}, hh ? `${hh}h ${mm % 60}m` : `${mm}m`)),
        h("div", {}, h("small", {}, "Ore dug"), h("b", {}, fmt(g.save.ores))),
        h("div", {}, h("small", {}, "Critters"), h("b", {}, fmt(g.save.kills))),
        h("div", {}, h("small", {}, "Relics"), h("b", {}, `${g.save.relics.length}/${RELICS.length}`))),
      h("div", { class: "btns col" },
        h("button", { class: "btn big", onclick: () => { this.close(); onNG(); } }, `New Game+ (ore ×${Math.pow(1.5, g.save.ng + 1).toFixed(2).replace(/\.?0+$/, "")})`),
        h("button", { class: "btn", onclick: () => { this.close(); onKeep(); } }, "Keep exploring this world"))), { cls: "narrow", noClose: true });
  }
  settings(save, apply, extra = []) {
    const slider = (label, key) => h("label", { class: "set" }, h("span", {}, label),
      h("input", { type: "range", min: 0, max: 1, step: 0.05, value: save.settings[key], oninput: (e) => { save.settings[key] = +e.target.value; apply(); } }));
    return h("div", { class: "settings" },
      slider("Sound effects", "sfx"), slider("Music", "music"),
      h("label", { class: "set" }, h("span", {}, "Screen shake"), h("input", { type: "checkbox", checked: save.settings.shake ? "" : false, onchange: (e) => { save.settings.shake = e.target.checked ? 1 : 0; apply(); } })),
      ...extra);
  }
  help() {
    return h("div", { class: "help" },
      h("p", {}, h("b", {}, "Move / dig: "), "WASD or arrow keys (on touch: the D-pad). Hold a direction to keep tunnelling."),
      h("p", {}, h("b", {}, "Climb: "), "Digby can climb any tunnel with a wall beside him. Wide open caves mean falling!"),
      h("p", {}, h("b", {}, "Enter buildings: "), "Stand at the door and press E / Enter / Up (or the button)."),
      h("p", {}, h("b", {}, "Gadgets: "), "1 Dynamite · 2 Homeshroom · 3 Sandwich · 4 Bandage · 5 Flare."),
      h("p", {}, h("b", {}, "Tips: "), "Watch your stamina — the trip home costs some too. Shaking boulders fall when you dig under them. Bump critters to bonk them."));
  }
}
