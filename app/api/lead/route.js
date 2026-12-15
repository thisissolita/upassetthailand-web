// Receives every website form, checks it, and appends it to the Google Sheet through the
// Apps Script web app set in LEADS_WEBHOOK_URL (with LEADS_SECRET).
import { promises as dns } from 'node:dns';
import { parsePhoneNumberFromString } from 'libphonenumber-js/max';
import disposable from 'disposable-email-domains';
import { checkLead } from '@/src/lead/validate';

export const runtime = 'nodejs';

const clean = (v, n = 500) => (v == null ? '' : String(v).slice(0, n).replace(/^[=+\-@\t\r]/, "'$&"));
const DISPOSABLE = new Set(disposable);
const hits = new Map(); // best-effort limit per server instance: 6 sends per IP per 10 minutes

function tooMany(ip) {
  const now = Date.now(), list = (hits.get(ip) || []).filter((t) => now - t < 600000);
  list.push(now); hits.set(ip, list);
  if (hits.size > 5000) hits.clear();
  return list.length > 6;
}

const withTimeout = (p, ms) => Promise.race([p, new Promise((_, rej) => setTimeout(() => rej(Object.assign(new Error('timeout'), { code: 'TIMEOUT' })), ms))]);

const BIG = new Set(['gmail.com', 'googlemail.com', 'hotmail.com', 'outlook.com', 'live.com', 'msn.com', 'yahoo.com', 'icloud.com', 'me.com', 'hotmail.co.th', 'yahoo.co.th', 'qq.com', '163.com', 'naver.com', 'mail.ru', 'yandex.ru', 'proton.me', 'protonmail.com']);
let dnsWorks = null; // checked once per server instance, so a DNS outage never blocks real leads
async function dnsOk() {
  if (dnsWorks === null) { try { await withTimeout(dns.resolveMx('gmail.com'), 2500); dnsWorks = true; } catch { dnsWorks = false; setTimeout(() => { dnsWorks = null; }, 60000); } }
  return dnsWorks;
}

// 'ok' = domain can receive mail, 'none' = it can't, 'unknown' = could not check in time
async function mailDomain(domain) {
  if (BIG.has(domain)) return 'ok';
  if (!(await dnsOk())) return 'unknown';
  try {
    const mx = await withTimeout(dns.resolveMx(domain), 2500);
    if (mx && mx.some((r) => r.exchange && r.exchange !== '.')) return 'ok';
    return 'none';
  } catch (e) {
    if (e.code === 'ENOTFOUND' || e.code === 'ENODATA') {
      try { await withTimeout(dns.resolve4(domain), 1500); return 'ok'; } catch (e2) { return e2.code === 'TIMEOUT' ? 'unknown' : 'none'; }
    }
    return 'unknown';
  }
}

const bad = (field, code, status = 400) => Response.json({ ok: false, error: code, field }, { status });

export async function POST(req) {
  let body;
  try { body = await req.json(); } catch { return Response.json({ ok: false }, { status: 400 }); }
  if (body.website) return Response.json({ ok: true }); // honeypot: bots fill the hidden field
  const ip = (req.headers.get('x-forwarded-for') || '').split(',')[0].trim() || 'unknown';
  if (tooMany(ip)) return bad('', 'too_many', 429);

  const fields = { name: body.name };
  if ('email' in body) fields.email = body.email;
  if ('phone' in body) fields.phone = body.phone;
  if ('consent' in body) fields.consent = body.consent;
  const chk = checkLead(fields);
  if (chk.errors.length) { const e = chk.errors[0]; return Response.json({ ok: false, error: e.code, field: e.field, suggest: e.suggest }, { status: 400 }); }
  if (!chk.values.email && !chk.values.phone) return bad('email', 'email_bad');

  const flags = [...chk.flags];
  if (chk.values.phone) {
    const p = parsePhoneNumberFromString(chk.values.phone);
    if (!p || !p.isValid()) return bad('phone', 'phone_bad');
    const type = p.getType();
    if (type && !['MOBILE', 'FIXED_LINE_OR_MOBILE'].includes(type)) flags.push(`phone is ${type.toLowerCase().replace(/_/g, ' ')}`);
  }
  if (chk.domain) {
    if (DISPOSABLE.has(chk.domain) || DISPOSABLE.has(chk.domain.split('.').slice(-2).join('.'))) return bad('email', 'email_disposable');
    const md = await mailDomain(chk.domain);
    if (md === 'none') return bad('email', 'email_nodomain');
    if (md === 'unknown') flags.push('email domain not checked');
  }
  const t = Number(body.t);
  if (Number.isFinite(t) && t > 0 && t < 3000) flags.push('sent very fast (maybe a bot)');

  const known = ['form', 'name', 'email', 'phone', 'page', 'lang', 'consent', 'budget', 'purpose', 'location', 'interest', 'nationality', 'message', 'details', 'website', 't'];
  const extra = Object.fromEntries(Object.entries(body).filter(([k]) => !known.includes(k)).map(([k, v]) => [k, clean(v, 300)]));
  const row = {
    time: new Date().toISOString(), form: clean(body.form, 80), name: clean(chk.values.name, 200),
    email: clean(chk.values.email || '', 200), phone: clean(chk.values.phone || '', 60),
    nationality: clean(body.nationality, 80), interest: clean(body.interest || body.location, 120), budget: clean(body.budget, 60),
    purpose: clean(body.purpose, 60), message: clean(body.message, 2000), language: clean(body.lang, 10), page: clean(body.page, 200),
    consent: body.consent ? 'yes' : '', details: clean(body.details || (Object.keys(extra).length ? JSON.stringify(extra) : ''), 2000),
    quality: flags.length ? 'Check: ' + flags.join('; ') : 'Looks OK',
  };
  const url = process.env.LEADS_WEBHOOK_URL;
  console.log('LEAD', JSON.stringify(row));
  if (!url) return Response.json({ ok: true, stored: false });
  try {
    const r = await fetch(url, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ secret: process.env.LEADS_SECRET || '', row }), redirect: 'follow' });
    const txt = await r.text();
    if (!r.ok || !txt.includes('ok')) { console.error('LEAD_SHEET_FAIL', r.status, txt.slice(0, 200)); return Response.json({ ok: true, stored: false }); }
    return Response.json({ ok: true, stored: true });
  } catch (e) {
    console.error('LEAD_SHEET_ERROR', e.message);
    return Response.json({ ok: true, stored: false });
  }
}
