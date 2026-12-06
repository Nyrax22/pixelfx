import { generate, THEMES } from '../src/core/course.js';
import { makeBall } from '../src/core/physics.js';
import { playHole } from '../src/core/bot.js';
import { makeRng } from '../src/core/rng.js';
const theme = process.argv[2] || 'meadow';
const diff = +(process.argv[3] || 0.3);
for (let seed = 1; seed <= 6; seed++) {
  const t0 = Date.now();
  const c = generate(seed, theme, diff);
  const g = Date.now() - t0;
  const r = makeRng(seed);
  const res = playHole(c, makeBall, { rng: r.next });
  const res2 = playHole(c, makeBall, { rng: r.next, noiseA: 0.03, noiseP: 0.06 });
  console.log(seed, 'cells', c.list.length, 'main', c.main.length, 'walls', c.walls.length, 'obs', c.obstacles.map(o=>o.type).join(','), 'jumps', c.jumps.length, 'gen', g+'ms', 'bot', res.strokes, res.holed, 'noisy', res2.strokes, res2.holed, (Date.now()-t0)+'ms');
}
