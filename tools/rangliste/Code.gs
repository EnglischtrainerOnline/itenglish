/**
 * Rangliste des IT English Learning Gateway: der kleine Server dazu.
 * Läuft als Web-App in der Google-Tabelle des Trainers (Erweiterungen > Apps Script). Anleitung: README.md in diesem Ordner.
 * Gespeichert werden nur: Fantasiename (aus festen Wortlisten), Punkte, stärkstes Werkzeug, Datum. Keine E-Mail, keine IP-Adresse.
 *
 * Für den Trainer, direkt in der Tabelle:
 *   - Spalte „Ausblenden“ im Blatt „Spieler“: ein x blendet einen Namen überall aus.
 *   - Eine ganze Zeile löschen = dieser Name ist weg und wieder frei.
 *   - Höchstens zehn Sekunden später steht es so auch im Gateway.
 * @OnlyCurrentDoc
 */
var ZONE = 'Europe/Vienna', DAY_MAX = 5000, KEEP_DAYS = 180, MAX_PLAYERS = 3000, JOINS_PER_HOUR = 150, TOP = 50, FRESH = 10;
var HEAD = {
  Spieler: ['Name', 'Ausblenden', 'Gesamt', 'Woche ab', 'Punkte Woche', 'Stark in', 'Zuletzt', 'Schlüssel', 'Geräte', 'Tag', 'Punkte Tag', 'Dabei seit'],
  Rekorde: ['Spiel', 'Name', 'Punkte', 'Datum'],
  Wochensieger: ['Woche ab', 'Platz', 'Name', 'Punkte']
};
var NUM = { Spieler: [3, 5, 11], Rekorde: [3], Wochensieger: [2, 4] };
var N = 0, HIDE = 1, SUM = 2, WEEK = 3, WPTS = 4, TOOL = 5, LAST = 6, KEY = 7, DEV = 8, DAY = 9, DPTS = 10, SINCE = 11;
/* Nur Fantasienamen: erster Teil + zweiter Teil + Zahl von 2 bis 99, falls nötig. Dieselben Listen stehen in rangliste.js (A und Z); test_server.mjs vergleicht sie. */
var A = 'Bit Byte Cache Chip Cloud Code Cyber Daten Funk Giga Hyper Kabel Kernel Krypto Laser Logik Matrix Mega Modem Nano Neon Ping Pixel Plasma Proxy Quanten Retro Robo Router Script Server Signal Socket Switch Tera Token Turbo Vektor'.split(' ');
var Z = 'Adler Biber Dachs Delfin Drache Einhorn Eule Falke Fuchs Gecko Greif Hai Igel Koala Kobold Komet Krake Lama Luchs Marder Ninja Orakel Otter Panda Phönix Pilot Pinguin Pirat Puma Rabe Ritter Robbe Tiger Titan Uhu Wal Wolf Yeti Zebra'.split(' ');

function doGet() { return out(guard(function () { return top_(); })); }
function doPost(e) {
  return out(guard(function () {
    var q; try { q = JSON.parse(e.postData.contents); } catch (x) { return { err: 'format' }; }
    if (!q || typeof q !== 'object') return { err: 'format' };
    var f = { join: join_, sync: sync_, name: rename_, leave: leave_ }[q.a], a;
    if (!f) return { err: 'format' };
    /* Nur das Schreiben ist gesperrt. Die Rangliste (a.top) wird erst danach berechnet und kommt meist aus dem Zwischenspeicher, sonst staut es sich in einer Klasse. */
    var lock = LockService.getScriptLock();
    if (!lock.tryLock(25000)) return { err: 'busy' };
    try { a = f(q); SpreadsheetApp.flush(); } finally { lock.releaseLock(); }
    if (a.top) a.top = top_();
    return a;
  }));
}
function guard(f) { try { return f(); } catch (x) { console.error(x && x.stack || x); return { err: 'server' }; } }
function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }

/* ---------- Tabelle ---------- */
function sheet_(name) {
  var b = SpreadsheetApp.getActiveSpreadsheet(), s = b.getSheetByName(name);
  if (!s) {
    s = b.insertSheet(name);
    s.getRange(1, 1, s.getMaxRows(), HEAD[name].length).setNumberFormat('@');
    NUM[name].forEach(function (c) { s.getRange(1, c, s.getMaxRows(), 1).setNumberFormat('0'); });
    s.getRange(1, 1, 1, HEAD[name].length).setValues([HEAD[name]]).setFontWeight('bold');
    s.setFrozenRows(1);
  }
  return s;
}
function rows_(name) { return sheet_(name).getDataRange().getValues().slice(1); }
function put_(name, i, row) {
  var s = sheet_(name), add = i >= s.getLastRow() - 1;
  if (add && i + 2 > s.getMaxRows()) s.insertRowsAfter(s.getMaxRows(), 50);
  var r = s.getRange(i + 2, 1, 1, row.length);
  if (add) r.setNumberFormats([row.map(function (_, c) { return NUM[name].indexOf(c + 1) > -1 ? '0' : '@'; })]);
  r.setValues([row]);
}
/* Falls jemand die Zelle von Hand geändert hat, steht dort vielleicht ein Datum statt Text */
function str(v) { return v instanceof Date ? day_(v) : String(v == null ? '' : v); }
function day_(d) { return Utilities.formatDate(d, ZONE, 'yyyy-MM-dd'); }
function today_() { return day_(new Date()); }
/* Montag der laufenden Woche */
function week_() { var p = today_().split('-'), d = new Date(Date.UTC(+p[0], p[1] - 1, +p[2])); d.setUTCDate(d.getUTCDate() - (d.getUTCDay() + 6) % 7); return d.toISOString().slice(0, 10); }
function hash_(k) { return Utilities.base64Encode(Utilities.computeDigest(Utilities.DigestAlgorithm.SHA_256, String(k), Utilities.Charset.UTF_8)); }
function low(n) { return str(n).toLowerCase(); }
function dirty_() { CacheService.getScriptCache().remove('top'); }

/* ---------- Namen: nur zusammengesetzte Fantasienamen, niemals frei getippter Text ---------- */
function name_(n) {
  n = String(n || '').normalize('NFC');
  var m = /^([A-Z][a-z]+)([A-Z][a-zö]+?)([2-9]|[1-9][0-9])?$/.exec(n);
  return m && A.indexOf(m[1]) > -1 && Z.indexOf(m[2]) > -1 ? { n: n } : { err: 'name' };
}
function find_(R, q) { var h = hash_(q.k || '-'); for (var i = 0; i < R.length; i++) if (str(R[i][KEY]) === h) return i; return -1; }

/* ---------- Neue Woche: Sieger der letzten Woche festhalten, Zeilen ohne Punkte seit 180 Tagen löschen ---------- */
function roll_() {
  var P = PropertiesService.getScriptProperties(), w = week_(), o = P.getProperty('week');
  if (o === w) return;
  if (o) {
    var R = rows_('Spieler'), W = sheet_('Wochensieger'), n = W.getLastRow() - 1;
    R.filter(function (r) { return !str(r[HIDE]) && str(r[WEEK]) === o && +r[WPTS] > 0; })
      .sort(function (a, b) { return b[WPTS] - a[WPTS]; }).slice(0, 3)
      .forEach(function (r, i) { put_('Wochensieger', n + i, [o, i + 1, str(r[N]), +r[WPTS]]); });
    var old = day_(new Date(Date.now() - KEEP_DAYS * 864e5)), gone = [];
    for (var i = R.length - 1; i >= 0; i--) if (str(R[i][LAST]) < old) { gone.push(R[i]); sheet_('Spieler').deleteRow(i + 2); }
    gone.forEach(function (r) { forget_(low(r[N])); });
  }
  P.setProperty('week', w); dirty_();
}
function forget_(n) { ['Rekorde', 'Wochensieger'].forEach(function (s) { var c = HEAD[s].indexOf('Name'), R = rows_(s); for (var i = R.length - 1; i >= 0; i--) if (low(R[i][c]) === n) sheet_(s).deleteRow(i + 2); }); }

/* ---------- Anfragen ---------- */
function join_(q) {
  var v = name_(q.n); if (v.err) return v;
  roll_();
  var C = CacheService.getScriptCache(), j = +C.get('joins') || 0; if (j >= JOINS_PER_HOUR) return { err: 'busy' };
  var R = rows_('Spieler'); if (R.length >= MAX_PLAYERS) return { err: 'full' };
  if (R.some(function (r) { return low(r[N]) === low(v.n); })) return { err: 'taken' };
  var k = Utilities.getUuid(), t = today_();
  put_('Spieler', R.length, [v.n, '', 0, week_(), 0, '', t, hash_(k), '{}', t, 0, t]);
  C.put('joins', String(j + 1), 3600); dirty_();
  return { ok: 1, n: v.n, k: k, top: 1 };
}
/* d = Gerät, c = alle Punkte, die dieses Gerät bisher gesammelt hat. Der Server zählt nur den Zuwachs: Doppelt gesendet zählt nicht doppelt. */
function sync_(q) {
  roll_();
  var R = rows_('Spieler'), i = find_(R, q); if (i < 0) return { err: 'gone' };
  var r = R[i], t = today_(), w = week_(), d = String(q.d || ''), c = Math.floor(+q.c), D; if (!/^[a-z0-9]{6,12}$/.test(d) || !(c >= 0 && c < 1e8)) return { err: 'format' };
  try { D = JSON.parse(str(r[DEV])) || {}; } catch (x) { D = {}; }
  if (D[d] === undefined && Object.keys(D).length >= 12) return { err: 'full' };
  if (str(r[DAY]) !== t) { r[DAY] = t; r[DPTS] = 0; }
  if (str(r[WEEK]) !== w) { r[WEEK] = w; r[WPTS] = 0; }
  var up = Math.min(Math.max(0, c - (+D[d] || 0)), Math.max(0, DAY_MAX - (+r[DPTS] || 0)));
  D[d] = Math.max(c, +D[d] || 0);
  r[SUM] = (+r[SUM] || 0) + up; r[WPTS] = (+r[WPTS] || 0) + up; r[DPTS] = (+r[DPTS] || 0) + up; r[LAST] = t; r[DEV] = JSON.stringify(D);
  if (/^[a-z]{2,12}$/.test(q.t || '')) r[TOOL] = q.t;
  [N, HIDE, WEEK, TOOL, LAST, KEY, DEV, DAY, SINCE].forEach(function (x) { r[x] = str(r[x]); });
  put_('Spieler', i, r);
  if (!r[HIDE]) best_(q.r, r[N], t);
  return { ok: 1, n: r[N], sum: r[SUM], week: r[WPTS], full: r[DPTS] >= DAY_MAX ? 1 : 0, top: 1 };
}
/* Rekorde je Spiel: {golf: 1200} */
function best_(o, n, t) {
  if (!o || typeof o !== 'object' || !Object.keys(o).length) return;
  var R = rows_('Rekorde');
  Object.keys(o).slice(0, 12).forEach(function (g) {
    var p = Math.floor(+o[g]); if (!/^[a-z][a-z0-9-]{1,19}$/.test(g) || !(p > 0 && p < 1e6)) return;
    for (var i = 0; i < R.length; i++) if (str(R[i][0]) === g) break;
    if (i === R.length && R.length >= 150) return;
    if (i < R.length && +R[i][2] >= p) return;
    R[i] = [g, n, p, t]; put_('Rekorde', i, R[i]);
  });
}
function rename_(q) {
  var v = name_(q.n); if (v.err) return v;
  var R = rows_('Spieler'), i = find_(R, q); if (i < 0) return { err: 'gone' };
  if (R.some(function (r, j) { return j !== i && low(r[N]) === low(v.n); })) return { err: 'taken' };
  var old = low(R[i][N]); sheet_('Spieler').getRange(i + 2, 1).setValue(v.n);
  ['Rekorde', 'Wochensieger'].forEach(function (s) { var c = HEAD[s].indexOf('Name'); rows_(s).forEach(function (r, j) { if (low(r[c]) === old) sheet_(s).getRange(j + 2, c + 1).setValue(v.n); }); });
  dirty_(); return { ok: 1, n: v.n, top: 1 };
}
function leave_(q) {
  var R = rows_('Spieler'), i = find_(R, q); if (i < 0) return { ok: 1 };
  sheet_('Spieler').deleteRow(i + 2); forget_(low(R[i][N])); dirty_(); return { ok: 1 };
}

/* ---------- Was alle sehen ---------- */
function top_() {
  var C = CacheService.getScriptCache(), h = C.get('top'); if (h) return JSON.parse(h);
  var w = week_(), R = rows_('Spieler').filter(function (r) { return str(r[N]) && !str(r[HIDE]); }), ok = {};
  R.forEach(function (r) { ok[low(r[N])] = 1; });
  function list(c, f) { return R.filter(function (r) { return +r[c] > 0 && (!f || f(r)); }).sort(function (a, b) { return b[c] - a[c]; }).slice(0, TOP).map(function (r) { return [str(r[N]), +r[c], str(r[TOOL])]; }); }
  var W = rows_('Wochensieger').filter(function (r) { return ok[low(r[2])] && str(r[0]) < w; }), lw = W.reduce(function (a, r) { return str(r[0]) > a ? str(r[0]) : a; }, ''), rec = {};
  rows_('Rekorde').forEach(function (r) { if (ok[low(r[1])]) rec[str(r[0])] = [str(r[1]), +r[2]]; });
  var o = { ok: 1, w: w, week: list(WPTS, function (r) { return str(r[WEEK]) === w; }), all: list(SUM), n: R.length,
    last: { w: lw, l: W.filter(function (r) { return str(r[0]) === lw; }).sort(function (a, b) { return a[1] - b[1]; }).map(function (r) { return [str(r[2]), +r[3]]; }) }, rec: rec };
  var s = JSON.stringify(o); if (s.length < 95000) C.put('top', s, FRESH);
  return o;
}
/* Einmal von Hand starten (Knopf „Ausführen“): legt die drei Blätter an und fragt nach der Berechtigung. */
function einrichten() { Object.keys(HEAD).forEach(sheet_); PropertiesService.getScriptProperties().setProperty('week', week_()); }
