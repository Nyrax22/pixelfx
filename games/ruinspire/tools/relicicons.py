"""Icons for the newer relics, 16x16 pixel art drawn from shapes (the older ones are baked from the pickup effects).

Uses the shading and outline machinery of soulicons.py at a smaller size.
Run: python tools/relicicons.py            prints the RELIC_PAL palette and RELIC_ART grids for uiart.js
     python tools/relicicons.py sheet.png  also saves a preview sheet at 8x
"""
import sys, os, math
import numpy as np
from PIL import Image
sys.path.insert(0, os.path.dirname(__file__))
import soulicons as S

S.N = N = 16
hexc, mask, shade, lin, Canvas = S.hexc, S.mask, S.shade, S.lin, S.Canvas
GOLD, WOOD = S.GOLD, S.WOOD
STEEL = ['#2a2c40', '#4e5470', '#8088a8', '#b8c0d8', '#f0f4ff']
BONE = ['#4a3e34', '#8a7a64', '#c8b898', '#ece0c4', '#fffaf0']
RED = ['#4a0818', '#9a1430', '#d82a46', '#ff5a6e', '#ffa4b0']
BLUE = ['#141a4a', '#2a3a9a', '#4a6ae0', '#8aa8ff', '#dce6ff']
VIOLET = ['#2a0e4a', '#5a1e9a', '#8a3ae0', '#b47aff', '#ecd8ff']
TEAL = ['#0c2e3a', '#1a5a6a', '#3a9aa8', '#7ad8dc', '#dafcff']
IVORY = ['#4a3a24', '#8a7048', '#c8aa78', '#ecd8a8', '#fff8e4']

def ell(cx, cy, rx, ry): return lambda x, y: ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 < 1
def rect(x0, y0, x1, y1): return lambda x, y: x0 < x < x1 and y0 < y < y1
def cap(x0, y0, x1, y1, r):
    def f(x, y):
        vx, vy = x1 - x0, y1 - y0; L2 = vx * vx + vy * vy
        t = max(0, min(1, ((x - x0) * vx + (y - y0) * vy) / L2))
        return (x - x0 - vx * t) ** 2 + (y - y0 - vy * t) ** 2 < r * r
    return f
def poly(*pts):
    def f(x, y):
        inside = False
        n = len(pts)
        for k in range(n):
            (x0, y0), (x1, y1) = pts[k], pts[(k + 1) % n]
            if (y0 > y) != (y1 > y) and x < x0 + (y - y0) * (x1 - x0) / (y1 - y0): inside = not inside
        return inside
    return f
def U(*fs): return lambda x, y: any(f(x, y) for f in fs)
def D(a, b): return lambda x, y: a(x, y) and not b(x, y)
def spark(c, i, j, col='#fff6c0', arm='#ffd24a'):
    c.put(i, j, hexc(col))
    for di, dj in ((1, 0), (-1, 0), (0, 1), (0, -1)): c.put(i + di, j + dj, hexc(arm))
L = (-0.6, -0.75, 0.9)
ICONS = {}

def giant():
    c = Canvas()
    m = mask(U(ell(5.2, 5.8, 3.9, 3.7), ell(10.8, 5.8, 3.9, 3.7), poly((1.4, 6.6), (14.6, 6.6), (8, 14.8))))
    c.layer(m, RED, shade(m, R=3.2, L=L), cuts=(0.18, 0.4, 0.68, 0.9))
    band = m & mask(rect(0, 7.2, 16, 9.6))
    c.layer(band, STEEL, lin(band, 0.8, 0.2), cuts=(0.2, 0.42, 0.66, 0.88))
    for i in (4, 8, 12):
        if band[8, i]: c.put(i, 8, hexc('#fff6c0'))
    c.put(4, 4, hexc('#ffe4e8')); c.put(5, 4, hexc('#ffffff'))
    c.outline(); return c
ICONS['giant'] = giant

def prism():
    c = Canvas()
    m = mask(poly((8, 0.6), (12.6, 4.4), (12.6, 11.4), (8, 15.4), (3.4, 11.4), (3.4, 4.4)))
    left = m & mask(lambda x, y: x < 8)
    c.layer(m, VIOLET, lin(m, 0.9, 0.3), cuts=(0.22, 0.44, 0.66, 0.86))
    c.layer(left, BLUE, lin(left, 0.4, 0.6) * 0.6 + 0.4, cuts=(0.2, 0.45, 0.7, 0.9))
    for j in range(2, 14): c.put(8, j, hexc('#ecd8ff') if j < 8 else hexc('#b47aff'))
    for (i, j) in ((5, 5), (5, 6), (6, 4)): c.put(i, j, hexc('#ffffff'))
    c.outline(); spark(c, 13, 1, '#ffffff', '#b47aff'); return c
ICONS['prism'] = prism

def feather():
    c = Canvas()
    def uv(x, y): return (x - 2.5) * 0.707 + (y - 13.5) * -0.707, (x - 2.5) * 0.707 + (y - 13.5) * 0.707
    def f(x, y):
        u, v = uv(x, y)
        if not (1.2 < u < 13.4): return False
        half = 3.7 * math.sin(math.pi * min(1, u / 13.4)) ** 0.75
        # notches cut into the vane
        if v > 0 and 5.2 < u < 6.4 and v > half * 0.45: return False
        if v < 0 and 8.0 < u < 9.0 and -v > half * 0.5: return False
        return abs(v) < half
    vane = mask(f)
    b = np.zeros((N, N))
    for j, i in np.argwhere(vane):
        u, v = uv(i + .5, j + .5)
        b[j, i] = 0.75 - v * 0.12
    c.layer(vane, TEAL, b, cuts=(0.35, 0.55, 0.75, 0.95))
    for k in range(0, 14):
        i, j = 1.6 + k * 0.74, 14.4 - k * 0.74
        c.put(int(i + .5), int(j + .5), hexc('#f2fcff') if k > 2 else hexc('#c8aa78'))
    c.outline(); return c
ICONS['feather'] = feather

def ring():
    c = Canvas()
    band = mask(D(ell(8, 9.6, 6.2, 5.0), ell(8, 9.9, 3.8, 2.8)))
    c.layer(band, GOLD, shade(band, R=1.6, L=L), cuts=(0.2, 0.42, 0.68, 0.9))
    gem = mask(poly((8, 0.8), (11.4, 3.6), (8, 6.8), (4.6, 3.6)))
    c.layer(gem, BLUE, lin(gem, 0.6, 0.5), cuts=(0.2, 0.42, 0.66, 0.88), line='#0d0a14')
    c.put(7, 2, hexc('#ffffff'))
    c.outline(); return c
ICONS['ring'] = ring

def drum():
    c = Canvas()
    body = mask(U(rect(2.2, 6.2, 13.8, 13.2), ell(8, 13.2, 5.8, 2.0)))
    top = mask(ell(8, 6.2, 5.8, 2.2))
    c.layer(body, RED, lin(body, 0.9, 0.1), cuts=(0.2, 0.4, 0.62, 0.84))
    for k in range(3, 14, 3):
        for j in range(8, 14):
            if body[j, k]: c.put(k, j, hexc('#ffd860') if (j + k) % 2 else hexc('#b8741c'))
    c.layer(top, IVORY, lin(top, 0.6, 0.4), cuts=(0.2, 0.4, 0.62, 0.84), line='#4a3a24')
    for i in range(3, 14):
        if body[8, i]: c.put(i, 8, hexc(GOLD[2]))
    st1 = mask(cap(1.4, 0.8, 7.4, 5.6, 0.75)); st2 = mask(cap(14.6, 0.8, 9.0, 5.4, 0.75))
    c.layer(st1 | st2, WOOD, lin(st1 | st2, 0.5, 0.5), cuts=(0.2, 0.4, 0.62, 0.84))
    c.outline(); return c
ICONS['drum'] = drum

def crown():
    c = Canvas()
    m = mask(poly((1.2, 13.6), (1.2, 4.2), (4.6, 8.0), (8, 2.0), (11.4, 8.0), (14.8, 4.2), (14.8, 13.6)))
    c.layer(m, GOLD, lin(m, 0.6, 0.4), cuts=(0.18, 0.38, 0.62, 0.86))
    for i in range(2, 15): c.put(i, 11, hexc(GOLD[1]))
    for i in range(2, 15): c.put(i, 12, hexc(GOLD[3]))
    c.put(8, 8, hexc('#ff5a6e')); c.put(8, 9, hexc('#9a1430')); c.put(4, 10, hexc('#4a6ae0')); c.put(12, 10, hexc('#4a6ae0'))
    c.put(8, 4, hexc('#fff6c0'))
    c.outline()
    for (i, j) in ((1, 2), (8, 0), (15, 2)): c.put(i, j, hexc('#fff6c0'))
    return c
ICONS['crown'] = crown

def horn():
    c = Canvas()
    cx, cy, R0 = 8.0, 2.6, 7.4
    def at(x, y):
        th = math.atan2(y - cy, x - cx)
        if th < 0: th += 2 * math.pi
        return th, math.hypot(x - cx, y - cy)
    def f(x, y):
        # a hunting horn on a U-shaped curve: a thin mouthpiece at the left, a wide bell up at the right
        th, r = at(x, y)
        a0, a1 = math.radians(165), math.radians(18)
        if not (a1 <= th <= a0): return False
        t = (a0 - th) / (a0 - a1)
        w = 0.55 + 2.7 * t ** 1.8
        return abs(r - R0) < w
    m = mask(f)
    c.layer(m, IVORY, shade(m, R=1.8, L=L), cuts=(0.2, 0.42, 0.68, 0.9))
    for j, i in np.argwhere(m):
        th, r = at(i + .5, j + .5)
        d = math.degrees(th)
        if 98 < d < 108 or 52 < d < 60: c.put(i, j, hexc(GOLD[2] if r < R0 else GOLD[1]))
        if d < 26: c.put(i, j, hexc(GOLD[3] if r < R0 else GOLD[2]))
    c.outline()
    c.put(15, 1, hexc('#fff6c0'))
    return c
ICONS['horn'] = horn

def dagger():
    c = Canvas()
    blade = mask(poly((14.6, 1.4), (12.6, 1.8), (5.6, 8.8), (7.2, 10.4), (14.2, 3.4)))
    guard = mask(cap(3.4, 8.0, 8.0, 12.6, 0.95))
    grip = mask(cap(1.6, 14.4, 5.0, 11.0, 1.0))
    glow = mask(D(U(cap(14.6, 1.4, 6.4, 9.6, 2.6)), U(cap(14.6, 1.4, 6.4, 9.6, 1.4))))
    c.layer(glow & ~blade, ['#2a0e4a', '#5a1e9a', '#8a3ae0', '#8a3ae0', '#8a3ae0'], np.full((N, N), 0.3), cuts=(0.2, 0.5, 0.8, 0.9))
    c.layer(blade, STEEL, lin(blade, 0.3, 0.7), cuts=(0.2, 0.4, 0.62, 0.86))
    for k in range(7, 14): c.put(k, 15 - k - 0 if False else 16 - k - 1, hexc('#f0f4ff')) if blade[16 - k - 1, k] else None
    c.layer(guard, GOLD, lin(guard, 0.5, 0.5), cuts=(0.2, 0.4, 0.62, 0.86))
    c.layer(grip, ['#1a0e24', '#2e1a40', '#4a2a64', '#6a4088', '#8a5aa8'], lin(grip, 0.5, 0.5), cuts=(0.2, 0.4, 0.62, 0.86))
    c.put(1, 14, hexc('#b47aff'))
    c.outline(); return c
ICONS['dagger'] = dagger

def chalice():
    c = Canvas()
    cup = mask(U(lambda x, y: 1.0 < y < 7.6 and abs(x - 8) < 6.4 - max(0, y - 3.0) * 0.55, ell(8, 7.2, 3.9, 2.4)))
    stem = mask(rect(6.8, 8.4, 9.2, 12.6))
    base = mask(ell(8, 13.6, 4.9, 1.7))
    c.layer(U and (cup), GOLD, lin(cup, 0.7, 0.3), cuts=(0.2, 0.4, 0.62, 0.86))
    c.layer(stem | base, GOLD, lin(stem | base, 0.7, 0.3), cuts=(0.2, 0.4, 0.62, 0.86), line='#3a1e08')
    wine = mask(ell(8, 2.4, 5.2, 1.25))
    c.layer(wine & cup, ['#3a0410', '#6a0c1e', '#a8182e', '#d82a46', '#ff5a6e'], lin(wine, 0.7, 0.3), cuts=(0.2, 0.4, 0.62, 0.86))
    c.put(9, 10, hexc('#ff5a6e')); c.put(4, 4, hexc('#fff6c0')); c.put(4, 5, hexc('#ffd860'))
    c.outline(); return c
ICONS['chalice'] = chalice

def helm():
    c = Canvas()
    m = mask(U(lambda x, y: ((x - 8) / 6.2) ** 2 + ((y - 8.6) / 6.6) ** 2 < 1 and y < 14.6, rect(1.8, 8.6, 14.2, 14.6)))
    c.layer(m, STEEL, shade(m, R=3, L=L), cuts=(0.18, 0.4, 0.66, 0.88))
    for i in range(3, 14): c.put(i, 9, hexc('#0d0a14'))
    for i in range(4, 13, 2): c.put(i, 10, hexc('#2a2c40'))
    for j in range(3, 9): c.put(8, j, hexc('#f0f4ff') if j < 6 else hexc('#b8c0d8'))
    plume = mask(U(ell(11.6, 2.2, 3.4, 1.6), ell(13.6, 3.6, 1.6, 2.2)))
    c.layer(plume & ~m, RED, lin(plume, 0.5, 0.5), cuts=(0.2, 0.4, 0.62, 0.86))
    c.outline(); return c
ICONS['helm'] = helm

def mirror():
    c = Canvas()
    frame = mask(ell(8, 7, 6.6, 6.6))
    glass = mask(ell(8, 7, 4.6, 4.6))
    handle = mask(cap(8, 13.2, 8, 15.2, 1.1))
    c.layer(frame | handle, STEEL, shade(frame | handle, R=2, L=L), cuts=(0.2, 0.42, 0.66, 0.88))
    c.layer(glass, TEAL, lin(glass, 0.55, 0.45), cuts=(0.25, 0.45, 0.66, 0.86), line='#1a2a40')
    for (i, j) in ((5, 5), (6, 4), (5, 6), (7, 4), (10, 9)): c.put(i, j, hexc('#ffffff'))
    for (i, j) in ((8, 0), (14, 6), (1, 6)): c.put(i, j, hexc('#fff6c0'))
    c.outline(); return c
ICONS['mirror'] = mirror

def hand():
    c = Canvas()
    palm = mask(U(ell(7.6, 11.2, 4.0, 3.2), rect(4.0, 9.0, 11.4, 13.0)))
    fingers = mask(U(cap(4.6, 9.4, 3.6, 3.4, 0.85), cap(6.8, 8.8, 6.6, 1.6, 0.85), cap(9.0, 8.8, 9.4, 1.8, 0.85), cap(11.0, 9.6, 12.2, 4.2, 0.85), cap(11.4, 11.6, 14.4, 9.2, 0.9)))
    aura = mask(D(U(ell(8, 8, 7.8, 7.8)), U(ell(8, 8, 6.4, 6.4))))
    c.layer(aura & ~(palm | fingers), ['#2a0e4a', '#5a1e9a', '#5a1e9a', '#8a3ae0', '#8a3ae0'], lin(aura, 0.5, 0.5), cuts=(0.3, 0.5, 0.7, 0.9))
    c.layer(palm | fingers, BONE, shade(palm | fingers, R=1.6, L=L), cuts=(0.2, 0.42, 0.68, 0.9))
    for (i, j) in ((4, 6), (7, 5), (9, 5), (12, 7), (13, 10)): c.put(i, j, hexc('#8a7a64'))
    for i in range(5, 11): c.put(i, 11, hexc('#8a7a64') if i % 2 else hexc('#c8b898'))
    c.outline(); return c
ICONS['hand'] = hand

def export_js():
    cols, grids = {}, {}
    letters = 'abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!$%&*+-/:;<=>?@^_~|#()[]{},'
    for k, f in ICONS.items():
        cv = f(); rows = []
        for j in range(N):
            r = ''
            for i in range(N):
                p = cv.px[j][i]
                if p is None: r += '.'; continue
                h = '#%02x%02x%02x' % p
                if h not in cols: cols[h] = letters[len(cols)]
                r += cols[h]
            rows.append(r)
        grids[k] = rows
    pal = ', '.join(f'"{v}": "{h}"' if not v.isalnum() else f'{v}: "{h}"' for h, v in cols.items())
    out = [f'const RELIC_PAL = {{ {pal} }};', 'const RELIC_ART = {']
    for k, rows in grids.items():
        out.append(f'  {k}: [')
        out += [f'    "{r}",' for r in rows]
        out.append('  ],')
    out.append('};')
    return '\n'.join(out)

if __name__ == '__main__':
    print(export_js())
    if len(sys.argv) > 1:
        ims = [f().img(8) for f in ICONS.values()]
        per = 6
        rows = (len(ims) + per - 1) // per
        sheet = Image.new('RGBA', (per * (N * 8 + 16) + 16, rows * (N * 8 + 16) + 16), (40, 34, 60, 255))
        for k, im in enumerate(ims):
            sheet.alpha_composite(im, (16 + (k % per) * (N * 8 + 16), 16 + (k // per) * (N * 8 + 16)))
        sheet.save(sys.argv[1])
