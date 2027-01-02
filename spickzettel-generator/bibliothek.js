/* Spickzettel-Bibliothek als Rad zum Drehen (2.1.2027, Kips Wunsch: wie die Blog-Bibliothek).
   Inhalt: alle fertigen Spickzettel zu den Lernzielen (bibliothek.json, gebaut von tools/build_spickzettel.py) und die in diesem Browser selbst erstellten (localStorage gwSzMine, neueste zuerst).
   Adressen: #bib = Bibliothek, #bib-lf3 = Lernfeld, #bib-lf3.2 = Thema, #bib-bereich-gr = Bereich, #bib-mein = selbst erstellt; #mein-<id> zeigt einen eigenen Spickzettel, #lz-… einen fertigen (lernziel.js).
   #zufall zeigt bei jedem Laden einen anderen fertigen Spickzettel, #zufall-lf3, #zufall-lf3.2, #zufall-bereich-gr nur aus dieser Auswahl.
   Bedienung der Walze wie das Beitragsrad in blog/blog.js: bei Änderungen beide anpassen. */
(function(){
"use strict";
var D=document,$=function(i){return D.getElementById(i);},KEY="gwSzMine",MAX=100,TITLE=D.title;
var A=$("bibA"),G=$("bibG"),T=$("bibD"),Q=$("bibQ"),N=$("bibN"),box=$("bibW"),bar=$("lzBar");
var DATA=null,ALL=[],CUR=[],SEEN={},W=null,busy=false,wait=null;
function esc(t){return String(t).replace(/[&<>"]/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c];});}
function zahl(n){return String(n).replace(/\B(?=(\d{3})+$)/g,".");}
function plain(t){return String(t).replace(/\[([^\]]+)\]\([^)]*\)/g,"$1").replace(/[*`]/g,"");}
function must(md){   /* die ersten Zeilen aus „Must-Know in 30 Seconds“, sonst die ersten Aufzählungspunkte */
  var m=/(?:^|\n)##[^\n]*Must-Know[^\n]*\n([\s\S]*?)(?=\n## |$)/.exec(md),o=[];
  (m?m[1]:md).split("\n").some(function(l){var x=/^\s*>?\s*[-*•]\s+(.+)/.exec(l);if(x)o.push(plain(x[1]));return o.length>=3;});
  return o;
}

/* ---------- selbst erstellte Spickzettel: {i: Kennung, t: Titel, x: Text, m: Zeile unter dem Titel, d: Zeitpunkt} ---------- */
function mine(){try{var a=JSON.parse(localStorage.getItem(KEY)||"[]");return Array.isArray(a)?a.filter(function(s){return s&&s.i&&s.x;}):[];}catch(e){return [];}}
function put(a){try{localStorage.setItem(KEY,JSON.stringify(a));return true;}catch(e){return false;}}
function add(x,t,m,d){
  var a=mine(),old=a.filter(function(s){return s.x===x;})[0];   /* derselbe Text steht nur einmal in der Bibliothek */
  if(old)return true;
  a.unshift({i:Date.now().toString(36)+Math.random().toString(36).slice(2,5),t:t||"Spickzettel",x:x,m:m||"",d:d===undefined?Date.now():d});
  if(!put(a.slice(0,MAX)))return false;
  refresh();return true;
}
window.GWSzMine={add:add};
(function(){   /* der letzte Spickzettel aus der Zeit vor der Bibliothek kommt mit hinein, das Beispiel nicht */
  var x="";try{x=localStorage.getItem("gw-cram-last")||"";}catch(e){}
  var n=function(s){return String(s||"").replace(/[ \t]+$/gm,"").trim();},t=/^#\s+(.+)/m.exec(x);
  if(t&&n(x)!==n(window.CRAM_EXAMPLE)&&(x.match(/^##\s/gm)||[]).length>=3)add(x,plain(t[1]),"",0);
})();
function own(){return mine().map(function(s){return {k:"Von dir erstellt"+(s.d?" · "+new Date(s.d).toLocaleDateString("de-AT"):""),t:s.t,h:"#mein-"+s.i,x:s.x,own:1,s:(s.t+" "+s.m).toLowerCase()};});}

/* ---------- Walze ---------- */
function wheel(){
  var calm=!!(window.matchMedia&&matchMedia("(prefers-reduced-motion:reduce)").matches),ROW=58,IT=[],pos=0,raf=0,sel=null,tm=0;
  var el=D.createElement("div");el.className="bw";
  el.innerHTML='<div class="bw-l"><div class="bw-d" role="listbox" tabindex="0" aria-label="Spickzettel: mit den Pfeiltasten wählen, mit Enter öffnen, mit der Leertaste drehen"><div class="bw-m" aria-hidden="true"></div><div class="bw-s"></div></div>'
   +'<div class="bw-c"><button type="button" class="bw-b" data-d="-1" aria-label="Vorheriger Spickzettel"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 15l6-6 6 6"/></svg></button>'
   +'<button type="button" class="btn primary bw-go"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M20 12a8 8 0 1 1-2.6-5.9M20 4v5h-5"/></svg>Drehen</button>'
   +'<button type="button" class="bw-b" data-d="1" aria-label="Nächster Spickzettel"><svg viewBox="0 0 24 24" aria-hidden="true"><path d="M6 9l6 6 6-6"/></svg></button><span class="bw-n" aria-hidden="true"></span></div></div>'
   +'<article class="bw-a" aria-live="polite"></article>';
  var no=D.createElement("p");no.className="bib-e";no.hidden=true;box.innerHTML="";box.appendChild(el);box.appendChild(no);
  var drum=el.querySelector(".bw-d"),slots=el.querySelector(".bw-s"),card=el.querySelector(".bw-a"),num=el.querySelector(".bw-n"),go=el.querySelector(".bw-go");
  function mod(a,n){return ((a%n)+n)%n;}
  function draw(){
    var n=IT.length;if(!n){slots.innerHTML="";return;}
    var base=Math.round(pos),f=pos-base,c=Math.min(n,7),lo=-Math.floor((c-1)/2),hi=Math.ceil((c-1)/2),half=Math.min(2.6,c/2),h="",k,d,a,i;
    for(k=lo;k<=hi;k++){
      i=mod(base+k,n);d=k-f;a=Math.abs(d);
      h+='<div class="bw-i'+(a<.5?" on":"")+'" role="option" id="bwo'+i+'" data-i="'+i+'" aria-selected="'+(a<.5)+'" style="transform:translateY('+(d*ROW).toFixed(1)+'px) scaleY('+Math.cos(d*.3316).toFixed(3)+') scale('+(1-Math.min(a,3)*.055).toFixed(3)+');opacity:'+Math.max(0,1-Math.pow(a/(half+.45),2.2)).toFixed(3)+'"><b>'+esc(IT[i].k)+'</b><span lang="'+(IT[i].a==="lp"?"de":"en")+'">'+esc(IT[i].t)+'</span></div>';
    }
    slots.innerHTML=h;drum.setAttribute("aria-activedescendant","bwo"+mod(base,n));
  }
  function show(){
    var n=IT.length;el.classList.remove("mv");if(!n)return;
    var i=mod(Math.round(pos),n),x=IT[i];num.textContent=zahl(i+1)+" / "+zahl(n);
    if(x===sel)return;sel=x;
    card.innerHTML='<p class="bw-k"><b>'+esc(x.k)+'</b></p><h3 lang="'+(x.a==="lp"?"de":"en")+'">'+esc(x.t)+'</h3><ul class="bw-y" lang="en"></ul><p class="bw-r"><a class="btn primary" href="'+esc(x.h)+'">Spickzettel öffnen</a>'+(x.own?'<button type="button" class="btn" data-del="'+esc(x.h.slice(6))+'">Löschen</button>':'')+'</p>';
    var fill=function(md){if(sel===x)card.querySelector(".bw-y").innerHTML=must(md).map(function(l){return "<li>"+esc(l)+"</li>";}).join("");};
    clearTimeout(tm);
    if(x.x)fill(x.x);else tm=setTimeout(function(){deck(x.d).then(function(a){fill(a[x.n]||"");},function(){});},120);   /* Vorschau erst laden, wenn das Rad stillsteht */
  }
  function stop(){if(raf){cancelAnimationFrame(raf);raf=0;}}
  function to(t,ms){
    stop();if(!IT.length)return;
    if(calm||!ms){pos=mod(Math.round(t),IT.length);draw();show();return;}
    var a=pos,t0=performance.now();el.classList.add("mv");
    (function step(now){var x=Math.max(0,Math.min(1,(now-t0)/ms)),e=1-Math.pow(1-x,ms>900?4:3);pos=a+(t-a)*e;draw();if(x<1)raf=requestAnimationFrame(step);else{raf=0;pos=mod(Math.round(t),IT.length);draw();show();}})(t0);
  }
  function by(d){to(Math.round(pos)+d,220);}
  function open(){var x=IT[mod(Math.round(pos),IT.length)];if(x)enter(x.h);}
  function spin(){
    var n=IT.length;if(n<2)return;
    var c=mod(Math.round(pos),n),t=c;while(t===c)t=Math.random()*n|0;
    if(n>40&&!calm){pos=mod(t-28,n);to(pos+28,1900);}   /* lange Liste: nicht durch alle 3.700 rasen, sondern kurz vor dem Ziel einsteigen */
    else to(Math.round(pos)+mod(t-c,n)+n*Math.ceil(14/n),calm?0:1900);
  }
  el.querySelector(".bw-c").addEventListener("click",function(e){var b=e.target.closest("button");if(!b)return;if(b===go)spin();else by(+b.getAttribute("data-d"));});
  card.addEventListener("click",function(e){
    var a=e.target.closest("a"),b=e.target.closest("[data-del]");
    if(a&&!e.ctrlKey&&!e.metaKey&&!e.shiftKey){e.preventDefault();enter(a.getAttribute("href"));}
    if(b)sure(b,b.getAttribute("data-del"));
  });
  drum.addEventListener("keydown",function(e){
    var k=e.key,n=IT.length;if(!n||e.ctrlKey||e.metaKey||e.altKey)return;
    if(k==="ArrowDown"||k==="ArrowRight")by(1);else if(k==="ArrowUp"||k==="ArrowLeft")by(-1);else if(k==="PageDown")by(3);else if(k==="PageUp")by(-3);
    else if(k==="Home")to(0,0);else if(k==="End")to(n-1,0);else if(k==="Enter")open();else if(k===" ")spin();else return;
    e.preventDefault();
  });
  var wt=0;drum.addEventListener("wheel",function(e){if(IT.length<2||!e.deltaY)return;e.preventDefault();var now=Date.now();if(now-wt<70)return;wt=now;by(e.deltaY>0?1:-1);},{passive:false});
  /* ziehen (Maus, Finger, Stift): die Walze folgt, beim Loslassen rastet sie ein, mit Schwung dreht sie weiter */
  var dr=null;
  drum.addEventListener("pointerdown",function(e){if(e.button)return;stop();dr={y:e.clientY,p:pos,mv:0,v:0,ly:e.clientY,lt:e.timeStamp,el:e.target.closest(".bw-i")};try{drum.setPointerCapture(e.pointerId);}catch(x){}});
  drum.addEventListener("pointermove",function(e){if(!dr)return;var dy=e.clientY-dr.y;dr.mv=Math.max(dr.mv,Math.abs(dy));if(dr.mv<5||IT.length<2)return;var dt=e.timeStamp-dr.lt;if(dt>0){dr.v=(e.clientY-dr.ly)/dt;dr.ly=e.clientY;dr.lt=e.timeStamp;}pos=dr.p-dy/ROW;el.classList.add("mv");draw();});
  drum.addEventListener("pointerup",function(e){
    if(!dr)return;var d=dr;dr=null;
    if(d.mv<5){if(d.el){var i=+d.el.getAttribute("data-i"),n=IT.length,c=mod(Math.round(pos),n);if(i===c)open();else{var k=mod(i-c,n);if(k>n/2)k-=n;to(Math.round(pos)+k,260);}}else to(Math.round(pos),200);return;}
    var fl=Math.abs(d.v)>.35&&e.timeStamp-d.lt<90?-d.v*260/ROW:0;fl=Math.max(-12,Math.min(12,fl));to(Math.round(pos+fl),fl?650:200);
  });
  drum.addEventListener("pointercancel",function(){if(dr){dr=null;to(Math.round(pos),200);}});
  return {set:function(a,t){
    stop();var keep=-1;if(sel)a.some(function(x,i){if(x.h===sel.h){keep=i;return true;}return false;});
    IT=a;sel=null;pos=keep>0?keep:0;el.hidden=!a.length;no.hidden=!!a.length;no.textContent=t;el.style.display=a.length?"":"none";
    el.classList.toggle("one",a.length<2);drum.style.height=(Math.max(3,Math.min(5,a.length))*ROW)+"px";draw();show();
  }};
}
/* ---------- Löschen: erst nachfragen (derselbe Knopf), dann weg ---------- */
function sure(b,id){
  if(!b.getAttribute("data-ok")){b.setAttribute("data-ok","1");b.textContent="Wirklich löschen?";setTimeout(function(){b.removeAttribute("data-ok");b.textContent="Löschen";},4000);return;}
  var a=mine(),x=a.filter(function(s){return s.i===id;})[0];
  put(a.filter(function(s){return s.i!==id;}));
  try{if(x&&localStorage.getItem("gw-cram-last")===x.x)localStorage.removeItem("gw-cram-last");}catch(e){}
  refresh();if(/^#mein-/.test(location.hash))location.hash=window.GWSzBack||"bib";
}

/* ---------- Auswahl ---------- */
var DK={};
function deck(id){return DK[id]||(DK[id]=fetch("../lernziele/spickzettel/"+id+".json").then(function(r){if(!r.ok)throw 0;return r.json();}).catch(function(e){delete DK[id];throw e;}));}
function opt(v,t){return '<option value="'+esc(v)+'">'+esc(t)+"</option>";}
function gname(g){return (g[2]?g[2]+" · ":"")+g[3];}
function cnt(g){return g[4].reduce(function(n,d){return n+d[2].length;},0);}
function fillG(){
  var a=A.value,L=DATA.g.filter(function(g){return !a||g[0]===a;});
  G.innerHTML=opt("","Alle")+L.map(function(g){return opt(g[1],gname(g)+" ("+cnt(g)+")");}).join("");
  G.disabled=a==="mein";if(a&&L.length===1)G.selectedIndex=1;fillD();
}
function fillD(){
  var g=DATA.g.filter(function(g){return g[1]===G.value;})[0];
  T.innerHTML=opt("",g?"Alle Themen":"Zuerst Lernfeld oder Modul wählen")+(g?g[4].map(function(d){return opt(d[0],d[1]+" ("+d[2].length+")");}).join(""):"");T.disabled=!g;
}
function fillA(){
  var v=A.value,m=mine().length;
  A.innerHTML=opt("","Alle Bereiche")+opt("mein","Von dir erstellt ("+m+")")+DATA.a.map(function(a){return opt(a[0],a[1]);}).join("");A.value=v;
}
function apply(){
  var a=A.value,g=G.value,d=T.value,q=Q.value.toLowerCase().split(/\s+/).filter(Boolean),me=own();
  var L=(a==="mein"?me:(a||g?[]:me).concat(ALL)).filter(function(x){return (x.own||((!a||x.a===a)&&(!g||x.g===g)&&(!d||x.d===d)))&&q.every(function(w){return x.s.indexOf(w)>=0;});});
  CUR=L;W.set(L,a==="mein"&&!me.length?"Du hast in diesem Browser noch keinen Spickzettel erstellt. Erstelle unten einen: Er steht danach automatisch hier.":"Kein Spickzettel passt zu deiner Suche. Versuche ein anderes Wort oder wähle „Alle Bereiche“.");
  var all=ALL.length+me.length;
  N.textContent=(L.length<all?zahl(L.length)+" von "+zahl(all):zahl(all))+" Spickzettel"+(L.length<all?"n":"")+(me.length?" · "+me.length+" von dir erstellt":"");
}
function code(){return A.value==="mein"?"-mein":T.value?"-"+T.value:G.value?"-"+G.value:A.value?"-bereich-"+A.value:"";}
function keepHash(force){var c=code();try{history.replaceState(null,"",c||force?"#bib"+c:location.pathname+location.search);}catch(e){}}
function fromHash(){
  var m=/^#(?:bib|zufall)(?:-(.+))?$/.exec(location.hash);if(!m||!DATA)return;
  var v="";try{v=decodeURIComponent(m[1]||"");}catch(e){}
  if(v===code().slice(1)){apply();return;}
  var b=/^bereich-(.+)$/.exec(v),g=DATA.g.filter(function(g){return g[1]===v||g[4].some(function(d){return d[0]===v;});})[0];
  Q.value="";A.value=v==="mein"?v:b?b[1]:g?g[0]:"";if(A.selectedIndex<0)A.selectedIndex=0;fillG();
  if(g){G.value=g[1];fillD();if(v!==g[1])T.value=v;}
  apply();
}
function refresh(){if(!DATA)return;fillA();apply();}
function load(){
  if(DATA){fromHash();return;}
  if(busy)return;busy=true;
  fetch("bibliothek.json").then(function(r){if(!r.ok)throw 0;return r.json();}).then(function(j){
    DATA=j;j.g.forEach(function(g){g[4].forEach(function(d){d[2].forEach(function(t,i){var k=(g[2]||g[3])+" · "+d[1];ALL.push({k:k,t:t,h:"#lz-"+d[0]+"~"+i,d:d[0],n:i,g:g[1],a:g[0],s:(t+" "+k+" "+g[3]).toLowerCase()});});});});
    W=wheel();A.disabled=Q.disabled=false;fillA();fillG();
    if(/^#bib/.test(location.hash)){fromHash();if(!code())apply();jump();}else apply();
    if(wait){var f=wait;wait=null;f();}
  }).catch(function(){busy=false;N.textContent="";box.innerHTML='<p class="bib-e">Die Bibliothek konnte nicht geladen werden. Prüfe deine Verbindung und <button type="button" class="btn" id="bibR">versuche es noch einmal</button></p>';$("bibR").onclick=load;
    if(wait){bar.innerHTML='<span class="msg err" role="status">Der Spickzettel konnte nicht geladen werden. Prüfe deine Verbindung und klicke noch einmal auf „Zufall“.</span>';}});
}
/* ---------- Zufall: ein fertiger Spickzettel aus der aktuellen Auswahl, keiner zweimal, solange es noch andere gibt ---------- */
function roll(){
  var L=CUR.filter(function(x){return !x.own;});if(!L.length)L=CUR.length?CUR:ALL;
  var F=L.filter(function(x){return !SEEN[x.h];});if(!F.length){L.forEach(function(x){delete SEEN[x.h];});F=L.length>1?L.filter(function(x){return x.h!==location.hash;}):L;}
  var x=F[Math.random()*F.length|0];SEEN[x.h]=1;return x.h;
}
function dice(){   /* Adresse #zufall…: sie bleibt stehen, damit Neuladen wieder würfelt */
  fromHash();var h=roll();window.GWSzBack="#bib"+code();
  if(/^#lz-/.test(h))window.GWLzShow(h);else enter(h);
}
function zufall(){
  if(!DATA){wait=zufall;load();return;}
  if(/^#zufall/.test(location.hash))dice();else enter(roll());
}
function jump(){var b=$("bib");if(b)b.scrollIntoView({block:"start",behavior:"instant"});}
function enter(h){keepHash(true);window.GWSzBack=location.hash;location.hash=h;}

/* ---------- Ansicht ---------- */
function view(){
  var h=location.hash;
  if(/^#lz-/.test(h))return;
  if(/^#mein-/.test(h)){
    var x=mine().filter(function(s){return s.i===h.slice(6);})[0];D.body.classList.add("solo","lz");
    bar.innerHTML='<a class="btn primary" href="'+esc(window.GWSzBack||"#bib-mein")+'">Zurück zur Bibliothek</a>'+(x?'<button type="button" class="btn" id="bibDel">Löschen</button>':'<span class="msg err" role="status">Diesen Spickzettel gibt es in diesem Browser nicht (mehr).</span>');
    if(!x){$("result").hidden=true;return;}
    $("bibDel").onclick=function(){sure(this,x.i);};
    window.GWSheet(x.x,{meta:x.m||"Selbst erstellt",it:true,own:true});D.title=x.t+" | Spickzettel";scrollTo(0,0);return;
  }
  if(/^#zufall/.test(h)){zufall();return;}
  D.title=TITLE;bar.innerHTML="";
  if(h==="#spickzettel"&&D.body.classList.contains("solo"))return;
  load();if(/^#bib/.test(h)&&DATA)jump();
}
A.addEventListener("change",function(){fillG();keepHash();apply();});
G.addEventListener("change",function(){fillD();keepHash();apply();});
T.addEventListener("change",function(){keepHash();apply();});
/* Mitlaufender Knopf „Zufall“ wie auf der Blog-Seite (Kips Wunsch, 2.1.2027; Aussehen: .bib-z, im Blog .bgfl) */
var Z=D.createElement("button");Z.type="button";Z.className="bib-z";Z.title="Zufälligen Spickzettel öffnen";Z.setAttribute("aria-label","Zufall: zufälligen Spickzettel öffnen");Z.innerHTML='<span aria-hidden="true">🎲</span>Zufall';Z.onclick=zufall;D.body.appendChild(Z);
var qt=0;Q.addEventListener("input",function(){clearTimeout(qt);qt=setTimeout(apply,140);});
$("bibNew").addEventListener("click",function(e){e.preventDefault();var t=$("eigen");t.scrollIntoView({block:"start"});$("topic").focus({preventScroll:true});});
/* Klick auf den Seitentitel lädt die Seite neu: dann ist nichts mehr gewählt */
D.addEventListener("click",function(e){if(e.target.closest&&e.target.closest("h1.pt")&&/^#bib/.test(location.hash))try{history.replaceState(null,"",location.pathname+location.search);}catch(x){}},true);
addEventListener("hashchange",function(){setTimeout(view,0);});   /* erst nach soloSync() in index.html, das die Ansicht umschaltet */
addEventListener("storage",function(e){if(e.key===KEY||e.key===null)refresh();});
addEventListener("pageshow",function(e){if(e.persisted)refresh();});
if(window.GWSheet)view();else addEventListener("gwsheet",view,{once:true});
})();
