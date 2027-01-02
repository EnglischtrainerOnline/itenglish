(function(){
"use strict";
/* Prüfungstrainer (Seite #pruefung, Wurzel #xExam, Klassen "px-").
   Fragen: dieselben Dateien wie der Tests (qindex.json + q-<Lernfeld>.json, je Thema bis zu 50 Fragen {q,o,a,e}).
   Wird eine Zusatzfrage an ihrer Stelle ersetzt: version der Datei erhöhen und bei der Frage "rev":<version> eintragen, dann vergisst der Trainer alte Ergebnisse dazu einmal (P.xv, xv in pxRun1).
   Zusätzliche Prüfungsfragen: exam-pool.json, Form {"version":1,"sets":[{"id":"ap1-2025","name":"…","profiles":["ap1"],"q":[{"q":"…","o":["…","…","…","…"],"a":0,"e":"…"}]}]}.
   Fallprüfung (offene Aufgaben mit Selbstbewertung): fallpruefung.js, hier nur eingebunden. Ebenso die Englischtexte (englischtext.js), die Projektpräsentation (vortrag.js) und das Fachgespräch (fachgespraech.js).
   Drei Wege: Prüfungssimulation (Zeitlimit, Auswertung mit IHK-Notenschlüssel; S.strict=1: Rückmeldung erst am Ende), Training (sofortige Rückmeldung), Fehlertraining.
   Speicher: pxProg1 (Stand je Frage [richtig, falsch], letzte Prüfungen, gemeldete Fragen, d = Wiederholungstermine), pxRun1 (offene Prüfung), pxSet1 (Auswahl). */
var ROOT_ID="xExam", ROUTE="pruefung", SET_KEY="pxSet1", PROG_KEY="pxProg1", RUN_KEY="pxRun1";
var PROFILES=[
  {id:"all",short:"Alle Lernfelder",name:"Alle Lernfelder im Themenpool",all:true},
  {id:"ap1",short:"AP1",name:"Abschlussprüfung Teil 1 (AP1): Lernfelder 1 bis 6",lfs:["LF1","LF2","LF3","LF4","LF5","LF6"]},
  {id:"fiae",short:"AP2 FIAE",name:"Abschlussprüfung Teil 2, Anwendungsentwicklung: Lernfelder 7 bis 9 und 10a bis 12a",lfs:["LF7","LF8","LF9","LF10a","LF11a","LF12a"]},
  {id:"fisi",short:"AP2 FISI",name:"Abschlussprüfung Teil 2, Systemintegration: Lernfelder 7 bis 9 und 10b bis 12b",lfs:["LF7","LF8","LF9","LF10b","LF11b","LF12b"]},
  {id:"itsm",short:"IT-System-Management",name:"Kaufleute für IT-System-Management: Lernfelder 7 bis 13",pre:"ITSM"},
  {id:"bm",short:"Büromanagement",name:"Kaufleute für Büromanagement: alle Lernfelder",pre:"BM-"},
  {id:"own",short:"Eigene Auswahl",name:"Eigene Auswahl (Lernfelder und Zusatzqualifikationen frei wählen)",lfs:[]}
];
var LENS=[[20,30],[40,60],[60,90]];           /* Fragen, Minuten */
var GRADES=[[92,1,"sehr gut"],[81,2,"gut"],[67,3,"befriedigend"],[50,4,"ausreichend"],[30,5,"mangelhaft"],[0,6,"ungenügend"]];
var MAX_EXAM=12, MAX_TRAIN=6, MAX_WEAK=10;   /* so viele Lernfeld-Dateien werden pro Runde höchstens geladen */
var S={v:2,prof:"all",own:[],scope:"core",len:40,strict:0,tn:10,lf:"",top:"",tab:"q"};
/* Startseite in vier Registern. Direkt aufrufen: #pruefung?tab=fragen, ?tab=englischtexte, ?tab=fall, ?tab=muendlich. tab = Schlüssel in pxSet1 */
var TABS=[["q","Fragen","fragen"],["text","Englischtexte","englischtexte"],["case","Fallprüfung","fall"],["oral","Mündliche Prüfung","muendlich"]];
var P={v:1,q:{},d:{},ex:[],fl:[],n:0};
var GAPS=[0,1,3,7,21], DUE_N=20;         /* Abstand in Tagen je Stufe 1 bis 4 (Stufe 5 = fertig); Fragen pro Wiederholungsrunde */
var IDX=null, LFS=[], LF={}, CACHE={}, PEND={}, EXTRA=[], XV=0;
var root=null, built=false, loading=false, el={}, R=null, LAST=null, isFull=false, tmr=0, sofa=null, SQ=null, busy=false, CX=null;
var LETTERS=["A","B","C","D"];

/* Prüfungsraum (examroom.js): Wand, Uhr, Whiteboard, Papier. Fehlt die Datei, läuft der Trainer ohne. */
function room(st,d){ var g=window.GWExamRoom; if(g) try{ g.show(st,d); }catch(e){} }

/* ---------- Helfer ---------- */
function esc(x){ return String(x==null?"":x).replace(/[&<>"']/g,function(c){ return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c]; }); }
function shuffle(a){ a=a.slice(); for(var i=a.length-1;i>0;i--){ var j=Math.floor(Math.random()*(i+1)),t=a[i]; a[i]=a[j]; a[j]=t; } return a; }
function load(k){ try{ var v=localStorage.getItem(k); return v?JSON.parse(v):null; }catch(e){ return null; } }
function save(k,v){ try{ localStorage.setItem(k,JSON.stringify(v)); }catch(e){} }
function drop(k){ try{ localStorage.removeItem(k); }catch(e){} }
function nf(n){ return String(Math.round(n)).replace(/\B(?=(\d{3})+(?!\d))/g,"."); }
function reduced(){ try{ return window.matchMedia("(prefers-reduced-motion: reduce)").matches; }catch(e){ return false; } }
function mmss(s){ s=Math.max(0,Math.round(s)); var m=Math.floor(s/60), r=s%60; return (m<10?"0":"")+m+":"+(r<10?"0":"")+r; }
function dateDe(ts){ var d=new Date(ts); return d.getDate()+"."+(d.getMonth()+1)+"."+d.getFullYear(); }
function grade(pct){ for(var i=0;i<GRADES.length;i++) if(pct>=GRADES[i][0]) return GRADES[i]; return GRADES[5]; }
function prof(id){ if(/^lf:/.test(String(id))){ var x=String(id).slice(3), l=LF[x]; if(l) return {id:id,short:x.replace(/^X-/,""),name:x.replace(/^X-/,"")+": "+l.name,lfs:[x]}; } for(var i=0;i<PROFILES.length;i++) if(PROFILES[i].id===id) return PROFILES[i]; return PROFILES[0]; }
function tkey(lf,t){ return lf+"/"+t.s.charAt(0)+t.n; }
function inScope(t){ return S.scope==="all"||t.s==="core"; }
function onPage(){ return location.hash.slice(1).split("?")[0]===ROUTE; }

/* Lernfelder der gewählten Prüfung */
function profLfs(id){
  var p=prof(id||S.prof), out;
  if(p.all) return LFS.map(function(l){ return l.id; });
  if(p.id==="own") out=S.own.slice();
  else if(p.pre) out=LFS.filter(function(l){ return l.id.indexOf(p.pre)===0; }).map(function(l){ return l.id; });
  else out=p.lfs.slice();
  EXTRA.forEach(function(x){ if(p.id!=="own"&&x.profiles.indexOf(p.id)>=0) out.push(x.id); });
  return out.filter(function(id){ return !!LF[id]; });
}
function selLfs(){ var a=profLfs(); if(S.lf&&a.indexOf(S.lf)>=0) return [S.lf]; return a; }
function topicsOf(lfId,whole){ var l=LF[lfId]; if(!l) return []; return l.topics.map(function(t,i){ return {t:t,i:i}; }).filter(function(o){ return inScope(o.t)&&(whole||!S.top||S.lf!==lfId||tkey(lfId,o.t)===S.top); }); }

/* ---------- Stand je Frage: [richtig, falsch]. sicher = öfter richtig als falsch; offen = mindestens so oft falsch wie richtig ---------- */
function st(tk,qi){ var o=P.q[tk]; return o?o[qi]:null; }
function state(tk,qi){ var r=st(tk,qi); if(!r) return 0; return r[0]>r[1]?2:1; }   /* 0 neu, 1 offen, 2 sicher */
/* Gelöste Fragen (geloest.js): P.np zählt die Fragen, die hier zum ersten Mal richtig beantwortet wurden; nur sie geben Ranglistenpunkte (Zeile pxProg1 in rangliste.js).
   Im Training kommen gelöste Fragen nicht mehr. Prüfungssimulation, Fehlertraining und Wiederholung zeigen sie weiter, ohne neue Punkte. */
var FREE=false;
function DN(){ return window.GWDone; }
function qd(r){ return DN().id(r.q.q,r.q.o[r.q.a]); }
function solved(r){ var x=st(r.tk,r.qi); return !!(x&&x[0]>0)||(!!DN()&&DN().has(qd(r))); }
function record(ref,ok){
  if(window.GWWort) GWWort.note(R,ref.q.q,ref.q.o[ref.q.a]);
  var o=P.q[ref.tk]||(P.q[ref.tk]={}), r=o[ref.qi]||(o[ref.qi]=[0,0]);
  if(ok){ if(DN()?(DN().add(qd(ref))&&!r[0]):!r[0]) P.np=(+P.np||0)+1; else if(DN()) DN().add(qd(ref)); }
  if(ok) r[0]++; else r[1]++;
  P.n++; plan(ref,ok);
}
/* ---------- Wiederholungstermine ----------
   P.d[Thema][Frage] = Tag der letzten Planung * 10 + Stufe. Eine einzige Zahl in einem eigenen Feld: Beim Laden eines Codes gewinnt so der neuere Stand (progress.js, "max").
   Falsch -> Stufe 1 (morgen). Zum ersten Mal richtig -> Stufe 2 (3 Tage). Am Termin richtig -> eine Stufe weiter (7, dann 21 Tage, dann fertig). Vor dem Termin richtig -> Termin bleibt. */
function today(){ var d=new Date(); return Math.floor((d.getTime()-d.getTimezoneOffset()*60000)/864e5); }
function planOf(tk,qi){ var o=P.d[tk]; return o&&o[qi]||0; }
function dueDay(x){ var l=x%10; return l>=GAPS.length?Infinity:Math.floor(x/10)+GAPS[l]; }
/* fällig am … ; ältere Einträge ohne Termin: offene Fragen sofort, sichere gar nicht */
function dueOf(tk,qi){ var x=planOf(tk,qi); return x?dueDay(x):state(tk,qi)===1?0:Infinity; }
function plan(ref,ok){
  var o=P.d[ref.tk]||(P.d[ref.tk]={}), x=o[ref.qi]||0, t=today(), r=st(ref.tk,ref.qi);
  if(!ok) o[ref.qi]=t*10+1;
  else if(!x) o[ref.qi]=t*10+(r&&r[1]>0?1:2);
  else if(dueDay(x)<=t) o[ref.qi]=t*10+Math.min(GAPS.length,x%10+1);
}
function inDays(n){ return n<=0?"heute":n===1?"morgen":"in "+n+" Tagen"; }
function nextText(ref){ var d=dueOf(ref.tk,ref.qi); return d===Infinity?"Diese Frage sitzt. Sie kommt nicht mehr automatisch zur Wiederholung.":"Diese Frage kommt "+inDays(d-today())+" wieder."; }
/* alle Lernfelder, unabhängig von der Auswahl: fällige Fragen (älteste zuerst) und der nächste Termin */
function dueList(){
  var t=today(), list=[], next=Infinity, nn=0;
  LFS.forEach(function(l){ l.topics.forEach(function(tp,ti){ var tk=tkey(l.id,tp), o=P.q[tk]; if(!o) return;
    Object.keys(o).forEach(function(k){ if(+k>=tp.all) return; var d=dueOf(tk,k); if(d<=t) list.push({lf:l.id,ti:ti,qi:+k,d:d,r:Math.random()}); else if(d<next){ next=d; nn=1; } else if(d===next&&d!==Infinity) nn++; }); }); });
  list.sort(function(a,b){ return a.d-b.d||a.r-b.r; });
  return {list:list,next:next,nn:nn};
}
function startDue(){
  if(busy) return; var pick=[], lfs=[];
  dueList().list.some(function(x){ if(lfs.indexOf(x.lf)<0){ if(lfs.length>=MAX_WEAK) return false; lfs.push(x.lf); } pick.push(x); return pick.length>=DUE_N; });
  if(!pick.length){ paintStart(); return; }
  startTraining("due",pick,lfs);
}
function dueHtml(){
  var u=dueList(), n=u.list.length;
  if(n) return '<div class="px-due"><p><b>Heute fällig: '+nf(n)+(n===1?" Frage":" Fragen")+'</b>Kurz wiederholen, damit du sie behältst. Eine Runde hat höchstens '+DUE_N+' Fragen.</p><button type="button" class="px-btn px-go" data-act="due">Jetzt wiederholen</button></div>';
  if(u.next<Infinity) return '<div class="px-due px-dueok"><p><b>Heute ist nichts mehr fällig.</b>Nächste Wiederholung: '+inDays(u.next-today())+', '+nf(u.nn)+(u.nn===1?" Frage":" Fragen")+'.</p></div>';
  return "";
}
function saveProg(){ save(PROG_KEY,P); }
/* Zahlen je Lernfeld, ohne die Fragendateien zu laden */
function lfStats(lfId){
  var l=LF[lfId], tot=0, ok=0, weak=0; if(!l) return {tot:0,ok:0,weak:0};
  l.topics.forEach(function(t){ if(!inScope(t)) return; tot+=t.all; var o=P.q[tkey(lfId,t)]; if(!o) return;
    Object.keys(o).forEach(function(k){ if(+k<t.all){ if(o[k][0]>o[k][1]) ok++; else weak++; } }); });
  return {tot:tot,ok:ok,weak:weak};
}
/* Bei großer Auswahl nur einen Teil der Lernfelder laden: zuerst die mit offenen Fragen, sonst zufällig */
function pickLfs(lfs,max,weakFirst,weakOnly){
  var a=lfs.map(function(id){ return {id:id,w:(weakFirst||weakOnly)?lfStats(id).weak:0,r:Math.random()}; });
  if(weakOnly) a=a.filter(function(o){ return o.w>0; });
  if(a.length<=max) return a.map(function(o){ return o.id; });
  a.sort(function(x,y){ return ((y.w>0)-(x.w>0))||(x.r-y.r); });
  var keep={}; a.slice(0,max).forEach(function(o){ keep[o.id]=1; });
  return lfs.filter(function(id){ return keep[id]; });
}
function weakCount(lfs){ var n=0; lfs.forEach(function(id){ n+=lfStats(id).weak; }); return n; }

/* ---------- Daten laden ---------- */
function getJson(u,cache){ return fetch(u,{cache:cache||"no-cache"}).then(function(r){ if(!r.ok) throw new Error(u); return r.json(); }); }
function loadLF(id){
  if(CACHE[id]) return Promise.resolve(CACHE[id]);
  if(PEND[id]) return PEND[id];
  PEND[id]=getJson("q-"+id+".json?v="+encodeURIComponent(String(IDX.version||"")),"force-cache").then(function(d){ CACHE[id]=d; delete PEND[id]; return d; },function(e){ delete PEND[id]; throw e; });
  return PEND[id];
}
function loadAll(ids){ return Promise.all(ids.map(loadLF)); }
function ref(lfId,ti,qi){
  var d=CACHE[lfId], t=d&&d.topics[ti], q=t&&t.q[qi]; if(!q) return null;
  return {lf:lfId,ti:ti,qi:qi,tk:tkey(lfId,t),topic:t.t,q:q};
}
function poolOf(lfs){
  var out=[];
  lfs.forEach(function(id){ topicsOf(id).forEach(function(o){ var t=CACHE[id]&&CACHE[id].topics[o.i]; if(!t) return; for(var k=0;k<t.q.length;k++) out.push(ref(id,o.i,k)); }); });
  return out;
}
/* dieselbe Frage (gleicher Text, gleiche richtige Antwort) steht in manchen Themen mehrfach: pro Runde nur einmal */
function sameKey(r){ return (r.q.q+"|"+r.q.o[r.q.a]).toLowerCase().replace(/\s+/g," "); }
/* reine Übersetzungsfragen (Deutsch <-> Englisch) kommen in der Prüfungssimulation nicht vor, im Training schon */
var TR1=/^\s*translate\b|which translation|translation of ["\u201c\u201e]|correct translation|german translation|\bin german\b|\bgerman (?:word|term|for)\b|^how do you say\b.*\bin english\b|\benglish (?:word|term|phrase) for\b/i,
    TR2=/^which (?:english )?(?:word|term|phrase|verb|expression|linking phrase|preposition|adjective|noun) means ["\u201c\u201e]([^"\u201d\u201c]+)["\u201d\u201c]/i,
    TR_EN=/\b(to|a|an|the|of|for|and|is|at|by|with|that|not|or|it|be|same|because|before|after|having|something|very|more)\b/i,
    TR_DE=/[\u00e4\u00f6\u00fc\u00df]|\b(der|die|das|den|dem|ein|eine|einen|und|zu|zur|zum|im|auf|vor|nach|von|mit|f\u00fcr)\b/i;
function isTrans(q){
  var s=String(q&&q.q||""); if(TR1.test(s)) return true;
  var m=TR2.exec(s); if(!m) return false;
  return !(TR_EN.test(m[1])&&!TR_DE.test(m[1]));
}
function perm(){ return shuffle([0,1,2,3]); }
function item(r,p){ return {ref:r,perm:p||perm()}; }

/* ---------- Prüfung zusammenstellen: gleich viele Fragen je Lernfeld, breit über die Themen verteilt ---------- */
function buildExam(lfs,n){
  var per={}, order=shuffle(lfs), i, picked=[], seenQ={}, dupQ=window.GWDup?window.GWDup():null;
  for(i=0;i<n;i++){ var id=order[i%order.length]; per[id]=(per[id]||0)+1; }
  lfs.forEach(function(id){
    var want=per[id]||0, tops=shuffle(topicsOf(id,true)), used={}, got=0, guard=0;
    while(got<want&&tops.length&&guard<want*40){
      var o=tops[guard%tops.length], t=CACHE[id].topics[o.i], qi=Math.floor(Math.random()*t.q.length), key=o.i+":"+qi; guard++;
      if(used[key]) continue; used[key]=1; var rf=ref(id,o.i,qi); if(!rf||isTrans(rf.q)) continue; var sk=sameKey(rf); if(seenQ[sk]||(dupQ&&dupQ.seen(rf.q.q,rf.q.o[rf.q.a]))) continue; seenQ[sk]=1; picked.push(item(rf)); got++;
    }
  });
  return shuffle(picked);
}
/* Training: offene Fragen zuerst, dann neue, dann sichere */
function buildTraining(lfs,n,onlyWeak){
  var pool=poolOf(lfs).map(function(r){ var s=state(r.tk,r.qi); return {r:r,s:s,k:(s===1?0:s===0?1:2)+Math.random()*0.9}; });
  if(onlyWeak) pool=pool.filter(function(o){ return o.s===1; });
  else if(!FREE) pool=pool.filter(function(o){ return !solved(o.r); });
  pool.sort(function(a,b){ return a.k-b.k; });
  var seenQ={}, pick=[], dupQ=window.GWDup?window.GWDup():null;
  for(var i=0;i<pool.length&&pick.length<n;i++){ var sk=sameKey(pool[i].r); if(seenQ[sk]||(dupQ&&dupQ.seen(pool[i].r.q.q,pool[i].r.q.o[pool[i].r.q.a]))) continue; seenQ[sk]=1; pick.push(pool[i]); }
  return shuffle(pick).map(function(o){ return item(o.r); });
}

/* ---------- Aussehen ---------- */
var X="#xExam ";
var CSS=""
+"#xExam{--px-bad:#FF7A7A;--px-gold:#FFD166;margin-top:22px}"
+X+".px-card{background:var(--surface);border:1px solid var(--line);border-radius:14px;padding:16px;margin-top:16px}"
+X+"h3.px-h3{font:600 14px var(--display);letter-spacing:.12em;text-transform:uppercase;color:var(--muted);margin:22px 0 8px}"
+X+".px-lab{font:600 12px var(--display);letter-spacing:.1em;text-transform:uppercase;color:var(--muted)}"
+X+".px-f{display:flex;flex-direction:column;gap:6px;min-width:0;max-width:100%}"
+X+".px-row{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:flex-end;min-width:0}"
+X+"select.px-sel{font:400 15px var(--body);min-height:44px;width:560px;max-width:100%;padding:0 10px;border-radius:10px;border:1px solid var(--line);background:var(--bg);color:var(--text)}"
+X+"select.px-sel.px-main{border:2px solid var(--accent);font-weight:600}"
+X+"select.px-sel.px-mini{width:300px;min-height:38px;font-size:14px}"
+X+".px-seg{display:inline-flex;flex-wrap:wrap;background:var(--bg);border:1px solid var(--line);border-radius:10px;padding:3px;gap:2px}"
+X+".px-seg button{font:500 13.5px var(--body);min-height:36px;padding:0 12px;border:0;border-radius:8px;background:transparent;color:var(--muted);cursor:pointer}"
+X+".px-seg button:hover{color:var(--text)}"
+X+".px-seg button[aria-pressed=true]{background:var(--surface2);color:var(--text);box-shadow:0 0 0 1px var(--accent) inset}"
+X+".px-btn{display:inline-flex;align-items:center;justify-content:center;gap:6px;font:500 14px var(--body);min-height:40px;padding:0 14px;border-radius:10px;border:1px solid var(--line);background:var(--surface2);color:var(--text);cursor:pointer;text-decoration:none}"
+X+".px-btn:hover{border-color:var(--accent)}"
+X+".px-btn[aria-pressed=true]{border-color:var(--accent);color:var(--accent)}"
+X+".px-btn.px-go{background:var(--accent);border-color:var(--accent);color:var(--accent-ink);font-weight:600;min-height:46px;padding:0 22px;font-size:15.5px}"
+X+".px-btn.px-go:hover{filter:brightness(1.08)}"
+X+".px-btn:disabled{opacity:.45;cursor:default}"
+X+".px-btn.px-warn{border-color:var(--px-gold);color:var(--px-gold)}"
+X+".px-info{margin:0;font-size:13.5px;color:var(--muted)}"+X+".px-info b{color:var(--text);font-weight:600}"
+X+".px-arena{position:relative;scroll-margin-top:84px}"
+X+".px-stage{position:relative;padding:18px 16px 16px;background:var(--surface);border:1px solid var(--line);border-radius:14px;min-height:260px}"
+X+".px-fsexit,"+X+".px-fsbar{display:none}"
+X+".px-fshint{display:flex;align-items:center;gap:8px;width:100%;margin:0 0 10px;padding:10px 14px;border-radius:10px;border:1px dashed var(--accent);background:transparent;color:var(--text);font:600 15px var(--body);cursor:pointer;text-align:left}"
+X+".px-fshint span{color:var(--accent);font-size:18px}"
+X+".px-arena.px-full{position:fixed;inset:0;z-index:9000;background:var(--bg);overflow:auto;padding:58px 18px 18px;display:flex;flex-direction:column}"
+X+".px-arena.px-full .px-stage{flex:0 0 auto;min-height:0;width:100%;max-width:1100px;margin:0 auto}"
+X+".px-arena.px-full .px-fshint{display:none}"
+X+".px-arena.px-full .px-fsexit{display:inline-flex;position:fixed;top:10px;right:14px;z-index:9001;align-items:center;gap:8px;min-height:38px;padding:0 14px;border-radius:10px;border:1px solid var(--accent);background:var(--surface);color:var(--text);font:600 14px var(--body);cursor:pointer}"
+X+".px-arena.px-full.px-train .px-fsbar{display:flex;flex-wrap:wrap;gap:8px 12px;align-items:center;width:100%;max-width:1100px;margin:10px auto 0;font-size:13px;color:var(--muted)}"
+X+"kbd{font:500 12px var(--mono);padding:1px 6px;border-radius:5px;border:1px solid var(--line);background:var(--bg);color:var(--muted)}"
/* Start */
+X+".px-resume{display:flex;flex-wrap:wrap;gap:10px 14px;align-items:center;padding:12px 14px;margin:0 0 16px;border-radius:12px;border:2px solid var(--px-gold);background:rgba(255,209,102,.07)}"
+X+".px-resume p{margin:0;flex:1 1 240px;font-size:15px}"
+X+".px-due{display:flex;flex-wrap:wrap;gap:10px 18px;align-items:center;padding:12px 16px;margin:0 0 16px;border-radius:4px;border:2px solid var(--accent);background:var(--bg)}"
+X+".px-due p{margin:0;flex:1 1 280px;font-size:15px;color:var(--muted)}"+X+".px-due p b{display:block;font:600 18px/1.35 var(--display);color:var(--text)}"+X+".px-due.px-dueok{border-width:1px;border-color:var(--line)}"+X+".px-due.px-dueok p b{font-size:16px}"
+X+".px-tabs{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);gap:6px;margin:0 0 20px;border-bottom:3px solid var(--accent)}"
+X+".px-tabs button{font:600 18px/1.25 var(--display);min-height:56px;padding:8px 10px;border:1px solid var(--line);border-bottom:0;border-radius:10px 10px 0 0;background:var(--surface2);color:var(--text);cursor:pointer;overflow-wrap:anywhere}"
+X+".px-tabs button small{display:block;margin-top:2px;font:500 14px/1.3 var(--body)}"
+X+".px-tabs button:hover{border-color:var(--accent)}"+X+".px-tabs button[aria-selected=true]{background:var(--accent);border-color:var(--accent);color:var(--bg)}"
+X+".px-panel[hidden]{display:none}"
+X+".px-modes{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:12px;margin-top:16px}"
+X+".px-mode{display:flex;flex-direction:column;gap:10px;padding:14px;border-radius:12px;border:1px solid var(--line);background:var(--bg);min-width:0}"
+X+".px-mode.px-first{border-color:var(--accent);box-shadow:0 0 26px rgba(0,178,202,.12)}"
+X+".px-mode h2{margin:0;font:600 19px var(--display);color:var(--text)}"
+X+".px-mode p{margin:0;font-size:14px;color:var(--muted);flex:1 1 auto}"
+X+".px-mode .px-btn{width:100%}"
+X+".px-own{margin-top:10px;border:1px solid var(--line);border-radius:10px;background:var(--bg)}"
+X+".px-own summary{cursor:pointer;padding:10px 12px;font:600 14px var(--body);color:var(--text)}"
+X+".px-ownin{padding:0 12px 12px;max-height:340px;overflow:auto}"
+X+".px-own h4{margin:12px 0 6px;font:600 12px var(--display);letter-spacing:.1em;text-transform:uppercase;color:var(--accent)}"
+X+".px-chk{display:flex;gap:8px;align-items:flex-start;padding:5px 0;font-size:14.5px;cursor:pointer}"
+X+".px-chk input{width:18px;height:18px;margin-top:2px;accent-color:var(--accent);flex:0 0 auto}"
+X+".px-chk small{color:var(--muted)}"
/* Frage */
+X+".px-top{display:flex;flex-wrap:wrap;align-items:center;gap:8px 10px;margin-bottom:12px}"
+X+".px-badge{display:inline-flex;align-items:center;min-height:28px;padding:2px 10px;border-radius:999px;background:var(--surface2);border:1px solid var(--line);font:600 12.5px/1.3 var(--display);color:var(--text);max-width:100%;overflow-wrap:anywhere}"
+X+".px-badge.px-tag{color:var(--accent)}"
+X+".px-clock{font:600 17px var(--mono);color:var(--text);padding:3px 10px;border-radius:8px;border:1px solid var(--line);background:var(--bg)}"
+X+".px-clock.px-low{color:var(--px-bad);border-color:var(--px-bad)}"
+X+".px-tools{display:flex;flex-wrap:wrap;gap:6px;margin-left:auto}"
+X+".px-tools .px-btn{min-height:36px;font-size:13.5px}"
+X+".px-bar{height:6px;border-radius:999px;background:var(--bg);border:1px solid var(--line);overflow:hidden;margin:0 0 14px}"
+X+".px-bar i{display:block;height:100%;background:linear-gradient(90deg,var(--accent),var(--ok))}"
+X+".px-q{padding:16px 16px 14px;border-radius:12px;background:var(--bg);border:2px solid var(--accent)}"
+X+".px-q.px-good{border-color:var(--ok)}"+X+".px-q.px-bad{border-color:var(--px-bad)}"
+X+".px-qt{font:500 clamp(18px,2.6vw,24px)/1.4 var(--body);color:var(--text);margin:0;overflow-wrap:anywhere;white-space:pre-wrap}"
+X+".px-opts{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:10px;margin-top:14px}"
+X+".px-opts.px-one{grid-template-columns:1fr}"
+X+".px-opt{display:flex;align-items:center;gap:12px;min-height:56px;padding:8px 14px;border-radius:12px;border:1px solid var(--line);border-bottom-width:3px;background:var(--surface2);color:var(--text);font:500 clamp(15.5px,2vw,18px)/1.35 var(--body);text-align:left;cursor:pointer;min-width:0;overflow-wrap:anywhere;white-space:pre-wrap}"
+X+".px-opt:hover:not(:disabled){border-color:var(--accent)}"
+X+".px-opt kbd{flex:0 0 auto;font-size:13px;padding:3px 8px}"
+X+".px-opt.px-sel{border-color:var(--accent);background:rgba(0,178,202,.14);box-shadow:0 0 0 1px var(--accent) inset}"
+X+".px-opt.px-ok{border-color:var(--ok);background:rgba(61,220,151,.14)}"
+X+".px-opt.px-no{border-color:var(--px-bad);background:rgba(255,122,122,.12)}"
+X+".px-opt:disabled{cursor:default;opacity:1}"+X+".px-opt.px-dim{opacity:.45}"
+X+".px-fb{margin-top:14px;padding:12px 14px;border-radius:12px;background:var(--bg);border:1px solid var(--line);border-left:4px solid var(--ok);font-size:15.5px}"
+X+".px-fb.px-bad{border-left-color:var(--px-bad)}"
+X+".px-fb b.px-v{color:var(--ok)}"+X+".px-fb.px-bad b.px-v{color:var(--px-bad)}"
+X+".px-fb p{margin:4px 0 0}"+X+".px-fb p.px-next{margin-top:8px;font-size:14.5px;color:var(--muted)}"
+X+".px-nav{display:flex;flex-wrap:wrap;gap:10px;align-items:center;margin-top:14px}"
+X+".px-nav .px-sp{flex:1 1 auto}"
+X+".px-keys{margin:12px 0 0;font-size:12.5px;color:var(--muted)}"
+X+".px-link{background:none;border:0;padding:0;color:var(--muted);font:400 13px var(--body);text-decoration:underline;cursor:pointer}"
+X+".px-grid{display:flex;flex-wrap:wrap;gap:6px;margin-top:16px;padding-top:14px;border-top:1px solid var(--line)}"
+X+".px-n{position:relative;width:38px;height:38px;border-radius:8px;border:1px solid var(--line);background:var(--bg);color:var(--muted);font:500 13px var(--mono);cursor:pointer}"
+X+".px-n.px-done{background:var(--surface2);color:var(--text);border-color:var(--accent)}"
+X+".px-n.px-gok{background:rgba(61,220,151,.22);border-color:var(--ok);color:var(--text)}"
+X+".px-n.px-gno{background:rgba(255,122,122,.2);border-color:var(--px-bad);color:var(--text)}"
+X+".px-n.px-cur{outline:2px solid var(--text);outline-offset:1px}"
+X+".px-n.px-flag::after{content:'';position:absolute;top:-4px;right:-4px;width:11px;height:11px;border-radius:50%;background:var(--px-gold)}"
+X+".px-confirm{margin-top:14px;padding:12px 14px;border-radius:12px;border:2px solid var(--px-gold);background:rgba(255,209,102,.07)}"
+X+".px-confirm p{margin:0 0 10px}"
/* Ergebnis */
+X+".px-res{display:grid;grid-template-columns:minmax(0,260px) minmax(0,1fr);gap:16px;align-items:stretch}"
+X+".px-score{display:flex;flex-direction:column;align-items:center;justify-content:center;gap:4px;padding:18px 12px;border-radius:14px;border:2px solid var(--ok);background:var(--bg);text-align:center}"
+X+".px-score.px-fail{border-color:var(--px-bad)}"
+X+".px-score .px-pct{font:700 clamp(44px,8vw,64px)/1 var(--display);color:var(--text)}"
+X+".px-score .px-gr{font:600 18px var(--display);color:var(--ok)}"+X+".px-score.px-fail .px-gr{color:var(--px-bad)}"
+X+".px-score small{color:var(--muted);font-size:13.5px}"
+X+".px-lfrow{display:grid;grid-template-columns:minmax(0,1fr) 90px;gap:4px 12px;align-items:center;padding:8px 0;border-bottom:1px solid var(--line)}"
+X+".px-lfrow:last-child{border-bottom:0}"
+X+".px-lfrow b{font-weight:600}"+X+".px-lfrow small{color:var(--muted)}"
+X+".px-lfrow .px-num{text-align:right;font:500 14px var(--mono);color:var(--text)}"
+X+".px-meter{grid-column:1/-1;height:8px;border-radius:999px;background:var(--bg);border:1px solid var(--line);overflow:hidden;display:flex}"
+X+".px-meter i{display:block;height:100%;background:var(--ok)}"+X+".px-meter i.px-w{background:var(--px-bad)}"+X+".px-meter i.px-m{background:var(--px-gold)}"
+X+"button.px-lfrow{width:100%;background:none;border:0;border-bottom:1px solid var(--line);color:inherit;font:inherit;text-align:left;cursor:pointer}"
+X+"button.px-lfrow:hover b{color:var(--accent)}"
+X+".px-rev{margin-top:8px;border:1px solid var(--line);border-radius:10px;background:var(--bg)}"
+X+".px-rev summary{cursor:pointer;padding:10px 12px;font-size:15px;display:flex;gap:10px;align-items:baseline}"
+X+".px-rev summary i{font-style:normal;font-weight:700;color:var(--ok);flex:0 0 auto}"+X+".px-rev.px-wrong summary i{color:var(--px-bad)}"
+X+".px-revin{padding:0 12px 12px;font-size:14.5px}"
+X+".px-revin ul{list-style:none;margin:0 0 8px;padding:0;display:grid;gap:4px}"
+X+".px-revin li{padding:6px 10px;border-radius:8px;border:1px solid var(--line);white-space:pre-wrap}"
+X+".px-revin li.px-ok{border-color:var(--ok);background:rgba(61,220,151,.1)}"+X+".px-revin li.px-no{border-color:var(--px-bad);background:rgba(255,122,122,.1)}"
+X+".px-revin p{margin:0;color:var(--muted)}"
+X+".px-ex{display:grid;grid-template-columns:auto minmax(0,1fr) auto auto;gap:4px 14px;font-size:14.5px;align-items:baseline}"
+X+".px-ex span:nth-child(4n+3),"+X+".px-ex span:nth-child(4n+4){font-family:var(--mono);text-align:right}"
+X+".px-ibox{display:none}"
+X+".px-arena.px-full .px-ibox{display:block;flex:0 0 auto;width:100%;max-width:1100px;margin:10px auto 0}"
+X+".px-arena.px-full .px-ibox:empty{display:none}"
+X+".px-ihint{margin:0;padding:12px 14px;border-radius:12px;border:1px dashed var(--line);background:var(--surface);color:var(--muted);font-size:14.5px}"
+X+".px-ihint b{color:var(--text);font-weight:600}"
+X+".px-ifb{padding:14px 16px;border-radius:12px;border:1px solid var(--line);border-left:4px solid var(--accent);background:var(--surface);font-size:15.5px}"
+X+".px-ifb .px-lab{display:block;margin-bottom:4px}"+X+".px-ifb p{margin:0 0 8px}"+X+".px-ifb a{color:var(--accent)}"
+X+".px-revinfo{margin-top:10px}"+X+".px-rdlist{max-height:460px;overflow:auto;padding-right:6px}"+X+"#pxInfo:not(:empty){margin-top:14px}"
+X+".px-load{padding:40px 10px;text-align:center;color:var(--muted)}"
+X+".px-notes p{font-size:14.5px}"
+X+".px-notes li{margin:4px 0;font-size:14.5px;color:var(--muted)}"+X+".px-notes li b{color:var(--text)}"
+"@media (max-width:560px){"+X+".px-tabs{gap:4px;grid-auto-flow:row;grid-template-columns:1fr 1fr}"+X+".px-tabs button{font-size:15.5px;padding:8px 4px}}"
+"@media (max-width:820px){"+X+".px-modes{grid-template-columns:1fr}"+X+".px-res{grid-template-columns:1fr}}"
+"@media (max-width:640px){"+X+".px-opts{grid-template-columns:1fr}"+X+".px-stage{padding:14px 12px}"+X+".px-arena.px-full{padding:54px 8px 10px}"+X+".px-n{width:34px;height:34px}"+X+".px-ex{grid-template-columns:auto minmax(0,1fr) auto}"+X+".px-ex span:nth-child(4n+3){display:none}}";

/* ---------- Oberfläche ---------- */
function seg(key,opts){ return '<div class="px-seg" data-seg="'+key+'">'+opts.map(function(o){ return '<button type="button" data-v="'+o[0]+'" aria-pressed="'+(String(S[key])===String(o[0])?"true":"false")+'">'+o[1]+'</button>'; }).join("")+'</div>'; }
function lfOptions(){
  var a=profLfs(); return '<option value="">Alle Lernfelder dieser Prüfung</option>'+a.map(function(id){ return '<option value="'+esc(id)+'"'+(S.lf===id?" selected":"")+'>'+esc(id+": "+LF[id].name)+'</option>'; }).join("");
}
function topOptions(){
  if(!S.lf||!LF[S.lf]) return '<option value="">Alle Themen</option>';
  return '<option value="">Alle Themen dieses Lernfelds</option>'+LF[S.lf].topics.filter(inScope).map(function(t){ var k=tkey(S.lf,t); return '<option value="'+esc(k)+'"'+(S.top===k?" selected":"")+'>'+esc(t.t)+'</option>'; }).join("");
}
function profOptions(){
  var o=function(v,t){ return '<option value="'+esc(v)+'"'+(S.prof===v?" selected":"")+'>'+esc(t)+'</option>'; };
  var h='<optgroup label="Prüfungen und Gesamtauswahl">'+PROFILES.filter(function(p){ return p.id!=="own"; }).map(function(p){ return o(p.id,p.name); }).join("")+o("own",prof("own").name)+'</optgroup>';
  var order=["Lernfelder (Fachinformatiker)","Basis","IT-System-Management","Büromanagement","Zusatzqualifikationen","Zusätzliche Prüfungsfragen","Weitere"], g={};
  LFS.forEach(function(l){ var k=groupOf(l); (g[k]||(g[k]=[])).push(l); });
  order.forEach(function(k){ if(g[k]) h+='<optgroup label="Einzeln: '+esc(k)+'">'+g[k].map(function(l){ return o("lf:"+l.id,l.id.replace(/^X-/,"")+": "+l.name); }).join("")+'</optgroup>'; });
  return h;
}
function groupOf(l){ if(l.extra) return "Zusätzliche Prüfungsfragen"; if(/^LF-F/.test(l.id)) return "Basis"; if(/^LF\d/.test(l.id)) return "Lernfelder (Fachinformatiker)"; if(/^ITSM/.test(l.id)) return "IT-System-Management"; if(/^BM-/.test(l.id)) return "Büromanagement"; if(/^ZQ-/.test(l.id)) return "Zusatzqualifikationen"; return "Weitere"; }
function ownHtml(){
  var order=["Lernfelder (Fachinformatiker)","Basis","IT-System-Management","Büromanagement","Zusatzqualifikationen","Zusätzliche Prüfungsfragen","Weitere"], g={};
  LFS.forEach(function(l){ var k=groupOf(l); (g[k]||(g[k]=[])).push(l); });
  var h='<details class="px-own" id="pxOwn"'+(S.own.length?"":" open")+'><summary>Lernfelder wählen ('+S.own.length+' gewählt)</summary><div class="px-ownin"><button type="button" class="px-link" data-act="ownclear">Auswahl aufheben</button>';
  order.forEach(function(k){ if(!g[k]) return; h+='<h4>'+esc(k)+'</h4>'+g[k].map(function(l){ return '<label class="px-chk"><input type="checkbox" data-own="'+esc(l.id)+'"'+(S.own.indexOf(l.id)>=0?" checked":"")+'><span>'+esc(l.id.replace(/^X-/,""))+': '+esc(l.name)+'</span></label>'; }).join(""); });
  return h+'</div></details>';
}
function selInfo(){
  var a=selLfs(), tn=0, qn=0; a.forEach(function(id){ topicsOf(id).forEach(function(o){ tn++; qn+=o.t.all; }); });
  return {lfs:a,topics:tn,q:qn};
}
function runInfo(){ var r=load(RUN_KEY); if(!r||r.v!==1||!Array.isArray(r.it)||!r.it.length||r.ver!==String(IDX.version||"")) return null; return r; }

function hashTab(){ var h=/[?&]tab=([a-z]+)/.exec(location.hash), t=h&&TABS.filter(function(x){ return x[2]===h[1]; })[0]; if(!t) return "";
  try{ history.replaceState(null,"","#"+ROUTE); }catch(e){} return t[0]; }   /* einmal benutzen, danach gilt wieder die eigene Wahl */
var xReady=false;
function boxes(id){ return CX.html(id)||'<p class="px-info">'+(xReady?"Dieser Bereich konnte nicht geladen werden. Lade die Seite bitte neu.":"Wird geladen …")+'</p>'; }
/* kurze Hinweise auf den Registern, damit nichts Offenes übersehen wird */
function tabNote(id,run){ if(id==="q"){ var n=dueList().list.length; return run?"Prüfung offen":n?nf(n)+" fällig":""; } return CX?CX.note(id):""; }
function tabsHtml(run){ return '<div class="px-tabs" role="tablist" aria-label="Was möchtest du üben?">'+TABS.filter(function(t){ return t[0]==="q"||CX; }).map(function(t){ var on=S.tab===t[0], n=tabNote(t[0],run);
  return '<button type="button" role="tab" id="pxT-'+t[0]+'" data-tab="'+t[0]+'" aria-selected="'+on+'" aria-controls="pxP-'+t[0]+'" tabindex="'+(on?0:-1)+'">'+t[1]+(n?'<small>'+esc(n)+'</small>':'')+'</button>'; }).join("")+'</div>'; }
function panel(id,h){ return '<div class="px-panel" role="tabpanel" id="pxP-'+id+'" aria-labelledby="pxT-'+id+'"'+(S.tab===id?"":" hidden")+'>'+h+'</div>'; }
/* wechselt nur die Anzeige: Alle Bereiche bleiben im Dokument, nichts wird neu geladen */
function setTab(id,focus){ if(!el.stage.querySelector("#pxT-"+id)) return; S.tab=id; saveSet();
  el.stage.querySelectorAll("[data-tab]").forEach(function(b){ var on=b.getAttribute("data-tab")===id; b.setAttribute("aria-selected",on?"true":"false"); b.tabIndex=on?0:-1; if(on&&focus) b.focus({preventScroll:true}); });
  el.stage.querySelectorAll(".px-panel").forEach(function(p){ p.hidden=p.id!=="pxP-"+id; }); roomStart(); }
function roomStart(){ if(S.tab==="text"){ room("start",{name:"Englischtexte",lines:["Text auf Englisch","Antworten auf Deutsch","","Etwa 10 Minuten pro Text"]}); return; } if(S.tab==="case"){ room("start",{name:"Fallprüfung",lines:["Offene Aufgaben mit Punkteplan","","Bearbeitungszeit","Ohne Zeitlimit"]}); return; } if(S.tab==="oral"){ room("start",{name:"Mündliche Prüfung",lines:["Präsentation","höchstens 15 Min.","Mit Fachgespräch","höchstens 30 Min."]}); return; } var l=LENS.filter(function(x){ return x[0]===S.len; })[0]||LENS[1]; room("start",{name:prof(S.prof).short,n:l[0],min:l[1]}); }
function paintStart(){
  stopClock(); R=null; el.arena.classList.remove("px-train");
  var inf=selInfo(), run=runInfo(), weak=weakCount(inf.lfs), none=!profLfs().length;
  if(!TABS.some(function(t){ return t[0]===S.tab; })||!CX) S.tab="q"; roomStart();
  var h='';
  if(run){ var done=run.ans.filter(function(x){ return x!=null&&x>=0; }).length;
    h+='<div class="px-resume"><p><b>Offene Prüfung:</b> '+esc(run.name)+', '+done+' von '+run.it.length+' Fragen beantwortet, noch '+mmss(run.left)+' Minuten.</p><button type="button" class="px-btn px-go" data-act="resume">Prüfung fortsetzen</button><button type="button" class="px-btn" data-act="dropRun">Verwerfen</button></div>'; }
  h+=dueHtml();
  h+='<div class="px-row"><div class="px-f"><label class="px-lab" for="pxProf">Auf welche Prüfung bereitest du dich vor?</label><select class="px-sel px-main" id="pxProf">'+profOptions()+'</select></div>'
   +'<div class="px-f"><span class="px-lab">Themen</span>'+seg("scope",[["core","Kernthemen"],["all","Alle Themen"]])+'</div></div>';
  if(S.prof==="own") h+=ownHtml();
  h+='<p class="px-info" style="margin-top:10px">'+(none?'<b>Bitte wähle mindestens ein Lernfeld.</b>':'<b>'+profLfs().length+'</b> '+(profLfs().length===1?'Lernfeld':'Lernfelder')+' mit <b>'+nf(profLfs().reduce(function(n,id){ return n+lfStats(id).tot; },0))+'</b> Fragen. Die Fragen sind auf Englisch (A2–B1). Reine Übersetzungsfragen kommen nur im Training vor, nicht in der Prüfungssimulation.'+(profLfs().length>MAX_EXAM?' Bei so vielen Lernfeldern zieht jede Prüfung ihre Fragen aus '+MAX_EXAM+' zufällig gewählten Lernfeldern, jede Trainingsrunde aus '+MAX_TRAIN+'; über mehrere Runden kommen alle dran.':''))+'</p>';
  h+='<div class="px-modes">'
   +'<div class="px-mode px-first"><h2>Prüfungssimulation</h2><p>Fragen aus vielen Themen mit Zeitlimit. Am Ende bekommst du Punkte, eine Note nach dem IHK-Schlüssel und siehst, welche Lernfelder noch Arbeit brauchen.</p>'
   +  '<div class="px-f"><span class="px-lab">Umfang</span>'+seg("len",LENS.map(function(l){ return [l[0],l[0]+" Fragen · "+l[1]+" Min."]; }))+'</div>'
   +  '<div class="px-f"><span class="px-lab">Richtig oder falsch anzeigen</span>'+seg("strict",[["0","Sofort"],["1","Erst am Ende (streng)"]])+'</div>'
   +  '<button type="button" class="px-btn px-go" data-act="exam"'+(none?" disabled":"")+'>Prüfung starten</button></div>'
   +'<div class="px-mode"><h2>Training</h2><p>Nach jeder Antwort siehst du die Lösung mit Erklärung. Neue Fragen und deine Fehler kommen zuerst.</p>'
   +  '<div class="px-f"><label class="px-lab" for="pxLf">Lernfeld</label><select class="px-sel" id="pxLf">'+lfOptions()+'</select></div>'
   +  '<div class="px-f"><label class="px-lab" for="pxTop">Thema</label><select class="px-sel" id="pxTop"'+(S.lf?"":" disabled")+'>'+topOptions()+'</select></div>'
   +  '<div class="px-f"><span class="px-lab">Fragen pro Runde</span>'+seg("tn",[["10","10"],["20","20"],["30","30"]])+'</div>'
   +  '<button type="button" class="px-btn px-go" data-act="train"'+(none?" disabled":"")+'>Training starten</button>'+(window.GWRoll&&!none&&profLfs().length>1?window.GWRoll.btn({cls:"px-btn",label:"Zufälliges Lernfeld",title:"Würfeln: Training mit einem zufälligen Lernfeld dieser Prüfung"}):"")+'</div>'
   +'<div class="px-mode"><h2>Fehlertraining</h2><p>'+(weak?'<b style="color:var(--text)">'+nf(weak)+'</b> '+(weak===1?"Frage ist":"Fragen sind")+' in dieser Auswahl noch offen. Eine Frage gilt als sicher, wenn du sie öfter richtig als falsch beantwortet hast.':'In dieser Auswahl ist keine Frage offen. Fragen, die du falsch beantwortest, landen automatisch hier.')+'</p>'
   +  '<button type="button" class="px-btn px-go" data-act="weak"'+(weak&&!none?"":" disabled")+'>Meine Fehler üben</button>'
   +  '<button type="button" class="px-btn" data-act="sofa"'+(none?" disabled":"")+' title="'+esc(window.GWSofa?window.GWSofa.tip:"")+'">🛋 Sofa-Modus</button>'
   +  '<button type="button" class="px-btn" data-full aria-pressed="'+(isFull?"true":"false")+'">'+(isFull?"Vollbild beenden":"⛶ Vollbild")+'</button></div>'
   +'</div>';
  el.stage.innerHTML=tabsHtml(run)+panel("q",h)+(CX?panel("text",'<div class="px-modes">'+boxes("text")+'</div>')+panel("case",'<div class="px-modes">'+boxes("case")+'</div>')+panel("oral",'<p class="px-info">Der mündliche Teil der AP2: Zuerst hältst du deinen Vortrag, danach beantwortest du Fragen dazu. Beides kannst du hier mit demselben Projekt üben.</p><div class="px-modes">'+boxes("oral")+'</div>'):"");
  el.lfFs.innerHTML=lfOptions(); el.topFs.innerHTML=topOptions(); el.topFs.disabled=!S.lf;
  paintIbox(); paintReady();
}
function loadingView(t){ if(el.ibox) hint(""); el.stage.innerHTML='<p class="px-load">'+esc(t||"Die Fragen werden geladen …")+'</p>'; }
function failView(){ busy=false; el.stage.innerHTML='<p class="px-load">Die Fragen konnten nicht geladen werden. Bitte prüfe deine Verbindung.</p><p style="text-align:center"><button type="button" class="px-btn" data-act="home">Zurück</button></p>'; }

/* ---------- Prüfungsreife ---------- */
function paintReady(){
  var a=profLfs(), h='';
  if(!a.length){ el.ready.innerHTML='<p class="px-info">Wähle oben eine Prüfung, dann siehst du hier deinen Stand je Lernfeld.</p>'; }
  else {
    var T=0,O=0,W=0;
    var rows=a.map(function(id){ var s=lfStats(id); T+=s.tot; O+=s.ok; W+=s.weak; var po=s.tot?s.ok/s.tot*100:0, pw=s.tot?s.weak/s.tot*100:0;
      return '<button type="button" class="px-lfrow" data-lf="'+esc(id)+'" title="Dieses Lernfeld trainieren"><span><b>'+esc(id.replace(/^X-/,""))+'</b> <small>'+esc(LF[id].name)+'</small></span><span class="px-num">'+Math.round(po)+' %</span><span class="px-meter"><i style="width:'+po+'%"></i><i class="px-w" style="width:'+pw+'%"></i></span></button>'; }).join("");
    h='<p class="px-info"><b>'+nf(O)+'</b> von '+nf(T)+' Fragen sicher ('+(T?Math.round(O/T*100):0)+' %), <b>'+nf(W)+'</b> offen. Grün = sicher, rot = noch offen. Tippe ein Lernfeld an, um es zu trainieren.</p><div class="px-rdlist">'+rows+'</div>';
  }
  var ex=P.ex.slice().sort(function(x,y){ return y[0]-x[0]; }).slice(0,8);
  if(ex.length){ h+='<h3 class="px-h3">Deine letzten Prüfungen</h3><div class="px-ex">'+ex.map(function(e){ var pct=Math.round(e[3]/e[2]*100), g=grade(pct); return '<span>'+dateDe(e[0])+'</span><span>'+esc(e[1])+'</span><span>'+e[3]+'/'+e[2]+'</span><span><b style="color:'+(pct>=50?"var(--ok)":"var(--px-bad)")+'">'+pct+' %</b> · Note '+g[1]+'</span>'; }).join("")+'</div>'; }
  if(P.fl.length){ h+='<h3 class="px-h3">Gemeldete Fragen ('+P.fl.length+')</h3><p class="px-info">Schick diese Liste gern an den Trainer.</p><p style="margin:8px 0 0;display:flex;gap:8px;flex-wrap:wrap"><button type="button" class="px-btn" data-act="copyflags">Liste kopieren</button><button type="button" class="px-btn" data-act="clearflags">Liste leeren</button></p>'; }
  el.ready.innerHTML=h;
}

/* ---------- Frage zeichnen ---------- */
function optsHtml(it,chosen,reveal,mark){
  var q=it.ref.q, long=q.o.some(function(o){ return String(o).length>58; });
  return '<div class="px-opts'+(long?" px-one":"")+'">'+it.perm.map(function(oi,k){
    var c="px-opt"; if(reveal){ if(oi===q.a) c+=" px-ok"; else if(oi===chosen) c+=" px-no"; else c+=" px-dim"; } else if(oi===chosen) c+=mark?(oi===q.a?" px-ok":" px-no"):" px-sel";
    return '<button type="button" class="'+c+'" data-o="'+oi+'"'+(reveal?" disabled":"")+' aria-pressed="'+(oi===chosen?"true":"false")+'"><kbd>'+LETTERS[k]+'</kbd><span>'+esc(q.o[oi])+'</span></button>'; }).join("")+'</div>';
}
function fullBtn(){ return '<button type="button" class="px-btn" data-full aria-pressed="'+(isFull?"true":"false")+'">'+(isFull?"Vollbild beenden":"⛶ Vollbild")+'</button>'; }

/* ---------- Prüfungssimulation ---------- */
function startExam(){
  if(busy) return; var lfs=profLfs(); if(!lfs.length) return;
  lfs=pickLfs(lfs,MAX_EXAM);
  busy=true; loadingView("Deine Prüfung wird zusammengestellt …");
  loadAll(lfs).then(function(){
    busy=false; if(!onPage()) return;
    var ln=LENS.filter(function(l){ return l[0]===S.len; })[0]||LENS[1], items=buildExam(lfs,ln[0]);
    if(!items.length){ failView(); return; }
    var p=prof(S.prof);
    R={mode:"exam",name:p.short+(S.scope==="all"?" (alle Themen)":"")+(S.strict?" · streng":""),strict:S.strict?1:0,lfs:lfs,items:items,ans:items.map(function(){ return -1; }),flag:items.map(function(){ return 0; }),i:0,total:Math.round(ln[1]*60*items.length/ln[0]),left:0,confirm:false};
    R.left=R.total; saveRun(); paintExam(); startClock(); toTop();
  },failView);
}
function saveRun(){
  if(!R||R.mode!=="exam") return;
  save(RUN_KEY,{v:1,ts:Date.now(),ver:String(IDX.version||""),xv:XV,name:R.name,lfs:R.lfs,it:R.items.map(function(it){ return [it.ref.lf,it.ref.ti,it.ref.qi,it.perm.join("")]; }),ans:R.ans,flag:R.flag,i:R.i,left:R.left,total:R.total,strict:R.strict?1:0});
}
function resumeExam(){
  var r=runInfo(); if(!r||busy){ if(!r) paintStart(); return; }
  var lfs=[]; r.it.forEach(function(x){ if(lfs.indexOf(x[0])<0) lfs.push(x[0]); });
  if(lfs.some(function(id){ return !LF[id]; })){ drop(RUN_KEY); paintStart(); return; }
  busy=true; loadingView("Deine Prüfung wird geladen …");
  loadAll(lfs).then(function(){
    busy=false; if(!onPage()) return;
    var items=r.it.map(function(x){ var rf=ref(x[0],x[1],x[2]); return rf?item(rf,String(x[3]).split("").map(Number)):null; });
    if(items.some(function(x){ return !x||x.perm.slice().sort().join("")!=="0123"; })){ drop(RUN_KEY); paintStart(); return; }
    R={mode:"exam",name:r.name,strict:r.strict?1:0,lfs:r.lfs||lfs,items:items,ans:items.map(function(_,i){ var a=r.ans&&r.ans[i]; if(+items[i].ref.q.rev>(+r.xv||0)) return -1; return (a>=0&&a<4)?a:-1; }),flag:items.map(function(_,i){ return r.flag&&r.flag[i]?1:0; }),i:Math.min(items.length-1,Math.max(0,r.i|0)),total:+r.total||items.length*90,left:Math.max(1,+r.left||1),confirm:false};
    paintExam(); startClock(); toTop();
  },failView);
}
function startClock(){ stopClock(); tmr=setInterval(function(){
  if(!R||R.mode!=="exam") return stopClock();
  R.left--; var c=el.stage.querySelector("#pxClock"); if(c){ c.textContent=mmss(R.left); c.classList.toggle("px-low",R.left<=300); }
  if(R.left%10===0) saveRun();
  if(R.left<=0) finishExam(true);
},1000); }
function stopClock(){ if(tmr){ clearInterval(tmr); tmr=0; } HOLD=false; }
/* Duck.ai-Link angeklickt: Prüfungsuhr anhalten (GWPause in sofa.js). Weiter mit dem Knopf oder mit der nächsten Eingabe. */
var HOLD=false;
function holdNote(){ window.GWPause.note(el.stage,function(){ if(HOLD&&R&&R.mode==="exam") startClock(); }); }
if(window.GWPause) window.GWPause.on(function(){ if(!tmr||!R||R.mode!=="exam") return; saveRun(); stopClock(); HOLD=true; holdNote(); });
function paintExam(keep){
  var it=R.items[R.i], n=R.items.length, done=R.ans.filter(function(x){ return x>=0; }).length;
  var h='<div class="px-top"><span class="px-badge px-tag">Prüfung · '+esc(R.name)+'</span><span class="px-badge">Frage '+(R.i+1)+' von '+n+'</span><span class="px-clock'+(R.left<=300?" px-low":"")+'" id="pxClock" title="Verbleibende Zeit">'+mmss(R.left)+'</span>'
   +'<div class="px-tools">'+fullBtn()+'<button type="button" class="px-btn px-warn" data-act="submit">Prüfung abgeben</button></div></div>'
   +'<div class="px-bar" aria-hidden="true"><i style="width:'+(done/n*100)+'%"></i></div>'
   +'<div class="px-q"><p class="px-qt">'+(window.GWCQ||String)(esc(it.ref.q.q))+'</p>'+optsHtml(it,R.ans[R.i],false,!R.strict)+'</div>'
   +'<div class="px-nav"><button type="button" class="px-btn" data-act="prev"'+(R.i?"":" disabled")+'>← Zurück</button>'
   +'<button type="button" class="px-btn" data-act="flag" aria-pressed="'+(R.flag[R.i]?"true":"false")+'">'+(R.flag[R.i]?"★ Markiert":"☆ Markieren")+'</button><span class="px-sp"></span>'
   +(R.i<n-1?'<button type="button" class="px-btn px-go" data-act="next">Weiter →</button>':'<button type="button" class="px-btn px-go" data-act="submit">Prüfung abgeben</button>')+'</div>';
  if(R.confirm){ var open=n-done, fl=R.flag.filter(Boolean).length;
    h+='<div class="px-confirm" role="alertdialog" aria-label="Prüfung abgeben"><p><b>Prüfung wirklich abgeben?</b> '+(open?open+(open===1?" Frage ist":" Fragen sind")+' noch nicht beantwortet und '+(open===1?"zählt":"zählen")+' als falsch. ':'Alle Fragen sind beantwortet. ')+(fl?fl+' markiert. ':'')+'Danach kannst du nichts mehr ändern.</p><div style="display:flex;gap:10px;flex-wrap:wrap"><button type="button" class="px-btn px-go" data-act="submitYes">Ja, abgeben</button><button type="button" class="px-btn" data-act="submitNo">Weiter bearbeiten</button></div></div>'; }
  h+='<div class="px-grid" aria-label="Fragenübersicht">'+R.items.map(function(_,k){ var an=R.ans[k]>=0, gd=an&&R.ans[k]===R.items[k].ref.q.a, col=an&&!R.strict; return '<button type="button" class="px-n'+(an?" px-done":"")+(col?(gd?" px-gok":" px-gno"):"")+(k===R.i?" px-cur":"")+(R.flag[k]?" px-flag":"")+'" data-go="'+k+'" aria-label="Frage '+(k+1)+(col?(gd?", richtig":", falsch"):an?", beantwortet":", offen")+(R.flag[k]?", markiert":"")+'">'+(k+1)+'</button>'; }).join("")+'</div>'
   +'<p class="px-keys">'+(R.strict?'Strenge Prüfung: Ob deine Antworten richtig sind, siehst du erst nach der Abgabe.':'Grün = richtig beantwortet, Rot = falsch beantwortet.')+'</p>'
   +'<p class="px-keys">Tasten: <kbd>A</kbd> bis <kbd>D</kbd> antworten, <kbd>←</kbd> <kbd>→</kbd> blättern, <kbd>M</kbd> markieren. Du kannst jede Antwort bis zur Abgabe ändern. Wenn du die Seite verlässt, bleibt die Prüfung gespeichert und die Uhr hält an.</p>';
  el.stage.innerHTML=h; paintIbox(); room("exam",{name:R.name,left:R.left,done:done,n:n});
  if(HOLD){ if(keep) holdNote(); else startClock(); }
}
function finishExam(timeUp){
  stopClock(); var n=R.items.length, ok=0, byLf={}, wrong=[];
  R.items.forEach(function(it,k){ var a=R.ans[k], good=a===it.ref.q.a, b=byLf[it.ref.lf]||(byLf[it.ref.lf]={n:0,ok:0});
    b.n++; if(good){ ok++; b.ok++; } else wrong.push(it.ref);
    if(a>=0) record(it.ref,good); });
  var used=R.total-Math.max(0,R.left);
  P.ex.push([Date.now(),R.name,n,ok,used]); P.ex.sort(function(x,y){ return x[0]-y[0]; }); if(P.ex.length>30) P.ex=P.ex.slice(-30);
  saveProg(); drop(RUN_KEY);
  var ord={}; R.lfs.forEach(function(id){ if(byLf[id]) ord[id]=byLf[id]; }); Object.keys(byLf).forEach(function(id){ if(!ord[id]) ord[id]=byLf[id]; }); byLf=ord;
  LAST={name:R.name,items:R.items,ans:R.ans,n:n,ok:ok,byLf:byLf,wrong:wrong,used:used,total:R.total,timeUp:!!timeUp,only:false};
  R=null; paintResult(); paintReady(); toTop();
}
function paintResult(){
  var L=LAST; if(!L){ paintStart(); return; }
  var pct=Math.round(L.ok/L.n*100), g=grade(pct), pass=pct>=50;
  var h='<div class="px-top"><span class="px-badge px-tag">Auswertung · '+esc(L.name)+'</span>'+(L.timeUp?'<span class="px-badge" style="color:var(--px-bad)">Zeit abgelaufen</span>':'')+'<div class="px-tools">'+fullBtn()+'</div></div>'
   +'<div class="px-res"><div class="px-score'+(pass?"":" px-fail")+'"><span class="px-pct">'+pct+' %</span><span class="px-gr">Note '+g[1]+' · '+g[2]+'</span><small>'+L.ok+' von '+L.n+' richtig · '+pct+' von 100 Punkten</small><span class="xr-stamp">'+(pass?"BESTANDEN":"NICHT BESTANDEN")+'</span><small>'+(pass?"ab 50 Punkten bestanden":"unter 50 Punkten")+'</small><small>Zeit: '+mmss(L.used)+' von '+mmss(L.total)+'</small></div>'
   +'<div><h3 class="px-h3" style="margin-top:0">Ergebnis je Lernfeld</h3>'+Object.keys(L.byLf).map(function(id){ var b=L.byLf[id], p=Math.round(b.ok/b.n*100);
      return '<div class="px-lfrow"><span><b>'+esc(id.replace(/^X-/,""))+'</b> <small>'+esc(LF[id]?LF[id].name:"")+'</small></span><span class="px-num">'+b.ok+'/'+b.n+'</span><span class="px-meter"><i class="'+(p>=67?"":p>=50?"px-m":"px-w")+'" style="width:'+Math.max(p,2)+'%"></i></span></div>'; }).join("")+'</div></div>'
   +'<div class="px-nav">'+(L.wrong.length?'<button type="button" class="px-btn px-go" data-act="trainWrong">'+L.wrong.length+(L.wrong.length===1?" Fehler":" Fehler")+' jetzt trainieren</button>':'')+'<button type="button" class="px-btn" data-act="exam">Neue Prüfung</button><button type="button" class="px-btn" data-act="home">Zur Übersicht</button></div>'
   +'<h3 class="px-h3">Alle Fragen mit Lösung</h3><div class="px-seg" data-rev><button type="button" data-v="0" aria-pressed="'+(!L.only)+'">Alle ('+L.n+')</button><button type="button" data-v="1" aria-pressed="'+(!!L.only)+'">Nur Fehler ('+L.wrong.length+')</button></div>';
  L.items.forEach(function(it,k){ var q=it.ref.q, a=L.ans[k], good=a===q.a; if(L.only&&good) return;
    h+='<details class="px-rev'+(good?"":" px-wrong")+'" data-k="'+k+'"><summary><i>'+(good?"✔":"✘")+'</i><span>'+(k+1)+'. '+(window.GWCQ||String)(esc(q.q))+'</span></summary><div class="px-revin"><p style="margin-bottom:8px">'+esc(it.ref.lf.replace(/^X-/,""))+' · '+esc(it.ref.topic)+'</p><ul>'
     +it.perm.map(function(oi,j){ return '<li class="'+(oi===q.a?"px-ok":oi===a?"px-no":"")+'">'+LETTERS[j]+') '+esc(q.o[oi])+(oi===q.a?" ✔":"")+(oi===a&&oi!==q.a?" (deine Antwort)":"")+'</li>'; }).join("")+'</ul>'
     +(a<0?'<p>Nicht beantwortet.</p>':'')+(q.e?'<p>'+esc(q.e)+'</p>':'')+'<div class="px-revinfo"></div></div></details>'; });
  room("result",{name:L.name,pct:pct,ok:L.ok,n:L.n}); L.sel=null; el.stage.innerHTML=h; paintIbox();
}

/* ---------- Training ---------- */
function startTraining(kind,refs,need){
  if(busy) return; var given=kind==="refs"||kind==="due", lfs=given?(need||[]):selLfs(); if(!given&&!lfs.length) return;
  if(kind==="weak") lfs=pickLfs(lfs,MAX_WEAK,true,true); else if(!given) lfs=pickLfs(lfs,MAX_TRAIN,true);
  if(kind==="weak"&&!lfs.length){ paintStart(); return; }
  busy=true; loadingView();
  loadAll(lfs).then(function(){
    busy=false; if(!onPage()) return;
    if(kind==="due") refs=refs.map(function(x){ return ref(x.lf,x.ti,x.qi); }).filter(Boolean);
    var items=given?shuffle(refs).map(function(r){ return item(r); }):buildTraining(lfs,kind==="weak"?20:S.tn,kind==="weak"), free=FREE; FREE=false;
    if(!items.length&&kind==="train"&&!free&&DN()&&poolOf(lfs).length){ solvedView(); return; }
    if(!items.length){ paintStart(); return; }
    R={mode:"train",kind:kind,items:items,i:0,ok:0,chosen:-1,answered:false,flagged:false};
    el.arena.classList.add("px-train"); paintTrain(); toTop();
  },failView);
}
function solvedView(){
  var T=DN().T; R=null; el.arena.classList.remove("px-train");
  el.stage.innerHTML='<div class="px-top"><span class="px-badge px-tag">Training</span><div class="px-tools">'+fullBtn()+'</div></div>'
   +'<div class="px-score" style="max-width:520px;margin:10px auto"><span class="px-gr">'+T.all+'</span><small>'+T.allText+'</small></div>'
   +'<div class="px-nav" style="justify-content:center"><button type="button" class="px-btn px-go" data-act="home">Anderes Lernfeld wählen</button><button type="button" class="px-btn" data-act="free">'+T.free+'</button></div>';
  paintIbox();
}
function paintTrain(){
  var it=R.items[R.i], n=R.items.length, q=it.ref.q, good=R.chosen===q.a;
  var title=R.kind==="weak"?"Fehlertraining":R.kind==="refs"?"Fehler aus der Prüfung":R.kind==="due"?"Wiederholung":"Training";
  var h='<div class="px-top"><span class="px-badge px-tag">'+title+'</span><span class="px-badge">Frage '+(R.i+1)+' von '+n+'</span><span class="px-badge">'+esc(it.ref.lf.replace(/^X-/,""))+' · '+esc(it.ref.topic)+'</span>'
   +'<div class="px-tools">'+fullBtn()+'<button type="button" class="px-btn" data-act="home">Beenden</button></div></div>'
   +'<div class="px-bar" aria-hidden="true"><i style="width:'+((R.i+(R.answered?1:0))/n*100)+'%"></i></div>'
   +'<div class="px-q'+(R.answered?(good?" px-good":" px-bad"):"")+'"><p class="px-qt">'+(window.GWCQ||String)(esc(q.q))+'</p>'+optsHtml(it,R.chosen,R.answered)+'</div>';
  if(R.answered){
    h+='<div class="px-fb'+(good?"":" px-bad")+'" role="status"><b class="px-v">'+(good?"Richtig!":"Leider falsch.")+'</b> '+(good?"":'Richtig ist: <b>'+esc(q.o[q.a])+'</b>')+(q.e?'<p>'+esc(q.e)+'</p>':'')+'<p class="px-next">'+nextText(it.ref)+'</p></div>'
     +'<div class="px-nav"><button type="button" class="px-link" data-act="report"'+(R.flagged?" disabled":"")+'>'+(R.flagged?"Danke, die Frage ist gemeldet.":"Diese Frage ist unklar oder falsch")+'</button><span class="px-sp"></span><button type="button" class="px-btn px-go" data-act="tnext">'+(R.i<n-1?"Weiter →":"Runde beenden")+'</button></div>'
     +'<div id="pxInfo"></div>';
  } else h+='<p class="px-keys">Tasten: <kbd>A</kbd> bis <kbd>D</kbd> oder <kbd>1</kbd> bis <kbd>4</kbd> antworten, <kbd>Enter</kbd> weiter.</p>';
  el.stage.innerHTML=h; room("train",{title:title,topic:it.ref.lf.replace(/^X-/,"")+" · "+it.ref.topic,i:R.i,n:n});
  paintIbox();
}
function answerTrain(oi){
  if(!R||R.answered) return; var it=R.items[R.i];
  R.chosen=oi; R.answered=true; var good=oi===it.ref.q.a; if(good) R.ok++;
  record(it.ref,good); saveProg(); paintTrain();
  var b=el.stage.querySelector('[data-act="tnext"]'); if(b) try{ b.focus({preventScroll:true}); }catch(e){}
}
function nextTrain(){
  if(!R||!R.answered) return;
  if(R.i<R.items.length-1){ R.i++; R.chosen=-1; R.answered=false; R.flagged=false; paintTrain(); return; }
  var n=R.items.length, ok=R.ok, kind=R.kind, weak=weakCount(selLfs()), due=dueList().list.length; room("done",{ok:ok,n:n,title:kind==="weak"?"Fehlertraining":kind==="due"?"Wiederholung":"Training"}); R=null; el.arena.classList.remove("px-train");
  el.stage.innerHTML='<div class="px-top"><span class="px-badge px-tag">Runde beendet</span><div class="px-tools">'+fullBtn()+'</div></div>'
   +'<div class="px-score'+(ok/n>=0.5?"":" px-fail")+'" style="max-width:420px;margin:10px auto"><span class="px-pct">'+ok+' / '+n+'</span><span class="px-gr">'+(ok===n?"Alles richtig!":ok/n>=0.8?"Sehr stark!":ok/n>=0.5?"Gut gemacht!":"Dranbleiben, das wird.")+'</span><small>'+(kind==="due"?(due?nf(due)+(due===1?" Frage ist":" Fragen sind")+" heute noch fällig.":"Für heute hast du alles wiederholt."):weak?nf(weak)+" Fragen in dieser Auswahl sind noch offen.":"In dieser Auswahl ist keine Frage mehr offen.")+'</small></div>'
   +'<div class="px-nav" style="justify-content:center"><button type="button" class="px-btn px-go" data-act="'+(kind==="due"&&due?"due":kind==="weak"&&weak?"weak":"train")+'">'+(kind==="due"?(due?"Weiter wiederholen":"Neue Fragen trainieren"):"Noch eine Runde")+'</button>'+(weak&&kind!=="weak"&&kind!=="due"?'<button type="button" class="px-btn" data-act="weak">Meine Fehler üben</button>':'')+'<button type="button" class="px-btn" data-act="home">Zur Übersicht</button></div>';
  paintIbox(); paintReady();
}

/* ---------- Sofa-Modus: Thema für Thema, jede Frage einmal, dann das nächste Thema ---------- */
function sofaStart(){
  if(busy||!window.GWSofa) return; var lfs=selLfs(); if(!lfs.length) return;
  var sets=[]; lfs.forEach(function(id){ topicsOf(id).forEach(function(o){ sets.push([id,o.i]); }); });
  if(!sets.length) return;
  busy=true; loadingView();
  loadLF(sets[0][0]).then(function(){
    busy=false; if(!onPage()) return;
    stopClock(); R=null; SQ={sets:sets,si:0,q:[]};
    if(!sofa) sofa=window.GWSofa.create({host:function(){ return el.stage; },next:sofaNext,onOff:function(){ SQ=null; paintStart(); },isFull:function(){ return isFull; },tools:fullBtnSofa});
    if(!sofa.start()){ SQ=null; paintStart(); } else { el.arena.classList.add("px-train"); room("sofa"); paintIbox(); }
  },failView);
}
function fullBtnSofa(){ return '<button type="button" class="gsf-btn" data-full aria-pressed="'+(isFull?"true":"false")+'">'+(isFull?"Vollbild beenden":"Vollbild")+'</button>'; }
function sofaNext(){
  if(!SQ) return null;
  if(!SQ.q.length){
    /* nächstes Thema; ein Lernfeld, das noch nicht geladen ist, wird angefordert und vorerst übersprungen */
    for(var tr=0;tr<SQ.sets.length&&!SQ.q.length;tr++){ var s=SQ.sets[SQ.si%SQ.sets.length]; SQ.si++;
      if(!CACHE[s[0]]){ loadLF(s[0]).catch(function(){}); continue; }
      var t=CACHE[s[0]].topics[s[1]]; SQ.q=shuffle(t.q.map(function(_,k){ return ref(s[0],s[1],k); }));
      for(var j=0;j<SQ.sets.length;j++){ var nx=SQ.sets[(SQ.si+j)%SQ.sets.length][0]; if(nx!==s[0]){ if(!CACHE[nx]) loadLF(nx).catch(function(){}); break; } } }
    if(!SQ.q.length) return null;
  }
  SQ.shown=false; paintIbox();
  var r=SQ.q.pop(), q=r.q, p=perm(), gi=window.GWInfo&&window.GWInfo.sofaFill&&!/^X-/.test(r.lf)?window.GWInfo:null;
  return {tag:r.lf.replace(/^X-/,"")+" · "+r.topic,task:"Welche Antwort ist richtig?",q:(window.GWCQ||String)(esc(q.q)),opts:p.map(function(oi){ return {label:q.o[oi],ok:oi===q.a}; }),
    ex:isFull?function(){ if(SQ&&!SQ.shown){ SQ.shown=true; showInfo(el.ibox,r); } return q.e?esc(q.e):""; }:gi?function(){ setTimeout(function(){ try{ gi.sofaFill(el.stage,q,r.lf,r.topic); }catch(e){} },0); return (q.e?esc(q.e):"")+gi.sofaSlot(); }:(q.e?esc(q.e):"")};
}

/* ---------- Info-Box: im Vollbild unter dem Trainer (#pxIbox), sonst direkt bei der Frage ---------- */
function duckTopic(r){ return "https://duck.ai/?q="+encodeURIComponent("Erkläre das IT-Thema \""+r.topic+"\" kurz und verständlich auf dem Sprachniveau A2–B1. Gib die Erklärung zuerst auf Englisch (English) und danach auf Deutsch (Deutsch). Gehe dabei auch auf diese Prüfungsfrage ein: "+r.q.q+" Richtige Antwort: "+r.q.o[r.q.a]); }
function fallbackInfo(r){
  return '<div class="px-ifb"><span class="px-lab">'+esc(r.lf.replace(/^X-/,""))+' · '+esc(r.topic)+'</span><p><b>'+esc(r.q.o[r.q.a])+'</b>'+(r.q.e?' · '+esc(r.q.e):'')+'</p><a href="'+esc(duckTopic(r))+'" target="_blank" rel="noopener">Mehr Infos bei Duck.ai (Englisch und Deutsch) ↗</a></div>';
}
function showInfo(box,r){
  if(!box) return; var k=(box._k=(box._k||0)+1); box.innerHTML="";
  var gi=window.GWInfo;
  if(!gi||!gi.ready||!gi.find||/^X-/.test(r.lf)){ box.innerHTML=fallbackInfo(r); return; }
  gi.ready().then(function(){
    if(box._k!==k||!box.isConnected) return;
    var w=null; try{ w=gi.find(r.q,r.lf); }catch(e){}
    if(!w||w.loose){ box.innerHTML=fallbackInfo(r); return; }
    try{ gi.showFor(box,r.q,r.lf,r.topic); }catch(e){ box.innerHTML=fallbackInfo(r); }
  },function(){ if(box._k===k) box.innerHTML=fallbackInfo(r); });
}
function hint(t){ el.ibox._k=(el.ibox._k||0)+1; el.ibox.innerHTML=t?'<p class="px-ihint">'+t+'</p>':''; }
function paintIbox(){
  if(!el.ibox) return;
  if(!isFull){ hint(""); }
  else if(sofa&&sofa.on()){ if(!SQ||!SQ.shown) hint("<b>Info-Box:</b> Mit der Auflösung erscheint hier die Erklärung zum Fachbegriff, auf Englisch und Deutsch."); }
  else if(R&&R.mode==="exam"){ if(R.strict) hint("<b>Strenge Prüfung:</b> Erklärungen und Lösungen bekommst du nach der Abgabe."); else if(R.ans[R.i]>=0) showInfo(el.ibox,R.items[R.i].ref); else hint("<b>Info-Box:</b> Nach deiner Antwort erscheint hier die Erklärung zum Fachbegriff, auf Englisch und Deutsch."); }
  else if(R&&R.mode==="train"){ if(R.answered) showInfo(el.ibox,R.items[R.i].ref); else hint("<b>Info-Box:</b> Nach deiner Antwort erscheint hier die Erklärung zum Fachbegriff, auf Englisch und Deutsch."); }
  else if(CX&&CX.on()) hint("");
  else if(LAST&&el.stage.querySelector(".px-res")){ if(LAST.sel!=null&&LAST.items[LAST.sel]) showInfo(el.ibox,LAST.items[LAST.sel].ref); else hint("<b>Info-Box:</b> Öffne unten eine Frage, dann erscheint hier die Erklärung dazu."); }
  else hint("");
  if(R&&R.mode==="train"&&R.answered){ var inl=el.stage.querySelector("#pxInfo"); if(inl){ if(isFull){ inl._k=(inl._k||0)+1; inl.innerHTML=""; } else showInfo(inl,R.items[R.i].ref); } }
}
function onToggle(e){
  var d=e.target; if(!LAST||!d.classList||!d.classList.contains("px-rev")||!d.open) return;
  var k=+d.getAttribute("data-k"); LAST.sel=k;
  el.stage.querySelectorAll("details.px-rev[open]").forEach(function(x){ if(x!==d) x.open=false; });
  var slot=d.querySelector(".px-revinfo"); if(slot&&!slot.firstChild) showInfo(slot,LAST.items[k].ref);
  paintIbox();
}

/* ---------- Vollbild ---------- */
function setFull(on){
  isFull=!!on; el.arena.classList.toggle("px-full",isFull); document.documentElement.style.overflow=isFull?"hidden":"";
  try{
    if(isFull){ var rq=el.arena.requestFullscreen||el.arena.webkitRequestFullscreen; if(rq){ var pr=rq.call(el.arena); if(pr&&pr.catch) pr.catch(function(){}); } }
    else if(document.fullscreenElement||document.webkitFullscreenElement){ var ex=document.exitFullscreen||document.webkitExitFullscreen; if(ex) ex.call(document); }
  }catch(e){}
  root.querySelectorAll("[data-full]").forEach(function(b){ b.setAttribute("aria-pressed",isFull?"true":"false"); b.textContent=isFull?"Vollbild beenden":(b.classList.contains("gsf-btn")?"Vollbild":"⛶ Vollbild"); });
  if(R&&R.mode==="exam") paintExam(true); else paintIbox();
}
function toTop(){ if(isFull){ el.arena.scrollTop=0; return; } try{ var r=el.arena.getBoundingClientRect(); if(r.top<0||r.top>window.innerHeight*0.5) el.arena.scrollIntoView({block:"start",behavior:reduced()?"auto":"smooth"}); }catch(e){} }

/* ---------- Auswahl geändert ---------- */
function saveSet(){ save(SET_KEY,S); }
function selChanged(){
  if(S.lf&&profLfs().indexOf(S.lf)<0){ S.lf=""; S.top=""; }
  if(S.top&&(!S.lf||!LF[S.lf].topics.some(function(t){ return inScope(t)&&tkey(S.lf,t)===S.top; }))) S.top="";
  saveSet();
  if(sofa&&sofa.on()){ sofa.stop(); SQ=null; el.lfFs.innerHTML=lfOptions(); el.topFs.innerHTML=topOptions(); el.topFs.disabled=!S.lf; sofaStart(); return; }
  if(R&&R.mode==="train"){ el.lfFs.innerHTML=lfOptions(); el.topFs.innerHTML=topOptions(); el.topFs.disabled=!S.lf; R=null; startTraining("train"); return; }
  if(R&&R.mode==="exam") return;
  paintStart();
}

/* ---------- Klicks und Tasten ---------- */
function onClick(e){
  var t=e.target;
  if(t.closest("[data-full]")){ setFull(!isFull); return; }
  var tb=t.closest("[data-tab]"); if(tb){ setTab(tb.getAttribute("data-tab"),true); return; }
  if(CX&&CX.click(e)) return;
  var sg=t.closest(".px-seg"), b;
  if(sg&&(b=t.closest("button"))){
    if(sg.hasAttribute("data-rev")){ if(LAST){ LAST.only=b.getAttribute("data-v")==="1"; paintResult(); } return; }
    var k=sg.getAttribute("data-seg"), v=b.getAttribute("data-v"); S[k]=(k==="scope")?v:parseInt(v,10);
    if(k==="scope") selChanged(); else { saveSet(); if(!R) roomStart(); sg.querySelectorAll("button").forEach(function(x){ x.setAttribute("aria-pressed",x===b?"true":"false"); }); }
    return;
  }
  var o=t.closest("[data-o]");
  if(o&&R){ var oi=+o.getAttribute("data-o");
    if(R.mode==="exam"){ R.ans[R.i]=(R.ans[R.i]===oi)?-1:oi; R.confirm=false; saveRun(); paintExam(); }
    else answerTrain(oi);
    return; }
  var go=t.closest("[data-go]"); if(go&&R&&R.mode==="exam"){ R.i=+go.getAttribute("data-go"); R.confirm=false; paintExam(); return; }
  var lf=t.closest("[data-lf]"); if(lf){ S.lf=lf.getAttribute("data-lf"); S.top=""; saveSet(); startTraining("train"); return; }
  var a=t.closest("[data-act]"); if(!a||a.disabled) return; a=a.getAttribute("data-act");
  if(a==="fullon") setFull(true); else if(a==="fulloff") setFull(false);
  else if(a==="exam"){ LAST=null; startExam(); }
  else if(a==="resume") resumeExam();
  else if(a==="dropRun"){ drop(RUN_KEY); paintStart(); }
  else if(a==="train") startTraining("train");
  /* Würfel (wuerfel.js): Training mit einem zufälligen Lernfeld des gewählten Prüfungsprofils */
  else if(a==="roll"){ var rv=window.GWRoll&&window.GWRoll.pick("px",profLfs(),S.lf); if(rv!=null){ S.lf=rv; S.top=""; saveSet(); startTraining("train"); } }
  else if(a==="free"){ FREE=true; startTraining("train"); }
  else if(a==="weak") startTraining("weak");
  else if(a==="due") startDue();
  else if(a==="trainWrong"&&LAST) startTraining("refs",LAST.wrong);
  else if(a==="sofa") sofaStart();
  else if(a==="home"){ if(CX) CX.leave(); if(R&&R.mode==="exam") saveRun(); LAST=null; paintStart(); toTop(); }
  else if(a==="ownclear"){ S.own=[]; selChanged(); }
  else if(R&&R.mode==="exam"){
    if(a==="prev"&&R.i>0){ R.i--; R.confirm=false; paintExam(); }
    else if(a==="next"&&R.i<R.items.length-1){ R.i++; R.confirm=false; paintExam(); }
    else if(a==="flag"){ R.flag[R.i]=R.flag[R.i]?0:1; saveRun(); paintExam(); }
    else if(a==="submit"){ R.confirm=true; paintExam(); var c=el.stage.querySelector(".px-confirm"); if(c) try{ c.scrollIntoView({block:"nearest"}); }catch(x){} }
    else if(a==="submitNo"){ R.confirm=false; paintExam(); }
    else if(a==="submitYes") finishExam(false);
  }
  else if(R&&R.mode==="train"){
    if(a==="tnext") nextTrain();
    else if(a==="report"&&!R.flagged){ var it=R.items[R.i], line=it.ref.lf+" · "+it.ref.topic+" · "+it.ref.q.q; if(P.fl.indexOf(line)<0){ P.fl.push(line); if(P.fl.length>200) P.fl=P.fl.slice(-200); saveProg(); } R.flagged=true; paintTrain(); }
  }
}
function onReadyClick(e){
  var lf=e.target.closest("[data-lf]"); if(lf){ S.lf=lf.getAttribute("data-lf"); S.top=""; saveSet(); startTraining("train"); return; }
  var b=e.target.closest("[data-act]"); if(!b) return; var a=b.getAttribute("data-act");
  if(a==="copyflags"){ try{ navigator.clipboard.writeText(P.fl.join("\n")).then(function(){ b.textContent="Kopiert"; },function(){ b.textContent="Kopieren nicht möglich"; }); }catch(x){ b.textContent="Kopieren nicht möglich"; } }
  if(a==="clearflags"){ P.fl=[]; saveProg(); paintReady(); }
}
function onChange(e){
  var t=e.target; if(CX&&CX.input(e)) return;
  if(t.id==="pxProf"){ S.prof=t.value; S.lf=""; S.top=""; selChanged(); }
  else if(t.id==="pxLf"||t.id==="pxLfFs"){ S.lf=t.value; S.top=""; selChanged(); }
  else if(t.id==="pxTop"||t.id==="pxTopFs"){ S.top=t.value; selChanged(); }
  else if(t.hasAttribute&&t.hasAttribute("data-own")){ var id=t.getAttribute("data-own"), i=S.own.indexOf(id); if(t.checked&&i<0) S.own.push(id); if(!t.checked&&i>=0) S.own.splice(i,1);
    var keep=el.stage.querySelector(".px-ownin"), sc=keep?keep.scrollTop:0; selChanged(); var d=el.stage.querySelector("#pxOwn"); if(d){ d.open=true; var k2=d.querySelector(".px-ownin"); if(k2) k2.scrollTop=sc; } }
}
function onKey(e){
  if(!onPage()||e.ctrlKey||e.metaKey||e.altKey) return;
  var tb=e.target&&e.target.closest&&e.target.closest("[data-tab]");
  if(tb&&/^(Arrow(Left|Right)|Home|End)$/.test(e.key)){ var bs=[].slice.call(el.stage.querySelectorAll("[data-tab]")), i=bs.indexOf(tb), n=bs.length; i=e.key==="Home"?0:e.key==="End"?n-1:(i+(e.key==="ArrowRight"?1:n-1))%n; e.preventDefault(); setTab(bs[i].getAttribute("data-tab"),true); return; }
  if(e.key==="Escape"&&isFull){ setFull(false); return; }
  if(!R||(sofa&&sofa.on())) return;
  var tag=e.target&&e.target.tagName; if(tag==="SELECT"||tag==="INPUT"||tag==="TEXTAREA") return;
  var k=e.key.toLowerCase(), idx="abcd".indexOf(k); if(idx<0) idx="1234".indexOf(k);
  var it=R.items[R.i];
  if(R.mode==="exam"){
    if(idx>=0&&k.length===1){ var oi=it.perm[idx]; R.ans[R.i]=oi; R.confirm=false; saveRun(); paintExam(); }
    else if(e.key==="ArrowRight"&&R.i<R.items.length-1){ R.i++; R.confirm=false; paintExam(); }
    else if(e.key==="ArrowLeft"&&R.i>0){ R.i--; R.confirm=false; paintExam(); }
    else if(k==="m"){ R.flag[R.i]=R.flag[R.i]?0:1; saveRun(); paintExam(); }
  } else {
    if(!R.answered&&idx>=0&&k.length===1) answerTrain(it.perm[idx]);
    else if(R.answered&&e.key==="Enter"&&tag!=="BUTTON"&&tag!=="A"){ e.preventDefault(); nextTrain(); }
  }
}

function build(){
  if(!document.getElementById("pxCss")){ var s=document.createElement("style"); s.id="pxCss"; s.textContent=CSS; document.head.appendChild(s); }
  root.innerHTML=''
  +'<div class="px-arena" id="pxArena">'
  +'<button type="button" class="px-fsexit" data-act="fulloff"><span aria-hidden="true">✕</span> Vollbild beenden <kbd>Esc</kbd></button>'
  +'<button type="button" class="px-fshint" data-act="fullon"><span aria-hidden="true">⛶</span> Tipp: Wechsle in den Vollbildmodus für mehr Platz und Konzentration.</button>'
  +'<div class="px-stage" id="pxStage" aria-live="polite"></div>'
  +'<div class="px-ibox" id="pxIbox" aria-live="polite"></div>'
  +'<div class="px-fsbar"><label for="pxLfFs">Lernfeld</label><select class="px-sel px-mini" id="pxLfFs"></select><label for="pxTopFs">Thema</label><select class="px-sel px-mini" id="pxTopFs"></select></div></div>'
  +'<div class="px-card xr-file"><h3 class="px-h3" style="margin-top:0">Deine Prüfungsreife</h3><div id="pxReady"></div><div data-gwp="px"></div></div>'
  +'<div class="px-notes ws-notes"><h2 class="sec">Gut zu wissen</h2>'
  +'<p class="disc"><b>Info:</b> Alle Fragen sind originale Übungsfragen im IHK-Stil auf Englisch (Niveau A2–B1), keine offiziellen IHK-Prüfungsfragen. Die echten schriftlichen IHK-Prüfungen sind auf Deutsch und bestehen überwiegend aus offenen Aufgaben. Der Prüfungstrainer festigt dein Fachwissen, dein Fachenglisch und deine Routine unter Zeitdruck.</p>'
  +'<ul><li><b>Note:</b> Die Auswertung nutzt den IHK-Notenschlüssel mit 100 Punkten: ab 92 sehr gut, ab 81 gut, ab 67 befriedigend, ab 50 ausreichend, ab 30 mangelhaft, darunter ungenügend. Bestanden ist ab 50 Punkten.</li>'
  +'<li><b>Fallprüfung:</b> Ein zusammenhängender Fall mit offenen Aufgaben und 100 Punkten, ohne Zeitlimit. Du kannst zwischen mehreren Fällen wählen, und dein Stand bleibt für jeden Fall gespeichert. Die AP2-Fälle üben beide Prüfungsbereiche in einem Fall. FISI: IT-Systeme (Aufgaben 1 und 2) und Netzwerke (Aufgaben 3 und 4). FIAE: Softwareprodukt planen (Aufgaben 1 und 2) und Algorithmen (Aufgabe 3), dazu Tests und Kundenkontakt (Aufgabe 4). In der echten Prüfung sind das zwei Teile mit je 90 Minuten. ITSM: Aufgaben aus „Einführen einer IT-Systemlösung“ und „Kaufmännische Unterstützungsprozesse“, in der echten Prüfung ebenfalls zwei Teile mit je 90 Minuten. Büromanagement: „Kundenbeziehungsprozesse“, in der echten Prüfung 150 Minuten. WiSo dauert in der echten Prüfung 60 Minuten; dort gibt es meist nur Aufgaben zum Ankreuzen. Texte bewertest du selbst mit Musterlösung und Punkteplan, Rechen- und Auswahlaufgaben prüft der Trainer. Die Note ist deshalb ein Richtwert. Jede Aufgabe gibt es auch einzeln und mit Tipps. Bei deinen Texten kannst du das Englisch nach der Abgabe bei Duck.ai prüfen lassen.</li>'
  +'<li><b>Allein üben:</b> Englischtexte und Fallprüfungen kannst du ohne Hilfe bearbeiten und prüfen. Bei offenen Antworten siehst du Musterlösung, Punkteplan, andere richtige Antworten und einen häufigen Fehler, bei Rechenaufgaben oft den Grund für ein falsches Ergebnis. Danach zeigt dir die Seite, welche Themen du nachlesen solltest. Fragen zum Englischen kannst du in den Unterricht mitbringen.</li>'
  +'<li><b>Englischtexte:</b> In vielen schriftlichen IHK-Prüfungen steht ein kurzer englischer Text, zu dem du Fragen auf Deutsch beantwortest. Oft gibt es dafür etwa 4 bis 9 Punkte. Die Texte hier sind selbst geschrieben, keine offiziellen Prüfungstexte. Deine Antworten vergleichst du mit der Musterlösung und vergibst die Punkte selbst. Ab 80 % kommt der Text nach 3, 7 und 21 Tagen wieder, darunter am nächsten Tag.</li>'
  +'<li><b>Projektpräsentation:</b> Übung für den Vortrag in der AP2, höchstens 15 Minuten. Die acht Teile und ihre Zeiten sind ein Vorschlag, keine Vorgabe der IHK. Welche Medien und Unterlagen du brauchst, steht im Merkblatt deiner IHK. Deine Stichworte bleiben in diesem Browser. Sie sind nicht im Übertragungscode und werden über „Stichworte löschen“ entfernt.</li>'
  +'<li><b>Fachgespräch:</b> Übung für den mündlichen Teil der AP2. Dort stellst du dein Projekt vor (höchstens 15 Minuten) und beantwortest danach Fragen dazu. Zusammen dauert das höchstens 30 Minuten. In der echten Prüfung sprichst du in der Regel Deutsch. Hier übst du auf Englisch, die deutsche Fassung kannst du einblenden. Die Projekte und Fragen sind erfunden und keine offiziellen Prüfungsfragen. Ob deine Antwort vollständig war, schätzt du selbst ein, eine Note gibt es nicht. Nicht vollständig beantwortete Fragen kommen am nächsten Tag wieder, die anderen nach 3, 7 und 21 Tagen.</li>'
  +'<li><b>Zeit:</b> Pro Frage stehen 90 Sekunden zur Verfügung. Die lange Variante dauert 90 Minuten, so lange wie eine schriftliche IHK-Prüfung in den IT-Berufen.</li>'
  +'<li><b>Sicher oder offen:</b> Eine Frage gilt als sicher, wenn du sie öfter richtig als falsch beantwortet hast. Nach einem Fehler brauchst du also zwei richtige Antworten.</li>'
  +'<li><b>Heute fällig:</b> Beantwortete Fragen kommen in wachsenden Abständen wieder. Nach einem Fehler schon am nächsten Tag, danach nach 3, 7 und 21 Tagen, wenn du richtig antwortest. Das gilt für alle Fragen aus Training und Prüfungssimulation.</li>'
  +'<li><b>Alle Lernfelder:</b> Jede Übungsart gibt es für alle Lernfelder im Themenpool: gemeinsam (Auswahl „Alle Lernfelder im Themenpool“), als Prüfungsprofil oder einzeln.</li>'
  +'<li><b>Mehr üben:</b> Einzelne Themen als Test oder Arbeitsblatt findest du unter <a href="#tests">Tests</a>, Fachbegriffe im <a href="#lexicon">Vokabeltrainer</a>.</li></ul>'
  +'<p class="upd">Zuletzt aktualisiert: <b><time datetime="2026-12-31">31. Dezember 2026</time></b></p></div>';
  el.arena=root.querySelector("#pxArena"); el.stage=root.querySelector("#pxStage"); el.ready=root.querySelector("#pxReady"); el.lfFs=root.querySelector("#pxLfFs"); el.ibox=root.querySelector("#pxIbox"); el.topFs=root.querySelector("#pxTopFs");
  el.arena.addEventListener("click",onClick); el.stage.addEventListener("toggle",onToggle,true); el.arena.addEventListener("change",onChange); el.ready.addEventListener("click",onReadyClick);
  if(window.GWExamRoom) try{ window.GWExamRoom.build(el.arena,el.stage); }catch(e){}
  document.addEventListener("keydown",onKey);
  /* Bausteine der Startseite: Englischtexte (englischtext.js), Fallprüfung (fallpruefung.js), Projektpräsentation (vortrag.js) und Fachgespräch (fachgespraech.js). CX spricht alle an; fehlt einer, laufen die anderen weiter. */
  var API={stage:el.stage,esc:esc,mmss:mmss,grade:grade,room:room,fullBtn:fullBtn,toTop:toTop,onPage:onPage,loading:loadingView,fail:failView,home:function(){ LAST=null; paintStart(); toTop(); },
    /* gleiche Zeit = dieselbe Prüfung, neu bewertet: Eintrag ersetzen */
    result:function(ts,name,n,ok,used){ P.ex=P.ex.filter(function(x){ return x[0]!==ts; }); P.ex.push([ts,name,n,ok,used]); P.ex.sort(function(x,y){ return x[0]-y[0]; }); if(P.ex.length>30) P.ex=P.ex.slice(-30); saveProg(); paintReady(); }};
  var XS=[[window.GWExamText,"text"],[window.GWCase,"case"],[window.GWVortrag,"oral"],[window.GWTalk,"oral"]].map(function(m){ try{ var x=m[0]?m[0].create(API):null; if(x) x.tab=m[1]; return x; }catch(e){ return null; } }).filter(Boolean);
  if(XS.length){
    CX={html:function(tab){ return XS.map(function(x){ return x.tab===tab?x.html():""; }).join(""); },note:function(tab){ return XS.map(function(x){ return x.tab===tab&&x.note?x.note():""; }).filter(Boolean).join(", "); },on:function(){ return XS.some(function(x){ return x.on(); }); },
      leave:function(){ XS.forEach(function(x){ x.leave(); }); },save:function(){ XS.forEach(function(x){ x.save(); }); },
      click:function(e){ return XS.some(function(x){ return x.click(e); }); },input:function(e){ return XS.some(function(x){ return x.input(e); }); }};
    el.arena.addEventListener("input",function(e){ CX.input(e); });
    Promise.all(XS.map(function(x){ return x.ready; })).then(function(){ xReady=true; if(!R&&!CX.on()&&!(sofa&&sofa.on())&&el.stage.querySelector("#pxProf")) paintStart(); });
  }
  document.addEventListener("fullscreenchange",function(){ if(isFull&&!document.fullscreenElement) setFull(false); });
  window.addEventListener("hashchange",function(){ if(onPage()){ var h=hashTab(); if(h&&!R&&!(CX&&CX.on())&&!(sofa&&sofa.on())&&el.stage.querySelector("#pxProf")) setTab(h); return; } if(!onPage()){ if(CX) CX.leave(); if(isFull) setFull(false); if(R&&R.mode==="exam"){ saveRun(); stopClock(); R=null; } else if(R){ R=null; } LAST=null; if(built&&!(sofa&&sofa.on())) paintStart(); } });
  window.addEventListener("pagehide",function(){ if(CX) CX.save(); if(R&&R.mode==="exam") saveRun(); });
  paintStart();
}
function init(){
  root=document.getElementById(ROOT_ID);
  if(!root||built||loading) return;
  loading=true;
  root.innerHTML='<div class="px-card" style="margin-top:0"><p class="px-info">Der Prüfungstrainer wird geladen …</p></div>';
  Promise.all([getJson("qindex.json"),getJson("exam-pool.json").catch(function(){ return null; })]).then(function(res){
    IDX=res[0]; LFS=IDX.lfs.slice(); LFS.forEach(function(l){ LF[l.id]=l; });
    var pool=res[1], REV=[]; XV=pool&&+pool.version||0;
    if(pool&&Array.isArray(pool.sets)) pool.sets.forEach(function(x){
      if(!x||!x.id||!Array.isArray(x.q)) return;
      var qs=x.q.filter(function(q){ return q&&typeof q.q==="string"&&Array.isArray(q.o)&&q.o.length===4&&q.a>=0&&q.a<4; }); if(!qs.length) return;
      var id="X-"+String(x.id), name=String(x.name||x.id), l={id:id,name:name,extra:true,topics:[{s:"core",n:1,t:name,all:qs.length}]};
      if(LF[id]) return; LFS.push(l); LF[id]=l; CACHE[id]={lf:id,topics:[{s:"core",n:1,t:name,q:qs}]};
      qs.forEach(function(q,k){ if(+q.rev>0) REV.push([tkey(id,l.topics[0]),k,+q.rev]); });
      EXTRA.push({id:id,profiles:Array.isArray(x.profiles)?x.profiles:[]});
    });
    var s=load(SET_KEY);
    if(s&&typeof s==="object"){ /* Auswahl vor Stand 2 (ohne „Alle Lernfelder“ als Standard) einmalig zurücksetzen */
      (s.v===2?["prof","scope","len","strict","tn","lf","top","tab"]:["scope","len","tn"]).forEach(function(k){ if(s[k]!=null) S[k]=s[k]; }); if(Array.isArray(s.own)) S.own=s.own.filter(function(id){ return !!LF[id]; }); }
    if(!PROFILES.some(function(p){ return p.id===S.prof; })&&!(/^lf:/.test(String(S.prof))&&LF[String(S.prof).slice(3)])) S.prof="all";
    var ht=hashTab(); if(ht) S.tab=ht;
    if(S.scope!=="all") S.scope="core";
    if(!LENS.some(function(l){ return l[0]===S.len; })) S.len=40;
    if([10,20,30].indexOf(S.tn)<0) S.tn=10;
    if(!S.lf||profLfs().indexOf(S.lf)<0){ S.lf=""; S.top=""; }
    if(S.top&&!LF[S.lf].topics.some(function(t){ return tkey(S.lf,t)===S.top; })) S.top="";
    var p=load(PROG_KEY);
    if(p&&typeof p==="object"&&p.v===1){
      P.n=+p.n||0; P.np=+p.np||0;
      if(p.q&&typeof p.q==="object") Object.keys(p.q).forEach(function(tk){ var o=p.q[tk]; if(!o||typeof o!=="object") return; var c={};
        Object.keys(o).forEach(function(k){ var a=o[k]; if(/^\d{1,3}$/.test(k)&&Array.isArray(a)&&((+a[0]||0)+(+a[1]||0))>0) c[k]=[+a[0]||0,+a[1]||0]; });
        if(Object.keys(c).length) P.q[tk]=c; });
      if(p.d&&typeof p.d==="object") Object.keys(p.d).forEach(function(tk){ var o=p.d[tk]; if(!o||typeof o!=="object") return; var c={}, mx=(today()+1)*10+9;
        Object.keys(o).forEach(function(k){ var x=+o[k]; if(/^\d{1,3}$/.test(k)&&x>0&&x<=mx&&x%1===0&&x%10>0&&x%10<=GAPS.length) c[k]=x; }); if(Object.keys(c).length) P.d[tk]=c; });
      if(Array.isArray(p.ex)) P.ex=p.ex.filter(function(e){ return Array.isArray(e)&&e.length>=4&&+e[2]>0; }).slice(-30);
      if(Array.isArray(p.fl)) P.fl=p.fl.filter(function(v){ return typeof v==="string"; }).slice(0,200);
    }
    var xv=p&&+p.xv||0; REV.forEach(function(x){ if(x[2]<=xv) return; [P.q,P.d].forEach(function(o){ if(o[x[0]]){ delete o[x[0]][x[1]]; if(!Object.keys(o[x[0]]).length) delete o[x[0]]; } }); }); P.xv=XV;
    built=true; loading=false; build();
  }).catch(function(){ loading=false; root.innerHTML='<p class="empty">Der Prüfungstrainer konnte nicht geladen werden. Bitte Seite neu laden.</p>'; });
}
function checkRoute(){ if(onPage()) init(); }
window.addEventListener("hashchange",checkRoute);
if(document.readyState==="loading") document.addEventListener("DOMContentLoaded",checkRoute); else checkRoute();
})();
