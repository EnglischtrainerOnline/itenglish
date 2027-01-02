/* Rangliste für das ganze Gateway (29.12.2026): freiwillig mitmachen, Punkte aus allen Werkzeugen sammeln. Eine Datei für alle Teile, geladen von suche.js.
   Ein- und ausschalten: Adresse der Web-App in SERVER eintragen (Anleitung: tools/rangliste/README.md). Solange sie leer ist, sieht und merkt niemand etwas.
   Woher die Punkte kommen: Jedes Werkzeug speichert seinen Stand schon selbst im Browser. T beschreibt je Schlüssel, wie viele Ranglistenpunkte in einem Stand stecken;
   beim Speichern zählt der Zuwachs. Neues Werkzeug: eine Zeile in T und ein Name in NAME. Spiele ohne eigenen Gesamtstand rufen GWRang.game(...) auf (Spielhalle, Labyrinth, Basketball, Karten, Quizshows).
   Maß: ungefähr 10 Punkte je richtiger Antwort, höchstens CAP je Spielrunde, damit Lernen mehr zählt als Ballern. Der Server begrenzt zusätzlich den Tag.
   Speicher: gwRang1 {n Name, k Schlüssel} (reist im Fortschritts-Code mit), gwRang2 {o Besitzer, d Gerät, c gesammelt, s gesendet, t je Werkzeug, b beste Runde je Spiel, r noch zu senden},
   gwRangT letzte Rangliste, gwRangS {see: Rangliste laden erlaubt, ask: Einladung schon gezeigt, hall: Begrüßung in der Spielhalle schon gezeigt, no: abgelehnt, nie wieder fragen}. Nichts geht an den Server, bevor jemand mitmacht oder die Rangliste öffnet.
   Für andere Dateien: window.GWRang, Ereignis "gwrang" bei neuem Stand. Ehrenhalle: tech-arcade/halle.js. Alle Klassen beginnen mit "rl-". */
(function(){
"use strict";
var SERVER="https://script.google.com/macros/s/AKfycbxXbIicKzoYvxcUTsKMvrxPA596IlQgZlABRNu30Th-A5BFxDU0Qa5CndVz3Q2kgg4x/exec";
var URL0=window.GWRANG_TEST||SERVER;
if(window.GWRang||!URL0) return;
var D=document, BASE=D.currentScript.src.replace(/rangliste\.js.*$/,""), CAP=150, PRE=500, GAP=window.GWRANG_TEST?12e3:60e3;   /* GAP: höchstens einmal je Minute senden, sonst staut es sich, wenn eine ganze Klasse spielt */

/* ---------- Punkte ---------- */
function ob(o){ return o&&typeof o==="object"?o:{}; }
function add(o,f){ var n=0; o=ob(o); Object.keys(o).forEach(function(k){ n+=+f(o[k])||0; }); return n; }
function xp(o){ return (+o.xp||0)/10; }
function pp(o){ return +o.p||0; }
var T={
  vqProg1:["vq",xp],sqProg1:["sq",xp],rqProg1:["rq",xp],hqProg1:["hq",xp],pqProg1:["pq",xp],lqProg1:["lq",xp],scProg1:["sc",xp],tnProg1:["tn",xp],tbProg1:["tb",xp],wsProg1:["ws",xp],
  gxProg1:["gx",function(o){ return (+o.np||0)*10; }],   /* np = Begriffe, die zum ersten Mal richtig eingesetzt wurden (geloest.js) */
  fhProg1:["fh",function(o){ return add(o.ok,function(){ return 10; }); }],   /* je erkanntem Fehler einmal; kein Rundenbonus mehr, sonst gäbe Wiederholen Punkte */
  ttProg1:["tt",function(o){ var n=ob(o.n); return ((+n.words||0)+(+n.gaps||0))*8; }],
  dlProg1:["dl",function(o){ return add(o,function(x){ return (+ob(x).s||0)*25; }); }],
  stStat1:["st",function(o){ return add(o,function(x){ return Array.isArray(x)?(+x[1]||0)*10:0; }); }],
  hoProg1:["ho",function(o){ return add(o.b,function(x){ return x/2; }); }],
  plProg1:["pl",function(o){ return add(o.t,function(x){ return x*30; })+add(o.d,function(x){ return x*10; }); }],
  tmProg1:["tm",function(o){ return add(o.d,function(){ return 10; }); }],
  pxProg1:["px",function(o){ return (+o.np||0)*10; }],   /* np = zum ersten Mal richtig beantwortete Fragen (geloest.js): jede Frage zählt nur einmal */
  pxText1:["et",function(o){ return add(o.q,function(x){ return x%10*25; }); }],
  kuProg1:["ku",function(o){ return add(o.c,function(c){ c=ob(c); return add(c.a,function(a){ return Object.keys(ob(a)).length*3; })+(Array.isArray(c.q)?(+c.q[0]||0)*10:0); }); }],
  blogProg1:["bl",function(o){ return add(o.q,function(x){ return x*10; })+add(o.g,function(x){ return x*10; })+add(o.s,function(x){ return x*10; })+add(o.v,function(x){ return x*5; }); }],   /* wie PT in blog/punkte.js */
  qgProg1:["qg",function(o){ return +o.p||0; }],   /* Quiz (quiz/quiz.js): p = alle gesammelten Punkte */
  /* seit 31.12.2026 auch mit Punkten: p = gesammelte Punkte, jede Aufgabe zählt einmal (geloest.js). gr, rm, zt, mp, pg spielen das Quiz in einem Fenster (gateway/quizbox.js);
     em = Übungen im E-Mail-Trainer; fp = selbst geprüfte Rechen- und Auswahlaufgaben der Fallprüfung. Selbst bewertete Antworten zählen weiterhin nicht. */
  grProg1:["gr",pp],rmProg1:["rm",pp],koProg1:["ko",pp],kiProg1:["ki",pp],lrProg1:["lr",pp],emProg1:["em",pp],ztProg1:["zt",pp],fpProg1:["fp",pp],mpProg1:["mp",pp],pgProg1:["pg",pp],
  akProg1:["ak",pp],   /* Aktivitäts-Punkte (GWAkt in geloest.js): Tagesschritte, erstellte Lernhilfen, geöffnetes Lernmaterial … */
  /* Einstufungstest: Der Test zeigt immer alle 100 Fragen, Punkte gibt es aber nur für eine Verbesserung gegenüber dem besten bisherigen Ergebnis (gwRang2.m) */
  tsRes1:["ts",null,function(a,b){ if(b.ts===a.ts) return 0; var l=led(), tot=+b.tot||0, old=l.m!=null?+l.m||0:+a.tot||0; if(tot<=old){ if(l.m==null){ l.m=old; put("gwRang2",l); } return 0; } l.m=tot; put("gwRang2",l); return (tot-old)*2; }]
};
var NAME={qg:"Quiz",vq:"Vokabelquiz",sq:"Satz-Check",rq:"Recherche-Quiz",hq:"Geschichtsquiz",pq:"Partikelverben",lq:"Verbindungswörter",sc:"Satzbau",tn:"Zeitformen",tb:"Tests",ws:"Arbeitsblätter",gx:"Lückentext",fh:"Häufige Fehler",tt:"Tipptrainer",dl:"Dialogtrainer",st:"Schreibtrainer",ho:"Hörtrainer",pl:"Praxislabor",tm:"Terminal",px:"Prüfungstrainer",et:"Englischtexte",ku:"Kurse",ts:"Einstufungstest",sh:"Spielhalle",qs:"Quizshows",ka:"IT-Karten",bl:"Blog",gr:"Grammatik",rm:"Redemittel",ko:"Kollokationen",ki:"Kino",lr:"Lesetrainer",em:"E-Mail-Trainer",zt:"Zeitentafel",fp:"Fallprüfung",mp:"Mündliche Prüfung",pg:"Prompt-Generator",ak:"Aktivitäten",so:"Sofa-Modus"};

/* ---------- Fantasienamen: nur aus diesen Listen, damit niemand seinen echten Namen zeigt. Dieselben Listen prüft der Server (Code.gs). ---------- */
var A="Bit Byte Cache Chip Cloud Code Cyber Daten Funk Giga Hyper Kabel Kernel Krypto Laser Logik Matrix Mega Modem Nano Neon Ping Pixel Plasma Proxy Quanten Retro Robo Router Script Server Signal Socket Switch Tera Token Turbo Vektor".split(" "), Z="Adler Biber Dachs Delfin Drache Einhorn Eule Falke Fuchs Gecko Greif Hai Igel Koala Kobold Komet Krake Lama Luchs Marder Ninja Orakel Otter Panda Phönix Pilot Pinguin Pirat Puma Rabe Ritter Robbe Tiger Titan Uhu Wal Wolf Yeti Zebra".split(" "), PICK=null;
function any(l){ return l[Math.floor(Math.random()*l.length)]; }
function dice(){ PICK={a:any(A),z:any(Z),n:""}; }
function pick(){ return PICK.a+PICK.z+PICK.n; }

/* ---------- Speicher ---------- */
var set0=Storage.prototype.setItem;
function get(k){ try{ return ob(JSON.parse(localStorage.getItem(k)||"null")); }catch(e){ return {}; } }
function put(k,v){ try{ set0.call(localStorage,k,JSON.stringify(v)); }catch(e){} }
function me(){ var m=get("gwRang1"); return typeof m.k==="string"&&typeof m.n==="string"?m:null; }
function rid(){ var s="",a=new Uint8Array(10); crypto.getRandomValues(a); a.forEach(function(x){ s+=(x%36).toString(36); }); return s; }
/* Konto dieses Geräts; kommt über den Fortschritts-Code ein anderer Name dazu, fängt das Gerät bei 0 an */
function led(){ var l=get("gwRang2"), m=me(), o=m?m.k.slice(0,8):""; if(!l.d||(l.o||"")!==o) l={o:o,d:rid(),c:0,s:0,t:{},b:{},r:{}}; ["t","b","r"].forEach(function(k){ l[k]=ob(l[k]); }); return l; }
function earn(tool,n,quiet){
  n=Math.round(n); if(!(n>0)||api.off) return; if(n>4000) n=4000;
  var l=led(); l.c+=n; l.t[tool]=(l.t[tool]||0)+n; put("gwRang2",l);
  if(me()){ if(!quiet) plus(n); later(); } else invite(l.c); fire();
}
Storage.prototype.setItem=function(k,v){
  var t=null, old; try{ if(this===localStorage&&!api.off&&Object.prototype.hasOwnProperty.call(T,k)){ t=T[k]; old=localStorage.getItem(k); } }catch(e){ t=null; }
  set0.apply(this,arguments);
  if(t&&old!==String(v)) setTimeout(function(){ try{ var a=ob(JSON.parse(old||"null")), b=ob(JSON.parse(v)); earn(t[0],t[2]?t[2](a,b):t[1](b)-t[1](a)); }catch(e){} },0);
};
/* Spielrunde zu Ende: tool, Ranglistenpunkte, dazu Spiel-ID und Spielpunkte für den Rekord */
function game(tool,n,id,score){
  if(id&&score>0){ var l=led(); score=Math.round(score); if(score>(l.b[id]||0)){ l.b[id]=score; l.r[id]=score; put("gwRang2",l); } }
  earn(tool,Math.min(CAP,n)); if(me()) later();
}

/* Für das Profil (meilensteine/meilen.js): Punkte je Werkzeug auf diesem Gerät, aus dem Konto und aus den gespeicherten Ständen. {Kürzel: Punkte}; fehlt ein Kürzel, wurde das Werkzeug hier noch nicht benutzt. */
function tools(){
  var l=get("gwRang2"), o={}, t=ob(l.t); Object.keys(t).forEach(function(k){ if(+t[k]>0) o[k]=+t[k]; });
  Object.keys(T).forEach(function(k){ var n=0, s=get(k); try{ n=T[k][1]?T[k][1](s):+s.ts?1:0; }catch(e){} if(n>0) o[T[k][0]]=Math.max(o[T[k][0]]||0,Math.round(n)); });
  return o;
}

/* ---------- Server ---------- */
var TOP=get("gwRangT"), busy=false, tm=0, lastSend=0, err="";
/* Einmal nachfragen, wenn gerade viele gleichzeitig schreiben */
function call(q){ return ask(q).then(function(a){ return a.err==="busy"&&q&&q.a!=="sync"?new Promise(function(r){ setTimeout(r,3000+Math.random()*5000); }).then(function(){ return ask(q); }):a; }); }
function ask(q){ return fetch(URL0,q?{method:"POST",body:JSON.stringify(q),credentials:"omit"}:{credentials:"omit"}).then(function(r){ if(!r.ok) throw new Error(r.status); return r.json(); }); }
function got(t){ if(!t||!t.week) return; t.at=Date.now(); TOP=t; put("gwRangT",t); }
function fire(){ window.dispatchEvent(new CustomEvent("gwrang")); badge(); if(dlg&&dlg.open) paint(); }
function load(force){ if(busy||!force&&Date.now()-(TOP.at||0)<45e3) return Promise.resolve(); if(me()&&open_(led())) return sync(); busy=true; return call().then(function(t){ err=t.err||""; got(t); },function(){ err="net"; }).then(function(){ busy=false; fire(); }); }
function open_(l){ return l.c>l.s||Object.keys(l.r).length>0; }
function strong(l){ return Object.keys(l.t).sort(function(a,b){ return l.t[b]-l.t[a]; })[0]||""; }
function pack(l){ return {a:"sync",k:me().k,d:l.d,c:l.c,t:strong(l),r:l.r}; }
function later(){ clearTimeout(tm); tm=setTimeout(sync,Math.max(5000,lastSend+GAP-Date.now())+Math.random()*4000); }
function sync(){
  var m=me(); if(!m) return Promise.resolve(); if(busy){ later(); return Promise.resolve(); }
  var l=led(), q=pack(l); busy=true; lastSend=Date.now(); clearTimeout(tm);
  return call(q).then(function(a){
    err=a.err||"";
    if(a.err==="gone"){ out(); err="gone"; }
    if(!a.ok) return;
    var n=led(); if(n.d===q.d){ n.s=Math.max(n.s,q.c); Object.keys(q.r).forEach(function(g){ if(n.r[g]===q.r[g]) delete n.r[g]; }); put("gwRang2",n); }
    if(a.n!==m.n) put("gwRang1",{n:a.n,k:m.k}); put("gwRangM",{sum:a.sum,week:a.week,w:a.top&&a.top.w,full:a.full,at:Date.now()}); got(a.top);
  },function(){ err="net"; }).then(function(){ busy=false; fire(); if(me()&&open_(led())&&(!err||err==="busy")) later(); });
}
function out(){ ["gwRang1","gwRang2","gwRangM"].forEach(function(k){ try{ localStorage.removeItem(k); }catch(e){} }); }
/* Seite wird verlassen: letzter Stand noch schnell weg. Doppelt Gesendetes zählt nicht doppelt. */
D.addEventListener("visibilitychange",function(){ if(D.visibilityState!=="hidden"||!me()) return; var l=led(); if(open_(l)&&navigator.sendBeacon) navigator.sendBeacon(URL0,JSON.stringify(pack(l))); });

/* ---------- Auswertung ---------- */
function low(s){ return String(s).toLowerCase(); }
function rank(list){ var m=me(); if(!m||!list) return 0; for(var i=0;i<list.length;i++) if(low(list[i][0])===low(m.n)) return i+1; return 0; }
function monday(){ var d=new Date(); d.setHours(12,0,0,0); d.setDate(d.getDate()-(d.getDay()+6)%7); return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2); }
/* Liste „Diese Woche“ aus dem Zwischenspeicher gilt nur in derselben Woche */
function list0(kind){ return kind==="all"?TOP.all||[]:TOP.w===monday()?TOP.week||[]:[]; }
/* Sofort aktuell (Wunsch von Kip, 02.01.2027): Gesendet wird höchstens einmal je Minute (GAP). Was noch unterwegs ist, zählt in jeder Anzeige schon mit: eigene Summe, eigene Zeile, Platz. Andere Dateien nehmen GWRang.mine(), nie gwRangM direkt. */
function pend(){ var l=led(), M=get("gwRangM"); if(M.full&&M.at&&new Date(M.at).toDateString()===new Date().toDateString()) return 0; return me()?Math.max(0,(+l.c||0)-(+l.s||0)):0; }
function mine(){ var M=get("gwRangM"), p=pend(); return {sum:(+M.sum||0)+p,week:(M.w===monday()?+M.week||0:0)+p}; }
function list(kind){
  var a=list0(kind), m=me(), p=m?pend():0; if(!p||!TOP.at||kind!=="all"&&TOP.w!==monday()) return a;
  var i=rank(a)-1, v=mine()[kind==="all"?"sum":"week"]; a=a.slice();
  if(i>=0){ a[i]=a[i].slice(); a[i][1]=Math.max(v,+a[i][1]+p); } else if(a.length<50||v>a[a.length-1][1]) a.push([m.n,v,strong(led())]);
  return a.sort(function(x,y){ return y[1]-x[1]; }).slice(0,50);
}
function nf(n){ return Math.round(+n||0).toLocaleString("de-DE"); }
function esc(s){ return String(s==null?"":s).replace(/[&<>"']/g,function(c){ return "&#"+c.charCodeAt(0)+";"; }); }
/* Pixel-Roboter aus dem Namen: derselbe Name ergibt immer dieselbe Figur */
var PAL=["#5fe3f3","#ff7eb6","#8fe388","#ffb648","#c9b2ff","#ffdc5c","#ff8c62","#6fa8ff"];
function robot(name){
  var h=2166136261, i, x, y, s="", c, on=[]; name=low(name); for(i=0;i<name.length;i++){ h^=name.charCodeAt(i); h=Math.imul(h,16777619); }
  function r(){ h^=h<<13; h^=h>>>17; h^=h<<5; return (h>>>0)/4294967296; } r(); r(); c=PAL[Math.floor(r()*PAL.length)];
  for(y=0;y<9;y++) for(x=0;x<5;x++){ var p=y===0?.28:y<2?.7:y<6?(x>0?1:.45):y===6?.62:y===7?(x===4?.2:.75):(x===2||x===3?.8:.15); if(r()<p) on.push([x,y]); }
  on.forEach(function(q){ s+="M"+q[0]+" "+q[1]+"h1v1h-1z"; if(q[0]<4) s+="M"+(8-q[0])+" "+q[1]+"h1v1h-1z"; });
  var e=r()<.5?1:2, m=r()<.5?"M3 5h3v.6h-3z":"M2 5h5v.6h-5z";
  return '<svg class="rl-bot" viewBox="-.5 -.5 10 10" shape-rendering="crispEdges" aria-hidden="true"><path fill="'+c+'" d="'+s+'"/><path fill="#04101a" d="M2 3h2v'+e*.75+'h-2zM5 3h2v'+e*.75+'h-2z'+m+'"/><path fill="#fff" d="M2.4 3h.7v.7h-.7zM5.4 3h.7v.7h-.7z"/></svg>';
}

/* ---------- Reiter unten in der Mitte (neben dem Timer-Reiter), Punkte-Blase, Einladung ---------- */
var tab=null, CUP='<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M7 4h10v5a5 5 0 0 1-10 0zM7 5.5H3.8c0 3 1.2 4.8 3.6 5.2M17 5.5h3.2c0 3-1.2 4.8-3.6 5.2M12 14v3.5M8.5 20.5h7M9.5 17.5h5v3h-5z"/></svg>';
function badge(){ if(!tab) return; var r=rank(list("week")), b=tab.querySelector("b"); b.textContent=r?r+".":""; b.hidden=!r; tab.setAttribute("aria-label","Rangliste"+(r?", du bist diese Woche auf Platz "+r:"")); }
var sumUp=0, ut=0;
function plus(n){ if(!tab) return; var e=D.querySelector(".rl-plus"); if(!e){ e=D.createElement("div"); e.className="rl-plus"; e.setAttribute("aria-hidden","true"); D.body.appendChild(e); sumUp=0; } sumUp+=n; e.textContent="+"+nf(sumUp)+" Punkte"; clearTimeout(ut); ut=setTimeout(function(){ e.remove(); },2600); }
function invite(c){
  var s=get("gwRangS"); if(s.ask||s.no||c<50||!tab||D.querySelector(".rl-ask")||D.querySelector("dialog[open]")) return; s.ask=1; put("gwRangS",s);
  var e=D.createElement("div"); e.className="rl-ask"; e.lang="de"; e.setAttribute("role","status"); e.innerHTML='<p><b>Du hast gerade '+nf(Math.min(c,PRE))+' Punkte gesammelt.</b> Möchtest du damit in die Rangliste?</p><button type="button" class="rl-b k">Ja, mitmachen</button><button type="button" class="rl-b">Nein danke</button>';
  D.body.appendChild(e); var b=e.querySelectorAll("button"); b[0].onclick=function(){ e.remove(); open(); }; b[1].onclick=function(){ e.remove(); refuse(); }; setTimeout(function(){ e.remove(); },25e3);
}

/* ---------- Fenster ---------- */
var dlg=null, kind="week", note="", form="", hi=0;   /* hi: 1 = Begrüßung in der Spielhalle, 2 = gerade dort beigetreten */
function refuse(){ var s=get("gwRangS"); s.no=1; put("gwRangS",s); }
/* Erster Besuch in der Spielhalle: einmal zum Mitmachen einladen, noch vor dem ersten Spiel. Ohne Verbindung zu Google, bis jemand „Mitmachen“ tippt. */
function hello(){
  var s=get("gwRangS"); if(!tab||me()||s.hall||s.no||D.hidden||D.querySelector("dialog[open]")) return;
  s.hall=1; put("gwRangS",s); var a=D.querySelector(".rl-ask"); if(a) a.remove();
  if(!dlg) build(); if(!dlg.showModal) return; hi=1; dice(); paint(); dlg.showModal(); dlg.querySelector("[data-a=dice]").focus();
}
function helloHtml(){
  return '<p class="rl-hi">Such dir einen Spielernamen aus und sammle ab dem ersten Spiel Punkte. Die drei Besten der Woche stehen hier in der Ehrenhalle.</p><p class="rl-m" role="status">'+esc(note)+'</p>'+field("Mitmachen")+
    '<p><button type="button" class="rl-b" data-a="no">Nein danke, nur spielen</button></p><p class="rl-s">Freiwillig, nur mit Fantasienamen. Wenn du auf „Mitmachen“ tippst, werden dein Fantasiename und deine Punkte bei Google gespeichert und sind für alle sichtbar. Du kannst jederzeit aussteigen oder auch später mitmachen. <a href="'+BASE+'gateway/#datenschutz">Datenschutz</a></p>';
}
var ERR={name:"Dieser Name geht nicht. Lade die Seite neu und wähle noch einmal.",busy:"Gerade ist viel los. Versuch es in einer Minute noch einmal.",full:"Es ist gerade kein Platz frei. Sag bitte dem Trainer Bescheid.",net:"Keine Verbindung zur Rangliste. Deine Punkte bleiben gespeichert und werden später gesendet.",gone:"Dein Name steht nicht mehr in der Rangliste. Du kannst neu anfangen."};
function msg(e){ return ERR[e]||"Das hat nicht geklappt. Versuch es später noch einmal."; }
function rowsHtml(l,k){
  var r=rank(l), m=me(), M=mine();
  return '<ol class="rl-l">'+l.map(function(p,i){ return '<li class="'+(i<3?"t t"+(i+1):"")+(r===i+1?" me":"")+'"><i>'+(i+1)+'</i>'+robot(p[0])+'<b>'+esc(p[0])+(r===i+1?' <small>du</small>':"")+'</b><span>'+(NAME[p[2]]?"stark in: "+NAME[p[2]]:"")+'</span><em>'+nf(p[1])+'</em></li>'; }).join("")+(m&&!r&&l.length?'<li class="me"><i>…</i>'+robot(m.n)+'<b>'+esc(m.n)+' <small>du</small></b><span></span><em>'+nf(k==="all"?M.sum:M.week)+'</em></li>':"")+'</ol>';
}
function sel(k,l,t){ return '<select data-p="'+k+'" aria-label="'+t+'">'+l.map(function(x){ return '<option'+(PICK[k]===x?" selected":"")+'>'+x+'</option>'; }).join("")+'</select>'; }
function field(b){ if(!PICK) dice(); return '<form class="rl-f"><div class="rl-v" aria-live="polite">'+robot(pick())+'<b>'+pick()+'</b></div><div class="rl-p">'+sel("a",A,"Erster Teil des Namens")+sel("z",Z,"Zweiter Teil des Namens")+'</div><div class="rl-r"><button type="button" class="rl-b" data-a="dice">Würfeln</button><button class="rl-b k">'+b+'</button></div></form>'; }
function meHtml(){
  var m=me(), l=led(), M=get("gwRangM");
  if(!m) return '<h3>Mach mit</h3><p>Sammle Punkte in allen Quiz, Trainern und Spielen des Gateways.'+(l.c?' Deine ersten '+nf(Math.min(l.c,PRE))+' Punkte zählen schon.':'')+'</p>'+field("Mitmachen")+'<p class="rl-s">In der Rangliste stehen nur Fantasienamen, denn alle Besucher können sie sehen. Wenn du auf „Mitmachen“ tippst, werden dein Fantasiename und deine Punkte bei Google gespeichert. Du kannst jederzeit aussteigen, dann wird alles gelöscht. <a href="'+BASE+'gateway/#datenschutz">Datenschutz</a></p>';
  var t=Object.keys(l.t).sort(function(a,b){ return l.t[b]-l.t[a]; });
  return '<h3>'+robot(m.n)+esc(m.n)+'</h3><p class="rl-n"><span><b>'+nf(mine().week)+'</b> diese Woche</span><span><b>'+nf(mine().sum)+'</b> gesamt</span></p>'+(M.full?'<p class="rl-s">Du hast heute das Tagesmaximum erreicht. Morgen geht es weiter.</p>':"")+
    (t.length?'<details><summary>Woher deine Punkte kommen (dieses Gerät)</summary><ul class="rl-t">'+t.map(function(k){ return '<li><span>'+esc(NAME[k]||k)+'</span><b>'+nf(l.t[k])+'</b></li>'; }).join("")+'</ul></details>':"")+
    (form==="name"?field("Speichern"):'<div class="rl-r"><button type="button" class="rl-b" data-a="name">Namen ändern</button><button type="button" class="rl-b" data-a="leave">'+(form==="leave"?"Wirklich alles löschen?":"Aussteigen")+'</button></div>')+
    '<p class="rl-s">Anderes Gerät? Dein Name reist im Fortschritts-Code mit. Gib diesen Code deshalb nicht weiter.</p>';
}
function paint(){
  if(!dlg) return; var l=list(kind), ae=D.activeElement, fp=dlg.contains(ae)&&ae.dataset?ae.dataset.p?'[data-p="'+ae.dataset.p+'"]':ae.dataset.a?'[data-a="'+ae.dataset.a+'"]':"":"", op=[].map.call(dlg.querySelectorAll("details"),function(d){ return d.open; }), box=dlg.querySelector(".rl-o"), y=box.scrollTop;
  dlg.classList.toggle("rl-w",hi===1); dlg.querySelector("#rlH span").textContent=hi===1?"Willkommen in der Spielhalle!":"Rangliste";
  box.innerHTML=hi===1?helloHtml():'<div class="rl-g" role="group" aria-label="Zeitraum"><button type="button" data-k="week" aria-pressed="'+(kind==="week")+'">Diese Woche</button><button type="button" data-k="all" aria-pressed="'+(kind==="all")+'">Gesamt</button></div>'+
    '<p class="rl-m" role="status">'+esc(note||(err?msg(err):""))+'</p>'+
    '<div class="rl-c"><section>'+(l.length?rowsHtml(l,kind):'<p class="rl-e">'+(TOP.at||err?kind==="week"?"Diese Woche ist noch alles offen. Wer holt sich Platz 1?":"Noch hat niemand Punkte gesammelt.":"Rangliste wird geladen …")+'</p>')+'</section><section class="rl-me">'+meHtml()+'<p class="rl-dn">'+(window.GWDone?'Gelöste Fragen im Gateway: <b>'+String(window.GWDone.n()).replace(/\B(?=(\d{3})+(?!\d))/g,".")+'</b>. Ziel: alle Fragen lösen.':'')+'</p><details><summary>So wird gezählt</summary><p><b>Jede Frage gibt nur einmal Punkte:</b> bei der ersten richtigen Antwort. Richtig beantwortete Fragen kommen nicht wieder; so löst du nach und nach alle Fragen des Gateways. Eine richtige Antwort bringt ungefähr 10 Punkte, eine Serie etwas mehr. Eine Spielrunde bringt höchstens '+CAP+' Punkte, ein Tag höchstens 5.000. Die Wochenliste beginnt jeden Montag neu.</p></details><p>'+(hi===2?'<button type="button" class="rl-b k" data-a="no">Jetzt spielen</button>':'<a class="rl-b" href="'+BASE+'meilensteine/">Meine Meilensteine</a> <a class="rl-b" href="'+BASE+'tech-arcade/#rangliste">Zur Ehrenhalle</a>')+'</p></section></div>';
  [].forEach.call(dlg.querySelectorAll("details"),function(d,i){ d.open=!!op[i]; }); box.scrollTop=y;
  if(fp&&(fp=dlg.querySelector(fp))) fp.focus({preventScroll:true});
}
function build(){
  dlg=D.createElement("dialog"); dlg.className="rl-d"; dlg.lang="de"; dlg.setAttribute("aria-labelledby","rlH");
  dlg.innerHTML='<header><h2 id="rlH">'+CUP+'<span>Rangliste</span></h2><button type="button" class="rl-x" aria-label="Rangliste schließen">×</button></header><div class="rl-o"></div>'; D.body.appendChild(dlg);
  ["keydown","keyup","keypress"].forEach(function(n){ dlg.addEventListener(n,function(e){ e.stopPropagation(); }); });
  dlg.addEventListener("close",function(){ if(hi===1&&!me()) refuse(); hi=0; note=form=""; if(tab) tab.focus({preventScroll:true}); });
  dlg.addEventListener("click",function(e){
    if(e.target===dlg||e.target.closest(".rl-x")||e.target.closest("a")){ dlg.close(); return; }
    var b=e.target.closest("button"); if(!b) return; if(b.dataset.k){ kind=b.dataset.k; paint(); dlg.querySelector('[data-k="'+kind+'"]').focus(); }
    if(b.dataset.a==="no"){ dlg.close(); return; }
    if(b.dataset.a==="name"){ form="name"; note=""; dice(); paint(); dlg.querySelector("select").focus(); }
    if(b.dataset.a==="dice"){ dice(); note=""; paint(); }
    if(b.dataset.a==="leave"){ if(form!=="leave"){ form="leave"; paint(); dlg.querySelector('[data-a="leave"]').focus(); return; }
      b.disabled=true; call({a:"leave",k:me().k}).then(function(a){ if(!a.ok) throw 0; out(); form=""; err=""; note="Dein Name und deine Punkte sind gelöscht."; return load(true); }).catch(function(){ note="Das Löschen hat nicht geklappt. Versuch es bitte noch einmal."; form=""; }).then(fire); }
  });
  dlg.addEventListener("change",function(e){ var k=e.target.dataset.p; if(!k) return; PICK[k]=e.target.value; PICK.n=""; note=""; paint(); });
  dlg.addEventListener("submit",function(e){
    e.preventDefault(); var n=pick(), b=e.target.querySelector("button.k"), m=me();
    b.disabled=true; b.textContent="Einen Moment …"; call(m?{a:"name",k:m.k,n:n}:{a:"join",n:n}).then(function(a){
      if(!a.ok){ if(a.err==="taken"){ PICK.n=2+Math.floor(Math.random()*98); note=n+" gibt es schon. Wie wäre es mit "+pick()+"?"; } else note=msg(a.err); paint(); return; }
      if(m) put("gwRang1",{n:a.n,k:m.k}); else { var l=led(); l.c=Math.min(l.c,PRE); l.s=0; l.o=a.k.slice(0,8); put("gwRang1",{n:a.n,k:a.k}); put("gwRang2",l); put("gwRangM",{sum:0,week:0,w:a.top.w}); }
      if(hi===1){ hi=2; see(); } err=""; form=""; note=m?"Dein neuer Name ist gespeichert.":"Willkommen, "+a.n+"! Ab jetzt zählt jede Übung."; got(a.top); fire(); if(!m) sync();
    }).catch(function(){ note="Keine Verbindung. Versuch es später noch einmal."; paint(); });
  });
}
function see(){ var s=get("gwRangS"); s.see=1; put("gwRangS",s); }
function open(){ if(!dlg) build(); if(dlg.open||!dlg.showModal) return; if(D.fullscreenElement&&D.exitFullscreen) D.exitFullscreen(); see(); window.dispatchEvent(new CustomEvent("gwrang:open")); paint(); dlg.showModal(); load(); }

var css=D.createElement("style"); css.dataset.nt="1"; css.textContent=
".rl-tab{--a:var(--gwa,var(--accent,#00B2CA));position:fixed;left:calc(50% + 4px);bottom:var(--lt-h,0px);z-index:45;width:46px;height:calc(40px + env(safe-area-inset-bottom));margin:0;padding:0 0 env(safe-area-inset-bottom);display:flex;align-items:center;justify-content:center;border-radius:14px 14px 0 0;border:2px solid #fff;border-bottom:0;background:var(--th-a,#00B2CA);color:#0b1118;cursor:pointer;box-shadow:0 0 0 2px #0b1118,0 -3px 12px #000c,0 -8px 26px color-mix(in srgb,var(--th-a,#00B2CA) 60%,transparent)}.rl-tab:hover{filter:brightness(1.14) saturate(1.1)}.rl-tab svg{width:27px;height:27px;stroke-width:2.2}.rl-tab b{position:absolute;right:-9px;top:-11px;min-width:22px;height:22px;padding:0 5px;box-sizing:border-box;border-radius:11px;background:#0b1118;color:var(--th-a,#00B2CA);box-shadow:0 0 0 2px var(--th-a,#00B2CA);font:700 13px/22px Outfit,system-ui,sans-serif;text-align:center}.rl-tab b[hidden]{display:none}.rl-tab:focus-visible{outline:2px solid #fff;outline-offset:2px}"+
"html:has(.an-full) .rl-tab{display:none}body:not(:has(.lt-tab)) :is(.rl-tab,.rl-plus){left:calc(50% - 23px)}@media(max-width:860px){body.playing .rl-plus{display:none}}"+
".rl-plus{position:fixed;left:calc(50% + 4px);bottom:calc(env(safe-area-inset-bottom) + var(--lt-h,0px) + 56px);z-index:46;padding:7px 14px;border-radius:999px;background:#ffd65c;color:#1d1503;font:700 16px/1.2 Outfit,system-ui,sans-serif;pointer-events:none;white-space:nowrap}@media(prefers-reduced-motion:no-preference){.rl-plus{animation:rlUp .35s ease-out}}@keyframes rlUp{from{transform:translateY(16px);opacity:0}}"+
"body{padding-bottom:var(--tab-pad,0px)}.rl-ask{position:fixed;left:max(16px,calc(50% - 170px));bottom:calc(env(safe-area-inset-bottom) + 58px + var(--lt-h,0px));z-index:46;width:min(340px,calc(100vw - 32px));box-sizing:border-box;padding:16px;border:1.5px solid #ffd65c;border-radius:16px;background:#111923;color:#E8F0F5;font:400 16px/1.45 Outfit,system-ui,sans-serif;box-shadow:0 18px 50px #000b}.rl-ask p{margin:0 0 12px}.rl-ask button+button.rl-b.rl-b{margin-left:8px}"+
".rl-b.rl-b{display:inline-flex;align-items:center;min-height:44px;margin:0;padding:8px 16px;border:1px solid #33485a;border-radius:10px;background:#17232F;color:#E8F0F5;font:600 15px/1.2 Outfit,system-ui,sans-serif;text-decoration:none;cursor:pointer}.rl-b.rl-b:hover{border-color:#ffd65c}.rl-b.rl-b.k{border-color:#ffd65c;background:#ffd65c;color:#1d1503}.rl-b:disabled{opacity:.6}"+
".rl-bot{display:block;width:34px;height:34px;flex:none}"+
".rl-d{position:fixed;inset:0;width:min(900px,100vw);max-width:100vw;height:min(84vh,780px);max-height:100dvh;margin:auto;padding:0;border:1.5px solid #ffd65c;border-radius:20px;background:#0A0F14;color:#E8F0F5;color-scheme:dark;font:400 16px/1.5 Outfit,system-ui,sans-serif;text-align:left;overflow:hidden;box-shadow:0 30px 80px #000c}.rl-d[open]{display:flex;flex-direction:column}.rl-d::backdrop{background:rgba(3,7,11,.74)}.rl-d *{box-sizing:border-box;letter-spacing:normal;text-transform:none}"+
".rl-d header{display:flex;align-items:center;justify-content:space-between;flex:none;margin:0;padding:12px 14px 12px 22px;border:0;border-bottom:1px solid #243443;background:none}.rl-d h2{display:flex;align-items:center;gap:12px;margin:0;padding:0;border:0;color:#ffd65c;font:700 26px/1.2 Outfit,system-ui,sans-serif}.rl-d h2 svg{width:30px;height:30px}.rl-x{width:44px;height:44px;margin:0;padding:0;border:0;border-radius:50%;background:none;color:#b9c9d4;font:400 30px/1 Outfit,sans-serif;cursor:pointer}.rl-x:hover{background:#17232F;color:#fff}"+
".rl-o{flex:1;overflow:auto;overscroll-behavior:contain;padding:16px 22px 24px}.rl-g{display:inline-flex;border:1px solid #33485a;border-radius:12px;overflow:hidden}.rl-g button{min-height:44px;margin:0;padding:0 18px;border:0;border-radius:0;background:#111923;color:#c6d5df;font:600 15px Outfit,system-ui,sans-serif;cursor:pointer}.rl-g [aria-pressed=true]{background:#ffd65c;color:#1d1503}.rl-m{margin:10px 0 0;color:#ffd65c;font-weight:600}.rl-m:empty{display:none}"+
".rl-d.rl-w{width:min(560px,100vw);height:fit-content}.rl-w .rl-o{flex:0 1 auto}.rl-hi{margin:0 0 16px;font-size:18px}.rl-w .rl-v .rl-bot{width:96px;height:96px}.rl-w .rl-v b{font-size:30px}.rl-w .rl-m{margin:0 0 10px}.rl-c{display:grid;grid-template-columns:minmax(0,1.35fr) minmax(0,1fr);gap:26px;margin-top:14px;align-items:start}.rl-c section{margin:0;padding:0;border:0;background:none}.rl-l{list-style:none;margin:0;padding:0}.rl-l li{display:grid;grid-template-columns:30px 34px minmax(0,1fr) auto;column-gap:12px;align-items:center;margin:0;padding:8px 10px;border-bottom:1px solid #1b2936}.rl-l i{grid-row:1/3;font:700 18px/1 Outfit,sans-serif;text-align:center;color:#9fb3c0}.rl-l .rl-bot{grid-row:1/3}.rl-l b{font-weight:600;font-size:18px;line-height:1.2;overflow-wrap:anywhere;grid-column:3}.rl-l b small{margin-left:4px;padding:1px 7px;border-radius:99px;background:#ffd65c;color:#1d1503;font-size:13px}.rl-l span{grid-column:3;grid-row:2;color:#9fb3c0;font-size:14px;line-height:1.3}.rl-l em{grid-column:4;grid-row:1/3;font:700 19px/1 Outfit,sans-serif;font-variant-numeric:tabular-nums}.rl-l .t1 i,.rl-l .t1 em{color:#ffd65c}.rl-l .t2 i,.rl-l .t2 em{color:#d5e0e8}.rl-l .t3 i,.rl-l .t3 em{color:#f0a468}.rl-l .me{border-radius:10px;background:#2a24104d;box-shadow:inset 0 0 0 1.5px #ffd65c}.rl-e{margin:16px 0;color:#c6d5df;font-size:18px}"+
".rl-d .rl-me{padding:16px 18px;border-radius:16px;background:#111923}.rl-me h3{display:flex;align-items:center;gap:10px;margin:0 0 8px;padding:0;border:0;background:none;color:#fff;font:700 21px/1.2 Outfit,system-ui,sans-serif;overflow-wrap:anywhere}.rl-me p{margin:0 0 12px}.rl-me p:last-child{margin:0}.rl-s{color:#a9bbc8;font-size:14.5px;line-height:1.45}.rl-d a:not(.rl-b){color:#5fe3f3}.rl-n{display:flex;flex-wrap:wrap;gap:6px 20px;color:#a9bbc8}.rl-n b{display:block;color:#fff;font-size:24px;line-height:1.1}.rl-v{display:flex;align-items:center;gap:14px;margin:0 0 12px}.rl-v .rl-bot{width:64px;height:64px}.rl-v b{font-size:24px;line-height:1.15;overflow-wrap:anywhere}.rl-p{display:grid;grid-template-columns:1fr 1fr;gap:8px;margin:0 0 10px}.rl-f select{width:100%;height:48px;margin:0;padding:0 10px;border:1px solid #3b5264;border-radius:10px;background:#0A0F14;color:#fff;font:600 17px Outfit,system-ui,sans-serif}.rl-f{margin:0 0 12px}.rl-r{display:flex;flex-wrap:wrap;gap:8px;margin:0 0 12px}"+
".rl-me details{margin:0 0 12px;padding:0;border:0;background:none}.rl-me summary{padding:6px 0;color:#d6e3ec;font-weight:600;font-size:15px;cursor:pointer}.rl-t{list-style:none;margin:0;padding:0}.rl-t li{display:flex;justify-content:space-between;gap:12px;margin:0;padding:4px 0;font-size:15px}.rl-d :focus-visible{outline:2px solid #fff;outline-offset:2px}"+
".rl-sofa{position:fixed;left:12px;bottom:12px;z-index:2147483000;max-width:calc(100vw - 24px);padding:6px 12px;border:1px solid #33485a;border-radius:999px;background:#0A0F14e6;color:#d6e3ec;font:600 14px/1.3 Outfit,system-ui,sans-serif;font-variant-numeric:tabular-nums;pointer-events:none}.rl-sofa-hit{border-color:#ffd65c;background:#ffd65c;color:#1d1503}"+
"@media(max-width:720px){.rl-d{height:100dvh;border:0;border-radius:0}.rl-c{grid-template-columns:minmax(0,1fr)}.rl-o{padding:14px 16px 24px}.rl-c:has(form) .rl-me{order:-1}}@media print{.rl-tab,.rl-d,.rl-plus,.rl-ask,.rl-sofa{display:none!important}}";
D.head.appendChild(css);

/* ---------- Sofa-Modus: Punkte für die Zeit (31.12.2026) ----------
   Jeder Sofa-Modus (gateway/sofa.js und die eigenen Kopien in rquiz.js, vocabquiz.js, spotquiz.js, histquiz.js, Tech Term Maze, Tech Term Hoops, Begriffsregen)
   ruft in seinem Takt window.GWSofaBeat() auf, solange er läuft und nicht pausiert ist. Hier wird die Zeit zwischen zwei Takten gezählt, nur im sichtbaren Tab.
   Je SOFA_MS gibt es SOFA_PT Punkte (Werkzeug "so"), höchstens SOFA_DAY am Tag: Der Modus läuft ohne Zutun, sonst könnte man ihn über Nacht laufen lassen.
   Speicher gwSofa1 {d Tag, ms angesammelte Zeit zum nächsten Schritt, p Punkte heute}. Die kleine Anzeige unten links (.rl-sofa) zeigt die Zeit bis zu den nächsten Punkten. */
var SOFA_MS=5*60e3, SOFA_PT=10, SOFA_DAY=120, sfS=null, sfLast=0, sfSave=0, sfEl=null, sfGone=0, sfSay=0, sfTxt="";
function sfDay(){ var d=new Date(); return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2); }
function sfGet(){ var s=get("gwSofa1"), d=sfDay(); if(s.d!==d) s={d:d,ms:0,p:0}; s.ms=Math.max(0,+s.ms||0); s.p=Math.max(0,+s.p||0); return s; }
function sfShow(now){
  var host=D.fullscreenElement||D.webkitFullscreenElement||D.body; if(!host) return;
  if(!sfEl){ sfEl=D.createElement("div"); sfEl.className="rl-sofa"; sfEl.setAttribute("aria-hidden","true"); }
  if(sfEl.parentNode!==host) host.appendChild(sfEl);
  var t, left=Math.max(0,SOFA_MS-sfS.ms), sec=Math.ceil(left/1000);
  if(now<sfSay) t="🛋 +"+SOFA_PT+" Punkte für "+SOFA_MS/60e3+" Minuten Sofa-Modus";
  else if(sfS.p>=SOFA_DAY) t="🛋 Heute alle "+SOFA_DAY+" Sofa-Punkte gesammelt";
  else t="🛋 +"+SOFA_PT+" Punkte in "+Math.floor(sec/60)+":"+("0"+sec%60).slice(-2);
  if(t!==sfTxt){ sfTxt=t; sfEl.textContent=t; sfEl.classList.toggle("rl-sofa-hit",now<sfSay); }
  clearTimeout(sfGone); sfGone=setTimeout(function(){ if(sfEl&&sfEl.parentNode) sfEl.parentNode.removeChild(sfEl); sfTxt=""; sfLast=0; if(sfS) put("gwSofa1",sfS); },2500);
}
function beat(){
  if(api.off||D.visibilityState!=="visible"){ sfLast=0; return; }
  var now=Date.now(), dt=now-sfLast; sfLast=now;
  if(!sfS||sfS.d!==sfDay()) sfS=sfGet();
  if(dt>0&&dt<1500&&sfS.p<SOFA_DAY){
    sfS.ms+=dt;
    if(sfS.ms>=SOFA_MS){
      var o=sfGet(); if(o.p>sfS.p) sfS.p=o.p;   /* ein zweiter Tab hat heute schon gesammelt */
      sfS.ms=0;
      if(sfS.p<SOFA_DAY){ sfS.p+=SOFA_PT; sfSay=now+6000; put("gwSofa1",sfS); sfSave=now; earn("so",SOFA_PT); }
    }
  }
  if(now-sfSave>10e3){ sfSave=now; put("gwSofa1",sfS); }
  sfShow(now);
}
window.GWSofaBeat=beat;

var api=window.GWRang={off:false,game:game,add:earn,open:open,hello:hello,load:load,list:list,mine:mine,rank:rank,me:me,robot:robot,nf:nf,esc:esc,names:NAME,tools:tools,top:function(){ return TOP; },err:function(){ return err?msg(err):""; },may:function(){ return !!(me()||get("gwRangS").see); },see:function(){ see(); return load(true); }};
D.documentElement.classList.add("rl-on");
/* Room for the tabs at the end of the page (same block in lesson-timer.js and rangliste.js; the first one loaded wins).
   The clock tab and the trophy tab stand at the bottom centre. At the very end of a page they must not lie on footer links or text.
   fit() looks only at what reaches into the last few pixels of the page under the tabs. If something does, the page ends up to about 46px
   lower: an empty block (.gw-tabgap, height --tab-gap) at the end of <body>, or bottom padding (--tab-pad) where <body> is a flex or grid box.
   Pages that already have enough room under their footer get 0. */
if(!window.GWTabGap) window.GWTabGap=(function(){
  var D=document, R=D.documentElement, cur="", t=0, lastS=0, gap=D.createElement("div");
  gap.className="gw-tabgap"; gap.setAttribute("aria-hidden","true");
  var st=D.createElement("style"); st.dataset.nt="1"; st.textContent=".gw-tabgap{height:var(--tab-gap,0px);margin:0;padding:0;border:0;pointer-events:none}@media print{.gw-tabgap{display:none}}"; D.head.appendChild(st);
  function fit(){
    var B=D.body; if(!B) return;
    var bs=getComputedStyle(B), block=/^(block|flow-root)$/.test(bs.display);
    if(block){ var z=B.lastElementChild; while(z&&z!==gap&&(!z.offsetWidth||/^(fixed|absolute)$/.test(getComputedStyle(z).position))) z=z.previousElementSibling; if(z!==gap) B.appendChild(gap); }   /* keep it the last block of the page */
    else if(gap.parentNode) gap.remove();
    var tabs=[].filter.call(D.querySelectorAll(".lt-tab,.rl-tab,.gwcB,.zq-tab,.gg-tab"),function(e){ return e.offsetWidth; }), need=0;
    if(tabs.length){
      var x0=1e9, x1=0, h=0; tabs.forEach(function(e){ var r=e.getBoundingClientRect(); x0=Math.min(x0,r.left-6); x1=Math.max(x1,r.right+6); h=Math.max(h,r.height+6); });
      var sy=window.pageYOffset||R.scrollTop||0, H=R.scrollHeight, P=(parseFloat(bs.paddingBottom)||0)+(block?gap.offsetHeight:0), top=H-P-h, low=0, rg=D.createRange();
      var hit=function(r,clip){ var b=Math.min(r.bottom+sy,clip); if(r.width&&r.right>x0&&r.left<x1&&b>top) low=Math.max(low,b); };
      (function walk(p,clip){
        for(var n=p.firstChild;n;n=n.nextSibling){
          if(n.nodeType===3){ if(/\S/.test(n.nodeValue)){ rg.selectNodeContents(n); var q=rg.getClientRects(); for(var i=0;i<q.length;i++) hit(q[i],clip); } continue; }
          if(n.nodeType!==1||n===gap||/^(SCRIPT|STYLE|DIALOG|TEMPLATE|NOSCRIPT)$/.test(n.tagName)||n.classList.contains("lt")||n.classList.contains("rl-tab")||n.classList.contains("gwcB")) continue;
          var r=n.getBoundingClientRect(), s;
          if(!r.width&&!r.height){ if(getComputedStyle(n).display==="contents") walk(n,clip); continue; }
          if(r.bottom+sy<=top) continue;
          s=getComputedStyle(n); if(s.position==="fixed"||s.position==="sticky"||s.visibility==="hidden"||+s.opacity===0) continue;
          if(n.matches("a,button,input,select,textarea,img,svg,canvas,video,iframe")) hit(r,clip);
          else walk(n,s.overflowY==="visible"?clip:Math.min(clip,r.bottom+sy));
        }
      })(B,H-P);
      if(low) need=Math.max(0,Math.min(Math.ceil(h),Math.ceil(h-(H-P-low))));
    }
    var k=(block?"g":"p")+need;
    if(k!==cur){ cur=k; R.style.setProperty("--tab-gap",(block?need:0)+"px"); R.style.setProperty("--tab-pad",(block?0:need)+"px"); }
  }
  function soon(){ clearTimeout(t); t=setTimeout(fit,90); }
  function run(){ soon(); [500,1600,4000].forEach(function(ms){ setTimeout(fit,ms); }); }
  window.addEventListener("load",run); window.addEventListener("hashchange",run); window.addEventListener("resize",soon); window.addEventListener("lt:show",soon);
  window.addEventListener("scroll",function(){ var n=Date.now(); if(n-lastS<400||R.scrollHeight-(window.pageYOffset||R.scrollTop||0)-window.innerHeight>400) return; lastS=n; soon(); },{passive:true});
  run();
  return soon;
})();
function init(){
  tab=D.createElement("button"); tab.type="button"; tab.className="rl-tab"; tab.title="Rangliste"; tab.setAttribute("aria-haspopup","dialog"); tab.innerHTML=CUP+"<b hidden></b>"; tab.onclick=open; D.body.appendChild(tab); badge(); window.GWTabGap();
  if(me()) { if(open_(led())) later(); else load(); }
  window.dispatchEvent(new CustomEvent("gwrang"));
}
/* anderer Tab oder ein Fenster in der Seite hat Punkte gesammelt, oder die Seite kommt mit „Zurück“ aus dem Speicher: alle Anzeigen sofort neu */
window.addEventListener("storage",function(e){ if(e.key===null||/^gwRang[12MT]$/.test(e.key)){ TOP=get("gwRangT"); fire(); } });
window.addEventListener("pageshow",function(e){ if(e.persisted){ TOP=get("gwRangT"); fire(); } });
if(D.readyState==="loading") D.addEventListener("DOMContentLoaded",init); else init();
})();
