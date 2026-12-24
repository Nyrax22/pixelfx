# The name of the game as carved letters: python logo.py ko|en -> logo_ko.png / logo_en.png in INKFOLD_UI
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import emblem3
from emblem3 import *
from fontTools.ttLib import TTFont; from fontTools.pens.recordingPen import DecomposingRecordingPen
from shapely.geometry import Polygon, MultiPolygon; from shapely.ops import unary_union; from shapely import affinity
FONT = os.path.join(os.path.dirname(os.path.abspath(__file__)), '../../node_modules/@expo-google-fonts/jua/400Regular/Jua_400Regular.ttf')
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
def logo(text, cut, out, size=27.5):
    G, W = glyphs(text, size); G = [affinity.translate(g, -W/2, -size*.36) for g in G]; al = unary_union(G)
    base = al.buffer(2.7, 24).buffer(-.9, 24).buffer(.6, 24); base = unary_union([Polygon(p.exterior) for p in (base.geoms if isinstance(base, MultiPolygon) else [base])])
    body(base, wod('4a2a1a', 'bs', .1, .07, light='c08a58'), 0, 2.4, 1.3, .8, .5); rim = al.buffer(.72, 24); body(rim, mat('gr', 'd79a34', 'metal', .08, .3, k=.4, bump=.1, rough=.24, spec=.6, metal=.55, edge=.6, light='fff0c0', ao=.8), 2.1, 1.9, .8, .3)
    ivory = mat('ivo', 'f6e6c2', 'wood', .10, .03, k=.55, bump=.32, rough=.42, spec=.4, edge=.5, light='fffdf2', ao=.7, ramp=((0, 'c47a34'), (.5, 'e2a856'), (1.3, 'f6dda6'), (2.6, 'fff4da')))
    blue = mat('blu', '3f8fc4', 'leather', .08, 0, k=.35, bump=.22, rough=.24, spec=.7, edge=.5, light='e6fbff', ao=.7, ramp=((0, '16416e'), (.5, '256fa6'), (1.3, '4fb0da'), (2.6, '9fe4f6')))
    for i, g in enumerate(G): body(g, ivory if i < cut else blue, 3.4, 3.0, 2.3, .16, .26)
    nail = brass('nl', 'e0b050'); bx = base.exterior if base.geom_type == 'Polygon' else max(base.geoms, key=lambda q: q.area).exterior
    return G, al, base, nail, bx
if __name__ == "__main__":
    for L in sys.argv[1:]:
        reset(amb=.46, key=2.5, fill=.55); shadow(); txt, cut = ('잉크폴드', 2) if L == 'ko' else ('Inkfold', 3)
        G, al, base, nail, bx = logo(txt, cut, L); x0, y0, x1, y1 = base.bounds; print(L, [round(v, 1) for v in base.bounds], flush=True)
        # an ink drop in the ring of the first letter, a leaf branch at the left foot, a ribbon and a quill at the right
        if L == 'ko': c = max(G[0].interiors if G[0].geom_type == 'Polygon' else [r for p in G[0].geoms for r in p.interiors], key=lambda r: Polygon(r).area); q = Polygon(c).centroid; droplet('1f3f86', 'cfe4ff', .52, q.x, q.y+.3)
        for (x, y, a, l, w, c, lo) in ((x0+3.2, y0+1.2, 2.55, 9.5, 2.5, '6f8a34', 3), (x0+4.6, y0+.2, -2.75, 8.4, 2.2, '8a9a3c', 3), (x0+6.6, y0+.9, -.35, 7.6, 2.0, '5d7a30', 3)): leaf(x, y, a, l, w, c, lo, 2.6)
        acorn(x0+3.4, y0-.8, -1.9); acorn(x0+6.0, y0-1.2, -1.2)
        for (x, y, a, l, w, c, lo) in ((x1-3.6, y1-1.4, .7, 8.2, 2.1, '6f8a34', 3), (x1-5.2, y1-.6, 2.3, 7.0, 1.9, 'a8743a', 3)): leaf(x, y, a, l, w, c, lo, 2.6)
        shoot('logo_'+L, round(x1-x0+12), round(y1-y0+12), samples=int(os.environ.get('SPP', 40)), at=((x0+x1)/2, (y0+y1)/2))
