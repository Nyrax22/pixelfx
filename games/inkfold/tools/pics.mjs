/* global BLK, DRAFTS_, HAS, FISH, BUGS, RELICS, PIC, RES, FOOD, BUILD, BASES, RECIPES, NPCIDS, HEROIDS, ENEMYIDS, START_W */
// Draws every small picture the interface needs (items, faces, heroes) with the game's own models and packs them into
// one sheet: assets/img/pics.webp + pics.json. Run after changing models, items or characters:
//   node build.mjs --dev && node tools/pics.mjs
import { writeFileSync, statSync } from 'node:fs'; import sharp from 'sharp'; import { drive } from './drive.mjs';
const d = await drive({ w: 640, h: 360, dpr: 1 });
const raw = await d.ev(async () => {
  PIC.useSheet(false); const out = {}, put = (k, s, w, h, fn) => { if (!out[k]) out[k] = { w, h, u: fn(s) }; };
  const things = new Set([...Object.values(RES), ...Object.values(FOOD)].map((r) => r.m).filter(Boolean)); for (const b of Object.values(BUILD)) things.add(b.m + (b.top ? `+${b.top}@1.06` : '')); for (const b of Object.values(BASES)) if (b.k === 'w') things.add(b.m); for (const r of RECIPES) if (r.m && !r.gear) things.add(r.m + (r.top ? `+${r.top}@1.06` : ''));
  for (const k in FISH) things.add('fish_' + k); for (const k in BUGS) things.add('bug_' + k); for (const k in RELICS) things.add(k); things.add('fish_boot');
  for (const m of things) if (HAS(m.split(/[+@]/)[0])) put('t:' + m, 2, 160, 160, (s) => PIC.thing(m, 160 * s));
  for (const M of BLK.MATS) put('t:blk:' + M.id, 2, 112, 112, (s) => PIC.thing('blk:' + M.id, 112 * s)); for (const id in DRAFTS_) put('t:draft:' + id + '/0', 2, 200, 200, (s) => PIC.thing('draft:' + id + '/0', 200 * s));
  for (const id of [...NPCIDS, ...HEROIDS]) put('f:' + id, 2, 256, 256, (s) => PIC.face(id, 256 * s)); for (const id of ENEMYIDS) put('f:' + id, 1, 192, 192, (s) => PIC.face(id, 192 * s));
  for (const [id, g] of Object.entries(START_W)) put(`b:320${id}${g}`, 2, 320, 360, (s) => PIC.body(id, [g], 320 * s, 360 * s));
  return out;
});
const W = 2048, items = Object.entries(raw).filter(([, v]) => v.u).sort((a, b) => b[1].h - a[1].h || b[1].w - a[1].w), map = {}, layers = []; let x = 0, y = 0, row = 0;
for (const [k, v] of items) { if (x + v.w > W) { x = 0; y += row + 2; row = 0; } map[k] = [x, y, v.w, v.h]; layers.push({ input: await sharp(Buffer.from(v.u.split(',')[1], 'base64')).resize(v.w, v.h, { kernel: 'lanczos3' }).png().toBuffer(), left: x, top: y }); x += v.w + 2; row = Math.max(row, v.h); }
await sharp({ create: { width: W, height: y + row, channels: 4, background: { r: 0, g: 0, b: 0, alpha: 0 } } }).composite(layers).webp({ quality: 88, alphaQuality: 92, effort: 6 }).toFile('assets/img/pics.webp');
writeFileSync('assets/img/pics.json', JSON.stringify(map)); console.log(items.length, 'pictures', W, 'x', y + row, Math.round(statSync('assets/img/pics.webp').size / 1024) + ' KB', 'empty:', Object.entries(raw).filter(([, v]) => !v.u).map(([k]) => k).join(' ') || 'none'); await d.done();
