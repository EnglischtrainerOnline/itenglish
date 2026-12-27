# title: The Delayed Migration
# de: Die verschobene Migration
# cat: meet
# level: B1–B2
# lf: LF12b
# partner: Ms. Novak
# job: Betriebsleiterin, Großhandel
# role: Du leitest ein Projekt: Die Server einer Großhandelsfirma ziehen in die Cloud um. Der Umzug am Wochenende muss verschoben werden.
# goal: Überbringe die schlechte Nachricht klar und biete eine Lösung an.
# p: postpone the migration = die Migration verschieben
# p: apologize for the delay = sich für die Verzögerung entschuldigen
# p: find a serious error = einen schwerwiegenden Fehler finden
# p: restore a backup = eine Datensicherung wiederherstellen
# p: suggest a new date = einen neuen Termin vorschlagen
# p: keep the client informed = den Kunden auf dem Laufenden halten
VAR mood = 3
VAR blame = false
-> start

=== start ===
Ms. Novak: Good morning. So, are we ready for the weekend? I've told all my employees that the new system starts on Monday. #de: Guten Morgen. Also, sind wir bereit für das Wochenende? Ich habe allen Mitarbeitern gesagt, dass das neue System am Montag startet.
* [Good morning. Yes, well, more or less. There's a small thing, but it's not so bad. #q0 #f: Du versteckst das Problem. Sag eine schlechte Nachricht früh und klar.]
  Ms. Novak: A small thing? What does that mean? #de: Eine Kleinigkeit? Was bedeutet das?
  -> clear
* [Good morning. Unfortunately, I have bad news. We need to postpone the migration. #q2 #f: „Unfortunately“ bereitet vor, dann folgt sofort die klare Botschaft. Sehr professionell.]
  Ms. Novak: Postpone it? Why? What happened? #de: Verschieben? Warum? Was ist passiert?
  -> reason
* [We can't do it on the weekend. #q1 #f: Klar, aber sehr abrupt. „I'm afraid“ oder „Unfortunately“ macht die Nachricht weicher.]
  Ms. Novak: What? Just like that? Why not? #de: Was? Einfach so? Warum nicht?
  -> reason

=== clear ===
* [It means that the migration can't happen this weekend. I'm sorry. #q2 #f: Jetzt ist die Botschaft klar, und du entschuldigst dich. Gut korrigiert.]
  Ms. Novak: That's not a small thing. But thank you for telling me now. Why not? #de: Das ist keine Kleinigkeit. Aber danke, dass Sie es mir jetzt sagen. Warum nicht?
* [We have found some irritations in the test phase. #q1 #f: Falscher Freund: „irritations“ sind Reizungen, zum Beispiel der Haut. Hier passt „problems“ oder „errors“.]
  Ms. Novak: Irritations? You mean problems? So you can't start this weekend? #de: Reizungen? Sie meinen Probleme? Sie können also dieses Wochenende nicht starten?
* [I'd rather not talk about the details. Please ask my boss about them. #q0 #f: Du leitest das Projekt. Weich nicht aus, sondern erkläre die Lage selbst.]
  Ms. Novak: You are the project lead! I'm asking you. Can you start this weekend or not? #de: Sie sind die Projektleitung! Ich frage Sie. Können Sie dieses Wochenende starten oder nicht?
  NOTE: You say no. #de: Du sagst Nein.
- -> reason

=== reason ===
NOTE: Yesterday, your team tested the backup. Some orders were missing. #de: Gestern hat dein Team die Datensicherung getestet. Einige Aufträge fehlten.
* [It's not our fault. The supplier of the backup software made an error. #q0 #f: Schuld weitergeben wirkt schwach. Für die Kundin zählt, was passiert ist und was du jetzt tust.]
  ~ blame = true
  Ms. Novak: I don't care whose fault it is. You are my partner for this project. #de: Mir ist egal, wer schuld ist. Sie sind mein Partner für dieses Projekt.
* [Yesterday we have tested the backup, and there was missing something. #q1 #f: Bei „yesterday“ steht das Simple Past: „Yesterday we tested …“ Und: „something was missing“.]
  Ms. Novak: Something was missing? What exactly? #de: Etwas hat gefehlt? Was genau?
  NOTE: You explain that some orders were missing. #de: Du erklärst, dass einige Aufträge fehlten.
* [We tested the backup yesterday, and some of your orders were missing. #q2 #f: Eine klare Tatsache im Simple Past. „Your orders“ zeigt, warum es für die Kundin wichtig ist.]
  Ms. Novak: Missing orders? That would be a disaster for us. #de: Fehlende Aufträge? Das wäre eine Katastrophe für uns.
- -> impact

=== impact ===
Ms. Novak: Are our orders safe right now? #de: Sind unsere Aufträge im Moment sicher?
* [Yes. Your current system is running normally, and no data has been lost. #q2 #f: Die wichtigste Antwort zuerst: „Yes.“ Danach zwei beruhigende Fakten.]
  Ms. Novak: Okay. That's the most important thing. #de: Okay. Das ist das Wichtigste.
* [I think so. #q1 #f: „I think so“ klingt unsicher. Prüfe es und nenne Fakten, denn es geht um die Firma der Kundin.]
  Ms. Novak: You think so? I need to know that! #de: Sie glauben es? Ich muss das wissen!
  NOTE: You check it. The old system is running, and all orders are there. #de: Du prüfst es. Das alte System läuft, und alle Aufträge sind da.
* [That depends on the replication status of the storage nodes and on the snapshots. #q0 #f: Eine Ja-Nein-Frage braucht ein Ja oder Nein. Die Technik macht der Kundin nur Angst.]
  Ms. Novak: Is that a yes or a no? #de: Ist das ein Ja oder ein Nein?
  NOTE: You say yes. The old system is running normally. #de: Du sagst Ja. Das alte System läuft normal.
- -> options

=== options ===
Ms. Novak: So what do you suggest? #de: Was schlagen Sie also vor?
* [We can do nothing before we have found the error, so we'll just have to wait and see. #q0 #f: „We'll see“ ist kein Plan. Schlag mindestens einen konkreten nächsten Schritt vor.]
  Ms. Novak: "We'll see"? I have forty employees who are waiting for the new system! #de: „Mal sehen“? Ich habe vierzig Mitarbeiter, die auf das neue System warten!
  NOTE: You suggest the weekend in two weeks. #de: Du schlägst das Wochenende in zwei Wochen vor.
* [I suggest to move the migration two weeks. #q1 #f: Nach „suggest“ steht kein „to“: „I suggest moving the migration by two weeks.“]
  Ms. Novak: By two weeks? Hmm. Will it really be ready then? #de: Um zwei Wochen? Hm. Wird es dann wirklich fertig sein?
* [We could migrate in two weeks. We'd test the backup twice before that. #q2 #f: Neuer Termin plus Sicherheit. „We could“ klingt offen für die Meinung der Kundin.]
  Ms. Novak: Two tests? That sounds reasonable. #de: Zwei Tests? Das klingt vernünftig.
- -> staff

=== staff ===
Ms. Novak: And what do I tell my employees? #de: Und was sage ich meinen Mitarbeitern?
* [That's really your job, not mine, but I'd just say that it's late. #q0 #f: Die Kundin hat Arbeit wegen dir. Biete Unterstützung an, statt sie allein zu lassen.]
  Ms. Novak: My job? You caused this delay! #de: Meine Aufgabe? Sie haben diese Verzögerung verursacht!
* [I can write a short message for them. You'll have it in an hour. #q2 #f: Ein konkretes Angebot mit Zeitangabe. Damit nimmst du der Kundin Arbeit ab.]
  Ms. Novak: That would help me a lot. Thank you. #de: Das würde mir sehr helfen. Danke.
* [You can tell them that the start will be two weeks later. #q1 #f: Korrekt, aber das weiß sie schon. Wirklich hilfreich ist ein fertiger Text.]
  Ms. Novak: Yes, of course. I'll write an e-mail. #de: Ja, natürlich. Ich schreibe eine E-Mail.
- -> close

=== close ===
* [I'm sorry for the trouble. I'll call you every Friday with an update. #q2 #f: Entschuldigung und ein verlässlicher Kontakt. So gewinnst du Vertrauen zurück.]
  Ms. Novak: Good. I want to hear it early if something goes wrong. #de: Gut. Ich möchte es früh hören, wenn etwas schiefgeht.
* [Sorry again. #q1 #f: Höflich, aber wie geht es weiter? Sag, wann du dich wieder meldest.]
  Ms. Novak: And when will I hear from you? #de: Und wann höre ich von Ihnen?
  NOTE: You promise to call on Friday. #de: Du versprichst, am Freitag anzurufen.
* [These things happen in every IT project, so please don't take it so seriously. #q0 #f: Du redest das Problem klein. Für die Kundin ist es ernst, also nimm es auch ernst.]
  Ms. Novak: I do take it seriously. It's my company. #de: Ich nehme es sehr wohl ernst. Es ist meine Firma.
- -> finish

=== finish ===
{
- mood >= 4:
  Ms. Novak: I'm not happy about the delay, but you were honest and you have a plan. I appreciate that. #de: Ich freue mich nicht über die Verzögerung, aber Sie waren ehrlich und haben einen Plan. Das schätze ich.
- mood >= 2:
  Ms. Novak: All right. Two weeks. But please, no more surprises. #de: In Ordnung. Zwei Wochen. Aber bitte keine Überraschungen mehr.
- else:
  Ms. Novak: I'm very disappointed. I'd like to speak to your manager today. #de: Ich bin sehr enttäuscht. Ich möchte heute mit Ihrer Führungskraft sprechen.
}
{blame: NOTE: Your boss tells you later: "Never blame a supplier in front of a client." #de: Deine Chefin sagt dir später: „Gib vor Kunden nie einem Lieferanten die Schuld.“}
-> END
