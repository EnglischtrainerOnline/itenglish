# title: The Backup Budget
# de: Das Budget für die Datensicherung
# cat: meet
# level: C1
# lf: LF11b
# partner: Ms. Hartwig
# job: kaufmännische Leiterin
# role: Du bist für die Server verantwortlich. Die kaufmännische Leiterin möchte das Geld für die Datensicherung an einem zweiten Standort streichen.
# goal: Argumentiere sachlich, geh auf ihre Sorgen ein und finde einen Kompromiss.
# p: bear the risk = das Risiko tragen
# p: a worst-case scenario = ein Szenario für den schlimmsten Fall
# p: recover from an outage = sich von einem Ausfall erholen
# p: cut costs across the board = Kosten in allen Bereichen senken
# p: put a figure on something = etwas beziffern
# p: a viable alternative = eine tragfähige Alternative
VAR mood = 3
VAR figures = false
-> start

=== start ===
Ms. Hartwig: I'll come straight to the point. We're paying for a second backup site that we haven't needed once in four years. I'm inclined to cancel it. #de: Ich komme gleich zur Sache. Wir bezahlen für einen zweiten Backup-Standort, den wir in vier Jahren kein einziges Mal gebraucht haben. Ich neige dazu, ihn zu kündigen.
* [With all due respect, that would be extremely irresponsible, and anyone who understands IT would tell you so. #q0 #f: „With all due respect“ leitet hier einen Angriff ein. Du sprichst ihr die Kompetenz ab, statt ein Argument zu nennen.]
  Ms. Hartwig: I may not understand IT, but I do understand invoices. #de: Ich verstehe vielleicht nichts von IT, aber von Rechnungen durchaus.
* [I can see why it looks that way. May I outline what we'd be giving up before you decide? #q2 #f: Du erkennst ihre Sicht an, ohne zuzustimmen, und bittest um Raum für dein Argument. Die Entscheidung bleibt sichtbar bei ihr.]
  Ms. Hartwig: By all means. But please spare me the acronyms. #de: Nur zu. Aber ersparen Sie mir bitte die Abkürzungen.
* [We need the second site because it is important for our security. #q1 #f: Sprachlich richtig, aber auf C1 zu allgemein. „Wichtig“ überzeugt niemanden, der Kosten senken muss.]
  Ms. Hartwig: Everyone tells me their budget is important. What exactly would happen without it? #de: Jeder sagt mir, sein Budget sei wichtig. Was genau würde ohne ihn passieren?
- -> risk

=== risk ===
NOTE: Explain the risk without technical jargon. #de: Erkläre das Risiko ohne Fachjargon.
* [If a fire broke out here tonight, we'd lose the servers and every copy of our data along with them. #q2 #f: Ein konkretes Bild statt Fachsprache. Der zweite Konditionalsatz hält den Fall bewusst hypothetisch.]
  Ms. Hartwig: I hadn't realized that both were in the same building. #de: Mir war nicht klar, dass sich beides im selben Gebäude befindet.
* [Without geo-redundancy, our RPO and RTO would no longer comply with the 3-2-1 rule. #q0 #f: Fachlich stark, aber sie hat um einfache Sprache gebeten. So verlierst du sie nach wenigen Wörtern.]
  Ms. Hartwig: I asked for no acronyms, and that was three in one sentence. Do you mean everything is stored in one place? #de: Ich wollte keine Abkürzungen, und das waren gleich mehrere in einem Satz. Meinen Sie, dass alles an einem Ort liegt?
* [When it burns here, all our datas are gone. #q1 #f: Die Idee stimmt. Besser: „If there were a fire“, denn „when“ klingt nach einem sicheren Ereignis. „Data“ hat kein Plural-s.]
  Ms. Hartwig: When? I certainly hope it's an if. But I take your point. #de: Wenn es brennt? Ich hoffe doch sehr, dass das nicht feststeht. Aber ich verstehe, was Sie meinen.
- -> cost

=== cost ===
Ms. Hartwig: Still, how likely is that? I can't fund every conceivable disaster. #de: Trotzdem: Wie wahrscheinlich ist das? Ich kann nicht jede denkbare Katastrophe finanzieren.
* [It is not very likely, but it can happen. You never know. #q1 #f: Ehrlich, aber „You never know“ passt zu jeder Ausgabe. Stell Wahrscheinlichkeit und Schaden gegenüber.]
  Ms. Hartwig: That argument would justify buying almost anything. #de: Mit diesem Argument ließe sich fast jeder Kauf rechtfertigen.
* [Highly unlikely, I admit. Yet one week offline would cost us roughly twelve times the annual fee. #q2 #f: Erst ein Zugeständnis, dann eine Zahl, die zählt. Das Zugeständnis macht dich glaubwürdig.]
  ~ figures = true
  Ms. Hartwig: Twelve times? Now that's a figure I can work with. #de: Das Zwölffache? Das ist eine Zahl, mit der ich arbeiten kann.
* [It will almost certainly happen sooner or later, and then everybody is going to blame you personally for it. #q0 #f: Übertreibung und Drohung. Beides schadet deiner Glaubwürdigkeit, auch wenn das Anliegen richtig ist.]
  Ms. Hartwig: I don't respond well to scare tactics. #de: Auf Panikmache reagiere ich nicht gut.
- -> option

=== option ===
Ms. Hartwig: Suppose I accept the principle. I still have to save fifteen percent. #de: Angenommen, ich akzeptiere das Prinzip. Ich muss trotzdem fünfzehn Prozent einsparen.
* [Then you'll have to save it in another department. Ours has already given enough over the past few years. #q0 #f: Du schiebst das Problem weg. Wer verhandelt, bringt eine Option mit.]
  Ms. Hartwig: Every department says that. I was hoping for a proposal. #de: Das sagt jede Abteilung. Ich hatte auf einen Vorschlag gehofft.
* [What if we backed up only the critical systems off-site? That alone would cover most of the savings. #q2 #f: „What if we …?“ lädt zum gemeinsamen Denken ein. Du gibst etwas nach, aber nicht beim Kern.]
  Ms. Hartwig: That sounds like a viable alternative. Which systems would you consider critical? #de: Das klingt nach einer tragfähigen Alternative. Welche Systeme halten Sie für kritisch?
* [We could maybe make it a little bit smaller, if it must be. #q1 #f: Zu vage, und „if it must be“ ist wörtlich übersetzt. Sag „if need be“ und nenne, was kleiner wird.]
  Ms. Hartwig: Smaller in what way? I need something I can put in writing. #de: Inwiefern kleiner? Ich brauche etwas, das ich schriftlich festhalten kann.
- -> close

=== close ===
NOTE: The meeting is coming to an end. Make sure that there is a clear next step. #de: Das Gespräch geht zu Ende. Sorge für einen klaren nächsten Schritt.
* [So we are agreed. I will send you something soon. #q1 #f: „Something soon“ verpflichtet zu nichts. Nenne Inhalt und Termin.]
  Ms. Hartwig: Something? Make it a list with costs, please, and by Thursday. #de: Etwas? Bitte eine Liste mit Kosten, und zwar bis Donnerstag.
* [I'll let you have two costed options by Thursday. Could we hold off on canceling until then? #q2 #f: Inhalt, Termin und eine klare Bitte. „Hold off on“ heißt „mit etwas noch warten“.]
  Ms. Hartwig: Agreed. Nothing will be canceled before Thursday. #de: Einverstanden. Vor Donnerstag wird nichts gekündigt.
* [Fine, but please put it in writing that you were warned about all of this by me today. #q0 #f: Das beendet das Gespräch mit Misstrauen. Ein Protokoll mit Risiken kannst du sachlich nachreichen.]
  Ms. Hartwig: I see. In that case, send me your concerns by Thursday. #de: Verstehe. Dann schicken Sie mir Ihre Bedenken bis Donnerstag.
- -> finish

=== finish ===
{
- mood >= 4:
  Ms. Hartwig: I came in determined to cancel this, and you've changed my mind. I wish every budget talk were like that. #de: Ich war entschlossen, das zu streichen, und Sie haben mich umgestimmt. Ich wünschte, jedes Budgetgespräch liefe so.
- mood >= 2:
  Ms. Hartwig: I'm not entirely convinced, but I'll look at your options with an open mind. #de: Ich bin nicht völlig überzeugt, aber ich sehe mir Ihre Optionen unvoreingenommen an.
- else:
  Ms. Hartwig: To be frank, this conversation hasn't helped your case. #de: Offen gesagt hat dieses Gespräch Ihrem Anliegen nicht geholfen.
}
{figures: NOTE: Your comparison of costs later appears in her report to the board. #de: Dein Kostenvergleich taucht später in ihrem Bericht an den Vorstand auf. | NOTE: Afterwards you think: one good figure would have said more than all those words. #de: Danach denkst du: Eine gute Zahl hätte mehr gesagt als all die Worte.}
-> END
