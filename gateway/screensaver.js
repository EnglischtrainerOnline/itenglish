/* Tempo der Wörter und Texte (GWTempo): eine Einstellung für alle Bildschirmschoner: Wörter im Musik-Bildschirmschoner, Wörter bei Break Time und Quiz Time
   (party-words.js) und die Texte der Party-Effekte (psfx.js). Gespeichert in wtSet1 (ein Klick auf den Seitentitel setzt es zurück). Tasten L = langsamer, S = schneller (key() in psfx.js).
   v() = Faktor, step(±1), txt() = Anzeige, on(fn) = bei Änderung, bind(el) = Knöpfe und Anzeige, rate(al) = Tempo für ein Wort mit Deckkraft al: langsame Wörter bleiben länger stehen, blenden aber zügig ein und aus. */
(function(){
"use strict";
var K="wtSet1",ST=[.25,.5,.75,1,1.25,1.5,2,3],i=3,fs=[]; try{ var o=ST.indexOf(JSON.parse(localStorage.getItem(K)||"1")); if(o>-1) i=o; }catch(e){}
function txt(){ return String(ST[i]).replace(".",",")+"×"; }
window.GWTempo={v:function(){ return ST[i]; },txt:txt,on:function(f){ fs.push(f); f(); },
 rate:function(al){ var v=ST[i]; return v>=1?v:1-(1-v)*al; },
 step:function(d){ i=Math.max(0,Math.min(ST.length-1,i+d)); try{ localStorage.setItem(K,JSON.stringify(ST[i])); }catch(e){} fs.forEach(function(f){ f(); }); return "Tempo der Wörter: "+txt()+(i===0?" (am langsamsten)":i===ST.length-1?" (am schnellsten)":i===3?" (normal)":""); },
 /* Anzeige und Knöpfe in el aktuell halten; die Knöpfe tragen data-tempo="-1" und "1" */
 bind:function(el){ this.on(function(){ el.querySelector("output").textContent=txt(); el.querySelector('[data-tempo="-1"]').setAttribute("aria-disabled",i===0); el.querySelector('[data-tempo="1"]').setAttribute("aria-disabled",i===ST.length-1); }); }};
})();
/* Musik-Bildschirmschoner auf der Chill-Zone-Seite (#psApp).
   Bild: WebGL-Shader, die Motive stehen in motive.js. Klang: im Browser erzeugte Musik (Web Audio), eigene Audiodateien oder ohne Ton.
   Wörter: Begriffe eines Lernfelds (lexicon.json) oder eigene Wörter erscheinen im Bild; sie werden im Shader mitgezeichnet (words()).
   Party-Effekte (Feuerwerk, Konfetti, Umgebungen ...) zeichnet psfx.js auf eine eigene Fläche; Verbindung über HK und PSaver.api.
   Nichts wird hochgeladen. Neues Motiv: siehe motive.js. Neue Musik: Eintrag in MOODS. */
(function(){
"use strict";
var root=document.getElementById("psApp"),MV=window.GWMotive; if(!root||!MV) return;
var HK={frame:null,click:null,key:null,close:null,open:null,leave:null,floor:null}; /* Anschlüsse für psfx.js */
var page=document.getElementById("page-chillzone");
var FA=window.GWFahrt,MO=MV.LISTE,SCENES=MO.map(function(x){ return x.n; }),stapel=MV.Stapel();
var CHANGE=30, FADE=4, schaerfe=[]; /* Auflösung je Motiv: ein schweres Motiv macht die leichten nicht unscharf */
/* Neues Farbschema: [Kennung, Name, Grundton (dunkle Flächen), Farben im Kreis]. Die Reihenfolge ist die der Auswahl. */
var SCHEMES=[
["gateway","Gateway Neon","#050b11","#0a0f14 #0b3a4a #00b2ca #a8f0f7 #1a7fd6 #0e2350 #3ddc97 #06333f"],
["gwretro","Gateway Retro","#070b10","#0a1c30 #005975 #00bddb #3ddb96 #f7e3b5 #f2b038 #ed6b21 #b3301a #3b1a0d"],
["platte","Plattenspieler","#0e0704","#3b1a0d #b3301a #ed6b21 #f2b038 #f7e3b5 #1fa89e #084a4f"],
["cyan","Gateway Cyan","#050b11","#0a0f14 #0b3a4a #00b2ca #a8f0f7 #00b2ca #17486b #0e1721 #3ddc97"],
["regenbogen","Regenbogen","#06060a","#ff2b2b #ff9a1f #ffe92e #2ee65c #1fd3ff #3a55ff #b32bff #ff2bb0"],
["neon","Neon-Nacht","#07030f","#0d0221 #ff2a9d #240046 #00f0ff #0d0221 #b8ff2e #3c0a6b #ff7ae0"],
["synthwave","Synthwave","#0a0414","#1a0b3b #5b1fa8 #e0218a #ff5f6d #ffb347 #ff3cac #2b2d8f"],
["lava","Lava","#0c0302","#160302 #5c0a05 #c41e08 #ff5a0a #ffb01f #fff0a8 #ff7a12 #7a0f06"],
["ozean","Tiefsee","#02080f","#021326 #04395e #0677a1 #1fc4c9 #b9fff0 #18a3b8 #0a4f8f #071c45"],
["polar","Polarlicht","#03080e","#04101f #0b5d5b #1fe08a #b6ff9c #2bc7b4 #5a3fc0 #b44fe0 #14123f"],
["dschungel","Dschungel","#040a04","#06210f #14663a #5fbf2a #e2f04a #ff8a1f #e0245e #0f7a6b #0a3320"],
["bonbon","Zuckerwatte","#0f0a12","#ff9ad5 #ffd6ec #a8e6ff #c9b6ff #fff3b0 #ffb3a7 #b8f5d2 #e5a0ff"],
["pastell","Pastell","#0d0d10","#f4c2c2 #fbe7c6 #cfe8d5 #b4dbe8 #c5c0ea #eac4e0"],
["sechziger","Flower-Power","#0c0508","#ff3d7f #ff9e1b #ffe135 #7ac74f #6a2c91 #ff6ec7 #f26b1d"],
["wueste","Wüste","#0d0705","#5a2415 #b5522b #e69a5c #f7d9a8 #c97f86 #6d4a7c #2f2747"],
["kirsche","Kirschblüte","#0c0609","#3b1027 #8f2350 #e85d92 #ffc1d6 #fff4f0 #f5a3b8 #6b8f71 #2c3b2f"],
["herbst","Herbstwald","#0a0603","#2b1508 #7a2f0e #cf5a13 #f0a62b #d8c15a #6b7a2a #2f4020"],
["saeure","Acid","#050802","#111b00 #c6ff00 #2b5c00 #faff5c #ff00c8 #5a0070 #00ff95 #003d2b"],
["gift","Giftgrün","#030803","#041204 #0d4a14 #2bd92b #c8ff5a #0f8a3a #0a2b12"],
["matrix","Terminal","#010602","#000a03 #003b12 #00a83a #7dffa0 #006b24 #001f0a"],
["gold","Schwarz und Gold","#070502","#0a0704 #4a3208 #b8860b #ffd968 #fff6d0 #c9962a #2e1f07 #0a0704"],
["eis","Eiskristall","#060a10","#0c1b33 #3a6ea5 #9fd3f2 #ffffff #c3e4f7 #7a8fd1 #26346b"],
["galaxie","Galaxie","#05030d","#090418 #2a1160 #6b2fb5 #d05ce3 #ffc2f0 #4f7dff #10206b"],
["pfau","Pfau","#02080c","#062a3f #00708a #00b39b #7bd14a #e8c52e #3a2f9e #1a1455"],
["tropen","Tropensaft","#0d0506","#ff4e50 #fc913a #f9d423 #e3f56b #1fd1a5 #ff6f91 #c9267a"],
["popart","Pop-Art","#08080c","#ffde00 #ff1744 #ffffff #0091ff #101018 #ff1744 #ffde00 #00c2ff"],
["infrarot","Wärmebild","#04020c","#05043a #3a0ca3 #b5179e #f72585 #ff7b00 #ffd000 #ffffff #7209b7"],
["sepia","Sepia","#0a0704","#1c120a #573a21 #a1754a #dcb98a #f7e8cd #8a6340 #33210f"],
["sw","Schwarz-Weiß","#060606","#0a0a0a #555555 #f5f5f5 #9a9a9a #1c1c1c #cfcfcf"],
["mitternacht","Mitternachtsblau","#03050d","#050a1f #10246b #2d5bd1 #8fb4ff #1c3a99 #0a1440"],
["rubin","Rubin und Smaragd","#080305","#2b0410 #a80f35 #ff4d6d #ffd9c9 #1fbf7a #0a6b4a #04261f"]
];
/* Auswahl "Wörter im Bild": Kennungen wie in lexicon.json */
var WLF=[["LF1","LF1 · The Company and Your Role in It"],["LF2","LF2 · Equipping Workplaces to Customer Requirements"],["LF3","LF3 · Connecting Clients to Networks"],["LF4","LF4 · Assessing Protection Needs"],["LF5","LF5 · Adapting Software to Manage Data"],["LF6","LF6 · Handling Service Requests"],["LF7","LF7 · Extending Cyber-Physical Systems"],["LF8","LF8 · Providing Data Across Systems"],["LF9","LF9 · Providing Networks and Services"],["LF10a","LF10a · FIAE · Developing and Providing Application Interfaces"],["LF10b","LF10b · FISI · Operating and Securing Server Infrastructure"],["LF11a","LF11a · FIAE · Developing and Implementing Software"],["LF11b","LF11b · FISI · Securing IT Systems"],["LF12a","LF12a · FIAE · Implementing a Customer Project"],["LF12b","LF12b · FISI · Implementing a Customer Project"],["BM","Business, Office and Foundation English (LF-F, BM, ITSM)"],["ZQ","Additional Qualifications (Python, Scrum, ITIL, Azure, Linux, AI, SAP ...)"]];
/* Auswahl "Grammatik": Bereiche wie in grammar-words.json (c = Bereiche, s = Beispielgruppen, t = Thema der Grammatik-Seite -> Gruppen).
   In den Beispielen steht die gezeigte Form in [ ]; sie wird im Bild unterstrichen. Die Themen selbst kommen aus window.GWGrammar. */
var GCAT=["Present tenses (Gegenwart)","Past tenses (Vergangenheit)","Present perfect (Perfekt)","Future (Zukunft)","Modal verbs (Modalverben)","Conditionals & wish (Bedingungssätze)","Passive (Passiv)","Reported speech (Indirekte Rede)","Questions (Fragen)","Gerund & infinitive (Gerundium & Infinitiv)","Nouns & articles (Nomen und Artikel)","Pronouns & determiners (Pronomen)","Quantifiers (Mengenangaben)","Adjectives (Adjektive)","Adverbs (Adverbien)","Comparisons (Vergleiche)","Linking words & clauses (Konjunktionen)","Prepositions (Präpositionen)","Phrasal verbs","Word order & sentences (Satzbau)","Numbers, dates, style (Zahlen und Stil)"],GWG=window.GWGrammar||{U:[],BK:[]};
var calm=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches);
var $=function(s){return root.querySelector(s);};
var KEY="psSet1", set={k:"traum",m:"auto",v:60,f:"gateway",w:"aus",wm:false,g:"aus",n:0,s:false,t:""};
try{ var o=JSON.parse(localStorage.getItem(KEY)||"{}"); if(/^(traum|lofi|nacht|disco|jazz|chip|ohne)$/.test(o.k)) set.k=o.k; if(MV.gueltig(String(o.m))) set.m=String(o.m); if(o.v>=0&&o.v<=100) set.v=+o.v; if(o.f==="wechsel"||SCHEMES.some(function(x){return x[0]===o.f;})) set.f=o.f; if(o.w==="alle"||o.w==="eigene"||WLF.some(function(x){return x[0]===o.w;})) set.w=o.w; set.wm=o.wm===true; if(typeof o.t==="string") set.t=o.t; set.s=o.s===true; if(/^(alle|[bcu]:\d+)$/.test(o.g)) set.g=o.g; if(o.n>=1&&o.n<=12) set.n=Math.round(o.n); if(o.f==="mix"&&mixOk(o.x)){ set.f="mix"; mix0=o.x; } }catch(e){}
/* Geteilter Link (Knopf "Teilen", teilen()): ?motiv=34&farben=cherry&musik=lofi ... #chillzone. Er bestimmt den ganzen Look und gilt vor der eigenen Wahl, bis man selbst etwas ändert.
   motiv=auto-34 und farben=wechsel-lava: Wechsel, der mit diesem Motiv oder Schema beginnt. farben=mix-<Grundfarbe>-<Farben> = Farbmix. Danach wird der Zusatz aus der Adresse entfernt. */
var mix0,startM=-1,startF="",geteilt=null;
function mixOk(x){ return Array.isArray(x)&&/^#[0-9a-f]{6}$/.test(x[0])&&/^#[0-9a-f]{6}( #[0-9a-f]{6}){2,11}$/.test(x[1]); }
var LINK=["motiv","farben","musik","woerter","thema","grammatik","anzahl","umgebung"];
(function(){ if(!window.URLSearchParams) return; var q=new URLSearchParams(location.search),v=function(n){ return q.get(n)||""; },a,h; if(!q.has("motiv")||!q.has("farben")) return;
  a=v("motiv").split("-"); if(MV.gueltig(a[0])){ set.m=a[0]; if(a[1]&&/^\d+$/.test(a[1])&&MV.gueltig(a[1])) startM=+a[1]; }
  a=v("farben").split("-"); h=a.slice(1).map(function(x){ return "#"+x; }); h=[h[0],h.slice(1).join(" ")];
  function da(id){ return SCHEMES.some(function(x){ return x[0]===id; }); }
  if(a[0]==="mix"&&mixOk(h)){ set.f="mix"; mix0=h; } else if(a[0]==="wechsel"){ set.f="wechsel"; if(da(a[1])) startF=a[1]; } else set.f=da(a[0])?a[0]:"gateway";
  if(/^(traum|lofi|nacht|disco|jazz|chip|ohne)$/.test(v("musik"))) set.k=v("musik");
  set.w=v("woerter")==="alle"||WLF.some(function(x){ return x[0]===v("woerter"); })?v("woerter"):"aus"; set.t=v("thema"); set.wm=false; set.g=/^(alle|[bcu]:\d+)$/.test(v("grammatik"))?v("grammatik"):"aus"; set.n=+v("anzahl")>=1&&+v("anzahl")<=12?Math.round(+v("anzahl")):0;
  geteilt={umgebung:/^\d+$/.test(v("umgebung"))?+v("umgebung"):-1}; save();
  LINK.forEach(function(n){ q.delete(n); }); q=q.toString(); try{ history.replaceState(history.state,"",location.pathname+(q?"?"+q:"")+location.hash); }catch(e){}
})();
function save(){ try{ localStorage.setItem(KEY,JSON.stringify({k:set.k==="datei"?"traum":set.k,m:set.m,v:set.v,f:set.f,x:set.f==="mix"?(mixS?[mixS[2],mixS[3]]:mix0):undefined,w:set.w,t:set.t,wm:set.wm,g:set.g,n:set.n,s:set.s})); }catch(e){} }

var I={
 ton:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/><path d="M15.5 9a4.2 4.2 0 010 6M18 6.5a8 8 0 010 11"/></svg>',
 stumm:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9.5v5h3.5L12 18.5v-13L7.5 9.5z" fill="currentColor"/><path d="M16 9.5l5 5M21 9.5l-5 5"/></svg>',
 dice:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><g fill="currentColor" stroke="none"><circle cx="8.5" cy="8.5" r="1.6"/><circle cx="15.5" cy="8.5" r="1.6"/><circle cx="12" cy="12" r="1.6"/><circle cx="8.5" cy="15.5" r="1.6"/><circle cx="15.5" cy="15.5" r="1.6"/></g></svg>',
 minus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14"/></svg>',
 plus:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" aria-hidden="true"><path d="M5 12h14M12 5v14"/></svg>',
 play:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M7 4.5v15l13-7.5z"/></svg>',
 pause:'<svg viewBox="0 0 24 24" fill="currentColor" aria-hidden="true"><path d="M6 5h4v14H6zM14 5h4v14h-4z"/></svg>',
 full:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M4 9V4h5M20 9V4h-5M4 15v5h5M20 15v5h-5"/></svg>',
 x:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.4" stroke-linecap="round" aria-hidden="true"><path d="M6 6l12 12M18 6L6 18"/></svg>',
 back:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M11.5 6L5 12l6.5 6zM19 6l-6.5 6 6.5 6z"/></svg>',
 fwd:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12.5 6l6.5 6-6.5 6zM5 6l6.5 6L5 18z"/></svg>',
 link:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="18" cy="5" r="2.8"/><circle cx="6" cy="12" r="2.8"/><circle cx="18" cy="19" r="2.8"/><path d="M8.5 10.6l7-4.1M8.5 13.4l7 4.1"/></svg>',
 next:'<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M5 5l9 7-9 7zM19 5v14"/></svg>'
};
root.innerHTML=
'<div class="ps-hd"><div class="ps-eq" aria-hidden="true">'+Array(9).join("<i></i>")+'</div><b></b><span></span></div>'+
'<div class="ps-stage"><canvas class="ps-cv" role="img" aria-label="Bewegte, zur Musik passende Farbmuster"></canvas>'+
'<div class="ps-start"><button type="button" class="ps-go" data-a="start">'+I.play+'Starten</button><button type="button" class="ps-go ps-alt" data-a="startfull">'+I.full+'Im Vollbild starten</button></div>'+
'<button type="button" class="ps-x" data-a="exit" aria-label="Vollbild beenden">'+I.x+'<span>Vollbild beenden</span></button>'+
'<button type="button" class="ps-mu" data-a="mute"></button>'+
'<span class="ps-fl" aria-hidden="true"></span><p class="ps-msg" role="status"></p>'+
'<div class="ps-pal" id="psPal" role="group" aria-label="Farbschema wählen" hidden><div class="ps-ph"><b>Farbschema wählen</b><button type="button" class="ps-b" data-a="palx" aria-label="Farbauswahl schließen">'+I.x+'</button></div><div class="ps-pg"></div></div></div>'+
'<div class="ps-pal ps-own" id="psOwn" role="group" aria-label="Eigene Wörter" hidden><div class="ps-ph"><b>Eigene Wörter</b><button type="button" class="ps-b" data-a="ownx" aria-label="Eigene Wörter schließen">'+I.x+'</button></div>'+
'<div class="ps-ob"><label for="psOwnT">Ein Wort oder Ausdruck pro Zeile, oder mit Komma getrennt. Jedes Thema ist möglich.</label><textarea id="psOwnT" rows="4" maxlength="12000" spellcheck="false" placeholder="job interview\nwork experience\nstrengths and weaknesses"></textarea>'+
'<label class="ps-ck"><input type="checkbox" id="psOwnM"><span></span></label><div class="ps-or"><button type="button" class="ps-b ps-w2" data-a="ownok">Wörter anzeigen</button><button type="button" class="ps-b" data-a="owndel">Alle löschen</button><em role="status"></em></div></div></div>'+
'<div class="ps-bar"><div class="ps-rw ps-tr"><button type="button" class="ps-b" data-a="toggle" id="psPlay" aria-label="Starten">'+I.play+'</button><div class="ps-tl" role="group" aria-label="Zeitleiste"><button type="button" class="ps-b" data-a="back" aria-label="10 Sekunden zurück" title="10 Sekunden zurück">'+I.back+'</button><button type="button" class="ps-b" data-a="fwd" aria-label="10 Sekunden vor" title="10 Sekunden vor">'+I.fwd+'</button>'+
'<input type="range" id="psZeit" min="0" max="1" step="any" value="1" aria-label="Zurückspulen: Stelle wählen"><output class="ps-tt">0:00</output><button type="button" class="ps-b ps-jz" data-a="jetzt" title="Zurück zum neuesten Bild">Jetzt</button></div>'+
'<label class="ps-f ps-v"><span>Lautstärke</span><input type="range" id="psVol" min="0" max="100" step="1"></label>'+
'<button type="button" class="ps-b ps-w" data-a="full">'+I.full+'<span>Vollbild</span></button><button type="button" class="ps-b ps-w2 ps-sh" data-a="teilen" title="Link kopieren: mit deinem Motiv, deinen Farben, deiner Musik und deinen Wörtern">'+I.link+'<span aria-live="polite">Teilen</span></button></div><div class="ps-rw" id="psRw">'+
'<label class="ps-f"><span>Musik</span><select id="psKlang"><option value="traum">Traumreise (ruhig)</option><option value="lofi">Lo-fi-Beat</option><option value="nacht">Nachtfahrt (Synthesizer)</option><option value="disco">Retro-Disco</option><option value="jazz">Jazz-Bar</option><option value="chip">Chiptune (8-Bit)</option><option value="datei">Eigene Musik wählen …</option><option value="ohne">Ohne Ton</option></select></label>'+
'<label class="ps-f ps-fm"><span>Motiv</span><select id="psMotiv">'+MV.optionen()+'</select></label>'+
'<button type="button" class="ps-b" data-a="next" aria-label="Nächstes Motiv" title="Nächstes Motiv">'+I.next+'</button>'+
'<div class="ps-f ps-fc"><span>Farben</span><button type="button" class="ps-cb" data-a="pal" id="psFarb" aria-expanded="false" aria-controls="psPal"><i></i><em></em></button></div>'+
'</div><div class="ps-rw"><label class="ps-f ps-fw"><span>Lernfeld-Wörter</span><select id="psWort"><option value="aus">Kein Lernfeld</option><option value="alle">Alle Lernfelder gemischt</option>'+WLF.map(function(x){ return '<option value="'+x[0]+'">'+x[1]+'</option>'; }).join("")+'<option value="eigene">Eigene Wörter</option></select></label>'+
'<label class="ps-f ps-fw" hidden><span>Thema im Lernfeld</span><select id="psThema"></select></label>'+
'<label class="ps-f ps-fw"><span>Grammatik</span><select id="psGram"><option value="aus">Keine Grammatik</option><option value="alle">Alle Grammatikthemen gemischt</option><optgroup label="Bereiche">'+GCAT.map(function(x,i){ return '<option value="c:'+i+'">'+x.replace("&","&amp;")+'</option>'; }).join("")+'</optgroup>'+
GWG.BK.map(function(b,bi){ return '<optgroup label="'+b[0]+' ('+b[1]+')"><option value="b:'+bi+'">'+b[0]+': alle Themen gemischt</option>'+GWG.U.filter(function(u){ return u[0]>=b[2]&&u[0]<=b[3]; }).map(function(u){ return '<option value="u:'+u[0]+'">'+u[0]+' · '+u[1].replace(/&/g,"&amp;").replace(/</g,"&lt;")+'</option>'; }).join("")+'</optgroup>'; }).join("")+'</select></label>'+
'<button type="button" class="ps-b ps-ow" data-a="own" id="psOwnB" aria-expanded="false" aria-controls="psOwn">+ Eigene Wörter</button>'+
'<div class="ps-f ps-an" role="group" aria-label="Anzahl der Wörter im Bild"><span>Anzahl im Bild</span><div class="ps-st"><button type="button" class="ps-b" data-a="less" aria-label="Weniger Wörter" title="Weniger Wörter">'+I.minus+'</button><output id="psAnz"></output><button type="button" class="ps-b" data-a="more" aria-label="Mehr Wörter" title="Mehr Wörter">'+I.plus+'</button></div></div>'+
'<div class="ps-f ps-an" id="psTempo" role="group" aria-label="Tempo der Wörter"><span>Tempo der Wörter</span><div class="ps-st"><button type="button" class="ps-b" data-tempo="-1" aria-label="Wörter langsamer" title="Wörter langsamer (Taste L im Vollbild)">'+I.minus+'</button><output style="min-width:52px"></output><button type="button" class="ps-b" data-tempo="1" aria-label="Wörter schneller" title="Wörter schneller (Taste S im Vollbild)">'+I.plus+'</button></div></div>'+
'<button type="button" class="ps-b ps-ow" style="min-width:max-content" data-a="mix" id="psMix" title="Andere Wörter zeigen">'+I.dice+'<span>Neu mischen</span></button>'+
'</div><input type="file" id="psFile" accept="audio/*" multiple hidden aria-label="Audiodateien wählen"></div>';
GWTempo.bind($("#psTempo"));
var cv=$("canvas"),kS=$("#psKlang"),mS=$("#psMotiv"),vol=$("#psVol"),file=$("#psFile"),msg=$(".ps-msg"),playB=$("#psPlay");
kS.value=set.k; mS.value=set.m; vol.value=set.v;

/* ---------- Farben ---------- */
function rgb(h){ return [1,3,5].map(function(i){ return parseInt(h.substr(i,2),16); }); }
function ramp(cs){ var n=cs.length,a=new Float32Array(768); cs=cs.map(rgb); for(var i=0;i<256;i++){ var x=i/256*n,k=x|0,f=Math.max(0,Math.min(1,(x-k-.12)/.76)); f=f*f*(3-2*f); for(var j=0;j<3;j++) a[i*3+j]=cs[k][j]+(cs[(k+1)%n][j]-cs[k][j])*f; } return a; }
function grad(cs){ return "linear-gradient(90deg,"+cs.join(",")+")"; }
/* Farbmix: zufällige Farbtöne, abwechselnd dunkel, kräftig und hell */
function mixScheme(){
  function hex(h,s,l){ h=(h%360+360)%360; var a=s*Math.min(l,1-l); return "#"+[0,8,4].map(function(n){ var k=(n+h/30)%12; return ("0"+Math.round(255*(l-a*Math.max(-1,Math.min(k-3,9-k,1)))).toString(16)).slice(-2); }).join(""); }
  var h=Math.random()*360,st=[28,75,120,150,180][Math.random()*5|0],L=[.12,.45,.62,.86,.55,.3,.5],cs=L.map(function(l,i){ return hex(h+st*i+Math.random()*24,.65+Math.random()*.35,l); });
  return ["mix","Farbmix",hex(h,.5,.035),cs.join(" ")];
}
var mixS=null,pc=null,pt=null,pb=null,ptb=null,pbytes=new Uint8Array(768),shown=null,colHeld=0;
function byId(id){ return SCHEMES.filter(function(x){ return x[0]===id; })[0]||SCHEMES[0]; }
function useScheme(x,now){ shown=x; pt=ramp(x[3].split(" ")); ptb=rgb(x[2]).map(function(v){ return v/255; }); if(!pc||now){ pc=new Float32Array(pt); pb=ptb.slice(); } colHeld=0; farbUi(); }
function blend(dt){ var k=Math.min(1,dt*2.2),i; for(i=0;i<768;i++) pc[i]+=(pt[i]-pc[i])*k; for(i=0;i<3;i++) pb[i]+=(ptb[i]-pb[i])*k; }
function anyScheme(){ var o=SCHEMES.filter(function(x){ return x!==shown; }); return o[Math.random()*o.length|0]; }
var pal=$("#psPal"),farb=$("#psFarb");
$(".ps-pg").innerHTML='<button type="button" class="ps-sw" data-f="wechsel"><i style="background:'+grad(["#ff2b2b","#ffe92e","#2ee65c","#1fd3ff","#b32bff"])+'"></i>Automatischer Wechsel</button><button type="button" class="ps-sw" data-f="mix"><i style="background:'+grad(["#1b1b22","#6f6f7c","#1b1b22","#6f6f7c"])+'"></i>Neuer Farbmix (Zufall)</button>'+
 SCHEMES.map(function(x){ return '<button type="button" class="ps-sw" data-f="'+x[0]+'"><i style="background:'+grad(x[3].split(" "))+'"></i>'+x[1]+'</button>'; }).join("");
function farbUi(){
  farb.querySelector("i").style.background=grad(shown[3].split(" ")); farb.querySelector("em").textContent=set.f==="wechsel"?"Wechsel: "+shown[1]:shown[1];
  [].forEach.call(pal.querySelectorAll(".ps-sw"),function(b){ var id=b.getAttribute("data-f"); b.setAttribute("aria-pressed",id===set.f?"true":"false"); if(id==="mix"&&mixS) b.querySelector("i").style.background=grad(mixS[3].split(" ")); });
}
function pick0(id){ branch(); set.f=id; if(id==="mix") mixS=mixScheme(); useScheme(id==="mix"?mixS:id==="wechsel"?anyScheme():byId(id),!running); save(); if(!running) draw(); }
function palette(on){ if(on===!pal.hidden) return; if(on) ownPanel(false); if(on&&HK.close) HK.close(); if(on) root.style.setProperty("--ps-bh",$(".ps-bar").offsetHeight+"px"); pal.hidden=!on; farb.setAttribute("aria-expanded",on?"true":"false"); root.classList.toggle("ps-po",on);
  if(on){ var c=pal.querySelector('[aria-pressed="true"]'); if(c){ var g=$(".ps-pg"); g.scrollTop=c.offsetTop-g.clientHeight/2; c.focus({preventScroll:true}); } } else if(pal.contains(document.activeElement)||document.activeElement===document.body) farb.focus({preventScroll:true}); wake(); }

/* ---------- Bild ---------- */
var gl=null,maler=null,tex,ptex,ztex,spec=new Uint8Array(64),ready=false,dead=false,scale=1;
function setup(){
  if(ready||dead) return ready;
  try{ gl=cv.getContext("webgl",{alpha:false,antialias:false,powerPreference:"low-power"}); }catch(e){}
  if(!gl){ dead=true; root.classList.add("ps-nogl"); say("Dieser Browser kann die Animation leider nicht anzeigen (WebGL fehlt). Die Musik funktioniert trotzdem.",0); return false; }
  try{
    maler=MV.Maler(gl); maler.ok(0);
    function mk(wrap){ var x=gl.createTexture(); gl.bindTexture(gl.TEXTURE_2D,x); [[gl.TEXTURE_MIN_FILTER,gl.LINEAR],[gl.TEXTURE_MAG_FILTER,gl.LINEAR],[gl.TEXTURE_WRAP_S,wrap],[gl.TEXTURE_WRAP_T,gl.CLAMP_TO_EDGE]].forEach(function(o){ gl.texParameteri(gl.TEXTURE_2D,o[0],o[1]); }); return x; }
    gl.pixelStorei(gl.UNPACK_ALIGNMENT,1); tex=mk(gl.CLAMP_TO_EDGE); ptex=mk(gl.REPEAT);
    ztex=mk(gl.CLAMP_TO_EDGE); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGBA,1024,4096,0,gl.RGBA,gl.UNSIGNED_BYTE,new Uint8Array(1024*4096*4)); gl.generateMipmap(gl.TEXTURE_2D); gl.texParameteri(gl.TEXTURE_2D,gl.TEXTURE_MIN_FILTER,gl.LINEAR_MIPMAP_LINEAR); W=[]; inked=[];
    ready=true;
  }catch(e){ dead=true; root.classList.add("ps-nogl"); console.warn("Bildschirmschoner:",e); say("Die Animation konnte auf diesem Gerät nicht gestartet werden. Die Musik funktioniert trotzdem.",0); }
  return ready;
}
cv.addEventListener("webglcontextlost",function(e){ e.preventDefault(); ready=false; });
cv.addEventListener("webglcontextrestored",function(){ if(setup()){ if(rew) apply(pos); draw(); } });

/* ---------- Wörter im Bild ---------- */
var LIFE=9.5,FADEW=1.3,MAXW=12,burst=0,LEX=null,LEXT={},lexP=null,W=[],bag=[],obag=[],gap=0,asp=0,lastW="",qa=new Float32Array(48),ka=new Float32Array(48),ja=new Float32Array(12),wc=null;
var OKEY="psWords1",own=[]; try{ own=parseOwn(localStorage.getItem(OKEY)||""); }catch(e){}
function parseOwn(s){ var seen={}; return s.split(/[\n,;]+/).map(function(x){ return x.replace(/\s+/g," ").trim().slice(0,70); }).filter(function(x){ var k=x.toLowerCase(); if(!x||seen[k]) return false; return seen[k]=true; }).slice(0,500); }
function shuffle(a){ for(var i=a.length-1;i>0;i--){ var j=Math.random()*(i+1)|0,x=a[i]; a[i]=a[j]; a[j]=x; } return a; }
function loadLex(){ if(LEX||lexP) return; lexP=fetch("lexicon.json",{cache:"no-cache"}).then(function(r){ if(!r.ok) throw 0; return r.json(); }).then(function(d){
    LEX={}; d.lfs.forEach(function(l){ var seen={},o=LEX[l.id]=[],T=LEXT[l.id]=[]; l.cats.forEach(function(c){ T.push([c.c,c.t.map(function(x){ return x[0]; })]); c.t.forEach(function(x){ var k=x[0].toLowerCase(); if(!seen[k]){ seen[k]=1; o.push(x[0]); } }); }); }); themen(); resetWords();
  }).catch(function(){ lexP=null; say("Die Lernfeld-Wörter konnten nicht geladen werden. Bitte wähl das Lernfeld noch einmal.",6000); }); }
/* Zufall ohne Wiederholung: der Stapel wird gemischt und erst neu gemischt, wenn alle Wörter dran waren. */
function lexWord(){ if(!LEX) return ""; if(!bag.length){ if(set.w==="alle"){ var s={}; WLF.forEach(function(x){ (LEX[x[0]]||[]).forEach(function(y){ s[y.toLowerCase()]=y; }); }); bag=Object.keys(s).map(function(k){ return s[k]; }); } else bag=(thema()||LEX[set.w]||[]).slice(); shuffle(bag); } return bag.pop()||""; }
/* gewähltes Thema des Lernfelds (set.t = Name der Kategorie in lexicon.json; leer = alle) */
function thema(){ var x=set.t&&(LEXT[set.w]||[]).filter(function(c){ return c[0]===set.t; })[0]; return x?x[1]:null; }
function ownWord(){ if(!obag.length) obag=shuffle(own.slice()); return obag.pop()||""; }
/* Grammatik-Beispiele: "\u0001" + Beispiel + "\u0002" + Name der Gruppe (nur bei gemischter Auswahl, steht dann klein darunter) */
var GR=null,grP=null,gbag=[];
function loadGram(){ if(GR||grP) return; grP=fetch("grammar-words.json",{cache:"no-cache"}).then(function(r){ if(!r.ok) throw 0; return r.json(); }).then(function(d){ GR=d; resetWords(); })
  .catch(function(){ grP=null; say("Die Grammatik-Beispiele konnten nicht geladen werden. Bitte wähl das Thema noch einmal.",6000); }); }
function gramSets(){ var k=set.g.slice(0,1),n=+set.g.slice(2),o={}; function add(u){ (GR.t[u]||[]).forEach(function(x){ o[x]=1; }); }
  if(k==="c") return (GR.c[n]||[0,[]])[1]; if(k==="u") add(n); else if(k==="b"){ var b=GWG.BK[n]; if(b) for(var i=b[2];i<=b[3];i++) add(i); } else return Object.keys(GR.s); return Object.keys(o); }
function gramWord(){ if(!GR) return ""; if(!gbag.length){ var g=gramSets(),seen={}; g.forEach(function(k){ GR.s[k][1].forEach(function(x){ if(!seen[x]){ seen[x]=1; gbag.push("\u0001"+x+"\u0002"+(g.length>1?GR.s[k][0]:"")); } }); }); shuffle(gbag); } return gbag.pop()||""; }
function isLex(){ return set.w!=="aus"&&set.w!=="eigene"; }
function anyWord(){ var a=[]; if(set.wm&&isLex()&&own.length&&Math.random()<.4) return ownWord(); if(isLex()&&LEX) a.push(lexWord); if(set.w==="eigene"&&own.length) a.push(ownWord); if(set.g!=="aus"&&GR) a.push(gramWord); return a.length?pick(a)():""; }
function back(x){ (x.charAt(0)==="\u0001"?gbag:set.w==="eigene"||own.indexOf(x)>-1?obag:bag).push(x); }
function nextWord(){ for(var i=0;i<8;i++){ var x=anyWord(); if(!x) return ""; if(x!==lastW&&!W.some(function(w){ return w.x===x; })) return x; } return ""; }
function resetWords(){ gbag=[]; bag=[]; obag=[]; fresh(); }
/* alle Wörter im Bild ausblenden und zügig neue zeigen */
function bye(w){ if(w.p==="strasse") w.weg=true; else if(w.a<w.l-FADEW){ w.a=w.l-FADEW*Math.min(1,w.a/1.5); } }
function going(w){ return w.p==="strasse"?w.weg:w.a>=w.l-FADEW; }
function fresh(){ gap=0; burst=many(); W.forEach(bye); if(!running){ W=[]; still(); } }
/* "Neu mischen": Rest der Stapel neu mischen. Gezeigte Wörter kommen trotzdem erst wieder, wenn alle dran waren. */
function remix(){ if(!wordsOn()){ say("Wähl zuerst Lernfeld-Wörter, Grammatik oder eigene Wörter.",4500); return; } branch(); shuffle(bag); shuffle(obag); shuffle(gbag); fresh(); say("Neu gemischt",1500); }
function setN(d){ var a=many(),n=Math.max(1,Math.min(MAXW,a+d)); if(!wordsOn()) say("Wähl zuerst Lernfeld-Wörter, Grammatik oder eigene Wörter.",4500); else if(isFull()) say(n+(n===1?" Wort":" Wörter")+" im Bild",1500);
  if(n===a) return; branch(); set.n=n; save(); anz(); var on=W.filter(function(w){ return !going(w); }); if(!running){ W=[]; still(); return; }
  if(n>on.length){ gap=0; burst=n-on.length; } else { burst=0; on.sort(function(x,y){ return y.a/y.l-x.a/x.l; }).slice(0,on.length-n).forEach(bye); } }
function anz(){ var n=many(); $("#psAnz").textContent=n; $('[data-a="less"]').setAttribute("aria-disabled",n<=1); $('[data-a="more"]').setAttribute("aria-disabled",n>=MAXW); }
/* Ganze Sätze aus lexicon.json (dort ohne Satzzeichen) erscheinen im Bild groß geschrieben und mit Satzzeichen. Neuer Satz im Lexikon: hier ergänzen. Grammatik-Sätze stehen schon richtig in grammar-words.json */
var SATZ={"customer is always right":"The customer is always right."}; "You are on mute.|Thank you for waiting.|When did it start?|Has anything changed?|The customer is always right.|Do not roll your own crypto.|What went well?|What could be improved?|What would you do differently?|How did you secure it?|How did you test it?|Why did you choose this product?|We look forward to hearing from you.|It does not work.|It is not responding.|There is an error message.|I cannot log in.|The screen is black.|The printer is not working.|Have you tried restarting?|Let me check.|One moment, please.|I will get back to you.|Could you repeat that?|Could you speak more slowly?|What does this mean?|How do you say it in English?|I do not understand.|I am not sure.|That makes sense.|I agree.|I disagree.".split("|").forEach(function(x){ SATZ[x.replace(/[.,?]/g,"").toLowerCase()]=x; });
/* schreibt ein Wort in seine Zeile der Textur; liefert halbe Breite und Höhe der Schrift (Anteil der Zeilenbreite) */
function inkWord(slot,x){ inked[slot]=x;
  if(!wc){ wc=document.createElement("canvas"); wc.width=1024; wc.height=256; }
  var g=wc.getContext("2d",{willReadFrequently:true}),f=118,cap="",hot=[],gr=x.charAt(0)==="\u0001",ls,at0=[0],lh=1.06;
  if(gr){ var pz=x.slice(1).split("\u0002"),on=0,pl="",cold=false; cap=pz[1]; pz[0].split("").forEach(function(c){ if(c==="[") on=1; else if(c==="]") on=0; else { hot.push(on); if(!on&&/\S/.test(c)) cold=true; pl+=c; } }); x=pl; lh=1.16; if(!cold) hot=[]; ls=[x]; }
  else { if(own.indexOf(x)<0&&SATZ.hasOwnProperty(x.toLowerCase())) x=SATZ[x.toLowerCase()]; ls=x.split(/\s*=\s*/).filter(Boolean).slice(0,2); }
  function font(){ g.font="700 "+f+"px Outfit,system-ui,sans-serif"; } function wide(){ return Math.max.apply(null,ls.map(function(l){ return g.measureText(l).width; })); }
  font(); if(!ls.length) ls=[x];
  if(ls.length<2&&wide()>900&&x.indexOf(" ")>0){ var ps=x.split(" "),best=1e9; for(var i=1;i<ps.length;i++){ var a=ps.slice(0,i).join(" "),b=ps.slice(i).join(" "),m=Math.max(g.measureText(a).width,g.measureText(b).width); if(m<best){ best=m; ls=[a,b]; at0=[0,a.length+1]; } } }
  if(ls.length>1) f=cap?76:88; else if(cap) f=108; font(); var w=wide(); if(w>900){ f=Math.floor(f*900/w); font(); w=wide(); }
  var ch=cap?50:0,tall=ls.length*f*lh+ch,top=132-tall/2,un=[];
  ls.forEach(function(l,i){ var s0=-1,left=512-g.measureText(l).width/2; for(var j=0;j<=l.length;j++){ var h=j<l.length&&hot[at0[i]+j]; if(h&&s0<0) s0=j; if(!h&&s0>=0){ var u0=g.measureText(l.slice(0,s0)).width; un.push([left+u0,top+(i+.5)*f*lh+f*.44,g.measureText(l.slice(0,j)).width-u0,Math.max(5,f*.075)]); s0=-1; } } });
  g.globalCompositeOperation="source-over"; g.shadowBlur=0; g.fillStyle="#000"; g.fillRect(0,0,1024,256);
  g.globalCompositeOperation="lighter"; g.textAlign="center"; g.textBaseline="middle"; g.lineJoin="round";
  function each(fn,bar){ font(); ls.forEach(function(l,i){ fn(l,512,top+(i+.5)*f*lh); }); un.forEach(bar); if(cap){ g.font="600 38px Outfit,system-ui,sans-serif"; fn(cap,512,top+tall-ch/2+6); w=Math.max(w,g.measureText(cap).width); } }
  function sb(u){ g.strokeRect(u[0],u[1],u[2],u[3]); }
  g.strokeStyle="#00f"; g.shadowColor="#00f"; g.shadowBlur=34; g.lineWidth=20; each(function(l,a,b){ g.strokeText(l,a,b); },sb);
  g.strokeStyle="#0f0"; g.shadowColor="#0f0"; g.shadowBlur=12; g.lineWidth=15; each(function(l,a,b){ g.strokeText(l,a,b); },sb);
  g.shadowBlur=0; g.shadowColor="transparent"; g.fillStyle="#f00"; each(function(l,a,b){ g.fillText(l,a,b); },function(u){ g.fillRect(u[0],u[1],u[2],u[3]); });
  gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D,ztex); gl.texSubImage2D(gl.TEXTURE_2D,0,0,slot*256,gl.RGBA,gl.UNSIGNED_BYTE,wc); gl.generateMipmap(gl.TEXTURE_2D);
  return [w/2048+.02,tall/2048+.02];
}
/* Ort und Größe eines Worts zum Lebensanteil k (0 bis 1). Wege (Einstellung p in motive.js), P = Lesestelle (px, py), F = Fluchtpunkt (vx, vy):
   fahrt = taucht klein am Fluchtpunkt auf und kommt näher; sog = umgekehrt, in einer Spirale; abspann = steigt auf und wird kleiner;
   zug / zug2 = zieht nach links / rechts vorbei; steigen / fallen; kreis = Umlaufbahn; schweben = wiegt sich; stehen = bleibt am Platz; ohne Weg = Drift von (x0, y0) nach (x1, y1) */
function at(w,k){ var e=calm?.5:k,s=1,x,y,L=w.L;
  switch(w.p){
    case "strasse": return FA.ort(w);
    case "fahrt": s=calm?.7:.2*Math.pow(6.2,e); return {x:w.vx+(w.px-w.vx)*s,y:w.vy+(w.py-w.vy)*s,z:w.z*s,s:s};
    case "sog": s=calm?.8:1.02-.86*e*e; x=w.q+e*2.2; return {x:L[0]*w.rr*s*Math.cos(x),y:L[1]*w.rr*s*Math.sin(x),z:w.z*s,s:s};
    case "abspann": s=1.2-.72*e; return {x:w.px*s,y:-w.R[1]*.86+(w.vy+w.R[1]*.86)*Math.pow(e,.85)*.97,z:w.z*s,s:s};
    case "zug": case "zug2": x=(L[0]+w.h[0]*w.z*.45)*(1-2*e); return {x:w.p==="zug"?x:-x,y:w.py+.012*Math.sin(e*9+w.q),z:w.z,s:1};
    case "steigen": case "fallen": y=w.lo+(L[1]-w.lo)*(w.p==="steigen"?e:1-e); return {x:Math.max(-L[0],Math.min(L[0],w.px+.07*Math.sin(e*5+w.q))),y:y,z:w.z,s:1};
    case "kreis": x=w.q+e*1.5; return {x:L[0]*w.rr*Math.cos(x),y:L[1]*w.rr*Math.sin(x),z:w.z*(1-.12*Math.sin(x)),s:1};
    case "schweben": return {x:Math.max(-L[0],Math.min(L[0],w.px+(e-.5)*.22*w.di)),y:Math.max(w.lo,Math.min(L[1],w.py+.022*Math.sin(e*8+w.q))),z:w.z,s:1};
    case "stehen": return {x:w.px,y:w.py,z:w.z,s:1};
  }
  return {x:w.x0+(w.x1-w.x0)*e,y:w.y0+(w.y1-w.y0)*e,z:w.z*(w.g0+(w.g1-w.g0)*e),s:1}; }
function room(){ var m=Math.min(cv.width,cv.height)||1; return [cv.width/m,cv.height/m]; }
/* Oberkante für Wörter: oberer Bildrand */
function topAt(x,R){ return R[1]; }
/* Bewegung passend zum Motiv: Tunnel und Sterne kommen näher, Kaleidoskop und Blume kreisen, Farben und Wellen treiben */
/* auto(i): Motiv mit eigenem Auto; die Wörter stehen dort als Schilder am Straßenrand (nachtfahrt.js) */
function auto(i){ return !!(FA&&MO[i].auto); }
function spawn(age,l){ l=l||LIFE;
  if(!ready) return false; var pl=null; if(auto(nxt)&&!(pl=FA.platz(W,many()))) return false; var used={},slot=0,x=nextWord(); if(!x) return false; W.forEach(function(w){ used[w.s]=1; }); while(used[slot]) slot++; if(slot>=MAXW) return false;
  var mo=MO[nxt],pw=mo.p&&mo.p!=="treiben"?mo.p:"",ra=MV.RAND[mo.w]||[0,0],bh=inkWord(slot,x),h=[bh[0]+ra[0],bh[1]+ra[1]],R=room(),kl=Math.max(.62,Math.min(1.12,Math.sqrt((small()?4:6)/many()))),best=null,bs=-1,sc=nxt,off=GWTempo.v()<1?[0,-.7,.8]:[0],lift=HK.floor?HK.floor():0,n; lastW=x; /* lift: unterer Teil des Bilds, den die Umgebung braucht */
  if(pl){ W.push(FA.schild({s:slot,x:x,h:h,b:bh,R:R},pl)); if(age) W[W.length-1].f=1; return true; }
  for(n=0;n<70;n++){
    var z=(R[0]<1.2?1.75:1.85)*(x.length>24?1+Math.random()*.25:.86+Math.random()*.4)*(n>55?.6:n>35?.78:1)*kl*(mo.s||1)*(pw==="fahrt"?1.3:1),g=sc===1||sc===4?[.7,1.1]:[.95,1.05]; z=Math.min(z,(R[0]-.05)/(h[0]*g[1])*.98);
    var lx=Math.max(0,R[0]-h[0]*z*g[1]-.03)+(pw==="fahrt"?h[0]*z*.55:0),ly=Math.max(0,R[1]-h[1]*z*g[1]-.06),lb=Math.min(ly,Math.max(-ly+Math.min(ly*1.6,2*R[1]*lift),mo.z?-R[1]+R[1]*(mo.z[0]+1)+h[1]*z:-9)),lt=ly; if(mo.z&&mo.z[1]<1) lt=Math.max(lb,Math.min(ly,R[1]*mo.z[1]-h[1]*z)); ly=lt; var px=(Math.random()*2-1)*lx,py=lb+Math.random()*(ly-lb),c={s:slot,x:x,h:h,b:bh,p:pw,R:R,z:z,g0:g[0],g1:g[1],a:age||0,l:l,r:(Math.random()-.5)*.14,x1:px,y1:py};
    if(pw){ c.px=px; c.py=py; c.L=[lx,ly]; c.lo=lb; c.q=Math.random()*6.28; c.di=Math.random()<.5?-1:1; c.rr=.55+Math.random()*.45; c.vx=mo.v?mo.v[0]/.86:0; c.vy=mo.v?mo.v[1]/.86:0; if(mo.w!=="muster"&&mo.w!=="sterne"&&mo.w!=="gold") c.r*=/schild|led|flap|strahl|spiegel|strick|banner/.test(mo.w)?0:.5;
      if(pw==="fahrt"){ /* an der Straße vorbei, nicht mitten ins Auto */ if(mo.k?Math.abs(px-c.vx)<Math.min(lx*.45,h[0]*z*.8):Math.abs(px-c.vx)<lx*.25&&Math.abs(py-c.vy)<ly*.45) continue; }
      if(pw==="abspann"){ c.px=0; c.r=0; } if(pw==="kreis"||pw==="sog") c.L[1]=Math.max(0,Math.min(ly,-lb)); }
    else if(sc===1||sc===4){ c.x0=px*.55; c.y0=py*.55; } else if(sc===0||sc===3){ var q=(Math.random()<.5?-1:1)*.22; c.x0=px*Math.cos(q)-py*Math.sin(q); c.y0=px*Math.sin(q)+py*Math.cos(q); } else { c.x0=px+(Math.random()-.5)*.5; c.y0=py+(Math.random()-.5)*.25; }
    if(!pw){ c.x0=Math.max(-lx,Math.min(lx,c.x0)); c.y0=Math.max(lb,Math.min(ly,c.y0));
    var hw=h[0]*z*g[1],hh=h[1]*z*g[1]+.05; c.y0=Math.min(c.y0,topAt(Math.abs(c.x0)+hw,R)-hh); c.y1=Math.min(c.y1,topAt(Math.abs(c.x1)+hw,R)-hh); if(Math.min(c.y0,c.y1)<lb-.02) continue; }
    var d=9; W.forEach(function(w){ for(var i=0;i<5;i++){ var tt=i/4*(w.l-w.a),A=at(w,(w.a+tt)/w.l); if(pw==="fahrt"&&w.p===pw&&(c.a+tt)/l<.3) continue; /* weit weg: Schilder dürfen sich noch verdecken */ off.forEach(function(k){ /* langsam: Wörter altern beim Blenden schneller als im Stand */ var b=at(c,Math.max(0,Math.min(1,(c.a+tt+k)/l))); d=Math.min(d,Math.max(Math.abs(A.x-b.x)-w.h[0]*A.z-h[0]*b.z,Math.abs(A.y-b.y)-w.h[1]*A.z-h[1]*b.z)); }); } });
    if(d>bs){ bs=d; best=c; } if(d>.25) break;
  }
  if(!best||bs<.015){ back(x); return false; }
  W.push(best); return true;
}
function wordsOn(){ return isLex()||(set.w==="eigene"&&own.length>0)||set.g!=="aus"; }
function small(){ var w=cv.clientWidth,h=cv.clientHeight,m=Math.min(w,h); return m>0&&w*h/m/m<1.6; }
/* gewählte Anzahl (set.n); ohne Wahl immer 2 */
function many(){ return set.n||2; }
/* Deckkraft eines Worts: ein- und ausblenden */
function alpha(w){ return w.p==="strasse"?w.f:Math.max(0,Math.min(1,w.a/1.5,(w.l-w.a)/FADEW)); }
function live(dt){
  var tv=GWTempo.v(); W.forEach(function(w){ if(w.p==="strasse"){ w.a+=FA.dx(); w.f=Math.max(0,Math.min(1,w.f+dt*(w.weg?-1.6:1.1))); } else w.a+=dt*GWTempo.rate(alpha(w)); }); W=W.filter(function(w){ return w.a<w.l&&!(w.weg&&w.f<=0); });
  var R=room(),q=R[0]/R[1]; if(asp&&Math.abs(q/asp-1)>.08){ W=[]; gap=0; } asp=q;
  if(!wordsOn()) return; if(auto(nxt)){ for(var i=0;i<MAXW&&spawn();i++); burst=0; return; } gap-=dt*(burst>0||W.length<2?Math.max(1,tv):tv); if(gap<=0) { var m=many(),c=W.filter(function(w){ return !going(w); }).length;
    if(c<m&&spawn(0,burst>0?LIFE*(.6+Math.random()*.8):LIFE)){ if(burst>0) burst--; gap=burst>0?.14:c<2?.7:LIFE/m*(.45+Math.random()*.45); } else { gap=.3; if(c>=m) burst=0; } }
}
/* Standbild (Pause): ein paar Wörter fest zeigen */
function still(){ if(!ready||page.hidden) return; size(); if(!rew&&wordsOn()&&!W.length) for(var i=0,m=many();i<m*4&&W.length<m;i++) spawn(LIFE*(.16+W.length/m*.56)); draw(); }
function putWords(){
  for(var i=0;i<MAXW;i++){ ka[i*4]=0; ja[i]=i; qa[i*4]=9; qa[i*4+1]=9; qa[i*4+2]=1; qa[i*4+3]=0; }
  var rm=room();
  /* Schilder am Straßenrand: ferne zuerst, nahe darüber */
  if(W.some(function(w){ return w.p==="strasse"; })) W.sort(function(x,y){ return (y.p==="strasse"?FA.ferne(y):99)-(x.p==="strasse"?FA.ferne(x):99); });
  W.forEach(function(w,n){ var p=at(w,w.a/w.l),o=n*4,fx=rm[0]/w.R[0],fy=rm[1]/w.R[1];
    ja[n]=w.s; if(w.p!=="strasse"&&Math.abs(fx-1)+Math.abs(fy-1)>.02){ var m=Math.min(fx,fy,1); p.x*=fx; p.y*=fy; p.z*=m; p.y=Math.min(p.y,topAt(Math.abs(p.x)+w.h[0]*p.z,rm)-w.h[1]*p.z-.05); } /* Bildformat hat sich seit der Aufnahme geändert */ qa[o]=p.x; qa[o+1]=p.y; qa[o+2]=p.z; qa[o+3]=w.r*(calm?0:Math.cos(w.a*.35)); ka[o]=alpha(w); ka[o+1]=w.b[0]; ka[o+2]=w.b[1]; ka[o+3]=p.s; });
  gl.activeTexture(gl.TEXTURE2); gl.bindTexture(gl.TEXTURE_2D,ztex);
}

var t=20+Math.random()*200,hue=Math.random(),cur=0,nxt=0,mix=0,held=0,lev=[.3,.3,.3],running=false,raf=0,last=0,slow=0,smooth=new Float32Array(64),fd=null;
cur=MV.wechsel(set.m)?(startM>-1?startM:stapel(set.m,-1)):+set.m; nxt=cur;
function size(){
  var w=cv.clientWidth,h=cv.clientHeight; if(!w||!h) return;
  var d=Math.min(window.devicePixelRatio||1,1.5),px=w*h*d*d,max=1500000; if(px>max) d*=Math.sqrt(max/px);
  d*=scale; w=Math.max(2,Math.round(w*d)); h=Math.max(2,Math.round(h*d));
  if(cv.width!==w||cv.height!==h){ cv.width=w; cv.height=h; }
}
/* Pegel werden stark geglättet: die Musik verformt die Muster, erzeugt aber keine Lichtblitze. */
function listen(dt){
  var i,real=an&&set.k!=="ohne"&&running;
  if(real){ if(!fd) fd=new Uint8Array(an.frequencyBinCount); an.getByteFrequencyData(fd); }
  for(i=0;i<64;i++){
    var v; if(real){ var b=Math.floor(1+Math.pow(i/63,2)*(fd.length*.42)); v=Math.min(1,fd[b]/255*(1+i/90)); }
    else v=.38+.24*Math.sin(t*.9+i*.35)*Math.sin(t*.37+i*.11);
    smooth[i]+=(v-smooth[i])*Math.min(1,dt*(v>smooth[i]?7:2.6)); spec[i]=Math.max(0,Math.min(255,smooth[i]*255));
  }
  [[0,10],[10,34],[34,64]].forEach(function(g,k){ var s=0; for(var j=g[0];j<g[1];j++) s+=smooth[j]; s/=g[1]-g[0]; lev[k]+=(s-lev[k])*Math.min(1,dt*4); });
}
function draw(){
  if(!ready) return; size(); gl.viewport(0,0,cv.width,cv.height);
  for(var i=0;i<768;i++) pbytes[i]=pc[i]+.5;
  gl.activeTexture(gl.TEXTURE1); gl.bindTexture(gl.TEXTURE_2D,ptex); gl.texImage2D(gl.TEXTURE_2D,0,gl.RGB,256,1,0,gl.RGB,gl.UNSIGNED_BYTE,pbytes);
  gl.activeTexture(gl.TEXTURE0); gl.bindTexture(gl.TEXTURE_2D,tex); gl.texImage2D(gl.TEXTURE_2D,0,gl.LUMINANCE,64,1,0,gl.LUMINANCE,gl.UNSIGNED_BYTE,spec);
  putWords();
  maler.male(cur,nxt,mix*mix*(3-2*mix),function(l){ gl.uniform1i(l.S,0); gl.uniform1i(l.P,1); gl.uniform1i(l.Z,2); gl.uniform3f(l.G,pb[0],pb[1],pb[2]); gl.uniform2f(l.R,cv.width,cv.height); gl.uniform1f(l.T,t); gl.uniform1f(l.B,lev[0]); gl.uniform1f(l.M,lev[1]); gl.uniform1f(l.H,lev[2]); gl.uniform1f(l.U,hue);
    gl.uniform1i(l.N,W.length); gl.uniform1f(l.V,calm?0:1); gl.uniform4fv(l.Q,qa); gl.uniform4fv(l.K,ka); gl.uniform1fv(l.aJ,ja); if(FA&&l.aE) FA.setze(gl,l); });
  if(FA) FA.ui(auto(nxt!==cur&&mix>.5?nxt:cur),0);
}
function frame(now){ if(!calm&&!isFull()) glow();
  raf=requestAnimationFrame(frame);
  var raw=(now-last)/1000,dt=Math.min(.1,raw); last=now;
  if(raw<.5){ slow=slow*.95+raw*.05; if(slow>.034&&scale>.4){ scale*=.85; slow=.02; } }
  if(rew||scrub){ if(rew&&!scrub){ pos+=dt; if(pos>=clock) seek(clock); else apply(pos); } draw(); if(FA) FA.ui(auto(cur),dt); if(HK.frame) HK.frame(dt); tlUi(); return; }
  t+=dt*(calm?.3:1)*(.75+.5*lev[0]); hue+=dt*.004;
  if(nxt!==cur){ if(mix>0||maler.da(nxt)) mix+=dt/FADE; if(mix>=1){ schaerfe[cur]=scale; cur=nxt; mix=0; held=0; scale=schaerfe[cur]||1; slow=.02; } }
  else if(MV.wechsel(set.m)){ held+=dt; if(held>CHANGE) go(other()); }
  if(set.f==="wechsel"){ colHeld+=dt; if(colHeld>CHANGE*1.3) useScheme(anyScheme()); }
  if(FA&&(auto(cur)||auto(nxt))){ FA.step(dt); if(FA.selbst()) held=0; } blend(dt); listen(dt); size(); live(dt); draw(); if(FA) FA.ui(auto(nxt!==cur&&mix>.5?nxt:cur),dt); if(HK.frame) HK.frame(dt);
  clock+=dt; if(!TL.length||clock-TL[TL.length-1].s>=.2) snap(); tlUi();
}
function other(){ return stapel(set.m,nxt); }
function go(i){ if(i===nxt) return; if(nxt!==cur&&mix>.5) cur=nxt; nxt=i; mix=0; if(ready) maler.vor(i); if(!running){ cur=i; if(!W.length||rew) draw(); else { W=[]; still(); } } else if(wordsOn()) fresh(); }

/* ---------- Zurückspulen ----------
   Kein Video: 5-mal pro Sekunde wird der Zustand des Bilds gemerkt (TL, höchstens KEEP Sekunden) und beim Zurückspulen neu gezeichnet.
   clock = neuestes Bild, pos = gezeigte Stelle, rew = es wird eine frühere Stelle gezeigt. Wer dort Motiv, Farben oder Wörter ändert, macht ab dort weiter (branch). */
var KEEP=3600,TL=[],clock=0,pos=0,rew=false,scrub=false,dirty=false,inked=[],zeit=$("#psZeit"),zt=$(".ps-tt"),zl="";
function snap(){
  var l=TL[TL.length-1],p=new Uint8Array(768),same=!!l,i; for(i=0;i<768;i++){ p[i]=pc[i]+.5; if(same&&p[i]!==l.p[i]) same=false; }
  var o={s:clock,t:t,hue:hue,cur:cur,nxt:nxt,mix:mix,held:held,ch:colHeld,gap:gap,lev:lev.slice(),sp:new Uint8Array(spec),p:same?l.p:p,pb:pb.slice(),pt:pt,ptb:ptb,sh:shown,au:FA?FA.snap():null,w:W.map(function(w){ return [w,w.a,w.f]; }),k:set.k,n:step,fl:files,fi:fi,ft:el?el.currentTime:0};
  if(l&&l.s===clock) TL[TL.length-1]=o; else TL.push(o); while(TL[0].s<clock-KEEP) TL.shift();
}
function idx(p){ var a=0,b=TL.length-1; while(a<b){ var m=(a+b+1)>>1; if(TL[m].s<=p) a=m; else b=m-1; } return a; }
function apply(p){
  var i=idx(p),a=TL[i],b=TL[i+1]||a,d=Math.max(0,p-a.s),f=b===a?0:Math.min(1,d/(b.s-a.s)),j; function li(x,y){ return x+(y-x)*f; }
  t=li(a.t,b.t); hue=li(a.hue,b.hue); cur=a.cur; nxt=a.nxt; mix=cur!==nxt?Math.min(1,a.mix+d/FADE):0; held=a.held+d; colHeld=a.ch+d; gap=a.gap;
  for(j=0;j<3;j++){ lev[j]=li(a.lev[j],b.lev[j]); pb[j]=li(a.pb[j],b.pb[j]); } for(j=0;j<64;j++){ spec[j]=li(a.sp[j],b.sp[j]); smooth[j]=spec[j]/255; } for(j=0;j<768;j++) pc[j]=li(a.p[j],b.p[j]);
  pt=a.pt; ptb=a.ptb; if(shown!==a.sh){ shown=a.sh; farbUi(); }
  if(FA) FA.apply(a.au,b.au,f);
  W=[]; a.w.forEach(function(x){ var q=b.w.filter(function(y){ return y[0]===x[0]; })[0],sr=x[0].p==="strasse",g=q?li(x[1],q[1]):x[1]+(sr?0:d*GWTempo.v()); if(g<x[0].l){ x[0].a=g; if(sr) x[0].f=q?li(x[2],q[2]):x[2]; W.push(x[0]); if(ready&&inked[x[0].s]!==x[0].x) inkWord(x[0].s,x[0].x); } });
}
function seek(v){ if(!TL.length) return; if(!rew) snap(); dirty=true; pos=Math.max(TL[0].s,Math.min(clock,v)); rew=pos<clock-.05; if(!rew) pos=clock; apply(pos); if(!running) draw(); tlUi(); }
/* Musik an die gezeigte Stelle setzen (gleiche Musikwahl vorausgesetzt) */
function musicAt(){ dirty=false; var a=TL[idx(rew?pos:clock)]; if(!a||a.k!==set.k) return; if(set.k==="datei"){ if(a.fl===files&&el){ if(a.fi!==fi){ fi=a.fi; el._u=null; } el._at=a.ft; } } else { step=a.n; stepK=a.k; } }
function jump(v){ var r=rew; if(!TL.length||(!r&&v>=clock)) return; seek(v); if(running){ musicAt(); sound(); } wake(); }
function branch(){
  if(!rew) return; TL.length=idx(pos)+1; clock=pos; rew=false; snap(); tlUi();
  if(!MV.wechsel(set.m)){ set.m=String(nxt); mS.value=set.m; } if(set.f!=="wechsel"){ set.f=shown[0]; if(set.f==="mix") mixS=shown; } save(); farbUi();
}
function mmss(x){ x=Math.floor(x+.05); return Math.floor(x/60)+":"+("0"+x%60).slice(-2); }
function tlUi(){
  var n=TL.length,v=rew?pos:clock,s=n?(rew?mmss(pos)+" / ":"")+mmss(clock):"0:00",k=s+rew+!n; if(n){ zeit.min=TL[0].s; zeit.max=Math.max(clock,TL[0].s+.1); if(!scrub) zeit.value=v; }
  zeit.style.setProperty("--p",n&&clock>TL[0].s?((v-TL[0].s)/(clock-TL[0].s)*100).toFixed(2)+"%":"100%");
  if(k===zl) return; zl=k; zt.textContent=s; zeit.setAttribute("aria-valuetext",s); zeit.disabled=!n; $("[data-a=back]").disabled=!n; $("[data-a=fwd]").disabled=$("[data-a=jetzt]").disabled=!rew;
}
zeit.addEventListener("input",function(){ scrub=true; seek(+zeit.value>=clock-.2?clock:+zeit.value); wake(); });
zeit.addEventListener("change",function(){ scrub=false; if(running){ musicAt(); sound(); } tlUi(); });
zeit.addEventListener("keydown",function(e){ var d={ArrowLeft:-5,ArrowDown:-5,ArrowRight:5,ArrowUp:5}[e.key]; if(d){ e.preventDefault(); jump((rew?pos:clock)+d); } });

/* ---------- Musik ---------- */
var ac=null,an=null,vg=null,bus=null,rev=null,del=null,grp=null,timer=0,step=0,stepK="",when=0,seed=Math.random()*1e9|0,rs=1,el=null,elSrc=null,files=[],fi=0;
/* c = Akkorde (MIDI), s = Töne für Melodie, bpm = Viertel pro Minute */
var MOODS={
 traum:{bpm:58,bars:2,c:[[50,57,61,66,69],[47,54,62,66,69],[43,55,59,62,66],[45,57,59,64,69]],s:[69,71,74,76,78,81,83]},
 lofi:{bpm:74,bars:1,c:[[48,55,59,64,67],[45,55,60,64,67],[41,57,60,64,67],[43,53,59,62,69]],s:[67,69,72,74,76,79]},
 nacht:{bpm:96,bars:2,c:[[45,57,60,64,71],[41,57,60,65,69],[48,55,60,64,67],[43,55,59,62,69]],s:[69,72,74,76,79,81]},
 disco:{bpm:114,bars:1,c:[[45,57,60,64,67],[50,57,60,65,69],[43,55,59,62,65],[48,55,59,64,67]],s:[69,72,74,76,79]},
 jazz:{bpm:104,bars:1,c:[[50,57,60,65,69],[43,53,59,62,69],[48,55,59,64,71],[45,55,61,64,70]],s:[67,69,71,72,74,76,79]},
 chip:{bpm:124,bars:1,c:[[48,60,64,67,72],[45,57,60,64,69],[41,57,60,65,69],[43,55,59,62,67]],s:[72,74,76,79,81,84]}
};
function hz(m){ return 440*Math.pow(2,(m-69)/12); }
function audio(){
  if(ac) return true; var AC=window.AudioContext||window.webkitAudioContext; if(!AC) return false;
  try{ ac=new AC(); }catch(e){ return false; }
  bus=ac.createGain(); an=ac.createAnalyser(); an.fftSize=1024; an.smoothingTimeConstant=.6; an.minDecibels=-85; an.maxDecibels=-18;
  vg=ac.createGain(); vg.gain.value=0; var lim=ac.createDynamicsCompressor(); lim.threshold.value=-14; lim.ratio.value=8;
  bus.connect(an); bus.connect(lim); lim.connect(vg); vg.connect(ac.destination);
  rev=ac.createConvolver(); var n=ac.sampleRate*3.2|0,ir=ac.createBuffer(2,n,ac.sampleRate); for(var c=0;c<2;c++){ var d=ir.getChannelData(c),lp=0; for(var i=0;i<n;i++){ lp+=((Math.random()*2-1)-lp)*.35; d[i]=lp*Math.pow(1-i/n,2.6); } } rev.buffer=ir; var rg=ac.createGain(); rg.gain.value=.8; rev.connect(rg); rg.connect(bus);
  del=ac.createDelay(1.5); var fb=ac.createGain(); fb.gain.value=.38; del.connect(fb); fb.connect(del); var dg=ac.createGain(); dg.gain.value=.4; del.connect(dg); dg.connect(bus); dg.connect(rev);
  return true;
}
function setVol(){ if(ac){ var v=set.v/100; vg.gain.cancelScheduledValues(ac.currentTime); vg.gain.setTargetAtTime(running&&!set.s&&set.k!=="ohne"?v*v*1.1:0,ac.currentTime,.18); } }
function voice(f,at,len,type,g,o){
  o=o||{}; var a=o.a||.01,r=o.r||.3,e=ac.createGain(),fl=ac.createBiquadFilter(),end=at+len+r;
  fl.type="lowpass"; fl.frequency.setValueAtTime(o.cut||2000,at); if(o.cut2) fl.frequency.linearRampToValueAtTime(o.cut2,at+len);
  e.gain.setValueAtTime(0,at); e.gain.linearRampToValueAtTime(g,at+a); if(o.pluck) e.gain.exponentialRampToValueAtTime(.0008,end); else { e.gain.setValueAtTime(g,at+Math.max(a,len)); e.gain.linearRampToValueAtTime(0,end); }
  (o.det||[0]).forEach(function(d){ var s=ac.createOscillator(); s.type=type; s.frequency.value=f; s.detune.value=d; s.connect(fl); s.start(at); s.stop(end+.05); });
  fl.connect(e); e.connect(grp.dry); if(o.rev){ e.connect(grp.rev); } if(o.del){ e.connect(grp.del); }
}
var nb=null;
function noise(at,len,g,type,f){ if(!nb){ nb=ac.createBuffer(1,ac.sampleRate,ac.sampleRate); var d=nb.getChannelData(0); for(var i=0;i<d.length;i++) d[i]=Math.random()*2-1; }
  var s=ac.createBufferSource(),fl=ac.createBiquadFilter(),e=ac.createGain(); s.buffer=nb; fl.type=type; fl.frequency.value=f; e.gain.setValueAtTime(g,at); e.gain.exponentialRampToValueAtTime(.0005,at+len); s.connect(fl); fl.connect(e); e.connect(grp.dry); s.start(at,Math.random()*.5,len+.05); }
function kick(at,g){ var s=ac.createOscillator(),e=ac.createGain(); s.frequency.setValueAtTime(110,at); s.frequency.exponentialRampToValueAtTime(42,at+.13); e.gain.setValueAtTime(g,at); e.gain.exponentialRampToValueAtTime(.001,at+.38); s.connect(e); e.connect(grp.dry); s.start(at); s.stop(at+.42); }
function pick(a){ return a[Math.random()*a.length|0]; }
/* Zufall je Schritt festgelegt: nach dem Zurückspulen klingt dieselbe Stelle wieder gleich */
function rnd(){ rs=rs+0x6D2B79F5|0; var x=Math.imul(rs^rs>>>15,1|rs); x=x+Math.imul(x^x>>>7,61|x)^x; return ((x^x>>>14)>>>0)/4294967296; }
function rpick(a){ return a[rnd()*a.length|0]; }
function tick(k,n,at,d){
  rs=seed+Math.imul(n+1,2654435761)|0;
  var m=MOODS[k],span=16*m.bars,q=n%16,c=m.c[Math.floor(n/span)%m.c.length],len=span*d,first=n%span===0;
  if(k==="traum"){
    if(first){ c.slice(1).forEach(function(x){ voice(hz(x),at,len*.8,"sawtooth",.028,{a:2.4,r:3,cut:420,cut2:1150,det:[-7,6],rev:1}); }); voice(hz(c[0]-12),at,len*.85,"sine",.2,{a:1.2,r:2}); }
    if(q%4===0&&rnd()<.5) voice(hz(rpick(m.s)),at,.1,"sine",.1,{r:2.4,pluck:1,cut:4000,rev:1,del:1});
    if(q%8===6&&rnd()<.35) voice(hz(rpick(m.s)+12),at,.1,"triangle",.035,{r:2,pluck:1,rev:1,del:1});
  }else if(k==="lofi"){
    var sw=q%2?d*.28:0; at+=sw;
    if(first||(q===10&&rnd()<.6)) c.slice(1).forEach(function(x,i){ voice(hz(x),at+i*.012,.2,"triangle",first?.075:.045,{r:2.2,pluck:1,cut:1500,det:[-4,4],rev:1}); });
    if(q===0||q===7||q===10) voice(hz(c[0]-12),at,d*2.4,"triangle",.24,{a:.015,r:.15,cut:380});
    if(q===0||q===10) kick(at,.5); if(q===4||q===12){ noise(at,.17,.13,"bandpass",1700); }
    if(q%2===0) noise(at,.04,q%4===2?.055:.03,"highpass",7500);
    if(q%4===2&&rnd()<.4) voice(hz(rpick(m.s)),at,.1,"sine",.085,{r:1.1,pluck:1,rev:1,del:1});
  }else if(k==="disco"){
    if(q%4===0) kick(at,.46); if(q%4===2) noise(at,.12,.05,"highpass",7000); else if(q%2===1) noise(at,.03,.018,"highpass",8500); if(q===4||q===12) noise(at,.16,.1,"bandpass",1600);
    if(q%2===0) voice(hz(c[0]-12+(q%4===2?12:0)),at,d*1.1,"sawtooth",.1,{r:.09,cut:700});
    if(first) c.slice(1).forEach(function(x){ voice(hz(x+12),at,len*.75,"sawtooth",.013,{a:.25,r:.6,cut:2200,det:[-8,8],rev:1}); });
    if(q===3||q===6||(q===11&&rnd()<.6)||(q===14&&rnd()<.4)) c.slice(1).forEach(function(x){ voice(hz(x),at,.05,"square",.022,{r:.13,pluck:1,cut:2600}); });
    if(q%4===2&&rnd()<.3) voice(hz(rpick(m.s)+12),at,.06,"triangle",.05,{r:.6,pluck:1,rev:1,del:1});
  }else if(k==="jazz"){
    if(q%4===2) at+=d*.62; else if(q%2===1) return; /* Swing in Achteln */
    var gg=[c[0],c[2]-12,c[3]-12,c[0]+(rnd()<.5?-1:2)]; if(q%4===0) voice(hz(gg[q/4]-(gg[q/4]>50?12:0)),at,d*2.6,"triangle",.25,{a:.012,r:.2,cut:520});
    if(q%4===0||q===6||q===14) noise(at,q%8===4?.1:.16,q%4?.016:.026,"highpass",6500); if(q===4||q===12) noise(at,.13,.035,"bandpass",2600);
    if((q===0&&rnd()<.5)||(q===6&&rnd()<.75)||(q===10&&rnd()<.25)) c.slice(1).forEach(function(x,i){ voice(hz(x),at+i*.006,.12,"triangle",.05,{r:1,pluck:1,cut:1700,rev:1}); });
    if(rnd()<(q%8===0?.35:.42)) voice(hz(rpick(m.s)),at,.08,"sine",.085,{r:1.3,pluck:1,rev:1});
  }else if(k==="chip"){
    voice(hz(c[1+[0,1,2,3,2,1][n%6]]+12),at,d*.35,"square",.02,{r:.05,cut:5000}); if(q%2===0) voice(hz(c[0]-(q%8===6?0:12)),at,d*.9,"triangle",.2,{r:.05,cut:1800});
    if(q===0||q===8||q===10) kick(at,.34); if(q===4||q===12) noise(at,.1,.07,"highpass",2500); if(q%4===2) noise(at,.03,.025,"highpass",8000);
    if(q%2===0&&rnd()<.55) voice(hz(rpick(m.s)),at,d*(rnd()<.4?2.6:1.2),"square",.03,{r:.08,cut:3800,del:1});
  }else{
    if(first) c.slice(1).forEach(function(x){ voice(hz(x),at,len*.9,"sawtooth",.022,{a:1,r:1.2,cut:600,cut2:1700,det:[-9,8],rev:1}); });
    if(q%2===0) voice(hz(c[0]-12),at,d*1.3,"sawtooth",.11,{r:.1,cut:q%8===0?620:360});
    var ar=[1,2,3,4,3,2]; voice(hz(c[ar[n%6]]+12),at,.05,"square",.022,{r:.35,pluck:1,cut:1300+900*Math.sin(n/40),del:1,rev:1});
    if(q%8===0) kick(at,.42); if(q===4||q===12) noise(at,.22,.07,"bandpass",1500);
    if(q===0&&rnd()<.55) voice(hz(rpick(m.s)),at,d*5,"sawtooth",.035,{a:.08,r:1.4,cut:1600,det:[-5,5],rev:1,del:1});
  }
}
function endGroup(){
  clearInterval(timer); timer=0; if(!grp) return; var g=grp; grp=null;
  [g.dry,g.rev,g.del].forEach(function(x){ x.gain.setTargetAtTime(0,ac.currentTime,.25); }); setTimeout(function(){ [g.dry,g.rev,g.del].forEach(function(x){ x.disconnect(); }); },1600);
}
function beginGroup(){
  endGroup(); var k=set.k; if(!MOODS[k]) return;
  grp={dry:ac.createGain(),rev:ac.createGain(),del:ac.createGain()}; grp.dry.connect(bus); grp.rev.connect(rev); grp.del.connect(del);
  var d=60/MOODS[k].bpm/4; del.delayTime.setTargetAtTime(Math.min(1.4,d*3),ac.currentTime,.05); var sp=16*MOODS[k].bars; step=stepK===k?Math.floor(step/sp)*sp:0; stepK=k; when=ac.currentTime+.12;
  function fill(){ if(ac.state!=="running") return; if(when<ac.currentTime) when=ac.currentTime+.05; while(when<ac.currentTime+(document.hidden?2.5:.6)){ tick(k,step++,when,d); when+=d; } }
  timer=setInterval(fill,120); fill();
}
function playFile(){
  if(!files.length) return;
  if(!el){ el=new Audio(); elSrc=ac.createMediaElementSource(el); elSrc.connect(bus); el.addEventListener("ended",function(){ fi=(fi+1)%files.length; el._u=null; playFile(); });
    el.addEventListener("error",function(){ if(el._u) say("„"+files[fi].name+"“ kann dieser Browser nicht abspielen. Versuch eine MP3- oder WAV-Datei.",7000); }); }
  if(!el._u){ if(el._old) URL.revokeObjectURL(el._old); el._u=el._old=URL.createObjectURL(files[fi]); el.src=el._u; }
  if(el._at!=null){ try{ el.currentTime=el._at; }catch(e){} el._at=null; }
  var p=el.play(); if(p&&p.catch) p.catch(function(){});
}
function sound(){
  if(set.k==="ohne"||!running){ if(ac){ setVol(); endGroup(); } if(el) el.pause(); clearTimeout(st); st=setTimeout(function(){ if(ac&&(!running||set.k==="ohne")) ac.suspend().catch(function(){}); },1800); return; }
  if(!audio()){ say("Dieser Browser kann die Musik leider nicht abspielen.",6000); return; }
  if(ac.state!=="running") ac.resume().catch(function(){});
  if(set.k==="datei"){ endGroup(); playFile(); } else { if(el) el.pause(); beginGroup(); }
  setVol();
}

/* ---------- Bedienung ---------- */
var mt=0,it=0,st=0,ct=0,hint=false,fl=$(".ps-fl");
function toggle(){ if(page.hidden) return; running?stop():start(); fl.innerHTML=running?I.play:I.pause; fl.classList.remove("on"); void fl.offsetWidth; fl.classList.add("on"); }
function say(s,ms){ clearTimeout(mt); msg.textContent=s; msg.classList.toggle("on",!!s); if(s&&ms) mt=setTimeout(function(){ msg.classList.remove("on"); },ms); }
function start(){
  if(running) return; running=true; root.classList.add("ps-on"); setup(); last=performance.now(); slow=.016; if(!dead) raf=requestAnimationFrame(frame);
  if(dirty) musicAt(); sound(); ui(); wake();
  if(!hint&&!dead){ hint=true; if(!isFull()&&!msg.classList.contains("on")) say("Klick ins Bild = Pause",5000); }
}
function stop(){ if(!running) return; running=false; if(FA) FA.halt(); cancelAnimationFrame(raf); sound(); ui(); }
function ui(){ playB.innerHTML=running?I.pause:I.play; playB.setAttribute("aria-label",running?"Pause":"Starten"); root.classList.toggle("ps-run",running); if(!running) wake(); vol.disabled=set.k==="ohne"; muUi(); }
/* Ton-Knopf im Bild: immer sichtbar, auch im Vollbild, wenn die Leiste ausgeblendet ist. Nur stumm, das Bild tanzt weiter zur Musik */
var muB=$(".ps-mu"),lastK="traum";
function silent(){ return set.s||set.k==="ohne"||!set.v; }
function muUi(){ var q=silent(),l=q?"Ton einschalten":"Ton ausschalten"; if(set.k!=="ohne") lastK=set.k; muB.innerHTML=q?I.stumm:I.ton; muB.setAttribute("aria-label",l); muB.title=l+" (Taste T im Vollbild)"; muB.classList.toggle("off",q); }
function mute(){ if(silent()){ set.s=false; if(!set.v){ set.v=60; vol.value=60; } if(set.k==="ohne"){ set.k=lastK; kS.value=lastK; if(running) sound(); } } else set.s=true; save(); setVol(); ui(); }
function wake(){ root.classList.remove("ps-idle"); clearTimeout(it); if(root.classList.contains("ps-on")&&isFull()&&pal.hidden&&ownP.hidden&&!(HK.open&&HK.open())) it=setTimeout(function(){ root.classList.add("ps-idle"); },3500); }
function fsEl(){ return document.fullscreenElement||document.webkitFullscreenElement||null; }
function isFull(){ return root.classList.contains("ps-full"); }
function full(on){
  if(on===isFull()) return;
  root.classList.toggle("ps-full",on); document.documentElement.classList.toggle("ps-lock",on);
  try{
    if(on){ var rq=root.requestFullscreen||root.webkitRequestFullscreen,p=rq&&rq.call(root); if(p&&p.catch) p.catch(function(){}); say("Klick ins Bild: Pause und weiter. Esc oder „Vollbild beenden“ bringt dich zurück.",5000); }
    else { say(""); if(fsEl()===root){ var ex=document.exitFullscreen||document.webkitExitFullscreen,x=ex&&ex.call(document); if(x&&x.catch) x.catch(function(){}); } }
  }catch(e){}
  wake(); if(!running) setTimeout(draw,60);
}
function fsc(){ if(!fsEl()&&isFull()) full(false); if(!running) setTimeout(draw,60); }
document.addEventListener("fullscreenchange",fsc); document.addEventListener("webkitfullscreenchange",fsc);
root.addEventListener("click",function(e){
  var w=e.target.closest(".ps-sw"); if(w){ pick0(w.getAttribute("data-f")); return; }
  var tp=e.target.closest(".ps-bar [data-tempo]"); if(tp){ var tx=GWTempo.step(+tp.getAttribute("data-tempo")); if(isFull()) say(tx,1500); return; }
  var b=e.target.closest("[data-a]"); if(!b){
    /* Klick ins Bild: Pause/weiter (kurz warten, damit ein Doppelklick nur das Vollbild umschaltet) */
    if(e.target.closest(".ps-stage")&&!e.target.closest(".ps-pal")){ clearTimeout(ct); if(!pal.hidden||!ownP.hidden){ palette(false); ownPanel(false); } else if(HK.click&&HK.click(e)) return; else if(e.detail<2) ct=setTimeout(toggle,e.pointerType==="touch"?0:230); }
    return; }
  var a=b.getAttribute("data-a");
  if(a==="start") start(); else if(a==="startfull"){ full(true); start(); wake(); } else if(a==="toggle"){ running?stop():start(); }
  else if(a==="mute"){ mute(); if(e.detail) b.blur(); } else if(a==="full") full(!isFull()); else if(a==="exit") full(false); else if(a==="pal") palette(pal.hidden); else if(a==="palx") palette(false); else if(a==="own") ownPanel(ownP.hidden); else if(a==="ownx") ownPanel(false); else if(a==="ownok") ownOk(); else if(a==="owndel"){ ownT.value=""; storeOwn(); ownUi(); ownT.focus(); } else if(a==="next") nextScene(); else if(a==="teilen") teilen(b); else if(a==="mix") remix(); else if(a==="more") setN(1); else if(a==="less") setN(-1); else if(a==="back") jump((rew?pos:clock)-10); else if(a==="fwd") jump((rew?pos:clock)+10); else if(a==="jetzt") jump(clock);
});
/* Teilen: Link mit dem ganzen Look kopieren (Gegenstück: LINK oben). Eigene Musik und eigene Wörter bleiben auf dem Gerät und gehen nicht mit */
function adresse(){
  var u=new URL(window.GWColor&&GWColor.link?GWColor.link():location.href),q=u.searchParams,e=HK.umgebung?HK.umgebung():-1; LINK.forEach(function(n){ q.delete(n); }); u.hash="chillzone";
  q.set("motiv",MV.wechsel(set.m)?set.m+"-"+nxt:rew?String(nxt):set.m);
  q.set("farben",set.f==="wechsel"?"wechsel-"+shown[0]:shown[0]==="mix"?"mix-"+(shown[2]+" "+shown[3]).replace(/#/g,"").replace(/ /g,"-"):shown[0]);
  if(set.k!=="datei") q.set("musik",set.k);
  if(set.w!=="aus"&&set.w!=="eigene"){ q.set("woerter",set.w); if(set.t) q.set("thema",set.t); }
  if(set.g!=="aus") q.set("grammatik",set.g); if(set.n) q.set("anzahl",set.n); if(e>-1) q.set("umgebung",e);
  return u.href;
}
var tt0=0;
function teilen(b){
  var u=adresse(),x=b.querySelector("span"),nur=[]; if(set.k==="datei") nur.push("eigene Musik"); if(own.length&&(set.w==="eigene"||set.wm)) nur.push("eigene Wörter");
  function ok(){ x.textContent="Link kopiert"; clearTimeout(tt0); tt0=setTimeout(function(){ x.textContent="Teilen"; },2500); say("Link kopiert. Wer ihn öffnet, sieht denselben Look."+(nur.length?" Nicht dabei: "+nur.join(" und ")+".":""),nur.length?6000:3500); }
  function alt(){ var a=document.createElement("textarea"),g=false; a.value=u; a.style.cssText="position:fixed;opacity:0"; root.appendChild(a); a.select(); try{ g=document.execCommand("copy"); }catch(e){} a.remove(); if(g) ok(); else window.prompt("Link kopieren:",u); }
  try{ navigator.clipboard.writeText(u).then(ok,alt); }catch(e){ alt(); }
}
function nextScene(){ branch(); var w=MV.wechsel(set.m),i=w?other():(nxt+1)%SCENES.length; if(!w){ set.m=String(i); mS.value=set.m; save(); } go(i); say(SCENES[i],1800); }
$(".ps-stage").addEventListener("dblclick",function(e){ if(!e.target.closest("button,.ps-pal")&&!root.classList.contains("ps-klick")) full(!isFull()); });
["pointermove","pointerdown","keydown","focusin"].forEach(function(n){ root.addEventListener(n,wake); });
root.addEventListener("keydown",function(e){ if(e.key==="Escape"&&!(pal.hidden&&ownP.hidden&&!(HK.open&&HK.open()))){ e.preventDefault(); e.stopPropagation(); palette(false); ownPanel(false); if(HK.close) HK.close(); } });
document.addEventListener("keydown",function(e){
  if(!isFull()) return; wake(); if(e.key==="Escape"){ e.preventDefault(); full(false); return; }
  if(/^(SELECT|INPUT|BUTTON|TEXTAREA)$/.test(e.target.tagName)) return;
  if(e.key===" "){ e.preventDefault(); toggle(); } else if(e.key==="ArrowLeft"){ e.preventDefault(); jump((rew?pos:clock)-10); } else if(e.key==="ArrowRight"){ e.preventDefault(); rew?jump(pos+10):nextScene(); } else if(e.key==="ArrowUp"||e.key==="+"){ e.preventDefault(); setN(1); } else if(e.key==="ArrowDown"||e.key==="-"){ e.preventDefault(); setN(-1); } else if((e.key==="m"||e.key==="M")&&!e.ctrlKey&&!e.metaKey&&!e.altKey){ e.preventDefault(); remix(); } else if((e.key==="t"||e.key==="T")&&!e.ctrlKey&&!e.metaKey&&!e.altKey){ e.preventDefault(); if(!e.repeat) mute(); } else if(HK.key&&!e.ctrlKey&&!e.metaKey&&!e.altKey&&HK.key(e.key)) e.preventDefault();
});
mS.addEventListener("change",function(){ set.m=mS.value; save(); var z=set.m; branch(); set.m=mS.value=z; save(); if(!MV.wechsel(z)) go(+z); else if(z!=="auto"&&MO[nxt].g!==+z.slice(1)) go(other()); held=0; });
kS.addEventListener("change",function(){
  if(kS.value==="datei"){ kS.value=set.k; file.value=""; file.click(); return; }
  set.k=kS.value; save(); ui(); if(running) sound();
});
file.addEventListener("change",function(){
  if(!file.files.length) return; files=[].slice.call(file.files); fi=0; if(el){ el.pause(); el._u=null; el._at=null; }
  set.k="datei"; kS.value="datei"; say(files.length>1?files.length+" Titel gewählt. Sie laufen nacheinander.":"Es läuft: "+files[0].name,4000); if(running) sound(); else start(); ui();
});
vol.addEventListener("input",function(){ set.v=+vol.value; if(set.v) set.s=false; save(); setVol(); muUi(); });

/* Wörter wählen und eigene Wörter eingeben (bleiben im Browser, psWords1) */
var wS=$("#psWort"),ownP=$("#psOwn"),ownT=$("#psOwnT"),ownM=$("#psOwnM"),ownB=$("#psOwnB"),gS=$("#psGram"); wS.value=set.w; gS.value=set.g; if(gS.selectedIndex<0){ set.g="aus"; gS.value="aus"; } ownT.value=own.join("\n"); ownM.checked=set.wm;
var tS=$("#psThema");
function themen(){ var T=LEXT[set.w]||[]; if(LEX&&!thema()) set.t=""; tS.innerHTML=""; tS.add(new Option("Alle Themen","")); T.forEach(function(c){ tS.add(new Option(c[0],c[0])); }); tS.value=set.t; tS.parentNode.hidden=!T.length; if(FA&&FA.navi) FA.navi(); }
function setT(v){ branch(); set.t=v; save(); themen(); resetWords(); }
tS.addEventListener("change",function(){ setT(tS.value); });
function setW(v){ branch(); if(v!==set.w) set.t=""; set.w=v; wS.value=v; save(); if(v!=="aus"&&v!=="eigene") loadLex(); themen(); resetWords(); ownUi(); }
function setG(v){ branch(); set.g=v; gS.value=v; save(); if(v!=="aus") loadGram(); resetWords(); ownUi(); if(FA&&FA.navi) FA.navi(); }
gS.addEventListener("change",function(){ setG(gS.value); });
function ownUi(){ var lf=isLex(),gg=set.g!=="aus"; ownM.parentNode.hidden=!lf&&!gg; ownM.nextSibling.textContent="Mit den "+(lf?"Lernfeld-Wörtern":"")+(lf&&gg?" und ":"")+(gg?"Grammatik-Beispielen":"")+" mischen"; $(".ps-or em").textContent=own.length?own.length+(own.length===1?" Wort":" Wörter"):""; ownB.textContent=own.length?"Eigene Wörter ("+own.length+")":"+ Eigene Wörter"; }
function storeOwn(){ branch(); own=parseOwn(ownT.value); obag=[]; try{ own.length?localStorage.setItem(OKEY,own.join("\n")):localStorage.removeItem(OKEY); }catch(e){} if(!own.length){ set.wm=false; ownM.checked=false; if(set.w==="eigene") setW("aus"); else { save(); resetWords(); } } }
/* Liste wurde in der Break Time Party geändert (party-words.js) */
window.addEventListener("bw:own",function(){ try{ own=parseOwn(localStorage.getItem(OKEY)||""); }catch(e){} obag=[]; ownT.value=own.join("\n"); if(!own.length){ set.wm=false; if(set.w==="eigene") setW("aus"); } ownUi(); });
function ownOk(){ storeOwn(); if(!own.length){ ownUi(); $(".ps-or em").textContent="Bitte gib zuerst ein Wort ein."; ownT.focus(); return; } set.wm=!ownM.parentNode.hidden&&ownM.checked; if(!set.wm&&set.g!=="aus") setG("aus"); setW(set.wm&&isLex()?set.w:"eigene"); ownPanel(false); if(!running) start(); }
function ownPanel(on){ if(on===!ownP.hidden) return; if(on){ palette(false); if(HK.close) HK.close(); ownM.checked=set.wm||(set.w==="eigene"&&set.g!=="aus"); root.style.setProperty("--ps-bh",$(".ps-bar").offsetHeight+"px"); ownUi(); } else if(ownP.contains(document.activeElement)) ownB.focus({preventScroll:true}); ownP.hidden=!on; ownB.setAttribute("aria-expanded",on?"true":"false"); root.classList.toggle("ps-po",on); if(on) ownT.focus({preventScroll:true}); wake(); }
wS.addEventListener("change",function(){ setW(wS.value); if(set.w==="eigene"&&!own.length) ownPanel(true); });
if(document.fonts&&document.fonts.load) document.fonts.load("700 118px Outfit").then(function(){ if(!running&&W.length){ W=[]; still(); } }).catch(function(){});
if(set.w==="eigene"&&!own.length){ set.w="aus"; wS.value="aus"; } ownUi();

/* Seite verlassen: anhalten. Seite öffnen: Standbild zeigen. */
function route(){ if(page.hidden){ palette(false); ownPanel(false); if(HK.leave) HK.leave(); full(false); stop(); } else { if(isLex()) loadLex(); if(set.g!=="aus") loadGram(); if(!running&&setup()){ listen(1); still(); } } }
new MutationObserver(route).observe(page,{attributes:true,attributeFilter:["hidden"]});

/* ---------- Kopfzeile: Pegelbalken folgen der geglätteten Musik; daneben Musik und Motiv ---------- */
var hdB=$(".ps-hd b"),hdS=$(".ps-hd span"),hdT="",eq=[].map.call(root.querySelectorAll(".ps-eq i"),function(e,i){ var h=[.35,.6,.9,.55,.75,.45,.65,.3][i]; e.style.transform="scaleY("+h+")"; return {e:e,i:i,h:h,v:h}; });
function kopf(){ var o=kS.options[kS.selectedIndex],m=(o?o.text:"").replace(/ \(.*| wählen.*/,""),s=SCENES[cur]||"",x=m+"|"+s; if(x!==hdT){ hdT=x; hdB.textContent=m; hdS.textContent=s; } }
function glow(){ kopf(); eq.forEach(function(b){ var v=running?Math.min(1,.16+1.1*(smooth[4+b.i*5]||0)):b.h; b.v+=(v-b.v)*.12; b.e.style.transform="scaleY("+b.v.toFixed(3)+")"; }); }
kS.addEventListener("change",function(){ setTimeout(kopf,0); }); mS.addEventListener("change",function(){ setTimeout(kopf,0); }); setInterval(function(){ if(!page.hidden) kopf(); },1000); kopf();
if(window.ResizeObserver){ var ro=new ResizeObserver(function(){ anz(); if(!running&&!page.hidden) draw(); }); ro.observe(cv); }
if(set.f==="mix") mixS=["mix","Farbmix",mix0[0],mix0[1]]; useScheme(set.f==="mix"?mixS:set.f==="wechsel"?(startF?byId(startF):anyScheme()):byId(set.f),true); ui(); anz(); route();
/* Musik von außen wählen (Autoradio) */
function radio(k){ if(k==="datei"&&!files.length){ file.value=""; file.click(); return; } set.k=k; kS.value=k; if(k!=="ohne") set.s=false; save(); ui(); kopf(); if(running) sound(); }
if(FA) FA.init({root:root,wS:wS,tS:tS,gS:gS,eigene:function(){ return own.length; },start:start,running:function(){ return running; },say:say,wake:wake,voll:isFull,live:function(){ if(rew) jump(clock); },k:function(){ return set.k; },stumm:function(){ return set.s||!set.v; },dateien:function(){ return files.length; },radio:radio,
  vol:function(d){ set.v=Math.max(0,Math.min(100,set.v+d)); vol.value=set.v; if(set.v) set.s=false; save(); setVol(); muUi(); return set.v; },audio:function(){ return ac&&ac.state==="running"&&running&&set.k!=="ohne"?{ac:ac,out:bus}:null; }});
if(FA) FA.ui(auto(cur),0);
window.PSaver={geteilt:geteilt,adresse:adresse,teile:{SCENES:SCENES,SCHEMES:SCHEMES,MOODS:MOODS,ramp:ramp,WLF:WLF,I:I}, /* wird von vocabviz.js mitbenutzt */
  api:{root:root,hook:HK,start:start,running:function(){ return running; },say:say,wake:wake,closePanels:function(){ palette(false); ownPanel(false); },lev:function(){ return lev; },spec:function(u){ return smooth[Math.max(0,Math.min(63,u*63|0))]||0; },colors:function(){ return shown[3].split(" "); },
  audio:function(){ return ac&&ac.state==="running"&&running&&set.k!=="ohne"?{ac:ac,out:bus}:null; },rewords:function(){ if(wordsOn()) fresh(); }},anzahl:setN,mischen:remix,sicht:function(){ return W.filter(function(w){ return !going(w); }).length; },wort:setW,gramm:setG,schilder:function(){ return W.map(function(w){ var p=at(w,w.a/w.l); return {x:p.x,y:p.y,hw:(w.b[0]+.03)*p.z,hh:(w.b[1]+.03)*p.z,z:w.p==="strasse"?FA.ferne(w):0,f:alpha(w),t:w.x}; }); },zeige:function(x){ W=[]; gbag=x.map(function(y){ return "\u0001"+y; }); for(var i=0;i<x.length;i++) spawn(LIFE*.45); draw(); return W.length; },woerter:function(){ return W.map(function(w){ return w.x.replace("\u0001","").replace("\u0002"," | "); }); },farbe:pick0,ids:SCHEMES.map(function(x){return x[0];}),peak:function(){ var b=new Float32Array(an.fftSize),m=0; an.getFloatTimeDomainData(b); b.forEach(function(v){ m=Math.max(m,Math.abs(v)); }); return m; },scene:function(i,tt){ stop(); cur=nxt=i; mix=0; if(tt) t=tt; listen(1); draw(); },state:function(){ return {run:running,scene:cur,lev:lev.slice(),scale:scale,ac:ac&&ac.state,full:isFull(),clock:clock,pos:pos,rew:rew,t:t,step:step,n:TL.length}; },seek:seek};
})();
