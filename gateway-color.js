/* Gateway-Farbe: Farbwähler für das ganze IT English Gateway. Gleiche Datei in allen Teilen; im <head> laden, vor allen anderen Skripten (nach TITLE-RELOAD:EARLY).
   Reiter mit Palette unten in der Mitte jeder Seite, rechts neben den Reitern für Timer (lesson-timer.js) und Rangliste (rangliste.js); nicht mehr im Menü und nicht mehr in der Zeile „Zuletzt aktualisiert“ (Wunsch von Kip, 31.12.2026). Die Plätze der zwei oder drei Reiter legt das CSS hier fest (.gwcB). Der Knopf "Farben" auf der Startseite (COLOR-SWITCHER) nutzt denselben Speicher und bleibt im Gleichschritt.
   Umgefärbt wird mit lesson-themes.js (Farbschemas, gtSet1). Diese Datei merkt sich die Wahl unter gwColor ({c:Farbschema,d:Design,t:Zeit}), auch nach einem Klick auf den Seitentitel,
   und gibt sie über die Links an die anderen Gateway-Teile weiter (#seite-gcol-schema-gdes-design-zeit; die neuere Wahl gilt). claude.ai lässt nach dem # nur Buchstaben, Ziffern und Bindestriche durch, deshalb kein ?, = oder Punkt. Auch Farben aus der Timer-Leiste gelten so überall.
   Teilen (nicht auf claude.ai): Farbe und Design stehen in der Adresse (?farbe=cherry&design=pacman#golf, farbe=standard = normaler Look). Wer so einen Link öffnet, sieht denselben Look; er gilt vor der eigenen Wahl.
   Knopf "Teilen" bei allen Spielen: neue Spielseite im Haupt-Gateway in GAMES eintragen. Sprungmarke und andere Angaben in der Adresse bleiben.
   Neue Farbe im Menü: eine Zeile in FAV (id = Name in CSETS von lesson-themes.js, klein, mit Bindestrichen). Neuer Gateway-Teil: Kennung in IDS. */
(function(){
"use strict";
if(window.GWColor) return;
var KEY="gwColor",SET="gtSet1",R=document.documentElement,D="gateway";
var IDS="YYb6zdyHMw8FkhTxFJfbpL 1JGVg9jBjp8BBEVAnxe1ub 9bEhtrpBqLRrKeee9eVdfz Uu4c8RZk7quBxXrDeNjnW8 FiVpvLAAVMFx1dZCpcR9gq BZhck6PqPRXEBiGz74rZHp H8NatZ5BTiHAU3mwk8SjVW QEoNHiH9bU2H7NkDoy3TjH Y8srzT8qu4ak1VG5XDa9Pt 583ry4XUFrSfPpP2jvD4Eq SGSNdBXce9CyQE4Rio1XhN".split(" ");
var FAV=[["","Cyan","#00B2CA"],["azure","Blau","#2E9BFF"],["ice-blue","Eisblau","#C5E9FF"],["turquoise","Türkis","#40D9C8"],["status-green","Grün","#57CE5F"],["lime","Limette","#A8E63C"],["sunshine","Gelb","#FFD83A"],["tangerine","Orange","#FF8A1F"],["fire-engine","Rot","#F14346"],["hot-pink","Pink","#FF4FA6"],["violet","Violett","#9A6BFA"],["silver","Silber","#C4CCD4"]];
var GW=/^#?(?:(.*?)-)?gcol-([a-z0-9-]+)-gdes-([a-z0-9-]+)-([a-z0-9]+)$/;
function get(k){ try{ return JSON.parse(localStorage.getItem(k)||"null"); }catch(e){ return null; } }
function put(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }
var cur=get(KEY); if(!cur||typeof cur.c!=="string"||typeof cur.d!=="string") cur=null;
/* Wahl in die Einstellungen von lesson-themes.js schreiben. all: auch für Break Time und Party */
function seed(all){ var o=get(SET),n=o||{id:D,co:"",cz:{id:D,co:""}}; if(!n.cz) n.cz={id:D,co:""}; if(!n.pg) n.pg={}; n.pg.id=cur.d; n.pg.co=cur.c; if(all||!o){ n.co=cur.c; n.cz.co=cur.c; } put(SET,n); return n; }
function live(n){ var e; try{ e=new StorageEvent("storage",{key:SET,newValue:JSON.stringify(n)}); }catch(x){ return; } window.dispatchEvent(e); }
/* Farbe aus der Adresse übernehmen und den Zusatz entfernen, bevor andere Skripte den Hash lesen */
function fromLink(){ var h=location.hash,m=h.match(GW); if(!m) return false;
  h=m[1]?"#"+m[1]:"";
  try{ history.replaceState(history.state,"",location.pathname+location.search+h); }catch(e){ try{ location.hash=h; }catch(x){} }
  var t=parseInt(m[4],36); if(cur&&!(t>cur.t)) return false; cur={c:m[2]==="0"?"":m[2],d:m[3]||D,t:t}; put(KEY,cur); return true; }
/* Look aus einem geteilten Link. Beim Neuladen und bei "Zurück" gilt die gespeicherte Wahl, denn sie kann neuer sein als die Adresse */
var WEB=/^https?:$/.test(location.protocol)&&!/claude/.test(location.hostname)&&!!window.URLSearchParams;
function fromAddress(){ if(!WEB) return false; var q=new URLSearchParams(location.search),c=q.get("farbe"),d=q.get("design"),ok=/^[a-z0-9-]{1,60}$/,n; if(c===null&&d===null) return false;
  try{ n=performance.getEntriesByType("navigation")[0]; }catch(e){} if(cur&&n&&n.type!=="navigate") return false;
  cur={c:c&&c!=="standard"&&ok.test(c)?c:"",d:d&&ok.test(d)?d:D,t:Date.now()}; put(KEY,cur); return true; }
/* Adresse mit dem aktuellen Look. share: auch den normalen Look ausdrücklich nennen */
function address(share){ var q=new URLSearchParams(location.search),c=cur?cur.c:"",d=cur?cur.d:D; q.delete("farbe"); q.delete("design"); if(c) q.set("farbe",c); if(d!==D) q.set("design",d); if(share&&!c&&d===D) q.set("farbe","standard"); q=q.toString(); return location.pathname+(q?"?"+q:"")+location.hash; }
function sync(){ if(!WEB) return; var T=window.GWThemes; if(cur&&T){ if(cur.c&&!T.colors.some(function(x){ return x.id===cur.c; })) cur.c=""; if(cur.d!==D&&!T.list.some(function(x){ return x.id===cur.d; })) cur.d=D; }
  var a=address(); if(a!==location.pathname+location.search+location.hash) try{ history.replaceState(history.state,"",a); }catch(e){} }
var fresh=fromLink(); if(fromAddress()) fresh=true;
if(!cur){ var o0=get(SET); if(o0&&o0.pg&&(o0.pg.co||o0.pg.id&&o0.pg.id!==D)){ cur={c:o0.pg.co||"",d:o0.pg.id||D,t:Date.now()}; put(KEY,cur); } }
if(cur) seed(fresh);
sync(); window.addEventListener("popstate",sync); window.addEventListener("hashchange",sync);
window.addEventListener("hashchange",function(){ if(fromLink()) live(seed(true)); },true);
/* erst zeigen, wenn die Farben da sind, damit die Seite nicht kurz in Cyan aufblitzt */
if(cur&&(cur.c||cur.d!==D)){ R.classList.add("gwc-w"); var t0=Date.now(),wait=setInterval(function(){ if(window.GWThemes||Date.now()-t0>2500){ clearInterval(wait); R.classList.remove("gwc-w"); } },16); }

function choose(c){ cur={c:c,d:c?(cur?cur.d:D):D,t:Date.now()}; put(KEY,cur); live(seed(true)); mark(); }
/* Auswahl in der Timer-Leiste oder in einem anderen Fenster */
window.addEventListener("gt:change",function(){ var o=get(SET),p=o&&o.pg; if(p){ var c=p.co||"",d=p.id||D; if(cur?c!==cur.c||d!==cur.d:c||d!==D){ var other=!cur||c!==cur.c; cur={c:c,d:d,t:Date.now()}; put(KEY,cur); if(other) live(seed(true)); } } mark(); });
/* Spielseiten (data-canvas am Skript): was Skripte in Cyan auf eine Zeichenfläche malen, bekommt die Gateway-Farbe; dunkle Blautöne ihren Farbton. Andere Farben bleiben */
if(document.currentScript&&document.currentScript.hasAttribute("data-canvas")&&window.CanvasRenderingContext2D) (function(){
  var memo={},A=null,seen="";
  function hsl(r,g,b){ r/=255; g/=255; b/=255; var x=Math.max(r,g,b),n=Math.min(r,g,b),d=x-n,l=(x+n)/2,h=0; if(d) h=x===r?((g-b)/d+6)%6:x===g?(b-r)/d+2:(r-g)/d+4; return [h*60,d?d/(1-Math.abs(2*l-1)):0,l]; }
  function lead(){ var T=window.GWThemes,k=T?T.cur().id:""; if(k!==seen){ seen=k; memo={}; A=T&&!T.cur().base?hsl.apply(0,T.cur().col[0]):null; } return A; }
  function map(v){ if(typeof v!=="string"||!lead()) return v; if(memo[v]!==undefined) return memo[v]; var m,c=null,o=v,a=1;
    if((m=v.match(/^#([0-9a-f]{3,8})$/i))){ m=m[1]; if(m.length<5) m=m.replace(/./g,"$&$&"); c=[0,2,4].map(function(i){ return parseInt(m.substr(i,2),16); }); if(m.length>6) a=parseInt(m.substr(6,2),16)/255; }
    else if(/^rgba?\(/i.test(v)&&(m=v.match(/[\d.]+/g))&&m.length>2){ c=[+m[0],+m[1],+m[2]]; if(m[3]!=null) a=+m[3]; }
    if(c){ var z=hsl(c[0],c[1],c[2]),dark=z[2]<.3; if(z[1]>.2&&z[0]>=(dark?170:178)&&z[0]<=(dark?225:200)){ var l=dark?z[2]:z[2]<.396?A[2]*z[2]/.396:A[2]+(1-A[2])*(z[2]-.396)/.604; o="hsla("+A[0].toFixed(1)+","+(100*z[1]*Math.min(1,A[1]*1.05)).toFixed(1)+"%,"+(100*l).toFixed(1)+"%,"+a+")"; } }
    return memo[v]=o; }
  ["fillStyle","strokeStyle","shadowColor"].forEach(function(k){ var P=CanvasRenderingContext2D.prototype,D0=Object.getOwnPropertyDescriptor(P,k); if(D0&&D0.set&&D0.configurable) Object.defineProperty(P,k,{configurable:true,enumerable:D0.enumerable,get:D0.get,set:function(v){ D0.set.call(this,map(v)); }}); });
  var G=window.CanvasGradient&&CanvasGradient.prototype,ac=G&&G.addColorStop; if(ac) G.addColorStop=function(p,v){ return ac.call(this,p,map(v)); };
  /* nach dem Laden einmal alles umfärben: lesson-themes.js läuft hier vor den Spielskripten. Vorgemalte Kulissen erneuern die Spiele selbst bei gt:change */
  document.addEventListener("DOMContentLoaded",function(){ if(cur&&(cur.c||cur.d!==D)) live(seed()); });
})();
/* Links zu anderen Gateway-Teilen bekommen die Farbe mit */
function link(e){ var a=e.target&&e.target.closest&&e.target.closest("a[href*='claude.ai/']"); if(!a) return; if(!cur&&document.getElementById("gwcol")) cur={c:"",d:D,t:Date.now()}; /* Startseite: auch "Standard" weitergeben */ if(!cur) return; var h=a.getAttribute("href"),m=h.match(/artifact\/([A-Za-z0-9]+)/); if(!m||IDS.indexOf(m[1])<0) return;
  var u=h.split("#")[0],n=h.slice(u.length+1),x=GW.exec(n); if(x) n=x[1]||""; a.setAttribute("href",u+"#"+(n?n+"-":"")+"gcol-"+(cur.c||"0")+"-gdes-"+cur.d+"-"+cur.t.toString(36)); }
["pointerdown","click","auxclick","contextmenu"].forEach(function(n){ document.addEventListener(n,link,true); });
document.addEventListener("keydown",function(e){ if(e.key==="Enter") link(e); },true);

var st=document.createElement("style"); st.dataset.nt="1"; st.textContent=
'html.gwc-w body{opacity:0!important}'+
'@media(max-width:720px){nav.gnav .brand,nav.site .brand{padding-right:64px!important}}@media(max-width:420px){nav.gnav .brand,nav.site .brand{font-size:15px!important}}'+
/* Menue in allen Teilen gleich: Hoehe, Kursinfos-Knopf, am Handy umbrechen, Reiter verdecken das Menue nicht */
'nav.gnav .in{padding-top:0!important;padding-bottom:0!important;min-height:68px}nav.gnav .gameTab{margin-top:0!important}nav.gnav li.kurs .nlwrap{background:#2f353d}nav.gnav li.kurs .nlwrap:hover{background:#3d444e}nav.gnav li.kurs .nlwrap :is(a.nl,.nl-caret){color:var(--lt-text)}'+
'@media(min-width:721px) and (max-width:1190px){nav.gnav .in{gap:4px 12px}nav.gnav ul>li>.nl{padding:0 10px!important}nav.gnav .nlwrap a.nl{padding:0 0 0 10px!important}nav.gnav .nl-caret{width:24px!important;padding:0 6px 0 0!important}}'+
/* Sieben Einträge in der Menüleiste (seit 1.1.2027: Erstellen, Kursinfos, Lernweg, Sprache, Themenpool, Üben): schmalere Abstände, damit die Leiste neben Name und Reitern in eine Zeile passt */
'@media(min-width:721px){:is(nav.gnav,nav.site) ul>li>a.nl{padding:0 9px!important}:is(nav.gnav,nav.site) .nlwrap a.nl{padding:0 0 0 9px!important}:is(nav.gnav,nav.site) .nl-caret{width:22px!important;padding:0 5px 0 0!important}}'+
'@media(min-width:721px) and (max-width:899px){:is(nav.gnav,nav.site) ul>li>a.nl{padding:0 7px!important;font-size:14px!important}:is(nav.gnav,nav.site) .nlwrap a.nl{padding:0 0 0 7px!important;font-size:14px!important}}'+
'@media(min-width:721px) and (max-width:899px){nav.gnav .gameTab{height:42px!important;border-radius:0 0 18px 18px!important}nav.gnav .gameTab svg{margin-top:0!important}}'+
'@media(max-width:720px){nav.gnav .in{padding-top:4px!important;padding-bottom:6px!important;min-height:56px}nav.gnav ul{flex-wrap:wrap!important;overflow:visible!important;border-radius:16px!important}nav.gnav ul>li>.nl{border-radius:0!important}:is(nav.site,nav.gnav) .gameTab{height:42px!important;border-radius:0 0 18px 18px!important}:is(nav.site,nav.gnav) .gameTab svg{margin-top:0!important}}'+
/* mittlere Breiten: beide Reiter oben rechts festhalten, damit sie nicht allein in die nächste Zeile rutschen */
'@media(min-width:721px) and (max-width:1190px){nav.gnav .gameTab{position:absolute;right:24px;top:0;margin:0}}@media(min-width:900px) and (max-width:1190px){nav.gnav .in{padding-right:86px}}'+
'@media(min-width:721px) and (max-width:1130px){nav.site ul a.nl{padding:0 10px!important}nav.site .nlwrap a.nl{padding:0 0 0 10px!important}nav.site .nl-caret{width:24px!important;padding:0 6px 0 0!important}}'+
'.gwcP{position:fixed;z-index:100002;width:min(430px,calc(100vw - 16px));overflow-y:auto;overscroll-behavior:contain;box-sizing:border-box;padding:14px;border:1px solid var(--th-a,#00B2CA);border-radius:16px;background:#0A0F14;color:#fff;color-scheme:dark;text-align:left;font:400 15px/1.4 Outfit,system-ui,sans-serif;letter-spacing:normal;text-transform:none;box-shadow:0 24px 60px #000b}.gwcP[hidden]{display:none}.gwcP *{box-sizing:border-box}'+
'.gwcP h2{margin:0 0 2px;font:600 18px/1.3 Outfit,system-ui,sans-serif;color:#fff;letter-spacing:normal;text-transform:none}.gwcP p{margin:0 0 12px;font-size:14px;color:#b9c9d4}.gwcG{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:8px}'+
'.gwcP button,.gwcP select{margin:0;min-height:44px;border:1px solid #33485a;border-radius:10px;background:#141f2a;color:#fff;font:500 15px/1.2 Outfit,system-ui,sans-serif;letter-spacing:normal;text-transform:none;cursor:pointer;box-shadow:none}.gwcP select{width:100%;padding:0 10px}'+
'.gwcC{display:flex;align-items:center;gap:9px;width:100%;padding:0 10px;text-align:left}.gwcC i{flex:none;width:20px;height:20px;border-radius:50%;background:var(--k)}.gwcC span{min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}.gwcP .gwcC:hover{border-color:var(--k)}.gwcP .gwcC[aria-pressed=true]{border-color:var(--k);box-shadow:inset 0 0 0 1px var(--k);font-weight:600}.gwcC[aria-pressed=true] i{box-shadow:0 0 0 2px #0A0F14,0 0 0 4px #fff}'+
'.gwcL{grid-template-columns:repeat(2,minmax(0,1fr))}.gwcM{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;margin:14px 0 8px;padding-top:14px;border-top:1px solid #243443}.gwcM button{padding:0 16px}.gwcP :focus-visible{outline:3px solid #fff;outline-offset:2px}'+
'.gwShrP{display:inline-flex;align-items:center;min-height:36px;margin:14px 0 0 10px;padding:6px 16px;border:1px solid var(--th-a,#00B2CA);border-radius:999px;background:transparent;color:inherit;font:600 14px/1.4 Outfit,system-ui,sans-serif;cursor:pointer;vertical-align:bottom}#lobby .gwShrP{min-height:36px;margin-top:0;border-radius:999px;background:transparent}.gwShrP:hover,#lobby .gwShrP:hover{background:var(--th-a,#00B2CA);color:#04121a}@media(max-width:720px){.gwShrP,#lobby .gwShrP{margin-left:0}}.gwShrP:focus-visible{outline:3px solid #fff;outline-offset:2px}@media print{.gwShr{display:none!important}}'+
'.gwsw .gwsw-menu a.gwsw-item.gwsw-now{--gn:var(--th-a,#00B2CA)!important}.gwsw .gwsw-now .gwsw-dot{background:var(--th-a,#00B2CA)!important}'+
/* Reiter unten in der Mitte, gleiche Form wie Timer und Rangliste. Abstand der Reiter: 54px. Mit Timer und Rangliste stehen drei nebeneinander, sonst zwei oder einer */
'.gwcB{position:fixed;left:calc(50% - 23px);bottom:var(--lt-h,0px);z-index:45;width:46px;height:calc(40px + env(safe-area-inset-bottom));margin:0;padding:0 0 env(safe-area-inset-bottom);box-sizing:border-box;display:flex;align-items:center;justify-content:center;border-radius:14px 14px 0 0;border:2px solid #fff;border-bottom:0;background:var(--th-a,#00B2CA);color:#0b1118;cursor:pointer;box-shadow:0 0 0 2px #0b1118,0 -3px 12px #000c,0 -8px 26px color-mix(in srgb,var(--th-a,#00B2CA) 60%,transparent);-webkit-tap-highlight-color:transparent}.gwcB:hover,.gwcB[aria-expanded=true]{filter:brightness(1.14) saturate(1.1)}.gwcB svg{width:27px;height:27px;stroke-width:2.2}.gwcB:focus-visible{outline:2px solid #fff;outline-offset:2px}'+
'body:has(.lt-tab):not(:has(.rl-tab)) .gwcB,body:has(.rl-tab):not(:has(.lt-tab)) .gwcB{left:calc(50% + 4px)}body:has(.lt-tab):has(.rl-tab) .gwcB{left:calc(50% + 31px)}'+
'body:has(.gwcB):not(:has(.rl-tab)) .lt-tab.lt-tab{left:calc(50% - 50px)}body:has(.gwcB):has(.rl-tab) .lt-tab.lt-tab{left:calc(50% - 77px)}'+
'body:has(.gwcB):not(:has(.lt-tab)) .rl-tab.rl-tab,body:has(.gwcB):not(:has(.lt-tab)) .rl-plus.rl-plus{left:calc(50% - 50px)}body:has(.gwcB):has(.lt-tab) .rl-tab.rl-tab,body:has(.gwcB):has(.lt-tab) .rl-plus.rl-plus{left:calc(50% - 23px)}'+
'html:has(.an-full) .gwcB{display:none}'+
'@media(max-width:380px){.gwcG{grid-template-columns:repeat(2,minmax(0,1fr))}}@media print{.gwcP,.gwcB{display:none!important}}';
document.head.appendChild(st);
var IC='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.9" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 3a9 9 0 1 0 0 18c1.6 0 2.2-1.1 1.7-2.3-.6-1.5.3-2.7 1.9-2.7H18a3 3 0 0 0 3-3.2C20.7 7.3 16.8 3 12 3z"/><circle cx="7.5" cy="11.5" r=".9"/><circle cx="10.5" cy="7.5" r=".9"/><circle cx="15" cy="8" r=".9"/></svg>';
var tab,box,from;
function now(){ return cur?cur.c:""; }
function name(){ var c=now(),f=FAV.filter(function(x){ return x[0]===c; })[0]; if(!c&&cur&&cur.d!==D) return "aus dem Design"; if(f) return f[1]; var T=window.GWThemes,x=T&&T.colors.filter(function(z){ return z.id===c; })[0]; return x?x.name:c; }
function chip(id,n,k){ return '<button type="button" class="gwcC" data-c="'+id+'" style="--k:'+k+'" aria-pressed="false" title="'+n+(id?"":" (Standard)")+'"><i></i><span>'+n+'</span></button>'; }
function mark(){ sync(); var c=now(),own=!c&&cur&&cur.d!==D; if(box) [].forEach.call(box.querySelectorAll("[data-c]"),function(x){ x.setAttribute("aria-pressed",String(!own&&x.dataset.c===c)); }); if(tab){ tab.title="Gateway-Farbe: "+name(); tab.setAttribute("aria-label","Gateway-Farbe ändern. Jetzt: "+name()); } }
function group(){ var g=box.querySelector("select").value,T=window.GWThemes; box.querySelector(".gwcL").innerHTML=T&&g?T.colors.filter(function(x){ return x.set===g; }).map(function(x){ return chip(x.id,x.name,T.css(x.col[0])); }).join(""):""; mark(); }
function build(){
  box=document.createElement("section"); box.className="gwcP"; box.hidden=true; box.id="gwcPanel"; box.lang="de"; box.setAttribute("aria-label","Gateway-Farbe");
  box.innerHTML='<h2>Gateway-Farbe</h2><p>Gilt für alle Seiten und Tools, nur in deinem Browser.'+(WEB?' Teilst du einen Link, geht die Farbe mit.':'')+'</p><div class="gwcG">'+FAV.map(function(f){ return chip(f[0],f[1],f[2]); }).join("")+'</div><div class="gwcM"><select aria-label="Mehr Farben: Gruppe wählen"></select><button type="button" data-z>Zufall</button></div><div class="gwcG gwcL"></div>';
  document.body.appendChild(box);
  box.addEventListener("click",function(e){ var b=e.target.closest("button"); if(!b) return; if(b.dataset.c!=null) choose(b.dataset.c); else { var T=window.GWThemes; if(!T) return; var L=T.colors.filter(function(x){ return x.id&&x.id!==now(); }),x=L[Math.random()*L.length|0]; choose(x.id); box.querySelector("select").value=x.set; group(); } });
  box.querySelector("select").addEventListener("change",group);
  ["keydown","keyup","keypress"].forEach(function(n){ box.addEventListener(n,function(e){ if(e.key==="Escape"&&n==="keydown") close(true); e.stopPropagation(); }); });
}
function open(b){ if(!box) build(); from=b; var s=box.querySelector("select"),T=window.GWThemes; if(T&&!s.options.length){ var G=[]; T.colors.forEach(function(x){ if(x.set&&G.indexOf(x.set)<0) G.push(x.set); }); s.innerHTML='<option value="">Alle '+(T.colors.length-1)+' Farben: Gruppe wählen</option>'+G.map(function(g){ g=g.replace(/&/g,"&amp;"); return "<option>"+g+"</option>"; }).join(""); }
  [].forEach.call(document.querySelectorAll("nav .submenu"),function(m){ m.hidden=true; }); [].forEach.call(document.querySelectorAll("nav [aria-expanded=true]"),function(x){ x.setAttribute("aria-expanded","false"); }); [].forEach.call(document.querySelectorAll("nav details[open]"),function(d){ d.open=false; });
  box.hidden=false; if(tab) tab.setAttribute("aria-expanded","true"); mark(); place(); }
function place(){ if(!box||box.hidden) return; var r=from.getBoundingClientRect(),W=R.clientWidth,H=window.innerHeight,top;
  if(r.top>H/2){ box.style.maxHeight=Math.max(200,r.top-16)+"px"; box.style.top="auto"; box.style.bottom=Math.max(8,H-r.top+8)+"px"; box.style.left=Math.max(8,Math.min(r.left+r.width/2-box.offsetWidth/2,W-box.offsetWidth-8))+"px"; return; }
  top=Math.min(r.bottom+8,H-260); if(top<8) top=8; box.style.bottom="auto"; box.style.top=top+"px"; box.style.maxHeight=(H-top-12)+"px"; box.style.left=Math.max(8,Math.min(r.left-6,W-box.offsetWidth-8))+"px"; }
function close(back){ if(!box||box.hidden) return; box.hidden=true; if(tab) tab.setAttribute("aria-expanded","false"); if(back&&from) from.focus(); }
function flip(e){ if(box&&!box.hidden) close(); else { open(e.currentTarget); if(!e.detail) box.querySelector("button").focus(); } }
/* Knopf "Teilen" bei den Spielen: kopiert den Link zum Spiel samt Farbe und Design */
var GAMES="quizzone show jeopardy lexicon fehler phrasal linking computergeschichte recherche tensetrainer tipptrainer satzbau vocabviz pruefung einstufung".split(" ");
function copy(u,done){ function old(){ var t=document.createElement("textarea"),ok=false,h=document.fullscreenElement||document.body; t.value=u; t.style.cssText="position:fixed;opacity:0"; h.appendChild(t); t.select(); try{ ok=document.execCommand("copy"); }catch(e){} t.remove(); if(ok) done(); else window.prompt("Link kopieren:",u); }
  try{ navigator.clipboard.writeText(u).then(done,old); }catch(e){ old(); } }
function shareBtn(ref,cls,after){ if(!ref||ref.parentNode.querySelector(".gwShr")) return; var b=document.createElement("button"),t=0; b.type="button"; b.className="gwShr "+cls; b.textContent="Teilen"; b.title="Link zu diesem Spiel kopieren, mit deiner Farbe und deinem Design"; b.setAttribute("aria-live","polite");
  b.addEventListener("click",function(e){ if(e.detail) b.blur(); copy(location.origin+address(true),function(){ b.textContent="Link kopiert"; clearTimeout(t); t=setTimeout(function(){ b.textContent="Teilen"; },2500); }); });
  ref.parentNode.insertBefore(b,after?ref.nextSibling:ref); }
function shareAll(){ if(!WEB) return; shareBtn(document.querySelector("#play>header #bFull,#game .tools #bFull,header .tools #bFull"),"",false); shareBtn(document.querySelector("#lobby .gw-upd"),"gwShrP",true);
  GAMES.forEach(function(g){ shareBtn(document.querySelector("#page-"+g+">header .upd"),"gwShrP",true); }); }
if(document.readyState==="loading"&&!document.getElementById("gwcol")) try{ var so=new MutationObserver(function(){ if(document.querySelector("#play>header #bFull+*,#game .tools #bFull+*,header .tools #bFull+*,#lobby .gw-upd+*")) shareAll(); }); so.observe(document.documentElement,{childList:true,subtree:true}); document.addEventListener("DOMContentLoaded",function(){ so.disconnect(); }); }catch(e){}
window.GWShare=shareAll; /* Haupt-Gateway: index.html ruft es vor dem ersten Bild auf */
/* Reiter unten in der Mitte, auf jeder Seite an derselben Stelle (auch auf der Startseite, die oben zusätzlich ihren Knopf „Farben“ hat) */
function init(){
  shareAll();
  if(!tab&&document.body){ tab=document.createElement("button"); tab.type="button"; tab.className="gwcB"; tab.lang="de"; tab.innerHTML=IC; tab.setAttribute("aria-expanded","false"); tab.setAttribute("aria-haspopup","true"); tab.addEventListener("click",flip); document.body.appendChild(tab); if(window.GWTabGap) window.GWTabGap(); }
  mark();
}
document.addEventListener("pointerdown",function(e){ if(box&&!box.hidden&&!box.contains(e.target)&&!(e.target.closest&&e.target.closest(".gwcB"))) close(); },true);
document.addEventListener("keydown",function(e){ if(e.key==="Escape") close(true); });
window.addEventListener("resize",place); window.addEventListener("hashchange",function(){ close(); });
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",init); else init();
window.GWColor={get:function(){ return cur; },set:choose,link:function(){ return location.origin+address(true); },favourites:FAV};
})();

/* Kompakte Menüs mit seitlichen Untermenüs (Wunsch von Kip, 31.12.2026). Gilt in allen Teilen, weil jede Seite diese Datei lädt; das Menü-HTML bleibt, wie es ist (flache Liste mit Trennlinien).
   Jeder Abschnitt eines Menüs (zwischen zwei Trennlinien) mit mindestens MIN Einträgen und einem Namen in NAMES wird zu einer Zeile, die ihre Einträge seitlich aufklappt.
   Maus: Zeigen öffnet. Tastatur: Enter oder Pfeil rechts öffnet, Pfeil links oder Esc schließt. Handy oder kein Platz daneben: Die Einträge klappen unter der Zeile auf.
   Neuer Abschnitt in einem Menü: Namen in NAMES eintragen (Reihenfolge = Abschnitte von oben nach unten, null = Einträge bleiben direkt sichtbar). Ohne Namen bleibt ein Abschnitt flach.
   REGEL (Wunsch von Kip, 31.12.2026): Das Popcorn-Menü (#subEdu) klappt IMMER nach unten auf und NIE zur Seite: eine Spalte, keine seitlichen Untermenüs, keine zwei Spalten.
   Es steht in VERT und bekommt deshalb nie Gruppen, auch wenn jemand es in NAMES einträgt. Wird die Liste länger als der Bildschirm, rollt sie nach unten. */
(function(){
"use strict";
var NAMES={subKurs:[null,null,"Unterlagen"],subTools:["Hören & Sprechen","Lesen & Schreiben","Beruf & Prüfung"],subSprache:["Grammatik","Wortschatz"],subKI:[null,"Themen-Prompts",null]}; /* Reihenfolge der Abschnitte: tools/build_menu.py (MENU) */
var VERT={subEdu:1};
var MIN=3,TWO=9,HOVER=!!(window.matchMedia&&window.matchMedia("(hover:hover)").matches),done=false;
var ARROW='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.6" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M9 6l6 6-6 6"/></svg>';
var S=":is(nav.gnav,nav.site) .submenu";
var CSS=
/* Popcorn-Menü: immer eine Spalte nach unten */
':is(nav.gnav,nav.site) #subEdu.submenu:not([hidden]){display:flex!important;flex-direction:column!important;flex-wrap:nowrap!important;align-items:stretch!important;columns:auto!important;column-count:auto!important;overflow-x:hidden!important;overflow-y:auto!important;overscroll-behavior:contain;max-height:calc(100vh - 84px)!important;max-height:calc(100dvh - 84px)!important}:is(nav.gnav,nav.site) #subEdu.submenu>a.sl{flex:none!important;width:auto!important;float:none!important}'+
'nav.gnav .submenu{--gm-a:var(--lt-accent);--gm-s:var(--lt-surface);--gm-s2:var(--lt-surface2);--gm-t:var(--lt-text);--gm-i:var(--lt-ink);--gm-l:var(--lt-line)}nav.site .submenu{--gm-a:var(--accent);--gm-s:var(--surface);--gm-s2:var(--surface2);--gm-t:var(--text);--gm-i:var(--accent-ink);--gm-l:var(--line)}'+
S+'.gwm{min-width:188px!important;padding:5px!important}'+S+'.gwm:not(.gwm-in){overflow:visible!important}'+S+'.gwm.gwm-in{overflow-y:auto!important;overscroll-behavior:contain;max-height:calc(100vh - 112px);max-height:calc(100dvh - 112px)}'+
S+'.gwm .sdiv{margin:4px 8px!important}'+
S+'.gwm .gwm-w{position:relative}'+
S+'.gwm .gwm-g{display:flex;align-items:center;justify-content:space-between;gap:14px;width:100%;min-height:44px;margin:0;padding:0 8px 0 14px;box-sizing:border-box;border:0;border-radius:10px;background:none;color:var(--gm-t);font:inherit;font-weight:500;font-size:14.5px;line-height:1.2;letter-spacing:normal;text-transform:none;text-align:left;white-space:nowrap;cursor:pointer;box-shadow:none;-webkit-tap-highlight-color:transparent}'+
S+'.gwm .gwm-g svg{flex:none;width:13px;height:13px;opacity:.7}'+
S+'.gwm .gwm-g:hover,'+S+'.gwm .gwm-w.open>.gwm-g{background:var(--gm-s2);color:var(--gm-a)}'+
S+'.gwm .gwm-w:has([aria-current=page])>.gwm-g{color:var(--gm-a);font-weight:600}'+
S+'.gwm .gwm-g:focus-visible{outline:2px solid var(--gm-a);outline-offset:-2px}'+
S+'.gwm .gwm-f{display:none;position:absolute;left:calc(100% + 3px);top:-6px;z-index:2;min-width:188px;padding:5px;box-sizing:border-box;background:var(--gm-s);border:1px solid var(--gm-a);border-radius:14px;box-shadow:0 18px 44px rgba(0,0,0,.55);max-height:calc(100vh - 16px);max-height:calc(100dvh - 16px);overflow-y:auto;overscroll-behavior:contain}'+
S+'.gwm .gwm-w.open>.gwm-f{display:block}'+S+'.gwm .gwm-w.open>.gwm-f.gwm-2{display:grid;grid-auto-flow:column;grid-template-rows:repeat(var(--gm-n),auto);column-gap:4px}'+
S+'.gwm .gwm-w.gwm-l>.gwm-f{left:auto;right:calc(100% + 3px)}'+
/* unter der Zeile aufklappen (Handy, kein Platz daneben) */
S+'.gwm .gwm-w.gwm-i>.gwm-f{position:static;display:none;min-width:0;max-height:none;overflow:visible;margin:0 0 4px 12px;padding:0 0 0 4px;border:0;border-left:1px solid var(--gm-l);border-radius:0;box-shadow:none;background:none}'+S+'.gwm .gwm-w.gwm-i.open>.gwm-f{display:block}'+
S+'.gwm .gwm-w.gwm-i.open>.gwm-g svg{transform:rotate(90deg)}'+
/* mit Maus: niedrigere Zeilen. Auf Touch-Geräten bleiben 44px zum Tippen */
'@media(hover:hover) and (pointer:fine){'+S+'.gwm a.sl,'+S+'.gwm .gwm-g{min-height:32px!important;font-size:14px!important}'+S+'.gwm a.sl{padding:0 12px!important}'+S+'.gwm .gwm-g{padding:0 6px 0 12px}'+S+'.gwm .sdiv{margin:3px 8px!important}}';
function build(m){
  var names=VERT[m.id]?[]:NAMES[m.id]||[],kids=[].slice.call(m.children),secs=[[]],n=0;
  m.classList.add("gwm");
  kids.forEach(function(k){ if(k.classList.contains("sdiv")) secs.push([]); else if(k.matches("a.sl")) secs[secs.length-1].push(k); });
  secs.forEach(function(L,i){ var nm=names[i]; if(!nm||L.length<MIN) return;
    var w=document.createElement("div"),b=document.createElement("button"),f=document.createElement("div"),id=m.id+"F"+i;
    w.className="gwm-w"; b.type="button"; b.className="gwm-g"; b.setAttribute("aria-haspopup","true"); b.setAttribute("aria-expanded","false"); b.setAttribute("aria-controls",id); if(m.getAttribute("role")==="menu") b.setAttribute("role","menuitem");
    b.innerHTML="<span></span>"+ARROW; b.firstChild.textContent=nm;
    f.className="gwm-f"+(L.length>=TWO?" gwm-2":""); f.id=id; f.setAttribute("role","group"); f.setAttribute("aria-label",nm); f.style.setProperty("--gm-n",Math.ceil(L.length/2));
    m.insertBefore(w,L[0]); w.appendChild(b); w.appendChild(f); L.forEach(function(a){ f.appendChild(a); });
    wire(m,w,b,f); n++; });
  if(n&&window.MutationObserver) new MutationObserver(function(){ if(m.hidden) shut(m); else if(narrow()){ var w=m.querySelector(".gwm-w:has([aria-current=page])"); if(w) show(m,w); } }).observe(m,{attributes:true,attributeFilter:["hidden"]});
}
function narrow(){ return document.documentElement.clientWidth<=720; }
function shut(m,keep){ [].forEach.call(m.querySelectorAll(".gwm-w.open"),function(w){ if(w===keep) return; w.classList.remove("open"); w.firstChild.setAttribute("aria-expanded","false"); }); if(!m.querySelector(".gwm-w.gwm-i.open")) m.classList.remove("gwm-in"); }
function show(m,w){
  var b=w.firstChild,f=w.lastChild,W=document.documentElement.clientWidth,H=window.innerHeight,r,need,inl;
  shut(m,w); w.classList.remove("gwm-l","gwm-i"); m.classList.remove("gwm-in"); f.style.top=""; w.classList.add("open"); b.setAttribute("aria-expanded","true");
  r=m.getBoundingClientRect(); need=f.offsetWidth+11; inl=narrow();
  if(!inl&&r.right+need>W){ if(r.left-need>=0) w.classList.add("gwm-l"); else inl=true; }
  if(inl){ w.classList.add("gwm-i"); m.classList.add("gwm-in"); return; }
  /* nicht über den unteren oder oberen Rand hinaus */
  r=f.getBoundingClientRect(); var d=r.bottom-(H-8); if(d>0) f.style.top=(-6-Math.min(d,Math.max(0,r.top-8)))+"px";
}
function wire(m,w,b,f){
  var t=null;
  function hide(){ clearTimeout(t); if(!w.classList.contains("open")) return; w.classList.remove("open"); b.setAttribute("aria-expanded","false"); if(!m.querySelector(".gwm-w.gwm-i.open")) m.classList.remove("gwm-in"); }
  if(HOVER){ w.addEventListener("mouseenter",function(){ clearTimeout(t); if(!narrow()&&!w.classList.contains("open")) show(m,w); });
    w.addEventListener("mouseleave",function(){ if(w.classList.contains("gwm-i")) return; clearTimeout(t); t=setTimeout(hide,220); });
    /* andere Zeile desselben Menüs: sofort wechseln */
    m.addEventListener("mouseover",function(e){ var x=e.target.closest&&e.target.closest("a.sl,.gwm-g"); if(x&&!w.contains(x)&&!w.classList.contains("gwm-i")) hide(); }); }
  b.addEventListener("click",function(e){ e.preventDefault(); e.stopPropagation(); clearTimeout(t); var o=w.classList.contains("open"); if(o&&(w.classList.contains("gwm-i")||!e.detail||!HOVER)) hide(); else if(!o) show(m,w); if(!e.detail&&w.classList.contains("open")){ var a=f.querySelector("a.sl"); if(a) a.focus(); } });
  b.addEventListener("keydown",function(e){ if(e.key==="ArrowRight"||e.key==="ArrowDown"&&w.classList.contains("gwm-i")){ e.preventDefault(); show(m,w); var a=f.querySelector("a.sl"); if(a) a.focus(); } });
  f.addEventListener("keydown",function(e){ if(e.key==="Escape"||e.key==="ArrowLeft"){ e.preventDefault(); e.stopPropagation(); hide(); b.focus(); } });
  w.addEventListener("focusout",function(e){ if(w.classList.contains("gwm-i")) return; if(!e.relatedTarget||!w.contains(e.relatedTarget)){ clearTimeout(t); t=setTimeout(function(){ if(!w.contains(document.activeElement)&&!w.matches(":hover")) hide(); },120); } });
}
function init(){ if(done) return; var L=document.querySelectorAll(S); if(!L.length) return; done=true;
  var st=document.createElement("style"); st.dataset.nt="1"; st.textContent=CSS; document.head.appendChild(st);
  [].forEach.call(L,build);
  window.addEventListener("resize",function(){ [].forEach.call(L,function(m){ shut(m); }); }); }
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",init); else init();
window.addEventListener("load",init);
})();
