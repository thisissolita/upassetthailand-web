// UP Asset Thailand – website leads receiver.
// Paste into the Google Sheet "UP Asset Thailand – Website leads":
// Extensions > Apps Script, replace everything, Save, then Deploy > New deployment >
// type Web app, Execute as: Me, Who has access: Anyone. Copy the Web app URL.
const SECRET = 'PUT_SECRET_HERE';
const COLS = ['time','form','name','email','phone','nationality','interest','budget','purpose','message','language','page','consent','details'];

function doPost(e) {
  try {
    const body = JSON.parse(e.postData.contents);
    if (body.secret !== SECRET) return out({ ok: false, error: 'forbidden' });
    const r = body.row || {};
    const sheet = SpreadsheetApp.getActiveSpreadsheet().getSheets()[0];
    sheet.appendRow(COLS.map((c) => r[c] || '').concat(['New']));
    return out({ ok: true });
  } catch (err) {
    return out({ ok: false, error: String(err) });
  }
}
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
