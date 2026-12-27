# title: Ten New Laptops
# de: Zehn neue Laptops
# cat: meet
# level: A2–B1
# lf: LF2
# partner: Ms. Rossi
# job: Architekturbüro
# role: Du arbeitest in einem IT-Systemhaus. Die Chefin eines kleinen Architekturbüros möchte neue Laptops kaufen.
# goal: Finde heraus, was die Kundin wirklich braucht, und empfiehl eine passende Lösung.
# p: ask about the requirements = nach den Anforderungen fragen
# p: stay within the budget = im Budget bleiben
# p: recommend a suitable device = ein geeignetes Gerät empfehlen
# p: a dedicated graphics card = eine separate Grafikkarte
# p: extend the warranty = die Garantie verlängern
# p: send a written offer = ein schriftliches Angebot schicken
VAR mood = 3
VAR needs = false
-> start

=== start ===
NOTE: Ms. Rossi comes into your meeting room. #de: Frau Rossi kommt in euren Besprechungsraum.
* [Hello, Ms. Rossi. Nice to meet you. Can I get you something to drink? #q2 #f: Beim ersten Treffen: „Nice to meet you“. Ein Getränk anzubieten ist ein guter Einstieg.]
  Ms. Rossi: Nice to meet you too. A coffee would be great, thank you. #de: Freut mich auch. Ein Kaffee wäre toll, danke.
* [Hello, Ms. Rossi. Take place, please. We can begin at once with the laptops. #q1 #f: „Take place“ heißt „stattfinden“. Richtig: „Please have a seat.“]
  Ms. Rossi: Thank you. I'll sit here. #de: Danke. Ich setze mich hierhin.
* [Ah, you're here. Sit down. #q0 #f: „Sit down“ ohne „please“ klingt wie ein Befehl. Besser: „Please have a seat.“]
  Ms. Rossi: Um, hello. All right. #de: Äh, hallo. In Ordnung.
- Ms. Rossi: We are an architecture office with ten people. Our computers are very old, so we want ten new laptops. #de: Wir sind ein Architekturbüro mit zehn Leuten. Unsere Computer sind sehr alt, deshalb möchten wir zehn neue Laptops.
-> needs1

=== needs1 ===
* [Good. Our best laptop has a Core Ultra 9, 64 gigabytes of DDR5 and a two-terabyte NVMe SSD. #q0 #f: Du empfiehlst etwas, bevor du die Anforderungen kennst. Stelle zuerst Fragen.]
  Ms. Rossi: That sounds expensive. And I don't know what these numbers mean. #de: Das klingt teuer. Und ich weiß nicht, was diese Zahlen bedeuten.
  -> needs2
* [What do you need the laptops for in your daily work? #q2 #f: Eine offene Frage nach der Nutzung ist der beste Start für jede Beratung.]
  ~ needs = true
  Ms. Rossi: Six of us make 3D models of buildings. The other four mostly write e-mails and documents. #de: Sechs von uns erstellen 3D-Modelle von Gebäuden. Die anderen vier schreiben meistens E-Mails und Dokumente.
  -> budget
* [Do you want cheap laptops or good ones? #q1 #f: Eine Entweder-oder-Frage drängt die Kundin. Frag lieber offen, wofür sie die Geräte braucht.]
  Ms. Rossi: Good ones, of course. But not too expensive. #de: Gute natürlich. Aber nicht zu teuer.
  -> needs2

=== needs2 ===
NOTE: You still don't know what the people in the office do every day. #de: Du weißt noch nicht, was die Leute im Büro jeden Tag machen.
* [Which programs do your employees use every day? #q2 #f: Mit der Software bestimmst du die Hardware. Diese Frage kann jeder Kunde beantworten.]
  ~ needs = true
  Ms. Rossi: Good question. Six of us use CAD software for 3D models. The other four only need e-mail and Office. #de: Gute Frage. Sechs von uns nutzen CAD-Software für 3D-Modelle. Die anderen vier brauchen nur E-Mail und Office.
* [How much RAM do you want? Sixteen or thirty-two gigabytes? #q1 #f: Die Kundin kann das nicht wissen. Frag nach den Programmen und übersetze das selbst in Technik.]
  Ms. Rossi: I don't know. You are the expert. We use CAD software for 3D models, if that helps. #de: Ich weiß nicht. Sie sind der Experte. Wir nutzen CAD-Software für 3D-Modelle, falls das hilft.
* [Then I would just take the most expensive one for all ten. You can never go wrong with that. #q0 #f: Das ist keine Beratung. Nicht alle brauchen teure Geräte, und die Kundin verliert Vertrauen.]
  Ms. Rossi: Really? Six of us make 3D models, but the other four only write e-mails. #de: Wirklich? Sechs von uns erstellen 3D-Modelle, aber die anderen vier schreiben nur E-Mails.
- -> budget

=== budget ===
NOTE: Now you need to know the budget. #de: Jetzt musst du das Budget kennen.
* [How much money do you have? #q0 #f: So direkt fragt man nicht. Es klingt, als ginge es um das private Konto.]
  Ms. Rossi: Excuse me? I'd rather talk about the budget for the laptops. It's about 15,000 euros. #de: Wie bitte? Ich spreche lieber über das Budget für die Laptops. Es sind etwa 15.000 Euro.
* [May I ask what budget you have in mind? #q2 #f: „May I ask …“ macht eine heikle Frage höflich. „Have in mind“ lässt Spielraum.]
  Ms. Rossi: Sure. We have about 15,000 euros for everything. #de: Klar. Wir haben etwa 15.000 Euro für alles.
* [And what is with the budget for the ten laptops? #q1 #f: Wörtlich aus dem Deutschen. Richtig: „What about the budget?“]
  Ms. Rossi: You mean, what is our budget? About 15,000 euros. #de: Sie meinen, wie hoch unser Budget ist? Etwa 15.000 Euro.
- -> recommend

=== recommend ===
{needs: NOTE: Six people work with 3D models, four write e-mails, and the budget is 15,000 euros. #de: Sechs Personen arbeiten mit 3D-Modellen, vier schreiben E-Mails, und das Budget beträgt 15.000 Euro. | NOTE: Now you know enough: there are 3D users and e-mail users, and the budget is 15,000 euros. #de: Jetzt weißt du genug: Es gibt 3D-Nutzer und E-Mail-Nutzer, und das Budget beträgt 15.000 Euro.}
* [I'd recommend two models: six powerful laptops for the 3D work and four simple ones for the office. #q2 #f: Die Empfehlung passt zum Bedarf und spart Geld. „I'd recommend …“ ist höflich und klar.]
  Ms. Rossi: That makes sense. So we only pay for what we need. #de: Das ist sinnvoll. Dann bezahlen wir nur, was wir brauchen.
* [You must take ten powerful workstations with a dedicated graphics card, or your people will complain every day. #q0 #f: „You must“ setzt unter Druck, und zehn Workstations sprengen das Budget.]
  Ms. Rossi: Must I? The four office people don't need that. Can't we buy two different models? #de: Muss ich? Die vier im Büro brauchen das nicht. Können wir nicht zwei verschiedene Modelle kaufen?
* [I recommend you to buy ten equal laptops. #q1 #f: Grammatik: „I recommend buying …“ Außerdem heißt „gleich“ hier „identical“, und nicht alle brauchen dasselbe.]
  Ms. Rossi: Is that necessary? Maybe we could buy two different models. #de: Ist das nötig? Vielleicht könnten wir zwei verschiedene Modelle kaufen.
- -> why

=== why ===
Ms. Rossi: Why do the 3D people need a different laptop? #de: Warum brauchen die 3D-Leute einen anderen Laptop?
* [Because CAD applications offload the rendering pipeline to the GPU via DirectX or OpenGL. #q1 #f: Richtig, aber nur für Fachleute. Nenne lieber den Nutzen für die Kundin.]
  Ms. Rossi: I see. Or rather, I don't. But I trust you. #de: Verstehe. Oder eher nicht. Aber ich vertraue Ihnen.
* [It's difficult to explain. Believe me. #q0 #f: Das wirkt unsicher oder überheblich. Ein einfacher Satz mit dem Nutzen reicht.]
  Ms. Rossi: I'd like to understand what I'm paying for. #de: Ich möchte verstehen, wofür ich bezahle.
  NOTE: You explain that these laptops have a graphics card for 3D models. #de: Du erklärst, dass diese Laptops eine Grafikkarte für 3D-Modelle haben.
* [They have their own graphics card, so large 3D models run smoothly. #q2 #f: Merkmal plus Nutzen, verbunden mit „so“. So versteht es jeder Kunde.]
  Ms. Rossi: Great. Our models are very slow at the moment. #de: Super. Unsere Modelle laufen im Moment sehr langsam.
- -> next

=== next ===
* [So, that's all from me. Do you want to buy them now or not? #q0 #f: Zu viel Druck. Bei 15.000 Euro möchte die Kundin in Ruhe entscheiden.]
  Ms. Rossi: Not today. I need a written offer first. #de: Nicht heute. Ich brauche zuerst ein schriftliches Angebot.
* [I'll send you a written offer by Thursday. Is that all right for you? #q2 #f: Nächster Schritt mit Termin. „By Thursday“ heißt „bis spätestens Donnerstag“.]
  Ms. Rossi: Thursday is perfect. #de: Donnerstag ist perfekt.
* [I send you an offer until Thursday. #q1 #f: Zwei Klassiker: „I'll send“ für ein Versprechen und „by“ statt „until“ für einen spätesten Termin.]
  Ms. Rossi: By Thursday? Okay, that's fine. #de: Bis Donnerstag? Okay, das passt.
- -> finish

=== finish ===
{
- mood >= 4:
  Ms. Rossi: Thank you. You really listened to us. I'm looking forward to your offer! #de: Danke. Sie haben uns wirklich zugehört. Ich freue mich auf Ihr Angebot!
- mood >= 2:
  Ms. Rossi: Thank you. I'll look at the offer and call you. #de: Danke. Ich sehe mir das Angebot an und rufe Sie an.
- else:
  Ms. Rossi: Thank you. I'll also ask another company for an offer. Goodbye. #de: Danke. Ich frage auch noch eine andere Firma nach einem Angebot. Auf Wiedersehen.
}
-> END
