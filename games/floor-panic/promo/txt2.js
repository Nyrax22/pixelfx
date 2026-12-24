// words of video 2
const T = {
  hold: [['HOLD THE', 's', 15], ['TRIGGER.', 's', 15]], good: [['FEELS GOOD,', 's', 13], ['RIGHT?', 's', 15]], loud: [['BUT YOU ARE', 's', 13], ['LOUD.', 'n', 16]],
  hear: [['THEY CAN', 's', 15], ['HEAR YOU.', 'n', 15]], too: [['TOO LOUD!', 'n', 17]], turned: [['YOU', 'n', 15], ['TURNED.', 'n', 15]], again: [['TRY AGAIN.', 's', 16]],
  one: [['ONE SHOT.', 's', 17]], zom: [['ONE ZOMBIE.', 's', 15]], shh: [['SHHH.', 's', 18]], uhoh: [['UH-OH.', 's', 18]], step: [["DON'T STEP", 's', 14], ['ON THEM.', 's', 14]], crunch: [['CRUNCH.', 'n', 20]],
  z3: [['Z', 's', 5]], z2: [['Z', 's', 4]], z1: [['Z', 's', 3]], rew: [['<<', 'n', 16]],
};
for (const p of [6, 11, 17, 24, 31, 39, 47, 56, 64, 73, 81, 88, 94, 98, 99, 100]) T['p' + p] = [['INFECTED', 's', 13], [p + '%', 'n', 17]];
module.exports = T;
