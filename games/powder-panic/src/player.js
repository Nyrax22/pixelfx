// The rider: arcade snowboard physics, tricks and a hand-animated body.
import * as THREE from "three";
import { HALF_W, centerX, centerDX, groundRel, baseY } from "./track.js";
import { buildRider } from "./models.js";
import { targetSpeed } from "./world.js";
import { fxRand } from "./rng.js";

const TAU = Math.PI * 2;
export const GRAV = 22;
const FLIP_RATE = TAU / 0.72;
const SPIN_RATE = TAU / 0.78;

const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const nearestMul = (a) => Math.round(a / TAU) * TAU;

export class Player {
  constructor(scene) {
    this.scene = scene;
    this.group = new THREE.Group();
    scene.add(this.group);
    this.rider = null;
    this.board = null;
    this.skin = null;
    // shield bubble
    this.shieldMesh = new THREE.Mesh(
      new THREE.IcosahedronGeometry(1.35, 2),
      new THREE.ShaderMaterial({
        transparent: true, depthWrite: false, blending: THREE.AdditiveBlending,
        uniforms: { t: { value: 0 }, a: { value: 1 } },
        vertexShader: `varying vec3 vN; varying vec3 vV; void main(){ vN = normalize(normalMatrix*normal); vec4 mv = modelViewMatrix*vec4(position,1.); vV = normalize(-mv.xyz); gl_Position = projectionMatrix*mv; }`,
        fragmentShader: `uniform float t, a; varying vec3 vN; varying vec3 vV; void main(){ float f = pow(1.-abs(dot(vN, vV)), 2.2); float hex = 0.6+0.4*sin(vN.y*30.+t*4.)*sin(vN.x*30.); gl_FragColor = vec4(vec3(0.3,0.7,1.)*(f*1.4+0.06)*hex*a, 1.); }`,
      })
    );
    this.shieldMesh.position.y = 1.0;
    this.shieldMesh.visible = false;
    this.group.add(this.shieldMesh);
    this.reset();
  }

  setLook(skin, board) {
    if (this.rider) {
      this.group.remove(this.rider);
      this.rider.traverse((o) => o.geometry && o.geometry.dispose());
    }
    this.skin = skin; this.board = board;
    this.rider = buildRider(skin, board);
    this.group.add(this.rider);
  }

  reset(s = 6) {
    this.s = s; this.x = 0; this.h = groundRel(s, 0);
    this.vrel = 0; this.speed = 0; this.vx = 0;
    this.grounded = true; this.onRamp = null;
    this.air = 0; this.flip = 0; this.spin = 0; this.flipping = false; this.spinDir = 0;
    this.flipTarget = 0; this.spinTarget = 0;
    this.crash = 0; this.invuln = 0; this.boost = 0; this.boostK = 1; this.ice = 0;
    this.compress = 0; this.lean = 0; this.tumble = 0; this.tumbleAxis = 1;
    this.anim = 0; this.ollieCharge = 0; this.airMax = 0;
    this.prevS = s;
    this.frozen = false;
    this.power = { magnet: 0, shield: 0, rocket: 0, x2: 0 };
    this.started = false;
    this.lastLaunchBig = false;
  }

  get airborne() { return !this.grounded; }

  // input: { steer: -1..1, jump: bool (edge), flipHold: bool }
  // returns events array
  update(dt, input, world, opts = {}) {
    const ev = [];
    this.prevS = this.s;
    this.anim += dt;
    const b = this.board || { speed: 1, handling: 1, air: 1 };

    // ----- speed -----
    let target = this.started ? targetSpeed(this.s) * b.speed : 0;
    if (opts.speedCap !== undefined) target = Math.min(target, opts.speedCap);
    if (this.power.rocket > 0) target += 15;
    else if (this.boost > 0) target += 9 * this.boostK;
    if (this.crash > 0) {
      this.crash -= dt;
      this.speed = damp(this.speed, target * 0.25, 1.6, dt);
    } else if (this.speed < target) {
      this.speed = Math.min(target, this.speed + Math.max(5, (target - this.speed) * 1.6) * dt);
    } else {
      this.speed = damp(this.speed, target, 0.9, dt);
    }
    this.boost = Math.max(0, this.boost - dt);
    this.invuln = Math.max(0, this.invuln - dt);
    for (const k in this.power) this.power[k] = Math.max(0, this.power[k] - dt);

    // ----- steering -----
    const steer = this.crash > 0 || this.frozen ? 0 : input.steer;
    const latMax = 12.5 * b.handling;
    if (this.grounded) {
      const resp = this.ice > 0 ? 1.4 : 9 * b.handling;
      this.vx = damp(this.vx, steer * latMax, resp, dt);
    } else {
      this.vx = damp(this.vx, steer * latMax * 0.4, 1.6, dt);
    }
    this.ice = Math.max(0, this.ice - dt);
    this.x += this.vx * dt;
    if (Math.abs(this.x) > HALF_W) { this.x = Math.sign(this.x) * HALF_W; this.vx *= -0.2; }
    this.s += this.speed * dt;

    // ----- vertical -----
    const ramp = world.rampAt(this.s, this.x);
    let ground = groundRel(this.s, this.x);
    if (ramp) ground = Math.max(ground, ramp.top);

    if (this.grounded) {
      if (this.onRamp && !ramp) {
        // left the lip: launch
        const big = this.onRamp.big;
        this.vrel = this.speed * (big ? 0.6 : 0.47) + 3;
        this.takeoff(true, big);
        ev.push({ type: "launch", big });
      } else if (input.jump && this.crash <= 0 && !this.frozen) {
        this.vrel = 7.4;
        this.takeoff(false, false);
        ev.push({ type: "ollie" });
      } else {
        this.h = ground;
        this.onRamp = ramp ? ramp.ramp : null;
      }
    }
    if (!this.grounded) {
      this.air += dt;
      this.vrel -= GRAV * dt;
      this.h += this.vrel * dt;
      this.airMax = Math.max(this.airMax, this.h - ground);
      // ---- tricks ----
      const canTrick = this.crash <= 0 && !this.frozen && this.fromRamp;
      if (canTrick && input.flipHold && this.air > 0.06) {
        this.flip += FLIP_RATE * b.air * dt;
        this.flipping = true;
        this.flipTarget = Math.ceil(this.flip / TAU - 0.0001) * TAU;
      } else {
        this.flipping = false;
        // finish the current flip, or settle back if it had barely started
        if (Math.abs(this.flipTarget - this.flip) > 1e-4) {
          if (this.flipTarget - this.flip > TAU * 0.82 && this.flipTarget - TAU >= 0) this.flipTarget -= TAU;
          const d = this.flipTarget - this.flip;
          this.flip += Math.sign(d) * Math.min(Math.abs(d), FLIP_RATE * b.air * dt * (d > 0 ? 1 : 0.7));
          if (Math.abs(this.flipTarget - this.flip) <= 1e-4 && this.flipTarget > 0) this.doneAt = this.air;
        }
      }
      if (canTrick && Math.abs(steer) > 0.35 && this.air > 0.1 && (this.spinDir === 0 || Math.sign(steer) === this.spinDir)) {
        this.spinDir = Math.sign(steer);
        this.spin += this.spinDir * SPIN_RATE * b.air * dt;
        this.spinTarget = this.spinDir > 0 ? Math.ceil(this.spin / TAU - 0.0001) * TAU : Math.floor(this.spin / TAU + 0.0001) * TAU;
      } else if (this.spin !== this.spinTarget) {
        const rem = this.spinTarget - this.spin;
        if (Math.abs(rem) > TAU * 0.85) this.spinTarget -= Math.sign(rem) * TAU;
        const d = this.spinTarget - this.spin;
        this.spin += Math.sign(d) * Math.min(Math.abs(d), SPIN_RATE * b.air * dt);
        if (Math.abs(this.spin - this.spinTarget) < 1e-4 && this.spinTarget !== 0) this.doneAt = Math.max(this.doneAt, this.air);
      }
      if (this.h <= ground) {
        this.h = ground;
        ev.push(this.land(ground, ramp));
        this.onRamp = ramp ? ramp.ramp : null;
      }
    }
    this.compress = damp(this.compress, 0, 6, dt);
    this.tumble = this.crash > 0 ? this.tumble + dt * 9 : damp(this.tumble, nearestMul(this.tumble), 10, dt);
    return ev;
  }

  takeoff(ramp, big) {
    this.grounded = false;
    this.onRamp = null;
    this.air = 0; this.airMax = 0;
    this.flip = 0; this.spin = 0; this.flipTarget = 0; this.spinTarget = 0; this.spinDir = 0;
    this.lastLaunchBig = big;
    this.doneAt = 0;
    this.fromRamp = ramp;
  }

  land(ground, ramp) {
    const impact = -this.vrel;
    this.grounded = true;
    this.vrel = 0;
    const flipErr = Math.abs(this.flip - nearestMul(this.flip));
    const spinErr = Math.abs(this.spin - nearestMul(this.spin));
    const flips = Math.round(this.flip / TAU);
    const spins = Math.round(Math.abs(this.spin) / TAU);
    const air = this.air;
    this.compress = Math.min(1, impact / 16);
    const bad = air > 0.22 && (flipErr > 0.62 || spinErr > 0.7);
    const res = { type: "land", air, flips, spins, impact, perfect: false, bad, height: this.airMax, fromRamp: this.fromRamp, flipErr, spinErr, rawFlip: this.flip, tgt: this.flipTarget };
    if (!bad) {
      // perfect = the rotation finished right before touchdown (or you landed it clean by hand)
      res.perfect = (flips + spins) > 0 && flipErr < 0.16 && spinErr < 0.2 && (air - this.doneAt < 0.3 || (this.doneAt === 0 && flipErr < 0.1));
    } else {
      res.flips = 0; res.spins = 0;
    }
    this.flip = 0; this.spin = 0; this.flipTarget = 0; this.spinTarget = 0; this.spinDir = 0;
    this.flipping = false;
    return res;
  }

  wipeout(mild = false) {
    const tgt = targetSpeed(this.s);
    this.crash = mild ? 0.45 : 0.8;
    this.speed = Math.max(this.speed * (mild ? 0.6 : 0.4), tgt * (mild ? 0.45 : 0.32));
    this.invuln = this.crash + 1.4;
    this.tumbleAxis = fxRand() < 0.5 ? 1 : -1;
    this.boost = 0;
  }

  addBoost(t, k = 1) { this.boost = Math.max(this.boost, t); this.boostK = k; }

  // ----- visuals -----
  worldPos(out) {
    out.set(centerX(this.s) + this.x, baseY(this.s) + this.h, -this.s);
    return out;
  }
  heading() {
    const dX = centerDX(this.s) * Math.max(this.speed, 1) + this.vx;
    return Math.atan2(-dX, Math.max(this.speed, 1));
  }

  pose(dt, time) {
    if (!this.rider) return;
    const u = this.rider.userData;
    this.worldPos(this.group.position);
    const yaw = this.heading();
    // board turns with the carve; rider stands sideways on it
    this.lean = damp(this.lean, this.grounded ? -this.vx / 12.5 : 0, 7, dt);
    this.group.rotation.set(0, 0, 0);
    this.rider.rotation.order = "YXZ";
    this.rider.rotation.y = yaw + this.spin + (this.crash > 0 ? this.tumble * 0.3 * this.tumbleAxis : 0);
    // pitch to the slope when grounded
    this.rider.rotation.x = this.grounded ? -0.29 : damp(this.rider.rotation.x, -0.12, 3, dt);
    this.rider.rotation.z = this.lean * 0.55;
    u.flip.rotation.x = this.flip + (this.crash > 0 ? this.tumble * 0.5 : 0);
    u.flip.rotation.z = this.crash > 0 ? Math.sin(this.tumble) * 0.6 * this.tumbleAxis : 0;

    // body: crouch, arms, head
    const crouch = Math.min(1, this.compress * 0.8 + (this.grounded ? 0.15 + Math.abs(this.lean) * 0.4 : 0) + (this.flipping ? 0.55 : 0));
    u.body.position.y = -0.95 - crouch * 0.28;
    u.legF.thigh.rotation.z = -crouch * 0.9;
    u.legB.thigh.rotation.z = -crouch * 0.9;
    u.legF.g.rotation.z = crouch * 0.45;
    u.legB.g.rotation.z = crouch * 0.45;
    u.torso.position.y = 1.0 - crouch * 0.12;
    u.torso.rotation.z = -crouch * 0.35 + this.lean * 0.4;
    const sway = Math.sin(time * 3.1) * 0.12;
    if (this.crash > 0) {
      u.armF.rotation.set(Math.sin(time * 20) * 1.2, 0, 2.2);
      u.armB.rotation.set(Math.cos(time * 18) * 1.2, 0, 2.4);
    } else if (!this.grounded) {
      const grab = this.flipping || Math.abs(this.spinDir) > 0;
      u.armF.rotation.set(grab ? -0.3 : -0.9 + sway, 0, grab ? 0.9 : 1.6);
      u.armB.rotation.set(grab ? 0.3 : 0.9 - sway, 0, grab ? 0.9 : 1.4);
    } else {
      u.armF.rotation.set(-0.9 - this.lean * 0.8 + sway, 0, 0.5 + crouch * 0.4);
      u.armB.rotation.set(0.9 - this.lean * 0.8 - sway, 0, 0.35 + crouch * 0.3);
    }
    u.head.rotation.z = crouch * 0.25;
    if (u.cape) u.cape.rotation.z = -0.6 - Math.min(1, this.speed / 40) * 0.6 + Math.sin(time * 14) * 0.08;

    // blink while invulnerable after a crash
    const vis = this.crash > 0 || this.invuln <= 0 || this.power.shield > 0 || this.power.rocket > 0 || Math.floor(time * 14) % 2 === 0;
    this.rider.visible = vis;
    this.shieldMesh.visible = this.power.shield > 0;
    if (this.shieldMesh.visible) {
      this.shieldMesh.material.uniforms.t.value = time;
      this.shieldMesh.material.uniforms.a.value = this.power.shield < 2 ? (Math.floor(time * 8) % 2 ? 0.3 : 1) : 1;
      this.shieldMesh.position.y = 1.0 + (this.h - groundRel(this.s, this.x)) * 0;
    }
  }

  // board edge points (for trails), in world space
  boardEdges(l, r, back = 0.75) {
    const yaw = this.rider ? this.rider.rotation.y : 0;
    const p = this.group.position;
    const bx = Math.sin(yaw) * back, bz = Math.cos(yaw) * back;
    const sx = Math.cos(yaw) * 0.17, sz = -Math.sin(yaw) * 0.17;
    l.set(p.x + bx - sx, p.y + 0.03, p.z + bz - sz);
    r.set(p.x + bx + sx, p.y + 0.03, p.z + bz + sz);
  }
}
