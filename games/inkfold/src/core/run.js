// Tiny coroutine scheduler. A script is a generator: yield seconds to wait, a function to wait until it
// returns true, another generator to run it first, or nothing to wait one frame.
export class Script {
  constructor(gen) { this.stack = [gen]; this.wait = 0; this.until = null; this.done = false; }
  update(dt) {
    if (this.done) return; this.wait -= dt; let guard = 0;
    while (!this.done && guard++ < 50) {
      if (this.wait > 0) return; if (this.until) { if (!this.until()) { this.wait = 0; return; } this.until = null; this.wait = 0; }
      const r = this.stack[this.stack.length - 1].next(); if (r.done) { this.stack.pop(); if (!this.stack.length) { this.done = true; return; } continue; }
      const v = r.value; if (v === undefined) { this.wait = 0; return; } if (typeof v === 'number') this.wait += v; else if (typeof v === 'function') { this.until = v; this.wait = 0; } else if (v && v.next) this.stack.push(v);
    }
  }
  stop() { this.done = true; for (const g of this.stack.reverse()) try { g.return(); } catch { /* already finished */ } }
}
export class Runner { constructor() { this.list = []; } start(gen) { const s = new Script(gen); this.list.push(s); return s; } update(dt) { for (const s of this.list) s.update(dt); this.list = this.list.filter((s) => !s.done); } clear() { for (const s of this.list) s.stop(); this.list = []; } }
