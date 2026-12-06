// All sound is synthesized: a cozy marimba-and-music-box soundtrack that changes mood with depth,
// and little effect sounds. No audio files.

import { mulberry } from "./util.js";

let ctx = null, master, sfxBus, musBus, comp, delay, delayFb, noiseBuf;
const vol = { sfx: 0.8, music: 0.55 };
let muted = false;

export function initAudio() {
  if (ctx) { if (ctx.state === "suspended") ctx.resume(); return; }
  try {
    ctx = new (window.AudioContext || window.webkitAudioContext)();
  } catch (e) { return; }
  comp = ctx.createDynamicsCompressor();
  comp.threshold.value = -14; comp.ratio.value = 4;
  master = ctx.createGain(); master.gain.value = 0.9;
  sfxBus = ctx.createGain(); sfxBus.gain.value = vol.sfx;
  musBus = ctx.createGain(); musBus.gain.value = vol.music * 0.5;
  delay = ctx.createDelay(1); delay.delayTime.value = 0.33;
  delayFb = ctx.createGain(); delayFb.gain.value = 0.28;
  const dLp = ctx.createBiquadFilter(); dLp.type = "lowpass"; dLp.frequency.value = 2200;
  delay.connect(dLp); dLp.connect(delayFb); delayFb.connect(delay); dLp.connect(musBus);
  sfxBus.connect(comp); musBus.connect(comp); comp.connect(master); master.connect(ctx.destination);
  noiseBuf = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = noiseBuf.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  startScheduler();
}
export function setVolumes(sfx, music) {
  vol.sfx = sfx; vol.music = music;
  if (!ctx) return;
  sfxBus.gain.setTargetAtTime(muted ? 0 : sfx, ctx.currentTime, 0.05);
  musBus.gain.setTargetAtTime(muted ? 0 : music * 0.5, ctx.currentTime, 0.05);
}
export function setMuted(m) { muted = m; setVolumes(vol.sfx, vol.music); }
export function suspendAudio(s) { if (!ctx) return; s ? ctx.suspend() : ctx.resume(); }

// ---------- building blocks ----------
function env(g, t, a, peak, dec, sus = 0, rel = 0.05) {
  g.gain.setValueAtTime(0.0001, t);
  g.gain.exponentialRampToValueAtTime(peak, t + a);
  g.gain.exponentialRampToValueAtTime(Math.max(0.0001, sus || 0.0001), t + a + dec);
  if (sus) g.gain.setTargetAtTime(0.0001, t + a + dec + rel, rel);
}
function tone(freq, t, dur, { type = "sine", vol: v = 0.3, bus, a = 0.005, slide = 0, lp = 0, det = 0 } = {}) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t);
  if (det) o.detune.value = det;
  if (slide) o.frequency.exponentialRampToValueAtTime(Math.max(20, freq * slide), t + dur);
  env(g, t, a, v, dur);
  let n = o;
  if (lp) { const f = ctx.createBiquadFilter(); f.type = "lowpass"; f.frequency.value = lp; o.connect(f); n = f; }
  n.connect(g); g.connect(bus || sfxBus);
  o.start(t); o.stop(t + a + dur + 0.05);
  return g;
}
function noise(t, dur, { vol: v = 0.3, f = 1200, q = 1, type = "bandpass", bus, slide = 0, a = 0.003 } = {}) {
  const s = ctx.createBufferSource(), fl = ctx.createBiquadFilter(), g = ctx.createGain();
  s.buffer = noiseBuf; s.loop = true;
  fl.type = type; fl.frequency.setValueAtTime(f, t); fl.Q.value = q;
  if (slide) fl.frequency.exponentialRampToValueAtTime(Math.max(40, f * slide), t + dur);
  env(g, t, a, v, dur);
  s.connect(fl); fl.connect(g); g.connect(bus || sfxBus);
  s.start(t, Math.random() * 0.5); s.stop(t + dur + 0.1);
}
const mtof = (m) => 440 * Math.pow(2, (m - 69) / 12);
const now = () => ctx.currentTime;
let lastAt = {};
function throttle(name, gap) {
  const t = performance.now();
  if (lastAt[name] && t - lastAt[name] < gap) return true;
  lastAt[name] = t;
  return false;
}

// ---------- effects ----------
export const sfx = {
  dig(hard = 1) {
    if (!ctx || throttle("dig", 70)) return;
    const t = now(), f = 300 + Math.min(1600, hard * 120) + Math.random() * 200;
    noise(t, 0.07, { vol: 0.16, f, q: 2.5 });
    tone(f * 0.4, t, 0.04, { type: "square", vol: 0.04, lp: 900 });
  },
  dug(hard = 1) {
    if (!ctx) return;
    const t = now();
    noise(t, 0.16, { vol: 0.25, f: 500 + hard * 60, q: 0.8, slide: 0.4 });
    tone(140 + hard * 8, t, 0.1, { type: "triangle", vol: 0.12, slide: 0.5 });
  },
  ore(tier = 0) {
    if (!ctx) return;
    const t = now(), base = 72 + Math.min(tier, 11) * 1.5;
    [0, 4, 7, 12].forEach((s, i) => tone(mtof(base + s), t + i * 0.045, 0.22, { type: "sine", vol: 0.12 }));
    tone(mtof(base + 24), t + 0.12, 0.3, { type: "triangle", vol: 0.04 });
  },
  coin(n = 1) {
    if (!ctx) return;
    const t = now(), k = Math.min(12, n);
    for (let i = 0; i < k; i++) { tone(1800 + (i % 3) * 300, t + i * 0.055, 0.09, { type: "square", vol: 0.05, lp: 4000 }); tone(2700 + (i % 2) * 400, t + i * 0.055 + 0.03, 0.12, { type: "sine", vol: 0.06 }); }
  },
  step() {
    if (!ctx || throttle("step", 110)) return;
    noise(now(), 0.04, { vol: 0.06, f: 700 + Math.random() * 300, q: 1.5 });
  },
  land(n) {
    if (!ctx) return;
    const t = now();
    tone(90, t, 0.18, { type: "sine", vol: Math.min(0.5, 0.15 + n * 0.04), slide: 0.5 });
    noise(t, 0.2, { vol: 0.2, f: 400, q: 0.7, slide: 0.5 });
  },
  hurt() {
    if (!ctx || throttle("hurt", 150)) return;
    const t = now();
    tone(520, t, 0.16, { type: "square", vol: 0.1, slide: 0.45, lp: 2400 });
    tone(260, t + 0.05, 0.18, { type: "triangle", vol: 0.12, slide: 0.6 });
  },
  hit() {
    if (!ctx || throttle("hit", 60)) return;
    const t = now();
    noise(t, 0.08, { vol: 0.25, f: 2200, q: 1.2 });
    tone(220, t, 0.08, { type: "square", vol: 0.08, slide: 0.5, lp: 1800 });
  },
  pop() {
    if (!ctx) return;
    const t = now();
    tone(400, t, 0.12, { type: "sine", vol: 0.2, slide: 2.4 });
    noise(t, 0.18, { vol: 0.14, f: 1500, q: 0.6, slide: 0.3 });
  },
  boom(big = 1) {
    if (!ctx) return;
    const t = now();
    tone(70, t, 0.6 * big, { type: "sine", vol: 0.55, slide: 0.35 });
    noise(t, 0.9 * big, { vol: 0.5, f: 900, q: 0.5, slide: 0.12, type: "lowpass" });
    noise(t, 0.25, { vol: 0.25, f: 3000, q: 0.8, slide: 0.3 });
  },
  fuse() {
    if (!ctx) return;
    const t = now();
    for (let i = 0; i < 6; i++) noise(t + i * 0.12, 0.08, { vol: 0.07, f: 5000 + Math.random() * 2000, q: 2 });
  },
  chest() {
    if (!ctx) return;
    const t = now();
    [0, 4, 7, 11, 14].forEach((s, i) => tone(mtof(67 + s), t + i * 0.07, 0.35, { type: "triangle", vol: 0.11 }));
    this.coin(5);
  },
  relic() {
    if (!ctx) return;
    const t = now();
    [[60, 64, 67], [65, 69, 72], [67, 71, 74], [72, 76, 79, 84]].forEach((ch, i) =>
      ch.forEach((m) => tone(mtof(m), t + i * 0.18, i === 3 ? 1.1 : 0.3, { type: "triangle", vol: 0.08 })));
    tone(mtof(96), t + 0.54, 0.8, { type: "sine", vol: 0.05 });
  },
  upgrade() {
    if (!ctx) return;
    const t = now();
    [0, 7, 12, 16, 19, 24].forEach((s, i) => tone(mtof(60 + s), t + i * 0.06, 0.3, { type: "square", vol: 0.05, lp: 3000 }));
    noise(t + 0.3, 0.5, { vol: 0.06, f: 8000, q: 1, slide: 0.5 });
  },
  buy() { if (!ctx) return; const t = now(); tone(880, t, 0.08, { vol: 0.12 }); tone(1320, t + 0.07, 0.14, { vol: 0.12 }); },
  click() { if (!ctx) return; tone(660, now(), 0.04, { type: "triangle", vol: 0.1 }); },
  nope() { if (!ctx || throttle("nope", 350)) return; const t = now(); tone(180, t, 0.09, { type: "square", vol: 0.08, lp: 1200 }); tone(140, t + 0.09, 0.12, { type: "square", vol: 0.08, lp: 1200 }); },
  clink() { if (!ctx || throttle("clink", 300)) return; const t = now(); tone(2400, t, 0.12, { type: "triangle", vol: 0.12 }); tone(3100, t + 0.02, 0.2, { type: "sine", vol: 0.06 }); },
  warn() { if (!ctx || throttle("warn", 2500)) return; const t = now(); tone(880, t, 0.1, { type: "square", vol: 0.05, lp: 2000 }); tone(660, t + 0.14, 0.14, { type: "square", vol: 0.05, lp: 2000 }); },
  faint() { if (!ctx) return; const t = now(); [67, 64, 60, 55].forEach((m, i) => tone(mtof(m), t + i * 0.2, 0.4, { type: "triangle", vol: 0.12 })); },
  tube() { if (!ctx) return; const t = now(); noise(t, 0.9, { vol: 0.3, f: 300, q: 2, slide: 8 }); tone(200, t, 0.8, { vol: 0.1, slide: 4 }); },
  roar() { if (!ctx) return; const t = now(); tone(60, t, 1.4, { type: "sawtooth", vol: 0.22, slide: 0.6, lp: 600 }); tone(90, t, 1.2, { type: "sawtooth", vol: 0.15, slide: 0.5, lp: 900, det: 20 }); noise(t, 1.3, { vol: 0.3, f: 300, q: 0.6, type: "lowpass" }); },
  rumble() { if (!ctx || throttle("rumble", 400)) return; noise(now(), 0.5, { vol: 0.18, f: 160, q: 0.8, type: "lowpass" }); },
  hiss() { if (!ctx || throttle("hiss", 300)) return; noise(now(), 0.35, { vol: 0.15, f: 4000, q: 0.5, type: "highpass" }); },
  crack() { if (!ctx) return; const t = now(); noise(t, 0.05, { vol: 0.25, f: 4000, q: 3 }); tone(3000, t, 0.06, { type: "triangle", vol: 0.06, slide: 0.5 }); },
  station() { if (!ctx) return; const t = now(); [72, 76, 79, 84].forEach((m, i) => tone(mtof(m), t + i * 0.08, 0.25, { type: "sine", vol: 0.12 })); },
  win() {
    if (!ctx) return;
    const t = now();
    const mel = [72, 76, 79, 84, 79, 84, 88, 91];
    mel.forEach((m, i) => { tone(mtof(m), t + i * 0.14, 0.4, { type: "triangle", vol: 0.12 }); tone(mtof(m - 24), t + i * 0.14, 0.3, { type: "sine", vol: 0.1 }); });
  },
};

// ---------- music ----------
// Each track: tempo, root, scale, chord degrees per bar, and a voice set. 10 = the surface town.
const MAJ = [0, 2, 4, 5, 7, 9, 11], DOR = [0, 2, 3, 5, 7, 9, 10], MIN = [0, 2, 3, 5, 7, 8, 10], LYD = [0, 2, 4, 6, 7, 9, 11], PHR = [0, 1, 3, 5, 7, 8, 10];
const TRACKS = {
  10: { bpm: 104, root: 60, sc: MAJ, prog: [0, 4, 5, 3], lead: "box", perc: 1, density: 0.75 },
  0: { bpm: 96, root: 62, sc: MAJ, prog: [0, 3, 4, 0], lead: "marimba", perc: 1, density: 0.6 },
  1: { bpm: 92, root: 57, sc: DOR, prog: [0, 3, 0, 4], lead: "marimba", perc: 1, density: 0.6 },
  2: { bpm: 84, root: 55, sc: MIN, prog: [0, 5, 3, 4], lead: "box", perc: 0, density: 0.45 },
  3: { bpm: 88, root: 58, sc: LYD, prog: [0, 1, 0, 4], lead: "box", perc: 1, density: 0.55 },
  4: { bpm: 78, root: 59, sc: MIN, prog: [0, 5, 2, 6], lead: "bell", perc: 0, density: 0.4 },
  5: { bpm: 90, root: 53, sc: DOR, prog: [0, 6, 3, 4], lead: "marimba", perc: 1, density: 0.55 },
  6: { bpm: 96, root: 61, sc: LYD, prog: [0, 4, 1, 5], lead: "bell", perc: 1, density: 0.6 },
  7: { bpm: 86, root: 52, sc: PHR, prog: [0, 1, 0, 6], lead: "marimba", perc: 1, density: 0.5 },
  8: { bpm: 100, root: 50, sc: PHR, prog: [0, 1, 5, 4], lead: "marimba", perc: 2, density: 0.65 },
  9: { bpm: 148, root: 50, sc: MIN, prog: [0, 5, 6, 4], lead: "lead", perc: 3, density: 0.9 },
};
let cur = null, want = 10, step = 0, nextT = 0, musicOn = true, patterns = {};
function pattern(id) {
  if (patterns[id]) return patterns[id];
  const r = mulberry(id * 7919 + 3), tr = TRACKS[id];
  const bars = [];
  for (let b = 0; b < 4; b++) {
    const steps = [];
    for (let s = 0; s < 16; s++) {
      const strong = s % 4 === 0;
      if (r() < (strong ? 0.9 : tr.density * 0.6)) steps.push({ s, deg: [0, 2, 4, 2, 4, 6, 7][Math.floor(r() * 7)] + (r() < 0.2 ? 7 : 0), len: r() < 0.3 ? 2 : 1 });
    }
    bars.push(steps);
  }
  return (patterns[id] = bars);
}
function scaleNote(tr, deg, oct = 0) {
  const n = tr.sc.length, d = ((deg % n) + n) % n, o = Math.floor(deg / n);
  return tr.root + tr.sc[d] + 12 * (o + oct);
}
function voice(kind, m, t, len) {
  const f = mtof(m);
  if (kind === "marimba") { tone(f, t, 0.35 * len, { vol: 0.16, bus: musBus }); tone(f * 4, t, 0.06, { vol: 0.04, bus: musBus }); tone(f * 10, t, 0.02, { vol: 0.015, bus: musBus }); }
  else if (kind === "box") { tone(f * 2, t, 0.5 * len, { vol: 0.07, bus: musBus }); tone(f * 6, t, 0.12, { vol: 0.02, bus: musBus }); const g = tone(f * 2, t, 0.4, { vol: 0.03, bus: musBus }); g.connect(delay); }
  else if (kind === "bell") { tone(f * 2, t, 1.1 * len, { vol: 0.06, bus: musBus }); tone(f * 5.4, t, 0.4, { vol: 0.02, bus: musBus }); const g = tone(f * 2, t, 0.8, { vol: 0.03, bus: musBus }); g.connect(delay); }
  else { tone(f, t, 0.18 * len, { type: "square", vol: 0.05, bus: musBus, lp: 2600 }); tone(f, t, 0.18 * len, { type: "sawtooth", vol: 0.03, bus: musBus, lp: 1800, det: 8 }); }
}
function scheduleStep(t) {
  const tr = TRACKS[cur], bar = Math.floor(step / 16) % 4, s = step % 16, spb = 60 / tr.bpm / 4;
  const chord = tr.prog[bar];
  // bass on beats
  if (s % 8 === 0 || (tr.perc >= 2 && s % 4 === 0)) tone(mtof(scaleNote(tr, chord, -2)), t, spb * (s % 8 === 0 ? 6 : 3), { type: "triangle", vol: 0.16, bus: musBus, lp: 600 });
  // pad at bar start
  if (s === 0) [0, 2, 4].forEach((k) => tone(mtof(scaleNote(tr, chord + k, -1)), t, spb * 15, { type: "sine", vol: 0.035, bus: musBus, a: 0.25 }));
  // lead
  const n = pattern(cur)[bar].find((e) => e.s === s);
  if (n) voice(tr.lead, scaleNote(tr, chord + n.deg, 0), t, n.len);
  // percussion
  if (tr.perc >= 1 && s % 4 === 2) noise(t, 0.03, { vol: 0.035, f: 7000, q: 1, bus: musBus });
  if (tr.perc >= 2 && s % 8 === 4) noise(t, 0.12, { vol: 0.08, f: 1800, q: 0.7, bus: musBus });
  if (tr.perc >= 3) {
    if (s % 4 === 0) tone(110, t, 0.12, { vol: 0.3, slide: 0.4, bus: musBus });
    if (s % 8 === 4) noise(t, 0.14, { vol: 0.16, f: 1600, q: 0.6, bus: musBus });
    if (s % 2 === 1) noise(t, 0.02, { vol: 0.04, f: 9000, q: 1, bus: musBus });
  }
}
function startScheduler() {
  nextT = ctx.currentTime + 0.1;
  setInterval(() => {
    if (!ctx || ctx.state !== "running") return;
    while (nextT < ctx.currentTime + 0.2) {
      if (cur == null || (want !== cur && step % 16 === 0)) { cur = want; step = 0; }
      if (musicOn) scheduleStep(nextT);
      nextT += 60 / TRACKS[cur].bpm / 4;
      step++;
    }
  }, 30);
}
export function setTrack(id) { if (TRACKS[id]) want = id; }
export function setMusicOn(on) { musicOn = on; }
