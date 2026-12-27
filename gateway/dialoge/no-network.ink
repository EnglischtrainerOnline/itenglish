# title: No Network Before the Presentation
# de: Kein Netz vor der Präsentation
# cat: help
# level: A2–B1
# lf: LF3
# partner: Mr. Brown
# job: Vertrieb
# role: Du arbeitest im IT-Support. Ein Kollege aus dem Vertrieb ist nervös, denn seine Kunden kommen gleich.
# goal: Bleib ruhig, stelle gute Fragen und bringe ihn rechtzeitig ins Netz.
# p: check the network connection = die Netzwerkverbindung prüfen
# p: turn on airplane mode = den Flugmodus einschalten
# p: plug in a network cable = ein Netzwerkkabel einstecken
# p: connect to the Wi-Fi = sich mit dem WLAN verbinden
# p: use a mobile hotspot = einen mobilen Hotspot nutzen
# p: narrow down the problem = das Problem eingrenzen
VAR mood = 3
VAR minutes = 15
-> start

=== start ===
Mr. Brown: Hello? I need help, fast! My laptop has no internet, and my clients will be here in fifteen minutes! #de: Hallo? Ich brauche schnell Hilfe! Mein Laptop hat kein Internet, und meine Kunden sind in fünfzehn Minuten hier!
* [Fifteen minutes? You should have called us earlier, Mr. Brown. #q0 #f: Der Hinweis hilft jetzt nicht und macht den Anrufer wütend. Konzentriere dich auf die Lösung.]
  Mr. Brown: I didn't know it earlier! Can you help me or not? #de: Ich wusste es nicht früher! Können Sie mir helfen oder nicht?
* [Don't worry, we'll fix this together. Where are you right now? #q2 #f: Du beruhigst ihn und stellst sofort eine nützliche Frage. „We“ schafft ein Teamgefühl.]
  Mr. Brown: Okay, thank you. I'm in meeting room three, on the second floor. #de: Okay, danke. Ich bin im Besprechungsraum drei, im ersten Stock.
* [Okay. Please make a ticket in the portal and describe the problem there. #q1 #f: Sonst richtig, aber er hat kein Internet und keine Zeit. Bei dringenden Fällen hilfst du direkt.]
  Mr. Brown: How? I have no internet! I'm in meeting room three. #de: Wie denn? Ich habe kein Internet! Ich bin im Besprechungsraum drei.
- -> scope

=== scope ===
NOTE: Is it only his laptop, or is it the whole network? #de: Ist nur sein Laptop betroffen oder das ganze Netz?
* [Have you become an IP address from the DHCP server, or is it an APIPA address? #q0 #f: Zu technisch, und „become“ heißt „werden“. „Bekommen“ ist „get“ oder „receive“.]
  ~ minutes = minutes - 4
  Mr. Brown: A what? I sell software. I don't know what that is! #de: Eine was? Ich verkaufe Software. Ich weiß nicht, was das ist!
* [Is the internet kaputt for everybody? #q1 #f: Die Frage ist gut, aber „kaputt“ versteht nicht jeder. Besser: „Is the internet down for everyone?“]
  Mr. Brown: Kaputt? You mean broken? No, my colleague is online in the same room. #de: Kaputt? Sie meinen defekt? Nein, meine Kollegin ist im selben Raum online.
* [Is anyone else in the room having the same problem? #q2 #f: Eine einfache Frage, die das Problem schnell eingrenzt: ein Gerät oder das ganze Netz.]
  Mr. Brown: No. My colleague is online. It's only my laptop. #de: Nein. Meine Kollegin ist online. Es ist nur mein Laptop.
- -> check

=== check ===
NOTE: So it is probably the laptop. What do you do first? #de: Also liegt es wahrscheinlich am Laptop. Was machst du zuerst?
* [Look at the bottom right of your screen, please. Can you see a small airplane? #q2 #f: Du sagst genau, wo er suchen soll, und fragst nach etwas, das jeder erkennt.]
  Mr. Brown: Yes, there is an airplane. What does that mean? #de: Ja, da ist ein Flugzeug. Was bedeutet das?
  -> airplane
* [Please restart the laptop. That always helps. #q1 #f: Ein Neustart hilft oft, kostet hier aber Zeit. Schau zuerst nach einer einfachen Ursache.]
  ~ minutes = minutes - 5
  Mr. Brown: It's installing updates now! Five minutes are gone. Okay, it's back, but I'm still offline. There's a small airplane on the screen. #de: Jetzt installiert er Updates! Fünf Minuten sind weg. Okay, er ist wieder da, aber ich bin noch offline. Auf dem Bildschirm ist ein kleines Flugzeug.
  -> airplane
* [Open the command prompt, type "ipconfig /all" and read the whole text to me. #q0 #f: Fachlich möglich, aber für einen gestressten Vertriebsmitarbeiter viel zu kompliziert.]
  ~ minutes = minutes - 4
  Mr. Brown: I can't do that now! There's so much text! And what is this small airplane down here? #de: Das kann ich jetzt nicht! Da ist so viel Text! Und was ist das kleine Flugzeug hier unten?
  -> airplane

=== airplane ===
* [It means that you are in the flight mode. You must go out of it. #q1 #f: Verständlich, aber übersetzt. Es heißt „airplane mode“, und man sagt „turn it off“.]
  Mr. Brown: How do I go out of it? Ah, I can click on it. #de: Wie komme ich da raus? Ach, ich kann es anklicken.
* [Airplane mode is on, so the Wi-Fi is off. Click the symbol to turn it off. #q2 #f: Ursache, Folge, Lösung: drei kurze Teile, sofort verständlich.]
  Mr. Brown: Okay, I clicked it. The airplane is gone. #de: Okay, ich habe es angeklickt. Das Flugzeug ist weg.
* [You turned on airplane mode. Why did you do that? #q0 #f: Die Warum-Frage klingt wie ein Vorwurf. Meistens war es ein Versehen, und die Zeit läuft.]
  Mr. Brown: I didn't do anything! Just tell me how to turn it off! #de: Ich habe nichts gemacht! Sagen Sie mir einfach, wie man ihn ausschaltet!
  NOTE: You tell him to click the symbol. #de: Du sagst ihm, dass er das Symbol anklicken soll.
- {minutes < 10: -> hurry | -> wifi}

=== wifi ===
NOTE: There are still more than ten minutes left. #de: Es sind noch mehr als zehn Minuten Zeit.
* [Great. Now choose the network "Office" and tell me when you are connected. #q2 #f: Ein Schritt nach dem anderen, mit Rückmeldung: „Tell me when …“.]
  Mr. Brown: It's connected. My slides are loading. #de: Er ist verbunden. Meine Folien laden.
* [Now it should go. #q1 #f: „It should go“ heißt „es sollte gehen (weggehen)“. Für „funktionieren“ sagt man „It should work now“.]
  Mr. Brown: Go where? Oh, you mean work. Yes, it's connecting. #de: Wohin gehen? Ach, Sie meinen funktionieren. Ja, er verbindet sich.
* [Good. The rest is easy. You can surely do it alone. #q0 #f: Leg nicht auf, bevor alles funktioniert. Für den Anrufer ist noch nichts gelöst.]
  Mr. Brown: Alone? Please stay on the phone! Okay, now it says "connected". #de: Allein? Bitte bleiben Sie am Telefon! Okay, jetzt steht da „verbunden“.
- -> plan

=== hurry ===
Mr. Brown: It's searching for networks. This takes too long. I only have a few minutes left! #de: Er sucht Netzwerke. Das dauert zu lange. Ich habe nur noch ein paar Minuten!
* [Relax, Mr. Brown. It is only a presentation, and your clients will surely wait for a few minutes. #q0 #f: „Relax“ und „only“ machen das Problem klein. Zeig, dass du es ernst nimmst.]
  Mr. Brown: It's only my biggest client! Oh, wait. Now it's connected. #de: Es ist nur mein größter Kunde! Oh, Moment. Jetzt ist er verbunden.
* [I understand. There's a network cable on the table. Could you plug it in, please? #q2 #f: Verständnis zeigen und eine schnelle Alternative anbieten. Perfekt unter Zeitdruck.]
  Mr. Brown: Yes, I see it. It's in. I'm online! #de: Ja, ich sehe es. Es steckt. Ich bin online!
* [We must wait. Maybe it comes in some minutes. #q1 #f: Ehrlich, aber ohne Plan. „In a few minutes“ ist richtig, und eine Alternative wäre besser.]
  Mr. Brown: Some minutes? My clients are at the door! Oh, now it's connected. #de: Ein paar Minuten? Meine Kunden stehen vor der Tür! Oh, jetzt ist er verbunden.
- -> plan

=== plan ===
Mr. Brown: And what if it happens again during the presentation? #de: Und was, wenn das während der Präsentation noch einmal passiert?
* [Then you can use your phone as a hotspot. I'll text you the steps now. #q2 #f: Ein klarer Plan B mit konkreter Hilfe. „I'll …“ ist richtig für ein spontanes Angebot.]
  Mr. Brown: Perfect. That's a good backup plan. #de: Perfekt. Das ist ein guter Plan B.
* [It won't happen again. I promise it to you a hundred percent. #q0 #f: Versprich nichts, was du nicht kontrollierst. Ein Plan B ist ehrlicher und hilfreicher.]
  Mr. Brown: You can't know that. I'll save my slides on the laptop, just in case. #de: Das können Sie nicht wissen. Ich speichere meine Folien lieber auf dem Laptop.
* [Then you must call me again, and we look together where the problem lies. #q1 #f: Freundlich gemeint, aber während der Präsentation kann er nicht telefonieren. Und: „We'll look“ statt „we look“.]
  Mr. Brown: During the presentation? Hmm. I'll save my slides on the laptop. #de: Während der Präsentation? Hm. Ich speichere meine Folien auf dem Laptop.
- -> finish

=== finish ===
{
- mood >= 4:
  Mr. Brown: You saved my day! I'll tell your boss how good you are. Here come my clients. Bye! #de: Sie haben mir den Tag gerettet! Ich sage Ihrem Chef, wie gut Sie sind. Da kommen meine Kunden. Tschüss!
- mood >= 2:
  Mr. Brown: Okay, it works. Thanks. I have to go now. #de: Okay, es funktioniert. Danke. Ich muss jetzt los.
- else:
  Mr. Brown: Finally! That was really stressful. Goodbye. #de: Endlich! Das war wirklich stressig. Auf Wiederhören.
}
-> END
