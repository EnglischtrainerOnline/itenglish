/* Werkzeuge erst laden, wenn ihre Seite geöffnet wird (26.12.2026).
   Vorher lud jede Seite alle Werkzeuge. Jetzt steht hier, welche Seite welche Dateien braucht.
   - Direkter Aufruf (…/gateway/#tipptrainer): GWLazy.write() schreibt die nötigen <script>-Zeilen an ihre alten Stellen in index.html.
   - Wechsel in der Seite: Der hashchange wird kurz angehalten, die Seite sofort gezeigt, die Dateien werden der Reihe nach geladen,
     danach läuft der hashchange normal weiter. Jede Datei wird nur einmal geladen.
   Neues Werkzeug: Datei in ORDER eintragen (Reihenfolge = Ladereihenfolge) und bei ihrer Seite in PAGES nennen.
   Nutzt ein Werkzeug ein anderes (z. B. window.GWTense), gehören beide zur Seite. tools/check_site.py prüft das mit. */
(function(){
"use strict";
var ORDER=["gamescenes.js","press.js","worksheet.js","infoblock.js","extras.js","source-upload.js","textgen.js","mindmap.js","itee-topics.js","podium.js","minipraes.js","gamezone.js","gameshelf.js","quizshows.js","tipparena.js","tipptrainer.js","tensetrainer.js","sentencecircuit.js","phrasalquiz.js","rquiz.js","linkingquiz.js","spotquiz.js","vocabquiz.js","histquiz.js","examroom.js","prexam.js","motive.js","nachtfahrt.js","screensaver.js","psfx.js","vocabviz.js","party-words.js","party.js","announce.js","virtualworld.js","discordpage.js"];
var VER={"tensetrainer.js":"?v=20261225b"};
var SHEET="press worksheet infoblock source-upload textgen tensetrainer", SCREEN="motive nachtfahrt screensaver", PARTY=SCREEN+" psfx party-words party";
var PAGES={
  arbeitsblatt:SHEET, tests:SHEET+" gamescenes", einstufung:SHEET+" gamescenes extras",
  praesentationen:"itee-topics", praesentieren:"extras source-upload podium minipraes", mindmap:"source-upload mindmap",
  gamezone:"gameshelf", quizzone:"gameshelf", show:"quizshows", jeopardy:"gamescenes gamezone",
  tipptrainer:"tensetrainer tipparena tipptrainer", tensetrainer:"gamescenes tensetrainer", satzbau:"sentencecircuit",
  phrasal:"gamescenes extras phrasalquiz", linking:"gamescenes extras linkingquiz", fehler:"gamescenes extras spotquiz",
  lexicon:"gamescenes infoblock extras vocabquiz", recherche:"gamescenes infoblock extras rquiz", computergeschichte:"gamescenes extras histquiz",
  pruefung:"infoblock examroom prexam",
  email:"extras", lernpfad:"extras", tutorials:"extras", gaming:"extras", techclouds:"extras", phrasen:"extras", notes:"extras",
  chillzone:PARTY, vocabviz:SCREEN+" vocabviz", durchsagen:PARTY+" announce",
  "virtual-world":"virtualworld", discord:"discordpage"
};
var ALIAS={vokabeln:"lexicon",folien:"praesentationen",kursfolien:"praesentationen",virtlantis:"virtual-world",slurl:"virtual-world"};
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
/* Muss als erster hashchange-Empfänger angemeldet sein: diese Datei steht deshalb im Kopf von index.html. */
window.addEventListener("hashchange",function(e){
  if(pass) return;
  var p=page(), miss=files(p).filter(function(f){ return DONE[f]!==true; }); if(!miss.length){ tell(""); return; }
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
  files:files, ORDER:ORDER, PAGES:PAGES, need:function(p){ return Promise.all(files(p).map(get)); }
};
})();
