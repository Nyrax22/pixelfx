import { generate, THEMES } from '../src/core/course.js';
import { CAREER } from '../src/data/holes.js';
CAREER.forEach((w, wi) => w.forEach((h, hi) => {
  const c = generate(h.s, THEMES[wi], h.d);
  const surf = {}; c.list.forEach((x) => { surf[x.surf] = (surf[x.surf] || 0) + 1; });
  console.log(wi, hi, 'par', h.p, 'len', c.main.length, 'obs', c.obstacles.map((o) => o.type).join(','), 'haz', c.list.filter((x) => x.hazard).length, 'jumps', c.jumps.length, 'open', c.list.some((x) => x.open.some(Boolean) && !c.jumps.length), 'slopes', c.list.filter((x) => x.slope >= 0).length, JSON.stringify(surf));
}));
