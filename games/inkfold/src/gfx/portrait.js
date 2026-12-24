// Small pictures of characters and gear for the interface, rendered with the game's own models.
import * as THREE from 'three';
import { U } from './uniforms.js';
import { CharModel, geometry, meta } from './models.js';
import { worldMat } from './materials.js';
import { makeCreature } from './creatures.js';
import { NPCS } from '../data/npcs.js';
import { HEROES } from '../data/heroes.js';
import { ENEMIES } from '../data/enemies.js';
import { BOSSES } from '../actors/boss.js';
import SHEET from '../../assets/img/pics.json';

const cache = new Map(), scene = new THREE.Scene(), cam = new THREE.PerspectiveCamera(22, 1, 0.1, 100); let eng = null;
export const setPortraitEngine = (e) => { eng = e; };
// The world shader keeps a glow mask in alpha, so coverage comes from rendering over black and over white.
function shoot(w, h = w, crop = false) {
  const r = eng.r, rt = new THREE.WebGLRenderTarget(w, h, { samples: 4 }), a = new Uint8Array(w * h * 4), b = new Uint8Array(w * h * 4), keep = {}; for (const [k, v] of [['uFold', 0], ['uFoldDir', 0], ['uShadowAmt', 0], ['uLightAmt', 0], ['uCloud', 0], ['uSnow', 0]]) { keep[k] = U[k].value; U[k].value = v; }
  const wx = U.uWx.value.clone(), fog = U.uFog.value.clone(), sun = U.uSunDir.value.clone(), sc = U.uSunCol.value.clone(), sk = U.uSky.value.clone(), gr = U.uGround.value.clone(), rim = U.uRim.value.clone(), hp = U.uHeroPx.value.clone(), hh = U.uHero.value.clone(), wv = U.uWave.value.clone(), pl = U.uPLC.value.slice(); U.uWx.value.set(0, 0); U.uFog.value.set(1e5, 2e5); U.uSunDir.value.set(-0.45, 0.62, 0.65).normalize(); U.uSunCol.value.setRGB(1.25, 1.12, 0.95); U.uSky.value.setRGB(0.55, 0.6, 0.72); U.uGround.value.setRGB(0.42, 0.38, 0.4); U.uRim.value.setRGB(0.3, 0.3, 0.32); U.uHeroPx.value.set(-9999, -9999, 0); U.uHero.value.w = 0; const fo = U.uFoe.value.map((q) => { const w = q.w; q.w = 0; return w; }); U.uWave.value.w = 0; U.uPLC.value.fill(0); U.uCam.value.copy(cam.position);
  const auto = r.shadowMap.needsUpdate; r.shadowMap.needsUpdate = false; for (const [c, buf] of [[0x000000, a], [0xffffff, b]]) { r.setRenderTarget(rt); r.setClearColor(c, 1); r.clear(); r.render(scene, cam); r.readRenderTargetPixels(rt, 0, 0, w, h, buf); } r.setRenderTarget(null); r.shadowMap.needsUpdate = auto; rt.dispose(); for (const k in keep) U[k].value = keep[k]; U.uWx.value.copy(wx); U.uFog.value.copy(fog); U.uSunDir.value.copy(sun); U.uSunCol.value.copy(sc); U.uSky.value.copy(sk); U.uGround.value.copy(gr); U.uRim.value.copy(rim); U.uHeroPx.value.copy(hp); U.uHero.value.copy(hh); fo.forEach((w, i) => (U.uFoe.value[i].w = w)); U.uWave.value.copy(wv); U.uPLC.value.set(pl); U.uCam.value.copy(eng.cam.position);
  const cv = document.createElement('canvas'); cv.width = w; cv.height = h; const g = cv.getContext('2d'), im = g.createImageData(w, h), d = im.data; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) { const i = (y * w + x) * 4, o = ((h - 1 - y) * w + x) * 4; const al = 1 - Math.max(0, (b[i] - a[i] + b[i + 1] - a[i + 1] + b[i + 2] - a[i + 2]) / 765); if (al < 0.01) continue; for (let c = 0; c < 3; c++) d[o + c] = Math.min(255, a[i + c] / al); d[o + 3] = al * 255; } g.putImageData(im, 0, 0); if (!crop) return cv.toDataURL('image/png');
  let x0 = w, x1 = 0, y0 = h, y1 = 0; for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) if (d[(y * w + x) * 4 + 3] > 20) { if (x < x0) x0 = x; if (x > x1) x1 = x; if (y < y0) y0 = y; if (y > y1) y1 = y; } if (x1 <= x0) return cv.toDataURL('image/png'); const s = Math.max(x1 - x0, y1 - y0) * 1.06, c2 = document.createElement('canvas'); c2.width = c2.height = crop; const g2 = c2.getContext('2d'); g2.imageSmoothingQuality = 'high'; g2.drawImage(cv, (x0 + x1) / 2 - s / 2, (y0 + y1) / 2 - s / 2, s, s, 0, 0, crop, crop); return c2.toDataURL('image/png');
}
function look(x, y, z, tx, ty, tz) { cam.position.set(x, y, z); cam.lookAt(tx, ty, tz); cam.updateMatrixWorld(); }
// Pictures drawn beforehand (tools/pics.mjs), because reading pixels back in the middle of a fight makes the game stutter.
let sheet = null; export async function loadPics(url) { try { const r = await fetch(url); if (r.ok) sheet = await createImageBitmap(await r.blob()); } catch (e) { if (DEV) console.warn('pics', e); } }
export const missed = new Set();
function cut(k) { const q = SHEET[k]; if (!q || !sheet) { missed.add(k); return null; } const c = document.createElement('canvas'); c.width = q[2]; c.height = q[3]; c.getContext('2d').drawImage(sheet, q[0], q[1], q[2], q[3], 0, 0, q[2], q[3]); return c.toDataURL('image/png'); }
export const useSheet = (on) => { cache.clear(); if (!on) sheet = null; };
const once = (k, fn, pre) => { if (pre) { const v = cache.get(pre) || cut(pre); if (v) { cache.set(pre, v); return v; } } let v = cache.get(k); if (!v) { try { v = fn(); } catch (e) { if (DEV) console.error('portrait', k, e); v = ''; } cache.set(k, v); } return v; };
function charOf(id) {
  if (HEROES[id]) { const d = HEROES[id], m = new CharModel(d.char); m.anim.play('Idle', { fade: 0, from: 0.2 }); return [m, d.height]; }
  const n = NPCS[id] || ENEMIES[id] || BOSSES[id]; if (n.look) { const m = makeCreature(n.look); m.play('idle'); return [m, n.h || n.height, 1]; } const m = new CharModel(n.char); if (n.tint) m.mat.uniforms.uTint.value.setRGB(...n.tint); if (n.hue) m.mat.uniforms.uHue.value.set(...n.hue); if (n.gear) for (const k in n.gear) m.equip(k, n.gear[k][0], { grip: n.gear[k][1] }); m.anim.play(n.clip && !/Sit|Lie/.test(n.clip) ? n.clip : 'Idle', { fade: 0, from: 0.2 }); return [m, n.h || n.height || 2.2];
}
const free = (m) => { scene.clear(); m.dispose?.(); };
// Head and shoulders.
export const face = (id, size = 192) => once('f' + size + id, () => { const [m, h, cr] = charOf(id); m.rotation.y = cr ? 0.55 : 0.3; m.tick(0.1, 0); m.updateMatrixWorld(true); scene.add(m); if (cr) { const w = Math.max(h, 1.3) * (id === 'galpi' ? 1.1 : 1.35); look(0, h * 0.8 + w, w * 4.2, 0, h * 0.42, 0); } else { const c = h * 0.66; look(0.1, c + 0.65, 5.1, 0, c - 0.02, 0); } const u = cr ? shoot(size * 2, size * 2, size) : shoot(size); free(m); return u; }, 'f:' + id);
// Whole body with weapons in hand.
export const body = (id, gear = [], w = 320, h = 400) => once('b' + w + id + gear.join(), () => { const [m, H, cr] = charOf(id); const d = HEROES[id]; if (d) { m.equip('r', gear[0], { grip: d.grip, scale: gear[1] || 1 }); if (d.offhand) m.equip('l', d.offhand[0], { grip: d.offhand[1] }); m.anim.play(d.weapon === 'bow' ? '2H_Ranged_Aiming' : 'Idle_Combat', { fade: 0, from: 0.3 }); } m.rotation.y = d?.weapon === 'bow' ? -0.6 : 0.35; m.tick(0.1, 0); m.updateMatrixWorld(true); scene.add(m); cam.aspect = w / h; cam.updateProjectionMatrix(); const k = cr ? Math.max(1.4, H) * 1.2 : H; look(0.2, k * 0.8 + 0.6, k * 3.5, 0, k * 0.5, 0); const u = shoot(w, h); cam.aspect = 1; cam.updateProjectionMatrix(); free(m); return u; }, 'b:' + w + id + (gear[0] || '') + (gear[1] || ''));
// A weapon, laid diagonally across the frame.
const ACROSS = /^(g_|res_wood|res_bone|bone_|f_pepper|f_skewer|f_corn$|res_feather|st_bow)/;
// Fish and insects are drawn as in a picture book: from the side, or from above, and as large as the frame allows.
const PLATE = /^(fish_|bug_)/;
// model: a name, or two joined like 'st_turret+st_bow@1.06' (the second one raised).
export const makers = {}; // 'kind:name' is made by whoever knows how (blockpic.js)
export const thing = (model, size = 128, yaw = ACROSS.test(model) ? 0.5 : 0.62, roll = ACROSS.test(model) ? -0.75 : 0) => once('t' + size + model + yaw + roll, () => {
  const mk = makers[model.split(':')[0]]; if (mk) { const o = mk(model.slice(model.indexOf(':') + 1)); o.g.rotation.set(0.55, o.yaw, 0, 'XYZ'); o.g.updateMatrixWorld(true); scene.add(o.g); look(0, 0, o.r * 5.45, 0, 0, 0); const u = shoot(size); scene.clear(); return u; }
  const g = new THREE.Group(), q = new THREE.Group(), all = new THREE.Box3(), mat = worldMat({ actor: true }), up = !ACROSS.test(model); for (const part of model.split('+')) { const [n, y] = part.split('@'), b = meta(n), m = new THREE.Mesh(geometry(n), mat); m.position.y = +(y || 0); q.add(m); all.expandByPoint(TMP.set(b.min[0], b.min[1] + m.position.y, b.min[2])); all.expandByPoint(TMP.set(b.max[0], b.max[1] + m.position.y, b.max[2])); }
  const c = all.getCenter(new THREE.Vector3()), d = all.getSize(new THREE.Vector3()); for (const m of q.children) m.position.sub(c); if (!up && d.z > 1.05 * Math.max(d.x, d.y)) q.rotation.x = -1.15; g.add(q); const flat = PLATE.test(model); g.rotation.set(flat ? 0.14 : up ? 0.52 : 0.2, flat ? (model[0] === 'f' ? -0.24 : 0.1) : yaw, roll, up ? 'XYZ' : 'ZXY'); g.updateMatrixWorld(true); scene.add(g); look(0, 0, flat ? Math.max(d.x, d.y * 1.02) * 2.72 : d.length() * 2.6, 0, 0, 0); const u = shoot(size); scene.clear(); mat.dispose(); return u;
}, 't:' + model);
const TMP = new THREE.Vector3();
// For looking at a movement while developing: a creature in a state, u of the way through it.
export const pose = (look_, s, u = 0.5, { w = 300, h = 260, yaw = 1.2, up = 0.5, far = 9, at = 0.7, act = '', v = 0, vs = 0, hot = 0, t = 1 } = {}) => { const m = makeCreature(look_); m.act = act; m.feel?.(v, vs, 0, hot); m.play('idle'); m.tick(t); m.again(s, 1, 400); for (let i = 0; i < 30; i++) m.tick((u || 0.001) / 30); m.rotation.y = yaw; m.updateMatrixWorld(true); scene.add(m); cam.aspect = w / h; cam.updateProjectionMatrix(); look(0, at + far * up, far, 0, at, 0); const r = shoot(w, h); cam.aspect = 1; cam.updateProjectionMatrix(); free(m); return r; };
// A group of models as one picture, for the ink sketches of the journal (tools/ui/sketch.mjs). list: [name, x, y, z, turn, scale, look?, state?, how far]; bare: only the direction of the surfaces.
export const still = (list, { w = 900, h = 640, from = [0, 3, 9], at = [0, 1, 0], fov = 22 } = {}, bare = false) => {
  const mat = worldMat({ actor: true }), nm = new THREE.MeshNormalMaterial(), out = []; for (const [n, x = 0, y = 0, z = 0, ry = 0, s = 1, kind, state = 'idle', u = 0.4] of list) {
    let o; if (kind === 'beast') { o = makeCreature((ENEMIES[n] || BOSSES[n] || NPCS[n] || {}).look || n); o.play('idle'); o.tick(0.6); if (state !== 'idle') { o.again(state, 1, 400); for (let i = 0; i < 30; i++) o.tick(u / 30); } out.push(o); } else if (kind === 'hero') { const d = HEROES[n]; o = new CharModel(d.char); o.equip('r', { sword: 'g_sword', bow: 'g_crossbow', staff: 'g_staff', axe: 'g_axe2' }[d.weapon], { grip: d.grip }); if (d.offhand) o.equip('l', d.offhand[0], { grip: d.offhand[1] }); o.anim.play(state === 'idle' ? 'Idle' : state, { fade: 0, from: u }); o.tick(0.05, 0); out.push(o); } else o = new THREE.Mesh(geometry(n), bare ? nm : mat);
    if (bare && kind) continue; o.position.set(x, y, z); if (Array.isArray(ry)) o.rotation.set(...ry); else o.rotation.y = ry; o.scale.setScalar(s); o.updateMatrixWorld(true); scene.add(o);
  }
  const f = cam.fov; cam.fov = fov; cam.aspect = w / h; cam.updateProjectionMatrix(); look(...from, ...at); const r = shoot(w, h); cam.fov = f; cam.aspect = 1; cam.updateProjectionMatrix(); scene.clear(); for (const o of out) o.dispose?.(); mat.dispose(); nm.dispose(); return r;
};
