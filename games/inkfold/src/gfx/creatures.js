// Living things: one skin over a skeleton that src/gfx/poses.js and poses2.js move. The bodies come from tools/made/*.mjs, the list is in looks.js.
import * as THREE from 'three';
import { worldMat, depthMat } from './materials.js';
import { geometry, meta } from './models.js';
import { Rig } from './poses2.js';
import { LOOKS } from './looks.js';

let seedN = 0;
export class Living extends THREE.Group {
  constructor(look, key) {
    super(); this.kind = look.rig; this.look = look; this.seed = seedN = (seedN + 1.37) % 9; const R = (this.R = new Rig(meta(look.m).rig, look, this.seed)); this.mat = worldMat({ skin: R.M, actor: true, side: THREE.FrontSide }); this.body = new THREE.Mesh(geometry(look.m), this.mat); this.body.customDepthMaterial = depthMat({ skin: R.M, side: THREE.DoubleSide }); this.body.castShadow = true; this.body.frustumCulled = false; const k = look.s || 1; this.body.scale.setScalar(k); this.add(this.body); this.gear = {}; this.acc = 0; this.key = key;
  }
  get state() { return this.R.state; } get dur() { return this.R.dur; } get st() { return this.R.st; } get t() { return this.R.t; }
  play(s, dur, rate) { this.R.play(s, dur, rate); return this; }
  again(s, dur, rate) { this.R.again(s, dur, rate); return this; }
  // How it moves over the ground, seen from itself: forward, to the left, turning. hot: it has found somebody. act: what it is about to do.
  feel(vf, vs, vw, hot) { const R = this.R, k = 1 / (this.look.s || 1); R.vf = vf * k; R.vs = vs * k; R.vw = vw; R.hot = hot; }
  set act(v) { this.R.act = v; }
  tick(dt, step = 0) { if (step > 0) { this.acc += dt; if (this.acc < step) return; dt = this.acc; this.acc = 0; } this.R.tick(dt); }
  bonePos(name, out) { const R = this.R, i = R.id[name] ?? 0, b = R.bones[i], M = R.M, o = i * 16, k = this.look.s || 1; return out.set(M[o] * b[2] + M[o + 4] * b[3] + M[o + 8] * b[4] + M[o + 12], M[o + 1] * b[2] + M[o + 5] * b[3] + M[o + 9] * b[4] + M[o + 13], M[o + 2] * b[2] + M[o + 6] * b[3] + M[o + 10] * b[4] + M[o + 14]).multiplyScalar(k).applyMatrix4(this.matrixWorld); }
  dispose() { this.mat.dispose(); this.body.customDepthMaterial.dispose(); }
}
export const makeCreature = (look) => { const q = LOOKS[look]; return new Living(q, look); };
