// Keyboard + touch/mouse. Drag anywhere to steer, tap to jump, hold in the air to flip.
export class Input {
  constructor(target) {
    this.keys = new Set();
    this.jumpQ = 0;
    this.steerK = 0;
    this.ptr = null; // {id, x0, y0, ax, t0, inAir, moved}
    this.ptrSteer = 0;
    this.airborne = false;
    this.enabled = true;
    this.onPause = null;
    this.lastDevice = "keyboard";
    const block = ["ArrowLeft", "ArrowRight", "ArrowUp", "ArrowDown", "Space", "KeyA", "KeyD", "KeyW", "KeyS"];
    window.addEventListener("keydown", (e) => {
      if (block.includes(e.code)) e.preventDefault();
      if (e.repeat) return;
      this.keys.add(e.code);
      this.lastDevice = "keyboard";
      if (["Space", "ArrowUp", "KeyW"].includes(e.code)) this.jumpQ = 0.16;
      if ((e.code === "Escape" || e.code === "KeyP") && this.onPause) this.onPause();
    });
    window.addEventListener("keyup", (e) => { this.keys.delete(e.code); });
    window.addEventListener("blur", () => { this.keys.clear(); this.ptr = null; this.ptrSteer = 0; });

    target.addEventListener("pointerdown", (e) => {
      if (this.ptr) return;
      e.preventDefault();
      this.lastDevice = e.pointerType === "mouse" ? "mouse" : "touch";
      this.ptr = { id: e.pointerId, x0: e.clientX, y0: e.clientY, ax: e.clientX, t0: performance.now(), inAir: this.airborne, moved: 0 };
      try { target.setPointerCapture(e.pointerId); } catch (er) {}
    });
    target.addEventListener("pointermove", (e) => {
      const p = this.ptr;
      if (!p || p.id !== e.pointerId) return;
      const range = Math.max(40, Math.min(window.innerWidth, window.innerHeight) * 0.13);
      let dx = e.clientX - p.ax;
      if (Math.abs(dx) > range) { p.ax = e.clientX - Math.sign(dx) * range; dx = Math.sign(dx) * range; }
      p.moved = Math.max(p.moved, Math.hypot(e.clientX - p.x0, e.clientY - p.y0));
      this.ptrSteer = dx / range;
      // swipe up also jumps
      if (!p.swiped && p.y0 - e.clientY > range * 0.9 && performance.now() - p.t0 < 300) { p.swiped = true; if (!this.airborne) this.jumpQ = 0.16; }
    });
    const up = (e) => {
      const p = this.ptr;
      if (!p || p.id !== e.pointerId) return;
      const dt = performance.now() - p.t0;
      if (dt < 260 && p.moved < 14 && !p.inAir && !p.swiped) this.jumpQ = 0.16;
      this.ptr = null;
      this.ptrSteer = 0;
    };
    target.addEventListener("pointerup", up);
    target.addEventListener("pointercancel", up);
    target.addEventListener("contextmenu", (e) => e.preventDefault());
  }
  frame(dt, airborne) {
    this.airborne = airborne;
    const l = this.keys.has("ArrowLeft") || this.keys.has("KeyA");
    const r = this.keys.has("ArrowRight") || this.keys.has("KeyD");
    const kt = (r ? 1 : 0) - (l ? 1 : 0);
    this.steerK += (kt - this.steerK) * Math.min(1, dt * (kt === 0 ? 14 : 9));
    const steer = Math.max(-1, Math.min(1, this.steerK + this.ptrSteer));
    const jump = this.jumpQ > 0;
    this.jumpQ = Math.max(0, this.jumpQ - dt);
    const keyHold = this.keys.has("Space") || this.keys.has("ArrowUp") || this.keys.has("KeyW");
    const ptrHold = !!(this.ptr && (this.ptr.inAir || performance.now() - this.ptr.t0 > 0) && this.ptr.inAir);
    return { steer: this.enabled ? steer : 0, jump: this.enabled && jump, flipHold: this.enabled && (keyHold || ptrHold) };
  }
  consumeJump() { this.jumpQ = 0; }
  reset() { this.jumpQ = 0; this.steerK = 0; this.ptrSteer = 0; this.ptr = null; }
}
