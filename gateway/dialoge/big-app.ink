# title: The App That Does Everything
# de: Die App, die alles kann
# cat: meet
# level: B1–B2
# lf: LF12a
# partner: Mr. Lindner
# job: Fahrradwerkstatt
# role: Du entwickelst Software. Der Besitzer einer Fahrradwerkstatt wünscht sich eine App und hat sehr viele Ideen.
# goal: Kläre die Anforderungen, setze Prioritäten und sprich höflich über Grenzen.
# p: define the requirements = die Anforderungen festlegen
# p: set clear priorities = klare Prioritäten setzen
# p: a must-have feature = eine unverzichtbare Funktion
# p: stick to the schedule = den Zeitplan einhalten
# p: agree on the scope = sich auf den Umfang einigen
# p: release the first version = die erste Version veröffentlichen
VAR mood = 3
VAR promised = false
-> start

=== start ===
Mr. Lindner: So, I want an app! Customers can book repairs, chat with us, buy bikes, share photos and maybe play a game. And it has to be ready in six weeks. #de: Also, ich will eine App! Kunden können Reparaturen buchen, mit uns chatten, Räder kaufen, Fotos teilen und vielleicht ein Spiel spielen. Und sie muss in sechs Wochen fertig sein.
* [No problem at all. We can do everything that you want in six weeks, and maybe even faster. #q0 #f: Ein Versprechen ohne Prüfung. Später musst du es brechen, und dann ist das Vertrauen weg.]
  ~ promised = true
  Mr. Lindner: Wonderful! Oh, and I also want a loyalty card with points! #de: Wunderbar! Oh, und ich möchte auch eine Treuekarte mit Punkten!
* [Those are a lot of great ideas. What problem should the app solve first? #q2 #f: Wertschätzung und dann die wichtigste Frage: Welches Problem soll die App lösen?]
  Mr. Lindner: Good question. Hmm. The phone rings all day because people want repair appointments. #de: Gute Frage. Hm. Das Telefon klingelt den ganzen Tag, weil die Leute Reparaturtermine wollen.
* [That is impossible. Nobody can do it. #q1 #f: Ehrlich, aber zu hart. Erkläre lieber, was in sechs Wochen möglich ist.]
  Mr. Lindner: Impossible? My nephew says it's easy. #de: Unmöglich? Mein Neffe sagt, das ist einfach.
- {promised: -> correct | -> priority}

=== correct ===
NOTE: Your colleague looks shocked. Six weeks is not enough for all of this. #de: Deine Kollegin sieht schockiert aus. Sechs Wochen reichen dafür nicht.
* [I spoke too soon. Six weeks is enough for one main feature, not for all of them. #q2 #f: „I spoke too soon“ ist eine elegante Korrektur. Danach sagst du klar, was möglich ist.]
  ~ promised = false
  Mr. Lindner: Okay. I like it when people are honest. Then let's talk about the main feature. #de: Okay. Ich mag es, wenn Leute ehrlich sind. Dann sprechen wir über die Hauptfunktion.
* [Sure, a loyalty card too. We write everything on the list. #q0 #f: Jede neue Zusage macht das Problem größer. Das nennt man „scope creep“.]
  Mr. Lindner: Excellent! And how about a weather forecast? #de: Ausgezeichnet! Und wie wäre es mit einer Wettervorhersage?
  NOTE: Your colleague stops the meeting. "We have to choose," she says. #de: Deine Kollegin unterbricht. „Wir müssen auswählen“, sagt sie.
* [Eventually it takes a little bit longer than six weeks. #q1 #f: Falscher Freund: „eventually“ heißt „schließlich“. „Eventuell“ ist „possibly“ oder „it might take longer“.]
  Mr. Lindner: Eventually? So it will be later in the end? How much later? #de: Schließlich? Also wird es am Ende später? Wie viel später?
  NOTE: You explain that you need to choose the most important feature. #de: Du erklärst, dass ihr die wichtigste Funktion auswählen müsst.
- -> priority

=== priority ===
NOTE: You need priorities. #de: Du brauchst Prioritäten.
* [Which function is for you the most important? #q1 #f: Gute Frage, falsche Satzstellung. Richtig: „Which feature is the most important for you?“]
  Mr. Lindner: The booking, I think. But I like the game too. #de: Die Buchung, glaube ich. Aber das Spiel gefällt mir auch.
* [If you could only have one feature on the first day, which one would it be? #q2 #f: Eine starke Frage: Sie zwingt freundlich zur Auswahl. Das ist der zweite Konditionalsatz.]
  Mr. Lindner: The booking calendar. Definitely. It would save me two hours a day. #de: Der Buchungskalender. Ganz klar. Er würde mir zwei Stunden am Tag sparen.
* [Honestly, the game is a silly idea. Let's forget it and only do the booking. #q0 #f: Bewerte die Idee des Kunden nicht. Frag nach dem Nutzen, dann streicht er sie selbst.]
  Mr. Lindner: Silly? My customers would love it! Fine. The booking is more important, I guess. #de: Albern? Meine Kunden würden es lieben! Na gut. Die Buchung ist wohl wichtiger.
- -> clarify

=== clarify ===
Mr. Lindner: The booking has to be simple. Really simple! #de: Die Buchung muss einfach sein. Wirklich einfach!
* [Yes, simple. I understand. #q1 #f: Aber versteht ihr beide dasselbe? „Einfach“ ist keine messbare Anforderung. Frag nach.]
  Mr. Lindner: Good. Like in my hotel app: three clicks, and that's it. #de: Gut. Wie in meiner Hotel-App: drei Klicks, und das war's.
* [What exactly does "simple" mean to you? Could you give me an example? #q2 #f: Ein Beispiel macht aus einem unklaren Wunsch eine klare Anforderung.]
  Mr. Lindner: Sure. In my hotel app, I choose a day, choose a time, and I'm done. Three clicks! #de: Klar. In meiner Hotel-App wähle ich einen Tag, eine Uhrzeit, und fertig. Drei Klicks!
* [We'll build a responsive single-page application with a REST API, so it will be simple. #q0 #f: Technik statt Antwort. Der Kunde spricht über die Bedienung, nicht über die Architektur.]
  Mr. Lindner: That doesn't sound simple at all. I want three clicks: day, time, done. #de: Das klingt überhaupt nicht einfach. Ich möchte drei Klicks: Tag, Uhrzeit, fertig.
- -> confirm

=== confirm ===
NOTE: You want to be sure that you understood him. #de: Du möchtest sicher sein, dass du ihn richtig verstanden hast.
* [Let me summarize: customers book a repair in three clicks, and you get an e-mail. Is that right? #q2 #f: Zusammenfassen und bestätigen lassen: Das verhindert teure Missverständnisse.]
  Mr. Lindner: Yes, exactly! And I'd like a list of all appointments for the day. #de: Ja, genau! Und ich hätte gern eine Liste mit allen Terminen des Tages.
* [Okay, I have understood everything that you need for your workshop. We'll start programming tomorrow morning. #q0 #f: Ohne Bestätigung baust du vielleicht das Falsche. Fass zuerst kurz zusammen.]
  Mr. Lindner: Tomorrow? But you didn't ask what happens after the booking. I need an e-mail! #de: Morgen? Aber Sie haben nicht gefragt, was nach der Buchung passiert. Ich brauche eine E-Mail!
* [So you want a booking, or? #q1 #f: Im Englischen endet man nicht mit „or?“. Sag „right?“ oder „Is that correct?“]
  Mr. Lindner: Or what? Oh, yes, right. A booking and an e-mail for me. #de: Oder was? Ach so, ja, richtig. Eine Buchung und eine E-Mail für mich.
- -> chat

=== chat ===
Mr. Lindner: But the chat should also be in the first version. It's a small thing, right? #de: Aber der Chat soll auch in die erste Version. Das ist doch eine Kleinigkeit, oder?
* [No, the chat is not in the plan. We can't always change everything. #q1 #f: Inhaltlich richtig, aber es klingt genervt. Biete eine Alternative an.]
  Mr. Lindner: I only asked. Then maybe later. #de: Ich habe nur gefragt. Dann vielleicht später.
* [We could add it, but then we'd need three more weeks. Would you like that, or should we add it later? #q2 #f: Folge nennen und den Kunden entscheiden lassen. Du sagst nicht Nein und bleibst trotzdem ehrlich.]
  Mr. Lindner: Hmm. The date is more important. Let's add the chat later. #de: Hm. Der Termin ist wichtiger. Fügen wir den Chat später hinzu.
* [Yes, sure, we'll do it on the side. #q0 #f: „Kleinigkeiten“ kosten oft Wochen. Nenne immer die Folgen für Zeit und Kosten.]
  ~ promised = true
  Mr. Lindner: Perfect! And for the same price, of course. #de: Perfekt! Und natürlich zum gleichen Preis.
- -> finish

=== finish ===
{
- mood >= 4:
  Mr. Lindner: I like how you work. You ask good questions, and now I know what I really need. Let's do it! #de: Mir gefällt, wie Sie arbeiten. Sie stellen gute Fragen, und jetzt weiß ich, was ich wirklich brauche. Machen wir es!
- mood >= 2:
  Mr. Lindner: Okay. Please send me the plan and the price. Then I'll decide. #de: Okay. Bitte schicken Sie mir den Plan und den Preis. Dann entscheide ich.
- else:
  Mr. Lindner: I'm not sure that we understand each other. I'll talk to my nephew first. #de: Ich bin nicht sicher, ob wir uns verstehen. Ich spreche zuerst mit meinem Neffen.
}
{promised: NOTE: Six weeks later, the app is not finished. You promised too much. #de: Sechs Wochen später ist die App nicht fertig. Du hast zu viel versprochen. | NOTE: Six weeks later, the first version goes online. The phone rings less. #de: Sechs Wochen später geht die erste Version online. Das Telefon klingelt seltener.}
-> END
