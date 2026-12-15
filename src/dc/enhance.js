// Brings the design's static forms and language switch to life on the website.
import { checkLead, message } from '@/src/lead/validate';

const T = {
  en: { send: 'Sending…', ok: 'Thank you. We will contact you within one working day.' },
  th: { send: 'กำลังส่ง…', ok: 'ขอบคุณค่ะ เราจะติดต่อกลับภายใน 1 วันทำการ' },
};
const loadedAt = typeof performance !== 'undefined' ? () => Math.round(performance.now()) : () => 0;

// Sends a lead. Resolves { ok: true } or { ok: false, error, field, suggest } (never throws).
export async function sendLead(payload) {
  try {
    const res = await fetch('/api/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...payload, t: loadedAt(), page: location.pathname, lang: document.documentElement.lang }) });
    const j = await res.json().catch(() => ({}));
    if (res.ok && j.ok) return { ok: true };
    return { ok: false, error: j.error || 'fail', field: j.field, suggest: j.suggest };
  } catch (_) { return { ok: false, error: 'fail' }; }
}

// Checks a lead in the browser, then on the server. Resolves { ok } or { ok: false, message, field }.
export async function checkAndSend(payload, locale) {
  const f = { name: payload.name, email: payload.email, phone: payload.phone, consent: payload.consent };
  Object.keys(f).forEach((k) => { if (f[k] === undefined) delete f[k]; });
  const local = checkLead(f);
  if (local.errors.length) return { ok: false, field: local.errors[0].field, message: message(locale, local.errors[0]) };
  const r = await sendLead(payload);
  if (r.ok) return { ok: true };
  return { ok: false, field: r.field, message: message(locale, { code: r.error, suggest: r.suggest }) };
}

function fieldsOf(form) {
  const out = {};
  form.querySelectorAll('input, select, textarea').forEach((el) => {
    if (el.type === 'checkbox') { out.consent = el.checked; return; }
    const label = el.closest('label');
    let name = el.name || '';
    const txt = label ? (label.childNodes[0] && label.childNodes[0].textContent || '').trim().toLowerCase() : '';
    if (!name) {
      if (el.type === 'email' || /email|อีเมล/.test(txt)) name = 'email';
      else if (el.type === 'tel' || /phone|โทร/.test(txt)) name = 'phone';
      else if (/name|ชื่อ/.test(txt)) name = 'name';
      else name = txt || el.tagName.toLowerCase();
    }
    out[name] = el.value;
  });
  return out;
}

export function enhance(locale) {
  const t = T[locale] || T.en;
  const offs = [];
  if (typeof window !== 'undefined') window.upLeadCheck = (p) => checkAndSend(p, locale);
  document.querySelectorAll('form').forEach((form) => {
    if (form.getAttribute('aria-label') === 'Your figures' || form.querySelector('[data-managed]')) return;
    if (form.getAttribute('role') === 'dialog') return; // calculator unlock form handles itself
    const btn = form.querySelector('button[type="button"], button[type="submit"], button:not([type])');
    if (!btn) return;
    let msg = form.querySelector('.lead-msg');
    if (!msg) { msg = document.createElement('p'); msg.className = 'lead-msg'; msg.setAttribute('role', 'status'); msg.style.cssText = 'grid-column:1 / -1;margin:4px 0 0;font-size:14px;line-height:21px;color:#B9B7B2'; btn.after(msg); }
    // hidden field that people never see; bots that fill it are dropped quietly
    if (!form.querySelector('input[name="website"]')) {
      const hp = document.createElement('input');
      hp.type = 'text'; hp.name = 'website'; hp.tabIndex = -1; hp.autocomplete = 'off'; hp.setAttribute('aria-hidden', 'true');
      hp.style.cssText = 'position:absolute;left:-9999px;width:1px;height:1px;opacity:0';
      form.appendChild(hp);
    }
    const mark = (field) => {
      form.querySelectorAll('[aria-invalid]').forEach((el) => { el.removeAttribute('aria-invalid'); el.style.borderColor = ''; });
      if (!field) return;
      const el = [...form.querySelectorAll('input, select, textarea')].find((x) => fieldsOf({ querySelectorAll: () => [x] })[field] !== undefined && x.name !== 'website');
      if (el) { el.setAttribute('aria-invalid', 'true'); el.style.borderColor = '#E58A9E'; el.focus(); }
    };
    const go = async (e) => {
      e.preventDefault();
      const f = fieldsOf(form);
      const label = btn.textContent;
      btn.disabled = true; btn.textContent = t.send; msg.textContent = '';
      const r = await checkAndSend({ form: form.getAttribute('data-lead') || form.getAttribute('aria-label') || 'Form', ...f }, locale);
      if (r.ok) {
        mark(null);
        msg.textContent = t.ok; msg.style.color = '#F4F1EC';
        form.querySelectorAll('input, select, textarea').forEach((el) => { if (el.type !== 'checkbox') el.value = ''; });
        btn.textContent = '✓';
      } else {
        mark(r.field);
        msg.textContent = r.message; msg.style.color = '#E58A9E'; btn.textContent = label; btn.disabled = false;
      }
    };
    btn.addEventListener('click', go);
    form.addEventListener('submit', go);
    offs.push(() => { btn.removeEventListener('click', go); form.removeEventListener('submit', go); });
  });
  document.querySelectorAll('select#lang').forEach((sel) => {
    const cur = sel.getAttribute('data-lang') || locale;
    [...sel.options].forEach((o) => { if ((cur === 'th' && /ไทย|TH/.test(o.text)) || (cur === 'en' && o.text === 'EN')) sel.value = o.value; });
    const ch = () => { const v = sel.options[sel.selectedIndex].text; location.href = /ไทย|TH/.test(v) ? '/th' : '/'; };
    sel.addEventListener('change', ch);
    offs.push(() => sel.removeEventListener('change', ch));
  });
  // Thai mobile header: language button goes to English, menu opens a small list of pages
  const langBtn = document.querySelector('button[aria-label="เปลี่ยนภาษาและสกุลเงิน"]');
  if (langBtn) {
    langBtn.textContent = 'EN'; langBtn.setAttribute('aria-label', 'Switch to English');
    const go = () => { location.href = '/'; };
    langBtn.addEventListener('click', go); offs.push(() => langBtn.removeEventListener('click', go));
  }
  const menuBtn = document.querySelector('button[aria-label="เมนู"]');
  if (menuBtn) {
    const nav = document.createElement('nav');
    nav.setAttribute('aria-label', 'เมนูหลัก');
    nav.style.cssText = 'position:fixed;top:64px;right:12px;z-index:60;display:none;flex-direction:column;min-width:220px;padding:8px;border:1px solid #2A2A2E;border-radius:18px;background:rgba(17,17,19,.97);backdrop-filter:blur(12px)';
    [['XIM พระราม 3 – สุขสวัสดิ์', '/projects/xim-rama-3-suksawat'], ['คำนวณผลตอบแทน', '/calculator'], ['ติดต่อเรา', '/contact'], ['English', '/']].forEach(([t2, h]) => {
      const a = document.createElement('a'); a.href = h; a.textContent = t2;
      a.style.cssText = 'display:block;padding:14px 16px;color:#F4F1EC;text-decoration:none;font-size:16px;border-radius:12px';
      nav.appendChild(a);
    });
    document.body.appendChild(nav);
    menuBtn.setAttribute('aria-expanded', 'false');
    const tog = () => { const open = nav.style.display === 'none'; nav.style.display = open ? 'flex' : 'none'; menuBtn.setAttribute('aria-expanded', String(open)); };
    menuBtn.addEventListener('click', tog);
    offs.push(() => { menuBtn.removeEventListener('click', tog); nav.remove(); });
  }
  return () => offs.forEach((f) => f());
}
