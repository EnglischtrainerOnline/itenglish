# title: The Hot Server Room
# de: Der heiße Serverraum
# cat: inc
# level: A2–B1
# lf: LF11b
# partner: Ms. Yilmaz
# job: Teamleiterin IT
# role: Du machst Frühdienst in der IT. Im Serverraum ist es viel zu warm. Du rufst deine Teamleiterin an.
# goal: Melde den Vorfall kurz und genau: Was ist passiert, wann, welche Folgen gibt es, was hast du getan?
# p: report an incident = einen Vorfall melden
# p: the air conditioning failed = die Klimaanlage ist ausgefallen
# p: shut down a server = einen Server herunterfahren
# p: call a technician = einen Techniker rufen
# p: check the temperature = die Temperatur prüfen
# p: write an incident report = einen Vorfallbericht schreiben
VAR mood = 3
VAR safe = false
-> start

=== start ===
NOTE: It is 7:10 a.m. The display in the server room shows 34 degrees Celsius. The air conditioning is off. #de: Es ist 7:10 Uhr. Die Anzeige im Serverraum zeigt 34 Grad Celsius. Die Klimaanlage ist aus.
Ms. Yilmaz: Yilmaz speaking. #de: Yilmaz am Apparat.
* [Good morning. We have a problem in the server room. It's 34 degrees in there. #q2 #f: Ort und Fakt in zwei kurzen Sätzen. Genau so beginnt eine gute Meldung.]
  Ms. Yilmaz: 34 degrees? That's far too hot. What happened? #de: 34 Grad? Das ist viel zu heiß. Was ist passiert?
* [Good morning, how are you? I hope I don't disturb you. I wanted to ask you something, if you have time. #q1 #f: Sehr höflich, aber bei einem Notfall zu langsam. Nenne das Problem im ersten Satz.]
  Ms. Yilmaz: I'm fine. Is something wrong? You sound nervous. #de: Mir geht es gut. Stimmt etwas nicht? Sie klingen nervös.
  NOTE: You tell her that the server room is 34 degrees. #de: Du sagst ihr, dass der Serverraum 34 Grad hat.
* [Everything is broken here! It's a catastrophe! #q0 #f: Panik ohne Fakten. Deine Teamleiterin weiß noch nicht, was los ist. Bleib konkret.]
  Ms. Yilmaz: Calm down, please. What exactly is broken? #de: Beruhigen Sie sich bitte. Was genau ist kaputt?
  NOTE: You tell her that the server room is 34 degrees. #de: Du sagst ihr, dass der Serverraum 34 Grad hat.
- -> cause

=== cause ===
* [The climate is out. I don't know why. #q1 #f: „The climate“ ist das Klima der Erde. Die Klimaanlage heißt „the air conditioning“ oder kurz „the AC“.]
  Ms. Yilmaz: The climate? Ah, the air conditioning. Since when? #de: Das Klima? Ach so, die Klimaanlage. Seit wann?
* [Somebody has surely turned off the air conditioning to save money again. #q0 #f: Das ist eine Vermutung und eine Anschuldigung. Melde nur, was du sicher weißt.]
  Ms. Yilmaz: Do you know that, or do you only think it? #de: Wissen Sie das, oder glauben Sie es nur?
  NOTE: You don't know it. You only know that the AC is off. #de: Du weißt es nicht. Du weißt nur, dass die Klimaanlage aus ist.
* [The air conditioning isn't working. I don't know the reason yet. #q2 #f: Fakt und offene Frage sauber getrennt. „Yet“ zeigt: Du suchst weiter.]
  Ms. Yilmaz: Okay. Do you know when it stopped? #de: Okay. Wissen Sie, wann sie ausgefallen ist?
- -> time

=== time ===
NOTE: The log shows: the AC stopped at 3:40 a.m. #de: Das Protokoll zeigt: Die Klimaanlage fiel um 3:40 Uhr aus.
* [The log says it stopped at 3:40 a.m. #q2 #f: Uhrzeit plus Quelle: kurz und nachprüfbar. Bei einem Zeitpunkt steht das Simple Past.]
  Ms. Yilmaz: So more than three hours ago. Thank you, that helps. #de: Also vor mehr als drei Stunden. Danke, das hilft.
* [It has stopped at 3:40 a.m. in the night, says the log. #q1 #f: Mit einer Uhrzeit steht das Simple Past: „It stopped at 3:40 a.m.“ „In the night“ ist überflüssig.]
  Ms. Yilmaz: At 3:40. All right. #de: Um 3:40 Uhr. In Ordnung.
* [Some time in the night, I guess. #q0 #f: Zu ungenau, obwohl die Zeit im Protokoll steht. Prüfe die Daten, bevor du antwortest.]
  Ms. Yilmaz: Please look at the log. I need the exact time. #de: Bitte sehen Sie ins Protokoll. Ich brauche die genaue Zeit.
  NOTE: You look at the log and tell her the time. #de: Du siehst ins Protokoll und nennst ihr die Zeit.
- -> action

=== action ===
Ms. Yilmaz: Are the servers still running? What have you done so far? #de: Laufen die Server noch? Was haben Sie bisher getan?
* [I haven't done anything yet. I wanted to wait for you, because you are the boss. #q0 #f: Ehrlich, aber die Zeit läuft. Einfache Schritte wie das Öffnen der Tür kannst du sofort machen.]
  Ms. Yilmaz: Then please act now. We could lose data! #de: Dann handeln Sie bitte jetzt. Wir könnten Daten verlieren!
  -> decide
* [Yes, they are. I've opened the door and put a fan in the room. #q2 #f: Du beantwortest beide Fragen. Das Present Perfect passt: Es zählt das Ergebnis jetzt.]
  ~ safe = true
  Ms. Yilmaz: Good thinking. How is the temperature now? #de: Gut mitgedacht. Wie ist die Temperatur jetzt?
  NOTE: The display shows 32 degrees. You tell her. #de: Die Anzeige zeigt 32 Grad. Du sagst es ihr.
  -> decide
* [I make the door open, and I search for a ventilator now. #q1 #f: „Ventilator“ ist ein Beatmungsgerät. Du meinst „a fan“. Und: „I'm opening the door.“]
  ~ safe = true
  Ms. Yilmaz: A ventilator? You mean a fan. Yes, please do that. #de: Ein Beatmungsgerät? Sie meinen einen Ventilator. Ja, bitte machen Sie das.
  -> decide

=== decide ===
{safe: NOTE: The room cools down a little, but it is still too hot. #de: Der Raum kühlt etwas ab, ist aber immer noch zu heiß. | NOTE: The display now shows 36 degrees. You open the door. #de: Die Anzeige zeigt jetzt 36 Grad. Du öffnest die Tür.}
* [Should I shut down the test servers first? Nobody needs them right now. #q2 #f: Ein guter Vorschlag als Frage, mit Begründung. Weniger Server erzeugen weniger Wärme.]
  Ms. Yilmaz: Yes, please. Start with the test servers, and leave the mail server on. #de: Ja, bitte. Beginnen Sie mit den Testservern und lassen Sie den Mailserver an.
* [I shut now all servers down, okay? Then we are on the safe side. #q0 #f: Dann steht die ganze Firma still. Schlag kleine Schritte vor und frag nach der Reihenfolge.]
  Ms. Yilmaz: No, stop! Not all of them. Start with the test servers, please. #de: Nein, stopp! Nicht alle. Beginnen Sie bitte mit den Testservern.
* [I'm not sure about the servers. What should I do with them now, in your opinion? #q1 #f: Fragen ist erlaubt. Noch besser ist ein eigener Vorschlag: „Should I …?“]
  Ms. Yilmaz: Shut down the test servers first. We don't need them today. #de: Fahren Sie zuerst die Testserver herunter. Wir brauchen sie heute nicht.
- -> technician

=== technician ===
Ms. Yilmaz: Good. And did you call the AC technician? #de: Gut. Und haben Sie den Klimatechniker angerufen?
* [Yes. He'll be here at 8:30. #q2 #f: Kurz, vollständig, mit Uhrzeit. Mehr braucht deine Teamleiterin nicht.]
  Ms. Yilmaz: Excellent. Then I'll be there at 8:15. #de: Ausgezeichnet. Dann bin ich um 8:15 Uhr da.
* [No, because I don't have the number, and nobody told me that this is my task. #q0 #f: Das klingt nach einer Ausrede. Besser: „Not yet. Could you give me the number, please?“]
  Ms. Yilmaz: The number is on the door of the server room. Please call him now. #de: Die Nummer steht an der Tür des Serverraums. Bitte rufen Sie ihn jetzt an.
* [He comes then at half nine. #q1 #f: Vorsicht: „half nine“ bedeutet im britischen Englisch 9:30 Uhr. Eindeutig ist „at 8:30“.]
  Ms. Yilmaz: At 9:30? That's too late! #de: Um 9:30 Uhr? Das ist zu spät!
  NOTE: You explain that you mean 8:30. #de: Du erklärst, dass du 8:30 Uhr meinst.
- -> report

=== report ===
NOTE: At 10 a.m., everything is fine again. You write the incident report. Which sentence is best? #de: Um 10 Uhr ist alles wieder in Ordnung. Du schreibst den Vorfallbericht. Welcher Satz ist am besten?
* [The air conditioning has a defect in the night, and it was super hot in the room, but we fixed it. #q0 #f: Falsche Zeitform, Umgangssprache und keine Zahlen. Ein Bericht braucht genaue Angaben.]
  NOTE: Ms. Yilmaz sends the report back. "Please add the times and the temperature." #de: Frau Yilmaz schickt den Bericht zurück. „Bitte ergänzen Sie die Uhrzeiten und die Temperatur.“
* [At 3:40 a.m., the air conditioning failed, and the temperature rose to 34 °C. #q2 #f: Zeit, Ereignis, Folge, Messwert: sachlich und im Simple Past.]
  NOTE: Ms. Yilmaz reads the report and signs it. #de: Frau Yilmaz liest den Bericht und unterschreibt ihn.
* [At 3:40 a.m., the air conditioning has failed. The temperature was too high. #q1 #f: Fast: Mit der Uhrzeit heißt es „failed“. Und „too high“ ist ungenau, nenne den Wert.]
  NOTE: Ms. Yilmaz corrects one verb and adds the temperature. #de: Frau Yilmaz korrigiert ein Verb und ergänzt die Temperatur.
- -> finish

=== finish ===
{
- mood >= 4:
  Ms. Yilmaz: You stayed calm and gave me clear facts. Because of you, we didn't lose any data. Well done! #de: Sie sind ruhig geblieben und haben mir klare Fakten gegeben. Dank Ihnen haben wir keine Daten verloren. Gut gemacht!
- mood >= 2:
  Ms. Yilmaz: Thank you for your call. Next time, please start with the most important facts. #de: Danke für Ihren Anruf. Beginnen Sie nächstes Mal bitte mit den wichtigsten Fakten.
- else:
  Ms. Yilmaz: We were lucky today. Let's practice emergency calls together this week. #de: Heute hatten wir Glück. Lassen Sie uns diese Woche zusammen Notfallanrufe üben.
}
-> END
