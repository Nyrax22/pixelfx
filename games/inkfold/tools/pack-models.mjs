// Packs the CC0 source models (KayKit, Kenney) into one small binary the game loads in a single request.
// Every texture in those packs is a grid of colour gradients, so colours are baked to vertices and no textures ship.
//   node tools/pack-models.mjs <kaykit dir> <kenney dir>
// Output: assets/models.bin = "INKF" u32 headerBytes, JSON header, then the raw arrays (4-byte aligned).
import fs from 'fs';
import path from 'path';
import { NodeIO } from '@gltf-transform/core';
import { ALL_EXTENSIONS } from '@gltf-transform/extensions';
import sharp from 'sharp';
import { LAY, LAYERS, guess, grain, calm, hsv as hsv3 } from '../src/gfx/surface.js';
import { occlusion } from './ao.mjs';

const KAY = process.argv[2] || '/home/user/kaykit-game-assets';
const KEN = process.argv[3] || '/home/user/kenney';
const OUT = new URL('../assets/models.bin', import.meta.url).pathname;
const ADV = `${KAY}/kaykit-character-pack-adventures-1.0/addons/kaykit_character_pack_adventures`;
const SKE = `${KAY}/kaykit-character-pack-skeletons-1.0/addons/kaykit_character_pack_skeletons`;
const HEX = `${KAY}/kaykit-medieval-hexagon-pack-1.0/addons/kaykit_medieval_hexagon_pack/Assets/gltf`;
const HAL = `${KAY}/kaykit-halloween-bits-1.0/addons/kaykit_halloween_bits/Assets/gltf`;
const DUN = fs.existsSync(`${KAY}/kaykit-dungeon-remastered-1.0/addons/kaykit_dungeon_remastered/Assets/gltf`)
  ? `${KAY}/kaykit-dungeon-remastered-1.0/addons/kaykit_dungeon_remastered/Assets/gltf` : null;
const NAT = `${KEN}/3d/nature`;

const io = new NodeIO().registerExtensions(ALL_EXTENSIONS);

/* ---------- maths ---------- */
const mul = (a, b) => { const o = new Array(16); for (let c = 0; c < 4; c++) for (let r = 0; r < 4; r++) o[c * 4 + r] = a[r] * b[c * 4] + a[4 + r] * b[c * 4 + 1] + a[8 + r] * b[c * 4 + 2] + a[12 + r] * b[c * 4 + 3]; return o; };
const compose = (t, q, s) => { const [x, y, z, w] = q, [sx, sy, sz] = s; return [(1 - 2 * (y * y + z * z)) * sx, 2 * (x * y + z * w) * sx, 2 * (x * z - y * w) * sx, 0, 2 * (x * y - z * w) * sy, (1 - 2 * (x * x + z * z)) * sy, 2 * (y * z + x * w) * sy, 0, 2 * (x * z + y * w) * sz, 2 * (y * z - x * w) * sz, (1 - 2 * (x * x + y * y)) * sz, 0, t[0], t[1], t[2], 1]; };
const invert = (m) => { const inv = new Array(16), o = new Array(16);
  inv[0] = m[5] * m[10] * m[15] - m[5] * m[11] * m[14] - m[9] * m[6] * m[15] + m[9] * m[7] * m[14] + m[13] * m[6] * m[11] - m[13] * m[7] * m[10];
  inv[4] = -m[4] * m[10] * m[15] + m[4] * m[11] * m[14] + m[8] * m[6] * m[15] - m[8] * m[7] * m[14] - m[12] * m[6] * m[11] + m[12] * m[7] * m[10];
  inv[8] = m[4] * m[9] * m[15] - m[4] * m[11] * m[13] - m[8] * m[5] * m[15] + m[8] * m[7] * m[13] + m[12] * m[5] * m[11] - m[12] * m[7] * m[9];
  inv[12] = -m[4] * m[9] * m[14] + m[4] * m[10] * m[13] + m[8] * m[5] * m[14] - m[8] * m[6] * m[13] - m[12] * m[5] * m[10] + m[12] * m[6] * m[9];
  inv[1] = -m[1] * m[10] * m[15] + m[1] * m[11] * m[14] + m[9] * m[2] * m[15] - m[9] * m[3] * m[14] - m[13] * m[2] * m[11] + m[13] * m[3] * m[10];
  inv[5] = m[0] * m[10] * m[15] - m[0] * m[11] * m[14] - m[8] * m[2] * m[15] + m[8] * m[3] * m[14] + m[12] * m[2] * m[11] - m[12] * m[3] * m[10];
  inv[9] = -m[0] * m[9] * m[15] + m[0] * m[11] * m[13] + m[8] * m[1] * m[15] - m[8] * m[3] * m[13] - m[12] * m[1] * m[11] + m[12] * m[3] * m[9];
  inv[13] = m[0] * m[9] * m[14] - m[0] * m[10] * m[13] - m[8] * m[1] * m[14] + m[8] * m[2] * m[13] + m[12] * m[1] * m[10] - m[12] * m[2] * m[9];
  inv[2] = m[1] * m[6] * m[15] - m[1] * m[7] * m[14] - m[5] * m[2] * m[15] + m[5] * m[3] * m[14] + m[13] * m[2] * m[7] - m[13] * m[3] * m[6];
  inv[6] = -m[0] * m[6] * m[15] + m[0] * m[7] * m[14] + m[4] * m[2] * m[15] - m[4] * m[3] * m[14] - m[12] * m[2] * m[7] + m[12] * m[3] * m[6];
  inv[10] = m[0] * m[5] * m[15] - m[0] * m[7] * m[13] - m[4] * m[1] * m[15] + m[4] * m[3] * m[13] + m[12] * m[1] * m[7] - m[12] * m[3] * m[5];
  inv[14] = -m[0] * m[5] * m[14] + m[0] * m[6] * m[13] + m[4] * m[1] * m[14] - m[4] * m[2] * m[13] - m[12] * m[1] * m[6] + m[12] * m[2] * m[5];
  inv[3] = -m[1] * m[6] * m[11] + m[1] * m[7] * m[10] + m[5] * m[2] * m[11] - m[5] * m[3] * m[10] - m[9] * m[2] * m[7] + m[9] * m[3] * m[6];
  inv[7] = m[0] * m[6] * m[11] - m[0] * m[7] * m[10] - m[4] * m[2] * m[11] + m[4] * m[3] * m[10] + m[8] * m[2] * m[7] - m[8] * m[3] * m[6];
  inv[11] = -m[0] * m[5] * m[11] + m[0] * m[7] * m[9] + m[4] * m[1] * m[11] - m[4] * m[3] * m[9] - m[8] * m[1] * m[7] + m[8] * m[3] * m[5];
  inv[15] = m[0] * m[5] * m[10] - m[0] * m[6] * m[9] - m[4] * m[1] * m[10] + m[4] * m[2] * m[9] + m[8] * m[1] * m[6] - m[8] * m[2] * m[5];
  let det = m[0] * inv[0] + m[1] * inv[4] + m[2] * inv[8] + m[3] * inv[12]; det = 1 / det; for (let i = 0; i < 16; i++) o[i] = inv[i] * det; return o; };
const I4 = [1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1, 0, 0, 0, 0, 1];
const tp = (m, p) => [m[0] * p[0] + m[4] * p[1] + m[8] * p[2] + m[12], m[1] * p[0] + m[5] * p[1] + m[9] * p[2] + m[13], m[2] * p[0] + m[6] * p[1] + m[10] * p[2] + m[14]];
const tn = (m, n) => { const v = [m[0] * n[0] + m[4] * n[1] + m[8] * n[2], m[1] * n[0] + m[5] * n[1] + m[9] * n[2], m[2] * n[0] + m[6] * n[1] + m[10] * n[2]]; const l = Math.hypot(...v) || 1; return v.map((x) => x / l); };
const local = (n) => compose(n.getTranslation(), n.getRotation(), n.getScale());
const world = (n, stop) => { let m = local(n), p = n.getParentNode(); while (p && p !== stop) { m = mul(local(p), m); p = p.getParentNode(); } return m; };
const slerp = (a, b, t) => { let d = a[0] * b[0] + a[1] * b[1] + a[2] * b[2] + a[3] * b[3]; const s = d < 0 ? -1 : 1; d *= s; let k0 = 1 - t, k1 = t; if (d < 0.9995) { const th = Math.acos(d), si = Math.sin(th); k0 = Math.sin((1 - t) * th) / si; k1 = Math.sin(t * th) / si; } const o = [0, 1, 2, 3].map((i) => a[i] * k0 + b[i] * s * k1); const l = Math.hypot(...o); return o.map((v) => v / l); };

/* ---------- texture sampling ---------- */
const texCache = new Map();
async function texOf(tex) {
  if (!tex) return null;
  const img = tex.getImage(), key = img.length + ':' + (tex.getURI() || tex.getName());
  if (!texCache.has(key)) { const { data, info } = await sharp(Buffer.from(img)).ensureAlpha().raw().toBuffer({ resolveWithObject: true }); texCache.set(key, { data, w: info.width, h: info.height }); }
  return texCache.get(key);
}
function sample(t, u, v) { const x = Math.min(t.w - 1, Math.max(0, Math.floor((u - Math.floor(u)) * t.w))), y = Math.min(t.h - 1, Math.max(0, Math.floor((v - Math.floor(v)) * t.h))); const i = (y * t.w + x) * 4; return [t.data[i], t.data[i + 1], t.data[i + 2]]; }
const toSrgb = (c) => Math.round(255 * (c <= 0.0031308 ? c * 12.92 : 1.055 * Math.pow(c, 1 / 2.4) - 0.055));

/* ---------- mesh extraction ---------- */
async function primData(prim, m, flagger) {
  const P = prim.getAttribute('POSITION'), N = prim.getAttribute('NORMAL'), UV = prim.getAttribute('TEXCOORD_0'), J = prim.getAttribute('JOINTS_0'), W = prim.getAttribute('WEIGHTS_0');
  const mat = prim.getMaterial(), base = mat ? mat.getBaseColorFactor() : [1, 1, 1, 1], tex = await texOf(mat && mat.getBaseColorTexture());
  const n = P.getCount(), o = { pos: [], nor: [], col: [], jnt: [], wgt: [], idx: [] };
  for (let i = 0; i < n; i++) {
    o.pos.push(...tp(m, P.getElement(i, [])));
    o.nor.push(...tn(m, N ? N.getElement(i, []) : [0, 1, 0]));
    let c = tex && UV ? sample(tex, ...UV.getElement(i, [])) : [255, 255, 255];
    c = c.map((v, k) => (base[k] === 1 ? v : Math.round(v / 255 * toSrgb(base[k]))));
    const f = flagger ? flagger(c, mat ? mat.getName() : '') : 0;
    if (Array.isArray(f)) { o.col.push(...f); } else o.col.push(...c, f || 0);
    if (J) { o.jnt.push(...J.getElement(i, [])); o.wgt.push(...W.getElement(i, [])); }
  }
  const ix = prim.getIndices(); if (ix) for (let i = 0; i < ix.getCount(); i++) o.idx.push(ix.getScalar(i)); else for (let i = 0; i < n; i++) o.idx.push(i);
  return o;
}
const append = (a, b) => { const base = a.pos.length / 3; for (const k of ['pos', 'nor', 'col', 'jnt', 'wgt']) for (const v of b[k]) a[k].push(v); for (const i of b.idx) a.idx.push(i + base); return a; };
const empty = () => ({ pos: [], nor: [], col: [], jnt: [], wgt: [], idx: [] });
// Merge identical vertices once colours replaced the UVs.
function weld(m) {
  const map = new Map(), o = empty(), remap = []; const n = m.pos.length / 3, sk = m.jnt.length > 0;
  for (let i = 0; i < n; i++) {
    const k = [m.pos[i * 3].toFixed(4), m.pos[i * 3 + 1].toFixed(4), m.pos[i * 3 + 2].toFixed(4), m.nor[i * 3].toFixed(2), m.nor[i * 3 + 1].toFixed(2), m.nor[i * 3 + 2].toFixed(2), ...m.col.slice(i * 4, i * 4 + 4)].join();
    let j = map.get(k);
    if (j === undefined) { j = o.pos.length / 3; map.set(k, j); o.pos.push(...m.pos.slice(i * 3, i * 3 + 3)); o.nor.push(...m.nor.slice(i * 3, i * 3 + 3)); o.col.push(...m.col.slice(i * 4, i * 4 + 4)); if (sk) { o.jnt.push(...m.jnt.slice(i * 4, i * 4 + 4)); o.wgt.push(...m.wgt.slice(i * 4, i * 4 + 4)); } }
    remap.push(j);
  }
  for (let i = 0; i < m.idx.length; i += 3) { const a = remap[m.idx[i]], b = remap[m.idx[i + 1]], c = remap[m.idx[i + 2]]; if (a !== b && b !== c && a !== c) o.idx.push(a, b, c); }
  return o;
}

/* ---------- flags: 0 normal, 1..127 foliage (takes the region tint and sways), 255 glows ---------- */
const hsv = ([r, g, b]) => { const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let h = 0; if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [(h * 60 + 360) % 360, mx ? d / mx : 0, mx / 255]; };
const foliage = (c) => { const [h, s] = hsv(c); return h > 65 && h < 185 && s > 0.2 ? 100 : 0; };
const autumn = (c) => { const [h, s, v] = hsv(c); return (h < 50 && s > 0.6 && v > 0.55) ? 60 : 0; };
const glow = (c) => { const [h, s, v] = hsv(c); return h > 18 && h < 62 && s > 0.45 && v > 0.82 ? 255 : 0; };

const props = [];
const P = (name, file, scale = 1, opt = {}) => props.push({ name, file, scale, ...opt });
const b = (n, f, c, s = 8, o) => P(n, `${HEX}/buildings/${c}/building_${f}_${c}.gltf`, s, o);
b('home_a', 'home_A', 'blue'); b('home_a_red', 'home_A', 'red'); b('home_b', 'home_B', 'blue'); b('home_b_green', 'home_B', 'green'); b('home_a_yellow', 'home_A', 'yellow'); b('home_b_red', 'home_B', 'red');
b('blacksmith', 'blacksmith', 'red'); b('tavern', 'tavern', 'yellow'); b('market', 'market', 'green'); b('church', 'church', 'blue'); b('well', 'well', 'blue', 5.5);
b('windmill', 'windmill', 'red', 8, { split: { fan: 'top_fan' } }); b('watermill', 'watermill', 'blue', 8, { split: { wheel: 'wheel' } });
b('castle', 'castle', 'red', 9); b('tower_a', 'tower_A', 'red', 8); b('tower_b', 'tower_B', 'blue', 8); b('barracks', 'barracks', 'red', 8); b('archery', 'archeryrange', 'green', 8); b('lumbermill', 'lumbermill', 'yellow', 8); b('mine', 'mine', 'yellow', 8);
P('ruin', `${HEX}/buildings/neutral/building_destroyed.gltf`, 8);
P('scaffold', `${HEX}/buildings/neutral/building_scaffolding.gltf`, 5);
P('fence_wood', `${HEX}/buildings/neutral/fence_wood_straight.gltf`, 3.48); P('fence_stone', `${HEX}/buildings/neutral/fence_stone_straight.gltf`, 3.48);
P('castle_wall', `${HEX}/buildings/neutral/wall_straight.gltf`, 4); P('castle_wall_gate', `${HEX}/buildings/neutral/wall_straight_gate.gltf`, 4);
const n = (nm, f, s, o) => P(nm, `${HEX}/decoration/nature/${f}.gltf`, s, o);
n('pine', 'tree_single_A', 5, { flag: foliage }); n('fir', 'tree_single_B', 5, { flag: foliage });
for (const k of 'ABCDE') n('rock_' + k.toLowerCase(), 'rock_single_' + k, 7);
for (const k of 'ABC') n('mountain_' + k.toLowerCase(), 'mountain_' + k, 7);
n('cloud_big', 'cloud_big', 2); n('cloud_small', 'cloud_small', 2);
n('lily_a', 'waterlily_A', 6, { flag: foliage }); n('lily_b', 'waterlily_B', 6, { flag: foliage }); n('reed_a', 'waterplant_B', 6, { flag: foliage }); n('reed_b', 'waterplant_C', 6, { flag: foliage });
const d = (nm, f, s = 6.5, o) => P(nm, `${HEX}/decoration/props/${f}.gltf`, s, o);
d('sack', 'sack'); d('wheelbarrow', 'wheelbarrow'); d('target', 'target', 7.5); d('weaponrack', 'weaponrack', 7); d('crate_food', 'crate_long_A', 6); d('crate_bread', 'crate_long_C', 6); d('bucket_water', 'bucket_water', 6); d('bucket_arrows', 'bucket_arrows', 6); d('lumber', 'resource_lumber', 5); d('flag_red', 'flag_red', 10); d('flag_blue', 'flag_blue', 10); d('crate_open', 'crate_open', 6); d('stall', 'tent', 6); d('ladder', 'ladder', 5);

const h = (nm, f, s = 1, o) => P(nm, `${HAL}/${f}.gltf`, s, o);
h('arch', 'arch'); h('arch_gate', 'arch_gate'); h('bench', 'bench'); h('coffin', 'coffin'); h('coffin_open', 'coffin_decorated'); h('crypt', 'crypt', 1.25); h('iron_fence', 'fence_seperate'); h('iron_fence_broken', 'fence_seperate_broken'); h('grave_fence', 'fence'); h('fence_pillar', 'fence_pillar');
h('grave_a', 'grave_A'); h('grave_broken', 'grave_A_destroyed'); h('grave_b', 'grave_B'); h('grave_wood', 'gravemarker_A'); h('grave_wood_b', 'gravemarker_B'); h('gravestone', 'gravestone');
h('lantern', 'lantern_standing', 1.1, { flag: glow }); h('post_lantern', 'post_lantern', 1, { flag: glow }); h('post_skull', 'post_skull'); h('path_a', 'path_A'); h('path_b', 'path_B'); h('path_c', 'path_C'); h('path_d', 'path_D'); h('stone_pillar', 'pillar');
h('altar_candles', 'plaque_candles', 1, {}); h('pumpkin', 'pumpkin_orange'); h('pumpkin_jack', 'pumpkin_orange_jackolantern', 1, {}); h('pumpkin_small', 'pumpkin_yellow_small'); h('ribcage', 'ribcage', 1.2); h('shrine', 'shrine_candles'); h('skull', 'skull', 0.8); h('skull_candle', 'skull_candle', 0.9); h('bone_a', 'bone_A'); h('bone_b', 'bone_C');
h('dead_tree_l', 'tree_dead_large'); h('dead_tree_m', 'tree_dead_medium'); h('dead_tree_s', 'tree_dead_small');
h('maple_l', 'tree_pine_orange_large', 0.9, { flag: autumn }); h('maple_m', 'tree_pine_yellow_medium', 1, { flag: autumn }); h('maple_s', 'tree_pine_orange_small', 1, { flag: autumn });

const files = []; const walk = (dir) => fs.readdirSync(dir, { withFileTypes: true }).forEach((e) => (e.isDirectory() ? walk(dir + '/' + e.name) : /\.(glb|gltf)$/.test(e.name) && files.push(dir + '/' + e.name)));
walk(DUN || `${KAY}/kaykit-dungeon-remastered-1.0`);
const g = (nm, f, s = 1, o) => { const file = files.find((x) => path.basename(x) === f + '.gltf.glb' || path.basename(x) === f + '.glb'); if (!file) throw new Error('dungeon model? ' + f); P(nm, file, s, o); };
g('barrel', 'barrel_large', 0.8); g('barrel_small', 'barrel_small', 0.95); g('barrels', 'barrel_small_stack', 0.95); g('box', 'box_large', 0.85); g('box_small', 'box_small'); g('boxes', 'box_stacked', 0.8); g('crates', 'crates_stacked', 0.9); g('keg', 'keg', 0.9);
g('candle', 'candle_lit', 1, { flag: glow }); g('candles', 'candle_triple'); g('chest', 'chest', 1, { split: { lid: 'lid' } }); g('chest_gold', 'chest_gold', 1, { split: { lid: 'lid' } });
g('coin', 'coin', 1.4); g('coins', 'coin_stack_medium'); g('coins_l', 'coin_stack_large'); g('column', 'column'); g('pillar', 'pillar'); g('pillar_banner', 'pillar_decorated'); g('rubble', 'rubble_half', 0.7); g('rubble_l', 'rubble_large', 0.7);
g('shelves', 'shelves'); g('torch', 'torch_lit', 1.3, { flag: glow }); g('torch_wall', 'torch_mounted', 1.4, { flag: glow }); g('table', 'table_medium'); g('table_food', 'table_medium_decorated_A'); g('table_long', 'table_long_tablecloth_decorated_A'); g('table_cards', 'table_small_decorated_B'); g('chair', 'chair'); g('stool', 'stool');
g('banner_red', 'banner_red'); g('banner_blue', 'banner_blue'); g('banner_big', 'banner_triple_red'); g('banner_shield', 'banner_shield_red'); g('banner_tall', 'banner_patternA_red');
g('wall', 'wall'); g('wall_half', 'wall_half'); g('wall_crack', 'wall_cracked'); g('wall_pillar', 'wall_pillar'); g('wall_door', 'wall_doorway', 1, { split: { door: 'doorway_door' } }); g('wall_gate', 'wall_gated'); g('wall_shelf', 'wall_shelves'); g('wall_window', 'wall_archedwindow_gated'); g('wall_arch', 'wall_arched'); g('barrier', 'barrier'); g('barrier_half', 'barrier_half');
g('floor_grate', 'floor_tile_big_grate'); g('spike_trap', 'floor_tile_big_spikes', 0.5, { split: { spikes: '^spikes' } }); g('floor_tile', 'floor_tile_large'); g('floor_crack', 'floor_tile_large_rocks'); g('floor_weeds', 'floor_tile_small_weeds_A');
g('trunk', 'trunk_medium_A'); g('bed', 'bed_decorated'); g('sword_shield', 'sword_shield'); g('sword_shield_gold', 'sword_shield_gold'); g('key', 'key'); g('plates', 'plate_stack'); g('bottle_a', 'bottle_A_green'); g('bottle_b', 'bottle_B_brown');

const nat = (nm, f, s, o) => P(nm, `${NAT}/${f}.glb`, s, o);
const flower = (c) => foliage(c);
nat('flower_p', 'flower_purpleA', 2.6, { flag: flower }); nat('flower_r', 'flower_redC', 2.6, { flag: flower }); nat('flower_y', 'flower_yellowB', 3, { flag: flower });
nat('mushroom_r', 'mushroom_redGroup', 3.2); nat('mushroom_t', 'mushroom_tanGroup', 3.2); nat('bush', 'plant_bushDetailed', 3, { flag: foliage }); nat('bush_b', 'plant_bushLarge', 3.4, { flag: foliage }); nat('fern', 'plant_flatShort', 3.6, { flag: foliage });
nat('log', 'log', 4); nat('stump', 'stump_round', 4.4); nat('campfire', 'campfire_stones', 3.6); nat('campfire_logs', 'campfire_logs', 3.4); nat('statue_head', 'statue_head', 5); nat('statue_ring', 'statue_ring', 6); nat('statue_column', 'statue_column', 5); nat('statue_broken', 'statue_columnDamaged', 5); nat('obelisk', 'statue_obelisk', 5); nat('tent', 'tent_detailedOpen', 5);
nat('oak', 'tree_oak', 5.2, { flag: foliage }); nat('tree_fat', 'tree_fat', 5, { flag: foliage }); nat('tree_round', 'tree_default', 4.4, { flag: foliage }); nat('bridge_wood', 'bridge_wood', 3.9); nat('wheat', 'crops_wheatStageB', 3); nat('corn', 'crops_cornStageD', 2.4, { flag: foliage }); nat('sign', 'sign', 5);

// The island: stations, things to carry and things to eat.
const sv = (nm, f, s, o) => P(nm, `${KEN}/3d/survival/${f}.glb`, s, o), fd = (nm, f, s = 1, o) => P(nm, `${KEN}/3d/food/${f}.glb`, s, o), pr = (nm, f, s, o) => P(nm, `${KEN}/3d/pirate/${f}.glb`, s, o);
sv('st_bench', 'workbench', 6.2); sv('st_anvil', 'workbench-anvil', 6.2); sv('st_grind', 'workbench-grind', 6.2); sv('campfire_stand', 'campfire-stand', 5.4); sv('bedroll', 'bedroll', 4.4); sv('signpost', 'signpost', 4.6); sv('tent_b', 'tent-canvas', 6.6); sv('tent_c', 'tent', 6.6); sv('camp_frame', 'structure', 5.4); sv('camp_roof', 'structure-roof', 5.4);
sv('res_wood', 'resource-wood', 5); sv('res_plank', 'resource-planks', 2.4); sv('res_stone', 'resource-stone', 5); sv('stone_pile', 'resource-stone-large', 4.4); sv('f_fish', 'fish-large', 4);
fd('f_berry', 'strawberry', 2); fd('f_mush', 'mushroom', 2); fd('f_meat', 'meat-raw', 1.6); fd('f_steak', 'meat-cooked', 1.6); fd('f_bread', 'loaf', 1.6); fd('f_soup', 'bowl-soup', 1.6); fd('f_stew', 'pot-stew', 1.4); fd('f_pie', 'pie', 1.5); fd('f_porridge', 'bowl-broth', 1.6); fd('f_curry', 'pan-stew', 1.4); fd('f_ice', 'sundae', 1.6); fd('f_skewer', 'skewer', 1.6); fd('f_cake', 'cake', 1.4); fd('f_pepper', 'pepper', 2); fd('f_egg', 'egg', 2.2); fd('f_egg2', 'egg-cooked', 1.8); fd('f_corn', 'corn', 1.8);
pr('boat', 'boat-row-large', 1.5); pr('wreck', 'ship-wreck', 1.4); pr('ship', 'ship-medium', 1.15); pr('palm_a', 'palm-detailed-bend', 2.1, { flag: foliage }); pr('palm_b', 'palm-detailed-straight', 2.1, { flag: foliage }); pr('dock', 'structure-platform-dock', 2);

const gear = [];
const G = (name, file, o = {}) => gear.push({ name, file, ...o });
for (const [nm, f] of Object.entries({ sword: 'sword_1handed', sword2: 'sword_2handed', sword_gold: 'sword_2handed_color', axe: 'axe_1handed', axe2: 'axe_2handed', dagger: 'dagger', crossbow: 'crossbow_1handed', crossbow2: 'crossbow_2handed', staff: 'staff', wand: 'wand', book: 'spellbook_closed', book_open: 'spellbook_open', shield_round: 'shield_round', shield_badge: 'shield_badge_color', shield_spike: 'shield_spikes_color', shield_square: 'shield_square_color', arrow: 'arrow', quiver: 'quiver', smokebomb: 'smokebomb', mug: 'mug_full' })) G('g_' + nm, `${ADV}/Assets/gltf/${f}.gltf`);
for (const [nm, f] of Object.entries({ sk_blade: 'Skeleton_Blade', sk_axe: 'Skeleton_Axe', sk_staff: 'Skeleton_Staff', sk_crossbow: 'Skeleton_Crossbow', sk_shield: 'Skeleton_Shield_Large_A', sk_shield_s: 'Skeleton_Shield_Small_A', sk_arrow: 'Skeleton_Arrow' })) G('g_' + nm, `${SKE}/Assets/gltf/${f}.gltf`);

const CHARS = { knight: `${ADV}/Characters/gltf/Knight.glb`, mage: `${ADV}/Characters/gltf/Mage.glb`, rogue: `${ADV}/Characters/gltf/Rogue.glb`, hooded: `${ADV}/Characters/gltf/Rogue_Hooded.glb`, barbarian: `${ADV}/Characters/gltf/Barbarian.glb`, sk_minion: `${SKE}/Characters/gltf/Skeleton_Minion.glb`, sk_warrior: `${SKE}/Characters/gltf/Skeleton_Warrior.glb`, sk_rogue: `${SKE}/Characters/gltf/Skeleton_Rogue.glb`, sk_mage: `${SKE}/Characters/gltf/Skeleton_Mage.glb` };
const CLIPS = { 'Idle': 1, 'Idle_B': 1, 'Idle_Combat': 1, 'Walking_A': 1, 'Walking_D_Skeletons': 1, 'Running_A': 1, 'Running_B': 1, 'Running_C': 1, '1H_Melee_Attack_Chop': 0, '1H_Melee_Attack_Jump_Chop': 0, '1H_Melee_Attack_Slice_Diagonal': 0, '1H_Melee_Attack_Slice_Horizontal': 0, '1H_Melee_Attack_Stab': 0, '2H_Melee_Attack_Chop': 0, '2H_Melee_Attack_Slice': 0, '2H_Melee_Attack_Spin': 0, '2H_Melee_Attack_Spinning': 1, '2H_Melee_Attack_Stab': 0, '2H_Melee_Idle': 1, '1H_Ranged_Shoot': 0, '2H_Ranged_Aiming': 1, '2H_Ranged_Shoot': 0, '2H_Ranged_Shooting': 1, 'Block_Attack': 0, 'Blocking': 1, 'Block_Hit': 0, 'Dodge_Forward': 0, 'Hit_A': 0, 'Hit_B': 0, 'Death_A': 0, 'Death_B': 0, 'Death_C_Skeletons': 0, 'Spellcast_Shoot': 0, 'Spellcast_Raise': 0, 'Spellcast_Long': 0, 'Spellcasting': 1, 'Spellcast_Summon': 0, 'Jump_Full_Short': 0, 'Jump_Idle': 1, 'Jump_Land': 0, 'Jump_Start': 0, 'Cheer': 1, 'Interact': 0, 'PickUp': 0, 'Use_Item': 0, 'Throw': 0, 'Taunt': 0, 'Taunt_Longer': 0, 'Spawn_Ground_Skeletons': 0, 'Skeletons_Awaken_Floor': 0, 'Sit_Chair_Idle': 1, 'Sit_Floor_Idle': 1, 'Lie_Idle': 1, 'Lie_StandUp': 0, 'Dualwield_Melee_Attack_Slice': 0, 'Dualwield_Melee_Attack_Chop': 0, 'Unarmed_Melee_Attack_Punch_A': 0, 'Unarmed_Melee_Attack_Kick': 0 };

/* ---------- painted surfaces and shade ---------- */
const ROCK = /^(rock_|mountain|rubble|stone_pile|res_stone)/, TREE = /^(oak|tree_|pine|fir|maple|dead_tree|palm|log$|stump)/, HOUSE = /^(home_|blacksmith|tavern|market|church|windmill|watermill|castle|tower_|barracks|archery|lumbermill|mine$|ruin|scaffold|stall)/, STONY = /^(wall|column|pillar|floor|arch|crypt|grave|stone_pillar|fence_stone|statue|obelisk|barrier|shrine|coffin|path_|altar|fence_pillar|castle_wall)/, FOODY = /^(f_|pumpkin|flower|mushroom|egg)/, GEAR = /^(g_|coin|key|chest|sword)/;
// c: colour of the face, n: its direction. Returns the name of a surface.
function surfaceOf(name, c, n, flag) {
  const [h, s, v] = hsv3(...c); if (flag > 140) return 'plain';
  if (/^c_/.test(name)) { if (/^c_sk/.test(name)) return s < 0.3 && v > 0.5 ? 'stone' : LAYERS[guess(...c, 0, { grey: 'metal', brown: 'leather' })]; if (h >= 12 && h < 32 && s > 0.25 && s < 0.58 && v > 0.72) return 'plain'; return LAYERS[guess(...c, 0, { grey: 'metal', brown: 'leather', pale: 'cloth' })]; } // faces stay smooth
  if (ROCK.test(name)) return 'rock'; if (FOODY.test(name) && !flag) return 'skin';
  if (TREE.test(name)) return flag ? (/^(pine|fir|palm)/.test(name) ? 'needles' : 'leaves') : /^(log|stump)/.test(name) && Math.abs(n[1]) > 0.8 ? 'wood' : 'bark'; if (flag > 24) return /^(bush|fern)/.test(name) ? 'leaves' : 'skin';
  if (HOUSE.test(name)) { if (h >= 65 && h < 170 && s > 0.2 && n[1] > 0.7) return 'leaves'; if (s < 0.2) return v > 0.8 ? 'skin' : 'masonry'; if (h >= 8 && h < 48 && s < 0.75) return v > 0.85 ? 'skin' : 'plank'; return n[1] > 0.15 ? 'tiles' : 'cloth'; }
  if (STONY.test(name)) return LAYERS[guess(...c, 0, { grey: /^(wall|castle|crypt|barrier)/.test(name) && Math.abs(n[1]) < 0.4 ? 'masonry' : 'stone', pale: 'stone' })]; if (GEAR.test(name)) return LAYERS[guess(...c, 0, { grey: 'metal', pale: 'metal' })];
  return LAYERS[guess(...c, 0, { grey: /anvil|grind|lantern|iron|torch|keg|barrel|weapon|bucket|campfire_stand/.test(name) ? 'metal' : 'stone', brown: /sack|bedroll|tent|chair|stool/.test(name) && s < 0.45 ? 'cloth' : 'wood' })];
}
// Splits the corners where two surfaces meet, and works out how closed in each one is.
function dress(name, m) {
  const T = m.idx.length / 3, lay = new Uint8Array(T); for (let t = 0; t < T; t++) { const c = [0, 0, 0], n = [0, 0, 0]; let f = 0; for (let k = 0; k < 3; k++) { const i = m.idx[t * 3 + k]; for (let q = 0; q < 3; q++) { c[q] += m.col[i * 4 + q] / 3; n[q] += m.nor[i * 3 + q] / 3; } f += m.col[i * 4 + 3] / 3; } lay[t] = LAY[surfaceOf(name, c, n, f)]; }
  const G = grain(m.pos, m.idx, lay), map = new Map(), o = empty(), sk = m.jnt.length > 0; o.lay = [];
  for (let t = 0; t < T; t++) for (let k = 0; k < 3; k++) { const i = m.idx[t * 3 + k], key = i * 256 + G[t]; let j = map.get(key); if (j === undefined) { j = o.pos.length / 3; map.set(key, j); o.pos.push(...m.pos.slice(i * 3, i * 3 + 3)); o.nor.push(...m.nor.slice(i * 3, i * 3 + 3)); o.col.push(...m.col.slice(i * 4, i * 4 + 4)); if (sk) { o.jnt.push(...m.jnt.slice(i * 4, i * 4 + 4)); o.wgt.push(...m.wgt.slice(i * 4, i * 4 + 4)); } o.lay.push(G[t], 0, 0); if (!/^c_/.test(name) && m.col[i * 4 + 3] === 0) { const q = calm(m.col[i * 4], m.col[i * 4 + 1], m.col[i * 4 + 2], lay[t]), at = j * 4; o.col[at] = q[0]; o.col[at + 1] = q[1]; o.col[at + 2] = q[2]; } } o.idx.push(j); }
  let low = 1e9; for (let i = 1; i < o.pos.length; i += 3) low = Math.min(low, o.pos[i]); const A = occlusion(o.pos, o.nor, o.idx, { ground: Math.abs(low) < 0.15 && !/^(g_|c_|f_|res_)/.test(name) ? low : null, rays: o.idx.length > 6000 ? 24 : 40 }); for (let i = 0; i < A.length; i++) o.lay[i * 3 + 1] = Math.round(A[i] * 255); return o;
}

/* ---------- writer ---------- */
const chunks = []; let offset = 0;
const push = (arr) => { const bf = Buffer.from(arr.buffer, arr.byteOffset, arr.byteLength); const at = offset; chunks.push(bf); offset += bf.length; const pad = (4 - (offset % 4)) % 4; if (pad) { chunks.push(Buffer.alloc(pad)); offset += pad; } return at; };
const header = { meshes: {}, chars: {}, clips: {}, bones: [] };
function writeMesh(name, m, extra = {}) {
  if (!m.lay) m = dress(name, m);
  const nv = m.pos.length / 3; if (!nv) throw new Error('empty ' + name); if (nv > 65535) throw new Error('too big ' + name);
  const mn = [1e9, 1e9, 1e9], mx = [-1e9, -1e9, -1e9]; m.pos.forEach((v, i) => { mn[i % 3] = Math.min(mn[i % 3], v); mx[i % 3] = Math.max(mx[i % 3], v); });
  const sc = Math.max(...mx.map((v, k) => v - mn[k])) || 1;
  const pos = new Uint16Array(m.pos.map((v, i) => Math.round((v - mn[i % 3]) / sc * 65535)));
  const nor = new Int8Array(m.nor.map((v) => Math.round(v * 127))); const col = new Uint8Array(m.col); const idx = new Uint16Array(m.idx);
  const e = { v: nv, i: idx.length, min: mn.map((v) => +v.toFixed(4)), max: mx.map((v) => +v.toFixed(4)), s: +sc.toFixed(6), p: push(pos), n: push(nor), c: push(col), x: push(idx), l: push(new Uint8Array(m.lay)), ...extra };
  if (m.jnt.length) { e.j = push(new Uint8Array(m.jnt)); const w = new Uint8Array(m.wgt.length); for (let i = 0; i < m.wgt.length; i += 4) { const s = m.wgt[i] + m.wgt[i + 1] + m.wgt[i + 2] + m.wgt[i + 3] || 1; let tot = 0, big = i; for (let k = 0; k < 4; k++) { w[i + k] = Math.round(m.wgt[i + k] / s * 255); tot += w[i + k]; if (w[i + k] > w[big]) big = i + k; } w[big] += 255 - tot; } e.w = push(w); }
  header.meshes[name] = e; return e;
}

/* ---------- static props ---------- */
let tris = 0;
for (const p of [...props, ...gear]) {
  const doc = await io.read(p.file); const parts = { '': empty() }, pivots = {};
  let S = [p.scale || 1, 0, 0, 0, 0, p.scale || 1, 0, 0, 0, 0, p.scale || 1, 0, 0, 0, 0, 1];
  if (/^fence_(wood|stone)$/.test(p.name)) S = mul([0, 0, -1, 0, 0, 1, 0, 0, 1, 0, 0, 0, 0, 0, 3.48, 1].map((v, i) => (i === 14 ? -v : v)), S); // these sit on a hexagon's edge: centre them and lay them along x
  for (const node of doc.getRoot().listNodes()) {
    const mesh = node.getMesh(); if (!mesh) continue; let part = '';
    for (const [k, re] of Object.entries(p.split || {})) if (new RegExp(re).test(node.getName())) part = k;
    let m = mul(S, world(node));
    if (part) { pivots[part] = [m[12], m[13], m[14]]; m = m.slice(); m[12] = m[13] = m[14] = 0; parts[part] ??= empty(); }
    for (const prim of mesh.listPrimitives()) append(parts[part], await primData(prim, m, p.flag));
  }
  for (const [k, m] of Object.entries(parts)) { if (!m.pos.length) continue; const w = weld(m); tris += w.idx.length / 3; writeMesh(k ? `${p.name}.${k}` : p.name, w, k ? { pivot: pivots[k].map((v) => +v.toFixed(4)) } : {}); }
}
console.log('static', props.length + gear.length, 'tris', tris, 'bytes', offset);

/* ---------- characters ---------- */
const clean = (s) => s.replace('.', '_');
let BONES = null;
for (const [name, file] of Object.entries(CHARS)) {
  const doc = await io.read(file), skin = doc.getRoot().listSkins()[0], joints = skin.listJoints(), ibmA = skin.getInverseBindMatrices();
  const keep = joints.filter((j) => !/IK|control/.test(j.getName()));
  if (!BONES) { BONES = keep.map((j) => clean(j.getName())); header.bones = keep.map((j) => ({ n: clean(j.getName()), p: keep.indexOf(j.getParentNode()) })); }
  const order = BONES.map((bn) => joints.findIndex((j) => clean(j.getName()) === bn));
  const remap = new Map(order.map((ji, k) => [ji, k])); const ibm = order.map((ji) => ibmA.getElement(ji, []));
  const body = empty(); const slots = {};
  for (const node of doc.getRoot().listNodes()) {
    const mesh = node.getMesh(); if (!mesh) continue;
    if (node.getSkin()) {
      for (const prim of mesh.listPrimitives()) { const dt = await primData(prim, I4); for (let i = 0; i < dt.jnt.length; i++) { if (dt.wgt[i] < 0.004) { dt.jnt[i] = 0; dt.wgt[i] = 0; continue; } const k = remap.get(dt.jnt[i]); if (k === undefined) throw new Error('weight on dropped bone ' + joints[dt.jnt[i]].getName()); dt.jnt[i] = k; } append(body, dt); }
    } else {
      const parent = node.getParentNode(), bi = BONES.indexOf(clean(parent.getName()));
      if (/handslot/.test(parent.getName())) { slots[node.getName()] = { bone: bi, m: local(node).map((v) => +v.toFixed(5)) }; continue; }
      const m = mul(invert(ibm[bi]), local(node));
      for (const prim of mesh.listPrimitives()) { const dt = await primData(prim, m); const nv = dt.pos.length / 3; dt.jnt = []; dt.wgt = []; for (let i = 0; i < nv; i++) { dt.jnt.push(bi, 0, 0, 0); dt.wgt.push(1, 0, 0, 0); } append(body, dt); }
    }
  }
  // Skeletons' eyes are pure white: make them glow.
  if (/^sk_/.test(name)) for (let i = 0; i < body.col.length; i += 4) if (body.col[i] > 245 && body.col[i + 1] > 245 && body.col[i + 2] > 240) body.col[i + 3] = 255;
  const w = weld(body);
  const e = writeMesh('c_' + name, w); console.log(name, 'verts', e.v, 'tris', e.i / 3, Object.keys(slots).join(' '));
  header.chars[name] = { mesh: 'c_' + name, ibm: push(new Float32Array(ibm.flat())), rest: push(new Float32Array(order.flatMap((ji) => [...joints[ji].getTranslation(), ...joints[ji].getRotation()]))), slots };
}

/* ---------- animation clips, resampled at 30 fps ---------- */
{
  const doc = await io.read(CHARS.sk_warrior), anims = doc.getRoot().listAnimations(); const skin = doc.getRoot().listSkins()[0], joints = skin.listJoints();
  const FPS = 30, rest = BONES.map((bn) => { const j = joints.find((x) => clean(x.getName()) === bn); return { t: j.getTranslation(), q: j.getRotation() }; });
  let total = 0;
  for (const [cn, loop] of Object.entries(CLIPS)) {
    const a = anims.find((x) => x.getName() === cn); if (!a) throw new Error('clip? ' + cn);
    const ch = BONES.map(() => ({})); let dur = 0;
    for (const c of a.listChannels()) { const bi = BONES.indexOf(clean(c.getTargetNode().getName())); const s = c.getSampler(), inp = s.getInput(); dur = Math.max(dur, inp.getScalar(inp.getCount() - 1)); if (bi < 0) continue; ch[bi][c.getTargetPath()] = { t: Array.from({ length: inp.getCount() }, (_, i) => inp.getScalar(i)), v: Array.from({ length: inp.getCount() }, (_, i) => s.getOutput().getElement(i, [])), step: s.getInterpolation() === 'STEP' }; }
    const nf = Math.max(2, Math.round(dur * FPS) + 1);
    const at = (tr, t, q) => { let i = 0; while (i < tr.t.length - 1 && tr.t[i + 1] <= t) i++; if (i >= tr.t.length - 1 || tr.step) return tr.v[Math.min(i, tr.t.length - 1)]; const k = Math.max(0, (t - tr.t[i]) / (tr.t[i + 1] - tr.t[i])); return q ? slerp(tr.v[i], tr.v[i + 1], k) : tr.v[i].map((v, n2) => v + (tr.v[i + 1][n2] - v) * k); };
    const rot = [], rb = [], pos = [], pb = [], crot = [];
    BONES.forEach((bn, bi) => {
      const R = ch[bi].rotation, T = ch[bi].translation; const fr = [], ft = []; for (let f = 0; f < nf; f++) { const t = dur * f / (nf - 1); fr.push(R ? at(R, t, true) : rest[bi].q); ft.push(T ? at(T, t, false) : rest[bi].t); }
      const varies = fr.some((q) => Math.abs(q[0] * fr[0][0] + q[1] * fr[0][1] + q[2] * fr[0][2] + q[3] * fr[0][3]) < 0.99995);
      crot.push(...fr[0]); if (varies) { rb.push(bi); rot.push(fr); }
      if (ft.some((p) => Math.hypot(p[0] - rest[bi].t[0], p[1] - rest[bi].t[1], p[2] - rest[bi].t[2]) > 0.004)) { pb.push(bi); pos.push(ft.map((p) => p.map((v, k) => v - rest[bi].t[k]))); }
    });
    const RQ = new Int16Array(nf * rb.length * 4); for (let f = 0; f < nf; f++) rb.forEach((_, k) => { for (let c = 0; c < 4; c++) RQ[(f * rb.length + k) * 4 + c] = Math.round(rot[k][f][c] * 32767); });
    const PQ = new Int16Array(nf * pb.length * 3); for (let f = 0; f < nf; f++) pb.forEach((_, k) => { for (let c = 0; c < 3; c++) PQ[(f * pb.length + k) * 3 + c] = Math.round(pos[k][f][c] * 16384); });
    header.clips[cn] = { d: +dur.toFixed(4), f: nf, l: loop, rb, pb, r: push(RQ), p: push(PQ), c: push(new Int16Array(crot.map((v) => Math.round(v * 32767)))) }; total += RQ.byteLength + PQ.byteLength;
  }
  console.log('clips', Object.keys(CLIPS).length, 'bytes', total);
}
const hj = Buffer.from(JSON.stringify(header)); const pad = (4 - (hj.length % 4)) % 4; const head = Buffer.alloc(8); head.write('INKF'); head.writeUInt32LE(hj.length + pad, 4);
fs.mkdirSync(path.dirname(OUT), { recursive: true }); fs.writeFileSync(OUT, Buffer.concat([head, hj, Buffer.alloc(pad, 32), ...chunks]));
console.log('wrote', OUT, (fs.statSync(OUT).size / 1e6).toFixed(2) + ' MB', 'header', hj.length);
