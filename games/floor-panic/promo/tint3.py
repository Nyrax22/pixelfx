# tint3.py: red neon of cap.js in the colours of the three doors of video 3 (run after: node cap.js txt3.js meow,whisp,bubb,p1,p2,p3,n1,n2,n3,surp,which)
import numpy as np, os
from PIL import Image
D = os.path.dirname(os.path.abspath(__file__)) + '/cap/'
C = {'amber': (1, .66, .2), 'pink': (1, .36, .72), 'blue': (.28, .76, 1), 'warm': (1, .9, .78)}
def recol(rgb, c, full):  # only what glows red is painted anew: steel keeps its grey
    m = rgb.min(-1, keepdims=True); r = rgb.max(-1, keepdims=True); red = 1. if full else np.clip((r - m - 18) / 60, 0, 1); return rgb * (1 - red) + (m + (r - m) * np.array(C[c])) * red
def tint(n, parts):  # parts: (x0, x1, y0, y1, colour)
    for s in ('', '_g'):
        f = D + n + s + '.png'; a = np.asarray(Image.open(f).convert('RGBA'), dtype=np.float32).copy(); h, w = a.shape[:2]; o = a.copy()
        for x0, x1, y0, y1, c in parts: b = slice(round(y0 * h), round(y1 * h)), slice(round(x0 * w), round(x1 * w)); o[b][..., :3] = recol(a[b][..., :3], c, s == '_g')
        Image.fromarray(o.clip(0, 255).astype(np.uint8)).save(f)
for n, c in (('meow', 'amber'), ('n1', 'amber'), ('p1', 'amber'), ('whisp', 'pink'), ('n2', 'pink'), ('p2', 'pink'), ('surp', 'pink'), ('bubb', 'blue'), ('n3', 'blue'), ('p3', 'blue')): tint(n, [(0, 1, 0, 1, c)])
# 1, 2 OR 3? : every number like its door. The letters are found by the gaps between them
a = np.asarray(Image.open(D + 'which.png').convert('RGBA'), dtype=np.float32); h, w = a.shape[:2]; lit = (a[..., :3].max(-1) > 120) & (a[..., 3] > 200)
def runs(y0, y1):
    q = lit[int(y0 * h):int(y1 * h)].any(0); L = []; s = None
    for x in range(w):
        if q[x] and s is None: s = x
        if s is not None and (not q[x] or x == w - 1): L.append((s, x)); s = None
    return [r for r in L if r[1] - r[0] > 6]
u, l = runs(0, .46), runs(.52, 1); print(u, l); m2 = (u[-1][0] + u[-2][1]) / 2 / w; m3 = (l[1][1] + l[2][0]) / 2 / w
tint('which', [(0, m2, 0, .5, 'amber'), (m2, 1, 0, .5, 'pink'), (0, m3, .5, 1, 'warm'), (m3, 1, .5, 1, 'blue')])
