# The small coloured signs of the main screen (coins, gems, sky, night, food, notes) as relief pictures: python emblem3.py <name> ... | all [i/n]
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
import emblem2
from emblem2 import *
E3 = {}; e3 = lambda f: E3.setdefault(f.__name__, f)
def cloud(c, light, y=0, s=1.0, z=.2, k=None):
    m = mat(k or 'cld'+c, c, None, rough=.75, spec=.15, edge=.35, light=light, ao=.7); P = [(-9.6, -2.6, 3.0), (-5.4, 1.0, 4.4), (.6, 3.0, 5.4), (6.2, .4, 4.2), (9.6, -2.6, 3.0)]
    puff(m, ring_pts(23*s, 6.4*s, 3.1*s, 10, .8), z, 2.0, 2.8, at=(0, y-3.2*s), area=.2); [dome(m, x*s, y+q*s, r*s, z+.3, .62, 40, 10) for x, q, r in P]
def sunny(r=6.0, x=0, y=0, rays=11, R=(8.0, 12.0), c='f2a52a', c2='ffd257'):
    m = mat('sunb', c2, None, rough=.35, spec=.5, edge=.3, light='fff6d0', ao=.4, emit=.12, ramp=((0, 'e88a1e'), (1.4, 'f6b436'), (4.5, 'ffd860'))); dome(m, x, y, r, .3, .52, 56, 14); b = mat('sunr', c, None, rough=.4, spec=.4, edge=.4, light='ffe9a8', ao=.5, emit=.08)
    for i in range(rays): a = T_*i/rays+.14; L = R[1] if i % 2 == 0 else R[1]-1.3; puff(b, [(-1.45, 0), (-.95, (L-R[0])*.55), (0, L-R[0]), (.95, (L-R[0])*.55), (1.45, 0), (0, -.5)], .2, 1.5, 1.2, at=(x+math.cos(a)*R[0], y+math.sin(a)*R[0]), rot=a-math.pi/2, area=.08)
@e3
def i_gold():
    turned(brass('cnr', 'dc9f2e'), [(11.2, 0), (11.2, 1.8), (10.8, 2.6), (10.0, 2.9), (9.1, 2.5), (8.7, 1.5)], 0, 0, 64); turned(mat('cnd', 'bd7c1a', 'metal', .1, 0, k=.4, bump=.1, rough=.5, spec=.2, metal=0, edge=0, ao=.9), [(8.8, 1.7), (.1, 1.7)], 0, 0, 64)
    puff(mat('cns', 'ffd662', 'metal', .1, 0, k=.4, bump=.1, rough=.25, spec=.6, metal=.4, edge=.6, light='fffbe0', ao=.6), [(x, y-.4) for x, y in star(7.0, .5)], 1.4, 2.4, 2.6, area=.12)
@e3
def i_gem():
    m = lambda i, c: mat('gm%d' % i, c, None, rough=.08, spec=.95, edge=.55, light='f6e8ff', ao=.25, emit=.10); T = [(-5.6, 8.2), (0, 9.2), (5.6, 8.2)]; W = [(-10.2, 2.4), (-4.4, 2.8), (4.4, 2.8), (10.2, 2.4)]; B = (0, -10.4); zt, zw, zb = 2.0, 3.6, .5
    q = lambda P, z: (P[0], P[1], z); f = lambda i, c, V: obj('g%d' % i, V, [tuple(range(len(V)))], m(i, c), smooth=False)
    f(0, 'b48af0', [q(W[0], 1.2), q(W[1], zw), q(T[0], zt)]); f(1, 'd2b4ff', [q(T[0], zt), q(W[1], zw), q(T[1], zt+.6)]); f(2, 'c39cf8', [q(T[1], zt+.6), q(W[1], zw), q(W[2], zw)]); f(3, 'b286ee', [q(T[1], zt+.6), q(W[2], zw), q(T[2], zt)]); f(4, '8e5cd4', [q(T[2], zt), q(W[2], zw), q(W[3], 1.2)])
    f(5, '9a66e0', [q(W[0], 1.2), q(B, zb), q(W[1], zw)]); f(6, 'a877ea', [q(W[1], zw), q(B, zb), q(W[2], zw)]); f(7, '7443ba', [q(W[2], zw), q(B, zb), q(W[3], 1.2)]); plate(m(8, '5a329a'), 2, 2, .5, 0, .4, .1); [tube(mat('gl_', 'f0e2ff', None, rough=.2, edge=0, ao=0, emit=.3), [q(a, za), q(b, zb_)], .12, 5) for a, za, b, zb_ in ((W[0], 1.25, W[1], zw+.05), (W[1], zw+.05, W[2], zw+.05), (W[2], zw+.05, W[3], 1.25), (W[1], zw+.05, B, zb), (W[2], zw+.05, B, zb), (T[0], zt, T[1], zt+.65), (T[1], zt+.65, T[2], zt))]
@e3
def i_skull():
    m = mat('bne', 'eadfc4', 'stone', .06, 0, k=.5, bump=.25, rough=.5, spec=.4, edge=.4, light='fffaf0', ao=.8, ramp=((0, 'b89c72'), (1.2, 'dccba6'), (4, 'f4ead2'))); d = mat('sock', '2a1a1c', None, rough=.9, edge=0, ao=0)
    puff(m, 'M12 1.6c6 0 9.8 4 9.8 9.2 0 3.6-1.6 5.7-3.7 6.9-.5.3-.7.8-.7 1.4v2.2c0 1-.6 1.5-1.5 1.5H8.1c-.9 0-1.5-.5-1.5-1.5v-2.2c0-.6-.2-1.1-.7-1.4-2.1-1.2-3.7-3.3-3.7-6.9 0-5.2 3.8-9.2 9.8-9.2z', .2, 3.6, 4.8, k=1.0); [puff(d, [(math.cos(T_*i/18)*2.6+s*4.0, math.sin(T_*i/18)*2.9-.2) for i in range(18)], 2.9, 1.2, 1.4) for s in (-1, 1)]; puff(d, [(0, -3.0), (1.3, -5.4), (0, -5.0), (-1.3, -5.4)], 3.2, .7, .6); [tube(d, [(x, -7.6, 3.4), (x, -10.3, 2.4)], .28, 6) for x in (-2.4, 0, 2.4)]
@e3
def i_clip():
    arc_ = lambda cx, cy, r, a0, a1, z, n=14: [(cx+math.cos(math.radians(a0+(a1-a0)*i/n))*r, cy+math.sin(math.radians(a0+(a1-a0)*i/n))*r, z) for i in range(n+1)]
    P = [(4.8, 5.8, .9), (4.8, 0, .9)]+arc_(0, -5.6, 4.8, 0, -180, .9)+[(-4.8, 0, 1.0)]+arc_(-1.2, 6.2, 3.6, 180, 0, 1.4)+[(2.4, 0, 1.9)]+arc_(.1, -4.4, 2.3, 0, -180, 2.0)+[(-2.2, 0, 2.0), (-2.2, 3.4, 2.0)]
    tube(mat('cl_', 'a98ae8', 'metal', .1, .3, k=.5, bump=.1, rough=.22, spec=.7, metal=.4, edge=.6, light='ffffff', ao=.5), P, .98, 14)
@e3
def i_meat():
    b = par('bne2', 'f4e8cc'); tube(b, [(-3.4, -3.4, 1.4), (-8.2, -8.2, 1.4)], 1.35, 14); [dome(b, -8.6+x, -8.6+y, 1.9, .6, .8) for x, y in ((-1.0, 1.4), (1.4, -1.0))]
    puff(mat('mt', 'b4602e', None, rough=.35, spec=.5, edge=.35, light='ffd8a0', ao=.7, ramp=((0, '6e3014'), (1.4, 'a4501f'), (4.4, 'cf7e38'))), 'M7.4 17.6C5.6 13.8 8.4 6.6 13.6 3.6c3.6-2 7.2-1.4 8.6 1 1.6 2.9.4 7-3 10.1-3.6 3.2-8.4 4.6-11.8 2.9z', .3, 4.4, 5.2, area=.2); dome(mat('mh', 'fff0d0', None, rough=.2, edge=0, ao=0, emit=.35), 4.2, 6.4, 1.3, 4.0, .3)
@e3
def i_book(): obook('9c3a34')
@e3
def i_sun(): sunny()
@e3
def i_moon():
    a = 7.4; P = [(math.cos(math.radians(d))*10.4-1.0, math.sin(math.radians(d))*10.4) for d in range(52, 309, 6)]+[(math.cos(math.radians(d))*8.6+3.6, math.sin(math.radians(d))*8.6) for d in range(292, 67, -6)]
    puff(mat('mon', 'f2dc92', 'stone', .07, 0, k=.4, bump=.3, rough=.5, spec=.35, edge=.4, light='fffbe4', ao=.6, emit=.10, ramp=((0, 'c89a4a'), (1.4, 'ecd082'), (4, 'fff0b8'))), P, .2, 3.0, 3.6, area=.16); [puff(mat('sts', 'fff2bc', None, rough=.4, edge=.2, ao=.3, emit=.25), star(r, .42, 4), .3, .8, .8, at=(x, y)) for x, y, r in ((5.4, 4.0, 2.5), (8.6, -2.6, 1.7))]
@e3
def i_rainy(): cloud('a8b8cc', 'ffffff', 4.0, .94); [droplet('3f8ad0', 'e8f6ff', .33, x, y) for x, y in ((-6.2, -7.2), (.2, -9.0), (6.4, -7.0))]
@e3
def i_snowy():
    cloud('d4dfea', 'ffffff', 4.0, .94); m = mat('flk', 'eef8ff', None, rough=.3, edge=.3, light='ffffff', ao=.4, emit=.2)
    for x, y, r in ((-6.2, -7.0, 2.4), (.4, -8.8, 2.7), (6.8, -6.8, 2.2)): [tube(m, [(x-math.cos(a)*r, y-math.sin(a)*r, 1.0), (x+math.cos(a)*r, y+math.sin(a)*r, 1.0)], .42, 8) for a in (.52, 1.57, 2.62)]; dome(m, x, y, .8, .8, .8)
@e3
def i_foggy(): cloud('c2c6d4', 'ffffff', 5.0, .86); m = mat('fgb', 'dde2ea', None, rough=.7, edge=.3, light='ffffff', ao=.5); [tube(m, [(x0+(x1-x0)*t, y+.55*math.sin(t*6+x0), 1.0) for t in [i/16 for i in range(17)]], .98, 10) for x0, x1, y in ((-9.5, 7.2, -3.6), (-6.4, 10.2, -6.8), (-9.0, 5.0, -10.0))]
@e3
def i_windy():
    m = mat('wnn', 'a9dccb', None, rough=.35, spec=.5, edge=.4, light='ffffff', ao=.5, ramp=((0, '4f9a88'), (.8, '9ad4c2'), (1.4, 'd8f4ea'))); cv = lambda x0, x1, y, r, s: [(x0+(x1-x0)*t, y, 1.2) for t in [i/12 for i in range(13)]]+[(x1+math.sin(q)*r, y+s*(r-math.cos(q)*r), 1.2) for q in [i*.3 for i in range(1, 15)]]
    [tube(m, cv(*a), lambda t: 1.05*(1-.45*t), 11) for a in ((-10.4, 3.4, 2.2, 3.4, 1), (-8.0, 5.6, -1.8, 3.2, -1), (-10.6, -1.2, -5.8, 2.4, -1))]; leaf(-4.6, 7.2, .7, 6.0, 1.7, '7a9a3c', 0, 1.0)
@e3
def i_bows():
    for i, c in enumerate(('c8564c', 'e09a3c', 'e6cf62', '6a9f58', '4f86bc')): r = 11.2-i*1.62; tube(mat('bw'+c, c, None, rough=.5, spec=.35, edge=.3, light='ffffff', ao=.5), [(math.cos(math.radians(d))*r, math.sin(math.radians(d))*r-4.4, 1.0+i*.05) for d in range(0, 181, 6)], .92, 10)
    [grab(lambda: cloud('eef2f6', 'ffffff', 0, .36), x=s*7.8, y=-4.8, z=.8) for s in (-1, 1)]
@e3
def i_star(): puff(mat('stt', 'ffd25a', None, rough=.35, spec=.5, edge=.4, light='fffbe0', ao=.6, emit=.08, ramp=((0, 'd88a22'), (1.6, 'f6bc3e'), (4.6, 'ffe48a'))), [(x, y-.6) for x, y in star(11.6, .52)], .2, 3.6, 4.6, area=.2)
@e3
def i_stamp(): puff(steel('typ', '9aa2b0'), ring_pts(15, 17, 1.4, 6, .8), .2, 3.6, 1.6); puff(iron(), 'M9.4 18.4 12 5.4l2.6 13M10.4 14h3.2', 3.6, 1, 1) if 0 else [tube(iron(), P, .95, 9) for P in ([(-3.6, -5.2, 4.0), (0, 5.4, 4.0), (3.6, -5.2, 4.0)], [(-2.2, -1.6, 4.0), (2.2, -1.6, 4.0)])]
if __name__ == "__main__":
    A_ = [a for a in sys.argv[1:] if '/' not in a]; part = next((a for a in sys.argv[1:] if '/' in a), None); L = list(E3) if 'all' in A_ or not A_ else A_
    if part: i, n = map(int, part.split('/')); L = L[i-1::n]
    os.makedirs(TEX+'/em', exist_ok=True)
    for n in L:
        try: reset(amb=.44, key=2.5, fill=.55); shadow(); E3[n](); shoot('em/'+n, 25, 25, samples=int(os.environ.get('SPP', 32)))
        except Exception as e: import traceback; print('Error', n, repr(e)[:200], traceback.format_exc().splitlines()[-3][:160], flush=True)
