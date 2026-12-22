"""The score of Inkfold. Every place has its own tune; the opening leap of the main theme (a fifth up,
then steps down) keeps coming back, and the Flat King's motif is the same rhythm on a single pitch."""
from engine import Song

GM = dict(piano=0, harpsi=6, celesta=8, glock=9, mbox=10, vibes=11, marimba=12, xylo=13, bells=14, dulci=15, organ=19, accord=21, nylon=24, steel=25, abass=32, violin=40, viola=41, cello=42, cbass=43, trem=44, pizz=45, harp=46, timp=47, strings=48, slow=49,
          choir=52, oohs=53, trumpet=56, trombone=57, tuba=58, muted=59, horn=60, brass=61, oboe=68, enghorn=69, bassoon=70, clar=71, piccolo=72, flute=73, recorder=74, pan=75, whistle=78, ocarina=79, glass=92, crystal=98, kalimba=108, fiddle=110, taiko=116, tom=117)
SONGS = {}


def song(f): SONGS[f.__name__] = f; return f


def inst(s, **k):
    """name = (GM name, dB, pan, reverb, extra)"""
    for id, (g, db, pan, rev, *x) in k.items():
        o = dict(x[0]) if x else {}; sus = g in ('violin', 'viola', 'cello', 'cbass', 'strings', 'slow', 'choir', 'oohs', 'trumpet', 'trombone', 'tuba', 'muted', 'horn', 'brass', 'oboe', 'enghorn', 'bassoon', 'clar', 'piccolo', 'flute', 'recorder', 'pan', 'whistle', 'ocarina', 'glass', 'accord', 'organ', 'fiddle', 'trem'); o.setdefault('sus', sus); s.part(id, GM[g], db, pan, rev, **o)


def kit(s, id='kit', prog=48, db=-9, rev=.3, **o): s.part(id, prog, db, 0, rev, drum=True, hum=.004, **o)


THEME = 'd5q a5q. g5e f+5q | e5h. c+5e d5e | d5q b5q. a5e f+5q | g5h. a5e b5e | a5q d6q. c+6e b5q | b5q g5q. f+5e e5q | d5h e5q. f+5e | d5h. r q'
THEME_C = 'D | A/C# | Bm | G | D/F# | Em7 | Asus4 A | D'
THEME_B = 'b5q. a5e f+5h | a5q. e5e c+5h | d5q g5q b5q. a5e | a5h. f+5e a5e | b5q. a5e g5q b5q | a5q. g5e f+5q d5q | e5q g5q b5q d6q | d6h c+6q e6q'
THEME_BC = 'Bm | F#m7 | G | D/F# | Em7 | D/F# | Gadd9 | Asus4 A'


@song
def title():
    s = Song('title', 80, seed=4, target=-18, room=2.6)
    inst(s, harp=('harp', -9, -.35, .4), cel=('celesta', -13, .4, .5), flute=('flute', -2, .1, .4), str=('strings', -9, -.05, .4, dict(hp=150)), vln=('strings', -2, -.25, .4), cello=('cello', -7, .3, .35), horn=('horn', -7, .25, .45), choir=('choir', -12, 0, .55, dict(hp=200)), cb=('cbass', -10, .15, .25), glock=('glock', -15, .45, .5), timp=('timp', -12, 0, .4)); kit(s, db=-16)
    intro = 'Dadd9 | Gadd9/D | Dadd9 | A7sus4'; s.arp('harp', 0, intro, '0 2 1 3 2 4 3 5', .5, 50, 69, 4, 62, ring=1.6, chip='p3', cv=60); s.mel('cel', 0, 'a5q d6q e6h | b5q d6q a6h | f+6q. e6e d6h | e6q d6q b5q a5q', 66, chip='p1', cv=46)
    s.pad('str', 2, 'Dadd9 | A7sus4', 50, 70, 4, 52)
    for b, m in ((4, 0), (24, 1)):
        s.arp('harp', b, THEME_C, '0 2 1 3 2 4 3 2', .5, 50, 69, 4, 60, ring=1.4, chip='p3', cv=62); s.pad('str', b, THEME_C, 52, 71, 4, 58 + 8 * m); s.bass('cb', b, THEME_C, 'R@0/4', 28, 66)
        s.mel(['flute', 'cel'] if not m else ['vln', 'flute'], b, THEME, 82 + 6 * m, chip='p1', over=THEME_C)
        if m: s.mel('vln', b, THEME, 74, tr=-12); s.pad('choir', b, THEME_C, 57, 74, 3, 62); s.mel('horn', b, 'f+4h. e4q | e4w | d4h. f+4q | g4h d4h | f+4h. d4q | g4h. b4q | a4h c+5h | a4h. r q', 74, chip='p2', cv=60)
    s.arp('harp', 12, THEME_BC, '0 1 2 3 4 3 2 1', .5, 50, 69, 4, 64, ring=1.4, chip='p3', cv=62); s.pad('str', 12, THEME_BC, 52, 72, 4, 66); s.bass('cb', 12, THEME_BC, 'R@0/2 5@2/2', 28, 72); s.mel('vln', 12, THEME_B, 84, chip='p1', over=THEME_BC); s.mel('horn', 12, 'd4w | c+4w | b3h d4h | f+4w | g4h e4h | f+4w | g4h b4h | a4w', 72, chip='p2', cv=58); s.pad('choir', 16, 'Em7 | D/F# | Gadd9 | Asus4 A', 57, 74, 3, 64)
    full = THEME_C; s.mel(['vln', 'glock'], 20, 'd5q a5q. g5e f+5q | e5h. c+5e d5e | d5q b5q. a5e f+5q | g5h. a5e b5e', 92, chip='p1'); s.mel('vln', 20, 'd4q a4q. g4e f+4q | e4h. c+4e d4e | d4q b4q. a4e f+4q | g4h. a4e b4e', 84); s.pad('str', 20, 'D | A/C# | Bm | G', 50, 72, 4, 76); s.arp('harp', 20, 'D | A/C# | Bm | G', '0 1 2 3 4 5 4 3', .5, 50, 69, 4, 70, ring=1.2, chip='p3', cv=64); s.bass('cb', 20, 'D | A/C# | Bm | G', 'R@0/2 R@2/2', 28, 84); s.pad('choir', 20, 'D | A/C# | Bm | G', 57, 76, 4, 74); s.mel('horn', 20, 'f+4q d5q. c+5e a4q | a4h. e4q | f+4q d5q. c+5e d5q | b4h d5h', 84, chip='p2', cv=66)
    s.roll('timp', 76, 4, 45, 24, 88); s.note('timp', 80, 2, 38, 100); s.drums('kit', 20, 4, {57: 'x...............', 36: 'x.......x.......'}, .5, 70, chip=False); del full
    s.mel('cel', 32, 'f+5e a5e d6e e6e f+6h | g5e b5e d6e f+6e a6h', 60, chip='p1', cv=40); s.arp('harp', 32, 'Dadd9 | A7sus4', '0 1 2 3 4 5 6 7', .5, 50, 69, 4, 58, ring=2, chip='p3', cv=50); s.pad('str', 32, 'Dadd9 | A7sus4', 52, 71, 4, 50); return s


@song
def soft():
    s = Song('soft', 66, seed=9, target=-20, room=2.8)
    inst(s, piano=('piano', -3, -.1, .35), low=('piano', -9, -.1, .35), str=('slow', -9, .1, .45, dict(hp=160)), cello=('cello', -7, .3, .4), cel=('celesta', -15, .4, .55), ob=('oboe', -6, .15, .45))
    for b in (0, 8):
        s.arp('low', b, THEME_C, '0 2 3 4 3 2 3 2', .5, 45, 66, 4, 50, ring=1.6, chip='p3', cv=48); s.mel('piano' if not b else ['ob', 'piano'], b, THEME, 68 + b // 2, tr=0, chip='p1', over=THEME_C, cv=66); s.bass(None, b, THEME_C, 'R@0/4', 33, 60)
        if b: s.pad('str', b, THEME_C, 52, 70, 4, 56); s.mel('cello', b, 'f+3w | e3w | d3h f+3h | g3h b3h | a3h f+3h | g3h e3h | a3w | d3h. r q', 66, chip='p2', cv=50)
    c = 'Bm | F#m7 | G | D/F# | Em7 | D/F# | Gadd9 | Asus4 A'; s.arp('low', 16, c, '0 1 2 3 4 3 2 1', .5, 45, 66, 4, 52, ring=1.6, chip='p3', cv=48); s.pad('str', 16, c, 52, 72, 4, 60); s.mel(['piano', 'cel'], 16, THEME_B, 72, chip='p1', over=c, cv=66); s.mel('cello', 16, 'd3w | c+3w | b2h d3h | f+3w | g3h e3h | f+3w | g3h b3h | a3w', 66, chip='p2', cv=50); s.bass(None, 16, c, 'R@0/4', 33, 60); return s


@song
def hub():
    s = Song('hub', 138, 3, seed=2, target=-18.5, room=1.5)
    inst(s, acc=('accord', -5, .2, .25), clar=('clar', -3, -.15, .3), gtr=('nylon', -7, .35, .2), pizz=('pizz', -9, -.3, .3), cb=('abass', -7, 0, .15), str=('strings', -11, 0, .35, dict(hp=180)), glock=('glock', -16, .5, .4), flute=('flute', -5, .15, .35)); kit(s, prog=40, db=-15, rev=.2)
    A = 'G | D/F# | Em | Bm | C | G/B | Am7 | D7 | G | D/F# | Em | Bm | C | D7 | G | G'; B = 'C | G/B | Am7 | Em | C | G/D | A7 | D7 | G | D/F# | Em | Bm | C | D7 | G | G'
    ma = 'b4q d5q g5q | a5h f+5q | g5q e5q b4q | d5h. | e5q g5q c6q | b5q. a5e g5q | a5q g5q e5q | f+5h. | b4q d5q g5q | a5h d6q | b5q g5q e5q | f+5h d5q | e5q c5q e5q | d5q c5q a4q | b4q a4q b4q | g4h r q'
    mb = 'e5e f+5e g5q e5q | d5h b4q | c5e d5e e5q c5q | b4h. | e5e f+5e g5q c6q | b5h g5q | a5q. g5e e5q | f+5q a5q c6q | b5q. a5e g5q | a5q f+5q d5q | g5q e5q g5q | f+5h. | e5q g5q e5q | d5q e5q f+5q | g5h. | g5h r q'
    for i, (b, m, c) in enumerate(((0, ma, A), (16, mb, B), (32, ma, A), (48, mb, B))):
        s.bass('cb', b, c, 'R@0/1', 31, 80); s.hits('gtr', b, c, '.xo', 1, 55, 72, 3, 66, .5, chip='p3', cv=46)
        lead = ['clar', ['flute', 'glock'], ['acc', 'clar'], ['acc', 'flute']][i]; s.mel(lead, b, m, 84, chip='p1', over=c)
        if i in (1, 3): s.pad('str', b, c, 55, 74, 3, 56)
        if i == 2: s.pad('str', b, c, 55, 74, 3, 60); s.mel('pizz', b, 'g4e a4e b4e a4e g4q | f+4e a4e d5e a4e f+4q | e4e g4e b4e g4e e4q | d4e f+4e b4e f+4e d4q | c4e e4e g4e e4e c5q | b3e d4e g4e d4e b4q | a4e g4e e4e g4e c5q | a4e f+4e d4e f+4e a4q | g4e a4e b4e a4e g4q | f+4e a4e d5e a4e f+4q | e4e g4e b4e g4e e4q | d4e f+4e b4e f+4e d4q | c4e e4e g4e e4e c5q | f+4e a4e c5e a4e f+4q | g4e b4e d5e b4e g4q | g4q r h', 70, chip='p2', cv=50)
        s.drums('kit', b, 16, {54: '.xo', 36: 'x..' if i else 'o..'}, 1, 58)
    return s


@song
def meadow():
    s = Song('meadow', 118, seed=5, target=-18, room=1.7)
    inst(s, gtr=('steel', -8, -.4, .2), g2=('nylon', -9, .4, .2), fl=('flute', -3, .1, .35), whis=('recorder', -8, -.1, .4), str=('strings', -9, 0, .35, dict(hp=170)), vln=('strings', -4, -.2, .35), horn=('horn', -7, .3, .4), cb=('abass', -7, 0, .15), glock=('glock', -16, .5, .4)); kit(s, prog=40, db=-12, rev=.2); kit(s, 'orc', 48, -16, .4)
    A1 = 'D | Dsus2 | G | A | Bm | G | Em7 | A'; A2 = 'D | D/F# | G | A | Bm | G | A | D'; B = 'C | G | D | A | G | F#m | Em7 | A7sus4'
    m1 = 'a5q. f+5e d5q e5e f+5e | e5q. d5e a4h | b4q d5q g5q. f+5e | e5h. c+5e d5e | f+5q. e5e d5q f+5q | g5q. f+5e g5q b5q | b5q. a5e g5q f+5q | e5h a5h'
    m2 = 'a5q. f+5e d5q e5e f+5e | a5q. b5e d6h | b5q. a5e g5q d5q | e5h. f+5e g5e | f+5q. g5e a5q b5q | d6q. b5e g5h | a5q. g5e e5q c+5q | d5w'
    mb = 'e5q g5q c6q. b5e | b5q. a5e g5h | f+5q a5q d6q. c+6e | c+6q. b5e a5h | b5q g5q d5q g5q | a5q. f+5e c+5h | e5q f+5q g5q b5q | a5h. r q'
    form = ((0, m1, A1, 'fl', 0), (8, m2, A2, ['fl', 'whis'], 1), (16, mb, B, 'vln', 2), (24, m1, A1, ['vln', 'fl'], 3), (32, m2, A2, ['vln', 'glock'], 3))
    for b, m, c, who, lv in form:
        s.arp('gtr', b, c, '0 2 3 2 4 2 3 2', .5, 50, 67, 4, 66, ring=.9, chip='p3', cv=58); s.arp('g2', b, c, '4 3 2 3 1 3 2 3', .5, 55, 72, 4, 56, ring=.9); s.bass('cb', b, c, 'R@0/1.5 R@1.5/.5 5@2/1.5 8@3.5/.5', 31, 82); s.mel(who, b, m, 86, chip='p1', over=c)
        if lv > 0: s.pad('str', b, c, 54, 73, 4, 58 + 4 * lv)
        if lv > 1: s.mel('horn', b, {16: 'g4w | b4h d5h | a4w | e4h a4h | b4h g4h | a4h f+4h | g4h b4h | a4w', 24: 'f+4w | e4h. a4q | d4h g4h | e4w | f+4h b4h | g4w | b4h g4h | c+5w', 32: 'f+4w | a4h. f+4q | g4h b4h | a4w | d5h b4h | g4w | e4h g4h | f+4w'}[b], 78, chip='p2', cv=60)
        s.drums('kit', b, 8, {36: 'x..xo.x.' if lv else 'x...x...', 54: '..x...x.', 70: 'xoxoxoxo', 38: '....o..o' if lv > 1 else '........'}, .5, 66)
    s.drums('orc', 16, 1, {57: 'x.......'}, .5, 60, chip=False); s.drums('orc', 24, 1, {57: 'X.......'}, .5, 66, chip=False); return s


@song
def grove():
    s = Song('grove', 94, seed=6, target=-19, room=2.8)
    inst(s, kal=('kalimba', -7, -.4, .4), mar=('marimba', -8, .4, .35), pan=('pan', -4, .05, .5), oca=('ocarina', -8, -.15, .5), harp=('harp', -11, .3, .5), str=('slow', -10, 0, .5, dict(hp=170)), choir=('oohs', -13, 0, .6, dict(hp=220)), cello=('cello', -8, .25, .4), cb=('cbass', -11, 0, .3)); kit(s, 'perc', 8, -15, .4)
    A = 'Em9 | Em9 | Cmaj7 | Cmaj7 | Am9 | Am9 | Bm7 | Bm7'; B = 'G | D/F# | Em | C | G | D | Am7 | Bsus4 B'
    ma = 'e5h. f+5e g5e | f+5q. d5e b4h | g5h. a5e b5e | a5q. g5e e5h | b5q. a5e e5h | g5q. e5e c5h | d5q e5q f+5q a5q | f+5h. r q'
    mb = 'b5q. a5e g5q d5q | a5h f+5h | g5q. f+5e e5q b4q | e5h. d5e c5e | d5q g5q b5q. a5e | a5q. f+5e d5h | c5q e5q g5q a5q | e5h d+5h'
    for b, m, c, k in ((0, ma, A, 0), (8, mb, B, 1), (16, ma, A, 2), (24, mb, B, 3)):
        s.arp('kal', b, c, '0 3 2 4 1 3 2 5', .5, 52, 69, 4, 68, ring=1, chip='p3', cv=60); s.bass('cb', b, c, 'R@0/4', 28, 66)
        if k: s.arp('mar', b, c, '- 2 - 1 - 3 - -', .5, 57, 76, 4, 58, ring=.6)
        s.mel('pan' if k != 2 else ['pan', 'oca'], b, m, 80, chip='p1', over=c)
        if k in (1, 3): s.pad('str', b, c, 52, 72, 4, 58); s.mel('cello', b, 'g3w | f+3w | e3h g3h | c4h g3h | b3w | a3h f+3h | g3h c4h | b3w', 68, chip='p2', cv=52)
        if k >= 2: s.pad('choir', b, c, 57, 76, 3, 56); s.pad('str', b, c, 52, 70, 4, 50) if k == 2 else None
        s.drums('perc', b, 8, {70: 'x.o.x.o.', 77: '...x....' if k else '........', 63: 'o..o..o.' if k else 'o.......', 64: '......x.' if k > 1 else '........'}, .5, 58)
        s.arp('harp', b, c, '0 1 2 3 4 5 6 7 - - - - - - - -', .25, 52, 69, 4, 52, ring=2) if k in (1, 2) else None
    return s


@song
def grave():
    s = Song('grave', 122, 3, seed=7, target=-19, room=2.3)
    inst(s, box=('mbox', -4, .2, .45), cel=('celesta', -11, -.3, .45), pizz=('pizz', -6, -.25, .35), bsn=('bassoon', -4, .15, .3), vln=('violin', -8, -.1, .5), str=('trem', -13, 0, .45, dict(hp=200)), cb=('pizz', -8, .05, .3, dict(lp=900)), cl=('clar', -7, .3, .4), choir=('oohs', -14, 0, .6, dict(hp=220))); kit(s, 'perc', 48, -17, .35)
    A = 'Cm | Cm | Ab | G | Cm | Cm | Fm | G | Cm | Eb | Ab | Fm | Cm/G | G7 | Cm | Cm'; B = 'Fm | Fm | Cm | Cm | Dm7b5 | G7 | Cm | C7 | Fm | Fm | Cm | Cm | Ab7 | G7 | Cm | G7'
    ma = 'g5q e-5q c5q | g5q a-5q g5q | c6q a-5q e-5q | d5h b4q | c5q e-5q g5q | c6q b5q c6q | a-5q f5q c5q | g5h. | g5q e-5q c5q | b-5q g5q e-5q | c6q a-5q e-5q | f5q a-5q c6q | e-6q d6q c6q | b5q g5q f5q | e-5q. d5e c5q | c5h r q'
    mb = 'c4e d-4e c4q a-3q | f3h a-3q | g3e a-3e g3q e-3q | c3h. | d3q f3q a-3q | g3q b3q d4q | e-4q. d4e c4q | b-3h. | a-3e b-3e c4q f3q | a-3h c4q | g3e a-3e g3q e-3q | g3h. | c4q e-4q g-4q | f4q d4q b3q | c4h. | r h.'
    for b, m, c, k in ((0, ma, A, 0), (16, mb, B, 1), (32, ma, A, 2)):
        s.bass('cb', b, c, 'R@0/1', 36, 84); s.hits('pizz', b, c, '.xx', 1, 55, 72, 3, 66, .4, chip='p3', cv=50)
        if k == 1: s.mel('bsn', b, m, 90, chip='p1', over=c, tr=0); s.mel('cel', b, 'r h. | a-5e c6e f6e c6e a-5q | r h. | g5e c6e e-6e c6e g5q | r h. | b5e d6e f6e d6e b5q | r h. | b-5e c6e e6e c6e b-5q | r h. | a-5e c6e f6e c6e a-5q | r h. | e-6e c6e g5e c6e e-6q | r h. | r h. | c6e g5e e-5e g5e c6q | b5e d6e g6e f6e d6e b5e', 60, chip='p2', cv=44)
        else: s.mel(['box', 'cel'] if k else 'box', b, m, 84, chip='p1', over=c)
        if k == 2: s.mel('vln', b, 'g4h. | e-4h. | e-4h. | d4h. | g4h. | g4h. | a-4h. | b4h. | c5h. | b-4h. | a-4h. | a-4h. | g4h. | f4h. | e-4h. | e-4h r q', 66, chip='p2', cv=50); s.pad('str', b, c, 55, 74, 3, 56); s.mel('cl', b, 'r q e-4e d4e c4q | r q c4e d4e e-4q | r q c4e d-4e c4q | r q b3e c4e d4q | r q e-4e d4e c4q | r q e-4e d4e c4q | r q f4e g4e a-4q | r q g4e a-4e g4q | r q e-4e d4e c4q | r q g4e f4e e-4q | r q a-4e g4e a-4q | r q a-4e g4e f4q | r q e-4e f4e g4q | r q g4e a-4e b4q | c5q g4q e-4q | c4h r q', 68)
        if k: s.pad('choir', b, c, 55, 72, 3, 50)
        s.drums('perc', b, 16, {39: '.xx' if k else '..x', 36: 'x..' if k else 'o..', 81: 'o.....'}, 1, 60)
    return s


@song
def crypt():
    s = Song('crypt', 74, seed=8, target=-19.5, room=3.2)
    inst(s, hpc=('harpsi', -10, -.3, .35), cello=('cello', -3, .1, .45), org=('organ', -13, 0, .5, dict(hp=120, lp=4200)), choir=('choir', -10, 0, .6, dict(hp=200)), cel=('celesta', -10, .35, .55), cb=('cbass', -9, 0, .3), str=('slow', -10, -.1, .5, dict(hp=160)), bell=('bells', -13, .2, .6), vla=('violin', -7, -.25, .5)); kit(s, 'clock', 0, -17, .45)
    A = 'Dm | Dm/C | Bb | A | Gm | Dm/F | Eb | A'; B = 'Gm | C7 | F | Bb | Em7b5 | A7 | Dm | Dm'
    ma = 'd4h. e4e f4e | e4q. c4e a3h | d4h. c4e b-3e | a3h c+4h | d4q. e-4e d4q b-3q | a3h. g3e a3e | b-3q. a3e g3q b-3q | a3h. r q'
    mb = 'b-4q. a4e g4q d5q | c5q. b-4e g4h | a4q. g4e f4q c5q | b-4q. a4e f4h | g4q. f4e e4q b-4q | a4q g4q e4q c+4q | d4w | r w'
    for b, m, c, k in ((0, ma, A, 0), (8, ma, A, 1), (16, mb, B, 2)):
        s.arp('hpc', b, c, '0 2 1 3 2 1 3 2', .5, 50, 69, 4, 64 if k else 56, ring=.6, chip='p3', cv=60); s.bass('cb', b, c, 'R@0/3.8', 26, 70); s.mel('cello', b, m, 86, chip='p1', over=c, tr=0); s.pad('org', b, c, 48, 67, 3, 60)
        if k: s.pad('choir', b, c, 55, 74, 4, 62); s.mel('cel', b, 'r h a5e f5e d5q | r h c6e a5e e5q | r h b-5e f5e d5q | r h c+6e a5e e5q | r h b-5e g5e d5q | r h a5e f5e d5q | r h b-5e g5e e-5q | r h a5e e5e c+5q' if k == 1 else 'd5e g5e b-5h. | c5e e5e b-5h. | f5e a5e c6h. | d5e f5e b-5h. | e5e g5e b-5h. | e5e g5e c+6h. | d5e f5e a5e d6e a6h | r w', 60, chip='p2', cv=44)
        if k == 2: s.pad('str', b, c, 53, 74, 4, 62); s.mel('vla', b, 'd5h b-4h | e5h g4h | c5h a4h | d5h b-4h | b-4h g4h | c+5h e4h | f4w | r w', 66)
        s.drums('clock', b, 8, {76: 'x...x...', 77: '..x...x.'}, .5, 62); s.note('bell', b * 4, 6, 62, 70)
    s.note('bell', 23 * 4, 4, 57, 60); return s


@song
def peak():
    s = Song('peak', 128, 3, seed=10, target=-18, room=2.4)
    inst(s, fid=('fiddle', -4, -.2, .3), whis=('whistle', -7, .15, .4), pipe=('recorder', -8, .1, .4), gtr=('steel', -9, .4, .2), horn=('horn', -3, .2, .45), str=('strings', -8, -.05, .4, dict(hp=160)), vln=('strings', -6, -.3, .4), cb=('cbass', -8, 0, .25), dr=('taiko', -7, 0, .35, dict(sus=False)), harp=('harp', -12, -.4, .4)); kit(s, 'perc', 40, -14, .25); kit(s, 'orc', 48, -15, .4)
    A = 'Bm | A | G | F#m | Bm | A | G A | Bm'; A2 = 'Bm | A | G | D/F# | Em | F#m | G | Bm'; B = 'G | D | A | Bm | G | D | Em | F#'
    ma = 'b4q c+5e d5q e5e | c+5q a4e e5q. | d5q b4e g4q b4e | c+5q. a4q. | b4q c+5e d5q f+5e | e5q c+5e a5q. | b5q g5e a5q e5e | f+5h.'
    m2 = 'f+5q g5e f+5q d5e | e5q f+5e e5q c+5e | d5q e5e d5q b4e | a4q. d5q. | g5q f+5e e5q g5e | f+5q e5e c+5q a4e | b4q d5e g5q. | f+5h.'
    mb = 'd5q. g5q. | f+5q. d5q. | e5q. a5q. | f+5h. | g5q. b5q. | a5q. f+5q. | g5q f+5e e5q. | c+5q. a+4q.'
    for b, m, c, k in ((0, ma, A, 0), (8, m2, A2, 1), (16, mb, B, 2), (24, ma, A, 3), (32, m2, A2, 3), (40, mb, B, 4)):
        s.arp('gtr', b, c, '0 2 3 1 2 3', .5, 47, 66, 4, 66, ring=.8, chip='p3', cv=58); s.bass('cb', b, c, 'R@0/1.5 R@1.5/1.5', 28, 80)
        if k in (2, 4): s.mel(['horn', 'vln'] if k == 4 else 'horn', b, m, 92, chip='p1', over=c); s.pad('str', b, c, 54, 74, 4, 70); s.arp('harp', b, c, '0 1 2 3 4 5', .5, 50, 67, 4, 60, ring=1.5); s.mel('vln', b, 'b5q a5e g5q a5e | a5q g5e f+5q e5e | c+6q b5e a5q g5e | b5q a5e f+5q. | d6q c+6e b5q a5e | f+5q g5e a5q d6e | b5q a5e g5q. | f+5q. c+5q.', 62, chip='p2', cv=50) if k == 2 else None
        else: s.mel(['fid'] if k == 0 else ['fid', 'whis'] if k == 1 else ['fid', 'pipe', 'vln'], b, m, 88, chip='p1', over=c); s.pad('str', b, c, 54, 73, 4, 62) if k == 3 else None; s.pad('horn', b, c, 50, 64, 2, 52) if k == 1 else None
        s.drums('perc', b, 8, {54: '...x..' if k < 2 else 'x.ox.o', 70: 'xooxoo'}, .5, 60)
        for i in range(8):
            for x, v in ((0, 92), (1, 46), (1.5, 70), (2.5, 54)) if k > 1 else ((0, 74), (1.5, 52)): s.note('dr', (b + i) * 3 + x, .5, 45 if x != 1.5 else 50, v); s.C.setdefault('noi', []).append(((b + i) * 3 + x, 't' if x else 'k', v / 110))
    s.drums('orc', 16, 1, {57: 'x.....'}, .5, 66, chip=False); s.drums('orc', 40, 1, {57: 'X.....'}, .5, 66, chip=False); return s


@song
def cave():
    s = Song('cave', 68, seed=11, target=-20, room=3.6)
    inst(s, cry=('crystal', -9, -.3, .5), cel=('celesta', -9, .35, .55), vib=('vibes', -4, .05, .5), pno=('piano', -6, 0, .55), str=('slow', -9, 0, .55, dict(hp=170)), choir=('oohs', -11, 0, .65, dict(hp=220)), glass=('glass', -14, .1, .5), cb=('cbass', -11, 0, .4), cello=('cello', -7, .25, .5))
    A = 'F#m9 | Dmaj7 | A/C# | E6 | F#m9 | Dmaj7 | Bm9 | C#7sus4'; B = 'Dmaj7 | E | F#m | C#m | Dmaj7 | E | A | C#sus4 C#'
    ma = 'c+5h. g+5q | f+5h. e5q | e5h a5h | g+5h. f+5e e5e | c+5q f+5q g+5q c+6q | c+6q. a5e f+5h | d5q f+5q a5q c+6q | b5h g+5h'
    mb = 'a5h. g+5e f+5e | g+5h b5h | a5h. g+5e f+5e | e5h. c+5q | f+5q a5q d6h | c+6q. b5e g+5h | a5h. e5q | f+5h f5h'
    for b, m, c, k in ((0, ma, A, 0), (8, ma, A, 1), (16, mb, B, 2)):
        s.arp('cel', b, c, '0 2 4 3 1 5 3 2', .5, 61, 78, 4, 56, ring=2, chip='p3', cv=56); s.arp('cry', b, c, '- - 3 - - - 5 -', .5, 57, 74, 4, 50, ring=2.4) if k else None
        s.mel('vib' if k == 0 else ['pno', 'vib'] if k == 1 else ['pno'], b, m, 74, chip='p1', over=c, cv=70); s.bass('cb', b, c, 'R@0/4', 30, 60)
        if k: s.pad('str', b, c, 54, 73, 4, 56)
        if k == 2: s.pad('choir', b, c, 57, 76, 4, 62); s.mel('cello', b, 'f+3h. a3q | g+3w | a3h. f+3q | e3w | d3h f+3h | e3h g+3h | c+4h. a3q | g+3w', 70, chip='p2', cv=52)
    s.pad('glass', 0, 'F#m9 | Dmaj7 | A/C# | E6', 57, 74, 3, 44); return s


@song
def gate():
    s = Song('gate', 100, seed=12, target=-18, room=2.4)
    inst(s, low=('strings', -6, -.1, .3, dict(sus=False)), horn=('horn', -4, .25, .45), tbn=('trombone', -8, .1, .4), ob=('enghorn', -4, -.15, .4), vln=('strings', -4, -.25, .4), str=('strings', -10, 0, .4, dict(hp=170)), tpt=('muted', -11, .35, .45), cb=('cbass', -8, 0, .25), timp=('timp', -9, 0, .4), choir=('choir', -13, 0, .6, dict(hp=200))); kit(s, 'snr', 48, -12, .35)
    A = 'Dm | Dm | Bb | Bb | Gm | Gm | A7sus4 | A'; B = 'Bb | C | Dm | F | Bb | C | A | A'
    ma = 'f5h. e5e d5e | a4h. r q | d5h. c5e b-4e | f4h. r q | g4q. a4e b-4q d5q | b-4q. a4e g4h | a4h. d5q | c+5h. r q'
    mb = 'd5q. f5e b-5h | g5q. e5e c5h | f5q. e5e d5q a4q | c5h a4h | d5q. f5e b-5h | c6q. b-5e g5h | a5h. g5e f5e | e5h. r q'
    king = 'd4q d4q. d4e d4q | d4h. r q'
    for b, m, c, k in ((0, ma, A, 0), (8, ma, A, 1), (16, mb, B, 2), (24, ma, A, 3)):
        s.ost('low', b, c, '0! - 0 0 0! - 0 -', .5, 43, 84, .55, chip='p3', cv=64); s.bass('cb', b, c, 'R@0/1 R@2/1', 26, 84); s.mel({0: 'ob', 1: ['ob', 'vln'], 2: 'vln', 3: ['vln', 'horn']}[k], b, m, 86, chip='p1', over=c)
        if k in (1, 3):
            for x in range(0, 6, 2): s.mel(['tpt', 'tbn'] if k == 3 else 'tpt', b + x, king, 82, chip='p2', cv=60)
        if k: s.pad('str', b, c, 53, 72, 4, 60 + 4 * k)
        if k > 1: s.pad('choir', b, c, 57, 74, 3, 62)
        s.drums('snr', b, 8, {38: 'x..oX.oo x..oX.xx' if k else 'o..oo.oo o..oo.oo', 36: 'X...x... X...x...', 57: '................' if k < 2 else 'x...............'}, .5, 66)
        for i in range(0, 8, 2): s.note('timp', (b + i) * 4, 1, 38, 84); s.note('timp', (b + i) * 4 + 6, .5, 45, 60)
    s.roll('timp', 60, 4, 45, 30, 92); return s


@song
def castle():
    s = Song('castle', 132, seed=13, target=-17.5, room=2.2)
    inst(s, hpc=('harpsi', -7, -.35, .25), h2=('harpsi', -11, .35, .25), vln=('strings', -3, -.2, .35), v2=('violin', -9, -.3, .4), low=('strings', -7, .15, .3, dict(sus=False)), str=('strings', -10, 0, .4, dict(hp=170)), horn=('horn', -6, .25, .4), tbn=('trombone', -9, .1, .35), cb=('cbass', -7, 0, .2), timp=('timp', -8, 0, .35), choir=('choir', -12, 0, .55, dict(hp=200)), fl=('flute', -8, .2, .4)); kit(s, 'orc', 48, -12, .3)
    A = 'Dm | C | Bb | A | Dm | C | Bb A | Dm'; B = 'Gm | C | F | Bb | Em7b5 | A7 | Dm | D7 | Gm | C7 | F | Bb | Em7b5 | A7 | Dm | Dm'
    ma = 'd5e e5e f5e g5e a5q d5q | g5e f5e e5e f5e g5q c5q | f5e e5e d5e e5e f5q b-4q | e5q. f5e e5q c+5q | d5e e5e f5e g5e a5q d6q | c6e b-5e a5e g5e c6q g5q | f5e d5e b-4e f5e e5e c+5e a4e e5e | d5h. r q'
    mb = 'b-5q. a5e g5q d5q | g5q. f5e e5q c5q | a5q. g5e f5q c5q | f5q. e5e d5q b-4q | g5q. f5e e5q b-4q | e5q. d5e c+5q a4q | d5q f5q a5q d6q | c6h. a5e f+5e | b-5q. a5e g5q b-5q | g5q. a5e b-5q g5q | a5q. g5e f5q a5q | d6q. c6e b-5q f5q | g5q. a5e b-5q g5q | a5q g5q e5q c+5q | d5w | r w'
    king = 'a4q a4q. a4e a4q | a4h. r q'
    for b, m, c, k in ((0, ma, A, 0), (8, ma, A, 1), (16, mb, B, 2), (32, ma, A, 3)):
        s.arp('hpc', b, c, '0 1 2 3 2 1 2 1', .25 if k != 2 else .5, 50, 69, 4, 66, ring=.4, chip='p3', cv=56); s.ost('low', b, c, '0! 0 12 0 7 0 12 0', .5, 43, 82, .5); s.bass('cb', b, c, 'R@0/.9 R@1/.9 R@2/.9 5@3/.9', 26, 84); s.mel({0: 'h2', 1: ['vln', 'fl'], 2: 'vln', 3: ['vln', 'v2', 'fl']}[k], b, m, 90, chip='p1', over=c)
        if k == 0: s.mel('vln', b, m, 60, art=.5)
        if k: s.pad('str', b, c, 53, 72, 4, 62)
        if k == 2:
            for x in (2, 6, 10): s.mel(['horn', 'tbn'], b + x, {2: 'c5q c5q. c5e c5q | d5h. r q', 6: 'd4q d4q. d4e d4q | d4h. r q', 10: 'c5q c5q. c5e c5q | b-4h. r q'}[x], 86, chip='p2', cv=62)
            s.pad('choir', b + 8, 'Gm | C7 | F | Bb | Em7b5 | A7 | Dm | Dm', 57, 76, 4, 70)
        if k == 3: s.mel(['horn', 'tbn'], b, king, 88, chip='p2', cv=62); s.mel(['horn'], b + 2, 'b-4q b-4q. b-4e b-4q | a4h. r q | a4q a4q. a4e a4q | g4h. r q | f4h e4h | d4h. r q', 82, chip='p2', cv=60); s.pad('choir', b, c, 57, 76, 4, 70)
        s.drums('orc', b, 8 if k != 2 else 16, {36: 'x...x...', 38: '..o...oo' if k else '........'}, .5, 72)
        for i in range(0, 16 if k == 2 else 8, 2): s.note('timp', (b + i) * 4, .8, 38, 92); s.note('timp', (b + i) * 4 + 7, .5, 45, 70)
    s.roll('timp', 31 * 4, 4, 38, 40, 104); s.drums('orc', 16, 1, {57: 'X.......'}, .5, 70, chip=False); s.drums('orc', 32, 1, {57: 'X.......'}, .5, 74, chip=False); return s


@song
def tower():
    s = Song('tower', 126, seed=14, target=-18, room=1.4, swing=.35)
    inst(s, xyl=('xylo', -5, .2, .3), mar=('marimba', -7, -.35, .25), clar=('clar', -5, .1, .3), pizz=('pizz', -8, .35, .3), bs=('abass', -4, 0, .12), vib=('vibes', -10, -.2, .35), str=('strings', -11, 0, .35, dict(hp=180)), fl=('flute', -6, -.1, .3), tpt=('muted', -9, .3, .3)); kit(s, 'jazz', 32, -8, .18)
    A = 'Cmaj7 | E7 | Am7 | Gm7 C7 | Fmaj7 | Fm6 | Em7 A7 | Dm7 G7'; B = 'Fmaj7 | G | Em7 | Am7 | Dm7 | G7 | C | C7 | Fmaj7 | G | G#dim7 | Am7 | D7 | D7 | Dm7 | G7'
    ma = 'e5e g5e r e c6q b5e g5q | g+5e b5e r e e5q. r q | c5e e5e r e a5q g5e e5q | f5e d5e b-4q e5e g5e b-5q | a5e c6e r e a5q g5e f5q | a-5e c6e r e d6q. r q | b5e g5e e5q a5e g5e c+5q | d5e f5e a5e c6e b5q g5q'
    m2 = ma.rsplit('|', 1)[0] + '| f5e a5e d6e c6e b5q d6q'
    mb = 'c6q. a5e f5q a5q | b5q. g5e d5h | b5q. g5e e5q g5q | a5q. e5e c5h | d5e e5e f5e a5e c6q a5q | b5e a5e g5e f5e d5q b4q | c5h. e5q | g5q b-5h. | c6q. a5e f5q c6q | d6q. b5e g5h | d6q. b5e g+5q f5q | e5h. c5q | f+5e a5e c6q a5q f+5q | d5h. r q | f5e a5e c6q a5q f5q | g5e a5e b5e c6e d6q g5q'
    for b, m, c, k in ((0, ma, A, 0), (8, m2, A, 1), (16, mb, B, 2), (32, m2, A, 3)):
        s.bass('bs', b, c, 'R@0/.9 3@1/.9 5@2/.9 7@3/.9', 31, 88); s.hits('mar', b, c, '..x. .x.x', .5, 55, 72, 3, 66, .5, chip='p3', cv=52); s.mel({0: 'xyl', 1: ['xyl', 'clar'], 2: ['clar', 'fl'], 3: ['xyl', 'fl', 'tpt']}[k], b, m, 88, chip='p1', over=c)
        if k: s.pad('vib', b, c, 55, 74, 4, 54, hold=.9)
        if k in (1, 3): s.hits('pizz', b, c, 'x... ..x.', .5, 60, 77, 2, 62, .4)
        if k in (2, 3): s.pad('str', b, c, 55, 74, 4, 58)
        if k == 2: s.mel('tpt', b, 'r h f4e a4e c5q | r h b4e a4e g4q | r h g4e b4e e5q | r h e4e g4e c5q | r h f4e a4e d5q | r h b4e a4e f4q | r h g4e e4e c4q | r h e4e g4e b-4q | r h f4e a4e c5q | r h b4e a4e g4q | r h b4e a-4e f4q | r h c5e b4e a4q | r h f+4e a4e d5q | r w | r h f4e a4e d5q | r h b4e d5e f5q', 72, chip='p2', cv=52)
        s.drums('jazz', b, 8 if k != 2 else 16, {51: 'x.xxx.xx', 44: '..x...x.', 36: 'x.....o. ..o.x...', 38: '....o..o ....o.o.' if k else '........'}, .5, 68)
    return s


@song
def battle():
    s = Song('battle', 150, seed=15, target=-16.5, room=1.8)
    inst(s, ost=('strings', -6, -.25, .25, dict(sus=False)), br=('brass', -3, .15, .35), vln=('strings', -4, -.2, .35), horn=('horn', -5, .25, .4), str=('strings', -10, 0, .35, dict(hp=170)), cb=('cbass', -6, 0, .2), timp=('timp', -7, 0, .3), pic=('piccolo', -12, .3, .4), cel=('xylo', -13, .4, .3)); kit(s, 'orc', 48, -8, .28); kit(s, 'kit', 0, -11, .15)
    A = 'Am | Am | F | G | Am | Am/G | F | E'; B = 'Dm | G | C | F | Bm7b5 | E7 | Am | Am'
    ma = 'a4q. c5e e5h | d5e c5e b4e c5e a4h | a4q. c5e f5h | e5e d5e c5e d5e b4h | a4q. c5e e5q a5q | g5q. e5e c5h | f5q. e5e d5q c5q | b4h g+4h'
    mb = 'f5q. e5e d5q a5q | g5q. f5e d5h | e5q. d5e c5q g5q | f5q. e5e c5h | d5q. e5e f5q a5q | g+5h b5h | a5w | a5h. r q'
    for b, m, c, k in ((0, ma, A, 0), (8, ma, A, 1), (16, mb, B, 2), (24, ma, A, 3)):
        s.ost('ost', b, c, '0! 0 3 0 5 0 3 7' if k != 2 else '0! 0 7 0 12 0 7 0', .5, 57, 80, .55, chip='p3', cv=62); s.bass('cb', b, c, 'R@0/.9 R@1/.4 R@1.5/.4 R@2/.9 5@3/.9', 28, 90); s.mel({0: 'br', 1: ['br', 'vln'], 2: ['vln', 'horn'], 3: ['br', 'vln', 'pic']}[k], b, m, 92, chip='p1', over=c)
        if k: s.pad('str', b, c, 53, 73, 4, 66)
        if k == 1: s.mel('horn', b, 'e4w | e4h a4h | f4w | g4h d5h | c5w | c5h e4h | a4h f4h | e4w', 80, chip='p2', cv=60)
        if k == 2: s.mel('br', b, 'a4w | b4h g4h | g4w | a4h c5h | f4h d4h | e4h g+4h | c5q a4q e4q a4q | c5h. r q', 78, chip='p2', cv=60)
        if k == 3: s.mel('horn', b, 'e4e a4e c5e a4e e4h | f4e a4e c5e a4e e4h | f4e a4e c5e a4e f4h | g4e b4e d5e b4e g4h | e4e a4e c5e a4e e5h | c5e g4e e4e g4e c5h | a4h f4h | g+4h b4h', 80, chip='p2', cv=60)
        s.drums('orc', b, 8, {36: 'X..xx.x. X..xx.xx', 38: '..x...x. ..x...xx', 57: 'x............... ................'}, .5, 80); s.drums('kit', b, 8, {42: 'xoxoxoxo', 47: '........ ......x.', 45: '........ .......x'}, .5, 62)
        for i in range(8): s.note('timp', (b + i) * 4, .6, 45, 92); s.note('timp', (b + i) * 4 + 3.5, .4, 40, 66)
    s.roll('timp', 124, 4, 40, 50, 108); return s


# The island after dark: a clock, a heartbeat, and the main theme turned to the minor.
@song
def night():
    s = Song('night', 92, seed=21, target=-19, room=2.9)
    inst(s, pz=('pizz', -7, -.25, .35), cel=('celesta', -9, .35, .5), cl=('clar', -3, .15, .4), bsn=('bassoon', -8, -.1, .35), horn=('horn', -4, -.25, .45), vln=('strings', -6, -.2, .45), str=('trem', -13, 0, .45, dict(hp=190)), choir=('oohs', -12, 0, .6, dict(hp=200)), cb=('cbass', -8, 0, .25), harp=('harp', -10, .3, .45), tk=('taiko', -10, 0, .4, dict(sus=False)), bell=('bells', -13, .2, .6)); kit(s, 'clock', 0, -17, .4)
    A = 'Dm | Dm | Bb | A7 | Dm | F | Gm | A7'; B = 'Gm | C | F | Bb | Gm | Dm/A | Em7b5 | A7'
    ma = 'd4q a4q. g4e f4q | e4e f4e e4e c+4e d4h | d4q b-4q. a4e f4q | a4e g4e f4e e4e c+4h | a4q d5q. e5e f5q | e5e d5e c5e a4e c5h | b-4q d5q. c5e b-4q | a4e b-4e a4e g4e a4h'
    mb = 'd5h. c5e b-4e | c5q. b-4e g4h | c5h. b-4e a4e | b-4q. a4e f4h | g4q b-4q d5q g5q | f5q. e5e d5h | e5q d5q b-4q g4q | a4h c+5h'
    ct = 'd4h f4h | a4w | f4h d4h | e4h g4h | f4h a4h | a4h f4h | d4h g4h | c+4h e4h'
    for b, m, c, k in ((0, ma, A, 0), (8, ma, A, 1), (16, mb, B, 2), (24, ma, A, 3)):
        s.arp('pz', b, c, '0 - 2 1 - 2 0 -' if k < 2 else '0 2 1 2 0 2 1 3', .5, 45, 62, 3, 66, .5, chip='p3', cv=56); s.bass('cb', b, c, 'R@0/1.8 R@2.5/.4 5@3/.9' if k else 'R@0/3.6', 26, 78)
        s.mel({0: 'cl', 1: ['cl', 'bsn'], 2: ['horn', 'vln'], 3: ['vln', 'cl']}[k], b, m, 84 + 3 * k, chip='p1', over=c)
        if k: s.pad('choir', b, c, 55, 74, 4, 58 + 6 * k); s.mel('cel', b, 'r h d6e a5e f5q | r h a5e f5e d5q | r h f6e d6e b-5q | r h e6e c+6e a5q | r h f6e d6e a5q | r h c6e a5e f5q | r h d6e b-5e g5q | r h g6e e6e c+6q' if k != 2 else 'g5e b-5e d6q r h | g5e c6e e6q r h | a5e c6e f6q r h | f5e b-5e d6q r h | g5e b-5e d6q r h | f5e a5e d6q r h | g5e b-5e e6q r h | a5e c+6e e6q r h', 58, chip='p2', cv=42)
        else: s.mel('cel', b, 'r w | r h a5e f5e d5q | r w | r h g5e e5e c+5q | r w | r h c6e a5e f5q | r w | r h e6e c+6e a5q', 52, chip='p2', cv=38)
        if k > 1: s.pad('str', b, c, 53, 74, 4, 62)
        if k == 3: s.mel('horn', b, ct, 78, chip=None); s.arp('harp', b, c, '0 1 2 3 4 3 2 1', .5, 50, 69, 4, 60, ring=.8)
        s.drums('clock', b, 8, {76: 'x...x...', 77: '..x...x.'}, .5, 58)
        for i in range(8):
            for x, v in ((0, 84), (.5, 58)) if k else ((0, 62),): s.note('tk', (b + i) * 4 + x, .5, 41, v + 5 * k); s.C.setdefault('noi', []).append(((b + i) * 4 + x, 'k', (v - 8 + 5 * k) / 110))
        s.note('bell', b * 4, 6, 50, 62)
    return s


# The Ember Bloom dances: an Andalusian cadence with castanets and claps.
@song
def boss_emberBloom():
    s = Song('boss_emberBloom', 138, seed=22, target=-16.5, room=2.)
    inst(s, gt=('nylon', -4, -.3, .25), g2=('steel', -9, .3, .25), tr=('trumpet', -5, .1, .4), t2=('trumpet', -9, .3, .4), vln=('strings', -4, -.2, .35), low=('strings', -6, .1, .25, dict(sus=False)), str=('strings', -10, 0, .4, dict(hp=170)), horn=('horn', -6, .25, .4), cb=('cbass', -6, 0, .2), choir=('choir', -11, 0, .5, dict(hp=190)), timp=('timp', -8, 0, .3), tk=('taiko', -6, 0, .25, dict(sus=False))); kit(s, 'pal', 48, -8, .25); kit(s, 'orc', 48, -9, .3)
    A = 'Am | Am | G | G | F | F | E7 | E7'; B = 'Dm | Am | G | C | F | Bm7b5 | E7 | E7'
    ma = 'e5q. f5e e5e d5e c5e b4e | c5e d5e e5h. | d5q. e5e d5e c5e b4e a4e | b4e c5e d5h. | c5q. d5e c5e b4e a4e g+4e | a4e b4e c5h. | b4e c5e b4e a4e g+4q b4q | e5h e4q r q'
    mb = 'f5q. e5e d5q a5q | a5q. g5e e5h | g5q. f5e d5q b4q | e5h. r q | a5q. g5e f5q c5q | d5q f5q a5q. g+5e | b5h g+5h | a5e g+5e f5e d5e e5h'
    for b, m, c, k in ((0, ma, A, 0), (8, ma, A, 1), (16, mb, B, 2), (24, ma, A, 3), (32, mb, B, 4)):
        s.hits('gt', b, c, 'x..x..x. x..x.xxx', .5, 50, 69, 4, 84, .7, chip='p3', cv=62); s.bass('cb', b, c, 'R@0/1.4 R@1.5/1.4 5@3/.9', 28, 92)
        if k: s.arp('g2', b, c, '0 1 2 3 2 1 2 3', .25, 57, 74, 4, 60, .5)
        s.mel({0: 'tr', 1: ['tr', 'vln'], 2: ['vln', 'horn'], 3: ['tr', 't2', 'vln'], 4: ['vln', 'tr']}[k], b, m, 90 + k, chip='p1', over=c)
        if k in (1, 3): s.mel('horn', b, 'a4w | e4h a4h | b4w | g4h b4h | a4w | f4h a4h | g+4w | b4h g+4h', 82, chip='p2', cv=60)
        if k in (2, 4): s.mel('t2', b, 'd4w | e4h c4h | d4h g4h | g4w | f4h a4h | f4h d4h | e4h g+4h | b4h. r q', 78, chip='p2', cv=60); s.pad('choir', b, c, 57, 76, 4, 74)
        if k: s.pad('str', b, c, 53, 73, 4, 66); s.ost('low', b, c, '0! - 0 0! - 0 0! 0', .5, 45, 80, .5)
        s.drums('pal', b, 8, {85: 'x..xx.x. x..xxxxx', 39: '..x...x. ..x...x.' if k else '........'}, .5, 74)
        if k: s.drums('orc', b, 8, {36: 'X..x..x. X..x..xx', 38: '....x... ....x.xx' if k > 1 else '........', 57: 'x' + '.' * 63}, .5, 78)
        for i in range(8):
            for x, p, v in ((0, 45, 100), (1.5, 43, 82), (3, 43, 90)): s.note('tk', (b + i) * 4 + x, .5, p, v)
            if k > 1: s.note('timp', (b + i) * 4, .7, 45, 88)
    s.roll('timp', 156, 4, 40, 44, 106); return s


# The Frog King's own march: oom-pah in the reeds, croaked along by a guiro.
@song
def boss_frogKing():
    s = Song('boss_frogKing', 132, seed=23, target=-16.5, room=1.8)
    inst(s, tuba=('tuba', -3, 0, .25), bsn=('bassoon', -3, -.2, .3), cl=('clar', -5, .25, .35), pic=('piccolo', -12, .35, .4), tbn=('trombone', -4, .1, .35), tr=('muted', -8, .3, .35), xyl=('xylo', -9, -.35, .3), pz=('pizz', -7, .2, .3), str=('strings', -10, 0, .35, dict(hp=170)), horn=('horn', -8, -.25, .4), timp=('timp', -8, 0, .3)); kit(s, 'swamp', 0, -9, .2); kit(s, 'orc', 48, -9, .28)
    A = 'Bb | Bb | Eb | F7 | Bb | Gm | C7 | F7'; B = 'Eb | Bb | Eb | Bb | Eb | D7 | Gm | F7'
    ma = 'b-3e, f4e, b-4q a4e, b-4e, f4q | d4e, f4e, b-4e, d5e, c5e, b-4e, f4q | g4e, b-4e, e-5q d5e, c5e, b-4q | a4e, c5e, e-5e, c5e, a4q f4q | b-3e, f4e, b-4q a4e, b-4e, d5q | d5e, b-4e, g4e, b-4e, d5h | e4e, g4e, b-4e, g4e, e5q c5q | f5e, e-5e, c5e, a4e, f4q r q'
    mb = 'e-4q. f4e g4q b-4q | f4q. g4e f4q d4q | e-4q. f4e g4q e-5q | d5h b-4h | g4q. a-4e b-4q e-5q | d5q c5q a4q f+4q | g4q. a4e b-4q d5q | c5q a4q f4h'
    for b, m, c, k in ((0, ma, A, 0), (8, ma, A, 1), (16, mb, B, 2), (24, ma, A, 3), (32, mb, B, 4)):
        s.bass('tuba', b, c, 'R@0/.7 5@2/.7' if k < 4 else 'R@0/.7 R@1/.4 5@2/.7 R@3/.4', 31, 98); s.hits('pz', b, c, '..x...x.' if k != 3 else '..x.x.x.', .5, 55, 72, 3, 78, .5, chip='p3', cv=60)
        s.mel({0: 'bsn', 1: ['bsn', 'cl'], 2: ['tbn', 'bsn'], 3: ['cl', 'bsn', 'xyl'], 4: ['tbn', 'tr', 'horn']}[k], b, m, 94, chip='p1', over=c)
        if k in (1, 3): s.mel('xyl' if k == 1 else 'pic', b, 'r h r e f5e d5e b-4e | r h. b-5e, f5e, | r h r e g5e e-5e b-4e | r h. c6e, a5e, | r h r e f5e d5e b-4e | r h. d6e, b-5e, | r h r e g5e e5e c5e | r h c6e, a5e, f5q', 76, chip='p2', cv=52)
        if k in (2, 4): s.mel(['cl', 'pic'], b, 'g5e e-5e b-4e e-5e g5q r q | f5e d5e b-4e d5e f5q r q | g5e e-5e b-4e e-5e b-5q r q | f5e d5e f5e b-5e d6q r q | e-6e b-5e g5e b-5e e-6q r q | c6e a5e f+5e a5e d6q r q | b-5e g5e d5e g5e b-5q r q | a5e c6e e-6e c6e a5q r q', 72, chip='p2', cv=50); s.pad('str', b, c, 55, 74, 4, 68)
        s.drums('swamp', b, 8, {73: '......x. ......xx', 74: '..x..... ..x.....', 75: 'x..x..x. ..x.x...' if k > 1 else '........ ........'}, .5, 82)
        s.drums('orc', b, 8, {36: 'X...x... X...x...', 38: '..x...x. ..x...xx' if k else '..o...o. ..o...o.', 57: ('x' + '.' * 63) if k else '.' * 64}, .5, 76)
        for i in range(8): s.note('timp', (b + i) * 4, .5, 46 if i != 3 and i != 7 else 41, 84)
    return s


@song
def boss_craneQueen():
    s = Song('boss_craneQueen', 178, 3, seed=16, target=-16.5, room=2.2)
    inst(s, vln=('strings', -3, -.2, .35), v2=('violin', -7, -.3, .4), fl=('flute', -5, .2, .4), pic=('piccolo', -11, .3, .4), pizz=('pizz', -8, .3, .3), low=('strings', -7, .15, .3, dict(sus=False)), str=('strings', -10, 0, .4, dict(hp=170)), horn=('horn', -5, .25, .4), cb=('cbass', -7, 0, .2), timp=('timp', -7, 0, .35), harp=('harp', -9, -.4, .4), choir=('choir', -12, 0, .55, dict(hp=200))); kit(s, 'orc', 48, -9, .3)
    A = 'Em | Em | C | C | Am | Am | B7 | B7 | Em | Em/D | C | G/B | Am | B7 | Em | Em'; B = 'G | D/F# | Em | Bm | C | G/B | Am | B7 | G | D | Em | Bm | C | D | Em | B7'
    ma = 'b5h. | g5q f+5q e5q | g5h. | e5q d5q c5q | a5h. | c6q b5q a5q | b5h. | d+5q f+5q a5q | b5h. | e6q d6q b5q | c6h. | b5q a5q g5q | c6q a5q e5q | d+5q f+5q b5q | e5h. | e5h r q'
    mb = 'g5e f+5e g5e a5e b5q | a5e g5e f+5e e5e d5q | e5e d+5e e5e f+5e g5q | f+5e e5e d5e c+5e b4q | c5e e5e g5e c6e e6q | d6e b5e g5e d5e b4q | a4e c5e e5e a5e c6q | b5e a5e f+5e d+5e b4q | g5e f+5e g5e a5e b5q | a5e b5e a5e f+5e d5q | g5e f+5e e5e f+5e g5q | b5e a5e b5e d6e b5q | c6e b5e a5e g5e e5q | d5e e5e f+5e a5e d6q | b5h. | a5q f+5q d+5q'
    for b, m, c, k in ((0, ma, A, 0), (16, mb, B, 1), (32, ma, A, 2), (48, mb, B, 3)):
        s.bass('cb', b, c, 'R@0/.9', 28, 92); s.hits('pizz', b, c, '.xx', 1, 55, 73, 3, 74, .45, chip='p3', cv=58); s.hits('low', b, c, '.xx', 1, 48, 64, 3, 70, .4)
        s.mel({0: 'vln', 1: ['fl', 'pic'], 2: ['vln', 'v2'], 3: ['vln', 'fl', 'pic']}[k], b, m, 92, chip='p1', over=c)
        if k: s.pad('str', b, c, 54, 73, 4, 62 + 4 * k)
        if k in (2,): s.arp('harp', b, c, '0 1 2 3 4 5', .5, 50, 67, 4, 66, ring=1); s.mel('horn', b, 'e4h. | g4h. | e4h. | g4h. | c4h. | e4h. | f+4h. | a4h. | g4h. | b4h. | g4h. | d5h. | c5h. | a4h. | g4h. | b4h.', 84, chip='p2', cv=60)
        if k == 3: s.mel('horn', b, 'b4h. | a4h. | g4h. | f+4h. | g4h. | d5h. | c5h. | b4h. | d5h. | a4h. | b4h. | d5h. | e5h. | d5h. | b4h. | b4h.', 86, chip='p2', cv=60); s.pad('choir', b, c, 57, 76, 4, 74)
        s.drums('orc', b, 16, {36: 'X..x..' if k else 'x..', 38: '.oo.xx' if k else '.oo', 57: ('x' + '.' * 23) if k > 1 else '.' * 24}, 1, 76)
        for i in range(0, 16, 2): s.note('timp', (b + i) * 3, .8, 40, 92); s.note('timp', (b + i) * 3 + 5, .6, 47, 70)
    s.gliss('harp', 45, 3, 52, 91, (4, 6, 7, 9, 11, 0, 2), 60); s.gliss('harp', 189, 3, 52, 91, (4, 6, 7, 9, 11, 1, 3), 64); return s


@song
def boss_librarian():
    s = Song('boss_librarian', 146, seed=17, target=-16.5, room=2.8)
    inst(s, org=('organ', -4, 0, .4, dict(hp=90)), hpc=('harpsi', -8, -.35, .3), h2=('harpsi', -9, .35, .3), vln=('strings', -5, -.2, .4), low=('strings', -7, .15, .3, dict(sus=False)), choir=('choir', -7, 0, .55, dict(hp=180)), bell=('bells', -9, .2, .5), cb=('cbass', -7, 0, .25), timp=('timp', -7, 0, .35), str=('strings', -10, 0, .4, dict(hp=170)), tbn=('trombone', -7, .1, .4)); kit(s, 'orc', 48, -9, .3); kit(s, 'clock', 0, -16, .3)
    A = 'Gm | Gm/F | Eb | D | Cm | Gm/Bb | A7 | D7'; B = 'Gm | Eb | Cm | D | Gm | Eb | Am7b5 | D'
    ma = 'd5q g4e a4e b-4e a4e g4q | d5q g5e f5e e-5e d5e c5q | b-4q e-5e f5e g5e f5e e-5q | d5q f+5e g5e a5q d5q | c5q e-5e f5e g5e f5e e-5q | d5q g5e a5e b-5e a5e g5q | c+5q e5e g5e a5e g5e e5q | f+5q a5q c6q a5q'
    mb = 'b-5h. a5e g5e | g5h e-5h | c6h. b-5e a5e | a5h f+5h | g5q. a5e b-5q d6q | e-6h. d6e c6e | c6q. a5e e-5q g5q | f+5h. r q'
    ct = 'g3q b-3e a3e g3q d4q | f3q b-3e a3e g3q f3q | e-3q g3e a-3e b-3q e-4q | d4q a3e g3e f+3q d3q | c4q g3e a-3e b-3e a-3e g3q | b-3q d4e c4e b-3q g3q | a3q c+4e b3e a3q g3q | f+3q a3q d4h'
    for b, m, c, k in ((0, ma, A, 0), (8, ma, A, 1), (16, mb, B, 2), (24, ma, A, 3), (32, mb, B, 4)):
        s.mel({0: 'hpc', 1: ['org', 'hpc'], 2: ['org', 'vln'], 3: ['org', 'hpc', 'vln'], 4: ['vln', 'org']}[k], b, m, 88, chip='p1', over=c); s.bass('cb', b, c, 'R@0/.9 R@1/.9 5@2/.9 R@3/.9', 31, 88)
        if k in (1, 3): s.mel(['tbn', 'h2'], b, ct, 82, chip='p2', cv=60)
        if k in (2, 4): s.pad('choir', b, c, 55, 77, 4, 82); s.arp('h2', b, c, '0 1 2 3 4 3 2 1', .25, 55, 74, 4, 70, ring=.4, chip='p3', cv=56); s.mel('tbn', b, 'g3h d4h | b-3h g3h | g3h e-4h | d4h a3h | b-3h d4h | g3h b-3h | c4h e-4h | d4h. r q', 84, chip='p2', cv=60)
        else: s.ost('low', b, c, '0! - 0 12 0! - 7 12', .5, 43, 82, .5, chip='p3', cv=58)
        if k: s.pad('str', b, c, 53, 73, 4, 64)
        s.drums('orc', b, 8, {36: 'X...x..x X...x.x.', 38: '..x...x. ..x...xx' if k else '..o...o.', 57: ('x' + '.' * 31) if k > 1 else '.' * 32}, .5, 78); s.drums('clock', b, 8, {76: 'x...x...', 77: '..x...x.'}, .5, 66)
        s.note('bell', b * 4, 6, 67, 92); s.note('bell', (b + 4) * 4, 6, 60, 76)
        for i in range(8): s.note('timp', (b + i) * 4, .7, 43, 88)
    s.roll('timp', 156, 4, 38, 40, 104); return s


@song
def boss_mountain():
    s = Song('boss_mountain', 116, seed=18, target=-16, room=2.6)
    inst(s, riff=('strings', -5, 0, .2, dict(sus=False)), tuba=('tuba', -6, 0, .3), tbn=('trombone', -4, .15, .35), horn=('horn', -3, -.2, .4), str=('trem', -9, 0, .4, dict(hp=170)), vln=('strings', -5, -.25, .4), choir=('choir', -8, 0, .55, dict(hp=160)), bell=('bells', -8, .3, .5), tk=('taiko', -3, 0, .3, dict(sus=False)), cb=('cbass', -6, 0, .2), timp=('timp', -7, 0, .3), cel=('celesta', -13, .4, .5)); kit(s, 'orc', 48, -9, .3)
    A = 'Cm | Cm | Ab | G | Cm | Cm | Db | G'; B = 'Fm | Cm | Db | Ab | Fm | Cm | Dm7b5 | G'
    ma = 'c4h. e-4q | g4h. f4q | e-4h. c4q | d4h b3h | c4h. e-4q | c5h. b-4q | a-4h f4h | g4h. r q'
    mb = 'c5h. d-5e c5e | g4h. e-4q | f4q a-4q d-5q. c5e | c5h e-5h | f5h. e-5e d-5e | e-5h c5h | d5q c5q a-4q f4q | g4h b4h'
    for b, m, c, k in ((0, ma, A, 0), (8, ma, A, 1), (16, mb, B, 2), (24, ma, A, 3)):
        s.ost('riff', b, c, '0! - 0 3 5! - 6 5' if k != 2 else '0! 0 7 0 8 0 7 0', .5, 36, 94, .6, chip='tri', cv=88); s.bass('cb', b, c, 'R@0/1.4 R@2/.9 R@3/.9', 24, 92, chip=None); s.bass('tuba', b, c, 'R@0/1.4 R@2/1.4', 31, 90, chip=None)
        s.mel({0: ['horn', 'tbn'], 1: ['horn', 'tbn'], 2: ['vln', 'horn'], 3: ['horn', 'tbn', 'vln']}[k], b, m, 96, chip='p1', over=c, tr=0)
        if k: s.pad('str', b, c, 55, 75, 4, 70); s.pad('choir', b, c, 55, 74, 4, 78 if k > 1 else 66)
        s.arp('cel', b, c, '4 3 2 1 5 3 2 1', .25, 60, 77, 4, 58, ring=.6, chip='p3', cv=46)
        if k in (1, 3): s.mel('vln', b, 'g5w | e-5h c5h | c5h e-5h | b4h d5h | g5w | e-5h g5h | f5h a-5h | g5h f5h', 80, chip='p2', cv=60)
        if k == 2: s.mel('tbn', b, 'a-3w | c4h g3h | f4h d-4h | e-4w | c4h a-3h | g3h e-4h | a-3h d4h | d4h g3h', 84, chip='p2', cv=60)
        for i in range(8):
            for x, p, v in ((0, 43, 108), (1.5, 45, 74), (2, 43, 96), (3, 48, 70), (3.5, 48, 84)): s.note('tk', (b + i) * 4 + x, .5, p, v); s.C.setdefault('noi', []).append(((b + i) * 4 + x, 'k' if p == 43 else 't', v / 105))
            s.note('timp', (b + i) * 4, .7, 36, 96)
        s.drums('orc', b, 8, {36: 'X...X...', 38: '..x...x. ..x..xxx' if k else '......x.', 57: 'x...............' if k > 1 else '................'}, .5, 80); s.note('bell', b * 4, 6, 60, 100); s.note('bell', (b + 4) * 4, 6, 60, 84)
    return s


@song
def boss_king():
    s = Song('boss_king', 154, seed=19, target=-16, room=2.4)
    inst(s, br=('brass', -1, .1, .35), tpt=('trumpet', -4, .25, .4), tbn=('trombone', -6, -.1, .35), horn=('horn', -5, -.25, .4), vln=('strings', -1, -.2, .35), v2=('strings', -7, .25, .35), ost=('strings', -7, -.3, .25, dict(sus=False)), str=('strings', -9, 0, .4, dict(hp=170)), choir=('choir', -7, 0, .55, dict(hp=170)), cb=('cbass', -6, 0, .2), timp=('timp', -6, 0, .3), hpc=('harpsi', -10, .4, .25), glock=('glock', -14, .5, .45), bell=('bells', -10, .3, .5)); kit(s, 'orc', 48, -8, .3)
    K = 'Dm | Bb | Gm | Em7b5 | Dm/F | G | Bb | A7sus4 A'; T = 'Dm | A/C# | Bb | Gm | Dm/F | Em7b5 | A7sus4 A7 | Dm'; B = 'Bb | C | Dm | Dm/C | Bb | C | A | A'
    king = 'd5q d5q. d5e d5q | d5e d5e d5q d5h | d5q d5q. d5e d5q | d5e d5e d5q d5h | d5q d5q. d5e d5q | d5e d5e d5q d5h | d5q d5q. d5e d5q | d5h c+5h'
    mt = 'd5q a5q. g5e f5q | e5h. c+5e d5e | d5q b-5q. a5e f5q | g5h. a5e b-5e | a5q d6q. c6e a5q | b-5q g5q. f5e e5q | d5h e5q. c+5e | d5h. r q'
    mb = 'f5q. g5e b-5q d6q | c6q. b-5e g5h | a5q. g5e f5q d5q | f5h a5h | f5q. g5e b-5q d6q | e6q. d6e c6h | c+6h. b5e a5e | a5h. r q'
    fig = 'f4e a4e d5e a4e f4e a4e d5q | f4e b-4e d5e b-4e f4e b-4e d5q | g4e b-4e d5e b-4e g4e b-4e d5q | g4e b-4e d5e b-4e e4e g4e b-4q | f4e a4e d5e a4e f4e a4e d5q | g4e b4e d5e b4e g4e b4e d5q | f4e b-4e d5e b-4e f4e b-4e d5q | e4e g4e d5q c+5e a4e e4q'
    for b, m, c, k in ((0, king, K, 0), (8, king, K, 1), (16, mt, T, 2), (24, mb, B, 3), (32, king, K, 4)):
        s.ost('ost', b, c, '0! 0 12 0 7 0 12 7', .5, 50, 82, .5, chip='p3', cv=60); s.bass('cb', b, c, 'R@0/.9 R@1/.4 R@1.5/.4 R@2/.9 R@3/.9', 26, 92)
        s.mel({0: ['br', 'tbn'], 1: ['br', 'tpt', 'tbn'], 2: ['vln', 'horn'], 3: ['vln', 'tpt'], 4: ['br', 'tpt', 'tbn']}[k], b, m, 96, chip='p1', over=c, tr=0)
        if k in (1, 4): s.mel(['v2', 'hpc'], b, fig, 78, tr=12 if k == 4 else 0, chip='p2', cv=54)
        if k: s.pad('str', b, c, 53, 74, 4, 68)
        if k > 1: s.pad('choir', b, c, 57, 77, 4, 84)
        if k == 2: s.mel('v2', b, mt, 80, tr=-12); s.mel('tbn', b, 'd4w | e4h a3h | f4w | d4h b-3h | a3h d4h | b-3h g3h | g3h a3h | d4h. r q', 84, chip='p2', cv=58)
        if k == 3: s.mel('horn', b, 'd4h f4h | e4h g4h | f4w | a4h f4h | b-4h d5h | c5h g4h | e4h a4h | c+5h. r q', 86, chip='p2', cv=58)
        s.drums('orc', b, 8, {36: 'X..xx.x. X..xx.xx', 38: '..x...x. ..x..xxx', 57: 'x...............' if k > 1 else ('x' + '.' * 31)}, .5, 82)
        for i in range(8): s.note('timp', (b + i) * 4, .7, 38, 96); s.note('timp', (b + i) * 4 + 3, .4, 45, 72)
        s.note('bell', b * 4, 6, 62, 90)
    M = 'D | A/C# | Bm | G | D/F# | Em7 | Asus4 A | D'; s.mel(['vln', 'tpt', 'glock'], 40, THEME, 98, chip='p1', over=M); s.mel(['horn', 'v2'], 40, THEME, 86, tr=-12); s.pad('str', 40, M, 54, 76, 4, 78); s.pad('choir', 40, M, 57, 78, 4, 90); s.ost('ost', 40, M, '0! 0 12 0 7 0 12 7', .5, 50, 84, .5, chip='p3', cv=60); s.bass('cb', 40, M, 'R@0/.9 R@1/.4 R@1.5/.4 R@2/.9 5@3/.9', 26, 94)
    s.mel('tbn', 40, 'd4w | c+4h e4h | d4h f+4h | g4h d4h | f+4w | g4h b3h | a3h c+4h | d4h. r q', 86, chip='p2', cv=60); s.drums('orc', 40, 8, {36: 'X..xx.x.', 38: '..x...x. ..x..xxx', 57: 'X.......x.......'}, .5, 84)
    for i in range(8): s.note('timp', (40 + i) * 4, .7, 38 if i % 2 == 0 else 45, 98)
    s.roll('timp', 188, 4, 45, 50, 110); return s
