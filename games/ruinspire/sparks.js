// the stage's own particles, on pixelfx's particle engine (src/core/sim.js): what flies off a blade as it swings,
// what bursts from a blow by its kind and its element, what gathers round a spell, rises from a heal, rings a guard,
// kicks up under a dodge. Each palette of sparks gets its own system (a system colours its sparks one way).
import { Particles, P as K, PF, painterFor } from "../../src/core/index.js";

const PAL = {
  steel: ["#ffffff", "#dfe8ff", "#a8b8e0", "#6a7aa8"],
  hot: ["#fff3a6", "#ffe26b", "#ff8a2a", "#f2561d"],
  ice: ["#ffffff", "#c8f4ff", "#7cd6f0", "#3a8ab8"],
  venom: ["#eaffc0", "#a8f06a", "#4cc84a", "#1e7a2a"],
  bolt: ["#ffffff", "#fff38a", "#ffd23a", "#9a7aff"],
  holy: ["#ffffff", "#fff6b4", "#ffd24a", "#d09a24"],
  shadow: ["#ffd0f8", "#ff5ae0", "#a02ac0", "#3a0a50"],
  arcane: ["#ffffff", "#d8c8ff", "#9a7aff", "#5a3ad0"],
  earth: ["#f0d8a8", "#c8a070", "#8a6a44", "#4a3826"],
  heal: ["#ffffff", "#c8ffd8", "#5ae08a", "#1e8a4a"],
};
// what each element throws besides sparks
const EL = {
  steel: { s: "steel", star: "#ffffff" },
  fire: { s: "hot", star: "#ffe26b", fire: true },
  ice: { s: "ice", star: "#e0faff", flake: "#c8f4ff" },
  shock: { s: "bolt", star: "#fff38a", streak: "#fff38a" },
  holy: { s: "holy", star: "#fff6b4", mote: "#fff6b4" },
  shadow: { s: "shadow", star: "#ff8ae8", mote: "#c07aff", smoke: "#3a1a70" },
  poison: { s: "venom", star: "#c8ff8a", vapour: "#58c43a", mote: "#a8f06a" },
  arcane: { s: "arcane", star: "#ffffff", mote: "#b8a0ff" },
  earth: { s: "earth", star: "#fff0c8", grit: "#8a6a44" },
};
// the swing's look in the shop, as particles off the blade's tip
const TRAIL = {
  silver: { s: "steel", star: "#ffffff" },
  fire: { s: "hot", ember: true },
  ice: { s: "ice", flake: "#e0faff" },
  venom: { s: "venom", mote: "#a8f06a", vapour: "#4cc84a" },
  bolt: { s: "bolt", streak: "#fff38a" },
  sakura: { s: "steel", petal: ["#ffd0e4", "#ff8ab8", "#ffe4f0"] },
  abyss: { s: "shadow", mote: "#ff5ae0", smoke: "#2a0c40" },
  aurora: { s: "steel", mote: ["#a8fff0", "#7ab8ff", "#c07aff", "#4ef088", "#f0e84a"] },
  royal: { s: "holy", star: "#fff6b4" },
};

export function createSparks(ground, few = () => false, on = () => true) {
  const sys = new Map();
  let seed = 7;
  const ps = (key, sparks) => {
    let s = sys.get(key);
    if (!s) sys.set(key, (s = new Particles({ seed: seed++, ground, sparks: sparks || PAL[key] || PAL.steel })));
    return s;
  };
  const rnd = (a, b) => a + Math.random() * (b - a);
  const pick = (a) => (Array.isArray(a) ? a[(Math.random() * a.length) | 0] : a);
  const n = (k) => Math.max(1, Math.round(k * (few() ? 0.5 : 1)));
  const cap = (s) => { if (s.list.length > 360) s.list.splice(0, s.list.length - 360); };
  const tick = { x: null, y: null, acc: 0 };

  return {
    PAL,
    update(dt) { for (const s of sys.values()) s.update(dt); },
    draw(frame, layer) {
      if (!sys.size) return;
      const p = painterFor(frame);
      for (const s of sys.values()) if (s.list.length) s.draw(p, layer);
    },
    clear() { for (const s of sys.values()) s.list.length = 0; tick.x = null; },
    get count() { let c = 0; for (const s of sys.values()) c += s.list.length; return c; },

    // the tip of a swinging blade: a few bits each frame it moves, thrown along its path
    // look: { key, sparks } from the swing worn (a TRAIL id) or the move's own colours
    trail(x, y, look) {
      if (!on()) return;
      if (tick.x === null) { tick.x = x; tick.y = y; return; }
      const dx = x - tick.x, dy = y - tick.y, d = Math.hypot(dx, dy);
      tick.x = x; tick.y = y;
      if (d < 2.5 || d > 60) return;
      const T = TRAIL[look.key] || null, s = T ? ps(T.s) : ps(look.id || "move:" + look.sparks.join(), look.sparks);
      const steps = Math.min(5, Math.ceil(d / 6));
      for (let i = 0; i < steps; i++) {
        if (few() && i % 2) continue;
        const t = i / steps, px = x - dx * t, py = y - dy * t, vx = dx * rnd(2, 5) + rnd(-25, 25), vy = dy * rnd(2, 5) + rnd(-40, 10);
        if (!T) {
          s.spawn(K.SPARK, px, py, vx, vy, rnd(0.2, 0.45));
          if (Math.random() < 0.5) s.spawn(K.STAR, px, py, vx * 0.1, vy * 0.1 - 8, rnd(0.25, 0.45), look.sparks[1], 0.7);
          if (Math.random() < 0.3) s.spawn(K.MOTE, px, py, vx * 0.3, vy * 0.3, rnd(0.25, 0.45), look.sparks[2], 0.7);
          continue;
        }
        if (T.ember) { s.spawn(K.EMBER, px, py, vx * 0.5, vy * 0.5 - 20, rnd(0.35, 0.7), 0, rnd(1, 2)); if (Math.random() < 0.4) s.spawn(K.FIRE, px, py, vx * 0.15, vy * 0.15 - 12, rnd(0.18, 0.3), 0, rnd(1.2, 2.2), 0, Math.random() < 0.3 ? PF.SMOKES : 0); }
        else if (T.flake) { s.spawn(K.FLAKE, px, py, vx * 0.4, vy * 0.4, rnd(0.4, 0.8), T.flake, rnd(0.8, 1.8)); if (Math.random() < 0.5) s.spawn(K.SPARK, px, py, vx, vy, rnd(0.15, 0.3)); }
        else if (T.streak) { s.spawn(K.STREAK, px, py, vx * 0.6, vy * 0.6, rnd(0.08, 0.16), T.streak); s.spawn(K.SPARK, px, py, vx, vy, rnd(0.15, 0.3)); }
        else if (T.petal) s.spawn(K.FLAKE, px, py, vx * 0.35 + rnd(-10, 10), vy * 0.35 - 10, rnd(0.6, 1.1), pick(T.petal), rnd(1.4, 2));
        else if (T.mote) { s.spawn(K.MOTE, px, py, vx * 0.5, vy * 0.5, rnd(0.25, 0.5), pick(T.mote), rnd(0.6, 1)); if (T.vapour && Math.random() < 0.3) s.spawn(K.VAPOUR, px, py, vx * 0.1, vy * 0.1 - 8, rnd(0.4, 0.7), T.vapour, rnd(1.5, 2.5)); if (T.smoke && Math.random() < 0.3) s.spawn(K.SMOKE, px, py, vx * 0.08, -6, rnd(0.4, 0.7), T.smoke, rnd(1.5, 2.5)); }
        else { s.spawn(K.SPARK, px, py, vx, vy, rnd(0.2, 0.4)); if (T.star && Math.random() < 0.35) s.spawn(K.STAR, px, py, 0, -6, rnd(0.2, 0.35), T.star, 0.6); }
      }
      cap(s);
    },
    endTrail() { tick.x = null; },

    // a blow lands: the kind of blow sets the shape (a fan, a spear, a spray of rubble, a ring); the element its stuff
    impact(x, y, tag, el = "steel", big = 1, dir = 1) {
      if (!on()) return;
      const E = EL[el] || EL.steel, s = ps(E.s), m = Math.min(2.2, big);
      const fan = (k, kind, col, sz, sp = 1) => {
        for (let i = 0; i < n(k * m); i++) {
          let vx, vy;
          if (tag === "pierce") { vx = dir * rnd(160, 330) * sp; vy = rnd(-50, 30) * sp; }
          else if (tag === "blunt") { vx = dir * rnd(-60, 200) * sp; vy = rnd(-280, -90) * sp; }
          else if (tag === "magic") { const a = Math.random() * Math.PI * 2, v = rnd(60, 190) * sp; vx = Math.cos(a) * v; vy = Math.sin(a) * v - 30; }
          else { vx = dir * rnd(50, 240) * sp; vy = rnd(-200, 40) * sp; }
          s.spawn(kind, x + rnd(-3, 3), y + rnd(-4, 4), vx, vy, kind === K.STREAK ? rnd(0.08, 0.16) : kind === K.SPARK ? rnd(0.25, 0.55) : rnd(0.35, 0.75), col, sz);
        }
      };
      fan(tag === "pierce" ? 7 : 13, K.SPARK);
      for (let i = 0; i < n(6 * m); i++) { const a = Math.random() * Math.PI * 2, v = rnd(20, 90); s.spawn(K.STAR, x + rnd(-4, 4), y + rnd(-4, 4), Math.cos(a) * v + dir * 30, Math.sin(a) * v - 20, rnd(0.45, 0.9), E.star, rnd(0.5, 0.9)); }
      if (tag === "pierce") fan(4, K.STREAK, E.streak || E.star, 1);
      if (tag === "blunt" || el === "earth") { fan(8, K.GRIT, E.grit || "#8a7a6a", Math.random() < 0.4 ? 2 : 1, 0.8); for (let i = 0; i < n(4 * m); i++) s.spawn(K.DUST, x + rnd(-10, 10), ground() - 2, dir * rnd(-30, 60), rnd(-30, -8), rnd(0.5, 0.9), "#6a5e58", rnd(2.5, 4.5)); }
      if (E.fire) for (let i = 0; i < n(6 * m); i++) { s.spawn(K.FIRE, x + rnd(-5, 5), y + rnd(-5, 5), rnd(-50, 70) * dir, rnd(-90, -20), rnd(0.25, 0.5), 0, rnd(2, 3.5), 0, Math.random() < 0.5 ? PF.SMOKES : 0); s.spawn(K.EMBER, x, y, rnd(-80, 120) * dir, rnd(-150, -40), rnd(0.5, 1), 0, rnd(1, 2)); }
      if (E.flake) for (let i = 0; i < n(8 * m); i++) { const a = Math.random() * Math.PI * 2, v = rnd(40, 150); s.spawn(K.FLAKE, x, y, Math.cos(a) * v, Math.sin(a) * v - 20, rnd(0.5, 1), E.flake, rnd(1, 2)); }
      if (E.streak && tag !== "pierce") for (let i = 0; i < n(5 * m); i++) { const a = Math.random() * Math.PI * 2, v = rnd(120, 260); s.spawn(K.STREAK, x, y, Math.cos(a) * v, Math.sin(a) * v, rnd(0.06, 0.14), E.streak); }
      if (E.mote) for (let i = 0; i < n(7 * m); i++) { const a = Math.random() * Math.PI * 2, v = rnd(30, 120); s.spawn(K.MOTE, x, y, Math.cos(a) * v, Math.sin(a) * v - 25, rnd(0.4, 0.8), E.mote, rnd(0.6, 1.1)); }
      if (E.smoke) for (let i = 0; i < n(4 * m); i++) s.spawn(K.SMOKE, x + rnd(-6, 6), y + rnd(-6, 6), rnd(-20, 20), rnd(-25, -5), rnd(0.5, 0.9), E.smoke, rnd(2.5, 4));
      if (E.vapour) for (let i = 0; i < n(5 * m); i++) s.spawn(K.VAPOUR, x + rnd(-8, 8), y + rnd(-6, 6), rnd(-25, 25), rnd(-30, -6), rnd(0.6, 1.1), E.vapour, rnd(2.5, 4.5));
      // a white star where it struck
      s.spawn(K.STAR, x, y, 0, 0, 0.24, "#ffffff", 3 + m);
      cap(s);
    },
    crit(x, y) {
      if (!on()) return;
      const s = ps("holy");
      s.spawn(K.STAR, x, y, 0, 0, 0.3, "#ffffff", 5);
      for (let i = 0; i < n(10); i++) { const a = (i / 10) * Math.PI * 2, v = rnd(150, 260); s.spawn(K.STREAK, x, y, Math.cos(a) * v, Math.sin(a) * v * 0.7, rnd(0.08, 0.14), "#fff6b4"); }
    },
    // the pieces of a monster are already flying (shatter): a puff of what it was made of and a ring of motes
    kill(x, y, big = 1) {
      if (!on()) return;
      const s = ps("steel");
      for (let i = 0; i < n(5 * big); i++) s.spawn(K.SMOKE, x + rnd(-10, 10) * big, y + rnd(-10, 6), rnd(-30, 30), rnd(-40, -10), rnd(0.6, 1.1), "#4a4058", rnd(3, 5) * Math.min(1.6, big), 0, big > 1 ? PF.BIG : 0);
      for (let i = 0; i < n(10 * big); i++) { const a = (i / (10 * big)) * Math.PI * 2, v = rnd(70, 140); s.spawn(K.MOTE, x, y, Math.cos(a) * v, Math.sin(a) * v - 30, rnd(0.4, 0.7), "#e8e0ff", 0.8); }
    },
    // power gathering at the hands before a spell lets go
    cast(x, y, el = "arcane") {
      if (!on()) return;
      const E = EL[el] || EL.arcane, s = ps(E.s), col = E.mote || E.star || "#ffffff";
      for (let i = 0; i < n(14); i++) {
        const a = Math.random() * Math.PI * 2, r = rnd(18, 30), sx = x + Math.cos(a) * r, sy = y + Math.sin(a) * r * 0.8;
        s.spawn(K.MOTE, sx, sy, (x - sx) * 3.2, (y - sy) * 3.2, rnd(0.25, 0.35), col, rnd(0.6, 1), rnd(0, 0.15));
      }
      s.spawn(K.STAR, x, y, 0, 0, 0.35, E.star, 3, 0.25);
      if (E.fire) for (let i = 0; i < n(4); i++) s.spawn(K.EMBER, x + rnd(-6, 6), y + rnd(-4, 4), rnd(-20, 20), rnd(-60, -20), rnd(0.5, 0.9), 0, 1.5, rnd(0, 0.2));
      if (E.flake) for (let i = 0; i < n(5); i++) s.spawn(K.FLAKE, x + rnd(-12, 12), y + rnd(-10, 6), rnd(-10, 10), rnd(-25, -5), rnd(0.5, 0.9), E.flake, 1.4, rnd(0, 0.2));
      cap(s);
    },
    heal(x, y) {
      if (!on()) return;
      const s = ps("heal");
      for (let i = 0; i < n(16); i++) s.spawn(K.MOTE, x + rnd(-12, 12), y + rnd(-6, 20), rnd(-8, 8), rnd(-90, -40), rnd(0.6, 1.1), Math.random() < 0.5 ? "#8affb0" : "#e0ffe8", rnd(0.6, 1), rnd(0, 0.3));
      for (let i = 0; i < n(5); i++) s.spawn(K.STAR, x + rnd(-14, 14), y + rnd(-10, 14), 0, rnd(-30, -10), rnd(0.4, 0.7), "#c8ffd8", rnd(1.5, 2.5), rnd(0, 0.35));
    },
    guard(x, y) {
      if (!on()) return;
      const s = ps("ice");
      for (let i = 0; i < n(12); i++) { const a = -Math.PI / 2 + rnd(-1.3, 1.3), r = rnd(14, 22); s.spawn(K.STAR, x + Math.cos(a) * r * 0.7 + 6, y + Math.sin(a) * r, 0, rnd(-10, 0), rnd(0.3, 0.55), "#8affea", rnd(0.6, 1.6), rnd(0, 0.2)); }
    },
    parry(x, y) {
      if (!on()) return;
      const s = ps("holy");
      s.spawn(K.STAR, x, y, 0, 0, 0.3, "#ffffff", 5);
      for (let i = 0; i < n(16); i++) { const a = rnd(-2.2, 1.0), v = rnd(140, 300); s.spawn(K.SPARK, x, y, Math.cos(a) * v, Math.sin(a) * v, rnd(0.3, 0.6)); }
      for (let i = 0; i < n(6); i++) { const a = rnd(-1.8, 0.6), v = rnd(180, 300); s.spawn(K.STREAK, x, y, Math.cos(a) * v, Math.sin(a) * v, rnd(0.08, 0.14), "#fff6b4"); }
    },
    // a dodge: dust kicked up at the feet; a perfect one leaves bright streaks where he was
    dodge(x, y, perfect = false) {
      if (!on()) return;
      const s = ps("steel");
      for (let i = 0; i < n(7); i++) s.spawn(K.DUST, x + rnd(-6, 10), y - rnd(0, 3), rnd(10, 70), rnd(-25, -5), rnd(0.4, 0.75), "#8a8098", rnd(2, 3.5));
      if (perfect) {
        for (let i = 0; i < n(8); i++) s.spawn(K.STREAK, x + rnd(-4, 14), y - rnd(8, 40), rnd(-260, -160), rnd(-10, 10), rnd(0.1, 0.18), "#c8f4ff");
        for (let i = 0; i < n(5); i++) s.spawn(K.STAR, x + rnd(-10, 16), y - rnd(10, 44), 0, rnd(-20, 0), rnd(0.3, 0.5), "#ffffff", rnd(1, 2));
      }
    },
    // the ultimate going off: a bloom of light and sparks from the hero outwards
    ult(x, y, el = "holy") {
      if (!on()) return;
      const E = EL[el] || EL.holy, s = ps(E.s);
      s.spawn(K.STAR, x, y, 0, 0, 0.5, "#ffffff", 7);
      for (let i = 0; i < n(28); i++) { const a = (i / 28) * Math.PI * 2, v = rnd(160, 320); s.spawn(K.SPARK, x, y, Math.cos(a) * v, Math.sin(a) * v * 0.6, rnd(0.4, 0.8)); }
      for (let i = 0; i < n(18); i++) { const a = Math.random() * Math.PI * 2, v = rnd(40, 140); s.spawn(K.MOTE, x, y, Math.cos(a) * v, Math.sin(a) * v - 40, rnd(0.6, 1.1), E.mote || E.star, rnd(0.8, 1.3)); }
      cap(s);
    },
  };
}
