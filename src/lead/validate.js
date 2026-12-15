// Lead checks shared by the browser and the server.
// Hard problems stop the form with a message; soft ones only flag the lead in the sheet.
import { parsePhoneNumberFromString } from 'libphonenumber-js/min';

const TYPO = {
  'gmial.com': 'gmail.com', 'gmal.com': 'gmail.com', 'gmai.com': 'gmail.com', 'gamil.com': 'gmail.com', 'gnail.com': 'gmail.com',
  'gmail.co': 'gmail.com', 'gmail.con': 'gmail.com', 'gmail.cm': 'gmail.com', 'gmail.om': 'gmail.com', 'gmaill.com': 'gmail.com', 'gmali.com': 'gmail.com',
  'hotmial.com': 'hotmail.com', 'hotmal.com': 'hotmail.com', 'homail.com': 'hotmail.com', 'hotmail.co': 'hotmail.com', 'hotmail.con': 'hotmail.com', 'hotmai.com': 'hotmail.com',
  'yaho.com': 'yahoo.com', 'yahooo.com': 'yahoo.com', 'yahoo.co': 'yahoo.com', 'yahoo.con': 'yahoo.com', 'yhoo.com': 'yahoo.com',
  'outlok.com': 'outlook.com', 'outlook.co': 'outlook.com', 'outlook.con': 'outlook.com', 'otulook.com': 'outlook.com',
  'iclud.com': 'icloud.com', 'icloud.co': 'icloud.com', 'icloud.con': 'icloud.com', 'iclod.com': 'icloud.com',
};
const EXAMPLE_EMAIL = /^(anna@company\.com|.*@example\.(com|org|net)|.*@(test|email|domain|mail)\.(test|invalid|local))$/i;
const EXAMPLE_PHONE = ['66812345678', '0812345678'];

export function checkName(v) {
  const s = String(v || '').trim();
  const letters = (s.match(/\p{L}/gu) || []).length;
  if (!s) return { error: 'name_missing' };
  if (letters < 2 || /\d{3,}|https?:|www\.|@/i.test(s) || /^(.)\1+$/u.test(s.replace(/\s/g, ''))) return { error: 'name_bad' };
  const flags = [];
  if (/^(test|tester|asdf\w*|qwer\w*|aaa+|abc|xxx+|no ?name|n\/?a|none|-+)$/i.test(s)) flags.push('name looks like a test');
  return { value: s.replace(/\s+/g, ' '), flags };
}

export function checkEmail(v) {
  const s = String(v || '').trim().toLowerCase();
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(s) || /\.\./.test(s)) return { error: 'email_bad' };
  if (EXAMPLE_EMAIL.test(s)) return { error: 'email_example' };
  const [user, dom] = s.split('@');
  let fix = TYPO[dom];
  if (!fix && /\.(con|cmo|comm|cpm|vom)$/.test(dom)) fix = dom.replace(/\.(con|cmo|comm|cpm|vom)$/, '.com');
  if (fix) return { error: 'email_typo', suggest: `${user}@${fix}` };
  const flags = [];
  if (/^(test|asdf|qwer|abc|aaa|xxx|fake|no ?reply|none)\d*$/.test(user)) flags.push('email looks like a test');
  return { value: s, domain: dom, flags };
}

export function checkPhone(v) {
  const raw = String(v || '').trim();
  const digits = raw.replace(/\D/g, '');
  if (!digits) return { error: 'phone_bad' };
  if (EXAMPLE_PHONE.includes(digits)) return { error: 'phone_example' };
  const p = parsePhoneNumberFromString(raw.startsWith('00') ? '+' + raw.slice(2) : raw, 'TH');
  if (!p || !p.isValid()) return { error: 'phone_bad' };
  const flags = [];
  const nat = String(p.nationalNumber);
  if (/^(\d)\1{6,}$/.test(nat.slice(-7)) || /(0123456|1234567|2345678|3456789|9876543)/.test(nat)) flags.push('phone looks made up');
  return { value: p.number, country: p.country || '', flags };
}

// Runs every check on a form's fields. Only checks fields the form has.
export function checkLead(f) {
  const out = { errors: [], flags: [], values: {} };
  const n = checkName(f.name);
  if (n.error) out.errors.push({ field: 'name', code: n.error }); else { out.values.name = n.value; out.flags.push(...n.flags); }
  if ('email' in f && (f.email || !('phone' in f))) {
    const e = checkEmail(f.email);
    if (e.error) out.errors.push({ field: 'email', code: e.error, suggest: e.suggest }); else { out.values.email = e.value; out.domain = e.domain; out.flags.push(...e.flags); }
  }
  if ('phone' in f) {
    const p = checkPhone(f.phone);
    if (p.error) out.errors.push({ field: 'phone', code: p.error }); else { out.values.phone = p.value; out.flags.push(...p.flags); }
  }
  if ('consent' in f && !f.consent) out.errors.push({ field: 'consent', code: 'consent' });
  return out;
}

export const MESSAGES = {
  en: {
    name_missing: 'Please enter your name.',
    name_bad: 'Please enter your real full name.',
    email_bad: 'Please enter a valid email address.',
    email_example: 'Please enter your own email address.',
    email_typo: 'Did you mean {s}? Please check your email.',
    email_disposable: 'Please use your usual email, not a temporary inbox.',
    email_nodomain: 'This email address can’t receive mail. Please check it.',
    phone_bad: 'Please enter a real phone number, with country code if outside Thailand.',
    phone_example: 'Please enter your own phone number.',
    consent: 'Please tick the box so we can contact you.',
    too_many: 'Too many tries. Please wait a few minutes, or message us on LINE @upassetthailand.',
    fail: 'Sorry, something went wrong. Please try again or message us on LINE @upassetthailand.',
  },
  th: {
    name_missing: 'กรุณากรอกชื่อ',
    name_bad: 'กรุณากรอกชื่อ-นามสกุลจริง',
    email_bad: 'กรุณากรอกอีเมลให้ถูกต้อง',
    email_example: 'กรุณากรอกอีเมลของคุณเอง',
    email_typo: 'หมายถึง {s} ใช่ไหมคะ กรุณาตรวจสอบอีเมล',
    email_disposable: 'กรุณาใช้อีเมลที่ใช้ประจำ ไม่ใช่อีเมลชั่วคราว',
    email_nodomain: 'อีเมลนี้รับข้อความไม่ได้ กรุณาตรวจสอบอีกครั้ง',
    phone_bad: 'กรุณากรอกเบอร์โทรที่ใช้งานได้จริง (ใส่รหัสประเทศหากไม่ใช่เบอร์ไทย)',
    phone_example: 'กรุณากรอกเบอร์โทรของคุณเอง',
    consent: 'กรุณาติ๊กยินยอมให้เราติดต่อกลับ',
    too_many: 'ส่งหลายครั้งเกินไป กรุณารอสักครู่ หรือทัก LINE @upassetthailand',
    fail: 'ขออภัย ส่งไม่สำเร็จ กรุณาลองใหม่ หรือทัก LINE @upassetthailand',
  },
};

export function message(locale, err) {
  const m = MESSAGES[locale] || MESSAGES.en;
  return (m[err.code] || m.fail).replace('{s}', err.suggest || '');
}
