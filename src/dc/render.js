import React from 'react';

const ATTR = {
  class: 'className', for: 'htmlFor', tabindex: 'tabIndex', readonly: 'readOnly', maxlength: 'maxLength',
  autocomplete: 'autoComplete', inputmode: 'inputMode', novalidate: 'noValidate', colspan: 'colSpan',
  rowspan: 'rowSpan', crossorigin: 'crossOrigin', srcset: 'srcSet', 'xlink:href': 'xlinkHref',
  'xml:space': 'xmlSpace', autofocus: 'autoFocus', enterkeyhint: 'enterKeyHint', spellcheck: 'spellCheck',
  allowfullscreen: 'allowFullScreen', frameborder: 'frameBorder', contenteditable: 'contentEditable',
};
const HOLE = /\{\{\s*([^}]+?)\s*\}\}/g;
const WHOLE = /^\{\{\s*([^}]+?)\s*\}\}$/;

function lookup(ctx, path) {
  path = path.trim();
  if (path === 'true') return true;
  if (path === 'false') return false;
  if (path === 'null') return null;
  if (/^-?\d+(\.\d+)?$/.test(path)) return Number(path);
  if (/^'.*'$|^".*"$/.test(path)) return path.slice(1, -1);
  return path.split('.').reduce((o, k) => (o == null ? undefined : o[k]), ctx);
}
function interp(str, ctx) {
  return str.replace(HOLE, (_, p) => { const v = lookup(ctx, p); return v == null || typeof v === 'function' ? '' : String(v); });
}
function value(str, ctx) {
  const m = typeof str === 'string' && str.match(WHOLE);
  return m ? lookup(ctx, m[1]) : interp(str, ctx);
}
const camel = (s) => s.replace(/-([a-z])/g, (_, c) => c.toUpperCase());
const styleCache = new Map();
export function parseStyle(css) {
  if (styleCache.has(css)) return styleCache.get(css);
  const out = {};
  let depth = 0, buf = '', parts = [];
  for (const ch of css) { if (ch === '(') depth++; if (ch === ')') depth--; if (ch === ';' && depth === 0) { parts.push(buf); buf = ''; } else buf += ch; }
  parts.push(buf);
  for (const part of parts) {
    const i = part.indexOf(':');
    if (i < 0) continue;
    const k = part.slice(0, i).trim(); const v = part.slice(i + 1).trim();
    if (!k) continue;
    out[k.startsWith('--') ? k : camel(k.replace(/^-ms-/, 'ms-'))] = v;
  }
  styleCache.set(css, out);
  return out;
}

function props(node, ctx, key) {
  const p = { key };
  const a = node.a;
  for (const name in a) {
    const raw = a[name];
    if (name === 'style') {
      // a style can mix fixed text with {{ holes }} that hold style objects
      const v = typeof raw === 'string' && !WHOLE.test(raw) && raw.includes("{{")
        ? raw.replace(HOLE, (_, q) => { const o = lookup(ctx, q); return o && typeof o === 'object' ? Object.entries(o).map(([k2, v2]) => k2.replace(/[A-Z]/g, (c) => '-' + c.toLowerCase()) + ':' + v2).join(';') : (o == null ? '' : String(o)); })
        : value(raw, ctx);
      p.style = typeof v === 'string' ? parseStyle(v) : (v || undefined);
      continue;
    }
    if (name === 'ref') { const v = value(raw, ctx); if (typeof v === 'function' || (v && typeof v === 'object')) p.ref = v; continue; }
    if (/^on[A-Z]/.test(name)) { const v = value(raw, ctx); if (typeof v === 'function') p[name] = v; continue; }
    let key2 = ATTR[name] || (name.startsWith('data-') || name.startsWith('aria-') ? name : (name.includes('-') ? camel(name) : name));
    let v = raw === '' && !raw.includes('{{') ? true : value(raw, ctx);
    if (raw === '') v = name.startsWith('data-') || name.startsWith('aria-') || name === 'alt' || name === 'value' ? '' : true;
    const dynamic = typeof raw === 'string' && raw.includes('{{');
    if ((node.t === 'input' || node.t === 'textarea' || node.t === 'select') && (key2 === 'value' || key2 === 'checked')) {
      if (key2 === 'checked') v = !!v && v !== 'false';
      if (!dynamic) key2 = key2 === 'value' ? 'defaultValue' : 'defaultChecked';
      else if (!p.onChange) p.onChange = () => {};
    }
    if (node.t === 'option' && key2 === 'selected') continue;
    if (v === undefined || v === null || v === false && key2 !== 'checked' && key2 !== 'defaultChecked') continue;
    p[key2] = v;
  }
  if (node.t === 'textarea' && node.c && node.c.length) p.defaultValue = node.c.join('');
  return p;
}

export function render(nodes, ctx, prefix = 'k') {
  const out = [];
  nodes.forEach((n, i) => {
    const key = prefix + '.' + i;
    if (typeof n === 'string') { out.push(n.includes('{{') ? interp(n, ctx) : n); return; }
    if (n.t === 'sc-if') { if (value(n.a.value, ctx)) out.push(...render(n.c, ctx, key)); return; }
    if (n.t === 'sc-for') {
      const list = value(n.a.list, ctx) || [];
      const as = n.a.as || 'item';
      list.forEach((item, j) => out.push(...render(n.c, Object.assign({}, ctx, { [as]: item, $index: j }), key + '.' + j)));
      return;
    }
    if (n.t === 'script') return;
    const p = props(n, ctx, key);
    if (n.t === 'textarea') { out.push(React.createElement('textarea', p)); return; }
    out.push(React.createElement(n.t, p, ...(n.c && n.c.length ? render(n.c, ctx, key) : [])));
  });
  return out;
}
