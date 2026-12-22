"""A small composing kit: songs are written as text, played twice from the same notes
(an orchestra rendered with FluidSynth, and a pulse-wave chip version) so the game can
cross-fade between them in perfect sync when the world folds."""
import os, re, io, subprocess, hashlib, itertools, json, warnings
import numpy as np
import scipy.ndimage as nd
import mido
from scipy import signal
from scipy.io import wavfile

warnings.filterwarnings('ignore', message='Chunk')
SR = 44100
SF2 = os.environ.get('SF2', '/usr/share/sounds/sf2/FluidR3_GM.sf2')
CACHE = os.environ.get('INKFOLD_AUDIO_CACHE', '/tmp/inkfold-audio')
os.makedirs(CACHE, exist_ok=True)

PC = dict(c=0, d=2, e=4, f=5, g=7, a=9, b=11)
DUR = dict(w=4, h=2, q=1, e=.5, s=.25, z=.125)
TOK = re.compile(r'([a-gr])([+\-]?)(\d?)([whqesz]?)(t?)(\.?)([!,]*)$')
QUAL = {'': (0, 4, 7), 'm': (0, 3, 7), '7': (0, 4, 7, 10), 'maj7': (0, 4, 7, 11), 'm7': (0, 3, 7, 10), '6': (0, 4, 7, 9), 'm6': (0, 3, 7, 9),
        '9': (0, 4, 7, 10, 14), 'add9': (0, 4, 7, 14), 'm9': (0, 3, 7, 10, 14), 'madd9': (0, 3, 7, 14), 'maj9': (0, 4, 7, 11, 14), 'sus4': (0, 5, 7),
        'sus2': (0, 2, 7), '7sus4': (0, 5, 7, 10), 'dim': (0, 3, 6), 'dim7': (0, 3, 6, 9), 'm7b5': (0, 3, 6, 10), 'aug': (0, 4, 8), '5': (0, 7), '7b9': (0, 4, 7, 10, 13), 'mmaj7': (0, 3, 7, 11)}


class Chord:
    def __init__(s, name):
        s.name = name; body, _, bass = name.partition('/'); m = re.match(r'([A-G])([#b]?)(.*)$', body); s.root = (PC[m[1].lower()] + {'#': 1, 'b': -1, '': 0}[m[2]]) % 12
        s.iv = QUAL[m[3]]; s.pcs = [(s.root + i) % 12 for i in s.iv]; s.bass = s.root
        if bass: b = re.match(r'([A-G])([#b]?)$', bass); s.bass = (PC[b[1].lower()] + {'#': 1, 'b': -1, '': 0}[b[2]]) % 12


def parse(text, beats):
    """'d5q a5q. g5e | ...' -> [(beat, dur, pitch, flags)], total beats. Bars are checked."""
    text = re.sub(r'(?<![\w])r +([whqesz]t?\.?)(?!\S)', r'r\1', text); out, t, octv, dur = [], 0., 4, 1.; bars = [b for b in text.split('|') if b.strip()]
    for n, bar in enumerate(bars):
        t0 = t
        for w in bar.split():
            m = TOK.match(w)
            if not m: raise ValueError(f'bad note {w!r} in bar {n + 1}: {bar}')
            if m[3]: octv = int(m[3])
            if m[4]: dur = DUR[m[4]] * (2 / 3 if m[5] else 1) * (1.5 if m[6] else 1)
            if m[1] != 'r': out.append((t, dur, 12 * (octv + 1) + PC[m[1]] + (m[2] == '+') - (m[2] == '-'), m[7]))
            t += dur
        if abs((t - t0) - beats) > 1e-6: raise ValueError(f'bar {n + 1} has {t - t0:.3f} beats, not {beats}: {bar}')
    return out, len(bars) * beats


def prog(text, beats):
    out, t = [], 0.
    for bar in [b for b in text.split('|') if b.strip()]:
        ws = bar.split(); d = beats / len(ws)
        for w in ws:
            nm, _, l = w.partition(':'); l = float(l) if l else d; out.append((t, l, Chord(nm))); t += l
        assert abs(t / beats - round(t / beats)) < 1e-6, f'chords do not fill the bar: {bar}'
    return out, t


def voicing(ch, lo, hi, n, prev=None):
    cand = [p for p in range(lo, hi + 1) if p % 12 in ch.pcs]; best, bs = None, 1e9; mid = (lo + hi) / 2; third = ch.pcs[1]; top = ch.pcs[3] if len(ch.pcs) > 3 else None
    for c in itertools.combinations(cand, min(n, len(cand))):
        pcs = [p % 12 for p in c]; s = abs(np.mean(c) - mid) * .25 + 2.5 * (len(pcs) - len(set(pcs)))
        if third not in pcs: s += 9
        if top is not None and top not in pcs: s += 5
        if ch.root not in pcs: s += 1.5 if n > 3 else .8
        for a, b in zip(c, c[1:]): s += 5 if b - a == 1 else 1.2 if b - a == 2 else .5 * max(0, b - a - 9)
        if prev: s += sum(abs(a - b) for a, b in zip(c, prev)) * .55
        if s < bs: bs, best = s, c
    return list(best)


class Song:
    def __init__(s, name, bpm, beats=4, swing=0, seed=1, target=-17.5, room=2.1):
        s.name, s.bpm, s.beats, s.swing, s.target, s.room = name, bpm, beats, swing, target, room; s.P, s.C, s.end = {}, {}, 0.; s.rng = np.random.default_rng(seed); s.lint = []

    # ---- instruments ----
    def part(s, id, prog, db=-6, pan=0., rev=.25, bank=0, hp=0, lp=0, sus=False, drum=False, hum=.006, width=1.):
        s.P[id] = dict(prog=prog, db=db, pan=pan, rev=rev, bank=bank, hp=hp, lp=lp, sus=sus, drum=drum, hum=hum, width=width, n=[], cc=[])

    def put(s, id, t, d, p, v, chip=None, cv=None):
        s.end = max(s.end, np.ceil((t + 1e-6) / s.beats) * s.beats)
        if id: s.P[id]['n'].append((t, d, int(p), int(np.clip(v, 1, 127))))
        if chip: s.C.setdefault(chip, []).append((t, d, int(p), (cv if cv is not None else v) / 100))

    # ---- melody ----
    def mel(s, ids, bar, text, v=88, tr=0, art=.97, chip=None, over=None, cv=None, swell=True):
        ns, L = parse(text, s.beats); T = bar * s.beats; ids = [ids] if isinstance(ids, str) else (ids or [])
        if not ns: return bar + int(L / s.beats)
        mean = np.mean([p for _, _, p, _ in ns])
        for t, d, p, f in ns:
            a = art * (.5 if ',' in f else 1); vv = v + (p - mean) * .7 + (4 if t % s.beats == 0 else 1.5 if t % 1 == 0 else -2) + (14 if '!' in f else 0)
            for k, id in enumerate(ids):
                q = s.P[id]; leg = .05 * s.bpm / 60 if q['sus'] and a > .9 else 0; s.put(id, T + t, max(.08, d * a + leg), p + tr, vv + s.rng.normal(0, 2.2))
                if q['sus'] and swell and d >= 1: q['cc'].append((T + t, d, .8, 1., .78))
            if chip: s.put(None, T + t, max(.08, d * min(a, .94)), p + tr, vv, chip, cv)
        if over: s.check(ns, over, text)
        return bar + int(L / s.beats)

    def check(s, ns, text, src):
        ch, _ = prog(text, s.beats)
        for t, d, p, _ in ns:
            c = next((c for a, l, c in ch if a <= t < a + l), None)
            if not c or d < .99 and t % 1: continue
            if d >= .99 and p % 12 not in c.pcs:
                clash = any((p - q) % 12 == 1 for q in c.pcs); s.lint.append((('CLASH' if clash else 'colour'), f'bar {int(t // s.beats) + 1} beat {t % s.beats + 1:g}', 'c c# d d# e f f# g g# a a# b'.split()[p % 12], 'over', c.name, f'{d:g}'))

    # ---- accompaniment from chords ----
    def pad(s, id, bar, chords, lo=52, hi=74, n=4, v=66, hold=1., every=0, chip=None, cv=None, swell=(.72, 1., .74)):
        ch, L = prog(chords, s.beats); T = bar * s.beats; prev = None; q = s.P.get(id)
        for t, l, c in ch:
            vc = voicing(c, lo, hi, n, prev); prev = vc; k = 0.
            while k < l - 1e-6:
                e = min(every or l, l - k)
                for p in vc: s.put(id, T + t + k, e * hold + (.06 if q and q['sus'] and hold >= 1 else 0), p, v + s.rng.normal(0, 2), chip, cv)
                if q and q['sus'] and swell: q['cc'].append((T + t + k, e, *swell))
                k += e
        return bar + int(L / s.beats)

    def arp(s, id, bar, chords, pat, step=.5, lo=52, hi=76, n=4, v=70, hold=1., ring=0, chip=None, cv=None, acc=8):
        ch, L = prog(chords, s.beats); T = bar * s.beats; prev = None; pt = pat.split()
        for t, l, c in ch:
            vc = voicing(c, lo, hi, n, prev); prev = vc; m = int(round(l / step)); off = int(round((t % s.beats) / step))
            for i in range(m):
                x = pt[(i + off) % len(pt)]
                if x == '-': continue
                for y in x.split('+'): j = int(y); p = vc[j % n] + 12 * (j // n); s.put(id, T + t + i * step, min((ring or step) * hold, l - i * step + .06), p, v + (acc if (i + off) % len(pt) == 0 else 0) + s.rng.normal(0, 3), chip, cv)
        return bar + int(L / s.beats)

    def bass(s, id, bar, chords, pat, lo=33, v=84, hold=.92, chip='tri', cv=None):
        """pat: 'R@0/1.5 5@1.5/.5 8@2/1' (degree @ beat / length); a chord shorter than the bar uses the part that fits."""
        ch, L = prog(chords, s.beats); T = bar * s.beats; pt = [(w.split('@')[0], *map(float, w.split('@')[1].split('/'))) for w in pat.split()]
        for t, l, c in ch:
            off = t % s.beats; r = lo + (c.bass - lo) % 12; iv = {k: (c.pcs[i] - c.bass) % 12 for k, i in (('3', 1), ('5', 2))}; iv.update({'R': 0, '8': 12, '7': (c.pcs[3] - c.bass) % 12 if len(c.pcs) > 3 else 12, '-5': iv['5'] - 12})
            for g, b, d in pt:
                for rep in range(int(np.ceil(l / s.beats))):
                    x = b + rep * s.beats
                    if off - 1e-6 <= x < off + l - 1e-6: gg = g if x > off + 1e-6 or g != '5' else 'R'; s.put(id, T + t - off + x, min(d, off + l - x) * hold, r + iv[gg], v + (6 if gg == 'R' else 0) + s.rng.normal(0, 2), chip, cv)
        return bar + int(L / s.beats)

    def hits(s, id, bar, chords, rhythm, step=.5, lo=52, hi=74, n=3, v=76, hold=.6, chip=None, cv=None):
        ch, L = prog(chords, s.beats); T = bar * s.beats; prev = None; r = rhythm.replace(' ', '')
        for t, l, c in ch:
            vc = voicing(c, lo, hi, n, prev); prev = vc; m = int(round(l / step)); off = int(round(t / step))
            for i in range(m):
                x = r[(i + off) % len(r)]
                if x in '.-': continue
                for p in vc: s.put(id, T + t + i * step, step * hold, p, v + {'X': 14, 'x': 0, 'o': -16}[x] + s.rng.normal(0, 2.5), chip, cv)
        return bar + int(L / s.beats)

    def ost(s, id, bar, chords, pat, step=.5, base=45, v=80, hold=.7, chip=None, cv=None):
        """a riff in chord-relative semitones from the root nearest to `base`: '0 0 7 0 12 ...'"""
        ch, L = prog(chords, s.beats); T = bar * s.beats; pt = pat.split()
        for t, l, c in ch:
            r = base + (c.root - base + 6) % 12 - 6; off = int(round((t % s.beats) / step))
            for i in range(int(round(l / step))):
                x = pt[(i + off) % len(pt)]
                if x == '-': continue
                k = int(x.strip('!')); s.put(id, T + t + i * step, step * hold, r + k, v + (12 if '!' in x else 0) + s.rng.normal(0, 2.5), chip, cv)
        return bar + int(L / s.beats)

    def drums(s, id, bar, nbars, grid, step=.5, v=84, chip=True, keep=None):
        T = bar * s.beats; n = int(round(s.beats * nbars / step))
        for key, row in grid.items():
            r = row.replace(' ', '')
            for i in range(n):
                x = r[i % len(r)]
                if x in '.-': continue
                vv = v + {'X': 18, 'x': 0, 'o': -26}[x] + s.rng.normal(0, 4)
                if id: s.put(id, T + i * step, .2, key, vv)
                if chip: k = {35: 'k', 36: 'k', 38: 's', 40: 's', 37: 's', 39: 's', 41: 't', 43: 't', 45: 't', 47: 't', 48: 't', 60: 't', 61: 't', 62: 't', 63: 't', 64: 't', 49: 'c', 57: 'c', 76: 'w', 77: 'w', 75: 'w'}.get(key, 'h'); s.C.setdefault('noi', []).append((T + i * step, k, vv / 100))

    def roll(s, id, beat, dur, p, v0=40, v1=100, step=.125, chip=False):
        n = int(dur / step)
        for i in range(n): s.put(id, beat + i * step, step * 1.4, p, v0 + (v1 - v0) * (i / max(1, n - 1)) ** 1.4 + s.rng.normal(0, 3))
        if chip:
            for i in range(int(dur / .25)): s.C.setdefault('noi', []).append((beat + i * .25, 's', .3 + .5 * i * .25 / dur))

    def gliss(s, id, beat, dur, lo, hi, scale, v=62, chip=None):
        ps = [p for p in range(min(lo, hi), max(lo, hi) + 1) if p % 12 in scale]; ps = ps if hi > lo else ps[::-1]
        for i, p in enumerate(ps): s.put(id, beat + dur * i / len(ps), 1.2, p, v + 22 * i / len(ps), chip, .5)

    def note(s, id, beat, dur, p, v=90, chip=None, cv=None): s.put(id, beat, dur, p, v, chip, cv)

    def warp(s, b):
        if not s.swing: return b
        i = np.floor(b); f = b - i; k = .5 + s.swing / 6; return i + (f / .5 * k if f < .5 else k + (f - .5) / .5 * (1 - k))

    # ---- rendering ----
    @property
    def secs(s): return s.end * 60 / s.bpm

    def midi(s, id):
        q = s.P[id]; T = s.secs; rng = np.random.default_rng(int(hashlib.md5((s.name + id).encode()).hexdigest()[:8], 16)); ev = []; tick = lambda x: int(round(max(0, x) * 960)); ch = 9 if q['drum'] else 0  # noqa: E731
        notes = [(s.warp(t) * 60 / s.bpm + rng.normal(0, q['hum']), d * 60 / s.bpm, p, v) for t, d, p, v in sorted(q['n'])]
        for lap in range(3):
            for t, d, p, v in notes:
                if lap == 2 and t > 3: continue
                a = t + lap * T; ev += [(tick(a), 2, 'note_on', p, v), (tick(a + max(.03, d)), 1, 'note_off', p, 0)]
            for t, d, a0, a1, a2 in q['cc']:
                if lap == 2 and t * 60 / s.bpm > 3: continue
                for f, x in ((0, a0), (.2, a0 + (a1 - a0) * .6), (.42, a1), (.7, (a1 + a2) / 2), (.95, a2)): ev.append((tick(t * 60 / s.bpm + lap * T + f * d * 60 / s.bpm), 0, 'cc', 11, int(127 * x)))
        ev.sort(key=lambda e: (e[0], e[1])); m = mido.MidiFile(ticks_per_beat=480); tr = mido.MidiTrack(); m.tracks.append(tr); tr.append(mido.MetaMessage('set_tempo', tempo=500000))
        if not q['drum']: tr.append(mido.Message('control_change', channel=ch, control=0, value=q['bank']))
        tr.append(mido.Message('program_change', channel=ch, program=q['prog'])); tr.append(mido.Message('control_change', channel=ch, control=7, value=110)); last = 0
        for t, _, k, a, b in ev:
            tr.append(mido.Message('control_change', channel=ch, control=a, value=b, time=t - last) if k == 'cc' else mido.Message(k, channel=ch, note=min(127, max(0, a)), velocity=b, time=t - last)); last = t
        return m

    def stem(s, id):
        m = s.midi(id); b = io.BytesIO(); m.save(file=b); h = hashlib.md5(b.getvalue() + SF2.encode()).hexdigest(); w = os.path.join(CACHE, h + '.wav')
        if not os.path.exists(w):
            f = os.path.join(CACHE, h + '.mid'); open(f, 'wb').write(b.getvalue()); subprocess.run(['fluidsynth', '-ni', '-g', '0.5', '-R', '0', '-C', '0', '-r', str(SR), '-O', 'float', '-T', 'wav', '-F', w + '.tmp', SF2, f], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL); os.replace(w + '.tmp', w); os.remove(f)
        return wavfile.read(w)[1].astype(np.float32).T

    def orchestra(s):
        n = int((s.secs * 2 + 3.2) * SR); dry, wet = np.zeros((2, n), np.float32), np.zeros((2, n), np.float32)
        for id, q in s.P.items():
            if not q['n']: continue
            x = s.stem(id)[:, :n]; x = np.pad(x, ((0, 0), (0, n - x.shape[1])))
            if q['hp']: x = signal.sosfilt(signal.butter(2, q['hp'], 'hp', fs=SR, output='sos'), x)
            if q['lp']: x = signal.sosfilt(signal.butter(2, q['lp'], 'lp', fs=SR, output='sos'), x)
            lu = loudness(x); x = x * 10 ** ((-20 + q['db'] - lu) / 20)
            if q['width'] != 1: m, d = (x[0] + x[1]) / 2, (x[0] - x[1]) / 2 * q['width']; x = np.stack([m + d, m - d])
            p = q['pan']; x = x * np.array([[np.cos((p + 1) * np.pi / 4)], [np.sin((p + 1) * np.pi / 4)]]) * 1.414
            dry += x * (1 - q['rev'] * .45); wet += x * q['rev']
        ir = hall(s.room); w = np.stack([signal.fftconvolve(wet[i], ir[i])[:n] for i in (0, 1)]); x = dry + w; x = x + signal.sosfilt(signal.butter(1, 3200, 'hp', fs=SR, output='sos'), x) * .55; return master(x, s.target, s.secs)

    def chip(s, target=None):
        n = int((s.secs * 2 + 3.2) * SR); mix = np.zeros(n); T = s.secs; k = 60 / s.bpm
        for v, notes in s.C.items():
            bus = np.zeros(n)
            for lap in range(3):
                for nt in notes:
                    t = s.warp(nt[0]) * k
                    if lap == 2 and t > 3: continue
                    i = int((t + lap * T) * SR)
                    if v == 'noi': x = DRUM[nt[1]] * nt[2]
                    else: x = tone(v, nt[1] * k, nt[2]) * nt[3]
                    e = min(n, i + len(x)); bus[i:e] += x[:e - i]
            mix += bus * CHIPDB[v]
            if v == 'p1': d = int(.75 * k * SR); mix[d:] += bus[:-d] * CHIPDB[v] * .26; mix[2 * d:] += bus[:-2 * d] * CHIPDB[v] * .1
        mix = signal.sosfilt(signal.butter(2, 9500, 'lp', fs=SR, output='sos'), mix); mix = signal.sosfilt(signal.butter(1, 70, 'hp', fs=SR, output='sos'), mix); ir = hall(.7)[0]; mix = mix + signal.fftconvolve(mix, ir)[:n] * .16; return master(np.stack([mix, mix]), target if target is not None else s.target - 1.5, s.secs)[:1]


CHIPDB = dict(p1=.36, p2=.2, p3=.13, tri=.5, noi=.42)
DUTY = dict(p1=.25, p2=.5, p3=.125)
_tone = {}


def tone(v, dur, p):
    key = (v, round(dur, 4), p)
    if key in _tone: return _tone[key]
    f = 440 * 2 ** ((p - 69) / 12); n = int((dur + .05) * SR); t = np.arange(n) / SR; vib = np.zeros(n)
    if v in ('p1', 'p2') and dur > .28: vib = .22 * np.clip((t - .22) / .2, 0, 1) * np.sin(2 * np.pi * 5.6 * t)
    inc = f * 2 ** (vib / 12) / SR; ph = np.cumsum(inc) % 1.
    if v == 'tri':
        x = 4 * np.abs(ph - .5) - 1; x = np.round(x * 7.5) / 7.5; env = np.minimum(1, t / .004) * np.clip((dur + .02 - t) / .02, 0, 1)
    else:
        d = DUTY[v]; x = np.where(ph < d, 1., -1.); x += blep(ph, inc) - blep((ph - d) % 1., inc); x -= 2 * d - 1
        dec = {'p1': .55, 'p2': .4, 'p3': .22}[v]; sus = {'p1': .5, 'p2': .4, 'p3': .18}[v]; env = np.minimum(1, t / .004) * (sus + (1 - sus) * np.exp(-t / dec)) * np.clip((dur + .035 - t) / .035, 0, 1)
    _tone[key] = x * env; return _tone[key]


def blep(ph, inc):
    a = np.where(ph < inc, 1 - (1 - ph / inc) ** 2 - 1, 0.); a = np.where(ph < inc, -(1 - ph / inc) ** 2, 0.); b = np.where(ph > 1 - inc, ((ph - 1) / inc + 1) ** 2, 0.); return a + b


def _drums():
    r = np.random.default_rng(3); t = lambda d: np.arange(int(d * SR)) / SR  # noqa: E731
    hold = lambda n, k: np.repeat(r.choice([-1., 1.], n // k + 1), k)[:n]  # noqa: E731
    a = t(.16); k = np.sin(2 * np.pi * np.cumsum(45 + 150 * np.exp(-a / .028)) / SR) * np.exp(-a / .07) * 1.25; k[:300] += hold(300, 6) * .25 * np.exp(-np.arange(300) / 90)
    a = t(.2); sn = hold(len(a), 3) * np.exp(-a / .055) * .62 + np.sin(2 * np.pi * np.cumsum(150 + 90 * np.exp(-a / .02)) / SR) * np.exp(-a / .06) * .5
    a = t(.06); h = signal.sosfilt(signal.butter(2, 6000, 'hp', fs=SR, output='sos'), hold(len(a), 1)) * np.exp(-a / .014) * .5
    a = t(.7); c = signal.sosfilt(signal.butter(1, 3000, 'hp', fs=SR, output='sos'), hold(len(a), 2)) * np.exp(-a / .2) * .5
    a = t(.22); tm = np.sin(2 * np.pi * np.cumsum(85 + 110 * np.exp(-a / .05)) / SR) * np.exp(-a / .09)
    a = t(.05); w = np.sign(np.sin(2 * np.pi * 1150 * a)) * np.exp(-a / .012) * .35
    return dict(k=k, s=sn, h=h, c=c, t=tm, w=w)


DRUM = _drums()
_ir = {}


def hall(t60):
    if t60 in _ir: return _ir[t60]
    r = np.random.default_rng(11); n = int(t60 * 1.15 * SR); t = np.arange(n) / SR; out = np.zeros((2, n + 900))
    for i in (0, 1):
        x = np.zeros(n)
        for lo, hi, k in ((120, 500, 1.12), (500, 2000, 1.), (2000, 5200, .68), (5200, 11000, .38)):
            b = signal.sosfilt(signal.butter(2, (lo, hi), 'bp', fs=SR, output='sos'), r.normal(0, 1, n)); x += b * np.exp(-6.9 * t / (t60 * k)) * (1. if lo < 5000 else .7)
        x *= np.minimum(1, t / .012)
        for d, g in ((.011, .5), (.019, .42), (.027, .36), (.038, .3), (.053, .22)): j = int((d + .003 * i * r.random()) * SR); x[j] += g * 9 * (1 if r.random() > .5 else -1)
        out[i, 800:800 + n] = x
    out /= np.sqrt((out ** 2).sum() / 2); _ir[t60] = out * .9; return _ir[t60]


def kweight(x):
    # BS.1770 pre-filters, designed for the sample rate in use
    f0, G, Q = 1681.97, 3.99984, .70717; K = np.tan(np.pi * f0 / SR); Vh = 10 ** (G / 20); Vb = Vh ** .499667; a0 = 1 + K / Q + K * K
    x = signal.lfilter([(Vh + Vb * K / Q + K * K) / a0, 2 * (K * K - Vh) / a0, (Vh - Vb * K / Q + K * K) / a0], [1, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0], x)
    f0, Q = 38.135, .50033; K = np.tan(np.pi * f0 / SR); a0 = 1 + K / Q + K * K; return signal.lfilter([1, -2, 1], [1, 2 * (K * K - 1) / a0, (1 - K / Q + K * K) / a0], x)


def loudness(x):
    y = kweight(x); b = int(.4 * SR); h = b // 4; c = np.cumsum(np.pad((y ** 2).sum(0), (1, 0))); i = np.arange(0, max(1, y.shape[1] - b), h); p = (c[np.minimum(i + b, y.shape[1])] - c[i]) / b; p = p[p > 10 ** ((-60 + .691) / 10)]
    if not len(p): return -60.
    p = p[p > p.mean() * .1]; return float(-.691 + 10 * np.log10(p.mean()))


def limit(x, ceil=.86, look=.004, rel=.12):
    pk = np.abs(x).max(0); L = int(look * SR)
    pk = nd.maximum_filter1d(pk, 2 * L + 1); g = np.minimum(1, ceil / np.maximum(pk, 1e-9)); st = 32; gs = g[::st].copy(); a = np.exp(-st / (rel * SR))
    for i in range(1, len(gs)): gs[i] = min(gs[i], 1 - (1 - gs[i - 1]) * a)
    g2 = np.interp(np.arange(len(g)), np.arange(len(gs)) * st, gs); g2 = nd.uniform_filter1d(np.minimum(g, g2), L); return x * g2


def master(x, target, T):
    x = signal.sosfilt(signal.butter(2, 32, 'hp', fs=SR, output='sos'), x); lap = x[:, int(T * SR):int(2 * T * SR)]
    # gentle bus compression so that loud chords do not jump out of a phone speaker
    env = np.sqrt(signal.sosfiltfilt(signal.butter(1, 3, 'lp', fs=SR, output='sos'), (x ** 2).mean(0)).clip(1e-9)); ref = np.sqrt((lap ** 2).mean()) * 1.25; g = np.where(env > ref, (env / ref) ** -.38, 1.); x = x * g
    x = x * 10 ** ((target - loudness(x[:, int(T * SR):int(2 * T * SR)])) / 20); return limit(np.tanh(x * 1.02) / 1.02 if np.abs(x).max() > 1.6 else x)


PRE, POST = .1, .2


def looped(x, T):
    """cut one lap out of the second pass, with a cross-faded seam and margins on both sides"""
    a, b = int(round(T * SR)), int(round(2 * T * SR)); f = int(.04 * SR); y = x[:, a:b].copy(); w = np.linspace(0, 1, f) ; y[:, -f:] = y[:, -f:] * np.sqrt(1 - w) + x[:, a - f:a] * np.sqrt(w); p, q = int(PRE * SR), int(POST * SR); return np.concatenate([y[:, -p:], y, y[:, :q]], 1)


def encode(x, path, sr, args):
    w = path + '.wav'; wavfile.write(w, SR, (np.clip(x, -1, 1) * 32767).astype(np.int16).T); subprocess.run(['sox', '-G', w, '-r', str(sr), w + '2.wav', 'rate', '-h'], check=True); subprocess.run(['lame', '--quiet', *args, w + '2.wav', path], check=True); os.remove(w); os.remove(w + '2.wav')


def build(song, out):
    T = song.secs; a = looped(song.orchestra(), T); b = looped(song.chip(), T); encode(a, os.path.join(out, song.name + '.mp3'), 44100, ['-q', '2', '--abr', '112']); encode(b, os.path.join(out, song.name + '_2d.mp3'), 32000, ['-q', '2', '-m', 'm', '--abr', '56'])
    return dict(len=round(T, 6), lint=song.lint, lufs=round(loudness(a), 1), peak=round(float(np.abs(a).max()), 2))


def roll_png(song, path):
    from PIL import Image, ImageDraw
    W, H = int(song.end * 14) + 60, 620; im = Image.new('RGB', (W, H), (250, 246, 236)); d = ImageDraw.Draw(im); cols = [(210, 60, 60), (40, 110, 200), (40, 150, 80), (200, 130, 20), (130, 70, 180), (20, 150, 160), (120, 120, 120), (220, 90, 160), (90, 60, 30), (0, 0, 0)]
    for b in range(int(song.end / song.beats) + 1): d.line((b * song.beats * 14, 0, b * song.beats * 14, H), fill=(225, 215, 195) if b % 4 else (170, 150, 120))
    for i, (id, q) in enumerate(song.P.items()):
        d.text((4 + i * 90, 2), id, fill=cols[i % 10])
        if q['drum']: continue
        for t, l, p, _ in q['n']: y = H - (p - 24) * 7; d.rectangle((t * 14, y - 3, (t + l) * 14, y + 2), fill=cols[i % 10])
    im.save(path)


def dump(x): return json.dumps(x, ensure_ascii=False)
