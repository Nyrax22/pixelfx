// The dig site: a seeded grid of rock, ore, caves, hazards and secrets, plus what the player changed.

import { W, H, T, BIOMES, ORES, RELICS, BOSS_TOP, biomeAt, solid } from "./data.js";
import { mulberry, fbm, hash2 } from "./util.js";

export const ARENA = { top: BOSS_TOP + 8, bottom: H - 5, left: 2, right: W - 3 };

export class World {
  constructor(seed) {
    this.seed = seed;
    this.t = new Uint8Array(W * H);
    this.ore = new Uint8Array(W * H);  // ore index + 1
    this.relicAt = new Map();          // cell -> relic index
    this.stations = [];                // { b, x, y }
    this.diff = new Map();             // cell -> [tile, ore] the player caused
    this.gen();
  }
  idx(x, y) { return y * W + x; }
  get(x, y) {
    if (y < 0) return T.AIR;
    if (x < 0 || x >= W || y >= H) return T.BEDROCK;
    return this.t[y * W + x];
  }
  oreAt(x, y) { return x < 0 || x >= W || y < 0 || y >= H ? 0 : this.ore[y * W + x]; }
  solid(x, y) { return solid(this.get(x, y)); }
  set(x, y, tile, ore = 0) {
    if (x < 0 || x >= W || y < 0 || y >= H) return;
    const i = y * W + x;
    this.t[i] = tile; this.ore[i] = ore;
    this.diff.set(i, [tile, ore]);
    this.dirty = true;
  }
  biomeOf(y) { return biomeAt(Math.max(0, y)); }

  gen() {
    const R = mulberry(this.seed), S = this.seed % 9973;
    const t = this.t, ore = this.ore;
    // weighted ore table per biome
    const tables = BIOMES.map((_, b) => ORES.map((o, i) => ({ i, w: b >= o.from && b <= o.to ? o.w * (1 + (b - o.from) * 0.25) : 0 })).filter((e) => e.w > 0));
    for (let y = 0; y < H; y++) {
      for (let x = 0; x < W; x++) {
        const i = y * W + x;
        if (x === 0 || x === W - 1 || y >= H - 2) { t[i] = T.BEDROCK; continue; }
        const jy = y + (fbm(x * 0.13, y * 0.09, S + 5, 2) - 0.5) * 8;
        const b = biomeAt(Math.max(0, Math.round(jy)));
        t[i] = BIOMES[b].mat;
        if (y < 7) continue;
        // caves get bigger and more common with depth
        const c = fbm(x * 0.11, y * 0.085, S, 3), worm = Math.abs(fbm(x * 0.05, y * 0.05, S + 77, 2) - 0.5);
        const thr = 0.7 - Math.min(0.08, b * 0.009);
        if (c > thr || (worm < 0.018 && y > 20)) t[i] = T.AIR;
      }
    }
    // fill second pass: hazards, ore, treasure
    for (let y = 1; y < BOSS_TOP; y++) {
      const bb = biomeAt(y);
      const dens = 0.105 + bb * 0.004, table = tables[bb], tw = table.reduce((a, e) => a + e.w, 0);
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x, here = t[i];
        const b = BIOMES.findIndex((B) => B.mat === here);
        if (here === T.AIR) {
          // icicles under ceilings in the ice biome
          if (bb === 4 && solid(t[i - W]) && t[i - W] !== T.BEDROCK && R() < 0.3) t[i] = T.ICICLE;
          continue;
        }
        if (b < 0 || here === T.BEDROCK) continue;
        const r = R();
        if (bb >= 2 && t[i + W] === T.AIR && r < 0.28) { t[i] = T.BOULDER; continue; }
        if (bb >= 2 && r < 0.012) { t[i] = T.BOULDER; continue; }
        if (bb >= 3 && r > 0.988) { t[i] = T.GAS; continue; }
        if (r > 0.012 && r < 0.012 + 0.0035 + bb * 0.0003 && y > 6) { t[i] = T.CHEST; continue; }
        if (R() < dens * (y < 4 ? 0.5 : 1)) {
          let k = R() * tw;
          for (const e of table) { k -= e.w; if (k <= 0) { ore[i] = e.i + 1; break; } }
          // ore veins: neighbours sometimes share it
          if (R() < 0.35 && x + 1 < W - 1 && t[i + 1] !== T.AIR && t[i + 1] !== T.BEDROCK) ore[i + 1] = ore[i];
        }
      }
    }
    // lava pools in the magma rift: settle at cave bottoms
    for (let y = H - 3; y >= BIOMES[8].top; y--)
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x;
        if (t[i] === T.AIR && y < BOSS_TOP && (solid(t[i + W]) || t[i + W] === T.LAVA) && hash2(x, y, this.seed) < 0.55) t[i] = T.LAVA;
      }
    // relics: three per biome, inside solid rock somewhere in the band
    RELICS.forEach((rel, k) => {
      const B = BIOMES[rel.b], bottom = BIOMES[rel.b + 1].top;
      for (let tries = 0; tries < 200; tries++) {
        const y = Math.floor(B.top + 6 + R() * (bottom - B.top - 12)), x = 2 + Math.floor(R() * (W - 4));
        const i = y * W + x;
        if (t[i] === T.AIR || t[i] === T.BEDROCK || t[i] === T.LAVA) continue;
        t[i] = T.RELIC; ore[i] = 0; this.relicAt.set(i, k);
        break;
      }
    });
    // tube stations at the top of every biome below the first
    for (let b = 1; b <= 8; b++) {
      const y = BIOMES[b].top + 3, x = 14 + Math.floor(R() * 12);
      for (let yy = y - 1; yy <= y; yy++) for (let xx = x - 1; xx <= x + 1; xx++) { t[yy * W + xx] = T.AIR; ore[yy * W + xx] = 0; }
      for (let xx = x - 1; xx <= x + 1; xx++) if (!solid(t[(y + 1) * W + xx]) || t[(y + 1) * W + xx] === T.BOULDER) t[(y + 1) * W + xx] = BIOMES[b].mat;
      for (let xx = x - 1; xx <= x + 1; xx++) if (t[(y - 2) * W + xx] === T.BOULDER) t[(y - 2) * W + xx] = BIOMES[b].mat;
      t[y * W + x] = T.STATION;
      this.stations.push({ b, x, y });
    }
    // the Molten Heart: a big cavern with ledges and lava along the floor
    const A = ARENA, cx = (A.left + A.right) / 2, cy = (A.top + A.bottom) / 2, rx = (A.right - A.left) / 2 + 1, ry = (A.bottom - A.top) / 2 + 1;
    for (let y = BOSS_TOP; y < H - 2; y++)
      for (let x = 1; x < W - 1; x++) {
        const i = y * W + x;
        ore[i] = 0;
        const q = ((x - cx) / rx) ** 2 + ((y - cy) / ry) ** 2 + (fbm(x * 0.3, y * 0.3, S + 9, 2) - 0.5) * 0.25;
        t[i] = q < 1 ? T.AIR : T.BASALT;
      }
    // a solid floor with two small lava pits near the walls
    for (let x = A.left; x <= A.right; x++) for (let y = A.bottom - 1; y <= A.bottom + 1; y++) if (t[y * W + x] === T.AIR) t[y * W + x] = y === A.bottom + 1 && (x < A.left + 4 || x > A.right - 4) ? T.LAVA : y >= A.bottom ? T.BASALT : T.AIR;
    for (let x = A.left; x <= A.right; x++) if (t[(A.bottom + 2) * W + x] === T.AIR) t[(A.bottom + 2) * W + x] = T.BASALT;
    const ledges = [[6, A.bottom - 5, 6], [W - 12, A.bottom - 5, 6], [16, A.bottom - 10, 8], [5, A.top + 12, 5], [W - 10, A.top + 12, 5], [17, A.top + 6, 6]];
    for (const [lx, ly, lw] of ledges) for (let x = lx; x < lx + lw; x++) t[ly * W + x] = T.BASALT;
    // a guaranteed way in from the rift
    for (let y = BOSS_TOP - 4; y < A.top + 2; y++) for (let x = 19; x <= 20; x++) if (t[y * W + x] === T.LAVA) t[y * W + x] = T.AIR;
    // surface row is plain soil, no ore cheese in the first rows
    for (let x = 1; x < W - 1; x++) { t[x] = T.DIRT; ore[x] = 0; }
  }

  // ---- saving: only what changed, delta-coded ----
  serialize() {
    const keys = [...this.diff.keys()].sort((a, b) => a - b);
    let prev = 0;
    const parts = [];
    for (const k of keys) {
      const [tile, o] = this.diff.get(k);
      parts.push((k - prev).toString(36) + "." + tile.toString(36) + (o ? "." + o.toString(36) : ""));
      prev = k;
    }
    return parts.join(",");
  }
  apply(str) {
    if (!str) return;
    let prev = 0;
    for (const p of str.split(",")) {
      const [d, tile, o] = p.split(".");
      const k = prev + parseInt(d, 36);
      prev = k;
      if (k < 0 || k >= W * H) continue;
      const tv = parseInt(tile, 36), ov = o ? parseInt(o, 36) : 0;
      this.t[k] = tv; this.ore[k] = ov;
      this.diff.set(k, [tv, ov]);
    }
  }
}
