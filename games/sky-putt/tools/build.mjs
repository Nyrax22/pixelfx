// Bundles the game into single-file HTML builds.
import * as esbuild from 'esbuild';
import { readFileSync, writeFileSync, mkdirSync, existsSync } from 'node:fs';

const root = new URL('..', import.meta.url).pathname;
const res = await esbuild.build({
  entryPoints: [root + 'src/main.js'], bundle: true, minify: true, format: 'iife', write: false,
  target: ['es2020'], legalComments: 'none',
});
const js = res.outputFiles[0].text.replace(/<\/script/gi, '<\\/script');
const font = (w) => readFileSync(root + `node_modules/@fontsource/fredoka/files/fredoka-latin-${w}-normal.woff2`).toString('base64');
const faces = [[500, 500], [600, 600], [700, 700]].map(([w, f]) => `@font-face{font-family:Fredoka;font-style:normal;font-weight:${w};font-display:swap;src:url(data:font/woff2;base64,${font(f)}) format('woff2')}`).join('');
const html = readFileSync(root + 'src/index.html', 'utf8');
const make = (sdk, thumb) => html
  .replace('/*FONT*/', () => faces)
  .replace('<!--THUMB-->', () => thumb || '')
  .replace('<!--SDK-->', () => (sdk ? '<script src="https://sdk.crazygames.com/crazygames-sdk-v3.js"></script>' : ''))
  .replace('/*GAME*/', () => js);
for (const [dir, sdk] of [['crazygames', true], ['web', false]]) {
  mkdirSync(root + 'dist/' + dir, { recursive: true });
  const thumb = !sdk && existsSync(root + 'dist/web/thumb.jpg') ? '<link rel="artifact-thumbnail" href="thumb.jpg">' : '';
  writeFileSync(root + `dist/${dir}/index.html`, make(sdk, thumb));
}
console.log('js', (js.length / 1024).toFixed(0) + 'KB', 'html', (make(true).length / 1024).toFixed(0) + 'KB');
