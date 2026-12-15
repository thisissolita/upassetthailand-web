// UP Asset Thailand – website leads receiver.
// Paste into the Google Sheet "UP Asset Thailand – Website leads":
// Extensions > Apps Script, replace everything, Save, then Deploy > New deployment >
// type Web app, Execute as: Me, Who has access: Anyone. Copy the Web app URL.
// To update later: replace everything, Save, then Deploy > Manage deployments > pencil icon >
// Version: New version > Deploy. The Web app URL stays the same.
const SECRET = 'PUT_SECRET_HERE';
const COLS = ['time','form','name','email','phone','nationality','interest','budget','purpose','message','language','page','consent','details'];

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    if (body.secret !== SECRET) return out({ ok: false, error: 'forbidden' });
    const r = body.row || {};
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    let check = r.quality || '';
    const repeat = findRepeat(sheet, r.email, r.phone);
    if (repeat) check = (check && check !== 'Looks OK' ? check + '; ' : 'Check: ') + 'repeat of row ' + repeat;
    sheet.appendRow(COLS.map((c) => r[c] || '').concat(['New', check]));
    return out({ ok: true });
  } catch (err) {
    return out({ ok: false, error: String(err) });
  }
}
// Row number of an earlier lead with the same email or phone (columns D and E), or 0
function findRepeat(sheet, email, phone) {
  const last = sheet.getLastRow();
  if (last < 2) return 0;
  const em = String(email || '').toLowerCase().trim();
  const ph = String(phone || '').replace(/\D/g, '');
  const vals = sheet.getRange(2, 4, last - 1, 2).getValues();
  for (let i = vals.length - 1; i >= 0; i--) {
    const e2 = String(vals[i][0] || '').toLowerCase().trim(), p2 = String(vals[i][1] || '').replace(/\D/g, '');
    if ((em && e2 === em) || (ph.length >= 8 && p2.slice(-9) === ph.slice(-9))) return i + 2;
  }
  return 0;
}
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
