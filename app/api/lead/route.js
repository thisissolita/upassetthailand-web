// Receives every website form and appends it to the Google Sheet through the
// Apps Script web app set in LEADS_WEBHOOK_URL (with LEADS_SECRET).
export const runtime = 'nodejs';

const clean = (v, n = 500) => (v == null ? '' : String(v).slice(0, n).replace(/^[=+\-@\t\r]/, "'$&"));

export async function POST(req) {
  let body;
  try { body = await req.json(); } catch { return Response.json({ ok: false }, { status: 400 }); }
  if (body.website) return Response.json({ ok: true }); // honeypot
  const email = clean(body.email, 200), phone = clean(body.phone, 60), name = clean(body.name, 200);
  if (!name || (!email && !phone)) return Response.json({ ok: false, error: 'missing' }, { status: 400 });
  const known = ['form', 'name', 'email', 'phone', 'page', 'lang', 'consent', 'budget', 'purpose', 'location', 'interest', 'nationality', 'message', 'details', 'website'];
  const extra = Object.fromEntries(Object.entries(body).filter(([k]) => !known.includes(k)).map(([k, v]) => [k, clean(v, 300)]));
  const row = {
    time: new Date().toISOString(), form: clean(body.form, 80), name, email, phone,
    nationality: clean(body.nationality, 80), interest: clean(body.interest || body.location, 120), budget: clean(body.budget, 60),
    purpose: clean(body.purpose, 60), message: clean(body.message, 2000), language: clean(body.lang, 10), page: clean(body.page, 200),
    consent: body.consent ? 'yes' : '', details: clean(body.details || (Object.keys(extra).length ? JSON.stringify(extra) : ''), 2000),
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
