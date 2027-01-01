/* Spielauswahl der Quizshows (#quizzone) und der alten Game Zone (#gamezone), im Aussehen der Spielhalle:
   Kacheln mit Bild, Filter nach Regal, Suche, „Überrasch mich“. „Regal“ heißt hier die Kategorie eines Spiels.
   Neues Spiel = eine Zeile in GAMES:
     s   Regal in der Game Zone (id aus SHELVES)
     q   Regal in der Quizshows (id aus QSHELVES); ein Spiel kann in beiden Zonen stehen (s und q)
     t   Titel (die Spiele eines Regals werden automatisch alphabetisch sortiert)
     h   Link (#seite oder https-Adresse), top:1 bei einer eigenen Spielseite außerhalb der Hauptseite
     go  id des Elements, zu dem nach dem Öffnen gescrollt wird (nur wenn das Spiel nicht ganz oben steht)
     d   kurze Beschreibung auf dem Regalschild
     c   [Farbe hell, Farbe dunkel] der Schachtel
     a   Name des Titelbilds in ART; ohne a zeigt die Schachtel die Anfangsbuchstaben
   Neues Regal = eine Zeile in SHELVES oder QSHELVES (jede id nur einmal). Leere Regale werden nicht angezeigt. */
(function(){
"use strict";
var SHELVES=[
  ["show","Arcade & Spielshow"],
  ["wort","Wortschatz"],
  ["gram","Grammatik & Sätze"],
  ["quiz","IT-Wissen & Quiz"]
];
var QSHELVES=[
  ["q-risk","Punkte & Risiko"],
  ["q-buzz","Buzzer & Tempo"],
  ["q-team","Team-Duelle"],
  ["q-rank","Schätzen & Ordnen"],
  ["q-word","Wörter & Buchstaben"],
  ["q-guess","Beschreiben & Raten"],
  ["q-bluff","Bluff & Wahrheit"],
  ["q-solve","Lösen & Sprechen"],
  ["q-wissen","IT-Wissen"],
  ["q-sprache","Wortschatz & Grammatik"]
];
/* Die Spielshows 2 bis 50 (h:"#qs-…") liegen in qs-risk.js bis qs-solve.js, siehe quizshows.js */
var GAMES=[
  {s:"show",q:"q-team",t:"IT-Jeopardy",h:"#jeopardy",d:"Quizshow für 2 bis 6 Teams, mit oder ohne Trainer",c:["#2A56E8","#101F70"],a:"jeopardy"},
  {q:"q-team",t:"Gipfelsturm",h:"#qs-gipfel",d:"Antworten geben Energie zum Klettern: 12 Welten, allein oder live mit Spielcode",c:["#5FD4E4","#123A5C"],a:"s_gipfel"},
  {q:"q-risk",t:"IT-Tycoon",h:"#qs-tycoon",d:"Verdienen, im Shop aufrüsten, gewinnen: allein oder live mit Spielcode",c:["#F5B84B","#5A3A08"],a:"s_tycoon"},
  {q:"q-risk",t:"Serverleiter",h:"#qs-ladder",d:"15 Fragen, drei Joker: Wie hoch kletterst du?",c:["#2FA36B","#0C3D2A"],a:"ladder"},
  {q:"q-risk",t:"Sichern oder Absturz",h:"#qs-cash",d:"Verdoppeln oder sichern, bevor der Kurs abstürzt",c:["#FF8A5B","#6B2412"],a:"s_cash"},
  {q:"q-risk",t:"Root-Zugriff",h:"#qs-root",d:"Fünf Stufen bis zum Root, jeder Fehler wirft zurück",c:["#2FA36B","#0A3322"],a:"s_root"},
  {q:"q-risk",t:"Bandbreitenwette",h:"#qs-bet",d:"Erst wetten, dann die Antworten sehen",c:["#1AA3C4","#0B3D55"],a:"s_bet"},
  {q:"q-risk",t:"Datentresor",h:"#qs-vault",d:"100 Credits auf vier Tresore verteilen",c:["#E3A72E","#6A4108"],a:"s_vault"},
  {q:"q-risk",t:"Fragentausch",h:"#qs-swap",d:"Tausche eine Frage gegen eine unbekannte",c:["#D9487D","#5E1238"],a:"s_swap"},
  {q:"q-risk",t:"Letztes Backup",h:"#qs-backup",d:"Drei Leben und ein einziges Backup",c:["#5B7FE0","#1C2C6B"],a:"s_backup"},
  {q:"q-buzz",t:"Ping!",h:"#qs-ping",d:"Wer zuerst buzzert, darf antworten",c:["#E5504A","#641313"],a:"s_ping"},
  {q:"q-buzz",t:"60-Sekunden-Sprint",h:"#qs-sprint",d:"So viele richtige Antworten wie möglich",c:["#2FA36B","#0C3D2A"],a:"s_sprint"},
  {q:"q-buzz",t:"Übertaktet",h:"#qs-overclock",d:"Die Antwortzeit wird immer kürzer",c:["#F0803C","#7A2A12"],a:"s_overclock"},
  {q:"q-buzz",t:"Paketjagd",h:"#qs-packet",d:"Die Frage kommt Wort für Wort an",c:["#3C86C9","#12355F"],a:"s_packet"},
  {q:"q-buzz",t:"Heißer Server",h:"#qs-timeout",d:"Gib den heißen Server weiter, bevor er explodiert",c:["#D9487D","#4E1030"],a:"s_timeout"},
  {q:"q-buzz",t:"Blitzneustart",h:"#qs-reboot",d:"Nur die falschen Fragen kommen zurück",c:["#7DB43C","#2B4A10"],a:"s_reboot"},
  {q:"q-team",t:"Rot gegen Blau",h:"#qs-redblue",d:"Greife an oder verteidige dein Netzwerk",c:["#8A3FA0","#2A1040"],a:"s_redblue"},
  {q:"q-team",t:"Erobere den Server",h:"#qs-hex",d:"Verbinde deine beiden Seiten des Spielfelds",c:["#7C5BE0","#2C1A66"],a:"s_hex"},
  {q:"q-team",t:"Kabelziehen",h:"#qs-tug",d:"Tauziehen mit dem Netzwerkkabel",c:["#1F9D6B","#0A4631"],a:"s_tug"},
  {q:"q-team",t:"Allein gegen alle",h:"#qs-oneall",d:"Eine Person gegen die Mehrheit der Gruppe",c:["#D99A2B","#5E3C08"],a:"s_oneall"},
  {q:"q-team",t:"Staffellauf",h:"#qs-relay",d:"Staffellauf mit USB-Stick und fester Reihenfolge",c:["#1AA3B4","#0A3F49"],a:"s_relay"},
  {q:"q-team",t:"Schwächster Knoten",h:"#qs-chain",d:"Gemeinsam die Bank füllen, ein Fehler leert sie",c:["#4C74C9","#182C5C"],a:"s_chain"},
  {q:"q-team",t:"Elfmeterschießen",h:"#qs-penalty",d:"Fünf Schüsse, das andere Team wählt das Thema",c:["#4FA33C","#174012"],a:"s_penalty"},
  {q:"q-rank",t:"Top-5-Tickets",h:"#qs-top5",d:"Finde die fünf versteckten Antworten",c:["#2A56C8","#101F60"],a:"s_top5"},
  {q:"q-rank",t:"Rangfolge",h:"#qs-rank",d:"Bringe vier Begriffe in die richtige Reihenfolge",c:["#1AA3C4","#0B3D55"],a:"s_rank"},
  {q:"q-rank",t:"Höher oder tiefer",h:"#qs-hilo",d:"Ist der nächste Wert höher oder niedriger?",c:["#8A5BE0","#3A1F7A"],a:"s_hilo"},
  {q:"q-rank",t:"Gut geschätzt",h:"#qs-closest",d:"Schätze eine Zahl, wer liegt am nächsten?",c:["#2FA36B","#0C3D2A"],a:"s_closest"},
  {q:"q-rank",t:"Zeitleiste",h:"#qs-timeline",d:"Setze Erfindungen an die richtige Stelle",c:["#B98A55","#4E3118"],a:"s_timeline"},
  {q:"q-rank",t:"IT-Preisfrage",h:"#qs-price",d:"Schätze den Preis eines Angebots",c:["#5B9E3C","#1F4512"],a:"s_price"},
  {q:"q-word",t:"IT-Glücksrad",h:"#qs-spin",d:"Dreh am Rad und löse den IT-Begriff",c:["#E3A72E","#7A4A08"],a:"s_spin"},
  {q:"q-word",t:"Buchstabenweise",h:"#qs-letters",d:"Der Begriff erscheint Buchstabe für Buchstabe",c:["#12958F","#07383F"],a:"s_letters"},
  {q:"q-word",t:"Von A bis Z",h:"#qs-atoz",d:"Ein Fachbegriff für jeden Buchstaben",c:["#4C74C9","#182C5C"],a:"s_atoz"},
  {q:"q-word",t:"Kürzel-Arena",h:"#qs-acronym",d:"Echte Bedeutung oder frei erfunden?",c:["#F0803C","#6B2412"],a:"s_acronym"},
  {q:"q-word",t:"Wortpaare",h:"#qs-colloc",d:"Welches Verb passt zum Nomen?",c:["#D9487D","#6B1540"],a:"s_colloc"},
  {q:"q-word",t:"Falsche Freunde",h:"#qs-falsefriend",d:"Entdecke die deutsch-englische Falle",c:["#D8503F","#6E1A17"],a:"s_falsefriend"},
  {q:"q-word",t:"IT-Diktat",h:"#qs-spelling",d:"Hören und richtig schreiben",c:["#1AA3C4","#0B3D55"],a:"s_spelling"},
  {q:"q-guess",t:"Verbotene Wörter",h:"#qs-forbidden",d:"Erkläre einen Begriff ohne fünf verbotene Wörter",c:["#D9487D","#5E1238"],a:"s_forbidden"},
  {q:"q-guess",t:"Wer bin ich?",h:"#qs-whoami",d:"Fünf Hinweise von schwer bis leicht",c:["#8A5BE0","#3A1F7A"],a:"s_whoami"},
  {q:"q-guess",t:"Pixelrätsel",h:"#qs-pixel",d:"Welches Gerät versteckt sich in den Pixeln?",c:["#1AA3C4","#0B3D55"],a:"s_pixel"},
  {q:"q-guess",t:"20 Fragen",h:"#qs-twenty",d:"Finde den Begriff mit Ja- und Nein-Fragen",c:["#6FA83A","#24430F"],a:"s_twenty"},
  {q:"q-guess",t:"Emoji-Rätsel",h:"#qs-emoji",d:"Welcher IT-Begriff steckt in den Symbolen?",c:["#E3A72E","#7A4A08"],a:"s_emoji"},
  {q:"q-guess",t:"Geräusche raten",h:"#qs-sound",d:"Erkenne Geräte und Signale am Geräusch",c:["#F0803C","#6B2412"],a:"s_sound"},
  {q:"q-bluff",t:"Admin-Bluff",h:"#qs-bluff",d:"Drei Erklärungen, nur eine ist echt",c:["#2FA36B","#0C3D2A"],a:"s_bluff"},
  {q:"q-bluff",t:"Zwei wahr, eins falsch",h:"#qs-twotruths",d:"Finde die falsche Aussage",c:["#F0803C","#7A2A12"],a:"s_twotruths"},
  {q:"q-bluff",t:"Echt oder Phishing?",h:"#qs-phish",d:"Echte E-Mail oder Phishing?",c:["#3C86C9","#12355F"],a:"s_phish"},
  {q:"q-bluff",t:"Fakt oder Mythos",h:"#qs-fact",d:"Technik-Mythen auf dem Prüfstand",c:["#D9487D","#5E1238"],a:"s_fact"},
  {q:"q-bluff",t:"Falsche Zeile",h:"#qs-code",d:"Welche Zeile gehört nicht in den Code?",c:["#4C6A86","#1B2C3E"],a:"s_code"},
  {q:"q-solve",t:"Support-Telefon",h:"#qs-helpdesk",d:"Finde am Telefon immer die beste Antwort",c:["#1F9D6B","#0A4631"],a:"s_helpdesk"},
  {q:"q-solve",t:"Flucht aus dem Serverraum",h:"#qs-escape",d:"Fünf Rätsel, dann öffnet sich die Tür",c:["#C7443A","#4E1210"],a:"s_escape"},
  {q:"q-solve",t:"Was passt nicht?",h:"#qs-odd",d:"Was passt nicht? Begründe es auf Englisch",c:["#D99A2B","#5E3C08"],a:"s_odd"},
  {q:"q-solve",t:"Vierergruppen",h:"#qs-connect",d:"16 Begriffe, vier versteckte Gruppen",c:["#5B7FE0","#1C2C6B"],a:"s_connect"},
  {q:"q-solve",t:"Überzeug die Jury",h:"#qs-pitch",d:"30 Sekunden, um die Jury zu überzeugen",c:["#D9487D","#6B1540"],a:"s_pitch"},
  {q:"q-solve",t:"Großes Finale",h:"#qs-final",d:"Zufällige Runden aus allen Shows",c:["#E3A72E","#5E3C08"],a:"s_final"},
  {s:"show",t:"IT-Basketball",h:"../tech-term-hoops/",top:1,d:"Wirf den Ball in den Korb mit der richtigen Antwort",c:["#F0803C","#7A2A12"],a:"hoops"},
  {s:"show",t:"IT-Labyrinth",h:"../tech-term-maze/",top:1,d:"Steuere Bit durchs Labyrinth zum richtigen Begriff",c:["#12958F","#07383F"],a:"maze"},
  {s:"wort",t:"Lückentext",h:"#lexicon?tab=luecken",d:"Setze den passenden Fachbegriff in den Satz ein",c:["#D9487D","#6B1540"],a:"gap"},
  {s:"wort",q:"q-sprache",t:"Partikelverben-Quiz",h:"#phrasal",go:"xPQuiz",d:"Finde das richtige Phrasal Verb für den IT-Alltag",c:["#8A5BE0","#3A1F7A"],a:"phrasal"},
  {s:"wort",t:"Tipptrainer",h:"#tipptrainer",d:"Tippe Fachbegriffe schnell und fehlerfrei",c:["#3C86C9","#12355F"],a:"keys"},
  {s:"wort",q:"q-sprache",t:"Vokabelquiz",h:"#lexicon?tab=quiz",d:"Teste dein Wissen: über 12.000 Begriffe",c:["#E3A72E","#7A4A08"],a:"cards"},
  {s:"gram",q:"q-sprache",t:"Satz-Check",h:"#fehler",go:"xSQuiz",d:"Welcher Satz ist richtig? Typische Fehler erkennen",c:["#D8503F","#6E1A17"],a:"check"},
  {s:"gram",q:"q-sprache",t:"Satzbau",h:"#satzbau",d:"Zieh Wörter in die richtige Reihenfolge und wecke Geräte auf",c:["#1C8A78","#08302B"],a:"circuit"},
  {s:"gram",t:"Zeitformen",h:"#tensetrainer",d:"Bilde Frage, positiven und negativen Satz",c:["#1F9D6B","#0A4631"],a:"clock"},
  {s:"gram",q:"q-sprache",t:"Verbindungs\u00ADwörter",h:"#linking",go:"xLQuiz",d:"Verbinde Sätze mit dem passenden Linking Word",c:["#4C6A86","#1B2C3E"],a:"links"},
  {s:"quiz",q:"q-wissen",t:"Geschichtsquiz",h:"#computergeschichte",go:"xHQuiz",d:"Rechner, Pioniere und Hacker-Kultur",c:["#B98A55","#4E3118"],a:"retro"},
  {s:"quiz",q:"q-wissen",t:"Recherche-Quiz",h:"#recherche",go:"xRQuiz",d:"Fragen zu den IT-Themen der Recherche-Seite",c:["#1AA3C4","#0B3D55"],a:"lens"},
  {s:"quiz",q:"q-wissen",t:"Tests",h:"#tests",d:"Stelle dir einen Test zusammen und übe online",c:["#6C7BE8","#272F78"],a:"test"}
];
/* Titelbilder, Zeichenfläche 240 x 200 */
function R(x,y,w,h,f,r,o){return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+(r||0)+'" fill="'+f+'"'+(o||"")+'/>';}
function C(x,y,r,f,o){return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" fill="'+f+'"'+(o||"")+'/>';}
function P(d,f,o){return '<path d="'+d+'" fill="'+(f||"none")+'"'+(o||"")+'/>';}
function L(d,s,w,o){return '<path d="'+d+'" fill="none" stroke="'+s+'" stroke-width="'+w+'" stroke-linecap="round" stroke-linejoin="round"'+(o||"")+'/>';}
function T(x,y,s,t,f,o){return '<text x="'+x+'" y="'+y+'" font-size="'+s+'" font-weight="700" text-anchor="middle" fill="'+f+'"'+(o||"")+'>'+t+'</text>';}
var ART={
  jeopardy:function(){
    var s="",v=[100,200,300],x,y;
    for(y=0;y<3;y++)for(x=0;x<4;x++){var hot=x===2&&y===1;s+=R(18+x*52,28+y*50,48,46,hot?"#FFD45C":"#0B1658",5)+T(42+x*52,58+y*50,18,hot?"?":v[y],hot?"#0B1658":"#FFD45C");}
    return s;
  },
  ladder:function(){
    var s=R(70,34,100,150,"#06150F",8),w=[100,500,"1.000","32.000","1 Mio."],i;
    for(i=0;i<5;i++){var y=154-i*29,top=i===4,on=i<3;s+=R(78,y,84,23,top?"#FFD45C":on?"#EFFBF5":"#1C3A2E",4)+C(89,y+11.5,4,top?"#7A4A08":on?"#1F9D6B":"#3F6B59")+T(128,y+17,14,w[i],top||on?"#0A4631":"#7FB59E");}
    return s+L("M40 176V60M32 72l8-12l8 12","#FFD45C",6)+P("M200 30l5 11l12 1l-9 8l3 12l-11-6l-11 6l3-12l-9-8l12-1z","#FFD45C");
  },
  s_gipfel:function(){return P("M0 180L60 96l34 40l40-86l46 70l28-34l32 94z","#0E2C47")+P("M134 50l14 30l-12-6l-10 10l-8-14z","#FFF")+R(40,150,56,12,"#EFFBFF",4)+R(96,118,50,12,"#EFFBFF",4)+R(150,88,54,12,"#EFFBFF",4)+R(160,58,24,26,"#FFD45C",8)+R(165,65,14,8,"#0B1620",3)+L("M198 88V52","#FFF",3)+P("M198 52l20 8l-20 8z","#3DDC97")+T(46,52,24,"⚡","#FFD45C");},
  s_tycoon:function(){var s="",i;for(i=0;i<4;i++)s+=R(30+i*30,150-i*24,22,24+i*24,i<3?"#FFE9B8":"#FFF",4);return s+C(176,84,44,"#FFD45C")+C(176,84,33,"none",' stroke="#7A4A08" stroke-width="4"')+T(176,97,36,"Cr","#7A4A08")+L("M26 60l38 30l30-22l40 34","#FFF",6);},
  /* Spielshows 2 bis 50 */
  s_cash:function(){return L("M24 168C90 160 130 140 168 62","#FFE28A",10)+L("M24 176H216","#FFF",4,' opacity=".5"')+'<g transform="rotate(28 176 48)">'+P("M176 10c16 14 18 40 12 58h-24c-6-18-4-44 12-58z","#FFF")+C(176,40,7,"#3C86C9")+P("M164 58l-12 18l14-4zM188 58l12 18l-14-4z","#D8503F")+P("M170 70h12l-6 22z","#FFD45C")+'</g>'+T(62,60,30,"x2","#FFF");},
  s_root:function(){var s="",i;for(i=0;i<5;i++){var o=i<3;s+=R(18+i*42,150-i*27,36,30+i*27,o?"#5CF29A":"#0A2A1C",6)+C(36+i*42,166,5,o?"#0A3322":"#2F6B4E");}return s+L("M184 38v-12a14 14 0 0 1 28 0v12","#FFD45C",7,' transform="translate(6 -4)"')+T(72,44,26,"root #","#5CF29A");},
  s_bet:function(){var s="",i;for(i=0;i<5;i++)s+=R(28+i*22,150-i*26,16,26+i*26,i<4?"#8FF0FF":"#FFF",4,i<4?"":' opacity=".35"');return s+C(178,120,42,"#FFD45C")+C(178,120,31,"none",' stroke="#7A4A08" stroke-width="4" stroke-dasharray="9 7"')+T(178,131,30,"50","#7A4A08");},
  s_vault:function(){return R(42,24,156,148,"#FFE9B8",14)+R(56,38,128,120,"#7A4A08",8)+C(120,98,40,"#FFD45C")+C(120,98,24,"#7A4A08")+L("M120 98V52M120 98L160 121M120 98L80 121","#FFE9B8",8)+C(120,98,9,"#FFE9B8")+R(28,48,16,28,"#FFE9B8",3)+R(28,120,16,28,"#FFE9B8",3);},
  s_swap:function(){return '<g transform="rotate(-8 80 90)">'+R(34,42,84,104,"#FFF",10)+T(76,112,54,"?","#D9487D")+'</g><g transform="rotate(8 165 110)">'+R(124,52,84,104,"#FFD45C",10)+T(166,122,34,"x2","#5E1238")+'</g>'+L("M92 32c22-16 44-14 60 2M152 34l-2-16M152 34l-16-1","#FFF",7)+L("M150 176c-22 12-44 10-60-4M90 172l1 14M90 172l14 1","#FFF",7);},
  s_backup:function(){return P("M58 26h108l24 24v126H50V34a8 8 0 0 1 8-8z","#DCE6FF")+R(84,26,72,48,"#5B7FE0",3)+R(130,32,16,36,"#DCE6FF",2)+R(72,100,96,76,"#FFF",5)+P("M120 164c-34-22-32-46-15-48c8-1 13 5 15 10c2-5 7-11 15-10c17 2 19 26-15 48z","#E5504A");},
  s_ping:function(){return P("M40 150h160v22a10 10 0 0 1-10 10H50a10 10 0 0 1-10-10z","#3A0C0C")+P("M58 150a62 62 0 0 1 124 0z","#FFD45C")+P("M80 146a42 42 0 0 1 34-40","none",' stroke="#FFF" stroke-width="8" stroke-linecap="round"')+L("M120 70V30M72 82L46 54M168 82L194 54","#FFF",8);},
  s_sprint:function(){return R(106,14,28,20,"#EFFBF5",5)+C(120,110,70,"#EFFBF5")+C(120,110,56,"#0C3D2A")+P("M120 110V54a56 56 0 0 1 53 74z","#5CF29A")+L("M120 110L160 124","#FFF",7)+C(120,110,7,"#FFF")+T(96,130,34,"60","#FFF")+L("M178 48l12-12","#EFFBF5",11);},
  s_overclock:function(){var s=R(60,50,120,110,"#2A0F06",10)+R(78,68,84,74,"#FFD45C",8),i;for(i=0;i<5;i++)s+=R(72+i*22,36,9,16,"#FFE9D8",2)+R(72+i*22,158,9,16,"#FFE9D8",2)+R(46,62+i*20,16,9,"#FFE9D8",2)+R(178,62+i*20,16,9,"#FFE9D8",2);return s+P("M120 76c22 20 24 34 18 44c-3 9-10 13-18 13s-15-4-18-13c-3-9 0-15 6-21c1 7 4 9 7 9c2-12 0-20 5-32z","#D8401F");},
  s_packet:function(){var s=L("M14 128H226","#8FC6F5",6,' stroke-dasharray="2 16"'),w=["What","is","DNS","?"],x=[20,86,130,188],b=[60,38,52,34],i;for(i=0;i<4;i++)s+=R(x[i],72+(i%2)*8,b[i],44,i===3?"#FFD45C":"#EAF3FB",8)+T(x[i]+b[i]/2,101+(i%2)*8,19,w[i],"#12355F");return s+L("M30 48H90M50 158H130M150 40H210","#EAF3FB",5,' opacity=".5"');},
  s_timeout:function(){return C(112,118,58,"#200713")+C(94,98,12,"#FFF",' opacity=".25"')+R(98,48,30,18,"#200713",4)+L("M114 48c4-26 34-30 50-14","#FFE9D8",7)+P("M176 14l5 14l15-3l-10 12l10 11l-15-2l-6 14l-4-15l-15 1l11-10l-9-12l14 3z","#FFD45C")+T(112,132,36,"?:??","#FF8FB5");},
  s_reboot:function(){return L("M166 62A62 62 0 1 0 182 112","#F2FBE4",16)+P("M196 34v48h-48z","#F2FBE4")+L("M102 104l14 16l28-34","#FFD45C",13);},
  s_redblue:function(){return P("M54 34l44 14v34c0 30-20 48-44 58c-24-10-44-28-44-58V48z","#FF5E5E",' transform="translate(12 14)"')+P("M54 34l44 14v34c0 30-20 48-44 58c-24-10-44-28-44-58V48z","#4FA3FF",' transform="translate(120 14)"')+L("M48 82l36 34M84 82l-36 34","#FFF",9)+R(156,92,38,28,"#FFF",5)+L("M163 92v-9a12 12 0 0 1 24 0v9","#FFF",7)+R(108,60,24,80,"none")+T(120,112,20,"VS","#FFF");},
  s_hex:function(){function h(x,y,c){var p=[],a;for(a=0;a<6;a++)p.push((x+27*Math.sin(a*Math.PI/3)).toFixed(1)+","+(y+27*Math.cos(a*Math.PI/3)).toFixed(1));return '<polygon points="'+p.join(" ")+'" fill="'+c+'"/>';}var s="",m=["G..B",".GB.","BGG."],r,c;for(r=0;r<3;r++)for(c=0;c<4;c++){var k=m[r].charAt(c);s+=h(42+c*49+(r%2)*24-(r%2?0:0),56+r*44,k==="G"?"#FFD45C":k==="B"?"#4FC3FF":"#4A34A0");}return s;},
  s_tug:function(){return L("M10 104C50 92 70 112 98 104","#FFD45C",13)+L("M142 104C170 96 196 112 230 104","#4FC3FF",13)+R(92,78,56,52,"#EFFBF5",7)+L("M102 84v18M112 84v18M122 84v18M132 84v18","#B9820E",5)+L("M58 60L26 60M36 50l-10 10l10 10M182 60h32M204 50l10 10l-10 10","#FFF",6);},
  s_oneall:function(){var s="",i;for(i=0;i<8;i++){var x=124+(i%4)*28,y=54+Math.floor(i/4)*60;s+=C(x,y,11,"#FFE9B8")+P("M"+(x-14)+" "+(y+38)+"a14 24 0 0 1 28 0z","#FFE9B8");}return s+C(56,72,24,"#FFF")+P("M22 160a34 52 0 0 1 68 0z","#FFF")+P("M36 44l8-22l12 14l12-14l8 22z","#4FC3FF");},
  s_relay:function(){return L("M10 60H230M10 108H230M10 156H230","#0A3F49",30)+L("M10 84H230M10 132H230","#8FF0FF",3)+'<g transform="rotate(-10 130 100)">'+R(64,82,96,40,"#FFD45C",8)+R(160,89,36,26,"#EAF6F8",3)+R(174,94,8,6,"#0A3F49")+R(174,104,8,6,"#0A3F49")+C(78,102,5,"#7A4A08")+'</g>'+L("M20 84H50M8 104H46M24 124H52","#FFF",6);},
  s_chain:function(){var s="",i;for(i=0;i<4;i++)s+='<rect x="'+(12+i*54)+'" y="'+(i===2?92:80)+'" width="62" height="34" rx="17" fill="none" stroke="'+(i===2?"#FF6B5E":"#DCE8FF")+'" stroke-width="11"'+(i===2?' stroke-dasharray="70 14"':'')+'/>';return s+L("M130 60l6-22M150 58l12-18M118 64l-8-16","#FFD45C",6)+T(64,166,26,"1.000","#FFD45C");},
  s_penalty:function(){return L("M36 150V38H204V150","#FFF",9)+L("M64 42V150M92 42V150M120 42V150M148 42V150M176 42V150M40 70H200M40 98H200M40 126H200","#FFF",2,' opacity=".5"')+C(160,72,22,"#FFF")+P("M160 60l11 8l-4 13h-14l-4-13z","#174012")+C(120,176,0,"#FFF")+L("M96 178C110 140 130 110 146 92","#FFD45C",5,' stroke-dasharray="3 11"');},
  s_top5:function(){var s="",i,w=[110,84,0,66,0];for(i=0;i<5;i++)s+=R(30,18+i*34,180,28,w[i]?"#0B1658":"#1B3AA0",6)+T(46,38+i*34,17,i+1,"#FFD45C")+(w[i]?R(64,27+i*34,w[i],10,"#DCE6FF",5):T(120,40+i*34,20,"? ? ?","#7E9CF0"));return s;},
  s_rank:function(){var s="",i;for(i=0;i<4;i++)s+=R(100-i*22,28+i*38,76+i*36,30,["#FFD45C","#8FF0FF","#EAFBFF","#5CC6DC"][i],7)+T(138-i*4,50+i*38,19,i+1,"#0B3D55");return s;},
  s_hilo:function(){return R(22,42,90,120,"#FFF",10)+T(67,114,38,"80","#3A1F7A")+R(128,42,90,120,"#FFD45C",10)+P("M173 56l28 36h-56z","#1F9D6B")+P("M173 148l28-36h-56z","#D8503F");},
  s_closest:function(){return C(112,104,76,"#EFFBF5")+C(112,104,58,"#D8503F")+C(112,104,40,"#EFFBF5")+C(112,104,21,"#D8503F")+L("M116 100L206 28","#FFD45C",9)+P("M190 24l26-14l-4 28z","#FFD45C")+T(186,176,22,"8 bit","#FFF");},
  s_timeline:function(){return L("M16 104H224","#FFE9C9",8)+[[44,"1947"],[104,"1969"],[196,"2007"]].map(function(a,i){var u=i%2;return C(a[0],104,12,"#FFD45C")+R(a[0]-28,u?126:46,56,32,"#FFF3E0",6)+T(a[0],u?149:69,20,a[1],"#4E3118");}).join("")+C(150,104,12,"none",' stroke="#FFF" stroke-width="5" stroke-dasharray="6 5"')+T(150,72,30,"?","#FFF");},
  s_price:function(){return P("M34 40h84l86 78a12 12 0 0 1 0 16l-52 48a12 12 0 0 1-16 0L34 104z","#F2FBE4")+C(62,68,11,"#1F4512")+'<g transform="rotate(42 128 118)">'+T(132,130,36,"€ ?","#1F4512")+'</g>';},
  s_spin:function(){var s="",c=["#D8503F","#3C86C9","#1F9D6B","#8A5BE0","#D8503F","#3C86C9","#1F9D6B","#8A5BE0"],i;for(i=0;i<8;i++){var a=i*Math.PI/4,b=a+Math.PI/4;s+=P("M120 108L"+(120+78*Math.sin(a)).toFixed(1)+" "+(108-78*Math.cos(a)).toFixed(1)+"A78 78 0 0 1 "+(120+78*Math.sin(b)).toFixed(1)+" "+(108-78*Math.cos(b)).toFixed(1)+"Z",c[i],' stroke="#FFF" stroke-width="3"');}return s+C(120,108,17,"#FFF")+P("M106 12h28l-14 30z","#FFF");},
  s_letters:function(){var s="",w="SE_V_R",i;for(i=0;i<6;i++){var c=w.charAt(i);s+=R(12+i*37,70,32,56,c==="_"?"#0B4A50":"#F2F7FA",6)+(c==="_"?"":T(28+i*37,110,30,c,"#07383F"));}return s+P("M96 34h18l-9 24zM170 34h18l-9 24z","#FFD45C");},
  s_atoz:function(){var s="",i,l="ABCDEFGHIJKL";for(i=0;i<12;i++){var a=i*Math.PI/6,x=120+74*Math.sin(a),y=100-74*Math.cos(a);s+=C(x.toFixed(1),y.toFixed(1),16,i<5?"#5CF29A":i===5?"#FFD45C":"#DCE8FF")+T(x.toFixed(1),(y+7).toFixed(1),19,l.charAt(i),"#182C5C");}return s+T(120,116,46,"A–Z","#FFF");},
  s_acronym:function(){return T(120,86,64,"CPU","#FFF")+R(20,112,94,48,"#1F9D6B",10)+T(67,144,24,"REAL","#FFF")+R(126,112,94,48,"#2A0F06",10)+T(173,144,24,"FAKE","#FFB08A");},
  s_colloc:function(){return R(16,30,92,40,"#FFF",10)+T(62,58,24,"take","#6B1540")+R(16,84,92,40,"#FFF",10,' opacity=".45"')+T(62,112,24,"make","#6B1540")+R(16,138,92,40,"#FFF",10,' opacity=".45"')+T(62,166,24,"do","#6B1540")+L("M110 50C136 50 128 104 148 104","#FFD45C",7)+R(148,80,78,48,"#FFD45C",10)+T(187,112,22,"a break","#6B1540");},
  s_falsefriend:function(){return P("M70 150V104a50 50 0 0 1 100 0v46z","#FFD9D2")+R(54,150,132,22,"#3A0C0A",6)+L("M120 34V14M58 58L42 42M182 58l16-16","#FFD45C",8)+T(120,132,62,"!","#D8503F");},
  s_spelling:function(){return P("M30 78h28l38-32v108l-38-32H30z","#FFF")+L("M114 76q14 24 0 48M134 60q26 40 0 80","#FFD45C",8)+T(192,92,34,"a b","#EAFBFF")+T(192,136,34,"c ✓","#EAFBFF");},
  s_forbidden:function(){return '<g transform="rotate(-5 120 100)">'+R(54,16,132,166,"#FFF",12)+R(54,16,132,44,"#D9487D",12)+T(120,46,24,"mouse","#FFF")+[0,1,2,3].map(function(i){return C(76,82+i*26,8,"#D8503F")+R(94,77+i*26,[70,54,62,48][i],10,"#C9B3BF",5);}).join("")+'</g>'+L("M176 134l40 40M216 134l-40 40","#FFD45C",11);},
  s_whoami:function(){return C(120,72,42,"#E9DEFF")+P("M40 186a80 72 0 0 1 160 0z","#E9DEFF")+T(120,94,58,"?","#3A1F7A")+C(38,44,12,"#FFD45C")+C(204,52,9,"#FFD45C")+C(212,110,12,"#FFD45C")+C(28,106,9,"#FFD45C");},
  s_pixel:function(){var s="",m=["00111100","01222210","12233221","12333321","12233221","01222210","00111100"],c={1:"#0B3D55",2:"#5CC6DC",3:"#FFD45C"},y,x;for(y=0;y<7;y++)for(x=0;x<8;x++){var k=m[y].charAt(x);if(k>0)s+=R(24+x*24,16+y*24,23,23,c[k]);}return s;},
  s_twenty:function(){return R(24,28,120,74,"#F2FBE4",16)+P("M54 100l-6 26l30-26z","#F2FBE4")+T(84,80,44,"20?","#24430F")+R(110,116,108,52,"#FFD45C",14)+T(164,151,26,"Yes/No","#24430F");},
  s_emoji:function(){return C(76,100,50,"#FFF3D0")+C(58,88,7,"#5A3505")+C(94,88,7,"#5A3505")+L("M50 112q26 28 52 0","#5A3505",7)+T(144,114,40,"+","#FFF")+R(162,60,60,80,"#D8503F",6)+L("M162 80h60M162 100h60M162 120h60M192 60v20M178 80v20M206 80v20M192 100v20M178 120v20M206 120v20","#FFF3D0",3);},
  s_sound:function(){var s="",h=[30,64,104,140,92,126,70,110,46,24],i;for(i=0;i<10;i++)s+=R(20+i*21,100-h[i]/2,13,h[i],i%3===1?"#FFD45C":"#FFF3E4",6);return s;},
  s_bluff:function(){return '<g transform="rotate(-13 76 110)">'+R(36,46,76,112,"#EFFBF5",9)+T(74,116,42,"A","#0C3D2A")+'</g>'+R(82,34,76,112,"#FFD45C",9)+T(120,104,42,"B","#0C3D2A")+'<g transform="rotate(13 164 110)">'+R(128,46,76,112,"#EFFBF5",9)+T(166,116,42,"C","#0C3D2A")+'</g>'+P("M72 172q48-24 96 0q-8 20-26 16q-14-4-22-10q-8 6-22 10q-18 4-26-16z","#06150F");},
  s_twotruths:function(){return C(52,72,30,"#1F9D6B")+L("M38 72l10 11l20-24","#FFF",8)+C(188,72,30,"#1F9D6B")+L("M174 72l10 11l20-24","#FFF",8)+'<ellipse cx="120" cy="130" rx="34" ry="42" fill="#2A0F06"/>'+C(120,84,17,"#2A0F06")+L("M120 98V170","#FFD45C",5)+L("M86 116L58 104M86 134H54M88 152L62 168M154 116l28-12M154 134h32M152 152l26 16M112 70L102 52M128 70l10-18","#2A0F06",7);},
  s_phish:function(){return R(26,66,132,92,"#EAF3FB",8)+L("M30 72l62 50l62-50","#12355F",7)+L("M196 14V120a24 24 0 0 1-48 2","#FFD45C",9)+P("M136 128l12-20l14 18z","#FFD45C")+C(196,16,8,"#FFF");},
  s_fact:function(){return R(18,54,96,92,"#1F9D6B",12)+L("M42 100l18 20l32-40","#FFF",12)+R(126,54,96,92,"#2A0A1A",12)+L("M152 78l44 44M196 78l-44 44","#FF8FB5",12);},
  s_code:function(){var s=R(24,24,192,152,"#0B1722",10)+C(40,38,5,"#D8503F")+C(56,38,5,"#FFD45C")+C(72,38,5,"#3DDC97"),i,w=[96,120,70,108];for(i=0;i<4;i++)s+=(i===2?R(34,102,172,26,"#6E1A17",5):"")+R(44+(i%3?16:0),60+i*26,w[i],10,i===2?"#FF9A8A":["#8FB3FF","#5CF29A","","#FFD45C"][i],5);return s+C(176,115,9,"none",' stroke="#FFF" stroke-width="5"')+L("M183 122l12 12","#FFF",6);},
  s_helpdesk:function(){return P("M52 110a68 68 0 0 1 136 0","none",' stroke="#EFFBF5" stroke-width="13"')+R(36,100,34,56,"#FFD45C",13)+R(170,100,34,56,"#FFD45C",13)+L("M188 154q-6 26-48 26","#EFFBF5",8)+C(134,180,9,"#EFFBF5")+R(84,84,72,46,"#EFFBF5",12)+P("M104 126v18l18-16z","#EFFBF5")+C(104,107,5,"#0A4631")+C(120,107,5,"#0A4631")+C(136,107,5,"#0A4631");},
  s_escape:function(){return R(70,20,100,164,"#2A0808",6)+R(80,30,80,154,"#FFE2DC",3)+R(118,72,34,46,"#4E1210",5)+[0,1,2,3,4,5].map(function(i){return C(127+(i%3)*8,84+Math.floor(i/3)*12,3,"#FFD45C");}).join("")+C(148,136,6,"#4E1210")+L("M196 100h30M214 88l12 12l-12 12","#FFD45C",8)+R(14,56,36,20,"#FFD45C",4)+T(32,71,13,"EXIT","#4E1210");},
  s_odd:function(){return C(66,66,32,"#FFE9B8")+C(174,66,32,"#FFE9B8")+C(66,140,32,"#FFE9B8")+R(144,110,60,60,"#4FC3FF",8,' transform="rotate(12 174 140)"')+T(174,150,30,"!","#0B3D55");},
  s_connect:function(){var s="",c=["#FFD45C","#7BE3A9","#DCE6FF","#FF8FB5"],m=[0,2,0,3,1,0,2,1,3,1,0,2,2,3,1,3],i;for(i=0;i<16;i++)s+=R(30+(i%4)*46,16+Math.floor(i/4)*43,42,38,c[m[i]],7);return s;},
  s_pitch:function(){return C(88,70,34,"#FFF")+L("M66 58h44M62 72h52M68 86h40","#D9487D",4)+P("M64 98l22 74h14l14-74z","#FFD45C")+L("M148 60h54M148 90h70M148 120h40","#FFF",9)+L("M200 142l5 10l11 1l-8 8l2 11l-10-5l-10 5l2-11l-8-8l11-1z","#FFD45C",4);},
  s_final:function(){return P("M72 28h96v44a48 48 0 0 1-96 0z","#FFF3D0")+L("M72 42H46c0 30 12 42 32 44M168 42h26c0 30-12 42-32 44","#FFF3D0",9)+R(110,116,20,28,"#FFF3D0")+R(82,142,76,26,"#5A3505",5)+P("M120 40l8 16l18 2l-13 12l3 18l-16-9l-16 9l3-18l-13-12l18-2z","#E3A72E");},
  hoops:function(){
    return R(58,18,124,82,"#FFF3E4",6)+R(92,48,56,40,"none",2,' stroke="#D9481F" stroke-width="5"')+
      L("M88 104L102 156M106 106L112 160M134 106L128 160M152 104L138 156M94 124H146M100 144H140","#FFF3E4",3)+
      '<ellipse cx="120" cy="103" rx="35" ry="7" fill="none" stroke="#D9481F" stroke-width="7"/>'+
      C(186,140,36,"#F6A04D")+P("M186 176a36 36 0 0 0 30-56a40 40 0 0 1-52 49a36 36 0 0 0 22 7z","#C9601F",' opacity=".55"')+
      L("M150 140H222M186 104V176M161 114Q182 140 161 166M211 114Q190 140 211 166","#4A1A0B",3);
  },
  circuit:function(){
    return L("M0 100H240M30 100v60h70M210 100V50h-60","#6CFFC0",5)+R(12,76,62,46,"#F4EEDF",9)+T(43,107,22,"The","#2B2618")+R(84,76,74,46,"#C93F6E",6)+T(121,107,22,"router","#FFF")+R(168,76,64,46,"#2F5FC4",6)+T(200,107,21,"works","#FFF")+
      C(120,166,26,"#FFD45C")+C(111,161,4,"#2B1E02")+C(129,161,4,"#2B1E02")+L("M110 172q10 9 20 0","#2B1E02",4)+P("M112 14l-16 30h14l-6 22l24-32h-15l8-20z","#FFD45C");
  },
  maze:function(){
    return L("M20 24H220V180H20ZM20 64H70M100 24V74M100 104H60V144M100 144V180M140 60V104H180M180 24V64M220 140H140M140 140V160","#4FE3D6",7)+
      C(160,82,4,"#FFD45C")+C(200,84,4,"#FFD45C")+C(200,112,4,"#FFD45C")+C(80,84,4,"#FFD45C")+C(40,84,4,"#FFD45C")+
      L("M120 88V76","#E8F6F5",4)+C(120,73,5,"#FFD45C")+R(98,88,44,36,"#E8F6F5",10)+R(104,96,32,16,"#07383F",7)+C(113,104,4,"#4FE3D6")+C(127,104,4,"#4FE3D6")+
      R(104,126,32,14,"#B9D8D6",5)+R(176,148,34,24,"#FFD45C",4)+T(193,166,16,"A","#07383F");
  },
  gap:function(){
    return R(34,24,172,150,"#FFF0F5",8)+R(52,48,88,10,"#E3A9BF",5)+R(148,48,40,10,"#E3A9BF",5)+R(52,74,30,10,"#E3A9BF",5)+
      R(90,66,74,28,"none",6,' stroke="#D9487D" stroke-width="4" stroke-dasharray="8 6"')+R(52,106,130,10,"#E3A9BF",5)+R(52,130,96,10,"#E3A9BF",5)+
      '<g transform="rotate(-9 160 138)">'+R(118,120,92,36,"#6B1540",8,' opacity=".35"')+R(114,114,92,36,"#FFD45C",8)+T(160,139,20,"router","#6B1540")+'</g>';
  },
  phrasal:function(){
    return '<g transform="rotate(-6 80 78)">'+R(24,48,104,56,"#FFF",12)+T(76,86,30,"log","#3A1F7A")+C(128,76,13,"#FFF")+'</g>'+
      '<g transform="rotate(5 170 130)">'+P("M126 104h72a12 12 0 0 1 12 12v32a12 12 0 0 1-12 12h-72a12 12 0 0 1-12-12v-4a13 13 0 1 0 0-24v-4a12 12 0 0 1 12-12z","#FFD45C")+T(170,144,30,"in","#3A1F7A")+'</g>';
  },
  keys:function(){
    var s=R(16,58,208,112,"#0C2342",12),r=["QWERT","ASDFG","YXCVB"],i,j;
    for(i=0;i<3;i++)for(j=0;j<5;j++){var hot=(i===0&&j===2)||(i===1&&j===1),x=26+i*7+j*35,y=66+i*33;s+=R(x,y+3,30,27,hot?"#B9820E":"#7E9FBF",6)+R(x,y,30,26,hot?"#FFD45C":"#EAF3FB",6)+T(x+15,y+19,15,r[i][j],"#0C2342");}
    return s+L("M30 34H150","#EAF3FB",8)+L("M168 24V44","#FFD45C",5);
  },
  cards:function(){
    return '<g transform="rotate(-14 90 110)">'+R(40,44,92,124,"#7A4A08",10)+'</g><g transform="rotate(-3 110 104)">'+R(66,38,96,128,"#FFF6DF",10)+T(114,94,22,"server","#7A4A08")+'</g>'+
      '<g transform="rotate(12 160 108)">'+R(116,46,96,128,"#5A3505",10,' opacity=".35"')+R(112,40,96,128,"#FFF",10)+R(112,40,96,26,"#D9487D",10)+T(160,122,46,"?","#7A4A08")+'</g>';
  },
  check:function(){
    return R(22,30,196,60,"#FFF1EE",10)+R(44,48,104,9,"#E0A9A1",4)+R(44,66,72,9,"#E0A9A1",4)+C(186,60,19,"#D8503F")+L("M178 52l16 16M194 52l-16 16","#FFF",5)+
      R(22,108,196,60,"#FFF1EE",10)+R(44,126,112,9,"#9CC7AE",4)+R(44,144,84,9,"#9CC7AE",4)+C(186,138,19,"#1F9D6B")+L("M177 138l7 8l12-15","#FFF",5);
  },
  clock:function(){
    return C(120,102,78,"#062E20")+C(120,98,76,"#EFFBF5")+C(120,98,64,"#FFF",' stroke="#BFE5D3" stroke-width="3"')+
      L("M120 42v10M120 144v10M64 98h10M166 98h10","#0A4631",5)+P("M120 98L120 44A54 54 0 0 1 167 71Z","#FFD45C")+
      L("M120 98V56","#0A4631",7)+L("M120 98L152 80","#D8503F",5)+C(120,98,8,"#0A4631")+T(120,132,15,"was · is · will","#0A4631");
  },
  links:function(){
    function k(x,y,c){return '<rect x="'+x+'" y="'+y+'" width="92" height="48" rx="24" fill="none" stroke="'+c+'" stroke-width="15" transform="rotate(-24 '+(x+46)+" "+(y+24)+')"/>';}
    return k(24,88,"#DCE8F2")+k(118,48,"#DCE8F2")+k(71,68,"#FFD45C")+T(60,54,19,"but","#DCE8F2")+T(182,152,19,"because","#DCE8F2");
  },
  retro:function(){
    return R(48,24,144,112,"#EAD9BC",10)+R(48,124,144,12,"#C9AE84",6)+R(62,38,116,78,"#10231A",8)+T(98,68,17,"C:\\&gt;","#5CF29A")+R(122,55,11,15,"#5CF29A")+
      L("M76 86H146M76 100H124","#2F8A58",5)+P("M34 146H206L218 178H22Z","#EAD9BC")+P("M22 178H218V184H22Z","#A98A5E")+L("M50 156H190M46 167H194","#A98A5E",5,' stroke-dasharray="10 9"');
  },
  lens:function(){
    var s="",i;for(i=0;i<5;i++)s+=R(24,36+i*28,[150,184,128,176,110][i],11,"#5CC6DC",5,' opacity=".55"');
    return s+L("M150 136L196 182","#062A3B",20)+L("M150 134L194 178","#FFD45C",13)+C(116,96,55,"#EAFBFF")+C(116,96,55,"none",' stroke="#062A3B" stroke-width="10"')+T(116,117,58,"?","#0B3D55")+L("M84 78a38 38 0 0 1 18-17","#FFF",7);
  },
  test:function(){
    var s=R(50,28,140,154,"#171D50",10)+R(46,22,140,154,"#F3F4FF",10)+R(88,12,56,22,"#FFD45C",7),i;
    for(i=0;i<4;i++){var y=50+i*30;s+=R(64,y,19,19,i<3?"#1F9D6B":"none",5,i<3?"":' stroke="#6C7BE8" stroke-width="3"')+(i<3?L("M68 "+(y+10)+"l4 5l7-9","#FFF",3):"")+R(94,y+5,[74,58,68,50][i],9,"#AEB6F2",4);}
    return s;
  }
};
/* Aussehen wie die Spielhalle: Kacheln mit Bild (16:9), Filter nach Regal, Suche, „Überrasch mich“.
   Schrift wie auf der Startseite: Outfit. */
var CSS=''+
'.gs-page{--gs-panel:#0e2230;--gs-line:#1d4356;--gs-deep:#040c13;--gs-soft:#a5c3ce;--gs-cy2:#5fe3f3}'+
'.gs-page>header{padding:24px 0 16px;border-bottom:0;background:none}'+
'.gs-page>header .top{align-items:flex-end;gap:12px 24px}.gs-page>header .top>div:first-child{flex:1 1 340px}'+
'.gs-page>header h1{font:700 clamp(28px,5vw,44px)/1.1 Outfit,var(--display)}.gs-page>header h1 span{color:var(--text)}'+
'.gs-page>header .sub{margin:4px 0 0;color:var(--gs-soft);max-width:60ch}'+
'.gs-page>main{padding-top:16px}'+
'.gs-btn{min-height:44px;border:1px solid var(--gs-line);background:var(--gs-panel);color:var(--text);border-radius:10px;padding:6px 14px;font:600 16px var(--body);cursor:pointer}'+
'.gs-btn:hover{border-color:var(--accent)}'+
'.gs-btn[aria-pressed=true]{background:#0b4a58;border-color:var(--accent)}'+
'.gs-btn.go{background:var(--accent);border-color:var(--accent);color:var(--accent-ink);font-weight:700}.gs-btn.go:hover{background:var(--gs-cy2)}'+
'.gs-pick{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;padding:10px max(24px,calc((100% - 1072px)/2));background:#0b1d29;border-bottom:1px solid var(--gs-line)}@media(max-width:720px){.gs-pick{padding-left:16px;padding-right:16px}}'+
'.gs-pick label{display:grid;gap:2px;font-size:13px;color:var(--gs-soft)}'+
'.gs-pick select,.gs-fil input{width:100%;min-height:44px;font:400 16px var(--body);color:var(--text);background:var(--gs-deep);border:1px solid var(--gs-line);border-radius:10px;padding:8px 10px}'+
'.gs-fil{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 18px}.gs-fil input{flex:1 1 180px;width:auto;max-width:300px}'+
'.gs-grid{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:16px;list-style:none;margin:0;padding:0}'+
'.gs-g{display:block;position:relative;height:100%;border-radius:14px;overflow:hidden;background:var(--gs-panel);color:var(--text);border:2px solid transparent;transition:transform .15s,border-color .15s}'+
'.gs-g:hover{transform:translateY(-3px);border-color:var(--accent)}'+
'.gs-g:focus-visible{outline:3px solid var(--gs-cy2);outline-offset:2px}'+
'.gs-pic{display:block;aspect-ratio:16/9;background:radial-gradient(120% 110% at 50% 0%,var(--c1),var(--c2))}'+
'.gs-pic svg{display:block;width:100%;height:100%;padding:6px;font-family:Outfit,var(--display)}'+
'.gs-in{display:grid;place-items:center;width:100%;height:100%;font:700 64px Outfit,var(--display);color:#fff}'+
'.gs-t{display:block;padding:10px 14px 2px;font:700 20px/1.15 Outfit,var(--display);hyphens:manual}'+
'.gs-d{display:block;padding:0 14px 12px;color:var(--gs-soft);font-size:15px;line-height:1.35}'+
'.gs-rec{position:absolute;right:8px;top:8px;background:#04101ae0;color:#ffe28a;font:700 14px/1 var(--body);font-style:normal;border-radius:8px;padding:6px 8px}'+
'.gs-none{color:var(--gs-soft)}'+
'@media (max-width:560px){.gs-grid{grid-template-columns:1fr 1fr;gap:10px}.gs-t{font-size:16px;padding:8px 10px 2px}.gs-d{font-size:13px;padding:0 10px 10px}.gs-in{font-size:40px}}'+
'@media (prefers-reduced-motion:reduce){.gs-g{transition:none}.gs-g:hover{transform:none}}';
function esc(x){return String(x==null?"":x).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function ini(t){return t.split(/[\s-]+/).map(function(w){return w.charAt(0);}).join("").slice(0,3).toUpperCase();}
function sget(k){try{var v=JSON.parse(localStorage.getItem(k)||"null");return v&&typeof v==="object"&&!Array.isArray(v)?v:{};}catch(e){return {};}}
/* Rekord einer Spielshow (quizshows.js speichert in qsRec1) */
function best(g){var m=/^#qs-(.+)$/.exec(g.h),r=m&&sget("qsRec1")[m[1]],b=r&&r.best;return typeof b==="number"&&b>0?b:0;}
function tile(g){
  var art=g.a&&ART[g.a]?'<svg viewBox="0 0 240 200" aria-hidden="true" focusable="false">'+ART[g.a]()+'</svg>':'<span class="gs-in" aria-hidden="true">'+esc(ini(g.t))+'</span>',b=best(g);
  return '<li><a class="gs-g" href="'+esc(g.h)+'"'+(g.top?' target="_top"':'')+(g.go?' data-go="'+esc(g.go)+'"':'')+'><span class="gs-pic" style="--c1:'+esc(g.c[0])+';--c2:'+esc(g.c[1])+'">'+art+'</span><b class="gs-t">'+esc(g.t)+'</b><span class="gs-d">'+esc(g.d)+'</span>'+(b?'<em class="gs-rec">Rekord '+b.toLocaleString("de-DE")+'</em>':'')+'</a></li>';
}
/* Zum Spiel scrollen, sobald die Zielseite aufgebaut ist; hört auf, wenn der Besucher selbst scrollt oder klickt */
function goTo(id,hash){
  var ts=[],ev=["wheel","touchstart","keydown","mousedown"];
  function stop(){ts.forEach(clearTimeout);ev.forEach(function(e){removeEventListener(e,stop);});}
  ev.forEach(function(e){addEventListener(e,stop,{passive:true});});
  [80,500,1200,2200].forEach(function(ms){ts.push(setTimeout(function(){
    var el=document.getElementById(id);if(location.hash!==hash||!el)return;
    window.scrollTo({top:Math.max(0,el.getBoundingClientRect().top+window.pageYOffset-76),behavior:"instant"});
  },ms));});
  ts.push(setTimeout(stop,2400));
}
function zone(id,key,shelves,word){
  var root=document.getElementById(id);if(!root)return;
  var page=root.closest("section.page");if(page)page.classList.add("gs-page");
  var all=[];shelves.forEach(function(s){all=all.concat(GAMES.filter(function(g){return g[key]===s[0];}).sort(function(a,b){return a.t.localeCompare(b.t,"de");}));});
  var cats=shelves.filter(function(s){return all.some(function(g){return g[key]===s[0];});}),cat="*";
  root.innerHTML='<div class="gs-fil"><button type="button" class="gs-btn" data-c="*">Alle ('+all.length+')</button>'+cats.map(function(s){return '<button type="button" class="gs-btn" data-c="'+s[0]+'">'+esc(s[1])+' ('+all.filter(function(g){return g[key]===s[0];}).length+')</button>';}).join("")+
    '<input type="search" placeholder="'+word+' suchen" aria-label="'+word+' suchen"></div><ul class="gs-grid"></ul><p class="gs-none" hidden>Kein '+word+' gefunden.</p>';
  var grid=root.querySelector(".gs-grid"),find=root.querySelector("input"),none=root.querySelector(".gs-none");
  function cards(){
    var f=find.value.trim().toLowerCase(),l=all.filter(function(g){return (cat==="*"||g[key]===cat)&&(g.t.replace(/\u00AD/g,"")+" "+g.d).toLowerCase().indexOf(f)>-1;});
    root.querySelectorAll("[data-c]").forEach(function(b){b.setAttribute("aria-pressed",b.getAttribute("data-c")===cat);});
    grid.innerHTML=l.map(tile).join("");none.hidden=!!l.length;
  }
  root.addEventListener("click",function(e){
    var b=e.target.closest("[data-c]");if(b){cat=b.getAttribute("data-c");cards();return;}
    var a=e.target.closest("a[data-go]");if(a&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey)goTo(a.getAttribute("data-go"),a.getAttribute("href"));
  });
  find.addEventListener("input",cards);
  /* „Überrasch mich“: ein zufälliges Spiel dieser Zone, am liebsten eines ohne Rekord */
  var rnd=page&&page.querySelector("[data-gs-rnd]");
  if(rnd)rnd.addEventListener("click",function(){
    var inn=all.filter(function(g){return !g.top;}),un=inn.filter(function(g){return /^#qs-/.test(g.h)&&!best(g);}),p=un.length?un:inn,g=p[Math.floor(Math.random()*p.length)];
    if(!g)return;location.hash=g.h;if(g.go)goTo(g.go,g.h);
  });
  /* Rekorde und Filter frisch zeichnen, wenn die Seite wieder geöffnet wird */
  window.addEventListener("hashchange",function(){if(page&&!page.hidden)cards();});
  cards();
}
/* Leiste über der Quizshows: Lernfeld und Thema für alle Spielshows (gleiche Auswahl wie in quizshows.js, qsSet1.src) */
function pick(){
  var host=document.getElementById("qzPick");if(!host)return;
  fetch("qindex.json").then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(d){
    var lfs=(d&&d.lfs)||[];if(!lfs.length)return;
    host.innerHTML='<label>Lernfeld für die Spielshows<select id="qzLf"></select></label><label>Thema<select id="qzT"></select></label>';host.hidden=false;
    var a=host.querySelector("#qzLf"),b=host.querySelector("#qzT");
    function src(){var s=sget("qsSet1").src;s=s&&typeof s==="object"?s:{};return {lf:typeof s.lf==="string"&&(s.lf==="*"||lfs.some(function(l){return l.id===s.lf;}))?s.lf:"*",t:typeof s.t==="string"?s.t:""};}
    function save(){var s=sget("qsSet1");s.src={lf:a.value,t:b.disabled?"":b.value};try{localStorage.setItem("qsSet1",JSON.stringify(s));}catch(e){}}
    function draw(){
      var s=src(),l=null;lfs.forEach(function(x){if(x.id===s.lf)l=x;});
      a.innerHTML='<option value="*">Alle Lernfelder gemischt</option>'+lfs.map(function(x){return '<option value="'+esc(x.id)+'"'+(x.id===s.lf?" selected":"")+'>'+esc(x.id+": "+x.name)+'</option>';}).join("");
      b.innerHTML='<option value="">Alle Themen</option>'+(l?l.topics.map(function(t){var k=t.s+"|"+t.n;return '<option value="'+esc(k)+'"'+(k===s.t?" selected":"")+'>'+esc(t.t)+'</option>';}).join(""):"");
      b.disabled=!l;
    }
    a.addEventListener("change",function(){b.value="";b.disabled=a.value==="*";save();draw();});
    b.addEventListener("change",save);
    window.addEventListener("hashchange",function(){var p=host.closest("section.page");if(p&&!p.hidden)draw();});
    draw();
  }).catch(function(){});
}
function build(){
  var st=document.createElement("style");st.textContent=CSS;document.head.appendChild(st);
  zone("gzShelves","s",SHELVES,"Spiel");zone("qzShelves","q",QSHELVES,"Quiz");pick();
}
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",build);else build();
})();
