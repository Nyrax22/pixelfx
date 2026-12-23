// Every tune exists twice, played by an orchestra (3D) and by three pulse voices (2D). Both run in lockstep, so folding
// the world folds the music too. Effects come out of one sprite; in 2D they pass through a coarse staircase and lose their room.
import { settings } from '../core/save.js';
import { clamp } from '../core/math.js';
import MUSIC from '../../assets/audio/music.json';
import SFX from '../../assets/audio/sfx.json';
const PRE = 0.1, ALOOP = 18, KEEP = 4;
const AMB = { isle: 'field', title: 'field', prologue: 'field', hub: 'field', meadow: 'field', grove: 'wood', grave: 'night', crypt: 'library', peak: 'wind', cave: 'cave', gate: 'castle', castle: 'castle', tower: 'library' };
const TUNED = new Set('perfect item heart gem rare chest bookmark levelup clear quest questDone ultReady skillup chapter decree potion swap down arena anvil horn war bell craft stampit'.split(' '));
const OFTEN = { popbook: 45, scribble: 60, step: 90, step2: 90, hit: 24, coin: 45, spike: 40, splat: 40, uiMove: 40, crate: 40, shatter: 60, magicHit: 40, die: 40, slam: 60, chop: 30, mine: 30, pluck: 45, crumble: 60, crash: 60, sizzle: 200 };
const vol = (v) => v ** 1.6;
export class Audio_ {
  constructor(g) { this.g = g; this.ctx = null; this.tracks = new Map(); this.pos = {}; this.base = null; this.battle = false; this.now = null; this.seq = 0; this.last = {}; this.live = 0; this.acc = 0; this.amb = null; this.flat = false; this.dim = false; this.slowT = 0; this.airN = 0; this.glow = 0; if (window.InkfoldNative) this.unlock(); }
  // Browsers only allow sound after a touch or a key press.
  unlock() { if (!this.ctx) try { this.init(); } catch { this.dead = true; } if (this.ctx && this.ctx.state !== 'running' && !this.held) this.ctx.resume?.().catch(() => {}); }
  init() {
    const C = window.AudioContext || window.webkitAudioContext; if (!C || this.dead) return; const c = (this.ctx = new C()), gain = (v, to) => { const n = c.createGain(); n.gain.value = v; n.connect(to); return n; };
    const cut = c.createDynamicsCompressor(); cut.threshold.value = -7; cut.knee.value = 5; cut.ratio.value = 9; cut.attack.value = 0.003; cut.release.value = 0.16; cut.connect(c.destination); this.out = gain(1, cut);
    this.mv = gain(0, this.out); this.lp = c.createBiquadFilter(); this.lp.type = 'lowpass'; this.lp.frequency.value = 19000; this.lp.Q.value = 0.4; this.lp.connect(this.mv); this.m3 = gain(this.flat ? 0 : 1, this.lp); this.m2 = gain(this.flat ? 1 : 0, this.lp);
    this.sv = gain(0, this.out); this.s3 = gain(1, this.sv); const low = c.createBiquadFilter(); low.type = 'lowpass'; low.frequency.value = 5200; low.connect(gain(0.95, this.sv)); const st = c.createWaveShaper(), K = new Float32Array(2049); for (let i = 0; i < 2049; i++) { const x = i / 1024 - 1; K[i] = Math.round(x * 14) / 14 * 0.72 + x * 0.28; } st.curve = K; st.connect(low); this.s2 = gain(1, st); this.av = gain(0, this.sv);
    this.volumes(); this.buf('audio/sfx.mp3', 1, 32000).then((b) => { const d = b.getChannelData(0); let i = 0; while (i < d.length && Math.abs(d[i]) < 0.3) i++; this.off = i / b.sampleRate - PRE; this.sprite = b; }).catch(() => {}); this.apply(1); this.place();
  }
  async buf(url, ch, sr) { const r = await fetch(url); if (!r.ok) throw new Error(url); const a = await r.arrayBuffer(); const C = window.OfflineAudioContext || window.webkitOfflineAudioContext; let o; try { o = new C(ch, 1, sr); } catch { o = this.ctx; } return new Promise((ok, no) => { const p = o.decodeAudioData(a, ok, no); p?.catch?.(() => {}); }); }
  volumes() { if (!this.ctx) return; const t = this.ctx.currentTime; this.mv.gain.setTargetAtTime(vol(settings.music) * 1.25 * (this.dim ? 0.55 : 1), t, 0.08); this.sv.gain.setTargetAtTime(vol(settings.sfx) * 1.15, t, 0.03); }
  pause(on) { this.held = on; const c = this.ctx; if (!c) return; if (on) c.suspend?.().catch(() => {}); else c.resume?.().catch(() => {}); }

  /* ---- music ---- */
  music(name, fade = 1.2) { if (name === this.base) return; this.base = name; this.battle = false; clearTimeout(this.bt); this.apply(fade); }
  fight(on) { clearTimeout(this.bt); if (on) { this.battle = true; this.apply(0.35); } else this.bt = setTimeout(() => { this.battle = false; this.apply(1.6); }, 1300); }
  get want() { return this.battle && this.base && !this.base.startsWith('boss_') ? 'battle' : this.base; }
  load(n) {
    let p = this.tracks.get(n); if (p) { this.tracks.delete(n); this.tracks.set(n, p); return p; } p = Promise.all([this.buf(`audio/${n}.mp3`, 2, 32000), this.buf(`audio/${n}_2d.mp3`, 1, 22050)]); p.catch(() => this.tracks.delete(n)); this.tracks.set(n, p); for (const k of this.tracks.keys()) { if (this.tracks.size <= KEEP) break; if (k !== n && k !== this.now?.n) this.tracks.delete(k); } return p;
  }
  async apply(fade) {
    if (!this.ctx) return; const n = this.want; if (n === (this.next ?? this.now?.n ?? null)) return; const id = ++this.seq; this.next = n; if (!n || !MUSIC[n]) { this.stop(fade); this.next = undefined; return; }
    let b; try { b = await this.load(n); } catch { if (id === this.seq) { this.next = undefined; this.stop(fade); } return; } if (id !== this.seq) return; this.next = undefined; this.stop(fade); const c = this.ctx, len = MUSIC[n], t = c.currentTime + 0.05, at = (this.pos[n] || 0) % len; const q = (this.now = { n, t, at, len, s: [], g: [] });
    b.forEach((buf, i) => { const s = c.createBufferSource(), v = c.createGain(); s.buffer = buf; s.loop = true; s.loopStart = PRE; s.loopEnd = PRE + len; v.gain.setValueAtTime(0.0001, t); v.gain.linearRampToValueAtTime(1, t + Math.min(fade, 1) * (at ? 1 : 0.35) + 0.03); s.connect(v); v.connect(i ? this.m2 : this.m3); s.start(t, PRE + at); q.s.push(s); q.g.push(v); });
  }
  stop(fade = 1) { const q = this.now, c = this.ctx; if (!q) return; this.now = null; const t = c.currentTime; if (!/^(boss_|battle|night)/.test(q.n)) this.pos[q.n] = (((q.at + t - q.t) % q.len) + q.len) % q.len; q.g.forEach((v) => { v.gain.cancelScheduledValues(t); v.gain.setTargetAtTime(0, t, fade / 3.2); }); q.s.forEach((s) => s.stop(t + fade * 1.7 + 0.1)); }
  // Turning the page flat: the orchestra closes, the chip opens.
  fold(on) { this.flat = on; if (!this.ctx) return; const t = this.ctx.currentTime; this.m3.gain.setTargetAtTime(on ? 0 : 1, t, on ? 0.09 : 0.12); this.m2.gain.setTargetAtTime(on ? 1 : 0, t, on ? 0.07 : 0.1); this.av.gain.setTargetAtTime(on ? 0.12 : 1, t, 0.15); }
  // Time slows down: the music goes under water for a moment.
  slow(s) { if (!this.ctx) return; this.slowT = Math.max(this.slowT, s); }
  tone(f, k) { const t = this.ctx.currentTime; this.lp.frequency.setTargetAtTime(f, t, k); }
  tick(dt) {
    if (!this.ctx) return; const g = this.g; if (this.slowT > 0) this.slowT -= dt; this.acc -= dt; if (this.acc > 0) return; this.acc = 0.06; const menu = g.ui.layers.length > 0 && !g.ui.ttl, f = this.slowT > 0 ? 620 : menu ? 1500 : 19000; if (f !== this.fq) { this.fq = f; this.tone(f, f > 9000 ? 0.22 : 0.05); } if (menu !== this.dim) { this.dim = menu; this.volumes(); } if (g.map && g.S?.map !== this.at_) this.place(); if (g.isle) { if (--this.airN < 0) { this.airN = 20; const n = g.isle.air(); if (n !== this.amb?.n) this.place(n); } } if ((g.isle?.glow || 0) !== this.glow) this.hearth(g.isle?.glow || 0);
  }

  /* ---- the hush of a place ---- */
  async place(n) {
    const id = (this.at_ = this.g.S?.map); n ??= (id === 'isle' && this.g.isle?.air()) || AMB[id] || null; if (!this.ctx || n === this.amb?.n) return; const old = this.amb, c = this.ctx; this.amb = { n }; if (old?.v) { old.v.gain.setTargetAtTime(0, c.currentTime, 0.5); old.s.stop(c.currentTime + 3); } if (!n) return; const me = this.amb; let b; try { b = await this.buf(`audio/amb_${n}.mp3`, 1, 24000); } catch { return; } if (this.amb !== me) return;
    const s = c.createBufferSource(), v = c.createGain(); s.buffer = b; s.loop = true; s.loopStart = PRE; s.loopEnd = PRE + ALOOP; v.gain.value = 0; v.gain.setTargetAtTime(1, c.currentTime, 0.9); s.connect(v); v.connect(this.av); s.start(0, PRE + Math.random() * ALOOP * 0.9); this.av.gain.setTargetAtTime(this.flat ? 0.12 : 1, c.currentTime, 0.1); me.s = s; me.v = v;
  }

  // A campfire close by crackles on top of that.
  async hearth(v) {
    this.glow = v; const c = this.ctx; if (!c) return; if (!this.fire) { if (!v) return; const me = (this.fire = {}); let b; try { b = await this.buf('audio/amb_fire.mp3', 1, 24000); } catch { this.fire = null; return; } const s = c.createBufferSource(); s.buffer = b; s.loop = true; s.loopStart = PRE; s.loopEnd = PRE + ALOOP; me.v = c.createGain(); me.v.gain.value = 0; s.connect(me.v); me.v.connect(this.av); s.start(0, PRE + Math.random() * 9); } this.fire.v?.gain.setTargetAtTime(this.glow * 1.5, c.currentTime, 0.3);
  }

  /* ---- effects ---- */
  sfx(name, v = 1, pan = 0, rate) {
    const c = this.ctx, b = this.sprite, l = SFX[name]; if (!c || !b || !l || c.state !== 'running' || settings.sfx <= 0) return; const now = performance.now(), k = now - (this.last[name] || -1e9); if (k < (OFTEN[name] || 18)) return; this.last[name] = now; if (this.live > 26 && v < 0.6) return;
    const [at, len] = l[l.length > 1 ? (Math.random() * l.length) | 0 : 0], s = c.createBufferSource(), a = c.createGain(); s.buffer = b; s.playbackRate.value = rate || (TUNED.has(name) ? 1 : 0.95 + Math.random() * 0.1); a.gain.value = clamp(v, 0, 1.4); s.connect(a); const to = this.flat ? this.s2 : this.s3; if (pan && !this.flat && c.createStereoPanner) { const p = c.createStereoPanner(); p.pan.value = pan; a.connect(p); p.connect(to); } else a.connect(to); this.live++; s.onended = () => { this.live--; a.disconnect(); }; s.start(0, this.off + at, len / s.playbackRate.value + 0.02); if (name === 'perfect') this.slow(0.8);
  }
  // Letters being set, one soft blip at a time; everyone has their own pitch.
  voice(v) { this.sfx(['vA', 'vB', 'vC'][v % 3], 0.8, 0, 0.82 + (v % 9) * 0.045 + Math.random() * 0.09); }
}
