// Three missions at a time; finishing them pays coins and raises your rank (score multiplier).
import { MISSION_TYPES } from "./data.js";
import { save, persist } from "./save.js";

function make(level, exclude) {
  const pool = MISSION_TYPES.filter((t) => !exclude.includes(t.id));
  const t = pool[Math.floor(Math.random() * pool.length)];
  const lv = Math.min(level, t.base.length - 1);
  return { id: t.id, target: t.base[lv], progress: 0, done: false, level: lv, reward: 150 + lv * 120 };
}

export const missions = {
  ensure() {
    if (!Array.isArray(save.missions) || save.missions.length !== 3) {
      save.missions = [];
      for (let i = 0; i < 3; i++) save.missions.push(make(Math.max(0, save.rank - 1), save.missions.map((m) => m.id)));
    }
    if (save.missionStars === undefined) save.missionStars = 0;
  },
  list() { this.ensure(); return save.missions; },
  text(m) { return MISSION_TYPES.find((t) => t.id === m.id).text(m.target); },
  beginRun() {
    this.ensure();
    this.newly = [];
    for (const m of save.missions) {
      const t = MISSION_TYPES.find((x) => x.id === m.id);
      if (t.run && !m.done) m.progress = 0;
    }
  },
  // value: amount to add, or the run's running value when absolute=true
  track(id, value, absolute = false) {
    if (!save.missions) return;
    for (const m of save.missions) {
      if (m.id !== id || m.done) continue;
      const t = MISSION_TYPES.find((x) => x.id === id);
      if (absolute || t.run) m.progress = Math.max(m.progress, value);
      else m.progress += value;
      if (m.progress >= m.target) {
        m.progress = m.target; m.done = true;
        this.newly.push(m);
        if (this.onComplete) this.onComplete(m);
      }
    }
  },
  // pay out finished missions and replace them; returns the list that finished this run
  endRun() {
    this.ensure();
    const finished = [];
    save.missions = save.missions.map((m) => {
      if (!m.done) return m;
      finished.push(m);
      save.coins += m.reward;
      save.missionStars++;
      if (save.missionStars >= 3) { save.missionStars = 0; save.rank++; finished.rankUp = save.rank; }
      return null;
    });
    const keep = save.missions.filter(Boolean).map((m) => m.id);
    save.missions = save.missions.map((m) => m || (() => { const n = make(save.rank - 1 + Math.floor(Math.random() * 2), keep); keep.push(n.id); return n; })());
    // partial progress on run missions doesn't carry over
    for (const m of save.missions) { const t = MISSION_TYPES.find((x) => x.id === m.id); if (t.run && !m.done) m.progress = 0; }
    persist();
    return finished;
  },
};
