# Ruinspire art: painted with Cloudflare Workers AI, then pixelized to the game's own scale.
#
#   python3 tools/art.py gen [names...]   # ask Workers AI for the raw pictures (skips ones already made)
#   python3 tools/art.py px  [names...]   # turn the raw pictures into pixel art under art/
#
# gen needs CF_ACCOUNT_ID, and CF_API_TOKEN unless a proxy adds the token. Raw pictures go to
# $ART_RAW (default /tmp/ruinspire-art-raw): they are big, so only the pixelized ones are kept in the repo.
import base64, json, os, subprocess, sys
from concurrent.futures import ThreadPoolExecutor

HERE = os.path.dirname(os.path.abspath(__file__))
OUT = os.path.join(HERE, "..", "art")
RAW = os.environ.get("ART_RAW", "/tmp/ruinspire-art-raw")
MODEL = "@cf/black-forest-labs/flux-1-schnell"

CARD_STYLE = ("pixel art, detailed 16-bit fantasy RPG card art, {s}, dynamic action scene inside a dark ruined "
              "dungeon, dramatic rim lighting, glowing particles, rich colors, wide landscape composition, "
              "no text, no letters, no border, no frame, no people")
CARDS = {
    "strike": "a gleaming steel longsword slashing diagonally, leaving a bright white crescent arc of light",
    "defend": "a sturdy round wooden shield with an iron rim, wrapped in a soft blue protective glow",
    "double": "two crossing sword slashes forming a bright X of white light, sparks flying",
    "thrust": "a thin rapier piercing straight forward, a sharp streak of light and sparks at its tip",
    "uppercut": "a spiked iron mace swinging upward in a rising golden arc, impact burst of sparks",
    "whip": "a leather whip cracking in a curling S shape with a bright snap flash at its tip",
    "claw": "three glowing red claw slash marks tearing through the air",
    "dash": "a sword rushing forward at great speed, green wind streaks and a dust trail behind it",
    "arrow": "a glowing arrow flying fast with a bright golden trail",
    "spin": "a whirlwind of sword slashes forming a spinning ring of steel light",
    "sweep": "a long spear sweeping sideways in a wide arc of wind",
    "missiles": "several glowing violet arcane missiles streaking forward with sparkling trails",
    "shield": "a large ornate kite shield with a golden lion emblem, radiating a golden barrier",
    "haste": "a winged boot surrounded by swirling yellow speed lines",
    "flurry": "a fan of many throwing daggers flying forward",
    "cleave": "a heavy greatsword cleaving straight down, a thick vertical slash of light and cracked stone below",
    "hammer": "a giant war hammer smashing the ground, a shockwave ring and flying rocks",
    "scythe": "a dark reaper scythe sweeping through glowing green soul wisps",
    "combo": "a sword drawing many fast slash arcs in different directions, a chain of light trails",
    "chain": "a bolt of blue lightning branching and chaining between three points",
    "clap": "two armored gauntlets clapping together, releasing a yellow thunder shockwave ring",
    "nova": "an explosion of ice shards bursting outward from a frosty blue core",
    "ring": "a ring of roaring orange fire burning in a circle on the ground",
    "drain": "red life energy streaming into a glowing crimson orb",
    "lance": "a long spear made of ice flying forward with a frosty mist trail",
    "fireball": "a blazing fireball with a long fiery tail flying through the dark",
    "smite": "a holy golden lightning bolt striking down from the heavens",
    "stomp": "a giant armored boot stomping the ground, cracks and a dust shockwave",
    "pound": "a stone fist pounding the ground into a crater, flying debris and a dust ring",
    "heal": "a soft green and gold healing light, a glowing leaf with floating sparkles",
    "rage": "a clenched gauntlet fist erupting in a burning red aura of fury",
    "charge": "a glowing blue energy orb gathering power, swirling particles flowing into it",
    "call": "a raging thunderstorm from dark clouds, many lightning bolts striking down",
    "meteor": "a huge flaming meteor falling from the night sky toward the ground",
    "finisher": "a heavy golden hammer delivering a final crushing blow, a bright star shaped impact flash",
    "flow": "ribbons of teal wind energy swirling in a graceful spiral",
    "storm": "a tornado of spinning blades and steel shards",
    "shout": "a mighty battle cry shown as orange shockwave rings bursting outward",
    "burst": "a chain of rapid golden impact explosions bursting in a row",
    "icicle": "giant sharp icicles falling from above with frost sparkles",
    "plague": "a toxic green plague mist with skull shaped wisps",
    "starfall": "a rain of shining shooting stars falling from a cosmic night sky",
    "bulwark": "a radiant wall of holy golden light shaped like great wings",
    "beam": "a straight concentrated violet arcane laser beam firing across the dark",
    "hands": "ghostly purple spectral hands made of glowing mist reaching up from a magic circle on the floor",
    "wound": "a cracked stone tablet with a glowing dark red rune on it, ominous mood",
}
BG_STYLE = ("pixel art, 16-bit 2D side view game background, {s}, wide flat stone floor across the whole bottom "
            "for characters to stand on, empty scene, no characters, no text")
BGS = {
    "bg0": "the inside of an ancient ruined tower at night, broken stone pillars and arches, a full moon seen "
           "through a broken wall, a few glowing purple crystals, deep blue and purple palette",
    "bg1": "an overgrown ruined hall inside the tower at dawn, hanging vines, mossy pillars, misty light beams "
           "from high windows, teal and green palette",
    "bg2": "a dark throne room at the top of the tower, a huge crimson moon behind a shattered window, burning "
           "braziers, chains, red and black palette",
    "bg3": "a frozen hall high in the tower, ice covered pillars, glittering icicles, an aurora in the night sky "
           "through broken arches, pale blue palette",
    "bg4": "an infernal forge deep in the tower, falls of glowing lava, iron chains and gears, orange and dark "
           "brown palette",
    "bg5": "the open summit of an endless tower among the stars, floating broken stone platforms, a purple nebula "
           "and galaxies, cosmic palette",
}
# the rooms on the tower map, as round tokens: a picture for each kind of room, and one for each boss
ROOM_STYLE = ("pixel art, detailed 16-bit fantasy RPG game icon, {s}, centered and filling the picture, strong clear "
              "silhouette, dramatic rim lighting, glowing, rich saturated colors, plain dark background, no text, "
              "no letters, no border, no frame")
ROOMS = {
    "fight": "two crossed steel swords with bright sparks where they meet, red glow behind them",
    "elite": "a fierce horned demon skull with glowing red eyes, wreathed in dark red flames",
    "rest": "a cozy campfire with bright orange flames and glowing embers on a ring of stones",
    "shop": "a leather pouch overflowing with shiny gold coins",
    "treasure": "an ornate golden treasure chest, slightly open, golden light pouring out",
    "event": "a glowing blue crystal ball with swirling mysterious mist inside",
    "boss-boss": "a skeleton king with a jagged purple crown and glowing violet eyes, purple magic aura",
    "boss-slimeking": "a giant glossy golden yellow slime king wearing a small crown, menacing grin",
    "boss-eyelord": "a monstrous floating red eyeball surrounded by many smaller eyes, dark crimson aura",
}
TITLE = ("pixel art, 16-bit fantasy game title key art, a colossal ruined stone tower rising endlessly into the "
         "clouds and a starry night sky, glowing purple windows along its height, a lone small hero with a sword "
         "on a cliff in the foreground looking up at it, epic scale, moonlight, deep blue and purple palette, "
         "no text, no logo")


def jobs():
    out = {f"card-{k}": CARD_STYLE.format(s=v) for k, v in CARDS.items()}
    out.update({k: BG_STYLE.format(s=v) for k, v in BGS.items()})
    out.update({f"room-{k}": ROOM_STYLE.format(s=v) for k, v in ROOMS.items()})
    out["title"] = TITLE
    return out


def gen_one(name, prompt, steps, acct):
    dst = os.path.join(RAW, name + ".jpg")
    if os.path.exists(dst):
        return f"have {name}"
    url = f"https://api.cloudflare.com/client/v4/accounts/{acct}/ai/run/{MODEL}"
    cmd = ["curl", "-sS", "--max-time", "120", url, "-H", "Content-Type: application/json",
           "-d", json.dumps({"prompt": prompt, "steps": steps})]
    cfg = ""
    if os.environ.get("CF_API_TOKEN"):  # handed over on stdin, so the token stays out of the process list
        cfg = 'header = "Authorization: Bearer ' + os.environ["CF_API_TOKEN"] + '"\n'
        cmd += ["-K", "-"]
    r = subprocess.run(cmd, input=cfg, capture_output=True, text=True)
    try:
        img = json.loads(r.stdout)["result"]["image"]
    except Exception:
        return f"FAIL {name}: {r.stdout[:200]} {r.stderr[:200]}"
    with open(dst, "wb") as f:
        f.write(base64.b64decode(img))
    return f"made {name}"


def gen(names):
    acct = os.environ.get("CF_ACCOUNT_ID")
    if not acct:
        sys.exit("set CF_ACCOUNT_ID")
    os.makedirs(RAW, exist_ok=True)
    J = jobs()
    todo = [n for n in (names or J) if n in J]
    steps = int(os.environ.get("STEPS", "4"))
    with ThreadPoolExecutor(4) as ex:
        for line in ex.map(lambda n: gen_one(n, J[n], 8 if n.startswith(("bg", "room-")) or n == "title" else steps, acct), todo):
            print(line, flush=True)


# ---------- pixelizing: crop to the place it is shown, shrink to the game's pixels, fewer colours ----------

def pixelize(im, size, box, colors, dark=0.0, sat=1.0):
    from PIL import Image, ImageEnhance
    W, H = im.size
    l, t, wf, hf = box
    band = im.crop((round(W * l), round(H * t), round(W * (l + wf)), round(H * (t + hf))))
    small = band.resize(size, Image.Resampling.BOX)
    if sat != 1.0:
        small = ImageEnhance.Color(small).enhance(sat)
    if dark:
        small = ImageEnhance.Brightness(small).enhance(1 - dark)
    small = ImageEnhance.Contrast(small).enhance(1.06)
    return small.quantize(colors=colors, method=Image.Quantize.MEDIANCUT, dither=Image.Dither.NONE)


def brightest_band(im, l, wf, hf, lo=0.08, hi=0.40):
    # where the glowing subject is: the band (of this height) holding the most light
    from PIL import Image
    g = im.convert("L").resize((64, 64), Image.Resampling.BOX)
    px = g.load()
    rows = [sum((px[x, y] / 255) ** 3 for x in range(round(64 * l), round(64 * (l + wf)))) for y in range(64)]
    n = round(64 * hf)
    best, bt = -1, lo
    for y0 in range(round(64 * lo), round(64 * hi) + 1):
        v = sum(rows[y0:y0 + n])
        if v > best:
            best, bt = v, y0 / 64
    return bt


# where each stage picture's band starts, so its floor meets the stage's floor line; and how much it is dimmed,
# so the fighters stand out against it
BGTOP = {"bg0": 0.45, "bg1": 0.44, "bg2": 0.45, "bg3": 0.42, "bg4": 0.50, "bg5": 0.36}
BGDARK = {"bg3": 0.32, "bg4": 0.24, "bg1": 0.22}


def px(names):
    from PIL import Image
    os.makedirs(os.path.join(OUT, "cards"), exist_ok=True)
    os.makedirs(os.path.join(OUT, "rooms"), exist_ok=True)
    J = jobs()
    for n in names or J:
        src = os.path.join(RAW, n + ".jpg")
        if not os.path.exists(src):
            print("missing", n)
            continue
        im = Image.open(src).convert("RGB")
        if n.startswith("card-"):
            # the card's picture window is 132 x 84, trimmed in from the sides: the painter sometimes signs a
            # corner or draws a frame
            l, wf = 0.07, 0.86
            hf = wf * 84 / 132
            q = pixelize(im, (132, 84), (l, brightest_band(im, l, wf, hf), wf, hf), 48)
            dst = os.path.join(OUT, "cards", n[5:] + ".png")
        elif n.startswith("room-"):
            # a map token (32 px, 40 for a boss) and the bigger one on the choice at hand (52 px), both trimmed a
            # little so the subject fills the round frame the page puts around it
            k = n[5:]
            for tag, side, cols in (("s", 40 if k.startswith("boss-") else 32, 40), ("l", 52, 56)):
                q = pixelize(im, (side, side), (0.09, 0.09, 0.82, 0.82), cols, sat=1.1)
                dst = os.path.join(OUT, "rooms", f"{k}-{tag}.png")
                q.save(dst, optimize=True)
                print(n, tag, os.path.getsize(dst), "bytes")
            continue
        elif n.startswith("bg"):
            # the stage: 640 x 216, its floor line 30 px above the bottom
            q = pixelize(im, (640, 216), (0, BGTOP.get(n, 0.45), 1, 216 / 640), 128, dark=BGDARK.get(n, 0.18), sat=0.85)
            dst = os.path.join(OUT, n + ".png")
        else:
            # the tower, whole: shown behind the map, cropped to the screen there
            q = pixelize(im, (320, 320), (0, 0, 1, 1), 96)
            dst = os.path.join(OUT, n + ".png")
        q.save(dst, optimize=True)
        print(n, os.path.getsize(dst), "bytes")


if __name__ == "__main__":
    cmd, names = sys.argv[1], sys.argv[2:]
    {"gen": gen, "px": px}[cmd](names)
