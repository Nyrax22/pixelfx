# Ruinspire's card frames: 16 x 16 pixel tiles for a 9-slice border (slice 6), a gem set in each corner, the
# metal lit from the top left. One drawing, recoloured per rarity; printed as CSS custom properties (SVG data
# URIs drawn with crisp edges) to paste into index.template.html.
#
#   python3 -I tools/cardframes.py
from urllib.parse import quote

TILE = [
    ".IIIIIIIIIIIIII.",
    "IhhhhhhhhhhhhhmI",
    "IhwgdllllllhwgdI",
    "IhgsdmmmmmmhgsdI",
    "IhddddddddddddDI",
    "IhlmdIIIIIImddDI",
    "IhlmdI....ImddDI",
    "IhlmdI....ImddDI",
    "IhlmdI....ImddDI",
    "IhlmdI....ImddDI",
    "IhlmdIIIIIImddDI",
    "IhhhhmmmmmmhhhmI",
    "IhwgdddddddhwgdI",
    "IhgsdddddddhgsdI",
    "IdddDDDDDDDdddDI",
    ".IIIIIIIIIIIIII.",
]
RAMPS = {
    # basic: iron, with a grey stone
    "gem0": dict(h="#aaa2bc", l="#827a94", m="#5c546c", d="#3c3650", D="#28223a", w="#e8e2f4", g="#9a90ae", s="#5a5470"),
    # common: bronze, with an emerald
    "gem1": dict(h="#f4d0a8", l="#cc955e", m="#9a643c", d="#683e24", D="#442816", w="#eafff0", g="#3ad87a", s="#12784a"),
    # uncommon: silver, with a sapphire
    "gem2": dict(h="#eef8ff", l="#b0dcfa", m="#70a4d0", d="#406896", D="#2a4268", w="#ffffff", g="#4aa8ff", s="#1a48b0"),
    # rare: gold, with a ruby
    "gem3": dict(h="#fff8d0", l="#f6c84e", m="#cc8e2a", d="#8c5618", D="#5c3610", w="#ffffff", g="#ff4a5c", s="#a01832"),
}
INK = "#0d0a14"


def svg(ramp):
    pal = dict(ramp, I=INK)
    rects = {}
    for y, row in enumerate(TILE):
        assert len(row) == 16, row
        x = 0
        while x < 16:
            ch = row[x]
            if ch == ".":
                x += 1
                continue
            x1 = x
            while x1 + 1 < 16 and row[x1 + 1] == ch:
                x1 += 1
            rects.setdefault(pal[ch], []).append(f"M{x} {y}h{x1 - x + 1}v1h-{x1 - x + 1}z")
            x = x1 + 1
    body = "".join(f"<path fill='{c}' d='{''.join(d)}'/>" for c, d in rects.items())
    s = f"<svg xmlns='http://www.w3.org/2000/svg' width='16' height='16' shape-rendering='crispEdges'>{body}</svg>"
    return 'url("data:image/svg+xml,' + quote(s, safe="/:=' ") .replace("'", "%27").replace(" ", "%20") + '")'


# the text panel's watermark: a sword, a shield and a star, faint, by the card's kind
MARKS = {
    "atk": ["...........II", "..........IwI", ".........IwI.", "........IwI..", ".......IwI...", "..I...IwI....",
            "..II.IwI.....", "...IIwI......", "...IIII......", "..IIIIII.....", ".II..II......", "II...........",
            "I............"],
    "skl": ["..IIIIIIIII..", ".IwwwwwwwwwI.", ".IwIIIIIIIwI.", ".IwIwwwwwIwI.", ".IwIwwwwwIwI.", ".IwIwwwwwIwI.",
            "..IwIwwwIwI..", "..IwIwwwIwI..", "...IwIwIwI...", "....IwIwI....", ".....IwI.....", "......I......",
            "............."],
    "pow": ["......I......", ".....IwI.....", ".....IwI.....", "....IwwwI....", "IIIIIwwwIIIII", ".IwwwwwwwwwI.",
            "..IwwwwwwwI..", "...IwwwwwI...", "...IwwIwwI...", "..IwwI.IwwI..", "..IwI...IwI..", ".IwI.....IwI.",
            ".II.......II."],
}


def mark(rows, alpha):
    rects = []
    for y, row in enumerate(rows):
        for x, ch in enumerate(row):
            if ch != ".":
                rects.append(f"M{x} {y}h1v1h-1z")
    s = (f"<svg xmlns='http://www.w3.org/2000/svg' width='13' height='13' shape-rendering='crispEdges'>"
         f"<path fill='%23ffffff' fill-opacity='{alpha}' d='{''.join(rects)}'/></svg>")
    return 'url("data:image/svg+xml,' + s.replace("<", "%3C").replace(">", "%3E").replace(" ", "%20").replace("'", "%27") + '")'


if __name__ == "__main__":
    print(";".join(f"--fr-{k}:{svg(v)}" for k, v in RAMPS.items()) + ";")
    print(";".join(f"--wm-{k}:{mark(v, 0.075)}" for k, v in MARKS.items()) + ";")
