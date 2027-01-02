# title: After the Breach
# de: Nach dem Datenleck
# cat: inc
# level: C2
# lf: LF11b
# partner: Ms. Okafor
# job: Journalistin
# role: Bei deiner Firma wurden Kundendaten gestohlen. Du sprichst für die IT mit einer Fachjournalistin. Die Untersuchung läuft noch.
# goal: Bleib ehrlich und präzise, ohne zu spekulieren, und lass dir keine Worte in den Mund legen.
# p: speculate about the cause = über die Ursache spekulieren
# p: an ongoing investigation = eine laufende Untersuchung
# p: play down the damage = den Schaden herunterspielen
# p: put words in someone's mouth = jemandem Worte in den Mund legen
# p: in hindsight = im Nachhinein
# p: rebuild trust = Vertrauen wiederherstellen
VAR mood = 3
VAR quote = false
-> start

=== start ===
Ms. Okafor: Thanks for making the time. Let me put it bluntly: your customers' data was sitting there for the taking, wasn't it? #de: Danke, dass Sie sich die Zeit nehmen. Ich frage ganz direkt: Die Daten Ihrer Kunden lagen zum Mitnehmen bereit, nicht wahr?
* [That's not how I'd characterize it. Someone broke in, and we're establishing how. #q2 #f: Du weist das Bild zurück, ohne es zu wiederholen, und sagst dann, was feststeht. „Establish“ ist sachlicher als „find out“.]
  Ms. Okafor: Fair enough. Then let's talk about what you have established. #de: In Ordnung. Dann sprechen wir darüber, was Sie bereits wissen.
* [No, the data was not there for the taking. #q1 #f: Korrekt, aber du wiederholst ihr Bild. In der Überschrift steht dann genau diese Formulierung mit deinem Namen.]
  Ms. Okafor: "Not there for the taking." May I quote you on that? #de: „Nicht zum Mitnehmen bereit.“ Darf ich Sie damit zitieren?
  ~ quote = true
* [I find your question rather insulting, and frankly I'd expected better from a publication like yours. #q0 #f: Du greifst die Journalistin an. Das wirkt, als hättest du etwas zu verbergen.]
  Ms. Okafor: I'm sure your customers find the situation rather insulting, too. #de: Ihre Kunden finden die Lage sicher auch ziemlich beleidigend.
- -> cause

=== cause ===
Ms. Okafor: I'm told an administrator ignored a security update for weeks. Is that what happened? #de: Mir wurde gesagt, ein Administrator habe wochenlang ein Sicherheitsupdate ignoriert. Ist das so passiert?
* [Between you and me, he was overworked, and it was bound to happen at some point. #q0 #f: Gegenüber der Presse ist nichts „unter uns“. Außerdem gibst du einem Kollegen die Schuld, bevor etwas feststeht.]
  Ms. Okafor: Bound to happen? That's quite an admission. #de: Zwangsläufig? Das ist ein ziemliches Eingeständnis.
  ~ quote = true
* [No comment. #q1 #f: Zulässig, aber viele hören darin ein Ja. Sag lieber, warum du noch nicht antworten kannst und wann du es kannst.]
  Ms. Okafor: You do realize how that will read in print? #de: Ihnen ist klar, wie das gedruckt wirkt?
* [I'd be speculating if I answered that now. Once the findings are confirmed, we'll publish them, flattering or not. #q2 #f: Du begründest, warum du nicht antwortest, und gibst eine Zusage. „Flattering or not“ zeigt, dass ihr auch Unangenehmes veröffentlicht.]
  Ms. Okafor: Flattering or not. I'll hold you to that. #de: Schmeichelhaft oder nicht. Ich werde Sie daran erinnern.
- -> scale

=== scale ===
NOTE: So far, 4,200 accounts are known to be affected. The number may still rise. #de: Bisher sind 4.200 betroffene Konten bekannt. Die Zahl kann noch steigen.
* [Only 4,200 customers were affected, which is a tiny share of our total. #q0 #f: „Only“ und „tiny“ spielen den Schaden herunter. Für jeden Betroffenen ist es ein ganzes Konto.]
  Ms. Okafor: Only? I doubt those 4,200 people would put it like that. #de: Nur? Ich bezweifle, dass diese 4.200 Menschen das so sagen würden.
* [We know of 4,200 accounts so far, and I wouldn't rule out that figure rising. #q2 #f: Genaue Zahl, klarer Stand und eine vorsichtige Aussage zur Zukunft. So musst du später nichts zurücknehmen.]
  Ms. Okafor: I appreciate the candor. Most companies wait until someone else corrects the number. #de: Ich schätze die Offenheit. Die meisten Firmen warten, bis jemand anders die Zahl korrigiert.
* [There are 4,200 concerned accounts at the moment, eventually more. #q1 #f: Zwei Fallen: „affected accounts“, denn „concerned“ heißt hier „besorgt“. „Eventually more“ heißt „am Ende sicher mehr“, nicht „eventuell“.]
  Ms. Okafor: Eventually more? So you already know that it will be worse? #de: Am Ende mehr? Sie wissen also schon, dass es schlimmer wird?
- -> trap

=== trap ===
Ms. Okafor: So, in other words, you were negligent, but at least you're honest about it. #de: Mit anderen Worten: Sie waren fahrlässig, aber immerhin gehen Sie ehrlich damit um.
* [I'd accept the second half of that sentence. Whether we were negligent is for the investigation to determine. #q2 #f: Elegant getrennt: Das Lob nimmst du an, die Unterstellung nicht. Der trockene Ton hält die Stimmung locker.]
  Ms. Okafor: Nicely sidestepped. Point taken. #de: Geschickt ausgewichen. Verstanden.
* [Yes, you could say that, I suppose. #q0 #f: Aus Höflichkeit hast du „fahrlässig“ bestätigt. Das Wort hat rechtliche Folgen.]
  Ms. Okafor: I could, and now I will. #de: Könnte ich, und jetzt werde ich es auch.
  ~ quote = true
* [Please don't put words in my mouth. I didn't say this. #q1 #f: Inhaltlich richtig, aber schroff. Und sie erfährt nicht, was du stattdessen sagst.]
  Ms. Okafor: Then by all means, tell me what you would say. #de: Dann sagen Sie mir doch gern, was Sie sagen würden.
- -> last

=== last ===
Ms. Okafor: Last question. Why should anyone trust you with their data again? #de: Letzte Frage. Warum sollte Ihnen jemals wieder jemand seine Daten anvertrauen?
* [Because we take the security of our customers very seriously. #q1 #f: Diesen Satz sagt jede Firma nach jedem Vorfall. Er ist richtig und wirkt trotzdem leer.]
  Ms. Okafor: I have that sentence in my files about forty times. #de: Diesen Satz habe ich ungefähr vierzigmal in meinen Unterlagen.
* [Honestly, people forget these things quickly, so I'm not losing any sleep over it. #q0 #f: Das klingt gleichgültig und wäre ein perfektes Zitat gegen euch. „Lose sleep over“ heißt „sich Sorgen machen“.]
  Ms. Okafor: Remarkable. I'm not sure your customers will forget that quote. #de: Bemerkenswert. Ich bin nicht sicher, ob Ihre Kunden dieses Zitat vergessen.
  ~ quote = true
* [I wouldn't ask them to take it on faith. Judge us by what we publish and change. #q2 #f: Du bittest nicht um Vertrauen, sondern bietest etwas Prüfbares an. „Take something on faith“ heißt „etwas ungeprüft glauben“.]
  Ms. Okafor: That's the first answer today that I haven't heard before. #de: Das ist die erste Antwort heute, die ich noch nicht kannte.
- -> finish

=== finish ===
{
- mood >= 4:
  Ms. Okafor: You've been straight with me, and the article will reflect that. #de: Sie waren offen zu mir, und das wird man dem Artikel anmerken.
- mood >= 2:
  Ms. Okafor: Thank you. I'll send you your quotes before we publish. #de: Danke. Ich schicke Ihnen Ihre Zitate, bevor wir veröffentlichen.
- else:
  Ms. Okafor: Thank you. I think I have everything I need. #de: Danke. Ich glaube, ich habe alles, was ich brauche.
}
{quote: NOTE: The next morning, one of your sentences is the headline. #de: Am nächsten Morgen ist einer deiner Sätze die Überschrift. | NOTE: The article is critical but fair. Nobody in the company has to correct anything. #de: Der Artikel ist kritisch, aber fair. Niemand in der Firma muss etwas richtigstellen.}
-> END
