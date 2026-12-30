/* Gateway-Farbe: Farbwähler für das ganze IT English Gateway. Gleiche Datei in allen Teilen; im <head> laden, vor allen anderen Skripten (nach TITLE-RELOAD:EARLY).
   Kleiner Knopf „Farbe“ mit Palette oben auf jeder Seite, in der Zeile „Zuletzt aktualisiert“ (nicht mehr im Menü, Wunsch von Kip, 31.12.2026); ohne solche Zeile oben rechts unter dem Menü. Der Knopf "Farben" auf der Startseite (COLOR-SWITCHER) nutzt denselben Speicher und bleibt im Gleichschritt.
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
/* Knopf „Farbe“ in der Zeile „Zuletzt aktualisiert“: klein und in der Schriftfarbe der Zeile; die Tippfläche ist größer als das Sichtbare */
'.gwcIn{all:unset;box-sizing:border-box;position:relative;display:inline-flex;align-items:center;gap:5px;margin:-4px 0 -4px 12px;padding:4px 2px;vertical-align:middle;white-space:nowrap;font:inherit;font-weight:500;letter-spacing:normal;text-transform:none;line-height:1.2;color:inherit;opacity:.72;cursor:pointer;border-radius:8px;-webkit-tap-highlight-color:transparent}.gwcIn::before{content:"";position:absolute;inset:-10px -8px}'+
'.gwcIn svg{flex:none;width:1.15em;height:1.15em;min-width:16px;min-height:16px}.gwcIn i{flex:none;width:.6em;height:.6em;min-width:8px;min-height:8px;border-radius:50%;background:var(--th-a,#00B2CA);box-shadow:0 0 0 1px rgba(127,127,127,.55)}.gwcIn:hover,.gwcIn[aria-expanded=true]{opacity:1}.gwcIn:hover span,.gwcIn[aria-expanded=true] span{text-decoration:underline;text-underline-offset:3px}.gwcIn:focus-visible{opacity:1;outline:2px solid currentColor;outline-offset:3px}'+
'.gwcIn.gwcFl{position:absolute;z-index:40;right:max(14px,env(safe-area-inset-right));margin:0;padding:6px 10px;font:500 13px/1.2 Outfit,system-ui,sans-serif;color:#b9c9d4;background:rgba(10,15,20,.72);border:1px solid #33485a;border-radius:999px}@media(max-width:420px){.gwcIn{margin-left:8px}.gwcIn:not(.gwcFl) span{display:none}}'+
'@media(max-width:380px){.gwcG{grid-template-columns:repeat(2,minmax(0,1fr))}}@media print{.gwcP,.gwcIn{display:none!important}}';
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
function place(){ if(!box||box.hidden) return; var r=from.getBoundingClientRect(),W=R.clientWidth,H=window.innerHeight,top=Math.min(r.bottom+8,H-260); if(top<8) top=8; box.style.top=top+"px"; box.style.maxHeight=(H-top-12)+"px"; box.style.left=Math.max(8,Math.min(r.left-6,W-box.offsetWidth-8))+"px"; }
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
/* Knopf oben auf der Seite: in die sichtbare Zeile „Zuletzt aktualisiert“ (.upd im Haupt-Gateway, sonst .gw-upd). Jede Seite des Haupt-Gateways hat ihre eigene Zeile, deshalb zieht der Knopf beim Seitenwechsel um.
   Gibt es oben keine solche Zeile, steht er klein rechts unter dem Menü; ist das Menü ausgeblendet (Spiel, Vollbild), gibt es ihn dort nicht. */
function seen(e){ return !!(e&&e.isConnected&&e.getClientRects().length); }
function home(){ var L=document.querySelectorAll(".upd,.gw-upd"),i,r; for(i=0;i<L.length;i++){ if(L[i].closest(".gwcP,dialog,[aria-hidden=true]")||!seen(L[i])) continue; r=L[i].getBoundingClientRect(); if(r.top+window.pageYOffset<1400) return L[i]; } return null; }
function settle(){ if(!document.body) return; if(seen(document.getElementById("gwcol"))){ if(tab&&tab.parentNode){ close(); tab.remove(); } return; } /* Startseite: dort steht oben schon der Knopf „Farben“ */ var h=home();
  if(!tab){ tab=document.createElement("button"); tab.type="button"; tab.className="gwcIn"; tab.lang="de"; tab.innerHTML=IC+'<span>Farbe</span><i></i>'; tab.setAttribute("aria-expanded","false"); tab.setAttribute("aria-haspopup","true"); tab.addEventListener("click",flip); }
  if(h){ if(tab.parentNode!==h){ close(); tab.classList.remove("gwcFl"); tab.style.top=""; h.appendChild(tab); } }
  else { var n=document.querySelector("nav.site,nav.gnav"); if(seen(n)){ if(tab.parentNode!==document.body||!tab.classList.contains("gwcFl")){ close(); tab.classList.add("gwcFl"); document.body.appendChild(tab); } var r=n.getBoundingClientRect(),y=Math.round(r.bottom+window.pageYOffset+10)+"px"; if(tab.style.top!==y) tab.style.top=y; } else if(tab.parentNode){ close(); tab.remove(); } }
  mark(); }
var due=0; function soon(){ if(!due) due=setTimeout(function(){ due=0; settle(); },120); }
function init(){
  shareAll(); settle();
  window.addEventListener("hashchange",soon); window.addEventListener("load",soon); window.addEventListener("resize",soon); document.addEventListener("fullscreenchange",soon);
  if(window.MutationObserver) new MutationObserver(function(m){ for(var i=0;i<m.length;i++){ var t=m[i].target; if(!(tab&&(t===tab||tab.contains(t)))&&!(box&&box.contains(t))){ soon(); return; } } }).observe(document.body,{childList:true,subtree:true,attributes:true,attributeFilter:["hidden","class","style"]});
}
document.addEventListener("pointerdown",function(e){ if(box&&!box.hidden&&!box.contains(e.target)&&!(e.target.closest&&e.target.closest(".gwcIn"))) close(); },true);
document.addEventListener("keydown",function(e){ if(e.key==="Escape") close(true); });
window.addEventListener("resize",place); window.addEventListener("hashchange",function(){ close(); });
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",init); else init();
window.GWColor={get:function(){ return cur; },set:choose,link:function(){ return location.origin+address(true); },favourites:FAV};
})();
