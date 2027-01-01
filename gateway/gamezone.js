/* Spielhalle: Jeopardy-style quiz for the IT English Learning Gateway.
   Question sources: jeopardy.json (standard bank), jeopardy-neu.txt (trainer inbox, one line per clue),
   and questions the user adds in the browser (localStorage, with copy/paste backup).
   Themenpool topics come from the q-<ID>.json files; grammar topics (all units of the Grammatik page,
   window.GWGrammar from index.html) come from grammar-ws.json. Each topic becomes one category of 5 clues. */
(function(){
"use strict";
var $=function(id){return document.getElementById(id);};
function esc(x){return String(x==null?"":x).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function sget(k,d){try{var v=localStorage.getItem(k);return v==null?d:JSON.parse(v);}catch(e){return d;}}
function sset(k,v){try{localStorage.setItem(k,JSON.stringify(v));return true;}catch(e){return false;}}
function shuffle(a){a=a.slice();for(var i=a.length-1;i>0;i--){var j=Math.floor(Math.random()*(i+1)),t=a[i];a[i]=a[j];a[j]=t;}return a;}
var LSK="gw-jeopardy-own",GSK="gzGame1";
/* Laufendes Spiel (gzGame1): wird nach jedem Feld gespeichert, damit es nach einem Neuladen oder auf einem anderen Gerät weitergeht */
function sdel(k){try{localStorage.removeItem(k);}catch(e){}}
function saveGame(){if(S&&!S.done&&S.left>0)sset(GSK,{ts:Date.now(),S:S});}
function savedGame(){
  var g=sget(GSK,null),x=g&&g.S;
  if(!x||typeof x!=="object"||!Array.isArray(x.cats)||!Array.isArray(x.teams)||!x.cats.length||!x.teams.length)return null;
  if(!x.cats.every(function(c){return c&&typeof c.name==="string"&&Array.isArray(c.clues)&&c.clues.every(function(q){return q&&typeof q.q==="string"&&typeof q.p==="number";});}))return null;
  if(!x.teams.every(function(t){return t&&typeof t.name==="string"&&typeof t.score==="number";}))return null;
  var left=0,rows=0;x.cats.forEach(function(c){rows=Math.max(rows,c.clues.length);c.clues.forEach(function(q){if(!q.used)left++;});});
  if(!left)return null;
  x.left=left;x.rows=rows;x.active=Math.max(0,Math.min(x.teams.length-1,x.active|0));x.mode=x.mode==="selbst"?"selbst":"trainer";x.fresh=false;x.done=false;
  if(!(Array.isArray(x.dd)&&x.dd.length===2))x.dd=null;
  return x;
}
function savedHtml(){
  var x=savedGame();if(!x)return "";
  return '<div class="xq gz-panel"><h2 class="xh3" style="margin-top:0">Ein Spiel läuft noch</h2><p class="hint">'+x.teams.map(function(t){return esc(t.name)+": "+t.score;}).join(" · ")+' · noch '+x.left+(x.left===1?' Feld':' Felder')+' offen.</p><div class="xrow"><button type="button" class="btn gz-go" id="gzResume">Spiel fortsetzen</button><button type="button" class="btn" id="gzDrop">Verwerfen</button></div></div>';
}
var QI=null,QF={},pickLf="_std",pool=[],own=[],loaded=false,started=false,root=null,S=null,cur=null,timer=null;
var cfg={mode:"trainer",nTeams:3,names:["Team 1","Team 2","Team 3","Team 4","Team 5","Team 6"],members:["","","","","",""],sel:[],minus:true,dd:true,time:90,timeTouched:false};

function css(){
  if($("gzCss"))return;var s=document.createElement("style");s.id="gzCss";
  s.textContent='#xGame{position:relative;border-radius:22px;padding:clamp(12px,2.5vw,28px);background:radial-gradient(1000px 420px at 15% -10%,rgba(0,178,202,.14),transparent 60%),var(--bg);border:1px solid var(--line);box-shadow:0 0 0 1px rgba(0,178,202,.15),0 24px 70px rgba(0,0,0,.5);overflow:hidden;isolation:isolate}\n#xGame::before{content:"";position:absolute;inset:0;z-index:-1;pointer-events:none;background-image:linear-gradient(rgba(0,178,202,.08) 1px,transparent 1px),linear-gradient(90deg,rgba(0,178,202,.08) 1px,transparent 1px);background-size:38px 38px;-webkit-mask-image:linear-gradient(180deg,#000,transparent 75%);mask-image:linear-gradient(180deg,#000,transparent 75%)}\n.gz-hero{position:relative;text-align:center;padding:4px 0 18px}\n.gz-logo{margin:0;font:900 clamp(30px,6.2vw,66px)/1.05 var(--body);letter-spacing:.07em;color:#fff;text-shadow:0 0 6px #00b2ca,0 0 22px #00b2ca,0 0 52px rgba(0,178,202,.65)}\n.gz-logo em{font-style:normal;color:var(--accent);text-shadow:0 0 8px #00B2CA,0 0 26px rgba(0,178,202,.65);animation:gzFlick 5s infinite}\n.gz-sub{margin:8px 0 0;font:600 clamp(11px,1.5vw,14px) var(--mono,monospace);letter-spacing:.28em;text-transform:uppercase;color:var(--accent)}\n.gz-fl{position:absolute;font:700 clamp(16px,2.6vw,28px) var(--mono,monospace);color:rgba(127,227,242,.28);pointer-events:none;animation:gzFloat 7s ease-in-out infinite}\n.gz-snd{position:absolute;right:0;top:0}.gz-exit{position:absolute;left:0;top:0;border-color:#e5484d;color:#ffb3b5;font-weight:600}.gz-exit:hover,.gz-exit:focus-visible{background:#e5484d;color:#fff}.gz-exit-ov{position:fixed;left:auto;right:14px;top:14px;z-index:5}@media(max-width:620px){.gz-hero{padding-top:46px}}.gz-ask{position:fixed;inset:0;z-index:500;background:rgba(5,10,14,.8);display:flex;align-items:center;justify-content:center;padding:16px}.gz-ask>div{background:var(--surface,#142230);border:1px solid var(--line,#2a3b4d);border-radius:16px;padding:22px;max-width:420px;text-align:center;box-shadow:0 10px 40px rgba(0,0,0,.5)}.gz-ask p{margin:0 0 16px;font-size:18px}.gz-ask .xrow{justify-content:center}\n.gz-panel{background:var(--surface);border:1px solid var(--line);border-left:4px solid var(--accent);box-shadow:0 8px 24px rgba(0,0,0,.3)}\n.gz-chips{display:flex;flex-wrap:wrap;gap:8px;margin:8px 0 12px}\n.gz-chip{position:relative}.gz-chip input{position:absolute;opacity:0;width:100%;height:100%;margin:0;cursor:pointer}\n.gz-chip span{display:inline-flex;gap:8px;align-items:center;padding:8px 13px;min-height:40px;border-radius:12px;border:1px solid var(--line);background:linear-gradient(180deg,var(--surface2),var(--surface));color:var(--text);font:600 14px var(--body);box-shadow:0 3px 0 #070b10;transition:transform .12s}\n.gz-chip:hover span{transform:translateY(-2px)}\n.gz-chip span i{font:normal 12px var(--mono,monospace);color:var(--muted)}\n.gz-chip input:checked+span{background:var(--accent);border-color:var(--accent);color:var(--accent-ink);box-shadow:0 3px 0 #006574,0 0 14px rgba(0,178,202,.4)}.gz-chip input:checked+span i{color:var(--accent-ink)}\n.gz-chip input:focus-visible+span{outline:2px solid #fff;outline-offset:2px}\n.gz-chip input:disabled+span{opacity:.4}\n.gz-pick{margin-top:14px;padding-top:12px;border-top:1px dashed var(--line)}.gz-pick h3{margin:0 0 4px;font:700 16px var(--body);color:#fff}.gz-pickrow{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:8px 0}.gz-pickrow select{max-width:100%;min-width:260px;flex:1 1 260px}.gz-opts{display:grid;grid-template-columns:repeat(auto-fit,minmax(240px,1fr));gap:8px;margin:14px 0}.gz-opt1{display:flex;gap:10px;align-items:baseline;padding:10px 14px;border-radius:12px;border:1px solid var(--line);background:var(--bg);font:600 clamp(15px,1.9vw,22px)/1.35 var(--body);color:#fff}.gz-opt1 b{font:800 1em var(--mono,monospace);color:var(--accent)}.gz-opt1.ok{border-color:var(--ok);background:rgba(61,220,151,.14);box-shadow:0 0 22px rgba(61,220,151,.35)}.gz-opt1.dim{opacity:.45}.gz-ex{margin:8px 0;font-size:15px;color:var(--muted)}.gz-q.sm{font-size:clamp(18px,2.6vw,30px)}.gz-sel{display:flex;flex-wrap:wrap;gap:8px;min-height:48px;align-items:center;margin:6px 0 4px}.gz-barwrap{display:flex;align-items:center;gap:6px;margin:10px 0 4px}.gz-menus{display:grid;grid-template-columns:repeat(auto-fit,minmax(260px,1fr));gap:12px;margin:12px 0 6px}.gz-menus label{display:grid;gap:5px;font:700 14px var(--body);color:#fff;min-width:0}.gz-menus select{width:100%;min-width:0;border-color:var(--accent);font-size:15px;min-height:46px}.gz-res{display:flex;flex-wrap:wrap;gap:8px;max-height:300px;overflow:auto;padding:6px 4px 8px}.gz-find{border-color:var(--accent)!important;font-size:16px!important;min-height:46px!important}\n.gz-bar{display:flex;flex-wrap:nowrap;gap:8px;overflow-x:auto;scroll-snap-type:x proximity;padding:6px 4px 8px;flex:1;min-width:0;scrollbar-width:none;-ms-overflow-style:none}.gz-bar::-webkit-scrollbar{display:none;height:0}\n.gz-bar .gz-chip{flex:0 0 auto;scroll-snap-align:start}\n.gz-chip span b{font:700 11px var(--mono,monospace);letter-spacing:.08em;text-transform:uppercase;padding:2px 7px;border-radius:6px;background:rgba(0,178,202,.22);color:var(--accent)}\n.gz-chip input:checked+span b{background:rgba(0,34,42,.25);color:var(--accent-ink)}\n.gz-arr{flex:0 0 auto;width:40px;height:40px;border-radius:10px;border:1px solid var(--line);background:var(--surface);color:#fff;font:700 22px/1 var(--body);cursor:pointer}\n.gz-arr:hover{background:var(--surface2)}\n.gz-lf{font:700 12px var(--mono,monospace);letter-spacing:.14em;text-transform:uppercase;color:var(--accent);margin:14px 0 0}\n.gz-tm{display:grid;gap:6px;min-width:0;padding-bottom:8px}.gz-tm .gz-nm{font-weight:700}.gz-mem{display:block;font:500 12px/1.35 var(--body);font-style:normal;color:var(--muted);margin-top:2px;overflow-wrap:anywhere}.gz-rank .gz-mem{font-size:13px}\n.gz-names{display:grid;grid-template-columns:repeat(auto-fill,minmax(230px,1fr));gap:8px;margin:10px 0}\n.gz-names input,.gz-in{width:100%;padding:9px 11px;border-radius:9px;border:1px solid var(--line);background:var(--bg);color:var(--text);font:500 14px var(--body);min-height:40px}\n.gz-grid2{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:8px;margin:10px 0}\n.gz-ta{width:100%;min-height:110px;padding:10px 12px;border-radius:10px;border:1px solid var(--line);background:var(--bg);color:var(--text);font:13px/1.45 var(--mono,monospace)}\n.gz-opt{display:flex;gap:10px;align-items:center;margin:8px 0;font-size:14.5px}.gz-opt input{width:20px;height:20px;accent-color:var(--accent)}\n.gz-go{padding:14px 28px!important;min-height:52px;font:800 18px var(--body)!important;letter-spacing:.06em;text-transform:uppercase;border-radius:14px!important;border:0!important;color:var(--accent-ink)!important;background:var(--accent)!important;box-shadow:0 5px 0 #006574,0 0 22px rgba(0,178,202,.4);animation:gzGlow 2.2s infinite;cursor:pointer}\n.gz-go:hover{filter:brightness(1.08)}.gz-go:active{transform:translateY(3px);box-shadow:0 2px 0 #006574}\n.gz-score{display:flex;flex-wrap:wrap;gap:10px;margin:0 0 16px}\n.gz-team{flex:1 1 140px;min-width:130px;padding:10px 14px;border-radius:12px;border:2px solid var(--line);background:var(--bg);color:var(--text);text-align:left;cursor:pointer;font:600 14px var(--body);transition:border-color .2s}\n.gz-team b{display:block;font:800 clamp(24px,3.4vw,40px) var(--mono,monospace);color:var(--ok);text-shadow:0 0 10px var(--ok),0 0 26px rgba(61,220,151,.5);margin-top:2px;letter-spacing:.04em}\n.gz-team.on{border-color:var(--accent);box-shadow:0 0 0 3px rgba(0,178,202,.25),0 0 28px rgba(0,178,202,.4);animation:gzTeam 1.8s ease-in-out infinite}\n.gz-team small{display:block;color:var(--accent);font-size:12px;min-height:1.1em}\n.gz-board{display:grid;grid-template-columns:repeat(var(--n),minmax(124px,1fr));gap:7px;overflow-x:auto;padding:4px 2px 10px}\n.gz-cat{display:flex;flex-direction:column;align-items:center;justify-content:center;text-align:center;padding:10px 6px;min-height:68px;border-radius:10px;background:linear-gradient(180deg,var(--surface2),var(--surface));border:1px solid var(--line);box-shadow:inset 0 -3px 0 rgba(0,178,202,.7);font:800 clamp(11px,1.25vw,15px) var(--body);letter-spacing:.02em;text-transform:uppercase;color:#fff;overflow-wrap:break-word;hyphens:manual}\n.gz-cat small{display:block;font:600 11px var(--mono,monospace);letter-spacing:.12em;color:var(--accent);margin-top:3px}\n.gz-tile{min-height:clamp(56px,9vw,100px);border-radius:10px;border:1px solid var(--line);background:linear-gradient(160deg,#1f3345,var(--surface2) 55%,var(--surface));color:var(--accent);font:900 clamp(20px,3.2vw,40px) var(--mono,monospace);text-shadow:0 2px 0 #04232a,0 0 16px rgba(0,178,202,.55);box-shadow:inset 0 0 22px rgba(0,0,0,.3),0 5px 0 #070b10;cursor:pointer;transition:transform .12s,box-shadow .12s}\n.gz-tile:hover:not(:disabled){transform:translateY(-4px) scale(1.04);box-shadow:inset 0 0 22px rgba(0,0,0,.2),0 9px 0 #070b10,0 0 30px rgba(0,178,202,.55)}\n.gz-tile:active:not(:disabled){transform:translateY(3px);box-shadow:0 2px 0 #070b10}\n.gz-tile:focus-visible{outline:3px solid #fff;outline-offset:2px}\n.gz-tile:disabled{background:repeating-linear-gradient(45deg,var(--bg),var(--bg) 8px,var(--surface) 8px,var(--surface) 16px);border-color:var(--line);box-shadow:none;color:transparent;text-shadow:none;cursor:default}\n.gz-intro .gz-tile{animation:gzIn .4s both;animation-delay:calc(var(--d)*22ms)}\n.gz-ov{position:fixed;inset:0;z-index:300;background:radial-gradient(circle at 50% 25%,#0f2f38 0,var(--bg) 72%);display:flex;align-items:center;justify-content:center;padding:16px;overflow:auto}\n.gz-card{width:min(980px,100%);background:linear-gradient(160deg,var(--surface2),var(--surface) 70%);border:2px solid var(--accent);border-radius:20px;padding:clamp(16px,3vw,34px);box-shadow:0 0 70px rgba(0,178,202,.25);animation:gzPop .28s both}\n.gz-meta{display:flex;flex-wrap:wrap;gap:10px;align-items:center;font:700 13px var(--mono,monospace);letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}\n.gz-pts{color:var(--accent);text-shadow:0 0 12px rgba(0,178,202,.6);font-size:16px}\n.gz-dd{background:#F5B84B;color:#2b1700;border-radius:8px;padding:4px 12px;font-weight:900;animation:gzPulse 1s infinite}\n.gz-q{font:700 clamp(22px,3.5vw,44px)/1.3 var(--body);margin:20px 0;color:var(--text);text-shadow:0 2px 0 rgba(0,0,0,.4)}\n.gz-a{font:800 clamp(22px,3.2vw,38px)/1.3 var(--body);margin:14px 0;padding:14px 18px;border-radius:12px;border:2px solid var(--ok);background:rgba(61,220,151,.14);color:var(--text);box-shadow:0 0 30px rgba(61,220,151,.35);animation:gzPop .25s both}\n.gz-time{display:inline-block;min-width:64px;padding:4px 10px;border-radius:8px;background:var(--bg);color:var(--ok);text-shadow:0 0 8px var(--ok)}.gz-time.low{background:#5a1c1c;color:#fff;text-shadow:none;animation:gzPulse .7s infinite}\n.gz-rows{display:grid;gap:8px;margin:12px 0}\n.gz-row{display:flex;flex-wrap:wrap;gap:8px;align-items:center;padding:8px 10px;border-radius:10px;border:1px solid var(--line);background:var(--bg)}\n.gz-row.act{border-color:var(--accent);box-shadow:0 0 14px rgba(0,178,202,.4)}.gz-row .nm{flex:1 1 120px;font-weight:700;color:#fff}\n.gz-row .btn{min-width:84px;font-weight:700}.gz-row .btn.ok{background:rgba(61,220,151,.14);border-color:var(--ok);color:var(--text)}.gz-row .btn.no{background:rgba(229,100,110,.14);border-color:#E5646E;color:var(--text)}\n.gz-row .btn:disabled{opacity:.35;cursor:default}\n.gz-rank{display:grid;gap:8px;margin:14px 0}.gz-rank div{display:flex;justify-content:space-between;gap:12px;padding:12px 16px;border-radius:12px;border:1px solid var(--line);background:var(--bg);font:700 18px var(--body);color:#fff}\n.gz-rank div:first-child{border-color:var(--accent);background:linear-gradient(90deg,rgba(0,178,202,.25),var(--bg));box-shadow:0 0 28px rgba(0,178,202,.35)}\n.gz-win{font:900 clamp(24px,4.4vw,48px)/1.15 var(--body);color:var(--accent);text-shadow:0 0 14px rgba(0,178,202,.7);margin:6px 0 4px;animation:gzPop .5s both}\n.gz-msg{min-height:1.3em;font-size:13px;color:var(--muted)}\n.gz-own{display:flex;flex-wrap:wrap;gap:8px;align-items:center;margin:6px 0}\n.gz-cv{position:absolute;inset:0;width:100%;height:100%;pointer-events:none;z-index:5}\n@keyframes gzFlick{0%,92%,100%{opacity:1}93%{opacity:.4}95%{opacity:1}97%{opacity:.55}}\n@keyframes gzFloat{0%,100%{transform:translateY(0) rotate(-4deg)}50%{transform:translateY(-14px) rotate(5deg)}}\n@keyframes gzGlow{0%,100%{box-shadow:0 5px 0 #006574,0 0 14px rgba(0,178,202,.3)}50%{box-shadow:0 5px 0 #006574,0 0 38px rgba(0,178,202,.85)}}@keyframes gzPulse{0%,100%{transform:scale(1)}50%{transform:scale(1.045)}}\n@keyframes gzTeam{0%,100%{box-shadow:0 0 0 3px rgba(0,178,202,.2),0 0 18px rgba(0,178,202,.3)}50%{box-shadow:0 0 0 4px rgba(0,178,202,.35),0 0 34px rgba(0,178,202,.55)}}\n@keyframes gzIn{from{opacity:0;transform:translateY(14px) scale(.9)}to{opacity:1;transform:none}}\n@keyframes gzPop{from{opacity:0;transform:scale(.88)}to{opacity:1;transform:none}}\n@media (prefers-reduced-motion:reduce){#xGame *,.gz-ov,.gz-ov *{animation:none!important;transition:none!important}}';
  document.head.appendChild(s);
}


/* ---------- Look & Sound ---------- */
var snd=sget("gw-gz-snd",false),ac=null;
function tone(f,t0,d,type,v,f2){
  try{ac=ac||new (window.AudioContext||window.webkitAudioContext)();var o=ac.createOscillator(),g=ac.createGain(),t=ac.currentTime+t0;
    o.type=type||"square";o.frequency.setValueAtTime(f,t);if(f2)o.frequency.exponentialRampToValueAtTime(f2,t+d);
    g.gain.setValueAtTime(0.0001,t);g.gain.exponentialRampToValueAtTime(v||0.08,t+0.01);g.gain.exponentialRampToValueAtTime(0.0001,t+d);
    o.connect(g);g.connect(ac.destination);o.start(t);o.stop(t+d+0.02);}catch(e){}
}
function sfx(k){
  if(!snd)return;
  if(k==="pick"){tone(660,0,.08,"square");tone(880,.07,.08,"square");}
  else if(k==="reveal"){tone(440,0,.1,"triangle",.1);tone(660,.09,.16,"triangle",.1);}
  else if(k==="ok"){[523,659,784,1047].forEach(function(f,i){tone(f,i*.09,.14,"square",.07);});}
  else if(k==="no"){tone(180,0,.35,"sawtooth",.08,90);}
  else if(k==="dd"){tone(220,0,.7,"sawtooth",.07,1100);tone(1100,.7,.2,"square",.07);}
  else if(k==="start"){[392,523,659,784].forEach(function(f,i){tone(f,i*.08,.12,"square",.06);});}
  else if(k==="end"){[523,523,523,659,784,659,784,1047].forEach(function(f,i){tone(f,i*.14,.18,"square",.07);});}
}
function reduced(){try{return window.matchMedia("(prefers-reduced-motion: reduce)").matches;}catch(e){return false;}}
/* Fernsehstudio über dem Spiel: gamescenes.js */
function studio(over,cheer){
  if(!window.GWScene||!root||!root.firstChild)return;
  if(!S){window.GWScene.sync("jp",{before:root.firstChild,demo:true});return;}
  var n=S.cats.reduce(function(a,c){return a+c.clues.length;},0),u=n-S.left;if(!Array.isArray(S.jh))S.jh=[];while(S.jh.length<u)S.jh.push(-1);S.jh.length=u;
  window.GWScene.sync("jp",{before:root.firstChild,n:n,h:S.jh,key:S.cats,over:over,cheer:cheer});
}
function hero(){
  var gl="";
  var ex=S?'<button type="button" class="btn gz-exit" id="gzExit" title="Zurück zur Spielhalle (Esc)" aria-label="Spiel verlassen und zur Spielhalle zurückkehren">✕ Spiel verlassen</button>':'';
  return '<div class="gz-hero">'+gl+ex+'<button type="button" class="btn gz-snd" id="gzSnd" aria-pressed="'+snd+'">Ton: '+(snd?'an':'aus')+'</button><h2 class="gz-logo">IT <em>JEOPARDY</em></h2><p class="gz-sub">Spielhalle · IT English Learning Gateway</p></div>';
}
function confetti(){
  if(reduced()||!root)return;
  var cv=document.createElement("canvas");cv.className="gz-cv";root.appendChild(cv);
  var W=cv.width=root.clientWidth,H=cv.height=root.clientHeight,ctx=cv.getContext("2d");if(!ctx){root.removeChild(cv);return;}
  var cols=["#00B2CA","#3DDC97","#E8F0F5","#5FD4E4","#F5B84B","#17232F"],P=[];
  for(var i=0;i<170;i++)P.push({x:Math.random()*W,y:-20-Math.random()*H*.5,vx:(Math.random()-.5)*3,vy:2+Math.random()*4,r:4+Math.random()*6,a:Math.random()*6,va:(Math.random()-.5)*.3,c:cols[i%cols.length]});
  var t0=Date.now();
  (function f(){
    ctx.clearRect(0,0,W,H);
    P.forEach(function(p){p.x+=p.vx;p.y+=p.vy;p.a+=p.va;ctx.save();ctx.translate(p.x,p.y);ctx.rotate(p.a);ctx.fillStyle=p.c;ctx.fillRect(-p.r/2,-p.r/4,p.r,p.r/2);ctx.restore();});
    if(Date.now()-t0<3800&&cv.parentNode)requestAnimationFrame(f);else if(cv.parentNode)cv.parentNode.removeChild(cv);
  })();
}

/* ---------- Daten ---------- */
function parseLines(text,src){
  var map={},order=[];
  String(text||"").split(/\r?\n/).forEach(function(line){
    line=line.trim();if(!line||line.charAt(0)==="#")return;
    var f=(line.indexOf("\t")>-1?line.split("\t"):line.split(";")).map(function(x){return x.trim();});
    if(f.length<5||!f[0])return;
    var p=parseInt(f[2],10);if(!(p>0)||!f[3]||!f[4])return;
    var key=(f[0]+"|"+f[1]).toLowerCase();
    if(!map[key]){map[key]={name:f[0],lf:f[1]||"Allgemein",clues:[],src:src};order.push(key);}
    map[key].clues.push({p:p,q:f[3],a:f[4],h:f[5]||""});
  });
  return order.map(function(k){var c=map[k];c.clues.sort(function(a,b){return a.p-b.p;});return c;});
}
function lfKey(lf){var n=parseInt(String(lf).replace(/\D/g,""),10);return isNaN(n)?99:n;}
function rebuildPool(){
  var std=pool.filter(function(c){return c.src!=="own";});
  pool=std.concat(own.map(function(c){return {name:c.name,lf:c.lf,clues:c.clues,src:"own"};}));
}
function loadAll(){
  var std=fetch("jeopardy.json",{cache:"no-cache"}).then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(d){
    return (d.categories||[]).map(function(c){return {name:c.name,lf:c.lf||"Allgemein",src:"std",clues:(c.clues||[]).map(function(x){return {p:x[0],q:x[1],a:x[2],h:x[3]||""};})};});
  }).catch(function(){return [];});
  var inbox=fetch("jeopardy-neu.txt",{cache:"no-cache"}).then(function(r){return r.ok?r.text():"";}).catch(function(){return "";}).then(function(t){return parseLines(t,"std");});
  return Promise.all([std,inbox]).then(function(a){
    own=sget(LSK,[]);if(!Array.isArray(own))own=[];
    pool=a[0].concat(a[1]);rebuildPool();loaded=true;
  });
}
function ownToText(){
  var out=[];own.forEach(function(c){c.clues.forEach(function(x){out.push([c.name,c.lf,x.p,x.q,x.a,x.h||""].join(";"));});});
  return out.join("\n");
}
function importText(text){
  var cats=parseLines(text,"own"),n=0;
  cats.forEach(function(nc){
    var ex=own.filter(function(c){return c.name.toLowerCase()===nc.name.toLowerCase()&&c.lf.toLowerCase()===nc.lf.toLowerCase();})[0];
    if(!ex){own.push({name:nc.name,lf:nc.lf,clues:nc.clues.slice()});n+=nc.clues.length;return;}
    nc.clues.forEach(function(x){var i=ex.clues.findIndex(function(y){return y.p===x.p;});if(i>-1)ex.clues[i]=x;else ex.clues.push(x);n++;});
    ex.clues.sort(function(a,b){return a.p-b.p;});
  });
  sset(LSK,own);rebuildPool();return {cats:cats.length,clues:n};
}
function autoHint(a){var w=String(a).split(/[\s(\/]/)[0]||a;return "Beginnt mit „"+w.charAt(0)+"“ · erstes Wort: "+w.length+" Buchstaben";}

/* ---------- Setup ---------- */
function seg(id,opts,cur){return '<div class="seg" id="'+id+'" role="group">'+opts.map(function(o){return '<button type="button" data-v="'+o[0]+'" aria-pressed="'+(String(o[0])===String(cur))+'">'+esc(o[1])+'</button>';}).join("")+'</div>';}
function bindSeg(id,fn){var s=$(id);if(!s)return;s.addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;fn(b.getAttribute("data-v"));});}
function groupedPool(){
  var g={};pool.forEach(function(c,i){if(!c.clues.length)return;(g[c.lf]=g[c.lf]||[]).push(i);});
  return Object.keys(g).sort(function(a,b){return lfKey(a)-lfKey(b)||a.localeCompare(b);}).map(function(k){return [k,g[k]];});
}

/* ---------- Themenpool: alle Lernfelder und Themen ---------- */
function loadQI(){
  if(QI)return Promise.resolve(QI);
  return fetch("qindex.json").then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(d){QI=(d&&d.lfs)||[];return QI;}).catch(function(){QI=[];return QI;});
}
function loadQF(id){
  if(QF[id])return QF[id];
  QF[id]=fetch("q-"+id+".json").then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(d){return d.topics||[];}).catch(function(){delete QF[id];return null;});
  return QF[id];
}
function lfInfo(id){for(var i=0;i<(QI||[]).length;i++)if(QI[i].id===id)return QI[i];return null;}
function mcClues(t){
  var L="ABCD",qs=(t.q||[]).filter(function(x){return x&&x.q&&x.o&&x.o.length>=2&&typeof x.a==="number"&&x.o[x.a]!=null;});
  if(qs.length<3)return [];
  var pick=shuffle(qs).slice(0,5);
  pick.sort(function(a,b){var sz=function(x){return x.q.length+x.o.join("").length;};return sz(a)-sz(b);});
  return pick.map(function(x,i){
    var wrong=[];x.o.forEach(function(_,k){if(k!==x.a)wrong.push(k);});
    var w=wrong.length?wrong[Math.floor(Math.random()*wrong.length)]:0;
    return {p:(i+1)*100,q:x.q,o:x.o.slice(0,4),ai:x.a,a:L.charAt(x.a)+") "+x.o[x.a],h:"Es ist nicht Option "+L.charAt(w)+".",e:x.e||""};
  });
}
function topicIdx(key){for(var i=0;i<pool.length;i++)if(pool[i].tkey===key)return i;return -1;}
function tKey(lfId,t){return lfId+"|"+t.n+"|"+(t.s||"");} /* Themen-Nummern wiederholen sich je Abschnitt (core/extra/history), darum gehört der Abschnitt zum Schlüssel */
function addTopic(lfId,n,sec){
  if(lfId==="g")return addGram(n);
  sec=sec||"";
  var key=lfId+"|"+n+"|"+sec,ix=topicIdx(key);
  if(ix>-1)return Promise.resolve(ix);
  return loadQF(lfId).then(function(tops){
    if(!tops)return -1;
    var t=null;for(var i=0;i<tops.length;i++)if(tops[i].n===n&&(!sec||(tops[i].s||"")===sec)){t=tops[i];break;}
    if(!t)return -1;
    var cl=mcClues(t);if(!cl.length)return -1;
    if(topicIdx(key)>-1)return topicIdx(key);
    pool.push({name:t.t,lf:lfId,clues:cl,src:"topic",tkey:key});
    return pool.length-1;
  });
}
/* ---------- Grammatik: alle Themen der Grammatik-Seite als Kategorien ----------
   pickLf "g:*" = alle Themen, "g:<i>" = Bereich i aus GWGrammar.BK. Kategorie-Schlüssel im Pool: "g|<Unit-Nummer>".
   Aufgaben in grammar-ws.json: [Frage oder 0/1, richtig, falsch, falsch, falsch]; 0/1 steht für eine der Standardfragen in GQT. */
var GRD=null,GRP=null,GFQ="",AQ="",GQT=["Which sentence is correct?","Which question is correct?"];
function GW(){var g=window.GWGrammar;return g&&g.U&&g.U.length?g:null;}
function isG(v){return String(v).indexOf("g:")===0;}
function pad3(n){return ("000"+n).slice(-3);}
function gLv(n){var g=GW();return g&&g.lv?(g.lv(n)||""):"";}
function gUnit(n){var g=GW(),u=null;if(g)g.U.forEach(function(x){if(x[0]===n)u=x;});return u;}
function gArea(v){var g=GW();if(!g||v==="g:*")return null;return (g.BK||[])[parseInt(String(v).slice(2),10)]||null;}
function gUnits(v,q){
  var g=GW();if(!g)return [];
  var b=gArea(v),r=g.U.filter(function(u){return !b||(u[0]>=b[2]&&u[0]<=b[3]);});
  q=String(q||"").trim().toLowerCase();
  if(q)r=r.filter(function(u){return (pad3(u[0])+" "+u[1]+" "+gLv(u[0])).toLowerCase().indexOf(q)>-1||String(u[0])===q;});
  return r;
}
function loadGR(){
  if(GRD)return Promise.resolve(GRD);
  if(!GRP)GRP=fetch("grammar-ws.json").then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(d){GRD=(d&&d.u)||{};return GRD;}).catch(function(){GRP=null;return null;});
  return GRP;
}
function gClues(n){
  var L="ABCD",rows=((GRD&&GRD[n])||[]).filter(function(it){return it&&it.length>=5&&it[1]!=null;});
  if(rows.length<3)return [];
  var seen={},pick=[];
  shuffle(rows).forEach(function(it){var k=String(it[1]);if(pick.length<5&&!seen[k]){seen[k]=1;pick.push(it);}});
  function sz(it){return (typeof it[0]==="string"?it[0].length:0)+it.slice(1,5).join("").length;}
  pick.sort(function(a,b){return sz(a)-sz(b);});
  return pick.map(function(it,i){
    var q=typeof it[0]==="string"?it[0]:(GQT[it[0]]||GQT[0]),right=String(it[1]);
    var o=shuffle(it.slice(1,5).map(String)),ai=o.indexOf(right),wrong=[];
    o.forEach(function(_,k){if(k!==ai)wrong.push(k);});
    var w=wrong[Math.floor(Math.random()*wrong.length)];
    return {p:(i+1)*100,q:q,o:o,ai:ai,a:L.charAt(ai)+") "+right,h:"Es ist nicht Option "+L.charAt(w)+".",e:"",u:n};
  });
}
function addGram(n){
  var key="g|"+n,ix=topicIdx(key);
  if(ix>-1)return Promise.resolve(ix);
  var u=gUnit(n);if(!u)return Promise.resolve(-1);
  return loadGR().then(function(d){
    if(!d)return -1;
    var cl=gClues(n);if(!cl.length)return -1;
    if(topicIdx(key)>-1)return topicIdx(key);
    var lv=gLv(n);
    pool.push({name:u[1],lf:"Grammatik"+(lv?" · "+lv:""),clues:cl,src:"topic",tkey:key,gu:n});
    return pool.length-1;
  });
}
function gChips(){
  var us=gUnits(pickLf,GFQ);
  if(!us.length)return '<p class="hint" style="margin:6px 0">Kein Grammatikthema gefunden. Bitte ändere den Suchbegriff.</p>';
  return '<div class="gz-barwrap"><button type="button" class="gz-arr" data-dir="-1" data-bar="gzTBar" aria-label="Nach links scrollen">‹</button><div class="gz-bar" id="gzTBar" role="group" aria-label="Grammatikthemen">'+us.map(function(u){
    var ix=topicIdx("g|"+u[0]),on=ix>-1&&cfg.sel.indexOf(ix)>-1,lv=gLv(u[0]);
    return '<label class="gz-chip" title="'+esc("Unit "+pad3(u[0])+": "+u[1]+(lv?" ("+lv+")":""))+'"><input type="checkbox" data-t="g|'+u[0]+'"'+(on?' checked':'')+'><span><b>'+pad3(u[0])+'</b>'+esc(shortName(u[1],46))+(lv?' <i>'+esc(lv)+'</i>':'')+'</span></label>';
  }).join("")+'</div><button type="button" class="gz-arr" data-dir="1" data-bar="gzTBar" aria-label="Nach rechts scrollen">›</button></div>';
}
function gBarHtml(){
  var n=gUnits(pickLf,"").length;
  return '<div class="gz-pickrow" style="margin-bottom:0"><input type="search" class="gz-in" id="gzGQ" style="flex:1 1 260px;width:auto" placeholder="Grammatikthema suchen ('+n+' Themen): Wort, Niveau oder Nummer" aria-label="Grammatikthema suchen" value="'+esc(GFQ)+'" autocomplete="off"></div><div id="gzGBar">'+gChips()+'</div>';
}
function randGram(v,q,k,msg){
  var us=shuffle(gUnits(v,q)).slice(0,k);
  if(!us.length){say("gzPickMsg","Kein Grammatikthema gefunden.");return;}
  say("gzPickMsg","Wähle Grammatikthemen …");
  Promise.all(us.map(function(u){return addGram(u[0]);})).then(function(r){
    var ok=r.filter(function(x){return x>-1;}).length;
    say("gzPickMsg",ok?ok+" "+msg:"Die Grammatikaufgaben konnten nicht geladen werden. Bitte lade die Seite neu.");setSel(r);
  });
}
function randBoth(){
  say("gzPickMsg","Mische Lernfeld- und Grammatikthemen …");
  var lfs=shuffle((QI||[]).filter(function(l){return l.topics.length;})).slice(0,3);
  var jobs=lfs.map(function(l){var t=l.topics[Math.floor(Math.random()*l.topics.length)];return addTopic(l.id,t.n,t.s);});
  shuffle(gUnits("g:*","")).slice(0,6-jobs.length).forEach(function(u){jobs.push(addGram(u[0]));});
  Promise.all(jobs).then(function(r){say("gzPickMsg","Mix aus "+r.filter(function(x){return x>-1;}).length+" Themen gewählt (Lernfelder und Grammatik).");setSel(r);});
}
/* ---------- Suche über alles: Lernfeld-Themen, Grammatikthemen, Starter- und eigene Kategorien ----------
   AQ = Suchtext; mehrere Begriffe mit Komma trennen. Jeder Begriff bekommt eine eigene Trefferliste (höchstens AQMAX Chips). */
var AQMAX=40;
function aqTerms(){var seen={};return String(AQ||"").split(/[,;\n]/).map(function(x){return x.trim().replace(/\s+/g," ");}).filter(function(x){var k=x.toLowerCase();if(x.length<2||seen[k])return false;seen[k]=1;return true;}).slice(0,8);}
function aqOn(){return aqTerms().length>0;}
function aqFind(term){
  var ws=term.toLowerCase().split(" "),a=[],b=[];
  function hit(s){s=s.toLowerCase();for(var i=0;i<ws.length;i++)if(s.indexOf(ws[i])<0)return false;return true;}
  pool.forEach(function(c,i){if(c.src!=="topic"&&c.clues.length&&hit(c.name+" "+c.lf))a.push({i:i});});
  var g=GW();if(g)g.U.forEach(function(u){if(hit(pad3(u[0])+" "+u[1]+" "+gLv(u[0])+" grammatik grammar"))(hit(u[1])?a:b).push({k:"g|"+u[0],tag:"Grammatik",name:u[1],lv:gLv(u[0])});});
  (QI||[]).forEach(function(l){l.topics.forEach(function(t){if(hit(t.t))a.push({k:tKey(l.id,t),tag:l.id,name:t.t,set:l.name});else if(hit(l.id+" "+l.name+" "+t.t))b.push({k:tKey(l.id,t),tag:l.id,name:t.t,set:l.name});});});
  return a.concat(b);
}
function aqChip(r){
  if(r.i!=null)return chipHtml(r.i);
  var ix=topicIdx(r.k),on=ix>-1&&cfg.sel.indexOf(ix)>-1;
  return '<label class="gz-chip" title="'+esc(r.name+(r.set?" ("+r.tag+" · "+r.set+")":"")+(r.lv?" ("+r.lv+")":""))+'"><input type="checkbox" data-t="'+esc(r.k)+'"'+(on?' checked':'')+'><span><b>'+esc(r.tag)+'</b>'+esc(shortName(r.name,48))+(r.lv?' <i>'+esc(r.lv)+'</i>':'')+'</span></label>';
}
function aqHtml(){
  var h='';
  aqTerms().forEach(function(t){
    var r=aqFind(t);
    h+='<p class="gz-lf">„'+esc(t)+'“ · '+(r.length?r.length+(r.length===1?' Treffer':' Treffer')+(r.length>AQMAX?' (die ersten '+AQMAX+' werden gezeigt; genauer suchen zeigt weniger)':''):'kein Treffer')+'</p>';
    if(r.length)h+='<div class="gz-res" role="group" aria-label="'+esc("Treffer für "+t)+'">'+r.slice(0,AQMAX).map(aqChip).join("")+'</div>';
  });
  return h+(QI&&QI.length?'':'<p class="hint" style="margin:6px 0">Die Lernfeld-Themen werden noch geladen …</p>');
}
function aqRand(){
  var seen={},all=[];aqTerms().forEach(function(t){aqFind(t).forEach(function(r){var k=r.i!=null?"i"+r.i:r.k;if(!seen[k]){seen[k]=1;all.push(r);}});});
  if(!all.length){say("gzPickMsg","Kein Treffer für diese Suche.");return;}
  say("gzPickMsg","Wähle Themen …");
  Promise.all(shuffle(all).slice(0,6).map(function(r){if(r.i!=null)return r.i;var p=r.k.split("|");return addTopic(p[0],parseInt(p[1],10),p[2]);})).then(function(x){say("gzPickMsg",x.filter(function(v){return v>-1;}).length+" Themen aus den Treffern gewählt.");setSel(x);});
}
/* ---------- Zwei Menüs mit allen Einzelthemen: #gzDG (alle Grammatikthemen), #gzDT (alle Themenpool-Themen) ----------
   Ein Thema im Menü antippen = als Kategorie hinzufügen; ein Thema mit Haken noch einmal antippen = wieder entfernen. */
function ddOn(key){var ix=topicIdx(key);return ix>-1&&cfg.sel.indexOf(ix)>-1;}
function ddOpt(key,txt){return '<option value="'+esc(key)+'">'+(ddOn(key)?'✓ ':'')+esc(txt)+'</option>';}
function ddG(){
  var g=GW();if(!g)return '<option value="">Grammatikthemen nicht verfügbar</option>';
  var h='<option value="">Grammatikthema wählen ('+g.U.length+' Themen) …</option>',done={};
  function o(u){done[u[0]]=1;var lv=gLv(u[0]);return ddOpt("g|"+u[0],pad3(u[0])+" · "+u[1]+(lv?" ("+lv+")":""));}
  (g.BK||[]).forEach(function(b){var us=g.U.filter(function(u){return u[0]>=b[2]&&u[0]<=b[3];});if(us.length)h+='<optgroup label="'+esc(b[0]+" · "+b[1]+" ("+us.length+" Themen)")+'">'+us.map(o).join("")+'</optgroup>';});
  var rest=g.U.filter(function(u){return !done[u[0]];});if(rest.length)h+='<optgroup label="Weitere Themen">'+rest.map(o).join("")+'</optgroup>';
  return h;
}
function ddT(){
  if(!QI||!QI.length)return '<option value="">Lernfeld-Themen werden geladen …</option>';
  var n=0;QI.forEach(function(l){n+=l.topics.length;});
  return '<option value="">Lernfeld-Thema wählen ('+n+' Themen) …</option>'+QI.map(function(l){
    return l.topics.length?'<optgroup label="'+esc(l.id+" · "+l.name+" ("+l.topics.length+" Themen)")+'">'+l.topics.map(function(t){return ddOpt(tKey(l.id,t),t.t+(t.s==="extra"?" (extra)":t.s==="history"?" (Geschichte)":""));}).join("")+'</optgroup>':'';}).join("");
}
function ddHtml(){return '<div class="gz-menus"><label>Grammatikthema hinzufügen<select id="gzDG" class="gz-in">'+ddG()+'</select></label><label>Lernfeld-Thema hinzufügen (Themenpool)<select id="gzDT" class="gz-in">'+ddT()+'</select></label></div>';}
function ddRefresh(){var a=$("gzDG"),b=$("gzDT");if(a){a.innerHTML=ddG();a.selectedIndex=0;}if(b){b.innerHTML=ddT();b.selectedIndex=0;}}
function ddPick(sel){
  var v=sel.value;sel.selectedIndex=0;if(!v)return;
  var p=v.split("|"),ix=topicIdx(v),k=ix>-1?cfg.sel.indexOf(ix):-1;
  if(k>-1){cfg.sel.splice(k,1);say("gzPickMsg","„"+pool[ix].name+"“ entfernt.");refreshBars();return;}
  if(cfg.sel.length>=6){say("gzPickMsg","Es sind schon 6 Kategorien gewählt. Entferne zuerst eine (Thema oben unter „Gewählt“ antippen).");return;}
  say("gzPickMsg","Lade Fragen …");
  addTopic(p[0],parseInt(p[1],10),p[2]).then(function(i){
    if(i<0){say("gzPickMsg","Dieses Thema konnte nicht geladen werden.");return;}
    if(cfg.sel.indexOf(i)<0&&cfg.sel.length<6)cfg.sel.push(i);
    say("gzPickMsg","„"+pool[i].name+"“ hinzugefügt ("+cfg.sel.length+" von 6).");refreshBars();
  });
}
function shortName(n,m){n=String(n);if(n.length<=m)return n;var c=n.slice(0,m);var k=c.lastIndexOf(" ");return (k>m*0.6?c.slice(0,k):c)+"…";}
function chipHtml(i){
  var c=pool[i],on=cfg.sel.indexOf(i)>-1;
  return '<label class="gz-chip" title="'+esc(c.name)+'"><input type="checkbox" data-i="'+i+'"'+(on?' checked':'')+'><span><b>'+esc(c.lf)+'</b>'+esc(shortName(c.name,36))+(c.src==="own"?' (eigene)':'')+' <i>'+c.clues.length+'</i></span></label>';
}
function barHtml(){
  var h='';
  groupedPool().forEach(function(g){g[1].forEach(function(i){h+=chipHtml(i);});});
  return h;
}
function stdIdx(){var r=[];pool.forEach(function(c,i){if(c.src!=="topic"&&c.clues.length)r.push(i);});return r.sort(function(a,b){return lfKey(pool[a].lf)-lfKey(pool[b].lf)||pool[a].name.localeCompare(pool[b].name);});}
function lfSelHtml(){
  var groups=[["Lernfelder (LF1 bis LF12b)",/^LF\d/],["Fächerübergreifend (LF-F)",/^LF-F/],["IT-Management (ITSM)",/^ITSM/],["Büromanagement (BM)",/^BM-/],["Zusatzqualifikationen (ZQ)",/^ZQ-/]];
  var h='<option value="_std"'+(pickLf==="_std"?' selected':'')+'>Starter-Kategorien und eigene Fragen ('+stdIdx().length+' Kategorien)</option>';
  var G=GW();
  if(G){
    h+='<optgroup label="Grammatik ('+G.U.length+' Themen der Grammatik-Seite)"><option value="g:*"'+(pickLf==="g:*"?' selected':'')+'>Alle Grammatikthemen ('+G.U.length+' Themen)</option>'+(G.BK||[]).map(function(b,i){
      return '<option value="g:'+i+'"'+(pickLf==="g:"+i?' selected':'')+'>'+esc("Grammatik · "+b[0]+" · Units "+pad3(b[2])+"–"+pad3(b[3])+" ("+b[1]+", "+(b[3]-b[2]+1)+" Themen)")+'</option>';}).join("")+'</optgroup>';
  }
  groups.forEach(function(g){
    var items=(QI||[]).filter(function(l){return g[1].test(l.id);});if(!items.length)return;
    h+='<optgroup label="'+esc(g[0])+'">'+items.map(function(l){return '<option value="'+esc(l.id)+'"'+(l.id===pickLf?' selected':'')+'>'+esc(l.id+" · "+l.name+" ("+l.topics.length+" Themen)")+'</option>';}).join("")+'</optgroup>';
  });
  return h;
}
function topicBarHtml(){
  if(aqOn())return aqHtml();
  if(pickLf==="_std"){
    var ix=stdIdx();if(!ix.length)return '<p class="hint" style="margin:6px 0">Noch keine Starter- oder eigenen Fragen vorhanden.</p>';
    return '<div class="gz-barwrap"><button type="button" class="gz-arr" data-dir="-1" data-bar="gzTBar" aria-label="Nach links scrollen">‹</button><div class="gz-bar" id="gzTBar" role="group" aria-label="Starter-Kategorien">'+ix.map(chipHtml).join("")+'</div><button type="button" class="gz-arr" data-dir="1" data-bar="gzTBar" aria-label="Nach rechts scrollen">›</button></div>';
  }
  if(isG(pickLf))return GW()?gBarHtml():'<p class="hint" style="margin:6px 0">Die Grammatikthemen konnten nicht geladen werden. Bitte lade die Seite neu.</p>';
  var l=lfInfo(pickLf);if(!l)return '<p class="hint" style="margin:6px 0">Wähle oben ein Lernfeld, dann erscheinen alle seine Themen in einer Leiste.</p>';
  var tag={core:"",extra:"extra",history:"Geschichte"};
  return '<div class="gz-barwrap"><button type="button" class="gz-arr" data-dir="-1" data-bar="gzTBar" aria-label="Nach links scrollen">‹</button><div class="gz-bar" id="gzTBar" role="group" aria-label="Themen">'+l.topics.map(function(t){
    var ix=topicIdx(tKey(l.id,t)),on=ix>-1&&cfg.sel.indexOf(ix)>-1;
    return '<label class="gz-chip" title="'+esc(t.t)+'"><input type="checkbox" data-t="'+esc(tKey(l.id,t))+'"'+(on?' checked':'')+'><span><b>'+(tag[t.s]?esc(tag[t.s]):'#'+t.n)+'</b>'+esc(shortName(t.t,42))+'</span></label>';
  }).join("")+'</div><button type="button" class="gz-arr" data-dir="1" data-bar="gzTBar" aria-label="Nach rechts scrollen">›</button></div>';
}
function pickHtml(){
  return '<div class="gz-pick"><h3>Lernfeld oder Grammatik und Thema wählen</h3><p class="hint" style="margin:0">Jedes Thema wird zu einer Kategorie mit 5 Fragen (100 bis 500 Punkte, Multiple Choice aus den Übungsfragen des Gateways), bei jedem Spiel neu gemischt. Unter „Grammatik“ stehen alle '+(GW()?GW().U.length:"")+' Grammatikthemen der Grammatik-Seite bereit, auch gemischt mit Lernfeld-Themen. Unter „Starter-Kategorien“ findest du außerdem die vorbereiteten und eigenen Fragen.</p>'+
   ddHtml()+'<p class="hint" style="margin:0 0 10px">In den beiden Menüs stehen alle Einzelthemen. Ein Thema antippen fügt es als Kategorie hinzu, Grammatik und Lernfelder lassen sich frei mischen (bis zu 6 Kategorien). Ein Thema mit Haken noch einmal antippen entfernt es.</p>'+
   '<div class="gz-pickrow" style="margin-bottom:0"><input type="search" class="gz-in gz-find" id="gzAQ" style="flex:1 1 300px;width:auto" placeholder="Alle Themen durchsuchen, z. B.: support, present simple, irregular verbs" aria-label="Alle Lernfeld- und Grammatikthemen durchsuchen" value="'+esc(AQ)+'" autocomplete="off"></div><p class="hint" style="margin:4px 0 0">Die Suche findet Themen aus allen Lernfeldern, der Grammatik und den Starter-Kategorien gleichzeitig. Mehrere Suchbegriffe mit Komma trennen, dann Themen antippen. Ohne Suchbegriff gilt die Auswahl im Menü darunter.</p>'+
   '<div class="gz-pickrow"><select id="gzLfSel" class="gz-in" aria-label="Lernfeld wählen">'+lfSelHtml()+'</select>'+
   '<button type="button" class="btn" id="gzLfRand">6 zufällige aus dieser Auswahl</button><button type="button" class="btn" id="gzMixRand">Mix: 6 Themen aus verschiedenen Lernfeldern</button>'+(GW()?'<button type="button" class="btn" id="gzGrRand">Mix: 6 Grammatikthemen</button><button type="button" class="btn" id="gzBothRand">Mix: 3 Lernfeld- und 3 Grammatikthemen</button>':'')+'</div>'+
   '<div id="gzTopics">'+topicBarHtml()+'</div><p class="gz-msg" id="gzPickMsg" role="status"></p></div>';
}
function selHtml(){
  if(!cfg.sel.length)return '<span class="hint" style="margin:0">Noch nichts gewählt. Wähle unten Themen in den beiden Menüs (alle Grammatikthemen, alle Lernfeld-Themen) oder nutze die Suche.</span>';
  return cfg.sel.map(chipHtml).join("");
}
function refreshBars(){
  var b=$("gzSelBar");if(b)b.innerHTML=selHtml();ddRefresh();
  var t=$("gzTopics");if(t){var tb=$("gzTBar"),sc2=tb?tb.scrollLeft:0,rs=[];t.querySelectorAll(".gz-res").forEach(function(x){rs.push(x.scrollTop);});t.innerHTML=topicBarHtml();var nb=$("gzTBar");if(nb)nb.scrollLeft=sc2;t.querySelectorAll(".gz-res").forEach(function(x,i){if(rs[i])x.scrollTop=rs[i];});}
  updCnt();
}
function setSel(ixs){cfg.sel=ixs.filter(function(i){return i>-1;}).slice(0,6);refreshBars();}
function onTopic(t){
  var parts=t.getAttribute("data-t").split("|"),lfId=parts[0],n=parseInt(parts[1],10),key=t.getAttribute("data-t");
  if(!t.checked){var ix=topicIdx(key),k=cfg.sel.indexOf(ix);if(k>-1)cfg.sel.splice(k,1);refreshBars();return;}
  if(cfg.sel.length>=6){t.checked=false;return;}
  say("gzPickMsg","Lade Fragen …");t.disabled=true;
  addTopic(lfId,n,parts[2]).then(function(ix){
    if(ix<0){say("gzPickMsg","Dieses Thema konnte nicht geladen werden.");t.checked=false;t.disabled=false;return;}
    if(cfg.sel.indexOf(ix)<0&&cfg.sel.length<6)cfg.sel.push(ix);
    say("gzPickMsg","");refreshBars();
  });
}
function randTopics(){
  if(aqOn()){aqRand();return;}
  if(pickLf==="_std"){var ix=shuffle(stdIdx().filter(function(i){return pool[i].clues.length>=3;})).slice(0,6);setSel(ix);say("gzPickMsg",ix.length+" Kategorien gewählt.");return;}
  if(isG(pickLf)){randGram(pickLf,GFQ,6,"Grammatikthemen gewählt"+(gArea(pickLf)?" ("+gArea(pickLf)[0]+")":"")+".");return;}
  var l=lfInfo(pickLf);if(!l){say("gzPickMsg","Bitte zuerst ein Lernfeld wählen.");return;}
  say("gzPickMsg","Wähle Themen …");
  var ts=shuffle(l.topics).slice(0,Math.min(6,l.topics.length));
  Promise.all(ts.map(function(t){return addTopic(l.id,t.n,t.s);})).then(function(r){say("gzPickMsg",r.filter(function(x){return x>-1;}).length+" Themen aus "+l.id+" gewählt.");setSel(r);});
}
function randMix(){
  say("gzPickMsg","Mische Themen aus verschiedenen Lernfeldern …");
  var lfs=shuffle((QI||[]).filter(function(l){return l.topics.length;})).slice(0,6);
  Promise.all(lfs.map(function(l){var t=l.topics[Math.floor(Math.random()*l.topics.length)];return addTopic(l.id,t.n,t.s);})).then(function(r){say("gzPickMsg","Mix aus "+r.filter(function(x){return x>-1;}).length+" Lernfeldern gewählt.");setSel(r);});
}
function setup(){
  if(!QI){loadQI().then(function(){if(!S&&root&&$("gzLfSel")){$("gzLfSel").innerHTML=lfSelHtml();ddRefresh();}});}
  stopTimer();S=null;
  var h=hero()+savedHtml()+'<div class="xq gz-panel"><h2 class="xh3" style="margin-top:0">1 · Spielmodus</h2>'+seg("gzMode",[["trainer","Trainer leitet das Spiel"],["selbst","Gruppen spielen selbstständig"]],cfg.mode)+
   '<p class="hint">'+(cfg.mode==="trainer"?'Der Trainer wählt die Felder, zeigt die Antwort und vergibt die Punkte. Gut zum Teilen des Bildschirms im Kurs.':'Die Gruppen sind reihum dran, wählen ein Feld, besprechen die Antwort, decken sie auf und entscheiden ehrlich, ob sie richtig war. Mit Hinweis-Knopf und optionalem Timer.')+'</p></div>'+
   '<div class="xq gz-panel"><h2 class="xh3" style="margin-top:0">2 · Teams</h2>'+seg("gzN",[2,3,4,5,6].map(function(n){return [n,n+" Teams"];}),cfg.nTeams)+
   '<div class="gz-names">'+cfg.names.slice(0,cfg.nTeams).map(function(n,i){return '<div class="gz-tm"><input class="gz-nm" data-i="'+i+'" value="'+esc(n)+'" aria-label="Name Team '+(i+1)+'" maxlength="24"><input class="gz-in gz-mb" data-i="'+i+'" value="'+esc(cfg.members[i]||"")+'" aria-label="Namen der Lernenden in Team '+(i+1)+'" placeholder="Lernende, z. B. Anna, Ben, Cem" maxlength="200" autocomplete="off"></div>';}).join("")+'</div><p class="hint" style="margin:0">Optional: Trage unter jedem Team die Namen der Lernenden ein, mit Komma getrennt. Sie stehen dann im Spiel unter dem Teamnamen und in der Rangliste. Die Namen bleiben nur in diesem Browser.</p></div>'+
   '<div class="xq gz-panel"><h2 class="xh3" style="margin-top:0">3 · Kategorien wählen <span class="hint" id="gzCnt"></span></h2><div class="xrow" style="margin:6px 0"><span class="hint" style="margin:0">Gewählt:</span><button type="button" class="btn" id="gzClear">Auswahl löschen</button></div><div class="gz-sel" id="gzSelBar" role="group" aria-label="Gewählte Kategorien">'+selHtml()+'</div>'+pickHtml();
  h+='</div><div class="xq gz-panel"><h2 class="xh3" style="margin-top:0">4 · Optionen</h2>'+
   '<label class="gz-opt"><input type="checkbox" id="gzMinus"'+(cfg.minus?' checked':'')+'> Falsche Antworten ziehen Punkte ab</label>'+
   '<label class="gz-opt"><input type="checkbox" id="gzDD"'+(cfg.dd?' checked':'')+'> Ein „Daily Double“-Feld (doppelte Punkte)</label>'+
   '<label class="gz-opt">Zeit pro Team zum Antworten: <select id="gzTime" class="gz-in" style="width:auto">'+[[0,"aus"],[20,"20 Sekunden"],[30,"30 Sekunden"],[45,"45 Sekunden"],[60,"60 Sekunden"],[90,"90 Sekunden"]].map(function(o){return '<option value="'+o[0]+'"'+(cfg.time===o[0]?' selected':'')+'>'+o[1]+'</option>';}).join("")+'</select></label></div>'+
   '<div class="xrow"><button type="button" class="btn gz-go" id="gzStart">▶ Spiel starten</button><button type="button" class="btn" id="gzSofaBtn" title="'+esc((window.GWSofa&&window.GWSofa.tip)||"")+'">🛋 Sofa-Modus</button><span class="gz-msg" id="gzMsg" role="status"></span></div>'+
   '<p class="hint">Keine Lust zu spielen? Im <b>Sofa-Modus</b> laufen die Fragen von selbst, Kategorie für Kategorie, ohne Teams und Punkte (ohne Auswahl: alle Standard-Kategorien).</p>'+
   '<h2 class="sec">Eigene Fragen hinzufügen</h2>'+
   '<details class="xq gz-panel"><summary><b>Einzelne Frage hinzufügen</b></summary><div class="gz-grid2"><input class="gz-in" id="gzFC" placeholder="Kategorie (z. B. Netzwerke)" maxlength="40"><input class="gz-in" id="gzFL" list="gzLfs" placeholder="Lernfeld (z. B. LF3)" maxlength="12"><select class="gz-in" id="gzFP">'+[100,200,300,400,500].map(function(p){return '<option>'+p+'</option>';}).join("")+'</select></div>'+
   '<datalist id="gzLfs">'+["LF1","LF2","LF3","LF4","LF5","LF6","LF7","LF8","LF9","LF10","LF11","LF12","Allgemein","Zusatz"].map(function(l){return '<option value="'+l+'">';}).join("")+'</datalist>'+
   '<input class="gz-in" id="gzFQ" placeholder="Frage (Englisch)" style="margin-bottom:8px"><div class="gz-grid2"><input class="gz-in" id="gzFA" placeholder="Antwort"><input class="gz-in" id="gzFH" placeholder="Hinweis (optional)"></div><div class="xrow"><button type="button" class="btn key" id="gzAdd1">Frage hinzufügen</button><span class="gz-msg" id="gzMsg1" role="status"></span></div></details>'+
   '<details class="xq gz-panel"><summary><b>Viele Fragen auf einmal einfügen</b></summary><p class="hint">Eine Zeile pro Frage: <code>Kategorie;Lernfeld;Punkte;Frage;Antwort;Hinweis</code> (Hinweis optional, Tabulator statt Semikolon geht auch). Pro Kategorie am besten 5 Fragen mit 100 bis 500 Punkten.</p><textarea class="gz-ta" id="gzTa" placeholder="Netzwerke Plus;LF3;100;This cable type uses twisted pairs and RJ45 plugs.;Ethernet cable;"></textarea><div class="xrow"><button type="button" class="btn key" id="gzImp">Fragen importieren</button><span class="gz-msg" id="gzMsg2" role="status"></span></div></details>'+
   '<details class="xq gz-panel"><summary><b>Fragen mit KI erstellen lassen</b></summary><p class="hint">Thema eingeben, Prompt kopieren, bei Duck.ai (ohne Konto), ChatGPT, Gemini oder Claude einfügen und die Antwort oben bei „Viele Fragen auf einmal einfügen“ importieren.</p><div class="gz-grid2"><input class="gz-in" id="gzPT" placeholder="Thema, z. B. LF3 Netzwerke oder Linux" maxlength="80"><select class="gz-in" id="gzPL"><option>A2</option><option selected>B1</option><option>B2</option></select></div><div class="xrow"><button type="button" class="btn key" id="gzPC">Prompt kopieren</button><span class="gz-msg" id="gzMsg3" role="status"></span></div></details>'+
   '<details class="xq gz-panel"><summary><b>Meine Fragen sichern oder löschen</b> ('+own.length+' Kategorien)</summary><p class="hint">Eigene Fragen werden nur in diesem Browser gespeichert. Kopiere sie zur Sicherheit in eine Datei oder schick sie dem Trainer, damit sie dauerhaft für alle in die Spielhalle kommen.</p><div class="gz-own"><button type="button" class="btn" id="gzCopy">Meine Fragen kopieren</button><button type="button" class="btn" id="gzDelAll">Alle eigenen Fragen löschen</button></div>'+
   '<div id="gzOwnList">'+own.map(function(c,i){return '<div class="gz-own"><span><b>'+esc(c.name)+'</b> · '+esc(c.lf)+' · '+c.clues.length+' Fragen</span><button type="button" class="btn" data-del="'+i+'">Löschen</button></div>';}).join("")+'</div><span class="gz-msg" id="gzMsg4" role="status"></span></details>';
  h+='<div data-gwp="gz"></div>';
  root.innerHTML=h;studio();wireSetup();updCnt();
  if($("gzResume")){$("gzResume").onclick=function(){var x=savedGame();if(!x){setup();return;}S=x;sfx("start");board();};$("gzDrop").onclick=function(){sdel(GSK);setup();};}
}
function updCnt(){
  var c=$("gzCnt");if(c)c.textContent="("+cfg.sel.length+" von 6 gewählt)";
  root.querySelectorAll('.gz-chip input').forEach(function(i){var on=i.checked;i.disabled=!on&&cfg.sel.length>=6;});
}
function say(id,t){var e=$(id);if(e)e.textContent=t;}
function promptText(topic){
  return "You are a quiz writer for a German vocational IT English course (Fachinformatiker/in).\n"+
  "Create a Jeopardy-style question set about: "+(topic||"[TOPIC]")+".\n\nRules:\n- 5 categories, each with exactly 5 clues worth 100, 200, 300, 400 and 500 points; difficulty rises with the points.\n- Clues are written in English at the language level given below. Answers are short (one term or a short phrase). Every clue must have exactly one clear correct answer.\n- Output plain text only: no markdown, no numbering, no introduction, no closing remarks.\n- One line per clue, exactly in this format with semicolons: Category;Lernfeld;Points;Clue;Answer;Hint\n- Lernfeld is the matching Lernfeld, for example LF3, or Allgemein if none fits. The Hint is optional and may be left empty (keep the last semicolon).\n- Do not use semicolons inside the clue, answer or hint.\n- Technical content must be correct and current.\n\nLanguage level: ";
}
function wireSetup(){
  bindSeg("gzMode",function(v){cfg.mode=v;setup();});
  bindSeg("gzN",function(v){cfg.nTeams=parseInt(v,10);setup();});
  root.querySelectorAll(".gz-nm").forEach(function(i){i.addEventListener("input",function(){cfg.names[parseInt(i.getAttribute("data-i"),10)]=i.value;});});
  root.querySelectorAll(".gz-mb").forEach(function(i){i.addEventListener("input",function(){cfg.members[parseInt(i.getAttribute("data-i"),10)]=i.value;});});
  $("gzClear").onclick=function(){cfg.sel=[];root.querySelectorAll('.gz-chip input').forEach(function(i){i.checked=false;});updCnt();ddRefresh();};
  $("gzMinus").onchange=function(){cfg.minus=this.checked;};
  $("gzDD").onchange=function(){cfg.dd=this.checked;};
  $("gzTime").onchange=function(){cfg.time=parseInt(this.value,10);cfg.timeTouched=true;};
  $("gzStart").onclick=function(){
    if(!cfg.sel.length){say("gzMsg","Bitte wähle mindestens eine Kategorie (oder „6 zufällige Kategorien“).");return;}
    startGame();
  };
  $("gzSofaBtn").onclick=sofaGo;
  $("gzAdd1").onclick=function(){
    var c=$("gzFC").value.trim(),l=$("gzFL").value.trim()||"Allgemein",p=$("gzFP").value,q=$("gzFQ").value.trim(),a=$("gzFA").value.trim(),hh=$("gzFH").value.trim();
    if(!c||!q||!a){say("gzMsg1","Kategorie, Frage und Antwort werden gebraucht.");return;}
    var r=importText([c,l,p,q.replace(/;/g,","),a.replace(/;/g,","),hh.replace(/;/g,",")].join(";"));
    $("gzFQ").value="";$("gzFA").value="";$("gzFH").value="";
    say("gzMsg1",r.clues?"Gespeichert. Die Kategorie erscheint oben in der Auswahl.":"Das hat nicht geklappt.");keepOpen();
  };
  $("gzImp").onclick=function(){
    var r=importText($("gzTa").value);
    if(!r.clues){say("gzMsg2","Keine gültigen Zeilen gefunden. Format: Kategorie;Lernfeld;Punkte;Frage;Antwort;Hinweis");return;}
    $("gzTa").value="";say("gzMsg2",r.clues+" Fragen in "+r.cats+" Kategorie(n) importiert.");keepOpen();
  };
  $("gzPC").onclick=function(){
    var t=$("gzPT").value.trim();if(!t){say("gzMsg3","Bitte zuerst ein Thema eingeben.");return;}
    copyTxt(promptText(t)+$("gzPL").value+" (CEFR).",function(ok){say("gzMsg3",ok?"Prompt kopiert. Jetzt in eine KI einfügen.":"Kopieren war nicht möglich.");});
  };
  $("gzCopy").onclick=function(){if(!own.length){say("gzMsg4","Noch keine eigenen Fragen.");return;}copyTxt(ownToText(),function(ok){say("gzMsg4",ok?"Kopiert. Zum Sichern in ein Dokument einfügen.":"Kopieren war nicht möglich.");});};
  $("gzDelAll").onclick=function(){if(!own.length)return;if(!confirm("Wirklich alle eigenen Fragen in diesem Browser löschen?"))return;own=[];sset(LSK,own);cfg.sel=[];rebuildPool();setup();};
  $("gzOwnList").addEventListener("click",function(e){var b=e.target.closest("button[data-del]");if(!b)return;own.splice(parseInt(b.getAttribute("data-del"),10),1);sset(LSK,own);cfg.sel=[];rebuildPool();setup();});
}
var openIds=[];
function keepOpen(){openIds=[];root.querySelectorAll("details").forEach(function(d,i){if(d.open)openIds.push(i);});var m=[$("gzMsg1")&&$("gzMsg1").textContent,$("gzMsg2")&&$("gzMsg2").textContent];setup();root.querySelectorAll("details").forEach(function(d,i){if(openIds.indexOf(i)>-1)d.open=true;});if(m[0])say("gzMsg1",m[0]);if(m[1])say("gzMsg2",m[1]);}
function onChange(e){
  var t=e.target;if(!t.matches||!t.matches(".gz-chip input"))return;
  if(t.hasAttribute("data-t")){onTopic(t);return;}
  var i=parseInt(t.getAttribute("data-i"),10),k=cfg.sel.indexOf(i);
  if(t.checked&&k<0&&cfg.sel.length<6)cfg.sel.push(i);else if(!t.checked&&k>-1)cfg.sel.splice(k,1);
  refreshBars();
}
function copyTxt(txt,cb){
  function fb(){try{var ta=document.createElement("textarea");ta.value=txt;ta.style.position="fixed";ta.style.opacity="0";document.body.appendChild(ta);ta.select();var ok=document.execCommand("copy");document.body.removeChild(ta);cb(ok);}catch(e){cb(false);}}
  try{navigator.clipboard.writeText(txt).then(function(){cb(true);},fb);}catch(e){fb();}
}

/* ---------- Spiel ---------- */
function memList(x){var seen={};return String(x||"").split(/[,;\n]/).map(function(v){return v.trim().replace(/\s+/g," ").slice(0,30);}).filter(function(v){var k=v.toLowerCase();if(!v||seen[k])return false;seen[k]=1;return true;}).slice(0,12);}
function memHtml(t){return t&&Array.isArray(t.m)&&t.m.length?'<em class="gz-mem">'+esc(t.m.join(", "))+'</em>':'';}
function startGame(){
  var cats=cfg.sel.map(function(i){var c=pool[i];
    if(c.gu&&GRD){var fresh=gClues(c.gu);if(fresh.length)c.clues=fresh;} /* Grammatik: bei jedem Spiel neue Fragen aus der Unit */
    return {name:c.name,lf:c.lf,clues:c.clues.slice(0,6).map(function(x){return {p:x.p,q:x.q,a:x.a,h:x.h,o:x.o,ai:x.ai,e:x.e,u:x.u,used:false};})};});
  var rows=0;cats.forEach(function(c){rows=Math.max(rows,c.clues.length);});
  var teams=cfg.names.slice(0,cfg.nTeams).map(function(n,i){return {name:(n||"").trim()||("Team "+(i+1)),score:0,m:memList(cfg.members[i])};});
  var dd=null;
  if(cfg.dd){var all=[];cats.forEach(function(c,ci){c.clues.forEach(function(x,ri){if(ri>=1)all.push([ci,ri]);});});if(all.length)dd=shuffle(all)[0];}
  S={fresh:true,mode:cfg.mode,cats:cats,rows:rows,teams:teams,active:0,dd:dd,minus:cfg.minus,time:cfg.time,left:cats.reduce(function(n,c){return n+c.clues.length;},0)};
  sfx("start");board();
}
function scoreHtml(){
  return '<div class="gz-score" aria-live="polite">'+S.teams.map(function(t,i){return '<button type="button" class="gz-team'+(i===S.active?' on':'')+'" data-t="'+i+'" aria-pressed="'+(i===S.active)+'">'+esc(t.name)+memHtml(t)+'<b>'+t.score+'</b><small>'+(i===S.active?(S.mode==="selbst"?'ist dran':'wählt das nächste Feld'):'')+'</small></button>';}).join("")+'</div>';
}
function board(){
  saveGame();
  var h=hero()+'<div class="xrow" style="margin-top:0"><button type="button" class="btn" id="gzEnd">Spiel beenden</button><button type="button" class="btn" id="gzFs">Vollbild</button><span class="hint" style="margin:0">'+(S.mode==="trainer"?'Klick auf ein Team: wer wählt das nächste Feld. Tipp: Bildschirm im Kurs teilen.':'Die Gruppen sind reihum dran.')+'</span></div>'+scoreHtml();
  h+='<div class="gz-board'+(S.fresh?' gz-intro':'')+'" style="--n:'+S.cats.length+'" role="grid">';
  S.cats.forEach(function(c){h+='<div class="gz-cat" role="columnheader">'+esc(c.name)+'<small>'+esc(c.lf)+'</small></div>';});
  for(var r=0;r<S.rows;r++){S.cats.forEach(function(c,ci){var x=c.clues[r];
    if(!x){h+='<div></div>';return;}
    h+='<button type="button" class="gz-tile" style="--d:'+(ci+r*S.cats.length)+'" data-c="'+ci+'" data-r="'+r+'"'+(x.used?' disabled aria-label="bereits gespielt"':' aria-label="'+esc(c.name)+' für '+x.p+' Punkte"')+'>'+x.p+'</button>';});}
  h+='</div><p class="hint">Ein Feld hat Daily Double: Die Punkte zählen doppelt.</p>';
  if(!S.dd)h=h.replace('<p class="hint">Ein Feld hat Daily Double: Die Punkte zählen doppelt.</p>','');
  S.fresh=false;root.innerHTML=h;studio();
  $("gzEnd").onclick=function(){ask("Spiel beenden und das Ergebnis anzeigen?","Ja, Ergebnis anzeigen",finish);};
  $("gzFs").onclick=function(){try{if(document.fullscreenElement)document.exitFullscreen();else root.requestFullscreen();}catch(e){}};
  root.querySelector(".gz-score").addEventListener("click",function(e){var b=e.target.closest("[data-t]");if(!b)return;S.active=parseInt(b.getAttribute("data-t"),10);board();});
  root.querySelector(".gz-board").addEventListener("click",function(e){var b=e.target.closest(".gz-tile");if(!b||b.disabled)return;openClue(parseInt(b.getAttribute("data-c"),10),parseInt(b.getAttribute("data-r"),10));});
}
function stopTimer(){if(timer){clearInterval(timer);timer=null;}}
function openClue(ci,ri){
  var c=S.cats[ci],x=c.clues[ri],isDD=!!(S.dd&&S.dd[0]===ci&&S.dd[1]===ri);
  cur={ci:ci,ri:ri,c:c,x:x,pts:x.p*(isDD?2:1),dd:isDD,rev:false,hint:false,tried:{},start:S.active,left:S.time,over:false};
  var ov=document.createElement("div");ov.className="gz-ov";ov.id="gzOv";ov.setAttribute("role","dialog");ov.setAttribute("aria-modal","true");ov.setAttribute("aria-label","Frage");
  (document.fullscreenElement||document.body).appendChild(ov);ov.addEventListener("click",onOv);document.addEventListener("keydown",onKey);
  sfx(isDD?"dd":"pick");paintClue();
  if(S.time>0){stopTimer();timer=setInterval(tick,1000);}
  var f=ov.querySelector("#gzRev");if(f)f.focus();
}
function fmt(s){return Math.floor(s/60)+":"+("0"+(s%60)).slice(-2);}
function tick(){
  if(!cur||cur.rev){stopTimer();return;}
  cur.left--;var t=$("gzT");
  if(cur.left<=0){cur.left=0;cur.over=true;stopTimer();}
  if(t){t.textContent=cur.over?"Zeit!":fmt(cur.left);t.classList.toggle("low",cur.left<=10);}
  if(cur.over)reveal();
}
function exHtml(x){
  var g=GW(),u=x&&x.u?gUnit(x.u):null;if(!g||!u||!g.ex)return "";
  return '<p class="gz-ex"><a href="'+esc(g.ex(u))+'" target="_blank" rel="noopener noreferrer" title="Kurze Erklärung auf Englisch und Deutsch bei Duck.ai (kostenlos, ohne Anmeldung)">📖 Erklärung: '+esc(u[1])+' ↗</a></p>';
}
function paintClue(){
  var ov=$("gzOv");if(!ov||!cur)return;
  var x=cur.x,h='<button type="button" class="btn gz-exit gz-exit-ov" id="gzExitOv" aria-label="Spiel verlassen und zur Spielhalle zurückkehren">✕ Spiel verlassen</button><div class="gz-card"><div class="gz-meta"><span>'+esc(cur.c.name)+'</span><span class="gz-pts">'+cur.pts+' Punkte</span>'+(cur.dd?'<span class="gz-dd">Daily Double: doppelte Punkte</span>':'')+(S.time>0?'<span>'+esc(S.teams[cur.start].name)+' ist dran</span>':'')+(S.time>0&&(!cur.rev||cur.over)?'<span class="gz-time'+(cur.left<=10?' low':'')+'" id="gzT">'+(cur.over?"Zeit!":fmt(cur.left))+'</span>':'')+'</div>'+
   '<p class="gz-q'+(x.o?' sm':'')+'" lang="en">'+(window.GWCQ||String)(esc(x.q))+'</p>'+(x.o?'<div class="gz-opts" lang="en">'+x.o.map(function(o,k){return '<div class="gz-opt1'+(cur.rev?(k===x.ai?' ok':' dim'):'')+'"><b>'+"ABCD".charAt(k)+'</b><span>'+esc(o)+'</span></div>';}).join("")+'</div>':'');
  if(cur.hint&&!cur.rev)h+='<p class="hint" style="font-size:16px">Hinweis: '+esc(x.h||autoHint(x.a))+'</p>';
  if(!cur.rev){
    h+='<div class="xrow">'+(S.mode==="selbst"?'<button type="button" class="btn" id="gzHint">Hinweis zeigen</button>':'')+'<button type="button" class="btn key" id="gzRev">Antwort zeigen (Leertaste)</button><button type="button" class="btn" id="gzBack">Zurück zum Board</button></div>';
  }else{
    h+='<p class="gz-a" lang="en">'+esc(x.a)+'</p>'+(x.e?'<p class="gz-ex">'+esc(x.e)+'</p>':'')+exHtml(x);
    if(S.mode==="selbst")h+='<p class="hint">Entscheidet gemeinsam und ehrlich: Hat die Gruppe, die dran war, richtig geantwortet?</p>';
    h+='<div class="gz-rows">'+S.teams.map(function(t,i){var tr=!!cur.tried[i];return '<div class="gz-row'+(i===S.active?' act':'')+'"><span class="nm">'+esc(t.name)+(i===S.active?' (dran)':'')+'</span><button type="button" class="btn ok" data-ok="'+i+'"'+(tr?' disabled':'')+'>Richtig +'+cur.pts+'</button><button type="button" class="btn no" data-no="'+i+'"'+(tr?' disabled':'')+'>Falsch'+(S.minus?' −'+cur.pts:'')+'</button></div>';}).join("")+'</div>'+
     '<div class="xrow"><button type="button" class="btn" id="gzNone">Niemand hat es gewusst, weiter</button></div>';
  }
  ov.innerHTML=h+'</div>';
}
function onKey(e){
  if(!$("gzOv"))return;
  if(e.key==="Escape"){closeClue(false);}
  else if((e.key===" "||e.key==="Enter")&&cur&&!cur.rev){var a=document.activeElement;if(a&&a.tagName==="BUTTON"&&a.id!=="gzRev")return;e.preventDefault();reveal();}
}
function reveal(){if(!cur||cur.rev)return;cur.rev=true;stopTimer();sfx("reveal");paintClue();var b=$("gzOv").querySelector("[data-ok]");if(b&&!b.disabled)b.focus();}
function onOv(e){
  var b=e.target.closest("button");if(!b||!cur)return;
  if(b.id==="gzExitOv")exitGame();
  else if(b.id==="gzRev")reveal();
  else if(b.id==="gzHint"){cur.hint=true;paintClue();}
  else if(b.id==="gzBack")closeClue(false);
  else if(b.id==="gzNone")closeClue(true);
  else if(b.hasAttribute("data-ok")){var i=parseInt(b.getAttribute("data-ok"),10);sfx("ok");cur.won=true;S.teams[i].score+=cur.pts;if(S.mode!=="selbst")S.active=i;closeClue(true);}
  else if(b.hasAttribute("data-no")){var j=parseInt(b.getAttribute("data-no"),10);sfx("no");if(S.minus)S.teams[j].score-=cur.pts;cur.tried[j]=true;
    var left=S.teams.filter(function(t,k){return !cur.tried[k];}).length;
    if(!left)closeClue(true);else paintClue();}
}
function closeClue(used){
  stopTimer();var ov=$("gzOv");if(ov&&ov.parentNode)ov.parentNode.removeChild(ov);document.removeEventListener("keydown",onKey);
  if(used&&cur){cur.x.used=true;S.left--;(S.jh=S.jh||[]).push(cur.won?1:0);if(S.mode==="selbst")S.active=(cur.start+1)%S.teams.length;}
  cur=null;
  if(S.left<=0){finish();return;}
  board();
}
function closeAsk(){var a=$("gzAsk");if(a&&a.parentNode)a.parentNode.removeChild(a);}
function ask(msg,yesLabel,onYes){
  closeAsk();var a=document.createElement("div");a.id="gzAsk";a.className="gz-ask";a.setAttribute("role","alertdialog");a.setAttribute("aria-modal","true");
  a.innerHTML='<div><p>'+esc(msg)+'</p><div class="xrow"><button type="button" class="btn" id="gzAskNo">Weiter spielen</button><button type="button" class="btn gz-exit" style="position:static" id="gzAskYes">'+esc(yesLabel)+'</button></div></div>';
  (document.fullscreenElement||document.body).appendChild(a);
  a.addEventListener("click",function(e){var b=e.target.closest("button");if(b&&b.id==="gzAskYes"){closeAsk();onYes();}else if(b||e.target===a)closeAsk();});
  $("gzAskNo").focus();
}
function exitGame(force){
  if(!force&&S&&!S.done&&S.cats.some(function(c){return c.clues.some(function(x){return x.used;});})){ask("Spiel verlassen? Der aktuelle Spielstand geht verloren.","✕ Ja, verlassen",function(){exitGame(true);});return;}
  closeAsk();stopTimer();var ov=$("gzOv");if(ov&&ov.parentNode)ov.parentNode.removeChild(ov);
  document.removeEventListener("keydown",onKey);cur=null;
  try{if(document.fullscreenElement)document.exitFullscreen();}catch(e){}
  setup();
  try{window.scrollTo(0,0);}catch(e){}
}
function finish(){
  stopTimer();S.done=true;sdel(GSK);
  if((S.jh||[]).length>=5){if(window.GWAkt) window.GWAkt.add("jp-"+window.GWAkt.day(),30,"IT-Jeopardy gespielt");}   /* Aktivitäts-Punkte: einmal am Tag, ab fünf gespielten Feldern */
  var r=S.teams.slice().sort(function(a,b){return b.score-a.score;});
  var best=r[0].score,winners=r.filter(function(t){return t.score===best;});
  root.innerHTML=hero()+'<div class="xq gz-panel"><p class="hint" style="margin:0">Spiel beendet</p><div class="gz-win">'+(winners.length>1?'Unentschieden: '+winners.map(function(t){return esc(t.name);}).join(", ").replace(/, ([^,]*)$/," und $1"):'Gewonnen hat: '+esc(winners[0].name))+'</div><div class="gz-rank">'+r.map(function(t){return '<div><span>'+esc(t.name)+memHtml(t)+'</span><span>'+t.score+'</span></div>';}).join("")+'</div>'+
   '<div class="xrow"><button type="button" class="btn gz-go" id="gzAgain">Nochmal mit denselben Kategorien</button><button type="button" class="btn" id="gzNew">Neues Spiel einrichten</button></div></div>';
  $("gzAgain").onclick=startGame;$("gzNew").onclick=setup;sfx("end");studio(true);confetti();
}


/* ---------- Sofa-Modus (gemeinsame Logik in sofa.js): Fragen der gewählten Kategorien laufen von selbst ---------- */
var SOFA=null,SFQ=[],SFI=-1;
function sofaCats(){
  var idx=cfg.sel.length?cfg.sel.slice():pool.map(function(c,i){return i;}).filter(function(i){return pool[i].src!=="topic";});
  return idx.map(function(i){return pool[i];}).filter(function(c){return c&&c.clues.length;});
}
function sofaNext(){
  /* Kategorie zu Ende: weiter zur nächsten Kategorie (nach der letzten wieder zur ersten) */
  if(!SFQ.length){var cs=sofaCats();if(!cs.length)return null;SFI=(SFI+1)%cs.length;var cc=cs[SFI];SFQ=cc.clues.map(function(x){return {c:cc,x:x};});}
  var o=SFQ.shift();if(!o)return null;var c=o.c,x=o.x,mc=x.o&&x.o.length>1&&typeof x.ai==="number";
  var card={tag:c.name+" · "+c.lf,q:(window.GWCQ||String)(esc(x.q))};
  if(mc){card.task="Welche Antwort ist richtig?";card.opts=x.o.map(function(t,i){return {label:t,ok:i===x.ai};});card.ex=x.e?esc(x.e):"";}
  else{card.task="Wie lautet die Antwort?";card.taskA="Hier ist die <b>Antwort</b>.";card.ex='<b>'+esc(x.a)+'</b>';}
  return card;
}
function sofaGo(){
  SFQ=[];SFI=-1;
  if(!SOFA&&window.GWSofa)SOFA=window.GWSofa.create({host:function(){return $("gzSofa");},card:true,next:sofaNext,onOff:function(){setup();}});
  if(!SOFA)return;
  if(!sofaCats().length){say("gzMsg","Für den Sofa-Modus gibt es noch keine Fragen. Wähle bitte eine Kategorie.");return;}
  stopTimer();S=null;root.innerHTML=hero().replace(/<button[^>]*id="gzSnd"[^>]*>[^<]*<\/button>/,"")+'<div id="gzSofa"></div>';
  if(!SOFA.start()){setup();return;}
  try{root.scrollIntoView({block:"start"});}catch(e){}
}

/* ---------- Start ---------- */
function init(){
  if(started)return;started=true;root=$("xGame");if(!root)return;css();
  root.innerHTML='<p class="hint">Fragen werden geladen …</p>';root.addEventListener("change",onChange);root.addEventListener("click",function(e){if(e.target.closest&&e.target.closest("#gzExit"))exitGame();});document.addEventListener("keydown",function(e){if(e.key==="Escape"&&$("gzAsk")){e.stopImmediatePropagation();closeAsk();return;}if(e.key==="Escape"&&S&&!$("gzOv")&&!document.fullscreenElement&&location.hash.slice(1).split("?")[0]==="jeopardy")exitGame();});root.addEventListener("change",function(e){if(e.target&&(e.target.id==="gzDG"||e.target.id==="gzDT")){ddPick(e.target);return;}if(e.target&&e.target.id==="gzLfSel"){pickLf=e.target.value;GFQ="";AQ="";if($("gzAQ"))$("gzAQ").value="";if(isG(pickLf))loadGR();var t=$("gzTopics");if(t)t.innerHTML=topicBarHtml();say("gzPickMsg","");}});root.addEventListener("click",function(e){if(e.target.closest("#gzLfRand"))randTopics();else if(e.target.closest("#gzMixRand"))randMix();else if(e.target.closest("#gzGrRand"))randGram("g:*","",6,"Grammatikthemen aus allen Bereichen gewählt.");else if(e.target.closest("#gzBothRand"))randBoth();});root.addEventListener("input",function(e){if(e.target&&e.target.id==="gzAQ"){AQ=e.target.value;var re=function(){var t=$("gzTopics");if(t&&!S){t.innerHTML=topicBarHtml();updCnt();}};if(aqOn()){if(!QI||!QI.length){QI=null;loadQI().then(re);}if(GW())loadGR();}re();say("gzPickMsg","");return;}if(e.target&&e.target.id==="gzGQ"){GFQ=e.target.value;var gb=$("gzGBar");if(gb){gb.innerHTML=gChips();updCnt();}}});root.addEventListener("click",function(e){var ar=e.target.closest(".gz-arr");if(ar){var bar=$(ar.getAttribute("data-bar")||"gzBar");if(bar)bar.scrollBy({left:parseInt(ar.getAttribute("data-dir"),10)*Math.max(200,bar.clientWidth*.7),behavior:reduced()?"auto":"smooth"});return;}var b=e.target.closest("#gzSnd");if(!b)return;snd=!snd;sset("gw-gz-snd",snd);b.setAttribute("aria-pressed",snd);b.textContent="Ton: "+(snd?"an":"aus");if(snd)sfx("pick");});
  loadAll().then(function(){setup();}).catch(function(){root.innerHTML='<p class="empty">Die Spielhalle konnte nicht geladen werden.</p>';});
}
function go(){if(location.hash.slice(1).split("?")[0]==="jeopardy")init();}
window.addEventListener("hashchange",go);
if(document.readyState==="loading")document.addEventListener("DOMContentLoaded",go);else go();
window.ITGW_GZ={parseLines:parseLines};
})();
