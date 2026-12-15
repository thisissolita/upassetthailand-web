// Brings the design's static forms and language switch to life on the website.
const T = {
  en: { send: 'Sending…', ok: 'Thank you. We will contact you within one working day.', name: 'Please enter your name.', email: 'Please enter a valid email address.', phone: 'Please enter a phone number with country code.', consent: 'Please tick the box to let us contact you.', fail: 'Sorry, something went wrong. Please try again or message us on LINE @upassetthailand.' },
  th: { send: 'กำลังส่ง…', ok: 'ขอบคุณค่ะ เราจะติดต่อกลับภายใน 1 วันทำการ', name: 'กรุณากรอกชื่อ', email: 'กรุณากรอกอีเมลให้ถูกต้อง', phone: 'กรุณากรอกเบอร์โทรพร้อมรหัสประเทศ', consent: 'กรุณาติ๊กยินยอมให้เราติดต่อกลับ', fail: 'ขออภัย ส่งไม่สำเร็จ กรุณาลองใหม่ หรือทัก LINE @upassetthailand' },
};

export async function sendLead(payload) {
  const res = await fetch('/api/lead', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ ...payload, page: location.pathname, lang: document.documentElement.lang }) });
  if (!res.ok) throw new Error('lead failed');
  return true;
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
  if (typeof window !== 'undefined') window.upLead = (p) => sendLead(p).catch(() => {});
  document.querySelectorAll('form').forEach((form) => {
    if (form.getAttribute('aria-label') === 'Your figures' || form.querySelector('[data-managed]')) return;
    if (form.getAttribute('role') === 'dialog') return; // calculator unlock form handles itself
    const btn = form.querySelector('button[type="button"], button[type="submit"], button:not([type])');
    if (!btn) return;
    let msg = form.querySelector('.lead-msg');
    if (!msg) { msg = document.createElement('p'); msg.className = 'lead-msg'; msg.setAttribute('role', 'status'); msg.style.cssText = 'grid-column:1 / -1;margin:4px 0 0;font-size:14px;line-height:21px;color:#B9B7B2'; btn.after(msg); }
    const go = async (e) => {
      e.preventDefault();
      const f = fieldsOf(form);
      const err = !f.name || !f.name.trim() ? t.name
        : ('email' in f && !/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test((f.email || '').trim())) ? t.email
        : ('phone' in f && (f.phone || '').replace(/\D/g, '').length < 8) ? t.phone
        : ('consent' in f && !f.consent) ? t.consent : '';
      if (err) { msg.textContent = err; msg.style.color = '#E58A9E'; return; }
      const label = btn.textContent;
      btn.disabled = true; btn.textContent = t.send;
      try {
        await sendLead({ form: form.getAttribute('data-lead') || form.getAttribute('aria-label') || 'Form', ...f });
        msg.textContent = t.ok; msg.style.color = '#F4F1EC';
        form.querySelectorAll('input, select, textarea').forEach((el) => { if (el.type !== 'checkbox') el.value = ''; });
        btn.textContent = '✓';
      } catch (_) {
        msg.textContent = t.fail; msg.style.color = '#E58A9E'; btn.textContent = label; btn.disabled = false;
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
  return () => offs.forEach((f) => f());
}
