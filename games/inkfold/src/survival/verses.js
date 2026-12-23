// Verses: lines found in chests, won at totems and chosen every dawn. They stack, and they last for the whole run.
// r: 0 plain, 1 fine, 2 gilded. f(s, n) changes the hero's numbers for n copies. max: how many still help.
export const VR = [{ n: ['글귀', 'Verse'], c: '#8a7a68', x: 0xf3e4c4, w: 68 }, { n: ['멋진 글귀', 'Fine verse'], c: '#2f86c8', x: 0x6ac0ff, w: 26 }, { n: ['금박 글귀', 'Gilded verse'], c: '#d78a14', x: 0xffc23a, w: 6 }];
const V = (r, ic, n, d, o) => ({ r, ic, n, d, ...o });
export const VERSES = {
  /* plain */
  edge: V(0, 'sword', ['날 선 종이', 'Paper Edge'], ['공격력 +10%', 'Attack +10%'], { f: (s, n) => { s.atk *= 1 + 0.1 * n; } }),
  cover: V(0, 'heart', ['두꺼운 표지', 'Thick Cover'], ['최대 체력 +12%', 'Max health +12%'], { f: (s, n) => { s.hp = Math.round(s.hp * (1 + 0.12 * n)); } }),
  card: V(0, 'shield', ['겹친 골판지', 'Layered Card'], ['방어력 +15%', 'Defence +15%'], { f: (s, n) => { s.def *= 1 + 0.15 * n; } }),
  under: V(0, 'star', ['붉은 밑줄', 'Red Underline'], ['치명타 확률 +5%', 'Critical chance +5%'], { f: (s, n) => { s.crit += 0.05 * n; } }),
  light: V(0, 'boot', ['가벼운 걸음', 'Light Steps'], ['이동 속도 +5%', 'Move 5% faster'], { max: 8, f: (s, n) => { s.spd += 0.05 * Math.min(8, n); } }),
  hurry: V(0, 'edge', ['재촉하는 문장', 'Hurrying Sentence'], ['공격 속도 +7%', 'Attack 7% faster'], { max: 9, f: (s, n) => { s.aspd = (s.aspd || 0) + 0.07 * Math.min(9, n); } }),
  quick: V(0, 'clock', ['빨리 넘긴 책장', 'Quick Pages'], ['기술 대기 시간 -6%', 'Skills recharge 6% sooner'], { max: 7, f: (s, n) => { s.cdr = Math.min(0.62, s.cdr + 0.06 * n); } }),
  brim: V(0, 'ink', ['넘치는 잉크병', 'Brimming Inkwell'], ['필살 게이지가 12% 빨리 찹니다.', 'The finisher charges 12% faster.'], { f: (s, n) => { s.ultRe += 0.12 * n; } }),
  flat: V(0, 'slam', ['떨어지는 문진', 'Falling Paperweight'], ['내려찍기 피해 +20%', 'Slams hit 20% harder'], { f: (s, n) => { s.slam += 0.2 * n; } }),
  tall: V(0, 'crown', ['우뚝 선 용기', 'Standing Courage'], ['정예와 우두머리, 수호자에게 주는 피해 +16%', 'Deal 16% more to elites, chiefs and guardians'], { f: (s, n) => { s.giant += 0.16 * n; } }),
  nimble: V(0, 'dodge', ['재빠른 발끝', 'Nimble Toes'], ['다시 회피할 때까지 8% 덜 기다립니다.', 'Dodge again 8% sooner'], { max: 6, f: (s, n) => { s.dodge = 0.08 * Math.min(6, n); } }),
  crumbs: V(0, 'tea', ['부스러기 없는 식탁', 'No Crumbs Left'], ['배가 15% 천천히 꺼집니다.', 'You grow hungry 15% slower.'], { max: 5, f: (s, n) => { s.hung = 1 - (1 - (s.hung || 0)) * 0.85 ** n; } }),
  hand: V(0, 'hand', ['굳은살 박인 손', 'Calloused Hands'], ['채집 힘 +25%', 'Gather with 25% more force'], { f: (s, n) => { s.work = (s.work || 0) + 0.25 * n; } }),
  gilt: V(0, 'gold', ['금박 가장자리', 'Gilded Edges'], ['금화를 20% 더 얻습니다.', 'Find 20% more gold.'], { f: (s, n) => { s.gold += 0.2 * n; } }),
  blanket: V(0, 'gem', ['이불 덮은 밤', 'A Night Under Blankets'], ['체력이 늘 조금씩 찹니다.', 'Health trickles back all the time.'], { f: (s, n) => { s.regen = (s.regen || 0) + 0.0022 * n; } }),
  /* fine */
  bang: V(1, 'burst', ['느낌표', 'Exclamation Mark'], ['치명타 피해 +25%', 'Critical damage +25%'], { f: (s, n) => { s.critDmg += 0.25 * n; } }),
  spread: V(1, 'drop', ['번지는 잉크', 'Spreading Ink'], ['준 피해의 1.5%만큼 체력을 되찾습니다.', 'Recover 1.5% of the damage you deal.'], { max: 6, f: (s, n) => { s.leech += 0.015 * Math.min(6, n); } }),
  thorn: V(1, 'crown', ['가시 돋친 제본', 'Thorn Binding'], ['맞으면 주위의 적에게 받은 피해를 크게 돌려줍니다.', 'When hit, hurt everything around you far worse.'], { max: 1, f: (s) => { s.pow.thorn = 1; } }),
  bleed: V(1, 'fire', ['번진 자국', 'Smudge'], ['치명타가 적을 3초 동안 태웁니다.', 'Critical hits burn for 3 s.'], { max: 1, f: (s) => { s.pow.bleed = 1; } }),
  run: V(1, 'swap', ['이어지는 쪽', 'Run-on Page'], ['마지막 콤보 공격이 충격파를 날립니다.', 'The last blow of a combo throws a shockwave.'], { max: 1, f: (s) => { s.pow.chain = 1; } }),
  press: V(1, 'stamp', ['꾹 누르기', 'Firm Press'], ['내려찍으면 주위의 적이 1.5초 동안 굳습니다.', 'A slam stuns everything near for 1.5 s.'], { max: 1, f: (s) => { s.pow.press = 1; } }),
  popup: V(1, 'quake', ['튀어나오는 그림', 'Pop-up Picture'], ['내려찍은 자리가 한 번 더 크게 터집니다.', 'Where you slam down, a second blast goes off.'], { max: 1, f: (s) => { s.pow.boom = 1; } }),
  crease: V(1, 'jump', ['깊은 발자국', 'Deep Footprint'], ['뛰었다 내려설 때마다 주위에 공격력의 70% 피해', 'Every landing from a jump deals 70% of attack around you'], { f: (s, n) => { s.crease = 0.7 * n; } }),
  shade: V(1, 'cloak', ['줄 사이의 그림자', 'Shadow Between the Lines'], ['나를 못 본 적을 치는 기습이 60% 더 아픕니다.', 'Ambushes on foes that have not noticed you hurt 60% more.'], { f: (s, n) => { s.ambush = (s.ambush || 0) + 0.6 * n; } }),
  doll: V(1, 'burst', ['폭죽 인형', 'Firecracker Doll'], ['회피한 자리에 종이 인형이 남아 잠시 뒤 크게 터집니다.', 'Every dodge leaves a paper doll behind that soon blows up.'], { max: 4, f: (s, n) => { s.doll = 1.3 + 0.7 * (Math.min(4, n) - 1); } }),
  twice: V(1, 'bag', ['두 번 적은 목록', 'A List Written Twice'], ['재료를 20% 확률로 두 배로 얻습니다.', '20% chance to gather double.'], { max: 4, f: (s, n) => { s.twice = 1 - 0.8 ** Math.min(4, n); } }),
  mason: V(1, 'anvil', ['벽돌공의 메모', "Mason's Note"], ['세운 시설이 두 배 튼튼하고, 쇠뇌탑이 35% 강해집니다.', 'What you build is twice as tough, and posts hit 35% harder.'], { f: (s, n) => { s.mason = (s.mason || 0) + n; } }),
  stop: V(1, 'check', ['마침표', 'Full Stop'], ['적을 쓰러뜨리면 체력을 3% 되찾습니다.', 'Every kill restores 3% health.'], { max: 4, f: (s, n) => { s.mend = 0.03 * Math.min(4, n); } }),
  orbit: V(1, 'scroll', ['맴도는 쪽지', 'Circling Notes'], ['쪽지가 몸 둘레를 돌며 닿는 적을 벱니다.', 'Notes circle you and cut whatever they touch.'], { max: 5, f: (s, n) => { s.orbit = Math.min(5, n); } }),
  pals: V(1, 'party', ['함께 읽는 밤', 'Reading Together'], ['동료의 공격이 30% 강해집니다. 혼자일 때는 내 공격력 +8%', 'Companions hit 30% harder. Alone, your own attack +8%'], { f: (s, n) => { s.pals = (s.pals || 0) + 0.3 * n; } }),
  flip: V(1, 'lens', ['느린 책장 넘김', 'Slow Page-turn'], ['완벽 회피가 쉬워집니다.', 'Perfect dodges are easier to time.'], { max: 4, f: (s, n) => { s.window += 0.06 * Math.min(4, n); } }),
  climax: V(1, 'medal', ['절정의 한 줄', 'A Climactic Line'], ['필살 게이지가 저절로 찹니다.', 'The finisher charges by itself.'], { max: 5, f: (s, n) => { s.ultre = 0.8 * Math.min(5, n); } }),
  feast: V(1, 'tea', ['맛있는 문장', 'A Tasty Phrase'], ['음식의 회복량과 효과 시간이 30% 늘어납니다.', 'Food heals 30% more and its strength lasts 30% longer.'], { f: (s, n) => { s.cook = (s.cook || 0) + 0.3 * n; } }),
  /* gilded */
  second: V(2, 'wing', ['다음 장', 'Next Page'], ['쓰러질 때 체력 40%로 다시 일어섭니다. (90초마다)', 'Get back up with 40% health instead of falling. (every 90 s)'], { max: 1, f: (s) => { s.pow.second = 1; } }),
  bolt: V(2, 'bolt', ['번개 치는 밤', 'It Was a Stormy Night'], ['치명타가 번개가 되어 가까운 적 셋에게 튑니다.', 'Critical hits leap as lightning to three foes nearby.'], { f: (s, n) => { s.bolt = 0.5 + 0.35 * (n - 1) + 0.15; } }),
  type: V(2, 'meteor', ['떨어지는 활자', 'Falling Type'], ['열두 번째 공격마다 활자가 떨어져 크게 터집니다.', 'Every twelfth hit drops a block of type that bursts.'], { f: (s, n) => { s.type = 2.6 + 1.6 * (n - 1); } }),
  echo: V(2, 'sound', ['메아리', 'Echo'], ['공격이 25% 확률로 한 번 더 울립니다.', '25% of your hits land a second time.'], { max: 4, f: (s, n) => { s.echo = 1 - 0.75 ** Math.min(4, n); } }),
  capital: V(2, 'crown', ['대문자', 'Capital Letter'], ['공격력 +25%, 최대 체력 +20%', 'Attack +25%, max health +20%'], { f: (s, n) => { s.atk *= 1 + 0.25 * n; s.hp = Math.round(s.hp * (1 + 0.2 * n)); } }),
  thin: V(2, 'edge', ['얇디얇은 종이', 'Thinnest Paper'], ['공격력 +60%, 최대 체력 -25%', 'Attack +60%, max health -25%'], { max: 3, f: (s, n) => { s.atk *= 1 + 0.6 * Math.min(3, n); s.hp = Math.round(s.hp * 0.75 ** Math.min(3, n)); } }),
  last: V(2, 'skull', ['마지막 문단', 'The Last Paragraph'], ['체력이 낮을수록 강해집니다. (최대 +70%)', 'The lower your health, the harder you hit. (up to +70%)'], { f: (s, n) => { s.last = 0.7 * n; } }),
  refund: V(2, 'ink', ['여백의 미', 'White Space'], ['완벽 회피를 하면 필살 게이지가 12% 찹니다.', 'A perfect dodge fills 12% of your finisher.'], { max: 1, f: (s) => { s.pow.refund = 1; } }),
  greed: V(2, 'gold', ['황금 욕심', 'Gilt Greed'], ['금화를 40% 더 얻고, 주울 때마다 체력이 1% 찹니다.', 'Find 40% more gold; picking it up heals 1%.'], { max: 3, f: (s, n) => { s.gold += 0.4 * n; s.pow.greed = 1; } }),
  ghost: V(2, 'eye', ['없는 쪽', 'The Missing Page'], ['맞을 때 18% 확률로 피해가 사라집니다.', '18% of blows pass right through you.'], { max: 3, f: (s, n) => { s.ghost = 1 - 0.82 ** Math.min(3, n); } }),
};
export const MORE = ['bolt', 'type', 'echo', 'ghost']; // appear only once the library has found them
// n different verses. luck shifts towards the better kinds, least: lowest kind allowed.
export function rollVerses(n, { luck = 0, least = 0, own = {}, shut = [], r = Math.random } = {}) {
  const out = []; for (let q = 0; q < 200 && out.length < n; q++) { const w = VR.map((v, i) => (i < least ? 0 : v.w * (1 + luck * i * 0.9))); let x = r() * w.reduce((a, b) => a + b), k = 0; for (; k < 2; k++) { x -= w[k]; if (x <= 0) break; } const l = Object.keys(VERSES).filter((v) => VERSES[v].r === k && !out.includes(v) && !shut.includes(v) && !(VERSES[v].max && (own[v] || 0) >= VERSES[v].max)); if (l.length) out.push(l[Math.floor(r() * l.length)]); } return out;
}
