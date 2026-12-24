# video 1: HOW TO GET OUT. 72 beats at 150 a minute = 28.8 s. python3 v1.py [sheet | out.mp4 sound.wav]
from comp import *
B, Y0, CY = 24, 540, 322
DROPS = [(16, 1), (28, 2), (32, 3), (36, 4), (42, 5), (48, 6), (52, 7)]
SHOT = {2: ('a5', 28), 3: ('a4', 32), 4: ('a3', 36), 5: ('a9', 42), 6: ('a2', 48)}
PAN = [('b0', 52), ('b1', 54), ('b2', 55), ('b3', 56), ('b4', 57), ('x1', 60)]
N = 72 * B
def land(db):  # the storey hits the ground and springs back
    t = db * B / FPS; return 34 * math.exp(-t / .055) * math.sin(6.283 * t / .15) / PITCH if 0 <= t < .5 else 0.
def cam(i):
    b = i / B
    if b < 4: return 0.
    if b < 5.5: return 7 * ((b - 4) / 1.5) ** 2.3
    if b < 8.5: return 7 + 2.2 * land(b - 5.5)
    if b < 10: u = (b - 8.5) / 1.5; return 7 * (1 - u * u * u * (u * (6 * u - 15) + 10))
    c = 0.
    for t, k in DROPS:
        if b >= t: c = k + land(b - t)
        elif b >= t - .5: return k - 1 + ((b - t + .5) / .5) ** 2.7
    return c
def pan(i):  # along the ground floor, from building to building
    b = i / B; return sum(smooth((b - t + .22) / .36) for _, t in PAN[1:])
def shot(n, t, i, lv): return pic(n, int(clamp(i - t * B + 30, 0, clip(n).n - 1)), lv)
def storey(i):
    b = i / B
    def f(k, L):
        if k == 8: return False if L is None else dim(ground(), .75 * L + .25)
        if k < -1 or k > 7: return False if L is None else None
        if L is None: return True
        lv = int(L * 32 + .5)
        if k == -1:
            im = Image.new('RGB', (SW, SHT), (3, 3, 5)); im.paste(dim(clip('roof').frame(i, (1080, 480)), .3 + .5 * L), (0, SHT - 480)); return im
        if k == 0:
            im = pic('a8', min(i, clip('a8').n - 1), lv)
            if 12 <= b < 16: im = zoomed(im, 1 + .035 * math.exp(-(b % 1) / .22), .3, .8)
            return im
        if k == 1:
            if b < 20:
                im = shot('a7', 16, i, lv)
                if b > 19.25: u = (b - 19.25) / .75; im = flash(zoomed(im, 1 + 7 * u ** 3, .5, .69), (255, 120, 230), u ** 4 * .8)
                return im
            u = (b - 20) * B / 10; im = shot('a6', 20, i, lv); return flash(zoomed(im, 1 + .5 * (1 - u) ** 3, .5, .7), (255, 150, 240), .8 * (1 - u) ** 2) if u < 1 else im
        if k in SHOT: return shot(*SHOT[k], i, lv)
        if b < 24: return shot('a1', 5.5, i, lv)
        p = pan(i); j = int(min(p, len(PAN) - 1)); q = p - j
        if q < .002 or j == len(PAN) - 1: return shot(*PAN[j], i, min(44, int(lv * 1.35)) if j == 1 else lv)
        im = Image.new('RGB', (SW, SHT), (3, 3, 5)); x = round(q * (SW + 60)); im.paste(shot(*PAN[j], i, lv), (-x, 0)); im.paste(shot(*PAN[j + 1], i, lv), (SW + 60 - x, 0)); return blur1(im, (pan(i + .5) - pan(i - .5)) * SW * .8, 1)
    return f
# words, from beat, to beat, which storey they belong to (None: they stay on the screen)
CAPS = [('here', -2, 5, 0), ('exit', 5.62, 9.5, 7), ('how', 9.1, 12, None), ('shoot', 12, 17, 0), ('breakin', 16.2, 20, 1), ('wrong', 24.3, 29, 1), ('run', 28.1, 33, 2), ('dog', 32.15, 37, 3), ('toys', 36.15, 43, 4), ('light', 42.15, 45, 5), ('off', 45.4, 49, 5), ('gun', 48.15, 53, 6),
        ('boss', 52.15, 55, (7, 0)), ('and1', 54.02, 56, (7, 1)), ('and2', 55.02, 57, (7, 2)), ('and3', 56.02, 58, (7, 3)), ('and4', 57.1, 61, (7, 4)), ('easy', 60.4, 64.3, (7, 5))]
SIGN = lambda k: 'f%d' % (8 - k) if 0 <= k <= 7 else None
def words(im, i, c, p):
    b = i / B
    for n, a, z, k in CAPS:
        if not a <= b < z: continue
        x, y = W / 2, CY
        if isinstance(k, tuple): x -= (p - k[1]) * (SW + 60); y -= (c - k[0]) * PITCH
        elif k is not None: y -= (c - k) * PITCH
        j = int(i - a * B); q = popz(j); s = 5 if j in (3, 4) else 0
        put(im, cap(n), x + s, y - s, q, clamp(.4 + j * .3))
    if b < 5: y = 1050 + 13 * math.sin(i / B * 6.283) - c * PITCH; put(im, cap('arrow'), 262, y, 1)
    if 6.1 <= b < 9.5: j = int(i - 6.1 * B); put(im, cap('arrow'), 690 + 13 * math.sin(i / B * 6.283), 990 - (c - 7) * PITCH, popz(j), rot=-90)
# the end: the camera draws back until the whole house is there, everything alive
CELL = [['a4', 'b2', 'a9'], ['a7', 'a8', 'b4'], ['a5', 'x1', 'a6'], ['b3', 'a2', 'a1'], ['b0', 'a3', 'b1']]
OFF = {'a8': 215, 'a6': 40, 'a5': 10, 'a4': 10, 'a3': 60, 'a2': 20, 'a9': 60, 'a7': 20}
def house(i):
    b = i / B - 64; u = clamp(b / 1.35); e = u * u * u * (u * (6 * u - 15) + 10); z = math.exp(math.log(1 / 2.86) * e) * (1 - .012 * max(0, b - 1.35)); im = Image.new('RGB', (W, H), (12, 11, 13)); g = 60 * z
    cy = (Y0 + SHT / 2) * (1 - e) + (H / 2) * e; w, h = round(SW * z), round(SHT * z); dk = 1 - .46 * smooth((b - 1.2) / .5)
    for r, row in enumerate(CELL):
        for q, n in enumerate(row):
            x, y = W / 2 + (q - 1) * (SW * z + g) - w / 2, cy + (r - 2) * (SHT * z + g) - h / 2
            if x > W or y > H or x + w < 0 or y + h < 0: continue
            t = i - 60 * B + 30 if n == 'x1' else i - 64 * B + OFF.get(n, 0); L = 1. if n == 'x1' else .25 + .75 * smooth(b / .8)
            im.paste(dim(clip(n).frame(clamp(t, 0, clip(n).n - 1), (w + 1, h + 1)), L * dk), (round(x), round(y)))
    return im
def draw(i):
    b = i / B
    if b >= 64:
        im = house(i); im = ImageChops.multiply(im, shade(.5, .5)); c, p = 7., 5.
        if b < 64.3: words(im, i, c, p)
        if b >= 65.5:
            j = int(i - 65.5 * B); fl = [1, .25, 1, .4, .2, 1][j // 3] if j < 18 else (.35 if j in (71, 72, 75) else 1.)
            put(im, cap('logo'), W / 2 + (6 if j in (3, 5) else 0), 800 + (8 if j in (4, 6) else 0), popz(j) if j < 10 else 1, 1, fl); im = flare(im, 1.6 * math.exp(-j / 3.2))
            if b >= 67: j = int(i - 67 * B); put(im, cap('free'), W / 2, 1290, popz(j))
        return im
    c, p = cam(i), pan(i); v = abs(cam(i + .5) - cam(i - .5)) * PITCH
    im = tower(c, storey(i), Y0, signs=SIGN, back=.24 + .5 * clamp(v / 260)); im = blur1(im, v * .85) if v > 9 else im; im = ImageChops.multiply(im, shade())
    for t in [5.5] + [t for t, _ in DROPS] + [24]:
        j = i - t * B
        if 0 <= j < 9: im = split_rgb(im, (16 if t in (5.5, 24) else 9) * (1 - j / 9)); im = flare(im, (.9 if t in (5.5, 24) else .4) * (1 - j / 9) ** 2)
    words(im, i, c, p); return im
if __name__ == '__main__':
    if sys.argv[1] == 'sheet':  # python3 v1.py sheet out.jpg cols width beat,beat,...
        L = [float(x) for x in sys.argv[5].split(',')] if ',' in sys.argv[5] else [float(sys.argv[5].split(':')[0]) + q * float(sys.argv[5].split(':')[2]) for q in range(int((float(sys.argv[5].split(':')[1]) - float(sys.argv[5].split(':')[0])) / float(sys.argv[5].split(':')[2])))]
        cols, w = int(sys.argv[3]), int(sys.argv[4]); h = round(w * H / W); S = Image.new('RGB', (cols * (w + 4), (len(L) + cols - 1) // cols * (h + 4)), (60, 60, 66))
        for q, b in enumerate(L): S.paste(draw(int(b * B)).resize((w, h), Image.LANCZOS), (q % cols * (w + 4), q // cols * (h + 4)))
        S.save(sys.argv[2], quality=90); print(S.size)
    else: encode(draw, N, sys.argv[1], sys.argv[2] if len(sys.argv) > 2 else None)
