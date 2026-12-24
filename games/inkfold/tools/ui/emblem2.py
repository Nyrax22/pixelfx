# The rest of the relief pictures: golden verses, charms, armour, treasures.  python emblem2.py <name> ... | all | all 1/4
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from emblem import *
from table import lens, stone
R_ = random.Random(3)
dark = lambda c='1a1420', k=None, **o: mat(k or 'dk'+c, c, None, **{**dict(rough=.8, edge=0, ao=0), **o})
def flipx(objs):
    for q in objs: q.scale[0] *= -1; q.location[0] *= -1; q.rotation_euler[2] *= -1
def grabm(fn, *a, **k):  # the same thing twice, right and mirrored left
    grab(fn, *a, **k); b = set(bpy.data.objects); grab(fn, *a, **k); flipx([o for o in bpy.data.objects if o not in b and o.type == 'MESH'])
def ell(rx, ry, n=48, a=0): return [(math.cos(T_*i/n)*rx*math.cos(a)-math.sin(T_*i/n)*ry*math.sin(a), math.cos(T_*i/n)*rx*math.sin(a)+math.sin(T_*i/n)*ry*math.cos(a)) for i in range(n)]
def cloud(m, x, y, s, z=.2): puff(m, 'M6.5 12C3.6 12 2 10.2 2 8.2 2 6.2 3.6 4.8 5.4 4.7 6.2 2.8 8 1.8 10 2c2-1.2 5.4-.8 6.6 1.6 3-.4 5.4 1.6 5.4 4.2 0 2.4-2 4.2-4.6 4.2z', z, 2.8*s, 3.6*s, k=s, at=(x, y))
@em
def climax():
    for s, c in ((-1, 'a8383a'), (1, 'a8383a')): m = clo(c); puff(m, [(s*1.2, 1.5), (s*4.6, 11), (s*8.4, 11), (s*4.6, .6)], .2, .7, .9, area=.12); puff(clo('ecd8a8'), [(s*2.5, 2.6), (s*5.8, 11), (s*7.0, 11), (s*3.6, 2.0)], .7, .55, .6, area=.1)
    b = brass(); turned(b, [(7.4, .8), (7.4, 2.2), (7.0, 2.8), (6.4, 3.0), (5.9, 2.7), (5.7, 2.3), (.1, 2.3)], 0, -3.6); puff(b, star(4.9, .5), 2.3, 1.2, 2.0, at=(0, -3.6), area=.08, pw=1.2); [leaf_(b, math.cos(a)*7.1, -3.6+math.sin(a)*7.1, 2.4, a+s*1.7, 2.8, .8, .1*s) for s in (-1, 1) for a in [math.radians(270+s*(16+i*17)) for i in range(6)]]; gem(0, -3.6, 3.2, 1.3, 'd83a50', 'ffc8b8')
@em
def feast():
    w = wod('8a5a34'); turned(w, [(10.6, 0), (10.6, .9), (10, 1.4), (9, 1.3), (8.4, .8), (.1, .8)]); [grab(lambda: leaf(0, 0, 0, 7, 2.0, c, l), x=x, y=y, r=r, z=1.0) for x, y, r, c, l in ((-6.6, 3.2, 2.2, '6f9440', 0), (-7.4, -1.4, 3.4, '5f8438', 0), (-4.2, 6.6, 1.5, '7aa048', 0))]
    m = mat('roast', 'a85a26', 'leather', .05, 0, k=.5, bump=.25, rough=.28, spec=.6, edge=0, light='ffd090', ao=.5, ramp=((0, '5e2a10'), (1.4, '8e441a'), (3, 'b8682c'), (4.8, 'd48a44'), (7, 'e2a45c'))); b = par('bone', 'f4e8cc'); tube(b, [(3.4, -3.6, 2.2), (8.2, -8.0, 1.8)], 1.15, 12); [dome(b, x, y, 1.5, 1.0, 1.1) for x, y in ((8.0, -9.6), (9.8, -7.8))]; puff(m, 'M10.2 4.4c4.6-1.8 9.4 1 9.9 5.3.4 3.6-1.5 5.3-3.7 7.3-1.7 1.5-2.6 3-4.4 3-2.6 0-3.1-2.3-5.2-4.6C3.6 12 4.8 6.6 10.2 4.4z', 1.0, 4.4, 5.4, k=1.02, rot=.55, at=(-1.4, 1.8)); s = mat('steam', 'fff6e4', None, rough=.7, edge=0, ao=0, emit=.3); [tube(s, [(x+math.sin(t*5)*.7, 5.6+t*5.6) for t in [i/12 for i in range(13)]], lambda t: .34*math.sin(math.pi*min(1, t*.9+.08)), 8, z=5.4) for x in (0, 3.4)]
@em
def second():
    grabm(wing, 'fbf0d4', 'ecd6a0', x=2.6, y=-3.2, r=-.10, s=1.0); b = brass(); g = mat('hrt', 'ffd86a', None, rough=.12, spec=.9, edge=.5, light='ffffff', ao=.3, emit=.55, ramp=((0, 'c87a1a'), (1.2, 'f0b03a'), (3, 'ffe48a'))); puff(b, [(x*.62, y*.62-2.0) for x, y in heartp(1.0)], 1.6, 1.6, 1.6); puff(g, [(x*.47, y*.47-1.9) for x, y in heartp(1.0)], 2.9, 1.6, 2.6, area=.08); [puff(g, star(r, .3, 4), 1.2, .5, .5, at=(x, y), area=.05) for x, y, r in ((0, 8.8, 2.0), (-3.6, 7.0, 1.1), (3.8, 6.6, 1.0))]
@em
def bolt():
    c = mat('cld', '5a6a8e', 'cloth', .05, 0, k=.4, bump=.2, rough=.8, edge=.3, light='dce8ff', ao=.7, ramp=((0, '3a4668'), (1.6, '586a92'), (4, '8a9cc0'))); cloud(c, 0, 2.4, 1.05); g = mat('blt', 'ffd23a', None, rough=.3, spec=.5, edge=0, ao=.15, ramp=((0, 'e88a12'), (.6, 'ffc02c'), (1.4, 'ffe678'), (2.4, 'fffbd8')), emit=.75); puff(g, 'M13.8 3.5 6.4 13.6h4.5l-1.7 9.4L17.8 11.4h-4.9z', 2.9, 1.6, 1.6, k=1.05, at=(0, .4), area=.08); [puff(g, 'M13.8 3.5 6.4 13.6h4.5l-1.7 9.4L17.8 11.4h-4.9z', .3, .8, .8, k=k, at=(x, y), rot=r, area=.03) for x, y, k, r in ((-7.4, -5.6, .42, -.25), (7.6, -5.0, .40, .25))]
@em
def type_():
    f = fire(); [puff(f, [(x*k*math.cos(a)-y*k*math.sin(a)+ox, x*k*math.sin(a)+y*k*math.cos(a)+oy) for x, y in [(-3.4, 0), (-2.4, 5), (-3.0, 9), (-.6, 7), (.4, 12), (1.8, 7.4), (3.4, 9.4), (3.0, 4), (3.4, 0)]], .2+z, 1.6, 2.4, area=.12) for k, a, ox, oy, z in ((1.15, -.75, -.6, 0, 0), (.8, -.75, .4, -.6, 1.2))]
    c, s = math.cos(-.75), math.sin(-.75); m = iron('sort', '7a7c8a', metal=.7, rough=.3); puff(m, ring_pts(10.6, 11.6, .9, 5, .7), 1.0, 3.2, .9, at=(-3.4, -3.6), rot=-.75, pw=1.4); puff(steel('stl', 'dfe4ec'), 'M10.2 3h3.6l5.4 18h-3.8l-1.1-3.9H9.5L8.4 21H4.8zM11.9 7.2 10.3 13.9h3.4z', 4.1, 1.0, .8, k=.42, at=(-3.4, -3.6), rot=-.75, area=.05, pw=1.3); [dome(fire(), x, y, r, 0, .8) for x, y, r in ((8.8, -1.2, .7), (-1.0, 9.0, .6), (10.2, 3.6, .45), (5.0, -4.8, .5))]
@em
def echo():
    b = brass(); P = [(7.4*math.cos(t)-.6, 6.6*math.sin(t)+.4, 1.6+.5*math.sin(t)) for t in [math.radians(152+i*9.2) for i in range(27)]]; tube(b, P, lambda t: .62+2.9*max(0, t-.18)**2.0+.35*t, 18); e = Vector(P[-1]); d = (Vector(P[-1])-Vector(P[-3])).normalized(); tube(b, [tuple(e+d*q) for q in (-.2, .5, 1.1, 1.5)], lambda t: 3.0+1.2*t**2, 22); tube(dark('3a2010'), [tuple(e+d*q) for q in (1.42, 1.56)], 3.5, 20); [tube(lea('7a3a24'), [(P[i][0], P[i][1], P[i][2]) for i in (q, q+1, q+2)], lambda t, q=q: .62+2.9*max(0, (q+1)/26-.18)**2.0+.35*(q+1)/26+.22, 16) for q in (5, 14)]; tube(rop(), [(P[6][0], P[6][1], 2.2), (-2.4, -1.2, 1.2), (1.2, -1.8, 1.2), (P[15][0], P[15][1], 2.4)], .28, 8)
    w = mat('snd', 'ffe9a8', None, rough=.4, edge=.4, light='ffffff', ao=.2, emit=.35); [tube(w, [(P[-1][0]+math.cos(a)*r*.86-1.4, P[-1][1]+math.sin(a)*r+1.8) for a in [math.radians(58+i*6) for i in range(12)]], lambda t: .5*math.sin(math.pi*min(1, t*.94+.03))**.5, 8, z=.6) for r in (4.0, 6.4)]
def crown_(vel='8e2434', gems=('d83a50', '3a86d8', 'd83a50'), k=1.0):
    b = brass(); puff(clo(vel), 'M5 9.5C7 6.5 9 5.5 12 5.5s5 1 7 4l-1 8H6z', .2, 2.0, 3.0, k=k*1.02, at=(0, .2)); puff(b, 'M1.8 7.6l4.9 4.3L12 3.4l5.3 8.5 4.9-4.3-2.2 12H4z', 1.4, 1.8, 1.7, k=k, at=(0, 0), area=.1, pw=1.4); puff(b, [(x, y) for x, y in ring_pts(17.0*k, 3.2*k, 1.0, 6, .7)], 1.8, 2.3, 1.2, at=(0, -7.4*k)); [gem(x*k, y*k, 2.9, r*k, c, 'ffffff') for x, y, r, c in ((-10.2, 4.8, 1.35, gems[1]), (0, 9.2, 1.6, gems[0]), (10.2, 4.8, 1.35, gems[1]))]; [gem(x*k, -7.4*k, 3.8, r*k, c, 'ffffff') for x, r, c in ((-5.4, .95, gems[1]), (0, 1.35, gems[0]), (5.4, .95, gems[1]))]; [dome(b, x*k, -7.4*k, .42*k, 3.8, .8) for x in (-7.4, -2.8, 2.8, 7.4)]
@em
def capital(): crown_()
@em
def thin():
    def d_(): g = gls('dbeef6', None, 'ffffff', rough=.05, emit=.12); blade(15.0, 1.7, g, 4.6, .6, 1.0); hilt('c4ccd6', 'a8323a', 3.0, 4.4); [tube(mat('crkk', '7ab0d0', None, rough=.2, emit=.3), P, .09, 5, z=1.62) for P in ([(-1.4, 6.2), (-.3, 7.1), (.2, 6.4), (1.4, 7.8)], [(.2, 6.4), (.7, 4.6), (1.3, 4.0)], [(-.3, 7.1), (-.6, 9.0)])]
    grab(d_, x=-4.6, y=-5.0, r=-math.pi/4, s=1.02); g = gls('dbeef6', None, 'ffffff', rough=.05, emit=.12); [puff(g, [(x+math.cos(a+q)*r*w, y+math.sin(a+q)*r*w) for q, w in ((0, 1.5), (2.1, .8), (3.9, .9))], .2, .6, .5, area=.04) for x, y, r, a in ((8.6, -1.2, 1.3, .4), (2.2, 9.6, 1.2, 1.9), (9.6, 3.2, .8, 2.6), (-1.0, 6.8, .8, .9), (5.0, -3.4, .9, 3.0))]
@em
def last():
    b = mat('skl', 'eadfc6', 'stone', .05, 0, k=.5, bump=.3, rough=.6, edge=0, ao=.7, spec=.3, ramp=((0, '8a7050'), (1.2, 'c8b48c'), (3.2, 'e8dcc0'), (6, 'f6efdc'))); puff(b, 'M12 1.2c5.9 0 9.6 3.9 9.6 8.9 0 3.1-1.5 5.2-3.4 6.2l-.4 3.3c-.1 1.1-.9 1.7-1.9 1.7H8.1c-1 0-1.8-.6-1.9-1.7l-.4-3.3C3.9 15.3 2.4 13.2 2.4 10.1 2.4 5.1 6.1 1.2 12 1.2z', .2, 4.0, 5.0, k=1.0, at=(0, 0)); k = dark('1c1018'); [puff(k, ell(2.6, 2.3, 30, s*-.25), 3.6, .75, .3, at=(s*3.9, .6), area=.06) for s in (-1, 1)]; e = mat('eyr', 'e8431a', None, rough=.4, edge=0, ao=0, emit=.35); [dome(e, s*3.9, .4, .85, 4.3, .4) for s in (-1, 1)]; puff(k, [(0, -1.8), (1.2, -4.2), (0, -3.7), (-1.2, -4.2)], 3.6, .75, .25, area=.04); [tube(k, [(x, -6.0), (x*1.02, -8.6)], .2, 6, z=2.9) for x in (-3.6, -1.8, 0, 1.8, 3.6)]; tube(k, [(-5.0, -6.1), (0, -6.6), (5.0, -6.1)], .16, 6, z=3.3); tube(dark('5e4a36'), [(3.2, 9.2, 3.2), (2.2, 7.6, 4.0), (3.4, 6.4, 4.0), (2.6, 4.6, 4.2)], .13, 5)
@em
def refund():
    puff(par(), ring_pts(20.5, 20.5, .8, 6, 1.2, .18, 4), .1, .7, .8, area=.3, bend=lambda x, y: .010*(x*x*.6+y*y*.4)); i = mat('enso', '1e1a2e', 'wood', .10, 0, k=.6, bump=.3, rough=.25, spec=.6, edge=.2, light='8a90c8', ao=.2); n = 90; tube_ = [(math.cos(a)*(6.7+.25*math.sin(a*3)), math.sin(a)*(6.4+.2*math.sin(a*2+1))) for a in [math.radians(115-i_*3.72) for i_ in range(n)]]
    V = []; F = []
    for j, (x, y) in enumerate(tube_): t = j/(n-1); a = math.radians(115-j*3.72); w = (.35+1.15*math.sin(math.pi*min(1, t*.8+.16))**.7)*(1-.55*t**4); [V.append((x+math.cos(a)*q*w, y+math.sin(a)*q*w, 1.0+.010*(x*x*.6+y*y*.4)+.24*(1-q*q))) for q in (-1, -.5, 0, .5, 1)]
    for j in range(n-1):
        for q in range(4): a = j*5+q; F.append((a, a+5, a+6, a+1))
    obj('en', V, F, i); [dome(i, x, y, r, 1.2, .25) for x, y, r in ((-4.0, 8.4, .5), (-5.6, 7.4, .3), (7.6, -6.8, .35))]; grab(feather, 11.5, 2.2, x=2.2, y=-3.8, r=-.7, z=1.0); tube(brass(), [(1.4, -4.8, 1.2), (2.4, -3.6, 1.6), (3.2, -2.6, 1.8)], lambda t: .08+.34*t, 8)
@em
def greed():
    m = lea('8a4a28', light='f0b080'); [coin(x, y, z, 'e0a93c', 2.9) for x, y, z in ((-2.4, 4.8, 2.0), (2.6, 5.2, 2.0), (.2, 6.8, 1.6), (0, 4.2, 2.8), (-4.4, 3.4, 1.8), (4.6, 3.6, 1.8))]; gem(.2, 7.6, 2.8, 1.5, 'd83a50', 'ffc8b8'); puff(m, 'M6 9.5h12c2.6 2.6 4 5.7 4 8.3 0 3.6-3.4 4.8-10 4.8S2 21.4 2 17.8c0-2.6 1.4-5.7 4-8.3z', .3, 4.4, 5.0, k=.98, at=(0, .4)); tube(m, [(-6.4, 3.2, 2.6), (-3, 2.4, 3.9), (0, 2.2, 4.2), (3, 2.4, 3.9), (6.4, 3.2, 2.6)], .75, 10); tube(rop(), [(-7.0, 1.2, 2.2), (-3, .5, 4.0), (0, .3, 4.4), (3, .5, 4.0), (7.0, 1.2, 2.2)], .42, 8); puff(brass(), star(2.6, .5), 4.6, .8, 1.0, at=(0, -4.6)); [coin(x, y, .1, 'e0a93c', 2.6) for x, y in ((-9.0, -8.8), (8.8, -9.2))]; coin(6.4, -10.0, .5, 'e0a93c', 2.4)
@em
def ghost():
    m = mat('gpg', 'dcecf4', 'paper', .06, .3, k=.4, bump=.2, rough=.6, edge=0, ao=.4, emit=.22, ramp=((0, '4a90c0'), (.8, '9ccbe4'), (2.4, 'e2f2f8'))); puff(m, [(-8.4, 9.4), (2.6, 9.8), (3.2, 7.6), (1.4, 6.6), (3.6, 4.8), (2.0, 3.0), (4.4, 1.6), (2.4, -.4), (4.8, -2.4), (3.0, -4.2), (5.0, -6.0), (4.0, -9.6), (-8.0, -9.4)], .4, .8, .9, area=.14, bend=lambda x, y: .012*(x+2)**2); k = dark('5a86a4'); [tube(k, [(-6.4, 6.6-j*2.5), (.6+(j % 2)*.9, 6.6-j*2.5)], .2, 6, z=1.5) for j in range(6)]; [puff(m, [(x+math.cos(a+q)*r*w, y+math.sin(a+q)*r*w) for q, w in ((0, 1.2), (1.4, .9), (2.8, 1.1), (4.6, .8))], .3+r*.3, .6, .5, area=.05) for x, y, r, a in ((6.2, 7.4, 1.4, .4), (6.6, 2.8, 1.5, 1.6), (7.6, -1.2, 1.2, 2.2), (7.0, -5.0, 1.3, .8), (9.4, 5.2, .9, 1.0), (9.8, .8, .8, .3), (10.2, -3.6, .7, 2.4), (8.8, -8.0, .8, 1.9), (10.8, 8.2, .6, .2), (11.2, -.8, .45, .9))]
# ---- charms
@em
def pin(): b = brass(); ringf(b, 0, -2.4, 6.6, 1.15, 1.3, 1, 72); ringf(b, 0, -2.4, 6.6, .45, 2.35, 1, 72); turned(b, [(4.4, 1.0), (4.3, 2.6), (3.6, 3.2), (3.2, 3.2)], 0, 5.6); gem(0, 5.6, 2.8, 3.3, 'c8323c', 'ffc0b0', 1.1); [dome(b, math.cos(a)*3.9, 5.6+math.sin(a)*3.9, .55, 2.9, .9) for a in [T_*i/6+.52 for i in range(6)]]
@em
def clip(): s = steel(); tube(s, [(x, y) for x, y in [(-2.8, -3.0)]+[(-2.8, 5.0)]+arc(0, 5.6, 2.8, 180, 0, 12)+[(2.8, -5.6)]+arc(-1.0+.0, -5.8, 3.8, 0, -180, 14)+[(-4.8, 6.6)]+arc(-.0, 7.0, 4.8, 180, 0, 14)[:-1]+[(4.8, 6.6), (4.8, -2.0)]], .72, 12, z=1.4); ringf(brass(), .2, -10.0, .9, .26, 1.4, 1, 18); dome(mat('prl', 'f4ecec', None, rough=.12, spec=.8, edge=.4, light='ffffff', ao=.3), 7.6, -7.4, 2.7, .6, 1.0); dome(brass(), 7.6, -4.4, .9, 1.2, .8); tube(brass(), [(4.9, -2.2, 1.4), (6.0, -3.0, 1.5), (7.4, -4.0, 1.8)], .25, 7)
@em
def bell(): b = brass(); puff(b, 'M12 4.5c4.1 0 5.9 2.9 6.3 7 .3 3 .9 4.8 2.7 6.6H3c1.8-1.8 2.4-3.6 2.7-6.6.4-4.1 2.2-7 6.3-7z', .3, 3.6, 4.6, k=1.0, at=(0, -.8)); tube(b, [(-9.4, -7.2, 1.0), (-5, -7.6, 2.9), (0, -7.7, 3.7), (5, -7.6, 2.9), (9.4, -7.2, 1.0)], .72, 10); dome(iron(), 0, -9.4, 1.7, .6, 1.0); tube(b, [(-4.6, 1.0, 3.0), (0, .8, 4.1), (4.6, 1.0, 3.0)], .26, 7); r = clo('b43c3c'); [puff(r, [(0, 7.6), (s*4.6, 11.0), (s*7.6, 9.4), (s*7.0, 5.4), (s*4.0, 5.4)], .8, 1.8, 1.8, area=.1) for s in (-1, 1)]; [puff(r, [(s*.4, 6.8), (s*2.4, 3.0), (s*5.2, 2.4), (s*3.4, 5.6)], 2.2, .9, 1.0, area=.08) for s in (-1, 1)]; dome(r, 0, 7.3, 1.7, 1.6, .8)
@em
def well(): grab(bottle, '302a78', 'c0c8ff', s=.80, y=-1.6); tube(rop(), [(-2.6, 5.2, 2.2), (-6.8, 8.6, 1.0), (-3, 11.2, .8), (3, 11.2, .8), (6.8, 8.6, 1.0), (2.6, 5.2, 2.2)], .3, 8); puff(par(), ring_pts(6.2, 4.4, .5, 5, .7, .1, 2), 2.6, .7, .6, at=(0, -3.4)); droplet('302a78', 'c0c8ff', .28, 0, -3.5); [setattr(o, 'location', (o.location.x, o.location.y, 3.3)) for o in list(bpy.context.collection.objects)[-2:]]
@em
def lens_(): grab(lens, 0, 0, -math.pi/4, 6.2, x=-1.8, y=2.0, s=1.0); [ringf(brass(), -1.8+math.cos(2.36+i*.0)*(7.4+i*1.5), 2.0+math.sin(2.36)*(7.4+i*1.5), .85, .24, 1.0, 1, 16) for i in range(3)]; tube(mat('glnt', 'ffffff', None, rough=.2, edge=0, ao=0, emit=.6), [(-1.8+math.cos(a)*4.2, 2.0+math.sin(a)*4.2) for a in [math.radians(110+i*7) for i in range(9)]], lambda t: .34*math.sin(math.pi*min(1, t*.9+.08)), 8, z=1.6)
@em
def rule(): m = mat('jade', '5f9a68', 'stone', .05, 0, k=.4, bump=.12, rough=.14, spec=.8, edge=.5, light='e4ffd8', ao=.5); puff(m, [[(-9.2, -8.6), (9.4, -8.6), (-9.2, 9.6)], [(-5.6, -5.2), (1.2, -5.2), (-5.6, 1.6)]], .3, 1.7, 1.0, area=.12, pw=1.4); k = dark('dff2d0'); [tube(k, [(-7.4+i*1.35, -8.0), (-7.4+i*1.35, -6.9 if i % 2 else -6.3)], .13, 5, z=2.0) for i in range(11)]; ringf(brass(), -7.6, 5.6, .9, .3, 2.0, 1, 18); tube(rop(), [(-7.6, 6.4, 1.8), (-6.4, 9.8, 1.2), (-2.4, 11.2, .8), (2.0, 9.4, .8), (3.6, 6.2, .8)], .32, 8); dome(gls('c8323c', None, 'ffc0b0'), 3.8, 5.2, 1.5, .3, .9); [puff(clo('b43c3c'), [(3.4+i*.7, 4.2), (2.8+i*.9, .8), (3.4+i*.9, .8), (3.9+i*.7, 4.2)], .4, .4, .3, area=.05) for i in range(2)]
@em
def stamp_():
    W, H = 16.6, 19.6; P = []; nx, ny = 9, 11
    for (x0, y0, x1, y1, n) in ((-W/2, -H/2, W/2, -H/2, nx), (W/2, -H/2, W/2, H/2, ny), (W/2, H/2, -W/2, H/2, nx), (-W/2, H/2, -W/2, -H/2, ny)):
        for i in range(n*4): t = i/(n*4); d = .55*max(0, math.sin(t*n*T_))*1.2; nxv, nyv = (y1-y0), -(x1-x0); l = math.hypot(nxv, nyv); P.append((x0+(x1-x0)*t-nxv/l*d, y0+(y1-y0)*t-nyv/l*d))
    puff(par(), P, .2, 1.0, .9, area=.2); plate(clo('b8553a'), 12.6, 15.4, .5, 1.1, 1.45, .12); puff(clo('e8b868'), ell(3.0, 3.0), 1.4, .5, .8, at=(2.4, 3.6)); puff(clo('4a6a7a'), [(-6.0, -5.0), (-2.4, 2.4), (0, -.8), (2.0, 1.6), (6.0, -5.0)], 1.45, .8, 1.2, area=.12, pw=1.3); puff(par(), [(-3.5, .1), (-2.4, 2.4), (-1.2, .9), (-2.0, -.4), (-2.8, .4)], 2.1, .4, .4, area=.05); puff(clo('6f8a4a'), [(-6.1, -7.5), (-6.1, -4.4), (-2, -5.4), (2, -4.6), (6.1, -5.6), (6.1, -7.5)], 1.6, .7, 1.0, area=.12); puff(gls('a8242a', None, 'ffb0a0'), ell(3.4, 3.2, 40), 1.9, 1.1, 1.2, at=(5.6, -7.6)); puff(gls('a8242a', None, 'ffb0a0'), star(2.0, .5), 2.9, .4, .5, at=(5.6, -7.6), area=.05)
@em
def hour(): w = wod('8a5a34'); b = brass(); [puff(w, ring_pts(17, 2.8, 1.1, 6, .8), .4, 3.0, 1.3, at=(0, y)) for y in (9.0, -9.0)]; [tube(b, [(s*6.9, -8, 1.4), (s*6.9, 8, 1.4)], .62, 10) for s in (-1, 1)]; [dome(b, s*6.9, y, .95, 1.3, .7) for s in (-1, 1) for y in (0, 4.2, -4.2)]; g = gls('cfe2ea', None, 'ffffff'); [puff(g, [(s*x, s*y) for x, y in [(.45, .1), (4.9, 4.4), (5.0, 7.7), (-5.0, 7.7), (-4.9, 4.4), (-.45, .1)]], .4, 2.6, 2.6, area=.1) for s in (1, -1)]; d = mat('snd2', 'e2b458', 'stone', .1, 0, k=.6, bump=.4, rough=.9, edge=.3, light='fff0c0', ao=.6); puff(d, [(.35, .6), (3.4, 3.8), (-3.4, 3.8), (-.35, .6)], 1.6, 1.8, 2.0, area=.08); puff(d, [(-4.4, -7.4), (4.4, -7.4), (3.6, -5.6), (0, -3.6), (-3.6, -5.6)], 1.6, 1.8, 2.0, area=.08); tube(d, [(0, .8), (0, -3.8)], .22, 6, z=2.9)
@em
def plume(): grab(feather, 20, 4.0, ('faf6ee', 'e8e2d6'), x=-4.6, y=-8.6, r=-.5); b = clo('26242e', light='9a9ab8'); grab(lambda: puff(b, [(1.0, 14.4), (3.2, 15.2), (2.6, 18), (.5, 20.3), (-.9, 18.6), (-1.2, 15.4)], .7, .85, 1.0, area=.08), x=-4.6, y=-8.6, r=-.5); grab(lambda: (ringf(brass(), 0, 1.6, .7, .25, 1.0, 1, 14), [dome(gls('c8323c', None, 'ffc0b0'), -.9+i*.9, 2.6-abs(i-1)*.5, .55, .9, .9) for i in range(3)]), x=-4.6, y=-8.6, r=-.5)
# ---- armour
TORSO = 'M7.6 2.6C9 4.6 10.4 5.2 12 5.2s3-.6 4.4-2.6l4.8 1.8c1.2.5 1.8 1.4 1.8 2.6v4.6l-3.8 1.2v8.6c-4.6 1.4-9.8 1.4-14.4 0v-8.6L1 11.6V7c0-1.2.6-2.1 1.8-2.6z'
CAPE = 'M8.4 2.2h7.2c.6 1.8 1.8 2.8 3.4 3.4 1.4 4.4 2.6 10 3 15.6-1.6 1.4-3.4.2-5 1-1.8.9-3.4-.4-5 .2-1.6-.6-3.2.9-5 .2-1.6-.8-3.4.4-5-1C2.4 15.6 3.6 10 5 5.6 6.6 5 7.8 4 8.4 2.2z'
def torso(m, h=3.4): puff(dark('241812'), 'M8 2.8c1.3 1.7 2.6 2.2 4 2.2s2.7-.5 4-2.2l-1-1.2H9z', .2, 1.2, 1.0); puff(m, TORSO, .3, h, 3.6, area=.14)
def pauldron(m, x, y, r, b=None): [dome(m, s*x, y, r, 2.2, .72, ry=r*.86) for s in (-1, 1)]; b and [tube(b, [(s*x+math.cos(a)*r*.98, y+math.sin(a)*r*.86, 2.5) for a in [T_*i/30 for i in range(30)]], .3, 7, closed=True) for s in (-1, 1)]
def belt(m, b, y=-5.4, w=13.6): puff(m, ring_pts(w, 2.3, .5, 5, .6), 2.0, 2.2, 1.0, at=(0, y)); puff(b, [ring_pts(4.0, 3.2, .7, 5, .5), ring_pts(1.9, 1.3, .3, 4, .4)], 3.8, .9, .6, at=(0, y), area=.05)
def cape(m, h=2.6, f=.55): puff(m, CAPE, .3, h, 3.6, area=.1, bend=lambda x, y: f*math.cos(x*1.55)*max(0, min(1, (8-y)/9)))
@em
def coat1(): m = lea('a8743f', light='f4d8a4'); torso(m); [tube(lea('7a5028'), [(-6.6+abs(y)*.0, y, 2.4), (-3, y-.35, 3.7), (0, y-.5, 3.9), (3, y-.35, 3.7), (6.6, y, 2.4)], .3, 7) for y in (1.8, -1.2, -4.2)]; pauldron(lea('946232'), 8.2, 5.2, 3.0); r = rop(); [tube(r, [(-1.3, 5.2-i*1.9, 3.7), (1.3, 4.2-i*1.9, 4.0)], .24, 6) for i in range(3)]; [tube(r, [(1.3, 5.2-i*1.9, 3.7), (-1.3, 4.2-i*1.9, 4.0)], .24, 6) for i in range(3)]; belt(lea('5e3a20'), brass(), -7.0)
@em
def coat2(): m = clo('a8453a'); torso(m); puff(clo('8a3530'), [(-.5, 6.2), (.5, 6.2), (.9, -9.8), (-.9, -9.8)], 3.2, .6, .5, area=.08); b = brass(); [dome(b, s*2.3, y, .62, 3.6, .7) for s in (-1, 1) for y in (3.2, .4, -2.4)]; [puff(clo('e8d4a4'), [(s*.6, 6.9), (s*4.2, 9.6), (s*6.0, 7.2), (s*2.0, 3.4)], 2.6, 1.3, 1.1, area=.08) for s in (-1, 1)]; belt(lea('4a2c1a'), b, -5.8); [puff(clo('e8d4a4'), ring_pts(4.2, 1.8, .6, 5, .6), 1.4, 1.6, .8, at=(s*9.0, .9), rot=s*.3) for s in (-1, 1)]
@em
def coat3(): m = steel('blu', '4a74a6', metal=.55, light='d8ecff'); torso(m, 3.8); b = brass(); pauldron(m, 8.4, 5.4, 3.3, b); tube(b, [(0, 6.2, 3.6), (0, -8.8, 3.9)], .34, 7); [tube(b, [(s*.2, .4, 4.2), (s*3.4, 1.6, 3.9), (s*6.6, .6, 2.4)], .3, 7) for s in (-1, 1)]; puff(b, 'M12 3l6.5 2.6v5.4c0 4.6-2.7 7.6-6.5 9.6-3.8-2-6.5-5-6.5-9.6V5.6z', 3.9, 1.0, 1.4, k=.34, at=(0, 2.6), area=.05); belt(lea('3a2a4a'), b, -6.4)
@em
def coat4(): cape(clo('3f8a8a', light='c8f4ec')); s = steel(); tube(s, [(-5.6, 7.0, 2.4), (-2.6, 6.0, 3.4), (0, 5.7, 3.7), (2.6, 6.0, 3.4), (5.6, 7.0, 2.4)], .42, 8); gem(0, 5.7, 3.6, 1.7, '3a86d8', 'ffffff'); ringf(s, 0, 5.7, 1.9, .34, 3.7, 1, 26); [puff(clo('2f6f70'), [(s_*1.8, 7.0), (s_*3.2, 10.6), (s_*6.6, 8.8), (s_*5.6, 6.2)], 1.8, 1.6, 1.3, area=.08) for s_ in (-1, 1)]; [stitches(thread('sts', 'd8ecec'), [(-9.6, -8.2), (-5, -9.2), (0, -9.3), (5, -9.2), (9.6, -8.2)], 1.9, 1.0, .6, .13, closed=False)]
@em
def coat5(): m = lea('6e3a22', light='e8a880'); torso(m, 3.8); i = iron(); pauldron(lea('5a2e1a'), 8.4, 5.4, 3.3, i); [dome(i, s*8.4+math.cos(a)*1.7, 5.4+math.sin(a)*1.5, .42, 3.9, .9) for s in (-1, 1) for a in (.6, 2.2, 3.8, 5.4)]; [dome(brass(), x, y, .5, 3.7-abs(x)*.12, .9) for x in (-5, -2.5, 0, 2.5, 5) for y in (.8, -2.4)]; puff(lea('4a2414'), [(-6.6, 5.4), (-4.4, 6.4), (6.6, -3.4), (6.6, -5.6)], 3.0, 1.2, .8, area=.1); puff(brass(), [ring_pts(3.2, 2.8, .6, 5, .5), ring_pts(1.5, 1.2, .3, 4, .4)], 4.3, .8, .5, at=(.2, .6), rot=-.75, area=.05); belt(lea('3a1e12'), brass(), -6.6)
@em
def coat6(): cape(clo('8e2f3a', light='ffc8b8')); b = brass(); tube(b, [(-10.0, -8.6, 1.4), (-7.6, -9.6, 1.9), (-5, -10.0, 2.2), (-2.4, -9.8, 2.3), (0, -10.2, 2.4), (2.4, -9.8, 2.3), (5, -10.0, 2.2), (7.6, -9.6, 1.9), (10.0, -8.6, 1.4)], .5, 9); w = clo('f2e8d4', 'ermn', light='ffffff', bump=.9); [puff(w, ell(1.9, 1.7, 20), 1.9, 2.0, 1.7, at=(x, y), area=.1) for x, y in ((-7.4, 6.4), (-5.4, 5.0), (-3.0, 4.2), (-.0, 3.9), (3.0, 4.2), (5.4, 5.0), (7.4, 6.4), (-6.0, 8.0), (6.0, 8.0))]; [puff(clo('2a2430'), ell(.36, .62, 10), 3.8, .3, .3, at=(x, y), area=.03) for x, y in ((-6.6, 5.6), (-4.2, 4.4), (4.2, 4.4), (6.6, 5.6), (-1.5, 3.6), (1.5, 3.6))]; turned(b, [(2.5, 3.2), (2.4, 4.4), (1.9, 4.8), (.1, 4.8)], 0, 5.2); gem(0, 5.2, 4.6, 1.4, '3a9a6a', 'ffffff'); [puff(b, star(1.5, .42, 4), 2.6, .5, .5, at=(x, y), area=.04) for x, y in ((-4.6, -2.4), (4.6, -2.4), (0, -4.8), (-6.6, -6.4), (6.6, -6.4))]
# ---- treasures of the bosses
@em
def u_jelly(): g = gls('2c3488', None, 'c8d8ff', rough=.04); puff(g, heartp(1.0), .2, 4.4, 5.4, area=.12); c = mat('core', '8ad0ff', None, rough=.3, edge=0, ao=0, emit=.45); puff(c, [(x*.38, y*.38) for x, y in heartp(1.0)], 4.0, .8, 1.4, area=.05); [dome(c, x, y, r, z, .5) for x, y, r, z in ((-4.8, 3.6, .6, 3.4), (4.6, 2.8, .45, 3.6), (2.0, -5.0, .4, 3.4))]; [droplet('2c3488', 'c8d8ff', s, x, y) for x, y, s in ((-7.6, -7.4, .34), (7.8, -6.6, .3))]
@em
def u_crate(): m = sto('7d8078'); torso(m, 4.0); v = mat('mos', '5f7f3a', 'cloth', .16, 0, k=1.1, bump=.9, rough=.95, edge=.4, light='c8e08a', ao=.8); [puff(v, [(x+math.cos(T_*i/18)*r*(1+.2*math.sin(i*1.7+x)), y+math.sin(T_*i/18)*r*.8*(1+.2*math.sin(i*2.3))) for i in range(18)], z, 1.3, 1.2, area=.1) for x, y, r, z in ((-8.0, 5.4, 3.2, 1.8), (8.2, 5.2, 3.0, 1.8), (-3.6, -7.4, 2.4, 2.6), (3.0, 2.2, 1.9, 3.5), (5.2, -6.4, 1.6, 2.6))]; [tube(dark('4a4c48'), P, .16, 6, z=4.12) for P in ([(-5.6, 1.8), (-2.6, .8), (-1.4, 2.6)], [(-2.6, .8), (-1.6, -2.4), (.6, -3.0)], [(2.6, -1.0), (4.8, -2.2)])]; [leaf(x, y, a, 4.0, 1.1, '7aa048', 0, 4.0) for x, y, a in ((-7.6, 7.6, 2.0), (-6.4, 7.4, 1.0))]
@em
def u_leap(): grab(boot, '5d8447', '3a5630', x=.4, y=.4, s=.98); [puff(lea('7aa35a'), ell(1.6, 1.3, 20), 1.2, 1.7, 1.2, at=(x, -7.2), area=.08) for x in (3.4, 6.4, 9.2)]; [dome(lea('86ad62'), x, y, r, 2.4, .5) for x, y, r in ((-3.0, 1.0, .8), (-.6, -2.4, .7), (-3.4, -4.0, .6), (1.6, -4.6, .5))]
@em
def u_black(): cape(clo('2c2a36', light='9a96b8')); s = steel(); tube(s, [(-5.6, 7.0, 2.4), (-2.6, 6.0, 3.4), (0, 5.7, 3.7), (2.6, 6.0, 3.4), (5.6, 7.0, 2.4)], .5, 8); puff(s, 'M12 3l6.5 2.6v5.4c0 4.6-2.7 7.6-6.5 9.6-3.8-2-6.5-5-6.5-9.6V5.6z', 3.4, 1.2, 1.6, k=.38, at=(0, 5.2), area=.05); [puff(clo('3a3646'), [(s_*1.8, 7.0), (s_*3.4, 11.0), (s_*7.2, 9.0), (s_*5.8, 6.2)], 1.8, 1.7, 1.3, area=.08) for s_ in (-1, 1)]; tube(clo('7a2a34'), [(-10.0, -8.6, 1.3), (-5, -10.0, 2.0), (0, -10.2, 2.2), (5, -10.0, 2.0), (10.0, -8.6, 1.3)], .4, 8)
@em
def u_stone():
    m = sto('6f7468', edge=.6); puff(m, ell(10.4, 9.4, 60), .1, 2.2, 2.6, area=.2); q = [sto(c, bump=.8, edge=.7) for c in ('8a8f7c', '7d836f', '959a86')]
    for i, (x, y, r, a) in enumerate([(0, 0, 3.7, .52)]+[(math.cos(T_*k/6+.0)*6.5, math.sin(T_*k/6+.0)*6.1, 3.2, .52) for k in range(6)]): slab(q[i % 3], [(x+math.cos(a+T_*k/6)*r, y+math.sin(a+T_*k/6)*r*.95) for k in range(6)], .8, 3.6 if i == 0 else 3.0, .8, 4)
    [tube(lea('6e4226'), [(s*8.6, 5.4, 1.0), (s*11.0, 8.4, .8), (s*8.0, 10.6, .6)], .6, 9) for s in (-1, 1)]
@em
def u_flock(): grab(feather, 18, 3.4, ('f4efe6', 'e0d8ca'), x=1.4, y=-8.6, r=-.62); grab(feather, 18, 3.4, ('c23c46', '98303a'), x=.4, y=-8.8, r=.05, z=1.0, rib='f2c878'); grab(feather, 16, 3.0, ('f4efe6', 'e0d8ca'), x=-.8, y=-8.6, r=.62, z=.3); b = brass(); tube(b, [(-1.6, -7.6, 1.6), (0, -7.8, 2.8), (1.8, -7.6, 1.6)], .95, 10); gem(.1, -7.8, 3.2, 1.2, 'd83a50', 'ffc8b8')
@em
def u_quote(): puff(par(), ring_pts(15, 17.6, .6, 6, 1, .14, 6), .3, .7, .8, area=.25); p2 = page('mp2', ramp=((0, 'b08a54'), (2, 'dcc08a'), (6, 'eddcb0'))); [tube(p2, [(-8.2, y, 1.5), (8.2, y, 1.5)], 1.6, 16) for y in (8.8, -8.8)]; [dome(wod('7a4a2a'), s*8.8, y, 1.2, 1.0, .9) for s in (-1, 1) for y in (8.8, -8.8)]; g = brass(); Q = 'M9.5 6C6.5 7.2 4.5 9.8 4.5 13.2c0 2.6 1.5 4.3 3.6 4.3 1.9 0 3.2-1.4 3.2-3.2 0-1.7-1.2-3-2.8-3-.3 0-.6 0-.8.1.3-1.6 1.6-3 3.2-3.8z'; [puff(g, Q, 1.2, 1.2, 1.3, k=.62, at=(x, 1.4), area=.06) for x in (-3.2, 3.6)]; [tube(dark('8a6a48'), [(-5.0, y), (5.0-(y < -4)*3, y)], .2, 6, z=1.15) for y in (-3.0, -5.2)]
@em
def u_quake(): m = sto('54505c', edge=.6); torso(m, 4.2); h = mat('mag', 'f4691a', None, rough=.4, edge=0, ao=0, emit=.25); [tube(h, P, lambda t: .34*(1.15-t), 7, z=4.32) for P in ([(0, 3.4), (-1.6, 1.4), (-.8, -1.0), (-3.2, -3.2), (-2.8, -5.6)], [(-1.6, 1.4), (-4.2, 2.2), (-6.0, 1.2)], [(-.8, -1.0), (2.0, -2.0), (3.0, -4.6), (5.0, -5.4)], [(2.0, -2.0), (4.6, -.6), (6.2, -1.4)])]; [puff(sto('646070', bump=.9), [(s*8.4+math.cos(T_*i/7+.3)*3.5, 5.6+math.sin(T_*i/7+.3)*3.0) for i in range(7)], 1.6, 2.4, 1.8, area=.1, pw=1.5) for s in (-1, 1)]
@em
def u_pull(): m = mat('tng', 'c8606a', 'leather', .06, 0, k=.4, bump=.2, rough=.18, spec=.8, edge=.4, light='ffd8d8', ao=.6); n = 80; P = [(math.cos(a)*r, math.sin(a)*r-1.0) for a, r in [(1.2+t*9.6, 2.2+t*7.4) for t in [i/n for i in range(n+1)]]]; tube(m, P, lambda t: 1.75-.7*t, 14, z=1.7); dome(m, P[0][0], P[0][1], 2.6, .9, 1.0); x, y = P[-1]; tube(lea('5d8447'), [(x-.6, y+.4, 1.6), (x+.4, y+2.0, 1.6), (x+.4, y+4.2, 1.5)], lambda t: 1.3+.3*math.sin(t*3), 12); ringf(brass(), x+.0, y+1.0, 1.35, .28, 1.7, 1, 18)
@em
def u_crown(): crown_('4a2f6e', ('e8b030', '9a4ad0', 'e8b030'), 1.02)
def antler(m, s=1.0, tip=None):
    B = [([(0, -9), (-1.6, -5), (-1.2, 0), (1.4, 5), (5.6, 9.4)], 1.25), ([(-1.5, -3.2), (2.4, -2.0), (5.2, 1.0)], .85), ([(-.6, 1.6), (-4.4, 3.6), (-6.0, 7.6)], .8), ([(1.6, 5.2), (-.6, 8.0), (-.8, 11)], .7), ([(3.2, 7.2), (6.8, 6.0), (9.2, 7.2)], .6)]
    from mathutils.geometry import interpolate_bezier
    for P, r in B: Q = [Vector((*p, 1.6)) for p in P]; C = []; [C.extend([Q[i].lerp(Q[i+1], t/6) if len(Q) < 3 else .5*((2*Q[i])+(Q[i+1]-Q[max(0, i-1)])*(t/6)+(2*Q[max(0, i-1)]-5*Q[i]+4*Q[i+1]-Q[min(len(Q)-1, i+2)])*(t/6)**2+(3*Q[i]-Q[max(0, i-1)]-3*Q[i+1]+Q[min(len(Q)-1, i+2)])*(t/6)**3) for t in range(6)]) for i in range(len(Q)-1)]; C.append(Q[-1]); tube(m, [tuple(c) for c in C], lambda t, r=r: r*(1.05-.88*t), 12); void = interpolate_bezier
    dome(m, 0, -9, 1.9, .5, .9)
@em
def u_shade(): grab(antler, mat('inka', '2e2844', 'wood', .09, 0, k=.8, bump=.5, rough=.35, spec=.5, edge=.6, light='c0a8ff', ao=.6), x=-1.0, y=-1.2); w = mat('wsp', '9a7ae0', None, rough=.4, edge=0, ao=0, emit=.3); [dome(w, x, y, r, .6, .6) for x, y, r in ((-7.8, -2.2, .7), (6.2, -4.4, .8), (8.8, 1.2, .5), (-5.6, -7.0, .5), (3.6, -8.8, .55))]; tube(clo('7a5ab0'), [(-3.0, -7.0, 1.4), (-1.6, -6.4, 2.9), (.4, -7.0, 2.0), (3.4, -8.0, .8), (6.2, -7.0, .5)], .5, 8)
@em
def u_bark(): m = mat('brk', '6e4e32', 'wood', .10, math.pi/2, k=1.3, bump=1.1, rough=.85, edge=.6, light='e8c898', ao=.9); torso(m, 3.8); [puff(m, [(s*8.4+math.cos(T_*i/9)*3.4*(1+.12*math.sin(i*2.2)), 5.6+math.sin(T_*i/9)*2.9) for i in range(9)], 1.6, 2.4, 1.8, area=.1) for s in (-1, 1)]; [tube(wod('8a6a40'), P, .42, 8) for P in ([(-6.4, -1.8, 2.4), (-2.6, -.8, 3.9), (1.4, -2.2, 4.1), (6.4, -.8, 2.4)], [(-6.4, -5.4, 2.4), (-1.4, -6.4, 3.8), (3.0, -5.0, 3.9), (6.4, -6.2, 2.4)])]; [leaf(x, y, a, l, w, c, 0, z) for x, y, a, l, w, c, z in ((-8.6, 8.4, 2.3, 5.4, 1.6, '6f9440', 3.0), (-6.0, 8.0, 1.0, 4.6, 1.4, '86a84e', 3.2), (8.4, 8.2, .8, 5.4, 1.6, '6f9440', 3.0), (3.4, .4, .6, 4.4, 1.3, '7aa048', 4.2), (.6, 1.2, 1.9, 3.8, 1.2, '6f9440', 4.2))]
@em
def u_tide(): m = mat('shl', 'c89a86', 'stone', .05, 0, k=.5, bump=.3, rough=.3, spec=.6, edge=.4, light='ffeadc', ao=.8); n = 9; [puff(m, [(0, -7.6)]+[(math.cos(math.radians(a0+q))*10.6*(1-.0*q), -7.2+math.sin(math.radians(a0+q))*(15.2 if 1 else 0)*(1-.02*abs(q-8))) for q in range(0, 17, 4)], .3+.0*i, 1.6, 1.3, area=.12) for i, a0 in enumerate([12+j*17.4 for j in range(n)])]; puff(m, ring_pts(9.4, 3.6, 1.4, 6, .8), .4, 2.0, 1.4, at=(0, -8.4)); puff(mat('nac', 'f2dcd8', None, rough=.1, spec=.9, edge=.3, light='ffffff', ao=.6), ell(6.2, 4.6, 40), 1.5, .5, 2, at=(0, -1.4)); dome(mat('prl', 'f4ecec', None, rough=.10, spec=.9, edge=.4, light='ffffff', ao=.35), 0, -1.6, 3.9, 1.6, 1.0); dome(mat('shine', 'ffffff', None, rough=.2, edge=0, ao=0, emit=.6), -1.3, .0, .7, 4.9, .3)
@em
def u_pack():
    b = par('bone', 'f4e8cc'); tube(rop(), [(-10.4, 9.0, .8), (-8.6, 4.8, 1.0), (-5, 2.2, 1.2), (0, 1.2, 1.4), (5, 2.2, 1.2), (8.6, 4.8, 1.0), (10.4, 9.0, .8)], .42, 9)
    def fang(L, w): puff(b, [(-w, 0), (-w*1.05, -L*.35), (-w*.5, -L*.75), (w*.5, -L), (w*.75, -L*.7), (w*1.0, -L*.3), (w, 0)], .8, 1.9, 1.5, area=.08); puff(steel(), ring_pts(w*2.5, 2.2, .5, 5, .5), 1.0, 2.3, .9, at=(0, .6), area=.06)
    grab(fang, 10.6, 1.9, y=1.0); grab(fang, 7.6, 1.45, x=-5.4, y=2.6, r=-.3); grab(fang, 7.6, 1.45, x=5.4, y=2.6, r=.3); [dome(gls('3a86d8', None, 'ffffff'), s*2.8, 1.8, .85, 1.0, .9) for s in (-1, 1)]; [dome(wod('7a4a2a'), s*8.0, 4.4, .95, .9, .9) for s in (-1, 1)]
@em
def u_sky():
    def f(): feather(20, 3.9, ('c8a878', 'b08c5c'), rib='f0dcb0'); [puff(clo('4a3626'), [(1.7*math.sin(t*math.pi*.9)+s*.35, 20*(.2+.76*t)), (1.7*math.sin(t*math.pi*.9)+s*3.4*(1-.35*t), 20*(.2+.76*t)+1.3), (1.7*math.sin(t*math.pi*.9)+s*3.3*(1-.35*t), 20*(.2+.76*t)+2.3), (1.7*math.sin(t*math.pi*.9)+s*.35, 20*(.2+.76*t)+1.2)], .95, .42, .5, area=.06) for t in (.1, .27, .44, .61, .78) for s in (-1, 1)]
    grab(f, x=-5.0, y=-9.0, r=-.52); y = mat('zap', 'ffd24a', None, rough=.4, edge=0, ao=0, emit=.4); [tube(y, P, lambda t: .3*(1.1-t), 6, z=.8) for P in ([(6.4, -7.8), (4.6, -4.8), (6.6, -4.2), (5.0, -.8)], [(-8.6, 8.6), (-7.0, 5.8), (-8.4, 5.0), (-7.0, 2.2)])]
@em
def u_molt():
    cape(clo('7a2c1e', light='ffb080'), 2.4, .3); q = [mat('sc%d' % i, c, None, rough=.22, spec=.7, edge=.5, light='ffe0a0', ao=.7) for i, c in enumerate(('b84a20', 'd0702a', '9c3a1c'))]
    for r in range(8):
        y = 4.2-r*1.85; w = 4.6+r*.78; k = int(w/1.15)
        for i in range(-k, k+1): x = (i+(r % 2)*.5)*1.75; (puff(q[(i*7+r*3) % 3], [(x+math.sin(T_*j/12)*1.02, y+math.cos(T_*j/12)*1.25-(.35 if j == 6 else 0)) for j in range(12)], 2.75-abs(x)**1.6*.045, .62, .7, area=.09) if abs(x) < w-.4 else None)
    b = brass(); tube(b, [(-5.6, 7.0, 2.6), (0, 5.9, 4.0), (5.6, 7.0, 2.6)], .5, 8); gem(0, 6.0, 3.8, 1.7, 'f08a2a', 'fff0c0'); [puff(clo('5a2016'), [(s_*1.8, 7.0), (s_*3.4, 10.8), (s_*7.0, 9.0), (s_*5.8, 6.2)], 1.8, 1.7, 1.3, area=.08) for s_ in (-1, 1)]
if __name__ == "__main__":
    names = [k for k in EM]; A_ = [a for a in sys.argv[1:] if '/' not in a]; part = next((a for a in sys.argv[1:] if '/' in a), None); L = names if 'all' in A_ or not A_ else A_
    if part: i, n = map(int, part.split('/')); L = L[i-1::n]
    os.makedirs(TEX+'/em', exist_ok=True)
    for n in L:
        try: reset(amb=.44, key=2.5, fill=.55); shadow(); EM[n](); shoot('em/'+n, 25, 25, samples=int(os.environ.get('SPP', 32)))
        except Exception as e: import traceback; print('Error', n, repr(e)[:200], traceback.format_exc().splitlines()[-3][:160], flush=True)
