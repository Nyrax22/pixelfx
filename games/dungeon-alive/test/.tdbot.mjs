var __defProp = Object.defineProperty;
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};

// src/td.js
var td_exports = {};
__export(td_exports, {
  ENT_WP: () => ENT_WP,
  GATE_WP: () => GATE_WP,
  HEART_WP: () => HEART_WP,
  ROUTE: () => ROUTE,
  ROUTE_LEN: () => ROUTE_LEN,
  SPOTS: () => SPOTS,
  TD: () => td_default,
  WP: () => WP,
  ZONES: () => ZONES,
  advPos: () => advPos,
  advsNear: () => advsNear,
  awaken: () => awaken,
  build: () => build,
  callWave: () => callWave,
  cast: () => cast,
  chooseRelic: () => chooseRelic,
  costOf: () => costOf,
  fling: () => fling,
  grab: () => grab,
  holdAt: () => holdAt,
  hollowAt: () => hollowAt,
  launch: () => launch,
  newRun: () => newRun,
  sell: () => sell,
  setMode: () => setMode,
  step: () => step,
  towerAt: () => towerAt,
  towerDef: () => towerDef,
  upgrade: () => upgrade,
  wpXY: () => wpXY
});

// data/td.json
var td_default = {
  start: {
    blood: 180,
    lives: 20,
    nightBlood: 80
  },
  nights: 3,
  wavesPerNight: 6,
  relicEvery: 3,
  waveGap: 16,
  earlyBonus: 1.5,
  sellBack: 0.6,
  towers: {
    spike: {
      name: "\uAC00\uC2DC \uD568\uC815",
      where: "floor",
      el: "physical",
      desc: "\uBC1F\uC740 \uC801 \uC804\uC6D0 \uACF5\uACA9 \xB7 \uC800\uB834\uD568",
      lv: [
        {
          cost: 60,
          dmg: 5,
          every: 0.9,
          r: 18
        },
        {
          cost: 65,
          dmg: 16,
          every: 0.85,
          r: 20
        },
        {
          cost: 110,
          dmg: 26,
          every: 0.8,
          r: 22,
          bleed: 4
        }
      ]
    },
    arrow: {
      name: "\uC11D\uAD81\uD0D1",
      where: "wall",
      el: "physical",
      desc: "\uB2E8\uC77C \uB300\uC0C1 \xB7 \uAE34 \uC0AC\uAC70\uB9AC",
      lv: [
        {
          cost: 70,
          dmg: 8,
          every: 0.85,
          r: 110
        },
        {
          cost: 80,
          dmg: 14,
          every: 0.75,
          r: 125
        },
        {
          cost: 125,
          dmg: 22,
          every: 0.6,
          r: 140,
          pierce: 1
        }
      ]
    },
    flame: {
      name: "\uC6A9\uBA38\uB9AC \uD654\uC5FC\uAD6C",
      where: "floor",
      el: "fire",
      desc: "\uBC94\uC704 \uD654\uC5FC + \uD654\uC0C1 \xB7 \uBB34\uB9AC\uC5D0 \uAC15\uD568",
      lv: [
        {
          cost: 90,
          dmg: 7,
          every: 2.2,
          r: 36,
          burn: 2
        },
        {
          cost: 95,
          dmg: 12,
          every: 2,
          r: 42,
          burn: 3.5
        },
        {
          cost: 145,
          dmg: 19,
          every: 1.8,
          r: 48,
          burn: 6
        }
      ]
    },
    tesla: {
      name: "\uBC88\uAC1C\uD0D1",
      where: "wall",
      el: "lightning",
      desc: "\uC5F0\uC1C4 \uBC88\uAC1C \xB7 \uBC29\uC5B4 \uBB34\uC2DC",
      lv: [
        {
          cost: 110,
          dmg: 10,
          every: 1.7,
          r: 95,
          chain: 2
        },
        {
          cost: 115,
          dmg: 15,
          every: 1.5,
          r: 105,
          chain: 3
        },
        {
          cost: 165,
          dmg: 22,
          every: 1.3,
          r: 115,
          chain: 5
        }
      ]
    },
    nest: {
      name: "\uC2AC\uB77C\uC784 \uB465\uC9C0",
      where: "floor",
      el: "physical",
      desc: "\uC2AC\uB77C\uC784\uC774 \uAE38\uC744 \uB9C9\uC74C \xB7 \uC790\uB3D9 \uBD80\uD65C",
      lv: [
        {
          cost: 80,
          count: 1,
          hp: 40,
          atk: 3,
          respawn: 9
        },
        {
          cost: 85,
          count: 2,
          hp: 60,
          atk: 4,
          respawn: 8
        },
        {
          cost: 135,
          count: 3,
          hp: 95,
          atk: 7,
          respawn: 7
        }
      ]
    }
  },
  enemies: {
    warrior: {
      name: "\uC804\uC0AC",
      hp: 30,
      speed: 38,
      armor: 0.3,
      mres: 0,
      atk: 4,
      rate: 1,
      bounty: 8,
      lives: 1
    },
    rogue: {
      name: "\uB3C4\uC801",
      hp: 18,
      speed: 62,
      armor: 0,
      mres: 0,
      atk: 3,
      rate: 0.7,
      bounty: 6,
      lives: 1
    },
    mage: {
      name: "\uB9C8\uBC95\uC0AC",
      hp: 16,
      speed: 34,
      armor: 0,
      mres: 0.5,
      atk: 6,
      rate: 1.4,
      bounty: 9,
      lives: 1,
      ranged: 70
    },
    cleric: {
      name: "\uC131\uC9C1\uC790",
      hp: 22,
      speed: 36,
      armor: 0.1,
      mres: 0.3,
      atk: 2,
      rate: 1.2,
      bounty: 10,
      lives: 1,
      heal: 6,
      healEvery: 2.4
    },
    knight: {
      name: "\uBD09\uC778 \uAE30\uC0AC",
      hp: 110,
      speed: 26,
      armor: 0.55,
      mres: 0.1,
      atk: 9,
      rate: 1.3,
      bounty: 22,
      lives: 2,
      skin: "boss",
      scale: 1.25
    },
    boss: {
      name: "\uBD09\uC778 \uAE30\uC0AC \uB2E8\uC7A5",
      hp: 1e3,
      speed: 20,
      armor: 0.45,
      mres: 0.3,
      atk: 20,
      rate: 1.5,
      bounty: 200,
      lives: 10,
      skin: "boss",
      scale: 2
    }
  },
  abilities: {
    grab: {
      cd: 6,
      flingMax: 560
    },
    rockfall: {
      name: "\uB099\uC11D",
      cd: 16,
      count: 6,
      dmg: 16,
      stun: 1.1
    },
    roll: {
      name: "\uAD74\uB9BC\uB3CC",
      cd: 26,
      dmg: 22,
      knock: 280,
      speed: 160
    }
  },
  relics: [
    {
      id: "spikeDmg",
      name: "\uAD76\uC8FC\uB9B0 \uAC00\uC2DC",
      desc: "\uAC00\uC2DC \uD568\uC815 \uD53C\uD574 +45%",
      icon: "spike"
    },
    {
      id: "bleed",
      name: "\uCC22\uC5B4\uC9C4 \uC0C1\uCC98",
      desc: "\uAC00\uC2DC \uC801\uC911 \uC2DC \uCD9C\uD608 (3\uCD08, \uCD08\uB2F9 3)",
      icon: "spike"
    },
    {
      id: "arrowRate",
      name: "\uC5F0\uC0AC \uC7A5\uCE58",
      desc: "\uC11D\uAD81\uD0D1 \uACF5\uC18D +30%",
      icon: "arrow"
    },
    {
      id: "pierce",
      name: "\uBF08 \uD654\uC0B4",
      desc: "\uC11D\uAD81 \uAD00\uD1B5 +1",
      icon: "arrow"
    },
    {
      id: "flameRange",
      name: "\uAE30\uB984 \uBC14\uB2E5",
      desc: "\uD654\uC5FC \uBC94\uC704 +30% \xB7 \uD654\uC0C1 +50%",
      icon: "flame"
    },
    {
      id: "pyre",
      name: "\uC778\uAC04 \uD683\uBD88",
      desc: "\uBD88\uD0C0\uB358 \uC801 \uCC98\uCE58 \uC2DC \uD3ED\uBC1C (\uC8FC\uBCC0 12 \uD53C\uD574)",
      icon: "meteor"
    },
    {
      id: "chain",
      name: "\uC816\uC740 \uB3D9\uAD74",
      desc: "\uBC88\uAC1C \uC5F0\uC1C4 +2",
      icon: "tesla"
    },
    {
      id: "slimeHp",
      name: "\uC655 \uC2AC\uB77C\uC784",
      desc: "\uC2AC\uB77C\uC784 HP +70% \xB7 \uACF5\uACA9 +40%",
      icon: "slime"
    },
    {
      id: "sticky",
      name: "\uB048\uC801\uD55C \uC810\uC561",
      desc: "\uC2AC\uB77C\uC784\uACFC \uC2F8\uC6B0\uB294 \uC801 40% \uAC10\uC18D \xB7 \uBC1B\uB294 \uD53C\uD574 +20%",
      icon: "slime"
    },
    {
      id: "heavyHand",
      name: "\uBB34\uAC70\uC6B4 \uC190",
      desc: "\uB358\uC9C0\uAE30 \uCDA9\uB3CC \uD53C\uD574 +60%",
      icon: "thorn"
    },
    {
      id: "quickHand",
      name: "\uC274 \uD2C8 \uC5C6\uB294 \uC190",
      desc: "\uB358\uC9C0\uAE30 \uCFE8\uD0C0\uC784 -2.5\uCD08",
      icon: "thorn"
    },
    {
      id: "landslide",
      name: "\uC0B0\uC0AC\uD0DC",
      desc: "\uB099\uC11D +4\uAC1C \xB7 \uCFE8\uD0C0\uC784 -4\uCD08",
      icon: "rockfall"
    },
    {
      id: "bounty",
      name: "\uD53C\uC758 \uC218\uD655",
      desc: "\uCC98\uCE58 \uBCF4\uC0C1 +30%",
      icon: "mend"
    },
    {
      id: "interest",
      name: "\uC774\uC790",
      desc: "\uC6E8\uC774\uBE0C \uC885\uB8CC\uB9C8\uB2E4 \uBCF4\uC720 \uD53C\uC758 10% \uD68D\uB4DD (\uCD5C\uB300 40)",
      icon: "mend"
    },
    {
      id: "lives",
      name: "\uAD73\uC740 \uC2EC\uC7A5",
      desc: "\u2665 +6",
      icon: "mend"
    },
    {
      id: "execute",
      name: "\uCC98\uD615",
      desc: "HP 12% \uC774\uD558 \uC801 \uC989\uC0AC",
      icon: "scream"
    },
    {
      id: "cheap",
      name: "\uAC12\uC2FC \uBF08\uB300",
      desc: "\uC124\uCE58\xB7\uC5C5\uADF8\uB808\uC774\uB4DC \uBE44\uC6A9 -15%",
      icon: "wall"
    },
    {
      id: "boulderX",
      name: "\uC30D\uB465\uC774 \uBC14\uC704",
      desc: "\uAD74\uB9BC\uB3CC 2\uAC1C \uBC1C\uC0AC",
      icon: "roll"
    }
  ],
  bands: [
    "\uC655\uAD6D \uD1A0\uBC8C\uB300",
    "\uC7BF\uBE5B \uB291\uB300 \uC6A9\uBCD1\uB2E8",
    "\uC131\uAD11 \uAE30\uC0AC\uB2E8 \uBD84\uB300",
    "\uBD89\uC740 \uBC29\uD328\uB2E8",
    "\uC2EC\uC7A5 \uC0AC\uB0E5\uAFBC \uC870\uD569",
    "\uC655\uC2E4 \uCC44\uAD74\uB2E8 \uD638\uC704\uB300"
  ],
  captains: [
    "\uBE0C\uB78C",
    "\uC624\uC2A4\uC708",
    "\uCF00\uC77C",
    "\uB9C8\uB809",
    "\uC774\uC138\uB978",
    "\uB85C\uD0C4",
    "\uBCA0\uB974\uB098",
    "\uD558\uC705"
  ],
  awaken: {
    need: 30,
    dur: 8,
    rate: 2,
    perCombo: 4,
    comboBlood: 6
  },
  heart: {
    reach: 80,
    every: 2.2,
    dmg: 5,
    knock: 150
  }
};

// data/map.json
var map_default = {
  W: 640,
  H: 372,
  ground: 64,
  heartNode: "k1",
  entNode: "ent0",
  heartScale: 0.78,
  nodes: {
    ent0: [
      -24,
      64
    ],
    gate: [
      52,
      64
    ],
    s1: [
      74,
      98
    ],
    a0: [
      100,
      132
    ],
    a1: [
      330,
      135
    ],
    a2: [
      556,
      132
    ],
    s2: [
      598,
      172
    ],
    b0: [
      570,
      216
    ],
    b1: [
      330,
      219
    ],
    b2: [
      112,
      216
    ],
    s3: [
      66,
      284
    ],
    c0: [
      100,
      352
    ],
    c1: [
      240,
      353
    ],
    k0: [
      330,
      352
    ],
    k1: [
      452,
      352
    ],
    k2: [
      566,
      352
    ]
  },
  zones: {
    entrance: {
      kind: "entrance",
      path: [
        "ent0",
        "gate"
      ],
      h: 40
    },
    tGA: {
      kind: "tunnel",
      path: [
        "gate",
        "s1",
        "a0"
      ],
      h: 34,
      join: [
        "entrance",
        "A"
      ]
    },
    A: {
      kind: "chamber",
      name: "\uC717\uAD74",
      path: [
        "a0",
        "a1",
        "a2"
      ],
      h: 62
    },
    tAB: {
      kind: "tunnel",
      path: [
        "a2",
        "s2",
        "b0"
      ],
      h: 36,
      join: [
        "A",
        "B"
      ]
    },
    B: {
      kind: "chamber",
      name: "\uAC00\uC6B4\uB370 \uAD74",
      path: [
        "b0",
        "b1",
        "b2"
      ],
      h: 62
    },
    tBC: {
      kind: "tunnel",
      path: [
        "b2",
        "s3",
        "c0"
      ],
      h: 36,
      join: [
        "B",
        "C"
      ]
    },
    C: {
      kind: "chamber",
      name: "\uC544\uB7AB\uAD74",
      path: [
        "c0",
        "c1",
        "k0"
      ],
      h: 62
    },
    K: {
      kind: "heart",
      name: "\uC2EC\uC7A5\uC758 \uBC29",
      path: [
        "k0",
        "k1",
        "k2"
      ],
      h: 104
    }
  },
  spots: [
    [
      160,
      133
    ],
    [
      260,
      134
    ],
    [
      400,
      134
    ],
    [
      500,
      133
    ],
    [
      490,
      217
    ],
    [
      390,
      218
    ],
    [
      270,
      218
    ],
    [
      170,
      217
    ],
    [
      160,
      352
    ],
    [
      262,
      353
    ]
  ]
};

// src/map.js
var W = map_default.W;
var H = map_default.H;
var GROUND = map_default.ground;
var STEP = 6;
var WP = [];
var ZONES = {};
var nodeWp = /* @__PURE__ */ new Map();
function wpAt(x, y, zone) {
  const w = { id: WP.length, x, y, zone, nb: [] };
  WP.push(w);
  return w;
}
function link(a, b) {
  if (a === b) return;
  if (!a.nb.includes(b.id)) a.nb.push(b.id);
  if (!b.nb.includes(a.id)) b.nb.push(a.id);
}
var owner = {};
for (const [zid, z] of Object.entries(map_default.zones)) {
  const pri = z.kind === "tunnel" ? 1 : 2;
  for (const n of z.path) if (!owner[n] || owner[n].pri < pri) owner[n] = { zid, pri };
}
for (const [n, [x, y]] of Object.entries(map_default.nodes)) nodeWp.set(n, wpAt(x, y, owner[n]?.zid ?? null));
for (const [zid, z] of Object.entries(map_default.zones)) {
  const Z = { id: zid, kind: z.kind, name: z.name ?? null, h: z.h, closed: !!z.closed, join: z.join ?? null, wps: [], path: z.path.map((n) => map_default.nodes[n]) };
  ZONES[zid] = Z;
  for (let i = 0; i < z.path.length - 1; i++) {
    const A = nodeWp.get(z.path[i]), B = nodeWp.get(z.path[i + 1]);
    const len = Math.hypot(B.x - A.x, B.y - A.y), n = Math.max(1, Math.round(len / STEP));
    let prev = A;
    if (A.zone === zid && !Z.wps.includes(A.id)) Z.wps.push(A.id);
    for (let k = 1; k < n; k++) {
      const t = k / n, w = wpAt(A.x + (B.x - A.x) * t, A.y + (B.y - A.y) * t, zid);
      Z.wps.push(w.id);
      link(prev, w);
      prev = w;
    }
    link(prev, B);
    if (B.zone === zid && !Z.wps.includes(B.id)) Z.wps.push(B.id);
  }
  const xs = Z.path.map((p) => p[0]), ys = Z.path.map((p) => p[1]);
  Z.x0 = Math.min(...xs);
  Z.x1 = Math.max(...xs);
  Z.y = Math.max(...ys);
  Z.yTop = Math.min(...ys) - Z.h;
  Z.cx = (Z.x0 + Z.x1) / 2;
  const cy = (Math.min(...ys) + Math.max(...ys)) / 2;
  Z.center = Z.wps.reduce((best, id) => best == null || dist2(WP[id], Z.cx, cy) < dist2(WP[best], Z.cx, cy) ? id : best, null);
}
function dist2(w, x, y) {
  return (w.x - x) ** 2 + (w.y - y) ** 2;
}
var HEART_WP = nodeWp.get(map_default.heartNode).id;
var ENT_WP = nodeWp.get(map_default.entNode).id;
var GATE_WP = nodeWp.get("gate").id;
var wpXY = (w) => [WP[w].x, WP[w].y];
function nearestWp(x, y, maxR = Infinity, filter = null) {
  let best = null, bd = maxR * maxR;
  for (const w of WP) {
    if (filter && !filter(w)) continue;
    const d = dist2(w, x, y);
    if (d < bd) {
      bd = d;
      best = w.id;
    }
  }
  return best;
}

// src/phys.js
var G = 620;
function floorAt(z, x) {
  const p = z.path;
  if (x <= Math.min(p[0][0], p[p.length - 1][0])) return p[0][0] < p[p.length - 1][0] ? p[0][1] : p[p.length - 1][1];
  for (let i = 0; i < p.length - 1; i++) {
    const [x0, y0] = p[i], [x1, y1] = p[i + 1];
    const lo = Math.min(x0, x1), hi = Math.max(x0, x1);
    if (x >= lo && x <= hi && hi > lo) return y0 + (x - x0) / (x1 - x0) * (y1 - y0);
  }
  return p[0][0] > p[p.length - 1][0] ? p[0][1] : p[p.length - 1][1];
}
var SHAPES = Object.values(ZONES).filter((z) => z.kind !== "entrance").map((z) => {
  const dome = z.kind === "chamber" || z.kind === "heart" || z.kind === "secret";
  const pad = z.kind === "heart" ? 18 : 10;
  const th = Math.min(z.h, 36);
  const segs = [];
  for (let i = 0; i < z.path.length - 1; i++) {
    const [ax, ay] = z.path[i], [bx, by] = z.path[i + 1];
    segs.push([ax, ay - th / 2 + 3, bx, by - th / 2 + 3]);
  }
  const ys = z.path.map((p) => p[1]);
  return { z, dome, x0: z.x0 - pad, x1: z.x1 + pad, th, segs, top: Math.min(...ys) - z.h - 4, bot: Math.max(...ys) + 4 };
});
function segD2(px, py, [ax, ay, bx, by]) {
  const dx = bx - ax, dy = by - ay, L = dx * dx + dy * dy;
  const t = L ? Math.max(0, Math.min(1, ((px - ax) * dx + (py - ay) * dy) / L)) : 0;
  const qx = ax + dx * t - px, qy = ay + dy * t - py;
  return qx * qx + qy * qy;
}
function hollowAt(rooms, x, y) {
  if (x < -70 || x > W + 70 || y > H + 40) return false;
  if (y < GROUND - 1) return true;
  for (const s of SHAPES) {
    if (y < s.top - 20 || y > s.bot + 4) continue;
    if (!rooms[s.z.id]?.open) continue;
    if (s.dome && x >= s.x0 && x <= s.x1) {
      const f = floorAt(s.z, x), hw = (s.x1 - s.x0) / 2, t = (x - (s.x0 + s.x1) / 2) / hw;
      const roof = f - 8 - (s.z.h - 8) * Math.pow(Math.max(0, 1 - t * t), 0.45);
      if (y <= f + 2 && y >= roof) return true;
    }
    const r2 = (s.th / 2) ** 2;
    for (const sg of s.segs) if (segD2(x, y, sg) <= r2) return true;
  }
  return false;
}
function ceilingAbove(rooms, x, y, max = 220) {
  let k = 0;
  while (k < max && hollowAt(rooms, x, y - k - 1)) k++;
  return y - k;
}
function flyStep(rooms, b, dt, hit, { roll = false, height = 14 } = {}) {
  const n = Math.max(1, Math.ceil(dt * 240)), h = dt / n;
  const open = (x, y) => hollowAt(rooms, x, y);
  for (let i = 0; i < n; i++) {
    b.vy += G * h;
    const nx = b.x + b.vx * h;
    if (!open(nx, b.y - height * 0.5) || !open(nx, b.y - 1.5)) {
      let up = 0;
      if (b.ground) while (up < 7 && !(open(nx, b.y - 1.5 - up) && open(nx, b.y - height * 0.5 - up))) up++;
      if (b.ground && up < 7) {
        b.x = nx;
        b.y -= up;
      } else {
        hit("wall", Math.abs(b.vx));
        b.vx = -b.vx * (roll ? 0 : 0.3);
        if (roll) return false;
      }
    } else b.x = nx;
    const ny = b.y + b.vy * h;
    if (b.vy > 0 && !open(b.x, ny)) {
      const v = b.vy;
      if (v > 60) hit("floor", v);
      if (!roll && v > 190) {
        b.vy = -v * 0.22;
        b.vx *= 0.6;
      } else {
        b.vy = 0;
        b.ground = true;
      }
      let k = 0;
      while (k < 12 && !open(b.x, b.y - 1)) {
        b.y -= 1;
        k++;
      }
    } else if (b.vy < 0 && !open(b.x, ny - height)) {
      hit("roof", -b.vy);
      b.vy = 0;
    } else {
      if (b.ground && open(b.x, b.y + 2)) b.ground = false;
      if (!b.ground) b.y = ny;
      else b.vy = 0;
    }
    if (b.ground && !roll) {
      b.vx *= Math.max(0, 1 - 7 * h);
      if (Math.abs(b.vx) < 22) {
        b.vx = 0;
        return false;
      }
    }
    if (b.y > H + 30) return false;
  }
  return true;
}

// src/td.js
var ROUTE = (() => {
  const prev = /* @__PURE__ */ new Map([[ENT_WP, null]]), q = [ENT_WP];
  while (q.length) {
    const w = q.shift();
    if (w === HEART_WP) break;
    for (const nb of WP[w].nb) if (!prev.has(nb)) {
      prev.set(nb, w);
      q.push(nb);
    }
  }
  const out = [];
  for (let w = HEART_WP; w != null; w = prev.get(w)) out.unshift(w);
  return out;
})();
var IDX = new Map(ROUTE.map((w, i) => [w, i]));
var SEG = ROUTE.map((w, i) => i < ROUTE.length - 1 ? Math.hypot(WP[ROUTE[i + 1]].x - WP[w].x, WP[ROUTE[i + 1]].y - WP[w].y) : 0);
var ACC = SEG.reduce((a, s, i) => (a.push(a[i] + s), a), [0]);
var ROUTE_LEN = ACC[ACC.length - 1];
var SPOTS = (map_default.spots ?? []).map(([x, y], i) => ({ i, w: nearestWp(x, y, 40, (p) => IDX.has(p.id)), x, y }));
var routeAt = (x, y, maxR = Infinity) => nearestWp(x, y, maxR, (p) => IDX.has(p.id));
function rng(run) {
  return () => {
    let t = run.rs = run.rs + 1831565813 >>> 0;
    t = Math.imul(t ^ t >>> 15, t | 1);
    t ^= t + Math.imul(t ^ t >>> 7, t | 61);
    return ((t ^ t >>> 14) >>> 0) / 4294967296;
  };
}
var pick = (R, arr) => arr[Math.floor(R() * arr.length)];
function newRun(seed = Math.random() * 2 ** 31 | 0) {
  const rooms = {};
  for (const z of Object.values(ZONES)) rooms[z.id] = { type: z.kind === "heart" ? "heart" : z.kind === "entrance" ? "entrance" : "hall", open: true };
  const run = {
    td: 1,
    v: 4,
    seed,
    rs: seed >>> 0 || 1,
    phase: "build",
    night: 1,
    wave: 0,
    waveTotal: td_default.nights * td_default.wavesPerNight,
    blood: td_default.start.blood,
    heart: { hp: td_default.start.lives, max: td_default.start.lives },
    rooms,
    cards: [],
    monsters: [],
    advs: [],
    rocks: [],
    spawnQ: [],
    spawnT: 0,
    nextT: 0,
    t: 0,
    uid: 1,
    relics: [],
    mods: {},
    offer: null,
    kills: 0,
    leaked: 0,
    events: [],
    result: null,
    cd: { grab: 0, rockfall: 0, roll: 0 },
    streak: { n: 0, t: 0, best: 0 },
    speed: 1,
    // the renderer reads these from the old rules; keep them harmless
    rage: 0,
    rageNeed: td_default.awaken.need,
    awakeT: 0,
    mercy: [],
    day: 1
  };
  run.preview = makeWave(run, 0);
  return run;
}
var has = (run, id) => run.relics.includes(id);
var towerDef = (id) => td_default.towers[id];
function costOf(run, id, lvl) {
  const c = td_default.towers[id].lv[lvl - 1].cost;
  return Math.round(c * (has(run, "cheap") ? 0.85 : 1));
}
var towerAt = (run, spot) => run.cards.find((c) => c.spot === spot) ?? null;
function build(run, spot, id) {
  if (towerAt(run, spot) || !td_default.towers[id]) return false;
  const cost = costOf(run, id, 1);
  if (run.blood < cost) return false;
  run.blood -= cost;
  const S = SPOTS[spot];
  const t = { uid: run.uid++, id, spot, w: S.w, lvl: 1, spent: cost, cd: 0.3, hp: 0, disabledT: 0, kills: 0 };
  run.cards.push(t);
  run.events.push({ t: "place", w: S.w, id, spot });
  if (id === "nest") refillNest(run, t, true);
  return true;
}
function upgrade(run, spot) {
  const t = towerAt(run, spot);
  if (!t || t.lvl >= 3) return false;
  const cost = costOf(run, t.id, t.lvl + 1);
  if (run.blood < cost) return false;
  run.blood -= cost;
  t.spent += cost;
  t.lvl++;
  run.events.push({ t: "upgrade", w: t.w, id: t.id, lvl: t.lvl, spot });
  if (t.id === "nest") {
    for (const m of run.monsters) if (m.owner === t.uid) {
      const L = nestLv(run, t);
      m.max = L.hp;
      m.hp = L.hp;
      m.atk = L.atk;
    }
    refillNest(run, t, true);
  }
  return true;
}
function sell(run, spot) {
  const t = towerAt(run, spot);
  if (!t) return false;
  run.blood += Math.floor(t.spent * td_default.sellBack);
  run.cards = run.cards.filter((c) => c !== t);
  run.monsters = run.monsters.filter((m) => m.owner !== t.uid);
  run.events.push({ t: "sell", w: t.w, spot });
  return true;
}
function nestLv(run, t) {
  const L = td_default.towers.nest.lv[t.lvl - 1];
  return { ...L, hp: Math.round(L.hp * (has(run, "slimeHp") ? 1.7 : 1)), atk: L.atk * (has(run, "slimeHp") ? 1.4 : 1) };
}
function refillNest(run, t, now = false) {
  const L = nestLv(run, t);
  const mine = run.monsters.filter((m) => m.owner === t.uid);
  t.waiting ??= 0;
  const i0 = IDX.get(t.w);
  for (let k = mine.length; k < L.count; k++) {
    if (!now && t.waiting > 0) return;
    const slot = [0, -3, 3][k] ?? 0;
    const w = ROUTE[Math.max(1, Math.min(ROUTE.length - 3, i0 + slot))];
    const m = { id: run.uid++, w, species: "slime", hp: L.hp, max: L.hp, atk: L.atk, rate: 1, cd: 0, hitT: 0, owner: t.uid, traits: [], face: k % 2 ? 1 : -1, name: null };
    run.monsters.push(m);
    run.events.push({ t: "summon", w, m });
    t.waiting = L.respawn;
  }
}
function makeWave(run, g) {
  const R = rng(run);
  const last = g === run.waveTotal - 1, n = g + 1;
  const pool = ["warrior", "rogue"];
  if (g >= 1) pool.push("mage");
  if (g >= 3) pool.push("cleric");
  const groups = [];
  let budget = 34 + g * 26 + g * g * 1.6;
  const price = { warrior: 6, rogue: 4.5, mage: 6.5, cleric: 7.5, knight: 26 };
  if (g >= 5 && g % 2 === 1) {
    const k = 1 + Math.floor((g - 5) / 4);
    groups.push(["knight", k]);
    budget -= price.knight * k;
  }
  while (budget > 4) {
    const cls = pick(R, pool), cnt = Math.max(2, Math.min(8, Math.round(budget / price[cls] * (0.35 + R() * 0.3))));
    groups.push([cls, cnt]);
    budget -= cnt * price[cls];
  }
  if (last) groups.push(["boss", 1]);
  return { n, groups, band: pick(R, td_default.bands), captain: pick(R, td_default.captains), hp: 1 + g * 0.09 + Math.max(0, g - 8) * 0.09 };
}
function callWave(run) {
  if (run.phase === "relic" || run.phase === "end") return false;
  if (run.wave >= run.waveTotal) return false;
  const early = run.phase === "wave" && run.nextT > 0 ? Math.round(run.nextT * td_default.earlyBonus) : 0;
  if (run.phase === "wave" && (run.spawnQ.length || run.nextT <= 0)) return false;
  if (early) {
    run.blood += early;
    run.events.push({ t: "early", amount: early });
  }
  const W2 = run.preview;
  const R = rng(run);
  let lane = 0;
  for (const [cls, cnt] of W2.groups) for (let i = 0; i < cnt; i++) run.spawnQ.push(makeAdv(run, cls, W2.hp, lane++ % 3 - 1, R));
  run.spawnT = 0;
  run.wave++;
  run.phase = "wave";
  run.nextT = 0;
  run.events.push({ t: "wave", band: W2.band, captain: W2.captain, n: run.wave, of: run.waveTotal, party: run.spawnQ.map((a) => a.cls), boss: W2.groups.some((g) => g[0] === "boss") });
  run.preview = run.wave < run.waveTotal ? makeWave(run, run.wave) : null;
  return true;
}
function makeAdv(run, cls, hpK, lane, R) {
  const E = td_default.enemies[cls];
  const hp = Math.round(E.hp * hpK);
  return {
    id: run.uid++,
    cls,
    hp,
    max: hp,
    speed: E.speed * (0.92 + R() * 0.16),
    armor: E.armor,
    mres: E.mres,
    atk: E.atk,
    rate: E.rate,
    cd: 0,
    bounty: E.bounty,
    lives: E.lives,
    boss: cls === "boss",
    skin: E.skin,
    scale: E.scale ?? 1,
    ranged: E.ranged ?? 0,
    heal: E.heal ?? 0,
    healT: E.healEvery ?? 0,
    i: 0,
    cell: ROUTE[0],
    next: ROUTE[1],
    prog: 0,
    lane,
    face: 1,
    fly: null,
    frozenT: 0,
    dazeT: 0,
    slowT: 0,
    slowK: 0,
    burnT: 0,
    burnDps: 0,
    bleedT: 0,
    bleedDps: 0,
    hitT: 0,
    dead: false,
    out: false,
    gear: [...E.armor >= 0.3 ? ["physical"] : [], ...E.mres >= 0.3 ? ["arcane"] : []],
    courage: 1,
    courageMax: 1,
    state: "walk",
    trig: [],
    name: td_default.enemies[cls].name
  };
}
var active = (a) => !a.dead && !a.out;
var targetable = (a) => active(a) && !a.npc;
var travel = (a) => a.fly ? ACC[a.i] ?? 0 : ACC[a.i] + SEG[a.i] * a.prog;
function advPos(a) {
  if (a.fly) return [a.fly.x, a.fly.y];
  const A = WP[a.cell];
  if (a.next == null) return [A.x, A.y];
  const B = WP[a.next];
  return [A.x + (B.x - A.x) * a.prog, A.y + (B.y - A.y) * a.prog];
}
var dist = (a, x, y) => {
  const [ax, ay] = advPos(a);
  return Math.hypot(ax - x, ay - y);
};
var advsNear = (run, x, y, r) => run.advs.filter((a) => targetable(a) && dist(a, x, y) <= r);
function deal(run, a, amount, el, src = {}) {
  if (!targetable(a) || amount <= 0) return 0;
  let dmg = amount;
  if (el === "physical") dmg *= 1 - a.armor;
  else if (el === "fire" || el === "arcane") dmg *= 1 - a.mres;
  if (a.sticky > 0 && has(run, "sticky")) dmg *= 1.2;
  dmg = Math.max(0.5, Math.round(dmg * 10) / 10);
  a.hp -= dmg;
  a.hitT = 0.18;
  const [x, y] = advPos(a);
  if (!src.dot) run.events.push({ t: "dmg", id: a.id, amount: dmg, el, x, y, boosted: amount >= 20 });
  else {
    a.dot = (a.dot ?? 0) + dmg;
    if (a.dot >= 1) {
      run.events.push({ t: "dmg", id: a.id, amount: Math.floor(a.dot), el, dot: true, x, y });
      a.dot -= Math.floor(a.dot);
    }
  }
  if (a.hp > 0 && has(run, "execute") && !a.boss && a.hp / a.max < 0.12) {
    run.events.push({ t: "execute", id: a.id, x, y });
    a.hp = 0;
  }
  if (a.hp <= 0) kill(run, a, src);
  return dmg;
}
function kill(run, a, src) {
  a.dead = true;
  a.hp = 0;
  run.kills++;
  run.rage = Math.min(run.rageNeed, run.rage + 1);
  const [x, y] = advPos(a);
  const gain = Math.round(a.bounty * (has(run, "bounty") ? 1.3 : 1));
  run.blood += gain;
  const sk = run.streak;
  sk.n = sk.t > 0 ? sk.n + 1 : 1;
  sk.t = 2.2;
  sk.best = Math.max(sk.best, sk.n);
  if (sk.n >= 3) {
    const bonus = sk.n >= 8 ? 15 : sk.n >= 5 ? 8 : 4;
    run.blood += bonus;
    run.events.push({ t: "streak", n: sk.n, bonus });
  } else if (sk.n === 2) run.events.push({ t: "streak", n: 2, bonus: 0 });
  const fv = a.fly ? [a.fly.vx, a.fly.vy] : null;
  a.fly = null;
  if (src.tower) src.tower.kills++;
  run.events.push({
    t: "death",
    id: a.id,
    x,
    y,
    fv,
    cls: a.skin === "boss" ? "boss" : a.cls,
    boss: a.boss,
    big: a.scale > 1 || src.big,
    from: src.from ?? null,
    bounty: gain,
    last: !run.spawnQ.length && run.advs.filter(active).length === 0 && run.wave === run.waveTotal
  });
  if (a.burnT > 0 && has(run, "pyre")) {
    run.events.push({ t: "pyre", x, y });
    for (const o of advsNear(run, x, y, 36)) if (o !== a) deal(run, o, 12, "fire", {});
  }
}
function launch(run, a, vx, vy) {
  if (!targetable(a)) return;
  const heavy = a.boss ? 0.15 : a.scale > 1 ? 0.45 : a.cls === "warrior" ? 0.8 : 1;
  const [x, y] = advPos(a);
  if (a.fly) {
    a.fly.vx += vx * heavy;
    a.fly.vy = Math.min(a.fly.vy, vy * heavy);
    a.fly.ground = false;
    return;
  }
  a.fly = { x, y: y - 1, vx: vx * heavy, vy: vy * heavy, t: 0, hit: [] };
  a.next = null;
  a.prog = 0;
}
function grab(run, id) {
  if (run.phase === "end" || run.cd.grab > 0 || run.advs.some((o) => o.fly?.held)) return { ok: false, why: "cd" };
  const a = run.advs.find((x2) => x2.id === id);
  if (!a || !targetable(a)) return { ok: false };
  if (a.boss || a.scale > 1.2) {
    run.events.push({ t: "tooHeavy", id });
    return { ok: false, why: "heavy" };
  }
  const [x, y] = advPos(a);
  a.fly = { x, y, vx: 0, vy: 0, t: 0, hit: [], held: true, holdT: 0 };
  a.next = null;
  a.prog = 0;
  run.events.push({ t: "grab", id, x, y });
  return { ok: true };
}
function holdAt(run, x, y) {
  const a = run.advs.find((o) => o.fly?.held);
  if (!a) return false;
  const f = a.fly, open = (px, py) => hollowAt(run.rooms, px, py) && hollowAt(run.rooms, px, py - 12);
  const dx = x - f.x, dy = y - f.y, steps = Math.max(1, Math.ceil(Math.hypot(dx, dy) / 2));
  for (let i = 1; i <= steps; i++) {
    const px = f.x + dx / steps, py = f.y + dy / steps;
    if (open(px, py)) {
      f.x = px;
      f.y = py;
    } else if (open(px, f.y)) f.x = px;
    else if (open(f.x, py)) f.y = py;
    else break;
  }
  return true;
}
function fling(run, vx, vy) {
  const a = run.advs.find((o) => o.fly?.held);
  if (!a) return false;
  const f = a.fly, sp = Math.hypot(vx, vy), max = td_default.abilities.grab.flingMax, k = sp > max ? max / sp : 1;
  const heavy = a.cls === "warrior" ? 0.8 : 1;
  f.vx = vx * k * heavy;
  f.vy = vy * k * heavy;
  f.held = false;
  f.ground = false;
  f.t = 0;
  run.cd.grab = run.awakeT > 0 ? 0.6 : td_default.abilities.grab.cd - (has(run, "quickHand") ? 2.5 : 0);
  run.events.push({ t: "fling", id: a.id, x: f.x, y: f.y, speed: sp * k });
  return true;
}
function flyAdv(run, a, dt) {
  const f = a.fly;
  if (f.held) {
    f.holdT += dt;
    if (f.holdT > 2.2) fling(run, 0, 0);
    return;
  }
  f.t += dt;
  const heavy = has(run, "heavyHand") ? 1.6 : 1;
  const hit = (kind, v) => {
    if (!targetable(a)) return;
    const thr = kind === "floor" ? 230 : 170;
    if (v <= thr) return;
    const dmg = (v - thr) * (kind === "floor" ? 0.08 : 0.075) * heavy * (1 + run.wave * 0.06);
    run.events.push({ t: "slam", id: a.id, kind, v, x: f.x, y: f.y, vx: f.vx, vy: f.vy });
    deal(run, a, dmg, "true", { big: v > 420 });
  };
  const air = flyStep(run.rooms, f, dt, hit, { height: 16 });
  if (!targetable(a)) {
    a.fly = null;
    return;
  }
  const sp = Math.hypot(f.vx, f.vy);
  if (sp > 220) for (const o of run.advs) {
    if (o === a || !targetable(o) || f.hit.includes(o.id) || o.fly) continue;
    const [ox, oy] = advPos(o);
    if (Math.abs(ox - f.x) < 11 && Math.abs(oy - f.y) < 16) {
      f.hit.push(o.id);
      run.events.push({ t: "bowl", id: o.id, x: ox, y: oy });
      deal(run, o, sp * 0.035 * heavy, "true", {});
      if (targetable(o)) launch(run, o, f.vx * 0.7, -140 - sp * 0.15);
      f.vx *= 0.75;
    }
  }
  if (!f.held && f.t > 0.05) trapCombo(run, a, f, air);
  if (!targetable(a)) {
    a.fly = null;
    return;
  }
  if (f.y > map_default.H + 20) return kill(run, a, {});
  if (!air || f.t > 5) {
    const w = routeAt(f.x, f.y, 60) ?? routeAt(f.x, f.y);
    a.fly = null;
    a.i = Math.min(IDX.get(w), ROUTE.length - 2);
    a.cell = ROUTE[a.i];
    a.next = ROUTE[a.i + 1];
    a.prog = 0;
    a.frozenT = Math.max(a.frozenT, 0.7);
    a.dazeT = Math.max(a.dazeT, 0.7);
    run.events.push({ t: "land", id: a.id });
  }
}
function combo(run, a, kind, text, x, y) {
  const bonus = td_default.awaken.comboBlood;
  run.blood += bonus;
  run.rage = Math.min(run.rageNeed, run.rage + td_default.awaken.perCombo);
  run.combos = (run.combos ?? 0) + 1;
  run.events.push({ t: "combo", kind, text, bonus, x, y, id: a.id });
}
function trapCombo(run, a, f, air) {
  f.combo ??= [];
  for (const t of run.cards) {
    if (f.combo.includes(t.uid)) continue;
    const L = td_default.towers[t.id].lv[t.lvl - 1], [tx, ty] = wpXY(t.w);
    if (t.id === "spike" && !air && Math.abs(f.x - tx) < 18 && Math.abs(f.y - ty) < 12) {
      f.combo.push(t.uid);
      t.fireT = run.t;
      combo(run, a, "spike", "\uAF42\uAE30!", tx, ty);
      run.events.push({ t: "trap", id: "spike", w: t.w, targets: [a.id] });
      deal(run, a, L.dmg * 3, "true", { tower: t, big: true });
      if (targetable(a)) {
        a.bleedT = 4;
        a.bleedDps = Math.max(a.bleedDps, 4 + (L.bleed ?? 0));
      }
    } else if (t.id === "flame" && Math.hypot(f.x - tx, f.y - 10 - ty) < L.r * 0.8) {
      f.combo.push(t.uid);
      t.fireT = run.t;
      combo(run, a, "flame", "\uD654\uD615!", f.x, f.y);
      run.events.push({ t: "trap", id: "flame", w: t.w, targets: [a.id], r: L.r });
      deal(run, a, L.dmg * 2, "fire", { tower: t });
      if (targetable(a)) {
        a.burnT = 5;
        a.burnDps = Math.max(a.burnDps, L.burn * 2.5);
      }
    } else if (t.id === "tesla" && Math.hypot(f.x - tx, f.y - 10 - (ty - 46)) < L.r * 0.7) {
      f.combo.push(t.uid);
      t.fireT = run.t;
      combo(run, a, "tesla", "\uAC10\uC804!", f.x, f.y);
      const tg = [a, ...run.advs.filter((o) => o !== a && targetable(o) && dist(o, f.x, f.y) < 80).slice(0, L.chain + 2)];
      run.events.push({ t: "trap", id: "tesla", w: t.w, targets: tg.map((o) => o.id) });
      for (const o of tg) deal(run, o, L.dmg * 1.5, "lightning", { tower: t });
    }
  }
}
function heartLash(run, dt) {
  const H2 = td_default.heart;
  run.lashCd = Math.max(0, (run.lashCd ?? 0) - dt * (run.awakeT > 0 ? 2 : 1));
  if (run.lashCd > 0) return;
  const [hx, hy] = wpXY(HEART_WP);
  const a = run.advs.filter((o) => targetable(o) && !o.fly && Math.hypot(advPos(o)[0] - hx, advPos(o)[1] - hy) < H2.reach).sort((p, q) => travel(q) - travel(p))[0];
  if (!a) return;
  run.lashCd = H2.every;
  const [ax, ay] = advPos(a);
  run.events.push({ t: "lash", id: a.id, x: ax, y: ay });
  deal(run, a, H2.dmg * (1 + run.wave * 0.06), "true", { big: true });
  if (targetable(a)) launch(run, a, (ax < hx ? -1 : 1) * H2.knock, -H2.knock * 0.8);
}
function awaken(run) {
  if (run.phase !== "wave" || run.rage < run.rageNeed || run.awakeT > 0) return false;
  run.rage = 0;
  run.awakeT = td_default.awaken.dur;
  run.cd.grab = 0;
  run.events.push({ t: "awaken" });
  return true;
}
function cast(run, kind, x, y) {
  if (run.phase === "end" || run.cd[kind] > 0) return false;
  const A = td_default.abilities[kind];
  const w = routeAt(x, y + 10, 80);
  if (w == null) return false;
  const [wx, wy] = wpXY(w);
  if (kind === "rockfall") {
    const n = A.count + (has(run, "landslide") ? 4 : 0);
    for (let i = 0; i < n; i++) {
      const rx = wx + (i - (n - 1) / 2) * 9 + (Math.random() - 0.5) * 6;
      if (!hollowAt(run.rooms, rx, wy - 4)) continue;
      run.rocks.push({ kind: "drop", x: rx, y: ceilingAbove(run.rooms, rx, wy - 4) + 3, vx: 0, vy: 0, t: -i * 0.07 - Math.random() * 0.05, hit: [], dmg: A.dmg, stun: A.stun });
    }
    run.events.push({ t: "rumble", x: wx, y: wy });
    run.cd.rockfall = A.cd - (has(run, "landslide") ? 4 : 0);
  } else {
    const n = has(run, "boulderX") ? 2 : 1;
    for (let k = 0; k < n; k++) run.rocks.push({ kind: "roll", x: wx + k * 16, y: wy - 1, vx: 0, vy: 0, ground: true, t: -k * 0.35, hit: [], dmg: A.dmg, knock: A.knock, speed: A.speed, i: IDX.get(w) });
    run.events.push({ t: "spell", id: "roll", w });
    run.cd.roll = A.cd;
  }
  return true;
}
function stepRocks(run, dt) {
  for (const r of run.rocks) {
    r.t += dt;
    if (r.t < 0) continue;
    let gone = false;
    if (r.kind === "roll") {
      const f = Math.max(0, r.i - 1), nx = WP[ROUTE[f]].x, ny = WP[ROUTE[f]].y;
      const L = Math.hypot(nx - r.x, ny - r.y), step2 = r.speed * dt;
      if (L <= step2) {
        r.x = nx;
        r.y = ny;
        r.i = f;
        if (f === 0) gone = true;
      } else {
        r.x += (nx - r.x) / L * step2;
        r.y += (ny - r.y) / L * step2;
      }
      r.vx = nx < r.x ? -r.speed : r.speed;
      r.speed = Math.min(260, r.speed + 30 * dt);
    } else {
      const hit = () => {
        gone = true;
      };
      flyStep(run.rooms, r, dt, hit, { height: 10 });
    }
    for (const a of run.advs) {
      if (!targetable(a) || r.hit.includes(a.id)) continue;
      const [ax, ay] = advPos(a);
      if (Math.abs(ax - r.x) < 10 && r.y > ay - 24 * a.scale && r.y < ay + 6) {
        r.hit.push(a.id);
        run.events.push({ t: "rockHit", id: a.id, x: ax, y: ay, kind: r.kind });
        deal(run, a, r.dmg * (1 + run.wave * 0.05), "physical", { big: true });
        if (!targetable(a)) continue;
        if (r.kind === "roll") launch(run, a, Math.sign(r.vx) * r.knock, -r.knock * 0.75);
        else {
          a.frozenT = Math.max(a.frozenT, r.stun);
          a.dazeT = Math.max(a.dazeT, r.stun);
          gone = true;
        }
      }
    }
    if (r.t > 9 || r.y > map_default.H + 20) gone = true;
    if (gone) {
      r.dead = true;
      run.events.push({ t: "rockBreak", x: r.x, y: r.y, kind: r.kind });
    }
  }
  run.rocks = run.rocks.filter((r) => !r.dead);
}
function step(run, dt) {
  if (run.phase === "end" || run.phase === "relic") return;
  run.t += dt;
  for (const k in run.cd) run.cd[k] = Math.max(0, run.cd[k] - (k === "grab" && run.advs.some((a) => a.fly?.held) ? 0 : dt));
  if (run.streak.t > 0) {
    run.streak.t -= dt;
    if (run.streak.t <= 0) run.streak.n = 0;
  }
  if (run.awakeT > 0) {
    run.awakeT -= dt;
    if (run.awakeT <= 0) run.events.push({ t: "awakeEnd" });
  }
  stepRocks(run, dt);
  stepShots(run, dt);
  for (const t of run.cards) stepTower(run, t, dt);
  if (run.phase !== "wave") return;
  if (run.spawnQ.length) {
    run.spawnT -= dt;
    if (run.spawnT <= 0) {
      const a = run.spawnQ.shift();
      run.advs.push(a);
      run.spawnT = a.cls === "rogue" ? 0.45 : a.scale > 1 ? 1.4 : 0.75;
      run.events.push({ t: "spawn", id: a.id, cls: a.cls, boss: a.boss, name: a.name });
      if (!run.spawnQ.length && run.wave < run.waveTotal && !relicDue(run)) run.nextT = td_default.waveGap;
    }
  } else if (run.nextT > 0) {
    run.nextT -= dt;
    if (run.nextT <= 0) {
      run.nextT = 1e-4;
      callWave(run);
    }
  }
  for (const a of run.advs) if (active(a)) stepAdv(run, a, dt);
  heartLash(run, dt);
  for (const m of run.monsters) if (m.hp > 0) stepMonster(run, m, dt);
  for (const m of run.monsters) if (m.hp <= 0) m.deadT -= dt;
  run.monsters = run.monsters.filter((m) => m.hp > 0 || m.deadT > 0);
  run.advs = run.advs.filter((a) => active(a) || run.t - (a.goneT ??= run.t) < 2);
  if (run.heart.hp <= 0) {
    run.heart.hp = 0;
    return finish(run, false);
  }
  if (!run.spawnQ.length && !run.advs.some(active) && run.clearedAt !== run.wave) {
    run.clearedAt = run.wave;
    if (run.wave >= run.waveTotal) return finish(run, true);
    const interest = has(run, "interest") ? Math.min(40, Math.floor(run.blood * 0.1)) : 0;
    if (interest) {
      run.blood += interest;
      run.events.push({ t: "interest", amount: interest });
    }
    run.events.push({ t: "waveClear", n: run.wave });
    if (relicDue(run)) offerRelic(run);
    else if (run.nextT <= 0) run.nextT = Math.min(td_default.waveGap, 8);
  }
}
var relicDue = (run) => run.wave % td_default.relicEvery === 0 && run.wave < run.waveTotal && run.relicAt !== run.wave;
function stepAdv(run, a, dt) {
  a.hitT = Math.max(0, a.hitT - dt);
  a.cd -= dt;
  if (a.burnT > 0) {
    a.burnT -= dt;
    deal(run, a, a.burnDps * dt, "fire", { dot: true });
  }
  if (a.bleedT > 0) {
    a.bleedT -= dt;
    deal(run, a, a.bleedDps * dt, "true", { dot: true });
  }
  if (!active(a)) return;
  if (a.fly) return flyAdv(run, a, dt);
  if (a.dazeT > 0) a.dazeT -= dt;
  if (a.slowT > 0) a.slowT -= dt;
  if (a.sticky > 0) a.sticky -= dt;
  if (a.frozenT > 0) {
    a.frozenT -= dt;
    return;
  }
  const [x, y] = advPos(a);
  if (a.heal) {
    a.healT -= dt;
    if (a.healT <= 0) {
      a.healT = td_default.enemies.cleric.healEvery;
      const low = advsNear(run, x, y, 60).filter((o) => o.hp < o.max).sort((p, q) => p.hp / p.max - q.hp / q.max)[0];
      if (low) {
        low.hp = Math.min(low.max, low.hp + a.heal * (1 + run.wave * 0.05));
        run.events.push({ t: "heal", id: low.id, x: advPos(low)[0], y: advPos(low)[1] });
      }
    }
  }
  if (a.i >= ROUTE.length - 2 || Math.hypot(WP[HEART_WP].x - x, WP[HEART_WP].y - y) < 34) {
    a.out = true;
    run.heart.hp -= a.lives;
    run.leaked += a.lives;
    run.events.push({ t: "heartHit", id: a.id, amount: a.lives });
    return;
  }
  const reach = a.ranged || 16;
  const foe = run.monsters.find((m) => m.hp > 0 && Math.abs(WP[m.w].x - x) < reach && Math.abs(WP[m.w].y - y) < 20 && (IDX.get(m.w) ?? 0) >= a.i - 1);
  if (foe) {
    a.sticky = 0.3;
    if (Math.abs(WP[foe.w].x - x) > 0.5) a.face = WP[foe.w].x > x ? 1 : -1;
    if (a.cd <= 0) {
      a.cd = a.rate;
      foe.hp -= a.atk * (1 + run.wave * 0.05);
      foe.hitT = 0.15;
      run.events.push({ t: "advHit", id: a.id, mid: foe.id, cls: a.cls });
      if (a.ranged) run.events.push({ t: "advShot", id: a.id, x, y, tx: WP[foe.w].x, ty: WP[foe.w].y });
      if (foe.hp <= 0) {
        foe.deadT = 0.4;
        const t = run.cards.find((c) => c.uid === foe.owner);
        if (t) t.waiting = nestLv(run, t).respawn;
        run.events.push({ t: "monDeath", mid: foe.id, w: foe.w });
      }
    }
    if (!a.ranged || Math.abs(WP[foe.w].x - x) < 16) return;
  }
  const slow = Math.max(a.slowT > 0 ? a.slowK : 0, a.sticky > 0 && has(run, "sticky") ? 0.4 : 0);
  a.prog += dt * a.speed * (1 - slow) / Math.max(1, SEG[a.i]);
  while (a.prog >= 1 && a.i < ROUTE.length - 2) {
    a.prog -= 1;
    a.i++;
  }
  a.cell = ROUTE[a.i];
  a.next = ROUTE[a.i + 1];
  const dx = WP[a.next].x - WP[a.cell].x;
  if (Math.abs(dx) > 0.5) a.face = dx > 0 ? 1 : -1;
}
function stepMonster(run, m, dt) {
  m.hitT = Math.max(0, (m.hitT ?? 0) - dt);
  m.cd -= dt;
  if (m.cd > 0) return;
  const [x, y] = wpXY(m.w);
  const a = advsNear(run, x, y, 22).filter((o) => !o.fly)[0];
  if (!a) return;
  m.cd = m.rate;
  m.atkT = 0.2;
  run.events.push({ t: "monAtk", mid: m.id, x: advPos(a)[0], y: advPos(a)[1] });
  deal(run, a, m.atk, "physical", {});
}
function stepTower(run, t, dt) {
  const D = td_default.towers[t.id], L = D.lv[t.lvl - 1];
  if (t.id === "nest") {
    if (t.waiting > 0) t.waiting -= dt;
    else refillNest(run, t);
    return;
  }
  if (run.phase !== "wave") return;
  t.cd -= dt * (run.awakeT > 0 ? td_default.awaken.rate : 1);
  if (t.cd > 0) return;
  const [x, y] = wpXY(t.w);
  const wallY = D.where === "wall" ? y - 40 : y;
  const r = L.r * (t.id === "flame" && has(run, "flameRange") ? 1.3 : 1);
  let near = advsNear(run, x, D.where === "wall" ? y - 10 : y, r).filter((a) => !a.fly || D.where === "wall");
  if (!near.length) {
    t.cd = 0.05;
    return;
  }
  const mode = t.mode ?? "first";
  if (mode === "strong") near.sort((p, q) => q.hp - p.hp);
  else if (mode === "last") near.sort((p, q) => travel(p) - travel(q));
  else near.sort((p, q) => travel(q) - travel(p));
  const src = { tower: t, from: [x, wallY] };
  {
    const [ax, ay] = advPos(near[0]);
    t.aim = [ax, ay - 16 * (near[0].scale ?? 1)];
    t.fireT = run.t;
  }
  let every = L.every;
  if (t.id === "spike") {
    const dmg = L.dmg * (has(run, "spikeDmg") ? 1.45 : 1);
    run.events.push({ t: "trap", id: "spike", w: t.w, targets: near.map((a) => a.id) });
    for (const a of near) {
      deal(run, a, dmg, "physical", src);
      const bl = (L.bleed ?? 0) + (has(run, "bleed") ? 3 : 0);
      if (bl && targetable(a)) {
        a.bleedT = 3;
        a.bleedDps = Math.max(a.bleedDps, bl);
      }
    }
  } else if (t.id === "arrow") {
    if (has(run, "arrowRate")) every /= 1.3;
    const n = 1 + (L.pierce ?? 0) + (has(run, "pierce") ? 1 : 0), tg = near.slice(0, n);
    run.events.push({ t: "shoot", id: "arrow", spot: t.spot });
    run.shots ??= [];
    tg.forEach((a, k) => run.shots.push({ id: run.uid++, x, y: wallY - 4, tid: a.id, dmg: L.dmg, speed: 420, t: -k * 0.06, lvl: t.lvl, tower: t.uid, last: null }));
  } else if (t.id === "flame") {
    run.events.push({ t: "trap", id: "flame", w: t.w, targets: near.map((a) => a.id), r });
    const burn = L.burn * (has(run, "flameRange") ? 1.5 : 1);
    for (const a of near) {
      deal(run, a, L.dmg, "fire", src);
      if (targetable(a)) {
        a.burnT = 3;
        a.burnDps = Math.max(a.burnDps, burn);
      }
    }
  } else if (t.id === "tesla") {
    const n = L.chain + (has(run, "chain") ? 2 : 0), tg = [near[0]];
    while (tg.length < n) {
      const [lx, ly] = advPos(tg[tg.length - 1]);
      const nx = run.advs.filter((a) => targetable(a) && !tg.includes(a) && dist(a, lx, ly) < 70).sort((p, q) => dist(p, lx, ly) - dist(q, lx, ly))[0];
      if (!nx) break;
      tg.push(nx);
    }
    run.events.push({ t: "trap", id: "tesla", w: t.w, targets: tg.map((a) => a.id) });
    for (const a of tg) deal(run, a, L.dmg, "lightning", src);
  }
  t.cd = every;
}
function stepShots(run, dt) {
  if (!run.shots?.length) return;
  for (const sh of run.shots) {
    sh.t += dt;
    if (sh.t < 0) continue;
    const a = run.advs.find((q) => q.id === sh.tid);
    if (a && targetable(a)) {
      const [ax, ay] = advPos(a);
      sh.last = [ax, ay - 16 * (a.scale ?? 1)];
    }
    if (!sh.last) {
      sh.dead = true;
      continue;
    }
    const [tx, ty] = sh.last, dx = tx - sh.x, dy = ty - sh.y, L = Math.hypot(dx, dy), stp = sh.speed * dt;
    sh.ang = Math.atan2(dy, dx);
    if (L <= stp + 3) {
      sh.dead = true;
      if (a && targetable(a)) {
        run.events.push({ t: "shotHit", x: tx, y: ty, ang: sh.ang, lvl: sh.lvl });
        deal(run, a, sh.dmg, "physical", { tower: run.cards.find((c) => c.uid === sh.tower) });
      } else run.events.push({ t: "shotMiss", x: tx, y: ty });
    } else {
      sh.x += dx / L * stp;
      sh.y += dy / L * stp;
    }
  }
  run.shots = run.shots.filter((q) => !q.dead);
}
function setMode(run, spot, mode) {
  const t = towerAt(run, spot);
  if (t) t.mode = mode;
}
function offerRelic(run) {
  const R = rng(run);
  const pool = td_default.relics.filter((r) => !run.relics.includes(r.id));
  const out = [];
  while (out.length < 3 && pool.length) out.push(pool.splice(Math.floor(R() * pool.length), 1)[0].id);
  run.offer = out;
  run.relicAt = run.wave;
  run.phase = "relic";
  run.events.push({ t: "relic", options: out });
}
function chooseRelic(run, i) {
  if (run.phase !== "relic") return false;
  const id = run.offer[i];
  if (!id) return false;
  run.relics.push(id);
  if (id === "lives") {
    run.heart.max += 6;
    run.heart.hp += 6;
  }
  run.offer = null;
  if (run.wave % td_default.wavesPerNight === 0) {
    run.night++;
    run.blood += td_default.start.nightBlood;
    run.events.push({ t: "night", n: run.night });
  }
  run.phase = "wave";
  run.nextT = td_default.waveGap;
  run.events.push({ t: "relicTaken", id });
  return true;
}
function finish(run, win) {
  run.phase = "end";
  run.result = { win, wave: run.wave, kills: run.kills, night: run.night, relics: run.relics.length, lives: run.heart.hp };
  run.events.push({ t: "end", win });
}

// test/td-bot.js
var ORDER = ["arrow", "spike", "nest", "flame", "arrow", "tesla", "spike", "flame", "arrow", "tesla"];
function play(seed, { skill = 1 } = {}) {
  const run = newRun(seed);
  let t = 0, guard = 0;
  const dt = 1 / 30;
  while (run.phase !== "end" && t < 3600) {
    guard++;
    if (run.phase === "relic") {
      chooseRelic(run, guard % 3);
      continue;
    }
    if (run.phase === "build") {
      botBuild(run);
      callWave(run);
      continue;
    }
    step(run, dt);
    t += dt;
    run.events.length = 0;
    if (guard % 20 === 0) botBuild(run);
    if (skill > 0 && guard % 40 === 0 && run.cd.grab <= 0) {
      const a = run.advs.find((x) => !x.dead && !x.out && !x.fly && x.scale <= 1);
      if (a && grab(run, a.id).ok) {
        const [x, y] = advPos(a);
        holdAt(run, x, y - 24);
        fling(run, (seed + guard) % 2 ? 420 : -420, -160);
      }
    }
    if (skill > 0 && run.rage >= run.rageNeed) awaken(run);
    if (skill > 0 && run.cd.rockfall <= 0 && guard % 15 === 0) {
      const a = run.advs.filter((x) => !x.dead && !x.out && !x.fly)[3];
      if (a) cast(run, "rockfall", ...advPos(a));
    }
    if (skill > 0 && run.cd.roll <= 0 && guard % 15 === 0) {
      const a = run.advs.filter((x) => !x.dead && !x.out && !x.fly)[5];
      if (a) cast(run, "roll", ...advPos(a));
    }
  }
  return { run, t };
}
function botBuild(run) {
  for (let s = 0; s < SPOTS.length; s++) {
    if (!towerAt(run, s)) {
      const id = ORDER[s % ORDER.length];
      if (run.blood >= costOf(run, id, 1)) build(run, s, id);
      return;
    }
  }
  const t = run.cards.filter((c) => c.lvl < 3).sort((p, q) => p.lvl - q.lvl)[0];
  if (t && run.blood >= costOf(run, t.id, t.lvl + 1)) upgrade(run, t.spot);
}
export {
  td_exports as T,
  play
};
