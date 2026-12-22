// The people of the island: what they do and what they have to say.
const L = (w, kr, en) => ({ w, t: [kr, en] });
// Small talk. Every villager keeps to a few lines and hints at how the island works.
const TALES = [
  ['해가 지면 불 곁으로 가세요. 불빛 안에서는 아무것도 생겨나지 않습니다.', 'Stay by a fire after sunset. Nothing appears within its light.'],
  ['접으면 바다 위도 걸을 수 있다던데요. 작은 섬에 금박 상자가 있다는 소문도 있고요.', 'They say a folded hero can walk on the sea. And that the little islands hide gilded chests.'],
  ['울타리는 싸지만 쇠뇌탑은 값을 합니다. 울타리 뒤에 하나 세워 보세요.', 'Fences are cheap, but a crossbow post earns its keep. Set one behind a fence.'],
  ['푸른 말뚝은 방벽 두른 적을 부릅니다. 머리 위에 적힌 차원에서 때리세요.', 'Blue totems call foes with barriers. Hit them in the dimension written above.'],
  ['먹쇠 광맥은 납작해져야 캘 수 있습니다. 2D로 접고 곡괭이를 대세요.', 'Ink steel only yields when the page is flat. Fold first, then dig.'],
  ['버섯이 둥글게 난 곳을 보거든 접어 보세요. 종이에만 있는 상자가 있답니다.', 'If you find a ring of mushrooms, fold. Some chests exist only on paper.'],
  ['솥에 끓인 음식은 배만 채우지 않습니다. 싸우기 전에 한 그릇 드세요.', 'A meal from the cauldron does more than fill you. Eat before a fight.'],
  ['날이 갈수록 적이 강해집니다. 오래 머물수록 상자값도 오르고요.', 'Foes grow stronger every day. Chests grow dearer too.'],
  ['수호자는 다섯입니다. 지도의 붉은 표식을 따라가 보세요.', 'There are five guardians. Follow the red marks on your map.'],
  ['책갈피는 직접 만들어 세울 수도 있습니다. 집으로 돌아오기 편하지요.', 'You can build a bookmark of your own. It makes going home easy.'],
  ['하얀 여백에는 은박이, 활자의 폐허에는 별쇠가 많습니다.', 'Silver leaf is common in the White Margin, star metal in the Ruins of Type.'],
  ['나무를 접어서 베면 종이가 나옵니다. 인쇄기에 쓸모가 많지요.', 'Cut a tree while folded and you get paper. A press eats plenty of it.'],
  ['우두머리가 오는 밤에는 종이 두 번 울립니다. 미리 돌담을 두르세요.', "On a chief's night the horn sounds deeper. Put up stone walls in time."],
];
export const ROLE = {
  trade: { verb: ['물건 보기', 'See the wares'], talk: (g, n) => { g.ui.openTrade(n.o.key); } },
  smith: { verb: ['장비 강화', 'Improve gear'], talk: (g) => { g.ui.openSmith(); } },
  elder: { verb: ['부탁 듣기', 'Hear a request'], talk: (g, n) => { g.ui.openWish(n.o.key); } },
  folk: { talk: (g, n) => (function* () { const i = (n.o.n0 + g.isle.sv.day * 5) % TALES.length; yield* g.talk([L(n.id, ...TALES[i])]); })() },
};
