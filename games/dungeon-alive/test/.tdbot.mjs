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
  MAX_LVL: () => MAX_LVL,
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
  choose: () => choose,
  chooseRelic: () => chooseRelic,
  costOf: () => costOf,
  fling: () => fling,
  freeSpots: () => freeSpots,
  grab: () => grab,
  holdAt: () => holdAt,
  hollowAt: () => hollowAt,
  launch: () => launch,
  lvStats: () => lvStats,
  missionProgress: () => missionProgress,
  newRun: () => newRun,
  place: () => place,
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
    lives: 30,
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
      name: "\uC774\uBE68",
      where: "floor",
      el: "physical",
      desc: "\uBC1F\uB294 \uC21C\uAC04 \uBB3C\uC5B4\uB72F\uC5B4\uC694 \xB7 \uC9C0\uB098\uAC00\uB294 \uC801 \uC804\uC6D0",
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
      name: "\uB208\uC54C",
      where: "wall",
      el: "physical",
      desc: "\uBA40\uB9AC \uC788\uB294 \uC801\uC5D0\uAC8C \uD54F\uB369\uC774\uB97C \uBC49\uC5B4\uC694",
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
      name: "\uC704\uC0B0 \uC8FC\uBA38\uB2C8",
      where: "floor",
      el: "fire",
      desc: "\uC8FC\uBCC0\uC5D0 \uC704\uC0B0\uC744 \uBFDC\uC5B4\uC694 \xB7 \uACC4\uC18D \uB179\uC5EC\uC694",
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
      name: "\uC2E0\uACBD \uB2E4\uBC1C",
      where: "wall",
      el: "lightning",
      desc: "\uBD89\uC740 \uC804\uB958\uAC00 \uC801 \uC0AC\uC774\uB97C \uD280\uC5B4\uC694 \xB7 \uBC29\uC5B4 \uBB34\uC2DC",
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
      name: "\uC54C\uC9D1",
      where: "floor",
      el: "physical",
      desc: "\uD54F\uB369\uC774 \uC0C8\uB07C\uB4E4\uC774 \uAE38\uC744 \uB9C9\uC544\uC694 \xB7 \uC8FD\uC5B4\uB3C4 \uB2E4\uC2DC \uD0DC\uC5B4\uB098\uC694",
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
      hp: 10,
      speed: 38,
      armor: 0.3,
      mres: 0,
      atk: 4,
      rate: 1,
      bounty: 8,
      lives: 1,
      xp: 1
    },
    rogue: {
      name: "\uB3C4\uC801",
      hp: 5,
      speed: 62,
      armor: 0,
      mres: 0,
      atk: 3,
      rate: 0.7,
      bounty: 6,
      lives: 1,
      xp: 1
    },
    mage: {
      name: "\uB9C8\uBC95\uC0AC",
      hp: 8,
      speed: 34,
      armor: 0,
      mres: 0.5,
      atk: 6,
      rate: 1.4,
      bounty: 9,
      lives: 1,
      ranged: 70,
      xp: 1
    },
    cleric: {
      name: "\uC131\uC9C1\uC790",
      hp: 11,
      speed: 36,
      armor: 0.1,
      mres: 0.3,
      atk: 2,
      rate: 1.2,
      bounty: 10,
      lives: 1,
      heal: 6,
      healEvery: 2.4,
      xp: 2
    },
    knight: {
      name: "\uBD09\uC778 \uAE30\uC0AC",
      hp: 70,
      speed: 26,
      armor: 0.55,
      mres: 0.1,
      atk: 9,
      rate: 1.3,
      bounty: 22,
      lives: 2,
      skin: "boss",
      scale: 1.25,
      xp: 6
    },
    boss: {
      name: "\uBD09\uC778 \uAE30\uC0AC \uB2E8\uC7A5",
      hp: 8e3,
      speed: 20,
      armor: 0.45,
      mres: 0.3,
      atk: 20,
      rate: 1.5,
      bounty: 200,
      lives: 30,
      skin: "boss",
      scale: 2,
      xp: 0
    },
    captain: {
      name: "\uD1A0\uBC8C\uB300\uC7A5",
      hp: 700,
      speed: 24,
      armor: 0.4,
      mres: 0.2,
      atk: 14,
      rate: 1.3,
      bounty: 0,
      lives: 6,
      skin: "boss",
      scale: 1.6,
      xp: 25
    }
  },
  abilities: {
    grab: {
      cd: 6,
      flingMax: 560
    },
    rockfall: {
      name: "\uCC9C\uC7A5 \uACBD\uB828",
      cd: 16,
      count: 6,
      dmg: 16,
      stun: 1.1
    },
    roll: {
      name: "\uD54F\uB369\uC774 \uD1A0\uD558\uAE30",
      cd: 26,
      dmg: 22,
      knock: 280,
      speed: 160
    }
  },
  relics: [
    {
      id: "spikeDmg",
      name: "\uAD76\uC8FC\uB9B0 \uC774\uBE68",
      desc: "\uC774\uBE68 \uD53C\uD574 +45%",
      icon: "spike"
    },
    {
      id: "bleed",
      name: "\uD1B1\uB2C8 \uC774\uBE68",
      desc: "\uBB3C\uB9B0 \uC801 \uCD9C\uD608 (3\uCD08, \uCD08\uB2F9 3)",
      icon: "spike"
    },
    {
      id: "arrowRate",
      name: "\uCDA9\uD608\uB41C \uB208",
      desc: "\uB208\uC54C \uACF5\uACA9 \uC18D\uB3C4 +30%",
      icon: "scream"
    },
    {
      id: "pierce",
      name: "\uAD00\uD1B5 \uCE68",
      desc: "\uD54F\uB369\uC774\uAC00 \uD55C \uBA85 \uB354 \uAFF0\uB6AB\uC5B4\uC694",
      icon: "thorn"
    },
    {
      id: "flameRange",
      name: "\uBD80\uD47C \uC704\uC7A5",
      desc: "\uC704\uC0B0 \uBC94\uC704 +30% \xB7 \uB179\uC774\uB294 \uD53C\uD574 +50%",
      icon: "gas"
    },
    {
      id: "pyre",
      name: "\uD130\uC9C0\uB294 \uC2DC\uCCB4",
      desc: "\uB179\uB358 \uC801\uC774 \uC8FD\uC73C\uBA74 \uD130\uC838\uC11C \uC8FC\uBCC0 12 \uD53C\uD574",
      icon: "meteor"
    },
    {
      id: "chain",
      name: "\uC608\uBBFC\uD55C \uC2E0\uACBD",
      desc: "\uC804\uB958\uAC00 2\uBA85 \uB354 \uD280\uC5B4\uC694",
      icon: "tesla"
    },
    {
      id: "slimeHp",
      name: "\uC0B4\uCC10 \uC0C8\uB07C",
      desc: "\uC0C8\uB07C \uCCB4\uB825 +70% \xB7 \uACF5\uACA9 +40%",
      icon: "slime"
    },
    {
      id: "sticky",
      name: "\uB048\uC801\uD55C \uC810\uC561",
      desc: "\uC0C8\uB07C\uC640 \uC2F8\uC6B0\uB294 \uC801 40% \uAC10\uC18D \xB7 \uBC1B\uB294 \uD53C\uD574 +20%",
      icon: "slime"
    },
    {
      id: "heavyHand",
      name: "\uADFC\uC721\uC9C8 \uC190\uC544\uADC0",
      desc: "\uB358\uC84C\uC744 \uB54C \uCDA9\uB3CC \uD53C\uD574 +60%",
      icon: "thorn"
    },
    {
      id: "quickHand",
      name: "\uAD76\uC8FC\uB9B0 \uC190",
      desc: "\uC190\uC544\uADC0 \uB300\uAE30 -2.5\uCD08",
      icon: "thorn"
    },
    {
      id: "landslide",
      name: "\uC2EC\uD55C \uACBD\uB828",
      desc: "\uCC9C\uC7A5 \uACBD\uB828 \uB3CC +4\uAC1C \xB7 \uB300\uAE30 -4\uCD08",
      icon: "rockfall"
    },
    {
      id: "bounty",
      name: "\uD53C \uB0C4\uC0C8",
      desc: "\uCC98\uCE58 \uC2DC \uC5BB\uB294 \uD53C +30%",
      icon: "mend"
    },
    {
      id: "interest",
      name: "\uACE0\uC778 \uD53C",
      desc: "\uC8FC\uAE30\uC801\uC73C\uB85C \uD53C\uB97C \uB354 \uBAA8\uC544\uC694",
      icon: "mend"
    },
    {
      id: "lives",
      name: "\uB450\uAEBC\uC6B4 \uC2EC\uC7A5\uBCBD",
      desc: "\uC2EC\uC7A5 +6",
      icon: "mend"
    },
    {
      id: "execute",
      name: "\uC228\uD1B5 \uB04A\uAE30",
      desc: "\uCCB4\uB825 12% \uC774\uD558 \uC801 \uC989\uC0AC",
      icon: "scream"
    },
    {
      id: "cheap",
      name: "\uBE60\uB978 \uC99D\uC2DD",
      desc: "\uC7A5\uAE30 \uC131\uC7A5 \uBE44\uC6A9 -15%",
      icon: "wall"
    },
    {
      id: "boulderX",
      name: "\uC30D\uB465\uC774 \uD54F\uB369\uC774",
      desc: "\uD54F\uB369\uC774 2\uAC1C\uB97C \uD1A0\uD574\uC694",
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
    need: 45,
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
  },
  horde: {
    dur: 480,
    rate0: 1.3,
    rateEvery: 42,
    rateMax: 7,
    cap: 170,
    hpEvery: 70,
    hpQuad: 360,
    rushEvery: 45,
    rushBase: 14,
    rushPer: 6,
    bosses: [
      240,
      480
    ],
    xp0: 4,
    xpStep: 3,
    xpCurve: 1.2,
    startSpots: [
      1,
      0
    ]
  },
  hand: {
    charges: 3,
    regen: 1.4,
    chainWindow: 3.5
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
    v: 5,
    seed,
    rs: seed >>> 0 || 1,
    phase: "wave",
    night: 1,
    wave: 0,
    waveTotal: 0,
    dur: td_default.horde.dur,
    xp: 0,
    lvl: 1,
    xpNeed: td_default.horde.xp0,
    spawnAcc: 0,
    events2: [],
    bossAt: [...td_default.horde.bosses],
    rushAt: 30,
    placing: null,
    boss: null,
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
    hand: { n: td_default.hand.charges, max: td_default.hand.charges, t: 0 },
    chain: { n: 0, t: 0 },
    air: 0,
    stats: { devour: 0, devourBy: {}, strikes: 0, airMax: 0, awakens: 0, bigThrow: 0, lashKills: 0 },
    missions: [],
    missionsDone: 0,
    // the renderer reads these from the old rules; keep them harmless
    rage: 0,
    rageNeed: td_default.awaken.need,
    awakeT: 0,
    mercy: [],
    day: 1
  };
  placeTower(run, td_default.horde.startSpots[0], "arrow");
  placeTower(run, td_default.horde.startSpots[1], "spike");
  run.events.length = 0;
  run.preview = null;
  for (let i = 0; i < 3; i++) nextMission(run);
  return run;
}
var has = (run, id) => run.relics.includes(id);
var towerDef = (id) => td_default.towers[id];
var MAX_LVL = 6;
function lvStats(id, lvl) {
  const T = td_default.towers[id].lv;
  if (lvl <= 3) return T[lvl - 1];
  const b = T[2], k = lvl - 3, o = { ...b };
  if (b.dmg) o.dmg = Math.round(b.dmg * Math.pow(1.45, k));
  if (b.every) o.every = +(b.every * Math.pow(0.9, k)).toFixed(2);
  if (b.r) o.r = b.r + 6 * k;
  if (b.chain) o.chain = b.chain + k;
  if (b.hp) o.hp = Math.round(b.hp * Math.pow(1.4, k));
  if (b.atk) o.atk = b.atk * Math.pow(1.4, k);
  if (b.burn) o.burn = b.burn * Math.pow(1.4, k);
  if (b.bleed) o.bleed = b.bleed * Math.pow(1.4, k);
  return o;
}
function placeTower(run, spot, id) {
  const S = SPOTS[spot];
  const t = { uid: run.uid++, id, spot, w: S.w, lvl: 1, spent: 0, cd: 0.3, hp: 0, disabledT: 0, kills: 0 };
  run.cards.push(t);
  run.events.push({ t: "place", w: S.w, id, spot });
  if (id === "nest") refillNest(run, t, true);
  return t;
}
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
  const L = lvStats("nest", t.lvl);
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
    const m = { id: run.uid++, w, species: "slime", palette: ["#12040a", "#3a0812", "#64101e", "#a01c2c", "#e03a44", "#ff8a8a", "#ffe0e0"], hp: L.hp, max: L.hp, atk: L.atk, rate: 1, cd: 0, hitT: 0, owner: t.uid, traits: [], face: k % 2 ? 1 : -1, name: null };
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
  run.xp += td_default.enemies[a.cls].xp ?? 1;
  if (a.boss && a.final) run.bossDown = true;
  if (a === run.boss) run.boss = null;
  const sk = run.streak;
  sk.n = sk.t > 0 ? sk.n + 1 : 1;
  sk.t = 2.2;
  sk.best = Math.max(sk.best, sk.n);
  if ([10, 25, 50, 100, 150, 200, 300, 400, 500, 750, 1e3].includes(sk.n)) {
    run.rage = Math.min(run.rageNeed, run.rage + 3);
    run.events.push({ t: "streak", n: sk.n, bonus: 0 });
  }
  const fv = a.fly ? [a.fly.vx, a.fly.vy] : null;
  a.fly = null;
  if (src.tower) {
    src.tower.kills++;
    if (!src.devoured) feed(run, src.tower, 0.015);
  }
  run.events.push({
    t: "death",
    devoured: !!src.devoured,
    id: a.id,
    x,
    y,
    fv,
    cls: a.skin === "boss" ? "boss" : a.cls,
    boss: a.boss,
    big: a.scale > 1 || src.big,
    from: src.from ?? null,
    bounty: gain,
    last: !!(a.boss && a.final)
  });
  if (a.burnT > 0 && has(run, "pyre")) {
    run.events.push({ t: "pyre", x, y });
    for (const o of advsNear(run, x, y, 36)) if (o !== a) deal(run, o, 12, "fire", {});
  }
}
function launch(run, a, vx, vy) {
  if (!targetable(a) || a.boss) return;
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
  if (run.phase === "end" || run.hand.n < 1 || run.advs.some((o) => o.fly?.held)) return { ok: false, why: "cd" };
  const a = run.advs.find((x2) => x2.id === id);
  if (!a || !targetable(a)) return { ok: false };
  if (a.boss || a.scale > 1.2) {
    run.events.push({ t: "tooHeavy", id });
    return { ok: false, why: "heavy" };
  }
  const [x, y] = advPos(a);
  run.hand.n--;
  const air = a.fly && !a.fly.held ? (a.fly.air ?? 0) + 1 : 0;
  if (air) {
    run.stats.airMax = Math.max(run.stats.airMax, air);
    run.events.push({ t: "airGrab", n: air, x, y });
    run.rage = Math.min(run.rageNeed, run.rage + air);
    checkMissions(run);
  }
  a.fly = { x, y, vx: 0, vy: 0, t: 0, hit: [], held: true, holdT: 0, air, kills: 0 };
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
  f.thrownAt = run.t;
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
      if (!targetable(o)) {
        f.kills = (f.kills ?? 0) + 1;
        if (f.kills === 3) {
          run.stats.strikes++;
          run.events.push({ t: "strike", x: ox, y: oy });
          run.xp += 3;
          checkMissions(run);
        }
      }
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
function trapCombo(run, a, f, air) {
  for (const t of run.cards) {
    const [tx, ty] = wpXY(t.w);
    const top = t.id === "arrow" ? ty - 52 : t.id === "tesla" ? ty - 46 : ty - 30;
    if (Math.abs(f.x - tx) > 16 || f.y < top - 6 || f.y > ty + 6) continue;
    if (t.id === "spike" && air && f.y < ty - 10) continue;
    const L = lvStats(t.id, t.lvl);
    t.fireT = run.t;
    run.rage = Math.min(run.rageNeed, run.rage + td_default.awaken.perCombo);
    run.combos = (run.combos ?? 0) + 1;
    if (a.scale > 1) {
      run.events.push({ t: "combo", kind: t.id, text: "\uBB3C\uC5B4\uB72F\uAE30!", bonus: 0, x: f.x, y: f.y, id: a.id });
      deal(run, a, (L.dmg ?? 10) * 5, "true", { tower: t, big: true });
      if (targetable(a)) {
        a.fly = null;
        const w = routeAt(f.x, f.y, 60) ?? routeAt(f.x, f.y);
        a.i = Math.min(IDX.get(w), ROUTE.length - 2);
        a.cell = ROUTE[a.i];
        a.next = ROUTE[a.i + 1];
        a.prog = 0;
      }
    } else {
      const ch = run.chain;
      ch.n = ch.t > 0 ? ch.n + 1 : 1;
      ch.t = td_default.hand.chainWindow;
      run.events.push({ t: "devour", kind: t.id, x: tx, y: ty, ax: f.x, ay: f.y, id: a.id, spot: t.spot, chain: ch.n, air: f.air ?? 0 });
      run.xp += 2 * ch.n + (f.air ?? 0) * 2;
      run.stats.devour++;
      run.stats.devourBy[t.id] = (run.stats.devourBy[t.id] ?? 0) + 1;
      kill(run, a, { tower: t, big: true, devoured: true });
      feed(run, t, 1 + Math.floor((ch.n - 1) / 2));
      checkMissions(run);
    }
    return;
  }
}
function feed(run, t, n) {
  if (t.lvl >= MAX_LVL) return;
  t.feed = (t.feed ?? 0) + n;
  t.feedNeed = 2 + t.lvl;
  if (t.feed >= t.feedNeed) {
    t.feed = 0;
    t.lvl++;
    t.feedNeed = 2 + t.lvl;
    run.events.push({ t: "upgrade", w: t.w, id: t.id, lvl: t.lvl, spot: t.spot, fed: true });
    if (t.id === "nest") {
      for (const m of run.monsters) if (m.owner === t.uid) {
        const L = nestLv(run, t);
        m.max = L.hp;
        m.hp = L.hp;
        m.atk = L.atk;
      }
      refillNest(run, t, true);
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
  run.hand.n = run.hand.max;
  run.events.push({ t: "awaken" });
  run.stats.awakens++;
  checkMissions(run);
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
  if (run.phase !== "wave") return;
  run.t += dt;
  run.wave = Math.floor(run.t / 25);
  for (const k in run.cd) if (k !== "grab") run.cd[k] = Math.max(0, run.cd[k] - dt);
  {
    const h = run.hand, regen = td_default.hand.regen / (has(run, "quickHand") ? 1.6 : 1) / (run.awakeT > 0 ? 3 : 1);
    if (h.n < h.max) {
      h.t += dt;
      if (h.t >= regen) {
        h.n++;
        h.t = 0;
      }
    } else h.t = 0;
    run.cd.grab = h.n >= 1 ? 0 : regen - h.t;
    run.cd.grabRegen = regen;
  }
  if (run.chain.t > 0) {
    run.chain.t -= dt;
    if (run.chain.t <= 0) run.chain.n = 0;
  }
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
  spawnHorde(run, dt);
  for (const a of run.advs) if (active(a)) stepAdv(run, a, dt);
  heartLash(run, dt);
  for (const m of run.monsters) if (m.hp > 0) stepMonster(run, m, dt);
  for (const m of run.monsters) if (m.hp <= 0) m.deadT -= dt;
  run.monsters = run.monsters.filter((m) => m.hp > 0 || m.deadT > 0);
  run.advs = run.advs.filter((a) => active(a) || run.t - (a.goneT ??= run.t) < 1);
  if (run.heart.hp <= 0) {
    run.heart.hp = 0;
    return finish(run, false);
  }
  if (run.bossDown) return finish(run, true);
  if (run.xp >= run.xpNeed) levelUp(run);
}
function spawnHorde(run, dt) {
  const Hd = td_default.horde, t = run.t, R = rng(run);
  const hpK = 1 + t / Hd.hpEvery + Math.pow(t / Hd.hpQuad, 2);
  const live = run.advs.filter(active).length;
  if (t < run.dur) {
    run.spawnAcc += dt * Math.min(Hd.rateMax, Hd.rate0 + t / Hd.rateEvery);
    while (run.spawnAcc >= 1 && live < Hd.cap) {
      run.spawnAcc -= 1;
      const pool = [["rogue", 4], ["warrior", 3]];
      if (t > 40) pool.push(["mage", 2]);
      if (t > 90) pool.push(["cleric", 1.5]);
      if (t > 150) pool.push(["knight", 0.35 + t / 600]);
      const tot = pool.reduce((a, [, w]) => a + w, 0);
      let r = R() * tot, cls = pool[0][0];
      for (const [c, w] of pool) {
        if ((r -= w) <= 0) {
          cls = c;
          break;
        }
      }
      addAdv(run, cls, hpK, R);
    }
  }
  if (t >= run.rushAt && t < run.dur) {
    run.rushAt += Hd.rushEvery;
    const n = Hd.rushBase + Math.floor(t / 60) * Hd.rushPer;
    for (let i = 0; i < n; i++) addAdv(run, i % 4 === 3 ? "warrior" : "rogue", hpK * 0.8, R, i * 0.12);
    run.events.push({ t: "rush", n, min: Math.round(t / 60) });
  }
  if (run.bossAt.length && t >= run.bossAt[0]) {
    const at = run.bossAt.shift(), final = !run.bossAt.length;
    const a = addAdv(run, final ? "boss" : "captain", final ? 1 : hpK * 0.6, R);
    a.final = final;
    run.boss = a;
    run.events.push({ t: "bossSpawn", final, name: a.name, id: a.id });
  }
}
function addAdv(run, cls, hpK, R, delay = 0) {
  const a = makeAdv(run, cls, hpK, Math.floor(R() * 3) - 1, R);
  if (delay) {
    a.prog = 0;
    a.i = 0;
    a.waitT = delay;
  }
  run.advs.push(a);
  return a;
}
var MISSIONS = [
  { id: "dev5", text: "\uC7A5\uAE30\uC5D0 5\uBA85 \uBA39\uC774\uAE30", key: "devour", need: 5 },
  { id: "dev15", text: "\uC7A5\uAE30\uC5D0 15\uBA85 \uBA39\uC774\uAE30", key: "devour", need: 15 },
  { id: "dev40", text: "\uC7A5\uAE30\uC5D0 40\uBA85 \uBA39\uC774\uAE30", key: "devour", need: 40 },
  { id: "maw3", text: "\uC774\uBE68\uC5D0 3\uBA85 \uBA39\uC774\uAE30", key: "by:spike", need: 3, organ: "spike" },
  { id: "eye3", text: "\uB208\uC54C\uC5D0 3\uBA85 \uBA39\uC774\uAE30", key: "by:arrow", need: 3, organ: "arrow" },
  { id: "sac3", text: "\uC704\uC0B0 \uC8FC\uBA38\uB2C8\uC5D0 3\uBA85 \uBA39\uC774\uAE30", key: "by:flame", need: 3, organ: "flame" },
  { id: "nerve3", text: "\uC2E0\uACBD \uB2E4\uBC1C\uC5D0 3\uBA85 \uBA39\uC774\uAE30", key: "by:tesla", need: 3, organ: "tesla" },
  { id: "brood3", text: "\uC54C\uC9D1\uC5D0 3\uBA85 \uBA39\uC774\uAE30", key: "by:nest", need: 3, organ: "nest" },
  { id: "strike", text: "\uD55C \uBC88 \uB358\uC838\uC11C 3\uBA85 \uC4F0\uB7EC\uB728\uB9AC\uAE30", key: "strikes", need: 1 },
  { id: "strike3", text: "\uB358\uC9C0\uAE30 \uBAB0\uC0B4 3\uBC88", key: "strikes", need: 3 },
  { id: "air2", text: "\uACF5\uC911\uC5D0\uC11C \uB2E4\uC2DC \uC7A1\uAE30 2\uC5F0\uC18D", key: "airMax", need: 2 },
  { id: "air3", text: "\uACF5\uC911\uC5D0\uC11C \uB2E4\uC2DC \uC7A1\uAE30 3\uC5F0\uC18D", key: "airMax", need: 3 },
  { id: "awk2", text: "\uAD11\uB780 2\uBC88 \uC77C\uC73C\uD0A4\uAE30", key: "awakens", need: 2 },
  { id: "chain4", text: "\uC5F0\uC18D \uD3EC\uC2DD \xD74", key: "chainMax", need: 4 }
];
var statOf = (run, key) => key.startsWith("by:") ? run.stats.devourBy[key.slice(3)] ?? 0 : run.stats[key] ?? 0;
function nextMission(run) {
  const R = rng(run), have = new Set(run.missions.flatMap((m2) => [m2.id, m2.key])), done = run.doneIds ??= [];
  const own = new Set(run.cards.map((c) => c.id));
  const pool = MISSIONS.filter((m2) => !have.has(m2.id) && !have.has(m2.key) && !done.includes(m2.id) && (!m2.organ || own.has(m2.organ)) && !(m2.need > 5 && run.missionsDone < 2 && m2.key === "devour"));
  if (!pool.length) return;
  const m = pool[Math.floor(R() * pool.length)];
  run.missions.push({ id: m.id, text: m.text, key: m.key, need: m.need, base: m.key === "airMax" || m.key === "chainMax" ? 0 : statOf(run, m.key) });
}
var missionProgress = (run, m) => Math.min(m.need, statOf(run, m.key) - m.base);
function checkMissions(run) {
  run.stats.chainMax = Math.max(run.stats.chainMax ?? 0, run.chain.n);
  for (const m of [...run.missions]) {
    if (missionProgress(run, m) < m.need) continue;
    run.missions = run.missions.filter((q) => q !== m);
    run.doneIds.push(m.id);
    run.missionsDone++;
    run.events.push({ t: "mission", text: m.text });
    run.xp = Math.max(run.xp, run.xpNeed);
    nextMission(run);
  }
}
var OFFER_N = 3;
function levelUp(run) {
  run.xp -= run.xpNeed;
  run.lvl++;
  run.xpNeed = Math.round(td_default.horde.xp0 + (run.lvl - 1) * td_default.horde.xpStep + Math.pow(run.lvl - 1, 1.6) * td_default.horde.xpCurve);
  run.offer = makeOffer(run);
  run.phase = "levelup";
  run.events.push({ t: "levelup", lvl: run.lvl, options: run.offer });
}
var freeSpots = (run) => SPOTS.filter((s) => !towerAt(run, s.i));
function makeOffer(run) {
  const R = rng(run), opts = [];
  const free = freeSpots(run).length;
  const kinds = Object.keys(td_default.towers);
  const have = kinds.filter((k) => run.cards.some((c) => c.id === k));
  const cand = [];
  if (free) for (const k of kinds) cand.push({ kind: "build", id: k, w: have.includes(k) ? 1.2 : 2.2 });
  for (const k of have) {
    const lv = Math.min(...run.cards.filter((c) => c.id === k).map((c) => c.lvl));
    if (lv < MAX_LVL) cand.push({ kind: "up", id: k, w: 2.4, lv });
  }
  for (const r of td_default.relics) if (!run.relics.includes(r.id)) cand.push({ kind: "relic", id: r.id, w: run.lvl < 4 ? 0.5 : 1 });
  cand.push({ kind: "heal", id: "heal", w: run.heart.hp < run.heart.max * 0.6 ? 2 : 0.2 });
  if (run.lvl <= 3 && free) {
    const b = cand.filter((c) => c.kind === "build");
    opts.push(b.splice(Math.floor(R() * b.length), 1)[0]);
  }
  while (opts.length < OFFER_N && cand.length) {
    const pool = cand.filter((c) => !opts.some((o) => o.kind === c.kind && o.id === c.id));
    if (!pool.length) break;
    const tot = pool.reduce((a, c) => a + c.w, 0);
    let r = R() * tot;
    for (const c of pool) {
      if ((r -= c.w) <= 0) {
        opts.push(c);
        break;
      }
    }
  }
  return opts.map(({ kind, id, lv }) => ({ kind, id, lv }));
}
function choose(run, i) {
  if (run.phase !== "levelup") return false;
  const o = run.offer[i];
  if (!o) return false;
  run.offer = null;
  if (o.kind === "build") {
    run.placing = o.id;
    run.phase = "place";
    run.events.push({ t: "placing", id: o.id });
    return true;
  }
  if (o.kind === "up") {
    for (const t of run.cards) if (t.id === o.id && t.lvl < MAX_LVL) {
      t.lvl++;
      run.events.push({ t: "upgrade", w: t.w, id: t.id, lvl: t.lvl, spot: t.spot });
      if (t.id === "nest") {
        for (const m of run.monsters) if (m.owner === t.uid) {
          const L = nestLv(run, t);
          m.max = L.hp;
          m.hp = L.hp;
          m.atk = L.atk;
        }
        refillNest(run, t, true);
      }
    }
  }
  if (o.kind === "relic") {
    run.relics.push(o.id);
    if (o.id === "lives") {
      run.heart.max += 6;
      run.heart.hp += 6;
    }
    run.events.push({ t: "relicTaken", id: o.id });
  }
  if (o.kind === "heal") {
    run.heart.hp = Math.min(run.heart.max, run.heart.hp + 10);
    run.events.push({ t: "healHeart" });
  }
  run.phase = "wave";
  if (run.xp >= run.xpNeed) levelUp(run);
  return true;
}
function place(run, spot) {
  if (run.phase !== "place" || towerAt(run, spot) || !SPOTS[spot]) return false;
  placeTower(run, spot, run.placing);
  run.placing = null;
  run.phase = "wave";
  if (run.xp >= run.xpNeed) levelUp(run);
  return true;
}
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
  if (a.waitT > 0) {
    a.waitT -= dt;
    return;
  }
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
    run.heart.hp -= a.final ? run.heart.hp : a.lives;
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
  const D = td_default.towers[t.id], L = lvStats(t.id, t.lvl);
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
  run.result = { win, wave: run.wave, kills: run.kills, night: run.night, relics: run.relics.length, lives: run.heart.hp, time: run.t, lvl: run.lvl };
  run.events.push({ t: "end", win });
}

// test/td-bot.js
function play(seed, { skill = 1 } = {}) {
  const run = newRun(seed);
  let t = 0, guard = 0;
  const dt = 1 / 30;
  while (run.phase !== "end" && t < 900) {
    guard++;
    if (run.phase === "levelup") {
      const o = run.offer;
      let i = o.findIndex((c) => c.kind === "build" && freeSpots(run).length > 3);
      if (i < 0) i = o.findIndex((c) => c.kind === "up");
      if (i < 0) i = 0;
      choose(run, i);
      continue;
    }
    if (run.phase === "place") {
      place(run, freeSpots(run)[0].i);
      continue;
    }
    step(run, dt);
    t += dt;
    run.events.length = 0;
    if (skill > 0 && guard % 30 === 0 && run.hand.n > 0) {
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
export {
  td_exports as T,
  play
};
