# Small relief pictures of real things for the verses, the charms and the armour: python emblem.py <name> ... | all | <i>/<n>
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit2 import *
from table import coin, acorn, inkpot, quill, leaf, leafshape
EM = {}; em = lambda f: EM.setdefault(f.__name__.rstrip('_'), f); T_ = math.tau
def steel(k='steel', c='b4bcc8', **o): return mat(k, c, 'metal', .09, .4, **{**dict(k=.7, bump=.15, rough=.26, spec=.6, metal=.75, edge=.7, light='ffffff', ao=.6), **o})
def iron(k='irn', c='5c5a66', **o): return mat(k, c, 'metal', .09, 0, **{**dict(k=.9, bump=.4, rough=.42, spec=.5, metal=.5, edge=.55, light='d8d4dc', ao=.6), **o})
def lea(c='7a4a2c', k=None, **o): return mat(k or 'le'+c, c, 'leather', .09, 0, **{**dict(k=.85, bump=.5, rough=.5, spec=.4, edge=.4, light='f0c090', ao=.7), **o})
def clo(c='9c3a34', k=None, **o): return mat(k or 'cl'+c, c, 'cloth', .13, 0, **{**dict(k=.7, bump=.4, rough=.8, spec=.12, edge=.3, light='ffe0c0', ao=.8), **o})
def wod(c='9a6a3a', k=None, r=0, s=.09, **o): return mat(k or 'wo%s%.1f' % (c, r), c, 'wood', s, r, **{**dict(k=.9, bump=.5, rough=.5, spec=.35, edge=.45, light='f6d8a4', ao=.7), **o})
def par(k='par', c='f2e6c8', **o): return mat(k, c, 'paper', .06, .3, **{**dict(k=.5, bump=.2, rough=.85, spec=.1, edge=.35, light='fffdf4', ao=.7), **o})
def gls(c='3a4a9a', k=None, light='d0e0ff', **o): return mat(k or 'gl'+c, c, None, **{**dict(rough=.06, spec=.95, edge=.55, light=light, ao=.35), **o})
def fire(k='fi', ramp=((0, 'd8381a'), (.7, 'ee6a1e'), (1.6, 'ffa62e'), (2.8, 'ffe07a'), (4, 'fff8c8')), e=.5): return mat(k, 'ff8a2a', None, rough=.55, spec=.2, edge=0, ao=.2, ramp=ramp, emit=e)
def sto(c='8a8892', k=None, **o): return mat(k or 'so'+c, c, 'stone', .11, 0, **{**dict(k=.9, bump=.6, rough=.78, spec=.2, edge=.5, light='f0ece4', ao=.8), **o})
def at(o, x=0, y=0, a=0, s=1.0, z=0):  # move a list of pieces
    for q in (o if isinstance(o, (list, tuple)) else [o]): q.location = (x, y, z); q.rotation_euler = (0, 0, a); q.scale = (s, s, s)
    return o
def grab(fn, *a, x=0, y=0, r=0, s=1.0, z=0, **k):  # build something at the middle, then move it
    b = set(bpy.data.objects); fn(*a, **k); return at([o for o in bpy.data.objects if o not in b and o.type == 'MESH'], x, y, r, s, z)
def blade(L=13, w=1.5, m=None, tip=2.6, z=.6, h=1.0):  # two ground faces that meet in a ridge, and a groove
    m = m or steel(); n = 26; V = []; F = []; wd = lambda y: w*(1-.10*y/L)*(1 if y < L-tip else math.sqrt(max(0, (L-y)/tip))*.55+max(0, (L-y)/tip)*.45)
    for i in range(n+1):
        y = L*(i/n)**.9; q = max(.02, wd(y)); k = min(1, (L-y)/tip*1.1+.12); V += [(-q, y, z-.05), (-q*.98, y, z+.10), (-q*.30, y, z+h*k), (0, y, z+h*k*(.86 if .05 < i/n < .66 else 1)), (q*.30, y, z+h*k), (q*.98, y, z+.10), (q, y, z-.05)]
    for i in range(n):
        for j in range(6): a = i*7+j; F.append((a, a+1, a+8, a+7))
    o = obj('bl', V, F, m, smooth=False, attr=[(0 if q % 7 in (0, 1, 5, 6) else .9) for q in range(len(V))]); return o
def shard(m, x, y0, w, H, h, lean=0, sd=0):  # a sharp peak of rock: facets round a crooked ridge
    r2 = random.Random(sd); n = 7; V = []; F = []
    for i in range(n+1):
        t = i/n; q = w*(1-t)**.85+.03; c = x+lean*t+(r2.uniform(-.16, .16)*w if 0 < i < n else 0); y = y0+H*t; V += [(c-q*(1+r2.uniform(-.10, .10)), y, 0), (c-q*.52+r2.uniform(-.1, .1)*q, y+r2.uniform(-.3, .3), h*(1-t)**.6*.72), (c+r2.uniform(-.12, .12)*q, y, h*(1-t)**.55+.05), (c+q*.56+r2.uniform(-.1, .1)*q, y+r2.uniform(-.3, .3), h*(1-t)**.6*.62), (c+q*(1+r2.uniform(-.10, .10)), y, 0)]
    for i in range(n):
        for j in range(4): a = i*5+j; F += [(a, a+1, a+6), (a, a+6, a+5)] if (i+j) % 2 else [(a, a+1, a+5), (a+1, a+6, a+5)]
    return obj('sh', V, F, m, smooth=False)
def hilt(g='d9a441', c='6e3a24', w=3.4, L=4.6): b = brass('hb'+g, g); tube(b, [(-w, .3-.0, 1.2), (-w*.6, -.15, 1.35), (0, -.1, 1.45), (w*.6, -.15, 1.35), (w, .3, 1.2)], lambda t: .55+.12*abs(2*t-1)**3, 10); [dome(b, s*w, .35, .78, .9, .8) for s in (-1, 1)]; tube(lea(c), [(0, -.4, 1.1), (0, -L*.5, 1.2), (0, -L, 1.1)], lambda t: .74+.12*math.sin(t*math.pi), 12); [tube(lea('4a2616'), [(-.8, -.9-i*.75, 1.25), (0, -.75-i*.75, 1.95), (.8, -.6-i*.75, 1.25)], .13, 6) for i in range(int(L/.8)-0)]; dome(b, 0, -L-.6, 1.05, .6, .95)
def sword_(L=13, w=1.5, g='d9a441', c='6e3a24', m=None): blade(L, w, m); hilt(g, c)
def heartp(k=1.0): return [(16*math.sin(t)**3*.56*k, (13*math.cos(t)-5*math.cos(2*t)-2*math.cos(3*t)-math.cos(4*t))*.56*k+.6) for t in [T_*i/90 for i in range(90)]]
def star(r, q=.45, n=5, a0=90): return [(math.cos(math.radians(a0+180/n*i))*r*(1 if i % 2 == 0 else q), math.sin(math.radians(a0+180/n*i))*r*(1 if i % 2 == 0 else q)) for i in range(2*n)]
def feather(L=17, w=3.2, c=('f4ecdc', 'dcd0b8'), z=.4, rib='f8f0dc', cut=1):  # stands up from (0, 0)
    bow = lambda t: 1.6*math.sin(t*math.pi*.9)
    for sg in (1, -1):
        P = []; n = 70
        for i in range(n+1): t = i/n; q = w*(1.1 if sg > 0 else .8)*math.sin(math.pi*min(1, t*.95+.05))**.5*(1-.3*t); q *= 1-(.55*cut*max(0, math.sin(t*20+sg*1.3))**16); P.append((bow(t)+sg*q, L*(.16+.84*t)))
        P = [(bow(0), L*.16)]+P+[(bow(1), L)]+[(bow(1-i/24)+sg*.03, L*(1-.84*i/24)) for i in range(1, 24)]; puff(clo(c[0] if sg > 0 else c[1], light='fffaf0'), P, z, .8, 1.7, area=.12)
    tube(mat('rib'+rib, rib, None, rough=.4, spec=.5, edge=.3), [(bow((t-.16)/.84) if t > .16 else (t-.16)*.9, L*t, z+.95) for t in [i/24 for i in range(25)]], lambda t: .30*(1.15-.9*t), 7)
def wing(c='f2ead8', c2='d8ccb4', s=1.0):  # opens to the right from (0, 0)
    for i, (a, l) in enumerate(((8, 6.2), (22, 7.8), (37, 9.0), (53, 9.6), (70, 9.2))): r = math.radians(a); P = [(p*l/10+l/2, q) for p, q in leafshape(10, 1.75)]; puff(clo(c if i % 2 else c2, light='ffffff'), P, .2+i*.22, .7, 1.1, k=1, rot=r, area=.12)
    for i, (a, l) in enumerate(((14, 3.8), (34, 4.6), (56, 4.8))): r = math.radians(a); P = [(p*l/10+l/2, q) for p, q in leafshape(10, 1.5)]; puff(clo(c, light='ffffff'), P, 1.4+i*.1, .6, 1.0, rot=r, area=.12)
def flame(s=1.0, x=0, y=0, k='fi'): puff(fire(k), 'M12.4 1.2c.6 3.4 3.4 4.8 5.2 8 .5-1 .6-1.9.4-3 2.3 2.3 3.5 5 3.5 7.7 0 5-4 8.9-9.4 8.9S2.6 19 2.6 14c0-3.6 2.2-5.9 4-8.2.2 1.6.7 2.7 1.7 3.6C8.3 6 10 3.2 12.4 1.2z', .2, 1.9, 4, k=s, at=(x, y)); puff(fire('fi2', ((0, 'ffb63a'), (1, 'ffe68a'), (2.2, 'fffbe0')), .9), 'M12.3 10c.3 2 2.5 2.9 2.5 5.5a3.4 3.4 0 0 1-6.8.2c0-1.4.7-2.3 1.4-3.2.2.7.5 1 1 1.3-.1-1.5.7-2.8 1.9-3.8z', 1.6*s, .9, 1.6, k=s*1.15, at=(x, y-1.2*s))
def dropp(r=5.4, h=12.5): return [(math.sin(t)*r*(math.sin(t/2))**1.15, -math.cos(t)*0-(-h*.5+h*(1-math.cos(t))/2)) for t in [T_*i/80 for i in range(80)]]
def droplet(c, light, s=1.0, x=0, y=0, k=None): m = gls(c, k, light); puff(m, [(p*s, q*s) for p, q in dropp()], .2, 2.7*s, 4.8*s, at=(x, y), area=.12*s); dome(mat('shine', 'ffffff', None, rough=.2, edge=0, ao=0, emit=.5), x-1.5*s, y-1.0*s, .62*s, 2.35*s, .3, ry=1.1*s)
def bottle(c='3b3a7c', light='c8d0ff', cork=True, s=1.0): puff(gls(c, None, light), [(p*s, q*s-2.4*s) for p, q in ring_pts(12.4, 11.4, 3.6, 10, 1)], .2, 3.2*s, 3.4*s, area=.2); puff(gls(c, None, light), [(p*s, q*s+4.6*s) for p, q in ring_pts(5.0, 4.6, .8, 6, .8)], .3, 2.2*s, 2.2*s); puff(brass(), [(p*s, q*s+6.6*s) for p, q in ring_pts(6.6, 1.7, .8, 6, .6)], .3, 2.5*s, .8*s); cork and puff(wod('c49a62'), [(p*s, q*s+8.9*s) for p, q in ring_pts(4.0, 3.2, .7, 6, .6)], .3, 2.0*s, 1.6*s)
@em
def edge(): grab(sword_, 14.5, 1.75, x=-4.8, y=-4.8, r=-math.pi/4, s=1.02)
@em
def cover(): m = lea('b03632', light='ffc0a8'); puff(m, heartp(1.02), .2, 2.6, 4.4, area=.14); stitches(thread(), heartp(.80), 2.55, .95, .6, .15); b = brass(); [tube(b, [(s*9.0, 1.9, 1.3), (s*6.0, 1.6, 3.0), (s*3.4, 1.4, 3.2)], lambda t: .95-.25*t, 10) for s in (-1, 1)]; plate(b, 5.2, 4.4, 1.2, 2.5, 3.6, .45, at=(0, 1.3)); dome(iron(), 0, 1.7, .7, 3.5, .5)
@em
def card(): n = 5; [plate(wod(['a06c3a', '96622f', 'a8733f', '925e30', '9e6a38'][i], r=math.pi/2, s=.08), 3.5, 2*math.sqrt(max(1, 8.7**2-((i-2)*3.6)**2))+.6, .9, .2, 1.7, .35, at=((i-2)*3.6, 0), wob=.06, seed=i) for i in range(n)]; ringf(iron(), 0, 0, 9.0, 1.0, 1.2, 1); [dome(brass(), math.cos(T_*i/8)*9, math.sin(T_*i/8)*9, .52, 2.0, .8) for i in range(8)]; turned(iron('irb', '6a6874'), [(3.6, 1.3), (3.5, 2.0), (2.9, 2.6), (1.8, 3.6), (.1, 3.9)]); [dome(brass(), math.cos(T_*i/6)*3.0, math.sin(T_*i/6)*3.0, .32, 2.4, .8) for i in range(6)]
@em
def under(): grab(feather, 17, 3.0, x=-3.2, y=-6.2, r=-.62); tube(brass(), [(-4.6, -7.6, .6), (-3.1, -6.2, 1.2), (-2.0, -4.6, 1.3)], lambda t: .10+.42*t, 8); ink = gls('c0222c', None, 'ffb0a0'); puff(ink, [(x, -9.0+math.sin(x*.7)*.35+(.85 if s > 0 else -.75)*(1-abs(x/9.6)**4)*(1+.25*math.sin(x*2.1))) for s in (1, -1) for x in ([-9.4+18.8*i/40 for i in range(41)] if s > 0 else [9.4-18.8*i/40 for i in range(1, 40)])], 0, .6, .8, area=.1); dome(ink, 8.2, -6.4, .7, 0, .5); dome(ink, 9.6, -7.4, .38, 0, .5)
def boot(c='8a5230', c2='4a2c1a'): puff(lea(c), 'M6.4 2.6 14 2.2c.6 0 1 .4 1 1l.3 6.4c.2 2.4 2 3.3 4 4.1 2.3.9 3.5 2.3 3.5 4.5v.9H5.8L6 12z', .4, 2.4, 3.0, k=.98); puff(lea(c2), [(x, y) for x, y in ring_pts(17.6, 2.5, 1.0, 6, .8)], .3, 2.1, 1.1, at=(2.2, -8.3)); puff(lea(c2), [(x, y) for x, y in ring_pts(5.6, 1.7, .5, 6, .8)], .3, 2.3, 1.1, at=(-3.7, -9.9)); puff(lea('c89a64'), ring_pts(10.0, 3.4, 1.3, 8, .8), .5, 2.8, 1.5, at=(-1.7, 8.2), rot=.03); [tube(thread(), [(-.4+i*.15, 4.4-i*2.0, 2.85), (2.7+i*.2, 4.9-i*2.0, 2.2)], .22, 6) for i in range(4)]
@em
def light(): grab(boot, x=1.2, y=-1.0, s=.92); grab(wing, x=-1.6, y=.4, r=math.radians(88), s=.86, z=2.3)
@em
def hurry(): [grab(sword_, 16.5, 1.6, 'c9c4cc', c, x=s*6.4, y=-6.4, r=s*math.pi/4, s=.86, z=z) for s, c, z in ((1, '3f5a7a', 0), (-1, '8a3a2c', 1.3))]
@em
def quick(): b = brass(); turned(b, [(9.0, 0), (9.0, 1.6), (8.6, 2.3), (7.9, 2.5), (7.4, 2.0), (7.3, 1.5)], 0, -1.2); turned(par('dial', 'f6ecd2'), [(7.3, 1.62), (.1, 1.62)], 0, -1.2); dk = mat('dkk', '3a2820', None, rough=.6, edge=0, ao=0); [tube(dk, [(math.cos(T_*i/12)*6.6, -1.2+math.sin(T_*i/12)*6.6), (math.cos(T_*i/12)*(5.4 if i % 3 == 0 else 6.0), -1.2+math.sin(T_*i/12)*(5.4 if i % 3 == 0 else 6.0))], .26 if i % 3 == 0 else .16, 6, z=1.6) for i in range(12)]; tube(dk, [(0, -1.2), (2.6, 1.6)], lambda t: .42-.2*t, 8, z=1.9); tube(mat('rh', 'b4322c', None, rough=.4), [(0, -1.2), (-1.2, 4.3)], lambda t: .32-.16*t, 8, z=2.1); dome(b, 0, -1.2, .7, 1.8, .7); puff(b, ring_pts(3.0, 2.2, .6, 6, .5), .5, 1.8, .9, at=(0, 8.6)); ringf(b, 0, 10.6, 1.5, .38, 1.4, 1, 24)
@em
def brim():
    grab(bottle, '7f8fdc', 'f0f4ff', cork=False, s=.98, y=-1.2); ink = gls('231e58', None, 'a8a0ff'); puff(ink, [(x*.98, y*.98-1.2) for x, y in [(5.4, -1.0), (5.7, -5.2), (4.6, -7.2), (0, -7.8), (-4.6, -7.2), (-5.7, -5.2), (-5.4, -1.0), (-2.6, -1.5), (0, -.9), (2.6, -1.5)]], 2.4, 1.2, 1.4, area=.1)
    puff(ink, 'M8.2 4.4c.8-1.9 2.2-2.6 3.8-2.6s3.2.6 4 2.6c1.5.6 2 2 1.9 3.9-.1 1.7-.9 2-1.4 1-.3-.8-.7-1.2-1.2-.9-.6.4-.3 2.6-1.2 2.7-1 .1-.7-1.8-1.3-2.4-.6-.5-1.2.1-1.3 1.4-.1 1.8.3 3.5-.8 3.6-1.2.1-.8-2-1.1-3.5-.2-1-.7-1.2-1.2-.6-.7.8-.4 2.3-1.3 2.3-1.1 0-1-2-.7-3.6.3-1.6.8-3 1.8-3.9z', 2.7, 1.3, 1.3, k=1.0, at=(0, .6), area=.07); [dome(ink, x, y, r, 0, .5) for x, y, r in ((8.8, -8.6, 1.3), (-8.9, -9.2, .95), (10.6, -6.6, .5))]
@em
def flat(): m = iron('wgt', '565462'); puff(m, 'M8.4 8h7.2c.8 0 1.4.5 1.6 1.2l2.9 9.6c.4 1.4-.4 2.4-1.8 2.4H5.7c-1.4 0-2.2-1-1.8-2.4l2.9-9.6C7 8.5 7.6 8 8.4 8z', .2, 3.0, 2.2, k=1.05, at=(0, -.4)); ringf(m, 0, 6.4, 2.9, .85, 1.7, 1, 30); puff(brass(), star(3.0, .5), 3.0, .7, 1.0, at=(0, -3.4)); dk = mat('crk', '4a3628', None, rough=1, edge=0, ao=0); [tube(dk, [(s*8.6, -9.6), (s*9.8, -8.9), (s*10.6, -9.6), (s*11.4, -9.0)], lambda t: .34*(1-t*.8), 6, z=.1) for s in (-1, 1)]
@em
def tall(): tube(wod('7a4a2a'), [(-5.6, -11, .8), (-5.6, 9.2, .8)], .62, 10); puff(brass(), 'M12 1l1.9 4.2L12 8l-1.9-2.8z', .4, 1.6, 1.2, k=1.1, at=(-5.6, 2.0)); m = clo('a83a32'); puff(m, [(-5.0, 8.4), (0, 9.2), (5, 7.9), (10, 8.8), (7.6, 4.3), (10, -.4), (5, -1.3), (0, .1), (-5.0, -.7)], .8, .9, 2.0, bend=lambda x, y: .55*math.sin(x*.8), area=.1); puff(brass(), star(2.7, .48), 1.9, .6, .9, at=(1.4, 3.9)); [ringf(brass(), -5.6, y, .7, .22, .9, 1, 16) for y in (8.2, -.4)]
@em
def nimble(): grab(feather, 18, 3.6, x=-1.0, y=-9.6, r=-.12); w = mat('wnd', 'cfe4ea', None, rough=.5, edge=.3, light='ffffff', ao=.3); [tube(w, [(x0+(x1-x0)*t, y0+a*math.sin(t*2.6)-(0 if t < .7 else 0)) for t in [i/16 for i in range(17)]]+[(x1+math.cos(q)*r-0, y0+a*math.sin(2.6)+r+math.sin(q)*r) for q in [-math.pi/2+i*.42 for i in range(1, 11)]], lambda t: .42*math.sin(math.pi*min(1, t*.9+.08))**.6, 8, z=.5) for x0, x1, y0, a, r in ((-10.5, -5.4, 2.4, 1.0, 1.3), (-10.5, -6.6, -2.8, .8, 1.0), (3.2, 8.4, -4.6, .9, 1.2))]
@em
def crumbs(): turned(wod('a87040'), [(10, 0), (10, .8), (9.5, 1.3), (8.6, 1.2), (8.0, .8), (.1, .8)]); m = mat('bread', 'c07a34', 'skin' if 0 else 'cloth', .05, 0, k=.4, bump=.15, rough=.55, spec=.3, edge=.3, light='ffe0a0', ao=.7, ramp=((0, '8a4a1c'), (1.6, 'b56a28'), (3.6, 'd99a4e'), (6, 'e8b468'))); puff(m, 'M2.6 12.5C2.6 8 6 5 12 5s9.4 3 9.4 7.5S18 19 12 19 2.6 17 2.6 12.5z', 1.0, 3.6, 4.6, k=.86, rot=.35); c = mat('cutt', 'f6dfae', 'cloth', .1, 0, k=.5, rough=.9, edge=0, ao=.6); [grab(lambda: puff(c, leafshape(5.6, .8), 0, .35, .6, area=.08), x=(i-1)*3.3*math.cos(.35)+.2, y=(i-1)*3.3*math.sin(.35)+.2, r=1.25, z=4.55-.5*abs(i-1)) for i in range(3)]
@em
def hand(): m = lea('a8703c'); puff(m, 'M8.2 21.5l-.5-5.3C6 14.8 3.6 12.8 2.5 11.2c-.8-1.2.7-2.8 2.2-1.9l2.8 2L6.7 4.6c-.2-1.9 2.5-2.3 2.9-.4l1 5.2.3-6.6c.1-1.9 2.8-1.9 2.9 0l.2 6.6 1.2-5.3c.4-1.8 3-1.4 2.8.5l-.7 6.3 1.1-2.9c.7-1.7 3-1 2.6.8l-2 8-1.1 4.7z', .2, 1.9, 1.5, k=.98, at=(0, .6)); puff(lea('6e4224'), ring_pts(11.6, 4.0, 1.0, 6, .8), .4, 2.3, 1.4, at=(.6, -9.4)); [tube(thread(), [(-1.9+i*2.4, 1.6, 2.15), (-1.6+i*2.3, -2.4, 2.2)], .16, 6) for i in range(3)]; puff(lea('c8925a'), 'M12 9.5c3 0 4.5 1.5 4.5 3.8S15 17.4 12 17.4s-4.2-1.8-4.2-4.1S9 9.5 12 9.5z', 1.9, .6, 1.2, k=.72, at=(.4, -1.2))
@em
def gilt(): [coin(x, y, z, 'd9a441', 4.6) for x, y, z in ((-4.4, -3.6, 0), (4.6, -4.0, 0), (-3.9, -3.1, .55), (.2, -.4, .7), (4.9, -3.5, .55), (.5, .1, 1.25), (0, 4.4, .2), (.6, .6, 1.8))]
@em
def blanket(): puff(clo('4c6a92'), 'M4.3 13.2c2.4 1 4.8.8 7.7.6 2.9.2 5.3.4 7.7-.6 1.5 2.5 1.5 5.3 0 7.6-2.4-.8-4.8-.7-7.7-.5-2.9-.2-5.3-.3-7.7.5-1.5-2.3-1.5-5.1 0-7.6z', .2, 3.0, 3.6, k=1.1, at=(0, -.2)); [ringf(brass(), s*8.7, y, .4, .3, 1.4, 1, 12) for s in (-1, 1) for y in (-.6, -8.2)]; puff(mat('moon', 'f4d27a', 'metal', .09, 0, k=.5, bump=.2, rough=.4, spec=.5, metal=.2, edge=.5, light='fffbe0', ao=.5), 'M14.5 1.5A8.8 8.8 0 1 0 22 12.8 7 7 0 0 1 14.5 1.5z', 1.6, 1.7, 2.2, k=.78, at=(-1.2, 3.6)); puff(mat('moon', ''), star(1.9, .42), .6, 1.0, .8, at=(6.8, 7.4))
@em
def bang(): puff(fire('bf', ((0, 'a8261a'), (1.2, 'd8481e'), (2.8, 'f2862a'), (5, 'ffc858'))), star(11.2, .66, 9, 90), .1, 1.2, 2.4); puff(par('ex', 'fff4dc'), 'M9.6 3.2h4.8l-1 10.6h-2.8z', 1.2, 1.5, 1.2, k=1.0, at=(0, .3)); dome(par('ex', 'fff4dc'), 0, -5.3, 1.75, 1.2, .8)
@em
def spread(): droplet('8e1420', 'ffb8b0', 1.35, 0, -.6); droplet('8e1420', 'ffb8b0', .42, 7.4, -7.2); droplet('8e1420', 'ffb8b0', .34, -7.6, -6.2)
@em
def thorn():
    m = wod('5f4a2a'); n = 150; P = [(math.cos(T_*i/n)*(7.6+.55*math.sin(T_*i/n*5)), math.sin(T_*i/n)*(7.6+.55*math.sin(T_*i/n*5)), 1.1+.4*math.sin(T_*i/n*8)) for i in range(n)]; tube(m, P, .78, 9, closed=True); Q = [(math.cos(T_*i/n)*(7.6-.65*math.sin(T_*i/n*5+.4)), math.sin(T_*i/n)*(7.6-.65*math.sin(T_*i/n*5+.4)), 1.1-.4*math.sin(T_*i/n*8)+.3) for i in range(n)]; tube(wod('74592f'), Q, .6, 8, closed=True)
    for i in range(16): a = T_*i/16+.1; s = 1 if i % 2 else -1; r = 7.6+s*.4; tube(mat('thn', 'd8c49a', None, rough=.4, edge=.4), [(math.cos(a)*r, math.sin(a)*r, 1.4), (math.cos(a+.10)*(r+s*2.6), math.sin(a+.10)*(r+s*2.6), 1.7)], lambda t: .55*(1-t)+.03, 7)
    [leaf(math.cos(a)*8.6, math.sin(a)*8.6, a+1.2, 4.4, 1.3, '5f7a34', 0, 1.6) for a in (.7, 2.6, 4.5)]; puff(clo('a8323c'), star(2.9, .72, 6), .4, 2.0, 2.0); puff(clo('c04a50'), star(1.8, .75, 5), 2.0, 1.0, 1.4)
@em
def bleed(): flame(1.04, 0, -.2)
@em
def run(): g = mat('wv', '5aa8d8', None, rough=.15, spec=.8, edge=.6, light='f0fbff', ao=.3, emit=.22, ramp=((0, '2a6ca8'), (.8, '58a8dc'), (2, 'c8f0ff'))); [puff(g, [(math.cos(math.radians(a))*r+x, math.sin(math.radians(a))*r) for a in range(-62, 63, 4)]+[(math.cos(math.radians(a))*r*.86+x-r*.16-(1-abs(a)/62)*w*-.35, math.sin(math.radians(a))*r*.92) for a in range(58, -59, -4)], .2, 1.2, 1.3, area=.1) for r, x, w in ((10.6, -1.2, 2), (8.2, -4.6, 1.6), (6.0, -7.6, 1.2))]
@em
def press(): w = wod('a2653a'); b = wod('6e3f22', s=.08); puff(b, ring_pts(16.4, 6.0, 1.6, 8, 1), .3, 3.0, 1.5, at=(0, -7.0)); puff(w, 'M9.3 17V11.5C9.3 9.5 7 8.6 7 5.8 7 3 9.2 1.2 12 1.2S17 3 17 5.8c0 2.8-2.3 3.7-2.3 5.7V17z', .6, 3.4, 3.0, k=1.0, at=(0, .3)); puff(brass(), ring_pts(8.4, 1.5, .6, 6, .5), .6, 3.6, .7, at=(0, -4.2)); puff(gls('a8242a', None, 'ffb0a0'), ring_pts(15.6, 1.4, .6, 6, .6), .1, 1.4, .7, at=(0, -10.4))
@em
def popup(): [shard(sto(c, 'sk'+c), x, -8.4, w, H, h, l, i+3) for i, (x, w, H, h, l, c) in enumerate(((-6.4, 3.2, 11.5, 3.0, -1.6, '7f7d8a'), (6.6, 3.2, 13.0, 3.0, 1.8, '8b8996'), (0, 4.4, 19.0, 4.6, .4, '9a98a4')))]; [puff(mat('eth', '7a5434', 'stone', .1, 0, k=.9, bump=.6, rough=.9), [(x+math.cos(T_*i/14)*r*(1+.16*math.sin(i*2.1+x)), y+math.sin(T_*i/14)*r*.62*(1+.14*math.sin(i*1.7))) for i in range(14)], .2, 2.2, 1.6, area=.1) for x, y, r in ((-8.2, -8.8, 2.5), (-4.0, -9.4, 2.7), (.4, -9.6, 2.9), (4.6, -9.3, 2.7), (8.4, -8.7, 2.4))]; [shard(sto('8a8892'), x, y, r, r*1.7, r, 0, i) for i, (x, y, r) in enumerate(((-9.8, 5.4, .8), (9.4, 8.2, .8), (4.8, 9.4, .55), (-5.4, 8.6, .5)))]
@em
def crease(): puff(mat('cly', 'b08a5c', 'stone', .1, 0, k=.8, bump=.6, rough=.9, edge=.3, light='f0dcae', ao=.8), ring_pts(20, 20, 4.4, 10, 1.4, .5, 3), 0, 1.3, 1.6, area=.3); d = mat('prn', '5a3c24', 'stone', .1, 0, k=.9, bump=.6, rough=1, edge=0, ao=.4); puff(d, 'M12.3 1.8c3 0 4.4 2.8 4.2 6-.2 2.5-1.3 4.2-1.3 5.7H9.1c0-1.7-1.4-3.5-1.4-6.3 0-3.2 1.7-5.4 4.6-5.4z', 1.2, .22, .5, k=.92, rot=-.16, at=(.2, 0)); puff(d, 'M9.2 15.4h5.9c.6 3.6-.4 6.6-3 6.6s-3.5-3-2.9-6.6z', 1.2, .22, .5, k=.92, rot=-.16, at=(.2, 0)); c = mat('crk2', '4a3020', None, rough=1, edge=0, ao=0); [tube(c, P, lambda t: .26*(1.1-t), 6, z=1.32) for P in ([(4.6, 5), (6.4, 6.2), (7.2, 5.4), (9.2, 7)], [(-4.6, -4), (-6.2, -3.4), (-7.4, -5), (-9.2, -4.6)], [(4.6, -5), (6.2, -5), (7.4, -7.4), (9, -7)], [(-4.4, 5), (-6.4, 5.4), (-7.2, 7.4)])]
def hood(c='3c3a58', eye='ffd23a'): m = clo(c, light='b8b4e0'); puff(m, 'M12 1.5c5.5 0 8.5 4 8.5 9.5 0 3 .7 6.5 2.3 11.5H1.2C2.8 17.5 3.5 14 3.5 11 3.5 5.5 6.5 1.5 12 1.5z', .2, 3.0, 4.4, k=.98); puff(mat('blk', '14101e', None, rough=.9, edge=0, ao=0), 'M12 5.5c3.4 0 5.2 2.7 5.2 6.2S15.4 18 12 18s-5.2-2.8-5.2-6.3S8.6 5.5 12 5.5z', 2.6, 1.0, 1.0, k=1.0); e = mat('ey'+eye, eye, None, rough=.4, edge=0, ao=0, emit=2.2); [grab(lambda: puff(e, leafshape(3.0, .62), 0, .3, .5, area=.05), x=s*2.3, y=.6, r=s*.34, z=3.65) for s in (-1, 1)]; puff(brass(), star(1.6, .55, 4), 2.8, .8, .7, at=(0, -7.2))
@em
def shade(): hood()
@em
def doll():
    m = mat('stw', 'cfa556', 'wood', .2, 1.5, k=1.2, bump=.8, rough=.8, edge=.4, light='fff0b8', ao=.8); r_ = clo('a83a32'); puff(m, 'M9 9.5h6l1.8 9.8c-3 1.3-6.6 1.3-9.6 0z', .3, 2.4, 2.6, k=1.05); tube(m, [(-8.4, 1.2, 1.4), (-3.6, 2.4, 1.8), (0, 2.6, 1.9), (3.6, 2.4, 1.8), (8.4, 1.2, 1.4)], lambda t: 1.15, 12); puff(m, [(math.cos(T_*i/40)*4.0, math.sin(T_*i/40)*4.2+6.6) for i in range(40)], .4, 3.4, 3.6); [tube(r_, P, .34, 8, closed=True) for P in ([(math.cos(T_*i/24)*2.9, 3.0+math.sin(T_*i/24)*.5, 2.2+max(-.6, math.sin(T_*i/24+1.57))*1.3) for i in range(24)], [(math.cos(T_*i/24)*3.5, -1.6+math.sin(T_*i/24)*.4, 1.8+max(-.5, math.sin(T_*i/24+1.57))*1.4) for i in range(24)])]; e = mat('dk3', '2a1c18', None, rough=.4, edge=0, ao=0); [dome(e, s*1.5, 6.9, .55, 3.7, .5) for s in (-1, 1)]; tube(e, [(-1.2, 5.3), (0, 4.8), (1.2, 5.3)], .16, 6, z=3.75); tube(rop(), [(0, 10.6, 1.6), (1.4, 12.0, 1.8), (3.6, 11.4, 1.9), (5.0, 9.8, 1.9)], .32, 8); grab(flame, .22, x=5.6, y=9.6)
def rop(): return mat('rop', 'b8925a', 'cloth', .4, .6, k=1, bump=.8, rough=.85, edge=.4, light='f4e0b0', ao=.7)
@em
def twice():
    m = clo('b0884e', light='f8e4b8', bump=.7); puff(m, 'M12 7.2c2.3 0 3.6.3 4.8 1.4 2.7 2.5 4.4 6.1 4.4 9.2 0 3.2-2.2 4.6-9.2 4.6s-9.2-1.4-9.2-4.6c0-3.1 1.7-6.7 4.4-9.2C8.4 7.5 9.7 7.2 12 7.2z', .2, 4.0, 5.0, k=.98, at=(0, .2)); puff(m, 'M8.6 6.8C7.7 5.4 6.9 3.9 7.3 2.8c1.3-.6 2.3.3 3.2.2.7-.1 1-.9 1.7-.9s1 .8 1.7.9c.9.1 1.9-.8 3.1-.2.4 1.1-.4 2.6-1.3 4z', .5, 2.4, 1.8, k=1.05, at=(0, .4)); tube(rop(), [(math.cos(T_*i/24)*4.2, 4.6+math.sin(T_*i/24)*.5, 1.8+max(-.7, math.sin(T_*i/24+1.57))*1.5) for i in range(24)], .5, 9, closed=True)
    lf = '6a8a3a'; [leaf(x, y, a, 4.6, 1.3, lf, 0, 3.9) for x, y, a in ((-2.8, -3.6, 2.4), (2.6, -3.0, .5))]; [tube(wod('8a5a30'), [(x-2.6, -8.2+q, 4.0), (x+2.2, -6.6+q, 4.4)], .8, 10) for x, q in ((-1.4, 0), (1.2, 1.2))]
@em
def mason(): [puff(mat('brk%d' % i, c, 'stone', .12, i, k=.9, bump=.6, rough=.85, edge=.5, light='ffc8a0', ao=.8), ring_pts(9.4, 4.4, .7, 5, .8), .2, 2.4, 1.1, at=(x, y), rot=r) for i, (x, y, r, c) in enumerate(((-5.2, -7.4, 0, 'a8553a'), (5.0, -7.2, .02, 'b2603f'), (.1, -2.4, -.02, 'a04e36')))]; st = steel(); puff(st, [(-1.8, -4.8), (-4.6, 4.2), (0, 6.0), (4.6, 4.2), (1.8, -4.8), (0, -7.4)], 0, 1.0, 1.6).location = (3.4, 4.0, 2.6); bpy.context.collection.objects[-1].rotation_euler = (0, 0, -.7); tube(iron(), [(6.8, 8.0, 3.4), (8.0, 9.4, 3.6)], .5, 8); tube(wod('6e3f22'), [(7.8, 9.2, 3.6), (9.4, 11.0, 3.6), (10.6, 12.4-.8, 3.5)], lambda t: .95+.2*math.sin(t*3), 12)
@em
def stop(): puff(gls('b4242e', None, 'ffc0b0'), 'M9.3 9.2h5.4c.2 2 3.9 3.6 3.9 7.7 0 3.3-2.7 5.3-6.6 5.3s-6.6-2-6.6-5.3c0-4.1 3.7-5.7 3.9-7.7z', .2, 3.6, 4.0, k=1.05); puff(gls('d8e6ea', None, 'ffffff'), ring_pts(5.2, 5.4, .8, 6, .7), .4, 2.4, 2.0, at=(0, 4.6)); puff(brass(), ring_pts(7.0, 1.6, .7, 6, .5), .4, 2.8, .8, at=(0, 6.9)); puff(wod('c49a62'), ring_pts(4.2, 3.4, .7, 6, .6), .4, 2.3, 1.6, at=(0, 9.0)); dome(mat('shine', 'ffffff', None, rough=.2, edge=0, ao=0, emit=.5), -2.8, -3.0, .7, 3.3, .3, ry=1.5); tube(rop(), [(-3.2, 5.4, 2.0), (0, 5.0, 2.9), (3.2, 5.4, 2.0)], .34, 8)
@em
def orbit():
    for i in range(3): a = T_*i/3+.5; x, y = math.cos(a)*6.6, math.sin(a)*6.6; grab(lambda: (puff(par(), ring_pts(6.4, 7.8, .5, 5, .8, .1, i), 0, .6, .7, bend=lambda p, q: .06*p*p), [tube(mat('inkl', '5a4030', None, rough=.8, edge=0, ao=0), [(-1.9, 2.0-j*1.4), (1.9-(j == 2)*1.4, 2.0-j*1.4)], .16, 5, z=.95) for j in range(4)]), x=x, y=y, r=a-1.2, z=.6); P = [(math.cos(a+.75+t*.78)*7.4, math.sin(a+.75+t*.78)*7.4) for t in [j/10 for j in range(11)]]; tube(mat('orw', '6ab0dc', None, rough=.3, edge=.5, light='ffffff', emit=.2), P, lambda t: .12+.42*t, 8, z=.6)
    dome(mat('orc', 'bfe6ff', None, rough=.1, edge=.4, emit=.5), 0, 0, 2.0, .2, .9)
@em
def pals(): [tube(wod('6e4526', r=a), [(math.cos(a)*-8.4, math.sin(a)*-8.4-6.4+abs(math.sin(a))*0, 1.0+i*.5), (math.cos(a)*8.4, math.sin(a)*8.4-6.4, 1.0+i*.5)], 1.25, 12) for i, a in enumerate((.32, -.32))]; [puff(sto(), [(math.cos(T_*j/14)*r, math.sin(T_*j/14)*r*.8) for j in range(14)], 0, 1.8, 1.6, at=(x, y)) for x, y, r in ((-8.6, -9.8, 1.7), (-4.4, -10.8, 1.8), (.2, -11.0, 1.9), (4.8, -10.7, 1.7), (8.8, -9.6, 1.8))]; flame(.80, 0, 1.4)
def obook(c='7a3a2c'):  # an open book
    puff(lea(c), ring_pts(21.4, 14.6, 1.4, 6, 1), 0, .7, .8, at=(0, -.6)); m = par('pgw', 'f6ecd4', ramp=((0, 'c8a46c'), (1.0, 'ead8ae'), (3, 'f6ecd4'))); [puff(m, [(s*x, y) for x, y in [(0.15, -6.3), (4, -7.0), (9.6, -6.6), (9.8, 6.4), (4, 6.0), (0.15, 6.9)]], .6, .9, .9, bend=lambda x, y: 1.3*math.exp(-((abs(x)-3.6)/3.0)**2)-.9*math.exp(-abs(x)/.8), area=.15) for s in (-1, 1)]; k = mat('inkl', '5a4030', None, rough=.8, edge=0, ao=0); [tube(k, [(s*2.2, 4.2-j*1.7), (s*(8.4-(j % 3 == 2)*2.6), 4.0-j*1.7)], .17, 5, z=2.05) for s in (-1, 1) for j in range(6) if not (s > 0 and j < 3)]
@em
def flip():
    obook('5a3a6a'); V = []; F = []; n = 18; m = par('pgt', 'fdf6e6')  # one page on its way over
    for i in range(n+1):
        t = i/n; x = .1+t*6.8-1.2*t*t; z = 1.6+5.2*math.sin(t*1.9)*.9
        for j in range(9): v = j/8; V.append((x, -6.6+13.4*v+.5*math.sin(t*2)*(v-.5), z))
    for i in range(n):
        for j in range(8): q = i*9+j; F.append((q, q+9, q+10, q+1))
    o = obj('pt', V, F, m); s_ = o.modifiers.new('s', 'SOLIDIFY'); s_.thickness = .15; w = mat('wnd', 'cfe4ea', None, rough=.5, edge=.3, light='ffffff', ao=.3, emit=.2); [tube(w, [(-6+t*9, 8.6+q+2.2*math.sin(t*2.6)) for t in [i/14 for i in range(15)]], lambda t: .4*math.sin(math.pi*min(1, t*.9+.08))**.6, 8, z=1) for q in (0, 1.7)]
