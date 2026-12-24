# Cuts the finished icon picture into every size a phone, a tablet or a browser asks for.
# usage: python3 cut.py wide.png [crop=0.07]      wide.png fills the whole square; its outer part may be masked away by the phone
import os, sys
from PIL import Image, ImageDraw, ImageFilter
wide = Image.open(sys.argv[1]).convert('RGB'); k = float(sys.argv[2]) if len(sys.argv) > 2 else .07; n = wide.width; m = round(n * k); near = wide.crop((m, m, n - m, n - m)); out = os.path.join(os.path.dirname(os.path.abspath(__file__)), '..', '..', 'assets', 'site'); key = os.path.join(out, '..', 'img', 'key.webp')
def size(q, s, sharp=0):
    r = q.resize((s, s), Image.LANCZOS); return r.filter(ImageFilter.UnsharpMask(.8, sharp, 0)) if sharp else r
def rounded(q, r=.225):
    s = q.width; a = Image.new('L', (s * 4, s * 4)); ImageDraw.Draw(a).rounded_rectangle((0, 0, s * 4 - 1, s * 4 - 1), round(s * 4 * r), fill=255); q = q.convert('RGBA'); q.putalpha(a.resize((s, s), Image.LANCZOS)); return q
for s in (192, 512): size(wide, s, 40 if s < 300 else 0).save(f'{out}/maskable-{s}.png', optimize=True); rounded(size(near, s, 40 if s < 300 else 0)).save(f'{out}/icon-{s}.png', optimize=True)
rounded(size(near, 48, 70)).save(f'{out}/icon-48.png', optimize=True); size(near, 180, 40).save(f'{out}/icon-180.png', optimize=True); size(near, 420).save(key, quality=86, method=6)
print({f: os.path.getsize(f'{out}/{f}') for f in sorted(os.listdir(out)) if f.endswith('.png')}, os.path.getsize(key))
