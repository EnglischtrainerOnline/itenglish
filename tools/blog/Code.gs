/* Blog des IT English Learning Gateway: öffentliche Liste der selbst erstellten Beiträge.
   Gespeichert wird nur der Code eines Beitrags (Rubrik, Thema, vier feste Zeichen) und der Tag, nichts über die Person.
   Jeder Beitrag nur einmal: zu jedem Thema nimmt die Liste genau einen Eintrag an, nicht nur einen pro Tag.
   Einrichten (einmal, etwa 3 Minuten):
     1. Neue Google-Tabelle anlegen, Name z. B. "Blog IT English Gateway". Erweiterungen > Apps Script.
     2. Den ganzen Inhalt dieser Datei einfügen (alles andere löschen), speichern.
     3. Bereitstellen > Neue Bereitstellung > Typ "Web-App"; Ausführen als: Ich; Zugriff: Jeder. Bereitstellen und den Zugriff erlauben.
     4. Die Adresse der Web-App (endet auf /exec) in blog/gen/gen.js bei var SERVER="" eintragen und veröffentlichen.
   Ändern: Datei hier neu einfügen, Bereitstellen > Bereitstellungen verwalten > Stift > Neue Version. Die Adresse bleibt gleich.
   Moderation in der Tabelle: x in Spalte "Ausblenden" blendet einen Beitrag aus, Zeile löschen entfernt ihn.
   Ausschalten: SERVER in gen.js wieder leeren. */
var MAXDAY = 40;     // höchstens so viele neue Beiträge pro Tag, gegen Überflutung
var KEEP = 3000;     // ältere Zeilen werden gelöscht (mehr Zeilen, als es Themen gibt: so bleibt jedes Thema nur einmal in der Liste)
var RE = /^(t-[a-z0-9-]{2,12}-[ceh]\d{1,3}|g-\d{1,3}|r-[a-z0-9-]{2,70}|w-[a-z0-9-]{2,70})-[a-z0-9]{4}$/;

function out(o) { return ContentService.createTextOutput(JSON.stringify(o)).setMimeType(ContentService.MimeType.JSON); }
function sheet() {
  var ss = SpreadsheetApp.getActiveSpreadsheet(), s = ss.getSheetByName("Beiträge") || ss.insertSheet("Beiträge");
  if (s.getLastRow() === 0) { s.appendRow(["Code", "Tag", "Ausblenden"]); s.getRange("A:C").setNumberFormat("@"); }
  return s;
}
function day(v) { return v instanceof Date ? Utilities.formatDate(v, "Europe/Vienna", "yyyy-MM-dd") : String(v).slice(0, 10); }
function doGet() {
  var rows = sheet().getDataRange().getValues(), l = [];
  for (var i = rows.length - 1; i >= 1 && l.length < 300; i--) if (!String(rows[i][2]).trim() && RE.test(String(rows[i][0]))) l.push([String(rows[i][0]), day(rows[i][1])]);
  return out({ ok: true, list: l });
}
function doPost(e) {
  var d = {}; try { d = JSON.parse(e.postData.contents); } catch (x) {}
  var c = String(d.c || "");
  if (d.a !== "add" || !RE.test(c)) return out({ ok: false, why: "code" });
  var lock = LockService.getScriptLock(); lock.waitLock(20000);
  try {
    var s = sheet(), rows = s.getDataRange().getValues(), today = Utilities.formatDate(new Date(), "Europe/Vienna", "yyyy-MM-dd"), n = 0, topic = c.replace(/-[a-z0-9]{4}$/, "");
    for (var i = 1; i < rows.length; i++) {
      var r = String(rows[i][0]);
      if (r === c || r.replace(/-[a-z0-9]{4}$/, "") === topic) return out({ ok: true, dup: true });   // jedes Thema nur einmal, egal an welchem Tag
      if (day(rows[i][1]) === today) n++;
    }
    if (n >= MAXDAY) return out({ ok: false, why: "limit" });
    s.appendRow([c, today, ""]);
    if (s.getLastRow() > KEEP + 1) s.deleteRows(2, s.getLastRow() - KEEP - 1);
    return out({ ok: true });
  } finally { lock.releaseLock(); }
}
