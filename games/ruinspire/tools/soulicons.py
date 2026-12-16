"""Soul shrine icons, 20x20 pixel art: shapes from geometry, lit from the top left, ink outlined.

Run: python tools/soulicons.py            prints the SOUL palette and SOULS grids to paste into uiart.js
     python tools/soulicons.py sheet.png  also saves a preview sheet at 8x
"""
import numpy as np, math, sys
from PIL import Image
N = 20; SS = 6
INK = (13, 10, 20)

def cov(fn):
    m = np.zeros((N, N))
    for j in range(N):
        for i in range(N):
            c = 0
            for sy in range(SS):
                for sx in range(SS):
                    c += 1 if fn(i + (sx + .5) / SS, j + (sy + .5) / SS) else 0
            m[j, i] = c / SS / SS
    return m

def mask(fn, t=.5): return cov(fn) > t

def dist(m):
    pad = np.pad(m, 1, constant_values=False)
    out = np.argwhere(~pad)
    d = np.zeros(m.shape)
    for j, i in np.argwhere(m):
        dd = ((out[:, 0] - (j + 1)) ** 2 + (out[:, 1] - (i + 1)) ** 2).min()
        d[j, i] = math.sqrt(dd)
    return d

def hexc(h): h = h.lstrip('#'); return tuple(int(h[k:k + 2], 16) for k in (0, 2, 4))

def shade(m, R=4.0, L=(-0.55, -0.75, 0.9), k=2.2, bias=0.0):
    """dome lighting over a mask: returns 0..1 brightness per pixel"""
    d = np.minimum(dist(m), R) / R
    h = np.sqrt(d) * k
    hp = np.pad(h, 1, mode='edge')
    gx = (hp[1:-1, 2:] - hp[1:-1, :-2]) / 2
    gy = (hp[2:, 1:-1] - hp[:-2, 1:-1]) / 2
    n = np.stack([-gx, -gy, np.ones_like(h)], -1)
    n /= np.linalg.norm(n, axis=-1, keepdims=True)
    l = np.array(L, float); l /= np.linalg.norm(l)
    b = (n @ l)
    b = (b - b[m].min()) / max(1e-6, (b[m].max() - b[m].min())) if m.any() else b
    return np.clip(b + bias, 0, 1)

class Canvas:
    def __init__(s):
        s.px = [[None] * N for _ in range(N)]
        s.solid = np.zeros((N, N), bool)
    def put(s, i, j, c):
        if 0 <= i < N and 0 <= j < N:
            s.px[j][i] = c
            s.solid[j, i] = True
    def layer(s, m, ramp, b=None, cuts=(0.18, 0.4, 0.66, 0.86), line=None):
        """paint a mask with a ramp (dark..light) by brightness b; line: a colour drawn around it over what's below"""
        ramp = [hexc(c) if isinstance(c, str) else c for c in ramp]
        if line is not None:
            lc = hexc(line) if isinstance(line, str) else line
            for j, i in np.argwhere(m):
                for di, dj in ((1, 0), (-1, 0), (0, 1), (0, -1)):
                    ii, jj = i + di, j + dj
                    if 0 <= ii < N and 0 <= jj < N and not m[jj, ii] and s.solid[jj, ii]:
                        s.px[jj][ii] = lc
        if b is None: b = shade(m)
        for j, i in np.argwhere(m):
            v = b[j, i]
            k = sum(v > c for c in cuts)
            s.put(i, j, ramp[min(k, len(ramp) - 1)])
    def outline(s, diag=False):
        add = []
        for j in range(N):
            for i in range(N):
                if s.solid[j, i]: continue
                nb = ((1, 0), (-1, 0), (0, 1), (0, -1)) + (((1, 1), (1, -1), (-1, 1), (-1, -1)) if diag else ())
                if any(0 <= i + di < N and 0 <= j + dj < N and s.solid[j + dj, i + di] for di, dj in nb):
                    add.append((i, j))
        for i, j in add: s.px[j][i] = INK
        for i, j in add: s.solid[j, i] = True
    def img(s, scale=1):
        im = Image.new('RGBA', (N, N), (0, 0, 0, 0))
        for j in range(N):
            for i in range(N):
                if s.px[j][i] is not None: im.putpixel((i, j), s.px[j][i] + (255,))
        return im.resize((N * scale, N * scale), Image.NEAREST) if scale > 1 else im

ICONS = {}

# ---- the heart: toughness
def lin(m, fx=0.55, fy=0.45, flip=False):
    """flat light: brighter to the top left of a mask's box"""
    js, is_ = np.nonzero(m)
    x0, x1, y0, y1 = is_.min(), is_.max(), js.min(), js.max()
    b = np.zeros(m.shape)
    for j, i in zip(js, is_):
        u = (i - x0) / max(1, x1 - x0); v = (j - y0) / max(1, y1 - y0)
        b[j, i] = 1 - (u * fx + v * fy)
    return b

def heart():
    c = Canvas()
    def inside(x, y):
        if (x - 6.6) ** 2 + (y - 7.2) ** 2 < 4.7 ** 2 or (x - 13.4) ** 2 + (y - 7.2) ** 2 < 4.7 ** 2: return True
        # the point: between two lines from the lobes' outer sides down to the tip
        if y < 7.6 or y > 17.6: return False
        t = (y - 7.6) / 10.0
        half = 8.2 * (1 - t) ** 1.08
        return abs(x - 10) < half
    m = mask(inside)
    b = shade(m, R=4.0, L=(-0.6, -0.8, 0.85))
    c.layer(m, ['#4a0818', '#9a1430', '#d82a46', '#ff5a6e', '#ffa4b0'], b, cuts=(0.16, 0.38, 0.66, 0.88))
    for (i, j) in ((5, 5), (6, 5), (4, 6), (5, 6), (4, 7)):
        if m[j, i]: c.put(i, j, hexc('#ffe4e8'))
    c.put(5, 5, hexc('#ffffff'))
    c.outline()
    for (i, j) in ((17, 0), (16, 1), (17, 1), (18, 1), (17, 2)):
        c.put(i, j, hexc('#fff6c0') if (i, j) == (17, 1) else hexc('#ffd24a'))
    return c

GOLD = ['#6a3a0c', '#b8741c', '#f0b030', '#ffd860', '#fff6c0']
LEATHER = ['#2e170c', '#5e3418', '#8e5428', '#bc7c44', '#e0aa6a']
WOOD = ['#2a1408', '#5a2e14', '#86481e', '#b06a2c', '#d8964a']

def bag():
    c = Canvas()
    body = mask(lambda x, y: ((x - 8.6) / 6.9) ** 2 + ((y - 13.0) / 5.9) ** 2 < 1 and y > 7.2)
    neck = mask(lambda x, y: 6.1 < x < 11.1 and 5.6 < y < 9.0)
    frill = mask(lambda x, y: ((x - 8.6) / 4.6) ** 2 + ((y - 4.2) / 2.5) ** 2 < 1)
    allb = body | neck | frill
    c.layer(body | neck, LEATHER, shade(body | neck, R=4, L=(-0.6, -0.7, 0.9)), cuts=(0.15, 0.4, 0.68, 0.9))
    c.layer(frill, LEATHER, shade(frill, R=2, L=(-0.6, -0.7, 0.9)), cuts=(0.2, 0.45, 0.72, 0.92), line='#2e170c')
    # the cord round the neck
    for i in range(5, 13): c.put(i, 7, hexc('#ffd24a') if i % 2 else hexc('#b8741c'))
    c.put(12, 8, hexc('#ffd24a')); c.put(13, 9, hexc('#b8741c'))
    # coins in front, the top one lit
    c1 = mask(lambda x, y: ((x - 14.6) / 4.1) ** 2 + ((y - 16.0) / 2.2) ** 2 < 1)
    c2 = mask(lambda x, y: ((x - 14.6) / 4.1) ** 2 + ((y - 13.9) / 2.2) ** 2 < 1)
    rim1 = mask(lambda x, y: ((x - 14.6) / 4.1) ** 2 + ((y - 16.0) / 2.2) ** 2 < 1 and y > 16.0)
    c.layer(c1, GOLD, lin(c1, 0.7, 0.3), cuts=(0.25, 0.45, 0.7, 0.92), line='#3a1e08')
    c.layer(c2, GOLD, lin(c2, 0.7, 0.3) * 0.9 + 0.1, cuts=(0.25, 0.45, 0.7, 0.92), line='#3a1e08')
    for i in range(12, 17): c.put(i, 14, hexc('#b8741c'))
    c.put(13, 13, hexc('#fff6c0'))
    c.outline()
    for (i, j) in ((18, 9), (17, 10), (18, 10), (19, 10), (18, 11)):
        c.put(i, j, hexc('#fff6c0') if (i, j) == (18, 10) else hexc('#ffd24a'))
    return c

def flask():
    c = Canvas()
    body = mask(lambda x, y: (x - 9.5) ** 2 + (y - 12.6) ** 2 < 6.4 ** 2)
    neck = mask(lambda x, y: 7.6 < x < 11.4 and 3.2 < y < 7.4)
    cork = mask(lambda x, y: 7.1 < x < 11.9 and 1.0 < y < 4.2)
    liquid = body & mask(lambda x, y: y > 10.6)
    glass = (body | neck) & ~liquid
    c.layer(glass, ['#262a48', '#3c4470', '#5a6aa0', '#8aa0d0', '#c8d8f8'], shade(body | neck, R=4, L=(-0.7, -0.6, 0.9)), cuts=(0.2, 0.45, 0.7, 0.9))
    c.layer(liquid, ['#0c3a24', '#16683a', '#2ea456', '#62d872', '#bcf8a8'], shade(body, R=4, L=(-0.7, -0.6, 0.9)), cuts=(0.16, 0.4, 0.66, 0.88))
    # the liquid's surface
    for j, i in np.argwhere(liquid):
        if not liquid[j - 1, i]: c.put(i, j, hexc('#bcf8a8') if i < 11 else hexc('#62d872'))
    c.layer(cork, WOOD, lin(cork, 0.6, 0.4), cuts=(0.2, 0.4, 0.62, 0.85), line='#2a1408')
    # shine on the glass
    for (i, j) in ((5, 10), (5, 11), (6, 9), (5, 12)):
        if body[j, i]: c.put(i, j, hexc('#f2f8ff'))
    # bubbles
    c.put(11, 14, hexc('#bcf8a8')); c.put(8, 16, hexc('#62d872')); c.put(12, 16, hexc('#bcf8a8'))
    # a sprig tied at the neck
    leaf = mask(lambda x, y: ((x - 14.6) * 0.8 + (y - 5.0) * 0.6) ** 2 / 9.0 + ((x - 14.6) * -0.6 + (y - 5.0) * 0.8) ** 2 / 2.2 < 1)
    leaf2 = mask(lambda x, y: ((x - 15.6) * 0.95 - (y - 8.6) * 0.3) ** 2 / 6.5 + ((x - 15.6) * 0.3 + (y - 8.6) * 0.95) ** 2 / 1.7 < 1)
    c.layer(leaf | leaf2, ['#0c3a18', '#1e6a2a', '#3ea044', '#7ad65a', '#c8f8a0'], lin(leaf | leaf2, 0.4, 0.6), cuts=(0.2, 0.4, 0.62, 0.84), line='#0c2a10')
    c.outline()
    return c

def fire():
    c = Canvas()
    import math as M
    def log(x0, y0, x1, y1, r):
        def f(x, y):
            vx, vy = x1 - x0, y1 - y0; L = (vx * vx + vy * vy) ** .5
            t = ((x - x0) * vx + (y - y0) * vy) / (L * L)
            if t < 0 or t > 1: return False
            px, py = x0 + vx * t, y0 + vy * t
            return (x - px) ** 2 + (y - py) ** 2 < r * r
        return mask(f)
    l1 = log(2.6, 17.2, 16.6, 13.6, 1.9)
    l2 = log(3.4, 13.6, 17.4, 17.2, 1.9)
    c.layer(l1, WOOD, lin(l1, 0.3, 0.7), cuts=(0.2, 0.42, 0.64, 0.86))
    c.layer(l2, WOOD, lin(l2, 0.3, 0.7) * 0.92, cuts=(0.2, 0.42, 0.64, 0.86), line='#2a1408')
    # the cut ends of the logs
    for (i, j) in ((2, 17), (3, 13)):
        c.put(i, j, hexc('#f0c890')); c.put(i + 1, j, hexc('#d8964a'))
    def flame(cx, base, top, w, lean=0.0):
        def f(x, y):
            if y > base or y < top: return False
            t = (base - y) / (base - top)
            half = w * (M.sin(M.pi * min(1, t * 1.15) ** 0.85)) * (1 - t) ** 0.35
            return abs(x - (cx + lean * t * t * 3)) < half
        return mask(f)
    o = flame(10.0, 15.4, 0.6, 5.6, 0.5)
    mid = flame(10.2, 15.2, 4.2, 3.7, 0.4)
    core = flame(10.3, 15.0, 8.4, 2.0, 0.2)
    c.layer(o, ['#8a1a0c', '#d83a14', '#ff6a1e', '#ff8a2a', '#ffa040'], lin(o, 0.5, -0.4) , cuts=(0.25, 0.5, 0.8, 1.2), line='#5a0e06')
    c.layer(mid, ['#ff8a1e', '#ffb02a', '#ffc83a', '#ffd84a', '#ffe470'], lin(mid, 0.4, -0.5), cuts=(0.3, 0.55, 0.8, 1.2))
    c.layer(core, ['#ffe680', '#fff2b0', '#fffbe0', '#ffffff', '#ffffff'], lin(core, 0.3, -0.5), cuts=(0.35, 0.6, 0.85, 1.2))
    c.outline()
    for (i, j, col) in ((4, 4, '#ffb040'), (15, 2, '#ffd24a'), (16, 7, '#ff8a2a'), (3, 9, '#ffd24a')):
        c.put(i, j, hexc(col))
    return c

def chest():
    c = Canvas()
    body = mask(lambda x, y: 1.6 < x < 18.4 and 9.4 < y < 18.0)
    lid = mask(lambda x, y: 1.6 < x < 18.4 and 4.2 < y < 9.6 and ((y - 9.6) / 5.6) ** 2 + 0 < 1 and (abs(x - 10) / 8.4) ** 2 + ((9.6 - y) / 5.4) ** 2 < 1.32)
    c.layer(body, WOOD, lin(body, 0.55, 0.45), cuts=(0.15, 0.36, 0.6, 0.85))
    c.layer(lid, WOOD, lin(lid, 0.5, 0.5) * 0.85 + 0.15, cuts=(0.15, 0.36, 0.6, 0.85), line='#2a1408')
    # planks
    for i in range(3, 18):
        c.put(i, 13, hexc('#5a2e14'))
    # gold bands: the corners and the seam
    for j in range(5, 18):
        for i in (3, 4, 15, 16):
            if body[j, i] or lid[j, i]:
                c.put(i, j, hexc(GOLD[3] if i in (3, 15) else GOLD[1]))
    for i in range(2, 18):
        if body[9, i] or lid[9, i]: c.put(i, 9, hexc(GOLD[2]))
        if body[10, i]: c.put(i, 10, hexc(GOLD[1]))
    # the lock: a gold plate with a glowing gem
    for j in range(9, 14):
        for i in range(8, 12):
            c.put(i, j, hexc(GOLD[3] if (i == 8 or j == 9) else GOLD[2] if i < 11 and j < 13 else GOLD[1]))
    c.put(9, 11, hexc('#b46cff')); c.put(10, 11, hexc('#7a3ad8')); c.put(9, 10, hexc('#f0d8ff')); c.put(10, 12, hexc('#4a1a90')); c.put(9, 12, hexc('#7a3ad8')); c.put(10, 10, hexc('#b46cff'))
    c.outline()
    for (i, j, col) in ((18, 1, '#ffd24a'), (17, 2, '#ffd24a'), (18, 2, '#fff6c0'), (19, 2, '#ffd24a'), (18, 3, '#ffd24a'), (2, 2, '#c8a8ff'), (5, 0, '#fff6c0')):
        c.put(i, j, hexc(col))
    return c

STEEL = ['#2a2c40', '#4e5470', '#8088a8', '#b8c0d8', '#f0f4ff']
BONE = ['#4a3e34', '#8a7a64', '#c8b898', '#ece0c4', '#fffaf0']
EMBER = ['#5a0e06', '#a8182e', '#ff4a1a', '#ff8a2a', '#ffd860']

def bar(x0, y0, x1, y1, r):
    """a round-ended stroke from (x0, y0) to (x1, y1)"""
    def f(x, y):
        vx, vy = x1 - x0, y1 - y0; L2 = vx * vx + vy * vy
        t = max(0, min(1, ((x - x0) * vx + (y - y0) * vy) / L2))
        px, py = x0 + vx * t, y0 + vy * t
        return (x - px) ** 2 + (y - py) ** 2 < r * r
    return f

# ---- a sword standing point down in a red glow: inner might
def sword():
    c = Canvas()
    blade = mask(lambda x, y: abs(x - 10) < (1.9 if y < 15.6 else 1.9 * (18.4 - y) / 2.8) and 6.6 < y < 18.4)
    guard = mask(bar(4.6, 6.4, 15.4, 6.4, 1.3))
    grip = mask(lambda x, y: abs(x - 10) < 1.1 and 1.6 < y < 6.0)
    pommel = mask(lambda x, y: (x - 10) ** 2 + (y - 1.6) ** 2 < 2.0 ** 2)
    c.layer(blade, STEEL, lin(blade, 0.9, 0.1), cuts=(0.2, 0.42, 0.6, 0.8))
    for j in range(8, 17):
        if blade[j, 10]: c.put(10, j, hexc('#f0f4ff') if j < 14 else hexc('#b8c0d8'))
    c.layer(grip, ['#3a0410', '#6a0c1e', '#a8182e', '#d82a46', '#ff5a6e'], lin(grip, 0.8, 0.2), line='#0d0a14')
    c.layer(guard, GOLD, lin(guard, 0.3, 0.7), cuts=(0.15, 0.36, 0.6, 0.85), line='#0d0a14')
    c.layer(pommel, GOLD, shade(pommel, R=2.0), line='#0d0a14')
    c.outline()
    # might rising off it: embers on both sides
    for (i, j, col) in ((3, 3, '#ff8a2a'), (4, 2, '#ffd860'), (16, 2, '#ffd860'), (17, 4, '#ff8a2a'), (14, 11, '#ff4a1a'), (15, 13, '#ff8a2a'), (5, 11, '#ff8a2a'), (4, 14, '#ff4a1a'), (6, 16, '#ffd860'), (14, 16, '#ffd860')):
        c.put(i, j, hexc(col))
    return c

# ---- a winged boot: windstep
def boot():
    c = Canvas()
    leg = mask(lambda x, y: 6.0 < x < 11.4 and 5.0 < y < 15.0)
    foot = mask(lambda x, y: ((x - 10.4) / 6.6) ** 2 + ((y - 15.4) / 2.8) ** 2 < 1 and y < 17.6 and x > 4.6)
    sole = mask(lambda x, y: 4.6 < x < 17.0 and 16.6 < y < 18.2)
    cuff = mask(lambda x, y: 5.4 < x < 12.0 and 3.8 < y < 6.6)
    c.layer(leg | foot, LEATHER, lin(leg | foot, 0.6, 0.4), cuts=(0.15, 0.36, 0.6, 0.85))
    c.layer(sole, WOOD, lin(sole, 0.6, 0.4) * 0.6, cuts=(0.15, 0.36, 0.6, 0.85), line='#0d0a14')
    c.layer(cuff, GOLD, lin(cuff, 0.5, 0.5), cuts=(0.15, 0.36, 0.6, 0.85), line='#0d0a14')
    # the wing on its heel: three feathers sweeping back
    for k, (y, L) in enumerate(((5.4, 7.0), (7.8, 6.2), (10.2, 5.0))):
        f = mask(bar(5.4, y + 1.6, 5.4 - L, y - 1.4 + k * 0.4, 1.25))
        c.layer(f, ['#3a9aa8', '#7ad8dc', '#dafcff', '#f2fcff', '#ffffff'], lin(f, 0.2, 0.8), cuts=(0.25, 0.5, 0.75, 0.95), line='#0d0a14')
    c.outline()
    for (i, j, col) in ((17, 6, '#dafcff'), (16, 9, '#7ad8dc'), (18, 11, '#dafcff'), (15, 3, '#7ad8dc')):
        c.put(i, j, hexc(col))
    return c

# ---- a burst of fighting spirit: a star of light in a ring of flame
def burst():
    c = Canvas()
    import math as M
    def star(x, y, R0, R1, n=8, rot=0.0):
        a = M.atan2(y - 10, x - 10) + rot
        r = M.hypot(x - 10, y - 10)
        k = abs(((a / (2 * M.pi / n)) % 1) - 0.5) * 2
        return r < R0 + (R1 - R0) * k ** 1.6
    outer = mask(lambda x, y: star(x, y, 4.4, 9.6, 8, 0.2))
    inner = mask(lambda x, y: star(x, y, 3.0, 6.4, 8, 0.2 + M.pi / 8))
    core = mask(lambda x, y: (x - 10) ** 2 + (y - 10) ** 2 < 2.6 ** 2)
    c.layer(outer, EMBER, lin(outer, 0.5, 0.5), cuts=(0.2, 0.4, 0.62, 0.84))
    c.layer(inner, ['#ff8a2a', '#ffb02a', '#ffd860', '#fff07a', '#fff6c0'], lin(inner, 0.5, 0.5), cuts=(0.2, 0.4, 0.62, 0.84), line='#a8182e')
    c.layer(core, ['#fff6c0', '#fffbe0', '#ffffff', '#ffffff', '#ffffff'], shade(core, R=2.0))
    c.outline()
    return c

# ---- a horned demon skull run through by a silver blade: the demon hunter
def dskull():
    c = Canvas()
    skull = mask(lambda x, y: ((x - 10) / 5.6) ** 2 + ((y - 9.2) / 5.4) ** 2 < 1 or (6.6 < x < 13.4 and 12.0 < y < 16.4))
    hornL = mask(bar(5.6, 6.4, 1.6, 1.4, 1.5))
    hornR = mask(bar(14.4, 6.4, 18.4, 1.4, 1.5))
    c.layer(hornL | hornR, BONE, lin(hornL | hornR, 0.6, 0.4), cuts=(0.15, 0.36, 0.6, 0.85))
    c.layer(skull, ['#3a0410', '#6a0c1e', '#a8182e', '#d82a46', '#ff5a6e'], shade(skull, R=3.4), cuts=(0.12, 0.34, 0.62, 0.86), line='#0d0a14')
    # eyes burning yellow, a dark nose, teeth
    for (i, j) in ((7, 9), (8, 9), (12, 9), (11, 9), (7, 10), (12, 10)):
        c.put(i, j, hexc('#0d0a14'))
    c.put(8, 10, hexc('#ffd860')); c.put(11, 10, hexc('#ffd860'))
    c.put(9, 12, hexc('#2a0a06')); c.put(10, 12, hexc('#2a0a06'))
    for i in range(7, 13):
        c.put(i, 14, hexc('#fffaf0' if i % 2 else '#c8b898'))
    c.outline()
    # a silver blade slanting across behind and over it
    blade = mask(bar(2.4, 18.2, 17.8, 13.4, 0.95))
    for j, i in np.argwhere(blade):
        if not (skull[j, i] and 8 < i < 12):
            c.put(i, j, hexc('#f0f4ff') if (i + j) % 3 else hexc('#b8c0d8'))
    c.put(2, 18, hexc('#ffd860')); c.put(3, 18, hexc('#f0b030')); c.put(2, 17, hexc('#f0b030'))
    return c

ICONS['hp'] = heart
ICONS['gold'] = bag
ICONS['potion'] = flask
ICONS['heal'] = fire
ICONS['choose'] = chest
ICONS['str'] = sword
ICONS['dodge'] = boot
ICONS['ult'] = burst
ICONS['dhunt'] = dskull


def export_js():
    """letter grids and one palette, for uiart.js"""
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
    pal = ', '.join(f'{v if v.isalnum() else repr(v)}: "{h}"' for h, v in cols.items())
    out = [f'const SOUL = {{ {pal} }};', 'const SOULS = {']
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
        sheet = Image.new('RGBA', (sum(i.width for i in ims) + 16 * (len(ims) + 1), N * 8 + 32), (40, 34, 60, 255))
        x = 16
        for im in ims:
            sheet.alpha_composite(im, (x, 16)); x += im.width + 16
        sheet.save(sys.argv[1])
