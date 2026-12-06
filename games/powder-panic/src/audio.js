// All sound is synthesized: no audio files to download.
let ctx = null, master, sfxBus, musicBus, noiseBuf, brownBuf;
let carve, carveGain, carveFilter, wind, windGain, rumble, rumbleGain;
let musicOn = true, sfxOn = true, muted = false, paused = false;
let seqTimer = null, step = 0, nextTime = 0, musicMode = "menu";

function mkNoise(brown) {
  const len = ctx.sampleRate * 2;
  const b = ctx.createBuffer(1, len, ctx.sampleRate);
  const d = b.getChannelData(0);
  let last = 0;
  for (let i = 0; i < len; i++) {
    const w = Math.random() * 2 - 1;
    if (brown) { last = (last + 0.02 * w) / 1.02; d[i] = last * 3.5; } else d[i] = w;
  }
  return b;
}
function loopNoise(buf) {
  const s = ctx.createBufferSource();
  s.buffer = buf; s.loop = true; s.start();
  return s;
}

export const audio = {
  get ready() { return !!ctx; },
  init() {
    if (ctx) { if (ctx.state === "suspended") ctx.resume(); return; }
    try { ctx = new (window.AudioContext || window.webkitAudioContext)(); } catch (e) { return; }
    master = ctx.createGain(); master.gain.value = 0.8; master.connect(ctx.destination);
    const comp = ctx.createDynamicsCompressor(); comp.threshold.value = -14; comp.ratio.value = 4;
    comp.connect(master);
    sfxBus = ctx.createGain(); sfxBus.connect(comp);
    musicBus = ctx.createGain(); musicBus.gain.value = 0.34; musicBus.connect(comp);
    noiseBuf = mkNoise(false); brownBuf = mkNoise(true);
    // board on snow
    carve = loopNoise(noiseBuf);
    carveFilter = ctx.createBiquadFilter(); carveFilter.type = "bandpass"; carveFilter.frequency.value = 1400; carveFilter.Q.value = 0.7;
    carveGain = ctx.createGain(); carveGain.gain.value = 0;
    carve.connect(carveFilter).connect(carveGain).connect(sfxBus);
    // wind
    wind = loopNoise(noiseBuf);
    const wf = ctx.createBiquadFilter(); wf.type = "lowpass"; wf.frequency.value = 600;
    windGain = ctx.createGain(); windGain.gain.value = 0;
    wind.connect(wf).connect(windGain).connect(sfxBus);
    // avalanche rumble
    rumble = loopNoise(brownBuf);
    const rf = ctx.createBiquadFilter(); rf.type = "lowpass"; rf.frequency.value = 180;
    rumbleGain = ctx.createGain(); rumbleGain.gain.value = 0;
    rumble.connect(rf).connect(rumbleGain).connect(sfxBus);
    this.apply();
    this.startMusic();
  },
  apply() {
    if (!ctx) return;
    const on = !muted && !paused;
    master.gain.setTargetAtTime(on ? 0.8 : 0, ctx.currentTime, 0.05);
    sfxBus.gain.setTargetAtTime(sfxOn ? 1 : 0, ctx.currentTime, 0.05);
    musicBus.gain.setTargetAtTime(musicOn ? 0.34 : 0, ctx.currentTime, 0.05);
  },
  setMusic(v) { musicOn = v; this.apply(); },
  setSfx(v) { sfxOn = v; this.apply(); },
  setMuted(v) { muted = v; this.apply(); },
  setPaused(v) { paused = v; this.apply(); if (ctx) { if (v) ctx.suspend(); else ctx.resume(); } },
  setMusicMode(m) { musicMode = m; },

  // continuous layers
  update(speed, grounded, carveAmt, danger, inPlay) {
    if (!ctx) return;
    const t = ctx.currentTime;
    const sp = Math.min(1, speed / 45);
    carveGain.gain.setTargetAtTime(grounded && inPlay ? (0.05 + sp * 0.12 + carveAmt * 0.12) : 0, t, 0.06);
    carveFilter.frequency.setTargetAtTime(900 + sp * 1400 + carveAmt * 900, t, 0.1);
    windGain.gain.setTargetAtTime(inPlay ? (0.03 + sp * 0.1 + (grounded ? 0 : 0.08)) : 0.015, t, 0.2);
    rumbleGain.gain.setTargetAtTime(inPlay ? danger * 0.9 : 0, t, 0.15);
  },

  tone(freq, dur, type = "sine", vol = 0.2, when = 0, slide = 0, bus = sfxBus) {
    if (!ctx) return;
    const t = ctx.currentTime + when;
    const o = ctx.createOscillator(); o.type = type; o.frequency.setValueAtTime(freq, t);
    if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq * slide), t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(vol, t + 0.008);
    g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    o.connect(g).connect(bus);
    o.start(t); o.stop(t + dur + 0.02);
  },
  noise(dur, vol, type, f0, f1, when = 0, q = 1, bus = sfxBus) {
    if (!ctx) return;
    const t = ctx.currentTime + when;
    const s = ctx.createBufferSource(); s.buffer = noiseBuf;
    const f = ctx.createBiquadFilter(); f.type = type; f.Q.value = q;
    f.frequency.setValueAtTime(f0, t); f.frequency.exponentialRampToValueAtTime(Math.max(30, f1), t + dur);
    const g = ctx.createGain();
    g.gain.setValueAtTime(vol, t); g.gain.exponentialRampToValueAtTime(0.0001, t + dur);
    s.connect(f).connect(g).connect(bus);
    s.start(t, Math.random() * 1.5); s.stop(t + dur + 0.02);
  },

  coin(streak = 0) {
    const k = Math.pow(2, (Math.min(streak, 12) % 13) / 24);
    this.tone(1318 * k, 0.09, "square", 0.05);
    this.tone(1976 * k, 0.22, "sine", 0.09, 0.05);
  },
  gem() { [1568, 1976, 2349, 3136].forEach((f, i) => this.tone(f, 0.25, "sine", 0.08, i * 0.05)); },
  jump() { this.noise(0.18, 0.18, "highpass", 1200, 4000); this.tone(220, 0.12, "triangle", 0.08, 0, 1.8); },
  launch() { this.noise(0.5, 0.25, "bandpass", 500, 3000, 0, 0.8); this.tone(180, 0.35, "sawtooth", 0.05, 0, 3); },
  land(hard) { this.tone(110, 0.2, "sine", 0.35 * (0.5 + hard), 0, 0.4); this.noise(0.25, 0.25 * (0.5 + hard), "lowpass", 2500, 300); },
  trick(n, perfect) {
    const base = [523, 659, 784, 1047, 1319, 1568];
    const notes = base.slice(0, Math.min(6, 3 + n));
    notes.forEach((f, i) => this.tone(f, 0.22, "square", 0.045, i * 0.055));
    notes.forEach((f, i) => this.tone(f * 2, 0.3, "sine", 0.05, i * 0.055 + 0.01));
    if (perfect) this.tone(2093, 0.6, "sine", 0.08, notes.length * 0.055);
  },
  crash() { this.noise(0.6, 0.5, "lowpass", 3000, 200); this.tone(90, 0.4, "sine", 0.5, 0, 0.3); this.tone(300, 0.3, "square", 0.05, 0, 0.3); },
  smash() { this.noise(0.3, 0.35, "bandpass", 1800, 400, 0, 0.9); this.tone(160, 0.15, "triangle", 0.2, 0, 0.5); },
  pole() { this.tone(900, 0.12, "triangle", 0.1, 0, 0.6); this.noise(0.1, 0.1, "highpass", 3000, 2000); },
  gate() { this.tone(1046, 0.12, "triangle", 0.1); this.tone(1568, 0.18, "triangle", 0.1, 0.07); },
  power() { [523, 659, 784, 1047, 1319].forEach((f, i) => this.tone(f, 0.18, "sawtooth", 0.045, i * 0.04)); this.noise(0.4, 0.12, "highpass", 2000, 8000); },
  boost() { this.noise(0.6, 0.3, "bandpass", 400, 4000, 0, 1.2); this.tone(200, 0.5, "sawtooth", 0.06, 0, 4); },
  shieldBreak() { this.noise(0.4, 0.35, "highpass", 6000, 1500); [1800, 1200, 800].forEach((f, i) => this.tone(f, 0.15, "square", 0.05, i * 0.04)); },
  roar() { this.tone(110, 0.9, "sawtooth", 0.18, 0, 0.6); this.tone(165, 0.9, "sawtooth", 0.12, 0.02, 0.55); this.noise(0.9, 0.25, "bandpass", 600, 200, 0, 2); },
  rumbleHit() { this.noise(1.5, 0.6, "lowpass", 400, 60); this.tone(55, 1.4, "sine", 0.5, 0, 0.5); },
  click() { this.tone(660, 0.06, "square", 0.05); this.tone(990, 0.08, "sine", 0.06, 0.03); },
  buy() { [784, 988, 1175, 1568].forEach((f, i) => this.tone(f, 0.2, "triangle", 0.09, i * 0.06)); },
  deny() { this.tone(220, 0.15, "square", 0.06); this.tone(180, 0.2, "square", 0.06, 0.1); },
  go() { this.tone(523, 0.15, "square", 0.06); this.tone(784, 0.3, "square", 0.07, 0.12); this.tone(1047, 0.45, "sine", 0.08, 0.24); },
  mission() { [659, 784, 988, 1319, 1568].forEach((f, i) => this.tone(f, 0.3, "triangle", 0.08, i * 0.07)); },
  over() { [523, 440, 349, 262].forEach((f, i) => this.tone(f, 0.35, "triangle", 0.09, i * 0.14)); },

  // ---------------- music ----------------
  startMusic() {
    if (seqTimer) return;
    nextTime = ctx.currentTime + 0.1;
    step = 0;
    seqTimer = setInterval(() => this.schedule(), 40);
  },
  schedule() {
    if (!ctx || ctx.state !== "running") return;
    const bpm = 128, stepDur = 60 / bpm / 4;
    while (nextTime < ctx.currentTime + 0.15) {
      this.playStep(step, nextTime - ctx.currentTime, stepDur);
      nextTime += stepDur;
      step = (step + 1) % 128;
    }
  },
  playStep(st, when, sd) {
    // progression: F  C  G  Am (two bars each)
    const prog = [[53, 57, 60, 64], [48, 52, 55, 59], [43, 50, 55, 59], [45, 52, 57, 60]];
    const bar = Math.floor(st / 32) % 4;
    const chord = prog[bar];
    const s16 = st % 16;
    const f = (n) => 440 * Math.pow(2, (n - 69) / 12);
    const play = musicMode === "play";
    // bass
    if (s16 % 4 === 0 || (play && s16 % 4 === 3 && s16 !== 15)) this.tone(f(chord[0] - 12), sd * 1.8, "triangle", 0.22, when, 1, musicBus);
    // arp
    const arpN = [0, 1, 2, 3, 2, 1, 2, 3];
    if (play || s16 % 2 === 0) {
      const n = chord[arpN[st % 8]] + 12 + (st % 16 >= 8 ? 0 : 0);
      this.tone(f(n), sd * 1.4, "square", play ? 0.035 : 0.025, when, 1, musicBus);
    }
    // pad on bar start
    if (st % 32 === 0) chord.forEach((n) => this.tone(f(n + 12), sd * 30, "sine", 0.03, when, 1, musicBus));
    // lead hook (play only)
    if (play) {
      const hook = [76, -1, 79, -1, 81, 79, 76, -1, 74, -1, 76, -1, 72, -1, -1, -1];
      const hook2 = [72, -1, 74, -1, 76, 74, 72, -1, 71, -1, 72, -1, 67, -1, -1, -1];
      const part = Math.floor(st / 64) % 2 ? hook2 : hook;
      const n = part[s16];
      if (n > 0 && (Math.floor(st / 16) % 2 === 0)) this.tone(f(n), sd * 2.2, "triangle", 0.06, when, 1, musicBus);
      // drums
      if (s16 % 4 === 0) { this.tone(130, 0.18, "sine", 0.4, when, 0.35, musicBus); }
      if (s16 === 4 || s16 === 12) this.noise(0.14, 0.16, "bandpass", 1800, 900, when, 0.8, musicBus);
      if (s16 % 2 === 1) this.noise(0.04, 0.06, "highpass", 8000, 7000, when, 1, musicBus);
    }
  },
};

// gameplay sounds stay quiet while the menu's background run plays itself
audio.gameOn = true;
for (const k of ["coin", "gem", "jump", "launch", "land", "trick", "crash", "smash", "pole", "gate", "power", "boost", "shieldBreak", "roar"]) {
  const f = audio[k];
  audio[k] = function (...args) { if (audio.gameOn) return f.apply(audio, args); };
}
