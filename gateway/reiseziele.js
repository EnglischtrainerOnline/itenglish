/* Reiseziele (#reiseziele), Unterseite von Virtlantis: ein Reisebüro mit Katalogen (2.1.2027, Wunsch von Kip).
   Ziele stehen in reiseziele.txt (nur Name und SLurl), die Seite sortiert alles alphabetisch und zählt selbst.
   Adresse eines Katalogs: #reiseziele?k=beaches, alle Kataloge: #reiseziele?k=alle */
(function(){
"use strict";
var root=document.getElementById("rzApp"); if(!root) return;
var DIRECT=!/claude/i.test(location.hostname);   /* auf claude.ai ist secondlife:// gesperrt, siehe virtualworld.js */
var K=[],ALL=[],open="",q="",pass=null;

/* ---------- Titelbilder der Kataloge: zwölf Plakatmotive in den Farben des Gateways ---------- */
var c=function(x,y,r,f){ return '<circle cx="'+x+'" cy="'+y+'" r="'+r+'" class="'+f+'"/>'; },
    p=function(d,f){ return '<path d="'+d+'" class="'+f+'"/>'; },
    r=function(x,y,w,h,f,o){ return '<rect x="'+x+'" y="'+y+'" width="'+w+'" height="'+h+'" rx="'+(o||0)+'" class="'+f+'"/>'; };
var M={
 meer:c(112,40,20,"s")+p("M0 62H160V100H0Z","b")+p("M0 74q20-8 40 0t40 0 40 0 40 0v26H0Z","m")+p("M0 100q40-22 96 0Z","s")+p("M36 92q4-26-4-46l5-1q8 22 5 47Z","d")+p("M33 46q-18-10-28 6 14-6 28-4-14 4-16 16 10-12 18-14 0 10 8 16 0-12-5-17 12 0 18 10 0-16-20-17Z","l"),
 berge:c(40,28,13,"s")+p("M0 100 48 36 84 84 108 52 160 100Z","m")+p("M48 36 62 55 52 52 45 60 36 52Z","w")+p("M108 52 120 63 110 62 103 68 100 62Z","w")+p("M0 100V88q40-14 80 0t80-2v14Z","b"),
 stadt:c(120,30,16,"s")+r(10,44,22,56,"m")+r(36,26,20,74,"b")+r(60,54,26,46,"m")+r(90,36,18,64,"b")+r(112,58,34,42,"m")+[[15,52],[23,62],[42,34],[42,50],[49,42],[66,62],[76,72],[96,46],[96,62],[120,66],[132,76]].map(function(a){ return r(a[0],a[1],5,6,"s"); }).join(""),
 burg:c(126,30,14,"s")+p("M0 100q40-22 80-22t80 22Z","b")+p("M44 82V44h6v6h6v-6h6v6h6V34h6v6h6v-6h6v6h6v-6h6v16h6v-6h6v6h6v-6h6v38Z","m")+p("M76 82V68q6-9 12 0v14Z","d")+p("M82 34V16l16 6-14 6v6Z","s"),
 wald:c(116,32,15,"s")+p("M0 100V86h160v14Z","b")+[[28,1],[60,1.25],[94,.95],[128,1.1]].map(function(a){ return '<g transform="translate('+a[0]+' 90) scale('+a[1]+')">'+p("M-3 4V-6h6V4Z","d")+p("M-18-6 0-32 18-6ZM-14-22 0-46 14-22Z","m")+'</g>'; }).join(""),
 sterne:c(108,46,25,"m")+'<ellipse cx="108" cy="46" rx="42" ry="9" class="n" transform="rotate(-18 108 46)"/>'+[[18,20],[40,44],[62,16],[26,74],[56,82],[146,16],[140,84],[80,90]].map(function(a,i){ return c(a[0],a[1],i%3?1.6:2.6,"w"); }).join("")+p("M30 78q0-22 12-30 12 8 12 30l-6-4H36Z","s")+c(42,62,4,"d"),
 ballon:p("M0 100q40-18 80-10t80-8v18Z","b")+p("M80 10c20 0 30 14 30 27S94 62 88 70H72C66 62 50 50 50 37S60 10 80 10Z","m")+p("M80 10c9 0 13 14 13 27s-5 25-8 33H75c-3-8-8-20-8-33s4-27 13-27Z","s")+r(73,76,14,10,"d",2)+p("M22 32q4-8 11-4 8-8 14 2 8 0 6 7H20q-4-3 2-5ZM118 58q4-8 11-4 8-8 14 2 8 0 6 7h-33q-4-3 2-5Z","w"),
 koffer:r(34,38,92,52,"m",8)+p("M62 38V28q0-6 6-6h24q6 0 6 6v10h-7v-9H69v9Z","d")+r(48,38,7,52,"b")+r(105,38,7,52,"b")+c(80,62,13,"s")+p("M80 53l3 6 6 1-4 4 1 6-6-3-6 3 1-6-4-4 6-1Z","d")+p("M0 90h160v10H0Z","b"),
 laden:r(28,40,104,54,"b")+p("M22 24h116l8 20H14Z","m")+[14,58,102].map(function(x){ return p("M"+x+" 44h22v5q-11 10-22 0Z","s"); }).join("")+[36,80,124].map(function(x){ return p("M"+x+" 44h22v5q-11 10-22 0Z","w"); }).join("")+r(40,60,38,24,"l",2)+r(92,60,24,34,"d",2)+p("M0 94h160v6H0Z","m"),
 buehne:p("M0 0h160v12q-20 12-40 0-20 12-40 0-20 12-40 0-20 12-40 0Z","m")+p("M50 12 22 90h56ZM110 12 82 90h56Z","l")+p("M0 88h160v12H0Z","b")+p("M70 78V40l34-8v38q0 8-9 8t-9-7 12-6V46l-22 5v33q0 8-9 8t-9-7 12-7Z","s"),
 taucher:p("M0 20q20-8 40 0t40 0 40 0 40 0v80H0Z","b")+p("M34 58q20-22 48 0-28 22-48 0ZM78 58l16-12v24Z","s")+c(46,55,3,"d")+p("M110 100q-8-20 0-34t0-26q10 14 2 28t4 32ZM130 100q-6-14 2-24t-2-18q12 10 5 20t3 22Z","m")+c(104,36,3,"w")+c(98,27,2,"w")+p("M0 100q30-14 70-6t90-2v8Z","l"),
 kompass:c(80,52,38,"m")+c(80,52,31,"b")+p("M80 26 88 52 80 78 72 52Z","s")+p("M80 78 72 52h16Z","w")+c(80,52,4,"d")+[[80,18],[80,86],[46,52],[114,52]].map(function(a){ return c(a[0],a[1],2,"w"); }).join("")
};
var PIC={"adventure & fantasy":"burg","animation":"buehne","anime":"sterne","anthro/furry":"wald","art":"ballon","bars, pubs & restaurants":"stadt","beaches":"meer","cafes & hangouts":"stadt","castles & ruins":"burg","combat":"burg","communities & discussion":"stadt","education":"kompass","gadgets":"koffer","games":"ballon","haunted":"burg","help & how to":"kompass","home & garden":"wald","international":"koffer","land & estates":"berge","lgbtq+":"ballon","linden destinations":"kompass","media, movies & tv":"buehne","memorials":"berge","mobile friendly":"kompass","music":"buehne","nature & parks":"wald","pets & animals":"wald","photogenic spots":"berge","premium":"koffer","real life":"stadt","rides & mazes":"ballon","roleplaying":"burg","romance":"meer","science & technology":"sterne","second life demos":"sterne","second life origins":"kompass","social awareness":"kompass","spirituality & belief":"berge","sports & hobbies":"ballon","strange & mysterious":"sterne","underwater":"taucher","vacation spots":"meer","voice chat hotspots":"stadt","winter attractions":"berge"};
function pic(k){ return '<svg viewBox="0 0 160 100" preserveAspectRatio="xMidYMid slice" aria-hidden="true">'+M[PIC[k.en.toLowerCase()]||"laden"]+'</svg>'; }

var PLANE='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.500 15.500v-2l-8-5V3.500a1.500 1.500 0 0 0-3 0v5l-8 5v2l8-2.500v5.500l-2 1.500V21.500l3.500-1 3.500 1V20l-2-1.500V13z" fill="currentColor"/></svg>';
var COPY='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round"><rect x="8" y="8" width="12" height="12" rx="2"/><path d="M16 8V5a1 1 0 0 0-1-1H5a1 1 0 0 0-1 1v10a1 1 0 0 0 1 1h3"/></svg>';
var OK='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round"><path d="M5 12.500l4.500 4.500L19 7.500"/></svg>';

var css=document.createElement("style"); css.textContent=
'.rz{--am:var(--gwm,#F7A541);--ink:#0B1218;--board:#070C11;padding-top:24px}'+
/* Schalter: Suche links, Bordkarte rechts */
'.rz-top{display:grid;grid-template-columns:minmax(0,1fr) minmax(0,1.25fr);gap:20px;align-items:stretch}'+
'.rz-desk{position:relative;display:flex;flex-direction:column;justify-content:center;gap:12px;padding:38px 22px 22px;border:1px solid var(--line);border-radius:16px;background:var(--surface);overflow:hidden}'+
'.rz-desk::before{content:"";position:absolute;inset:0 0 auto;height:18px;background:repeating-linear-gradient(90deg,var(--accent) 0 28px,#E8F0F5 28px 56px)}'+
'.rz-desk label{font:600 20px/1.25 var(--display)}.rz-desk input{width:100%;box-sizing:border-box;min-height:50px;padding:10px 16px;font:500 17px var(--body);color:var(--text);background:var(--board);border:1px solid var(--line);border-radius:10px}.rz-desk p{margin:0;color:var(--muted);font-size:15px}'+
'.rz-pass{display:grid;grid-template-columns:minmax(0,1fr) 176px;min-height:232px;border-radius:16px;background:#F2EBDD;color:#15202A;position:relative;overflow:hidden}'+
'.rz-pass>div{padding:0 20px 18px;display:flex;flex-direction:column}.rz-pass .hd{margin:0 -20px 14px;padding:10px 20px;background:var(--accent);color:#06222A;font:700 14px var(--display);display:flex;align-items:center;gap:8px}.rz-pass .hd svg{width:20px;height:20px;transform:rotate(90deg)}'+
'.rz-pass small{font:500 12.5px var(--body);color:#55606A;display:block}.rz-pass h2{margin:0 0 10px;font:700 clamp(24px,3vw,34px)/1.1 var(--display);color:#15202A;overflow-wrap:anywhere}.rz-pass b{font:600 16px/1.3 var(--display);display:block}.rz-pass .u{font:500 13px/1.4 var(--mono);overflow-wrap:break-word;color:#15202A;text-decoration:underline;text-underline-offset:3px;margin-top:auto;padding-top:10px}'+
'.rz-pass .st{border-left:3px dotted #9C917C;gap:10px}.rz-pass .st .hd{margin-bottom:4px}.rz-bar{flex:1;min-height:34px;background:repeating-linear-gradient(90deg,#15202A 0 2px,transparent 2px 5px,#15202A 5px 9px,transparent 9px 11px,#15202A 11px 12px,transparent 12px 16px)}'+
'.rz-pass .go,.rz-pass .nx{display:flex;align-items:center;justify-content:center;gap:8px;min-height:44px;padding:6px 10px;border-radius:9px;font:700 16px var(--display);cursor:pointer;text-decoration:none;box-sizing:border-box;border:2px solid #15202A}.rz-pass .go{background:#15202A;color:#fff}.rz-pass .go:hover{background:#2B3C4A}.rz-pass .go svg{width:18px;height:18px}.rz-pass .nx{background:none;color:#15202A}.rz-pass .nx:hover{background:#E2D7C0}'+
/* Katalogregal */
'.rz h2.t{font:600 26px/1.2 var(--display);margin:0}.rz-hd{display:flex;flex-wrap:wrap;align-items:center;justify-content:space-between;gap:10px 20px;margin:38px 0 16px}'+
'.rz-b{min-height:44px;padding:8px 16px;border-radius:10px;border:1px solid var(--line);background:var(--surface2);color:var(--text);font:600 15px var(--display);cursor:pointer}.rz-b:hover,.rz-b[aria-pressed=true]{border-color:var(--accent);color:var(--accent)}'+
'.rz-rack{display:grid;grid-template-columns:repeat(auto-fill,minmax(150px,1fr));gap:22px 16px}'+
'.rz-k{position:relative;display:flex;flex-direction:column;padding:0;border:1px solid var(--line);border-radius:4px 10px 10px 4px;background:var(--surface2);color:var(--text);text-align:left;cursor:pointer;overflow:hidden;box-shadow:inset 5px 0 0 rgba(0,0,0,.28),0 9px 0 -4px var(--line);transition:transform .18s}.rz-k:hover{transform:translateY(-5px)}'+
'.rz-k svg{display:block;width:100%;aspect-ratio:8/5;background:color-mix(in srgb,var(--accent) 22%,#0B1620)}.rz-k:nth-child(3n+2) svg{background:color-mix(in srgb,var(--am) 30%,#101820)}.rz-k:nth-child(3n) svg{background:color-mix(in srgb,var(--accent) 48%,#0B1620)}'+
'.rz-k span{display:flex;flex-direction:column;flex:1;padding:10px 10px 12px 14px;gap:2px}.rz-k b{font:600 16px/1.2 var(--display);overflow-wrap:anywhere}.rz-k i{font:400 13.5px/1.3 var(--body);color:var(--muted)}.rz-k em{font:500 13px var(--mono);color:var(--am);margin-top:auto;padding-top:6px}'+
'.rz-k[aria-pressed=true]{border-color:var(--am);outline:2px solid var(--am)}'+
'.rz svg .s{fill:var(--am)}.rz svg .m{fill:var(--accent)}.rz svg .b{fill:color-mix(in srgb,var(--accent) 52%,#08131B)}.rz svg .d{fill:#0A151D}.rz svg .w{fill:#F2EBDD}.rz svg .l{fill:color-mix(in srgb,var(--accent) 40%,#F2EBDD);fill-opacity:.55}.rz svg .n{fill:none;stroke:#F2EBDD;stroke-width:3}.rz-k:nth-child(3n) svg .m{fill:color-mix(in srgb,var(--accent) 60%,#F2EBDD)}'+
/* Abflugtafel */
'.rz-bd{margin:0 0 24px;border:1px solid var(--line);border-radius:14px;background:var(--board);overflow:clip;scroll-margin-top:84px}.rz-bd.cv{content-visibility:auto;contain-intrinsic-size:auto 900px}'+
'.rz-bd header{all:unset;display:flex;flex-wrap:wrap;align-items:baseline;gap:4px 14px;padding:16px 20px;border-bottom:2px solid var(--am)}.rz-bd h3{margin:0;font:700 24px/1.2 var(--display);color:var(--am)}.rz-bd header span{color:var(--muted);font-size:15px}.rz-bd header .no{margin-left:auto;font:500 14px var(--mono);color:var(--text)}'+
'.rz-l{columns:2;column-gap:0;margin:0;padding:0;list-style:none;column-rule:1px solid var(--line)}'+
'.rz-l li{display:flex;align-items:center;gap:4px;padding:7px 10px 7px 20px;border-bottom:1px solid color-mix(in srgb,var(--line) 70%,transparent);break-inside:avoid}.rz-l li>div{flex:1;min-width:0}.rz-l b{display:block;font:600 16.5px/1.3 var(--display);color:var(--text);overflow-wrap:anywhere}.rz-l .u{font:400 12.5px/1.45 var(--mono);color:var(--muted);overflow-wrap:break-word;text-decoration:none}.rz-l .u:hover{color:var(--accent);text-decoration:underline}'+
'.rz-i{display:grid;place-items:center;flex:none;width:44px;height:44px;padding:0;border:0;border-radius:10px;background:none;color:var(--muted);cursor:pointer}.rz-i svg{width:19px;height:19px}.rz-i.f{color:var(--am)}.rz-i.f svg{width:22px;height:22px;transform:rotate(45deg)}.rz-i:hover{background:var(--am);color:var(--ink)}'+
'.rz :is(button,a,input):focus-visible{outline:2px solid var(--text);outline-offset:2px}.rz-note{margin:26px 0 0;color:var(--muted);max-width:75ch}.rz-note b{color:var(--text)}'+
'@media(max-width:860px){.rz-top{grid-template-columns:minmax(0,1fr)}.rz-l{columns:1}}'+
'@media(max-width:560px){.rz-pass{grid-template-columns:minmax(0,1fr)}.rz-pass .st{border-left:0;border-top:3px dotted #9C917C;padding-top:16px}.rz-pass .st .hd,.rz-bar{display:none}.rz-rack{grid-template-columns:repeat(2,minmax(0,1fr));gap:18px 12px}.rz-l li{padding-left:14px}.rz-bd header{padding:14px}}'+
'@media(prefers-reduced-motion:reduce){.rz-k{transition:none}.rz-k:hover{transform:none}}';
document.head.appendChild(css);

function esc(s){ return String(s).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
function abc(a,b){ return a.localeCompare(b,"en",{sensitivity:"base",numeric:true}); }
function key(s){ return s.toLowerCase().replace(/[^a-z0-9]+/g,"-").replace(/^-|-$/g,""); }
function num(n){ return n.toLocaleString("de-DE"); }
function ziele(n){ return num(n)+(n===1?" Ziel":" Ziele"); }
function parse(t){
  var k=null; t.replace(/^\uFEFF/,"").split(/\r?\n/).forEach(function(l){
    l=l.trim(); if(!l||l.charAt(0)==="#") return;
    if(l.charAt(0)==="@"){ var a=l.slice(1).split("="); k={en:a[0].trim(),de:(a[1]||"").trim(),z:[]}; k.id=key(k.en); K.push(k); return; }
    var f=l.split("|"), m=/\/secondlife\/([^\/?#]+\/\d+\/\d+\/\d+)/i.exec(f[1]||""); if(!k||!m) return;
    k.z.push({n:f[0].trim(),p:m[1],k:k});
  });
  K.sort(function(a,b){ return abc(a.en,b.en); });
  K.forEach(function(k){ k.z.sort(function(a,b){ return abc(a.n,b.n); }); k.z.forEach(function(d){ d.i=ALL.length; ALL.push(d); }); });
}
function web(d){ return "https://maps.secondlife.com/secondlife/"+d.p; }
function go(d){ return DIRECT?'href="secondlife://'+esc(d.p)+'"':'href="'+esc(web(d))+'" target="_blank" rel="noopener"'; }
function link(d){ return '<a class="u" href="'+esc(web(d))+'" target="_blank" rel="noopener" title="Karte öffnen">'+esc(web(d).slice(8)).replace(/\//g,"/<wbr>")+'</a>'; }
function board(k,z,many){
  return '<section class="rz-bd'+(many?" cv":"")+'"><header><h3 lang="en">'+esc(k.en)+'</h3><span>'+esc(k.de)+'</span><span class="no">'+ziele(z.length)+'</span></header><ul class="rz-l">'+z.map(function(d){
    return '<li><div><b lang="en">'+esc(d.n)+'</b>'+link(d)+'</div><button type="button" class="rz-i" data-c="'+d.i+'" title="SLurl kopieren" aria-label="SLurl kopieren: '+esc(d.n)+'">'+COPY+'</button><a class="rz-i f" '+go(d)+' title="Teleport" aria-label="Teleport: '+esc(d.n)+'">'+PLANE+'</a></li>'; }).join("")+'</ul></section>';
}
function card(){
  var d; do{ d=ALL[Math.floor(Math.random()*ALL.length)]; }while(d===pass&&ALL.length>1); pass=d;
  document.getElementById("rzPass").innerHTML='<div><p class="hd" style="margin-top:0">'+PLANE+'Bordkarte</p><small>Reiseziel</small><h2 lang="en">'+esc(d.n)+'</h2><small>Katalog</small><b>'+esc(d.k.en)+'</b>'+link(d)+'</div>'+
  '<div class="st"><p class="hd" style="margin-top:0">Abflug: jetzt</p><div class="rz-bar" aria-hidden="true"></div><a class="go" '+go(d)+'>'+PLANE+'Teleport</a><button type="button" class="nx" id="rzNext">Anderes Ziel</button></div>';
}
function show(){
  var h="",t="",s=q.trim().toLowerCase(),n=0;
  if(s.length>1){ K.forEach(function(k){ var all=(k.en+" "+k.de).toLowerCase().indexOf(s)>-1, z=all?k.z:k.z.filter(function(d){ return d.n.toLowerCase().indexOf(s)>-1; }); if(z.length){ n+=z.length; h+=board(k,z,true); } });
    t=n?ziele(n)+" gefunden":"Kein Ziel gefunden"; if(!n) h='<p style="color:var(--muted)">Versuche einen anderen Namen oder blättere in den Katalogen.</p>'; }
  else if(open==="alle"){ h=K.map(function(k){ return board(k,k.z,true); }).join(""); t="Alle Kataloge"; }
  else { var k=K.filter(function(k){ return k.id===open; })[0]||K[0]; h=board(k,k.z); t="Aufgeschlagen"; }
  document.getElementById("rzT").textContent=t; document.getElementById("rzOut").innerHTML=h;
  root.querySelectorAll("[data-k]").forEach(function(b){ b.setAttribute("aria-pressed",s.length<2&&b.dataset.k===open?"true":"false"); });
}
function jump(){ document.getElementById("rzHead").scrollIntoView({block:"start",behavior:matchMedia("(prefers-reduced-motion:reduce)").matches?"auto":"smooth"}); }
function pick(id,move){ open=id; q=""; document.getElementById("rzFind").value=""; show(); if(move){ try{ history.replaceState(null,"","#reiseziele?k="+id); }catch(e){} jump(); } }
function fromHash(){ var m=/^#reiseziele\?k=([a-z0-9-]+)/.exec(location.hash), id=m&&m[1]; return id&&(id==="alle"||K.some(function(k){ return k.id===id; }))?id:""; }
function start(){
  root.className="rz";
  root.innerHTML='<div class="rz-top"><div class="rz-desk"><label for="rzFind">Wohin möchtest du reisen?</label><input id="rzFind" type="search" autocomplete="off" placeholder="z. B. London oder Beach"><p>'+ziele(ALL.length)+' in '+K.length+' Katalogen, von A bis Z sortiert.</p></div><div class="rz-pass" id="rzPass" aria-live="polite"></div></div>'+
  '<div class="rz-hd"><h2 class="t">Kataloge</h2><button type="button" class="rz-b" data-k="alle">Alle Kataloge aufschlagen</button></div><div class="rz-rack">'+K.map(function(k){ return '<button type="button" class="rz-k" data-k="'+k.id+'">'+pic(k)+'<span><b lang="en">'+esc(k.en)+'</b><i>'+esc(k.de)+'</i><em>'+ziele(k.z.length)+'</em></span></button>'; }).join("")+'</div>'+
  '<div class="rz-hd" id="rzHead" style="scroll-margin-top:84px"><h2 class="t" id="rzT" aria-live="polite"></h2><button type="button" class="rz-b" id="rzUp">Zurück zum Regal</button></div><div id="rzOut"></div>'+
  '<p class="rz-note"><b>Gut zu wissen:</b> Das Flugzeug startet deinen Viewer und bringt dich direkt ans Ziel. Ein Klick auf die Adresse öffnet die Karte von Second Life. Die Orte gehören anderen Nutzern und können umziehen oder schließen (Stand der Liste: 8. August 2025). Ab 18 Jahren.</p>';
  card(); pick(fromHash()||K[0].id);
  if(fromHash()) setTimeout(function(){ document.getElementById("rzHead").scrollIntoView(); },60);
}
root.addEventListener("click",function(e){
  var b=e.target.closest("button"); if(!b) return;
  if(b.dataset.k){ pick(b.dataset.k,true); return; }
  if(b.id==="rzNext"){ card(); document.getElementById("rzNext").focus({preventScroll:true}); return; }
  if(b.id==="rzUp"){ root.querySelector(".rz-hd").scrollIntoView({block:"center"}); return; }
  if(b.dataset.c){ var u=web(ALL[+b.dataset.c]); var ok=function(){ b.innerHTML=OK; b.title="Kopiert"; setTimeout(function(){ b.innerHTML=COPY; b.title="SLurl kopieren"; },1600); }, no=function(){ window.prompt("SLurl kopieren:",u); }; try{ navigator.clipboard.writeText(u).then(ok,no); }catch(x){ no(); } }
});
var tm=0; root.addEventListener("input",function(e){ if(e.target.id!=="rzFind") return; q=e.target.value; clearTimeout(tm); tm=setTimeout(show,150); });
root.addEventListener("keydown",function(e){ if(e.target.id==="rzFind"&&e.key==="Enter"&&q.trim().length>1){ clearTimeout(tm); show(); jump(); } });
window.addEventListener("hashchange",function(){ var id=K.length&&fromHash(); if(id&&id!==open){ pick(id); jump(); } });

fetch("reiseziele.txt",{cache:"no-cache"}).then(function(r){ if(!r.ok) throw 0; return r.text(); }).then(function(t){ parse(t); if(!ALL.length) throw 0; start(); })
 .catch(function(){ root.innerHTML='<p>Die Reiseziele konnten nicht geladen werden. Bitte lade die Seite neu.</p>'; });
})();
