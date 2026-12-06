// The mountain: a winding valley that falls away forever.
// Track space: s = metres downhill, x = metres from the centre line.
export const GRADE = 0.3;
export const HALF_W = 12;      // playable half width
export const EDGE = 46;        // terrain half width

export function centerX(s) {
  return 22 * Math.sin(s * 0.0042) + 10 * Math.sin(s * 0.0105 + 1.3);
}
export function centerDX(s) {
  return 22 * 0.0042 * Math.cos(s * 0.0042) + 10 * 0.0105 * Math.cos(s * 0.0105 + 1.3);
}
// Gentle rolling bumps in the snow.
export function bump(s, x) {
  return 0.45 * Math.sin(s * 0.06 + x * 0.12) * Math.cos(s * 0.023 - x * 0.07)
       + 0.25 * Math.sin(s * 0.13 + 2.0 + x * 0.3);
}
// Valley walls.
export function bank(x) {
  const a = Math.abs(x) - (HALF_W + 1);
  if (a <= 0) return 0;
  return a * a * 0.09 + a * 0.35 + (a > 10 ? (a - 10) * (a - 10) * 0.05 : 0);
}
export function groundRel(s, x) { return bump(s, x) + bank(x); }
export function baseY(s) { return -s * GRADE; }
export function heightAt(s, x) { return baseY(s) + groundRel(s, x); }

// The safe line: obstacles are never placed on it, coins trace it.
export function pathX(s) {
  return 6.5 * Math.sin(s * 0.019 + 1.0) + 2.6 * Math.sin(s * 0.037 + 2.0);
}

export function toWorld(s, x, hRel, out) {
  out.x = centerX(s) + x;
  out.y = baseY(s) + hRel;
  out.z = -s;
  return out;
}
