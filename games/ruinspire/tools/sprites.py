#!/usr/bin/env python3
"""Small sprite sheets cut from CC0 packs, printed as one CSS line of custom properties (data URIs).

--sp-medal: medals, 9x14 each, 4 ribbons across (red, blue, green, violet) by 3 metals down (gold, silver, bronze).
  "Medals" by an OpenGameArt author, CC0: https://opengameart.org/content/medals-1
--sp-items: 16x16 items in a row (ITEMS below, in that order).
  "16x16 RPG items", CC0: https://opengameart.org/content/16x16-rpg-items

usage: python3 tools/sprites.py [2d-assets dir] > line.css
"""
import base64, colorsys, io, sys
from PIL import Image

ROOT = sys.argv[1] if len(sys.argv) > 1 else "/home/user/nyrax22/2d-assets"
ITEMS = [
    ("sword", 0, 2), ("spear", 6, 3), ("anvil", 6, 1), ("staff", 4, 0), ("orb", 4, 4), ("coin", 5, 5),
    ("chest", 6, 5), ("gem", 7, 2), ("potion", 0, 4), ("book", 4, 2), ("scroll", 3, 5), ("dagger", 5, 2), ("bow", 7, 0),
]


def uri(im):
    b = io.BytesIO()
    im.save(b, "PNG", optimize=True)
    return "url(data:image/png;base64," + base64.b64encode(b.getvalue()).decode() + ")"


def medals():
    src = Image.open(f"{ROOT}/ui/oga-medals-1/medals.png").convert("RGBA")
    # the outlined set: columns 3..5 (red, blue, green), rows 0 gold, 1 silver, 3 bronze
    cols, rows = [31, 41, 51], {0: 1, 1: 16, 2: 46}
    out = Image.new("RGBA", (9 * 4, 14 * 3))
    for r, y in rows.items():
        for c, x in enumerate(cols):
            out.alpha_composite(src.crop((x, y, x + 9, y + 14)), (c * 9, r * 14))
        # a violet ribbon: the blue one, turned
        blue = src.crop((cols[1], y, cols[1] + 9, y + 14))
        px = blue.load()
        for j in range(14):
            for i in range(9):
                R, G, B, A = px[i, j]
                if not A:
                    continue
                h, l, s = colorsys.rgb_to_hls(R / 255, G / 255, B / 255)
                if s > 0.35 and 0.5 < h < 0.75:
                    h = 0.79
                    R, G, B = (round(v * 255) for v in colorsys.hls_to_rgb(h, l, s))
                    px[i, j] = (R, G, B, A)
        out.alpha_composite(blue, (3 * 9, r * 14))
    return out


def items():
    src = Image.open(f"{ROOT}/ui/oga-16x16-rpg-items/items.png").convert("RGBA")
    px = src.load()
    for y in range(src.height):
        for x in range(src.width):
            if px[x, y][:3] == (111, 119, 109):
                px[x, y] = (0, 0, 0, 0)
    out = Image.new("RGBA", (16 * len(ITEMS), 16))
    for i, (_, r, c) in enumerate(ITEMS):
        out.alpha_composite(src.crop((c * 16, r * 16, c * 16 + 16, r * 16 + 16)), (i * 16, 0))
    return out


if __name__ == "__main__":
    print(":root{--sp-medal:%s;--sp-items:%s}" % (uri(medals()), uri(items())))
