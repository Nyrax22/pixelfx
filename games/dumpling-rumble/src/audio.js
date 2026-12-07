// All sound is synthesized with Web Audio: no files to load.
export class Sound {
  constructor() {
    this.ctx = null; this.musicOn = true; this.sfxOn = true; this.muted = false;
    this.song = null; this.step = 0; this.nextT = 0; this.timer = null; this.last = {};
  }
  unlock() {
    if (!this.ctx) {
      const AC = window.AudioContext || window.webkitAudioContext;
      if (!AC) return;
      try { this.ctx = new AC(); } catch (e) { return; }
      const c = this.ctx;
      this.comp = c.createDynamicsCompressor(); this.comp.threshold.value = -14; this.comp.ratio.value = 4;
      this.master = c.createGain(); this.master.gain.value = 0.9;
      this.sfxG = c.createGain(); this.sfxG.gain.value = 0.75;
      this.musG = c.createGain(); this.musG.gain.value = 0.3;
      this.sfxG.connect(this.comp); this.musG.connect(this.comp); this.comp.connect(this.master); this.master.connect(c.destination);
      const len = c.sampleRate;
      this.noise = c.createBuffer(1, len, c.sampleRate);
      const d = this.noise.getChannelData(0); for (let i = 0; i < len; i++) d[i] = Math.random() * 2 - 1;
    }
    if (this.ctx.state === 'suspended') this.ctx.resume().catch(() => {});
    if (this.wantSong && !this.timer) this.music(this.wantSong);
  }
  setMuted(m) { this.muted = m; if (this.master) this.master.gain.setTargetAtTime(m ? 0 : 0.9, this.ctx.currentTime, 0.05); }
  setMusic(on) { this.musicOn = on; if (this.musG) this.musG.gain.setTargetAtTime(on ? 0.3 : 0, this.ctx.currentTime, 0.1); }
  setSfx(on) { this.sfxOn = on; if (this.sfxG) this.sfxG.gain.setTargetAtTime(on ? 0.75 : 0, this.ctx.currentTime, 0.05); }

  osc(type, f0, f1, t0, dur, vol, dest, curve = 'exp') {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain();
    o.type = type; o.frequency.setValueAtTime(f0, t0);
    if (f1 && f1 !== f0) { if (curve === 'exp') o.frequency.exponentialRampToValueAtTime(Math.max(1, f1), t0 + dur); else o.frequency.linearRampToValueAtTime(f1, t0 + dur); }
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.006); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    o.connect(g); g.connect(dest || this.sfxG); o.start(t0); o.stop(t0 + dur + 0.05);
    return o;
  }
  nz(t0, dur, vol, type = 'lowpass', f0 = 2000, f1, q = 1, dest) {
    const c = this.ctx, s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
    s.buffer = this.noise; s.loop = true;
    f.type = type; f.frequency.setValueAtTime(f0, t0); f.Q.value = q;
    if (f1) f.frequency.exponentialRampToValueAtTime(f1, t0 + dur);
    g.gain.setValueAtTime(0.0001, t0); g.gain.exponentialRampToValueAtTime(vol, t0 + 0.005); g.gain.exponentialRampToValueAtTime(0.0001, t0 + dur);
    s.connect(f); f.connect(g); g.connect(dest || this.sfxG);
    s.start(t0, Math.random() * 0.5); s.stop(t0 + dur + 0.05);
  }
  sfx(name, v = 1) {
    if (!this.ctx || !this.sfxOn || this.muted) return;
    const t = this.ctx.currentTime;
    // rate limit identical sounds
    if (this.last[name] && t - this.last[name] < 0.04) return;
    this.last[name] = t;
    const r = 1 + (Math.random() - 0.5) * 0.12;
    switch (name) {
      case 'bonk': this.osc('sine', 620 * r, 150, t, 0.16, 0.7 * v); this.osc('triangle', 1240 * r, 300, t, 0.08, 0.25 * v); this.nz(t, 0.05, 0.3 * v, 'highpass', 3000); break;
      case 'firebonk': this.osc('sine', 520 * r, 110, t, 0.2, 0.7 * v); this.nz(t, 0.35, 0.5 * v, 'lowpass', 4000, 300); this.osc('sawtooth', 160, 60, t, 0.25, 0.15 * v); break;
      case 'bump': this.osc('sine', 240 * r, 120, t, 0.09, 0.35 * v); break;
      case 'dash': this.nz(t, 0.2, 0.35 * v, 'bandpass', 700, 3200, 2); this.osc('sine', 300 * r, 600, t, 0.1, 0.12 * v); break;
      case 'firedash': this.nz(t, 0.3, 0.45 * v, 'bandpass', 500, 2500, 1.5); this.osc('sawtooth', 110, 220, t, 0.2, 0.12 * v); break;
      case 'fall': this.osc('sine', 1000 * r, 220, t, 0.65, 0.3 * v, null, 'lin'); break;
      case 'splash': this.nz(t, 0.6, 0.6 * v, 'lowpass', 3500, 250); this.osc('sine', 180, 60, t, 0.25, 0.4 * v); this.osc('sine', 900 * r, 1600, t + 0.05, 0.08, 0.15 * v); break;
      case 'pop': this.osc('sine', 300 * r, 1100, t, 0.07, 0.5 * v); this.nz(t, 0.12, 0.25 * v, 'bandpass', 1800, 900, 3); break;
      case 'chop': this.nz(t, 0.12, 0.7 * v, 'highpass', 2500); this.osc('sine', 110, 40, t, 0.35, 0.9 * v); this.osc('square', 2200, 1800, t, 0.18, 0.06 * v); break;
      case 'warn': this.osc('square', 880, 880, t, 0.08, 0.12 * v); this.osc('square', 880, 880, t + 0.14, 0.08, 0.12 * v); break;
      case 'crack': for (let i = 0; i < 4; i++) this.nz(t + i * 0.07, 0.05, 0.25 * v, 'bandpass', 1500 + i * 400, null, 4); break;
      case 'crumble': this.nz(t, 0.5, 0.45 * v, 'lowpass', 1200, 200); this.osc('sine', 90, 40, t, 0.4, 0.4 * v); break;
      case 'drop': this.nz(t, 0.4, 0.3 * v, 'lowpass', 900, 150); this.osc('sine', 200, 60, t, 0.35, 0.3 * v); break;
      case 'clink': this.osc('sine', 2100 * r, 2100, t, 0.18, 0.25 * v); this.osc('sine', 2900 * r, 2900, t, 0.14, 0.15 * v); break;
      case 'power': [0, 4, 7, 12].forEach((n, i) => this.osc('square', 523 * 2 ** (n / 12), 0, t + i * 0.055, 0.12, 0.12 * v)); break;
      case 'spawn': this.osc('sine', 1320, 1760, t, 0.15, 0.15 * v); this.osc('sine', 1760, 2200, t + 0.06, 0.15, 0.1 * v); break;
      case 'boom': this.osc('sine', 140, 35, t, 0.5, 0.9 * v); this.nz(t, 0.45, 0.5 * v, 'lowpass', 2500, 150); break;
      case 'overtime': [0, 1, 2].forEach(i => { this.osc('sawtooth', 660, 880, t + i * 0.3, 0.14, 0.12); this.osc('sawtooth', 880, 660, t + i * 0.3 + 0.15, 0.14, 0.12); }); break;
      case 'count': this.osc('square', 660, 660, t, 0.12, 0.18 * v); break;
      case 'go': this.osc('square', 990, 990, t, 0.35, 0.2 * v); this.osc('square', 1320, 1320, t, 0.35, 0.1 * v); break;
      case 'win': [0, 4, 7, 12, 16, 19, 24].forEach((n, i) => this.osc('square', 523 * 2 ** (n / 12), 0, t + i * 0.08, 0.2, 0.13)); break;
      case 'lose': [7, 4, 0, -5].forEach((n, i) => this.osc('triangle', 440 * 2 ** (n / 12), 0, t + i * 0.16, 0.25, 0.25)); break;
      case 'click': this.osc('sine', 900, 600, t, 0.05, 0.25 * v); break;
      case 'coin': this.osc('square', 1318, 1318, t, 0.07, 0.1 * v); this.osc('square', 1760, 1760, t + 0.07, 0.15, 0.1 * v); break;
      case 'buy': [0, 7, 12, 16].forEach((n, i) => this.osc('triangle', 660 * 2 ** (n / 12), 0, t + i * 0.06, 0.18, 0.25)); break;
      case 'deny': this.osc('square', 200, 150, t, 0.18, 0.12); break;
    }
  }

  /* --------- music: tiny step sequencer --------- */
  music(name) {
    this.wantSong = name;
    if (!this.ctx) return;
    if (this.song === name && this.timer) return;
    this.song = name; this.step = 0; this.nextT = this.ctx.currentTime + 0.1;
    if (!this.timer) this.timer = setInterval(() => this.tick(), 25);
  }
  stopMusic() { this.wantSong = null; this.song = null; if (this.timer) { clearInterval(this.timer); this.timer = null; } }
  tick() {
    if (!this.ctx || !this.song) return;
    const S = SONGS[this.song];
    const spb = 60 / S.bpm / 4;
    while (this.nextT < this.ctx.currentTime + 0.12) {
      if (!this.muted && this.musicOn) this.playStep(S, this.step, this.nextT, spb);
      this.nextT += spb; this.step = (this.step + 1) % (S.bars * 16);
    }
  }
  playStep(S, step, t, spb) {
    const bar = Math.floor(step / 16), s = step % 16;
    const chord = S.chords[bar % S.chords.length];
    const root = S.root * 2 ** (chord[0] / 12);
    const dst = this.musG;
    if (S.kick.includes(s)) this.osc('sine', 150, 45, t, 0.18, 0.7, dst);
    if (S.snare.includes(s)) this.nz(t, 0.12, 0.35, 'bandpass', 1800, 900, 0.8, dst);
    if (S.hat.includes(s)) this.nz(t, 0.04, 0.12, 'highpass', 7000, null, 1, dst);
    if (S.bass[s] != null) this.osc('triangle', root / 2 * 2 ** (S.bass[s] / 12), 0, t, spb * 1.8, 0.45, dst);
    const ln = S.lead[(bar % 2) * 16 + s];
    if (ln != null) {
      const f = S.root * 2 * 2 ** ((ln + (S.leadShift ? chord[0] * 0 : 0)) / 12);
      this.osc(S.leadWave, f, 0, t, spb * 1.6, 0.13, dst);
      this.osc('sine', f * 2, 0, t, spb, 0.04, dst);
    }
    if (S.stab.includes(s)) chord.forEach(n => this.osc('sine', S.root * 2 ** (n / 12), 0, t, spb * 1.2, 0.07, dst));
  }
}

// semitone offsets relative to root
const SONGS = {
  menu: {
    bpm: 104, root: 261.6, bars: 4, leadWave: 'triangle',
    chords: [[0, 4, 7], [-3, 0, 4], [5, 9, 12], [7, 11, 14]],
    kick: [0, 8], snare: [4, 12], hat: [2, 6, 10, 14], stab: [3, 11],
    bass: { 0: 0, 3: 0, 6: 7, 8: 0, 11: 12, 14: 7 },
    lead: [12, null, 16, null, 19, null, 16, null, 14, null, null, 12, null, null, 9, null,
      12, null, 16, null, 21, null, 19, null, 16, null, 14, null, 12, null, null, null],
  },
  battle: {
    bpm: 132, root: 293.7, bars: 4, leadWave: 'square',
    chords: [[0, 3, 7], [-4, 0, 3], [-2, 2, 5], [-5, -1, 2]],
    kick: [0, 4, 8, 12], snare: [4, 12], hat: [2, 6, 10, 14, 15], stab: [2, 7, 10],
    bass: { 0: 0, 2: 12, 4: 0, 6: 12, 8: 0, 10: 12, 12: 0, 14: 10 },
    lead: [12, null, 15, 17, null, 15, 12, null, 10, null, 12, null, 7, null, null, null,
      12, null, 15, 17, null, 19, 17, 15, 17, null, 15, null, 12, null, 10, null],
  },
};
