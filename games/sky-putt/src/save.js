// Progress storage (CrazyGames data module when present, else localStorage).
import { SDK } from './sdk.js';

const KEY = 'skyputt_save_v1';
const DEFAULT = () => ({ coins: 0, owned: ['classic'], skin: 'classic', sfx: true, music: true, quality: 'high', holes: {}, endlessBest: 0, totalHoles: 0, aces: 0, tut: false });

let data = DEFAULT();

export function loadSave() {
  let raw = null;
  raw = SDK.dataGet(KEY);
  if (!raw) { try { raw = localStorage.getItem(KEY); } catch (e) { raw = null; } }
  if (raw) {
    try { data = { ...DEFAULT(), ...JSON.parse(raw) }; } catch (e) { data = DEFAULT(); }
  }
  return data;
}
export function save() {
  const s = JSON.stringify(data);
  SDK.dataSet(KEY, s);
  try { localStorage.setItem(KEY, s); } catch (e) { /* storage may be blocked */ }
}
export function getSave() { return data; }
