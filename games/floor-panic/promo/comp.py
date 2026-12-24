# comp.py: a tower of storeys filmed in the game, words in front of it, straight into an mp4. An edit (v1.py ...) says what is where at every moment
import sys, os, io, json, math, subprocess, time
from functools import lru_cache
import numpy as np
from PIL import Image, ImageChops, ImageFilter
W, H, FPS = 1080, 1920, 60
D = os.path.dirname(os.path.abspath(__file__))
SW, SHT, SLAB = 1080, 990, 70  # a storey on the screen and the concrete between two of them
PITCH = SHT + SLAB
clamp = lambda v, a=0., b=1.: a if v < a else b if v > b else v
smooth = lambda u: (lambda q: q * q * (3 - 2 * q))(clamp(u))

class Clip:
    def __init__(s, name):
        m = json.load(open(f'{D}/clip/{name}.json')); s.name = name; s.sz = m['sizes']; s.pre = m.get('pre') or 1; s.log = m['log']; s.n = len(s.sz) * s.pre
        s.off = [0]
        for z in s.sz: s.off.append(s.off[-1] + z)
        s.f = open(f'{D}/clip/{name}.jpgs', 'rb')
    def frame(s, i, size=(SW, SHT)):
        j = int(clamp(i, 0, s.n - 1)) // s.pre; s.f.seek(s.off[j]); im = Image.open(io.BytesIO(s.f.read(s.sz[j])))
        if size[0] < im.width // 2: im.draft('RGB', (size[0], size[1]))
        im = im.convert('RGB'); return im if im.size == size else im.resize(size, Image.BILINEAR)
_C = {}
def clip(n):
    if n not in _C: _C[n] = Clip(n)
    return _C[n]
@lru_cache(maxsize=26)
def pic(n, i, lv=32, size=(SW, SHT)):  # picture i of a clip, lv 32ths of its light
    im = clip(n).frame(i, size); return im if lv == 32 else im.point([int(v * lv / 32 + .5) for v in range(256)] * 3)
def dim(im, k): return im if k >= .999 else im.point([int(v * k + .5) for v in range(256)] * 3)

def zoomed(im, z, cx=.5, cy=.5):  # a closer look at a point of the picture
    if abs(z - 1) < .002: return im
    w, h = im.size; a, b = w / z, h / z; x = clamp(cx * w - a * cx, 0, w - a) if z >= 1 else (w - a) * cx; y = clamp(cy * h - b * cy, 0, h - b) if z >= 1 else (h - b) * cy
    return im.transform(im.size, Image.EXTENT, (x, y, x + a, y + b), Image.BILINEAR)
def blur1(im, n, ax=0):  # motion blur, n pixels along an axis
    n = int(n)
    if n < 6: return im
    a = np.asarray(im, dtype=np.float32); L = a.shape[ax]; n = min(n, L // 2); pad = [(0, 0)] * 3; pad[ax] = (n // 2 + 1, n - n // 2)
    c = np.cumsum(np.pad(a, pad, mode='edge'), axis=ax, dtype=np.float64); sl = lambda p, q: tuple(slice(p, q) if i == ax else slice(None) for i in range(3))
    return Image.fromarray(((c[sl(n, n + L)] - c[sl(0, L)]) / n).clip(0, 255).astype(np.uint8))
def split_rgb(im, d):  # the colours come apart for a moment when something hits hard
    if d < 1: return im
    r, g, b = im.split(); d = int(d); return Image.merge('RGB', (ImageChops.offset(r, d, 0), g, ImageChops.offset(b, -d, 0)))
def flash(im, col, k): return im if k < .01 else Image.blend(im, Image.new('RGB', im.size, col), clamp(k))
def flare(im, k): return im if k < .01 else im.point([int(min(255, v * (1 + 1.7 * k) + 26 * k)) for v in range(256)] * 3)  # more light, not a grey veil

class Cap:  # words from cap.js
    def __init__(s, n):
        s.a = Image.open(f'{D}/cap/{n}.png').convert('RGBA'); g = f'{D}/cap/{n}_g.png'; s.g = Image.open(g).convert('RGB') if os.path.exists(g) else None; s.c = {}
    def at(s, z):
        q = round(z * 50); r = s.c.get(q)
        if r is None:
            k = q / 50; sz = (max(1, round(s.a.width * k)), max(1, round(s.a.height * k))); f = Image.BOX if k == 1 else Image.BILINEAR
            r = s.c[q] = (s.a, s.g) if k == 1 else (s.a.resize(sz, f), s.g.resize(sz, f) if s.g else None)
        return r
_K = {}
def cap(n):
    if n not in _K: _K[n] = Cap(n)
    return _K[n]
def put(im, c, x, y, z=1., al=1., glow=1., rot=0):  # words with their middle at x, y
    a, g = c.at(z)
    if rot: a = a.rotate(rot, Image.BILINEAR, expand=True); g = g.rotate(rot, Image.BILINEAR, expand=True) if g else None
    X, Y = round(x - a.width / 2), round(y - a.height / 2)
    if Y > H or Y + a.height < 0 or X > W or X + a.width < 0: return
    if g and glow > .02:
        bx = (max(0, X), max(0, Y), min(W, X + a.width), min(H, Y + a.height)); q = g.crop((bx[0] - X, bx[1] - Y, bx[2] - X, bx[3] - Y)); im.paste(ImageChops.add(im.crop(bx), dim(q, clamp(glow * al))), bx)
    m = a.getchannel('A'); im.paste(a, (X, Y), m if al >= .999 else m.point([int(v * al) for v in range(256)]))
# how words come in: too large, too small, right
POP = [1.7, 1.34, 1.1, .96, .93, .96, 1.0, 1.02, 1.01, 1.0]
def popz(i): return POP[i] if i < len(POP) else 1.

@lru_cache(maxsize=4)
def slab(seed=1):
    r = np.random.RandomState(seed); n = r.rand(SLAB // 5 + 2, SW // 5 + 2); n = np.asarray(Image.fromarray((n * 255).astype(np.uint8)).resize((SW, SLAB), Image.BICUBIC), dtype=np.float32) / 255; f = np.repeat(np.repeat(r.rand(SLAB // 3 + 1, SW // 3 + 1), 3, 0), 3, 1)[:SLAB, :SW]
    y = np.arange(SLAB)[:, None] / SLAB; v = (.72 + .4 * n + .16 * f) * (1.12 - .6 * y); v[:4] *= 1.9; v[4:8] *= .45; v[-9:] *= .4; v[-3:] *= .3
    return Image.fromarray((v[..., None] * np.array([40, 36, 39])).clip(0, 255).astype(np.uint8))
@lru_cache(maxsize=2)
def shade(top=.62, bot=.55):  # darker towards the upper and the lower edge, where the words and the buttons of the app are
    y = np.arange(H) / H; k = np.ones(H); k *= 1 - (1 - top) * np.clip((.27 - y) / .2, 0, 1) ** 1.2; k *= 1 - (1 - bot) * np.clip((y - .82) / .18, 0, 1); x = np.abs(np.arange(W) / W * 2 - 1); q = 1 - .22 * np.clip((x - .72) / .28, 0, 1) ** 1.6
    return Image.fromarray(np.repeat((k[:, None] * q[None] * 255).astype(np.uint8)[..., None], 3, 2))

@lru_cache(maxsize=1)
def ground():  # what the house stands on
    r = np.random.RandomState(4); up = lambda n, m: np.asarray(Image.fromarray((r.rand(n, m) * 255).astype(np.uint8)).resize((SW // 5, 80), Image.BICUBIC), dtype=np.float32) / 255
    a, b, c = up(7, 18), up(22, 60), r.rand(80, SW // 5); v = .5 + .55 * a + .35 * (b - .5) + .22 * (c - .5); st = b * .6 + a * .5 > .78; v = np.where(st, v * 1.5, v * .82)
    y = np.arange(80)[:, None] / 80; v *= 1 - .75 * y; v[0] *= 2.2; col = np.where(st[..., None], np.array([62, 56, 54]), np.array([44, 33, 27])); im = (v[..., None] * col).clip(0, 255).astype(np.uint8)
    im = Image.fromarray(im).resize((SW, 400), Image.NEAREST); o = Image.new('RGB', (SW, SHT), (2, 2, 3)); o.paste(im, (0, 0)); return o
def tower(c, storeys, Y0, lit=None, back=.17, signs=None):
    """c: which storey the camera looks at (0 the first, 1 the one below, fractions between). storeys(k) -> picture. lit(k, d): how bright"""
    im = Image.new('RGB', (W, H), (3, 3, 5)); lo, hi = math.floor(c - 1.6), math.ceil(c + 1.9)
    for k in range(lo, hi + 1):
        y = round(Y0 + (k - c) * PITCH)
        if y > H or y + SHT < 0: 
            if not (y - SLAB < H and y > 0): continue
        d = abs(k - c); L = lit(k, d) if lit else back + (1 - back) * smooth(1 - (d - .22) / .55)
        if y < H and y + SHT > 0:
            s = storeys(k, L)
            if s is not None: im.paste(s, (0, y))
        if storeys(k, None) is not False: im.paste(dim(slab(k & 3), .35 + .65 * L), (0, y - SLAB))
        if signs and signs(k): put(im, cap(signs(k)), 104, y - SLAB / 2 + 1, 1, .35 + .65 * L, L)
    return im

def encode(draw, n, out, wav, jobs=4, crf=17, first=0, preview=False):
    """draw(i) -> picture i. Several processes each make a piece, the pieces are joined and get their sound"""
    pcs = []; t0 = time.time(); cut = [first + round(n * j / jobs) for j in range(jobs + 1)]
    for j in range(jobs):
        f = f'{out}.p{j}.mp4'; pid = os.fork()
        if pid == 0:
            sz = f'{W}x{H}'; ff = subprocess.Popen(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'rawvideo', '-pix_fmt', 'rgb24', '-s', sz, '-r', str(FPS), '-i', '-', '-an', '-threads', '2', '-vf', 'scale=out_color_matrix=bt709:out_range=tv,format=yuv420p', '-c:v', 'libx264', '-preset', 'veryfast' if preview else 'medium', '-profile:v', 'high', '-crf', str(crf), '-maxrate', '16M', '-bufsize', '24M', '-g', '60', '-bf', '2', '-color_primaries', 'bt709', '-color_trc', 'bt709', '-colorspace', 'bt709', '-video_track_timescale', '15360', f], stdin=subprocess.PIPE)
            for i in range(cut[j], cut[j + 1]): ff.stdin.write(draw(i).tobytes())
            ff.stdin.close(); ff.wait(); os._exit(ff.returncode)
        pcs.append((pid, f))
    ok = all([os.waitpid(p, 0)[1] == 0 for p, _ in pcs])
    if not ok: raise SystemExit('a piece failed')
    open(out + '.txt', 'w').write(''.join(f"file '{f}'\n" for _, f in pcs))
    subprocess.check_call(['ffmpeg', '-y', '-loglevel', 'error', '-f', 'concat', '-safe', '0', '-i', out + '.txt'] + (['-i', wav, '-c:a', 'aac', '-b:a', '256k', '-ar', '48000', '-shortest'] if wav else []) + ['-c:v', 'copy', '-movflags', '+faststart', out])
    for _, f in pcs: os.remove(f)
    os.remove(out + '.txt'); print(out, n, 'pictures', round(time.time() - t0), 's', round(os.path.getsize(out) / 1e6, 1), 'MB')
