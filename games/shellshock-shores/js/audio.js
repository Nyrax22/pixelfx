'use strict';
// ---------- synthesized sound effects + a little calypso loop ----------
const Snd = {
  ctx: null, master: null, sfxBus: null, musicBus: null, noiseBuf: null, muted: false,
  musicOn: false, nextNote: 0, step: 0, timer: null,

  init() {
    if (this.ctx) return;
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      this.ctx = new AC();
      this.master = this.ctx.createGain(); this.master.connect(this.ctx.destination);
      this.sfxBus = this.ctx.createGain(); this.sfxBus.connect(this.master);
      this.musicBus = this.ctx.createGain(); this.musicBus.connect(this.master);
      const len = this.ctx.sampleRate * 1.5; this.noiseBuf = this.ctx.createBuffer(1, len, this.ctx.sampleRate);
      const d = this.noiseBuf.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this.applyVolumes();
    } catch (e) { this.ctx = null; }
  },
  resume() { if (this.ctx && this.ctx.state === 'suspended') this.ctx.resume(); },
  applyVolumes() {
    if (!this.ctx) return;
    const s = Save.data ? Save.data.settings : { sfx: 0.7, music: 0.4 };
    this.sfxBus.gain.value = s.sfx; this.musicBus.gain.value = s.music * 0.5;
    this.master.gain.value = this.muted ? 0 : 1;
  },
  setMuted(m) { this.muted = m; this.applyVolumes(); },

  tone(freq, dur, type, vol, slide, when, bus) {
    if (!this.ctx) return;
    const t = (when || this.ctx.currentTime), o = this.ctx.createOscillator(), g = this.ctx.createGain();
    o.type = type || 'square'; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, slide), t + dur);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol || 0.2, t + 0.008); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(bus || this.sfxBus); o.start(t); o.stop(t + dur + 0.02);
  },
  noise(dur, vol, f0, f1, type, when) {
    if (!this.ctx) return;
    const t = when || this.ctx.currentTime, s = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
    s.buffer = this.noiseBuf; f.type = type || 'lowpass'; f.frequency.setValueAtTime(f0, t); if (f1) f.frequency.exponentialRampToValueAtTime(f1, t + dur);
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.sfxBus); s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
  },

  play(name, k) {
    if (!this.ctx) return;
    k = k || 1;
    switch (name) {
      case 'boom': this.noise(0.9 * k, 0.9, 1800, 60); this.tone(110, 0.5 * k, 'sine', 0.7, 30); this.tone(60, 0.7, 'triangle', 0.5, 25); break;
      case 'smallboom': this.noise(0.4, 0.5, 2400, 120); this.tone(160, 0.25, 'sine', 0.4, 50); break;
      case 'shoot': this.noise(0.18, 0.35, 3000, 300, 'bandpass'); this.tone(220, 0.15, 'square', 0.12, 90); break;
      case 'shotgun': this.noise(0.22, 0.6, 5000, 400); this.tone(90, 0.12, 'square', 0.2, 50); break;
      case 'throw': this.noise(0.2, 0.2, 800, 2400, 'bandpass'); break;
      case 'bounce': this.tone(320 + Math.random() * 80, 0.07, 'triangle', 0.18, 160); break;
      case 'splash': this.noise(0.6, 0.5, 4000, 300, 'lowpass'); this.tone(500, 0.2, 'sine', 0.1, 120); break;
      case 'jump': this.tone(300, 0.12, 'square', 0.1, 600); break;
      case 'step': this.tone(900 + Math.random() * 200, 0.025, 'square', 0.035); break;
      case 'hurt': this.tone(700, 0.18, 'square', 0.12, 260); break;
      case 'click': this.tone(660, 0.05, 'square', 0.08); break;
      case 'select': this.tone(520, 0.06, 'triangle', 0.15); this.tone(780, 0.08, 'triangle', 0.12, null, this.ctx.currentTime + 0.05); break;
      case 'charge': this.tone(200 + k * 500, 0.05, 'triangle', 0.05); break;
      case 'zap': for (let i = 0; i < 6; i++) this.tone(rnd(300, 1400), 0.06, 'sawtooth', 0.08, rnd(200, 900), this.ctx.currentTime + i * 0.04); break;
      case 'gull': this.tone(1400, 0.12, 'sawtooth', 0.08, 900); this.tone(1300, 0.14, 'sawtooth', 0.07, 800, this.ctx.currentTime + 0.15); break;
      case 'warp': this.tone(300, 0.35, 'sine', 0.2, 1500); this.tone(450, 0.35, 'triangle', 0.1, 2200); break;
      case 'beep': this.tone(1200, 0.06, 'square', 0.08); break;
      case 'drill': this.noise(0.08, 0.2, 600, 300, 'bandpass'); break;
      case 'pickup': [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.12, 'triangle', 0.15, null, this.ctx.currentTime + i * 0.06)); break;
      case 'turn': this.tone(587, 0.1, 'triangle', 0.15); this.tone(880, 0.16, 'triangle', 0.15, null, this.ctx.currentTime + 0.09); break;
      case 'tick': this.tone(1000, 0.04, 'square', 0.06); break;
      case 'win': [523, 659, 784, 1046, 784, 1046, 1318].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.2, null, this.ctx.currentTime + i * 0.11)); break;
      case 'lose': [440, 392, 349, 262].forEach((f, i) => this.tone(f, 0.35, 'triangle', 0.18, null, this.ctx.currentTime + i * 0.2)); break;
      case 'coin': this.tone(988, 0.06, 'square', 0.08); this.tone(1318, 0.12, 'square', 0.08, null, this.ctx.currentTime + 0.06); break;
      case 'die': this.tone(400, 0.5, 'triangle', 0.18, 80); break;
      default: break;
    }
  },

  // ---- music: steel-drum-ish lead over a bouncy bass, 2-bar chord loop ----
  startMusic() {
    if (!this.ctx || this.musicOn) return;
    this.musicOn = true; this.nextNote = this.ctx.currentTime + 0.1; this.step = 0;
    this.timer = setInterval(() => this.schedule(), 60);
  },
  stopMusic() { this.musicOn = false; if (this.timer) clearInterval(this.timer); this.timer = null; },
  schedule() {
    if (!this.ctx || !this.musicOn) return;
    const spb = 60 / 112 / 2; // eighth notes at 112 bpm
    const chords = [[60, 64, 67], [65, 69, 72], [67, 71, 74], [60, 64, 67], [57, 60, 64], [65, 69, 72], [67, 71, 74], [67, 71, 74]];
    const melody = [76, 0, 74, 72, 0, 74, 76, 79, 77, 0, 76, 74, 0, 72, 74, 0, 74, 0, 72, 71, 0, 72, 74, 76, 72, 0, 0, 67, 0, 0, 0, 0,
      72, 0, 74, 76, 0, 79, 77, 76, 77, 0, 76, 74, 0, 77, 76, 74, 74, 0, 76, 77, 0, 79, 81, 79, 79, 0, 0, 0, 74, 0, 71, 0];
    const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
    while (this.nextNote < this.ctx.currentTime + 0.25) {
      const s = this.step % 64, bar = Math.floor(s / 8), ch = chords[bar], t = this.nextNote;
      // bass: root on 1, fifth on the "and" of 2
      if (s % 8 === 0) this.tone(mtof(ch[0] - 24), 0.28, 'triangle', 0.32, null, t, this.musicBus);
      if (s % 8 === 3) this.tone(mtof(ch[2] - 24), 0.18, 'triangle', 0.26, null, t, this.musicBus);
      if (s % 8 === 6) this.tone(mtof(ch[0] - 12), 0.14, 'triangle', 0.22, null, t, this.musicBus);
      // offbeat strum
      if (s % 2 === 1) ch.forEach((n) => this.tone(mtof(n), 0.09, 'square', 0.025, null, t, this.musicBus));
      // shaker
      if (this.musicBus.gain.value > 0.001) {
        const src = this.ctx.createBufferSource(), f = this.ctx.createBiquadFilter(), g = this.ctx.createGain();
        src.buffer = this.noiseBuf; f.type = 'highpass'; f.frequency.value = 7000;
        g.gain.setValueAtTime(s % 2 ? 0.05 : 0.025, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
        src.connect(f); f.connect(g); g.connect(this.musicBus); src.start(t, Math.random()); src.stop(t + 0.06);
      }
      // steel drum lead
      const m = melody[s];
      if (m) { this.tone(mtof(m), 0.32, 'sine', 0.16, null, t, this.musicBus); this.tone(mtof(m) * 2.01, 0.16, 'sine', 0.05, null, t, this.musicBus); }
      this.nextNote += spb; this.step++;
    }
  },
};
