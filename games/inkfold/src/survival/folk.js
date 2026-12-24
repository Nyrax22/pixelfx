// The people of the island: what they do and what they have to say.
const L = (w, kr, en) => ({ w, t: [kr, en] });
// Small talk. Every villager keeps to a few lines and hints at how the island works.
const TALES = [
  ['해가 지면 불 곁으로 가세요. 불빛 안에서는 아무것도 생겨나지 않습니다.', 'Stay by a fire after sunset. Nothing appears within its light.'],
  ['종이배를 접으면 바다도 건넌답니다. 작은 섬에 금박 상자가 있다는 소문도 있고요.', 'Fold a paper boat and you can cross the sea. They say the little islands hide gilded chests.'],
  ['울타리는 싸지만 쇠뇌탑은 값을 합니다. 울타리 뒤에 하나 세워 보세요.', 'Fences are cheap, but a crossbow post earns its keep. Set one behind a fence.'],
  ['푸른 말뚝은 껍질 두른 적을 부릅니다. 세게 치거나 내려찍으면 껍질이 금방 깨져요.', 'Blue totems call foes in hardened shells. Heavy blows and slams crack them fastest.'],
  ['바닥의 파란 표시는 뛰어넘고, 붉은 표시에서는 얼른 벗어나세요.', 'Jump over what is marked blue. Get out of what is marked red.'],
  ['버섯이 둥글게 난 곳에는 통통한 왕버섯이 있어요. 밟으면 바위 위까지 튀어 오른답니다.', 'Where mushrooms grow in a ring, look for the fat one. Step on it and you bounce right up the rock.'],
  ['멧돼지가 달려들면 나무 앞에 서 있다가 비키세요. 제풀에 부딪혀 어질어질해진답니다.', 'When a boar charges, stand in front of a tree and step aside. It will knock itself silly.'],
  ['전갈과 뱀의 독은 무엇이든 먹으면 낫습니다. 빈손으로 다니지 마세요.', 'Eat something, anything, and the poison of scorpions and snakes is gone. Never walk about without food.'],
  ['사슴은 귀가 밝아요. 뛰지 말고 천천히 다가가야 잡을 수 있습니다.', 'Deer have sharp ears. Walk, do not run, if you want to catch one.'],
  ['솥에 끓인 음식은 배만 채우지 않습니다. 싸우기 전에 한 그릇 드세요.', 'A meal from the cauldron does more than fill you. Eat before a fight.'],
  ['날이 갈수록 적이 강해집니다. 오래 머물수록 상자값도 오르고요.', 'Foes grow stronger every day. Chests grow dearer too.'],
  ['수호자는 다섯입니다. 지도의 붉은 표식을 따라가 보세요.', 'There are five guardians. Follow the red marks on your map.'],
  ['커다란 석상을 보셨나요? 만지면 돌이 갈라지고 괴물이 깨어납니다. 이긴 사람은 집에 작은 조각상을 세워 두더군요.', 'Have you seen the great statues? Touch one, the stone cracks and a beast wakes. Those who beat it keep a small figure of it at home.'],
  ['책갈피는 직접 만들어 세울 수도 있습니다. 집으로 돌아오기 편하지요.', 'You can build a bookmark of your own. It makes going home easy.'],
  ['하얀 여백에는 은박이, 활자의 폐허에는 별쇠가 많습니다.', 'Silver leaf is common in the White Margin, star metal in the Ruins of Type.'],
  ['나무를 베면 종이도 함께 나옵니다. 인쇄기에 쓸모가 많지요.', 'Trees give paper along with the wood. A press eats plenty of it.'],
  ['우두머리가 오는 밤에는 종이 두 번 울립니다. 미리 돌담을 두르세요.', "On a chief's night the horn sounds deeper. Put up stone walls in time."],
  ['높은 데서 뛰어내리며 치면 훨씬 아픕니다. 절벽 위에서 기다려 보세요.', 'A blow from above hurts far more the higher you come from. Try waiting on a ledge.'],
  ['물가에서 세게 밀치면 적이 풍덩 빠집니다. 헤엄칠 줄 모르거든요.', 'Knock a foe into the water and it is in real trouble. They cannot swim.'],
  ['밤에는 물에 들어가지 마세요. 해가 지면 물이 잉크로 변합니다.', 'Stay out of the water at night. After sunset it turns to ink.'],
];
export const ROLE = {
  trade: { verb: ['물건 보기', 'See the wares'], talk: (g, n) => { g.ui.openTrade(n.o.key); } },
  smith: { verb: ['장비 강화', 'Improve gear'], talk: (g) => { g.ui.openSmith(); } },
  elder: { verb: ['부탁 듣기', 'Hear a request'], talk: (g, n) => { g.ui.openWish(n.o.key); } },
  folk: { talk: (g, n) => (function* () { const i = (n.o.n0 + g.isle.sv.day * 5) % TALES.length; yield* g.talk([L(n.id, ...TALES[i])]); })() },
};
