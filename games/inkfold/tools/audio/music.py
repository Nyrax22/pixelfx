"""python music.py <outdir> [song ...] : renders every song in both versions and writes music.json"""
import sys, json, os
from multiprocessing import Pool
import engine
from songs import SONGS


def one(a):
    name, out = a; s = SONGS[name](); r = engine.build(s, out); return name, r


if __name__ == '__main__':
    out = sys.argv[1]; names = sys.argv[2:] or list(SONGS); os.makedirs(out, exist_ok=True); f = os.path.join(out, 'music.json'); J = json.load(open(f)) if os.path.exists(f) else {}
    with Pool(4) as p:
        for n, r in p.imap_unordered(one, [(n, out) for n in names]):
            J[n] = r['len']; print(n, r['len'], 's', 'lufs', r['lufs'], 'peak', r['peak'], [os.path.getsize(os.path.join(out, n + x + '.mp3')) // 1024 for x in ('', '_2d')], 'KB', flush=True)
            for q in r['lint']: print('   ', *q)
    json.dump(dict(sorted(J.items())), open(f, 'w'), indent=0)
