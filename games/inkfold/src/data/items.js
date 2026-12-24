// Equipment. A piece = { u: id, b: base, r: rarity 0-4, l: item level, p: enhancement, a: [[stat, value], ...], g: legendary power }
export const RARITY = [
  { n: ['일반', 'Common'], c: '#a08c6c', x: 0xe9dcc0, w: 60 }, { n: ['고급', 'Fine'], c: '#4f9a4c', x: 0x8fe08a, w: 28 }, { n: ['희귀', 'Rare'], c: '#2f86c8', x: 0x6ac0ff, w: 9.5 }, { n: ['영웅', 'Epic'], c: '#a044b8', x: 0xe08aff, w: 2.2 }, { n: ['전설', 'Legendary'], c: '#e08a14', x: 0xffc23a, w: 0.3 }, { n: ['고유', 'Unique'], c: '#d03a5a', x: 0xff5f86, w: 0 },
];
// k: w weapon, a armor, c charm. t: from which item level it can drop.
export const BASES = {
  sword1: { k: 'w', cls: 'sword', t: 1, m: 'g_sword', n: ['연습용 종이칼', 'Practice Paper Blade'] }, sword2: { k: 'w', cls: 'sword', t: 6, m: 'g_sk_blade', n: ['책등 톱검', 'Spine Saw'] }, sword3: { k: 'w', cls: 'sword', t: 12, m: 'g_sword2', s: 0.8, n: ['두꺼운 표지검', 'Hardcover Sword'] }, sword4: { k: 'w', cls: 'sword', t: 18, m: 'g_sword_gold', s: 0.8, n: ['금박 제목검', 'Gilt Title Sword'] },
  bow1: { k: 'w', cls: 'bow', t: 1, m: 'g_crossbow', s: 1.1, n: ['클립 쇠뇌', 'Paperclip Crossbow'] }, bow2: { k: 'w', cls: 'bow', t: 6, m: 'g_crossbow2', n: ['제도용 쇠뇌', 'Draughtsman Crossbow'] }, bow3: { k: 'w', cls: 'bow', t: 12, m: 'g_sk_crossbow', n: ['뼈집게 쇠뇌', 'Bone-clip Crossbow'] }, bow4: { k: 'w', cls: 'bow', t: 18, m: 'g_crossbow2', s: 1.12, n: ['별지도 쇠뇌', 'Star-chart Crossbow'] },
  staff1: { k: 'w', cls: 'staff', t: 1, m: 'g_staff', n: ['만년필 지팡이', 'Fountain-pen Staff'] }, staff2: { k: 'w', cls: 'staff', t: 6, m: 'g_staff', n: ['깃펜 지팡이', 'Quill Staff'] }, staff3: { k: 'w', cls: 'staff', t: 12, m: 'g_sk_staff', n: ['뼈촉 지팡이', 'Bone-nib Staff'] }, staff4: { k: 'w', cls: 'staff', t: 18, m: 'g_staff', s: 1.1, n: ['교정자의 지팡이', "Proofreader's Staff"] },
  axe1: { k: 'w', cls: 'axe', t: 1, m: 'g_axe2', n: ['벌목 도끼', 'Lumber Axe'] }, axe2: { k: 'w', cls: 'axe', t: 6, m: 'g_axe2', n: ['재단기 도끼', 'Guillotine Axe'] }, axe3: { k: 'w', cls: 'axe', t: 12, m: 'g_sk_axe', s: 1.25, n: ['갈비뼈 도끼', 'Ribcage Axe'] }, axe4: { k: 'w', cls: 'axe', t: 18, m: 'g_axe2', s: 1.12, n: ['산맥 도끼', 'Ridgeline Axe'] },
  coat1: { k: 'a', c: '#a8743f', t: 1, ic: 'coat', n: ['골판지 갑옷', 'Cardboard Mail'], d: 1, h: 1 }, coat2: { k: 'a', c: '#c8564a', t: 1, ic: 'cloak', n: ['포장지 외투', 'Wrapping-paper Coat'], d: 0.7, h: 1.35 }, coat3: { k: 'a', c: '#3f6fa0', t: 8, ic: 'coat', n: ['책갑 갑옷', 'Slipcase Plate'], d: 1.25, h: 0.9 }, coat4: { k: 'a', c: '#4f9aa0', t: 8, ic: 'cloak', n: ['유산지 망토', 'Glassine Cloak'], d: 0.7, h: 1.3 }, coat5: { k: 'a', c: '#7a3f22', t: 16, ic: 'coat', n: ['가죽 장정 갑옷', 'Leather-bound Plate'], d: 1.3, h: 1.05 }, coat6: { k: 'a', c: '#c98a1a', t: 16, ic: 'cloak', n: ['금실 머리띠 망토', 'Headband Mantle'], d: 0.85, h: 1.4 },
  pin: { k: 'c', ic: 'pin', c: '#c8434a', t: 1, m0: 'atk', n: ['압정 반지', 'Pushpin Ring'] }, clip: { k: 'c', ic: 'clip', c: '#6a7a8a', t: 1, m0: 'crit', n: ['클립 귀걸이', 'Paperclip Earring'] }, bell: { k: 'c', ic: 'bell', c: '#d79a1a', t: 1, m0: 'hp', n: ['리본 방울', 'Ribbon Bell'] }, well: { k: 'c', ic: 'ink', c: '#4b3c86', t: 4, m0: 'ultRe', n: ['작은 잉크병', 'Pocket Inkwell'] }, lens: { k: 'c', ic: 'lens', c: '#2f86b8', t: 6, m0: 'critDmg', n: ['돋보기 펜던트', 'Magnifier Pendant'] }, rule: { k: 'c', ic: 'edge', c: '#4f8a4a', t: 6, m0: 'giant', n: ['삼각자 부적', 'Set-square Charm'] }, stamp: { k: 'c', ic: 'stamp', c: '#d0643a', t: 6, m0: 'slam', n: ['우표 부적', 'Postage Charm'] }, hour: { k: 'c', ic: 'hour', c: '#a8743f', t: 10, m0: 'cdr', n: ['모래시계 핀', 'Hourglass Pin'] }, wing: { k: 'c', ic: 'wing', c: '#d0709a', t: 10, m0: 'spd', n: ['두루미 깃털', 'Crane Plume'] },
};
// stat: [name, step per item level, base, percent?]
export const STATS = {
  atk: { n: ['공격력', 'Attack'], b: 4, g: 0.32, p: 1 }, hp: { n: ['최대 체력', 'Max HP'], b: 5, g: 0.36, p: 1 }, def: { n: ['방어력', 'Defence'], b: 5, g: 0.36, p: 1 }, crit: { n: ['치명타 확률', 'Crit chance'], b: 2, g: 0.16, p: 1 }, critDmg: { n: ['치명타 피해', 'Crit damage'], b: 7, g: 0.6, p: 1 }, slam: { n: ['내려찍기 피해', 'Slam damage'], b: 6, g: 0.5, p: 1 }, giant: { n: ['강적에게 주는 피해', 'Damage to big foes'], b: 5, g: 0.4, p: 1 },
  ultRe: { n: ['필살 게이지 획득', 'Finisher gain'], b: 5, g: 0.35, p: 1 }, tough: { n: ['받는 피해 감소', 'Damage taken less'], b: 2, g: 0.12, p: 1 }, cdr: { n: ['재사용 대기시간 감소', 'Cooldown reduction'], b: 3, g: 0.18, p: 1 }, spd: { n: ['이동 속도', 'Move speed'], b: 2, g: 0.12, p: 1 }, leech: { n: ['흡혈', 'Life steal'], b: 0.6, g: 0.04, p: 1 }, gold: { n: ['금화 획득', 'Gold found'], b: 8, g: 0.5, p: 1 }, xp: { n: ['경험치 획득', 'EXP gained'], b: 4, g: 0.25, p: 1 },
};
export const POOL = { w: ['atk', 'crit', 'critDmg', 'slam', 'giant', 'cdr', 'leech'], a: ['hp', 'def', 'ultRe', 'tough', 'spd', 'gold'], c: ['atk', 'hp', 'def', 'crit', 'critDmg', 'slam', 'giant', 'ultRe', 'tough', 'cdr', 'spd', 'gold', 'xp'] };
export const POWERS = {
  boom: { k: 'wac', n: ['팝업', 'Pop-up'], d: ['내려찍으면 주위에 공격력의 140% 폭발', 'A slam blasts nearby enemies for another 140% attack'] }, press: { k: 'wac', n: ['압착', 'Press'], d: ['내려찍으면 주위 적을 1.5초 동안 기절시킴', 'A slam stuns nearby enemies for 1.5 s'] },
  thorn: { k: 'a', n: ['가시 제본', 'Thorn Binding'], d: ['맞으면 주위에 받은 피해의 3배를 돌려줌', 'When hit, deal triple the damage back around you'] }, refund: { k: 'c', n: ['여백의 미', 'White Space'], d: ['완벽 회피를 하면 필살 게이지가 12% 참', 'A perfect dodge fills 12% of your finisher'] }, bleed: { k: 'w', n: ['번짐', 'Bleed'], d: ['치명타가 적을 3초 동안 불태움', 'Critical hits burn enemies for 3 s'] }, second: { k: 'ac', n: ['다음 장', 'Next Page'], d: ['쓰러질 때 한 번 체력 40%로 일어섬 (90초마다)', 'Once every 90 s, get back up with 40% HP instead of falling'] }, chain: { k: 'w', n: ['연속 페이지', 'Running Page'], d: ['마지막 콤보 공격이 충격파를 내보냄', 'The last blow of a combo sends out a shockwave'] }, greed: { k: 'c', n: ['금박 욕심', 'Gilt Greed'], d: ['금화를 주울 때 체력 1% 회복', 'Picking up gold heals 1% HP'] },
  // Only on one-of-a-kind pieces (u). What they do is in combat/powers.js.
  jelly: { u: 1, n: ['젤리 파편', 'Jelly Burst'], d: ['적을 쓰러뜨리면 젤리가 터져 둘레의 적에게 공격력 90% 피해를 주고 느리게 합니다.', 'A kill bursts into jelly: 90% attack to everyone near, and it slows them.'] },
  hunt: { u: 1, n: ['사냥의 열기', 'Heat of the Hunt'], d: ['적을 쓰러뜨리면 5초 동안 공격이 25%, 이동이 15% 빨라집니다.', 'After a kill you strike 25% and run 15% faster for 5 s.'] },
  crate: { u: 1, n: ['바위가 되어', 'Still as Stone'], d: ['1초 넘게 가만히 서 있으면 이끼 낀 바위가 몸을 감싸 받는 피해가 절반이 됩니다.', 'Stand still for a second and mossy rock closes round you: half damage.'] },
  bones: { u: 1, n: ['뼛조각 추적', 'Seeking Bones'], d: ['치명타가 나면 뼛조각 둘이 적을 쫓아갑니다(공격력 45%).', 'Critical hits send two bone shards after your foes (45% attack).'] },
  leap: { u: 1, n: ['천 번의 도약', 'A Thousand Leaps'], d: ['회피를 마친 자리에 충격파가 터집니다(공격력 130%).', 'Every dodge ends in a shockwave (130% attack).'] },
  rime: { u: 1, n: ['겨울 숨결', 'Winter Breath'], d: ['공격이 적을 느리게 합니다. 느려진 적에게는 피해가 25% 늘어납니다.', 'Your blows slow foes. Slowed foes take 25% more damage.'] },
  black: { u: 1, n: ['검은 행간', 'Between the Lines'], d: ['공중에 있거나 막 내려섰을 때 받는 피해가 절반이고, 주는 피해가 25% 늘어납니다.', 'In the air and just after landing you take half and deal 25% more damage.'] },
  stone: { u: 1, n: ['돌 껍질', 'Shell of Stone'], d: ['내려찍으면 돌 껍질이 5초 동안 최대 체력의 20%만큼 피해를 막습니다.', 'A slam wraps you in stone that takes damage worth 20% of your health, for 5 s.'] },
  flock: { u: 1, n: ['깃털 바람', 'Feather Wind'], d: ['점프하면 깃털 다섯이 날아올라 적을 쫓습니다(각 공격력 60%, 3초마다).', 'A jump sends five feathers after your foes (60% attack each, every 3 s).'] },
  quote: { u: 1, n: ['되풀이 인용', 'Double Quote'], d: ['기술을 쓰면 4초 동안 모든 공격이 한 번 더 들어갑니다(40%).', 'After a skill, every blow lands a second time for 4 s (40%).'] },
  quake: { u: 1, n: ['산의 대답', 'The Mountain Answers'], d: ['맞으면 바위가 솟아 둘레의 적을 띄우고 기절시킵니다(8초마다).', 'When you are hit, rocks burst up, throwing and stunning everyone near (every 8 s).'] },
  ember: { u: 1, n: ['불타는 쪽수', 'Burning Pages'], d: ['회피한 길에 불길이 3초 동안 남아 적을 태웁니다.', 'Your dodge leaves a trail of fire for 3 s.'] },
  pull: { u: 1, n: ['끌어당기는 혀', 'The Long Tongue'], d: ['마지막 콤보 공격이 둘레의 적을 끌어모읍니다.', 'The last blow of a combo drags everyone near towards you.'] },
  crown: { u: 1, n: ['왕을 꺾은 자', 'Kingbreaker'], d: ['정예와 우두머리, 수호자에게 주는 피해가 40% 늘고, 쓰러뜨리면 필살 게이지가 가득 찹니다.', 'Deal 40% more to elites, chiefs and guardians. Felling one fills your finisher.'] },
  tusk: { u: 1, n: ['들이받기', 'Ramming Run'], d: ['1초 넘게 달리다가 때리면 첫 공격이 80% 세지고 적을 날려 버립니다. 벽이나 나무에 부딪힌 적은 기절합니다.', 'Run for a second and your first blow is 80% stronger and sends foes flying. Whoever hits a wall or a tree is stunned.'] },
  shade: { u: 1, n: ['그림자 사슴', 'Shadow Stag'], d: ['회피하면 그림자 사슴이 적에게 달려듭니다(공격력 160%, 4초마다).', 'A dodge sends a shadow stag at your foes (160% attack, every 4 s).'] },
  bark: { u: 1, n: ['숲의 껍질', 'Bark of the Grove'], d: ['체력이 35% 아래로 떨어지면 나무껍질이 몸을 감싸 5초 동안 체력 30%를 되돌리고 피해를 30% 막습니다(40초마다).', 'Below 35% health bark closes round you: 30% health back over 5 s and 30% less damage (every 40 s).'] },
  tide: { u: 1, n: ['밀물', 'High Tide'], d: ['내려찍으면 파도가 퍼져 나가 적을 밀어냅니다(공격력 90%).', 'A slam sends out a wave that pushes foes away (90% attack).'] },
  silk: { u: 1, n: ['거미줄 묶기', 'Binding Silk'], d: ['마지막 콤보 공격이 적을 거미줄로 2초 동안 묶습니다. 커다란 보스는 느려집니다(적마다 5초).', 'The last blow of a combo binds foes in silk for 2 s. Great bosses are only slowed (every 5 s per foe).'] },
  pack: { u: 1, n: ['눈늑대 부름', 'Call of the Pack'], d: ['기술을 쓰면 눈늑대 둘이 달려 나가 적을 뭅니다(각 공격력 110%).', 'A skill sends two snow wolves at your foes (110% attack each).'] },
  sky: { u: 1, n: ['번개 발판', 'Step of Lightning'], d: ['공중에서 한 번 더 뛰고, 그 발밑에 번개가 떨어집니다(공격력 150%).', 'Jump once more in the air: lightning strikes below your feet (150% attack).'] },
  molt: { u: 1, n: ['허물벗기', 'Shed Skin'], d: ['쓰러질 피해를 입으면 허물만 남기고 체력 40%로 버팁니다(하루에 한 번).', 'A blow that would fell you only takes your old skin: you stand with 40% health (once a day).'] },
  rain: { u: 1, n: ['화살비 호령', 'Order of Arrows'], d: ['여덟 번 맞힐 때마다 적 위로 화살비가 쏟아집니다(공격력 40%씩 여덟 발).', 'Every eighth hit calls down a rain of arrows (eight of 40% attack).'] },
};
const RN = [['낡은', 'Worn'], ['반듯한', 'Neat'], ['공들인', 'Fine-press'], ['장인의', "Master's"], ['전설의', 'Legendary']];
export const itemName = (it) => { if (it.q) { const q = UNIQ[it.q], e = it.p ? ` +${it.p}` : ''; return [q.n[0] + e, q.n[1] + e]; } const b = BASES[it.b], r = RN[it.r], e = it.p ? ` +${it.p}` : ''; const g = it.g ? POWERS[it.g].n : null; return g ? [`${g[0]}의 ${b.n[0]}${e}`, `${b.n[1]} of ${g[1]}${e}`] : [`${r[0]} ${b.n[0]}${e}`, `${r[1]} ${b.n[1]}${e}`]; };
const mul = (it) => (1 + 0.17 * it.r) * (1 + 0.085 * (it.p || 0));
export function itemStats(it) { const b = BASES[it.b], o = {}, L = it.l; if (b.k === 'w') o.ATK = (5 + 1.75 * L) * mul(it); if (b.k === 'a') { o.DEF = (2.5 + 0.85 * L) * mul(it) * b.d; o.HP = (12 + 6.4 * L) * mul(it) * b.h; } if (b.k === 'c') { const s = STATS[b.m0]; o[b.m0] = (s.b + s.g * L) * 1.15 * mul(it); } for (const [s, v] of it.a) o[s] = (o[s] || 0) + v; return o; }
export const itemPower = (it) => { const b = BASES[it.b], m = mul(it); return Math.round((10 + 6 * it.l) * m * (b.k === 'c' ? 0.8 : 1) + it.a.length * (4 + it.l * 0.9) + (it.g ? 40 + it.l * 3 : 0)); };
export const sellPrice = (it) => Math.round((8 + it.l * 4) * (1 + it.r * 0.9) * (1 + (it.p || 0) * 0.25));
export const buyPrice = (it) => Math.round(sellPrice(it) * 5);
export const enhCost = (it) => ({ gold: Math.round((35 + it.l * 13) * (1 + it.r * 0.35) * ((it.p || 0) + 1) ** 1.35), gem: it.p >= 3 ? Math.ceil((it.p - 2) * (1 + it.r * 0.5)) : 0 });
let uid = Date.now() % 1e9;
export function rollRarity(luck = 0) { const w = RARITY.slice(0, 5).map((r, i) => r.w * (1 + luck * [0, 0.35, 1, 1.8, 2.6][i])); let x = Math.random() * w.reduce((a, b) => a + b); for (let i = 0; i < 5; i++) { x -= w[i]; if (x <= 0) return i; } return 0; }
export function rollItem(l, { luck = 0, r, k, cls, b, g } = {}) {
  const rr = r ?? rollRarity(luck); if (!b) { const kind = k || ['w', 'w', 'a', 'a', 'c'][(Math.random() * 5) | 0]; let list = Object.keys(BASES).filter((q) => BASES[q].k === kind && BASES[q].t <= l && (!cls || kind !== 'w' || cls.includes(BASES[q].cls))); if (kind === 'w') { const c = BASES[list[(Math.random() * list.length) | 0]].cls; list = list.filter((q) => BASES[q].cls === c); if (Math.random() < 0.75) list = [list[list.length - 1]]; } b = list[(Math.random() * list.length) | 0]; }
  const B = BASES[b], pool = POOL[B.k].filter((s) => s !== B.m0), a = []; for (let i = 0; i < [0, 1, 2, 3, 3][rr] && pool.length; i++) { const s = pool.splice((Math.random() * pool.length) | 0, 1)[0], S = STATS[s]; a.push([s, +((S.b + S.g * l) * (0.8 + Math.random() * 0.4) * (0.75 + rr * 0.1)).toFixed(1)]); } const it = { u: (uid++).toString(36), b, r: rr, l, p: 0, a }; if (rr === 4) { const q = Object.keys(POWERS).filter((p) => !POWERS[p].u && POWERS[p].k.includes(B.k)); it.g = g || q[(Math.random() * q.length) | 0]; } return it;
}

/* ---------- one-of-a-kind pieces ---------- */
// by: the chief, guardian or place that has it. b: its base; weapons come in the shape the wearer can use. a: what else it is good at.
const each = (n) => ({ sword: 'sword' + n, bow: 'bow' + n, staff: 'staff' + n, axe: 'axe' + n });
export const UNIQ = {
  jelly: { by: 'slime', b: 'bell', ic: 'drop', c: '#4b7fd0', n: ['왕방울의 심장', 'Heart of King Blob'], a: ['hp', 'cdr', 'gold'] },
  hunt: { by: 'wolfGrey', b: each(3), tint: 0xc8d0dc, n: ['잿빛 갈기의 송곳니', "Greymane's Fang"], a: ['atk', 'crit', 'leech'] },
  crate: { by: 'golem', b: 'coat3', ic: 'coat', c: '#b8763a', n: ['바위산의 이끼 갑옷', 'Moss Coat of the Crag'], a: ['hp', 'def', 'gold'] },
  bones: { by: 'skWarrior', b: each(3), tint: 0xfff0cc, n: ['뼈 장군의 지휘봉', "The Bone General's Baton"], a: ['crit', 'critDmg', 'giant'] },
  leap: { by: 'frog', b: 'wing', ic: 'boot', c: '#4f9a4c', n: ['늪의 뒷다리', 'Legs of the Marsh'], a: ['spd', 'atk', 'slam'] },
  rime: { by: 'wolfIce', b: each(3), tint: 0x9fd8ff, n: ['겨울 이빨', 'Wintertooth'], a: ['atk', 'critDmg', 'cdr'] },
  black: { by: 'soldierBlack', b: 'coat4', ic: 'cloak', c: '#3a3560', n: ['검은 근위대의 망토', 'Cloak of the Black Guard'], a: ['def', 'spd', 'ultRe'] },
  stone: { by: 'golemRock', b: 'coat5', ic: 'shield', c: '#7a7078', n: ['산을 진 등껍질', "The Mountain-bearer's Shell"], a: ['hp', 'def', 'tough'] },
  flock: { by: 'craneQueen', b: 'wing', ic: 'wing', c: '#d0609a', n: ['여왕의 깃', "The Queen's Feather"], a: ['ultRe', 'spd', 'atk'] },
  quote: { by: 'librarian', b: 'lens', ic: 'book', c: '#6a4aa0', n: ['사서의 인용문', "The Librarian's Quotation"], a: ['cdr', 'crit', 'atk'] },
  quake: { by: 'mountain', b: 'coat5', ic: 'quake', c: '#8a6a4a', n: ['움직이는 산의 가슴판', 'Breastplate of the Walking Mountain'], a: ['def', 'hp', 'spd'] },
  ember: { by: 'emberBloom', b: each(4), tint: 0xffa050, n: ['불타는 입의 가시', 'Thorn of the Burning Maw'], a: ['atk', 'critDmg', 'leech'] },
  pull: { by: 'frogKing', b: 'rule', ic: 'grab', c: '#3f8a5a', n: ['천 년 두꺼비의 혀', "The Thousand-Year Toad's Tongue"], a: ['atk', 'hp', 'gold'] },
  crown: { by: 'king', b: 'stamp', ic: 'crown', c: '#d79a1a', n: ['먹빛 왕의 왕관', "The Ink King's Crown"], a: ['slam', 'crit', 'ultRe'] },
  // What the beasts in the stone statues leave. or: a chief that may have it too.
  tusk: { by: 'irontusk', b: each(2), tint: 0xe2d2b0, n: ['쇠엄니의 부러진 엄니', "Irontusk's Broken Tusk"], a: ['atk', 'slam', 'giant'] },
  shade: { by: 'inkstag', b: 'hour', ic: 'antler', c: '#4a3f78', n: ['먹뿔 사슴의 뿔', 'Antler of the Ink Stag'], a: ['spd', 'crit', 'cdr'] },
  bark: { by: 'warden', or: 'bear', b: 'coat3', ic: 'coat', c: '#5f6b34', n: ['숲지기의 나무껍질 갑옷', "The Warden's Bark Mail"], a: ['hp', 'tough', 'def'] },
  tide: { by: 'titan', b: 'stamp', ic: 'drop', c: '#2f7f8a', n: ['갯바위 게의 진주', 'Pearl of the Tide Crab'], a: ['slam', 'hp', 'gold'] },
  silk: { by: 'widow', or: 'spider', b: each(3), tint: 0xf0e4ee, n: ['과부 거미의 명주실', "The Widow's Silk"], a: ['critDmg', 'crit', 'leech'] },
  pack: { by: 'whitewolf', b: 'clip', ic: 'fang', c: '#5f8fb0', n: ['흰 늑대의 이빨', "The White Wolf's Fang"], a: ['cdr', 'atk', 'ultRe'] },
  sky: { by: 'storm', b: 'wing', ic: 'bolt', c: '#3f6f9a', n: ['폭풍 송골매의 깃', "The Storm Falcon's Plume"], a: ['spd', 'slam', 'critDmg'] },
  molt: { by: 'serpentFire', b: 'coat5', ic: 'coat', c: '#a8442a', n: ['불 구렁이의 허물', 'Skin of the Fire Serpent'], a: ['def', 'hp', 'spd'] },
  rain: { by: 'general', b: each(4), tint: 0xd09a70, n: ['녹슨 장군의 호령', "The Rusted General's Command"], a: ['atk', 'giant', 'cdr'] },
};
export const uniqOf = (by) => Object.keys(UNIQ).find((k) => UNIQ[k].by === by || UNIQ[k].or === by);
// cls: weapon classes that may be asked for, the first one counts.
export function rollUniq(id, l, cls = ['sword']) {
  const U = UNIQ[id], b = typeof U.b === 'string' ? U.b : U.b[cls[0]] || U.b.sword; return { u: (uid++).toString(36), b, r: 5, l, p: 0, a: U.a.map((s) => [s, +((STATS[s].b + STATS[s].g * l) * (1.15 + Math.random() * 0.2)).toFixed(1)]), g: id, q: id, lock: true };
}
