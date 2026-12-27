# title: The Locked Account
# de: Das gesperrte Konto
# cat: help
# level: A2
# lf: LF6
# partner: Ms. Keller
# job: Buchhaltung
# role: Du arbeitest im IT-Service-Desk. Eine Kollegin aus der Buchhaltung ruft an.
# goal: Finde heraus, was los ist, prüfe die Identität und löse das Problem freundlich.
# p: unlock a user account = ein Benutzerkonto entsperren
# p: reset a password = ein Passwort zurücksetzen
# p: enter the wrong password = das falsche Passwort eingeben
# p: verify the caller's identity = die Identität des Anrufers prüfen
# p: a temporary password = ein vorläufiges Passwort
# p: close the ticket = das Ticket schließen
VAR mood = 3
VAR leak = false
-> start

=== start ===
NOTE: The phone rings. You answer it. #de: Das Telefon klingelt. Du gehst ran.
* [IT service desk, good morning. How can I help you? #q2 #f: Abteilung, Gruß, Hilfsangebot: So beginnt ein professionelles Gespräch.]
  Ms. Keller: Good morning. This is Anna Keller from Accounting. I can't log in to my computer. #de: Guten Morgen. Hier ist Anna Keller aus der Buchhaltung. Ich kann mich nicht an meinem Computer anmelden.
* [Yes, hello? What do you want? You are talking to the IT service desk. #q0 #f: „What do you want?“ klingt im Englischen unfreundlich. Besser: „How can I help you?“]
  Ms. Keller: Oh. Sorry to bother you. This is Anna Keller from Accounting. I can't log in. #de: Oh. Entschuldigung für die Störung. Hier ist Anna Keller aus der Buchhaltung. Ich kann mich nicht anmelden.
* [Hello, here is the IT. Do you have a problem with your computer? #q1 #f: Verständlich, aber wörtlich aus dem Deutschen übersetzt. Am Telefon sagt man „This is the IT service desk.“]
  Ms. Keller: Hello. Yes, I do. This is Anna Keller from Accounting. I can't log in to my computer. #de: Hallo. Ja, das habe ich. Hier ist Anna Keller aus der Buchhaltung. Ich kann mich nicht an meinem Computer anmelden.
- -> problem

=== problem ===
* [Did you type your password wrong? That happens all the time in your department. #q0 #f: Das klingt wie ein Vorwurf. Frag neutral nach der Fehlermeldung, dann bekommst du bessere Informationen.]
  Ms. Keller: I know how to type my password. The computer says that my account is locked. #de: Ich weiß, wie ich mein Passwort eingebe. Der Computer sagt, dass mein Konto gesperrt ist.
* [I'm sorry to hear that. What does the error message say? #q2 #f: Kurz Verständnis zeigen und dann eine offene Frage stellen. Genau so findest du die Ursache.]
  Ms. Keller: Thank you. It says, "Your account is locked." I have to pay the salaries today! #de: Danke. Da steht: „Ihr Konto ist gesperrt.“ Ich muss heute die Gehälter überweisen!
* [What stands on your screen at the moment, please? #q1 #f: Texte „stehen“ im Englischen nicht. Richtig: „What does it say on your screen?“]
  Ms. Keller: You mean the message? It says, "Your account is locked." #de: Meinen Sie die Meldung? Da steht: „Ihr Konto ist gesperrt.“
- -> verify

=== verify ===
NOTE: You can unlock the account. But is this really Ms. Keller? #de: Du kannst das Konto entsperren. Aber ist das wirklich Frau Keller?
* [No problem. I'll reset it now. Your new password is Summer2026. #q0 #f: Gefährlich: Du weißt noch nicht, wer anruft. Angreifer nutzen genau diesen Trick (Social Engineering).]
  ~ leak = true
  -> warning
* [Before I unlock it, I need to verify your identity. What is your employee number, please? #q2 #f: Erst prüfen, dann helfen. Mit „Before I …“ erklärst du höflich den Grund.]
  Ms. Keller: Of course. My employee number is 4-7-1-1-5. #de: Natürlich. Meine Personalnummer ist 4-7-1-1-5.
  NOTE: The number is correct. #de: Die Nummer stimmt.
  -> cause
* [Give me your employee number. I must control who you are. #q1 #f: Die Idee ist richtig. Aber „control“ heißt „steuern“. „Prüfen“ ist „check“ oder „verify“, und „please“ fehlt.]
  Ms. Keller: All right. It's 4-7-1-1-5. #de: In Ordnung. Sie lautet 4-7-1-1-5.
  NOTE: The number is correct. #de: Die Nummer stimmt.
  -> cause

=== warning ===
NOTE: Your team lead hears this and shakes her head. You did not check the caller. #de: Deine Teamleiterin hört das und schüttelt den Kopf. Du hast die Anruferin nicht überprüft.
* [Sorry, forget the password. It is not allowed. #q1 #f: Du korrigierst den Fehler, aber die Anruferin versteht den Grund nicht. Erkläre kurz, warum.]
  Ms. Keller: Not allowed? Now I'm confused. Do you need my employee number? It's 4-7-1-1-5. #de: Nicht erlaubt? Jetzt bin ich verwirrt. Brauchen Sie meine Personalnummer? Sie lautet 4-7-1-1-5.
* [I'm sorry, I forgot a security step. Could you tell me your employee number, please? #q2 #f: Fehler zugeben, Grund nennen, höflich fragen. „Could you …, please?“ ist sehr freundlich.]
  Ms. Keller: No problem. I'm glad that you check. It's 4-7-1-1-5. #de: Kein Problem. Gut, dass Sie das prüfen. Sie lautet 4-7-1-1-5.
* [It doesn't matter. I'm sure that you are the real Ms. Keller, right? #q0 #f: Eine Frage wie diese prüft nichts. Jeder würde „Ja“ sagen.]
  Ms. Keller: Um, yes. But shouldn't you check that? My employee number is 4-7-1-1-5. #de: Äh, ja. Aber müssten Sie das nicht prüfen? Meine Personalnummer ist 4-7-1-1-5.
- NOTE: The number is correct. You cancel the first password. #de: Die Nummer stimmt. Du machst das erste Passwort ungültig.
-> cause

=== cause ===
Ms. Keller: Why is my account locked? #de: Warum ist mein Konto gesperrt?
* [The domain controller locked it because the threshold in the account lockout policy was exceeded. #q1 #f: Fachlich richtig, aber zu technisch für die Buchhaltung. Erkläre es mit einfachen Wörtern.]
  Ms. Keller: I'm sorry, I don't understand a word. Is my computer broken? #de: Tut mir leid, ich verstehe kein Wort. Ist mein Computer kaputt?
  -> simple
* [Someone entered the wrong password five times. The system locks the account to protect it. #q2 #f: Einfache Wörter, klarer Grund, kein Vorwurf: „Someone“ klingt neutraler als „You“.]
  Ms. Keller: Ah, I see. I changed my password yesterday. Maybe my phone still uses the old one. #de: Ach so. Ich habe gestern mein Passwort geändert. Vielleicht benutzt mein Handy noch das alte.
  -> fix
* [Because you made too many mistakes. #q0 #f: Das ist ein direkter Vorwurf. Beschreibe, was passiert ist, und nicht, wer schuld ist.]
  Ms. Keller: Excuse me? I only tried it twice today! Maybe it was my phone. I changed my password yesterday. #de: Wie bitte? Ich habe es heute nur zweimal versucht! Vielleicht war es mein Handy. Ich habe gestern mein Passwort geändert.
  -> fix

=== simple ===
* [No. I explained it already. The threshold was exceeded. #q0 #f: Wiederholen hilft nicht. Wenn jemand etwas nicht versteht, erkläre es mit anderen Wörtern.]
  Ms. Keller: This doesn't help me. Please just unlock it. #de: Das hilft mir nicht. Bitte entsperren Sie es einfach.
* [No, it's fine. There were too many wrong passwords, so the system locked your account. #q2 #f: Erst beruhigen, dann einfach erklären. „So“ zeigt die Folge.]
  Ms. Keller: Now I understand. I changed my password yesterday. Maybe my phone still uses the old one. #de: Jetzt verstehe ich. Ich habe gestern mein Passwort geändert. Vielleicht benutzt mein Handy noch das alte.
* [Your computer is not broken, but your account is, because of the passwords and the policy. #q1 #f: Fast. Ein Konto ist nicht „broken“, sondern „locked“. Das falsche Wort macht unnötig Angst.]
  Ms. Keller: My account is broken? Oh no. But you can repair it, right? #de: Mein Konto ist kaputt? Oh nein. Aber Sie können es reparieren, oder?
- -> fix

=== fix ===
NOTE: You unlock the account. #de: Du entsperrst das Konto.
* [Your account is unlocked now. Please try to log in, and I'll stay on the line. #q2 #f: Klare Anweisung und ein Angebot: „I'll stay on the line“ gibt Sicherheit.]
  Ms. Keller: One moment. Yes, it works! #de: Einen Moment. Ja, es funktioniert!
* [Done. Log in. #q1 #f: Kurz und klar, aber es klingt wie ein Befehl. Mit „Please try to log in now“ wirkt es freundlich.]
  Ms. Keller: Okay. It works. #de: Okay. Es funktioniert.
* [It should work now, but if it doesn't, I can't help you today because I have many tickets. #q0 #f: Damit lässt du die Kundin allein. Teste die Lösung gemeinsam mit ihr, bevor du auflegst.]
  Ms. Keller: Wait, please! Let me try it first. Okay, it works. #de: Warten Sie bitte! Ich probiere es erst aus. Okay, es funktioniert.
- -> phone

=== phone ===
* [Great. Please update the password on your phone too, or the account will lock again. #q2 #f: Sehr gut: Du löst auch die Ursache. „or“ heißt hier „sonst“.]
  Ms. Keller: Good idea. I'll do that right away. #de: Gute Idee. Das mache ich sofort.
* [Great. Goodbye. #q1 #f: Höflich, aber die Ursache bleibt: Das Handy sperrt das Konto bald wieder.]
  Ms. Keller: Wait. What about my phone? Should I change the password there too? #de: Moment. Was ist mit meinem Handy? Soll ich das Passwort dort auch ändern?
  NOTE: You say yes and explain it. #de: Du sagst Ja und erklärst es.
* [Good. And please don't use your private phone at work. That always makes trouble for us. #q0 #f: Ein Vorwurf ohne Hilfe. Sag lieber, was sie jetzt tun kann.]
  Ms. Keller: It's my company phone. Should I change the password there too? #de: Es ist mein Diensthandy. Soll ich das Passwort dort auch ändern?
  NOTE: You say yes and explain it. #de: Du sagst Ja und erklärst es.
- -> finish

=== finish ===
{
- mood >= 4:
  Ms. Keller: Thank you so much. You were very friendly and fast. Have a nice day! #de: Vielen Dank. Sie waren sehr freundlich und schnell. Einen schönen Tag noch!
- mood >= 2:
  Ms. Keller: All right. Thank you for your help. Goodbye. #de: In Ordnung. Danke für Ihre Hilfe. Auf Wiederhören.
- else:
  Ms. Keller: Well, it works. Next time, I'll ask a colleague first. Goodbye. #de: Na ja, es funktioniert. Nächstes Mal frage ich zuerst einen Kollegen. Auf Wiederhören.
}
{leak: NOTE: Your team lead adds a note to the ticket: "Always verify the caller first." #de: Deine Teamleiterin schreibt eine Notiz ins Ticket: „Immer zuerst den Anrufer überprüfen.“}
-> END
