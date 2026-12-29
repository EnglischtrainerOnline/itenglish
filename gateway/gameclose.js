/* Schließen-Knopf (X) für alle Spiele des Gateways.
   Ein Klick beendet die Runde (oder den Sofa-Modus), verlässt das Vollbild und zeigt wieder den Startbildschirm des Spiels.
   Steht ein Spiel schon auf dem Startbildschirm, ist das X nur im Vollbild zu sehen und verlässt es.
   Neues Spiel: eine Zeile in L: box = Spielfläche, t = Wort im Knopf (ohne t: "Spiel"; Prüfungstrainer und Tests: "Test"), on = läuft etwas?, full = Vollbild-Klasse, end = beenden, off = Knopf, der das Vollbild verlässt, at = Element, an dessen oberer Kante das X sitzt (ohne Treffer: oben in der Spielfläche).
   Spielshows (quizshows.js), IT-Jeopardy (gamezone.js) und die eigenen Spielseiten haben ihr X selbst. */
(function(){
"use strict";
function q(b,s){ return b.querySelector(s); }
function vis(e){ return !!e&&!e.hidden; }
/* Aktion des Spiels auslösen, auch wenn gerade kein passender Knopf auf der Seite steht */
function fire(b,k,v){ var t=document.createElement("button"); t.type="button"; t.hidden=true; t.setAttribute(k,v); b.appendChild(t); t.click(); if(t.parentNode) t.parentNode.removeChild(t); }
function sofaOff(b){ var s=q(b,"[data-gsf=off],[data-act=sofaoff]"); if(s) s.click(); return !!s; }
var L=[];
["xVQuiz vq","xSQuiz sq","xPQuiz pq","xLQuiz lq","xHQuiz hq","xRQuiz rq","xTense tn"].forEach(function(x){
  var r=x.split(" ")[0], p=x.split(" ")[1];
  function on(b){ var s=q(b,"."+p+"-stage"); return !!(s&&s.firstChild&&!q(s,"."+p+"-start")); }
  L.push({box:"#"+r+" ."+p+"-arena",full:p+"-full",off:"."+p+"-fsexit",at:".gsc:not(.gsc-gone),."+p+"-stage",on:on,
    end:function(b){ if(sofaOff(b)) return; fire(b,"data-act","quit"); if(on(b)) fire(b,"data-act","quit"); }});
});
L.push({box:"#pxArena",t:"Test",full:"px-full",off:".px-fsexit",at:".xr-none",on:function(b){ return !!q(b,"#pxStage>*")&&!q(b,"#pxProf"); },end:function(b){ if(!sofaOff(b)) fire(b,"data-act","home"); }});
L.push({box:"#gx",full:"gx-full",off:".gx-fsexit",at:".gsc:not(.gsc-gone),#gxRun",on:function(b){ return vis(q(b,"#gxRun")); },end:function(b){ if(!sofaOff(b)) fire(b,"id","gxBack2"); }});
L.push({box:"#xTest",t:"Test",full:"ts-full",off:".ts-fsexit",at:".tg,.xq",on:function(b){ return !!q(b,".tg,.xq")&&!q(b,".tg-in"); },end:function(b){ b.dispatchEvent(new CustomEvent("gw:close")); }});
L.push({box:"#tbApp",t:"Test",full:"tb-full",off:".tb-fsexit",at:".gsc:not(.gsc-gone),.vt-top,.tb-end",on:function(b){ return !!q(b,".vt-opts,.tb-end"); },end:function(b){ fire(b,"data-act","setup"); }});
/* Tipptrainer und Satzbau sind immer spielbereit, deshalb nur im Vollbild */
L.push({box:"#xTipp .tt-arena",full:"tt-full",off:"#ttFull",on:function(){ return false; }});
L.push({box:"#xSatzbau",full:"full",off:"[data-a=full]",on:function(){ return false; },end:sofaOff});

var CSS=":where(.gw-xh){position:relative}"
+".gw-x{position:absolute;right:10px;z-index:9;display:inline-flex;align-items:center;justify-content:center;width:44px!important;height:44px;min-height:0;margin:0!important;padding:0!important;border-radius:50%;border:2px solid #E8F0F5;background:#0b131b;color:#fff;cursor:pointer;box-shadow:0 3px 14px rgba(0,0,0,.5)}"
+".gw-x svg{width:20px;height:20px;pointer-events:none}.gw-x:hover{background:#E5484D;border-color:#fff}.gw-x:focus-visible{outline:3px solid #fff;outline-offset:2px}.gw-x[hidden]{display:none!important}"
+".gw-x.gw-xf{position:fixed;top:12px!important;right:14px;z-index:9002}"
/* Vollbild-Knopf der Spiele rückt neben das X und gibt sein eigenes ✕ ab, damit es nur ein X gibt */
+".gw-xh [class$='-fsexit']{right:68px!important}.gw-xh [class$='-fsexit']>span{display:none!important}"
+"#xTest.gw-xh:not(.ts-full) .tg-hud{padding-right:64px}#xTipp .tt-arena.tt-full .ta-mood{margin-right:clamp(0px,calc(62px - (100vw - 1180px)/2),62px)}@media(max-width:900px){#xTipp .tt-arena.tt-full{padding-top:62px!important}}#xSatzbau.full .snc-top{padding-right:58px}"
+"@media print{.gw-x{display:none!important}}";
function css(){ if(document.getElementById("gwxCss")) return; var s=document.createElement("style"); s.id="gwxCss"; s.textContent=CSS; document.head.appendChild(s); }

function upd(g){
  var b=g.b, f=b.classList.contains(g.full), on=g.on(b), x=g.x;
  if(!x){ x=g.x=document.createElement("button"); x.type="button"; x.className="gw-x"; x.innerHTML='<svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M3.5 3.5l13 13M16.5 3.5l-13 13"/></svg>';
    x.addEventListener("click",function(e){ e.stopPropagation(); close(g); }); }
  if(x.parentNode!==b) b.appendChild(x);
  var t=on?(g.t||"Spiel")+" beenden":"Vollbild beenden";
  if(x.title!==t){ x.title=t; x.setAttribute("aria-label",t); }
  if(x.hidden===(on||f)) x.hidden=!(on||f);
  if(x.classList.contains("gw-xf")!==f) x.classList.toggle("gw-xf",f);
  if(on&&!f){ var l=b.querySelectorAll(g.at), y=0; for(var i=0;i<l.length;i++) if(l[i].offsetHeight){ y=l[i].getBoundingClientRect().top-b.getBoundingClientRect().top-b.clientTop+b.scrollTop; break; } y=Math.round(y+8)+"px"; if(x.style.top!==y) x.style.top=y; }
}
function close(g){
  var b=g.b;
  if(g.on(b)||g.end===sofaOff) g.end(b);
  if(b.classList.contains(g.full)){ var o=q(b,g.off); if(o) o.click(); }
  upd(g);
  /* Startbildschirm in den Blick holen, falls die Runde weiter unten endete */
  try{ if(b.getBoundingClientRect().top<0) b.scrollIntoView({block:"start"}); }catch(e){}
}
function mount(){
  L.forEach(function(g){
    var b=document.querySelector(g.box); if(!b||g.b===b) return;
    css(); g.b=b; g.x=null; b.classList.add("gw-xh");
    var w=0; function soon(){ if(!w) w=requestAnimationFrame(function(){ w=0; upd(g); }); }
    new MutationObserver(soon).observe(b,{childList:true,subtree:true,attributes:true,attributeFilter:["class","hidden"]});
    if(window.ResizeObserver) new ResizeObserver(soon).observe(b);
    upd(g);
  });
}
/* Die Spiele bauen ihre Fläche erst beim Öffnen der Seite auf */
var m=0; new MutationObserver(function(){ if(!m) m=setTimeout(function(){ m=0; mount(); },120); }).observe(document.body,{childList:true,subtree:true});
mount();
})();
