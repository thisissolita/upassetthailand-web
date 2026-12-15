// Brings the design's static forms and language switch to life on the website.
import { checkLead, message } from '@/src/lead/validate';

const T = {
  en: { send: 'Sending…', ok: 'Thank you. We will contact you within one working day.', menu: 'Menu' },
  th: { send: 'กำลังส่ง…', ok: 'ขอบคุณค่ะ ทีมงานจะติดต่อกลับภายใน 1 วันทำการ', menu: 'เมนู' },
  zh: { send: '正在发送…', ok: '谢谢！我们会在一个工作日内与您联系。', menu: '菜单' },
  ru: { send: 'Отправляем…', ok: 'Спасибо! Мы свяжемся с вами в течение одного рабочего дня.', menu: 'Меню' },
  my: { send: 'ပို့နေသည်…', ok: 'ကျေးဇူးတင်ပါတယ်။ အလုပ်ရက် ၁ ရက်အတွင်း ပြန်လည်ဆက်သွယ်ပေးပါမယ်။', menu: 'မီနူး' },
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
  // language switch: same page in the chosen language
  document.querySelectorAll('select#lang').forEach((sel) => {
    sel.value = locale;
    const ch = () => {
      const rest = location.pathname.replace(/^\/(th|zh|ru|my)(?=\/|$)/, '') || '/';
      const to = sel.value === 'en' ? rest : '/' + sel.value + (rest === '/' ? '' : rest);
      location.href = to + location.hash;
    };
    sel.addEventListener('change', ch);
    offs.push(() => sel.removeEventListener('change', ch));
  });
  // phones: a menu button in the header opens the main links
  const header = document.querySelector('header');
  const mainNav = header && header.querySelector('nav[aria-label="Main"]');
  if (header && mainNav && !header.querySelector('.m-menu-btn')) {
    const btn = document.createElement('button');
    btn.type = 'button'; btn.className = 'm-menu-btn'; btn.setAttribute('aria-label', t.menu); btn.setAttribute('aria-expanded', 'false');
    btn.innerHTML = '<svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.6" aria-hidden="true"><path d="M4 7h16M4 12h16M4 17h16"/></svg>';
    const right = header.lastElementChild;
    const cta = right && right.querySelector('a.cta');
    if (cta) right.insertBefore(btn, cta); else header.appendChild(btn);
    const menu = document.createElement('nav');
    menu.className = 'm-menu'; menu.setAttribute('aria-label', t.menu);
    mainNav.querySelectorAll('a').forEach((a) => { const c = document.createElement('a'); c.href = a.getAttribute('href'); c.textContent = a.textContent; menu.appendChild(c); });
    document.body.appendChild(menu);
    const tog = (open) => { menu.classList.toggle('open', open); btn.setAttribute('aria-expanded', String(open)); };
    const click = () => tog(!menu.classList.contains('open'));
    const away = (e) => { if (menu.classList.contains('open') && !menu.contains(e.target) && !btn.contains(e.target)) tog(false); };
    btn.addEventListener('click', click);
    document.addEventListener('click', away);
    menu.addEventListener('click', (e) => { if (e.target.tagName === 'A') tog(false); });
    offs.push(() => { btn.remove(); menu.remove(); document.removeEventListener('click', away); });
  }
  return () => offs.forEach((f) => f());
}
