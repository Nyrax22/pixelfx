// Which painted surface a face of a model gets (assets/img/detail.webp, painted by tools/detail.mjs). Read by the model packer
// and by the models that are made while the game runs.
export const LAYERS = ['plain', 'wood', 'plank', 'bark', 'rock', 'masonry', 'stone', 'metal', 'cloth', 'leather', 'leaves', 'needles', 'straw', 'paper', 'scales', 'fur', 'dirt', 'skin', 'tiles', 'leaf'];
export const CARDS = ['bunch_a', 'bunch_b', 'bunch_c', 'twig', 'tuft'], CARD = 20; // from here on leaves cut out of nothing, with corners instead of a place on the model
// Skins of living things. They have no grain, so their numbers begin where those of the painted pictures (below) end.
export const HIDES = ['warts', 'blots', 'shell', 'bristle', 'snake', 'wing', 'hide'], HIDE = 32, isHide = (l) => (l & 31) > 24 && (l & 31) - 25 + 7 * (l >> 5) >= HIDE;
export const LAY = Object.fromEntries([...LAYERS.map((n, i) => [n, i]), ...CARDS.map((n, i) => [n, CARD + i]), ...HIDES.map((n, i) => [n, 25 + ((HIDE + i) % 7) + 32 * Math.floor((HIDE + i) / 7)])]);
// Painted pictures in full colour (assets/img/plates.webp, painted by tools/plates.mjs): wings and the sides of fish. Eight in a row.
export const PLATES = ['w_white', 'w_yellow', 'w_tiger', 'w_swallow', 'w_morpho', 'w_moth', 'w_darter', 'w_emperor', 'w_cicada', 'w_snowfly', 'w_beetle', 'w_firefly', 'w_ladybird', 'w_hopper', 'w_cricket', 'w_spare', 'x_carp', 'x_minnow', 'x_trout', 'x_koi', 'x_catfish', 'x_smelt', 'x_gold', 'x_mackerel', 'x_flounder', 'x_puffer', 'x_flying', 'x_seahorse', 'x_squid', 'x_jelly', 'x_sail', 'x_cray'], PLATE = 25, ACROSS = 8, DOWN = Math.ceil(PLATES.length / ACROSS);
// Surface number of a picture: the numbers from 25 to 31, seven for each direction of the grain, which pictures do not need.
export const plateLay = (name) => { const i = PLATES.indexOf(name); if (i < 0) throw new Error('no plate ' + name); return PLATE + (i % 7) + 32 * Math.floor(i / 7); };
const GRAIN = new Set([LAY.wood, LAY.plank, LAY.bark, LAY.straw, LAY.fur, LAY.needles]); // these run along a direction

export const hsv = (r, g, b) => { const mx = Math.max(r, g, b), mn = Math.min(r, g, b), d = mx - mn; let h = 0; if (d) h = mx === r ? ((g - b) / d) % 6 : mx === g ? (b - r) / d + 2 : (r - g) / d + 4; return [(h * 60 + 360) % 360, mx ? d / mx : 0, mx / 255]; };
// From the colour alone: grey is stone or metal, brown is wood, strong colours are cloth.
export function guess(r, g, b, flag = 0, { grey = 'stone', brown = 'wood', pale = 'paper', strong = 'cloth', leaf = 'leaves', gold = 'metal' } = {}) {
  if (flag > 140) return LAY.plain; if (flag > 24) return LAY[leaf]; const [h, s, v] = hsv(r, g, b);
  if (s < 0.17) return v > 0.82 ? LAY[pale] : LAY[grey]; if (h >= 36 && h < 58 && s > 0.5 && v > 0.78) return LAY[gold]; if (h >= 8 && h < 48 && s < 0.78) return v > 0.84 && s < 0.4 ? LAY[pale] : LAY[brown]; if (h > 200 && h < 270 && s < 0.3) return LAY[grey]; return LAY[strong];
}
// Finds the pieces a model is made of (faces that hang together) and the direction each piece is longest in: 0 up, 1 along x, 2 along z.
// lay: surface of every triangle. Returns one byte per triangle, surface + 32 * direction.
export function grain(pos, idx, lay) {
  const n = pos.length / 3, up = new Int32Array(n), key = new Map(); for (let i = 0; i < n; i++) { const k = Math.round(pos[i * 3] * 500) + ',' + Math.round(pos[i * 3 + 1] * 500) + ',' + Math.round(pos[i * 3 + 2] * 500); let j = key.get(k); if (j === undefined) key.set(k, (j = i)); up[i] = j; }
  const root = (i) => { while (up[i] !== i) i = up[i] = up[up[i]]; return i; }, T = idx.length / 3, box = new Map(), out = new Uint8Array(T);
  for (let t = 0; t < T; t++) { const a = root(idx[t * 3]), b = root(idx[t * 3 + 1]), c = root(idx[t * 3 + 2]); up[b] = a; up[root(c)] = a; }
  for (let i = 0; i < n; i++) { const r = root(i); let q = box.get(r); if (!q) box.set(r, (q = [1e9, 1e9, 1e9, -1e9, -1e9, -1e9])); for (let k = 0; k < 3; k++) { const v = pos[i * 3 + k]; if (v < q[k]) q[k] = v; if (v > q[k + 3]) q[k + 3] = v; } }
  for (let t = 0; t < T; t++) { let l = lay[t], d = 0; if (GRAIN.has(l & 31) && l < 32) { const q = box.get(root(idx[t * 3])), s = [q[3] - q[0], q[4] - q[1], q[5] - q[2]]; d = s[0] > s[1] * 1.1 && s[0] >= s[2] ? 1 : s[2] > s[1] * 1.1 && s[2] > s[0] ? 2 : 0; if (l === LAY.wood) { const a = [...s].sort((x, y) => y - x); if (a[1] > 1.1) l = LAY.plank; } } out[t] = l | (d << 5); }
  return out;
}

// Colours of the source models are loud. Wood turns towards oak, everything else loses some of its strength, so that models, blocks and ground belong together.
export function calm(r, g, b, lay) {
  let [h, s, v] = hsv(r, g, b); if (lay === LAY.wood || lay === LAY.plank || lay === LAY.bark) { if (h < 60 || h > 340) { const d = h > 340 ? h - 360 : h; h = d + (29 - d) * 0.62; s *= 0.74; v *= 0.97; } } else { s *= 1 - 0.34 * s; if (s > 0.45) v *= 0.95; }
  h = ((h % 360) + 360) % 360; const c = v * s, x = c * (1 - Math.abs(((h / 60) % 2) - 1)), m = v - c, q = h < 60 ? [c, x, 0] : h < 120 ? [x, c, 0] : h < 180 ? [0, c, x] : h < 240 ? [0, x, c] : h < 300 ? [x, 0, c] : [c, 0, x]; return q.map((a) => Math.round((a + m) * 255));
}
