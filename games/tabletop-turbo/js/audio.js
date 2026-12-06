'use strict';
// ---------- synthesized audio: sfx, engine hum, music ----------
const Sound = {
  ctx: null, master: null, sfxG: null, musG: null, noiseBuf: null,
  eng: null, skid: null, muted: false, music: null,
  volSfx: 0.7, volMus: 0.45,

  unlock() {
    if (this.ctx) { if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {}); return; }
    try {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      this.ctx = new AC();
      const c = this.ctx;
      this.master = c.createGain(); this.master.connect(c.destination);
      const comp = c.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
      comp.connect(this.master);
      this.sfxG = c.createGain(); this.sfxG.connect(comp);
      this.musG = c.createGain(); this.musG.connect(comp);
      this.setVol(this.volSfx, this.volMus);
      const len = c.sampleRate * 1.5;
      this.noiseBuf = c.createBuffer(1, len, c.sampleRate);
      const d = this.noiseBuf.getChannelData(0);
      for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
      this.buildEngine();
      if (this.pendingMusic != null) { const m = this.pendingMusic; this.pendingMusic = null; this.playMusic(m); }
    } catch (e) { this.ctx = null; }
  },
  setVol(s, m) {
    this.volSfx = s; this.volMus = m;
    if (!this.ctx) return;
    this.sfxG.gain.value = s; this.musG.gain.value = m * 0.55;
  },
  setMuted(on) {
    this.muted = on;
    if (this.master) this.master.gain.setTargetAtTime(on ? 0 : 1, this.ctx.currentTime, 0.05);
  },
  tone(f, dur, type, vol, slide, delay) {
    if (!this.ctx) return;
    const c = this.ctx, t = c.currentTime + (delay || 0);
    const o = c.createOscillator(), g = c.createGain();
    o.type = type || 'square'; o.frequency.setValueAtTime(f, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, slide), t + dur);
    g.gain.setValueAtTime(0.0001, t);
    g.gain.exponentialRampToValueAtTime(vol || 0.2, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(this.sfxG);
    o.start(t); o.stop(t + dur + 0.02);
  },
  noise(dur, vol, freq, type, delay, slide) {
    if (!this.ctx) return;
    const c = this.ctx, t = c.currentTime + (delay || 0);
    const s = c.createBufferSource(); s.buffer = this.noiseBuf;
    const f = c.createBiquadFilter(); f.type = type || 'lowpass'; f.frequency.setValueAtTime(freq || 1200, t);
    if (slide) f.frequency.exponentialRampToValueAtTime(slide, t + dur);
    const g = c.createGain();
    g.gain.setValueAtTime(vol || 0.2, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f); f.connect(g); g.connect(this.sfxG);
    s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.02);
  },
  sfx(name, arg) {
    if (!this.ctx || this.muted) return;
    switch (name) {
      case 'click': this.tone(660, 0.06, 'square', 0.12); this.tone(990, 0.06, 'square', 0.08, 0, 0.04); break;
      case 'back': this.tone(520, 0.07, 'square', 0.1, 380); break;
      case 'buy': [660, 880, 1320].forEach((f, i) => this.tone(f, 0.1, 'square', 0.12, 0, i * 0.06)); break;
      case 'deny': this.tone(200, 0.16, 'sawtooth', 0.12, 150); break;
      case 'count': this.tone(arg ? 520 : 1040, arg ? 0.18 : 0.45, 'square', 0.22); break;
      case 'coin': this.tone(1320, 0.06, 'square', 0.12); this.tone(1980, 0.12, 'square', 0.1, 0, 0.05); break;
      case 'box': [523, 659, 784, 1046].forEach((f, i) => this.tone(f, 0.08, 'triangle', 0.16, 0, i * 0.035)); break;
      case 'tick': this.tone(1500 + Math.random() * 400, 0.03, 'square', 0.06); break;
      case 'itemGot': this.tone(880, 0.08, 'square', 0.14); this.tone(1320, 0.14, 'square', 0.12, 0, 0.07); break;
      case 'boost': this.noise(0.5, 0.22, 600, 'bandpass', 0, 3000); this.tone(180, 0.45, 'sawtooth', 0.12, 520); break;
      case 'pad': this.noise(0.35, 0.18, 900, 'bandpass', 0, 3500); this.tone(300, 0.3, 'sawtooth', 0.08, 700); break;
      case 'driftLv': this.tone([700, 900, 1150][arg] || 700, 0.08, 'triangle', 0.12); break;
      case 'driftBoost': this.noise(0.35 + arg * 0.1, 0.2, 700, 'bandpass', 0, 2600); this.tone(240 + arg * 60, 0.3, 'sawtooth', 0.1, 640 + arg * 120); break;
      case 'hop': this.tone(300, 0.07, 'triangle', 0.1, 480); break;
      case 'jump': this.tone(260, 0.3, 'triangle', 0.16, 720); break;
      case 'land': this.noise(0.18, 0.3, 400); this.tone(110, 0.14, 'sine', 0.25, 60); break;
      case 'bump': this.noise(0.12, Math.min(0.35, 0.1 + (arg || 0) / 1200), 500); this.tone(90, 0.12, 'sine', 0.22, 50); break;
      case 'throw': this.tone(400, 0.12, 'triangle', 0.18, 900); break;
      case 'boing': this.tone(220, 0.16, 'sine', 0.15, 520); break;
      case 'spill': this.noise(0.3, 0.2, 900, 'lowpass', 0, 300); this.tone(500, 0.2, 'sine', 0.1, 200); break;
      case 'splash': this.noise(0.35, 0.25, 1600, 'lowpass', 0, 300); break;
      case 'spin': this.tone(900, 0.5, 'square', 0.1, 150); this.noise(0.4, 0.15, 800); break;
      case 'shield': [400, 600, 800].forEach((f, i) => this.tone(f, 0.18, 'sine', 0.14, f * 1.5, i * 0.05)); break;
      case 'shieldPop': this.noise(0.2, 0.25, 3000, 'highpass'); this.tone(1200, 0.15, 'sine', 0.1, 300); break;
      case 'lap': [784, 988].forEach((f, i) => this.tone(f, 0.14, 'square', 0.14, 0, i * 0.1)); break;
      case 'final': [523, 659, 784, 1046, 784, 1046].forEach((f, i) => this.tone(f, 0.12, 'square', 0.14, 0, i * 0.09)); break;
      case 'finish': [523, 659, 784, 1046, 1318].forEach((f, i) => this.tone(f, 0.2, 'square', 0.15, 0, i * 0.1)); this.noise(0.8, 0.1, 6000, 'highpass', 0.4); break;
      case 'lose': [392, 349, 311, 262].forEach((f, i) => this.tone(f, 0.22, 'triangle', 0.15, 0, i * 0.14)); break;
      case 'star': this.tone(1046 + (arg || 0) * 262, 0.25, 'triangle', 0.18); this.tone(2092 + (arg || 0) * 524, 0.2, 'sine', 0.06, 0, 0.02); break;
      case 'reset': this.tone(300, 0.25, 'sine', 0.15, 900); break;
      case 'rocket': this.noise(0.6, 0.25, 600, 'bandpass', 0, 4000); [523, 784, 1046].forEach((f, i) => this.tone(f, 0.1, 'square', 0.12, 0, i * 0.05)); break;
      case 'unlock': [523, 659, 784, 1046, 1318, 1568].forEach((f, i) => this.tone(f, 0.16, 'triangle', 0.16, 0, i * 0.07)); break;
    }
  },

  // ---- engine + skid loops ----
  buildEngine() {
    const c = this.ctx;
    const o1 = c.createOscillator(), o2 = c.createOscillator();
    o1.type = 'sawtooth'; o2.type = 'square';
    const f = c.createBiquadFilter(); f.type = 'lowpass'; f.frequency.value = 600; f.Q.value = 3;
    const g = c.createGain(); g.gain.value = 0;
    const g2 = c.createGain(); g2.gain.value = 0.35;
    o1.connect(f); o2.connect(g2); g2.connect(f); f.connect(g); g.connect(this.sfxG);
    o1.start(); o2.start();
    this.eng = { o1, o2, f, g };
    const s = c.createBufferSource(); s.buffer = this.noiseBuf; s.loop = true;
    const sf = c.createBiquadFilter(); sf.type = 'bandpass'; sf.frequency.value = 1800; sf.Q.value = 1.2;
    const sg = c.createGain(); sg.gain.value = 0;
    s.connect(sf); sf.connect(sg); sg.connect(this.sfxG); s.start();
    this.skid = { sf, sg };
  },
  engine(on, speed, throttle, boost, slip) {
    if (!this.eng) return;
    const t = this.ctx.currentTime;
    const base = 52 + speed * 150 + (boost ? 40 : 0);
    this.eng.o1.frequency.setTargetAtTime(base, t, 0.05);
    this.eng.o2.frequency.setTargetAtTime(base * 0.502, t, 0.05);
    this.eng.f.frequency.setTargetAtTime(380 + speed * 1300 + throttle * 300, t, 0.06);
    this.eng.g.gain.setTargetAtTime(on ? 0.05 + throttle * 0.035 + speed * 0.03 : 0, t, 0.08);
    this.skid.sg.gain.setTargetAtTime(on ? clamp(slip, 0, 1) * 0.08 : 0, t, 0.06);
  },

  // ---- music: little procedural chiptune, a tune per track ----
  playMusic(id) {
    if (!this.ctx) { this.pendingMusic = id; return; }
    if (this.music && this.music.id === id) return;
    this.stopMusic();
    const g = RNG(9173 + id * 131);
    const roots = [0, 5, 7, 3, 2, 8, 10, 4];
    const root = 48 + roots[(id + 8) % roots.length];
    const prog = id < 0 ? [0, 5, 3, 4] : [[0, 5, 3, 4], [0, 3, 4, 4], [5, 3, 0, 4], [0, 4, 5, 3]][g.int(0, 3)];
    const scale = [0, 2, 4, 5, 7, 9, 11];
    const chordOf = (deg) => [scale[deg % 7], scale[(deg + 2) % 7] + (deg + 2 >= 7 ? 12 : 0), scale[(deg + 4) % 7] + (deg + 4 >= 7 ? 12 : 0)];
    const lead = [];
    for (let bar = 0; bar < 4; bar++) {
      const ch = chordOf(prog[bar]);
      for (let s = 0; s < 16; s++) {
        const on = s % 4 === 0 ? g() < 0.9 : s % 2 === 0 ? g() < 0.55 : g() < 0.2;
        lead.push(on ? (g() < 0.6 ? ch[g.int(0, 2)] + 12 : scale[g.int(0, 6)] + 12) : null);
      }
    }
    const bpm = id < 0 ? 112 : 138 + (id % 3) * 6;
    this.music = { id, root, prog, chordOf, lead, step: 0, next: this.ctx.currentTime + 0.1, spb: 60 / bpm / 4, calm: id < 0 };
    this.musTimer = setInterval(() => this.schedule(), 30);
  },
  stopMusic() {
    if (this.musTimer) clearInterval(this.musTimer);
    this.musTimer = null; this.music = null;
  },
  note(midi, t, dur, type, vol, dest) {
    const c = this.ctx;
    const o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.value = 440 * Math.pow(2, (midi - 69) / 12);
    g.gain.setValueAtTime(0.0001, t); g.gain.exponentialRampToValueAtTime(vol, t + 0.01); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g); g.connect(dest || this.musG); o.start(t); o.stop(t + dur + 0.02);
  },
  schedule() {
    const m = this.music, c = this.ctx;
    if (!m || !c) return;
    while (m.next < c.currentTime + 0.15) {
      const s = m.step % 64, bar = Math.floor(s / 16), b = s % 16, t = m.next;
      const ch = m.chordOf(m.prog[bar]);
      if (b % 2 === 0) this.note(m.root - 12 + ch[b % 8 === 4 ? 2 : 0], t, m.spb * 1.6, 'triangle', 0.32);
      if (b === 0 || b === 6 || b === 10) for (const n of ch) this.note(m.root + n, t, m.spb * (m.calm ? 3.5 : 1.4), 'square', 0.045);
      const ln = m.lead[s];
      if (ln != null && (!m.calm || b % 4 === 0)) this.note(m.root + ln, t, m.spb * 1.8, m.calm ? 'triangle' : 'square', m.calm ? 0.08 : 0.06);
      if (!m.calm) {
        if (b % 4 === 0) { // kick
          const o = c.createOscillator(), g = c.createGain();
          o.frequency.setValueAtTime(140, t); o.frequency.exponentialRampToValueAtTime(40, t + 0.12);
          g.gain.setValueAtTime(0.5, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.15);
          o.connect(g); g.connect(this.musG); o.start(t); o.stop(t + 0.16);
        }
        if (b % 4 === 2 || (b % 2 === 1 && Math.random() < 0.3)) {
          const src = c.createBufferSource(); src.buffer = this.noiseBuf;
          const f = c.createBiquadFilter(); f.type = 'highpass'; f.frequency.value = 7000;
          const g = c.createGain(); g.gain.setValueAtTime(0.12, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.05);
          src.connect(f); f.connect(g); g.connect(this.musG); src.start(t, Math.random()); src.stop(t + 0.06);
        }
        if (b === 4 || b === 12) {
          const src = c.createBufferSource(); src.buffer = this.noiseBuf;
          const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 1800;
          const g = c.createGain(); g.gain.setValueAtTime(0.22, t); g.gain.exponentialRampToValueAtTime(0.0001, t + 0.12);
          src.connect(f); f.connect(g); g.connect(this.musG); src.start(t, Math.random()); src.stop(t + 0.13);
        }
      }
      m.step++; m.next += m.spb;
    }
  },
};
