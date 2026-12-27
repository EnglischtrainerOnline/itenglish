# title: The Lost Laptop
# de: Der verlorene Laptop
# cat: inc
# level: B1–B2
# lf: LF4
# partner: Ms. Vogel
# job: Datenschutzbeauftragte
# role: Du arbeitest in der IT. Ein Kollege hat gestern Abend seinen Firmenlaptop im Zug vergessen. Du meldest den Vorfall der Datenschutzbeauftragten.
# goal: Melde den Vorfall schnell und vollständig, auch wenn einige Informationen noch fehlen.
# p: report a data breach = eine Datenschutzverletzung melden
# p: encrypt the hard drive = die Festplatte verschlüsseln
# p: block access to the network = den Zugriff auf das Netzwerk sperren
# p: contain personal data = personenbezogene Daten enthalten
# p: wipe a device remotely = ein Gerät aus der Ferne löschen
# p: inform the supervisory authority = die Aufsichtsbehörde informieren
VAR mood = 3
VAR blocked = false
-> start

=== start ===
Ms. Vogel: Data protection office, Vogel speaking. #de: Datenschutzbüro, Vogel am Apparat.
* [Hello. I'd like to report an incident. A colleague left his laptop on a train last night. #q2 #f: Zweck des Anrufs und Vorfall in zwei Sätzen. „Left“ steht für „liegen gelassen“.]
  Ms. Vogel: Thank you for calling right away. What time was that? #de: Danke, dass Sie sofort anrufen. Um wie viel Uhr war das?
* [Hello. A colleague has yesterday forgotten his laptop in the train. #q1 #f: Mit „yesterday“ steht das Simple Past. Und liegen lassen heißt „leave“: „He left his laptop on the train yesterday.“]
  Ms. Vogel: He left it on the train? What time was that? #de: Er hat ihn im Zug liegen gelassen? Um wie viel Uhr war das?
* [Hi. I just have a quick question, and it's not urgent: What happens when somebody loses a laptop? #q0 #f: Es ist dringend, denn es gibt gesetzliche Fristen. Sag klar, dass etwas passiert ist.]
  Ms. Vogel: Did somebody lose a laptop? Then it is urgent. When did it happen? #de: Hat jemand einen Laptop verloren? Dann ist es dringend. Wann ist es passiert?
- -> when

=== when ===
NOTE: Your colleague got off the train at 6:20 p.m. He noticed it at home at 7 p.m. #de: Dein Kollege stieg um 18:20 Uhr aus. Zu Hause bemerkte er es um 19 Uhr.
* [It was in the evening. #q1 #f: Richtig, aber du kennst die genauen Zeiten. Beim Datenschutz sind sie wichtig.]
  Ms. Vogel: Can you be more precise? The exact time is important. #de: Geht es genauer? Die genaue Uhrzeit ist wichtig.
  NOTE: You tell her: 6:20 p.m. on the train, 7 p.m. at home. #de: Du sagst ihr: 18:20 Uhr im Zug, 19 Uhr zu Hause.
* [He got off the train at 6:20 p.m. and noticed it at 7 p.m. #q2 #f: Zwei genaue Zeiten in der richtigen Reihenfolge, beide im Simple Past.]
  Ms. Vogel: Good. That's important because of the 72-hour rule. #de: Gut. Das ist wichtig wegen der 72-Stunden-Frist.
* [I don't know exactly, and he was probably drunk or just tired after work. #q0 #f: Du kennst die Zeiten, und über Kollegen spekuliert man nicht. Bleib bei den Fakten.]
  Ms. Vogel: Please leave that out. I only need facts. #de: Lassen Sie das bitte weg. Ich brauche nur Fakten.
  NOTE: You check your notes and tell her the times. #de: Du siehst in deine Notizen und nennst ihr die Zeiten.
- -> data

=== data ===
Ms. Vogel: What kind of data is on the laptop? #de: Was für Daten sind auf dem Laptop?
* [Only normal stuff, nothing important. Excel and so on. #q0 #f: Du verharmlost, ohne es zu wissen. Auch eine Excel-Liste kann persönliche Daten enthalten.]
  Ms. Vogel: Are there names or addresses in those Excel files? That is important. #de: Stehen in diesen Excel-Dateien Namen oder Adressen? Das ist wichtig.
  -> list
* [There's a customer list with names and phone numbers. I'm still checking the rest. #q2 #f: Du nennst, was du weißt, und sagst offen, was noch fehlt. Genau richtig.]
  Ms. Vogel: So personal data is affected. How many customers are on the list? #de: Es sind also personenbezogene Daten betroffen. Wie viele Kunden stehen auf der Liste?
  NOTE: You say that there are about two hundred. #de: Du sagst, dass es etwa zweihundert sind.
  -> encryption
* [There are datas of customers on it. #q1 #f: „Data“ hat keinen Plural mit „-s“. Richtig: „There is customer data on it.“ Und welche Daten genau?]
  Ms. Vogel: Customer data. What exactly? #de: Kundendaten. Welche genau?
  -> list

=== list ===
* [Yes, about two hundred names with phone numbers. #q2 #f: Eine genaue Antwort auf eine genaue Frage, mit Zahl und Art der Daten.]
  Ms. Vogel: Thank you. Then personal data is affected. #de: Danke. Dann sind personenbezogene Daten betroffen.
* [I can't tell you that because of data protection. #q0 #f: Die Datenschutzbeauftragte darf und muss es wissen. Informationen zurückzuhalten kostet Zeit.]
  Ms. Vogel: I am data protection. Please tell me. #de: Ich bin der Datenschutz. Bitte sagen Sie es mir.
  NOTE: You tell her about the customer list. #de: Du erzählst ihr von der Kundenliste.
* [Yes, there are some names, I believe. #q1 #f: Etwas unsicher. Wie viele ungefähr, und was steht dabei? „About two hundred“ hilft mehr als „some“.]
  Ms. Vogel: Some? Ten or ten thousand? #de: Einige? Zehn oder zehntausend?
  NOTE: You check it: about two hundred, with phone numbers. #de: Du prüfst es: etwa zweihundert, mit Telefonnummern.
- -> encryption

=== encryption ===
Ms. Vogel: Is the hard drive encrypted? #de: Ist die Festplatte verschlüsselt?
* [Yes, with BitLocker. And there was no recovery key in the bag. #q2 #f: Eine klare Antwort mit einem wichtigen Zusatz. Du denkst einen Schritt weiter.]
  Ms. Vogel: That's very good news. Then a stranger can't easily read the data. #de: Das ist eine sehr gute Nachricht. Dann kann ein Fremder die Daten nicht einfach lesen.
* [Yes, there is a password on it. #q1 #f: Ein Anmeldepasswort ist keine Verschlüsselung. Ohne Verschlüsselung kann man die Festplatte ausbauen und lesen.]
  Ms. Vogel: A password is not the same as encryption. Could you check that, please? #de: Ein Passwort ist nicht dasselbe wie Verschlüsselung. Könnten Sie das bitte prüfen?
  NOTE: You check it. The hard drive is encrypted with BitLocker. #de: Du prüfst es. Die Festplatte ist mit BitLocker verschlüsselt.
* [It should be, because normally we do that with all our devices, so I'm not worried. #q0 #f: „Should be“ reicht hier nicht. Prüfe es und sag dann Ja oder Nein.]
  Ms. Vogel: "Normally" doesn't help us. Please find out now. #de: „Normalerweise“ hilft uns nicht. Bitte finden Sie es jetzt heraus.
  NOTE: You check it. The hard drive is encrypted with BitLocker. #de: Du prüfst es. Die Festplatte ist mit BitLocker verschlüsselt.
- -> action

=== action ===
Ms. Vogel: What have you done so far? #de: Was haben Sie bisher getan?
* [We've blocked his account and sent a command to wipe the laptop. #q2 #f: Zwei Maßnahmen im Present Perfect: Es zählt das Ergebnis, nicht die Uhrzeit.]
  ~ blocked = true
  Ms. Vogel: Excellent. You did exactly the right things. #de: Ausgezeichnet. Sie haben genau das Richtige getan.
* [We are waiting. Maybe an honest person will find it. #q0 #f: Hoffen ist keine Maßnahme. Sperre das Konto sofort, auch wenn der Laptop wieder auftaucht.]
  Ms. Vogel: Please don't wait! Block his account right now. #de: Bitte warten Sie nicht! Sperren Sie sofort sein Konto.
  NOTE: You block the account while you are on the phone. #de: Du sperrst das Konto während des Telefonats.
* [We have the account locked. #q1 #f: Satzstellung: „We have locked the account.“ Sonst klingt es, als hätte es jemand anders getan.]
  ~ blocked = true
  Ms. Vogel: Good. The account is locked. And can you wipe the laptop remotely? #de: Gut. Das Konto ist gesperrt. Und können Sie den Laptop aus der Ferne löschen?
  NOTE: You say yes and start it. #de: Du sagst Ja und startest es.
- -> authority

=== authority ===
Ms. Vogel: I have to decide if we need to inform the supervisory authority. We normally have 72 hours. #de: Ich muss entscheiden, ob wir die Aufsichtsbehörde informieren müssen. Wir haben normalerweise 72 Stunden Zeit.
* [Is that really necessary? It could look bad for our company. #q0 #f: Die DSGVO ist kein Vorschlag. Ein verschwiegener Vorfall schadet der Firma viel mehr.]
  Ms. Vogel: It's the law. Hiding it would look much worse. #de: Es ist Gesetz. Es zu verschweigen wäre viel schlimmer.
* [All right. What else do you need from me? #q2 #f: Kooperativ und lösungsorientiert. „What else“ heißt „was noch“.]
  Ms. Vogel: A short written report by noon, please. #de: Einen kurzen schriftlichen Bericht bis zwölf Uhr, bitte.
* [Okay. That is your decision, not mine. #q1 #f: Das stimmt, klingt aber abweisend. Biete deine Hilfe an.]
  Ms. Vogel: Yes, but I need your help. Please write a short report by noon. #de: Ja, aber ich brauche Ihre Hilfe. Bitte schreiben Sie bis zwölf Uhr einen kurzen Bericht.
- -> report

=== report ===
NOTE: You write the report. Which sentence do you choose? #de: Du schreibst den Bericht. Welchen Satz wählst du?
* [An encrypted laptop was lost on a train on December 14 at about 6:20 p.m. #q2 #f: Passiv, Datum, Uhrzeit und das wichtige Wort „encrypted“: sachlich und vollständig.]
  NOTE: Ms. Vogel has all the facts that she needs. #de: Frau Vogel hat alle Fakten, die sie braucht.
* [Unfortunately, my colleague was not careful enough, so he lost his laptop on his way home. #q0 #f: Wertung statt Fakten. Datum, Uhrzeit und Verschlüsselung fehlen.]
  NOTE: Ms. Vogel asks you to write it again, without an opinion. #de: Frau Vogel bittet dich, es noch einmal ohne Wertung zu schreiben.
* [A laptop is lost on a train on 14.12. in the evening. #q1 #f: „Was lost“ statt „is lost“. Schreib den Monat aus, denn 6/7 kann im Englischen Juni oder Juli bedeuten.]
  NOTE: Ms. Vogel corrects the verb and the date. #de: Frau Vogel korrigiert das Verb und das Datum.
- -> finish

=== finish ===
{
- mood >= 4:
  Ms. Vogel: Thank you. Your report was fast, honest and complete. That makes my job much easier. #de: Danke. Ihre Meldung war schnell, ehrlich und vollständig. Das macht meine Arbeit viel leichter.
- mood >= 2:
  Ms. Vogel: Thank you. Next time, please have all the facts ready before you call. #de: Danke. Halten Sie nächstes Mal bitte alle Fakten bereit, bevor Sie anrufen.
- else:
  Ms. Vogel: I had to ask a lot of questions. I think your team needs a data protection training. #de: Ich musste sehr viele Fragen stellen. Ich glaube, Ihr Team braucht eine Datenschutzschulung.
}
{blocked: NOTE: Two days later, the train company finds the laptop. Nobody could use it. #de: Zwei Tage später findet die Bahn den Laptop. Niemand konnte ihn benutzen. | NOTE: Two days later, the train company finds the laptop. You were lucky. #de: Zwei Tage später findet die Bahn den Laptop. Ihr hattet Glück.}
-> END
