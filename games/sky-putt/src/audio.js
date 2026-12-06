// Synthesised sound effects and a small generative soundtrack (Web Audio).
let ctx = null, master = null, sfxBus = null, musicBus = null, noiseBuf = null;
let sfxOn = true, musicOn = true, muted = false;
let music = null;

function ensure() {
  if (ctx) return ctx;
  const AC = window.AudioContext || window.webkitAudioContext;
  if (!AC) return null;
  ctx = new AC();
  master = ctx.createGain(); master.gain.value = 0.9; master.connect(ctx.destination);
  const comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -14; comp.ratio.value = 4;
  comp.connect(master);
  sfxBus = ctx.createGain(); sfxBus.gain.value = sfxOn ? 1 : 0; sfxBus.connect(comp);
  musicBus = ctx.createGain(); musicBus.gain.value = musicOn ? 0.5 : 0; musicBus.connect(comp);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate * 1.5, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  return ctx;
}

export const Audio = {
  unlock() {
    const c = ensure();
    if (c && c.state === 'suspended') c.resume().catch(() => {});
  },
  setSfx(on) { sfxOn = on; if (sfxBus) sfxBus.gain.value = on ? 1 : 0; },
  setMusic(on) { musicOn = on; if (musicBus) musicBus.gain.setTargetAtTime(on ? 0.5 : 0, ctx.currentTime, 0.1); },
  setMuted(m) { muted = m; if (master) master.gain.setTargetAtTime(m ? 0 : 0.9, ctx.currentTime, 0.05); },
  suspend() { if (ctx && ctx.state === 'running') ctx.suspend().catch(() => {}); },
  resume() { if (ctx && ctx.state === 'suspended' && !muted) ctx.resume().catch(() => {}); },
  play(name, v = 1) {
    if (!ctx || !sfxOn || muted) return;
    const f = SFX[name];
    if (f) try { f(Math.max(0, Math.min(1.5, v))); } catch (e) { /* ignore */ }
  },
  startMusic(theme) { if (!ctx) return; if (music) music.stop(); music = new Music(theme); music.start(); },
  stopMusic() { if (music) music.stop(); music = null; },
};

function env(g, t, a, peak, d, end = 0.0001) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + a);
  g.gain.exponentialRampToValueAtTime(end, t + a + d);
}
function osc(type, freq, t, dur, peak, out = sfxBus, a = 0.004) {
  const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq, t);
  const g = ctx.createGain(); env(g, t, a, peak, dur);
  o.connect(g); g.connect(out); o.start(t); o.stop(t + a + dur + 0.05);
  return o;
}
function noise(t, dur, peak, type, f, q = 1, out = sfxBus) {
  const s = ctx.createBufferSource(); s.buffer = noiseBuf;
  const fl = ctx.createBiquadFilter(); fl.type = type; fl.frequency.setValueAtTime(f, t); fl.Q.value = q;
  const g = ctx.createGain(); env(g, t, 0.003, peak, dur);
  s.connect(fl); fl.connect(g); g.connect(out);
  s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.05);
  return fl;
}
const SFX = {
  putt(v) {
    const t = ctx.currentTime;
    osc('sine', 900 + v * 500, t, 0.07, 0.5 * (0.4 + v));
    osc('triangle', 2400, t, 0.02, 0.15 * (0.4 + v));
    noise(t, 0.05, 0.3 * (0.3 + v), 'bandpass', 3000, 2);
  },
  wall(v) {
    const t = ctx.currentTime;
    const a = Math.min(1, v / 6);
    if (a < 0.05) return;
    osc('sine', 420 + Math.random() * 80, t, 0.08, 0.45 * a);
    osc('square', 210, t, 0.03, 0.06 * a);
    noise(t, 0.04, 0.25 * a, 'bandpass', 1800, 3);
  },
  bumper(v) {
    const t = ctx.currentTime;
    const o = osc('sine', 280, t, 0.28, 0.5);
    o.frequency.exponentialRampToValueAtTime(820, t + 0.12);
    o.frequency.exponentialRampToValueAtTime(520, t + 0.28);
    osc('triangle', 1200, t, 0.06, 0.15);
  },
  spinner(v) { SFX.wall(v * 1.3); osc('triangle', 160, ctx.currentTime, 0.1, 0.2 * Math.min(1, v / 5)); },
  slider(v) { SFX.wall(v); },
  windmill(v) { SFX.wall(v); osc('sine', 140, ctx.currentTime, 0.15, 0.25); },
  land(v) {
    const a = Math.min(1, v / 5);
    if (a < 0.08) return;
    const t = ctx.currentTime;
    osc('sine', 140, t, 0.12, 0.5 * a);
    noise(t, 0.06, 0.2 * a, 'lowpass', 600);
  },
  cup() {
    const t = ctx.currentTime;
    const o = osc('sine', 600, t, 0.22, 0.5);
    o.frequency.exponentialRampToValueAtTime(140, t + 0.2);
    for (let k = 0; k < 3; k++) osc('triangle', 1500 - k * 200, t + 0.18 + k * 0.06, 0.05, 0.12);
  },
  coin() {
    const t = ctx.currentTime;
    osc('square', 1318, t, 0.07, 0.12);
    osc('square', 1760, t + 0.07, 0.18, 0.12);
    osc('sine', 3520, t + 0.07, 0.15, 0.06);
  },
  splash() {
    const t = ctx.currentTime;
    const f = noise(t, 0.6, 0.5, 'lowpass', 3000, 1);
    f.frequency.exponentialRampToValueAtTime(300, t + 0.5);
    osc('sine', 300, t, 0.15, 0.3).frequency.exponentialRampToValueAtTime(90, t + 0.15);
  },
  sizzle() {
    const t = ctx.currentTime;
    noise(t, 0.8, 0.4, 'highpass', 3500, 0.7);
    osc('sawtooth', 90, t, 0.4, 0.12);
  },
  fall() {
    const t = ctx.currentTime;
    const o = osc('sine', 1100, t, 0.7, 0.25, sfxBus, 0.02);
    o.frequency.exponentialRampToValueAtTime(160, t + 0.7);
  },
  poof() {
    const t = ctx.currentTime;
    noise(t, 0.3, 0.35, 'bandpass', 900, 0.8);
    osc('sine', 500, t, 0.2, 0.2).frequency.exponentialRampToValueAtTime(900, t + 0.2);
  },
  click() { const t = ctx.currentTime; osc('sine', 660, t, 0.05, 0.25); osc('triangle', 1320, t, 0.03, 0.08); },
  back() { const t = ctx.currentTime; osc('sine', 520, t, 0.06, 0.22); osc('sine', 390, t + 0.05, 0.06, 0.2); },
  buy() { const t = ctx.currentTime; [784, 988, 1175, 1568].forEach((f, k) => osc('square', f, t + k * 0.06, 0.12, 0.08)); },
  deny() { const t = ctx.currentTime; osc('square', 180, t, 0.12, 0.12); osc('square', 150, t + 0.1, 0.15, 0.12); },
  whoosh() {
    const t = ctx.currentTime;
    const f = noise(t, 0.5, 0.25, 'bandpass', 400, 1.5);
    f.frequency.exponentialRampToValueAtTime(2400, t + 0.45);
  },
  fanfare(v) {
    // v: 0 = par, 1 = birdie, 2 = eagle, 3 = hole in one
    const t = ctx.currentTime;
    const notes = v >= 3 ? [523, 659, 784, 1047, 1319, 1568] : v >= 2 ? [523, 659, 784, 1047, 1319] : v >= 1 ? [523, 659, 784, 1047] : [523, 659, 784];
    notes.forEach((f, k) => {
      osc('triangle', f, t + k * 0.09, 0.35, 0.18);
      osc('sine', f * 2, t + k * 0.09, 0.2, 0.05);
    });
    if (v >= 2) noise(t + notes.length * 0.09, 0.6, 0.12, 'highpass', 6000);
  },
  sad() { const t = ctx.currentTime; [392, 370, 349].forEach((f, k) => osc('triangle', f, t + k * 0.16, 0.3, 0.14)); },
  tick() { const t = ctx.currentTime; osc('sine', 1800, t, 0.015, 0.06); },
};

const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);

class Music {
  constructor(theme) { this.m = theme.music; this.timer = null; this.step = 0; this.next = 0; this.running = false; this.r = 1; }
  rand() { this.r = (this.r * 16807) % 2147483647; return this.r / 2147483647; }
  start() {
    this.running = true;
    this.next = ctx.currentTime + 0.1;
    const tick = () => {
      if (!this.running) return;
      while (this.next < ctx.currentTime + 0.25) { this.play(this.step, this.next); this.step++; this.next += 60 / this.m.tempo / 2; }
      this.timer = setTimeout(tick, 60);
    };
    tick();
  }
  stop() { this.running = false; clearTimeout(this.timer); }
  play(step, t) {
    const { root, scale, chords } = this.m;
    const bar = Math.floor(step / 8) % chords.length;
    const chord = chords[bar];
    const pos = step % 8;
    if (pos === 0) {
      // soft pad
      for (const n of chord) {
        const o = ctx.createOscillator(); o.type = 'triangle'; o.frequency.value = mtof(root - 12 + n);
        const o2 = ctx.createOscillator(); o2.type = 'sine'; o2.frequency.value = mtof(root + n) * 1.003;
        const g = ctx.createGain();
        const dur = (60 / this.m.tempo) * 4;
        g.gain.setValueAtTime(0.0001, t); g.gain.linearRampToValueAtTime(0.045, t + 0.4); g.gain.linearRampToValueAtTime(0.0001, t + dur);
        const f = ctx.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 1400;
        o.connect(f); o2.connect(f); f.connect(g); g.connect(musicBus);
        o.start(t); o2.start(t); o.stop(t + dur + 0.1); o2.stop(t + dur + 0.1);
      }
      // bass
      const b = ctx.createOscillator(); b.type = 'sine'; b.frequency.value = mtof(root - 24 + chord[0]);
      const bg = ctx.createGain(); bg.gain.setValueAtTime(0.0001, t); bg.gain.exponentialRampToValueAtTime(0.16, t + 0.02); bg.gain.exponentialRampToValueAtTime(0.0001, t + 0.9);
      b.connect(bg); bg.connect(musicBus); b.start(t); b.stop(t + 1);
    }
    if (pos === 4) {
      const b = ctx.createOscillator(); b.type = 'sine'; b.frequency.value = mtof(root - 24 + chord[0] + 7);
      const bg = ctx.createGain(); bg.gain.setValueAtTime(0.0001, t); bg.gain.exponentialRampToValueAtTime(0.1, t + 0.02); bg.gain.exponentialRampToValueAtTime(0.0001, t + 0.6);
      b.connect(bg); bg.connect(musicBus); b.start(t); b.stop(t + 0.7);
    }
    // pluck melody (sparse, pentatonic)
    if (this.rand() < (pos % 2 === 0 ? 0.55 : 0.25)) {
      const deg = scale[Math.floor(this.rand() * scale.length)];
      const oct = this.rand() < 0.3 ? 12 : 0;
      const f = mtof(root + deg + oct);
      const o = ctx.createOscillator(); o.type = 'sine'; o.frequency.value = f;
      const o2 = ctx.createOscillator(); o2.type = 'triangle'; o2.frequency.value = f * 2;
      const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.09, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.5);
      const g2 = ctx.createGain(); g2.gain.value = 0.25;
      o.connect(g); o2.connect(g2); g2.connect(g); g.connect(musicBus);
      o.start(t); o2.start(t); o.stop(t + 0.55); o2.stop(t + 0.55);
    }
    // soft shaker
    if (pos % 2 === 1) {
      const s = ctx.createBufferSource(); s.buffer = noiseBuf;
      const f = ctx.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 7000;
      const g = ctx.createGain(); g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(0.025, t + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.06);
      s.connect(f); f.connect(g); g.connect(musicBus); s.start(t, Math.random()); s.stop(t + 0.08);
    }
  }
}
