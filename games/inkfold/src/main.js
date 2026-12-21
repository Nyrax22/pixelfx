import * as THREE from 'three';
import { Engine } from './gfx/engine.js';
import { loadModels, CharModel, models } from './gfx/models.js';
import { registerProc } from './gfx/proc.js';
import { GameMap, N_, E_, S_, W_ } from './world/map.js';
import { Terrain } from './world/terrain.js';
import { Props, COL } from './world/props.js';
import { THEMES } from './data/themes.js';
import { LOOKS, makeCreature } from './gfx/creatures.js';
import { U, foldAt, rippleAt } from './gfx/uniforms.js';
void [N_, E_, S_, W_];

function testMap() {
  const m = new GameMap('test', 44, 34); const r = m.r;
  m.blob(10, 8, 7, 5, 1); m.blob(9, 7, 4, 2.6, 2); m.blob(33, 9, 8, 5.5, 1); m.blob(36, 26, 6, 5, 1);
  m.river([[21, -2], [22, 6], [19, 14], [23, 22], [21, 36]], 3.2); m.bridge(17.5, 14.5, 6.5, 2.2, 0);
  m.ramp(9, 11.6, 2.5, 3.2, N_, 0); m.ramp(29, 13.2, 2.5, 3, N_, 0);
  m.path([[2, 20], [9, 17], [18, 15.6], [26, 15.6], [34, 19], [42, 18]], 1.7); m.path([[10.2, 16.5], [10.2, 14]], 1.4); m.path([[30.2, 17], [30.2, 15]], 1.3); m.stone(27, 20, 5, 4);
  m.ink([[4, 24], [9, 26], [14, 24], [17, 27]], 0.7);
  m.prop('home_a', 6, 17 - 3.5 + 8, { s: 1 }); m.prop('well', 13, 20); m.prop('market', 28, 25, { r: 0 }); m.prop('windmill', 38, 9);
  for (let i = 0; i < 90; i++) { const x = r.range(1, 43), z = r.range(1, 33); const n = r.pick(['ptree_a', 'ptree_b', 'ptree_c', 'puff_a', 'puff_b', 'puff_c', 'rock_a', 'rock_c', 'puff_bush']); const k = m.cellAt(x * 2, z * 2); if (m.lv[k] < 0 || m.pathF[k] > -1.4 || m.rampId[k] || m.stoneF[k] > -1 || m.inkF[k] > -1.2) continue; if (m.props.some((p) => Math.hypot(p.x - x * 2, p.z - z * 2) < 2.6)) continue; m.prop(n, x, z, { r: r() * 6.28, s: r.range(0.85, 1.2) }); }
  for (let i = 0; i < 160; i++) { const x = r.range(1, 43), z = r.range(1, 33); const n = r.pick(['flower_p', 'flower_y', 'flower_r', 'mushroom_r', 'fern', 'bush']); const k = m.cellAt(x * 2, z * 2); if (m.lv[k] < 0 || m.pathF[k] > -0.6 || m.rampId[k] || m.stoneF[k] > -0.5 || m.inkF[k] > -0.6) continue; m.prop(n, x, z, { r: r() * 6.28, s: r.range(0.8, 1.2) }); }
  for (const p of m.props) p.shade = COL[p.name]?.shade; return m.build();
}
async function start() {
  const t0 = performance.now(); const res = await fetch('models.bin'); const buf = await new Response(res.body.pipeThrough(new DecompressionStream('gzip'))).arrayBuffer(); await loadModels(buf); registerProc(); const t1 = performance.now();
  const e = new Engine(document.getElementById('game')); window.addEventListener('resize', () => e.resize());
  const map = testMap(); const t2 = performance.now(); const th = THEMES.meadow; const ter = new Terrain(map, th); const t3 = performance.now(); const pr = new Props(map, th); const t4 = performance.now(); e.scene.add(ter.group, pr.group);
  U.uSunDir.value.set(...th.sun).normalize(); U.uSunCol.value.setRGB(...th.sunCol); U.uSky.value.setRGB(...th.sky); U.uGround.value.setRGB(...th.ground); U.uFogCol.value.set(th.fog); U.uFog.value.set(...th.fogR); U.uRim.value.setRGB(...th.rimL); U.uCloud.value = th.cloud; U.uFoliage.value.set(th.foliage[0]); U.uFoliage2.value.set(th.foliage[1]);
  const hero = new CharModel('knight'); hero.equip('r', 'g_sword', { grip: '1H_Sword' }); hero.equip('l', 'g_shield_round', { grip: 'Round_Shield' }); e.scene.add(hero); const pos = new THREE.Vector3(28, 0, 34);
  window.U0 = 0; window.G = { LOOKS, makeCreature, e, map, ter, pr, hero, pos, U, THREE, times: [t1 - t0, t2 - t1, t3 - t2, t4 - t3].map((v) => Math.round(v)), models };
  let last = performance.now(); e.bounds = [-3, -3, map.ww + 3, map.wh + 3];
  G.step = (dt) => { const f = foldAt(pos.x, pos.z); hero.position.set(pos.x, map.heightAt(pos.x, pos.z) * (1 - f) + rippleAt(pos.x, pos.z), pos.z); hero.tick(dt, e.flat ? 1 / 11 : 0); hero.rotation.set(-0.5 * f, G.yaw ?? 0, 0); hero.updateMatrixWorld(true); U.uHero.value.set(pos.x, hero.position.y, pos.z, 1); e.heroPos.copy(hero.position); e.heroPos.y += 1; if (pr.push) pr.push[0].set(pos.x, pos.z, 1.3, 0); e.follow(hero.position.x, map.heightAt(pos.x, pos.z), hero.position.z, dt, G.snap); G.snap = false; e.update(dt); ter.setFlat(e.flat && !e.folding); };
  G.snap = true; const loop = (t) => { if (!G.manual) { const dt = Math.min(0.05, (t - last) / 1000); last = t; G.step(dt); e.render(); } requestAnimationFrame(loop); }; requestAnimationFrame(loop); G.ready = true;
}
start().catch((e) => { console.error(e); window.G = { error: String(e.stack || e) }; });
