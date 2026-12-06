// A rider that plays by itself: menu background, trailer capture and soak tests.
import { pathX, HALF_W } from "./track.js";
import { GRAV } from "./player.js";

const TAU = Math.PI * 2;
export class Autopilot {
  constructor() { this.holdUntil = 0; this.plan = null; this.t = 0; this.spinPlan = 0; this.style = 0; }
  drive(game, dt) {
    this.t += dt;
    const p = game.player, w = game.world;
    const out = { steer: 0, jump: false, flipHold: false };
    const look = Math.max(3, p.speed * 0.16);
    let tx = pathX(p.s + look);
    // head for the ramp if one is close
    for (const o of w.objects) {
      if (o.s < p.s) continue;
      if (o.s > p.s + 45) break;
      if (o.kind === "ramp" && o.alive) { tx = o.x; break; }
      if (o.kind === "power" && o.alive && o.s - p.s < 25) { tx = o.x; }
    }
    // dodge moving hazards: go behind them
    for (const o of w.dynamic) {
      if (!o.alive || o.state !== 1) continue;
      const ds = o.s - p.s;
      if (ds < -2 || ds > 60) continue;
      const tt = ds / Math.max(5, p.speed);
      const ox = o.x + o.dir * o.speed * tt;
      if (Math.abs(ox - tx) < 3.5) tx = Math.max(-HALF_W + 1, Math.min(HALF_W - 1, ox - o.dir * 5));
    }
    if (p.grounded) {
      const ff = (pathX(p.s + look + 2) - pathX(p.s + look)) / 2 * p.speed / 12.5;
      out.steer = Math.max(-1, Math.min(1, ff + (tx - p.x) * 0.7 - p.vx * 0.03));
      // hop logs
      for (const o of w.objects) {
        if (o.s < p.s) continue;
        if (o.s > p.s + 12) break;
        if (o.kind === "log" && o.alive && Math.abs(o.x - p.x) < o.r + 0.6) {
          const t = (o.s - p.s) / Math.max(5, p.speed);
          if (t < 0.24) out.jump = true;
        }
      }
      this.plan = null;
    } else {
      if (!this.plan && p.fromRamp) {
        // flight time from current state
        const T = (p.vrel + Math.sqrt(p.vrel * p.vrel + 2 * GRAV * Math.max(0, p.h))) / GRAV;
        const period = 0.72 / ((p.board && p.board.air) || 1);
        let n = Math.max(0, Math.floor((T - 0.3) / period));
        n = Math.min(n, 3);
        this.style++;
        const doSpin = this.style % 3 === 2 && T > 1.2;
        if (doSpin && n > 1) n -= 1;
        this.plan = { n, hold: n > 0 ? (n - 1) * period + 0.3 : 0, start: this.t, spin: doSpin ? (this.style % 2 ? 1 : -1) : 0 };
      }
      if (this.plan) {
        const e = this.t - this.plan.start;
        out.flipHold = e < this.plan.hold;
        if (this.plan.spin && e < 0.12) out.steer = this.plan.spin;
      }
    }
    return out;
  }
}
