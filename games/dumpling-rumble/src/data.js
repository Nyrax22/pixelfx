// Static game data: fighters, toppers, arenas, career stages, names.

// stats are multipliers around 1.0: mass (weight), speed, power (dash strength), recharge (lower cd = faster)
export const CHARS = [
  { id: 'mandu', name: 'Mandu', tag: 'All-rounder', cost: 0, color: 0xfff1dc, accent: 0xf2c48d,
    mass: 1.0, speed: 1.0, power: 1.0, cd: 1.0, scale: 1.0,
    blurb: 'A classic pleated pocket. Good at everything, scared of nothing (except soup).' },
  { id: 'gyoza', name: 'Gyoza', tag: 'Speedy', cost: 250, color: 0xfbe6c4, accent: 0xd88a3c,
    mass: 0.82, speed: 1.2, power: 0.95, cd: 0.92, scale: 0.95,
    blurb: 'Pan-fried and zippy. Hard to catch, easy to launch.' },
  { id: 'mochi', name: 'Mochi', tag: 'Bouncy', cost: 450, color: 0xffc9dc, accent: 0xff8fb4,
    mass: 0.92, speed: 1.06, power: 1.05, cd: 0.95, scale: 0.98, bounce: 1.35,
    blurb: 'Stretchy, squishy and springs back twice as hard.' },
  { id: 'bao', name: 'Big Bao', tag: 'Heavyweight', cost: 700, color: 0xfffaf2, accent: 0xff5a4a,
    mass: 1.5, speed: 0.86, power: 1.12, cd: 1.15, scale: 1.16,
    blurb: 'A fluffy wall of steamed bun. Shrugs off bumps.' },
  { id: 'xlb', name: 'Soup Bao', tag: 'Quick recharge', cost: 1000, color: 0xf9ecd2, accent: 0xf0a24a,
    mass: 0.96, speed: 1.0, power: 0.95, cd: 0.62, scale: 1.0,
    blurb: 'Full of hot broth and restless energy. Dashes again and again.' },
  { id: 'onigiri', name: 'Onigiri', tag: 'Power dash', cost: 1400, color: 0xffffff, accent: 0x23302a,
    mass: 1.12, speed: 0.94, power: 1.38, cd: 1.12, scale: 1.0,
    blurb: 'Packed tight with rice and determination. Hits like a truck.' },
  { id: 'takoyaki', name: 'Takoyaki', tag: 'Tanky striker', cost: 1900, color: 0xd38b44, accent: 0x5a2c12,
    mass: 1.25, speed: 0.98, power: 1.2, cd: 0.95, scale: 1.0,
    blurb: 'Crispy shell, molten heart, extra sauce. Rolls with the punches.' },
  { id: 'dango', name: 'Dango', tag: 'Legendary', cost: 2600, color: 0xffb3c7, accent: 0x8fd18a,
    mass: 1.15, speed: 1.12, power: 1.2, cd: 0.85, scale: 1.0,
    blurb: 'Three friends on one stick. Fast, strong and impossible to ignore.' },
];

export const HATS = [
  { id: 'none', name: 'No topper', cost: 0 },
  { id: 'sprout', name: 'Scallion sprout', cost: 120 },
  { id: 'band', name: 'Spicy headband', cost: 200 },
  { id: 'party', name: 'Party hat', cost: 260 },
  { id: 'chef', name: 'Chef toque', cost: 380 },
  { id: 'shades', name: 'Cool shades', cost: 450 },
  { id: 'bow', name: 'Big bow', cost: 520 },
  { id: 'prop', name: 'Propeller cap', cost: 680 },
  { id: 'tophat', name: 'Top hat', cost: 820 },
  { id: 'crown', name: 'Golden crown', cost: 1200 },
];

// Palettes: sky gradient (top, bottom), fog, liquid, liquid deep, rim
export const ARENAS = [
  { id: 'pan', name: 'Frying Pan', hint: 'Bubbles of hot oil pop you into the air.',
    sky: ['#ffb36b', '#ffe3b8'], fog: 0xffd4a0, liquid: 0xe08a2c, liquid2: 0xffc04d, rim: 0x6b4a3a, liquidName: 'hot broth' },
  { id: 'board', name: 'Chopping Board', hint: 'Watch the red line: the cleaver is coming down.',
    sky: ['#7fc8a9', '#e6f7d9'], fog: 0xcdebd0, liquid: 0x7a3e1d, liquid2: 0xb8662e, rim: 0x4a5d6a, liquidName: 'soy sauce' },
  { id: 'sushi', name: 'Sushi Train', hint: 'The belt keeps rolling, and so do the plates.',
    sky: ['#6f8fe8', '#d8e4ff'], fog: 0xc4d2f7, liquid: 0x3a7fa8, liquid2: 0x7cc7e0, rim: 0x2d3550, liquidName: 'miso soup' },
  { id: 'cake', name: 'Party Cake', hint: 'Slices crumble away. Stay near the middle!',
    sky: ['#ff8fc0', '#ffe2f0'], fog: 0xffd0e4, liquid: 0x6b3a2a, liquid2: 0xa86040, rim: 0xffffff, liquidName: 'hot chocolate' },
  { id: 'waffle', name: 'Waffle Iron', hint: 'Flashing squares drop out. Keep moving.',
    sky: ['#ffcf4a', '#fff4c4'], fog: 0xffeaa0, liquid: 0xc96a14, liquid2: 0xf0a53a, rim: 0x3a3a44, liquidName: 'maple syrup' },
  { id: 'hotpot', name: 'Hot Pot Spin', hint: 'The table spins and the chopsticks sweep. Duck into the middle.',
    sky: ['#e8454a', '#ffc2a8'], fog: 0xffab90, liquid: 0xd9341f, liquid2: 0xff7a3d, rim: 0xc9a24a, liquidName: 'spicy broth' },
];

export const STAGES = [];
for (let i = 0; i < 18; i++) {
  const a = Math.floor(i / 3), s = i % 3;
  STAGES.push({
    i, arena: a, sub: s,
    bots: 3 + s,
    diff: Math.min(0.95, 0.12 + i * 0.048),
    name: `${ARENAS[a].name} ${['I', 'II', 'III'][s]}`,
  });
}

export const BOT_NAMES = [
  'Sir Steamalot', 'Lil Dumpy', 'Chili Chan', 'Noodle Ned', 'Kimchi Kid', 'Wonton Wanda', 'Sesame Sam',
  'Tofu Tom', 'Pickle Pete', 'Sriracha Sue', 'Pork Bun Paul', 'Miso Mia', 'Rice Rocket', 'Ginger Gus',
  'Bok Choy Bo', 'Tempura Tina', 'Hoisin Hank', 'Dashi Dot', 'Soba Sid', 'Yuzu Yuki',
];

// ring colors, one per slot (slot 0 is the player)
export const SLOT_COLORS = [0xffd23a, 0xff5a5a, 0x45b7ff, 0x6bdc6b, 0xc77dff, 0xff9f43, 0x2ee6c9, 0xff7ab8];

export const POWERS = {
  chili: { name: 'Chili Rush', desc: 'Next 3 dashes hit extra hard', color: 0xff3b2b },
  garlic: { name: 'Garlic Blast', desc: 'Shockwave!', color: 0xf3eed8 },
  yeast: { name: 'Mega Rise', desc: 'Grow big and heavy', color: 0xf7d68a },
  ice: { name: 'Ice Cube', desc: 'Unpushable for a while', color: 0x9fe6ff },
  wasabi: { name: 'Wasabi Zoom', desc: 'Speed and fast dashes', color: 0x7ad35a },
};
export const POWER_IDS = Object.keys(POWERS);

export const PLACE_COINS = [120, 70, 45, 25, 15, 10];
export const KO_COINS = 20;

// Trophies: id, name, how, reward, check(stats) -> [progress, goal]
export const TROPHIES = [
  { id: 'firstwin', name: 'First Bite', how: 'Win a match', reward: 100, goal: 1, stat: 'wins' },
  { id: 'triple', name: 'Triple Bonk', how: 'Bonk out 3 dumplings in one match', reward: 150, goal: 3, stat: 'bestKos' },
  { id: 'streak', name: 'Hot Streak', how: 'Win 3 matches in a row', reward: 200, goal: 3, stat: 'bestStreak' },
  { id: 'power', name: 'Power Hungry', how: 'Grab 15 power-ups', reward: 120, goal: 15, stat: 'powers' },
  { id: 'cool', name: 'Cool as Tofu', how: 'Win with under 30% steam', reward: 250, goal: 1, stat: 'coolWins' },
  { id: 'clutch', name: 'Boiling Point', how: 'Win with over 150% steam', reward: 200, goal: 1, stat: 'hotWins' },
  { id: 'bonk50', name: 'Bonk Machine', how: 'Bonk out 50 dumplings', reward: 300, goal: 50, stat: 'kos' },
  { id: 'tour', name: 'Kitchen Tour', how: 'Win on all 6 arenas', reward: 400, goal: 6, stat: 'arenaWins' },
  { id: 'collect', name: 'Dumpling Dynasty', how: 'Own 4 dumplings', reward: 200, goal: 4, stat: 'ownedChars' },
  { id: 'fashion', name: 'Hat Trick', how: 'Own 4 toppers', reward: 200, goal: 4, stat: 'ownedHats' },
  { id: 'stars27', name: 'Star Chef', how: 'Earn 27 career stars', reward: 300, goal: 27, stat: 'stars' },
  { id: 'stars54', name: 'Master Chef', how: 'Earn all 54 career stars', reward: 1000, goal: 54, stat: 'stars' },
];
