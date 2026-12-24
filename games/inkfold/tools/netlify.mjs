// Turns the finished web build into a site that can be dropped on Netlify and installed as an app: build/netlify and build/inkfold-netlify.zip.
import { cpSync, existsSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { createHash } from 'node:crypto';
import { join } from 'node:path';
import { transformSync } from 'esbuild';
const from = 'build/web', to = 'build/netlify', zip = 'build/inkfold-netlify.zip'; rmSync(to, { recursive: true, force: true }); rmSync(zip, { force: true }); cpSync(from, to, { recursive: true }); cpSync('assets/site', to, { recursive: true });
if (readFileSync(`${to}/game.js`, 'utf8').length > 5e6) throw new Error('this is the development build: run "node build.mjs" first');
const NAME = '잉크폴드', NIGHT = '#10143a', about = '나무를 베고 블록으로 집을 짓고, 물고기와 곤충을 모으고, 밤마다 강해지는 몬스터에게서 집을 지키는 3D 섬 모험', small = (f) => transformSync(readFileSync(f, 'utf8'), { minify: true, target: 'es2020' }).code.trim();
const put = (s, a, b) => { const o = s.replace(a, () => b); if (o === s) throw new Error('not found in index.html: ' + a); return o; };

// The page: names, icons, colours and the start through the service worker.
let html = readFileSync(`${to}/index.html`, 'utf8');
html = put(html, `<title>${NAME}</title>`, `<title>${NAME}</title>
<meta name="description" content="${about}">
<meta name="theme-color" content="${NIGHT}">
<meta name="application-name" content="${NAME}">
<meta property="og:title" content="${NAME}"><meta property="og:description" content="${about}"><meta property="og:type" content="website"><meta property="og:image" content="icon-512.png">
<link rel="icon" type="image/png" sizes="48x48" href="icon-48.png"><link rel="icon" type="image/png" sizes="192x192" href="icon-192.png"><link rel="apple-touch-icon" sizes="180x180" href="icon-180.png"><link rel="manifest" href="manifest.webmanifest">
<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="${NAME}">`);
html = put(html, '<script src="game.js"></script>', `<script>${small('tools/site/boot.js')}</script>`); writeFileSync(`${to}/index.html`, html);

// What the phone shows when the site is installed: the name under the icon, the icon itself (maskable = fills the round or square shape of
// the phone), and pictures of the game in the install window.
const icon = (n, purpose) => ({ src: `${purpose === 'maskable' ? 'maskable' : 'icon'}-${n}.png`, sizes: `${n}x${n}`, type: 'image/png', purpose }), shots = existsSync(`${to}/shots`) ? readdirSync(`${to}/shots`).filter((f) => f.endsWith('.jpg')).sort() : [];
writeFileSync(`${to}/manifest.webmanifest`, JSON.stringify({ id: './', name: NAME, short_name: NAME, description: about, lang: 'ko', dir: 'ltr', start_url: './', scope: './', display: 'fullscreen', display_override: ['fullscreen', 'standalone'], orientation: 'landscape', background_color: NIGHT, theme_color: NIGHT, categories: ['games', 'entertainment'], prefer_related_applications: false,
  icons: [icon(192, 'any'), icon(512, 'any'), icon(192, 'maskable'), icon(512, 'maskable')], screenshots: ['wide', 'narrow'].flatMap((form_factor) => shots.map((f) => ({ src: `shots/${f}`, sizes: '1280x720', type: 'image/jpeg', form_factor }))) }, null, 1));
writeFileSync(`${to}/_headers`, '/*\n  X-Content-Type-Options: nosniff\n/sw.js\n  Cache-Control: no-cache\n/manifest.webmanifest\n  Content-Type: application/manifest+json\n');

// Every file with its fingerprint, for the service worker.
let n = 0, all = 0, top = ['', 0]; const F = {}, walk = (d) => { for (const f of readdirSync(join(to, d))) { const p = d ? `${d}/${f}` : f, s = statSync(join(to, p)); if (s.isDirectory()) { walk(p); continue; } n++; all += s.size; if (s.size > top[1]) top = [p, s.size]; if (!/^(index\.html|_headers|manifest\.webmanifest|shots\/.*)$/.test(p)) F[p] = createHash('sha256').update(readFileSync(join(to, p))).digest('hex').slice(0, 10); } }; walk('');
writeFileSync(`${to}/sw.js`, put(small('tools/site/sw.js'), /=\{\}/, '=' + JSON.stringify(F)));
execFileSync('zip', ['-r', '-9', '-q', '-X', '../inkfold-netlify.zip', '.'], { cwd: to }); console.log(`${zip}: ${n + 1} files, ${(all / 1e6).toFixed(1)} MB, zip ${(statSync(zip).size / 1e6).toFixed(1)} MB, largest ${top[0]} ${(top[1] / 1e6).toFixed(1)} MB`);
