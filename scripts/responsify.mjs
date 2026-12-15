// Phone layout. The designs are drawn for a 1440 px wide screen with inline styles.
// For every element with a fixed inline style this works out phone values (smaller type,
// tighter spacing, grids folded to one or two columns), gives the element a class and
// returns CSS that applies those values below 820 px. Hand-made phone rules in each
// design's own <style> (classes such as .m-*) come after and can refine the result.
// An element marked data-resp="manual" (and everything inside it) is left alone.

export const BP = 820;

function parse(css) {
  const out = [];
  let depth = 0, buf = '';
  const parts = [];
  for (const ch of css) { if (ch === '(') depth++; if (ch === ')') depth--; if (ch === ';' && depth === 0) { parts.push(buf); buf = ''; } else buf += ch; }
  parts.push(buf);
  for (const p of parts) { const i = p.indexOf(':'); if (i > 0) out.push([p.slice(0, i).trim().toLowerCase(), p.slice(i + 1).trim()]); }
  return out;
}
const px = (v) => { const m = /^(-?\d+(?:\.\d+)?)px$/.exec(v); return m ? Number(m[1]) : null; };
const tracks = (v) => {
  let depth = 0, n = 0, buf = '';
  const list = [];
  for (const ch of v + ' ') {
    if (ch === '(') depth++;
    if (ch === ')') depth--;
    if (ch === ' ' && depth === 0) { if (buf.trim()) list.push(buf.trim()); buf = ''; } else buf += ch;
  }
  for (const t of list) { const m = /^repeat\((\d+)/.exec(t); n += m ? Number(m[1]) : 1; }
  return { n, list };
};

function fontSize(fs) {
  if (fs >= 64) return 40;
  if (fs >= 52) return 36;
  if (fs >= 44) return 32;
  if (fs >= 36) return 28;
  if (fs >= 30) return 25;
  if (fs >= 26) return 22;
  if (fs >= 22) return 19;
  return fs;
}
const vert = (v) => (v >= 150 ? 104 : v >= 100 ? Math.max(48, Math.round(v * 0.42)) : v >= 56 ? Math.round(v * 0.6) : v);
const horiz = (v) => (v >= 40 ? 16 : v >= 20 ? 12 : v);
function boxShorthand(v, prop) {
  const parts = v.split(/\s+/);
  if (parts.length > 4 || parts.some((p) => px(p) === null && p !== '0' && p !== 'auto')) return null;
  const [t, r = t, b = t, l = r] = parts;
  const f = (p, fn) => (px(p) === null ? p : fn(px(p)) + 'px');
  const nt = f(t, vert), nr = f(r, horiz), nb = f(b, vert), nl = f(l, horiz);
  const out = `${nt} ${nr} ${nb} ${nl}`;
  return out === `${t} ${r} ${b} ${l}` ? null : [prop, out];
}

function rules(style, parentGrid) {
  const d = parse(style);
  const m = Object.fromEntries(d);
  const out = [];
  const pos = m.position || '';
  const fixed = pos === 'fixed' || pos === 'absolute';
  for (const [k, v] of d) {
    const n = px(v);
    if (k === 'font-size' && n != null) {
      const f = fontSize(n);
      if (f !== n) {
        out.push(['font-size', f + 'px']);
        const lh = px(m['line-height'] || '');
        if (lh != null) out.push(['line-height', Math.round(lh * f / n * 1.04) + 'px']);
      }
    } else if ((k === 'padding' || k === 'margin') && !fixed) {
      const r = boxShorthand(v, k);
      if (r) out.push(r);
    } else if (/^(padding|margin)-(top|bottom)$/.test(k) && n != null && n > 0 && !fixed) {
      const nv = vert(n); if (nv !== n) out.push([k, nv + 'px']);
    } else if (/^(padding|margin)-(left|right)$/.test(k) && n != null && n > 0 && !fixed) {
      const nv = horiz(n); if (nv !== n) out.push([k, nv + 'px']);
    } else if ((k === 'gap' || k === 'row-gap' || k === 'column-gap') && !fixed) {
      const parts = v.split(/\s+/).map((p) => { const q = px(p); return q == null ? p : (q >= 40 ? Math.max(16, Math.round(q * 0.4)) : q >= 24 ? 16 : q) + 'px'; });
      if (parts.join(' ') !== v) out.push([k, parts.join(' ')]);
    } else if (k === 'grid-template-columns') {
      const { n: cnt, list } = tracks(v);
      const same = list.length === 1 || list.every((t) => t === list[0]);
      if (cnt >= 4 && same) out.push([k, 'repeat(2, minmax(0, 1fr))']);
      else if (cnt >= 2) out.push([k, 'minmax(0, 1fr)']);
    } else if ((k === 'grid-column' || k === 'grid-row') && parentGrid) {
      out.push([k, /span\s*[2-9]|\/\s*-1/.test(v) ? '1 / -1' : 'auto']);
    } else if (k === 'width' && n != null && n > 360 && !fixed) {
      out.push(['width', '100%']);
    } else if (k === 'min-width' && n != null && n > 300) {
      out.push(['min-width', '0']);
    } else if (k === 'height' && n != null && n > 480 && pos !== 'fixed') {
      out.push(['height', Math.round(n * 0.62) + 'px']);
    } else if (k === 'min-height' && n != null && n > 480) {
      out.push(['min-height', Math.round(n * 0.62) + 'px']);
    } else if (k === 'flex' && /\s(\d+)px$/.test(v) && Number(v.match(/\s(\d+)px$/)[1]) > 300) {
      out.push(['flex', '1 1 100%']);
    } else if (k === 'flex-basis' && n != null && n > 300) {
      out.push(['flex-basis', '100%']);
    } else if (k === 'border-radius' && n != null && n >= 40) {
      out.push([k, '28px']);
    } else if ((k === 'left' || k === 'right') && n != null && n >= 40 && pos === 'absolute') {
      out.push([k, Math.round(n * 0.35) + 'px']);
    }
  }
  if (m.display === 'flex' && !m['flex-wrap'] && !m['flex-direction'] && px(m.gap || '') >= 40) out.push(['flex-wrap', 'wrap']);
  return out;
}

export function responsify(tree, key) {
  let n = 0;
  const css = [];
  const walk = (node, parentGrid) => {
    if (typeof node === 'string' || !node) return node;
    if (node.t === 'svg' || node.t === 'header' || node.a['data-resp'] === 'manual') return node;
    const a = { ...node.a };
    const style = a.style;
    let isGrid = false;
    if (typeof style === 'string' && !style.includes('{{')) {
      isGrid = /display:\s*grid/.test(style);
      const r = rules(style, parentGrid);
      if (r.length) {
        const cls = `r${key.slice(0, 2)}${n++}`;
        a.class = a.class ? a.class + ' ' + cls : cls;
        css.push(`.${cls}{${r.map(([k, v]) => `${k}:${v} !important`).join(';')}}`);
      }
    }
    return { t: node.t, a, c: (node.c || []).map((c) => walk(c, isGrid)) };
  };
  const out = tree.map((t) => walk(t, false));
  return { tree: out, css: css.length ? `\n@media (max-width: ${BP}px){\n${css.join('\n')}\n}\n` : '' };
}
