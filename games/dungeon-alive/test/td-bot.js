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
    // a so-so player at the controls of the beast: chase the nearest intruder on its floor and bite
    if (skill > 0) {
      const b = run.beast, In = (run.input = run.input ?? {});
      In.left = In.right = false;
      if (b && b.deadT <= 0) {
        const near = run.advs.filter((x) => !x.dead && !x.out).map((x) => [x, T.advPos(x)]).sort((p, q) => Math.hypot(p[1][0] - b.x, (p[1][1] - b.y) * 3) - Math.hypot(q[1][0] - b.x, (q[1][1] - b.y) * 3))[0];
        if (near) {
          const [ax, ay] = near[1], dx = ax - b.x;
          if (Math.abs(ay - b.y) < 24) { if (Math.abs(dx) > 14) { In.right = dx > 0; In.left = dx < 0; } else { b.face = dx > 0 ? 1 : -1; if (guard % 6 === 0) In.atkP = true; } if (guard % 90 === 0) { In.grabP = true; } if (b.held && guard % 90 === 20) { In.grabP = true; In.aimX = b.x + b.face * 60; In.aimY = b.y - 30; } }
          else { const up = ay < b.y; In.right = (up ? -1 : 1) * (b.x < 320 ? -1 : 1) > 0; In.left = !In.right; }
          if (guard % 70 === 0) In.dashP = true;
        }
      }
    }
    if (skill > 0 && run.rage >= run.rageNeed) T.awaken(run);
    if (skill > 0 && run.cd.rockfall <= 0 && guard % 15 === 0) { const a = run.advs.filter((x) => !x.dead && !x.out && !x.fly)[3]; if (a) T.cast(run, "rockfall", ...T.advPos(a)); }
    if (skill > 0 && run.cd.roll <= 0 && guard % 15 === 0) { const a = run.advs.filter((x) => !x.dead && !x.out && !x.fly)[5]; if (a) T.cast(run, "roll", ...T.advPos(a)); }
  }
  return { run, t };
}
