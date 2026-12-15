// Converts the design files (.dc.html) from the Claude design canvas into
// data the website renders: a JSON element tree, the page CSS and the page logic.
// Usage: node scripts/convert.mjs <folder with .dc.html files>
import fs from 'node:fs';
import path from 'node:path';
import { parseDocument } from 'htmlparser2';

const SRC = process.argv[2];
const OUT = path.resolve('src/generated');
fs.mkdirSync(OUT, { recursive: true });

// design file -> website page (key, locale)
const PAGES = {
  'Home.dc.html': { key: 'home', locale: 'en' },
  'MobileTH.dc.html': { key: 'home-th', locale: 'th' },
  'XIM.dc.html': { key: 'xim', locale: 'en' },
  'Calculator.dc.html': { key: 'calculator', locale: 'en' },
  'Contact.dc.html': { key: 'contact', locale: 'en' },
  'Privacy.dc.html': { key: 'privacy', locale: 'en' },
};
const ROUTES = {
  'Home.dc.html': '/', 'MobileTH.dc.html': '/th', 'XIM.dc.html': '/projects/xim-rama-3-suksawat',
  'Calculator.dc.html': '/calculator', 'Contact.dc.html': '/contact', 'Privacy.dc.html': '/privacy',
};
const BLOBS = JSON.parse(fs.readFileSync(path.resolve('scripts/blobs.json'), 'utf8'));
const LINE = 'https://line.me/R/ti/p/@upassetthailand';

// Where each placeholder link ("#") should go, decided by the link's text or label.
function resolveHash(text, attrs, locale) {
  const t = (text || '').trim().toLowerCase();
  const label = (attrs['aria-label'] || '').toLowerCase();
  const cls = attrs.class || '';
  if (cls.split(' ').includes('tab') || label.includes('home') || label.includes('หน้าแรก')) return locale === 'th' ? '/th' : '/';
  if (label.includes('line')) return LINE;
  if (t === 'buy' || t === 'ซื้อ') return ROUTES['XIM.dc.html'];
  if (t.includes('market insights') || t.includes('insights and blog')) return '/#report';
  if (t === 'investors') return ROUTES['Calculator.dc.html'];
  if (t.includes('privacy')) return ROUTES['Privacy.dc.html'];
  return ROUTES['Contact.dc.html'];
}

function mapHref(href, text, attrs, locale) {
  if (href == null) return href;
  if (href.includes('{{')) return href;
  if (href === '#' || href === '') return resolveHash(text, attrs, locale);
  const m = href.match(/^([A-Za-z]+\.dc\.html)(#.*)?$/);
  if (m) return (ROUTES[m[1]] || '/') + (m[2] || '');
  return href;
}

function textOf(node) {
  if (node.type === 'text') return node.data;
  return (node.children || []).map(textOf).join('');
}

function toTree(node, locale) {
  if (node.type === 'text') return node.data.trim() ? node.data : (node.data.includes('\n') ? null : ' ');
  if (node.type === 'comment' || node.type === 'directive') return null;
  if (node.type !== 'tag' && node.type !== 'script' && node.type !== 'style') return null;
  const a = { ...node.attribs };
  if (a.src && BLOBS[a.src]) a.src = BLOBS[a.src];
  if (node.name === 'a' && 'href' in a) a.href = mapHref(a.href, textOf(node), a, locale);
  // language switch: only EN and Thai exist in this first version
  if (node.name === 'select' && a.id === 'lang') a['data-lang'] = locale;
  const kids = (node.children || []).map((c) => toTree(c, locale)).filter((c) => c !== null && c !== '');
  // drop language options we do not serve yet, and the currency switch
  let children = kids;
  if (node.name === 'select' && a.id === 'lang') {
    children = kids.filter((k) => typeof k === 'object' && ['EN', 'ไทย', 'TH'].includes((k.c || []).join('').trim()));
  }
  return { t: node.name, a, c: children };
}

for (const [file, meta] of Object.entries(PAGES)) {
  const p = path.join(SRC, file);
  if (!fs.existsSync(p)) { console.warn('missing', file); continue; }
  const html = fs.readFileSync(p, 'utf8');
  const doc = parseDocument(html, { lowerCaseAttributeNames: false, recognizeSelfClosing: true, decodeEntities: true });
  const find = (n, name) => { if (n.name === name) return n; for (const c of n.children || []) { const r = find(c, name); if (r) return r; } return null; };
  const xdc = find(doc, 'x-dc');
  const helmet = find(xdc, 'helmet');
  let css = '';
  const fonts = [];
  for (const c of helmet.children || []) {
    if (c.name === 'style') css += textOf(c) + '\n';
    if (c.name === 'link' && c.attribs.rel === 'stylesheet') fonts.push(c.attribs.href);
  }
  const body = (xdc.children || []).filter((c) => c !== helmet).map((c) => toTree(c, meta.locale)).filter((c) => c && (typeof c !== 'string' || c.trim()));
  const titleNode = find(doc, 'title');
  const title = titleNode ? textOf(titleNode).trim() : 'UP Asset Thailand';
  const scriptNode = (doc.children.find((n) => n.name === 'html') ? find(doc, 'body') : doc).children.find((n) => n.name === 'script' && n.attribs['data-dc-script'] !== undefined)
    || (function f(n) { if (n.name === 'script' && n.attribs && n.attribs['data-dc-script'] !== undefined) return n; for (const c of n.children || []) { const r = f(c); if (r) return r; } return null; })(doc);
  let logic = scriptNode ? textOf(scriptNode) : 'class Component extends DCLogic { renderVals() { return {}; } }';
  // Calculator: send the unlock form to the lead sheet as well
  logic = logic.replace("if (err) self.setState({ err: err }); else self.setState({ unlocked: true, showForm: false, err: '' });",
    "if (err) { self.setState({ err: err }); return; } if (self.state.checking) return; if (typeof window === 'undefined' || !window.upLeadCheck) { self.setState({ unlocked: true, showForm: false, err: '' }); return; } self.setState({ err: '', checking: true }); var hp = e && e.target && e.target.querySelector ? e.target.querySelector('input[name=website]') : null; window.upLeadCheck({ form: 'Calculator unlock', name: l.name, email: l.email, phone: l.phone, consent: !!l.ok, website: hp ? hp.value : '', details: JSON.stringify(self.state.v) }).then(function (r) { if (r.ok) self.setState({ unlocked: true, showForm: false, err: '', checking: false }); else self.setState({ err: r.message, checking: false }); });");
  if (!logic.includes('upLeadCheck') && /unlocked: true/.test(logic)) throw new Error('calculator unlock hook not found');
  fs.writeFileSync(path.join(OUT, `${meta.key}.json`), JSON.stringify({ title, css, fonts, tree: body, locale: meta.locale }));
  fs.writeFileSync(path.join(OUT, `${meta.key}.logic.js`), `/* generated from ${file} — do not edit by hand */\nimport { DCLogic } from '../dc/base';\n${logic}\nexport default Component;\n`);
  console.log('converted', file, '->', meta.key);
}
