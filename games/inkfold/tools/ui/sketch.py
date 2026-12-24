"""Pen drawings with a light wash for the empty corners of the journal.
python tools/ui/sketch.py <folder of sketch.mjs> [name …]  →  assets/img/ui/sk_<name>.webp
Every face is hatched in its own direction (taken from the picture of the surface directions), darker parts are crossed, outlines are drawn with a pen that presses unevenly."""
import sys, os, glob, math
import numpy as np
from PIL import Image
from scipy import ndimage as nd
SRC = sys.argv[1] + '/sk'; HERE = os.path.dirname(os.path.abspath(__file__)); OUT = os.environ.get('SK_OUT') or os.path.join(HERE, '../../assets/img/ui')
INK = np.array([58, 36, 22], float)
def ss(a, b, x): t = np.clip((x-a)/(b-a), 0, 1); return t*t*(3-2*t)
def noise(h, w, s, seed, o=3):
    """Soft noise 0..1 with features of about s pixels."""
    r = np.random.default_rng(seed); out = np.zeros((h, w)); amp = 1; tot = 0
    for i in range(o):
        k = max(2, s/2**i); g = r.random((int(h/k)+4, int(w/k)+4)); y, x = np.mgrid[0:h, 0:w]/k; out += amp*nd.map_coordinates(g, [y+1, x+1], order=1 if i else 3, mode='nearest'); tot += amp; amp *= .5
    out /= tot; return np.clip((out-.5)*1.7+.5, 0, 1)
def hatch(h, w, ang, gap, wide, seed):
    """Lines of the given spacing; ang: one angle, or one per pixel (steps of 15 degrees). wide: 0..1 how much of the gap is ink."""
    y, x = np.mgrid[0:h, 0:w].astype(float); wob = (noise(h, w, 90, seed)-.5)*gap*1.5+(noise(h, w, 22, seed+1)-.5)*gap*.45; press = .72+.6*noise(h, w, 34, seed+2); out = np.zeros((h, w)); steps = np.unique(ang) if isinstance(ang, np.ndarray) else [ang]
    for a in steps:
        t = (x*math.sin(a)+y*math.cos(a)+wob)/gap; d = np.abs(t-np.round(t))*gap; half = wide*press*gap*.5; v = np.clip(half-d+.55, 0, 1)*np.clip(half*3, 0, 1); out = np.where(ang == a, v, out) if isinstance(ang, np.ndarray) else v
    return out
def edges(f, s): return np.hypot(nd.gaussian_filter(f, s, order=(0, 1)), nd.gaussian_filter(f, s, order=(1, 0)))
def draw(k, seed):
    c = np.asarray(Image.open(f'{SRC}/{k}.png').convert('RGBA'), float); n = np.asarray(Image.open(f'{SRC}/{k}_n.png').convert('RGBA'), float)
    pad = 46; c = np.pad(c, ((pad, pad), (pad, pad), (0, 0))); n = np.pad(n, ((pad, pad), (pad, pad), (0, 0))); h, w = c.shape[:2]; al = c[..., 3]/255; rgb = c[..., :3]/255
    L = rgb @ np.array([.30, .59, .11]); L = np.where(al > .02, L, 1); lit = nd.gaussian_filter(L*al, 1.1)/np.maximum(nd.gaussian_filter(al, 1.1), .02); inside = ss(.35, .75, al)
    lo, hi = np.percentile(lit[al > .6], [4, 96]); tone = np.clip((lit-lo)/(hi-lo), 0, 1)**(.72 if k == 'four' else 1)
    # direction of the strokes: across the slope of the surface, in steps, and calm where the surface is restless (leaves, fur)
    has = (n[..., 3] > 200) & (al > .6); nx = nd.gaussian_filter(np.where(has, n[..., 0]/127.5-1, 0), 2.2); ny = nd.gaussian_filter(np.where(has, n[..., 1]/127.5-1, 0), 2.2); lean = np.hypot(nx, ny); a = np.arctan2(nx, -ny); a = np.where(lean > .22, a, .72)
    var = nd.gaussian_filter(edges(nx, 1.5)+edges(ny, 1.5), 7); a = np.where(var > .055, .72, a); a = np.mod(a, math.pi); q = np.round(a/(math.pi/12)).astype(int) % 12; best = np.zeros((h, w)); sel = np.zeros((h, w), int)
    for i in range(12): m = nd.uniform_filter((q == i).astype(float), 13); sel = np.where(m > best, i, sel); best = np.maximum(best, m)
    ang = sel*(math.pi/12); gap = 7.6
    l1 = hatch(h, w, ang, gap, np.clip((.70-tone)*.95, 0, .42), seed); l2 = hatch(h, w, np.mod(ang+math.pi/3, math.pi), gap*1.05, np.clip((.40-tone)*1.15, 0, .40), seed+7); l3 = hatch(h, w, .15, gap*.8, np.clip((.17-tone)*2.2, 0, .42), seed+13); lines = np.maximum(np.maximum(l1, l2*.95), l3*.9)*inside
    # contours: the outline (heavier below and on the right, away from the light), the folds, and the seams of colour
    gone = np.clip(.62+.75*noise(h, w, 60, seed+20), 0, 1); y, x = np.mgrid[0:h, 0:w]; ga = nd.gaussian_filter(al, 1.5, order=(1, 0)); gb = nd.gaussian_filter(al, 1.5, order=(0, 1)); shade = np.clip(.5-(ga*.8+gb*.5)*3.2, .15, 1)
    rim = ss(.05, .16, edges(al, 1.0+.0)*1.0)*1.0; rim2 = ss(.05, .15, edges(al, 2.1))*ss(.45, .85, shade); fold = np.zeros((h, w))
    for i in range(3): fold = np.maximum(fold, edges(np.where(has, n[..., i]/255, .5), 1.0))
    fold = ss(.045, .11, fold)*(1-ss(.09, .16, var)*.7)*(al > .5); seam = ss(.035, .085, edges(lit, 1.2))*(al > .5)*.8
    pen = np.maximum(np.maximum(rim, rim2), np.maximum(fold*.92*gone, seam*gone)); ink = np.clip(np.maximum(pen, lines*.88), 0, 1)
    # the ground: loose level strokes under what stands on it
    rows = np.where(al.max(1) > .5)[0]; cols = np.where(al.max(0) > .5)[0]; y0, y1, x0, x1 = rows[0], rows[-1], cols[0], cols[-1]; wash_g = 0
    if k not in ('carp', 'moth', 'four'):
        low = np.where(al > .5, y, 0).max(0).astype(float); cx = np.where(low > y1-210)[0]; low = np.interp(np.arange(w), cx, nd.maximum_filter1d(low, 31)[cx]); low = nd.gaussian_filter1d(low, 14); foot = np.zeros(w); foot[cx] = 1; foot = np.clip(nd.gaussian_filter1d(foot, 24)*1.5, 0, 1); near = np.clip(1-np.abs(y-(low[None, :]-8))/24, 0, 1)*foot[None, :]*(1-.6*noise(1, w, 70, seed+33)); g = hatch(h, w, .03, 7.0, near*.40*(.4+noise(h, w, 46, seed+31)), seed+30)*(near > .08); ink = np.maximum(ink, g*(1-ss(.3, .7, al))*.9); wash_g = near*(1-ss(.3, .7, al))*.35
    if k == 'carp':
        wv = np.zeros((h, w)); r = np.random.default_rng(3)
        for _ in range(34): cy = r.uniform(y0+20, y1+16); cx = r.uniform(x0, x1); ln = r.uniform(60, 190); t = np.clip(1-((x-cx)/ln)**2, 0, 1); d = np.abs(y-(cy+3.2*np.sin(x/19+cy))); wv = np.maximum(wv, np.clip(1.7*np.sqrt(t)-d+.4, 0, 1)*(t > 0))
        ink = np.maximum(ink, wv*(1-ss(.2, .6, nd.gaussian_filter(al, 6)))*.8)
    ink *= .80+.35*noise(h, w, 13, seed+40)
    # the wash: the own colour, quietened, a little beside the lines, with a darker rim where the water dried
    soft = np.stack([nd.gaussian_filter(rgb[..., i]*al, 3.2) for i in range(3)], -1)/np.maximum(nd.gaussian_filter(al, 3.2), .03)[..., None]; grey = (soft @ np.array([.30, .59, .11]))[..., None]; hue = grey+(soft-grey)*.52; hue = hue*np.array([1.0, .94, .80]); dx, dy = (noise(h, w, 40, seed+50)-.5)*11+3, (noise(h, w, 40, seed+51)-.5)*11+2; A = nd.map_coordinates(nd.gaussian_filter(al, 1.6), [y-dy, x-dx], order=1); hue = np.stack([nd.map_coordinates(hue[..., i], [y-dy, x-dx], order=1, mode='nearest') for i in range(3)], -1); body = ss(.42, .62, A); rimw = np.clip(body-ss(.42, .62, nd.gaussian_filter(A, 7)), 0, 1); W = body*(.42+.20*noise(h, w, 70, seed+52)+.12*(noise(h, w, 9, seed+53)-.5))+rimw*.16; W = np.clip(W+wash_g, 0, .8)
    col = np.where((np.asarray(wash_g) > .02)[..., None] & (body < .1)[..., None], np.array([.50, .40, .30]), hue) if not np.isscalar(wash_g) else hue
    a_ = np.clip(ink*.94, 0, 1); A_ = a_+W*(1-a_); out = (INK/255*a_[..., None]+col*(W*(1-a_))[..., None])/np.maximum(A_, 1e-4)[..., None]
    m = 26; b = (max(0, x0-m), max(0, y0-m), min(w, x1+m), min(h, y1+m)); im = Image.fromarray((np.clip(np.concatenate([out, A_[..., None]], -1), 0, 1)*255).astype('uint8'), 'RGBA').crop(b); s = min(1, 700/im.width, 520/im.height); im = im.resize((round(im.width*s), round(im.height*s)), Image.LANCZOS)
    f = f'{OUT}/sk_{k}.webp'; im.save(f, quality=60, alpha_quality=45, method=6); print(k, im.size, os.path.getsize(f)//1024, 'KB', flush=True)
names = sys.argv[2:] or sorted(os.path.basename(f)[:-6] for f in glob.glob(SRC+'/*_n.png'))
for i, k in enumerate(names): draw(k, 100+sum(map(ord, k)))
