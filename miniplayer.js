/* Mini-Player (30.12.2026): kleines Fenster für den Film aus dem Kino. Es lässt sich an der Kopfleiste verschieben,
   an der Ecke in der Größe ändern, minimieren (nur Kopfleiste, Ton läuft weiter), maximieren (füllt das Fenster) und schließen.
   Lage und Breite merkt sich der Browser (gwMini1).
   Seit 31.12.2026 bleibt er auf JEDER Seite des IT English Gateway sichtbar (alle Teile, Themenseiten, Blog, Spiele), bis er
   von Hand geschlossen wird: Die Datei liegt im Hauptordner und wird von suche.js auf jeder Seite geladen. Der laufende Film
   steht im Tab-Speicher (sessionStorage gwMiniNow: Titel, Video, Sekunde, Teil, minimiert, pausiert). Beim Seitenwechsel
   lädt der Browser die neue Seite, deshalb wird der Player dort an derselben Sekunde neu geladen. Erlaubt der Browser den
   Start mit Ton nicht von selbst, spielt der Film beim ersten Klick oder Tastendruck auf der Seite weiter.
   Wunsch von Kip, 31.12.2026 (zweiter Schritt): Das Fenster ist auf jeder Seite VON ANFANG AN OFFEN und bleibt offen, bis jemand es selbst
   schließt (X); dann bleibt es zu, auch nach dem Neuladen (gwMini1: o=false). Wieder öffnen: Knopf mit dem Fenster-Symbol in der
   Adress- und Suchleiste (adressleiste.js) oder „Mini-Player“ im Kino. Ohne Inhalt zeigt es eine Startseite mit Kacheln.
   Wunsch von Kip, 31.12.2026 (dritter Schritt, kompakte Startseite): Das Fenster startet MINIMIERT (nur die Kopfleiste, unten rechts über den Reitern)
   und öffnet sich erst, wenn jemand es selbst vergrößert; danach bleibt es so, wie es zuletzt war (gwMini1: m, v=2). Wer es geschlossen hat, sieht es weiter nicht.
   Ältere gespeicherte Zustände ohne v=2 starten einmal minimiert.
   Inhalt: Film aus dem Kino, irgendein YouTube-Video (Link ins Adressfeld) oder eine Website (ersetzt den früheren Gateway-Browser).
   Auch die Website steht im Tab-Speicher (gwMiniNow: web) und wird auf der nächsten Seite wieder geladen.
   window.GWMini:
     open({title, sub, ids, t, i})  ids = YouTube-IDs der Teile mit Komma, t = Sekunde, i = Teil  (Film aus dem Kino)
     show(adresse)   Website oder YouTube-Video zeigen (öffnet das Fenster)
     toggle()        öffnen oder schließen (wie X: bleibt dann zu)
     stop()          Video beenden, das Fenster bleibt offen mit der Startseite (Kino: nie zwei Filme gleichzeitig)
     close(), isOpen()
     url(ids, t, i, auto)  Adresse des Players ab Sekunde t in Teil i
     track(iframe, basis, ab, warten)  liest Sekunde, Teil und Zustand aus einem YouTube-Player mit enablejsapi=1 und springt an die Sekunde ab: {time(), index(), state(), play(), stop()}
   Wunsch von Kip, 1.1.2027: Knopf „Ton aus / Ton an“ in der Kopfleiste (nur bei einem YouTube-Video), auch im minimierten Zustand erreichbar.
   Die Wahl gilt auf allen Seiten weiter (gwMini1: q). Wer im YouTube-Player selbst stumm schaltet, sieht das auch am Knopf.
   url(…, stumm) und track(…).mute(an) / .muted() sind dafür neu.
   Ebenfalls 1.1.2027: (1) Die Zustände am Fenster heißen gwm-vid, gwm-web, gwm-min, gwm-max, gwm-drag. Vorher „vid“: Im Hauptteil (gateway/) gibt es
   schon eine Klasse .vid (YouTube-Symbol, 32 px hoch); sie drückte das Fenster dort auf einen Streifen zusammen, sobald ein Video lief.
   (2) Ein Klick auf die minimierte Kopfleiste öffnet das Fenster. (3) Ist das Fenster geschlossen, steht unten rechts ein runder Knopf
   (#gwMiniGo) zum Öffnen: So lässt sich der Mini-Player auf jeder Seite starten, auch auf der Startseite, wo die Adressleiste eingeklappt ist.
   „Zurück auf die Leinwand“: gwMiniBack (sessionStorage) = {ids,t,i}; p-edutainment.js spielt dort weiter (window.GWKino.back). */
(function(){
"use strict";
if(window.GWMini) return;
var YT="https://www.youtube-nocookie.com", KEY="gwMini1", NOW="gwMiniNow", BACK="gwMiniBack", PAD=8, MINW=260, BARW=320, MAXAGE=6*36e5;
var D=document, TOPWIN=true;
try{ if(window.top!==window.self) TOPWIN=false; }catch(e){ TOPWIN=false; }
if(/[?&]embed=/.test(location.search)) TOPWIN=false;
var BASE=(document.currentScript&&document.currentScript.src||"").replace(/miniplayer\.js.*$/,"");
var el=null, body=null, ttl=null, sub=null, bMin=null, bMax=null, bBack=null, bMute=null, muteAt=0, muteSet=false, frame=null, tr=null, job=null, paused=false, timer=0, hint=0, hinted=false;
var go_=null, styled=false, adr=null, note=null, home=null, bPrev=null, bNext=null, bTab=null, hist=[], pos=-1, web="";
/* S: x, y, w = Lage und Breite · o = offen (false nur nach dem Schließen von Hand) · m = "min", wenn minimiert · v = 2 seit dem Start im minimierten Zustand · q = Ton aus */
var S={x:null,y:null,w:400,o:true,m:"",v:2,q:false}, mode="normal", FRESH=true;
try{ var o=JSON.parse(localStorage.getItem(KEY)||"null"); if(o&&typeof o.w==="number"){ S.w=o.w; if(typeof o.x==="number"&&typeof o.y==="number"){ S.x=o.x; S.y=o.y; } S.q=o.q===true; if("o" in o){ S.o=o.o!==false; if(o.v===2){ FRESH=false; S.m=o.m==="min"?"min":""; } } } }catch(e){}
function esc(s){ return String(s).replace(/[&<>"]/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
function host(u){ try{ return new URL(u).hostname.replace(/^www\./,""); }catch(e){ return u; } }
function save(){ try{ localStorage.setItem(KEY,JSON.stringify(S)); }catch(e){} }
function vw(){ return document.documentElement.clientWidth||window.innerWidth; }
/* Unten bleibt ein Streifen frei: dort stehen auf jeder Seite die vier Reiter (Timer, Rangliste, Farben, Zufallsquiz) und, wenn offen, die Timer-Leiste. Das Fenster liegt nie darüber (31.12.2026, Kips Wunsch). */
function vh(){ var b=0; try{ b=parseFloat(getComputedStyle(document.documentElement).getPropertyValue("--lt-h"))||0; }catch(e){} return window.innerHeight-(window.innerHeight>320?44+b:0); }

/* ---------- Sekunde und Teil aus dem YouTube-Player ---------- */
function url(ids,t,i,auto,mute){
  var a=String(ids).split(","); i=Math.min(a.length-1,Math.max(0,i||0)); a=a.slice(i); t=Math.floor(t||0);
  return YT+"/embed/"+a[0]+"?autoplay="+(auto===false?0:1)+"&rel=0&playsinline=1&iv_load_policy=3&hl=de&cc_load_policy=1&cc_lang_pref=en&enablejsapi=1&origin="+encodeURIComponent(location.origin)+(mute?"&mute=1":"")+(t>5?"&start="+(t-2):"")+(a.length>1?"&playlist="+a.join(","):"");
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
    if(typeof i.muted==="boolean") d.m=i.muted;
    if(typeof i.currentTime==="number") d.t=i.currentTime;
    if(typeof i.playlistIndex==="number"&&i.playlistIndex>=0){ if(i.playlistIndex!==d.i&&typeof i.currentTime!=="number") d.t=0; d.i=i.playlistIndex; }
    if(typeof i.currentTime==="number"||typeof i.playerState==="number") seek();
  }
  f.addEventListener("load",function(){ clearInterval(iv); n=0; iv=setInterval(ping,500); ping(); });
  window.addEventListener("message",on);
  return {time:function(){ return want?Math.max(hold?from:want,d.t):d.t; }, index:function(){ return (base||0)+d.i; }, state:function(){ return d.s; }, play:function(){ cmd("playVideo"); }, mute:function(on){ cmd(on?"mute":"unMute"); }, muted:function(){ return d.m; }, ready:function(){ return d.ok; }, stop:function(){ clearInterval(iv); window.removeEventListener("message",on); }};
}

/* ---------- Aussehen ---------- */
var CSS=
"#gwMini,#gwMini *{box-sizing:border-box}#gwMini{position:fixed;z-index:9500;left:0;top:0;margin:0;padding:0;display:flex;flex-direction:column;text-align:left;letter-spacing:normal;text-transform:none;color-scheme:dark;max-width:calc(100vw - 16px);border:1px solid var(--line,#243443);border-radius:12px;overflow:hidden;background:var(--surface,#111923);color:var(--text,#E8F0F5);font:500 14px/1.3 var(--body,Outfit,system-ui,sans-serif);box-shadow:0 18px 50px rgba(0,0,0,.55),0 0 0 1px rgba(0,178,202,.12)}"+
"#gwMini[hidden]{display:none}"+
"#gwMini .gm-bar{display:flex;align-items:center;gap:2px;min-height:40px;padding:0 4px 0 0;background:var(--surface2,#17232F);border-bottom:1px solid var(--line,#243443)}"+
"#gwMini .gm-grip{flex:1;min-width:0;display:flex;align-items:center;gap:9px;align-self:stretch;padding:0 6px 0 11px;cursor:grab;touch-action:none;user-select:none;-webkit-user-select:none;border-radius:11px 0 0 0;outline-offset:-2px}"+
"#gwMini.gwm-drag .gm-grip{cursor:grabbing}"+
"#gwMini .gm-dots{flex:none;width:8px;height:14px;opacity:.55;background:radial-gradient(circle,currentColor 1.1px,transparent 1.5px) 0 0/4px 5px}"+
"#gwMini .gm-tx{min-width:0;display:flex;flex-direction:column}"+
"#gwMini .gm-ti{overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font:600 13.5px/1.25 var(--display,Outfit,system-ui,sans-serif)}"+
"#gwMini .gm-su{overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font-size:11.5px;color:var(--muted,#93A8B8)}"+
"#gwMini .gm-bar button[hidden]{display:none}#gwMini .gm-bar button{flex:none;width:32px;height:32px;margin:0;padding:0;border:0;box-shadow:none;border-radius:8px;background:transparent;color:var(--muted,#93A8B8);cursor:pointer;display:grid;place-items:center}"+
"#gwMini .gm-bar button:hover,#gwMini .gm-bar button:focus-visible{background:rgba(0,178,202,.14);color:var(--accent,#00B2CA)}"+
"#gwMini .gm-bar button.gm-x:hover,#gwMini .gm-bar button.gm-x:focus-visible{background:rgba(255,90,100,.16);color:#ff7b86}"+
"#gwMini .gm-bar button.gm-mute[aria-pressed=true]{color:var(--gwm,#F7A541)}"+
"#gwMini .gm-bar svg{width:16px;height:16px}"+
"#gwMini .gm-nav{display:flex;align-items:center;gap:2px;min-height:38px;padding:3px 4px;background:var(--surface,#111923);border-bottom:1px solid var(--line,#243443)}"+
"#gwMini .gm-nav button,#gwMini .gm-nav a{flex:none;width:30px;height:30px;padding:0;border:0;border-radius:8px;background:transparent;color:var(--muted,#93A8B8);cursor:pointer;display:grid;place-items:center;text-decoration:none;box-shadow:none}"+
"#gwMini .gm-nav button:hover:not(:disabled),#gwMini .gm-nav button:focus-visible,#gwMini .gm-nav a:hover,#gwMini .gm-nav a:focus-visible{background:rgba(0,178,202,.14);color:var(--accent,#00B2CA)}"+
"#gwMini .gm-nav button:disabled{opacity:.35;cursor:default}#gwMini .gm-nav a[hidden]{display:none}"+
"#gwMini .gm-nav svg{width:16px;height:16px}"+
"#gwMini .gm-nav form{flex:1;min-width:0;height:30px;margin:0 3px;padding:0 11px;border:1px solid var(--line,#33485a);border-radius:999px;background:#0A0F14;display:flex}"+
"#gwMini .gm-nav form:focus-within{border-color:var(--accent,#00B2CA)}"+
"#gwMini .gm-nav input{flex:1;min-width:0;width:100%;height:100%;margin:0;padding:0;border:0;outline:0;background:none;color:#fff;font:500 13.5px/1.2 'IBM Plex Mono',ui-monospace,monospace;letter-spacing:normal;box-shadow:none;-webkit-appearance:none;appearance:none}"+
"#gwMini .gm-nav input::placeholder{color:#8298a8;font-family:Outfit,system-ui,sans-serif}"+
"#gwMini .gm-note{margin:0;padding:4px 11px 5px;font-size:12px;line-height:1.3;color:var(--muted,#93A8B8);background:var(--surface,#111923);border-bottom:1px solid var(--line,#243443)}#gwMini .gm-note[hidden]{display:none}"+
"#gwMini .gm-note a,#gwMini .gm-home a{color:var(--accent,#00B2CA);font-weight:600}"+
"#gwMini .gm-body{position:relative;aspect-ratio:4/3;background:#0A0F14}#gwMini.gwm-vid .gm-body{aspect-ratio:16/9;background:#000}#gwMini.gwm-web .gm-body iframe{background:#fff}"+
"#gwMini .gm-home{position:absolute;inset:0;overflow:auto;padding:14px 14px 18px;font-size:14px;line-height:1.4}#gwMini .gm-home[hidden]{display:none}"+
"#gwMini .gm-home h2{margin:0 0 5px;font:700 17px/1.2 var(--display,Outfit,system-ui,sans-serif);color:var(--text,#E8F0F5)}#gwMini .gm-home p{margin:0 0 10px;color:var(--muted,#93A8B8)}#gwMini .gm-home p b{color:var(--text,#E8F0F5);font-weight:600}"+
"#gwMini .gm-tiles{display:flex;flex-wrap:wrap;gap:7px;margin:0 0 11px}#gwMini .gm-tiles button,#gwMini .gm-tiles a{display:inline-flex;align-items:center;min-height:34px;margin:0;padding:0 12px;border:1px solid var(--line,#33485a);border-radius:999px;background:var(--surface2,#17232F);color:var(--text,#E8F0F5);font:600 13.5px/1 var(--body,Outfit,system-ui,sans-serif);text-decoration:none;cursor:pointer;box-shadow:none;letter-spacing:normal;text-transform:none;width:auto}"+
"#gwMini .gm-tiles button:hover,#gwMini .gm-tiles a:hover,#gwMini .gm-tiles button:focus-visible,#gwMini .gm-tiles a:focus-visible{border-color:var(--accent,#00B2CA);color:var(--accent,#00B2CA)}"+
"#gwMini .gm-home .gm-sm{font-size:12.5px;margin:0}"+
"#gwMini.gwm-min .gm-nav,#gwMini.gwm-min .gm-note{display:none}"+
"#gwMini :focus-visible{outline:2px solid #fff;outline-offset:1px}#gwMini input:focus-visible{outline:0}"+
"#gwMini .gm-body iframe{position:absolute;inset:0;width:100%;height:100%;border:0;background:#000}"+
"#gwMini.gwm-drag .gm-body iframe{pointer-events:none}"+
"#gwMini .gm-size{position:absolute;right:0;bottom:0;width:14px;height:14px;padding:0;border:0;background:linear-gradient(135deg,transparent 0 55%,rgba(255,255,255,.55) 55% 62%,transparent 62% 74%,rgba(255,255,255,.55) 74% 81%,transparent 81%);cursor:nwse-resize;touch-action:none;opacity:.7}"+
"#gwMini .gm-size:hover,#gwMini .gm-size:focus-visible{opacity:1}"+
"#gwMini.gwm-min .gm-bar{border-bottom:0}"+
"#gwMini.gwm-min .gm-body{aspect-ratio:auto;height:0}"+
"#gwMini.gwm-min .gm-size,#gwMini.gwm-max .gm-size{display:none}"+
"#gwMini.gwm-max{left:12px!important;top:12px!important;width:auto!important;right:12px;bottom:12px;max-width:none}"+
"#gwMini.gwm-max .gm-body{aspect-ratio:auto;flex:1}"+
"#gwMini.gwm-max .gm-grip{cursor:default}"+
"@media (max-width:520px){#gwMini.gwm-max{left:0!important;top:0!important;right:0;bottom:0;border-radius:0;border:0}}"+
"#gwMiniGo{position:fixed;z-index:9400;right:16px;bottom:calc(56px + var(--lt-h,0px));width:44px;height:44px;margin:0;padding:0;border:1px solid var(--accent,#00B2CA);border-radius:50%;background:var(--surface2,#17232F);color:var(--accent,#00B2CA);cursor:pointer;display:grid;place-items:center;box-shadow:0 6px 20px rgba(0,0,0,.5),0 0 14px rgba(0,178,202,.25)}"+
"#gwMiniGo[hidden]{display:none}#gwMiniGo svg{width:22px;height:22px}"+
"#gwMiniGo:hover,#gwMiniGo:focus-visible{background:var(--accent,#00B2CA);color:#04141a}#gwMiniGo:focus-visible{outline:2px solid #fff;outline-offset:2px}"+
"@media print{#gwMini,#gwMiniGo{display:none}}";
var ICON={
  back:'<path d="M4 6h16v10H4z"/><path d="M9 20h6M12 16v4"/><path d="M10 9l3 2-3 2z" fill="currentColor"/>',
  min:'<path d="M6 18h12"/>',
  max:'<rect x="5" y="5" width="14" height="14" rx="2"/>',
  rest:'<rect x="5" y="9" width="10" height="10" rx="2"/><path d="M9 9V7a2 2 0 0 1 2-2h6a2 2 0 0 1 2 2v6a2 2 0 0 1-2 2h-2"/>',
  x:'<path d="M6 6l12 12M18 6L6 18"/>',
  snd:'<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M15.5 9a4.2 4.2 0 0 1 0 6M18 6.5a7.8 7.8 0 0 1 0 11"/>',
  mute:'<path d="M4 9.5h3.5L12 5.5v13l-4.5-4H4z"/><path d="M16 9.5l5 5M21 9.5l-5 5"/>',
  prev:'<path d="M15 5l-7 7 7 7"/>', next:'<path d="M9 5l7 7-7 7"/>', home:'<path d="M4 11l8-7 8 7"/><path d="M6 10v9h12v-9"/>', tab:'<path d="M14 5h5v5M19 5l-8 8"/><path d="M10 6H6a1 1 0 0 0-1 1v11a1 1 0 0 0 1 1h11a1 1 0 0 0 1-1v-4"/>'
};
function svg(k){ return '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+ICON[k]+'</svg>'; }
function btn(cls,label,icon){ var b=document.createElement("button"); b.type="button"; b.className=cls; b.innerHTML=svg(icon); b.title=label; b.setAttribute("aria-label",label); return b; }

function style(){ if(styled) return; styled=true; var st=document.createElement("style"); st.textContent=CSS; document.head.appendChild(st); }
/* Runder Knopf unten rechts, nur solange das Fenster geschlossen ist: öffnet den Mini-Player auf jeder Seite */
function launcher(){
  if(!TOPWIN||!document.body) return;
  if(!go_){ style(); go_=btn("","Mini-Player öffnen: Video oder Website","back"); go_.id="gwMiniGo"; go_.addEventListener("click",function(){ reopen(); if(mode==="min") setMode("normal"); if(adr&&!job&&!web){ try{ adr.focus({preventScroll:true}); }catch(e){} } }); document.body.appendChild(go_); }
  go_.hidden=!!(el&&!el.hidden);
}
function build(){
  style();
  el=document.createElement("section"); el.id="gwMini"; el.hidden=true; el.setAttribute("aria-label","Mini-Player");
  var bar=document.createElement("div"); bar.className="gm-bar";
  var grip=document.createElement("div"); grip.className="gm-grip"; grip.tabIndex=0; grip.setAttribute("role","group");
  grip.setAttribute("aria-label","Mini-Player verschieben: ziehen oder Pfeiltasten"); grip.title="Klick: öffnen · Ziehen: verschieben · Doppelklick: maximieren";
  grip.innerHTML='<span class="gm-dots" aria-hidden="true"></span><span class="gm-tx"><span class="gm-ti"></span><span class="gm-su"></span></span>';
  ttl=grip.querySelector(".gm-ti"); sub=grip.querySelector(".gm-su");
  bBack=btn("gm-back","Zurück auf die Leinwand im Kino","back"); bBack.hidden=true;
  bMute=btn("gm-mute","Ton aus","snd"); bMute.hidden=true;
  bMin=btn("gm-min","Minimieren","min"); bMax=btn("gm-max","Maximieren","max");
  var bX=btn("gm-x","Mini-Player schließen","x");
  bar.appendChild(grip); bar.appendChild(bBack); bar.appendChild(bMute); bar.appendChild(bMin); bar.appendChild(bMax); bar.appendChild(bX);
  body=document.createElement("div"); body.className="gm-body";
  var size=document.createElement("button"); size.type="button"; size.className="gm-size"; size.title="Größe ändern"; size.setAttribute("aria-label","Größe ändern: ziehen oder Pfeiltasten links und rechts");
  /* zweite Zeile: zurück, vor, Startseite, Adresse, neuer Tab */
  var nav=document.createElement("div"); nav.className="gm-nav";
  bPrev=btn("gm-prev","Zurück","prev"); bNext=btn("gm-next","Vorwärts","next"); var bHome=btn("gm-hm","Startseite des Mini-Players","home");
  var f=document.createElement("form"); f.autocomplete="off";
  f.innerHTML='<input type="text" inputmode="url" aria-label="YouTube-Link, Adresse oder Suchbegriff" placeholder="YouTube-Link oder Adresse" autocapitalize="off" autocorrect="off" spellcheck="false" enterkeyhint="go">';
  adr=f.firstChild;
  bTab=document.createElement("a"); bTab.className="gm-tab"; bTab.target="_blank"; bTab.rel="noopener noreferrer"; bTab.innerHTML=svg("tab"); bTab.title="In neuem Tab öffnen"; bTab.setAttribute("aria-label","In neuem Tab öffnen"); bTab.hidden=true;
  nav.appendChild(bPrev); nav.appendChild(bNext); nav.appendChild(bHome); nav.appendChild(f); nav.appendChild(bTab);
  note=document.createElement("p"); note.className="gm-note"; note.hidden=true; note.setAttribute("role","status");
  home=document.createElement("div"); home.className="gm-home";
  home.innerHTML='<h2>Video oder Website</h2><p>Füge oben einen <b>YouTube-Link</b> oder eine <b>Adresse</b> ein und drücke Enter. Das Fenster bleibt beim Lernen offen, bis du es schließt.</p>'+
    '<div class="gm-tiles">'+SITES.map(function(x,i){ return '<button type="button" data-s="'+i+'">'+esc(x[0])+'</button>'; }).join("")+(BASE?'<a href="'+esc(BASE)+'gateway/#edutainment">Kino: Filme</a>':"")+'</div>'+
    '<p class="gm-sm">Viele Websites lassen sich nicht in ein Fenster einbetten. Sie öffnen in einem neuen Tab.</p>';
  body.appendChild(home);
  el.appendChild(bar); el.appendChild(nav); el.appendChild(note); el.appendChild(body); el.appendChild(size);
  document.body.appendChild(el);

  f.addEventListener("submit",function(e){ e.preventDefault(); go(adr.value); });
  bPrev.addEventListener("click",function(){ if(pos>0){ pos--; load(hist[pos]); } });
  bNext.addEventListener("click",function(){ if(pos<hist.length-1){ pos++; load(hist[pos]); } });
  bHome.addEventListener("click",function(){ clear(); });
  home.addEventListener("click",function(e){ var b=e.target.closest("button[data-s]"); if(b) show(SITES[+b.dataset.s][1]); });
  /* Tasten im Adressfeld gehören nicht den Spielen der Seite */
  ["keydown","keyup","keypress"].forEach(function(n){ adr.addEventListener(n,function(e){ if(!((e.ctrlKey||e.metaKey)&&String(e.key).toLowerCase()==="k")&&!(e.key==="Escape"&&mode==="max")) e.stopPropagation(); }); });

  bX.addEventListener("click",function(){ close(); });
  bMute.addEventListener("click",function(){ setMute(!S.q); });
  bMin.addEventListener("click",function(){ setMode(mode==="min"?"normal":"min"); });
  bMax.addEventListener("click",function(){ setMode(mode==="max"?"normal":"max"); });
  bBack.addEventListener("click",function(){
    var j=job, t=tr?tr.time():0, i=tr?tr.index():0; clear(); if(!j) return;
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
    var r=el.getBoundingClientRect(); d={id:e.pointerId,dx:e.clientX-r.left,dy:e.clientY-r.top,x0:e.clientX,y0:e.clientY,mv:false};
    try{ grip.setPointerCapture(e.pointerId); }catch(x){} el.classList.add("gwm-drag");
  });
  grip.addEventListener("pointermove",function(e){ if(!d||e.pointerId!==d.id) return; if(!d.mv&&Math.abs(e.clientX-d.x0)+Math.abs(e.clientY-d.y0)<5) return; d.mv=true; place(e.clientX-d.dx,e.clientY-d.dy); });
  function drop(e){ if(!d||e.pointerId!==d.id) return; var tap=!d.mv&&e.type==="pointerup"; d=null; el.classList.remove("gwm-drag"); if(tap&&mode==="min"){ setMode("normal"); return; } save(); }
  grip.addEventListener("pointerup",drop); grip.addEventListener("pointercancel",drop);
  grip.addEventListener("keydown",function(e){
    var k={ArrowLeft:[-24,0],ArrowRight:[24,0],ArrowUp:[0,-24],ArrowDown:[0,24]}[e.key]; if(!k||mode==="max") return;
    e.preventDefault(); var r=el.getBoundingClientRect(); place(r.left+k[0],r.top+k[1]); save();
  });
  /* Größe */
  var z=null;
  size.addEventListener("pointerdown",function(e){ if(e.button>0) return; z={id:e.pointerId,x:e.clientX,w:el.getBoundingClientRect().width}; try{ size.setPointerCapture(e.pointerId); }catch(x){} el.classList.add("gwm-drag"); e.preventDefault(); });
  size.addEventListener("pointermove",function(e){ if(!z||e.pointerId!==z.id) return; width(z.w+e.clientX-z.x); });
  function done(e){ if(!z||e.pointerId!==z.id) return; z=null; el.classList.remove("gwm-drag"); save(); }
  size.addEventListener("pointerup",done); size.addEventListener("pointercancel",done);
  size.addEventListener("keydown",function(e){ var k={ArrowLeft:-32,ArrowRight:32}[e.key]; if(!k) return; e.preventDefault(); width(el.getBoundingClientRect().width+k); save(); });
  window.addEventListener("resize",function(){ if(el.hidden) return; fit(); }); window.addEventListener("lt:show",function(){ if(!el.hidden) setTimeout(fit,60); });
}
/* ---------- Der laufende Film bleibt über Seitenwechsel erhalten ---------- */
function read(){ try{ var o=JSON.parse(sessionStorage.getItem(NOW)||"null"); if(o&&(o.ids||typeof o.web==="string"&&/^https:\/\//.test(o.web))&&Date.now()-(o.at||0)<MAXAGE) return o; }catch(e){} return null; }
function forget(){ try{ sessionStorage.removeItem(NOW); }catch(e){} }
/* Ton aus / Ton an: gilt für das Video im Mini-Player und bleibt auf allen Seiten so (gwMini1: q) */
function paintMute(){ if(!bMute) return; bMute.innerHTML=svg(S.q?"mute":"snd"); var l=S.q?"Ton an":"Ton aus"; bMute.title=l; bMute.setAttribute("aria-label",l); bMute.setAttribute("aria-pressed",S.q?"true":"false"); }
function setMute(on){ S.q=!!on; paintMute(); save(); muteAt=Date.now(); if(tr) tr.mute(S.q); }
/* sobald der Player antwortet: gewählten Zustand einmal durchsetzen; danach folgt der Knopf dem Lautsprecher im YouTube-Player */
function syncMute(){
  if(!tr||!tr.ready()) return;
  if(!muteSet){ muteSet=true; muteAt=Date.now(); tr.mute(S.q); return; }
  var m=tr.muted(); if(typeof m!=="boolean"||m===S.q||Date.now()-muteAt<2000) return;
  S.q=m; paintMute(); save();
}
function remember(){
  if(!job||!tr||!el||el.hidden) return;
  syncMute();
  var s=tr.state(); if(s===2) paused=true; else if(s===1||s===3) paused=false;
  if(s===1&&(hint||hinted)){ clearTimeout(hint); hint=0; hinted=false; sub.textContent=job.sub||""; sub.hidden=!job.sub; }
  try{ sessionStorage.setItem(NOW,JSON.stringify({title:job.title,sub:job.sub,ids:job.ids,k:job.k,t:Math.floor(tr.time()),i:tr.index(),min:mode==="min",p:paused,at:Date.now()})); }catch(e){}
}
/* Start mit Ton vom Browser noch nicht erlaubt: der erste Klick oder Tastendruck auf der Seite spielt weiter */
function nudge(){ if(!tr||paused) return; var s=tr.state(); if(s===undefined||s===-1||s===5) tr.play(); }
/* Von Anfang an offen (Wunsch von Kip, 31.12.2026): auf jeder Seite, außer jemand hat das Fenster selbst geschlossen.
   Ohne Film und ohne Website zeigt es die Startseite. Auf schmalen Bildschirmen beim allerersten Mal nur die Kopfleiste. */
function resume(){
  if(!TOPWIN) return;
  var o=read();
  if(!S.o&&!(o&&o.ids)){ if(el&&!el.hidden){ drop_(); el.hidden=true; flag(); } launcher(); return; }
  if(o&&o.ids){ open({title:o.title,sub:o.sub,ids:o.ids,k:o.k,t:o.t,i:o.i},{paused:!!o.p,min:!!o.min,hold:true}); return; }
  if(!el) build();
  if(o&&o.web){ hist=[o.web]; pos=0; site(o.web); } else clear();
  el.hidden=false; fit(); if(S.m==="min"||FRESH) setMode("min"); flag();
}
/* Breite: höchstens so breit und hoch, dass das Fenster ganz sichtbar bleibt */
function maxW(){ var v=el.classList.contains("gwm-vid"); return Math.max(MINW,Math.min(vw()-2*PAD,(vh()-2*PAD-(note&&!note.hidden?110:84))*(v?16/9:4/3))); }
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
  mode=m; el.classList.toggle("gwm-min",m==="min"); el.classList.toggle("gwm-max",m==="max");
  bMin.innerHTML=svg(m==="min"?"rest":"min"); var l=m==="min"?"Wiederherstellen":"Minimieren"; bMin.title=l; bMin.setAttribute("aria-label",l);
  bMax.innerHTML=svg(m==="max"?"rest":"max"); l=m==="max"?"Verkleinern":"Maximieren"; bMax.title=l; bMax.setAttribute("aria-label",l);
  if(m==="max") return;
  S.m=m==="min"?"min":"";
  if(was==="max"){ fit(); remember(); save(); return; }
  el.style.width=(m==="min"?Math.min(BARW,S.w):Math.min(S.w,maxW()))+"px";
  var b=el.getBoundingClientRect();
  place(a.left+(right?a.width-b.width:0),a.top+(low?a.height-b.height:0)); save();
}

function open(j,o){
  o=o||{};
  if(!el) build();
  drop_(); web=""; job=j; paused=!!o.paused; if(j.k===undefined) j.k=1;   /* k=1: Film aus dem Kino (mit „Zurück auf die Leinwand“), k=0: anderes YouTube-Video */
  var id=String(j.ids).split(",")[j.i||0]||String(j.ids).split(",")[0], u="https://www.youtube.com/watch?v="+id;
  kind("yt"); head(j.title||"Film",j.sub||""); adr.value=u; bTab.href=u; bTab.hidden=false; bBack.hidden=!j.k; bMute.hidden=false; muteSet=false; paintMute(); say(""); navState();
  frame=document.createElement("iframe"); frame.title="Mini-Player: "+(j.title||"Film");
  frame.allow="autoplay; fullscreen; encrypted-media; picture-in-picture"; frame.allowFullscreen=true;
  frame.referrerPolicy="strict-origin-when-cross-origin";           /* YouTube verlangt die Herkunft der Seite (sonst Fehler 153) */
  tr=track(frame,j.i||0,j.t||0,!!o.hold); frame.src=url(j.ids,j.t||0,j.i||0,!paused,S.q);
  body.appendChild(frame);
  el.hidden=false; S.o=true; if(mode!=="normal") setMode("normal"); fit(); if(o.min) setMode("min"); save(); flag();
  if(o.hold&&!paused) hint=setTimeout(function(){ hint=0; if(!tr) return; var s=tr.state(); if(s===1||s===3) return; hinted=true; sub.textContent="Zum Weiterschauen einmal klicken"; sub.hidden=false; },3500);
  remember(); timer=setInterval(remember,1000);
}
function drop_(){ clearInterval(timer); timer=0; clearTimeout(hint); hint=0; hinted=false; if(tr){ tr.stop(); tr=null; } if(frame){ frame.remove(); frame=null; } job=null; if(bMute) bMute.hidden=true; }
/* ---------- Startseite, Website, Adressfeld ---------- */
var SITES=[["Wikipedia","https://en.wikipedia.org/wiki/Main_Page"],["Simple Wikipedia","https://simple.wikipedia.org/wiki/Main_Page"],["Wiktionary","https://en.wiktionary.org/wiki/Wiktionary:Main_Page"],["Python-Doku","https://docs.python.org/3/tutorial/"]];
function tubeId(u){ var m=String(u).match(/^https?:\/\/(?:www\.|m\.|music\.)?(?:youtube(?:-nocookie)?\.com\/(?:watch\?(?:.*&)?v=|shorts\/|embed\/|live\/)|youtu\.be\/)([\w-]{11})/); return m?m[1]:""; }
function tubeStart(u){ var m=String(u).match(/[?&#](?:t|start)=(?:(\d+)h)?(?:(\d+)m)?(\d+)?s?(?:&|$)/); return m?(+m[1]||0)*3600+(+m[2]||0)*60+(+m[3]||0):0; }
function kind(k){ el.classList.toggle("gwm-vid",k==="yt"); el.classList.toggle("gwm-web",k==="web"); home.hidden=k!==""; }
function head(t,s){ ttl.textContent=t; sub.textContent=s||""; sub.hidden=!s; }
function navState(){ bPrev.disabled=pos<1; bNext.disabled=pos>=hist.length-1; }
function say(h){ note.innerHTML=h||""; note.hidden=!h; }   /* danach fit(), wenn das Fenster offen ist: die Höhe ändert sich */
function flag(){ launcher(); try{ D.dispatchEvent(new CustomEvent("gw:mini",{detail:{open:!!(el&&!el.hidden)}})); }catch(e){} }
/* Startseite des Mini-Players: Video oder Website ist damit beendet und vergessen */
function clear(){ drop_(); forget(); web=""; kind(""); head("Mini-Player","Video oder Website"); adr.value=""; bTab.hidden=true; bBack.hidden=true; say(""); navState(); if(!el.hidden) fit(); }
/* Website im Rahmen, abgeschottet wie früher im Gateway-Browser: Sie kann den Gateway-Tab nicht wegbewegen */
function site(u){
  drop_(); web=u;
  try{ sessionStorage.setItem(NOW,JSON.stringify({web:u,at:Date.now()})); }catch(e){}
  kind("web"); head(host(u),"Website"); adr.value=u; bTab.href=u; bTab.hidden=false; bBack.hidden=true; navState();
  say('Bleibt die Seite leer? Dann lässt sie sich nicht einbetten. <a href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">In neuem Tab öffnen ↗</a>');
  frame=document.createElement("iframe"); frame.title="Mini-Player: "+host(u);
  frame.referrerPolicy="strict-origin-when-cross-origin";
  frame.setAttribute("sandbox","allow-scripts allow-same-origin allow-forms allow-popups allow-popups-to-escape-sandbox allow-presentation");
  frame.allow="fullscreen; encrypted-media; picture-in-picture"; frame.src=u;
  body.appendChild(frame);
}
/* eine Adresse laden (ohne Verlauf): Gateway im selben Tab, YouTube als Video, alles andere als Website */
function load(u){
  if(BASE&&u.indexOf(BASE)===0){ location.href=u; return; }
  var id=tubeId(u);
  if(id){ open({title:"YouTube-Video",sub:"YouTube",ids:id,k:0,t:tubeStart(u),i:0}); return; }
  site(u); el.hidden=false; S.o=true; if(mode==="min") setMode("normal"); fit(); save(); flag();
}
function show(u){
  if(!el) build();
  u=String(u).replace(/^http:\/\//i,"https://");
  var A=window.GWAdresse, own=BASE&&u.indexOf(BASE)===0;
  if(!own&&!tubeId(u)&&A&&A.blocked(u)){ reopen(); if(mode==="min") setMode("normal"); say(esc(host(u))+' lässt sich nicht einbetten. <a href="'+esc(u)+'" target="_blank" rel="noopener noreferrer">In neuem Tab öffnen ↗</a>'); fit(); return; }
  if(!own){ hist=hist.slice(0,pos+1); hist.push(u); pos=hist.length-1; }
  load(u);
}
/* Eingabe im Adressfeld: Adresse öffnen, sonst im Web suchen (Such-Tab der Leiste) */
function go(raw){
  raw=String(raw).trim(); if(!raw) return;
  var A=window.GWAdresse, u=A?A.asUrl(raw):/^https?:\/\/\S+$/i.test(raw)?raw:"";
  if(u){ show(u); return; }
  if(A&&A.search){ A.search(raw); say("Die Websuche läuft im Such-Tab (DuckDuckGo). Suchmaschinen lassen sich nicht einbetten."); fit(); }
}
function reopen(){
  if(!el) build();
  if(el.hidden){ if(!job&&!frame){ var o=read(); if(o&&o.web){ hist=[o.web]; pos=0; site(o.web); } else clear(); } el.hidden=false; fit(); if(S.m==="min"&&mode!=="min") setMode("min"); }
  S.o=true; save(); flag();
}
function toggle(){ if(el&&!el.hidden) close(); else reopen(); }
/* Video beenden, Fenster bleibt offen (neuer Film auf der Leinwand im Kino) */
function stop(){ if(el&&job) clear(); }
/* Schließen von Hand (X): Film oder Website sind vergessen, und das Fenster bleibt zu, bis es wieder geöffnet wird */
function close(){ forget(); if(!el||el.hidden) return; drop_(); web=""; el.hidden=true; S.o=false; save(); flag(); }
window.GWMini={open:open, show:show, toggle:toggle, stop:stop, close:close, isOpen:function(){ return !!(el&&!el.hidden); }, track:track, url:url};
document.addEventListener("pointerdown",nudge,true); document.addEventListener("keydown",nudge,true);
window.addEventListener("pagehide",remember);
document.addEventListener("visibilitychange",function(){ if(document.hidden) remember(); });
window.addEventListener("pageshow",function(e){ if(e.persisted) resume(); });   /* Zurück-Taste: Seite kommt aus dem Speicher des Browsers */
if(document.body) resume(); else document.addEventListener("DOMContentLoaded",resume);
})();
