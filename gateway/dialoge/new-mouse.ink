# title: A New Mouse, Please
# de: Eine neue Maus, bitte
# cat: help
# level: A1
# lf: LF2
# partner: Anna
# job: Büro
# role: Du arbeitest in der IT. Anna aus dem Büro kommt zu dir. Ihre Maus ist kaputt.
# goal: Stell einfache Fragen und hilf Anna freundlich.
# p: a wireless mouse = eine kabellose Maus
# p: an empty battery = eine leere Batterie
# p: a USB cable = ein USB-Kabel
# p: turn on the computer = den Computer einschalten
# p: Can I help you? = Kann ich dir helfen?
# p: You're welcome. = Gern geschehen.
VAR mood = 3
-> start

=== start ===
Anna: Hello. Are you from the IT team? #de: Hallo. Bist du vom IT-Team?
* [Yes, I am. Can I help you? #q2 #f: Kurze Antwort mit „I am“ und dann die freundliche Frage. Sehr gut.]
  Anna: Yes, please. My mouse doesn't work. #de: Ja, bitte. Meine Maus funktioniert nicht.
* [Yes. What want you? #q1 #f: Fragen brauchen „do“: „What do you want?“ Freundlicher ist: „Can I help you?“]
  Anna: I need help. My mouse doesn't work. #de: Ich brauche Hilfe. Meine Maus funktioniert nicht.
* [Yes, but I don't have time for you today. #q0 #f: Das klingt unfreundlich. Frag zuerst, was Anna braucht.]
  Anna: Oh. It's only a small problem. My mouse doesn't work. #de: Oh. Es ist nur ein kleines Problem. Meine Maus funktioniert nicht.
- -> which

=== which ===
NOTE: You want to know more about the mouse. #de: Du möchtest mehr über die Maus wissen.
* [Has your mouse a cable? #q1 #f: Man versteht dich. Richtig ist: „Does your mouse have a cable?“]
  Anna: A cable? No, it is a wireless mouse. #de: Ein Kabel? Nein, es ist eine kabellose Maus.
* [Is it a wireless mouse? #q2 #f: Eine einfache und klare Frage mit „Is it …?“]
  Anna: Yes, it is. It is black and very old. #de: Ja. Sie ist schwarz und sehr alt.
* [Why do you always break your things? #q0 #f: Das ist ein Vorwurf. Frag nach der Maus, nicht nach Annas Fehlern.]
  Anna: I don't break things! The mouse is just old. It is a wireless mouse. #de: Ich mache nichts kaputt! Die Maus ist nur alt. Es ist eine kabellose Maus.
- -> battery

=== battery ===
NOTE: Maybe the battery is empty. #de: Vielleicht ist die Batterie leer.
* [I don't know what is wrong, so please ask another person. #q0 #f: Gib nicht so schnell auf. Oft ist nur die Batterie leer.]
  Anna: But you are the IT team! Is it the battery? #de: Aber du bist doch das IT-Team! Ist es die Batterie?
* [Here is a new battery. Please try it. #q2 #f: Hilfe geben und höflich bitten. „Please“ macht den Satz freundlich.]
  Anna: Thank you. One moment. No, it still doesn't work. #de: Danke. Einen Moment. Nein, sie funktioniert immer noch nicht.
* [You must a new battery take. #q1 #f: Das Verb steht direkt nach „must“: „You must take a new battery.“]
  Anna: Okay, I take a new battery. Hmm, it still doesn't work. #de: Okay, ich nehme eine neue Batterie. Hm, sie funktioniert immer noch nicht.
- -> newone

=== newone ===
Anna: Do you have another mouse? #de: Hast du eine andere Maus?
* [Yes, I have a new mouse for you. It has a cable. Is that okay? #q2 #f: Ein Angebot und eine Frage. So kann Anna selbst entscheiden.]
  Anna: Yes, a cable is fine. Thank you! #de: Ja, ein Kabel ist in Ordnung. Danke!
* [Yes, I become a new mouse tomorrow. #q1 #f: Falscher Freund: „bekommen“ heißt „get“. „Become“ heißt „werden“.]
  Anna: You become a mouse? That's funny! Oh, you get one tomorrow. #de: Du wirst eine Maus? Das ist lustig! Ach so, du bekommst morgen eine.
* [Yes, but new mice are only for nice people. #q0 #f: Ein Witz über Anna hilft nicht. Sag einfach, was du hast.]
  Anna: That is not very friendly. Can I have a mouse, please? #de: Das ist nicht sehr freundlich. Kann ich bitte eine Maus haben?
- -> bye

=== bye ===
Anna: Thank you for your help. #de: Danke für deine Hilfe.
* [Please. #q1 #f: Auf „Thank you“ antwortet man nicht mit „Please“. Sag „You're welcome.“]
  Anna: Please what? Oh, I see. Bye! #de: Bitte was? Ach so. Tschüss!
* [You're welcome. Have a nice day! #q2 #f: So antwortet man auf „Thank you“. Perfekt.]
  Anna: You too! Bye! #de: Du auch! Tschüss!
* [Okay, go now, I have a lot of work. #q0 #f: Das klingt sehr unhöflich. Ein kurzer, netter Satz genügt.]
  Anna: Okay, okay. Bye. #de: Okay, okay. Tschüss.
- -> finish

=== finish ===
{
- mood >= 4:
  NOTE: Anna is happy. She tells everyone that you are very helpful. #de: Anna ist zufrieden. Sie erzählt allen, dass du sehr hilfsbereit bist.
- mood >= 2:
  NOTE: Anna has a mouse that works. #de: Anna hat eine Maus, die funktioniert.
- else:
  NOTE: Anna has a mouse, but next time she asks another person. #de: Anna hat eine Maus, aber nächstes Mal fragt sie eine andere Person.
}
-> END
