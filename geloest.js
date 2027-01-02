/* Gelöste Fragen (31.12.2026): ein Verzeichnis für das ganze Gateway. Eine Datei im Hauptordner, geladen von suche.js (also auf jeder Seite).
   Regel (Kips Wunsch): Jede Frage gibt nur ein einziges Mal Punkte, nämlich bei der ersten richtigen Antwort. Richtig beantwortete Fragen werden danach nicht mehr gestellt.
   Ziel für die Lernenden: irgendwann alle Fragen des Gateways gelöst haben. Ist eine Auswahl leer, zeigt das Werkzeug „Alles gelöst“, andere Themen und „Ohne Punkte wiederholen“.
   Ausnahmen (solche Fragen erscheinen weiter, geben aber kein zweites Mal Punkte): Einstufungstest, Prüfungsmodus im Prüfungstrainer, „Fehler wiederholen“, Lösungslisten, Wiederholen nach Termin (merke.js), Sofa-Modus.
   Eine Frage = ihr Text und ihre richtige Antwort. Dieselbe Frage zählt deshalb in jedem Werkzeug als dieselbe (z. B. Quiz, Test-Generator und Themenseite).
   Speicher: gwSolved1 = Liste kurzer Kennungen (7 Zeichen je Frage, kein Fragentext). Reist im Fortschritts-Code mit (gateway/progress.js, "union") und bleibt bei „Fortschritt löschen“ erhalten,
   damit niemand durch Löschen dieselben Punkte noch einmal holt.
   Nicht verwechseln: gwDone1 gehört den Meilensteinen (meilensteine/meilen.js: abgeschlossene Runden). Dieses Verzeichnis heißt im Code window.GWDone, im Speicher gwSolved1.
   Einbau in einem Werkzeug:  var id=GWDone.id(Fragetext, richtige Antwort);   GWDone.has(id) = schon gelöst?   GWDone.add(id) = jetzt gelöst; true nur beim ersten Mal (nur dann Punkte geben).
   GWDone.open(Liste, id-Funktion) = die noch offenen Einträge.   GWDone.n() = Zahl der gelösten Fragen.   Ereignis "gwdone" bei jeder neuen gelösten Frage. */
(function(){
"use strict";
if(window.GWDone) return;
var KEY="gwSolved1", SET=null, MEMO={}, MEMON=0, tm=0;
var ABC="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
function read(){ var s=new Set(); try{ var a=JSON.parse(localStorage.getItem(KEY)||"[]"); if(Array.isArray(a)) a.forEach(function(x){ if(typeof x==="string"&&x.length===7) s.add(x); }); }catch(e){} return s; }
function all(){ return SET||(SET=read()); }
function write(){ tm=0; try{ localStorage.setItem(KEY,JSON.stringify(Array.from(all()))); }catch(e){} }
function norm(x){
  return String(x==null?"":x).replace(/<[^>]*>/g," ").replace(/&nbsp;|&#160;/g," ").replace(/&amp;/g,"&").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;|&#34;/g,'"').replace(/&#39;|&apos;/g,"'")
    .replace(/[`\u2018\u2019\u201C\u201D"']/g,"").replace(/\u00A0/g," ").toLowerCase().replace(/\s+/g," ").trim();
}
function fnv(s,h){ for(var i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } return h>>>0; }
function id(q,a){
  var k=norm(q)+"\u0001"+norm(a), m=MEMO[k]; if(m) return m;
  var h1=fnv(k,2166136261), h2=fnv(k,3339675911), s="", i;
  for(i=0;i<5;i++) s+=ABC.charAt(h1>>>(i*6)&63);
  for(i=0;i<2;i++) s+=ABC.charAt(h2>>>(i*6)&63);
  if(MEMON++>60000){ MEMO={}; MEMON=0; } MEMO[k]=s; return s;
}
function has(x){ return all().has(x); }
function add(x){
  if(typeof x!=="string"||x.length!==7) return false;
  var s=all(); if(s.has(x)) return false;
  s.add(x); if(!tm) tm=setTimeout(write,0);
  try{ window.dispatchEvent(new CustomEvent("gwdone",{detail:{n:s.size}})); }catch(e){}
  return true;
}
function open(list,f){ var s=all(); return list.filter(function(x){ return !s.has(f(x)); }); }
function reload(){ if(tm){ clearTimeout(tm); write(); } SET=null; }
/* anderer Tab oder Fortschritts-Code hat das Verzeichnis geändert: beide Stände vereinigen */
window.addEventListener("storage",function(e){ if(e.key===KEY||e.key===null){ var old=SET; SET=read(); if(old) old.forEach(function(x){ SET.add(x); }); } });
/* mit „Zurück“ aus dem Speicher des Browsers geholte Seite: Sie hat verpasst, was inzwischen gelöst wurde */
window.addEventListener("pageshow",function(e){ if(!e.persisted) return; var old=SET; SET=read(); if(old) old.forEach(function(x){ SET.add(x); }); try{ window.dispatchEvent(new CustomEvent("gwdone",{detail:{n:SET.size}})); }catch(x){} });
window.addEventListener("pagehide",function(){ if(tm){ clearTimeout(tm); write(); } });
/* Texte, die überall gleich lauten sollen */
function nf(n){ return String(n).replace(/\B(?=(\d{3})+(?!\d))/g,"."); }
function of(done,total,w){ w=w||"Fragen"; var dat=/e$/.test(w)?w+"n":w; return done>=total&&total>0?"alle "+nf(total)+" "+w+" gelöst":nf(done)+" von "+nf(total)+" "+dat+" gelöst"; }   /* w im Nominativ Plural: Fragen, Sätze, Begriffe */
var T={
  all:"Alles gelöst!",
  allText:"Du hast alle Fragen dieser Auswahl schon richtig beantwortet. Jede Frage gibt nur einmal Punkte, deshalb warten jetzt neue Fragen in den anderen Themen auf dich.",
  free:"Ohne Punkte wiederholen",
  freeNote:"Wiederholung ohne Punkte",
  old:"Schon früher gelöst: keine neuen Punkte.",
  rule:"Jede Frage gibt nur einmal Punkte. Richtig beantwortete Fragen kommen nicht wieder."
};
/* ---------- Aktivitäts-Punkte (1.1.2027, Kips Wunsch: Punkte überall dort, wo es noch keine gab) ----------
   Für alles, was keine Frage mit richtiger Antwort ist: einen Tagesschritt abhaken, einen Spickzettel erstellen, ein Lernmaterial öffnen, eine Lernziel-Karte einschätzen.
   GWAkt.add(id, Punkte, Text, {g: Gruppe, max: Punkte je Tag in dieser Gruppe}) = true, wenn es Punkte gab. Jede id zählt ein einziges Mal; was täglich zählen soll, bekommt den Tag in die id (GWAkt.day()).
   Speicher akProg1 {p: Punkte, d: {id:1}, g: {Tag, Gruppe: Punkte heute}}; Rangliste: Werkzeug "ak" = "Aktivitäten" (rangliste.js), Fortschritts-Code: gateway/progress.js.
   Bewusst klein gehalten (2 bis 30 Punkte, meist mit Tagesgrenze; Häkchen seit 2.1.2027 ohne, siehe unten), weil vieles davon selbst bestätigt ist: Fragen beantworten soll mehr zählen.
   Allgemeine Regel "Material öffnen": ein Klick auf einen Link zu Lernmaterial außerhalb des Gateways (Dokument, Video, Lernkartei, Duck.ai …) im Inhalt einer Seite gibt LINK_PT Punkte,
   jeder Link einmal, höchstens LINK_DAY am Tag. Menü, Kopf- und Fußzeile, Fenster und Mail-Links zählen nicht. Abschalten für einen Bereich: Attribut data-noakt an einem Elternelement. */
var AK="akProg1", LINK_PT=2, LINK_DAY=30, akEl=null, akTm=0;
function akDay(){ var d=new Date(); return d.getFullYear()+"-"+("0"+(d.getMonth()+1)).slice(-2)+"-"+("0"+d.getDate()).slice(-2); }
function akGet(){ var o=null; try{ o=JSON.parse(localStorage.getItem(AK)||"null"); }catch(e){} if(!o||typeof o!=="object"||Array.isArray(o)) o={}; o.p=+o.p||0; if(!o.d||typeof o.d!=="object") o.d={}; if(!o.g||typeof o.g!=="object"||o.g.t!==akDay()) o.g={t:akDay()}; return o; }
function akSay(n,text){
  try{
    if(!akEl){ akEl=document.createElement("div"); akEl.className="gw-akt"; akEl.setAttribute("role","status"); akEl.style.cssText="position:fixed;left:50%;bottom:74px;transform:translateX(-50%);z-index:9500;max-width:min(92vw,420px);padding:8px 16px;border-radius:18px;background:#0b1720f2;border:1px solid var(--accent,#00B2CA);color:#e8f0f5;font:600 14px/1.3 system-ui,sans-serif;box-shadow:0 6px 24px #0009;pointer-events:none;transition:opacity .3s;text-align:center"; }
    akEl.innerHTML='<b style="color:var(--accent,#00B2CA)">+'+n+' Punkte</b>'+(text?' · '+String(text).replace(/&/g,"&amp;").replace(/</g,"&lt;"):'');
    (document.fullscreenElement||document.body).appendChild(akEl); akEl.style.opacity="1";
    clearTimeout(akTm); akTm=setTimeout(function(){ if(akEl) akEl.style.opacity="0"; },2600);
  }catch(e){}
}
function akAdd(aid,pts,text,opt){
  aid=String(aid||""); pts=Math.round(+pts||0); if(!aid||!(pts>0)) return false;
  if(aid.length>28) aid=aid.slice(0,aid.indexOf("-")+1||3)+akHash(aid);   /* lange Kennungen (Aufgabentitel) kurz halten */
  var o=akGet(), g=opt&&opt.g, mx=opt&&+opt.max||0;
  if(o.d[aid]) return false;
  if(g&&mx){ var used=+o.g[g]||0; if(used>=mx) return false; pts=Math.min(pts,mx-used); o.g[g]=used+pts; }
  o.d[aid]=1; o.p+=pts;
  try{ localStorage.setItem(AK,JSON.stringify(o)); }catch(e){ return false; }
  akSay(pts,text); try{ window.dispatchEvent(new CustomEvent("gwakt",{detail:{id:aid,p:pts}})); }catch(e){}
  return true;
}
/* Häkchen (2.1.2027, Wunsch von Kip): 5 Punkte für jedes Kästchen, mit dem Lernende selbst bestätigen, dass sie etwas gelesen oder durchgearbeitet haben. Vertrauenspunkte: keine Prüfung, kein Tageslimit,
   aber jedes Kästchen zählt nur einmal (weg und wieder hin gibt nichts). Einbau: am Kästchen  data-tk="<Kürzel>-<Kennung>" , Text der Meldung wahlweise in data-tkt. Der Zuhörer läuft vor dem des Werkzeugs, weil viele Listen sich beim Abhaken neu zeichnen.
   Kästchen ohne eigenes Werkzeug (Blog, Originaltexte): zusätzlich data-tks, dann steht der Haken in gwTick1 {Kennung: 1}; gezeichnet werden sie mit GWTick.html(...). */
var TICK_PT=5, TK="gwTick1";
function tkGet(){ try{ var o=JSON.parse(localStorage.getItem(TK)||"null"); return o&&typeof o==="object"&&!Array.isArray(o)?o:{}; }catch(e){ return {}; } }
if(typeof document!=="undefined") document.addEventListener("change",function(e){
  try{
    var c=e.target, k=c&&c.getAttribute&&c.getAttribute("data-tk"); if(!k||c.type!=="checkbox") return;
    if(c.hasAttribute("data-tks")){ var o=tkGet(); if(c.checked) o[k]=1; else delete o[k]; localStorage.setItem(TK,JSON.stringify(o)); }
    if(c.checked) akAdd(k,TICK_PT,c.getAttribute("data-tkt")||"Durchgearbeitet");
  }catch(x){}
},true);
function tkEsc(s){ return String(s).replace(/&/g,"&amp;").replace(/"/g,"&quot;").replace(/</g,"&lt;"); }
window.GWTick={
  has:function(k){ return !!tkGet()[k]; },
  /* on: Zustand aus einem anderen Speicher (Themenseiten: itpool-done); sonst gwTick1 */
  html:function(k,text,say,on){ var own=on==null; return '<label class="gw-tick"><input type="checkbox" data-tk="'+tkEsc(k)+'"'+(own?' data-tks':'')+' data-tkt="'+tkEsc(say)+'"'+((own?tkGet()[k]:on)?' checked':'')+'><span>'+tkEsc(text)+' <small>einmal 5 Punkte</small></span></label>'; }
};
function akHash(s){ var h=2166136261,i; for(i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } return (h>>>0).toString(36); }
if(typeof document!=="undefined") document.addEventListener("click",function(e){   /* typeof: tools/build_punkte.mjs lädt diese Datei ohne Seite */
  try{
    var a=e.target&&e.target.closest&&e.target.closest("a[href]"); if(!a||e.button>0) return;
    var u=a.href||""; if(!/^https?:/i.test(u)) return;
    var h=a.hostname.replace(/^www\./,"");
    if(h===location.hostname.replace(/^www\./,"")||/(^|\.)englischtraineronline\.(com|github\.io)$/.test(h)||/linkedin\.com$|github\.com$|claude\.ai$|creativecommons\.org$/.test(h)) return;
    if(a.closest("nav,header,footer,dialog,[role=dialog],[role=menu],[data-noakt],.gnav,.site,.rl-dlg,.gw-bar")) return;
    akAdd("l-"+akHash(u.split("#")[0]),LINK_PT,"Lernmaterial geöffnet",{g:"link",max:LINK_DAY});
  }catch(x){}
},true);
window.GWAkt={add:akAdd,day:akDay,has:function(aid){ aid=String(aid); if(aid.length>28) aid=aid.slice(0,aid.indexOf("-")+1||3)+akHash(aid); return !!akGet().d[aid]; },points:function(){ return akGet().p; }};
/* ---------- Wörter aus dem letzten Quiz (2.1.2027, Wunsch von Kip) ----------
   Auf der Startseite ziehen sie als blasse Wolken unten durch das Hauptbild (index.html, Skript WORTWOLKEN).
   Einbau in einem Quiz, beim Auswerten jeder Antwort (richtig oder falsch):  GWWort.note(Runde, Fragetext, richtige Antwort).
   Runde = irgendein Objekt, das je Runde neu ist: Ein anderes Objekt heißt neues Quiz, dann beginnt die Liste von vorn.
   Speicher: gwWort1 {t: Zeit, w: [höchstens 14 Wörter, das neueste zuletzt]}. Nur in diesem Browser; reist nicht im Fortschritts-Code mit. */
var WK="gwWort1", WN=14, wRun=null, wList=[];
var WSTOP=new Set(("a an the and or but nor so yet if then than that this these those there here it its they them their he him his she her hers we us our you your i me my mine who whom whose which what when where why how is are was were be been being am do does did done doing have has had having can could will would shall should may might must not no yes none true false all any both each every some many much more most less least few several other others another such same own only just also very too quite rather even still already again ever never always often usually sometimes of for to in on at by with from into onto over under up down out off about after before between during through without within against because while until since although though unless whether as like per via "+
  "one two three four five six seven eight nine ten first second third last next new old good better best bad worse worst big small large long short high low great little whole entire single different similar possible important certain special "+
  "make makes made making get gets got getting give gives gave given take takes took taken use uses used using go goes went gone come comes came put puts keep keeps kept let lets need needs needed want wants wanted help helps helped show shows showed shown say says said tell tells told ask asks asked know knows knew known think thinks thought see sees saw seen look looks looked find finds found work works worked working called mean means happen happens happened become becomes became start starts started stop stops stopped "+
  "people person someone somebody anyone everyone nobody something anything everything nothing thing things way ways kind kinds type types part parts place places time times year years month months week weeks day days today number numbers example examples reason reasons sentence sentences correct wrong question answer answers following describe describes describing statement word words phrase please usually really mainly especially exactly directly together instead around across along almost enough please").split(" "));
function wClean(x){ return String(x==null?"":x).replace(/<[^>]*>/g," ").replace(/&nbsp;|&#160;/g," ").replace(/&lt;/g,"<").replace(/&gt;/g,">").replace(/&quot;|&#34;/g,'"').replace(/&#39;|&apos;/g,"'").replace(/&amp;/g,"&").replace(/_{2,}/g," ").replace(/\s*\([^)]*\)/g,"").replace(/\s+/g," ").trim(); }
/* kurze Antwort (bis drei Wörter) = sie selbst; sonst das auffälligste Fachwort der Antwort, notfalls aus der Frage */
function wPick(q,a){
  a=wClean(a).replace(/^(?:an?|the|to) /i,"").replace(/[.!?;:,]+$/,"");
  var p=a.split(" "), link=/^(?:of|for|to|in|on|up|out|off|down|with|and)$/i;
  if(a.length>2&&a.length<=24&&p.length<=3&&/[A-Za-z]{2}/.test(a)&&(p.length===1?!WSTOP.has(a.toLowerCase()):!WSTOP.has(p[0].toLowerCase())&&p.every(function(w,i){ return !WSTOP.has(w.toLowerCase())||(i>0&&link.test(w)); }))) return [a];
  function terms(s){
    var m=wClean(s).match(/[A-Za-z][A-Za-z0-9+#]*(?:[-\/][A-Za-z0-9]+)*/g)||[];
    return m.filter(function(w){ return w.length<=20&&!/ly$/.test(w)&&!WSTOP.has(w.toLowerCase())&&(/[A-Z].*[A-Z]/.test(w)||w.length>=6); })
      .sort(function(x,y){ return (/[A-Z].*[A-Z]/.test(y)?20:y.length)-(/[A-Z].*[A-Z]/.test(x)?20:x.length); });
  }
  var t=terms(a); if(!t.length) t=terms(q);
  return t.slice(0,1);
}
function wNote(run,q,a){
  try{
    var w=wPick(q,a); if(!w.length) return;
    if(run!==wRun||!run){ wRun=run; wList=[]; }
    w.forEach(function(x){ var l=x.toLowerCase(); wList=wList.filter(function(y){ return y.toLowerCase()!==l; }); wList.push(x); });
    wList=wList.slice(-WN);
    localStorage.setItem(WK,JSON.stringify({t:Date.now(),w:wList}));
  }catch(e){}
}
function wGet(){ try{ var o=JSON.parse(localStorage.getItem(WK)||"null"); return o&&Array.isArray(o.w)?o.w.filter(function(x){ return typeof x==="string"&&x&&x.length<=24; }).slice(-WN):[]; }catch(e){ return []; } }
window.GWWort={note:wNote,list:wGet,pick:wPick,KEY:WK};
window.GWDone={id:id,has:has,add:add,open:open,n:function(){ return all().size; },reload:reload,of:of,T:T,KEY:KEY};
})();
