// Drawing by numbers: smooth outlines, soft light and small helpers for the pictures of wings and fish (tools/plates.mjs).
export const { sin, cos, abs, min, max, hypot, PI, floor, sqrt, atan2 } = Math;
export const n1 = (v) => (+v).toFixed(2), lerp = (a, b, t) => a + (b - a) * t, mix2 = (a, b, t) => [lerp(a[0], b[0], t), lerp(a[1], b[1], t)], cl = (v) => max(0, min(1, v));
export const rnd = (s) => { let a = (s * 2654435761) >>> 0; return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
const cr = (a, b, c, d, f) => b + 0.5 * f * (c - a + f * (2 * a - 5 * b + 4 * c - d + f * (3 * (b - c) + d - a)));
// A smooth line through values at even steps, and through points (closed or open), n steps from one to the next.
export const curve = (v, t) => { const m = v.length - 1, x = cl(t) * m, i = min(m - 1, floor(x)), f = x - i; return cr(v[max(0, i - 1)], v[i], v[i + 1], v[min(m, i + 2)], f); };
export const line = (P, n = 10) => { const o = []; for (let i = 0; i < P.length - 1; i++) for (let k = 0; k < n; k++) o.push([0, 1].map((c) => cr(P[max(0, i - 1)][c], P[i][c], P[i + 1][c], P[min(P.length - 1, i + 2)][c], k / n))); o.push(P[P.length - 1]); return o; };
export const ring = (P, n = 12) => { const o = [], m = P.length; for (let i = 0; i < m; i++) for (let k = 0; k < n; k++) o.push([0, 1].map((c) => cr(P[(i + m - 1) % m][c], P[i][c], P[(i + 1) % m][c], P[(i + 2) % m][c], k / n))); return o; };
export const d = (P, shut = true) => 'M' + P.map((p) => n1(p[0]) + ',' + n1(p[1])).join('L') + (shut ? 'Z' : '');
export const el = (tag, a = {}, kids = '') => `<${tag}${Object.entries(a).filter(([, v]) => v !== undefined).map(([k, v]) => ` ${k}="${typeof v === 'number' ? n1(v) : v}"`).join('')}${kids ? `>${kids}</${tag}>` : '/>'}`;
export const path = (P, a = {}, shut = true) => el('path', { d: typeof P === 'string' ? P : d(P, shut), ...a });
export const stroke = (P, w, c, o = 1, a = {}) => path(P, { fill: 'none', stroke: c, 'stroke-width': w, 'stroke-opacity': o, 'stroke-linecap': 'round', 'stroke-linejoin': 'round', ...a }, false);
export const dot = (x, y, rx, ry, c, o = 1, turn = 0, a = {}) => el('ellipse', { cx: x, cy: y, rx, ry, fill: c, 'fill-opacity': o, transform: turn ? `rotate(${n1(turn * 57.2958)} ${n1(x)} ${n1(y)})` : undefined, ...a });
let ID = 0; export const id = (p = 'i') => p + ++ID;
export const defs = { list: [] }; const def = (s) => { defs.list.push(s); };
export const lin = (x1, y1, x2, y2, stops) => { const i = id('g'); def(el('linearGradient', { id: i, gradientUnits: 'userSpaceOnUse', x1, y1, x2, y2 }, stops.map(([o, c, a = 1]) => el('stop', { offset: o, 'stop-color': c, 'stop-opacity': a })).join(''))); return `url(#${i})`; };
export const rad = (cx, cy, r, stops) => { const i = id('r'); def(el('radialGradient', { id: i, gradientUnits: 'userSpaceOnUse', cx, cy, r }, stops.map(([o, c, a = 1]) => el('stop', { offset: o, 'stop-color': c, 'stop-opacity': a })).join(''))); return `url(#${i})`; };
export const blur = (s) => { const i = id('b'); def(`<filter id="${i}" x="-40%" y="-40%" width="180%" height="180%"><feGaussianBlur stdDeviation="${s}"/></filter>`); return `url(#${i})`; };
export const clip = (P, inner) => { const i = id('c'); def(`<clipPath id="${i}"><path d="${typeof P === 'string' ? P : d(P)}"/></clipPath>`); return `<g clip-path="url(#${i})">${inner}</g>`; };
export const svg = (inner, S) => { const s = `<svg xmlns="http://www.w3.org/2000/svg" width="${S}" height="${S}" viewBox="0 0 256 256"><defs>${defs.list.join('')}</defs>${inner}</svg>`; defs.list = []; ID = 0; return s; };
