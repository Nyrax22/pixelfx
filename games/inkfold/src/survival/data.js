// Everything on the island that is only numbers and names: materials, what gives them, recipes, food, buildings.
// Text is [Korean, English].
import { USE, USES, TOOLS, MOREFOOD, DISHES, MOREBUFFS } from './goods.js';
import { HOUSE, SETS, FURNITURE, FARM, DEFENCES } from './homes.js';
import { MAT, blockId } from '../data/blocks.js';

export { USE, CROPS, SEEDS } from './goods.js';
export const REACH = 16; // how near a chest must be for crafting to use what is in it
export const RES = {
  wood: { n: ['나무', 'Wood'], m: 'res_wood' }, stone: { n: ['돌', 'Stone'], m: 'res_rock' }, fiber: { n: ['풀실', 'Fibre'], m: 'res_fiber' }, paper: { n: ['종이', 'Paper'], m: 'res_paper' }, coal: { n: ['숯', 'Coal'], m: 'res_coal' },
  copper: { n: ['구리', 'Copper'], m: 'res_copper' }, iron: { n: ['철', 'Iron'], m: 'res_iron' }, silver: { n: ['은박', 'Silver leaf'], m: 'res_silver' }, ink: { n: ['먹쇠', 'Ink steel'], m: 'res_ink' }, crystal: { n: ['잉크 결정', 'Ink crystal'], m: 'res_crystal' }, star: { n: ['별쇠', 'Star metal'], m: 'res_star' },
  jelly: { n: ['먹물 젤리', 'Ink jelly'], m: 'res_jelly' }, hide: { n: ['가죽', 'Hide'], m: 'res_hide' }, feather: { n: ['깃털', 'Feather'], m: 'res_feather' }, bone: { n: ['뼈', 'Bone'], m: 'bone_a' }, core: { n: ['골렘 심장', 'Golem heart'], m: 'res_core' },
};
// Food. f: how filling, h: share of health it restores. b: [buff, seconds].
export const FOOD = {
  berry: { n: ['산딸기', 'Berry'], m: 'f_berry', f: 8, h: 0.05 }, honey: { n: ['꿀', 'Honey'], m: 'honey', f: 24, h: 0.3, b: ['regen', 60] }, mush: { n: ['버섯', 'Mushroom'], m: 'f_mush', f: 9, h: 0.04 }, pumpkin: { n: ['호박', 'Pumpkin'], m: 'pumpkin', f: 14, h: 0.07 }, iceberry: { n: ['얼음 열매', 'Frost berry'], m: 'f_iceberry', f: 9, h: 0.05, ult: 10 }, pepper: { n: ['불고추', 'Fire pepper'], m: 'f_pepper', f: 6, h: 0.02, b: ['atk', 40] }, wheat: { n: ['밀', 'Wheat'], m: 'f_sheaf', f: 0, h: 0 }, meat: { n: ['날고기', 'Raw meat'], m: 'f_leg', f: 10, h: 0.03 }, rose: { n: ['들장미', 'Wild rose'], m: 'f_rose', f: 0, h: 0 },
  steak: { n: ['구운 고기', 'Roast meat'], m: 'f_roast', f: 30, h: 0.24 }, skewer: { n: ['버섯 꼬치', 'Mushroom skewer'], m: 'f_skewer', f: 24, h: 0.17 }, bread: { n: ['빵', 'Bread'], m: 'f_bread', f: 32, h: 0.15 },
  soup: { n: ['버섯 수프', 'Mushroom soup'], m: 'f_soup2', f: 42, h: 0.34, b: ['regen', 120] }, porridge: { n: ['호박죽', 'Pumpkin porridge'], m: 'f_porr2', f: 50, h: 0.36, b: ['def', 180] }, pie: { n: ['딸기 파이', 'Berry pie'], m: 'f_pie', f: 46, h: 0.32, b: ['spd', 180] }, stew: { n: ['사냥꾼 스튜', "Hunter's stew"], m: 'f_stew2', f: 60, h: 0.46, b: ['atk', 180] }, curry: { n: ['불고추 카레', 'Fire curry'], m: 'f_curry2', f: 60, h: 0.5, b: ['crit', 180] }, sherbet: { n: ['얼음 셔벗', 'Frost sherbet'], m: 'f_ice', f: 26, h: 0.25, b: ['ult', 180] }, fish: { n: ['생선', 'Fish'], m: 'f_fish', f: 10, h: 0.04 }, grill: { n: ['생선구이', 'Grilled fish'], m: 'f_grill', f: 30, h: 0.26 }, chowder: { n: ['생선 수프', 'Fish chowder'], m: 'f_chowder', f: 52, h: 0.42, b: ['ult', 180] }, sushi: { n: ['초밥', 'Sushi'], m: 'f_sushi', f: 58, h: 0.5, b: ['crit', 210] }, feast: { n: ['장미 잔칫상', 'Rose banquet'], m: 'f_cake', f: 100, h: 1, b: ['all', 300] },
  ...MOREFOOD,
};
export const BUFFS = {
  atk: { n: ['공격력 +15%', 'Attack +15%'], ic: 'sword', f: (s) => { s.atk *= 1.15; } }, def: { n: ['방어력 +30%', 'Defence +30%'], ic: 'shield', f: (s) => { s.def *= 1.3; } }, spd: { n: ['이동 속도 +12%', 'Speed +12%'], ic: 'boot', f: (s) => { s.spd += 0.12; } }, crit: { n: ['치명타 +12%', 'Crit +12%'], ic: 'star', f: (s) => { s.crit += 0.12; } }, ult: { n: ['필살 게이지 +50%', 'Finisher charges +50%'], ic: 'burst', f: (s) => { s.ultRe += 0.5; } }, regen: { n: ['체력이 천천히 참', 'Health comes back slowly'], ic: 'heart', f: (s) => { s.regen = (s.regen || 0) + 0.006; } }, all: { n: ['모든 능력 +15%', 'Everything +15%'], ic: 'crown', f: (s) => { s.atk *= 1.15; s.def *= 1.15; s.hp = Math.round(s.hp * 1.15); s.spd += 0.08; s.ultRe += 0.2; } },
  ...MOREBUFFS,
};

/* ---------- what can be gathered ---------- */
// hp: work it takes. tool: which one helps, need: level without which nothing happens. y: what it yields.
// days: until it grows back.
const T = (hp, a, b, o) => ({ kind: 'tree', tool: 'axe', hp, y: [['wood', a, b], ['paper', a > 4 ? 1 : 0, a > 5 ? 3 : 2]], days: 5, ...o });
const Rk = (hp, a, b, o) => ({ kind: 'rock', tool: 'pick', hp, y: [['stone', a, b]], days: 6, ...o });
const Ore = (id, need, hp, a, b, o) => ({ kind: 'ore', tool: 'pick', need, hp, y: [[id, a, b], ['stone', 0, 1]], days: 9, ...o });
const Bu = (id, a, b, o) => ({ kind: 'bush', hp: 1, y: [[id, a, b]], days: 3, ...o });
export const NODES = {
  ptree_a: T(6, 4, 6), ptree_b: T(7, 5, 7), ptree_c: T(4, 3, 4), puff_a: T(6, 4, 6), puff_b: T(7, 5, 7), puff_c: T(4, 3, 4), oak: T(9, 6, 8), tree_fat: T(9, 6, 8), tree_round: T(6, 4, 6), fir: T(6, 4, 6), pine: T(6, 4, 6), maple_l: T(9, 6, 8), maple_m: T(7, 5, 6), maple_s: T(5, 3, 5), dead_tree_l: T(6, 5, 7), dead_tree_m: T(5, 3, 5), dead_tree_s: T(3, 2, 3), palm_a: T(7, 5, 6), palm_b: T(7, 5, 6), stump: T(3, 2, 3), log: T(3, 2, 4), barrel: T(2, 1, 2), box: T(2, 1, 2), crates: T(3, 2, 4),
  rock_a: Rk(5, 2, 3), rock_b: Rk(6, 3, 4), rock_c: Rk(8, 4, 5), rock_d: Rk(7, 3, 5), rock_e: Rk(9, 5, 7), rubble: Rk(5, 3, 4), rubble_l: Rk(8, 5, 7), column: Rk(6, 3, 5), stone_pile: Rk(3, 3, 4),
  ore_copper: Ore('copper', 1, 9, 3, 5), ore_coal: Ore('coal', 1, 7, 3, 5), ore_iron: Ore('iron', 2, 14, 3, 5), ore_silver: Ore('silver', 3, 20, 3, 4), ore_ink: Ore('ink', 3, 20, 3, 4), ore_crystal: Ore('crystal', 3, 18, 1, 3), ore_star: Ore('star', 4, 30, 2, 4), meteor: Ore('star', 3, 40, 6, 9, { days: 14 }),
  type_g: Ore('copper', 1, 12, 1, 3, { kind: 'type' }), type_n: Ore('iron', 1, 12, 1, 3, { kind: 'type' }), type_m: Ore('coal', 1, 12, 2, 3, { kind: 'type' }), type_d: Ore('iron', 1, 12, 1, 3, { kind: 'type' }),
  puff_bush: Bu('fiber', 2, 3), bush: Bu('fiber', 1, 3), bush_b: Bu('fiber', 1, 2), fern: Bu('fiber', 1, 2), reed_a: Bu('fiber', 2, 3), reed_b: Bu('fiber', 2, 3), flower_p: Bu('fiber', 1, 1), flower_r: Bu('fiber', 1, 1), flower_y: Bu('fiber', 1, 1), wheat: Bu('wheat', 2, 3), corn: Bu('wheat', 2, 3),
  berry: Bu('berry', 2, 4, { days: 2 }), berry_ice: Bu('iceberry', 2, 3, { days: 2 }), pepper: Bu('pepper', 1, 2), rose: Bu('rose', 1, 1, { days: 6 }), mushroom_r: Bu('mush', 1, 2, { days: 2 }), mushroom_t: Bu('mush', 1, 3, { days: 2 }), pumpkin: Bu('pumpkin', 1, 2), pumpkin_small: Bu('pumpkin', 1, 1),
  bone_a: Bu('bone', 1, 2), bone_b: Bu('bone', 1, 2), skull: Bu('bone', 1, 1), skull_candle: Bu('bone', 1, 1), ribcage: Bu('bone', 3, 5, { hp: 4 }), grave_wood_b: T(2, 1, 2), grave_broken: Rk(4, 2, 3), candles: Bu('coal', 1, 1), stool: T(2, 1, 2), barrier_half: Rk(6, 3, 4), sack: Bu('wheat', 2, 4),
};
// Which job of a companion each kind belongs to.
export const KIND = { tree: 'wood', rock: 'mine', ore: 'mine', type: 'mine', bush: 'forage' };
// Work done per blow by tool level (0 = bare weapon).
export const WORK = [1, 2, 3.2, 5, 7.5, 11];

/* ---------- making things ---------- */
export const STATION = { bench: ['작업대', 'Workbench'], fire: ['모닥불', 'Campfire'], furnace: ['화로', 'Furnace'], anvil: ['모루', 'Anvil'], pot: ['솥', 'Cauldron'], press: ['인쇄기', 'Printing press'] };
export const TN = [['돌', 'Stone'], ['구리', 'Copper'], ['철', 'Iron'], ['먹쇠', 'Ink-steel'], ['별쇠', 'Star']], ST = ['bench', 'furnace', 'furnace', 'anvil', 'anvil'];
const AXE = [{ wood: 6, stone: 4 }, { copper: 8, wood: 8, coal: 2 }, { iron: 10, wood: 12, coal: 5 }, { ink: 10, silver: 6, coal: 8 }, { star: 10, crystal: 4, coal: 12 }], PICK = [{ wood: 6, stone: 5 }, { copper: 9, wood: 8, coal: 2 }, { iron: 11, wood: 12, coal: 5 }, { ink: 11, silver: 6, coal: 8 }, { star: 11, crystal: 4, coal: 12 }];
const WPN = [{ wood: 10, stone: 8, fiber: 4 }, { copper: 12, wood: 10, coal: 4 }, { iron: 16, hide: 6, coal: 8 }, { ink: 14, silver: 10, bone: 8 }, { star: 16, crystal: 6, core: 2 }], ARM = [{ fiber: 14, wood: 6 }, { copper: 8, hide: 6, fiber: 8 }, { iron: 14, hide: 10, feather: 6 }, { silver: 14, ink: 8, jelly: 12 }, { star: 14, crystal: 5, hide: 14 }], CHM = [null, { copper: 6, jelly: 6, feather: 4 }, { iron: 6, bone: 8, feather: 8 }, { silver: 8, crystal: 3, jelly: 10 }, { star: 8, crystal: 6, core: 1 }];
export const ILV = [3, 7, 11, 16, 21];
export const RECIPES = [];
for (let i = 0; i < 5; i++) RECIPES.push({ id: 'axe' + (i + 1), tab: 'tool', tool: 'axe', lv: i + 1, n: [TN[i][0] + ' 도끼', TN[i][1] + ' axe'], m: 'g_taxe' + i, at: ST[i], c: AXE[i], d: ['나무를 더 빨리 베고, 한 그루에서 더 많이 얻습니다.', 'Fells trees faster and gets more out of each.'] }, { id: 'pick' + (i + 1), tab: 'tool', tool: 'pick', lv: i + 1, n: [TN[i][0] + ' 곡괭이', TN[i][1] + ' pickaxe'], m: 'g_tpick' + i, at: ST[i], c: PICK[i], d: [['구리와 숯을 캘 수 있습니다.', 'Can mine copper and coal.'], ['철을 캘 수 있습니다.', 'Can mine iron.'], ['은박, 먹쇠, 잉크 결정을 캘 수 있습니다.', 'Can mine silver, ink steel and crystal.'], ['별쇠를 캘 수 있습니다.', 'Can mine star metal.'], ['무엇이든 순식간에 캡니다.', 'Mines anything in moments.']][i] });
RECIPES.push(
  { id: 'rod', tab: 'tool', once: 1, n: ['낚싯대', 'Fishing rod'], m: 't_rod', at: 'bench', c: { wood: 4, fiber: 3 }, d: ['물고기 그림자 곁에서 공격 버튼을 누르면 던집니다. 찌가 쑥 들어갈 때 다시 누르세요.', 'Press attack near a shadow in the water to cast. Press again when the float goes under.'] },
  { id: 'net', tab: 'tool', once: 1, n: ['잠자리채', 'Insect net'], m: 't_net', at: 'bench', c: { wood: 3, fiber: 5 }, d: ['공격 버튼을 누르고 있으면 살금살금 다가가고, 떼면 채를 휘두릅니다.', 'Hold attack to creep up on an insect, let go to swing.'] },
  { id: 'boat', tab: 'tool', once: 1, n: ['종이배', 'Paper boat'], m: 'paper_boat', at: 'bench', c: { wood: 14, paper: 10, fiber: 6 }, d: ['물에 들어가면 저절로 탑니다. 헤엄보다 세 배 빠르고, 배 위에서 싸울 수 있습니다.', 'It opens under you on the water. Three times as fast as swimming, and you can fight on board.'] },
  { id: 'wings', tab: 'tool', once: 1, n: ['종이 날개', 'Paper wings'], m: 'paper_wings', at: 'bench', c: { feather: 8, paper: 10, fiber: 8 }, d: ['공중에서 점프를 한 번 더 누르면 날개를 펴고 멀리 날아갑니다.', 'Press jump once more in the air to spread them and glide a long way.'] },
);
for (let i = 0; i < 5; i++) { RECIPES.push({ id: 'w' + i, tab: 'gear', gear: 'w', lv: i, n: [TN[i][0] + ' 무기', TN[i][1] + ' weapon'], at: ST[i], c: WPN[i] }, { id: 'a' + i, tab: 'gear', gear: 'a', lv: i, n: [TN[i][0] + ' 갑옷', TN[i][1] + ' armour'], at: ST[i], c: ARM[i] }); if (CHM[i]) RECIPES.push({ id: 'c' + i, tab: 'gear', gear: 'c', lv: i, n: [TN[i][0] + ' 장신구', TN[i][1] + ' charm'], at: ST[i], c: CHM[i] }); }
const cook = (id, at, c, n = 1) => RECIPES.push({ id, tab: 'food', food: id, n: FOOD[id].n, m: FOOD[id].m, at, c, k: n });
cook('steak', 'fire', { meat: 1, wood: 1 }); cook('grill', 'fire', { fish: 1, wood: 1 }); cook('skewer', 'fire', { mush: 2, wood: 1 }); cook('bread', 'fire', { wheat: 3, wood: 1 }); cook('soup', 'pot', { mush: 3, berry: 1, wood: 1 }); cook('porridge', 'pot', { pumpkin: 2, wheat: 1, wood: 1 }); cook('pie', 'pot', { berry: 4, wheat: 2, wood: 1 }); cook('stew', 'pot', { meat: 2, mush: 1, pumpkin: 1, wood: 1 }); cook('chowder', 'pot', { fish: 2, mush: 1, wood: 1 }); cook('sushi', 'pot', { fish: 3, wheat: 2 }); cook('sherbet', 'pot', { iceberry: 3, berry: 2 }); cook('curry', 'pot', { pepper: 2, meat: 1, wheat: 1, coal: 1 }); cook('feast', 'pot', { meat: 3, wheat: 3, berry: 3, rose: 2, coal: 2 });
RECIPES.push(
  ...TOOLS, ...USES.map((r) => ({ ...r, n: USE[r.use].n, m: USE[r.use].m, d: USE[r.use].d })), ...DISHES.map((r) => ({ ...r, n: FOOD[r.food].n, m: FOOD[r.food].m })),
  { id: 'verse', tab: 'use', n: ['글귀 찍기', 'Print a verse'], ic: 'scroll', at: 'press', c: { paper: 24, ink: 3, crystal: 1 }, grow: 1.35, d: ['새 글귀 셋 중 하나를 고릅니다. 찍을 때마다 비싸집니다.', 'Choose one of three verses. Costs more every time.'] },
  { id: 'page', tab: 'use', n: ['책장 한 장', 'A spare page'], m: 'res_page', at: 'press', c: { paper: 40, star: 3, crystal: 4 }, grow: 1.5, d: ['목숨이 하나 늘어납니다.', 'One more life.'] },
  { id: 'gemup', tab: 'use', n: ['보석 갈기', 'Cut gems'], ic: 'gem', at: 'press', c: { crystal: 2, silver: 3 }, d: ['장비 강화에 쓰는 보석 4개를 만듭니다.', 'Makes 4 gems for improving gear.'] },
);

/* ---------- building ---------- */
// hp: how much it takes to break. r: radius of light. snap: 2 = along the grid like a wall.
export const BUILD = {
  bench: { n: ['작업대', 'Workbench'], d: ['도구와 장비, 건물을 만드는 첫 시설입니다.', 'Where tools, gear and buildings begin.'], m: 'st_bench', c: { wood: 10 }, hp: 160, st: 1 },
  fire: { n: ['모닥불', 'Campfire'], d: ['고기를 굽고, 곁에 있으면 체력이 찹니다. 불빛 안에는 적이 생기지 않습니다.', 'Cook here and heal beside it. Nothing appears within its light.'], m: 'st_fire', c: { wood: 8, stone: 5 }, hp: 90, r: 11, lum: [2.3, 1.15, 0.4], st: 1 },
  furnace: { n: ['화로', 'Furnace'], d: ['구리와 철을 다룹니다.', 'Works copper and iron.'], m: 'st_furnace', c: { stone: 20, wood: 8 }, at: 'bench', hp: 240, r: 6, lum: [1.6, 0.75, 0.25], st: 1 },
  pot: { n: ['솥', 'Cauldron'], d: ['든든한 요리를 끓입니다. 요리마다 다른 힘을 줍니다.', 'Cooks hearty meals, each with its own strength.'], m: 'st_pot', c: { copper: 10, stone: 8, wood: 6 }, at: 'bench', hp: 160, r: 5, lum: [1.5, 0.75, 0.25], st: 1 },
  anvil: { n: ['모루', 'Anvil'], d: ['먹쇠와 별쇠를 벼리고 장비를 강화합니다.', 'Forges ink steel and star metal, and improves gear.'], m: 'st_anvil', c: { iron: 12, stone: 16, wood: 8 }, at: 'furnace', hp: 260, st: 1 },
  press: { n: ['인쇄기', 'Printing press'], d: ['종이와 먹쇠로 글귀를 찍어 냅니다.', 'Prints verses from paper and ink steel.'], m: 'st_press', c: { wood: 24, iron: 10, paper: 16 }, at: 'anvil', hp: 200, st: 1 },
  mark: { n: ['책갈피', 'Bookmark'], d: ['쉬고, 저장하고, 다른 책갈피로 한걸음에 갑니다.', 'Rest, save, and travel to other bookmarks.'], m: 'bookmark', c: { wood: 12, fiber: 12, paper: 8 }, at: 'bench', hp: 400, max: 3 },
  lamp: { n: ['등불', 'Lamp'], d: ['넓게 비춥니다. 불빛 안에는 적이 생기지 않습니다.', 'Lights a wide circle in which nothing appears.'], m: 'st_lamp', c: { wood: 4, coal: 2 }, at: 'bench', hp: 60, r: 10, lum: [2, 1.3, 0.55] },
  fence: { n: ['나무 울타리', 'Wooden fence'], d: ['적의 길을 막습니다.', 'Stands in the way.'], m: 'st_fence', c: { wood: 4 }, hp: 90, snap: 2 },
  gate: { n: ['나무 문', 'Wooden gate'], d: ['당신에게만 열립니다.', 'Opens for you alone.'], m: 'st_gate', c: { wood: 8 }, hp: 110, snap: 2 },
  wall: { n: ['돌담', 'Stone wall'], d: ['오래 버티는 벽입니다.', 'A wall that lasts.'], m: 'st_wall', c: { stone: 7 }, at: 'bench', hp: 320, snap: 2 },
  spikes: { n: ['가시 울짱', 'Spike barrier'], d: ['다가온 적을 찌릅니다.', 'Hurts whatever comes close.'], m: 'st_spikes', c: { wood: 6, stone: 3 }, at: 'bench', hp: 110, snap: 2, dmg: 0.5 },
  turret: { n: ['쇠뇌탑', 'Crossbow post'], d: ['가까운 적을 스스로 쏩니다.', 'Shoots at enemies by itself.'], m: 'st_turret', top: 'st_bow', c: { wood: 16, copper: 8, fiber: 6 }, at: 'furnace', hp: 170, shot: 0.8, every: 1.1, range: 13 },
  turret2: { n: ['먹쇠 쇠뇌탑', 'Ink-steel post'], d: ['더 세고 더 빠르게, 두 발씩 쏩니다.', 'Stronger, faster, and fires in pairs.'], m: 'st_turret', top: 'st_bow2', c: { iron: 14, ink: 6, feather: 6 }, at: 'anvil', hp: 320, shot: 1.05, every: 0.75, range: 15, twin: 1 },
  ...DEFENCES, ...FARM, ...HOUSE, ...SETS, ...FURNITURE,
};
for (const k in BUILD) BUILD[k].cat ||= /^(fence|gate|wall|spikes|turret)/.test(k) ? 'def' : 'st';

/* ---------- what lies in the bag ---------- */
// A building folded up to be carried is 'k_' and its name.
const KITS = {};
export const kitOf = (id) => (id.startsWith('k_') && BUILD[id.slice(2)] ? id.slice(2) : null);
// Name, picture and all the rest of anything that can be carried.
export function thingOf(id) { const q = RES[id] || FOOD[id] || USE[id]; if (q) return q; const b = blockId(id); if (b) return (KITS[id] ||= { n: MAT[b].n, m: 'blk:' + b, blk: b }); const k = kitOf(id); return k ? (KITS[id] ||= { n: BUILD[k].n, m: BUILD[k].m, d: BUILD[k].d, kit: k }) : null; }
// How many share one slot.
export function stackOf(id) { if (RES[id]) return 50; if (FOOD[id]) return 20; if (USE[id]) return USE[id].st; const B = BUILD[kitOf(id)]; return !B ? 10 : B.cat === 'house' || B.snap || B.lay === 'edge' ? 20 : B.cat === 'furn' ? 5 : 3; }
export const kindOf = (id) => (RES[id] ? 'res' : FOOD[id] ? 'food' : 'made');

/* ---------- who lives where ---------- */
// [kind, weight, from day, 'n': only after dark]
export const WILD = [
  [['slime', 4, 1], ['crane', 2.4, 1], ['boar', 1.8, 1], ['wolf', 1.8, 2], ['frog', 1.4, 2], ['viper', 1.2, 2], ['tanuki', 0.5, 2], ['bat', 3, 1, 'n'], ['slimeGold', 0.25, 1], ['golem', 0.35, 5]],
  [['spider', 2.6, 1], ['wolf', 2, 1], ['wolfGrey', 2.2, 4], ['boar', 2, 1], ['bloom', 2, 1], ['craneBlue', 1.6, 1], ['frog', 1.2, 1], ['viper', 1, 1], ['bear', 1, 1], ['tanuki', 0.6, 1], ['golem', 0.5, 1], ['owl', 2.2, 1, 'n'], ['bat', 2, 1, 'n'], ['slimeGold', 0.2, 1], ['wraith', 0.8, 6]],
  [['skeleton', 5, 1], ['skRogue', 2.2, 1], ['skWarrior', 1.6, 1], ['wraith', 1.8, 1], ['spider', 1.6, 1], ['skMage', 1.4, 3], ['crane', 1, 1], ['mimic', 0.45, 2], ['bat', 3.5, 1, 'n'], ['owl', 1.2, 1, 'n'], ['slimeGold', 0.2, 1]],
  [['wolfIce', 3.6, 1], ['slimeIce', 2.4, 1], ['frogBlue', 2, 1], ['craneBlue', 2, 1], ['bear', 1, 1], ['golemRock', 0.9, 1], ['owl', 1.6, 1, 'n'], ['slimeGold', 0.2, 1]],
  [['slimeRed', 3, 1], ['scorpionFire', 2.8, 1], ['bloomFire', 2.2, 1], ['soldier', 2, 1], ['craneInk', 1.8, 1], ['golemFire', 1, 1], ['mimic', 0.4, 2], ['bat', 2, 1, 'n'], ['slimeGold', 0.25, 1]],
  [['soldierBlack', 3.4, 1], ['soldier', 1.8, 1], ['scorpion', 1.8, 1], ['craneInk', 2, 1], ['skMage', 1.5, 1], ['wraith', 1.8, 1], ['golem', 0.8, 1], ['mimic', 0.6, 2], ['bat', 2, 1, 'n'], ['slimeGold', 0.3, 1]],
];
// Along the shore, whatever the land behind it.
export const SHORE = [['crab', 1, 1]];
// Wild game: harmless, good for meat, hide and wool.
export const HERDS = [[['sheep', 3, 1], ['hare', 3, 1], ['deer', 2, 1]], [['deer', 4, 1], ['stag', 1.4, 1], ['hare', 2, 1]], [['hare', 1, 1]], [['stag', 2, 1], ['hare', 2, 1], ['deer', 1.4, 1]], [], [['deer', 1.5, 1], ['hare', 1.5, 1]]];
// Night raids: [kind, cost, from day]
export const RAID = [['slime', 1, 1], ['crane', 1, 1], ['wolf', 1.3, 2], ['bat', 1.5, 2], ['frog', 1.3, 3], ['skeleton', 1.2, 3], ['soldier', 1.7, 4], ['boar', 1.9, 4], ['skRogue', 2, 5], ['spider', 1.6, 5], ['craneBlue', 1.4, 6], ['wraith', 1.8, 6], ['golem', 4, 7], ['skWarrior', 2.4, 7], ['slimeRed', 1.3, 8], ['owl', 1.6, 8], ['wolfGrey', 1.8, 9], ['bear', 3.8, 9], ['skMage', 2.2, 10], ['scorpion', 2.1, 10], ['craneInk', 1.7, 11], ['wolfIce', 1.8, 12], ['soldierBlack', 2.4, 13], ['scorpionFire', 2.5, 14], ['golemRock', 4.4, 14], ['golemFire', 4.4, 15]];
// The big ones that come on boss nights.
export const CHIEFS = [['slime', ['왕방울', 'King Blob']], ['wolfGrey', ['잿빛 갈기', 'Greymane']], ['golem', ['걸어 다니는 바위산', 'The Walking Crag']], ['skWarrior', ['뼈 장군', 'General of Bones']], ['frog', ['늪의 목청', 'Voice of the Marsh']], ['bear', ['밤을 깨운 곰', 'The Nightwaker']], ['wolfIce', ['겨울 이빨', 'Wintertooth']], ['spider', ['여덟 그림자', 'Eight Shadows']], ['soldierBlack', ['검은 근위대장', 'Captain of the Black Guard']], ['golemRock', ['산을 진 골렘', 'The Mountain-bearer']]];
// What the fallen leave: [material or food, chance, least, most]
const jl = [['jelly', 0.6, 1, 2]], fe = [['feather', 0.6, 1, 2]], hd = [['hide', 0.65, 1, 2], ['meat', 0.75, 1, 1]], bo = [['bone', 0.65, 1, 3]], fr = [['meat', 0.8, 1, 2], ['jelly', 0.35, 1, 1]], co = [['core', 0.85, 1, 1], ['stone', 1, 3, 6]];
export const LOOT = { slime: jl, slimeRed: [...jl, ['coal', 0.5, 1, 2]], slimeIce: [...jl, ['iceberry', 0.4, 1, 1]], slimeGold: [['crystal', 0.35, 1, 1]], crane: fe, craneBlue: fe, craneInk: [...fe, ['jelly', 0.3, 1, 1]], bat: [['hide', 0.3, 1, 1]], owl: [['feather', 0.95, 1, 3]], frog: fr, frogBlue: fr, wolf: hd, wolfGrey: hd, wolfIce: hd,
  boar: [['meat', 1, 2, 3], ['hide', 0.75, 1, 2], ['bone', 0.4, 1, 1]], bear: [['meat', 1, 3, 4], ['hide', 1, 2, 4], ['bone', 0.6, 1, 2]], tanuki: [['hide', 0.6, 1, 1], ['mush', 0.7, 1, 2]], spider: [['fiber', 0.95, 2, 5], ['jelly', 0.2, 1, 1]], scorpion: [['jelly', 0.6, 1, 2], ['iron', 0.25, 1, 1]], scorpionFire: [['coal', 0.8, 1, 3], ['iron', 0.3, 1, 1]], crab: [['fish', 0.9, 1, 2], ['stone', 0.4, 1, 2]], viper: [['hide', 0.7, 1, 1], ['meat', 0.4, 1, 1]], mimic: [['wood', 1, 2, 4], ['silver', 0.5, 1, 2], ['crystal', 0.3, 1, 1]],
  hare: [['meat', 1, 1, 1], ['hide', 0.35, 1, 1]], deer: [['meat', 1, 2, 3], ['hide', 0.9, 1, 2]], stag: [['meat', 1, 3, 4], ['hide', 1, 2, 3], ['bone', 0.9, 1, 2]], sheep: [['fiber', 1, 3, 5], ['meat', 1, 1, 2]],
  golem: [...co, ['wood', 1, 3, 6]], golemRock: [...co, ['iron', 0.6, 1, 3]], golemFire: [...co, ['coal', 1, 2, 4], ['iron', 0.5, 1, 2]], bloom: [['fiber', 0.8, 2, 4]], bloomFire: [['fiber', 0.6, 2, 3], ['coal', 0.6, 1, 2]], wraith: [['jelly', 0.7, 1, 3], ['crystal', 0.06, 1, 1]], soldier: [['paper', 0.6, 1, 3], ['iron', 0.18, 1, 1]], soldierBlack: [['paper', 0.7, 2, 4], ['iron', 0.4, 1, 2]], skeleton: bo, skRogue: bo, skWarrior: [...bo, ['iron', 0.25, 1, 2]], skMage: [...bo, ['crystal', 0.12, 1, 1]] };

/* ---------- time ---------- */
export const DAY = { len: 330, dusk: 205, night: 228, dawn: 322 }; // seconds; the night lasts from dusk's end to dawn
export const RULES = [{ lives: 5, boss: 6, foe: 0.8, keep: 1 }, { lives: 3, boss: 5, foe: 1, keep: 0.5 }, { lives: 1, boss: 4, foe: 1.25, keep: 0.5 }];
