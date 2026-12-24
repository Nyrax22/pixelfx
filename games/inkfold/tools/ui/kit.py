# The pieces of the interface: python kit.py <name> ...   (INKFOLD_UI = folder with the pictures of tex.mjs; the renders land there too)
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from lib import *
A = sys.argv[1:]; P = {}
piece = lambda f: P.setdefault(f.__name__.lstrip('_'), f)
oak = lambda k='oak', c='a9713c', s=.055, r=0, **o: mat(k, c, 'wood', s, r, **{**dict(k=.95, bump=.5, rough=.5, spec=.35, edge=.42), **o})
hide = lambda k='hide', c='8a5230', **o: mat(k, c, 'leather', .055, 0, **{**dict(k=.9, bump=.55, rough=.52, spec=.4, edge=.3, light='e8b98a'), **o})
brass = lambda k='brass', c='d9a441', **o: mat(k, c, 'metal', .07, 0, **{**dict(k=.8, bump=.2, rough=.32, spec=.6, metal=.55, edge=.55, ao=.7, light='fff0b8'), **o})
PAGE = ((0, 'b28a56'), (.7, 'd9ba86'), (2.2, 'ead6aa'), (6, 'f2e4c2'), (12, 'f5e9cc'))
page = lambda k='page', scale=.018, **o: mat(k, 'f4e6c4', 'paper', scale, .0, **{**dict(k=.55, bump=.22, rough=.85, spec=.1, edge=.0, ao=.5, ramp=PAGE), **o})
thread = lambda k='thread', c='f0dcae': mat(k, c, rough=.7, spec=.2, edge=0, ao=.6)
arc = lambda cx, cy, r, a0, a1, n: [(cx+r*math.cos(math.radians(a0+(a1-a0)*i/n)), cy+r*math.sin(math.radians(a0+(a1-a0)*i/n))) for i in range(n+1)]
def corner(m, W, H, s, z, r=3.6, w=3.1):  # brass caps on the four corners, with a raised rim and a rivet
    for sx, sy in ((1, 1), (-1, 1), (-1, -1), (1, -1)):
        L = arc(-r, -r, r, 90, 0, 8)+[(0, -s+1.2)]+arc(-1.0, -s+1.0, 1.0, 0, -90, 4)+[(-w*.62, -s)]+arc(-w-3.4, -w-3.4, 3.4, 0, 90, 7)[0:0]+[(-w, -s*.78), (-w-.35, -w-3.0)]+arc(-w-3.0, -w-3.0, 2.65, 0, 90, 6)+[(-s*.78, -w), (-s, -w*.62)]+arc(-s+1.0, -1.0, 1.0, 180, 90, 4)
        slab(m, [(sx*(W/2+x), sy*(H/2+y)) for x, y in L], z-.9, z, .26); q = [(sx*(W/2+x), sy*(H/2+y)) for x, y in [(-.85, -s+1.5), (-.85, -r)]+arc(-r-.2, -r-.2, r-.65, 0, 90, 8)+[(-r, -.85), (-s+1.5, -.85)]]; tube(m, q, .17, 7, z=z+.02); dome(m, sx*(W/2-2.55), sy*(H/2-2.55), .72, z-.03, .7)
def leafpage(side, X0, X1, H, z, m, wob=.3, seed=1, hump=1.5):  # one side of an open book: it swells towards the middle and dives into the fold
    nx, ny = 90, 44; V = []; E = []; F = []; W = X1-X0
    for j in range(ny+1):
        for i in range(nx+1):
            u = i/nx; v = j/ny; x = X0+W*u; y = -H/2+H*v; d = X1-x if side < 0 else x-X0  # distance to the fold
            up = hump*math.exp(-((d-11)/9)**2)-3.4*math.exp(-(d/3.6)**1.4)
            if i in (0, nx) or j in (0, ny): k = noise.noise(Vector((x*.13+seed*3, y*.13, seed)))*wob*1.4+noise.noise(Vector((x*.5, y*.5, seed*2)))*wob*.5; x += k if i == 0 and side < 0 or i == nx and side > 0 else 0; y += k if j in (0, ny) else 0
            V.append((x, y, z+up)); o = x-X0 if side < 0 else X1-x; E.append(max(0, min(o, y+H/2, H/2-y)))
    for j in range(ny):
        for i in range(nx): a = j*(nx+1)+i; F.append((a, a+1, a+nx+2, a+nx+1))
    o = obj('pg', V, F, m, attr=E); return o
@piece
def book():  # the journal lying open: 188 x 97; the two halves are stretched on their own
    reset(); shadow(); W, H = 184, 92.5; c = hide(); plate(c, W, H, 3.6, 0, 1.6, .7, wob=.12, seed=3, step=2.6); stitches(thread(), ring_pts(W-2.4, H-2.4, 2.6, 10, 1), 1.62, 1.3, .8, .18); corner(brass(), W+.4, H+.4, 11, 2.1)
    for s in (-1, 1):
        for i, (d, dz) in enumerate(((0, 0), (.6, .5), (1.2, 1.0), (1.8, 1.5))): w = W/2-3.0-d-4.5; plate(page('leaf%d' % i, ramp=((0, '8f6c40' if i % 2 else 'a88452'), (1.2, 'c9a46e'), (3, 'e2cb9c'), (9, 'ecdab2'))), w, H-5.0-d*1.5, 1.2, 1.5+dz-.5, 1.6+dz, .14, at=(s*(w/2+4.5), -.9+d*.35), wob=.26, seed=10+i+s*20, step=2.6)
        x0, x1 = (-W/2+5.0, 0) if s < 0 else (0, W/2-5.0); q = leafpage(s, x0, x1, H-7.6, 3.6, page('pgb', scale=.0107, aod=4.5, ao=.95), seed=5+s); q.location.y = -.1
    red = mat('red', '9c3a34', 'cloth', .16, 0, k=.6, bump=.4, rough=.8, spec=.1, edge=.25, ao=.5, light='e08a70'); V = []; F = []  # the ribbon
    for i in range(40): t = i/39; y = -H/2+5.5-t*6.8; x = 7.0+math.sin(t*3.4)*.55; z = 5.2-3.2*max(0, t-.45)**1.0*1.2; V += [(x-1.15, y, z), (x+1.15, y+.06, z+.06)]
    V[-2] = (V[-2][0], V[-2][1]-.5, V[-2][2]); F = [(2*i, 2*i+1, 2*i+3, 2*i+2) for i in range(39)]; o = obj('rib', V, F, red); md = o.modifiers.new('s', 'SOLIDIFY'); md.thickness = .18
    shoot('book', 188, 97, at=(0, -.6))
@piece
def board():  # an oak frame with brass nails round a sheet of parchment: windows, notices, speech
    reset(); shadow(); W = H = 50; f = oak(c='b0743c'); plate(page('bp', ramp=((0, 'a07a48'), (1.6, 'd3b27c'), (4, 'e6d0a2'), (8, 'f0e1be'), (12, 'f5e9cc'))), W-4, H-4, 1, 0, .7, .1, ins=(.5, 1.2, 2, 3.2, 5, 7, 10)); plate(f, W, H, 4.4, 0, 2.0, .75, wob=.16, seed=5, hole=(W-6.6, H-6.6, 2.0, .8))
    for sx in (-1, 1):
        for sy in (-1, 1): dome(brass(), sx*(W/2-2.5), sy*(H/2-2.5), .95, 1.95, .62)
    shoot('board', 56, 56)
@piece
def note():  # a loose sheet, a little uneven
    reset(); shadow(); W = H = 42; plate(page('n0', ramp=((0, 'a87f4c'), (1.5, 'd2b07c'), (4, 'e8d3a6'))), W, H, 1.4, .1, .5, .12, wob=.5, seed=31, at=(.4, -.5)); plate(page('n1'), W-.4, H-.4, 1.4, .55, 1.0, .14, wob=.45, seed=33, ins=(.4, .9, 1.6, 2.6, 4, 6, 9, 13)); shoot('note', 48, 48)
def slabs(name, c, c2, light='fff3d6', k=.7, w=36, h=18, r=3.6, tex='wood', rim=None, **o):  # a carved button standing on its dark foot
    reset(); shadow(); plate(mat(name+'f', c2, 'wood', .06, 0, k=.6, bump=.3, rough=.6, edge=.12, ao=.4), w, h, r, 0, 1.1, .3, at=(0, -.8), wob=.1, seed=4)
    q = mat(name+'t', c, tex, .042, 0, **{**dict(k=k, bump=.5, rough=.42, spec=.45, edge=.6, light=light, ao=.5, off=(.13, .31)), **o}); plate(q, w, h, r, .6, 2.3, .85, wob=.12, seed=2, seg=6)
    if rim: plate(mat(name+'r', rim, tex, .042, 0, k=k, bump=.45, rough=.42, spec=.45, edge=.35, light=light, ao=.75, aod=.8, off=(.13, .31)), w-2.6, h-2.6, max(.6, r-1.2), 2.05, 2.42, .25, seed=2)
    shoot(name, w+6, h+6)
BT = dict(btn=('e0a02e', '7a4416', 'fff2bd', 'eab044'), btn2=('dcbf8c', '856039', 'fff8e2', 'e8d0a2'), btnr=('ae3f36', '5e1a1c', 'ffc9b4', 'bf4c40'), btnb=('447c9e', '204258', 'd2efff', '508bab'), btng=('668f42', '34521f', 'e8f8c4', '759f4e'))
for n_, v_ in BT.items(): P[n_] = (lambda n, v: lambda: slabs(n, v[0], v[1], v[2], rim=v[3]))(n_, v_)
@piece
def row():  # a line in a list: pale birch
    reset(); shadow(); plate(mat('rw', 'e8d3a8', 'wood', .042, 0, k=.5, bump=.3, rough=.6, edge=.5, light='fffaf0', ao=.5, off=(.13, .31)), 34, 16, 2.2, 0, .9, .4, wob=.1, seed=8, ins=(.8,)); shoot('row', 38, 20)
@piece
def rowon():
    reset(); shadow(); plate(mat('rf', 'c07c22', 'wood', .05, 0, k=.5, bump=.3, rough=.5, edge=.4), 34.6, 16.6, 2.5, 0, .8, .35, seed=8); plate(mat('ro', 'f6d98e', 'wood', .042, 0, k=.45, bump=.3, rough=.55, edge=.5, light='fffbe8', ao=.4, off=(.13, .31)), 32.6, 14.6, 1.8, .6, 1.2, .3, seed=8); shoot('rowon', 38, 20)
RIM = dict(r0=('9a7a50', 'e6cf9c', 0), r1=('5c9a4c', 'd2f2b0', .3), r2=('3a86c4', 'c4ecff', .3), r3=('9550b8', 'f2ccff', .3), r4=('e09a22', 'fff0a8', .55), r5=('c83a56', 'ffc8c8', .4), rk=('6d8198', 'dbe8f2', .2))
def slot(name, c, light, metal):  # a pocket: linen at the bottom, a stitched rim of leather or enamel round it
    reset(); shadow(); W = H = 13; lin_ = mat('lin', 'eadcb8', 'cloth', .10, 0, k=.55, bump=.4, rough=.85, spec=.1, edge=0, ao=.95, aod=2.6, ramp=((0, '8f7146'), (1.0, 'b3966a'), (2.2, 'd9c398'), (4, 'ecdfbc'), (6.5, 'f4ead0'))); plate(lin_, W-.6, H-.6, 1.8, 0, .5, .1, ins=(.4, .9, 1.4, 2, 2.8, 3.8, 5, 6))
    plate(mat('rimw', '7d5432', 'leather', .10, 0, k=.8, bump=.5, rough=.5, edge=.3, light='e0b080'), W, H, 2.5, 0, 1.5, .5, wob=.06, seed=3, hole=(W-2.5, H-2.5, 1.5, .4), step=.8)
    plate(mat('en', c, 'metal', .09, 0, k=.5, bump=.12, rough=.28, spec=.6, metal=metal, edge=.7, light=light, ao=.6, aod=.8), W-.55, H-.55, 2.3, 1.0, 1.95, .28, hole=(W-1.95, H-1.95, 1.7, .28), step=.8); shoot(name, 16, 16)
for n_, v_ in RIM.items(): P[n_] = (lambda n, v: lambda: slot(n, *v))(n_, v_)
@piece
def rv():  # an empty pocket: only the seam
    reset(); shadow(); W = H = 13; plate(mat('lin2', 'd9c69c', 'cloth', .10, 0, k=.55, bump=.4, rough=.85, spec=.1, edge=0, ao=.9, aod=2, ramp=((0, 'a88a5c'), (1.0, 'c4aa7c'), (3, 'd8c496'), (6.5, 'e0cfa6'))), W-.4, H-.4, 2.2, 0, .35, .15, ins=(.4, .9, 1.4, 2, 2.8, 3.8, 5, 6)); stitches(mat('th2', '9a7a50', rough=.8, edge=0), ring_pts(W-1.7, H-1.7, 1.7, 8, .4), .42, .95, .6, .15); shoot('rv', 16, 16)
@piece
def ron():  # the glowing frame round the chosen pocket
    reset(); W = H = 13; plate(mat('on', 'ff9a2e', None, rough=.3, spec=.5, metal=.3, edge=.8, light='fff4b0', ao=.2, emit=.35), W+1.5, H+1.5, 3.2, 0, 1.0, .4, hole=(W+.1, H+.1, 2.5, .3), step=.8)
    shoot('ron', 16, 16)
if __name__ == "__main__":
    for n in A: P[n]()
