// Ruinspire's music: a small chiptune band (pulse lead, triangle bass, a soft pulse arpeggio, noise drums) playing
// hand-written loops. "calm" plays on the title and the climb between fights, "battle" in fights, "boss" against the
// bosses. Tracks change with a short crossfade on a beat; the band hushes when the game is muted or hidden.

const SEMI = { C: 0, D: 2, E: 4, F: 5, G: 7, A: 9, B: 11 };
/** "A4", "C#5", "Bb3" → frequency in Hz */
export function hz(n) {
  const m = /^([A-G])([#b]?)(\d)$/.exec(n);
  if (!m) throw new Error("bad note " + n);
  return 440 * 2 ** ((SEMI[m[1]] + (m[2] === "#" ? 1 : m[2] === "b" ? -1 : 0) + (+m[3] + 1) * 12 - 69) / 12);
}

// Each part is a list of bars, a bar is 16 sixteenth-note steps: a note starts a note, "-" holds it, "." rests.
// Drums: k kick, s snare, h hat, x kick and hat, "." nothing.
const TRACKS = {
  calm: {
    bpm: 84,
    lead: [
      "E5 - - - - - D5 - C5 - - - B4 - C5 -",
      "A4 - - - - - - - . . . . C5 - D5 -",
      "E5 - - - G5 - - - E5 - D5 - C5 - - -",
      "D5 - - - - - - - . . . . B4 - C5 -",
      "E5 - - - - - D5 - C5 - - - E5 - A5 -",
      "G5 - - - F5 - - - E5 - - - D5 - C5 -",
      "D5 - - - F5 - - - A5 - - - G5 - F5 -",
      "E5 - - - - - - - G#4 - - - B4 - - -",
    ],
    arp: [
      "A3 . C4 . E4 . A4 . E4 . C4 . E4 . C4 .",
      "F3 . A3 . C4 . F4 . C4 . A3 . C4 . A3 .",
      "C4 . E4 . G4 . C5 . G4 . E4 . G4 . E4 .",
      "G3 . B3 . D4 . G4 . D4 . B3 . D4 . B3 .",
      "A3 . C4 . E4 . A4 . E4 . C4 . E4 . C4 .",
      "F3 . A3 . C4 . F4 . C4 . A3 . C4 . A3 .",
      "D4 . F4 . A4 . D5 . A4 . F4 . A4 . F4 .",
      "E3 . G#3 . B3 . E4 . B3 . G#3 . B3 . G#3 .",
    ],
    bass: [
      "A2 - - - - - . . E2 - - - - - . .",
      "F2 - - - - - . . C3 - - - - - . .",
      "C3 - - - - - . . G2 - - - - - . .",
      "G2 - - - - - . . D3 - - - - - . .",
      "A2 - - - - - . . E2 - - - - - . .",
      "F2 - - - - - . . C3 - - - - - . .",
      "D3 - - - - - . . A2 - - - - - . .",
      "E2 - - - - - . . B2 - - - G#2 - . .",
    ],
    drum: ["k . . . h . . . . . k . h . . .", "k . . . h . . . . . k . h . . h"],
    mix: { lead: 0.034, arp: 0.016, bass: 0.07, k: 0.09, s: 0.04, h: 0.012 },
  },
  battle: {
    bpm: 132,
    lead: [
      "A4 - C5 - E5 - A5 - G5 - E5 - D5 - E5 -",
      "F5 - - - E5 - C5 - A4 - - - C5 - - -",
      "D5 - - - B4 - G4 - B4 - D5 - G5 - F5 -",
      "E5 - - - - - - - . . A4 - B4 - C5 -",
      "E5 - - - A5 - - - G5 - E5 - C5 - E5 -",
      "F5 - - - A5 - - - G5 - F5 - E5 - C5 -",
      "D5 - G5 - - - F5 - E5 - D5 - B4 - G4 -",
      "G#4 - - - B4 - - - E5 - - - - - . .",
    ],
    arp: [
      "A4 E4 C4 E4 A4 E4 C4 E4 A4 E4 C4 E4 A4 E4 C4 E4",
      "A4 F4 C4 F4 A4 F4 C4 F4 A4 F4 C4 F4 A4 F4 C4 F4",
      "B4 G4 D4 G4 B4 G4 D4 G4 B4 G4 D4 G4 B4 G4 D4 G4",
      "A4 E4 C4 E4 A4 E4 C4 E4 A4 E4 C4 E4 A4 E4 C4 E4",
      "A4 E4 C4 E4 A4 E4 C4 E4 A4 E4 C4 E4 A4 E4 C4 E4",
      "A4 F4 C4 F4 A4 F4 C4 F4 A4 F4 C4 F4 A4 F4 C4 F4",
      "B4 G4 D4 G4 B4 G4 D4 G4 B4 G4 D4 G4 B4 G4 D4 G4",
      "B4 G#4 E4 G#4 B4 G#4 E4 G#4 B4 G#4 E4 G#4 B4 G#4 E4 G#4",
    ],
    bass: [
      "A2 . A3 . A2 . A3 . A2 . A3 . A2 . A3 .",
      "F2 . F3 . F2 . F3 . F2 . F3 . F2 . F3 .",
      "G2 . G3 . G2 . G3 . G2 . G3 . G2 . G3 .",
      "A2 . A3 . A2 . A3 . A2 . A3 . C3 . B2 .",
      "A2 . A3 . A2 . A3 . A2 . A3 . A2 . A3 .",
      "F2 . F3 . F2 . F3 . F2 . F3 . F2 . F3 .",
      "G2 . G3 . G2 . G3 . G2 . G3 . G2 . G3 .",
      "E2 . E3 . E2 . E3 . E2 . E3 . G#2 . B2 .",
    ],
    drum: [
      "k . h . s . h . k . h k s . h .",
      "k . h . s . h . k . h k s . h .",
      "k . h . s . h . k . h k s . h .",
      "k . h . s . h . k . s . s s s s",
    ],
    mix: { lead: 0.03, arp: 0.009, bass: 0.075, k: 0.12, s: 0.05, h: 0.016 },
  },
  boss: {
    bpm: 140,
    lead: [
      "E5 - - - - - - - B4 - - - E5 - G5 -",
      "F#5 - - - E5 - - - D5 - - - B4 - - -",
      "C5 - - - - - - - A4 - - - C5 - F5 -",
      "E5 - - - D5 - - - C5 - - - A4 - - -",
      "B4 - E5 - G5 - B5 - A5 - G5 - F#5 - G5 -",
      "E5 - - - - - - - . . . . E5 - F#5 -",
      "G5 - - - F#5 - - - E5 - - - D5 - - -",
      "D#5 - - - - - - - F#5 - - - B5 - - -",
    ],
    arp: [
      "E4 G4 B4 G4 E4 G4 B4 G4 E4 G4 B4 G4 E4 G4 B4 G4",
      "E4 G4 B4 G4 E4 G4 B4 G4 E4 G4 B4 G4 E4 G4 B4 G4",
      "F4 A4 C5 A4 F4 A4 C5 A4 F4 A4 C5 A4 F4 A4 C5 A4",
      "F4 A4 C5 A4 F4 A4 C5 A4 F4 A4 C5 A4 F4 A4 C5 A4",
      "E4 G4 B4 G4 E4 G4 B4 G4 E4 G4 B4 G4 E4 G4 B4 G4",
      "E4 G4 B4 G4 E4 G4 B4 G4 E4 G4 B4 G4 E4 G4 B4 G4",
      "D4 F#4 A4 F#4 D4 F#4 A4 F#4 D4 F#4 A4 F#4 D4 F#4 A4 F#4",
      "D#4 F#4 B4 F#4 D#4 F#4 B4 F#4 D#4 F#4 B4 F#4 D#4 F#4 B4 F#4",
    ],
    bass: [
      "E2 . E2 . E3 . E2 . E2 . E2 . E3 . D3 .",
      "E2 . E2 . E3 . E2 . E2 . E2 . G2 . F#2 .",
      "F2 . F2 . F3 . F2 . F2 . F2 . F3 . E3 .",
      "F2 . F2 . F3 . F2 . F2 . F2 . A2 . G2 .",
      "E2 . E2 . E3 . E2 . E2 . E2 . E3 . D3 .",
      "E2 . E2 . E3 . E2 . E2 . E2 . G2 . F#2 .",
      "D2 . D2 . D3 . D2 . D2 . D2 . D3 . C3 .",
      "B2 . B2 . B3 . B2 . B2 . B2 . D#3 . F#3 .",
    ],
    drum: [
      "k . h k s . h . k k h . s . h h",
      "k . h k s . h . k k h . s . h h",
      "k . h k s . h . k k h . s . h h",
      "k . h k s . h . k . s . s s s s",
    ],
    mix: { lead: 0.03, arp: 0.009, bass: 0.08, k: 0.13, s: 0.055, h: 0.016 },
  },
};

// turn the bars into steps: each step is null or { f, len } (len in steps), drums as letters
function parse(bars) {
  const toks = bars.join(" ").trim().split(/\s+/), out = new Array(toks.length).fill(null);
  for (let i = 0; i < toks.length; i++) {
    const t = toks[i];
    if (t === "-" || t === ".") continue;
    let len = 1;
    while (i + len < toks.length && toks[i + len] === "-") len++;
    out[i] = { f: hz(t), len };
  }
  return out;
}
const SONGS = {};
for (const [name, T] of Object.entries(TRACKS)) {
  const steps = T.lead.length * 16;
  const drums = T.drum.join(" ").trim().split(/\s+/);
  SONGS[name] = { bpm: T.bpm, steps, mix: T.mix, lead: parse(T.lead), arp: parse(T.arp), bass: parse(T.bass), drum: drums };
}

// ---------- the instruments ----------
const WAVES = new WeakMap();
function pulse(ctx, duty) {
  let m = WAVES.get(ctx);
  if (!m) WAVES.set(ctx, (m = {}));
  if (m[duty]) return m[duty];
  const n = 40, re = new Float32Array(n), im = new Float32Array(n);
  for (let k = 1; k < n; k++) re[k] = (2 / (k * Math.PI)) * Math.sin(k * Math.PI * duty);
  return (m[duty] = ctx.createPeriodicWave(re, im));
}
const NOISE = new WeakMap();
function noiseBuf(ctx) {
  let b = NOISE.get(ctx);
  if (b) return b;
  b = ctx.createBuffer(1, ctx.sampleRate, ctx.sampleRate);
  const d = b.getChannelData(0);
  for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
  NOISE.set(ctx, b);
  return b;
}
function tone(ctx, dest, wave, f, t, len, vol, rel) {
  const o = ctx.createOscillator(), g = ctx.createGain();
  if (typeof wave === "string") o.type = wave; else o.setPeriodicWave(wave);
  o.frequency.setValueAtTime(f, t);
  g.gain.setValueAtTime(0, t);
  g.gain.linearRampToValueAtTime(vol, t + 0.008);
  g.gain.setTargetAtTime(vol * 0.6, t + 0.02, 0.09);
  g.gain.setTargetAtTime(0, t + len, rel);
  o.connect(g).connect(dest);
  o.start(t);
  o.stop(t + len + rel * 6 + 0.02);
}
function drum(ctx, dest, kind, t, vol) {
  if (kind === "k") {
    const o = ctx.createOscillator(), g = ctx.createGain();
    o.frequency.setValueAtTime(140, t);
    o.frequency.exponentialRampToValueAtTime(45, t + 0.11);
    g.gain.setValueAtTime(vol, t);
    g.gain.exponentialRampToValueAtTime(0.0001, t + 0.17);
    o.connect(g).connect(dest);
    o.start(t); o.stop(t + 0.19);
    return;
  }
  const s = ctx.createBufferSource(), f = ctx.createBiquadFilter(), g = ctx.createGain(), hat = kind === "h", d = hat ? 0.04 : 0.13;
  s.buffer = noiseBuf(ctx);
  f.type = hat ? "highpass" : "bandpass";
  f.frequency.value = hat ? 7200 : 1700;
  f.Q.value = hat ? 0.7 : 0.8;
  g.gain.setValueAtTime(vol, t);
  g.gain.exponentialRampToValueAtTime(0.0001, t + d);
  s.connect(f).connect(g).connect(dest);
  s.start(t, Math.random() * 0.8);
  s.stop(t + d + 0.02);
}
// one step of a song, at time t
function playStep(ctx, dest, S, i, t) {
  const sp = 60 / S.bpm / 4, M = S.mix;
  const L = S.lead[i], A = S.arp[i], Bs = S.bass[i], D = S.drum[i % S.drum.length];
  if (L) tone(ctx, dest, pulse(ctx, 0.25), L.f, t, L.len * sp * 0.92, M.lead, 0.05);
  if (A) tone(ctx, dest, pulse(ctx, 0.125), A.f, t, Math.min(A.len, 1) * sp * 0.7, M.arp, 0.02);
  if (Bs) tone(ctx, dest, "triangle", Bs.f, t, Bs.len * sp * 0.9, M.bass, 0.03);
  if (D && D !== ".") {
    if (D === "x") { drum(ctx, dest, "k", t, M.k); drum(ctx, dest, "h", t, M.h); }
    else drum(ctx, dest, D, t, M[D]);
  }
}

/**
 * Start the band. ctx() gives the AudioContext (or null before the first tap), on() whether music may sound now,
 * want() the song the scene calls for ("calm" | "battle" | "boss" | null for silence).
 */
export function startMusic({ ctx, on, want, level = 0.6 }) {
  let cur = null; // { name, g, next, i }
  let master = null, masterCtx = null;
  function stopCur(c, now, fade = 0.35) {
    if (!c) return;
    c.g.gain.cancelScheduledValues(now);
    c.g.gain.setTargetAtTime(0, now, fade / 3);
    const g = c.g;
    setTimeout(() => { try { g.disconnect(); } catch { /* gone already */ } }, (fade + 0.6) * 1000);
  }
  function tick() {
    const ac = ctx();
    if (!ac || ac.state !== "running") return;
    if (masterCtx !== ac) { master = ac.createGain(); master.gain.value = 0; master.connect(ac.destination); masterCtx = ac; }
    const now = ac.currentTime, audible = on() && !document.hidden;
    master.gain.setTargetAtTime(audible ? level : 0, now, audible ? 0.15 : 0.05);
    if (!audible) { if (cur) { stopCur(cur, now, 0.1); cur = null; } return; }
    const name = want();
    if (!cur || cur.name !== name) {
      stopCur(cur, now);
      cur = null;
      if (name && SONGS[name]) {
        const g = ac.createGain();
        g.gain.setValueAtTime(0, now);
        g.gain.linearRampToValueAtTime(1, now + 0.5);
        g.connect(master);
        cur = { name, g, next: now + 0.06, i: 0 };
      }
    }
    if (!cur) return;
    const S = SONGS[cur.name], sp = 60 / S.bpm / 4;
    // after a stall (a hidden tab, a slow frame) pick up from now rather than rush the missed notes out
    if (cur.next < now - 0.1) cur.next = now + 0.03;
    while (cur.next < now + 0.14) {
      playStep(ac, cur.g, S, cur.i, cur.next);
      cur.next += sp;
      cur.i = (cur.i + 1) % S.steps;
    }
  }
  const timer = setInterval(tick, 30);
  return { tick, stop: () => clearInterval(timer), get song() { return cur && cur.name; } };
}

/** Render a song offline (for checking levels): returns { rms, peak } in dBFS over the given seconds. */
export async function renderMusic(name, seconds = 8, level = 0.6) {
  const S = SONGS[name], rate = 44100;
  const oc = new OfflineAudioContext(1, Math.ceil(rate * seconds), rate);
  const g = oc.createGain();
  g.gain.value = level;
  g.connect(oc.destination);
  const sp = 60 / S.bpm / 4;
  for (let i = 0, t = 0.02; t < seconds - 0.2; i = (i + 1) % S.steps, t += sp) playStep(oc, g, S, i, t);
  const buf = await oc.startRendering(), d = buf.getChannelData(0);
  let sum = 0, peak = 0;
  for (let i = 0; i < d.length; i++) { sum += d[i] * d[i]; peak = Math.max(peak, Math.abs(d[i])); }
  const db = (v) => Math.round(20 * Math.log10(Math.max(v, 1e-9)) * 10) / 10;
  return { rms: db(Math.sqrt(sum / d.length)), peak: db(peak) };
}
export const SONG_NAMES = Object.keys(SONGS);
