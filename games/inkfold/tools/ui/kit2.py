# More pieces: the three cards for verses, round buttons and rings of the main screen, tabs, tags, planks, ribbon, seal.
import sys, os; sys.path.insert(0, os.path.dirname(os.path.abspath(__file__)))
from kit import *
def leaf_(m, x, y, z, a, l=2.4, w=.62, bend=.25):  # a metal leaf, folded along its rib
    n = 9; V = []; F = []; c, s = math.cos(a), math.sin(a)
    for i in range(n+1):
        t = i/n; r = w*math.sin(math.pi*min(1, t*1.02))**.75*(1-t*.35); px = l*t; py = bend*l*t*t
        for q, h in ((-r, 0), (-r*.5, .22), (0, .12), (r*.5, .24), (r, 0)): X = px; Y = py+q; V.append((x+X*c-Y*s, y+X*s+Y*c, z+h*(1 if 0 < i < n else 0)+.05))
    for i in range(n):
        for j in range(4): a_ = i*5+j; F.append((a_, a_+5, a_+6, a_+1))
    o = obj('leaf', V, F, m); return o
def scroll(m, x, y, z, sx, sy, k=1.0, r=.27):  # a curling twig with leaves, growing out of a corner
    f = lambda px, py: (x+sx*px*k, y+sy*py*k)
    P1 = [f(1.2+t*9.5, 1.2+math.sin(t*2.2)*1.6) for t in [i/16 for i in range(17)]]; P2 = [f(1.2+math.sin(t*2.2)*1.6, 1.2+t*9.5) for t in [i/16 for i in range(17)]]
    for P_ in (P1, P2): tube(m, P_, lambda t: r*(1.15-.75*t), 8, z=z)
    for t, sgn in ((.30, 1), (.52, -1), (.72, 1), (.98, 0)):
        for P_ in (P1, P2):
            i = min(15, int(t*16)); a = math.atan2(P_[i+1][1]-P_[i][1], P_[i+1][0]-P_[i][0]); leaf_(m, P_[i][0], P_[i][1], z, a+sgn*.8, 2.3*k*(1-.25*t), .6*k, .12*-sgn)
def gem(x, y, z, r, c, light, k=1):  # a cut stone in a ring of metal
    m = mat('gem'+c, c, None, rough=.06, spec=.9, edge=.5, light=light, ao=.2, emit=.10); V = [(x, y, z+r*.62*k)]; n = 8; rings = ((.52, .60), (.86, .34), (1.0, .05))
    for q, h in rings: V += [(x+math.cos(2*math.pi*(i+.5)/n)*r*q, y+math.sin(2*math.pi*(i+.5)/n)*r*q, z+r*h*k) for i in range(n)]
    top = [(x+math.cos(2*math.pi*(i+.5)/n)*r*.52, y+math.sin(2*math.pi*(i+.5)/n)*r*.52, z+r*.60*k) for i in range(n)]; F = [tuple(1+i for i in range(n))]
    for a in range(2):
        for i in range(n): j = (i+1) % n; F.append((1+a*n+i, 1+(a+1)*n+i, 1+(a+1)*n+j, 1+a*n+j))
    o = obj('gem', V, F, m, smooth=False); void = top; return o
def ringf(m, x, y, r, w, z, h, n=64):  # a round bar
    tube(m, [(x+math.cos(2*math.pi*i/n)*r, y+math.sin(2*math.pi*i/n)*r) for i in range(n)], w, 10, closed=True, z=z)
TIER = dict(card0=dict(b='6b4428', bt='wood', f='a87642', fl='f2cf98', ft='wood', d=('8c6c48', 'a4845a'), g=None, m='b98a4c'), card1=dict(b='274a66', bt='leather', f='b9c4d0', fl='ffffff', ft='metal', d=('2a6896', '4088b8'), g=('2f86d8', 'c8f0ff'), m='c2ccd6'), card2=dict(b='5a2230', bt='leather', f='e2a836', fl='fff4c0', ft='metal', d=('b4721e', 'd89c38'), g=('d83a50', 'ffc8b8'), m='e8b040'))
def vcard(name):  # 52 x 68: frame, sunburst medallion for the picture, parchment for the words
    T = TIER[name]; reset(); shadow(); W, H = 47, 63; body = mat('cb', T['b'], T['bt'], .05, 0, k=.8, bump=.5, rough=.5, spec=.35, edge=.3, light=T['fl'], ao=.7); plate(body, W, H, 4.2, 0, 1.7, .7, wob=.1, seed=4)
    met = mat('cf', T['f'], T['ft'], .07, 0, k=.7, bump=.25, rough=.34 if T['ft'] == 'metal' else .5, spec=.6, metal=.55 if T['ft'] == 'metal' else 0, edge=.6, light=T['fl'], ao=.75, aod=1.2); plate(met, W-.6, H-.6, 4, 1.2, 2.5, .5, hole=(W-4.0, H-4.0, 2.6, .5), step=1.2)
    cy = 13.6; R = 12.4; my = -13.2  # words below, picture above
    sheet_ = page('cp', ramp=((0, '9a7444'), (1.0, 'cdab74'), (3, 'e4cd9c'), (7, 'f0e1be'), (11, 'f5e9cc'))); plate(sheet_, W-7.4, 31.4, 1.6, 1.7, 2.3, .16, at=(0, my), wob=.22, seed=9, ins=(.4, .9, 1.6, 2.6, 4, 6, 9, 13))
    # the medallion: rays in low relief
    n = 48; V = [(0, cy, 2.2)]; F = []; mi = []
    for i in range(n): a = 2*math.pi*i/n; V.append((math.cos(a)*(R-.8), cy+math.sin(a)*(R-.8), 2.2+(.34 if i % 2 else 0)))
    for i in range(n): F.append((0, 1+i, 1+(i+1) % n)); mi.append(0 if (i//2) % 2 else 1)
    A_, B_ = T['d']; obj('sun', V, F, [mat('s0', A_, 'metal', .06, 0, k=.6, bump=.2, rough=.45, spec=.5, edge=0, ao=.7, aod=3), mat('s1', B_, 'metal', .06, 0, k=.6, bump=.2, rough=.45, spec=.5, edge=0, ao=.7, aod=3)], smooth=False, mi=mi)
    ringf(met, 0, cy, R-.2, .85, 2.7, 1); ringf(body, 0, cy, R-1.35, .35, 2.6, 1)
    if name == 'card0':
        for a in range(8): dome(met, math.cos(a*math.pi/4)*(R-.2), cy+math.sin(a*math.pi/4)*(R-.2), .62, 3.2, .8)
        for sx in (-1, 1):
            for sy in (-1, 1): dome(brass(), sx*(W/2-2.35), sy*(H/2-2.35), 1.0, 2.35, .7)
        for sx in (-1, 1): scroll(met, sx*(W/2-3.4), H/2-3.4, 2.3, -sx, -1, .62, .24)
    else:
        for sx in (-1, 1):
            for sy in (-1, 1): scroll(met, sx*(W/2-3.0), sy*(H/2-3.0), 2.6, -sx, -sy, .84 if sy > 0 else .72, .3); dome(met, sx*(W/2-2.3), sy*(H/2-2.3), 1.7, 2.1, .6); gem(sx*(W/2-2.3), sy*(H/2-2.3), 2.9, 1.05, *T['g'])
        ringf(met, 0, cy+R, 1.9, .4, 3.1, 1); gem(0, cy+R, 2.9, 1.75, *T['g'])
        for a in range(8 if name == 'card1' else 12):
            q = 2*math.pi*(a+.5)/(8 if name == 'card1' else 12)
            if math.sin(q) < .93: dome(met, math.cos(q)*(R-.2), cy+math.sin(q)*(R-.2), .5, 3.3, .8)
        if name == 'card2':
            for sx in (-1, 1):
                for i in range(6): a = math.radians(214+i*13) if sx < 0 else math.radians(326-i*13); leaf_(met, math.cos(a)*(R+.9), cy+math.sin(a)*(R+.9), 2.9, a+sx*-1.25, 2.9, .85, .1*sx)
    shoot(name, 52, 68)
for n_ in TIER: P[n_] = (lambda n: lambda: vcard(n))(n_)
# round buttons: a turned disc of wood in a brass ring
KN = dict(k0=('dfc592', '7a5432', 'fff6dc'), kg=('7da355', '3f5c2c', 'eaf8c8'), ko=('e2a63c', '7d4a18', 'fff2c0'), kr=('b8483c', '5e1e1c', 'ffd0b8'), kb=('4f86ae', '24465e', 'd4efff'), kv=('7c5aa6', '3e2a5c', 'ecd8ff'), kt=('4e9490', '234a4a', 'd0f6ee'), kd=('5a4032', '2c1c16', 'e8c49a'))
def knob(name, c, c2, light):
    reset(); shadow(); n = 72
    def lathe(m, pts):
        V = []; F = []
        for r, z in pts: V += [(math.cos(2*math.pi*i/n)*r, math.sin(2*math.pi*i/n)*r, z) for i in range(n)]
        for a in range(len(pts)-1):
            for i in range(n): j = (i+1) % n; F.append((a*n+i, a*n+j, (a+1)*n+j, (a+1)*n+i))
        F.append(tuple((len(pts)-1)*n+i for i in range(n))); return obj('l', V, F, m)
    lathe(mat('kf', c2, 'wood', .08, 0, k=.6, bump=.4, rough=.5, edge=.25, light=light, ao=.5), [(10, 0), (10, 1.2), (9.8, 1.6), (9.4, 1.85), (9.0, 1.9)]); ringf(brass('kbr', 'd6a040', ao=.8), 0, 0, 8.85, .62, 1.95, 1)
    lathe(mat('kt', c, 'wood', .062, .5, k=.6, bump=.5, rough=.42, spec=.45, edge=.55, light=light, ao=.65, aod=1.2), [(8.5, 1.2), (8.35, 2.0), (8.0, 2.45), (7.5, 2.6), (6.6, 2.5), (5.0, 2.36), (2.5, 2.3), (.6, 2.3)]); shoot(name, 24, 24)
for n_, v_ in KN.items(): P[n_] = (lambda n, v: lambda: knob(n, *v))(n_, v_)
@piece
def compass():  # the ring round the small map
    reset(); shadow(); wd = mat('cw', '6b4428', 'wood', .07, 0, k=.8, bump=.5, rough=.45, edge=.4, light='f0c890'); W = 29; plate(wd, W, W, W/2, 0, 1.7, .6, hole=(W-4.6, W-4.6, W/2-2.3, .4), n=26, step=9); br = brass(); ringf(br, 0, 0, W/2-.75, .5, 1.6, 1, 90); ringf(br, 0, 0, W/2-2.35, .42, 1.55, 1, 90)
    for i in range(24): a = 2*math.pi*i/24; r = W/2-1.55; (dome(br, math.cos(a)*r, math.sin(a)*r, .26, 1.6, .8) if i % 6 else None)
    for i in range(4): a = math.pi/2*i+math.pi/2; c, s = math.cos(a), math.sin(a); r = W/2-1.6; k = 1.45 if i == 0 else 1.0; pts = [(1.7*k, 0), (0, .95*k), (-1.6*k, 0), (0, -.95*k)]; slab(mat('cr', 'b83a34', 'metal', .1, 0, k=.4, bump=.1, rough=.35, spec=.6, edge=.6, light='ffc8b0') if i == 0 else br, [(x*c-y*s+c*r, x*s+y*c+s*r) for x, y in pts], 1.3, 2.35 if i == 0 else 2.1, .3)
    shoot('compass', 32, 32)
@piece
def pring():  # the frame round the hero's face
    reset(); shadow(); wd = mat('cw', '6b4428', 'wood', .09, 0, k=.8, bump=.5, rough=.45, edge=.4, light='f0c890'); W = 16; plate(wd, W, W, W/2, 0, 1.6, .55, hole=(W-3.4, W-3.4, W/2-1.7, .35), n=22, step=9); br = brass(); ringf(br, 0, 0, W/2-.95, .52, 1.6, 1, 72)
    for i in range(5): a = math.radians(196+i*17); leaf_(br, math.cos(a)*(W/2-.6), math.sin(a)*(W/2-.6), 1.6, a+1.15, 2.6, .8, .06)
    shoot('pring', 20, 20)
@piece
def trough():  # iron rim of the bars: 40 x 5.4, open in the middle
    reset(); shadow(); W, H = 36, 5.6; ir = mat('ir', '5a4636', 'metal', .1, 0, k=.6, bump=.2, rough=.4, spec=.5, metal=.2, edge=.6, light='e8c89a', ao=.6); plate(ir, W, H, H/2, 0, 1.2, .4, hole=(W-1.5, H-1.5, H/2-.75, .3), n=12)
    for s in (-1, 1): dome(brass(), s*(W/2-.1), 0, .75, .5, .8)
    shoot('trough', 40, 9)
def tagp(name, c, light, st='e0c08a', w=34, h=12, r=3): reset(); shadow(); plate(mat(name, c, 'leather', .07, 0, k=.8, bump=.55, rough=.5, spec=.35, edge=.35, light=light, ao=.5), w, h, r, 0, 1.1, .45, wob=.1, seed=6); (stitches(thread('ts', st), ring_pts(w-1.9, h-1.9, r-.7, 8, .5), 1.1, .95, .6, .13) if st else None); shoot(name, w+4, h+4)
P['tag'] = lambda: tagp('tag', '4a3022', 'c89060')
P['tagn'] = lambda: tagp('tagn', '343056', '9a94d0', 'b8b0e8')
P['tagd'] = lambda: tagp('tagd', '8a4420', 'f0a868', 'f0c890')
@piece
def plank():  # a dark board with two nails at each end: notices over the game
    reset(); shadow(); W, H = 52, 14; plate(mat('pl', '5c3c26', 'wood', .042, 0, k=.9, bump=.6, rough=.5, spec=.35, edge=.45, light='d8a878', off=(.1, .7)), W, H, 1.5, 0, 1.5, .5, wob=.2, seed=12)
    for sx in (-1, 1):
        for sy in (-1, 1): dome(brass(), sx*(W/2-1.9), sy*(H/2-2.6), .62, 1.45, .7)
    shoot('plank', 56, 18)
TAB = dict(t_craft='a8702a', t_jobs='9a4634', t_party='3f7a78', t_bag='8a5a34', t_gear='4a6688', t_verse='74486e', t_map='5a7a3c', t_beast='a4602c', t_set='66605c')
def tabp(name, c):
    reset(); shadow(); W, H = 26, 18; plate(mat(name, c, 'leather', .06, 0, k=.8, bump=.5, rough=.5, spec=.35, edge=.35, light='ffe0b0', ao=.5), W, H, 3.4, 0, 1.5, .55, wob=.08, seed=7); stitches(thread(), [(-W/2+1.2, -H/2)]+arc(-W/2+3.4, H/2-3.4, 2.2, 180, 90, 8)+arc(W/2-3.4, H/2-3.4, 2.2, 90, 0, 8)+[(W/2-1.2, -H/2)], 1.52, 1.0, .65, .15, closed=False); shoot(name, 30, 22)
for n_, v_ in TAB.items(): P[n_] = (lambda n, v: lambda: tabp(n, v))(n_, v_)
@piece
def seal():  # red wax with a cross pressed into it: closes things
    reset(); shadow(); wax = mat('wax', 'b02c2c', 'cloth', .02, 0, k=.2, bump=0, rough=.28, spec=.6, edge=.35, light='ff9a80', ao=.6, aod=1); V = []; n = 60
    for j, (q, z) in enumerate(((1.0, 0), (1.03, .5), (1.0, .95), (.93, 1.25), (.84, 1.3), (.78, 1.12), (.74, .85), (.70, .8))):
        for i in range(n): a = 2*math.pi*i/n; r = 5.6*(1+(.055*math.sin(a*3+1)+.05*math.sin(a*5+2.2)+.02*math.sin(a*9))*(1 if j < 5 else .25)); V.append((math.cos(a)*r*q, math.sin(a)*r*q, z))
    F = [(j*n+i, j*n+(i+1) % n, (j+1)*n+(i+1) % n, (j+1)*n+i) for j in range(7) for i in range(n)]+[tuple(7*n+i for i in range(n))]; obj('w', V, F, wax)
    for a in (45, 135): c, s = math.cos(math.radians(a)), math.sin(math.radians(a)); tube(mat('wx2', 'ffe2c8', None, rough=.4, edge=.3, ao=.5), [(c*t*2.35, s*t*2.35) for t in (-1, -.5, 0, .5, 1)], .62, 10, z=1.05)
    shoot('seal', 14, 14)
@piece
def ribbon():  # a cloth band with folded ends: 96 x 16
    reset(); shadow(); c = mat('rb', '93382f', 'cloth', .09, 0, k=.6, bump=.35, rough=.75, spec=.1, edge=.25, light='f0a080', ao=.7, aod=2); d = mat('rbd', '5e2220', 'cloth', .09, 0, k=.6, bump=.35, rough=.8, spec=.1, edge=.2, light='c06a58', ao=.7)
    def band(m, x0, x1, y0, h, z, f, n=40, cut=0):
        V = []; F = []
        for i in range(n+1):
            t = i/n; x = x0+(x1-x0)*t
            for j in range(7): v = j/6; k = cut*(1-abs(2*v-1)) if i == n else 0; V.append((x-k*(1 if x1 > x0 else -1), y0+f(x)+(v-.5)*h, z+math.sin(t*9+v)*.12+.25*math.sin(v*math.pi)))
        for i in range(n):
            for j in range(6): a = i*7+j; F.append((a, a+7, a+8, a+1))
        o = obj('b', V, F, m); s_ = o.modifiers.new('s', 'SOLIDIFY'); s_.thickness = .25
    for s in (-1, 1): band(c, s*33, s*47, -2.6, 10, .3, lambda x: 0, 14, 3.4); slab(d, [(s*33.2, -7.4), (s*37.2, -6.2), (s*37.2, -4.6), (s*33.2, -5)], .8, 1.1, .1)
    band(c, -37.4, 37.4, 0, 10.4, 2.0, lambda x: 0, 60)
    for s in (-1, 1): stitches(thread(), [(-36.4, s*4.35), (0, s*4.35), (36.4, s*4.35)], 2.24, 1.1, .75, .14, closed=False)
    shoot('ribbon', 98, 18)
if __name__ == "__main__":
    for n in A: P[n]()
