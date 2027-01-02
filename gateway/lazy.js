/* Werkzeuge erst laden, wenn ihre Seite geöffnet wird (26.12.2026).
   Vorher lud jede Seite alle Werkzeuge. Jetzt steht hier, welche Seite welche Dateien braucht.
   - Direkter Aufruf (…/gateway/#tipptrainer): GWLazy.write() schreibt die nötigen <script>-Zeilen an ihre alten Stellen in index.html.
   - Wechsel in der Seite: Der hashchange wird kurz angehalten, die Seite sofort gezeigt, die Dateien werden der Reihe nach geladen,
     danach läuft der hashchange normal weiter. Jede Datei wird nur einmal geladen.
   Neues Werkzeug: Datei in ORDER eintragen (Reihenfolge = Ladereihenfolge) und bei ihrer Seite in PAGES nennen.
   Nutzt ein Werkzeug ein anderes (z. B. window.GWTense), gehören beide zur Seite. tools/check_site.py prüft das mit.
   quizbox.js (Punkte-Quiz als Fenster, 31.12.2026) gehört deshalb zu jeder Seite, die extras.js, p-grammar.js, zeitentafel.js, fachgespraech.js oder promptgen.js lädt. */
(function(){
"use strict";
<<<<<<< HEAD
var ORDER=["quizbox.js","p-grammar.js","gamescenes.js","press.js","worksheet.js","infoblock.js","extras.js","source-upload.js","textgen.js","markmap.js","mindmap.js","itee-topics.js","podium.js","minipraes.js","gamezone.js","gameshelf.js","quizshows.js","tipparena.js","tipptrainer.js","tensetrainer.js","zeitentafel.js","sentencecircuit.js","phrasalquiz.js","rquiz.js","linkingquiz.js","spotquiz.js","vocabquiz.js","histquiz.js","examroom.js","feedback.js","fallpruefung.js","englischtext.js","fachgespraech.js","vortrag.js","prexam.js","kit.js","heute.js","hoertrainer.js","praxislabor.js","terminal.js","promptgen.js","p-aufgaben.js","p-selbstlernen.js","p-edutainment.js","p-lerntools.js","p-prompts.js","p-tests.js","p-fehler.js","p-zusammenfassungen.js","motive.js","nachtfahrt.js","screensaver.js","psfx.js","vocabviz.js","textsource.js","vorleser.js","schreibregeln.js","schreibtrainer.js","lesetrainer.js","ink.js","dialogthemen.js","dialogtrainer.js","party-words.js","party.js","announce.js","nachricht.js","virtualworld.js","discordpage.js"];
=======
var ORDER=["quizbox.js","p-grammar.js","gamescenes.js","press.js","worksheet.js","infoblock.js","extras.js","source-upload.js","textgen.js","markmap.js","mindmap.js","itee-topics.js","podium.js","minipraes.js","gamezone.js","gameshelf.js","quizshows.js","tipparena.js","tipptrainer.js","tensetrainer.js","zeitentafel.js","sentencecircuit.js","phrasalquiz.js","rquiz.js","linkingquiz.js","spotquiz.js","vocabquiz.js","histquiz.js","examroom.js","feedback.js","fallpruefung.js","englischtext.js","fachgespraech.js","vortrag.js","prexam.js","kit.js","heute.js","hoertrainer.js","praxislabor.js","terminal.js","promptgen.js","rfc.js","p-aufgaben.js","p-selbstlernen.js","p-edutainment.js","p-lerntools.js","p-prompts.js","p-tests.js","p-fehler.js","p-zusammenfassungen.js","motive.js","nachtfahrt.js","screensaver.js","psfx.js","vocabviz.js","textsource.js","vorleser.js","schreibregeln.js","schreibtrainer.js","lesetrainer.js","ink.js","dialogthemen.js","dialogtrainer.js","party-words.js","party.js","announce.js","virtualworld.js","discordpage.js"];
>>>>>>> f042874 (Neue Seite RFC-Index (gateway/#rfc): 21 Themen mit 420 Fragen, ganzer Index mit Suche, Index-Training; Quiz-Rubrik x, Menü, Suche, Meilensteine, Punkte)
var VER={"tensetrainer.js":"?v=20261228b"};
var SHEET="quizbox p-grammar press worksheet infoblock source-upload textgen tensetrainer", SCREEN="quizbox p-grammar motive nachtfahrt screensaver", PARTY=SCREEN+" psfx party-words party";
var PAGES={
  arbeitsblatt:SHEET, tests:SHEET+" gamescenes p-tests", einstufung:SHEET+" gamescenes extras",
  praesentationen:"itee-topics", praesentieren:"quizbox extras source-upload podium minipraes", mindmap:"source-upload markmap mindmap",
  gamezone:"gameshelf", quizzone:"gameshelf", show:"quizshows", jeopardy:"quizbox p-grammar gamescenes gamezone",
  tipptrainer:"quizbox p-grammar tensetrainer tipparena tipptrainer", tensetrainer:"gamescenes tensetrainer", zeitentafel:"quizbox zeitentafel", satzbau:"sentencecircuit",
  phrasal:"quizbox gamescenes extras phrasalquiz", linking:"quizbox gamescenes extras linkingquiz", fehler:"quizbox gamescenes extras spotquiz p-fehler",
  lexicon:"quizbox gamescenes infoblock extras vocabquiz", recherche:"quizbox gamescenes infoblock extras rquiz", computergeschichte:"quizbox gamescenes extras histquiz",
  pruefung:"quizbox infoblock examroom feedback fallpruefung englischtext fachgespraech vortrag prexam",
  email:"quizbox extras", lernpfad:"quizbox extras", tutorials:"quizbox extras", gaming:"quizbox extras", techclouds:"quizbox extras", phrasen:"quizbox extras", notes:"quizbox extras",
  chillzone:PARTY, vocabviz:SCREEN+" vocabviz", vorleser:"source-upload textsource vorleser", schreibtrainer:"kit schreibregeln schreibtrainer", lesetrainer:"quizbox infoblock source-upload textsource lesetrainer", dialoge:"ink dialogthemen dialogtrainer", durchsagen:PARTY+" announce",
<<<<<<< HEAD
  heute:"kit heute", hoertrainer:"kit hoertrainer", praxislabor:"kit praxislabor", terminal:"kit terminal", "prompt-generator":"quizbox source-upload kit promptgen",
  "virtual-world":"virtualworld", discord:"discordpage", nachricht:"kit nachricht",
=======
  heute:"kit heute", hoertrainer:"kit hoertrainer", praxislabor:"kit praxislabor", terminal:"kit terminal", rfc:"quizbox kit rfc", "prompt-generator":"quizbox source-upload kit promptgen",
  "virtual-world":"virtualworld", discord:"discordpage",
>>>>>>> f042874 (Neue Seite RFC-Index (gateway/#rfc): 21 Themen mit 420 Fragen, ganzer Index mit Suche, Index-Training; Quiz-Rubrik x, Menü, Suche, Meilensteine, Punkte)
  /* p-… = Liste oder Werkzeug einer einzelnen Seite, früher in index.html */
  grammar:"quizbox p-grammar", aufgaben:"p-aufgaben", selbstlernen:"p-selbstlernen", edutainment:"quizbox p-edutainment", lerntools:"p-lerntools", lerntipps:"p-lerntools", prompts:"p-prompts", zusammenfassungen:"p-zusammenfassungen"
};
var ALIAS={vokabeln:"lexicon",folien:"praesentationen",kursfolien:"praesentationen",trainerprompts:"prompts",virtlantis:"virtual-world",slurl:"virtual-world"};
["break-time","break-party","quiz-time","quiz-poster","lunch-time","presentation-time","self-study-time","test-time","good-morning","good-evening"].forEach(function(h){ ALIAS[h]="durchsagen"; });
function page(){
  var h=location.hash.slice(1).split("?")[0];
  if(h.indexOf("ab-")===0) return "arbeitsblatt"; if(h.indexOf("tg-")===0) return "tests"; if(h.indexOf("qs-")===0) return "show"; if(h.indexOf("folien-")===0) return "praesentationen";
  return ALIAS[h]||h;
}
var DONE={};                                   /* Datei -> true (da) oder Promise (lädt gerade) */
function files(p){ var l=Object.prototype.hasOwnProperty.call(PAGES,p)?PAGES[p].split(" "):[]; return ORDER.filter(function(f){ return l.indexOf(f.slice(0,-3))>-1; }); }
function src(f){ return f+(VER[f]||""); }
function get(f){
  if(DONE[f]) return DONE[f];
  return DONE[f]=new Promise(function(ok,no){
    var s=document.createElement("script"); s.src=src(f); s.async=false;
    s.onload=function(){ DONE[f]=true; ok(); }; s.onerror=function(){ delete DONE[f]; s.remove(); no(new Error(f)); };
    document.body.appendChild(s);
  });
}
/* Hinweis unten in der Mitte: erst nach 0,4 s, damit er bei schneller Verbindung nicht aufblitzt */
var box=null, tm=0;
function tell(t,again){
  clearTimeout(tm); if(!t){ if(box) box.hidden=true; return; }
  tm=setTimeout(function(){
    if(!box){ box=document.createElement("div"); box.setAttribute("role","status"); box.style.cssText="position:fixed;left:50%;bottom:28px;transform:translateX(-50%);z-index:9000;max-width:calc(100vw - 32px);box-sizing:border-box;padding:10px 18px;border-radius:999px;border:1px solid var(--accent,#00B2CA);background:var(--surface,#111A22);color:var(--text,#E8F0F5);font:500 15px/1.4 Outfit,system-ui,sans-serif;box-shadow:0 8px 30px rgba(0,0,0,.4)"; document.body.appendChild(box); }
    box.textContent=t; box.hidden=false;
    if(again){ var b=document.createElement("button"); b.type="button"; b.textContent="Nochmal versuchen"; b.style.cssText="margin-left:12px;font:inherit;color:var(--accent,#00B2CA);background:none;border:0;padding:4px;text-decoration:underline;cursor:pointer"; b.onclick=function(){ tell(""); fire(); }; box.appendChild(b); }
  },again?0:400);
}
var pass=false;
function fire(raw){ var e; try{ e=new HashChangeEvent("hashchange",{oldURL:location.href,newURL:location.href}); }catch(x){ e=new Event("hashchange"); } pass=!!raw; try{ window.dispatchEvent(e); }finally{ pass=false; } }
/* when(f): Promise, erfüllt, sobald eine Seite offen ist, bei der f() wahr ist (z. B. topics.json erst für den Themenpool laden).
   data-href: große Bilder in versteckten Seiten bekommen ihre Adresse erst, wenn die Seite geöffnet wird. */
var WAIT=[];
function opened(p){
  WAIT=WAIT.filter(function(w){ if(!w.f()) return true; w.ok(); });
  var s=document.getElementById("page-"+p); if(s) [].forEach.call(s.querySelectorAll("[data-href]"),function(e){ e.setAttribute("href",e.getAttribute("data-href")); e.removeAttribute("data-href"); });
}
document.addEventListener("DOMContentLoaded",function(){ opened(page()); });
/* Direkter Aufruf: die Dateien der Seite sofort anfordern, nicht erst am Ende von index.html */
files(page()).forEach(function(f){ var l=document.createElement("link"); l.rel="preload"; l.as="script"; l.fetchPriority="low"; l.href=src(f); document.head.appendChild(l); });
/* Muss als erster hashchange-Empfänger angemeldet sein: diese Datei steht deshalb im Kopf von index.html. */
window.addEventListener("hashchange",function(e){
  if(pass) return;
  var p=page(); opened(p); var miss=files(p).filter(function(f){ return DONE[f]!==true; }); if(!miss.length){ tell(""); return; }
  e.stopImmediatePropagation();
  if(window.GWPages) window.GWPages.show();    /* Seite sofort zeigen, Menü und Titel stimmen schon */
  tell("Wird geladen …");
  Promise.all(miss.map(get)).then(function(){ if(page()!==p) return; tell(""); fire(true); },function(){ if(page()!==p) return; fire(true); tell("Diese Seite konnte nicht ganz geladen werden.",true); });
});
/* Vorladen, sobald jemand auf einen Link zeigt oder tippt: dann ist das Werkzeug beim Klick meist schon da. */
var HINT={};
function hint(e){
  var a=e.target&&e.target.closest&&e.target.closest('a[href^="#"]'); if(!a) return;
  var h=a.getAttribute("href").slice(1).split("?")[0], p=h.indexOf("qs-")===0?"show":(ALIAS[h]||h);
  files(p).forEach(function(f){ if(DONE[f]||HINT[f]) return; HINT[f]=1; var l=document.createElement("link"); l.rel="preload"; l.as="script"; l.href=src(f); document.head.appendChild(l); });
}
["pointerover","focusin","touchstart"].forEach(function(t){ document.addEventListener(t,hint,{passive:true}); });
window.GWLazy={
  /* an den drei alten Stellen in index.html (1 vor gameclose.js, 2 davor und 3 nach lesson-themes.js):
     lädt beim ersten Aufruf genau die Dateien der geöffneten Seite */
  write:function(n){ var a=ORDER.indexOf("motive.js"), z=ORDER.indexOf("party-words.js"), l=files(page()).filter(function(f){ var i=ORDER.indexOf(f); return n===(i<a?1:i<z?2:3); }); l.forEach(function(f){ DONE[f]=true; }); document.write(l.map(function(f){ return '<script src="'+src(f)+'"><\/script>'; }).join("")); },
  when:function(f){ return new Promise(function(ok){ if(f()) ok(); else WAIT.push({f:f,ok:ok}); }); },
  /* für suche.js: die kleinen Seiten-Skripte im Hintergrund holen, dann öffnen sich diese Seiten sofort */
  next:function(){ return ORDER.filter(function(f){ return f.indexOf("p-")===0; }).map(function(f){ return new URL(src(f),document.baseURI).href; }); },
  files:files, ORDER:ORDER, PAGES:PAGES, need:function(p){ return Promise.all(files(p).map(get)); }
};
})();
