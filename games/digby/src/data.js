// Digby's Deep Dig: every number the game is balanced on lives here.

export const TILE = 64;          // art pixels per tile (the AI mole and tiles are drawn at 64x64)
export const W = 40;             // world width in tiles
export const H = 572;            // world depth in tiles
export const BOSS_TOP = 528;     // the Molten Heart arena starts here

// Tile ids
export const T = {
  AIR: 0, DIRT: 1, CLAY: 2, STONE: 3, FUNGUS: 4, ICE: 5, FOSSIL: 6, CRYSTAL: 7, RUIN: 8, BASALT: 9,
  BEDROCK: 10, BOULDER: 11, GAS: 12, LAVA: 13, CHEST: 14, RELIC: 15, STATION: 16, ICICLE: 17,
};

// Biomes, top to bottom. mat = the rock that fills it. dark = how dark it gets with no light (0..1).
export const BIOMES = [
  { id: "meadow",  name: "Rootsoil Meadow",   top: 0,   mat: T.DIRT,    hard: 1.0, dark: 0.80, col: "#c98a4b", amb: "dust",    enemies: ["grub"],               music: 0 },
  { id: "clay",    name: "Clay Burrows",      top: 44,  mat: T.CLAY,    hard: 1.6, dark: 0.88, col: "#e07a43", amb: "dust",    enemies: ["grub", "beetle"],     music: 1 },
  { id: "stone",   name: "Echo Caverns",      top: 96,  mat: T.STONE,   hard: 2.5, dark: 0.92, col: "#9aa3ad", amb: "drip",    enemies: ["bat", "beetle"],      music: 2 },
  { id: "fungus",  name: "Glowcap Grotto",    top: 152, mat: T.FUNGUS,  hard: 3.6, dark: 0.90, col: "#b06cff", amb: "spore",   enemies: ["slime", "bat"],       music: 3 },
  { id: "ice",     name: "Frostbite Hollows", top: 212, mat: T.ICE,     hard: 5.0, dark: 0.92, col: "#6cc8ff", amb: "snow",    enemies: ["frostbug", "bat"],    music: 4 },
  { id: "fossil",  name: "Old Bone Beds",     top: 272, mat: T.FOSSIL,  hard: 7.0, dark: 0.94, col: "#e8cf9a", amb: "dust",    enemies: ["bones", "frostbug"],  music: 5 },
  { id: "crystal", name: "Prism Depths",      top: 332, mat: T.CRYSTAL, hard: 10,  dark: 0.92, col: "#ff5ad8", amb: "glint",   enemies: ["mite", "bones"],      music: 6 },
  { id: "ruins",   name: "Sunken Burrowkeep", top: 392, mat: T.RUIN,    hard: 14,  dark: 0.95, col: "#e6c062", amb: "dust",    enemies: ["guardian", "mite"],   music: 7 },
  { id: "magma",   name: "Magma Rift",        top: 456, mat: T.BASALT,  hard: 20,  dark: 0.95, col: "#ff6a2a", amb: "ember",   enemies: ["slug", "guardian"],   music: 8 },
  { id: "heart",   name: "The Molten Heart",  top: BOSS_TOP, mat: T.BASALT, hard: 24, dark: 0.32, col: "#ff3b1f", amb: "ember", enemies: [], music: 9 },
];
export function biomeAt(y) {
  let b = 0;
  for (let i = 0; i < BIOMES.length; i++) if (y >= BIOMES[i].top) b = i;
  return b;
}

// Material properties. hard: how much drill it takes. dig colours feed the debris particles.
export const MATS = {
  [T.DIRT]:    { name: "Soil",       hard: 1.0, debris: ["#6b3f22", "#8a5530", "#b07040"] },
  [T.CLAY]:    { name: "Clay",       hard: 1.6, debris: ["#7a2e18", "#b44e28", "#e07a43"] },
  [T.STONE]:   { name: "Stone",      hard: 2.5, debris: ["#4a4f58", "#6f7682", "#9aa3ad"] },
  [T.FUNGUS]:  { name: "Fungus Soil",hard: 3.6, debris: ["#2a1846", "#5a3290", "#b06cff"] },
  [T.ICE]:     { name: "Ice Rock",   hard: 5.0, debris: ["#1f4f8a", "#4a92d6", "#bfe8ff"] },
  [T.FOSSIL]:  { name: "Bonestone",  hard: 7.0, debris: ["#8a6a40", "#c8a670", "#f2e2b8"] },
  [T.CRYSTAL]: { name: "Prism Rock", hard: 10,  debris: ["#0e2a36", "#1d6070", "#ff5ad8"] },
  [T.RUIN]:    { name: "Keep Brick", hard: 14,  debris: ["#6a5030", "#a88850", "#e6c062"] },
  [T.BASALT]:  { name: "Basalt",     hard: 20,  debris: ["#141018", "#2a2230", "#ff6a2a"] },
  [T.BOULDER]: { name: "Boulder",    hard: 1.4, debris: ["#4a4f58", "#6f7682", "#9aa3ad"] },
  [T.GAS]:     { name: "Gas Pocket", hard: 1.0, debris: ["#3a6a2a", "#7ac04a", "#c8ff8a"] },
  [T.CHEST]:   { name: "Chest",      hard: 0.6, debris: ["#5a3418", "#a8642a", "#ffd34a"] },
  [T.RELIC]:   { name: "Relic Cache",hard: 0.8, debris: ["#6a4a10", "#e6b030", "#fff2a0"] },
  [T.ICICLE]:  { name: "Icicle",     hard: 0.5, debris: ["#4a92d6", "#bfe8ff", "#ffffff"] },
};
export const solid = (t) => t !== T.AIR && t !== T.LAVA && t !== T.STATION;
export const diggable = (t) => solid(t) && t !== T.BEDROCK;

// Ores: value in coins, depth band [from, to] in biome indices, weight inside that band.
export const ORES = [
  { id: "coal",     name: "Coal",          value: 4,    from: 0, to: 2, w: 10, col: ["#14121a", "#2c2a34", "#4a4856", "#8a8898"], shape: "lump" },
  { id: "copper",   name: "Copper",        value: 9,    from: 0, to: 3, w: 8,  col: ["#5a2410", "#a8481e", "#e07a3a", "#ffc08a"], shape: "nugget" },
  { id: "iron",     name: "Iron",          value: 20,   from: 1, to: 4, w: 8,  col: ["#3a2a2a", "#7a5a50", "#b89a8a", "#f0e0d8"], shape: "nugget" },
  { id: "silver",   name: "Silver",        value: 40,   from: 2, to: 5, w: 7,  col: ["#3a4450", "#7a8a9a", "#c8d4e0", "#ffffff"], shape: "nugget" },
  { id: "gold",     name: "Gold",          value: 75,   from: 3, to: 6, w: 6,  col: ["#6a3a00", "#c88a10", "#ffd040", "#fff6b0"], shape: "nugget" },
  { id: "sapphire", name: "Sapphire",      value: 130,  from: 4, to: 7, w: 5,  col: ["#0a1a5a", "#1a46c8", "#4a8aff", "#cfe4ff"], shape: "gem" },
  { id: "amethyst", name: "Amethyst",      value: 210,  from: 5, to: 8, w: 5,  col: ["#2a0a4a", "#6a2aa8", "#b46aff", "#f0d8ff"], shape: "crystal" },
  { id: "emerald",  name: "Emerald",       value: 320,  from: 6, to: 9, w: 4,  col: ["#03301a", "#0a8a4a", "#3ae08a", "#d0ffe6"], shape: "gem" },
  { id: "ruby",     name: "Ruby",          value: 460,  from: 6, to: 9, w: 3,  col: ["#4a0010", "#b0102a", "#ff4a5a", "#ffd0d8"], shape: "gem" },
  { id: "coin",     name: "Keep Coin",     value: 640,  from: 7, to: 7, w: 5,  col: ["#5a3400", "#b87a10", "#ffcc33", "#fff4b0"], shape: "coin" },
  { id: "obsidian", name: "Obsidian",      value: 820,  from: 8, to: 9, w: 4,  col: ["#05040a", "#1c1428", "#3e2e5a", "#a890e0"], shape: "crystal" },
  { id: "diamond",  name: "Diamond",       value: 1250, from: 8, to: 9, w: 3,  col: ["#1a3a5a", "#5ac8ff", "#c8f4ff", "#ffffff"], shape: "gem" },
];
export const ORE_BY_ID = Object.fromEntries(ORES.map((o, i) => [o.id, { ...o, idx: i }]));

// Upgrades: lv 0 is what you start with. cost[i] buys level i+1.
const geo = (base, g, n) => Array.from({ length: n }, (_, i) => Math.round(base * Math.pow(g, i) / 5) * 5);
export const UPGRADES = [
  { id: "drill",  name: "Drill Claws",   icon: "drill",  desc: "Dig faster and break harder rock.",
    vals: [1, 1.6, 2.5, 3.6, 5, 7, 10, 14, 20, 26, 34], cost: geo(60, 2.05, 10), fmt: (v) => `Power ${v}` },
  { id: "bag",    name: "Ore Satchel",   icon: "bag",    desc: "Carry more ore per trip.",
    vals: [8, 13, 19, 27, 36, 48, 62, 80, 100, 125, 155], cost: geo(45, 1.95, 10), fmt: (v) => `${v} slots` },
  { id: "stam",   name: "Lunchbox",      icon: "stam",   desc: "More stamina before you tire out.",
    vals: [100, 145, 200, 270, 350, 450, 570, 710, 880, 1080, 1320], cost: geo(50, 1.95, 10), fmt: (v) => `${v} stamina` },
  { id: "armor",  name: "Helmet & Vest", icon: "armor",  desc: "More health, softer falls.",
    vals: [100, 140, 190, 250, 320, 400, 500, 620, 760, 920, 1100], cost: geo(70, 1.95, 10), fmt: (v) => `${v} HP` },
  { id: "lamp",   name: "Headlamp",      icon: "lamp",   desc: "See further in the dark.",
    vals: [3.2, 4, 4.8, 5.6, 6.4, 7.2, 8, 9], cost: geo(80, 2.3, 7), fmt: (v) => `${v} tiles` },
  { id: "speed",  name: "Quick Paws",    icon: "speed",  desc: "Move and climb faster.",
    vals: [1, 1.12, 1.25, 1.38, 1.52, 1.68, 1.85], cost: geo(120, 2.4, 6), fmt: (v) => `x${v}` },
  { id: "radar",  name: "Ore Whiskers",  icon: "radar",  desc: "Sense ore and danger through rock.",
    vals: [0, 2.5, 4, 5.5, 7], cost: geo(300, 3, 4), fmt: (v) => (v ? `${v} tiles` : "none") },
  { id: "luck",   name: "Lucky Paw",     icon: "luck",   desc: "Chance to dig up a bonus ore.",
    vals: [0, 0.08, 0.15, 0.22, 0.3, 0.38], cost: geo(400, 2.6, 5), fmt: (v) => `${Math.round(v * 100)}%` },
];
export const UPG_BY_ID = Object.fromEntries(UPGRADES.map((u) => [u.id, u]));

// Gadgets: consumables bought at the Gadget Shed, used with 1..5.
export const GADGETS = [
  { id: "bomb",  name: "Dynamite",     cost: 60,  max: 9, key: "1", desc: "Blasts a 5x5 hole after a short fuse. Ore is kept." },
  { id: "shroom",name: "Homeshroom",   cost: 150, max: 3, key: "2", desc: "Eat it to pop back up to town with your cargo." },
  { id: "snack", name: "Grub Sandwich",cost: 40,  max: 5, key: "3", desc: "Restores half your stamina." },
  { id: "patch", name: "Bandage",      cost: 50,  max: 5, key: "4", desc: "Heals half your health." },
  { id: "flare", name: "Glow Flare",   cost: 25,  max: 9, key: "5", desc: "Lights up a big area for 40 seconds." },
];
export const GADGET_BY_ID = Object.fromEntries(GADGETS.map((g) => [g.id, g]));

// Enemies. hp scales with depth inside spawn code. dmg is per touch.
export const ENEMIES = {
  grub:     { name: "Root Grub",      hp: 3,   dmg: 8,   speed: 1.2, move: "crawl", reward: 6 },
  beetle:   { name: "Clod Beetle",    hp: 8,   dmg: 12,  speed: 1.6, move: "crawl", reward: 14 },
  bat:      { name: "Echo Bat",       hp: 9,   dmg: 14,  speed: 2.6, move: "fly",   reward: 22 },
  slime:    { name: "Spore Slime",    hp: 22,  dmg: 18,  speed: 1.3, move: "hop",   reward: 45 },
  frostbug: { name: "Frost Tick",     hp: 34,  dmg: 24,  speed: 2.0, move: "crawl", reward: 70 },
  bones:    { name: "Bone Crawler",   hp: 55,  dmg: 32,  speed: 2.2, move: "crawl", reward: 110 },
  mite:     { name: "Prism Mite",     hp: 80,  dmg: 40,  speed: 2.8, move: "fly",   reward: 170 },
  guardian: { name: "Keep Guardian",  hp: 140, dmg: 55,  speed: 1.4, move: "crawl", reward: 260 },
  slug:     { name: "Magma Slug",     hp: 200, dmg: 70,  speed: 1.2, move: "crawl", reward: 380 },
};

// Museum relics: 3 per biome. Find all 3 of a biome for its set bonus.
export const RELICS = [
  { id: "r0", b: 0, name: "Rusty Trowel",       icon: "trowel",  pal: "copper", lore: "Grandpa Digby's first tool. Still a little muddy." },
  { id: "r1", b: 0, name: "Acorn Locket",       icon: "locket",  pal: "gold",   lore: "Someone kept a tiny portrait of a squirrel in here." },
  { id: "r2", b: 0, name: "Worm Fossil",        icon: "spiral",  pal: "bone",   lore: "The great-great-grandgrub of every worm you know." },
  { id: "r3", b: 1, name: "Clay Whistle",       icon: "vase",    pal: "clay",   lore: "Blow it and every beetle in the burrow looks up." },
  { id: "r4", b: 1, name: "Potter's Thumb",     icon: "idol",    pal: "clay",   lore: "A small clay statue with one very big thumb." },
  { id: "r5", b: 1, name: "Burrow Map",         icon: "scroll",  pal: "paper",  lore: "An old map. Most of it is labelled 'more dirt'." },
  { id: "r6", b: 2, name: "Echo Shell",         icon: "shell",   pal: "silver", lore: "Hold it to your ear and you hear yourself, a bit late." },
  { id: "r7", b: 2, name: "Stalactite Crown",   icon: "crown",   pal: "silver", lore: "Worn by the Bat King. Fits a mole surprisingly well." },
  { id: "r8", b: 2, name: "Lantern of Lune",    icon: "lantern", pal: "gold",   lore: "Its flame went out long ago. It still feels warm." },
  { id: "r9", b: 3, name: "Glowcap Spore Jar",  icon: "jar",     pal: "fungus", lore: "Do not open. Seriously. It's been glowing for a century." },
  { id: "r10", b: 3, name: "Mycelium Ring",     icon: "ring",    pal: "fungus", lore: "A ring of living threads that hums when you dig." },
  { id: "r11", b: 3, name: "Toadstool Throne",  icon: "idol",    pal: "fungus", lore: "A throne the size of a thimble. For a very important frog." },
  { id: "r12", b: 4, name: "Frozen Feather",    icon: "feather", pal: "ice",    lore: "From a bird that flew too deep. Brrr." },
  { id: "r13", b: 4, name: "Snowglobe Burrow",  icon: "orb",     pal: "ice",    lore: "There's a tiny mole inside. He waves back." },
  { id: "r14", b: 4, name: "Icefang Dagger",    icon: "dagger",  pal: "ice",    lore: "Never melts. Excellent for cutting very cold cheese." },
  { id: "r15", b: 5, name: "Dino Tooth",        icon: "tooth",   pal: "bone",   lore: "Belonged to something that did NOT eat vegetables." },
  { id: "r16", b: 5, name: "Amber Bug",         icon: "orb",     pal: "amber",  lore: "A beetle caught mid-sneeze, forever." },
  { id: "r17", b: 5, name: "Skull of Grand Mole",icon: "skull",  pal: "bone",   lore: "The first mole to reach the Bone Beds. Respect." },
  { id: "r18", b: 6, name: "Prism Heart",       icon: "gem",     pal: "prism",  lore: "Splits your lamp into every colour you can name." },
  { id: "r19", b: 6, name: "Singing Geode",     icon: "orb",     pal: "prism",  lore: "Hums a different note for every depth." },
  { id: "r20", b: 6, name: "Crystal Paw",       icon: "paw",     pal: "prism",  lore: "A mole's paw, perfectly turned to crystal." },
  { id: "r21", b: 7, name: "Burrowkeep Crest",  icon: "shield",  pal: "gold",   lore: "The crest of the moles who built the Keep." },
  { id: "r22", b: 7, name: "Keystone Idol",     icon: "idol",    pal: "gold",   lore: "The guardians stopped moving when this left its plinth." },
  { id: "r23", b: 7, name: "Ancient Trowel",    icon: "trowel",  pal: "gold",   lore: "Grandpa's trowel, but a thousand years older." },
  { id: "r24", b: 8, name: "Obsidian Mirror",   icon: "mirror",  pal: "obsid",  lore: "Your reflection looks braver than you feel." },
  { id: "r25", b: 8, name: "Ember Egg",         icon: "egg",     pal: "magma",  lore: "Warm. Twitching. Probably fine." },
  { id: "r26", b: 8, name: "Heartworm Scale",   icon: "shield",  pal: "magma",  lore: "Shed by something enormous, very close by." },
];
export const SET_BONUS = [
  "+5% ore value", "+5% ore value", "+8% stamina", "+8% health", "+10% ore value",
  "Falls hurt 25% less", "+10% ore value", "+15% stamina", "+15% ore value",
];

export const BOSS = { name: "Grumblecore", title: "the Molten Heartworm", hp: 6000, segs: 11 };

// Gameplay constants
export const DIG_BASE = 0.16;      // seconds of a dig at hard/power -> 0
export const DIG_K = 0.36;         // extra seconds per unit of hard/power
export const MAX_RATIO = 1.75;     // hard/power above this: "too hard"
export const FALL_SAFE = 3;        // tiles you can fall without getting hurt
export const FALL_DMG = 9;         // damage per extra tile
export const STAM_DIG = 1.0;       // stamina per tile dug (times depth factor)
export const STAM_MOVE = 0.12;
export const STAM_CLIMB = 0.35;
