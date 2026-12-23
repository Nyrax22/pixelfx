// Three save slots and the settings, in localStorage. Everything keeps working if storage is blocked.
const mem = {}; const P = 'inkfold.';
const get = (k) => { try { return localStorage.getItem(P + k); } catch { return mem[k] ?? null; } };
const put = (k, v) => { mem[k] = v; try { localStorage.setItem(P + k, v); return true; } catch { return false; } };
const del = (k) => { delete mem[k]; try { localStorage.removeItem(P + k); } catch { /* storage is off */ } };
export const SAVE_V = 1;
export const loadSlot = (i) => { for (const k of ['s' + i, 's' + i + 'b']) { try { const s = JSON.parse(get(k) || 'null'); if (s && s.v && s.heroes) return s; } catch { /* damaged: try the backup */ } } return null; };
export const saveSlot = (i, S) => { const old = get('s' + i); if (old) put('s' + i + 'b', old); S.saved = Date.now(); return put('s' + i, JSON.stringify(S)); };
export const dropSlot = (i) => { del('s' + i); del('s' + i + 'b'); };
const DEF = { lang: null, music: 0.7, sfx: 0.9, haptic: true, shake: 1, quality: -1, diff: 1, dmg: true, slot: 0, fps: false, stick: 1, names: 1, hop: 1, full: 1, tut: {} };
export const settings = { ...DEF };
export const loadSettings = () => { try { Object.assign(settings, JSON.parse(get('set') || '{}')); } catch { /* defaults */ } if (!settings.lang) settings.lang = /^ko/i.test(navigator.language || 'ko') ? 'ko' : 'en'; return settings; };
export const saveSettings = () => put('set', JSON.stringify(settings));
// Anything else that is kept: the archive of the survival adventure.
export const load = (k) => { for (const q of [k, k + 'b']) { try { const v = JSON.parse(get(q) || 'null'); if (v) return v; } catch { /* damaged: try the backup */ } } return null; };
export const store = (k, v) => { const o = get(k); if (o) put(k + 'b', o); return put(k, JSON.stringify(v)); };
