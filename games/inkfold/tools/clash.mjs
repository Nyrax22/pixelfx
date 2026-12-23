// Names that two mixins of the same class both define: the later one would silently replace the earlier (keeping the old one as X.prototype.name first is fine). node tools/clash.mjs
import { readFileSync, readdirSync, statSync } from 'node:fs';
import { parse } from 'espree';
const files = (d) => readdirSync(d).flatMap((f) => { const p = `${d}/${f}`; return statSync(p).isDirectory() ? files(p) : p.endsWith('.js') ? [p] : []; });
const src = {}, own = {}, sets = [], put = (c, k, f) => { ((own[c] ||= new Map()).get(k) || own[c].set(k, []).get(k)).push(f); };
for (const f of files(new URL('../src', import.meta.url).pathname)) {
  const ast = parse((src[f] = readFileSync(f, 'utf8')), { ecmaVersion: 'latest', sourceType: 'module' }), lits = {};
  const walk = (n, fn) => { if (!n || typeof n.type !== 'string') return; fn(n); for (const k in n) { const v = n[k]; if (Array.isArray(v)) v.forEach((q) => walk(q, fn)); else if (v && typeof v === 'object') walk(v, fn); } };
  walk(ast, (n) => { if (n.type === 'VariableDeclarator' && n.init?.type === 'ObjectExpression') lits[n.id.name] = n.init; });
  walk(ast, (n) => {
    if (n.type === 'ClassDeclaration') { for (const m of n.body.body) if (m.key?.name && !m.static && m.kind === 'method') put(n.id.name, m.key.name, `${f} (class)`); const c = n.body.body.find((m) => m.kind === 'constructor'); if (c) walk(c, (q) => { if (q.type === 'AssignmentExpression' && q.left.type === 'MemberExpression' && q.left.object.type === 'ThisExpression' && q.left.property.name) put(n.id.name, q.left.property.name, `${f} (field)`); }); }
    if (n.type === 'CallExpression' && n.callee.object?.name === 'Object' && n.callee.property?.name === 'assign' && n.arguments[0]?.property?.name === 'prototype') for (const a of n.arguments.slice(1)) { const o = a.type === 'ObjectExpression' ? a : lits[a.name]; for (const p of o?.properties || []) if (p.key?.name) { put(n.arguments[0].object.name, p.key.name, f); if (p.value) walk(p.value, (q) => { if (q.type === 'AssignmentExpression' && q.left.type === 'MemberExpression' && !q.left.computed && q.left.object.type === 'ThisExpression') sets.push([n.arguments[0].object.name, q.left.property.name, f]); }); } }
  });
}
// A field written inside a mixin must not carry the name of a method either.
for (const [c, k, f] of sets) if (own[c]?.has(k) && !own[c].get(k).some((q) => q.endsWith('(field)'))) put(c, k, `${f} (field)`);
let bad = 0; for (const [c, m] of Object.entries(own)) for (const [k, v] of m) { const s = [...new Set(v)], wraps = s.some((f) => src[f.split(' ')[0]].includes(`${c}.prototype.${k}`)); if (s.length > 1 && !wraps) { bad++; console.log(`${c}.${k}: ${s.join(', ')}`); } }
if (bad || process.argv[1]?.endsWith('clash.mjs')) console.log(bad ? `${bad} clashes` : 'no clashes'); process.exitCode = bad ? 1 : 0;
