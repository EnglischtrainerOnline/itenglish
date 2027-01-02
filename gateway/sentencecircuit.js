/* Satzbau (#satzbau): Wörter per Ziehen in die richtige Reihenfolge bringen.
   Jedes Wort ist ein Hardware-Bauteil, der Satz ist ein Stromkreis: Stimmt die Reihenfolge, wacht ein Gerät auf.
   Sätze: sentence-circuit.json, eine Zeile je Satz: [Regel, Lernfeld, "Rolle Text/Rolle Text/…", Deutsch, weitere richtige Reihenfolgen, Satzzeichen]
     Rollen: siehe ROLE. Weitere Reihenfolgen: Nummern der Bausteine, z. B. "51234", mehrere mit ; getrennt. Ein Komma im Satz steht als Komma zwischen den Nummern: "2,1,34".
     Die Kennung eines Satzes ist Regel-Lernfeld (je Regel höchstens ein Satz pro Lernfeld), damit gespeicherte Stände gültig bleiben.
   Neue Regel: eine Zeile in RULES (Kennung, Name, Regel, richtig, falsch, Gruppe aus GRP, typische Wörter). Neues Gerät: eine Zeile in DEV.
   Speicher: scProg1 (Punkte, gelöste Sätze), scSet1 (Einstellungen), scOwn1 (eigene Sätze). Alle Klassen beginnen mit "snc-". */
(function(){
"use strict";
var root=document.getElementById("xSatzbau"); if(!root) return;
var RULES=[
 ["svo","Grundstellung: Wer tut was?","Im englischen Aussagesatz gilt fast immer: <b>Subjekt, Verb, Objekt</b>. Das Objekt steht direkt nach dem Verb.","A switch connects all computers.","A switch connects in the office all computers."],
 ["ort","Ort vor Zeit","Im Englischen steht der <b>Ort vor der Zeit</b>, im Deutschen ist es meist umgekehrt. Die Zeit darf auch ganz vorne stehen, aber nicht zwischen Verb und Objekt.","We connected the printer in room twelve yesterday.","We connected yesterday the printer in room twelve."],
 ["adv","always, often, never","Häufigkeitswörter stehen <b>vor dem Vollverb</b>, aber <b>nach am, is, are</b> und nach dem ersten Hilfsverb. Nie zwischen Verb und Objekt.","He always documents the changes.","He documents always the changes."],
 ["frg","Fragen bauen","Reihenfolge: <b>Fragewort, Hilfsverb, Subjekt, Vollverb</b>. Bei Vollverben brauchst du meist do, does oder did. Fragt who nach dem Subjekt, bleibt die normale Satzstellung.","What does this error message mean?","What means this error message?"],
 ["neg","Verneinen mit not","<b>not</b> steht nach dem ersten Hilfsverb und <b>vor dem Vollverb</b>, nicht am Satzende. Ohne Hilfsverb hilft do, does oder did.","The customer did not restart the PC.","The customer restarted the PC not."],
 ["ver","Verbteile bleiben zusammen","Im Deutschen rutscht das zweite Verb ans Ende. Im Englischen bleiben <b>Hilfsverb und Vollverb zusammen</b>, erst danach kommt das Objekt.","The team has changed all passwords.","The team has all passwords changed."],
 ["frt","Zeitangabe am Satzanfang","Steht die Zeit vorne, bleibt danach alles wie immer: <b>Subjekt vor Verb</b>. Das Verb springt nicht wie im Deutschen an die zweite Stelle.","Yesterday we bought twelve new monitors.","Yesterday bought we twelve new monitors."],
 ["neb","Nebensätze: because, if, when","Auch nach because, if, when oder although gilt <b>Subjekt, Verb, Objekt</b>. Das Verb wandert nicht ans Ende.","… because the table has no index.","… because the table no index has."],
 ["ind","Indirekte Fragen","Nach einer Einleitung wie Do you know … folgt <b>normale Satzstellung</b>: Fragewort, Subjekt, Verb. Kein do, does oder did.","Do you know what this function does?","Do you know what does this function?"],
 ["rel","Relativsätze: who, that","Der Relativsatz steht <b>direkt nach dem Nomen</b>, das er beschreibt. Im Relativsatz bleibt das Verb vor dem Objekt.","The cable that connects the printer is broken.","The cable that the printer connects is broken."],
 ["obj","Zwei Objekte","Ohne to steht die <b>Person vor der Sache</b>: send me the backup. Mit to steht die Sache zuerst. Nach explain geht nur die Form mit to.","Can you send me the database backup?","Can you send the database backup me?"],
 ["adj","Adjektive sortieren","Übliche Reihenfolge: <b>Meinung, Größe, Alter, Farbe, Material</b>, dann das Nomen. Zahlen und Artikel stehen ganz vorne.","a big black desk","a black big desk"],
 ["foc","only, even, enough, too","<b>only, even, really, almost</b> stehen vor dem Vollverb oder direkt vor dem Wort, das sie betonen. <b>too</b> steht vor dem Adjektiv, <b>enough</b> dahinter, aber vor einem Nomen.","This PC is fast enough.","This PC is enough fast.","","only, even, really, almost, quite, at least, too, enough"],
 ["prs","Present Simple: every day, usually","<b>Kurze Häufigkeitswörter</b> stehen vor dem Vollverb, aber nach am, is, are. <b>Längere Angaben</b> wie every Friday oder twice a day stehen am Satzende oder ganz vorne.","The system exports the data twice a day.","The system exports twice a day the data.","sig","always, usually, normally, sometimes, hardly ever, every day, once a week, twice a month"],
 ["now","Present Continuous: now, still","<b>still und currently</b> stehen zwischen am, is, are und der ing-Form. <b>right now, at the moment, today</b> und this week stehen am Satzende oder ganz vorne.","The server is still installing the updates.","The server is installing still the updates.","sig","now, right now, at the moment, currently, still, today, this week"],
 ["pas","Past Simple: yesterday, ago, last","Die Zeitangabe steht <b>am Satzende oder ganz vorne</b>, nie zwischen Verb und Objekt. <b>ago</b> steht immer hinter der Zeitdauer.","I ordered the keyboards two weeks ago.","I ordered ago two weeks the keyboards.","sig","yesterday, last week, two days ago, in 2019, on Friday evening, when …?"],
 ["prf","Present Perfect: already, just, yet","<b>already, just, ever, never</b> und recently stehen zwischen have oder has und dem Partizip. <b>yet, so far</b> und this week stehen am Satzende.","We have not changed the passwords yet.","We have yet not changed the passwords.","sig","already, just, ever, never, recently, yet, so far, this week"],
 ["sfo","Present Perfect: since und for","Die Angabe mit <b>since</b> (Zeitpunkt) oder <b>for</b> (Zeitdauer) steht am Satzende, selten ganz vorne. How long steht am Anfang der Frage.","He has had the same password for ten years.","He has for ten years had the same password.","sig","since 2018, since Monday, for two years, for a long time, how long …?"],
 ["pap","Past Continuous und Past Perfect: while, when","<b>while, when, before, after</b> und by the time leiten einen Satzteil ein, danach folgt <b>Subjekt vor Verb</b>. already, just und never stehen nach had, still steht nach was oder were.","The import was still running when I left.","The import was still running when left I.","sig","while, when, before, after, by the time, already, just, still, never before"],
 ["fut","Zukunft: tomorrow, soon, by Friday","<b>Zeitangaben</b> wie tomorrow, next week oder by Friday stehen am Satzende oder ganz vorne. <b>probably und soon</b> stehen meist direkt nach will.","We will probably need a second router.","We will need probably a second router.","sig","tomorrow, next week, in two days, by Friday, tonight, later, soon, probably, from now on"],
 ["add","also, too, both … and","<b>also</b> steht vor dem Vollverb, aber nach am, is, are und dem ersten Hilfsverb. <b>too und as well</b> stehen am Satzende. Bei Paaren steht jedes Wort direkt vor dem Teil, zu dem es gehört.","The customer also wants a mobile app.","The customer wants also a mobile app.","lnk","also, too, as well, both … and, either … or, neither … nor, not only … but also"],
 ["kon","however, therefore, in addition","Diese Wörter stehen meist <b>am Satzanfang</b>, mit Komma. Danach folgt <b>Subjekt vor Verb</b>, nicht wie im Deutschen das Verb.","Therefore, we chose the cheaper model.","Therefore chose we the cheaper model.","lnk","however, therefore, in addition, for example, as a result, otherwise, instead, nevertheless, unfortunately"],
 ["grd","Grund und Zweck: because of, so that","Nach <b>because, since, so</b> und <b>so that</b> kommt ein ganzer Satz mit Subjekt und Verb. Nach <b>because of und due to</b> kommt nur ein Nomen, nach in order to die Grundform.","The robot stopped because of a software error.","The robot because of a software error stopped.","lnk","because, since, so, so that, because of, due to, in order to"],
 ["kst","Gegensatz: although, despite, but","Nach <b>although, even though, but, while</b> und whereas folgt <b>Subjekt vor Verb</b>. Nach <b>despite, in spite of</b> und instead of kommt nur ein Nomen.","Although the page looks nice, nobody uses it.","Although the page nice looks, uses it nobody.","lnk","but, although, even though, while, whereas, despite, in spite of, instead of"],
 ["rei","Reihenfolge: first, then, until","<b>First, then, next, after that, finally</b> stehen meist am Satzanfang, danach Subjekt vor Verb. Auch nach <b>as soon as, once, until, before, after</b> bleibt das Verb hinter dem Subjekt.","Then we connect the monitor.","Then connect we the monitor.","lnk","first, then, next, after that, finally, as soon as, once, until, before, after"]
];
var GRP=[["","Grundregeln","Alle Grundregeln"],["sig","Signalwörter der Zeitformen","Alle Signalwörter"],["lnk","Verbindungswörter","Alle Verbindungswörter"]];
function inGrp(g){ return RULES.filter(function(x){ return (x[5]||"")===g; }); }
var LFS=["LF1","LF2","LF3","LF4","LF5","LF6","LF7","LF8","LF9","LF10a","LF10b","LF11a","LF11b","LF12a","LF12b"];
var LFN={LF1:"Unternehmen und eigene Rolle",LF2:"Arbeitsplätze ausstatten",LF3:"Clients in Netzwerke einbinden",LF4:"Schutzbedarfsanalyse",LF5:"Software zur Datenverwaltung",LF6:"Serviceanfragen",LF7:"Cyber-physische Systeme",LF8:"Daten systemübergreifend bereitstellen",LF9:"Netzwerke und Dienste",LF10a:"Benutzerschnittstellen",LF10b:"Serverdienste",LF11a:"Funktionen in Anwendungen",LF11b:"Betrieb und Sicherheit",LF12a:"Kundenspezifische Anwendungen",LF12b:"Kundenspezifische Systeme"};
var ROLE={S:["Subjekt","#FFD45C"],V:["Verb","#FF8A6B"],H:["Hilfsverb","#FFB199"],N:["not","#FF9EC4"],O:["Objekt","#7BE3A9"],I:["Person","#B8F0A0"],P:["Ort","#8FC6FF"],T:["Zeit","#C7B2FF"],A:["Adverb","#F5B6E8"],Q:["Fragewort","#8FF0FF"],C:["Bindewort","#E8D6B0"],W:["Signalwort","#FFC14D"],X:["Ergänzung","#DDE6EC"],B:["Artikel / Zahl","#DDE6EC"],D:["Adjektiv","#F5B6E8"]};
var LEVELS=[[0,"Trainee"],[1500,"Cable Connector"],[4000,"Circuit Builder"],[8000,"Board Engineer"],[14000,"System Architect"],[22000,"Syntax Master"],[32000,"Mainboard Legend"]];
var KINDS=["ram","key","usb","cpu","flop","lan","bat","sd"];
var ART={};

/* ---------- Geräte: Zeichenfläche 200 x 170, Klassen: z = schläft, w = wach ---------- */
function face(x,y,d,c){ c=c||"#0B1D26"; d=d||17;
  return '<g class="z" fill="none" stroke="'+c+'" stroke-width="4" stroke-linecap="round"><path d="M'+(x-d-7)+' '+y+'q7 6 14 0M'+(x+d-7)+' '+y+'q7 6 14 0M'+(x-4)+' '+(y+15)+'h8"/></g>'
  +'<g class="w"><circle cx="'+(x-d)+'" cy="'+y+'" r="6.5" fill="'+c+'"/><circle cx="'+(x+d)+'" cy="'+y+'" r="6.5" fill="'+c+'"/><circle cx="'+(x-d+2)+'" cy="'+(y-2)+'" r="2.2" fill="#fff"/><circle cx="'+(x+d+2)+'" cy="'+(y-2)+'" r="2.2" fill="#fff"/><path d="M'+(x-10)+' '+(y+11)+'q10 13 20 0z" fill="'+c+'"/></g>'; }
function r(x,y,w,h,f,q){ return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+(q||0)+'" fill="'+f+'"/>'; }
var SH='<ellipse cx="100" cy="161" rx="74" ry="7" fill="#000" opacity=".28"/>';
var DEV=[
 ["Robot",["All systems go!","Beep! Perfect grammar detected."],function(){ return '<path d="M100 34V16" stroke="#9FB4C0" stroke-width="5"/><circle class="led" cx="100" cy="13" r="8"/>'+r(48,32,104,72,"#E9F1F5",22)+r(60,46,80,44,"#8FE9F5",14)+face(100,63)+r(62,110,76,46,"#C5D5DE",14)+r(76,120,48,22,"#0B1D26",6)+'<path class="ekg" d="M80 131h10l5-7l7 14l5-7h13" fill="none" stroke="#3DDC97" stroke-width="3"/><g class="arm">'+r(140,104,38,14,"#9FB4C0",7)+'<circle cx="180" cy="110" r="10" fill="#FFD45C"/></g>'+r(22,114,38,14,"#9FB4C0",7)+'<circle cx="22" cy="121" r="10" fill="#FFD45C"/>'; }],
 ["Laptop",["Good morning! Let's work.","Fully charged and ready."],function(){ return r(42,30,116,88,"#33475A",10)+'<rect class="scr" x="51" y="39" width="98" height="70" rx="5"/>'+face(100,66)+'<path d="M26 122h148l12 26a6 6 0 0 1-6 8H20a6 6 0 0 1-6-8z" fill="#B9CAD6"/><path d="M38 128h124l5 12H33z" fill="#6C8294"/><path d="M80 144h40l3 8H77z" fill="#8FA4B3"/>'; }],
 ["Printer",["Paper jam? Not today!","Your sentence is ready to print."],function(){ return r(62,16,76,40,"#fff",3)+'<path d="M72 28h56M72 38h40" stroke="#B9CAD6" stroke-width="4"/>'+r(28,48,144,76,"#E4DCCB",14)+r(28,102,144,30,"#B8AC94",10)+'<circle class="led" cx="152" cy="64" r="6"/>'+face(96,76,19)+r(54,114,92,8,"#3A3428",4)+'<g class="pap">'+r(62,117,76,40,"#fff",2)+'<path d="M72 130h54M72 139h54M72 148h32" stroke="#FF8A6B" stroke-width="4"/></g>'; }],
 ["Server",["Uptime: one hundred percent!","I love a cool room."],function(){ var s=r(50,12,100,146,"#2A3B4C",10),i; for(i=0;i<4;i++) s+=(i===1?"":r(60,22+i*33,80,25,"#48607A",5)+'<circle class="led" cx="72" cy="'+(35+i*33)+'" r="5"/><path d="M88 '+(30+i*33)+'h42M88 '+(39+i*33)+'h42" stroke="#1B2937" stroke-width="4"/>'); return s+r(58,50,84,38,"#FFD45C",8)+face(100,64,18); }],
 ["Router",["Five bars! Can you feel it?","Hello, internet!"],function(){ return '<g stroke="#3B4C73" stroke-width="9" stroke-linecap="round"><path d="M44 96L28 36M156 96l16-60"/></g><g class="wave" fill="none" stroke="#8FF0FF" stroke-width="6" stroke-linecap="round"><path d="M84 62q16-14 32 0"/><path d="M72 48q28-24 56 0"/><path d="M60 34q40-34 80 0"/></g>'+r(20,86,160,64,"#6C8BE8",20)+r(20,128,160,24,"#4562BC",12)+face(100,104,20)+'<circle class="led" cx="44" cy="140" r="5"/><circle class="led" cx="60" cy="140" r="5"/><circle class="led" cx="76" cy="140" r="5"/>'; }],
 ["Coffee machine",["Java is ready. The drink, I mean.","No coffee, no code!"],function(){ return r(44,16,112,138,"#D8503F",14)+r(44,16,112,54,"#F06A57",14)+face(100,38,18)+r(60,76,80,62,"#3B1210",6)+r(90,74,20,12,"#C5D5DE",3)+'<path class="flow" d="M100 86v22" stroke="#8A5A35" stroke-width="5"/>'+'<path d="M80 106h40v18a10 10 0 0 1-10 10H90a10 10 0 0 1-10-10z" fill="#fff"/><path d="M120 111q14 4 0 14" fill="none" stroke="#fff" stroke-width="5"/>'+r(38,142,124,14,"#9A3024",6)+'<g class="wave" fill="none" stroke="#FFE9D8" stroke-width="4" stroke-linecap="round"><path d="M88 102q-5-6 0-12"/><path d="M112 102q5-6 0-12"/></g>'; }],
 ["Retro PC",["It's good to be back!","Sixty-four kilobytes of pure joy."],function(){ return r(40,10,120,96,"#EADFC4",12)+r(52,22,96,66,"#1C2B24",12)+'<rect class="scr g" x="57" y="27" width="86" height="56" rx="8"/>'+face(100,49)+r(76,106,48,10,"#B8AC88",0)+r(24,114,152,40,"#EADFC4",7)+r(110,124,54,8,"#4A4230",3)+r(34,124,40,6,"#B8AC88",3)+r(34,136,40,6,"#B8AC88",3)+'<circle class="led" cx="156" cy="143" r="5"/>'; }],
 ["Drone",["Ready for take-off!","I can see your data center from here."],function(){ return '<g class="fly"><path d="M100 84L40 52M100 84l60-32" stroke="#55606E" stroke-width="10" stroke-linecap="round"/><g class="prop"><ellipse cx="38" cy="42" rx="34" ry="6" fill="#8FE9F5"/></g><g class="prop"><ellipse cx="162" cy="42" rx="34" ry="6" fill="#8FE9F5"/></g>'+r(34,42,9,14,"#33404D",3)+r(157,42,9,14,"#33404D",3)+r(56,62,88,56,"#F0803C",26)+face(100,82)+r(84,116,32,18,"#33404D",8)+'<circle cx="100" cy="126" r="6" fill="#8FE9F5"/></g>'; }],
 ["Webcam",["Smile! Can everybody hear me?","You are on mute. Just kidding."],function(){ return r(92,112,16,28,"#55606E",3)+'<path d="M58 154q42-28 84 0z" fill="#33404D"/><circle cx="100" cy="68" r="56" fill="#33404D"/><circle cx="100" cy="68" r="44" fill="#C7B2FF"/>'+face(100,62,16)+'<circle class="led" cx="140" cy="28" r="7"/>'; }],
 ["Rubber duck",["Quack! Tell me about your bug.","I never judge your code."],function(){ return '<path d="M24 98q-8 56 62 58h38q56-4 54-60q-22 18-46 4q-60 2-108-2z" fill="#FFD45C"/><path d="M60 112q30-14 54 8q-18 26-50 12z" fill="#E9AE2C"/><circle cx="128" cy="62" r="42" fill="#FFD45C"/><path d="M160 64q34-4 30 10q-8 10-34 6z" fill="#F0803C"/><g transform="translate(-4 0)">'+face(132,54,14)+'</g>'; }],
 ["Smartphone",["One new message: Great job!","No cracks, only good news."],function(){ return r(56,8,88,150,"#22303D",16)+'<rect class="scr" x="63" y="18" width="74" height="130" rx="9"/>'+r(86,12,28,5,"#0B141B",3)+face(100,62,15)+'<g class="w">'+r(70,98,60,18,"#fff",6)+r(70,121,42,18,"#FFD45C",6)+'</g>'; }],
 ["Cooling fan",["Stay cool, my friend.","Whoosh! What a nice breeze."],function(){ var s=r(26,8,148,148,"#33475A",16)+'<circle cx="100" cy="82" r="66" fill="#16232E"/><g class="spin">',i; for(i=0;i<7;i++) s+='<path d="M100 82q14-34 44-46q14 22-8 46z" fill="#8FE9F5" opacity=".9" transform="rotate('+(i*51.4)+' 100 82)"/>'; return s+'</g><circle cx="100" cy="82" r="30" fill="#FFD45C"/>'+face(100,78,12)+'<circle cx="38" cy="20" r="4" fill="#C5D5DE"/><circle cx="162" cy="20" r="4" fill="#C5D5DE"/><circle cx="38" cy="144" r="4" fill="#C5D5DE"/><circle cx="162" cy="144" r="4" fill="#C5D5DE"/>'; }]
];
function dev(i,cls){ return '<svg class="snc-dev '+(cls||"")+'" viewBox="-8 0 216 170" aria-hidden="true">'+SH+DEV[i][2]()+'</svg>'; }
var BUG='<svg class="snc-bug" viewBox="0 0 60 44" aria-hidden="true"><g stroke="#2A0F18" stroke-width="3" stroke-linecap="round"><path class="lg" d="M20 28l-6 12M30 30v12M40 28l6 12M20 14L14 3M30 12V2M40 14l6-11"/></g><ellipse cx="29" cy="22" rx="18" ry="12" fill="#E5504A"/><path d="M12 22h34" stroke="#2A0F18" stroke-width="2.5"/><circle cx="49" cy="22" r="8" fill="#2A0F18"/><circle cx="52" cy="19" r="2.4" fill="#fff"/><circle cx="23" cy="16" r="3" fill="#2A0F18"/><circle cx="35" cy="28" r="3" fill="#2A0F18"/></svg>';
var PCB='<svg class="snc-pcb" viewBox="0 0 900 260" preserveAspectRatio="xMidYMid slice" aria-hidden="true"><g fill="none" stroke="#2C8A78" stroke-width="3" opacity=".55"><path d="M0 40h120l30 30h180l24-24h150M900 30H700l-34 34H560M0 220h90l30-30h210l30 30h200l28-28h130l24 24h158M0 130h40l20 20v60M900 140h-50l-22-22V60M420 0v26l20 20M610 260v-30l-22-22"/></g><g fill="#0B2F2B" stroke="#C9A24A" stroke-width="4"><circle cx="504" cy="46" r="7"/><circle cx="560" cy="64" r="7"/><circle cx="60" cy="210" r="7"/><circle cx="828" cy="60" r="7"/><circle cx="440" cy="46" r="7"/><circle cx="588" cy="208" r="7"/></g><g><rect x="760" y="196" width="78" height="44" rx="4" fill="#111C22"/><path d="M768 196v-8M782 196v-8M796 196v-8M810 196v-8M824 196v-8M768 240v8M782 240v8M796 240v8M810 240v8M824 240v8" stroke="#C5D5DE" stroke-width="5"/><circle cx="700" cy="28" r="15" fill="#3C86C9"/><path d="M690 28h20" stroke="#DCEBFA" stroke-width="4"/><circle cx="740" cy="28" r="15" fill="#3C86C9"/><path d="M730 28h20" stroke="#DCEBFA" stroke-width="4"/></g></svg>';

/* ---------- Aussehen ---------- */
var CSS=""
+".snc{color:var(--text);font-family:var(--body);background:var(--surface);border:1px solid var(--line);border-radius:22px;padding:14px;position:relative}"
+".snc *{box-sizing:border-box;min-width:0}.snc [hidden]{display:none!important}"
+".snc-top{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin-bottom:12px}"
+".snc-st{font:600 14px/1.2 var(--display);background:var(--surface2);border-radius:999px;padding:8px 13px;white-space:nowrap}.snc-st b{color:#FFD45C}"
+".snc-shelf{display:flex;gap:4px;flex:1 1 260px;align-items:flex-end;justify-content:flex-end;border-bottom:5px solid #6B4A2B;padding:0 6px;border-radius:0 0 4px 4px}"
+".snc-shelf .snc-dev{width:100%;max-width:44px;height:36px;flex:1 1 0}"
+".snc-b{display:inline-flex;align-items:center;justify-content:center;gap:7px;min-height:44px;padding:0 15px;border-radius:12px;border:1px solid var(--line);background:var(--surface2);color:var(--text);font:600 14.5px var(--body);cursor:pointer;text-decoration:none}"
+".snc-b:hover{border-color:var(--accent)}.snc-b[disabled]{opacity:.45;cursor:default}.snc-b svg{width:18px;height:18px;fill:none;stroke:currentColor;stroke-width:2.2;stroke-linecap:round;stroke-linejoin:round}"
+".snc-go{background:var(--accent);color:var(--accent-ink);border-color:var(--accent)}"
+".snc-stage{display:grid;grid-template-columns:minmax(0,1fr) 250px;gap:14px}"
+".snc-job{display:flex;gap:12px;align-items:center;background:#FFF1B8;color:#33280A;border-radius:6px 16px 16px 6px;padding:11px 16px;margin-bottom:12px;border-left:14px dotted #D9B94A}"
+".snc-job p{margin:0;font:600 clamp(17px,2.1vw,21px)/1.35 var(--body)}.snc-job small{display:block;font:600 13px/1.3 var(--display);color:#6E5A1C;margin-bottom:2px}"
+".snc-board{position:relative;background:#0F4A42;border:4px solid #0A342F;border-radius:16px;min-height:158px;padding:26px 18px 22px;overflow:hidden;box-shadow:inset 0 0 0 2px #1C6B5F}"
+".snc-pcb{position:absolute;inset:0;width:100%;height:100%}"
+".snc-line{position:relative;display:flex;flex-wrap:wrap;gap:12px 8px;align-items:center;min-height:104px;align-content:center}"
+".snc-sock{height:50px;width:74px;border-radius:9px;background:#082925;border:2px dashed #C9A24A;box-shadow:inset 0 3px 8px rgba(0,0,0,.5);display:grid;place-items:center;font:600 13px/1.1 var(--display);color:#E9D9A8;text-align:center;opacity:.9}"
+".snc-sock.hint{border-style:solid;width:auto;padding:0 10px;color:#0B1D26;box-shadow:none;opacity:1}"
+".snc-gap{height:50px;width:14px;border-radius:7px;background:#FFD45C;box-shadow:0 0 14px #FFD45C}"
+".snc-dot{font:700 34px/1 var(--display);color:#FFF1B8;align-self:center}"
+".snc-plan{position:relative;display:flex;flex-wrap:wrap;gap:5px;margin-bottom:12px}.snc-plan span{font:600 13px/1.2 var(--display);padding:5px 9px;border-radius:6px;color:#0B1D26}"
+".snc-tray{margin-top:12px;background:#33251A;border:3px solid #54402D;border-radius:14px;padding:10px 14px 16px;min-height:104px}"
+".snc-tray>p{margin:0 0 9px;font:600 13.5px var(--display);color:#E6CFAF}.snc-parts{display:flex;flex-wrap:wrap;gap:13px 10px;min-height:52px}"
/* Bauteile */
+".snc-c{position:relative;height:50px;border:0;padding:0 15px;font:600 18px/1 var(--body);cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;-webkit-touch-callout:none;white-space:nowrap;display:inline-flex;align-items:center;border-radius:8px;color:#fff;flex:none;max-width:100%}"
+".snc-c:hover{transform:translateY(-3px) rotate(-1deg)}.snc-c:focus-visible{outline:3px solid #fff;outline-offset:3px}"
+".snc-c.gone{visibility:hidden}.snc-c.out{display:none}"
+".snc-ghost{position:fixed!important;z-index:2147483000;pointer-events:none;left:0;top:0;margin:0;cursor:grabbing;filter:drop-shadow(0 12px 10px rgba(0,0,0,.45))}"
+".k-ram{background:linear-gradient(#1D7F55 0 76%,transparent 76%),repeating-linear-gradient(90deg,#E9BE4C 0 6px,#1D7F55 6px 9px);padding-bottom:10px;border-radius:5px 5px 2px 2px}.k-ram::before,.k-ram::after{content:'';position:absolute;top:13px;width:5px;height:12px;border-radius:0 6px 6px 0;background:#0F4A42;left:0}.k-ram::after{left:auto;right:0;border-radius:6px 0 0 6px}"
+".k-key{background:#F4EEDF;color:#2B2618;border-radius:10px;box-shadow:inset 0 -7px 0 #CFC4A8,inset 0 2px 0 #fff,0 2px 0 #857A5E;padding-bottom:7px}"
+".k-usb{background:#C93F6E;margin-left:18px;border-radius:4px 14px 14px 4px;max-width:calc(100% - 18px)}.k-usb::before{content:'';position:absolute;left:-18px;top:11px;width:18px;height:28px;background:linear-gradient(#33404D,#33404D) 5px 6px/6px 5px no-repeat,linear-gradient(#33404D,#33404D) 5px 17px/6px 5px no-repeat,#CAD6DE;border-radius:3px 0 0 3px}"
+".k-cpu{background:linear-gradient(135deg,#E3EAEE,#AFBEC8);color:#1A2730;border:5px dotted #C9A24A;background-clip:padding-box;border-radius:7px;padding:0 11px}"
+".k-flop{background:#2F5FC4;padding:12px 17px 0;border-radius:4px 12px 4px 4px}.k-flop::before{content:'';position:absolute;top:0;left:22%;width:46%;height:12px;background:linear-gradient(#24344A,#24344A) 72% 3px/7px 7px no-repeat,#D5DEE4;border-radius:0 0 3px 3px}"
+".k-lan{background:#CBEFF4;color:#0A343C;padding-left:32px;border-radius:5px;box-shadow:inset 0 0 0 2px #7FB9C3}.k-lan::before{content:'';position:absolute;left:5px;top:8px;width:19px;height:34px;background:repeating-linear-gradient(#D79B22 0 3px,#CBEFF4 3px 6px)}.k-lan::after{content:'';position:absolute;top:-5px;left:34px;width:30px;height:6px;background:#7FB9C3;border-radius:3px 3px 0 0}"
+".k-bat{background:linear-gradient(90deg,#20262C 0 12px,#E9862F 12px);color:#241003;padding-left:24px;margin-right:7px;max-width:calc(100% - 7px)}.k-bat::after{content:'';position:absolute;right:-7px;top:15px;width:7px;height:20px;background:#CAD6DE;border-radius:0 4px 4px 0}"
+".k-sd{background:#6A48C2;clip-path:polygon(0 0,calc(100% - 13px) 0,100% 13px,100% 100%,0 100%);padding-right:20px}.k-sd::before{content:'';position:absolute;top:3px;left:8px;right:20px;height:7px;background:repeating-linear-gradient(90deg,#E9BE4C 0 6px,transparent 6px 10px)}.k-sd{padding-top:7px}"
+".snc-c.lit{filter:brightness(1.1) drop-shadow(0 0 5px #6CFFC0) drop-shadow(0 0 9px #3DDC97)}.snc-c.bad{animation:sncShake .45s 2;filter:drop-shadow(0 0 6px #FF5E5E) drop-shadow(0 0 10px #FF5E5E)}.snc-c.fix{cursor:default}.snc-c.fix:hover{transform:none}"
+"@keyframes sncShake{25%{transform:translate(-4px,2px) rotate(-2deg)}75%{transform:translate(4px,-2px) rotate(2deg)}}"
+".snc-spark{position:absolute;margin-top:-12px;width:64px;height:64px;pointer-events:none;z-index:3}.snc-spark path{animation:sncSp .7s ease-out forwards;transform-origin:32px 32px}.snc-spark circle{animation:sncSm 1.6s ease-out forwards}"
+"@keyframes sncSp{0%{transform:scale(.2)}60%{transform:scale(1.15);opacity:1}100%{transform:scale(1);opacity:0}}@keyframes sncSm{0%{opacity:0;transform:none}30%{opacity:.75}100%{opacity:0;transform:translateY(-26px)}}"
+".snc-bug{position:absolute;bottom:2px;left:-70px;width:52px;z-index:4;animation:sncBug 5s linear forwards}@keyframes sncBug{0%{left:-70px;transform:none}45%{left:45%;transform:translateY(-6px)}55%{left:45%;transform:translateY(-6px) rotate(-12deg)}100%{left:105%;transform:none}}"
/* Gerät */
+".snc-desk{position:relative;display:flex;flex-direction:column;justify-content:flex-end;border-radius:16px;overflow:hidden;background:linear-gradient(#22304A 0 78%,#7A5434 78% 80%,#5E3F26 80%);padding:12px 12px 14px;min-height:300px;transition:background .3s}"
+".snc-desk.on{background:linear-gradient(#2C6A8C 0 78%,#A87548 78% 80%,#835A36 80%)}"
+".snc-desk>.snc-dev{width:100%;max-height:220px}.snc-say{background:#fff;color:#14222B;border-radius:14px;padding:10px 13px;font:600 16px/1.3 var(--body);margin:0 0 12px;position:relative;text-align:center}.snc-say::after{content:'';position:absolute;bottom:-11px;left:50%;border:6px solid transparent;border-top-color:#fff}"
+".snc-say.zz{background:none;color:#B9CAE6;font-size:22px;letter-spacing:.12em}.snc-say.zz::after{display:none}"
+".snc-nm{text-align:center;font:600 13.5px var(--display);color:#FFE9CC;margin-top:4px}"
+".snc-cable{position:absolute;right:236px;top:50%;width:46px;height:14px;z-index:2;background:#33404D;border-radius:7px;border:3px solid #55606E}.snc-cable.on{background:#6CFFC0;box-shadow:0 0 16px #3DDC97}"
+".snc-dev .w{display:none}.snc-dev .led{fill:#5B6670}.snc-dev .scr{fill:#5E7C90}.snc-dev .scr.g{fill:#3F6B56}.snc-dev .wave,.snc-dev .ekg,.snc-dev .flow{opacity:0}.snc-dev .pap{transform:translateY(-38px);opacity:0}"
+".snc-dev:not(.on){filter:saturate(.35) brightness(.72)}.snc-dev.on .w{display:inline}.snc-dev.on .z{display:none}.snc-dev.on .led{fill:#3DDC97}.snc-dev.on .scr{fill:#8FE9F5}.snc-dev.on .scr.g{fill:#6CFFA8}.snc-dev.on .wave,.snc-dev.on .ekg,.snc-dev.on .flow{opacity:1}.snc-dev.on .pap{transform:none;opacity:1}"
+".snc-desk .snc-dev.on{animation:sncHop .5s 2}.snc-desk .on .led{animation:sncBl .8s steps(2) infinite}.snc-desk .on .spin{animation:sncR 1.2s linear infinite;transform-origin:100px 82px}.snc-desk .on .prop{animation:sncPr .16s linear infinite alternate;transform-box:fill-box;transform-origin:center}.snc-desk .on .fly{animation:sncFl 1.8s ease-in-out infinite alternate}.snc-desk .on .arm{animation:sncAr .5s ease-in-out infinite alternate;transform-origin:142px 111px}.snc-desk .on .pap{transition:transform 1.1s}.snc-desk .on .wave path{animation:sncBl2 1.2s infinite}.snc-desk .on .wave path:nth-child(2){animation-delay:.2s}.snc-desk .on .wave path:nth-child(3){animation-delay:.4s}"
+"@keyframes sncHop{50%{transform:translateY(-12px)}}@keyframes sncBl{50%{opacity:.35}}@keyframes sncBl2{50%{opacity:.2}}@keyframes sncR{to{transform:rotate(360deg)}}@keyframes sncPr{to{transform:scaleX(.25)}}@keyframes sncFl{from{transform:translateY(6px)}to{transform:translateY(-10px)}}@keyframes sncAr{to{transform:rotate(-38deg)}}"
+".snc-act{display:flex;flex-wrap:wrap;gap:9px;margin-top:12px;align-items:center}"
+".snc-pw{min-height:54px;padding:0 24px 0 12px;border:0;border-radius:14px;background:#FFD45C;color:#2B1E02;font:700 18px var(--display);box-shadow:0 5px 0 #A97C12;cursor:pointer;display:inline-flex;align-items:center;gap:12px}.snc-pw:active{transform:translateY(4px);box-shadow:0 1px 0 #A97C12}.snc-pw[disabled]{background:#6B6556;color:#D8D2C2;box-shadow:0 5px 0 #44402F;cursor:default}"
+".snc-pw i{width:26px;height:38px;border-radius:7px;background:#3B2C08;position:relative;flex:none}.snc-pw i::after{content:'';position:absolute;left:4px;right:4px;bottom:4px;height:15px;border-radius:4px;background:#FF8A6B}.snc-pw:not([disabled]) i::after{bottom:19px;background:#3DDC97}"
+".snc-fb{margin-top:12px;border-radius:14px;padding:14px 16px;background:var(--bg);border:2px solid var(--line);font-size:16px;line-height:1.5}.snc-fb.ok{border-color:var(--ok)}.snc-fb.no{border-color:#FF7A7A}.snc-fb h3{margin:0 0 6px;font:700 20px/1.2 var(--display)}.snc-fb p{margin:6px 0}"
+".snc-sol{display:flex;flex-wrap:wrap;gap:6px;margin:8px 0}.snc-sol span{padding:5px 10px 6px;border-radius:8px;color:#0B1D26;font:600 17px/1.25 var(--body)}.snc-sol small{display:block;font:600 13px/1.2 var(--display);opacity:.78}"
+".snc-ex s{color:#FF9A9A;text-decoration-thickness:2px}.snc-ex b.y{color:var(--ok);font-weight:600}"
+".snc-bar{display:flex;flex-wrap:wrap;gap:10px;align-items:end;margin-top:14px;padding-top:13px;border-top:1px solid var(--line)}.snc-bar label{display:grid;gap:4px;font:600 13px var(--display);color:var(--muted);flex:0 1 auto}.snc-bar label.gr{flex:1 1 260px}.snc-bar select{min-height:44px;font:500 16px var(--body);border-radius:12px;border:1px solid var(--line);background:var(--surface2);color:var(--text);padding:0 10px;width:100%}"
+".snc-end{text-align:center;padding:10px 4px}.snc-end h3{font:700 clamp(26px,4vw,38px)/1.1 var(--display);margin:6px 0 8px}.snc-party{display:grid;grid-template-columns:repeat(auto-fit,minmax(92px,1fr));gap:6px;border-radius:16px;padding:20px 12px 12px;background:linear-gradient(#2C6A8C 0 72%,#835A36 72%);margin:0 0 16px}.snc-party .snc-dev{width:100%}.snc-party .on{animation:sncHop .7s infinite}.snc-party .on:nth-child(even){animation-delay:.3s}"
+".snc-miss{text-align:left;margin:14px 0;padding:0;list-style:none;display:grid;gap:8px}.snc-miss li{padding:9px 13px;border-radius:10px;background:var(--surface2)}.snc-miss small{display:block;color:var(--muted);font-size:14px}"
+".snc-end .snc-act{justify-content:center}"
+".snc-card{margin-top:18px;padding:16px;border:1px solid var(--line);border-radius:16px;background:var(--surface)}.snc-card h2{margin:0 0 6px;font:600 20px var(--display)}.snc-card>p{margin:0 0 12px;color:var(--muted)}"
+".snc-rules{display:grid;grid-template-columns:repeat(auto-fill,minmax(280px,1fr));gap:10px}.snc-rules article{background:var(--surface2);border-radius:12px;padding:13px 15px;display:flex;flex-direction:column}.snc-gh{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:8px;margin:22px 0 10px}.snc-gh h3{margin:0;font:600 19px var(--display);color:var(--accent)}.snc-w{color:var(--muted)}.snc-rules h4{margin:0 0 5px;font:600 17px var(--display)}.snc-rules p{margin:4px 0;font-size:15px}.snc-rules .snc-b{margin-top:auto;align-self:flex-start}.snc-rules .pg{height:7px;border-radius:9px;background:var(--bg);margin:8px 0 10px;overflow:hidden}.snc-rules .pg i{display:block;height:100%;background:var(--ok)}"
+".snc-card textarea{width:100%;min-height:120px;font:500 16px/1.5 var(--body);color:var(--text);background:var(--bg);border:1px solid var(--line);border-radius:12px;padding:12px}.snc-card summary{cursor:pointer;font:600 18px var(--display);min-height:32px}"
+".snc-sr{position:absolute;width:1px;height:1px;overflow:hidden;clip-path:inset(50%)}"
+".snc.full{position:fixed;inset:0;z-index:1000;border:0;border-radius:0;overflow:auto;padding:14px clamp(12px,3vw,44px);display:flex;flex-direction:column}.snc.full>.snc-in{margin:auto;width:100%;max-width:1320px}"
+".snc.full .snc-c{font-size:20px}"
+"@media(max-width:760px){.snc{padding:10px}.snc-stage{grid-template-columns:minmax(0,1fr)}.snc-desk{order:-1;min-height:0;display:grid;grid-template-columns:104px minmax(0,1fr);align-items:center;gap:2px 12px;padding:8px 12px}.snc-desk>.snc-dev{grid-row:1/3;height:88px}.snc-say{margin:0;font-size:15px;padding:8px 10px}.snc-say::after{display:none}.snc-nm{margin:0}.snc-cable{display:none}.snc-c{font-size:16.5px;height:46px;padding-left:12px;padding-right:12px}.k-lan{padding-left:30px}.k-bat{padding-left:21px}.k-flop{padding-top:11px}.k-ram{padding-bottom:9px}.k-usb::before{top:9px}.snc-parts{gap:12px 9px}.snc-board{padding:18px 11px}.snc-sock{width:52px;height:46px}.snc-shelf .snc-dev{height:28px}.snc-pw{flex:1 1 100%;justify-content:center}}"
+"@media(prefers-reduced-motion:reduce){.snc *,.snc *::before,.snc *::after{animation:none!important;transition:none!important}.snc-bug{display:none}}";
var stl=document.createElement("style"); stl.textContent=CSS; document.head.appendChild(stl);

/* ---------- Hilfen ---------- */
function esc(x){ return String(x==null?"":x).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
function load(k,d){ try{ var v=JSON.parse(localStorage.getItem(k)); return v==null?d:v; }catch(e){ return d; } }
function save(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }
function shuf(a){ a=a.slice(); for(var i=a.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)),t=a[i]; a[i]=a[j]; a[j]=t; } return a; }
function cap(s){ return s.charAt(0).toUpperCase()+s.slice(1); }
function norm(s){ return s.replace(/,/g,"").toLowerCase(); }
var still=window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches;
var IC={full:'<svg viewBox="0 0 24 24"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',snd:'<svg viewBox="0 0 24 24"><path d="M4 9v6h4l5 4V5L8 9zM17 9q3 3 0 6"/></svg>',tip:'<svg viewBox="0 0 24 24"><path d="M9 18h6M10 21h4M12 3a6 6 0 0 0-4 10.5c1 1 1 1.500 1 2.500h6c0-1 0-1.500 1-2.500A6 6 0 0 0 12 3z"/></svg>',back:'<svg viewBox="0 0 24 24"><path d="M4 5v5h5M4.500 10a8 8 0 1 1-.5 5"/></svg>'};

/* ---------- Zustand ---------- */
var P=load("scProg1",{}), S=load("scSet1",{}), OWN=load("scOwn1",[]);
if(!P||typeof P!=="object") P={}; P.v=1; P.xp=P.xp||0; P.bs=P.bs||0; P.q=P.q||{};
if(!S||typeof S!=="object") S={}; S.th=S.th||"all"; S.m=S.m||"w"; S.n=S.n||10; S.snd=!!S.snd;
if(!Array.isArray(OWN)) OWN=[];
var ALL=[], G=null, live=null, drag=null, full=false, timers=[];
function wait(f,ms){ timers.push(setTimeout(f,still?0:ms)); }
function clearT(){ timers.forEach(clearTimeout); timers=[]; }

function parse(a){
  var ch=a[2].split("/").map(function(c){ return {r:c.charAt(0),t:c.slice(2)}; }), n=ch.length, i, id=[];
  for(i=0;i<n;i++) id.push(i);
  return {id:a[0]+"-"+a[1],rule:a[0],lf:a[1],ch:ch,de:a[3],end:a[5]||".",ord:[id].concat((a[4]||"").split(";").filter(Boolean).map(function(s){ var o=[]; o.k={}; s.split("").forEach(function(c){ if(c===",") o.k[o.length-1]=1; else o.push(+c-1); }); return o; }))};
}
function ownItem(line,i){
  var p=line.split("="), en=p[0].trim(), end=/[?!]$/.test(en)?en.slice(-1):"."; en=en.replace(/[.?!]+$/,"").replace(/\s+/g," ");
  var w=en.split(" "); if(w.length<3||w.length>18) return null;
  if(!/^(I|I'.*|[A-Z]{2,}.*|.*[a-z][A-Z].*|Wi-Fi)$/.test(w[0])) w[0]=w[0].charAt(0).toLowerCase()+w[0].slice(1);
  return {id:"own-"+i,rule:"own",lf:"Eigener Satz",ch:w.map(function(t){ return {r:"X",t:t}; }),de:(p.slice(1).join("=")||"").trim(),end:end,ord:[w.map(function(_,k){ return k; })]};
}
function ownItems(){ return OWN.map(ownItem).filter(Boolean); }
function themes(){ return RULES.map(function(x){ return x[0]; }).concat(LFS); }
function pool(th){ if(th==="own") return ownItems(); if(th==="all") return ALL; if(th.indexOf("g:")===0) return ALL.filter(function(x){ var rl=rule(x.rule); return rl&&(rl[5]||"")===th.slice(2); }); return ALL.filter(function(x){ return x.rule===th||x.lf===th; }); }
function rule(id){ for(var i=0;i<RULES.length;i++) if(RULES[i][0]===id) return RULES[i]; return null; }
function text(it,o){ return cap((o||it.ord[0]).map(function(i){ return it.ch[i].t; }).join(" ").replace(/,$/,""))+it.end; }
/* Hinter welchen Bausteinen steht ein Komma? Üblicher Satz: wie im Text. Umgestellt: wie in der Datei angegeben, bei der Regel neb nur, wenn der Nebensatz vorne steht */
function commas(it,o){ var idx=o||it.ord[0], c={}, j; if(it.rule==="own") return c;
  if(idx===it.ord[0]) idx.forEach(function(i,p){ if(/,$/.test(it.ch[i].t)) c[p]=1; });
  else if(it.rule==="neb"&&it.ch[idx[0]].r==="C"){ for(j=1;j<idx.length;j++) if(idx[j]===0){ c[j-1]=1; break; } }
  else c=idx.k||c;
  return c; }
function solText(it,o){ if(it.rule==="own") return text(it,o); var c=commas(it,o); return cap((o||it.ord[0]).map(function(i,p){ return it.ch[i].t.replace(/,/g,"")+(c[p]?",":""); }).join(" "))+it.end; }

/* ---------- Ton ---------- */
var AC=null;
function beep(a){ if(!S.snd) return; try{ AC=AC||new (window.AudioContext||window.webkitAudioContext)(); if(AC.state==="suspended") AC.resume();
  a.forEach(function(n){ var o=AC.createOscillator(),g=AC.createGain(),t=AC.currentTime+n[1]; o.type=n[3]||"triangle"; o.frequency.value=n[0]; g.gain.setValueAtTime(.0001,t); g.gain.exponentialRampToValueAtTime(.12,t+.01); g.gain.exponentialRampToValueAtTime(.0001,t+n[2]); o.connect(g); g.connect(AC.destination); o.start(t); o.stop(t+n[2]+.02); }); }catch(e){} }
var SFX={plug:[[520,0,.06,"square"]],pull:[[300,0,.06,"square"]],ok:[[392,0,.12],[523,.1,.12],[659,.2,.12],[784,.3,.3]],no:[[130,0,.22,"sawtooth"],[90,.14,.3,"sawtooth"]],end:[[523,0,.15],[659,.13,.15],[784,.26,.15],[1047,.4,.5]]};
function say(t){ try{ speechSynthesis.cancel(); var u=new SpeechSynthesisUtterance(t); u.lang="en-US"; u.rate=.9; speechSynthesis.speak(u); }catch(e){} }
var canSay=!!(window.speechSynthesis&&window.SpeechSynthesisUtterance);

/* ---------- Runde ---------- */
/* Gelöste Sätze (geloest.js): jeder Satz gibt nur einmal Punkte und kommt danach nicht wieder (außer bei „Ohne Punkte wiederholen“) */
function DN(){ return window.GWDone; }
function sid(it){ return DN().id("sc",solText(it)); }
function seedDone(){ var d=DN(); if(!d||P.dn) return; ALL.forEach(function(it){ if(P.q[it.id]) d.add(sid(it)); }); P.dn=1; save("scProg1",P); }
function allSolved(){ G={list:[],i:0,pts:0,streak:0,res:[],dev:[0],end:true,solved:true}; draw(); }
function drawSolved(){
  var T=DN().T;
  app.innerHTML='<div class="snc-end"><h3>'+T.all+'</h3><p>'+T.allText+'</p><div class="snc-act"><button type="button" class="snc-b snc-go" data-a="free">'+T.free+'</button></div></div>'+barHtml();
  cards();
}
function start(list,free){
  clearT(); var p=list||pool(S.th); if(!p.length){ S.th="all"; p=ALL; }
  if(!list&&!free&&DN()){ seedDone(); var op=p.filter(function(x){ return !DN().has(sid(x)); }); if(!op.length){ allSolved(); return; } p=op; }
  if(!list){ var neu=shuf(p.filter(function(x){ return !P.q[x.id]; })), alt=shuf(p.filter(function(x){ return P.q[x.id]; })); p=neu.concat(alt).slice(0,S.n); }
  G={list:p,i:0,pts:0,streak:0,res:[],dev:shuf(DEV.map(function(_,i){ return i; })),end:false};
  setup(); draw();
}
function setup(){
  var it=G.list[G.i], tiles=[], k=shuf(KINDS), n=0;
  it.ch.forEach(function(c,ci){ (S.m==="w"?c.t.split(" "):[c.t]).forEach(function(w){ tiles.push({id:n,t:w.replace(/,/g,""),c:ci,k:k[n%k.length]}); n++; }); });
  var acc=it.ord.map(function(o){ return [].concat.apply([],o.map(function(ci){ return tiles.filter(function(t){ return t.c===ci; }).map(function(t){ return t.t; }); })); });
  var tray, tr=0; do{ tray=shuf(tiles.map(function(t){ return t.id; })); tr++; }while(tr<30&&acc.some(function(a){ return tray.map(function(i){ return norm(tiles[i].t); }).join(" ")===norm(a.join(" ")); }));
  live={it:it,tiles:tiles,acc:acc,tray:tray,line:[],home:tray.slice(),tries:0,hints:0,done:false,shown:false,lit:-1,bad:-1,msg:null,order:null};
}
function dv(i){ return G.dev[i%G.dev.length]; }
function level(){ var l=LEVELS[0]; LEVELS.forEach(function(x){ if(P.xp>=x[0]) l=x; }); return l[1]; }
function worth(){ var a=[100,60,40,25][Math.min(3,live.tries)]; return Math.max(20,a-live.hints*20); }

function chip(id,where){
  var t=live.tiles[id], pos=live.line.indexOf(id), lab=(where==="line"&&pos===0)?cap(t.t):t.t, c="snc-c k-"+t.k;
  if(where==="line"){ if(pos<live.lit) c+=" lit"; if(pos===live.bad) c+=" bad"; if(live.done) c+=" fix"; }
  return '<button type="button" class="'+c+'" data-id="'+id+'" aria-label="'+esc(lab)+(where==="line"?", Platz "+(pos+1)+". Enter: zurücklegen, Pfeiltasten: verschieben":". Enter: einstecken")+'">'+esc(lab)+'</button>';
}
function boardHtml(){
  var L=live, h=L.line.map(function(id){ return chip(id,"line"); }).join(""), left=L.tiles.length-L.line.length;
  for(var i=0;i<left;i++) h+='<span class="snc-sock" aria-hidden="true">'+(i===0&&!L.line.length?"Start":"")+'</span>';
  return h+'<span class="snc-dot">'+esc(L.it.end)+'</span>';
}
function planHtml(){ return live.hints?'<div class="snc-plan"><span style="background:#FFF1B8">Bauplan:</span>'+live.it.ch.map(function(c){ return '<span style="background:'+ROLE[c.r][1]+'">'+ROLE[c.r][0]+'</span>'; }).join("")+'</div>':""; }
function trayHtml(){ return live.tray.map(function(id){ return chip(id,"tray"); }).join("")||'<span style="color:#E6CFAF;align-self:center">Alle Teile sind eingebaut. Jetzt den Strom einschalten!</span>'; }
function duck(it){ var rl=rule(it.rule), q="Ich lerne Englisch für IT-Berufe (Niveau A2 bis B1). Satz: „"+solText(it)+"“ Erkläre mir kurz die Wortstellung in diesem Satz"+(rl?" (Thema: "+rl[1]+")":"")+". Vergleiche sie mit dem Deutschen, nenne einen typischen Fehler deutscher Sprecher und gib mir fünf ähnliche Beispielsätze aus dem IT-Alltag. Antworte zuerst auf Englisch, darunter auf Deutsch."; return "https://duck.ai/?q="+encodeURIComponent(q); }
function sol(it,o){ var k=commas(it,o); return '<div class="snc-sol">'+(o||it.ord[0]).map(function(ci,i){ var c=it.ch[ci],t=c.t.replace(/,/g,""); return '<span style="background:'+ROLE[c.r][1]+'">'+esc(i?t:cap(t))+(k[i]?",":"")+(it.rule==="own"?"":'<small>'+ROLE[c.r][0]+'</small>')+'</span>'; }).join("")+'</div>'; }
function ruleHtml(it){ var rl=rule(it.rule); return rl?'<p>'+rl[2]+'</p><p class="snc-ex" lang="en"><b class="y">'+esc(rl[3])+'</b> &nbsp; <s>'+esc(rl[4])+'</s></p>':""; }
function fbHtml(){
  var L=live; if(!L.msg) return "";
  var last=G.i===G.list.length-1, h='<div class="snc-fb '+(L.msg.ok?"ok":"no")+'" id="sncFb"><h3>'+L.msg.t+'</h3>';
  if(L.done) h+=sol(L.it,L.order)+(L.order&&L.order!==L.it.ord[0]?'<p>Deine Reihenfolge ist auch richtig. Am häufigsten ist: <b lang="en">'+esc(solText(L.it))+'</b></p>':"")+ruleHtml(L.it)
    +'<div class="snc-act"><button type="button" class="snc-b snc-go" data-a="next">'+(last?"Zum Ergebnis":"Nächstes Gerät")+' &rarr;</button>'+(canSay?'<button type="button" class="snc-b" data-a="say">'+IC.snd+'Anhören</button>':"")+'<a class="snc-b" href="'+esc(duck(L.it))+'" target="_blank" rel="noopener">Erklärung bei Duck.ai &nearr;</a></div>';
  else h+=L.msg.h;
  return h+'</div>';
}
function topHtml(){
  var h='<div class="snc-top"><span class="snc-st">'+esc(level())+'</span><span class="snc-st"><b>'+G.pts+'</b> Punkte</span>'+(G.streak>1?'<span class="snc-st">Serie <b>'+G.streak+'</b></span>':"")+'<div class="snc-shelf" role="img" aria-label="'+G.res.filter(function(x){ return x.ok; }).length+' von '+G.list.length+' Geräten laufen">';
  G.list.forEach(function(_,i){ h+=dev(dv(i),G.res[i]&&G.res[i].ok?"on":""); });
  return h+'</div><button type="button" class="snc-b" data-a="full" aria-pressed="'+full+'">'+IC.full+(full?"Vollbild beenden":"Vollbild")+'</button></div>';
}
function barHtml(){
  function o(v,t){ return '<option value="'+v+'"'+(S.th===v?" selected":"")+'>'+esc(t)+'</option>'; }
  var ow=ownItems().length;
  return '<div class="snc-bar"><label class="gr" for="sncTh">Satzbau-Regel oder Lernfeld<select id="sncTh" data-s="th">'+o("all","Alles gemischt ("+ALL.length+" Sätze)")+(ow?o("own","Eigene Sätze ("+ow+")"):"")+GRP.map(function(g){ return '<optgroup label="'+g[1]+'">'+o("g:"+g[0],g[2]+" gemischt")+inGrp(g[0]).map(function(x){ return o(x[0],x[1]); }).join("")+'</optgroup>'; }).join("")+'<optgroup label="Lernfelder">'+LFS.map(function(x){ return o(x,x+": "+LFN[x]); }).join("")+'</optgroup></select></label>'
  +'<label for="sncM">Bauteile<select id="sncM" data-s="m"><option value="c"'+(S.m==="c"?" selected":"")+'>Wortgruppen (leichter)</option><option value="w"'+(S.m==="w"?" selected":"")+'>Einzelne Wörter</option></select></label>'
  +'<label for="sncN">Runde<select id="sncN" data-s="n">'+[5,10,15].map(function(n){ return '<option value="'+n+'"'+(+S.n===n?" selected":"")+'>'+n+' Sätze</option>'; }).join("")+'</select></label>'
  +'<button type="button" class="snc-b" data-a="snd" aria-pressed="'+S.snd+'">'+IC.snd+(S.snd?"Ton an":"Ton aus")+'</button><button type="button" class="snc-b" data-a="sofa">🛋 Sofa-Modus</button>'+(window.GWRoll?window.GWRoll.btn({cls:"snc-b",attr:"data-a",label:"Zufall",title:"Würfeln: zufällige Satzbau-Regel oder zufälliges Lernfeld mit offenen Sätzen"}):"")+'</div>';
}
var app;
function draw(){
  if(!G) return; if(G.end) return drawEnd();
  var L=live, d=dv(G.i), on=L.done&&!L.shown&&L.lit>=L.line.length;
  app.innerHTML=topHtml()+'<div class="snc-stage"><div>'
   +'<div class="snc-job"><p><small>Ticket '+(G.i+1)+' von '+G.list.length+(L.it.rule==="own"?"":" · "+esc(L.it.lf))+' · Baue diesen Satz auf Englisch:</small>'+(L.it.de?esc(L.it.de):"Bringe die Wörter in die richtige Reihenfolge.")+'</p></div>'
   +'<div style="position:relative"><div class="snc-board" id="sncBoard">'+PCB+planHtml()+'<div class="snc-line" id="sncLine">'+boardHtml()+'</div></div></div>'
   +'<div class="snc-tray" id="sncTray"><p>Ersatzteilkiste: Zieh die Teile auf das Mainboard oder tippe sie an.</p><div class="snc-parts" id="sncParts">'+trayHtml()+'</div></div>'
   +(L.done?"":'<div class="snc-act"><button type="button" class="snc-pw" data-a="check"'+(L.tray.length?" disabled":"")+'><i></i>Strom einschalten</button><button type="button" class="snc-b" data-a="hint">'+IC.tip+(L.hints?"Nächstes Teil einbauen":"Bauplan zeigen")+'</button><button type="button" class="snc-b" data-a="clear"'+(L.line.length?"":" disabled")+'>'+IC.back+'Alles zurück</button><button type="button" class="snc-b" data-a="show">Lösung zeigen</button></div>')
   +'<div id="sncFbW">'+fbHtml()+'</div></div>'
   +'<div class="snc-desk'+(on?" on":"")+'" id="sncDesk"><p class="snc-say'+(on?"":" zz")+'" lang="en">'+(on?esc(DEV[d][1][G.i%2]):"Z z z …")+'</p>'+dev(d,on?"on":"")+'<div class="snc-nm" lang="en">'+esc(DEV[d][0])+(on?" is awake":" is sleeping")+'</div></div></div>'+barHtml();
}
/* Nur Board, Kiste und Knöpfe neu, mit weicher Bewegung der Teile */
function move(msg,focus){
  var old={}; app.querySelectorAll(".snc-c").forEach(function(b){ old[b.dataset.id]=b.getBoundingClientRect(); });
  live.lit=-1; live.bad=-1; if(live.msg&&!live.done) live.msg=null;
  document.getElementById("sncLine").innerHTML=boardHtml(); document.getElementById("sncParts").innerHTML=trayHtml(); document.getElementById("sncFbW").innerHTML=fbHtml();
  var pw=app.querySelector('[data-a="check"]'), cl=app.querySelector('[data-a="clear"]'); if(pw) pw.disabled=!!live.tray.length; if(cl) cl.disabled=!live.line.length;
  if(!still) app.querySelectorAll(".snc-c").forEach(function(b){ var o=old[b.dataset.id]; if(!o||!o.width||!b.animate) return; var n=b.getBoundingClientRect(), x=o.left-n.left, y=o.top-n.top; if(Math.abs(x)+Math.abs(y)>2) b.animate([{transform:"translate("+x+"px,"+y+"px)"},{transform:"none"}],{duration:190,easing:"ease-out"}); });
  if(msg) tell(msg);
  if(focus!=null){ var f=app.querySelector('.snc-c[data-id="'+focus+'"]')||(live.tray.length?app.querySelector("#sncParts .snc-c"):pw); if(f) f.focus(); }
}
function tell(t){ var e=root.querySelector(".snc-sr"); if(e) e.textContent=t; }
function put(id,at){ var L=live; L.tray=L.tray.filter(function(x){ return x!==id; }); L.line=L.line.filter(function(x){ return x!==id; }); L.line.splice(at==null?L.line.length:Math.max(0,at),0,id); beep(SFX.plug); }
function back(id){ var L=live; L.line=L.line.filter(function(x){ return x!==id; }); if(L.tray.indexOf(id)<0) L.tray.push(id); L.tray.sort(function(a,b){ return L.home.indexOf(a)-L.home.indexOf(b); }); beep(SFX.pull); }
function words(){ return live.line.map(function(i){ return norm(live.tiles[i].t); }); }
/* bis wohin stimmt der Satz? beste aller richtigen Reihenfolgen */
function prefix(w){ var b={n:-1,k:0}; live.acc.forEach(function(a,k){ var i=0; while(i<w.length&&i<a.length&&norm(a[i])===w[i]) i++; if(i>b.n) b={n:i,k:k}; }); return b; }

function check(){
  var L=live; if(L.tray.length||L.done) return;
  var w=words(), b=prefix(w);
  if(b.n===w.length){
    var p=worth(), first=!L.tries&&!L.hints; G.streak=first?G.streak+1:0; p=Math.round(p*(1+Math.min(10,Math.max(0,G.streak-1))*.1));
    if(window.GWWort) GWWort.note(G,"",solText(L.it));
    if(DN()&&!DN().add(sid(L.it))) p=0;
    G.pts+=p; P.xp+=p; P.bs=Math.max(P.bs,G.streak); if(first&&L.it.rule!=="own") P.q[L.it.id]=1; save("scProg1",P);
    G.res[G.i]={ok:true,first:first}; L.done=true; L.order=L.it.ord[b.k]; L.msg={ok:true,t:first?["Strom fließt! Beim ersten Versuch.","Perfekt verkabelt!","Volltreffer, alles leuchtet!"][G.i%3]+(p?" +"+p:" (schon gelöst, keine neuen Punkte)"):"Es läuft!"+(p?" +"+p:" (schon gelöst, keine neuen Punkte)")};
    light(w.length,function(){ draw(); beep(SFX.ok); confetti(); tell("Richtig. "+solText(L.it,L.order)); toFb(); });
  }else{
    L.tries++; G.streak=0;
    light(b.n,function(){ L.lit=b.n; L.bad=b.n; var wd=live.tiles[L.line[b.n]].t;
      L.msg={ok:false,t:"Kurzschluss!",h:'<p>'+(b.n?"Bis zum "+b.n+". Teil fließt der Strom. Bei":"Gleich am Anfang funkt es. Mit")+' <b lang="en">'+esc(b.n?wd:cap(wd))+'</b> '+(b.n?"stimmt die Reihenfolge nicht mehr.":"kann der Satz nicht beginnen.")+' Verschiebe Teile und schalte noch einmal ein.</p>'+(L.tries>1?ruleHtml(L.it):"")};
      draw(); beep(SFX.no); spark(); tell("Kurzschluss bei "+wd); });
  }
}
function light(n,cb){ var bs=app.querySelectorAll("#sncLine .snc-c"), i; app.querySelectorAll(".snc-act button").forEach(function(b){ b.disabled=true; }); live.busy=true;
  for(i=0;i<n;i++) (function(i){ wait(function(){ if(bs[i]) bs[i].classList.add("lit"); if(S.snd&&i%2===0) beep([[300+i*40,0,.04]]); },i*85); })(i);
  wait(function(){ live.busy=false; live.lit=n; cb(); },n*85+160); }
function spark(){ if(still) return; var c=app.querySelector(".snc-c.bad"), bd=document.getElementById("sncBoard"); if(!c||!bd) return; var a=c.getBoundingClientRect(), b=bd.getBoundingClientRect(), s=document.createElement("div");
  s.innerHTML='<svg class="snc-spark" viewBox="0 0 64 64" style="left:'+(a.left-b.left+a.width/2-36)+'px;top:'+(a.top-b.top-26)+'px"><circle cx="24" cy="30" r="11" fill="#9FB0B8"/><circle cx="38" cy="26" r="14" fill="#B9C7CE"/><path d="M32 4l6 16 16-6-9 14 15 8-17 2 4 18-13-13-12 13 3-18L6 34l15-6L12 13l15 7z" fill="#FFD45C" stroke="#FF8A3C" stroke-width="3"/></svg>'+BUG;
  while(s.firstChild) bd.appendChild(s.firstChild); wait(function(){ bd.querySelectorAll(".snc-bug,.snc-spark").forEach(function(x){ x.remove(); }); },5200); }
function toFb(){ var f=document.getElementById("sncFb"); if(!f) return; var b=f.querySelector('[data-a="next"]'); if(b) b.focus({preventScroll:true}); var r=f.getBoundingClientRect(), h=innerHeight-(full?10:80); if(r.bottom>h) wait(function(){ (full?root:window).scrollBy({top:Math.min(r.bottom-h,r.top-70),behavior:still?"auto":"smooth"}); },700); }
function confetti(){ if(still||!root.animate) return; var d=document.getElementById("sncDesk"); if(!d) return; var c=["#FFD45C","#7BE3A9","#FF8A6B","#8FF0FF","#C7B2FF"]; for(var i=0;i<26;i++){ var e=document.createElement("i"); e.style.cssText="position:absolute;left:50%;top:55%;width:9px;height:9px;border-radius:"+(i%3?2:9)+"px;background:"+c[i%5]; d.appendChild(e); (function(e){ var a=Math.random()*6.3, r=70+Math.random()*120; e.animate([{transform:"none",opacity:1},{transform:"translate("+Math.cos(a)*r+"px,"+(Math.sin(a)*r-40)+"px) rotate(400deg)",opacity:1,offset:.7},{transform:"translate("+Math.cos(a)*r*1.1+"px,"+(Math.sin(a)*r+60)+"px) rotate(600deg)",opacity:0}],{duration:1100+Math.random()*600,easing:"ease-out"}).onfinish=function(){ e.remove(); }; })(e); } }
function hint(){
  var L=live; if(L.done) return; if(!L.hints){ L.hints=1; draw(); tell("Bauplan: "+L.it.ch.map(function(c){ return ROLE[c.r][0]; }).join(", ")); return; }
  L.hints++; var b=prefix(words()), a=L.acc[b.k], i=b.n; if(i>=a.length) return;
  var id=-1; L.line.slice(i).concat(L.tray).forEach(function(x){ if(id<0&&norm(L.tiles[x].t)===norm(a[i])) id=x; });
  if(id>=0){ put(id,i); move("Eingebaut: "+L.tiles[id].t); }
}
function show(){ var L=live, used={}; L.line=L.acc[0].map(function(w){ for(var i=0;i<L.tiles.length;i++) if(!used[i]&&L.tiles[i].t===w){ used[i]=1; return i; } }); L.tray=[]; L.done=true; L.shown=true; L.order=L.it.ord[0]; G.streak=0; G.res[G.i]={ok:false}; L.msg={ok:true,t:"So gehört der Satz zusammen"}; L.lit=L.line.length; draw(); toFb(); }
function next(){ clearT(); try{ if(canSay) speechSynthesis.cancel(); }catch(e){} if(G.i>=G.list.length-1){ G.end=true; draw(); beep(SFX.end); } else { G.i++; setup(); draw(); } if(full) root.scrollTop=0; else { var t=root.getBoundingClientRect().top; if(t<0) window.scrollBy(0,t-(innerWidth<760?150:76)); } }
function drawEnd(){
  if(G.solved) return drawSolved();
  var ok=G.res.filter(function(x){ return x.ok; }).length, n=G.list.length, miss=G.list.filter(function(_,i){ return !G.res[i].first; }), q=ok/n;
  app.innerHTML='<div class="snc-end"><div class="snc-party" aria-hidden="true">'+G.list.map(function(_,i){ return dev(dv(i),G.res[i].ok?"on":""); }).join("")+'</div><h3>'+ok+' von '+n+' Geräten laufen</h3><p>'+(q===1&&!miss.length?"Fehlerfreie Schicht! Der Serverraum tanzt.":q===1?"Alle Geräte sind wach. Schaffst du es beim nächsten Mal ohne Hilfe?":q>=.7?"Starke Schicht. Die meisten Geräte sind wach.":"Einige Geräte schlafen noch. Weck sie in der nächsten Runde.")+' <b>'+G.pts+' Punkte</b> in dieser Runde, '+P.xp+' insgesamt: '+esc(level())+'.</p>'
  +(miss.length?'<ul class="snc-miss">'+miss.map(function(it){ return '<li><span lang="en">'+esc(solText(it))+'</span><small>'+esc(it.de)+'</small></li>'; }).join("")+'</ul>':"")
  +'<div class="snc-act"><button type="button" class="snc-b snc-go" data-a="new">Neue Runde</button>'+(miss.length?'<button type="button" class="snc-b" data-a="again">Fehler wiederholen ('+miss.length+')</button>':"")+(full?'<button type="button" class="snc-b" data-a="full">'+IC.full+'Vollbild beenden</button>':"")+'</div></div>'+barHtml();
  var b=app.querySelector('[data-a="new"]'); if(b) b.focus({preventScroll:true}); cards();
}

/* ---------- Ziehen (Maus, Stift, Finger) ---------- */
function down(e){
  var c=e.target.closest(".snc-c"); if(!c||!live||live.done||live.busy||(e.button&&e.button!==0)||drag) return;
  var b=c.getBoundingClientRect(); drag={id:+c.dataset.id,el:c,x:e.clientX,y:e.clientY,dx:e.clientX-b.left,dy:e.clientY-b.top,pid:e.pointerId,on:false,at:-1};
}
function mv(e){
  if(!drag||e.pointerId!==drag.pid) return;
  if(!drag.on){ if(Math.abs(e.clientX-drag.x)+Math.abs(e.clientY-drag.y)<7) return;
    drag.on=true; var g=drag.g=drag.el.cloneNode(true); g.classList.add("snc-ghost"); g.classList.remove("lit","bad"); g.removeAttribute("data-id"); root.appendChild(g);
    drag.el.classList.add(live.line.indexOf(drag.id)>=0?"out":"gone"); drag.gap=document.createElement("span"); drag.gap.className="snc-gap"; }
  e.preventDefault(); drag.g.style.transform="translate("+(e.clientX-drag.dx)+"px,"+(e.clientY-drag.dy-(e.pointerType==="touch"?14:0))+"px) rotate(-3deg)";
  var ln=document.getElementById("sncLine"), b=document.getElementById("sncBoard").getBoundingClientRect(), x=e.clientX-drag.dx+drag.g.offsetWidth/2, y=e.clientY-(e.pointerType==="touch"?14:0);
  if(x<b.left-30||x>b.right+30||y<b.top-20||y>b.bottom+12){ drag.gap.remove(); drag.at=-1; return; }
  drag.gap.remove(); var cs=[].slice.call(ln.querySelectorAll(".snc-c:not(.out)")), at=cs.length, i, r;
  for(i=0;i<cs.length;i++){ r=cs[i].getBoundingClientRect(); if(y<r.top-6||(y<=r.bottom+6&&x<r.left+r.width/2)){ at=i; break; } }
  drag.at=at; ln.insertBefore(drag.gap,cs[at]||ln.querySelector(".snc-sock,.snc-dot"));
}
var noClick=0;
function up(e){
  if(!drag||e.pointerId!==drag.pid) return; var d=drag; drag=null; if(!d.on) return;
  noClick=Date.now(); var r=d.g.getBoundingClientRect(); d.g.remove(); d.gap.remove(); d.el.classList.remove("gone","out");
  if(e.type!=="pointercancel"){ if(d.at>=0) put(d.id,d.at); else if(live.line.indexOf(d.id)>=0) back(d.id); }
  move(); var c=app.querySelector('.snc-c[data-id="'+d.id+'"]'); if(c&&c.animate&&!still){ var n=c.getBoundingClientRect(); c.getAnimations().forEach(function(a){ a.cancel(); }); c.animate([{transform:"translate("+(r.left-n.left)+"px,"+(r.top-n.top)+"px) rotate(-3deg)"},{transform:"scale(1.07)",offset:.75},{transform:"none"}],{duration:220}); }
}
root.addEventListener("pointerdown",down); window.addEventListener("pointermove",mv,{passive:false}); window.addEventListener("pointerup",up); window.addEventListener("pointercancel",up);

function setFull(on){
  full=!!on; root.classList.toggle("full",full); document.documentElement.style.overflow=full?"hidden":"";
  try{ if(full){ var f=root.requestFullscreen||root.webkitRequestFullscreen, p=f&&f.call(root); if(p&&p.catch) p.catch(function(){}); } else if(document.fullscreenElement) document.exitFullscreen(); }catch(e){}
  if(!sofa.on()) draw();
}
document.addEventListener("fullscreenchange",function(){ if(full&&!document.fullscreenElement) setFull(false); });

document.addEventListener("click",function(e){
  var a=e.target.closest("[data-a]"), c=e.target.closest(".snc-c"), kb=e.detail===0;
  if(c&&root.contains(c)){ if(Date.now()-noClick<350||!live||live.done||live.busy) return; var id=+c.dataset.id; if(live.line.indexOf(id)>=0){ back(id); move(live.tiles[id].t+" zurückgelegt",kb?id:null); } else { put(id); move(live.tiles[id].t+", Platz "+live.line.length,kb?-1:null); } return; }
  if(!a||!a.closest("#page-satzbau")) return; a=a.dataset.a;
  if(live&&live.busy) return;
  if(a==="check") check(); else if(a==="hint") hint(); else if(a==="show") show(); else if(a==="next") next();
  else if(a==="clear"){ live.line.slice().forEach(back); move("Alle Teile zurückgelegt"); }
  else if(a==="say") say(solText(live.it,live.order)); else if(a==="full") setFull(!full);
  else if(a==="free") start(null,true); else if(a==="new") start(); else if(a==="again") start(G.list.filter(function(_,i){ return !G.res[i].first; }));
  else if(a==="snd"){ S.snd=!S.snd; save("scSet1",S); var b=app.querySelector('[data-a="snd"]'); b.innerHTML=IC.snd+(S.snd?"Ton an":"Ton aus"); b.setAttribute("aria-pressed",S.snd); beep(SFX.ok); }
  else if(a==="sofa") sofaStart(); else if(a==="own") saveOwn();
  /* Würfel (wuerfel.js): zufällige Regel oder zufälliges Lernfeld, bevorzugt mit Sätzen, die noch nicht gelöst sind */
  else if(a==="roll"){ var GR=window.GWRoll, rv=GR&&GR.pick("sc",themes().filter(function(t){ return pool(t).length>0; }),S.th,function(t){ var d=DN(); return !d||pool(t).some(function(x){ return !d.has(sid(x)); }); }); if(rv!=null){ S.th=rv; save("scSet1",S); clearT(); start(); } }
  else if(a.indexOf("r:")===0){ S.th=a.slice(2); save("scSet1",S); start(); window.scrollTo({top:root.getBoundingClientRect().top+pageYOffset-76,behavior:still?"auto":"smooth"}); }
});
root.addEventListener("change",function(e){ var k=e.target.dataset&&e.target.dataset.s; if(!k) return; S[k]=k==="n"?+e.target.value:e.target.value; save("scSet1",S); clearT(); start(); var s=document.getElementById(e.target.id); if(s) s.focus({preventScroll:true}); });
root.addEventListener("keydown",function(e){
  var c=e.target.closest&&e.target.closest("#sncLine .snc-c"); if(!c||live.done||live.busy) return; var id=+c.dataset.id, p=live.line.indexOf(id);
  if(e.key==="ArrowLeft"||e.key==="ArrowRight"){ e.preventDefault(); var n=p+(e.key==="ArrowLeft"?-1:1); if(n<0||n>=live.line.length) return; put(id,n); move(live.tiles[id].t+", Platz "+(n+1),id); }
  else if(e.key==="Backspace"||e.key==="Delete"){ e.preventDefault(); back(id); move("zurückgelegt",id); }
});
document.addEventListener("keydown",function(e){ if(e.key==="Escape"&&full&&!sofa.on()&&!document.fullscreenElement) setFull(false); });

/* ---------- Sofa-Modus: ein Thema nach dem anderen, ohne Wiederholung ---------- */
var sq=[];
var sofa=window.GWSofa?GWSofa.create({host:function(){ return app; },isFull:function(){ return full; },onOff:function(){ start(); },next:function(){
  if(!sq.length){ if(sofa.th==null) sofa.th=S.th; else if(S.th!=="all"&&S.th!=="own"){ var t=themes(); if(S.th.indexOf("g:")===0){ var gr=inGrp(S.th.slice(2)); S.th=gr[gr.length-1][0]; } S.th=t[(t.indexOf(S.th)+1)%t.length]; save("scSet1",S); } sq=shuf(pool(S.th)); }
  var it=sq.pop(); if(!it) return null; var ws=[].concat.apply([],it.ch.map(function(c){ return S.m==="w"?c.t.split(" "):[c.t]; })), rl=rule(it.rule);
  return {tag:rl?rl[1]+" · "+it.lf:"Eigene Sätze",task:"Welche Reihenfolge ist richtig?",q:'<span style="display:flex;flex-wrap:wrap;gap:12px 10px">'+shuf(ws).map(function(w,i){ return '<span class="snc-c fix k-'+KINDS[i%8]+'">'+esc(w.replace(/,/g,""))+'</span>'; }).join("")+'</span><small>'+esc(it.de)+'</small>',qa:sol(it)+'<small>'+esc(it.de)+'</small>',ex:ruleHtml(it)||esc(solText(it))};
}}):{on:function(){ return false; },start:function(){},stop:function(){}};
function sofaStart(){ clearT(); sq=[]; sofa.th=null; if(!pool(S.th).length) S.th="all"; sofa.start(); if(!full) window.scrollTo({top:root.getBoundingClientRect().top+pageYOffset-(innerWidth<760?150:76)}); }

/* ---------- Karten unter dem Spiel ---------- */
var cardsEl;
function cards(){
  if(!cardsEl) return;
  cardsEl.innerHTML='<div class="snc-card"><h2>Die '+RULES.length+' Satzbau-Regeln</h2><p>Der Balken zeigt, wie viele Sätze du beim ersten Versuch und ohne Tipp gebaut hast.</p>'+GRP.map(function(g){ return '<div class="snc-gh"><h3>'+g[1]+'</h3><button type="button" class="snc-b" data-a="r:g:'+g[0]+'">Gemischt üben</button></div><div class="snc-rules">'+inGrp(g[0]).map(function(x){ var p=pool(x[0]), n=p.filter(function(i){ return P.q[i.id]; }).length; return '<article><h4>'+x[1]+'</h4><p>'+x[2]+'</p>'+(x[6]?'<p class="snc-w"><b>'+(g[0]==="sig"?"Signalwörter":"Typische Wörter")+':</b> <span lang="en">'+esc(x[6])+'</span></p>':"")+'<p class="snc-ex" lang="en"><b class="y">'+esc(x[3])+'</b><br><s>'+esc(x[4])+'</s></p><div class="pg" role="img" aria-label="'+n+' von '+p.length+' Sätzen"><i style="width:'+(p.length?n/p.length*100:0)+'%"></i></div><button type="button" class="snc-b" data-a="r:'+x[0]+'">Diese Regel üben</button></article>'; }).join("")+'</div>'; }).join("")+'</div>';
}
function saveOwn(){ var t=document.getElementById("sncOwn"), m=document.getElementById("sncOwnM"), l=t.value.split("\n").map(function(x){ return x.trim(); }).filter(Boolean).slice(0,100), good=l.filter(function(x,i){ return ownItem(x,i); });
  OWN=good; save("scOwn1",OWN); if(good.length){ S.th="own"; save("scSet1",S); start(); m.textContent=good.length+(good.length===1?" Satz":" Sätze")+" gespeichert. Die Runde läuft jetzt damit."+(good.length<l.length?" "+(l.length-good.length)+" Zeile(n) ausgelassen: 3 bis 18 Wörter pro Satz.":""); }
  else { if(S.th==="own"){ S.th="all"; save("scSet1",S); } start(); m.textContent=l.length?"Kein Satz passt: Es müssen 3 bis 18 Wörter sein.":"Eigene Sätze gelöscht."; } }

/* ---------- Start ---------- */
root.className="snc"; root.innerHTML='<div class="snc-in"><p style="margin:20px;color:var(--muted)">Die Ersatzteile werden ausgepackt …</p></div><p class="snc-sr" aria-live="polite"></p>'; app=root.querySelector(".snc-in");
var under=document.createElement("div"); root.parentNode.insertBefore(under,root.nextSibling);
under.innerHTML='<div style="margin-top:14px" data-gwp="sc"></div><div id="sncCards"></div><details class="snc-card"><summary>Eigene Sätze üben</summary><p style="color:var(--muted)">Ein Satz pro Zeile, die Übersetzung nach dem Gleichheitszeichen ist freiwillig. Die Sätze bleiben nur in diesem Browser. Bei eigenen Sätzen zählt genau deine Reihenfolge.</p><label class="snc-sr" for="sncOwn">Eigene Sätze</label><textarea id="sncOwn" placeholder="The new router works perfectly. = Der neue Router funktioniert perfekt."></textarea><div class="snc-act"><button type="button" class="snc-b snc-go" data-a="own">Speichern und üben</button><span id="sncOwnM" role="status"></span></div></details>';
cardsEl=document.getElementById("sncCards"); document.getElementById("sncOwn").value=OWN.join("\n");
var asked=false;
function open(){ if(location.hash.slice(1).split("?")[0]!=="satzbau"){ if(sofa.on()) sofa.stop(); if(full) setFull(false); if(G&&!app.querySelector(".snc-top,.snc-end")) start(); return; } if(asked) return; asked=true;
  fetch("sentence-circuit.json").then(function(r){ if(!r.ok) throw 0; return r.json(); }).then(function(d){ ALL=d.map(parse); if(S.th!=="all"&&S.th!=="own"&&themes().indexOf(S.th)<0&&!GRP.some(function(g){ return S.th==="g:"+g[0]; })) S.th="all"; start(); cards(); })
  .catch(function(){ asked=false; app.innerHTML='<p style="margin:20px">Die Sätze konnten nicht geladen werden. Bitte lade die Seite neu.</p>'; }); }
window.addEventListener("hashchange",open); open();
})();
