// Runs the show: scene, modes, collisions, scoring, camera and juice.
import * as THREE from "three";
import { World, targetSpeed } from "./world.js";
import { Player, GRAV } from "./player.js";
import { Environment, biomeIndex, PAL } from "./env.js";
import { Particles, Ribbon } from "./fx.js";
import { Avalanche } from "./avalanche.js";
import { Input } from "./input.js";
import { audio } from "./audio.js";
import { sdk } from "./sdk.js";
import { save, persist } from "./save.js";
import { RIDERS, BOARDS, UPGRADES, POWER_COLORS } from "./data.js";
import { centerX, centerDX, baseY, groundRel, pathX, HALF_W, heightAt } from "./track.js";
import { seed as seedRng, fxRand, fxSeed } from "./rng.js";
import { Autopilot } from "./autopilot.js";
import { buildRider, buildTree, part, merge, mats } from "./models.js";
import { missions } from "./missions.js";

const TAU = Math.PI * 2;
const damp = (a, b, k, dt) => a + (b - a) * (1 - Math.exp(-k * dt));
const GAP_MAX = 52;

export class Game {
  constructor(canvas, ui, opts = {}) {
    this.canvas = canvas;
    this.ui = ui;
    this.opts = opts;
    this.capture = opts.capture || null;
    this.renderer = new THREE.WebGLRenderer({ canvas, antialias: true, powerPreference: "high-performance", preserveDrawingBuffer: !!this.capture });
    this.renderer.shadowMap.enabled = true;
    this.renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    this.renderer.outputColorSpace = THREE.SRGBColorSpace;
    this.renderer.toneMapping = THREE.NoToneMapping;
    this.scene = new THREE.Scene();
    this.camera = new THREE.PerspectiveCamera(64, 16 / 9, 0.3, 1200);
    this.quality = this.capture ? "high" : save.quality;
    this.env = new Environment(this.scene, this.quality);
    this.world = new World(this.scene);
    this.player = new Player(this.scene);
    this.puffs = new Particles(this.scene, 1400, false);
    this.sparks = new Particles(this.scene, 900, true);
    this.avalanche = new Avalanche(this.scene, this.puffs);
    this.carveTrail = new Ribbon(this.scene, 160, { color: new THREE.Color("#9fb6d6"), additive: false });
    this.boardTrail = new Ribbon(this.scene, 40, { color: new THREE.Color("#ffffff"), additive: true });
    this.input = new Input(canvas);
    this.input.onPause = () => this.togglePause();
    this.auto = new Autopilot();
    this.mode = "boot";
    this.time = 0;
    this.camPos = new THREE.Vector3();
    this.camLook = new THREE.Vector3();
    this.camShake = 0;
    this.fovKick = 0;
    this._v = new THREE.Vector3(); this._v2 = new THREE.Vector3(); this._v3 = new THREE.Vector3();
    this._l = new THREE.Vector3(); this._r = new THREE.Vector3();
    this._c = new THREE.Color();
    this.lastAd = performance.now();
    this.frameTimes = [];
    this.buildStudio();
    this.applyLook();
    this.applyQuality();
    window.addEventListener("resize", () => this.resize());
    this.resize();
    this.lastTrailS = 0;
  }

  // ---------------- setup ----------------
  applyLook(riderId = save.rider, boardId = save.board) {
    const skin = RIDERS.find((r) => r.id === riderId) || RIDERS[0];
    const board = BOARDS.find((b) => b.id === boardId) || BOARDS[0];
    this.player.setLook(skin, board);
    this.boardColor = board.trail;
    if (this.studio) this.studioLook(skin, board);
  }

  // A small turntable stage for the shop, rendered instead of the slope.
  buildStudio() {
    const sc = new THREE.Scene();
    const sky = new THREE.Mesh(new THREE.SphereGeometry(60, 24, 12), new THREE.ShaderMaterial({
      side: THREE.BackSide, depthWrite: false,
      vertexShader: `varying float vY; void main(){ vY = normalize(position).y; gl_Position = projectionMatrix*modelViewMatrix*vec4(position,1.); }`,
      fragmentShader: `varying float vY; void main(){ vec3 a = vec3(0.86,0.94,1.0), b = vec3(0.22,0.52,0.88); gl_FragColor = vec4(mix(a, b, smoothstep(-0.1, 0.6, vY)), 1.); }`,
    }));
    sc.add(sky);
    const ground = new THREE.Mesh(part(new THREE.CircleGeometry(30, 40), "#eef6ff", { r: [-Math.PI / 2, 0, 0], jitter: 0.03 }), mats.lambert);
    ground.receiveShadow = true;
    sc.add(ground);
    const ped = new THREE.Mesh(merge([
      part(new THREE.CylinderGeometry(1.5, 1.7, 0.4, 28), "#ffffff", { p: [0, 0.2, 0], jitter: 0.04 }),
      part(new THREE.CylinderGeometry(1.72, 1.72, 0.08, 28), "#3fa9ff", { p: [0, 0.06, 0], jitter: 0 }),
    ]), mats.lambert);
    ped.receiveShadow = true;
    sc.add(ped);
    const tree = buildTree("#2e6a46");
    const trees = [];
    [[-6.5, -9, 1.4], [6.8, -11, 1.7], [-10, -14, 2], [11, -15, 2.2], [2.5, -18, 2.4], [-4, -13, 1.2], [-14, -8, 1.8]].forEach(([x, z, s]) => {
      const t = new THREE.Mesh(tree, mats.lambert); t.position.set(x, 0, z); t.scale.setScalar(s); t.rotation.y = x; t.castShadow = true; sc.add(t); trees.push(t);
    });
    sc.add(new THREE.HemisphereLight(0xeaf5ff, 0x9fb4cf, 1.0));
    const sun = new THREE.DirectionalLight(0xfff4e0, 1.5);
    sun.position.set(-4, 8, 6); sun.castShadow = true;
    sun.shadow.mapSize.set(1024, 1024);
    Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 4, bottom: -4, near: 1, far: 30 });
    sc.add(sun);
    const cam = new THREE.PerspectiveCamera(30, 1, 0.1, 200);
    const holder = new THREE.Group();
    holder.position.y = 0.5;
    sc.add(holder);
    this.studio = { scene: sc, camera: cam, holder, rider: null, t: 0 };
  }
  studioLook(skin, board) {
    const st = this.studio;
    if (st.rider) { st.holder.remove(st.rider); st.rider.traverse((o) => o.geometry && o.geometry.dispose()); }
    st.rider = buildRider(skin, board);
    st.rider.traverse((o) => { if (o.isMesh) o.castShadow = true; });
    st.holder.add(st.rider);
  }
  renderStudio(dt) {
    const st = this.studio;
    st.t += dt;
    const w = this.capture ? this.capture.w : window.innerWidth, h = this.capture ? this.capture.h : window.innerHeight;
    const cam = st.camera;
    cam.aspect = w / h;
    // rider on the free side of the screen: left in landscape, top in portrait
    if (w >= h) { cam.position.set(0, 2.6, 11.5); cam.lookAt(0, 1.1, 0); cam.setViewOffset(w, h, w * 0.22, 0, w, h); }
    else { cam.position.set(0, 2.8, 14); cam.lookAt(0, 1.1, 0); cam.setViewOffset(w, h, 0, h * 0.26, w, h); }
    cam.updateProjectionMatrix();
    const r = st.rider;
    if (r) {
      st.holder.rotation.y = -0.6 + Math.sin(st.t * 0.6) * 0.9 + st.t * 0.25;
      const u = r.userData;
      const b = Math.sin(st.t * 2.2);
      u.body.position.y = -0.95 - 0.08 - b * 0.03;
      u.legF.thigh.rotation.z = u.legB.thigh.rotation.z = -0.3 - b * 0.05;
      u.legF.g.rotation.z = u.legB.g.rotation.z = 0.15;
      u.armF.rotation.set(-0.7 + b * 0.1, 0, 0.6);
      u.armB.rotation.set(0.7 - b * 0.1, 0, 0.5);
      if (u.cape) u.cape.rotation.z = -0.3 + Math.sin(st.t * 3) * 0.1;
    }
    this.renderer.render(st.scene, cam);
  }
  applyQuality() {
    const q = this.quality;
    const dpr = window.devicePixelRatio || 1;
    let pr = q === "high" ? Math.min(dpr, 2) : q === "medium" ? Math.min(dpr, 1.25) : Math.min(dpr, 0.85);
    if (this.capture) pr = this.capture.dpr || 1;
    this.renderer.setPixelRatio(pr);
    const shadows = q !== "low";
    this.renderer.shadowMap.enabled = shadows;
    this.env.setShadows(shadows);
    this.env.sun.shadow.mapSize.set(q === "high" ? 2048 : 1024, q === "high" ? 2048 : 1024);
    if (this.env.sun.shadow.map) { this.env.sun.shadow.map.dispose(); this.env.sun.shadow.map = null; }
    this.scene.traverse((o) => { if (o.material && o.material.needsUpdate !== undefined) o.material.needsUpdate = true; });
    this.resize();
  }
  setQuality(q) { this.quality = q; save.quality = q; persist(); this.applyQuality(); }

  resize() {
    let w = window.innerWidth, h = window.innerHeight;
    if (this.capture) { w = this.capture.w; h = this.capture.h; }
    this.renderer.setSize(w, h, !this.capture);
    this.camera.aspect = w / h;
    // keep enough width visible in portrait
    this.baseFov = w / h < 1 ? 64 + (1 - w / h) * 26 : 64;
    this.camera.updateProjectionMatrix();
    const ph = h * this.renderer.getPixelRatio();
    const scale = ph / (2 * Math.tan((this.camera.fov * Math.PI) / 360));
    this.puffs.uniforms.scale.value = scale;
    this.sparks.uniforms.scale.value = scale;
    this.env.setPixelScale(ph, this.camera.fov);
    this.portrait = w / h < 1;
  }

  // ---------------- modes ----------------
  newWorld(seedN, tutorial) {
    seedRng(seedN);
    fxSeed(seedN * 7 + 1);
    this.world.reset(tutorial);
    this.player.reset(this.capture && this.startS ? this.startS : 6);
    this.puffs.clear(); this.sparks.clear();
    this.carveTrail.clear(); this.boardTrail.clear();
    this.world.update(0, this.player.s);
  }

  toAttract() {
    this.mode = "attract";
    this.paused = false;
    this.newWorld((Math.random() * 1e9) | 0, false);
    this.player.started = true;
    this.player.speed = 18;
    this.gap = 999;
    this.avalanche.setVisible(false);
    this.snapCamera();
    audio.setMusicMode("menu");
    sdk.gameplayStop();
  }

  toShowcase(on) {
    if (on) {
      this.prevMode = this.mode;
      this.mode = "showcase";
      this.player.speed = 0;
    } else if (this.mode === "showcase") {
      this.mode = "attract";
    }
  }

  startRun() {
    const tutorial = save.tutorial;
    this.newWorld(this.capture ? this.capture.seed : (Math.random() * 1e9) | 0, tutorial && !this.capture);
    this.mode = "intro";
    this.introT = 0;
    this.paused = false;
    const start = UPGRADES.find((u) => u.id === "start");
    this.gap = 30 + save.up.start * start.step;
    this.avalanche.setVisible(true);
    this.run = {
      score: 0, dist: 0, coins: 0, flips: 0, spins: 0, perfect: 0, snowmen: 0, gates: 0, powers: 0, boosts: 0,
      combo: 0, maxCombo: 0, maxFlip: 0, revived: false, coinStreak: 0, coinStreakT: 0, gateStreak: 0, startTime: this.time,
    };
    this.lastBiome = 0;
    this.hintsShown = {};
    this.player.started = false;
    this.player.speed = 0;
    missions.beginRun();
    this.ui.showHud(true);
    this.ui.updateHud(this);
    audio.setMusicMode("play");
    audio.rumbleHit();
    this.camShake = 0.6;
    this.introCam();
    if (tutorial && !this.capture) this.ui.hint("Steer with ← →  /  A D  /  drag", 3.5, "steer");
  }

  beginPlay() {
    this.mode = "play";
    this.player.started = true;
    this.player.speed = 14;
    this.playStart = this.time;
    sdk.gameplayStart();
    audio.go();
    this.ui.popup("GO!", "go");
  }

  togglePause(force) {
    if (this.mode !== "play" && this.mode !== "intro") return;
    const p = force === undefined ? !this.paused : force;
    if (p === this.paused) return;
    this.paused = p;
    this.ui.showPause(p);
    if (p) sdk.gameplayStop(); else sdk.gameplayStart();
    audio.setPaused(p);
  }

  caught() {
    this.mode = "caught";
    this.caughtT = 0;
    this.player.wipeout(false);
    this.player.crash = 99;
    audio.rumbleHit();
    audio.crash();
    sdk.gameplayStop();
    this.camShake = 1.2;
    this.ui.flash("white", 1.2);
  }

  finishRun() {
    this.mode = "over";
    sdk.gameplayStop();
    const r = this.run;
    r.score = Math.floor(r.score);
    const best = r.score > save.best;
    if (best) { save.best = r.score; sdk.happytime(); }
    save.bestDist = Math.max(save.bestDist, Math.floor(r.dist));
    save.coins += r.coins;
    save.runs++;
    save.totals.dist += Math.floor(r.dist);
    save.totals.coins += r.coins;
    save.totals.flips += r.flips;
    save.totals.snowmen += r.snowmen;
    if (save.tutorial && r.dist > 250) save.tutorial = false;
    const done = missions.endRun();
    persist();
    audio.over();
    this.ui.showHud(false);
    this.ui.showOver(this, best, done);
  }

  revive() {
    this.mode = "play";
    this.run.revived = true;
    this.gap = 34;
    const p = this.player;
    p.crash = 0; p.tumble = 0;
    p.invuln = 3;
    p.speed = targetSpeed(p.s) * 0.8;
    p.grounded = true; p.h = groundRel(p.s, p.x); p.vrel = 0;
    this.ui.showHud(true);
    sdk.gameplayStart();
    audio.power();
    this.ui.popup("SECOND WIND!", "go");
  }

  // ---------------- main tick ----------------
  tick(dt) {
    this.time += dt;
    audio.gameOn = this.mode !== "attract" && this.mode !== "showcase";
    if (this.paused) { this.render(); return; }
    const p = this.player;
    let inp = { steer: 0, jump: false, flipHold: false };
    const autoplay = this.mode === "attract" || ((this.capture || this.opts.auto) && this.mode !== "showcase");
    if (autoplay) inp = this.auto.drive(this, dt);
    else if (this.mode === "play") inp = this.input.frame(dt, p.airborne);
    else this.input.frame(dt, p.airborne);

    if (this.mode === "intro") {
      this.introT += dt;
      if (this.introT > 1.9) this.beginPlay();
    }
    if (this.mode === "showcase") {
      p.speed = 0;
      p.frozen = true;
    } else p.frozen = false;

    const opts = {};
    if (this.mode === "caught") opts.speedCap = 0;
    const ev = this.mode === "showcase" ? [] : p.update(dt, inp, this.world, opts);
    if (this.mode === "caught") p.speed = damp(p.speed, 0, 3, dt);
    this.world.update(dt, p.s);
    this.world.updateDynamic(dt, p.s, (o) => this.onWake(o));

    if (this.mode === "play" || this.mode === "attract" || this.mode === "intro" || (this.capture && this.mode !== "showcase")) {
      for (const e of ev) this.onEvent(e);
      this.collide(dt);
      this.collectCoins(dt);
    }
    if (this.mode === "play" || this.mode === "intro" || this.mode === "caught") this.updateAvalanche(dt);
    if (this.mode === "play") this.updateRun(dt);
    if (this.mode === "caught") {
      this.caughtT += dt;
      if (this.caughtT > 1.5 && !this.capture) this.finishRun();
    }

    p.pose(dt, this.time);
    this.emitFx(dt);
    this.puffs.update(dt);
    this.sparks.update(dt);
    this.updateCamera(dt);
    this.env.update(dt, p.s, this.camera, p.group.position);
    const danger = this.mode === "play" ? Math.max(0, Math.min(1, (30 - this.gap) / 30)) : 0;
    audio.update(p.speed, p.grounded, Math.abs(p.vx) / 12, danger, this.mode === "play" || this.mode === "intro");
    if (this.mode === "play" || this.mode === "intro") this.ui.updateHud(this);
    this.ui.tick(dt);
    if (!this.noRender) { if (this.mode === "showcase") this.renderStudio(dt); else this.render(); }
    this.autoQuality(dt);
  }

  render() {
    this.renderer.render(this.scene, this.camera);
  }

  autoQuality(dt) {
    if (this.capture || this.mode !== "play") return;
    this.frameTimes.push(dt);
    if (this.frameTimes.length < 180) return;
    const avg = this.frameTimes.reduce((a, b) => a + b, 0) / this.frameTimes.length;
    this.frameTimes.length = 0;
    if (avg > 1 / 38 && this.quality !== "low") {
      this.setQuality(this.quality === "high" ? "medium" : "low");
      this.ui.toast(`Graphics set to ${this.quality.toUpperCase()} for smoother play`);
    }
  }

  // ---------------- avalanche ----------------
  updateAvalanche(dt) {
    const p = this.player;
    const base = targetSpeed(p.s);
    const k = Math.min(0.93, 0.83 + p.s / 70000);
    const warm = Math.min(1, (this.time - (this.playStart || 0)) / 4);
    let avSpeed = 12 + (base * k - 12) * warm;
    if (this.mode === "intro") avSpeed = this.introT > 0.6 ? 7 : 0;
    if (this.mode === "play" || this.mode === "intro") {
      this.gap += (p.speed - avSpeed) * dt;
      this.gap = Math.min(GAP_MAX, this.gap);
      if (this.capture) this.gap = Math.max(this.capture.minGap || 11, Math.min(this.capture.maxGap || 22, this.gap));
      if (this.gap <= 0 && this.mode === "play") this.caught();
    } else if (this.mode === "caught") {
      this.gap = damp(this.gap, -8, 2, dt);
    }
    this.avalanche.update(dt, p.s - this.gap, avSpeed, this.gap);
    if (this.mode === "play") {
      const d = Math.max(0, Math.min(1, (22 - this.gap) / 22));
      this.camShake = Math.max(this.camShake, d * 0.25);
    }
  }

  // ---------------- run bookkeeping ----------------
  get mult() { return save.rank * (this.player.power.x2 > 0 ? 2 : 1); }

  updateRun(dt) {
    const p = this.player, r = this.run;
    const ds = Math.max(0, p.s - p.prevS);
    r.dist += ds;
    r.score += ds * this.mult;
    r.coinStreakT -= dt;
    if (r.coinStreakT <= 0) r.coinStreak = 0;
    missions.track("dist", r.dist, true);
    missions.track("score", r.score, true);
    const bi = biomeIndex(p.s);
    if (bi !== this.lastBiome) {
      this.lastBiome = bi;
      this.ui.banner(PAL[bi].name, `${Math.floor(r.dist)} m`);
    }
    // tutorial hints
    if (this.world.tutorial) {
      const next = this.world.objects.find((o) => o.alive && o.s > p.s && o.s - p.s < 45 && (o.kind === "log" || o.kind === "ramp"));
      if (next && next.kind === "log" && !this.hintsShown.log) { this.hintsShown.log = 1; this.ui.hint("JUMP the log: SPACE / tap", 2.6, "jump"); }
      if (next && next.kind === "ramp" && !this.hintsShown.ramp) { this.hintsShown.ramp = 1; this.ui.hint("Off the ramp, HOLD SPACE / hold touch to FLIP.<br>Let go before you land!", 4.2, "flip"); }
      if (!this.hintsShown.av && p.s > 120) { this.hintsShown.av = 1; this.ui.hint("Keep your speed up. Don't let the avalanche catch you!", 3.2, "av"); }
    }
  }

  addScore(pts, label) {
    if (!this.run || this.mode !== "play") return 0;
    const v = Math.round(pts * this.mult);
    this.run.score += v;
    return v;
  }

  onEvent(e) {
    const p = this.player, r = this.run;
    const live = this.mode === "play";
    if (e.type === "ollie") { audio.jump(); this.spray(10, 4); }
    if (e.type === "launch") { audio.launch(); this.spray(18, 6); this.fovKick = 6; }
    if (e.type === "land") {
      const pos = p.group.position;
      if (e.fromRamp) (this.log || (this.log = [])).push({ t: "land", f: e.flips, sp: e.spins, perf: e.perfect, air: +e.air.toFixed(2), fe: +e.flipErr.toFixed(2), se: +e.spinErr.toFixed(2), raw: +e.rawFlip.toFixed(2), tgt: +e.tgt.toFixed(2) });
      if (e.bad) {
        if (p.power.rocket > 0 || p.power.shield > 0) {
          if (p.power.shield > 0 && p.power.rocket <= 0) { p.power.shield = 0; audio.shieldBreak(); this.ui.popup("SHIELD SAVE!", "bad"); }
        } else {
          p.wipeout(false);
          (this.log || (this.log = [])).push({ t: "badland", s: Math.round(p.s) });
          audio.crash();
          this.camShake = 0.8;
          this.puffs.burst(pos.x, pos.y + 0.5, pos.z, 40, { speed: 7, life: 1.0, size: 1.0, size1: 2.4, color: [0xffffff, 0xe8f2ff], alpha: 0.95, grav: 6, drag: 1.5, hemi: true });
          if (r) { r.combo = 0; }
          if (live || this.capture) this.ui.popup("WIPEOUT!", "bad");
          return;
        }
      }
      audio.land(Math.min(1, e.impact / 18));
      this.camShake = Math.max(this.camShake, Math.min(0.5, e.impact / 40));
      this.puffs.burst(pos.x, pos.y + 0.2, pos.z, Math.round(10 + e.impact), { speed: 5 + e.impact * 0.2, life: 0.8, size: 0.6, size1: 1.6, color: [0xffffff, 0xeef5ff], alpha: 0.9, grav: 7, drag: 2, hemi: true });
      const tricks = e.flips + e.spins;
      if (tricks > 0) {
        const names = [];
        if (e.flips) names.push(["", "BACKFLIP", "DOUBLE BACKFLIP", "TRIPLE BACKFLIP", "QUAD BACKFLIP", "INSANE BACKFLIP"][Math.min(5, e.flips)]);
        if (e.spins) names.push(`${e.spins * 360}`);
        if (r) {
          r.combo++;
          r.maxCombo = Math.max(r.maxCombo, r.combo);
          r.flips += e.flips; r.spins += e.spins;
          r.maxFlip = Math.max(r.maxFlip, e.flips);
          if (e.perfect) r.perfect++;
        }
        let pts = e.flips * 700 + e.spins * 450 + Math.max(0, e.air - 0.8) * 300;
        pts *= 1 + 0.5 * (tricks - 1);
        const combo = r ? r.combo : 1;
        pts *= 1 + 0.25 * Math.min(16, combo - 1);
        if (e.perfect) pts *= 1.5;
        const got = this.addScore(pts);
        p.addBoost(1.2 + tricks * 0.5 + (e.perfect ? 0.8 : 0), e.perfect ? 1.25 : 1);
        audio.trick(tricks, e.perfect);
        this.sparks.burst(pos.x, pos.y + 1, pos.z, 30 + tricks * 10, { speed: 8, life: 0.8, size: 0.35, size1: 0.05, color: [0xffe066, 0x7fe8ff, 0xff8ad8, 0xffffff], alpha: 1, grav: 4, drag: 1.5 });
        if (live || this.capture) {
          this.ui.trick(names.join(" + "), e.perfect, live ? got : 0, combo);
        }
        if (live) {
          missions.track("flips", e.flips); missions.track("spins", e.spins);
          if (e.perfect) missions.track("perfect", 1);
          missions.track("multiflip", e.flips, true);
          missions.track("combo", combo, true);
        }
        this.fovKick = 8;
      } else if (e.air > 1.1 && e.fromRamp) {
        if (live) { const got = this.addScore(e.air * 200); this.ui.trick("BIG AIR", false, got, r ? r.combo : 0); }
        p.addBoost(0.8);
      }
    }
  }

  onWake(o) {
    if (o.kind === "yeti") { audio.roar(); if (this.mode === "play") this.ui.warn("YETI!"); }
    else if (this.mode === "play") this.ui.warn("SNOWBALL!");
  }

  // ---------------- collisions ----------------
  collide(dt) {
    const p = this.player, r = this.run, live = this.mode === "play";
    const objs = this.world.objects;
    const pr = 0.38;
    const above = p.h - groundRel(p.s, p.x);
    for (let i = 0; i < objs.length; i++) {
      const o = objs[i];
      if (o.s > p.s + 8) break;
      if (!o.alive || o.s < p.s - 8) continue;
      const ds = Math.abs(o.s - p.s), dx = Math.abs(o.x - p.x);
      const rs = o.rs || o.r;
      if (o.kind === "gate") {
        if (p.prevS < o.s && p.s >= o.s) {
          o.alive = false;
          if (dx < o.r) {
            if (r) { r.gateStreak++; r.gates++; }
            const got = this.addScore(150 * Math.min(5, r ? r.gateStreak : 1));
            audio.gate();
            if (live) { this.ui.small(`GATE x${r.gateStreak}  +${got}`, "#7fd6ff"); missions.track("gates", 1); }
            this.sparks.burst(centerX(o.s) + o.x, heightAt(o.s, o.x) + 1.2, -o.s, 16, { speed: 5, life: 0.6, size: 0.3, size1: 0.05, color: [0x7fd6ff, 0xffffff], grav: 3, drag: 2 });
          } else if (r) r.gateStreak = 0;
        }
        continue;
      }
      if (ds > rs + pr || dx > o.r + pr) continue;
      if (o.kind === "ramp") continue;
      if (o.kind === "ice") {
        const e = (o.x - p.x) ** 2 / (o.r * o.r) + (o.s - p.s) ** 2 / (o.rs * o.rs);
        if (e < 1 && p.grounded) p.ice = 0.12;
        continue;
      }
      if (o.kind === "boost") {
        if (p.grounded) {
          o.alive = false;
          p.addBoost(2.2, 1.2);
          audio.boost();
          this.fovKick = 10;
          if (r) r.boosts++;
          this.addScore(60);
          if (live) { this.ui.small("BOOST!", "#5ff3ff"); missions.track("boosts", 1); }
        }
        continue;
      }
      if (o.kind === "power") {
        if (above < 4) this.grabPower(o);
        continue;
      }
      if (above > o.h) continue;
      if (o.hard) {
        if (p.power.rocket > 0) { this.smashHard(o); continue; }
        if (p.invuln > 0 || p.crash > 0) continue;
        if (p.power.shield > 0) {
          p.power.shield = 0;
          p.invuln = 1.0;
          audio.shieldBreak();
          this.smashHard(o);
          if (live || this.capture) this.ui.popup("SHIELD SAVE!", "bad");
          continue;
        }
        // hit!
        const mild = o.kind === "pebble" || o.kind === "log";
        (this.log || (this.log = [])).push({ t: "hit", kind: o.kind, s: Math.round(p.s), x: +p.x.toFixed(1), ox: +o.x.toFixed(1), above: +above.toFixed(2) });
        p.wipeout(mild);
        if (r) { r.combo = 0; r.gateStreak = 0; }
        audio.crash();
        this.camShake = mild ? 0.5 : 0.9;
        const pos = p.group.position;
        this.puffs.burst(pos.x, pos.y + 0.8, pos.z, 36, { speed: 6, life: 0.9, size: 0.8, size1: 2.2, color: [0xffffff, 0xdfe9f7], alpha: 0.95, grav: 6, drag: 1.5 });
        if (o.kind === "tree") this.sparks.burst(pos.x, pos.y + 3, pos.z, 0, {});
        if (live) this.ui.popup(mild ? "OOF!" : "CRASH!", "bad");
        if (o.kind === "snowball") this.smashHard(o);
      } else {
        // soft: snowmen and slalom poles
        o.alive = false;
        if (o.mesh) o.mesh.visible = false;
        const wx = centerX(o.s) + o.x, wy = heightAt(o.s, o.x);
        if (o.kind === "snowman") {
          p.speed *= 0.93;
          audio.smash();
          this.puffs.burst(wx, wy + 1.2, -o.s, 30, { speed: 6, life: 0.9, size: 0.6, size1: 1.4, color: [0xffffff, 0xf0f6ff], alpha: 1, grav: 9, drag: 1, vz: -p.speed * 0.5 });
          this.sparks.burst(wx, wy + 2, -o.s, 4, { speed: 4, life: 0.8, size: 0.25, color: 0xff7a1a, grav: 9 });
          const got = this.addScore(100);
          if (r) r.snowmen++;
          if (live) { this.ui.small(`SMASH! +${got}`, "#ffffff"); missions.track("snowmen", 1); }
        } else {
          audio.pole();
          this.puffs.burst(wx, wy + 1, -o.s, 8, { speed: 3, life: 0.5, size: 0.4, size1: 0.8, color: 0xffffff, grav: 6 });
          if (r) r.gateStreak = 0;
        }
      }
    }
  }

  smashHard(o) {
    const wx = centerX(o.s) + o.x, wy = heightAt(o.s, o.x);
    if (o.mesh) { o.mesh.visible = false; o.alive = false; }
    if (o.dyn) o.alive = false;
    if (!o.mesh) o.alive = false;
    this.puffs.burst(wx, wy + 1.5, -o.s, 30, { speed: 7, life: 1.0, size: 0.9, size1: 2.0, color: [0xffffff, 0xe0ecfa], alpha: 1, grav: 7, drag: 1.2 });
    this.sparks.burst(wx, wy + 1.5, -o.s, 20, { speed: 8, life: 0.6, size: 0.4, size1: 0.05, color: [0xffb02e, 0xffe066], grav: 3, drag: 2 });
    audio.smash();
    this.camShake = Math.max(this.camShake, 0.3);
    this.addScore(80);
  }

  grabPower(o) {
    const p = this.player, live = this.mode === "play";
    o.alive = false;
    o.mesh.visible = false;
    const up = (id) => { const u = UPGRADES.find((x) => x.id === id); return u.base + u.step * (save.up[id] || 0); };
    const dur = { magnet: up("magnet"), shield: up("shield"), rocket: up("rocket"), x2: 12 }[o.type];
    p.power[o.type] = dur;
    if (o.type === "rocket") { p.invuln = 0; this.fovKick = 14; }
    audio.power();
    const pos = p.group.position;
    this.sparks.burst(pos.x, pos.y + 1.2, pos.z, 40, { speed: 7, life: 0.7, size: 0.4, size1: 0.05, color: [POWER_COLORS[o.type], 0xffffff], grav: 1, drag: 2 });
    if (this.run) this.run.powers++;
    if (live) {
      missions.track("powers", 1);
      this.ui.popup({ magnet: "COIN MAGNET!", shield: "SHIELD!", rocket: "ROCKET BOARD!", x2: "DOUBLE SCORE!" }[o.type], "power");
    }
  }

  collectCoins(dt) {
    const p = this.player, r = this.run;
    const coins = this.world.coins;
    const pos = p.group.position;
    const magnet = p.power.magnet > 0;
    const reach = magnet ? 11 : 0;
    const cy = pos.y + 0.9;
    for (let i = 0; i < coins.length; i++) {
      const c = coins[i];
      if (c.s > p.s + 14) break;
      if (!c.alive || c.s < p.s - 6) continue;
      if (magnet && !c.pull && Math.abs(c.s - p.s) < reach && Math.abs(c.x - p.x) < reach) c.pull = 1;
      if (c.pull) {
        const k = 1 - Math.exp(-14 * dt);
        c.wx += (pos.x - c.wx) * k; c.wy += (cy - c.wy) * k; c.wz += (pos.z - c.wz) * k;
        c.s = -c.wz;
      }
      const dx = c.wx - pos.x, dy = c.wy - cy, dz = c.wz - pos.z;
      if (dx * dx + dy * dy * 0.6 + dz * dz < 1.6) {
        c.alive = false;
        const v = c.kind === "gem" ? 10 : 1;
        if (r && this.mode === "play") {
          r.coins += v;
          r.coinStreak++; r.coinStreakT = 0.6;
          missions.track("coins", r.coins, true);
        }
        if (c.kind === "gem") { audio.gem(); if (this.mode === "play") this.ui.small("GEM +10", "#ff8ae0"); }
        else audio.coin(r ? r.coinStreak : 0);
        this.sparks.burst(c.wx, c.wy, c.wz, c.kind === "gem" ? 18 : 7, { speed: 3.5, life: 0.4, size: 0.28, size1: 0.02, color: c.kind === "gem" ? [0xff6fd8, 0xffffff] : [0xffd94a, 0xfff3a0], grav: 0, drag: 3, vz: -p.speed * 0.8 });
      }
    }
  }

  // ---------------- fx ----------------
  spray(n, sp) {
    const p = this.player, pos = p.group.position;
    this.puffs.burst(pos.x, pos.y + 0.1, pos.z + 0.6, n, { speed: sp, life: 0.6, size: 0.4, size1: 1.2, color: 0xffffff, alpha: 0.9, grav: 6, drag: 2, hemi: true, vz: -p.speed * 0.4 });
  }

  emitFx(dt) {
    const p = this.player, pos = p.group.position;
    if (this.mode === "showcase") { this.carveTrail.update(1); this.boardTrail.update(2); return; }
    // spray off the board edge when carving
    if (p.grounded && p.speed > 3 && p.crash <= 0) {
      const carve = Math.min(1, Math.abs(p.vx) / 10);
      const rate = (6 + p.speed * 0.9 + carve * 70) * dt;
      let n = Math.floor(rate + fxRand());
      const yaw = p.rider.rotation.y;
      const side = Math.sign(p.vx) || 1;
      while (n-- > 0) {
        const back = 0.2 + fxRand() * 0.6;
        this.puffs.emit({
          x: pos.x + Math.sin(yaw) * back + side * 0.2, y: pos.y + 0.08, z: pos.z + Math.cos(yaw) * back,
          vx: -side * (1 + carve * 5) * (0.5 + fxRand()) + (fxRand() - 0.5) * 2, vy: 1.5 + fxRand() * (2 + carve * 3), vz: -p.speed * 0.55 + (fxRand() - 0.5) * 2,
          life: 0.45 + fxRand() * 0.4, size: 0.25 + fxRand() * 0.25, size1: 0.8 + carve * 0.6, color: fxRand() < 0.5 ? 0xffffff : 0xeef4ff, alpha: 0.85, grav: 8, drag: 2.5,
        });
      }
    }
    if (p.crash > 0 && p.grounded && fxRand() < 0.7) this.spray(2, 3);
    // carve marks in the snow
    p.boardEdges(this._l, this._r);
    if (p.grounded && p.crash <= 0) {
      const alpha = 0.32 + Math.min(0.3, Math.abs(p.vx) / 30);
      this._l.y = baseY(p.s) + groundRel(p.s, p.x - 0.17) + 0.04 + (p.h - groundRel(p.s, p.x));
      this._r.y = this._l.y;
      if (!this.trailOn) { this.carveTrail.add(this._l, this._r, 0); this.carveTrail.add(this._l, this._r, alpha); this.lastTrailS = p.s; this.trailOn = true; }
      else if (p.s - this.lastTrailS > 0.7) { this.carveTrail.add(this._l, this._r, alpha); this.lastTrailS = p.s; }
      else this.carveTrail.setHead(this._l, this._r, alpha);
    } else if (this.trailOn) {
      this.carveTrail.add(this._l, this._r, 0); this.trailOn = false;
    }
    this.carveTrail.update(0.9);
    // glowing board trail (fancy boards, rocket)
    const glow = p.power.rocket > 0 ? "#ff8a2f" : this.boardColor;
    if (glow && p.speed > 5) {
      p.boardEdges(this._l, this._r, 0.6);
      this._l.y += 0.15; this._r.y += 0.15;
      const hw = 0.16;
      const yaw = p.rider.rotation.y;
      this._l.x -= Math.cos(yaw) * hw; this._l.z += Math.sin(yaw) * hw;
      this._r.x += Math.cos(yaw) * hw; this._r.z -= Math.sin(yaw) * hw;
      if (glow === "rainbow") this._c.setHSL((this.time * 0.5) % 1, 1, 0.6); else this._c.set(glow);
      this.boardTrail.add(this._l, this._r, p.power.rocket > 0 ? 0.5 : 0.4, this._c);
      this.boardTrail.update(1.4);
    } else { this.boardTrail.pts.length && this.boardTrail.pts.shift(); this.boardTrail.update(1.4); }
    // rocket flames
    if (p.power.rocket > 0) {
      const yaw = p.rider.rotation.y;
      for (let i = 0; i < 3; i++) {
        this.sparks.emit({
          x: pos.x + Math.sin(yaw) * 0.9, y: pos.y + 0.25, z: pos.z + Math.cos(yaw) * 0.9,
          vx: (fxRand() - 0.5) * 2, vy: fxRand() * 2, vz: 4 + fxRand() * 3,
          life: 0.3, size: 0.55, size1: 0.1, color: fxRand() < 0.5 ? 0xff7a1a : 0xffd23f, alpha: 1,
        });
      }
    }
    // boost speed streaks
    if ((p.boost > 0 || p.power.rocket > 0) && fxRand() < 0.9) {
      const f = this.camera.getWorldDirection(this._v3);
      for (let i = 0; i < 2; i++) {
        const a = fxRand() * TAU, rr = 2.5 + fxRand() * 4;
        this.sparks.emit({
          x: this.camera.position.x + f.x * 12 + Math.cos(a) * rr, y: this.camera.position.y + f.y * 12 + Math.sin(a) * rr * 0.6, z: this.camera.position.z + f.z * 12,
          vx: -f.x * 60, vy: -f.y * 60, vz: -f.z * 60, life: 0.18, size: 0.12, color: 0xffffff, alpha: 0.6,
        });
      }
    }
    // magnet sparkle
    if (p.power.magnet > 0 && fxRand() < 0.5) {
      const a = fxRand() * TAU;
      this.sparks.emit({ x: pos.x + Math.cos(a) * 1.2, y: pos.y + 0.9 + (fxRand() - 0.5), z: pos.z + Math.sin(a) * 1.2, vx: -Math.cos(a) * 2, vz: -Math.sin(a) * 2, life: 0.4, size: 0.2, color: 0xff5a6a, alpha: 0.9 });
    }
  }

  // ---------------- camera ----------------
  chaseTarget(posOut, lookOut, back = 6.2, up = 2.8) {
    const p = this.player;
    const s = p.s;
    const dx = centerDX(s + 6);
    const fx = dx, fz = -1;
    const n = Math.hypot(fx, fz);
    const wpos = p.group.position;
    const gy = baseY(s) + groundRel(s, p.x);
    const air = Math.max(0, wpos.y - gy);
    const ry = gy + air * 0.82;
    const camS = s - back;
    posOut.set(wpos.x - (fx / n) * back * 0.98 - p.x * 0.18, ry + up + back * 0.3, wpos.z - (fz / n) * back);
    // never dip below the snow
    const minY = heightAt(camS, p.x * 0.8) + 1.5;
    if (posOut.y < minY) posOut.y = minY;
    lookOut.set(wpos.x + (fx / n) * 9 - p.x * 0.12, ry + 0.4 - 9 * 0.3 * 0.6, wpos.z + (fz / n) * 9);
  }

  activeShot() {
    const shots = this.capture && this.capture.shots;
    if (!shots) return null;
    for (const s of shots) if (this.time >= s.a && this.time < s.b) return s;
    return null;
  }

  snapCamera() {
    this.chaseTarget(this.camPos, this.camLook);
    this.camera.position.copy(this.camPos);
    this.camera.lookAt(this.camLook);
  }

  introCam() {
    this.snapCamera();
  }

  updateCamera(dt) {
    const p = this.player, cam = this.camera;
    const tp = this._v, tl = this._v2;
    let fov = this.baseFov + Math.min(7, Math.max(0, p.speed - 22) * 0.4) + (p.boost > 0 ? 4 : 0) + (p.power.rocket > 0 ? 7 : 0);
    const portraitBack = this.portrait ? 2.5 : 0;
    if (this.mode === "showcase") {
      const wpos = p.group.position;
      const yaw = p.rider.rotation.y;
      // stand the camera off the rider's front, offset so the rider sits on the left of the screen
      const side = this.portrait ? 0 : 1.6;
      const fx = Math.cos(yaw), fz = -Math.sin(yaw);
      tp.set(wpos.x + fx * 4.6 - Math.sin(yaw) * 1.2, wpos.y + 1.7, wpos.z + fz * 4.6 - Math.cos(yaw) * 1.2);
      tl.set(wpos.x - fz * side * 0 + Math.sin(yaw) * 0 , wpos.y + (this.portrait ? 0.4 : 1.0), wpos.z);
      // shift look target so rider appears left
      const right = this._v3.set(-fz, 0, fx).normalize().multiplyScalar(-side);
      tl.add(right);
      this.camPos.lerp(tp, 1 - Math.exp(-5 * dt));
      this.camLook.lerp(tl, 1 - Math.exp(-5 * dt));
      fov = this.portrait ? 60 : 45;
    } else if (this.mode === "intro") {
      // start looking back up the mountain at the avalanche, then orbit round behind the rider
      const t = Math.min(1, this.introT / 1.8);
      const e = t < 0.35 ? 0 : (t - 0.35) / 0.65;
      const ee = e * e * (3 - 2 * e);
      const wpos = p.group.position;
      this.chaseTarget(tp, tl, 6.2 + portraitBack, 2.8 + portraitBack * 0.4);
      const ang = Math.PI * (1 - ee);
      const rad = 7 + ee * 1.5;
      const bx = tp.x - wpos.x, bz = tp.z - wpos.z;
      const bl = Math.hypot(bx, bz) || 1;
      const ca = Math.cos(ang), sa = Math.sin(ang);
      const ox = (bx / bl) * ca - (bz / bl) * sa, oz = (bx / bl) * sa + (bz / bl) * ca;
      const camY = wpos.y + 1.6 + (tp.y - wpos.y - 1.6) * ee;
      tp.set(wpos.x + ox * rad, camY, wpos.z + oz * rad);
      const lookBack = this._v3.set(wpos.x, wpos.y + 3.5, wpos.z + 12);
      tl.lerpVectors(lookBack, tl, ee);
      this.camPos.copy(tp); this.camLook.copy(tl);
    } else if (this.mode === "caught") {
      this.chaseTarget(tp, tl, 6.2 + portraitBack, 2.8);
      tp.y += this.caughtT * 4;
      tp.z += this.caughtT * 3;
      this.camPos.lerp(tp, 1 - Math.exp(-3 * dt));
      this.camLook.lerp(tl, 1 - Math.exp(-3 * dt));
    } else if (this.capture && this.activeShot()) {
      // trailer camera shots: in front of the rider looking back at the avalanche, blended with the chase cam
      const sh = this.activeShot();
      const t = (this.time - sh.a) / (sh.b - sh.a);
      const bin = sh.cut ? 1 : Math.min(1, (this.time - sh.a) / 0.7);
      const bout = Math.min(1, (sh.b - this.time) / (sh.out || 1.2));
      let bl = Math.max(0, Math.min(bin, bout));
      bl = bl * bl * (3 - 2 * bl);
      const ee = 1 - bl;
      const wpos = p.group.position;
      const yaw = p.heading();
      const fx = -Math.sin(yaw), fz = -Math.cos(yaw);
      const hv = sh.view || {};
      const dist = (hv.dist || 5) + t * (hv.dolly === undefined ? 1.5 : hv.dolly), side = hv.side === undefined ? 7 : hv.side, upv = hv.up === undefined ? 1 : hv.up;
      const rx = -fz, rz = fx; // right of travel
      const gy = baseY(p.s) + groundRel(p.s, p.x);
      const baseH = hv.ground ? gy : wpos.y;
      const front = this._v3.set(wpos.x + fx * dist + rx * side, baseH + upv - t * (hv.sink || 0.6), wpos.z + fz * dist + rz * side);
      const lb = hv.lookBack === undefined ? 3 : hv.lookBack;
      const look = new THREE.Vector3(wpos.x - fx * lb, (hv.ground ? gy + 1 : wpos.y + 0.6) + (hv.lookUp || 0), wpos.z - fz * lb);
      this.chaseTarget(tp, tl, 6.2 + portraitBack, 2.8 + portraitBack * 0.4);
      tp.lerpVectors(front, tp, ee);
      tl.lerpVectors(look, tl, ee);
      this.camPos.copy(tp); this.camLook.copy(tl);
      fov = (this.portrait ? 74 : (hv.fov || 58)) * (1 - ee) + fov * ee;
      this.shotFov = true;
    } else {
      this.chaseTarget(tp, tl, 6.2 + portraitBack, 2.8 + portraitBack * 0.4);
      if (this.mode === "attract") { tp.x += Math.sin(this.time * 0.25) * 3; tp.y += 1; }
      // smooth lateral motion, but follow the rider down the slope through an offset so speed adds no lag
      const w = p.group.position, gy = baseY(p.s) + groundRel(p.s, p.x);
      const r = this.camRef || { z: w.z, y: gy };
      const k = 1 - Math.exp(-9 * dt);
      this.camPos.x += (tp.x - this.camPos.x) * k;
      const oz = this.camPos.z - r.z, oy = this.camPos.y - r.y;
      this.camPos.z = w.z + oz + (tp.z - w.z - oz) * k;
      this.camPos.y = gy + oy + (tp.y - gy - oy) * (1 - Math.exp(-6 * dt));
      const lk = 1 - Math.exp(-10 * dt);
      const lz = this.camLook.z - r.z, ly = this.camLook.y - r.y;
      this.camLook.x += (tl.x - this.camLook.x) * lk;
      this.camLook.z = w.z + lz + (tl.z - w.z - lz) * lk;
      this.camLook.y = gy + ly + (tl.y - gy - ly) * lk;
    }
    // where the rider was this frame, for the chase camera's offset smoothing next frame
    this.camRef = { z: p.group.position.z, y: baseY(p.s) + groundRel(p.s, p.x) };
    this.fovKick = damp(this.fovKick, 0, 3, dt);
    cam.fov = damp(cam.fov, fov + this.fovKick, 4, dt);
    if (this.mode === "intro" || this.shotFov) cam.fov = fov;
    this.shotFov = false;
    cam.updateProjectionMatrix();
    cam.position.copy(this.camPos);
    this.camShake = Math.max(0, this.camShake - dt * 1.6);
    if (this.camShake > 0) {
      const a = this.camShake * this.camShake * 0.6;
      cam.position.x += (fxRand() - 0.5) * a; cam.position.y += (fxRand() - 0.5) * a;
    }
    cam.lookAt(this.camLook);
  }
}
