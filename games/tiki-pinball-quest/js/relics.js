// Relics, balls, permanent perks, temple modifiers and saucer mysteries.
"use strict";

function baseMods() {
  return {
    bumperMul: 1, slingMul: 1, targetMul: 1, spinnerMul: 1, laneMul: 1, saucerMul: 1, allMul: 1, bossDmg: 1,
    coinMul: 1, ballSave: 6, extraBalls: 0, flipLen: 0, gravity: 1, kickL: 0, kickR: 0, startMult: 1,
    volcano: false, twin: 0, laneStep: 1, discount: 0, magnet: 0, combo: false, targetCoins: 0, laneCoins: 0,
    scoreCoin: 0, sunDisk: false, moonDisk: false, mysteryRolls: 1, saucerBonus: 0, thorn: false, fire: false,
    drum: false, echo: 0, slingKick: 1, rainbow: false, interest: false, mbSize: 2, startFire: 0,
  };
}

// sym is an icon painter key in render.js
const RELICS = [
  { id: "coconut", name: "Coconut Shell", r: "common", sym: "shell", col: "#c07a3a", desc: "Bumpers score +60%.", apply: (m) => { m.bumperMul += 0.6; } },
  { id: "vine", name: "Snake Vine", r: "common", sym: "wave", col: "#5fd36a", desc: "Slingshots kick harder and score x3.", apply: (m) => { m.slingMul *= 3; m.slingKick += 0.25; } },
  { id: "tablet", name: "Carved Tablet", r: "common", sym: "tablet", col: "#d6c49a", desc: "Drop targets score double.", apply: (m) => { m.targetMul += 1; } },
  { id: "palm", name: "Palm Fan", r: "common", sym: "leaf", col: "#3fc46a", desc: "Spinners score x3.", apply: (m) => { m.spinnerMul *= 3; } },
  { id: "parrot", name: "Parrot Pal", r: "common", sym: "bird", col: "#ff5a4a", desc: "Spelling T-I-K-I pays 3 coins.", apply: (m) => { m.laneCoins += 3; } },
  { id: "goldidol", name: "Golden Idol", r: "common", sym: "coin", col: "#ffc93a", desc: "Every drop target pays 1 coin.", apply: (m) => { m.targetCoins += 1; } },
  { id: "spirit", name: "Ancestor Spirit", r: "common", sym: "ghost", col: "#bfe8ff", desc: "Ball save lasts 5 seconds longer.", apply: (m) => { m.ballSave += 5; } },
  { id: "ironwood", name: "Ironwood Flippers", r: "common", sym: "flipper", col: "#a8743e", desc: "Flippers are 12% longer.", apply: (m) => { m.flipLen += 0.12; } },
  { id: "feather", name: "Toucan Feather", r: "common", sym: "feather", col: "#ff9f2a", desc: "Gravity -12%. The ball floats longer.", apply: (m) => { m.gravity *= 0.88; } },
  { id: "frog", name: "Hungry Frog", r: "common", sym: "eye", col: "#7be05a", desc: "Saucers pay 4,000 more points.", apply: (m) => { m.saucerBonus += 4000; } },
  { id: "map", name: "Treasure Map", r: "common", sym: "map", col: "#e9c88a", desc: "Shop prices -25%.", apply: (m) => { m.discount = Math.min(0.6, m.discount + 0.25); } },
  { id: "drum", name: "Thunder Drum", r: "common", sym: "bolt", col: "#ffe14a", desc: "Every 12th bumper hit sends a 2,500 point shockwave.", apply: (m) => { m.drum = true; } },
  { id: "coinrain", name: "Coin Rain", r: "common", sym: "drop", col: "#ffd65a", desc: "+1 coin for every 10,000 points.", apply: (m) => { m.scoreCoin += 1; } },
  { id: "sundisk", name: "Sun Disk", r: "common", sym: "sun", col: "#ffb32a", desc: "x1.5 score for the first 15 seconds of each ball.", apply: (m) => { m.sunDisk = true; } },
  { id: "kickl", name: "Left Kickback", r: "rare", sym: "arrowL", col: "#ff7a3a", desc: "The left outlane kicks the ball back once per ball.", apply: (m) => { m.kickL += 1; } },
  { id: "kickr", name: "Right Kickback", r: "rare", sym: "arrowR", col: "#ff7a3a", desc: "The right outlane kicks the ball back once per ball.", apply: (m) => { m.kickR += 1; } },
  { id: "monkey", name: "Monkey's Paw", r: "rare", sym: "paw", col: "#c88a52", desc: "+1 ball in every temple.", apply: (m) => { m.extraBalls += 1; } },
  { id: "jade", name: "Jade Mask", r: "rare", sym: "mask", col: "#3fe0a0", desc: "Start every temple at x2 multiplier.", apply: (m) => { m.startMult += 1; } },
  { id: "moondisk", name: "Moon Disk", r: "rare", sym: "moon", col: "#d6e2ff", desc: "Double score during multiball.", apply: (m) => { m.moonDisk = true; } },
  { id: "warpaint", name: "War Paint", r: "rare", sym: "stripes", col: "#ff4a6a", desc: "Quick hits build a combo: +10% score per step, up to +200%.", apply: (m) => { m.combo = true; } },
  { id: "torch", name: "Tiki Torch", r: "rare", sym: "flame", col: "#ff8a2a", desc: "Spelling T-I-K-I adds +2 multiplier instead of +1.", apply: (m) => { m.laneStep += 1; } },
  { id: "twin", name: "Twin Coconuts", r: "rare", sym: "twin", col: "#b8783a", desc: "30% chance a launch brings a second ball.", apply: (m) => { m.twin = Math.min(0.9, m.twin + 0.3); } },
  { id: "magnet", name: "Magnet Stone", r: "rare", sym: "magnet", col: "#ff5a5a", desc: "Once per ball, a center drain is pulled back up.", apply: (m) => { m.magnet += 1; } },
  { id: "firedance", name: "Fire Dancer", r: "rare", sym: "flame2", col: "#ff5a1f", desc: "4 quick hits set the ball ablaze: x2 score for 6 seconds.", apply: (m) => { m.fire = true; } },
  { id: "cowrie", name: "Lucky Cowrie", r: "rare", sym: "shell2", col: "#ffd9c0", desc: "Saucer mysteries roll twice and keep the best.", apply: (m) => { m.mysteryRolls = 2; } },
  { id: "obsidian", name: "Obsidian Core", r: "rare", sym: "gem", col: "#8a6aff", desc: "Boss damage +60%.", apply: (m) => { m.bossDmg += 0.6; } },
  { id: "echo", name: "Echo Totem", r: "rare", sym: "totem", col: "#d9a05a", desc: "A bonus bumper joins every table.", apply: (m) => { m.echo += 1; } },
  { id: "volcano", name: "Volcano Heart", r: "legendary", sym: "volcano", col: "#ff4a1a", desc: "Clearing a drop target bank starts multiball.", apply: (m) => { m.volcano = true; } },
  { id: "thorn", name: "Crown of Thorns", r: "legendary", sym: "crown", col: "#ffd23a", desc: "All scores x2, but ball save is gone.", apply: (m) => { m.thorn = true; } },
  { id: "eclipse", name: "Eclipse Idol", r: "legendary", sym: "eclipse", col: "#ffe08a", desc: "All scoring +50%.", apply: (m) => { m.allMul *= 1.5; } },
  { id: "goldmonkey", name: "Golden Monkey", r: "legendary", sym: "star", col: "#ffcf2a", desc: "Coins x2, and 1 coin of interest per 5 held after each temple.", apply: (m) => { m.coinMul *= 2; m.interest = true; } },
  { id: "rainbow", name: "Rainbow Serpent", r: "legendary", sym: "rainbow", col: "#ff6ad5", desc: "Every T-I-K-I relights ball save and adds +1 more multiplier.", apply: (m) => { m.rainbow = true; m.laneStep += 1; } },
  { id: "skywhale", name: "Sky Whale Bone", r: "legendary", sym: "bone", col: "#f4f0e0", desc: "Multiball brings 3 extra balls with a long ball save.", apply: (m) => { m.mbSize = 3; } },
];
const RELIC_BY_ID = Object.fromEntries(RELICS.map((r) => [r.id, r]));
const RARITY = { common: { w: 70, price: 8, col: "#e8dcc0", name: "Common" }, rare: { w: 25, price: 15, col: "#5ad1ff", name: "Rare" }, legendary: { w: 5, price: 26, col: "#ffb52a", name: "Legendary" } };

const BALLS = [
  { id: "stone", name: "Stone Ball", cost: 0, col: "#c9c3b5", hi: "#ffffff", lo: "#6b665c", desc: "Steady and reliable. No tricks." },
  { id: "coconut", name: "Coconut", cost: 40, col: "#8a5a32", hi: "#e0b07a", lo: "#3e2412", desc: "Coins +50%.", apply: (m) => { m.coinMul *= 1.5; } },
  { id: "lava", name: "Lava Ball", cost: 70, col: "#ff6a2a", hi: "#ffe07a", lo: "#8a1a0a", desc: "Every ball starts ablaze: x2 score for 6 seconds.", apply: (m) => { m.startFire = 6; } },
  { id: "pearl", name: "Moon Pearl", cost: 90, col: "#eef2ff", hi: "#ffffff", lo: "#8a92b8", desc: "Ball save +4 seconds and 8% lighter.", apply: (m) => { m.ballSave += 4; m.gravity *= 0.92; } },
  { id: "obsidian", name: "Obsidian", cost: 120, col: "#2a2236", hi: "#9a8aff", lo: "#0a0610", desc: "Boss damage x2, but 8% heavier.", apply: (m) => { m.bossDmg *= 2; m.gravity *= 1.08; } },
  { id: "sun", name: "Sun Ball", cost: 160, col: "#ffd23a", hi: "#fffbe0", lo: "#c47a0a", desc: "All scoring +30%.", apply: (m) => { m.allMul *= 1.3; } },
];
const BALL_BY_ID = Object.fromEntries(BALLS.map((b) => [b.id, b]));

const PERKS = [
  { id: "coins", name: "Merchant's Pouch", max: 5, cost: (l) => 15 + l * 15, desc: (l) => `Start each run with ${4 * (l + 1)} extra coins.` },
  { id: "save", name: "Spirit Guard", max: 5, cost: (l) => 20 + l * 20, desc: (l) => `Ball save lasts ${l + 1} more second${l ? "s" : ""}.` },
  { id: "relic", name: "Heirloom", max: 2, cost: (l) => (l ? 120 : 60), desc: (l) => (l ? "Start each run with a random rare relic." : "Start each run with a random common relic.") },
  { id: "choice", name: "Wise Elder", max: 1, cost: () => 90, desc: () => "Relic rewards offer 4 choices instead of 3." },
  { id: "balls", name: "Boss Ward", max: 1, cost: () => 100, desc: () => "+1 ball in every boss temple." },
];

const MODIFIERS = [
  { id: "none", name: "Quiet Shrine", desc: "No twist. A clean run at the target.", target: 1, coins: 0 },
  { id: "gold", name: "Golden Hour", desc: "Coins x2. Target +15%.", target: 1.15, coins: 0 },
  { id: "heavy", name: "Heavy Air", desc: "Gravity +15%. Clear it for +6 coins.", target: 1, coins: 6 },
  { id: "frenzy", name: "Bumper Frenzy", desc: "Bumpers score x2. Target +20%.", target: 1.2, coins: 2 },
  { id: "tiny", name: "Shrunken Flippers", desc: "Flippers -12%. Clear it for +8 coins.", target: 0.95, coins: 8 },
  { id: "wind", name: "Monsoon", desc: "Gusts push the ball sideways. Clear it for +6 coins.", target: 1, coins: 6 },
  { id: "lucky", name: "Lucky Moon", desc: "Saucers always start multiball. Target +25%.", target: 1.25, coins: 0 },
  { id: "market", name: "Merchant Camp", desc: "The next shop has an extra relic at 20% off.", target: 1.05, coins: 0 },
  { id: "rare", name: "Spirit Grove", desc: "The reward relics are rare or better. Target +30%.", target: 1.3, coins: 0 },
];
const MOD_BY_ID = Object.fromEntries(MODIFIERS.map((m) => [m.id, m]));

const MYSTERIES = [
  { id: "pts", w: 30, name: "Treasure", rank: 1 },
  { id: "coins", w: 22, name: "+3 Coins", rank: 2 },
  { id: "save", w: 16, name: "Ball Save", rank: 2 },
  { id: "mult", w: 14, name: "Multiplier +1", rank: 3 },
  { id: "multiball", w: 10, name: "Multiball!", rank: 4 },
  { id: "jackpot", w: 8, name: "Jackpot", rank: 5 },
];

function rollRelic(rng, owned, minRarity) {
  const pool = RELICS.filter((r) => !owned.includes(r.id) || ["coconut", "tablet", "palm", "spirit", "monkey", "goldidol", "coinrain"].includes(r.id));
  let roll = rng() * 100, rar = roll < 5 ? "legendary" : roll < 30 ? "rare" : "common";
  if (minRarity === "rare" && rar === "common") rar = rng() < 0.2 ? "legendary" : "rare";
  if (minRarity === "legendary") rar = "legendary";
  let list = pool.filter((r) => r.r === rar);
  if (!list.length) list = pool;
  return list[Math.floor(rng() * list.length)];
}
function rollRelics(rng, owned, n, minRarity) {
  const out = [];
  for (let tries = 0; out.length < n && tries < 60; tries++) {
    const r = rollRelic(rng, owned, minRarity);
    if (!out.includes(r)) out.push(r);
  }
  return out;
}
