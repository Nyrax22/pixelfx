# video 3: WHICH DOOR? 66 beats at 150 a minute = 26.4 s. python3 v3.py sheet out.jpg cols width beat,beat,... | out.mp4 sound.wav
from comp import *
from PIL import ImageDraw
from v2 import ease, put_eye
B = 24; N = 66 * B
S0, R0, TB, PB, Y1 = .6, 323, 440, 420, 560  # the three doors one above the other: scale, rows left out, first top, distance. Y1: the top of a storey seen from near
lerp = lambda a, b, u: a + (b - a) * u
COL = [(255, 186, 84), (255, 120, 196), (110, 194, 255)]; IN = [14.45, 24.45, 36.45]; OUT = [22, 34, 46]; HIT = [(12, 13, 14), (22, 23, 24), (34, 35, 36)]
def go(b, a, z, p=3): u = clamp((b - a) / (z - a)); return u ** p / (u ** p + (1 - u) ** p) if 0 < u < 1 else u
def camc(b): return 0. if b < 5.6 else go(b, 5.6, 6) if b < 7.6 else 1 + go(b, 7.6, 8) if b < 10 else go(b, 21.6, 22) if b < 33.6 else 1 + go(b, 33.6, 34) if b < 54 else 0.
def near(b): return go(b, 3.55, 4) if b < 9.55 else 1 - go(b, 9.55, 10) if b < 11.55 else go(b, 11.55, 12) if b < 54 else 0.
DARK = {-1: 'u1', 3: 'u2', 4: 'u3', 5: 'u4', -2: 'u4'}
def what(k, b):  # what is to be seen on storey k: clip, frame, whether it is a room
    t = lambda a: (b - a) * B + 30
    if k < 0 or k > 2: n = DARK.get(k); return n and (n, 60 + abs((b * B * .8 + k * 40) % 200 - 100), 0)
    if b >= 54: return 'e%d' % (k + 1), t(54), 0
    if b < IN[k]: return ('s1', t(0), 0) if k == 0 else ('s%da' % (k + 1), t(0), 0) if b < 14.6 else ('s%db' % (k + 1), max(0, t(OUT[k - 1])), 0)
    if b < OUT[k]: return 'r%d' % (k + 1), t(HIT[k][2]) + (2 if k == 1 and b >= 29.99 else 0), 1
    return 'e%d' % (k + 1), 8, 0
def pulse(k, b):  # the numbers light up in turn: when they are shown, when the clock runs, at the end
    p = 0.
    for a in ((k, k + 3) if b < 4 else (4 + 2 * k, 4.5 + 2 * k) if b < 10 else [10 + (k + 3 * j) / 3 for j in range(2)] if b < 12 else HIT[k] if b < 50 else (54 + k, 57 + k * .33, 57.5 + k * .1)):
        if b >= a: p = max(p, math.exp(-(b - a) * (3 if b < 10 or b > 50 else 7)))
    return p
def lit(k, b):  # is this number on?
    if b < 12 or b >= 54: return 1. if not (k == 1 and int(b * 9) in (5, 7, 95)) else .35
    return 1. if abs(k - camc(b)) < .6 else .25
def turn(b):  # whose turn it is while the three are counted, and while the clock runs; and how far the others step back
    if 0 < b < 3: return int(b), .5 * clamp(b * 24 / 3) * (1 - clamp((b - 2.6) / .4))
    if 10 <= b < 11.6: return int((b - 10) * 3) % 3, .42 * clamp((b - 10) / .1)
    if 54 <= b < 57: return int(b - 54), .4 * (1 - clamp((b - 56.6) / .4))
    return -1, 0.
def level(k, b, c, u):
    d = abs(k - c); q, a = turn(b); return lerp((1. if k == q else 1 - a) if 0 <= k <= 2 else .42, .26 + .74 * smooth(1 - (d - .2) / .5), u)
def stack(b, c, u, dx=0, dy=0):
    im = Image.new('RGB', (W, H), (3, 3, 5)); s = S0 * (1 / S0) ** u; r0 = R0 * (1 - u); h = (SHT - r0) * s; sl = lerp(20, SLAB, u); P = h + sl; T = lerp(TB + c * PB, Y1, u); ex = []
    for k in range(-2, 6):
        y = T + (k - c) * P + dy
        if y > H + sl or y + h < 0: continue
        w = what(k, b); L = level(k, b, c, u)
        if w and y < H:
            n, f, rm = w; cl = clip(n); w0 = 2160 if n[0] == 'u' else 1080 if rm else 1800; F = cl.frame(f, (w0, SHT) if cl.pre == 1 else (w0 // 2, SHT // 2)); q = F.width / w0
            x0 = 0 - dx if rm else (1080 - (lerp(1080 * S0, 540, u) + dx) / s if n[0] != 'u' else 1080 - (540 + dx) / s); a, z = max(0, x0), min(w0, x0 + W / s)
            p = F.resize((max(1, round((z - a) * s)), max(1, round(h))), Image.BILINEAR, box=(a * q, r0 * q, z * q, F.height))
            if rm and 27.02 <= b < 29.99: L *= .2 + .8 * math.exp(-(b - 27.02) / .04)  # the candles are out
            im.paste(p if L > .995 else dim(p, L), (round((a - x0) * s), round(y)))
            if not rm and 0 <= k <= 2 and b < 58.24: e = pulse(k, b); g = lit(k, b); o = 1 - clamp((b - 57.96) / .28); put(im, cap('n%d' % (k + 1)), lerp(1080 * S0, 540, u) + dx - 261 * s, y + (520 - r0) * s, s * (1 + (.24 if near(b) < .5 else .1) * e), o, o * g * L * (.55 + .45 * e)) if g > .5 else put(im, cap('n%d' % (k + 1)), lerp(1080 * S0, 540, u) + dx - 261 * s, y + (520 - r0) * s, s, .45, 0)
            if n[0] == 'u':
                for j, (zx, zh, fc, on, op) in enumerate(cl.log[int(clamp(f, 0, cl.n - 1)) // cl.pre]['u']):
                    if (j + k + int(b * 1.7)) % 7: ex.append(((zx * 9 + fc * 18 - x0) * s, y + ((98 - zh + 3) * 9 - r0) * s, max(1.8, 3 * s)))
        im.paste(dim(slab(k & 3), clamp(max(L, level(k - 1, b, c, u)) * .9, .3)).resize((W, max(1, round(sl)))), (0, round(y - sl)))
    for x, y, z in ex: put_eye(im, x, y, z)
    return im
EYES = [(24, 24, 27.8), (-19, 23, 28.05), (48, 25, 28.3), (71, 23, 28.55), (-30, 24, 28.8), (37, 22, 29), (59, 30, 29.2), (82, 24, 29.35)]
# ---- the clock
@lru_cache(maxsize=64)
def fuse(on, hot, n=24):
    w, h = 900, 74; im = Image.new('RGB', (w, h), (13, 13, 16)); d = ImageDraw.Draw(im); gl = Image.new('RGB', (w + 80, h + 80)); g = ImageDraw.Draw(gl)
    d.rectangle((0, 0, w - 1, 3), (74, 72, 74)); d.rectangle((0, 4, w - 1, 7), (34, 34, 38)); d.rectangle((0, h - 6, w - 1, h - 1), (6, 6, 8)); d.rectangle((0, 0, 3, h - 1), (48, 47, 50)); d.rectangle((w - 4, 0, w - 1, h - 1), (24, 24, 27))
    c = (122, 192, 90) if on > .6 * n else (255, 194, 58) if on > .3 * n else (255, 138, 90) if hot else (255, 74, 52)
    for i in range(n):
        x = 24 + i * 36; q = c if i < on else (43, 46, 53); d.rectangle((x, 18, x + 27, h - 19), q)
        if i < on: d.rectangle((x, 18, x + 27, 22), tuple(min(255, v + 60) for v in c)); g.rectangle((x + 40, 58, x + 67, h + 21), c)
    return im, gl.resize((245, 38), Image.BOX).filter(ImageFilter.GaussianBlur(5)).resize((w + 80, h + 80), Image.BILINEAR)
def put_fuse(im, b, i):
    on = math.ceil(24 * clamp(1 - (b - 10) / 2)); m, g = fuse(on, (i // 3) % 2 == 0); x, y = 90, 342; im.paste(m, (x, y)); bx = (x - 40, y - 40, x + 940, y + 114); im.paste(ImageChops.add(im.crop(bx), dim(g, .85)), bx)
# ---- the cut through the house: twenty rooms
GRID = ['ducks', 'ice', 'party', 'vault', 'arcade', 'cat', 'laser', 'toilet', 'xmas', 'bunker', 'disco', 'aqua', 'dev', 'pizza', 'mirror', 'gnome', 'book', 'dinner', 'onair', 'robo']
TW, TH, GX, GY, HX, HY = 246, 226, 10, 14, 33, 440; ME = GRID.index('disco')
_o = sorted((j for j in range(20) if j != ME), key=lambda j: math.hypot(j % 4 - ME % 4, (j // 4 - ME // 4) * 1.1) + (j * 7 % 5) * .22); ON = {j: 50.3 + 1.9 * (q / 18) ** .9 for q, j in enumerate(_o)}; ON[ME] = 0
at = lambda j: (HX + j % 4 * (TW + GX), HY + j // 4 * (TH + GY))
@lru_cache(maxsize=1)
def night():  # the sky behind the house, the walls around the rooms, the ground
    y = np.clip(np.arange(H) / 760, 0, 1)[:, None]; r = np.random.RandomState(8); a = (1 - y) * np.array([9, 9, 16]) + y * np.array([74, 32, 22]); a = np.repeat(a[:, None], W, 1); im = Image.fromarray(a.clip(0, 255).astype(np.uint8)); d = ImageDraw.Draw(im); x = 0
    for col, h0, h1, wd in (((40, 20, 18), 120, 330, 90), ((22, 13, 14), 60, 230, 120)):  # the town
        x = -20
        while x < W: w = int(r.randint(wd // 2, wd)); t = HY + 40 - int(r.randint(h0, h1)); d.rectangle((x, t, x + w, HY + 60), col); [d.rectangle((x + 8 + 16 * p, t + 14 + 22 * q, x + 13 + 16 * p, t + 22 + 22 * q), (198, 104, 44)) for p in range(max(0, (w - 12) // 16)) for q in range(6) if r.rand() < .1]; x += w + int(r.randint(0, 16))
    bot = HY + 5 * (TH + GY); wl = np.asarray(slab(2), dtype=np.float32); tex = np.tile(wl[12:52, :], (40, 1, 1))[:bot - HY + 40, :]; im.paste(Image.fromarray((tex * .8).clip(0, 255).astype(np.uint8)), (0, HY - 26)); d.rectangle((0, HY - 34, W, HY - 26), (92, 84, 84)); d.rectangle((0, HY - 26, W, HY - 20), (20, 18, 20))
    for x in (90, 560, 860): d.rectangle((x, HY - 74, x + 60, HY - 35), (44, 38, 40)); d.rectangle((x, HY - 74, x + 60, HY - 70), (84, 76, 76))
    im.paste(dim(ground().crop((0, 0, W, H - bot - 6)), .5), (0, bot + 6)); return im
def tile(j, b, w=TW, h=TH): return clip('g').frame(j * 100 + clamp((b - 50) * B, 0, 99), (w, h))
def wall(b, i):
    Z = math.exp(math.log(W / TW) * (1 - ease(clamp((b - 50) / 1.15)) ** .8)); u = math.log(Z) / math.log(W / TW); im = night().copy(); mx, my = at(ME)
    for j in range(20):
        x, y = at(j); t = b - ON[j]
        if t < 0: p = dim(tile(j, 50.2), .1)
        else:
            k = math.exp(-t / .16); p = flare(tile(j, b), .27 + .7 * k)
            if k > .08: g = round(16 * k); p = p.resize((TW + g, TH + g), Image.BILINEAR); x -= g // 2; y -= g // 2
        im.paste(p, (x, y))
    if u < .002: return im
    # the camera draws back from the dance floor
    vx, vy = lerp(0, mx, u), lerp(0, my - Y1 / Z, u); vw, vh = W / Z, H / Z; vx = lerp((W - vw) / 2, mx, u) if u < 1 else mx; vy = lerp(0, my - Y1 / Z, min(1, u * 1.15)); im = im.transform((W, H), Image.EXTENT, (vx, vy, vx + vw, vy + vh), Image.BILINEAR)
    w, h = round(TW * Z), round(TH * Z); im.paste(clip('m').frame(108 + (b - 49) * B + 4, (w, h)), (round((mx - vx) * Z), round((my - vy) * Z))); return im
REEL = [('toilet', 0, 46), ('xmas', 36, 47), ('gnome', 72, 48), ('disco', 108, 49)]
CAPS = [('doors', -2, 3.9), ('meow', 4.05, 5.75), ('whisp', 6.05, 7.75), ('bubb', 8.05, 9.7), ('pick', 10, 12), ('p1', 12, 14.4), ('good', 15, 18), ('bad', 18.1, 21.7), ('p2', 21.95, 24.4), ('cake', 25, 27), ('wish', 27.4, 30), ('surp', 30, 33.7), ('p3', 33.95, 36.4), ('fish', 37, 39), ('dont', 39.1, 42), ('oops', 42.4, 46), ('more', 46, 50), ('rooms', 50.7, 54), ('which', 54, 58)]
CY = {'doors': 288, 'pick': 236, 'which': 292, 'rooms': 262}
def draw(i):
    b = i / B; r = np.random.RandomState(i * 7 + 3); q = 0.; z = 1.; cx, cy = .5, (Y1 + 666) / H; fl = 0.; sp = 0.; col = None; ck = 0.
    for k, L in enumerate(HIT):
        for j, a in enumerate(L):
            t = b - a
            if 0 <= t < .9: e = math.exp(-t / .16); q += (9, 12, 26)[j] * e; fl += (.18, .22, .38)[j] * math.exp(-t / .09); z *= 1 + (.05, .07, .1)[j] * math.exp(-t / .2); sp += (0, 6, 16)[j] * math.exp(-t / .12)
        t = b - L[2]
        if 0 <= t < .45: z *= math.exp(math.log(8.5) * (t / .45) ** 2.4); col = COL[k]; ck = clamp((t - .2) / .25) ** 1.5 * .9; q *= 1 - t
        if .45 <= t < 1.3: v = (t - .45); z = 1 + .3 * (1 - ease(v / .6)); col = COL[k]; ck = .9 * math.exp(-v / .1); q = 0
    for a, m, f, s in ((0, 10, .3, 0), (1, 7, .15, 0), (2, 7, .15, 0), (18, 16, .45, 10), (27.02, 0, 0, 0), (30.08, 22, .5, 14), (32, 12, .3, 0), (33, 12, .3, 0), (39, 8, .2, 0), (40, 10, .2, 0), (41, 12, .25, 4), (42, 34, .4, 20), (46, 14, .4, 10), (47, 9, .4, 6), (48, 9, .4, 6), (49, 9, .4, 6), (54, 24, .5, 14), (55, 8, .15, 0), (56, 8, .15, 0), (57, 5, 0, 0)):
        t = b - a
        if 0 <= t < 1.2: q += m * math.exp(-t / .16); fl += f * math.exp(-t / .1); sp += s * math.exp(-t / .12)
    if b < 1.2 and i == 0: q = fl = 0
    # close to the cat, the cake, the fish; and back in one jump when it turns out that nobody is alone
    if 14.45 <= b < 22: cx, cy = .37, 1190 / H; z *= 1 + (.34 * ease((b - 14.8) / 1.5) * (1 - ease((b - 17.98) / .2)) if b < 18.3 else .06 * ease((b - 18.3) / 3))
    if 24.45 <= b < 34: cx, cy = .47, 1235 / H; z *= 1 + (.3 * ease((b - 24.8) / 2) * (1 - ease((b - 29.99) / .2)) if b < 30.3 else .06 * ease((b - 30.3) / 3))
    if 36.45 <= b < 46: cx, cy = (.5, 1090 / H) if b < 43 else (.36, 1330 / H); z *= 1 + (.13 * ease((b - 36.8) / 5) * (1 - ease((b - 42) / .25)) if b < 43 else .2 * ease((b - 43.6) / 1.6))
    dx, dy = (r.rand(2) * 2 - 1) * q
    if 46 <= b < 50: n, f, a = REEL[int(b - 46)]; im = Image.new('RGB', (W, H), (3, 3, 5)); im.paste(dim(what_pic(b, -1), .2), (0, Y1 - PITCH)); im.paste(clip('m').frame(f + (b - a) * B + 4), (round(dx), round(Y1 + dy))); im.paste(dim(what_pic(b, 1), .2), (0, Y1 + PITCH)); [im.paste(dim(slab(m), .8), (0, y - SLAB)) for m, y in ((1, Y1), (2, Y1 + PITCH))]; z *= 1 + .08 * math.exp(-(b % 1) / .2)
    elif 50 <= b < 54: im = wall(b, i)
    else: im = stack(b, camc(b), near(b), dx, dy)
    if 27.6 <= b < 29.99:
        for o, h, a in EYES:
            if b >= a: t = b - a; put_eye(im, (37 + o) * 9, Y1 + (98 - h) * 9, 5, clamp(t / .12) * (.12 if (b * 1.3 + o * .37) % 1 < .09 else 1))
    v = abs(camc(b + .5 / B) - camc(b - .5 / B)) * PITCH
    if v > 8 and b < 46: im = blur1(im, min(260, v * .8), 0)
    if z != 1: im = zoomed(im, z, cx, cy)
    n3 = near(b); im = ImageChops.multiply(im, shade(.34, .8) if n3 < .5 or b >= 54 else shade(.5, .6)) if not 50 <= b < 54 else ImageChops.multiply(im, shade(.8, .8))
    if sp >= 1: im = split_rgb(im, sp)
    if fl > .01: im = flare(im, min(1, fl))
    if ck > .01: im = Image.blend(im, Image.new('RGB', im.size, col), clamp(ck))
    if b >= 58:
        j = int(i - 58 * B); im = dim(im, 1 - .62 * clamp(j / 10)); f = [1, .25, 1, .4, .2, 1][j // 3] if j < 18 else (.35 if j in (71, 72, 75) else 1.)
        put(im, cap('logo'), W / 2 + (6 if j in (3, 5) else 0), 860 + (8 if j in (4, 6) else 0), popz(j) if j < 10 else 1, 1, f); im = flare(im, 1.6 * math.exp(-j / 3.2))
        if b >= 60: j = int(i - 60 * B); put(im, cap('free'), W / 2, 1330, popz(j))
        return im
    for n, a, e in CAPS:
        if a <= b < e:
            j = int(round(i - a * B)); k = popz(j); w = 5 if j in (3, 4) else 0
            if n in ('bad', 'surp') and (i // 5) % 2: w += 4
            put(im, cap(n), W / 2 + w, CY.get(n, 305) - w, k, clamp(.4 + j * .3), 1 if n not in ('bad', 'surp', 'meow', 'whisp', 'bubb') or (i // 4) % 3 else .6)
    if 10 <= b < 12: put_fuse(im, b, i)
    return im
def what_pic(b, k): return clip('u%d' % (1 + (int(b) + k) % 4)).frame(120, (2160, SHT)).crop((540, 0, 1620, SHT))
if __name__ == '__main__':
    if sys.argv[1] == 'sheet':
        a = sys.argv[5]; L = [float(x) for x in a.split(',')] if ':' not in a else [float(a.split(':')[0]) + q * float(a.split(':')[2]) for q in range(int((float(a.split(':')[1]) - float(a.split(':')[0])) / float(a.split(':')[2])))]
        cols, w = int(sys.argv[3]), int(sys.argv[4]); h = round(w * H / W); S = Image.new('RGB', (cols * (w + 4), (len(L) + cols - 1) // cols * (h + 4)), (60, 60, 66))
        for q, b in enumerate(L): S.paste(draw(int(round(b * B))).resize((w, h), Image.LANCZOS), (q % cols * (w + 4), q // cols * (h + 4)))
        S.save(sys.argv[2], quality=90); print(S.size)
    else: encode(draw, N, sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None)
