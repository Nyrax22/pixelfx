'use strict';
// ---------- game data: weapons, islands, levels, hats, upgrades ----------

// kind: shell (explodes on touch), grenade (bounces, fuse), shot (straight pellets), cluster, mine,
// drill, zap, air (targeted strike), warp (targeted teleport)
const WEAPONS = [
  { id: 'cannon', name: 'Cannonball', kind: 'shell', ammo: -1, wind: 1, grav: 1, r: 26, dmg: 45, unlock: 0,
    desc: 'Trusty iron ball. Wind pushes it around.' },
  { id: 'coconut', name: 'Coconut Bomb', kind: 'grenade', ammo: -1, wind: 0.15, grav: 1, fuse: 3, bounce: 0.42, r: 28, dmg: 48, unlock: 0,
    desc: 'Bounces and rolls. Goes off after 3 seconds.' },
  { id: 'shrimp', name: 'Shrimp Shotgun', kind: 'shot', ammo: -1, pellets: 3, spread: 0.06, r: 9, dmg: 17, unlock: 1,
    desc: 'Three straight shots. No wind, no arc, no mercy.' },
  { id: 'clam', name: 'Clam Cluster', kind: 'cluster', ammo: 2, wind: 0.8, grav: 1, r: 20, dmg: 26, sub: 5, subR: 15, subDmg: 20, unlock: 2,
    desc: 'Cracks open on impact and showers five pearls.' },
  { id: 'mine', name: 'Sea Mine', kind: 'mine', ammo: 2, fuse: 3.2, r: 36, dmg: 55, unlock: 3,
    desc: 'Drop it at your feet, then scuttle away fast!' },
  { id: 'bubble', name: 'Bubble Warp', kind: 'warp', ammo: 2, unlock: 4,
    desc: 'Tap anywhere open to teleport there. You can still shoot.' },
  { id: 'urchin', name: 'Urchin Drill', kind: 'drill', ammo: 2, wind: 0.6, grav: 1, drill: 1.0, r: 26, dmg: 44, unlock: 5,
    desc: 'Burrows through rock before it blows. Great for bunkers.' },
  { id: 'jelly', name: 'Jelly Zapper', kind: 'zap', ammo: 2, wind: 0.7, grav: 0.9, zapR: 62, dmg: 32, unlock: 6,
    desc: 'Shocks every enemy nearby. Ignores walls, leaves no crater.' },
  { id: 'gull', name: 'Gull Strike', kind: 'air', ammo: 1, bombs: 5, r: 18, dmg: 24, unlock: 8,
    desc: 'Tap a spot and a flock of gulls bombs it from above.' },
  { id: 'puffer', name: 'Puffer Nuke', kind: 'shell', ammo: 1, wind: 2.2, grav: 0.42, r: 48, dmg: 68, unlock: 10,
    desc: 'Floats like a balloon, blows like a volcano. Mind the wind.' },
];
const WEAPON_BY_ID = {}; WEAPONS.forEach((w) => { WEAPON_BY_ID[w.id] = w; });

const BIOMES = {
  sand: {
    name: 'Sunny Sandbar', sky: ['#5fc8ff', '#bdefff'], far: '#7fcfe0', far2: '#9fe0ea', sun: 'sun', clouds: '#ffffff',
    water: ['#0f6fae', '#1b96d1', '#3fc0ea', '#d8fbff'],
    top: ['#5bc24a', '#7fdc5a', '#3f9a3a'], edge: '#e8c06a',
    layers: ['#f2d28b', '#ecc57a', '#f5dc9c', '#e3b86c'], deep: '#c99a55', speck: ['#fff1c8', '#b98a4a', '#ffffff'],
    decor: ['palm', 'palm', 'castle', 'shell', 'rock', 'starfish'], amb: 'sparkle',
  },
  coral: {
    name: 'Coral Atoll', sky: ['#3fb6c9', '#ffd6a8'], far: '#4aa7a8', far2: '#69c2b7', sun: 'sunset', clouds: '#fff3e6',
    water: ['#0b5d78', '#118aa0', '#2ec4c0', '#e9fff9'],
    top: ['#2ec4a0', '#5be0b8', '#1e8f78'], edge: '#ff9f9f',
    layers: ['#ff8a8a', '#ff9f76', '#f77aa0', '#ffb08a'], deep: '#d25f78', speck: ['#ffe0d0', '#b8456a', '#fff2a8'],
    decor: ['coral', 'coral', 'anemone', 'shell', 'coral', 'rock'], amb: 'bubbles',
  },
  wreck: {
    name: 'Shipwreck Cove', sky: ['#2d2b5e', '#c86f8d'], far: '#3c3a6e', far2: '#55507f', sun: 'moon', clouds: '#c9b8e8',
    water: ['#141a45', '#20306d', '#3a5b9c', '#c8d8ff'],
    top: ['#4f8a5a', '#6aa86c', '#36603f'], edge: '#7b6a64',
    layers: ['#6b5d5c', '#5e5252', '#77686a', '#544848'], deep: '#3f3536', speck: ['#9b8a86', '#2e2627', '#bcd0a0'],
    decor: ['wreck', 'barrel', 'rock', 'barrel', 'mast', 'rock'], amb: 'fireflies',
  },
  volcano: {
    name: 'Volcano Isle', sky: ['#3a1a2a', '#ff8a3d'], far: '#5a2a32', far2: '#7a3a36', sun: 'volcano', clouds: '#6e4a52',
    water: ['#2a1630', '#4a2040', '#8a3a50', '#ffc0a0'],
    top: ['#3b3340', '#4e4452', '#2a242e'], edge: '#ff6a2a',
    layers: ['#3a3038', '#2f272e', '#45383f', '#2a2228'], deep: '#211a20', speck: ['#ff7a2a', '#ffd04a', '#5a4a52'],
    decor: ['rock', 'obsidian', 'rock', 'skull', 'obsidian', 'rock'], amb: 'embers', lava: true,
  },
  ice: {
    name: 'Frosty Floe', sky: ['#0d1b3e', '#3f6e9e'], far: '#284a72', far2: '#3d6590', sun: 'aurora', clouds: '#9fc0e0',
    water: ['#0a2440', '#11426e', '#2c7bb0', '#e6f8ff'],
    top: ['#f4fbff', '#ffffff', '#cfe4f5'], edge: '#bfe3f7',
    layers: ['#9fd3f0', '#86c2e6', '#b4e0f7', '#79b6dd'], deep: '#5a93c4', speck: ['#ffffff', '#4d86b8', '#e0f6ff'],
    decor: ['spike', 'snowman', 'spike', 'rock', 'spike', 'igloo'], amb: 'snow',
  },
};

// ai: 0 easy, 1 normal, 2 hard
const LEVELS = [
  { id: 'l1', isle: 'sand', name: 'First Pinch', mine: 2, foe: 2, foeHp: 60, ai: 0, par: 4, seed: 101, w: 760, wind: 0.2, tut: true },
  { id: 'l2', isle: 'sand', name: 'Palm Panic', mine: 3, foe: 3, foeHp: 75, ai: 0, par: 6, seed: 202, w: 860, wind: 0.5 },
  { id: 'l3', isle: 'sand', name: 'Castle Clash', mine: 3, foe: 3, foeHp: 90, ai: 1, par: 7, seed: 303, w: 900, wind: 0.7 },
  { id: 'l4', isle: 'coral', name: 'Reef Raid', mine: 3, foe: 3, foeHp: 100, ai: 1, par: 7, seed: 404, w: 900, wind: 0.8 },
  { id: 'l5', isle: 'coral', name: 'Anemone Ambush', mine: 3, foe: 4, foeHp: 90, ai: 1, par: 8, seed: 505, w: 960, wind: 0.9 },
  { id: 'l6', isle: 'coral', name: 'Pearl Patrol', mine: 4, foe: 4, foeHp: 100, ai: 1, par: 9, seed: 606, w: 1000, wind: 1 },
  { id: 'l7', isle: 'wreck', name: 'Ghost Galleon', mine: 3, foe: 4, foeHp: 100, ai: 1, par: 9, seed: 707, w: 980, wind: 1 },
  { id: 'l8', isle: 'wreck', name: 'Barnacle Bay', mine: 4, foe: 4, foeHp: 110, ai: 2, par: 9, seed: 808, w: 1000, wind: 1 },
  { id: 'l9', isle: 'wreck', name: "Captain's Cabin", mine: 4, foe: 5, foeHp: 100, ai: 2, par: 10, seed: 909, w: 1040, wind: 1 },
  { id: 'l10', isle: 'volcano', name: 'Magma Moat', mine: 4, foe: 4, foeHp: 120, ai: 2, par: 10, seed: 1010, w: 1000, wind: 1.1 },
  { id: 'l11', isle: 'volcano', name: 'Ash Atoll', mine: 4, foe: 5, foeHp: 110, ai: 2, par: 11, seed: 1111, w: 1060, wind: 1.1 },
  { id: 'l12', isle: 'volcano', name: 'Caldera Clash', mine: 4, foe: 5, foeHp: 125, ai: 2, par: 11, seed: 1212, w: 1080, wind: 1.2 },
  { id: 'l13', isle: 'ice', name: 'Frostbite Floe', mine: 4, foe: 5, foeHp: 125, ai: 2, par: 11, seed: 1313, w: 1060, wind: 1.2 },
  { id: 'l14', isle: 'ice', name: 'Glacier Gauntlet', mine: 4, foe: 6, foeHp: 115, ai: 2, par: 12, seed: 1414, w: 1100, wind: 1.3 },
  { id: 'l15', isle: 'ice', name: 'King Thermidor', mine: 4, foe: 3, foeHp: 120, ai: 2, par: 12, seed: 1515, w: 1100, wind: 1.3, boss: true },
];
const ISLES = ['sand', 'coral', 'wreck', 'volcano', 'ice'];

const HATS = [
  { id: 'none', name: 'Bare Shell', cost: 0 },
  { id: 'party', name: 'Party Cone', cost: 100 },
  { id: 'straw', name: 'Straw Hat', cost: 150 },
  { id: 'snorkel', name: 'Snorkel', cost: 200 },
  { id: 'sailor', name: 'Sailor Cap', cost: 250 },
  { id: 'pirate', name: 'Pirate Hat', cost: 350 },
  { id: 'chef', name: 'Chef Toque', cost: 400 },
  { id: 'viking', name: 'Viking Helm', cost: 500 },
  { id: 'tophat', name: 'Top Hat', cost: 600 },
  { id: 'crown', name: 'Golden Crown', cost: 900 },
];

const UPGRADES = [
  { id: 'shell', name: 'Thick Shell', desc: '+15 max HP for every crab', costs: [200, 450, 800] },
  { id: 'pouch', name: 'Bigger Pouch', desc: '+1 ammo for every special weapon', costs: [300, 700] },
  { id: 'aim', name: 'Eagle Eye', desc: 'Longer aiming guide', costs: [150, 400] },
];

const CRAB_NAMES = ['Pinchy', 'Snips', 'Clawdia', 'Sheldon', 'Bubbles', 'Sandy', 'Coral', 'Nipper', 'Scuttle', 'Marina',
  'Captain Kelp', 'Barnaby', 'Pebbles', 'Sunny', 'Tidbit', 'Clacks', 'Shelly', 'Reef'];
const FOE_NAMES = ['Thermidor Jr', 'Lord Bisque', 'Clawson', 'Rocko', 'Pincers', 'Brutus', 'Admiral Ick', 'Snapjaw',
  'Grimfin', 'Bluebeard', 'Crusher', 'Baron Brine', 'Mortimer', 'Gnasher'];
const TEAM_STYLE = [
  { species: 'crab', body: '#ff5a3c', dark: '#b8302a', light: '#ffa27a', ui: '#ff6a4a', name: 'Crab Crew' },
  { species: 'lobster', body: '#3f7fe6', dark: '#2a4fa8', light: '#8ec1ff', ui: '#4a9aff', name: 'Lobster Legion' },
];
