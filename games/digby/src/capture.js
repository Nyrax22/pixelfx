// ?capture=1 : a deterministic, scripted run used to render the store covers and the preview video.
// Frame 0 (and the first 60 frames) IS the landscape cover, so the thumbnail and the video always match.

import { mulberry } from "./util.js";
import { freshSave } from "./platform.js";
import { T, TILE, ORE_BY_ID, W } from "./data.js";
import { ARENA } from "./world.js";
import { noLig } from "./fx.js";

export function startCapture({ A, img, fx, renderer, Game, Q }) {
  Math.random = mulberry(+(Q.get("seed") || 7));
  const save = freshSave(424242);
  Object.assign(save.upg, { drill: 10, bag: 8, stam: 8, armor: 8, lamp: 7, speed: 3, radar: 0, luck: 2 });
  renderer.capZoom = 1.45; renderer.camBias = 0.66; renderer.zoom = 1.45; renderer.applyZoom();
  save.ores = 99; save.quest = 99;
  const hooks = new Proxy({ fx }, { get: (t, k) => (k in t ? t[k] : () => {}) });
  const game = new Game(save, hooks);
  game.hurt = () => {};
  game.spend = () => {};
  const showHud = Q.get("hud") !== "0";
  const g = renderer.g;
  let frame = 0, logoA = 1, input = null, scene = null, fade = 0;
  const w = game.world;
  const carve = (x0, y0, x1, y1) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) w.set(x, y, T.AIR, 0); };
  const fill = (x0, y0, x1, y1, t) => { for (let y = y0; y <= y1; y++) for (let x = x0; x <= x1; x++) w.set(x, y, t, 0); };
  const ore = (x, y, id) => { const t = w.get(x, y); if (t === T.AIR || t === T.BEDROCK) return; w.set(x, y, t === T.BOULDER || t === T.GAS ? T.CRYSTAL : t, ORE_BY_ID[id].idx + 1); };
  const put = (x, y) => { Object.assign(game.p, { cx: x, cy: y, x, y, state: "idle", fallN: 0, face: 1 }); game.underground = true; };
  const enemy = (kind, x, y, extra = {}) => game.enemies.push({ kind, x, y, vx: 0, vy: 0, dir: -1, t: 0, seed: 1, hurtT: 0, hopAt: 1, hp: 9e9, maxHp: 9e9, dmg: 0, speed: 1.4, move: kind === "mite" || kind === "bat" ? "fly" : kind === "slime" ? "hop" : "crawl", reward: 0, ...extra });
  const SCENES = {
    crystal() {
      const y = 352, x = 19;
      fill(10, y - 6, 30, y + 5, T.CRYSTAL);
      carve(x - 1, y - 1, x + 1, y); carve(x + 3, y - 2, x + 8, y);
      fill(x + 3, y + 1, x + 8, y + 1, T.CRYSTAL);
      const rich = [["amethyst", -2, 0], ["emerald", -3, 0], ["ruby", -4, 0], ["emerald", -5, 0], ["amethyst", -6, 0], ["ruby", -2, -1], ["sapphire", -3, -2], ["emerald", 0, -2], ["ruby", 1, -2], ["amethyst", -1, -2],
        ["sapphire", 2, -1], ["gold", 2, 1], ["emerald", -1, 1], ["ruby", 0, 2], ["amethyst", 1, 1], ["sapphire", -4, 1], ["gold", -3, 2], ["emerald", 4, 2], ["ruby", 6, -3], ["amethyst", 9, -1], ["emerald", -6, -3], ["diamond", -5, 2], ["diamond", 3, -3], ["gold", 9, 1], ["ruby", -7, -1]];
      for (const [id, dx, dy] of rich) ore(x + dx, y + dy, id);
      w.set(x - 6, y + 2, T.RELIC);
      put(x, y);
      enemy("mite", x + 5.5, y - 1.2);
      input = (f) => (f < 60 ? null : f < 128 ? [-1, 0] : f < 150 ? [0, 1] : [-1, 0]);
    },
    fungus() {
      const y = 186, x = 16;
      fill(8, y - 6, 32, y + 5, T.FUNGUS);
      carve(x - 2, y - 1, x + 9, y); carve(x + 4, y - 3, x + 7, y - 2);
      for (const [id, dx, dy] of [["gold", -3, 0], ["silver", 0, 1], ["gold", 3, 1], ["sapphire", 8, -2], ["gold", 10, 0], ["silver", 5, 1], ["iron", -1, -2], ["gold", 2, -2]]) ore(x + dx, y + dy, id);
      w.set(x + 9, y + 1, T.CHEST);
      put(x, y);
      enemy("slime", x + 6, y, { dir: -1 });
      enemy("bat", x + 5, y - 2.5);
      input = (f) => (f < 20 ? [1, 0] : f < 70 ? [1, 0] : f < 90 ? [0, 1] : [1, 0]);
    },
    magma() {
      const y = 476, x = 18;
      fill(8, y - 6, 32, y + 5, T.BASALT);
      carve(x - 3, y - 1, x + 5, y);
      fill(x + 6, y - 1, x + 9, y, T.LAVA); fill(x + 6, y + 1, x + 9, y + 1, T.BASALT);
      fill(x - 6, y - 4, x - 4, y - 3, T.LAVA); fill(x - 6, y - 2, x - 4, y - 2, T.BASALT);
      for (const [id, dx, dy] of [["diamond", 2, 1], ["obsidian", 0, 1], ["ruby", 4, -2], ["diamond", -2, -2], ["obsidian", 3, 1], ["emerald", -4, 0], ["diamond", 5, 1], ["obsidian", -1, -2], ["ruby", 1, -2]]) ore(x + dx, y + dy, id);
      put(x - 2, y);
      game.bombs.push({ x: x + 2, y, t: 1.3 });
      input = (f) => (f < 55 ? null : f < 100 ? [-1, 0] : [0, -1]);
    },
    boss() {
      renderer.capZoom = 1.6; renderer.camBias = 0.6;
      put(19, ARENA.bottom - 11);
      game.boss.wake();
      game.boss.state = "roam"; game.boss.st = 0;
      game.boss.x = 12; game.boss.y = ARENA.bottom - 15;
      game.boss.target = [24, ARENA.bottom - 14];
      for (let i = 0; i < 200; i++) game.boss.update(1 / 60);
      game.boss.state = "windup"; game.boss.st = 0;
      input = (f) => (f % 50 < 20 ? [1, 0] : f % 50 < 40 ? [-1, 0] : null);
    },
  };
  function setScene(name) {
    game.enemies.length = 0; game.falling.length = 0; game.bombs.length = 0; game.flares.length = 0;
    if (game.boss.fighting) game.boss.reset();
    fx.clear();
    scene = name; SCENES[name](); sceneFrame = 0;
    renderer.follow(game, 1, true);
  }
  let sceneFrame = 0;
  const timeline = [[0, "crystal"], [190, "fungus"], [310, "magma"], [430, "boss"]];
  function drawLogo(a) {
    if (a <= 0) return;
    const cw = renderer.cv.width, ch = renderer.cv.height, portrait = ch > cw * 1.1;
    g.setTransform(1, 0, 0, 1, 0, 0);
    g.globalAlpha = a;
    const grd = g.createRadialGradient(cw / 2, ch * 0.28, 0, cw / 2, ch * 0.28, Math.max(cw, ch) * 0.6);
    grd.addColorStop(0, "rgba(8,6,12,0.55)"); grd.addColorStop(1, "rgba(8,6,12,0)");
    g.fillStyle = grd; g.fillRect(0, 0, cw, ch);
    const U = Math.min(cw / 1920, ch / 1080) * (portrait ? 1.55 : 1);
    const big = Math.round((portrait ? 150 : 215) * U * (portrait ? 1 : 1)), small = Math.round(big * 0.6);
    const mole = img.mole, ms = Math.round((portrait ? 300 : 448) * U / 64) * 64 || 64;
    g.imageSmoothingEnabled = false;
    const text = (str, x, y, size, fillC, shadowC) => {
      str = noLig(str);
      g.font = `700 ${size}px Pixelify, monospace`; g.textAlign = "left"; g.textBaseline = "alphabetic";
      const o = Math.max(2, Math.round(size * 0.06));
      g.fillStyle = "#1a1020"; g.fillText(str, x + o * 2, y + o * 2);
      g.lineJoin = "round"; g.lineWidth = o * 2.2; g.strokeStyle = "#1a1020"; g.strokeText(str, x, y);
      g.fillStyle = shadowC; g.fillText(str, x + o, y + o);
      g.fillStyle = fillC; g.fillText(str, x, y);
    };
    g.font = `700 ${big}px Pixelify, monospace`;
    const wBig = g.measureText("DEEP DIG").width;
    if (portrait) {
      const mx = cw / 2 - ms / 2, my = ch * 0.05;
      g.drawImage(mole, mx, my, ms, ms);
      const tx = cw / 2 - wBig / 2;
      text("DIGBY'S", tx, my + ms + small * 1.05, small, "#fff4d8", "#c86a10");
      text("DEEP DIG", tx, my + ms + small + big * 0.95, big, "#ffd34a", "#c86a10");
    } else {
      const total = ms * 0.92 + wBig, x0 = cw / 2 - total / 2, cy = ch * 0.3;
      g.drawImage(mole, x0, cy - ms * 0.62, ms, ms);
      text("DIGBY'S", x0 + ms * 0.92, cy - big * 0.2, small, "#fff4d8", "#c86a10");
      text("DEEP DIG", x0 + ms * 0.92, cy + big * 0.72, big, "#ffd34a", "#c86a10");
    }
    g.globalAlpha = 1;
  }
  function render() {
    renderer.draw(game, fx);
    drawLogo(logoA);
    if (fade > 0) { g.setTransform(1, 0, 0, 1, 0, 0); g.fillStyle = `rgba(8,6,12,${fade})`; g.fillRect(0, 0, renderer.cv.width, renderer.cv.height); }
  }
  function tick(dt) {
    const next = timeline.find(([f]) => f === frame);
    if (next) setScene(next[1]);
    const frozen = frame < 60;
    if (!frozen) {
      const d = input ? input(sceneFrame) : null;
      game.update(dt, { dir: d });
      if (scene === "boss") {
        const B = game.boss;
        if (B.state === "dive" || B.state === "under") { B.state = "spit"; B.st = 0; B.shots = 0; }
        if (B.state === "roam") { B.target = [game.p.x + Math.sin(sceneFrame * 0.06) * 5, game.p.y - 3.5 + Math.cos(sceneFrame * 0.09) * 1.5]; if (B.st > 1.2) { B.state = "windup"; B.st = 0; } }
      }
      if (scene === "boss" && sceneFrame % 12 === 0) {
        const s = game.boss.segs[Math.floor(game.boss.segs.length / 2)];
        if (s) game.boss.damage(70, s);
      }
      fx.update(dt, (x, y) => game.isSolid(Math.floor(x / TILE), Math.floor(y / TILE)));
      if (Math.random() < dt * 10) fx.ambient(renderer.cam.x + Math.random() * renderer.vw, renderer.cam.y + Math.random() * renderer.vh, scene === "fungus" ? "spore" : scene === "crystal" ? "glint" : "ember");
      renderer.follow(game, dt);
      sceneFrame++;
    }
    // fades between scenes
    const upcoming = timeline.find(([f]) => f > frame);
    fade = upcoming && upcoming[0] - frame <= 8 ? (8 - (upcoming[0] - frame)) / 8 : sceneFrame < 8 && frame > 60 ? 1 - sceneFrame / 8 : 0;
    frame++;
  }
  window.__cap = {
    step(n, dt = 1 / 30) { for (let i = 0; i < n; i++) tick(dt); render(); return { frame, scene, boss: game.boss.hp }; },
    logo(a) { logoA = a; },
  };
  void W; void A; void showHud;
  // first frame
  tick(0); frame = 0; setScene("crystal"); render();
}
