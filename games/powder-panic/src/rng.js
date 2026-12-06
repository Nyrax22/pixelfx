// Seeded randomness so a run (and a capture) can be replayed exactly.
let state = 0x9e3779b9;
export function seed(n) { state = (n >>> 0) || 1; }
export function rand() {
  state |= 0; state = (state + 0x6d2b79f5) | 0;
  let t = Math.imul(state ^ (state >>> 15), 1 | state);
  t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
}
export const range = (a, b) => a + (b - a) * rand();
export const irange = (a, b) => Math.floor(a + (b - a + 1) * rand());
export const pick = (arr) => arr[Math.floor(rand() * arr.length)];
export const chance = (p) => rand() < p;

// A separate stream for cosmetic particles so they never shift the world layout.
let fxState = 12345;
export function fxRand() {
  fxState = (fxState * 1664525 + 1013904223) >>> 0;
  return fxState / 4294967296;
}
export function fxSeed(n) { fxState = n >>> 0; }
