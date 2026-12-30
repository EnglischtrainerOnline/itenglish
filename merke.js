/* Wiederholen nach 1, 3, 7 und 21 Tagen für alle Werkzeuge (28.12.2026). Eine Datei im Hauptordner, geladen vom Gateway und von lernziele/.
   Jedes Werkzeug hat seinen eigenen Speicher "due-<kürzel>" = {Eintrag: Tag*10+Stufe}. Eine einzige Zahl: Beim Laden eines Codes gewinnt so der neuere Stand (progress.js, "max").
   Dieselbe Regel wie im Prüfungstrainer (prexam.js, dort pxProg1.d): falsch = morgen, zum ersten Mal richtig = in 3 Tagen, am Termin richtig = eine Stufe weiter (7, dann 21 Tage, dann fertig),
   vor dem Termin richtig = Termin bleibt.
   Einbau: GWDue.hit("vq",id,ok) nach jeder Antwort; GWDue.list("vq") = fällige Einträge, älteste zuerst; GWDue.box("vq","Begriffe",html) = Hinweis auf der Startseite des Werkzeugs. */
(function(){
"use strict";
if(window.GWDue) return;
var GAPS=[0,1,3,7,21], ROUND=20;
var TOOLS={
  vq:{n:"Vokabeltrainer",one:"Begriff",many:"Begriffe",u:"gateway/#lexicon?wdh"},
  sq:{n:"Satz-Check",one:"Satz",many:"Sätze",u:"gateway/#fehler?wdh"},
  gr:{n:"Grammatik",one:"Unit",many:"Units",u:"gateway/#grammar?wdh"},
  pq:{n:"Partikelverben",one:"Verb",many:"Verben",u:"gateway/#phrasal?wdh"},
  lq:{n:"Verbindungswörter",one:"Ausdruck",many:"Ausdrücke",u:"gateway/#linking?wdh"},
  rq:{n:"Recherche-Quiz",one:"Frage",many:"Fragen",u:"gateway/#recherche?wdh"},
  hq:{n:"Geschichtsquiz",one:"Frage",many:"Fragen",u:"gateway/#computergeschichte?wdh"},
  ho:{n:"Hörtrainer",one:"Aufnahme",many:"Aufnahmen",u:"gateway/#hoertrainer?wdh"},
  lz:{n:"Lernziele",one:"Karte",many:"Karten",u:"lernziele/#heute"}
};
var MEM={};
function today(){ var d=new Date(); return Math.floor((d.getTime()-d.getTimezoneOffset()*60000)/864e5); }
function raw(k){ try{ var v=JSON.parse(localStorage.getItem(k)||"null"); return v&&typeof v==="object"&&!Array.isArray(v)?v:null; }catch(e){ return null; } }
function data(t){ return raw("due-"+t)||MEM[t]||{}; }
function put(t,o){ MEM[t]=o; try{ localStorage.setItem("due-"+t,JSON.stringify(o)); }catch(e){} }
function day(x){ var l=x%10; return l>=GAPS.length?Infinity:Math.floor(x/10)+GAPS[l]; }
function inDays(n){ return n<=0?"heute":n===1?"morgen":"in "+n+" Tagen"; }
function nf(n){ return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,"."); }
/* wrongBefore: Der Eintrag wurde vor dieser Neuerung schon geübt und dabei falsch beantwortet */
function hit(t,id,ok,wrongBefore){
  var o=data(t), x=+o[id]||0, d=today();
  if(!ok) o[id]=d*10+1;
  else if(!x) o[id]=d*10+(wrongBefore?1:2);
  else if(day(x)<=d) o[id]=d*10+Math.min(GAPS.length,x%10+1);
  put(t,o); return o[id];
}
function set(t,id,step){ var o=data(t); if(step) o[id]=today()*10+step; else delete o[id]; put(t,o); }
function list(t,ok){
  var o=data(t), d=today(), l=[];
  Object.keys(o).forEach(function(k){ var x=+o[k]; if(x&&day(x)<=d&&(!ok||ok(k))) l.push([day(x),Math.random(),k]); });
  return l.sort(function(a,b){ return a[0]-b[0]||a[1]-b[1]; }).map(function(x){ return x[2]; });
}
function next(t){ var o=data(t), d=today(), m=Infinity, n=0; Object.keys(o).forEach(function(k){ var y=day(+o[k]||0); if(!+o[k]||y<=d) return; if(y<m){ m=y; n=1; } else if(y===m&&m!==Infinity) n++; }); return m===Infinity?null:{in:m-d,n:n}; }
/* Prüfungstrainer, Englischtexte und Fachgespräch führen ihre Termine selbst (gleiche Zahl, eigene Schlüssel) */
function exam(){
  var p=raw("pxProg1"), d=today(), n=0; if(!p||!p.q) return 0;
  Object.keys(p.q).forEach(function(t){ var q=p.q[t], z=(p.d||{})[t]||{}; if(!q||typeof q!=="object") return; Object.keys(q).forEach(function(k){ var a=q[k], x=+z[k]||0; if(!Array.isArray(a)) return; if(x?day(x)<=d:(a[0]+a[1]>0&&a[0]<=a[1])) n++; }); });
  return n;
}
function own(k){ var p=raw(k), d=today(), n=0; (function w(o){ if(!o||typeof o!=="object") return; Object.keys(o).forEach(function(k){ var x=o[k]; if(typeof x==="number"){ if(x>1e5&&day(x)<=d) n++; } else w(x); }); })(p); return n; }
function all(){
  var l=Object.keys(TOOLS).map(function(t){ var T=TOOLS[t]; return {id:t,n:T.n,one:T.one,many:T.many,u:T.u,due:list(t).length}; });
  l.push({id:"px",n:"Prüfungstrainer",one:"Frage",many:"Fragen",u:"gateway/#pruefung?tab=fragen",due:exam()},{id:"et",n:"Englischtexte",one:"Text",many:"Texte",u:"gateway/#pruefung?tab=englischtexte",due:own("pxText1")},{id:"fg",n:"Fachgespräch",one:"Frage",many:"Fragen",u:"gateway/#pruefung?tab=muendlich",due:own("pxTalk1")});
  return l.filter(function(x){ return x.due>0; });
}
var css=0;
function box(t,ok,cls){
  var T=TOOLS[t], n=list(t,ok).length, x;
  if(!css){ css=1; var s=document.createElement("style"); s.textContent=".gwm{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center;margin:0 0 16px;padding:12px 16px;border:2px solid var(--accent);border-radius:12px;background:var(--bg);color:var(--text);text-align:left}.gwm p{flex:1 1 240px;margin:0;font:400 15px/1.45 var(--body);color:var(--muted)}.gwm p b{display:block;font-weight:600;font-size:17px;color:var(--text)}.gwm.ok{border-width:1px;border-color:var(--line)}"; document.head.appendChild(s); }
  if(n) return '<div class="gwm"><p><b>Heute fällig: '+nf(n)+" "+(n===1?T.one:T.many)+'</b>Kurz wiederholen, damit du '+(n===1?"es":"sie")+' behältst. Eine Runde hat höchstens '+ROUND+'.</p><button type="button" class="'+(cls||"btn key")+'" data-act="due">Jetzt wiederholen</button></div>';
  x=next(t); return x?'<div class="gwm ok"><p><b>Heute ist nichts mehr fällig.</b>Nächste Wiederholung '+inDays(x.in)+": "+nf(x.n)+" "+(x.n===1?T.one:T.many)+".</p></div>":"";
}
/* Kommt jemand über „Jetzt wiederholen“ von der Seite Mikrolernen (#lexicon?wdh)? Nur einmal melden, damit ein Neuladen keine Runde startet. */
function asked(route){ var h=location.hash.slice(1); if(h!==route+"?wdh") return false; try{ history.replaceState(null,"","#"+route); }catch(e){} return true; }
window.GWDue={hit:hit,set:set,list:list,next:next,all:all,box:box,asked:asked,today:today,inDays:inDays,step:function(t,id){ return (+data(t)[id]||0)%10; },ROUND:ROUND,TOOLS:TOOLS};
})();
