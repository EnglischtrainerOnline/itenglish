/**
 * @OnlyCurrentDoc
 */
/* Blog des IT English Learning Gateway: öffentliche Liste der selbst erstellten Beiträge.
   Gespeichert wird nur der Code eines Beitrags (Rubrik, Thema, vier feste Zeichen) und der Tag, nichts über die Person.
   Jeder Beitrag nur einmal: zu jedem Thema nimmt die Liste genau einen Eintrag an, nicht nur einen pro Tag.
   Einrichten (einmal, etwa 3 Minuten):
     1. Neue Google-Tabelle anlegen, Name z. B. "Blog IT English Gateway". Erweiterungen > Apps Script.
     2. Den ganzen Inhalt dieser Datei einfügen (alles andere löschen), speichern.
     3. Bereitstellen > Neue Bereitstellung > Typ "Web-App"; Ausführen als: Ich; Zugriff: Jeder. Bereitstellen und den Zugriff erlauben.
     4. Die Adresse der Web-App (endet auf /exec) in blog/gen/gen.js bei var SERVER="" eintragen und veröffentlichen.
   Jeder Beitrag, den jemand im Gateway erstellt (Zufall oder Auswahl), kommt von allein hierher (Wunsch von Kip, 02.01.2027).
   Ändern: Datei hier neu einfügen, Bereitstellen > Bereitstellungen verwalten > Stift > Neue Version. Die Adresse bleibt gleich.
   Moderation in der Tabelle: x in Spalte "Ausblenden" blendet einen Beitrag aus, Zeile löschen entfernt ihn.
   Ausschalten: SERVER in gen.js wieder leeren. */
var MAXDAY = 1500;   // höchstens so viele neue Beiträge pro Tag, gegen Überflutung
var MAX = 3000;      // mehr Zeilen nimmt die Liste nicht an (es gibt rund 1.700 Themen)
var RE = /^(t-[a-z0-9-]{2,12}-[ceh]\d{1,3}|g-\d{1,3}|r-[a-z0-9-]{2,70}|w-[a-z0-9-]{2,70})-[a-z0-9]{4}$/;

function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function sheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), s = ss.getSheetByName("Beiträge") || ss.insertSheet("Beiträge");
  if (s.getLastRow() === 0) { s.appendRow(["Code", "Tag", "Ausblenden"]); s.getRange("A:C").setNumberFormat("@"); }
  return s;
}
function day(v) { return v instanceof Date ? Utilities.formatDate(v, "Europe/Vienna", "yyyy-MM-dd") : String(v).slice(0, 10); }
function topic(c) { return String(c).replace(/-[a-z0-9]{4}$/, ""); }
function doGet() {
  var rows = sheet().getDataRange().getValues(), l = [];
  for (var i = rows.length - 1; i >= 1; i--) if (!String(rows[i][2]).trim() && RE.test(String(rows[i][0]))) l.push([String(rows[i][0]), day(rows[i][1])]);
  return out({ ok: true, list: l });
}
/* Anfrage {a:"add", l:[Codes]}, höchstens 200. Antwort {ok, done:[Codes, die jetzt in der Liste stehen]}; was fehlt, schickt der Browser später noch einmal. */
function doPost(e) {
  var d = {}; try { d = JSON.parse(e.postData.contents) || {}; } catch (x) {}
  if (d.a !== "add" || !Array.isArray(d.l)) return out({ ok: false, why: "code" });
  var l = d.l.slice(0, 200).map(String).filter(function (c) { return RE.test(c); });
  if (!l.length) return out({ ok: false, why: "code" });
  var lock = LockService.getScriptLock(); if (!lock.tryLock(25000)) return out({ ok: false, why: "busy" });
  try {
    var s = sheet(), rows = s.getDataRange().getValues(), today = Utilities.formatDate(new Date(), "Europe/Vienna", "yyyy-MM-dd"), n = 0, have = {}, neu = [], done = [], i;
    for (i = 1; i < rows.length; i++) { have[topic(rows[i][0])] = 1; if (day(rows[i][1]) === today) n++; }
    l.forEach(function (c) {
      var t = topic(c);
      if (!have[t]) { if (n >= MAXDAY || rows.length - 1 + neu.length >= MAX) return; have[t] = 1; n++; neu.push([c, today, ""]); }   // jedes Thema nur einmal
      done.push(c);
    });
    if (neu.length) { s.getRange(s.getLastRow() + 1, 1, neu.length, 3).setNumberFormat("@").setValues(neu); SpreadsheetApp.flush(); }
    return out({ ok: true, done: done });
  } finally { lock.releaseLock(); }
}
