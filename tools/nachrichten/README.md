# Gruppennachrichten einrichten (einmalig, etwa 10 bis 15 Minuten)

Seite im Gateway: `gateway/#nachricht`, für den Trainer `gateway/#nachricht?trainer`.
Kopieren und Einfügen geht ohne Einrichtung. Für das **direkte Senden** braucht es drei Dinge. Codes und Webhook nie in die Website, in GitHub oder in einen Chat schreiben.

## 1. Discord: Webhook anlegen
Im gewünschten Kanal: Zahnrad (Kanal bearbeiten) > Integrationen > Webhooks > Neuer Webhook > Webhook-URL kopieren. Wer diese Adresse kennt, kann in den Kanal schreiben.

## 2. Google: kleiner Server
1. https://script.google.com > Neues Projekt, Name „Gruppennachrichten IT English Gateway“. Den Inhalt von `Code.gs` ganz einfügen und speichern.
2. Oben die Funktion `einrichten` wählen > Ausführen > Berechtigung bestätigen. Im Protokoll stehen `TRAINER_CODE` und `SL_SCHLUESSEL`.
3. Projekteinstellungen (Zahnrad) > Skripteigenschaften > bei `DISCORD_WEBHOOK` die Webhook-URL eintragen und speichern.
4. Bereitstellen > Neue Bereitstellung > Web-App. Ausführen als: Ich. Zugriff: Jeder. Die Adresse kopieren (endet mit `/exec`).
5. Die Adresse in `gateway/nachricht.js` bei `var SERVER=""` eintragen. Sie ist nicht geheim.

## 3. Virtlantis: der Gruppenbote
1. Ein Objekt auf eigenem Land erstellen (Skripte müssen dort erlaubt sein) und `gruppenbote.lsl` als neues Skript hineinlegen.
2. Oben `SERVER` (Adresse mit `/exec`) und `SECRET` (`SL_SCHLUESSEL`) eintragen, speichern.
3. Das Objekt nicht weitergeben und niemandem Bearbeitungsrechte geben: Im Skript steht der Schlüssel.

Die Gruppe berührt das Objekt einmal und wählt „Subscribe“. Danach kommen Nachrichten als Sofortnachricht an, überall in der virtuellen Welt. Der Besitzer kann auch dort schreiben: `/7 Hello everyone!` geht an Discord und an alle Empfänger.

**Warum nicht in den Gruppenchat?** Ein Skript in der virtuellen Welt kann nicht in den Gruppenchat schreiben. Das geht nur von Hand oder mit einem bezahlten Bot-Dienst mit eigenem Avatar.

## Gut zu wissen
- Höchstens 900 Byte je Nachricht (die virtuelle Welt kürzt bei 1.023), 40 Nachrichten pro Stunde. @everyone löst nichts aus.
- Der Gruppenbote schaut alle 30 Sekunden nach und braucht 2 Sekunden je Empfänger. Was älter als 6 Stunden ist, liefert er nicht mehr nach.
- Code in falschen Händen: Funktion `neueCodes` ausführen, dann `SECRET` im Objekt und den Code auf der Seite erneuern. Webhook in falschen Händen: in Discord löschen und neu anlegen.
- `Code.gs` geändert: im Editor einfügen, Bereitstellen > Bereitstellungen verwalten > Bearbeiten > Neue Version.
- Test ohne Google: `node tools/nachrichten/test_server.mjs`
