// Feats: things to have done, in steps, each worth a few ink crystals. (The goals of a run are in survival/goals.js.)
export const ACHS = [
  { id: 'kill', n: ['책장 청소', 'Page Cleaner'], d: ['적을 물리치세요.', 'Defeat foes.'], max: [50, 300, 1000], v: (S) => S.st.kills },
  { id: 'dodge', n: ['종이 한 장 차이', 'By a Paper\'s Breadth'], d: ['공격이 닿는 순간 회피하거나 푸른 공격을 뛰어넘으세요.', 'Dodge at the last moment, or jump over a blue attack.'], max: [5, 40, 150], v: (S) => S.st.perfect },
  { id: 'slam', n: ['쿵!', 'Thud!'], d: ['공중에서 내려찍으세요.', 'Slam down from the air.'], max: [20, 200, 800], v: (S) => S.st.slams || 0 },
  { id: 'splash', n: ['풍덩!', 'Splash!'], d: ['적을 물에 빠뜨리세요.', 'Knock foes into the water.'], max: [3, 20, 60], v: (S) => S.st.splash || 0 },
  { id: 'chest', n: ['보물 표시', 'X Marks the Spot'], d: ['상자를 여세요.', 'Open chests.'], max: [5, 18, 36], v: (S) => S.st.chests },
  { id: 'lvl', n: ['두꺼워지는 책', 'A Thicker Book'], d: ['레벨을 올리세요.', 'Gain levels.'], max: [10, 20, 30], v: (S) => S.lvl },
  { id: 'enh', n: ['모루의 단골', 'Regular at the Anvil'], d: ['장비를 강화하세요.', 'Enhance gear.'], max: [3, 15, 50], v: (S) => S.st.enh },
  { id: 'gear', n: ['빛나는 표지', 'A Shining Cover'], d: ['영웅 등급 이상의 장비를 얻으세요.', 'Obtain epic or better gear.'], max: [1, 5, 15], v: (S) => S.st.epic || 0 },
  { id: 'beast', n: ['몬스터 연구가', 'Student of Monsters'], d: ['서로 다른 적을 도감에 기록하세요.', 'Record different foes in the guide.'], max: [8, 18, 28], v: (S) => Object.keys(S.beast).length },
  { id: 'ult', n: ['필살!', 'Finisher'], d: ['필살기를 쓰세요.', 'Use ultimates.'], max: [5, 40, 150], v: (S) => S.st.ults },
  { id: 'gold', n: ['금화 소리', 'The Sound of Gold'], d: ['금화를 모으세요.', 'Earn gold.'], max: [2000, 20000, 100000], v: (S) => S.st.gold },
  { id: 'nohit', n: ['구김 하나 없이', 'Not a Crease'], d: ['한 번도 맞지 않고 수호자를 이기세요.', 'Beat a guardian without being hit.'], max: [1], v: (S) => S.st.nohit || 0 },
];
const COUNTS = new Set(['kill', 'chest', 'item', 'splash', 'enhance', 'slam', 'perfect', 'skill']);
export class Quests {
  constructor(g) { this.g = g; this.need = false; g.quests = this; }
  track(k) { if (COUNTS.has(k)) this.need = true; this.check(); }
  check() {
    const g = this.g, S = g.S; if (!this.need || !S || g.mode !== 'play') return; this.need = false;
    for (const a of ACHS) { const lv = S.ach[a.id] || 0; if (lv < a.max.length && a.v(S) >= a.max[lv]) { S.ach[a.id] = lv + 1; const gem = 2 + lv * 2; S.gem += gem; g.toast([`업적 달성: ${a.n[0]} (잉크 결정 +${gem})`, `Feat: ${a.n[1]} (ink crystal +${gem})`], 'medal'); g.sfx('rare'); } }
  }
  achs() { const S = this.g.S; return ACHS.map((a) => { const lv = Math.min(S.ach[a.id] || 0, a.max.length - 1), done = (S.ach[a.id] || 0) >= a.max.length; return { ...a, v: a.v(S), max: a.max[lv], done }; }); }
  tracked() { return null; }
  target() { return null; }
}
