/* Themen-Dialoge für den Dialogtrainer: ein Gespräch zu jedem Themenpool-Thema und jedem Recherche-Thema.
   Inhalt (Begriffe, Erklärungen, Fragen): dialogthemen/*.json, gebaut mit tools/build_dialog_topics.py. Hier stehen die Rollen und alle Rahmensätze.
   GWDialogThemen.make(Datei, Schlüssel, Titel, Rolle) liefert ein Gespräch mit derselben Bedienung wie eine ink-Geschichte (canContinue, Continue, currentTags, currentChoices, ChooseChoiceIndex, variablesState).
   Jeder Aufruf würfelt neu: Begrüßung, 5 bis 6 fachliche Fragen, eine Situation, Abschied.
   Zeilen: [Englisch, Deutsch]. Antworten: [Güte 2/1/0, Englisch, Rückmeldung, Reaktion Englisch, Reaktion Deutsch]. {T} = Titel des Themas. */
(function(){
"use strict";
var ROLES={
 team:{n:"Lena",label:"Neue Kollegin",job:"neue Kollegin im IT-Team",role:"Lena ist neu im Team. Sie muss sich in das Thema einarbeiten und bittet dich um Hilfe.",goal:"Erkläre die Begriffe einfach und freundlich und beantworte Lenas Fragen."},
 lead:{n:"Mr. Berger",label:"Teamleiter",job:"Teamleiter, hat gleich ein Meeting",role:"Dein Teamleiter hat gleich ein Meeting zu diesem Thema. Er braucht schnell klare Antworten.",goal:"Antworte kurz, richtig und höflich, damit Mr. Berger gut vorbereitet ist."},
 exam:{n:"Ms. Hoffmann",label:"Fachgespräch",job:"Prüferin (Übungsgespräch)",role:"Du übst ein Fachgespräch auf Englisch. Die Prüferin stellt dir Fragen zu diesem Thema.",goal:"Erkläre die Begriffe mit eigenen Worten und bleib ruhig und höflich, auch wenn du etwas nicht weißt."},
 talk:{n:"Daniel",label:"Nach dem Vortrag",job:"Zuhörer bei deinem Vortrag",role:"Du hast im Kurs einen kurzen Vortrag über dieses Thema gehalten. Ein Zuhörer hat noch Fragen.",goal:"Beantworte die Fragen klar und freundlich."}};
var OPEN={
 team:[["Hi! Do you have a few minutes? I have to learn about \u201c{T}\u201d, and I don't understand everything.","Hi! Hast du ein paar Minuten? Ich muss mich in \u201e{T}\u201c einarbeiten und verstehe nicht alles."],
  [2,"Sure, take a seat. What would you like to know?","Freundlich und offen. \u201eWhat would you like to know?\u201c lädt zum Fragen ein.","Great, thank you! I've made a list of questions.","Super, danke! Ich habe eine Liste mit Fragen gemacht."],
  [1,"Yes, I have time. What do you want from me?","Freundlich gemeint, aber \u201eWhat do you want from me?\u201c klingt genervt. Besser: \u201eWhat would you like to know?\u201c","Um, just a few answers. I've made a list of questions.","Äh, nur ein paar Antworten. Ich habe eine Liste mit Fragen gemacht."],
  [0,"Not now. Can't you just look it up online?","So fühlt sich eine neue Kollegin nicht willkommen. Wenn du keine Zeit hast, biete eine andere Uhrzeit an.","I tried, but I still don't understand it. Please, just a few questions.","Das habe ich versucht, aber ich verstehe es immer noch nicht. Bitte, nur ein paar Fragen."]],
 lead:[["Good morning. I have a meeting in twenty minutes, and \u201c{T}\u201d is on the agenda. Can you help me prepare?","Guten Morgen. Ich habe in zwanzig Minuten ein Meeting, und \u201e{T}\u201c steht auf der Tagesordnung. Können Sie mir bei der Vorbereitung helfen?"],
  [2,"Of course. Which points should we start with?","Du hilfst sofort und klärst, was am wichtigsten ist.","Thank you. Let's start with my notes.","Danke. Fangen wir mit meinen Notizen an."],
  [1,"Yes, I can help you by the preparation.","\u201eHelfen bei\u201c heißt im Englischen \u201ehelp with\u201c: \u201eI can help you with the preparation.\u201c","Good. Let's start with my notes.","Gut. Fangen wir mit meinen Notizen an."],
  [0,"Twenty minutes? That's your problem, not mine.","Das ist unhöflich. Auch unter Zeitdruck hilft ein Satz wie \u201eLet's see what we can do in twenty minutes.\u201c","Excuse me? I only need a few short answers.","Wie bitte? Ich brauche nur ein paar kurze Antworten."]],
 exam:[["Good morning and welcome. Today we're going to talk about \u201c{T}\u201d. Are you ready to start?","Guten Morgen und willkommen. Heute sprechen wir über \u201e{T}\u201c. Sind Sie bereit?"],
  [2,"Good morning. Yes, I'm ready. Thank you.","Kurz, höflich und sicher: ein guter Einstieg in ein Fachgespräch.","Very good. Then let's begin.","Sehr gut. Dann fangen wir an."],
  [1,"Good morning. Yes, I am good prepared.","Das Adverb von \u201egood\u201c ist \u201ewell\u201c: \u201eI'm well prepared.\u201c","All right. Then let's begin.","In Ordnung. Dann fangen wir an."],
  [0,"Yeah, whatever. Let's get it over with.","Das klingt gleichgültig. In einem Fachgespräch zählt der erste Eindruck.","Well. Then let's begin.","Nun ja. Dann fangen wir an."]],
 talk:[["Thank you for your talk about \u201c{T}\u201d. May I ask you a few questions?","Danke für deinen Vortrag über \u201e{T}\u201c. Darf ich dir ein paar Fragen stellen?"],
  [2,"Yes, of course. Please go ahead.","\u201ePlease go ahead\u201c ist die typische, freundliche Einladung zu Fragen.","Thanks. I wrote down a few points.","Danke. Ich habe mir ein paar Punkte aufgeschrieben."],
  [1,"Yes, you can make your questions now.","Fragen \u201estellen\u201c heißt \u201eask\u201c: \u201eYou can ask your questions now.\u201c","OK, thanks. I wrote down a few points.","OK, danke. Ich habe mir ein paar Punkte aufgeschrieben."],
  [0,"The talk is over. You should have listened better.","Fragen zeigen Interesse. Mit dieser Antwort verlierst du dein Publikum.","I did listen. That's why I have questions.","Ich habe zugehört. Deshalb habe ich ja Fragen."]]};
/* Fragen nach einem Begriff: {X} = Begriff */
var ASK={
 all:[["What does \u201c{X}\u201d mean?","Was bedeutet \u201e{X}\u201c?"],["Can you explain the term \u201c{X}\u201d to me?","{Du:Kannst du|Können Sie} mir den Begriff \u201e{X}\u201c erklären?"]],
 team:[["I keep hearing the term \u201c{X}\u201d. What does it mean?","Ich höre ständig den Begriff \u201e{X}\u201c. Was bedeutet er?"]],
 lead:[["The term \u201c{X}\u201d is in my notes. What does it mean?","In meinen Notizen steht der Begriff \u201e{X}\u201c. Was bedeutet er?"]],
 exam:[["Please explain the term \u201c{X}\u201d in your own words.","Bitte erklären Sie den Begriff \u201e{X}\u201c mit eigenen Worten."]],
 talk:[["I'm not sure about the term \u201c{X}\u201d. What does it mean?","Beim Begriff \u201e{X}\u201c bin ich mir nicht sicher. Was bedeutet er?"]]};
var LEAD2=["Sure. ","Let me explain. ","No problem. ","Of course. ","Yes, I can explain that. "];
var LEAD1=[
 ["I explain you that. ","\u201eExplain\u201c braucht \u201eto\u201c vor der Person: \u201eLet me explain that to you.\u201c"],
 ["This can I explain. ","Achte auf die Wortstellung: \u201eI can explain this.\u201c Das Subjekt steht im Englischen vor dem Verb."],
 ["That's easy, or? ","\u201eOder?\u201c am Satzende heißt \u201eright?\u201c oder \u201eisn't it?\u201c, nicht \u201eor?\u201c."],
 ["Okay, I make it short. ","\u201eIch mache es kurz\u201c heißt \u201eI'll keep it short.\u201c"],
 ["I become this question often. ","\u201eBecome\u201c heißt \u201ewerden\u201c. \u201eBekommen\u201c ist \u201eget\u201c: \u201eI often get this question.\u201c"],
 ["Normally, everybody knows that. ","Das klingt herablassend. Lass den Satz weg und erkläre einfach."]];
var RUDE={
 team:["Nobody needs that. Next question, please.","So lernt Lena nichts. Eine kurze Erklärung genügt."],
 lead:["Everybody knows that. Don't you?","Das stellt deinen Teamleiter bloß. Erkläre den Begriff kurz und sachlich."],
 exam:["I don't know. Nobody ever told me that.","Damit gibst du die Verantwortung ab. Beschreibe wenigstens, was du über den Begriff weißt."],
 talk:["I already explained that. Please listen next time.","Das ist unhöflich. Erkläre den Begriff noch einmal mit einfachen Worten."]};
var YES={
 team:[["Ah, now I get it. Thanks!","Ah, jetzt verstehe ich es. Danke!"],["OK, that makes sense.","OK, das ergibt Sinn."],["That's really clear. I'll write that down.","Das ist wirklich klar. Das schreibe ich mir auf."],["Good to know. Thank you.","Gut zu wissen. Danke."]],
 lead:[["Good, that's short and clear.","Gut, das ist kurz und klar."],["Perfect. I can use that in the meeting.","Perfekt. Das kann ich im Meeting verwenden."],["Thank you, that helps.","Danke, das hilft."],["All right, I've got that.","In Ordnung, das habe ich."]],
 exam:[["Good. That's correct.","Gut. Das ist richtig."],["Yes, that's right. Thank you.","Ja, das stimmt. Danke."],["Very good. That was clear.","Sehr gut. Das war klar."],["That's correct. Let's go on.","Das ist richtig. Machen wir weiter."]],
 talk:[["Ah, I see. Thanks.","Ach so. Danke."],["That's interesting. Now I understand.","Das ist interessant. Jetzt verstehe ich es."],["OK, that makes sense.","OK, das ergibt Sinn."],["Thanks, that was easy to follow.","Danke, das war leicht zu verstehen."]]};
var SOSO=[["OK, I think I understand.","OK, ich glaube, ich verstehe."],["All right. I understand the main idea.","In Ordnung. Ich verstehe das Wichtigste."]];
var WORD=[["OK, that's the German word. But the meaning is still not clear to me.","OK, das ist das deutsche Wort. Aber die Bedeutung ist mir noch nicht klar."]];
var DOUBT=[["Hmm, I'm not sure that's right. I'll check it later.","Hm, ich bin nicht sicher, ob das stimmt. Ich prüfe das später."],["Really? I read something different.","Wirklich? Ich habe etwas anderes gelesen."]];
var COLD=[["Oh. OK, then let's move on.","Oh. OK, dann machen wir weiter."]];
var HONEST={
 x:[["I'm not sure, to be honest. Can I check that and tell you later?","Ehrlich und höflich. Besser als raten, aber die richtige Antwort wäre noch besser gewesen."],["Good question. I'd have to look that up.","Ein guter Satz, wenn du etwas nicht weißt. Merke dir jetzt auch die richtige Antwort."]],
 exam:[["I'm not sure, but I know where I would look it up.","Ehrlich und professionell. Im Fachgespräch ist das besser als raten, aber die richtige Antwort bringt mehr."],["I'm sorry, I can't remember that at the moment.","Höflich und ehrlich. Merke dir jetzt auch die richtige Antwort."]]};
var FAIR=[["That's fine. Thanks for being honest.","Kein Problem. Danke für die Ehrlichkeit."]];
var NEXT={x:["","Next question. ","Here's another question. ","I also wanted to ask: "],exam:["","Next question. ","Let's go on. "]};
/* Eine Situation in der Mitte: es geht um Gesprächsführung, nicht um Fachwissen */
var MID=[
 {r:"team lead exam talk",l:["Sorry, that was a bit fast for me. Could you speak more slowly, please?","Entschuldigung, das war etwas schnell für mich. {Du:Könntest du|Könnten Sie} bitte langsamer sprechen?"],c:[
  [2,"Of course. Please tell me if I'm still too fast.","Du gehst auf die Bitte ein und lädst zur Rückmeldung ein.","Thank you, that helps.","Danke, das hilft."],
  [1,"Sorry. I speak now slower.","Für einen spontanen Entschluss nimmt man \u201ewill\u201c, und das Adverb heißt \u201emore slowly\u201c: \u201eI'll speak more slowly.\u201c","Thanks. That's better.","Danke. So ist es besser."],
  [0,"I can't speak any slower. Just listen carefully.","Damit gibst du deinem Gegenüber die Schuld. Sprich langsamer oder wiederhole das Wichtigste.","Well, I'll do my best.","Na ja, ich gebe mein Bestes."]]},
 {r:"team lead talk",l:["Where can I find more information about this?","Wo finde ich mehr Informationen dazu?"],c:[
  [2,"I can send you some useful links after our conversation.","Ein konkretes Angebot. So wirkst du hilfsbereit und zuverlässig.","That would be great. Thank you.","Das wäre toll. Danke."],
  [1,"You find many informations on the internet.","\u201eInformation\u201c hat im Englischen keinen Plural: \u201eYou can find a lot of information online.\u201c","OK, I'll have a look.","OK, ich sehe mal nach."],
  [0,"No idea. That's not my job.","Das beendet das Gespräch. Besser: \u201eI'm not sure, but I can find out.\u201c","Oh. OK, then I'll search for it myself.","Oh. OK, dann suche ich selbst."]]},
 {r:"team lead",n:["Your phone rings in the middle of the conversation.","Mitten im Gespräch klingelt dein Telefon."],l:["Do you need to answer that?","{Du:Musst du|Müssen Sie} da rangehen?"],c:[
  [2,"No, it can wait. I'll call back later.","Du zeigst, dass das Gespräch wichtig ist. \u201eI'll call back later\u201c mit \u201ewill\u201c ist genau richtig.","Thank you. Then let's continue.","Danke. Dann machen wir weiter."],
  [1,"No, I call back later.","Für einen spontanen Entschluss braucht man \u201ewill\u201c: \u201eI'll call back later.\u201c","OK. Then let's continue.","OK. Dann machen wir weiter."],
  [0,"Yes. Wait here. This is more important.","Das wertet dein Gegenüber ab. Besser: \u201eExcuse me for a moment, please.\u201c","All right. Please be quick.","In Ordnung. Aber bitte schnell."]]},
 {r:"team lead talk",l:["Honestly, is this topic really important?","Ehrlich gesagt, ist dieses Thema wirklich wichtig?"],c:[
  [2,"I see why you ask. In my opinion, it is, because it comes up again and again.","Erst Verständnis zeigen, dann die eigene Meinung mit Grund. So überzeugst du höflich.","OK, that's a good reason.","OK, das ist ein guter Grund."],
  [1,"In my meaning, it is very important.","\u201eMeiner Meinung nach\u201c heißt \u201ein my opinion\u201c. \u201eMeaning\u201c ist die Bedeutung. Ein Grund fehlt auch noch.","Hmm, maybe you're right.","Hm, vielleicht {Du:hast du|haben Sie} recht."],
  [0,"If you have to ask that, you're in the wrong job.","Das ist persönlich und verletzend. Nenne lieber einen Grund für deine Meinung.","That's not very nice. It was just a question.","Das ist nicht sehr nett. Es war nur eine Frage."]]},
 {r:"team exam talk",l:["Have you worked with this topic before?","{Du:Hast du|Haben Sie} schon einmal mit diesem Thema gearbeitet?"],c:[
  [2,"Not at work yet, but I've learned about it in my course.","Ehrlich und positiv: Du sagst, was du schon kannst.","That's a good start.","Das ist ein guter Anfang."],
  [1,"I have learned about it last month in my course.","Mit \u201elast month\u201c steht die einfache Vergangenheit: \u201eI learned about it last month.\u201c","I see. That's good.","Verstehe. Das ist gut."],
  [0,"No, and I don't want to.","Das klingt ablehnend. Sag lieber, was du schon gelernt hast.","Oh. That's a pity.","Oh. Das ist schade."]]},
 {r:"team lead talk",l:["Was it hard for you to learn all this?","War es schwer für {Du:dich|Sie}, das alles zu lernen?"],c:[
  [2,"At the beginning, yes. Practical examples helped me a lot.","Ehrlich und hilfreich, denn du gibst gleich einen Tipp weiter.","That's a good tip. Thanks.","Das ist ein guter Tipp. Danke."],
  [1,"Yes, it made me many problems.","\u201eProbleme machen\u201c heißt \u201ecause problems\u201c: \u201eIt caused me a lot of problems.\u201c","I can imagine that.","Das kann ich mir vorstellen."],
  [0,"Not for me. But maybe for you.","Das klingt überheblich. Ein ehrlicher Tipp hilft mehr.","Hmm. Thank you very much.","Hm. Na, vielen Dank."]]},
 {r:"lead",l:["Can you send me a short summary by e-mail?","Können Sie mir eine kurze Zusammenfassung per E-Mail schicken?"],c:[
  [2,"Sure. I'll send it to you right after our conversation.","Klare Zusage mit Zeitangabe. Damit kann dein Teamleiter planen.","Excellent. Thank you.","Ausgezeichnet. Vielen Dank."],
  [1,"Yes, I send it you directly.","Zwei Fehler: \u201eI'll send it to you\u201c mit \u201ewill\u201c und \u201eto\u201c. Und \u201edirekt\u201c im Sinn von \u201esofort\u201c heißt \u201eright away\u201c.","OK, thank you.","OK, danke."],
  [0,"You can take notes yourself.","Unhöflich. Wenn es nicht geht, nenne einen Grund und biete etwas anderes an.","I see. Then I'll have to write quickly.","Verstehe. Dann muss ich schnell schreiben."]]},
 {r:"exam",l:["Take your time with the next answer. There's no need to hurry.","Nehmen Sie sich Zeit für die nächste Antwort. Es eilt nicht."],c:[
  [2,"Thank you. I'd like to think for a moment first.","Ein sehr nützlicher Satz: Du gewinnst Zeit und wirkst trotzdem sicher.","Of course. Then let's continue.","Natürlich. Dann machen wir weiter."],
  [1,"Thank you. I must think me a moment.","\u201eThink\u201c ist nicht reflexiv: \u201eI need to think for a moment.\u201c","Of course. Then let's continue.","Natürlich. Dann machen wir weiter."],
  [0,"I don't need time. Just ask.","Das wirkt ungeduldig. Nimm das Angebot an oder bedanke dich wenigstens.","As you like. Then let's continue.","Wie Sie möchten. Dann machen wir weiter."]]}];
var CLOSE={
 team:[["I think that was everything. Thank you for your help.","Ich glaube, das war alles. Danke für deine Hilfe."],
  [2,"You're welcome. Just ask me if you need anything else.","\u201eYou're welcome\u201c ist die richtige Antwort auf \u201eThank you\u201c, und du bietest weitere Hilfe an."],
  [1,"Please. You can ask me always.","\u201eBitte\u201c als Antwort auf \u201eDanke\u201c heißt \u201eYou're welcome\u201c. Und \u201ejederzeit\u201c ist \u201eanytime\u201c: \u201eYou can ask me anytime.\u201c"],
  [0,"Finally. I have real work to do.","Der letzte Satz bleibt im Kopf. So wird Lena nicht mehr fragen."]],
 lead:[["My meeting starts in a minute. Thank you for your help.","Mein Meeting beginnt gleich. Danke für Ihre Hilfe."],
  [2,"You're welcome. Good luck with your meeting!","Höflich und persönlich. \u201eGood luck with …\u201c passt vor jedem Termin."],
  [1,"Nothing to thank. Much success by the meeting!","Wörtlich übersetzt. Richtig: \u201eYou're welcome. Good luck with your meeting!\u201c"],
  [0,"Next time, please prepare earlier.","Das steht dir hier nicht zu und klingt vorwurfsvoll."]],
 exam:[["That was my last question. Is there anything you would like to add?","Das war meine letzte Frage. Möchten Sie noch etwas ergänzen?"],
  [2,"No, I think we covered everything. Thank you for your time.","Ein professioneller Abschluss. \u201eThank you for your time\u201c passt nach jedem Gespräch."],
  [1,"No, I have nothing more to say to it.","\u201eDazu\u201c heißt hier \u201eabout it\u201c oder fällt weg: \u201eNo, I have nothing to add.\u201c"],
  [0,"No. Did I pass or what?","\u201eOr what?\u201c klingt fordernd. Höflich wäre: \u201eWhen will I get my result?\u201c"]],
 talk:[["Those were all my questions. Thank you for your answers.","Das waren alle meine Fragen. Danke für deine Antworten."],
  [2,"You're welcome. Thank you for your interest.","Freundlich und professionell. So bleibt dein Vortrag in guter Erinnerung."],
  [1,"Please. It has made me fun.","\u201eBitte\u201c heißt hier \u201eYou're welcome\u201c, und \u201eSpaß machen\u201c ist \u201eIt was fun.\u201c"],
  [0,"Good. Can I finally go home now?","Damit zeigst du, dass dich die Fragen gestört haben."]]};
/* letzter Satz nach Stimmung: gut (4 bis 5), mittel (2 bis 3), schlecht (0 bis 1) */
var BYE={
 team:[["You explained that really well. See you tomorrow!","Du hast das wirklich gut erklärt. Bis morgen!"],["Thanks again. I'll read a bit more about it tonight.","Noch einmal danke. Ich lese heute Abend noch etwas dazu."],["OK. Next time I'll ask somebody else.","OK. Nächstes Mal frage ich jemand anderen."]],
 lead:[["Excellent work. Now I feel well prepared.","Ausgezeichnete Arbeit. Jetzt fühle ich mich gut vorbereitet."],["That will do for now. We can talk more later.","Das reicht fürs Erste. Wir können später weiterreden."],["I'm afraid I still don't feel prepared. We need to talk about this later.","Ich fühle mich leider noch nicht vorbereitet. Darüber müssen wir später reden."]],
 exam:[["You explained the topic clearly. Well done, and all the best!","Sie haben das Thema klar erklärt. Gut gemacht und alles Gute!"],["Thank you. Some answers were good. Please review a few points again.","Danke. Einige Antworten waren gut. Bitte wiederholen Sie ein paar Punkte."],["Thank you. I recommend that you study this topic again.","Danke. Ich empfehle Ihnen, dieses Thema noch einmal zu lernen."]],
 talk:[["It was a great talk, and your answers helped me a lot.","Es war ein toller Vortrag, und deine Antworten haben mir sehr geholfen."],["Thanks. I'll read a bit more about the topic.","Danke. Ich lese noch etwas mehr über das Thema."],["To be honest, not everything is clear to me. I'll look it up online.","Ehrlich gesagt ist mir nicht alles klar. Ich sehe im Internet nach."]]};

function rnd(a){ return a[Math.floor(Math.random()*a.length)]; }
function mix(a){ a=a.slice(); for(var i=a.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)),x=a[i]; a[i]=a[j]; a[j]=x; } return a; }
function up(s){ s=s.trim(); s=/^[a-z][a-z'-]*( |$|,|\.$)/.test(s)?s.charAt(0).toUpperCase()+s.slice(1):s; return /[.!?]["\u201d]?$/.test(s)?s:s+"."; }

/* Befehle, Schlüsselwörter und Ähnliches nicht verändern ("ls" wird sonst zu "Ls."): dann I'd say "ls". */
var CODE=/\b(command|cmdlet|keyword|method|function|property|attribute|tag|element|operator|clause|selector|library|module|option|parameter|symbol|character|data type|file|directory|extension|key|syntax|protocol|tool|utility|service|daemon)\b/i;
function speak(q,a){ var o=[q[1]].concat(q[2]),code=CODE.test(q[0])&&o.every(function(x){ return x.split(" ").length<4; })&&o.some(function(x){ return /^[^A-Z]/.test(x)&&!/^(an?|the) /.test(x); }); return code?"I'd say \u201c"+a+"\u201d.":up(a); }
function make(file,key,title,role){
  var R=ROLES[role],t=file.t[key],W=file.w,steps=[],decks={},du=role==="team"||role==="talk";
  function de(s){ return s.replace(/\{Du:([^|]*)\|([^}]*)\}/g,function(m,a,b){ return du?a:b; }).replace(/\{T\}/g,title); }
  function put(s,x){ return s.replace(/\{X\}/g,function(){ return x; }); }
  function line(l){ return [R.n,l[0].replace(/\{T\}/g,function(){ return title; }),de(l[1])]; }
  function fixed(o){ return {q:o[0],t:o[1],f:o[2],r:o[3]?[line([o[3],o[4]])]:[]}; }
  /* wie rnd, aber ohne Wiederholung, solange der Vorrat reicht */
  function deal(n,l){ if(!decks[n]||!decks[n].length) decks[n]=mix(l); return decks[n].pop(); }
  function re(l){ return [line(rnd(l))]; }
  function yes(){ return [line(deal("yes",YES[role]))]; }
  function slip(){ return deal("slip",role==="exam"?LEAD1.slice(0,5):LEAD1); }
  /* Begriff erklären: richtig und höflich / richtig mit typischem Fehler oder nur übersetzt / falsche Erklärung oder unhöflich */
  function term(i){
    var w=W[i],a=deal("ask",ASK.all.concat(ASK[role])),c=[],bad=w[4].length&&Math.random()<.8?W[rnd(w[4])]:null,l=slip(),leads=mix(LEAD2);
    c.push({q:2,t:leads[0]+w[2],f:"Genau. Auf Deutsch: "+w[3],r:yes()});
    if(Math.random()<.3&&w[0].toLowerCase()!==w[1].toLowerCase()) c.push({q:1,t:"In German, we say \u201c"+w[1]+".\u201d",f:"Die Übersetzung stimmt, aber sie erklärt noch nicht, was der Begriff bedeutet.",r:re(WORD)});
    else c.push({q:1,t:l[0]+w[2],f:"Die Erklärung stimmt. "+l[1],r:re(SOSO)});
    if(bad) c.push({q:0,t:leads[1]+bad[2],f:"Das ist die Erklärung von \u201e"+bad[0]+"\u201c ("+bad[1]+"). Gefragt war \u201e"+w[0]+"\u201c: "+w[3],r:[line(["Hmm, are you sure? That sounds more like \u201c"+bad[0]+"\u201d to me.","Hm, {Du:bist du|sind Sie} sicher? Das klingt für mich eher nach \u201e"+bad[0]+"\u201c."])]});
    else c.push({q:0,t:RUDE[role][0],f:RUDE[role][1],r:re(COLD)});
    steps.push({l:[line([put(a[0],w[0]),put(a[1],w[0])])],c:c});
  }
  /* Fachfrage: richtig / ehrlich "weiß ich nicht" / falsch, oder richtig und zwei falsche */
  function ask(q){
    var c=[],bad=mix(q[2]),h=rnd(HONEST[role]||HONEST.x),n=deal("next",NEXT[role]||NEXT.x);
    c.push({q:2,t:speak(q,q[1]),f:"Richtig.",x:q[3],r:yes()});
    if(Math.random()<.55) c.push({q:1,t:h[0],f:h[1],x:q[3],r:re(FAIR)});
    else c.push({q:0,t:speak(q,bad[1]),f:"Das stimmt hier nicht.",x:q[3],r:re(DOUBT)});
    c.push({q:0,t:speak(q,bad[0]),f:"Das stimmt hier nicht.",x:q[3],r:re(DOUBT)});
    steps.push({l:[line([n+q[0],""])],c:c});
  }
  function whole(){                                    /* Recherche-Thema selbst erklären */
    var o=mix(Object.keys(file.t).filter(function(k){ return k!==key; }));
    var x=t.i[0].match(/^.*?[.!?](?=\s+[A-Z]|$)/)[0],y=t.i[1].match(/^.*?[.!?](?=\s+[A-ZÄÖÜ]|$)/)[0],l=slip();
    steps.push({l:[line(["Let's start with the basics. How would you explain the topic in one or two sentences?","Fangen wir mit den Grundlagen an. Wie {Du:würdest du|würden Sie} das Thema in ein oder zwei Sätzen erklären?"])],c:[
      {q:2,t:rnd(LEAD2)+x,f:"Genau. Auf Deutsch: "+y,r:yes()},{q:1,t:l[0]+x,f:"Die Erklärung stimmt. "+l[1],r:re(SOSO)},{q:0,t:RUDE[role][0],f:RUDE[role][1],r:re(COLD)}]});
  }
  function fixedStep(l,note){ return {l:(note?[["NOTE",note[0],note[1]]]:[]).concat([line(l[0])]),c:l.slice(1).map(fixed)}; }

  steps.push(fixedStep(OPEN[role]));
  if(t.i) whole();
  var tw=mix(t.w),tq=mix(t.q),core=[],want=t.i?4:5,nT=Math.min(tw.length,Math.max(t.i?2:3,want-tq.length));
  tw=tw.slice(0,nT); tw.forEach(function(i){ core.push(["t",i]); });
  /* keine Frage, die nach einem Begriff fragt, der schon erklärt wird */
  var names=tw.map(function(i){ return W[i][0].toLowerCase(); });
  var free=tq.filter(function(q){ return !names.some(function(n){ return q[0].toLowerCase().indexOf(n)>=0; }); });
  free.concat(tq.filter(function(q){ return free.indexOf(q)<0; })).slice(0,Math.max(0,want-core.length)).forEach(function(q){ core.push(["q",q]); });
  var a=core.filter(function(x){ return x[0]==="t"; }),b=core.filter(function(x){ return x[0]==="q"; }),half=Math.ceil(core.length/2),n=0;
  var mid=rnd(MID.filter(function(m){ return m.r.split(" ").indexOf(role)>=0; }));
  while(a.length||b.length){ var x=(n%2===0&&a.length)||!b.length?a.shift():b.shift(); if(x[0]==="t") term(x[1]); else ask(x[1]); if(++n===half) steps.push(fixedStep([mid.l].concat(mid.c),mid.n)); }
  steps.push(fixedStep(CLOSE[role]));

  var at=0,queue=steps[0].l.slice(),S={variablesState:{mood:3},currentTags:[],
    get canContinue(){ return queue.length>0; },
    get currentChoices(){ return queue.length||at>=steps.length?[]:steps[at].c.map(function(c,i){ return {index:i,text:c.t,tags:["q"+c.q,"f: "+c.f].concat(c.x?["x: "+c.x]:[])}; }); },
    Continue:function(){ var l=queue.shift(); S.currentTags=["de: "+l[2]]; return l[0]+": "+l[1]; },
    ChooseChoiceIndex:function(i){ queue=steps[at].c[i].r.slice(); at++; if(at<steps.length) queue=queue.concat(steps[at].l); else { var m=S.variablesState.mood; queue.push(line(BYE[role][m>3?0:m>1?1:2])); } }};
  return S;
}
window.GWDialogThemen={ROLES:ROLES,make:make};
})();
