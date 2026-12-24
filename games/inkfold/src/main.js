import { GOALS } from './survival/goals.js';
import { BASES, UNIQ, itemPower, rollItem, rollUniq } from './data/items.js';
import { loadModels, meta, has } from './gfx/models.js';
import { registerProc } from './gfx/proc.js';
import { loadBlocks, BU } from './gfx/blocks.js';
import { loadDetail, loadPlates } from './gfx/detail.js';
import './gfx/statue.js';
import * as BLK from './data/blocks.js';
import { DRAFTS } from './data/drafts.js';
import * as VOX from './survival/voxel.js';

import { ISLE as ISLE_MODELS } from './survival/models.js';
import { Game } from './game.js';
import './flow.js';
import { UI } from './ui/ui.js';
import { onFit } from './core/view.js';
import './ui/actions.js';
import './ui/menu.js';
import './ui/title.js';
import './ui/extra.js';
import { Quests } from './rpg/quests.js';
import { Audio_ } from './audio/audio.js';
import { input } from './core/input.js';
import { lang } from './core/i18n.js';
import { settings, loadSettings } from './core/save.js';
import * as test from './test.js';
import * as pic from './gfx/portrait.js';
import { NPCS } from './data/npcs.js';
import { ENEMIES } from './data/enemies.js';
import { HEROES } from './data/heroes.js';
import { BOSSES } from './actors/boss.js';
import './survival/run.js';
import './survival/titans.js';
import { START_W } from './ui/isle.js';
import './ui/jobs.js';
import './ui/night.js';
import './ui/book.js';
import './ui/bag.js';
import './ui/craft.js';
import { FISH, BUGS, RELICS } from './data/species.js';
import { NOTES } from './survival/today.js';
import { loadArt } from './ui/map.js';
import { loadKit } from './ui/emblem.js';
import * as DATA from './survival/data.js';
import { VERSES, rollVerses } from './survival/verses.js';

const bar = (p) => { const b = document.querySelector('#load i'); if (b) b.style.width = Math.round(p * 100) + '%'; };
const frame = () => new Promise((r) => setTimeout(r, 0));
// Streams a gzipped file with progress and unpacks it.
async function fetchPack(url, on) {
  const res = await fetch(url); if (!res.ok) throw new Error(url + ' ' + res.status); const n = +res.headers.get('content-length') || 2200000, parts = []; let got = 0; if (res.body?.getReader) { const r = res.body.getReader(); for (;;) { const { done, value } = await r.read(); if (done) break; parts.push(value); got += value.length; on(Math.min(1, got / n)); } } else parts.push(new Uint8Array(await res.arrayBuffer()));
  const raw = new Uint8Array(await new Blob(parts).arrayBuffer()); if (raw[0] !== 0x1f || raw[1] !== 0x8b) return raw.buffer; // the server already unpacked it
  return new Response(new Blob([raw]).stream().pipeThrough(new DecompressionStream('gzip'))).arrayBuffer();
}
async function start() {
  loadSettings(); lang.set(settings.lang); input.init(); const fonts = Promise.all(['16px Jua', 'bold 16px "Gowun Batang"'].map((f) => document.fonts.load(f, '가A').catch(() => 0)));
  loadArt(window.INKFOLD_MAPART || 'img/mapart.webp'); loadKit(); const pics = pic.loadPics(window.INKFOLD_PICS || 'img/pics.webp'), blocks = loadBlocks(window.INKFOLD_BLOCKS || 'img/blocks.webp'), plates = loadPlates(window.INKFOLD_PLATES || 'img/plates.webp'), detail = loadDetail(window.INKFOLD_DETAIL || 'img/detail.webp', window.INKFOLD_TURF || 'img/ground.webp'), buf = await fetchPack(window.INKFOLD_PACK || 'models.bin', (p) => bar(p * 0.7)); await loadModels(buf); await pics; await plates; await blocks; await detail; registerProc(ISLE_MODELS); bar(0.8); await frame(); await Promise.race([fonts, new Promise((r) => setTimeout(r, 2500))]);
  const g = (window.G = new Game(document.getElementById('game'))); g.input = input; g.audio = new Audio_(g); new UI(g); new Quests(g); if (settings.quality < 0 && settings.ladder !== undefined) g.ladder(settings.ladder); else g.e.setTier(settings.quality < 0 ? g.guessTier() : settings.quality); bar(0.9); await frame(); onFit(() => { g.e.resize(); g.redraw = true; }); input.any = () => g.audio.unlock();
  let last = performance.now(); const loop = (t) => { requestAnimationFrame(loop); if (g.manual) { last = t; return; } const dt = (t - last) / 1000; last = t; g.frame(dt); g.audio.tick(dt); g.watchFps?.(dt); };
  if (DEV) Object.assign(window, { ...DATA, FISH, BUGS, RELICS, NOTES_: NOTES, VERSES, GOALS, BASES, IP: itemPower, ROLL: rollItem, RUNIQ: rollUniq, UNIQ_: UNIQ, HEROES_: HEROES, ROLLV: rollVerses, META: meta, HAS: has, BLK: { ...BLK, ...VOX, BU }, DRAFTS_: DRAFTS, PIC: pic, ENEMIES_: ENEMIES, NPCIDS: Object.keys(NPCS), HEROIDS: Object.keys(HEROES), START_W, ENEMYIDS: [...Object.keys(ENEMIES), ...Object.keys(BOSSES)], ISLE: (o) => test.isle(g, o), RUN: (o) => g.isleNew(o?.slot || 'v0', o), LANG: (l) => { settings.lang = l; lang.set(l); g.ui.last = {}; } }); await g.toTitle(); bar(1); requestAnimationFrame(loop); const L = document.getElementById('load'); if (L) { L.classList.add('bye'); setTimeout(() => L.remove(), 500); }
  document.addEventListener('visibilitychange', () => { if (document.hidden) { g.save(); g.audio.pause(true); g.hidden = true; if (g.mode === 'play' && !g.lock && !g.ui.layers.length && !g.manual) g.ui.openMenu(); } else { g.audio.pause(false); g.hidden = false; } }); addEventListener('pagehide', () => g.save()); window.InkfoldBack = () => g.ui.sysBack(); g.ready = true;
}
start().catch((e) => { console.error(e); window.G = { error: String(e.stack || e) }; const L = document.getElementById('load'); if (L) L.querySelector('b').textContent = 'WebGL 2 / ' + (e.message || e); });
