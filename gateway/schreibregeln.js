/* Regeln, deutsche Erklärungen und Übungssätze für den Schreibtrainer (window.GWSchreib). Ohne Oberfläche, läuft auch in node (tools/test_schreibregeln.mjs).
   check(text,{l:"A2|B1|B2",f:Textart}) findet typische Fehler deutscher Sprecher im IT-Englisch, ganz ohne Internet.
   fromLT(antwort,text,{…}) übersetzt die Treffer von LanguageTool in dieselbe Form, mit deutscher Erklärung.
   Ein Treffer: {o: Stelle, n: Länge, w: Text dort, v: [Lösungen], c: Fehlerart (CAT), h: Hinweis ohne Lösung, e: Erklärung, en: englische Meldung von LanguageTool}. v leer = Stilhinweis ohne feste Lösung.
   Neue Regel: Zeile in RULES. c Fehlerart, r Muster, g markierte Gruppe, v Lösung ("$1" oder Funktion), h Hinweis, e Erklärung, l ab Niveau (1 A2, 2 B1, 3 B2), f nur bei diesen Textarten, ok(m,davor,danach) = Bedingung. */
(function(W){
"use strict";
var CAT={
 tense:{t:"Zeitform",h:"Prüfe die Zeitform. Achte auf Zeitangaben wie yesterday, since oder now.",e:"Hier passt die Zeitform nicht. Die Zeitangabe im Satz zeigt dir, welche du brauchst.",u:[["Zeitentafel","#zeitentafel"],["Zeitformen","#tensetrainer"]]},
 agree:{t:"Verb und Subjekt",h:"Passt das Verb zur Person? Denk an he, she, it.",e:"Verb und Subjekt müssen zusammenpassen. Bei he, she, it bekommt das Verb im Present Simple ein -s.",u:[["Grammatik","#grammar"]]},
 verb:{t:"Verbform",h:"Welche Form braucht das zweite Verb: Grundform, to oder -ing?",e:"Nach manchen Wörtern steht die Grundform, nach anderen to oder die -ing-Form.",u:[["Grammatik","#grammar"]]},
 art:{t:"Artikel",h:"Prüfe den Artikel: a, an, the oder gar keiner?",e:"Der Artikel passt hier nicht. a steht vor einem Konsonantenlaut, an vor einem Vokallaut, bei nicht zählbaren Wörtern steht keins von beiden.",u:[["Grammatik","#grammar"]]},
 noun:{t:"Einzahl und Mehrzahl",h:"Kann man dieses Wort im Englischen zählen? Einzahl oder Mehrzahl?",e:"Einzahl und Mehrzahl passen hier nicht zusammen.",u:[["Häufige Fehler","#fehler"]]},
 prep:{t:"Präposition",h:"Das kleine Wort (in, on, at, to, for …) passt hier nicht.",e:"Präpositionen lassen sich selten wörtlich übersetzen. Lerne sie am besten zusammen mit dem Verb.",u:[["Häufige Fehler","#fehler"]]},
 word:{t:"Wortwahl",h:"Dieses Wort bedeutet im Englischen etwas anderes, als du meinst, oder passt nicht zum Nachbarwort.",e:"Dieses Wort passt hier nicht.",u:[["Häufige Fehler","#fehler"],["Vokabeltrainer","#lexicon"]]},
 order:{t:"Wortstellung",h:"Die Wörter stehen in der deutschen Reihenfolge. Wie ist sie im Englischen?",e:"Im Englischen gilt: Subjekt, Verb, Objekt. Dann erst kommen Ort und Zeit.",u:[["Satzbau","#satzbau"]]},
 spell:{t:"Rechtschreibung",h:"Schau dir die Schreibweise genau an.",e:"Dieses Wort ist nicht richtig geschrieben.",u:[["Tipptrainer","#tipptrainer"]]},
 caps:{t:"Groß und klein",h:"Groß oder klein? Im Englischen gelten andere Regeln als im Deutschen.",e:"Im Englischen schreibt man Nomen klein. Groß sind nur Satzanfänge, Namen, Wochentage, Monate, Sprachen und das Wort I.",u:[["Häufige Fehler","#fehler"]]},
 punct:{t:"Zeichensetzung",h:"Prüfe das Satzzeichen oder die Schreibweise der Zahl.",e:"Im Englischen gelten andere Regeln für Kommas und Zahlen als im Deutschen.",u:[["Häufige Fehler","#fehler"]]},
 tone:{t:"Ton",h:"Grammatisch geht das, aber klingt es professionell und höflich?",e:"Formuliere es freundlicher oder sachlicher. Direkte Sätze klingen im Englischen schnell unhöflich.",u:[["Redemittel","#phrasen"],["E-Mail-Trainer","#email"]]},
 style:{t:"Stil",h:"Das ist nicht falsch, geht aber klarer.",e:"Kurze, genaue Sätze sind in der IT am besten.",u:[["Verbindungswörter","#linking"]]}
};

/* ---------- Verbformen ---------- */
var VB="ask answer add allow attach avoid book buy call cancel change charge check choose click close come configure connect contact copy crash create deactivate delete deliver describe disable discuss display do download drink drive edit enable enter exchange expect explain find finish fix follow forget format get give go happen have hear help hope import inform install investigate join keep know learn leave let like log look lose make meet move need notice offer open order pay plan plug press print provide put reach read receive reboot recommend remove rename repair replace reply report request require reset resolve respond restart restore return run save say scan search see select send set share show shut sign solve speak start stop store submit suggest support switch take talk tell test think transfer try turn type understand uninstall unlock unplug update upgrade upload use visit wait want watch work write".split(" ");
var IS={}; VB.forEach(function(v){ IS[v]=1; });
var DBL=/^(run|stop|get|plan|set|put|shut|log|plug|unplug|cut|swap|submit|forget|transfer|format|scan|reset)$/;
function ing(v){ return /[^e]e$/.test(v)?v.slice(0,-1)+"ing":DBL.test(v)?v+v.slice(-1)+"ing":v+"ing"; }
function s3(v){ return v==="have"?"has":/(s|sh|ch|x|z|o)$/.test(v)?v+"es":/[^aeiou]y$/.test(v)?v.slice(0,-1)+"ies":v+"s"; }
var IRR={went:"go",had:"have",got:"get",found:"find",saw:"see",wrote:"write",came:"come",did:"do",made:"make",sent:"send",said:"say",told:"tell",took:"take",gave:"give",knew:"know",thought:"think",left:"leave",lost:"lose",bought:"buy",ran:"run",broke:"break",spoke:"speak",understood:"understand",forgot:"forget",heard:"hear",kept:"keep",met:"meet",chose:"choose"};
function base(x){ x=x.toLowerCase(); if(IRR[x]) return IRR[x]; var m=/^(.+)ed$/.exec(x); if(!m) return ""; var a=m[1],c=[a,a+"e",a.slice(0,-1),a.replace(/i$/,"y")]; for(var i=0;i<4;i++) if(IS[c[i]]&&(i!==2||a.slice(-1)===a.slice(-2,-1))) return c[i]; return ""; }
function base3(x){ x=x.toLowerCase(); if(x==="has") return "have"; if(x==="does") return "do"; for(var i=0;i<VB.length;i++) if(s3(VB[i])===x) return VB[i]; return ""; }
var PP={done:"did",seen:"saw",gone:"went",taken:"took",written:"wrote",given:"gave",broken:"broke",chosen:"chose",forgotten:"forgot",spoken:"spoke",got:"got",gotten:"got",sent:"sent",found:"found",lost:"lost",bought:"bought",made:"made",had:"had",told:"told",left:"left",met:"met",read:"read",put:"put",set:"set",kept:"kept",heard:"heard",come:"came",run:"ran"};
function past(x){ x=x.toLowerCase(); return PP[x]||(/ed$/.test(x)?x:""); }

var DEV="server|user|customer|client|printer|computer|program|system|software|application|app|laptop|network|router|website|screen|monitor|device|service|database|connection|company|colleague|manager|administrator|technician|driver|tool|scanner|keyboard|mouse";
var UNIT="seconds?|minutes?|hours?|days?|weeks?|months?|years?";
var NUM="\\d+|two|three|four|five|six|seven|eight|nine|ten|several|many|some|a few|a couple of|a|an|one";
var AGO="yesterday(?!['’]s)|last (?:week|month|year|night|summer|winter|Monday|Tuesday|Wednesday|Thursday|Friday)|(?:"+NUM+") (?:"+UNIT+") ago|in 20[012]\\d(?!\\d)|this morning at";
var POINT="since (?:yesterday|this (?:morning|week)|last |monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|march|april|may|june|july|august|september|october|november|december|20\\d\\d|\\d{1,2}(?::\\d\\d)?\\s?(?:a\\.?m|p\\.?m|o['’]clock)|(?:"+NUM+") (?:"+UNIT+")|the (?:last )?(?:update|weekend|restart|migration))";
var CLAUSE=/\b(that|which|who|you|I|we|he|she|it|they|and|but|since|because|where|when|from|after|before)\b/;
var COMP="Server|Computer|Printer|Problem|User|Customer|Update|Password|Network|Laptop|Monitor|Screen|File|Folder|Software|Hardware|Error|Ticket|System|Program|Application|Keyboard|Mouse|Data|Backup|Company|Office|Colleague|Message|Email|Cable|Device|Website|Button|Driver|Database|Meeting|Room|Solution|Question|Project|Technician|Internet|Router|Connection|Document|Document";
var lower=function(m){ return m[0].toLowerCase(); };

var RULES=[
/* Zeitform */
{c:"tense",r:"\\b(since)\\s+(?:"+NUM+")\\s+(?:"+UNIT+")\\b(?!\\s+ago)",g:1,v:"for",h:"„Seit“ hat im Englischen zwei Übersetzungen. Geht es hier um einen Zeitpunkt oder um eine Dauer?",e:"Dauer = for (for two days). Zeitpunkt = since (since Monday)."},
{c:"tense",r:"\\b(have|has)\\s+(?:already\\s+|just\\s+)?([a-z]+)\\b([^.!?\\n]{0,60}?)\\b(?:"+AGO+")",g:0,span:[1,2],v:function(m){ return past(m[2]); },ok:function(m){ return !!past(m[2])&&!CLAUSE.test(m[3].replace(/^\s*(it|them|you|him|her|us|that)\b/,""))&&!/\bto\b/.test(m[3].slice(0,4)); },h:"Die Zeitangabe nennt einen Zeitpunkt, der vorbei ist. Welche Zeit passt dazu?",e:"Bei yesterday, last week oder two days ago steht das Simple Past, nicht have + Partizip. Im Deutschen sagt man „ich habe gestern installiert“, im Englischen „I installed it yesterday“."},
{c:"tense",r:"\\b(I|we|you|they)\\s+(work|use|have|know|live|learn|wait|need|try)\\b([^.!?\\n,]{0,40}?)\\b"+POINT,g:2,v:function(m){ return "have "+({work:"worked",use:"used",have:"had",know:"known",live:"lived",learn:"learned",wait:"waited",need:"needed",try:"tried"})[m[2].toLowerCase()]; },ok:function(m,b){ return !/\b(did|do|to|can|will|could)\s*$/i.test(b)&&!CLAUSE.test(m[3])&&!(/have/i.test(m[2])&&/^\s*(?:\w+\s+)?(?:been|had|\w+ed)\b/.test(m[3])); },h:"Es hat früher angefangen und dauert noch an. Dafür gibt es im Englischen eine eigene Zeit.",e:"Etwas begann in der Vergangenheit und gilt noch: Present Perfect (have + Partizip). „Ich arbeite hier seit 2020“ = I have worked here since 2020."},
{c:"tense",r:"\\b(I am|I['’]m|we are|we['’]re|they are|he is|she is|it is|it['’]s|the (?:"+DEV+") is)\\s+(?!nothing|something|during|morning|evening)([a-z]{2,}ing)\\b([^.!?\\n,]{0,40}?)\\b"+POINT,span:[1,2],v:function(m){ var a=m[1].replace(/['’](m|re|s)$|\s+(am|are|is)$/i,""),h=/^(I|we|they)$/i.test(a)?"have":"has"; return a+" "+h+" been "+m[2]; },ok:function(m){ return !CLAUSE.test(m[3]); },h:"Es hat früher angefangen und dauert noch an. am/is/are reicht dafür nicht.",e:"Mit since oder for steht have/has been + ing: I have been working here since 2020."},
{c:"tense",r:"\\b(is|are)\\s+(down|offline|slow|broken|unstable|blocked|locked|empty|full|sick|ill|unavailable|not working|not available|out of order)\\b([^.!?\\n,]{0,25}?)\\b(?:"+POINT+"|for (?:"+NUM+") (?:"+UNIT+"))",g:1,v:function(m){ return /^are$/i.test(m[1])?"have been":"has been"; },ok:function(m){ return !CLAUSE.test(m[3]); },h:"Der Zustand hat früher angefangen und dauert noch an. Welche Form von be passt?",e:"Zustand von früher bis jetzt: has been / have been. „Der Server ist seit Montag offline“ = The server has been offline since Monday."},
{c:"tense",r:"\\bif\\s+(I|you|we|they|he|she|it|the [a-z]+)\\s+(will)\\s+([a-z]+)\\b",span:[2,3],v:function(m){ var v=m[3].toLowerCase(); if(v==="be") return /^(he|she|it)$/i.test(m[1])||/^the /i.test(m[1])&&!/s$/.test(m[1])?"is":/^I$/i.test(m[1])?"am":"are"; return /^(he|she|it)$/i.test(m[1])||/^the /i.test(m[1])&&!/s$/.test(m[1])?s3(v):v; },ok:function(m,b){ return !/\b(know|check|ask|asked|wonder|wondering|see|tell|sure|unsure|test|say|said|unclear)\s*(me|us|you|them)?\s*$/i.test(b)&&!/^(not|also|still|always)$/i.test(m[3]); },h:"Im if-Satz steht kein will.",e:"Im if-Satz steht das Present Simple, will kommt nur in den Hauptsatz: If you restart the PC, it will work."},
/* Verb und Subjekt */
{c:"agree",r:"\\b(he|she|it|the (?:"+DEV+"))\\s+(don['’]t|do not)\\b",g:2,v:function(m){ return /not/i.test(m[2])?"does not":"doesn't"; },ok:function(m,b){ return !/\b(and|or|make|let)\s*$/i.test(b); },h:"Achte auf he, she, it. Das gilt auch für die Verneinung.",e:"Bei he, she, it heißt es does not / doesn't: The printer doesn't work."},
{c:"agree",r:"\\b(he|she|it|this|the (?:"+DEV+"))\\s+(need|want|have|show|send|receive|respond|require|freeze|contain|seem|say|get)\\b(?!\\s+to\\s+be\\s+able)",g:2,v:function(m){ return s3(m[2].toLowerCase()); },ok:function(m,b){ return !/\b(does|did|do|can|could|will|would|should|must|may|might|let|make|makes|made|help|helps|to|and|or|see|have|not)\b[^.!?\n]{0,25}$/i.test(b); },h:"Achte auf he, she, it. Was fehlt am Verb?",e:"Im Present Simple bekommt das Verb bei he, she, it ein -s: The user needs a new password."},
{c:"agree",r:"\\bthere is\\s+(?=(?:many|several|two|three|four|five|some (?:problems|errors|files|users|updates)|a lot of (?:problems|errors|files|users|updates))\\b)",g:0,v:"there are ",h:"Ist das, was danach kommt, Einzahl oder Mehrzahl?",e:"Vor einer Mehrzahl steht there are: There are several errors."},
{c:"agree",r:"\\b(people|users|customers|employees|colleagues)\\s+(is|has|was)\\b",g:2,v:function(m){ return {is:"are",has:"have",was:"were"}[m[2].toLowerCase()]; },ok:function(m,b){ return !/\b(of|for|one|each|with|from|by|to|between)\s+(?:\w+\s+){0,2}$/i.test(b); },e:"people, users und customers sind Mehrzahl: The users are waiting."},
/* Verbform */
{c:"verb",r:"\\b(did|does|do)(?:n['’]t| not)\\s+([a-z]+)\\b",g:2,v:function(m){ return base(m[2])||(/s$/.test(m[2])?base3(m[2]):""); },ok:function(m){ var x=m[2].toLowerCase(); return !IS[x]&&!!(base(x)||base3(x)); },h:"Nach did not, does not und do not steht das Verb in einer bestimmten Form.",e:"did und does zeigen schon die Zeit und die Person. Danach steht nur die Grundform: It didn't work. It doesn't start."},
{c:"verb",r:"\\b(can|could|must|should|will|would|may|might)\\s+(?:not\\s+)?(to)\\s+(?:"+VB.join("|")+")\\b",g:2,cut:1,v:"",ok:function(m){ return true; },h:"Nach can, must, should und will ist ein Wort zu viel.",e:"Nach can, must, should, will steht die Grundform ohne to: You must restart the computer."},
{c:"verb",r:"\\bto (can)\\b(?!\\s+be\\b)",g:1,v:"be able to",e:"can hat keine Grundform mit to. Sag stattdessen to be able to."},
{c:"verb",r:"\\blook(?:ing)?\\s+forward\\s+to\\s+(hear|see|meet|receive|get|work|read|speak|talk|start|visit)\\b",g:1,v:function(m){ return ing(m[1].toLowerCase()); },h:"Nach look forward to steht nicht die Grundform.",e:"look forward to + ing: I look forward to hearing from you."},
{c:"verb",r:"\\b(suggest|suggests|suggested|recommend|recommends|recommended|avoid|finish|finished|consider)\\s+(to\\s+("+VB.join("|")+"))\\b",g:2,v:function(m){ return ing(m[3].toLowerCase()); },ok:function(m,b){ return !/\b(is|are|was|were|be|as)\s*$/i.test(b); },h:"Nach diesem Verb steht nicht to.",e:"Nach suggest, recommend, avoid und finish steht die -ing-Form: I suggest restarting the server."},
{c:"verb",r:"\\bwant(?:s|ed)?\\s+(that\\s+(you|he|she|we|they|the [a-z]+)\\s+(?!can\\b|will\\b|should\\b|must\\b)([a-z]+))\\b",g:1,v:function(m){ return ({he:"him",she:"her",we:"us",they:"them"}[m[2].toLowerCase()]||m[2])+" to "+(/^(is|are)$/i.test(m[3])?"be":base3(m[3])||m[3]); },h:"„Ich will, dass …“ baut man im Englischen ohne that.",e:"want + Person + to: I want you to check the cable. Nicht: I want that you check."},
{c:"verb",r:"\\bwithout\\s+(to\\s+("+VB.join("|")+"))\\b",g:1,v:function(m){ return ing(m[2].toLowerCase()); },h:"Nach without steht nicht to.",e:"Nach einer Präposition steht die -ing-Form: without restarting the PC."},
{c:"verb",r:"\\b(?:able|want|wants|wanted|need|needs|needed|try|tried|have|has|had|would like|how)\\s+to\\s+([a-z]+ing)\\b",g:1,v:function(m){ var x=m[1].toLowerCase(); for(var i=0;i<VB.length;i++) if(ing(VB[i])===x) return VB[i]; return null; },h:"Nach to steht hier die Grundform.",e:"Nach able to, want to und need to steht die Grundform: We were able to fix it."},
{c:"verb",r:"\\b(for to)\\b",g:1,v:"to",ok:function(m,b){ return !/\bstands?\s*$/i.test(b); },e:"„um zu“ heißt einfach to: I opened the settings to change the password."},
/* Artikel */
{c:"art",r:"\\b(a)\\s+(?:error|email|e-mail|update|IP|application|app|old|important|online|internet|administrator|employee|issue|address|icon|image|answer|attachment|SSD|HDD|unknown|invalid|empty|open|operating|access|hour|external|internal|input|output|urgent|overview|account|upgrade|example|option|installation|IT|HTTP|LED|SSH|FTP|XML|HTML|SMS|office|order|appointment|admin|automatic|easy|early|entry|exception|editor|engineer)\\b",g:1,v:"an",e:"Vor einem Vokallaut steht an: an error, an IP address, an hour. Es zählt der Laut, nicht der Buchstabe.",cs:1},
{c:"art",r:"\\b(an)\\s+(?:user|users|USB|URL|unique|UPS|usual|university|useful|unit|uniform|new|server|computer|printer|problem|password|program|ticket|network|laptop|backup)\\b",g:1,v:"a",e:"Vor einem Konsonantenlaut steht a. user, USB und URL beginnen mit dem Laut „ju“, deshalb: a user, a USB stick.",cs:1},
{c:"art",r:"\\b(the most)\\s+(?:people|users|customers|companies|computers|programs|employees|problems|errors|students|devices)\\b",g:1,v:"most",e:"„Die meisten“ heißt nur most, ohne the: Most users have a password."},
{c:"art",r:"\\b(an other)\\b",g:1,v:"another",e:"another schreibt man in einem Wort."},
/* Einzahl und Mehrzahl */
{c:"noun",r:"\\b(informations|softwares|hardwares|feedbacks|advices|equipments|knowledges|datas|malwares|furnitures|homeworks|evidences)\\b",g:1,v:function(m){ var w=m[1].slice(0,-1); return /^software$/i.test(w)?["programs",w]:w; },h:"Dieses Wort hat im Englischen keine Mehrzahl.",e:"information, software, advice, equipment und data sind nicht zählbar. Sie bekommen kein -s: some information, three pieces of information."},
{c:"noun",r:"\\b(an?)\\s+(new\\s+|good\\s+|important\\s+)?(information|software|hardware|feedback|advice|equipment|malware)(?=\\s*(?:[.,;:!?]|$|\\n|that\\b|which\\b|is\\b|about\\b|to\\b|for\\b|and\\b|with\\b|on\\b|from\\b))",span:[1,3],v:function(m){ var a=(m[2]||""),n=m[3]; return n==="software"?[a+"software","a "+(/^important/.test(a)?"":"")+"program".replace(/^/,a.replace(/^important\s/,""))]:["some "+a+n,a+n,"a "+a+"piece of "+n]; },h:"Kann man dieses Wort im Englischen zählen?",e:"information, software, feedback und advice sind nicht zählbar, deshalb steht kein a davor. Sag some information oder a piece of information."},
{c:"noun",r:"\\b(much)\\s+(?:users|errors|problems|people|computers|customers|files|emails|tickets|updates|programs|devices|passwords|questions|employees)\\b",g:1,v:"many",e:"Bei zählbaren Dingen steht many: many users, many errors. much steht bei nicht zählbaren: much time."},
{c:"noun",r:"\\b(this)\\s+(?:errors|problems|files|users|settings|steps|emails|updates|programs|computers|devices)\\b",g:1,v:"these",e:"Mehrzahl von this ist these: these errors."},
/* Präposition */
{c:"prep",r:"\\bdepend(?:s|ed|ing)?\\s+(of|from)\\b",g:1,v:"on",e:"„abhängen von“ = depend on: It depends on the settings."},
{c:"prep",r:"\\binterested\\s+(for|on|at)\\b",g:1,v:"in",e:"interested in: I am interested in networks."},
{c:"prep",r:"\\bresponsible\\s+(of|to)\\s+(?=the|our|my|this|all)",g:1,v:"for",e:"„verantwortlich für“ = responsible for."},
{c:"prep",r:"\\b(consists?\\s+out\\s+of)\\b",g:1,v:function(m){ return /^consists/i.test(m[1])?"consists of":"consist of"; },e:"„bestehen aus“ = consist of, ohne out."},
{c:"prep",r:"\\bwait(?:s|ed|ing)?\\s+(of)\\b",g:1,v:"for",e:"„warten auf“ = wait for."},
{c:"prep",r:"\\b(discuss(?:es|ed)?\\s+about)\\b",g:1,v:function(m){ return m[1].replace(/\s+about$/i,""); },h:"Hier ist ein Wort zu viel.",e:"discuss steht ohne Präposition: We discussed the problem."},
{c:"prep",r:"\\b(explain|describe)(?:s|ed)?\\s+(me|us)\\b",g:2,v:"to $2",h:"Vor der Person fehlt ein kleines Wort.",e:"explain und describe brauchen to vor der Person: Please explain the problem to me. Explain to me how it works."},
{c:"prep",r:"\\b(say|says|said)\\s+(me|us|him|them)\\b",g:1,v:function(m){ return {say:"tell",says:"tells",said:"told"}[m[1].toLowerCase()]; },e:"Mit einer Person direkt danach heißt es tell: Please tell me the error message."},
{c:"prep",r:"\\b(?:inform|informed|information|informations|tell you|inform you|informed you|complain|talk|talked|speak|report)\\s+(over)\\b",g:1,v:"about",e:"„über“ heißt hier about: information about the update."},
{c:"prep",r:"\\bconnect(?:ed)?\\s+(?:it\\s+)?(with)\\s+(?:the|our|your|a)\\s+(?:server|network|internet|wi-?fi|wlan|router|vpn|computer|laptop|printer)\\b",g:1,v:"to",e:"Geräte verbindet man mit to: The laptop is connected to the network."},
{c:"prep",r:"\\b(on)\\s+the\\s+(?:picture|screenshot|photo|image)\\b",g:1,v:"in",e:"„auf dem Bild“ = in the picture, in the screenshot."},
{c:"prep",r:"\\b(at)\\s+the\\s+(?:morning|afternoon|evening)\\b",g:1,v:"in",e:"Tageszeiten: in the morning, in the afternoon, in the evening. Aber: at night."},
{c:"prep",r:"\\b(in)\\s+(?:monday|tuesday|wednesday|thursday|friday|saturday|sunday|the weekend)\\b",g:1,v:"on",e:"Wochentage stehen mit on: on Monday, on the weekend."},
{c:"prep",r:"\\b(participate(?:s|d)?)\\s+(on|at)\\b",g:2,v:"in",e:"„teilnehmen an“ = participate in."},
{c:"prep",r:"\\baccess(?:ed)?\\s+(to)\\s+(?=the|my|our|your)",g:1,cut:1,v:"",ok:function(m,b){ return /\b(can|can['’]t|cannot|could|couldn['’]t|to|will|I|we|users?)\s*$/i.test(b); },h:"access ist hier ein Verb. Ein Wort ist zu viel.",e:"Das Verb access steht ohne to: I can't access the server. Nur das Nomen braucht to: I have no access to the server."},
{c:"prep",r:"\\b(send|finish|reply|answer|complete|deliver|submit|fix|repair|solve)\\b([^.!?\\n]{0,45}?)\\b(until)\\s+(?=monday|tuesday|wednesday|thursday|friday|tomorrow|next|the end|\\d|noon|tonight)",g:3,v:"by",ok:function(m,b){ return !/(n['’]t|\bnot|\bnever)\s+(?:\w+\s+)?$/i.test(b); },l:2,h:"Meinst du „spätestens bis“ oder „die ganze Zeit bis“?",e:"Frist („spätestens bis“) = by: Please send it by Friday. until heißt „die ganze Zeit bis“: We are open until 6 p.m."},
{c:"prep",r:"\\b(in the near of)\\b",g:1,v:"near",e:"„in der Nähe von“ = near: near the server room."},
/* Wortwahl */
{c:"word",r:"\\b(actual)\\s+(?:version|status|state|situation|project|software|release|list|prices?|settings|date|driver|update|news|password)\\b",g:1,v:"current",h:"Falscher Freund: Dieses Wort bedeutet nicht „aktuell“.",e:"actual = tatsächlich. „aktuell“ = current oder latest: the current version."},
{c:"word",r:"\\b(become|becomes|became)\\s+(?:an?|the|your|no|new|many|this|my)\\s+(?:new\\s+)?(?:e-?mails?|messages?|errors?|tickets?|answers?|reply|calls?|links?|invitations?|documents?|notifications?|laptop|computer|error message|help|information|update|access|feedback|password|code)\\b",g:1,v:function(m){ return {become:"get",becomes:"gets",became:"got"}[m[1].toLowerCase()]; },alt:function(m){ return {become:"receive",becomes:"receives",became:"received"}[m[1].toLowerCase()]; },h:"Falscher Freund: Dieses Wort bedeutet nicht „bekommen“.",e:"become = werden. „bekommen“ = get oder receive: I get an error message."},
{c:"word",r:"\\b(make|makes|made)\\s+(?:an?|some)\\s+(?:photos?|pictures?|screenshots?)\\b",g:1,v:function(m){ return {make:"take",makes:"takes",made:"took"}[m[1].toLowerCase()]; },e:"Fotos und Screenshots „nimmt“ man: take a screenshot."},
{c:"word",r:"\\b(do|does|did|done)\\s+(?:an?|the|some|many|this)\\s+mistakes?\\b",g:1,v:function(m){ return {do:"make",does:"makes",did:"made",done:"made"}[m[1].toLowerCase()]; },e:"„einen Fehler machen“ = make a mistake."},
{c:"word",r:"\\b(?:my|your|a|the|his|her|our|company)\\s+(handy)\\b(?!\\s+(?:tool|feature|way|guide|trick|little|app|function|device|command|list|tip))",g:1,v:"cell phone",alt:"phone",e:"handy = praktisch. Das Handy = cell phone oder phone."},
{c:"word",r:"\\b(?:my|your|a|the|our)\\s+(beamer)\\b",g:1,v:"projector",e:"Das Gerät heißt projector. Ein beamer ist im Englischen ein Auto von BMW."},
{c:"word",r:"\\b(?:my|your|our|the)\\s+(chef)\\b",g:1,v:"boss",alt:"manager",e:"chef = Koch. Der Chef = boss oder manager."},
{c:"word",r:"\\b(?:am|is|are|was|were)\\s+(in (?:the )?home ?office)\\b",g:1,v:"working from home",e:"„im Homeoffice sein“ = work from home. Home Office ist in Großbritannien das Innenministerium."},
{c:"word",r:"\\b(in (?:the )?home ?office)\\b",g:1,v:"from home",e:"„im Homeoffice arbeiten“ = work from home. Home Office ist in Großbritannien das Innenministerium."},
{c:"word",r:"\\b(sensible)\\s+(?:data|information|files|documents)\\b",g:1,v:"sensitive",h:"Falscher Freund: Dieses Wort bedeutet „vernünftig“.",e:"sensible = vernünftig. „sensibel, vertraulich“ = sensitive: sensitive data."},
{c:"word",r:"\\b(control)\\s+(?:if|whether|(?:the|your|all) (?:cables?|passwords?|settings|e-?mail|list|connections?|spelling))\\b",g:1,v:"check",h:"Falscher Freund: „kontrollieren“ ist hier ein anderes Verb.",e:"control = steuern. „kontrollieren, prüfen“ = check: Please check the cable."},
{c:"word",r:"\\b(overtake)\\s+(?:the|this|your|my)\\s+(?:tasks?|tickets?|projects?|jobs?|work|call)\\b",g:1,v:"take over",e:"overtake = überholen. „übernehmen“ = take over."},
{c:"word",r:"\\b(in my meaning)\\b",g:1,v:"in my opinion",e:"„meiner Meinung nach“ = in my opinion."},
{c:"word",r:"\\b(it gives)\\s+(two|three|many|some|several|different|(?:an?|no)(?= (?:new |big |other )?(?:problem|error|solution|possibility|way|question|reason|update)s?\\b))\\b",g:1,v:function(m){ return /^(a|an|no)$/i.test(m[2])?"there is":"there are"; },h:"„Es gibt“ übersetzt man nicht wörtlich.",e:"„es gibt“ = there is (Einzahl) oder there are (Mehrzahl)."},
{c:"word",r:"\\b(loose)\\s+(?:the|my|your|our|their|data|access|information|all|files)\\b",g:1,v:"lose",e:"lose = verlieren. loose = locker: a loose cable."},
{c:"word",r:"\\b(costumers?)\\b",g:1,v:function(m){ return m[1].replace(/costumer/i,"customer"); },h:"Achtung, ein Buchstabe ist falsch.",e:"customer = Kunde. Ein costumer macht Kostüme."},
{c:"word",r:"\\b(?:better|faster|slower|higher|lower|older|newer|bigger|smaller|easier|cheaper|longer|more|less)\\s+(then)\\b",g:1,v:"than",e:"Im Vergleich steht than: faster than the old server. then = dann."},
{c:"word",r:"\\b(learn)\\s+(?:you|him|them|us)\\s+(?:how|to|the)\\b",g:1,v:"teach",e:"learn = lernen. „jemandem etwas beibringen“ = teach."},
{c:"word",r:"\\b(?:servers?|computers?|programs?|software|printers?|systems?|errors?|tools?|files?|devices?|problems?|updates?|routers?|laptops?|applications?)\\s+(who)\\b",g:1,v:"that",alt:"which",e:"who steht nur für Menschen. Für Dinge nimmst du that oder which."},
{c:"word",r:"\\b(how)\\s+(?:does|do|did|should)\\s+[^.!?\\n]{1,30}\\s+look like\\b",g:1,v:"what",e:"Entweder What does it look like? oder How does it look? Beides zusammen geht nicht."},
{c:"word",r:"\\b(its)\\s+(?:a|an|the|not|because|possible to|important to|working fine|too)\\b",g:1,v:"it's",e:"it's = it is. its = sein/ihr: The server lost its connection."},
{c:"word",r:"(?<![A-Za-z-])(und|oder|aber|nicht|bitte|auch|dass|weil|wenn|für|heute|gestern|morgen|danke|seit|noch|immer)(?![A-Za-z-])",g:1,v:function(m){ return {und:"and",oder:"or",aber:"but",nicht:"not",bitte:"please",auch:"also",dass:"that",weil:"because",wenn:["if","when"],"für":"for",heute:"today",gestern:"yesterday",morgen:"tomorrow",danke:"thank you",seit:["since","for"],noch:"still",immer:"always"}[m[1]]; },cs:1,h:"Hier ist ein deutsches Wort im Text geblieben.",e:"Schreib das Wort auf Englisch."},
/* Wortstellung */
{c:"order",r:"\\b(?:can|could|would|will|please|must|should)\\s+(?:you\\s+)?((me|us|them|him)\\s+("+VB.join("|")+"))\\b",g:1,v:"$3 $2",e:"Erst das Verb, dann die Person: Can you help me? Nicht: Can you me help?"},
{c:"order",r:"\\b(?:I|we|they|you)\\s+((restart|check|use|update|open|close|save|get|have|need|install|print|send|receive|test|start|turn)\\s+(always|often|never|usually|sometimes))\\s+(?:the|my|a|an|our|this|your)\\b",g:1,v:"$3 $2",e:"always, often und never stehen vor dem Verb: I always restart the computer."},
{c:"order",r:"\\b(?:I|we|they|you)\\s+(?:have|had)\\s+((the|my|our|a|an|this|your)\\s+([a-z]+)\\s+([a-z]+))\\s*(?=[.,!?\\n]|$)",g:1,v:"$4 $2 $3",ok:function(m){ return !!past(m[4])&&!/^(left|read|set|put|need|had|run|come|lost)$/i.test(m[4])&&!/^(been|not|to)$/i.test(m[3]); },e:"Das Partizip steht direkt nach have, nicht am Satzende: I have installed the driver. Nicht: I have the driver installed."},
{c:"order",r:"\\b((have|has)\\s+(yesterday|today|last week)\\s+((?:the|my|a|an|our|this|your)\\s+[a-z]+)\\s+([a-z]+))\\b",g:1,v:function(m){ var p=past(m[5]); return !p?null:/today/i.test(m[3])?m[2]+" "+m[5]+" "+m[4]+" today":p+" "+m[4]+" "+m[3]; },e:"Erst das Verb, dann das Objekt, die Zeit ganz am Ende: I installed the driver yesterday."},
/* Rechtschreibung */
{c:"spell",r:"\\b(adress|adresses|acces|recieve|recieved|wich|seperate|succesful|successfull|neccessary|neccesary|programm|programms|projekt|kontakt|standart|engeneer|enviroment|maintainance|occured|pasword|passwort|foto|fotos|tipps?|telefon|telephon|aswell|alot|untill|becouse|becaus|conection|instalation|harddisk|kabel|mashine|recomend|tommorow|tomorow|definately|succesfully|allready|wensday|buisness|calender|grammer|responsable|dokument|dokuments|problen|sincerly|thier|teh|updatet|downloadet|installieren|necesary|immediatly|usefull|helpfull)\\b",g:1,v:function(m){ return {adress:"address",adresses:"addresses",acces:"access",recieve:"receive",recieved:"received",wich:"which",seperate:"separate",succesful:"successful",successfull:"successful",succesfully:"successfully",neccessary:"necessary",neccesary:"necessary",necesary:"necessary",programm:"program",programms:"programs",projekt:"project",kontakt:"contact",standart:"standard",engeneer:"engineer",enviroment:"environment",maintainance:"maintenance",occured:"occurred",pasword:"password",passwort:"password",foto:"photo",fotos:"photos",tipp:"tip",tipps:"tips",telefon:"telephone",telephon:"telephone",aswell:"as well",alot:"a lot",untill:"until",becouse:"because",becaus:"because",conection:"connection",instalation:"installation",harddisk:"hard disk",kabel:"cable",mashine:"machine",recomend:"recommend",tommorow:"tomorrow",tomorow:"tomorrow",definately:"definitely",allready:"already",wensday:"Wednesday",buisness:"business",calender:"calendar",grammer:"grammar",responsable:"responsible",dokument:"document",dokuments:"documents",problen:"problem",sincerly:"sincerely",thier:"their",teh:"the",updatet:"updated",downloadet:"downloaded",installieren:"install",immediatly:"immediately",usefull:"useful",helpfull:"helpful"}[m[1].toLowerCase()]; },e:"Dieses Wort wird oft falsch geschrieben. Präge dir das Schriftbild ein."},
{c:"spell",r:"\\b(?:he|she|it|(?:"+DEV+"))\\s+(dont)\\b",g:1,v:"doesn't",e:"Bei he, she, it heißt es doesn't, mit Apostroph: The printer doesn't work."},
{c:"spell",r:"\\b(dont|doesnt|didnt|cant|isnt|arent|wasnt|couldnt|wouldnt|shouldnt|hasnt|havent|im|ive)\\b",g:1,v:function(m){ var x=m[1].toLowerCase(); return x==="im"?"I'm":x==="ive"?"I've":x.slice(0,-1)+"'t"; },e:"In Kurzformen fehlt ein Buchstabe. Dort steht ein Apostroph: don't, can't, I'm."},
{c:"spell",r:"\\b(can not)\\b(?!\\s+only)",g:1,v:"cannot",alt:"can't",e:"cannot schreibt man zusammen."},
/* Groß und klein */
{c:"caps",r:"(?<![\\w.'’\\-/\\\\:])(i)(?=\\s|['’](?:m|ve|ll|d)\\b)(?!\\s*[.=)<+\\-])",g:1,v:"I",cs:1,e:"I (ich) schreibt man immer groß."},
{c:"caps",r:"(?:(?<![\\s\\S])|(?<!\\b(?:etc|approx|incl|excl))(?<=[a-z]{3})[.!?] +)([a-z]+)(?= [a-z])",g:1,v:function(m){ return m[1].charAt(0).toUpperCase()+m[1].slice(1); },cs:1,ok:function(m){ return !/^(npm|sudo|git|ping|ipconfig|cd|ls|i)$/.test(m[1]); },h:"Wie beginnt ein Satz?",e:"Ein Satz beginnt mit einem Großbuchstaben."},
{c:"caps",r:"\\b(monday|tuesday|wednesday|thursday|friday|saturday|sunday|january|february|april|june|july|august|september|october|november|december|english|german)\\b",g:1,v:function(m){ return m[1].charAt(0).toUpperCase()+m[1].slice(1); },cs:1,e:"Wochentage, Monate und Sprachen schreibt man im Englischen groß."},
{c:"caps",r:"\\b(?:the|a|an|my|your|our|this|new|every|no|old|The|A|An|My|Your|Our|This)\\s+("+COMP+")\\b(?!\\s+(?:[A-Z]|\\d|menu|tab|button|key))(?!-)",g:1,v:function(m){ return m[1].toLowerCase(); },cs:1,ok:function(m,b,a){ return m[1]!=="Internet"&&!/^[.\w]*\.(exe|msc|dll)/.test(a); },e:"Nomen schreibt man im Englischen klein: the server, my computer. Groß sind nur Namen."},
/* Zeichensetzung */
{c:"punct",r:"\\b(?:know|think|thought|said|say|see|hope|believe|mean|means|sure|saw|noticed|notice|shows?|is|told (?:me|him|us|her|them)|tell (?:me|him|us|her|them))(,)\\s+that\\b",g:1,v:"",h:"Vor „dass“ steht im Deutschen ein Komma. Und im Englischen?",e:"Vor that (dass) steht im Englischen kein Komma: I think that the cable is broken."},
{c:"punct",r:"\\b(\\d+,\\d{1,2})(?=\\s?(?:GB|MB|TB|GHz|MHz|%|V|W|kg|cm|mm|seconds|hours|euros?|€|dollars?|percent)(?![a-z]))",g:1,v:function(m){ return m[1].replace(",","."); },h:"Komma oder Punkt? Bei Zahlen ist es im Englischen umgekehrt.",e:"Im Englischen steht bei Dezimalzahlen ein Punkt: 2.5 GHz. Das Komma trennt Tausender: 1,000."},
{c:"punct",r:"\\b((1[3-9]|2[0-3])(?::(\\d\\d))? o['’]clock(?:\\.(?=\\s|$))?)",g:1,v:function(m){ return (m[2]-12)+(m[3]?":"+m[3]:"")+" p.m."; },e:"o'clock steht nur bei 1 bis 12. Nachmittags schreibt man in den USA p.m.: 2 p.m."},
{c:"punct",r:"(?<![\\d.])(\\d{1,2})\\.(\\d{1,2})\\.(20\\d\\d)(?![\\d.]\\d)",g:0,v:function(m){ return "January February March April May June July August September October November December".split(" ")[m[2]-1]+" "+(+m[1])+", "+m[3]; },ok:function(m){ return m[1]>0&&m[1]<32&&m[2]>0&&m[2]<13; },l:2,h:"So schreibt man ein Datum auf Deutsch. Mit ausgeschriebenem Monat ist es für alle eindeutig.",e:"Schreib den Monat aus: December 29, 2026 (USA). So verwechselt niemand Tag und Monat."},
/* Ton */
{c:"tone",r:"\\b(dear ladies and gentlemen|dear ladies and gentleman)\\b",g:1,v:"Dear Sir or Madam",alt:"Dear Support Team",e:"„Sehr geehrte Damen und Herren“ = Dear Sir or Madam. Noch besser: der Name oder das Team."},
{c:"tone",r:"\\b((?:with )?(?:friendly|kind) greetings|best greetings|many greetings)\\b",g:1,v:"Kind regards",alt:"Best regards",e:"„Mit freundlichen Grüßen“ = Kind regards oder Best regards."},
{c:"tone",r:"\\b((?:hello|hi|dear) together)\\b",g:1,v:function(m){ return m[1].split(/\s/)[0]+" everyone"; },e:"„Hallo zusammen“ = Hello everyone oder Hi all."},
{c:"tone",r:"(?:^|\\n)(?:dear|hello|hi)[^\\n]{0,45},[ \\t]*\\n+\\s*([a-z]+)(?=[' ])",g:1,v:function(m){ return m[1].charAt(0).toUpperCase()+m[1].slice(1); },c2:"caps",cs:0,ok:function(m){ return /^[a-z]/.test(m[1])&&m[1]!=="i"; },h:"Wie beginnt der erste Satz nach der Anrede?",e:"Nach der Anrede beginnt der Text im Englischen groß, auch nach einem Komma.",keep:1},
{c:"tone",r:"\\b(I want)\\s+(?=to|you|an?\\b|the)",g:1,v:"I would like",alt:"I'd like",l:2,f:["email","ticket"],ok:function(m,b){ return !/\bif\s*$/i.test(b); },e:"I want klingt fordernd. Höflicher ist I would like."},
{c:"tone",r:"(?:^|[.!?]\\s+|\\n)(you (?:must|have to))\\s+(?=[a-z]+)",g:1,v:"Please",f:["email"],l:2,ok:function(m,b,a){ return !/^\s*(be|not|have)\b/.test(a); },e:"You must klingt wie ein Befehl. In einer E-Mail an Kunden ist Please … oder Could you … besser."},
{c:"tone",r:"(?:^|[.!?]\\s+|\\n)((send|give|call|tell|fix|repair|answer|help)\\s+(?:me|us|it|the|my|this))\\b",g:1,v:function(m){ return "Please "+m[1].charAt(0).toLowerCase()+m[1].slice(1); },f:["email","ticket"],keep:1,h:"Das ist ein Befehl. Welches kleine Wort macht daraus eine Bitte?",e:"Ohne please klingt der Satz wie ein Befehl. Noch höflicher: Could you …?"},
{c:"tone",r:"([!?]{2,})",g:1,v:function(m){ return m[1].indexOf("?")>-1?"?":"."; },e:"Mehrere Ausrufezeichen wirken im Beruf laut oder verärgert. Eins reicht, oft ist ein Punkt besser."},
{c:"tone",r:"\\b(asap)\\b",g:1,v:"as soon as possible",l:2,f:["email"],e:"ASAP wirkt drängend. Schreib es aus oder nenne einen Termin."},
/* Textart */
{c:"style",r:"\\b((?:it |that |the [a-z]+ )?(?:doesn['’]t|does not|didn['’]t|did not) work)\\s*(?=[.!\\n]|$)",g:1,v:[],l:2,f:["ticket","bug"],h:"Das ist richtig, hilft dem Support aber wenig. Was genau passiert?",e:"Schreib, was du siehst: The printer shows error 50. The page stays blank. The app closes after two seconds."},
{c:"style",r:"\\b(maybe|probably|i think|i guess)\\b",g:1,v:[],l:3,f:["bug","doku"],h:"Weißt du es, oder vermutest du es? In diesem Text zählen Fakten.",e:"Trenne Beobachtung und Vermutung. Schreib, was du gesehen hast, und kennzeichne eine Vermutung klar: Possible cause: …"},
{c:"style",r:"(?:^|\\n|[.]\\s+)(?:\\d+[.)]\\s*)?(you (?:must|have to|need to|should))\\s+([a-z]+)",span:[1,2],v:function(m){ return m[2].charAt(0).toUpperCase()+m[2].slice(1); },f:["doku"],l:2,ok:function(m){ return !!IS[m[2].toLowerCase()]; },keep:1,h:"In einer Anleitung geht es kürzer. Beginne direkt mit dem Verb.",e:"Anleitungen stehen im Imperativ: Click Save. Restart the computer."},
{c:"style",r:"\\b((?:do|does|did|is|are|was|were|has|have|had|ca|wo|could|should|would)n['’]t)\\b",g:1,v:function(m){ var x=m[1].toLowerCase().replace("’","'"); return x==="can't"?"cannot":x==="won't"?"will not":x.slice(0,-3)+" not"; },l:3,f:["doku"],e:"In einer Dokumentation schreibt man Kurzformen meist aus: does not, cannot."},
{c:"style",r:"\\b(in order to|due to the fact that|at this point in time|a large number of|in the event that)\\b",g:1,v:function(m){ return {"in order to":"to","due to the fact that":"because","at this point in time":"now","a large number of":"many","in the event that":"if"}[m[1].toLowerCase()]; },l:3,e:"Das geht kürzer. Ein Wort statt drei liest sich leichter."}
];
/* Weitere feste Wendungen aus der Seite Häufige Fehler: [Fehlerart, Muster (Gruppe 1 = markiert), Lösung(en), Erklärung, Niveau] */
var MORE=[
["word","\\b(actually),\\s+(?:the|our|we)\\b[^.!?\\n]{0,30}\\b(?:unavailable|offline|down|working on|slow)\\b","currently","actually = eigentlich. „aktuell, zurzeit“ = currently."],
["word","\\b((?:can|could|may|might) eventually) (?=install|update|restart|help|solve|use|be|send|come|start)","might","eventually = schließlich, am Ende. „eventuell“ = possibly oder might."],
["word","\\b((?:meeting )protocol)\\b","meeting minutes","„Protokoll“ einer Besprechung = minutes. protocol ist in der IT ein Regelwerk wie HTTP."],
["word","\\b(IT personal)\\b","IT staff","„Personal“ = staff oder personnel. personal = persönlich."],
["word","\\b(personnel) (?:opinion|data|account|computer|password|information|folder)\\b","personal","personal = persönlich. personnel = die Belegschaft."],
["word","\\b(?:in|at) (?:our|the|a|my) (fabric)\\b","factory","fabric = Stoff. „Fabrik“ = factory."],
["word","\\b(?:in|at) (?:our|my|the) (concern)\\b(?= (?:has|have|we|there))","company","concern = Sorge. „Konzern“ = company oder corporation."],
["word","\\b(IT branch)\\b","IT industry","branch = Filiale oder Zweig. „Branche“ = industry."],
["word","\\b(undertook|undertake) (?:several|some|many|the following) (?:\\w+ )?steps\\b",{undertook:"took",undertake:"take"},"„Schritte unternehmen“ = take steps."],
["word","\\b(realize|realise) (?:the|this|our|a) (?:migration|project|update|order|solution|network)\\b","implement","realize = bemerken. „umsetzen“ = implement oder carry out."],
["word","\\b(have|has) the possibility to\\b","can","„die Möglichkeit haben“ klingt wörtlich übersetzt. Sag can oder be able to.",2,"poss"],
["word","\\b(?:in|to|from) (?:the|a|my|this|your) (map)\\b(?= [\"“„']| called| named| Documents| Reports)","folder","map = Landkarte. „Ordner, Mappe“ = folder."],
["word","\\b(?:displays?|displayed|shows?|showed|get|got|gives?) (an? mistake)\\b","an error","Geräte und Programme zeigen einen error. mistake = Fehler, den ein Mensch macht."],
["word","\\b(?:my|your|the|his|her|our|new) (access data)\\b","login details","„Zugangsdaten“ = login details oder credentials.",2],
["word","\\b(?:some|several|two|three|many|all) (persons)\\b","people","Die Mehrzahl von person ist people."],
["word","\\b(What art) of\\b","What kind","art = Kunst. „Art“ = kind oder type."],
["word","\\b(?:I have|we have) (a date) with\\b","an appointment","date = Verabredung. Beruflicher Termin = appointment oder meeting."],
["prep","\\b(?:took|take|takes|taking) part (at|on)\\b","in","„teilnehmen an“ = take part in."],
["prep","\\bconsists? (from)\\b","of","„bestehen aus“ = consist of."],
["prep","\\bcontribut(?:e|es|ed) (for)\\b","to","„beitragen zu“ = contribute to."],
["prep","\\bfocus(?:es|ed)? (in|at)\\b","on","„sich konzentrieren auf“ = focus on."],
["prep","\\bspeciali[sz](?:e|es|ed) (on|for)\\b","in","„sich spezialisieren auf“ = specialize in."],
["prep","\\bexperience (about)\\b","with","„Erfahrung mit“ = experience with."],
["prep","\\b(?:good|basic|some|no|little|much|my|his|her) knowledge (in|about)\\b","of","„Kenntnisse in“ = knowledge of."],
["prep","\\b(?:have|has|need|get|no) (?:no )?access (on)\\b","to","„Zugriff auf“ = access to."],
["prep","\\b(?:please|can|to|will|I|we|you) (contact to)\\b(?= (?:the|our|your|us|me))","contact","contact ist hier ein Verb und steht ohne to: Please contact our help desk."],
["prep","\\b(reply) (?:me|us)\\b","reply to","„mir antworten“ = reply to me."],
["prep","\\b(?:please|to|can|will|you|I|we|not) (answer to) (?:my|your|our|this|the) (?:e-?mail|question|message|call)s?\\b","answer","Das Verb answer steht ohne to: Please answer my email."],
["prep","\\b(ask(?:ed)? to) (?:the|my|our|your) (?:administrator|admin|colleague|customer|user|manager|boss|technician|trainer|support)\\b(?! to)",{"asked to":"asked","ask to":"ask"},"ask steht direkt vor der Person: I asked the administrator."],
["prep","\\b(in) the (?:first|second|third|fourth|fifth|ground|\\d+(?:st|nd|rd|th)) floor\\b","on","Stockwerke stehen mit on: on the second floor."],
["prep","\\b(per) (?:e-?mail|phone|telephone|post|mail)\\b","by","„per E-Mail“ = by email."],
["prep","\\b(at|in) (?:Monday|Tuesday|Wednesday|Thursday|Friday|Saturday|Sunday)\\b","on","Vor Wochentagen steht on: on Monday."],
["prep","\\b(on) \\d{1,2}(?::\\d\\d)? ?(?:a\\.?m|p\\.?m|o['’]clock)","at","Vor Uhrzeiten steht at: at 10 a.m."],
["prep","\\b(on) (?:January|February|March|April|May|June|July|August|September|October|November|December)(?=[.,!?\\n]| (?:we|the|and)|$)","in","Vor einem Monat ohne Tag steht in: in September. Mit Tag: on September 5."],
["prep","\\b((?:on|in|at) (next|last|this) (week|month|year|Monday|Tuesday|Wednesday|Thursday|Friday))\\b","$2 $3","Vor next, last und this steht keine Präposition: We will call you next Monday."],
["prep","\\b(works? by) (?:an? |the )(?:\\w+ )?(?:company|bank|hospital|firm)\\b",{"works by":"works for","work by":"work for"},"„bei einer Firma arbeiten“ = work for oder work at a company."],
["word","\\b(today) (?:morning|afternoon|evening)\\b","this","„heute Morgen“ = this morning."],
["tense","\\b(has|have) went\\b",{has:"has gone",have:"have gone"},"go, went, gone: Nach have steht die dritte Form.",1,"went"],
["tense","\\bif (?:I|we|you|they|he|she|the \\w+) (would) (?:restart|update|install|change|have|use|buy|check|replace)\\b","","Im if-Satz steht kein would: If we restarted the server, the problem might disappear.",2],
["tense","\\b((?:server|system|computer|laptop|program|app|application|PC) is) crashed\\b","","crash bildet die Vergangenheit ohne is: The server crashed oder has crashed.",1,"crash"],
["verb","\\b(?:I|we) (would like that you)\\b","would like you to","would like + Person + to: I would like you to reset my password."],
["verb","\\b(I am agree|I['’]m agree)\\b","I agree","agree ist ein Verb, kein Adjektiv: I agree with you."],
["art","\\b(?:She|He) is (administrator|technician|developer|system administrator|programmer|student|trainee|manager)\\b","","Vor Berufen steht ein Artikel: She is a system administrator.",1,"job"],
["art","\\bI am (administrator|technician|developer|system administrator|programmer|student|trainee|manager|apprentice)\\b","","Vor Berufen steht ein Artikel: I am a trainee.",1,"job"],
["art","\\b(?:to|on|in|from) (internet)(?=[.,!?\\n]| (?:and|but|again|now|is|at)\\b|$)","the internet","Beim Internet steht the: connected to the internet."],
["art","\\b(an access) to\\b","access","access ist nicht zählbar: The users need access to the server."],
["noun","\\b(every|each) (users|employees|computers|devices|files|servers|customers|laptops|printers|programs|passwords|accounts|days|weeks|months)\\b","","every und each stehen mit der Einzahl: every user.",1,"each"],
["noun","\\b(all) (device|user|computer|file|server|employee|customer|laptop|printer|program|password|account)\\b(?=[.,!?]| (?:are|have|is|has|need|must|should|can|were))","","all steht mit der Mehrzahl: all users.",1,"all"],
["noun","\\bone of (?:the|our|my|your) (server|user|computer|device|printer|laptop|customer|colleague|file)\\b(?=[.,!?]| (?:is|are|has|was|can|does|in))","$1s","„einer der …“: one of + Mehrzahl: one of the servers."],
["noun","\\b(?:two|three|four|five|six|several|many|some) (server|user|computer|device|printer|laptop|customer|colleague|file|error|problem|ticket|update|program|password|minute|hour|day|week|month)\\b(?=[.,!?]| (?:are|have|and|ago|were|in|on|for|with)\\b|$)","$1s","Nach einer Zahl steht die Mehrzahl: three servers."],
["word","(?<!or )\\b(more (faster|slower|bigger|smaller|better|cheaper|easier|newer|older|safer|higher|lower))\\b","$2","Entweder more oder die Endung -er: faster, nicht more faster."],
["word","\\b(?:more|less) \\w+ (as) (?:the|my|our|an?|before)\\b","than","Nach more und less steht than: more flexible than the old system."],
["word","\\b(?:faster|slower|bigger|smaller|better|cheaper|easier|newer|older|safer|higher|lower) (as)\\b","than","Nach der Steigerung steht than: faster than the old PC."],
["word","\\b(?:works?|runs?|worked|ran|working) (?:very |really )?(good)\\b(?=[.,!?\\n]| again| now|$)","well","good beschreibt ein Ding, well beschreibt, wie etwas funktioniert: It works well."],
["word","\\b(?:runs?|works?) (?:very |really )?(stable|slow|perfect|normal|correct)\\b(?=[.,!?\\n]| again| now|$)","","Nach einem Verb steht das Adverb mit -ly: It runs slowly.",1,"ly"],
["word","\\b(?:was|were|is|are|been) (?:\\w+ed) (successful|correct|automatic|manual|complete)\\b(?=[.,!?\\n]|$)","","Wie wurde es gemacht? Adverb mit -ly: installed successfully.",1,"ly"],
["tense","\\bI (write (?:to )?you) (?:because|about|to|regarding)\\b","am writing to you","In E-Mails steht hier die Verlaufsform: I am writing to you because …"],
["spell","\\b(analysises|stati)\\b",{analysises:"analyses",stati:"statuses"},"Diese Mehrzahl ist unregelmäßig: analyses, statuses."]
];
/* Sonderformen: Funktion bekommt den Treffer */
var SP={
 job:function(m){ return (/^[aeiou]/i.test(m[1])?"an ":"a ")+m[1]; },
 poss:function(m){ return {have:"can",has:"can"}[m[1].toLowerCase()]; },
 went:function(m){ return m[1]+" gone"; },
 crash:function(m){ return m[1].replace(/\sis$/i,"")+" has"; },
 each:function(m){ return m[1]+" "+m[2].slice(0,-1); },
 all:function(m){ return m[1]+" "+m[2]+"s"; },
 ly:function(m){ return {stable:"reliably",slow:"slowly",perfect:"perfectly",normal:"normally",correct:"correctly",successful:"successfully",automatic:"automatically",manual:"manually",complete:"completely"}[m[1].toLowerCase()]; }
};
MORE.forEach(function(a){ var k=a[5],q={c:a[0],r:a[1],g:1,e:a[3],l:a[4]||1};
  if(k==="went"||k==="each"||k==="all") q.g=0;
  if(k==="poss"){ q.g=0; }
  q.v=k?SP[k]:typeof a[2]==="object"?function(m){ return a[2][m[1].toLowerCase()]; }:a[2]===""?[]:a[2]; RULES.push(q); });
RULES.forEach(function(q){ try{ q.x=new RegExp(q.r,"dgm"+(q.cs?"":"i")); }catch(e){ q.x=null; }   /* sehr alte Browser: Regel auslassen */ if(q.c2) q.c=q.c2; });
var LV={A2:1,B1:2,B2:3},LONG={A2:18,B1:24,B2:30};

function fill(v,m){ return v.replace(/\$(\d)/g,function(a,i){ return m[+i]||""; }); }
function hit(o,n,w,v,q){ return {o:o,n:n,w:w,v:v,c:q.c,h:q.h||CAT[q.c].h,e:q.e||CAT[q.c].e}; }
function check(t,op){ op=op||{}; var lv=LV[op.l]||2,out=[];
  RULES.forEach(function(q){ if((q.l||1)>lv||q.f&&q.f.indexOf(op.f)<0||!q.x) return; q.x.lastIndex=0; var m;
    while((m=q.x.exec(t))){ if(!m[0]){ q.x.lastIndex++; continue; }
      if(q.ok&&!q.ok(m,t.slice(Math.max(0,m.index-80),m.index),t.slice(m.index+m[0].length))) continue;
      var a=q.span?m.indices[q.span[0]][0]:m.indices[q.g||0][0],b=q.span?m.indices[q.span[1]][1]:m.indices[q.g||0][1],w=t.slice(a,b),v=typeof q.v==="function"?q.v(m):q.v;
      if(v===undefined||v===null||v===""&&typeof q.v==="function") continue;
      v=[].concat(v).map(function(x){ return fill(x,m); }); if(q.alt) v.push(typeof q.alt==="function"?q.alt(m):q.alt);
      if(q.c!=="caps"&&!q.keep&&/^[A-ZÄÖÜ]/.test(w)&&!/^I\b/.test(w)&&!/^[A-Z]{2,}$/.test(w)) v=v.map(function(x){ return x.charAt(0).toUpperCase()+x.slice(1); });
      if(q.cut){ while(/\s/.test(t.charAt(b))) b++; w=t.slice(a,b); }                       /* Wort streichen: Leerzeichen dahinter mitnehmen */
      if(v.length&&v[0]===w) continue; out.push(hit(a,b-a,w,v,q)); } });
  /* sehr lange Sätze */
  var re=/[^.!?\n]+[.!?]?/g,m,mx=LONG[op.l]||24; while((m=re.exec(t))){ var k=(m[0].match(/[A-Za-zÀ-ž0-9'’-]+/g)||[]).length; if(k>mx){ var s=m[0].search(/\S/),f=/^\S+(?:\s+\S+){0,3}/.exec(m[0].slice(s))[0]; out.push({o:m.index+s,n:f.length,w:f,v:[],c:"style",h:"Dieser Satz hat "+k+" Wörter. Mach daraus zwei.",e:"Ein Satz, ein Gedanke. Auf deinem Niveau sind höchstens "+mx+" Wörter gut. Setze einen Punkt, wo and, but, because oder which steht.",long:1}); } }
  return tidy(out,t); }
/* Überschneidungen: der erste (eigene) Treffer gewinnt; nichts in `Code` */
function tidy(a,t){ var code=[],m,re=/`[^`\n]+`/g; while((m=re.exec(t))) code.push([m.index,m.index+m[0].length]);
  a=a.filter(function(x){ return !code.some(function(c){ return x.o<c[1]&&x.o+x.n>c[0]; }); }); var out=[];
  a.sort(function(x,y){ return (x.long?1:0)-(y.long?1:0)||(x.v.length?0:1)-(y.v.length?0:1); }).forEach(function(x){ if(!out.some(function(y){ return x.o<y.o+y.n&&x.o+x.n>y.o; })) out.push(x); });
  return out.sort(function(x,y){ return x.o-y.o; }); }

/* ---------- LanguageTool ---------- */
/* [Muster für Regelname oder Meldung, Fehlerart, Hinweis, Erklärung], der erste Treffer gilt */
var LT=[
 [/HE_VERB_AGR|AGREEMENT|_VBZ|VERB_AGR|third.person|does not (?:seem to )?agree|subject.*verb/i,"agree"],
 [/EN_A_VS_AN/,"art","a oder an? Sprich das nächste Wort laut aus.","an steht vor einem Vokallaut, a vor einem Konsonantenlaut. Es zählt der Laut, nicht der Buchstabe."],
 [/article|determiner|DT_|_THE_|A_UNCOUNT|A_NNS|missing.*(?:a|an|the)\b/i,"art"],
 [/uncountable|plural|singular|countable|_NNS|MANY_NN|MUCH_COUNT/i,"noun"],
 [/base form|infinitive|gerund|-ing form|DID_BASEFORM|MD_BASEFORM|TO_NON_BASE|ing.form/i,"verb"],
 [/past tense|past participle|past simple|present perfect|tense|HAVE_PART|BEEN_PART|SINCE_/i,"tense"],
 [/preposition|DEPEND_ON|IN_THE_|ON_THE_/i,"prep"],
 [/ENGLISH_WORD_REPEAT_RULE|repeated a word|WORD_REPEAT/i,"spell","Hier steht etwas doppelt.","Ein Wort steht zweimal hintereinander. Lösche eins davon."],
 [/UPPERCASE_SENTENCE_START|start with an uppercase/i,"caps","Wie beginnt ein Satz?","Ein Satz beginnt mit einem Großbuchstaben."],
 [/I_LOWERCASE/,"caps"],
 [/word order|WORD_ORDER/i,"order"],
 [/COMMA|comma/,"punct","Prüfe das Komma: Fehlt eins, oder ist eins zu viel?","Im Englischen steht ein Komma nach einleitenden Wörtern (However, …) und nach einem if-Satz am Anfang. Vor that und because steht meist keins."],
 [/hyphen|compound|COMPOUND/i,"spell","Zusammen, getrennt oder mit Bindestrich?","Hier geht es um die Schreibweise mit Bindestrich, getrennt oder zusammen. Vor einem Nomen steht oft ein Bindestrich: a two-hour meeting."]
];
var LTC={TYPOS:"spell",CASING:"caps",PUNCTUATION:"punct",TYPOGRAPHY:"punct",CONFUSED_WORDS:"word",FALSE_FRIENDS:"word",COLLOCATIONS:"word",SEMANTICS:"word",COMPOUNDING:"spell",STYLE:"style",REDUNDANCY:"style",PLAIN_ENGLISH:"style",REPETITIONS_STYLE:"style",REPETITIONS:"style",GRAMMAR:"verb",NONSTANDARD_PHRASES:"word"};
var GEN={word:"Dieses Wort wird leicht mit einem ähnlichen verwechselt oder passt nicht zu den Wörtern daneben.",verb:"Die Grammatik stimmt an dieser Stelle nicht. Prüfe die Form der Wörter und ob ein Wort fehlt oder zu viel ist.",style:"Das ist nicht falsch, lässt sich aber klarer oder kürzer sagen."};
function fromLT(r,t,op){ op=op||{}; var lv=LV[op.l]||2,known=op.known||{},mask=op.mask||[],out=[];
  ((r&&r.matches)||[]).forEach(function(x){ var o=x.offset,n=x.length,w=t.substr(o,n),k=x.rule||{},cid=(k.category||{}).id||"",v=(x.replacements||[]).slice(0,6).map(function(q){ return q.value; }),msg=String(x.message||"");
    if(!n||!w||mask.some(function(q){ return o<q[1]&&o+n>q[0]; })) return;
    if(cid==="TYPOGRAPHY"||lv<3&&/^(PLAIN_ENGLISH|REPETITIONS|REPETITIONS_STYLE|REDUNDANCY)$/.test(cid)||lv<2&&/^(STYLE|PUNCTUATION|COMPOUNDING)$/.test(cid)) return;
    var c="",h="",e="";
    if(cid==="TYPOS"||/^MORFOLOGIK/.test(k.id||"")){ c="spell";
      if(/[\d_\/\\@.]/.test(w)||/^[A-Z]{2,}s?$/.test(w)||/^[a-z]+[A-Z]|^[A-Z][a-z]+[A-Z]/.test(w)||known[w.toLowerCase()]) return;   /* Namen, Abkürzungen und Fachwörter */
      if(/^[A-Z]/.test(w)&&/\b(Mr|Mrs|Ms|Dr|Dear|Hi|Hello|regards|Regards|wishes)[.,]?\s+(?:[A-Z][a-zäöüß]+\s+)?$/.test(t.slice(0,o))) return; }
    else { for(var i=0;i<LT.length;i++) if(LT[i][0].test((k.id||"")+" "+msg)){ c=LT[i][1]; h=LT[i][2]; e=LT[i][3]; break; } if(!c||cid==="CONFUSED_WORDS"||cid==="FALSE_FRIENDS"||LTC[cid]==="style"){ c=LTC[cid]||"word"; h=e=""; } if(!e&&GEN[c]&&!(LT[i]&&LT[i][1]===c)) e=GEN[c]; }
    out.push({o:o,n:n,w:w,v:v.filter(function(q){ return q!==w; }),c:c,h:h||CAT[c].h,e:e||CAT[c].e,en:msg}); });
  return out; }

/* ---------- Übungssätze: [Satz mit ___, [richtig, falsch, falsch], warum] ---------- */
var EX={
tense:[["I ___ the driver yesterday.",["installed","have installed","install"],"yesterday ist vorbei: Simple Past."],["The server has been offline ___ two hours.",["for","since","until"],"Dauer = for."],["We have used this software ___ 2022.",["since","for","from"],"Zeitpunkt = since."],["If you ___ the router, the internet will work again.",["restart","will restart","restarted"],"Kein will im if-Satz."],["The technician ___ the cable last week.",["replaced","has replaced","replaces"],"last week ist vorbei: Simple Past."],["She ___ here since January.",["has worked","works","is working"],"Von früher bis jetzt: Present Perfect."]],
agree:[["The printer ___ a new cartridge.",["needs","need","needing"],"he, she, it: Verb mit -s."],["The app ___ start after the update.",["doesn't","don't","isn't"],"he, she, it: doesn't."],["There ___ three open tickets.",["are","is","be"],"Mehrzahl: there are."],["The users ___ waiting for an answer.",["are","is","was"],"users ist Mehrzahl."],["The system ___ an error message.",["shows","show","showing"],"he, she, it: Verb mit -s."]],
verb:[["The backup didn't ___.",["work","worked","works"],"Nach didn't steht die Grundform."],["You must ___ your password.",["change","to change","changing"],"Nach must steht die Grundform ohne to."],["I look forward to ___ from you.",["hearing","hear","heard"],"look forward to + ing."],["I suggest ___ the cable first.",["checking","to check","check to"],"suggest + ing."],["The customer wants us ___ the laptop.",["to repair","that we repair","repair"],"want + Person + to."],["You can close the window without ___ the file.",["saving","to save","save"],"Nach without steht die -ing-Form."]],
art:[["I get ___ error message.",["an","a","the a"],"Vokallaut: an."],["Each employee needs ___ user account.",["a","an","one of"],"user beginnt mit dem Laut „ju“: a."],["___ users forget their password sometimes.",["Most","The most","The mostly"],"„Die meisten“ = most, ohne the."],["Please plug in ___ USB cable.",["a","an","any of"],"USB beginnt mit dem Laut „ju“: a."],["The device needs ___ IP address.",["an","a","some"],"IP beginnt mit einem Vokallaut: an."]],
noun:[["Can you send me more ___?",["information","informations","an information"],"information ist nicht zählbar."],["We installed new ___ on all computers.",["software","softwares","a software"],"software ist nicht zählbar."],["How ___ users are affected?",["many","much","more"],"Zählbar: many."],["___ errors appear every morning.",["These","This","That"],"Mehrzahl von this: these."],["Thank you for your ___.",["advice","advices","an advice"],"advice ist nicht zählbar."]],
prep:[["The speed depends ___ the connection.",["on","of","from"],"depend on."],["The laptop is connected ___ the network.",["to","with","at"],"Geräte: connected to."],["Please send me the file ___ Friday.",["by","until","till to"],"Frist, spätestens bis: by."],["You can see the error ___ the screenshot.",["in","on","at"],"in the screenshot."],["Who is responsible ___ the server room?",["for","of","to"],"responsible for."],["Could you explain the problem ___ me?",["to","for","at"],"explain something to someone."]],
word:[["Please install the ___ version of the software.",["current","actual","eventual"],"aktuell = current. actual = tatsächlich."],["I ___ an error message every time.",["get","become","make"],"bekommen = get. become = werden."],["Please ___ a screenshot of the error.",["take","make","do"],"take a screenshot."],["Never send ___ data by email.",["sensitive","sensible","sensational"],"vertraulich = sensitive. sensible = vernünftig."],["The new server is faster ___ the old one.",["than","then","as"],"Vergleich: than."],["Be careful, or you will ___ your data.",["lose","loose","lost"],"verlieren = lose. loose = locker."]],
order:[["Can you ___, please?",["help me","me help","to me help"],"Erst das Verb, dann die Person."],["I ___ the computer in the morning.",["always restart","restart always","restart ever"],"always steht vor dem Verb."],["I have ___.",["installed the update","the update installed","the installed update"],"Das Partizip steht direkt nach have."],["We will ___.",["test the backup tomorrow","tomorrow the backup test","the backup tomorrow test"],"Verb, Objekt, dann die Zeit."],["She ___ late to a meeting.",["never comes","comes never","never does comes"],"never steht vor dem Verb."]],
spell:[["Please enter your email ___.",["address","adress","addres"],"address hat dd und ss."],["The two networks are ___.",["separate","seperate","separat"],"separate: in der Mitte steht par."],["Did you ___ my message?",["receive","recieve","receve"],"Nach c steht ei: receive."],["The installation was ___.",["successful","succesful","successfull"],"successful: cc, ss, am Ende ein l."],["We store the data in a safe ___.",["environment","enviroment","enviremont"],"environment hat ein n vor dem m."]],
caps:[["The ___ is offline again.",["server","Server","SERVER"],"Nomen schreibt man klein."],["The meeting is on ___.",["Monday","monday","MONDAY"],"Wochentage schreibt man groß."],["Yesterday ___ replaced the hard drive.",["I","i","me"],"I schreibt man immer groß."],["The manual is in ___.",["English","english","ENGLISH"],"Sprachen schreibt man groß."],["Please open a new ___.",["ticket","Ticket","TICKET"],"Nomen schreibt man klein."]],
punct:[["I think ___ is broken.",["that the cable",", that the cable","that, the cable"],"Kein Komma vor that."],["The processor runs at ___ GHz.",["3.5","3,5","3;5"],"Dezimalpunkt statt Komma."],["The maintenance starts at ___.",["2 p.m.","14 o'clock","14 p.m."],"p.m. mit den Zahlen 1 bis 12."],["The disk has ___ GB.",["1,000","1.000","1;000"],"Im Englischen trennt das Komma die Tausender."],["If the screen is black, ___.",["press any key","that press any key",", press any key"],"Ein Komma nach dem if-Satz, dann direkt der Hauptsatz."]],
tone:[["___ to order two new monitors.",["I would like","I want","I will have"],"I would like ist höflicher."],["___ send me the error message?",["Could you","You must","Will you not"],"Could you …? ist eine höfliche Bitte."],["___,\nJana Berger",["Kind regards","With friendly greetings","Bye bye"],"Mit freundlichen Grüßen = Kind regards."],["___, the server will restart at 6 p.m.",["Hello everyone","Hello together","Dear together"],"Hallo zusammen = Hello everyone."],["I am ___ the delay.",["sorry for","sorry because","sad for"],"sorry for the delay ist eine übliche Entschuldigung."]],
style:[["Bug report: The app ___.",["closes after two seconds","does not work","is very bad"],"Genau beschreiben, was passiert."],["Manual: ___ the Save button.",["Click","You have to click","You should maybe click"],"Anleitungen beginnen mit dem Verb."],["Restart the PC ___ finish the update.",["to","in order that to","for to"],"to reicht."],["The update failed ___ the disk is full.",["because","due to the fact","because of"],"Vor einem ganzen Satz: because."],["Ticket title: ___",["Printer on floor 2 shows error 50","Help!!!","Problem"],"Ein guter Titel nennt Gerät, Ort und Problem."]]
};
var api={CAT:CAT,check:check,fromLT:fromLT,tidy:tidy,EX:EX,RULES:RULES}; W.GWSchreib=api; if(typeof module!=="undefined"&&module.exports) module.exports=api;
})(typeof window!=="undefined"?window:globalThis);
