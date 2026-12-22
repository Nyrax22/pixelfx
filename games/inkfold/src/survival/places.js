// How each kind of place is drawn. A drawing runs once for every chunk it touches; m keeps only what falls inside.
export const PLACE = {
  start(m, p) { m.holds.push([p.x, p.z, p.r * 0.8]); },
};
