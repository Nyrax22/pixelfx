export function h(sel, attrs, ...kids) {
  const [tag, ...cls] = sel.split('.'); const e = document.createElement(tag || 'div'); if (cls.length) e.className = cls.join(' '); if (attrs && (typeof attrs !== 'object' || attrs.nodeType || Array.isArray(attrs))) { kids.unshift(attrs); attrs = null; }
  for (const k in attrs || {}) { const v = attrs[k]; if (v === undefined || v === null || v === false) continue; if (k.startsWith('on')) e.addEventListener(k.slice(2), v); else if (k === 'html') e.innerHTML = v; else if (k === 'style') e.style.cssText = v; else e.setAttribute(k, v === true ? '' : v); }
  for (const c of kids.flat(3)) if (c !== undefined && c !== null && c !== false) e.append(c.nodeType ? c : document.createTextNode(c)); return e;
}
export const svg = (html) => { const t = document.createElement('template'); t.innerHTML = html; return t.content.firstChild; };
export const fmt = (n) => Math.round(n).toLocaleString('en-US');
