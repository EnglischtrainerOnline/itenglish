/* Zufallsquiz: Würfel-Reiter unten in der Mitte auf jeder Seite (31.12.2026, Kips Wunsch). Ein Klick führt zu quiz/#zufall.
   Dort sucht quiz.js (lucky) ein zufälliges Thema aus allen Rubriken, das noch offene Fragen hat, zuerst eines, das in der Checkliste (Meilensteine) noch fehlt.
   Gestellt werden nur Fragen, die noch nicht gelöst sind; Punkte, gelöste Fragen und der Haken in der Checkliste entstehen wie bei jedem Quiz.
   Geladen von suche.js. Der Reiter steht rechts neben Timer, Rangliste und Farben (Abstand 54px); mit ihm rückt die ganze Reihe 27px nach links, damit sie in der Mitte bleibt.
   Seit 31.12.2026 (Kips Wunsch) bleiben alle vier Reiter auf jeder Seite stehen, auch während eines Spiels oder Quiz. Nicht da: in einem Frame, mit ?embed=, bei einer Durchsage (.an-full), beim Drucken. Ausschalten: die Zeile mit zufallsquiz.js in suche.js löschen. Nicht verwechseln mit zufall.js (Zufallsseite, Misch-Reiter oben im Menü). */
(function(){
"use strict";
if(window.GWZufallsquiz) return; window.GWZufallsquiz=1;
var D=document, BASE=(D.currentScript&&D.currentScript.src||"").replace(/zufallsquiz\.js.*$/,"");
try{ if(window.top!==window.self||/[?&]embed=/.test(location.search)) return; }catch(e){ return; }
var DICE='<svg viewBox="0 0 24 24" width="24" height="24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" aria-hidden="true"><rect x="3.5" y="3.5" width="17" height="17" rx="4"/><g fill="currentColor" stroke="none"><circle cx="8.3" cy="8.3" r="1.5"/><circle cx="15.7" cy="8.3" r="1.5"/><circle cx="12" cy="12" r="1.5"/><circle cx="8.3" cy="15.7" r="1.5"/><circle cx="15.7" cy="15.7" r="1.5"/></g></svg>';
var st=D.createElement("style"); st.id="zqCss";
st.textContent=
".zq-tab{--m:var(--th-a,#00B2CA);position:fixed;left:calc(50% + 31px);bottom:var(--lt-h,0px);z-index:45;width:46px;height:calc(40px + env(safe-area-inset-bottom));margin:0;padding:0 0 env(safe-area-inset-bottom);box-sizing:border-box;display:flex;align-items:center;justify-content:center;border-radius:14px 14px 0 0;border:2px solid #fff;border-bottom:0;background:var(--m);color:#0b1118;cursor:pointer;text-decoration:none;box-shadow:0 0 0 2px #0b1118,0 -3px 12px #000c,0 -8px 26px color-mix(in srgb,var(--m) 60%,transparent);-webkit-tap-highlight-color:transparent}"
+".zq-tab:hover,.zq-tab:focus-visible{filter:brightness(1.14) saturate(1.1)}.zq-tab:focus-visible{outline:2px solid #fff;outline-offset:2px}.zq-tab svg{display:block;width:27px;height:27px;stroke-width:2.2}"
+".zq-tab b{position:absolute;left:50%;bottom:calc(100% + 8px);transform:translateX(-50%);padding:6px 12px;border-radius:999px;background:var(--m);color:#0b1118;font:700 14px/1.2 Outfit,system-ui,sans-serif;white-space:nowrap;pointer-events:none;opacity:0;transition:opacity .15s}.zq-tab:hover b,.zq-tab:focus-visible b{opacity:1}"
/* Platz je nachdem, welche anderen Reiter da sind */
+"body:has(.lt-tab):not(:has(.rl-tab)) .zq-tab,body:has(.rl-tab):not(:has(.lt-tab)) .zq-tab{left:calc(50% + 58px)}body:has(.lt-tab):has(.rl-tab) .zq-tab{left:calc(50% + 85px)}"
+"body:not(:has(.gwcB)) .zq-tab{margin-left:-54px}"
+"body:has(.zq-tab) :is(.lt-tab,.rl-tab,.rl-plus,.gwcB,.zq-tab){translate:-27px 0}"
+"html:has(.an-full) .zq-tab{display:none}"
+"@media(prefers-reduced-motion:no-preference){.zq-tab svg{animation:zqIdle 9s ease-in-out infinite}.zq-tab:hover svg{animation:zqSpin .5s ease-in-out}.zq-tab.zq-go svg{animation:zqSpin .35s linear infinite}}"
+"@keyframes zqIdle{0%,86%,100%{transform:none}89%{transform:rotate(-16deg)}93%{transform:rotate(14deg)}97%{transform:rotate(-6deg)}}@keyframes zqSpin{to{transform:rotate(360deg)}}"
+"@media print{.zq-tab{display:none!important}}";
function start(){
  if(!D.body||D.querySelector(".zq-tab")) return;
  D.head.appendChild(st);
  var a=D.createElement("a"); a.className="zq-tab"; a.href=BASE+"quiz/#zufall"; a.title="Zufallsquiz: ein zufälliges Thema, nur Fragen, die du noch nicht gelöst hast";
  a.setAttribute("aria-label","Zufallsquiz starten: ein zufälliges Thema, nur Fragen, die du noch nicht gelöst hast");
  a.innerHTML=DICE+"<b>Zufallsquiz</b>";
  a.addEventListener("click",function(e){
    if(e.metaKey||e.ctrlKey||e.shiftKey||e.button) return;
    var same=location.href.split("#")[0]===a.href.split("#")[0];
    if(same){ e.preventDefault(); if(location.hash==="#zufall") window.dispatchEvent(new Event("hashchange")); else location.hash="zufall"; return; }
    if(window.matchMedia&&window.matchMedia("(prefers-reduced-motion: reduce)").matches) return;
    e.preventDefault(); a.classList.add("zq-go"); setTimeout(function(){ location.href=a.href; },380);   /* kurz würfeln, dann los */
  });
  D.body.appendChild(a);
  if(window.GWTabGap) try{ window.GWTabGap(); }catch(e){}
}
window.addEventListener("pageshow",function(){ var t=D.querySelector(".zq-tab"); if(t) t.classList.remove("zq-go"); });
if(D.readyState==="loading") D.addEventListener("DOMContentLoaded",start); else start();
})();
