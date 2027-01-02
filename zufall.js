/* Zufallsseite: Reiter mit Misch-Symbol rechts neben dem Popcorn-Reiter im Menü jeder Seite (seit 31.12.2026, Kips Wunsch).
   Ein Klick öffnet eine zufällige Gateway-Seite im selben Tab. Geladen von suche.js, also auf jeder Seite; keine Seite braucht eine Änderung.
   Woher die Seiten kommen: suche.json (gebaut von tools/build_search.py), wird erst beim ersten Klick geladen. Neue Seiten, Themen, Blogbeiträge und Spiele
   sind damit von selbst dabei. Vier Töpfe mit festen Anteilen (WEIGHT), damit die vielen Blogbeiträge und Themen die Werkzeuge nicht verdrängen:
     seite = Seiten & Werkzeuge, thema = Themenseiten und Lernfeld-Übersichten, blog = Blogbeiträge,
     spiel = alle Spiele und Quiz: jedes Spiel der Spielhalle, jede Quizshow, die Einzelspiele und die Seiten mit eigenem Quiz (PLAY).
   Nicht dabei: SKIP (Startseite, Impressum, Datenschutz, Durchsagen), die offene Seite und die letzten 30 Zufallsseiten dieses Tabs.
   Lädt suche.json nicht (offline, langsam): Ziel aus den Links des Menüs.
   Platz im Menü: der Reiter nutzt die Regeln für zwei Reiter aus suche.js (Klassen gwsTab und gws2). Kein Reiter in einem Frame oder mit ?embed= (dort steht die Lupe an dieser Stelle). */
(function(){
"use strict";
if(window.GWZufall) return;
var D=document, BASE=D.currentScript.src.replace(/zufall\.js.*$/,""), KEY="gwZufall", KEEP=30, WAIT=2500;
var WEIGHT={seite:30,thema:20,blog:15,spiel:35};
/* Seiten, die selbst ein Spiel oder ein Quiz sind: zählen zum Topf spiel (zusammen mit allen Spielen der Spielhalle und allen Quizshows aus suche.json, Gruppe g) */
var PLAY=/^(automat\/|tech-term-(maze|hoops|cards)\/|tech-arcade\/#stapel|quiz\/|gateway\/#(einstufung|pruefung|tests|fehler|lexicon|recherche|linking|phrasal|satzbau|tensetrainer|tipptrainer|computergeschichte))$/;
var SKIP=/^$|#(impressum|datenschutz|durchsagen)$/;
try{ if(/[?&]embed=/.test(location.search)||window.top!==window.self) return; }catch(e){ return; }
var tab=null, pools=null, wait=null, busy=false;
function abs(u){ try{ return new URL(u,BASE).href; }catch(e){ return ""; } }
function here(){ return location.href.split("?")[0].replace(/index\.html$/,""); }
function seen(){ try{ var a=JSON.parse(sessionStorage.getItem(KEY)||"[]"); return Array.isArray(a)?a:[]; }catch(e){ return []; } }
function note(u){ try{ var a=seen().filter(function(x){ return x!==u; }); a.push(u); sessionStorage.setItem(KEY,JSON.stringify(a.slice(-KEEP))); }catch(e){} }
function sort(list){
  var p={seite:[],thema:[],blog:[],spiel:[]}, had={};
  list.forEach(function(x){
    var g=x[0], u=x[3]; if(typeof u!=="string"||/^https?:/.test(u)||had[u]) return;
    var k=g==="t"||/^thema\//.test(u)?"thema":g==="g"||PLAY.test(u)?"spiel":g==="s"?(/^blog\/[^\/#]+\/$/.test(u)&&!/^blog\/(bibliothek|neu)\/$/.test(u)?"blog":"seite"):"";
    if(!k||SKIP.test(u)) return; had[u]=1; p[k].push(u);
  });
  return p;
}
function load(){
  if(pools) return Promise.resolve(pools);
  if(!wait) wait=fetch(BASE+"suche.json").then(function(r){ if(!r.ok) throw new Error("suche.json"); return r.json(); }).then(function(d){ pools=sort(d.i||[]); return pools; });
  wait.catch(function(){ wait=null; });
  return wait;
}
/* Ersatz ohne suche.json: alle Gateway-Links aus dem Menü der Seite */
function menu(){
  var out=[], had={};
  [].forEach.call(D.querySelectorAll("nav.site a[href],nav.gnav a[href]"),function(a){
    var u=a.href; if(u.indexOf(BASE)!==0||a.target==="_blank"||a.classList.contains("brand")) return;
    var r=u.slice(BASE.length); if(SKIP.test(r)||had[u]) return; had[u]=1; out.push(r);
  });
  return {seite:out};
}
function pick(p){
  var now=here(), old=seen(), kinds=Object.keys(p).filter(function(k){ return p[k].length; }), i, n, k, u, a, r, sum;
  if(!kinds.length) return "";
  for(n=0;n<60;n++){
    sum=0; kinds.forEach(function(x){ sum+=WEIGHT[x]||1; }); r=Math.random()*sum; k=kinds[kinds.length-1];
    for(i=0;i<kinds.length;i++){ r-=WEIGHT[kinds[i]]||1; if(r<0){ k=kinds[i]; break; } }
    u=p[k][Math.floor(Math.random()*p[k].length)]; a=abs(u);
    if(a&&a!==now&&(n>40||old.indexOf(a)<0)) return a;
  }
  return "";
}
function idle(){ busy=false; if(tab){ tab.classList.remove("gwzGo"); tab.removeAttribute("aria-busy"); } }
function leave(p){
  var u=pick(p)||pick(menu()); if(!u){ idle(); return; }
  note(u);
  var same=u.split("#")[0]===location.href.split("#")[0];
  location.href=u;
  if(same){ window.scrollTo(0,0); setTimeout(idle,500); }
}
function go(){
  if(busy) return; busy=true; if(tab){ tab.classList.add("gwzGo"); tab.setAttribute("aria-busy","true"); }
  var done=false, t=setTimeout(function(){ if(!done){ done=true; leave(menu()); } },WAIT);
  load().then(function(p){ if(!done){ done=true; clearTimeout(t); leave(p); } },function(){ if(!done){ done=true; clearTimeout(t); leave(menu()); } });
}
var css=D.createElement("style"); css.dataset.nt="1"; css.textContent=
"@keyframes gwzSpin{to{transform:rotate(360deg)}}nav .gwzTab.gwzGo svg{animation:gwzSpin .7s linear infinite}@media(prefers-reduced-motion:reduce){nav .gwzTab.gwzGo svg{animation:none;opacity:.55}}";
D.head.appendChild(css);
function build(){
  if(tab&&tab.isConnected) return true;
  var g=D.querySelector("nav.site .gameTab:not(.gwsTab),nav.gnav .gameTab:not(.gwsTab)"); if(!g) return false;
  D.documentElement.classList.add("gws2");
  tab=D.createElement("button"); tab.type="button"; tab.className="gameTab gwsTab gwzTab"; tab.title="Zufallsseite: Überrasch mich!"; tab.setAttribute("aria-label","Zufällige Gateway-Seite öffnen");
  tab.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M3 7h3.2c1.5 0 2.9.8 3.7 2l4.2 6c.8 1.2 2.2 2 3.7 2H21"/><path d="M3 17h3.2c1.5 0 2.9-.8 3.7-2l.5-.7"/><path d="M13.6 9.7l.5-.7c.8-1.2 2.2-2 3.7-2H21"/><path d="M18 4l3 3-3 3"/><path d="M18 14l3 3-3 3"/></svg>';
  g.parentNode.insertBefore(tab,g.nextSibling);
  tab.addEventListener("click",function(e){ e.preventDefault(); e.stopPropagation(); go(); });
  return true;
}
/* Das Menü der Themenseiten und des Blogs kommt erst durch thema/menu.js: so lange nachsehen, bis der Popcorn-Reiter da ist */
function start(){ if(build()) return; var n=0, iv=setInterval(function(){ if(build()||++n>40) clearInterval(iv); },150); }
if(window.GWNav) window.GWNav(start); else if(D.readyState==="loading") D.addEventListener("DOMContentLoaded",function(){ setTimeout(start,0); }); else setTimeout(start,0);
window.addEventListener("pageshow",function(e){ if(e.persisted) idle(); });
window.GWZufall={go:go};
})();
