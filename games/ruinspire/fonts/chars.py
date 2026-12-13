import sys, pathlib
src = pathlib.Path(sys.argv[1])
s = set()
# the 2,350 everyday Hangul syllables of KS X 1001
for hi in range(0xB0, 0xC9):
    for lo in range(0xA1, 0xFF):
        try: s.add(bytes([hi, lo]).decode('euc-kr'))
        except UnicodeDecodeError: pass
hangul = len(s)
# every character the game itself shows
for f in ['main.js', 'index.template.html']:
    s.update((src / f).read_text(encoding='utf-8'))
s.update(chr(c) for c in range(0x20, 0x7f))
s.update('·…★☆×→←↑↓▶◀▲▼♥♡●○■□◆◇※～‘’“”「」『』《》〈〉Ⅱ①②③④⑤%+-')
s = {c for c in s if ord(c) >= 0x20}
open('chars.txt', 'w', encoding='utf-8').write(''.join(sorted(s)))
print('hangul KSX', hangul, 'total chars', len(s))
