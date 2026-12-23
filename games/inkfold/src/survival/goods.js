// What can be made besides stations and weapons: things to throw and drink, tools to wear, crops and dishes.
// Only numbers and names, [Korean, English]. data.js puts them in with the rest.

/* ---------- things to use up. They lie in the bag and go on the quick button ---------- */
// st: how many share one slot. to: 'throw' lands ahead of the hero, 'self' works on the spot.
const U = (n, m, d, o) => ({ n, m, d, st: 10, to: 'self', ...o });
export const USE = {
  bandage: U(['풀잎 붕대', 'Leaf bandage'], 'u_bandage', ['체력 25%를 되찾습니다. 어디서든 바로 만들 수 있습니다.', 'Restores 25% health. You can make it anywhere.'], { heal: 0.25 }),
  bomb: U(['잉크 폭탄', 'Ink bomb'], 'u_bomb', ['던지면 크게 터집니다. 적은 물론 나무와 바위, 광맥도 한꺼번에 부숩니다.', 'Throw it for a big blast. It also brings down trees, rocks and ore.'], { to: 'throw', col: 0x6a5ae0 }),
  firebomb: U(['불병', 'Fire bottle'], 'u_firebomb', ['깨진 자리가 6초 동안 불탑니다.', 'Where it breaks, the ground burns for 6 seconds.'], { to: 'throw', col: 0xff7a2a }),
  frostball: U(['얼음 구슬', 'Frost ball'], 'u_frostball', ['둘레의 적을 3초 동안 얼립니다.', 'Freezes everything around for 3 seconds.'], { to: 'throw', col: 0x8fdcff }),
  flash: U(['번쩍 종이', 'Flash paper'], 'u_flash', ['번쩍 터져 넓은 곳의 적을 멍하게 하고, 나는 적을 떨어뜨립니다.', 'A flash that stuns a wide area and knocks flyers down.'], { to: 'throw', col: 0xfff2b0 }),
  smoke: U(['연막 두루마리', 'Smoke scroll'], 'u_smoke', ['연기 속에서 적이 나를 놓칩니다. 6초 동안 눈에 띄지 않습니다.', 'Foes lose you in the smoke. You go unseen for 6 seconds.'], { col: 0xe8e0d0 }),
  caltrop: U(['마름쇠', 'Caltrops'], 'u_caltrop', ['발밑에 뿌립니다. 밟은 적이 다치고 느려집니다.', 'Scatter them at your feet. Foes that step on them are hurt and slowed.'], { col: 0xb9b3c4 }),
  decoy: U(['춤추는 폭죽 인형', 'Dancing decoy'], 'doll_fire', ['적들이 인형에게 몰려들고, 5초 뒤 인형이 터집니다.', 'Foes crowd round the doll, and after 5 seconds it goes off.'], { to: 'throw', col: 0xff5a4a, st: 5 }),
  friend: U(['종이 친구', 'Paper friend'], 'u_friend', ['펼치면 다음 아침까지 곁을 지키며 눈덩이를 던집니다.', 'Unfold it and it guards the spot until next morning.'], { st: 5 }),
  ward: U(['수호 부적', 'Ward slip'], 'u_ward', ['몸을 감싸 다음 공격 세 번을 막아 줍니다.', 'Wraps round you and stops the next three hits.'], { st: 5 }),
  horn_: U(['뿔피리', 'Rally horn'], 'u_horn', ['20초 동안 나와 동료의 공격이 30% 강해집니다. 닳지 않지만 90초마다 불 수 있습니다.', 'You and your companions hit 30% harder for 20 seconds. Never used up, but needs 90 seconds between blows.'], { st: 1, keep: 90 }),
  flare: U(['신호 폭죽', 'Signal rocket'], 'u_flare', ['하늘에서 터져 둘레를 환히 밝히고, 지도를 넓게 밝혀 줍니다.', 'Bursts high up, lights everything around and uncovers the map far and wide.'], { col: 0xffd23a }),
  bait: U(['떡밥', 'Fish bait'], 'u_bait', ['물에 던지면 물고기 그림자가 모입니다. 귀한 것이 섞이기 쉽습니다.', 'Throw it into water and fish gather, rare ones among them.'], { to: 'throw', water: 1, col: 0xd8a45a }),
  lure: U(['꿀 접시', 'Honey dish'], 'u_lure', ['땅에 놓으면 곤충이 날아듭니다. 귀한 것이 섞이기 쉽습니다.', 'Set it down and insects come, rare ones among them.'], { col: 0xffc23a }),
  flowers: U(['꽃씨 봉투', 'Flower seeds'], 'u_flowers', ['둘레에 꽃을 가득 피웁니다.', 'Fills the ground around you with flowers.'], {}),
  seedbag: U(['모종 바구니', 'Basket of seedlings'], 'u_seedbag', ['열면 텃밭에 심을 새 작물이 나옵니다: 당근, 토마토, 양파, 양배추, 옥수수 중 하나.', 'Open it for a crop to plant: carrot, tomato, onion, cabbage or corn.'], {}),
  home: U(['귀환 쪽지', 'Homeward note'], 'u_home', ['싸우는 중에도 순식간에 순간이동 지점으로 돌아갑니다.', 'Takes you back to your teleport point at once, even in the middle of a fight.'], { st: 10 }),
  p_heal: U(['회복 물약', 'Healing potion'], 'p_heal', ['체력 60%를 단숨에 되찾습니다.', 'Restores 60% health at once.'], { heal: 0.6, drink: 1, st: 5 }),
  p_str: U(['힘의 물약', 'Potion of strength'], 'p_str', ['60초 동안 공격력 +35%', 'Attack +35% for 60 seconds'], { buff: ['str', 60], drink: 1, st: 5 }),
  p_iron: U(['무쇠 물약', 'Potion of iron'], 'p_iron', ['60초 동안 방어력 +80%', 'Defence +80% for 60 seconds'], { buff: ['iron', 60], drink: 1, st: 5 }),
  p_wind: U(['바람 물약', 'Potion of wind'], 'p_wind', ['90초 동안 이동 속도 +30%, 공격 속도 +15%', 'Move 30% and strike 15% faster for 90 seconds'], { buff: ['wind', 90], drink: 1, st: 5 }),
  p_luck: U(['행운 물약', 'Potion of luck'], 'p_luck', ['3분 동안 좋은 물건이 더 잘 나오고 재료를 두 배로 얻기 쉽습니다.', 'For 3 minutes better things turn up and materials often come double.'], { buff: ['luck', 180], drink: 1, st: 5 }),
  p_bolt: U(['번개 물약', 'Potion of lightning'], 'p_bolt', ['30초 동안 치명타 확률 +30%, 치명타가 번개로 튑니다.', 'For 30 seconds critical chance +30%, and critical hits leap as lightning.'], { buff: ['bolt', 30], drink: 1, st: 5 }),
  p_ghost: U(['투명 잉크', 'Invisible ink'], 'p_ghost', ['15초 동안 적이 나를 보지 못합니다. 공격하면 풀립니다.', 'Foes cannot see you for 15 seconds, until you strike.'], { ghost: 15, drink: 1, st: 5 }),
};
// Strength that a potion gives for a while. Joined to the ones of food.
export const MOREBUFFS = {
  str: { n: ['공격력 +35%', 'Attack +35%'], ic: 'sword', f: (s) => { s.atk *= 1.35; } }, iron: { n: ['방어력 +80%', 'Defence +80%'], ic: 'shield', f: (s) => { s.def *= 1.8; } }, wind: { n: ['바람처럼 빠름', 'Swift as wind'], ic: 'wing', f: (s) => { s.spd += 0.3; s.aspd = (s.aspd || 0) + 0.15; } },
  luck: { n: ['행운이 따름', 'Lucky'], ic: 'star', f: (s) => { s.luck += 0.5; s.twice = 1 - (1 - (s.twice || 0)) * 0.75; } }, bolt: { n: ['번개가 튐', 'Lightning leaps'], ic: 'bolt', f: (s) => { s.crit += 0.3; s.bolt = Math.max(s.bolt || 0, 0.65); } },
  rally: { n: ['뿔피리: 공격 +30%', 'Horn: attack +30%'], ic: 'horn', f: (s) => { s.atk *= 1.3; s.pals = (s.pals || 0) + 0.3; } }, bath: { n: ['개운함: 방어 +15%, 천천히 회복', 'Refreshed: defence +15%, slow healing'], ic: 'drop', f: (s) => { s.def *= 1.15; s.regen = (s.regen || 0) + 0.004; } }, tea: { n: ['따뜻함: 천천히 회복', 'Warm: slow healing'], ic: 'tea', f: (s) => { s.regen = (s.regen || 0) + 0.004; } },
  rest: { n: ['잘 쉼: 공격 +10%, 경험치 +15%', 'Well rested: attack +10%, experience +15%'], ic: 'moon', f: (s) => { s.atk *= 1.1; s.xp += 0.15; } }, song: { n: ['신나는 노래: 이동 +8%', 'A lively tune: speed +8%'], ic: 'sound', f: (s) => { s.spd += 0.08; } },
};
const use = (id, at, c, k = 1) => ({ id, tab: 'use', use: id, at, c, k });
export const USES = [
  use('bandage', null, { fiber: 3, paper: 1 }), use('bomb', 'bench', { coal: 2, paper: 2, stone: 2 }, 2), use('caltrop', 'bench', { stone: 4, bone: 1 }, 2), use('firebomb', 'bench', { jelly: 2, coal: 1, paper: 1 }, 2), use('smoke', 'bench', { paper: 3, fiber: 2 }, 2), use('decoy', 'bench', { paper: 5, coal: 2, fiber: 2 }), use('friend', 'bench', { paper: 8, feather: 2 }), use('ward', 'bench', { paper: 6, jelly: 3 }), use('flash', 'bench', { paper: 2, coal: 1, feather: 1 }, 2), use('frostball', 'bench', { iceberry: 2, jelly: 1 }, 2),
  use('flowers', null, { fiber: 4, paper: 1 }), use('seedbag', null, { fiber: 6, paper: 2 }), use('bait', null, { wheat: 1, fiber: 1 }, 3), use('lure', null, { honey: 1, paper: 1 }, 3), use('flare', 'bench', { paper: 4, coal: 3, fiber: 2 }), use('horn_', 'bench', { bone: 5, hide: 2, copper: 2 }), use('home', 'bench', { paper: 6, jelly: 2 }),
  use('p_heal', 'pot', { berry: 4, jelly: 2 }, 2), use('p_str', 'pot', { pepper: 2, meat: 1, jelly: 1 }), use('p_iron', 'pot', { iron: 2, bone: 2, jelly: 1 }), use('p_wind', 'pot', { feather: 3, berry: 2, jelly: 1 }), use('p_luck', 'pot', { honey: 1, rose: 1, jelly: 2 }), use('p_bolt', 'pot', { crystal: 1, copper: 2, jelly: 2 }), use('p_ghost', 'pot', { iceberry: 2, crystal: 1, paper: 2 }),
];

/* ---------- worn or carried for good ---------- */
const tool = (id, n, m, at, c, d, o) => ({ id, tab: 'tool', once: 1, n, m, at, c, d, ...o });
export const TOOLS = [
  tool('bag1', ['종이 가방', 'Paper satchel'], 'g_bag1', null, { paper: 8, fiber: 8 }, ['가방이 5칸 넓어집니다.', '5 more slots in your bag.'], { bag: 5 }),
  tool('bag2', ['가죽 가방', 'Leather bag'], 'g_bag2', 'bench', { hide: 8, fiber: 10, wood: 4 }, ['가방이 5칸 더 넓어집니다.', '5 more slots in your bag.'], { bag: 5, after: 'bag1' }),
  tool('bag3', ['탐험가 배낭', "Explorer's pack"], 'g_bag3', 'furnace', { hide: 14, iron: 6, feather: 8 }, ['가방이 10칸 더 넓어집니다.', '10 more slots in your bag.'], { bag: 10, after: 'bag2' }),
  tool('bag4', ['별쇠 배낭', 'Star pack'], 'g_bag4', 'anvil', { star: 6, hide: 18, crystal: 4 }, ['가방이 10칸 더 넓어집니다.', '10 more slots in your bag.'], { bag: 10, after: 'bag3' }),
  tool('belt', ['허리 등불', 'Belt lantern'], 'g_belt', 'bench', { wood: 4, coal: 3, fiber: 2 }, ['밤에도 내 둘레가 환합니다.', 'Keeps the ground around you bright at night.']),
  tool('shoes', ['가벼운 신', 'Light shoes'], 'g_shoes', 'bench', { hide: 4, fiber: 5 }, ['이동 속도 +6%', 'Move 6% faster']),
  tool('gloves', ['일 장갑', 'Work gloves'], 'g_gloves', 'bench', { hide: 3, fiber: 6 }, ['나무와 돌을 25% 빨리 캡니다.', 'Chop and mine 25% faster']),
  tool('scope', ['망원경', 'Spyglass'], 'g_scope', 'furnace', { copper: 5, paper: 4, wood: 3 }, ['걸을 때 지도가 훨씬 넓게 밝혀집니다.', 'Uncovers much more of the map as you walk.']),
  tool('compass', ['보물 나침반', 'Treasure compass'], 'g_compass', 'furnace', { copper: 4, iron: 2, jelly: 2 }, ['가장 가까운 안 연 상자 쪽을 가리킵니다.', 'Points to the nearest chest you have not opened.']),
  tool('hook', ['갈고리 밧줄', 'Grappling rope'], 'g_hook', 'furnace', { iron: 4, fiber: 12 }, ['두 층 높은 절벽도 점프로 오릅니다.', 'Jump up cliffs two storeys high.']),
  tool('can', ['물뿌리개', 'Watering can'], 'g_can', 'furnace', { copper: 4, wood: 2 }, ['텃밭에 물을 줍니다. 물을 준 작물은 하루 일찍 익고 더 많이 열립니다.', 'Water your garden: crops ripen a day sooner and give more.']),
];

/* ---------- crops and dishes ---------- */
const F = (n, m, f, h, b, o) => ({ n, m, f, h, ...(b ? { b } : null), ...o });
export const MOREFOOD = {
  carrot: F(['당근', 'Carrot'], 'f_carrot', 12, 0.06), tomato: F(['토마토', 'Tomato'], 'f_tomato', 11, 0.06), onion: F(['양파', 'Onion'], 'f_onion', 6, 0.02), cabbage: F(['양배추', 'Cabbage'], 'f_cabbage', 13, 0.05), corn: F(['옥수수', 'Corn'], 'f_corn', 14, 0.05), egg: F(['달걀', 'Egg'], 'f_egg', 8, 0.04),
  tea: F(['풀잎차', 'Leaf tea'], 'f_tea', 6, 0.08, ['tea', 90]), juice: F(['산딸기 주스', 'Berry juice'], 'f_juice', 18, 0.16, ['spd', 60]), riceball: F(['주먹밥', 'Rice ball'], 'f_riceball', 30, 0.12), jerky: F(['육포', 'Jerky'], 'f_jerky', 24, 0.1, ['spd', 90]), roastpump: F(['호박 구이', 'Roast pumpkin'], 'f_roastpump', 28, 0.18), friedegg: F(['달걀 프라이', 'Fried egg'], 'f_egg2', 20, 0.16), popcorn: F(['팝콘', 'Popcorn'], 'f_popcorn', 16, 0.06, ['spd', 120]),
  salad: F(['텃밭 샐러드', 'Garden salad'], 'f_salad', 36, 0.34, ['regen', 120]), sandwich: F(['샌드위치', 'Sandwich'], 'f_sandwich', 44, 0.32, ['def', 150]), pancake: F(['핫케이크', 'Pancakes'], 'f_pancake', 44, 0.3, ['spd', 180]), cookie: F(['꿀 쿠키', 'Honey cookie'], 'f_cookie', 14, 0.1, ['spd', 60]), pudding: F(['달걀 푸딩', 'Egg pudding'], 'f_pudding', 26, 0.3, ['ult', 120]),
  cornsoup: F(['옥수수 수프', 'Corn soup'], 'f_cornsoup', 48, 0.36, ['def', 210]), taco: F(['매운 타코', 'Hot taco'], 'f_taco', 50, 0.36, ['atk', 210]), burger: F(['산더미 버거', 'Mountain burger'], 'f_burger', 72, 0.5, ['atk', 240]), pizza: F(['버섯 피자', 'Mushroom pizza'], 'f_pizza', 64, 0.46, ['crit', 210]), ramen: F(['얼큰 국수', 'Hearty noodles'], 'f_ramen', 60, 0.48, ['regen', 240]), gimbap: F(['김밥', 'Seaweed roll'], 'f_gimbap', 46, 0.34, ['def', 210]), hotpot: F(['전골', 'Hotpot'], 'f_hotpot', 78, 0.6, ['regen', 300]), honeycake: F(['꿀 케이크', 'Honey cake'], 'f_honeycake', 70, 0.6, ['all', 200]),
};
const cook = (id, at, c, k = 1) => ({ id, tab: 'food', food: id, at, c, k });
export const DISHES = [
  cook('riceball', null, { wheat: 2, mush: 1 }), cook('juice', null, { berry: 3 }), cook('tea', 'fire', { fiber: 3, wood: 1 }), cook('roastpump', 'fire', { pumpkin: 1, wood: 1 }), cook('jerky', 'fire', { meat: 2, wood: 1 }, 2), cook('friedegg', 'fire', { egg: 1, wood: 1 }), cook('popcorn', 'fire', { corn: 1, wood: 1 }, 2), cook('taco', 'fire', { corn: 1, meat: 1, pepper: 1 }), cook('sandwich', 'fire', { bread: 1, tomato: 1, cabbage: 1 }), cook('salad', 'fire', { cabbage: 1, tomato: 1, carrot: 1 }), cook('pancake', 'fire', { wheat: 2, egg: 1, berry: 1 }), cook('cookie', 'fire', { wheat: 2, honey: 1 }, 4),
  cook('pudding', 'pot', { egg: 2, honey: 1 }, 2), cook('cornsoup', 'pot', { corn: 2, onion: 1, wood: 1 }), cook('gimbap', 'pot', { wheat: 2, egg: 1, carrot: 1 }), cook('ramen', 'pot', { wheat: 2, egg: 1, onion: 1, mush: 1 }), cook('burger', 'pot', { bread: 1, steak: 1, onion: 1, tomato: 1 }), cook('pizza', 'pot', { wheat: 3, tomato: 2, mush: 2, wood: 1 }), cook('hotpot', 'pot', { meat: 2, cabbage: 1, mush: 2, onion: 1 }), cook('honeycake', 'pot', { wheat: 3, egg: 2, honey: 1, berry: 2 }),
];
// What may stand in a garden bed: crop, days until ripe, how many it gives.
export const CROPS = { berry: [2, 4], mush: [2, 4], pumpkin: [3, 3], wheat: [2, 5], pepper: [3, 3], iceberry: [3, 4], rose: [4, 2], carrot: [2, 4], tomato: [2, 4], onion: [2, 4], cabbage: [3, 3], corn: [3, 4] };
export const SEEDS = ['carrot', 'tomato', 'onion', 'cabbage', 'corn'];
