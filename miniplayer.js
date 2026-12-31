/* Mini-Player (30.12.2026): kleines Fenster für den Film aus dem Kino. Es lässt sich an der Kopfleiste verschieben,
   an der Ecke in der Größe ändern, minimieren (nur Kopfleiste, Ton läuft weiter), maximieren (füllt das Fenster) und schließen.
   Lage und Breite merkt sich der Browser (gwMini1).
   Seit 31.12.2026 bleibt er auf JEDER Seite des IT English Gateway sichtbar (alle Teile, Themenseiten, Blog, Spiele), bis er
   von Hand geschlossen wird: Die Datei liegt im Hauptordner und wird von suche.js auf jeder Seite geladen. Der laufende Film
   steht im Tab-Speicher (sessionStorage gwMiniNow: Titel, Video, Sekunde, Teil, minimiert, pausiert). Beim Seitenwechsel
   lädt der Browser die neue Seite, deshalb wird der Player dort an derselben Sekunde neu geladen. Erlaubt der Browser den
   Start mit Ton nicht von selbst, spielt der Film beim ersten Klick oder Tastendruck auf der Seite weiter.
   window.GWMini:
     open({title, sub, ids, t, i})  ids = YouTube-IDs der Teile mit Komma, t = Sekunde, i = Teil
     close(), isOpen()
     url(ids, t, i, auto)  Adresse des Players ab Sekunde t in Teil i
     track(iframe, basis, ab, warten)  liest Sekunde, Teil und Zustand aus einem YouTube-Player mit enablejsapi=1 und springt an die Sekunde ab: {time(), index(), state(), play(), stop()}
   „Zurück auf die Leinwand“: gwMiniBack (sessionStorage) = {ids,t,i}; p-edutainment.js spielt dort weiter (window.GWKino.back). */
(function(){
"use strict";
if(window.GWMini) return;
var YT="https://www.youtube-nocookie.com", KEY="gwMini1", NOW="gwMiniNow", BACK="gwMiniBack", PAD=8, MINW=240, BARW=320, MAXAGE=6*36e5;
var BASE=(document.currentScript&&document.currentScript.src||"").replace(/miniplayer\.js.*$/,"");
var el=null, body=null, ttl=null, sub=null, bMin=null, bMax=null, frame=null, tr=null, job=null, paused=false, timer=0, hint=0, hinted=false;
var S={x:null,y:null,w:400}, mode="normal";
try{ var o=JSON.parse(localStorage.getItem(KEY)||"null"); if(o&&typeof o.w==="number"){ S.w=o.w; if(typeof o.x==="number"&&typeof o.y==="number"){ S.x=o.x; S.y=o.y; } } }catch(e){}
function save(){ try{ localStorage.setItem(KEY,JSON.stringify(S)); }catch(e){} }
function vw(){ return document.documentElement.clientWidth||window.innerWidth; }
function vh(){ return window.innerHeight; }

/* ---------- Sekunde und Teil aus dem YouTube-Player ---------- */
function url(ids,t,i,auto){
  var a=String(ids).split(","); i=Math.min(a.length-1,Math.max(0,i||0)); a=a.slice(i); t=Math.floor(t||0);
  return YT+"/embed/"+a[0]+"?autoplay="+(auto===false?0:1)+"&rel=0&playsinline=1&iv_load_policy=3&hl=de&cc_load_policy=1&cc_lang_pref=en&enablejsapi=1&origin="+encodeURIComponent(location.origin)+(t>5?"&start="+(t-2):"")+(a.length>1?"&playlist="+a.join(","):"");
}
/* warten: erst springen, wenn der Film wirklich läuft (pausiert übernommener Film, oder der Browser hat den Start mit Ton noch nicht erlaubt) */
function track(f,base,from,hold){
  var d={t:0,i:0,ok:false}, n=0, iv=0, want=from>5?from-2:0, tries=0, lastTry=0;
  function cmd(fn,args){ try{ f.contentWindow.postMessage(JSON.stringify({event:"command",func:fn,args:args||[]}),YT); }catch(e){} }
  /* YouTube beachtet start= in der Adresse nicht immer (live gemessen): deshalb zusätzlich an die Stelle springen, sobald der Player meldet */
  function seek(){
    if(!want) return; if(hold&&d.s!==1&&d.s!==3) return;
    if(d.t>=want-3||tries>=5){ want=0; return; }
    var now=Date.now(); if(now-lastTry<1500) return; lastTry=now; tries++;
    cmd("seekTo",[want,true]);
  }
  function ping(){ if(d.ok||++n>40){ clearInterval(iv); return; } try{ f.contentWindow.postMessage('{"event":"listening","id":"gw","channel":"widget"}',YT); }catch(e){} }
  function on(e){
    if(e.origin!==YT||!f.contentWindow||e.source!==f.contentWindow) return;
    var m; try{ m=typeof e.data==="string"?JSON.parse(e.data):e.data; }catch(x){ return; }
    var i=m&&m.info; if(!i) return; d.ok=true;
    if(typeof i.playerState==="number") d.s=i.playerState;
    if(typeof i.currentTime==="number") d.t=i.currentTime;
    if(typeof i.playlistIndex==="number"&&i.playlistIndex>=0){ if(i.playlistIndex!==d.i&&typeof i.currentTime!=="number") d.t=0; d.i=i.playlistIndex; }
    if(typeof i.currentTime==="number"||typeof i.playerState==="number") seek();
  }
  f.addEventListener("load",function(){ clearInterval(iv); n=0; iv=setInterval(ping,500); ping(); });
  window.addEventListener("message",on);
  return {time:function(){ return want?Math.max(hold?from:want,d.t):d.t; }, index:function(){ return (base||0)+d.i; }, state:function(){ return d.s; }, play:function(){ cmd("playVideo"); }, stop:function(){ clearInterval(iv); window.removeEventListener("message",on); }};
}

/* ---------- Aussehen ---------- */
var CSS=
"#gwMini{position:fixed;z-index:9500;left:0;top:0;margin:0;padding:0;display:flex;flex-direction:column;box-sizing:border-box;max-width:calc(100vw - 16px);border:1px solid var(--line,#243443);border-radius:12px;overflow:hidden;background:var(--surface,#111923);color:var(--text,#E8F0F5);font:500 14px/1.3 var(--body,Outfit,system-ui,sans-serif);box-shadow:0 18px 50px rgba(0,0,0,.55),0 0 0 1px rgba(0,178,202,.12)}"+
"#gwMini[hidden]{display:none}"+
"#gwMini .gm-bar{display:flex;align-items:center;gap:2px;min-height:40px;padding:0 4px 0 0;background:var(--surface2,#17232F);border-bottom:1px solid var(--line,#243443)}"+
"#gwMini .gm-grip{flex:1;min-width:0;display:flex;align-items:center;gap:9px;align-self:stretch;padding:0 6px 0 11px;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;border-radius:11px 0 0 0;outline-offset:-2px}"+
"#gwMini.drag .gm-grip{cursor:grabbing}"+
"#gwMini .gm-dots{flex:none;width:8px;height:14px;opacity:.55;background:radial-gradient(circle,currentColor 1.1px,transparent 1.5px) 0 0/4px 5px}"+
"#gwMini .gm-tx{min-width:0;display:flex;flex-direction:column}"+
"#gwMini .gm-ti{overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font:600 13.5px/1.25 var(--display,Outfit,system-ui,sans-serif)}"+
"#gwMini .gm-su{overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font-size:11.5px;color:var(--muted,#93A8B8)}"+
"#gwMini .gm-bar button{flex:none;width:32px;height:32px;padding:0;border:0;border-radius:8px;background:transparent;color:var(--muted,#93A8B8);cursor:pointer;display:grid;place-items:center}"+
"#gwMini .gm-bar button:hover,#gwMini .gm-bar button:focus-visible{background:rgba(0,178,202,.14);color:var(--accent,#00B2CA)}"+
"#gwMini .gm-bar button.gm-x:hover,#gwMini .gm-bar button.gm-x:focus-visible{background:rgba(255,90,100,.16);color:#ff7b86}"+
"#gwMini .gm-bar svg{width:16px;height:16px}"+
"#gwMini .gm-body{position:relative;aspect-ratio:16/9;background:#000}"+
"#gwMini .gm-body iframe{position:absolute;inset:0;width:100%;height:100%;border:0;background:#000}"+
"#gwMini.drag .gm-body iframe{pointer-events:none}"+
"#gwMini .gm-size{position:absolute;right:0;bottom:0;width:14px;height:14px;padding:0;border:0;background:linear-gradient(135deg,transparent 0 55%,rgba(255,255,255,.55) 55% 62%,transparent 62% 74%,rgba(255,255,255,.55) 74% 81%,transparent 81%);cursor:nwse-resize;touch-action:none;opacity:.7}"+
"#gwMini .gm-size:hover,#gwMini .gm-size:focus-visible{opacity:1}"+
"#gwMini.min .gm-bar{border-bottom:0}"+
"#gwMini.min .gm-body{aspect-ratio:auto;height:0}"+
"#gwMini.min .gm-size,#gwMini.max .gm-size{display:none}"+
"#gwMini.max{left:12px!important;top:12px!important;width:auto!important;right:12px;bottom:12px;max-width:none}"+
"#gwMini.max .gm-body{aspect-ratio:auto;flex:1}"+
"#gwMini.max .gm-grip{cursor:default}"+
"@media (max-width:520px){#gwMini.max{left:0!important;top:0!important;right:0;bottom:0;border-radius:0;border:0}}"+
"@media print{#gwMini{display:none}}";
var ICON={
  back:'<path d="M4 6h16v10H4z"/><path d="M9 20h6M12 16v4"/><path d="M10 9l3 2-3 2z" fill="currentColor"/>',
  min:'<path d="M6 18h12"/>',
  max:'<rect x="5" y="5" width="14" height="14" rx="2"/>',
  rest:'<rect x="5" y="9" width="10" height="10" rx="2"/><path d="M9 9V7a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-2"/>',
  x:'<path d="M6 6l12 12M18 6L6 18"/>'
};
function svg(k){ return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+ICON[k]+'</svg>'; }
function btn(cls,label,icon){ var b=document.createElement("button"); b.type="button"; b.className=cls; b.innerHTML=svg(icon); b.title=label; b.setAttribute("aria-label",label); return b; }

function build(){
  var st=document.createElement("style"); st.textContent=CSS; document.head.appendChild(st);
  el=document.createElement("section"); el.id="gwMini"; el.hidden=true; el.setAttribute("aria-label","Mini-Player");
  var bar=document.createElement("div"); bar.className="gm-bar";
  var grip=document.createElement("div"); grip.className="gm-grip"; grip.tabIndex=0; grip.setAttribute("role","group");
  grip.setAttribute("aria-label","Mini-Player verschieben: ziehen oder Pfeiltasten"); grip.title="Ziehen zum Verschieben · Doppelklick: maximieren";
  grip.innerHTML='<span class="gm-dots" aria-hidden="true"></span><span class="gm-tx"><span class="gm-ti"></span><span class="gm-su"></span></span>';
  ttl=grip.querySelector(".gm-ti"); sub=grip.querySelector(".gm-su");
  var bBack=btn("gm-back","Zurück auf die Leinwand im Kino","back");
  bMin=btn("gm-min","Minimieren","min"); bMax=btn("gm-max","Maximieren","max");
  var bX=btn("gm-x","Mini-Player schließen","x");
  bar.appendChild(grip); bar.appendChild(bBack); bar.appendChild(bMin); bar.appendChild(bMax); bar.appendChild(bX);
  body=document.createElement("div"); body.className="gm-body";
  var size=document.createElement("button"); size.type="button"; size.className="gm-size"; size.title="Größe ändern"; size.setAttribute("aria-label","Größe ändern: ziehen oder Pfeiltasten links und rechts");
  el.appendChild(bar); el.appendChild(body); el.appendChild(size);
  document.body.appendChild(el);

  bX.addEventListener("click",close);
  bMin.addEventListener("click",function(){ setMode(mode==="min"?"normal":"min"); });
  bMax.addEventListener("click",function(){ setMode(mode==="max"?"normal":"max"); });
  bBack.addEventListener("click",function(){
    var j=job, t=tr?tr.time():0, i=tr?tr.index():0; close(); if(!j) return;
    try{ sessionStorage.setItem(BACK,JSON.stringify({ids:j.ids,t:t,i:i})); }catch(e){}
    if(window.GWKino&&window.GWKino.back){ window.GWKino.back(); return; }        /* Kino ist schon geladen */
    if(document.getElementById("page-edutainment")) location.hash="#edutainment";  /* Hauptteil: lazy.js lädt das Kino, es liest gwMiniBack */
    else location.href=BASE+"gateway/#edutainment";                               /* anderer Teil des Gateways */
  });
  grip.addEventListener("dblclick",function(){ setMode(mode==="max"?"normal":"max"); });
  el.addEventListener("keydown",function(e){ if(e.key==="Escape"&&mode==="max"){ setMode("normal"); e.stopPropagation(); } });

  /* Verschieben */
  var d=null;
  grip.addEventListener("pointerdown",function(e){
    if(mode==="max"||e.button>0) return;
    var r=el.getBoundingClientRect(); d={id:e.pointerId,dx:e.clientX-r.left,dy:e.clientY-r.top};
    try{ grip.setPointerCapture(e.pointerId); }catch(x){} el.classList.add("drag");
  });
  grip.addEventListener("pointermove",function(e){ if(!d||e.pointerId!==d.id) return; place(e.clientX-d.dx,e.clientY-d.dy); });
  function drop(e){ if(!d||e.pointerId!==d.id) return; d=null; el.classList.remove("drag"); save(); }
  grip.addEventListener("pointerup",drop); grip.addEventListener("pointercancel",drop);
  grip.addEventListener("keydown",function(e){
    var k={ArrowLeft:[-24,0],ArrowRight:[24,0],ArrowUp:[0,-24],ArrowDown:[0,24]}[e.key]; if(!k||mode==="max") return;
    e.preventDefault(); var r=el.getBoundingClientRect(); place(r.left+k[0],r.top+k[1]); save();
  });
  /* Größe */
  var z=null;
  size.addEventListener("pointerdown",function(e){ if(e.button>0) return; z={id:e.pointerId,x:e.clientX,w:el.getBoundingClientRect().width}; try{ size.setPointerCapture(e.pointerId); }catch(x){} el.classList.add("drag"); e.preventDefault(); });
  size.addEventListener("pointermove",function(e){ if(!z||e.pointerId!==z.id) return; width(z.w+e.clientX-z.x); });
  function done(e){ if(!z||e.pointerId!==z.id) return; z=null; el.classList.remove("drag"); save(); }
  size.addEventListener("pointerup",done); size.addEventListener("pointercancel",done);
  size.addEventListener("keydown",function(e){ var k={ArrowLeft:-32,ArrowRight:32}[e.key]; if(!k) return; e.preventDefault(); width(el.getBoundingClientRect().width+k); save(); });
  window.addEventListener("resize",function(){ if(el.hidden) return; fit(); });
}
/* ---------- Der laufende Film bleibt über Seitenwechsel erhalten ---------- */
function read(){ try{ var o=JSON.parse(sessionStorage.getItem(NOW)||"null"); if(o&&o.ids&&Date.now()-(o.at||0)<MAXAGE) return o; }catch(e){} return null; }
function forget(){ try{ sessionStorage.removeItem(NOW); }catch(e){} }
function remember(){
  if(!job||!tr||!el||el.hidden) return;
  var s=tr.state(); if(s===2) paused=true; else if(s===1||s===3) paused=false;
  if(s===1&&(hint||hinted)){ clearTimeout(hint); hint=0; hinted=false; sub.textContent=job.sub||""; sub.hidden=!job.sub; }
  try{ sessionStorage.setItem(NOW,JSON.stringify({title:job.title,sub:job.sub,ids:job.ids,t:Math.floor(tr.time()),i:tr.index(),min:mode==="min",p:paused,at:Date.now()})); }catch(e){}
}
/* Start mit Ton vom Browser noch nicht erlaubt: der erste Klick oder Tastendruck auf der Seite spielt weiter */
function nudge(){ if(!tr||paused) return; var s=tr.state(); if(s===undefined||s===-1||s===5) tr.play(); }
function resume(){
  if(window.top!==window.self||/[?&]embed=/.test(location.search)) return;
  var o=read(); if(!o){ if(el&&!el.hidden){ drop_(); el.hidden=true; } return; }
  open({title:o.title,sub:o.sub,ids:o.ids,t:o.t,i:o.i},{paused:!!o.p,min:!!o.min,hold:true});
}
/* Breite: höchstens so breit und hoch, dass das Fenster ganz sichtbar bleibt */
function maxW(){ return Math.max(MINW,Math.min(vw()-2*PAD,(vh()-2*PAD-42)*16/9)); }
function width(w){ S.w=Math.round(Math.max(MINW,Math.min(maxW(),w))); el.style.width=S.w+"px"; var r=el.getBoundingClientRect(); place(r.left,r.top); }
function place(x,y){
  var r=el.getBoundingClientRect();
  x=Math.max(PAD,Math.min(vw()-r.width-PAD,x)); y=Math.max(PAD,Math.min(vh()-r.height-PAD,y));
  el.style.left=Math.round(x)+"px"; el.style.top=Math.round(y)+"px";
  if(mode!=="max"){ S.x=Math.round(x); S.y=Math.round(y); }
}
function fit(){
  if(mode==="max") return;
  el.style.width=(mode==="min"?Math.min(BARW,Math.min(S.w,maxW())):Math.min(S.w,maxW()))+"px";
  var r=el.getBoundingClientRect();
  if(S.x===null) place(vw()-r.width-16,vh()-r.height-16); else place(S.x,S.y);
}
/* Wechsel der Größe: Die Ecke, die dem Fensterrand am nächsten liegt, bleibt stehen */
function setMode(m){
  var a=el.getBoundingClientRect(), right=a.left+a.width/2>vw()/2, low=a.top+a.height/2>vh()/2, was=mode;
  mode=m; el.classList.toggle("min",m==="min"); el.classList.toggle("max",m==="max");
  bMin.innerHTML=svg(m==="min"?"rest":"min"); var l=m==="min"?"Wiederherstellen":"Minimieren"; bMin.title=l; bMin.setAttribute("aria-label",l);
  bMax.innerHTML=svg(m==="max"?"rest":"max"); l=m==="max"?"Verkleinern":"Maximieren"; bMax.title=l; bMax.setAttribute("aria-label",l);
  if(m==="max") return;
  if(was==="max"){ fit(); remember(); return; }
  el.style.width=(m==="min"?Math.min(BARW,S.w):Math.min(S.w,maxW()))+"px";
  var b=el.getBoundingClientRect();
  place(a.left+(right?a.width-b.width:0),a.top+(low?a.height-b.height:0)); save();
}

function open(j,o){
  o=o||{};
  if(!el) build();
  drop_(); job=j; paused=!!o.paused;
  ttl.textContent=j.title||"Film"; sub.textContent=j.sub||""; sub.hidden=!j.sub;
  frame=document.createElement("iframe"); frame.title="Mini-Player: "+(j.title||"Film");
  frame.allow="autoplay; fullscreen; encrypted-media; picture-in-picture"; frame.allowFullscreen=true;
  frame.referrerPolicy="strict-origin-when-cross-origin";           /* YouTube verlangt die Herkunft der Seite (sonst Fehler 153) */
  tr=track(frame,j.i||0,j.t||0,!!o.hold); frame.src=url(j.ids,j.t||0,j.i||0,!paused);
  body.appendChild(frame);
  el.hidden=false; if(mode!=="normal") setMode("normal"); fit(); if(o.min) setMode("min");
  if(o.hold&&!paused) hint=setTimeout(function(){ hint=0; if(!tr) return; var s=tr.state(); if(s===1||s===3) return; hinted=true; sub.textContent="Zum Weiterschauen einmal klicken"; sub.hidden=false; },3500);
  remember(); timer=setInterval(remember,1000);
}
function drop_(){ clearInterval(timer); timer=0; clearTimeout(hint); hint=0; hinted=false; if(tr){ tr.stop(); tr=null; } if(frame){ frame.remove(); frame=null; } job=null; }
/* Schließen von Hand (X, Zurück auf die Leinwand, neuer Film auf der Leinwand): erst dann ist der Film vergessen */
function close(){ forget(); if(!el||el.hidden) return; drop_(); el.hidden=true; }
window.GWMini={open:open, close:close, isOpen:function(){ return !!(el&&!el.hidden); }, track:track, url:url};
document.addEventListener("pointerdown",nudge,true); document.addEventListener("keydown",nudge,true);
window.addEventListener("pagehide",remember);
document.addEventListener("visibilitychange",function(){ if(document.hidden) remember(); });
window.addEventListener("pageshow",function(e){ if(e.persisted) resume(); });   /* Zurück-Taste: Seite kommt aus dem Speicher des Browsers */
if(document.body) resume(); else document.addEventListener("DOMContentLoaded",resume);
})();
