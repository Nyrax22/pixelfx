// Turns the finished web build into a site that can be dropped on Netlify: build/netlify and build/inkfold-netlify.zip.
import { cpSync, readFileSync, readdirSync, rmSync, statSync, writeFileSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { join } from 'node:path';
const from = 'build/web', to = 'build/netlify', zip = 'build/inkfold-netlify.zip'; rmSync(to, { recursive: true, force: true }); rmSync(zip, { force: true }); cpSync(from, to, { recursive: true }); cpSync('assets/site', to, { recursive: true });
const about = '나무를 베고 블록으로 집을 짓고, 물고기와 곤충을 모으고, 밤마다 강해지는 몬스터에게서 집을 지키는 3D 섬 모험';
const head = `<title>잉크폴드</title>
<meta name="description" content="${about}">
<meta name="theme-color" content="#1b130f">
<meta property="og:title" content="잉크폴드"><meta property="og:description" content="${about}"><meta property="og:type" content="website"><meta property="og:image" content="icon-512.png">
<link rel="icon" type="image/png" href="icon-192.png"><link rel="apple-touch-icon" href="icon-180.png"><link rel="manifest" href="manifest.webmanifest">
<meta name="mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-capable" content="yes"><meta name="apple-mobile-web-app-status-bar-style" content="black-translucent"><meta name="apple-mobile-web-app-title" content="잉크폴드">`;
const html = readFileSync(`${to}/index.html`, 'utf8'), out = html.replace('<title>잉크폴드</title>', head); if (out === html) throw new Error('no title in index.html'); writeFileSync(`${to}/index.html`, out);
writeFileSync(`${to}/manifest.webmanifest`, JSON.stringify({ name: '잉크폴드', short_name: '잉크폴드', description: about, lang: 'ko', start_url: './', scope: './', display: 'fullscreen', orientation: 'landscape', background_color: '#fbf2dc', theme_color: '#1b130f', icons: [192, 512].map((n) => ({ src: `icon-${n}.png`, sizes: `${n}x${n}`, type: 'image/png' })) }, null, 1));
writeFileSync(`${to}/_headers`, '/*\n  X-Content-Type-Options: nosniff\n/manifest.webmanifest\n  Content-Type: application/manifest+json\n');
let n = 0, all = 0, top = ['', 0]; const walk = (d) => { for (const f of readdirSync(d)) { const p = join(d, f), s = statSync(p); if (s.isDirectory()) walk(p); else { n++; all += s.size; if (s.size > top[1]) top = [p, s.size]; } } }; walk(to);
if (readFileSync(`${to}/game.js`, 'utf8').length > 5e6) throw new Error('this is the development build: run "node build.mjs" first');
execFileSync('zip', ['-r', '-9', '-q', '-X', '../inkfold-netlify.zip', '.'], { cwd: to }); console.log(`${zip}: ${n} files, ${(all / 1e6).toFixed(1)} MB, zip ${(statSync(zip).size / 1e6).toFixed(1)} MB, largest ${top[0]} ${(top[1] / 1e6).toFixed(1)} MB`);
