/* Leiste rechts in der Mitte (02.01.2027, Kips Wunsch): Timer, Rangliste, Farben, Zufallsquiz, Gruppe. Vorher standen die Reiter unten in der Mitte und lagen oft auf Knöpfen und Text.
   Feste Plätze untereinander, 52px Abstand, gemessen von der Fenstermitte (top:calc(50% + …)):
     -127px Timer (.lt-tab, lesson-timer.js) · -75px Rangliste (.rl-tab, rangliste.js) · -23px Farben (.gwcB, gateway-color.js) · +29px Zufallsquiz (.zq-tab, zufallsquiz.js) · +81px Gruppe (.gg-tab, discord.js) · +139px Knopf „Zufall“ auf den Blogseiten (.bgfl, blog/blog.css)
   Form und Platz stehen in der jeweiligen Datei. Diese Datei regelt nur, was geschieht, wenn neben dem Inhalt kein Rand frei ist (Fenster unter 1240px, laufendes Spiel, Spielseiten in voller Breite):
   Dann ist nur ein schmaler Griff am Rand zu sehen (.gwr), 16px breit wie der Seitenrand der Seiten, damit er nichts verdeckt (Tippfläche 24px). Ein Tipp darauf holt die fünf Reiter heraus, ein Tipp daneben, auf einen Reiter oder Esc schiebt sie wieder weg.
   Klassen auf <html>: gwr-eng = kein freier Rand, gwr-auf = Leiste ist offen. Geladen von suche.js. */
(function(){
"use strict";
if(window.GWReiter) return; window.GWReiter=1;
var D=document, R=D.documentElement, TABS=".lt-tab,.rl-tab,.gwcB,.zq-tab,.gg-tab", grip, was;
try{ if(window.top!==window.self||/[?&]embed=/.test(location.search)) return; }catch(e){ return; }
var VOLL=/\/tech-term-(maze|hoops|cards)\//.test(location.pathname), MQ=window.matchMedia("(max-width:1239px)");
var st=D.createElement("style"); st.dataset.nt="1";
st.textContent=
".gwr{position:fixed;right:0;top:calc(50% - 36px);z-index:45;display:none;align-items:center;justify-content:center;width:calc(16px + env(safe-area-inset-right));height:72px;margin:0;padding:0 env(safe-area-inset-right) 0 0;box-sizing:border-box;border:1.5px solid #fff;border-right:0;border-radius:10px 0 0 10px;background:var(--th-a,#00B2CA);color:#0b1118;cursor:pointer;box-shadow:0 0 0 1px #0b1118,-2px 0 8px #0008;touch-action:manipulation;-webkit-tap-highlight-color:transparent}"
+".gwr:before{content:'';position:absolute;inset:0 0 0 -8px}.gwr svg{display:block;flex:none;width:12px;height:12px}.gwr:hover{filter:brightness(1.14)}.gwr:focus-visible{outline:2px solid #fff;outline-offset:2px}"
+"html.gwr-eng .gwr{display:flex}html.gwr-auf .gwr{right:calc(52px + env(safe-area-inset-right));padding-right:0;width:24px}html.gwr-auf .gwr svg{transform:scaleX(-1)}"
+"html.gwr-eng:not(.gwr-auf) :is("+TABS+"){visibility:hidden;transform:translateX(110%)}"
+"html.gwr-auf :is(.gwr,"+TABS+"){z-index:1000}"   /* über dem Menü, falls das Fenster sehr niedrig ist */
+"html.gwr-eng .rl-plus{top:auto;right:calc(16px + env(safe-area-inset-right));bottom:calc(16px + env(safe-area-inset-bottom) + var(--lt-h,0px))}"
+"html:has(.an-full) .gwr,html:has(.czp-bt:not([hidden])) .gwr{display:none}"
+"@media(prefers-reduced-motion:no-preference){html.gwr-auf :is("+TABS+"){transition:transform .18s ease-out}}"
+"@media print{.gwr{display:none!important}}";
D.head.appendChild(st);
function auf(v){ R.classList.toggle("gwr-auf",v); if(grip){ grip.setAttribute("aria-expanded",v?"true":"false"); var t=v?"Leiste schließen":"Timer, Rangliste, Farben, Zufallsquiz und Gruppe öffnen"; grip.title=t; grip.setAttribute("aria-label",t); } }
function eng(){ var v=VOLL||MQ.matches||!!(D.body&&D.body.classList.contains("playing")); if(v===was) return; was=v; R.classList.toggle("gwr-eng",v); auf(false); }
eng();
function start(){
  grip=D.createElement("button"); grip.type="button"; grip.className="gwr"; grip.lang="de";
  grip.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="3.4" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M15 5l-7 7 7 7"/></svg>';
  grip.addEventListener("click",function(e){ var v=!R.classList.contains("gwr-auf"); auf(v); if(v&&!e.detail){ var t=D.querySelector(".lt-tab:not([hidden])")||D.querySelector(".rl-tab"); if(t) t.focus({preventScroll:true}); } });
  D.body.appendChild(grip); eng(); auf(false);
  new MutationObserver(eng).observe(D.body,{attributes:true,attributeFilter:["class"]});
}
MQ.addEventListener("change",eng);
D.addEventListener("click",function(e){ if(!R.classList.contains("gwr-auf")||(grip&&grip.contains(e.target))) return; setTimeout(function(){ auf(false); },0); },true);
D.addEventListener("keydown",function(e){ if(e.key==="Escape"&&R.classList.contains("gwr-auf")){ auf(false); grip.focus({preventScroll:true}); } },true);
if(D.body) start(); else D.addEventListener("DOMContentLoaded",start);
})();
