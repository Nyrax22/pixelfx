# The name of the game as carved letters: python logo.py ko|en -> logo_ko.png / logo_en.png in INKFOLD_UI
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import emblem3
from emblem3 import *
from fontTools.ttLib import TTFont; from fontTools.pens.recordingPen import DecomposingRecordingPen
from shapely.geometry import Polygon, MultiPolygon, LineString; from shapely.ops import unary_union; from shapely import affinity
FONT = os.environ.get('LOGO_FONT') or os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../node_modules/@expo-google-fonts/jua/400Regular/Jua_400Regular.ttf')
def glyphs(text, size, track=.02):
    """Every letter as one clean shape, side by side; the baseline is y = 0."""
    f = TTFont(FONT); gs = f.getGlyphSet(); cm = f.getBestCmap(); k = size/f['head'].unitsPerEm; x = 0; out = []
    for ch in text:
        g = cm[ord(ch)]; pen = DecomposingRecordingPen(gs); gs[g].draw(pen); rings = []; cur = []
        for op, a in pen.value:
            if op == 'moveTo': cur = [a[0]]
            elif op == 'lineTo': cur.append(a[0])
            elif op == 'qCurveTo':
                P = list(a); p0 = cur[-1]
                for i in range(len(P)-1):
                    c = P[i]; e = P[i+1] if i == len(P)-2 else ((P[i][0]+P[i+1][0])/2, (P[i][1]+P[i+1][1])/2)
                    for t in range(1, 9): u = t/8; cur.append(((1-u)**2*p0[0]+2*u*(1-u)*c[0]+u*u*e[0], (1-u)**2*p0[1]+2*u*(1-u)*c[1]+u*u*e[1]))
                    p0 = e
            elif op == 'curveTo':
                p0 = cur[-1]; a_, b_, e = a
                for t in range(1, 11): u = t/10; cur.append(tuple((1-u)**3*p0[i]+3*u*(1-u)**2*a_[i]+3*u*u*(1-u)*b_[i]+u**3*e[i] for i in (0, 1)))
            elif op in ('closePath', 'endPath'): rings.append(cur)
        s = None  # clockwise rings are filled, the others are holes
        sg = lambda P: sum(p[0]*q[1]-q[0]*p[1] for p, q in zip(P, P[1:]+P[:1]))
        big = max(rings, key=lambda r: abs(sg(r))); w = 1 if sg(big) > 0 else -1; fill = unary_union([Polygon(r).buffer(0) for r in rings if sg(r)*w > 0]); hole = [Polygon(r).buffer(0) for r in rings if sg(r)*w < 0]
        s = fill.difference(unary_union(hole)) if hole else fill; out.append(affinity.translate(affinity.scale(s, k, k, origin=(0, 0)), x, 0)); x += (f['hmtx'][g][0]*(1+track))*k
    return out, x
def loops(sh, step=.32):
    R = []
    for p in (sh.geoms if isinstance(sh, MultiPolygon) else [sh]):
        for r in [p.exterior, *p.interiors]: n = max(10, round(r.length/step)); Q = [r.interpolate(i/n, normalized=True) for i in range(n)]; R.append([(q.x, q.y) for q in Q])
    return R
def body(sh, m, z0, h, w, area=.3, step=.32, pw=2.0): return puff(m, loops(sh, step), z0, h, w, area=area, pw=pw)
def solid(sh): return unary_union([Polygon(p.exterior) for p in (sh.geoms if isinstance(sh, MultiPolygon) else [sh])])
def place(G, how):
    """The letters dance a little: (turn in degrees, size, step up, closer to the one before)."""
    out = []; x = 0
    for g, (a, k, dy, cl) in zip(G, how):
        q = affinity.scale(g, k, k, origin='center'); q = affinity.rotate(q, a, origin='center'); b = q.bounds; q = affinity.translate(q, x-b[0]-(cl if out else 0), dy); out.append(q); x = q.bounds[2]+.9
    a = unary_union(out).bounds; return [affinity.translate(q, -(a[0]+a[2])/2, -(a[1]+a[3])/2) for q in out]
def swoosh(m, x0, x1, y, sag, wide, z0, h):
    """One stroke of a wet brush: many hairs that start and end where they like, thick at the left, running out at the right."""
    import random; rr = random.Random(4); hairs = []; K = 13
    for q in range(K):
        v = (q/(K-1)-.5)*2; a = x0+rr.uniform(0, 5.5)*(.35+abs(v)); b = x1-(x1-x0)*(.02+.42*abs(v)**1.3*rr.uniform(.7, 1.15)); P = []
        for i in range(61):
            t = i/60; x = a+(b-a)*t; u = (x-x0)/(x1-x0); w = wide*(1-.84*u**1.25)*(1+.07*math.sin(u*15)); P.append((x, y-sag*math.sin(math.pi*u)**1.2+1.6*u*u+v*w*.5))
        hairs.append(LineString(P).buffer(wide*.10*rr.uniform(.75, 1.15), 6))
    b = unary_union(hairs).buffer(.10).buffer(-.10); b = max(b.geoms, key=lambda g: g.area) if isinstance(b, MultiPolygon) else b; body(b, m, z0, h, .9, .1, .3)
def make(L, out):
    text, cut, size = ('잉크폴드', 2, 27) if L == 'ko' else ('Inkfold', 3, 27); G, W = glyphs(text, size); how = {'ko': [(3.5, 1.12, .5, 0), (-2, .98, -.3, .3), (1.2, 1.06, .5, .3), (-3, 1.04, -.2, .3)], 'en': [(2, 1.14, .6, 0), (-2, 1.02, -1.0, -.5), (1.5, 1.05, .2, -.5), (-1.5, 1.08, .5, .1), (2, 1.0, -1.0, .2), (-1, 1.08, .4, -.5), (2, 1.06, .2, -.5)]}[L]
    fat = float(os.environ.get('FAT', .3))
    if L == 'ko': G[2] = affinity.scale(G[2], 1.04, 1.24, origin='center').buffer(-.52, 24).buffer(.10, 24)  # the crowded letter gets air between its strokes
    G = [g.buffer(fat, 24) for g in place(G, how)]; al = unary_union(G); base = solid(al.buffer(3.4, 24).buffer(-1.4, 24)).buffer(.4, 24)
    body(base, wod('53301d', 'bs', .1, .07, light='d09a62'), 0, 2.2, 1.2, .8, .5); inner = base.buffer(-.75, 24); lines = brass('ln', 'c8923a')
    for r in loops(inner, .6): tube(lines, [(x, y, 2.12) for x, y in r], .16, 6, closed=True)
    gold = mat('gr', 'c98a2c', 'metal', .08, .3, k=.4, bump=.1, rough=.26, spec=.6, metal=.5, edge=.7, light='fff0c0', ao=.8, ramp=((0, '7a4a16'), (.3, 'c98a2c'), (.6, 'f0c25a')))
    body(al.buffer(.42, 24), gold, 1.9, 3.3, .42, .2, .26)
    ivory = mat('ivo', 'f3e2bd', 'wood', .10, .03, k=.6, bump=.35, rough=.42, spec=.4, edge=.55, light='fffdf2', ao=.6, ramp=((0, 'b97a3a'), (.35, 'e6c083'), (.9, 'f5e4bd'), (2.2, 'fdf4da')))
    blue = mat('blu', '2a78b8', 'paper', .08, 0, k=.35, bump=.05, rough=.17, spec=.8, edge=.5, light='d8f2ff', ao=.6, ramp=((0, '0f3260'), (.35, '1a5596'), (.9, '2a80c0'), (2.2, '4fb0de')))
    for i, g in enumerate(G): body(g, ivory if i < cut else blue, 4.9, 1.25, 1.15, .14, .26, 1.7)
    return G, al, base
if __name__ == "__main__":
    for L in sys.argv[1:]:
        reset(amb=.46, key=2.5, fill=.55); shadow(); G, al, base = make(L, L); x0, y0, x1, y1 = base.bounds; print(L, [round(v, 1) for v in base.bounds], flush=True)
        ink = mat('ink', '14295a', 'paper', .1, 0, k=.5, bump=.10, rough=.13, spec=1.0, edge=.0, light='7fa4dc', ao=.4, ramp=((0, '0c1c46'), (.5, '14306c'), (1.4, '1d4690'))); swoosh(ink, x0+1.5, x1+1.9, y0+.2, 3.0, 3.9, .15, 1.2)
        for x, y, r in ((x0-.9, y0-1.6, .85), (x0-2.9, y0-.3, .5), (x0-2.0, y0-3.4, .42)): dome(ink, x, y, r, .1, .7)
        quill(x1+2.0, y0+.2, 1.22, 30)
        for (x, y, a, l, w, c, lo) in ((x0+2.6, y1-3.4, 2.45, 14, 3.3, '6f8a34', 1), (x0+6.4, y1-1.0, 1.7, 12.5, 3.0, 'a87434', 1), (x0+.8, y1-7.6, 3.2, 12, 2.9, '5d7a30', 1)): leaf(x, y, a, l, w, c, lo, .6)
        acorn(x0-1.2, y1-2.6, 2.7); acorn(x0-1.6, y1-5.4, 3.05)
        X0, X1, Y0, Y1 = x0-9, x1+15, y0-7, y1+13; shoot('logo_'+L+os.environ.get('OUT', ''), round(X1-X0), round(Y1-Y0), tilt=float(os.environ.get('TILT', 0)), samples=int(os.environ.get('SPP', 40)), at=((X0+X1)/2, (Y0+Y1)/2))
