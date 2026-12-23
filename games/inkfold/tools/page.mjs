// Copies the finished web build to build/page and adds what a shared web page needs: a title and a short description.
import { cpSync, readFileSync, rmSync, writeFileSync } from 'node:fs';
const from = 'build/web', to = 'build/page'; rmSync(to, { recursive: true, force: true }); cpSync(from, to, { recursive: true });
const about = 'Inkfold (잉크폴드) is a survival adventure game played in the browser, on a phone or a computer. A big paper island opens like a pop-up book: gather wood and ore, craft tools, build a camp, jump, swim and glide over cliffs and rivers, slam down on monsters, live through nights that grow harder, free companions and give them work, collect verses that stack into a build, and beat five guardians and the Flat King. Korean and English, touch, keyboard and gamepad. Other names: action RPG, survival roguelike.';
const html = readFileSync(`${to}/index.html`, 'utf8').replace('<title>잉크폴드</title>', `<title>잉크폴드</title>\n<meta name="claude:search" content="${about}">`);
if (about.length > 600 || !html.includes('claude:search')) throw new Error('page description'); writeFileSync(`${to}/index.html`, html); console.log('page ready', to);
