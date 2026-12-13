"""Pixel-art frames for the game's panels, buttons and cards, as CSS custom properties.

Each frame is a tiny SVG drawn pixel by pixel (shown at 3 CSS px a pixel through border-image).
Run: python tools/frames.py > /tmp/frames.css, then paste the block into index.template.html.
"""
from urllib.parse import quote

INK = "#0d0a14"


def frame(w, h, sides, chamfer=1, fill=None):
    """sides: {'t': [...], 'r': [...], 'b': [...], 'l': [...]} ring colours from the outside in."""
    px = {}
    for y in range(h):
        for x in range(w):
            d = {"t": y, "b": h - 1 - y, "l": x, "r": w - 1 - x}
            dx, dy = min(d["l"], d["r"]), min(d["t"], d["b"])
            if dx + dy < chamfer:
                continue
            vs = "t" if d["t"] <= d["b"] else "b"
            hs = "l" if d["l"] <= d["r"] else "r"
            # the nearer edge decides the ring; ties go to the top or bottom edge
            side, dist = (vs, dy) if dy <= dx else (hs, dx)
            dist = min(dist, dx + dy - chamfer)
            ring = sides[side]
            if dist < len(ring):
                c = ring[dist]
            elif fill:
                c = fill
            else:
                continue
            if c:
                px[(x, y)] = c
    paths = {}
    for y in range(h):
        x = 0
        while x < w:
            c = px.get((x, y))
            if not c:
                x += 1
                continue
            x0 = x
            while x < w and px.get((x, y)) == c:
                x += 1
            paths.setdefault(c, []).append(f"M{x0} {y}h{x - x0}v1h-{x - x0}z")
    body = "".join(f"<path fill='{c}' d='{''.join(d)}'/>" for c, d in paths.items())
    svg = f"<svg xmlns='http://www.w3.org/2000/svg' width='{w}' height='{h}' shape-rendering='crispEdges'>{body}</svg>"
    return 'url("data:image/svg+xml,' + quote(svg, safe="/:=' ") + '")'


def bevel(light, dark, *inner, lip=()):
    """Rings with a lit top-left and a shaded bottom-right; lip thickens the bottom edge (a pressable button)."""
    return {
        "t": [INK, light, *inner],
        "l": [INK, light, *inner],
        "r": [INK, dark, *inner],
        "b": [INK, *lip, dark, *inner],
    }


FRAMES = {
    # panels and modals: bronze rim, dark inner edge, a soft inner bevel
    "panel": frame(14, 14, {
        "t": [INK, "#f6d48a", "#c8913a", INK, "#3a2e50"], "l": [INK, "#f6d48a", "#c8913a", INK, "#3a2e50"],
        "r": [INK, "#8a5524", "#c8913a", INK, "#151020"], "b": [INK, "#8a5524", "#c8913a", INK, "#151020"]}, chamfer=2),
    # small plates: tips, toasts, chips of information
    "plate": frame(10, 10, bevel("#e8b860", "#7a4a1e", INK), chamfer=1),
    # a dark inset slot: bars, the action track, relic and potion slots
    "slot": frame(8, 8, {"t": [INK, "#050308"], "l": [INK, "#050308"], "r": [INK, "#3e3456"], "b": [INK, "#3e3456"]}, chamfer=1),
    # buttons: lit top, shaded bottom, a thick lip to press down
    "gold": frame(10, 12, bevel("#fff4c0", "#c0661c", "#ffc84e", lip=("#8a3e10", "#8a3e10")), chamfer=1, fill="#ffb43c"),
    "stone": frame(10, 12, bevel("#9a94b8", "#2a2440", "#5a5478", lip=("#1a1628", "#1a1628")), chamfer=1, fill="#4a4466"),
    "blue": frame(10, 12, bevel("#b8eaff", "#1a4ab0", "#4aa8f0", lip=("#0e2a6e", "#0e2a6e")), chamfer=1, fill="#3a8ae0"),
    "teal": frame(10, 12, bevel("#d8fff6", "#0e8a78", "#5aeed6", lip=("#065446", "#065446")), chamfer=1, fill="#28c8b0"),
    "ember": frame(10, 12, bevel("#ffe8a0", "#b02a10", "#ff8a3a", lip=("#6a1406", "#6a1406")), chamfer=1, fill="#ff6a2a"),
    "green": frame(10, 12, bevel("#d8ffd0", "#1a8a3e", "#6ae08a", lip=("#0a5422", "#0a5422")), chamfer=1, fill="#3cc46a"),
    # card rims by rarity: iron, silver, gold
    "card1": frame(12, 12, bevel("#8a8098", "#2a2436", "#5a5068", INK), chamfer=2),
    "card2": frame(12, 12, bevel("#e0f2ff", "#3a6a9a", "#8ec4ee", INK), chamfer=2),
    "card3": frame(12, 12, bevel("#fff6c8", "#a8641c", "#f2c24a", INK), chamfer=2),
}

if __name__ == "__main__":
    print("/* pixel frames, drawn by tools/frames.py */")
    print(":root{" + ";".join(f"--fr-{k}:{v}" for k, v in FRAMES.items()) + "}")
