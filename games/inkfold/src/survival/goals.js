// The place of a goal in the list. Runs remember goals by name, so the list may change between versions.
const NOW = { hide: 'slam' }; // goals that made way for others
export const goalAt = (id) => { const i = GOALS.findIndex((q) => q.id === (NOW[id] || id)); return i < 0 ? GOALS.length : i; };
export const OLD = ['wood', 'bench', 'tools', 'fire', 'chest', 'night', 'furnace', 'copper', 'gear', 'totem', 'guard1', 'iron', 'guard3', 'press', 'guard5', 'king'];
// What to do next, shown under the health bar. v: [now, needed]. at: where the arrow points.
const near = (I, t, ok = () => true) => I.poi((p) => t.includes(p.t) && ok(p) && !(I.sv.open[p.id] > I.sv.day));
export const GOALS = [
  { id: 'cross', n: ['절벽 위 상자 열기', 'Open the chest on the ledge'], x: ['절벽 앞에서 점프를 누르세요. 두 번 뛰어오르면 꼭대기입니다.', 'Press jump at the foot of the ledge. Two hops take you to the top.'], v: (I) => [I.sv.nchest || 0, 1], at: (I) => (I.sv.gen > 1 ? { x: I.W.start.x * 2 + 15, z: I.W.start.z * 2 } : near(I, ['perch'])), hint: 'jump', gold: 15, xp: 14 },
  { id: 'wood', n: ['나무 베기', 'Cut wood'], x: ['나무에 다가가 공격 버튼을 누르고 있으세요.', 'Walk up to a tree and hold the attack button.'], v: (I) => [I.sv.got.wood || 0, 10], at: (I) => I.find((N) => N.kind === 'tree'), hint: 'chop', xp: 10 },
  { id: 'bench', n: ['작업대 세우기', 'Set up a workbench'], x: ['망치 버튼을 눌러 나무 10개로 세우세요.', 'Press the hammer button and spend 10 wood.'], v: (I) => [I.count('bench') || I.sv.made.bench || 0, 1], hint: 'build', xp: 14 },
  { id: 'tools', n: ['돌도끼와 곡괭이', 'Stone axe and pickaxe'], x: ['돌을 줍고 작업대 곁에서 만드세요.', 'Break some rocks, then craft beside the bench.'], v: (I) => [(I.sv.tool.axe > 0) + (I.sv.tool.pick > 0), 2], at: (I) => (I.amount('stone') < 5 ? I.find((N) => N.kind === 'rock') : null), hint: 'craft', xp: 24 },
  { id: 'fire', n: ['모닥불 피우기', 'Light a campfire'], x: ['밤이 오기 전에 불을 피우세요. 불빛 안은 안전합니다.', 'Light it before dark. Nothing appears within its glow.'], v: (I) => [I.count('fire') || I.sv.made.fire || 0, 1], hint: 'fire', xp: 24 },
  { id: 'chest', n: ['보물 상자 열기', 'Open a chest'], x: ['상자에는 능력을 주는 글귀가 들어 있습니다.', 'Chests hold verses that make you stronger.'], v: (I) => [I.sv.nchest || 0, 1], at: (I) => near(I, ['chest1', 'chest0', 'ruin', 'camp', 'perch']), hint: 'chest', gold: 25, xp: 24 },
  { id: 'slam', n: ['적을 내려찍기', 'Slam down on a foe'], x: ['점프한 뒤 공중에서 공격을 누르세요. 적이 쓰러집니다.', 'Jump, then press attack in the air. It knocks foes over.'], v: (I) => [Math.min(1, I.sv.nslam || 0), 1], hint: 'slam', gold: 20, xp: 24 },
  { id: 'night', n: ['첫 밤 버티기', 'Live through the first night'], x: ['밤에는 적이 몰려옵니다. 해가 뜨면 글귀를 하나 고릅니다.', 'Foes come at night. At dawn you choose a verse.'], v: (I) => [I.sv.day > 1 ? 1 : 0, 1], hint: 'night', xp: 30 },
  { id: 'free', n: ['갇힌 동료 구하기', 'Free a captive'], x: ['우리를 지키는 적을 물리치고 동료를 꺼내 주세요.', 'Beat the guards and open the cage.'], v: (I) => [I.S.party.length > 1 ? 1 : 0, 1], at: (I) => near(I, ['cage']), hint: 'free', gold: 30, xp: 40 },
  { id: 'order', n: ['동료에게 일 맡기기', 'Give a companion work'], x: ['얼굴 옆 깃발을 눌러 일을 고르세요.', 'Press the flag beside their face and pick some work.'], v: (I) => [Math.min(1, I.sv.norder || 0), 1], hint: 'order', xp: 40 },
  { id: 'furnace', n: ['화로 짓기', 'Build a furnace'], x: ['돌 20개와 나무 8개가 듭니다.', 'Takes 20 stone and 8 wood.'], v: (I) => [I.count('furnace') || I.sv.made.furnace || 0, 1], xp: 40 },
  { id: 'copper', n: ['구리 캐기', 'Mine copper'], x: ['주황빛 광석을 곡괭이로 캐세요.', 'Work the orange ore with a pickaxe.'], v: (I) => [I.sv.got.copper || 0, 12], at: (I) => I.find((N, n) => n.name === 'ore_copper') || near(I, ['quarry']), xp: 40 },
  { id: 'gear', n: ['구리 무기나 갑옷', 'Copper weapon or armour'], x: ['화로 곁에서 만드세요.', 'Craft it beside the furnace.'], v: (I) => [(I.sv.made.w1 || 0) + (I.sv.made.a1 || 0) + (I.sv.made.w2 || 0) + (I.sv.made.a2 || 0), 1], gold: 40, xp: 60 },
  { id: 'totem', n: ['싸움 말뚝 깨우기', 'Wake a battle totem'], x: ['셋을 이기면 글귀를 고릅니다.', 'Beat three foes and choose a verse.'], v: (I) => [I.sv.ntotem || 0, 1], at: (I) => near(I, ['totem']), hint: 'totem', xp: 60 },
  { id: 'send', n: ['동료를 멀리 보내기', 'Send someone far away'], x: ['깃발에서 일과 갈 곳을 고르면 혼자 가서 모아 보냅니다.', 'Pick work and a distant place. They go alone and send home what they find.'], v: (I) => [Math.min(1, I.sv.nfar || 0), 1], hint: 'send', gold: 60, xp: 80 },
  { id: 'guard1', n: ['수호자 하나 쓰러뜨리기', 'Defeat a guardian'], x: ['지도의 붉은 표식에서 수호자가 표지 조각을 지킵니다.', 'Guardians at the red marks hold pieces of the cover.'], v: (I) => [Object.keys(I.sv.guard).length, 1], at: (I) => I.poi((p) => p.t === 'altar' && !I.sv.guard[p.n]), hint: 'guard', gold: 80, xp: 120 },
  { id: 'iron', n: ['철 곡괭이', 'Iron pickaxe'], x: ['철은 구리 곡괭이로 캘 수 있습니다.', 'Iron yields to a copper pickaxe.'], v: (I) => [I.sv.tool.pick, 3], at: (I) => I.find((N, n) => n.name === 'ore_iron'), xp: 120 },
  { id: 'guard3', n: ['수호자 셋', 'Three guardians'], x: ['조각 다섯을 모으면 왕좌의 문이 열립니다.', 'Five pieces open the way to the throne.'], v: (I) => [Object.keys(I.sv.guard).length, 3], at: (I) => I.poi((p) => p.t === 'altar' && !I.sv.guard[p.n]), gold: 150, xp: 240 },
  { id: 'press', n: ['인쇄기 세우기', 'Build a printing press'], x: ['종이로 글귀를 직접 찍을 수 있습니다.', 'Prints verses from paper.'], v: (I) => [I.count('press') || I.sv.made.press || 0, 1], xp: 200 },
  { id: 'guard5', n: ['다섯 수호자', 'All five guardians'], x: ['남은 수호자를 찾아 표지를 완성하세요.', 'Find the rest and complete the cover.'], v: (I) => [Object.keys(I.sv.guard).length, 5], at: (I) => I.poi((p) => p.t === 'altar' && !I.sv.guard[p.n]), gold: 300, xp: 500 },
  { id: 'king', n: ['납작왕의 왕좌', 'Throne of the Flat King'], x: ['활자의 폐허에서 왕과 겨루세요.', 'Face the King in the ruins of type.'], v: (I) => [I.sv.won || 0, 1], at: (I) => I.poi((p) => p.t === 'throne'), hint: 'king', xp: 1500 },
];
