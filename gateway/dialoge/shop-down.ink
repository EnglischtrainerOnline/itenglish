# title: The Online Shop Is Down
# de: Der Onlineshop ist ausgefallen
# cat: inc
# level: B1
# lf: LF11a
# partner: Mr. Carter
# job: Leiter Onlinehandel
# role: Du arbeitest im Entwicklungsteam. Seit einem Update um 14:00 Uhr können Kunden nicht mehr bezahlen. Der Leiter des Onlinehandels ruft an.
# goal: Trenne Fakten von Vermutungen, nenne realistische Zeiten und halte ihn auf dem Laufenden.
# p: roll back an update = ein Update zurücknehmen
# p: the shop is down = der Shop ist ausgefallen
# p: investigate the cause = die Ursache untersuchen
# p: affect all customers = alle Kunden betreffen
# p: give a status update = über den aktuellen Stand informieren
# p: prevent similar incidents = ähnliche Vorfälle verhindern
VAR mood = 3
VAR rushed = false
-> start

=== start ===
Mr. Carter: What's going on? Customers are calling. They can't pay! We're losing money every minute! #de: Was ist los? Kunden rufen an. Sie können nicht bezahlen! Wir verlieren jede Minute Geld!
* [Are you sure about that? I've just tested it, and on my computer everything works. #q0 #f: Der bekannteste schlechte Satz der IT. Nimm die Meldung ernst, bevor du sie anzweifelst.]
  Mr. Carter: Yes, I'm sure! Twenty customers can't be wrong! #de: Ja, ich bin sicher! Zwanzig Kunden können sich nicht irren!
* [We know about the problem, and two developers are working on it right now. #q2 #f: Er weiß sofort: Ihr kennt das Problem und handelt schon. Das beruhigt.]
  Mr. Carter: Okay, good. What exactly is the problem? #de: Okay, gut. Was genau ist das Problem?
* [Yes, we have it already seen. We look after it. #q1 #f: Satzstellung: „We have already seen it.“ Und „look after“ heißt „sich kümmern um (pflegen)“. Du meinst „look into it“.]
  Mr. Carter: So you're looking into it? What exactly is the problem? #de: Sie untersuchen es also? Was genau ist das Problem?
- -> facts

=== facts ===
NOTE: You know: the update at 2 p.m. changed the payment page. The rest of the shop works. #de: Du weißt: Das Update um 14 Uhr hat die Zahlungsseite geändert. Der Rest des Shops funktioniert.
* [The payment page stopped working after an update at 2 p.m. The rest of the shop is fine. #q2 #f: Was, seit wann und was nicht betroffen ist: drei Fakten in zwei Sätzen.]
  Mr. Carter: So people can still look at products, but they can't pay. I see. #de: Die Leute können also noch Produkte ansehen, aber nicht bezahlen. Verstehe.
* [The new release throws a null pointer exception in the checkout service. #q1 #f: Für dein Team perfekt, für den Handelsleiter unverständlich. Sag, was die Kunden erleben.]
  Mr. Carter: In plain English, please. #de: Auf gut Deutsch, bitte.
  NOTE: You explain it again: customers can see products, but they can't pay. #de: Du erklärst es noch einmal: Kunden sehen Produkte, können aber nicht bezahlen.
* [I think maybe the database is broken, or it was a hacker. We don't know anything. #q0 #f: Spekulation macht Angst und verbreitet Gerüchte. Sag nur, was du sicher weißt.]
  Mr. Carter: A hacker? Should I call the police? #de: Ein Hacker? Soll ich die Polizei rufen?
  NOTE: You say no. You only know that the problem started after the update. #de: Du sagst Nein. Du weißt nur, dass das Problem nach dem Update begann.
- -> when

=== when ===
Mr. Carter: When will it work again? #de: Wann funktioniert es wieder?
* [In five minutes, I promise. #q0 #f: Ein Versprechen unter Druck. Wenn es länger dauert, verlierst du das Vertrauen.]
  ~ rushed = true
  Mr. Carter: Five minutes. Good. I'll tell everyone. #de: Fünf Minuten. Gut. Ich sage es allen.
  -> late
* [We're going back to the old version. We expect that to take about thirty minutes. #q2 #f: Lösung und realistische Schätzung. „We expect“ zeigt, dass es keine Garantie ist.]
  Mr. Carter: Thirty minutes. All right. I can work with that. #de: Dreißig Minuten. In Ordnung. Damit kann ich arbeiten.
  -> customers
* [That is hard to say at the moment, because it depends on many different things. #q1 #f: Ehrlich, aber er kann damit nicht planen. Gib eine Schätzung oder die Zeit für die nächste Info.]
  Mr. Carter: Give me a number! Ten minutes? Three hours? #de: Nennen Sie mir eine Zahl! Zehn Minuten? Drei Stunden?
  NOTE: You say that it will probably take about thirty minutes. #de: Du sagst, dass es wahrscheinlich etwa dreißig Minuten dauert.
  -> customers

=== late ===
NOTE: Ten minutes later, it still doesn't work. Mr. Carter calls again. He is angry. #de: Zehn Minuten später funktioniert es immer noch nicht. Herr Carter ruft wieder an. Er ist wütend.
* [Sorry about that! We only need five more minutes, and this time I mean it. #q0 #f: Der gleiche Fehler noch einmal. Jetzt hilft nur eine ehrliche, realistische Schätzung.]
  Mr. Carter: I don't believe you anymore. #de: Ich glaube Ihnen nicht mehr.
* [I'm sorry, my estimate was wrong. We need about twenty more minutes. #q2 #f: Fehler zugeben und eine bessere Schätzung geben. „Estimate“ ist das richtige Wort für „Schätzung“.]
  ~ rushed = false
  Mr. Carter: Okay. I prefer the truth, even when it's bad. #de: Okay. Die Wahrheit ist mir lieber, auch wenn sie schlecht ist.
* [It takes longer as we thought. #q1 #f: Vergleich: „longer than we thought“. Und wie lange noch? Eine Zahl fehlt.]
  Mr. Carter: How much longer? #de: Wie viel länger?
  NOTE: You say about twenty minutes. #de: Du sagst etwa zwanzig Minuten.
- -> customers

=== customers ===
Mr. Carter: What should we tell our customers? #de: Was sollen wir unseren Kunden sagen?
* [Just say that it's a technical problem with the provider. #q0 #f: Das stimmt nicht. Falsche Aussagen kommen oft heraus und schaden dem Ruf der Firma.]
  Mr. Carter: But it isn't the provider. I won't lie to our customers. #de: Aber es liegt nicht am Anbieter. Ich belüge unsere Kunden nicht.
* [How about this: "Payment isn't available right now. Your cart is saved. Please try again in an hour." #q2 #f: Ein fertiger Text mit Problem, Beruhigung und nächstem Schritt. Das hilft wirklich.]
  Mr. Carter: That's great. I'll put it on the website now. #de: Das ist super. Ich stelle es gleich auf die Website.
* [That they must wait. #q1 #f: Inhaltlich richtig, aber unfreundlich und zu knapp. „Please try again later“ klingt besser.]
  Mr. Carter: We need something friendlier than that. I'll write a text. #de: Wir brauchen etwas Freundlicheres. Ich schreibe einen Text.
- -> fixed

=== fixed ===
NOTE: The old version is online again. Your colleague made three test payments. All three worked. #de: Die alte Version ist wieder online. Deine Kollegin hat drei Testzahlungen gemacht. Alle drei haben funktioniert.
* [It should work again now, I believe. Can you maybe test it? #q1 #f: Zu unsicher, obwohl du Beweise hast. Nenne das Ergebnis deiner Tests.]
  Mr. Carter: You believe? Didn't you test it? #de: Sie glauben? Haben Sie es nicht getestet?
  NOTE: You tell him about the three test payments. #de: Du erzählst ihm von den drei Testzahlungen.
* [The payment page is working again. We tested it with three payments. #q2 #f: Ergebnis und Beweis. Das Present Continuous beschreibt, was gerade der Fall ist.]
  Mr. Carter: Finally some good news! Thank you. #de: Endlich gute Nachrichten! Danke.
* [Finished! I told you it's no big deal. #q0 #f: Für ihn war es eine große Sache, denn er hat Umsatz verloren. Zeig Verständnis.]
  Mr. Carter: No big deal? We lost a lot of orders! #de: Keine große Sache? Wir haben viele Bestellungen verloren!
- -> prevent

=== prevent ===
Mr. Carter: How can we make sure that this doesn't happen again? #de: Wie können wir sicherstellen, dass das nicht wieder passiert?
* [From now on, we'll test every update on a copy of the shop first. #q2 #f: Eine konkrete Maßnahme, leicht verständlich. „From now on“ heißt „ab jetzt“.]
  Mr. Carter: That sounds sensible. #de: Das klingt vernünftig.
* [We must be more careful in the future. #q1 #f: Guter Wille ist noch keine Maßnahme. Sag, was ihr konkret ändert.]
  Mr. Carter: Careful? I'd like to see a real plan. #de: Vorsichtig? Ich möchte einen richtigen Plan sehen.
* [Our junior developer made this mistake. I'll talk to him about it today. #q0 #f: Beschuldige keine Kollegen. Gute Teams verbessern den Ablauf und suchen keinen Schuldigen.]
  Mr. Carter: I don't want names. I want a better process. #de: Ich will keine Namen. Ich will einen besseren Ablauf.
- -> report

=== report ===
NOTE: You write the incident report. Which sentence do you use for the cause? #de: Du schreibst den Vorfallbericht. Welchen Satz nimmst du für die Ursache?
* [The update was installed without a test on the staging system. #q2 #f: Passiv im Simple Past: Der Vorgang steht im Mittelpunkt, nicht die Person. Typisch für Berichte.]
  NOTE: The report is clear and fair. #de: Der Bericht ist klar und fair.
* [Tim has installed the update and has forgotten the test. #q0 #f: Namen und Schuld gehören nicht in den Bericht. Nutze das Passiv: „The update was installed …“]
  NOTE: Tim is not happy. Your team lead deletes his name. #de: Tim ist nicht glücklich. Eure Teamleiterin löscht seinen Namen.
* [We installed the update without a test because we had really no time, sorry for that. #q1 #f: Der Fakt stimmt, aber eine Ausrede und „sorry“ passen nicht in einen sachlichen Bericht.]
  NOTE: Your team lead makes the sentence more formal. #de: Eure Teamleiterin formuliert den Satz sachlicher.
- -> finish

=== finish ===
{
- mood >= 4:
  Mr. Carter: That was a difficult afternoon, but I always knew what was happening. Great communication! #de: Das war ein schwieriger Nachmittag, aber ich wusste immer, was passiert. Tolle Kommunikation!
- mood >= 2:
  Mr. Carter: Okay. The shop is running. Please send me the report. #de: Okay. Der Shop läuft. Bitte schicken Sie mir den Bericht.
- else:
  Mr. Carter: The shop is running, but we need to talk about your communication. Tomorrow, nine o'clock. #de: Der Shop läuft, aber wir müssen über Ihre Kommunikation sprechen. Morgen, neun Uhr.
}
{rushed: NOTE: Some customers read "five minutes" on the website and complained later. #de: Einige Kunden haben auf der Website „fünf Minuten“ gelesen und sich später beschwert.}
-> END
