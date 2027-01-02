/* Suche über das ganze Gateway: Lupe in der Adress- und Suchleiste unter dem Menü (adressleiste.js, seit 31.12.2026; vorher Reiter im Menü) oder Strg+K.
   Nur wo es die Leiste nicht gibt (Seite in einem Frame oder mit ?embed=), steht die Lupe weiter als Reiter im Menü (INBAR=false, Klasse gws2 am html-Element). Eine Datei für alle Teile (wie discord.js).
   Daten: suche.json (gebaut von tools/build_search.py), dazu gateway/lexicon.json und gateway/kw.json. Geladen wird erst beim Öffnen der Suche.
   Ein Treffer öffnet die passende Seite im selben Tab und trägt den Begriff dort in das Suchfeld der Seite ein (Felder 5 und 6 eines Eintrags).
   Leeres Suchfeld: das Suchmenü zum Anklicken (seit 31.12.2026): Bereiche aus suche.json (MENU: Seiten, Lernfelder, Prüfung, Grammatik, Spiele, Prompts …) und mittendrin die Begriffe A–Z (AZ).
   Listen pflegen in tools/search_topics.txt (A–Z) und tools/search_menu.txt; die Bereiche selbst stehen in MENU in tools/build_search.py. Große Bereiche zeigen zuerst CAP Begriffe und einen Knopf „Alle … zeigen“.
   Neue Gruppe: eine Zeile in GR. Es wird nichts gespeichert oder übertragen, was jemand eingibt. */
(function(){
"use strict";
if(window.GWSuche) return;
var D=document, BASE=D.currentScript.src.replace(/suche\.js.*$/,""), KEY="gwSuche";
/* RAHMEN (31.12.2026, Kips Wunsch: einheitliches Bild und weiche Übergänge von Seite zu Seite). Gilt für alle Teile, weil suche.js auf jeder Seite ohne defer im Kopf steht.
   1 Platz halten: Adressleiste, Kopfzeile und Punktezeile kommen erst nach dem Laden. Ihr Platz ist ab dem ersten Bild frei, damit der Inhalt nicht mehr nach unten springt.
     Höhen je Fensterbreite stehen in localStorage gwRahmen1 (nach dem ersten Besuch genau, davor Richtwerte in RD). seitenpunkte.js meldet mit dem Ereignis "gwseite", dass die Punktezeile entschieden ist.
   2 Übergänge: Wechsel zwischen Seiten blendet weich über (View Transitions, wo der Browser sie kann); im Haupt-Gateway blendet die neue Seite ein. Aus bei "weniger Bewegung".
   3 Eine Spalte, ein Menü: gleiche Ränder (24 px, am Handy 16 px), gleiche Schriftgrößen und -stärken im Menü aller Teile; kein Verrutschen des Menüs durch fette aktive Einträge.
   4 Ruhiger Seitenkopf (2.1.2027, Kips Wunsch: kein Springen am oberen Rand): Lupe, „Gateways“ und Misch-Reiter stehen schon im ersten Bild (GWNav: kopfzeile.js und zufall.js werden sofort geladen und bauen, sobald das Menü gelesen ist);
     der Platz der Bildlaufleiste ist immer frei (scrollbar-gutter), die Schriften werden vorab geladen, und der Fuß der Seite beginnt erst unter dem ersten Bildschirm, damit nachgeladene Inhalte nichts Sichtbares verschieben.
   Alle Regeln beginnen mit html.gwR, damit sie die Regeln der einzelnen Teile sicher überstimmen. Abschalten: RAHMEN=false. */
var RAHMEN=true;
(function(){
  if(!RAHMEN) return;
  var H=D.documentElement, top=true; try{ top=window.top===window.self; }catch(e){ top=false; }
  var bars=top&&!/[?&]embed=/.test(location.search), start=false; try{ start=location.pathname.replace(/index\.html$/,"")===new URL(BASE).pathname; }catch(e){}
  H.classList.add("gwR"); if(start) H.classList.add("gwSt");
  try{ ["500","600","700"].forEach(function(w){ var l=D.createElement("link"); l.rel="preload"; l.as="font"; l.type="font/woff2"; l.crossOrigin="anonymous"; l.href=BASE+"fonts/outfit-latin-"+w+"-normal.woff2"; D.head.appendChild(l); }); }catch(e){}
  var css="html.gwR{scrollbar-gutter:stable}html:has(:fullscreen){scrollbar-gutter:auto}@media screen{html.gwR .page[id^=page-]:not([hidden]){min-height:calc(100vh - 144px)}html.gwR main#inhalt{min-height:calc(100vh - 450px)}}@view-transition{navigation:auto}::view-transition-old(root),::view-transition-new(root){animation-duration:.2s;animation-timing-function:ease}"+
  "@keyframes gwRin{from{opacity:0}}html.gwR section.page[id^=page-]:not([hidden]){animation:gwRin .22s ease-out}"+
  "@media(prefers-reduced-motion:reduce){@view-transition{navigation:none}html.gwR section.page[id^=page-]:not([hidden]){animation:none}}"+
  /* Menü: überall gleiche Maße */
  "html.gwR nav.site .brand{font-size:17.6px}html.gwR :is(nav.site,nav.gnav) .brand span{font-weight:500}html.gwR nav.site a.nl{font-size:14.4px}"+
  "html.gwR :is(nav.site,nav.gnav) :is(.nl,.nl-caret,.nlwrap.on a.nl,.nlwrap.on .nl-caret,a.nl[aria-current=page]){font-weight:500!important}"+
  "html.gwR :is(nav.site,nav.gnav) .brand{line-height:1.4!important}html.gwR nav.site .wrap{gap:4px 18px}@media(min-width:1191px){html.gwR nav.site .nl-caret{width:32px;padding:0 8px 0 0}}"+
  "@media(min-width:721px){html.gwR nav.site .wrap{padding-left:24px;padding-right:24px}}"+
  "@media(max-width:720px){html.gwR nav.site ul>li>a.nl{padding:0 9px!important}html.gwR nav.site .nlwrap a.nl{padding:0 0 0 9px!important}html.gwR nav.site .nl-caret{width:24px!important;padding:0 6px 0 0!important}}"+
  "@media(min-width:721px) and (max-width:1040px){html.gwR :is(nav.site .wrap,nav.gnav .in){padding-top:4px!important;padding-bottom:4px!important}}"+
  "@media(max-width:720px){html.gwR nav.site .wrap{padding-left:16px;padding-right:16px}html.gwR nav.site a.nl{font-size:13.12px}html.gwR :is(.gwaI,.gwkI,.gspI){padding-left:16px!important;padding-right:16px!important}html.gwR .gwaS{left:16px;right:16px}}"+
  /* Startseite: Punktezeile so breit wie die Zeilen darüber */
  "html.gwSt .gsp .gspI{max-width:none!important;padding-left:0!important;padding-right:0!important}";
  if(bars){
    var RD=innerWidth>720?[59,64,74]:innerWidth>520?[55,94,62]:[55,130,innerWidth>370?62:94], R=RD, K="gwRahmen1", M={};
    try{ M=JSON.parse(localStorage.getItem(K)||"{}")||{}; var c=M[innerWidth]; if(c&&c.length===3) R=[c[0]||RD[0],c[1]||RD[1],c[2]||RD[2]]; }catch(e){ M={}; }
    /* Kompakter Kopf (31.12.2026): Adress- und Suchleiste und die frühere Zeile darunter brauchen keinen Platz mehr; die Leiste erscheint erst nach einem Klick auf die Lupe (kopfzeile.js). Frei gehalten wird nur noch die Punktezeile. */
    var a=0, k=0, p=R[2];
    if(!start){ H.classList.add("gwKk"); css+="html.gwKk:not(.gwKs) .gwaB{display:none!important}"; }
    H.classList.add("gwRs");
    /* Platzhalter .gwRh direkt hinter dem Menü (ein echtes Element, damit keine Außenabstände zusammenfallen). Die drei Zeilen setzen sich davor; er schrumpft um ihre Höhe. */
    css+=".gwRh{display:none}html.gwRs .gwRh{display:block;height:"+(a+k+(start?0:p))+"px}html.gwRs .gwaB + .gwRh{height:"+(k+(start?0:p))+"px}html.gwRs .gwkB + .gwRh,html.gwRs .gsp[hidden] + .gwRh{height:"+p+"px}"+
      "html.gwRs .gsp:not([hidden]) + .gwRh,html.gwRp .gwRh{display:none}"+(start?"html.gwRs:not(.gwRp) .bar:not(:has(+ .gsp:not([hidden]))){margin-bottom:"+p+"px!important}":"")+
      "@media print{.gwRh{display:none!important}}body.playing .gwRh{display:none!important}";
    var put=function(){ var n=D.querySelector("nav.site,nav.gnav"); if(!n||!n.parentNode) return false; if(!D.querySelector(".gwRh")){ var h=D.createElement("div"); h.className="gwRh"; h.setAttribute("aria-hidden","true"); n.parentNode.insertBefore(h,n.nextSibling); } return true; };
    if(!put()) try{ var mo=new MutationObserver(function(){ if(put()) mo.disconnect(); }); mo.observe(H,{childList:true,subtree:true}); D.addEventListener("DOMContentLoaded",function(){ put(); mo.disconnect(); }); }catch(e){}
    var done=function(){
      if(H.classList.contains("gwRp")) return; H.classList.add("gwRp");
      try{ var A=D.querySelector(".gwaB"), Kz=D.querySelector(".gwkB"), P=D.querySelector(".gsp"), v=[A?A.offsetHeight:0,Kz?Kz.offsetHeight:0,P&&!P.hidden?P.offsetHeight:0], o=M[innerWidth]||RD;
        if(v[2]){ M[innerWidth]=[v[0]||o[0],v[1]||o[1],v[2]]; var ks=Object.keys(M); if(ks.length>12) delete M[ks[0]]; localStorage.setItem(K,JSON.stringify(M)); } }catch(e){}
    };
    window.addEventListener("gwseite",function(){ setTimeout(done,60); });
    setTimeout(done,6000); setTimeout(function(){ H.classList.remove("gwRs"); var h=D.querySelector(".gwRh"); if(h) h.remove(); },9000);
  }
  var st=D.createElement("style"); st.dataset.nt="1"; st.id="gwRahmen"; st.textContent=css; D.head.appendChild(st);
})();
/* PLATZ (2.1.2027, Kips Wunsch: auch weiter unten soll nichts nachrücken). Kästen, die ein Skript erst nach dem Öffnen füllt, haben ihren Platz von Anfang an: id:[Höhe ab 1001 px, 721-1000 px, bis 720 px Fensterbreite], höchstens eine Bildschirmhöhe.
   Sobald der Inhalt so hoch ist (spätestens 10 Sekunden nach dem Zeigen), gibt frei() den Platz wieder ab, damit später kürzere Inhalte keine Lücke lassen.
   Neues Werkzeug mit leerem Kasten: eine Zeile hier (gemessene Höhe, gerundet). Hinweis: nicht für Kästen, die leer bleiben dürfen. Abschalten: PLATZ=null. */
var PLATZ={nwApp:[900,1000,1200],ogApp:[900,1100,1200],xRfc:[1200,1200,1200],xKali:[1200,1200,1200],xGespraeche:[1200,1200,1200],xLinux:[1200,1200,1200],rzApp:[1200,1200,1200],anApp:[655,759,1074],bqSum:[68,89,131],cats:[96,96,200],chFeat:[277,275,431],coursesNow:[101,101,172],czRec:[769,601,385],dcApp:[1200,1200,1200],dlApp:[880,1200,1200],edCats:[62,62,164],edGrid:[1200,1200,1200],edKCats:[62,62,198],edKan:[1200,1200,1200],edOv:[585,453,182],edQuiz:[40,40,91],fFeat:[309,307,398],gFeat:[277,275,340],glist:[1200,1200,1200],grid:[1200,1200,1200],gzShelves:[1115,1200,1200],halleP:[404,404,603],hlP:[500,534,724],hoApp:[1132,1200,1200],htApp:[1200,1200,1200],layout:[1200,1200,1200],lbApp:[974,953,1200],lrApp:[673,673,733],ltApp:[1200,1200,1200],ltFeat:[252,275,295],ltpApp:[1200,1200,1200],msApp:[1200,1200,1200],pgApp:[1200,1200,1200],plApp:[1200,1200,1200],presApp:[1200,1200,1200],psApp:[785,781,1128],qgForm:[172,256,536],qzShelves:[1200,1200,1200],selfApp:[1200,1200,1200],stApp:[1197,1200,1200],taskApp:[934,934,1200],tbApp:[1200,1200,1200],tmApp:[922,922,1167],vlApp:[984,984,1185],vvApp:[865,753,1200],vwApp:[1200,1200,1200],wsApp:[1200,1200,1200],xArchiv:[1200,1200,1200],xCH:[1200,1200,1200],xClouds:[1200,1200,1200],xEmail:[1200,1200,1200],xExam:[1200,1200,1200],xFehler:[1200,1200,1200],xGame:[1200,1200,1200],xGaming:[1200,1200,1200],xHQuiz:[1200,1200,1200],xLQuiz:[1200,1200,1200],xLinking:[1200,1200,1200],xMind:[1067,1067,1200],xMiniPraes:[1200,1200,1200],xPQuiz:[1200,1200,1200],xPfad:[1200,1200,1200],xPhr:[1200,1200,1200],xPhrasal:[1200,1200,1200],xPraes:[1200,1200,1200],xRQuiz:[1200,1200,1200],xRech:[1200,1200,1200],xSQuiz:[1200,1200,1200],xSatzbau:[669,781,1200],xTense:[1200,1200,1200],xTest:[925,1063,1200],xTipp:[1200,1200,1200],xTut:[1200,1200,1200],xVQuiz:[1200,1200,1200],xWortlisten:[1200,1200,1200],xZeitentafel:[1200,1200,1200],zsArchiv:[1054,1054,1104]};
(function(){
  if(!PLATZ||!RAHMEN) return; window.GWPlatz=PLATZ;
  var i=innerWidth>1000?0:innerWidth>720?1:2, css="", ids=Object.keys(PLATZ), seen={};
  ids.forEach(function(k){ css+="html.gwR #"+k+"{min-height:min("+PLATZ[k][i]+"px,100vh)}"; });
  css+="body:not(:has(.page:not([hidden]))) #sitefoot{visibility:hidden}"; /* Haupt-Gateway: Fuß erst zeigen, wenn die Seite feststeht */
  css+="html.gwR #qzPick[hidden]{display:block!important;visibility:hidden;box-sizing:border-box;min-height:87px}"+
    /* Blogbeitrag: Lernweg und Sprachwahl setzt blog/punkte.js über den Text */
    "html.gwR:not(.gwF0) .bmeta:has(+article.post){margin-bottom:"+[280,280,498][i]+"px!important}";
  var st=D.createElement("style"); st.dataset.nt="1"; st.id="gwPlatz"; st.textContent="@media screen{"+css+"}"; D.head.appendChild(st);
  function frei(){
    var now=Date.now();
    ids=ids.filter(function(k){
      var e=D.getElementById(k); if(!e||!e.offsetParent) return true;
      seen[k]=seen[k]||now; var h=e.offsetHeight; e.style.minHeight="0px"; if(e.offsetHeight>=h-1||now-seen[k]>10000) return false;
      e.style.minHeight=""; return true;
    });
    if(!ids.some(function(k){ return D.getElementById(k); })){ clearInterval(iv); }
  }
  var iv; window.addEventListener("load",function(){ setTimeout(function(){ D.documentElement.classList.add("gwF0"); },6000); iv=setInterval(frei,700); });
})();
/* GWNav(f): ruft f(nav) auf, sobald das Menü vollständig in der Seite steht (mit Popcorn-Reiter; auf Themenseiten und im Blog baut es thema/menu.js). Das ist vor dem ersten Bild, deshalb verschiebt ein hier eingesetzter Knopf nichts mehr. */
window.GWNav=function(f){
  var ok=false, mo=null, go=function(end){ if(ok) return; var n=D.querySelector("nav.site,nav.gnav"); if(!n||!end&&!(n.querySelector(".gameTab")&&n.nextElementSibling)) return; ok=true; if(mo) mo.disconnect(); f(n); };
  go(D.readyState!=="loading"); if(ok) return;
  try{ mo=new MutationObserver(function(){ go(false); }); mo.observe(D.documentElement,{childList:true,subtree:true}); }catch(e){}
  D.addEventListener("DOMContentLoaded",function(){ go(true); });
};
/* GWSoon(Auswahl, f): ruft f(Element) auf, sobald das Element vollständig gelesen ist (das nächste steht schon da), also vor dem ersten Bild; spätestens wenn die Seite fertig gelesen ist. */
window.GWSoon=function(q,f){
  var ok=false, mo=null, go=function(end){ if(ok) return; var e=D.querySelector(q); if(!e||!end&&!e.nextElementSibling) return; ok=true; if(mo) mo.disconnect(); f(e); };
  go(D.readyState!=="loading"); if(ok) return;
  mo=new MutationObserver(function(){ go(false); }); mo.observe(D.documentElement,{childList:true,subtree:true});
  D.addEventListener("DOMContentLoaded",function(){ go(true); mo.disconnect(); });
};
function soon(f){ try{ if(D.readyState==="loading") D.write('<script src="'+BASE+f+'"><\/script>'); else { var s=D.createElement("script"); s.src=BASE+f; s.async=false; D.head.appendChild(s); } }catch(e){} }
soon("kopfzeile.js"); soon("zufall.js");
/* Gelöste Fragen (geloest.js): jede Frage gibt nur einmal Punkte. Muss fertig geladen sein, bevor die Quiz-Dateien der Seite starten, deshalb hier direkt in die Seite geschrieben
   (suche.js steht auf jeder Seite ohne defer im Kopf). Nur wenn die Seite schon fertig ist, wird die Datei nachgeladen. */
try{ if(!window.GWDone){ if(D.readyState==="loading") D.write('<script src="'+BASE+'geloest.js"><\/script>'); else { var gd=D.createElement("script"); gd.src=BASE+"geloest.js"; gd.async=false; D.head.appendChild(gd); } } }catch(e){}
/* Würfel in jedem Quiz (wuerfel.js): liefert den Würfel-Knopf, den die Quiz-Dateien beim Aufbau einsetzen. Deshalb wie geloest.js vor ihnen geladen. */
try{ if(!window.GWRoll){ if(D.readyState==="loading") D.write('<script src="'+BASE+'wuerfel.js"><\/script>'); else { var gw=D.createElement("script"); gw.src=BASE+"wuerfel.js"; gw.async=false; D.head.appendChild(gw); } } }catch(e){}
var GR=[["s","Seiten & Werkzeuge",5],["t","Themen",6],["v","Fachbegriffe",8],["r","Grammatik",5],["g","Spiele & Quiz",5],["p","Phrasen & Phrasal Verbs",5],["f","Häufige Fehler",4],["e","E-Mails",4],["k","KI-Prompts & Recherche",5],["w","Links zu anderen Websites",5]];
var TIPS=["Present Perfect","Bewerbung","Prüfung","since"];
var INBAR=!/[?&]embed=/.test(location.search); try{ if(window.top!==window.self) INBAR=false; }catch(e){ INBAR=false; }
var L=[], KW=null, WORDS=null, AZ=[], MENU=[], CAP=120, full={}, azTop=0, TOUCH=window.matchMedia&&matchMedia("(hover:none) and (pointer:coarse)").matches, st={}, dlg,inp,out,bar,tab, only="", more={}, tm=0;
function esc(s){ return String(s).replace(/[&<>"]/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
function norm(s){ return String(s).toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g,"").replace(/ß/g,"ss").replace(/[^a-z0-9+#]+/g," ").trim(); }
function entry(x){ return {g:x[0],t:x[1],d:x[2]||"",u:x[3],b:x[5]||"",f:x[6]||"",q:x[7]||"",k:x[0]==="t"?x[4]:"",n:" "+norm(x[1])+" ",m:" "+norm((x[2]||"")+" "+(x[0]==="t"?"":x[4]||""))+" "}; }
function get(u){ return fetch(BASE+u).then(function(r){ if(!r.ok) throw new Error(u); return r.json(); }); }
function load(){
  if(st.a) return;
  st.a=1; st.err=0;
  get("suche.json").then(function(d){ L=d.i.map(entry).concat(L); AZ=d.a||[]; MENU=d.m||[]; st.a=2; run(); },function(){ st.a=0; st.err=1; run(); });
  if(!st.b){ st.b=1; get("gateway/lexicon.json").then(function(d){ var s={},o=[]; d.lfs.forEach(function(l){ l.cats.forEach(function(c){ c.t.forEach(function(t){ var k=t[0]+"|"+t[1]; if(s[k]){ if(s[k].lf.indexOf(l.id)<0) s[k].lf.push(l.id); return; } var e=entry(["v",t[0],t[1],"gateway/#lexicon?tab=liste","","lxQ",t[0]]); e.lf=[l.id]; e.m+=norm(c.c)+" "; s[k]=e; o.push(e); }); }); }); L=L.concat(o); st.b=2; run(); },function(){ st.b=0; }); }
  if(!KW) get("gateway/kw.json").then(function(d){ KW=d; run(); },function(){});
}
function score(e,q,T){
  var s=0,i,t,p; for(i=0;i<T.length;i++){ t=T[i]; if(e.n.indexOf(" "+t+" ")>-1) s+=14; else if(e.n.indexOf(" "+t)>-1) s+=10; else if(t.length>2&&e.n.indexOf(t)>-1) s+=5; else if(e.m.indexOf(" "+t)>-1) s+=e.g==="v"?7:3; else if(t.length>3&&e.m.indexOf(t)>-1) s+=2; else { p=KW&&e.k&&KW[e.k]; if(!p||t.length<3||!p.some(function(w){ return w.indexOf(t)===0; })) return 0; s+=1; e.c=1; } }
  if(e.n===" "+q+" ") s+=100; else if(e.n.indexOf(" "+q+" ")===0) s+=40; else if(e.n.indexOf(" "+q)>-1) s+=20; else if(e.m.indexOf(" "+q+" ")>-1) s+=8;
  return s-Math.min(4,e.n.length/30);
}
var STOP=" how to the a an is are was were what who why when where do does i my me of in on for and or with wie was ist sind man ich ein eine einen der die das den dem im in auf mit und oder zu zum zur von fur auf englisch heisst schreibe schreibt bedeutet ";
function find(q,T){ var r={}; L.forEach(function(e){ e.c=0; var s=score(e,q,T); if(s>0){ e.s=s; (r[e.g]=r[e.g]||[]).push(e); } }); Object.keys(r).forEach(function(g){ r[g].sort(function(a,b){ return b.s-a.s||a.t.length-b.t.length; }); }); return r; }
function dist(a,b,m){ if(Math.abs(a.length-b.length)>m) return 9; var p=[],c,i,j,x,pp; for(j=0;j<=b.length;j++) p[j]=j; for(i=1;i<=a.length;i++){ c=[i]; x=i; for(j=1;j<=b.length;j++){ c[j]=Math.min(p[j]+1,c[j-1]+1,p[j-1]+(a[i-1]===b[j-1]?0:1)); if(pp&&a[i-1]===b[j-2]&&a[i-2]===b[j-1]) c[j]=Math.min(c[j],pp[j-2]+1); if(c[j]<x) x=c[j]; } if(x>m) return 9; pp=p; p=c; } return p[b.length]; }
/* Tippfehler: ähnlichstes Wort aus Titeln und Fachbegriffen */
function guess(T){
  if(!WORDS||WORDS.n!==L.length){ var w={}; L.forEach(function(e){ if(e.g!=="w") (e.n+(e.g==="v"?e.m:"")).split(" ").forEach(function(x){ if(x.length>3) w[x]=(w[x]||0)+1; }); }); WORDS={n:L.length,w:w}; }
  var hit=false, r=T.map(function(t){ if(t.length<4||WORDS.w[t]) return t; var best=t,bd=t.length<7?1:2,bn=0; Object.keys(WORDS.w).forEach(function(x){ var d=dist(t,x,bd); if(d<bd||(d===bd&&WORDS.w[x]>bn)){ bd=d; bn=WORDS.w[x]; best=x; } }); if(best!==t) hit=true; return best; });
  return hit?r.join(" "):"";
}
function mark(t,T){ var s=String(t), low=s.toLowerCase(), o="", i=0, a=[]; T.forEach(function(q){ var p=low.indexOf(q); if(q.length>1&&p>-1) a.push([p,p+q.length]); }); a.sort(function(x,y){ return x[0]-y[0]; }).forEach(function(r){ if(r[0]<i) return; o+=esc(s.slice(i,r[0]))+"<mark>"+esc(s.slice(r[0],r[1]))+"</mark>"; i=r[1]; }); return o+esc(s.slice(i)); }
function href(u){ return /^https?:/.test(u)?u:BASE+u; }
var GK='<svg viewBox="0 0 24 24" aria-hidden="true" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round"><path d="M9 5H7a2 2 0 0 0-2 2v12a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2V7a2 2 0 0 0-2-2h-2"/><rect x="9" y="3" width="6" height="4" rx="2"/><path d="M9 14l2 2 4-4"/></svg>';
function row(e,T){
  var x=/^https?:/.test(e.u), d=e.d+(e.lf?" · "+e.lf.join(", "):"")+(e.c?" · Begriff kommt in den Übungsfragen vor":"");
  return '<li><a class="gwsR" href="'+esc(href(e.u))+'"'+(x?' target="_blank" rel="noopener"':'')+(e.b?' data-b="'+esc(e.b)+'" data-f="'+esc(e.f)+'"':'')+'><b>'+mark(e.t,T)+(x?' <i aria-hidden="true">↗</i>':'')+'</b>'+(d?'<span>'+mark(d,T)+'</span>':'')+'</a>'+(e.q?'<a class="gwsQ" href="'+esc(href("quiz/#"+e.q))+'" title="Punkte-Quiz zum Thema" aria-label="Punkte-Quiz: '+esc(e.t)+'">'+GK+'</a>':'')+'</li>';
}
var BACK='<button type="button" data-az>← Suchmenü</button>';
function duck(q){ return '<a class="gwsB" href="https://duck.ai/?q='+encodeURIComponent('Erkläre den Begriff "'+q+'" kurz und verständlich auf dem Sprachniveau A2–B1. Gib die Erklärung zuerst auf Englisch (English) und danach auf Deutsch.')+'" target="_blank" rel="noopener">Duck.ai fragen ↗</a>'; }
function chips(a){ return '<div class="gwsC">'+a.map(function(t){ return '<button type="button" data-t="'+esc(t)+'">'+esc(t)+'</button>'; }).join("")+'</div>'; }
/* Startansicht = Suchmenü: Sprungleiste (Bereiche, Buchstaben), dann alle Bereiche und die Begriffe A–Z */
function terms(m){
  var a=(m[3]||[]).slice(), seen={}, b=[]; a.forEach(function(t){ seen[t]=1; });
  if(m[4]){ L.forEach(function(e){ if(e.g===m[4]&&e.u.indexOf(m[5])===0&&!seen[e.t]){ seen[e.t]=1; b.push(e.t); } }); b.sort(function(x,y){ return x.localeCompare(y,"en",{sensitivity:"base",numeric:true}); }); }
  return a.concat(b);
}
function area(m,a){ var cut=a.length>CAP+20&&!full[m[0]]; return '<h3 tabindex="-1">'+esc(m[2])+' <small>'+a.length+'</small></h3>'+chips(cut?a.slice(0,CAP):a)+(cut?'<button type="button" class="gwsM" data-all="'+m[0]+'">Alle '+a.length+' zeigen</button>':''); }
function start(){
  if(AZ.length&&out.querySelector(".gwsA")) return;
  var g={}, k=[], J=[], h="", n=AZ.length; AZ.forEach(function(t){ var c=norm(t).charAt(0).toUpperCase(); if(/\d/.test(c)) c="0–9"; if(!g[c]){ g[c]=[]; k.push(c); } g[c].push(t); });
  if(k.length) (MENU.length?MENU:[["az"]]).forEach(function(m){
    if(m[0]==="az"){ J.push(["az","A–Z"]); h+='<section class="gwsA gwsK" data-s="az"><h3 tabindex="-1">Begriffe A–Z <small>'+AZ.length+'</small></h3></section>'+k.map(function(c){ return '<section class="gwsA" data-s="'+c+'"><h3 tabindex="-1">'+c+'</h3>'+chips(g[c])+'</section>'; }).join(""); return; }
    var a=terms(m); if(!a.length) return; n+=a.length; J.push([m[0],m[1]]); h+='<section class="gwsA gwsK" data-s="'+m[0]+'">'+area(m,a)+'</section>';
  });
  bar.innerHTML=k.length?'<div class="gwsS"><div class="gwsJ" role="group" aria-label="Zum Bereich springen">'+J.map(function(j){ return '<button type="button" data-l="'+j[0]+'">'+esc(j[1])+'</button>'; }).join("")+'</div><div class="gwsL" role="group" aria-label="Zum Buchstaben springen">'+k.map(function(c){ return '<button type="button" data-l="'+c+'" aria-label="Begriffe mit '+c+'">'+c+'</button>'; }).join("")+'</div></div>':"";
  out.setAttribute("aria-live","off");
  out.innerHTML=k.length?'<p class="gwsH">Wähle einen Begriff oder gib selbst einen ein, auf Englisch oder Deutsch. Hier stehen <b>'+n.toLocaleString("de-DE")+'</b> Suchbegriffe aus dem ganzen Gateway: nach Bereichen und von A bis Z.</p>'+h:'<p class="gwsH">Gib einen Begriff ein, auf Englisch oder Deutsch.</p>'+(st.a===1?'<p class="gwsH">Suchbegriffe werden geladen …</p>':'')+'<section>'+chips(TIPS)+'</section>';
  out.scrollTop=azTop;
}
function run(){
  if(!dlg||!dlg.open) return;
  var raw=inp.value.trim(), q=norm(raw), T=q.split(" ").filter(Boolean), r, n=0, h="", fix="";
  if(!q){ start(); return; }
  out.setAttribute("aria-live","polite"); bar.innerHTML=BACK;
  if(st.err&&st.a!==2){ out.innerHTML='<p class="gwsH">Die Suche konnte nicht geladen werden. Prüfe deine Internetverbindung.</p><div class="gwsC"><button type="button" data-again>Nochmal versuchen</button></div>'; return; }
  if(st.a!==2||st.b===1){ if(st.a!==2){ out.innerHTML='<p class="gwsH">Suche wird geladen …</p>'; return; } }
  r=find(q,T);
  if(!Object.keys(r).length&&T.length>1){ var U=T.filter(function(t){ return STOP.indexOf(" "+t+" ")<0; }); if(U.length&&U.length<T.length){ var z0=find(U.join(" "),U); if(Object.keys(z0).length){ T=U; r=z0; } } }
  if(!Object.keys(r).length&&st.b!==1){ fix=guess(T); if(fix){ T=fix.split(" "); r=find(fix,T); } }
  if(!Object.keys(r).length&&T.length>1){ var K=T.filter(function(t){ return t.length>3; }); K.forEach(function(t){ var z=find(t,[t]); Object.keys(z).forEach(function(g){ r[g]=(r[g]||[]).concat(z[g].filter(function(e){ return (r[g]||[]).indexOf(e)<0; }).slice(0,20)); }); }); T=K; if(Object.keys(r).length) h+='<p class="gwsH">Kein Treffer für alle Wörter zusammen. Das passt zu einzelnen Wörtern:</p>'; }
  var G=GR.filter(function(g){ return r[g[0]]; }); G.forEach(function(g){ n+=r[g[0]].length; });
  if(!n){ out.innerHTML='<p class="gwsH">Nichts gefunden für „'+esc(raw)+'“. Versuche ein anderes Wort oder den englischen Fachbegriff.</p><div class="gwsC">'+duck(raw)+'</div>'; return; }
  if(fix) h='<p class="gwsH">Meintest du <b>'+esc(fix)+'</b>?</p>';
  if(only&&!r[only]) only="";
  if(G.length>1) bar.innerHTML=BACK+'<button type="button" data-g="" aria-pressed="'+!only+'">Alles <small>'+n+'</small></button>'+G.map(function(g){ return '<button type="button" data-g="'+g[0]+'" aria-pressed="'+(only===g[0])+'">'+esc(g[1])+' <small>'+r[g[0]].length+'</small></button>'; }).join("");
  /* genaue Titeltreffer nach oben: Gruppe mit dem besten Treffer zuerst, sonst feste Reihenfolge */
  G.sort(function(a,b){ var x=r[a[0]][0].s>=100?0:1,y=r[b[0]][0].s>=100?0:1; return x-y||GR.indexOf(a)-GR.indexOf(b); });
  G.forEach(function(g){ if(only&&only!==g[0]) return; var a=r[g[0]], m=more[g[0]]||(only?30:g[2]); h+='<section><h3>'+esc(g[1])+'</h3><ul>'+a.slice(0,m).map(function(e){ return row(e,T); }).join("")+'</ul>'+(a.length>m?'<button type="button" class="gwsM" data-m="'+g[0]+'">'+Math.min(30,a.length-m)+' weitere zeigen (von '+a.length+')</button>':'')+'</section>'; });
  out.innerHTML=h+'<div class="gwsC">'+duck(raw)+'</div>';
}
function build(){
  dlg=D.createElement("dialog"); dlg.className="gwsD"; dlg.lang="de"; dlg.setAttribute("aria-label","Im Gateway suchen");
  dlg.innerHTML='<div class="gwsT"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.2" stroke-linecap="round" aria-hidden="true"><circle cx="11" cy="11" r="7"/><path d="M20 20l-3.8-3.8"/></svg><input type="search" placeholder="Im Gateway suchen, z. B. firewall" aria-label="Im Gateway suchen" autocomplete="off" autocapitalize="off" spellcheck="false" enterkeyhint="search"><button type="button" class="gwsX" aria-label="Suche schließen">×</button></div><div class="gwsG" role="group" aria-label="Treffer eingrenzen"></div><div class="gwsO" tabindex="-1" aria-live="polite"></div>';
  D.body.appendChild(dlg); inp=dlg.querySelector("input"); out=dlg.querySelector(".gwsO"); bar=dlg.querySelector(".gwsG");
  inp.addEventListener("input",function(){ only=""; more={}; clearTimeout(tm); tm=setTimeout(function(){ run(); if(inp.value.trim()) out.scrollTop=0; },90); });
  ["keydown","keyup","keypress"].forEach(function(n){ dlg.addEventListener(n,function(e){ e.stopPropagation(); if(n!=="keydown") return;
    var A=[].slice.call(out.querySelectorAll(".gwsR")), i=A.indexOf(D.activeElement);
    if(e.key==="Enter"&&e.target===inp){ e.preventDefault(); clearTimeout(tm); run(); A=out.querySelectorAll(".gwsR"); if(A[0]) A[0].click(); }
    else if(e.key==="ArrowDown"&&A.length){ e.preventDefault(); A[Math.min(A.length-1,i+1)].focus(); }
    else if(e.key==="ArrowUp"&&i>-1){ e.preventDefault(); if(i) A[i-1].focus(); else inp.focus(); }
    else if((e.ctrlKey||e.metaKey)&&e.key.toLowerCase()==="k"){ e.preventDefault(); inp.select(); } }); });
  dlg.addEventListener("click",function(e){
    if(e.target===dlg||e.target.closest(".gwsX")){ dlg.close(); return; }
    var b=e.target.closest("button"), a=e.target.closest("a.gwsR");
    if(b){ if(b.dataset.t){ azTop=out.scrollTop; only=""; more={}; inp.value=b.dataset.t; run(); out.scrollTop=0; if(TOUCH) out.focus(); else inp.focus(); }
      else if("az" in b.dataset){ clearTimeout(tm); inp.value=""; only=""; more={}; run(); if(TOUCH) out.focus(); else inp.focus(); }
      else if(b.dataset.l){ var S=out.querySelector('[data-s="'+b.dataset.l+'"]'); out.scrollTop+=S.getBoundingClientRect().top-out.getBoundingClientRect().top; S.firstChild.focus({preventScroll:true}); } else if(b.dataset.all){ var M=MENU.filter(function(m){ return m[0]===b.dataset.all; })[0], Q=b.closest("section"); if(M&&Q){ full[M[0]]=1; Q.innerHTML=area(M,terms(M)); Q.firstChild.focus({preventScroll:true}); } } else if(b.dataset.g!=null){ only=b.dataset.g; more={}; run(); out.scrollTop=0; var p=bar.querySelector('[data-g="'+only+'"]'); if(p) p.focus(); } else if(b.dataset.m){ var g=b.dataset.m, k=out.querySelectorAll(".gwsR").length; more[g]=(more[g]||(only?30:GR.filter(function(x){ return x[0]===g; })[0][2]))+30; run(); } else if("again" in b.dataset){ load(); run(); } return; }
    if(!a||a.target==="_blank") return;
    try{ if(a.dataset.b) sessionStorage.setItem(KEY,JSON.stringify({b:a.dataset.b,f:a.dataset.f,x:Date.now()})); else sessionStorage.removeItem(KEY); }catch(x){}
    if(e.ctrlKey||e.metaKey||e.shiftKey) return;
    dlg.close(); if(a.href.split("#")[0]===location.href.split("#")[0].split("?")[0]) setTimeout(fill,60);
  });
  dlg.addEventListener("close",function(){ if(tab) tab.setAttribute("aria-expanded","false"); });
}
function open(q){ if(!dlg) build(); if(!dlg.showModal) return; load(); if(!dlg.open) dlg.showModal(); if(tab) tab.setAttribute("aria-expanded","true"); if(typeof q==="string") inp.value=q; if(TOUCH&&!inp.value) out.focus(); else { inp.focus(); inp.select(); } run(); }
/* auf der Zielseite: Begriff in das Suchfeld der Seite eintragen, sobald es da ist */
function fill(){
  var j; try{ j=JSON.parse(sessionStorage.getItem(KEY)||"null"); sessionStorage.removeItem(KEY); }catch(e){} if(!j||Date.now()-j.x>20000) return;
  var n=0, iv=setInterval(function(){ var e=D.getElementById(j.b); if(++n>100){ clearInterval(iv); return; } if(!e||!e.offsetParent) return; clearInterval(iv);
    e.value=j.f; e.dispatchEvent(new Event("input",{bubbles:true})); setTimeout(function(){ var y=e.getBoundingClientRect().top+window.pageYOffset-110; window.scrollTo(0,Math.max(0,y)); },80); },100);
}
var css=D.createElement("style"); css.dataset.nt="1"; css.textContent=
"nav .gwsTab{order:9}@media(max-width:720px){:is(nav.site,nav.gnav) .gameTab{right:max(16px,env(safe-area-inset-right))!important}.gws2 :is(nav.site,nav.gnav) .gameTab:not(.gwsTab){right:calc(max(16px,env(safe-area-inset-right)) + 52px)!important}nav.gnav .brand,nav.site .brand{padding-right:60px!important}.gws2 nav.gnav .brand,.gws2 nav.site .brand{padding-right:112px!important}}@media(max-width:385px){.gws2 nav.gnav .brand,.gws2 nav.site .brand{white-space:normal!important;line-height:1.2!important}.gws2 nav.gnav .brand span,.gws2 nav.site .brand span{display:block}}"+
"@media(min-width:721px) and (max-width:1190px){:is(nav.site,nav.gnav) :is(.in,.wrap){position:relative;gap:4px 12px!important}:is(nav.site,nav.gnav) .gameTab.gameTab{position:absolute;top:0;right:24px;margin:0}.gws2 :is(nav.site,nav.gnav) .gameTab.gameTab:not(.gwsTab){right:76px}}"+
/* 721-1040: Menue in der zweiten Zeile, darueber: alles in einer Zeile, Platz fuer einen Reiter (Popcorn; die Lupe steht seit 31.12.2026 in der Adressleiste, die Farbwahl oben auf der Seite). Mit gws2 zwei Reiter. */
"@media(min-width:721px) and (max-width:1040px){:is(nav.site,nav.gnav) :is(.in,.wrap){flex-wrap:wrap!important;padding-top:4px!important;padding-bottom:4px!important;padding-right:24px!important}:is(nav.site,nav.gnav) .brand{flex:1 0 100%;min-height:40px;display:flex;align-items:center;gap:.28em}:is(nav.site,nav.gnav) ul{margin-left:0!important}:is(nav.site,nav.gnav) .gameTab.gameTab{height:42px!important;border-radius:0 0 18px 18px!important}:is(nav.site,nav.gnav) .gameTab.gameTab svg{margin-top:0!important}}"+
"@media(min-width:1041px) and (max-width:1190px){:is(nav.site,nav.gnav) :is(.in,.wrap){flex-wrap:nowrap!important;padding-right:86px!important;min-height:69px!important}.gws2 :is(nav.site,nav.gnav) :is(.in,.wrap){padding-right:138px!important}}"+
"@media(min-width:1191px){:is(nav.site,nav.gnav) :is(.in,.wrap){flex-wrap:nowrap!important}:is(nav.site,nav.gnav) .gameTab.gameTab{margin-left:-10px}:is(nav.site,nav.gnav) ul a.nl{padding-left:13px!important}:is(nav.site,nav.gnav) ul>li>a.nl{padding-right:13px!important}}"+
".gwsD{--a:var(--gwa,#00B2CA);position:fixed;inset:0;width:min(760px,100vw);max-width:100vw;height:min(82vh,860px);max-height:100dvh;margin:7vh auto auto;padding:0;border:1px solid var(--a);border-radius:18px;background:#0A0F14;color:#E8F0F5;color-scheme:dark;font:400 16px/1.45 Outfit,system-ui,sans-serif;letter-spacing:normal;text-align:left;overflow:hidden;box-shadow:0 30px 80px #000c}.gwsD[open]{display:flex;flex-direction:column}.gwsD::backdrop{background:rgba(3,7,11,.72)}.gwsD *{box-sizing:border-box}"+
".gwsT{display:flex;align-items:center;gap:12px;padding:12px 12px 12px 18px;border-bottom:1px solid #243443;flex:none}.gwsT svg{width:24px;height:24px;flex:none;color:var(--a)}.gwsD input{flex:1;min-width:0;height:48px;margin:0;padding:0;border:0;outline:0;background:none;color:#fff;font:500 20px/1.2 Outfit,system-ui,sans-serif;box-shadow:none;-webkit-appearance:none;appearance:none}.gwsD input::placeholder{color:#8298a8}.gwsD input::-webkit-search-cancel-button{display:none}"+
".gwsD button{margin:0;font-family:inherit;letter-spacing:normal;text-transform:none;cursor:pointer;box-shadow:none}.gwsX{width:44px;height:44px;border:0;border-radius:50%;background:none;color:#b9c9d4;font-size:30px;line-height:1}.gwsX:hover{background:#17232F;color:#fff}"+
".gwsG{display:flex;gap:8px;flex:none;overflow-x:auto;padding:10px 18px;scrollbar-width:thin}.gwsG:empty{display:none}.gwsG button,.gwsC button,.gwsB,.gwsM{flex:none;display:inline-flex;align-items:center;gap:6px;min-height:40px;padding:0 14px;border:1px solid #33485a;border-radius:999px;background:#111923;color:#E8F0F5;font-size:15px;font-weight:500;white-space:nowrap;text-decoration:none}.gwsD :is(.gwsG button,.gwsC button,.gwsB,.gwsM):hover{border-color:var(--a)}.gwsG small{font-size:13px;color:#93A8B8}.gwsG [aria-pressed=true]{background:var(--a);border-color:var(--a);color:#031E24;font-weight:600}.gwsG [aria-pressed=true] small{color:inherit}"+
".gwsS{flex:1 1 100%;min-width:0;display:grid;gap:8px}.gwsJ{display:flex;gap:6px;min-width:0;overflow-x:auto;scrollbar-width:thin;padding-bottom:2px}.gwsD .gwsJ button{min-height:36px;padding:0 12px;border-color:var(--a)}.gwsK{margin-top:22px!important;padding-top:14px;border-top:1px solid #243443}.gwsD .gwsK>h3{font-size:19px;color:#fff}.gwsD h3 small{font-size:13px;font-weight:500;color:#93A8B8}.gwsD .gwsA .gwsC button{max-width:100%;padding:7px 14px;white-space:normal;text-align:left;line-height:1.25}@media(max-width:720px){.gwsL{flex-wrap:nowrap!important;overflow-x:auto;scrollbar-width:thin;padding-bottom:2px}.gwsD .gwsL button{flex:none}}"+
".gwsL{display:flex;flex-wrap:wrap;gap:4px;width:100%}.gwsD .gwsL button{justify-content:center;min-width:36px;min-height:36px;padding:0 6px;border-radius:9px}.gwsA .gwsC{margin-top:4px}.gwsD .gwsO:focus,.gwsD h3:focus{outline:0}"+
".gwsO{flex:1;overflow-y:auto;overscroll-behavior:contain;padding:4px 18px 22px}.gwsO section{margin:14px 0 0}.gwsD h3{margin:0 0 4px;padding:0;border:0;background:none;font:600 16px/1.4 Outfit,system-ui,sans-serif;color:var(--a);letter-spacing:normal;text-transform:none}.gwsO ul{margin:0;padding:0;list-style:none}.gwsO li{display:flex;align-items:center;gap:8px;margin:0;border-top:1px solid #1b2936}"+
".gwsR{flex:1;min-width:0;display:block;margin:0 -10px;padding:9px 10px;border-radius:10px;color:#E8F0F5;text-decoration:none}.gwsR:hover,.gwsR:focus{background:#17232F}.gwsR b{display:block;font-weight:600;font-size:17px;overflow-wrap:anywhere}.gwsR b i{font-style:normal;color:#93A8B8;font-weight:400}.gwsR span{display:block;font-size:15px;color:#a5b7c4;overflow-wrap:anywhere}.gwsD mark{background:none;color:var(--a)}.gwsQ{flex:none;display:flex;align-items:center;justify-content:center;width:44px;height:44px;border-radius:50%;color:var(--a)}.gwsQ:hover{background:#17232F}.gwsQ svg{width:24px;height:24px}"+
".gwsM{margin:8px 0 0!important}.gwsH{margin:16px 0 12px;color:#b9c9d4;font-size:16px}.gwsH b{color:#fff}.gwsC{display:flex;flex-wrap:wrap;gap:8px;margin:16px 0 0}.gwsD :focus-visible{outline:2px solid #fff;outline-offset:-2px}.gwsD input:focus-visible{outline:0}@media(max-width:720px){.gwsD{height:100dvh;margin:0;border:0;border-radius:0}.gwsT{padding-left:14px}.gwsO,.gwsG{padding-left:16px;padding-right:16px}}@media print{.gwsD,.gwsTab{display:none!important}}";
D.head.appendChild(css);
function init(){
  var g=D.querySelector("nav.site .in,nav.gnav .in")||D.querySelector("nav .gameTab"); g=D.querySelector("nav .gameTab"); if(INBAR&&D.querySelector("nav.site,nav.gnav")){ fill(); return; } if(!g||D.querySelector(".gwsTab")) return;
  D.documentElement.classList.add("gws2");
  var c=g; tab=D.createElement("button"); tab.type="button"; tab.className="gameTab gwsTab"; tab.title="Suche (Strg+K)"; tab.setAttribute("aria-label","Im Gateway suchen"); tab.setAttribute("aria-haspopup","dialog"); tab.setAttribute("aria-expanded","false");
  tab.innerHTML='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2.1" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="11" cy="11" r="6.5"/><path d="M20 20l-4.2-4.2"/></svg>';
  c.parentNode.insertBefore(tab,c.nextSibling); tab.addEventListener("click",function(){ open(); });
  fill();
}
D.addEventListener("keydown",function(e){ if((e.ctrlKey||e.metaKey)&&!e.altKey&&!e.shiftKey&&String(e.key).toLowerCase()==="k"&&!D.fullscreenElement){ e.preventDefault(); open(); } });
function later(){ setTimeout(init,0); }
if(D.readyState==="loading") D.addEventListener("DOMContentLoaded",later); else later();
window.GWSuche={open:open};
/* Schneller laden: sw.js behält geladene Dateien auf dem Gerät (Erklärung dort). OFF=true schaltet es auf allen Geräten wieder ab.
   NEXT = was als Nächstes gebraucht wird. Es wird erst geladen, wenn die offene Seite fertig ist, und nicht im Datensparmodus oder bei langsamer Verbindung. */
var OFF=false, NEXT=["gateway/","gateway/lazy.js","gateway/sofa.js","merke.js","melden.js","geloest.js","wuerfel.js","zufallsquiz.js","reiter.js","rangliste.js","weiter.js","gateway/progress.js","gateway/pagethemes.js","gateway/cyberlib.js","gateway/gameclose.js","gateway/topics.json"];
var SW=navigator.serviceWorker, NET=navigator.connection||{}, SLOW=!!NET.saveData||/2g|3g/.test(NET.effectiveType||"");
function warm(list){ if(SW&&!OFF&&list.length) SW.ready.then(function(r){ if(r.active) r.active.postMessage({warm:list}); }); }
function speed(){
  if(!SW||!/^https?:$/.test(location.protocol)) return;
  if(OFF){ SW.getRegistration(BASE).then(function(r){ if(r&&r.active&&r.scope===BASE) r.active.postMessage({off:true}); }); return; }
  SW.register(BASE+"sw.js",{scope:BASE}).then(function(){
    var own=[location.href.split(/[?#]/)[0]].concat(performance.getEntriesByType("resource").map(function(e){ return e.name; })).filter(function(u){ return u.indexOf(BASE)===0&&!/\/sw\.js|voice-edit\.json/.test(u); });
    warm(own.concat(SLOW?[]:NEXT.map(function(u){ return BASE+u; }),!SLOW&&window.GWLazy&&GWLazy.next?GWLazy.next():[]));
  }).catch(function(){});
  /* Maus auf einem Link zu einem anderen Teil des Gateways: die Seite schon holen */
  var t=0, seen={};
  D.addEventListener("pointerover",function(e){ clearTimeout(t); if(e.pointerType!=="mouse"||SLOW) return; var a=e.target&&e.target.closest&&e.target.closest("a[href]"); if(!a||a.href.indexOf(BASE)!==0) return; var u=a.href.split(/[?#]/)[0]; if(u===location.href.split(/[?#]/)[0]||!/\/$/.test(u)||seen[u]) return; t=setTimeout(function(){ seen[u]=1; warm([u]); },90); },{passive:true});
}
function quiet(f){ setTimeout(function(){ if(window.requestIdleCallback) requestIdleCallback(f,{timeout:4000}); else f(); },1500); }
if(D.readyState==="complete") quiet(speed); else window.addEventListener("load",function(){ quiet(speed); });
/* Ein gemeinsamer Duck.ai-Tab (27.12.2026): Jeder Klick auf einen Duck.ai-Link, auf jeder Seite, öffnet denselben zweiten Tab. Nur hier geregelt, die Links selbst bleiben, wie sie sind.
   Geht nur ohne "noopener" (sonst findet der Browser den Tab nicht wieder); referrerpolicy hält die Herkunft trotzdem geheim. Strg-/Mittelklick öffnet weiter einen eigenen Tab. */
window.addEventListener("click",function(e){
  var a=e.target&&e.target.closest&&e.target.closest("a"), u=a&&(a.getAttribute("href")||a.getAttribute("xlink:href"));
  if(!u||!/^https:\/\/(www\.)?duck\.ai(?![^\/?#])/i.test(u)) return;
  a.setAttribute("target","gw-duckai"); a.setAttribute("rel","opener"); a.setAttribute("referrerpolicy","no-referrer");
},true);
/* Adress- und Suchleiste unter dem Menü jeder Seite (adressleiste.js) */
try{ var al=D.createElement("script"); al.src=BASE+"adressleiste.js"; al.async=false; D.head.appendChild(al); }catch(e){}
/* Kompakter Kopf: Lupe und „Gateways“ neben dem Namen im Menü, auf jeder Seite außer der Startseite (dort fest im Text). Website, Lebenslauf, LinkedIn nur auf der Startseite; „Farben“ am Reiter unten. kopfzeile.js entsteht mit tools/build_kopfzeile.py */
/* (geladen weiter oben mit soon(), damit die Knöpfe im ersten Bild stehen) */
/* Mini-Player entfernt (Wunsch von Kip, 1.1.2027): miniplayer.js gibt es nicht mehr. Was er im Browser gemerkt hatte, wird gelöscht. */
try{ localStorage.removeItem("gwMini1"); sessionStorage.removeItem("gwMiniNow"); sessionStorage.removeItem("gwMiniBack"); }catch(e){}
/* Punkte auf jeder Seite: Zeile „Fragen zu dieser Seite: x gelöst, y offen“ mit Knopf zum Punktesammeln unter der Kopfzeile (seitenpunkte.js, Daten in punkte/) */
try{ var sp=D.createElement("script"); sp.src=BASE+"seitenpunkte.js"; sp.async=false; D.head.appendChild(sp); }catch(e){}
/* Zufallsseite: Reiter mit Misch-Symbol neben dem Popcorn-Reiter im Menü jeder Seite (zufall.js) */
/* (geladen weiter oben mit soon()) */
/* „Fehler melden“ im Fuß jeder Seite */
try{ var ml=D.createElement("script"); ml.src=BASE+"melden.js"; ml.defer=true; D.head.appendChild(ml); }catch(e){}
/* Weiter-Buzzer für die nächste Frage in allen Spielen und Quizzen (weiter.js) */
try{ var wt=D.createElement("script"); wt.src=BASE+"weiter.js"; wt.async=false; D.head.appendChild(wt); }catch(e){}
/* Leiste rechts in der Mitte: Timer, Rangliste, Farben, Zufallsquiz (reiter.js) */
try{ var re=D.createElement("script"); re.src=BASE+"reiter.js"; re.async=false; D.head.appendChild(re); }catch(e){}
/* Zufallsquiz: Würfel-Reiter rechts auf jeder Seite (zufallsquiz.js) */
try{ var zq=D.createElement("script"); zq.src=BASE+"zufallsquiz.js"; zq.async=false; D.head.appendChild(zq); }catch(e){}
/* Rangliste: früh laden, damit kein gespeicherter Punktestand verpasst wird */
try{ var rl=D.createElement("script"); rl.src=BASE+"rangliste.js"; rl.async=false; D.head.appendChild(rl); }catch(e){}
/* Voice editor of the owner (editor.js): only where he set it up, or with ?trainer in the address. Students never load it. */
try{ if(/[?&]trainer\b/.test(location.search)||localStorage.getItem("gwEdVault")){ var ed=D.createElement("script"); ed.src=BASE+"editor.js"; D.head.appendChild(ed);
  /* Quick blog tool of the owner (blog/quick.js): the "Blog" button above the microphone, same condition, on every page */
  var bq=D.createElement("script"); bq.src=BASE+"blog/quick.js"; D.head.appendChild(bq); } }catch(e){}
})();
