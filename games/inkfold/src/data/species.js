// What the picture book can hold: names, where and when things are found, how rare they are. Text is [Korean, English].
// Fish. w: s sea, r river, l lake. t: d by day, n by night. b: only in these lands. r: rarity 0-3. s: size 0-3. cm: [least, most]
export const FISH = {
  carp: { n: ['종이붕어', 'Paper carp'], w: 'rl', r: 0, s: 1, cm: [18, 34], d: ['비늘 하나하나가 작은 쪽지입니다. 읽으려 하면 뻐끔거립니다.', 'Every scale is a tiny note. It gulps when you try to read them.'] },
  minnow: { n: ['꼬마 피라미', 'Little minnow'], w: 'r', t: 'd', r: 0, s: 0, cm: [6, 13], d: ['물살을 거슬러 오르는 데는 누구에게도 지지 않습니다.', 'Small, but nobody beats it at swimming upstream.'] },
  crayfish: { n: ['먹가재', 'Ink crayfish'], w: 'rl', r: 0, s: 0, cm: [7, 16], d: ['집게발에 먹물을 묻혀 돌 밑에 일기를 씁니다.', 'It dips its claws in ink and keeps a diary under a stone.'] },
  trout: { n: ['은쪽지 송어', 'Silver-note trout'], w: 'r', t: 'd', r: 1, s: 1, cm: [28, 52], d: ['은박을 두른 듯 반짝여서 햇빛에 눈이 부십니다.', 'It shines as if wrapped in silver leaf.'] },
  koi: { n: ['색동잉어', 'Patchwork koi'], w: 'l', t: 'd', r: 1, s: 2, cm: [40, 72], d: ['남은 색종이를 모아 접은 물고기라고 합니다.', 'They say it was folded from leftover coloured paper.'] },
  catfish: { n: ['메기 할아범', 'Old Whiskers'], w: 'rl', t: 'n', r: 1, s: 2, cm: [45, 92], d: ['수염이 긴 만큼 아는 옛이야기도 많습니다.', 'The longer the whiskers, the older the tales it knows.'] },
  smelt: { n: ['얼음빙어', 'Ice smelt'], w: 'srl', b: [3], r: 1, s: 0, cm: [8, 16], d: ['몸이 비쳐 보입니다. 하얀 여백의 찬물에만 삽니다.', 'You can see right through it. Lives only in the cold White Margin.'] },
  goldcarp: { n: ['황금 잉어', 'Golden carp'], w: 'rl', r: 2, s: 2, cm: [48, 82], d: ['금박 한 장을 통째로 써서 접었습니다. 복을 부릅니다.', 'Folded from a whole sheet of gold leaf. It brings luck.'] },
  mackerel: { n: ['푸른줄 고등어', 'Blue-stripe mackerel'], w: 's', r: 0, s: 1, cm: [24, 46], d: ['등의 푸른 줄은 공책의 줄에서 옮아 왔습니다.', 'The blue stripes rubbed off from a ruled notebook.'] },
  flounder: { n: ['납작 가자미', 'Flat flounder'], w: 's', r: 0, s: 1, cm: [25, 48], d: ['납작왕이 가장 아끼는 물고기입니다. 본인은 관심이 없습니다.', 'The Flat King adores it. It does not care for him.'] },
  puffer: { n: ['부푼 복어', 'Puffer'], w: 's', t: 'd', r: 1, s: 1, cm: [18, 36], d: ['놀라면 종이 풍선처럼 부풀어 오릅니다.', 'When startled it blows up like a paper balloon.'] },
  flyfish: { n: ['날치', 'Flying fish'], w: 's', t: 'd', r: 1, s: 1, cm: [22, 41], d: ['종이비행기가 되고 싶었던 물고기입니다.', 'A fish that always wanted to be a paper plane.'] },
  seahorse: { n: ['책갈피 해마', 'Bookmark seahorse'], w: 's', t: 'd', r: 1, s: 0, cm: [8, 18], d: ['꼬리를 감아 바닷말 사이에 책갈피처럼 끼어 있습니다.', 'It curls its tail and sits in the seaweed like a bookmark.'] },
  squid: { n: ['먹물오징어', 'Ink squid'], w: 's', t: 'n', r: 1, s: 1, cm: [24, 56], d: ['이 섬 잉크의 절반은 이 오징어가 댑니다.', 'Half the ink on this island comes from it.'] },
  jelly: { n: ['달빛 해파리', 'Moon jelly'], w: 's', t: 'n', r: 1, s: 1, cm: [20, 52], d: ['달이 뜬 밤이면 등불처럼 떠오릅니다.', 'On moonlit nights it rises like a lantern.'] },
  whale: { n: ['종이 고래', 'Paper whale'], w: 's', r: 3, s: 3, cm: [310, 860], d: ['신문지 수백 장을 이어 접은 바다의 전설입니다.', 'The legend of the sea, folded from hundreds of newspapers.'] },
};
// Insects. h: a open air, g on the ground, w near water, t on a tree. go: how it moves. f: how near it lets someone run up.
export const BUGS = {
  white: { n: ['쪽지 나비', 'Note butterfly'], h: 'a', go: 'flutter', t: 'd', b: [0, 1, 4], r: 0, f: 3.4, d: ['누군가 날려 보낸 쪽지가 나비가 되었습니다.', 'A note someone once let fly became a butterfly.'] },
  yellow: { n: ['유채 나비', 'Rapeseed butterfly'], h: 'a', go: 'flutter', t: 'd', b: [0], r: 0, f: 3.4, d: ['봄에 접은 색종이만 골라 태어납니다.', 'Born only from paper folded in spring.'] },
  ladybird: { n: ['무당벌레', 'Ladybird'], h: 'g', go: 'crawl', t: 'd', b: [0, 1], r: 0, f: 2.6, d: ['등의 점은 마침표입니다. 문장이 끝날 때마다 하나씩 늘어납니다.', 'The dots are full stops. It gains one with every sentence.'] },
  hopper: { n: ['풀빛 메뚜기', 'Green grasshopper'], h: 'g', go: 'hop', t: 'd', b: [0, 1, 4], r: 0, f: 3.4, d: ['한 번에 한 줄씩 건너뛰며 읽습니다.', 'It reads by skipping a line at a time.'] },
  cicada: { n: ['종이매미', 'Paper cicada'], h: 't', go: 'perch', t: 'd', b: [0, 1, 4], r: 0, f: 3.0, d: ['날개를 비비면 책장 넘기는 소리가 납니다.', 'Its wings rustle like turning pages.'] },
  darter: { n: ['고추잠자리', 'Red darter'], h: 'a', go: 'dart', t: 'd', b: [0, 4, 5], r: 0, f: 3.6, d: ['해 질 무렵의 색으로 물들었습니다.', 'Dyed in the colour of the evening sky.'] },
  tiger: { n: ['호랑무늬 나비', 'Tiger butterfly'], h: 'a', go: 'flutter', t: 'd', b: [0, 1], r: 1, f: 3.8, d: ['무늬만 호랑이입니다. 아주 순합니다.', 'Only the pattern is a tiger. It is very gentle.'] },
  swallow: { n: ['먹빛 제비나비', 'Ink swallowtail'], h: 'a', go: 'flutter', t: 'd', b: [1, 2, 5], r: 1, f: 3.9, d: ['먹물 한 방울이 마르기 전에 날아올랐습니다.', 'A drop of ink that flew off before it could dry.'] },
  emperor: { n: ['푸른 왕잠자리', 'Emperor dragonfly'], h: 'w', go: 'dart', t: 'd', r: 2, f: 4.2, d: ['물가를 순찰하는 하늘의 왕입니다. 눈이 아주 밝습니다.', 'King of the air above the water. Its eyes miss nothing.'] },
  rainbow: { n: ['무지개 나비', 'Rainbow butterfly'], h: 'a', go: 'flutter', t: 'd', r: 3, f: 4.4, d: ['색종이 한 통을 다 써야 한 마리가 접힙니다.', 'It takes a whole box of coloured paper to fold one.'] },
  cricket: { n: ['방울벌레', 'Bell cricket'], h: 'g', go: 'hop', t: 'n', b: [0, 1, 5], r: 1, f: 3.2, d: ['맑은 방울 소리로 밤을 지킵니다. 소리를 따라가세요.', 'It rings through the night. Follow the sound.'] },
  firefly: { n: ['반딧불이', 'Firefly'], h: 'a', go: 'flutter', t: 'n', b: [0, 1, 2], r: 1, f: 3.2, d: ['이 빛으로 밤새 책을 읽을 수 있습니다.', 'Its light is enough to read by all night.'] },
  moth: { n: ['달나방', 'Moon moth'], h: 'a', go: 'flutter', t: 'n', b: [1, 2, 3, 4, 5], r: 1, f: 3.6, d: ['날개의 눈은 달이 떠 있는 동안만 뜨입니다.', 'The eyes on its wings open only while the moon is up.'] },
  stag: { n: ['사슴벌레', 'Stag beetle'], h: 't', go: 'perch', t: 'n', b: [0, 1, 2], r: 1, f: 2.8, d: ['커다란 집게로 종이를 자릅니다. 가위질이 정확합니다.', 'It cuts paper with its great jaws, and very neatly.'] },
  rhino: { n: ['장수풍뎅이', 'Rhino beetle'], h: 't', go: 'perch', t: 'n', b: [0, 1, 4], r: 2, f: 2.8, d: ['자기보다 백 배 무거운 책도 들어 올립니다.', 'It can lift a book a hundred times its weight.'] },
  snowfly: { n: ['눈송이벌레', 'Snowflake bug'], h: 'a', go: 'flutter', b: [3], r: 1, f: 3.2, d: ['솜처럼 떠다닙니다. 이 벌레가 보이면 곧 눈이 옵니다.', 'It drifts like cotton. When you see one, snow is near.'] },
};
// Old things in the ground, four to a set.
export const SETS = [['종이용의 뼈', 'Bones of the Paper Dragon'], ['첫 인쇄소', 'The First Printing House'], ['옛 놀이방', 'The Old Playroom']];
export const RELICS = {
  r_skull: { n: ['종이용 머리뼈', 'Dragon skull'], g: 0, d: ['납작왕보다 훨씬 먼저 이 섬을 다스리던 용입니다.', 'This dragon ruled the island long before the Flat King.'] }, r_ribs: { n: ['종이용 갈비뼈', 'Dragon ribs'], g: 0, d: ['안에 들어가면 텐트로 쓸 만합니다.', 'Roomy enough to camp inside.'] }, r_wing: { n: ['종이용 날개뼈', 'Dragon wing'], g: 0, d: ['접었다 폈다 한 자국이 수천 줄 남아 있습니다.', 'Creased by thousands of foldings.'] }, r_tail: { n: ['종이용 꼬리뼈', 'Dragon tail'], g: 0, d: ['끝에 붓이 달려 있어 하늘에 글씨를 썼답니다.', 'It ends in a brush, for writing on the sky.'] },
  r_wood: { n: ['나무 활자', 'Wooden type'], g: 1, d: ['섬의 첫 글자를 찍은 활자입니다.', 'It printed the first letter of the island.'] }, r_brass: { n: ['놋쇠 활자', 'Brass type'], g: 1, d: ['닳지 않아 아직도 또렷하게 찍힙니다.', 'Never worn down, it still prints sharp.'] }, r_ball: { n: ['잉크 방망이', 'Ink ball'], g: 1, d: ['활자에 잉크를 두드려 바르던 도구입니다.', 'Used to dab ink onto the type.'] }, r_cover: { n: ['금박 표지', 'Gilded cover'], g: 1, d: ['첫 번째 책의 표지입니다. 제목은 지워졌습니다.', 'The cover of the very first book. The title has faded.'] },
  r_bird: { n: ['태엽 새', 'Clockwork bird'], g: 2, d: ['태엽을 감으면 아직도 한 소절을 부릅니다.', 'Wind it up and it still sings one line.'] }, r_top: { n: ['팽이', 'Spinning top'], g: 2, d: ['한번 돌면 해가 질 때까지 섭니다.', 'Once spun it stands until sunset.'] }, r_marble: { n: ['유리구슬', 'Glass marble'], g: 2, d: ['들여다보면 작은 섬이 거꾸로 보입니다.', 'Look in and you see a small island, upside down.'] }, r_crown: { n: ['종이 왕관', 'Paper crown'], g: 2, d: ['누구나 한 번은 왕이었던 날의 물건입니다.', 'From the day everyone got to be king once.'] },
};
// Where goods come from, for those still missing.
export const GOODS = {
  wood: ['나무를 베면 나옵니다.', 'From any tree.'], stone: ['바위를 캐면 나옵니다.', 'From rocks.'], fiber: ['덤불과 풀, 갈대에서 뜯습니다.', 'Picked from bushes, ferns and reeds.'], paper: ['큰 나무를 벨 때 가끔 나옵니다.', 'Now and then from big trees.'], coal: ['검은 광석과 촛대에서 나옵니다.', 'From black ore and candles.'], copper: ['주황빛 광석. 돌 곡괭이가 필요합니다.', 'Orange ore. Needs a stone pickaxe.'], iron: ['잿빛 광석. 구리 곡괭이가 필요합니다.', 'Grey ore. Needs a copper pickaxe.'], silver: ['은빛 광석. 철 곡괭이가 필요합니다.', 'Silver ore. Needs an iron pickaxe.'], ink: ['먹빛 광석. 철 곡괭이가 필요합니다.', 'Ink-black ore. Needs an iron pickaxe.'], crystal: ['보랏빛 결정. 철 곡괭이가 필요합니다.', 'Violet crystals. Needs an iron pickaxe.'], star: ['별빛 광석과 운석. 먹쇠 곡괭이가 필요합니다.', 'Star ore and meteors. Needs an ink-steel pickaxe.'],
  jelly: ['먹물 방울이 떨어뜨립니다.', 'Dropped by ink blobs.'], hide: ['늑대와 짐승이 떨어뜨립니다.', 'Dropped by wolves.'], feather: ['종이학이 떨어뜨립니다.', 'Dropped by paper cranes.'], bone: ['해골과 묘지의 뼈 무더기에서 나옵니다.', 'From skeletons and bone heaps in the graveyard.'], core: ['골렘의 가슴속에 있습니다.', 'In the chest of a golem.'],
  berry: ['들판의 딸기 덤불에서 땁니다.', 'From berry bushes in the meadows.'], honey: ['벌집을 떨어뜨리면 얻습니다.', 'Knock down a bees’ nest.'], mush: ['숲의 버섯을 땁니다.', 'Picked in the woods.'], pumpkin: ['들판과 그을린 땅에 굴러다닙니다.', 'Lies about in fields and scorched land.'], iceberry: ['하얀 여백의 얼음 덤불에서 땁니다.', 'From the ice bushes of the White Margin.'], pepper: ['그을린 땅에서 자랍니다.', 'Grows on scorched land.'], rose: ['드물게 피는 붉은 꽃입니다.', 'A red flower that seldom blooms.'], meat: ['늑대나 개구리를 잡으면 나옵니다.', 'From wolves and frogs.'], wheat: ['밀밭과 자루에서 얻습니다.', 'From wheat and sacks.'], fish: ['낚싯대로 낚습니다.', 'Caught with a fishing rod.'],
};
export const RAR = [{ n: ['흔함', 'Common'], c: '#7a8a6a' }, { n: ['드묾', 'Uncommon'], c: '#2f86c8' }, { n: ['귀함', 'Rare'], c: '#d78a14' }, { n: ['전설', 'Legendary'], c: '#c8434a' }];
export const LAND = [['종이 들판', 'Paper Meadows'], ['오려 낸 숲', 'Cut-out Forest'], ['묵은 책장 묘지', 'Graveyard of Old Pages'], ['하얀 여백', 'White Margin'], ['그을린 페이지', 'Scorched Pages'], ['활자의 폐허', 'Ruins of Type']];
export const WATERS = { s: ['바다', 'Sea'], r: ['강', 'River'], l: ['호수', 'Lake'] };
export const HAUNT = { a: ['공중', 'In the air'], g: ['풀밭', 'In the grass'], w: ['물가', 'By the water'], t: ['나무', 'On trees'] };
