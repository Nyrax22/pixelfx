// Paints the pictures that insects' wings and the sides of fish wear, after the real animals, into assets/img/plates.webp.
// Which picture stands where is fixed by the list PLATES in src/gfx/surface.js.   node tools/plates.mjs [preview.png]
import sharp from 'sharp';
import { PLATES, ACROSS, DOWN } from '../src/gfx/surface.js';
import { svg } from './plates/pen.mjs'; import { WINGS } from './plates/wings.mjs'; import { FISHES } from './plates/fish.mjs';
import { noise } from './kit.mjs';

const C = 256, OUT = new URL('../assets/img/plates.webp', import.meta.url).pathname, ALL = { ...WINGS, ...FISHES }, W = ACROSS * C, H = DOWN * C, sheet = new Uint8Array(W * H * 4);
const one = async (name, i) => {
  if (!ALL[name]) return; const { data: a } = await sharp(Buffer.from(svg(ALL[name](), C * 3))).ensureAlpha().resize(C, C, { kernel: 'lanczos3' }).raw().toBuffer({ resolveWithObject: true }), f = new Float32Array(C * C * 4);
  for (let y = 0; y < C; y++) for (let x = 0; x < C; x++) { const o = (y * C + x) * 4, g = 1 + noise(x * 0.09, y * 0.09, i) * 0.05 + noise(x * 0.45, y * 0.45, i + 40) * 0.07; for (let c = 0; c < 3; c++) f[o + c] = a[o + c] * g; f[o + 3] = a[o + 3]; } // a breath of paint
  let seen = new Uint8Array(C * C); for (let k = 0; k < C * C; k++) seen[k] = f[k * 4 + 3] > 24 ? 1 : 0; // the colour of the edge runs on under what is cut away
  for (let r = 0; r < 12; r++) { const nx = seen.slice(); for (let y = 0; y < C; y++) for (let x = 0; x < C; x++) { const k = y * C + x; if (seen[k]) continue; let n = 0; const s = [0, 0, 0]; for (let v = -1; v < 2; v++) for (let u = -1; u < 2; u++) { const p = x + u, q = y + v; if (p < 0 || q < 0 || p >= C || q >= C || !seen[q * C + p]) continue; n++; for (let c = 0; c < 3; c++) s[c] += f[(q * C + p) * 4 + c]; } if (n) { for (let c = 0; c < 3; c++) f[k * 4 + c] = s[c] / n; nx[k] = 1; } } seen = nx; }
  const X = (i % ACROSS) * C, Y = Math.floor(i / ACROSS) * C; for (let y = 0; y < C; y++) for (let x = 0; x < C; x++) for (let c = 0; c < 4; c++) sheet[((Y + y) * W + X + x) * 4 + c] = Math.max(0, Math.min(255, Math.round(f[(y * C + x) * 4 + c])));
};
await Promise.all(PLATES.map(one)); const raw = { raw: { width: W, height: H, channels: 4 } };
const r = await sharp(sheet, raw).webp({ quality: 88, alphaQuality: 92, exact: true, effort: 5 }).toFile(OUT); console.log('plates', W + 'x' + H, (r.size / 1024).toFixed(0) + ' KB');
if (process.argv[2]) await sharp({ create: { width: W, height: H, channels: 4, background: '#8a9a78' } }).composite([{ input: Buffer.from(sheet), ...raw }]).png().toFile(process.argv[2]);
