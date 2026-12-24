// The version for a site of one's own (Netlify): the same game without the Poki script, with an app icon, a manifest and an offline copy, so that it can be installed.
//   node pwa/build.js <folder>     -> <folder>/floor-panic/ with everything in it, and <folder>/floor-panic-netlify.zip (index.html at its top) to drop on Netlify
// Next to it <folder>/floor-panic-poki.zip: the game as build.sh made it, with Poki's own script in it and nothing of the installable copy
const fs = require('fs'), path = require('path'), { execFileSync } = require('child_process'), dir = path.resolve(process.argv[2] || 'dist'), out = path.join(dir, 'floor-panic');
let s = fs.readFileSync(path.join(__dirname, '../../index.html'), 'utf8');
const rep = (re, to) => { const n = (s.match(new RegExp(re.source, re.flags + 'g')) || []).length; if (n !== 1) throw new Error(re + ' found ' + n + ' times'); s = s.replace(re, () => to) };
rep(/<script[^>]*src="https?:\/\/[^"]*poki[^"]*"[^>]*><\/script>/, '<script>if("serviceWorker"in navigator)addEventListener("load",()=>navigator.serviceWorker.register("sw.js").catch(()=>0))</script>');
rep(/,viewport-fit=cover/, '');// an installed app has the whole screen: the phone itself keeps the page clear of the camera and the bar at the bottom
rep(/<title>Floor Panic<\/title>/, `<title>Floor Panic</title>
<meta name="description" content="You are on the top floor. The zombies are on every other one. Get down to the street, alive.">
<link rel="manifest" href="manifest.json">
<link rel="icon" type="image/png" sizes="192x192" href="icon-192.png">
<link rel="apple-touch-icon" href="apple-180.png">
<meta name="theme-color" content="#000000">
<meta name="mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-capable" content="yes">
<meta name="apple-mobile-web-app-title" content="Floor Panic">
<meta name="apple-mobile-web-app-status-bar-style" content="black">`);
// the icon, while the game is on its way: without a portal around it nobody else shows that something is loading
rep(/<body>/, '<body>\n<img id="ld" src="icon-192.png" alt="" style="position:fixed;left:50%;top:50%;width:96px;height:96px;margin:-48px 0 0 -48px;z-index:9">');
rep(/<\/body>/, '<script>document.getElementById("ld").remove()</script>\n</body>');
if (/(src|href)="https?:/.test(s)) throw new Error('something is still loaded from another site');
fs.rmSync(out, { recursive: true, force: true }); fs.mkdirSync(out, { recursive: true }); fs.writeFileSync(path.join(out, 'index.html'), s);
for (const f of ['manifest.json', 'icon-192.png', 'icon-512.png', 'maskable-512.png', 'apple-180.png']) fs.copyFileSync(path.join(__dirname, f), path.join(out, f));
const h = require('crypto').createHash('sha256'); for (const f of fs.readdirSync(out).sort()) h.update(fs.readFileSync(path.join(out, f)));
fs.writeFileSync(path.join(out, 'sw.js'), fs.readFileSync(path.join(__dirname, 'sw.js'), 'utf8').replace('VERSION', h.digest('hex').slice(0, 10)));
const zip = path.join(dir, 'floor-panic-netlify.zip'); fs.rmSync(zip, { force: true }); execFileSync('zip', ['-9', '-q', '-X', zip, ...fs.readdirSync(out)], { cwd: out });
console.log(zip, fs.statSync(zip).size, 'bytes:', fs.readdirSync(out).join(' '));
const pz = path.join(dir, 'floor-panic-poki.zip'); fs.rmSync(pz, { force: true }); execFileSync('zip', ['-9', '-q', '-X', '-j', pz, path.join(__dirname, '../../index.html')]);
console.log(pz, fs.statSync(pz).size, 'bytes: index.html');
