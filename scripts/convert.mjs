// Converts the design files (.dc.html) from the Claude design canvas into the website:
// for every page and every language it writes the element tree, the page CSS (with the
// phone layout added) and the page logic, and it writes the route files for each language.
// Usage: node scripts/convert.mjs <folder with .dc.html files> [--extract]
//   --extract  also writes scripts/strings.json: every English text the pages show,
//              and lists texts still missing from each language file in src/i18n/.
import fs from 'node:fs';
import path from 'node:path';
import { parseDocument } from 'htmlparser2';
import { responsify } from './responsify.mjs';

const SRC = process.argv[2];
const EXTRACT = process.argv.includes('--extract');
const OUT = path.resolve('src/generated');
fs.rmSync(OUT, { recursive: true, force: true });
fs.mkdirSync(OUT, { recursive: true });

export const LOCALES = ['en', 'th', 'zh', 'ru', 'my'];
const PREFIX = { en: '', th: '/th', zh: '/zh', ru: '/ru', my: '/my' };
const LANG_LABEL = { en: 'EN', th: 'ไทย', zh: '中文', ru: 'RU', my: 'မြန်မာ' };

// design file -> page key and route (without language prefix)
const PAGES = {
  'Home.dc.html': { key: 'home', comp: 'Home', route: '/' },
  'XIM.dc.html': { key: 'xim', comp: 'Xim', route: '/projects/xim-rama-3-suksawat' },
  'Calculator.dc.html': { key: 'calculator', comp: 'Calculator', route: '/calculator' },
  'Contact.dc.html': { key: 'contact', comp: 'Contact', route: '/contact' },
  'Privacy.dc.html': { key: 'privacy', comp: 'Privacy', route: '/privacy' },
};
const ROUTE_OF = Object.fromEntries(Object.entries(PAGES).map(([f, m]) => [f, m.route]));
const BLOBS = JSON.parse(fs.readFileSync(path.resolve('scripts/blobs.json'), 'utf8'));
const LINE = 'https://line.me/R/ti/p/@upassetthailand';
const loc = (locale, route) => (PREFIX[locale] + (route === '/' ? '' : route)) || '/';

// Where each placeholder link ("#") should go, decided by the link's English text or label.
function resolveHash(text, attrs, locale) {
  const t = (text || '').trim().toLowerCase();
  const label = (attrs['aria-label'] || '').toLowerCase();
  const cls = attrs.class || '';
  if (cls.split(' ').includes('tab') || label.includes('home')) return loc(locale, '/');
  if (label.includes('line')) return LINE;
  if (t === 'buy') return loc(locale, ROUTE_OF['XIM.dc.html']);
  if (t.includes('market insights') || t.includes('insights and blog')) return loc(locale, '/') + '#report';
  if (t === 'investors') return loc(locale, ROUTE_OF['Calculator.dc.html']);
  if (t.includes('privacy')) return loc(locale, ROUTE_OF['Privacy.dc.html']);
  return loc(locale, ROUTE_OF['Contact.dc.html']);
}
function mapHref(href, text, attrs, locale) {
  if (href == null || href.includes('{{')) return href;
  if (href === '#' || href === '') return resolveHash(text, attrs, locale);
  const m = href.match(/^([A-Za-z]+\.dc\.html)(#.*)?$/);
  if (m) return loc(locale, ROUTE_OF[m[1]] || '/') + (m[2] || '');
  if (href.startsWith('/') && !href.startsWith('//') && locale !== 'en' && !href.startsWith('/images') && !href.startsWith('/api')) return loc(locale, href.split('#')[0] || '/') + (href.includes('#') ? '#' + href.split('#')[1] : '');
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
  // the currency switch is not offered on the website
  if ((node.children || []).some((c) => c.name === 'select' && c.attribs && c.attribs.id === 'cur')) return null;
  if (node.name === 'select' && a.id === 'lang') {
    a['data-lang'] = locale;
    a['aria-label'] = 'Language';
    a.defaultValue = locale;
    return { t: 'select', a, c: LOCALES.map((l) => ({ t: 'option', a: { value: l }, c: [LANG_LABEL[l]] })), };
  }
  if (node.name === 'label' && a.for === 'cur') return null;
  // keep form data in English whatever the page language: field names and option values
  if (node.name === 'option' && !('value' in a)) a.value = textOf(node).trim();
  if (node.name === 'label') {
    const first = norm(textOf(node.children && node.children[0] || { type: 'text', data: '' })).toLowerCase();
    const guess = /email/.test(first) ? 'email' : /phone|whatsapp|line id/.test(first) ? 'phone' : /name/.test(first) ? 'name' : null;
    const nameIt = (n) => { if (n.type === 'tag' && ['input', 'select', 'textarea'].includes(n.name) && !n.attribs.name && n.attribs.type !== 'checkbox') n.attribs.name = guess || first.replace(/[^a-z]+/g, '_').replace(/^_|_$/g, '') || undefined; (n.children || []).forEach(nameIt); };
    (node.children || []).forEach(nameIt);
  }
  const kids = (node.children || []).map((c) => toTree(c, locale)).filter((c) => c !== null && c !== '');
  return { t: node.name, a, c: kids };
}

// ---------- translation ----------
const norm = (s) => s.replace(/\s+/g, ' ').trim();
const hasWords = (s) => /\p{L}{2,}/u.test(s.replace(/\{\{[^}]*\}\}/g, ''));
const TR_ATTRS = ['placeholder', 'aria-label', 'alt', 'title'];
const NO_TR = new Set(['LINE', 'XIM', 'W&W Property', 'UP ASSET', 'THAILAND', 'EN', 'ICONSIAM']);
const dicts = {};
for (const l of LOCALES) if (l !== 'en') {
  const f = path.resolve(`src/i18n/${l}.json`);
  dicts[l] = fs.existsSync(f) ? JSON.parse(fs.readFileSync(f, 'utf8')) : {};
}
const seen = new Map(); // English text -> where it appears (for --extract)
const note = (s, where) => { if (!seen.has(s)) seen.set(s, where); };

function trText(raw, dict, where) {
  const s = norm(raw);
  if (!s || !hasWords(s) || NO_TR.has(s)) return raw;
  note(s, where);
  if (!dict) return raw;
  const t = dict[s];
  if (t == null) { missing.add(s); return raw; }
  const lead = raw.match(/^\s*/)[0] ? ' ' : '', trail = raw.match(/\s*$/)[0] ? ' ' : '';
  return lead + t + trail;
}
let missing = new Set();
function trTree(n, dict, where, inSvgText) {
  if (typeof n === 'string') return trText(n, dict, where);
  if (n.t === 'style' || n.t === 'script' || (n.t === 'select' && n.a.id === 'lang')) return n;
  const a = { ...n.a };
  for (const k of TR_ATTRS) if (typeof a[k] === 'string' && !a[k].includes('{{')) a[k] = trText(a[k], dict, where);
  return { t: n.t, a, c: (n.c || []).map((c) => trTree(c, dict, where)) };
}
// string literals in the page logic ('...' and "..."): only texts listed in the language file change
const CSSISH = /\d(px|s|%|deg|em)\b|rgba?\(|#[0-9a-fA-F]{3}|translate|cubic|scale\(|solid|blur\(|minmax|repeat\(|drop-shadow|^[a-z]+(-[a-z]+)*$|^\w+\($|\.dc\.html|^https?:|^[a-z]{2}-[A-Z]{2}$/;
function trLogic(code, dict, where) {
  return code.replace(/'((?:[^'\\\n]|\\.)*)'|"((?:[^"\\\n]|\\.)*)"/g, (m, sq, dq) => {
    const s = (sq != null ? sq : dq).replace(/\\(.)/g, '$1');
    if (!hasWords(s)) return m;
    if (dict && dict[s] != null) return "'" + dict[s].replace(/\\/g, '\\\\').replace(/'/g, "\\'") + "'";
    if (CSSISH.test(s) || NO_TR.has(s.trim())) return m;
    if (!(/\s/.test(s.trim()) || /^[A-Z]/.test(s) || /[^\x00-\x7F]/.test(s))) return m;
    note(s, where + ' (logic)');
    if (dict) missing.add(s);
    return m;
  });
}

// ---------- build ----------
function readDesign(file) {
  const html = fs.readFileSync(path.join(SRC, file), 'utf8');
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
  const titleNode = find(doc, 'title');
  const scriptNode = (function f(n) { if (n.name === 'script' && n.attribs && n.attribs['data-dc-script'] !== undefined) return n; for (const c of n.children || []) { const r = f(c); if (r) return r; } return null; })(doc);
  let logic = scriptNode ? textOf(scriptNode) : 'class Component extends DCLogic { renderVals() { return {}; } }';
  // Calculator: check the unlock form and send it to the lead sheet before showing the result
  logic = logic.replace("if (err) self.setState({ err: err }); else self.setState({ unlocked: true, showForm: false, err: '' });",
    "if (err) { self.setState({ err: err }); return; } if (self.state.checking) return; if (typeof window === 'undefined' || !window.upLeadCheck) { self.setState({ unlocked: true, showForm: false, err: '' }); return; } self.setState({ err: '', checking: true }); var hp = e && e.target && e.target.querySelector ? e.target.querySelector('input[name=website]') : null; window.upLeadCheck({ form: 'Calculator unlock', name: l.name, email: l.email, phone: l.phone, consent: !!l.ok, website: hp ? hp.value : '', details: JSON.stringify(self.state.v) }).then(function (r) { if (r.ok) self.setState({ unlocked: true, showForm: false, err: '', checking: false }); else self.setState({ err: r.message, checking: false }); });");
  if (!logic.includes('upLeadCheck') && /unlocked: true/.test(logic)) throw new Error('calculator unlock hook not found');
  return { xdc, helmet, css, fonts, title: titleNode ? textOf(titleNode).trim() : 'UP Asset Thailand', logic };
}

const written = [];
for (const [file, meta] of Object.entries(PAGES)) {
  if (!fs.existsSync(path.join(SRC, file))) { console.warn('missing', file); continue; }
  const d = readDesign(file);
  for (const locale of LOCALES) {
    let tree = (d.xdc.children || []).filter((c) => c !== d.helmet).map((c) => toTree(c, locale)).filter((c) => c && (typeof c !== 'string' || c.trim()));
    const { tree: rtree, css: mcss } = responsify(tree, meta.key);
    tree = rtree;
    const dict = locale === 'en' ? null : dicts[locale];
    missing = new Set();
    tree = tree.map((n) => trTree(n, dict, file));
    let lg = d.logic;
    // Russian: the word for "years" changes with the number (1 год, 3 года, 5 лет)
    if (locale === 'ru') {
      const pairs = [
        ["' over ' + termY + ' years'", "' over ' + termY + __ruY(termY)"],
        ["'We use ' + termY + ' years after the age limit'", "'We use ' + termY + __ruY(termY) + ' after the age limit'"],
        ["hold + (hold === 1 ? ' year' : ' years')", "hold + __ruY(hold)"],
      ];
      for (const [a, b] of pairs) if (lg.includes(a)) lg = lg.split(a).join(b);
      if (lg.includes('__ruY')) lg = "function __ruY(n) { n = Math.abs(Math.round(n)); var a = n % 10, b = n % 100; return a === 1 && b !== 11 ? ' год' : (a >= 2 && a <= 4 && (b < 10 || b >= 20) ? ' года' : ' лет'); }\n" + lg;
    }
    const logic = trLogic(lg, dict, file);
    const name = `${meta.key}.${locale}`;
    fs.writeFileSync(path.join(OUT, `${name}.json`), JSON.stringify({ title: d.title, css: mcss + d.css, fonts: d.fonts, tree, locale, route: meta.route }));
    fs.writeFileSync(path.join(OUT, `${name}.logic.js`), `/* generated from ${file} — do not edit by hand */\nimport { DCLogic } from '../dc/base';\n${logic}\nexport default Component;\n`);
    if (dict && missing.size) console.warn(`  ${name}: ${missing.size} texts not translated yet`);
    written.push({ ...meta, locale, name });
  }
  console.log('converted', file);
}

// client wrappers, one per page and language
const PC = path.resolve('src/pages-client');
fs.rmSync(PC, { recursive: true, force: true });
fs.mkdirSync(PC, { recursive: true });
for (const w of written) {
  fs.writeFileSync(path.join(PC, `${w.comp}_${w.locale}.jsx`), `'use client';\n// generated by scripts/convert.mjs\nimport DCPage from '../dc/DCPage';\nimport data from '../generated/${w.name}.json';\nimport Logic from '../generated/${w.name}.logic.js';\n\nexport default function Page() {\n  return <DCPage data={data} Logic={Logic} />;\n}\n`);
}

// route files: English in app/(en) (its layout is hand-written), other languages in app/(<l>)/<l>
for (const l of LOCALES) {
  const base = l === 'en' ? path.resolve('app/(en)') : path.resolve(`app/(${l})/${l}`);
  if (l !== 'en') {
    fs.rmSync(path.resolve(`app/(${l})`), { recursive: true, force: true });
    fs.mkdirSync(base, { recursive: true });
    fs.writeFileSync(path.join(base, 'layout.jsx'), `// generated by scripts/convert.mjs\nimport LocaleLayout, { localeMetadata } from '@/src/LocaleLayout';\n\nexport const metadata = localeMetadata('${l}');\nexport const viewport = { width: 'device-width', initialScale: 1, themeColor: '#0A0A0B' };\nexport default function Layout({ children }) {\n  return <LocaleLayout locale="${l}">{children}</LocaleLayout>;\n}\n`);
  }
  for (const w of written.filter((x) => x.locale === l)) {
    const dir = path.join(base, w.route === '/' ? '' : w.route);
    fs.mkdirSync(dir, { recursive: true });
    fs.writeFileSync(path.join(dir, 'page.jsx'), `// generated by scripts/convert.mjs\nimport data from '@/src/generated/${w.name}.json';\nimport Page from '@/src/pages-client/${w.comp}_${l}';\nimport { pageMetadata, PageExtras } from '@/src/pageMeta';\n\nexport const metadata = pageMetadata('${w.key}', '${l}');\n\nexport default function Route() {\n  return (\n    <>\n      <style dangerouslySetInnerHTML={{ __html: data.css }} />\n      <PageExtras page="${w.key}" />\n      <Page />\n    </>\n  );\n}\n`);
  }
}

if (EXTRACT) {
  const list = [...seen.entries()].map(([en, where]) => ({ en, where }));
  fs.writeFileSync(path.resolve('scripts/strings.json'), JSON.stringify(list, null, 1));
  for (const l of LOCALES.filter((x) => x !== 'en')) {
    const miss = list.filter((x) => dicts[l][x.en] == null);
    fs.writeFileSync(path.resolve(`scripts/missing.${l}.json`), JSON.stringify(Object.fromEntries(miss.map((x) => [x.en, ''])), null, 1));
    console.log(`${l}: ${miss.length} of ${list.length} texts missing`);
  }
}
