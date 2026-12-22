// Text lives next to the thing it describes as [Korean, English] pairs.
export const lang = { id: 0, set(l) { this.id = l === 'en' ? 1 : 0; document.documentElement.lang = this.id ? 'en' : 'ko'; } };
export const t = (p, vars) => { let s = Array.isArray(p) ? p[lang.id] ?? p[0] : String(p ?? ''); if (vars) for (const k in vars) s = s.replaceAll('{' + k + '}', vars[k]); return s; };
// Korean particles: josa('리안', '이', '가') → 리안이
export const josa = (w, a, b) => { const c = w.charCodeAt(w.length - 1) - 0xac00; return w + (c >= 0 && c < 11172 ? (c % 28 ? a : b) : a); };
