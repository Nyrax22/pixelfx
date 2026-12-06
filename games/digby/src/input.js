// Keyboard (WASD, arrows, AZERTY by position) and a touch D-pad that follows your thumb.

const DIRS = {
  ArrowUp: [0, -1], KeyW: [0, -1], ArrowDown: [0, 1], KeyS: [0, 1],
  ArrowLeft: [-1, 0], KeyA: [-1, 0], ArrowRight: [1, 0], KeyD: [1, 0],
};

export class Input {
  constructor() {
    this.held = [];          // codes in press order
    this.touchDir = null;
    this.handlers = {};
    this.touchUsed = false;
    addEventListener("keydown", (e) => this.down(e), { passive: false });
    addEventListener("keyup", (e) => this.up(e));
    addEventListener("blur", () => this.clear());
    document.addEventListener("visibilitychange", () => { if (document.hidden) this.clear(); });
  }
  on(name, fn) { this.handlers[name] = fn; }
  emit(name, arg) { this.handlers[name] && this.handlers[name](arg); }
  down(e) {
    if (["ArrowUp", "ArrowDown", "ArrowLeft", "ArrowRight", "Space"].includes(e.code)) e.preventDefault();
    if (e.target && (e.target.tagName === "INPUT")) return;
    if (e.repeat && !DIRS[e.code]) return;
    if (DIRS[e.code]) {
      if (!this.held.includes(e.code)) this.held.push(e.code);
      if (e.code === "ArrowUp" || e.code === "KeyW") this.emit("up");
      return;
    }
    if (e.code === "KeyE" || e.code === "Enter" || e.code === "Space") this.emit("act");
    else if (e.code === "Escape" || e.code === "KeyP") this.emit("pause");
    else if (/^Digit[1-5]$/.test(e.code) || /^Numpad[1-5]$/.test(e.code)) this.emit("gadget", +e.code.slice(-1) - 1);
  }
  up(e) { this.held = this.held.filter((c) => c !== e.code); }
  clear() { this.held = []; this.touchDir = null; }
  get dir() {
    if (this.touchDir) return this.touchDir;
    for (let i = this.held.length - 1; i >= 0; i--) { const d = DIRS[this.held[i]]; if (d) return d; }
    return null;
  }
  bindTouch(dpad, actBtn) {
    let id = null;
    const fromEvent = (e) => {
      const r = dpad.getBoundingClientRect();
      const dx = e.clientX - (r.left + r.width / 2), dy = e.clientY - (r.top + r.height / 2);
      if (Math.hypot(dx, dy) < r.width * 0.12) return null;
      return Math.abs(dx) > Math.abs(dy) ? [Math.sign(dx), 0] : [0, Math.sign(dy)];
    };
    const mark = () => {
      dpad.querySelectorAll(".dp").forEach((b) => b.classList.toggle("on", !!this.touchDir && +b.dataset.dx === this.touchDir[0] && +b.dataset.dy === this.touchDir[1]));
    };
    dpad.addEventListener("pointerdown", (e) => {
      e.preventDefault(); id = e.pointerId; this.touchUsed = true;
      dpad.setPointerCapture(e.pointerId);
      const d = fromEvent(e);
      if (d && d[1] === -1) this.emit("up");
      this.touchDir = d; mark();
    });
    dpad.addEventListener("pointermove", (e) => {
      if (e.pointerId !== id) return;
      const d = fromEvent(e);
      if (d && d[1] === -1 && !(this.touchDir && this.touchDir[1] === -1)) this.emit("up");
      this.touchDir = d; mark();
    });
    const end = (e) => { if (e.pointerId !== id) return; id = null; this.touchDir = null; mark(); };
    dpad.addEventListener("pointerup", end);
    dpad.addEventListener("pointercancel", end);
    actBtn.addEventListener("pointerdown", (e) => { e.preventDefault(); this.emit("act"); });
  }
}
