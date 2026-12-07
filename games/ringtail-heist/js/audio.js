'use strict';
// ---------- all sound is synthesised: a sneaky swing trio, a chase cue, and every effect ----------
const Sound = {
  ctx: null, master: null, music: null, sfxBus: null, noiseBuf: null,
  mode: 'off', step: 0, nextT: 0, timer: null, muted: false,
  vol: { music: 0.55, sfx: 0.8 },

  init() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {}); return; }
    const AC = window.AudioContext || window.webkitAudioContext;
    if (!AC) return;
    try { this.ctx = new AC(); } catch (e) { return; }
    const c = this.ctx;
    this.master = c.createGain(); this.master.gain.value = 0.9;
    const comp = c.createDynamicsCompressor();
    comp.threshold.value = -14; comp.ratio.value = 4;
    this.master.connect(comp); comp.connect(c.destination);
    this.music = c.createGain(); this.music.connect(this.master);
    this.sfxBus = c.createGain(); this.sfxBus.connect(this.master);
    const len = c.sampleRate * 1.5;
    this.noiseBuf = c.createBuffer(1, len, c.sampleRate);
    const d = this.noiseBuf.getChannelData(0);
    for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    this.applyVolumes();
    this.timer = setInterval(() => this.schedule(), 30);
  },
  applyVolumes() {
    if (!this.ctx) return;
    const m = this.muted ? 0 : 1;
    this.music.gain.value = this.vol.music * 0.5 * m;
    this.sfxBus.gain.value = this.vol.sfx * m;
  },
  setMuted(b) { this.muted = b; this.applyVolumes(); },
  now() { return this.ctx ? this.ctx.currentTime : 0; },

  // --- building blocks ---
  tone(f, dur, o) {
    if (!this.ctx) return;
    o = o || {};
    const c = this.ctx, t = o.t || c.currentTime;
    const osc = c.createOscillator(), g = c.createGain();
    osc.type = o.type || 'sine';
    osc.frequency.setValueAtTime(f, t);
    if (o.slide) osc.frequency.exponentialRampToValueAtTime(Math.max(20, o.slide), t + dur);
    if (o.detune) osc.detune.value = o.detune;
    const v = o.vol == null ? 0.3 : o.vol, a = o.attack || 0.005;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + a);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    let node = osc;
    if (o.lp) { const f2 = c.createBiquadFilter(); f2.type = 'lowpass'; f2.frequency.value = o.lp; node.connect(f2); node = f2; }
    node.connect(g); g.connect(o.bus || this.sfxBus);
    osc.start(t); osc.stop(t + dur + 0.05);
  },
  noise(dur, o) {
    if (!this.ctx) return;
    o = o || {};
    const c = this.ctx, t = o.t || c.currentTime;
    const src = c.createBufferSource(); src.buffer = this.noiseBuf;
    src.playbackRate.value = o.rate || 1;
    const f = c.createBiquadFilter(); f.type = o.ft || 'bandpass'; f.frequency.setValueAtTime(o.f || 1200, t);
    if (o.fslide) f.frequency.exponentialRampToValueAtTime(o.fslide, t + dur);
    f.Q.value = o.q || 1;
    const g = c.createGain(); const v = o.vol == null ? 0.3 : o.vol;
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(v, t + (o.attack || 0.004));
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    src.connect(f); f.connect(g); g.connect(o.bus || this.sfxBus);
    src.start(t, Math.random() * 0.5); src.stop(t + dur + 0.05);
  },

  // --- effects ---
  play(name, opt) {
    if (!this.ctx || this.muted) return;
    const t = this.ctx.currentTime;
    switch (name) {
      case 'step': this.noise(0.06, { f: 400 + Math.random() * 200, q: 2, vol: opt || 0.08 }); break;
      case 'coin':
        this.tone(1320, 0.08, { type: 'square', vol: 0.09, lp: 4000 });
        this.tone(1760, 0.16, { type: 'square', vol: 0.09, lp: 4000, t: t + 0.06 }); break;
      case 'gem':
        [1568, 2093, 2637, 3136].forEach((f, i) => this.tone(f, 0.3, { vol: 0.12, t: t + i * 0.05 })); break;
      case 'key':
        [1200, 1600, 1350].forEach((f, i) => this.tone(f, 0.09, { type: 'triangle', vol: 0.15, t: t + i * 0.06 })); break;
      case 'target':
        [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.35, { type: 'triangle', vol: 0.18, t: t + i * 0.07 }));
        this.tone(262, 0.6, { type: 'sine', vol: 0.2, t }); break;
      case 'door':
        this.noise(0.18, { f: 300, q: 1, vol: 0.3 }); this.tone(110, 0.2, { type: 'square', vol: 0.12, lp: 600 });
        this.tone(880, 0.1, { type: 'square', vol: 0.06, t: t + 0.12, lp: 3000 }); break;
      case 'locked': this.tone(160, 0.18, { type: 'square', vol: 0.1, lp: 900 }); this.tone(130, 0.2, { type: 'square', vol: 0.1, lp: 900, t: t + 0.12 }); break;
      case 'huh': this.tone(520, 0.22, { type: 'triangle', vol: 0.16, slide: 820 }); break;
      case 'spotted':
        this.tone(988, 0.25, { type: 'sawtooth', vol: 0.12, lp: 3000 });
        this.tone(1047, 0.25, { type: 'sawtooth', vol: 0.12, lp: 3000 });
        this.tone(1480, 0.35, { type: 'square', vol: 0.08, t: t + 0.06, lp: 3000 }); break;
      case 'calm': this.tone(700, 0.25, { type: 'triangle', vol: 0.1, slide: 420 }); break;
      case 'alarm':
        for (let i = 0; i < 3; i++) {
          this.tone(700, 0.32, { type: 'sawtooth', vol: 0.1, slide: 1150, t: t + i * 0.36, lp: 2500 });
        } break;
      case 'caught':
        this.tone(392, 0.25, { type: 'square', vol: 0.12, lp: 1800 });
        this.tone(330, 0.25, { type: 'square', vol: 0.12, lp: 1800, t: t + 0.2 });
        this.tone(262, 0.6, { type: 'square', vol: 0.12, lp: 1800, t: t + 0.4, slide: 180 });
        this.noise(0.3, { f: 800, vol: 0.2, t: t + 0.05 }); break;
      case 'throw': this.noise(0.15, { f: 1800, fslide: 600, q: 3, vol: 0.12 }); break;
      case 'clack':
        this.tone(1900, 0.05, { type: 'square', vol: 0.12, lp: 5000 });
        this.tone(1500, 0.05, { type: 'square', vol: 0.1, lp: 5000, t: t + 0.07 }); break;
      case 'drop': this.tone(300, 0.12, { type: 'sine', vol: 0.2, slide: 160 }); break;
      case 'slip':
        this.tone(300, 0.3, { type: 'triangle', vol: 0.22, slide: 900 });
        this.tone(900, 0.4, { type: 'triangle', vol: 0.18, slide: 200, t: t + 0.28 });
        this.noise(0.12, { f: 500, vol: 0.2, t: t + 0.6 }); break;
      case 'smoke': this.noise(0.9, { f: 900, fslide: 200, q: 0.7, vol: 0.35, attack: 0.03 }); break;
      case 'emp':
        this.tone(1800, 0.6, { type: 'sawtooth', vol: 0.12, slide: 60, lp: 4000 });
        this.noise(0.5, { f: 3000, fslide: 300, q: 2, vol: 0.18 }); break;
      case 'vent':
        this.noise(0.4, { f: 400, fslide: 1600, q: 1.5, vol: 0.2 });
        this.tone(200, 0.3, { type: 'sine', vol: 0.12, slide: 500 }); break;
      case 'switch': this.tone(220, 0.08, { type: 'square', vol: 0.14, lp: 1500 }); this.tone(1200, 0.25, { type: 'sine', vol: 0.1, t: t + 0.06, slide: 300 }); break;
      case 'zap': this.noise(0.2, { f: 4000, q: 4, vol: 0.2 }); this.tone(2200, 0.2, { type: 'square', vol: 0.06, slide: 1100, lp: 6000 }); break;
      case 'tick': this.tone(2400, 0.03, { type: 'square', vol: 0.05, lp: 6000 }); break;
      case 'safe':
        this.tone(140, 0.25, { type: 'square', vol: 0.12, lp: 700 });
        [784, 988, 1175, 1568].forEach((f, i) => this.tone(f, 0.25, { type: 'triangle', vol: 0.14, t: t + 0.15 + i * 0.06 })); break;
      case 'bark':
        this.tone(330, 0.09, { type: 'sawtooth', vol: 0.16, slide: 200, lp: 1400 });
        this.noise(0.08, { f: 700, q: 1, vol: 0.18 });
        this.tone(320, 0.1, { type: 'sawtooth', vol: 0.15, slide: 190, lp: 1400, t: t + 0.16 });
        this.noise(0.08, { f: 700, q: 1, vol: 0.16, t: t + 0.16 }); break;
      case 'win':
        [392, 494, 587, 784, 988, 1175].forEach((f, i) => this.tone(f, 0.4, { type: 'triangle', vol: 0.16, t: t + i * 0.09 }));
        this.tone(196, 0.9, { vol: 0.2, t }); break;
      case 'star': this.tone(1400 + (opt || 0) * 260, 0.3, { type: 'triangle', vol: 0.16 }); this.tone(2100 + (opt || 0) * 390, 0.3, { vol: 0.08, t: t + 0.04 }); break;
      case 'ui': this.tone(900, 0.06, { type: 'triangle', vol: 0.12 }); break;
      case 'buy': [660, 880, 1320].forEach((f, i) => this.tone(f, 0.15, { type: 'square', vol: 0.07, lp: 3500, t: t + i * 0.06 })); break;
      case 'nope': this.tone(200, 0.15, { type: 'square', vol: 0.1, lp: 900 }); break;
      case 'go': this.tone(660, 0.12, { type: 'triangle', vol: 0.15 }); this.tone(990, 0.25, { type: 'triangle', vol: 0.15, t: t + 0.1 }); break;
      default: break;
    }
  },

  // --- music: a step sequencer with lookahead ---
  setMode(m) {
    if (m === this.mode) return;
    this.mode = m;
    if (this.ctx) this.nextT = Math.max(this.nextT, this.ctx.currentTime + 0.05);
  },
  schedule() {
    if (!this.ctx || this.mode === 'off' || this.ctx.state !== 'running') return;
    const c = this.ctx;
    if (this.nextT < c.currentTime) this.nextT = c.currentTime + 0.05;
    while (this.nextT < c.currentTime + 0.16) {
      if (this.mode === 'tense') this.tenseStep(this.step, this.nextT);
      else this.calmStep(this.step, this.nextT);
      const bpm = this.mode === 'tense' ? 150 : 100;
      const eighth = 60 / bpm / 2;
      // swing the calm groove
      const swing = this.mode === 'tense' ? 1 : (this.step % 2 === 0 ? 1.34 : 0.66);
      this.nextT += eighth * swing;
      this.step = (this.step + 1) % 64;
    }
  },
  calmStep(s, t) {
    const bus = this.music;
    // chords: Am7 | Dm7 | Bm7b5 E7 | Am7  (two bars each, 16 eighths per 2 bars)
    const bar = Math.floor(s / 8) % 8;
    const roots = [[45, 48, 52, 55], [45, 52, 50, 48], [50, 53, 57, 53], [50, 48, 45, 47], [47, 50, 53, 50], [52, 56, 59, 56], [45, 48, 52, 55], [52, 50, 49, 47]];
    if (s % 2 === 0) {
      const n = roots[bar][(s % 8) / 2];
      const f = 440 * 2 ** ((n - 12 - 69) / 12);
      this.tone(f, 0.42, { type: 'triangle', vol: 0.32, bus, lp: 700, t });
      this.tone(f * 2, 0.12, { type: 'sine', vol: 0.06, bus, t });
    }
    // brushes and snaps
    this.noise(0.05, { f: 7000, ft: 'highpass', vol: s % 2 ? 0.035 : 0.05, bus, t });
    if (s % 8 === 2 || s % 8 === 6) this.noise(0.07, { f: 2200, q: 3, vol: 0.13, bus, t });
    // vibes on bar starts
    if (s % 16 === 0 || s % 16 === 11) {
      const chord = [[57, 60, 64, 67], [62, 65, 69, 72], [59, 62, 65, 69], [57, 60, 64, 67]][Math.floor(s / 16) % 4];
      chord.forEach((n) => this.tone(440 * 2 ** ((n - 69) / 12), 1.2, { vol: 0.045, bus, t, attack: 0.01 }));
    }
    // little sneaky lick every 4 bars
    if (s % 32 === 26) {
      [69, 72, 74, 75, 76].forEach((n, i) => this.tone(440 * 2 ** ((n - 69) / 12), 0.12, { type: 'triangle', vol: 0.05, bus, t: t + i * 0.09 }));
    }
  },
  tenseStep(s, t) {
    const bus = this.music;
    const pat = [45, 45, 57, 45, 48, 45, 51, 50];
    const n = pat[s % 8] + (Math.floor(s / 16) % 2 ? 3 : 0);
    this.tone(440 * 2 ** ((n - 12 - 69) / 12), 0.16, { type: 'sawtooth', vol: 0.16, bus, lp: 900, t });
    this.noise(0.03, { f: 8000, ft: 'highpass', vol: 0.04, bus, t });
    if (s % 4 === 0) this.noise(0.12, { f: 120, ft: 'lowpass', vol: 0.4, bus, t, rate: 0.5 });
    if (s % 4 === 2) this.noise(0.1, { f: 1800, q: 1, vol: 0.14, bus, t });
    if (s % 8 === 0) {
      [69, 70].forEach((m) => this.tone(440 * 2 ** ((m + (Math.floor(s / 16) % 2 ? 3 : 0) - 69) / 12), 0.5, { type: 'square', vol: 0.025, bus, t, lp: 2400 }));
    }
  },
};
