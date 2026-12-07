// Synthesized sound effects and a little island drum-and-marimba loop. No audio files to load.
"use strict";

const Sfx = {
  ctx: null, master: null, sfxGain: null, musGain: null, on: true, musicOn: true, last: {}, noiseBuf: null,
  music: null, paused: false,
  init() {
    if (this.ctx) { if (this.ctx.state === "suspended") this.ctx.resume().catch(() => {}); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    try { this.ctx = new AC(); } catch (e) { return; }
    const c = this.ctx;
    this.master = c.createGain(); this.master.gain.value = 0.8; this.master.connect(c.destination);
    const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4; comp.connect(this.master);
    this.sfxGain = c.createGain(); this.sfxGain.gain.value = this.on ? 0.55 : 0; this.sfxGain.connect(comp);
    this.musGain = c.createGain(); this.musGain.gain.value = this.musicOn ? 0.32 : 0; this.musGain.connect(comp);
    const len = c.sampleRate * 0.5; this.noiseBuf = c.createBuffer(1, len, c.sampleRate);
    const d = this.noiseBuf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
  },
  setSound(on) { this.on = on; if (this.sfxGain) this.sfxGain.gain.value = on ? 0.55 : 0; },
  setMusic(on) { this.musicOn = on; if (this.musGain) this.musGain.gain.value = on ? 0.32 : 0; },
  pauseAll(p) { this.paused = p; if (!this.ctx) return; if (p) this.ctx.suspend().catch(() => {}); else this.ctx.resume().catch(() => {}); },
  tone(freq, dur, type = "sine", vol = 0.3, slide = 0, delay = 0, dest) {
    const c = this.ctx, t = c.currentTime + delay;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq * slide), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest || this.sfxGain); o.start(t); o.stop(t + dur + 0.02);
  },
  noise(dur, freq = 1200, q = 1, vol = 0.3, type = "bandpass", delay = 0, slide = 0, dest) {
    const c = this.ctx, t = c.currentTime + delay;
    const s = c.createBufferSource(); s.buffer = this.noiseBuf;
    const f = c.createBiquadFilter(); f.type = type; f.frequency.setValueAtTime(freq, t); f.Q.value = q;
    if (slide) f.frequency.exponentialRampToValueAtTime(Math.max(40, freq * slide), t + dur);
    const g = c.createGain(); g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(dest || this.sfxGain); s.start(t); s.stop(t + dur + 0.02);
  },
  play(name, a, b) {
    if (!this.ctx || !this.on || this.paused) return;
    const now = this.ctx.currentTime;
    const gap = { wall: 0.05, spin: 0.035, rubber: 0.04, bumper: 0.03, coin: 0.05, flip: 0.02 }[name] || 0.015;
    if (now - (this.last[name] || 0) < gap) return;
    this.last[name] = now;
    const P = [262, 294, 330, 392, 440, 523, 587, 659, 784, 880];
    switch (name) {
      case "flip": this.noise(0.05, 2400, 2, 0.22, "bandpass"); this.tone(110, 0.06, "square", 0.08, 0.6); break;
      case "bumper": { const f = 300 + (a || 284) * 0.6; this.tone(f, 0.18, "sine", 0.4, 0.55); this.tone(f * 2.01, 0.08, "triangle", 0.12, 0.7); this.noise(0.04, 3000, 1, 0.15); break; }
      case "sling": this.tone(520, 0.08, "square", 0.12, 0.5); this.noise(0.06, 1800, 3, 0.2); break;
      case "rubber": this.tone(700, 0.05, "triangle", 0.1, 0.7); break;
      case "wall": this.noise(0.05, 500 + Math.min(1500, a || 0), 1.5, Math.min(0.22, (a || 300) / 4000)); break;
      case "target": this.tone(180, 0.09, "square", 0.14, 0.6); this.noise(0.08, 900, 4, 0.25); break;
      case "standup": this.tone(620, 0.08, "triangle", 0.2, 1.3); break;
      case "bank": [0, 2, 4, 7].forEach((n, i) => this.tone(P[n + 2], 0.18, "triangle", 0.18, 1, i * 0.06)); break;
      case "lane": this.tone(P[(a || 0) + 4], 0.16, "sine", 0.22); this.tone(P[(a || 0) + 4] * 2, 0.08, "sine", 0.06); break;
      case "tiki": [0, 2, 4, 5, 7, 9].forEach((n, i) => this.tone(P[n], 0.2, "triangle", 0.2, 1, i * 0.05)); this.noise(0.3, 6000, 0.5, 0.06, "highpass", 0.1); break;
      case "skill": [4, 7, 9].forEach((n, i) => this.tone(P[n] * 1.5, 0.25, "sine", 0.2, 1, i * 0.08)); break;
      case "spin": this.tone(1500, 0.025, "square", 0.04, 0.8); break;
      case "saucer": this.tone(300, 0.3, "sine", 0.3, 0.3); this.noise(0.2, 400, 2, 0.15, "lowpass"); break;
      case "eject": this.noise(0.15, 300, 1, 0.3, "lowpass", 0, 3); this.tone(90, 0.12, "sine", 0.3, 2); break;
      case "launch": this.noise(0.35, 300, 0.8, 0.3, "bandpass", 0, 6); this.tone(80, 0.2, "sine", 0.3, 2.5); break;
      case "drain": this.tone(392, 0.5, "triangle", 0.2, 0.35); this.tone(196, 0.6, "sine", 0.2, 0.4, 0.12); break;
      case "save": [7, 4, 9].forEach((n, i) => this.tone(P[n], 0.16, "sine", 0.2, 1, i * 0.07)); break;
      case "coin": this.tone(1320, 0.07, "square", 0.07); this.tone(1760, 0.12, "square", 0.07, 1, 0.06); break;
      case "multiball": [0, 4, 7, 9, 7, 9].forEach((n, i) => this.tone(P[n] * 0.5, 0.22, "sawtooth", 0.1, 1, i * 0.08)); this.drum(0.3, 0); this.drum(0.3, 0.24); break;
      case "jackpot": [0, 2, 4, 7, 9].forEach((n, i) => { this.tone(P[n], 0.3, "triangle", 0.2, 1, i * 0.07); this.tone(P[n] * 2, 0.2, "sine", 0.08, 1, i * 0.07); }); break;
      case "fire": this.noise(0.4, 800, 0.7, 0.25, "bandpass", 0, 3); break;
      case "boom": this.noise(0.5, 200, 0.5, 0.45, "lowpass", 0, 0.3); this.tone(60, 0.4, "sine", 0.4, 0.5); break;
      case "bosshit": this.tone(90, 0.25, "sine", 0.45, 0.5); this.noise(0.12, 600, 1, 0.3, "lowpass"); break;
      case "roar": this.tone(70, 0.8, "sawtooth", 0.18, 0.6); this.noise(0.8, 300, 1, 0.25, "lowpass", 0, 0.5); break;
      case "bossdie": this.drum(0.6, 0); [9, 7, 4, 2, 0].forEach((n, i) => this.tone(P[n] * 0.5, 0.35, "sawtooth", 0.1, 1, 0.1 + i * 0.09)); this.noise(1.2, 400, 0.6, 0.4, "lowpass", 0, 0.2); break;
      case "quake": this.noise(0.7, 120, 0.6, 0.45, "lowpass"); this.tone(45, 0.6, "sine", 0.3, 0.8); break;
      case "throw": case "spit": this.noise(0.25, 700, 1, 0.25, "bandpass", 0, 0.4); break;
      case "sizzle": this.noise(0.6, 4000, 0.5, 0.18, "highpass"); break;
      case "shield": this.tone(880, 0.5, "sine", 0.12, 1.5); this.tone(660, 0.5, "sine", 0.1, 1.5, 0.05); break;
      case "shatter": this.noise(0.4, 5000, 0.6, 0.3, "highpass"); [9, 8, 7].forEach((n, i) => this.tone(P[n] * 2, 0.1, "triangle", 0.1, 1, i * 0.04)); break;
      case "wave": this.noise(1.0, 600, 0.4, 0.2, "lowpass", 0, 2); break;
      case "clink": this.tone(1800, 0.06, "triangle", 0.12); break;
      case "pop": this.tone(400, 0.12, "sine", 0.3, 2); this.noise(0.08, 2000, 1, 0.2); break;
      case "kick": case "magnet": this.tone(150, 0.2, "square", 0.15, 3); this.noise(0.2, 800, 1, 0.2, "bandpass", 0, 3); break;
      case "nudge": this.noise(0.12, 200, 1, 0.3, "lowpass"); break;
      case "reset": this.tone(240, 0.06, "square", 0.08); this.tone(240, 0.06, "square", 0.08, 1, 0.07); break;
      case "clear": [0, 4, 7, 12].forEach((n, i) => this.tone(P[Math.min(9, n)] || 1046, 0.3, "triangle", 0.2, 1, i * 0.1)); this.drum(0.4, 0); break;
      case "fail": [7, 4, 2, 0].forEach((n, i) => this.tone(P[n] * 0.5, 0.4, "triangle", 0.18, 0.97, i * 0.16)); break;
      case "ui": this.tone(660, 0.05, "triangle", 0.12); break;
      case "buy": this.tone(880, 0.08, "square", 0.08); this.tone(1320, 0.14, "square", 0.08, 1, 0.07); break;
      case "pickup": [4, 7, 9].forEach((n, i) => this.tone(P[n], 0.15, "triangle", 0.18, 1, i * 0.05)); break;
    }
  },
  drum(vol, delay, dest) { this.tone(70, 0.3, "sine", vol, 0.45, delay, dest); this.noise(0.05, 300, 1, vol * 0.5, "lowpass", delay, 1, dest); },
  // ---- music: a tiny step sequencer on a pentatonic scale ----
  startMusic(act = 0) {
    if (!this.ctx) return;
    this.stopMusic();
    const c = this.ctx, bpm = [112, 124, 104][act % 3], step = 60 / bpm / 2;
    const roots = [[196, 220, 262, 294, 330, 392, 440], [185, 208, 247, 277, 311, 370, 415], [175, 196, 233, 262, 294, 349, 392]][act % 3];
    const rng = mulberry(1234 + act);
    const melody = []; for (let i = 0; i < 32; i++) melody.push(rng() < 0.55 ? Math.floor(rng() * 7) : -1);
    const bass = [0, -1, -1, 0, -1, -1, 4, -1, 0, -1, -1, 0, -1, 3, -1, -1];
    const m = { next: c.currentTime + 0.1, i: 0, timer: 0 };
    const tick = () => {
      if (!this.ctx) return;
      while (m.next < c.currentTime + 0.25) {
        const i = m.i, t = m.next - c.currentTime;
        if (!this.paused) {
          const n = melody[i % 32];
          if (n >= 0 && (i % 64) >= 8) { this.tone(roots[n] * 2, 0.22, "sine", 0.16, 1, t, this.musGain); this.tone(roots[n] * 4, 0.06, "triangle", 0.04, 1, t, this.musGain); }
          const bn = bass[i % 16]; if (bn >= 0) this.tone(roots[bn] / 2, 0.28, "triangle", 0.22, 1, t, this.musGain);
          if (i % 4 === 0) this.drum(0.22, t, this.musGain);
          if (i % 4 === 2) this.noise(0.04, 5000, 1, 0.06, "highpass", t, 1, this.musGain);
          if (i % 8 === 6 || i % 8 === 7) this.noise(0.06, 900, 6, 0.08, "bandpass", t, 1, this.musGain);
        }
        m.next += step; m.i++;
      }
      m.timer = setTimeout(tick, 80);
    };
    tick();
    this.music = m;
  },
  stopMusic() { if (this.music) { clearTimeout(this.music.timer); this.music = null; } },
};
