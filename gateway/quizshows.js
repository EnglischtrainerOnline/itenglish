/* Quizshows: Spielshows (Seite #qs-<id>, Abschnitt page-show, Wurzel #qsApp). Alle Klassen beginnen mit "qs-".
   Diese Datei ist der gemeinsame Rahmen aller Spielshows: Themenwahl, Fragen laden, Sound, Konfetti, Vollbild,
   Bestenliste, Sofa-Modus. Jede Show ist eine eigene Datei, die sich mit GWShow.add({...}) anmeldet.
   Neue Show:
     1. Datei qs-<id>.js mit GWShow.add({id, title, logo:[weiß, farbig], tag, rules:[...], need, opts(set), read(root), start(ctx,fragen,opt), stop()})
     2. eine Zeile in FILES (unten)
     3. eine Zeile in GAMES in gameshelf.js (h:"#qs-<id>", q = Regal der Quizshows)
   Shows 2 bis 50 liegen in Gruppen-Dateien (qs-risk.js, qs-buzz.js, …) und nutzen den Baukasten qs-kit.js (GWKit.def) und die Inhalte in qs-data.js.
     src:"q" = Lernfeld-Fragen, src:"words" = Begriffe aus lexicon.json und lexplus-<Gruppe>.json, src:"own" = eigene Inhalte aus qs-data.js
     mc() = Aufgaben mit Auswahlantworten für den Sofa-Modus (nur src "own" und "words"; sonst die Lernfeld-Fragen)
   Fragen: {q, o:[4 Antworten], a: Index der richtigen, e: Erklärung, lf, topic}; Quelle sind die Dateien q-<Lernfeld>.json.
   Gespeichert wird in qsSet1 (Einstellungen) und qsRec1 (Bestenlisten je Show); beide stehen in progress.js (Werkzeug "qs"). */
(function(){
"use strict";
var FILES={ladder:["qs-ladder.js"],tycoon:["qs-tycoon.js"],gipfel:["qs-climb.js","qs-tycoon.js"]};   /* IT-Tycoon und Gipfelsturm: allein oder live mit Spielcode */
[["qs-risk.js","cash root bet vault swap backup"],["qs-buzz.js","ping sprint overclock packet timeout reboot"],["qs-team.js","redblue hex tug oneall relay chain penalty"],
 ["qs-rank.js","top5 rank hilo closest timeline price"],["qs-words.js","spin letters atoz acronym colloc falsefriend spelling"],["qs-guess.js","forbidden whoami pixel twenty emoji sound"],
 ["qs-bluff.js","bluff twotruths phish fact code"],["qs-solve.js","helpdesk escape odd connect pitch final"]].forEach(function(g){g[1].split(" ").forEach(function(id){FILES[id]=["qs-data.js","qs-kit.js",g[0]];});});
/* Begriffs-Gruppen des Vokabeltrainers und die Zuordnung der übrigen Lernfelder */
var WGS=["LF1","LF2","LF3","LF4","LF5","LF6","LF7","LF8","LF9","LF10a","LF11a","LF12a","LF10b","LF11b","LF12b","BM","ZQ"],
    WMAP={"LF-F1":"LF2","LF-F2":"LF1","LF-F3":"BM","LF-F4":"LF12a",ITSM7:"LF12a",ITSM8:"LF2",ITSM10:"BM",ITSM11:"BM",ITSM12:"BM",ITSM13:"LF9"},LEX=null,LP={};
var SHOWS={},LOADING={},cur=null,root=null,ctx=null,QI=null,QF={},DATA={},SOFA=null,SF=null,ac=null;
var $=function(id){return document.getElementById(id);};
function esc(x){return String(x==null?"":x).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];});}
function sget(k,d){try{var v=localStorage.getItem(k);return v==null?d:JSON.parse(v);}catch(e){return d;}}
function sset(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;}
function reduced(){try{return window.matchMedia("(prefers-reduced-motion: reduce)").matches;}catch(e){return false;}}
function num(n){try{return Number(n).toLocaleString("de-DE");}catch(e){return String(n);}}
function set(){var s=sget("qsSet1",null);return s&&typeof s==="object"&&!Array.isArray(s)?s:{};}
function setv(k,v){var s=set();s[k]=v;sset("qsSet1",s);}

/* ---------- Sound (Standard: aus) ---------- */
function tone(f,t0,d,type,v,f2){
  try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();var o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+t0;
    o.type=type||"triangle";o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);
    g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v||0.07,t+0.01);g.gain.exponentialRampToValueAtTime(0.0001,t+d);
    o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+d+0.02);}catch(e){}
}
function sfx(k){
  if(!set().snd)return;
  if(k==="pick")tone(520,0,.07);
  else if(k==="lock"){tone(330,0,.5,"sine",.06);tone(392,.12,.5,"sine",.05);}
  else if(k==="ok")[523,659,784,1047].forEach(function(f,i){tone(f,i*.09,.16,"triangle",.07);});
  else if(k==="no")tone(196,0,.5,"sawtooth",.06,82);
  else if(k==="joker"){tone(880,0,.09,"square",.04);tone(1175,.08,.14,"square",.04);}
  else if(k==="tick")tone(1000,0,.03,"square",.03);
  else if(k==="win")[523,659,784,1047,784,1047,1319].forEach(function(f,i){tone(f,i*.13,.22,"triangle",.07);});
}
function confetti(){
  if(reduced()||!root)return;
  var cv=document.createElement("canvas");cv.className="qs-cv";root.appendChild(cv);
  var W=cv.width=root.clientWidth,H=cv.height=root.clientHeight,c=cv.getContext("2d");if(!c){root.removeChild(cv);return;}
  var cols=["#00B2CA","#3DDC97","#E8F0F5","#F5B84B","#5FD4E4"],P=[],i;
  for(i=0;i<150;i++)P.push({x:Math.random()*W,y:-20-Math.random()*H*.5,vx:(Math.random()-.5)*3,vy:2+Math.random()*4,r:4+Math.random()*6,a:Math.random()*6,va:(Math.random()-.5)*.3,c:cols[i%cols.length]});
  var t0=Date.now();
  (function f(){
    c.clearRect(0,0,W,H);
    P.forEach(function(p){p.x+=p.vx;p.y+=p.vy;p.a+=p.va;c.save();c.translate(p.x,p.y);c.rotate(p.a);c.fillStyle=p.c;c.fillRect(-p.r/2,-p.r/4,p.r,p.r/2);c.restore();});
    if(Date.now()-t0<3600&&cv.parentNode)requestAnimationFrame(f);else if(cv.parentNode)cv.parentNode.removeChild(cv);
  })();
}

/* ---------- Fragen ---------- */
function loadQI(){
  if(QI)return Promise.resolve(QI);
  return fetch("qindex.json").then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(d){QI=(d&&d.lfs)||[];return QI;}).catch(function(){return [];});
}
function loadQF(id){
  if(QF[id])return QF[id];
  QF[id]=fetch("q-"+id+".json").then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(d){DATA[id]=d.topics||[];return DATA[id];}).catch(function(){delete QF[id];return null;});
  return QF[id];
}
function lfOf(id){for(var i=0;i<(QI||[]).length;i++)if(QI[i].id===id)return QI[i];return null;}
function tKey(t){return t.s+"|"+t.n;}
function good(x){return x&&typeof x.q==="string"&&x.q&&Array.isArray(x.o)&&x.o.length===4&&typeof x.a==="number"&&x.o[x.a]!=null;}
function qsOf(lfId,t){return (t.q||[]).filter(good).map(function(x){return {q:x.q,o:x.o.slice(),a:x.a,e:x.e||"",lf:lfId,topic:t.t};});}
/* src = {lf:"*" (fünf zufällige Lernfelder) oder Lernfeld-ID, t:"" (alle Themen) oder "abschnitt|nummer"} */
function loadSource(src){
  return loadQI().then(function(qi){
    var ids=src.lf==="*"?shuffle(qi.map(function(l){return l.id;})).slice(0,5):[src.lf];
    return Promise.all(ids.map(loadQF)).then(function(fs){
      var out=[];
      fs.forEach(function(ts,i){(ts||[]).forEach(function(t){if(src.lf==="*"||!src.t||tKey(t)===src.t)out=out.concat(qsOf(ids[i],t));});});
      return out;
    });
  });
}
function srcLabel(src){
  if(src.lf==="*")return "Alle Lernfelder gemischt";
  var l=lfOf(src.lf),t=null;if(!l)return src.lf;
  if(src.t)l.topics.forEach(function(x){if(tKey(x)===src.t)t=x;});
  return l.id+(t?" · "+t.t:" · alle Themen");
}
/* ---------- Begriffe: {t: englisch, d: deutsch, en, de: Erklärung, ex: Beispielsatz mit {}, c: Kategorie, lf} ---------- */
function loadLex(){
  if(LEX)return Promise.resolve(LEX);
  return fetch("lexicon.json").then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(d){LEX=(d&&d.lfs)||[];return LEX;}).catch(function(){return [];});
}
function loadPlus(g){
  if(!LP[g])LP[g]=fetch("lexplus-"+g+".json").then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(d){return d.d||{};}).catch(function(){delete LP[g];return {};});
  return LP[g];
}
function wgOf(lf){return lf==="*"?"*":WGS.indexOf(lf)>-1?lf:WMAP[lf]||(lf.indexOf("BM")===0?"BM":lf.indexOf("ZQ")===0?"ZQ":"*");}
function lexOf(g){for(var i=0;i<(LEX||[]).length;i++)if(LEX[i].id===g)return LEX[i];return null;}
function wsrcNow(){var s=set(),w=s.wsrc,lf=srcNow().lf;return w&&typeof w==="object"&&w.from===lf?{g:String(w.g),t:String(w.t||"")}:{g:wgOf(lf),t:""};}
function catOpts(w){var l=lexOf(w.g);return '<option value="">Alle Themen</option>'+(l?l.cats.map(function(c){return '<option value="'+esc(c.c)+'"'+(c.c===w.t?" selected":"")+'>'+esc(c.c)+'</option>';}).join(""):"");}
function loadWords(w){
  return loadLex().then(function(){
    var gs=w.g==="*"?shuffle(WGS).slice(0,2):[w.g];
    return Promise.all(gs.map(loadPlus)).then(function(ps){
      var out=[],seen={};
      gs.forEach(function(g,i){var l=lexOf(g);if(l)l.cats.forEach(function(c){if(w.t&&c.c!==w.t)return;c.t.forEach(function(p){
        var t=p[0],x=ps[i][t],k=t.toLowerCase();
        if(!x||!x[0]||seen[k]||!/^[A-Za-z][A-Za-z -]{2,25}$/.test(t))return;seen[k]=1;
        out.push({t:t,d:p[1],en:x[0],de:x[1]||"",ex:x[2]||"",c:c.c,lf:g});
      });});});
      return out;
    });
  });
}
function loadFor(d){
  if(d.src==="own")return Promise.resolve([]);
  if(d.src==="words"){var a=$("qsLf"),b=$("qsT"),w={g:a?a.value:"*",t:b&&!b.disabled?b.value:""};setv("wsrc",{from:srcNow().lf,g:w.g,t:w.t});
    return loadWords(w).then(function(x){var l=lexOf(w.g);x.label=l?w.g+" · "+(w.t||"alle Themen"):"Alle Lernfelder gemischt";x.w=w;return x;});}
  var src=readSrc();return loadSource(src).then(function(x){x.label=srcLabel(src);x.src=src;return x;});
}
/* Antworten neu mischen (die richtige bleibt über den Index a auffindbar) */
function mix(x){var idx=shuffle([0,1,2,3]);return {q:x.q,o:idx.map(function(i){return x.o[i];}),a:idx.indexOf(x.a),e:x.e,lf:x.lf,topic:x.topic};}
function duck(x){
  var p='Erkläre kurz und verständlich, zuerst auf Englisch und danach auf Deutsch (Sprachniveau A2–B1), warum bei der Frage "'+x.q+'" die Antwort "'+x.o[x.a]+'" richtig ist. Gib ein Beispiel aus dem IT-Berufsalltag.';
  return '<a class="qs-more" href="https://duck.ai/?q='+encodeURIComponent(p)+'" target="_blank" rel="noopener noreferrer" title="Öffnet Duck.ai mit einem fertigen Prompt in einem neuen Tab">Mehr Infos bei Duck.ai ↗</a>';
}

/* ---------- Bestenliste: qsRec1 = {<show>:{best:Punkte, list:[[Punkte, Stufe, Name, Zeitstempel], …]}} ---------- */
function recs(id){var r=sget("qsRec1",null);r=r&&typeof r==="object"?r:{};var x=r[id]||{};var l=(Array.isArray(x.list)?x.list:[]).filter(function(e){return Array.isArray(e)&&typeof e[0]==="number";});
  l.sort(function(a,b){return b[0]-a[0]||(b[3]||0)-(a[3]||0);});return l.slice(0,5);}
function record(id,pts,lvl,name){
  var r=sget("qsRec1",null);r=r&&typeof r==="object"&&!Array.isArray(r)?r:{};
  var l=recs(id);l.push([pts,lvl,String(name||"").slice(0,24),Date.now()]);l.sort(function(a,b){return b[0]-a[0]||b[3]-a[3];});
  r[id]={best:Math.max(pts,(r[id]&&r[id].best)|0),list:l.slice(0,5)};sset("qsRec1",r);
}
function recHtml(id,unit){
  var l=recs(id);if(!l.length)return "";
  return '<div class="qs-panel"><h3>Bestenliste auf diesem Gerät</h3><ol class="qs-best">'+l.map(function(e){return '<li><b>'+num(e[0])+' Punkte</b><span>'+esc(unit(e[1]))+(e[2]?' · '+esc(e[2]):'')+'</span></li>';}).join("")+'</ol></div>';
}

/* ---------- Rahmen ---------- */
var CSS='#qsApp{position:relative;scroll-margin-top:76px;border-radius:22px;padding:clamp(12px,2.4vw,26px);background:radial-gradient(900px 380px at 50% -12%,color-mix(in srgb,var(--k,#00B2CA) 20%,transparent),transparent 62%),var(--bg);border:1px solid var(--line);box-shadow:0 24px 70px rgba(0,0,0,.5);overflow:hidden;isolation:isolate}'+
'#qsApp.qs-full{position:fixed;inset:0;z-index:9000;border-radius:0;overflow:auto;border:0}'+
'.qs-cv{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:30}'+
'.qs-hero{display:flex;flex-wrap:wrap;align-items:center;gap:8px 12px;margin:0 0 16px}'+
'.qs-logo{flex:1 1 240px;margin:0;font:700 clamp(26px,4.6vw,46px)/1.05 Outfit,var(--display);letter-spacing:.03em;text-transform:uppercase;color:#fff}'+
'.qs-logo em{font-style:normal;color:var(--k,var(--accent))}'+
'.qs-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;min-height:44px;padding:8px 16px;border-radius:12px;border:1px solid var(--line);background:var(--surface2);color:var(--text);font:500 15px var(--body);cursor:pointer;text-align:center}'+
'.qs-btn:hover:not(:disabled){border-color:var(--accent)}.qs-btn:disabled{opacity:.45;cursor:not-allowed}'+
'.qs-x{width:44px;padding:0;border-radius:50%;border-color:#E8F0F5;color:#fff}.qs-x svg{width:20px;height:20px}.qs-btn.qs-x:hover{background:#E5484D;border-color:#fff}'+
'.qs-btn.pri{background:var(--accent);border-color:var(--accent);color:var(--accent-ink);font-weight:600}'+
'.qs-btn.big{min-height:52px;padding:10px 24px;font-size:17px}'+
'.qs-panel{margin:0 0 14px;padding:16px 18px;border-radius:16px;border:1px solid var(--line);background:var(--surface)}'+
'.qs-panel h3{margin:0 0 10px;font:600 18px/1.25 var(--display)}'+
'.qs-panel p{margin:0 0 8px;color:var(--muted);font-size:15px}.qs-panel p:last-child{margin-bottom:0}'+
'.qs-sw{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.6fr) auto;gap:8px 10px;align-items:end;margin:-6px 0 14px;padding:8px 10px;border:1px solid var(--line);border-radius:12px;background:var(--surface)}'+
'.qs-sw .qs-f{font-size:12.5px;min-width:0}.qs-sw .qs-f select{min-height:38px;padding:5px 8px;font-size:14.5px;margin-top:3px;text-overflow:ellipsis}'+
'.qs-sw .qs-btn{min-height:38px;white-space:nowrap}.qs-sw .qs-btn:not(:disabled){border-color:var(--k);color:var(--k)}.qs-sw-m{grid-column:1/-1;font:400 13px var(--body);color:var(--muted)}.qs-sw-m:empty{display:none}'+
'@media (max-width:640px){.qs-sw{grid-template-columns:minmax(0,1fr)}}'+
'.qs-grid{display:grid;grid-template-columns:repeat(auto-fit,minmax(min(100%,250px),1fr));gap:12px}'+
'.qs-f{display:block;font:500 14px var(--body);color:var(--muted)}'+
'.qs-f select,.qs-f input{display:block;width:100%;margin-top:5px;min-height:44px;padding:8px 10px;border-radius:10px;border:1px solid var(--line);background:var(--bg);color:var(--text);font:400 16px var(--body)}'+
'.qs-rules{margin:0;padding-left:20px;color:var(--muted);font-size:15px}.qs-rules li{margin:3px 0}.qs-rules b{color:var(--text)}'+
'.qs-go{display:flex;flex-wrap:wrap;gap:10px;margin:0 0 14px}'+
'.qs-err{margin:0 0 12px;color:#FF8A7A;font-weight:500}.qs-err:empty{display:none}'+
'.qs-best{margin:0;padding:0;list-style:none;counter-reset:b}.qs-best li{counter-increment:b;display:flex;flex-wrap:wrap;gap:4px 12px;padding:7px 0;border-top:1px solid var(--line)}.qs-best li:first-child{border-top:0}.qs-best li:before{content:counter(b) ".";color:var(--muted);min-width:1.4em}.qs-best span{color:var(--muted)}'+
'.qs-more{display:inline-block;margin-top:8px;color:var(--accent);text-decoration:underline;text-underline-offset:3px}'+
'@media (max-width:720px){.qs-hero{position:relative}.qs-logo{flex-basis:100%;padding-right:54px}.qs-hero .qs-x{position:absolute;top:0;right:0}}'+
'@media (prefers-reduced-motion:reduce){#qsApp *{animation:none!important;transition:none!important}}';
function css(){if($("qsCss"))return;var s=document.createElement("style");s.id="qsCss";s.textContent=CSS;document.head.appendChild(s);}
/* play = Show oder Sofa-Modus läuft: das X führt zur Themenwahl, von dort zu den Quizshows */
function hero(noFull,play){
  var s=set(),d=cur;
  return '<div class="qs-hero"><h2 class="qs-logo">'+esc(d.logo[0])+' <em>'+esc(d.logo[1])+'</em></h2>'+
    '<button type="button" class="qs-btn" id="qsSnd" aria-pressed="'+!!s.snd+'">Ton: '+(s.snd?"an":"aus")+'</button>'+
    (noFull?'':'<button type="button" class="qs-btn" id="qsFull" aria-pressed="false">Vollbild</button>')+
    '<button type="button" class="qs-btn qs-x" id="qsX" title="'+(play?"Show beenden":"Zurück zu den Quizshows")+'" aria-label="'+(play?"Show beenden":"Zurück zu den Quizshows")+'"><svg viewBox="0 0 20 20" fill="none" stroke="currentColor" stroke-width="3" stroke-linecap="round" aria-hidden="true"><path d="M3.5 3.5l13 13M16.5 3.5l-13 13"/></svg></button></div>';
}
function full(on){
  if(!root)return;root.classList.toggle("qs-full",on);
  try{document.documentElement.style.overflow=on?"hidden":"";}catch(e){}
  try{
    if(on){var rq=root.requestFullscreen||root.webkitRequestFullscreen;if(rq){var p=rq.call(root);if(p&&p.catch)p.catch(function(){});}}
    else if(document.fullscreenElement||document.webkitFullscreenElement){var ex=document.exitFullscreen||document.webkitExitFullscreen;if(ex)ex.call(document);}
  }catch(e){}
  fuelleAn();setTimeout(fuelle,120);if(!on)fuelle();
  var b=$("qsFull");if(b){b.textContent=on?"Vollbild beenden":"Vollbild";b.setAttribute("aria-pressed",on);}
}
function isFull(){return !!(root&&root.classList.contains("qs-full"));}
/* Vollbild füllen (Kips Wunsch, 2.1.2027): die Show (#qsStage) wird so weit vergrößert, wie Breite und Höhe es zulassen; etwas Platz bleibt für die Rückmeldung.
   Wird eine Ansicht höher als der Bildschirm, geht die Vergrößerung zurück (nie unter 1), innerhalb einer Show aber nicht wieder hoch, damit nichts springt. Shows mit eigener Spielfläche (.cl-wrap) füllen den Schirm selbst. */
var FZ=0,FK="",FO=null;
function fuelle(){
  var st=$("qsStage");if(!st)return;
  if(!isFull()||st.querySelector(".cl-wrap")){if(st.style.zoom){st.style.zoom="";st.style.removeProperty("--qz");}st.style.marginTop="";st._fz="";FZ=0;return;}
  if(window.innerWidth<900||window.innerHeight<650)return;
  var k=window.innerWidth+"x"+window.innerHeight,neu=st._fz!==k,z;
  function setz(v){FZ=v;st.style.zoom=v;st.style.setProperty("--qz",v);}
  function rest(){return root.scrollHeight-root.clientHeight;}
  function unten(){var r=st.getBoundingClientRect();return r.bottom+root.scrollTop;}
  if(!st.firstChild||st.querySelector(".hint:only-child"))return;
  if(neu){st._fz=k;z=Math.min(2.4,Math.max(1,window.innerWidth/(window.innerHeight>window.innerWidth?720:1000)));setz(z);while(z>1&&(rest()>0||unten()>window.innerHeight*.86)){z=Math.max(1,z-.05);setz(z);}
    st.style.marginTop="";st.style.marginTop=Math.max(0,Math.round((window.innerHeight*.93-unten())*.4/z))+"px";}
  else{z=FZ||1;if(rest()>0)st.style.marginTop="";while(z>1&&rest()>0){z=Math.max(1,z-.05);setz(z);}}
}
function fuelleAn(){if(FO||!root||!window.MutationObserver)return;FO=new MutationObserver(fuelle);FO.observe(root,{childList:true,subtree:true});window.addEventListener("resize",function(){setTimeout(fuelle,60);});}
function srcNow(){var s=set(),src=s.src&&typeof s.src==="object"?s.src:{};return {lf:typeof src.lf==="string"?src.lf:"*",t:typeof src.t==="string"?src.t:""};}
function topicOpts(src){
  var l=lfOf(src.lf);if(!l)return '<option value="">Alle Themen</option>';
  return '<option value="">Alle Themen dieses Lernfelds</option>'+l.topics.map(function(t){return '<option value="'+esc(tKey(t))+'"'+(tKey(t)===src.t?" selected":"")+'>'+esc(t.t)+'</option>';}).join("");
}
function setup(msg){
  if(!cur||!root)return;stopAll();
  var d=cur,s=set(),src=srcNow();
  if(src.lf!=="*"&&!lfOf(src.lf))src={lf:"*",t:""};
  if(d.src==="words"&&!LEX){root.innerHTML='<p class="hint">Die Show wird geladen …</p>';loadLex().then(function(l){LEX=l;if(cur===d&&shown())setup(msg);});return;}
  root.style.setProperty("--k",d.color||"#00B2CA");
  var w=d.src==="words"?wsrcNow():null;
  root.innerHTML=hero()+
    '<p class="qs-err" id="qsErr" role="alert">'+esc(msg||"")+'</p>'+
    '<div class="qs-panel"><h3>So geht’s</h3><ul class="qs-rules">'+d.rules.map(function(r){return "<li>"+r+"</li>";}).join("")+'</ul></div>'+
    '<div class="qs-panel"><h3>'+(d.src==="own"?'Einstellungen':'Themen wählen')+'</h3>'+(d.src==="own"?'<p>Diese Show hat eigene Aufgaben aus allen IT-Bereichen. Die Lernfeld-Auswahl gilt hier nicht.</p>':'')+'<div class="qs-grid">'+
      (d.src==="own"?'':w?
      '<label class="qs-f">Lernfeld<select id="qsLf"><option value="*">Alle Lernfelder gemischt</option>'+WGS.map(function(g){var l=lexOf(g);return l?'<option value="'+g+'"'+(g===w.g?" selected":"")+'>'+esc(g+" · "+l.name)+'</option>':"";}).join("")+'</select></label>'+
      '<label class="qs-f">Thema<select id="qsT"'+(w.g==="*"?" disabled":"")+'>'+catOpts(w)+'</select></label>':
      '<label class="qs-f">Lernfeld<select id="qsLf"><option value="*">Alle Lernfelder gemischt</option>'+(QI||[]).map(function(l){return '<option value="'+esc(l.id)+'"'+(l.id===src.lf?" selected":"")+'>'+esc(l.id+" · "+l.name)+'</option>';}).join("")+'</select></label>'+
      '<label class="qs-f">Thema<select id="qsT"'+(src.lf==="*"?" disabled":"")+'>'+topicOpts(src)+'</select></label>')+
      (d.opts?d.opts(s):"")+
    '</div></div>'+
    '<div class="qs-go"><button type="button" class="qs-btn pri big" id="qsStart">Show starten</button>'+(window.GWRoll&&d.src!=="own"?window.GWRoll.btn({cls:"qs-btn big",id:"qsRoll",label:"Zufälliges Lernfeld",title:"Würfeln: Show mit einem zufälligen Lernfeld starten"}):"")+(window.GWSofa?'<button type="button" class="qs-btn big" id="qsSofaBtn">🛋 Sofa-Modus</button>':'')+'</div>'+
    recHtml(d.id,d.unit||function(n){return String(n);})+
    '<div data-gwp="qs"></div>';
}
function readSrc(){var a=$("qsLf"),b=$("qsT"),src={lf:a?a.value:"*",t:b&&!b.disabled?b.value:""};setv("src",src);return src;}
function begin(){
  var d=cur,opt=d.read?d.read(root):{};
  var b=$("qsStart");if(b){b.disabled=true;b.textContent="Fragen werden geladen …";}
  loadFor(d).then(function(qs){
    if(cur!==d||!shown())return;
    if(d.src!=="own"&&qs.length<(d.need||10)){setup("Für diese Auswahl gibt es zu wenige Fragen. Wähle bitte ein anderes Thema oder ein ganzes Lernfeld.");return;}
    play(d,opt,qs);
    try{root.scrollIntoView({block:"start"});}catch(e){}
  });
}
/* Runde aufbauen. Über der Bühne steht die Themenleiste (swBar): Lernfeld und Thema lassen sich auch während der Show wechseln. */
function play(d,opt,qs){
  stopAll();
  var fs=isFull();
  root.innerHTML=hero(false,true)+swBar(d,opt)+'<div id="qsStage"></div>';
  if(fs){var fb=$("qsFull");if(fb){fb.textContent="Vollbild beenden";fb.setAttribute("aria-pressed",true);}}
  PLAY={opt:opt};
  ctx={stage:$("qsStage"),label:qs.label||"",loadQ:function(){return loadSource({lf:"*",t:""});},opt:opt,esc:esc,num:num,shuffle:shuffle,mix:mix,sfx:sfx,confetti:confetti,reduced:reduced,duck:duck,
    record:function(pts,lvl,name){record(d.id,pts,lvl,name);},again:begin2,setup:function(){setup();},alive:function(){return cur===d&&shown()&&!!$("qsStage");}};
  d.start(ctx,qs,opt);
}
/* Themenleiste in der laufenden Show (1.1.2027, Kips Wunsch: Lernfeld und Thema immer wechselbar).
   Nicht bei Shows mit eigenen Aufgaben (src "own": sie haben keine Lernfeld-Inhalte) und nicht im Live-Spiel mit Spielcode (alle Geräte brauchen dieselben Fragen).
   Die Auswahl hat dieselben ids wie im Startbild (qsLf, qsT), deshalb lesen loadFor() und readSrc() sie unverändert. Ein Wechsel startet eine neue Runde mit denselben Einstellungen. */
function swBar(d,opt){
  if(d.src==="own"||(opt&&opt.mode&&opt.mode!=="solo"))return "";
  var w=d.src==="words"?wsrcNow():null,src=srcNow();
  if(src.lf!=="*"&&!lfOf(src.lf))src={lf:"*",t:""};
  return '<div class="qs-sw" id="qsSw" role="group" aria-label="Thema wechseln">'+(w?
    '<label class="qs-f">Lernfeld<select id="qsLf"><option value="*">Alle Lernfelder gemischt</option>'+WGS.map(function(g){var l=lexOf(g);return l?'<option value="'+g+'"'+(g===w.g?" selected":"")+'>'+esc(g+" · "+l.name)+'</option>':"";}).join("")+'</select></label>'+
    '<label class="qs-f">Thema<select id="qsT"'+(w.g==="*"?" disabled":"")+'>'+catOpts(w)+'</select></label>':
    '<label class="qs-f">Lernfeld<select id="qsLf"><option value="*">Alle Lernfelder gemischt</option>'+(QI||[]).map(function(l){return '<option value="'+esc(l.id)+'"'+(l.id===src.lf?" selected":"")+'>'+esc(l.id+" · "+l.name)+'</option>';}).join("")+'</select></label>'+
    '<label class="qs-f">Thema<select id="qsT"'+(src.lf==="*"?" disabled":"")+'>'+topicOpts(src)+'</select></label>')+
    '<button type="button" class="qs-btn" id="qsSwGo" disabled title="Neue Runde mit dieser Auswahl starten">Thema wechseln</button>'+
    '<span class="qs-sw-m" id="qsSwM" role="status" aria-live="polite"></span></div>';
}
function swGo(){
  var d=cur,b=$("qsSwGo"),m=$("qsSwM");if(!d||!PLAY||!b)return;
  var opt=PLAY.opt;b.disabled=true;if(m)m.textContent="Fragen werden geladen …";
  loadFor(d).then(function(qs){
    if(cur!==d||!shown()||!$("qsSw"))return;
    if(qs.length<(d.need||10)){if(m)m.textContent="Für diese Auswahl gibt es zu wenige Fragen. Wähle bitte ein anderes Thema oder das ganze Lernfeld.";return;}
    play(d,opt,qs);
  },function(){if(m)m.textContent="Die Fragen konnten nicht geladen werden. Bitte noch einmal versuchen.";b.disabled=false;});
}
/* "Nochmal spielen": gleiche Auswahl, neue Fragen */
function begin2(){setup();begin();}
var PLAY=null;
function stopAll(){PLAY=null;if(cur&&cur.stop){try{cur.stop();}catch(e){}}if(SOFA){try{SOFA.stop&&SOFA.stop();}catch(e){}}ctx=null;}
function shown(){var p=$("page-show");return !!(p&&!p.hidden);}

/* ---------- Sofa-Modus: Thema für Thema, danach das nächste Lernfeld (kein Wiederholen desselben Satzes) ---------- */
function nextLf(id){var q=QI||[],i;for(i=0;i<q.length;i++)if(q[i].id===id)return q[(i+1)%q.length].id;return q.length?q[0].id:id;}
function sofaNext(){
  if(!SF)return null;
  if(SF.mc){
    if(!SF.q.length){
      if(SF.w){SF.gi=(SF.gi+1)%WGS.length;loadPlus(WGS[(SF.gi+1)%WGS.length]);if(SF.next)SF.q=SF.next;SF.next=null;loadWords({g:WGS[(SF.gi+1)%WGS.length],t:""}).then(function(x){if(SF&&SF.w)SF.next=shuffle(SF.mc(x));});}
      else{SF.mc=null;SF.mixed=true;}
    }
    if(SF.mc){var y=SF.q.shift();if(!y)return null;return {tag:y.tag||cur.title,task:y.task||"Welche Antwort ist richtig?",q:y.h||esc(y.q),opts:y.o.map(function(t,i){return {label:t,ok:i===y.a};}),ex:y.e?esc(y.e):""};}
  }
  if(!SF.q.length){
    if(SF.mixed)SF.q=shuffle(SF.all);
    else{
      var ts=DATA[SF.lf]||[],n=0;
      do{
        SF.ti++;
        if(SF.ti>=ts.length){var nx=nextLf(SF.lf);if(DATA[nx]){SF.lf=nx;ts=DATA[nx];}SF.ti=0;loadQF(nextLf(SF.lf));}
        SF.q=ts[SF.ti]?qsOf(SF.lf,ts[SF.ti]):[];n++;
      }while(!SF.q.length&&n<400);
    }
  }
  var x=SF.q.shift();if(!x)return null;x=mix(x);
  return {tag:x.lf+" · "+x.topic,task:"Welche Antwort ist richtig?",q:(window.GWCQ||String)(esc(x.q)),opts:x.o.map(function(t,i){return {label:t,ok:i===x.a};}),ex:x.e?esc(x.e):""};
}
function sofaGo(){
  if(!window.GWSofa||!cur)return;
  var d=cur,b=$("qsSofaBtn"),own=d.src==="own",src=null;if(b)b.disabled=true;
  /* eigene Inhalte: erst alle Aufgaben der Show, danach gemischte Lernfeld-Fragen; Begriffe: Gruppe für Gruppe */
  (d.src==="words"?loadFor(d):own?loadSource({lf:"*",t:""}):loadSource(src=readSrc())).then(function(qs){
    if(cur!==d||!shown())return;
    if(!qs.length){setup("Für den Sofa-Modus gibt es bei dieser Auswahl keine Fragen.");return;}
    stopAll();
    if(d.src==="words"){
      SF={mc:d.mc,w:true,q:shuffle(d.mc(qs)),gi:Math.max(0,WGS.indexOf(qs.w.g))};
      loadWords({g:WGS[(SF.gi+1)%WGS.length],t:""}).then(function(x){if(SF&&SF.w)SF.next=shuffle(SF.mc(x));});
    }
    else if(own)SF={mc:d.mc||null,mixed:!d.mc,all:qs,q:d.mc?shuffle(d.mc()):[]};
    else if(src.lf==="*")SF={mixed:true,all:qs,q:[]};
    else{
      var ts=DATA[src.lf]||[],ti=-1;
      if(src.t)ts.forEach(function(t,i){if(tKey(t)===src.t)ti=i-1;});
      SF={mixed:false,lf:src.lf,ti:ti,q:[]};loadQF(nextLf(src.lf));
    }
    if(isFull())full(false);root.innerHTML=hero(true,true)+'<div id="qsSofa"></div>';
    if(!SOFA)SOFA=window.GWSofa.create({host:function(){return $("qsSofa");},card:true,next:sofaNext,onOff:function(){setup();}});
    if(!SOFA.start())setup("Der Sofa-Modus konnte nicht gestartet werden.");
  });
}

/* ---------- Seite ---------- */
function head(d){
  var h=$("qsH1"),p=$("qsSub");
  if(h)h.textContent=d?d.title:"Quizshows";
  if(p)p.textContent=d?d.tag:"";
  if(d)document.title=d.title+" · IT English Learning Gateway";
}
function mount(id){
  root=$("qsApp");if(!root)return;css();
  if(cur&&cur.id===id&&root.firstChild)return;
  stopAll();if(isFull())full(false);
  cur=null;
  if(!FILES[id]){head(null);root.innerHTML='<p class="empty">Diese Spielshow gibt es noch nicht. <a class="qs-more" href="#quizzone">Zu den Quizshows</a></p>';return;}
  if(SHOWS[id]){cur=SHOWS[id];head(cur);loadQI().then(function(){if(cur===SHOWS[id])setup();});return;}
  root.innerHTML='<p class="hint">Die Show wird geladen …</p>';
  /* Dateien nacheinander laden: Inhalte, Baukasten, Show */
  FILES[id].reduce(function(p,f){return p.then(function(){return script(f);});},Promise.resolve()).catch(function(){if(hashId()===id&&!SHOWS[id])root.innerHTML='<p class="empty">Die Show konnte nicht geladen werden. Bitte lade die Seite neu.</p>';});
}
function script(f){
  if(!LOADING[f])LOADING[f]=new Promise(function(ok,no){var s=document.createElement("script");s.src=f;s.onload=ok;s.onerror=function(){delete LOADING[f];no();};document.head.appendChild(s);});
  return LOADING[f];
}
function hashId(){var h=location.hash.slice(1).split("?")[0];return h.indexOf("qs-")===0?h.slice(3):"";}
function route(){
  var id=hashId();
  if(id)mount(id);
  else if(cur){stopAll();if(isFull())full(false);cur=null;if(root)root.innerHTML="";}
}
function wire(){
  document.addEventListener("click",function(e){
    if(!root||!cur||!e.target.closest)return;
    var t=e.target.closest("#qsApp button");if(!t)return;
    if(t.id==="qsSnd"){var on=!set().snd;setv("snd",on);t.setAttribute("aria-pressed",on);t.textContent="Ton: "+(on?"an":"aus");if(on)sfx("joker");}
    else if(t.id==="qsFull")full(!isFull());
    else if(t.id==="qsX"){if(isFull())full(false);if($("qsStart"))location.hash="quizzone";else{setup();try{root.scrollIntoView({block:"start"});}catch(x){}}}
    else if(t.id==="qsStart")begin();
    else if(t.id==="qsSwGo")swGo();
    /* Würfel (wuerfel.js): zufälliges Lernfeld wählen (alle Themen darin) und die Show sofort starten */
    else if(t.id==="qsRoll"){var ra=$("qsLf"),rv=ra&&window.GWRoll.pick("qs",window.GWRoll.vals(ra,function(v){return v==="*";}),ra.value);if(rv==null)return;ra.value=rv;ra.dispatchEvent(new Event("change",{bubbles:true}));begin();}
    else if(t.id==="qsSofaBtn")sofaGo();
  });
  document.addEventListener("change",function(e){
    if(!root||!e.target||(e.target.id!=="qsLf"&&e.target.id!=="qsT"))return;
    var go=$("qsSwGo"),gm=$("qsSwM");if(go){go.disabled=false;if(gm)gm.textContent="„Thema wechseln“ startet eine neue Runde.";}
    if(e.target.id!=="qsLf")return;
    var t=$("qsT"),src={lf:e.target.value,t:""};
    if(cur&&cur.src==="words"){if(t){t.disabled=src.lf==="*";t.innerHTML=catOpts({g:src.lf,t:""});}return;}
    if(t){t.disabled=src.lf==="*";t.innerHTML=topicOpts(src);}
  });
  ["fullscreenchange","webkitfullscreenchange"].forEach(function(n){document.addEventListener(n,function(){
    if(!(document.fullscreenElement||document.webkitFullscreenElement)&&isFull())full(false);
  });});
  window.addEventListener("hashchange",route);
  if(window.GWProg&&window.GWProg.on)window.GWProg.on(function(){if(cur&&shown()&&$("qsStart"))setup();});
}
window.GWShow={add:function(d){SHOWS[d.id]=d;if(hashId()===d.id){cur=null;if(root)root.innerHTML="";mount(d.id);}},esc:esc,num:num};
wire();
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",route);else route();
})();
