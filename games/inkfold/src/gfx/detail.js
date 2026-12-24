// The painted surfaces: one stack of small grey pictures for everything that stands in the world, and one picture for the ground.
import * as THREE from 'three';
import { U } from './uniforms.js';
import ART from '../../assets/img/detail.json';

const grey = (n, w, h) => { const d = new Uint8Array(w * h * n * 4).fill(128); for (let i = 3; i < d.length; i += 4) d[i] = 255; return d; };
const read = async (url) => { const r = await fetch(url); if (!r.ok) throw new Error(url); const im = await createImageBitmap(await r.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' }), c = document.createElement('canvas'); c.width = im.width; c.height = im.height; const g = c.getContext('2d', { willReadFrequently: true }); g.drawImage(im, 0, 0); return { w: im.width, h: im.height, d: g.getImageData(0, 0, im.width, im.height).data }; };
const set = (t, ani) => { t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = ani; t.wrapS = t.wrapT = THREE.RepeatWrapping; t.colorSpace = THREE.NoColorSpace; t.needsUpdate = true; return t; };

// The pictures of wings and fish.
export async function loadPlates(url) {
  let t; try { const r = await fetch(url); if (!r.ok) throw new Error(url); t = new THREE.Texture(await createImageBitmap(await r.blob(), { premultiplyAlpha: 'none', colorSpaceConversion: 'none' })); } catch (e) { if (DEV) console.warn('plates', e); t = new THREE.DataTexture(grey(1, 2, 2), 2, 2); }
  t.flipY = false; t.magFilter = THREE.LinearFilter; t.minFilter = THREE.LinearMipmapLinearFilter; t.generateMipmaps = true; t.anisotropy = 4; t.colorSpace = THREE.SRGBColorSpace; t.needsUpdate = true; U.uPlate.value = t;
}

export async function loadDetail(url, ground) {
  const S = ART.s, W = ART.w, N = Math.max(...Object.values(ART.n)) + 1; let d, g, gs = 512;
  try { const p = await read(url); d = new Uint8Array(S * S * N * 4); for (let n = 0; n < N; n++) for (let y = 0; y < S; y++) { const o = ((((n / W) | 0) * S + y) * p.w + (n % W) * S) * 4; d.set(p.d.subarray(o, o + S * 4), (n * S * S + (S - 1 - y) * S) * 4); }
    for (let i = 0; i < d.length; i += 4) if (d[i + 3] < 8) d[i] = d[i + 1] = d[i + 2] = 112; // what shines through at the edge of a leaf
  } catch (e) { if (DEV) console.warn('detail', e); d = grey(N, S, S); }
  try { const p = await read(ground); gs = p.h; g = new Uint8Array(gs * gs * 4); for (let y = 0; y < gs; y++) for (let x = 0; x < gs; x++) { const o = (y * gs + x) * 4; for (let c = 0; c < 3; c++) g[o + c] = p.d[(y * p.w + c * gs + x) * 4]; g[o + 3] = 255; } } catch (e) { if (DEV) console.warn('ground', e); g = grey(1, gs, gs); }
  const t = new THREE.DataArrayTexture(d, S, S, N); t.format = THREE.RGBAFormat; t.type = THREE.UnsignedByteType; U.uDetail.value = set(t, 4); U.uTurf.value = set(new THREE.DataTexture(g, gs, gs, THREE.RGBAFormat), 4);
}
