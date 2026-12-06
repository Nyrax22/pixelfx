export const RIDERS = [
  { id: "rookie", name: "Rookie", price: 0, jacket: "#ff4b3e", accent: "#ffd23f", pants: "#2b3d6b", boots: "#2a2a33", gloves: "#1f2430", skin: "#f2c29b", goggles: "#20242e", scarf: "#ffd23f", hat: "beanie", hatColor: "#ff4b3e" },
  { id: "mint", name: "Mint Breeze", price: 600, jacket: "#3ee0b5", accent: "#ffffff", pants: "#22344a", boots: "#f2f2f2", gloves: "#ffffff", skin: "#c99673", goggles: "#ff8ad8", scarf: "#ffffff", hat: "helmet", hatColor: "#ffffff" },
  { id: "neon", name: "Neon Rush", price: 1500, jacket: "#ff3fa4", accent: "#e6ff3f", pants: "#2b1d4f", boots: "#e6ff3f", gloves: "#e6ff3f", skin: "#f2c29b", goggles: "#3fe6ff", scarf: "#e6ff3f", hat: "helmet", hatColor: "#2b1d4f" },
  { id: "panda", name: "Panda", price: 3000, jacket: "#f4f4f4", accent: "#1d1d22", pants: "#1d1d22", boots: "#1d1d22", gloves: "#1d1d22", skin: "#f4f4f4", goggles: "#1d1d22", scarf: "#5cd65c", hat: "ears", hatColor: "#f4f4f4" },
  { id: "viking", name: "Frost Viking", price: 5500, jacket: "#5878c8", accent: "#c9a25a", pants: "#4a3a2c", boots: "#3a2a1c", gloves: "#6b4a2c", skin: "#f2c29b", goggles: "#c9a25a", scarf: "#c8463a", hat: "horns", hatColor: "#9aa3ad", cape: "#c8463a" },
  { id: "king", name: "Peak King", price: 10000, jacket: "#7b3fe4", accent: "#ffe14d", pants: "#2a1650", boots: "#ffe14d", gloves: "#ffe14d", skin: "#c99673", goggles: "#ffe14d", scarf: "#ffe14d", hat: "crown", hatColor: "#ffe14d", cape: "#d4202f" },
];

export const BOARDS = [
  { id: "plank", name: "Pine Plank", price: 0, top: "#2fb4ff", base: "#173a63", stripe: "#ffffff", speed: 1.0, handling: 1.0, air: 1.0, trail: null },
  { id: "carver", name: "Carver", price: 800, top: "#ff8a2f", base: "#4a2412", stripe: "#1d1d22", speed: 1.0, handling: 1.18, air: 1.0, trail: null },
  { id: "bolt", name: "Bolt", price: 2000, top: "#ffe23f", base: "#2a2a33", stripe: "#ff3f3f", speed: 1.07, handling: 1.05, air: 1.05, trail: "#ffe23f" },
  { id: "floaty", name: "Cloud Nine", price: 3500, top: "#ffffff", base: "#9ad7ff", stripe: "#ff8ad8", speed: 1.0, handling: 1.08, air: 1.25, trail: "#bfe8ff" },
  { id: "comet", name: "Comet", price: 7000, top: "#2a1650", base: "#ff4fd8", stripe: "#3fe6ff", speed: 1.1, handling: 1.12, air: 1.15, trail: "#ff4fd8" },
  { id: "aurora", name: "Aurora", price: 14000, top: "#3fffb2", base: "#3f6bff", stripe: "#ffffff", speed: 1.14, handling: 1.15, air: 1.2, trail: "rainbow" },
];

export const UPGRADES = [
  { id: "magnet", name: "Magnet", desc: "Pulls coins in for longer", base: 7, step: 2, unit: "s", icon: "🧲" },
  { id: "shield", name: "Shield", desc: "Protects you for longer", base: 8, step: 2.5, unit: "s", icon: "🛡️" },
  { id: "rocket", name: "Rocket Board", desc: "Blast downhill for longer", base: 4, step: 1, unit: "s", icon: "🚀" },
  { id: "start", name: "Head Start", desc: "Start each run further from the avalanche", base: 0, step: 6, unit: "m", icon: "🏔️" },
];
export const UPGRADE_COST = [400, 900, 1800, 3500, 6500];
export const MAX_UP = 5;

export const POWER_COLORS = { magnet: "#ff4f5a", shield: "#3fa9ff", rocket: "#ff9a2f", x2: "#ffd93b" };

// Each biome is 1000 m. Colours blend across the boundaries.
export const BIOMES = [
  {
    name: "Pine Valley", skyTop: "#2f7fdc", skyMid: "#8cc8f5", horizon: "#e2f2ff", fog: "#d6ebfa", fogFar: 230,
    sun: "#fff1d6", sunI: 1.55, sunDir: [-0.5, 0.75, 0.4], hemiSky: "#e4f3ff", hemiGround: "#94acc9", hemiI: 0.95,
    snow: "#f6faff", snowShade: "#c8dbf2", tree: "#2e6a46", mount: "#b6cde6", mountTop: "#ffffff", stars: 0, aurora: 0, snowfall: 0.3, lights: 0,
  },
  {
    name: "Glacier Pass", skyTop: "#2a9ed0", skyMid: "#9fe3f2", horizon: "#ecfdff", fog: "#dcf6fb", fogFar: 220,
    sun: "#ffffff", sunI: 1.6, sunDir: [0.4, 0.8, 0.3], hemiSky: "#e6fcff", hemiGround: "#86c6d6", hemiI: 0.95,
    snow: "#effdff", snowShade: "#a9e0ee", tree: "#3b7569", mount: "#a6dbe8", mountTop: "#ffffff", stars: 0, aurora: 0, snowfall: 0.15, lights: 0,
  },
  {
    name: "Sunset Ridge", skyTop: "#4b3d8f", skyMid: "#d9789a", horizon: "#ffc28a", fog: "#f1bc9b", fogFar: 210,
    sun: "#ffc9a6", sunI: 1.05, sunDir: [0.6, 0.35, -0.5], hemiSky: "#ffe6dc", hemiGround: "#8a7aa8", hemiI: 0.8,
    snow: "#fff4f0", snowShade: "#c9a3c4", tree: "#36504a", mount: "#a07aa8", mountTop: "#ffd2bc", stars: 0.15, aurora: 0, snowfall: 0.2, lights: 0.5,
  },
  {
    name: "Aurora Night", skyTop: "#050a22", skyMid: "#13264f", horizon: "#24497a", fog: "#183257", fogFar: 190,
    sun: "#b9cdff", sunI: 0.95, sunDir: [-0.3, 0.7, -0.4], hemiSky: "#86a6e6", hemiGround: "#2a3a66", hemiI: 0.95,
    snow: "#d6e6ff", snowShade: "#7088bd", tree: "#1f4240", mount: "#2b4370", mountTop: "#8fa8d8", stars: 1, aurora: 1, snowfall: 0.6, lights: 1,
  },
];
export const BIOME_LEN = 1000;

export const MISSION_TYPES = [
  { id: "dist", text: (n) => `Ride ${n} m in one run`, base: [600, 1200, 2000, 3000, 4500, 6000], run: true },
  { id: "coins", text: (n) => `Collect ${n} coins in one run`, base: [60, 120, 200, 320, 450, 650], run: true },
  { id: "flips", text: (n) => `Land ${n} flips`, base: [3, 6, 12, 20, 30, 45] },
  { id: "perfect", text: (n) => `Land ${n} PERFECT tricks`, base: [2, 4, 8, 12, 18, 25] },
  { id: "snowmen", text: (n) => `Smash ${n} snowmen`, base: [5, 10, 18, 28, 40, 60] },
  { id: "gates", text: (n) => `Ride through ${n} slalom gates`, base: [4, 8, 14, 22, 32, 45] },
  { id: "multiflip", text: (n) => (n === 1 ? "Land a flip off a ramp" : `Land a ${n}x flip in one jump`), base: [1, 2, 2, 3, 3, 4], run: true, max: true },
  { id: "spins", text: (n) => `Land ${n} spins (360s)`, base: [2, 5, 10, 16, 24, 35] },
  { id: "powers", text: (n) => `Grab ${n} power-ups`, base: [2, 4, 7, 10, 15, 22] },
  { id: "combo", text: (n) => `Reach a x${n} trick combo`, base: [2, 3, 4, 5, 6, 8], run: true, max: true },
  { id: "boosts", text: (n) => `Hit ${n} boost pads`, base: [3, 6, 10, 15, 22, 30] },
  { id: "score", text: (n) => `Score ${n.toLocaleString()} in one run`, base: [5000, 12000, 25000, 45000, 70000, 110000], run: true, max: true },
];
