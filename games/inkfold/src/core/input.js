// Keyboard, gamepad and touch, all feeding the same buffered actions.
const KEYS = { KeyJ: 'attack', KeyZ: 'attack', KeyK: 'dodge', KeyX: 'dodge', Space: 'dodge', KeyL: 'fold', KeyF: 'fold', ShiftLeft: 'fold', KeyU: 's1', Digit1: 's1', KeyI: 's2', Digit2: 's2', KeyO: 'ult', Digit3: 'ult', KeyH: 'potion', KeyR: 'potion', KeyE: 'use', Enter: 'use', KeyQ: 'swap', Tab: 'swap', Escape: 'pause', KeyM: 'map', KeyB: 'bag', KeyC: 'party', KeyV: 'quests' };
const PAD = { 0: 'dodge', 1: 's2', 2: 'attack', 3: 's1', 4: 'swap', 5: 'fold', 6: 'potion', 7: 'ult', 9: 'pause', 8: 'map' };
class Input {
  constructor() { this.x = 0; this.z = 0; this.stick = [0, 0]; this.keys = new Set(); this.buf = {}; this.held = {}; this.now = 0; this.device = 'touch' in window || navigator.maxTouchPoints > 0 ? 'touch' : 'key'; this.enabled = true; this.padPrev = []; this.any = null; this.onDevice = null; }
  init(canvas) {
    addEventListener('keydown', (e) => { if (e.target.tagName === 'INPUT') return; if (e.code === 'Tab' || e.code === 'Space' || e.code.startsWith('Arrow')) e.preventDefault(); if (e.repeat) return; this.setDevice('key'); this.any?.(); if (this.hook?.('key', e.code)) return; this.keys.add(e.code); const a = KEYS[e.code]; if (a) this.press(a); });
    addEventListener('keyup', (e) => { this.keys.delete(e.code); const a = KEYS[e.code]; if (a) this.held[a] = false; }); addEventListener('blur', () => { this.keys.clear(); this.held = {}; this.stick = [0, 0]; });
    addEventListener('mousedown', () => this.any?.()); addEventListener('mouseup', () => { this.held.attack = false; this.held.dodge = false; }); addEventListener('contextmenu', (e) => e.preventDefault()); addEventListener('touchstart', () => { this.setDevice('touch'); this.any?.(); }, { passive: true, capture: true }); void canvas;
  }
  setDevice(d) { if (this.device !== d) { this.device = d; this.onDevice?.(d); } }
  press(a) { this.buf[a] = this.now; this.held[a] = true; } release(a) { this.held[a] = false; }
  // True once if the action was pressed within the last `win` seconds.
  take(a, win = 0.22) { const t = this.buf[a]; if (t !== undefined && this.now - t <= win) { delete this.buf[a]; return true; } return false; }
  peek(a, win = 0.22) { const t = this.buf[a]; return t !== undefined && this.now - t <= win; }
  clear() { this.buf = {}; this.held = {}; }
  update(dt) {
    this.now += dt; let x = this.stick[0], z = this.stick[1]; const k = this.keys; if (k.has('KeyA') || k.has('ArrowLeft')) x -= 1; if (k.has('KeyD') || k.has('ArrowRight')) x += 1; if (k.has('KeyW') || k.has('ArrowUp')) z -= 1; if (k.has('KeyS') || k.has('ArrowDown')) z += 1;
    const pads = navigator.getGamepads?.() || []; for (const p of pads) { if (!p || !p.connected) continue; const ax = p.axes[0] || 0, az = p.axes[1] || 0; if (Math.hypot(ax, az) > 0.22) { x += ax; z += az; this.setDevice('pad'); } p.buttons.forEach((b, i) => { const a = PAD[i]; if (b.pressed && !this.padPrev[i]) { this.setDevice('pad'); this.any?.(); if (!this.hook?.('pad', i)) { if (a) this.press(a); if (i === 0) this.press('use'); } } else if (!b.pressed && this.padPrev[i] && a) this.held[a] = false; this.padPrev[i] = b.pressed; }); if (p.buttons[12]?.pressed) z -= 1; if (p.buttons[13]?.pressed) z += 1; if (p.buttons[14]?.pressed) x -= 1; if (p.buttons[15]?.pressed) x += 1; break; }
    const l = Math.hypot(x, z); if (l > 1) { x /= l; z /= l; } this.x = this.enabled ? x : 0; this.z = this.enabled ? z : 0;
  }
}
export const input = new Input();
