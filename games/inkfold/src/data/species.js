// What the picture book can hold: names, where and when things are found, how rare they are. Text is [Korean, English].
// Fish. w: s sea, r river, l lake. t: d by day, n by night. b: only in these lands. r: rarity 0-3. s: size 0-3. cm: [least, most]
export const FISH = {
  carp: { n: ['붕어', 'Crucian carp'], w: 'rl', r: 0, s: 1, cm: [18, 34], d: ['물풀 사이에 숨어 지냅니다. 조용히 기다리면 어디서든 만날 수 있습니다.', 'Hides among the water plants. Wait quietly and you can meet one almost anywhere.'] },
  minnow: { n: ['피라미', 'Minnow'], w: 'r', t: 'd', r: 0, s: 0, cm: [6, 13], d: ['작지만 물살을 거슬러 오르는 데는 누구에게도 지지 않습니다.', 'Small, but nobody beats it at swimming upstream.'] },
  crayfish: { n: ['가재', 'Crayfish'], w: 'rl', r: 0, s: 0, cm: [7, 16], d: ['맑은 물의 돌 밑에 삽니다. 놀라면 뒤로 헤엄쳐 달아납니다.', 'Lives under stones in clean water. When startled it darts off backwards.'] },
  trout: { n: ['송어', 'Trout'], w: 'r', t: 'd', r: 1, s: 1, cm: [28, 52], d: ['차고 빠른 물을 좋아합니다. 옆구리의 점무늬는 저마다 다릅니다.', 'Loves cold, fast water. No two of them have the same spots.'] },
  koi: { n: ['비단잉어', 'Koi'], w: 'l', t: 'd', r: 1, s: 2, cm: [40, 72], d: ['수십 년을 삽니다. 먹이를 주는 사람을 알아보기도 합니다.', 'Lives for decades, and learns to know whoever feeds it.'] },
  catfish: { n: ['메기', 'Catfish'], w: 'rl', t: 'n', r: 1, s: 2, cm: [45, 92], d: ['밤이면 긴 수염으로 어두운 바닥을 더듬어 먹이를 찾습니다.', 'At night it feels its way along the dark bottom with its whiskers.'] },
  smelt: { n: ['빙어', 'Smelt'], w: 'srl', b: [3], r: 1, s: 0, cm: [8, 16], d: ['몸이 비쳐 보입니다. 하얀 여백의 찬물에만 삽니다.', 'You can see right through it. Lives only in the cold White Margin.'] },
  goldcarp: { n: ['황금 잉어', 'Golden carp'], w: 'rl', r: 2, s: 2, cm: [48, 82], d: ['수천 마리 가운데 하나만 금빛으로 태어납니다. 복을 부른다고 합니다.', 'One in thousands hatches golden. They say it brings luck.'] },
  mackerel: { n: ['고등어', 'Mackerel'], w: 's', r: 0, s: 1, cm: [24, 46], d: ['등의 물결무늬 덕분에 위에서 보면 바다와 구별되지 않습니다.', 'The wavy bars on its back make it vanish against the sea.'] },
  flounder: { n: ['가자미', 'Flounder'], w: 's', r: 0, s: 1, cm: [25, 48], d: ['모래 바닥에 납작 엎드려 지냅니다. 두 눈이 모두 한쪽에 있습니다.', 'Lies flat on the sand, with both eyes on the same side.'] },
  puffer: { n: ['복어', 'Pufferfish'], w: 's', t: 'd', r: 1, s: 1, cm: [18, 36], d: ['놀라면 물을 들이켜 몸을 부풀리고 가시를 세웁니다.', 'When startled it gulps water, swells up and raises its spines.'] },
  flyfish: { n: ['날치', 'Flying fish'], w: 's', t: 'd', r: 1, s: 1, cm: [22, 41], d: ['쫓기면 물 위로 튀어 올라 긴 가슴지느러미로 활공합니다.', 'When chased it bursts from the water and glides on its long fins.'] },
  seahorse: { n: ['해마', 'Seahorse'], w: 's', t: 'd', r: 1, s: 0, cm: [8, 18], d: ['꼬리로 바닷말을 붙잡고 쉽니다. 알은 수컷이 품습니다.', 'It rests with its tail round the seaweed. The father carries the eggs.'] },
  squid: { n: ['오징어', 'Squid'], w: 's', t: 'n', r: 1, s: 1, cm: [24, 56], d: ['밤에 떠올라 먹이를 쫓습니다. 위험하면 먹물을 뿜고 달아납니다.', 'Rises at night to hunt. In danger it squirts ink and is gone.'] },
  jelly: { n: ['보름달해파리', 'Moon jelly'], w: 's', t: 'n', r: 1, s: 1, cm: [20, 52], d: ['달이 뜬 밤이면 물 위로 등불처럼 떠오릅니다.', 'On moonlit nights it rises like a lantern.'] },
  whale: { n: ['돛새치', 'Sailfish'], w: 's', r: 3, s: 3, cm: [310, 860], d: ['바다에서 가장 빠른 물고기입니다. 등지느러미를 돛처럼 활짝 폅니다.', 'The fastest fish in the sea. It spreads its back fin like a sail.'] },
};
// Insects. h: a open air, g on the ground, w near water, t on a tree. go: how it moves. f: how near it lets someone run up.
export const BUGS = {
  white: { n: ['배추흰나비', 'Cabbage white'], h: 'a', go: 'flutter', t: 'd', b: [0, 1, 4], r: 0, f: 3.4, d: ['봄부터 가을까지 들판 어디에나 날아다닙니다.', 'Flutters over the meadows from spring to autumn.'] },
  yellow: { n: ['노랑나비', 'Clouded yellow'], h: 'a', go: 'flutter', t: 'd', b: [0], r: 0, f: 3.4, d: ['햇볕이 드는 풀밭을 좋아합니다. 낮게, 좀처럼 쉬지 않고 납니다.', 'Loves sunny grass. It flies low and hardly ever rests.'] },
  ladybird: { n: ['칠성무당벌레', 'Seven-spot ladybird'], h: 'g', go: 'crawl', t: 'd', b: [0, 1], r: 0, f: 2.6, d: ['등에 점이 일곱 개입니다. 진딧물을 먹어 텃밭을 지켜 줍니다.', 'Seven spots on its back. It guards gardens by eating greenfly.'] },
  hopper: { n: ['메뚜기', 'Grasshopper'], h: 'g', go: 'hop', t: 'd', b: [0, 1, 4], r: 0, f: 3.4, d: ['제 몸길이의 스무 배를 뜁니다.', 'Leaps twenty times its own length.'] },
  cicada: { n: ['매미', 'Cicada'], h: 't', go: 'perch', t: 'd', b: [0, 1, 4], r: 0, f: 3.0, d: ['땅속에서 몇 해를 보내고 여름 한철을 노래합니다.', 'Spends years underground for one summer of song.'] },
  darter: { n: ['고추잠자리', 'Red darter'], h: 'a', go: 'dart', t: 'd', b: [0, 4, 5], r: 0, f: 3.6, d: ['늦여름이 되면 온몸이 붉게 물듭니다.', 'Turns red all over as summer ends.'] },
  tiger: { n: ['호랑나비', 'Asian swallowtail'], h: 'a', go: 'flutter', t: 'd', b: [0, 1], r: 1, f: 3.8, d: ['애벌레는 귤나무 잎을 먹고 자랍니다. 꽃에서 꽃으로 천천히 납니다.', 'Its caterpillars feed on citrus leaves. It drifts from flower to flower.'] },
  swallow: { n: ['제비나비', 'Black swallowtail'], h: 'a', go: 'flutter', t: 'd', b: [1, 2, 5], r: 1, f: 3.9, d: ['검은 날개가 햇빛을 받으면 푸른빛으로 빛납니다.', 'In the sun its black wings shine blue and green.'] },
  emperor: { n: ['왕잠자리', 'Emperor dragonfly'], h: 'w', go: 'dart', t: 'd', r: 2, f: 4.2, d: ['물가를 제 땅처럼 순찰합니다. 눈이 아주 밝습니다.', 'Patrols the water as if it owned it. Its eyes miss nothing.'] },
  rainbow: { n: ['모르포나비', 'Blue morpho'], h: 'a', go: 'flutter', t: 'd', r: 3, f: 4.4, d: ['날개를 펼칠 때마다 파란빛이 번쩍입니다. 본 사람이 거의 없습니다.', 'Every beat of its wings flashes blue. Hardly anyone has ever seen one.'] },
  cricket: { n: ['방울벌레', 'Bell cricket'], h: 'g', go: 'hop', t: 'n', b: [0, 1, 5], r: 1, f: 3.2, d: ['맑은 방울 소리로 밤새 웁니다. 소리를 따라가 보세요.', 'It rings through the night. Follow the sound.'] },
  firefly: { n: ['반딧불이', 'Firefly'], h: 'a', go: 'flutter', t: 'n', b: [0, 1, 2], r: 1, f: 3.2, d: ['맑은 물가의 밤을 밝힙니다. 깜빡임은 짝을 부르는 말입니다.', 'Lights up the night. Each blink is a word to its mate.'] },
  moth: { n: ['옥색긴꼬리산누에나방', 'Moon moth'], h: 'a', go: 'flutter', t: 'n', b: [1, 2, 3, 4, 5], r: 1, f: 3.6, d: ['연한 옥빛 날개에 긴 꼬리가 달렸습니다. 어른벌레는 아무것도 먹지 않습니다.', 'Pale jade wings with long tails. Once grown it never eats again.'] },
  stag: { n: ['사슴벌레', 'Stag beetle'], h: 't', go: 'perch', t: 'n', b: [0, 1, 2], r: 1, f: 2.8, d: ['참나무 진에 모입니다. 커다란 큰턱으로 힘을 겨룹니다.', 'Gathers at oak sap and wrestles with its great jaws.'] },
  rhino: { n: ['장수풍뎅이', 'Rhinoceros beetle'], h: 't', go: 'perch', t: 'n', b: [0, 1, 4], r: 2, f: 2.8, d: ['제 몸무게의 수십 배를 들어 올립니다.', 'It can lift dozens of times its own weight.'] },
  snowfly: { n: ['솜벌레', 'Woolly aphid'], h: 'a', go: 'flutter', b: [3], r: 1, f: 3.2, d: ['흰 솜을 두른 작은 벌레입니다. 이 벌레가 날면 곧 눈이 옵니다.', 'A tiny insect wrapped in white wool. When it flies, snow is near.'] },
};
// Old things in the ground, four to a set.
export const SETS = [['익룡의 화석', 'Fossil of a Pterosaur'], ['첫 인쇄소', 'The First Printing House'], ['옛 놀이방', 'The Old Playroom']];
export const RELICS = {
  r_skull: { n: ['익룡 머리뼈', 'Pterosaur skull'], g: 0, d: ['긴 부리로 물고기를 낚아챘습니다. 사람이 없던 때의 섬을 날았습니다.', 'It snatched fish with its long beak, when nobody lived on the island yet.'] }, r_ribs: { n: ['익룡 갈비뼈', 'Pterosaur ribs'], g: 0, d: ['속이 비어 있어 덩치에 비해 아주 가볍습니다.', 'Hollow, and very light for such a large beast.'] }, r_wing: { n: ['익룡 날개뼈', 'Pterosaur wing'], g: 0, d: ['날개 전체를 넷째 손가락 하나가 받쳤습니다.', 'The whole wing hung from a single, fourth finger.'] }, r_tail: { n: ['익룡 꼬리뼈', 'Pterosaur tail'], g: 0, d: ['날 때 방향을 잡던 꼬리입니다. 끝까지 온전히 남았습니다.', 'It steered with this in flight. Whole to the very tip.'] },
  r_wood: { n: ['나무 활자', 'Wooden type'], g: 1, d: ['섬의 첫 글자를 찍은 활자입니다.', 'It printed the first letter of the island.'] }, r_brass: { n: ['놋쇠 활자', 'Brass type'], g: 1, d: ['닳지 않아 아직도 또렷하게 찍힙니다.', 'Never worn down, it still prints sharp.'] }, r_ball: { n: ['잉크 방망이', 'Ink ball'], g: 1, d: ['활자에 잉크를 두드려 바르던 도구입니다.', 'Used to dab ink onto the type.'] }, r_cover: { n: ['금박 표지', 'Gilded cover'], g: 1, d: ['첫 번째 책의 표지입니다. 제목은 지워졌습니다.', 'The cover of the very first book. The title has faded.'] },
  r_bird: { n: ['태엽 새', 'Clockwork bird'], g: 2, d: ['태엽을 감으면 아직도 한 소절을 부릅니다.', 'Wind it up and it still sings one line.'] }, r_top: { n: ['팽이', 'Spinning top'], g: 2, d: ['한번 돌면 해가 질 때까지 섭니다.', 'Once spun it stands until sunset.'] }, r_marble: { n: ['유리구슬', 'Glass marble'], g: 2, d: ['들여다보면 작은 섬이 거꾸로 보입니다.', 'Look in and you see a small island, upside down.'] }, r_crown: { n: ['종이 왕관', 'Paper crown'], g: 2, d: ['누구나 한 번은 왕이었던 날의 물건입니다.', 'From the day everyone got to be king once.'] },
};
// Where goods come from, for those still missing.
export const GOODS = {
  wood: ['나무를 베면 나옵니다.', 'From any tree.'], stone: ['바위를 캐면 나옵니다.', 'From rocks.'], fiber: ['덤불과 풀, 갈대에서 뜯습니다.', 'Picked from bushes, ferns and reeds.'], paper: ['큰 나무를 벨 때 가끔 나옵니다.', 'Now and then from big trees.'], coal: ['검은 광석과 촛대에서 나옵니다.', 'From black ore and candles.'], copper: ['주황빛 광석. 돌 곡괭이가 필요합니다.', 'Orange ore. Needs a stone pickaxe.'], iron: ['잿빛 광석. 구리 곡괭이가 필요합니다.', 'Grey ore. Needs a copper pickaxe.'], silver: ['은빛 광석. 철 곡괭이가 필요합니다.', 'Silver ore. Needs an iron pickaxe.'], ink: ['먹빛 광석. 철 곡괭이가 필요합니다.', 'Ink-black ore. Needs an iron pickaxe.'], crystal: ['보랏빛 결정. 철 곡괭이가 필요합니다.', 'Violet crystals. Needs an iron pickaxe.'], star: ['별빛 광석과 운석. 먹쇠 곡괭이가 필요합니다.', 'Star ore and meteors. Needs an ink-steel pickaxe.'],
  jelly: ['잉크 방울이 떨어뜨립니다.', 'Dropped by ink blobs.'], hide: ['늑대, 멧돼지, 사슴 같은 짐승에게서 얻습니다.', 'From wolves, boars, deer and other beasts.'], feather: ['까마귀, 송골매, 부엉이에게서 얻습니다.', 'From crows, falcons and owls.'], bone: ['해골과 묘지의 뼈 무더기에서 나옵니다.', 'From skeletons and bone heaps in the graveyard.'], core: ['골렘의 가슴속에 있습니다.', 'In the chest of a golem.'],
  berry: ['들판의 딸기 덤불에서 땁니다.', 'From berry bushes in the meadows.'], honey: ['벌집을 떨어뜨리면 얻습니다.', 'Knock down a bees’ nest.'], mush: ['숲의 버섯을 땁니다.', 'Picked in the woods.'], pumpkin: ['들판과 그을린 땅에 굴러다닙니다.', 'Lies about in fields and scorched land.'], iceberry: ['하얀 여백의 얼음 덤불에서 땁니다.', 'From the ice bushes of the White Margin.'], pepper: ['그을린 땅에서 자랍니다.', 'Grows on scorched land.'], rose: ['드물게 피는 붉은 꽃입니다.', 'A red flower that seldom blooms.'], meat: ['사슴, 토끼, 멧돼지를 사냥하면 나옵니다.', 'From deer, hares and boars.'], wheat: ['밀밭과 자루에서 얻습니다.', 'From wheat and sacks.'], fish: ['낚싯대로 낚습니다.', 'Caught with a fishing rod.'],
};
export const RAR = [{ n: ['흔함', 'Common'], c: '#7a8a6a' }, { n: ['드묾', 'Uncommon'], c: '#2f86c8' }, { n: ['귀함', 'Rare'], c: '#d78a14' }, { n: ['전설', 'Legendary'], c: '#c8434a' }];
export const LAND = [['너른 들판', 'Open Meadows'], ['잉크 그늘 숲', 'Inkshade Forest'], ['묵은 책장 묘지', 'Graveyard of Old Pages'], ['하얀 여백', 'White Margin'], ['그을린 페이지', 'Scorched Pages'], ['활자의 폐허', 'Ruins of Type']];
export const WATERS = { s: ['바다', 'Sea'], r: ['강', 'River'], l: ['호수', 'Lake'] };
export const HAUNT = { a: ['공중', 'In the air'], g: ['풀밭', 'In the grass'], w: ['물가', 'By the water'], t: ['나무', 'On trees'] };
