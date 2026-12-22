"""Cuts the four OFL fonts down to the characters the game uses -> assets/fonts/*.woff2.
Run again after changing text: python tools/fonts.py (needs fonttools and brotli)."""
import glob, os
from fontTools import subset
from fontTools.ttLib import TTFont

os.chdir(os.path.join(os.path.dirname(os.path.abspath(__file__)), '..'))
text = ''.join(open(f, encoding='utf8').read() for f in glob.glob('src/**/*.js', recursive=True) + ['index.html'])
chars = {c for c in text if ord(c) >= 32 and ord(c) != 127} | {chr(c) for c in range(32, 127)} | set('·…—–‘’“”×÷±→←↑↓▲▼▶◀★☆♥♡✓✕◆■□●○°%')
FONTS = {
    'jua': 'node_modules/@expo-google-fonts/jua/400Regular/Jua_400Regular.ttf',
    'gowun': 'node_modules/@expo-google-fonts/gowun-batang/700Bold/GowunBatang_700Bold.ttf',
    'galmuri': 'node_modules/galmuri/dist/Galmuri11.ttf',
    'galmuri-b': 'node_modules/galmuri/dist/Galmuri11-Bold.ttf',
}
os.makedirs('assets/fonts', exist_ok=True)
for name, src in FONTS.items():
    font = TTFont(src); have = set(font.getBestCmap()); want = {ord(c) for c in chars}
    o = subset.Options(); o.flavor = 'woff2'; o.layout_features = ['kern', 'liga', 'ccmp', 'locl']; o.hinting = False; o.desubroutinize = True; o.name_IDs = [0, 1, 2, 13, 14]; o.notdef_outline = True
    s = subset.Subsetter(o); s.populate(unicodes=want & have); s.subset(font); out = f'assets/fonts/{name}.woff2'; subset.save_font(font, out, o)
    miss = ''.join(chr(c) for c in sorted(want - have) if c > 127)
    print(f'{out}: {os.path.getsize(out) // 1024} KB, {len(want & have)} glyphs, missing: {miss[:60]}')
