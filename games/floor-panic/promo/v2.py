# video 2: HOLD THE TRIGGER. 64 beats at 150 a minute = 25.6 s. python3 v2.py sheet out.jpg cols width beat,beat,... | out.mp4 sound.wav
from comp import *
from PIL import ImageDraw
B = 24; N = 64 * B; CY = 305; MY = 452
ease = lambda u: (lambda q: q * q * q * (q * (6 * q - 15) + 10))(clamp(u))
# how large the house is on the screen: 1 one storey, .5 the whole house
KEY = [(0, 1), (8, 1), (10.8, .5), (19.35, .5), (20, 1.25), (20.001, 1), (38, 1), (40.6, .54), (44.4, .54), (46.6, 1), (56, 1)]
def scale(b):
    if b >= 56: return .5 * (1 - .012 * (b - 56))
    s = 1.
    for (a, x), (z, y) in zip(KEY, KEY[1:]):
        if a <= b < z: u = (b - a) / (z - a); u = u ** 3 if (a, z) == (19.35, 20) else ease(u); s = math.exp(math.log(x) * (1 - u) + math.log(y) * u); break
    if b < 8 and b >= 0: s *= 1 + .02 * math.exp(-(b % 1) / .25)
    if 20 <= b < 21: s *= 1 + .1 * math.exp(-(b - 20) / .3)
    if 54 <= b < 56: s = 1 + .5 * ease((b - 54) / .35) * (1 - ease((b - 55) / .4))
    return s
def drop(b): return 0. if b < 47.5 else ((b - 47.5) / .5) ** 2.6 if b < 48 else 1 + 34 * math.exp(-(b - 48) * .4 / .055) * math.sin(6.283 * (b - 48) * .4 / .15) / PITCH
# ---- how loud it is
def shots(b): return [k for k in (37, 39, 41, 43, 45, 47) if b >= k]
def noise(b):
    if b < 0: return 0.
    if b < 12: return clamp(.02 + .98 * (b / 12) ** .8 + .012 * math.sin(b * 31))
    if b < 20: return 1.
    if b < 34: return .5 + .22 * math.exp(-(b - 20) / 2) + .1 * abs(math.sin(b * 5)) * (b < 28) - .4 * clamp((b - 28) / 2)
    if b < 36: return .1
    if b < 48: return .025 + sum(.15 * math.exp(-(b - k) / .55) * min(1, (b - k) * 6) for k in shots(b))
    if b < 54: return .02 + (.07 * math.exp(-(b - 50.5) / .3) if b >= 50.5 else 0)
    return clamp(.42 + (b - 54) * .5) if b < 55.2 else 1.
G1, G2, G3, G0 = (122, 192, 90), (255, 194, 58), (255, 74, 52), (43, 46, 53); NS = 30
@lru_cache(maxsize=140)
def meter(on, hot):
    w, h = 900, 100; im = Image.new('RGB', (w, h), (13, 13, 16)); d = ImageDraw.Draw(im); gl = Image.new('RGB', (w + 80, h + 80)); g = ImageDraw.Draw(gl)
    d.rectangle((0, 0, w - 1, 3), (74, 72, 74)); d.rectangle((0, 4, w - 1, 7), (34, 34, 38)); d.rectangle((0, h - 6, w - 1, h - 1), (6, 6, 8)); d.rectangle((0, 0, 3, h - 1), (48, 47, 50)); d.rectangle((w - 4, 0, w - 1, h - 1), (24, 24, 27))
    for x, y in ((14, 14), (w - 22, 14), (14, h - 24), (w - 22, h - 24)): d.rectangle((x, y, x + 7, y + 7), (66, 60, 56)); d.rectangle((x + 2, y + 2, x + 5, y + 5), (30, 27, 26))
    c = (255, 106, 74) if on > .68 * NS else (176, 180, 188); u = 7
    for x, y, a, b in ((0, 2, 2, 3), (2, 1, 1, 5), (3, 0, 1, 7), (5, 2, 1, 3), (7, 1, 1, 5)): d.rectangle((38 + x * u, 25 + y * u, 38 + (x + a) * u - 1, 25 + (y + b) * u - 1), c)
    for i in range(NS):
        q = i / NS; k = 12 + round(60 * i / (NS - 1) / 4) * 4; x = 122 + i * 25; c = (((255, 138, 90) if hot else G3) if q > .68 else G2 if q > .4 else G1) if i < on else G0
        d.rectangle((x, h - 18 - k, x + 18, h - 19), c)
        if i < on: d.rectangle((x, h - 18 - k, x + 18, h - 15 - k), tuple(min(255, v + 60) for v in c)); g.rectangle((x + 40, h - 18 - k + 40, x + 58, h + 21), c)
    return im, gl.resize((245, 45), Image.BOX).filter(ImageFilter.GaussianBlur(5)).resize((w + 80, h + 80), Image.BILINEAR)
def put_meter(im, b, i, dx=0, dy=0):
    v = noise(b); on = int(round(NS * v)); m, g = meter(on, v > .68 and (i // 4) % 2 == 0); x, y = 84 + dx, MY + dy; im.paste(m, (x, y)); bx = (x - 40, y - 40, x + 940, y + 140); im.paste(ImageChops.add(im.crop(bx), dim(g, .85)), bx)
# ---- eyes in the dark, sleep, noise
def eye(sz):
    r = 7 * sz; n = int(r * 2 + 14 * sz) | 1; a = np.zeros((n, n + int(5 * sz)), np.float32); c = n // 2; yy, xx = np.mgrid[0:a.shape[0], 0:a.shape[1]]
    for ex in (c, c + int(5 * sz)): a += .5 * np.exp(-((xx - ex) ** 2 + (yy - c) ** 2) / (2 * (2.6 * sz) ** 2))
    o = np.stack([a * 255, a * 92, a * 26], -1); h = max(1, int(sz)); k = max(1, int(1.1 * sz))
    for ex in (c, c + int(5 * sz)): o[c - h:c + h, ex - k:ex + k] = (255, 196, 120)
    return Image.fromarray(o.clip(0, 255).astype(np.uint8)), c
_E = {}
def put_eye(im, x, y, sz, sq=1.):
    q = (round(sz * 4), round(sq * 4))
    if q not in _E:
        e, c = eye(q[0] / 4); 
        if q[1] != 4: e2 = e.resize((e.width, max(1, e.height * q[1] // 4)), Image.BILINEAR); e = Image.new('RGB', e.size); e.paste(e2, (0, (e.height - e2.height) // 2))
        _E[q] = (e, c)
    e, c = _E[q]; X, Y = round(x - e.width / 2), round(y - c); bx = (max(0, X), max(0, Y), min(W, X + e.width), min(H, Y + e.height))
    if bx[2] > bx[0] and bx[3] > bx[1]: im.paste(ImageChops.add(im.crop(bx), e.crop((bx[0] - X, bx[1] - Y, bx[2] - X, bx[3] - Y))), bx)
ZED = ['11111', '00011', '00110', '01100', '11111']
@lru_cache(maxsize=40)
def zed(u, al):
    o = Image.new('RGBA', (7 * u, 7 * u)); d = ImageDraw.Draw(o)
    for col, ox in (((0, 0, 0, int(200 * al)), 1), ((206, 222, 255, int(255 * al)), 0)):
        for r, row in enumerate(ZED):
            for q, v in enumerate(row):
                if v == '1': d.rectangle(((1 + q) * u - ox * 3, (1 + r) * u - ox * 3, (2 + q) * u - 1 + ox * 3, (2 + r) * u - 1 + ox * 3), col)
    return o
def snore(im, x, y, s, b, ph):  # three Z on their way up, larger and larger
    for k in range(3):
        u = ((b + ph) / 3.2 + k / 3) % 1
        if x < 0 or x > W: continue
        z = zed(max(2, round((3 + 5 * u) * (.35 + .65 * s))), round(4 * min(1, u * 5) * min(1, (1 - u) * 3)) / 4); im.paste(z, (round(x + (12 * math.sin(u * 7 + ph) + 34 * u) * s - z.width / 2), round(y - 215 * u * s - z.height / 2)), z)
def rings(im, X, Y, L, s):  # L: (radius on the screen, how strong)
    if not L: return im
    q = 5; r = Image.new('L', (W // q, H // q)); d = ImageDraw.Draw(r)
    for R, a in L:
        if R > 8 and a > .02: d.ellipse(((X - R) / q, (Y - R) / q, (X + R) / q, (Y + R) / q), outline=int(255 * a), width=max(1, round(2.4 * s + R / 700)))
    r = r.resize((W, H), Image.NEAREST); k = lambda c: r.point([int(v * c / 255) for v in range(256)]); return ImageChops.add(im, Image.merge('RGB', (k(255), k(196), k(128))))
# ---- the house: storey k, a picture of it at this moment: clip, frame, half size?, light
DARK = {-1: 'u1', 1: 'u2', -2: 'u3', 2: 'u4', -3: 'u2', 3: 'u1'}
def what(k, b):
    if b >= 56: n = DARK.get(k, 'u3'); t = (b - 56) * B; f = 210 + (t % 100 if t % 100 < 50 else 100 - t % 100); return n, f, 1.9
    if k == 0:
        if b < 20: return 'w1', b * B + 30, 1
        if b < 34: return 'h1', (b - 20) * B + 30, 1 + .35 * clamp((b - 27.5) / 1)
        return 'q1', (b - 36) * B + 30, 1
    if k == 1 and b >= 46: return 'z1', min((b - 48) * B + 30, 262), .3 + .7 * clamp((b - 47.6) / .5)
    n = DARK.get(k)
    if n is None: return None
    if b < 20: return n, max(0, (b - 8) * B + 30), 1.2
    if b < 36: return n, 340, .8
    t = (b * B) % 180; return n, (t if t < 90 else 180 - t), 1.2
def top(s): return 560 + (830 - 560) * clamp(math.log(s) / math.log(.5), -.4, 1.2)
def house(i, b, s, dx, dy):
    im = Image.new('RGB', (W, H), (3, 3, 5)); c = drop(b); T = top(s); ex = []; cx = 0
    if 54 <= b < 56: u = ease((b - 54) / .35) * (1 - ease((b - 55) / .4)); cx = 175 * u; T = 560 - 420 * u
    if 36 <= b < 48: cx = clamp(9 * walked(b) * .9, 0, 1080 - 540 / s)
    if b >= 56: T = 720
    for k in range(-4, 5):
        y = T + (k - c) * PITCH * s + dy; h = SHT * s
        if y > H or y + h + SLAB * s < 0: continue
        w = what(k, b); L = 1.
        if w:
            n, f, L = w; cl = clip(n); F = cl.frame(f, (Clip0(n)[0], Clip0(n)[1])); q = F.width / (2160 if n[0] in 'wqu' else 1080); full = 2160 if n[0] in 'wqu' else 1080
            x0 = full / 2 - (540 + dx) / s + cx; x1 = x0 + W / s; a, z = max(0, x0), min(full, x1); X = round((a - x0) * s); wd = round((z - a) * s)
            p = F.resize((max(1, wd), max(1, round(h))), Image.BILINEAR, box=(a * q, 0, z * q, F.height)); d = abs(k - c)
            if n == 'z1' or k == 0: L *= 1 - .75 * clamp((d - .25) / .6)
            im.paste(p if L == 1 else p.point([int(min(255, v * L)) for v in range(256)] * 3), (X, round(y)))
            if n[0] == 'u':
                for j, (zx, zh, fc, on, op) in enumerate(cl.log[int(clamp(f, 0, cl.n - 1)) // cl.pre]['u']):
                    sx = (zx * 9 + fc * 18 - x0) * s; sy = y + (98 - zh + 3) * 9 * s
                    if on or b >= 56 and j % 9 != int(b * 2.3) % 9: ex.append((sx, sy, max(2.1, 3 * s), 1.))
                    elif j % 3 == 1 and b < 8 + op or j % 3 == 1 and 36 <= b < 47.6: ex.append((sx, y + 800 * s, -s, j * 1.7 + k))
                    if b >= 56 and (j + k) % 9 != int(b * 1.9) % 9: ex.append((((233 - zx) * 9 - x0) * s, sy + 14 * s * (j % 3 - 1), max(1.7, 2.4 * s), 1.))
        im.paste(dim(slab(k & 3), .55 if k != 0 else .9).resize((W, max(1, round(SLAB * s)))), (0, round(y - SLAB * s)))
    for x, y, z, p in ex:
        if z > 0: put_eye(im, x, y, z)
        else: snore(im, x, y, -z, b, p)
    if c > .5 and b < 54.1:  # those on the floor snore as well
        for u in (1, 34, 69, 91, 109): snore(im, 40 + u * 9, T + (1 - c) * PITCH * s + 850, 1, b, u * 1.3)
    return im, T, cx
def walked(b):
    c = clip('q1'); return c.log[int(clamp((b - 36) * B + 30, 0, c.n - 1)) // c.pre]['u'][0]
_S = {}
def Clip0(n):
    if n not in _S: m = json.load(open(f'{D}/clip/{n}.json')); _S[n] = (m['w'], m['h'])
    return _S[n]
CAPS = [('uhoh', 20.4, 23.3), ('hold', -2, 4), ('good', 4, 8), ('loud', 8, 12), ('hear', 12, 18), ('too', 18, 20), ('turned', 28.5, 34), ('again', 34.1, 36.6), ('one', 37, 40), ('zom', 41, 44), ('shh', 44.4, 48), ('step', 48.3, 53.9), ('crunch', 54, 56)]
INF = [6, 11, 17, 24, 31, 39, 47, 56, 64, 73, 81, 88, 94, 98, 99, 100]
def base(i):
    b = i / B; r = np.random.RandomState(i * 7 + 3); fire = 0 <= b < 18; q = 3 + 9 * noise(b) if fire else 0
    if 20 <= b < 28: q = 5 + 8 * math.exp(-(b - 20) / .4)
    if 54 <= b < 54.5: q = 14 * (1 - (b - 54) / .5)
    if 32.3 <= b < 33.4: q = 12 * (1 - (b - 32.3) / 1.1)
    if 57 <= b < 58: q = 20 * (1 - (b - 57))
    dx, dy = (r.rand(2) * 2 - 1) * q; s = scale(b); im, T, cx = house(i, b, s, dx, dy)
    # the noise goes through the whole house
    if fire or 18 <= b < 20: L = [((b - k) * .4 * 1500 * s ** .7, (.1 + .34 * noise(k)) * math.exp(-(b - k) * .4 / .8)) for k in range(1, min(18, int(b) + 1)) if b - k < 6]; im = rings(im, W / 2 + (P0X - 1080) * s + dx, T + 745 * s + dy, L, s)
    if 37 <= b < 48.5: L = [((b - k) * .4 * 700 * s ** .7, .3 * math.exp(-(b - k) * .4 / .16)) for k in shots(b)]; im = rings(im, W / 2 + (P0X - 1080 + 9 * walked(b) - cx) * s, T + 745 * s, L, s)
    if 54 <= b < 56: L = [((b - 54) * .4 * 1700, .5 * math.exp(-(b - 54) * .4 / .3))]; im = rings(im, W / 2 + (795 - 540 - cx) * s, T + 850 * s, L, 1)
    if 8 <= b < 47.5 or b >= 56: im = ImageChops.multiply(im, shade(.42, .7))
    else: im = ImageChops.multiply(im, shade(.5, .6))
    return im, dx, dy
P0X = 940
def vhs(im, i, k):
    r = np.random.RandomState(i); a = np.asarray(im, dtype=np.float32); g = a.mean(2, keepdims=True); a = g + (a - g) * .55; a = a * np.array([.95, 1.02, 1.12]) + 8; o = np.empty_like(a); y = 0
    while y < H:
        h = int(r.randint(20, 190)); d = int(r.normal(0, 9)); o[y:y + h] = np.roll(a[y:y + h], d, 1); y += h
    for t in range(3):
        y = int((i * 57 + t * 760) % (H + 200)) - 100; h = 74
        for q in range(max(0, y), min(H, y + h), 6): o[q:q + 6] = np.roll(o[q:q + 6], int(70 * math.sin((q - y) / h * 3.14) + r.randint(-20, 20)), 1) * .8 + (r.rand(1, W // 12 + 1, 1).repeat(12, 1)[:, :W] > .72) * 120
    o[::6] *= .72; o[1::6] *= .72; o[..., 0] = np.roll(o[..., 0], 7, 1); o[..., 2] = np.roll(o[..., 2], -7, 1)
    return Image.fromarray(o.clip(0, 255).astype(np.uint8))
def words(im, b, i, dx=0, dy=0):
    for n, a, z in CAPS:
        if a <= b < z:
            j = int(i - a * B); q = popz(j); w = 5 if j in (3, 4) else 0
            if n == 'too': q *= 1 + .05 * math.sin(b * 12); 
            if n in ('too', 'crunch') and (i // 5) % 2: w += 4
            put(im, cap(n), W / 2 + w, CY - w, q, clamp(.4 + j * .3), 1 if n != 'too' or (i // 4) % 2 else .5)
    if 23.4 <= b < 28.5: k = min(15, int((b - 23.4) / 4.6 * 15.99)); j = int((b - 23.4 - k * 4.6 / 16) * B); put(im, cap('p%d' % INF[k]), W / 2 + (3 if j == 1 else 0), CY, 1 + .07 * math.exp(-j / 2.) + .006 * k)
def draw(i):
    b = i / B
    if 34 <= b < 36:  # the tape runs back
        u = (b - 34) / 2; sb = max(0, 33.4 * (1 - u) ** 1.5) if u < .93 else 0.; j = int(sb * B); im, dx, dy = base(j); put_meter(im, sb, j); im = vhs(im, i, u); 
        if (i // 6) % 4: put(im, cap('rew'), 900, 700, 1)
        put_word(im, 'again', b, 34.1, i); return im
    if b >= 56:
        im, dx, dy = base(i); j = int(i - 57 * B); im = dim(im, 1 - .3 * clamp(j / 12))
        if j >= 0:
            fl = [1, .25, 1, .4, .2, 1][j // 3] if j < 18 else (.35 if j in (71, 72, 75) else 1.)
            put(im, cap('logo'), W / 2 + (6 if j in (3, 5) else 0), 860 + (8 if j in (4, 6) else 0), popz(j) if j < 10 else 1, 1, fl); im = flare(im, 1.6 * math.exp(-j / 3.2))
            if b >= 59: j = int(i - 59 * B); put(im, cap('free'), W / 2, 1330, popz(j))
        put_meter(im, b, i); return im
    im, dx, dy = base(i)
    for t, k in ((0, .25), (20, .9), (28, .8), (32.3, .6), (36, .9), (48, .5), (54, .8)):
        j = i - t * B
        if 0 <= j < 9: im = split_rgb(im, 14 * k * (1 - j / 9)); im = flare(im, k * (1 - j / 9) ** 2)
    if 28 <= b < 34: im = flare(im, .12)
    words(im, b, i); put_meter(im, b, i, round(dx * .4), round(dy * .4)); return im
def put_word(im, n, b, a, i):
    if b >= a: j = int(i - a * B); put(im, cap(n), W / 2, CY, popz(j), clamp(.4 + j * .3))
if __name__ == '__main__':
    if sys.argv[1] == 'sheet':
        a = sys.argv[5]; L = [float(x) for x in a.split(',')] if ':' not in a else [float(a.split(':')[0]) + q * float(a.split(':')[2]) for q in range(int((float(a.split(':')[1]) - float(a.split(':')[0])) / float(a.split(':')[2])))]
        cols, w = int(sys.argv[3]), int(sys.argv[4]); h = round(w * H / W); S = Image.new('RGB', (cols * (w + 4), (len(L) + cols - 1) // cols * (h + 4)), (60, 60, 66))
        for q, b in enumerate(L): S.paste(draw(int(b * B)).resize((w, h), Image.LANCZOS), (q % cols * (w + 4), q // cols * (h + 4)))
        S.save(sys.argv[2], quality=90); print(S.size)
    else: encode(draw, N, sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None)
