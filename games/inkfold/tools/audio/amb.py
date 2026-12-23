"""python amb.py <outdir> : the hush of each place, as seamless 18 second loops (everything wraps around)."""
import sys, os
import numpy as np
from scipy import signal
from engine import SR, PRE, POST, hall, loudness, encode

L = 18 * SR
R = np.random.default_rng(5)
t = np.arange(L) / SR


def air(lo, hi, slow=((3, .5, 0), (7, .3, 1)), tilt=0., q=1.5):
    """noise that repeats exactly after one loop, breathing with slow waves (cycles per loop, depth, phase)"""
    f = np.fft.rfftfreq(L, 1 / SR); m = 1 / (1 + (lo / np.maximum(f, 1)) ** (2 * q)) / (1 + (f / hi) ** (2 * q)) * np.maximum(f, 30) ** -tilt; x = np.fft.irfft(m * np.exp(2j * np.pi * R.random(len(f))), L); x /= x.std(); a = np.ones(L)
    for n, d, p in slow: a += d * np.sin(2 * np.pi * n * np.arange(L) / L + p * 2.1)
    return x * np.clip(a, .08, None)


def whistle(base, depth, slow, bw=60):
    """wind singing in a narrow band that wanders"""
    n = R.normal(0, 1, L); c = base * 2 ** (depth * sum(np.sin(2 * np.pi * k * np.arange(L) / L + p) for k, p in slow) / len(slow)); ph = 2 * np.pi * np.cumsum(c) / SR; ph = ph * (np.round(ph[-1] / 2 / np.pi) * 2 * np.pi / ph[-1]); sos = signal.butter(2, bw, 'lp', fs=SR, output='sos'); w = signal.sosfilt(sos, np.tile(n, 2))[L:]; v = signal.sosfilt(sos, np.tile(R.normal(0, 1, L), 2))[L:]; y = w * np.cos(ph) + v * np.sin(ph); return y / y.std()


def add(y, x, at, g): i = (int(at * SR) + np.arange(len(x))) % L; np.add.at(y, i, x * g)
def wet(x, t60, g): ir = hall(t60)[0]; h = np.zeros(L); np.add.at(h, np.arange(len(ir)) % L, ir); return x + np.fft.irfft(np.fft.rfft(x) * np.fft.rfft(h), L) * g  # noqa: E302


def chirp(f0, f1, d, wob=0., a=.006): n = int(d * SR); u = np.linspace(0, 1, n); f = f0 + (f1 - f0) * u + wob * np.sin(2 * np.pi * 26 * u * d); return np.sin(2 * np.pi * np.cumsum(f) / SR) * np.sin(np.pi * u) ** .7
def drip(f, d=.12): n = int(d * SR); u = np.arange(n) / SR; return np.sin(2 * np.pi * np.cumsum(f * (1 + .55 * np.exp(-u / .012))) / SR) * np.exp(-u / .03) * np.minimum(1, u / .001)  # noqa: E302


def birds(kinds, n):
    y = np.zeros(L)
    for _ in range(n):
        at = R.random() * 18; k = kinds[R.integers(len(kinds))]; g = R.uniform(.25, 1)
        if k == 'tit':
            for j in range(R.integers(2, 5)): add(y, chirp(4600, 3900, .07), at + j * .2, g); add(y, chirp(3400, 3300, .08), at + j * .2 + .09, g * .8)
        elif k == 'trill':
            for j in range(R.integers(6, 12)): add(y, chirp(3200 + 60 * j, 4100 + 60 * j, .035), at + j * .055, g * (1 - j / 16))
        elif k == 'pipe': add(y, chirp(2500, 2900, .16), at, g); add(y, chirp(2900, 2300, .22), at + .2, g)
        elif k == 'cuckoo':
            for j in range(3): add(y, chirp(672, 660, .17), at + j * 1.15, g * .9); add(y, chirp(546, 530, .26), at + j * 1.15 + .33, g * .9)
        elif k == 'owl':
            for q, d in ((0, .28), (.62, .12), (.84, .5)): add(y, chirp(392, 370, d, 6), at + q, g)
    return y


def place(name):
    if name == 'field': return air(160, 700, ((2, .5, 0), (5, .35, 1), (11, .15, 2)), .3) * .5 + wet(birds(('tit', 'trill', 'pipe', 'pipe'), 11), 1.6, .5) * .42, -31
    if name == 'wood': return air(900, 4200, ((3, .55, 1), (7, .35, 0)), .5) * .32 + air(120, 420, ((2, .4, 0),), .2) * .25 + wet(birds(('pipe', 'cuckoo', 'trill'), 6), 2.6, .9) * .4, -31
    if name == 'night':
        y = np.zeros(L); p = signal.sosfilt(signal.butter(2, (3600, 5200), 'bp', fs=SR, output='sos'), R.normal(0, 1, 620)) * np.hanning(620); p = np.sin(2 * np.pi * 4300 * np.arange(620) / SR) * np.hanning(620) + p * .1
        for c, off, g in ((.62, 0, 1), (.75, .31, .6), (.9, .12, .35)):
            for i in range(int(18 / c)):
                for j in range(4): add(y, p, i * 18 / int(18 / c) + off + j * .027, g * (.7 + .3 * R.random()))
        return y * .5 + wet(birds(('owl',), 2), 3., 1.) * .9 + air(140, 480, ((2, .5, 1), (3, .3, 0)), .3) * .35, -33
    if name == 'library':
        y = np.zeros(L)
        for _ in range(4): x = R.normal(0, 1, int(.5 * SR)) * np.hanning(int(.5 * SR)) ** 2; add(y, signal.sosfilt(signal.butter(1, (1500, 5000), 'bp', fs=SR, output='sos'), x), R.random() * 18, .3)
        for _ in range(3): d = R.uniform(.4, .9); n = int(d * SR); s = signal.sawtooth(2 * np.pi * np.cumsum(np.linspace(38, 62, n) * (1 + .1 * R.normal(0, 1, n))) / SR); add(y, signal.sosfilt(signal.butter(2, (300, 900), 'bp', fs=SR, output='sos'), s) * np.hanning(n), R.random() * 18, .5)
        return air(45, 170, ((1, .3, 0), (4, .2, 1)), .2) * .8 + wet(y, 3.2, 1.4) * .5, -32
    if name == 'wind': return air(140, 620, ((2, .55, 0), (5, .4, 1), (9, .2, 2)), .3) * .7 + whistle(620, .55, ((1, 0), (3, 1.7), (4, .6)), 55) * np.clip(.35 + .5 * np.sin(2 * np.pi * 2 * t / 18) + .3 * np.sin(2 * np.pi * 5 * t / 18 + 1), 0, None) * .5, -29
    if name == 'cave':
        y = np.zeros(L)
        for _ in range(17): f = R.choice((880, 1175, 1320, 1568, 1760, 2093)); add(y, drip(f * R.uniform(.97, 1.03)), R.random() * 18, R.uniform(.2, 1))
        return wet(y, 3.8, 1.5) * .8 + air(60, 240, ((1, .4, 0), (3, .3, 2)), .2) * .35, -32
    if name == 'castle':
        y = np.zeros(L)
        for _ in range(150): n = 60 + R.integers(200); add(y, R.normal(0, 1, n) * np.exp(-np.arange(n) / 30), R.random() * 18, R.random() ** 3)
        return air(70, 330, ((2, .5, 0), (5, .3, 1)), .3) * .6 + whistle(410, .4, ((1, .4), (2, 2)), 40) * np.clip(.2 + .4 * np.sin(2 * np.pi * 3 * t / 18), 0, None) * .35 + wet(y, 1.2, .3) * .35, -33

    if name == 'sea':
        y = np.zeros(L); foam = signal.sosfilt(signal.butter(1, (1100, 5200), 'bp', fs=SR, output='sos'), np.tile(R.normal(0, 1, L), 2))[L:]; body = signal.sosfilt(signal.butter(2, (90, 620), 'bp', fs=SR, output='sos'), np.tile(R.normal(0, 1, L), 2))[L:]; foam /= foam.std(); body /= body.std()
        for at, d, g in ((0, 6.4, 1), (5.1, 5.6, .7), (10.2, 7, .95), (15.1, 5.2, .6)):
            n = int(d * SR); u = np.linspace(0, 1, n); i = (int(at * SR) + np.arange(n)) % L; e = np.where(u < .38, (u / .38) ** 2, ((1 - u) / .62) ** 1.7); q = np.where(u < .42, (u / .42) ** 5, ((1 - u) / .58) ** 1.3); np.add.at(y, i, (body[i] * e * .8 + foam[i] * q * .55) * g)
        z = np.zeros(L)
        for at, g in ((3.2, 1), (3.9, .7), (12.6, .8)): add(z, chirp(1750, 1180, .34, 60), at, g); add(z, chirp(1600, 1120, .22, 50), at + .42, g * .7)
        return y + wet(z, 2.4, .9) * .12 + air(120, 500, ((2, .3, 0),), .3) * .12, -29
    if name == 'rain':
        y = np.zeros(L)
        for _ in range(2600): n = 30 + R.integers(150); u = np.arange(n) / SR; f = R.uniform(1400, 5200); add(y, (R.normal(0, 1, n) * .5 + np.sin(2 * np.pi * f * u) * .6) * np.exp(-u / R.uniform(.0008, .0035)), R.random() * 18, .1 + R.random() ** 4)
        for _ in range(46): add(y, drip(R.choice((620, 740, 880, 990, 1175)) * R.uniform(.96, 1.04), .1), R.random() * 18, R.uniform(.4, 1.5))
        return air(700, 6200, ((3, .22, 0), (7, .14, 1)), .42) * .5 + air(120, 420, ((2, .3, 0),), .2) * .16 + wet(y, .9, .25) * .3, -29
    if name == 'fire':
        y = np.zeros(L)
        for _ in range(420): n = 40 + R.integers(260); f = R.uniform(700, 4200); u = np.arange(n) / SR; add(y, (R.normal(0, 1, n) * .7 + np.sin(2 * np.pi * f * u)) * np.exp(-u / R.uniform(.0006, .003)), R.random() * 18, .12 + R.random() ** 5 * 2.2)
        return y * .5 + air(70, 420, ((9, .3, 0), (23, .25, 1), (41, .2, 2)), .1) * .16 + air(1500, 5000, ((5, .3, 1),), .3) * .03, -29

if __name__ == '__main__':
    out = sys.argv[1]; os.makedirs(out, exist_ok=True)
    for n in sys.argv[2:] or ('field', 'wood', 'night', 'library', 'wind', 'cave', 'castle', 'sea', 'rain', 'fire'):
        x, lu = place(n); x = x[None] * 10 ** ((lu - loudness(np.tile(x, 1)[None])) / 20); x = np.clip(x, -.9, .9); p, q = int(PRE * SR), int(POST * SR); encode(np.concatenate([x[:, -p:], x, x[:, :q]], 1), os.path.join(out, f'amb_{n}.mp3'), 32000, ['-q', '2', '-m', 'm', '--abr', '56']); print(n, round(float(np.abs(x).max()), 3), os.path.getsize(os.path.join(out, f'amb_{n}.mp3')) // 1024, 'KB')
