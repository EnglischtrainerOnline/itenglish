# Rangliste einrichten (einmalig, etwa 5 Minuten)

Die Rangliste braucht einen kleinen Speicher, den alle Geräte erreichen. Das ist eine Google-Tabelle des Trainers mit einem kurzen Skript.

1. Neue Google-Tabelle anlegen, Name zum Beispiel „Rangliste IT English Gateway“. Nicht freigeben.
2. Erweiterungen > Apps Script. Den Inhalt von `Code.gs` ganz einfügen (alten Text ersetzen) und speichern.
3. Oben die Funktion `einrichten` wählen, „Ausführen“, Berechtigung bestätigen. Das Skript darf nur diese eine Tabelle bearbeiten.
4. Bereitstellen > Neue Bereitstellung > Typ „Web-App“. Ausführen als: Ich. Zugriff: Jeder. Bereitstellen und die Adresse kopieren (endet mit `/exec`).
5. Die Adresse in `rangliste.js` bei `var SERVER=""` eintragen. Ab dann ist die Rangliste für alle sichtbar. Leer lassen = ausgeschaltet.

Später `Code.gs` ändern: im Apps-Script-Editor einfügen, dann Bereitstellen > Bereitstellungen verwalten > Bearbeiten > Neue Version. Die Adresse bleibt gleich.

**Für den Trainer in der Tabelle:** x in „Ausblenden“ blendet einen Namen aus, Zeile löschen entfernt ihn ganz.

**Test ohne Google:** `node tools/rangliste/test_server.mjs`

**Grenze:** Die Punkte entstehen im Browser. Wer sich auskennt, kann schummeln. Es gibt ein Tagesmaximum (5.000), für Noten ist die Rangliste nicht geeignet.
