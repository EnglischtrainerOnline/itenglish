/* Fortschritt (Gateway-weit): einheitliche Leiste für alle Quiz und Spiele, auch in kurse/ und lernziele/.
   - Jedes Quiz speichert seinen Stand selbst im Browser (localStorage).
   - Diese Datei zeigt überall dieselbe Leiste: Fortschritt sichern (Code), laden (Code), löschen.
   - Ein Code enthält den Stand des ganzen Gateways und wird nirgends hochgeladen.
   Einbau in einem Quiz: <div data-gwp="TOOL-ID"></div> ins HTML schreiben, die Leiste erscheint von selbst.
   Die Datei liegt nur in gateway/; kurse/ und lernziele/ laden ../gateway/progress.js.
   Alle Klassen beginnen mit "gwp-". */
(function(){
"use strict";
if(window.GWProg) return;
var APP="gw";

/* ---------- Welche Quiz gibt es, und unter welchen Schlüsseln speichern sie? ----------
   how: "max"    = zusammenführen, es zählt jeweils der höhere Stand (Listen werden vereinigt)
        "set"    = Einstellungen: der Code ersetzt den Stand auf diesem Gerät
        "newer"  = angefangene Sitzung: es gilt die neuere (Feld ts)
        "union"  = Liste: beide Listen werden vereinigt
        "tt"     = Tipptrainer (eigene Regel)
        "lz"     = Lernziele: je Karte zählt die höhere Einschätzung
        "lr"     = Lesetrainer: Einträge vereinigen, gleiche Wörter nur einmal
        "src"    = Quellenangaben: vereinigen, dieses Gerät hat Vorrang
   3. Eintrag true = Wert ist reiner Text, kein JSON
   4. Eintrag "keep" = bleibt bei „Fortschritt löschen“ erhalten (z. B. eigene Jeopardy-Fragen) */
var APPS={
  gw:{name:"IT English Learning Gateway",tools:[
    {id:"rq",name:"Recherche-Quiz",keys:[["rqProg1","max"],["due-rq","max"],["rqSet1","set"]]},
    {id:"sq",name:"Satz-Check",keys:[["sqProg1","max"],["due-sq","max"],["sqSet1","set"]]},
    {id:"hq",name:"Geschichtsquiz",keys:[["hqProg1","max"],["due-hq","max"],["hqSet1","set"]]},
    {id:"vq",name:"Vokabelquiz",keys:[["vqProg1","max"],["due-vq","max"],["vqSet1","set"]]},
    {id:"gx",name:"Lückentext-Übung",keys:[["gxProg1","max"],["gxSet1","set"]]},
    {id:"pq",name:"Phrasal Verbs: Gap Game",keys:[["pqProg1","max"],["due-pq","max"],["pqSet1","set"]]},
    {id:"lq",name:"Verbindungswörter: Gap Game",keys:[["lqProg1","max"],["due-lq","max"],["lqSet1","set"]]},
    {id:"sc",name:"Satzbau",keys:[["scProg1","max"],["scSet1","set"],["scOwn1","union",false,"keep"]]},
    {id:"dl",name:"Dialogtrainer",keys:[["dlProg1","max"],["dlSet1","set"]]},
    {id:"gs",name:"Gespräche (besprochene Karten)",keys:[["gsProg1","max"],["gsSet1","set"]]},
    {id:"st",name:"Schreibtrainer",keys:[["stStat1","max"],["stBook1","union"],["stSet1","set"]]},
    {id:"tn",name:"Zeitformen",keys:[["tnProg1","max"],["tnSet1","set"]]},
    {id:"tt",name:"Tipptrainer",keys:[["ttProg1","tt"],["ttBest1","max"],["ttSet1","set"]]},
    {id:"fh",name:"Häufige Fehler: Quiz",keys:[["fhProg1","max"]]},
    {id:"tb",name:"Tests (Online üben)",keys:[["tbProg1","max"],["tbRun1","newer"],["tbSet1","set"]]},
    {id:"ws",name:"Arbeitsblätter (LIVE)",keys:[["wsProg1","max"],["wsSet1","set"]]},
    {id:"ts",name:"Einstufungstest",keys:[["tsRun1","newer"],["tsRes1","newer"]]},
    {id:"px",name:"Prüfungstrainer",keys:[["pxProg1","max"],["pxRun1","newer"],["pxCase1","newer"],["pxCase2","newer"],["pxText1","max"],["pxText2","newer"],["pxTalk1","max"],["pxTalk2","set"],["pxVor1","max"],["pxVor2","set"],["pxSet1","set"],["fpProg1","max"],["mpProg1","max"]]},
    {id:"qs",name:"Quizshows",keys:[["qsRec1","max"],["qsSet1","set"]]},
    {id:"gz",name:"Spielhalle (IT-Jeopardy)",keys:[["gzGame1","newer"],["gw-jeopardy-own","union",false,"keep"]]},
    {id:"kn",name:"Karteikarten (gelernt-Markierungen)",keys:[["itgw-pv-known","union"],["itgw-lw-known","union"],["itgw-lw-saved","union"],["itgw-co-known","union"]]},
    {id:"ku",name:"Kurse (Übungen und Abschlussquiz)",keys:[["kuProg1","max"],["itg-kurs-last2","set",true]]},
    {id:"ck",name:"Clipkurse (Clips, Fragen, Praxisaufgaben)",keys:[["ckProg1","max"],["ckSet1","set"]]},
    {id:"lz",name:"Lernziele (Selbstcheck)",keys:[["lzR1","lz"],["lzS1","set"],["due-lz","max"]]},
    {id:"lr",name:"Lesetrainer (Wortliste)",keys:[["lrList1","lr"],["lrSrc1","src"],["lrSet1","set"]]},
    {id:"gr",name:"Grammatik (erledigte Units)",keys:[["itgram-done","union"],["due-gr","max"],["grProg1","max"]]},
    {id:"ho",name:"Hörtrainer",keys:[["hoProg1","max"],["hoSet1","set"],["due-ho","max"]]},
    {id:"pl",name:"Praxislabor",keys:[["plProg1","max"],["plSet1","set"]]},
    {id:"tm",name:"Terminal",keys:[["tmProg1","max"],["tmSet1","set"]]},
    {id:"ht",name:"Mikrolernen (Lernplan)",keys:[["htDay1","max"],["htSet1","set"]]},
    {id:"bl",name:"Blog (Übungen zu den Beiträgen)",keys:[["blogProg1","max"]]},
    {id:"qg",name:"Quiz (selbst erstellt)",keys:[["qgProg1","max"],["qgSet1","set"]]},
    {id:"jk",name:"Jackpot-Automat",keys:[["jkProg1","max"],["jkSet1","set"]]},
    {id:"rm",name:"Redemittel (Quiz)",keys:[["rmProg1","max"]]},
    {id:"ko",name:"Kollokationen (Quiz)",keys:[["koProg1","max"]]},
    {id:"ki",name:"Kino (Wortschatz-Quiz)",keys:[["kiProg1","max"]]},
    {id:"ak",name:"Aktivitäten (Häkchen, Tagesschritte, Lernmaterial, Lernhilfen)",keys:[["akProg1","max"],["gwTick1","max"]]},
    {id:"lr",name:"Lesetrainer (Quiz zur Wortliste)",keys:[["lrProg1","max"]]},
    {id:"em",name:"E-Mail-Trainer (Übungen)",keys:[["emProg1","max"]]},
    {id:"zt",name:"Zeitentafel (Quiz)",keys:[["ztProg1","max"]]},
    {id:"wl",name:"Wortlisten (Quiz)",keys:[["wlProg1","max"],["wlSet1","set"]]},
    {id:"pg",name:"Prompts (Quiz)",keys:[["pgProg1","max"]]},
    {id:"qn",name:"Selbst erstellte Quizze",keys:[["gwQuizMine","union"]]},
    {id:"ms",name:"Meilensteine (abgeschlossene Quiz)",keys:[["gwDone1","max"]]},
    {id:"rl",name:"Rangliste (Name)",keys:[["gwRang1","set"]]},
    {id:"dn",name:"Gelöste Fragen (jede gibt nur einmal Punkte)",keys:[["gwSolved1","union"]]}
  ]}
};
/* Seit 28.12.2026 gibt es einen Code für das ganze Gateway: Alle Teile liegen auf derselben Adresse und teilen sich den Speicher.
   Alte Codes der Kurse (ITG2.kurse.…), des Tipptrainers (TT1.…) und der Lernziele (LZ1:…) bleiben gültig. */
APP="gw"; var OLDAPP={kurse:1};
var CFG=APPS[APP]||APPS.gw, TOOLS=CFG.tools, BY={};
TOOLS.forEach(function(t){ BY[t.id]=t; });

/* ---------- Speicher ---------- */
var storeOk=(function(){ try{ var k="gwp-test"; localStorage.setItem(k,"1"); localStorage.removeItem(k); return true; }catch(e){ return false; } })();
function rawGet(k){ try{ return localStorage.getItem(k); }catch(e){ return null; } }
function get(k,d){ var v=rawGet(k); if(v==null) return d===undefined?null:d; try{ return JSON.parse(v); }catch(e){ return d===undefined?null:d; } }
function set(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); return true; }catch(e){ return false; } }
function del(k){ try{ localStorage.removeItem(k); }catch(e){} }
function readKey(K){ var v=rawGet(K[0]); if(v==null||v==="") return undefined; if(K[2]) return v; try{ return JSON.parse(v); }catch(e){ return undefined; } }
function writeKey(K,v){ try{ localStorage.setItem(K[0],K[2]?String(v):JSON.stringify(v)); return true; }catch(e){ return false; } }
/* leer = nichts gespielt: 0, "", null, leere Listen und Objekte, auch verschachtelt (das Versionsfeld v zählt nicht) */
function isEmpty(v){
  if(v==null||v===""||v===0||v===false) return true;
  if(Array.isArray(v)) return v.every(isEmpty);
  if(typeof v==="object") return Object.keys(v).every(function(k){ return k==="v"||isEmpty(v[k]); });
  return false;
}

/* ---------- Zusammenführen ---------- */
function isObj(x){ return !!x&&typeof x==="object"&&!Array.isArray(x); }
function unionArr(a,b){
  var seen={}, out=[];
  a.concat(b).forEach(function(x){ var k=typeof x==="string"?"s"+x:JSON.stringify(x); if(!seen[k]){ seen[k]=1; out.push(x); } });
  return out;
}
function mergeMax(cur,inc){
  if(inc==null) return cur; if(cur==null) return inc;
  if(typeof cur==="number"&&typeof inc==="number") return Math.max(cur,inc);
  if(typeof cur==="boolean"||typeof inc==="boolean") return !!(cur||inc);
  if(Array.isArray(cur)&&Array.isArray(inc)){
    var num=function(x){ return typeof x==="number"; };
    if(cur.length===inc.length&&cur.length&&cur.every(num)&&inc.every(num)) return cur.map(function(x,i){ return Math.max(x,inc[i]); });
    return unionArr(cur,inc);
  }
  if(isObj(cur)&&isObj(inc)){
    var o={}; Object.keys(cur).forEach(function(k){ o[k]=cur[k]; });
    Object.keys(inc).forEach(function(k){ o[k]=mergeMax(cur[k],inc[k]); });
    return o;
  }
  if(typeof cur==="string"&&typeof inc==="string") return cur||inc;
  return cur;
}
function mergeTT(cur,inc){
  if(!isObj(inc)) return cur; if(!isObj(cur)) return inc;
  var m={}, h={}, ok=function(k){ return /^[0-9a-z]{1,8}$/.test(k); };
  [cur.m,inc.m].forEach(function(o){ if(isObj(o)) Object.keys(o).forEach(function(k){ if(ok(k)&&o[k]) m[k]=1; }); });
  [cur.h,inc.h].forEach(function(o){ if(isObj(o)) Object.keys(o).forEach(function(k){ if(ok(k)&&o[k]&&!m[k]) h[k]=1; }); });
  var gm={}, gh={};
  [cur.gm,inc.gm].forEach(function(o){ if(isObj(o)) Object.keys(o).forEach(function(k){ if(ok(k)&&o[k]) gm[k]=1; }); });
  [cur.gh,inc.gh].forEach(function(o){ if(isObj(o)) Object.keys(o).forEach(function(k){ if(ok(k)&&o[k]&&!gm[k]) gh[k]=1; }); });
  var cn=cur.n||{}, n2=inc.n||{};
  return {v:1,m:m,h:h,gm:gm,gh:gh,n:{rounds:Math.max(cn.rounds|0,n2.rounds|0),words:Math.max(cn.words|0,n2.words|0),gaps:Math.max(cn.gaps|0,n2.gaps|0)},round:inc.round||cur.round||null};
}
function mergeLZ(cur,inc){
  if(!isObj(inc)) return cur; var o={}; Object.keys(cur||{}).forEach(function(k){ o[k]=cur[k]; });
  Object.keys(inc).forEach(function(k){ var a=String(o[k]||""), b=inc[k], r="", i; if(typeof b!=="string"||!/^[0-3]{0,400}$/.test(b)) return; for(i=0;i<Math.max(a.length,b.length);i++) r+=Math.max(+a.charAt(i)||0,+b.charAt(i)||0); r=r.replace(/0+$/,""); if(r) o[k]=r; });
  return o;
}
function mergeLR(cur,inc){
  if(!Array.isArray(inc)) return cur; cur=Array.isArray(cur)?cur.slice():[]; var seen={}, n=0, id=function(e){ return String(e.k)+"|"+String(e.w||e.b).toLowerCase()+"|"+(e.f==null?"":e.f); };
  cur.forEach(function(e){ if(isObj(e)){ seen[id(e)]=1; n=Math.max(n,e.n|0); } });
  inc.forEach(function(e){ if(!isObj(e)||typeof e.w!=="string"||e.w.length>200||seen[id(e)]) return; seen[id(e)]=1; var c={}; Object.keys(e).forEach(function(k){ c[k]=e[k]; }); c.n=++n; c.r=0; cur.push(c); });
  return cur.slice(-600);
}
function mergeKey(how,cur,inc){
  if(inc===undefined||inc===null) return cur;
  if(cur===undefined||cur===null) return inc;
  if(how==="set") return inc;
  if(how==="newer") return (+(inc&&inc.ts)||0)>=(+(cur&&cur.ts)||0)?inc:cur;
  if(how==="union") return (Array.isArray(cur)&&Array.isArray(inc))?unionArr(cur,inc):cur;
  if(how==="tt") return mergeTT(cur,inc);
  if(how==="lz") return mergeLZ(cur,inc);
  if(how==="lr") return mergeLR(cur,inc);
  if(how==="src"){ var o={}; [inc,cur].forEach(function(x){ if(isObj(x)) Object.keys(x).forEach(function(k){ o[k]=x[k]; }); }); return o; }
  return mergeMax(cur,inc);
}

/* ---------- Code erstellen und lesen ----------
   Aufbau: ITG2.<app>.<Z|U><Daten>.<Prüfsumme>   Z = komprimiert (deflate), U = unkomprimiert */
var PRE="ITG2.";
function b64u(bytes){ var s="", i; for(i=0;i<bytes.length;i+=0x8000) s+=String.fromCharCode.apply(null,bytes.subarray(i,i+0x8000)); return btoa(s).replace(/\+/g,"-").replace(/\//g,"_").replace(/=+$/,""); }
function unb64u(s){ s=s.replace(/-/g,"+").replace(/_/g,"/"); while(s.length%4) s+="="; var b=atob(s), u=new Uint8Array(b.length); for(var i=0;i<b.length;i++) u[i]=b.charCodeAt(i); return u; }
function utf8(s){ if(window.TextEncoder) return new TextEncoder().encode(s); var e=unescape(encodeURIComponent(s)), u=new Uint8Array(e.length); for(var i=0;i<e.length;i++) u[i]=e.charCodeAt(i); return u; }
function unutf8(u){ if(window.TextDecoder) return new TextDecoder().decode(u); var s=""; for(var i=0;i<u.length;i++) s+=String.fromCharCode(u[i]); return decodeURIComponent(escape(s)); }
function sum(s){ var h=2166136261; for(var i=0;i<s.length;i++){ h^=s.charCodeAt(i); h=Math.imul(h,16777619); } return (h>>>0).toString(36); }
function pipe(bytes,stream){
  var w=stream.writable.getWriter(); w.write(bytes); w.close();
  return new Response(stream.readable).arrayBuffer().then(function(b){ return new Uint8Array(b); });
}
function collect(){
  var d={}, names=[];
  TOOLS.forEach(function(t){ var any=false; t.keys.forEach(function(K){ var v=readKey(K); if(v===undefined) return; if(K[1]==="set"){ d[K[0]]=v; return; } if(!isEmpty(v)){ d[K[0]]=v; any=true; } }); if(any) names.push(t.name); });
  return {d:d,names:names};
}
function makeCode(){
  var c=collect(), json=JSON.stringify({v:2,a:APP,t:Date.now(),d:c.d}), raw=utf8(json);
  function fin(tag,bytes){ var body=tag+b64u(bytes); return {code:PRE+APP+"."+body+"."+sum(body),names:c.names}; }
  if(typeof CompressionStream==="function"){
    try{ return pipe(raw,new CompressionStream("deflate-raw")).then(function(z){ return fin("Z",z); },function(){ return fin("U",raw); }); }catch(e){}
  }
  return Promise.resolve(fin("U",raw));
}
/* liest einen Code; Ergebnis {ok:true,data} oder {ok:false,why} */
function readCode(txt){
  var c=String(txt||"").replace(/[\s\u200b\u00ad"'„“”]+/g,"");
  if(!c) return Promise.resolve({ok:false,why:"empty"});
  if(c.indexOf("LZ1:")===0) return Promise.resolve(readLegacyLZ(c));
  if(c.indexOf("TT1.")===0) return Promise.resolve(readLegacyTT(c));
  var i=c.indexOf(PRE); if(i<0) return Promise.resolve({ok:false,why:"format"});
  var p=c.slice(i+PRE.length).split(".");
  if(p.length!==3||p[1].length<2) return Promise.resolve({ok:false,why:"cut"});
  if(sum(p[1])!==p[2]) return Promise.resolve({ok:false,why:"cut"});
  if(p[0]!==APP&&!OLDAPP[p[0]]) return Promise.resolve({ok:false,why:"app",app:p[0]});
  var tag=p[1].charAt(0), bytes;
  try{ bytes=unb64u(p[1].slice(1)); }catch(e){ return Promise.resolve({ok:false,why:"cut"}); }
  function parse(u){
    try{ var j=JSON.parse(unutf8(u)); if(!j||(j.a!==APP&&!OLDAPP[j.a])||!isObj(j.d)) return {ok:false,why:"format"}; return {ok:true,data:j.d,t:+j.t||0}; }
    catch(e){ return {ok:false,why:"format"}; }
  }
  if(tag==="U") return Promise.resolve(parse(bytes));
  if(tag!=="Z") return Promise.resolve({ok:false,why:"format"});
  if(typeof DecompressionStream!=="function") return Promise.resolve({ok:false,why:"old"});
  try{ return pipe(bytes,new DecompressionStream("deflate-raw")).then(parse,function(){ return {ok:false,why:"cut"}; }); }
  catch(e){ return Promise.resolve({ok:false,why:"old"}); }
}
/* alte Lernziele-Codes: LZ1:<Stapel=Daten~…>:<Prüfsumme>, je 3 Karten ein Zeichen */
function readLegacyLZ(c){
  var p=c.split(":"), h=7, i, o={}, AB="ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_";
  if(p.length!==3) return {ok:false,why:"cut"};
  for(i=0;i<p[1].length;i++) h=(h*31+p[1].charCodeAt(i))>>>0;
  if(h.toString(36)!==p[2]) return {ok:false,why:"cut"};
  p[1].split("~").forEach(function(e){ var a=e.split("="); if(a.length===2) o[a[0]]=a[1].split("").map(function(x){ return ("00"+Math.max(0,AB.indexOf(x)).toString(4)).slice(-3); }).join("").replace(/0+$/,""); });
  return {ok:true,data:{lzR1:o},t:0};
}
/* alte Tipptrainer-Codes (TT1.…) bleiben gültig */
function readLegacyTT(c){
  if(!BY.tt) return {ok:false,why:"app",app:"gw"};
  try{
    var d=JSON.parse(decodeURIComponent(escape(atob(c.slice(4)))));
    if(!d||!Array.isArray(d.m)||!Array.isArray(d.h)) return {ok:false,why:"format"};
    var m={}, h={}; d.m.slice(0,40000).forEach(function(k){ if(typeof k==="string") m[k]=1; }); d.h.slice(0,40000).forEach(function(k){ if(typeof k==="string") h[k]=1; });
    var out={ttProg1:{v:1,m:m,h:h,n:{rounds:(d.n&&d.n.rounds)|0,words:(d.n&&d.n.words)|0},round:null}};
    if(isObj(d.best)) out.ttBest1={wpm:Math.min(+d.best.wpm||0,400),acc:d.best.acc|0,score:Math.min(Math.round(+d.best.score||0),1e7)};
    return {ok:true,data:out,t:0};
  }catch(e){ return {ok:false,why:"cut"}; }
}
function applyData(data){
  if(window.GWDone) window.GWDone.reload();
  var n=0, rl=window.GWRang; if(rl) rl.off=true;   /* übernommene Stände sind keine neuen Ranglistenpunkte */
  TOOLS.forEach(function(t){ t.keys.forEach(function(K){
    if(!Object.prototype.hasOwnProperty.call(data,K[0])) return;
    var inc=data[K[0]]; if(inc==null) return;
    if(K[2]){ if(typeof inc!=="string"||inc.length>200) return; }
    var cur=readKey(K), m=mergeKey(K[1],cur,inc);
    if(writeKey(K,m)) n++;
  }); });
  if(rl) rl.off=false;
  if(window.GWDone) window.GWDone.reload();   /* Verzeichnis der gelösten Fragen neu lesen */
  return n;
}
function whyText(r){
  if(r.why==="empty") return "Bitte füge zuerst deinen Code ein.";
  if(r.why==="cut") return "Der Code ist unvollständig oder wurde verändert. Bitte kopiere ihn noch einmal ganz, vom ersten bis zum letzten Zeichen.";
  if(r.why==="app") return "Dieser Code gehört zu einer anderen Seite ("+((APPS[r.app]&&APPS[r.app].name)||"unbekannt")+"). Bitte füge ihn dort ein.";
  if(r.why==="old") return "Dieser Browser ist zu alt, um den Code zu lesen. Bitte aktualisiere den Browser oder nutze einen anderen.";
  return "Das ist kein gültiger Fortschritts-Code. Er beginnt mit „ITG2.“.";
}

/* ---------- Leiste ---------- */
var cssDone=false;
function css(){
  if(cssDone) return; cssDone=true;
  var s=document.createElement("style");
  s.textContent=
   ".gwp{margin:14px 0 4px;padding:12px 14px;border:1px solid var(--line,#243443);border-radius:12px;background:var(--bg,#0A0F14);color:var(--text,#E8F0F5);font:400 14px/1.5 var(--body,system-ui,sans-serif);text-align:left}"
  +".gwp-h{display:flex;flex-wrap:wrap;gap:6px 10px;align-items:baseline;margin:0 0 8px;font-weight:600}"
  +".gwp-st{font-weight:500;font-size:13px;color:var(--ok,#3DDC97)}.gwp-st.bad{color:var(--warn,#FFD27A)}"
  +".gwp-row{display:flex;flex-wrap:wrap;gap:8px}"
  +".gwp-b{display:inline-flex;align-items:center;justify-content:center;min-height:38px;padding:7px 13px;border-radius:9px;border:1px solid var(--line,#243443);background:var(--surface2,#17232F);color:var(--text,#E8F0F5);font:500 13.5px var(--body,system-ui,sans-serif);cursor:pointer}"
  +".gwp-b:hover{border-color:var(--accent,#00B2CA)}.gwp-b:focus-visible{outline:2px solid var(--accent,#00B2CA);outline-offset:2px}"
  +".gwp-b.key{background:var(--accent,#00B2CA);border-color:var(--accent,#00B2CA);color:var(--accent-ink,#031E24);font-weight:600}"
  +".gwp-b.arm{border-color:var(--bad,#FF8A80);color:var(--bad,#FF8A80)}"
  +".gwp-note{margin:8px 0 0;font-size:13px;color:var(--muted,#93A8B8)}"
  +".gwp-p{margin:12px 0 0;padding-top:12px;border-top:1px solid var(--line,#243443)}"
  +".gwp-p label{display:block;font-weight:600;margin:0 0 4px}"
  +".gwp-p textarea{display:block;width:100%;box-sizing:border-box;margin:0 0 8px;padding:10px;border-radius:10px;border:1px solid var(--line,#243443);background:var(--surface,#111923);color:var(--text,#E8F0F5);font:500 13px/1.4 var(--mono,ui-monospace,monospace);word-break:break-all;resize:vertical}"
  +".gwp-p ol{margin:0 0 10px;padding-left:20px;font-size:13.5px;color:var(--muted,#93A8B8)}.gwp-p ol b{color:var(--text,#E8F0F5);font-weight:600}"
  +".gwp-msg{flex-basis:100%;min-height:1.3em;font-size:13.5px;color:var(--ok,#3DDC97)}.gwp-msg.bad{color:var(--bad,#FF8A80)}"
  +"@media (pointer:coarse){.gwp-b{min-height:44px}}"
  +":fullscreen .gwp{display:none}";
  document.head.appendChild(s);
}
var uid=0;
function esc(s){ return String(s).replace(/[&<>"]/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]; }); }
function copy(text,ta,cb){
  function fb(){ try{ ta.focus(); ta.select(); ta.setSelectionRange(0,text.length); cb(document.execCommand("copy")); }catch(e){ cb(false); } }
  try{ if(navigator.clipboard&&navigator.clipboard.writeText) navigator.clipboard.writeText(text).then(function(){ cb(true); },fb); else fb(); }catch(e){ fb(); }
}
function reloadSoon(){ setTimeout(function(){ try{ location.reload(); }catch(e){} },900); }
function mount(box){
  var id=box.getAttribute("data-gwp"), tool=BY[id]; if(!tool||box.getAttribute("data-gwp-on")) return;
  box.setAttribute("data-gwp-on","1"); css();
  var n=++uid, others=TOOLS.length>1;
  box.className=(box.className?box.className+" ":"")+"gwp";
  box.innerHTML='<div class="gwp-h"><span>Fortschritt</span><span class="gwp-st'+(storeOk?'':' bad')+'">'+(storeOk?'✓ wird automatisch in diesem Browser gespeichert':'⚠ Dieser Browser speichert hier nichts (z. B. privates Fenster). Sichere deinen Stand mit dem Code.')+'</span></div>'
    +'<div class="gwp-row"><button type="button" class="gwp-b" data-a="out">Fortschritt sichern (Code)</button><button type="button" class="gwp-b" data-a="in">Fortschritt laden (Code)</button><button type="button" class="gwp-b" data-a="del">Fortschritt löschen</button></div>'
    +'<div class="gwp-p" hidden></div>'
    +'<p class="gwp-note">Der Stand bleibt nur in diesem Browser auf diesem Gerät. Für ein anderes Gerät, zum Beispiel dein Smartphone, erstellst du hier einen Code und gibst ihn dort ein. Ein Code gilt für das ganze Gateway: Quiz, Kurse, Lernziele, Wortliste und Wiederholungen. Er enthält deine Lernstände und die Wörter aus deiner Wortliste und wird nirgends hochgeladen.</p>';
  var panel=box.querySelector(".gwp-p"), arm=0, armT=0, delB=box.querySelector('[data-a="del"]');
  function close(){ panel.hidden=true; panel.innerHTML=""; }
  function disarm(){ arm=0; clearTimeout(armT); delB.textContent="Fortschritt löschen"; delB.classList.remove("arm"); }
  function say(t,bad){ var m=panel.querySelector(".gwp-msg"); if(m){ m.textContent=t; m.className="gwp-msg"+(bad?" bad":""); } }
  function out(){
    panel.hidden=false;
    panel.innerHTML='<label for="gwpT'+n+'">Dein Fortschritts-Code</label><textarea id="gwpT'+n+'" readonly rows="4" aria-describedby="gwpH'+n+'"></textarea>'
      +'<ol id="gwpH'+n+'"><li><b>Code kopieren</b> und an dich selbst schicken, zum Beispiel per E-Mail, Messenger oder Notiz-App.</li><li>Auf dem anderen Gerät die Seite „Mikrolernen“ oder ein Quiz öffnen und auf <b>Fortschritt laden (Code)</b> tippen.</li><li>Code einfügen und laden. Du machst dort weiter, wo du hier aufgehört hast.</li></ol>'
      +'<div class="gwp-row"><button type="button" class="gwp-b key" data-a="copy">Code kopieren</button><button type="button" class="gwp-b" data-a="close">Schließen</button><span class="gwp-msg" role="status" aria-live="polite"></span></div>';
    var ta=panel.querySelector("textarea"); ta.value="Der Code wird erstellt …";
    makeCode().then(function(r){
      if(!panel.contains(ta)) return;
      ta.value=r.code;
      say(r.names.length?(others?"Enthalten: "+r.names.join(", ")+".":"Stand von jetzt, "+r.code.length.toLocaleString("de-DE")+" Zeichen."):"Es gibt noch keinen Fortschritt. Der Code enthält nur deine Einstellungen.",!r.names.length);
    });
  }
  function inp(){
    panel.hidden=false;
    panel.innerHTML='<label for="gwpT'+n+'">Fortschritts-Code einfügen</label><textarea id="gwpT'+n+'" rows="4" spellcheck="false" autocomplete="off" autocapitalize="off" placeholder="ITG2. …"></textarea>'
      +'<p class="gwp-note" style="margin:0 0 10px">Der Code wird mit dem Stand auf diesem Gerät zusammengeführt: Es zählt jeweils der höhere Stand, es geht nichts verloren. Ein angefangener Test wird aus dem Code übernommen, wenn er neuer ist.</p>'
      +'<div class="gwp-row"><button type="button" class="gwp-b key" data-a="load">Fortschritt laden</button><button type="button" class="gwp-b" data-a="close">Schließen</button><span class="gwp-msg" role="status" aria-live="polite"></span></div>';
    try{ panel.querySelector("textarea").focus({preventScroll:true}); }catch(e){}
  }
  box.addEventListener("click",function(e){
    var b=e.target.closest("button[data-a]"); if(!b||!box.contains(b)) return;
    var a=b.getAttribute("data-a");
    if(a!=="del") disarm();
    if(a==="out") out();
    else if(a==="in") inp();
    else if(a==="close") close();
    else if(a==="copy"){ var ta=panel.querySelector("textarea"); copy(ta.value,ta,function(ok){ say(ok?"Kopiert. Schick dir den Code jetzt selbst und füge ihn auf dem anderen Gerät ein.":"Kopieren ging nicht. Bitte markiere den Code und kopiere ihn von Hand.",!ok); }); }
    else if(a==="load"){
      b.disabled=true;
      readCode(panel.querySelector("textarea").value).then(function(r){
        if(!r.ok){ b.disabled=false; say(whyText(r),true); return; }
        var k=applyData(r.data);
        if(!k){ b.disabled=false; say(storeOk?"Dieser Code enthält keinen Fortschritt.":"Dieser Browser kann hier nichts speichern.",true); return; }
        say("Fortschritt geladen. Die Seite lädt jetzt neu. Falls nicht, lade sie bitte selbst neu.");
        fire("load"); reloadSoon();
      });
    }
    else if(a==="del"){
      if(!arm){ close(); arm=1; delB.textContent="Wirklich löschen ("+tool.name+")? Noch einmal tippen"; delB.classList.add("arm"); armT=setTimeout(disarm,6000); return; }
      disarm(); tool.keys.forEach(function(K){ if(K[1]!=="set"&&K[3]!=="keep") del(K[0]); });
      panel.hidden=false; panel.innerHTML='<div class="gwp-row"><span class="gwp-msg" role="status">Fortschritt gelöscht ('+esc(tool.name)+'). Die Seite lädt jetzt neu.</span></div>';
      fire("delete"); reloadSoon();
    }
  });
}
var subs=[];
function fire(what){ subs.forEach(function(f){ try{ f(what); }catch(e){} }); }
function scan(root){
  var L=(root||document).querySelectorAll("[data-gwp]:not([data-gwp-on])");
  for(var i=0;i<L.length;i++) mount(L[i]);
}
var pend=false;
function later(){ if(pend) return; pend=true; (window.requestAnimationFrame||setTimeout)(function(){ pend=false; scan(); }); }
function boot(){
  scan();
  try{ new MutationObserver(later).observe(document.body,{childList:true,subtree:true}); }catch(e){}
}
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",boot); else boot();

window.GWProg={app:APP,tools:TOOLS,ok:storeOk,get:get,set:set,del:del,scan:scan,makeCode:makeCode,readCode:readCode,applyData:applyData,merge:mergeKey,
  on:function(f){ subs.push(f); },
  slot:function(id){ return '<div data-gwp="'+id+'"></div>'; }};
})();
