/**
 * Euro Duo Kalem — inquiries webhook (Google Apps Script, bound to the
 * "EDK-upiti" Sheet). `/api/sendEmail` POSTs one JSON body per inquiry that
 * was successfully emailed; this script adds it as a row.
 *
 * This file is the source of truth: edit it here, then paste it into the
 * Sheet (Extensions → Apps Script) and publish a new VERSION of the existing
 * deployment (Deploy → Manage deployments → ✏️ → Version: New version →
 * Deploy). A "New deployment" would get a new URL and the site would keep
 * calling the old one.
 *
 * Every visitor-typed value is written as plain text. A phone number like
 * "+7 912…" used to be read by Sheets as a formula and show as #ERROR!, and a
 * name starting with "=" would have run as one.
 */

// Keep the value your current script already has. It must match
// SHEETS_WEBHOOK_SECRET in Vercel and .env.local.
const SECRET = 'PASTE_THE_EXISTING_SECRET_HERE';

const SHEET_NAME = 'Upiti';

const HEADERS = [
  'Datum', 'Prioritet', 'Zemlja', 'Količina', 'Ime i prezime', 'Email',
  'Telefon', 'Poruka', 'Izvor', 'Jezik', 'Status', 'Beleška',
];

const STATUSES = ['Novo', 'Odgovoreno', 'Ponuda poslata', 'Dogovoreno', 'Odustao'];

const COL = Object.fromEntries(HEADERS.map((h, i) => [h, i + 1]));

function doPost(e) {
  let data;
  try {
    data = JSON.parse(e.postData.contents);
  } catch (err) {
    return json({ ok: false, error: 'bad_json' });
  }
  if (data.secret !== SECRET) return json({ ok: false, error: 'unauthorized' });

  const lock = LockService.getScriptLock();
  lock.waitLock(10000);
  try {
    const sheet = getSheet();
    // Newest inquiry on top, right under the header.
    sheet.insertRowAfter(1);
    const row = sheet.getRange(2, 1, 1, HEADERS.length);
    row.setNumberFormat('@');
    // Rich-text values are stored exactly as given: never parsed as a formula
    // ("=…", "+7 912…") or a number. Plain setValues on a text-formatted cell
    // is not a guarantee of that.
    row.setRichTextValues([[
      '',
      text(data.priority),
      text(data.country),
      text(data.quantity),
      text(data.name),
      text(data.email),
      text(data.phone),
      // `messageText` is the clean message; older site versions only send
      // `message`, with the priority tag on its first line.
      text(data.messageText !== undefined ? data.messageText : data.message),
      text(data.source),
      text(data.lang),
      'Novo',
      '',
    ].map(literal)]);
    sheet.getRange(2, COL['Datum']).setNumberFormat('dd.mm.yyyy hh:mm').setValue(new Date());
    // A row inserted under the header inherits the header's look; undo that,
    // and give it the Status dropdown (validation does not follow an insert
    // at the top edge of its range).
    sheet.getRange(2, 1, 1, HEADERS.length).setFontWeight('normal').setBackground(null).setFontColor('#000000');
    sheet.getRange(2, COL['Status']).setDataValidation(statusRule());
  } finally {
    lock.releaseLock();
  }
  return json({ ok: true });
}

/**
 * Run ONCE by hand (select `setup` above → Run): creates the "Upiti" tab with
 * headers, column widths, the Status dropdown and the priority/status colours,
 * and copies the rows from the old first tab into the new layout. Safe to run
 * again: it only copies old rows if "Upiti" is still empty.
 */
function setup() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  const sheet = getSheet();

  sheet.getRange(1, 1, 1, HEADERS.length)
    .setValues([HEADERS])
    .setFontWeight('bold')
    .setBackground('#0E3A27')
    .setFontColor('#FFFFFF');
  sheet.setFrozenRows(1);

  const widths = { 'Datum': 130, 'Prioritet': 80, 'Zemlja': 130, 'Količina': 130,
    'Ime i prezime': 170, 'Email': 220, 'Telefon': 150, 'Poruka': 420,
    'Izvor': 150, 'Jezik': 60, 'Status': 130, 'Beleška': 260 };
  Object.keys(widths).forEach((h) => sheet.setColumnWidth(COL[h], widths[h]));
  sheet.getRange(2, COL['Poruka'], sheet.getMaxRows() - 1, 1).setWrap(true);
  sheet.getRange(2, 1, sheet.getMaxRows() - 1, HEADERS.length).setVerticalAlignment('top');

  // Status dropdown on the whole column (below the header).
  sheet.getRange(2, COL['Status'], sheet.getMaxRows() - 1, 1).setDataValidation(statusRule());

  // Colours: priority A/B/C and the status of each inquiry. Whole columns from
  // row 1, so rows inserted under the header are covered; the header text
  // itself never matches.
  const p = sheet.getRange(1, COL['Prioritet'], sheet.getMaxRows(), 1);
  const s = sheet.getRange(1, COL['Status'], sheet.getMaxRows(), 1);
  const rule = (range, value, bg, fg) =>
    SpreadsheetApp.newConditionalFormatRule().whenTextEqualTo(value)
      .setBackground(bg).setFontColor(fg).setRanges([range]).build();
  sheet.setConditionalFormatRules([
    rule(p, 'A', '#D9EAD3', '#0E3A27'),
    rule(p, 'B', '#FFF2CC', '#7F6000'),
    rule(p, 'C', '#EEEEEE', '#555555'),
    rule(s, 'Novo', '#FCE5CD', '#AA5806'),
    rule(s, 'Odgovoreno', '#CFE2F3', '#1C4587'),
    rule(s, 'Ponuda poslata', '#D9D2E9', '#351C75'),
    rule(s, 'Dogovoreno', '#D9EAD3', '#0E3A27'),
    rule(s, 'Odustao', '#EEEEEE', '#666666'),
  ]);

  // Copy the rows from the old layout (Timestamp, Name, Email, Phone, Message).
  // getSheet() may just have created "Upiti" as the first tab, so look the
  // old one up by name, not by position.
  const old = ss.getSheets().find((sh) => sh.getName() !== SHEET_NAME && !/arhiva/i.test(sh.getName()));
  if (old && sheet.getLastRow() === 1 && old.getLastRow() > 1) {
    const rows = old.getRange(2, 1, old.getLastRow() - 1, 5).getDisplayValues();
    const moved = rows.reverse().map(([ts, name, email, phone, message]) => {
      // Old messages carried the tag "[A] Uzbekistan · 20.000–50.000" on line 1.
      const m = String(message).match(/^\[([ABC])\] (.+?) · (.+)\n([\s\S]*)$/);
      return [
        ts,
        m ? m[1] : '',
        m ? m[2] : '',
        m ? m[3] : '',
        name, email,
        phone === '#ERROR!' ? '(vidi email)' : phone,
        m ? m[4] : message,
        '', '', '', 'Prebačeno iz starog lista',
      ];
    });
    sheet.getRange(2, 1, moved.length, HEADERS.length)
      .setNumberFormat('@')
      .setRichTextValues(moved.map((r) => r.map(literal)));
    old.setName('Stari upiti (arhiva)');
  }

  ss.setActiveSheet(sheet);
  ss.moveActiveSheet(1);
}

function statusRule() {
  return SpreadsheetApp.newDataValidation().requireValueInList(STATUSES, true).setAllowInvalid(false).build();
}

function getSheet() {
  const ss = SpreadsheetApp.getActiveSpreadsheet();
  return ss.getSheetByName(SHEET_NAME) || ss.insertSheet(SHEET_NAME, 0);
}

function text(v) {
  return v === undefined || v === null ? '' : String(v).slice(0, 5000);
}

function literal(v) {
  return SpreadsheetApp.newRichTextValue().setText(String(v)).build();
}

function json(obj) {
  return ContentService.createTextOutput(JSON.stringify(obj)).setMimeType(ContentService.MimeType.JSON);
}
