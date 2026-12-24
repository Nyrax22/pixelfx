"""The toolbox of the sound effects: noise, struck things, throats, sampled instruments, recordings, and mixing by loudness."""
import os, io, glob, hashlib, subprocess
import numpy as np
from scipy import signal
from scipy.io import wavfile
import mido
from engine import SR, SF2, CACHE, hall, kweight, limit, encode

R = np.random.default_rng(42)
T = lambda d: np.arange(int(d * SR)) / SR  # noqa: E731
N = lambda d: R.normal(0, 1, int(d * SR))  # noqa: E731
FX = {}


def fx(name, db=0., n=1):
    def deco(f): FX[name] = (f, db, n); return f
    return deco


def filt(x, lo=None, hi=None, o=2):
    if lo and hi: return signal.sosfilt(signal.butter(o, (lo, hi), 'bp', fs=SR, output='sos'), x)
    return signal.sosfilt(signal.butter(o, lo or hi, 'hp' if lo else 'lp', fs=SR, output='sos'), x)


def ad(d, a=.004, k=None, p=1.):
    """attack then exponential decay (k = time constant)"""
    t = T(d); k = k or d / 4.5; return np.minimum(1, t / max(a, 1e-4)) ** p * np.exp(-np.maximum(0, t - a) / k) * np.clip((d - t) / .008, 0, 1)


def bell(d, peak=.4, a=1.6, b=2.2):
    """a swell that rises to `peak` (0..1) and falls again"""
    u = np.linspace(0, 1, int(d * SR)); return np.where(u < peak, (u / peak) ** a, ((1 - u) / (1 - peak)) ** b)


def swish(d, f0, f1, width=.8, shape=None, mid=None):
    """noise through a band that glides from f0 to f1 (Hz); width in octaves"""
    x = N(d + .05); f, t, X = signal.stft(x, SR, nperseg=1024, noverlap=768); u = np.clip(t / d, 0, 1); c = np.log2(f0) + (np.log2(f1) - np.log2(f0)) * u
    if mid: c = np.interp(u, [0, .5, 1], [np.log2(f0), np.log2(mid), np.log2(f1)])
    lf = np.log2(np.maximum(f, 20))[:, None]; X *= np.exp(-.5 * ((lf - c[None]) / width) ** 2) * np.sqrt(1000 / np.maximum(f, 200))[:, None]; y = signal.istft(X, SR, nperseg=1024, noverlap=768)[1][:int(d * SR)]; y = y / (np.std(y) + 1e-9) * .3; return y * (shape if shape is not None else bell(d))


def rustle(d, dens=900, lo=1800, hi=7500, shape=None):
    """paper: many tiny random crackles"""
    n = int(d * SR); x = np.zeros(n); k = R.poisson(dens * d); i = R.integers(0, n, k); np.add.at(x, i, R.normal(0, 1, k) * R.random(k) ** 2 * 3); x = signal.lfilter([1], [1, -.72], x); x = filt(x, lo, hi, 1); x = x / (np.std(x) + 1e-9) * .22; return x * (shape if shape is not None else bell(d))


def tone(d, f0, f1=None, k=None, a=.003, shape='sin', curve=.05, vib=0, vr=6, end=None):
    t = T(d); f1 = f1 or f0; f = f1 + (f0 - f1) * np.exp(-t / curve) if end is None else f0 * (f1 / f0) ** np.clip(t / end, 0, 1); f = f * 2 ** (vib / 12 * np.sin(2 * np.pi * vr * t)); ph = np.cumsum(f) / SR
    y = np.sin(2 * np.pi * ph) if shape == 'sin' else signal.sawtooth(2 * np.pi * ph) if shape == 'saw' else np.sign(np.sin(2 * np.pi * ph)) if shape == 'sq' else signal.sawtooth(2 * np.pi * ph, .5); return y * ad(d, a, k)


def modes(d, fs, ks, gs=None, a=.0006):
    """struck object: a sum of decaying partials"""
    t = T(d); y = np.zeros(len(t)); gs = gs or [1 / (i + 1) ** .5 for i in range(len(fs))]
    for f, k, g in zip(fs, ks, gs): y += g * np.sin(2 * np.pi * f * t + R.random() * 6.3) * np.exp(-t / k)
    return y * np.minimum(1, t / a) * np.clip((d - t) / .01, 0, 1)


def mix(*l, d=None):
    """mix((signal, gain, delay), ...)"""
    l = [(q if isinstance(q, tuple) else (q,)) + (1., 0.)[len(q) - 1 if isinstance(q, tuple) else 0:] for q in l]; n = max(int(q[2] * SR) + len(q[0]) for q in l); y = np.zeros(max(n, int((d or 0) * SR)))
    for x, g, t in l: i = int(t * SR); y[i:i + len(x)] += x * g
    return y


def verb(x, wet=.2, t60=.8, tail=.5): x = np.pad(x, (0, int(tail * SR))); return x + signal.fftconvolve(x, hall(t60)[0])[:len(x)] * wet * np.concatenate([np.ones(len(x) - 2000), np.linspace(1, 0, 2000)])
def drive(x, g): return np.tanh(x * g) / np.tanh(g)  # noqa: E302


def crush(x, bits=5, hold=5): y = np.repeat(x[::hold], hold)[:len(x)]; q = 2 ** (bits - 1); return np.round(y * q) / q


def gm(prog, notes, d, bank=0, drum=False):
    """[(time, length, pitch, velocity)] played by a sampled instrument"""
    m = mido.MidiFile(ticks_per_beat=480); tr = mido.MidiTrack(); m.tracks.append(tr); tr.append(mido.MetaMessage('set_tempo', tempo=500000)); ch = 9 if drum else 0
    if not drum: tr.append(mido.Message('control_change', channel=ch, control=0, value=bank))
    tr.append(mido.Message('program_change', channel=ch, program=prog)); ev = []
    for t, l, p, v in notes: ev += [(int(t * 960), 1, 'note_on', p, v), (int((t + l) * 960), 0, 'note_off', p, 0)]
    last = 0
    for t, _, k, p, v in sorted(ev): tr.append(mido.Message(k, channel=ch, note=p, velocity=v, time=t - last)); last = t
    b = io.BytesIO(); m.save(file=b); h = hashlib.md5(b.getvalue()).hexdigest(); w = os.path.join(CACHE, 's' + h + '.wav')
    if not os.path.exists(w): f = w + '.mid'; open(f, 'wb').write(b.getvalue()); subprocess.run(['fluidsynth', '-ni', '-g', '0.6', '-R', '0', '-C', '0', '-r', str(SR), '-O', 'float', '-T', 'wav', '-F', w, SF2, f], check=True, stdout=subprocess.DEVNULL, stderr=subprocess.DEVNULL)
    x = wavfile.read(w)[1].astype(np.float64).mean(1); n = int(d * SR); x = np.pad(x, (0, max(0, n - len(x))))[:n]; x[-1500:] *= np.linspace(1, 0, 1500); return x / (np.abs(x).max() + 1e-9)


def var(i, k=.08): return 1 + (i - 1) * k


# ---- recordings ----
REC, _rec = os.path.join(os.path.dirname(os.path.abspath(__file__)), 'rec'), {}


def rec(name, rate=1., lo=None, hi=None, at=0., d=None):
    """a recording out of rec/ (CC0, see rec/SOURCES.md) without its silence; rate = speed of the tape, at/d = the part of it"""
    if name not in _rec:
        p = glob.glob(os.path.join(REC, glob.escape(name) + '.*'))[0]; r = subprocess.run(['ffmpeg', '-v', 'error', '-i', p, '-ac', '1', '-ar', str(SR), '-f', 'f32le', '-'], capture_output=True, check=True)
        x = np.frombuffer(r.stdout, np.float32).astype(float); x = x / (np.abs(x).max() + 1e-9); e = np.nonzero(np.abs(x) > .015)[0]; _rec[name] = x[max(0, e[0] - 40):e[-1] + 200]
    x = _rec[name]
    if at or d: x = x[int(at * SR):int((at + d) * SR) if d else None].copy(); n = min(200, len(x) // 4); x[:n] *= np.linspace(0, 1, n); x[-n:] *= np.linspace(1, 0, n)
    if rate != 1.: x = filt(x, None, .46 * SR / rate) if rate > 1.02 else x; x = np.interp(np.arange(0, len(x) - 1, rate), np.arange(len(x)), x)
    return filt(x, lo, hi) if lo or hi else x


def level(x):
    """loudest 60 ms, weighted like the ear"""
    y = kweight(np.pad(x, 2000)[None])[0]; n = int(.06 * SR); c = np.cumsum(np.pad(y ** 2, (1, 0))); return 10 * np.log10(((c[n:] - c[:-n]) / n).max() + 1e-12)


def blend(*l):
    """mix((signal, dB, delay), ...): every layer is first brought to the same loudness, so the dB say what one hears"""
    l = [(q if isinstance(q, tuple) else (q,)) + (0., 0.)[len(q) - 1 if isinstance(q, tuple) else 0:] for q in l]; return mix(*[(x, 10 ** ((-14 + g - level(x)) / 20), t) for x, g, t in l])


# ---- shared bodies ----
def wood(v=1., d=.16, ring=1.):   # a trunk or a plank that was struck
    return mix((modes(d, [f * v for f in (318, 742, 1160, 1890, 2740)], (.034 * ring, .03 * ring, .022, .014, .009), (1, .9, .6, .45, .3)), .8), (tone(.11, 190 * v, 88 * v, .03, curve=.015), .8))


def grains(n, d, lo, hi, g=.45, p=1.6): return [(filt(N(.012), lo * (1 + R.random()), hi) * ad(.012, .0003, .0035), R.uniform(.25, 1) * g, R.random() ** p * d) for _ in range(n)]  # noqa: E302


def creak(d, r0, r1, fs=(410, 870, 1480)):
    """fibres that stick and slip: a train of ticks through the resonances of the wood"""
    n = int(d * SR); k = np.arange(0, n + 1800, 900); f = np.linspace(r0, r1, n) * (1 + .14 * np.interp(np.arange(n), k, R.normal(0, 1, len(k)))); x = np.zeros(n); i = np.nonzero(np.diff(np.floor(np.cumsum(f) / SR), prepend=0) > 0)[0]; x[i] = .5 + R.random(len(i)); y = sum(filt(x, q * .86, q * 1.16) for q in fs); return y / (np.abs(y).max() + 1e-9)


# ---- throats ----
def slow(d, hz): x = filt(np.concatenate([N(.3), N(d)]), None, hz)[int(.3 * SR):][:int(d * SR)]; return x / (np.std(x) + 1e-9)   # noqa: E302  a slow, uneven wander of about -2..2


def pitch(d, pts, jit=.012, hz=14):
    """a line through [(0..1, hertz), ...] with round corners and a throat's unsteadiness"""
    u = np.linspace(0, 1, int(d * SR)); f = np.log2(np.interp(u, [p[0] for p in pts], [p[1] for p in pts])); f = signal.sosfiltfilt(signal.butter(1, 22, 'lp', fs=SR, output='sos'), f); return 2 ** (f + jit * slow(d, hz))


def throat(d, f, forms, air=.2, rough=None, low=1400, duty=.12):
    """vocal folds (a dull saw with breath in it) sounding through a mouth: forms = [(hertz, width, gain), ...]; rough = (hertz, depth)"""
    s = filt(signal.sawtooth(2 * np.pi * np.cumsum(f) / SR, duty), None, low, 1); s = s / (np.std(s) + 1e-9) + N(d)[:len(s)] * air
    if rough: s *= 1 - rough[1] * (.5 + .5 * np.sin(2 * np.pi * np.cumsum(rough[0] * (1 + .16 * slow(d, 12))) / SR))
    y = sum(filt(s, max(40, a - w / 2), a + w / 2, 1) * g for a, w, g in forms); return y / (np.abs(y).max() + 1e-9)


def swell(d, up=.12, hold=.5): u = np.linspace(0, 1, int(d * SR)); return np.minimum(1, u / up) ** .8 * np.where(u < hold, 1, np.maximum(0, np.cos(np.pi / 2 * np.maximum(0, u - hold) / (1 - hold))) ** 1.4)


def ticks(times, fs, k, d=.05, dirt=.4): return mix(*[(mix((modes(d, [f * (1 + .07 * (R.random() - .5)) for f in fs], [k / (1 + .4 * j) for j in range(len(fs))]), 1), (filt(N(.008), 1500, 8000) * ad(.008, .0002, .002), dirt)), .55 + .45 * R.random(), t) for t in times])  # noqa: E302
