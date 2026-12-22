# Map symbols for the island map: Kenney's Cartography Pack (CC0), packed as two masks, the ink lines above and the
# area they enclose below, so that the game can tint both. Usage: python tools/mapart.py <kenney repository>
import json, sys
from collections import deque
from PIL import Image
SRC = sys.argv[1] + '/2d/Cartography Pack/Retina/'
LAND = 'bush treeTall treePine treePineLarge treePines treePinesSmall rocksMountain rocks rocksA rocksB rocksTall vulcano graveyard wall towerLow textureWater textureBricks textureStone'.split()
PLACE = 'houses house castle castleTall gate skull chest mine mill tent campfire ruins well church churchLarge stable banner flag ship lakeRound compass watchtower towerWatch lighthouse palmLarge pyramid bridge houseViking treePineTallLarge elementCross'.split()
N, W = 128, 8
names = LAND + PLACE; rows = -(-len(names) // W); out = Image.new('RGBA', (N * W, N * rows * 2)); index = {}
for i, name in enumerate(names):
    im = Image.open(SRC + name + '.png').convert('RGBA').resize((N, N)); a = im.getchannel('A'); px = a.load(); wall = [[px[x, y] > 80 for x in range(N)] for y in range(N)]
    ys = [y for y in range(N) if any(wall[y])]; y1 = max(ys)
    if name not in ('textureWater', 'textureBricks', 'textureStone', 'graveyard', 'compass'):  # most symbols stand on an undrawn ground line
        xs = [x for y in range(max(0, y1 - 5), y1 + 1) for x in range(N) if wall[y][x]]
        for x in range(min(xs), max(xs) + 1): wall[y1][x] = True
    out_ = [[False] * N for _ in range(N)]; q = deque()
    for t in range(N):
        for x, y in ((t, 0), (t, N - 1), (0, t), (N - 1, t)):
            if not wall[y][x] and not out_[y][x]: out_[y][x] = True; q.append((x, y))
    while q:
        x, y = q.popleft()
        for u, v in ((x + 1, y), (x - 1, y), (x, y + 1), (x, y - 1)):
            if 0 <= u < N and 0 <= v < N and not wall[v][u] and not out_[v][u]: out_[v][u] = True; q.append((u, v))
    cx, cy = (i % W) * N, (i // W) * N; line = Image.new('RGBA', (N, N), (255, 255, 255, 0)); line.putalpha(a); out.paste(line, (cx, cy))
    fill = Image.new('L', (N, N)); fp = fill.load()
    for y in range(N):
        for x in range(N): fp[x, y] = 0 if out_[y][x] else 255
    f = Image.new('RGBA', (N, N), (255, 255, 255, 0)); f.putalpha(fill); out.paste(f, (cx, cy + N * rows)); index[name] = i
out.save('assets/img/mapart.webp', lossless=True, quality=100, method=6)
json.dump({'n': N, 'w': W, 'rows': rows, 'i': index}, open('assets/img/mapart.json', 'w'))
print(out.size, len(names))
