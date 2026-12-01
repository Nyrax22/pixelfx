// A rough player for the horde: takes new traps early, then upgrades, places on free spots in order,
// throws people now and then, drops rocks and wakes the dungeon when it can.
import * as T from "../src/td.js";
export { T };
const PREF = ["arrow", "flame", "tesla", "spike", "nest"];
export function play(seed, { skill = 1 } = {}) {
  const run = T.newRun(seed);
  let t = 0, guard = 0;
  const dt = 1 / 30;
  while (run.phase !== "end" && t < 900) {
    guard++;
    if (run.phase === "levelup") {
      const o = run.offer;
      let i = o.findIndex((c) => c.kind === "build" && T.freeSpots(run).length > 3);
      if (i < 0) i = o.findIndex((c) => c.kind === "up");
      if (i < 0) i = 0;
      T.choose(run, i);
      continue;
    }
    if (run.phase === "place") { T.place(run, T.freeSpots(run)[0].i); continue; }
    T.step(run, dt); t += dt;
    run.events.length = 0;
    if (skill > 0 && guard % 40 === 0 && run.cd.grab <= 0) {
      const a = run.advs.find((x) => !x.dead && !x.out && !x.fly && x.scale <= 1);
      if (a && T.grab(run, a.id).ok) { const [x, y] = T.advPos(a); T.holdAt(run, x, y - 24); T.fling(run, (seed + guard) % 2 ? 420 : -420, -160); }
    }
    if (skill > 0 && run.rage >= run.rageNeed) T.awaken(run);
    if (skill > 0 && run.cd.rockfall <= 0 && guard % 15 === 0) { const a = run.advs.filter((x) => !x.dead && !x.out && !x.fly)[3]; if (a) T.cast(run, "rockfall", ...T.advPos(a)); }
    if (skill > 0 && run.cd.roll <= 0 && guard % 15 === 0) { const a = run.advs.filter((x) => !x.dead && !x.out && !x.fly)[5]; if (a) T.cast(run, "roll", ...T.advPos(a)); }
  }
  return { run, t };
}
