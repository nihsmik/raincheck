/**
 * Raincheck → Google Sheets lead collector.
 *
 * Setup
 * 1. Create a Google Sheet. Rename the first tab to "leads".
 * 2. Extensions → Apps Script. Replace the default code with this file.
 * 3. Deploy → New deployment → Type: Web app
 *      Execute as: Me
 *      Who has access: Anyone
 * 4. Copy the web app URL into .env as VITE_SHEETS_ENDPOINT (and into
 *    Netlify → Site settings → Environment variables), then redeploy the site.
 *
 * The frontend POSTs form-encoded fields with mode: "no-cors", so the browser
 * never reads the response. The row still gets appended.
 */

var SHEET_NAME = 'leads'
var HEADERS = ['timestamp', 'email', 'source', 'path', 'context', 'referrer', 'utm', 'language', 'screen', 'userAgent']

function getSheet_() {
  var ss = SpreadsheetApp.getActiveSpreadsheet()
  var sheet = ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME)
  if (sheet.getLastRow() === 0) {
    sheet.appendRow(HEADERS)
    sheet.getRange(1, 1, 1, HEADERS.length).setFontWeight('bold')
    sheet.setFrozenRows(1)
  }
  return sheet
}

function doPost(e) {
  try {
    var p = (e && e.parameter) || {}
    // Also accept a JSON body, in case the client sends one.
    if ((!p.email || p.email === '') && e && e.postData && e.postData.contents) {
      try { p = JSON.parse(e.postData.contents) } catch (err) { /* keep form params */ }
    }
    var email = String(p.email || '').trim().toLowerCase()
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
      return json_({ ok: false, error: 'invalid email' })
    }
    var row = HEADERS.map(function (h) {
      if (h === 'timestamp') return p.timestamp || new Date().toISOString()
      if (h === 'email') return email
      return p[h] || ''
    })
    var lock = LockService.getScriptLock()
    lock.waitLock(5000)
    getSheet_().appendRow(row)
    lock.releaseLock()
    return json_({ ok: true })
  } catch (err) {
    return json_({ ok: false, error: String(err) })
  }
}

function doGet() {
  // Handy health check: open the web app URL in a browser.
  var sheet = getSheet_()
  return json_({ ok: true, leads: Math.max(0, sheet.getLastRow() - 1) })
}

function json_(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON)
}
