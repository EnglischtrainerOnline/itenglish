/* Virtual World (#virtual-world): Prim Man's teleport map. Destinations come from sl-ziele.txt (one line each).
   The map shows the Virtlantis regions as they really lie next to each other on the Second Life grid; pins sit at the SLurl's x/y.
   A region that is not in SIMS still works: it just has no place on the map. */
(function(){
"use strict";
var root=document.getElementById("vwApp"); if(!root) return;
/* claude.ai blocks secondlife:// links inside a page, so there the button opens the official SL map page (its "Teleport" button starts the viewer).
   On any other host, e.g. englischtraineronline.com, the button starts the viewer directly. */
var DIRECT=!/claude/i.test(location.hostname);

function R(c,l){ return l.map(function(a){ return '<rect x="'+a[0]+'" y="'+a[1]+'" width="'+a[2]+'" height="'+a[3]+'" rx="'+(a[4]||3)+'" fill="'+c+'"/>'; }).join(""); }
function E(c,l){ return l.map(function(a){ return '<ellipse cx="'+a[0]+'" cy="'+a[1]+'" rx="'+a[2]+'" ry="'+(a[3]||a[2])+'" fill="'+c+'"/>'; }).join(""); }
var G="#5E7242",G2="#4A5C36",S="#DCCB9E",D="#4A4846",ST="#8E8A84",W="#1F6A82";
/* name on the grid (upper case) → label, column, row, drawing (256 × 256, north up) */
var SIMS={
 "FEED A SMILE":{n:"Feed a Smile",c:2,r:0,a:R(G,[[3,3,250,250,26]])+E(G2,[[30,40,24,34],[222,30,26,20],[60,120,30,16]])+'<path d="M58 70 Q70 40 118 38 H178 Q200 70 194 120 Q186 146 150 150 H58 Z" fill="none" stroke="#C9BD93" stroke-width="5" stroke-dasharray="14 6"/>'+E(W,[[222,216,30,28],[124,84,17]])+R("#D48F8A",[[35,164,42,38],[86,164,32,14],[86,184,18,16],[52,226,30,14],[92,222,34,20]])+R("#B98A72",[[142,72,38,26],[76,78,28,14]])},
 "OCEANA":{n:"Oceana",c:2,r:1,a:R(ST,[[2,4,24,246,8]])+R(D,[[7,16,12,34],[7,66,14,50],[7,132,12,40],[7,190,14,46]])+'<path d="M147 44 L177 61 V95 L147 112 L117 95 V61 Z" fill="'+G+'" stroke="'+ST+'" stroke-width="6"/>'+E(D,[[202,60,10,5]])},
 "ACADEMIA":{n:"Academia",c:3,r:1,a:R(S,[[5,5,54,54,18],[68,5,122,54],[200,8,50,50],[5,70,54,50],[70,70,52,50],[134,70,116,50,24],[5,134,120,117],[136,134,50,50],[200,134,50,50],[136,199,50,50],[200,199,50,50]])+R(ST,[[14,144,102,98],[143,141,36,36],[143,206,36,36],[207,206,36,36],[84,82,24,26]])+R(D,[[78,12,28,40],[112,12,62,40],[18,82,26,26],[208,142,34,34],[210,18,30,28]])+E(ST,[[30,32,17],[190,92,24,12]])+E(W,[[222,94,12]])},
 "EDUNATION III":{n:"EduNation III",c:0,r:2,a:E(W,[[40,62,40,48],[182,45,38,34],[28,124,26],[30,206,32,34],[214,190,36,32],[205,234,48,20],[118,226,44,28]])+E(S,[[40,58,25,28],[182,45,27,23],[28,124,15],[30,206,20,22],[214,190,24,20],[208,236,36,14],[130,238,14,10],[128,120,11,8]])+E(G,[[36,54,13,15],[186,46,14,11],[28,205,10,12],[212,190,13,10]])+'<path d="M52 44 L88 14 L118 8 M60 74 L82 96" stroke="'+D+'" stroke-width="5" fill="none"/>'},
 "EDUNATION":{n:"EduNation",c:1,r:2,a:'<path d="M62 6 H232 Q250 10 246 60 V236 Q246 251 226 250 H24 Q4 248 10 218 Q50 200 58 172 V132 Q84 120 94 84 Q98 50 62 36 Z" fill="'+G+'"/>'+E("#7F9460",[[104,150,34,26],[160,32,16,12]])+R(ST,[[144,97,51,98]])+R(D,[[20,60,50,16],[22,86,48,14],[22,108,48,10],[60,162,26,20],[152,60,26,24]])+R("#A97B57",[[102,208,16,12],[124,208,16,12],[146,208,16,12],[168,208,16,12],[190,208,16,12],[212,208,16,12]])+E(D,[[227,130,4,10]])},
 "VIRTLANTIS":{n:"Virtlantis",c:2,r:2,a:R(G,[[5,8,116,50],[134,8,116,50],[5,71,52,50],[70,71,115,115],[198,71,52,50],[5,135,52,50],[198,135,52,50],[134,198,116,52]])+R("#D2A964",[[108,112,34,36],[81,78,18,26],[151,78,18,26],[81,152,18,26],[151,152,18,26]])+R(D,[[37,22,9,18],[210,22,9,18],[37,86,9,18],[210,86,9,18],[37,152,9,18],[210,152,9,18]])+R("#C8CCB8",[[22,24,10,14],[224,24,10,14],[22,88,10,14],[224,88,10,14],[22,154,10,14],[224,154,10,14]])+'<path d="M112 20 H140 L148 46 L140 78 H112 L104 46 Z" fill="#2E3A24"/>'+E(D,[[152,230,11],[198,236,13,6]])},
 "TRANSISTOR":{n:"Transistor",c:3,r:2,a:E("#7A6242",[[126,126,122]])+'<path d="M112 134 L20 62 L52 30 L112 104 Z M104 144 L6 170 L32 216 L100 156 Z" fill="var(--vsea)"/>'+'<path d="M120 86 L146 128 L104 134 M118 134 L152 218 M124 92 L112 82" stroke="'+D+'" stroke-width="18" fill="none"/>'+E(D,[[126,52,24,12],[40,120,20,18],[178,82,15,12]])+R(ST,[[62,200,26,22],[190,122,36,12]])+E("#DDE6E8",[[226,172,12,18],[194,214,12,6]])},
 /* Knowingly really lies south of Virtlantis (c:2,r:3); shown top left on purpose, where the Prim Man logo used to be */
 "KNOWINGLY":{n:"Knowingly",c:.5,r:.5,a:E(W,[[152,44,56,42],[60,100,46,96]])+E(S,[[152,42,40,32]])+E(G,[[148,40,28,22]])+R(S,[[96,76,156,108],[210,8,42,176,20],[5,200,118,52]])+R(D,[[97,80,28,48],[97,138,28,40],[218,126,28,48],[222,24,24,14],[222,44,24,14],[204,186,46,10],[12,20,34,26],[34,70,16,44],[8,134,40,30]])+R(ST,[[56,26,32,44],[14,204,24,14],[88,204,24,14],[14,232,24,14],[88,232,24,14],[48,132,48,6],[50,138,7,60]])+E(ST,[[237,100,16]])}
};
var P=10; /* margin of the drawing */

var css=document.createElement("style"); css.textContent=
'.vw{--vsea:#0F3F54;--pin:#FFB347}'+
'.vw-main{margin-top:24px;display:grid;grid-template-columns:minmax(0,1.42fr) minmax(0,1fr);border:1px solid var(--line);border-radius:16px;overflow:hidden;background:var(--surface)}'+
'.vw-map{position:relative;background:radial-gradient(circle at 60% 55%,#155067,#0B2F40 75%)}'+
'.vw-map svg{display:block;width:100%;height:auto}'+
'.vw-sim{cursor:pointer;outline:0}.vw-sim .f{fill:var(--vsea);stroke:#2B7088;stroke-width:2}.vw-sim:hover .f,.vw-sim:focus-visible .f{stroke:#fff;stroke-width:5}.vw-sim.on .f{stroke:var(--accent);stroke-width:9}'+
'.vw-sim text{font:600 25px var(--display);fill:#fff;paint-order:stroke;stroke:#0A2532;stroke-width:7px;stroke-linejoin:round;text-anchor:middle}'+
'.vw-pin{cursor:pointer;fill:var(--pin);stroke:#2A1600;stroke-width:2.5}.vw-pin:hover{fill:#fff}'+
'.vw-sel{pointer-events:none}.vw-sel .d{fill:#fff;stroke:#2A1600;stroke-width:4}.vw-sel .p{fill:none;stroke:#fff;stroke-width:4;transform-box:fill-box;transform-origin:center;animation:vwp 1.8s ease-out infinite}'+
'@keyframes vwp{from{transform:scale(.6);opacity:1}to{transform:scale(2.4);opacity:0}}@media(prefers-reduced-motion:reduce){.vw-sel .p{animation:none}}'+
'.vw-pan{padding:22px;display:flex;flex-direction:column;gap:14px}'+
'.vw-pan h2{font:700 clamp(24px,3vw,30px)/1.12 var(--display);margin:0;text-wrap:balance}.vw-pan p{margin:0;color:var(--muted)}.vw-pan .rg{color:var(--text);font-weight:600}.vw-pan .rg span{font-weight:400;color:var(--muted);white-space:nowrap}'+
'.vw-go{display:flex;align-items:center;justify-content:center;gap:10px;min-height:56px;padding:10px 18px;border-radius:12px;background:var(--accent);color:var(--accent-ink);font:700 20px var(--display)}.vw-go:hover{background:#3CD3E6}'+
'.vw-go svg,.vw-row a svg{width:20px;height:20px;fill:none;stroke:currentColor;stroke-width:2.4;stroke-linecap:round;stroke-linejoin:round;flex:none}'+
'.vw-b{display:inline-flex;align-items:center;min-height:44px;padding:8px 14px;border-radius:10px;border:1px solid var(--line);background:var(--surface2);color:var(--text);font:500 15px var(--body);cursor:pointer;text-align:left}.vw-b:hover{border-color:var(--accent)}.vw-b[aria-pressed=true]{background:var(--accent);border-color:var(--accent);color:var(--accent-ink);font-weight:600}'+
'.vw-chips{display:flex;flex-wrap:wrap;gap:8px}.vw-pan .hint{font-size:14px}.vw-pan h3{font:600 17px var(--display);margin:6px 0 -4px}'+
'.vw-rb{display:flex;align-items:center;gap:16px;margin-top:20px;padding:14px 20px;border:1px solid var(--line);border-radius:14px;background:var(--surface);color:var(--muted)}.vw-rb:hover{border-color:var(--gwm,#F7A541)}.vw-rb svg{width:34px;height:34px;flex:none;fill:var(--gwm,#F7A541);transform:rotate(45deg)}.vw-rb b{display:block;font:600 20px var(--display);color:var(--text)}'+
'.vw h2.t{font:600 26px/1.2 var(--display);margin:40px 0 14px}'+
'.vw-find{width:100%;padding:13px 16px;font:500 16px var(--body);color:var(--text);background:var(--surface);border:1px solid var(--line);border-radius:12px;margin-bottom:20px}'+
'.vw-list{columns:3 280px;column-gap:28px}.vw-grp{break-inside:avoid-column;margin:0 0 24px}.vw-grp.long{break-inside:auto}.vw-grp h3{font:600 18px var(--display);margin:0 0 4px;color:var(--accent);break-after:avoid}'+
'.vw-row{display:flex;align-items:center;border-bottom:1px solid var(--line);break-inside:avoid}.vw-row button{flex:1;min-width:0;min-height:46px;padding:8px 6px 8px 0;border:0;background:none;text-align:left;cursor:pointer;font:500 16px var(--body)}.vw-row button:hover{color:var(--accent)}.vw-row a{display:grid;place-items:center;width:44px;height:44px;color:var(--accent);border-radius:10px}.vw-row a:hover{background:var(--accent);color:var(--accent-ink)}'+
'.vw-steps{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:28px;margin:0;padding:0;list-style:none}.vw-steps h3{font:600 19px var(--display);margin:0 0 6px}.vw-steps p{margin:0 0 10px;color:var(--muted)}.vw-steps a{color:var(--accent);text-decoration:underline;text-underline-offset:3px}'+
'.vw-note{margin:26px 0 0;color:var(--muted);max-width:75ch}.vw-note b{color:var(--text)}'+
'@media(max-width:860px){.vw-main{grid-template-columns:minmax(0,1fr)}.vw-steps{grid-template-columns:minmax(0,1fr);gap:20px}}'+
'@media(max-width:560px){.vw-sim text{font-size:37px;stroke-width:9px}.vw-pan{padding:18px 16px}.vw-pin{r:9px}}';
document.head.appendChild(css);

function esc(s){ return String(s).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
function parse(t){
  var out=[]; t.replace(/^\uFEFF/,"").split(/\r?\n/).forEach(function(l){
    if(!l.trim()||l.trim().charAt(0)==="#") return;
    var f=l.split("|").map(function(x){ return x.trim(); }); if(f.length<3) return;
    var m=/(?:(?:maps\.secondlife|slurl)\.com\/secondlife\/|^secondlife:\/\/)([^\/?#]+)(?:\/(\d+))?(?:\/(\d+))?(?:\/(\d+))?/i.exec(f[2]); if(!m) return;
    var rg; try{ rg=decodeURIComponent(m[1].replace(/\+/g," ")); }catch(e){ return; }
    out.push({g:f[0],n:f[1],d:f.slice(3).join("|"),rg:rg,x:m[2]===undefined?128:+m[2],y:m[3]===undefined?128:+m[3],z:m[4]===undefined?23:+m[4],i:out.length});
  }); return out;
}
function path(d){ return encodeURIComponent(d.rg)+"/"+d.x+"/"+d.y+"/"+d.z; }
function web(d){ return "https://maps.secondlife.com/secondlife/"+path(d); }
function go(d){ return DIRECT?'href="secondlife://'+path(d)+'"':'href="'+web(d)+'" target="_blank" rel="noopener"'; }
function simOf(d){ return SIMS[d.rg.toUpperCase()]; }
function label(d){ var s=simOf(d); return s?s.n:d.rg; }
var IC='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="M7 17L17 7M9 7h8v8"/></svg>';
var Z=[],cur=0;

function map(){
  var h='<svg viewBox="0 0 '+(1024+2*P)+' '+(1024+2*P)+'" role="group" aria-label="Karte der Virtlantis-Inseln">';
  Object.keys(SIMS).forEach(function(k){ var s=SIMS[k];
    h+='<g class="vw-sim" data-sim="'+k+'" tabindex="0" role="button" aria-label="'+s.n+' auswählen" transform="translate('+(P+s.c*256)+' '+(P+s.r*256)+')"><g>'+'<rect class="f" x="3" y="3" width="250" height="250" rx="8"/>'+s.a+'</g>';
    Z.forEach(function(d){ if(d.rg.toUpperCase()===k) h+='<circle class="vw-pin" data-i="'+d.i+'" cx="'+d.x+'" cy="'+(256-d.y)+'" r="7"><title>'+esc(d.n)+'</title></circle>'; });
    h+='<text x="128" y="240">'+s.n+'</text></g>';
  });
  return h+'<g class="vw-sel" id="vwSel"><circle class="p" r="17"/><circle class="d" r="12"/></g></svg>';
}
function panel(){
  var d=Z[cur],k=d.rg.toUpperCase(),here=Z.filter(function(e){ return e.rg.toUpperCase()===k; });
  return '<div><h2>'+esc(d.n)+'</h2><p class="rg">'+esc(label(d))+' <span>'+d.x+' / '+d.y+' / '+d.z+'</span></p></div>'+(d.d?'<p>'+esc(d.d)+'</p>':'')+
  '<a class="vw-go" '+go(d)+'>Teleport '+IC+'</a>'+
  '<p class="hint">'+(DIRECT?'Der Viewer startet und bringt dich direkt dorthin.':'Es öffnet sich die Karte von Second Life. Klicke dort auf „Teleport“: Der Viewer startet und bringt dich hin.')+'</p>'+
  '<div class="vw-chips"><button type="button" class="vw-b" id="vwCopy">SLurl kopieren</button>'+(DIRECT?'<a class="vw-b" href="'+web(d)+'" target="_blank" rel="noopener">Karte öffnen</a>':'')+'</div>'+
  (here.length>1?'<h3>Ziele auf '+esc(label(d))+'</h3><div class="vw-chips">'+here.map(function(e){ return '<button type="button" class="vw-b" data-i="'+e.i+'" aria-pressed="'+(e.i===cur)+'">'+esc(e.n)+'</button>'; }).join("")+'</div>':'');
}
function list(q){
  var gs=[],by={}; q=q.trim().toLowerCase();
  Z.forEach(function(d){ if(q&&(d.n+" "+d.g+" "+d.rg+" "+d.d).toLowerCase().indexOf(q)<0) return; if(!by[d.g]){ by[d.g]=[]; gs.push(d.g); } by[d.g].push(d); });
  if(!gs.length) return '<p style="color:var(--muted)">Kein Ziel gefunden. Versuche einen anderen Suchbegriff.</p>';
  return gs.map(function(g){ return '<section class="vw-grp'+(by[g].length>8?' long':'')+'"><h3>'+esc(g)+'</h3>'+by[g].map(function(d){ return '<div class="vw-row"><button type="button" data-i="'+d.i+'" data-up="1">'+esc(d.n)+'</button><a '+go(d)+' aria-label="Teleport: '+esc(d.n)+'" title="Teleport">'+IC+'</a></div>'; }).join("")+'</section>'; }).join("");
}
function select(i){
  cur=i; var d=Z[i],s=simOf(d),m=document.getElementById("vwSel");
  root.querySelectorAll(".vw-sim").forEach(function(g){ g.classList.toggle("on",g.dataset.sim===d.rg.toUpperCase()); });
  if(s){ m.style.display=""; m.setAttribute("transform","translate("+(P+s.c*256+d.x)+" "+(P+s.r*256+256-d.y)+")"); } else m.style.display="none";
  document.getElementById("vwPan").innerHTML=panel();
}
function firstOf(k){ var a=Z.filter(function(d){ return d.rg.toUpperCase()===k; }), b=a.filter(function(d){ return d.g.toUpperCase()===k; }); return (b[0]||a[0]); }
function copy(b){
  var t=web(Z[cur]);
  function ok(){ b.textContent="Kopiert"; setTimeout(function(){ if(b.isConnected) b.textContent="SLurl kopieren"; },1800); }
  function no(){ b.textContent=t; b.style.overflowWrap="anywhere"; }
  try{ navigator.clipboard.writeText(t).then(ok,no); }catch(e){ no(); }
}
function start(){
  root.className="vw";
  root.innerHTML='<div class="vw-main"><div class="vw-map">'+map()+'</div><div class="vw-pan" id="vwPan" aria-live="polite"></div></div>'+
  '<a class="vw-rb" href="#reiseziele"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M21.500 15.500v-2l-8-5V3.500a1.500 1.500 0 0 0-3 0v5l-8 5v2l8-2.500v5.500l-2 1.500V21.500l3.500-1 3.500 1V20l-2-1.500V13z"/></svg><span><b>Reiseziele</b>Noch mehr Orte in Second Life: Stöbere im Reisebüro</span></a>'+
  '<h2 class="t">Alle Ziele</h2><input class="vw-find" id="vwFind" type="search" autocomplete="off" placeholder="Ziel suchen, z. B. Sandbox" aria-label="Ziel suchen"><div class="vw-list" id="vwList">'+list("")+'</div>'+
  '<h2 class="t">Dein erster Besuch</h2><ol class="vw-steps"><li><h3>1. Konto anlegen</h3><p>Das Basiskonto bei Second Life ist kostenlos.</p><a href="https://join.secondlife.com/" target="_blank" rel="noopener">Konto erstellen</a></li><li><h3>2. Viewer installieren</h3><p>Der Viewer ist das Programm für die virtuelle Welt und läuft am besten am PC oder Mac. Zur Wahl stehen der offizielle Second Life Viewer und Firestorm.</p><a href="https://secondlife.com/downloads" target="_blank" rel="noopener">Zu den Downloads</a></li><li><h3>3. Teleportieren</h3><p>Wähle oben ein Ziel und klicke auf „Teleport“. Bist du noch nicht eingeloggt, meldest du dich zuerst im Viewer an.</p></li></ol>'+
  '<p class="vw-note"><b>Ab 18 Jahren.</b> Virtlantis ist eine Community für Erwachsene. Sie gehört nicht zu Linden Lab: Die Firma betreibt nur Second Life, mit eigenen Nutzungsbedingungen. Der Besuch ist freiwillig.</p>';
  var info=Z.filter(function(d){ return d.n==="Info Point"; })[0]; select((info||Z[0]).i);
}
root.addEventListener("click",function(e){
  var c=e.target.closest("#vwCopy"); if(c){ copy(c); return; }
  var b=e.target.closest("[data-i]"); if(b){ var up=b.dataset.up,i=+b.dataset.i,inP=b.closest("#vwPan"); select(i);
    if(inP){ var n=root.querySelector('#vwPan [data-i="'+i+'"]'); if(n) n.focus({preventScroll:true}); }
    if(up) root.querySelector(innerWidth<=860?"#vwPan":".vw-main").scrollIntoView({block:"start"}); return; }
  var s=e.target.closest(".vw-sim"); if(s){ var d=firstOf(s.dataset.sim); if(d) select(d.i); }
});
root.addEventListener("keydown",function(e){ if((e.key==="Enter"||e.key===" ")&&e.target.classList.contains("vw-sim")){ e.preventDefault(); var d=firstOf(e.target.dataset.sim); if(d) select(d.i); } });
root.addEventListener("input",function(e){ if(e.target.id==="vwFind") document.getElementById("vwList").innerHTML=list(e.target.value); });

fetch("sl-ziele.txt",{cache:"no-cache"}).then(function(r){ if(!r.ok) throw 0; return r.text(); }).then(function(t){ Z=parse(t); if(!Z.length) throw 0; start(); })
 .catch(function(){ root.innerHTML='<p>Die Ziele konnten nicht geladen werden. Bitte lade die Seite neu.</p>'; });
})();
