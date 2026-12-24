// The four playable heroes. Text is [Korean, English].
// Combo steps: clip, strike = clip time of the blow, sp = playback speed, hit = seconds until the blow, end = seconds until free,
// next = when the following blow may start, m = damage multiplier.
export const HEROES = {
  rian: {
    name: ['리안', 'Rian'], title: ['종이칼 기사', 'Paper-blade Knight'], char: 'knight', weapon: 'sword', color: 0x7cc4e0, color2: 0x3570a6, height: 2.4,
    base: { hp: 130, atk: 14, def: 9, crit: 0.06 }, grow: { hp: 17, atk: 2.5, def: 1.5 }, speed: 6.6, offhand: ['g_shield_round', 'Round_Shield'], grip: '1H_Sword',
    combo: [
      { clip: '1H_Melee_Attack_Slice_Diagonal', strike: 0.4, sp: 1.7, hit: 0.13, next: 0.26, end: 0.42, m: 1.0, range: 2.7, arc: 2.3, lunge: 4.5, kb: 4, slash: { from: 1.5, to: -1.35, roll: 0.35, r1: 2.7 } },
      { clip: '1H_Melee_Attack_Slice_Horizontal', strike: 0.25, sp: 1.35, hit: 0.13, next: 0.27, end: 0.44, m: 1.05, range: 2.7, arc: 2.5, lunge: 4.5, kb: 4, slash: { from: -1.5, to: 1.4, roll: -0.12, r1: 2.7 } },
      { clip: 'Dualwield_Melee_Attack_Slice', strike: 0.68, sp: 1.9, hit: 0.15, next: 0.3, end: 0.48, m: 1.25, range: 2.8, arc: 2.6, lunge: 5, kb: 5, slash: { from: 1.7, to: -1.6, roll: -0.3, r1: 2.8 } },
      { clip: '1H_Melee_Attack_Jump_Chop', strike: 0.7, sp: 1.7, hit: 0.25, next: 0.52, end: 0.66, m: 2.1, range: 3.1, arc: 2.0, lunge: 6.5, kb: 10, heavy: 1, slash: { from: -0.5, to: 0.5, roll: 1.45, r1: 3.1 } },
    ],
    skills: {
      s1: { name: ['회오리 베기', 'Whirl Cut'], desc: ['몸을 돌리며 주위의 적을 연속으로 벱니다. 도는 동안 움직일 수 있습니다.', 'Spin and cut everything around you. You can move while spinning.'], cd: 7, icon: 'spin', lab: ['회오리', 'Whirl'] },
      s2: { name: ['방패 돌진', 'Shield Rush'], desc: ['방패를 앞세워 돌진해 적을 밀치고 기절시킵니다.', 'Rush behind your shield, shoving and stunning enemies.'], cd: 9, icon: 'rush', lab: ['방패 돌진', 'Rush'] },
      ult: { name: ['책장 가르기', 'Page Cutter'], desc: ['책장을 가르듯 일직선을 벱니다. 정예의 껍질을 무시합니다.', 'Cut one long line, as if through a page. Goes right through the shells of elites.'], icon: 'slash' },
    },
  },
  sera: {
    name: ['세라', 'Sera'], title: ['지도를 그리는 사수', 'Map-making Archer'], char: 'rogue', weapon: 'bow', color: 0x86c79b, color2: 0x2f7768, height: 2.2, ranged: 1,
    base: { hp: 100, atk: 13, def: 5, crit: 0.12 }, grow: { hp: 13, atk: 2.4, def: 1.0 }, speed: 7.0, grip: '2H_Crossbow',
    combo: [
      { clip: '2H_Ranged_Shoot', strike: 0.1, sp: 1.5, hit: 0.07, next: 0.24, end: 0.4, m: 0.78, shot: 1, kb: 2 },
      { clip: '2H_Ranged_Shoot', strike: 0.1, sp: 1.5, hit: 0.07, next: 0.24, end: 0.4, m: 0.78, shot: 1, kb: 2 },
      { clip: '2H_Ranged_Shoot', strike: 0.1, sp: 1.2, hit: 0.1, next: 0.42, end: 0.56, m: 0.72, shot: 3, spread: 0.2, kb: 4, heavy: 1 },
    ],
    skills: {
      s1: { name: ['연막 뒤집기', 'Smoke Flip'], desc: ['뒤로 뛰며 연막을 터뜨립니다. 안에 있는 적은 느려지고 당신을 놓칩니다.', 'Leap back and burst smoke. Enemies inside slow down and lose track of you.'], cd: 8, icon: 'flip', lab: ['연막 도약', 'Smoke'] },
      s2: { name: ['부채 사격', 'Fan Shot'], desc: ['부채꼴로 화살 일곱 발을 쏩니다. 적을 꿰뚫습니다.', 'Loose seven piercing bolts in a fan.'], cd: 7, icon: 'volley', lab: ['부채 사격', 'Fan Shot'] },
      ult: { name: ['화살비', 'Arrow Rain'], desc: ['넓은 곳에 화살을 비처럼 쏟아붓습니다.', 'Bury a wide area in falling arrows.'], icon: 'rain' },
    },
  },
  mori: {
    name: ['모리', 'Mori'], title: ['활자 마법사', 'Letterpress Mage'], char: 'mage', weapon: 'staff', color: 0xc055a0, color2: 0x5b1f5e, height: 2.6, ranged: 1,
    base: { hp: 92, atk: 16, def: 4, crit: 0.08 }, grow: { hp: 11, atk: 3.0, def: 0.9 }, speed: 6.3, grip: '2H_Staff',
    combo: [
      { clip: 'Spellcast_Shoot', strike: 0.2, sp: 1.5, hit: 0.13, next: 0.32, end: 0.48, m: 0.95, orb: 1, kb: 3 },
      { clip: '2H_Melee_Attack_Slice', strike: 0.37, sp: 1.7, hit: 0.14, next: 0.34, end: 0.5, m: 0.95, orb: 1, kb: 3 },
      { clip: 'Spellcast_Shoot', strike: 0.2, sp: 1.2, hit: 0.17, next: 0.5, end: 0.62, m: 1.9, orb: 1, big: 1, kb: 7, heavy: 1 },
    ],
    skills: {
      s1: { name: ['불꽃 활자', 'Burning Type'], desc: ['불타는 활자를 던져 폭발시킵니다. 맞은 적은 화상을 입습니다.', 'Hurl a burning letter block that explodes and leaves enemies burning.'], cd: 5, icon: 'fire', lab: ['불꽃', 'Fire'] },
      s2: { name: ['서리 여백', 'Frost Margin'], desc: ['주위를 하얀 여백으로 바꿔 적을 얼립니다.', 'Turn the space around you into a frozen white margin.'], cd: 11, icon: 'frost', lab: ['얼리기', 'Freeze'] },
      ult: { name: ['활자 유성', 'Falling Letters'], desc: ['거대한 금속 활자를 하늘에서 떨어뜨립니다.', 'Bring giant metal type down from the sky.'], icon: 'meteor' },
    },
  },
  bram: {
    name: ['브람', 'Bram'], title: ['산에서 온 도끼', 'Axe of the Mountains'], char: 'barbarian', weapon: 'axe', color: 0xf7ab6c, color2: 0xab3038, height: 2.5,
    base: { hp: 165, atk: 18, def: 7, crit: 0.07 }, grow: { hp: 21, atk: 3.1, def: 1.2 }, speed: 6.2, grip: '2H_Axe',
    combo: [
      { clip: '2H_Melee_Attack_Slice', strike: 0.39, sp: 1.35, hit: 0.2, next: 0.38, end: 0.56, m: 1.15, range: 3.1, arc: 2.7, lunge: 4.5, kb: 7, slash: { from: 1.7, to: -1.5, roll: 0.15, r1: 3.1 } },
      { clip: 'Dualwield_Melee_Attack_Slice', strike: 0.68, sp: 1.6, hit: 0.2, next: 0.4, end: 0.58, m: 1.25, range: 3.1, arc: 2.7, lunge: 4.5, kb: 7, slash: { from: -1.7, to: 1.6, roll: -0.2, r1: 3.1 } },
      { clip: '2H_Melee_Attack_Chop', strike: 0.78, sp: 1.7, hit: 0.28, next: 0.6, end: 0.76, m: 2.5, range: 3.3, arc: 1.9, lunge: 6, kb: 13, heavy: 1, slam: 1, slash: { from: -0.6, to: 0.6, roll: 1.45, r1: 3.4 } },
    ],
    skills: {
      s1: { name: ['지면 강타', 'Ground Slam'], desc: ['뛰어올라 땅을 내리찍습니다. 주위의 적이 떠오릅니다.', 'Leap and hammer the ground, throwing nearby enemies into the air.'], cd: 7, icon: 'quake', lab: ['땅울림', 'Quake'] },
      s2: { name: ['산의 분노', 'Mountain Rage'], desc: ['8초 동안 공격력이 오르고 때릴 때마다 체력을 회복합니다.', 'For 8 seconds hit harder and heal with every blow.'], cd: 16, icon: 'anger', lab: ['분노', 'Rage'] },
      ult: { name: ['폭풍 도끼', 'Axe Storm'], desc: ['3초 동안 도끼를 휘두르며 돌진합니다.', 'Spin through the field with your axe for 3 seconds.'], icon: 'axes' },
    },
  },
};
export const ORDER = ['rian', 'sera', 'mori', 'bram'];
export const MAX_SKILL = 5, SKCOST = [1, 1, 2, 2, 3], SKNEED = { s1: 1, s2: 2, ult: 4, tr: 3 };
export const skillMul = (lv) => 1 + (lv - 1) * 0.22;
export const skillCd = (cd, lv) => cd * (1 - (lv - 1) * 0.05);
