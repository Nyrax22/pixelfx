// Procedural toon models: dumpling fighters, toppers, power-ups.
import * as THREE from 'three';

let gradTex = null;
export function gradientMap() {
  if (gradTex) return gradTex;
  const d = new Uint8Array([90, 90, 90, 255, 175, 175, 175, 255, 255, 255, 255, 255]);
  gradTex = new THREE.DataTexture(d, 3, 1, THREE.RGBAFormat);
  gradTex.minFilter = gradTex.magFilter = THREE.NearestFilter;
  gradTex.needsUpdate = true;
  return gradTex;
}
const matCache = new Map();
export function toon(color, extra) {
  const key = color + (extra ? JSON.stringify(extra) : '');
  if (!extra && matCache.has(key)) return matCache.get(key);
  const m = new THREE.MeshToonMaterial({ color, gradientMap: gradientMap(), ...(extra || {}) });
  if (!extra) matCache.set(key, m);
  return m;
}
export const OUTLINE = new THREE.MeshBasicMaterial({ color: 0x2a1610, side: THREE.BackSide });

function mesh(geo, mat, cast = true) {
  const m = new THREE.Mesh(geo, mat);
  m.castShadow = cast;
  m.receiveShadow = false;
  return m;
}
function outlined(geo, mat, k = 1.06) {
  const g = new THREE.Group();
  const m = mesh(geo, mat);
  const o = new THREE.Mesh(geo, OUTLINE);
  o.scale.setScalar(k);
  g.add(o, m);
  g.userData.main = m;
  return g;
}
const sm = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

// Deformed sphere for buns: flat bottom, pinched top, pleats.
function bunGeo({ pinch = 0.3, ripples = 0, amp = 0, flat = 0.45, height = 0.85, twist = 0, tip = 0, seg = 40 }) {
  const g = new THREE.SphereGeometry(1, seg, Math.round(seg * 0.6));
  const p = g.attributes.position;
  const v = new THREE.Vector3();
  for (let i = 0; i < p.count; i++) {
    v.fromBufferAttribute(p, i);
    let y = v.y;
    const rr = Math.hypot(v.x, v.z);
    const ang = Math.atan2(v.z, v.x);
    let k = 1;
    if (y < -flat) { const e = (-flat - y); y = -flat - e * 0.12; k *= 1 + e * 0.35; }
    const t = (y + 1) / 2;
    k *= 1 - pinch * sm(0.45, 1.0, t);
    if (ripples) k *= 1 + amp * Math.sin(ripples * (ang + twist * t)) * sm(0.3, 0.85, t);
    let yy = y * height;
    if (tip && t > 0.8) yy += tip * sm(0.8, 1, t);
    p.setXYZ(i, Math.cos(ang) * rr * k, yy, Math.sin(ang) * rr * k);
  }
  g.computeVertexNormals();
  return g;
}

function roundedTriShape(r, rad) {
  const s = new THREE.Shape();
  const pts = [0, 1, 2].map(i => { const a = Math.PI / 2 + i * Math.PI * 2 / 3; return new THREE.Vector2(Math.cos(a) * r, Math.sin(a) * r); });
  for (let i = 0; i < 3; i++) {
    const p0 = pts[(i + 2) % 3], p1 = pts[i], p2 = pts[(i + 1) % 3];
    const a = p1.clone().lerp(p0, rad), b = p1.clone().lerp(p2, rad);
    if (i === 0) s.moveTo(a.x, a.y); else s.lineTo(a.x, a.y);
    s.quadraticCurveTo(p1.x, p1.y, b.x, b.y);
  }
  s.closePath();
  return s;
}

const geoCache = {};
function cached(key, fn) { return geoCache[key] || (geoCache[key] = fn()); }
const SPH = () => cached('sph', () => new THREE.SphereGeometry(1, 20, 14));
const SPH_LO = () => cached('sphlo', () => new THREE.SphereGeometry(1, 10, 8));

// Build a fighter model. Returns { root, body, face, hatAnchor, setFace(mode) }.
// Body is ~0.55 radius footprint, sits on y=0, faces +z.
export function buildFighter(charId, hatId, ringColor) {
  const root = new THREE.Group();
  const body = new THREE.Group();   // squash & stretch target
  root.add(body);
  const C = { mandu: 0xfff1dc, gyoza: 0xfbe6c4, mochi: 0xffc9dc, bao: 0xfffaf2, xlb: 0xf9ecd2, onigiri: 0xffffff, takoyaki: 0xd38b44, dango: 0xffb3c7 };
  let face = { y: 0.42, z: 0.5, spread: 0.17, s: 1 };
  let hatY = 0.85;

  if (charId === 'mandu' || charId === 'gyoza') {
    const gy = charId === 'gyoza';
    const g = cached('mandu' + gy, () => {
      const geo = new THREE.SphereGeometry(1, 48, 32);
      const p = geo.attributes.position, v = new THREE.Vector3();
      const W = gy ? 0.9 : 0.78, H = gy ? 0.42 : 0.5, Dp = gy ? 0.42 : 0.5;
      for (let i = 0; i < p.count; i++) {
        v.fromBufferAttribute(p, i);
        let y = v.y; if (y < -0.3) y = -0.3 - (-0.3 - y) * 0.12;
        const r = Math.max(0, y);
        let z = v.z * (1 - 0.6 * r * r);                    // pinch the top into a ridge
        let yy = y + 0.38 * r ** 4;                          // raise the crest
        yy += (gy ? 0.09 : 0.075) * Math.sin(v.x * (gy ? 22 : 16)) * r ** 6 * (1 - Math.abs(v.x) * 0.5); // pleated frill
        const X = v.x * W;
        let Z = z * Dp - 0.22 * v.x * v.x;                   // crescent bend
        p.setXYZ(i, X, yy * H, Z);
      }
      geo.computeVertexNormals();
      return geo;
    });
    const b = outlined(g, toon(C[charId]), 1.05);
    b.position.y = gy ? 0.15 : 0.17;
    body.add(b);
    if (gy) { // crispy golden bottom
      const bot = mesh(cached('gyb', () => { const c = new THREE.CylinderGeometry(0.86, 0.8, 0.06, 32); c.scale(1, 1, 0.45); return c; }), toon(0xc9782e));
      bot.position.set(0, 0.04, -0.06); body.add(bot);
    }
    face = gy ? { y: 0.2, z: 0.36, spread: 0.2, s: 1.1 } : { y: 0.24, z: 0.44, spread: 0.19, s: 1.15 };
    hatY = gy ? 0.52 : 0.62;
  } else if (charId === 'mochi') {
    const b = outlined(SPH(), toon(C.mochi));
    b.scale.set(0.56, 0.44, 0.56); b.position.y = 0.42; body.add(b);
    const dust = mesh(SPH_LO(), toon(0xffffff)); dust.scale.set(0.22, 0.06, 0.18); dust.position.set(-0.12, 0.84, -0.1); body.add(dust);
    const berry = mesh(cached('berry', () => new THREE.ConeGeometry(0.11, 0.2, 12)), toon(0xff3355));
    berry.rotation.x = Math.PI; berry.position.set(0.18, 0.88, -0.12); berry.rotation.z = 0.4; body.add(berry);
    face = { y: 0.46, z: 0.53, spread: 0.18, s: 1 };
    hatY = 0.84;
  } else if (charId === 'bao') {
    const g = cached('bao', () => bunGeo({ pinch: 0.35, ripples: 10, amp: 0.05, flat: 0.5, height: 0.72, twist: 2.6 }));
    const b = outlined(g, toon(C.bao)); b.scale.set(0.6, 0.6, 0.6); b.position.y = 0.32; body.add(b);
    const knot = mesh(SPH(), toon(C.bao)); knot.scale.setScalar(0.08); knot.position.y = 0.74; body.add(knot);
    const dot = mesh(SPH_LO(), toon(0xff4a3a)); dot.scale.set(0.07, 0.02, 0.07); dot.position.set(0.0, 0.79, 0); body.add(dot);
    face = { y: 0.36, z: 0.55, spread: 0.19, s: 1.05 };
    hatY = 0.78;
  } else if (charId === 'xlb') {
    const g = cached('xlb', () => bunGeo({ pinch: 0.62, ripples: 14, amp: 0.07, flat: 0.4, height: 0.75, twist: 3.2, tip: 0.25 }));
    const b = outlined(g, toon(C.xlb)); b.scale.set(0.58, 0.6, 0.58); b.position.y = 0.26; body.add(b);
    const tipb = mesh(SPH(), toon(C.xlb)); tipb.scale.set(0.06, 0.1, 0.06); tipb.position.y = 0.88; body.add(tipb);
    const drop = mesh(SPH_LO(), toon(0xffa53a)); drop.scale.set(0.045, 0.07, 0.045); drop.position.set(-0.3, 0.42, 0.42); body.add(drop);
    face = { y: 0.3, z: 0.52, spread: 0.17, s: 1 };
    hatY = 0.86;
  } else if (charId === 'onigiri') {
    const g = cached('oni', () => {
      const geo = new THREE.ExtrudeGeometry(roundedTriShape(0.62, 0.32), { depth: 0.42, bevelEnabled: true, bevelThickness: 0.14, bevelSize: 0.12, bevelSegments: 4, curveSegments: 8 });
      geo.translate(0, 0, -0.21); geo.computeVertexNormals();
      return geo;
    });
    const b = outlined(g, toon(C.onigiri), 1.05); b.position.y = 0.42; body.add(b);
    const nori = mesh(cached('nori', () => new THREE.BoxGeometry(0.5, 0.36, 0.74)), toon(0x1f2a24)); nori.position.set(0, 0.2, 0); body.add(nori);
    const sesame = mesh(SPH_LO(), toon(0x111111)); sesame.scale.set(0.02, 0.03, 0.02); sesame.position.set(0.18, 0.72, 0.3); body.add(sesame);
    face = { y: 0.48, z: 0.36, spread: 0.15, s: 0.95 };
    hatY = 0.98;
  } else if (charId === 'takoyaki') {
    const b = outlined(SPH(), toon(C.takoyaki)); b.scale.setScalar(0.5); b.position.y = 0.48; body.add(b);
    const cap = mesh(cached('tcap', () => new THREE.SphereGeometry(1, 24, 12, 0, Math.PI * 2, 0, 0.95)), toon(0x5a2c12));
    cap.scale.setScalar(0.515); cap.position.y = 0.48; body.add(cap);
    for (let i = 0; i < 3; i++) {
      const m = mesh(cached('mayo', () => new THREE.TorusGeometry(0.36, 0.022, 6, 24, Math.PI)), toon(0xfff6d0));
      m.position.set(0, 0.6, (i - 1) * 0.16); m.scale.set(1, 0.9, 1); m.rotation.y = 0.15 * (i - 1);
      m.position.y = 0.62; m.scale.y = 0.55; body.add(m);
    }
    for (let i = 0; i < 7; i++) {
      const a = i * 2.3, r = 0.25 * ((i % 3) / 3 + 0.3);
      const k = mesh(SPH_LO(), toon(0x5fbf4a)); k.scale.setScalar(0.03); k.position.set(Math.cos(a) * r, 0.97, Math.sin(a) * r); body.add(k);
    }
    face = { y: 0.4, z: 0.47, spread: 0.16, s: 0.95 };
    hatY = 0.96;
  } else if (charId === 'dango') {
    const cols = [0x9bd88f, 0xfffaf0, 0xffb3c7];
    for (let i = 0; i < 3; i++) {
      const b = outlined(SPH(), toon(cols[i])); b.scale.set(0.34, 0.3, 0.34); b.position.y = 0.3 + i * 0.44; body.add(b);
    }
    const stick = mesh(cached('stick', () => new THREE.CylinderGeometry(0.035, 0.035, 0.5, 8)), toon(0xc9945a));
    stick.position.y = 1.55; body.add(stick);
    face = { y: 0.74, z: 0.32, spread: 0.12, s: 0.8 };
    hatY = 1.78;
  }

  // face
  const faceG = new THREE.Group();
  faceG.position.set(0, face.y, face.z);
  faceG.scale.setScalar(face.s * 1.2);
  body.add(faceG);
  const eyeMat = toon(0x24140e);
  const eyes = [];
  for (const sx of [-1, 1]) {
    const e = new THREE.Group();
    const ball = mesh(SPH_LO(), eyeMat, false); ball.scale.set(0.06, 0.075, 0.04);
    const hl = mesh(SPH_LO(), new THREE.MeshBasicMaterial({ color: 0xffffff }), false); hl.scale.setScalar(0.022); hl.position.set(0.018, 0.026, 0.03);
    e.add(ball, hl);
    e.position.set(sx * face.spread, 0.03, 0);
    faceG.add(e); eyes.push(e);
    const blush = mesh(SPH_LO(), toon(0xff8a8a), false); blush.scale.set(0.06, 0.03, 0.02);
    blush.position.set(sx * (face.spread + 0.07), -0.05, -0.01); faceG.add(blush);
  }
  const smile = mesh(cached('smile', () => new THREE.TorusGeometry(0.05, 0.014, 6, 12, Math.PI)), eyeMat, false);
  smile.rotation.z = Math.PI; smile.position.set(0, -0.04, 0.01); faceG.add(smile);
  const ooh = mesh(SPH_LO(), toon(0x6a1a14), false); ooh.scale.set(0.045, 0.06, 0.02); ooh.position.set(0, -0.07, 0.01); ooh.visible = false; faceG.add(ooh);
  // determined brows (shown while dashing)
  const brows = [];
  for (const sx of [-1, 1]) {
    const b = mesh(cached('brow', () => new THREE.BoxGeometry(0.09, 0.018, 0.02)), eyeMat, false);
    b.position.set(sx * face.spread, 0.13, 0.01); b.rotation.z = sx * -0.45; b.visible = false; faceG.add(b); brows.push(b);
  }

  // topper
  const hatAnchor = new THREE.Group();
  hatAnchor.position.y = hatY;
  body.add(hatAnchor);
  const hat = buildHat(hatId);
  if (hat) {
    if (hatId === 'shades') { hat.position.set(0, face.y - hatY + 0.03, face.z + 0.02); hat.scale.setScalar(face.s); }
    if (hatId === 'band') {
      const BR = { mandu: 0.5, gyoza: 0.46, mochi: 0.56, bao: 0.6, xlb: 0.5, onigiri: 0.5, takoyaki: 0.52, dango: 0.36 }[charId] || 0.5;
      hat.position.y = face.y + 0.17 - hatY + 0.2; hat.scale.set(BR / 0.4, 1, BR / 0.4 * 0.95);
    }
    hatAnchor.add(hat);
  }

  // ring under the fighter
  const ring = new THREE.Mesh(cached('ring', () => new THREE.RingGeometry(0.62, 0.74, 32)), new THREE.MeshBasicMaterial({ color: ringColor, transparent: true, opacity: 0.9, depthWrite: false }));
  ring.rotation.x = -Math.PI / 2; ring.position.y = 0.03; ring.renderOrder = 2;
  root.add(ring);

  let mode = 'idle';
  function setFace(m) {
    if (m === mode) return;
    mode = m;
    smile.visible = m === 'idle' || m === 'dash' || m === 'happy';
    ooh.visible = m === 'shock' || m === 'hurt';
    brows.forEach(b => b.visible = m === 'dash');
    eyes.forEach(e => {
      e.scale.set(1, m === 'hurt' ? 0.25 : m === 'happy' ? 0.35 : 1, 1);
      if (m === 'shock') e.scale.set(1.35, 1.35, 1);
    });
  }
  return { root, body, eyes, ring, hatAnchor, hat, setFace, get mode() { return mode; } };
}

export function buildHat(id) {
  const g = new THREE.Group();
  if (!id || id === 'none') return null;
  if (id === 'chef') {
    const band = outlined(cached('chefb', () => new THREE.CylinderGeometry(0.2, 0.22, 0.16, 18)), toon(0xffffff));
    band.position.y = 0.08; g.add(band);
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * Math.PI * 2;
      const p = mesh(SPH(), toon(0xffffff)); p.scale.setScalar(0.13); p.position.set(Math.cos(a) * 0.11, 0.25, Math.sin(a) * 0.11); g.add(p);
    }
    const top = mesh(SPH(), toon(0xffffff)); top.scale.setScalar(0.15); top.position.y = 0.32; g.add(top);
  } else if (id === 'party') {
    const c = outlined(cached('party', () => new THREE.ConeGeometry(0.17, 0.42, 16)), toon(0x5ac8ff));
    c.position.y = 0.2; c.rotation.z = 0.15; g.add(c);
    const st = mesh(cached('pst', () => new THREE.TorusGeometry(0.115, 0.025, 6, 16)), toon(0xffe14a)); st.rotation.x = Math.PI / 2; st.position.y = 0.14; g.add(st);
    const pom = mesh(SPH(), toon(0xff5a8a)); pom.scale.setScalar(0.06); pom.position.set(-0.06, 0.41, 0); g.add(pom);
  } else if (id === 'crown') {
    const base = outlined(cached('crown', () => new THREE.CylinderGeometry(0.2, 0.2, 0.12, 20, 1, true)), toon(0xffc93a, { side: THREE.DoubleSide }));
    base.position.y = 0.06; g.add(base);
    for (let i = 0; i < 5; i++) {
      const a = i / 5 * Math.PI * 2;
      const s = mesh(cached('spk', () => new THREE.ConeGeometry(0.05, 0.13, 6)), toon(0xffc93a));
      s.position.set(Math.cos(a) * 0.18, 0.18, Math.sin(a) * 0.18); g.add(s);
      const j = mesh(SPH_LO(), toon(i % 2 ? 0xff3b6b : 0x3bb6ff)); j.scale.setScalar(0.03); j.position.set(Math.cos(a) * 0.205, 0.06, Math.sin(a) * 0.205); g.add(j);
    }
  } else if (id === 'band') {
    const t = mesh(cached('band', () => new THREE.TorusGeometry(0.4, 0.045, 8, 32)), toon(0xff3b2b)); t.rotation.x = Math.PI / 2; t.position.y = -0.2; t.scale.set(1, 0.85, 1); g.add(t);
    for (const s of [-1, 1]) {
      const tail = mesh(cached('tail', () => new THREE.BoxGeometry(0.06, 0.24, 0.025)), toon(0xff3b2b));
      tail.position.set(s * 0.05, -0.28, -0.36); tail.rotation.set(0.5, 0, s * 0.5); g.add(tail);
    }
    const dot = mesh(cached('dotc', () => new THREE.CylinderGeometry(0.06, 0.06, 0.02, 14)), toon(0xffffff)); dot.rotation.x = Math.PI / 2; dot.position.set(0, -0.2, 0.39); g.add(dot);
  } else if (id === 'sprout') {
    const stem = mesh(cached('stem', () => new THREE.CylinderGeometry(0.018, 0.022, 0.16, 6)), toon(0x4caf50)); stem.position.y = 0.06; g.add(stem);
    for (const s of [-1, 1]) {
      const l = outlined(SPH(), toon(0x7ad35a)); l.scale.set(0.1, 0.03, 0.05); l.position.set(s * 0.08, 0.15, 0); l.rotation.z = s * 0.45; g.add(l);
    }
  } else if (id === 'shades') {
    for (const s of [-1, 1]) {
      const l = mesh(cached('lens', () => new THREE.CylinderGeometry(0.085, 0.085, 0.03, 16)), toon(0x161616)); l.rotation.x = Math.PI / 2; l.position.set(s * 0.12, 0, 0.03); g.add(l);
    }
    const br = mesh(cached('bridge', () => new THREE.BoxGeometry(0.12, 0.022, 0.02)), toon(0x161616)); br.position.set(0, 0.03, 0.03); g.add(br);
  } else if (id === 'bow') {
    for (const s of [-1, 1]) {
      const c = outlined(cached('bowc', () => new THREE.ConeGeometry(0.1, 0.2, 12)), toon(0xff5aa0)); c.rotation.z = s * Math.PI / 2; c.position.set(s * 0.1, 0.05, 0); g.add(c);
    }
    const k = mesh(SPH(), toon(0xff2f7d)); k.scale.setScalar(0.055); k.position.y = 0.05; g.add(k);
    g.rotation.z = 0.25; g.position.x = 0.12;
  } else if (id === 'prop') {
    const cap = outlined(cached('cap', () => new THREE.SphereGeometry(0.22, 20, 10, 0, Math.PI * 2, 0, Math.PI / 2)), toon(0xff5a5a));
    cap.position.y = -0.05; g.add(cap);
    const pole = mesh(cached('pole', () => new THREE.CylinderGeometry(0.015, 0.015, 0.14, 6)), toon(0x333333)); pole.position.y = 0.2; g.add(pole);
    const prop = new THREE.Group(); prop.position.y = 0.27; prop.name = 'spin';
    for (const s of [-1, 1]) {
      const b = mesh(cached('blade', () => new THREE.BoxGeometry(0.2, 0.015, 0.06)), toon(s > 0 ? 0x3bb6ff : 0xffd23a)); b.position.x = s * 0.1; prop.add(b);
    }
    g.add(prop);
  } else if (id === 'tophat') {
    const brim = outlined(cached('brim', () => new THREE.CylinderGeometry(0.28, 0.28, 0.03, 24)), toon(0x22222a)); g.add(brim);
    const top = outlined(cached('toph', () => new THREE.CylinderGeometry(0.17, 0.18, 0.32, 20)), toon(0x22222a)); top.position.y = 0.17; g.add(top);
    const rib = mesh(cached('rib', () => new THREE.CylinderGeometry(0.182, 0.182, 0.06, 20)), toon(0xd43a3a)); rib.position.y = 0.06; g.add(rib);
  }
  return g;
}

// Power-up pickup models
export function buildPower(type) {
  const g = new THREE.Group();
  const inner = new THREE.Group(); g.add(inner);
  if (type === 'chili') {
    const b = outlined(cached('chili', () => { const geo = new THREE.CapsuleGeometry(0.13, 0.4, 6, 12); geo.rotateZ(0.5); return geo; }), toon(0xff2a1a)); inner.add(b);
    const st = mesh(cached('cst', () => new THREE.CylinderGeometry(0.04, 0.06, 0.14, 8)), toon(0x3d9a3d)); st.position.set(-0.15, 0.27, 0); st.rotation.z = 0.6; inner.add(st);
  } else if (type === 'garlic') {
    const b = outlined(cached('garlic', () => bunGeo({ pinch: 0.55, ripples: 6, amp: 0.1, flat: 0.5, height: 0.9, tip: 0.3, seg: 24 })), toon(0xf6f0dc));
    b.scale.setScalar(0.26); inner.add(b);
  } else if (type === 'yeast') {
    const b = outlined(cached('loaf', () => new THREE.CapsuleGeometry(0.17, 0.2, 6, 12)), toon(0xe8b260)); b.rotation.z = Math.PI / 2; b.scale.set(1, 1.4, 1); inner.add(b);
    const t = mesh(SPH(), toon(0xffe0a0)); t.scale.set(0.2, 0.08, 0.15); t.position.y = 0.12; inner.add(t);
  } else if (type === 'ice') {
    const b = outlined(cached('ice', () => new THREE.BoxGeometry(0.36, 0.36, 0.36)), toon(0xa8ecff, { transparent: true, opacity: 0.85 })); b.rotation.set(0.5, 0.5, 0); inner.add(b);
  } else if (type === 'wasabi') {
    const b = outlined(cached('wasabi', () => bunGeo({ pinch: 0.5, ripples: 0, flat: 0.5, height: 0.8, tip: 0.35, seg: 20 })), toon(0x8ed35a)); b.scale.setScalar(0.25); inner.add(b);
  }
  const glow = new THREE.Mesh(cached('pglow', () => new THREE.RingGeometry(0.3, 0.5, 24)), new THREE.MeshBasicMaterial({ color: 0xffffff, transparent: true, opacity: 0.5, depthWrite: false }));
  glow.rotation.x = -Math.PI / 2; glow.position.y = -0.55; g.add(glow);
  g.userData.inner = inner; g.userData.glow = glow;
  return g;
}

// soft round sprite texture (for steam)
let softTex = null;
export function softTexture() {
  if (softTex) return softTex;
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d');
  const gr = x.createRadialGradient(32, 32, 0, 32, 32, 32);
  gr.addColorStop(0, 'rgba(255,255,255,1)'); gr.addColorStop(0.5, 'rgba(255,255,255,.45)'); gr.addColorStop(1, 'rgba(255,255,255,0)');
  x.fillStyle = gr; x.fillRect(0, 0, 64, 64);
  softTex = new THREE.CanvasTexture(c);
  return softTex;
}
