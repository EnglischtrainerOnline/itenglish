# title: The Strange E-Mail
# de: Die seltsame E-Mail
# cat: help
# level: B1
# lf: LF4
# partner: Mr. Haas
# job: Personalabteilung
# role: Du arbeitest im IT-Service-Desk. Ein Kollege hat auf einen Link geklickt und ist jetzt unsicher.
# goal: Finde ohne Vorwürfe heraus, was passiert ist, und leite die richtigen Schritte ein.
# p: click on a link = auf einen Link klicken
# p: a phishing e-mail = eine Phishing-E-Mail
# p: report a security incident = einen Sicherheitsvorfall melden
# p: disconnect the computer from the network = den Computer vom Netzwerk trennen
# p: change the password immediately = das Passwort sofort ändern
# p: open an attachment = einen Anhang öffnen
VAR mood = 3
VAR honest = false
-> start

=== start ===
Mr. Haas: Hi. This is Peter Haas from Human Resources. I think I did something stupid. I got an e-mail about my vacation days, and it looked a bit strange. #de: Hallo. Hier ist Peter Haas aus der Personalabteilung. Ich glaube, ich habe etwas Dummes gemacht. Ich habe eine E-Mail über meine Urlaubstage bekommen, und sie sah etwas seltsam aus.
* [Thanks for calling us right away. What happened after you opened it? #q2 #f: Lob für den Anruf nimmt die Angst. So erzählt er dir die ganze Geschichte.]
  ~ honest = true
  Mr. Haas: I clicked on the link and typed in my password. Then the page was empty. #de: Ich habe auf den Link geklickt und mein Passwort eingegeben. Dann war die Seite leer.
  -> password
* [Oh no! I hope you didn't click on anything. We told everybody about this in the training last month! #q0 #f: Bei Vorwürfen erzählen Menschen nicht alles. Das ist bei Sicherheitsvorfällen gefährlich.]
  Mr. Haas: Um, no. I mean, I'm not sure. I only looked at it. #de: Äh, nein. Ich meine, ich bin nicht sicher. Ich habe sie nur angesehen.
  -> digging
* [What stood in the e-mail? #q1 #f: Gute Frage, aber falsches Verb: „What did the e-mail say?“ Wichtiger ist jetzt, was er getan hat.]
  Mr. Haas: You mean, what did it say? It said that I should check my vacation days. There was a link. #de: Sie meinen, was darin stand? Dass ich meine Urlaubstage prüfen soll. Da war ein Link.
  -> digging

=== digging ===
NOTE: Mr. Haas is nervous. You think he did more than that. #de: Herr Haas ist nervös. Du vermutest, dass er mehr getan hat.
* [Did you click on it? Yes or no? #q1 #f: Klar, aber es klingt wie ein Verhör. Erkläre ihm, warum du das wissen musst.]
  ~ honest = true
  Mr. Haas: Yes, okay. I clicked on it, and I typed in my password. #de: Ja, okay. Ich habe darauf geklickt und mein Passwort eingegeben.
* [This can happen to anyone. If you clicked on it, just tell me, so I can help you. #q2 #f: Du nimmst die Angst und nennst den Grund. „So I can help you“ macht dich zum Partner.]
  ~ honest = true
  Mr. Haas: Okay. Yes, I clicked on it, and I typed in my password. #de: Okay. Ja, ich habe darauf geklickt und mein Passwort eingegeben.
* [If you only looked at it, everything is fine. Please delete it and forget about it. #q0 #f: Zu früh beruhigt. Du brauchst die Fakten, und die E-Mail ist ein wichtiger Beweis.]
  Mr. Haas: Wait. That's not the whole story. I also typed in my password there. #de: Warten Sie. Das ist nicht die ganze Geschichte. Ich habe dort auch mein Passwort eingegeben.
- -> password

=== password ===
NOTE: The attackers may have his password. What is the first step? #de: Die Angreifer haben vielleicht sein Passwort. Was ist der erste Schritt?
* [Please change your password now, on a different device. I'll wait. #q2 #f: Eine klare Anweisung mit wichtigem Detail: ein anderes, sicheres Gerät.]
  Mr. Haas: On my phone? Okay. Done. Do I use the same password for other systems? Yes, for the staff portal. #de: Auf meinem Handy? Okay. Erledigt. Benutze ich dasselbe Passwort für andere Systeme? Ja, für das Mitarbeiterportal.
* [You should maybe change your password when you have time for it. #q0 #f: „Maybe“ und „when you have time“ passen nicht. Hier zählt jede Minute, sag das deutlich.]
  Mr. Haas: So it isn't urgent? I was going to have lunch first. #de: Es ist also nicht dringend? Ich wollte zuerst Mittag essen.
  NOTE: Your colleague whispers: "It is urgent!" You ask Mr. Haas to change it now. #de: Dein Kollege flüstert: „Es ist dringend!“ Du bittest Herrn Haas, es sofort zu ändern.
* [Tell me your password, and then I'll change it for you in the system. #q1 #f: Hilfsbereit, aber die IT fragt nie nach Passwörtern. Sonst lernen alle das falsche Verhalten.]
  Mr. Haas: I thought we should never tell anyone our password. I'll change it myself. #de: Ich dachte, wir sollen niemandem unser Passwort sagen. Ich ändere es selbst.
- -> network

=== network ===
Mr. Haas: And what about my computer? #de: Und was ist mit meinem Computer?
* [Don't touch it anymore! It is infected with malware for sure, and all your files are in danger! #q0 #f: Das weißt du noch nicht. Übertreibung macht Panik. Trenne Fakten und Vermutungen.]
  Mr. Haas: Infected? Oh no! Are all my files gone? #de: Infiziert? Oh nein! Sind alle meine Dateien weg?
  NOTE: You explain that you have to check it first. He disconnects the network cable. #de: Du erklärst, dass du ihn erst prüfen musst. Er zieht das Netzwerkkabel.
* [You must isolate the endpoint until our EDR scan has finished. #q1 #f: Der Schritt stimmt, aber „endpoint“ und „EDR“ sind Fachsprache. Sag, was er konkret tun soll.]
  Mr. Haas: Isolate the what? Should I turn it off? #de: Was soll ich isolieren? Soll ich ihn ausschalten?
  NOTE: You explain it again: he should disconnect the network cable. #de: Du erklärst es noch einmal: Er soll das Netzwerkkabel ziehen.
* [Please unplug the network cable, but leave the computer on. We need to check it. #q2 #f: Einfach, genau und mit Grund. Eingeschaltet bleiben die Spuren im Arbeitsspeicher erhalten.]
  Mr. Haas: Okay, the cable is out, and the computer is still on. #de: Okay, das Kabel ist raus, und der Computer ist noch an.
- -> evidence

=== evidence ===
NOTE: You need the e-mail for the security team. #de: Du brauchst die E-Mail für das Sicherheitsteam.
* [Send the e-mail to all your colleagues to warn them. #q0 #f: So verbreitest du den gefährlichen Link. Die Warnung schreibt das Sicherheitsteam, ohne den Link.]
  Mr. Haas: With the dangerous link? Is that a good idea? #de: Mit dem gefährlichen Link? Ist das eine gute Idee?
  NOTE: He is right. You ask him to keep the e-mail for the security team. #de: Er hat recht. Du bittest ihn, die E-Mail für das Sicherheitsteam aufzuheben.
* [Please don't delete the e-mail. A colleague will come to your desk in ten minutes and look at it. #q2 #f: Bitte, Grund und Zeitangabe: Er weiß genau, was als Nächstes passiert.]
  Mr. Haas: All right. I won't touch anything until then. #de: In Ordnung. Bis dahin fasse ich nichts an.
* [Don't delete it. Somebody will come. #q1 #f: Richtig, aber sehr knapp. Wer kommt, wann und warum? Das beruhigt.]
  Mr. Haas: When? I have a meeting at eleven. #de: Wann? Ich habe um elf eine Besprechung.
  NOTE: You say that your colleague will be there in ten minutes. #de: Du sagst, dass dein Kollege in zehn Minuten da ist.
- -> worry

=== worry ===
Mr. Haas: Will I get into trouble for this? #de: Bekomme ich deswegen Ärger?
* [Probably yes. #q0 #f: Damit meldet sich beim nächsten Vorfall niemand mehr. Bestärke das richtige Verhalten.]
  Mr. Haas: Then I shouldn't have called you. #de: Dann hätte ich Sie nicht anrufen sollen.
* [That is not my department. I am only responsible for the technology here. #q1 #f: Korrekt, aber kühl. Ein freundlicher Satz kostet nichts und hilft der Sicherheit.]
  Mr. Haas: Hmm. Okay. #de: Hm. Okay.
* [You reported it quickly, and that helped us a lot. #q2 #f: Ehrlich und positiv. Du versprichst nichts, lobst aber das richtige Verhalten.]
  Mr. Haas: That's good to hear. I was really worried. #de: Das höre ich gern. Ich habe mir wirklich Sorgen gemacht.
- -> finish

=== finish ===
{
- mood >= 4:
  Mr. Haas: Thank you for staying so calm. Next time, I'll call you before I click. #de: Danke, dass Sie so ruhig geblieben sind. Nächstes Mal rufe ich an, bevor ich klicke.
- mood >= 2:
  Mr. Haas: Okay. I'll wait for your colleague. Thanks. #de: Okay. Ich warte auf Ihren Kollegen. Danke.
- else:
  Mr. Haas: To be honest, I'm not sure if I'll call you again. Bye. #de: Ehrlich gesagt weiß ich nicht, ob ich Sie noch einmal anrufe. Tschüss.
}
NOTE: The security team blocks the link for the whole company. #de: Das Sicherheitsteam sperrt den Link für die ganze Firma.
-> END
