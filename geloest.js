/* Gelöste Fragen (31.12.2026): ein Verzeichnis für das ganze Gateway. Eine Datei im Hauptordner, geladen von suche.js (also auf jeder Seite).
   Regel (Kips Wunsch): Jede Frage gibt nur ein einziges Mal Punkte, nämlich bei der ersten richtigen Antwort. Richtig beantwortete Fragen werden danach nicht mehr gestellt.
   Ziel für die Lernenden: irgendwann alle Fragen des Gateways gelöst haben. Ist eine Auswahl leer, zeigt das Werkzeug „Alles gelöst“, andere Themen und „Ohne Punkte wiederholen“.
   Ausnahmen (solche Fragen erscheinen weiter, geben aber kein zweites Mal Punkte): Einstufungstest, Prüfungsmodus im Prüfungstrainer, „Fehler wiederholen“, Lösungslisten, Wiederholen nach Termin (merke.js), Sofa-Modus.
   Eine Frage = ihr Text und ihre richtige Antwort. Dieselbe Frage zählt deshalb in jedem Werkzeug als dieselbe (z. B. Quiz, Test-Generator und Themenseite).
   Speicher: gwSolved1 = Liste kurzer Kennungen (7 Zeichen je Frage, kein Fragentext). Reist im Fortschritts-Code mit (gateway/progress.js, "union") und bleibt bei „Fortschritt löschen“ erhalten,
   damit niemand durch Löschen dieselben Punkte noch einmal holt.
   Nicht verwechseln: gwDone1 gehört den Meilensteinen (meilensteine/meilen.js: abgeschlossene Runden). Dieses Verzeichnis heißt im Code window.GWDone, im Speicher gwSolved1.
   Einbau in einem Werkzeug:  var id=GWDone.id(Fragetext, richtige Antwort);   GWDone.has(id) = schon gelöst?   GWDone.add(id) = jetzt gelöst; true nur beim ersten Mal (nur dann Punkte geben).
   GWDone.open(Liste, id-Funktion) = die noch offenen Einträge.   GWDone.n() = Zahl der gelösten Fragen.   Ereignis "gwdone" bei jeder neuen gelösten Frage. */
(function(){
"use strict";
if(window.GWDone) return;
var KEY="gwSolved1", SET=null, MEMO={}, MEMON=0, tm=0;
var ABC="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
function read(){ var s=new Set(); try{ var a=JSON.parse(localStorage.getItem(KEY)||"[]"); if(Array.isArray(a)) a.forEach(function(x){ if(typeof x==="string"&&x.length===7) s.add(x); }); }catch(e){} return s; }
function all(){ return SET||(SET=read()); }
function write(){ tm=0; try{ localStorage.setItem(KEY,JSON.stringify(Array.from(all()))); }catch(e){} }
function norm(x){
  return String(x==null?"":x).replace(/<[^>]*>/g," ").replace(/&nbsp;|&#160;/g," ").replace(/&amp;/g,"&").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;|&#34;/g,'"').replace(/&#39;|&apos;/g,"'")
    .replace(/[`\u2018\u2019\u201C\u201D"']/g,"").replace(/\u00A0/g," ").toLowerCase().replace(/\s+/g," ").trim();
}
function fnv(s,h){ for(var i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } return h>>>0; }
function id(q,a){
  var k=norm(q)+"\u0001"+norm(a), m=MEMO[k]; if(m) return m;
  var h1=fnv(k,2166136261), h2=fnv(k,3339675911), s="", i;
  for(i=0;i<5;i++) s+=ABC.charAt(h1>>>(i*6)&63);
  for(i=0;i<2;i++) s+=ABC.charAt(h2>>>(i*6)&63);
  if(MEMON++>60000){ MEMO={}; MEMON=0; } MEMO[k]=s; return s;
}
function has(x){ return all().has(x); }
function add(x){
  if(typeof x!=="string"||x.length!==7) return false;
  var s=all(); if(s.has(x)) return false;
  s.add(x); if(!tm) tm=setTimeout(write,0);
  try{ window.dispatchEvent(new CustomEvent("gwdone",{detail:{n:s.size}})); }catch(e){}
  return true;
}
function open(list,f){ var s=all(); return list.filter(function(x){ return !s.has(f(x)); }); }
function reload(){ if(tm){ clearTimeout(tm); write(); } SET=null; }
/* anderer Tab oder Fortschritts-Code hat das Verzeichnis geändert: beide Stände vereinigen */
window.addEventListener("storage",function(e){ if(e.key===KEY||e.key===null){ var old=SET; SET=read(); if(old) old.forEach(function(x){ SET.add(x); }); } });
window.addEventListener("pagehide",function(){ if(tm){ clearTimeout(tm); write(); } });
/* Texte, die überall gleich lauten sollen */
function nf(n){ return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,"."); }
function of(done,total,w){ w=w||"Fragen"; var dat=/e$/.test(w)?w+"n":w; return done>=total&&total>0?"alle "+nf(total)+" "+w+" gelöst":nf(done)+" von "+nf(total)+" "+dat+" gelöst"; }   /* w im Nominativ Plural: Fragen, Sätze, Begriffe */
var T={
  all:"Alles gelöst!",
  allText:"Du hast alle Fragen dieser Auswahl schon richtig beantwortet. Jede Frage gibt nur einmal Punkte, deshalb warten jetzt neue Fragen in den anderen Themen auf dich.",
  free:"Ohne Punkte wiederholen",
  freeNote:"Wiederholung ohne Punkte",
  old:"Schon früher gelöst: keine neuen Punkte.",
  rule:"Jede Frage gibt nur einmal Punkte. Richtig beantwortete Fragen kommen nicht wieder."
};
window.GWDone={id:id,has:has,add:add,open:open,n:function(){ return all().size; },reload:reload,of:of,T:T,KEY:KEY};
})();
