import { sdk } from "./sdk.js";

const KEY = "powderpanic_save_v1";
function defaultQuality() {
  try {
    const touch = matchMedia("(pointer: coarse)").matches;
    const small = Math.min(screen.width, screen.height) < 820;
    return touch || small ? "medium" : "high";
  } catch (e) { return "high"; }
}
const defaults = () => ({
  coins: 0, best: 0, bestDist: 0, runs: 0,
  rider: "rookie", board: "plank",
  owned: { rider: ["rookie"], board: ["plank"] },
  up: { magnet: 0, shield: 0, rocket: 0, start: 0 },
  missions: null, rank: 1,
  music: true, sfx: true, quality: defaultQuality(),
  tutorial: true,
  totals: { dist: 0, coins: 0, flips: 0, snowmen: 0 },
});

export const save = defaults();

export function loadSave() {
  try {
    const raw = sdk.getItem(KEY);
    if (raw) {
      const d = JSON.parse(raw);
      Object.assign(save, defaults(), d);
      save.owned = Object.assign(defaults().owned, d.owned || {});
      save.up = Object.assign(defaults().up, d.up || {});
      save.totals = Object.assign(defaults().totals, d.totals || {});
    }
  } catch (e) { /* fresh save */ }
}
let pending = null;
export function persist() {
  clearTimeout(pending);
  pending = setTimeout(() => { try { sdk.setItem(KEY, JSON.stringify(save)); } catch (e) {} }, 50);
}
