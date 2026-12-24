/* Discord-Verbindung für alle Seiten des IT English Gateway. Nur diese Datei ändern (oder den Workflow "Discord: Server einrichten" laufen lassen).
   invite = dauerhafter Einladungslink, z. B. "https://discord.gg/abc123". Solange er leer ist, sehen Studierende nirgends etwas von Discord.
   guild  = Server-ID (für das Fenster "Wer ist online?" und die direkten Kanal-Links), ch = Kanal-IDs, daily = tägliche Aufgabe läuft.
   name   = Name des Servers, widget = true, sobald das Server-Widget in Discord eingeschaltet ist.
   temp   = befristeter Einladungslink, gilt bis zum Tag "until" (Jahr-Monat-Tag); danach nimmt das Gateway wieder invite.
   home   = ID des Kanals, der als Treffpunkt dient (Direktlink für Mitglieder), solange es keine eigenen Lernkanäle gibt; homeName = sein Name.
   Solange ch leer ist, zeigt das Gateway keine Kanalnamen, sondern nur den Knopf zum Server. */
window.GWDC={
  "invite": "https://discord.gg/raqv2H7hm8",
  "temp": "https://discord.gg/VjEDK5Nxy",
  "until": "2027-01-22",
  "name": "VIRTLANTIS",
  "guild": "1219253414030999672",
  "home": "1322757672226914304",
  "homeName": "lets-chat",
  "widget": false,
  "daily": false,
  "ch": {}
};
