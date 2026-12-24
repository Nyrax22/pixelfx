"""python sfx.py <outdir> : synthesises every sound effect and packs them into one sprite (sfx.mp3 + sfx.json).
A paper world: hits are cardboard, footsteps are page corners, the fold is a big sheet being creased."""
import sys, os, json, io, hashlib, subprocess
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


# ---- weapons ----
@fx('swing', -5, 3)
def _(i): v = var(i); return mix((swish(.19, 700 * v, 2600 * v, .7, bell(.19, .45), mid=3200 * v), 1), (rustle(.16, 500, 2500, 8000), .35, .02))


@fx('swingBig', -3)
def _(i): return mix((swish(.34, 260, 900, .8, bell(.34, .5), mid=1700), 1.2), (swish(.3, 900, 3000, .7, bell(.3, .5)), .5, .03), (rustle(.25, 500, 2000, 7000), .3, .05))


def card(i=1, f=150, w=1.): v = var(i, .1); return mix((tone(.16 * w, f * 1.6 * v, f * .55 * v, .045 * w, curve=.02), 1.1), (filt(N(.09 * w), 300 * v, 1500 * v) * ad(.09 * w, .001, .02 * w), .8), (filt(N(.05), 2200, 6500) * ad(.05, .0005, .008), .55), (rustle(.13, 900, 1800, 6500, ad(.13, .002, .035)), .5, .008))  # noqa: E302


def blow(v=1., f=150, w=1.):   # weight, body, edge: something heavy meets something alive
    return mix((tone(.16 * w, f * 1.9 * v, f * .46 * v, .045 * w, curve=.017), 1.25), (filt(N(.09 * w), 320 * v, 1600 * v) * ad(.09 * w, .0008, .02 * w), .95), (filt(N(.03), 2600, 9000) * ad(.03, .0003, .005), .6), (swish(.13 * w, 6200 * v, 2100 * v, .5, bell(.13 * w, .12)), .42, .004))


@fx('hit', -2, 3)
def _(i): return drive(blow(var(i, .11), 158), 1.7)


@fx('hitBig', 1, 2)
def _(i): v = 1.06 if i else 1.; return drive(mix((blow(v, 118, 1.7), 1.2), (tone(.42, 128 * v, 38, .11, curve=.045), 1.15), (filt(N(.2), 180, 760) * ad(.2, .001, .05), .7), *[(filt(N(.012), 900, 5200) * ad(.012, .0003, .003), .5, .012 + .013 * k + .006 * R.random()) for k in range(5)]), 2.1)


@fx('clank', -3, 2)
def _(i): v = var(i, .13); return verb(mix((modes(.34, [f * v for f in (612, 1433, 2190, 3107, 4260, 5530)], (.09, .11, .08, .06, .04, .03), (.7, 1, .8, .7, .5, .3)), .6), (filt(N(.03), 1500, 9000) * ad(.03, .0004, .006), .9), (tone(.06, 260, 120, .02), .5)), .12, .5, .1)


@fx('ice', -4)
def _(i): return verb(mix((modes(.4, (2093, 3136, 4410, 5870, 7450), (.12, .1, .08, .06, .04)), .4), (rustle(.28, 400, 3500, 11000, ad(.28, .002, .07)), .8), (swish(.25, 2500, 6000, .5, ad(.25, .01, .07)), .5)), .2, .8, .25)


@fx('shatter', -2)
def _(i):
    y = [(filt(N(.06), 1800, 11000) * ad(.06, .0004, .012), 1.1)]
    for k in range(16): t = R.random() ** 1.7 * .42; f = R.uniform(2100, 7600); y.append((modes(.16, (f, f * 1.52, f * 2.1), (.045, .03, .02)), .34 * (1 - t * 1.5), t))
    return verb(mix(*y), .2, .8, .3)


@fx('shoot', -5, 2)
def _(i): v = var(i); return mix((tone(.12, 420 * v, 150 * v, .03, shape='tri', curve=.018), .7), (filt(N(.02), 2500, 8000) * ad(.02, .0004, .005), .7), (swish(.2, 3400 * v, 1300 * v, .5, ad(.2, .01, .06)), .8, .012))


@fx('shootBig', -3)
def _(i): return mix((tone(.2, 300, 80, .06, shape='tri', curve=.025), 1), (filt(N(.03), 1500, 8000) * ad(.03, .0004, .008), .9), (swish(.42, 4200, 700, .6, ad(.42, .01, .12)), 1, .01), (rustle(.3, 500), .3, .04))


@fx('arrows', -7)
def _(i): return mix(*[(swish(.2, R.uniform(3000, 4600), 1200, .45, bell(.2, .3)), .6, k * .055) for k in range(4)], *[(card(1, 230, .6), .35, .16 + k * .055) for k in range(3)])


@fx('magic', -6, 2)
def _(i): v = var(i); t = T(.3); fm = np.sin(2 * np.pi * 1180 * v * t + 2.4 * np.exp(-t / .06) * np.sin(2 * np.pi * 1770 * v * t)) * ad(.3, .004, .07); return verb(mix((fm, .5), (tone(.24, 520 * v, 1300 * v, .07, a=.01, end=.12), .5), (swish(.24, 1500, 5200, .5, bell(.24, .3)), .6)), .18, .8, .2)


@fx('magicHit', -5)
def _(i): t = T(.32); fm = np.sin(2 * np.pi * 620 * t + 4 * np.exp(-t / .05) * np.sin(2 * np.pi * 870 * t)) * ad(.32, .001, .07); return verb(mix((fm, .6), (tone(.2, 900, 180, .06, curve=.04), .7), (rustle(.2, 900, 2500, 9000, ad(.2, .001, .05)), .7)), .18, .8, .2)


@fx('fire', -3)
def _(i): return mix((swish(.75, 300, 900, 1.1, ad(.75, .03, .2)), 1.4), (rustle(.7, 260, 1200, 6000, ad(.7, .02, .22)), .8), (tone(.3, 120, 55, .1), .7))


@fx('boom', 2)
def _(i): return verb(drive(mix((tone(.8, 150, 32, .2, curve=.06), 1.3), (filt(N(.6), None, 900) * ad(.6, .002, .13), 1.4), (filt(N(.12), 1200, 6000) * ad(.12, .0008, .025), .6), (rustle(.6, 420, 900, 5000, ad(.6, .01, .18)), .5, .03)), 2.2), .16, 1.2, .5)


@fx('slam', 0)
def _(i): return verb(drive(mix((tone(.5, 120, 38, .12, curve=.035), 1.3), (filt(N(.28), 90, 1100) * ad(.28, .001, .055), 1), (card(1, 95, 1.7), .8), (rustle(.35, 500, 1200, 5000, ad(.35, .005, .1)), .5, .03)), 2), .12, .9, .25)


@fx('charge', -7)
def _(i): t = T(.75); u = t / .75; return mix((np.sin(2 * np.pi * np.cumsum(140 + 380 * u ** 2) / SR) * u ** 1.5 * (.6 + .4 * np.sin(2 * np.pi * np.cumsum(9 + 22 * u) / SR)), .6), (swish(.75, 500, 4200, .6, u ** 2), 1), (np.sin(2 * np.pi * np.cumsum(280 + 760 * u ** 2) / SR) * u ** 2, .22)) * np.clip((.75 - t) / .03, 0, 1)


@fx('dash', -4)
def _(i): return mix((swish(.36, 420, 1500, .9, bell(.36, .25)), 1.2), (rustle(.3, 600, 1800, 7000, bell(.3, .25)), .5))


@fx('smoke', -4)
def _(i): return mix((swish(.5, 900, 260, 1., ad(.5, .012, .12)), 1.4), (tone(.14, 210, 80, .04), .7), (rustle(.3, 400, ), .25))


@fx('spike', -6, 2)
def _(i): v = var(i, .12); return mix((swish(.12, 900 * v, 4200 * v, .5, bell(.12, .7)), .9), (card(1, 220 * v, .7), .9, .05), (rustle(.16, 700, 2000, 7500, ad(.16, .002, .04)), .5, .055))


@fx('throw', -5)
def _(i): return mix((swish(.28, 500, 2300, .7, bell(.28, .35)), 1), (rustle(.25, 700), .5))


@fx('cut', -4)
def _(i): return verb(mix((swish(.26, 1400, 8200, .4, bell(.26, .35)), 1), (rustle(.2, 1500, 3000, 10000, bell(.2, .4)), .7), (modes(.25, (3520, 5230, 7010), (.06, .05, .03)), .16, .02)), .12, .7, .2)


@fx('ultCut', 1)
def _(i): return verb(mix((swish(.6, 400, 9000, .7, bell(.6, .25)), 1.3), (rustle(.55, 1500, 2000, 9000, bell(.55, .3)), .8), (tone(.7, 220, 36, .2, curve=.07), 1.2, .05), (modes(.9, (1760, 2637, 3520, 5274), (.3, .24, .18, .1)), .22, .03)), .24, 1.4, .8)


# ---- voices of things that fight ----
def growl(d, f, forms, rate=27, noise=.4, bend=.8):
    t = T(d); u = t / d; ff = f * (1 + .35 * np.sin(np.pi * u) ** 2) * bend ** u * (1 + .03 * filt(N(d), None, 18) * 6); s = signal.sawtooth(2 * np.pi * np.cumsum(ff) / SR) * .6 + signal.sawtooth(2 * np.pi * np.cumsum(ff * .5) / SR) * .5 + N(d) * noise * .5; s *= .62 + .38 * np.sin(2 * np.pi * np.cumsum(rate * (1 + .3 * filt(N(d), None, 10) * 5)) / SR); y = np.zeros(len(t))
    for a, b, g in forms: y += filt(s, a, b, 1) * g
    return drive(y / (np.abs(y).max() + 1e-9), 2.6) * bell(d, .22, .8, 1.3)


@fx('roar', -3)
def _(i): return verb(growl(.85, 118, ((280, 620, 1), (900, 1500, .7), (2300, 3200, .25))), .16, .9, .3)


@fx('bossRoar', 1)
def _(i): return verb(mix((growl(1.5, 62, ((90, 340, 1.1), (420, 900, .8), (1500, 2600, .3)), 23, .7, .72), 1), (rustle(1.3, 500, 900, 5200, bell(1.3, .3)), .28), (tone(1.2, 74, 34, .4, a=.05), .6)), .3, 1.8, .9)


@fx('alert', -8)
def _(i): return mix((tone(.09, 660, 990, .05, shape='tri', end=.05), .8), (tone(.16, 1320, 1320, .05, shape='tri'), .7, .075))


def crumple(d, g=1.): return mix((rustle(d, 1100, 900, 5600, ad(d, .004, d / 3.2)), 1 * g), *[(filt(N(.02), 700, 4500) * ad(.02, .0005, .005), .5 * R.random(), R.random() ** 1.6 * d * .8) for _ in range(int(16 * d / .35))])  # noqa: E302


@fx('die', -4, 2)   # it falls, and comes apart into ink
def _(i): v = var(i, .12); return mix((tone(.24, 160 * v, 50 * v, .06, curve=.03), 1), (filt(N(.18), 120, 950) * ad(.18, .002, .045), .9), (swish(.46, 1300 * v, 240 * v, .8, bell(.46, .3)), .6, .07), *[(tone(.06, f * v, f * v * 1.9, .022, end=.05), .32, t) for f, t in ((300, .15), (430, .21), (250, .28), (540, .35))])


@fx('dieBig', 0)
def _(i): return verb(mix((tone(.5, 130, 34, .14, curve=.05), 1.3), (filt(N(.6), None, 620) * ad(.6, .003, .15), 1), (swish(1.1, 1500, 170, .9, bell(1.1, .25)), .8, .1), (growl(.8, 84, ((120, 420, 1), (520, 1000, .5)), 21, .6, .5), .55), *[(tone(.09, f, f * 1.9, .03, end=.07), .3, t) for f, t in ((210, .3), (320, .42), (170, .55), (270, .68), (390, .8))]), .22, 1.3, .5)


@fx('hop', -9)
def _(i): return mix((tone(.16, 240, 480, .07, shape='tri', end=.1), .8), (rustle(.12, 500), .5))


@fx('splat', -4, 2)
def _(i): v = var(i, .15); return mix((tone(.2, 760 * v, 130 * v, .06, curve=.03), .8), (filt(N(.16), 200, 1700) * ad(.16, .002, .035), 1.2), *[(tone(.07, R.uniform(300, 900), R.uniform(700, 1500), .02, end=.05), .3, .05 + R.random() * .16) for _ in range(4)])


@fx('spit', -8)
def _(i): return mix((tone(.12, 300, 720, .04, end=.08), .8), (swish(.16, 1100, 2600, .6, bell(.16, .3)), .7))


@fx('eat', -4)
def _(i): return mix(*[(card(1, 190, .7), .9, k * .13) for k in range(3)], (rustle(.42, 800), .7))


@fx('blink', -4)
def _(i): return verb(mix((swish(.3, 3800, 600, .5, bell(.3, .15)), .8), (tone(.26, 1200, 160, .09, end=.2), .45), (rustle(.25, 700), .4)), .22, 1., .3)


# ---- the hero ----
@fx('dodge', -8)
def _(i): return mix((swish(.24, 500, 1700, .8, bell(.24, .3)), 1), (rustle(.2, 700, 1800, 7000), .5))


@fx('step', -17, 4)
def _(i): v = var(i, .1); return mix((filt(N(.05), 500 * v, 2400 * v) * ad(.05, .001, .011), .8), (tone(.05, 150 * v, 80, .015), .8), (rustle(.06, 900, 2500, 7000, ad(.06, .002, .015)), .5))


@fx('step2', -19, 2)
def _(i): return crush(tone(.035, 420 * var(i, .15), 300, .011, shape='sq'), 4, 4) * .5


@fx('land', -9)
def _(i): return mix((tone(.16, 140, 55, .045), 1), (filt(N(.1), 200, 1600) * ad(.1, .001, .022), .8), (rustle(.15, 700), .5))


@fx('hurt', -1)
def _(i): return drive(mix((card(1, 135, 1.3), 1), (tone(.22, 380, 120, .07, shape='saw', curve=.05), .22), (rustle(.24, 1100, 1300, 6500, ad(.24, .002, .06)), .6)), 1.7)


@fx('break', -3)
def _(i): return mix((crumple(.3), .9), *[(card(1, R.uniform(180, 340), .7), .7, k * .045 + R.random() * .02) for k in range(4)])


@fx('fold', -2)
def _(i):   # a big sheet comes down flat: a glide downwards, a crease, and the tiny click of a pixel
    return mix((swish(.4, 2600, 420, .8, bell(.4, .45)), 1.2), (rustle(.36, 1300, 1600, 7500, bell(.36, .6)), .8), (tone(.34, 760, 190, .2, a=.02, shape='tri', end=.3), .3), (card(1, 120, 1.2), 1, .3), (crush(tone(.09, 880, 880, .04, shape='sq'), 4, 6), .16, .33), (crush(tone(.14, 440, 440, .05, shape='sq'), 4, 6), .16, .39))


@fx('unfold', -2)
def _(i): return verb(mix((swish(.36, 480, 3200, .8, bell(.36, .5)), 1.2), (rustle(.34, 1200, 1600, 7500, bell(.34, .4)), .7), (tone(.3, 190, 780, .16, a=.02, shape='tri', end=.24), .32), (tone(.14, 170, 330, .05, end=.05), .9, .2), (filt(N(.05), 900, 5200) * ad(.05, .0006, .01), .6, .2)), .16, .9, .25)


@fx('scribble', -7, 3)   # a pen drawing fast on paper: three or four strokes
def _(i):
    x = [(filt(N(d), 1700, 7200) * bell(d, .45, .7, 1.1) * (.55 + .45 * np.sin(2 * np.pi * R.uniform(95, 150) * T(d))), .9, at) for d, at in ((.075, 0), (.06, .085), (.09, .15), (.055, .25))]; return mix(*x, (rustle(.3, 420, 1500, 6500), .35), (tone(.05, 520, 380, .014, shape='tri', end=.04), .3, .27))


@fx('popbook', -2, 3)   # a picture in a pop-up book snaps upright: card, a springy paper note, a soft thump
def _(i): v = var(i, .1); return verb(mix((card(1, 150 * v, 1.1), 1), (tone(.2, 190 * v, 560 * v, .09, end=.09, shape='tri'), .75), (tone(.16, 420 * v, 620 * v, .05, end=.1, vib=.9, vr=26), .28, .07), (swish(.2, 700, 3600, .7, bell(.2, .35)), .6), (rustle(.24, 1500, 1700, 7500, ad(.24, .002, .06)), .6), (tone(.2, 120, 52, .055), .8, .015)), .12, .6, .16)


@fx('splash', -2)
def _(i): return verb(mix((filt(N(.6), 350, 3600) * ad(.6, .012, .13), 1.2), (tone(.24, 420, 120, .07, curve=.05), .7), *[(tone(.09, R.uniform(420, 1100), R.uniform(900, 1900), .025, end=.06), .32, .08 + R.random() * .42) for _ in range(9)]), .14, .8, .2)


@fx('perfect', 0)
def _(i): return verb(mix((tone(1., 105, 40, .26, curve=.12), .9), (swish(.5, 6000, 700, .6, ad(.5, .006, .13)), .5), (gm(9, [(0, 1, 86, 96), (.0, 1, 93, 84), (.07, 1, 98, 90)], 1.2), .55), (modes(.9, (4186, 6272), (.22, .12)), .12)), .3, 1.6, .7)


@fx('deny', -10)
def _(i): return mix((tone(.09, 210, 200, .035, shape='tri'), .9), (tone(.13, 165, 155, .045, shape='tri'), .9, .1))


@fx('swap', -5)
def _(i): return mix((swish(.26, 700, 3000, .6, bell(.26, .5)), .9), (rustle(.22, 800), .5), (gm(46, [(0, .3, 74, 80), (.06, .4, 81, 86)], .55), .5, .08))


@fx('down', -1)
def _(i): return verb(mix((crumple(.5), .7), (tone(.7, 330, 82, .25, shape='tri', end=.6), .6), (gm(45, [(0, .3, 62, 90), (.16, .3, 57, 86), (.34, .6, 50, 92)], 1.1), .7, .08)), .2, 1.2, .4)


@fx('potion', -4)
def _(i): return verb(mix(*[(tone(.1, 260 + k * 70, 520 + k * 90, .035, end=.07), .8, k * .095) for k in range(3)], (gm(8, [(0, .5, 79, 70), (.08, .5, 83, 74), (.16, .8, 86, 78)], .9), .5, .3)), .18, 1., .3)


# ---- finding things ----
@fx('coin', -9, 2)
def _(i): v = var(i, .06); return mix((modes(.3, [f * v for f in (2637, 3951, 5280, 7900)], (.07, .09, .05, .03), (.7, 1, .5, .3)), .6), (modes(.26, [f * v for f in (3520, 5274, 7040)], (.09, .07, .04)), .5, .055))


@fx('item', -5)
def _(i): return verb(gm(9, [(0, .4, 86, 84), (.09, .7, 91, 92)], .8), .16, 1., .25)


@fx('heart', -8)
def _(i): return verb(gm(46, [(0, .5, 74, 80), (.06, .5, 78, 80), (.12, .8, 81, 84)], .9), .16, 1., .2)


@fx('gem', -6)
def _(i): return verb(mix((gm(98, [(0, .8, 88, 90)], 1.), .5), (gm(8, [(0, .5, 90, 84), (.07, .7, 97, 90)], .9), .7), (modes(.5, (4186, 5588, 7459), (.14, .1, .06)), .14)), .22, 1.3, .4)


@fx('rare', 0)
def _(i): return verb(mix((gm(8, [(k * .07, .7, p, 84 + k * 4) for k, p in enumerate((74, 78, 81, 86, 90, 93))], 1.5), .8), (gm(46, [(k * .035, .8, p, 66) for k, p in enumerate((62, 66, 69, 74, 78, 81, 86))], 1.3), .5), (gm(48, [(0, 1., 62, 70), (0, 1., 66, 70), (0, 1., 69, 70)], 1.6), .35)), .26, 1.7, .8)


@fx('chest', -3)
def _(i): return verb(mix((card(1, 130, 1.2), .8), (tone(.3, 170, 290, .16, a=.03, shape='saw', vib=.8, vr=19, end=.26), .1, .06), (rustle(.35, 500), .4, .06), (gm(46, [(k * .04, .8, p, 74) for k, p in enumerate((62, 69, 74, 78, 81, 86))], 1.2), .8, .24)), .2, 1.3, .5)


@fx('bookmark', -2)
def _(i): return verb(mix((swish(.4, 900, 2400, .7), .4), (gm(46, [(k * .07, 1.2, p, 76) for k, p in enumerate((57, 62, 66, 69, 74, 78))], 1.8), .8), (gm(8, [(.42, 1, 81, 72), (.42, 1, 86, 72)], 1.6), .5), (gm(49, [(0, 1.3, 62, 66), (0, 1.3, 57, 66), (0, 1.3, 66, 66)], 2.), .32)), .28, 1.8, .7)


@fx('levelup', 1)
def _(i): return verb(mix((gm(61, [(0, .12, 69, 92), (.13, .12, 74, 96), (.26, .12, 78, 98), (.39, .7, 81, 108), (.39, .7, 74, 96), (.39, .7, 66, 92)], 1.5), .8), (gm(9, [(0, .3, 81, 84), (.13, .3, 86, 86), (.26, .3, 90, 88), (.39, .8, 93, 98)], 1.5), .5), (gm(48, [(.39, .9, 50, 96), (.39, .9, 57, 90)], 1.9), .5), (gm(47, [(.39, .6, 38, 104)], 1.4), .7)), .24, 1.7, .8)


@fx('clear', 0)
def _(i): return verb(mix((gm(56, [(0, .1, 74, 92), (.12, .1, 74, 92), (.24, .1, 74, 94), (.36, .3, 78, 100), (.62, .8, 81, 108)], 1.9), .7), (gm(60, [(.36, .3, 69, 92), (.62, .8, 74, 98), (.62, .8, 66, 94)], 1.9), .7), (gm(47, [(0, .2, 45, 84), (.36, .2, 38, 92), (.62, .7, 38, 108)], 1.6), .6), (gm(9, [(.62, .8, 93, 90), (.7, .8, 98, 84)], 1.7), .4)), .24, 1.8, .8)


@fx('quest', -4)
def _(i): return verb(mix((rustle(.3, 900, 2500, 8000), .5), (gm(46, [(.05, .4, 69, 78), (.17, .8, 74, 86)], 1.), .8), (gm(8, [(.17, .8, 86, 72)], 1.), .5)), .2, 1.3, .4)


@fx('questDone', 0)
def _(i): return verb(mix((gm(46, [(k * .06, .9, p, 80) for k, p in enumerate((62, 66, 69, 74))], 1.3), .7), (gm(73, [(0, .1, 74, 90), (.12, .1, 78, 92), (.24, .1, 81, 94), (.36, .7, 86, 102)], 1.4), .7), (gm(48, [(.36, .8, 62, 88), (.36, .8, 66, 84), (.36, .8, 57, 88)], 1.7), .5), (gm(9, [(.36, .8, 86, 88), (.44, .8, 90, 84)], 1.4), .4)), .24, 1.7, .7)


@fx('ultReady', -4)
def _(i): return verb(mix((swish(.4, 900, 5200, .6, bell(.4, .7)), .4), (gm(8, [(.1, .7, 81, 84), (.18, .7, 88, 90)], 1.2), .8), (gm(98, [(.18, .8, 81, 80)], 1.2), .4)), .26, 1.5, .5)


# ---- things of the world ----
@fx('crate', -3)
def _(i): return mix((crumple(.26), .8), *[(card(1, R.uniform(200, 420), .8), .8, k * .03 + R.random() * .02) for k in range(4)])


@fx('switch', -4)
def _(i): return verb(mix((tone(.07, 900, 1400, .025, shape='tri', end=.04), .6), (modes(.4, (1568, 2350, 3136), (.13, .1, .07)), .5, .03), (card(1, 200, .7), .6)), .18, 1., .25)


@fx('tick', -12)
def _(i): return mix((modes(.06, (1900, 3100), (.012, .008)), .8), (filt(N(.01), 2000, 9000) * ad(.01, .0003, .002), .4))


@fx('plate', -4)
def _(i): return mix((tone(.16, 190, 85, .05), 1), (filt(N(.07), 350, 2200) * ad(.07, .001, .015), .8), (modes(.25, (880, 1320), (.08, .06)), .25, .04))


@fx('plateUp', -8)
def _(i): return mix((tone(.12, 110, 200, .04, end=.08), .9), (filt(N(.05), 600, 3000) * ad(.05, .001, .012), .7))


@fx('drag', -7)
def _(i): t = T(.42); return filt(N(.42), 140, 1300) * bell(.42, .3, .6, 1.) * (.6 + .4 * signal.sawtooth(2 * np.pi * 26 * t)) + rustle(.42, 500, 900, 4200) * .7


@fx('thud', -4)
def _(i): return drive(mix((tone(.3, 120, 44, .07), 1.2), (filt(N(.12), 150, 1000) * ad(.12, .001, .03), .9)), 1.5)


@fx('gate', -1)
def _(i): t = T(.7); return verb(mix((filt(N(.7), 90, 900) * bell(.7, .5, .5, 1) * (.6 + .4 * signal.sawtooth(2 * np.pi * 17 * t)), 1.1), (rustle(.65, 400, 900, 4000), .5), (tone(.35, 110, 40, .09), 1.2, .62), (filt(N(.1), 200, 1800) * ad(.1, .001, .025), .8, .62)), .18, 1.2, .4)


@fx('arena', -1)
def _(i): return verb(mix((rustle(.5, 1300, 1500, 7000, bell(.5, .7)), .8), (swish(.5, 400, 2200, .8, bell(.5, .75)), .9), (gm(47, [(.34, .6, 38, 112)], 1.3), .9), (card(1, 100, 1.5), .9, .34)), .24, 1.5, .5)


@fx('gust', -7)
def _(i): return swish(1.1, 320, 420, .7, bell(1.1, .4, 1.4, 1.6), mid=950) * 1.3


@fx('decree', 1)
def _(i): return verb(mix((gm(61, [(0, .16, 50, 112), (0, .16, 57, 110), (.22, .9, 50, 118), (.22, .9, 57, 116), (.22, .9, 53, 112)], 1.7), .8), (gm(47, [(0, .2, 38, 104), (.22, .8, 38, 120)], 1.6), .9), (gm(14, [(.22, 1.2, 62, 104)], 2.), .5), (rustle(.4, 900), .4)), .28, 1.9, .8)


# ---- pages and menus ----
@fx('ui', -11)
def _(i): return mix((filt(N(.03), 1200, 6000) * ad(.03, .0006, .006), .7), (tone(.06, 620, 760, .018, shape='tri', end=.03), .6))


@fx('uiMove', -14)
def _(i): return mix((filt(N(.025), 1800, 7500) * ad(.025, .0006, .005), .7), (tone(.045, 820, 820, .013, shape='tri'), .4))


@fx('uiBack', -11)
def _(i): return mix((filt(N(.03), 900, 5000) * ad(.03, .0006, .007), .7), (tone(.07, 640, 420, .022, shape='tri', end=.045), .6))


@fx('page', -11, 2)
def _(i): v = var(i, .14); return mix((swish(.2, 1300 * v, 3600 * v, .6, bell(.2, .4)), .7), (rustle(.2, 1300, 2200, 8500, bell(.2, .4)), .9))


@fx('pageTurn', -3)
def _(i): return mix((swish(.62, 500, 1500, .8, bell(.62, .5), mid=2300), 1.1), (rustle(.6, 1500, 1700, 8000, bell(.6, .55)), 1), (card(1, 140, .9), .5, .5))


@fx('book', -6)
def _(i): return mix((card(1, 120, 1.), .7), (swish(.26, 900, 2600, .7), .6, .03), (rustle(.28, 1200, 2000, 8000), .7, .03))


@fx('chapter', 0)
def _(i): return verb(mix((swish(.7, 500, 2600, .8), .5), (rustle(.6, 1100, 1800, 8000), .5), (gm(46, [(k * .045, 1.6, p, 70 + k) for k, p in enumerate((50, 57, 62, 66, 69, 74, 78, 81, 86, 90))], 2.8), .8), (gm(48, [(.4, 1.8, 50, 80), (.4, 1.8, 57, 78), (.4, 1.8, 66, 80), (.4, 1.8, 74, 84)], 3.), .45), (gm(47, [(.4, .9, 38, 92)], 1.8), .5), (gm(8, [(.46, 1.2, 86, 78), (.56, 1.2, 93, 80)], 2.4), .4)), .28, 2.1, 1.1)


@fx('equip', -6)
def _(i): return mix((modes(.24, (740, 1480, 2330, 3700), (.06, .07, .05, .03)), .5), (filt(N(.03), 1200, 7000) * ad(.03, .0005, .007), .7), (rustle(.16, 700), .4, .04))


@fx('skillup', -3)
def _(i): return verb(mix((gm(8, [(0, .4, 81, 82), (.08, .4, 86, 86), (.16, .9, 93, 94)], 1.2), .8), (swish(.4, 900, 5200, .6, bell(.4, .5)), .4), (gm(46, [(0, .8, 62, 74), (.05, .8, 69, 74), (.1, .8, 74, 76)], 1.1), .5)), .24, 1.4, .5)


@fx('buy', -5)
def _(i): return mix(*[(modes(.24, [f * (1 + k * .03) for f in (2637, 3951, 5280)], (.06, .08, .04)), .5, k * .06) for k in range(4)], (card(1, 210, .7), .5))


@fx('anvil', -1)
def _(i): return verb(mix(*[x for k in range(2) for x in ((modes(.6, (830, 1976, 2890, 4130, 5400), (.2, .16, .12, .08, .05), (.6, 1, .7, .5, .3)), .55 + .2 * k, k * .21), (filt(N(.03), 1500, 9000) * ad(.03, .0004, .006), .8, k * .21))], (gm(9, [(.3, .8, 93, 80)], 1.1), .35)), .2, 1.2, .4)


for _n, _f in (('vA', 1.), ('vB', .72), ('vC', 1.36)):   # voices: a soft vowel-like blip that is pitched per character at run time
    def _v(i, f=_f): t = T(.075); s = signal.sawtooth(2 * np.pi * 230 * f * t, .5) * .7 + np.sin(2 * np.pi * 460 * f * t) * .4; return filt(s, 200, 2600, 1) * ad(.075, .006, .028) + filt(N(.075), 2500, 6500) * ad(.075, .003, .01) * .05
    FX[_n] = (_v, -14., 1)


# ---- the island: work, buildings, nights ----
def wood(v=1., d=.16, ring=1.):   # a trunk or a plank that was struck
    return mix((modes(d, [f * v for f in (318, 742, 1160, 1890, 2740)], (.034 * ring, .03 * ring, .022, .014, .009), (1, .9, .6, .45, .3)), .8), (tone(.11, 190 * v, 88 * v, .03, curve=.015), .8))


def grains(n, d, lo, hi, g=.45, p=1.6): return [(filt(N(.012), lo * (1 + R.random()), hi) * ad(.012, .0003, .0035), R.uniform(.25, 1) * g, R.random() ** p * d) for _ in range(n)]  # noqa: E302


def creak(d, r0, r1, fs=(410, 870, 1480)):
    """fibres that stick and slip: a train of ticks through the resonances of the wood"""
    n = int(d * SR); k = np.arange(0, n + 1800, 900); f = np.linspace(r0, r1, n) * (1 + .14 * np.interp(np.arange(n), k, R.normal(0, 1, len(k)))); x = np.zeros(n); i = np.nonzero(np.diff(np.floor(np.cumsum(f) / SR), prepend=0) > 0)[0]; x[i] = .5 + R.random(len(i)); y = sum(filt(x, q * .86, q * 1.16) for q in fs); return y / (np.abs(y).max() + 1e-9)


@fx('chop', -2, 3)
def _(i): v = var(i, .11); return drive(mix((filt(N(.02), 1400, 8500) * ad(.02, .0003, .004), 1.3), (wood(v), 1.1), (filt(N(.07), 500, 2600) * ad(.07, .0008, .014), .7), *grains(5, .11, 1800, 9000, .4)), 1.5)


@fx('mine', -4, 3)
def _(i): v = var(i, .12); return mix((modes(.3, [f * v for f in (1760, 2810, 4230, 6150, 7900)], (.06, .075, .045, .03, .02), (.8, 1, .6, .4, .25)), .42), (filt(N(.02), 1800, 10000) * ad(.02, .0003, .004), 1.), (filt(N(.09), 350, 2200) * ad(.09, .0008, .018), .9), (tone(.1, 210 * v, 95, .028, curve=.015), .8), *grains(8, .2, 700, 5200))


@fx('rustle', -7, 2)
def _(i): v = var(i, .2); return mix((rustle(.3, 1500, 1500 * v, 7000, bell(.3, .3)), .9), (swish(.26, 900 * v, 2600 * v, .8, bell(.26, .35)), .45), *[(tone(.04, 500 * v, 900 * v, .012, end=.03), .16, .05 + .06 * k) for k in range(2)])


@fx('timber', -2)   # the trunk gives way ...
def _(i): return mix((filt(N(.05), 700, 7000) * ad(.05, .0004, .009), 1.2), (wood(.8, .2, 1.6), .9), (creak(.55, 20, 66) * bell(.55, .8, .8, 1.), 1.05, .06), (swish(.62, 300, 900, .8, bell(.62, .86), mid=620), .8, .12), (rustle(.6, 900, 1600, 6500, bell(.6, .82)), .5, .14))


@fx('crash', 0)   # ... and lands
def _(i): return drive(mix((tone(.42, 105, 38, .1, curve=.03), 1.3), (filt(N(.2), 120, 900) * ad(.2, .001, .05), 1.), (rustle(.68, 1900, 1200, 6800, ad(.68, .004, .17)), .95), (swish(.5, 1900, 700, .9, ad(.5, .01, .13)), .5), *[(wood(R.uniform(.7, 1.5), .1), R.uniform(.2, .5), .01 + R.random() * .14) for _ in range(4)]), 1.3)


@fx('crumble', -1, 2)
def _(i):
    y = [(tone(.32, 130, 45, .075), 1.1), (filt(N(.25), 180, 1400) * ad(.25, .001, .06), 1.)]
    for _ in range(15): f = R.uniform(480, 1900); y.append((modes(.07, (f, f * 1.7, f * 2.6), (.016, .011, .007)), R.uniform(.2, .6), .015 + R.random() ** 1.5 * .42))
    return mix(*y, *grains(16, .5, 600, 4200, .5))


@fx('pluck', -8)
def _(i): return mix((tone(.075, 430, 1080, .022, end=.042), .85), (modes(.12, (1568, 3136), (.034, .016)), .3, .02), (filt(N(.008), 2500, 9000) * ad(.008, .0003, .002), .3))


@fx('craft', -2)
def _(i): t = T(.17); saw = filt(N(.17), 900, 5200) * bell(.17, .5, .6, .8) * (.45 + .55 * signal.sawtooth(2 * np.pi * 44 * t)); return verb(mix((wood(1.3, .12), .8), (wood(1.5, .12), .85, .12), (saw, .55, .22), (saw[::-1], .5, .36), (wood(1.05, .18, 1.3), 1.1, .52), (filt(N(.02), 1500, 9000) * ad(.02, .0004, .005), .7, .52), (gm(9, [(.56, .6, 86, 84), (.63, .8, 93, 82)], 1.6), .5)), .16, 1.1, .4)


@fx('place', -2)
def _(i): return drive(mix((tone(.2, 150, 60, .045), 1.1), (wood(.9, .18, 1.2), .9), (filt(N(.06), 300, 1800) * ad(.06, .001, .014), .8), (wood(1.3, .1), .5, .075), (rustle(.2, 800, 1500, 6000, ad(.2, .004, .05)), .4, .02)), 1.4)


@fx('stampit', -1)
def _(i): return verb(mix((modes(.1, (520, 1180, 2100, 3300), (.022, .018, .012, .008)), .55), (creak(.08, 90, 60, (900, 1700)), .3, .01), (drive(tone(.24, 140, 48, .055, curve=.03), 1.5), 1.2, .1), (filt(N(.08), 250, 2200) * ad(.08, .001, .018), 1., .1), (rustle(.28, 900, 1700, 7000, ad(.28, .004, .07)), .5, .11), (gm(8, [(.16, .6, 81, 80), (.22, .9, 88, 88)], 1.3), .6)), .2, 1.2, .4)


@fx('horn', -1)   # dusk: the first leap of the main theme, called over the hills
def _(i): return verb(mix((gm(60, [(0, .42, 50, 98), (.44, 1.7, 57, 112)], 2.6), .95), (gm(57, [(0, .42, 38, 84), (.44, 1.7, 45, 96)], 2.6), .45), (gm(60, [(1.5, .3, 50, 58), (1.8, .8, 57, 62)], 3.), .3), (gm(47, [(0, .3, 38, 78), (.44, .9, 38, 98)], 1.8), .5)), .42, 2.6, 1.2)


@fx('war', 1)   # something big answers
def _(i): return verb(mix((gm(57, [(0, .2, 38, 116), (.26, .2, 38, 116), (.52, 1.3, 39, 124), (.52, 1.3, 34, 120)], 2.2), .95), (gm(58, [(0, .2, 26, 110), (.26, .2, 26, 110), (.52, 1.3, 27, 118)], 2.2), .7), (gm(47, [(0, .2, 38, 110), (.26, .2, 38, 110), (.52, .9, 38, 124)], 1.8), .9), (rustle(.6, 900, 900, 5000, bell(.6, .8)), .3)), .3, 2.2, .9)


@fx('bell', -1)   # dawn
def _(i):
    def b(at, f0, f1, g): u = np.linspace(0, 1, int(.07 * SR)); return np.sin(2 * np.pi * np.cumsum(f0 + (f1 - f0) * u) / SR) * np.sin(np.pi * u) ** .7, g, at
    tw = [b(1.0 + a, *q) for a, q in ((0, (4300, 3700, .11)), (.11, (3400, 3900, .09)), (.24, (4300, 3700, .1)), (.35, (3400, 3900, .08)), (.86, (2600, 3000, .08)), (.95, (3000, 2500, .1)))]
    return verb(mix((gm(14, [(0, 1.4, 62, 102), (.36, 1.4, 69, 96), (.72, 2.2, 74, 100)], 3.2), .9), (gm(48, [(.72, 1.9, 50, 74), (.72, 1.9, 57, 72), (.72, 1.9, 62, 74), (.72, 1.9, 66, 76)], 3.2), .42), (gm(9, [(.72, 1., 86, 74), (.86, 1., 90, 72), (1., 1.2, 93, 76)], 2.6), .35), *tw), .3, 2.2, 1.1)


@fx('zap', -5, 2)
def _(i):
    v = var(i, .13); d = .27; n = int(d * SR); w = SR // 1300; gate = np.repeat(R.random(n // w + 1) > .42, w)[:n]; f = np.repeat(R.uniform(.5, 1.6, n // (w * 6) + 1), w * 6)[:n] * (240 + 1900 * v * np.exp(-T(d) / .06)); return mix((filt(N(d), 1300, 9500) * gate * ad(d, .001, .07), 1.), (filt(signal.sawtooth(2 * np.pi * np.cumsum(f) / SR), 300, 6000) * ad(d, .001, .06), .5), (card(1, 170, .8), .5))


@fx('sizzle', -8)   # meat over the embers
def _(i): d = 1.05; return verb(mix((filt(N(d), 2600, 9500) * bell(d, .12, .5, 1.5), .7), (rustle(d, 700, 1500, 8000, bell(d, .2, .6, 1.4)), .6), (filt(N(d), 300, 900) * bell(d, .3), .15), (modes(.2, (1244, 1865, 2960), (.05, .04, .03)), .25), (gm(8, [(.5, .7, 81, 74)], 1.3), .3)), .12, .8, .2)


@fx('growl', -9)   # an empty stomach
def _(i): d = .85; t = T(d); k = np.arange(0, len(t) + 4400, 2200); w = np.interp(np.arange(len(t)), k, R.random(len(k))); f = 78 + 46 * np.sin(2 * np.pi * 2.1 * t + .6) + 60 * w; return filt(signal.sawtooth(2 * np.pi * np.cumsum(f) / SR) * (.25 + .75 * w ** 1.5), 90, 620, 1) * bell(d, .4, .8, 1.) + filt(N(d), 150, 700) * w * bell(d, .5, 1., 1.) * .3


# ---- jumping, water, playthings ----
@fx('jump', -10, 3)   # a springy page corner
def _(i): v = var(i, .07); return mix((tone(.13, 250 * v, 610 * v, .05, end=.1, shape='tri'), .75), (swish(.15, 700 * v, 2600 * v, .7, bell(.15, .3)), .55), (rustle(.09, 600, 1800, 7000), .35))


@fx('stroke', -13, 3)   # an arm pulled through water
def _(i): v = var(i, .1); return mix((swish(.34, 380 * v, 900 * v, .9, bell(.34, .35), mid=1500 * v), 1.), *[(tone(.07, R.uniform(300, 620), R.uniform(700, 1300), .02, end=.05), .3, .06 + R.random() * .2) for _ in range(4)])


@fx('boing', -4, 2)   # a fat mushroom gives way and springs back
def _(i): v = var(i, .1); d = .55; t = T(d); f = (150 + 240 * (1 - np.exp(-t / .12))) * v * 2 ** (.42 * np.exp(-t / .2) * np.sin(2 * np.pi * 17 * t)); y = signal.sawtooth(2 * np.pi * np.cumsum(f) / SR, .5) * ad(d, .004, .16); return verb(mix((filt(y, 120, 3400, 1), 1.), (tone(.14, 210 * v, 90, .04), .8), (card(1, 140, .7), .35)), .1, .5, .12)


@fx('ting', -5, 2)   # a pick on a rock full of coins; the game raises its pitch from blow to blow
def _(i): v = var(i, .012); return mix((modes(.42, [f * v for f in (1046.5, 2093, 3140, 4186, 6270)], (.13, .12, .08, .05, .03), (.5, 1, .55, .4, .22)), .75), (filt(N(.018), 1800, 10000) * ad(.018, .0003, .004), .8), (tone(.08, 230, 110, .022, curve=.012), .7), (modes(.2, (5274, 7040), (.05, .035)), .25, .03))


@fx('buzz', -11, 3)   # a cross swarm
def _(i): v = var(i, .1); d = .46; t = T(d); y = sum(signal.sawtooth(2 * np.pi * np.cumsum((198 + 17 * k + 9 * np.sin(2 * np.pi * (5 + k) * t + k)) * v) / SR) for k in range(4)); return filt(y, 260, 3000, 1) * bell(d, .45, .8, .9) * (.7 + .3 * np.sin(2 * np.pi * 13 * t))


@fx('sting', -7)
def _(i): return mix((tone(.09, 2500, 800, .03, end=.07, shape='tri'), .7), (filt(N(.03), 2500, 10000) * ad(.03, .0004, .007), .8), (card(1, 200, .6), .5))


@fx('burst', -3, 2)   # a balloon
def _(i): v = var(i, .12); return verb(mix((filt(N(.05), 900, 9000) * ad(.05, .0002, .009), 1.4), (tone(.11, 620 * v, 180 * v, .025, curve=.012), 1.), (swish(.12, 3000, 900, .8, ad(.12, .002, .03)), .4)), .12, .5, .15)


@fx('chimes', -13)   # something light is drifting by on the wind
def _(i): return verb(mix((swish(1.5, 500, 900, .8, bell(1.5, .45), mid=1500), .5), (gm(14, [(t, .8, p, v) for t, p, v in ((.1, 86, 60), (.28, 93, 52), (.45, 90, 58), (.7, 98, 46), (.86, 95, 50), (1.12, 102, 40))], 2.2), .7)), .35, 1.8, .7)


@fx('fuse', -10)
def _(i): d = 1.1; return mix((filt(N(d), 3200, 11000) * bell(d, .8, .35, .4), .8), (rustle(d, 1700, 3000, 10000, bell(d, .85, .4, .4)), .9), (tone(d, 700, 1500, 9., end=d) * .05, .5))


@fx('rocket', -7, 2)   # up it goes, whistling
def _(i): v = var(i, .13); d = .62; return mix((tone(d, 780 * v, 2500 * v, .5, a=.02, end=d * .95, vib=.35, vr=22), .4), (swish(d, 900, 4200, .7, bell(d, .5, .7, 1.2)), .8), (filt(N(.06), 300, 3000) * ad(.06, .001, .014), .9))


@fx('sky', 0, 2)   # and bursts into sparks
def _(i): return verb(mix((tone(.5, 110, 36, .12, curve=.04), 1.2), (filt(N(.22), 150, 2600) * ad(.22, .0006, .045), 1.), *[(filt(N(.014), 2600 * (1 + R.random()), 11000) * ad(.014, .0003, .003), R.uniform(.25, .8), .16 + R.random() ** .8 * .8) for _ in range(46)]), .3, 1.9, .8)


@fx('cannon', 2)
def _(i): return drive(verb(mix((tone(.6, 120, 32, .15, curve=.03), 1.5), (filt(N(.35), 90, 1700) * ad(.35, .0008, .07), 1.2), (modes(.6, (196, 311, 467, 740), (.16, .12, .08, .05)), .4), (swish(.6, 2600, 500, .9, ad(.6, .02, .16)), .55, .05)), .25, 1.6, .7), 1.5)


@fx('roll', -15, 3)   # a wad of paper, or snow, being pushed along
def _(i): v = var(i, .12); return mix((rustle(.26, 1300, 500 * v, 3600, bell(.26, .5)), .9), (filt(N(.26), 120, 700) * bell(.26, .5), .7))


@fx('bowl', 0, 2)   # the ball runs somebody over
def _(i): v = var(i, .12); return drive(mix((card(1, 120 * v, 1.4), 1.2), (wood(1.5 * v, .14, 1.2), .8, .01), (tone(.2, 160, 50, .05), 1.)), 1.6)


@fx('giggle', -6, 3)   # somebody small is pleased with themselves
def _(i):
    v = var(i, .13); y = []
    for k, (at, f) in enumerate(((0, 1), (.1, 1.26), (.2, 1.5), (.3, 1.34), (.41, 1.68))): t = T(.085); g = 520 * v * f * (1 + .25 * t / .085); s = signal.sawtooth(2 * np.pi * np.cumsum(g * np.ones(len(t))) / SR, .5) * .7 + np.sin(4 * np.pi * np.cumsum(g * np.ones(len(t))) / SR) * .5; y += [(filt(s, 300, 4200, 1) * bell(.085, .35, .7, 1.2), 1, at), (filt(N(.04), 2500, 7000) * bell(.04, .3), .08, at)]
    return verb(mix(*y), .14, .7, .2)


@fx('found', -1)   # caught you!
def _(i): return verb(mix((gm(8, [(0, .3, 84, 88), (.09, .3, 88, 88), (.18, .3, 91, 92), (.27, .9, 96, 104)], 1.7), 1.), (gm(9, [(.27, .9, 84, 70), (.27, .9, 91, 66)], 1.7), .4), (rustle(.3, 700, 2500, 9000), .2)), .24, 1.4, .5)


@fx('wish', -2)   # a star comes down
def _(i): return verb(mix((gm(8, [(k * .05, .5, p, 92 - k * 2) for k, p in enumerate((108, 105, 103, 100, 98, 96, 93, 91, 88, 86, 84))], 2.4), .9), (swish(1.1, 7000, 1500, .5, bell(1.1, .3)), .45), (gm(48, [(.5, 1.2, 72, 60), (.5, 1.2, 79, 60), (.5, 1.2, 84, 58)], 2.4), .35)), .35, 2.2, 1.)


@fx('dig', -4, 3)   # a spade in soft ground
def _(i): v = var(i, .1); return mix((filt(N(.16), 250 * v, 2600 * v) * bell(.16, .25, .6, 1.4), 1.1), (tone(.12, 150 * v, 62, .035), .9, .02), *grains(11, .24, 700, 5200, .5, 1.1))


@fx('grow', -1)
def _(i): return verb(mix((tone(.7, 130, 520, .5, a=.02, end=.6, shape='tri', vib=.5, vr=9), .8), (gm(47, [(0, .2, 38, 70), (.16, .2, 41, 84), (.32, .2, 45, 98), (.48, .7, 50, 116)], 1.5), 1.), (gm(61, [(.48, .6, 62, 100), (.48, .6, 69, 96), (.48, .6, 74, 96)], 1.5), .55)), .2, 1.3, .5)


@fx('shrink', -5)
def _(i): return verb(mix((tone(.55, 620, 150, .4, a=.01, end=.5, shape='tri', vib=.7, vr=12), .9), (rustle(.4, 700, 1200, 5000), .3)), .14, .8, .25)


@fx('stomp', -1, 2)
def _(i): return drive(mix((tone(.34, 92, 34, .09, curve=.03), 1.4), (filt(N(.16), 90, 900) * ad(.16, .001, .035), 1.), *grains(9, .22, 400, 2600, .5)), 1.4)


@fx('yip', -5, 3)   # a small fox
def _(i): v = var(i, .1); d = .16; f = 560 * v * (1 + .75 * np.sin(np.pi * np.clip(T(d) / .13, 0, 1))); y = signal.sawtooth(2 * np.pi * np.cumsum(f) / SR); return verb(mix((filt(y, 500, 1500, 1) * ad(d, .006, .06), 1.), (filt(y, 1900, 3400, 1) * ad(d, .006, .045), .7), (filt(N(d), 1500, 5000) * ad(d, .004, .03), .25)), .1, .5, .1)


@fx('plop', -7, 3)   # a bobber, a frog, a stone
def _(i): v = var(i, .15); return mix((tone(.13, 300 * v, 980 * v, .035, end=.09), 1.), (filt(N(.09), 600, 3600) * ad(.09, .002, .02), .5), (tone(.08, 700 * v, 1500 * v, .02, end=.05), .4, .07))


@fx('cast', -8)
def _(i): return mix((swish(.32, 900, 3800, .6, bell(.32, .6)), 1.), *[(filt(N(.006), 2500, 8000) * ad(.006, .0002, .0015), .5, .1 + k * .022) for k in range(12)])


@fx('reel', -11, 2)
def _(i): return mix(*[(modes(.03, (2100 * var(i), 3300, 5100), (.006, .005, .003)), .8 + .2 * (k % 2), k * .034) for k in range(9)])


# ---- the calls of animals, and of things that ought to have none ----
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


@fx('v_caw', -5, 2)
def _(i):
    y = []
    for k, (at, d, v) in enumerate(((0, .3, 1), (.36, .34, .94)) if i else ((0, .38, 1),)): v *= .92 if i else 1; f = pitch(d, [(0, 430 * v), (.16, 560 * v), (.6, 520 * v), (1, 330 * v)], .03); y.append((drive(throat(d, f, ((1150, 500, 1), (1900, 700, .9), (3300, 900, .4), (600, 300, .5)), .55, (86, .62), 3200), 2.4) * swell(d, .07, .6), 1, at))
    return verb(mix(*y), .14, .9, .25)


@fx('v_screech', -4, 2)
def _(i):
    d = .62 if i else .8; v = 1.06 if i else 1.; f = pitch(d, [(0, 2100 * v), (.1, 3050 * v), (.35, 2850 * v), (1, 1850 * v)], .012, 30); s = signal.sawtooth(2 * np.pi * np.cumsum(f) / SR, .3); s = filt(s, 1700, 7000, 1) + filt(N(d)[:len(s)], 2400, 5600) * .45; s *= 1 - .45 * (.5 + .5 * np.sin(2 * np.pi * np.cumsum(72 * (1 + .2 * slow(d, 10))) / SR)); return verb(drive(s / np.abs(s).max(), 2) * swell(d, .05, .35), .2, 1.4, .5)


@fx('v_squeak', -9, 3)   # bats: a few chirps falling at the edge of hearing
def _(i):
    y = []; at = 0
    for k in range(3 + i): d = .032 + .014 * R.random(); a = 7600 * (1 - .07 * k + .08 * R.random()); t = T(d); f = a * (4300 / a) ** (t / d); y.append((np.sin(2 * np.pi * np.cumsum(f) / SR) * bell(d, .25, .6, 1.4) + np.sin(np.pi * np.cumsum(f) / SR) * bell(d, .3) * .35, 1 - .15 * k, at)); at += .052 + .04 * R.random()
    return verb(mix(*y), .12, .6, .12)


@fx('v_hoot', -5)
def _(i):
    y = []
    for at, d, a, b, g in ((0, .3, 345, 330, .8), (.48, .16, 350, 340, .55), (.7, .62, 372, 318, 1)): f = pitch(d, [(0, a * .94), (.15, a), (1, b)], .004); p = 2 * np.pi * np.cumsum(f) / SR; y.append(((np.sin(p) + .16 * np.sin(2 * p) + .07 * np.sin(3 * p) + filt(N(d)[:len(p)], 250, 900) * .1) * swell(d, .2, .55), g, at))
    return verb(mix(*y), .3, 1.8, .6)


@fx('v_yip', -5, 2)   # a fox: sharp, high, twice
def _(i):
    y = []
    for at, d, v in ((0, .13, 1), (.19, .17, 1.08)) if i else ((0, .15, 1), (.21, .12, .94), (.38, .19, 1.04)): f = pitch(d, [(0, 520 * v), (.3, 1050 * v), (.65, 930 * v), (1, 560 * v)], .015); y.append((drive(throat(d, f, ((1050, 500, 1), (2100, 700, .7), (3400, 900, .3)), .22, (110, .25), 3600), 1.8) * swell(d, .1, .45), 1, at))
    return verb(mix(*y), .14, .8, .2)


@fx('v_howl', -3, 2)
def _(i):
    d = 1.7 if i else 1.35; v = .94 if i else 1.; f = pitch(d, [(0, 270 * v), (.16, 520 * v), (.3, 590 * v), (.62, 570 * v), (.8, 500 * v), (1, 330 * v)], .005, 7) * 2 ** (.18 / 12 * np.sin(2 * np.pi * 5.2 * T(d))); p = 2 * np.pi * np.cumsum(f) / SR; y = sum(g * np.sin(k * p + k) for k, g in ((1, 1), (2, .5), (3, .24), (4, .1), (5, .05))) + filt(N(d)[:len(p)], 400, 1900) * .09; g = (2 ** (.0 / 12) * 1.26); q = np.sin(g * p) * .0; return verb((y + q) / 1.7 * swell(d, .2, .55), .34, 2.4, 1.)


@fx('v_grunt', -4, 3)   # a boar: breath pushed through a wet snout
def _(i):
    y = []
    for at, d, v in (((0, .17, 1), (.2, .26, .9)), ((0, .3, .94),), ((0, .12, 1.1), (.14, .12, 1), (.28, .24, .86)))[i]: f = pitch(d, [(0, 92 * v), (.3, 128 * v), (1, 74 * v)], .05); y += [(drive(throat(d, f, ((330, 240, 1), (760, 420, .7), (1700, 800, .26)), .5, (31, .6), 1500), 2.6) * swell(d, .1, .4), 1, at), (filt(N(d), 900, 3200, 1) * bell(d, .7, 1.2, 1) * (.5 + .5 * np.sin(2 * np.pi * 34 * T(d))), .16, at + d * .3)]
    return verb(mix(*y), .08, .5, .1)


@fx('v_roar', -1, 2)
def _(i):
    d = 1.35 if i else 1.05; v = .9 if i else 1.; f = pitch(d, [(0, 96 * v), (.2, 172 * v), (.5, 150 * v), (1, 78 * v)], .045); y = throat(d, f, ((360, 260, 1), (820, 420, .85), (1650, 700, .4), (2900, 1100, .14)), .65, (38, .5), 1800); return verb(drive(mix((y, 1), (tone(d, 88, 52, .5, a=.08), .3)), 2.6) * swell(d, .14, .42), .2, 1.3, .5)


@fx('v_moan', -3, 2)   # a stag in autumn
def _(i):
    d = 1.25 if i else 1.; f = pitch(d, [(0, 118), (.22, 196), (.55, 176), (1, 104)], .03); y = throat(d, f, ((480, 260, 1), (980, 380, .7), (2300, 800, .2)), .32, (27, .34), 1600); return verb(drive(y, 2) * swell(d, .2, .5), .26, 1.8, .6)


@fx('v_bleat', -7, 2)
def _(i): d = .72 if i else .58; v = .9 if i else 1.06; f = pitch(d, [(0, 330 * v), (.2, 395 * v), (1, 320 * v)], .008) * 2 ** (.7 / 12 * np.sin(2 * np.pi * 9.5 * T(d))); y = throat(d, f, ((720, 300, 1), (1450, 420, .85), (2650, 700, .35)), .14, (9.5, .55), 2600); return verb(drive(y, 1.5) * swell(d, .1, .6), .1, .7, .15)


def ticks(times, fs, k, d=.05, dirt=.4): return mix(*[(mix((modes(d, [f * (1 + .07 * (R.random() - .5)) for f in fs], [k / (1 + .4 * j) for j in range(len(fs))]), 1), (filt(N(.008), 1500, 8000) * ad(.008, .0002, .002), dirt)), .55 + .45 * R.random(), t) for t in times])  # noqa: E302


@fx('v_chitter', -6, 3)   # a spider's jaws, and air pressed out of it
def _(i): n = 9 + 3 * i; at = np.cumsum(np.concatenate([[0], .021 + .02 * R.random(n - 1) + .03 * (R.random(n - 1) > .8)])); d = at[-1] + .12; return verb(mix((ticks(at, (1750, 2900, 4300), .006), 1), (filt(N(d), 2600, 7200, 1) * bell(d, .3) * (.6 + .4 * np.sin(2 * np.pi * 27 * T(d))), .3)), .1, .5, .12)


@fx('v_clack', -5, 3)   # claws and shells
def _(i): at = ((0, .09, .3), (0, .07, .14), (0, .16, .23, .3))[i]; return verb(ticks(at, (620, 1130, 1870, 2950), .02, .12, .7), .12, .6, .15)


@fx('v_hiss', -7, 2)
def _(i): d = .95 if i else .7; x = filt(N(d), 2800, 9500, 1) * 1. + filt(N(d), 5200, 7600) * .6; return x * swell(d, .16, .35) * (1 - .22 * (.5 + .5 * np.sin(2 * np.pi * np.cumsum(41 * (1 + .2 * slow(d, 8))) / SR))) * .3


@fx('v_croak', -3, 3)   # a bullfrog: a slack string over a big belly
def _(i):
    d = (.62, .78, .46)[i]; v = (1, .88, 1.14)[i]; f = pitch(d, [(0, 82 * v), (.25, 104 * v), (.8, 96 * v), (1, 74 * v)], .02); y = throat(d, f, ((230, 130, 1), (560, 220, .55), (1450, 500, .42)), .1, (24, .42), 2400); return verb(drive(mix((y, 1), (np.sin(2 * np.pi * np.cumsum(f * 2) / SR), .3)), 1.7) * swell(d, .16, .62), .1, .7, .2)


@fx('v_blub', -8, 3)   # ink that has begun to move
def _(i): v = var(i, .16); return mix(*[(tone(.1, a * v, a * v * 2.1, .04, a=.006, end=.08), g, at) for a, g, at in ((150, 1, 0), (210, .8, .1), (130, .9, .17 + .02 * i))], (filt(N(.22), 300, 1800) * bell(.22, .4) * (.5 + .5 * np.sin(2 * np.pi * 21 * T(.22))), .25))


@fx('v_whisper', -5, 2)   # breath shaped by a mouth that is not there
def _(i):
    d = 1.3 if i else 1.05; x = N(d); n = len(x); u = np.linspace(0, 1, n); y = np.zeros(n); seg = 7; w = signal.windows.hann(2 * (n // seg))
    for k, (a, b) in enumerate(((420, 1900), (700, 1250), (320, 2300), (560, 950), (380, 2050), (650, 1500))): s = k * (n // seg); q = x[s:s + len(w)]; m = min(len(q), len(w)); y[s:s + m] += (filt(q, a * .8, a * 1.25, 1) + filt(q, b * .86, b * 1.16, 1) * 1.1 + filt(q, 3800, 6200, 1) * .35)[:m] * w[:m] * (.6 + .4 * R.random())
    return verb(y * (.8 + .2 * np.sin(2 * np.pi * 9 * u * d)) / (np.abs(y).max() + 1e-9), .5, 2.6, .9)


@fx('v_creak', -6, 2)   # an old lid: wood that sticks and slips
def _(i):
    d = .85 if i else .62; f = pitch(d, [(0, 34), (.3, 72), (.55, 46), (1, 96)] if i else [(0, 88), (.4, 52), (1, 30)], .05, 9); p = np.cumsum(f) / SR; k = np.nonzero(np.diff(np.floor(p)) > 0)[0]; x = np.zeros(len(p)); x[k] = .6 + .6 * R.random(len(k)); y = sum(filt(x, a * .93, a * 1.07, 1) * g for a, g in ((430, 1), (820, .9), (1370, .8), (2240, .5), (3300, .3))); return verb(y / np.abs(y).max() * swell(d, .1, .6), .16, .8, .2)


@fx('v_iron', -6, 3)   # an empty suit of armour gets going
def _(i): at = ((0, .08, .21), (0, .13), (0, .06, .15, .3))[i]; return verb(mix(*[(modes(.22, [f * (1 + .12 * (R.random() - .5)) for f in (380, 940, 1710, 2630, 3890)], (.05, .05, .04, .03, .02), (.9, 1, .7, .5, .3)), .5 + .4 * R.random(), t) for t in at], *[(filt(N(.02), 900, 7000) * ad(.02, .0003, .005), .6, t) for t in at], (filt(N(.35), 1500, 5000) * bell(.35, .4) * (.5 + .5 * np.sin(2 * np.pi * 17 * T(.35))), .1)), .14, .7, .2)


@fx('v_grind', -2, 2)   # stone on stone
def _(i):
    d = 1.15 if i else .85; w = np.clip(.5 + .5 * slow(d, 16), 0, 1.6) ** 1.6; x = filt(N(d), 60, 260) * 1.3 + filt(N(d), 300, 1100, 1) * .55 * w + filt(N(d), 1400, 3600, 1) * .16 * w ** 2; k = [(filt(N(.03), 350, 2600) * ad(.03, .0004, .007), .5 * R.random(), R.random() * d * .85) for _ in range(16)]; return verb(drive(mix((x / np.std(x) * .3 * (.35 + .65 * np.clip(w, 0, 1)), 1), *k), 1.5)[:int(d * SR)] * swell(d, .12, .6), .18, 1., .3)


@fx('v_rustle', -7, 2)   # a plant that turns its head
def _(i): d = .7 if i else .5; w = np.clip(.5 + .5 * slow(d, 9), 0, 1.5); return mix((filt(rustle(d, 2600, 1400, 6500, swell(d, .2, .5)), 900, 7000, 1) * w, 1.2), (filt(N(d), 700, 2600, 1) * bell(d, .45) * w, .2), (ticks((.12, .2 + .1 * i), (520, 990, 1700), .012, .06, .5), .25))


@fx('v_rattle', -5, 3)   # bones in a coat
def _(i): n = 7 + 2 * i; at = np.cumsum(np.concatenate([[0], .024 + .05 * R.random(n - 1)])); return verb(mix(*[(ticks([t], (f, f * 1.71, f * 2.63, f * 4.1), .016, .09, .45), 1) for t, f in zip(at, 520 + 620 * R.random(n))]), .14, .7, .2)


def level(x):
    """loudest 60 ms, weighted like the ear"""
    y = kweight(np.pad(x, 2000)[None])[0]; n = int(.06 * SR); c = np.cumsum(np.pad(y ** 2, (1, 0))); return 10 * np.log10(((c[n:] - c[:-n]) / n).max() + 1e-12)


def main(out):
    os.makedirs(out, exist_ok=True); lead = np.zeros(int(.35 * SR)); mark = lead.copy(); mark[int(.1 * SR):int(.1 * SR) + 40] = .85; parts, J, pos = [mark], {}, len(mark); gap = np.zeros(int(.07 * SR)); rep = []
    for name, (f, db, n) in FX.items():
        J[name] = []
        for i in range(n):
            x = np.asarray(f(i), float); x = filt(x, 45); x = x * 10 ** ((-15 + db - level(x)) / 20); pk = np.abs(x).max(); x = limit(x[None], .92, .002, .05)[0] if pk > .92 else x; e = np.nonzero(np.abs(x) > 10 ** (-54 / 20))[0]; x = x[:min(len(x), e[-1] + 400)]; x[-300:] *= np.linspace(1, 0, 300); J[name].append([round(pos / SR, 4), round(len(x) / SR, 4)]); parts += [x, gap]; pos += len(x) + len(gap); rep.append((name + (str(i) if n > 1 else ''), len(x) / SR, pk))
    y = np.concatenate(parts); encode(y[None], os.path.join(out, 'sfx.mp3'), 32000, ['-q', '2', '-m', 'm', '--abr', '112']); json.dump(J, open(os.path.join(out, 'sfx.json'), 'w'), separators=(',', ':')); print(len(FX), 'effects', len(rep), 'clips', round(pos / SR, 1), 's', os.path.getsize(os.path.join(out, 'sfx.mp3')) // 1024, 'KB'); return rep, y, J


if __name__ == '__main__':
    r, _, _ = main(sys.argv[1]); print(' '.join(f'{a}:{b:.2f}/{c:.2f}' for a, b, c in r))
